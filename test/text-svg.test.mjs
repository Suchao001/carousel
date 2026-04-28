import test from "node:test";
import assert from "node:assert/strict";

import { TEMPLATES } from "../src/config/templates.js";
import { autoFitFontSize } from "../src/render/text-svg.js";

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

test("autoFitFontSize ignores markup when measuring content length", () => {
  const html = "<b>" + "a".repeat(80) + "</b><br/><i>" + "b".repeat(20) + "</i>";
  assert.equal(autoFitFontSize(TEMPLATES.quiet, html), Math.round(TEMPLATES.quiet.fontSize * 0.88));
});
