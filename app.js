import { DEFAULT_STATE, FIELD_CONFIG, makeDefaultSlide } from "./src/config/defaults.js";
import { createSelectionManager } from "./src/editor/selection.js";
import { sanitizeHtml } from "./src/editor/sanitize.js";
import { svgToPngDataUrl, triggerDownload } from "./src/export/png.js";
import { exportSlidesZip } from "./src/export/zip.js";
import { FONT_FAMILIES, TEMPLATES } from "./src/config/templates.js";
import { createJourneySvg } from "./src/render/journey-svg.js";
import { autoFitFontSize, createTextSvg } from "./src/render/text-svg.js";
import {
  renderJourneyEditor as renderJourneyEditorUi,
  renderPreview as renderPreviewUi,
  renderSlideList as renderSlideListUi,
  renderTextEditor as renderTextEditorUi,
} from "./src/render/ui.js";
import { createPersistence } from "./src/services/persistence.js";

const state = JSON.parse(JSON.stringify(DEFAULT_STATE));

const appShell = document.querySelector(".app-shell");
const usernameInput = document.getElementById("username-input");
const slideList = document.getElementById("slide-list");
const slideCount = document.getElementById("slide-count");
const editorForm = document.getElementById("editor-form");
const slideCanvas = document.getElementById("slide-canvas");
const slideTypeLabel = document.getElementById("slide-type-label");
const themeLabel = document.getElementById("theme-label");
const downloadCurrentButton = document.getElementById("download-current");
const downloadAllButton = document.getElementById("download-all");
const copyAllButton = document.getElementById("copy-all");
const formatForm = document.getElementById("format-form");
const pageCountInput = document.getElementById("page-count-input");
const journeyFormatMeta = document.getElementById("journey-format-meta");
const modeTabs = document.getElementById("mode-tabs");
const templateGrid = document.getElementById("template-grid");
const templateMeta = document.getElementById("text-template-meta");
const pageToggle = document.getElementById("text-pages-toggle");
const pagesMeta = document.getElementById("text-pages-meta");
const textEditor = document.getElementById("text-editor");
const textPageTabs = document.getElementById("text-page-tabs");
const textPageLabel = document.getElementById("text-page-label");
const formatBoldBtn = document.getElementById("format-bold");
const formatItalicBtn = document.getElementById("format-italic");
const formatClearBtn = document.getElementById("format-clear");
const fontSizeSlider = document.getElementById("font-size-slider");
const fontSizeValue = document.getElementById("font-size-value");
const fontSizeAutoBtn = document.getElementById("font-size-auto");
const fontFamilySelect = document.getElementById("font-family-select");
const headerLeftInput = document.getElementById("header-left-input");
const headerRightInput = document.getElementById("header-right-input");

const selection = createSelectionManager(textEditor);
const { loadState, saveState } = createPersistence({
  sanitizeHtml,
  state,
  templates: TEMPLATES,
});

function resizeSlides(targetCount) {
  const nextCount = Math.max(1, Math.min(20, targetCount));
  const slides = state.slides.slice(0, nextCount);

  while (slides.length < nextCount) {
    slides.push(makeDefaultSlide(slides.length, nextCount));
  }

  slides.forEach((slide, index) => {
    slide.progress = `${String(index + 1).padStart(2, "0")} / ${String(nextCount).padStart(2, "0")}`;
    if (!slide.chapter) {
      slide.chapter = `Page ${String(index + 1).padStart(2, "0")}`;
    }
  });

  state.slides = slides;
  state.activeSlide = Math.min(state.activeSlide, slides.length - 1);
}

function currentSvg(index) {
  if (state.mode === "text") {
    return createTextSvg({
      slide: state.textOnly.slides[index],
      pageIndex: index,
      templateKey: state.textOnly.template,
      totalPages: state.textOnly.pages,
      username: state.username,
    });
  }
  return createJourneySvg({
    slide: state.slides[index],
    slideIndex: index,
    totalSlides: state.slides.length,
    username: state.username,
  });
}

function activeIndex() {
  return state.mode === "text" ? state.textOnly.activePage : state.activeSlide;
}

function totalSlides() {
  return state.mode === "text" ? state.textOnly.pages : state.slides.length;
}

function renderSlideList() {
  renderSlideListUi({
    activeIndex,
    onSelect: (index) => {
      if (state.mode === "text") {
        state.textOnly.activePage = index;
      } else {
        state.activeSlide = index;
      }
      render();
    },
    slideCount,
    slideList,
    state,
    template: document.getElementById("slide-item-template"),
    totalSlides,
    templates: TEMPLATES,
  });
}

function renderJourneyEditor() {
  renderJourneyEditorUi({
    editorForm,
    fieldConfig: FIELD_CONFIG,
    onInput: ({ event, key, slide }) => {
      slide[key] = event.target.value;
      renderPreview();
      renderSlideList();
      saveState();
    },
    state,
    template: document.getElementById("field-template"),
  });
}

