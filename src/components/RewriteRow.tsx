interface RewriteRowProps {
  original: string;
  improved: string;
}

export default function RewriteRow({ original, improved }: RewriteRowProps) {
  return (
    <div className="bg-[#0A0A0F] border border-[#1E1E2E] rounded-lg p-4 grid grid-cols-[1fr_auto_1fr] gap-4 items-start">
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
  );
}
