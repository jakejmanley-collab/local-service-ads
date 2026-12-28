import Link from 'next/link';

export interface Faq {
  q: string;
  a: string;
}

export const LATE_PAY_STAT = {
  text: '56% of US small businesses are waiting on unpaid invoices, and those businesses are owed $17,500 on average. 47% have invoices more than 30 days overdue.',
  source: 'Intuit QuickBooks 2025 Small Business Late Payments Report',
  url: 'https://quickbooks.intuit.com/r/small-business-data/small-business-late-payments-report-2025/',
};

export const CASH_STAT = {
  text: 'US consumers still use cash for about 1 in 7 payments.',
  source: 'Federal Reserve Financial Services, 2026 Diary of Consumer Payment Choice',
  url: 'https://www.frbservices.org/news/press-releases/2026-diary-consumer-payment-choice-consumer-habits-hold-steady-payment-options-grow/',
};

export function StatCallout({ text, source, url }: { text: string; source: string; url: string }) {
  return (
    <div className="bg-blue-50 border-l-4 border-blue-600 rounded-r-xl p-5 my-6">
      <p className="font-semibold text-slate-800">{text}</p>
      <p className="text-xs text-slate-500 mt-2">
        Source:{' '}
        <a href={url} target="_blank" rel="noopener noreferrer" className="underline">
          {source}
        </a>
      </p>
    </div>
  );
}

export function HowItWorks({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {steps.map((s, i) => (
        <li key={s.title} className="bg-white border border-slate-200 rounded-2xl p-5">
          <span className="inline-flex w-8 h-8 rounded-full bg-blue-600 text-white font-black items-center justify-center mb-3">{i + 1}</span>
          <p className="font-extrabold mb-1">{s.title}</p>
          <p className="text-sm text-slate-600">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <section>
      <h2 className="text-2xl font-extrabold mb-4">Frequently asked questions</h2>
      <div className="space-y-3">
        {faqs.map((f) => (
          <details key={f.q} className="bg-white border border-slate-200 rounded-xl p-4 group">
            <summary className="font-bold cursor-pointer list-none flex justify-between">
              {f.q}
              <span className="text-slate-400 group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="text-slate-600 mt-2 text-sm leading-relaxed">{f.a}</p>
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
        <Link key={l.href} href={l.href} className="bg-white border border-slate-200 rounded-full px-4 py-2 text-sm font-semibold hover:border-blue-500 hover:text-blue-600">
          {l.label}
        </Link>
      ))}
    </div>
  );
}