let suppressEditorInput = false;

function renderTextEditor() {
  suppressEditorInput = true;
  renderTextEditorUi({
    autoFitFontSize,
    fontFamilySelect,
    fontSizeSlider,
    fontSizeValue,
    headerLeftInput,
    headerRightInput,
    onPageSelect: (index) => {
      state.textOnly.activePage = index;
      render();
    },
    selection,
    state,
    templates: TEMPLATES,
    textEditor,
    textPageLabel,
    textPageTabs,
  });
  suppressEditorInput = false;
}

function renderPreview() {
  renderPreviewUi({
    activeIndex,
    currentSvg,
    slideCanvas,
    slideTypeLabel,
    state,
    templates: TEMPLATES,
    themeLabel,
  });
}

function syncModeButtons() {
  appShell.classList.toggle("mode-journey", state.mode === "journey");
  appShell.classList.toggle("mode-text", state.mode === "text");

  for (const btn of modeTabs.querySelectorAll(".mode-tab")) {
    btn.classList.toggle("is-active", btn.dataset.mode === state.mode);
  }

  for (const chip of templateGrid.querySelectorAll(".template-chip")) {
    chip.classList.toggle("is-active", chip.dataset.template === state.textOnly.template);
  }
  templateMeta.textContent = TEMPLATES[state.textOnly.template].name;

  for (const btn of pageToggle.querySelectorAll(".page-toggle-btn")) {
    btn.classList.toggle("is-active", Number(btn.dataset.pages) === state.textOnly.pages);
  }
  pagesMeta.textContent = `${state.textOnly.pages} ${state.textOnly.pages === 1 ? "page" : "pages"}`;

  if (journeyFormatMeta) {
    journeyFormatMeta.textContent = `${state.slides.length} pages`;
  }
}

function render() {
  syncModeButtons();
  pageCountInput.value = state.slides.length;
  usernameInput.value = state.username;

  renderSlideList();
  if (state.mode === "journey") {
    renderJourneyEditor();
  } else {
    renderTextEditor();
  }
  renderPreview();
  saveState();
}

async function downloadSlide(index) {
  const svgMarkup = currentSvg(index);
  const dataUrl = await svgToPngDataUrl(svgMarkup);
  const prefix = state.mode === "text" ? "carousel-text" : "journey-note";
  const fileName = `${prefix}-${String(index + 1).padStart(2, "0")}.png`;
  triggerDownload(dataUrl, fileName);
}

downloadCurrentButton.addEventListener("click", async () => {
  downloadCurrentButton.disabled = true;
  downloadCurrentButton.textContent = "Preparing...";
  try {
    await downloadSlide(activeIndex());
  } finally {
    downloadCurrentButton.disabled = false;
    downloadCurrentButton.textContent = "Download current";
  }
});

downloadAllButton.addEventListener("click", async () => {
  downloadAllButton.disabled = true;
  downloadAllButton.textContent = "Zipping...";
  try {
    await exportSlidesZip({
      currentSvg,
      fileName: state.mode === "text" ? "carousel-text.zip" : "carousel.zip",
      totalSlides: totalSlides(),
      zipFactory: JSZip,
    });
  } finally {
    downloadAllButton.disabled = false;
    downloadAllButton.textContent = "Download all";
  }
});

copyAllButton.addEventListener("click", async () => {
  let text;
  if (state.mode === "text") {
    text = state.textOnly.slides
      .slice(0, state.textOnly.pages)
      .map((slide, i) => {
        const plain = (slide.html || "")
          .replace(/<br\s*\/?>/gi, "\n")
          .replace(/<[^>]+>/g, "")
          .trim();
        return `— Page ${i + 1} —\n${plain}`;
      })
      .join("\n\n");
  } else {
    text = state.slides
      .map((slide, i) => [
        `— ${String(i + 1).padStart(2, "0")} / ${slide.chapter} —`,
        slide.title,
        slide.body,
        slide.footer,
      ].join("\n"))
      .join("\n\n");
  }

  try {
    await navigator.clipboard.writeText(text);
    copyAllButton.textContent = "Copied!";
    setTimeout(() => { copyAllButton.textContent = "Copy all to clipboard"; }, 2000);
  } catch {
    copyAllButton.textContent = "Failed — try again";
    setTimeout(() => { copyAllButton.textContent = "Copy all to clipboard"; }, 2500);
  }
});

usernameInput.addEventListener("input", () => {
  state.username = usernameInput.value;
  renderPreview();
  saveState();
});

formatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  resizeSlides(Number(pageCountInput.value || state.slides.length));
  render();
});

modeTabs.addEventListener("click", (event) => {
  const btn = event.target.closest(".mode-tab");
  if (!btn) return;
  const mode = btn.dataset.mode;
  if (mode !== "journey" && mode !== "text") return;
  state.mode = mode;
  render();
});

