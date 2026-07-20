import type { ReactNode } from "react";

const VARIANTS = {
  fair: "bg-green-bg text-green",
  above: "bg-red-bg text-red",
  gold: "bg-gold-soft text-[#8a6a1e]",
  navy: "bg-[#E8ECF5] text-navy",
} as const;

export type PillVariant = keyof typeof VARIANTS;

export function Pill({
  variant = "navy",
  children,
  className = "",
}: {
  variant?: PillVariant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 font-mono-brand text-[11px] font-bold px-[10px] py-[4px] rounded-full ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
