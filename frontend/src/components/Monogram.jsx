export default function Monogram({ className = "" }) {
  return (
    <span
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg bg-ink font-serif text-[15px] font-medium italic text-ivory ${className}`}
      aria-hidden="true"
    >
      ak
    </span>
  );
}
