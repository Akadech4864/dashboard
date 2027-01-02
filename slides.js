(function () {
  if (typeof TABS === "undefined") return;
  if (typeof ICP !== "undefined") {
    ICP.slide = '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/><path d="M10 8.5v4l3.5-2z"/>';
    ICP.sfs = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>';
    ICP.spdf = '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>';
    ICP.slnk = '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>';
    ICP.sedit = '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>';
    ICP.sone = '<rect x="3" y="6" width="18" height="12" rx="2"/>';
    ICP.sall = '<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/>';
    ICP.sl = '<path d="M15 5l-7 7 7 7"/>';
    ICP.sr = '<path d="M9 5l7 7-7 7"/>';
  }
  if (!TABS.some((t) => t[0] === "slides")) TABS.splice(1, 0, ["slides", "สไลด์ชี้แจง", "slide"]);
  if (typeof GROUPS !== "undefined" && GROUPS[0] && !GROUPS[0][1].includes("slides")) GROUPS[0][1].splice(1, 0, "slides");
})();

const SLV = { pick: true, d: 0, k: 0, m: innerWidth < 700 ? "all" : "one", fs: false, a: false, j: false };
const SLC = new Map();
const SLP = new Map();
const slDecks = () => (typeof DB !== "undefined" && DB && DB.decks) || [];
const slAlt = (d, k) => { const D = slDecks()[d]; return (D && D.s[k] && D.s[k].alt) || null; };
const slKey = (d, k, a) => `d${d + 1}_${String(k + 1).padStart(2, "0")}${(a === undefined ? SLV.a && d === SLV.d && k === SLV.k : a) && slAlt(d, k) ? "p" : ""}`;
function slGet(d, k, a) {
  const key = slKey(d, k, a);
  if (SLC.has(key)) return Promise.resolve(SLC.get(key));
  if (SLP.has(key)) return SLP.get(key);
  const p = fetchEnc(`img/${key}.enc`).then((e) => decrypt(KEY, e)).then((b) => { const u = URL.createObjectURL(new Blob([b], { type: "image/jpeg" })); SLC.set(key, u); SLP.delete(key); return u; })
    .catch((e) => { SLP.delete(key); throw e; });
  SLP.set(key, p); return p;
}
function slFill(img, d, k) {
  const D = slDecks()[d]; if (!D || !D.s[k]) return;
  const key = slKey(d, k); img.dataset.sk = key;
  img.src = SLC.get(key) || "data:image/jpeg;base64," + D.s[k].th;
  if (!SLC.has(key)) { img.classList.add("sllo"); slGet(d, k).then((u) => { if (img.dataset.sk === key) { img.src = u; img.classList.remove("sllo"); } }).catch(() => { }); }
}
const slGrp = () => slDecks().some((d) => d.group);
function slVid(img, d, k) {
  const box = img.parentElement, old = box.querySelector("video"); if (old) { old.pause(); old.remove(); }
  const S = slDecks()[d].s[k], jump = SLV.j; SLV.j = false; if (!S.v || (SLV.a && S.alt && !S.av) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const key = slKey(d, k) + "v", put = (u) => {
    if (img.dataset.sk !== slKey(d, k) || !img.isConnected || box.querySelector("video")) return;
    const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.src = u; v.style.opacity = 0;
    if (jump && +S.vl) v.onloadedmetadata = () => { v.currentTime = +S.vl; };
    v.onplaying = () => { v.style.opacity = 1; }; v.onended = () => { v.currentTime = +S.vl || 0; v.play().catch(() => { }); };
    img.insertAdjacentElement("afterend", v); v.play().catch(() => v.remove());
  };
  if (SLC.has(key)) return put(SLC.get(key));
  if (!SLP.has(key)) SLP.set(key, fetchEnc(`img/${key}.enc`).then((e) => decrypt(KEY, e)).then((b) => { const u = URL.createObjectURL(new Blob([b], { type: "video/mp4" })); SLC.set(key, u); SLP.delete(key); return u; }).catch((e) => { SLP.delete(key); throw e; }));
  SLP.get(key).then(put).catch(() => { });
}
const slUrl = (u) => (/^https:\/\/www\.canva\.com\/design\//.test(u || "") ? u : "");
function slLinks() {
  const A = DB.clinks || []; if (!A.length) return "";
  const btn = (x) => (!slUrl(x.u) ? "" : `<span class="slk ${x.k === "num" ? "allnum" : x.k === "view" ? "vw" : ""}"><a href="${slEsc(x.u)}" target="_blank" rel="noopener">${IC(x.k === "view" ? "slide" : "sedit", 20)}<span><b>${slEsc(x.t)}</b>${x.n ? `<small>${slEsc(x.n)}</small>` : ""}</span></a><button data-slcp="${slEsc(x.u)}" title="คัดลอกลิงก์" aria-label="คัดลอกลิงก์ ${slEsc(x.t)}">${IC("slnk", 17)}</button></span>`);
  const row = (r) => `<div class="slkr${r.main ? " main" : ""}"><div class="slkh"><b>${slEsc(r.label)}</b><small>${slEsc(r.sub || "")}</small>${r.warn ? `<em>${slEsc(r.warn)}</em>` : ""}</div><div class="slkb">${r.l.map(btn).join("")}</div></div>`;
  return `<h3 class="slg">ลิงก์ Canva ทั้งหมด <small>ปุ่มแก้ ใช้ได้เฉพาะบัญชี Canva ที่มีสิทธิ์</small></h3><div class="slks">${A.filter((r) => !r.old).map(row).join("")}${A.filter((r) => r.old).map((r) => `<details class="slko"><summary>${slEsc(r.label)} <small>${slEsc(r.sub || "")}</small></summary><div class="slkb">${r.l.map(btn).join("")}</div></details>`).join("")}</div>`;
}
function slPick() {
  const m = $("#main"), Ds = slDecks(), G = [...new Set(Ds.map((d) => d.group || "อื่น ๆ"))];
  m.innerHTML = `<style>${SL_CSS}</style><div class="slw"><div class="slh"><h2>${IC("slide")} เลือกชุดสไลด์</h2></div>
    ${slLinks()}
    ${G.map((g) => `<h3 class="slg">${slEsc(g)}</h3><div class="slpk">${Ds.map((d, i) => ((d.group || "อื่น ๆ") !== g ? "" : `<button class="slcd" data-slp="${i}" aria-label="เปิดชุด ${slEsc(g)} ${slEsc(d.label)}">
      <span class="slcv"><img alt="" src="data:image/jpeg;base64,${d.s[0].th}" data-slc="${i}">${d.s[0].v ? `<i>${IC("play", 16)} เคลื่อนไหว</i>` : ""}</span>
      <b>${slEsc(d.label)}</b><small>${d.sub ? slEsc(d.sub) + " · " : ""}${d.s.length} แผ่น · อัปเดต ${slEsc(slDt(d.made))}</small></button>`)).join("")}</div>`).join("")}</div>`;
  m.querySelectorAll("img[data-slc]").forEach((im) => slGet(+im.dataset.slc, 0).then((u) => { im.src = u; }).catch(() => { }));
  m.onclick = (e) => { const c = e.target.closest("[data-slcp]"); if (c) return slCopy(c.dataset.slcp); const b = e.target.closest("[data-slp]"); if (!b) return; SLV.d = +b.dataset.slp; SLV.k = 0; SLV.pick = false; SLV.m = innerWidth < 700 && !slDecks()[SLV.d].s[0].v ? "all" : "one"; slPage(); scrollTo(0, 0); };
}
const slEsc = (s) => (typeof esc === "function" ? esc(s) : String(s == null ? "" : s));
const slDt = (s) => (typeof dTh === "function" && s ? `${dTh(s.slice(0, 10))} ${s.slice(11)}` : s || "");

function slPage() {
  const m = $("#main"), Ds = slDecks();
  if (slGrp()) { const t = TABS.find((x) => x[0] === "slides"); if (t) t[1] = "สไลด์นำเสนอ"; }
  if (!Ds.length) { m.innerHTML = '<p class="muted">ยังไม่มีสไลด์ของคดีนี้</p>'; return; }
  if (slGrp() && SLV.pick) return slPick();
  if (SLV.d >= Ds.length) SLV.d = 0;
  const D = Ds[SLV.d]; SLV.k = Math.min(SLV.k, D.s.length - 1);
  const ib = (ic, t, a, on) => `<button class="ibx${on ? " on" : ""}" title="${t}" aria-label="${t}" ${a}>${IC(ic, 19)}</button>`;
  m.innerHTML = `<style>${SL_CSS}</style>
  <div class="slw">
    <div class="slh"><h2>${slGrp() ? `<button class="slbk" data-slbk title="เลือกชุดอื่น" aria-label="เลือกชุดอื่น">${IC("sl", 20)}</button> สไลด์${slEsc(D.group || "")}` : `${IC("slide")} สไลด์ชี้แจง`} <small>อัปเดต ${slEsc(slDt(D.made))} · ${D.s.length} แผ่น</small></h2>
      <span class="slt">${ib("sone", "ทีละแผ่น", 'data-slm="one"', SLV.m === "one")}${ib("sall", "เลื่อนดูทั้งหมด", 'data-slm="all"', SLV.m === "all")}${ib("sfs", "เต็มจอ", "data-slfs")}${D.pdf ? ib("spdf", `ดาวน์โหลด PDF (${Math.max(1, Math.round(D.pdfk / 102.4) / 10)} MB)`, "data-slpdf") : ""}${ib("slnk", "คัดลอกลิงก์หน้านี้", "data-sllink")}${/^https:\/\/www\.canva\.com\//.test(D.canva || "") ? `<a class="chip slca" href="${slEsc(D.canva)}" target="_blank" rel="noopener">เปิดใน Canva ↗︎</a>` : ""}</span></div>
    ${Ds.length > 1 ? `<div class="sld">${Ds.map((x, i) => x.group !== D.group ? "" : `<button class="chip${i === SLV.d ? " on" : ""}" data-sld="${i}">${slEsc(x.label)}</button>`).join("")}</div>` : ""}
    ${D.note ? `<p class="muted sln">${slEsc(D.note)}</p>` : ""}
    <div id="slBody"></div>
  </div>`;
  slPaint();
  m.onclick = (e) => {
    const b = e.target.closest("button,[data-slk]"); if (!b) return;
    if (b.dataset.sla != null) return slSwap(b.dataset.sla === "1");
    if (b.hasAttribute("data-slbk") || b.dataset.slm || b.dataset.sld != null || b.dataset.slk != null) SLV.a = false;
    if (b.hasAttribute("data-slbk")) { SLV.pick = true; slPage(); }
    else if (b.dataset.slm) { SLV.m = b.dataset.slm; slPage(); }
    else if (b.dataset.sld != null) { SLV.d = +b.dataset.sld; SLV.k = 0; slPage(); }
    else if (b.dataset.slk != null) { SLV.k = +b.dataset.slk; if (SLV.m === "all") { SLV.m = "one"; slPage(); } else slPaint(); }
    else if (b.dataset.slgo != null) slStep(+b.dataset.slgo);
    else if (b.hasAttribute("data-slfs")) slFull(true);
    else if (b.hasAttribute("data-slpdf")) slPdf();
    else if (b.hasAttribute("data-sllink")) slLink();
  };
}
function slPaint() {
  const box = $("#slBody"); if (!box) return;
  const D = slDecks()[SLV.d];
  if (SLV.m === "all") {
    box.innerHTML = `<div class="slall">${D.s.map((s, k) => `<figure><img alt="แผ่นที่ ${k + 1}" width="${s.w}" height="${s.h}" data-sa="${k}" loading="lazy"><figcaption>${k + 1} / ${D.s.length}</figcaption></figure>`).join("")}</div>`;
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); slFill(x.target, SLV.d, +x.target.dataset.sa); } }), { rootMargin: "600px 0px" });
    box.querySelectorAll("img[data-sa]").forEach((im) => { im.src = "data:image/jpeg;base64," + D.s[+im.dataset.sa].th; io.observe(im); });
    return;
  }
  box.innerHTML = `<div class="slst" id="slSt" style="aspect-ratio:${D.s[0].w}/${D.s[0].h};max-width:calc(max(100vh - 250px, 300px) * ${(D.s[0].w / D.s[0].h).toFixed(4)});margin-left:auto;margin-right:auto"><img id="slImg" alt="">
      <button class="slnv l" data-slgo="-1" aria-label="แผ่นก่อนหน้า">${IC("sl", 26)}</button><button class="slnv r" data-slgo="1" aria-label="แผ่นถัดไป">${IC("sr", 26)}</button>
      <span class="slno" id="slNo"></span></div>
    <div class="slab" id="slAb" role="group" aria-label="สลับหน่วยตัวเลข" hidden></div>
    <div class="slth" id="slTh">${D.s.map((s, k) => `<img data-slk="${k}" alt="แผ่นที่ ${k + 1}" src="data:image/jpeg;base64,${s.th}">`).join("")}</div>`;
  slSwipe($("#slSt"));
  slShow();
}
function slAltUi() {
  const A = slAlt(SLV.d, SLV.k);
  ["#slAb", "#slFsAb"].forEach((q) => { const el = $(q); if (!el) return; el.hidden = !A; el.innerHTML = A ? A.map((t, i) => `<button data-sla="${i}" aria-pressed="${!!i === SLV.a}" class="${!!i === SLV.a ? "on" : ""}">${slEsc(t)}</button>`).join("") : ""; });
  if (A) slGet(SLV.d, SLV.k, !SLV.a).catch(() => { });
}
function slSwap(a) { if (!slAlt(SLV.d, SLV.k) || a === SLV.a) return; SLV.a = a; SLV.j = true; slShow(); }
function slShow() {
  const D = slDecks()[SLV.d], img = $(SLV.fs ? "#slFsImg" : "#slImg"); if (!D || !img) return;
  slFill(img, SLV.d, SLV.k); slVid(img, SLV.d, SLV.k); slAltUi();
  const no = $(SLV.fs ? "#slFsNo" : "#slNo"); if (no) { no.textContent = `${SLV.k + 1} / ${D.s.length}`; no.style.animation = "none"; void no.offsetWidth; no.style.animation = ""; }
  $$("#slTh img").forEach((t) => t.classList.toggle("on", +t.dataset.slk === SLV.k));
  const on = $(`#slTh img[data-slk="${SLV.k}"]`); if (on && !SLV.fs) { const th = on.parentNode; th.scrollTo({ left: on.offsetLeft - th.offsetLeft - (th.clientWidth - on.offsetWidth) / 2, behavior: "smooth" }); }
  [SLV.k + 1, SLV.k + 2, SLV.k - 1].forEach((k) => { if (k >= 0 && k < D.s.length) slGet(SLV.d, k).catch(() => { }); });
}
function slStep(n) {
  const D = slDecks()[SLV.d]; if (!D) return;
  const k = Math.max(0, Math.min(D.s.length - 1, SLV.k + n)); if (k === SLV.k) return;
  SLV.k = k; SLV.a = false; slShow();
}
function slSwipe(el) {
  if (!el) return; let x0 = null, y0 = 0;
  el.addEventListener("touchstart", (e) => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
  el.addEventListener("touchend", (e) => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) slStep(dx < 0 ? 1 : -1); }, { passive: true });
}
function slFull(on) {
  let ov = $("#slFs");
  if (!on) { if (ov) ov.remove(); SLV.fs = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); slShow(); return; }
  if (SLV.m === "all") { SLV.m = "one"; slPage(); }
  ov = document.createElement("div"); ov.id = "slFs"; ov.className = "slfs";
  ov.innerHTML = `<style>${SL_CSS}</style><img id="slFsImg" alt=""><button class="slnv l" data-slgo="-1" aria-label="แผ่นก่อนหน้า">${IC("sl", 30)}</button><button class="slnv r" data-slgo="1" aria-label="แผ่นถัดไป">${IC("sr", 30)}</button>
    <span class="slno" id="slFsNo"></span><span class="slab" id="slFsAb" role="group" aria-label="สลับหน่วยตัวเลข" hidden></span><button class="slx" data-slx aria-label="ออกจากเต็มจอ">✕</button>`;
  document.body.appendChild(ov); SLV.fs = true;
  ov.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.sla != null) slSwap(b.dataset.sla === "1"); else if (b.hasAttribute("data-slx")) slFull(false); else if (b.dataset.slgo != null) slStep(+b.dataset.slgo); };
  let tm = 0; const wake = () => { ov.classList.remove("idle"); clearTimeout(tm); tm = setTimeout(() => ov.classList.add("idle"), 2500); };
  ["mousemove", "touchstart", "click"].forEach((k) => ov.addEventListener(k, wake, { passive: true })); wake();
  slSwipe(ov);
  if (ov.requestFullscreen) ov.requestFullscreen().catch(() => { });
  slShow();
}
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && SLV.fs) slFull(false); });
document.addEventListener("keydown", (e) => {
  if (typeof TAB === "undefined" || TAB !== "slides" || (slGrp() && SLV.pick) || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "")) return;
  if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && SLV.fs)) { e.preventDefault(); slStep(1); }
  else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); slStep(-1); }
  else if ((e.key === "p" || e.key === "P" || e.key === "%") && !e.ctrlKey && !e.metaKey && SLV.m === "one") slSwap(!SLV.a);
  else if (e.key === "Escape" && SLV.fs) slFull(false);
  else if ((e.key === "f" || e.key === "F") && SLV.m === "one") slFull(!SLV.fs);
});
async function slPdf() {
  const D = slDecks()[SLV.d]; if (!D || !D.pdf) return;
  toast("กำลังถอดรหัส PDF…");
  try {
    const b = await decrypt(KEY, await fetchEnc(`img/d${SLV.d + 1}.pdf.enc`)), u = URL.createObjectURL(new Blob([b], { type: "application/pdf" }));
    const a = document.createElement("a"); a.href = u; a.download = D.pdf; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000); $("#toast").hidden = true;
  } catch (e) { toast("ดาวน์โหลด PDF ไม่ได้: " + e.message); }
}
function slCopy(u) {
  const ok = () => toast("คัดลอกลิงก์แล้ว");
  if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, () => prompt("คัดลอกลิงก์", u)); else prompt("คัดลอกลิงก์", u);
}
function slLink() {
  const u = location.origin + location.pathname + "#slides";
  const ok = () => toast("คัดลอกลิงก์แล้ว — ผู้เปิดต้องใส่รหัสเข้าเว็บก่อน แล้วหน้านี้จะเปิดเอง");
  if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, () => prompt("คัดลอกลิงก์", u)); else prompt("คัดลอกลิงก์", u);
}
const SL_CSS = `
.slw{max-width:1320px;margin:0 auto}
.slh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between}
.slh h2{margin:0;display:flex;align-items:center;gap:8px}
.slh small{font-weight:400;opacity:.7;font-size:.8rem}
.slt{display:flex;gap:6px}
.sld{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0}
.sln{margin:8px 0 0;font-size:.85rem}
.slst{position:relative;margin-top:12px;background:#00264D;border-radius:12px;overflow:hidden;aspect-ratio:16/9;box-shadow:0 6px 24px rgba(0,0,0,.18)}
.slst img,.slfs img{width:100%;height:100%;object-fit:contain;display:block;transition:filter .25s}
.slst video,.slfs video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity .25s;pointer-events:none}
.slbk{border:0;background:rgba(0,51,102,.08);color:inherit;width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}.slbk:hover{background:rgba(0,51,102,.16)}
.slca{display:inline-flex;align-items:center;text-decoration:none;white-space:nowrap}
.slg{margin:18px 0 8px;font-size:1.05rem}
.slg small{font-weight:400;font-size:.8rem;opacity:.7;margin-left:6px}
.slks{display:flex;flex-direction:column;gap:10px}
.slkr,.slko{border:1px solid rgba(0,51,102,.16);border-radius:14px;background:var(--card,#fff);padding:12px 14px}
.slkr{display:grid;grid-template-columns:minmax(190px,240px) 1fr;gap:10px 16px;align-items:center}.slkr.main{border-color:#C99A00;box-shadow:0 0 0 1px #C99A00 inset}
.slkh{display:flex;flex-direction:column;gap:2px}.slkh b{font-size:1.02rem}.slkh small,.slko small{opacity:.72;font-size:.8rem;font-weight:400}.slkh em{font-style:normal;font-size:.78rem;color:#8A4B00;background:#FFF1D6;border-radius:8px;padding:2px 8px;align-self:flex-start}
.slkb{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.slk{display:flex;align-items:stretch;border:1px solid rgba(0,51,102,.22);border-radius:11px;overflow:hidden;min-height:52px}
.slk a{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:7px 10px;color:inherit;text-decoration:none}.slk a>span{display:flex;flex-direction:column;line-height:1.3;min-width:0}.slk a small{opacity:.75;font-size:.76rem}.slk svg{flex:none}
.slk button{border:0;border-left:1px solid rgba(0,51,102,.18);background:transparent;color:inherit;width:42px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.slk a:hover,.slk button:hover,.slk a:focus-visible,.slk button:focus-visible{background:rgba(0,51,102,.08)}
.slk.vw{background:#003366;color:#fff;border-color:#003366}.slk.vw button{border-left-color:rgba(255,255,255,.3)}.slk.vw a:hover,.slk.vw button:hover{background:rgba(255,255,255,.14)}
.slk.allnum{border-color:#C99A00;background:rgba(255,212,3,.16)}
.slko summary{cursor:pointer;font-weight:600}.slko .slkb{margin-top:10px}
@media (max-width:900px){.slkr{grid-template-columns:1fr}}@media (max-width:640px){.slkb{grid-template-columns:1fr}}
.slpk{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.slcd{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:10px 10px 12px;border:1px solid rgba(0,51,102,.16);border-radius:14px;background:var(--card,#fff);color:inherit;font:inherit;cursor:pointer;transition:box-shadow .15s,transform .15s}
.slcd:hover,.slcd:focus-visible{box-shadow:0 8px 24px rgba(0,38,77,.18);transform:translateY(-2px)}
.slcv{position:relative;display:flex;align-items:center;width:100%;aspect-ratio:16/9;border-radius:9px;overflow:hidden;background:#061529;margin-bottom:6px}.slcv img{width:100%;height:auto;display:block}
.slcv i{position:absolute;left:8px;bottom:8px;display:inline-flex;align-items:center;gap:4px;font-style:normal;font-size:.75rem;color:#fff;background:rgba(0,20,45,.72);border-radius:99px;padding:2px 9px}.slcv i svg{position:static;display:inline}
.slcd b{font-size:1rem}.slcd small{opacity:.7;font-size:.8rem}
img.sllo{filter:blur(6px) saturate(.9)}
.slnv{position:absolute;top:50%;transform:translateY(-50%);border:0;background:rgba(0,20,45,.38);color:#fff;width:44px;height:64px;border-radius:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:.75}
.slnv:hover{opacity:1;background:rgba(0,20,45,.6)}
.slnv.l{left:8px}.slnv.r{right:8px}
.slnv svg.ic{display:inline}
.slno{position:absolute;left:50%;transform:translateX(-50%);bottom:10px;background:rgba(0,20,45,.6);color:#fff;font-size:.8rem;padding:2px 10px;border-radius:99px;pointer-events:none;animation:slnof 2.2s ease forwards}
@keyframes slnof{0%,65%{opacity:1}100%{opacity:0}}
.slfs .slnv,.slfs .slx,.slfs .slab{transition:opacity .3s}.slfs.idle{cursor:none}.slfs.idle .slnv,.slfs.idle .slx,.slfs.idle .slab{opacity:0}
.slab{display:flex;width:max-content;margin:12px auto 0;padding:3px;border-radius:99px;background:rgba(0,51,102,.1)}.slab[hidden]{display:none}
.slab button{border:0;background:transparent;color:inherit;font:inherit;font-weight:600;min-width:72px;min-height:40px;padding:4px 18px;border-radius:99px;cursor:pointer}
.slab button.on{background:#003366;color:#fff}.slab button:focus-visible{outline:2px solid #C99A00;outline-offset:2px}
.slfs .slab{position:absolute;top:10px;right:62px;margin:0;padding:2px;background:rgba(0,20,45,.72);color:#fff}.slfs .slab button{min-width:52px;min-height:36px;padding:2px 12px}.slfs .slab button.on{background:#FFD403;color:#00264D}
.slth{display:flex;gap:8px;overflow-x:auto;padding:10px 2px 6px;scrollbar-width:thin}
.slth img{height:62px;width:auto;border-radius:6px;cursor:pointer;opacity:.6;border:2px solid transparent;flex:none}
.slth img.on{opacity:1;border-color:#FFD403}
.slall{display:flex;flex-direction:column;gap:14px;margin-top:12px}
.slall figure{margin:0}
.slall img{width:100%;height:auto;display:block;border-radius:10px;background:#00264D;box-shadow:0 4px 16px rgba(0,0,0,.15)}
.slall figcaption{text-align:center;font-size:.78rem;opacity:.65;margin-top:4px}
.slfs{position:fixed;inset:0;z-index:9999;background:#000;display:flex;align-items:center;justify-content:center}
.slfs .slx{position:absolute;top:10px;right:12px;border:0;background:rgba(255,255,255,.15);color:#fff;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer}
@media (max-width:640px){.slnv{width:34px;height:52px}.slth img{height:48px}.slst{border-radius:8px}}
`;
window.pSlides = () => { if (!document.querySelector("#main .slw")) SLV.pick = true; slPage(); };
