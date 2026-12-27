# Couple Proposal Studio & Reusable Lovable Design System

A zero-build HTML, CSS, and Vanilla JS web app where any couple can customize a romantic proposal, preview it live in Desktop or Mobile mode, generate a shareable link + QR code, or export a self-contained HTML keepsake.

## Pages

- **`index.html`** — Couple Proposal Studio (starter templates, live editor, Desktop/Mobile preview, QR + link generator, and HTML export)
- **`proposal.html`** — Romantic proposal viewer opened by your partner (with bounded desktop/mobile dodging "No" button, confetti + hearts burst, celebration modal, and optional Web Audio chime)
- **`reference.html`** — Standalone Lovable-style Design System Showcase with live theme switching and copyable tokens/components for your other project

## Reusing the Design System in Another Project

Everything inside `design-system/` is completely independent of `app/`. Copy the `design-system/` folder into your other project and load:

```html
<html lang="en" data-theme="rose-quartz">
<link rel="stylesheet" href="./design-system/tokens.css" />
<link rel="stylesheet" href="./design-system/reset.css" />
<link rel="stylesheet" href="./design-system/components.css" />
<link rel="stylesheet" href="./design-system/animations.css" />
```

Optional JS UI modules under `design-system/ui/`:
- `theme.js` — Theme registry (`rose-quartz`, `midnight-velvet`, `champagne-gold`, `lavender-mist`)
- `toast.js` — Accessible toast notifications
- `modal.js` — Focus-trapped dialog modal controller
- `confetti.js` — Pure Canvas 2D confetti + floating hearts engine
- `evasive-button.js` — Bounded desktop-hover & mobile-tap dodging button physics

## Local Preview

Because modern browsers block `<script type="module">` imports over raw `file://` URLs, serve the folder using any local static server:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/index.html` (or `http://localhost:8080/reference.html`).

> Note: Standalone HTML keepsakes exported from the Studio bundle inline CSS/JS so they can also be opened directly via `file://` with no server.
