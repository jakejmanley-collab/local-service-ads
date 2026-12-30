export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export interface Day { start: string; end: string; brk: string; job: string }

/** Minutes worked in a day, or null when it isn't filled in. Finishing before the start means after midnight. */
export function minutes(d: Day): number | null {
  if (!d.start || !d.end) return null;
  const m = (t: string) => { const [h, x] = t.split(':').map(Number); return h * 60 + x; };
  let x = m(d.end) - m(d.start);
  if (x < 0) x += 1440;
  return Math.max(0, x - Math.max(0, Number(d.brk) || 0));
}
export const hm = (x: number) => `${Math.floor(x / 60)}h ${String(Math.round(x % 60)).padStart(2, '0')}m`;
export const clock = (t: string) => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
