"use client";

import { useState } from "react";
import ScoreMeter from "@/components/ScoreMeter";
import RewriteRow from "@/components/RewriteRow";
import KeywordChips from "@/components/KeywordChips";
import PrivacyNotice from "@/components/PrivacyNotice";

interface AnalysisResult {
  matchScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  rewrites: { original: string; improved: string }[];
  keywords: string[];
}

export default function AnalyzePage() {
  const [cv, setCv] = useState("");
  const [jd, setJd] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canAnalyze = cv.trim().length > 50 && jd.trim().length > 50 && !loading;

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, jd }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Analysis failed.");

      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0A0A0F] text-[#E8E8F0] font-mono">
      <div className="max-w-4xl mx-auto px-6 py-16">

        {/* Heading */}
        <div className="mb-12 text-center">
          <p className="text-xs tracking-[0.2em] text-[#00E5A0] uppercase mb-4">
            CV × JD Analyser
          </p>
          <h1 className="text-4xl font-bold font-sans tracking-tight mb-4">
            Know your match.<br />
            <span className="text-[#00E5A0]">Get the interview.</span>
          </h1>
          <p className="text-[#6B6B8A] text-sm max-w-md mx-auto leading-relaxed">
            Paste your CV and any job description. Get a match score, gap
            analysis, and concrete rewrite suggestions in seconds.
          </p>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div className="bg-[#13131A] border border-[#1E1E2E] rounded-xl p-6">
            <label className="text-[11px] text-[#00E5A0] tracking-[0.15em] uppercase mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E5A0] inline-block" />
              Your CV / Resume
            </label>
            <textarea
              className="w-full bg-[#0A0A0F] border border-[#1E1E2E] rounded-lg text-[#E8E8F0] text-sm p-4 font-mono resize-y min-h-[200px] leading-relaxed outline-none focus:border-[#00E5A0]/40 transition-colors"
              placeholder="Paste your full CV text here..."
              value={cv}
              onChange={(e) => setCv(e.target.value)}
            />
          </div>

          <div className="bg-[#13131A] border border-[#1E1E2E] rounded-xl p-6">
            <label className="text-[11px] text-[#00E5A0] tracking-[0.15em] uppercase mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E5A0] inline-block" />
              Job Description
            </label>
            <textarea
              className="w-full bg-[#0A0A0F] border border-[#1E1E2E] rounded-lg text-[#E8E8F0] text-sm p-4 font-mono resize-y min-h-[200px] leading-relaxed outline-none focus:border-[#00E5A0]/40 transition-colors"
              placeholder="Paste the job description here..."
              value={jd}
              onChange={(e) => setJd(e.target.value)}
            />
          </div>
        </div>

        <PrivacyNotice className="mb-5" />

        {/* Button */}
        <button
          onClick={handleAnalyze}
          disabled={!canAnalyze}
          className="w-full py-4 bg-[#00E5A0] text-[#0A0A0F] font-bold font-sans uppercase tracking-widest rounded-xl text-sm transition-all hover:opacity-90 hover:-translate-y-0.5 disabled:opacity-30 disabled:cursor-not-allowed disabled:translate-y-0"
        >
          {loading ? "Analysing..." : "Analyse Match →"}
        </button>

        {/* Error */}
        {error && (
          <div className="mt-6 bg-[#13131A] border border-red-500/30 rounded-xl p-5 text-red-400 text-sm text-center">
            ⚠ {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-8 bg-[#13131A] border border-[#1E1E2E] rounded-xl p-12 text-center">
            <div className="w-5 h-5 border-2 border-[#1E1E2E] border-t-[#00E5A0] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-[#6B6B8A] text-xs tracking-widest uppercase">
              Reading between the lines...
            </p>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="mt-8 bg-[#13131A] border border-[#1E1E2E] rounded-xl overflow-hidden animate-fadeUp">

            {/* Score header */}
            <div className="px-6 py-5 border-b border-[#1E1E2E] flex items-center justify-between">
              <span className="text-xs text-[#00E5A0] tracking-widest uppercase font-semibold">
                Analysis Complete
              </span>
              <ScoreMeter score={result.matchScore} />
            </div>

            {/* Summary */}
            <div className="px-6 py-6 border-b border-[#1E1E2E]">
              <p className="text-xs text-[#6B6B8A] tracking-widest uppercase mb-3">Summary</p>
              <p className="text-sm leading-relaxed text-[#E8E8F0]">{result.summary}</p>
            </div>

            {/* Strengths & Gaps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-b border-[#1E1E2E]">
              <div className="px-6 py-6 md:border-r border-[#1E1E2E]">
                <p className="text-xs text-[#6B6B8A] tracking-widest uppercase mb-4">✓ Strengths</p>
                <ul className="space-y-3">
                  {result.strengths.map((s, i) => (
                    <li key={i} className="text-sm leading-relaxed pl-4 relative">
                      <span className="absolute left-0 top-[7px] w-1.5 h-1.5 rounded-full bg-[#00E5A0]" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="px-6 py-6">
                <p className="text-xs text-[#6B6B8A] tracking-widest uppercase mb-4">✗ Gaps</p>
                <ul className="space-y-3">
                  {result.gaps.map((g, i) => (
                    <li key={i} className="text-sm leading-relaxed pl-4 relative">
                      <span className="absolute left-0 top-[7px] w-1.5 h-1.5 rounded-full bg-red-400" />
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Keywords */}
            <div className="px-6 py-6 border-b border-[#1E1E2E]">
              <p className="text-xs text-[#6B6B8A] tracking-widest uppercase mb-4">
                Missing Keywords
              </p>
              <KeywordChips keywords={result.keywords} />
            </div>

            {/* Rewrites */}
            <div className="px-6 py-6">
              <p className="text-xs text-[#6B6B8A] tracking-widest uppercase mb-4">
                Rewrite Suggestions
              </p>
              <div className="space-y-3">
                {result.rewrites.map((r, i) => (
                  <RewriteRow key={i} original={r.original} improved={r.improved} />
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </main>
  );
}
