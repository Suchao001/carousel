import { attachUiHandlers } from "./src/app/ui-handlers.js";
import { DEFAULT_STATE } from "./src/config/defaults.js";
import { attachTextEditorHandlers } from "./src/editor/text-handlers.js";
import { svgToPngDataUrl, triggerDownload } from "./src/export/png.js";
import { exportSlidesZip } from "./src/export/zip.js";
import { FONT_FAMILIES, TEMPLATES } from "./src/config/templates.js";
import { autoFitFontSize, createTextSvg } from "./src/render/text-svg.js";
import {
  renderPreview as renderPreviewUi,
  renderSlideList as renderSlideListUi,
  renderTextEditor as renderTextEditorUi,
} from "./src/render/ui.js";
import { createPersistence } from "./src/services/persistence.js";
import { normalizeMarkdown } from "./src/utils/markdown.js";
import { textSlidesToClipboardText } from "./src/utils/plain-text.js";

const state = JSON.parse(JSON.stringify(DEFAULT_STATE));

const appShell = document.querySelector(".app-shell");
const usernameInput = document.getElementById("username-input");
const slideList = document.getElementById("slide-list");
const slideCount = document.getElementById("slide-count");
const slideCanvas = document.getElementById("slide-canvas");
const slideTypeLabel = document.getElementById("slide-type-label");
const themeLabel = document.getElementById("theme-label");
const downloadCurrentButton = document.getElementById("download-current");
const downloadAllButton = document.getElementById("download-all");
const copyAllButton = document.getElementById("copy-all");
const templateGrid = document.getElementById("template-grid");
const templateMeta = document.getElementById("text-template-meta");
const pageToggle = document.getElementById("text-pages-toggle");
const textPageCountInput = document.getElementById("text-page-count-input");
const pagesMeta = document.getElementById("text-pages-meta");
const textEditor = document.getElementById("text-editor");
const textPageTabs = document.getElementById("text-page-tabs");
const textPageLabel = document.getElementById("text-page-label");
const formatH1Btn = document.getElementById("format-h1");
const formatH2Btn = document.getElementById("format-h2");
const formatH3Btn = document.getElementById("format-h3");
const formatParagraphBtn = document.getElementById("format-paragraph");
const formatCenterBtn = document.getElementById("format-center");
const formatBoldBtn = document.getElementById("format-bold");
const formatItalicBtn = document.getElementById("format-italic");
const formatClearBtn = document.getElementById("format-clear");
const fontFamilySelect = document.getElementById("font-family-select");
const blockSizeH1Input = document.getElementById("block-size-h1");
const blockSizeH2Input = document.getElementById("block-size-h2");
const blockSizeH3Input = document.getElementById("block-size-h3");
const blockSizePInput = document.getElementById("block-size-p");
const fontSizeSlider = document.getElementById("font-size-slider");
const fontSizeValue = document.getElementById("font-size-value");
const headerLeftInput = document.getElementById("header-left-input");
const headerRightInput = document.getElementById("header-right-input");

const { loadState, saveState, listPosts, loadPost, createPost, savePost, deletePost, serializeState, applySavedState } = createPersistence({
  state,
  templates: TEMPLATES,
});

let currentPostId = null;
const postsListContainer = document.getElementById("posts-list");
const postsCountLabel = document.getElementById("posts-count");
const postNameInput = document.getElementById("post-name-input");
const savePostBtn = document.getElementById("save-post-btn");
const newCarouselBtn = document.getElementById("new-carousel-btn");

async function refreshPostsList() {
  const posts = await listPosts();
  postsCountLabel.textContent = `${posts.length} saved`;
  postsListContainer.innerHTML = "";
  
  posts.forEach(post => {
    const item = document.createElement("div");
    item.className = "slide-item" + (currentPostId === post.id ? " is-active" : "");
    item.style.padding = "8px";
    item.style.cursor = "pointer";
    item.style.display = "flex";
    item.style.justifyContent = "space-between";
    item.style.alignItems = "center";
    
    const label = document.createElement("span");
    label.textContent = post.name || `Post ${post.id}`;
    label.style.flex = "1";
    label.onclick = () => handleLoadPost(post.id, post.name);
    
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "×";
    deleteBtn.style.background = "none";
    deleteBtn.style.border = "none";
    deleteBtn.style.color = "var(--text-muted)";
    deleteBtn.style.fontSize = "18px";
    deleteBtn.style.cursor = "pointer";
    deleteBtn.style.padding = "0 4px";
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      handleDeletePost(post.id);
    };

    item.appendChild(label);
    item.appendChild(deleteBtn);
    postsListContainer.appendChild(item);
  });
}

