"use client";

import { useRef, type ReactNode } from "react";
import { useDialogFocus } from "@/lib/use-dialog-focus";

export default function SideDialog({ open, onClose, labelledBy, className, children }: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useDialogFocus(open, dialog);
  if (!open) return null;

  return (
    <dialog
      ref={dialog}
      aria-labelledby={labelledBy}
      className={`site-dialog animate-panel-in ${className ?? ""}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.currentTarget !== event.target) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
