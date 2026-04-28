export function createSelectionManager(textEditor) {
  let savedSelectionRange = null;

  function nodeSummary(node) {
    if (!node) return null;
    if (node.nodeType === Node.TEXT_NODE) {
      return {
        type: "text",
        text: (node.textContent || "").slice(0, 80),
        parent: node.parentElement?.tagName || null,
      };
    }
    return {
      type: "element",
      tag: node.tagName || null,
      text: (node.textContent || "").slice(0, 80),
    };
  }

  function isRangeInsideEditor(range) {
    if (!range) return false;
    return textEditor.contains(range.startContainer) && textEditor.contains(range.endContainer);
  }

  function describeRange(range) {
    if (!range) return null;
    return {
      collapsed: range.collapsed,
      text: range.toString(),
      startOffset: range.startOffset,
      endOffset: range.endOffset,
      startNode: nodeSummary(range.startContainer),
      endNode: nodeSummary(range.endContainer),
      commonAncestor: nodeSummary(range.commonAncestorContainer),
      insideEditor: isRangeInsideEditor(range),
    };
  }

  function activeRange() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (!range.collapsed && isRangeInsideEditor(range)) return range;
    }
    if (savedSelectionRange && !savedSelectionRange.collapsed && isRangeInsideEditor(savedSelectionRange)) {
      return savedSelectionRange.cloneRange();
    }
    return null;
  }

  function rememberSelection() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    if (!textEditor.contains(sel.anchorNode)) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) return;
    savedSelectionRange = range.cloneRange();
  }

  function restoreSelection() {
    if (!savedSelectionRange || !isRangeInsideEditor(savedSelectionRange)) return false;
    textEditor.focus();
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
    const range = activeRange();
    if (!sel || !range) return false;

    if (!textEditor.contains(range.commonAncestorContainer)) {
      return false;
    }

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
    const range = activeRange();
    if (!range) return false;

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
    activeRange,
    clearSavedSelection,
    clearStylePropFromSelection,
    describeRange,
    getSavedSelectionRange: () => (savedSelectionRange ? savedSelectionRange.cloneRange() : null),
    rememberSelection,
    restoreSelection,
    wrapSelectionWithStyle,
  };
}
