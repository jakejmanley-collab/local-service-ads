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

export default function ServiceAreaWriterPage() {
  const [trade, setTrade] = useState("");
  const [city, setCity] = useState("");
  const [areas, setAreas] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!trade || !city || !areas) return;
    setLoading(true);
    setError("");
    setContent("");

    try {
      const res = await fetch("/api/tools/service-area-writer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trade, city, areas, specialties }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setContent(data.content);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4 leading-tight">
            Service Area Page Writer
          </h1>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Generate an SEO-optimized service area section for your website.
            Rank in more cities and neighbourhoods without writing a word.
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

            {/* Primary City */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Your Primary City <span className="text-blue-700">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Toronto, Calgary, Kitchener"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
              />
            </div>
          </div>

          {/* Service Areas */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              All Areas You Serve <span className="text-blue-700">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Mississauga, Brampton, Oakville, Burlington, Milton"
              value={areas}
              onChange={(e) => setAreas(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
            />
            <p className="text-xs text-slate-500 mt-1">Separate each area with a comma.</p>
          </div>

          {/* Specialties */}
          <div className="mb-7">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Key Services{" "}
              <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. emergency repairs, free estimates, same-day service"
              value={specialties}
              onChange={(e) => setSpecialties(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
            />
          </div>

          {/* CTA */}
          <button
            onClick={handleGenerate}
            disabled={!trade || !city || !areas || loading}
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
              "Write My Service Area Page →"
            )}
          </button>

          {error && (
            <p className="mt-4 text-red-700 text-sm text-center">{error}</p>
          )}
        </div>

        {/* Result */}
        {content && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">Your Service Area Content</h2>
              <button
                onClick={handleCopy}
                className="text-sm text-blue-700 hover:text-blue-700 font-medium transition-colors"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl px-6 py-5 group hover:border-blue-200 transition-colors">
              <p className="text-slate-900 text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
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
            Why Service Area Pages Help Contractors Rank Locally
          </h2>
          <div className="prose prose-slate max-w-none text-slate-600 text-sm leading-relaxed space-y-4">
            <p>
              Google wants to show searchers businesses that serve their specific location. If your website only mentions one city, you may be invisible to potential customers in nearby towns and neighbourhoods — even if you serve them every day.
            </p>
            <p>
              Service area pages solve this by giving Google clear, written signals that you operate in multiple locations. When someone in Brampton searches "plumber near me," a well-written service area mention increases your chances of appearing — especially in Google Maps results.
            </p>
            <p>
              Keep service area content natural and informative. Avoid copy-pasting the same paragraph for every city and just swapping the name — Google recognizes this as thin content and may penalize it. Instead, use this tool to generate unique, relevant copy that reads well for both search engines and real customers.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
