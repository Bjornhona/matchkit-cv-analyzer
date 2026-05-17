interface ScoreMeterProps {
  score: number;
}

export default function ScoreMeter({ score }: ScoreMeterProps) {
  const color =
    score >= 70 ? "#00E5A0" : score >= 45 ? "#FFB347" : "#FF6B6B";

  return (
    <div className="flex items-center gap-3">
      <div className="w-24 h-1.5 bg-[#1E1E2E] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${score}%`, background: color }}
        />
      </div>
      <span
        className="text-sm font-bold font-sans tabular-nums"
        style={{ color }}
      >
        {score}%
      </span>
    </div>
  );
}
