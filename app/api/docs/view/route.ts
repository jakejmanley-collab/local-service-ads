import { NextResponse } from 'next/server';
import { loadRecord, saveRecord } from '@/lib/docStore';

export const dynamic = 'force-dynamic';

// Marks a shared document as viewed the first time the customer opens it.
export async function POST(req: Request) {
  try {
    const { id } = await req.json();
    const rec = await loadRecord(String(id || ''));
    if (!rec) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (rec.status === 'sent') {
      rec.status = 'viewed';
      rec.viewedAt = new Date().toISOString();
      await saveRecord(rec);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
