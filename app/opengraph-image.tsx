export const dynamic = "force-dynamic";
import { normalizeTheme } from "@/src/lib/theme/schema";
import { ImageResponse } from "next/og";
import { getPublishedSiteContent } from "@/src/lib/content/load";

export const alt = "Developer portfolio social preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const content = await getPublishedSiteContent({ allowPreview: false });
  const theme = normalizeTheme(content.theme);
  const colors = theme.colors[theme.mode === "dark" ? "dark" : "light"];
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px",
        background: colors.background,
        color: colors.foreground,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          color: colors.muted,
          fontSize: 22,
          letterSpacing: "3px",
          textTransform: "uppercase",
        }}
      >
        {content.profile.role} <span>·</span> {content.profile.location}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
        <div
          style={{
            fontSize: 76,
            lineHeight: 1.05,
            letterSpacing: "-5px",
            maxWidth: "1000px",
          }}
        >
          {content.profile.name}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 21,
          color: colors.muted,
        }}
      >
        <span>{content.seo.siteTitle}</span>
        <span>{content.profile.availability}</span>
      </div>
    </div>,
    size,
  );
}
