import { defaultHeaderLeft, defaultHeaderRight } from "../config/defaults.js";
import { markdownToPlainText } from "../utils/markdown.js";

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

    const slide = state.textOnly.slides[index];
    const plain = markdownToPlainText(slide?.html || "");
    node.querySelector(".slide-item-title").textContent = plain.slice(0, 56) || `Page ${index + 1}`;
    node.querySelector(".slide-item-meta").textContent = templates[state.textOnly.template].name;

    node.addEventListener("click", () => onSelect(index));
    slideList.appendChild(node);
  }

  slideCount.textContent = `${active + 1} / ${total}`;
}

export function renderTextEditor({
  autoFitFontSize,
  blockSizeInputs,
  fontFamilySelect,
  fontSizeSlider,
  fontSizeValue,
  headerLeftInput,
  headerRightInput,
  onPageSelect,
  state,
  templates,
  textEditor,
  textPageLabel,
  textPageTabs,
}) {
  const slide = state.textOnly.slides[state.textOnly.activePage];
  const selectedTemplate = templates[state.textOnly.template];

  textEditor.value = slide?.html || "";
  textEditor.style.fontFamily = selectedTemplate.fontFamily;

  const effectivePageSize =
    typeof slide.fontSize === "number" && slide.fontSize > 0
      ? slide.fontSize
      : autoFitFontSize(selectedTemplate, slide.html);
  fontSizeSlider.value = String(effectivePageSize);
  fontSizeValue.textContent = `${effectivePageSize}px`;
  fontSizeValue.classList.toggle("is-auto", !(typeof slide.fontSize === "number" && slide.fontSize > 0));
  if (fontFamilySelect) fontFamilySelect.value = "";
  if (blockSizeInputs) {
    blockSizeInputs.h1.value = slide.blockSizes?.h1 ?? "";
    blockSizeInputs.h2.value = slide.blockSizes?.h2 ?? "";
    blockSizeInputs.h3.value = slide.blockSizes?.h3 ?? "";
    blockSizeInputs.p.value = slide.blockSizes?.p ?? "";
  }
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

  const selectedTemplate = templates[state.textOnly.template];
  slideTypeLabel.textContent = `${selectedTemplate.name} · Page ${index + 1}`;
  if (themeLabel) themeLabel.textContent = selectedTemplate.name;
}
