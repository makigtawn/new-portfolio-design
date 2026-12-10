"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/src/lib/utils";

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable; ignore silently.
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className={cn(
        buttonVariants({ variant: "outline" }),
        "border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink bg-transparent",
      )}
    >
      {copied ? (
        <>
          <Check aria-hidden="true" size={16} />
          Copied
        </>
      ) : (
        <>
          <Copy aria-hidden="true" size={16} />
          Copy email
        </>
      )}
    </button>
  );
}
