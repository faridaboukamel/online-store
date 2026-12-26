/** 14500 -> "AED 145", 14550 -> "AED 145.50" */
export function formatAed(fils: number): string {
  const digits = fils % 100 === 0 ? 0 : 2;
  return `AED ${(fils / 100).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

/** "145.50" -> 14550. Returns null for anything that is not a plain price. */
export function parseAed(input: string): number | null {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

export const FREE_SHIPPING_FROM_FILS = 25_000;
export const SHIPPING_FILS = 2_000;

export function shippingFor(subtotalFils: number): number {
  return subtotalFils === 0 || subtotalFils >= FREE_SHIPPING_FROM_FILS ? 0 : SHIPPING_FILS;
}
