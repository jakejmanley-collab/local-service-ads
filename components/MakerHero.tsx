import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

/** Short intro above a maker or tool, kept small so the tool itself is on the first screen. */
export default function MakerHero({ title, children, crumbs, points = ['Free', 'No signup', 'Works on your phone'] }: { title: string; children: ReactNode; crumbs?: ReactNode; points?: string[] }) {
  return (
    <section className="no-print max-w-3xl mx-auto px-5 sm:px-6 pt-10 sm:pt-14 pb-8 text-center">
      {crumbs && <nav className="text-sm text-slate-500 mb-4">{crumbs}</nav>}
      <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.08] mb-4">{title}</h1>
      <p className="text-lg text-slate-600 leading-relaxed">{children}</p>
      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1.5 mt-5 text-[15px] text-slate-700">
        {points.map((p) => (
          <li key={p} className="inline-flex items-center gap-1.5">
            <Check className="w-4 h-4 text-green-600" strokeWidth={2.5} aria-hidden /> {p}
          </li>
        ))}
      </ul>
    </section>
  );
}
