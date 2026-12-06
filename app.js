const $ = (s) => document.querySelector(s);
const state = { projects: [], filter: "ALL", activeId: "" };
const esc = (v="") => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const CONTACT_ICON_IDS = new Set(["none","email","wechat","bilibili","xiaohongshu","douyin","youtube","instagram","website","phone","link"]);
function contactIconSvg(id="link"){
 const common='viewBox="0 0 32 32"';
 const icons={
  email:`<svg ${common} viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="24" height="18" rx="3"/><path d="m5 9 11 9 11-9"/></svg>`,
  wechat:`<svg ${common} viewBox="0 0 32 32"><path fill="currentColor" d="M13.1 5.1C7.4 5.1 3 8.6 3 13c0 2.6 1.5 4.8 4.1 6.2l-.9 3.1 3.8-1.8c.9.2 1.9.4 3.1.4-.4-.9-.6-1.8-.6-2.8 0-4.1 3.9-7.4 8.8-7.4h.8c-1.1-3.2-4.7-5.6-9-5.6Zm-3.6 6.6a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Zm7.1 0a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Z"/><path fill="currentColor" d="M29 19.2c0-3.4-3.5-6.1-7.8-6.1s-7.8 2.7-7.8 6.1 3.5 6.1 7.8 6.1c.8 0 1.6-.1 2.4-.3l3 1.3-.7-2.4c1.9-1.1 3.1-2.8 3.1-4.7Zm-10.6-1.4a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>`,
  bilibili:`<svg ${common} viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 4 4 4m6-4-4 4"/><rect x="4" y="9" width="24" height="18" rx="4"/><path d="M11 15v6m10-6v6M4 15H2m28 0h-2"/></svg>`,
  xiaohongshu:`<svg ${common} viewBox="0 0 32 32"><rect x="2" y="3" width="28" height="26" rx="6" fill="currentColor"/><text x="16" y="19.4" text-anchor="middle" fill="#fff" font-size="7.3" font-weight="700" font-family="Arial,sans-serif">小红书</text></svg>`,
  douyin:`<svg ${common} viewBox="0 0 32 32"><path d="M19 4v15.1a5.2 5.2 0 1 1-4-5.1" fill="none" stroke="#25F4EE" stroke-width="3.4" stroke-linecap="round"/><path d="M21 3v15.1a5.2 5.2 0 1 1-4-5.1" fill="none" stroke="#FE2C55" stroke-width="3.4" stroke-linecap="round"/><path d="M20 4v15.1a5.2 5.2 0 1 1-4-5.1M20 4c1.3 3 3.4 4.7 6.4 5.2" fill="none" stroke="#171717" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  youtube:`<svg ${common} viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="5" fill="currentColor"/><path d="m13 11 8 5-8 5z" fill="#fff"/></svg>`,
  instagram:`<svg ${common} viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="24" height="24" rx="7"/><circle cx="16" cy="16" r="5.5"/><circle cx="23.3" cy="8.9" r="1.5" fill="currentColor" stroke="none"/></svg>`,
  website:`<svg ${common} viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="16" cy="16" r="12"/><path d="M4 16h24M16 4c4 4 5.5 8 5.5 12S20 24 16 28M16 4c-4 4-5.5 8-5.5 12S12 24 16 28"/></svg>`,
  phone:`<svg ${common} viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h4l2 6-3 2a20 20 0 0 0 8 8l2-3 6 2v4c0 2-1.5 3.5-3.5 3.5C14 26.5 5.5 18 5.5 7.5 5.5 5.5 7 4 9 4Z"/></svg>`,
  link:`<svg ${common} viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m13 19-2 2a5 5 0 0 1-7-7l4-4a5 5 0 0 1 7 0m4 3 2-2a5 5 0 0 1 7 7l-4 4a5 5 0 0 1-7 0m-6-6h12"/></svg>`
 };
 return id==="none"?"":(icons[id]||icons.link);
}

const PLACEHOLDER = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#161615"/><text x="8" y="4.7" font-size="0.62" fill="#7d786e" text-anchor="middle" dominant-baseline="middle" font-family="monospace" letter-spacing="0.1">NO COVER</text></svg>'
);

/* 封面路径：中文/空格做一次安全编码，data:/http(s) 直接返回 */
function coverUrl(p){
  const s = String(p || "").trim();
  if (!s) return PLACEHOLDER;
  if (/^(data:|blob:|https?:)/i.test(s)) return s;
  try {
    return encodeURI(decodeURI(s));
  } catch (e) {
    return encodeURI(s);
  }
}

