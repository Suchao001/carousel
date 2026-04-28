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
  modeTabs,
  pageCountInput,
  pageToggle,
  render,
  renderPreview,
  resizeSlides,
  saveState,
  slideTextSnapshot,
  state,
  svgToPngDataUrl,
  templateGrid,
  templates,
  totalSlides,
  triggerDownload,
  usernameInput,
}) {
  async function downloadSlide(index) {
    const svgMarkup = currentSvg(index);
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
    renderPreview();
    saveState();
  });

  pageCountInput.form?.addEventListener("submit", (event) => {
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
    if (!templates[template]) return;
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
}
