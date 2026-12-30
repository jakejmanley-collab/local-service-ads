import type { Metadata } from 'next';
import MakerHero from '@/components/MakerHero';
import DocMaker from '@/components/docs/DocMaker';
import { AppSchema, FaqSection, HowItWorks, QUOTE_STAT, RelatedLinks, StatCallout } from '@/components/docs/SeoSections';
import { QUOTE_TRADES, TRADES } from '@/lib/templates';

export const metadata: Metadata = {
  title: 'Free Quote Maker for Contractors (No Signup)',
  description: 'Make a fixed-price quote in 2 minutes. List the work, say what’s not included, then download a PDF or send a link your customer can accept online.',
  alternates: { canonical: '/quote-maker' },
};

const faqs = [
  { q: 'Is the quote maker free?', a: 'Yes. Make, download and send quotes with no signup. Your business details stay saved on your device, so the next one is faster.' },
  { q: 'What’s the difference between a quote and an estimate?', a: 'A quote is a fixed price for the work you list. An estimate is your best guess, and the final bill can change. Send an estimate when you can’t see the whole job yet, and a quote once you’re sure of the price.' },
  { q: 'Is a quotation the same as a quote?', a: 'Yes. “Quotation” is the longer word for the same thing. Both mean a set price for a set piece of work.' },
  { q: 'How does my customer accept the quote?', a: 'Click “Send a link they can accept” and text or email the link. They type their name and tap Accept. You can see it in your “Sent from this device” list.' },
  { q: 'What happens when a quote expires?', a: 'After the “Valid until” date, the online quote shows it has expired and can’t be accepted. The customer is asked to contact you for an up-to-date price, so you’re not held to last season’s material costs.' },
  { q: 'What if the job turns out bigger than I quoted?', a: 'That’s what the “Not included & assumptions” box is for. Write down what your price doesn’t cover, and price any extra work before you start it. If you’re not sure what you’ll find, send an estimate instead.' },
  { q: 'Can I turn a quote into an invoice?', a: 'Yes. Click “Turn into invoice” and the customer, job and line items carry over with a new number and date.' },
];

const COMPARE = [
  ['The price', 'Fixed for the work listed', 'Your best guess, and it can change'],
  ['Send it when', 'You’ve seen the job and know your costs', 'You can’t see everything yet'],
  ['Good for', 'Water heater swaps, fence runs, repaints, set cleaning visits', 'Repairs behind walls, old wiring, storm damage'],
  ['Biggest risk', 'You cover the cost if you missed something', 'The customer is surprised by the final bill'],
  ['Protect yourself', 'List what’s not included, and set an expiry date', 'Say what could change the price'],
];

export default function QuoteMakerPage() {
  return (
    <div>
      <AppSchema name="Aretifi Quote Maker" description="Free online quote maker for contractors and trade businesses." url="https://www.aretifi.com/quote-maker" />
      <MakerHero title="Free quote maker for contractors">
        Give your customer one clear, fixed price. List the work, say what’s not included, then send a link they can accept from their phone or download a PDF.
      </MakerHero>

      <DocMaker kind="quote" />

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-16 no-print">
        <section>
          <h2 className="text-3xl font-extrabold mb-6">How it works</h2>
          <HowItWorks
            steps={[
              { title: 'List the work', body: 'Type your line items, or describe the job and let AI draft them. Check every price, since this one is fixed.' },
              { title: 'Say what’s not included', body: 'One or two lines here prevent most arguments later.' },
              { title: 'Set an end date', body: 'Quotes are good for 30 days unless you change it.' },
              { title: 'Send it', body: 'Your customer taps Accept, and you turn the quote into an invoice when the job’s done.' },
            ]}
          />
        </section>

        <section id="quote-vs-estimate">
          <h2 className="text-3xl font-extrabold mb-3">Quote vs estimate: which should you send?</h2>
          <p className="text-slate-600 leading-relaxed mb-6">
            People mix the two words up, so say which one you’re giving. As one government-backed business guide puts it, a quotation is “an agreed fixed price” (
            <a className="underline underline-offset-2 hover:text-blue-700" href="https://www.nibusinessinfo.co.uk/content/difference-between-quotation-and-estimate" target="_blank" rel="noopener noreferrer">nibusinessinfo.co.uk</a>
            ), while an estimate can change. Rules on when a quote is binding differ from place to place, so check yours if a job is large.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead>
                <tr className="border-b-2 border-slate-900">
                  <th className="py-3 pr-4 w-[22%]"><span className="sr-only">Compare</span></th>
                  <th className="py-3 pr-4 font-display text-xl font-bold text-blue-700">Quote</th>
                  <th className="py-3 font-display text-xl font-bold">Estimate</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([k, a, b]) => (
                  <tr key={k} className="border-b border-slate-200 align-top">
                    <th scope="row" className="py-3 pr-4 font-medium text-slate-500">{k}</th>
                    <td className="py-3 pr-4">{a}</td>
                    <td className="py-3">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-slate-600">
            Not sure of the price yet? Start in the <a href="/estimate-maker" className="btn-text">estimate maker</a>. Once you’ve seen the job, “Price is final? Make it a quote” carries everything over.
          </p>
        </section>

        <StatCallout {...QUOTE_STAT} />

        <section className="prose prose-slate max-w-none">
          <h2>What to put on a contractor quote</h2>
          <p>
            With more customers comparing quotes, make yours easy to compare. A customer should be able to see what they’re getting without calling you.
          </p>
          <ul>
            <li><strong>The word “Quote”,</strong> a number and the date, so nobody mistakes it for a rough guess.</li>
            <li><strong>The work, line by line:</strong> what you’ll do, where, and with which materials.</li>
            <li><strong>One total,</strong> including any tax, so there’s no math for the customer to do.</li>
            <li><strong>What’s not included:</strong> wall repairs, permits, disposal or anything the customer supplies.</li>
            <li><strong>What you’re assuming:</strong> clear access, sound framing, working shutoffs.</li>
            <li><strong>When the price ends</strong> and how much deposit holds the date.</li>
          </ul>
        </section>

        <FaqSection faqs={faqs} />

        <section>
          <h2 className="text-2xl font-extrabold mb-3">Quote templates by trade</h2>
          <RelatedLinks
            links={[
              ...QUOTE_TRADES.map((k) => ({ href: `/templates/${k}-quote-template`, label: `${TRADES.find((t) => t.key === k)!.name} quote template` })),
              { href: '/estimate-maker', label: 'Free estimate maker' },
              { href: '/invoice-maker', label: 'Free invoice maker' },
              { href: '/tools/job-pricing-estimator', label: 'What should I charge?' },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