function normalizeEmbed(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  let src = s;
  const match = s.match(/src\s*=\s*["']([^"']+)["']/i);
  if (match) src = match[1];
  if (src.startsWith("//")) src = "https:" + src;
  try {
    const u = new URL(src);
    const allowed = ["player.bilibili.com", "www.youtube-nocookie.com", "www.youtube.com", "player.vimeo.com"];
    if (allowed.includes(u.hostname)) return u.href;
    if (u.hostname === "open.douyin.com" && u.pathname === "/player/video" && u.searchParams.get("vid")) return u.href;
    if ((u.hostname === "www.douyin.com" || u.hostname === "douyin.com") && /^\/video\/\d+/.test(u.pathname)) {
      const id = u.pathname.match(/^\/video\/(\d+)/)[1];
      return `https://open.douyin.com/player/video?vid=${id}&autoplay=1`;
    }
    if (u.protocol === "https:" && /\.(mp4|webm)(\?.*)?$/i.test(u.pathname + u.search)) return u.href;
  } catch (e) {}
  return "";
}
function isDirectVideo(url=""){return /\.(mp4|webm)(\?.*)?$/i.test(url);}

/* ===== 数据与渲染 ===== */
function visibleProjects(){
  return state.projects
    .filter(p => p.published !== false && (state.filter === "ALL" || p.category === state.filter))
    .sort((a,b) => (a.order || 0) - (b.order || 0));
}

function renderFilters(){
  const cats = [...new Set(state.projects.filter(p => p.published !== false).map(p => p.category || "OTHER"))];
  const host = $("#filters");
  if (!host) return;
  host.innerHTML = ["ALL", ...cats].map(c =>
    `<button class="filter-button ${state.filter===c?"active":""}" type="button" data-filter="${esc(c)}">${c==="ALL"?"全部作品":esc(c)}</button>`
  ).join("");
  host.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    state.filter = b.dataset.filter;
    renderFilters();
    renderWorks();
  }));
}

function renderStage(p, index, total){
  const host = $("#workStage");
  if (!host) return;
  const cover = coverUrl(p.cover);
  const meta = [p.subtitle, p.category].filter(Boolean).join(" · ");
  const pad = (n) => String(n).padStart(2, "0");
  host.innerHTML = `<button class="stage" type="button" aria-label="播放作品：${esc(p.title)}">
    <img class="stage-img" src="${esc(cover)}" data-fallback="${esc(PLACEHOLDER)}" alt="${esc(p.title)}">
    <span class="stage-veil"></span>
    <span class="stage-top"><span>NOW SHOWING — ${pad(index+1)} / ${pad(total)}</span><span class="stage-cat">${esc(p.category||"FILM")}</span></span>
    <span class="stage-play" aria-hidden="true">▶</span>
    <span class="stage-bottom"><span class="stage-title">${esc(p.title)}</span><span class="stage-sub">${esc(meta)}</span></span>
  </button>`;
  const btn = host.querySelector(".stage");
  btn.addEventListener("click", () => openProject(p.id));
  const img = host.querySelector(".stage-img");
  img.addEventListener("error", () => { img.src = img.dataset.fallback || PLACEHOLDER; }, { once: true });
}

