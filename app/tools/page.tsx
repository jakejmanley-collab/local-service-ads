import type { Metadata } from 'next';
import MakerHero from '@/components/MakerHero';
import ToolRow from '@/components/ToolRow';
import { MAKERS, TOOL_GROUPS } from '@/lib/toolList';

export const metadata: Metadata = {
  title: 'Free Tools for Contractors & Trade Businesses',
  description: 'Free estimate, quote, invoice and receipt makers, 45 calculators, work orders, timesheets, QR codes and writing help for contractors, cleaners and other trade pros.',
  alternates: { canonical: '/tools' },
};

const anchor = (t: string) => t.toLowerCase().replace(/[^a-z]+/g, '-');

export default function ToolsPage() {
  const groups = [{ title: 'Paperwork', body: 'From the first price to the final payment.', tools: MAKERS }, ...TOOL_GROUPS];
  return (
    <div>
      <MakerHero title="Free tools for contractors">Price the job, send the paperwork and get found by more customers. Pick a tool and start typing.</MakerHero>
      <nav aria-label="Tool groups" className="max-w-4xl mx-auto px-5 sm:px-6 pb-10 flex flex-wrap justify-center gap-2">
        {groups.map((g) => <a key={g.title} href={`#${anchor(g.title)}`} className="border border-slate-300 rounded-lg px-3.5 py-2 text-[15px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 transition-colors">{g.title}</a>)}
      </nav>
      <div className="max-w-6xl mx-auto px-5 sm:px-6 pb-20 divide-y divide-slate-200 border-t border-slate-200">
        {groups.map((g) => (
          <section key={g.title} id={anchor(g.title)} className="grid lg:grid-cols-[260px_1fr] gap-x-12 gap-y-5 py-10">
            <div>
              <h2 className="text-2xl font-extrabold">{g.title}</h2>
              <p className="text-slate-600 mt-1">{g.body}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-x-10 gap-y-2">
              {g.tools.map((t) => <ToolRow key={t.href} tool={t} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
