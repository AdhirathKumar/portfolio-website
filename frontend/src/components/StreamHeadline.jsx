import { useEffect, useState } from "react";

// The home headline, written out token by token the way a model streams an answer.
// Each token flashes cobalt as it lands and settles to ink; a caret follows the last one.
// Every token is in the layout from the start (just transparent), so nothing reflows.
// Screen readers get the whole sentence at once from aria-label.

// One array per line, split roughly where a tokenizer would split
const LINES = [
  ["I", " build", " the", " back", "end"],
  ["systems", " that", " make"],
  ["LL", "Ms", " useful", "."],
];

// Gaps between tokens in ms: uneven on purpose, like a real stream
const GAPS = [70, 95, 60, 120, 55, 210, 80, 65, 90, 230, 60, 75, 140, 110];
const START = 260;

const TOTAL = LINES.flat().length;

// Each token with its 1-based position in the whole headline
let counter = 0;
const INDEXED = LINES.map((tokens) => tokens.map((tok) => ({ tok, n: ++counter })));

export default function StreamHeadline({ className = "" }) {
  const [shown, setShown] = useState(0);
  const text = LINES.map((l) => l.join("")).join(" ");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = setTimeout(() => setShown(TOTAL), 0);
      return () => clearTimeout(id);
    }
    const timers = [];
    let at = START;
    for (let i = 1; i <= TOTAL; i++) {
      timers.push(setTimeout(() => setShown(i), at));
      at += GAPS[(i - 1) % GAPS.length];
    }
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <h1 className={`display ${className}`} aria-label={text}>
      {INDEXED.map((tokens) => (
        <span key={tokens[0].n} className="block" aria-hidden="true">
          {tokens.map(({ tok, n }) => {
            const on = n <= shown;
            const isLast = n === Math.max(shown, 1);
            return (
              <span
                key={n}
                className={`token${on ? " token-on" : ""}${isLast ? " token-caret" : ""}${
                  shown === TOTAL ? " token-done" : ""
                }`}
              >
                {tok}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
