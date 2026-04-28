import test from "node:test";
import assert from "node:assert/strict";

import {
  defaultHeaderLeft,
  defaultHeaderRight,
  makeDefaultSlide,
} from "../src/config/defaults.js";

test("defaultHeaderLeft formats page numbers with zero padding", () => {
  assert.equal(defaultHeaderLeft(0, 2), "PAGE 01 / 02");
  assert.equal(defaultHeaderLeft(9, 12), "PAGE 10 / 12");
});

test("defaultHeaderRight uses template names in uppercase", () => {
  assert.equal(defaultHeaderRight("quiet"), "QUIET");
  assert.equal(defaultHeaderRight("quote"), "QUOTE");
});

test("makeDefaultSlide creates predictable opening and closing slide content", () => {
  const first = makeDefaultSlide(0, 5);
  const last = makeDefaultSlide(4, 5);

  assert.equal(first.chapter, "Chapter 01");
  assert.equal(first.progress, "01 / 05");
  assert.match(first.title, /quiet page/i);

  assert.equal(last.progress, "05 / 05");
  assert.equal(last.footer, "Closing note / next step");
});
