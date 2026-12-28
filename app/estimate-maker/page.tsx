import type { Metadata } from 'next';
import DocMaker from '@/components/docs/DocMaker';
import { AppSchema, FaqSection, HowItWorks, LATE_PAY_STAT, RelatedLinks, StatCallout } from '@/components/docs/SeoSections';

export const metadata: Metadata = {
  title: 'Free Estimate Maker for Contractors (No Signup)',
  description: 'Make a professional estimate in 2 minutes. Add your logo, let AI fill in line items, download a PDF or send a link your customer can approve online.',
  alternates: { canonical: '/estimate-maker' },
};

const faqs = [
  {
    q: 'Is the estimate maker really free?',
    a: 'Yes. You can make, download and send as many estimates as you like with no signup. Your business details are saved on your own device so the next estimate is faster.',
  },
  {
    q: 'How does my customer approve the estimate?',
    a: 'Click “Send online” to get a private link. Text or email it to your customer. They open it on their phone, type their name and tap Approve. You can check the status from the “Sent from this device” list.',
  },
  {
    q: 'Can I turn the estimate into an invoice?',
    a: 'Yes. When the job is done, click “Turn into invoice”. The customer, job and line items carry over, and you get a new invoice number and due date. Add any extras and send it.',
  },
  {
    q: 'How do I save the estimate as a PDF?',
    a: 'Click “Download PDF”. Your browser’s print window opens. Choose “Save as PDF” as the printer. On a phone, use the share button in the print window to save or send the PDF.',
  },
  {
    q: 'Are the AI price suggestions accurate?',
    a: 'They are a starting point based on typical US prices for your trade and area. Your own costs, travel and experience matter more, so always check each line before you send.',
  },
  {
    q: 'Can customers pay a deposit?',
    a: 'Yes. Paste your own Stripe, Square, PayPal or Venmo payment link and add a deposit amount. The online estimate shows a “Pay deposit” button and the money goes straight to you.',
  },
];

export default function EstimateMakerPage() {
  return (
    <div className="bg-slate-50">
      <AppSchema name="Aretifi Estimate Maker" description="Free online estimate maker for contractors and trade businesses." url="https://www.aretifi.com/estimate-maker" />
      <section className="max-w-4xl mx-auto px-6 pt-12 pb-8 text-center no-print">
        <p className="inline-block bg-blue-100 text-blue-700 font-bold px-4 py-1.5 rounded-full text-sm mb-4">Free · No signup · Works on your phone</p>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">Free Estimate Maker for Contractors</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Describe the job and get itemized line items in seconds. Add your logo, then download a PDF or send a link your customer can approve from their phone.
        </p>
      </section>

      <DocMaker kind="estimate" />

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-14 no-print">
        <section>
          <h2 className="text-2xl font-extrabold mb-4">How it works</h2>
          <HowItWorks
            steps={[
              { title: 'Add your details once', body: 'Business name, phone, logo and license number are saved on your device for next time.' },
              { title: 'Describe the job', body: 'Type what you’re doing. AI drafts labor and material lines with suggested prices you can edit.' },
              { title: 'Send or download', body: 'Get a link to text or email, or save a clean PDF to print or attach.' },
              { title: 'Get approved, then invoice', body: 'Your customer approves online. When the job’s done, turn it into an invoice in one click.' },
            ]}
          />
        </section>

        <section className="prose prose-slate max-w-none">
          <h2>What to put on a contractor estimate</h2>
          <p>
            A good estimate does two jobs: it tells the customer exactly what they’re paying for, and it protects you from “I thought that was included” arguments
            later. Customers compare several quotes, and a clear, itemized one looks more trustworthy than a number scribbled on a business card.
          </p>
          <ul>
            <li><strong>Your business details:</strong> name, phone, email and license number if your trade needs one.</li>
            <li><strong>Customer and job address:</strong> so there’s no confusion about where the work happens.</li>
            <li><strong>Itemized labor and materials:</strong> separate lines make the price easier to accept and easier to adjust.</li>
            <li><strong>What’s not included:</strong> one line in the notes (for example “drywall patching not included”) saves a lot of back-and-forth.</li>
            <li><strong>How long the price is good for:</strong> material prices move, so 30 days is common.</li>
            <li><strong>Deposit and payment method:</strong> say up front if you need a deposit to book the job and how they can pay.</li>
          </ul>
          <h2>Why send estimates online</h2>
          <p>
            Most customers read their messages on a phone. A link opens instantly, looks professional, and lets them say yes on the spot instead of printing,
            signing and scanning. Getting paid on time starts at the estimate stage: clear prices and a deposit up front mean fewer surprises when the invoice goes out.
          </p>
        </section>

        <StatCallout {...LATE_PAY_STAT} />

        <FaqSection faqs={faqs} />

        <section>
          <h2 className="text-xl font-extrabold mb-3">Estimate templates by trade</h2>
          <RelatedLinks
            links={[
              { href: '/templates/contractor-estimate-template', label: 'Contractor estimate template' },
              { href: '/templates/handyman-estimate-template', label: 'Handyman estimate' },
              { href: '/templates/plumbing-estimate-template', label: 'Plumbing estimate' },
              { href: '/templates/cleaning-estimate-template', label: 'Cleaning estimate' },
              { href: '/templates/lawn-care-estimate-template', label: 'Lawn care estimate' },
              { href: '/invoice-maker', label: 'Free invoice maker' },
              { href: '/receipt-maker', label: 'Free receipt maker' },
              { href: '/tools/job-pricing-estimator', label: 'What should I charge?' },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
