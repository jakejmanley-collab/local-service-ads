import type { Metadata } from 'next';
import Link from 'next/link';
import DocPreview from '@/components/docs/DocPreview';
import LeadForm from '@/components/docs/LeadForm';
import { AppSchema, FaqSection, LATE_PAY_STAT, StatCallout } from '@/components/docs/SeoSections';
import { blankDoc } from '@/lib/docs';
import { TRADES } from '@/lib/templates';

export const metadata: Metadata = {
  title: { absolute: 'Aretifi | Free Estimates & Invoices for Trade Businesses' },
  description:
    'Make professional estimates and invoices in 2 minutes. Customers approve online, then you invoice in one click. Free for contractors, cleaners, handymen and trade pros.',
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
  { q: 'Is Aretifi really free?', a: 'Yes. Making, downloading and sending estimates and invoices is free with no signup. A Pro plan with extras like automatic payment reminders is coming, and the free tools will stay free.' },
  { q: 'Do I need to create an account?', a: 'No. Your business details are saved on your device, so you can start right away. Accounts that sync across your phone and computer are coming with Pro.' },
  { q: 'How do customers approve or pay?', a: 'Send them the online link by text or email. Estimates have an Approve button, and both estimates and invoices can show a Pay button that opens your own Stripe, Square, PayPal or Venmo link.' },
  { q: 'Does Aretifi handle my money?', a: 'No. Payments go straight from your customer to your own payment account. Aretifi never holds your money.' },
  { q: 'Which trades is it for?', a: 'Any trade or home service business: general contractors, handymen, plumbers, electricians, HVAC, painters, roofers, lawn care, cleaners, pressure washers and more.' },
];

export default function Home() {
  return (
    <main className="bg-slate-50 text-slate-900">
      <AppSchema name="Aretifi" description="Free estimates and invoices for trade businesses." url="https://www.aretifi.com/" />

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="inline-block bg-blue-100 text-blue-700 font-bold px-4 py-1.5 rounded-full text-sm mb-6">For contractors, cleaners, handymen &amp; trade pros</p>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6">
            Send a pro estimate in 2 minutes. <span className="text-blue-600">Get approved. Get paid.</span>
          </h1>
          <p className="text-xl text-slate-600 mb-8 leading-relaxed">
            Describe the job and Aretifi writes the line items. Your customer approves from their phone, and you turn it into an invoice in one click.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/estimate-maker" className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 shadow-lg text-center">
              Make a free estimate
            </Link>
            <Link href="/invoice-maker" className="bg-white border border-slate-300 px-8 py-4 rounded-xl font-bold text-lg hover:bg-slate-100 text-center">
              Make an invoice
            </Link>
          </div>
          <p className="text-sm text-slate-500 mt-4">
            Free · No signup · Works on your phone · Already paid?{' '}
            <Link href="/receipt-maker" className="font-bold text-blue-600 hover:underline">Make a receipt</Link>
          </p>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-br from-blue-200 to-indigo-200 rounded-3xl blur-2xl opacity-60" aria-hidden />
          <div className="relative scale-[0.92] origin-top">
            <DocPreview doc={sample} />
            <div className="absolute -bottom-6 left-6 right-6 bg-green-600 text-white rounded-xl px-5 py-3 font-extrabold shadow-xl text-center">
              ✅ Approved by Jane Smith · just now
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-extrabold text-center mb-10">From quote to paid, without the paperwork</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              ['📝', 'Describe the job', 'Type what you’re doing. AI drafts labor and materials with suggested prices you can change.'],
              ['📲', 'Text the link', 'Your customer opens a clean, branded estimate on their phone. No app, no login.'],
              ['✅', 'They tap Approve', 'See when it’s viewed and approved. Collect a deposit with your own pay link.'],
              ['💵', 'Invoice in one click', 'Job done? Turn the estimate into an invoice and send it with a Pay now button.'],
            ].map(([icon, title, body]) => (
              <div key={title} className="text-center p-4">
                <div className="text-4xl mb-3">{icon}</div>
                <h3 className="font-extrabold text-lg mb-2">{title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-extrabold text-center mb-4">Look like the professional you are</h2>
        <p className="text-center text-slate-600 text-lg mb-6">
          Customers compare quotes. A clear, itemized estimate with your logo beats a number in a text message, and a pay link gets you paid sooner.
        </p>
        <StatCallout {...LATE_PAY_STAT} />
      </section>

      {/* Templates */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-extrabold text-center mb-3">Start from a template for your trade</h2>
          <p className="text-center text-slate-600 mb-8">Sample line items for a typical job, ready to edit.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {TRADES.map((t) => (
              <Link
                key={t.key}
                href={`/templates/${t.key}-estimate-template`}
                className="bg-slate-50 border border-slate-200 rounded-full px-5 py-2.5 font-semibold hover:border-blue-500 hover:text-blue-600"
              >
                {t.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-extrabold text-center mb-10">Simple pricing</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white border-2 border-blue-600 rounded-3xl p-8 shadow-lg">
            <p className="text-sm font-bold text-blue-600 uppercase tracking-wider">Free</p>
            <p className="text-5xl font-black my-3">$0</p>
            <ul className="space-y-2 text-slate-700 mb-6">
              <li>✓ Unlimited estimates and invoices</li>
              <li>✓ Your logo and business details</li>
              <li>✓ AI line items with suggested prices</li>
              <li>✓ Online approval and pay links</li>
              <li>✓ PDF download</li>
            </ul>
            <Link href="/estimate-maker" className="block text-center bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700">
              Start free
            </Link>
          </div>
          <div className="bg-slate-900 text-white rounded-3xl p-8">
            <p className="text-sm font-bold text-amber-400 uppercase tracking-wider">Pro · coming soon</p>
            <p className="text-5xl font-black my-3">
              $9<span className="text-lg font-bold text-slate-400">/mo</span>
            </p>
            <ul className="space-y-2 text-slate-300 mb-6">
              <li>✓ Everything in Free</li>
              <li>✓ Automatic payment reminders</li>
              <li>✓ Customer list and job history on any device</li>
              <li>✓ Remove “Made with Aretifi”</li>
            </ul>
            <div className="bg-white rounded-xl p-3">
              <LeadForm tool="pro-waitlist" cta="Tell me when it’s ready" />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-6 pb-16">
        <FaqSection faqs={faqs} />
      </section>

      {/* Bottom CTA */}
      <section className="bg-blue-600 text-white py-16 text-center px-6">
        <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Your next estimate is two minutes away.</h2>
        <Link href="/estimate-maker" className="inline-block bg-white text-blue-700 px-10 py-4 rounded-xl font-extrabold text-lg hover:bg-blue-50">
          Make a free estimate
        </Link>
      </section>
    </main>
  );
}
