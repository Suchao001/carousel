import { normalizeMarkdown } from "../utils/markdown.js";

function normalizeBlockSizes(value) {
  return {
    h1: typeof value?.h1 === "number" ? value.h1 : null,
    h2: typeof value?.h2 === "number" ? value.h2 : null,
    h3: typeof value?.h3 === "number" ? value.h3 : null,
    p: typeof value?.p === "number" ? value.p : null,
  };
}

function normalizeTextPageCount(value) {
  if (!Number.isFinite(value)) return 1;
  return Math.max(1, Math.min(20, value));
}

function makeEmptyTextSlide() {
  return {
    html: "",
    headerLeft: "",
    headerRight: "",
    fontSize: null,
    blockSizes: normalizeBlockSizes(null),
  };
}

export function createPersistence({
  delay = 400,
  state,
  templates,
}) {
  let saveTimer = null;

  function serializeState() {
    return {
      mode: "text",
      username: state.username,
      theme: state.theme,
      textOnly: state.textOnly,
    };
  }

  function saveState() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serializeState()),
      }).catch(() => {});
    }, delay);
  }

  async function loadState() {
    try {
      const res = await fetch("/api/state");
      const saved = await res.json();
      if (!saved) return;
      state.mode = "text";
      if (saved.username) state.username = saved.username;
      if (saved.theme) state.theme = saved.theme;
      if (saved.textOnly) {
        const textOnly = saved.textOnly;
        if (templates[textOnly.template]) state.textOnly.template = textOnly.template;
        state.textOnly.pages = normalizeTextPageCount(Number(textOnly.pages ?? state.textOnly.pages));
        if (Array.isArray(textOnly.slides)) {
          state.textOnly.slides = Array.from({ length: state.textOnly.pages }, (_, index) => ({
            ...makeEmptyTextSlide(),
            html: normalizeMarkdown(textOnly.slides[index]?.html || ""),
            headerLeft: typeof textOnly.slides[index]?.headerLeft === "string" ? textOnly.slides[index].headerLeft : "",
            headerRight: typeof textOnly.slides[index]?.headerRight === "string" ? textOnly.slides[index].headerRight : "",
            fontSize: typeof textOnly.slides[index]?.fontSize === "number" ? textOnly.slides[index].fontSize : null,
            blockSizes: normalizeBlockSizes(textOnly.slides[index]?.blockSizes),
          }));
        } else {
          state.textOnly.slides = Array.from({ length: state.textOnly.pages }, () => makeEmptyTextSlide());
        }
        state.textOnly.activePage = Math.min(textOnly.activePage ?? 0, state.textOnly.pages - 1);
      }
    } catch (_) {}
  }

  return {
    loadState,
    saveState,
    serializeState,
  };
}
