"use strict";
const $ = id => document.getElementById(id);

/* ---- Hero color theme toggle (light by default) ---- */
const themeToggle = $("theme-toggle");
themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
});

/* ---- Text swap: Problem Solver <-> Engineer ---- */
const big = $("big"), stage = $("tilt"), words = [...big.querySelectorAll(".word")];
const [pw, sw, en] = words;
words.forEach(w => {
  const t = w.dataset.t, off = w === sw ? 8 : 0, n = t.length - 1;
  w.style.setProperty("--n", n);
  w.innerHTML = [...t].map((c, i) => `<span class="ch" style="--i:${i};--d:${i + off}">${c}</span>`).join("");
});
function fit() {
  const S = stage.clientWidth, W = big.clientWidth;
  document.documentElement.style.setProperty("--S", S + "px");
  [pw, sw, en].forEach(w => {
    w.style.fontSize = "100px";
    w.style.fontSize = Math.min(100 * W * .94 / w.offsetWidth, w === en ? 230 : 260) + "px";
  });
}
/* ---- Tagline under the name: never wider than the name ---- */
function fitTag() {
  const nm = $("nm"), tg = $("tg"); if (!nm || !tg) return;
  tg.style.letterSpacing = "0"; tg.style.fontSize = "";
  const W = nm.offsetWidth, n = tg.textContent.length;
  let fs = parseFloat(getComputedStyle(tg).fontSize), w0 = tg.scrollWidth;
  if (w0 > W) { fs *= W / w0 * .98; tg.style.fontSize = fs + "px"; w0 = tg.scrollWidth; }
  tg.style.letterSpacing = Math.max(0, Math.min((W - w0) / n - .1, fs * .22)) + "px";
}
fit(); fitTag(); addEventListener("resize", () => { fit(); fitTag(); });
document.fonts && document.fonts.ready.then(() => { fit(); fitTag(); });
const groups = [[pw, sw], [en]];
let cur = 0;
groups[0].forEach(w => w.classList.add("in"));
setInterval(() => {
  if (document.hidden) return;
  const out = groups[cur];
  cur = (cur + 1) % groups.length;
  out.forEach(w => w.classList.replace("in", "out"));
  setTimeout(() => {
    out.forEach(w => w.classList.remove("out"));
    groups[cur].forEach(w => w.classList.add("in"));
  }, 550);
}, 3800);

/* ---- Menu ---- */
const bg = $("bg"), mn = $("mn");
const setMenu = o => { mn.classList.toggle("open", o); bg.setAttribute("aria-expanded", o); };
bg.onclick = e => { e.stopPropagation(); setMenu(!mn.classList.contains("open")); };
document.addEventListener("click", () => setMenu(false));
addEventListener("keydown", e => e.key === "Escape" && setMenu(false));

/* ---- Clean section URLs ---- */
const routes = { "/": "home", "/home": "home", "/projects": "projects", "/records": "records", "/thoughts": "thoughts", "/contact": "contact" };
const cleanPath = path => path.replace(/\/+$/, "") || "/";
function navigateToRoute(path, updateHistory = false) {
  path = cleanPath(path);
  const section = $(routes[path]);
  if (!section) return;
  if (updateHistory && location.protocol !== "file:") history.pushState(null, "", path === "/" ? "/home" : path);
  section.scrollIntoView({ behavior: location.protocol === "file:" ? "instant" : "smooth" });
}
document.addEventListener("click", e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target.closest("a");
  if (!link || link.target || link.hasAttribute("download")) return;
  if (location.protocol === "file:") {
    const path = cleanPath(link.getAttribute("href"));
    if (!routes[path]) return;
    e.preventDefault();
    navigateToRoute(path);
    return;
  }
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.search || url.hash) return;
  const path = cleanPath(url.pathname);
  if (!routes[path] || path === cleanPath(location.pathname)) return;
  e.preventDefault();
  navigateToRoute(path, true);
});
addEventListener("popstate", () => {
  navigateToRoute(cleanPath(location.pathname));
});
const initialPath = cleanPath(location.pathname);
if (routes[initialPath]) {
  if (location.protocol !== "file:" && initialPath === "/") history.replaceState(null, "", "/home");
  navigateToRoute(initialPath);
}

