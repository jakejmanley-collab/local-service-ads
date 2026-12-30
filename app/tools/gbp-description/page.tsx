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

const MAX_CHARS = 750;

export default function GbpDescriptionPage() {
  const [trade, setTrade] = useState("");
  const [city, setCity] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [licensedInsured, setLicensedInsured] = useState(false);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!trade || !city) return;
    setLoading(true);
    setError("");
    setDescription("");

    try {
      const res = await fetch("/api/tools/gbp-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trade, city, businessName, yearsExperience, specialties, licensedInsured }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setDescription(data.description);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(description);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const charCount = description.length;
  const charColor = charCount > MAX_CHARS ? "text-red-700" : charCount > 650 ? "text-blue-700" : "text-slate-500";

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4 leading-tight">
            Google Business Profile Description Generator
          </h1>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Write an optimized Google Business Profile description under 750
            characters. Attract more local customers and rank higher in map
            searches.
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

            {/* Years Experience */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Years of Experience{" "}
                <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <input
                type="number"
                min="1"
                max="60"
                placeholder="e.g. 12"
                value={yearsExperience}
                onChange={(e) => setYearsExperience(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
              />
            </div>
          </div>

          {/* Specialties */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Specialties{" "}
              <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. emergency drain cleaning, hot water tanks, basement waterproofing"
              value={specialties}
              onChange={(e) => setSpecialties(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
            />
          </div>

          {/* Licensed & Insured */}
          <div className="mb-7">
            <label className="flex items-center gap-3 cursor-pointer group w-fit">
              <input
                type="checkbox"
                checked={licensedInsured}
                onChange={(e) => setLicensedInsured(e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 bg-slate-50 accent-blue-600 cursor-pointer"
              />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">
                Licensed &amp; Insured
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
              "Generate My GBP Description →"
            )}
          </button>

          {error && (
            <p className="mt-4 text-red-700 text-sm text-center">{error}</p>
          )}
        </div>

        {/* Result */}
        {description && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">Your Description</h2>
              <button
                onClick={handleCopy}
                className="text-sm text-blue-700 hover:text-blue-700 font-medium transition-colors"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl px-6 py-5 group hover:border-blue-200 transition-colors">
              <p className="text-slate-900 text-sm leading-relaxed">{description}</p>
              <p className={`mt-3 text-xs font-medium text-right ${charColor}`}>
                {charCount} / {MAX_CHARS} characters
              </p>
            </div>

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
            How to Write a Great Google Business Profile Description
          </h2>
          <div className="prose prose-slate max-w-none text-slate-600 text-sm leading-relaxed space-y-4">
            <p>
              Your Google Business Profile description is one of the first things potential customers read. Google gives you 750 characters — and how you use them can be the difference between a click and a scroll-past.
            </p>
            <p>
              A strong GBP description naturally includes your trade, city, and key services. This helps Google understand exactly what you do and where, which improves your chances of showing up when someone searches "plumber near me" or "electrician in [your city]."
            </p>
            <p>
              Avoid keyword stuffing — Google penalizes it, and it looks unprofessional to potential customers. Instead, write naturally while weaving in your most important services and location. Mention that you're licensed and insured if applicable, as this builds immediate trust with homeowners.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
