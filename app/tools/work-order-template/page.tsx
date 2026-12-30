import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPage, { Steps } from '@/components/tools/ToolPage';
import JobForm from '@/components/tools/JobForm';

const description = "Make a clean work order for your crew with the address, arrival time, tasks and materials. Fill it in online and print it or save a PDF.";

export const metadata: Metadata = { title: "Free Work Order Template (Printable, PDF)", description, alternates: { canonical: '/tools/work-order-template' } };

const faqs = [
  { q: "Is this work order template free?", a: "Yes. Make and print as many as you like, with no signup." },
  { q: "Can I print a blank one?", a: "Yes. Leave the tasks and materials empty and you’ll get tick boxes with lines to write on." },
  { q: "Does it save my work orders?", a: "It keeps the one you’re working on, on this device. Save a PDF of each one you want to keep, then select “Start a new one”." },
  { q: "Should the customer sign it?", a: "That’s up to you. This is a job sheet for your crew and isn’t meant as an agreement." },
];
const links = [
  { href: '/estimate-maker', label: "Estimate maker" },
  { href: '/invoice-maker', label: "Invoice maker" },
  { href: '/tools/purchase-order-template', label: "Purchase order template" },
  { href: '/tools/timesheet-template', label: "Timesheet template" },
];

export default function Page() {
  return (
    <ToolPage slug="work-order-template" title="Work order template" description={description} intro="Give the crew one page with the address, the tasks and what to bring. No prices on it, so it’s safe to leave on site." tool={<JobForm kind="work" />} faqs={faqs} links={links}>
      <Steps title="What goes on a good work order" items={["Who, where and when: the customer, the address and the arrival time.","Tasks as short lines the crew can tick off.","Materials to load before they leave.","Anything that would cause a phone call, like a gate code or a dog."]} />
      <section><h2 className="text-3xl font-extrabold mb-4">Work order or estimate?</h2><p className="text-slate-600 leading-relaxed">A work order tells your crew what to do. It doesn’t replace the price your customer agreed to. Send an <Link href="/estimate-maker" className="btn-text">estimate</Link> or a <Link href="/quote-maker" className="btn-text">quote</Link> first, get it approved, then write the work order from it.</p></section>
    </ToolPage>
  );
}
