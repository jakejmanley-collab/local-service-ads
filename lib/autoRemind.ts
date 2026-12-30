// Decides which automatic reminder an unpaid invoice should get today, and sends it. Server-only.
import { createHmac, timingSafeEqual } from 'crypto';
import { Resend } from 'resend';
import { getServiceSupabase } from '@/lib/supabase';
import { type ProAccount, isPro } from '@/lib/pro';
import { type ReminderStage, reminder } from '@/lib/reminders';

const PER_ACCOUNT = 20; // emails a day
const WHOLE_SITE = 50; // emails a day, to stay inside the email service's daily allowance
const DAY = 86400000;
const dayNumber = (iso: string) => Math.floor(Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) / DAY);

/**
 * At most five emails per invoice, and nothing after three weeks: 3 days before, on the day,
 * then 3, 7 and 14 days late. The short windows let a missed day catch up.
 */
export function stageToday(inv: { due_date: string | null; created_at: string }, today: string): ReminderStage | null {
  if (!inv.due_date) return null;
  const late = dayNumber(today) - dayNumber(inv.due_date);
  const age = dayNumber(today) - dayNumber(inv.created_at);
  if (age < 1) return null; // they only just got it
  if (late >= -3 && late <= -2) return age >= 2 ? 'before' : null;
  if (late === 0) return 'due';
  if (late >= 3 && late <= 6) return 'first';
  if (late >= 7 && late <= 13) return 'second';
  if (late >= 14 && late <= 20) return 'final';
  return null;
}

/** Proves a "stop" link came from one of our emails. */
export const stopToken = (docId: string) => createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY!).update(`stop-reminders|${docId}`).digest('hex').slice(0, 32);
export function goodStopToken(docId: string, token: string) {
  const a = Buffer.from(stopToken(docId)), b = Buffer.from(String(token));
  return a.length === b.length && timingSafeEqual(a, b);
}

/** A business name that can't add headers or fake an address in the From line. */
export const senderName = (name: string) => name.replace(/[^\p{L}\p{N} .&'’-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Your contractor';

export interface Email { from: string; to: string; replyTo: string; subject: string; text: string; headers: Record<string, string> }
type Send = (mail: Email) => Promise<void>;

const viaResend: Send = async ({ replyTo, ...mail }) => {
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ ...mail, reply_to: replyTo });
  if (error) throw new Error(error.message);
};

export function reminderEmail(d: { id: string; number: string; customer_name: string; customer_email: string; total: number; due_date: string }, a: Pick<ProAccount, 'email' | 'business'>, stage: ReminderStage): Email {
  const biz = senderName(a.business.name || '');
  const msg = reminder(stage, { customer: d.customer_name, business: biz, number: d.number, amount: Number(d.total), dueDate: d.due_date, link: `https://www.aretifi.com/d/${d.id}`, phone: a.business.phone });
  const stop = `?id=${d.id}&t=${stopToken(d.id)}`;
  const replyTo = /^[^\s@<>,]+@[^\s@<>,]+\.[^\s@<>,]+$/.test(a.business.email || '') ? a.business.email : a.email;
  return {
    from: `${biz} via Aretifi <reminders@aretifi.com>`,
    to: d.customer_email,
    replyTo,
    subject: msg.subject.replace(/[\r\n]+/g, ' ').slice(0, 180),
    text: `${msg.text}\n\n--\nSent for ${biz} by Aretifi. Reply to this email to reach ${biz}.\nNo more reminders about this invoice: https://www.aretifi.com/stop-reminders${stop}`,
    headers: { 'List-Unsubscribe': `<https://www.aretifi.com/api/pro/stop${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  };
}

/** Sends today's reminders. Safe to run twice: each one is claimed in the database before it goes out. */
export async function sendDueReminders(now = new Date(), send: Send = viaResend, pause = 600, onlyUser?: string, budget = 20000) {
  const stopAt = Date.now() + budget; // finish well inside the host's time limit, never halfway through an email
  const db = getServiceSupabase();
  const today = now.toISOString().slice(0, 10);
  const shift = (n: number) => new Date(Date.parse(`${today}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
  let query = db.from('pro_docs').select('id,user_id,number,customer_name,customer_email,total,due_date,created_at')
    .eq('kind', 'invoice').is('paid_at', null).eq('remind', true).gt('total', 0).neq('customer_email', '')
    .gte('due_date', shift(-20)).lte('due_date', shift(3)).order('due_date').limit(1000);
  if (onlyUser) query = query.eq('user_id', onlyUser);
  const [docs, sentToday] = await Promise.all([
    query,
    db.from('pro_reminders').select('doc_id,pro_docs(user_id)').gte('created_at', `${today}T00:00:00Z`).limit(1000),
  ]);
  if (docs.error || sentToday.error) throw new Error((docs.error || sentToday.error)!.message);

  const owners = [...new Set(docs.data.map((d) => d.user_id))];
  const accounts = new Map<string, ProAccount>();
  for (let i = 0; i < owners.length; i += 100) {
    const { data, error } = await db.from('pro_accounts').select('*').in('user_id', owners.slice(i, i + 100));
    if (error) throw new Error(error.message);
    data.forEach((a: ProAccount) => accounts.set(a.user_id, a));
  }

  const perAccount = new Map<string, number>();
  for (const r of sentToday.data as any[]) perAccount.set(r.pro_docs?.user_id, (perAccount.get(r.pro_docs?.user_id) || 0) + 1);
  const out = { sent: 0, failed: 0, held: 0 };
  let total = sentToday.data.length;

  for (const d of docs.data) {
    const a = accounts.get(d.user_id);
    const stage = stageToday(d, today);
    if (!stage || !a || !a.auto_remind || !isPro(a, now.getTime())) continue;
    if (Date.now() > stopAt) { out.held++; continue; }
    if (total >= WHOLE_SITE || (perAccount.get(d.user_id) || 0) >= PER_ACCOUNT) { out.held++; continue; }
    const claim = await db.from('pro_reminders').insert({ doc_id: d.id, stage, sent_to: d.customer_email });
    if (claim.error) {
      if (claim.error.code !== '23505') console.error('reminder claim failed', d.id, claim.error.message); // 23505: already sent
      continue;
    }
    total++;
    perAccount.set(d.user_id, (perAccount.get(d.user_id) || 0) + 1);
    const mine = () => db.from('pro_reminders');
    try {
      // They may have been marked paid, or stopped, since the list was read.
      const { data: still } = await db.from('pro_docs').select('id').eq('id', d.id).is('paid_at', null).eq('remind', true).maybeSingle();
      if (!still) { await mine().delete().eq('doc_id', d.id).eq('stage', stage); continue; }
      await send(reminderEmail(d as any, a, stage));
      await mine().update({ state: 'sent' }).eq('doc_id', d.id).eq('stage', stage);
      out.sent++;
    } catch (e) {
      console.error('reminder failed', d.id, stage, e);
      await mine().delete().eq('doc_id', d.id).eq('stage', stage); // so tomorrow's run can try again
      out.failed++;
    }
    if (pause) await new Promise((ok) => setTimeout(ok, pause));
  }
  if (out.held) console.error(`${out.held} reminders held back by the daily limit or the clock`);
  return out;
}
