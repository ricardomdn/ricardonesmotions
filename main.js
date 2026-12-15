const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const all = window.PROJECTS;
const $ = (s, root = document) => root.querySelector(s);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const date = (d) => new Date(d + "T12:00:00Z");
const fmtDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const fmtNum = new Intl.NumberFormat("en");
const fmtShort = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

const byWeight = (a, b) => b.models - a.models || (b.views || 0) - (a.views || 0);
const built = all.filter((p) => p.kind !== "adapt").sort(byWeight);
const adapted = all.filter((p) => p.kind === "adapt").sort((a, b) => (b.views || 0) - (a.views || 0));
const posted = all.filter((p) => p.views).sort((a, b) => date(a.posted) - date(b.posted));

const lenis = reduceMotion ? null : new Lenis({ autoRaf: true });
const go = (target) => (lenis ? lenis.scrollTo(target, { offset: -70 }) : target.scrollIntoView());
// In-page links to rendered cards (e.g. "See the mod") go through the same smooth scroll.
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  const t = a && a.getAttribute("href").length > 1 && document.getElementById(a.getAttribute("href").slice(1));
  if (t && !a.closest(".index-grid")) { e.preventDefault(); go(t); }
});

// Preview videos play only while on screen.
const inView = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const v = e.target;
    if (e.isIntersecting && !reduceMotion && !v.closest(".stage")?.hidden) v.play().catch(() => {});
    else v.pause();
  }
}, { threshold: 0.35 });

document.querySelectorAll(".modelling video").forEach((v) => inView.observe(v));

function youtube(p) {
  const yt = document.createElement("lite-youtube");
  yt.setAttribute("videoid", p.yt);
  yt.setAttribute("playlabel", "Play: " + p.title);
  yt.setAttribute("params", "rel=0");
  return yt;
}

function previewEl(p) {
  if (p.preview.endsWith(".mp4")) {
    const v = document.createElement("video");
    Object.assign(v, { src: "media/" + p.preview, poster: "media/" + p.slug + ".jpg", muted: true, loop: true, playsInline: true, controls: true, preload: "none" });
    v.setAttribute("aria-label", "Preview of " + p.title);
    inView.observe(v);
    return v;
  }
  return Object.assign(document.createElement("img"), { src: "media/" + p.preview, alt: "Preview of " + p.title, loading: "lazy" });
}

function card(p) {
  const node = $("#card-tpl").content.firstElementChild.cloneNode(true);
  node.id = p.slug;
  $("h3", node).textContent = p.title;
  $(".built", node).textContent = p.built;
  $(".note", node).textContent = p.note;
  const meta = $(".meta", node);
  if (p.status) meta.append(el("span", "badge", p.status));
  if (p.views) meta.append(el("span", null, fmtShort.format(p.views) + " views"), el("span", null, "Posted " + fmtDate.format(date(p.posted))));
  if (p.yt) {
    const a = el("a", null, "YouTube");
    Object.assign(a, { href: "https://www.youtube.com/watch?v=" + p.yt, target: "_blank", rel: "noopener" });
    meta.append(a);
  }

  const stage = $(".stage", node);
  const sw = $(".switch", node);
  if (!p.preview || !p.yt) {
    sw.remove();
    stage.append(p.preview ? previewEl(p) : youtube(p));
    return node;
  }
  stage.append(previewEl(p));
  const finalStage = stage.cloneNode();
  finalStage.hidden = true;
  finalStage.append(youtube(p));
  stage.after(finalStage);
  sw.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const showFinal = b.dataset.view === "final";
    sw.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    stage.hidden = showFinal;
    finalStage.hidden = !showFinal;
    const v = $("video", stage);
    if (v) showFinal ? v.pause() : !reduceMotion && v.play().catch(() => {});
  });
  return node;
}

// Work: the top project gets the wide slot.
const [lead, ...rest] = built;
const leadCard = card(lead);
leadCard.classList.add("lead");
$(".featured").append(leadCard);
rest.forEach((p) => $(".grid").append(card(p)));

// Adapted mods.
adapted.forEach((p) => {
  const li = el("li", "port");
  li.id = p.slug;
  const stage = el("div", "stage");
  stage.append(p.yt ? youtube(p) : previewEl(p));
  const media = el("div", "media");
  media.append(stage);
  const route = el("p", "route");
  route.setAttribute("aria-label", "From " + p.from + " to " + p.to);
  route.append(el("span", "from", p.from), el("span", "arrow", "→"), el("span", "to", p.to));
  const info = el("div", "info");
  info.append(el("h3", null, p.title), route, el("p", "note", p.note));
  if (p.views) info.append(el("p", "meta", fmtShort.format(p.views) + " views, posted " + fmtDate.format(date(p.posted))));
  li.append(media, info);
  $(".ports").append(li);
});

// "All projects" index in the header.
const toggle = $(".index-toggle");
const index = $("#index");
$(".n", toggle).textContent = all.length;
[...built, ...adapted].forEach((p) => {
  const a = el("a");
  a.href = "#" + p.slug;
  const thumb = el("img");
  Object.assign(thumb, { alt: "", loading: "lazy", src: p.preview?.endsWith(".mp4") ? "media/" + p.slug + ".jpg" : p.preview ? "media/" + p.preview : "https://i.ytimg.com/vi/" + p.yt + "/mqdefault.jpg" });
  a.append(thumb, el("span", "t", p.title), el("span", "s", p.kind === "adapt" ? "Adapted mod" : p.built));
  a.addEventListener("click", (e) => { e.preventDefault(); closeIndex(); go(document.getElementById(p.slug)); });
  const li = el("li");
  li.append(a);
  $(".index-grid").append(li);
});
function closeIndex() { index.hidden = true; toggle.setAttribute("aria-expanded", "false"); }
toggle.addEventListener("click", () => {
  const open = index.hidden;
  index.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  if (open) $("a", index).focus();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !index.hidden) { closeIndex(); toggle.focus(); } });
