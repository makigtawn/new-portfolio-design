"use client";
import { usePathname } from "next/navigation";
import { SiteAppearance } from "./site-appearance";
import type { Theme } from "@/src/lib/theme/schema";

export function PublicChrome({
  header,
  children,
  theme,
}: {
  header: React.ReactNode;
  children: React.ReactNode;
  theme?: Theme;
}) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return children;
  return (
    <SiteAppearance theme={theme}>
      {header}
      {children}
    </SiteAppearance>
  );
}
