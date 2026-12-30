// Payment reminder wording: friendly first, firmer later, never a threat.
import { fmtDate, money } from '@/lib/docs';

export interface ReminderInput {
  customer: string;
  business: string;
  number?: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  link?: string; // online invoice or pay link
  phone?: string;
}

export type ReminderStage = 'before' | 'due' | 'first' | 'second' | 'final';

export const STAGES: { id: ReminderStage; label: string; when: string }[] = [
  { id: 'before', label: 'Heads-up', when: 'A few days before it’s due' },
  { id: 'due', label: 'Due today', when: 'On the due date' },
  { id: 'first', label: 'First reminder', when: '1 to 6 days late' },
  { id: 'second', label: 'Second reminder', when: '7 to 13 days late' },
  { id: 'final', label: 'Last reminder', when: '14 days late or more' },
];

/** Whole days past the due date in the reader's own time zone (negative = not due yet). */
export function daysLate(dueDate: string, now = new Date()) {
  const [y, m, d] = dueDate.split('-').map(Number);
  if (!y || !m || !d) return 0;
  return Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(y, m - 1, d).getTime()) / 86400000);
}

export function stageFor(late: number): ReminderStage {
  return late < 0 ? 'before' : late === 0 ? 'due' : late < 7 ? 'first' : late < 14 ? 'second' : 'final';
}

export function reminder(stage: ReminderStage, r: ReminderInput) {
  const first = r.customer.trim().split(/\s+/)[0] || 'there';
  const biz = r.business.trim() || 'us';
  const inv = r.number ? `invoice #${r.number}` : 'your invoice';
  const amt = money(r.amount);
  const due = fmtDate(r.dueDate);
  const pay = r.link ? ` Here’s the link: ${r.link}` : '';
  const call = r.phone ? ` Questions? Call or text ${r.phone}.` : '';
  const sign = r.business.trim() ? `\n\nThanks,\n${r.business.trim()}` : '\n\nThanks!';
  const body: Record<ReminderStage, string> = {
    before: `Hi ${first}, a quick heads-up that ${inv} for ${amt} is due on ${due}.${pay}${call}`,
    due: `Hi ${first}, ${inv} for ${amt} is due today.${pay}${call}`,
    first: `Hi ${first}, just a friendly reminder that ${inv} for ${amt} was due on ${due}. If you’ve already paid, please ignore this.${pay}${call}`,
    second: `Hi ${first}, ${inv} for ${amt} is still showing as unpaid. It was due on ${due}. Could you let me know when to expect payment?${pay}${call}`,
    final: `Hi ${first}, I’m following up again on ${inv} for ${amt}, which was due on ${due}. Please pay it this week, or get in touch so we can agree on a plan.${pay}${call}`,
  };
  const subject: Record<ReminderStage, string> = {
    before: `${cap(inv)} from ${biz} is due ${due}`,
    due: `${cap(inv)} from ${biz} is due today`,
    first: `Reminder: ${inv} from ${biz}`,
    second: `Second reminder: ${inv} from ${biz}`,
    final: `Still unpaid: ${inv} from ${biz}`,
  };
  return { subject: subject[stage], text: body[stage] + sign };
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
