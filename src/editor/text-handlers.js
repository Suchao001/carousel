export function attachTextEditorHandlers({
  FONT_FAMILIES,
  commitTextEdit,
  fontFamilySelect,
  fontSizeAutoBtn,
  fontSizeSlider,
  fontSizeValue,
  formatBoldBtn,
  formatClearBtn,
  formatItalicBtn,
  headerLeftInput,
  headerRightInput,
  renderPreview,
  renderSlideList,
  sanitizeHtml,
  saveState,
  selection,
  state,
  suppressEditorInputRef,
  textEditor,
}) {
  function activeSlide() {
    return state.textOnly.slides[state.textOnly.activePage];
  }

  function applyFormat(command) {
    textEditor.focus();
    document.execCommand(command, false, null);
    const slide = activeSlide();
    slide.html = sanitizeHtml(textEditor.innerHTML);
    renderPreview();
    saveState();
  }

  textEditor.addEventListener("input", () => {
    if (suppressEditorInputRef()) return;
    const slide = activeSlide();
    slide.html = sanitizeHtml(textEditor.innerHTML);
    renderPreview();
    renderSlideList();
    saveState();
  });

  textEditor.addEventListener("blur", () => {
    const slide = activeSlide();
    const cleaned = sanitizeHtml(textEditor.innerHTML);
    if (cleaned !== textEditor.innerHTML) {
      textEditor.innerHTML = cleaned;
    }
    slide.html = cleaned;
    saveState();
  });

  formatBoldBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    applyFormat("bold");
  });

  formatItalicBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    applyFormat("italic");
  });

  formatClearBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    textEditor.focus();
    document.execCommand("removeFormat", false, null);
    const slide = activeSlide();
    slide.html = sanitizeHtml(textEditor.innerHTML);
    renderPreview();
    saveState();
  });

  textEditor.addEventListener("keydown", (event) => {
    if (!(event.metaKey || event.ctrlKey)) return;
    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      applyFormat("bold");
    } else if (key === "i") {
      event.preventDefault();
      applyFormat("italic");
    }
  });

  textEditor.addEventListener("mouseup", selection.rememberSelection);
  textEditor.addEventListener("keyup", selection.rememberSelection);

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

  fontSizeAutoBtn.addEventListener("mousedown", (event) => event.preventDefault());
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
}
