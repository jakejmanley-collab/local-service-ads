import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPage, { Steps } from '@/components/tools/ToolPage';
import QrMaker from '@/components/tools/QrMaker';

const description = "Make a free QR code that opens your website, calls you or starts a text. Download it for your truck, yard signs and business cards. It never expires.";

export const metadata: Metadata = { title: "Free QR Code Generator for Trucks, Signs & Cards", description, alternates: { canonical: '/tools/qr-code-generator' } };

const faqs = [
  { q: "Does the QR code expire?", a: "No. Your web address or number is stored in the code itself, so it doesn’t pass through us or anyone else." },
  { q: "Can I change where it goes later?", a: "No, because it’s fixed once it’s made. Point it at a page on your own site and you can change that page any time." },
  { q: "Can I see how many people scanned it?", a: "Not from here. If your website has analytics, link to a page you only use on that sign and count its visits." },
  { q: "Is it free for business use?", a: "Yes. Use it on anything you like." },
];
const links = [
  { href: '/tools/google-review-link', label: "Google review link and QR code" },
  { href: '/tools/email-signature', label: "Email signature maker" },
  { href: '/tools/headline-generator', label: "Ad headline generator" },
  { href: '/estimate-maker', label: "Estimate maker" },
];

export default function Page() {
  return (
    <ToolPage slug="qr-code-generator" title="QR code generator" description={description} intro="Make a code that opens your website, calls you or starts a text. It never expires, and there’s no account to keep paying for." tool={<QrMaker />} faqs={faqs} links={links}>
      <Steps title="How to make one that scans well" items={["Pick what it should do. A phone call or a text often beats a website for local work.","Keep it dark on light, with the white border left around it.","Print it bigger for longer distances. About 1 inch of code for every 10 inches away is a common rule of thumb.","Test it with two different phones before you order signs."]} />
      <section><h2 className="text-3xl font-extrabold mb-4">Where to put it</h2><p className="text-slate-600 leading-relaxed">Yard signs, door hangers, invoices, business cards and the side of a parked truck all work. Nobody can scan a moving truck, so keep your phone number big too. If you’d like more reviews, use the <Link href="/tools/google-review-link" className="btn-text">Google review card</Link> instead.</p></section>
    </ToolPage>
  );
}
