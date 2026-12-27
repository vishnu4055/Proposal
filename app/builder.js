/**
 * Couple Proposal Studio — Builder Controller
 * Manages form state, starter templates, live preview iframe sync, QR sharing, and HTML export.
 */

import { THEME_PRESETS, applyTheme } from "../design-system/ui/theme.js";
import { showToast } from "../design-system/ui/toast.js";
import { createModal } from "../design-system/ui/modal.js";
import { ARTWORK_PRESETS, DEFAULT_PROPOSAL, PROPOSAL_TEMPLATES } from "./presets.js";
import { encodeProposal, normalizeProposal } from "./codec.js";
import { createQrSvg } from "./qr.js";
import { downloadStandaloneProposal } from "./exporter.js";

const DRAFT_STORAGE_KEY = "proposal-studio-draft-v1";

const formEl = document.getElementById("proposal-form");
const templatePillsEl = document.getElementById("template-pills");
const themeGridEl = document.getElementById("studio-theme-grid");
const artworkSelectEl = document.getElementById("input-artwork");
const previewFrame = document.getElementById("preview-frame");
const workspaceEl = document.getElementById("studio-workspace");
const mobileTabsEl = document.getElementById("mobile-tab-toggle");
const viewportToggleEl = document.getElementById("viewport-toggle");

const shareModal = createModal(document.getElementById("share-modal-backdrop"));
const shareQrBox = document.getElementById("share-qr-box");
const shareUrlInput = document.getElementById("share-url-input");
const shareUrlStats = document.getElementById("share-url-stats");
const visitShareLink = document.getElementById("visit-share-url-link");

let state = loadInitialDraft();
let activeTemplateId = "classic-romance";
let previewLoaded = false;

function loadInitialDraft() {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      return normalizeProposal(JSON.parse(raw));
    }
  } catch {
    // Ignore invalid stored draft.
  }
  return normalizeProposal(DEFAULT_PROPOSAL);
}

function saveDraft(proposal) {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(proposal));
  } catch {
    // Ignore storage quota issues.
  }
}

function renderTemplatePills() {
  const existingLabel = templatePillsEl.querySelector(".ds-hint");
  templatePillsEl.replaceChildren();
  if (existingLabel) templatePillsEl.appendChild(existingLabel);

  for (const tpl of PROPOSAL_TEMPLATES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = tpl.id === activeTemplateId ? "ds-btn ds-btn--soft ds-btn--sm ds-btn--pill" : "ds-btn ds-btn--secondary ds-btn--sm ds-btn--pill";
    btn.textContent = tpl.label;
    btn.addEventListener("click", () => {
      activeTemplateId = tpl.id;
      state = normalizeProposal(tpl.data);
      saveDraft(state);
      hydrateFormFromState();
      renderTemplatePills();
      syncPreview();
      showToast(`Loaded "${tpl.label}" template`);
    });
    templatePillsEl.appendChild(btn);
  }
}

function renderArtworkOptions() {
  artworkSelectEl.replaceChildren();
  for (const art of ARTWORK_PRESETS) {
    const opt = document.createElement("option");
    opt.value = art.id;
    opt.textContent = art.label;
    artworkSelectEl.appendChild(opt);
  }
}

function renderThemeOptions() {
  themeGridEl.replaceChildren();
  for (const preset of THEME_PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "studio-theme-option";
    btn.setAttribute("aria-pressed", String(state.theme === preset.id));

    const swatch = document.createElement("span");
    swatch.className = "studio-theme-swatch";
    swatch.style.background = `linear-gradient(135deg, ${preset.swatch[1]}, ${preset.swatch[2]})`;

    const name = document.createElement("span");
    name.textContent = preset.label;

    btn.append(swatch, name);
    btn.addEventListener("click", () => {
      state.theme = preset.id;
      saveDraft(state);
      applyTheme(state.theme);
      renderThemeOptions();
      syncPreview();
    });
    themeGridEl.appendChild(btn);
  }
}

function hydrateFormFromState() {
  formEl.elements.senderName.value = state.senderName;
  formEl.elements.partnerName.value = state.partnerName;
  formEl.elements.badge.value = state.badge;
  formEl.elements.artwork.value = state.artwork;
  formEl.elements.photoUrl.value = state.photoUrl;
  formEl.elements.headline.value = state.headline;
  formEl.elements.message.value = state.message;
  formEl.elements.yesLabel.value = state.yesLabel;
  formEl.elements.noLabel.value = state.noLabel;
  formEl.elements.dodgeMessages.value = state.dodgeMessages.join("\n");
  formEl.elements.celebrationTitle.value = state.celebrationTitle;
  formEl.elements.celebrationMessage.value = state.celebrationMessage;
  formEl.elements.soundEnabled.checked = state.soundEnabled;

  applyTheme(state.theme);
  renderThemeOptions();
}

