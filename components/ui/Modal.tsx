"use client";

import { type ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";

export function Modal({
  open,
  onClose,
  children,
  small = false,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  small?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 bg-[rgba(10,15,26,.66)] z-[100] flex items-start justify-center p-4 sm:p-6 overflow-y-auto backdrop-blur-[3px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-white rounded-[18px] w-full overflow-hidden shadow-[0_14px_40px_rgba(16,24,40,.16)] my-auto ${
          small ? "max-w-[660px]" : "max-w-[960px]"
        }`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
