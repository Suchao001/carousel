export function htmlToPlainText(html) {
  return (html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .trim();
}

export function textSlidesToClipboardText(textOnly) {
  return textOnly.slides
    .slice(0, textOnly.pages)
    .map((slide, index) => `— Page ${index + 1} —\n${htmlToPlainText(slide.html)}`)
    .join("\n\n");
}

export function journeySlidesToClipboardText(slides) {
  return slides
    .map((slide, index) => [
      `— ${String(index + 1).padStart(2, "0")} / ${slide.chapter} —`,
      slide.title,
      slide.body,
      slide.footer,
    ].join("\n"))
    .join("\n\n");
}
