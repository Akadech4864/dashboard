/* สไลด์ชี้แจงผู้บังคับบัญชาในเว็บ (ผู้ใช้สั่ง 10 ธ.ค. 69 "อัพเดทสไลด์เข้าไปในเว็บแอพเพื่อให้ผู้บังคับบัญชาเห็น เพราะอัพเดทบ่อย")
   - ข้อมูล DB.decks = [{label, note, made, s: [{th, w, h}], pdf, pdfk}] จาก build_data (site.json "decks") ; ภาพเต็ม img/dN_kk.enc / PDF img/dN.pdf.enc (เข้ารหัส)
   - หน้า #slides (ลิงก์ตรงหลังเข้าระบบ) : ทีละแผ่น (ปัด / ลูกศร / แป้นซ้าย-ขวา / เต็มจอ) หรือ เลื่อนดูทั้งหมด ; ดาวน์โหลด PDF ; คัดลอกลิงก์
   - ไม่มี DB.decks = ไม่แสดงเมนู (shell.js) ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
(function () {
  if (typeof TABS === "undefined") return;
  if (typeof ICP !== "undefined") {
    ICP.slide = '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/><path d="M10 8.5v4l3.5-2z"/>';
    ICP.sfs = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>';
    ICP.spdf = '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>';
    ICP.slnk = '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>';
    ICP.sone = '<rect x="3" y="6" width="18" height="12" rx="2"/>';
    ICP.sall = '<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/>';
    ICP.sl = '<path d="M15 5l-7 7 7 7"/>';
    ICP.sr = '<path d="M9 5l7 7-7 7"/>';
  }
  if (!TABS.some((t) => t[0] === "slides")) TABS.splice(1, 0, ["slides", "สไลด์ชี้แจง", "slide"]);
  if (typeof GROUPS !== "undefined" && GROUPS[0] && !GROUPS[0][1].includes("slides")) GROUPS[0][1].splice(1, 0, "slides");
})();

const SLV = { d: 0, k: 0, m: innerWidth < 700 ? "all" : "one", fs: false };   // ชุด / แผ่น / one ทีละแผ่น · all เลื่อนดูทั้งหมด (ค่าเริ่มต้นบนมือถือ) / เต็มจอ
const SLC = new Map();                                              // "dN_kk" -> objectURL (ถอดรหัสแล้ว)
const SLP = new Map();                                              // กำลังถอดรหัส
const slDecks = () => (typeof DB !== "undefined" && DB && DB.decks) || [];
const slKey = (d, k) => `d${d + 1}_${String(k + 1).padStart(2, "0")}`;
function slGet(d, k) {
  const key = slKey(d, k);
  if (SLC.has(key)) return Promise.resolve(SLC.get(key));
  if (SLP.has(key)) return SLP.get(key);
  const p = fetchEnc(`img/${key}.enc`).then((e) => decrypt(KEY, e)).then((b) => { const u = URL.createObjectURL(new Blob([b], { type: "image/jpeg" })); SLC.set(key, u); SLP.delete(key); return u; })
    .catch((e) => { SLP.delete(key); throw e; });
  SLP.set(key, p); return p;
}
function slFill(img, d, k) {                                        // ภาพย่อก่อน แล้วแทนด้วยภาพเต็ม
  const D = slDecks()[d]; if (!D || !D.s[k]) return;
  const key = slKey(d, k); img.dataset.sk = key;
  img.src = SLC.get(key) || "data:image/jpeg;base64," + D.s[k].th;
  if (!SLC.has(key)) { img.classList.add("sllo"); slGet(d, k).then((u) => { if (img.dataset.sk === key) { img.src = u; img.classList.remove("sllo"); } }).catch(() => { }); }
}
const slEsc = (s) => (typeof esc === "function" ? esc(s) : String(s == null ? "" : s));
const slDt = (s) => (typeof dTh === "function" && s ? `${dTh(s.slice(0, 10))} ${s.slice(11)}` : s || "");

function pSlides() {
  const m = $("#main"), Ds = slDecks();
  if (!Ds.length) { m.innerHTML = '<p class="muted">ยังไม่มีสไลด์ของคดีนี้</p>'; return; }
  if (SLV.d >= Ds.length) SLV.d = 0;
  const D = Ds[SLV.d]; SLV.k = Math.min(SLV.k, D.s.length - 1);
  const ib = (ic, t, a, on) => `<button class="ibx${on ? " on" : ""}" title="${t}" aria-label="${t}" ${a}>${IC(ic, 19)}</button>`;
  m.innerHTML = `<style>${SL_CSS}</style>
  <div class="slw">
    <div class="slh"><h2>${IC("slide")} สไลด์ชี้แจง <small>อัปเดต ${slEsc(slDt(D.made))} · ${D.s.length} แผ่น</small></h2>
      <span class="slt">${ib("sone", "ทีละแผ่น", 'data-slm="one"', SLV.m === "one")}${ib("sall", "เลื่อนดูทั้งหมด", 'data-slm="all"', SLV.m === "all")}${ib("sfs", "เต็มจอ", "data-slfs")}${D.pdf ? ib("spdf", `ดาวน์โหลด PDF (${Math.max(1, Math.round(D.pdfk / 102.4) / 10)} MB)`, "data-slpdf") : ""}${ib("slnk", "คัดลอกลิงก์หน้านี้", "data-sllink")}</span></div>
    ${Ds.length > 1 ? `<div class="sld">${Ds.map((x, i) => `<button class="chip${i === SLV.d ? " on" : ""}" data-sld="${i}">${slEsc(x.label)}</button>`).join("")}</div>` : ""}
    ${D.note ? `<p class="muted sln">${slEsc(D.note)}</p>` : ""}
    <div id="slBody"></div>
  </div>`;
  slPaint();
  m.onclick = (e) => {
    const b = e.target.closest("button,[data-slk]"); if (!b) return;
    if (b.dataset.slm) { SLV.m = b.dataset.slm; pSlides(); }
    else if (b.dataset.sld != null) { SLV.d = +b.dataset.sld; SLV.k = 0; pSlides(); }
    else if (b.dataset.slk != null) { SLV.k = +b.dataset.slk; if (SLV.m === "all") { SLV.m = "one"; pSlides(); } else slPaint(); }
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
  box.innerHTML = `<div class="slst" id="slSt"><img id="slImg" alt="">
      <button class="slnv l" data-slgo="-1" aria-label="แผ่นก่อนหน้า">${IC("sl", 26)}</button><button class="slnv r" data-slgo="1" aria-label="แผ่นถัดไป">${IC("sr", 26)}</button>
      <span class="slno" id="slNo"></span></div>
    <div class="slth" id="slTh">${D.s.map((s, k) => `<img data-slk="${k}" alt="แผ่นที่ ${k + 1}" src="data:image/jpeg;base64,${s.th}">`).join("")}</div>`;
  slSwipe($("#slSt"));
  slShow();
}
function slShow() {
  const D = slDecks()[SLV.d], img = $(SLV.fs ? "#slFsImg" : "#slImg"); if (!D || !img) return;
  slFill(img, SLV.d, SLV.k);
  const no = $(SLV.fs ? "#slFsNo" : "#slNo"); if (no) no.textContent = `${SLV.k + 1} / ${D.s.length}`;
  $$("#slTh img").forEach((t) => t.classList.toggle("on", +t.dataset.slk === SLV.k));
  const on = $(`#slTh img[data-slk="${SLV.k}"]`); if (on && !SLV.fs) on.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  [SLV.k + 1, SLV.k + 2, SLV.k - 1].forEach((k) => { if (k >= 0 && k < D.s.length) slGet(SLV.d, k).catch(() => { }); });   // ถอดรหัสล่วงหน้า
}
function slStep(n) {
  const D = slDecks()[SLV.d]; if (!D) return;
  const k = Math.max(0, Math.min(D.s.length - 1, SLV.k + n)); if (k === SLV.k) return;
  SLV.k = k; slShow();
}
function slSwipe(el) {
  if (!el) return; let x0 = null, y0 = 0;
  el.addEventListener("touchstart", (e) => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
  el.addEventListener("touchend", (e) => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) slStep(dx < 0 ? 1 : -1); }, { passive: true });
}
function slFull(on) {                                                // หน้าต่างเต็มจอของหน้าเว็บเอง (iPhone ไม่รองรับ requestFullscreen ของ div)
  let ov = $("#slFs");
  if (!on) { if (ov) ov.remove(); SLV.fs = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); slShow(); return; }
  if (SLV.m === "all") { SLV.m = "one"; pSlides(); }
  ov = document.createElement("div"); ov.id = "slFs"; ov.className = "slfs";
  ov.innerHTML = `<style>${SL_CSS}</style><img id="slFsImg" alt=""><button class="slnv l" data-slgo="-1" aria-label="แผ่นก่อนหน้า">${IC("sl", 30)}</button><button class="slnv r" data-slgo="1" aria-label="แผ่นถัดไป">${IC("sr", 30)}</button>
    <span class="slno" id="slFsNo"></span><button class="slx" data-slx aria-label="ออกจากเต็มจอ">✕</button>`;
  document.body.appendChild(ov); SLV.fs = true;
  ov.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-slx")) slFull(false); else if (b.dataset.slgo != null) slStep(+b.dataset.slgo); };
  slSwipe(ov);
  if (ov.requestFullscreen) ov.requestFullscreen().catch(() => { });
  slShow();
}
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && SLV.fs) slFull(false); });
document.addEventListener("keydown", (e) => {
  if (typeof TAB === "undefined" || TAB !== "slides" || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "")) return;
  if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && SLV.fs)) { e.preventDefault(); slStep(1); }
  else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); slStep(-1); }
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
img.sllo{filter:blur(6px) saturate(.9)}
.slnv{position:absolute;top:50%;transform:translateY(-50%);border:0;background:rgba(0,20,45,.38);color:#fff;width:44px;height:64px;border-radius:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:.75}
.slnv:hover{opacity:1;background:rgba(0,20,45,.6)}
.slnv.l{left:8px}.slnv.r{right:8px}
.slnv svg.ic{display:inline}
.slno{position:absolute;right:12px;bottom:10px;background:rgba(0,20,45,.6);color:#fff;font-size:.8rem;padding:2px 10px;border-radius:99px}
.slth{display:flex;gap:8px;overflow-x:auto;padding:10px 2px 6px;scrollbar-width:thin}
.slth img{height:62px;aspect-ratio:16/9;object-fit:cover;border-radius:6px;cursor:pointer;opacity:.6;border:2px solid transparent;flex:none}
.slth img.on{opacity:1;border-color:#FFD403}
.slall{display:flex;flex-direction:column;gap:14px;margin-top:12px}
.slall figure{margin:0}
.slall img{width:100%;height:auto;display:block;border-radius:10px;background:#00264D;box-shadow:0 4px 16px rgba(0,0,0,.15)}
.slall figcaption{text-align:center;font-size:.78rem;opacity:.65;margin-top:4px}
.slfs{position:fixed;inset:0;z-index:9999;background:#000;display:flex;align-items:center;justify-content:center}
.slfs .slx{position:absolute;top:10px;right:12px;border:0;background:rgba(255,255,255,.15);color:#fff;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer}
@media (max-width:640px){.slnv{width:34px;height:52px}.slth img{height:48px}.slst{border-radius:8px}}
`;
window.pSlides = pSlides;
