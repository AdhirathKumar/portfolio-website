const tones = {
  neutral: "border-line bg-white/70 text-ink-soft",
  accent: "border-clay/30 bg-clay-tint text-clay-deep",
  dark: "border-night-line bg-night-soft text-night-text",
};

export default function Chip({ children, tone = "neutral", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] leading-5 ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
