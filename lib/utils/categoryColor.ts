interface CategoryColor {
  bg: string;
  border: string;
  text: string;
  dot: string;
}

/**
 * Fixed palette of complete Tailwind class strings — Tailwind v4 only
 * generates classes it can find as literal strings in source, so these
 * can't be built dynamically (e.g. `bg-${color}-50`).
 */
const PALETTE: CategoryColor[] = [
  { bg: "bg-orange-50", border: "border-orange-400", text: "text-orange-700", dot: "bg-orange-400" },
  { bg: "bg-teal-50", border: "border-teal-400", text: "text-teal-700", dot: "bg-teal-400" },
  { bg: "bg-violet-50", border: "border-violet-400", text: "text-violet-700", dot: "bg-violet-400" },
  { bg: "bg-rose-50", border: "border-rose-400", text: "text-rose-700", dot: "bg-rose-400" },
  { bg: "bg-blue-50", border: "border-blue-400", text: "text-blue-700", dot: "bg-blue-400" },
  { bg: "bg-lime-50", border: "border-lime-500", text: "text-lime-700", dot: "bg-lime-500" },
  { bg: "bg-amber-50", border: "border-amber-400", text: "text-amber-700", dot: "bg-amber-400" },
  { bg: "bg-cyan-50", border: "border-cyan-400", text: "text-cyan-700", dot: "bg-cyan-400" },
];

const FALLBACK: CategoryColor = {
  bg: "bg-slate-50",
  border: "border-slate-300",
  text: "text-slate-600",
  dot: "bg-slate-400",
};

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Deterministic color assignment so a category always renders the same color. */
export function getCategoryColor(categoryId: string | undefined | null): CategoryColor {
  if (!categoryId) return FALLBACK;
  return PALETTE[hashString(categoryId) % PALETTE.length];
}
