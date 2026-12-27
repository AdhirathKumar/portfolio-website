import { toggleTheme, useTheme } from "../lib/theme";

export default function ThemeToggle({ className = "" }) {
  const other = useTheme() === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${other} theme`}
      title={`Switch to ${other} theme`}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-well hover:text-ink ${className}`}
    >
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
        {other}_mode
      </span>
    </button>
  );
}
