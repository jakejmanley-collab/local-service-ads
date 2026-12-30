import Link from 'next/link';
import type { ToolLink } from '@/lib/toolList';

export default function ToolRow({ tool }: { tool: ToolLink }) {
  const Icon = tool.icon;
  return (
    <Link href={tool.href} className="group flex gap-4 rounded-xl p-3 -mx-3 hover:bg-slate-50 transition-colors">
      <span className="shrink-0 w-11 h-11 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
        <Icon className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden />
      </span>
      <span>
        <span className="block font-bold text-[17px] group-hover:text-blue-700">{tool.title}</span>
        <span className="block text-[15px] text-slate-600 leading-snug mt-0.5">{tool.body}</span>
      </span>
    </Link>
  );
}
