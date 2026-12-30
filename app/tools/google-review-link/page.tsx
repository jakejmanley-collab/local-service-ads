import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPage, { Steps } from '@/components/tools/ToolPage';
import QrMaker from '@/components/tools/QrMaker';
import { StatCallout } from '@/components/docs/SeoSections';

const description = "Turn your Google review link into a QR code, a printable card and a ready-to-send message asking customers for a review. Free, no signup.";

export const metadata: Metadata = { title: "Google Review Link & QR Code Generator (Free Card)", description, alternates: { canonical: '/tools/google-review-link' } };

const faqs = [
  { q: "Doesn’t Google make its own QR code?", a: "Yes, but only on a computer. This one works on your phone, and adds a card and a message to go with it." },
  { q: "Will the code stop working?", a: "Not because of us. It holds your Google link and nothing else, so it works for as long as that link does." },
  { q: "Can I send it only to happy customers?", a: "Google wants reviews to be genuine, and picking only happy customers goes against that. Ask everyone the same way." },
  { q: "What if I get a bad review?", a: "Reply calmly and offer to put it right. Our review reply writer can help with the wording." },
];
const links = [
  { href: '/tools/review-response', label: "Review reply writer" },
  { href: '/tools/qr-code-generator', label: "QR code generator" },
  { href: '/receipt-maker', label: "Receipt maker" },
  { href: '/tools/gbp-description', label: "Google profile description" },
];

export default function Page() {
  return (
    <ToolPage slug="google-review-link" title="Google review link and QR code" description={description} intro="Paste your Google review link. You get a code to print, a card for the truck and a message to text after the job." tool={<QrMaker review />} faqs={faqs} links={links}>
      <Steps title="How to find your review link" items={["Sign in to the Google account that manages your Business Profile and open the profile.","Select “Read reviews”, then “Get more reviews”.","Copy the link and paste it in the box above."]} />
      <section><h2 className="text-3xl font-extrabold mb-4">Ask everyone, and don’t pay for it</h2><StatCallout text="Google bans offering anything for a review, including discounts and free work. It also bans asking for a bad review to be changed or removed in return." source="Google Business Profile Help" url="https://support.google.com/business/answer/16816815?hl=en" /><p className="text-slate-600 leading-relaxed">The best time to ask is right after you’ve finished, while the customer is looking at the work. Send the message before you drive away, and put the code on your <Link href="/receipt-maker" className="btn-text">receipt</Link> or invoice envelope.</p></section>
    </ToolPage>
  );
}
