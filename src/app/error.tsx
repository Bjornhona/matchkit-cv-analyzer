"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    // Message only — an error surfacing from a render over analysis results
    // could otherwise carry submitted CV text into the logs.
    console.error("Unhandled error:", error.message);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#0A0A0F] text-[#E8E8F0] font-mono flex items-center justify-center px-6">
      <div className="bg-[#13131A] border border-[#1E1E2E] rounded-xl p-10 max-w-md w-full text-center">
        <p className="text-xs tracking-[0.2em] text-[#00E5A0] uppercase mb-4">
          Something went wrong
        </p>
        <h1 className="text-2xl font-bold font-sans tracking-tight mb-4">
          That didn&apos;t work.
        </h1>
        <p className="text-[#6B6B8A] text-sm leading-relaxed mb-8">
          The analysis came back in a shape we couldn&apos;t display. Your CV
          was not stored — nothing was saved, and trying again starts fresh.
        </p>
        <button
          onClick={() => unstable_retry()}
          className="w-full py-3 bg-[#00E5A0] text-[#0A0A0F] font-bold font-sans uppercase tracking-widest rounded-xl text-xs transition-all hover:opacity-90 hover:-translate-y-0.5"
        >
          Try again
        </button>
        {error.digest && (
          <p className="text-[10px] text-[#6B6B8A] tracking-widest mt-6">
            Reference: {error.digest}
          </p>
        )}
      </div>
    </main>
  );
}
