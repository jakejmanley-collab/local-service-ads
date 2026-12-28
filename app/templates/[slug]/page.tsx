import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import DocMaker from '@/components/docs/DocMaker';
import { AppSchema, CASH_STAT, FaqSection, HowItWorks, LATE_PAY_STAT, RelatedLinks, StatCallout } from '@/components/docs/SeoSections';
import { DOC_LABEL } from '@/lib/docs';
import { RECEIPT_TRADES, TEMPLATE_PAGES, TRADES, findTemplate } from '@/lib/templates';

export const dynamicParams = false;

const RECEIPT_INTRO: Record<string, string> = {
  contractor:
    'Remodels and bigger jobs are often paid in stages: a deposit, progress payments, then the balance. Give a receipt for each one. It shows the homeowner what they’ve paid so far and what’s left, and it keeps your own records straight when several jobs overlap.',
  plumbing:
    'Plumbing calls are often paid on the spot, while you’re still at the house. A receipt that lists the parts and labor gives the homeowner something to keep for a warranty claim, a home insurance question or a future sale.',
  cleaning:
    'Regular cleaning clients may pay by cash, check or an app, and landlords and offices usually need paperwork for every visit. A short receipt with the date, the rooms and any extras answers the question before it’s asked.',
  handyman:
    'A handyman visit can cover five small jobs and one payment. Listing each task on the receipt shows the customer what they paid for, which helps when they call you back months later about just one of them.',
  roofing:
    'A roof is one of the largest payments a homeowner makes, and an insurer may ask for proof of what was paid. A receipt with the work, the amount and the payment method gives them that, and shows any balance that’s still due.',
};

export function generateStaticParams() {
  return TEMPLATE_PAGES.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = findTemplate(params.slug);
  if (!t) return {};
  const Kind = DOC_LABEL[t.kind];
  const title = `Free ${t.trade.name} ${Kind} Template (Fill Online, PDF)`;
  const description =
    t.kind === 'estimate'
      ? `Free ${t.trade.name.toLowerCase()} estimate template with sample line items. Fill it in online, add your logo, download a PDF or send it for approval.`
      : t.kind === 'receipt'
      ? `Free ${t.trade.name.toLowerCase()} receipt template for cash, check or card payments. Fill it in online, add your logo, then download a PDF or send a link.`
      : `Free ${t.trade.name.toLowerCase()} invoice template with sample line items. Fill it in online, add your logo, download a PDF or send it with a pay link.`;
  return { title, description, alternates: { canonical: `/templates/${t.slug}` } };
}

