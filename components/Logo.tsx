/** The document-and-checkmark mark, same idea as the YouTube channel picture. */
export function LogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#2447ca" />
      <g transform="rotate(-5 14 15)">
        <rect x="8" y="6" width="13.5" height="18" rx="1.8" fill="#fff" />
        <rect x="10.4" y="9" width="6" height="1.9" rx=".95" fill="#2447ca" />
        <rect x="10.4" y="12.9" width="8.7" height="1.3" rx=".65" fill="#b9c4dc" />
        <rect x="10.4" y="15.8" width="8.7" height="1.3" rx=".65" fill="#b9c4dc" />
      </g>
      <circle cx="21.6" cy="22" r="5.6" fill="#16a34a" stroke="#2447ca" strokeWidth="1.4" />
      <path d="M19.1 22.2l1.8 1.8 3.4-3.7" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className={`font-display font-extrabold text-[22px] tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>Aretifi</span>
    </span>
  );
}
