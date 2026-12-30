import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, CheckCircle2 } from 'lucide-react';
import DocPreview from '@/components/docs/DocPreview';
import LeadForm from '@/components/docs/LeadForm';
import { AppSchema, FaqSection, LATE_PAY_STAT } from '@/components/docs/SeoSections';
import { blankDoc } from '@/lib/docs';
import { TRADES } from '@/lib/templates';
import { MAKERS, TOOL_GROUPS } from '@/lib/toolList';
import ToolRow from '@/components/ToolRow';

export const metadata: Metadata = {
  title: { absolute: 'Aretifi | Free Estimates, Quotes & Invoices for Trade Businesses' },
  description:
    'Make professional estimates, quotes and invoices in 2 minutes. Customers approve online, then you invoice in one click. Free for contractors, cleaners, handymen and trade pros.',
  alternates: { canonical: '/' },
};

const sample = {
  ...blankDoc('estimate', {
    name: 'Clearwater Plumbing',
    phone: '(555) 201-4410',
    email: 'office@clearwaterplumbing.com',
    address: 'Springfield, IL',
    license: 'PL-058213',
    logo: '',
  }),
  customer: { name: 'Jane Smith', address: '42 Oak Lane, Springfield, IL', email: '', phone: '' },
  jobTitle: 'Water heater replacement',
  date: '2026-12-10',
  dueDate: '2027-01-09',
  items: TRADES.find((t) => t.key === 'plumbing')!.items.slice(0, 4),
  taxRate: 0,
  deposit: 500,
  notes: '',
};

const faqs = [
  { q: 'Is Aretifi really free?', a: 'Yes. Making, downloading and sending estimates, quotes, invoices and receipts is free with no signup. AI help and online links have generous daily limits, so nobody can run up the bill for everyone else. A Pro plan with extras like automatic payment reminders is coming, and the free tools will stay free.' },
  { q: 'Do I need to create an account?', a: 'No. Your business details are saved on your device, so you can start right away. Accounts that sync across your phone and computer are coming with Pro.' },
  { q: 'How do customers approve or pay?', a: 'Send them the online link by text or email. Estimates have an Approve button and quotes have an Accept button. All of them can show a Pay button that opens your own Stripe, Square, PayPal or Venmo link.' },
  { q: 'Does Aretifi handle my money?', a: 'No. Payments go straight from your customer to your own payment account. Aretifi never holds your money.' },
  { q: 'Which trades is it for?', a: 'Any trade or home service business: general contractors, handymen, plumbers, electricians, HVAC, painters, roofers, lawn care, cleaners, pressure washers and more.' },
];

const TRACK: [string, string][] = [
  ['Send the price', 'Describe the job and AI drafts the line items. Check them, then text the link.'],
  ['Get a yes', 'Your customer opens it on their phone and taps Approve. You can ask for a deposit.'],
  ['Turn it into an invoice', 'One click when the work’s done. Your customer pays through your own pay link.'],
  ['Get paid', 'If an invoice runs late, a polite reminder is written and ready to text.'],
];

// The calculators people search for most, plus the ones that help win and collect on a job.
const POPULAR = ['concrete-calculator', 'square-footage-calculator', 'time-card-calculator', 'margin-calculator', 'gravel-calculator', 'hourly-rate-calculator', 'job-pricing-estimator', 'payment-reminder', 'review-response']
  .map((slug) => TOOL_GROUPS.flatMap((g) => g.tools).find((t) => t.href === `/tools/${slug}`)!);

