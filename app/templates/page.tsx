import type { Metadata } from 'next';
import Link from 'next/link';
import { LATE_PAY_STAT, StatCallout } from '@/components/docs/SeoSections';
import { RECEIPT_TRADES, TRADES } from '@/lib/templates';

export const metadata: Metadata = {
  title: 'Free Estimate, Invoice & Receipt Templates by Trade',
  description: 'Free estimate, invoice and receipt templates for contractors, handymen, plumbers, electricians, HVAC, painters, roofers, lawn care, cleaners and pressure washers.',
  alternates: { canonical: '/templates' },
};

export default function TemplatesIndex() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-14">
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 text-center">Free Estimate, Invoice &amp; Receipt Templates by Trade</h1>
      <p className="text-lg text-slate-600 max-w-2xl mx-auto text-center mb-10">
        Each template comes with sample line items for a typical job. Fill it in online, add your logo, and download a PDF or send it to your customer.
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        {TRADES.map((t) => (
          <div key={t.key} className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="font-extrabold text-lg mb-1">{t.name}</p>
            <p className="text-sm text-slate-500 mb-3">Sample job: {t.jobTitle}</p>
            <div className="flex gap-2">
              <Link href={`/templates/${t.key}-estimate-template`} className="flex-1 text-center bg-blue-600 text-white font-bold text-sm py-2 rounded-lg hover:bg-blue-700">
                Estimate template
              </Link>
              <Link href={`/templates/${t.key}-invoice-template`} className="flex-1 text-center border-2 border-slate-900 font-bold text-sm py-2 rounded-lg hover:bg-slate-100">
                Invoice template
              </Link>
            </div>
            {RECEIPT_TRADES.includes(t.key) && (
              <Link href={`/templates/${t.key}-receipt-template`} className="block mt-3 text-sm font-bold text-blue-600 hover:underline">
                {t.name} receipt template →
              </Link>
            )}
          </div>
        ))}
      </div>

      <div className="prose prose-slate max-w-none mt-14">
        <h2>Why use a trade-specific template?</h2>
        <p>
          A generic invoice template doesn’t know that roofers price by the square, painters by the square foot, or that cleaners charge more for the first visit.
          Starting from a template built for your trade means the line items already look right, so you spend less time typing and your customer sees a price
          that makes sense for the work.
        </p>
        <p>
          Every template works the same way: edit the sample lines, add your business details once, and send. When an estimate is approved, turn it into an
          invoice in one click, and once it’s paid, turn the invoice into a receipt. Paid on the spot? Go straight to the{' '}
          <Link href="/receipt-maker">receipt maker</Link>.
        </p>
      </div>
      <StatCallout {...LATE_PAY_STAT} />
    </div>
  );
}
