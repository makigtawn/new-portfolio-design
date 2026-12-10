# Visual CMS coverage — 2026-12-10

## Root causes and implementation

Color generation and public utility names were inconsistent; preview rendering diverged from public rendering; typography/layout configuration lacked controls and consumers; publishing did not enforce contrast; uploaded media depended on deployment storage; saved drafts lacked restore points.

The existing Theme/SiteContent configuration is now the single source of truth. New fields receive backward-compatible defaults. Shared SiteAppearance, PortfolioHome, header/footer and CaseStudyPageContent components render both the real site and authenticated iframe preview. CSS tokens connect saved settings to the existing design. No second theme system was added.

## Complete supported appearance inventory

- **22 colors per independent light/dark palette:** page background, surface, foreground, muted text, decorative borders, control boundaries, primary/accent, primary text, success, warning, error, links, focus, secondary button/background text, button hover/background text, header background/text, hero background, footer background/text.
- **Typography:** heading/body font (Lexend, System Sans, Georgia, Monospace); body size 14–20px; hero size 40–100px; section heading size 28–76px; subheading scale 1.125–1.333; heading weight 400–800; body weight 400–700; body line height 1.4–2; heading line height 1–1.5; heading letter spacing -0.1–0.2em.
- **Layout:** content width 880–1440px; section spacing 32–160px; gutters 12–48px; header height 64–120px; navigation gap 8–40px; card padding 0–40px; one/two desktop project columns; compact/comfortable/spacious density.
- **Header/hero/footer:** static/sticky header; text/logo/both branding; logo width 40–200px; left/center hero and footer alignment; hero image left/right/hidden placement.
- **Components:** card/input corners; decorative border style; none/soft/strong shadows; button radius 0–32px, size 14–20px and weight 400–800.
- **Images:** logo and hero upload/replace/remove; section illustrations; project cover/gallery uploads; alt text and focal points; natural/square/portrait/landscape proportions; image corners and hover effects; hero circle/rounded/square shape and size 80–320px.
- **Appearance:** default light/dark/system mode; none/subtle/expressive motion; smooth scroll; reveal on scroll. Visitor reduced-motion preferences take priority.
- **Structure:** existing homepage sections can be hidden/reordered; editable titles/descriptions, page/surface backgrounds and illustrations; navigation labels/URLs/order/visibility; approach steps and skill groups. Existing profile, socials, projects, services, testimonials and experience editors remain available.

## Coverage checklist

Connected means the control writes validated content, shared rendering consumes it, and the full configuration is saved/published. Browser coverage is representative, not exhaustive testing of every setting combination.

| Component             | Controls/properties                                                               | Preview and public rendering       | Persistence                       | Evidence                                               |
| --------------------- | --------------------------------------------------------------------------------- | ---------------------------------- | --------------------------------- | ------------------------------------------------------ |
| Site shell            | Palettes, typography, width, spacing, density, mode/motion                        | SiteAppearance and appearance.css  | Theme snapshot                    | Browser fonts/width/modes/reload                       |
| Header/mobile nav     | Colors, height/gap/sticky, logo/display/width, navigation                         | SiteHeaderContent/MobileNavigation | Theme/profile/navigation          | Browser logo/height/mobile menu                        |
| Hero                  | Color, heading/CTA, typography/alignment, portrait/alt/focal/shape/size/placement | Hero                               | Theme/hero/profile                | Browser upload/focal/rendered image                    |
| Work/cards            | Surface/border/radius/shadow/padding, columns, project media/content              | SelectedWork/ProjectMedia          | Theme/projects                    | Browser columns/padding/image shape                    |
| Case studies          | Shared typography/layout, cover/gallery/focal/content                             | CaseStudyPageContent               | Theme/projects                    | Browser actual case-study preview                      |
| About                 | Section settings, bio, approach steps                                             | Approach                           | Sections/profile/approachSteps    | Browser visibility; other controls code/schema checked |
| Experience            | Section settings, experience/education content                                    | Experience                         | Sections/experience/education     | Code/schema checked                                    |
| Skills                | Section settings, group title/skills/add/remove/order                             | StackMarquee                       | Sections/skillGroups              | Code/schema checked                                    |
| Testimonials          | Heading/description, quote/author/role/company/consent/visibility                 | ServicesContact                    | Sections/testimonials             | Code/schema checked                                    |
| Services              | Section settings and existing service entries                                     | ServicesContact                    | Sections/services                 | Code/schema checked                                    |
| Contact/footer        | Colors/alignment/type, heading/description/contact/social/nav links               | SiteFooter                         | Theme/sections/profile/navigation | Public lifecycle; individual controls code checked     |
| Buttons/links         | Primary/secondary/hover/focus colors, radius/type                                 | Shared Button/CSS                  | Theme                             | Browser radius/colors; contrast tests                  |
| Inputs/feedback       | Surface/text/borders/corners/semantic colors                                      | Shared control preview sample      | Theme                             | Token/contrast tests; no public contact form exists    |
| Section illustrations | Upload/remove/alt/focal; background/order/visibility                              | PortfolioHome                      | Sections                          | Schema/code checks and upload-byte integration         |
| Saved versions        | Save/discard/restore/publish                                                      | Existing editor/revision APIs      | Transactional database snapshots  | Save/reload/publish/restore workflow                   |

