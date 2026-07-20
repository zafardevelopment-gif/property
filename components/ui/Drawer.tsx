"use client";

import { type ReactNode } from "react";
import { createPortal } from "react-dom";

export function Drawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {open && (
        <div
          className="fixed inset-0 bg-[rgba(10,15,26,.4)] z-[110]"
          onClick={onClose}
        />
      )}
      <div
        className={`fixed top-0 right-0 bottom-0 w-[440px] max-w-[94vw] bg-white z-[120] shadow-[-18px_0_50px_rgba(16,24,40,.25)] flex flex-col transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {children}
      </div>
    </>,
    document.body
  );
}
