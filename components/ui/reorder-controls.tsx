"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type ReorderControlsProps = {
  index: number;
  total: number;
  itemLabel: string;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove?: () => void;
  removeLabel?: string;
  disableRemove?: boolean;
};

/**
 * Standard move-up, move-down, and optional remove buttons for ordered lists.
 */
export function ReorderControls({
  index,
  total,
  itemLabel,
  onMoveUp,
  onMoveDown,
  onRemove,
  removeLabel = "Remove",
  disableRemove = false,
}: ReorderControlsProps) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        aria-label={`Move ${itemLabel} up`}
        disabled={index === 0}
        onClick={onMoveUp}
        className="border-control-line hover:bg-wash inline-flex min-h-9 min-w-9 items-center justify-center rounded border disabled:opacity-40"
      >
        <ArrowUp aria-hidden="true" size={14} />
      </button>
      <button
        type="button"
        aria-label={`Move ${itemLabel} down`}
        disabled={index === total - 1}
        onClick={onMoveDown}
        className="border-control-line hover:bg-wash inline-flex min-h-9 min-w-9 items-center justify-center rounded border disabled:opacity-40"
      >
        <ArrowDown aria-hidden="true" size={14} />
      </button>
      {onRemove ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disableRemove}
          onClick={onRemove}
          className="text-muted hover:text-ink"
        >
          <Trash2 aria-hidden="true" size={14} />
          {removeLabel}
        </Button>
      ) : null}
    </div>
  );
}
