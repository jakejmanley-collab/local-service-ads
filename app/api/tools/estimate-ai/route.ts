import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const dynamic = 'force-dynamic';

// Simple per-instance limit so one visitor can't run up the AI bill.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (limited(ip)) return NextResponse.json({ error: 'You’ve hit the hourly limit. Please try again later.' }, { status: 429 });

    const { trade, job, zip } = await req.json();
    const jobText = String(job || '').trim().slice(0, 800);
    const tradeText = String(trade || 'General Contractor').slice(0, 60);
    if (jobText.length < 10) return NextResponse.json({ error: 'Describe the job in a sentence or two.' }, { status: 400 });

    const zipText = String(zip || '').replace(/\D/g, '').slice(0, 5);
    const where = zipText.length === 5 ? `US zip code ${zipText}` : 'the United States (national average)';

    const prompt = `You help small trade businesses write estimates. Draft an itemized estimate.

Trade: ${tradeText}
Job: ${jobText}
Location: ${where}

Rules:
- 3 to 8 line items. Separate labor from materials where that is normal for this trade.
- Each description is short and clear for a homeowner (max 90 characters). No brand names unless the job names them.
- qty and unitPrice are numbers. Use typical ${new Date().getFullYear()} US prices for this location. unitPrice in dollars, no symbols.
- Never work out or assume a measurement (square feet, linear feet, cubic yards). Only use one as qty if the job states that exact number for that exact thing. Room or lot dimensions are not a stated area.
- Otherwise price the work as one flat line with qty 1. Counts the job states (3 doors, 6 shrubs) are fine as qty.
- Include disposal/haul-away or permits only if the job needs them.
- jobTitle: 2 to 6 words.
- notes: one sentence about what is NOT included or any assumption (e.g. "Assumes existing wiring is up to code."). No legal terms, warranties or guarantees.

Return only JSON: {"jobTitle": string, "items": [{"description": string, "qty": number, "unitPrice": number}], "notes": string}`;

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
    });
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());

    const items = (Array.isArray(parsed.items) ? parsed.items : [])
      .slice(0, 10)
      .map((i: any) => ({
        description: String(i.description || '').slice(0, 200),
        qty: Math.max(Number(i.qty) || 1, 0),
        unitPrice: Math.max(Math.round((Number(i.unitPrice) || 0) * 100) / 100, 0),
      }))
      .filter((i: any) => i.description);
    if (!items.length) throw new Error('empty');

    return NextResponse.json({
      jobTitle: String(parsed.jobTitle || '').slice(0, 80),
      items,
      notes: String(parsed.notes || '').slice(0, 300),
    });
  } catch (err) {
    console.error('estimate-ai failed', err);
    return NextResponse.json({ error: 'Couldn’t draft line items right now. Please try again.' }, { status: 500 });
  }
}
