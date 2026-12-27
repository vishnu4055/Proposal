/**
 * Reference Showcase Controller
 * Imports exclusively from `../design-system/` to prove zero coupling with `app/`.
 */

import { THEME_PRESETS, applyTheme, getStoredTheme, persistTheme } from "../design-system/ui/theme.js";
import { showToast } from "../design-system/ui/toast.js";
import { createModal } from "../design-system/ui/modal.js";
import { launchConfetti } from "../design-system/ui/confetti.js";
import { createEvasiveButton } from "../design-system/ui/evasive-button.js";

const SWATCH_TOKENS = [
  { token: "--ds-bg", label: "Canvas Base" },
  { token: "--ds-surface-strong", label: "Elevated Surface" },
  { token: "--ds-accent", label: "Primary Accent" },
  { token: "--ds-accent-secondary", label: "Secondary Accent" },
  { token: "--ds-text", label: "Primary Ink" },
  { token: "--ds-text-muted", label: "Muted Ink" },
];

const themeBarEl = document.getElementById("ref-theme-bar");
const swatchesEl = document.getElementById("ref-swatches");

function renderSwatches() {
  const styles = window.getComputedStyle(document.documentElement);
  swatchesEl.replaceChildren();

  for (const item of SWATCH_TOKENS) {
    const value = styles.getPropertyValue(item.token).trim();
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ref-swatch";
    btn.title = `Copy var(${item.token})`;

    const preview = document.createElement("div");
    preview.className = "ref-swatch__color";
    preview.style.background = value;

    const labelEl = document.createElement("div");
    labelEl.className = "ds-title";
    labelEl.style.fontSize = "var(--ds-text-sm)";
    labelEl.textContent = item.label;

    const tokenEl = document.createElement("div");
    tokenEl.className = "ref-swatch__name";
    tokenEl.textContent = item.token;

    const valueEl = document.createElement("div");
    valueEl.className = "ref-swatch__val";
    valueEl.textContent = value;

    btn.append(preview, labelEl, tokenEl, valueEl);
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(`var(${item.token})`);
        showToast(`Copied var(${item.token})`, { variant: "accent" });
      } catch {
        showToast(`Token: var(${item.token})`);
      }
    });

    swatchesEl.appendChild(btn);
  }
}

function renderThemeBar(activeTheme) {
  themeBarEl.replaceChildren();

  for (const preset of THEME_PRESETS) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "ref-theme-chip";
    chip.setAttribute("aria-pressed", String(preset.id === activeTheme));

    const dots = document.createElement("span");
    dots.className = "ref-theme-dots";
    for (const color of preset.swatch) {
      const dot = document.createElement("span");
      dot.style.background = color;
      dots.appendChild(dot);
    }

    const label = document.createElement("span");
    label.textContent = preset.label;

    chip.append(dots, label);
    chip.addEventListener("click", () => {
      const next = applyTheme(preset.id);
      persistTheme(next);
      renderThemeBar(next);
      renderSwatches();
      showToast(`Theme switched to ${preset.label}`);
    });

    themeBarEl.appendChild(chip);
  }
}

// Initialize theme
const initialTheme = applyTheme(getStoredTheme());
renderThemeBar(initialTheme);
renderSwatches();

// Interactive demos
const modal = createModal(document.getElementById("demo-modal-backdrop"));
document.getElementById("demo-modal-btn").addEventListener("click", () => modal.open());

document.getElementById("demo-toast-btn").addEventListener("click", () => {
  showToast("Saved! Toast uses design-system/ui/toast.js", { variant: "accent" });
});

document.getElementById("demo-confetti-btn").addEventListener("click", (event) => {
  launchConfetti({ originEl: event.currentTarget });
});

// Segmented toggle demo
const segmented = document.getElementById("demo-segmented");
segmented.addEventListener("click", (event) => {
  const btn = event.target.closest(".ds-segmented__item");
  if (!btn) return;
  for (const item of segmented.querySelectorAll(".ds-segmented__item")) {
    const active = item === btn;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-pressed", String(active));
  }
});

// Evasive button playground
const evasiveStatus = document.getElementById("demo-evasive-status");
const demoYesBtn = document.getElementById("demo-yes-btn");
const demoNoBtn = document.getElementById("demo-no-btn");
const evasive = createEvasiveButton(demoNoBtn, {
  containerEl: document.getElementById("demo-evasive-stage"),
  avoidEl: demoYesBtn,
  onDodge: ({ count, message }) => {
    evasiveStatus.textContent = `Dodge #${count}: "${message}"`;
    const boost = Math.min(1.24, 1 + count * 0.04);
    demoYesBtn.style.transform = `scale(${boost.toFixed(2)})`;
  },
});

demoYesBtn.addEventListener("click", () => {
  launchConfetti({ originEl: demoYesBtn });
  showToast("She said YES! 💕", { variant: "accent" });
});

document.getElementById("demo-reset-evasive").addEventListener("click", () => {
  evasive.reset("No");
  demoYesBtn.style.transform = "";
  evasiveStatus.textContent = "Interactive evasive-button.js playground — hover or tap \"No\" to watch bounded physics.";
});

// Copy code snippet buttons
for (const copyBtn of document.querySelectorAll("[data-copy-target]")) {
  copyBtn.addEventListener("click", async () => {
    const targetId = copyBtn.getAttribute("data-copy-target");
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;
    try {
      await navigator.clipboard.writeText(targetEl.textContent || "");
      showToast("Snippet copied to clipboard!", { variant: "accent" });
    } catch {
      showToast("Select and copy the snippet manually.");
    }
  });
}
