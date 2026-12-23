export const dynamic = "force-dynamic";
import type { Metadata, Viewport } from "next";
import { Lexend } from "next/font/google";
import { PublicChrome } from "@/components/layout/public-chrome";
import { SiteHeader } from "@/components/layout/site-header";
import { getPublishedSiteContent } from "@/src/lib/content/load";
import { getPublicSiteUrl } from "@/src/lib/site-url";
import { themeToCssVariables } from "@/src/lib/theme/tokens";
import "./globals.css";
import "./appearance.css";

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
  display: "swap",
  weight: "variable",
});

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedSiteContent();
  const publicUrl = getPublicSiteUrl();
  return {
    ...(publicUrl ? { metadataBase: publicUrl } : {}),
    ...(publicUrl ? { alternates: { canonical: "/" } } : {}),
    title: {
      default: content.seo.siteTitle,
      template: `%s · ${content.profile.name}`,
    },
    description: content.seo.description,
    applicationName: content.profile.name,
    ...(content.seo.favicon
      ? {
          icons: {
            icon: content.seo.favicon.src,
            shortcut: content.seo.favicon.src,
          },
        }
      : {}),
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: content.seo.siteTitle,
      title: content.seo.siteTitle,
      description: content.seo.description,
      images: [{ url: content.seo.ogImage.src, alt: content.seo.ogImage.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: content.seo.siteTitle,
      description: content.seo.description,
      images: [{ url: content.seo.ogImage.src, alt: content.seo.ogImage.alt }],
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { normalizeTheme } = await import("@/src/lib/theme/schema");
  const theme = normalizeTheme((await getPublishedSiteContent()).theme);
  return {
    colorScheme: theme.mode === "system" ? "light dark" : theme.mode,
    themeColor:
      theme.mode === "system"
        ? ["light", "dark"].map((mode) => ({
            media: `(prefers-color-scheme: ${mode})`,
            color: theme.colors[mode as "light" | "dark"].background,
          }))
        : theme.colors[theme.mode].background,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const content = await getPublishedSiteContent();
  const themeCss = themeToCssVariables(content.theme);
  return (
    <html lang="en" className={lexend.variable}>
      <body>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        <a className="skip-link focus:translate-y-0" href="#main-content">
          Skip to content
        </a>
        <PublicChrome header={<SiteHeader />} theme={content.theme}>
          {children}
        </PublicChrome>
      </body>
    </html>
  );
}
