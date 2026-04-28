import test from "node:test";
import assert from "node:assert/strict";

import {
  defaultHeaderLeft,
  defaultHeaderRight,
} from "../src/config/defaults.js";

test("defaultHeaderLeft formats page numbers with zero padding", () => {
  assert.equal(defaultHeaderLeft(0, 2), "PAGE 01 / 02");
  assert.equal(defaultHeaderLeft(9, 12), "PAGE 10 / 12");
});

test("defaultHeaderRight uses template names in uppercase", () => {
  assert.equal(defaultHeaderRight("quiet"), "QUIET");
  assert.equal(defaultHeaderRight("quote"), "QUOTE");
});