document.addEventListener("click", (e) => { if (!index.hidden && !e.target.closest(".top")) closeIndex(); });

// Facts.
$(".f-models").textContent = all.reduce((n, p) => n + p.models, 0);
$(".f-mods").textContent = all.length;

// Views: a cumulative line that rises on scroll; the total appears once it has finished.
// shortcut: YouTube gives no daily history, so each point adds a video's current views on its publish date.
const total = posted.reduce((n, p) => n + p.views, 0);
const asOf = window.VIEWS_AS_OF;
const t0 = date(posted[0].posted), t1 = date(asOf);
const days = Math.round((t1 - t0) / 864e5);
$(".views-sub").textContent = `views on ${posted.length} videos with my mods, in ${Math.round(days / 7)} weeks.`;
$(".asof").textContent = fmtDate.format(t1) + ", 2026";
$(".x0").textContent = fmtDate.format(t0);
$(".x1").textContent = fmtDate.format(t1);
const counter = $(".counter");
counter.textContent = fmtNum.format(total);

const yMax = Math.ceil(total / 1e6) * 1e6;
const X = (d) => ((date(d) - t0) / (t1 - t0)) * 100;
const Y = (v) => 100 - (v / yMax) * 100;
let cum = 0;
let line = "M0 100";
const steps = posted.map((p) => {
  const x = X(p.posted);
  line += ` L${x} ${Y((cum += p.views))}`;
  return { p, x, cum };
});
line += " H100";
const plot = $(".plot");
for (let g = 1e6; g <= yMax; g += 1e6) {
  const gl = el("span", "grid-line");
  gl.style.bottom = (g / yMax) * 100 + "%";
  gl.append(el("span", "grid-label", fmtShort.format(g)));
  plot.append(gl);
}
const reveal = el("div", "reveal");
reveal.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5231b" stop-opacity=".45"/><stop offset="1" stop-color="#e5231b" stop-opacity="0"/></linearGradient></defs>
  <path d="${line} V100 Z" fill="url(#fill)"/>
  <path d="${line}" fill="none" stroke="#ff4a3d" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
</svg>`;
plot.append(reveal);
const tip = el("div", "chart-tip");
tip.hidden = true;
steps.forEach(({ p, x, cum: c }, i) => {
  const dot = el("button", "dot");
  dot.type = "button";
  dot.style.left = x + "%";
  dot.style.top = Y(c) + "%";
  dot.style.setProperty("--x", x);
  dot.setAttribute("aria-label", `${p.title}: ${fmtNum.format(p.views)} views, posted ${fmtDate.format(date(p.posted))}`);
  const show = () => {
    tip.replaceChildren(el("strong", null, "+" + fmtNum.format(p.views) + " views"), el("span", null, p.title), el("span", "d", `Posted ${fmtDate.format(date(p.posted))}, total ${fmtShort.format(c)}`));
    tip.hidden = false;
    tip.style.left = x + "%";
    tip.style.top = Y(c) + "%";
    tip.classList.toggle("flip", x > 55);
  };
  const hide = () => (tip.hidden = true);
  dot.addEventListener("pointerenter", show);
  dot.addEventListener("focus", show);
  dot.addEventListener("pointerleave", hide);
  dot.addEventListener("blur", hide);
  dot.addEventListener("click", () => go(document.getElementById(p.slug)));
  reveal.append(dot);
  const tr = el("tr");
  tr.append(el("td", null, p.title), el("td", null, fmtDate.format(date(p.posted))), el("td", null, fmtNum.format(p.views)));
  $(".table-view tbody").append(tr);
});
plot.append(tip);
$(".axis-note").textContent = "Each point is one video going live, counted with the views it has today. Hover a point for details, click to jump to the project.";

const RISE = 2200;
const viewsObs = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  viewsObs.disconnect();
  const sec = $(".views");
  sec.classList.add("play");
  if (reduceMotion) return sec.classList.add("done");
  let shown = false;
  const finish = () => {
    if (shown) return;
    shown = true;
    sec.classList.add("done");
    const s0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - s0) / 900));
      counter.textContent = fmtNum.format(Math.round(total * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  reveal.addEventListener("transitionend", finish, { once: true });
  setTimeout(finish, RISE + 400); // fallback if the transition event never fires
}, { threshold: 0.45 });
viewsObs.observe($(".views"));

// Showreel progress line.
const reel = $(".reel video");
const progress = $(".reel-progress");
if (reduceMotion) { reel.removeAttribute("autoplay"); reel.controls = true; }
reel.addEventListener("timeupdate", () => progress.style.setProperty("--p", reel.currentTime / reel.duration || 0));

// Cards and ports are rendered by JS, so honour a #project link after they exist.
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();

// Contact: copy Discord name or email (Discord has no link by username; some visitors have no mail app).
document.querySelectorAll(".copy").forEach((b) => b.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = `${b.dataset.label} copied: ${b.dataset.copy}`; }
  catch { b.textContent = `${b.dataset.label}: ${b.dataset.copy}`; }
}));
