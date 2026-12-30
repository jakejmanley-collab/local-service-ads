import type { Metadata } from 'next';
import Link from 'next/link';
import MakerHero from '@/components/MakerHero';
import { LATE_PAY_STAT, StatCallout } from '@/components/docs/SeoSections';
import { DOC_LABEL } from '@/lib/docs';
import { TRADES, kindsFor } from '@/lib/templates';

export const metadata: Metadata = {
  title: 'Free Estimate, Quote, Invoice & Receipt Templates by Trade',
  description: 'Free estimate, quote, invoice and receipt templates for contractors, handymen, plumbers, electricians, HVAC, painters, roofers, lawn care, cleaners and pressure washers.',
  alternates: { canonical: '/templates' },
};

export default function TemplatesIndex() {
  return (
    <div>
      <MakerHero title="Free templates by trade" points={['Estimates', 'Quotes', 'Invoices', 'Receipts']}>
        Each template comes with sample line items for a typical job. Fill it in online, add your logo, then download a PDF or send it to your customer.
      </MakerHero>
      <div className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
        <ul className="border-t border-slate-200 divide-y divide-slate-200">
          {TRADES.map((t) => (
            <li key={t.key} className="py-5 grid md:grid-cols-[1fr_auto] gap-3 md:items-center">
              <div>
                <h2 className="text-xl font-bold">{t.name}</h2>
                <p className="text-[15px] text-slate-500">Sample job: {t.jobTitle}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {kindsFor(t.key).map((k) => (
                  <Link key={k} href={`/templates/${t.key}-${k}-template`} aria-label={`${t.name} ${k} template`} className="btn btn-secondary min-h-[40px] px-3.5 hover:text-blue-700 hover:ring-blue-500">
                    {DOC_LABEL[k]}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>

        <div className="prose prose-slate max-w-none mt-14">
          <h2>Why use a trade-specific template?</h2>
          <p>
            A generic invoice template doesn’t know that roofers price by the square, painters by the square foot, or that cleaners charge more for the first visit.
            Starting from a template built for your trade means the line items already look right, so you spend less time typing and your customer sees a price
            that makes sense for the work.
          </p>
          <p>
            Every template works the same way: edit the sample lines, add your business details once, and send. When an estimate or quote gets a yes, turn it into an
            invoice in one click, and once it’s paid, turn the invoice into a receipt. Paid on the spot? Go straight to the{' '}
            <Link href="/receipt-maker">receipt maker</Link>.
          </p>
        </div>
        <StatCallout {...LATE_PAY_STAT} />
      </div>
    </div>
  );
}