## Preview, persistence and validation

Temporary editor state, saved draft and published snapshot remain distinct. Appearance edits require explicit save; failure and in-flight edits remain recoverable. Discard restores saved state. Reset restores appearance defaults without deleting content/media.

The authenticated same-origin iframe renders the actual homepage or selected project at desktop (1280), tablet (768) and mobile (390) widths. It validates parent messages and content. Invalid values display feedback; preview mode never overwrites saved visitor mode.

PostgreSQL saves validate the complete schema, reject stale saves and record draft revisions. Publishing checks both palettes server-side, commits the published snapshot/revision and invalidates the public layout cache. This requires no rebuild.

The additive migration **prisma/migrations/20261210140000_runtime_media/migration.sql** adds Media.data bytea. Sharp validates and re-encodes uploaded images with file/pixel limits; /uploads/[filename] serves the stored bytes immediately. Existing file-backed uploads remain readable. Deletion protects draft/published/revision references.

Admin authentication remains in the existing proxy. Bounded numbers, whitelisted fonts/enums, image validation and URL schemas prevent unsafe CSS/URL inputs. Normal text requires 4.5:1 and important control boundaries 3:1 against relevant backgrounds. Decorative dividers and disabled states are exempt. Shared text tokens require 4.5:1 even when used in large headings.

## Unsupported features and activation limits

- Arbitrary CSS/JavaScript, uploaded fonts, new freeform page templates and editable breakpoints are intentionally unsupported to preserve validation and responsive design.
- Section images are illustrations, not text-over-photo backgrounds; solid-color contrast validation cannot guarantee arbitrary photo contrast.
- The portfolio has no public input form; shared preview controls exercise those tokens without adding a new form feature.
- System font fallbacks vary across platforms. Hosted deployment, non-Chromium browsers and exhaustive combinations remain unverified.
- PostgreSQL is now the active local source. All six current projects were imported, and the previous draft/published content was archived. GitHub runtime storage has been removed. See [database runtime report](database-runtime.md) for current verification.

## Files created or modified

- Contract: src/lib/theme/{colors,schema,settings,tokens,contrast}.ts; src/lib/content/{schema,sections}.ts.
- Admin: components/admin/{theme-panel,appearance-fields,appearance-settings,appearance-media,appearance-preview,appearance-preview-page,site-structure-fields,image-focal-fields,approach-fields,structure-panel,revision-list,image-field,editor}.tsx; hooks/use-admin-editor.ts; projects/{project-form,project-gallery-fields}.tsx.
- Public: app/appearance.css, app/globals.css, app/layout.tsx, app/page.tsx, app/work/[slug]/page.tsx; components/layout/{site-appearance,public-chrome,site-header,site-header-content,mobile-navigation,site-footer,smooth-scroll,not-found-content}.tsx; components/home/{portfolio-home,hero,selected-work,project-media,approach,experience,stack-marquee,services-contact}.tsx; components/work/case-study-page-content.tsx; components/ui/button.tsx.
- Runtime: app/admin/appearance-preview/page.tsx; app/uploads/[filename]/route.ts; next.config.ts; src/lib/content/database.ts; src/lib/media/upload.ts; app/api/admin/media/route.ts; existing content/publish handlers; prisma/schema.prisma and migration.
- Tests: tests/{appearance,theme,theme-persistence}.test.ts; tests/e2e/theme-customization.spec.ts.

## Verification

Use only isolated local theme_test for integration/browser fixture writes. Tests guard against other database names and remote hosts.

- 53 Vitest tests passed, including six actual PostgreSQL/API/media tests.
- TypeScript, ESLint and git diff whitespace checks passed.
- Production Webpack build passed. Default Turbopack build failed with worker bind EPERM even after an escalated retry; do not treat it as passing.
- Existing missing metadataBase/public-site-URL warning remains.
- Chromium: all 32 existing regression tests passed on a clean production build. The three database-specific tests are intentionally skipped in that GitHub-storage run and run separately with PostgreSQL.
- PostgreSQL Chromium: all three visual CMS workflows passed, including immediate preview, uploads, responsive viewports, save/reload/discard, independent palettes, server contrast rejection, failure recovery and publication without rebuilding.
- An earlier regression run reused the database suite's persisted Next.js page cache and failed three fixture assertions (extra nav link, hidden section and uploaded logo). A clean build resolved all three without weakening assertions. Database cleanup now asserts successful restoration and requests the restored public page before shutdown. Use fresh builds when switching storage environments.
- Targeted Prettier and whitespace checks passed. This report distinguishes representative browser coverage from code/schema checks; it does not claim exhaustive testing of every control combination.
