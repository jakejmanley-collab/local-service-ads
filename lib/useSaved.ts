import { useEffect, useRef, useState } from 'react';

/** Form values kept on this device. Business details saved by the makers fill any blanks. */
export function useSaved<T extends object>(key: string, initial: T, fromBusiness?: (b: { name?: string; phone?: string; email?: string; license?: string; address?: string }) => Partial<T>) {
  const [value, setValue] = useState<T>(initial);
  const ready = useRef(false);
  useEffect(() => {
    const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch { return {}; } };
    const business = fromBusiness ? fromBusiness(read('aretifi.business')) : {};
    const known = Object.fromEntries(Object.entries(business).filter(([, v]) => v));
    setValue((v) => ({ ...v, ...known, ...read(key) }));
    ready.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    if (!ready.current) return;
    if (value === initial) return;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked or full */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const clear = (next: T) => { try { localStorage.removeItem(key); } catch { /* storage blocked */ } setValue(next); };
  return [value, setValue, clear] as const;
}
