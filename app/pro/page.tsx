import type { Metadata } from 'next';
import { BellRing, FileCheck2, MonitorSmartphone, UsersRound } from 'lucide-react';
import MakerHero from '@/components/MakerHero';
import ProPlans from '@/components/pro/ProPlans';
import { FaqSection, LATE_PAY_STAT, StatCallout } from '@/components/docs/SeoSections';

export const metadata: Metadata = {
  title: 'Aretifi Pro: Automatic Invoice Reminders for Contractors',
  description: 'Unpaid invoices get chased for you. Automatic email reminders, saved customers and job history on every device, and no Aretifi line. $9 a month.',
  alternates: { canonical: '/pro' },
};

const WHAT = [
  { icon: BellRing, title: 'Reminders that send themselves', body: 'Send an invoice as a link and we email your customer until you mark it paid: 3 days before it’s due, on the day, then 3, 7 and 14 days late. Replies go to you.' },
  { icon: UsersRound, title: 'Customers saved for next time', body: 'Pick a past customer and their details fill in. No retyping addresses.' },
  { icon: MonitorSmartphone, title: 'Your jobs on every device', body: 'Send it from your phone and find it on your computer, with what’s owed, overdue and approved.' },
  { icon: FileCheck2, title: 'Only your name on it', body: 'The “Made free at aretifi.com” line comes off your links and PDFs.' },
];

const faqs = [
  { q: 'What stays free?', a: 'The estimate, quote, invoice and receipt makers, online approval, PDFs and every calculator. Pro adds an account and the chasing.' },
  { q: 'How do I cancel?', a: 'Open your account, press “Billing”, and cancel there. You keep Pro until the end of the time you’ve paid for, and you aren’t charged again.' },
  { q: 'What happens to my jobs if I cancel?', a: 'They stay in your account, and links you’ve sent keep working. Automatic reminders stop.' },
  { q: 'Can I turn reminders off for one customer?', a: 'Yes. There’s a switch on every invoice, and one for your whole account. Your customer can also stop them from the email.' },
  { q: 'Do reminders go by text?', a: 'No, automatic ones go by email, so the invoice needs your customer’s email address. You can still text a reminder yourself with one tap.' },
  { q: 'Does Aretifi collect the money?', a: 'No. Your customer pays you directly, through your own payment link or however you agree. That’s why you mark invoices as paid yourself.' },
];

export default function ProPage() {
  return (
    <div>
      <MakerHero title="Stop chasing invoices yourself" points={['$9 a month', 'Cancel any time', 'The free tools stay free']}>
        Aretifi Pro emails your customers about unpaid invoices, and keeps your customers and jobs together on every device.
      </MakerHero>
      <div className="px-5 sm:px-6 pb-16"><ProPlans /></div>
      <section className="bg-slate-50 py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-6">
          <h2 className="text-3xl font-extrabold mb-8">What you get</h2>
          <div className="grid sm:grid-cols-2 gap-x-12 gap-y-9">
            {WHAT.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-4">
                <span className="shrink-0 w-11 h-11 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center"><Icon className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden /></span>
                <div><h3 className="text-xl font-bold">{title}</h3><p className="text-slate-600 mt-1 leading-relaxed">{body}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="max-w-3xl mx-auto px-5 sm:px-6 py-16 space-y-12">
        <StatCallout {...LATE_PAY_STAT} />
        <FaqSection faqs={faqs} title="Questions" />
      </div>
    </div>
  );
}
