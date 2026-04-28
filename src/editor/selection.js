export function createSelectionManager(textEditor) {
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

  function clearSavedSelection() {
    savedSelectionRange = null;
  }

  function wrapSelectionWithStyle(styles) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return false;
    if (!textEditor.contains(sel.anchorNode)) return false;
    const range = sel.getRangeAt(0);
    if (range.collapsed) return false;

    const span = document.createElement("span");
    for (const [key, value] of Object.entries(styles)) {
      span.style.setProperty(key, value);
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

  return {
    clearSavedSelection,
    clearStylePropFromSelection,
    rememberSelection,
    restoreSelection,
    wrapSelectionWithStyle,
  };
}