export default function TemplatePage({ params }: { params: { slug: string } }) {
  const t = findTemplate(params.slug);
  if (!t) notFound();
  const { trade, kind } = t;
  const isEstimate = kind === 'estimate';
  const isReceipt = kind === 'receipt';
  const Kind = DOC_LABEL[kind];
  const kindLower = kind;
  // The same trade's other documents.
  const siblings = TEMPLATE_PAGES.filter((p) => p.trade.key === trade.key && p.kind !== kind);
  const sameKind = TRADES.filter((x) => x.key !== trade.key && (!isReceipt || RECEIPT_TRADES.includes(x.key))).slice(0, 4);

  const genericFaqs = isEstimate
    ? [
        { q: `Is this ${trade.name.toLowerCase()} estimate template free?`, a: 'Yes. Fill it in, download a PDF or send it online as many times as you like. No signup, and your business details are saved on your device.' },
        { q: 'Can my customer approve the estimate online?', a: 'Yes. Click “Send online”, then text or email the link. Your customer types their name and taps Approve, and you can check the status from your list.' },
        { q: 'Can I change the sample line items?', a: `Yes. The sample items are a typical ${trade.name.toLowerCase()} job to get you started. Edit, delete or add lines, or describe your job and let AI write new ones.` },
      ]
    : isReceipt
    ? [
        { q: `Is this ${trade.name.toLowerCase()} receipt template free?`, a: 'Yes. Fill it in, download a PDF or send it online as many times as you like. No signup needed.' },
        { q: 'Can I use it for a cash payment?', a: 'Yes. Choose “Cash” under “Paid by” and check the amount and date. Keep a copy, because cash often leaves no bank record.' },
        { q: 'Can I show a part payment?', a: 'Yes. Type what the customer paid under “Amount paid” and the receipt shows the balance still due. Leave it blank to mark the job paid in full.' },
        { q: 'Can I start from an invoice I already made?', a: 'Yes. In the invoice maker, click “Paid? Make receipt” and the customer, job and line items carry over.' },
      ]
    : [
        { q: `Is this ${trade.name.toLowerCase()} invoice template free?`, a: 'Yes. Fill it in, download a PDF or send it online as many times as you like. No signup needed.' },
        { q: 'How do customers pay the invoice?', a: 'Paste your own Stripe, Square, PayPal or Venmo link. The online invoice shows a Pay now button and the money goes straight to you.' },
        { q: 'Can I start from an estimate I already sent?', a: 'Yes. In the estimate maker, click “Turn into invoice” and the customer, job and line items carry over.' },
      ];
  // The trade FAQs are about quoting, so they don't belong on a receipt page.
  const faqs = isReceipt ? genericFaqs : [...trade.faqs, ...genericFaqs];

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
          A ready-to-use {trade.pro} {kindLower} with sample line items. Fill it in below, add your logo, then download a PDF or send{' '}
          {isReceipt ? 'your customer a link.' : `a link your customer can ${isEstimate ? 'approve' : 'pay'} from their phone.`}
        </p>
      </section>

      <DocMaker kind={kind} presetItems={trade.items} presetJobTitle={trade.jobTitle} presetTrade={trade.aiTrade} />

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-14 no-print">
        <section className="prose prose-slate max-w-none">
          <h2>
            About this {trade.name.toLowerCase()} {kindLower} template
          </h2>
          <p>{isReceipt ? RECEIPT_INTRO[trade.key] : trade.intro}</p>
          <p>
            The sample above is a typical {trade.jobTitle.toLowerCase()} job. {isReceipt ? 'The prices are examples only, so replace them with what you really charged.' : 'Prices are examples only, so replace them with your own rates.'} Everything you type stays on
            your device until you choose to send it.
          </p>

          <h2>What to include on a {trade.pro} {kindLower}</h2>
          <ul>
            {(isReceipt
              ? ['Your business name, phone and license number if you have one', 'The customer’s name and the job address', 'The work or materials the payment covers', 'The date and amount paid', 'How it was paid, with the check number or transaction ID', 'Any balance still owed']
              : [...trade.include, isEstimate ? 'How long the price is valid (30 days is common)' : 'A clear due date and how to pay']
            ).map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>

          <h2>{isReceipt ? `Tips for ${trade.name.toLowerCase()} receipts` : isEstimate ? `Pricing tips for ${trade.name.toLowerCase()} estimates` : `Tips for getting paid on ${trade.name.toLowerCase()} jobs`}</h2>
          <ul>
            {(isEstimate
              ? trade.pricingTips
              : isReceipt
              ? [
                  'Write the receipt when you’re paid, not at the end of the week.',
                  'Number receipts in order so a missing one is easy to spot.',
                  'For a deposit, list the full job and show the balance due.',
                  'Never write a full card number on a receipt.',
                  'Save a PDF copy for your own records.',
                ]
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

        {trade.stat && !isReceipt && <StatCallout {...trade.stat} />}
        <StatCallout {...(isReceipt ? CASH_STAT : LATE_PAY_STAT)} />

        <section>
          <h2 className="text-2xl font-extrabold mb-4">How to use this template</h2>
          <HowItWorks
            steps={[
              { title: 'Add your business', body: 'Name, phone, logo and license number. Saved for next time.' },
              { title: 'Edit the sample lines', body: isReceipt ? `Change the example ${trade.pro} items to the work you did.` : `Change the example ${trade.pro} items, or describe your job and let AI write them.` },
              isReceipt
                ? { title: 'Add the payment', body: 'Choose how they paid and the date. Type an amount only if it was a part payment.' }
                : { title: 'Check the total', body: 'Add tax, a discount or a deposit. The total updates as you type.' },
              isReceipt
                ? { title: 'Give it to your customer', body: 'Text or email a link, or download a PDF.' }
                : { title: isEstimate ? 'Send for approval' : 'Send and get paid', body: isEstimate ? 'Text or email a link your customer can approve, or download a PDF.' : 'Text or email a link with a Pay now button, or download a PDF.' },
            ]}
          />
        </section>

        <FaqSection faqs={faqs} />

        <section>
          <h2 className="text-xl font-extrabold mb-3">Related templates and tools</h2>
          <RelatedLinks
            links={[
              ...siblings.map((p) => ({ href: `/templates/${p.slug}`, label: `${trade.name} ${p.kind} template` })),
              ...sameKind.map((x) => ({ href: `/templates/${x.key}-${kind}-template`, label: `${x.name} ${kindLower} template` })),
              { href: `/${kind}-maker`, label: `Free ${kindLower} maker` },
              { href: '/tools/job-pricing-estimator', label: 'What should I charge?' },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
