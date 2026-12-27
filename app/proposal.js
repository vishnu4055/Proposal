/**
 * Proposal Experience Controller
 * Renders either a shared compressed proposal (#d=...), demo mode, or live studio preview (?preview=1).
 */

import { applyTheme } from "../design-system/ui/theme.js";
import { createModal } from "../design-system/ui/modal.js";
import { launchConfetti } from "../design-system/ui/confetti.js";
import { createEvasiveButton } from "../design-system/ui/evasive-button.js";
import { decodeProposal, normalizeProposal } from "./codec.js";
import { createArtworkSvg, playCelebrationChime } from "./presets.js";

const stageEl = document.getElementById("proposal-stage");
const alertEl = document.getElementById("proposal-alert");
const alertTextEl = document.getElementById("proposal-alert-text");
const badgeEl = document.getElementById("proposal-badge");
const mediaEl = document.getElementById("proposal-media");
const headlineEl = document.getElementById("proposal-headline");
const messageEl = document.getElementById("proposal-message");
const signatureEl = document.getElementById("proposal-signature");
const yesBtn = document.getElementById("proposal-yes-btn");
const noBtn = document.getElementById("proposal-no-btn");
const dodgeHintEl = document.getElementById("proposal-dodge-hint");
const footerEl = document.getElementById("proposal-footer");
const celebrationTitleEl = document.getElementById("celebration-title");
const celebrationMsgEl = document.getElementById("celebration-message");
const celebrationCoupleEl = document.getElementById("celebration-couple-date");
const replayBtn = document.getElementById("replay-confetti-btn");
const createOwnLink = document.getElementById("create-own-link");

const params = new URLSearchParams(window.location.search);
const isPreviewMode = params.get("preview") === "1";

if (isPreviewMode) {
  footerEl.hidden = true;
  createOwnLink.hidden = true;
}

const celebrationModal = createModal(document.getElementById("celebration-modal-backdrop"));
let currentProposal = normalizeProposal();
let evasiveController = null;

function renderMedia(proposal) {
  mediaEl.replaceChildren();

  const renderFallbackArtwork = () => {
    mediaEl.replaceChildren();
    const wrap = document.createElement("div");
    wrap.className = "proposal-artwork-wrap";
    wrap.appendChild(createArtworkSvg(proposal.artwork));
    mediaEl.appendChild(wrap);
  };

  if (proposal.photoUrl) {
    const frame = document.createElement("div");
    frame.className = "proposal-photo-frame";
    const img = document.createElement("img");
    img.src = proposal.photoUrl;
    img.alt = `Memory for ${proposal.partnerName}`;
    img.loading = "eager";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", renderFallbackArtwork, { once: true });
    frame.appendChild(img);
    mediaEl.appendChild(frame);
    return;
  }

  renderFallbackArtwork();
}

function resetInteractionState() {
  yesBtn.style.transform = "";
  dodgeHintEl.textContent = "";
  evasiveController?.reset(currentProposal.noLabel);
  celebrationModal.close();
}

function applyProposalToDom(rawProposal, options = {}) {
  const { resetButtons = true } = options;
  currentProposal = normalizeProposal(rawProposal);

  applyTheme(currentProposal.theme);
  document.title = `For ${currentProposal.partnerName} — From ${currentProposal.senderName}`;

  badgeEl.textContent = currentProposal.badge;
  headlineEl.textContent = currentProposal.headline;
  messageEl.textContent = currentProposal.message;
  signatureEl.textContent = `With all my love, ${currentProposal.senderName}`;
  yesBtn.textContent = currentProposal.yesLabel;

  celebrationTitleEl.textContent = currentProposal.celebrationTitle;
  celebrationMsgEl.textContent = currentProposal.celebrationMessage;
  const formattedDate = new Date().toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  celebrationCoupleEl.textContent = `${currentProposal.senderName} & ${currentProposal.partnerName} • ${formattedDate}`;

  renderMedia(currentProposal);

  if (!evasiveController) {
    noBtn.textContent = currentProposal.noLabel;
    evasiveController = createEvasiveButton(noBtn, {
      containerEl: stageEl,
      avoidEl: yesBtn,
      messages: currentProposal.dodgeMessages,
      onDodge: ({ count, message }) => {
        dodgeHintEl.textContent = message;
        const scale = Math.min(1.24, 1 + count * 0.045);
        yesBtn.style.transform = `scale(${scale.toFixed(2)})`;
      },
    });
  } else {
    evasiveController.setMessages(currentProposal.dodgeMessages);
    if (resetButtons) {
      resetInteractionState();
    } else {
      noBtn.textContent = currentProposal.noLabel;
    }
  }
}

function triggerCelebration() {
  launchConfetti({ originEl: yesBtn, count: 120 });
  window.setTimeout(() => {
    launchConfetti({ count: 70 });
  }, 420);

  if (currentProposal.soundEnabled) {
    playCelebrationChime();
  }

  celebrationModal.open();
}

yesBtn.addEventListener("click", triggerCelebration);
replayBtn.addEventListener("click", () => {
  launchConfetti({ originEl: replayBtn, count: 100 });
  if (currentProposal.soundEnabled) {
    playCelebrationChime();
  }
});

async function initFromLocation() {
  const result = await decodeProposal(window.location.hash);

  if (!result.ok && !isPreviewMode) {
    alertEl.hidden = false;
    alertTextEl.textContent = "This shared link looked incomplete, so a sample proposal is shown.";
  } else if (result.isDemo && !isPreviewMode) {
    alertEl.hidden = false;
    alertTextEl.textContent = "Demo Proposal Preview — personalize your own in seconds.";
  } else {
    alertEl.hidden = true;
  }

  applyProposalToDom(result.data, { resetButtons: true });
}

window.addEventListener("hashchange", () => {
  if (!isPreviewMode) {
    initFromLocation();
  }
});

if (isPreviewMode) {
  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    const msg = event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "PROPOSAL_PREVIEW_UPDATE") {
      applyProposalToDom(msg.payload, { resetButtons: false });
    } else if (msg.type === "PROPOSAL_PREVIEW_RESET") {
      resetInteractionState();
    }
  });
}

initFromLocation();
