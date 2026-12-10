import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import DocMaker from '@/components/docs/DocMaker';
import { AppSchema, FaqSection, HowItWorks, LATE_PAY_STAT, RelatedLinks, StatCallout } from '@/components/docs/SeoSections';
import { TEMPLATE_PAGES, TRADES, findTemplate } from '@/lib/templates';

export const dynamicParams = false;

export function generateStaticParams() {
  return TEMPLATE_PAGES.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = findTemplate(params.slug);
  if (!t) return {};
  const Kind = t.kind === 'estimate' ? 'Estimate' : 'Invoice';
  const title = `Free ${t.trade.name} ${Kind} Template (Fill Online, PDF)`;
  const description =
    t.kind === 'estimate'
      ? `Free ${t.trade.name.toLowerCase()} estimate template with sample line items. Fill it in online, add your logo, download a PDF or send it for approval.`
      : `Free ${t.trade.name.toLowerCase()} invoice template with sample line items. Fill it in online, add your logo, download a PDF or send it with a pay link.`;
  return { title, description, alternates: { canonical: `/templates/${t.slug}` } };
}

export default function TemplatePage({ params }: { params: { slug: string } }) {
  const t = findTemplate(params.slug);
  if (!t) notFound();
  const { trade, kind } = t;
  const isEstimate = kind === 'estimate';
  const Kind = isEstimate ? 'Estimate' : 'Invoice';
  const kindLower = kind;
  const other = `${trade.key}-${isEstimate ? 'invoice' : 'estimate'}-template`;

  const genericFaqs = isEstimate
    ? [
        { q: `Is this ${trade.name.toLowerCase()} estimate template free?`, a: 'Yes. Fill it in, download a PDF or send it online as many times as you like. No signup, and your business details are saved on your device.' },
        { q: 'Can my customer approve the estimate online?', a: 'Yes. Click “Send online”, then text or email the link. Your customer types their name and taps Approve, and you can check the status from your list.' },
        { q: 'Can I change the sample line items?', a: `Yes. The sample items are a typical ${trade.name.toLowerCase()} job to get you started. Edit, delete or add lines, or describe your job and let AI write new ones.` },
      ]
    : [
        { q: `Is this ${trade.name.toLowerCase()} invoice template free?`, a: 'Yes. Fill it in, download a PDF or send it online as many times as you like. No signup needed.' },
        { q: 'How do customers pay the invoice?', a: 'Paste your own Stripe, Square, PayPal or Venmo link. The online invoice shows a Pay now button and the money goes straight to you.' },
        { q: 'Can I start from an estimate I already sent?', a: 'Yes. In the estimate maker, click “Turn into invoice” and the customer, job and line items carry over.' },
      ];
  const faqs = [...trade.faqs, ...genericFaqs];

  return (
    <div className="bg-slate-50">
      <AppSchema
        name={`${trade.name} ${Kind} Template`}
        description={`Free online ${trade.name.toLowerCase()} ${kindLower} template.`}
        url={`https://www.aretifi.com/templates/${t.slug}`}
      />
      <section className="max-w-4xl mx-auto px-6 pt-10 pb-8 text-center no-print">
        <nav className="text-sm text-slate-500 mb-4">
          <Link href="/templates" className="hover:underline">Templates</Link> / {trade.name}
        </nav>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
          Free {trade.name} {Kind} Template
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          A ready-to-use {trade.pro} {kindLower} with sample line items. Fill it in below, add your logo, then download a PDF or send a link your customer can{' '}
          {isEstimate ? 'approve' : 'pay'} from their phone.
        </p>
      </section>

      <DocMaker kind={kind} presetItems={trade.items} presetJobTitle={trade.jobTitle} presetTrade={trade.aiTrade} />

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-14 no-print">
        <section className="prose prose-slate max-w-none">
          <h2>
            About this {trade.name.toLowerCase()} {kindLower} template
          </h2>
          <p>{trade.intro}</p>
          <p>
            The sample above is a typical {trade.jobTitle.toLowerCase()} job. Prices are examples only, so replace them with your own rates. Everything you type stays on
            your device until you choose to send it.
          </p>

          <h2>What to include on a {trade.pro} {kindLower}</h2>
          <ul>
            {trade.include.map((i) => (
              <li key={i}>{i}</li>
            ))}
            {isEstimate ? <li>How long the price is valid (30 days is common)</li> : <li>A clear due date and how to pay</li>}
          </ul>

          <h2>{isEstimate ? `Pricing tips for ${trade.name.toLowerCase()} estimates` : `Tips for getting paid on ${trade.name.toLowerCase()} jobs`}</h2>
          <ul>
            {(isEstimate
              ? trade.pricingTips
              : [
                  'Send the invoice the same day you finish, while the work is fresh in the customer’s mind.',
                  'Add a pay link so the customer can pay from their phone in a minute.',
                  'Show any deposit already paid so the balance due is obvious.',
                  ...trade.pricingTips.slice(0, 2),
                ]
            ).map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>

        {trade.stat && <StatCallout {...trade.stat} />}
        <StatCallout {...LATE_PAY_STAT} />

        <section>
          <h2 className="text-2xl font-extrabold mb-4">How to use this template</h2>
          <HowItWorks
            steps={[
              { title: 'Add your business', body: 'Name, phone, logo and license number. Saved for next time.' },
              { title: 'Edit the sample lines', body: `Change the example ${trade.pro} items, or describe your job and let AI write them.` },
              { title: 'Check the total', body: 'Add tax, a discount or a deposit. The total updates as you type.' },
              { title: isEstimate ? 'Send for approval' : 'Send and get paid', body: isEstimate ? 'Text or email a link your customer can approve, or download a PDF.' : 'Text or email a link with a Pay now button, or download a PDF.' },
            ]}
          />
        </section>

        <FaqSection faqs={faqs} />

        <section>
          <h2 className="text-xl font-extrabold mb-3">Related templates and tools</h2>
          <RelatedLinks
            links={[
              { href: `/templates/${other}`, label: `${trade.name} ${isEstimate ? 'invoice' : 'estimate'} template` },
              ...TRADES.filter((x) => x.key !== trade.key)
                .slice(0, 4)
                .map((x) => ({ href: `/templates/${x.key}-${kind}-template`, label: `${x.name} ${kindLower} template` })),
              { href: isEstimate ? '/estimate-maker' : '/invoice-maker', label: `Free ${kindLower} maker` },
              { href: '/tools/job-pricing-estimator', label: 'What should I charge?' },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
