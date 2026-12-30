import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPage, { Steps } from '@/components/tools/ToolPage';
import Timesheet from '@/components/tools/Timesheet';

const description = "A free weekly timesheet that adds up hours for you. Fill it in on your phone, print it or save a PDF, or print a blank one for the crew.";

export const metadata: Metadata = { title: "Free Timesheet Template: Weekly, Printable, Adds Up", description, alternates: { canonical: '/tools/timesheet-template' } };

const faqs = [
  { q: "Can I print a blank timesheet?", a: "Yes. Leave the times empty and print. The lines are there to fill in by hand." },
  { q: "What if someone finishes after midnight?", a: "Enter it as normal. A finish time earlier than the start counts as the next day." },
  { q: "Does it work out overtime?", a: "It adds up the hours only. Overtime rules depend on where you are, so use our overtime calculator with the rule that applies to you." },
  { q: "Do you see my employees’ hours?", a: "No. They’re saved on your device and aren’t sent to us." },
];
const links = [
  { href: '/tools/time-card-calculator', label: "Time card calculator" },
  { href: '/tools/overtime-calculator', label: "Overtime calculator" },
  { href: '/tools/work-order-template', label: "Work order template" },
  { href: '/tools/job-posting', label: "Job posting writer" },
];

export default function Page() {
  return (
    <ToolPage slug="timesheet-template" title="Timesheet template" description={description} intro="Type start and finish times and the hours add themselves up. Print it, save it as a PDF, or print a blank one for the truck." tool={<Timesheet />} faqs={faqs} links={links}>
      <Steps title="How to use it" items={["Enter the employee and the first day of the week.","Add start, finish and break times. If the days are the same, copy the first one across.","Print it or save it as a PDF, and have both people sign it."]} />
      <section><h2 className="text-3xl font-extrabold mb-4">Why it’s worth writing down</h2><p className="text-slate-600 leading-relaxed">Hours written down the same day settle most arguments about pay. They also show how long jobs really take, which makes your next <Link href="/estimate-maker" className="btn-text">estimate</Link> closer. To work out the pay, use the <Link href="/tools/time-card-calculator" className="btn-text">time card</Link> and <Link href="/tools/overtime-calculator" className="btn-text">overtime</Link> calculators.</p></section>
    </ToolPage>
  );
}
