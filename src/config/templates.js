export const ACCENT = "#FF6F3C";

export const TEMPLATES = {
  quiet: {
    name: "Quiet",
    bg: "#F7F7F5",
    fg: "#1A1A2E",
    muted: "#9CA0AE",
    accent: ACCENT,
    fontFamily: "'Noto Serif Thai', 'Cormorant Garamond', serif",
    fontSize: 60,
    lineHeight: 1.32,
    fontWeight: 500,
    align: "left",
    padding: { x: 124, y: 220 },
    accentBar: true,
    showQuoteMark: false,
    border: false,
  },
  quote: {
    name: "Quote",
    bg: "#1A1A2E",
    fg: "#F4ECDD",
    muted: "rgba(244, 236, 221, 0.55)",
    accent: ACCENT,
    fontFamily: "'Noto Serif Thai', 'Cormorant Garamond', serif",
    fontSize: 64,
    lineHeight: 1.28,
    fontWeight: 500,
    align: "center",
    padding: { x: 140, y: 280 },
    accentBar: false,
    showQuoteMark: true,
    border: false,
  },
};

export const FONT_FAMILIES = {
  serif: "'Noto Serif Thai', 'Cormorant Garamond', serif",
  sans: "'Sarabun', 'Manrope', 'IBM Plex Sans Thai', sans-serif",
  mono: "'IBM Plex Sans Thai', 'IBM Plex Mono', monospace",
  display: "'Mitr', 'Manrope', 'IBM Plex Sans Thai', sans-serif",
  modern: "'Bai Jamjuree', 'IBM Plex Sans Thai', 'Sarabun', sans-serif",
};
