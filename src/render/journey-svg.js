import { ACCENT } from "../config/templates.js";
import { escapeXml } from "../utils/escape-xml.js";

function bodyMarkup(value) {
  const lines = escapeXml(value).split("\n");
  return lines
    .map((line, index) => {
      const dy = index === 0 ? 0 : 46;
      return `<tspan x="124" dy="${dy}">${line}</tspan>`;
    })
    .join("");
}

export function createJourneySvg({ slide, slideIndex, totalSlides, username }) {
  const isLast = slideIndex === totalSlides - 1;

  let titleSize;
  if (slide.title.length <= 32) titleSize = 66;
  else if (slide.title.length <= 54) titleSize = 58;
  else titleSize = 50;

  const swipeOrCta = isLast
    ? `<text x="540" y="1288" text-anchor="middle" fill="${ACCENT}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="22" letter-spacing="5">${escapeXml(username)}</text>`
    : `<text x="956" y="1288" text-anchor="end" fill="${ACCENT}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="18" letter-spacing="4">SWIPE →</text>`;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" role="img" aria-label="${escapeXml(slide.title)}">
      <rect width="1080" height="1350" fill="#F7F7F5" />

      <text x="124" y="132" fill="#9CA0AE" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="20" letter-spacing="4">${escapeXml(slide.chapter.toUpperCase())}</text>
      <text x="956" y="132" text-anchor="end" fill="#9CA0AE" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="20" letter-spacing="4">${escapeXml(slide.progress)}</text>

      <rect x="124" y="556" width="32" height="3" fill="${ACCENT}" />

      <text x="124" y="640" fill="#1A1A2E" font-family="'Cormorant Garamond', 'Noto Serif Thai', serif" font-size="${titleSize}" font-weight="600">
        <tspan x="124" dy="0">${escapeXml(slide.title)}</tspan>
      </text>

      <text x="124" y="800" fill="#3A3D4E" font-family="'Manrope', 'Sarabun', sans-serif" font-size="28">
        ${bodyMarkup(slide.body)}
      </text>

      <text x="124" y="1230" fill="#9CA0AE" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="19" letter-spacing="2">${escapeXml(slide.footer)}</text>
      <text x="956" y="1230" text-anchor="end" fill="#9CA0AE" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="19" letter-spacing="2">${escapeXml(username)}</text>
      ${swipeOrCta}
    </svg>
  `;
}
