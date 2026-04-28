import { defaultHeaderLeft, defaultHeaderRight } from "../config/defaults.js";

export function renderSlideList({
  activeIndex,
  onSelect,
  slideCount,
  slideList,
  state,
  template,
  totalSlides,
  templates,
}) {
  slideList.innerHTML = "";
  const total = totalSlides();
  const active = activeIndex();

  for (let index = 0; index < total; index += 1) {
    const node = template.content.firstElementChild.cloneNode(true);
    node.classList.toggle("is-active", index === active);
    node.querySelector(".slide-item-index").textContent = String(index + 1).padStart(2, "0");

    if (state.mode === "text") {
      const slide = state.textOnly.slides[index];
      const plain = (slide?.html || "").replace(/<[^>]+>/g, "").trim();
      node.querySelector(".slide-item-title").textContent = plain.slice(0, 56) || `Page ${index + 1}`;
      node.querySelector(".slide-item-meta").textContent = templates[state.textOnly.template].name;
    } else {
      const slide = state.slides[index];
      node.querySelector(".slide-item-title").textContent = slide.title;
      node.querySelector(".slide-item-meta").textContent = slide.type;
    }

    node.addEventListener("click", () => onSelect(index));
    slideList.appendChild(node);
  }

  slideCount.textContent = `${active + 1} / ${total}`;
}

export function renderJourneyEditor({
  editorForm,
  fieldConfig,
  onInput,
  state,
  template,
}) {
  editorForm.innerHTML = "";
  const slide = state.slides[state.activeSlide];

  fieldConfig.forEach(([key, label]) => {
    const node = template.content.firstElementChild.cloneNode(true);
    const input = node.querySelector(".field-input");
    node.querySelector(".field-label").textContent = label;
    input.value = slide[key];
    input.rows = key === "body" ? 5 : 2;
    input.addEventListener("input", (event) => onInput({ event, key, slide }));
    editorForm.appendChild(node);
  });
}

export function renderTextEditor({
  autoFitFontSize,
  fontFamilySelect,
  fontSizeSlider,
  fontSizeValue,
  headerLeftInput,
  headerRightInput,
  onPageSelect,
  selection,
  state,
  templates,
  textEditor,
  textPageLabel,
  textPageTabs,
}) {
  const slide = state.textOnly.slides[state.textOnly.activePage];
  const selectedTemplate = templates[state.textOnly.template];

  textEditor.innerHTML = slide?.html || "";
  textEditor.style.fontFamily = selectedTemplate.fontFamily;

  const baseSize = autoFitFontSize(selectedTemplate, slide.html);
  fontSizeSlider.value = String(baseSize);
  fontSizeValue.textContent = `${baseSize}px`;
  fontSizeValue.classList.remove("is-auto");
  if (fontFamilySelect) fontFamilySelect.value = "";
  selection.clearSavedSelection();

  headerLeftInput.value = slide.headerLeft || "";
  headerLeftInput.placeholder = defaultHeaderLeft(state.textOnly.activePage, state.textOnly.pages);
  headerRightInput.value = slide.headerRight || "";
  headerRightInput.placeholder = defaultHeaderRight(state.textOnly.template);

  textPageTabs.innerHTML = "";
  for (let index = 0; index < state.textOnly.pages; index += 1) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "text-page-tab";
    btn.textContent = `Page ${index + 1}`;
    btn.classList.toggle("is-active", index === state.textOnly.activePage);
    btn.addEventListener("click", () => onPageSelect(index));
    textPageTabs.appendChild(btn);
  }

  textPageLabel.textContent = `Page ${state.textOnly.activePage + 1} / ${state.textOnly.pages}`;
}

export function renderPreview({
  activeIndex,
  currentSvg,
  slideCanvas,
  slideTypeLabel,
  state,
  templates,
  themeLabel,
}) {
  const index = activeIndex();
  slideCanvas.innerHTML = currentSvg(index);

  if (state.mode === "text") {
    const selectedTemplate = templates[state.textOnly.template];
    slideTypeLabel.textContent = `${selectedTemplate.name} · Page ${index + 1}`;
    themeLabel.textContent = selectedTemplate.name;
  } else {
    slideTypeLabel.textContent = state.slides[index].type;
    themeLabel.textContent = state.theme;
  }
}
