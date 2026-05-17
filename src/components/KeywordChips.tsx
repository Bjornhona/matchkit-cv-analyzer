interface KeywordChipsProps {
  keywords: string[];
}

export default function KeywordChips({ keywords }: KeywordChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((keyword, i) => (
        <span
          key={i}
          className="text-xs font-mono px-3 py-1.5 rounded bg-[#00E5A0]/10 text-[#00E5A0] border border-[#00E5A0]/25 tracking-wide"
        >
          {keyword}
        </span>
      ))}
    </div>
  );
}
