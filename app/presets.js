/**
 * Proposal Studio — Curated Presets, Artwork Emblems & Gentle Web Audio Chime
 */

export const DEFAULT_DODGE_MESSAGES = [
  "Are you sure?",
  "Think again 🥺",
  "Nice try!",
  "Wrong button!",
  "My heart says Yes 💕",
];

export const DEFAULT_PROPOSAL = {
  senderName: "Alex",
  partnerName: "Maya",
  badge: "For My Favorite Person",
  headline: "Maya, will you be mine forever?",
  message:
    "Every ordinary day turns unforgettable with you in it. Thank you for every quiet smile, every late-night laugh, and every adventure ahead of us.",
  photoUrl: "",
  artwork: "intertwined-hearts",
  theme: "rose-quartz",
  yesLabel: "Yes, a thousand times! 💕",
  noLabel: "No",
  dodgeMessages: [...DEFAULT_DODGE_MESSAGES],
  celebrationTitle: "You just made me the happiest person alive!",
  celebrationMessage:
    "I promise to keep choosing you, laughing with you, and building our favorite memories together.",
  soundEnabled: true,
};

export const PROPOSAL_TEMPLATES = [
  {
    id: "classic-romance",
    label: "Classic Romance",
    data: { ...DEFAULT_PROPOSAL },
  },
  {
    id: "playful-crush",
    label: "Playful & Cute",
    data: {
      senderName: "Liam",
      partnerName: "Chloe",
      badge: "Important Question ✨",
      headline: "Chloe, will you officially be my girlfriend?",
      message:
        "I tried to play it cool, failed completely, and built you a whole tiny website instead. Say yes and let me take you out this weekend.",
      photoUrl: "",
      artwork: "envelope-seal",
      theme: "lavender-mist",
      yesLabel: "Obviously Yes 💖",
      noLabel: "Let me think",
      dodgeMessages: [
        "Nope, try again 😄",
        "That button is shy!",
        "Look to the left 👉",
        "Resistance is cute 💕",
      ],
      celebrationTitle: "Best decision ever!",
      celebrationMessage: "Date night is officially on me. Get ready to smile all evening.",
      soundEnabled: true,
    },
  },
  {
    id: "midnight-promise",
    label: "Midnight Vow",
    data: {
      senderName: "Arjun",
      partnerName: "Ananya",
      badge: "Under Every Star",
      headline: "Ananya, will you marry me?",
      message:
        "You are my calmest place and my favorite adventure. Let's turn every tomorrow into our story together.",
      photoUrl: "",
      artwork: "ring-sparkle",
      theme: "midnight-velvet",
      yesLabel: "Yes, forever 💍",
      noLabel: "No",
      dodgeMessages: [
        "Not an option tonight ✨",
        "Ask your heart again 💫",
        "The stars say Yes",
        "Catch me if you can 😉",
      ],
      celebrationTitle: "Forever starts right now!",
      celebrationMessage: "Here is to a lifetime of midnight talks, warm coffee, and endless love.",
      soundEnabled: true,
    },
  },
  {
    id: "champagne-anniversary",
    label: "Champagne Elegance",
    data: {
      senderName: "Daniel",
      partnerName: "Elena",
      badge: "Our Next Chapter",
      headline: "Elena, will you spend every season with me?",
      message:
        "From small mornings to milestone nights, nothing shines quite like life beside you.",
      photoUrl: "",
      artwork: "starlight-moon",
      theme: "champagne-gold",
      yesLabel: "Always & Forever 🥂",
      noLabel: "Maybe later",
      dodgeMessages: [
        "Too late, I'm smitten",
        "Try the golden button ✨",
        "Nice try, gorgeous",
      ],
      celebrationTitle: "Cheers to us!",
      celebrationMessage: "Every season ahead is brighter because it has you in it.",
      soundEnabled: true,
    },
  },
];

export const ARTWORK_PRESETS = [
  { id: "intertwined-hearts", label: "Twin Hearts" },
  { id: "ring-sparkle", label: "Promise Ring" },
  { id: "envelope-seal", label: "Love Letter" },
  { id: "starlight-moon", label: "Crescent Stars" },
];

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, String(val));
  }
  return el;
}

/**
 * Creates a safe, theme-aware vector emblem SVG node without HTML string parsing.
 * @param {string} artworkId
 * @returns {SVGSVGElement}
 */
