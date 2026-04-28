import { FONT_FAMILIES } from "../config/templates.js";
import { escapeXml } from "./escape-xml.js";

function normalizeLineBreaks(value) {
  return String(value || "").replace(/\r\n?/g, "\n");
}

export function htmlToMarkdown(html) {
  return normalizeLineBreaks(html)
    .replace(/<(strong|b)>(.*?)<\/\1>/gis, (_, __, text) => `**${text}**`)
    .replace(/<(em|i)>(.*?)<\/\1>/gis, (_, __, text) => `*${text}*`)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(div|p)[^>]*>/gi, "\n")
    .replace(/<span[^>]*>/gi, "")
    .replace(/<\/span>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function normalizeMarkdown(value) {
  const normalized = normalizeLineBreaks(value);
  if (/<[a-z][\s\S]*>/i.test(normalized)) {
    return htmlToMarkdown(normalized);
  }
  return normalized;
}

export function markdownToPlainText(markdown) {
  return normalizeMarkdown(markdown)
    .replace(/\[center\]([\s\S]*?)\[\/center\]/g, "$1")
    .replace(/\[font=[^\]]+\]([\s\S]*?)\[\/font\]/g, "$1")
    .replace(/^\s{0,3}#{1,3}\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/_(.*?)_/g, "$1")
    .replace(/`(.*?)`/g, "$1")
    .trim();
}

function renderInline(markdown) {
  return escapeXml(markdown)
    .replace(/\[font=([a-z]+)\]([\s\S]*?)\[\/font\]/gi, (_, key, content) => {
      const fontFamily = FONT_FAMILIES[key];
      if (!fontFamily) return content;
      return `<span style="font-family: ${fontFamily}; display: inline-block; line-height: 1.35; padding-top: 0.14em; padding-bottom: 0.08em;">${content}</span>`;
    })
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>")
    .replace(/_(.+?)_/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<span style=\"font-family: 'IBM Plex Mono', 'IBM Plex Sans Thai', monospace\">$1</span>");
}

function resolveBlockFontSize(type, options, fallbackEm) {
  const customSize = options.blockSizes?.[type];
  if (!(typeof customSize === "number" && customSize > 0 && typeof options.baseFontSize === "number" && options.baseFontSize > 0)) {
    return `${fallbackEm}em`;
  }
  return `${customSize / options.baseFontSize}em`;
}

function parseHeadingLine(line) {
  const directHeading = line.match(/^\s{0,3}(#{1,3})\s+(.+)$/);
  if (directHeading) {
    return { level: directHeading[1].length, content: directHeading[2].trim() };
  }

  const wrappedHeading = line.match(/^\[font=([a-z]+)\](\s*#{1,3}\s+[\s\S]*?)\[\/font\]$/i);
  if (!wrappedHeading) return null;

  const innerHeading = wrappedHeading[2].match(/^\s*(#{1,3})\s+([\s\S]+)$/);
  if (!innerHeading) return null;

  return {
    level: innerHeading[1].length,
    content: `[font=${wrappedHeading[1]}]${innerHeading[2].trim()}[/font]`,
  };
}

function unwrapCenter(line) {
  const centered = line.match(/^\[center\]([\s\S]*?)\[\/center\]$/i);
  if (!centered) return { centered: false, content: line };
  return { centered: true, content: centered[1].trim() };
}

function renderBlock(block, options) {
  const headingStyles = {
    1: `font-size: ${resolveBlockFontSize("h1", options, 1.9)}; line-height: 1.02; font-weight: 700; margin: 0 0 0.42em 0;`,
    2: `font-size: ${resolveBlockFontSize("h2", options, 1.45)}; line-height: 1.08; font-weight: 700; margin: 0 0 0.5em 0;`,
    3: `font-size: ${resolveBlockFontSize("h3", options, 1.18)}; line-height: 1.16; font-weight: 700; margin: 0 0 0.56em 0;`,
  };

  return block
    .split("\n")
    .map((line) => {
      const centered = unwrapCenter(line);
      const heading = parseHeadingLine(centered.content);
      if (heading) {
        const content = renderInline(heading.content);
        const alignment = centered.centered ? " text-align: center;" : "";
        return `<div style="${headingStyles[heading.level]}${alignment}">${content}</div>`;
      }

      if (!centered.content.trim()) return "";
      const alignment = centered.centered ? " text-align: center;" : "";
      return `<div style="margin: 0 0 0.9em 0; font-size: ${resolveBlockFontSize("p", options, 1)};${alignment}">${renderInline(centered.content)}</div>`;
    })
    .join("");
}

export function markdownToInlineXhtml(markdown, options = {}) {
  const normalized = normalizeMarkdown(markdown);
  if (!normalized) return "";

  return normalized
    .split(/(\n{2,})/)
    .map((part, index) => {
      if (index % 2 === 0) {
        const block = part.trim();
        return block ? renderBlock(block, options) : "";
      }

      const blankLines = Math.max(1, part.length - 1);
      return `<div style="height: ${blankLines * 0.9}em;"></div>`;
    })
    .join("");
}