/* ---- Photo tilt (desktop) ---- */
if (matchMedia("(hover:hover)").matches) {
  const st = $("tilt"), im = st.querySelector("img");
  st.addEventListener("pointermove", e => {
    const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    im.style.transform = `translate(${x * 10}px,${y * 6}px)`;
  });
  st.addEventListener("pointerleave", () => im.style.transform = "");
}

/* ---- Live clock (Dhaka) ---- */
const tz = { timeZone: "Asia/Dhaka" };
function tick() {
  const n = new Date();
  const [hh, mm, ss] = n.toLocaleTimeString("en-GB", { ...tz, hour12: false }).split(":");
  $("tm").innerHTML = `${hh}<em>:</em>${mm}<em>:</em><span>${ss}</span>`;
  $("dt2").textContent = n.toLocaleDateString("en-GB", { ...tz, weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const h = +hh % 24;
  $("dn").textContent = h >= 6 && h < 18 ? "☀️ Day" : "🌙 Night";
}
tick(); setInterval(tick, 1000);
$("yr").textContent = new Date().getFullYear();

/* ---- Reveal + counters ---- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in"); io.unobserve(e.target);
  e.target.querySelectorAll("[data-n]").forEach(s => {
    const to = +s.dataset.n, t0 = performance.now();
    (function f(t) {
      const p = Math.min((t - t0) / 1400, 1);
      s.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  });
}), { threshold: .15 });
document.querySelectorAll(".rv").forEach(e => io.observe(e));

/* ---- Projects showcase ---- */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover)").matches;
  const seen = (el, cb) => new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { threshold: .25 }).observe(el);

  /* browser frame: screenshots scroll by themselves, then cross-fade to the next */
  document.querySelectorAll("[data-bw]").forEach(box => {
    const slides = [...box.querySelectorAll(".sl")], tabs = [...box.querySelectorAll(".bw-tabs button")];
    const view = box.querySelector(".bw-view"), bar = box.querySelector(".bw-prog b");
    let i = 0, pan = null, pb = null, hold = false, vis = false, swiped = false, rt, x0 = 0;
    const imgOf = n => slides[n].querySelector("img");
    const sync = () => [pan, pb].forEach(a => { if (!a || a.playState === "finished") return; (hold || !vis) ? a.pause() : a.play(); });
    function run(n) {
      pan && pan.cancel(); pb && pb.cancel(); pan = pb = null;
      if (reduce) return;
      const img = imgOf(n), dist = Math.min(0, view.clientHeight - img.offsetHeight);
      const dur = Math.min(9500, Math.max(4600, 2400 + Math.abs(dist) * 13));
      pan = img.animate([
        { transform: "translateY(0)" },
        { transform: "translateY(0)", offset: .14, easing: "cubic-bezier(.45,.05,.35,1)" },
        { transform: `translateY(${dist}px)`, offset: .86 },
        { transform: `translateY(${dist}px)` }
      ], { duration: dur, fill: "both", easing: "linear" });
      pb = bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: dur, fill: "both", easing: "linear" });
      pan.onfinish = () => go(i + 1);
    }
    function go(n) {
      n = (n + slides.length) % slides.length;
      if (pan) { const o = imgOf(i); o.style.transform = getComputedStyle(o).transform; }
      i = n;
      slides.forEach((s, k) => s.classList.toggle("on", k === i));
      tabs.forEach((t, k) => t.classList.toggle("on", k === i));
      run(i); sync();
    }
    tabs.forEach((t, k) => t.addEventListener("click", () => go(k)));
    box.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { hold = true; sync(); } });
    box.addEventListener("pointerleave", () => { hold = false; sync(); });
    view.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    view.addEventListener("touchend", e => {
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) { swiped = true; setTimeout(() => swiped = false, 400); go(i + (dx < 0 ? 1 : -1)); }
    });
    view.addEventListener("click", e => { if (swiped) e.preventDefault(); });
    if (canHover && !reduce) {
      box.addEventListener("pointermove", e => {
        if (e.pointerType !== "mouse") return;
        const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        box.style.transform = `perspective(1200px) rotateY(${x * 5}deg) rotateX(${-y * 4}deg)`;
      });
      box.addEventListener("pointerleave", () => { box.style.transform = ""; });
    }
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { run(i); sync(); }, 250); });
    seen(box, v => { vis = v; sync(); });
    go(0);
  });

  /* phones: 3D coverflow with auto-play */
  document.querySelectorAll("[data-phones]").forEach(box => {
    const ph = [...box.querySelectorAll(".phone")], dots = [...box.querySelectorAll(".ph-dots button")];
    const cap = box.querySelector(".ph-cap"), cb = cap.querySelector("b"), cs = cap.querySelector("span"), ct = cap.querySelector("small");
    const stage = box.querySelector(".ph-stage");
    let i = 0, t = null, hold = false, vis = false, x0 = 0;
    function set(n) {
      i = (n + ph.length) % ph.length;
      ph.forEach((p, k) => { const d = (k - i + ph.length) % ph.length; p.dataset.pos = d === 0 ? "c" : d === 1 ? "r" : d === ph.length - 1 ? "l" : "b"; });
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
      const a = ph[i]; cb.textContent = a.dataset.cap; cs.textContent = a.dataset.d; ct.textContent = a.dataset.tag;
      cap.classList.remove("sw"); void cap.offsetWidth; cap.classList.add("sw");
    }
    function play() { clearInterval(t); if (!reduce && !hold && vis) t = setInterval(() => set(i + 1), 4200); }
    ph.forEach((p, k) => p.addEventListener("click", e => { if (p.dataset.pos !== "c") { e.preventDefault(); set(k); play(); } }));
    dots.forEach((d, k) => d.addEventListener("click", () => { set(k); play(); }));
    stage.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { hold = true; play(); } });
    stage.addEventListener("pointerleave", () => { hold = false; play(); });
    stage.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", e => {
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { set(i + (dx < 0 ? 1 : -1)); play(); }
    });
    seen(box, v => { vis = v; play(); });
    set(0);
  });
  /* Language Club: endless, tilted screenshot wall */
