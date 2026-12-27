/**
 * Lovable Design System — Accessible Modal Controller
 */

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "textarea:not([disabled])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

/**
 * Creates a reusable accessible modal controller around a `.ds-modal-backdrop` element.
 * @param {HTMLElement} backdropEl
 * @param {{ onOpen?: () => void, onClose?: () => void }} [options]
 */
export function createModal(backdropEl, options = {}) {
  const { onOpen, onClose } = options;
  const dialogEl = backdropEl.querySelector(".ds-modal") || backdropEl;
  let lastFocusedEl = null;
  let openState = false;

  function getFocusable() {
    return Array.from(dialogEl.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null
    );
  }

  function handleKeyDown(event) {
    if (!openState) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === "Tab") {
      const focusables = getFocusable();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function handleClick(event) {
    if (event.target === backdropEl || event.target.closest("[data-modal-close]")) {
      close();
    }
  }

  function open() {
    if (openState) return;
    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    openState = true;
    backdropEl.classList.add("is-open");
    backdropEl.setAttribute("aria-hidden", "false");
    document.addEventListener("keydown", handleKeyDown);
    const focusables = getFocusable();
    window.requestAnimationFrame(() => {
      (focusables[0] || dialogEl).focus?.();
    });
    onOpen?.();
  }

  function close() {
    if (!openState) return;
    openState = false;
    backdropEl.classList.remove("is-open");
    backdropEl.setAttribute("aria-hidden", "true");
    document.removeEventListener("keydown", handleKeyDown);
    lastFocusedEl?.focus?.();
    onClose?.();
  }

  function isOpen() {
    return openState;
  }

  function destroy() {
    close();
    backdropEl.removeEventListener("click", handleClick);
  }

  backdropEl.addEventListener("click", handleClick);
  backdropEl.setAttribute("aria-hidden", "true");

  return { open, close, isOpen, destroy };
}
