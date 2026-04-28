export function attachUiHandlers({
  copyAllButton,
  currentSvg,
  downloadAllButton,
  downloadCurrentButton,
  exportSlidesZip,
  getActiveIndex,
  getCurrentDownloadFileName,
  getZipFileName,
  jsZip,
  pageToggle,
  render,
  saveState,
  slideTextSnapshot,
  state,
  textPageCountInput,
  svgToPngDataUrl,
  templateGrid,
  templates,
  totalSlides,
  triggerDownload,
  usernameInput,
}) {
  function makeEmptyTextSlide() {
    return {
      html: "",
      headerLeft: "",
      headerRight: "",
      fontSize: null,
      blockSizes: { h1: null, h2: null, h3: null, p: null },
    };
  }

  function resizeTextPages(targetCount) {
    const nextCount = Math.max(1, Math.min(20, targetCount));
    state.textOnly.pages = nextCount;

    while (state.textOnly.slides.length < nextCount) {
      state.textOnly.slides.push(makeEmptyTextSlide());
    }

    state.textOnly.slides = state.textOnly.slides.slice(0, nextCount);
    if (state.textOnly.activePage >= nextCount) state.textOnly.activePage = nextCount - 1;
  }

  async function downloadSlide(index) {
    const svgMarkup = currentSvg(index, { exportSafe: true });
    const dataUrl = await svgToPngDataUrl(svgMarkup);
    triggerDownload(dataUrl, getCurrentDownloadFileName(index));
  }

  downloadCurrentButton.addEventListener("click", async () => {
    downloadCurrentButton.disabled = true;
    downloadCurrentButton.textContent = "Preparing...";
    try {
      await downloadSlide(getActiveIndex());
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
        fileName: getZipFileName(),
        totalSlides: totalSlides(),
        zipFactory: jsZip,
      });
    } finally {
      downloadAllButton.disabled = false;
      downloadAllButton.textContent = "Download all";
    }
  });

  copyAllButton.addEventListener("click", async () => {
    const text = slideTextSnapshot();
    try {
      await navigator.clipboard.writeText(text);
      copyAllButton.textContent = "Copied!";
      setTimeout(() => {
        copyAllButton.textContent = "Copy all to clipboard";
      }, 2000);
    } catch {
      copyAllButton.textContent = "Failed — try again";
      setTimeout(() => {
        copyAllButton.textContent = "Copy all to clipboard";
      }, 2500);
    }
  });

  usernameInput.addEventListener("input", () => {
    state.username = usernameInput.value;
    render();
    saveState();
  });

  templateGrid.addEventListener("click", (event) => {
    const chip = event.target.closest(".template-chip");
    if (!chip) return;
    const template = chip.dataset.template;
    if (!templates[template]) return;
    state.textOnly.template = template;
    render();
    saveState();
  });

  pageToggle.addEventListener("submit", (event) => {
    event.preventDefault();
    resizeTextPages(Number(textPageCountInput?.value || state.textOnly.pages));
    render();
    saveState();
  });
}
