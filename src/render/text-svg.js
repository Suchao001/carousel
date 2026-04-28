import { TEMPLATES } from "../config/templates.js";
import { defaultHeaderLeft, defaultHeaderRight } from "../config/defaults.js";
import { escapeXml } from "../utils/escape-xml.js";
import { markdownToInlineXhtml, markdownToPlainText } from "../utils/markdown.js";
import { renderMarkdownAsSvg } from "./markdown-to-svg.js";

export function autoFitFontSize(template, html) {
  const plain = markdownToPlainText(html).replace(/\s+/g, " ").trim();
  const len = plain.length;
  const base = template.fontSize;
  if (len <= 60) return base;
  if (len <= 140) return Math.round(base * 0.88);
  if (len <= 240) return Math.round(base * 0.74);
  if (len <= 360) return Math.round(base * 0.62);
  return Math.round(base * 0.52);
}

function effectiveFontSize(slide, template) {
  if (typeof slide.fontSize === "number" && slide.fontSize > 0) return slide.fontSize;
  return autoFitFontSize(template, slide.html);
}

function allowFirstBlockOverflow(html, offset) {
  if (!html || offset <= 0) return html;
  return html.replace(
    /^\s*(<div\b[\s\S]*?<\/div>)/,
    `<div style="transform: translateY(-${offset}px); transform-origin: top left; margin-bottom: -${offset}px;">$1</div>`,
  );
}

export function createTextSvg({ slide, pageIndex, templateKey, totalPages, username, exportSafe = false }) {
  const template = TEMPLATES[templateKey] || TEMPLATES.quiet;
  const fontSize = effectiveFontSize(slide, template);
  const contentInsetTop = Math.max(18, Math.round(fontSize * 0.22));

  const padX = template.padding.x;
  const padY = template.padding.y;
  const innerWidth = 1080 - padX * 2;
  const innerHeight = 1350 - padY - 220;

  const accentBar = template.accentBar
    ? `<rect x="${padX}" y="${padY - 60}" width="48" height="3" fill="${template.accent}" />`
    : "";

  const quoteMark = template.showQuoteMark
    ? `<text x="540" y="${padY - 40}" text-anchor="middle" fill="${template.accent}" font-family="'Cormorant Garamond', 'Noto Serif Thai', serif" font-size="180" font-weight="600">&#8220;</text>`
    : "";

  const border = template.border
    ? `<rect x="80" y="80" width="920" height="1190" fill="none" stroke="${template.muted}" stroke-width="1" opacity="0.5" />`
    : "";

  const leftLabel = slide.headerLeft && slide.headerLeft.length > 0
    ? slide.headerLeft
    : defaultHeaderLeft(pageIndex, totalPages);
  const rightLabel = slide.headerRight && slide.headerRight.length > 0
    ? slide.headerRight
    : defaultHeaderRight(templateKey);

  const safeUsername = escapeXml(username || "");
  const swipe =
    pageIndex < totalPages - 1
      ? `<text x="${1080 - padX}" y="1288" text-anchor="end" fill="${template.accent}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="18" letter-spacing="4">SWIPE →</text>`
      : `<text x="540" y="1288" text-anchor="middle" fill="${template.accent}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="22" letter-spacing="5">${safeUsername}</text>`;

  const letterSpacing = template.letterSpacing ? `letter-spacing: ${template.letterSpacing};` : "";

  const inlineHtml = allowFirstBlockOverflow(
    markdownToInlineXhtml(slide.html || "", { baseFontSize: fontSize, blockSizes: slide.blockSizes || {} }),
    contentInsetTop,
  );

  const exportTextMarkup = renderMarkdownAsSvg(slide.html || "", {
    x: padX,
    y: padY + contentInsetTop,
    width: innerWidth,
    height: innerHeight - contentInsetTop,
    align: template.align,
    fontFamily: template.fontFamily,
    fontSize,
    lineHeight: template.lineHeight,
    fontWeight: template.fontWeight,
    color: template.fg,
    letterSpacing: template.letterSpacing || null,
    blockSizes: slide.blockSizes || {},
  });

  const contentDiv = `
    <div xmlns="http://www.w3.org/1999/xhtml" style="
      width: ${innerWidth}px;
      height: ${innerHeight}px;
      display: flex;
      flex-direction: column;
      justify-content: ${template.align === "center" ? "center" : "flex-start"};
      align-items: ${template.align === "center" ? "center" : "flex-start"};
      text-align: ${template.align};
      font-family: ${template.fontFamily};
      font-weight: ${template.fontWeight};
      font-size: ${fontSize}px;
      line-height: ${template.lineHeight};
      color: ${template.fg};
      ${letterSpacing}
      box-sizing: border-box;
      padding-top: ${contentInsetTop}px;
      overflow: hidden;
      word-wrap: break-word;
    ">${inlineHtml || '<span style="opacity:0.35">Empty page</span>'}</div>
  `;

  const contentMarkup = exportSafe
    ? exportTextMarkup || `<text x="${padX}" y="${padY + contentInsetTop + fontSize}" fill="${template.fg}" font-family="${template.fontFamily}" font-size="${fontSize}" opacity="0.35">Empty page</text>`
    : `<foreignObject x="${padX}" y="${padY}" width="${innerWidth}" height="${innerHeight}">
        ${contentDiv}
      </foreignObject>`;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" role="img">
      <rect width="1080" height="1350" fill="${template.bg}" />
      ${border}

      <text x="${padX}" y="132" fill="${template.muted}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="20" letter-spacing="4">${escapeXml(leftLabel)}</text>
      <text x="${1080 - padX}" y="132" text-anchor="end" fill="${template.muted}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="20" letter-spacing="4">${escapeXml(rightLabel)}</text>

      ${accentBar}
      ${quoteMark}

      ${contentMarkup}

      <text x="${padX}" y="1230" fill="${template.muted}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="19" letter-spacing="2">${safeUsername}</text>
      ${swipe}
    </svg>
  `;
}
