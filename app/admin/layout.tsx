import type { Metadata } from "next";
import { themeToCssVariables } from "@/src/lib/theme/tokens";

export const metadata: Metadata = {
  title: {
    default: "Portfolio Admin",
    template: "%s · Portfolio Admin",
  },
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div id="admin-theme" className="theme-scope">
      <style>{themeToCssVariables(undefined, "light", "#admin-theme")}</style>
      {children}
    </div>
  );
}
