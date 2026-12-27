/**
 * Proposal Studio — Self-Contained Standalone HTML Exporter
 * Produces a single offline-ready HTML keepsake file that works even via file://.
 */

import { normalizeProposal } from "./codec.js";

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getStandaloneCss(themeId) {
  const palettes = {
    "rose-quartz": {
      bg: "#fff7f9",
      grad: "radial-gradient(circle at 15% 18%, #ffe0ea 0%, transparent 48%), radial-gradient(circle at 85% 15%, #ffeadb 0%, transparent 46%), linear-gradient(160deg, #fff9fb 0%, #fff2f6 60%, #fff7f1 100%)",
      surface: "rgba(255,255,255,0.82)",
      strong: "#ffffff",
      text: "#2a1822",
      muted: "#6f5262",
      accent: "#e11d63",
      accent2: "#fb7185",
      border: "rgba(219,145,172,0.28)",
    },
    "midnight-velvet": {
      bg: "#120b18",
      grad: "radial-gradient(circle at 18% 20%, rgba(190,24,93,0.26) 0%, transparent 45%), radial-gradient(circle at 85% 18%, rgba(139,92,246,0.24) 0%, transparent 45%), linear-gradient(160deg, #0d0812 0%, #170d20 55%, #1d1024 100%)",
      surface: "rgba(31,19,41,0.82)",
      strong: "#261832",
      text: "#fdf4f9",
      muted: "#d1bdd0",
      accent: "#f43f8e",
      accent2: "#c084fc",
      border: "rgba(244,168,209,0.2)",
    },
    "champagne-gold": {
      bg: "#fcf9f4",
      grad: "radial-gradient(circle at 14% 16%, #faebd7 0%, transparent 46%), radial-gradient(circle at 86% 20%, #f7e2d9 0%, transparent 46%), linear-gradient(160deg, #fffdf9 0%, #faf4ea 60%, #fcf6ef 100%)",
      surface: "rgba(255,253,249,0.85)",
      strong: "#fffefb",
      text: "#2a2118",
      muted: "#6b5b4b",
      accent: "#b87333",
      accent2: "#d97757",
      border: "rgba(182,138,86,0.25)",
    },
    "lavender-mist": {
      bg: "#f8f6ff",
      grad: "radial-gradient(circle at 16% 18%, #e9dcff 0%, transparent 48%), radial-gradient(circle at 86% 16%, #ffdff0 0%, transparent 46%), linear-gradient(160deg, #faf8ff 0%, #f3efff 55%, #fff5fb 100%)",
      surface: "rgba(255,255,255,0.82)",
      strong: "#ffffff",
      text: "#1e1930",
      muted: "#5a5275",
      accent: "#7c3aed",
      accent2: "#ec4899",
      border: "rgba(139,92,246,0.24)",
    },
  };
  const p = palettes[themeId] || palettes["rose-quartz"];
  return `:root{--bg:${p.bg};--grad:${p.grad};--surface:${p.surface};--strong:${p.strong};--text:${p.text};--muted:${p.muted};--accent:${p.accent};--accent2:${p.accent2};--border:${p.border};}
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:1.25rem;font-family:"Plus Jakarta Sans",system-ui,-apple-system,sans-serif;color:var(--text);background:var(--bg);background-image:var(--grad);background-attachment:fixed}
.card{position:relative;width:min(100%,35rem);padding:clamp(1.6rem,4vw,2.75rem);border-radius:1.75rem;background:var(--surface);backdrop-filter:blur(22px);border:1px solid var(--border);box-shadow:0 24px 64px -16px rgba(0,0,0,0.2);text-align:center;display:grid;gap:1.1rem;overflow:hidden}
.badge{display:inline-flex;align-items:center;gap:.45rem;margin-inline:auto;padding:.38rem .9rem;border-radius:999px;font-size:.75rem;font-weight:600;color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent);border:1px solid var(--border)}
.photo{width:100%;max-height:14rem;object-fit:cover;border-radius:1.1rem;border:1px solid var(--border)}
h1{margin:0;font-family:"Cormorant Garamond",Georgia,serif;font-size:clamp(2rem,5vw,2.9rem);line-height:1.08}
.msg{margin:0;color:var(--muted);line-height:1.65;white-space:pre-line}
.from{font-size:.875rem;color:var(--muted);font-weight:600}
.actions{display:flex;flex-wrap:wrap;justify-content:center;gap:.85rem;padding-top:.4rem}
.btn{border:1px solid transparent;border-radius:999px;padding:.85rem 1.7rem;font-weight:600;font-size:.95rem;cursor:pointer;transition:transform 260ms cubic-bezier(.34,1.56,.64,1)}
.btn-yes{color:#fff;background:linear-gradient(135deg,var(--accent2),var(--accent));box-shadow:0 12px 28px -8px color-mix(in srgb,var(--accent) 55%,transparent)}
.btn-no{color:var(--text);background:var(--strong);border-color:var(--border)}
.hint{min-height:1.25rem;font-size:.82rem;color:var(--accent);margin:0}
.modal-bg{position:fixed;inset:0;display:none;place-items:center;padding:1rem;background:rgba(15,8,16,0.55);backdrop-filter:blur(8px);z-index:50}
.modal-bg.open{display:grid}
.modal{width:min(100%,30rem);padding:2rem;border-radius:1.6rem;background:var(--strong);border:1px solid var(--border);text-align:center;display:grid;gap:.9rem}`;
}

