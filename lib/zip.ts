// Turns a US zip code or town name into a real place. Names come from the free
// Zippopotam service, and coordinates from the us-zips package where it has them:
// Zippopotam gives some PO box zips the nearest big city's position instead.
// @ts-ignore: the package has no types. Shape: { "37201": { latitude, longitude } }
import zips from 'us-zips';

const COORDS = zips as unknown as Record<string, { latitude: number; longitude: number }>;
const place = (p: any, zip: string) => {
  const c = COORDS[zip];
  return c ? { lat: c.latitude, lng: c.longitude, sure: true } : { lat: Number(p.latitude), lng: Number(p.longitude), sure: false };
};

export interface Place {
  city: string;
  state: string;
  lat: number;
  lng: number;
}

async function get(path: string): Promise<any | null> {
  const res = await fetch(`https://api.zippopotam.us/us/${path}`, { signal: AbortSignal.timeout(6000), next: { revalidate: 60 * 60 * 24 * 30 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`zip lookup failed: ${res.status}`);
  const data = await res.json();
  return data?.places?.length ? data : null;
}

/** Null when there is no such zip code. Throws when the lookup itself is down. */
export async function lookupZip(zip: string): Promise<Place | null> {
  if (!/^\d{5}$/.test(zip)) return null;
  const data = await get(zip);
  if (!data) return null;
  const p = data.places[0];
  return { city: p['place name'], state: p['state abbreviation'], ...(({ lat, lng }) => ({ lat, lng }))(place(p, zip)) };
}

export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

/** Checks a town really exists and how far it is from home. Null when it can't be confirmed. */
export async function townDistance(home: Place, city: string, state: string) {
  if (!/^[A-Za-z]{2}$/.test(state)) return null;
  const name = city.trim().toLowerCase().replace(/^st\.? /, 'saint ').replace(/^mt\.? /, 'mount ');
  const data = await get(`${state.toLowerCase()}/${encodeURIComponent(name)}`).catch(() => null);
  if (!data) return null;
  // Rural zips cover a lot of ground, so where both sources know a zip, take the closer point.
  const all = data.places.map((p: any) => {
    const at = place(p, p['post code']);
    return { sure: at.sure, miles: Math.min(milesBetween(home, at), milesBetween(home, { lat: Number(p.latitude), lng: Number(p.longitude) })) };
  });
  const good = all.filter((p: any) => p.sure);
  const miles = (good.length ? good : all).map((p: any) => p.miles).sort((a: number, b: number) => a - b);
  const middle = miles[Math.floor((miles.length - 1) / 2)]; // a town can have several zips
  return Number.isFinite(middle) ? Math.round(middle * 10) / 10 : null;
}
