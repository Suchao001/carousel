import { svgToPngDataUrl } from "./png.js";

export async function exportSlidesZip({
  currentSvg,
  fileName,
  totalSlides,
  zipFactory,
}) {
  const zip = new zipFactory();
  for (let index = 0; index < totalSlides; index += 1) {
    const svgMarkup = currentSvg(index, { exportSafe: true });
    const dataUrl = await svgToPngDataUrl(svgMarkup);
    const base64 = dataUrl.split(",")[1];
    zip.file(`slide-${String(index + 1).padStart(2, "0")}.png`, base64, { base64: true });
  }

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
