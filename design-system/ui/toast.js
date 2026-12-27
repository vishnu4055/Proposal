/**
 * Lovable Design System — Accessible Toast Notifications
 */

let containerEl = null;

function ensureToastContainer() {
  if (containerEl && document.body.contains(containerEl)) {
    return containerEl;
  }
  containerEl = document.createElement("div");
  containerEl.className = "ds-toast-container";
  containerEl.setAttribute("role", "status");
  containerEl.setAttribute("aria-live", "polite");
  document.body.appendChild(containerEl);
  return containerEl;
}

/**
 * Displays a temporary toast message at the bottom center of the viewport.
 * @param {string} message
 * @param {{ variant?: "default" | "accent", duration?: number }} [options]
 */
export function showToast(message, options = {}) {
  const { variant = "default", duration = 2600 } = options;
  const host = ensureToastContainer();

  const toast = document.createElement("div");
  toast.className = variant === "accent" ? "ds-toast ds-toast--accent" : "ds-toast";
  toast.textContent = message;

  host.appendChild(toast);

  window.setTimeout(() => {
    toast.classList.add("is-leaving");
    window.setTimeout(() => {
      toast.remove();
    }, 200);
  }, duration);
}
