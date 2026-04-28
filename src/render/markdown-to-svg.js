import { FONT_FAMILIES } from "../config/templates.js";
import { escapeXml } from "../utils/escape-xml.js";

const HEADING_SCALE = { h1: 1.9, h2: 1.45, h3: 1.18, p: 1.0 };
const BLOCK_LINE_HEIGHT = { h1: 1.02, h2: 1.08, h3: 1.16 };
const BLOCK_MARGIN_EM = { h1: 0.42, h2: 0.5, h3: 0.56, p: 0.9 };
const ASCENT_RATIO = 0.82;
const MONO_FAMILY = "'IBM Plex Mono', 'IBM Plex Sans Thai', monospace";

function normalize(value) {
  return String(value || "").replace(/\r\n?/g, "\n");
}

function parseHeading(line) {
  const direct = line.match(/^\s{0,3}(#{1,3})\s+(.+)$/);
  if (direct) return { level: direct[1].length, content: direct[2].trim() };
  const wrapped = line.match(/^\[font=([a-z]+)\](\s*#{1,3}\s+[\s\S]*?)\[\/font\]$/i);
  if (!wrapped) return null;
  const inner = wrapped[2].match(/^\s*(#{1,3})\s+([\s\S]+)$/);
  if (!inner) return null;
  return { level: inner[1].length, content: `[font=${wrapped[1]}]${inner[2].trim()}[/font]` };
}

function unwrapCenter(line) {
  const m = line.match(/^\[center\]([\s\S]*?)\[\/center\]$/i);
  return m ? { centered: true, content: m[1].trim() } : { centered: false, content: line };
}

function tokenizeInline(text) {
  const out = [];
  const stack = [];
  let buf = "";

  function flush() {
    if (!buf) return;
    const fontEntry = [...stack].reverse().find((s) => s.kind === "font");
    out.push({
      text: buf,
      bold: stack.some((s) => s.kind === "bold"),
      italic: stack.some((s) => s.kind === "italic"),
      mono: stack.some((s) => s.kind === "mono"),
      font: fontEntry ? fontEntry.value : null,
    });
    buf = "";
  }

  function toggle(kind) {
    flush();
    const idx = stack.map((s) => s.kind).lastIndexOf(kind);
    if (idx >= 0) stack.splice(idx, 1);
    else stack.push({ kind });
  }

  let i = 0;
  while (i < text.length) {
    if (text.startsWith("[font=", i)) {
      const close = text.indexOf("]", i + 6);
      if (close > i) {
        const value = text.slice(i + 6, close);
        if (/^[a-z]+$/i.test(value)) {
          flush();
          stack.push({ kind: "font", value });
          i = close + 1;
          continue;
        }
      }
    }
    if (text.startsWith("[/font]", i)) {
      flush();
      const idx = stack.map((s) => s.kind).lastIndexOf("font");
      if (idx >= 0) stack.splice(idx, 1);
      i += 7;
      continue;
    }
    if (text.startsWith("**", i)) { toggle("bold"); i += 2; continue; }
    if (text.startsWith("__", i)) { toggle("bold"); i += 2; continue; }
    if (text[i] === "*") { toggle("italic"); i++; continue; }
    if (text[i] === "_") { toggle("italic"); i++; continue; }
    if (text[i] === "`") { toggle("mono"); i++; continue; }
    buf += text[i];
    i++;
  }
  flush();
  return out;
}

function parseMarkdownBlocks(markdown) {
  const text = normalize(markdown);
  if (!text.trim()) return [];
  const blocks = [];
  const parts = text.split(/(\n{2,})/);
  for (let p = 0; p < parts.length; p++) {
    if (p % 2 === 0) {
      const block = parts[p].trim();
      if (!block) continue;
      for (const rawLine of block.split("\n")) {
        if (!rawLine.trim()) continue;
        const { centered, content } = unwrapCenter(rawLine);
        const heading = parseHeading(content);
        if (heading) {
          blocks.push({ type: `h${heading.level}`, centered, segments: tokenizeInline(heading.content) });
        } else {
          blocks.push({ type: "p", centered, segments: tokenizeInline(content) });
        }
      }
    } else {
      blocks.push({ type: "gap", count: Math.max(1, parts[p].length - 1) });
    }
  }
  return blocks;
}

let measureCtx = null;
function getMeasureCtx() {
  if (typeof document === "undefined") return null;
  if (!measureCtx) {
    measureCtx = document.createElement("canvas").getContext("2d");
  }
  return measureCtx;
}

function segmentFontFamily(segment, baseFontFamily) {
  if (segment.mono) return MONO_FAMILY;
  if (segment.font && FONT_FAMILIES[segment.font]) return FONT_FAMILIES[segment.font];
  return baseFontFamily;
}

function setMeasurementFont(ctx, segment, blockStyle) {
  const family = segmentFontFamily(segment, blockStyle.fontFamily);
  const weight = segment.bold ? 700 : blockStyle.fontWeight;
  const style = segment.italic ? "italic" : "normal";
  ctx.font = `${style} ${weight} ${blockStyle.fontSize}px ${family}`;
}

function wrapBlockToLines(ctx, segments, maxWidth, blockStyle) {
  const items = [];
  for (const seg of segments) {
    for (const ch of seg.text) items.push({ ch, seg });
  }

  const lines = [];
  let line = [];
  let lineWidth = 0;
  let lastBreakable = -1;

  let cachedSeg = null;
  function widthOf(item) {
    if (!ctx) return blockStyle.fontSize * 0.55;
    if (cachedSeg !== item.seg) {
      setMeasurementFont(ctx, item.seg, blockStyle);
      cachedSeg = item.seg;
    }
    return ctx.measureText(item.ch).width;
  }

  for (const item of items) {
    const w = widthOf(item);
    const isWhitespace = /\s/.test(item.ch);

    if (lineWidth + w > maxWidth && line.length > 0) {
      let cutAt = lastBreakable >= 0 ? lastBreakable : line.length - 1;
      const before = line.slice(0, cutAt + 1);
      let after = line.slice(cutAt + 1);
      while (before.length > 0 && /\s/.test(before[before.length - 1].ch)) before.pop();
      lines.push(before);
      line = after;
      lineWidth = line.reduce((s, c) => s + c.w, 0);
      lastBreakable = -1;
      cachedSeg = null;
    }

    if (isWhitespace && line.length === 0) continue;

    line.push({ ...item, w });
    lineWidth += w;
    if (isWhitespace) lastBreakable = line.length - 1;
  }
  while (line.length > 0 && /\s/.test(line[line.length - 1].ch)) line.pop();
  if (line.length > 0) lines.push(line);

  return lines;
}

function compactLine(line) {
  const groups = [];
  for (const item of line) {
    const last = groups[groups.length - 1];
    if (last && last.seg === item.seg) last.text += item.ch;
    else groups.push({ text: item.ch, seg: item.seg });
  }
  return groups;
}

function renderTextElement(line, blockStyle, x, y, anchor) {
  const groups = compactLine(line);
  const tspans = groups
    .map(({ text, seg }) => {
      const family = segmentFontFamily(seg, blockStyle.fontFamily);
      const attrs = [];
      if (family !== blockStyle.fontFamily) attrs.push(`font-family="${family}"`);
      if (seg.bold && blockStyle.fontWeight < 700) attrs.push(`font-weight="700"`);
      if (seg.italic) attrs.push(`font-style="italic"`);
      return `<tspan${attrs.length ? " " + attrs.join(" ") : ""}>${escapeXml(text)}</tspan>`;
    })
    .join("");

  const baseAttrs = [
    `x="${x}"`,
    `y="${y}"`,
    `font-family="${blockStyle.fontFamily}"`,
    `font-size="${blockStyle.fontSize}"`,
    `font-weight="${blockStyle.fontWeight}"`,
    `fill="${blockStyle.color}"`,
    `text-anchor="${anchor}"`,
  ];
  if (blockStyle.letterSpacing) baseAttrs.push(`letter-spacing="${blockStyle.letterSpacing}"`);

  return `<text ${baseAttrs.join(" ")}>${tspans}</text>`;
}

function blockStyleFor(type, options) {
  if (type === "gap") return null;
  const custom = options.blockSizes && options.blockSizes[type];
  const fontSize = typeof custom === "number" && custom > 0 ? custom : options.fontSize * HEADING_SCALE[type];
  const isHeading = type !== "p";
  return {
    fontFamily: options.fontFamily,
    fontSize,
    fontWeight: isHeading ? 700 : options.fontWeight,
    color: options.color,
    letterSpacing: options.letterSpacing || null,
  };
}

export function renderMarkdownAsSvg(markdown, options) {
  const blocks = parseMarkdownBlocks(markdown);
  if (blocks.length === 0) return "";
  const ctx = getMeasureCtx();
  const align = options.align || "left";

  let cursorY = 0;
  const positioned = [];

  for (const block of blocks) {
    if (block.type === "gap") {
      cursorY += block.count * options.fontSize * 0.9;
      continue;
    }
    const style = blockStyleFor(block.type, options);
    const wrapped = wrapBlockToLines(ctx, block.segments, options.width, style);
    const lhMul = BLOCK_LINE_HEIGHT[block.type] || options.lineHeight;
    const lh = style.fontSize * lhMul;
    const ascent = style.fontSize * ASCENT_RATIO;

    for (const line of wrapped) {
      const baselineY = cursorY + ascent;
      positioned.push({ line, style, baselineY, centered: block.centered });
      cursorY += lh;
    }
    cursorY += style.fontSize * BLOCK_MARGIN_EM[block.type];
  }

  let yShift = 0;
  if (align === "center" && positioned.length > 0) {
    yShift = Math.max(0, (options.height - cursorY) / 2);
  }

  const xLeft = options.x;
  const xCenter = options.x + options.width / 2;
  const xRight = options.x + options.width;

  return positioned
    .map(({ line, style, baselineY, centered }) => {
      let textX;
      let anchor;
      if (centered || align === "center") { textX = xCenter; anchor = "middle"; }
      else if (align === "right") { textX = xRight; anchor = "end"; }
      else { textX = xLeft; anchor = "start"; }
      return renderTextElement(line, style, textX, options.y + yShift + baselineY, anchor);
    })
    .join("\n");
}
