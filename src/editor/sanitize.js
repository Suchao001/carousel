export function sanitizeHtml(rawHtml) {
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
