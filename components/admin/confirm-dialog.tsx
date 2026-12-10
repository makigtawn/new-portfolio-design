"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { useDialog } from "@/src/hooks/use-dialog";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useDialog({
    open,
    onClose: onCancel,
    preventDefaultCancel: true,
  });
  const titleId = useId();

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      className="border-line bg-paper text-ink m-auto w-[min(calc(100%-2rem),26rem)] rounded-lg border p-6 shadow-xl"
    >
      <h2 id={titleId} className="text-lg font-medium tracking-tight">
        {title}
      </h2>

      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          autoFocus={destructive}
          onClick={onCancel}
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant="default"
          autoFocus={!destructive}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
