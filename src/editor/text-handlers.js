import { normalizeMarkdown } from "../utils/markdown.js";

function wrapSelection(textarea, prefix, suffix = prefix) {
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? 0;
  const value = textarea.value || "";
  const selected = value.slice(start, end);
  const nextValue = value.slice(0, start) + prefix + selected + suffix + value.slice(end);

  textarea.value = nextValue;
  textarea.focus();
  textarea.setSelectionRange(start + prefix.length, end + prefix.length);
  return nextValue;
}

function clearMarkdownFormatting(text) {
  return text
    .replace(/\[center\]([\s\S]*?)\[\/center\]/g, "$1")
    .replace(/\[font=[^\]]+\]([\s\S]*?)\[\/font\]/g, "$1")
    .replace(/^\s{0,3}#{1,3}\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/_(.*?)_/g, "$1")
    .replace(/`(.*?)`/g, "$1");
}

function applyBlockPrefix(textarea, prefix) {
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? 0;
  const value = textarea.value || "";
  const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
  const lineEndIndex = value.indexOf("\n", end);
  const lineEnd = lineEndIndex === -1 ? value.length : lineEndIndex;
  const block = value.slice(lineStart, lineEnd);

  const nextBlock = block
    .split("\n")
    .map((line) => {
      const stripped = line.replace(/^\s{0,3}#{1,3}\s+/, "");
      if (!prefix) return stripped;
      if (!stripped.trim()) return line;
      return `${prefix} ${stripped}`;
    })
    .join("\n");

  textarea.value = value.slice(0, lineStart) + nextBlock + value.slice(lineEnd);
  textarea.focus();
  textarea.setSelectionRange(lineStart, lineStart + nextBlock.length);
}

export function attachTextEditorHandlers({
  blockSizeInputs,
  commitTextEdit,
  FONT_FAMILIES,
  fontFamilySelect,
  fontSizeSlider,
  fontSizeValue,
  formatBoldBtn,
  formatClearBtn,
  formatCenterBtn,
  formatH1Btn,
  formatH2Btn,
  formatH3Btn,
  formatItalicBtn,
  formatParagraphBtn,
  headerLeftInput,
  headerRightInput,
  renderPreview,
  renderSlideList,
  saveState,
  state,
  suppressEditorInputRef,
  textEditor,
}) {
  function activeSlide() {
    return state.textOnly.slides[state.textOnly.activePage];
  }

  function ensureBlockSizes(slide) {
    if (!slide.blockSizes) {
      slide.blockSizes = { h1: null, h2: null, h3: null, p: null };
    }
    return slide.blockSizes;
  }

  function syncPageSizeControls(slide) {
    const effectiveSize = typeof slide.fontSize === "number" && slide.fontSize > 0 ? slide.fontSize : Number(fontSizeSlider.value);
    fontSizeSlider.value = String(effectiveSize);
    fontSizeValue.textContent = `${effectiveSize}px`;
    fontSizeValue.classList.toggle("is-auto", !(typeof slide.fontSize === "number" && slide.fontSize > 0));
  }

  function updateMarkdownFromEditor() {
    const slide = activeSlide();
    slide.html = normalizeMarkdown(textEditor.value);
    renderPreview();
    renderSlideList();
    saveState();
  }

  function applyMarkdownWrap(prefix, suffix = prefix) {
    wrapSelection(textEditor, prefix, suffix);
    commitTextEdit();
  }

  function applyFontFamily(key) {
    const start = textEditor.selectionStart ?? 0;
    const end = textEditor.selectionEnd ?? 0;
    const value = textEditor.value || "";
    const selected = value.slice(start, end);
    if (!selected) return;

    const cleaned = selected.replace(/\[font=[^\]]+\]([\s\S]*?)\[\/font\]/g, "$1");
    const wrapped = key ? `[font=${key}]${cleaned}[/font]` : cleaned;
    textEditor.value = value.slice(0, start) + wrapped + value.slice(end);
    textEditor.focus();
    textEditor.setSelectionRange(start, start + wrapped.length);
    commitTextEdit();
  }

  function applyCenterWrap() {
    const start = textEditor.selectionStart ?? 0;
    const end = textEditor.selectionEnd ?? 0;
    const value = textEditor.value || "";
    const selected = value.slice(start, end);
    if (!selected) return;

    const cleaned = selected.replace(/\[center\]([\s\S]*?)\[\/center\]/g, "$1");
    const wrapped = `[center]${cleaned}[/center]`;
    textEditor.value = value.slice(0, start) + wrapped + value.slice(end);
    textEditor.focus();
    textEditor.setSelectionRange(start, start + wrapped.length);
    commitTextEdit();
  }

  function applyMarkdownBlock(prefix) {
    applyBlockPrefix(textEditor, prefix);
    commitTextEdit();
  }

  textEditor.addEventListener("input", () => {
    if (suppressEditorInputRef()) return;
    updateMarkdownFromEditor();
  });

  textEditor.addEventListener("blur", () => {
    const slide = activeSlide();
    const cleaned = normalizeMarkdown(textEditor.value);
    if (cleaned !== textEditor.value) {
      textEditor.value = cleaned;
    }
    slide.html = cleaned;
    saveState();
  });

  formatBoldBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    applyMarkdownWrap("**");
  });

  formatItalicBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    applyMarkdownWrap("*");
  });

  formatClearBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    const start = textEditor.selectionStart ?? 0;
    const end = textEditor.selectionEnd ?? 0;
    const value = textEditor.value || "";
    const selected = value.slice(start, end);
    const replacement = clearMarkdownFormatting(selected || value);

    if (selected) {
      textEditor.value = value.slice(0, start) + replacement + value.slice(end);
      textEditor.setSelectionRange(start, start + replacement.length);
    } else {
      textEditor.value = replacement;
      textEditor.setSelectionRange(0, replacement.length);
    }
    commitTextEdit();
  });

  formatH1Btn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    applyMarkdownBlock("#");
  });

  formatH2Btn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    applyMarkdownBlock("##");
  });

  formatH3Btn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    applyMarkdownBlock("###");
  });

  formatParagraphBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    applyMarkdownBlock("");
  });

  formatCenterBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    applyCenterWrap();
  });

  fontFamilySelect.addEventListener("change", () => {
    const key = fontFamilySelect.value;
    if (key && !FONT_FAMILIES[key]) {
      fontFamilySelect.value = "";
      return;
    }
    applyFontFamily(key);
    fontFamilySelect.value = "";
  });

  textEditor.addEventListener("keydown", (event) => {
    if (!(event.metaKey || event.ctrlKey)) return;
    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      applyMarkdownWrap("**");
    } else if (key === "i") {
      event.preventDefault();
      applyMarkdownWrap("*");
    }
  });

  fontSizeSlider.addEventListener("input", () => {
    const next = Number(fontSizeSlider.value);
    if (!Number.isFinite(next)) return;
    const slide = activeSlide();
    slide.fontSize = next;
    syncPageSizeControls(slide);
    renderPreview();
    saveState();
  });

  fontSizeSlider.addEventListener("change", () => {
    const next = Number(fontSizeSlider.value);
    if (!Number.isFinite(next)) return;
    const slide = activeSlide();
    slide.fontSize = next;
    renderPreview();
    saveState();
  });

  headerLeftInput.addEventListener("input", () => {
    const slide = activeSlide();
    slide.headerLeft = headerLeftInput.value;
    renderPreview();
    saveState();
  });

  headerRightInput.addEventListener("input", () => {
    const slide = activeSlide();
    slide.headerRight = headerRightInput.value;
    renderPreview();
    saveState();
  });

  Object.entries(blockSizeInputs).forEach(([key, input]) => {
    input.addEventListener("input", () => {
      const slide = activeSlide();
      const blockSizes = ensureBlockSizes(slide);
      const next = Number(input.value);
      blockSizes[key] = Number.isFinite(next) && next > 0 ? next : null;
      renderPreview();
      saveState();
    });
  });
}
