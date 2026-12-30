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

const POSITION_TYPES = [
  { value: "employee", label: "Employee (full-time / part-time)" },
  { value: "subcontractor", label: "Subcontractor / Independent" },
  { value: "apprentice", label: "Apprentice / Helper" },
];

export default function JobPostingPage() {
  const [trade, setTrade] = useState("");
  const [city, setCity] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [positionType, setPositionType] = useState("employee");
  const [experience, setExperience] = useState("");
  const [payRange, setPayRange] = useState("");
  const [perks, setPerks] = useState("");
  const [result, setResult] = useState<{ title: string; posting: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<"title" | "posting" | "all" | null>(null);

  const handleGenerate = async () => {
    if (!trade || !city) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/tools/job-posting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trade, city, businessName, positionType, experience, payRange, perks }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, key: "title" | "posting" | "all") => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4 leading-tight">
            Contractor Job Posting Writer
          </h1>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Generate a professional help-wanted ad for your trade business in
            seconds. Post it on Indeed, Facebook, Kijiji, or anywhere you
            recruit.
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

            {/* Position Type */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Position Type <span className="text-blue-700">*</span>
              </label>
              <select
                value={positionType}
                onChange={(e) => setPositionType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
              >
                {POSITION_TYPES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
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

            {/* Experience Required */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Experience Required{" "}
                <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 2+ years, journeyman license, any level"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
              />
            </div>

            {/* Pay Range */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Pay Range{" "}
                <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. $28–$35/hr, $70k–$90k/year"
                value={payRange}
                onChange={(e) => setPayRange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
              />
            </div>
          </div>

          {/* Perks */}
          <div className="mb-7">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Perks / Benefits{" "}
              <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. company truck, tool allowance, flexible hours, paid holidays"
              value={perks}
              onChange={(e) => setPerks(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent"
            />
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
              "Write My Job Posting →"
            )}
          </button>

          {error && (
            <p className="mt-4 text-red-700 text-sm text-center">{error}</p>
          )}
        </div>

        {/* Results */}
        {result && (
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Your Job Posting</h2>
              <button
                onClick={() => handleCopy(`${result.title}\n\n${result.posting}`, "all")}
                className="text-sm text-blue-700 hover:text-blue-700 font-medium transition-colors"
              >
                {copied === "all" ? "Copied all" : "Copy all"}
              </button>
            </div>

            {/* Title */}
            <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 group hover:border-blue-200 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold tracking-widest uppercase text-blue-700">Job Title</span>
                <button
                  onClick={() => handleCopy(result.title, "title")}
                  className="text-xs text-slate-500 group-hover:text-blue-700 font-semibold transition-colors"
                >
                  {copied === "title" ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="text-slate-900 text-sm font-medium">{result.title}</p>
            </div>

            {/* Posting Body */}
            <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 group hover:border-blue-200 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold tracking-widest uppercase text-blue-700">Posting</span>
                <button
                  onClick={() => handleCopy(result.posting, "posting")}
                  className="text-xs text-slate-500 group-hover:text-blue-700 font-semibold transition-colors"
                >
                  {copied === "posting" ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="text-slate-900 text-sm leading-relaxed whitespace-pre-wrap">{result.posting}</p>
            </div>

            {/* Upsell nudge */}
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-2xl px-6 py-5 text-center">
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
            How to Write a Job Posting That Attracts Reliable Tradespeople
          </h2>
          <div className="prose prose-slate max-w-none text-slate-600 text-sm leading-relaxed space-y-4">
            <p>
              Finding good help is one of the hardest parts of running a trades business. A well-written job posting filters out bad fits and attracts serious candidates — but most contractor job ads are too vague or too intimidating to get quality responses.
            </p>
            <p>
              The best trade job postings are specific about the work, honest about expectations, and clear about what makes your company worth working for. Mentioning pay range, even as a ballpark, dramatically increases the number of applications. Listing perks like a company vehicle or flexible scheduling helps you stand out from other postings.
            </p>
            <p>
              Post your job ad on Indeed, Facebook Jobs, Kijiji, and any local trade forums or community boards. The more places it appears, the faster you&apos;ll find the right hire.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
