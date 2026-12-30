"use client";

import { useState } from "react";
import Link from "next/link";

const TRADES = [
  "Plumber",
  "Electrician",
  "HVAC Technician",
  "Landscaper",
  "Roofer",
  "Painter",
  "Handyman",
  "Cleaner",
  "Pressure Washer",
  "Other",
];

interface MissingItem {
  issue: string;
  why: string;
}

interface AnalysisResult {
  score: number;
  verdict: string;
  whatsWorking: string[];
  whatsMissing: MissingItem[];
  improvedListing: string;
}

function LeadCaptureModal({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email) return;
    setSubmitting(true);
    try {
      await fetch("/api/tools/capture-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, tool: "fb-listing-analyzer" }),
      });
      setSubmitted(true);
    } catch {
      // Silently close on error
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="bg-white border border-slate-300 rounded-2xl p-8 max-w-sm w-full shadow-2xl">
        {submitted ? (
          <div className="text-center">
            <p className="text-blue-700 font-bold text-lg mb-2">You&apos;re on the list!</p>
            <p className="text-slate-600 text-sm mb-6">
              We&apos;ll let you know when we add new free tools.
            </p>
            <button
              onClick={onClose}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <h3 className="text-slate-900 font-bold text-lg mb-2">
              Want us to let you know when we add new free tools?
            </h3>
            <p className="text-slate-600 text-sm mb-5">
              No spam. Just a quick heads-up when something new drops.
            </p>
            <input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent mb-3"
            />
            <button
              onClick={handleSubmit}
              disabled={!email || submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl text-sm transition-colors mb-3"
            >
              {submitting ? "Saving…" : "Yes, keep me posted"}
            </button>
            <button
              onClick={onClose}
              className="w-full text-slate-500 hover:text-slate-700 text-sm py-1 transition-colors"
            >
              No thanks, skip
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  let colorClass = "text-red-700";
  if (score > 7) colorClass = "text-green-700";
  else if (score >= 5) colorClass = "text-amber-700";

  return (
    <span className={`text-6xl font-black leading-none ${colorClass}`}>
      {score}
      <span className="text-2xl font-bold text-slate-500">/10</span>
    </span>
  );
}

export default function FbListingAnalyzerPage() {
  const [trade, setTrade] = useState("");
  const [listing, setListing] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [hasShownModal, setHasShownModal] = useState(false);

  const handleAnalyze = async () => {
    if (!trade || !listing.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/tools/fb-listing-analyzer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listing, trade }),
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

  const handleCopyImproved = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.improvedListing);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);

    if (!hasShownModal) {
      setHasShownModal(true);
      setTimeout(() => setShowModal(true), 400);
    }
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {showModal && <LeadCaptureModal onClose={() => setShowModal(false)} />}

      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4 leading-tight">
            Facebook Marketplace Listing Analyzer
          </h1>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Paste any listing, pick your trade, and get a score, specific
            gaps, and an improved version ready to copy.
          </p>
        </div>
      </section>

      {/* Tool */}
      <section className="max-w-3xl mx-auto px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          {/* Trade */}
          <div className="mb-5">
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

          {/* Listing textarea */}
          <div className="mb-7">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Your Facebook Marketplace Listing <span className="text-blue-700">*</span>
            </label>
            <textarea
              value={listing}
              onChange={(e) => setListing(e.target.value)}
              placeholder="Paste your Facebook Marketplace listing here..."
              rows={10}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-transparent resize-y leading-relaxed"
            />
          </div>

          {/* CTA */}
          <button
            onClick={handleAnalyze}
            disabled={!trade || !listing.trim() || loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-base py-4 rounded-xl transition-colors duration-150"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
                Analyzing your listing…
              </span>
            ) : (
              "Analyze My Listing →"
            )}
          </button>

          {error && (
            <p className="mt-4 text-red-700 text-sm text-center">{error}</p>
          )}
        </div>

        {/* Results */}
        {result && (
          <div className="mt-8 space-y-6">
            {/* Score + Verdict */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="shrink-0">
                  <ScoreBadge score={result.score} />
                </div>
                <div>
                  <p className="text-slate-700 text-base leading-relaxed">
                    {result.verdict}
                  </p>
                </div>
              </div>
            </div>

            {/* What's Working */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-slate-900 font-bold text-lg mb-4 flex items-center gap-2">
                <span className="text-green-700">&#10003;</span> What&apos;s Working
              </h2>
              <ul className="space-y-2">
                {result.whatsWorking.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="text-green-700 mt-0.5 shrink-0">&#8226;</span>
                    <span className="text-slate-700 text-sm leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* What's Missing */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-slate-900 font-bold text-lg mb-4 flex items-center gap-2">
                <span className="text-red-700">&#9888;</span> What&apos;s Missing
              </h2>
              <ul className="space-y-4">
                {result.whatsMissing.map((item, i) => (
                  <li key={i} className="border-l-2 border-red-400/40 pl-4">
                    <p className="text-slate-900 font-semibold text-sm mb-1">{item.issue}</p>
                    <p className="text-slate-600 text-sm leading-relaxed">{item.why}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Improved Listing */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-slate-900 font-bold text-lg">
                  Your Improved Listing
                </h2>
                <button
                  onClick={handleCopyImproved}
                  className="text-sm bg-blue-50 hover:bg-blue-50 text-blue-700 font-semibold px-4 py-2 rounded-lg border border-blue-200 transition-colors"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="bg-slate-50 border border-slate-300 rounded-xl px-5 py-4">
                <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">
                  {result.improvedListing}
                </p>
              </div>
            </div>

            {/* Upsell */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl px-6 py-7 text-center">
              <h3 className="text-slate-900 font-bold text-lg mb-2">
                Got the job? Send a pro estimate.
              </h3>
              <p className="text-slate-600 text-sm mb-5 max-w-sm mx-auto leading-relaxed">
                Make a clean, branded estimate in 2 minutes. Your customer can approve it online. Free.
              </p>
              <Link
                href="/estimate-maker"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold px-7 py-3 rounded-xl text-sm transition-colors"
              >
                Make a Free Estimate &rarr;
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
