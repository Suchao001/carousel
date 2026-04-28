export function createPersistence({
  delay = 400,
  sanitizeHtml,
  state,
  templates,
}) {
  let saveTimer = null;

  function serializeState() {
    return {
      mode: state.mode,
      username: state.username,
      theme: state.theme,
      slides: state.slides,
      activeSlide: state.activeSlide,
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
      if (saved.mode === "text" || saved.mode === "journey") state.mode = saved.mode;
      if (saved.username) state.username = saved.username;
      if (saved.theme) state.theme = saved.theme;
      if (Array.isArray(saved.slides) && saved.slides.length > 0) {
        state.slides = saved.slides;
        state.activeSlide = Math.min(saved.activeSlide ?? 0, saved.slides.length - 1);
      }
      if (saved.textOnly) {
        const textOnly = saved.textOnly;
        if (templates[textOnly.template]) state.textOnly.template = textOnly.template;
        if (textOnly.pages === 1 || textOnly.pages === 2) state.textOnly.pages = textOnly.pages;
        if (Array.isArray(textOnly.slides)) {
          state.textOnly.slides = [0, 1].map((index) => ({
            html: sanitizeHtml(textOnly.slides[index]?.html || ""),
            headerLeft: typeof textOnly.slides[index]?.headerLeft === "string" ? textOnly.slides[index].headerLeft : "",
            headerRight: typeof textOnly.slides[index]?.headerRight === "string" ? textOnly.slides[index].headerRight : "",
            fontSize: typeof textOnly.slides[index]?.fontSize === "number" ? textOnly.slides[index].fontSize : null,
          }));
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
