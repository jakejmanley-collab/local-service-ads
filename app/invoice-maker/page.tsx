import type { Metadata } from 'next';
import DocMaker from '@/components/docs/DocMaker';
import { AppSchema, FaqSection, HowItWorks, LATE_PAY_STAT, RelatedLinks, StatCallout } from '@/components/docs/SeoSections';

export const metadata: Metadata = {
  title: 'Free Invoice Maker for Contractors & Trade Businesses',
  description: 'Make a professional invoice in 2 minutes with your logo, tax and deposit. Download a PDF or send a link with a Pay now button. Free, no signup.',
  alternates: { canonical: '/invoice-maker' },
};

const faqs = [
  {
    q: 'Is the invoice maker free?',
    a: 'Yes. Make, download and send unlimited invoices with no signup. Your business details stay saved on your device so each new invoice takes less time.',
  },
  {
    q: 'How do customers pay the invoice?',
    a: 'Paste your own payment link from Stripe, Square, PayPal or Venmo. The online invoice shows a “Pay now” button that opens your link, so the money goes straight to you. Aretifi never holds your payments.',
  },
  {
    q: 'What payment terms should I put on an invoice?',
    a: 'Many trade businesses ask for payment on completion or within 7 to 14 days. Whatever you choose, put the due date on the invoice and say how to pay. Clear terms are the simplest way to get paid faster.',
  },
  {
    q: 'Can I show a deposit the customer already paid?',
    a: 'Yes. Enter it under “Already paid” and the invoice shows the total, the amount paid and the balance due.',
  },
  {
    q: 'Can I give a receipt once the invoice is paid?',
    a: 'Yes. Click “Paid? Make receipt” and the customer, job and line items carry over. Add how they paid, then download or send the receipt.',
  },
  {
    q: 'How do I save the invoice as a PDF?',
    a: 'Click “Download PDF” and choose “Save as PDF” in the print window. On a phone, use the share button in the print window to save or send it.',
  },
];

export default function InvoiceMakerPage() {
  return (
    <div className="bg-slate-50">
      <AppSchema name="Aretifi Invoice Maker" description="Free online invoice maker for contractors and trade businesses." url="https://www.aretifi.com/invoice-maker" />
      <section className="max-w-4xl mx-auto px-6 pt-12 pb-8 text-center no-print">
        <p className="inline-block bg-blue-100 text-blue-700 font-bold px-4 py-1.5 rounded-full text-sm mb-4">Free · No signup · Works on your phone</p>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">Free Invoice Maker for Contractors</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Bill for the job in two minutes. Add your logo, tax and any deposit, then download a PDF or send a link with a Pay now button.
        </p>
      </section>

      <DocMaker kind="invoice" />

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-14 no-print">
        <section>
          <h2 className="text-2xl font-extrabold mb-4">How it works</h2>
          <HowItWorks
            steps={[
              { title: 'Add your details once', body: 'Business name, phone, logo and license number are saved on your device.' },
              { title: 'List the work', body: 'Type line items or describe the job and let AI fill them in. Add tax, discounts and deposits.' },
              { title: 'Add your pay link', body: 'Paste your Stripe, Square, PayPal or Venmo link so customers can pay from their phone.' },
              { title: 'Send it', body: 'Text or email a link, or download a PDF. Check from your list when it’s been opened.' },
            ]}
          />
        </section>

        <section className="prose prose-slate max-w-none">
          <h2>What to put on a contractor invoice</h2>
          <ul>
            <li><strong>Invoice number and date:</strong> number every invoice so you and your customer can find it later and your books stay tidy.</li>
            <li><strong>Due date:</strong> a real date (“Due Jan 15”) gets paid faster than “net 30”.</li>
            <li><strong>Itemized work:</strong> list labor, materials and any extras that were approved during the job.</li>
            <li><strong>Deposits and balance:</strong> show what was already paid so the amount due is obvious.</li>
            <li><strong>How to pay:</strong> a pay link, or the payment methods you accept.</li>
            <li><strong>Your contact details:</strong> so the customer can call with questions instead of putting the bill aside.</li>
          </ul>
          <h2>How to get paid faster</h2>
          <p>
            Send the invoice the same day you finish the job, while the customer can still see the work. Make it easy to pay from a phone, and follow up politely a
            day or two after the due date. Late payments are common for small businesses, so the fewer steps between your invoice and their payment, the better.
          </p>
        </section>

        <StatCallout {...LATE_PAY_STAT} />

        <FaqSection faqs={faqs} />

        <section>
          <h2 className="text-xl font-extrabold mb-3">Invoice templates by trade</h2>
          <RelatedLinks
            links={[
              { href: '/templates/contractor-invoice-template', label: 'Contractor invoice template' },
              { href: '/templates/handyman-invoice-template', label: 'Handyman invoice' },
              { href: '/templates/plumbing-invoice-template', label: 'Plumbing invoice' },
              { href: '/templates/electrical-invoice-template', label: 'Electrical invoice' },
              { href: '/templates/cleaning-invoice-template', label: 'Cleaning invoice' },
              { href: '/estimate-maker', label: 'Free estimate maker' },
              { href: '/receipt-maker', label: 'Free receipt maker' },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
