import { NextResponse } from 'next/server';

// The old paid plans are closed. This used to accept requests without checking payment.
export async function POST() {
  return NextResponse.json({ error: 'This plan is no longer available.' }, { status: 410 });
}
