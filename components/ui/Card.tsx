import type { ReactNode, HTMLAttributes } from "react";

export function Card({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={`bg-card border border-line rounded-[14px] shadow-[0_2px_10px_rgba(16,24,40,.04)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
