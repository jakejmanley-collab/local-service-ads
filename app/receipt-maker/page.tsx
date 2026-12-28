import type { Metadata } from 'next';
import DocMaker from '@/components/docs/DocMaker';
import { AppSchema, CASH_STAT, FaqSection, HowItWorks, RelatedLinks, StatCallout } from '@/components/docs/SeoSections';

export const metadata: Metadata = {
  title: 'Free Receipt Maker for Contractors & Service Businesses',
  description: 'Make a receipt for cash, check or card payments in a minute. Add your logo, mark it paid in full, then download a PDF or send a link. Free, no signup.',
  alternates: { canonical: '/receipt-maker' },
};

const faqs = [
  {
    q: 'Is the receipt maker free?',
    a: 'Yes. Make, download and send as many receipts as you like with no signup. Your business details stay saved on your device for next time.',
  },
  {
    q: 'How do I write a receipt for a cash payment?',
    a: 'Choose “Cash” under “Paid by”, enter the date and the work you did, and check the amount. Give the customer the PDF or send the link, and keep a copy yourself. With cash there is often no bank record, so the receipt is the record you both have.',
  },
  {
    q: 'What is the difference between an invoice and a receipt?',
    a: 'An invoice asks for payment and is sent before the customer pays. A receipt confirms the payment and is given after. In our invoice maker you can turn an invoice into a receipt once it’s paid.',
  },
  {
    q: 'Can I make a receipt for a deposit or part payment?',
    a: 'Yes. List the full job, then type what the customer paid under “Amount paid”. The receipt shows the amount paid and the balance still due.',
  },
  {
    q: 'Should I put the customer’s card number on a receipt?',
    a: 'No. Never write a full card number on a receipt. The payment method and your payment app’s transaction ID are enough to find the payment later.',
  },
  {
    q: 'How do I save the receipt as a PDF?',
    a: 'Click “Download PDF” and choose “Save as PDF” in the print window. On a phone, use the share button in the print window to save or send it.',
  },
];

export default function ReceiptMakerPage() {
  return (
    <div className="bg-slate-50">
      <AppSchema name="Aretifi Receipt Maker" description="Free online receipt maker for contractors and service businesses." url="https://www.aretifi.com/receipt-maker" />
      <section className="max-w-4xl mx-auto px-6 pt-12 pb-8 text-center no-print">
        <p className="inline-block bg-blue-100 text-blue-700 font-bold px-4 py-1.5 rounded-full text-sm mb-4">Free · No signup · Works on your phone</p>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">Free Receipt Maker</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Got paid? Give your customer a clean receipt before you leave. Works for cash, checks, cards and payment apps. Download a PDF or send a link.
        </p>
      </section>

      <DocMaker kind="receipt" />

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-14 no-print">
        <section>
          <h2 className="text-2xl font-extrabold mb-4">How it works</h2>
          <HowItWorks
            steps={[
              { title: 'Say how they paid', body: 'Cash, check, card, bank transfer or an app. Add the date and a check number if there is one.' },
              { title: 'List the work', body: 'Add what the payment was for, with any tax or discount. The total updates as you type.' },
              { title: 'Full or part payment', body: 'Leave the amount blank for “Paid in full”, or type a part payment to show the balance due.' },
              { title: 'Hand it over', body: 'Text or email a link, or download a PDF. Your details are saved for the next receipt.' },
            ]}
          />
        </section>

        <section className="prose prose-slate max-w-none">
          <h2>What to put on a receipt</h2>
          <ul>
            <li><strong>Your business name and contact details,</strong> so the customer knows who was paid.</li>
            <li><strong>The customer’s name</strong> and, for work on a property, the job address.</li>
            <li><strong>A receipt number and the date paid,</strong> so you can both find it later.</li>
            <li><strong>What the payment was for:</strong> labor, materials or the service, line by line.</li>
            <li><strong>The amount paid</strong> with any tax, and the balance if some is still owed.</li>
            <li><strong>How it was paid:</strong> cash, check number, card or payment app.</li>
          </ul>

          <h2>Cash receipts: why they matter most</h2>
          <p>
            A card payment or bank transfer leaves its own trail. Cash often doesn’t. A written receipt protects the customer if there’s ever a question about
            whether they paid, and it protects you if someone says they paid more than they did. Write it when the money changes hands, not at the end of the week.
          </p>
        </section>

        <StatCallout {...CASH_STAT} />

        <section className="prose prose-slate max-w-none">
          <h2>How long to keep copies</h2>
          <p>
            In the US, the IRS lists receipt books and invoices among the{' '}
            <a href="https://www.irs.gov/businesses/small-businesses-self-employed/what-kind-of-records-should-i-keep" target="_blank" rel="noopener noreferrer">
              documents that support your income
            </a>
            , and its general rule is to{' '}
            <a href="https://www.irs.gov/businesses/small-businesses-self-employed/how-long-should-i-keep-records" target="_blank" rel="noopener noreferrer">
              keep records for 3 years
            </a>
            , with longer periods in some cases. Save a PDF of every receipt you give out. Rules differ outside the US, so check with your tax office or
            accountant.
          </p>
        </section>

        <FaqSection faqs={faqs} />

        <section>
          <h2 className="text-xl font-extrabold mb-3">Receipt templates by trade</h2>
          <RelatedLinks
            links={[
              { href: '/templates/contractor-receipt-template', label: 'Contractor receipt template' },
              { href: '/templates/plumbing-receipt-template', label: 'Plumbing receipt' },
              { href: '/templates/cleaning-receipt-template', label: 'Cleaning receipt' },
              { href: '/templates/handyman-receipt-template', label: 'Handyman receipt' },
              { href: '/templates/roofing-receipt-template', label: 'Roofing receipt' },
              { href: '/invoice-maker', label: 'Free invoice maker' },
              { href: '/estimate-maker', label: 'Free estimate maker' },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
