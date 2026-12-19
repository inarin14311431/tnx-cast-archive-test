import { isLeaveConfirmed, markLeaveConfirmed } from "./leave-guard.js?v=f45217ba";

const initializedRoots = new WeakSet();
const initializedWindows = new WeakSet();

function prepareSectionToggle(toggle) {
  const section = toggle.closest?.(".sheet-section");
  if (!section) return;

  if (!toggle.classList.contains("section-toggle")) {
    toggle.classList.add("section-toggle");
  }

  if (toggle.matches(".sheet-combo-entry__header")) {
    toggle.style.paddingRight = "58px";
    toggle.style.cursor = "pointer";
    const tag = toggle.querySelector(".sheet-combo-entry__tag");
    if (tag) {
      tag.style.marginLeft = "auto";
      tag.style.marginRight = "10px";
    }
  }

  if (toggle.tagName !== "BUTTON") {
    toggle.setAttribute("role", "button");
    toggle.setAttribute("tabindex", "0");
  }

  const body = section.querySelector(":scope > .section-body");
  if (body) {
    if (!body.id && section.id) body.id = `${section.id}-body`;
    if (body.id) toggle.setAttribute("aria-controls", body.id);
  }

  toggle.setAttribute("aria-expanded", String(section.classList.contains("is-open")));
}

function toggleSection(toggle) {
  const section = toggle.closest?.(".sheet-section");
  if (!section) return;

  const isOpen = section.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(isOpen));
}

function isInternalNormalization(event) {
  return Boolean(event?.detail?.tnxInternalNormalization);
}

// Controls inside [data-sheet-transient] (snapshot labels, import/search dialogs)
// are not part of the saved cast payload, so editing them must not mark the sheet dirty.
function isTransientControl(target) {
  return Boolean(target?.closest?.("[data-sheet-transient]"));
}

export function initSheetEditorInteractions({
  root = document,
  windowRef = window,
  isLoading = () => false,
  hasUnsavedChanges = () => false,
  onEdit = () => {},
  onRestoredFromHistory = () => {},
  confirmLeave = message => windowRef.confirm?.(message) ?? true
} = {}) {
  if (!initializedRoots.has(root)) {
    initializedRoots.add(root);

    root.querySelectorAll(".section-toggle, .sheet-combo-entry__header").forEach(prepareSectionToggle);

    const handleEdit = event => {
      if (isLoading() || isInternalNormalization(event) || !event.target?.matches?.("input,select,textarea")) return;
      if (isTransientControl(event.target)) return;
      onEdit(event);
    };

    root.addEventListener("input", handleEdit);
    root.addEventListener("change", handleEdit);

    root.addEventListener("click", event => {
      const toggle = event.target?.closest?.(".section-toggle");
      if (toggle) toggleSection(toggle);

      // beforeunload does not cover every in-page navigation path (and automated /
      // same-document transitions skip it), so guard plain internal links too.
      const link = event.target?.closest?.("a[href]");
      if (!link || !hasUnsavedChanges()) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.target && link.target !== "_self") return;
      const href = link.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("javascript:")) return;
      let url;
      try { url = new URL(href, windowRef.location?.href); } catch { return; }
      if (url.origin !== windowRef.location?.origin) return;
      if (url.pathname === windowRef.location?.pathname && url.search === windowRef.location?.search) return;
      if (!confirmLeave("未保存の変更があります。このページを離れると変更は失われます。移動しますか？")) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      markLeaveConfirmed();
    });

    root.addEventListener("keydown", event => {
      const toggle = event.target?.closest?.(".section-toggle");
      if (!toggle || toggle.tagName === "BUTTON") return;
      if (event.key !== "Enter" && event.key !== " ") return;

      event.preventDefault();
      toggleSection(toggle);
    });
  }

  if (!initializedWindows.has(windowRef)) {
    initializedWindows.add(windowRef);
    windowRef.addEventListener("beforeunload", event => {
      if (!hasUnsavedChanges() || isLeaveConfirmed()) return;
      event.preventDefault();
      event.returnValue = "";
    });
    // Back/forward cache restores form values without re-running load, while the
    // save indicator may still read "保存済み". Let the editor re-mark dirty state.
    windowRef.addEventListener("pageshow", event => {
      if (event.persisted) onRestoredFromHistory();
    });
  }
}
