/** Persisted keys are stable; CSS and controls derive from this registry. */
export const COLOR_TOKENS = {
  background: "Page background",
  surface: "Cards and alternate sections",
  foreground: "Headings and body text",
  muted: "Secondary text",
  border: "Decorative borders and dividers",
  controlBorder: "Input and button boundaries",
  accent: "Primary button and accent color",
  accentForeground: "Primary button text",
  success: "Success messages",
  warning: "Warning messages",
  danger: "Error messages",
  link: "Link color",
  focus: "Focus ring color",
  secondary: "Secondary button background",
  secondaryForeground: "Secondary button text",
  buttonHover: "Button hover background",
  buttonHoverForeground: "Button hover text",
  headerBackground: "Header background",
  headerForeground: "Header text",
  heroBackground: "Hero background",
  footerBackground: "Footer background",
  footerForeground: "Footer text",
} as const;
export type ColorToken = keyof typeof COLOR_TOKENS;
export const COLOR_KEYS = Object.keys(COLOR_TOKENS) as ColorToken[];
