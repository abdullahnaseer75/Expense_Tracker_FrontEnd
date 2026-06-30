import type { CategoryMeta } from "./types";

const KNOWN: Record<string, { icon: string; color: string }> = {
  Food: { icon: "UtensilsCrossed", color: "#f97316" },
  "Food & Dining": { icon: "UtensilsCrossed", color: "#f97316" },
  Transport: { icon: "Car", color: "#3b82f6" },
  Shopping: { icon: "ShoppingBag", color: "#ec4899" },
  Entertainment: { icon: "Clapperboard", color: "#8b5cf6" },
  Bills: { icon: "ReceiptText", color: "#14b8a6" },
  "Bills & Utilities": { icon: "ReceiptText", color: "#14b8a6" },
  Health: { icon: "HeartPulse", color: "#ef4444" },
  "Health & Fitness": { icon: "HeartPulse", color: "#ef4444" },
  Travel: { icon: "Plane", color: "#06b6d4" },
  Education: { icon: "GraduationCap", color: "#eab308" },
};

const FALLBACK_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f97316",
  "#14b8a6",
  "#3b82f6",
  "#ef4444",
  "#eab308",
  "#06b6d4",
  "#10b981",
];

export const SUGGESTED_CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Bills",
  "Health",
  "Travel",
  "Education",
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function getCategoryMeta(name: string): CategoryMeta {
  const known = KNOWN[name];
  if (known) return { name, ...known };
  return {
    name,
    icon: "Wallet",
    color: FALLBACK_COLORS[hashString(name) % FALLBACK_COLORS.length],
  };
}
