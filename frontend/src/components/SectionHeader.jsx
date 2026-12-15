export default function SectionHeader({ eyebrow, title, children, action, as: Heading = "h2" }) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="flex max-w-2xl flex-col gap-3">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <Heading className="font-serif text-title text-ink">{title}</Heading>
        {children && <p className="text-lg leading-relaxed text-ink-muted">{children}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
