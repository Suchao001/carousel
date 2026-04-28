let embeddedFontCssPromise = null;

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, offset + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

function guessFontMime(url) {
  if (url.endsWith(".woff2")) return "font/woff2";
  if (url.endsWith(".woff")) return "font/woff";
  if (url.endsWith(".ttf")) return "font/ttf";
  if (url.endsWith(".otf")) return "font/otf";
  return "application/octet-stream";
}

async function loadEmbeddedFontCss() {
  if (embeddedFontCssPromise) return embeddedFontCssPromise;

  embeddedFontCssPromise = (async () => {
    const links = Array.from(document.querySelectorAll('link[rel="stylesheet"][href*="fonts.googleapis.com"]'));
    if (links.length === 0) return "";

    const cssChunks = await Promise.all(
      links.map(async (link) => {
        try {
          const response = await fetch(link.href, { mode: "cors" });
          if (!response.ok) return "";
          return await response.text();
        } catch (_) {
          return "";
        }
      }),
    );

    const rawCss = cssChunks.filter(Boolean).join("\n");
    if (!rawCss) return "";

    const fontUrls = [...rawCss.matchAll(/url\(([^)]+)\)/g)]
      .map((match) => match[1].trim().replace(/^["']|["']$/g, ""))
      .filter((url) => /^https?:\/\//i.test(url));

    const uniqueUrls = [...new Set(fontUrls)];
    if (uniqueUrls.length === 0) return rawCss;

    const urlMap = new Map();
    await Promise.all(
      uniqueUrls.map(async (url) => {
        try {
          const response = await fetch(url, { mode: "cors" });
          if (!response.ok) return;
          const buffer = await response.arrayBuffer();
          const mime = response.headers.get("content-type") || guessFontMime(url);
          urlMap.set(url, `url("data:${mime};base64,${arrayBufferToBase64(buffer)}")`);
        } catch (_) {}
      }),
    );

    return rawCss.replace(/url\(([^)]+)\)/g, (full, rawUrl) => {
      const url = rawUrl.trim().replace(/^["']|["']$/g, "");
      return urlMap.get(url) || full;
    });
  })();

  return embeddedFontCssPromise;
}

function injectFontCss(svgMarkup, fontCss) {
  if (!fontCss) return svgMarkup;
  const safeCss = fontCss.replace(/<\/style/gi, "<\\/style");
  const styleBlock = `<defs><style type="text/css"><![CDATA[\n${safeCss}\n]]></style></defs>`;
  return svgMarkup.replace(/<svg\b([^>]*)>/, `<svg$1>${styleBlock}`);
}

export async function svgToPngDataUrl(svgMarkup) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch (_) {}
  }

  const fontCss = await loadEmbeddedFontCss();
  const exportMarkup = injectFontCss(svgMarkup, fontCss);
  const svgBlob = new Blob([exportMarkup], { type: "image/svg+xml;charset=utf-8" });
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

export function triggerDownload(dataUrl, fileName) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  link.click();
}
