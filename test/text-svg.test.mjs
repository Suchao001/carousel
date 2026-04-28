import test from "node:test";
import assert from "node:assert/strict";

import { TEMPLATES } from "../src/config/templates.js";
import { autoFitFontSize, createTextSvg } from "../src/render/text-svg.js";
import { markdownToInlineXhtml } from "../src/utils/markdown.js";

test("autoFitFontSize keeps base size for short content", () => {
  assert.equal(autoFitFontSize(TEMPLATES.quiet, "short note"), TEMPLATES.quiet.fontSize);
});

test("autoFitFontSize scales down medium and long content deterministically", () => {
  const medium = "a".repeat(100);
  const long = "a".repeat(300);
  const veryLong = "a".repeat(500);

  assert.equal(autoFitFontSize(TEMPLATES.quiet, medium), Math.round(TEMPLATES.quiet.fontSize * 0.88));
  assert.equal(autoFitFontSize(TEMPLATES.quiet, long), Math.round(TEMPLATES.quiet.fontSize * 0.62));
  assert.equal(autoFitFontSize(TEMPLATES.quiet, veryLong), Math.round(TEMPLATES.quiet.fontSize * 0.52));
});

test("autoFitFontSize ignores markdown and legacy markup when measuring content length", () => {
  const html = "<b>" + "a".repeat(80) + "</b><br/><i>" + "b".repeat(20) + "</i>";
  assert.equal(autoFitFontSize(TEMPLATES.quiet, html), Math.round(TEMPLATES.quiet.fontSize * 0.88));
});

test("markdown headings render without showing # markers", () => {
  const rendered = markdownToInlineXhtml("# Title\nBody line");
  assert.match(rendered, />Title</);
  assert.match(rendered, />Body line</);
  assert.doesNotMatch(rendered, /># Title</);
});

test("markdown headings still render when font wrapper comes before heading markers", () => {
  const rendered = markdownToInlineXhtml("[font=mono]### Title[/font]");
  assert.match(rendered, /font-size: 1.18em; line-height: 1.16; font-weight: 700/);
  assert.doesNotMatch(rendered, />### Title</);
  assert.match(rendered, />Title</);
});

test("center wrapper can align selected text without changing all content", () => {
  const rendered = markdownToInlineXhtml("left\n[center]### Centered[/center]\nright");
  assert.match(rendered, /text-align: center;/);
  assert.match(rendered, />Centered</);
});

test("markdown block sizes can override h1 and paragraph size", () => {
  const rendered = markdownToInlineXhtml("# Title\nBody line", {
    baseFontSize: 100,
    blockSizes: { h1: 150, p: 80 },
  });
  assert.match(rendered, /font-size: 1.5em; line-height: 1.02; font-weight: 700/);
  assert.match(rendered, /margin: 0 0 0.9em 0; font-size: 0.8em;/);
});

test("markdown blank lines render as vertical spacing", () => {
  const rendered = markdownToInlineXhtml("line one\n\nline two");
  assert.match(rendered, /height: 0.9em;/);
});

test("markdown font tags render only the wrapped selection with Thai-safe fallback", () => {
  const rendered = markdownToInlineXhtml("start [font=sans]ภาษาไทย[/font] end");
  assert.match(rendered, /start <span style="font-family: 'Sarabun', 'Manrope', 'IBM Plex Sans Thai', sans-serif; display: inline-block; line-height: 1.35; padding-top: 0.14em; padding-bottom: 0.08em;">ภาษาไทย<\/span> end/);
});

test("createTextSvg lets only the first block rise into the top inset", () => {
  const svg = createTextSvg({
    slide: { html: "# Tall heading", headerLeft: "", headerRight: "", fontSize: 120 },
    pageIndex: 0,
    templateKey: "statement",
    totalPages: 1,
    username: "@demo",
  });

  assert.match(svg, /padding-top:\s*26px;/);
  assert.match(svg, /foreignObject x="124" y="220" width="832" height="910"/);
  assert.match(svg, /transform: translateY\(-26px\);/);
  assert.match(svg, /margin-bottom: -26px;/);
});

test("createTextSvg exportSafe renders without foreignObject", () => {
  const svg = createTextSvg({
    slide: { html: "# Tall heading", headerLeft: "", headerRight: "", fontSize: 120 },
    pageIndex: 0,
    templateKey: "statement",
    totalPages: 1,
    username: "@demo",
    exportSafe: true,
  });

  assert.doesNotMatch(svg, /foreignObject/);
  assert.match(svg, /<text x="124"/);
});
