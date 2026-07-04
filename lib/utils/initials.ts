/** Single uppercase letter used for a product's color-avatar fallback (no product photos). */
export function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed[0].toUpperCase() : "?";
}
