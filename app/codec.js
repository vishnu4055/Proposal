/**
 * Proposal Studio — URL-Safe Payload Codec & Sanitization
 * Compresses proposal payloads with native deflate-raw when supported,
 * with automatic UTF-8 Base64URL fallback and strict XSS validation.
 */

import { DEFAULT_DODGE_MESSAGES, DEFAULT_PROPOSAL, ARTWORK_PRESETS } from "./presets.js";
import { DEFAULT_THEME, isValidTheme } from "../design-system/ui/theme.js";

const VALID_ARTWORK = new Set(ARTWORK_PRESETS.map((item) => item.id));

/**
 * Strips unsafe control characters and enforces a maximum string length.
 * @param {unknown} value
 * @param {number} maxLength
 * @param {string} fallback
 * @returns {string}
 */
export function sanitizeText(value, maxLength, fallback = "") {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  return cleaned ? cleaned.slice(0, maxLength) : fallback;
}

/**
 * Allows only safe http/https URLs for optional custom cover images.
 * @param {unknown} rawUrl
 * @returns {string}
 */
export function sanitizeHttpUrl(rawUrl) {
  if (typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href.slice(0, 600);
    }
    return "";
  } catch {
    return "";
  }
}

/**
 * Normalizes any raw proposal object into a safe, complete proposal configuration.
 * @param {Record<string, unknown>} raw
 */
export function normalizeProposal(raw = {}) {
  const dodgeRaw = Array.isArray(raw.dodgeMessages)
    ? raw.dodgeMessages
        .map((msg) => sanitizeText(msg, 42, ""))
        .filter(Boolean)
        .slice(0, 8)
    : DEFAULT_DODGE_MESSAGES;

  const artwork = typeof raw.artwork === "string" && VALID_ARTWORK.has(raw.artwork)
    ? raw.artwork
    : DEFAULT_PROPOSAL.artwork;

  return {
    senderName: sanitizeText(raw.senderName, 40, DEFAULT_PROPOSAL.senderName),
    partnerName: sanitizeText(raw.partnerName, 40, DEFAULT_PROPOSAL.partnerName),
    badge: sanitizeText(raw.badge, 60, DEFAULT_PROPOSAL.badge),
    headline: sanitizeText(raw.headline, 120, DEFAULT_PROPOSAL.headline),
    message: sanitizeText(raw.message, 520, DEFAULT_PROPOSAL.message),
    photoUrl: sanitizeHttpUrl(raw.photoUrl),
    artwork,
    theme: isValidTheme(raw.theme) ? raw.theme : DEFAULT_THEME,
    yesLabel: sanitizeText(raw.yesLabel, 48, DEFAULT_PROPOSAL.yesLabel),
    noLabel: sanitizeText(raw.noLabel, 32, DEFAULT_PROPOSAL.noLabel),
    dodgeMessages: dodgeRaw.length ? dodgeRaw : [...DEFAULT_DODGE_MESSAGES],
    celebrationTitle: sanitizeText(raw.celebrationTitle, 110, DEFAULT_PROPOSAL.celebrationTitle),
    celebrationMessage: sanitizeText(raw.celebrationMessage, 360, DEFAULT_PROPOSAL.celebrationMessage),
    soundEnabled: raw.soundEnabled !== false,
  };
}

function toCompactWire(proposal) {
  const safe = normalizeProposal(proposal);
  return {
    v: 1,
    s: safe.senderName,
    p: safe.partnerName,
    b: safe.badge,
    h: safe.headline,
    m: safe.message,
    u: safe.photoUrl,
    a: safe.artwork,
    t: safe.theme,
    y: safe.yesLabel,
    n: safe.noLabel,
    d: safe.dodgeMessages,
    ct: safe.celebrationTitle,
    cm: safe.celebrationMessage,
    snd: safe.soundEnabled ? 1 : 0,
  };
}

