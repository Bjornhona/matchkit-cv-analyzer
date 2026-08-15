interface PrivacyNoticeProps {
  className?: string;
}

export default function PrivacyNotice({ className = "" }: PrivacyNoticeProps) {
  return (
    <aside
      aria-label="Privacy notice"
      className={`bg-[#13131A] border border-[#1E1E2E] rounded-xl px-5 py-4 ${className}`}
    >
      <p className="text-[10px] text-[#00E5A0] tracking-[0.15em] uppercase mb-2 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#00E5A0] inline-block shrink-0" />
        What happens to your data
      </p>
      <p className="text-xs text-[#6B6B8A] leading-relaxed">
        Your CV and job description text is sent to Google&apos;s Gemini API on
        the paid tier, which does not use submitted content to train
        Google&apos;s models. Nothing is stored — there is no database, no
        accounts, and no logging of submitted content. The text exists in memory
        only for the duration of a single request.
      </p>
    </aside>
  );
}
