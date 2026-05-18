import { useState } from "react";

interface RewriteRowProps {
  original: string;
  improved: string;
}

export default function RewriteRow({ original, improved }: RewriteRowProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(improved);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-[#0A0A0F] border border-[#1E1E2E] rounded-lg p-4">
      <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-start">
        <div>
          <p className="text-[10px] text-[#6B6B8A] tracking-widest uppercase mb-2">
            Before
          </p>
          <p className="text-sm text-[#6B6B8A] leading-relaxed">{original}</p>
        </div>
        <div className="text-[#00E5A0] text-lg pt-5">→</div>
        <div>
          <p className="text-[10px] text-[#00E5A0] tracking-widest uppercase mb-2">
            After
          </p>
          <p className="text-sm text-[#E8E8F0] leading-relaxed">{improved}</p>
        </div>
      </div>

      <div className="mt-3 flex justify-end">
        <button
          onClick={handleCopy}
          className="text-[11px] tracking-widest uppercase px-3 py-1.5 rounded border transition-all duration-200
            border-[#1E1E2E] text-[#6B6B8A] hover:border-[#00E5A0]/40 hover:text-[#00E5A0]
            data-[copied=true]:border-[#00E5A0]/40 data-[copied=true]:text-[#00E5A0]"
          data-copied={copied}
        >
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
