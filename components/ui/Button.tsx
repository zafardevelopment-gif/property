import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";

const VARIANTS = {
  gold: "bg-gold text-navy hover:bg-gold-dark",
  navy: "bg-navy text-white hover:bg-navy-2",
  line: "bg-white border border-line text-ink hover:border-navy",
  green: "bg-[#25D366] text-white hover:bg-[#1eb956]",
  red: "bg-red-bg text-red hover:opacity-90",
  ghost: "bg-transparent text-ink hover:bg-black/5",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

const base =
  "inline-flex items-center justify-center gap-2 font-semibold rounded-[10px] px-[18px] py-[11px] text-sm transition whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

export function Button({ variant = "line", className = "", children, ...props }: ButtonProps) {
  return (
    <button className={`${base} ${VARIANTS[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

export function LinkButton({ variant = "line", className = "", children, ...props }: LinkButtonProps) {
  return (
    <a className={`${base} ${VARIANTS[variant]} ${className}`} {...props}>
      {children}
    </a>
  );
}
