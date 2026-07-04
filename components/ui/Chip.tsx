interface ChipProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  /** Optional leading color dot — pass a Tailwind bg-* class (e.g. from getCategoryColor). */
  dotClassName?: string;
}

export function Chip({ label, selected = false, onClick, dotClassName }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        selected
          ? "border-indigo-600 bg-indigo-600 text-white"
          : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
      }`}
    >
      {dotClassName && (
        <span className={`h-2 w-2 shrink-0 rounded-full ${dotClassName}`} aria-hidden="true" />
      )}
      {label}
    </button>
  );
}
