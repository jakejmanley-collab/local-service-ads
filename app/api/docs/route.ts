import { NextResponse } from 'next/server';
import { sanitizeDoc } from '@/lib/docs';
import { takeUsage } from '@/lib/usage';
import { hashKey, loadRecord, newId, newKey, saveRecord } from '@/lib/docStore';

export const dynamic = 'force-dynamic';

// Create a shareable online estimate/invoice. Returns its id and a private
// owner key (kept in the contractor's browser) for checking its status.
export async function POST(req: Request) {
  try {
    const raw = await req.text();
    if (raw.length > 400_000) return NextResponse.json({ error: 'That document is too large. Try a smaller logo.' }, { status: 413 });
    const { doc } = JSON.parse(raw);
    const clean = sanitizeDoc(doc);
    if (!clean) return NextResponse.json({ error: 'Invalid document' }, { status: 400 });
    if (!clean.business.name || !clean.customer.name) {
      return NextResponse.json({ error: 'Add your business name and the customer’s name first.' }, { status: 400 });
    }
    const stop = await takeUsage(req, 'doc');
    if (stop) return stop;
    const id = newId();
    const key = newKey();
    await saveRecord({ id, doc: clean, status: 'sent', createdAt: new Date().toISOString(), ownerKeyHash: hashKey(key) });
    return NextResponse.json({ id, key });
  } catch (err) {
    console.error('docs POST failed', err);
    return NextResponse.json({ error: 'Could not create the link. Please try again.' }, { status: 500 });
  }
}

// Status check for the contractor who created it.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id') || '';
  const key = searchParams.get('key') || '';
  const rec = await loadRecord(id);
  if (!rec || rec.ownerKeyHash !== hashKey(key)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(
    { status: rec.status, viewedAt: rec.viewedAt, approvedAt: rec.approvedAt, approvedBy: rec.approvedBy },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
