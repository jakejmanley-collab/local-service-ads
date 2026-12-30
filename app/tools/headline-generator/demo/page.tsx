"use client";

import { useState } from "react";

const DEMO_TRADE = "Plumber";
const DEMO_CITY = "Nashville, TN";
const DEMO_SPECIALTY = "emergency drain cleaning";
const DEMO_HEADLINES = [
  "Nashville's #1 Plumber — Same-Day Emergency Drain Cleaning",
  "Licensed Nashville Plumber | Drains Cleared in 60 Min or Less",
  "Blocked Drain? Nashville's Trusted Plumber Is On the Way",
  "24/7 Emergency Drain Cleaning — Nashville's 5-Star Plumber",
  "Fast. Local. Guaranteed. Nashville Plumber for Drain Emergencies",
  "Nashville Plumber Available Now — Drain Cleaning from $89",
];

export default function HeadlineGeneratorDemo() {
  const [copied, setCopied] = useState<number | null>(null);

  const handleCopy = (text: string, index: number) => {
    try {
      navigator.clipboard.writeText(text);
    } catch {
      // clipboard unavailable in some environments — visual feedback still shows
    }
    setCopied(index);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4 leading-tight">
            Contractor Ad Headline Generator
          </h1>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto mb-10">
            Generate 6 high-converting ad headlines for your trade business in seconds.
          </p>
        </div>
      </section>

      {/* Tool — pre-filled, results shown */}
      <section className="max-w-3xl mx-auto px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 mb-8">
          <div className="grid sm:grid-cols-2 gap-5 mb-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Your Trade <span className="text-blue-700">*</span>
              </label>
              <div className="w-full bg-slate-50 border border-blue-200 text-slate-900 rounded-lg px-4 py-3 text-sm">
                {DEMO_TRADE}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Your City <span className="text-blue-700">*</span>
              </label>
              <div className="w-full bg-slate-50 border border-blue-200 text-slate-900 rounded-lg px-4 py-3 text-sm">
                {DEMO_CITY}
              </div>
            </div>
          </div>
          <div className="mb-7">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Specialty or Service{" "}
              <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <div className="w-full bg-slate-50 border border-blue-200 text-slate-900 rounded-lg px-4 py-3 text-sm">
              {DEMO_SPECIALTY}
            </div>
          </div>
          <div className="w-full bg-blue-600 text-white font-bold text-base py-4 rounded-xl text-center">
            Generate My Headlines →
          </div>
        </div>

        {/* Results */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-900">Your Headlines</h2>
          </div>
          <ul className="space-y-3">
            {DEMO_HEADLINES.map((h, i) => (
              <li
                key={i}
                className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-5 py-4 group hover:border-blue-200 transition-colors"
              >
                <span className="text-slate-900 font-medium text-base pr-4">{h}</span>
                <button
                  onClick={() => handleCopy(h, i)}
                  className="shrink-0 text-xs text-slate-500 group-hover:text-blue-700 font-semibold transition-colors"
                >
                  {copied === i ? "Copied" : "Copy"}
                </button>
              </li>
            ))}
          </ul>

          {/* Upsell */}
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
      </section>
    </main>
  );
}
