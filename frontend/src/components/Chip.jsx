// A quiet tag. Use only for real tags (technologies, topics), not as decoration.
const tones = {
  neutral: "border-line bg-paper text-ink-soft",
  accent: "border-signal/25 bg-signal-tint text-signal-deep",
  dark: "border-night-line bg-night-soft text-night-text",
};

export default function Chip({ children, tone = "neutral", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[13px] leading-5 ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