async function handleSavePost() {
  const name = postNameInput.value.trim() || "Untitled Carousel";
  const data = serializeState();
  
  if (currentPostId) {
    await savePost(currentPostId, name, data);
  } else {
    const res = await createPost(name, data);
    currentPostId = res.id;
  }
  
  await refreshPostsList();
  render();
}

async function handleLoadPost(id, name) {
  try {
    const saved = await loadPost(id);
    if (saved) {
      applySavedState(saved);
      currentPostId = id;
      postNameInput.value = name;
      render();
      refreshPostsList();
    }
  } catch (err) {
    console.error(err);
    alert("Failed to load post");
  }
}

async function handleDeletePost(id) {
  if (!confirm("Are you sure you want to delete this post?")) return;
  await deletePost(id);
  if (currentPostId === id) {
    currentPostId = null;
    postNameInput.value = "";
  }
  await refreshPostsList();
}

function handleNewCarousel() {
  const defaultState = JSON.parse(JSON.stringify(DEFAULT_STATE));
  state.username = defaultState.username;
  state.theme = defaultState.theme;
  state.textOnly = defaultState.textOnly;
  currentPostId = null;
  postNameInput.value = "";
  render();
  refreshPostsList();
}

savePostBtn.onclick = handleSavePost;
newCarouselBtn.onclick = handleNewCarousel;

function currentSvg(index, options = {}) {
  return createTextSvg({
    slide: state.textOnly.slides[index],
    pageIndex: index,
    templateKey: state.textOnly.template,
    totalPages: state.textOnly.pages,
    username: state.username,
    exportSafe: options.exportSafe === true,
  });
}

function activeIndex() {
  return state.textOnly.activePage;
}

function totalSlides() {
  return state.textOnly.pages;
}

function renderSlideList() {
  renderSlideListUi({
    activeIndex,
    onSelect: (index) => {
      state.textOnly.activePage = index;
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

let suppressEditorInput = false;

function renderTextEditor() {
  suppressEditorInput = true;
  renderTextEditorUi({
    autoFitFontSize,
    blockSizeInputs: {
      h1: blockSizeH1Input,
      h2: blockSizeH2Input,
      h3: blockSizeH3Input,
      p: blockSizePInput,
    },
    fontFamilySelect,
    fontSizeSlider,
    fontSizeValue,
    headerLeftInput,
    headerRightInput,
    onPageSelect: (index) => {
      state.textOnly.activePage = index;
      render();
    },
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
  for (const chip of templateGrid.querySelectorAll(".template-chip")) {
    chip.classList.toggle("is-active", chip.dataset.template === state.textOnly.template);
  }
  templateMeta.textContent = TEMPLATES[state.textOnly.template].name;
  if (textPageCountInput) textPageCountInput.value = String(state.textOnly.pages);
  pagesMeta.textContent = `${state.textOnly.pages} ${state.textOnly.pages === 1 ? "page" : "pages"}`;
}

function slideTextSnapshot() {
  return textSlidesToClipboardText(state.textOnly);
}

function render() {
  syncModeButtons();
  usernameInput.value = state.username;

  renderSlideList();
  renderTextEditor();
  renderPreview();
  saveState();
}

function commitTextEdit() {
  const slide = state.textOnly.slides[state.textOnly.activePage];
  slide.html = normalizeMarkdown(textEditor.value);
  renderPreview();
  saveState();
}

attachTextEditorHandlers({
  blockSizeInputs: {
    h1: blockSizeH1Input,
    h2: blockSizeH2Input,
    h3: blockSizeH3Input,
    p: blockSizePInput,
  },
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
  suppressEditorInputRef: () => suppressEditorInput,
  textEditor,
});

attachUiHandlers({
  copyAllButton,
  currentSvg,
  downloadAllButton,
  downloadCurrentButton,
  exportSlidesZip,
  getActiveIndex: activeIndex,
  getCurrentDownloadFileName: (index) => `carousel-text-${String(index + 1).padStart(2, "0")}.png`,
  getZipFileName: () => "carousel-text.zip",
  jsZip: JSZip,
  pageToggle,
  textPageCountInput,
  render,
  saveState,
  slideTextSnapshot,
  state,
  svgToPngDataUrl,
  templateGrid,
  templates: TEMPLATES,
  totalSlides,
  triggerDownload,
  usernameInput,
});

loadState().then(() => {
  render();
  refreshPostsList();
});
