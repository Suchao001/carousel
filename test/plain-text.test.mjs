import test from "node:test";
import assert from "node:assert/strict";

import {
  htmlToPlainText,
  textSlidesToClipboardText,
} from "../src/utils/plain-text.js";

test("htmlToPlainText converts breaks and strips tags", () => {
  assert.equal(
    htmlToPlainText("<b>Hello</b><br><i>World</i>"),
    "Hello\nWorld",
  );
});

test("textSlidesToClipboardText serializes only active text pages", () => {
  const textOnly = {
    pages: 1,
    slides: [
      { html: "<b>One</b><br>Two" },
      { html: "Ignored" },
    ],
  };

  assert.equal(textSlidesToClipboardText(textOnly), "— Page 1 —\nOne\nTwo");
});
