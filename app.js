const TEMPLATES = {
  quiet: {
    name: "Quiet",
    bg: "#F7F7F5",
    fg: "#1A1A2E",
    muted: "#9CA0AE",
    accent: "#FF6F3C",
    fontFamily: "'Cormorant Garamond', 'Noto Serif Thai', serif",
    fontSize: 60,
    lineHeight: 1.32,
    fontWeight: 500,
    align: "left",
    padding: { x: 124, y: 220 },
    accentBar: true,
    showQuoteMark: false,
    border: false,
  },
  quote: {
    name: "Quote",
    bg: "#1A1A2E",
    fg: "#F4ECDD",
    muted: "rgba(244, 236, 221, 0.55)",
    accent: "#FF6F3C",
    fontFamily: "'Cormorant Garamond', 'Noto Serif Thai', serif",
    fontSize: 64,
    lineHeight: 1.28,
    fontWeight: 500,
    align: "center",
    padding: { x: 140, y: 280 },
    accentBar: false,
    showQuoteMark: true,
    border: false,
  },
  statement: {
    name: "Statement",
    bg: "#FFFFFF",
    fg: "#0A0A0A",
    muted: "#7A7A7A",
    accent: "#FF6F3C",
    fontFamily: "'Manrope', 'Mitr', sans-serif",
    fontSize: 88,
    lineHeight: 1.08,
    fontWeight: 800,
    align: "left",
    padding: { x: 124, y: 220 },
    accentBar: false,
    showQuoteMark: false,
    border: false,
    letterSpacing: "-0.02em",
  },
  editorial: {
    name: "Editorial",
    bg: "#FAF6EE",
    fg: "#2C2C2C",
    muted: "#8B7E68",
    accent: "#9B6A3F",
    fontFamily: "'Noto Serif Thai', 'Cormorant Garamond', serif",
    fontSize: 56,
    lineHeight: 1.36,
    fontWeight: 500,
    align: "left",
    padding: { x: 160, y: 240 },
    accentBar: false,
    showQuoteMark: false,
    border: true,
  },
};

const DEFAULT_STATE = {
  mode: "journey",
  username: "@suchao_0",
  theme: "Off-White / Navy / Single Accent",
  slides: [
    {
      type: "Cover Note",
      chapter: "Chapter 01",
      title: "The journey did not begin with a plan.",
      body: "It began with one quiet note saying keep walking.",
      footer: "April notes / between doubt and movement",
      progress: "01 / 05",
    },
    {
      type: "Checkpoint",
      chapter: "Checkpoint",
      title: "I stopped chasing speed and started noticing direction.",
      body: "A smaller pace made the milestones visible again.\nNot every detour was a mistake.",
      footer: "Observation: progress can be quiet",
      progress: "02 / 05",
    },
    {
      type: "Reflection",
      chapter: "Reflection",
      title: "What changed me most was repetition.",
      body: "Showing up on ordinary days built more trust than waiting for a perfect one.",
      footer: "Lesson written down for later",
      progress: "03 / 05",
    },
    {
      type: "Timeline",
      chapter: "Milestones",
      title: "Three notes from the middle of the road",
      body: "Begin before clarity.\nLet doubt travel with you.\nKeep proof of the small wins.",
      footer: "03 marks / one route",
      progress: "04 / 05",
    },
    {
      type: "Next Step",
      chapter: "Next",
      title: "Still walking, but with softer pressure.",
      body: "The next chapter is not a finish line.\nIt is just another page worth entering with care.",
      footer: "Next note: keep going gently",
      progress: "05 / 05",
    },
  ],
  activeSlide: 0,
  textOnly: {
    template: "quiet",
    pages: 1,
    activePage: 0,
    slides: [
      {
        html: "ทุก<b>ก้าวเล็ก</b> สำคัญพอ ๆ กับ<i>ปลายทาง</i><br><br>and the road remembers every quiet step.",
        headerLeft: "",
        headerRight: "",
        fontSize: null,
      },
      {
        html: "",
        headerLeft: "",
        headerRight: "",
        fontSize: null,
      },
    ],
  },
};

