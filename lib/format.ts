export function formatINR(amount: number): string {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

export function formatPrice(price: number, purpose: "SALE" | "RENT"): string {
  if (purpose === "RENT") return formatINR(price) + "/month";
  if (price >= 1e7) {
    const cr = price / 1e7;
    return "₹" + (Number.isInteger(cr) ? cr.toString() : cr.toFixed(2).replace(/0$/, "").replace(/\.$/, "")) + " Cr";
  }
  return "₹" + Math.round(price / 1e5) + " L";
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
