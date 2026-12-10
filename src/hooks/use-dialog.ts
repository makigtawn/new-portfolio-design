"use client";

import { useEffect, useRef } from "react";

type UseDialogOptions = {
  open: boolean;
  onClose: () => void;
  preventDefaultCancel?: boolean;
};

/**
 * Synchronizes a native `<dialog>` element with a controlled `open` state,
 * including `close`/`cancel` listeners and a pointer fallback when `closedby="any"`
 * is not supported by the browser.
 */
export function useDialog({
  open,
  onClose,
  preventDefaultCancel = false,
}: UseDialogOptions) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    const handleCancel = (event: Event) => {
      if (!preventDefaultCancel) return;
      event.preventDefault();
      onClose();
    };

    let pressedOutside = false;
    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    const onPointerDown = (event: PointerEvent) => {
      if ("closedBy" in HTMLDialogElement.prototype) return;
      pressedOutside = isOutside(event);
    };

    const onPointerUp = (event: PointerEvent) => {
      if ("closedBy" in HTMLDialogElement.prototype) return;
      if (pressedOutside && isOutside(event)) {
        onClose();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose, preventDefaultCancel]);

  return dialogRef;
}