function defaultHeaderLeft(index, total) {
  return `PAGE ${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

function defaultHeaderRight(templateKey) {
  return (TEMPLATES[templateKey] || TEMPLATES.quiet).name.toUpperCase();
}

const state = JSON.parse(JSON.stringify(DEFAULT_STATE));

const FIELD_CONFIG = [
  ["chapter", "Chapter / label"],
  ["title", "Title"],
  ["body", "Body"],
  ["footer", "Footer note"],
  ["progress", "Progress"],
];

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

const FONT_FAMILIES = {
  serif: "'Cormorant Garamond', 'Noto Serif Thai', serif",
  sans: "'Manrope', 'Sarabun', sans-serif",
  mono: "'IBM Plex Mono', 'IBM Plex Sans Thai', monospace",
  display: "'Manrope', 'Mitr', sans-serif",
  modern: "'Bai Jamjuree', 'IBM Plex Sans Thai', sans-serif",
};

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const ACCENT = "#FF6F3C";

function bodyMarkup(value) {
  const lines = escapeXml(value).split("\n");
  return lines
    .map((line, index) => {
      const dy = index === 0 ? 0 : 46;
      return `<tspan x="124" dy="${dy}">${line}</tspan>`;
    })
    .join("");
}

function makeDefaultSlide(index, total) {
  const slideNumber = index + 1;
  const types = ["Cover Note", "Checkpoint", "Reflection", "Note", "Next Step"];
  return {
    type: types[Math.min(index, types.length - 1)] || "Note",
    chapter: slideNumber === 1 ? "Chapter 01" : `Page ${String(slideNumber).padStart(2, "0")}`,
    title:
      slideNumber === 1
        ? "A quiet page to begin the story."
        : `Note ${String(slideNumber).padStart(2, "0")} belongs here.`,
    body:
      slideNumber === 1
        ? "Write one clear opening thought and let the rest unfold slowly."
        : "Add a short reflection here.\nKeep the pacing calm and readable.",
    footer: slideNumber === total ? "Closing note / next step" : "Short note / observation",
    progress: `${String(slideNumber).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
  };
}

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

