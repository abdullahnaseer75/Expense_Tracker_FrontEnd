import {
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Clapperboard,
  ReceiptText,
  HeartPulse,
  Plane,
  GraduationCap,
  Wallet,
  TrendingUp,
  TrendingDown,
  CreditCard,
  ArrowRightLeft,
  type LucideIcon,
} from "lucide-react";

const registry: Record<string, LucideIcon> = {
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Clapperboard,
  ReceiptText,
  HeartPulse,
  Plane,
  GraduationCap,
  Wallet,
  TrendingUp,
  TrendingDown,
  CreditCard,
  ArrowRightLeft,
};

export function Icon({
  name,
  className,
  strokeWidth = 2,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Cmp = registry[name] ?? Wallet;
  return <Cmp className={className} strokeWidth={strokeWidth} />;
}