templateGrid.addEventListener("click", (event) => {
  const chip = event.target.closest(".template-chip");
  if (!chip) return;
  const template = chip.dataset.template;
  if (!TEMPLATES[template]) return;
  state.textOnly.template = template;
  render();
});

pageToggle.addEventListener("click", (event) => {
  const btn = event.target.closest(".page-toggle-btn");
  if (!btn) return;
  const pages = Number(btn.dataset.pages);
  if (pages !== 1 && pages !== 2) return;
  state.textOnly.pages = pages;
  if (state.textOnly.activePage >= pages) state.textOnly.activePage = pages - 1;
  if (!state.textOnly.slides[1]) {
    state.textOnly.slides[1] = { html: "", headerLeft: "", headerRight: "", fontSize: null };
  }
  render();
});

textEditor.addEventListener("input", () => {
  if (suppressEditorInput) return;
  const slide = state.textOnly.slides[state.textOnly.activePage];
  slide.html = sanitizeHtml(textEditor.innerHTML);
  renderPreview();
  renderSlideList();
  saveState();
});

textEditor.addEventListener("blur", () => {
  const slide = state.textOnly.slides[state.textOnly.activePage];
  const cleaned = sanitizeHtml(textEditor.innerHTML);
  if (cleaned !== textEditor.innerHTML) {
    suppressEditorInput = true;
    textEditor.innerHTML = cleaned;
    suppressEditorInput = false;
  }
  slide.html = cleaned;
  saveState();
});

function applyFormat(command) {
  textEditor.focus();
  document.execCommand(command, false, null);
  const slide = state.textOnly.slides[state.textOnly.activePage];
  slide.html = sanitizeHtml(textEditor.innerHTML);
  renderPreview();
  saveState();
}

formatBoldBtn.addEventListener("mousedown", (e) => {
  e.preventDefault();
  applyFormat("bold");
});
formatItalicBtn.addEventListener("mousedown", (e) => {
  e.preventDefault();
  applyFormat("italic");
});
formatClearBtn.addEventListener("mousedown", (e) => {
  e.preventDefault();
  textEditor.focus();
  document.execCommand("removeFormat", false, null);
  const slide = state.textOnly.slides[state.textOnly.activePage];
  slide.html = sanitizeHtml(textEditor.innerHTML);
  renderPreview();
  saveState();
});

textEditor.addEventListener("keydown", (event) => {
  if (!(event.metaKey || event.ctrlKey)) return;
  const k = event.key.toLowerCase();
  if (k === "b") {
    event.preventDefault();
    applyFormat("bold");
  } else if (k === "i") {
    event.preventDefault();
    applyFormat("italic");
  }
});

textEditor.addEventListener("mouseup", selection.rememberSelection);
textEditor.addEventListener("keyup", selection.rememberSelection);

function commitTextEdit() {
  const slide = state.textOnly.slides[state.textOnly.activePage];
  slide.html = sanitizeHtml(textEditor.innerHTML);
  renderPreview();
  saveState();
}

fontSizeSlider.addEventListener("input", () => {
  const next = Number(fontSizeSlider.value);
  if (!Number.isFinite(next)) return;
  fontSizeValue.textContent = `${next}px`;
  fontSizeValue.classList.remove("is-auto");
});

fontSizeSlider.addEventListener("change", () => {
  const next = Number(fontSizeSlider.value);
  if (!Number.isFinite(next)) return;
  textEditor.focus();
  selection.restoreSelection();
  if (selection.wrapSelectionWithStyle({ "font-size": `${next}px` })) {
    commitTextEdit();
  }
});

fontSizeAutoBtn.addEventListener("mousedown", (e) => e.preventDefault());
fontSizeAutoBtn.addEventListener("click", () => {
  textEditor.focus();
  selection.restoreSelection();
  if (selection.clearStylePropFromSelection("font-size")) {
    commitTextEdit();
  }
});

fontFamilySelect.addEventListener("mousedown", selection.rememberSelection);
fontFamilySelect.addEventListener("change", () => {
  const key = fontFamilySelect.value;
  textEditor.focus();
  selection.restoreSelection();
  let changed = false;
  if (!key) {
    changed = selection.clearStylePropFromSelection("font-family");
  } else if (FONT_FAMILIES[key]) {
    changed = selection.wrapSelectionWithStyle({ "font-family": FONT_FAMILIES[key] });
  }
  if (changed) commitTextEdit();
  fontFamilySelect.value = "";
});

headerLeftInput.addEventListener("input", () => {
  const slide = state.textOnly.slides[state.textOnly.activePage];
  slide.headerLeft = headerLeftInput.value;
  renderPreview();
  saveState();
});

headerRightInput.addEventListener("input", () => {
  const slide = state.textOnly.slides[state.textOnly.activePage];
  slide.headerRight = headerRightInput.value;
  renderPreview();
  saveState();
});

loadState().then(() => render());
