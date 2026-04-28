import test from "node:test";
import assert from "node:assert/strict";

import { TEMPLATES } from "../src/config/templates.js";
import { createPersistence } from "../src/services/persistence.js";

function makeState() {
  return {
    mode: "text",
    username: "@demo",
    theme: "demo-theme",
    textOnly: {
      template: "quiet",
      pages: 1,
      activePage: 0,
      slides: [
        { html: "one", headerLeft: "", headerRight: "", fontSize: null, blockSizes: { h1: null, h2: null, h3: null, p: null } },
      ],
    },
  };
}

test("serializeState returns the current persisted shape", () => {
  const state = makeState();
  const persistence = createPersistence({
    state,
    templates: TEMPLATES,
  });

  assert.deepEqual(persistence.serializeState(), state);
});

test("loadState hydrates state and normalizes legacy text slides to markdown", async () => {
  const state = makeState();
  const savedPayload = {
    mode: "text",
    username: "@saved",
    theme: "saved-theme",
    textOnly: {
      template: "quote",
      pages: 3,
      activePage: 2,
      slides: [
        { html: "<b>unsafe</b>", headerLeft: "L1", headerRight: "R1", fontSize: 42, blockSizes: { h1: 90, h2: null, h3: null, p: 48 } },
        { html: "<i>second</i>", headerLeft: "L2", headerRight: "R2", fontSize: null, blockSizes: { h1: null, h2: 72, h3: null, p: null } },
        { html: "third", headerLeft: "L3", headerRight: "R3", fontSize: 51, blockSizes: { h1: null, h2: null, h3: 66, p: null } },
      ],
    },
  };

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    json: async () => savedPayload,
  });

  const persistence = createPersistence({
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
  assert.equal(state.textOnly.template, "quote");
  assert.equal(state.textOnly.pages, 3);
  assert.equal(state.textOnly.activePage, 2);
  assert.equal(state.textOnly.slides[0].html, "**unsafe**");
  assert.equal(state.textOnly.slides[1].html, "*second*");
  assert.equal(state.textOnly.slides[2].html, "third");
  assert.deepEqual(state.textOnly.slides[0].blockSizes, { h1: 90, h2: null, h3: null, p: 48 });
  assert.deepEqual(state.textOnly.slides[1].blockSizes, { h1: null, h2: 72, h3: null, p: null });
  assert.deepEqual(state.textOnly.slides[2].blockSizes, { h1: null, h2: null, h3: 66, p: null });
  assert.equal(state.textOnly.slides[0].headerLeft, "L1");
  assert.equal(state.textOnly.slides[1].headerRight, "R2");
  assert.equal(state.textOnly.slides[2].fontSize, 51);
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
