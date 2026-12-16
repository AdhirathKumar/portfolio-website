export default function Monogram({ className = "" }) {
  return (
    <span
      className={`inline-flex h-8 w-8 items-center justify-center rounded-md bg-ink text-[14px] font-bold leading-none text-paper [font-stretch:125%] ${className}`}
      aria-hidden="true"
    >
      ak
    </span>
  );
}
