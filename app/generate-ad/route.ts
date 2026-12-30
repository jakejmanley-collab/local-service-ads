import { NextResponse } from 'next/server';

// Closed: nothing on the site used this, and it let anyone run paid OpenAI requests.
export async function POST() {
  return NextResponse.json({ error: 'This is no longer available.' }, { status: 410 });
}
