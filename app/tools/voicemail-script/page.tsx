"use client";

import { useState } from "react";

const TRADES = [
  "Plumber",
  "Electrician",
  "HVAC Technician",
  "General Contractor",
  "Landscaper",
  "Painter",
  "Roofer",
  "Carpenter",
  "Drywall Installer",
  "Flooring Installer",
  "Handyman",
  "House Cleaner",
  "Window Cleaner",
  "Pressure Washer",
  "Snow Removal",
  "Tree Service",
  "Fence Installer",
  "Concrete / Paving",
  "Welder",
  "Moving Service",
];

export default function VoicemailScriptPage() {
  const [trade, setTrade] = useState("");
  const [city, setCity] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [callbackHours, setCallbackHours] = useState("");
  const [offersEmergency, setOffersEmergency] = useState(false);
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!trade || !city) return;
    setLoading(true);
    setError("");
    setScript("");

    try {
      const res = await fetch("/api/tools/voicemail-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trade, city, businessName, callbackHours, offersEmergency }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setScript(data.script);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4 leading-tight">
            Contractor Voicemail Script Generator
          </h1>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Get a professional voicemail greeting written for your trade
            business in seconds. Make a great first impression — even when
            you can&apos;t pick up.
          </p>
        </div>
      </section>

      {/* Tool */}
      <section className="max-w-3xl mx-auto px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          <div className="grid sm:grid-cols-2 gap-5 mb-5">
            {/* Trade */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Your Trade <span className="text-blue-700">*</span>
              </label>
              <select
                value={trade}
                onChange={(e) => setTrade(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
              >
                <option value="">Select your trade…</option>
                {TRADES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Your City <span className="text-blue-700">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Toronto, Calgary, Kitchener"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
              />
            </div>

            {/* Business Name */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Business Name{" "}
                <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Thompson Plumbing & Drain"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
              />
            </div>

            {/* Callback Hours */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Callback Hours{" "}
                <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Mon–Fri 8am–6pm, within 2 hours"
                value={callbackHours}
                onChange={(e) => setCallbackHours(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
              />
            </div>
          </div>

          {/* Emergency checkbox */}
          <div className="mb-7">
            <label className="flex items-center gap-3 cursor-pointer group w-fit">
              <input
                type="checkbox"
                checked={offersEmergency}
                onChange={(e) => setOffersEmergency(e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 bg-slate-50 accent-blue-600 cursor-pointer"
              />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">
                I offer emergency / after-hours service
              </span>
            </label>
          </div>

          {/* CTA */}
          <button
            onClick={handleGenerate}
            disabled={!trade || !city || loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-base py-4 rounded-xl transition-colors duration-150"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Generating…
              </span>
            ) : (
              "Write My Voicemail Script →"
            )}
          </button>

          {error && (
            <p className="mt-4 text-red-700 text-sm text-center">{error}</p>
          )}
        </div>

        {/* Result */}
        {script && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">Your Voicemail Script</h2>
              <button
                onClick={handleCopy}
                className="text-sm text-blue-700 hover:text-blue-700 font-medium transition-colors"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl px-6 py-5 group hover:border-blue-200 transition-colors">
              <p className="text-slate-900 text-sm leading-relaxed whitespace-pre-wrap">{script}</p>
            </div>
            <p className="mt-3 text-xs text-slate-500 text-center">
              Read this aloud slowly and clearly when recording. Aim for a calm, confident tone.
            </p>

            {/* Upsell nudge */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-2xl px-6 py-5 text-center">
              <p className="text-blue-700 font-semibold mb-1">
                Got the job? Send a pro estimate.
              </p>
              <p className="text-slate-600 text-sm mb-4">
                Make a clean, branded estimate in 2 minutes. Your customer can approve it online. Free.
              </p>
              <a
                href="/estimate-maker"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors"
              >
                Make a Free Estimate &rarr;
              </a>
            </div>
          </div>
        )}
      </section>

      {/* SEO Content */}
      <section className="max-w-3xl mx-auto px-6 pb-20">
        <div className="border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Why Your Voicemail Greeting Is Part of Your Brand
          </h2>
          <div className="prose prose-slate max-w-none text-slate-600 text-sm leading-relaxed space-y-4">
            <p>
              As a contractor, you miss calls constantly — you&apos;re on the job, driving, or with customers. That&apos;s unavoidable. What&apos;s not unavoidable is what those callers hear when they reach your voicemail.
            </p>
            <p>
              A generic "leave a message" greeting signals amateur. A professional greeting that states your business name, trade, and city tells the caller they reached the right person and sets a professional tone before you ever speak to them. It also helps callers feel confident leaving a message rather than hanging up and calling the next contractor.
            </p>
            <p>
              Keep your voicemail under 20 seconds. State your name, business, and city. Give them one clear action — leave a message or text — and tell them when to expect a callback. That&apos;s it. Simple, confident, professional.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
