import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Aretifi collects, uses and protects your information, including cookies and analytics.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white text-slate-900 py-20 px-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-5xl font-black uppercase italic tracking-tighter border-b-8 border-black pb-4 mb-8">Privacy Policy</h1>
        <p className="text-sm font-bold text-slate-500 uppercase">Last Updated: {new Date().toLocaleDateString()}</p>

        <section className="space-y-4">
          <h2 className="text-2xl font-black uppercase">1. Information We Collect</h2>
          <p className="font-medium text-slate-700">
            We collect information you provide directly to us when you create an account, generate marketing assets, or purchase a subscription. This includes your name, email address, business name, phone number, and trade details. If you use Aretifi Pro, we also store the documents you send and the customer details on them (name, address, email and phone), so they appear in your account and so we can email the payment reminders you ask for. Payment processing information is handled securely by our third-party payment processors (e.g., Stripe) and is not stored directly on our servers.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black uppercase">2. How We Use Your Information</h2>
          <p className="font-medium text-slate-700">
            We use the information we collect to operate, maintain, and provide the features of the Service. This includes generating personalized AI flyers, processing transactions, hosting your SEO websites, and sending you technical notices or promotional offers related to Aretifi.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black uppercase">3. Data Sharing and Third Parties</h2>
          <p className="font-medium text-slate-700">
            We do not sell your personal data to third parties. We may share your information with trusted third-party service providers (such as Vercel for hosting, Supabase for storage and sign-in, Stripe for payments, Resend for email, and AI API endpoints) strictly for the purpose of fulfilling the Service operations. Your business details may be transmitted to AI language models to generate your customized ad copy and background images.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black uppercase">4. Data Security and Retention</h2>
          <p className="font-medium text-slate-700">
            We implement reasonable security measures to protect your personal information. Your account data and generated assets are stored as long as your account remains active. You can delete any document from your account page, which also takes its link offline. Backup copies are erased within about 30 days. To have your whole account deleted, email hello@aretifi.com.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black uppercase">5. Cookies and Tracking</h2>
          <p className="font-medium text-slate-700">
            Aretifi uses cookies and similar local storage technologies (such as saving your generator inputs to your browser's Local Storage) to improve user experience, maintain your session, and track aggregate site usage data.
          </p>
          <p className="font-medium text-slate-700">
            We use Google Analytics and Vercel Web Analytics to understand how visitors find and use the site (for example, which pages are viewed and where visits come from). Google Analytics sets cookies and collects information such as your IP address, browser type and the pages you visit; Google&apos;s use of this data is described in its{' '}
            <a href="https://policies.google.com/technologies/partner-sites" className="underline" target="_blank" rel="noopener noreferrer">How Google uses information from sites that use its services</a>{' '}
            page. You can opt out with the{' '}
            <a href="https://tools.google.com/dlpage/gaoptout" className="underline" target="_blank" rel="noopener noreferrer">Google Analytics opt-out browser add-on</a>.
            Shared estimate, quote, invoice and receipt pages (links your contractor sends you) are not tracked by Google Analytics.
          </p>
          <p className="font-medium text-slate-700">
            Our free AI tools and online links have daily limits. To count uses, we make a scrambled code from your IP address that changes every day. We don&apos;t store the IP address for this, and old counts are deleted.
          </p>
        </section>
      </div>
    </main>
  );
}