function createJourneySvg(slide, slideIndex) {
  const isLast = slideIndex === state.slides.length - 1;

  let titleSize;
  if (slide.title.length <= 32) titleSize = 66;
  else if (slide.title.length <= 54) titleSize = 58;
  else titleSize = 50;

  const swipeOrCta = isLast
    ? `<text x="540" y="1288" text-anchor="middle" fill="${ACCENT}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="22" letter-spacing="5">${escapeXml(state.username)}</text>`
    : `<text x="956" y="1288" text-anchor="end" fill="${ACCENT}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="18" letter-spacing="4">SWIPE →</text>`;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" role="img" aria-label="${escapeXml(slide.title)}">
      <rect width="1080" height="1350" fill="#F7F7F5" />

      <text x="124" y="132" fill="#9CA0AE" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="20" letter-spacing="4">${escapeXml(slide.chapter.toUpperCase())}</text>
      <text x="956" y="132" text-anchor="end" fill="#9CA0AE" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="20" letter-spacing="4">${escapeXml(slide.progress)}</text>

      <rect x="124" y="556" width="32" height="3" fill="${ACCENT}" />

      <text x="124" y="640" fill="#1A1A2E" font-family="'Cormorant Garamond', 'Noto Serif Thai', serif" font-size="${titleSize}" font-weight="600">
        <tspan x="124" dy="0">${escapeXml(slide.title)}</tspan>
      </text>

      <text x="124" y="800" fill="#3A3D4E" font-family="'Manrope', 'Sarabun', sans-serif" font-size="28">
        ${bodyMarkup(slide.body)}
      </text>

      <text x="124" y="1230" fill="#9CA0AE" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="19" letter-spacing="2">${escapeXml(slide.footer)}</text>
      <text x="956" y="1230" text-anchor="end" fill="#9CA0AE" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="19" letter-spacing="2">${escapeXml(state.username)}</text>
      ${swipeOrCta}
    </svg>
  `;
}

function sanitizeHtml(rawHtml) {
  if (!rawHtml) return "";
  const container = document.createElement("div");
  container.innerHTML = rawHtml;

  const allowed = new Set(["B", "STRONG", "I", "EM", "BR", "DIV", "P", "SPAN"]);
  const allowedSpanStyles = ["font-size", "font-family"];

  const walk = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.TEXT_NODE) continue;
      if (child.nodeType !== Node.ELEMENT_NODE) {
        child.remove();
        continue;
      }
      if (!allowed.has(child.tagName)) {
        const fragment = document.createDocumentFragment();
        while (child.firstChild) fragment.appendChild(child.firstChild);
        child.replaceWith(fragment);
        continue;
      }
      if (child.tagName === "SPAN") {
        const styles = [];
        for (const prop of allowedSpanStyles) {
          const val = child.style.getPropertyValue(prop);
          if (val) styles.push(`${prop}: ${val}`);
        }
        for (const attr of Array.from(child.attributes)) {
          child.removeAttribute(attr.name);
        }
        if (styles.length === 0) {
          const fragment = document.createDocumentFragment();
          while (child.firstChild) fragment.appendChild(child.firstChild);
          child.replaceWith(fragment);
          continue;
        }
        child.setAttribute("style", styles.join("; "));
      } else {
        for (const attr of Array.from(child.attributes)) {
          child.removeAttribute(attr.name);
        }
      }
      walk(child);
    }
  };

  walk(container);
  return container.innerHTML;
}

function htmlToInlineXhtml(html) {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html || "";

  const tagMap = { STRONG: "b", EM: "i", B: "b", I: "i" };

  const transform = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeXml(node.nodeValue);
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const inner = Array.from(node.childNodes).map(transform).join("");
    const tag = node.tagName;
    if (tag === "BR") return "<br/>";
    if (tag === "DIV" || tag === "P") return inner ? inner + "<br/>" : "<br/>";
    if (tag === "SPAN") {
      const style = node.getAttribute("style");
      if (style) return `<span style="${escapeXml(style)}">${inner}</span>`;
      return inner;
    }
    const mapped = tagMap[tag];
    if (mapped) return `<${mapped}>${inner}</${mapped}>`;
    return inner;
  };

  return Array.from(wrapper.childNodes).map(transform).join("");
}

function autoFitFontSize(template, html) {
  const plain = (html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const len = plain.length;
  const base = template.fontSize;
  if (len <= 60) return base;
  if (len <= 140) return Math.round(base * 0.88);
  if (len <= 240) return Math.round(base * 0.74);
  if (len <= 360) return Math.round(base * 0.62);
  return Math.round(base * 0.52);
}

function effectiveFontSize(slide, template) {
  if (typeof slide.fontSize === "number" && slide.fontSize > 0) return slide.fontSize;
  return autoFitFontSize(template, slide.html);
}

function createTextSvg(slide, pageIndex) {
  const t = TEMPLATES[state.textOnly.template] || TEMPLATES.quiet;
  const totalPages = state.textOnly.pages;
  const inlineHtml = htmlToInlineXhtml(slide.html || "");
  const fontSize = effectiveFontSize(slide, t);

  const padX = t.padding.x;
  const padY = t.padding.y;
  const innerWidth = 1080 - padX * 2;
  const innerHeight = 1350 - padY - 220;

  const accentBar = t.accentBar
    ? `<rect x="${padX}" y="${padY - 60}" width="48" height="3" fill="${t.accent}" />`
    : "";

  const quoteMark = t.showQuoteMark
    ? `<text x="540" y="${padY - 40}" text-anchor="middle" fill="${t.accent}" font-family="'Cormorant Garamond', 'Noto Serif Thai', serif" font-size="180" font-weight="600">&#8220;</text>`
    : "";

  const border = t.border
    ? `<rect x="80" y="80" width="920" height="1190" fill="none" stroke="${t.muted}" stroke-width="1" opacity="0.5" />`
    : "";

  const leftLabel = (slide.headerLeft && slide.headerLeft.length > 0)
    ? slide.headerLeft
    : defaultHeaderLeft(pageIndex, totalPages);
  const rightLabel = (slide.headerRight && slide.headerRight.length > 0)
    ? slide.headerRight
    : defaultHeaderRight(state.textOnly.template);

  const username = escapeXml(state.username || "");
  const swipe =
    pageIndex < totalPages - 1
      ? `<text x="${1080 - padX}" y="1288" text-anchor="end" fill="${t.accent}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="18" letter-spacing="4">SWIPE →</text>`
      : `<text x="540" y="1288" text-anchor="middle" fill="${t.accent}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="22" letter-spacing="5">${username}</text>`;

  const letterSpacing = t.letterSpacing ? `letter-spacing: ${t.letterSpacing};` : "";

  const contentDiv = `
    <div xmlns="http://www.w3.org/1999/xhtml" style="
      width: ${innerWidth}px;
      height: ${innerHeight}px;
      display: flex;
      flex-direction: column;
      justify-content: ${t.align === 'center' ? 'center' : 'flex-start'};
      align-items: ${t.align === 'center' ? 'center' : 'flex-start'};
      text-align: ${t.align};
      font-family: ${t.fontFamily};
      font-weight: ${t.fontWeight};
      font-size: ${fontSize}px;
      line-height: ${t.lineHeight};
      color: ${t.fg};
      ${letterSpacing}
      box-sizing: border-box;
      overflow: hidden;
      word-wrap: break-word;
    ">${inlineHtml || '<span style="opacity:0.35">Empty page</span>'}</div>
  `;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" role="img">
      <rect width="1080" height="1350" fill="${t.bg}" />
      ${border}

      <text x="${padX}" y="132" fill="${t.muted}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="20" letter-spacing="4">${escapeXml(leftLabel)}</text>
      <text x="${1080 - padX}" y="132" text-anchor="end" fill="${t.muted}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="20" letter-spacing="4">${escapeXml(rightLabel)}</text>

      ${accentBar}
      ${quoteMark}

      <foreignObject x="${padX}" y="${padY}" width="${innerWidth}" height="${innerHeight}">
        ${contentDiv}
      </foreignObject>

      <text x="${padX}" y="1230" fill="${t.muted}" font-family="'IBM Plex Mono', 'IBM Plex Sans Thai', monospace" font-size="19" letter-spacing="2">${username}</text>
      ${swipe}
    </svg>
  `;
}

function currentSvg(index) {
  if (state.mode === "text") {
    return createTextSvg(state.textOnly.slides[index], index);
  }
  return createJourneySvg(state.slides[index], index);
}

function activeIndex() {
  return state.mode === "text" ? state.textOnly.activePage : state.activeSlide;
}

function totalSlides() {
  return state.mode === "text" ? state.textOnly.pages : state.slides.length;
}

function renderSlideList() {
  slideList.innerHTML = "";
  const template = document.getElementById("slide-item-template");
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
      node.querySelector(".slide-item-meta").textContent = TEMPLATES[state.textOnly.template].name;
    } else {
      const slide = state.slides[index];
      node.querySelector(".slide-item-title").textContent = slide.title;
      node.querySelector(".slide-item-meta").textContent = slide.type;
    }

    node.addEventListener("click", () => {
      if (state.mode === "text") {
        state.textOnly.activePage = index;
      } else {
        state.activeSlide = index;
      }
      render();
    });
    slideList.appendChild(node);
  }

  slideCount.textContent = `${active + 1} / ${total}`;
}

function renderJourneyEditor() {
  editorForm.innerHTML = "";
  const template = document.getElementById("field-template");
  const slide = state.slides[state.activeSlide];

  FIELD_CONFIG.forEach(([key, label]) => {
    const node = template.content.firstElementChild.cloneNode(true);
    const input = node.querySelector(".field-input");
    node.querySelector(".field-label").textContent = label;
    input.value = slide[key];
    input.rows = key === "body" ? 5 : 2;
    input.addEventListener("input", (event) => {
      slide[key] = event.target.value;
      renderPreview();
      renderSlideList();
      saveState();
    });
    editorForm.appendChild(node);
  });
}

let suppressEditorInput = false;

function renderTextEditor() {
  const slide = state.textOnly.slides[state.textOnly.activePage];
  const t = TEMPLATES[state.textOnly.template];

  suppressEditorInput = true;
  textEditor.innerHTML = slide?.html || "";
  suppressEditorInput = false;

  textEditor.style.fontFamily = t.fontFamily;

  const baseSize = autoFitFontSize(t, slide.html);
  fontSizeSlider.value = String(baseSize);
  fontSizeValue.textContent = `${baseSize}px`;
  fontSizeValue.classList.remove("is-auto");
  if (fontFamilySelect) fontFamilySelect.value = "";
  savedSelectionRange = null;

  headerLeftInput.value = slide.headerLeft || "";
  headerLeftInput.placeholder = defaultHeaderLeft(state.textOnly.activePage, state.textOnly.pages);
  headerRightInput.value = slide.headerRight || "";
  headerRightInput.placeholder = defaultHeaderRight(state.textOnly.template);

  textPageTabs.innerHTML = "";
  for (let i = 0; i < state.textOnly.pages; i += 1) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "text-page-tab";
    btn.textContent = `Page ${i + 1}`;
    btn.classList.toggle("is-active", i === state.textOnly.activePage);
    btn.addEventListener("click", () => {
      state.textOnly.activePage = i;
      render();
    });
    textPageTabs.appendChild(btn);
  }

  textPageLabel.textContent = `Page ${state.textOnly.activePage + 1} / ${state.textOnly.pages}`;
}

let saveTimer = null;

function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: state.mode,
        username: state.username,
        theme: state.theme,
        slides: state.slides,
        activeSlide: state.activeSlide,
        textOnly: state.textOnly,
      }),
    }).catch(() => {});
  }, 400);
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
      const t = saved.textOnly;
      if (TEMPLATES[t.template]) state.textOnly.template = t.template;
      if (t.pages === 1 || t.pages === 2) state.textOnly.pages = t.pages;
      if (Array.isArray(t.slides)) {
        state.textOnly.slides = [0, 1].map((i) => ({
          html: sanitizeHtml(t.slides[i]?.html || ""),
          headerLeft: typeof t.slides[i]?.headerLeft === "string" ? t.slides[i].headerLeft : "",
          headerRight: typeof t.slides[i]?.headerRight === "string" ? t.slides[i].headerRight : "",
          fontSize: typeof t.slides[i]?.fontSize === "number" ? t.slides[i].fontSize : null,
        }));
      }
      state.textOnly.activePage = Math.min(t.activePage ?? 0, state.textOnly.pages - 1);
    }
  } catch (_) {}
}

function renderPreview() {
  const idx = activeIndex();
  slideCanvas.innerHTML = currentSvg(idx);

  if (state.mode === "text") {
    const t = TEMPLATES[state.textOnly.template];
    slideTypeLabel.textContent = `${t.name} · Page ${idx + 1}`;
    themeLabel.textContent = t.name;
  } else {
    slideTypeLabel.textContent = state.slides[idx].type;
    themeLabel.textContent = state.theme;
  }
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

async function svgToPngDataUrl(svgMarkup) {
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (_) {}
  }

  const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function triggerDownload(dataUrl, fileName) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  link.click();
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
    const zip = new JSZip();
    const total = totalSlides();
    for (let index = 0; index < total; index += 1) {
      const svgMarkup = currentSvg(index);
      const dataUrl = await svgToPngDataUrl(svgMarkup);
      const base64 = dataUrl.split(",")[1];
      zip.file(`slide-${String(index + 1).padStart(2, "0")}.png`, base64, { base64: true });
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = state.mode === "text" ? "carousel-text.zip" : "carousel.zip";
    link.click();
    URL.revokeObjectURL(url);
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

let savedSelectionRange = null;

function rememberSelection() {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  if (!textEditor.contains(sel.anchorNode)) return;
  const range = sel.getRangeAt(0);
  if (range.collapsed) return;
  savedSelectionRange = range.cloneRange();
}

function restoreSelection() {
  if (!savedSelectionRange) return false;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(savedSelectionRange);
  return true;
}

textEditor.addEventListener("mouseup", rememberSelection);
textEditor.addEventListener("keyup", rememberSelection);

function wrapSelectionWithStyle(styles) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  if (!textEditor.contains(sel.anchorNode)) return false;
  const range = sel.getRangeAt(0);
  if (range.collapsed) return false;

  const span = document.createElement("span");
  for (const [k, v] of Object.entries(styles)) {
    span.style.setProperty(k, v);
  }

  try {
    range.surroundContents(span);
  } catch (_) {
    const contents = range.extractContents();
    span.appendChild(contents);
    range.insertNode(span);
  }

  sel.removeAllRanges();
  const newRange = document.createRange();
  newRange.selectNodeContents(span);
  sel.addRange(newRange);
  savedSelectionRange = newRange.cloneRange();
  return true;
}

function clearStylePropFromSelection(prop) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  if (!textEditor.contains(sel.anchorNode)) return false;
  const range = sel.getRangeAt(0);
  if (range.collapsed) return false;

  let changed = false;
  const spans = Array.from(textEditor.querySelectorAll(`span[style*="${prop}"]`));
  for (const span of spans) {
    if (!range.intersectsNode(span)) continue;
    span.style.removeProperty(prop);
    if (!span.getAttribute("style") || span.getAttribute("style").trim() === "") {
      const parent = span.parentNode;
      while (span.firstChild) parent.insertBefore(span.firstChild, span);
      parent.removeChild(span);
    }
    changed = true;
  }
  return changed;
}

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
  restoreSelection();
  if (wrapSelectionWithStyle({ "font-size": `${next}px` })) {
    commitTextEdit();
  }
});

fontSizeAutoBtn.addEventListener("mousedown", (e) => e.preventDefault());
fontSizeAutoBtn.addEventListener("click", () => {
  textEditor.focus();
  restoreSelection();
  if (clearStylePropFromSelection("font-size")) {
    commitTextEdit();
  }
});

fontFamilySelect.addEventListener("mousedown", rememberSelection);
fontFamilySelect.addEventListener("change", () => {
  const key = fontFamilySelect.value;
  textEditor.focus();
  restoreSelection();
  let changed = false;
  if (!key) {
    changed = clearStylePropFromSelection("font-family");
  } else if (FONT_FAMILIES[key]) {
    changed = wrapSelectionWithStyle({ "font-family": FONT_FAMILIES[key] });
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
