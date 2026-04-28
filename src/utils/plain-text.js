import { markdownToPlainText } from "./markdown.js";

export function htmlToPlainText(html) {
  return markdownToPlainText(html);
}

export function textSlidesToClipboardText(textOnly) {
  return textOnly.slides
    .slice(0, textOnly.pages)
    .map((slide, index) => `— Page ${index + 1} —\n${htmlToPlainText(slide.html)}`)
    .join("\n\n");
}
