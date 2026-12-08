const naturalCollator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

/**
 * Natural alphanumeric comparator ("11" < "12" < "20" < "101", "A2" < "A10").
 */
export function compareNatural(
  a: string | null | undefined,
  b: string | null | undefined
): number {
  return naturalCollator.compare((a ?? "").trim(), (b ?? "").trim());
}

function floorSortKey(floor: string | null | undefined): [number, number, string] {
  const raw = (floor ?? "").trim();
  const lower = raw.toLowerCase();

  if (!lower || lower === "0" || lower === "0th" || /^g(f|round(\s+floor)?)?$/.test(lower)) {
    return [0, lower === "0" ? 0 : 1, lower];
  }

  if (/^b(asement)?\s*-?\d*$/.test(lower) || /^lower\s+ground|^lg$/.test(lower)) {
    const match = lower.match(/\d+/);
    return [-(match ? Number(match[0]) : 1), 0, lower];
  }

  if (/^m(ez(zanine)?)?$/.test(lower)) {
    return [0.5, 0, lower];
  }

  const numMatch = lower.match(/^(-?\d+)(?:st|nd|rd|th)?(?:\s*floor)?$/);
  if (numMatch) {
    return [Number(numMatch[1]), /^\d+$/.test(lower) ? 0 : 1, lower];
  }

  const embeddedMatch = lower.match(/floor\s*(\d+)/);
  if (embeddedMatch) {
    return [Number(embeddedMatch[1]), 2, lower];
  }

  if (/^(terrace|roof|rooftop|penthouse|top)$/.test(lower)) {
    return [100000, 0, lower];
  }

  return [50000, 0, lower];
}

/**
 * Compares floor labels logically: Basement < 0/Ground < 1/1st < 2/2nd < ... < Terrace.
 */
export function compareFloors(
  a: string | null | undefined,
  b: string | null | undefined
): number {
  const [tierA, subA, textA] = floorSortKey(a);
  const [tierB, subB, textB] = floorSortKey(b);
  if (tierA !== tierB) return tierA - tierB;
  if (subA !== subB) return subA - subB;
  return compareNatural(textA, textB);
}
