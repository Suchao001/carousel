import test from "node:test";
import assert from "node:assert/strict";

import { TEMPLATES } from "../src/config/templates.js";
import { createPersistence } from "../src/services/persistence.js";

function makeState() {
  return {
    mode: "journey",
    username: "@demo",
    theme: "demo-theme",
    slides: [{ title: "slide 1" }],
    activeSlide: 0,
    textOnly: {
      template: "quiet",
      pages: 1,
      activePage: 0,
      slides: [
        { html: "one", headerLeft: "", headerRight: "", fontSize: null },
        { html: "", headerLeft: "", headerRight: "", fontSize: null },
      ],
    },
  };
}

test("serializeState returns the current persisted shape", () => {
  const state = makeState();
  const persistence = createPersistence({
    sanitizeHtml: (value) => value,
    state,
    templates: TEMPLATES,
  });

  assert.deepEqual(persistence.serializeState(), state);
});

test("loadState hydrates state and sanitizes text slides", async () => {
  const state = makeState();
  const savedPayload = {
    mode: "text",
    username: "@saved",
    theme: "saved-theme",
    slides: [{ title: "saved slide" }, { title: "saved slide 2" }],
    activeSlide: 1,
    textOnly: {
      template: "quote",
      pages: 2,
      activePage: 1,
      slides: [
        { html: "<b>unsafe</b>", headerLeft: "L1", headerRight: "R1", fontSize: 42 },
        { html: "<i>second</i>", headerLeft: "L2", headerRight: "R2", fontSize: null },
      ],
    },
  };

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    json: async () => savedPayload,
  });

  const persistence = createPersistence({
    sanitizeHtml: (value) => `sanitized:${value}`,
    state,
    templates: TEMPLATES,
  });

  try {
    await persistence.loadState();
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.equal(state.mode, "text");
  assert.equal(state.username, "@saved");
  assert.equal(state.theme, "saved-theme");
  assert.equal(state.activeSlide, 1);
  assert.equal(state.textOnly.template, "quote");
  assert.equal(state.textOnly.pages, 2);
  assert.equal(state.textOnly.activePage, 1);
  assert.equal(state.textOnly.slides[0].html, "sanitized:<b>unsafe</b>");
  assert.equal(state.textOnly.slides[1].html, "sanitized:<i>second</i>");
  assert.equal(state.textOnly.slides[0].headerLeft, "L1");
  assert.equal(state.textOnly.slides[1].headerRight, "R2");
});

test("saveState posts serialized data", async () => {
  const state = makeState();
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return {};
  };

  const persistence = createPersistence({
    delay: 0,
    sanitizeHtml: (value) => value,
    state,
    templates: TEMPLATES,
  });

  try {
    persistence.saveState();
    await new Promise((resolve) => setTimeout(resolve, 10));
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/state");
  assert.equal(calls[0].options.method, "POST");
  assert.deepEqual(JSON.parse(calls[0].options.body), state);
});
