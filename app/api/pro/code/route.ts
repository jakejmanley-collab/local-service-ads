import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getServiceSupabase } from '@/lib/supabase';
import { takeUsage } from '@/lib/usage';

export const dynamic = 'force-dynamic';

// Emails a sign-in code. The browser swaps it for a session with Supabase. No passwords.
export async function POST(req: Request) {
  try {
    const email = String((await req.json()).email || '').trim().toLowerCase();
    if (email.length > 200 || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(email)) return NextResponse.json({ error: 'Check your email address.' }, { status: 400 });
    if (!process.env.RESEND_API_KEY) return NextResponse.json({ error: 'Sign-in isn’t available right now. Please try again later.' }, { status: 503 });
    const stop = (await takeUsage(req, 'code', email)) ?? (await takeUsage(req, 'login'));
    if (stop) return stop;

    const { data, error } = await getServiceSupabase().auth.admin.generateLink({ type: 'magiclink', email });
    const code = data?.properties?.email_otp;
    if (error || !code) throw new Error(error?.message || 'no code came back');
    const sent = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: 'Aretifi <hello@aretifi.com>',
      to: email,
      subject: `${code} is your Aretifi sign-in code`,
      text: `Your sign-in code is ${code}\n\nType it on the page where you asked for it. It works once and expires within an hour.\n\nDidn’t ask for this? You can ignore this email. Nobody can sign in without the code.\n\nAretifi\nhttps://www.aretifi.com`,
    });
    if (sent.error) throw new Error(sent.error.message);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('sign-in code failed', e);
    return NextResponse.json({ error: 'We couldn’t send the code. Please try again in a few minutes.' }, { status: 500 });
  }
}
