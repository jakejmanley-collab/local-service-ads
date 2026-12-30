import type { ReactNode } from 'react';
import Link from 'next/link';
import MakerHero from '@/components/MakerHero';
import { AppSchema, Faq, FaqSection, RelatedLinks } from '@/components/docs/SeoSections';

/** The page around a stand-alone tool. Only the tool's own sheet is printed. */
export default function ToolPage({ slug, title, description, intro, tool, children, faqs, links }: { slug: string; title: string; description: string; intro: string; tool: ReactNode; children: ReactNode; faqs: Faq[]; links: { href: string; label: string }[] }) {
  return (
    <div>
      <AppSchema name={`Aretifi ${title}`} description={description} url={`https://www.aretifi.com/tools/${slug}`} />
      <MakerHero title={title} crumbs={<><Link href="/tools" className="hover:underline">Free tools</Link> / {title}</>}>{intro}</MakerHero>
      <div className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">{tool}</div>
      <div className="no-print max-w-4xl mx-auto px-5 sm:px-6 pb-16 space-y-14">
        {children}
        <FaqSection faqs={faqs} />
        <section>
          <h2 className="text-2xl font-extrabold mb-4">More free tools</h2>
          <RelatedLinks links={[...links, { href: '/tools', label: 'All free tools' }]} />
        </section>
      </div>
    </div>
  );
}

export function Steps({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h2 className="text-3xl font-extrabold mb-4">{title}</h2>
      <ol className="space-y-2.5 text-slate-700 list-decimal pl-5 marker:text-blue-600 marker:font-bold">
        {items.map((x) => <li key={x} className="pl-1.5">{x}</li>)}
      </ol>
    </section>
  );
}
