import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPage, { Steps } from '@/components/tools/ToolPage';
import CleaningChecklist from '@/components/tools/CleaningChecklist';

const description = "A free printable house cleaning checklist, room by room, for regular, deep and move-out cleans. Pick the rooms, add your own tasks and print.";

export const metadata: Metadata = { title: "House Cleaning Checklist: Printable, Room by Room", description, alternates: { canonical: '/tools/cleaning-checklist' } };

const faqs = [
  { q: "Can I change the tasks?", a: "Yes. Select the × next to a task to take it off, and type your own in the box." },
  { q: "Can I put my business name on it?", a: "Yes. Add your business, the customer and the date, and they print at the top." },
  { q: "Is it a guarantee of what’s included?", a: "It’s only a checklist. Put what’s included, and the price, on your estimate so you both agree on it." },
];
const links = [
  { href: '/templates/cleaning-estimate-template', label: "Cleaning estimate template" },
  { href: '/tools/review-response', label: "Review reply writer" },
  { href: '/tools/google-review-link', label: "Google review link and QR code" },
  { href: '/estimate-maker', label: "Estimate maker" },
];

export default function Page() {
  return (
    <ToolPage slug="cleaning-checklist" title="House cleaning checklist" description={description} intro="Pick the type of clean and the rooms. Take tasks off, add your own, then print it for your cleaners or your customer." tool={<CleaningChecklist />} faqs={faqs} links={links}>
      <Steps title="How cleaners use it" items={["Send it with the price, so the customer can see what’s included.","Print one per visit and tick tasks off as you go.","Leave it on the counter when you’re done."]} />
      <section><h2 className="text-3xl font-extrabold mb-4">Regular, deep or move-out?</h2><dl className="divide-y divide-slate-200 border-y border-slate-200">{[['Regular clean','The jobs that need doing every visit.'],['Deep clean','Everything in a regular clean, plus the oven, grout, blinds and baseboards.'],['Move-out clean','Everything in a deep clean, plus inside the fridge, cabinets and closets.']].map(([a, b]) => <div key={a} className="py-3 sm:flex justify-between gap-6"><dt className="font-bold shrink-0">{a}</dt><dd className="text-slate-600 sm:text-right">{b}</dd></div>)}</dl><p className="text-slate-600 leading-relaxed mt-5">Spelling out what’s included also makes it easier to charge for extras. Price the job with our <Link href="/templates/cleaning-estimate-template" className="btn-text">cleaning estimate template</Link>.</p></section>
    </ToolPage>
  );
}
