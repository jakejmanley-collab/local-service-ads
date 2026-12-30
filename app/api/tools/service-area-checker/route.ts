import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { withLimit } from '@/lib/usage';
import { lookupZip, townDistance } from '@/lib/zip';

const PRIORITIES = ["high", "medium", "low"];

// AI suggests nearby towns, then each one is checked against real coordinates.
// Anything that can't be found, or is outside the radius, is left out.
export const POST = withLimit('ai', async (req: NextRequest) => {
  try {
    const { zipCode, radiusMiles, trade } = await req.json();
    const radius = Math.min(100, Math.max(5, Number(radiusMiles) || 0));
    const tradeName = String(trade || "").slice(0, 60);
    if (!zipCode || !radiusMiles || !tradeName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const home = await lookupZip(String(zipCode));
    if (!home) {
      return NextResponse.json({ error: "Zip code not found. Please check and try again." }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash", generationConfig: { maxOutputTokens: 8192, responseMimeType: "application/json" } });
    const prompt = `A ${tradeName} is based in ${home.city}, ${home.state} (zip ${zipCode}) and will drive up to ${radius} miles.

List up to 24 real, incorporated cities and towns within ${radius} miles of ${home.city}, including any across a state line. Do not include ${home.city} itself, neighborhoods or counties. Put the places with the most homes first.

Return JSON in exactly this shape:
{
  "towns": [{ "city": "Town Name", "state": "ST", "priority": "high" | "medium" | "low", "reason": "One short sentence on why a ${tradeName} might work there. No numbers or statistics." }],
  "proTip": "One practical tip for using a service area in a Facebook Marketplace listing for a ${tradeName}. No numbers or statistics."
}`;

    const result = await model.generateContent(prompt);
    const data = JSON.parse(result.response.text());
    const seen = new Set([`${home.city}|${home.state}`.toLowerCase()]);
    const towns = (Array.isArray(data.towns) ? data.towns : []).slice(0, 24).filter((t: any) => {
      const key = `${t?.city}|${t?.state}`.toLowerCase();
      if (!t?.city || !t?.state || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const checked = await Promise.all(towns.map(async (t: any) => ({ ...t, distance: await townDistance(home, String(t.city), String(t.state)) })));
    const topTargets = checked
      .filter((t) => t.distance !== null && t.distance <= radius)
      .map((t) => ({ city: String(t.city), state: String(t.state), distance: t.distance as number, priority: PRIORITIES.includes(t.priority) ? t.priority : "medium", reason: String(t.reason || "") }))
      .sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) || a.distance - b.distance);

    const names = topTargets.slice(0, 8).map((t) => t.city);
    const serviceAreaText = names.length
      ? `Based in ${home.city}, ${home.state} and serving homes within about ${radius} miles, including ${names.join(", ")} and surrounding areas. Not sure if you’re in range? Send me a message with your town.`
      : `Based in ${home.city}, ${home.state} and serving homes within about ${radius} miles. Not sure if you’re in range? Send me a message with your town.`;

    return NextResponse.json({ homeCity: home.city, homeState: home.state, totalAreas: topTargets.length, topTargets, serviceAreaText, proTip: String(data.proTip || "") });
  } catch (err) {
    console.error("Service area checker error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
});
