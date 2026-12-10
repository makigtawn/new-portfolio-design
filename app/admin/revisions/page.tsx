import type { Metadata } from "next";
import { listRevisions } from "@/src/lib/content/database";
import { RevisionList } from "@/components/admin/revision-list";

export const metadata: Metadata = {
  title: "Revisions",
  robots: { index: false, follow: false },
};

export default async function RevisionsPage() {
  const revisions = await listRevisions();
  return (
    <RevisionList
      revisions={revisions.map((revision) => ({
        ...revision,
        createdAt: revision.createdAt.toISOString(),
      }))}
    />
  );
}
