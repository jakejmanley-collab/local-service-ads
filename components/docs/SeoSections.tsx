import Link from 'next/link';
import { Plus } from 'lucide-react';

export interface Faq {
  q: string;
  a: string;
}

export interface Stat {
  text: string;
  source: string;
  url: string;
}

const QUICKBOOKS_2026 = {
  source: 'Intuit QuickBooks, 2026 Small Business Late Payments Report',
  url: 'https://quickbooks.intuit.com/r/small-business-data/small-business-late-payments-report-2026/',
};

export const LATE_PAY_STAT: Stat = {
  text: '59% of US small businesses have invoices more than 30 days overdue, up from 47% a year earlier. Businesses with unpaid invoices are owed $17,700 on average.',
  ...QUICKBOOKS_2026,
};

export const PAY_NOW_STAT: Stat = {
  text: 'Among businesses with no overdue invoices, 64% ask for payment right away. Among those with overdue invoices, only 34% do.',
  ...QUICKBOOKS_2026,
};

export const QUOTE_STAT: Stat = {
  text: '62% of homeowners plan to compare three or more contractor quotes, up from 40% in 2025.',
  source: 'Modernize, 2026 Homeowner Insights Report',
  url: 'https://modernize.com/pros/2026-homeowner-insights-report',
};

export const CASH_STAT: Stat = {
  text: 'US consumers still use cash for about 1 in 7 payments.',
  source: 'Federal Reserve Financial Services, 2026 Diary of Consumer Payment Choice',
  url: 'https://www.frbservices.org/news/press-releases/2026-diary-consumer-payment-choice-consumer-habits-hold-steady-payment-options-grow/',
};

export function StatCallout({ text, source, url }: Stat) {
  return (
    <figure className="bg-blue-50 rounded-xl px-6 py-6 sm:px-8 my-6">
      <blockquote className="font-display text-xl sm:text-2xl font-bold leading-snug text-blue-950">{text}</blockquote>
      <figcaption className="text-sm text-slate-600 mt-3">
        Source:{' '}
        <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-blue-700">
          {source}
        </a>
      </figcaption>
    </figure>
  );
}

export function HowItWorks({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
      {steps.map((s, i) => (
        <li key={s.title} className="border-t-2 border-blue-600 pt-4">
          <p className="font-bold text-lg mb-1.5"><span className="text-blue-600">{i + 1}.</span> {s.title}</p>
          <p className="text-[15px] text-slate-600 leading-relaxed">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function FaqSection({ faqs, title = 'Frequently asked questions' }: { faqs: Faq[]; title?: string }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <section>
      <h2 className="text-3xl font-extrabold mb-4">{title}</h2>
      <div className="divide-y divide-slate-200 border-y border-slate-200">
        {faqs.map((f) => (
          <details key={f.q} className="group">
            <summary className="font-bold text-[17px] cursor-pointer list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-4 py-4 hover:text-blue-700">
              {f.q}
              <Plus className="w-5 h-5 shrink-0 text-slate-400 group-open:rotate-45 transition-transform" aria-hidden />
            </summary>
            <p className="text-slate-600 pb-5 pr-9 leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </section>
  );
}

export function AppSchema({ name, description, url }: { name: string; description: string; url: string }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    description,
    url,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

export function RelatedLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="border border-slate-300 rounded-lg px-3.5 py-2 text-[15px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 transition-colors">
          {l.label}
        </Link>
      ))}
    </div>
  );
}
