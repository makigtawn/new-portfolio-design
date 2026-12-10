"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { restoreAdminRevision } from "@/src/services/admin-api";

type Revision = {
  id: string;
  note: string | null;
  actorId: string;
  createdAt: string;
};

export function RevisionList({ revisions }: { revisions: Revision[] }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function revert(id: string) {
    if (!window.confirm("Restore this revision to the draft?")) return;
    const result = await restoreAdminRevision(id);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="bg-paper text-ink min-h-svh px-5 py-10 md:px-10">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Portfolio Admin / History</p>
        <h1 className="mt-3 text-4xl tracking-[-0.05em]">Revisions</h1>

        {error ? (
          <p
            role="alert"
            className="border-accent mt-6 rounded border p-3 text-sm"
          >
            {error}
          </p>
        ) : null}
        {revisions.length === 0 ? (
          <p className="border-line text-muted mt-10 rounded-lg border p-6 text-sm">
            No saved revisions yet.
          </p>
        ) : (
          <ol className="mt-10 space-y-3">
            {revisions.map((revision) => (
              <li
                key={revision.id}
                className="border-line flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4"
              >
                <div>
                  <p className="text-sm font-medium">
                    {new Date(revision.createdAt).toLocaleString()}
                  </p>
                  <p className="text-muted mt-1 text-xs">
                    Saved by {revision.actorId}
                    {revision.note ? ` · ${revision.note}` : ""}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void revert(revision.id)}
                >
                  Restore to draft
                </Button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </main>
  );
}