/**
 * Generates and downloads a standalone single-file HTML keepsake for the given proposal.
 * @param {Record<string, unknown>} rawProposal
 */
export function downloadStandaloneProposal(rawProposal) {
  const data = normalizeProposal(rawProposal);
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  const slug = data.partnerName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "proposal";
  const pageTitle = escapeHtml(`For ${data.partnerName} — From ${data.senderName}`);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${pageTitle}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
<style>${getStandaloneCss(data.theme)}</style>
</head>
<body>
<main class="card" id="stage">
  <span class="badge" id="p-badge"></span>
  <img class="photo" id="p-photo" alt="Couple memory" hidden />
  <h1 id="p-headline"></h1>
  <p class="msg" id="p-message"></p>
  <div class="from" id="p-from"></div>
  <div class="actions">
    <button class="btn btn-yes" type="button" id="yes-btn"></button>
    <button class="btn btn-no" type="button" id="no-btn"></button>
  </div>
  <p class="hint" id="hint-text"></p>
</main>
<div class="modal-bg" id="modal-bg" role="dialog" aria-modal="true">
  <div class="modal">
    <span class="badge">She Said Yes 💕</span>
    <h1 id="c-title"></h1>
    <p class="msg" id="c-msg"></p>
    <div class="from" id="c-date"></div>
    <div><button class="btn btn-yes" type="button" id="replay-btn">Celebrate Again</button></div>
  </div>
</div>
<script id="proposal-data" type="application/json">${safeJson}</script>
<script>
(function(){
  var data = JSON.parse(document.getElementById("proposal-data").textContent);
  document.getElementById("p-badge").textContent = data.badge;
  document.getElementById("p-headline").textContent = data.headline;
  document.getElementById("p-message").textContent = data.message;
  document.getElementById("p-from").textContent = "With love, " + data.senderName;
  document.getElementById("yes-btn").textContent = data.yesLabel;
  document.getElementById("no-btn").textContent = data.noLabel;
  document.getElementById("c-title").textContent = data.celebrationTitle;
  document.getElementById("c-msg").textContent = data.celebrationMessage;
  document.getElementById("c-date").textContent = data.senderName + " & " + data.partnerName + " • " + new Date().toLocaleDateString();
  if (data.photoUrl) {
    var img = document.getElementById("p-photo");
    img.src = data.photoUrl;
    img.hidden = false;
  }
  var stage = document.getElementById("stage");
  var yesBtn = document.getElementById("yes-btn");
  var noBtn = document.getElementById("no-btn");
  var hint = document.getElementById("hint-text");
  var curX = 0, curY = 0, scale = 1, count = 0, detached = false;
  function detachNoBtn(){
    if(detached) return;
    detached = true;
    var sRect = stage.getBoundingClientRect(), bRect = noBtn.getBoundingClientRect();
    curX = bRect.left - sRect.left - stage.clientLeft;
    curY = bRect.top - sRect.top - stage.clientTop;
    var ph = document.createElement("span");
    ph.setAttribute("aria-hidden", "true");
    ph.style.cssText = "display:inline-block;visibility:hidden;pointer-events:none;flex-shrink:0;width:"+bRect.width+"px;height:"+bRect.height+"px";
    noBtn.parentElement.insertBefore(ph, noBtn);
    stage.appendChild(noBtn);
    noBtn.style.transition = "none";
    noBtn.style.position = "absolute";
    noBtn.style.left = "0px";
    noBtn.style.top = "0px";
    noBtn.style.margin = "0";
    noBtn.style.transformOrigin = "top left";
    noBtn.style.maxWidth = "calc(100% - 32px)";
    noBtn.style.transform = "translate3d("+curX.toFixed(1)+"px,"+curY.toFixed(1)+"px,0) scale(1)";
    void noBtn.offsetWidth;
    noBtn.style.transition = "transform 260ms cubic-bezier(.34,1.56,.64,1)";
  }
  function dodge(e){
    if(e && e.preventDefault) e.preventDefault();
    detachNoBtn();
    var msgs = data.dodgeMessages || ["Are you sure?"];
    var msg = msgs[count % msgs.length];
    count++;
    scale = Math.max(0.72, 1 - count * 0.045);
    noBtn.textContent = msg;
    hint.textContent = msg;
    var sRect = stage.getBoundingClientRect();
    var innerL = sRect.left + stage.clientLeft, innerT = sRect.top + stage.clientTop;
    var sw = noBtn.offsetWidth * scale, sh = noBtn.offsetHeight * scale;
    var minX = Math.max(16, 12 - innerL), maxX = Math.max(minX, Math.min(stage.clientWidth - 16 - sw, innerWidth - 12 - sw - innerL));
    var minY = Math.max(16, 12 - innerT), maxY = Math.max(minY, Math.min(stage.clientHeight - 16 - sh, innerHeight - 12 - sh - innerT));
    var yRect = yesBtn.getBoundingClientRect();
    var aL = yRect.left - innerL, aT = yRect.top - innerT, aR = yRect.right - innerL, aB = yRect.bottom - innerT;
    var best = {x: minX, y: minY, score: -1e9};
    for(var i=0;i<36;i++){
      var x = minX + Math.random()*Math.max(1, maxX-minX);
      var y = minY + Math.random()*Math.max(1, maxY-minY);
      var overlaps = !(x+sw+14<aL||x-14>aR||y+sh+14<aT||y-14>aB);
      var score = (overlaps ? -10000 : 0) + Math.hypot(x - curX, y - curY);
      if(score > best.score) best = {x: x, y: y, score: score};
    }
    curX = best.x; curY = best.y;
    noBtn.style.transform = "translate3d("+curX.toFixed(1)+"px,"+curY.toFixed(1)+"px,0) scale("+scale.toFixed(3)+")";
    yesBtn.style.transform = "scale("+Math.min(1.24, 1 + count * 0.045).toFixed(2)+")";
  }
  noBtn.addEventListener("pointerenter", function(e){ if(e.pointerType==="mouse"||!e.pointerType) dodge(e); });
  noBtn.addEventListener("pointerdown", function(e){ if(e.pointerType!=="mouse") dodge(e); });
  noBtn.addEventListener("click", dodge);
  function burst(){
    var c = document.createElement("canvas");
    c.style.cssText = "position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:99";
    document.body.appendChild(c);
    var ctx = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    var r = yesBtn.getBoundingClientRect();
    var ox = r.left + r.width/2, oy = r.top + r.height/2;
    var colors = [getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()||"#e11d63","#fb7185","#fbbf24","#ffffff"];
    var parts = Array.from({length:90}, function(_,i){
      var a = -Math.PI/2 + (Math.random()-0.5)*1.9, sp = 5 + Math.random()*10;
      return {x:ox,y:oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2,s:6+Math.random()*6,rot:Math.random()*6,sp:(Math.random()-0.5)*0.15,col:colors[i%colors.length]};
    });
    var t0 = performance.now();
    (function loop(now){
      var dt = now - t0;
      ctx.clearRect(0,0,c.width,c.height);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, dt - 1800)/1200);
      parts.forEach(function(p){
        p.vx*=0.985; p.vy=p.vy*0.985+0.24; p.x+=p.vx; p.y+=p.vy; p.rot+=p.sp;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillStyle=p.col; ctx.fillRect(-p.s/2,-p.s*0.3,p.s,p.s*0.6); ctx.restore();
      });
      if(dt < 3000) requestAnimationFrame(loop); else c.remove();
    })(t0);
  }
  function celebrate(){
    burst();
    document.getElementById("modal-bg").classList.add("open");
    if(data.soundEnabled && (window.AudioContext || window.webkitAudioContext)){
      try{
        var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
        [523.25,659.25,783.99,987.77,1174.66].forEach(function(f,i){
          var o=ctx.createOscillator(), g=ctx.createGain(), st=ctx.currentTime+0.02+i*0.085;
          o.type=i%2===0?"sine":"triangle"; o.frequency.setValueAtTime(f,st);
          g.gain.setValueAtTime(0.0001,st); g.gain.exponentialRampToValueAtTime(0.08,st+0.04); g.gain.exponentialRampToValueAtTime(0.0001,st+0.85);
          o.connect(g); g.connect(ctx.destination); o.start(st); o.stop(st+0.9);
        });
      }catch(_e){}
    }
  }
  yesBtn.addEventListener("click", celebrate);
  document.getElementById("replay-btn").addEventListener("click", burst);
})();
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `proposal-for-${slug}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
