import type { Metadata } from "next";
import { AdminEditor } from "@/components/admin/editor";
import {
  getDraftSiteContent,
  getPublishedSiteContent,
} from "@/src/lib/content/load";

export const metadata: Metadata = {
  title: "Content editor",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  return (
    <AdminEditor
      initialContent={await getDraftSiteContent()}
      initialPublishedContent={await getPublishedSiteContent({
        allowPreview: false,
      })}
    />
  );
}