export default function Home() {
  return (
    <div>
      <AppSchema name="Aretifi" description="Free estimates, quotes and invoices for trade businesses." url="https://www.aretifi.com/" />

      {/* Hero */}
      <section className="bg-blue-950 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 pt-14 lg:pt-20 grid lg:grid-cols-[1fr_1.05fr] gap-x-16 gap-y-12 items-start">
          <div className="lg:py-10 lg:pb-24">
            <h1 className="text-[2.75rem] sm:text-6xl lg:text-[4.1rem] font-extrabold leading-[1.02] mb-6">Price the job before you leave the driveway.</h1>
            <p className="text-lg sm:text-xl text-blue-100 leading-relaxed max-w-xl mb-8">
              Make a clean estimate, quote or invoice on your phone in about two minutes. Your customer approves it from theirs.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/estimate-maker" className="btn btn-lg btn-light">Make a free estimate <ArrowRight className="w-5 h-5" aria-hidden /></Link>
              <Link href="/invoice-maker" className="btn btn-lg text-white ring-1 ring-inset ring-white/35 hover:bg-white/10">Make an invoice</Link>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-7 text-[15px] text-blue-100">
              {['Free', 'No signup', 'Works on any phone'].map((x) => (
                <li key={x} className="inline-flex items-center gap-1.5"><Check className="w-4 h-4 text-green-400" strokeWidth={2.5} aria-hidden /> {x}</li>
              ))}
            </ul>
          </div>
          <div className="relative h-[430px] sm:h-[520px] lg:h-[640px] lg:-mr-6">
            <div className="absolute inset-x-0 top-0 text-slate-900" aria-label="Sample estimate">
              <DocPreview doc={sample} />
            </div>
            <div className="absolute bottom-7 sm:bottom-10 left-1/2 -translate-x-1/2 lg:left-0 lg:translate-x-[-14%] w-[290px] bg-white text-slate-900 rounded-xl p-4 shadow-[0_18px_50px_-10px_rgba(8,14,40,.55)] flex gap-3 items-center">
              <CheckCircle2 className="w-10 h-10 shrink-0 text-green-600" strokeWidth={1.75} aria-hidden />
              <p className="leading-snug">
                <span className="block font-bold">Approved by Jane Smith</span>
                <span className="block text-[15px] text-slate-600">$500.00 deposit to start</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Makers */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-16 sm:py-20">
        <h2 className="text-3xl sm:text-4xl font-extrabold mb-8">What do you need to send?</h2>
        <div className="grid sm:grid-cols-2 gap-x-12 gap-y-4">
          {MAKERS.map((t) => <ToolRow key={t.href} tool={t} />)}
        </div>
      </section>

      {/* One job, start to finish */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-10">One job, from first price to final payment</h2>
          <ol className="grid md:grid-cols-4">
            {TRACK.map(([title, body], i) => (
              <li key={title} className="relative pl-10 pb-8 md:pl-0 md:pb-0 md:pr-8">
                <span className={`absolute md:relative left-0 top-0 w-7 h-7 rounded-full flex items-center justify-center ${i === 3 ? 'bg-green-600' : 'bg-blue-600'} text-white z-10`}>
                  <Check className="w-4 h-4" strokeWidth={3} aria-hidden />
                </span>
                {i < 3 && <span className="absolute bg-blue-200 left-[13px] top-7 bottom-0 w-0.5 md:left-7 md:right-0 md:top-[13px] md:bottom-auto md:w-auto md:h-0.5" aria-hidden />}
                <h3 className="text-xl font-bold md:mt-4">{title}</h3>
                <p className="text-slate-600 mt-1.5 leading-relaxed">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Getting paid */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-16 sm:py-20 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        <div>
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-5">Late payment hurts. Asking sooner helps.</h2>
          <p className="text-lg text-slate-600 leading-relaxed mb-6">
            59% of US small businesses have invoices more than 30 days overdue. The ones with nothing overdue are far more likely to ask for payment right away. So that’s how Aretifi is set up.
          </p>
          <ul className="space-y-3">
            {['Invoices are due on receipt unless you choose a later date', 'Your own pay link sits on the invoice, so paying takes one tap', 'Ask for a deposit on the estimate, before you buy materials', 'See what you’re owed, and send a reminder that’s already written'].map((x) => (
              <li key={x} className="flex gap-3"><Check className="w-5 h-5 mt-0.5 shrink-0 text-green-600" strokeWidth={2.5} aria-hidden /> {x}</li>
            ))}
          </ul>
        </div>
        <figure>
          <figcaption className="font-bold text-lg mb-5">Businesses that ask for payment right away</figcaption>
          {([['With no overdue invoices', 64, 'bg-blue-600'], ['With overdue invoices', 34, 'bg-slate-300']] as const).map(([label, n, c]) => (
            <div key={label} className="mb-5">
              <div className="flex justify-between items-baseline mb-1.5"><span className="text-slate-600">{label}</span><span className="font-display text-3xl font-bold">{n}%</span></div>
              <div className="h-4 bg-slate-100 rounded"><div className={`h-4 rounded ${c}`} style={{ width: `${n}%` }} /></div>
            </div>
          ))}
          <p className="text-sm text-slate-500">
            Source: <a href={LATE_PAY_STAT.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-blue-700">{LATE_PAY_STAT.source}</a>
          </p>
        </figure>
      </section>

      {/* Templates */}
      <section className="border-t border-slate-200 py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-3">Start from your trade</h2>
          <p className="text-lg text-slate-600 mb-7">Every template has sample line items for a typical job, ready to change.</p>
          <div className="flex flex-wrap gap-2.5">
            {TRADES.map((t) => (
              <Link key={t.key} href={`/templates/${t.key}-estimate-template`} className="btn btn-secondary hover:text-blue-700 hover:ring-blue-500">{t.name}</Link>
            ))}
            <Link href="/templates" className="btn btn-text">All templates <ArrowRight className="w-4 h-4" aria-hidden /></Link>
          </div>
        </div>
      </section>

      {/* More tools */}
      <section className="border-t border-slate-200 py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-8">Free calculators and tools</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-3">
            {POPULAR.map((t) => <ToolRow key={t.href} tool={t} />)}
          </div>
          <Link href="/tools" className="btn btn-secondary mt-8">See all free tools</Link>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-8">What it costs</h2>
          <div className="grid md:grid-cols-2 rounded-xl overflow-hidden border border-slate-200 bg-white">
            <div className="p-7 sm:p-9">
              <p className="text-xl font-bold">Free</p>
              <p className="font-display text-5xl font-bold my-3">$0</p>
              <ul className="space-y-2.5 text-slate-700 mb-7">
                {['Estimates, quotes, invoices and receipts', 'Your logo and business details', 'AI line items, 20 uses a day', 'Online approval and your own pay link', 'PDF download'].map((x) => (
                  <li key={x} className="flex gap-2.5"><Check className="w-5 h-5 mt-0.5 shrink-0 text-green-600" strokeWidth={2.5} aria-hidden /> {x}</li>
                ))}
              </ul>
              <Link href="/estimate-maker" className="btn btn-primary w-full">Start free</Link>
            </div>
            <div className="p-7 sm:p-9 border-t md:border-t-0 md:border-l border-slate-200">
              <p className="text-xl font-bold">Pro <span className="font-normal text-slate-500">(coming soon)</span></p>
              <p className="font-display text-5xl font-bold my-3">$9<span className="text-lg text-slate-500">/mo</span></p>
              <ul className="space-y-2.5 text-slate-700 mb-7">
                {['Everything in Free', 'Reminders that send themselves', 'Customers and job history on any device', 'No “Made free at aretifi.com” line'].map((x) => (
                  <li key={x} className="flex gap-2.5"><Check className="w-5 h-5 mt-0.5 shrink-0 text-slate-400" strokeWidth={2.5} aria-hidden /> {x}</li>
                ))}
              </ul>
              <LeadForm tool="pro-waitlist" cta="Tell me when it’s ready" />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-16 sm:py-20">
        <FaqSection faqs={faqs} title="Questions" />
      </section>

      <section className="bg-blue-600 text-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Your next estimate is two minutes away.</h2>
          <Link href="/estimate-maker" className="btn btn-lg btn-light shrink-0">Make a free estimate</Link>
        </div>
      </section>
    </div>
  );
}
