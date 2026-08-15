import Link from "next/link";
import PrivacyNotice from "@/components/PrivacyNotice";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0A0A0F] text-[#E8E8F0] font-mono">

      {/* Nav */}
      <nav className="border-b border-[#1E1E2E] bg-[#13131A] px-10 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#00E5A0] rounded-md flex items-center justify-center text-[#0A0A0F] font-bold text-sm font-sans">
            ⚡
          </div>
          <span className="text-sm font-semibold tracking-widest uppercase font-sans">
            MatchKit
          </span>
        </div>
        <Link
          href="/analyze"
          className="text-xs text-[#00E5A0] border border-[#00E5A0]/30 rounded-lg px-4 py-2 tracking-widest uppercase hover:bg-[#00E5A0]/10 transition-colors"
        >
          Launch App →
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-28 pb-20 text-center">
        <p className="text-xs tracking-[0.25em] text-[#00E5A0] uppercase mb-6">
          AI-Powered CV Analyser
        </p>
        <h1 className="text-5xl md:text-6xl font-bold font-sans tracking-tight leading-[1.08] mb-6">
          Stop sending CVs<br />
          <span className="text-[#00E5A0]">into the void.</span>
        </h1>
        <p className="text-[#6B6B8A] text-base max-w-lg mx-auto leading-relaxed mb-10">
          Paste your CV and any job description. MatchKit tells you exactly
          how well you match, what&apos;s missing, and how to rewrite the weak parts —
          in seconds.
        </p>
        <Link
          href="/analyze"
          className="inline-block bg-[#00E5A0] text-[#0A0A0F] font-bold font-sans uppercase tracking-widest text-sm px-10 py-4 rounded-xl hover:opacity-90 hover:-translate-y-0.5 transition-all"
        >
          Analyse My CV →
        </Link>
        <p className="text-[#6B6B8A] text-xs mt-4 tracking-wide">
          Free to use · No sign-up required · Powered by Gemini AI
        </p>

        <PrivacyNotice className="mt-10 max-w-lg mx-auto text-left" />
      </section>

      {/* Features */}
      <section className="max-w-4xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: "◎",
              title: "Match Score",
              desc: "See instantly how well your CV fits the role — 0 to 100.",
            },
            {
              icon: "✗",
              title: "Gap Analysis",
              desc: "Know exactly what skills and keywords are missing.",
            },
            {
              icon: "→",
              title: "Rewrite Help",
              desc: "Weak CV phrases rewritten with measurable, strong language.",
            },
            {
              icon: "◈",
              title: "Keywords",
              desc: "The exact terms recruiters and ATS systems are scanning for.",
            },
          ].map((f, i) => (
            <div
              key={i}
              className="bg-[#13131A] border border-[#1E1E2E] rounded-xl p-6 hover:border-[#00E5A0]/30 transition-colors"
            >
              <div className="text-[#00E5A0] text-xl mb-4">{f.icon}</div>
              <h3 className="text-sm font-bold font-sans mb-2 tracking-wide">
                {f.title}
              </h3>
              <p className="text-xs text-[#6B6B8A] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-[#1E1E2E] bg-[#13131A]">
        <div className="max-w-4xl mx-auto px-6 py-20">
          <p className="text-xs tracking-[0.2em] text-[#00E5A0] uppercase mb-10 text-center">
            How it works
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Paste your CV", desc: "Copy and paste your full CV text — no file upload needed." },
              { step: "02", title: "Add the job description", desc: "Paste the full job posting you want to apply for." },
              { step: "03", title: "Get your analysis", desc: "AI returns your score, gaps, keywords and rewrites instantly." },
            ].map((s, i) => (
              <div key={i} className="flex gap-5">
                <span className="text-3xl font-bold font-sans text-[#1E1E2E] tabular-nums shrink-0">
                  {s.step}
                </span>
                <div>
                  <h3 className="text-sm font-bold font-sans mb-2 tracking-wide">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[#6B6B8A] leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h2 className="text-3xl font-bold font-sans tracking-tight mb-4">
          Ready to find your match?
        </h2>
        <p className="text-[#6B6B8A] text-sm mb-8 max-w-sm mx-auto leading-relaxed">
          No account. No credit card. Just paste and go.
        </p>
        <Link
          href="/analyze"
          className="inline-block bg-[#00E5A0] text-[#0A0A0F] font-bold font-sans uppercase tracking-widest text-sm px-10 py-4 rounded-xl hover:opacity-90 hover:-translate-y-0.5 transition-all"
        >
          Analyse My CV →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1E1E2E] px-10 py-6 flex items-center justify-between text-[#6B6B8A] text-xs">
        <span>MatchKit © 2026</span>
        <span>
          Built by{" "}
          <a
            href="https://asaeriksson.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00E5A0] hover:underline"
          >
            Åsa Eriksson
          </a>
        </span>
      </footer>

    </main>
  );
}