document.querySelectorAll("[data-wall]").forEach(st => {
  st.querySelectorAll(".lc-col").forEach(col => {
    const set = [...col.children];
    for (let n = 0; n < 3; n++) set.forEach(t => { const c = t.cloneNode(true); c.setAttribute("aria-hidden", "true"); col.appendChild(c); });
  });
  if (matchMedia("(hover: hover)").matches) {
    st.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const r = st.getBoundingClientRect();
      st.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5) * 2);
      st.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5) * 2);
    });
    st.addEventListener("pointerleave", () => { st.style.setProperty("--px", 0); st.style.setProperty("--py", 0); });
  }
  new IntersectionObserver(es => es.forEach(e => st.classList.toggle("off", !e.isIntersecting)), { threshold: .1 }).observe(st);
});
})();

/* ---- Contact form (EmailJS) ---- */
let type = "Website";
$("ch").addEventListener("click", e => {
  if (e.target.tagName !== "BUTTON") return;
  [...$("ch").children].forEach(b => b.classList.toggle("on", b === e.target));
  type = e.target.textContent;
});
$("f").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, st = $("st");
  const d = Object.fromEntries(new FormData(f)); d.type = type;
  let ok = true;
  ["n", "e", "m"].forEach(id => {
    const el = $(id), bad = !el.value.trim() || (id === "e" && !el.checkValidity());
    el.parentElement.classList.toggle("err", bad); if (bad) ok = false;
  });
  if (!ok) { st.textContent = "Please fill all fields correctly."; return; }
  st.textContent = "Sending…";
  try {
    const r = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service_id: "service_nbpkxnn", template_id: "template_c5tvdpq", user_id: "HfyZaYAmRNPexTrEG", template_params: d })
    });
    if (!r.ok) throw 0;
    st.textContent = "✅ Sent! I’ll reply soon."; f.reset();
  } catch {
    st.textContent = "Opening your email app instead…";
    location.href = "mailto:farhantareqofficial@gmail.com?subject=" + encodeURIComponent("Project: " + type) +
      "&body=" + encodeURIComponent(d.message + "\n\n— " + d.from_name + " (" + d.reply_to + ")");
  }
});

/* ---- 3D card tilt ---- */
if (matchMedia("(hover:hover)").matches) {
  document.querySelectorAll(".card:not(form)").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(700px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
    });
    c.addEventListener("pointerleave", () => c.style.transform = "");
  });
}