function readStateFromForm() {
  const dodgeLines = formEl.elements.dodgeMessages.value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  state = normalizeProposal({
    ...state,
    senderName: formEl.elements.senderName.value,
    partnerName: formEl.elements.partnerName.value,
    badge: formEl.elements.badge.value,
    artwork: formEl.elements.artwork.value,
    photoUrl: formEl.elements.photoUrl.value,
    headline: formEl.elements.headline.value,
    message: formEl.elements.message.value,
    yesLabel: formEl.elements.yesLabel.value,
    noLabel: formEl.elements.noLabel.value,
    dodgeMessages: dodgeLines.length ? dodgeLines : undefined,
    celebrationTitle: formEl.elements.celebrationTitle.value,
    celebrationMessage: formEl.elements.celebrationMessage.value,
    soundEnabled: formEl.elements.soundEnabled.checked,
  });

  saveDraft(state);
}

function syncPreview() {
  if (!previewLoaded || !previewFrame.contentWindow) return;
  previewFrame.contentWindow.postMessage(
    { type: "PROPOSAL_PREVIEW_UPDATE", payload: state },
    window.location.origin
  );
}

async function buildShareUrl() {
  readStateFromForm();
  const token = await encodeProposal(state);
  const url = new URL("./proposal.html", window.location.href);
  url.hash = `d=${token}`;
  return url.href;
}

async function openShareDialog() {
  const url = await buildShareUrl();
  shareUrlInput.value = url;
  visitShareLink.href = url;
  shareUrlStats.textContent = `Link length: ${url.length} characters • Ready for WhatsApp, iMessage, and Instagram`;

  shareQrBox.replaceChildren();
  const qrSvg = createQrSvg(url, { sizePx: 196 });
  if (qrSvg) {
    shareQrBox.appendChild(qrSvg);
  } else {
    const note = document.createElement("p");
    note.className = "ds-hint";
    note.textContent = "Message is long for QR encoding — copy the shareable URL below instead.";
    shareQrBox.appendChild(note);
  }

  shareModal.open();
}

// Event Wiring
formEl.addEventListener("input", () => {
  readStateFromForm();
  syncPreview();
});

formEl.addEventListener("change", () => {
  readStateFromForm();
  syncPreview();
});

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  await openShareDialog();
});

document.getElementById("header-share-btn").addEventListener("click", openShareDialog);

document.getElementById("copy-share-url-btn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(shareUrlInput.value);
    showToast("Proposal link copied to clipboard!", { variant: "accent" });
  } catch {
    shareUrlInput.select();
    showToast("Link selected — press Ctrl+C / Cmd+C to copy.");
  }
});

document.getElementById("export-html-btn").addEventListener("click", () => {
  readStateFromForm();
  downloadStandaloneProposal(state);
  showToast("Standalone HTML keepsake downloaded!", { variant: "accent" });
});

document.getElementById("modal-export-btn").addEventListener("click", () => {
  readStateFromForm();
  downloadStandaloneProposal(state);
  showToast("Standalone HTML keepsake downloaded!", { variant: "accent" });
});

document.getElementById("reset-preview-btn").addEventListener("click", () => {
  previewFrame.contentWindow?.postMessage(
    { type: "PROPOSAL_PREVIEW_RESET" },
    window.location.origin
  );
  showToast("Preview finale reset");
});

document.getElementById("open-fullscreen-btn").addEventListener("click", async () => {
  const url = await buildShareUrl();
  window.open(url, "_blank", "noopener");
});

viewportToggleEl.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-viewport]");
  if (!btn) return;
  const mode = btn.getAttribute("data-viewport");
  previewFrame.classList.toggle("is-mobile", mode === "mobile");

  for (const item of viewportToggleEl.querySelectorAll(".ds-segmented__item")) {
    const active = item === btn;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-pressed", String(active));
  }
});

mobileTabsEl.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-tab]");
  if (!btn) return;
  const tab = btn.getAttribute("data-tab");
  workspaceEl.setAttribute("data-mobile-tab", tab);

  for (const item of mobileTabsEl.querySelectorAll(".ds-segmented__item")) {
    const active = item === btn;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-pressed", String(active));
  }
});

previewFrame.addEventListener("load", () => {
  previewLoaded = true;
  syncPreview();
});

// Initialize Studio
renderArtworkOptions();
renderTemplatePills();
hydrateFormFromState();
