const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatCents = (cents: number) => usd.format(cents / 100);

const MAX_CENTS = 1_000_000_000_00;

/** Reads "12", "12.5" or "12,50" as cents. Returns null for anything else, zero included. */
export function parseAmount(input: string): number | null {
  const normalized = input.replace(/\s/g, "").replace(",", ".");
  if (!/^(\d+\.?\d{0,2}|\.\d{1,2})$/.test(normalized)) return null;
  const cents = Math.round(Number(normalized) * 100);
  return cents > 0 && cents <= MAX_CENTS ? cents : null;
}
