import type { Metadata } from 'next';
import Link from 'next/link';
import MakerHero from '@/components/MakerHero';
import ReminderWriter from '@/components/tools/ReminderWriter';
import { AppSchema, FaqSection, LATE_PAY_STAT, PAY_NOW_STAT, RelatedLinks, StatCallout } from '@/components/docs/SeoSections';
import { STAGES } from '@/lib/reminders';

export const metadata: Metadata = {
  title: 'Payment Reminder Message Generator (Text & Email)',
  description: 'Write a polite payment reminder for an unpaid invoice in seconds. Five versions, from a friendly heads-up to a last reminder, ready to text or email.',
  alternates: { canonical: '/tools/payment-reminder' },
};

const faqs = [
  { q: 'When should I send the first reminder?', a: 'A day or two before the due date is a friendly nudge, and the due date itself is fine too. If it’s late, don’t wait: follow up within the first week, then again about a week after that.' },
  { q: 'Is it better to text or email?', a: 'Use whichever the customer has been answering. A text is hard to miss, and an email keeps the invoice and the record together. You can send both.' },
  { q: 'What if they still don’t pay?', a: 'Call them, ask what’s holding it up, and offer to split the amount if that helps. If that goes nowhere, get local advice about late fees, small claims or lien rules, because they differ from place to place.' },
  { q: 'Can I add a late fee?', a: 'Usually only if it was in writing before the work started, and the limits depend on where you are. This tool doesn’t add one.' },
  { q: 'Do you see my customer’s details?', a: 'No. The message is written in your browser and isn’t sent to us.' },
];

export default function PaymentReminderPage() {
  return (
    <div>
      <AppSchema name="Aretifi Payment Reminder Writer" description="Free payment reminder messages for unpaid invoices." url="https://www.aretifi.com/tools/payment-reminder" />
      <MakerHero title="Payment reminder writer" crumbs={<><Link href="/tools" className="hover:underline">Free tools</Link> / Payment reminder writer</>}>
        Asking for money is awkward, so here’s the wording. Fill in the invoice and pick how firm to be.
      </MakerHero>
      <div className="max-w-5xl mx-auto px-5 sm:px-6 pb-16"><ReminderWriter /></div>
      <div className="max-w-4xl mx-auto px-5 sm:px-6 pb-16 space-y-14">
        <section>
          <h2 className="text-3xl font-extrabold mb-5">Which reminder to send, and when</h2>
          <dl className="divide-y divide-slate-200 border-y border-slate-200">
            {STAGES.map((s) => (
              <div key={s.id} className="py-3 flex justify-between gap-6"><dt className="font-bold">{s.label}</dt><dd className="text-slate-600 text-right">{s.when}</dd></div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className="text-3xl font-extrabold">Get paid sooner next time</h2>
          <StatCallout {...LATE_PAY_STAT} />
          <p className="text-slate-600 leading-relaxed">The simplest fix is to stop offering time you don’t need to give.</p>
          <StatCallout {...PAY_NOW_STAT} />
          <p className="text-slate-600 leading-relaxed">Invoices from our <Link href="/invoice-maker" className="btn-text">invoice maker</Link> are due on receipt unless you change them. Send one as a link and it’s added to your list, with a reminder ready when it runs late.</p>
        </section>
        <FaqSection faqs={faqs} />
        <RelatedLinks links={[{ href: '/invoice-maker', label: 'Invoice maker' }, { href: '/receipt-maker', label: 'Receipt maker' }, { href: '/tools/estimate-email', label: 'Estimate follow-up email' }, { href: '/tools', label: 'All free tools' }]} />
      </div>
    </div>
  );
}
