import type { PropertyPurpose } from "@/lib/supabase/types";

/**
 * Synthetic 12-month trend, ported from the prototype's `trend()`. Pure function of
 * price + purpose + a seed (property id/slug hash) — no backend data required.
 */
export function buildPriceTrend(
  price: number,
  purpose: PropertyPurpose,
  seed: number
): number[] {
  const base = purpose === "RENT" ? price * 12 : price;
  const arr: number[] = [];
  let v = base * 0.88;
  for (let i = 0; i < 12; i++) {
    v *= 1 + (Math.sin(i * 1.7 + seed) * 0.008 + 0.011);
    arr.push(v);
  }
  arr[11] = base;
  return arr;
}

export function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) % 1000;
  }
  return h;
}

export function shortValue(v: number, purpose: PropertyPurpose): string {
  const value = purpose === "RENT" ? v / 12 : v;
  if (value >= 1e7) return "₹" + (value / 1e7).toFixed(2) + "Cr";
  if (value >= 1e5) return "₹" + (value / 1e5).toFixed(1) + "L";
  return "₹" + (value / 1e3).toFixed(0) + "k";
}

export const MONTH_LABELS = [
  "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar",
];
