import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPage, { Steps } from '@/components/tools/ToolPage';
import JobForm from '@/components/tools/JobForm';

const description = "Make a purchase order for a supplier with items, quantities, tax and delivery added up for you. Free to fill in online and print or save as a PDF.";

export const metadata: Metadata = { title: "Free Purchase Order Template: Fill In & Print PDF", description, alternates: { canonical: '/tools/purchase-order-template' } };

const faqs = [
  { q: "What’s the difference between a purchase order and an invoice?", a: "You send a purchase order to ask for goods. The supplier sends you an invoice to ask for payment." },
  { q: "Do I need PO numbers?", a: "They’re useful. Suppliers can put your number on their invoice, so you can match the two. This goes up by one each time you start a new order." },
  { q: "Can I leave the prices out?", a: "Yes. Leave them blank if you’re asking the supplier to confirm prices first." },
  { q: "Is it saved?", a: "The one you’re working on stays on this device. Save a PDF of each order you send." },
];
const links = [
  { href: '/tools/work-order-template', label: "Work order template" },
  { href: '/tools/markup-calculator', label: "Markup calculator" },
  { href: '/invoice-maker', label: "Invoice maker" },
  { href: '/tools/sales-tax-calculator', label: "Sales tax calculator" },
];

export default function Page() {
  return (
    <ToolPage slug="purchase-order-template" title="Purchase order template" description={description} intro="List what you’re ordering and send your supplier a clear order. Totals, tax and delivery are added up for you." tool={<JobForm kind="purchase" />} faqs={faqs} links={links}>
      <Steps title="How to use it" items={["Enter the supplier and where the order should be delivered.","List each item with its part number, quantity and price.","Print it or save it as a PDF, and email it to the supplier.","Check the delivery against it when it arrives."]} />
      <section><h2 className="text-3xl font-extrabold mb-4">Put the job name on it</h2><p className="text-slate-600 leading-relaxed">With the job name on every order, you can see what a job really cost in materials. Then use the <Link href="/tools/markup-calculator" className="btn-text">markup calculator</Link> to set the price your customer pays, and bill it with the <Link href="/invoice-maker" className="btn-text">invoice maker</Link>.</p></section>
    </ToolPage>
  );
}