function setActiveWork(id){
  const list = visibleProjects();
  const index = list.findIndex(p => p.id === id);
  if (index < 0) return;
  state.activeId = id;
  renderStage(list[index], index, list.length);
  document.querySelectorAll("#workRail .rail-item").forEach(btn => {
    const on = btn.dataset.id === id;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

function renderWorks(){
  const published = state.projects.filter(p => p.published !== false);
  const countEl = $("#workCount");
  if (countEl) countEl.textContent = `${String(published.length).padStart(2,"0")} FILMS`;

  const list = visibleProjects();
  const rail = $("#workRail");

  if (!list.length){
    state.activeId = "";
    $("#workStage").innerHTML = `<div class="stage-empty">${state.filter==="ALL" ? "目前没有展示中的作品。" : "这个分类暂时没有作品。"}</div>`;
    if (rail) rail.innerHTML = "";
    return;
  }

  if (!list.some(p => p.id === state.activeId)) state.activeId = list[0].id;
  const index = list.findIndex(p => p.id === state.activeId);
  renderStage(list[index], index, list.length);

  if (rail){
    rail.innerHTML = list.map((p,i) => `<button class="rail-item ${p.id===state.activeId?"active":""}" type="button" data-id="${esc(p.id)}" aria-pressed="${p.id===state.activeId?"true":"false"}">
      <span class="rail-no">${String(i+1).padStart(2,"0")}</span>
      <span class="rail-thumb"><img src="${esc(coverUrl(p.cover))}" data-fallback="${esc(PLACEHOLDER)}" alt="" loading="lazy"></span>
      <span class="rail-text"><b>${esc(p.title)}</b><small>${esc(p.category||"FILM")}</small></span>
    </button>`).join("");

    rail.querySelectorAll(".rail-item").forEach(btn => {
      const id = btn.dataset.id;
      btn.addEventListener("mouseenter", () => setActiveWork(id));
      btn.addEventListener("focus", () => setActiveWork(id));
      btn.addEventListener("click", () => setActiveWork(id));
    });
    rail.querySelectorAll("img").forEach(img => img.addEventListener("error", () => {
      img.src = img.dataset.fallback || PLACEHOLDER;
    }, { once: true }));
  }
}

/* ===== 抖音播放器自适应缩放 ===== */
let douyinResizeHandler = null;
let douyinObserver = null;

function clearDouyinResize(){
  if (douyinResizeHandler) {
    window.removeEventListener("resize", douyinResizeHandler);
    douyinResizeHandler = null;
  }
  if (douyinObserver) {
    douyinObserver.disconnect();
    douyinObserver = null;
  }
}

function fitDouyin(box, allowRetry){
  const wrap = box.querySelector(".douyin-scale-wrap");
  if (!wrap) return;
  const iframe = wrap.querySelector("iframe");
  if (!iframe) return;
  const portrait = box.classList.contains("portrait-player");
  const baseW = portrait ? 720 : 1280;
  const baseH = portrait ? 1280 : 720;
  iframe.style.width  = baseW + "px";
  iframe.style.height = baseH + "px";
  wrap.style.width  = baseW + "px";
  wrap.style.height = baseH + "px";
  const availW = box.clientWidth;
  const availH = box.clientHeight;
  if (!availW || !availH) {
    if (allowRetry !== false) setTimeout(() => fitDouyin(box, false), 100);
    return;
  }
  const scale = Math.min(availW / baseW, availH / baseH);
  wrap.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

function openProject(id){
 const p = state.projects.find(x => x.id === id); if (!p) return;
 $("#modalCategory").textContent = p.category || "PROJECT";
 $("#modalTitle").textContent = p.title || "Untitled";
 $("#modalSubtitle").textContent = p.subtitle || "";
 $("#modalDescription").textContent = p.description || "";
 $("#modalTags").innerHTML = (p.tags || []).map(t => `<span class="modal-tag">${esc(t)}</span>`).join("");
 const url = normalizeEmbed(p.embed || "");
 const box = $("#modalVideo");
 const isDouyin = !!url && new URL(url).hostname === "open.douyin.com";
 const portrait = isDouyin && p.orientation === "portrait";
 box.classList.toggle("douyin-player", isDouyin);
 box.classList.toggle("portrait-player", portrait);
 clearDouyinResize();

 if (url){
   if (isDirectVideo(url)){
     box.innerHTML = `<video controls autoplay playsinline src="${esc(url)}"></video>`;
     const video = box.querySelector("video");
     if (video) video.play().catch(() => {});
   } else if (isDouyin){
     const douyinUrl = new URL(url);
     douyinUrl.searchParams.set("autoplay", "1");
     douyinUrl.searchParams.delete("muted");
     const iframeUrl = douyinUrl.href;
     const baseW = portrait ? 720 : 1280, baseH = portrait ? 1280 : 720;
     box.innerHTML = `<div class="douyin-scale-wrap" style="width:${baseW}px;height:${baseH}px"><iframe src="${esc(iframeUrl)}" width="${baseW}" height="${baseH}" style="width:${baseW}px;height:${baseH}px" title="${esc(p.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" scrolling="no" referrerpolicy="unsafe-url" allowfullscreen></iframe></div>`;
     douyinResizeHandler = () => fitDouyin(box);
     window.addEventListener("resize", douyinResizeHandler);
     if ("ResizeObserver" in window) {
       douyinObserver = new ResizeObserver(() => fitDouyin(box, false));
       douyinObserver.observe(box);
     }
     requestAnimationFrame(() => requestAnimationFrame(() => fitDouyin(box)));
   } else {
     const embedUrl = new URL(url);
     embedUrl.searchParams.set("autoplay", "1");
     box.innerHTML = `<iframe src="${esc(embedUrl.href)}" title="${esc(p.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" scrolling="no" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
   }
 } else {
   box.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center;color:#8b867c;font-size:13px">请在管理后台添加有效的视频嵌入代码</div>`;
 }

 const ext = $("#originalLink");
 if (url){ ext.style.display = "inline-flex"; ext.href = url; }
 else { ext.style.display = "none"; ext.removeAttribute("href"); }
 $("#modal").classList.add("open");
 $("#modal").setAttribute("aria-hidden", "false");
 document.body.classList.add("no-scroll");
 $("#modalClose").focus();
}

function closeModal(){
 clearDouyinResize();
 $("#modal").classList.remove("open");
 $("#modal").setAttribute("aria-hidden", "true");
 $("#modalVideo").innerHTML = "";
 document.body.classList.remove("no-scroll");
}

$("#modalClose").addEventListener("click", closeModal);
$("#modal").addEventListener("click", e => { if (e.target === $("#modal")) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

/* ===== 网站文案 ===== */
function renderHeroTitle(value){
  const el = document.querySelector(".tc-title");
  if (!el || value === undefined || value === null || value === "") return;
  const lines = String(value).split("\n");
  el.innerHTML = lines.map((line,i) =>
    `<span class="line"><span style="animation-delay:${(0.14 + i*0.09).toFixed(2)}s">${esc(line)}</span></span>`
  ).join("");
}

function renderContacts(methods){
  const host = $("#contactMethods");
  const list = (methods || []).filter(item => item && (item.name || item.value));
  if (host){
    host.innerHTML = list.map(item => {
      const name = esc(item.name || "联系");
      const value = esc(item.value || "");
      const rawUrl = (item.url || "").trim();
      const safeUrl = /^(https?:\/\/|mailto:|weixin:\/\/)/i.test(rawUrl) ? rawUrl : "";
      const content = safeUrl
        ? `<a href="${esc(safeUrl)}"${/^https?:\/\//i.test(safeUrl)?' target="_blank" rel="noopener noreferrer"':''}>${value}</a>`
        : `<span class="contact-value">${value}</span>`;
      const iconId = CONTACT_ICON_IDS.has(item.icon)
        ? item.icon
        : (/e-?mail/i.test(item.name||"") ? "email"
          : /微信/.test(item.name||"") ? "wechat"
          : /bilibili|哔哩|B站/i.test(item.name||"") ? "bilibili"
          : /小红书/.test(item.name||"") ? "xiaohongshu"
          : /抖音/.test(item.name||"") ? "douyin"
          : "link");
      return `<div class="contact-method"><span class="contact-icon contact-icon--${iconId}" aria-hidden="true">${contactIconSvg(iconId)}</span><span class="contact-method-name">${name}</span><strong>${content}</strong></div>`;
    }).join("");
  }

  const emailItem = list.find(it => it.icon === "email" || /e-?mail|邮箱/i.test(it.name || ""))
    || list.find(it => /^mailto:/i.test((it.url || "").trim()));
  const value = (emailItem && (emailItem.value || "")) || (list[0] && list[0].value) || "";
  const raw = (emailItem && emailItem.url) || "";
  const href = /^mailto:/i.test(raw) ? raw : (value ? `mailto:${value}` : "#");

  const mega = $("#megaMail");
  if (mega && value){ mega.textContent = value; mega.href = href; }
  const spec = $("#specMail");
  if (spec && value) spec.textContent = value;
}

function applySiteSettings(s = {}){
  const setText = (selector, value) => {
    if (value === undefined || value === null) return;
    const el = $(selector); if (el) el.textContent = value;
  };
  setText(".tc-kicker", s.heroKicker);
  renderHeroTitle(s.heroTitle);
  setText(".tc-sub", s.heroCaption);
  setText("#heroIntro", s.heroIntro);
  setText("#aboutTitle", s.aboutTitle);
  setText("#aboutText", s.aboutText);
  setText("#aboutNote", s.aboutNote);
  setText("#contactTitle", s.contactTitle || "开始合作");
  setText("#contactText", s.contactText);
  setText("#footerName", s.footerName || "鱼肠 YuChang");

  if (Array.isArray(s.skills)) {
    $("#skills").innerHTML = s.skills.map(x => `<span class="skill">${esc(x)}</span>`).join("");
  }

  let methods = Array.isArray(s.contactMethods) ? s.contactMethods : [];
  if (!methods.length && s.email) methods = [{ name:"Email", value:s.email, url:`mailto:${s.email}`, icon:"email" }];
  renderContacts(methods);
}

// Only accept live-preview updates from this site's own settings page.
window.addEventListener("message", event => {
  if (event.origin !== location.origin || event.data?.type !== "YC_LIVE_PREVIEW") return;
  applySiteSettings(event.data.settings || {});
});

async function init(){
  $("#year").textContent = new Date().getFullYear();

  const [projectsResult, settingsResult] = await Promise.allSettled([
    fetch("projects.json", { cache: "no-store" }).then(r => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }),
    fetch("site-settings.json", { cache: "no-store" }).then(r => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
  ]);

  if (projectsResult.status === "fulfilled"){
    state.projects = projectsResult.value;
    renderFilters();
    renderWorks();
  } else {
    $("#workStage").innerHTML = '<div class="stage-empty">作品列表暂时无法载入。请通过网站服务器预览，或检查 projects.json。</div>';
  }

  if (settingsResult.status === "fulfilled"){
    applySiteSettings(settingsResult.value);
  }
}
init();

// 分区滚动揭示
(() => {
  const targets = document.querySelectorAll(".works, .process, .about, .contact");
  if (!targets.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
  targets.forEach(el => { el.classList.add("reveal"); io.observe(el); });
})();