function fromCompactWire(wire) {
  if (!wire || typeof wire !== "object") {
    return null;
  }
  return normalizeProposal({
    senderName: wire.s ?? wire.senderName,
    partnerName: wire.p ?? wire.partnerName,
    badge: wire.b ?? wire.badge,
    headline: wire.h ?? wire.headline,
    message: wire.m ?? wire.message,
    photoUrl: wire.u ?? wire.photoUrl,
    artwork: wire.a ?? wire.artwork,
    theme: wire.t ?? wire.theme,
    yesLabel: wire.y ?? wire.yesLabel,
    noLabel: wire.n ?? wire.noLabel,
    dodgeMessages: wire.d ?? wire.dodgeMessages,
    celebrationTitle: wire.ct ?? wire.celebrationTitle,
    celebrationMessage: wire.cm ?? wire.celebrationMessage,
    soundEnabled: wire.snd !== 0 && wire.soundEnabled !== false,
  });
}

function bytesToBase64Url(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function transformStreamBytes(bytes, streamCtor) {
  const stream = new Blob([bytes]).stream().pipeThrough(new streamCtor("deflate-raw"));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

/**
 * Encodes a proposal config into a compact URL-safe token (`z.<b64>` or `u.<b64>`).
 * @param {Record<string, unknown>} proposal
 * @returns {Promise<string>}
 */
export async function encodeProposal(proposal) {
  const json = JSON.stringify(toCompactWire(proposal));
  const rawBytes = new TextEncoder().encode(json);

  if (typeof CompressionStream === "function") {
    try {
      const compressed = await transformStreamBytes(rawBytes, CompressionStream);
      if (compressed.length < rawBytes.length) {
        return `z.${bytesToBase64Url(compressed)}`;
      }
    } catch {
      // Fallback to uncompressed UTF-8 Base64URL below.
    }
  }

  return `u.${bytesToBase64Url(rawBytes)}`;
}

/**
 * Extracts and decodes a proposal payload from a URL hash (`#d=...`) or raw token.
 * @param {string} hashOrToken
 * @returns {Promise<{ ok: boolean, isDemo: boolean, data: ReturnType<typeof normalizeProposal>, error?: string }>}
 */
export async function decodeProposal(hashOrToken) {
  const rawInput = (hashOrToken || "").trim();
  if (!rawInput || rawInput === "#") {
    return { ok: true, isDemo: true, data: normalizeProposal(DEFAULT_PROPOSAL) };
  }

  let token = rawInput;
  if (rawInput.startsWith("#")) {
    const params = new URLSearchParams(rawInput.slice(1));
    token = params.get("d") || "";
    if (!token) {
      return { ok: true, isDemo: true, data: normalizeProposal(DEFAULT_PROPOSAL) };
    }
  }

  try {
    let jsonText = "";
    if (token.startsWith("z.")) {
      if (typeof DecompressionStream !== "function") {
        throw new Error("DecompressionStream is unavailable in this browser.");
      }
      const compressedBytes = base64UrlToBytes(token.slice(2));
      const decompressed = await transformStreamBytes(compressedBytes, DecompressionStream);
      jsonText = new TextDecoder().decode(decompressed);
    } else if (token.startsWith("u.")) {
      const utf8Bytes = base64UrlToBytes(token.slice(2));
      jsonText = new TextDecoder().decode(utf8Bytes);
    } else {
      throw new Error("Unrecognized proposal payload format.");
    }

    const parsed = JSON.parse(jsonText);
    const normalized = fromCompactWire(parsed);
    if (!normalized) {
      throw new Error("Invalid proposal payload structure.");
    }
    return { ok: true, isDemo: false, data: normalized };
  } catch (err) {
    return {
      ok: false,
      isDemo: false,
      data: normalizeProposal(DEFAULT_PROPOSAL),
      error: err instanceof Error ? err.message : "Malformed proposal link.",
    };
  }
}
