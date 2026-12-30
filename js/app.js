/* Portfolio prototype: routing, About panel, project pages and the WebGL arc carousel.
   All content comes from data/content.js (window.SITE_CONTENT). */
(() => {
  "use strict";

  /* ---------- Language ----------
     English is the base text; an "fa" object next to it holds the Persian version, and anything
     missing there falls back to English. The address (?lang=fa) wins, then the visitor's last
     choice, then the browser's language. */
  const UI = {
    en: {
      about: "About", close: "Close", aboutMe: "About me", cv: "Read my CV", experience: "Experience", education: "Education",
      capabilities: "Capabilities", awards: "Awards & Recognition", email: "Email", cvFile: "CV (PDF)", copy: "Copy email address", copied: "Email copied",
      type: "Type", role: "Role", client: "Client", view: "View project", instagram: "Watch on Instagram", language: "Language",
      play: "Play", pause: "Pause", withSound: "Play with sound", mute: "Mute", seek: "Seek", full: "Full screen", previous: "Previous", next: "Next",
      stage: "Projects. Use left and right arrow keys to browse, Enter to open.", list: "Project list", projects: "Projects",
      closeProject: "Home: back to all projects", home: "Home",
      viewOf: (n) => `View ${n} live project`, prevOf: (n) => `Previous project: ${n}`, nextOf: (n) => `Next project: ${n}`,
      open: (n) => `Open ${n}`, item: (k) => `Item ${k}`, position: (n, i, all) => `${n}, project ${i} of ${all}`, times: (n) => `${n} times`,
    },
    fa: {
      about: "درباره من", close: "بستن", aboutMe: "درباره من", cv: "رزومه من", experience: "سابقه کار", education: "تحصیلات",
      capabilities: "مهارت‌ها", awards: "جوایز", email: "ایمیل", cvFile: "رزومه (PDF)", copy: "کپی نشانی ایمیل", copied: "ایمیل کپی شد",
      type: "نوع کار", role: "نقش من", client: "کارفرما", view: "دیدن پروژه", instagram: "تماشا در اینستاگرام", language: "زبان",
      play: "پخش", pause: "توقف", withSound: "پخش با صدا", mute: "بی‌صدا", seek: "جلو و عقب بردن", full: "تمام‌صفحه", previous: "قبلی", next: "بعدی",
      stage: "پروژه‌ها. با کلیدهای چپ و راست جابه‌جا شوید و با Enter باز کنید.", list: "فهرست پروژه‌ها", projects: "پروژه‌ها",
      closeProject: "خانه: برگشت به همه پروژه‌ها", home: "صفحه اول",
      viewOf: (n) => `دیدن پروژه ${n}`, prevOf: (n) => `پروژه قبلی: ${n}`, nextOf: (n) => `پروژه بعدی: ${n}`,
      open: (n) => `باز کردن ${n}`, item: (k) => `مورد ${k}`, position: (n, i, all) => `${n}، پروژه ${i} از ${all}`, times: (n) => `${n} بار`,
    },
  };
  let lang = (() => {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "fa" || q === "en") return q;
    try { const s = localStorage.getItem("site-lang"); if (s === "fa" || s === "en") return s; } catch (_) { /* private mode */ }
    return /^fa\b/i.test(navigator.language || "") ? "fa" : "en";
  })();
  const t = (k, ...a) => { const v = UI[lang][k]; return typeof v === "function" ? v(...a) : v; };
  const num = (n) => Number(n).toLocaleString(lang === "fa" ? "fa-IR" : "en-US");
  const filled = (v) => (Array.isArray(v) ? v.length > 0 : v !== "" && v != null);
  function localize(o) {
    if (Array.isArray(o)) return o.map(localize);
    if (!o || typeof o !== "object") return o;
    const out = {};
    for (const [k, v] of Object.entries(o)) if (k !== "fa") out[k] = localize(v);
    if (lang === "fa" && o.fa) for (const [k, v] of Object.entries(o.fa)) if (filled(v)) out[k] = v;
    return out;
  }
  let SITE, PROJECTS, INTRO, ITEMS;
  // Carousel items: the first card is the personal intro card, then the projects.
  function readContent() {
    SITE = localize(window.SITE_CONTENT);
    PROJECTS = SITE.projects.filter((p) => !p.hidden); // "hidden" keeps a project in the editor only
    INTRO = SITE.intro || {};
    ITEMS = [{ kind: "intro" }, ...PROJECTS.map((p) => ({ kind: "project", p }))];
  }
  readContent();
  const N = PROJECTS.length, M = ITEMS.length;
  const itemName = (it) => (it.kind === "intro" ? INTRO.label || t("aboutMe") : it.p.name);
  const isRTL = (t) => /[\u0590-\u08FF\uFB1D-\uFEFF]/.test(t || "");
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reduceMQ.matches;
  reduceMQ.addEventListener?.("change", (e) => { reduced = e.matches; });
  const mod = (a, n) => ((a % n) + n) % n;
  const pageTitle = (p) => (p ? `${p.name} | ${SITE.person.name}` : `${SITE.person.name} | ${SITE.person.title}`);

  /* ---------- Static content (filled again whenever the language changes) ---------- */
  function fillPage() {
  root.lang = lang; root.dir = lang === "fa" ? "rtl" : "ltr";
  $$("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
  $$("[data-t-label]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.tLabel)));
  $$("#lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.lang === lang)));
  $$('[data-bind="name"]').forEach((el) => (el.textContent = SITE.person.name));
  $$('[data-bind="title"]').forEach((el) => (el.textContent = SITE.person.title));
  document.title = pageTitle();

  const linkList = $("#project-links"); linkList.replaceChildren();
  PROJECTS.forEach((p) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = `#${p.slug}`;
    a.textContent = `${p.name}, ${p.type}`;
    li.append(a);
    linkList.append(li);
  });

  const A = SITE.about;
  ["#about-text", "#experience", "#education", "#caps", "#awards", "#cta-more"].forEach((id) => $(id).replaceChildren());
  $$("#about-links > a").forEach((el) => el.remove());
  $("#about-title").textContent = A.heading;
  A.paragraphs.forEach((text) => { const p = document.createElement("p"); p.textContent = text; $("#about-text").append(p); });
  const cvList = (listId, headId, rows, main, sub) => {
    const ul = $(listId);
    if (!rows || !rows.length) { $(headId).hidden = true; ul.hidden = true; return; }
    rows.forEach((r) => {
      const li = document.createElement("li");
      const left = document.createElement("span");
      const b = document.createElement("span"); b.className = "cv-main"; b.textContent = r[main];
      left.append(b);
      if (r[sub]) { const m = document.createElement("span"); m.className = "cv-sub"; m.textContent = r[sub]; left.append(m); }
      const y = document.createElement("span"); y.className = "count"; y.textContent = r.years || "";
      li.append(left, y);
      ul.append(li);
    });
  };
  cvList("#experience", "#exp-head", A.experience, "role", "company");
  cvList("#education", "#edu-head", A.education, "title", "place");
  A.capabilities.forEach((text) => { const li = document.createElement("li"); li.textContent = text; $("#caps").append(li); });
  if (!(A.awards || []).length) { $("#awards-head").hidden = true; $("#awards").hidden = true; }
  (A.awards || []).forEach((aw) => {
    const li = document.createElement("li");
    const n = document.createElement("span"); n.textContent = aw.name;
    const c = document.createElement("span"); c.className = "count"; c.textContent = `×${num(aw.count)}`;
    c.setAttribute("aria-label", t("times", num(aw.count)));
    li.append(n, c);
    $("#awards").append(li);
  });
  $("#cta-text").textContent = A.cta.text;
  const ctaBtn = $("#cta-btn"); ctaBtn.textContent = A.cta.buttonLabel; ctaBtn.href = A.cta.url;
  const linksRow = $("#about-links");
  // Telegram and Instagram are buttons next to the email button; other links stay in the row below.
  const isChat = (l) => /^https?:\/\/(www\.)?(t\.me|telegram\.me|instagram\.com)\//i.test(l.url || "");
  const linkEl = (l) => {
    const a = document.createElement("a");
    a.href = l.url; a.target = "_blank"; a.rel = "noopener"; a.textContent = l.label;
    return a;
  };
  A.links.filter(isChat).forEach((l) => { const a = linkEl(l); a.className = "pill-btn alt"; $("#cta-more").append(a); });
  A.links.filter((l) => !isChat(l)).reverse().forEach((l) => linksRow.prepend(linkEl(l)));
  if (A.cvFile) {
    const a = document.createElement("a");
    a.href = A.cvFile; a.target = "_blank"; a.rel = "noopener"; a.textContent = t("cvFile");
    linksRow.prepend(a);
  }
  const emailLink = $("#email-link");
  emailLink.href = `mailto:${A.email}`;
  emailLink.title = A.email;
  }

  /* ---------- About panel ---------- */
  const about = $("#about");
  const backdrop = $("#about-backdrop");
  const langSwitch = $("#lang");
  let lastFocus = null;
  let aboutTimer = 0;
  function openAbout() {
    if (!about.hidden) return;
    lastFocus = document.activeElement;
    clearTimeout(aboutTimer);
    about.hidden = false; backdrop.hidden = false;
    $("#home").inert = true; $(".site-header").inert = true;
    about.getBoundingClientRect(); // commit start state so the slide animates
    root.classList.add("about-is-open");
    $(".about-close").focus({ preventScroll: true });
  }
  function closeAbout() {
    if (about.hidden) return;
    root.classList.remove("about-is-open");
    $("#home").inert = false; $(".site-header").inert = false;
    aboutTimer = setTimeout(() => { about.hidden = true; backdrop.hidden = true; }, reduced ? 0 : 700);
    lastFocus?.focus?.({ preventScroll: true });
  }
  $(".about-open").addEventListener("click", openAbout);
  $(".about-close").addEventListener("click", closeAbout);
  backdrop.addEventListener("click", closeAbout);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || about.hidden) return;
    const f = [...$$("button", langSwitch), ...$$("a[href], button", about)].filter((el) => el.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  const copyStatus = $("#copy-status");
  let copyTimer = 0;
  function showCopy(msg) {
    copyStatus.textContent = msg;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => (copyStatus.textContent = ""), 2600);
  }
  function legacyCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.append(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }
  $("#copy-email").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(SITE.about.email);
      showCopy(t("copied"));
    } catch (_) {
      showCopy(legacyCopy(SITE.about.email) ? t("copied") : SITE.about.email);
    }
  });

  /* ---------- Project page ---------- */
  const projectEl = $("#project");
  const gallery = $("#gallery");
  const pf = (k) => $(`[data-p="${k}"]`, projectEl);

  function mediaEl(m, eager) {
    if (m.type === "video") {
      const v = document.createElement("video");
      v.src = m.src; v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute("playsinline", ""); v.preload = eager ? "auto" : "metadata";
      v.autoplay = !reduced;
      if (m.poster) v.poster = m.poster;
      if (m.alt) v.setAttribute("aria-label", m.alt);
      return v;
    }
    // GIFs, JPGs, PNGs, WebPs and SVGs all use <img>.
    const img = document.createElement("img");
    img.src = m.src; img.alt = m.alt || "";
    img.loading = eager ? "eager" : "lazy"; img.decoding = "async";
    return img;
  }

  /* Project page video: starts muted (browsers only autoplay without sound) and offers sound,
     pause and a seek bar. Turning sound on restarts the film and mutes the other videos. */
  const ICON = {
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M8.5 6v12M15.5 6v12"/>',
    soundOn: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
    full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    soundOff: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
  };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const clock = (sec) => { const s = Math.floor(sec || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

  function videoFigure(m, eager, scope = gallery) {
    const fig = document.createElement("figure");
    fig.className = "player";
    const v = mediaEl(m, eager);
    const bar = document.createElement("div");
    bar.className = "player-bar"; bar.dir = "ltr";
    const button = (cls) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; return b; };
    const playBtn = button("player-btn"), soundBtn = button("player-btn player-sound");
    const seek = document.createElement("input");
    seek.type = "range"; seek.min = 0; seek.max = 1000; seek.value = 0; seek.className = "player-seek";
    seek.setAttribute("aria-label", t("seek"));
    const time = document.createElement("span"); time.className = "player-time";
    bar.append(playBtn, seek, time);
    if (m.sound !== false) bar.append(soundBtn);
    const fullBtn = button("player-btn player-full");
    fullBtn.innerHTML = icon("full"); fullBtn.setAttribute("aria-label", t("full"));
    fullBtn.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (fig.requestFullscreen) fig.requestFullscreen().catch(() => {});
      else v.webkitEnterFullscreen?.(); // iPhone
    });
    bar.append(fullBtn);
    fig.append(v, bar);

    const paint = () => {
      playBtn.innerHTML = icon(v.paused ? "play" : "pause");
      playBtn.setAttribute("aria-label", t(v.paused ? "play" : "pause"));
      soundBtn.innerHTML = icon(v.muted ? "soundOff" : "soundOn") + (v.muted ? `<span dir="auto">${t("withSound")}</span>` : "");
      soundBtn.setAttribute("aria-label", t(v.muted ? "withSound" : "mute"));
      fig.classList.toggle("is-paused", v.paused);
      fig.classList.toggle("is-loud", !v.muted);
    };
    const tick = () => {
      const f = v.duration ? v.currentTime / v.duration : 0;
      if (!seek.matches(":active")) seek.value = f * 1000;
      seek.style.setProperty("--p", `${(seek.value / 10).toFixed(2)}%`);
      seek.setAttribute("aria-valuetext", clock(v.currentTime));
      time.textContent = `${clock(v.currentTime)} / ${clock(v.duration)}`;
    };
    const toggle = () => (v.paused ? v.play().catch(() => {}) : v.pause());
    const setSound = (on) => {
      if (on) {
        $$("video", scope).forEach((o) => { if (o !== v) { o.muted = true; o.loop = true; } });
        if (!fig.dataset.heard) { v.currentTime = 0; fig.dataset.heard = "1"; }
      }
      v.muted = !on; v.loop = !on;
      if (on) v.play().catch(() => {});
    };
    playBtn.addEventListener("click", toggle);
    soundBtn.addEventListener("click", () => setSound(v.muted));
    v.addEventListener("click", () => (v.muted && m.sound !== false ? setSound(true) : toggle()));
    seek.addEventListener("input", () => { if (v.duration) v.currentTime = (seek.value / 1000) * v.duration; tick(); });
    ["play", "pause", "volumechange"].forEach((n) => v.addEventListener(n, paint));
    ["timeupdate", "loadedmetadata", "seeked"].forEach((n) => v.addEventListener(n, tick));
    paint(); tick();
    return fig;
  }
  const stopVideos = () => $$("video", gallery).forEach((v) => v.pause());

  /* ---------- Gallery layouts ----------
     project.layout: "page" (default, one column of large media), "square" (equal square tiles) or
     "mixed" (tiles keep their own shape and are packed into full rows). Grid tiles open in a viewer.
     Media can carry "ratio" (width / height); without it the shape is read when the file loads. */
  const PORTRAIT = 0.85;
  const isGrid = (p) => p.layout === "square" || p.layout === "mixed";

  function textBlock(m) {
    const box = document.createElement("div");
    box.className = "text-block"; box.dir = "auto";
    if (m.title) { const head = document.createElement("h2"); head.textContent = m.title; box.append(head); }
    String(m.text || "").split(/\n\s*\n/).filter(Boolean).forEach((para) => {
      const el = document.createElement("p"); el.textContent = para.trim(); box.append(el);
    });
    return box;
  }

  // Calls done(ratio) as soon as the shape of a media item is known.
  function whenShaped(m, el, done) {
    if (m.ratio > 0) { done(m.ratio); return; }
    const read = () => { const w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight; if (w && h) done(w / h); };
    el.addEventListener(el.tagName === "VIDEO" ? "loadedmetadata" : "load", read, { once: true });
    read();
  }

  // Tall media sit side by side in pairs; one without a neighbour is centred. Nothing is taller than the screen.
  function pairPortraits() {
    let run = [];
    const flush = () => { run.forEach((el, k) => el.classList.toggle("is-alone", run.length % 2 === 1 && k === run.length - 1)); run = []; };
    [...gallery.children].forEach((el) => { if (el.classList.contains("is-portrait")) run.push(el); else flush(); });
    flush();
  }

  function pageItem(m, k) {
    if (m.type === "text") return textBlock(m);
    let fig;
    if (m.type === "video") fig = videoFigure(m, k < 2);
    else { fig = document.createElement("figure"); fig.append(mediaEl(m, k < 2)); }
    whenShaped(m, $("img, video", fig), (ratio) => {
      fig.style.setProperty("--ratio", ratio);
      fig.classList.add("is-shaped");
      fig.classList.toggle("is-portrait", ratio < PORTRAIT);
      pairPortraits();
    });
    return fig;
  }

  // Short silent previews play only while their tile is on screen.
  const tileObserver = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting && !reduced && !document.hidden) target.play().catch(() => {}); else target.pause();
  }), { root: projectEl, threshold: 0.35 });

  function tileEl(m, k, items) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tile";
    const name = m.title || m.alt || t("item", num(k + 1));
    b.setAttribute("aria-label", t("open", name));
    const cover = m.poster || (m.type === "image" ? m.src : "");
    if (cover) { const img = document.createElement("img"); img.src = cover; img.alt = ""; img.loading = k < 6 ? "eager" : "lazy"; img.decoding = "async"; b.append(img); }
    const clip = m.type === "video" && (m.preview || (!cover && m.src));
    if (clip) {
      const v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = cover ? "none" : "metadata";
      v.src = clip; v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
      v.addEventListener("playing", () => v.classList.add("is-on"), { once: true });
      if (!cover) v.classList.add("is-on");
      b.append(v); tileObserver.observe(v);
    }
    if (m.title) { const c = document.createElement("span"); c.className = "tile-name"; c.dir = "auto"; c.textContent = m.title; b.append(c); }
    b.addEventListener("click", () => openLightbox(items, k));
    return b;
  }

  // Splits tiles into rows of nearly equal height that all fill the full width (least total deviation).
  function packRows(ratios, width, gap, target) {
    const n = ratios.length, best = [0], from = [0];
    for (let j = 1; j <= n; j++) {
      best[j] = Infinity; let sum = 0;
      for (let i = j - 1; i >= 0; i--) {
        sum += ratios[i];
        const h = (width - gap * (j - 1 - i)) / sum;
        const cost = best[i] + Math.pow(Math.log(h / target), 2);
        if (cost < best[j]) { best[j] = cost; from[j] = i; }
      }
    }
    const rows = [];
    for (let j = n; j > 0; j = from[j]) rows.unshift([from[j], j]);
    return rows;
  }

  let gridWatcher = null;
  const viewerItems = (p) => p.gallery.filter((m) => (isGrid(p) ? m.type !== "text" : m.still));
  function renderGallery(p) {
    gridWatcher?.disconnect(); gridWatcher = null; tileObserver.disconnect();
    const layout = isGrid(p) ? p.layout : "page";
    projectEl.dataset.layout = layout;
    if (layout === "page") { 
      const stills = viewerItems(p); // small pictures, two in a row, that open in the viewer
      gallery.replaceChildren(...p.gallery.map((m) => {
        if (!m.still) return pageItem(m);
        const b = tileEl(m, stills.indexOf(m), stills); b.style.aspectRatio = m.ratio || 1.7778; return b;
      }));
      pairPortraits(); return;
    }
    const items = viewerItems(p);
    const tiles = items.map((m, k) => tileEl(m, k, items));
    const grid = document.createElement("div");
    grid.className = `tiles tiles-${layout}`;
    gallery.replaceChildren(grid, ...p.gallery.filter((m) => m.type === "text").map(textBlock));
    if (layout === "square") { grid.append(...tiles); return; }
    const ratios = items.map((m) => m.ratio || 1);
    let shown = "";
    const arrange = () => {
      const w = grid.clientWidth; if (!w) return;
      const gap = parseFloat(getComputedStyle(grid).rowGap) || 0;
      const rows = packRows(ratios, w, gap, Math.max(200, Math.min(400, w * 0.3)));
      const key = JSON.stringify([rows, ratios]); if (key === shown) return; shown = key;
      grid.replaceChildren(...rows.map(([a, b]) => {
        const row = document.createElement("div"); row.className = "tile-row";
        for (let k = a; k < b; k++) { tiles[k].style.flexGrow = ratios[k]; tiles[k].style.aspectRatio = ratios[k]; row.append(tiles[k]); }
        return row;
      }));
    };
    items.forEach((m, k) => { const el = $("img, video", tiles[k]); if (el && !m.ratio) whenShaped(m, el, (x) => { ratios[k] = x; arrange(); }); });
    gridWatcher = new ResizeObserver(arrange); gridWatcher.observe(grid);
    arrange();
  }

  /* ---------- Viewer for grid tiles ---------- */
  const lightbox = $("#lightbox"), lbStage = $("#lb-stage");
  let lbItems = [], lbIndex = 0;
  function showInLightbox(i) {
    lbIndex = mod(i, lbItems.length);
    const m = lbItems[lbIndex];
    $$("video", lbStage).forEach((v) => v.pause());
    let fig;
    if (m.type === "video") fig = videoFigure(m, true, lbStage);
    else { fig = document.createElement("figure"); fig.append(mediaEl(m, true)); }
    whenShaped(m, $("img, video", fig), (x) => fig.style.setProperty("--ratio", x));
    lbStage.replaceChildren(fig);
    $("#lb-title").textContent = m.title || "";
    $("#lb-text").textContent = m.text || "";
    const link = $("#lb-link"); link.hidden = !m.link; if (m.link) link.href = m.link;
    $("#lb-count").textContent = `${num(lbIndex + 1)} / ${num(lbItems.length)}`;
  }
  function openLightbox(items, i) {
    lbItems = items;
    $$("video", gallery).forEach((v) => v.pause());
    lightbox.showModal();
    lightbox.append(langSwitch); // an open dialog covers everything outside it
    showInLightbox(i);
  }
  function closeLightbox() { if (lightbox.open) lightbox.close(); }
  lightbox.addEventListener("close", () => {
    $$("video", lbStage).forEach((v) => v.pause()); lbStage.replaceChildren();
    document.body.append(langSwitch);
    $$(".tile video", gallery).forEach((v) => { tileObserver.unobserve(v); tileObserver.observe(v); });
  });
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox || e.target === lbStage) closeLightbox(); });
  $("#lb-close").addEventListener("click", closeLightbox);
  $("#lb-prev").addEventListener("click", () => showInLightbox(lbIndex - 1));
  $("#lb-next").addEventListener("click", () => showInLightbox(lbIndex + 1));

  function renderProject(i, keepOpen) {
    const p = PROJECTS[i];
    const prev = PROJECTS[mod(i - 1, N)], next = PROJECTS[mod(i + 1, N)];
    $("#project-title").textContent = p.name;
    pf("type").textContent = p.type;
    pf("role").textContent = p.role;
    pf("client-row").hidden = !p.client;
    const desc = pf("desc");
    desc.replaceChildren(...[].concat(p.description || []).filter(Boolean).map((text) => {
      const el = document.createElement("p"); el.dir = "auto"; el.textContent = text; return el;
    }));
    const client = pf("client");
    client.textContent = p.client;
    if (p.clientUrl) client.href = p.clientUrl; else client.removeAttribute("href");
    const view = pf("view");
    // Shown only when the project has a link and its "showViewButton" switch is not turned off.
    view.hidden = !p.viewUrl || p.showViewButton === false;
    if (p.viewUrl) { view.href = p.viewUrl; view.setAttribute("aria-label", t("viewOf", p.name)); }
    pf("name").textContent = p.name; pf("name").dataset.slug = `#${p.slug}`;
    pf("prev").href = `#${prev.slug}`;
    pf("prev").setAttribute("aria-label", t("prevOf", prev.name));
    pf("next").href = `#${next.slug}`;
    pf("next").setAttribute("aria-label", t("nextOf", next.name));
    stopVideos();
    if (!keepOpen) closeLightbox();
    renderGallery(p);
    if (!keepOpen) projectEl.scrollTop = 0;
    document.title = pageTitle(p);
  }

  let currentView = "home";
  function setView(view, index) {
    const wasProject = currentView === "project";
    currentView = view;
    if (view === "project") {
      closeAbout();
      renderProject(index);
      carousel?.jumpTo(index);
      root.dataset.view = "project";
      projectEl.setAttribute("aria-hidden", "false");
      $("#home").inert = true; $(".site-header").inert = true;
      // re-trigger the rise animation when switching between projects
      if (wasProject) { gallery.style.animation = "none"; gallery.offsetHeight; gallery.style.animation = ""; }
      if (!wasProject) $(".project-close").focus({ preventScroll: true });
      carousel?.pause(true);
    } else {
      root.dataset.view = "home";
      projectEl.setAttribute("aria-hidden", "true");
      $("#home").inert = false; $(".site-header").inert = false;
      document.title = pageTitle();
      carousel?.pause(false);
      if (wasProject) {
        stopVideos(); closeLightbox();
        $("#stage").focus({ preventScroll: true });
        setTimeout(() => { if (currentView === "home") gallery.replaceChildren(); }, 600);
      }
    }
  }

  function route() {
    const m = location.hash.match(/^#(?:\/?projects\/)?([\w-]+)/);
    const idx = m ? PROJECTS.findIndex((p) => p.slug === m[1]) : -1;
    if (idx >= 0) setView("project", idx);
    else setView("home");
  }

  document.addEventListener("keydown", (e) => {
    if (lightbox.open) { // Escape is handled by the dialog itself
      if (e.target.type === "range") return;
      const dir = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (dir) showInLightbox(lbIndex + (root.dir === "rtl" ? -dir : dir));
      return;
    }
    if (e.key === "Escape") {
      if (!about.hidden) { closeAbout(); return; }
      if (currentView === "project") { location.hash = ""; return; }
    }
    if (currentView === "project" && !e.altKey && !e.metaKey && !e.ctrlKey) {
      const t = e.target;
      if (t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))) return;
      const back = root.dir === "rtl" ? "ArrowRight" : "ArrowLeft", on = root.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
      if (e.key === back) { location.hash = pf("prev").getAttribute("href"); }
      if (e.key === on) { location.hash = pf("next").getAttribute("href"); }
    }
  });

  /* ---------- Loader ---------- */
  const loaderBar = $(".loader-bar");
  function setLoad(fr) {
    loaderBar.style.width = `${Math.round(fr * 100)}%`;
    if (fr >= 1) $(".loader").classList.add("is-done");
  }

  /* ---------- Indicator ----------
     A curved line that fills as you move through the projects: empty on the first, full on the
     last, and it empties again as the carousel wraps from the last project back to the first.
     Below it, project names roll vertically with the scroll. */
  const arcFill = $("#arc-fill");
  const arcLen = arcFill.getTotalLength();
  arcFill.style.strokeDasharray = `${arcLen} ${arcLen}`;
  const reel = $("#reel");
  const live = $("#live");
  const reelItems = [0, 1, 2, 3].map(() => {
    const el = document.createElement("span");
    el.className = "reel-item";
    reel.append(el);
    return el;
  });
  // Size the window to the longest name so it never jumps in width.
  function sizeReel() {
    const probe = document.createElement("span");
    probe.className = "reel-item"; probe.style.visibility = "hidden";
    reel.append(probe);
    let w = 0;
    ITEMS.forEach((it) => { probe.textContent = itemName(it); w = Math.max(w, probe.offsetWidth); });
    probe.remove();
    reel.parentElement.style.setProperty("--reel-w", `${Math.ceil(w)}px`);
  }
  let shownIndex = -1;
  function drawArc(pos) {
    const f = mod(pos, M);                       // 0 .. M
    const last = Math.max(1, M - 1);
    const p = f <= last ? f / last : 1 - (f - last); // 0→1 across the projects, 1→0 while wrapping
    arcFill.style.strokeDashoffset = (arcLen * (1 - p)).toFixed(2);
  }
  function updateIndicator(pos, speed = 0) {
    drawArc(pos);
    // Name reel: the names above and below roll through the box as the carousel turns.
    const base = Math.floor(pos);
    reelItems.forEach((el, k) => {
      const idx = base - 1 + k;
      const off = idx - pos;                    // -2..2, 0 = centred
      const name = itemName(ITEMS[mod(idx, M)]);
      if (el.textContent !== name) el.textContent = name;
      el.style.transform = `translate3d(-50%, ${(off * 100).toFixed(2)}%, 0)`;
      el.style.opacity = Math.max(0, 1 - Math.abs(off) * 1.15).toFixed(3);
    });
    const i = mod(Math.round(pos), M);
    if (i !== shownIndex) {
      shownIndex = i;
      live.textContent = i === 0 ? itemName(ITEMS[0]) : t("position", ITEMS[i].p.name, num(i), num(N));
    }
  }

  /* ---------- Hover line ----------
     A short teaser that follows the mouse over the centre card. It hints at what is inside and never
     says "click". Projects whose page has a video with sound get a line about hearing it.
     A project can set its own text with "hoverLine". */
  const TEASERS = {
    sound: {
      en: ["You should hear this one", "The picture is only half of it", "It's better out loud"],
      fa: ["این یکی شنیدنیه", "تصویر فقط نصف ماجراست", "با صدای بلند قشنگ‌تره"],
    },
    plain: {
      en: ["There's more to this one", "It doesn't stop here"],
      fa: ["داستانش ادامه داره", "تازه اولشه"],
    },
  };
  function teaser(p) {
    if (p.hoverLine && p.hoverLine.trim()) return p.hoverLine.trim();
    const loud = p.gallery.some((m) => m.type === "video" && m.sound !== false);
    const lines = TEASERS[loud ? "sound" : "plain"][lang];
    return lines[PROJECTS.indexOf(p) % lines.length];
  }

  /* ---------- Carousel ---------- */
  let carousel = null;

  function createCarousel() {
    const stage = $("#stage");
    const canvas = $("#gl");
    const opts = { antialias: true, alpha: false, powerPreference: "high-performance" };
    const gl = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
    if (!gl) return null;
    const isGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;

    // Cards sit on the OUTSIDE of a cylinder of radius R (convex): the centre card bulges toward
    // the viewer and side cards turn away into depth. The camera is CAM in front of the centre card.
    // Cards are 16:10 on wide screens and 4:5 on portrait phones (media is cover-cropped).
    const GAP = 0.14, R = 3.0, CAM = 3.2;
    let CW = 1.6, CH = 1.0, STEP = (CW + GAP) / R; // STEP: angle between neighbouring cards
    const isPortrait = () => window.innerWidth / window.innerHeight < 0.9;
    const SEGS = 48;

    const vsSrc = `
      attribute vec2 aUv;
      uniform float uAngle; uniform mat4 uProj; uniform vec2 uSizeV; uniform vec4 uTilt; uniform vec3 uBend;
      varying vec2 vUv;
      void main(){
        vUv = aUv;
        float a = uAngle + (aUv.x - 0.5) * uSizeV.x / ${R.toFixed(3)};
        vec3 n = vec3(sin(a), 0.0, cos(a)); // outward normal of the arc
        vec3 p = vec3(${R.toFixed(3)} * sin(a), (aUv.y - 0.5) * uSizeV.y, ${R.toFixed(3)} * (cos(a) - 1.0) - ${CAM.toFixed(3)});
        // Hover bend: the card surface swells toward the viewer around the cursor (uBend.xy = uv, z = amount).
        vec2 d = (aUv - uBend.xy) * uSizeV;
        p += n * uBend.z * exp(-dot(d, d) / 0.18);
        // Mouse tilt: the whole arc turns a little toward the cursor around the centre card,
        // so the edge nearest the pointer comes forward, and drifts slightly toward it.
        vec3 pivot = vec3(0.0, 0.0, -${CAM.toFixed(3)});
        vec3 q = p - pivot;
        float cx = cos(uTilt.y), sx = sin(uTilt.y);
        q = vec3(q.x, q.y * cx - q.z * sx, q.y * sx + q.z * cx);
        float cy = cos(uTilt.x), sy = sin(uTilt.x);
        q = vec3(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy);
        p = q + pivot + vec3(uTilt.z, uTilt.w, 0.0);
        gl_Position = uProj * vec4(p, 1.0);
      }`;
    const fsSrc = `
      precision mediump float;
      uniform sampler2D uMap; uniform vec2 uScale; uniform vec2 uSize; uniform float uDim; uniform float uReady; uniform float uAlpha;
      uniform float uShift; uniform float uTime; uniform vec2 uParallax; uniform sampler2D uLabel; uniform float uHasLabel;
      varying vec2 vUv;
      float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
      void main(){
        vec2 size = uSize;
        float d = rbox((vUv - 0.5) * size, size * 0.5, 0.045);
        float a = 1.0 - smoothstep(-0.006, 0.0, d);
        // RGB shift: the red and blue channels slide apart in the direction of travel, more at speed,
        // with a little uneven row tearing so fast swipes look like a signal glitch.
        vec2 uv = (vUv - 0.5) * uScale * 0.96 + 0.5 + uParallax;
        float tear = 1.0 + 0.8 * sin(vUv.y * 38.0 + uTime * 9.0) * sin(vUv.y * 7.0 - uTime * 3.0);
        vec2 o = vec2(uShift * tear, 0.0);
        vec3 tex = vec3(texture2D(uMap, uv + o).r, texture2D(uMap, uv + o * 0.25).g, texture2D(uMap, uv - o).b);
        vec3 col = mix(vec3(0.085, 0.085, 0.09), tex, uReady);
        // Project name: a soft shade at the bottom and the name drawn on top (texture made from a canvas).
        col *= 1.0 - uHasLabel * 0.55 * smoothstep(0.38, 0.0, vUv.y);
        vec4 lab = texture2D(uLabel, vUv + o * 0.6);
        col = mix(col, lab.rgb, lab.a * uHasLabel);
        col *= uDim * (1.0 - 0.12 * smoothstep(0.0, 0.5, abs(vUv.x - 0.5)));
        gl_FragColor = vec4(col, a * uAlpha);
      }`;
    function shader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const U = {};
    ["uAngle", "uProj", "uSizeV", "uSize", "uMap", "uScale", "uDim", "uReady", "uAlpha", "uShift", "uTime", "uTilt", "uParallax", "uBend", "uLabel", "uHasLabel"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

    // A strip of SEGS columns, so the card bends smoothly.
    const verts = [];
    for (let k = 0; k < SEGS; k++) {
      const u0 = k / SEGS, u1 = (k + 1) / SEGS;
      verts.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1);
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const aUv = gl.getAttribLocation(prog, "aUv");
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
    const VCOUNT = verts.length / 2;

    gl.clearColor(11 / 255, 11 / 255, 12 / 255, 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.uniform1i(U.uMap, 0);
    gl.uniform1i(U.uLabel, 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");

    function makeTex() {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([22, 22, 23, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    }
    // Images are drawn into a power-of-two canvas so mipmaps work everywhere (crisp at an angle).
    function uploadImage(tex, img) {
      const big = Math.max(window.innerWidth, window.innerHeight) * Math.min(window.devicePixelRatio || 1, 2) > 1400;
      const cv = document.createElement("canvas");
      cv.width = big ? 2048 : 1024; cv.height = big ? 1024 : 512;
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }

    let loaded = 0;
    const bump = () => { loaded++; setLoad(loaded / M); };

    const cards = ITEMS.map((it, i) => {
      const p = it.p;
      const card = { kind: it.kind, p, i, tex: makeTex(), label: null, scale: [1, 1], media: [16, 10], ready: 0, shown: 0, offset: 0, bend: 0, bu: 0.5, bv: 0.5, video: null, videoOn: false };
      const setCover = (w, h) => { card.media = [w, h]; };
      if (it.kind === "intro") { bump(); return card; } // drawn by buildOverlays()
      card.label = makeTex();
      const src = (isPortrait() && p.card.mobileSrc) || p.card.src;
      const loadImage = (src, done) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          try { setCover(img.naturalWidth || 16, img.naturalHeight || 10); uploadImage(card.tex, img); done(true); }
          catch (err) { console.warn("Card image could not be used:", src, err); done(false); }
        };
        img.onerror = () => done(false);
        img.src = src;
      };
      if (p.card.type === "video") {
        let counted = false;
        const count = () => { if (!counted) { counted = true; bump(); } };
        if (p.card.poster) loadImage(p.card.poster, (ok) => { if (ok && !card.videoOn) card.ready = 1; count(); });
        const v = document.createElement("video");
        v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", "");
        v.preload = "auto"; v.crossOrigin = "anonymous"; v.src = src;
        v.addEventListener("loadeddata", () => { setCover(v.videoWidth || 16, v.videoHeight || 10); card.videoOn = true; count(); }, { once: true });
        v.addEventListener("error", count, { once: true });
        card.video = v;
      } else {
        loadImage(src, (ok) => { if (ok) card.ready = 1; bump(); });
      }
      return card;
    });

    /* ---------- Canvas-drawn overlays ----------
       The intro card is drawn on a canvas (a light, typographic card unlike the media cards), and each
       project card gets a transparent canvas with its name: bottom-left for English, bottom-right for
       Persian/Arabic. Both are redrawn when the card shape changes (phone portrait vs wide) or fonts load. */
    let introPhoto = null;
    if (INTRO.photo) { const im = new Image(); im.onload = () => { introPhoto = im; buildOverlays(true); }; im.src = INTRO.photo; }
    const fontFor = (text, weight, px) => `${weight} ${Math.round(px)}px ${isRTL(text) ? '"Vazirmatn", Tahoma' : '"Inter", "Helvetica Neue", Arial'}, sans-serif`;
    function wrap(ctx, text, maxW) {
      const words = String(text || "").split(/\s+/).filter(Boolean), lines = [];
      let line = "";
      for (const w of words) { const next = line ? line + " " + w : w; if (ctx.measureText(next).width > maxW && line) { lines.push(line); line = w; } else line = next; }
      if (line) lines.push(line);
      return lines;
    }
    function drawIntro(portrait) {
      const W = portrait ? 1024 : 1600, H = portrait ? 1280 : 1000;
      const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      const ctx = cv.getContext("2d");
      const name = SITE.person.name, rtl = isRTL(name);
      ctx.fillStyle = "#eeece6"; ctx.fillRect(0, 0, W, H);
      const m = W * (portrait ? 0.08 : 0.06);
      const x0 = rtl ? W - m : m;
      ctx.direction = rtl ? "rtl" : "ltr";
      ctx.textAlign = rtl ? "right" : "left";
      ctx.textBaseline = "alphabetic";
      // top row: label and availability
      const small = W * (portrait ? 0.034 : 0.019);
      ctx.fillStyle = "#77756f"; ctx.font = fontFor(INTRO.label, 500, small);
      ctx.fillText(INTRO.label || t("aboutMe"), x0, m + small);
      if (INTRO.availability) {
        ctx.font = fontFor(INTRO.availability, 500, small);
        const tw = ctx.measureText(INTRO.availability).width;
        const ax = rtl ? m : W - m, dotX = rtl ? ax + tw + small * 0.9 : ax - tw - small * 0.9;
        ctx.textAlign = rtl ? "left" : "right"; ctx.fillStyle = "#1c1c1c";
        ctx.fillText(INTRO.availability, ax, m + small);
        ctx.fillStyle = "#2f9e5b"; ctx.beginPath(); ctx.arc(dotX, m + small * 0.62, small * 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.textAlign = rtl ? "right" : "left";
      }
      // photo (optional): a rounded square on the far side
      let textW = W - 2 * m;
      if (introPhoto && !portrait) {
        const ps = H * 0.42, px = rtl ? m : W - m - ps, py = H * 0.3;
        ctx.save(); ctx.beginPath(); ctx.roundRect(px, py, ps, ps, ps * 0.08); ctx.clip();
        const ir = introPhoto.width / introPhoto.height, sw = ir > 1 ? introPhoto.height : introPhoto.width;
        ctx.drawImage(introPhoto, (introPhoto.width - sw) / 2, (introPhoto.height - sw) / 2, sw, sw, px, py, ps, ps);
        ctx.restore();
        textW -= ps + m;
      }
      // name, title, tagline
      const big = W * (portrait ? 0.11 : 0.072);
      ctx.fillStyle = "#141414"; ctx.font = fontFor(name, 600, big);
      const nameLines = wrap(ctx, name, textW);
      let y = H * (portrait ? 0.42 : 0.44);
      nameLines.forEach((l) => { ctx.fillText(l, x0, y); y += big * 1.05; });
      const mid = W * (portrait ? 0.045 : 0.026);
      ctx.fillStyle = "#5d5b56"; ctx.font = fontFor(SITE.person.title, 400, mid);
      ctx.fillText(SITE.person.title, x0, y + mid * 0.3); y += mid * 1.9;
      if (INTRO.tagline) {
        ctx.fillStyle = "#2a2a28"; ctx.font = fontFor(INTRO.tagline, 400, mid);
        wrap(ctx, INTRO.tagline, Math.min(textW, W * (portrait ? 0.84 : 0.5))).slice(0, 3).forEach((l) => { ctx.fillText(l, x0, y); y += mid * 1.35; });
      }
      // button
      const label = INTRO.button || t("cv");
      const bf = W * (portrait ? 0.036 : 0.02);
      ctx.font = fontFor(label, 500, bf);
      const bw = ctx.measureText(label).width + bf * 2.6, bh = bf * 2.6, by = H - m - bh;
      const bx = rtl ? W - m - bw : m;
      ctx.fillStyle = "#141414"; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh / 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.direction = isRTL(label) ? "rtl" : "ltr";
      ctx.fillText(label, bx + bw / 2, by + bh / 2 + bf * 0.36);
      return cv;
    }
    function drawLabel(text, portrait) {
      const W = portrait ? 1024 : 1600, H = portrait ? 1280 : 1000;
      const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      const ctx = cv.getContext("2d");
      const rtl = isRTL(text), px = W * (portrait ? 0.062 : 0.034), m = W * (portrait ? 0.07 : 0.045);
      ctx.font = fontFor(text, 600, px);
      ctx.direction = rtl ? "rtl" : "ltr";
      ctx.textAlign = rtl ? "right" : "left";
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = px * 0.4;
      ctx.fillText(text, rtl ? W - m : m, H - m);
      return cv;
    }
    let overlaysFor = null;
    function buildOverlays(force) {
      const portrait = CW < CH;
      if (overlaysFor === portrait && !force) return;
      overlaysFor = portrait;
      for (const c of cards) {
        if (c.kind === "intro") {
          const cv = drawIntro(portrait);
          c.media = [cv.width, cv.height];
          uploadImage(c.tex, cv);
          c.ready = 1;
        } else if (c.label) {
          uploadImage(c.label, drawLabel(c.p.name, portrait));
        }
      }
    }
    if (document.fonts) {
      Promise.all(["600 40px Inter", "400 40px Inter", "600 40px Vazirmatn", "400 40px Vazirmatn"].map((f) => document.fonts.load(f).catch(() => {})))
        .then(() => { buildOverlays(true); sizeReel(); });
    }

    /* Layout: choose a field of view so the centre card fills a set share of the screen. */
    let vw = 1, vh = 1, cardPx = 600, f = 1, aspect = 1;
    const proj = new Float32Array(16);
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = stage.clientWidth; vh = stage.clientHeight;
      canvas.width = Math.max(1, Math.round(vw * dpr)); canvas.height = Math.max(1, Math.round(vh * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = vw / vh;
      const dist = CAM;
      const portrait = aspect < 0.9;
      CW = portrait ? 1.28 : 1.6; CH = portrait ? 1.6 : 1.0; STEP = (CW + GAP) / R;
      gl.uniform2f(U.uSize, CW, CH); gl.uniform2f(U.uSizeV, CW, CH);
      buildOverlays();
      const wFrac = portrait ? 0.8 : aspect < 1.4 ? 0.62 : 0.5; // centre card's share of the width
      const hFrac = portrait ? 0.62 : 0.58;                       // ...and at most this share of the height
      const tan = Math.max(CW / (wFrac * 2 * dist * aspect), CH / (hFrac * 2 * dist));
      f = 1 / tan;
      const near = 0.1, far = 50;
      proj.fill(0);
      proj[0] = f / aspect; proj[5] = f;
      proj[10] = (far + near) / (near - far); proj[11] = -1;
      proj[14] = (2 * far * near) / (near - far);
      gl.uniformMatrix4fv(U.uProj, false, proj);
      cardPx = (CW / (2 * dist * tan * aspect)) * vw;
    }
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // Screen position of a point on the cylinder (for picking cards under the pointer).
    function toScreen(angle, y) {
      const x = R * Math.sin(angle), z = R * (Math.cos(angle) - 1) - CAM;
      return [((f / aspect) * x / -z + 1) * 0.5 * vw, (1 - (f * y) / -z) * 0.5 * vh];
    }
    // Card-space uv (0..1) of a screen point on card c (tilt ignored; it is small).
    function cardUv(c, clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      const px = clientX - r.left, py = clientY - r.top;
      const a0 = c.offset * STEP;
      let lo = 0, hi = 1;
      for (let k = 0; k < 18; k++) {
        const mid = (lo + hi) / 2;
        if (toScreen(a0 + (mid - 0.5) * (CW / R), 0)[0] < px) lo = mid; else hi = mid;
      }
      const u = (lo + hi) / 2, a = a0 + (u - 0.5) * (CW / R);
      const top = toScreen(a, CH / 2)[1], bot = toScreen(a, -CH / 2)[1];
      return [u, Math.min(1, Math.max(0, (bot - py) / (bot - top)))];
    }
    let hovered = null;
    function pick(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      const px = clientX - r.left, py = clientY - r.top;
      let best = null;
      for (const c of cards) {
        if (Math.abs(c.offset) > 2.5) continue;
        const a0 = c.offset * STEP; // card centre angle (positive offset = right)
        const poly = [];
        for (let k = 0; k <= 8; k++) poly.push(toScreen(a0 + (k / 8 - 0.5) * (CW / R), CH / 2));
        for (let k = 8; k >= 0; k--) poly.push(toScreen(a0 + (k / 8 - 0.5) * (CW / R), -CH / 2));
        let inside = false;
        for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
          const [xa, ya] = poly[a], [xb, yb] = poly[b];
          if ((ya > py) !== (yb > py) && px < ((xb - xa) * (py - ya)) / (yb - ya) + xa) inside = !inside;
        }
        if (inside && (!best || Math.abs(c.offset) < Math.abs(best.offset))) best = c;
      }
      return best;
    }

    /* Motion state (positions are measured in cards). */
    let pos = reduced ? 0 : -2.4, target = 0, vel = 0, intro = reduced ? 1 : 0;
    let dragging = false, downX = 0, downY = 0, lastX = 0, lastT = 0, moved = 0, pointerId = null;
    // Pointer position in -1..1 (y up) and its eased value; only active for a mouse over the stage.
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, px: 0, py: 0, inside: false };
    const hint = { el: $("#hint"), x: 0, y: 0, on: false, card: null };
    stage.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      mouse.px = e.clientX; mouse.py = e.clientY; mouse.inside = true;
      mouse.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.ty = -(((e.clientY - r.top) / r.height) * 2 - 1);
    });
    stage.addEventListener("pointerleave", () => { mouse.tx = 0; mouse.ty = 0; mouse.inside = false; hovered = null; });
    function updateHint(dt) {
      const on = !!hovered && hovered.kind === "project" && mouse.inside && !dragging && !paused
        && Math.abs(hovered.offset) < 0.25 && Math.abs(speed) < 0.8;
      if (on && hint.card !== hovered) { hint.card = hovered; hint.el.textContent = teaser(hovered.p); hint.w = hint.el.offsetWidth; }
      if (on !== hint.on) {
        hint.on = on;
        hint.el.classList.toggle("is-on", on);
        if (on) { hint.x = mouse.px; hint.y = mouse.py; }
      }
      if (!on) return;
      const k = reduced ? 1 : 1 - Math.exp(-dt * 14);
      hint.x += (mouse.px - hint.x) * k; hint.y += (mouse.py - hint.y) * k;
      const left = hint.x + 18 + hint.w > vw - 12 ? hint.x - 14 - hint.w : hint.x + 18;
      hint.el.style.transform = `translate3d(${left.toFixed(1)}px, ${(hint.y + 20).toFixed(1)}px, 0)`;
    }
    let wheelTimer = 0, paused = false, raf = 0, lastFrame = performance.now(), prevPos = pos, speed = 0;
    const nearest = (t) => Math.round(t);
    const go = (delta) => { target = nearest(target) + delta; };
    const openItem = (i) => { const it = ITEMS[mod(i, M)]; if (it.kind === "intro") openAbout(); else location.hash = `#${it.p.slug}`; };
    const openCurrent = () => openItem(nearest(pos));

    stage.addEventListener("wheel", (e) => {
      if (paused) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh : 1;
      const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
      if (!d) return;
      target += Math.max(-0.6, Math.min(0.6, d / (cardPx * 1.1)));
      const dir = Math.sign(d);
      clearTimeout(wheelTimer);
      // When the wheel stops, settle on the next card in the scroll direction
      // (a single mouse-wheel notch moves one card; tiny trackpad nudges spring back).
      wheelTimer = setTimeout(() => {
        target = dir > 0 ? Math.ceil(target - 0.12) : Math.floor(target + 0.12);
      }, 120);
    }, { passive: false });

    stage.addEventListener("pointerdown", (e) => {
      if (paused || (e.pointerType === "mouse" && e.button !== 0)) return;
      dragging = true; pointerId = e.pointerId; moved = 0; vel = 0;
      downX = lastX = e.clientX; downY = e.clientY; lastT = performance.now();
      target = pos;
      stage.setPointerCapture?.(e.pointerId);
      stage.classList.add("is-dragging");
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging) {
        if (e.pointerType === "mouse") {
          hovered = pick(e.clientX, e.clientY);
          stage.classList.toggle("is-hover", !!hovered);
          if (hovered) [hovered.tu, hovered.tv] = cardUv(hovered, e.clientX, e.clientY);
        }
        return;
      }
      if (e.pointerId !== pointerId) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dt = Math.max(1, now - lastT);
      moved = Math.max(moved, Math.hypot(e.clientX - downX, e.clientY - downY));
      const dPos = -dx / cardPx;
      pos += dPos; target = pos;
      vel = 0.7 * vel + 0.3 * (dPos / dt); // cards per ms, smoothed
      lastX = e.clientX; lastT = now;
    });
    function endDrag(e) {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      stage.classList.remove("is-dragging");
      if (performance.now() - lastT > 90) vel = 0;
      if (moved < 6 && e.type === "pointerup") {
        const c = pick(e.clientX, e.clientY);
        if (c && Math.abs(c.offset) < 0.5) openCurrent();
        else target = nearest(c ? pos + c.offset : pos);
        return;
      }
      target = nearest(pos + Math.max(-3, Math.min(3, vel * 260)));
    }
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    stage.addEventListener("keydown", (e) => {
      if (paused) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(-1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCurrent(); }
    });
    // Arrow keys also work on the home page when the carousel itself is not focused.
    document.addEventListener("keydown", (e) => {
      if (paused || e.target === stage || !about.hidden) return;
      if (e.target.closest && e.target.closest("a, button, input, textarea")) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    });

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, now - lastFrame) / 1000;
      lastFrame = now;
      if (!dragging) {
        if (reduced) pos = target;
        else pos += (target - pos) * (1 - Math.exp(-dt * 7.5));
        if (Math.abs(target - pos) < 0.0005) pos = target;
      }
      // Scroll speed (cards per second), smoothed; drives the RGB shift and the name reel.
      const turned = pos !== prevPos;
      const rawSpeed = dt > 0 ? (pos - prevPos) / dt : 0;
      prevPos = pos;
      speed += (rawSpeed - speed) * Math.min(1, dt * 10);
      const shift = reduced ? 0 : Math.max(-0.045, Math.min(0.045, speed * 0.012));
      gl.uniform1f(U.uShift, Math.abs(shift) < 0.0004 ? 0 : shift);
      gl.uniform1f(U.uTime, now / 1000);
      const follow = 1 - Math.exp(-dt * 4);
      const calm = dragging || reduced ? 0 : 1; // no tilt while dragging or with reduced motion
      mouse.x += (mouse.tx * calm - mouse.x) * follow;
      mouse.y += (mouse.ty * calm - mouse.y) * follow;
      gl.uniform4f(U.uTilt, -mouse.x * 0.075, mouse.y * 0.06, mouse.x * 0.05, mouse.y * 0.035);
      gl.uniform2f(U.uParallax, -mouse.x * 0.012, -mouse.y * 0.012);
      if (intro < 1) intro = Math.min(1, intro + dt / 1.1);
      const fade = 1 - Math.pow(1 - intro, 3);

      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const c of cards) c.offset = mod(c.i - pos + M / 2, M) - M / 2; // wrap to [-M/2, M/2)
      // Cards can move under a still mouse (wheel, arrow keys), so look again at what is under it.
      if (turned && mouse.inside && !dragging) hovered = pick(mouse.px, mouse.py);
      updateHint(dt);
      const order = cards.slice().sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset)); // far ones first
      for (const c of order) {
        const ao = Math.abs(c.offset);
        if (c.video) {
          const want = !reduced && !paused && ao < 1.6;
          if (want && c.video.paused) c.video.play().catch(() => {});
          else if (!want && !c.video.paused) c.video.pause();
        }
        if (Math.cos(c.offset * STEP) < 0.15) continue;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, c.tex);
        if (c.videoOn && c.video.readyState >= 2 && (!c.video.paused || !c.videoUploaded)) {
          try {
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c.video);
            c.videoUploaded = true; c.ready = 1;
          } catch (_) { c.videoOn = false; }
        }
        c.shown += (c.ready - c.shown) * Math.min(1, dt * 4);
        const bendOn = c === hovered && !dragging && !reduced && Math.abs(target - pos) < 0.3 ? 1 : 0;
        c.bend += (bendOn - c.bend) * Math.min(1, dt * 5);
        if (c.tu !== undefined) { c.bu += (c.tu - c.bu) * Math.min(1, dt * 8); c.bv += (c.tv - c.bv) * Math.min(1, dt * 8); }
        gl.uniform3f(U.uBend, c.bu, c.bv, c.bend * 0.14);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, c.label || c.tex);
        gl.uniform1f(U.uHasLabel, c.label ? 1 : 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1f(U.uAngle, c.offset * STEP);
        const ca = CW / CH, ta = c.media[0] / c.media[1];
        gl.uniform2f(U.uScale, ta > ca ? ca / ta : 1, ta > ca ? 1 : ta / ca);
        gl.uniform1f(U.uDim, 1 - Math.min(ao, 2.2) * 0.3);
        gl.uniform1f(U.uReady, c.shown);
        gl.uniform1f(U.uAlpha, fade);
        gl.drawArrays(gl.TRIANGLES, 0, VCOUNT);
      }
      updateIndicator(pos, speed);
    }

    function start() { if (!raf) { lastFrame = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; cards.forEach((c) => c.video && !c.video.paused && c.video.pause()); }
    document.addEventListener("visibilitychange", () => (document.hidden || paused ? stop() : start()));
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stop(); });
    start();

    return {
      relabel() { cards.forEach((c) => (c.p = ITEMS[c.i].p)); hint.card = null; buildOverlays(true); },
      jumpTo(i) {
        const cur = nearest(target);
        const d = mod(i + 1 - cur + M / 2, M) - M / 2; // i is a project index; item = i + 1
        target = pos = cur + Math.round(d);
        intro = 1;
      },
      pause(on) {
        paused = on;
        if (on) setTimeout(() => { if (paused) stop(); }, 550);
        else start();
      },
    };
  }

  function createFallback() {
    const stage = $("#stage");
    const list = document.createElement("div");
    list.className = "fallback";
    PROJECTS.forEach((p) => {
      const a = document.createElement("a");
      a.href = `#${p.slug}`;
      a.setAttribute("aria-label", p.name);
      a.append(mediaEl(p.card.type === "video" ? { ...p.card, alt: p.name } : { ...p.card, alt: p.name }, true));
      list.append(a);
    });
    $("#gl").remove();
    stage.removeAttribute("tabindex");
    stage.append(list);
    stage.style.cursor = "auto";
    const items = [...list.children];
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting && en.intersectionRatio > 0.6) updateIndicator(items.indexOf(en.target)); });
    }, { root: list, threshold: [0.6] });
    items.forEach((it) => io.observe(it));
    setLoad(1);
    return {
      relabel() { items.forEach((a, k) => a.setAttribute("aria-label", PROJECTS[k].name)); },
      jumpTo(i) { items[i]?.scrollIntoView({ inline: "center", block: "nearest" }); },
      pause() {},
    };
  }

  /* ---------- Language switch ---------- */
  const rememberInAddress = () => { const u = new URL(location.href); u.searchParams.set("lang", lang); history.replaceState(null, "", u); };
  function setLang(next) {
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem("site-lang", lang); } catch (_) { /* private mode */ }
    rememberInAddress();
    const openTile = lightbox.open ? lbIndex : -1, scroll = projectEl.scrollTop;
    readContent(); fillPage(); sizeReel(); shownIndex = -1;
    carousel.relabel();
    if (currentView !== "project") return;
    const i = PROJECTS.findIndex((p) => `#${p.slug}` === pf("name").dataset.slug);
    if (i < 0) return;
    if (openTile >= 0) { // keep the viewer open on the same piece
      lbItems = viewerItems(PROJECTS[i]);
      renderProject(i, true); showInLightbox(openTile);
    } else renderProject(i, true);
    projectEl.scrollTop = scroll;
  }
  $$("button", langSwitch).forEach((b) => b.addEventListener("click", () => setLang(b.lang)));

  fillPage(); sizeReel();
  try {
    carousel = createCarousel();
  } catch (err) {
    console.error(err);
    carousel = null;
  }
  if (!carousel) carousel = createFallback();
  updateIndicator(0);

  window.addEventListener("hashchange", route);
  route();
})();
