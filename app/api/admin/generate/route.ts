import { NextResponse } from 'next/server';

// Closed with the old flyer orders. This had no password check, and every call made five paid images.
export async function POST() {
  return NextResponse.json({ error: 'This is no longer available.' }, { status: 410 });
}
