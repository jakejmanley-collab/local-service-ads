import { NextResponse } from 'next/server';
import { loadRecord, markViewed, noteStatus } from '@/lib/docStore';

export const dynamic = 'force-dynamic';

// Marks a shared document as viewed the first time the customer opens it.
export async function POST(req: Request) {
  try {
    const { id } = await req.json();
    const rec = await loadRecord(String(id || ''));
    if (!rec) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (rec.status === 'sent') {
      await markViewed(rec.id);
      if (rec.pro) await noteStatus(rec.id, 'viewed');
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
