import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPage, { Steps } from '@/components/tools/ToolPage';
import SignatureMaker from '@/components/tools/SignatureMaker';

const description = "Make a clean email signature with your name, business, phone and license number, then paste it into Gmail, Outlook or Apple Mail. Free, no signup.";

export const metadata: Metadata = { title: "Free Email Signature Generator for Contractors", description, alternates: { canonical: '/tools/email-signature' } };

const faqs = [
  { q: "Does it work in Gmail and Outlook?", a: "It’s built from simple formatting that both accept. Apps differ a little, so send yourself a test first." },
  { q: "Can I add my logo?", a: "Not yet. Pictures in signatures need to be stored online, and some email apps block them. Text always shows." },
  { q: "Do you keep my details?", a: "No. They’re saved on your device and aren’t sent to us." },
];
const links = [
  { href: '/tools/bio-writer', label: "Contractor bio writer" },
  { href: '/tools/estimate-email', label: "Estimate follow-up email" },
  { href: '/tools/qr-code-generator', label: "QR code generator" },
  { href: '/estimate-maker', label: "Estimate maker" },
];

export default function Page() {
  return (
    <ToolPage slug="email-signature" title="Email signature maker" description={description} intro="Add your details, copy the signature and paste it into your email settings. Phone numbers and links are tappable." tool={<SignatureMaker />} faqs={faqs} links={links}>
      <Steps title="How to add it to your email" items={["Select “Copy signature”.","Open your email app’s settings and find “Signature”. In Gmail on a computer it’s under Settings, then “See all settings”.","Paste it in and save.","Send yourself a test and check it on your phone."]} />
      <section><h2 className="text-3xl font-extrabold mb-4">Keep it short</h2><p className="text-slate-600 leading-relaxed">A name, a number and a link are enough. If your area expects a license number on your paperwork, add it here too. For anything with a price in it, send a proper <Link href="/estimate-maker" className="btn-text">estimate</Link> instead of typing the numbers into an email.</p></section>
    </ToolPage>
  );
}