export function createArtworkSvg(artworkId) {
  const svg = svgEl("svg", {
    viewBox: "0 0 120 96",
    width: "120",
    height: "96",
    "aria-hidden": "true",
    class: "proposal-artwork-svg",
  });

  if (artworkId === "ring-sparkle") {
    svg.append(
      svgEl("circle", {
        cx: 60,
        cy: 56,
        r: 23,
        fill: "none",
        stroke: "var(--ds-accent)",
        "stroke-width": 4.5,
      }),
      svgEl("polygon", {
        points: "60,16 72,28 60,39 48,28",
        fill: "var(--ds-accent-soft)",
        stroke: "var(--ds-accent)",
        "stroke-width": 2.5,
      }),
      svgEl("path", {
        d: "M28 28 L31 20 L34 28 L42 31 L34 34 L31 42 L28 34 L20 31 Z",
        fill: "var(--ds-accent-secondary)",
      }),
      svgEl("path", {
        d: "M89 24 L91 18 L93 24 L99 26 L93 28 L91 34 L89 28 L83 26 Z",
        fill: "var(--ds-accent)",
      })
    );
    return svg;
  }

  if (artworkId === "envelope-seal") {
    svg.append(
      svgEl("rect", {
        x: 18,
        y: 22,
        width: 84,
        height: 54,
        rx: 12,
        fill: "var(--ds-surface-strong)",
        stroke: "var(--ds-accent)",
        "stroke-width": 2.5,
      }),
      svgEl("path", {
        d: "M20 26 L60 54 L100 26",
        fill: "none",
        stroke: "var(--ds-accent)",
        "stroke-width": 2.5,
        "stroke-linecap": "round",
      }),
      svgEl("circle", {
        cx: 60,
        cy: 52,
        r: 10,
        fill: "var(--ds-accent)",
      }),
      svgEl("path", {
        d: "M60 56 C60 56 54 52 54 49 C54 47.3 55.4 46 57 46 C58.2 46 59.3 46.7 60 47.8 C60.7 46.7 61.8 46 63 46 C64.6 46 66 47.3 66 49 C66 52 60 56 60 56 Z",
        fill: "#ffffff",
      })
    );
    return svg;
  }

  if (artworkId === "starlight-moon") {
    svg.append(
      svgEl("path", {
        d: "M66 20 C48 22 36 37 38 55 C40 72 55 83 72 80 C59 77 51 66 51 52 C51 37 58 26 66 20 Z",
        fill: "var(--ds-accent)",
      }),
      svgEl("path", {
        d: "M82 26 L85 17 L88 26 L97 29 L88 32 L85 41 L82 32 L73 29 Z",
        fill: "var(--ds-accent-secondary)",
      }),
      svgEl("circle", { cx: 30, cy: 32, r: 3, fill: "var(--ds-accent-secondary)" }),
      svgEl("circle", { cx: 88, cy: 64, r: 2.5, fill: "var(--ds-accent)" })
    );
    return svg;
  }

  // Default: intertwined-hearts
  svg.append(
    svgEl("path", {
      d: "M48 74 C48 74 22 57 22 39 C22 29 30 22 39 22 C44.5 22 49.5 25 52 29.5 C54.5 25 59.5 22 65 22 C74 22 82 29 82 39 C82 57 56 74 56 74",
      fill: "var(--ds-accent-soft)",
      stroke: "var(--ds-accent)",
      "stroke-width": 3,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
    svgEl("path", {
      d: "M72 76 C72 76 50 61 50 46 C50 37.5 56.5 31 64.5 31 C69 31 73 33.5 75.5 37 C78 33.5 82 31 86.5 31 C94.5 31 101 37.5 101 46 C101 61 79 76 79 76 Z",
      fill: "var(--ds-accent)",
      opacity: "0.88",
    })
  );
  return svg;
}

/**
 * Plays a gentle warm celebratory chord using the Web Audio API.
 * Should only be called inside a user interaction handler (e.g., clicking "Yes").
 */
export function playCelebrationChime() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66]; // C5 major 9th arpeggio
    const baseTime = ctx.currentTime + 0.02;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = baseTime + idx * 0.085;
      const duration = 0.9;

      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.085, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1800);
  } catch {
    // Ignore blocked audio contexts cleanly.
  }
}
