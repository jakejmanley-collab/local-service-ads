import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import MakerHero from '@/components/MakerHero';
import CalculatorForm from '@/components/tools/CalculatorForm';
import { AppSchema, FaqSection, RelatedLinks, StatCallout } from '@/components/docs/SeoSections';
import { CALCULATORS, findCalculator } from '@/lib/calculators';

export const dynamicParams = false;

export function generateStaticParams() {
  return CALCULATORS.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const c = findCalculator(params.slug);
  if (!c) return {};
  return { title: c.metaTitle, description: c.description, alternates: { canonical: `/tools/${c.slug}` } };
}

export default function CalculatorPage({ params }: { params: { slug: string } }) {
  const c = findCalculator(params.slug);
  if (!c) notFound();
  const related = CALCULATORS.filter((x) => x.slug !== c.slug && x.group === c.group).slice(0, 7);
  return (
    <div>
      <AppSchema name={`Aretifi ${c.title}`} description={c.description} url={`https://www.aretifi.com/tools/${c.slug}`} />
      <MakerHero title={c.title} crumbs={<><Link href="/tools" className="hover:underline">Free tools</Link> / {c.title}</>}>{c.intro}</MakerHero>
      <div className="max-w-4xl mx-auto px-5 sm:px-6 pb-16">
        <CalculatorForm slug={c.slug} />
        <div className="space-y-14 mt-16">
          <section>
            <h2 className="text-3xl font-extrabold mb-4">How it’s worked out</h2>
            <ol className="space-y-2.5 text-slate-700 list-decimal pl-5 marker:text-blue-600 marker:font-bold">
              {c.how.map((h) => <li key={h} className="pl-1.5">{h}</li>)}
            </ol>
            {c.source && <StatCallout text={c.source.text} source={c.source.label} url={c.source.url} />}
            <p className="text-slate-600 mt-5">{c.group === 'Money' ? 'This is a planning tool, not tax or accounting advice.' : 'These are planning numbers. Measure on site and check your supplier’s figures before you order.'}</p>
          </section>
          <FaqSection faqs={c.faqs} />
          <section>
            <h2 className="text-2xl font-extrabold mb-4">More free tools</h2>
            <RelatedLinks links={[{ href: '/estimate-maker', label: 'Estimate maker' }, { href: '/quote-maker', label: 'Quote maker' }, ...related.map((r) => ({ href: `/tools/${r.slug}`, label: r.title })), { href: '/tools', label: 'All free tools' }]} />
          </section>
        </div>
      </div>
    </div>
  );
}
