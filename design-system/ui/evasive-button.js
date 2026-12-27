/**
 * Lovable Design System — Bounded Evasive Button Controller
 * Works across desktop hover (pointerenter) and mobile tap (pointerdown/click)
 * while remaining strictly inside a safe container bounding box and avoiding sibling elements.
 */

const DEFAULT_DODGE_MESSAGES = [
  "Are you sure?",
  "Think again 🥺",
  "Nice try!",
  "Wrong button!",
  "Try the glowing one 💕",
  "Still no luck 😉",
];

function rectsOverlap(a, b, margin = 12) {
  return !(
    a.right + margin < b.left ||
    a.left - margin > b.right ||
    a.bottom + margin < b.top ||
    a.top - margin > b.bottom
  );
}

/**
 * Makes a button playfully dodge cursor hover and touch taps within a safe stage.
 * @param {HTMLElement} buttonEl
 * @param {{
 *   containerEl?: HTMLElement | null,
 *   avoidEl?: HTMLElement | null,
 *   messages?: string[],
 *   shrinkStep?: number,
 *   minScale?: number,
 *   padding?: number,
 *   onDodge?: (info: { count: number, scale: number, message: string }) => void
 * }} [options]
 */
export function createEvasiveButton(buttonEl, options = {}) {
  const {
    containerEl = buttonEl.parentElement,
    avoidEl = null,
    shrinkStep = 0.045,
    minScale = 0.72,
    padding = 16,
    onDodge = null,
  } = options;

  let messages = Array.isArray(options.messages) && options.messages.length
    ? [...options.messages]
    : [...DEFAULT_DODGE_MESSAGES];

  const stageEl = containerEl || buttonEl.parentElement || document.body;
  if (window.getComputedStyle(stageEl).position === "static") {
    stageEl.style.position = "relative";
  }

  let initialLabel = buttonEl.textContent || "No";
  let placeholderEl = null;
  let originalParent = null;
  let nextSibling = null;
  let currentX = 0;
  let currentY = 0;
  let scale = 1;
  let dodgeCount = 0;
  let isDetached = false;

  function ensureDetachedAtCurrentSpot() {
    if (isDetached) return;
    isDetached = true;

    const stageRect = stageEl.getBoundingClientRect();
    const btnRect = buttonEl.getBoundingClientRect();
    const startX = btnRect.left - stageRect.left - stageEl.clientLeft;
    const startY = btnRect.top - stageRect.top - stageEl.clientTop;

    originalParent = buttonEl.parentElement;
    nextSibling = buttonEl.nextSibling;

    placeholderEl = document.createElement("span");
    placeholderEl.setAttribute("aria-hidden", "true");
    placeholderEl.style.display = "inline-block";
    placeholderEl.style.width = `${btnRect.width}px`;
    placeholderEl.style.height = `${btnRect.height}px`;
    placeholderEl.style.visibility = "hidden";
    placeholderEl.style.pointerEvents = "none";
    placeholderEl.style.flexShrink = "0";

    if (originalParent) {
      originalParent.insertBefore(placeholderEl, buttonEl);
    }
    if (buttonEl.parentElement !== stageEl) {
      stageEl.appendChild(buttonEl);
    }

    currentX = startX;
    currentY = startY;

    buttonEl.style.transition = "none";
    buttonEl.style.position = "absolute";
    buttonEl.style.left = "0px";
    buttonEl.style.top = "0px";
    buttonEl.style.margin = "0";
    buttonEl.style.transformOrigin = "top left";
    buttonEl.style.willChange = "transform";
    buttonEl.style.maxWidth = `calc(100% - ${padding * 2}px)`;
    buttonEl.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) scale(1)`;

    // Force style flush so the upcoming dodge smoothly animates from startX/startY.
    void buttonEl.offsetWidth;
    buttonEl.style.transition =
      "transform 260ms var(--ds-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)), opacity 180ms ease";
  }

  function findSafeTarget(pointerX, pointerY) {
    const stageRect = stageEl.getBoundingClientRect();
    const innerLeft = stageRect.left + stageEl.clientLeft;
    const innerTop = stageRect.top + stageEl.clientTop;
    const stageW = stageEl.clientWidth;
    const stageH = stageEl.clientHeight;

    const scaledW = buttonEl.offsetWidth * scale;
    const scaledH = buttonEl.offsetHeight * scale;

    const vpMinX = 12 - innerLeft;
    const vpMaxX = window.innerWidth - 12 - scaledW - innerLeft;
    const vpMinY = 12 - innerTop;
    const vpMaxY = window.innerHeight - 12 - scaledH - innerTop;

    const rawMinX = Math.max(padding, vpMinX);
    const rawMaxX = Math.min(stageW - padding - scaledW, vpMaxX);
    const rawMinY = Math.max(padding, vpMinY);
    const rawMaxY = Math.min(stageH - padding - scaledH, vpMaxY);

    const minX = Math.min(rawMinX, Math.max(padding, stageW - padding - scaledW));
    const maxX = Math.max(minX, rawMaxX);
    const minY = Math.min(rawMinY, Math.max(padding, stageH - padding - scaledH));
    const maxY = Math.max(minY, rawMaxY);

    let avoidLocal = null;
    if (avoidEl) {
      const a = avoidEl.getBoundingClientRect();
      avoidLocal = {
        left: a.left - innerLeft,
        top: a.top - innerTop,
        right: a.right - innerLeft,
        bottom: a.bottom - innerTop,
      };
    }

    const pointerLocalX = typeof pointerX === "number" ? pointerX - innerLeft : null;
    const pointerLocalY = typeof pointerY === "number" ? pointerY - innerTop : null;

    let best = { x: minX, y: minY };
    let bestScore = -Infinity;

    for (let i = 0; i < 36; i++) {
      const x = minX + Math.random() * Math.max(1, maxX - minX);
      const y = minY + Math.random() * Math.max(1, maxY - minY);

      const candidate = {
        left: x,
        top: y,
        right: x + scaledW,
        bottom: y + scaledH,
      };

      const overlaps = avoidLocal ? rectsOverlap(candidate, avoidLocal, 14) : false;
      const centerX = x + scaledW / 2;
      const centerY = y + scaledH / 2;
      const distCurrent = Math.hypot(x - currentX, y - currentY);
      const distPointer =
        pointerLocalX !== null && pointerLocalY !== null
          ? Math.hypot(centerX - pointerLocalX, centerY - pointerLocalY)
          : distCurrent;

      const score = (overlaps ? -10000 : 0) + distCurrent * 0.75 + distPointer * 0.9;
      if (score > bestScore) {
        bestScore = score;
        best = { x, y };
      }
    }

    return best;
  }

  function dodge(event) {
    ensureDetachedAtCurrentSpot();

    const message = messages[dodgeCount % messages.length];
    dodgeCount += 1;
    scale = Math.max(minScale, 1 - dodgeCount * shrinkStep);
    buttonEl.textContent = message;

    const pointerX = event?.clientX ?? event?.touches?.[0]?.clientX;
    const pointerY = event?.clientY ?? event?.touches?.[0]?.clientY;

    const target = findSafeTarget(pointerX, pointerY);
    currentX = target.x;
    currentY = target.y;
    buttonEl.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;

    onDodge?.({ count: dodgeCount, scale, message });
  }

  function handlePointerEnter(event) {
    if (event.pointerType === "mouse" || !event.pointerType) {
      dodge(event);
    }
  }

  function handlePointerDown(event) {
    if (event.pointerType !== "mouse") {
      event.preventDefault();
      dodge(event);
    }
  }

  function handleClick(event) {
    event.preventDefault();
    dodge(event);
  }

  function reset(nextInitialLabel = initialLabel) {
    initialLabel = nextInitialLabel;
    currentX = 0;
    currentY = 0;
    scale = 1;
    dodgeCount = 0;
    buttonEl.textContent = nextInitialLabel;
    buttonEl.style.transition = "";
    buttonEl.style.position = "";
    buttonEl.style.left = "";
    buttonEl.style.top = "";
    buttonEl.style.margin = "";
    buttonEl.style.transformOrigin = "";
    buttonEl.style.willChange = "";
    buttonEl.style.maxWidth = "";
    buttonEl.style.transform = "";

    if (isDetached) {
      isDetached = false;
      if (placeholderEl && placeholderEl.parentElement) {
        placeholderEl.replaceWith(buttonEl);
      } else if (originalParent) {
        originalParent.insertBefore(buttonEl, nextSibling);
      }
      placeholderEl = null;
    }
  }

  function setMessages(nextMessages) {
    if (Array.isArray(nextMessages) && nextMessages.length > 0) {
      messages = [...nextMessages];
    }
  }

  function destroy() {
    reset(initialLabel);
    buttonEl.removeEventListener("pointerenter", handlePointerEnter);
    buttonEl.removeEventListener("pointerdown", handlePointerDown);
    buttonEl.removeEventListener("click", handleClick);
  }

  buttonEl.addEventListener("pointerenter", handlePointerEnter);
  buttonEl.addEventListener("pointerdown", handlePointerDown);
  buttonEl.addEventListener("click", handleClick);

  return { dodge, reset, setMessages, destroy };
}
