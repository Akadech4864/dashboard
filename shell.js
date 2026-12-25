"use strict";
/* โครงแอพรุ่นใหม่ (ผู้สั่งงาน 19 พ.ย. 69 "แบบแอพระดับโลก คอม-มือถือคนละหน้าตา ธีมเดียวกัน")
   คอม: เมนูเต็มด้านซ้าย + แถบย่อย (บทของสรุปทางการ / รายชื่อผู้ต้องหา / หน้าในกลุ่มเดียวกัน) + ปุ่มย้อนกลับ
   มือถือ: แถบล่าง 5 ไอคอน + เมนู 3 ขีด + ค้นหา + ตั้งค่า
   หน้าใหม่: home (เรื่องราวคดี) / brief (สรุปทางการแบบโต้ตอบ) / recs (ข้อเสนอแนะ แก้ไขได้) + โหมดนำเสนอ + ค้นหาอัจฉริยะ + ตั้งค่าการแสดงผล
   ห้ามมีชื่อบุคคล/คดีในไฟล์นี้ (deploy_site.sh ตรวจ) — ชื่อทั้งหมดมาจาก DB ที่ถอดรหัสแล้ว */
Object.assign(ICP, {
  panel: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/><path class="chv" d="M16 9.5L13.5 12l2.5 2.5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  star: '<polygon points="12 2 15.1 8.6 22 9.3 17 14 18.2 21 12 17.8 5.8 21 7 14 2 9.3 8.9 8.6 12 2"/>',
  print: '<path d="M6 9V2h12v7"/><rect x="6" y="14" width="12" height="8"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>',
  pie: '<path d="M21.2 15.9A10 10 0 1 1 8 2.8"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  fx: '<path d="M3 4h18l-7 9v6l-4 2v-8z"/><path d="M16 16l5 5M21 16l-5 5"/>',
  xls: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  csv: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M9.5 13.5l4 4M13.5 13.5l-4 4"/>',
  shrink: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
  more: '<path d="M6 9l6 6 6-6"/>',
  less: '<path d="M6 15l6-6 6 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  swap: '<path d="M7 7h13l-3-3M17 17H4l3 3"/>',
});

/* ---------- ตั้งค่าการแสดงผล ---------- */
function savePref() { try { localStorage.setItem("cib_prefs", JSON.stringify(PREF)); } catch (e) { } }
function applyPrefs() {
  const sysDark = matchMedia("(prefers-color-scheme: dark)").matches;
  const th = PREF.theme === "dark" || (PREF.theme === "auto" && sysDark) ? "dark" : "light";
  document.documentElement.dataset.theme = th;
  document.documentElement.dataset.fs = PREF.fs || "m";
  if (window.Chart) { Chart.defaults.color = th === "dark" ? "#C9D4E3" : "#3A4A5E"; Chart.defaults.borderColor = th === "dark" ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.08)"; Chart.defaults.font.family = '"Sarabun","Leelawadee UI",sans-serif'; }
}
applyPrefs();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (PREF.theme === "auto") { applyPrefs(); if (DB) render(); } });
const PDEF = { money: "full", theme: "light", chartLab: "name", fs: "m" };
const seg = (k, opts) => `<div class="seg" data-pk="${k}">${opts.map(([v, l]) => `<button data-pv="${v}" class="${(PREF[k] ?? PDEF[k] ?? opts[0][0]) === v ? "on" : ""}">${l}</button>`).join("")}</div>`;
function openPrefs() {
  const s = $("#prefs");
  s.querySelector(".sheet-body").innerHTML = `
    <div class="ps"><b>${IC("coin", 18)} ตัวเลขเงิน</b>${seg("money", [["full", "เต็ม (1,250,000.00)"], ["m", "ย่อ (50k / 1.25m)"], ["auto", "แสน / ล้าน"]])}
      <label class="tg"><input type="checkbox" data-pc="tblShort" ${PREF.tblShort ? "checked" : ""}> ใช้ตัวเลขย่อในตารางด้วย</label></div>
    <div class="ps"><b>${IC("img", 18)} ธีม</b>${seg("theme", [["light", "สว่าง"], ["dark", "มืด"], ["auto", "ตามเครื่อง"]])}</div>
    <div class="ps"><b>${IC("flow", 18)} ป้ายในชาร์ตเส้นเงิน</b>${seg("chartLab", [["name", "ชื่อบัญชี"], ["acc", "เลขบัญชี"], ["both", "ชื่อ + เลขบัญชี"]])}
      <label class="tg"><input type="checkbox" data-pc="flAuto" ${PREF.flAuto !== false ? "checked" : ""}> คลี่ทอดถัดไปอัตโนมัติให้ครบจำนวนคอลัมน์ที่เลือก</label></div>
    ${DB.newacc && Object.values(DB.newacc).some(Boolean) ? `<div class="ps"><b>${IC("bank", 18)} ป้าย NEW บัญชีที่นำเข้าใหม่</b>${seg("newDays", [["7", "7 วัน"], ["3", "3 วัน"], ["14", "14 วัน"], ["30", "30 วัน"], ["0", "ไม่แสดง"]])}
      <label class="tg"><input type="checkbox" data-pc="newSeen" ${PREF.newSeen !== false ? "checked" : ""}> หายทันทีเมื่อเปิดดูบัญชีนั้นแล้ว</label>
      <div class="pbtns"><button class="btn o" data-nwc="1">ล้างป้ายทั้งหมด</button><button class="btn o" data-nwc="0">แสดงป้ายอีกครั้ง</button></div></div>` : ""}
    ${typeof nuOn === "function" && nuOn() && window.pgLinkTest ? `<div class="ps"><b>${IC("flow", 18)} ลิงก์ข้ามหน้า</b><label class="tg"><input type="checkbox" data-pc="pgLink" ${PREF.pgLink !== false ? "checked" : ""}> ช่วงเวลา ครั้งที่เปิดรับ และบัญชีที่เลือก ใช้ต่อกันทุกหน้า</label></div>` : ""}
    <div class="ps"><b>${IC("doc", 18)} ขนาดตัวอักษร</b>${seg("fs", [["s", "เล็ก"], ["m", "ปกติ"], ["l", "ใหญ่"]])}</div>
    <div class="ps"><b>${IC("db", 18)} ข้อมูล</b><div class="pbtns">
      <button class="btn o${document.body.classList.contains("edit") ? " on" : ""}" id="editBtn">${IC("edit", 16)} โหมดแก้ไขเนื้อหา</button>
      <button class="btn o" id="setBtn">${IC("db", 16)} ฐานข้อมูล Google Sheet</button>${window.dbConn ? `
      <button class="btn o" id="connBtn">${IC("gear", 16)} การเชื่อมต่อ</button>` : ""}
      <button class="btn o" id="outBtn">${IC("out", 16)} ออกจากระบบ</button></div>
      <small class="muted">ข้อมูล ณ ${dTh(DB.made)} ${DB.made.slice(11)}</small></div>${window.GUARD_LOG ? `
    <div class="ps"><b>${IC("shield", 18)} ผู้พัฒนา</b><div class="pbtns">
      <a class="btn o" href="${esc(window.GUARD_LOG)}" target="_blank" rel="noopener noreferrer">${IC("shield", 16)} บันทึกระบบเฝ้าเว็บ (log ผู้บุกรุก)</a></div>
      <small class="muted">ชีตเดียวรวม 2 เว็บ (คอลัมน์ "เว็บ") · รหัสผิด / เข้าสำเร็จ / ไฟล์หน้าเว็บถูกแก้ / ปิดเว็บฉุกเฉิน · เปิดได้เฉพาะบัญชี Google เจ้าของ</small></div>` : ""}`;
  s.hidden = false; requestAnimationFrame(() => s.classList.add("open"));
  s.onclick = (e) => {
    if (e.target === s || e.target.closest("[data-close]")) return closePrefs();
    const b = e.target.closest("[data-pv]");
    const nw = e.target.closest("[data-nwc]"); if (nw) { nw.dataset.nwc === "1" ? window.newClear && newClear() : window.newReset && newReset(); toast(nw.dataset.nwc === "1" ? "ล้างป้าย NEW แล้ว" : "แสดงป้าย NEW ของบัญชีที่ยังไม่ครบกำหนดอีกครั้ง"); return; }
    if (b) { const k = b.parentNode.dataset.pk; PREF[k] = b.dataset.pv; savePref(); applyPrefs(); if (k === "money") monBtnSync(); $$("button", b.parentNode).forEach((x) => x.classList.toggle("on", x === b)); ACCNO = ACCNO; render(); return; }
    if (e.target.id === "editBtn") { document.body.classList.toggle("edit"); e.target.classList.toggle("on"); naSync(); toast(document.body.classList.contains("edit") ? "เปิดโหมดแก้ไข — กดปุ่ม แก้ไข / + เพิ่ม ในแต่ละหน้า" : "ปิดโหมดแก้ไข"); return; }
    if (e.target.id === "setBtn") { closePrefs(); return SETDB(); }
    if (e.target.closest("#connBtn")) { closePrefs(); return window.dbConn(); }
    if (e.target.id === "outBtn") { try { sessionStorage.removeItem("cib_k"); sessionStorage.removeItem("cib_remp"); } catch (e2) { } Promise.resolve(window.cibForget && window.cibForget()).finally(() => location.reload()); }
  };
  s.onchange = (e) => { const c = e.target.closest("[data-pc]"); if (c) { PREF[c.dataset.pc] = c.checked; savePref(); render(); } };
}
function closePrefs() { const s = $("#prefs"); s.classList.remove("open"); setTimeout(() => (s.hidden = true), 200); }

/* ---------- เมนู ---------- */
const GROUPS = [["", ["home", "brief", "case"]], ["สืบสวนเส้นเงิน", ["ana", "acct", "cc", "over"]], ["ดำเนินคดี", ["iss", "wit", "asset", "work", "meet", "defences", "srch"]], ["ฐานข้อมูล", ["db", "docs", "intk", "img"]]];
/* ---------- เมนูซ้ายจัดหมวดใหม่ของเว็บที่เปิด per (ผู้ใช้เลือกจากรายงานทบทวนการใช้งาน 20 ธ.ค. 69 ข้อ A1 A2 A4 E4 F4) — เว็บอื่นใช้ GROUPS เดิม ----------
   5 หมวด 12 เมนู ; หน้าเดิมทุกหน้ายังอยู่ (TAB เดิม) แต่แสดงเป็นแท็บย่อยใต้เมนูหลัก : คลี่เมื่อเปิดหน้า หุบเองเมื่อไปเมนูอื่น (SUBS + sideSubs)
   NAV_FAM = หน้า -> เมนูหลัก ; "ppl" = เมนูเทียมของหน้า acct มุมมองบุคคล (บัญชี = acct มุมมองตาราง) ; รายงานสืบสวนอยู่หมวดงานสืบสวน รายงานสอบสวนอยู่หมวดงานสอบสวน */
const PERN = () => (window.SITE_FEAT || []).includes("per");
const NAV_FAM = { net: "ana", cashx: "ana", dev: "ana", over: "ana", recon: "acts", img: "db", docs: "db", intk: "db", defences: "iss", meet: "plan", lead: "ana" };
const NAV_X = { ppl: ["บุคคล", "users"], acct: ["บัญชี", "bank"], db: ["เอกสาร · ไฟล์ · ภาพ", "db"], slides: ["สไลด์แถลงข่าว · ชี้แจง", "slide"] };
const navPar = () => (TAB === "acct" ? (typeof ACS !== "undefined" && (ACS === "ppl" || ACS === "tgt") ? "ppl" : "acct") : (TAB === "plan" && shtFamCur()) || NAV_FAM[TAB] || TAB);
const navOn = (k) => (PERN() ? navPar() === k : k === TAB);
const navTab = (k) => (PERN() && NAV_X[k] ? [k, NAV_X[k][0], NAV_X[k][1]] : tabOf(k));
const navShow = (k) => !(window.navHide && navHide(k)) && !(window.navNeed && navNeed[k] && !navNeed[k]());
function navGroups() {
  if (!PERN()) return GROUPS;
  const G = [["ภาพรวม", ["home", "plan", "case"]], ["งานสืบสวน", ["ana", "acts", "rpts"]], ["บุคคล · บัญชี", ["ppl", "acct"]], ["งานสอบสวน", ["wit", "iss", "rptq"]], ["คลังข้อมูล", ["db", "slides"]]];
  const used = new Set([...G.flatMap((g) => g[1]), ...Object.keys(NAV_FAM)]), has = (k) => k === "ppl" || TABS.some((t) => t[0] === k);
  G.forEach((g) => (g[1] = g[1].filter(has)));
  const rest = GROUPS.flatMap((g) => g[1]).filter((k) => !used.has(k) && has(k) && navShow(k) && !navNA(k));   // หน้าที่โมดูลอื่นเพิ่มภายหลังและมีข้อมูล = ไม่หาย
  if (rest.length) G.push(["อื่น ๆ", rest]);
  return G;
}
/* ---------- แท็บของชีตแผนสั่งการ = แท็บย่อยของเมนูที่ใช้ข้อมูลนั้น (ผู้ใช้เลือกแบบ "ย้ายตามหน้าที่ใช้" 21 ธ.ค. 69) — เฉพาะเว็บที่เปิด per ----------
   SHT_FAM = [เมนู, ชื่อแท็บ] ; แท็บที่ไม่เข้าเมนูใด / เมนูนั้นยังเปิดไม่ได้ = อยู่ใต้ แผนงาน (ไม่มีแท็บใดหาย)
   ตัวตารางยังวาดด้วยหน้าแผนงาน (PLDV "sh:<gid>" ; แก้ / เพิ่ม / ลบแถวได้เหมือนเดิม) — เมนูซ้าย ชื่อหน้า และแถบหัวเป็นของเมนูที่ย้ายไป (navPar / shtFamCur) */
const SHT_FAM = [["ppl", /^ประวัติบุคคล|บุคคลบัญชีแถว|บุคคลทำผัง/], ["wit", /^พยานที่เกี่ยวข้อง/], ["iss", /^องค์ประกอบความผิด/], ["acts", /^กระทบยอด/], ["ana", /^ผู้บริจาค|^สถานที่/]];
const SHT_SKIP = /^งาน$|^ประเด็น$|รายชื่อ|^ข้อมูล พงส|^ตั้งค่าเว็บ|^ส่งงาน$|คุมบัญชี/;
function shtAll() { const T = PERN() && typeof DB !== "undefined" && DB && DB.plan && Array.isArray(DB.plan.tabs) && window.pshOn && pshOn() ? DB.plan.tabs : [], wt = T.find((t) => /เป้าหมาย|พยาน/.test(t.name)); return T.filter((t) => t !== wt && !SHT_SKIP.test(t.name)); }
function shtFamOf(name) { const f = (SHT_FAM.find((x) => x[1].test(name)) || ["plan"])[0]; return f === "plan" || (f === "ppl" ? TABS.some((t) => t[0] === "acct") : TABS.some((t) => t[0] === f) && !navNA(f)) ? f : "plan"; }
function shtTabs(fam) { return shtAll().filter((t) => shtFamOf(t.name) === fam); }
function shtFamCur() { if (!PERN() || TAB !== "plan" || typeof PLDV === "undefined" || !/^sh:/.test(PLDV)) return ""; const t = shtAll().find((x) => "sh:" + x.gid === PLDV), f = t ? shtFamOf(t.name) : "plan"; return f === "plan" ? "" : f; }
function shtLab(n) { return String(n || "").replace(/^ข้อมูล(?=บุคคล)/, ""); }
const KLI = /(^|[\s(“"'>·:—\-–]|ไม่|ที่|เลือก|ให้|กด|ๆ)คลี่/g;
function kliFix(root) {
  if (!PERN() || !root) return; const ok = (el) => !(el && el.closest && el.closest("td,.lvn,[data-lvn],input,textarea,[contenteditable],.lvpr small"));
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.indexOf("คลี่") >= 0 && ok(n.parentElement) ? 1 : 3) }), L = []; let n; while ((n = tw.nextNode())) L.push(n);
  L.forEach((t) => { const v = t.nodeValue.replace(KLI, "$1ขยาย"); if (v !== t.nodeValue) t.nodeValue = v; });
  if (root.querySelectorAll) root.querySelectorAll("[title*='คลี่'],[aria-label*='คลี่']").forEach((e) => { if (!ok(e)) return; ["title", "aria-label"].forEach((k) => { const v = e.getAttribute(k); if (v && v.indexOf("คลี่") >= 0) e.setAttribute(k, v.replace(KLI, "$1ขยาย")); }); });
}
(() => { let Q = new Set(), T = 0; const run = () => { T = 0; const A = [...Q]; Q = new Set(); A.forEach((r) => { if (r.isConnected) kliFix(r); }); };
  const st = () => { if (!document.body) return setTimeout(st, 300); new MutationObserver((M) => { if (!PERN()) return; M.forEach((m) => m.addedNodes.forEach((x) => { const r = x.nodeType === 1 ? x : x.parentElement; if (r) Q.add(r); })); if (!T) T = requestAnimationFrame(run); }).observe(document.body, { childList: true, subtree: true }); }; st(); })();
(() => { let T = 0; const Q = ".pshtabs,.rpqtabs,.dv-tabs,.dvtabs,.nvtabs .seg,.sld,.isseg,.ppseg,.a3l";   /* แท็บที่เลือกอยู่ต้องเห็นเสมอบนจอแคบ : เลื่อนแถบแท็บไปหาครั้งเดียวเมื่อแท็บที่เลือกเปลี่ยน (22 ธ.ค. 69) */
  const run = () => { T = 0; if (!PERN()) return; document.querySelectorAll("#main :is(" + Q + ")").forEach((w) => { if (w.scrollWidth <= w.clientWidth + 4) return; const o = w.querySelector("button.on"); if (!o) return; const k = o.textContent.replace(/[\d,.]+/g, ""); if (w._ok === k) return; w._ok = k; const a = o.getBoundingClientRect(), r = w.getBoundingClientRect(); if (a.left < r.left + 4 || a.right > r.right - 4) w.scrollLeft += a.left - r.left - (r.width - a.width) / 2; }); };
  const st = () => (document.body ? new MutationObserver(() => { if (!T) T = setTimeout(run, 120); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }) : setTimeout(st, 300)); st(); })();
let NAVSUB = 0;
function navSubsPer() {                                                  // แท็บย่อยใต้เมนูซ้าย (คืนเฉพาะหน้าที่มีข้อมูล) ; on = หน้าที่เปิดอยู่
  if (!PERN() || NAVSUB) return; NAVSUB = 1;
  const ok = (k) => TABS.some((t) => t[0] === k) && navShow(k) && !navNA(k), sub = (go, l, ic, on) => ({ go, l, ic, on });
  const okh = (k) => TABS.some((t) => t[0] === k) && !navNA(k), pt = () => (DB.plan && Array.isArray(DB.plan.tabs) && window.pshOn && pshOn() ? DB.plan.tabs : []), emb = () => !!window.pxEmbed;
  const sht = (fam) => shtTabs(fam).map((t) => sub(`sht|${t.gid}`, shtLab(t.name), "list", TAB === "plan" && typeof PLDV !== "undefined" && PLDV === "sh:" + t.gid));   // แท็บชีตที่ย้ายมาอยู่เมนูนี้
  SUBS.plan = () => [["plan", "ภาพรวม", "chart"], ["tk", "งาน", "plan"], ["is", "ประเด็น", "zoom"], ["news", "ข่าว", "bell"], ["hub", "ส่งงาน / ประวัติการส่ง", "send"], ["pend", "รอส่งเข้าชีต", "send"]]
    .filter(([k]) => (k !== "news" || ((DB.plan && DB.plan.news && DB.plan.news.items) || []).length) && (k !== "hub" || pt().length) && (k !== "pend" || (pt().length && typeof pldPend === "function" && pldPend().length)))
    .map(([k, l, ic]) => sub(`plan||${k}`, l, ic, TAB === "plan" && typeof PLDV !== "undefined" && PLDV === k)).concat(okh("meet") ? [sub("meet", "ประชุม / คำสั่งการ", "cal", TAB === "meet")] : []).concat(sht("plan"));
  SUBS.ana = () => [["ana", "ผังและตารางเส้นเงิน"], ["net", "เครือข่ายบัญชี"], ["cashx", "ถอนเงินสดแล้วฝากต่อ"], ["dev", "อุปกรณ์ · พิกัด"], ["over", window.accStatLab ? accStatLab() : "สถิติบัญชีรับบริจาค"]].filter(([k]) => ok(k)).map(([k, l]) => sub(k, l, tabOf(k)[2], TAB === k)).concat(ok("lead") ? [Object.assign(sub("lead", "พิสูจน์ทราบเงินเข้า–ออก", "zoom", TAB === "lead"), { n: 0 })] : []).concat(sht("ana"));
  SUBS.acts = () => [["acts", "ไล่เงินเรียงกรรม"], ["recon", "กระทบยอดเงินช่วยเหลือ"]].filter(([k]) => ok(k)).map(([k, l]) => sub(k, l, tabOf(k)[2], TAB === k)).concat(sht("acts"));
  SUBS.ppl = () => [["f", "ผังบุคคล", "flow"], ["t", "ตารางรายชื่อ", "list"]].map(([v, l, ic]) => sub(`ppl|${v}`, l, ic, TAB === "acct" && ACS === "ppl" && (window.ppViewCur ? ppViewCur() : "f") === v))
    .concat(emb() && pt().some((t) => /เป้าหมาย|พยาน/.test(t.name)) ? [sub("acct||tgt", "เป้าหมาย", "zoom", TAB === "acct" && ACS === "tgt")] : []).concat(sht("ppl"));
  SUBS.acct = () => (emb() && typeof ctlTabOf === "function" && ctlTabOf(pt()) ? [sub("acct||tbl", "ตารางบัญชี", "bank", TAB === "acct" && ACS !== "ctl" && ACS !== "ppl" && ACS !== "tgt"), sub("acct||ctl", "คุมบัญชี", "list", TAB === "acct" && ACS === "ctl")] : []);
  SUBS.wit = () => { const shm = TAB === "wit" && !!window.whMode && whMode() === "sheet"; return [["t", "ตารางรวมรายคน", "list"], ["c", "รายละเอียดรายคน", "user"]].map(([v, l, ic]) => sub(`wit|${v}`, l, ic, TAB === "wit" && !shm && (window.whViewCur ? whViewCur() : "t") === v))
    .concat(emb() && window.whMode && window.accHubGo && pt().some((t) => /เป้าหมาย|พยาน/.test(t.name)) ? [sub("wit|sheet", "ทะเบียนพยาน", "users", shm)] : []).concat(sht("wit")); };
  { const iss0 = SUBS.iss; SUBS.iss = () => iss0().concat(okh("defences") ? [sub("defences", "ข้อต่อสู้", "shield", TAB === "defences")] : []).concat(sht("iss")); }
  SUBS.db = () => (window.dvTab ? [["vault", "คลังข้อมูลและแหล่งข้อมูล", "db"], ["upload", "อัปโหลดไฟล์ / ลิงก์", "upload"]].map(([k, l, ic]) => sub(`db|${k}`, l, ic, TAB === "db" && dvCur() === k))
    : [["docs", "เอกสารคดี", "file"], ["share", "รับ-ส่งไฟล์", "upload"], ["src", "แหล่งข้อมูล / ลิงก์", "link"]].map(([k, l, ic]) => sub(`db||${k}`, l, ic, TAB === "db" && (window.nhDbCur ? nhDbCur() : "") === k))).concat(ok("img") ? [sub("img", "ภาพ", tabOf("img")[2], TAB === "img")] : []);
}
const BNAV = ["home", "brief", "ana", "acct", "asset"];
const BNAV_L = { home: "หน้าแรก", brief: "สรุป", ana: "เส้นเงิน", acct: "บัญชี", asset: "ทรัพย์สิน" };
const tabOf = (k) => TABS.find((t) => t[0] === k) || [k, k, "doc"];
/* หน้าที่ยังไม่มีข้อมูลในคดีนี้ = เมนู / ปุ่มสีเทา กดไม่ได้ (ผู้ใช้สั่ง 7 ธ.ค. 69 "อะไรที่ไม่เหมือนในคดี องค์กร หรือยังไม่มีข้อมูลให้เป็นสีเทา คือยังกดดูไม่ได้ไปก่อน")
   navNA(หน้า) = ข้อความเหตุผล / "" = เปิดได้ — คำนวณจากข้อมูลทุกครั้ง (มีข้อมูลเมื่อใดเปิดได้เอง) ; โหมดแก้ไขเนื้อหา = เปิดหน้าที่เพิ่มรายการเองได้ (ลำดับเหตุการณ์ / ข้อต่อสู้ / ประชุม)
   ใช้ที่ เมนูข้าง / เมนูล่าง / ปุ่ม data-go ในหน้า (naMark + ตัวกันกดแบบ capture) / render (naPage) — หน้าใหม่ที่ต้องมีข้อมูลก่อนเปิด ให้เพิ่มเงื่อนไขที่นี่ */
const NA_ALIAS = { prog: "work", charges: "brief", recs: "iss", stmreq: "acct", stmc: "acct", stm: "acct", acc: "acct", ppl: "acct", trace: "ana" };
function navNA(k) {
  k = NA_ALIAS[k] || k;
  const ed = document.body.classList.contains("edit"), C_ = (typeof C !== "undefined" && C) || DB.content || {}, n = (a) => (Array.isArray(a) ? a.length : 0);
  try {
    switch (k) {
      case "slides": return (DB.decks || []).length ? "" : "ยังไม่มีสไลด์ชี้แจงของคดีนี้";
      case "recon": return window.navNeed && navNeed.recon && navNeed.recon() ? "" : "ยังไม่มีข้อมูลกระทบยอดของคดีนี้";
      case "dev": case "cashx": return window.navNeed && navNeed[k] && navNeed[k]() ? "" : "ยังไม่มีข้อมูลอุปกรณ์ / พิกัด / เงินสดจาก statement ของคดีนี้";
      case "brief": return DB.formal ? "" : "ยังไม่มีข้อมูลสรุปทางการ (ผู้ต้องหา / ข้อหา / พฤติการณ์) ของคดีนี้";
      case "case": return n(C_.events) || ed ? "" : "ยังไม่มีลำดับเหตุการณ์ของคดีนี้ (เพิ่มได้ในโหมดแก้ไขเนื้อหา)";
      case "cc": return DB.cc ? "" : "ยังไม่มีข้อมูลบัตรเครดิตในคดีนี้";
      case "over": return DB.over && n(DB.over.yearly) ? "" : "ยังไม่มีข้อมูลสถิติบัญชีรับบริจาค";
      case "iss": return DB.issues ? "" : "ยังไม่มีประเด็นนำสืบ / แนวการสอบปากคำ / ข้อเสนอแนะของคดีนี้";
      case "wit": return DB.wit && n(DB.wit.P) ? "" : "ยังไม่มีข้อมูลการสอบปากคำ / คำให้การของคดีนี้";
      case "asset": return typeof assetRows === "function" && assetRows().length ? "" : "ยังไม่มีข้อมูลทรัพย์สิน (ยึด / อายัด / ที่ดิน / ของกลาง) ของคดีนี้";
      case "meet": { const s = LS.get("cib_meet") || {}; return n(s.meetings) || n(s.actions) || (DB.meet_ws && DB.meet_ws.url) || (DB.meet_seed && n(DB.meet_seed.meetings)) || ed ? "" : "ยังไม่มีข้อมูลการประชุม และยังไม่ได้เชื่อมชีตประชุมของคดีนี้ (เพิ่มได้ในโหมดแก้ไขเนื้อหา)"; }
      case "defences": return n(C_.defences) || ed ? "" : "ยังไม่มีข้อต่อสู้ของคดีนี้ (เพิ่มได้ในโหมดแก้ไขเนื้อหา)";
      case "srch": return DB.search && n(DB.search.rows) ? "" : "ยังไม่มีข้อมูลการตรวจค้นของคดีนี้";
      case "docs": return DB.docs && n(DB.docs.items) ? "" : "ยังไม่มีเอกสาร (รายงานสืบสวน / ต้นฉบับคำให้การ / ผลการตรวจค้น) ของคดีนี้";
      case "intk": return (DB.intake && DB.intake.url) || (window.shareOn && shareOn()) ? "" : "ยังไม่ได้ตั้งระบบรับไฟล์จากผู้ร่วมงานของคดีนี้";
      case "img": return n((DB.images || []).filter((i) => !(typeof perOn === "function" && perOn()) || i.cat !== "บุคคล")) ? "" : "ยังไม่มีภาพของคดีนี้";
      case "lacts": return DB.lacts ? "" : "ยังไม่มีฐานข้อมูลกรรมฟอกเงินรายรายการของคดีนี้ (launder_tx_acts.py)";
      case "plan": return DB.plan && DB.plan.plan ? "" : "ยังไม่มีตารางแผนสั่งการของคดีนี้ (ติดตามแผนรายวัน ; plan.js)";
    }
  } catch (e) { }
  return "";
}
const BNAV_ALL = ["home", "brief", "ana", "acts", "acct", "plan", "asset", "slides"];   // เมนูล่างมือถือ : หน้าที่ยังไม่มีข้อมูลไม่กินช่อง เติมหน้าสำคัญถัดไปให้ครบ 5 ช่อง (ทดสอบผู้ใช้ 10 ธ.ค. 69)
Object.assign(BNAV_L, { acts: "เรียงกรรม", plan: "แผนงาน", slides: "สไลด์" });
function bnavSync() {
  const el = $("#bnav"); if (!el || typeof DB === "undefined" || !DB) return;
  const has = (k) => TABS.some((t) => t[0] === k) && !navNA(k) && !(window.navHide && navHide(k)) && !(k === "slides" && !(DB.decks || []).length) && !(window.navNeed && navNeed[k] && !navNeed[k]());
  const L = PERN() ? ["home", "plan", "ana", "ppl", "wit"].filter((k) => k === "ppl" || has(k)) : BNAV_ALL.filter(has).slice(0, 5), sig = L.join(",");   /* per : ตามงานที่ใช้จริงตอนสอบปากคำ (ข้อ A6) */
  if (el.dataset.sig === sig) return; el.dataset.sig = sig;
  el.innerHTML = L.map((k) => `<button data-t="${k}"${navOn(k) ? ' class="on"' : ""}>${IC(navTab(k)[2], 22)}<span>${(PERN() && { ppl: "บุคคล", wit: "คำให้การ" }[k]) || BNAV_L[k] || navTab(k)[1]}</span></button>`).join("");
}
function naSync() {                                                      // เรียกท้าย navStats (ทุกครั้งที่วาดหน้า) + เมื่อสลับโหมดแก้ไข
  try { bnavSync(); } catch (e) { }
  if (PERN()) { try { document.querySelectorAll("#tabs button[data-t], #bnav button").forEach((b) => b.classList.toggle("on", navOn(b.dataset.t))); sideSubs(); if (TAB === "acct") { const t = document.getElementById("pageTitle"); if (t) t.textContent = navTab(navPar())[1]; } } catch (e) { } }   // สลับมุมมองในหน้า (ไม่ผ่าน go) = เมนู แท็บย่อย และชื่อหน้าตรงกันเสมอ
  const hid = (window.SITE_FEAT || []).includes("per");                 // เว็บคดีกัน : เมนูที่ยังไม่มีข้อมูล = ซ่อน (กลับมาเองเมื่อมีข้อมูล ; ผู้ใช้สั่ง 10 ธ.ค. 69) — เว็บอื่นยังเป็นสีเทา
  $$("#tabs button[data-t], #bnav button[data-t]").forEach((b) => { const r = navNA(b.dataset.t); b.classList.toggle("na", !!r); b.classList.toggle("nahide", hid && !!r);
    if (r) { b.setAttribute("aria-disabled", "true"); b.title = r; const s = $("small", b); if (s) s.textContent = "ยังไม่มีข้อมูล"; } else if (b.getAttribute("aria-disabled")) { b.removeAttribute("aria-disabled"); b.removeAttribute("title"); } });
  naMark();
}
function naMark(root) { $$("[data-go]", root || $("#main")).forEach((b) => { const r = navNA(String(b.dataset.go).split("|")[0]); b.classList.toggle("na", !!r); if (r) { b.title = r; b.setAttribute("aria-disabled", "true"); } }); }
function naPage() {
  const r = navNA(TAB), [, l, ic] = tabOf(TAB);
  $("#main").innerHTML = `<div class="card naempty">${IC(ic, 34)}<h2>${esc(l)}</h2><p class="muted">${esc(r)}</p><button class="btn o" type="button" data-go="home">${IC("home", 16)} กลับหน้าแรก</button></div>`;
  $("#main").onclick = (e) => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); };
}
document.addEventListener("click", (e) => {                             // กันกดปุ่มที่พาไปหน้าที่ยังไม่มีข้อมูล (รวมปุ่มที่วาดภายหลัง)
  const b = e.target.closest && e.target.closest("[data-go], [data-sgo], #tabs button[data-t], #bnav button[data-t]"); if (!b || typeof DB === "undefined" || !DB) return;
  const r = navNA(String(b.dataset.go || b.dataset.sgo || b.dataset.t).split("|")[0]); if (!r) return;
  e.preventDefault(); e.stopPropagation(); if (typeof toast === "function") toast(r);
}, true);
function shellInit() {
  document.body.classList.toggle("ux2", PERN()); navSubsPer();
  $("#menuBtn").innerHTML = IC("menu", 22); $("#backBtn").innerHTML = IC("back", 22); $("#prefBtn").innerHTML = IC("gear", 21);
  $("#srchBtn").innerHTML = `${IC("search", 18)}<span class="sb-t">ค้นหา ชื่อ · เลขบัญชี · ยอดเงิน · หน้า</span><kbd>Ctrl K</kbd>`;
  $("#tabs").innerHTML = `<div class="side-hd"><img src="logo.jpg" alt=""><b>${esc(DB.case || "")}</b><button class="ib" id="drawerX" aria-label="ปิดเมนู">${IC("x", 20)}</button></div>` +
    `<button data-x="navtgl" class="side-tg" title="หุบ / ขยายแถบข้าง" aria-label="หุบ / ขยายแถบข้าง"><span class="si">${IC("panel", 19)}</span></button>` +
    navGroups().map(([g, ks]) => (ks = ks.filter((k) => !(window.navHide && navHide(k)) && !(k === "slides" && !(DB.decks || []).length) && !(window.navNeed && navNeed[k] && !navNeed[k]())), `${g && ks.length ? `<div class="side-g">${g}</div>` : ""}` + ks.map((k) => { const [, l, ic] = navTab(k); return `<button data-t="${k}" aria-label="${esc(l)}"><span class="si">${IC(ic, 19)}</span><span class="tx"><span>${l}</span><small></small></span>${SUBS[k] ? `<span class="car" data-car="${k}" role="button" aria-label="แสดงหน้าย่อย"></span>` : ""}</button>` + (SUBS[k] ? `<div class="side-sub" data-sub="${k}"></div>` : ""); }).join(""))).join("") +
    (/^https:\/\//.test(DB.slides_url || "") && !(DB.decks || []).some((d) => d.group) ? `<button data-x="slides" class="side-ext" title="เปิดสไลด์นำเสนอของคดี (แท็บใหม่)" aria-label="สไลด์นำเสนอ"><span class="si">${IC("play", 19)}</span><span class="tx"><span>สไลด์นำเสนอ (Canva)</span></span><span class="ext">↗︎</span></button>` : "") +
    (/^https:\/\//.test(DB.files_url || "") ? `<button data-x="files" class="side-ext" title="เปิดถังข้อมูลคดีที่แชร์ไว้ใน OneDrive (แท็บใหม่)" aria-label="ถังข้อมูลคดี OneDrive"><span class="si">${IC("db", 19)}</span><span class="tx"><span>ถังข้อมูลคดี (OneDrive)</span></span><span class="ext">↗︎</span></button>`
      : `<button class="side-ext na" type="button" disabled aria-disabled="true" title="ยังไม่มีลิงก์ถังข้อมูลของคดีนี้" aria-label="ถังข้อมูลคดี OneDrive (ยังไม่มีลิงก์)"><span class="si">${IC("db", 19)}</span><span class="tx"><span>ถังข้อมูลคดี (OneDrive)</span><small>ยังไม่มีลิงก์</small></span></button>`) +
    `<div class="side-g side-ft">ตั้งค่า</div><button data-x="dupd" aria-label="อัปเดตข้อมูล"><span class="si">${IC("sync", 19)}</span><span class="tx"><span>อัปเดตข้อมูล</span><small>อัตโนมัติทุกเช้า · กดอัปเดตเอง</small></span></button>${typeof DB !== "undefined" && DB && DB.units && DB.units.only ? "" : `<button data-x="portal" class="side-ext" title="กลับไปหน้าเลือกคดี" aria-label="เลือกคดีอื่น"><span class="si">${IC("grid", 19)}</span><span class="tx"><span>เลือกคดีอื่น</span><small>หน้ารวมเว็บคดี</small></span></button>`}${PERN() ? `<button data-x="gloss" aria-label="คำที่ใช้ในระบบ"><span class="si">${IC("book", 19)}</span><span class="tx"><span>คำที่ใช้ในระบบ</span><small>ทอด · กรรม · ถังเงิน ฯลฯ</small></span></button>` : ""}<button data-x="pref" aria-label="ตั้งค่าการแสดงผล"><span class="si">${IC("gear", 19)}</span><span class="tx"><span>ตั้งค่าการแสดงผล</span><small>ตัวเลข · ธีม · ชาร์ต</small></span></button>`;
  tgTitle();
  $("#bnav").innerHTML = BNAV.map((k) => `<button data-t="${k}">${IC(tabOf(k)[2], 22)}<span>${BNAV_L[k]}</span></button>`).join("");
  const nav = (e) => {
    const car = e.target.closest("[data-car]");
    if (car) { e.stopPropagation(); const k = car.dataset.car; SEXP.has(k) ? SEXP.delete(k) : SEXP.add(k); sideSubs(); return; }
    const b = e.target.closest("button"); if (!b) return; if (b.id === "drawerX") return drawer(false); if (b.dataset.x === "navtgl") return navToggle(); if (b.dataset.x === "portal") { location.href = location.origin + "/"; return; } if (b.dataset.x === "dupd") { drawer(false); if (window.dataUpd) dataUpd(); else toast("ยังโหลดตัวอัปเดตข้อมูลไม่ได้"); return; } if (b.dataset.x === "slides") { if (/^https:\/\//.test(DB.slides_url || "")) window.open(DB.slides_url, "_blank", "noopener"); return; } if (b.dataset.x === "files") { if (/^https:\/\//.test(DB.files_url || "")) window.open(DB.files_url, "_blank", "noopener"); return drawer(false); }
    if (PERN() && b.dataset.t === "plan" && typeof PLDV !== "undefined" && /^sh:/.test(PLDV)) { const t0 = shtAll().find((x) => "sh:" + x.gid === PLDV); if (t0 && shtFamOf(t0.name) !== "plan") PLDV = "plan"; }   // แท็บชีตที่ย้ายไปอยู่เมนูอื่น (ผู้บริจาค / สถานที่) : กดเมนูแผนงานต้องกลับหน้าแผนงาน ไม่ค้างหน้าเดิม
    if (PERN() && b.dataset.sgo) { const [t, v, s] = b.dataset.sgo.split("|"), fin = (x) => { drawer(false); go(x); window.scrollTo(0, 0); };
      if (t === "plan" && typeof PLDV !== "undefined") { PLDV = s || PLDV; return fin("plan"); }
      if (t === "ppl") { ACS = "ppl"; if (v && window.ppView) ppView(v); return fin("acct"); }
      if (t === "sht" && v && typeof PLDV !== "undefined") { PLDV = "sh:" + v; return fin("plan"); }
      if (t === "wit" && v === "sheet" && window.accHubGo) { drawer(false); accHubGo("wit"); window.scrollTo(0, 0); return; }
      if (t === "wit" && v && window.whView) { whView(v); return fin("wit"); }
      if (t === "db" && v && window.dvTab) { dvTab(v); return fin("db"); }
      if (t === "db" && s && window.nhDbTab) { nhDbTab(s); return fin("db"); } }
    if (PERN() && (b.dataset.t === "ppl" || b.dataset.t === "acct")) { ACS = b.dataset.t === "ppl" ? "ppl" : "tbl"; drawer(false); return go("acct"); }
    if (b.dataset.sgo) { const [t, v, s] = b.dataset.sgo.split("|"); if (t === "brief") { BRV = v || BRV; if (s) { BRS = s; SUSC = 1; } else if (v === "sus") BRS = ""; } else if (t === "acct") { ACS = s || ACS; } else if (t === "cc") { CCV = s || CCV; } else if (t === "iss" && typeof ISV !== "undefined") { ISV = s || ISV; } else if (t === "wit" && typeof WTV !== "undefined") { WTV = s || WTV; } else if (t === "lacts" && typeof LAV !== "undefined") { LAV = s || LAV; } else if (t === "db" && typeof DBV !== "undefined") { DBV = s || DBV; } drawer(false); go(t); window.scrollTo(0, 0); return; } if (b.dataset.x === "gloss") { drawer(false); return glossOpen(); } if (b.dataset.x === "pref") { drawer(false); return openPrefs(); } if (b.dataset.t) { drawer(false); go(b.dataset.t); } };
  $("#tabs").onclick = nav; $("#bnav").onclick = nav; navFly(nav);
  window.navSub = (g) => { const b = document.createElement("button"); b.dataset.sgo = g; nav({ target: b, stopPropagation() { }, preventDefault() { } }); };   // ปุ่มในหน้า = ไปแท็บย่อยเดียวกับเมนูซ้าย
  $("#menuBtn").onclick = () => drawer(true); $("#drawerMask").onclick = () => drawer(false);
  $("#prefBtn").onclick = openPrefs; $("#srchBtn").onclick = openSearch;
  monBtnSync();
  $("#backBtn").onclick = () => { const f = TAB === "ana" && typeof FHIST !== "undefined" && FHIST.length && $("#flBack"); if (f) f.click(); else history.back(); };   // หน้าวิเคราะห์: ย้อนตัวกรองก่อน แล้วจึงย้อนหน้า
  $("#sub").onclick = (e) => { const b = e.target.closest("[data-sgo]"); if (!b) return; const [t, v, s] = b.dataset.sgo.split("|"); if (t === "brief") { BRV = v || BRV; if (s) { BRS = s; SUSC = 1; } else if (v === "sus") BRS = ""; } go(t); };
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
    else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    else if (e.key === "Escape") { if (!$("#search").hidden) closeSearch(); else if (!$("#prefs").hidden) closePrefs(); else if (document.body.classList.contains("present")) presentOff(); }
    else if (document.body.classList.contains("present") && (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ")) { e.preventDefault(); presentStep(1); }
    else if (document.body.classList.contains("present") && (e.key === "ArrowLeft" || e.key === "PageUp")) { e.preventDefault(); presentStep(-1); }
  });
  addEventListener("popstate", (e) => { const st = e.state || {}, t = st.t || (location.hash || "#home").slice(1);
    if (VSKIP) { VSKIP = 0; return; } if (window.lp && lp.is && lp.is()) { lp.st.hs = 0; return lp.quit(); } if (st.sub) return history.back();   // ปุ่มย้อนกลับของเบราว์เซอร์ขณะดูเส้นทางของเงินก้อน = กลับมาเห็นทุกรายการที่ตำแหน่งเดิม (ผู้ใช้สั่ง 14 ธ.ค. 69)
    if (st.v) BRV = st.v; if (st.s != null) BRS = st.s; if (st.c) CCV = st.c; if (st.a) ACS = st.a; if (st.w) WKV = st.w; if (st.q && typeof ISV !== "undefined") ISV = st.q; if (st.x && typeof WTV !== "undefined") WTV = st.x; if (st.la && typeof LAV !== "undefined") LAV = st.la; if (st.b && typeof DBV !== "undefined") DBV = st.b; NAVD = st.i || 0; VJ = st.j ? { lab: st.j } : null;
    if (st.pv && typeof PLDV !== "undefined") PLDV = st.pv; if (window.ppOpen) { window.PPSEL = st.pp || ""; ppPop(); } go(t, true); const y = st.y || 0; if (y) { setTimeout(() => scrollTo(0, y), 80); setTimeout(() => scrollTo(0, y), 500); } });
  document.addEventListener("click", (e) => { VMENU = !!e.target.closest("#tabs, #bnav, #sub, .br-nav, .br-pn, .subnav, .top, #search, #prefs, #ntf"); }, true);   // กดจากเมนู = ไม่แสดงปุ่ม "กลับ" ลอย (ยังย้อนด้วยปุ่ม ‹ บนแถบหัวได้)
}
/* อภิธานศัพท์ของระบบ (ผู้ใช้เลือกข้อ G2 20 ธ.ค. 69) — คำเฉพาะที่ใช้ทั่วเว็บ อธิบายด้วยคำทั่วไป */
function glossOpen() {
  const L = [["statement (STM)", "รายการเดินบัญชีที่ได้จากธนาคาร เป็นหลักฐานหลักของทุกตัวเลขในเว็บ"],
    ["บัญชีกลาง", "บัญชีที่ใช้เป็นศูนย์กลางของการวิเคราะห์ (บัญชีที่รับเงินร่วมสมทบ) ผังบุคคลและผังเส้นเงินวาดรอบบัญชีนี้"],
    ["กรรม", "การกระทำ 1 ครั้งที่นับเป็นความผิด 1 กระทง · ฉ. = ผู้โอนโอนเข้า 1 ครั้ง · ฟ. = เงินออกถึงผู้รับหรือถอนเงินสด 1 รายการ"],
    ["เรื่อง / เหตุการณ์ / เคส", "การแจ้งขอรับเงิน 1 ครั้งในกลุ่มไลน์ ใช้กำหนดช่วงเวลาที่นับเงินเข้าเป็นของเรื่องนั้น"],
    ["ทอด", "ลำดับชั้นของผู้รับเงิน · ทอด 1 = บัญชีที่รับเงินจากผู้โอนโดยตรง · ทอด 2 = ผู้รับต่อจากทอด 1 และต่อไปตามลำดับ"],
    ["แถว (ในผังเส้นเงิน)", "คอลัมน์ของผัง เรียงจากคนเริ่มต้นทางซ้ายไปหาผู้รับต่อทางขวา"],
    ["คลี่ / หุบ", "กดเครื่องหมาย + ที่กล่องในผัง = ดูว่าคนนั้นโอนต่อให้ใคร · กด − = เก็บกลับ"],
    ["เส้นทึบ / เส้นประ", "เส้นทึบ = โอนให้ผู้รับแถวถัดไป · เส้นประ = โอนให้คนที่มีกล่องอยู่ในผังแล้ว (ย้อนกลับหรือข้ามแถว)"],
    ["ถังเงิน", "ยอดเงินในบัญชี ณ เวลาหนึ่ง แยกว่าเป็นเงินของผู้โอนเท่าใด และเงินจากแหล่งอื่นเท่าใด ใช้ดูว่าเงินที่ออกไปมีเงินของผู้โอนปนอยู่หรือไม่"],
    ["กระทบยอด", "เทียบยอดที่รับมาเพื่อเรื่องหนึ่ง กับยอดที่จ่ายไปถึงเรื่องนั้นจริง ส่วนต่างคือเงินที่ยังต้องหาคำอธิบาย"],
    ["ข่าวกรอง / ข่าวทั่วไป", "ข่าวกรอง = มาจาก statement พยานหลักฐาน หรือคำให้การ ใช้อ้างได้ · ข่าวทั่วไป = ข่าวสื่อ โพสต์ เบาะแส ใช้ตั้งประเด็นเท่านั้น"],
    ["ชุดเตรียมสอบ", "ร่างคำให้การ ประเด็นคำถาม และเอกสารแนบท้าย ที่เตรียมไว้ก่อนสอบปากคำ"]];
  openModal(`<div class="mhd"><h3 style="margin:0;flex:1">${IC("book", 20)} คำที่ใช้ในระบบ</h3><button class="ibx" type="button" onclick="closeModal()" aria-label="ปิด">${IC("x", 18)}</button></div><table class="kv gloss">${L.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>`);
}
function drawer(on) { document.body.classList.toggle("drawer", on); $("#drawerMask").hidden = !on; }
let NAVD = 0;                                                            // จำนวนหน้าที่ย้อนกลับได้
/* ประวัติการเปิดหน้าแบบรวมศูนย์ (ผู้ใช้สั่ง 20 พ.ย. 69 "กดเข้าไปแล้วไปคนละหน้า ให้มีปุ่มย้อนกลับมาหน้าเดิม ทำกับทุกส่วน")
   vNav() เรียกทุกครั้งที่ render : มุมมอง (หน้า + บท/หน้าย่อย) เปลี่ยน = pushState พร้อมเก็บตำแหน่งเลื่อนของหน้าเดิม ; popstate คืนค่าทั้งหมด
   มาจากการกดในเนื้อหา (ไม่ใช่เมนู) = แสดงปุ่มลอย "กลับ: <หน้าเดิม>" (#vback) */
let VSKIP = 0; window.vSub = () => { history.pushState(Object.assign({}, history.state || {}, { sub: 1 }), "", location.hash); return 1; }; window.vSubEnd = () => { if (history.state && history.state.sub) { VSKIP = 1; history.back(); } };   // มุมมองย่อยในหน้าเดียวกัน (lotpath.js) : เปิด = เพิ่มประวัติ 1 ขั้น / ปิดด้วยปุ่มในหน้า = ถอยประวัติขั้นนั้นออก
let VCUR = null, VPOP = false, VMENU = false, VJ = null;
const vKey = () => TAB + "|" + (TAB === "brief" ? (BRV === "chg" ? "sus" : BRV) : TAB === "cc" ? CCV : TAB === "acct" ? ACS + (ACS === "ppl" && window.PPSEL ? ":" + PPSEL : "") : TAB === "work" && typeof WKV !== "undefined" ? WKV : TAB === "iss" && typeof ISV !== "undefined" ? ISV : TAB === "wit" && typeof WTV !== "undefined" ? WTV : TAB === "lacts" && typeof LAV !== "undefined" ? LAV : TAB === "db" && typeof DBV !== "undefined" ? DBV : TAB === "plan" && typeof PLDV !== "undefined" ? PLDV : "");
const vLab = () => { const f = (L, k, d) => (L.find((x) => x[0] === k) || [0, d])[1];
  if (TAB === "brief") { const b = BRV === "chg" ? "sus" : BRV, s = b === "sus" && BRS && DB.formal && DB.formal.suspects[BRS]; return f(BRCH, b, "สรุปทางการ") + (s ? " · " + shortName(s.name).split(" ")[0] : ""); }
  if (TAB === "cc" && typeof CCV_T !== "undefined") return "บัตรเครดิต · " + f(CCV_T, CCV, "");
  if (TAB === "acct" && ACS === "ppl" && window.PPSEL && window.ppName) return "บุคคล · " + ppName(PPSEL);
  if (TAB === "acct" && typeof ACS_T !== "undefined") return f(ACS_T, ACS, "บัญชี / บุคคล");
  if (TAB === "work" && typeof WK_T !== "undefined") return "งาน · " + f(WK_T, WKV, "");
  if (TAB === "wit" && typeof WTV_T !== "undefined") return "คำให้การ · " + f(WTV_T, WTV, "");
  if (TAB === "plan" && typeof PLDV !== "undefined" && DB.plan) { const t = /^sh:/.test(PLDV) && (DB.plan.tabs || []).find((x) => "sh:" + x.gid === PLDV); return (shtFamCur() ? navTab(shtFamCur())[1] : "แผนงาน") + " · " + (t ? t.name : { plan: "ภาพรวม", news: "กระดานข่าว", hub: "ส่งงาน", pend: "รอส่งเข้าชีต" }[PLDV] || ""); }
  if (TAB === "lacts" && typeof LAV_T !== "undefined") return "กรรมฟอกเงิน · " + f(LAV_T, LAV, "");
  if (TAB === "db" && typeof DBV_T !== "undefined") return "ฐานข้อมูล · " + f(DBV_T, DBV, "");
  if (TAB === "iss" && typeof ISV !== "undefined") return ISV === "recs" ? "ข้อเสนอแนะ" : ISV === "qk" ? "แนวการสอบปากคำ" : "ประเด็นนำสืบ";
  return tabOf(TAB)[1]; };
const vSt = (o) => Object.assign({ t: TAB, v: BRV, s: BRS, c: typeof CCV !== "undefined" ? CCV : "", a: typeof ACS !== "undefined" ? ACS : "", w: typeof WKV !== "undefined" ? WKV : "", q: typeof ISV !== "undefined" ? ISV : "", x: typeof WTV !== "undefined" ? WTV : "", la: typeof LAV !== "undefined" ? LAV : "", b: typeof DBV !== "undefined" ? DBV : "", pv: typeof PLDV !== "undefined" ? PLDV : "", pp: window.PPSEL || "", i: NAVD }, o || {});
function vNav() {
  const k = vKey();
  if (!VCUR) { VCUR = { k, lab: vLab() }; VPOP = false; history.replaceState(vSt({ y: 0 }), "", "#" + TAB); return vbSync(); }
  if (k === VCUR.k) { VPOP = false; VCUR.lab = vLab(); history.replaceState(Object.assign({}, history.state || {}, { v: BRV, s: BRS, c: vSt().c, a: vSt().a, w: vSt().w, q: vSt().q, x: vSt().x, la: vSt().la, b: vSt().b, pv: vSt().pv, pp: vSt().pp }), "", location.hash); return; }
  const lab0 = VCUR.lab; VCUR = { k, lab: vLab() };
  if (VPOP) { VPOP = false; return vbSync(); }
  history.replaceState(Object.assign({}, history.state || {}, { y: scrollY }), "", location.hash);
  VJ = VMENU ? null : { lab: lab0 }; VMENU = false; NAVD++;
  history.pushState(vSt({ y: 0, j: VJ ? VJ.lab : "" }), "", "#" + TAB); vbSync();
}
function vbSync() {
  let b = document.getElementById("vback");
  if (!b) { b = document.createElement("button"); b.id = "vback"; b.type = "button"; b.className = "fback vback"; b.onclick = () => history.back(); document.body.appendChild(b); }
  b.hidden = !VJ || PERN(); if (VJ) { b.innerHTML = `${IC("back", 20)}<span>กลับ: ${esc(VJ.lab)}</span>`; b.title = "กลับไปหน้าเดิม: " + VJ.lab; b.setAttribute("aria-label", b.title); }
}
function shellSync() {
  $$("#tabs button[data-t], #bnav button").forEach((b) => b.classList.toggle("on", navOn(b.dataset.t)));
  $("#backBtn").hidden = NAVD <= 0 && !(TAB === "ana" && typeof FHIST !== "undefined" && FHIST.length);
  const [, l] = PERN() && (TAB === "acct" || shtFamCur()) ? navTab(navPar()) : tabOf(TAB); $("#pageTitle").textContent = TAB === "home" ? (DB.case || "") : l;
  document.body.dataset.tab = TAB;
  subPanel();
}
/* หน้าย่อยคลี่ออกจากเมนูซ้ายแบบหุบได้ มีสามเหลี่ยมเล็กบอกว่ามีหน้าย่อย (ผู้ใช้สั่ง 19 พ.ย. 69 แทนแถบย่อยแยกคอลัมน์) */
const SUBS = {
  brief: () => BRCH.map(([k, l, ic]) => ({ go: `brief|${k}`, l, ic, on: TAB === "brief" && BRV === k,
    kids: null })),   // B2 (6 ธ.ค. 69): ตัดรายชื่อผู้ต้องหาใต้เมนู — กดแถวในตารางบทผู้ต้องหาแทน
  acct: () => ACS_T.map(([k, l, ic]) => ({ go: `acct||${k}`, l, ic, on: TAB === "acct" && ACS === k })),
  cc: () => CCV_T.map(([k, l, ic]) => ({ go: `cc||${k}`, l, ic, on: TAB === "cc" && CCV === k })),
  wit: () => (typeof WTV_T !== "undefined" ? WTV_T : []).map(([k, l, ic]) => ({ go: `wit||${k}`, l, ic, on: TAB === "wit" && WTV === k })),
  lacts: () => (typeof LAV_T !== "undefined" ? LAV_T : []).map(([k, l, ic]) => ({ go: `lacts||${k}`, l, ic, on: TAB === "lacts" && LAV === k })),
  iss: () => (typeof ISV_T !== "undefined" ? ISV_T : [["list", "ประเด็นนำสืบ", "zoom"], ["recs", "ข้อเสนอแนะ", "bulb"]]).map(([k, l, ic]) => ({ go: `iss||${k}`, l, ic, on: TAB === "iss" && typeof ISV !== "undefined" && ISV === k })),
};
const SEXP = new Set(); let SLAST = "";
function sideSubs() {
  const cur = PERN() ? navPar() : TAB;
  if (cur !== SLAST) { SEXP.clear(); if (SUBS[cur]) SEXP.add(cur); SLAST = cur; }   // เปิดหน้าใดคลี่หน้าย่อยของหน้านั้น หุบของหน้าอื่น
  Object.keys(SUBS).forEach((k) => {
    const box = $(`#tabs [data-sub="${k}"]`), btn = $(`#tabs button[data-t="${k}"]`); if (!box) return;
    if (PERN()) { const n1 = SUBS[k]().length < 2, c = btn.querySelector(".car"); if (c) c.hidden = n1; if (n1) { box.classList.remove("open"); box.innerHTML = ""; btn.classList.remove("exp"); return; } }   // มีหน้าย่อยเดียว = ไม่ต้องคลี่
    const op = SEXP.has(k); btn.classList.toggle("exp", op); box.classList.toggle("open", op); btn.setAttribute("aria-expanded", op);
    if (op) box.innerHTML = `<div class="ssi">` + SUBS[k]().map((x) => `<button data-sgo="${x.go}" class="${x.on ? "on" : ""}">${IC(x.ic, 16)}<span>${esc(x.l)}</span>${x.n ? `<b class="ssn">${x.n}</b>` : ""}</button>` +
      (x.kids ? `<div class="side-sub3">${x.kids.map((c) => `<button data-sgo="${c.go}" class="${c.on ? "on" : ""}"><span class="no">${c.no}</span><span>${esc(c.l)}</span></button>`).join("")}</div>` : "")).join("") + `</div>`;
  });
}
window.navSubSync = () => { try { sideSubs(); } catch (e) { } };            // หน้าที่สลับแท็บในหน้าเอง (ไม่ผ่าน go) เรียกเพื่อให้แท็บย่อยในเมนูตรงกัน
function subPanel() {
  const el = $("#sub"); el.innerHTML = ""; el.hidden = true;           // ไม่ใช้แถบย่อยแยกคอลัมน์แล้ว
  document.body.classList.remove("has-sub");
  sideSubs();
}

/* ---------- ค้นหาอัจฉริยะ ---------- */
const nrm = (s) => nk(s).toLowerCase().replace(/[\s.\-_]/g, "");
let SIX = null;
function searchIndex() {
  if (SIX) return SIX;
  const I = [];
  TABS.forEach(([k, l, ic]) => I.push({ g: "หน้า", ic, t: l, s: "", key: nrm(l), go: () => go(k) }));
  BRCH.forEach(([k, l, ic]) => I.push({ g: "หน้า", ic, t: "สรุปทางการ · " + l, s: "", key: nrm(l), go: () => { BRV = k; go("brief"); } }));
  if (PERN() && window.navSub) try { ["plan", "ana", "acts", "ppl", "acct", "wit", "iss"].forEach((f) => { const fl = navTab(f)[1]; (SUBS[f] ? SUBS[f]() : []).forEach((x) => { if (TABS.some((t) => t[1] === x.l)) return; I.push({ g: "หน้า", ic: x.ic, t: fl + " · " + x.l, s: "", key: nrm(x.l), go: () => navSub(x.go) }); }); }); } catch (e) { }   // แท็บย่อยใต้เมนูซ้าย (รวมตารางของชีตที่ย้ายตามหน้าที่ใช้)
  const X = DB.formal;
  if (X) susKeys().forEach((k) => { const s = X.suspects[k]; I.push({ g: "ผู้ต้องหา", ic: "scale", t: s.name, s: `ผู้ต้องหาที่ ${s.no} · ${s.role.split(" ; ")[0]}`, key: nrm(s.name), go: () => { BRV = "sus"; BRS = k; SUSC = 1; go("brief"); } }); });
  try { people().forEach((p) => I.push({ g: "บุคคล", ic: "user", t: p.name, s: p.cat || "", key: nrm(p.name), go: () => { PPQ = p.name; ACS = "ppl"; go("acct"); } })); } catch (e) { }
  try { accRows().rows.forEach((r) => I.push({ g: "บัญชี", ic: "bank", t: `${r.name || ""}`, s: `${r.bank || ""} ${fa(r.acc)}${r.stm ? " · มี statement" : ""}`, key: nrm(r.name || "") + " " + dg(r.acc), acc: dg(r.acc), go: () => { ACS = "tbl"; go("acct"); setTimeout(() => accDetail(r.k), 60); } })); } catch (e) { }
  try { tsLand().forEach((r) => I.push({ g: "ทรัพย์สิน", ic: "home", t: `${r.loc || r.no || ""}`, s: `${r.own || ""} ${r.deed ? "โฉนด " + r.deed : ""}`, key: nrm(`${r.loc} ${r.own} ${r.deed} ${r.from}`), go: () => { ASF.q = r.deed || r.loc || ""; go("asset"); } })); } catch (e) { }
  ((DB.issues && DB.issues.items) || []).forEach((r) => I.push({ g: "ประเด็นนำสืบ", ic: "zoom", t: r.title, s: (r.sum || "").slice(0, 90), key: nrm(r.title + " " + (r.sum || "")), go: () => (window.issOpen ? issOpen(r.id) : go("iss")) }));
  if (window.wtSearch) wtSearch(I, nrm);
  if (window.docSearch) docSearch(I, nrm);
  (C.recs || []).forEach((r) => I.push({ g: "ข้อเสนอแนะ", ic: "bulb", t: r.title, s: r.extra2 || "", key: nrm(r.title + " " + r.detail), go: () => go("recs") }));
  (C.events || []).forEach((r) => I.push({ g: "เหตุการณ์", ic: "cal", t: r.title, s: dTh(r.date), key: nrm(r.title + " " + r.detail), go: () => go("case") }));
  try { workRows().forEach((r) => I.push({ g: "งาน", ic: "list", t: r.title || r.t || "", s: r.type || "", key: nrm(`${r.title || r.t || ""} ${r.type || ""}`), go: () => { const q = r.title || r.t || ""; if (r.type === WK_STM) { ACS = "tbl"; AXF = { g: "", st: "", fz: "", nd: "", q: r.k || q, sort: "" }; return go("acct"); } const S = xtS("work"); S.q = q; S.f = {}; S.cf = {}; WKV = "all"; go("work"); } })); } catch (e) { }
  return (SIX = I);
}
function amountOf(q) {                                                   // "1,060,312" / "1.5 ล้าน" / "3แสน" -> ตัวเลข
  const m = String(q).replace(/,/g, "").match(/^\s*(\d+(?:\.\d+)?)\s*(ล้าน|ล\.?|แสน|หมื่น|พัน)?\s*(บาท)?\s*$/);
  if (!m) return null; const v = parseFloat(m[1]) * ({ "ล้าน": 1e6, "ล": 1e6, "ล.": 1e6, "แสน": 1e5, "หมื่น": 1e4, "พัน": 1e3 }[m[2]] || 1);
  return m[2] || /[.,]/.test(q) || v >= 1000 ? v : null;
}
function runSearch(q) {
  const out = $("#sres"); q = q.trim();
  if (!q) { out.innerHTML = `<div class="s-tip">${IC("search", 16)} พิมพ์ชื่อบุคคล / เลขบัญชี (อย่างน้อย 4 หลัก) / ยอดเงิน เช่น 1,060,312 หรือ 2.5 ล้าน / ชื่อหน้า</div>`; return; }
  const I = searchIndex(), n = nrm(q), d = q.replace(/\D/g, ""), res = [];
  const isAcc = /^[\d\s-]{4,}$/.test(q) && d.length >= 4;
  const NS = [n, ...Object.entries((DB.formal || {}).alias || {}).filter(([k]) => n.length >= 2 && (nrm(k).includes(n) || n.includes(nrm(k)))).map(([, v]) => nrm(v))];   // ชื่อเล่น -> ชื่อจริง (จากข้อมูลเข้ารหัส)
  const hitN = (s) => NS.some((x) => x && s.includes(x));
  for (const it of I) {
    if (isAcc ? it.acc && it.acc.includes(d.replace(/^0+/, "")) : n && hitN(it.key)) res.push(it);
    if (res.length > 60) break;
  }
  if (!isAcc && n.length >= 2) {                                          // คู่โอนใน statement
    let k = 0;
    for (let ci = 0; ci < DB.cps.length && k < 12; ci++) { const c = DB.cps[ci]; if (hitN(nrm(c[1])) || (d.length >= 4 && dg(c[0]).includes(d))) { k++; res.push({ g: "คู่โอนใน statement", ic: "route", t: c[1] || c[0], s: `${c[2] || ""} ${fa(c[0])} · ${(DB.groups[c[3]] || [0, ""])[1].split(" (")[0]}`, go: () => { if (!F) resetF(); F.q = c[1] || c[0]; go("ana"); } }); } }
  } else if (isAcc) {
    let k = 0;
    for (let ci = 0; ci < DB.cps.length && k < 12; ci++) { const c = DB.cps[ci]; if (dg(c[0]).includes(d.replace(/^0+/, ""))) { k++; res.push({ g: "คู่โอนใน statement", ic: "route", t: c[1] || c[0], s: `${c[2] || ""} ${fa(c[0])}`, go: () => { if (!F) resetF(); F.q = c[0]; go("ana"); } }); } }
  }
  const amt = amountOf(q);
  if (amt) {                                                              // รายการที่ยอดเท่ากัน (± 1 บาท)
    const hit = [];
    for (let i = 0; i < DB.tx.length && hit.length < 15; i++) if (Math.abs(DB.tx[i][3] - amt) <= 1) hit.push(i);
    hit.forEach((i) => { const r = DB.tx[i], a = DB.accounts[r[0]], c = DB.cps[cpOf(i)], day = min2iso(r[1]).slice(0, 10);
      res.unshift({ g: `รายการยอด ${fmt0(amt)} บาท`, ic: "coin", t: `${dTh(day)} · ${DB.kinds[r[2]] || ""} ${fmtFull(r[3])}`, s: `${a.name || a.acc} → ${c[1] || c[0]}`, go: () => { if (!F) resetF(); F.from = F.to = day; F.q = ""; F.accs = new Set([r[0]]); go("ana"); } }); });
  }
  if (!res.length) { out.innerHTML = `<div class="s-tip">ไม่พบ "${esc(q)}"</div>`; return; }
  const gs = [...new Set(res.map((r) => r.g))];
  out.innerHTML = gs.map((g) => `<div class="s-g">${esc(g)}</div>` + res.filter((r) => r.g === g).slice(0, 12).map((r) => `<button class="s-r" data-si="${res.indexOf(r)}">${IC(r.ic, 18)}<span><b>${esc(r.t)}</b><small>${esc(r.s)}</small></span></button>`).join("")).join("");
  out._res = res; SSEL = 0; hiSel();
}
let SSEL = 0;
const hiSel = () => $$("#sres .s-r").forEach((b, i) => b.classList.toggle("on", i === SSEL));
function openSearch() {
  const s = $("#search"); s.hidden = false; const q = $("#sq"); q.value = ""; runSearch(""); setTimeout(() => q.focus(), 30);
  q.oninput = () => runSearch(q.value);
  q.onkeydown = (e) => { const bs = $$("#sres .s-r"); if (e.key === "ArrowDown") { SSEL = Math.min(bs.length - 1, SSEL + 1); hiSel(); e.preventDefault(); } else if (e.key === "ArrowUp") { SSEL = Math.max(0, SSEL - 1); hiSel(); e.preventDefault(); } else if (e.key === "Enter" && bs[SSEL]) bs[SSEL].click(); };
  s.onclick = (e) => { if (e.target === s || e.target.closest("[data-close]")) return closeSearch(); const b = e.target.closest("[data-si]"); if (b) { const r = $("#sres")._res[+b.dataset.si]; closeSearch(); drawer(false); r.go(); } };
}
function closeSearch() { $("#search").hidden = true; }

/* ---------- ตัวช่วย ---------- */
const fa = (a) => { a = String(a || ""); return /^\d{10}$/.test(a) ? `${a.slice(0, 3)}-${a[3]}-${a.slice(4, 9)}-${a[9]}` : a; };
const fmtFull = (x) => Number(x || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pc = (a, b) => (b ? (a / b * 100).toFixed(1) + "%" : "–");
const shortName = (n) => String(n || "").replace(/^(นางสาว|นาย|นาง)/, (m) => ({ "นางสาว": "น.ส.", "นาย": "นาย", "นาง": "นาง" }[m]));
const susKeys = () => Object.keys(DB.formal ? DB.formal.suspects : {}).sort((a, b) => DB.formal.suspects[a].no - DB.formal.suspects[b].no);
const sNo = (k) => ((DB.formal && DB.formal.suspects[k]) || {}).no || "";   // ลำดับผู้ต้องหาตามทะเบียนฝ่ายสอบสวน (DB.inv ; 9 ธ.ค. 69) — ห้ามเขียนเลขลำดับตายตัวในข้อความ
const sNos = (...ks) => ks.map(sNo).filter(Boolean).sort((a, b) => a - b).join(", ");
const CHC = { F: ["ฉ้อโกงประชาชน", "#B3261E"], C: ["พ.ร.บ.คอมพิวเตอร์", "#1565C0"], M: ["ฟอกเงิน", "#6A1B9A"] };
const chChips = (ch) => ["F", "C", "M"].filter((k) => ch.includes(k)).map((k) => `<span class="cc" style="--c:${CHC[k][1]}">${CHC[k][0]}</span>`).join("");
const SCOL = { pan: "#1B5E20", ath: "#7CB342", tre: "#6A1B9A", prp: "#5D4037", srk: "#795548", prc: "#8D6E63", con: "#8E1B1B", bld: "#D84315" };
const ENTC = { t1: "#1565C0", pco: "#2E7D32", lnd: "#00897B", ctr: "#AD1457", nom: "#00796B", trip: "#5C6BC0", com: "#8E24AA", kpk: "#01579B", sst: "#795548", rel_pan: "#558B2F", rel_ath: "#9CCC65", rel: "#827717", cash: "#616161", per: "#263238", inv: "#37474F", pub: "#F9A825", oth: "#90A4AE", noacc: "#B0BEC5", cashdep: "#9E9E9E", ...SCOL };
// สีประจำกลุ่ม/ผู้ต้องหาให้ตรงกับชาร์ต (DB.groups) ทุกหน้า (ผู้ใช้สั่ง 20 พ.ย. 69) ; inkOn = สีตัวอักษรที่อ่านได้บนพื้นสีนั้น (ขาว / น้ำเงินเข้ม)
function colSync() { if (colSync.d || !DB || !DB.groups) return; colSync.d = 1; if (typeof pcInit === "function") pcInit(); DB.groups.forEach(([k, , c]) => { if (k in SCOL) SCOL[k] = c; if (k in ENTC) ENTC[k] = c; }); }
function inkOn(hex) { const h = String(hex || "").replace("#", ""); if (!/^[0-9a-f]{6}$/i.test(h)) return "#fff";
  const L = [0, 2, 4].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), l = 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2];
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.063 ? "#fff" : "#0B1F33"; }
const entLab = (e) => { const X = DB.formal; return X.suspects[e] ? `ผู้ต้องหาที่ ${X.suspects[e].no} ${shortName(X.suspects[e].name)}` : (X.ent[e] || e); };
let PHS = null;
function photoStrict(name) {
  if (!PHS || PHS.d !== DB.images) { PHS = { d: DB.images, m: new Map() }; imgBy((i) => i.cat === "บุคคล").forEach((i) => [i.key, String(i.key).split("(")[0], ...(i.al || [])].forEach((k) => { const v = nkL(k); if (v.length >= 5 && !PHS.m.has(v)) PHS.m.set(v, i); })); }
  return PHS.m.get(nkL(name)) || PHS.m.get(nkL(String(name).split("(")[0])) || null;
}
function photoOf(name) {
  if (typeof perOn === "function" && perOn()) return photoStrict(name);
  const ph = {}; imgBy((i) => i.cat === "บุคคล").forEach((i) => (ph[nk(i.key)] = i));
  const k = nk(String(name).split("(")[0]); if (ph[k]) return ph[k];
  const f = Object.keys(ph).find((n) => n.length >= 6 && k.length >= 6 && (k.includes(n) || n.includes(k) || n.slice(0, 6) === k.slice(0, 6)));
  return f ? ph[f] : null;
}
const chgOf = (name) => (C.charges || []).find((c) => nk(String(c.title).split("(")[0]).slice(0, 6) === nk(name).replace(/^สาว/, "").slice(0, 6) || nk(c.title).includes(nk(name).slice(0, 6)));
const kpiC = (v, l, s, col, go_) => `<button class="kc"${go_ ? ` data-go="${go_}"` : ""} style="--c:${col || "var(--navy)"}"><span class="v">${v}</span><span class="l">${l}</span>${s ? `<span class="s">${s}</span>` : ""}</button>`;
const secH = (ic, t, sub, extra) => `<h2 class="sh">${IC(ic, 20)} ${t}${sub ? ` <small>${sub}</small>` : ""}${extra || ""}</h2>`;
const tbl = (head, rows, num) => `<div class="tblwrap"><table><thead><tr>${head.map((h, i) => `<th${num && num.includes(i) ? ' class="n"' : ""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${num && num.includes(i) ? ' class="n"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
/* สีกลุ่มของบัญชีจากเลขบัญชี (บัญชีที่มี statement ก่อน แล้วคู่โอน) — ใช้แถบสีหน้าชื่อบัญชีในตารางสรุปทางการ (ผู้ใช้สั่ง 20 พ.ย. 69 "ทุกส่วนในตารางใส่สีแยกประเภท") */
let ACCG = null;
const accGcol = (acc) => { if (!ACCG) { ACCG = new Map(); (DB.cps || []).forEach((c) => { const k = dg(c[0]); if (k && !ACCG.has(k)) ACCG.set(k, c[3]); }); (DB.accounts || []).forEach((a) => { const k = dg(a.acc); if (k) ACCG.set(k, a.g); }); }
  const g = ACCG.get(dg(acc)); return g != null && DB.groups[g] ? (typeof pcColN === "function" && pcColN("", acc)) || DB.groups[g][2] : ""; };
const labAcc = (lab) => { const m = String(lab || "").match(/^(\S+) (\S+) (.+)$/); if (!(m && /\d/.test(m[2]))) return esc(lab); const c = accGcol(m[2]), t = `${esc(m[3])} <small class="muted">${esc(m[1])} ${esc(fa(m[2]))}</small>`; return c ? `<span class="gbar" style="--c:${c}">${t}</span>` : t; };
const dtt = (s) => (String(s).length > 10 ? `${dTh(String(s).slice(0, 10))} ${String(s).slice(11, 16)}` : dTh(s));
const ctaRow = (L) => `<div class="cta">${L.map(([go_, ic, l, pri]) => `<button class="btn${pri ? "" : " o"}" ${go_.startsWith("!") ? `data-act="${go_.slice(1)}"` : `data-go="${go_}"`}>${IC(ic, 16)} ${l}</button>`).join("")}</div>`;
function wireGo() {
  $("#main").onclick = (e) => {
    const a = e.target.closest("[data-act]"); if (a) { if (a.dataset.act === "present") presentOn(); else if (a.dataset.act === "print") window.print(); else if (a.dataset.act === "copyrecs") copyRecs(); return; }
    const jx = e.target.closest("[data-jx]"); if (jx && window.invSusModal) return invSusModal(jx.dataset.jx);
    const s = e.target.closest("[data-sus]"); if (s) { BRV = "sus"; BRS = s.dataset.sus; SUSC = 1; return go("brief"); }
    const c = e.target.closest("[data-ch]"); if (c) { BRV = c.dataset.ch; if (TAB === "brief") { render(); scrollTo(0, 0); } else go("brief"); return; }
    const b = e.target.closest("[data-go]"); if (b) { const [t, v] = b.dataset.go.split("|"); if (v) BRV = v; go(t); }
  };
}

/* ---------- ตัวเลขกลาง (สูตรเดียวกับรายงาน / สไลด์ฉบับทางการ) ---------- */
function NUMS() {
  const X = DB.formal, K = X.kpi, S = X.suspects, G = X.groups || {};
  const sum = (o) => Object.values(o || {}).reduce((a, v) => a + (+v || 0), 0);
  const gt = (g, ks) => ks.reduce((a, k) => a + (((G[g] || {}).tot || {})[k] || 0), 0);
  const cashOf = (k) => Object.values((S[k] || {}).cashy || {}).reduce((a, v) => a + v[0], 0);
  const perOf = (k) => Object.values((S[k] || {}).yr || {}).reduce((a, v) => a + (v.out_per || 0), 0);
  const pt = (k) => (S[k] || {}).pt || { amt: 0, f24: 0 };
  const g = (k) => ((X.t1_out[k] || [0])[0]);
  const conToAth = (S.con.to_sus || {}).ath || 0;
  return { X, K, S, G, sum, gt, cashOf, perOf, pt, g, conToAth, susCash: susKeys().reduce((a, k) => a + cashOf(k), 0) };
}

/* ---------- หน้าแรก: เรื่องราวคดี ---------- */
function pHome() {
  if (!DB.formal && window.h1pOn && h1pOn()) return h1pHome();   /* หน้าแรกแบบสรุปหน้าเดียว (home1p.js) */
  if (!DB.formal) { pOver(); const h_ = window.rqHome ? rqHome() : ""; if (h_) $("#main").insertAdjacentHTML("afterbegin", h_); return; }   /* ปุ่มลัดร่างรายงานสอบสวน บนหน้าแรกของเว็บคดีอื่นด้วย (ผู้ใช้สั่ง 15 ธ.ค. 69) */
  const N_ = NUMS(), { X, K, S } = N_;
  const ph = (n) => { const i = photoOf(n); return i ? thumbEl(i, "av") : `<span class="av ph">${IC("user", 30)}</span>`; };
  const ev = (C.events || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  let assets = 0, frz = 0; try { assets = tsSum().reduce((t, s) => t + s.tot[0] + s.tot[1], 0); frz = tsFrz().secs.flatMap((s) => s.rows).reduce((t, r) => t + r.amt, 0); } catch (e) { }
  const pubP = pc(X.kpi.pub, K.t1_out), susP = pc(K.sus_all, K.t1_out);
  $("#main").innerHTML = `${window.rqHome ? rqHome() : ""}
  <section class="hero">
    <div class="hero-t"><span class="eyebrow">สรุปคดี · ข้อมูล ณ ${dTh(DB.made)}</span>
      <h1>${esc(DB.case || "")}</h1>
      <p class="lead">ประชาชนบริจาคเงินเข้าบัญชีรับบริจาค 3 บัญชี <b>${M(K.donor_in)}</b> แต่ใช้เพื่อสาธารณประโยชน์ที่ระบุได้เพียง <b class="y">${pubP}</b> ขณะที่ <b class="y">${susP}</b> ของเงินที่ออก เข้าบัญชีผู้ต้องหาโดยตรง</p>
      ${ctaRow([["brief", "book", "อ่านสรุปทางการ", 1], ["!present", "play", "นำเสนอ"]])}</div>
    <div class="hero-k">
      ${kpiC(M(K.donor_in), "เงินบริจาคเข้า 3 บัญชี", `${fmt0(K.donor_n)} ครั้ง`, "#E0A800", "brief|t1")}
      ${kpiC(fmt0((X.donors || {}).unique || 0), "ผู้บริจาคที่ระบุตัวได้ (ราย)", "ผู้เสียหายจำนวนมาก", "#00897B", "brief|don")}
      ${kpiC(M(K.sus_all), "เข้าบัญชีผู้ต้องหาโดยตรง", susP + " ของเงินออก", "#B3261E", "brief|sus")}
      ${kpiC(M(K.cash), "ถอนเป็นเงินสด", "จากบัญชีรับบริจาค", "#616161", "brief|ptn")}
      ${kpiC(M(K.per_inv + K.cc_t1), "ใช้ส่วนตัว / ประกัน / บัตรเครดิต", `รวมชำระบัตร ${M(K.cc_t1)}`, "#E65100", "brief|ptn")}
      ${kpiC(M(K.pub), "สาธารณประโยชน์ที่ระบุได้", pubP + " ของเงินออก", "#1B7A4A", "brief|sum")}
    </div>
  </section>

  ${secH("book", "เกิดอะไรขึ้น", `${C.story.length} ตอน`, addBtn("story"))}
  <div class="story">${C.story.map((s, i) => `<article class="st"><span class="st-n">${i + 1}</span><div><b>${esc(s.title)}</b><p>${esc(s.detail)}</p>${acts2("story", s.id)}</div></article>`).join("")}</div>

  ${secH("scale", "ใครถูกดำเนินคดี", `${susKeys().length + (window.invSusX ? invSusX().length : 0)} ราย`, DB.formal.sus_src ? infoI(`ลำดับตาม${DB.formal.sus_src}${invSusX().some((o) => o.src) ? ` · ลำดับ ${invSusX().filter((o) => o.src).map((o) => o.no).join(", ")} ตามชีตบัญชีผู้ต้องหา (ยังไม่อยู่ในทะเบียน)` : ""} · ข้อหาตามแท็บคุมหมายเรียกผู้ต้องหา รายที่ชีตไม่ระบุคงตามข่าว`) : "")}
  <div class="people">${[...susKeys(), ...(window.invSusX ? invSusX().map((o) => "jx:" + o.no) : [])].sort((a, b) => (a.startsWith("jx:") ? +a.slice(3) : S[a].no) - (b.startsWith("jx:") ? +b.slice(3) : S[b].no)).map((k) => { if (k.startsWith("jx:")) { const o = invSusX().find((x) => "jx:" + x.no === k);
      return `<button class="pc" data-jx="${o.no}" style="--c:var(--navy)">${o.org ? `<span class="av ph">${IC("build", 30)}</span>` : ph(o.name)}<span class="pc-no">${o.no}</span><b>${esc(o.org ? o.name : shortName(o.name))}</b><small>${esc(invSusPos(o))}</small>${o.org && !o.charges ? "" : `<span class="chips">${invSusCh(o)}</span>`}<span class="pc-v"><span class="muted">${invSusKind(o)} · บัญชี ${(o.accounts || []).length}</span></span><span class="pc-st">${esc(o.charges ? o.st : invSusSrc(o) + (o.wait ? " · รอ" : ""))}</span></button>`; }
    const s = S[k], c = chgOf(s.name) || {};
    return `<button class="pc" data-sus="${k}" style="--c:${SCOL[k] || "var(--navy)"}">${ph(s.name)}<span class="pc-no">${s.no}</span>
      <b>${esc(shortName(s.name))}</b><small>${esc(s.role.split(" ; ")[0])}</small><span class="chips">${chChips(s.charges)}</span>
      <span class="pc-v">${s.in_t1 ? `รับเงินบริจาค <b>${M(s.in_t1)}</b>` : `<span class="muted">พบเงินเข้าบัญชีเล็กน้อย</span>`}</span>${c.status ? `<span class="pc-st">${esc(c.status)}</span>` : ""}</button>`; }).join("")}</div>

  ${window.invSumH ? invSumH() : ""}

  ${secH("route", "เงินบริจาคไปไหน", "บัญชีรับบริจาค → ผู้รับ · ไม่นับการโอนระหว่าง 3 บัญชี")}<div class="card flowcard"><div id="hFlow" class="flowbox"></div></div>

  ${secH("cal", "ลำดับเหตุการณ์", `${ev.length} เหตุการณ์`, `<button class="btn o sm" data-go="case">ดูทั้งหมด ${IC("next", 14)}</button>`)}
  <div class="tl4">${casePhases().PH.map((p, i) => `<a class="tl4c" href="#case" data-goph="${i}" style="--c:${p.c}"><span class="tl4n">${i + 1}</span><span class="aic">${IC(p.ic, 20)}</span><b>${p.t}</b><small>${phRng(p)}</small><span class="tl4s">${p.ev.length} เหตุการณ์</span></a>`).join("")}</div>

  ${secH("shield", "ทรัพย์สินและการอายัด")}
  <div class="hero-k sm">
    ${kpiC(M(assets), "ทรัพย์สินที่ตรวจพบ", "ตามข้อมูลชุดทำคดี", "#00264D", "asset")}
    ${kpiC(M(frz), "ยอดเงินในบัญชีที่อายัดแล้ว", "", "#1565C0", "asset")}
    ${K.cc_over ? kpiC(M(K.cc_over), "เงินชำระเกินค้างในบัตรเครดิต", "เสนออายัด", "#B3261E", "cc") : ""}
    ${kpiC(fmt0(K.cash_pairs_n), "คู่ถอนสด-ฝากที่จับคู่ได้", M(K.cash_pairs_amt), "#6A1B9A", "brief|ptn")}
  </div>`;
  /* รอบมินิมอล 6 ธ.ค. 69 (H3): ตัดกราฟวงกลมที่ซ้ำกับเส้นทางเงินหลัก — กดกล่องปลายทางในเส้นทางเงิน = รายการย่อย (แทนการกดชิ้นวงกลม) */
  const GR = [["ผู้ต้องหา", ["pan", "ath", "tre", "prp", "srk", "prc", "con", "bld"], "#B3261E"], ["ถอนเงินสด", ["cash"], "#616161"], ["ใช้ส่วนตัว / ประกัน / กองทุน", ["per", "inv"], "#263238"],
    ["ญาติ / บริษัท / คนใกล้ชิด", ["rel_pan", "rel_ath", "rel", "pco", "nom", "trip", "com", "kpk"], "#558B2F"], ["ผู้รับเหมา / ผู้ขายที่ดิน", ["ctr", "lnd"], "#00897B"], ["บุคคลที่ชุดสืบระบุตัว", ["sst"], "#795548"],
    ["ไม่ระบุผู้รับ / อื่น ๆ", ["noacc", "oth", "opr", "oco"], "#B0BEC5"], ["สาธารณประโยชน์", ["pub"], "#F9A825"]];
  const OTH = GR.flatMap((x) => x[1]).filter((k) => !["pan", "ath", "con", "tre", "bld", "cash", "per", "inv", "pub"].includes(k));
  const RK = { pan: ["pan"], ath: ["ath"], con: ["con"], tre: ["tre"], bld: ["bld"], cash: ["cash"], per: ["per", "inv"], pub: ["pub"], oth: OTH };
  // เส้นทางเงินหลัก
  const R = [...["pan", "ath", "con", "tre", "bld"].map((k) => ({ id: k, lab: entLab(k), sub: "", v: N_.g(k), col: SCOL[k] })),
    { id: "cash", lab: "ถอนเงินสด", sub: "", v: N_.g("cash"), col: "#616161" }, { id: "per", lab: "ใช้ส่วนตัว / ประกัน / กองทุน", sub: "", v: N_.g("per") + N_.g("inv"), col: "#263238" },
    { id: "pub", lab: "สาธารณประโยชน์", sub: "", v: N_.g("pub"), col: "#F9A825" }];
  const oth = K.t1_out - R.reduce((a, x) => a + x.v, 0); R.push({ id: "oth", lab: "บุคคล / ผู้รับอื่น ๆ", sub: "", v: Math.max(0, oth), col: "#B0BEC5" });
  R.forEach((x) => (x.sub = pc(x.v, K.t1_out)));
  const fl = () => miniFlow($("#hFlow"), [{ id: "t1", lab: "บัญชีรับบริจาค 3 บัญชี", sub: `${fmt0(K.donor_n)} ครั้ง`, v: K.t1_out, col: "#1565C0" }], R, R.map((x) => ({ a: "t1", b: x.id, v: x.v, n: 0 })), ["เงินบริจาค", "ไปที่"]);
  $("#hFlow")._onR = (id) => { const ks = RK[id], x = R.find((r) => r.id === id); if (!ks || !x) return; const t1g = gIdx("t1"), gs = [...new Set(ks.map(gIdx).filter((g) => g >= 0))];
    chDet($("#hFlow").closest(".card"), "hFlow", `เงินออกจากบัญชีรับบริจาค → ${x.lab}`, { gx: [t1g], cpg: gs, send: new Set([t1g]) }); };
  fl(); ONRS = fl;
  wireGo();
  const m0 = $("#main"), pv = m0.onclick;   // H4: กดช่วงในแถบ 4 ช่วง = ไปหน้าลำดับเหตุการณ์ที่ช่วงนั้น
  m0.onclick = (e) => { const a = e.target.closest("[data-goph]"); if (a) { e.preventDefault(); const i = a.dataset.goph; go("case"); setTimeout(() => { const t = $("#ph" + i); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80); return; } pv && pv(e); };
}

/* ---------- สรุปทางการ (แบบโต้ตอบ) ---------- */
const BRCH = [["sum", "บทสรุป", "star"], ["t1", "บัญชีรับบริจาค", "bank"], ["don", "ผู้บริจาค (ผู้เสียหาย)", "users"], ["sus", "ผู้ต้องหา", "scale"], ["grp", "แผนผังความเชื่อมโยง", "flow"],
  ["ev", "พฤติการณ์ตามเวลา", "clock"], ["ptn", "รูปแบบการฟอกเงิน", "route"]];   // 2 ธ.ค. 69: "บัญชีที่ควรขอ statement" ย้ายออกไปหน้า ขอ statement (pStmReq) ตามที่ผู้ใช้สั่ง   // 20 พ.ย. 69: รวม ผู้ต้องหาและข้อหา + พฤติการณ์รายผู้ต้องหา = "ผู้ต้องหา" ; บุคคลที่เกี่ยวข้อง = "แผนผังความเชื่อมโยง" (Link chart)
let BRV = "sum", BRS = "", SUSC = 0, DNV = "t";                       // DNV = บทผู้บริจาค แสดงตาราง (t) / กราฟ (c) ; B3 6 ธ.ค. 69                                   // BRS = ผู้ต้องหาที่เปิดรายละเอียด ("" = ตารางอย่างเดียว) ; SUSC = เลื่อนไปที่รายละเอียดหลังวาด
const WHY = {
  pan: { F: "เจ้าของบัญชีรับบริจาค 2 บัญชีที่ชื่อบัญชีระบุวัตถุประสงค์เพื่อองค์กรและการสร้างมูลนิธิ แต่เงินส่วนใหญ่ไม่ได้ใช้ตามที่ประกาศ", C: "ใช้เพจเผยแพร่เลขบัญชีและข้อความขอรับบริจาค ซึ่งไม่ตรงกับการใช้เงินจริง", M: "รับเงินบริจาคเข้าบัญชีส่วนตัว ชำระบัตรเครดิต ซื้อประกัน / กองทุน และโอนต่อให้ผู้ต้องหาที่ 2" },
  ath: { M: "รับเงินจากบัญชีรับบริจาค ผู้ต้องหาที่ 1 และเครือข่ายผู้รับเหมา แล้วโอนต่อ ถอนเงินสด ซื้อหน่วยลงทุน และจ่ายผู้ขายที่ดินที่มีเงินโอนกลับ" },
  tre: { F: "กรรมการและเหรัญญิก ผู้ดูแลการเงินของมูลนิธิ รับเงินบริจาคเข้าบัญชีส่วนตัว", C: "ต้องพิสูจน์บทบาทในการเผยแพร่ข้อความรับบริจาค", M: "กระจายเงินบริจาคไปยังบุคคลอื่นจำนวนมาก ใช้จ่ายส่วนตัว และถอนเงินสด" },
  con: { M: "รับเงินบริจาค (รวมเงินสดที่ถอนแล้วนำฝาก) แล้วโอนเข้าบัญชีผู้ต้องหาที่ 2 ภายในคืนเดียวกัน แบ่งหลายรายการผ่านบัญชีบริษัทหลายบัญชี" },
  bld: { M: "รับเงินค่าก่อสร้างจากบัญชีรับบริจาค และโอนเข้าบัญชีผู้ต้องหาที่ 2 (ข่าวอ้างว่าคืนเงินราว 12 ล้านบาท ยังรอ statement บัญชีหลัก)" },
  com: { F: "ดำรงตำแหน่งกรรมการ — ต้องพิสูจน์การรับรองบัญชี การอนุมัติจ่าย และการมีส่วนร่วมประกาศรับบริจาค", C: "ต้องพิสูจน์บทบาทในการเผยแพร่ข้อความ", M: "พบเงินเข้าบัญชีเพียงเล็กน้อย — ต้องพิสูจน์การรู้เห็นหรือสั่งการโอนเงิน" },
};
function pBrief() {
  if (!DB.formal) return pOver();
  if (BRV === "chg") BRV = "sus";                                       // ลิงก์เดิมของบทผู้ต้องหาและข้อหา
  if (BRV === "pend") { BRV = "sum"; return go("stmreq"); }             // บทเดิม ย้ายไปหน้า ขอ statement
  const N_ = NUMS(), { X, K, S } = N_, i = BRCH.findIndex((c) => c[0] === BRV), ch = BRCH[Math.max(0, i)];
  const nav = `<div class="br-nav only-m">${BRCH.map(([k, l]) => `<button data-ch="${k}" class="${k === BRV ? "on" : ""}">${l}</button>`).join("")}</div>`;
  const pn = `<div class="br-pn">${i > 0 ? `<button class="btn o" data-ch="${BRCH[i - 1][0]}">${IC("back", 16)} ${BRCH[i - 1][1]}</button>` : "<span></span>"}${i < BRCH.length - 1 ? `<button class="btn" data-ch="${BRCH[i + 1][0]}">${BRCH[i + 1][1]} ${IC("next", 16)}</button>` : ""}</div>`;
  const head = `<div class="br-hd"><div><span class="eyebrow">สรุปพฤติการณ์และพยานหลักฐานทางการเงิน · บทที่ ${i + 1}/${BRCH.length}</span><h1>${IC(ch[2], 24)} ${ch[1]}</h1></div>
    <div class="br-act">${ibx("play", "นำเสนอ (เต็มจอ)", 'data-act="present"')}${ibx("print", "พิมพ์", 'data-act="print"')}</div></div>`;
  $("#main").innerHTML = nav + head + `<div class="br-body">${(BRF[ch[0]] || (() => ""))(N_)}</div>` + pn;
  { const n = $(".br-nav"), o = n && n.querySelector(".on"); if (o) n.scrollLeft = o.offsetLeft - (n.clientWidth - o.offsetWidth) / 2; }   // บทที่เลือก (เหลือง) เลื่อนมาอยู่กลางแถบบนมือถือ
  (BRP[ch[0]] || (() => { }))(N_);
  wireGo(); sideSubs();                                               // ไฮไลท์บทในเมนูข้างตามบทที่เปิด (กดปุ่มบทถัดไป/ก่อนหน้า ; ผู้ใช้แจ้ง 20 พ.ย. 69)
  const m = $("#main"), prev = m.onclick;
  m.onclick = (e) => { const jx = e.target.closest("[data-jx]"); if (jx && window.invSusModal) return invSusModal(jx.dataset.jx); const p = e.target.closest("[data-sp]"); if (p) { BRS = p.dataset.sp; SUSC = BRS ? 1 : 0; render(); subPanel(); return; } prev(e); };
  const cur = $(".br-nav .on"); if (cur) cur.scrollIntoView({ inline: "center", block: "nearest" });
}
const BRF = {
  sum: ({ X, K, S, g, conToAth, pt }) => {
    const L = [
      ["warn", "เงินบริจาคส่วนใหญ่ไม่ถึงสาธารณประโยชน์ตามที่ประกาศรับบริจาค", `เงินออก ${M(K.t1_out)} จ่ายสาธารณประโยชน์ที่ระบุได้ ${M(K.pub)} (${pc(K.pub, K.t1_out)})`, "#B3261E"],
      ["users", "ผู้เสียหายเป็นประชาชนจำนวนมาก", `ระบุบัญชีผู้บริจาคได้ ${fmt0((X.donors || {}).unique || 0)} ราย ส่วนใหญ่บริจาคไม่ถึง 1,000 บาท`, "#00897B"],
      ["user", "เข้าบัญชีผู้ต้องหาที่ 1 โดยตรง", `${M(S.pan.in_t1)} แล้วชำระบัตรเครดิต ซื้อประกัน / กองทุน และโอนต่อผู้ต้องหาที่ 2`, SCOL.pan],
      ["route", "ผู้ต้องหาที่ 2 เป็นจุดรวมเงิน", `รับจากบัญชีรับบริจาค ${M(S.ath.in_t1)} · จากผู้ต้องหาที่ 1 ${M((S.ath.from_sus || {}).pan || 0)} · โอนต่อภายใน 24 ชม. ${pc(pt("ath").f24, pt("ath").amt)}`, SCOL.ath],
      ["build", "ผ่านบริษัทผู้รับเหมาแล้วกลับเข้าบัญชีผู้ต้องหาที่ 2", `เครือข่ายผู้ต้องหาที่ ${sNo("con")} โอนเข้าบัญชีผู้ต้องหาที่ 2 ${M(conToAth)} หลายครั้งภายในคืนเดียวกัน`, SCOL.con],
      ["card", "ชำระบัตรเครดิตส่วนตัวด้วยเงินบริจาค", `${M(K.cc_t1)} · เงินชำระเกินโอนคืนเข้าบัญชีส่วนตัว ${M(K.cc_refund)}`, "#E65100"],
      ["coin", "ถอนเป็นเงินสดจำนวนมาก", `จากบัญชีรับบริจาค ${M(K.cash)} · จากบัญชีผู้ต้องหา ${M(NUMS().susCash)}`, "#616161"],
      ["clock", "รูปแบบมีมาตั้งแต่ก่อนตั้งมูลนิธิ", `ก่อน 25 มิ.ย. 2565 เข้าบัญชีผู้ต้องหาที่ 1–2 แล้ว ${M(((X.t1_out.pan || [0, 0, 0])[2]) + ((X.t1_out.ath || [0, 0, 0])[2]))}`, "#00264D"],
    ];
    return `<div class="facts">${L.map(([ic, t, s, c]) => `<div class="fact" style="--c:${c}">${IC(ic, 22)}<div><b>${t}</b><p>${s}</p></div></div>`).join("")}</div>
      ${secH("pie", "เงินออกจากบัญชีรับบริจาค แยกผู้รับ")}<div class="card"><div class="chartbox tall"><canvas id="bOut"></canvas></div></div>`;
  },
  t1: ({ X }) => {
    const MO = X.monthly || {}, top = Object.entries(MO).sort((a, b) => (b[1].don || 0) - (a[1].don || 0)).slice(0, 6).sort((a, b) => a[0].localeCompare(b[0]));
    const susM = (v) => ["pan", "ath", "tre", "con", "bld", "oth_sus"].reduce((a, k) => a + (v[k] || 0), 0);
    const nx = (k) => { let y = +k.slice(0, 4), m = +k.slice(5, 7) + 1; if (m > 12) { m = 1; y++; } return `${y}-${String(m).padStart(2, "0")}`; };
    const ym = (k) => `${MTH[+k.slice(5, 7)]} ${+k.slice(0, 4) + 543}`;
    return `${secH("chart", "เงินบริจาครายเดือน กับเงินที่ออกไปยังผู้ต้องหา / เงินสด", "ล้านบาท")}<div class="card"><div class="chartbox tall"><canvas id="bMon"></canvas></div></div>
      ${secH("star", "6 เดือนที่เงินบริจาคเข้าสูงสุด", "เงินออกนับเดือนนั้น + เดือนถัดไป")}` +
      tbl(["เดือน", "เงินบริจาคเข้า", "เข้าบัญชีผู้ต้องหา", "ถอนเงินสด", "สาธารณประโยชน์"], top.map(([k, v]) => { const n = MO[nx(k)] || {}; return [ym(k), `<b>${M(v.don)}</b>`, `<b style="color:var(--red)">${M(susM(v) + susM(n))}</b>`, M((v.cash || 0) + (n.cash || 0)), M((v.pub || 0) + (n.pub || 0))]; }), [1, 2, 3, 4]) +
      `<div class="frow" style="margin-top:14px"><button class="chip" data-go="over" title="กราฟเงินเข้า – ออก รายปี อยู่หน้าสถิติบัญชีรับบริจาค (O2 รอบมินิมอล)">${IC("chart", 15)} เงินเข้า – ออก รายปี (รวม 3 บัญชี) ${IC("next", 14)}</button></div>`;
  },
  don: ({ X }) => {
    const D = X.donors; if (!D) return "<p class='muted'>ไม่มีข้อมูล</p>";
    const labs = ["ต่ำกว่า 1,000", "1,000 – 9,999", "10,000 – 99,999", "100,000 – 999,999", "1 ล้านขึ้นไป"];
    return `<div class="hero-k sm">${kpiC(fmt0(D.unique), "ผู้บริจาคที่ระบุบัญชีได้ (ราย)", `${fmt0(D.tx)} ครั้ง`, "#00897B")}${kpiC(pc(D.bands[0][2], D.unique), "บริจาคสะสมไม่ถึง 1,000 บาท", `${fmt0(D.bands[0][2])} ราย`, "#E0A800")}${kpiC(M(D.amt_real), "ยอดของผู้บริจาคกลุ่มนี้", "", "#1565C0")}</div>
      <div class="lab hasx">ผู้บริจาคแยกตามยอดสะสมต่อราย <span class="ibxs hx"><span class="seg sm">${[["t", "ตาราง", "list"], ["c", "กราฟ", "chart"]].map(([k, l, ic]) => `<button data-dnv="${k}" class="${DNV === k ? "on" : ""}" title="${l}">${IC(ic, 14)} ${l}</button>`).join("")}</span></span></div>
      ${DNV === "c" ? `<div class="grid2"><div class="card"><div class="chartbox"><canvas id="bBand"></canvas></div></div><div class="card"><div class="chartbox"><canvas id="bDy"></canvas></div></div></div>` :
      tbl(["ยอดสะสมต่อราย (บาท)", "ผู้บริจาค (ราย)", "%", "ยอดรวม"], D.bands.filter((b) => b[2] > 0).map((b) => [labs[D.bands.indexOf(b)], fmt0(b[2]), pc(b[2], D.unique), M(b[3])]), [1, 2, 3])}` +
      `<div class="note">ข้อมูลรายผู้โอนครอบคลุมเงินเข้า ${M(D.amt_all)} ; ส่วนที่เหลือเข้ามาทางช่องทางที่ statement ไม่แสดงผู้โอนรายคน จำนวนผู้บริจาคจริงจึงมากกว่านี้ — ใช้เลือกผู้บริจาคกลุ่มตัวอย่างสอบปากคำเป็นผู้เสียหาย</div>`;
  },
  sus: (N_) => `<div id="chgBox"></div>
    <div class="note">✓ = ข้อหาที่แจ้ง / มีมติ ; สถานะตามข้อมูลชุดสืบสวน (บางรายการตามข่าว ต้องตรวจทานกับสำนวน) · ฉ้อโกงประชาชน ป.อ. ม.341 ประกอบ ม.343 · นำเข้าข้อมูลเท็จ พ.ร.บ.คอมพิวเตอร์ ม.14 (1) · ฟอกเงิน พ.ร.บ.ป้องกันและปราบปรามการฟอกเงิน ม.5 ประกอบ ม.60 — เลขมาตราต้องตรวจทานกับตัวบทฉบับปัจจุบัน</div>
    ${N_.S[BRS] ? `<div id="susD" class="susd" style="--c:${SCOL[BRS] || "var(--navy)"}"><div class="susx">${ibx("less", "ปิด", 'data-sp=""')}</div>${BRF._susD(N_)}</div>` : ""}`,   // ตารางผู้ต้องหา (กดแถว) + พฤติการณ์ของคนที่เลือก
  _susD: (N_) => {
    const { X, S, cashOf, perOf, pt } = N_, k = S[BRS] ? BRS : "pan", s = S[k], q = pt(k);
    const picks = `<div class="sp">${susKeys().map((x) => `<button data-sp="${x}" class="${x === k ? "on" : ""}" style="--c:${SCOL[x]};--ci:${inkOn(SCOL[x])}"><span>${S[x].no}</span>${esc(shortName(S[x].name).split(" ")[0])}</button>`).join("")}${(window.invSusX ? invSusX() : []).map((o) => `<button data-jx="${o.no}" style="--c:#546E7A;--ci:#fff" title="${esc(invSusKind(o))} (${esc(invSusSrc(o))})"><span>${o.no}</span>${esc(o.org ? o.name.replace(/^บริษัท\s*/, "บจ.").split(" ").slice(0, 2).join(" ") : shortName(o.name).split(" ")[0])}</button>`).join("")}</div>`;
    const ph = photoOf(s.name), com = ["prp", "srk", "prc"].includes(k), why = WHY[com ? "com" : k] || {};
    const fromSus = Object.values(s.from_sus || {}).reduce((a, v) => a + v, 0), toSus = Object.values(s.to_sus || {}).reduce((a, v) => a + v, 0);
    const yrs = Object.keys(s.yr || {}).filter((y) => Object.values(s.yr[y]).some((v) => v >= 1000));
    return picks + `<div class="prof glass" style="--c:${SCOL[k]}">${ph ? thumbEl(ph, "av lg") : `<span class="av lg ph">${IC("user", 40)}</span>`}<div><span class="eyebrow">ผู้ต้องหาที่ ${s.no}</span><h2>${esc(s.name)}</h2><p>${esc(s.role)}</p><div class="chips">${chChips(s.charges)}</div></div></div>
      <div class="hero-k sm">${kpiC(M(s.in_t1 + (k === "con" ? 0 : 0)), "รับจากบัญชีรับบริจาค", `${fmt0(s.in_t1_n)} ครั้ง`, "#1565C0")}${kpiC(M(fromSus), "รับจากผู้ต้องหาอื่น", "", SCOL.ath)}${kpiC(M(toSus), "โอนให้ผู้ต้องหาอื่น", "", "#B3261E")}
        ${kpiC(M(cashOf(k)), "ถอนเงินสด", "บัญชีที่มี statement", "#616161")}${kpiC(M(perOf(k)), "ใช้ส่วนตัว / ทรัพย์สิน", "", "#263238")}${q.amt >= 1e6 ? kpiC(pc(q.f24, q.amt), "โอนต่อภายใน 24 ชม.", `ของ ${M(q.amt)}`, "#E65100") : ""}</div>
      ${secH("scale", "ทำไมจึงแจ้งข้อหา")}<div class="why">${["F", "C", "M"].filter((x) => s.charges.includes(x)).map((x) => `<div class="w" style="--c:${CHC[x][1]}"><b>${CHC[x][0]}</b><p>${why[x] || "—"}</p></div>`).join("")}</div>
      ${yrs.length ? `${secH("chart", "ความเคลื่อนไหวรายปี", "ล้านบาท")}<div class="card"><div class="chartbox"><canvas id="bSy"></canvas></div></div>` : ""}
      ${Object.keys(s.cats || {}).length ? `${secH("route", "เงินออกจากบัญชีไปที่ใด", "เฉพาะบัญชีที่มี statement")}<div class="card"><div class="chartbox"><canvas id="bSc"></canvas></div></div>` : ""}
      ${secH("bank", "บัญชีของผู้ต้องหา")}` + tbl(["บัญชี", "statement", "เงินเข้าจากคู่โอนที่ทราบ"], s.accounts.map((a) => [`${esc(a.name || "")}<br><small class="muted">${esc(a.bank)} ${esc(fa(a.acc))}</small>`, a.stm ? "มี" : `<span style="color:var(--red)">ยังไม่มี</span>`, M(a.in)]), [2]) +
      (s.from_t1.length ? secH("coin", "เงินจากบัญชีรับบริจาค") + tbl(["จาก", "เข้าบัญชี", "ยอด", "ครั้ง", "ช่วงวันที่"], s.from_t1.map((x) => [esc(fa(x.src)), esc(fa(x.dst)), `<b>${M(x.amt)}</b>`, fmt0(x.n), `${dTh(x.first)} – ${dTh(x.last)}`]), [2, 3]) : "") +
      ((s.spend_top || []).filter((x) => x.amt >= 50000).length ? secH("card", "ผู้รับเงินประเภทใช้จ่ายส่วนตัว / ทรัพย์สิน") + tbl(["ผู้รับ", "ประเภท", "ยอด", "ครั้ง"], s.spend_top.filter((x) => x.amt >= 50000).map((x) => [labAcc(x.acc), esc(x.type), `<b>${M(x.amt)}</b>`, fmt0(x.n)]), [2, 3]) : "") +
      ((s.cash_top || []).length ? secH("coin", "ถอนเงินสดรายใหญ่") + tbl(["วันเวลา", "บัญชี", "ยอด"], s.cash_top.map((x) => [dtt(x.t), labAcc(x.acc), `<b>${M(x.amt)}</b>`]), [2]) : "") +
      ((q.ex || []).length ? secH("clock", "รับเงินแล้วโอนต่อในเวลาใกล้กัน", "ตัวอย่างก้อนใหญ่") + tbl(["เงินเข้า", "จาก", "ยอด", "รายการออกแรก (ห่าง)", "ปลายทางหลัก"], q.ex.map((x) => [dtt(x.t), labAcc(x.src), `<b>${M(x.amt)}</b>`, `${dtt(x.t_out)}<br><small class="muted">${x.min < 60 ? x.min + " นาที" : (x.min / 60).toFixed(1) + " ชม."}</small>`, labAcc(x.to)]), [2]) : "") +
      ((s.multi || []).length ? secH("list", "โอนหลายครั้งในวันเดียวให้ผู้รับรายเดียวกัน") + tbl(["วันที่", "จาก", "ไปยัง", "รวม", "ครั้ง"], s.multi.map((x) => [dTh(x.day), labAcc(x.src), labAcc(x.dst), `<b>${M(x.amt)}</b>`, x.n]), [3, 4]) : "");
  },
  ev: ({ X }) => (X.events || []).filter((e) => e.rows.length).map((e) => { const [t, d] = e.title.split(": ");
    const toAth = e.rows.filter((r) => r.dst_ent === "ath").reduce((a, r) => a + r.amt, 0), fromT1 = e.rows.filter((r) => r.src_ent === "t1").reduce((a, r) => a + r.amt, 0);
    return `<div class="evc">${secH("clock", t, d)}<p class="evsum">ออกจากบัญชีรับบริจาค <b>${M(fromT1)}</b> · เข้าบัญชีผู้ต้องหาที่ 2 <b style="color:${SCOL.ath}">${M(toAth)}</b> · ${fmt0(e.rows.length)} รายการ ≥ 500,000</p>` +
      tbl(["วันเวลา", "จาก", "ไปยัง", "ยอด"], e.rows.map((r) => [dtt(r.t), labAcc(r.src), labAcc(r.dst), `<b style="${r.dst_ent === "ath" ? "color:var(--red)" : ""}">${M(r.amt)}</b>`]), [3]) + `</div>`; }).join("") +
    (X.lnd_back.length ? secH("home", "ผู้ขายที่ดินโอนเงินกลับเข้าบัญชีผู้ต้องหา") + tbl(["จาก", "เข้า", "ยอด", "ครั้ง", "ช่วงวันที่"], X.lnd_back.map((x) => [labAcc(x.src), labAcc(x.dst), `<b>${M(x.amt)}</b>`, x.n, `${dTh(x.first)} – ${dTh(x.last)}`]), [2, 3]) : ""),
  ptn: (N_) => { const { X, K, S, gt, pt, g, conToAth, susCash } = N_;
    const perOut = ["pan", "ath", "tre"].reduce((a, k) => a + N_.perOf(k), 0);
    const R = [
      ["user", "โอนเงินบริจาคเข้าบัญชีส่วนตัวผู้ต้องหาโดยตรง", M(K.sus_all), sNos("pan", "ath", "tre", "con", "bld")],
      ["build", "ผ่านบัญชีบริษัทผู้รับเหมาแล้วโอนกลับเข้าบัญชีผู้ต้องหาที่ 2 ภายในวันเดียวกัน", `${M(conToAth)} + ${M((S.bld.to_sus || {}).ath || 0)}`, sNos("ath", "con", "bld")],
      ["users", "ผู้รับเหมา / ช่าง / ผู้ทำบัญชี โอนกลับเข้าบัญชีผู้ต้องหาที่ 1–2 / บัญชีรับบริจาค", M((gt("ctr", ["back"]) + gt("kpk", ["back"]))), sNos("ath")],
      ["coin", "ถอนเงินสดแล้วนำฝากเข้าบัญชีอื่นในเวลาใกล้กัน", `${fmt0(K.cash_pairs_n)} คู่ · ${M(K.cash_pairs_amt)}`, sNos("pan", "ath", "con")],
      ["home", "จ่ายค่าที่ดินแล้วมีเงินโอนกลับ", `จ่าย ${M(gt("lnd", ["t1", "pan", "ath"]))} · กลับ ${M(gt("lnd", ["back"]))}`, sNos("pan", "ath")],
      ["shield", "เปลี่ยนสภาพเป็นทรัพย์สิน (ประกัน กองทุน สลาก ทอง รถ ค่าบ้าน)", M(K.per_inv + perOut), sNos("pan", "ath", "tre")],
      ["card", "ชำระบัตรเครดิตส่วนตัวด้วยเงินบริจาค", `${M(K.cc_t1)} · คืน ${M(K.cc_refund)}`, sNos("pan")],
      ["users", "ส่งผ่านบัญชีญาติ / บุคคลใกล้ชิด / แม่ครัวมูลนิธิ", `รับ ${M(["rel_pan", "rel_ath", "nom"].reduce((a, x) => a + gt(x, ["t1", "pan", "ath"]), 0))} · กลับ ${M(["rel_pan", "rel_ath", "nom"].reduce((a, x) => a + gt(x, ["back"]), 0))}`, sNos("pan", "ath")],
      ["clock", "รับเงินแล้วโอนต่อภายใน 24 ชั่วโมง (บัญชีพักเงินผ่าน)", `${pc(pt("ath").f24, pt("ath").amt)} (ผู้ต้องหาที่ 2) · ${pc(pt("con").f24, pt("con").amt)} (ผู้ต้องหาที่ ${sNo("con")})`, sNos("ath", "con")],
      ["coin", "ถอนเป็นเงินสดจำนวนมาก", `${M(K.cash)} + ${M(susCash)}`, sNos("pan", "ath", "tre", "con")]];
    return `<div class="ptn">${R.map(([ic, t, v, w], i) => `<div class="pt"><span class="pt-n">${i + 1}</span>${IC(ic, 22)}<div><b>${t}</b><span class="pt-v">${v}</span><small>ผู้ต้องหาที่ ${w}</small></div></div>`).join("")}</div>
      <div class="note">ยอดแต่ละรูปแบบซ้อนกันได้ (เงินก้อนเดียวผ่านหลายรูปแบบ) ไม่ควรนำมารวมกัน ; รูปแบบที่ 4 และ 9 วิเคราะห์จากยอดและเวลา ต้องยืนยันด้วยเอกสารธนาคาร</div>`; },
  grp: () => {                                                             // แผนผังความเชื่อมโยงแบบคอลัมน์ ซ้าย → ขวา + โฟกัสทีละโหนด (ผู้ใช้สั่ง 20 พ.ย. 69 "งงมาก เส้นทับกันไปมา ออกแบบให้ดูง่ายกว่านี้")
    const D = lkData(LKM), gk = lkGroups(D), oS = (o) => D.sum(o, (k) => k !== "t1" && k !== "pan" && k !== "ath");
    return `<div class="lkbar"><div class="seg">${[["out", "เงินออก"], ["back", "โอนกลับ"], ["both", "ทั้งสองทาง"]].map(([k, l]) => `<button data-lkv="${k}" class="${LKV === k ? "on" : ""}">${l}</button>`).join("")}</div>
        <select class="pill fsel" data-lkt="1" title="แสดงเส้นตั้งแต่ยอด">${LK_T.map(([v, l]) => `<option value="${v}"${LKT === v ? " selected" : ""}>เส้น ${l}</option>`).join("")}</select>
        <select class="pill fsel" data-lkm2="1" title="วิธีนับเงินสด">${[["all", "รวมคู่ถอน-ฝากเงินสด"], ["raw", "ยอดโอนตรง"]].map(([k, l]) => `<option value="${k}"${LKM === k ? " selected" : ""}>${l}</option>`).join("")}</select>
        ${infoI("อ่านจากซ้ายไปขวา: บัญชีรับบริจาค → ผู้ต้องหา → กลุ่มที่เกี่ยวข้อง · เส้นหนาตามยอด สีตามผู้โอน · เส้นประแดง = โอนกลับเข้าผู้ต้องหา / บัญชีรับบริจาค (เลือก โอนกลับ / ทั้งสองทาง) · เส้นโค้งข้างขวาของคอลัมน์ผู้ต้องหา = ผู้ต้องหาโอนให้กันเอง · กดกล่อง = ไฮไลต์เฉพาะเส้นของกล่องนั้นพร้อมยอด + ตารางเส้นเงินใต้ชาร์ต · กดเส้น / แถวในตาราง / ปุ่มเส้นทาง = เปิดหน้าวิเคราะห์เส้นเงินของคู่นั้น (มีปุ่มกลับมาหน้านี้) · กดพื้นว่าง = ยกเลิกไฮไลต์ · ยอดในกล่องเป็นยอดเต็ม เส้นที่ต่ำกว่าเกณฑ์ไม่วาดแต่อยู่ในตาราง · ญาติแยกฝ่ายเปิดหน้าวิเคราะห์เป็นกลุ่มญาติทั้งหมด · คู่บัญชีที่เห็น 2 ฝั่งใช้ยอดฝั่งที่มากกว่า · รวมคู่ถอน-ฝากเงินสด = นับเงินสดที่ถอนแล้วนำฝากเข้าบัญชีอื่น (จับคู่จากยอดและเวลา ต้องยืนยันด้วยเอกสารธนาคาร) · เป็นข้อเท็จจริงทางการเงินเพื่อประกอบการสอบปากคำ ไม่ใช่การสรุปความรับผิด")}<span id="lkFb" class="lkfb"></span></div>
      <div class="card flowcard lkc"><div id="lkBox" class="flowbox"></div>
        <div class="lkleg"><span><i class="ln"></i>เงินออก (สีตามผู้โอน)</span><span><i class="dash"></i>โอนกลับ</span>${["F", "C", "M"].map((q) => `<span><i style="background:${CHC[q][1]}"></i>${CHC[q][0]}</span>`).join("")}</div></div>
      <div id="lkFoc"></div>
      <div class="lab">ยอดเงินรายกลุ่ม</div>
      <div class="tblwrap"><table class="grpt"><tr><th>กลุ่ม</th><th class="n">บัญชี (มี STM)</th><th class="n">จากบัญชีรับบริจาค</th><th class="n">จากผู้ต้องหาที่ 1</th><th class="n">จากผู้ต้องหาที่ 2</th><th class="n">จากผู้ต้องหาอื่น</th><th class="n">โอนกลับ</th><th data-nos="1"></th></tr>
      ${gk.map((g) => { const t = D.agg(g), c = grpCol(g); return `<tr class="click${BRG === g ? " on" : ""}" data-grp="${g}" style="--c:${c}"><td>${gTag(c, GRPT[g])}</td><td class="n">${t.n} (${t.stm})</td><td class="n"><span class="amt-in">${M(t.in.t1 || 0)}</span></td><td class="n">${M(t.in.pan || 0)}</td><td class="n">${M(t.in.ath || 0)}</td><td class="n">${M(oS(t.in))}</td><td class="n"><b class="amt-out">${M(t.tout)}</b></td><td class="gchev">${IC("next", 16)}</td></tr>`; }).join("")}</table></div>
      <div id="grpD"></div>`;
  },
  pend: ({ X }) => {                                                       // สีตามกลุ่ม + สถานะขอ (แท็บคุมบัญชี) + ปุ่มเพิ่มเข้าชีต (ผู้ใช้สั่ง 20 พ.ย. 69)
    const AR2 = new Map(accRows().rows.map((r) => [r.k, r])), AD = LS.get("cib_teamadd") || {}, gc = (e) => ENTC[e] || "#90A4AE";
    const rows = X.pending.map((x, i) => { const m = String(x.acc).match(/^(\S+) (\S+) (.+)$/) || [0, "", x.acc, ""], bank = m[1], acc = m[2], name = m[3], k = dg(acc), r = AR2.get(k), sh = r && r.sheet, mask = /x/i.test(acc), c = gc(x.ent);
      const st = r && r.ai >= 0 ? `<span class="badge g">${IC("check", 12)} มี statement</span>` : r && /ได้แล้ว/.test(r.st) ? `<span class="badge g">ได้แล้ว รอนำเข้า</span>`
        : sh && sh.data ? `${stBadge(sh.data)}${sh.ref ? `<br><small class="muted">${esc(sh.ref)}</small>` : ""}` : sh ? `<span class="badge">อยู่ในชีต · ยังไม่ขอ</span>`
        : AD[k] ? `<span class="badge y">${AD[k].m === "copy" ? "คัดลอกไปวางในชีตแล้ว" : "เพิ่มในชีตแล้ว"}</span>`
        : mask ? `<span class="badge" title="statement แสดงเลขบัญชีไม่ครบ ต้องหาเลขเต็มก่อน">เลขไม่ครบ</span>`
        : `<span class="tadw"><span class="badge r">ยังไม่ขอ</span><button class="ibx sm tadd" type="button" data-tadd="${i}" title="เพิ่มบัญชีนี้ในแท็บคุมบัญชี (Google Sheet)" aria-label="เพิ่มในแท็บคุมบัญชี">${IC("plus", 15)}</button></span>`;
      return [`<span class="gnum" style="--c:${c};--ci:${inkOn(c)}">${i + 1}</span>`, `<span class="gacc" style="--c:${c}">${labAcc(x.acc)}<span class="pst only-m">${st}</span></span>`, st,
        gTag(c, X.suspects[x.ent] ? `ผู้ต้องหาที่ ${X.suspects[x.ent].no}` : (X.ent[x.ent] || x.ent)), M(x.t1), M(x.sus), `<b>${M(x.t1 + x.sus)}</b>`, dTh(x.last)]; });
    const nNo = X.pending.filter((x) => { const k = dg(String(x.acc).split(" ")[1] || ""), r = AR2.get(k); return !(r && (r.ai >= 0 || r.sheet)) && !AD[k]; }).length;
    return `<p class="muted">บัญชีที่ยังไม่มี statement ซึ่งรับเงินจากบัญชีรับบริจาคหรือบัญชีผู้ต้องหาตั้งแต่ 500,000 บาท · ยังไม่อยู่ในแท็บคุมบัญชี ${nNo} บัญชี ${infoI("สถานะขออ่านจากแท็บคุมบัญชีของชีตชุดทำคดี (อัปเดตเมื่อสร้างข้อมูลเว็บใหม่) · ปุ่ม + = เพิ่มบัญชีในแท็บคุมบัญชี: ถ้าตั้งค่าเชื่อม Apps Script แล้ว (ตั้งค่า › ฐานข้อมูล Sheet) จะเพิ่มแถวให้ทันที ถ้ายังไม่ตั้ง จะคัดลอก เลขบัญชี / ชื่อ / ธนาคาร แล้วเปิดแท็บคุมบัญชีให้วางที่คอลัมน์เลขบัญชีของแถวว่างถัดไป")}</p>` +
      tbl(["ที่", "บัญชี", "สถานะขอ", "กลุ่ม", "จากบัญชีรับบริจาค", "จากบัญชีผู้ต้องหา", "รวม", "ล่าสุด"], rows, [4, 5, 6]);
  },
};
const BRP = {
  grp: () => { const box = $(".br-body"); if (!box) return; drawLink(); drawGrp(); ONRS = () => TAB === "brief" && BRV === "grp" && drawLink();
    box.addEventListener("change", (e) => { const t = e.target.closest("[data-lkt]"); if (t) { LKT = +t.value; return drawLink(); } const m = e.target.closest("[data-lkm2]"); if (m) { LKM = m.value; render(); } });
    box.addEventListener("click", (e) => {
      const v = e.target.closest("[data-lkv]"); if (v) { e.stopPropagation(); LKV = v.dataset.lkv; $$("[data-lkv]", box).forEach((b) => b.classList.toggle("on", b === v)); return drawLink(); }
      const go_ = e.target.closest("[data-lkgo]"); if (go_) { e.stopPropagation(); return lkGo(go_.dataset.lkgo, go_.dataset.lkgo2 || ""); }
      const fx = e.target.closest("[data-lkf]"); if (fx) { e.stopPropagation(); LKF = ""; return drawLink(); }
      const su = e.target.closest("[data-lksus]"); if (su) { e.stopPropagation(); BRV = "sus"; BRS = su.dataset.lksus; SUSC = 1; return render(); }
      if (e.target.closest("[data-lkt1]")) { e.stopPropagation(); BRV = "t1"; render(); return scrollTo(0, 0); }
      const gg = e.target.closest("[data-lkgrp]"); if (gg) { e.stopPropagation(); BRG = gg.dataset.lkgrp; $$("tr[data-grp]", box).forEach((r) => r.classList.toggle("on", r.dataset.grp === BRG)); return drawGrp(true); }
      const tr = e.target.closest("tr[data-grp]"); if (tr) { e.stopPropagation(); BRG = BRG === tr.dataset.grp ? "" : tr.dataset.grp; $$("tr[data-grp]", box).forEach((r) => r.classList.toggle("on", r.dataset.grp === BRG)); return drawGrp(true); }
      if (e.target.closest("[data-grpx]")) { BRG = ""; $$("tr[data-grp]", box).forEach((r) => r.classList.remove("on")); drawGrp(); } }); },
  pend: ({ X }) => { const el = $(".br-body"); if (!el) return; el.addEventListener("click", (e) => { const b = e.target.closest(".tadd"); if (!b) return; e.stopPropagation();
    const x = X.pending[+b.dataset.tadd], m = String(x.acc).match(/^(\S+) (\S+) (.+)$/); if (m) teamAdd({ bank: m[1], acc: m[2], name: m[3] }); }); },
  sum: ({ X, K }) => { const L = Object.entries(X.t1_out).filter(([, v]) => v[0] > 0).sort((a, b) => b[1][0] - a[1][0]).slice(0, 16);
    CH.bOut = new Chart($("#bOut"), { type: "bar", data: { labels: L.map(([k]) => entLab(k)), datasets: [{ data: L.map(([, v]) => v[0] / 1e6), backgroundColor: L.map(([k]) => ENTC[k] || "#90A4AE") }] },
      options: { indexAxis: "y", maintainAspectRatio: false, onClick: (ev, els) => { if (!els.length) return; const k = L[els[0].index][0], g = gIdx(k), t1g = gIdx("t1"); if (g < 0) return toast("กลุ่มนี้ยังเปิดรายการย่อยไม่ได้");
        chDet($("#bOut").closest(".card"), "bOut", `บัญชีรับบริจาค → ${entLab(k)}`, { gx: [t1g], cpg: [g], send: new Set([t1g]) }); }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${M(c.raw * 1e6)} (${pc(c.raw * 1e6, K.t1_out)})` } } } } }); },
  t1: ({ X }) => { const MO = X.monthly || {}, ks = Object.keys(MO).filter((k) => k >= "2019-01").sort();
    const P = [["don", "เงินบริจาคเข้า", "#E0A800", "line"], ["pan", "ผู้ต้องหาที่ 1", SCOL.pan], ["ath", "ผู้ต้องหาที่ 2", SCOL.ath], ["con", `ผู้ต้องหาที่ ${sNo("con")}`, SCOL.con], ["tre", `ผู้ต้องหาที่ ${sNo("tre")}`, SCOL.tre], ["bld", `ผู้ต้องหาที่ ${sNo("bld")}`, SCOL.bld], ["cash", "ถอนเงินสด", "#616161"], ["pub", "สาธารณประโยชน์", "#F9A825"]];
    CH.bMon = new Chart($("#bMon"), { data: { labels: ks.map((k) => `${MTH[+k.slice(5, 7)]} ${(+k.slice(0, 4) + 543) % 100}`), datasets: P.map(([k, l, c, t]) => ({ type: t || "bar", label: l, data: ks.map((m) => (MO[m][k] || 0) / 1e6), backgroundColor: c, borderColor: c, stack: t ? undefined : "o", pointRadius: 0, borderWidth: t ? 2 : 0, order: t ? 0 : 1 })) },
      options: { maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, onClick: (ev, els) => { if (!els.length) return; const p = CH.bMon.getElementsAtEventForMode(ev, "nearest", { intersect: true }, true)[0], m = ks[els[0].index], [a, b] = monRange(m), t1g = gIdx("t1"), ml = `${MTH[+m.slice(5, 7)]} ${+m.slice(0, 4) + 543}`, an = $("#bMon").closest(".card");
          const pk = p ? P[p.datasetIndex] : null; if (pk && pk[0] === "don") return chDet(an, "bMon", `เงินบริจาคเข้า · ${ml}`, { from: a, to: b, accs: t1Accs(), kinds: [4] });
          const g = pk ? gIdx(pk[0]) : -1; chDet(an, "bMon", `เงินออกจากบัญชีรับบริจาค · ${ml}${g >= 0 ? " → " + pk[1] : ""}`, { from: a, to: b, gx: [t1g], cpg: g >= 0 ? [g] : [], send: new Set([t1g]) }); },
        scales: { x: { stacked: true, ticks: { maxTicksLimit: 14 } }, y: { stacked: true, title: { display: true, text: "ล้านบาท" } } }, plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${M(c.raw * 1e6)}` } } } } });
    const yl = (DB.over.yearly || []).filter((r) => r[0]);   // ตัดแถวผลรวมช่วงเวลา (ทุกช่วง / ก่อน / หลังตั้งมูลนิธิ) ออกจากกราฟรายปี
    if ($("#bYear")) CH.bYear = new Chart($("#bYear"), { type: "bar", data: { labels: yl.map((r) => r[0] + (r[1] ? (r[1].includes("ก่อน") ? " ก่อน" : " หลัง") : "")), datasets: [{ label: "เงินเข้า", data: yl.map((r) => r[2] / 1e6), backgroundColor: "#FFD403" }, { label: "เงินออก", data: yl.map((r) => r[4] / 1e6), backgroundColor: "#00264D" }] },
      options: { maintainAspectRatio: false, onClick: (ev, els) => { if (!els.length) return; const r = yl[els[0].index], [a, b] = yrRange(yrKey(r)), t1g = gIdx("t1"), an = $("#bYear").closest(".card"), lb = yrLab(r);
        if (els[0].datasetIndex === 0) chDet(an, "bYear", `เงินเข้าบัญชีรับบริจาค · ${lb}`, { from: a, to: b, accs: t1Accs(), kinds: [0, 1, 4] }); else chDet(an, "bYear", `เงินออกจากบัญชีรับบริจาค · ${lb}`, { from: a, to: b, gx: [t1g], send: new Set([t1g]) }); } } }); },
  don: ({ X }) => { const D = X.donors; if (!D) return; const bx = $(".br-body"); if (bx) bx.addEventListener("click", (e) => { const v = e.target.closest("[data-dnv]"); if (v) { e.stopPropagation(); DNV = v.dataset.dnv; render(); } });
    if (!$("#bBand")) return; const B = D.bands.filter((b) => b[2] > 0), labs = ["< 1,000", "1,000–9,999", "10,000–99,999", "100,000–999,999", "≥ 1 ล้าน"];
    CH.bBand = new Chart($("#bBand"), { type: "bar", data: { labels: B.map((b) => labs[D.bands.indexOf(b)]), datasets: [{ label: "ผู้บริจาค (ราย)", data: B.map((b) => b[2]), backgroundColor: "#E0A800" }] }, options: { maintainAspectRatio: false, onClick: (ev, els) => { if (!els.length) return; const bi = D.bands.indexOf(B[els[0].index]), R = [[0, 1e3], [1e3, 1e4], [1e4, 1e5], [1e5, 1e6], [1e6, Infinity]][bi];
      dnDet($("#bBand").closest(".card"), "bBand", `ผู้บริจาคยอดสะสม ${labs[bi]} บาท`, { lo: R[0], hi: R[1] }); }, plugins: { legend: { display: false }, title: { display: true, text: "จำนวนผู้บริจาค แยกตามยอดสะสมต่อราย" } } } });
    const Y = Object.entries(D.yr).filter(([, v]) => v[0] > 0);
    CH.bDy = new Chart($("#bDy"), { type: "bar", data: { labels: Y.map(([y]) => +y + 543), datasets: [{ label: "ผู้บริจาค (ราย)", data: Y.map(([, v]) => v[0]), backgroundColor: "#00897B" }] }, options: { maintainAspectRatio: false, onClick: (ev, els) => { if (!els.length) return; const y = +Y[els[0].index][0]; dnDet($("#bDy").closest(".card"), "bDy", `ผู้บริจาคปี ${y + 543}`, { year: y }); },
      plugins: { legend: { display: false }, title: { display: true, text: "จำนวนผู้บริจาครายปี" } } } }); },
  sus: ({ S }) => { const cb = $("#chgBox"); if (cb) pCharges(cb); if (!S[BRS]) { SUSC = 0; return; }
    if (SUSC) { SUSC = 0; setTimeout(() => { const d = $("#susD"); if (d) d.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60); }
    const k = BRS, s = S[k];
    const yrs = Object.keys(s.yr || {}).filter((y) => Object.values(s.yr[y]).some((v) => v >= 1000));
    if ($("#bSy")) { const P = [["in_t1", "รับจากบัญชีรับบริจาค", "#1565C0"], ["in_sus", "รับจากผู้ต้องหาอื่น", "#7CB342"], ["out_sus", "โอนให้ผู้ต้องหาอื่น", "#B3261E"], ["out_cash", "ถอนเงินสด", "#616161"], ["out_per", "ใช้ส่วนตัว / ทรัพย์สิน", "#263238"]];
      CH.bSy = new Chart($("#bSy"), { type: "bar", data: { labels: yrs.map((y) => +y + 543), datasets: P.map(([f, l, c]) => ({ label: l, data: yrs.map((y) => (s.yr[y][f] || 0) / 1e6), backgroundColor: c })) }, options: { maintainAspectRatio: false, onClick: (ev, els) => { const p = CH.bSy.getElementsAtEventForMode(ev, "nearest", { intersect: true }, true)[0] || els[0]; if (!p) return;
        const gk = gIdx(k); if (gk < 0) return toast("ผู้ต้องหารายนี้ยังไม่มีกลุ่มบัญชีในระบบ"); const y = +yrs[p.index], [a, b] = yrAD(y), [f0, l0] = P[p.datasetIndex], oth = susKeys().map(gIdx).filter((g) => g >= 0 && g !== gk);
        const F0 = { in_t1: { cpg: [gIdx("t1")], recv: new Set([gk]) }, in_sus: { cpg: oth, recv: new Set([gk]) }, out_sus: { cpg: oth, send: new Set([gk]) }, out_cash: { cpg: [gIdx("cash")], send: new Set([gk]) }, out_per: { cpg: [gIdx("per"), gIdx("inv")], send: new Set([gk]) } }[f0];
        chDet($("#bSy").closest(".card"), "bSy", `${eLab(k)} · ปี ${y + 543} · ${l0}`, Object.assign({ from: a, to: b, gx: [gk] }, F0)); }, plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${M(c.raw * 1e6)}` } } } } }); }
    if ($("#bSc")) { const L = Object.entries(s.cats).filter(([e, v]) => v[0] >= 1000 && e !== k).slice(0, 12);
      CH.bSc = new Chart($("#bSc"), { type: "bar", data: { labels: L.map(([e]) => entLab(e)), datasets: [{ data: L.map(([, v]) => v[0] / 1e6), backgroundColor: L.map(([e]) => ENTC[e] || "#90A4AE") }] }, options: { indexAxis: "y", maintainAspectRatio: false, onClick: (ev, els) => { if (!els.length) return; const e = L[els[0].index][0], gk = gIdx(k), g = gIdx(e); if (gk < 0 || g < 0) return toast("ยังเปิดรายการย่อยของคู่นี้ไม่ได้");
        chDet($("#bSc").closest(".card"), "bSc", `${eLab(k)} → ${entLab(e)}`, { gx: [gk], cpg: [g], send: new Set([gk]) }); }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${M(c.raw * 1e6)}` } } } } }); } },
};

/* ---------- ข้อเสนอแนะ ---------- */
/* ข้อเสนอแนะ รุ่น 19 พ.ย. 69 (ผู้ใช้สั่ง "แสดงเป็นรายการมีตัวกรองเหมือนหน้าอื่น ๆ"): การ์ดสถานะ (กดกรอง) + ตารางรายการกลาง XT */
const RCST = { "เสนอ": smc("yel", "#E0A800"), "กำลังดำเนินการ": "#1565C0", "เสร็จแล้ว": smc("grn", "#1B7A4A") };
function pRecs() {
  const L = (C.recs || []), sts = Object.keys(RCST), cnt = (s) => L.filter((r) => (r.status || "เสนอ") === s).length, m = $("#main");
  m.innerHTML = `<div class="br-hd"><div><span class="eyebrow">สำหรับเสนอคณะทำงาน / ผู้บังคับบัญชา</span><h1>${IC("bulb", 24)} ข้อเสนอแนะการดำเนินการ</h1></div>
    <div class="br-act">${addBtn("recs")}${ibx("copy", "คัดลอกเป็นข้อความ", 'data-act="copyrecs"')}${ibx("print", "พิมพ์", 'data-act="print"')}</div></div>
  <div id="rcX"></div>`;
  const XS = xtS("recs");
  const X = xtMount($("#rcX"), { id: "recs", title: "รายการข้อเสนอแนะ", ph: "ค้นหาข้อเสนอ / รายละเอียด / ผู้รับผิดชอบ", rows: L, xl: "ข้อเสนอแนะ (ตามตัวกรอง)",
    search: (r) => `${r.title} ${r.detail} ${r.extra1} ${r.extra2}`,
    cols: [["#", () => 0, "n"], ["หมวด", (r) => r.extra2 || "อื่น ๆ", "t"], ["ข้อเสนอ", (r) => `${r.title} ${r.detail || ""}`, "t", (r) => `<b>${esc(r.title)}</b>${r.detail ? `<br><small class="muted">${esc(r.detail)}</small>` : ""}`],
      ["ผู้รับผิดชอบ / หน่วย", (r) => r.extra1 || "", "t"], ["สถานะ", (r) => r.status || "เสนอ", "t", (r) => `<span class="badge" style="background:${RCST[r.status || "เสนอ"] || "#999"};color:#fff">${esc(r.status || "เสนอ")}</span>`],
      ["", () => "", "x", (r) => acts2("recs", r.id)]],
    facets: [["cat", "ทุกหมวด", (r) => r.extra2 || "อื่น ๆ"], ["st", "ทุกสถานะ", (r) => r.status || "เสนอ", sts.map((s) => [s, s, RCST[s]]), true], ["own", "ทุกผู้รับผิดชอบ", (r) => r.extra1 || "(ไม่ระบุ)"]],
    barX: `<span class="xtch">${sts.filter(cnt).map((s) => `<button class="chip gchip" data-rst="${s}" style="--c:${RCST[s]}"><span class="dot" style="background:${RCST[s]}"></span>${s} <b>${cnt(s)}</b></button>`).join("")}</span>`,
    onUpdate: () => $$("[data-rst]", m).forEach((b) => b.classList.toggle("on", !!(XS.f.st && XS.f.st.has(b.dataset.rst)))),
    note: "แก้ไข / เพิ่มข้อเสนอได้ในโหมดแก้ไข (ตั้งค่า → โหมดแก้ไขเนื้อหา) ; บันทึกในเครื่องนี้ หรือ Google Sheet ถ้าตั้งค่าไว้" });
  wireGo();
  const prev = m.onclick;
  m.onclick = (e) => { const s = e.target.closest("[data-rst]"); if (s) { xtSet("recs", "st", s.dataset.rst); return X.upd(); } if (prev) prev(e); };
}
function copyRecs() {
  const L = C.recs || [], cats = [...new Set(L.map((r) => r.extra2 || "อื่น ๆ"))];
  let n = 0; const t = "ข้อเสนอแนะการดำเนินการ\n" + cats.map((c) => `\n${c}\n` + L.filter((r) => (r.extra2 || "อื่น ๆ") === c).map((r) => `${++n}. ${r.title}${r.detail ? " — " + r.detail : ""} [${r.status || "เสนอ"}]`).join("\n")).join("\n");
  navigator.clipboard.writeText(t).then(() => toast("คัดลอกแล้ว"), () => toast("คัดลอกไม่สำเร็จ"));
}

/* ---------- โหมดนำเสนอ: สไลด์ = บทของสรุปทางการ (ปุ่มลูกศร / ปัดจอ / ปุ่มบนจอ) ---------- */
function presentOn() {
  document.body.classList.add("present");
  if (TAB !== "brief") { BRV = "sum"; go("brief"); }
  try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); } catch (e) { }
  let bar = $("#pbar"); if (!bar) { bar = document.createElement("div"); bar.id = "pbar"; document.body.appendChild(bar); }
  bar.innerHTML = `<button data-p="-1">${IC("back", 22)}</button><span id="pcnt"></span><button data-p="1">${IC("next", 22)}</button><button data-p="x">${IC("x", 20)}</button>`;
  bar.onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b) return; if (b.dataset.p === "x") presentOff(); else presentStep(+b.dataset.p); };
  let x0 = null; document.body.ontouchstart = (e) => (x0 = e.touches[0].clientX); document.body.ontouchend = (e) => { if (x0 == null || !document.body.classList.contains("present")) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 70) presentStep(dx < 0 ? 1 : -1); x0 = null; };
  pcnt();
}
const pcnt = () => { const c = $("#pcnt"); if (c) c.textContent = `${BRCH.findIndex((x) => x[0] === BRV) + 1} / ${BRCH.length}`; };
function presentStep(d) { const i = BRCH.findIndex((x) => x[0] === BRV), j = Math.max(0, Math.min(BRCH.length - 1, i + d)); if (j === i) return; BRV = BRCH[j][0]; render(); subPanel(); scrollTo(0, 0); pcnt(); }
function presentOff() { document.body.classList.remove("present"); const b = $("#pbar"); if (b) b.remove(); try { document.fullscreenElement && document.exitFullscreen(); } catch (e) { } }
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && document.body.classList.contains("present")) presentOff(); });

/* ---------- ตารางรายการกลาง XT (ผู้ใช้สั่ง 19 พ.ย. 69 "แสดงเป็นรายการมีตัวกรองเหมือนหน้าอื่น ๆ") ----------
   xtMount(host, cfg): ค้นหา + ปุ่มตัวกรองคลี่แผง (เลือกได้หลายค่า) + ตารางเรียงหลายชั้น (Shift) + ช่องกรองรายคอลัมน์ (cfMatch) + Excel ทุกแถวตามตัวกรอง
   cfg = { id, title, ph, rows, cols: [[หัว, get(r) -> ข้อความ/ตัวเลข, ชนิด t|a|d|n|x, html(r, i)?]], facets: [[key, ป้ายทั้งหมด, get(r), [[ค่า, ป้าย, สี]]?]],
           search(r) -> ข้อความ, sort0, rowAttr(r), onRow(r, e), onUpdate(rows), sum(rows), xl, note } ; สถานะอยู่ XTS[id] */
const XTS = {};
const xtS = (id) => (XTS[id] = XTS[id] || { q: "", f: {}, cf: {}, sort: null, lim: 300, open: new Set() });
function xtSet(id, key, v, only) {
  const S = xtS(id), F = (S.f[key] = S.f[key] || new Set());
  if (v === "" || v == null) F.clear(); else if (only) { const was = F.size === 1 && F.has(v); F.clear(); if (!was) F.add(v); } else (F.has(v) ? F.delete(v) : F.add(v));
}
function xtMount(host, cfg) {
  const S = xtS(cfg.id); if (!S.sort) S.sort = (cfg.sort0 || []).map((x) => x.slice());
  if (cfg.lims) { if (S.limSel == null) S.limSel = cfg.lims[0]; S.lim = S.limSel || Infinity; }
  const bar = !cfg.noBar, C_ = cfg.cols, FA = bar ? cfg.facets || [] : [];   // noBar = ไม่มีกล่องค้นหา/ตัวกรองของตาราง (ใช้ตัวกรองของหน้า + ช่องกรองรายคอลัมน์แทน)
  /* ตัวกรอง (facet) = [คีย์, ป้ายทั้งหมด, ตัวดึงค่า, ตัวเลือก, ซ่อนปุ่ม] ; ตัวดึงค่าคืนอาร์เรย์ได้ (แถวมีหลายค่า เช่น ผู้ต้องหาหลายราย = ตรงค่าใดค่าหนึ่ง)
     ซ่อนปุ่ม = ยังกรองตาม S.f แต่ไม่มีปุ่มในแถบ (หน้าใช้ชิปของตัวเองผ่าน cfg.barX แล้วเรียก xtSet + .upd()) — 6 ธ.ค. 69 */
  const fv = (g, r) => g(r), fhas = (x, F) => (Array.isArray(x) ? x.some((y) => F.has(y)) : F.has(x));
  const opts = FA.map(([k, , g, o]) => o || [...new Set(cfg.rows.flatMap((r) => [].concat(g(r))).filter((v) => v !== "" && v != null))].sort((a, b) => String(a).localeCompare(String(b), "th")).map((v) => [v, v]));
  const cnt = (i, v) => cfg.rows.filter((r) => { const x = FA[i][2](r); return Array.isArray(x) ? x.includes(v) : x === v; }).length, FP = FA.filter((f) => !f[4]);
  /* รุ่นมินิมอล 6 ธ.ค. 69 (ผู้ใช้อนุมัติข้อ G7): หัวตารางบรรทัดเดียว (ชื่อ · จำนวน · ปุ่มไอคอนชิดขวา) + แถบค้นหา/ตัวกรองบาง 1 บรรทัดใต้หัว
     แถบค้นหาแสดงเมื่อมีมากกว่า 10 แถว หรือกำลังกรองอยู่ ; ปุ่มกลับลำดับเดิม / ล้างตัวกรอง แสดงเฉพาะเมื่อมีผล */
  const act = () => !!(S.q || Object.values(S.f).some((f) => f.size) || Object.values(S.cf).some((v) => v && v.trim()));
  const showBar = bar && (cfg.rows.length > 10 || act() || !!cfg.barX);
  host.innerHTML = `<h2 class="hasx xth"><span class="xtt">${cfg.pre || ""}${IC("list")} ${esc(cfg.title || "รายการ")} <small data-xcnt="1"></small> ${infoI(cfg.note)}</span>${showBar ? `<span class="xtbar" data-xf="1"><label class="sbox">${IC("search", 16)}<input type="search" data-xq="1" value="${esc(S.q)}" placeholder="${esc(cfg.ph || "ค้นหา")}"></label>${FP.map(([k]) => `<button class="pill" data-xd="${k}"><span></span></button>`).join("")}${cfg.barX || ""}</span>` : ""}<span class="ibxs hx">${cfg.post || ""}${cfg.lims ? `<select class="pill fsel" data-xlim="1">${cfg.lims.map((n) => `<option value="${n}"${S.limSel === n ? " selected" : ""}>${n ? `แสดง ${n} อันดับ` : "แสดงทุกรายการ"}</option>`).join("")}</select>` : ""}${cfg.xl ? ibx("xls", "ส่งออก Excel (ทุกแถวตามตัวกรอง)", 'data-xx="xl"') : ""}${ibx("reset", "กลับลำดับเดิม", 'data-xx="sr" hidden')}${ibx("fx", "ล้างตัวกรองทั้งหมด", 'data-xclr="1" hidden')}</span></h2>
  ${showBar && FP.length ? `<div class="xtf" data-xf="1">${FA.map(([k, , , , hid], i) => hid ? "" : `<div class="ddp" data-xp="${k}" hidden><div class="frow">${opts[i].map(([v, l, c]) => `<button class="chip${c ? " gchip" : ""}" data-xk="${k}" data-xv="${esc(v)}"${c ? ` style="--c:${c}"` : ""}>${c ? `<span class="dot" style="background:${c}"></span>` : ""}${esc(l)} <small class="muted">${cnt(i, v)}</small></button>`).join("")}</div></div>`).join("")}</div>` : ""}
  <div class="tblwrap tall" data-noxbar="1"><table class="xt"><thead><tr>${C_.map(([l, , t], c) => `<th${C_[c][4] === "xl" ? " hidden" : ""} ${t === "x" ? "" : `data-xs="${c}" class="srt${t === "a" || t === "n" ? " n" : ""}"`}>${l} <span class="si"></span></th>`).join("")}</tr>
    <tr class="cfr">${C_.map(([, , t], c) => (C_[c][4] === "xl" ? "<th hidden></th>" : t === "x" || t === "n" ? "<th></th>" : `<th><input data-xcf="${c}" value="${esc(S.cf[c] || "")}" placeholder="${t === "a" ? "≥ / ช่วง" : t === "d" ? "2569 / 2026-11" : "กรอง…"}"></th>`)).join("")}</tr></thead><tbody></tbody></table></div>
  <div data-xmore="1" style="text-align:center;margin:8px 0"></div>`;
  cfrEnhance(host);
  const txt = (r, c) => { const v = C_[c][1](r); return C_[c][2] === "d" && v ? `${v} ${dTh(v)} ${+String(v).slice(0, 4) + 543}` : String(v ?? ""); };
  let R = [];
  const upd = () => {
    const q = bar || cfg.extQ ? S.q.trim().toLowerCase() : ""   /* extQ = ช่องค้นหาอยู่นอกตาราง (หน้าเป็นผู้ตั้ง S.q แล้วเรียก .upd()) */, cf = Object.entries(S.cf).filter(([, v]) => v && v.trim());
    R = cfg.rows.filter((r) => FA.every(([k, , g]) => !(S.f[k] && S.f[k].size) || fhas(fv(g, r), S.f[k])) && (!q || String(cfg.search ? cfg.search(r) : C_.map((c) => c[1](r)).join(" ")).toLowerCase().includes(q))
      && cf.every(([c, v]) => cfMatch(txt(r, +c), +C_[+c][1](r) || 0, v, C_[+c][2] === "a")));
    if (S.sort.length) R = R.slice().sort((a, b) => { for (const [c, d] of S.sort) { const t = C_[c][2], x = C_[c][1](a), y = C_[c][1](b);
      const v = t === "a" || t === "n" ? (+x || 0) - (+y || 0) : String(x ?? "").localeCompare(String(y ?? ""), "th"); if (v) return v * d; } return 0; });
    const tb = host.querySelector("tbody");
    if (!S.open) S.open = new Set();
    const dOK = (r) => cfg.detail && (!cfg.hasDet || cfg.hasDet(r));       // cfg.hasDet(r) = แถวนี้มีรายละเอียดให้แตกหรือไม่ (ไม่มี = ไม่มีลูกศร กดแถว = onRow)
    tb.innerHTML = R.slice(0, S.lim).map((r, i) => { const dk = dOK(r), op = dk && S.open.has(cfg.key ? cfg.key(r) : i);
      return `<tr data-xi="${i}" ${cfg.rowAttr ? cfg.rowAttr(r) : ""}${op ? ' data-op="1"' : ""}>${C_.map(([, g, t, h, xo], c) => `<td${xo === "xl" ? " hidden" : ""}${t === "a" || t === "n" ? ' class="n"' : ""}>${c === 0 && cfg.detail ? (dk ? `<span class="xcar">${op ? "▾" : "▸"}</span> ` : `<span class="xcar xcar0"></span> `) : ""}${h ? h(r, i) : t === "n" ? i + 1 : t === "d" ? (g(r) ? dTh(g(r)) : "") : t === "a" ? (g(r) ? fmt0(g(r)) : "–") : esc(g(r) ?? "")}</td>`).join("")}</tr>`
        + (op ? (cfg.detailRows && cfg.detailRows(r, i)) || `<tr class="xdet"><td colspan="${C_.length}">${cfg.detail(r)}</td></tr>` : ""); }).join("") /* cfg.detailRows(r, i) = แถวย่อยเต็มความกว้าง คอลัมน์ตรงกับแถวหลัก (คืน "" = ใช้กล่องรายละเอียดแบบเดิม) */ || `<tr><td colspan="${C_.length}" class="muted" style="text-align:center">ไม่พบรายการตามตัวกรอง</td></tr>`;
    host.querySelector("[data-xmore]").innerHTML = R.length > S.lim ? `<button class="chip" data-xx="more" title="แสดงเพิ่ม">${IC("more", 14)} ${fmt0(Math.min(cfg.lims ? 100 : 500, R.length - S.lim))}</button> <button class="chip" data-xx="all" title="แสดงทั้งหมด">ทั้งหมด ${fmt0(R.length)}</button>` : "";
    const sm = cfg.sum ? cfg.sum(R) : "", on = act();
    host.querySelector("[data-xcnt]").textContent = `${on ? `${fmt0(R.length)} / ${fmt0(cfg.rows.length)}` : fmt0(R.length)} รายการ${sm ? " · " + sm : ""}${R.length > S.lim ? ` · แสดง ${fmt0(S.lim)} แถวแรก` : ""}`;
    FA.forEach(([k, all], i) => { const b = host.querySelector(`[data-xd="${k}"]`), F = S.f[k], lab = (v) => (opts[i].find((o) => String(o[0]) === String(v)) || [v, v])[1]; if (!b) return;
      b.querySelector("span").textContent = F && F.size ? (F.size === 1 ? lab([...F][0]) : `${all.replace(/^ทุก/, "")} ${F.size} ค่า`) : all; b.classList.toggle("on", !!(F && F.size)); });
    const sr_ = host.querySelector('[data-xx="sr"]'); if (sr_) sr_.hidden = JSON.stringify(S.sort) === JSON.stringify(cfg.sort0 || []);
    host.querySelectorAll("[data-xk]").forEach((b) => b.classList.toggle("on", !!(S.f[b.dataset.xk] && [...S.f[b.dataset.xk]].some((v) => String(v) === b.dataset.xv))));
    host.querySelectorAll("[data-xs]").forEach((th) => { const i = S.sort.findIndex((x) => x[0] === +th.dataset.xs); th.querySelector(".si").textContent = i < 0 ? "" : (S.sort[i][1] > 0 ? "▲" : "▼") + (S.sort.length > 1 ? i + 1 : ""); });
    const xc_ = host.querySelector("[data-xclr]"); if (xc_) xc_.hidden = !on;
    if (cfg.onUpdate) cfg.onUpdate(R);
  };
  const reset = () => { S.lim = cfg.lims ? S.limSel || Infinity : 300; upd(); };
  const xlName = () => {                                                // ชื่อไฟล์ Excel = cfg.xl + ตัวกรองของตาราง (ผู้ใช้สั่ง 8 ธ.ค. 69 "ให้สอดคล้องกับเนื้อหาที่สุด")
    const X = typeof cfg.xl === "function" ? cfg.xl() : cfg.xl, P = [].concat(X).map((x) => String(x ?? "").replace(/\s*\(ตามตัวกรอง\)\s*$/, ""));
    FA.forEach(([k, all], i) => { const v = S.f[k]; if (!v || !v.size) return; const lab = (x) => String((opts[i].find((o) => String(o[0]) === String(x)) || [x, x])[1]);
      P.push(v.size <= 2 ? [...v].map(lab).join(" + ") : `${String(all).replace(/^ทุก/, "")} ${v.size} ค่า`); });
    if (S.q && S.q.trim() && (bar || cfg.extQ)) P.push("คำค้น " + S.q.trim());
    Object.entries(S.cf).forEach(([c, v]) => { if (v && v.trim() && C_[+c]) P.push(`${String(C_[+c][0]).replace(/<[^>]*>/g, "").trim()} ${v.trim()}`); });
    const r = typeof cfg.xlr === "function" ? cfg.xlr() : cfg.xlr || "";
    return typeof fName === "function" ? fName(P, "xlsx", r) : P.join(" - ") + ".xlsx"; };
  let tm;
  host.onclick = (e) => {
    const th = e.target.closest("th[data-xs]");
    if (th) { const c = +th.dataset.xs, i = S.sort.findIndex((x) => x[0] === c), d0 = C_[c][2] === "t" ? 1 : -1;
      if (!e.shiftKey) S.sort = i < 0 ? [[c, d0]] : [[c, -S.sort[i][1]]]; else if (i < 0) S.sort.push([c, d0]); else if (S.sort[i][1] === d0) S.sort[i][1] *= -1; else S.sort.splice(i, 1); return upd(); }
    const b = e.target.closest("button");
    if (b && b.dataset.xd) { const p = host.querySelector(`[data-xp="${b.dataset.xd}"]`), was = p.hidden; host.querySelectorAll("[data-xp]").forEach((x) => (x.hidden = true)); host.querySelectorAll("[data-xd]").forEach((x) => x.classList.remove("open")); p.hidden = !was; b.classList.toggle("open", was); return; }
    if (b && b.dataset.xk) { const o = opts[FA.findIndex((f) => f[0] === b.dataset.xk)].find((x) => String(x[0]) === b.dataset.xv); xtSet(cfg.id, b.dataset.xk, o ? o[0] : b.dataset.xv); return reset(); }
    if (b && b.dataset.xclr) { S.q = ""; S.f = {}; S.cf = {}; host.querySelectorAll("[data-xq],[data-xcf]").forEach((x) => (x.value = "")); return reset(); }
    if (b && b.dataset.xx) { const k = b.dataset.xx;
      if (k === "sr") { S.sort = (cfg.sort0 || []).map((x) => x.slice()); return upd(); }
      if (k === "cf") { S.cf = {}; host.querySelectorAll("[data-xcf]").forEach((x) => (x.value = "")); return reset(); }
      if (k === "more") { S.lim += cfg.lims ? 100 : 500; return upd(); }
      if (k === "all") { S.lim = R.length; return upd(); }
      if (k === "xl") { if (cfg.xlBook) { const bl = cfg.xlBook(R); if (bl) download2(xlName(), bl); return; }   // ส่งออกแบบเฉพาะของตาราง (เช่น แบบ Pv out ของคู่โอนรายใหญ่)
        const cs = C_.filter((c) => c[2] !== "x"), hd = cs.map((c) => String(c[0]).replace(/<[^>]*>/g, "").trim()), body = R.map((r, i) => cs.map((c) => (c[2] === "n" ? (c[3] ? c[1](r) ?? "" : i + 1) : c[2] === "d" ? (c[1](r) ? String(c[1](r)) : "") : c[1](r) ?? "")));
        const sumC = cs.map((c, j) => c[2] === "a" && /ยอด|ครั้ง|บาท|เงิน|จำนวน|รายการ/.test(hd[j]) && !/%|อันดับ|ลำดับ|คงเหลือ|เฉลี่ย|วัน/.test(hd[j]) && body.some((r) => typeof r[j] === "number"));
        const rows = [hd]; if (sumC.some(Boolean) && body.length > 1 && !cfg.xlNoSum) rows.push(cs.map((c, j) => (j === 0 ? `ผลรวมตามตัวกรอง (${body.length.toLocaleString()} รายการ)` : sumC[j] ? body.reduce((t, r) => t + (typeof r[j] === "number" ? r[j] : 0), 0) : "")));   // แถว 2 = ผลรวม แบบ Pv out ของไฟล์สรุปรวม
        const two = rows.length > 1; rows.push(...body);
        return download2(xlName(), xlsxBook([{ name: "รายการ", rows, widths: cs.map((c) => (c[2] === "t" ? 30 : 14)), fmt: { r: two ? ["n", "t"] : [], fz: [0, two ? 2 : 1] } }])); } }
    if (!b && !e.target.closest("[data-xf]") && !e.target.closest("input")) { host.querySelectorAll("[data-xp]").forEach((x) => (x.hidden = true)); host.querySelectorAll("[data-xd]").forEach((x) => x.classList.remove("open")); }
    const tr = e.target.closest("tbody tr[data-xi]"); if (tr && !b && !e.target.closest(".xdet")) { const r = R[+tr.dataset.xi]; if (!r) return;
      if (cfg.detail && (!cfg.hasDet || cfg.hasDet(r))) { const k = cfg.key ? cfg.key(r) : +tr.dataset.xi; S.open.has(k) ? S.open.delete(k) : S.open.add(k); return upd(); }
      if (cfg.onRow) cfg.onRow(r, e); }
  };
  host.onchange = (e) => { if (e.target.dataset.xlim) { S.limSel = +e.target.value; S.lim = S.limSel || Infinity; upd(); } };
  host.oninput = (e) => { const t = e.target; if (t.dataset.xq == null && t.dataset.xcf == null) return; clearTimeout(tm); tm = setTimeout(() => { if (t.dataset.xq != null) S.q = t.value; else S.cf[t.dataset.xcf] = t.value; reset(); }, 250); };
  upd();
  return { upd: reset };
}

/* ---------- ช่องกรองรายคอลัมน์แบบไอคอน (ผู้ใช้สั่ง 19 พ.ย. 69 "ไม่ควรมีช่องให้กรอก ควรเป็นสัญลักษณ์แล้วค่อยพิมพ์ — ทำกับทุกตาราง") ----------
   ซ่อนแถว .cfr ของทุกตาราง ; หัวคอลัมน์ที่กรองได้มีไอคอนกรวยเล็ก กดแล้วช่องพิมพ์โผล่ใต้หัวคอลัมน์ ; มีค่ากรอง = ไอคอนสีเหลือง
   ย้าย input เดิมไปไว้ใน popover จึงใช้ตัวจัดการ input เดิมของแต่ละตารางได้ (เหตุการณ์ input ยังวิ่งขึ้นไปถึง host) */
const CF_IC = '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M3 4h18l-7 9v6l-4 2v-8z"/></svg>';
function cfrEnhance(root) {
  (root || document).querySelectorAll("table").forEach((tbl) => {
    const fr = tbl.querySelector("tr.cfr"); if (!fr || fr.dataset.cfx) return; fr.dataset.cfx = "1";
    const hr = [...tbl.rows].find((r) => r !== fr && r.querySelector("th")); if (!hr) return;
    [...fr.cells].forEach((cell, c) => {
      const inp = cell.querySelector("input"), th = hr.cells[c]; if (!inp || !th) return;
      th.classList.add("hasf");
      const b = document.createElement("button"); b.className = "cfb"; b.type = "button"; b.title = "กรองคอลัมน์นี้"; b.innerHTML = CF_IC;
      const pop = document.createElement("div"); pop.className = "cfp"; pop.appendChild(inp);
      const hint = document.createElement("small"); hint.textContent = inp.placeholder && /≥|ช่วง/.test(inp.placeholder) ? ">100000 · 1000-5000" : ", หรือ · ! ไม่เอา"; pop.appendChild(hint);
      inp.placeholder = "กรอง…";
      th.appendChild(b); th.appendChild(pop);
      b.addEventListener("click", (e) => { e.stopPropagation(); const op = !th.classList.contains("cfo"); document.querySelectorAll("th.cfo").forEach((x) => x.classList.remove("cfo")); th.classList.toggle("cfo", op); if (op) setTimeout(() => inp.focus(), 0); });
      pop.addEventListener("click", (e) => e.stopPropagation());
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === "Escape") th.classList.remove("cfo"); });
      inp.addEventListener("input", () => th.classList.toggle("fon", !!inp.value.trim()));
      th.classList.toggle("fon", !!inp.value.trim());
    });
    fr.style.display = "none";
  });
}
function cfrSync() { document.querySelectorAll("th.hasf").forEach((th) => { const i = th.querySelector(".cfp input"); if (i) th.classList.toggle("fon", !!i.value.trim()); }); }
document.addEventListener("click", (e) => { if (!e.target.closest("th.cfo")) document.querySelectorAll("th.cfo").forEach((x) => x.classList.remove("cfo")); setTimeout(cfrSync, 0); });

/* ---------- ปุ่มไอคอนล้วน + ⓘ คำอธิบาย (ผู้ใช้สั่ง 19 พ.ย. 69 "คลีน ตัวอักษรน้อยที่สุดทุกหน้า แต่ฟังก์ชันครบ") ----------
   ibx(icon, title, attrs) = ปุ่มไอคอน มีคำอธิบายเมื่อชี้ (title) ; infoI(text) = ปุ่ม ⓘ กดแล้วแสดงคำอธิบาย/หมายเหตุ (แทนย่อหน้าคำอธิบายในหน้า) */
const ibx = (ic, t, attrs) => `<button class="ibx" type="button" title="${esc(t)}" aria-label="${esc(t)}" ${attrs || ""}>${IC(ic, 16)}</button>`;
const infoI = (t) => (t ? `<button class="ibx sm info" type="button" data-info="${esc(t)}" title="คำอธิบาย" aria-label="คำอธิบาย">${IC("info", 15)}</button>` : "");
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-info]"), p = document.getElementById("ipop");
  if (!b) { if (p && !e.target.closest("#ipop")) p.remove(); return; }
  e.stopPropagation(); e.preventDefault();
  if (p) { const same = p._b === b; p.remove(); if (same) return; }
  const d = document.createElement("div"); d.id = "ipop"; d._b = b; d.textContent = b.dataset.info; document.body.appendChild(d);
  const r = b.getBoundingClientRect(), w = Math.min(360, innerWidth - 24); d.style.width = w + "px";
  d.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + "px"; d.style.top = (r.bottom + 8 + scrollY) + "px";
}, true);

/* ---------- หัวตารางลอยบนมือถือ (ผู้ใช้สั่ง 19 พ.ย. 69) ----------
   มือถือ: .tblwrap เลื่อนแนวนอนอย่างเดียว (shell.css) หัว sticky ในกรอบจึงไม่ทำงาน → เมื่อหัวจริงพ้นขอบบน แสดงสำเนาหัวตารางใต้แถบบน
   ความกว้างคอลัมน์ลอกจากหัวจริง + เลื่อนแนวนอนตามกรอบ ; กดหัวลอย = ส่งต่อไปหัวจริง (เรียงลำดับ) ; ไม่สำเนาไอคอนกรวย */
const THF_MQ = matchMedia("(hover:none) and (pointer:coarse), (max-width:640px)");
let THF = { tbl: null, sig: "", hs: null }, THF_RAF = 0;
function thfTopY() { let y = 0; document.querySelectorAll(".top, .br-nav").forEach((e) => { const r = e.getBoundingClientRect(); if (r.height && r.top <= y + 1) y = Math.max(y, r.bottom); }); return y; }
function thfHdr(tbl) { const rs = []; for (const r of tbl.rows) { if (r.classList.contains("cfr") || r.style.display === "none") continue; if (!r.querySelector("th") || r.querySelector("td")) break; rs.push(r); } return rs; }
function thfClick(e) { const c = e.target.closest("th"); if (!c || !THF.hs) return; const ri = [...c.parentNode.parentNode.rows].indexOf(c.parentNode), o = THF.hs[ri] && THF.hs[ri].cells[c.cellIndex]; if (o) o.click(); }
function thfUpd() {
  THF_RAF = 0; let box = document.getElementById("thf");
  if (!THF_MQ.matches) { if (box) box.hidden = true; return; }
  const top = thfTopY(); let hit = null;
  for (const w of document.querySelectorAll("#main .tblwrap")) {
    const r = w.getBoundingClientRect(); if (!r.height || r.top >= top || r.bottom <= top + 44) continue;
    const tbl = w.querySelector("table"); if (!tbl) continue;
    const hs = thfHdr(tbl); if (!hs.length || hs[hs.length - 1].getBoundingClientRect().bottom > top) continue;
    hit = { w, tbl, hs, r }; break;
  }
  if (!hit) { if (box) box.hidden = true; return; }
  if (!box) { box = document.createElement("div"); box.id = "thf"; box.hidden = true; box.addEventListener("click", thfClick); document.body.appendChild(box); }
  const sig = hit.tbl.offsetWidth + ":" + hit.hs.map((r) => [...r.cells].map((c) => c.offsetWidth + c.className + c.textContent).join("|")).join("/");
  if (THF.tbl !== hit.tbl || THF.sig !== sig) {
    const t = hit.tbl.cloneNode(false), hd = document.createElement("thead"); t.removeAttribute("id"); t.style.width = hit.tbl.offsetWidth + "px";
    hit.hs.forEach((r) => { const c = r.cloneNode(true); c.removeAttribute("id"); c.querySelectorAll(".cfp,.cfb").forEach((x) => x.remove()); c.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id")); [...c.cells].forEach((x, i) => (x.style.width = r.cells[i].getBoundingClientRect().width + "px")); hd.appendChild(c); });
    t.appendChild(hd); box.replaceChildren(t); THF = { tbl: hit.tbl, sig, hs: hit.hs };
  }
  box.style.top = top + "px"; box.style.left = hit.r.left + hit.w.clientLeft + "px"; box.style.width = hit.w.clientWidth + "px";
  box.firstChild.style.transform = `translateX(${-hit.w.scrollLeft}px)`; box.hidden = false;
}
const thfQ = () => { if (!THF_RAF) THF_RAF = requestAnimationFrame(thfUpd); };
addEventListener("scroll", thfQ, { passive: true, capture: true });
addEventListener("resize", thfQ);
if (THF_MQ.addEventListener) THF_MQ.addEventListener("change", thfQ);
new MutationObserver(thfQ).observe(document.getElementById("main") || document.body, { childList: true, subtree: true });

/* เมนูล่างมือถือแบบลอย: ซ่อนเมื่อเลื่อนลง แสดงเมื่อเลื่อนขึ้น / ใกล้บนสุด / ล่างสุดของหน้า (ผู้ใช้สั่ง 20 พ.ย. 69) */
(() => {
  let y0 = window.scrollY || 0, acc = 0, tk = false;
  const set = (h) => document.body.classList.toggle("nav-hide", h);
  addEventListener("scroll", () => {
    if (tk) return; tk = true;
    requestAnimationFrame(() => {
      tk = false; const y = window.scrollY || 0, dy = y - y0; y0 = y;
      if (y < 40 || innerHeight + y >= document.documentElement.scrollHeight - 6) { acc = 0; return set(false); }
      if ((dy > 0) !== (acc > 0)) acc = 0; acc += dy;
      if (acc > 28) set(true); else if (acc < -14) set(false);
    });
  }, { passive: true });
})();


/* ---------- เพิ่มบัญชีเข้าแท็บคุมบัญชี (ชีตชุดทำคดี) ผู้ใช้สั่ง 20 พ.ย. 69 ----------
   มี Apps Script ที่ผู้ใช้ติดตั้งเองในชีต (ตั้งค่า › ฐานข้อมูล Sheet › เชื่อมแท็บคุมบัญชี) = เพิ่มแถวทันที ; ยังไม่ตั้ง = คัดลอก เลขบัญชี / ชื่อ / ธนาคาร + เปิดแท็บคุมบัญชี */
const teamWs = () => { const o = LS.get("cib_teamws") || {}, d = DB.team_ws || {}; return { url: o.url || d.url || "", token: o.token || d.token || "" }; };
function teamMark(acc, m) { const A = LS.get("cib_teamadd") || {}; A[dg(acc)] = { m, t: Date.now() }; LS.set("cib_teamadd", A); }
async function teamAdd(o) {
  const cfg = teamWs(), note = `เพิ่มจากเว็บแอพ (บัญชีที่ควรขอ statement) ${dTh(new Date().toISOString().slice(0, 10))}`;
  if (cfg.url) {
    try { toast("กำลังเพิ่มในแท็บคุมบัญชี…");
      const r = await fetch(cfg.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ token: cfg.token, action: "addAcc", acc: o.acc, name: o.name, bank: o.bank, note }), redirect: "follow" });
      const j = await r.json(); if (!j.ok) throw new Error(j.error || "ชีตตอบกลับผิดพลาด");
      teamMark(o.acc, j.dup ? "dup" : "ok"); toast(j.dup ? `มีบัญชีนี้ในแท็บคุมบัญชีแล้ว (แถว ${j.row})` : `เพิ่มในแท็บคุมบัญชีแล้ว (แถว ${j.row})`); render(); return;
    } catch (e) { toast("เพิ่มเข้าชีตไม่ได้: " + e.message); return; }
  }
  const tsv = [o.acc, o.name, o.bank].join("\t");
  if (navigator.clipboard) navigator.clipboard.writeText(tsv).catch(() => { });
  const id = TEAM().id; if (id) window.open(`https://docs.google.com/spreadsheets/d/${id}/edit#gid=0`, "_blank", "noopener");
  teamMark(o.acc, "copy"); toast("คัดลอก เลขบัญชี / ชื่อ / ธนาคาร แล้ว — วางที่คอลัมน์เลขบัญชีของแถวว่างถัดไปในแท็บคุมบัญชี"); render();
}
const TEAM_GS = `/* วางในชีตชุดทำคดี: ส่วนขยาย › Apps Script › ตั้ง TOKEN › ทำให้ใช้งานได้ › การทำให้ใช้งานได้รายการใหม่ › เว็บแอป
   (เรียกใช้ในฐานะ: ฉัน / ผู้มีสิทธิ์เข้าถึง: ทุกคน) แล้วนำ URL + TOKEN ไปใส่ในเว็บแอป ตั้งค่า › ฐานข้อมูล Sheet › เชื่อมแท็บคุมบัญชี
   ทำได้อย่างเดียว: เพิ่มแถวบัญชีในแท็บคุมบัญชี (gid 0) ต่อท้ายแถวบัญชีสุดท้าย — ถ้ามีเลขบัญชีนี้อยู่แล้วจะไม่เพิ่มซ้ำ */
const TOKEN = "ตั้งรหัสเอง";
const GID = 0;
function doPost(e) {
  const b = JSON.parse((e.postData && e.postData.contents) || "{}");
  if (!TOKEN || b.token !== TOKEN) return out({ ok: false, error: "token ไม่ถูกต้อง" });
  if (b.action !== "addAcc") return out({ ok: false, error: "action ไม่รู้จัก" });
  const sh = SpreadsheetApp.getActive().getSheets().filter(function (s) { return s.getSheetId() === GID; })[0];
  const norm = function (s) { return String(s || "").replace(/\D/g, "").replace(/^0+/, ""); };
  const acc = norm(b.acc); if (!acc) return out({ ok: false, error: "ไม่มีเลขบัญชี" });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const n = Math.max(1, sh.getLastRow()), v = sh.getRange(1, 1, n, 2).getValues(); let last = 0, no = 0;
    for (let i = 0; i < v.length; i++) { if (norm(v[i][1]) === acc) return out({ ok: true, dup: true, row: i + 1 });
      if (String(v[i][1]).trim() && /\d{6,}/.test(String(v[i][1]).replace(/\D/g, ""))) { last = i + 1; const k = parseInt(v[i][0], 10); if (!isNaN(k)) no = Math.max(no, k); } }
    sh.insertRowAfter(last); const row = last + 1;
    sh.getRange(row, 1, 1, 4).setValues([[no + 1, "'" + String(b.acc), b.name || "", b.bank || ""]]);
    if (b.note) sh.getRange(row, 12).setValue(b.note);
    return out({ ok: true, row: row });
  } finally { lock.releaseLock(); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
`;
if (typeof ICP !== "undefined" && !ICP.plus) ICP.plus = '<path d="M12 5v14M5 12h14"/>';

/* ---------- บท "แผนผังความเชื่อมโยง" (ผู้ใช้สั่ง 20 พ.ย. 69 : Link chart ตัวละคร + บุคคลที่เกี่ยวข้อง แยกเงินโอนกลับรายคน รวมคู่ถอน-ฝากเงินสดเป็นค่าเริ่มต้น) ----------
   คำนวณจากรายการ DB.tx ทั้งหมด (ชุดเดียวกับหน้าวิเคราะห์) : คู่บัญชีที่เห็นทั้ง 2 ฝั่งใช้ยอดฝั่งที่มากกว่า ; LKM all = รวมคู่ถอน-ฝากเงินสดที่จับคู่ได้ / raw = ยอดโอนตรงตาม statement
   ตัวละครหลัก (core) = บัญชีรับบริจาค + ผู้ต้องหา ; กลุ่ม = GRPT ; ชาร์ตวาดเส้นที่ปลายข้างหนึ่งเป็นตัวละครหลัก ยอดตั้งแต่ LK_MIN */
const GRPT = { pco: "บริษัทของผู้ต้องหาที่ 1", rel_pan: "ญาติของผู้ต้องหาที่ 1", rel_ath: "ญาติของผู้ต้องหาที่ 2", rel: "ญาติ (ไม่ระบุฝ่าย)", lnd: "ผู้ขายที่ดิน", ctr: "ผู้รับเหมา / ช่างอื่น", nom: "ผู้เกี่ยวข้องกับการดำเนินงานมูลนิธิ (แอดมิน / แม่ครัว)", trip: "กลุ่มทริปญี่ปุ่น (ตามหมายเรียกพยาน)", com: "กรรมการมูลนิธิ", kpk: "ผู้ทำบัญชีมูลนิธิ", sst: "บุคคลที่ชุดสืบระบุตัวแล้ว" };
let BRG = "", LKM = "all";
const LKC = {}, LK_MIN = 100000;
const grpCol = (k) => ENTC[k] || "#90A4AE";
const accNm = (a) => { const m = String(a).match(/^(\S+) (\S+) (.+)$/); return m ? m[3] : String(a); };
const t1Col_ = () => (DB.groups.find((x) => x[0] === "t1") || [0, 0, "#1565C0"])[2];
const eLab = (e) => (e === "t1" ? "บัญชีรับบริจาค" : DB.formal.suspects[e] ? `ผู้ต้องหาที่ ${DB.formal.suspects[e].no}` : GRPT[e] || e);
const eCol = (e) => (e === "t1" ? t1Col_() : DB.formal.suspects[e] ? SCOL[e] || "#6A1B9A" : grpCol(e));
function lkData(mode) {
  if (LKC[mode]) return LKC[mode];
  const X = DB.formal, S = X.suspects, SK = susKeys(), accEnt = new Map(), labEnt = new Map();
  Object.keys(X.groups || {}).forEach((g) => (X.groups[g].top || []).forEach((a) => { const m = String(a.acc).match(/^(\S+) (\S+) /); if (m && dg(m[2]) && !/x/i.test(m[2])) accEnt.set(dg(m[2]), g); labEnt.set(nk(a.acc), g); }));   // เลขบัญชีไม่ครบ (xxxxxx) จับด้วยป้าย ธนาคาร+เลข+ชื่อ
  const susEnt = new Map(); SK.forEach((k) => (S[k].accounts || []).forEach((a) => susEnt.set(dg(a.acc), k)));
  const PSPL = ["trip", "com"];   // กลุ่มตามหน้าบุคคล (24 พ.ย. 69): ใช้กลุ่มของคู่โอนก่อนกลุ่มในข้อมูลสรุปทางการ
  const gcode = (g) => DB.groups[g][0], entG = (code, name) => (code === "rel" ? ({ relp: "rel_pan", rela: "rel_ath" }[(DB.pmap || {})[nk(name || "")]] || "rel") : code);
  const aK = DB.accounts.map((a) => "a" + dg(a.acc)), cK = DB.cps.map((c, ci) => (c[0] && !/x/i.test(c[0]) && dg(c[0]) ? "a" + dg(c[0]) : "c" + ci));
  const entK = new Map(), cIdx = new Map(), aIdx = new Map();
  DB.cps.forEach((c, ci) => { if (!cIdx.has(cK[ci])) { cIdx.set(cK[ci], ci); const own = entG(gcode(c[3]), c[1]), ok_ = c[0] && !/x/i.test(c[0]); entK.set(cK[ci], (ok_ && susEnt.get(dg(c[0]))) || (PSPL.includes(own) ? own : (ok_ && accEnt.get(dg(c[0]))) || labEnt.get(nk(`${c[2]} ${c[0]} ${c[1]}`)) || own)); } });
  DB.accounts.forEach((a, ai) => { aIdx.set(aK[ai], ai); const own = entG(gcode(a.g), a.name); entK.set(aK[ai], susEnt.get(dg(a.acc)) || (PSPL.includes(own) ? own : accEnt.get(dg(a.acc)) || own)); });
  const P = new Map(), raw = mode === "raw", Q = DB.txq, O = DB.txo, T = DB.tx;
  for (let i = 0; i < T.length; i++) { const r = T[i], ai = r[0], ci = raw && Q && Q[i] && O[i] >= 0 ? O[i] : r[4], inn = IN_K.includes(r[2]);
    const sk = inn ? cK[ci] : aK[ai], dk = inn ? aK[ai] : cK[ci], key = sk + ">" + dk; let e = P.get(key);
    if (!e) P.set(key, (e = { o: 0, i: 0, no: 0, ni: 0, sk, dk })); if (inn) { e.i += r[3]; e.ni += r[5] || 1; } else { e.o += r[3]; e.no += r[5] || 1; } }
  const core = new Set(["t1", ...SK]), M_ = new Map(), AC = new Map();
  const acc = (g, k) => { let m = AC.get(g); if (!m) AC.set(g, (m = new Map())); let a = m.get(k); if (!a) m.set(k, (a = { in: {}, out: {} })); return a; };
  P.forEach((e) => { const v = Math.max(e.o, e.i); if (v <= 0) return; const se = entK.get(e.sk), de = entK.get(e.dk); if (!se || !de || se === de || (!core.has(se) && !core.has(de))) return;
    const k = se + ">" + de, m = M_.get(k) || [0, 0]; m[0] += v; m[1] += Math.max(e.no, e.ni); M_.set(k, m);
    if (!core.has(se)) { const a = acc(se, e.sk); a.out[de] = (a.out[de] || 0) + v; } if (!core.has(de)) { const a = acc(de, e.dk); a.in[se] = (a.in[se] || 0) + v; } });
  const lab = (k) => { if (aIdx.has(k)) { const a = DB.accounts[aIdx.get(k)]; return `${a.bank} ${a.acc} ${a.name}`; } const c = DB.cps[cIdx.get(k)] || []; return `${c[2] || "-"} ${c[0] || "-"} ${c[1] || "ไม่ระบุชื่อ"}`; };
  const sum = (o, f) => Object.entries(o).reduce((t, [k, v]) => t + (!f || f(k) ? v : 0), 0);
  const agg = (g) => { const m = AC.get(g); if (!m) return null; const t = { n: m.size, stm: 0, in: {}, out: {}, tin: 0, tout: 0 };
    m.forEach((a, k) => { if (aIdx.has(k)) t.stm++; Object.entries(a.in).forEach(([e, v]) => { t.in[e] = (t.in[e] || 0) + v; t.tin += v; }); Object.entries(a.out).forEach(([e, v]) => { t.out[e] = (t.out[e] || 0) + v; t.tout += v; }); }); return t; };
  return (LKC[mode] = { M: M_, AC, lab, stm: (k) => aIdx.has(k), coreL: ["t1", ...SK], core, agg, sum });
}
const lkGroups = (D) => Object.keys(GRPT).filter((g) => { const t = D.agg(g); return t && t.tin + t.tout >= 1; });
/* แผนผังความเชื่อมโยงแบบคอลัมน์ (รุ่น 20 พ.ย. 69 แทนแบบวงกลมที่เส้นทับกัน): ซ้าย = บัญชีรับบริจาค / กลาง = ผู้ต้องหา / ขวา = กลุ่มที่เกี่ยวข้อง
   เส้นวิ่งซ้าย → ขวาเท่านั้น (โหมดโอนกลับวิ่งขวา → ซ้าย) ; เส้นข้ามคอลัมน์กลางลอดช่องว่างระหว่างกล่อง ; ผู้ต้องหาโอนให้กันเอง = เส้นโค้งข้างขวาคอลัมน์กลาง
   ลำดับกลุ่มขวาเรียงตามตำแหน่งผู้ต้องหาที่เชื่อมด้วย (ลดจุดตัด) ; กดกล่อง = โฟกัส (เส้นอื่นจาง + ยอดบนเส้น + ตารางใต้ชาร์ต) */
let LKV = "out", LKT = 1e6, LKF = "";
const LK_T = [[1e5, "≥ 1 แสน"], [1e6, "≥ 1 ล้าน"], [5e6, "≥ 5 ล้าน"]];
const lkKind = (e) => (e === "t1" ? 0 : DB.formal.suspects[e] ? 1 : 2);
const lkName = (e) => (e === "t1" ? "บัญชีรับบริจาค" : DB.formal.suspects[e] ? `ผู้ต้องหาที่ ${DB.formal.suspects[e].no} ${shortName(DB.formal.suspects[e].name).split(" ")[0]}` : GRPT[e] || e);
function lkEdges(D, mode, thr) {
  const gk = new Set(lkGroups(D)), ok = (e) => e === "t1" || !!DB.formal.suspects[e] || gk.has(e), E = [];
  D.M.forEach(([v, n], k) => { const [a, b] = k.split(">"); if (!ok(a) || !ok(b) || v < thr) return; const back = lkKind(a) === 2 || b === "t1";
    if ((mode === "out" && back) || (mode === "back" && !back)) return; E.push({ a, b, v, n, back }); });
  return E.sort((x, y) => y.v - x.v);
}
function lkGo(a, b) {                                                   // เปิดหน้าวิเคราะห์เส้นเงินของโหนด / คู่โหนด (ทั้งกลุ่ม + กลุ่มคู่โอน ; นับทั้ง 2 ทิศทาง)
  const gi = (c) => DB.groups.findIndex((g) => g[0] === c);
  const ent = (e) => { if (!e) return null; const S = DB.formal.suspects[e], g = gi(/^rel/.test(e) ? "rel" : e); if (g >= 0) return { gs: [g] };
    if (S) { const ac = (S.accounts || []).map((x) => dg(x.acc)).filter(Boolean); return { q: ac[0] || shortName(S.name).split(" ")[0] }; } return { q: "" }; };
  const A = ent(a), B = ent(b); resetF();
  if (A.gs) { F.gx = new Set(A.gs); if (B && B.gs) F.cpg = new Set(B.gs); else if (B) F.q = B.q; }
  else if (B && B.gs) { F.gx = new Set(B.gs); F.q = A.q; } else F.q = A.q;
  go("ana");
}
function linkSvg(D, W0, o) {
  o = o || {}; const mode = o.mode || LKV, thr = o.thr != null ? o.thr : LKT, S = DB.formal.suspects, SK = susKeys(), gk = lkGroups(D), AG = Object.fromEntries(gk.map((g) => [g, D.agg(g)]));
  const W = Math.max(760, Math.round(W0)), E = lkEdges(D, mode, thr);
  const BW = 204, BH = 54, CW = 214, CH_ = 50, AW = 132, GB = 14, GC = 12, TOP = 30, HS = 7;
  const xA = 8, xC = W - 8 - CW, xB = Math.round(xA + AW + (xC - xA - AW - BW) * 0.4);
  const vmax = Math.max(1, ...E.map((e) => e.v)); E.forEach((e) => (e.w = Math.max(1.6, Math.min(16, 16 * Math.sqrt(e.v / vmax)))));
  const bIdx = Object.fromEntries(SK.map((k, i) => [k, i]));
  const gOrd = gk.map((g) => { let s = 0, w = 0; D.M.forEach(([v], k) => { const [a, b] = k.split(">"), ot = a === g ? b : b === g ? a : null; if (ot && bIdx[ot] != null) { s += v * bIdx[ot]; w += v; } });
    return { g, bc: w ? s / w : (SK.length - 1) / 2, t: AG[g].tin + AG[g].tout }; }).sort((x, y) => x.bc - y.bc || y.t - x.t).map((x) => x.g);
  const cIdx = Object.fromEntries(gOrd.map((g, i) => [g, i]));
  const items = SK.map((k, i) => ({ k, key: i, h: BH }));
  E.forEach((e) => { const ka = lkKind(e.a), kb = lkKind(e.b); if (ka !== kb && ka + kb === 2) { const g = ka === 2 ? e.a : e.b, f = gOrd.length > 1 ? cIdx[g] / (gOrd.length - 1) : 0.5;
    items.push({ e, key: Math.min(SK.length - 0.5, Math.floor(f * (SK.length - 1)) + 0.5), sub: cIdx[g], h: e.w + 6 }); } });   // เส้นข้ามคอลัมน์กลาง = ช่องลอดระหว่างกล่อง
  items.sort((x, y) => x.key - y.key || (x.sub || 0) - (y.sub || 0));
  const gB = (p, q) => (p.e || q.e ? 4 : GB), hB = items.reduce((t, it, i) => t + it.h + (i ? gB(items[i - 1], it) : 0), 0), hC = gOrd.length * CH_ + Math.max(0, gOrd.length - 1) * GC;
  const hA = Math.max(110, E.filter((e) => e.a === "t1" || e.b === "t1").reduce((t, e) => t + e.w + 3, 0) + 30);
  const H = TOP + Math.max(hB, hC, hA) + 16, mid = TOP + (H - TOP - 16) / 2, N = {};
  N.t1 = { x: xA, y: mid - hA / 2, w: AW, h: hA, col: t1Col_() };
  let y = mid - hB / 2; items.forEach((it, i) => { if (i) y += gB(items[i - 1], it); if (it.e) it.e.dy = y + it.h / 2; else N[it.k] = { x: xB, y, w: BW, h: BH, col: eCol(it.k) }; y += it.h; });
  y = mid - hC / 2; gOrd.forEach((g) => { N[g] = { x: xC, y, w: CW, h: CH_, col: grpCol(g) }; y += CH_ + GC; });
  const cy = (n) => n.y + n.h / 2, SD = {}, add = (k, r) => (SD[k] = SD[k] || []).push(r);
  E.forEach((e) => { const ca = lkKind(e.a), cb = lkKind(e.b); e.sa = ca <= cb ? "R" : "L"; e.sb = ca < cb ? "L" : "R";
    add(e.a + "|" + e.sa, { e, end: "a", oy: e.dy != null ? e.dy : cy(N[e.b]) }); add(e.b + "|" + e.sb, { e, end: "b", oy: e.dy != null ? e.dy : cy(N[e.a]) }); });
  Object.entries(SD).forEach(([k, L]) => { const n = N[k.split("|")[0]]; L.sort((p, q) => p.oy - q.oy); const tot = L.reduce((t, r) => t + r.e.w, 0) + 2 * (L.length - 1), f = tot > n.h - 8 ? (n.h - 8) / tot : 1;
    let yy = cy(n) - (tot * f) / 2; L.forEach((r) => { r.e["y" + r.end] = yy + (r.e.w * f) / 2; yy += (r.e.w + 2) * f; }); });
  const C2 = (x0, y0, x1, y1) => { const dx = (x1 - x0) / 2; return `C${(x0 + dx).toFixed(1)},${y0.toFixed(1)} ${(x1 - dx).toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`; };
  let es = "";
  E.slice().reverse().forEach((e) => { const A = N[e.a], B = N[e.b], x0 = e.sa === "R" ? A.x + A.w : A.x, x1 = e.sb === "R" ? B.x + B.w : B.x, y0 = e.ya, y1 = e.yb, dir = e.sb === "L" ? 1 : -1, xe = x1 - dir * HS;
    let d, la, lb;
    if (lkKind(e.a) === lkKind(e.b)) { const off = 24 + 15 * Math.min(4, Math.abs(bIdx[e.a] - bIdx[e.b]) - 1) + (bIdx[e.a] > bIdx[e.b] ? 9 : 0), xr = x0 + off;
      d = `M${x0},${y0.toFixed(1)} C${xr},${y0.toFixed(1)} ${xr},${y1.toFixed(1)} ${xe},${y1.toFixed(1)}`; la = [x0 + off * 0.75, y0]; lb = [x1 + off * 0.75, y1]; }
    else if (e.dy != null) { const fw = x1 > x0, p = fw ? xB : xB + BW, q = fw ? xB + BW : xB; d = `M${x0},${y0.toFixed(1)} ${C2(x0, y0, p, e.dy)} L${q},${e.dy.toFixed(1)} ${C2(q, e.dy, xe, y1)}`;
      la = [x0 + (fw ? 46 : -46), y0]; lb = [x1 - dir * 50, y1]; }
    else { d = `M${x0},${y0.toFixed(1)} ${C2(x0, y0, xe, y1)}`; la = [x0 + (e.sa === "R" ? 46 : -46), y0]; lb = [x1 - dir * 50, y1]; }
    const hw = Math.max(3.6, e.w * 0.8), col = e.back ? "#B3261E" : A.col, tip = `${lkName(e.a)} → ${lkName(e.b)} : ${fmt(e.v)} บาท (${fmt0(e.n)} ครั้ง)${e.back ? " · โอนกลับ" : ""} — กดเพื่อวิเคราะห์เส้นเงิน`;
    es += `<g class="lke${e.back ? " bk" : ""}" data-a="${e.a}" data-b="${e.b}" data-v="${esc(M(e.v))}" data-la="${la[0].toFixed(1)},${la[1].toFixed(1)}" data-lb="${lb[0].toFixed(1)},${lb[1].toFixed(1)}"><path class="ln" d="${d}" stroke="${col}" stroke-width="${e.w.toFixed(1)}" fill="none"${e.back ? ' stroke-dasharray="8 5"' : ""}/>
      <path class="hit" d="${d}" stroke="transparent" stroke-width="${Math.max(12, e.w + 8).toFixed(0)}" fill="none"/><polygon points="${x1},${y1.toFixed(1)} ${xe},${(y1 - hw).toFixed(1)} ${xe},${(y1 + hw).toFixed(1)}" fill="${col}"/><title>${esc(tip)}</title></g>`; });
  const sumM = (f) => { let t = 0; D.M.forEach(([v], k) => { const [a, b] = k.split(">"); if (f(a, b)) t += v; }); return t; }, okE = (x) => x === "t1" || !!S[x] || !!AG[x];
  const aOut = sumM((a, b) => a === "t1" && okE(b)), aBack = sumM((a, b) => b === "t1" && okE(a)), T = (x, y_, t, cls, extra) => `<text x="${x.toFixed(1)}" y="${y_.toFixed(1)}" class="${cls}"${extra || ""}>${esc(t)}</text>`;
  const F1 = "700 12.5px Sarabun, sans-serif", F2 = "700 12px Sarabun, sans-serif";
  const A0 = N.t1, ac = cy(A0);
  let ns = `<g class="lkn" data-lk="t1"><rect x="${A0.x}" y="${A0.y.toFixed(1)}" width="${A0.w}" height="${A0.h.toFixed(1)}" rx="12" fill="${A0.col}"/>
    ${T(A0.x + A0.w / 2, ac - 14, "บัญชีรับบริจาค", "lkt w", ' text-anchor="middle"')}${T(A0.x + A0.w / 2, ac + 2, "3 บัญชี", "lks w", ' text-anchor="middle"')}${T(A0.x + A0.w / 2, ac + 18, mode === "back" ? `รับกลับ ${M(aBack)}` : `จ่ายออก ${M(aOut)}`, "lks w", ' text-anchor="middle"')}<title>บัญชีรับบริจาค 3 บัญชี · จ่ายไปผู้ต้องหา/กลุ่มที่เกี่ยวข้อง ${fmt(aOut)} บาท · รับกลับ ${fmt(aBack)} บาท</title></g>`, defs = "";
  SK.forEach((k) => { const n = N[k], s = S[k], ph = photoOf(s.name), r = 20, px = n.x + 27, py = cy(n), inT1 = (D.M.get("t1>" + k) || [0])[0], back = sumM((a, b) => b === k && !!AG[a]);
    defs += `<clipPath id="lkc-${k}"><rect x="${px - r * 0.85 + 1.5}" y="${(py - r + 1.5).toFixed(1)}" width="${1.7 * r - 3}" height="${2 * r - 3}" rx="5"/></clipPath>`;   /* รูปบุคคลกรอบสี่เหลี่ยมขอบมน (ผู้ใช้สั่ง 16 ธ.ค. 69) */
    ns += `<g class="lkn" data-lk="${k}"><rect x="${n.x}" y="${n.y.toFixed(1)}" width="${n.w}" height="${n.h}" rx="10" class="lkcard" style="stroke:${n.col}"/>
      <circle cx="${px}" cy="${py.toFixed(1)}" r="${r}" fill="none" stroke="none" pointer-events="none"/><rect x="${px - r * 0.85}" y="${(py - r).toFixed(1)}" width="${1.7 * r}" height="${2 * r}" rx="6" fill="#fff" stroke="${n.col}" stroke-width="2.5"/>${ph ? `<image href="data:image/jpeg;base64,${ph.th}" x="${px - r * 0.85}" y="${(py - r).toFixed(1)}" width="${1.7 * r}" height="${2 * r}" preserveAspectRatio="xMidYMin slice" clip-path="url(#lkc-${k})"/>` : `<circle cx="${px}" cy="${(py - 4).toFixed(1)}" r="6" fill="${n.col}"/><path d="M${px - 10},${(py + 12).toFixed(1)} a10,9 0 0 1 20,0z" fill="${n.col}"/>`}
      <circle cx="${px - 15}" cy="${(py - 15).toFixed(1)}" r="8" fill="${n.col}" stroke="#fff" stroke-width="1.5"/>${T(px - 15, py - 11.5, String(s.no), "lkt", ` text-anchor="middle" style="font-size:10px;fill:${inkOn(n.col)}"`)}
      ${T(n.x + 54, py - 4, fitT(shortName(s.name).split(" ")[0], BW - 62 - 12 * s.charges.length, F1), "lkn1")}${T(n.x + 54, py + 13, fitT(mode === "back" ? `รับโอนกลับ ${M(back)}` : `จากบัญชีรับบริจาค ${M(inT1)}`, BW - 60, "500 11px Sarabun, sans-serif"), "lkn2")}
      ${["F", "C", "M"].filter((q) => s.charges.includes(q)).map((q, i) => `<circle cx="${n.x + BW - 10 - i * 11}" cy="${(n.y + 11).toFixed(1)}" r="4.2" fill="${CHC[q][1]}"><title>${CHC[q][0]}</title></circle>`).join("")}<title>${esc(`ผู้ต้องหาที่ ${s.no} ${s.name}`)}</title></g>`; });
  gOrd.forEach((g) => { const n = N[g], t = AG[g], c = cy(n);
    ns += `<g class="lkn" data-lk="${g}"><rect x="${n.x}" y="${n.y.toFixed(1)}" width="${n.w}" height="${n.h}" rx="10" class="lkcard" style="stroke:${n.col};fill:color-mix(in srgb,${n.col} 12%,var(--card))"/>
      <circle cx="${n.x + 22}" cy="${c.toFixed(1)}" r="15" fill="${n.col}"/>${T(n.x + 22, c + 4, String(t.n), "lkt", ` text-anchor="middle" style="fill:${inkOn(n.col)}"`)}
      ${T(n.x + 44, c - 4, fitT(GRPT[g], CW - 52, F2), "lkn1")}<text x="${n.x + 44}" y="${(c + 13).toFixed(1)}" class="lkn2">รับ ${esc(M(t.tin))}${t.tout >= 1 ? `<tspan fill="#B3261E"> · ← ${esc(M(t.tout))}</tspan>` : ""}</text>
      <title>${esc(`${GRPT[g]} · ${t.n} บัญชี · รับ ${fmt(t.tin)} บาท · โอนกลับ ${fmt(t.tout)} บาท`)}</title></g>`; });
  const hd = `${T(xA, 16, "ต้นทาง", "flh")}${T(xB, 16, `ผู้ต้องหา (${SK.length})`, "flh")}${T(xC, 16, `กลุ่มที่เกี่ยวข้อง (${gOrd.length})`, "flh")}`;
  return { W, H, svg: `<svg class="lk lk2" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs><rect class="lkbg" x="0" y="0" width="${W}" height="${H}" fill="transparent"/>${hd}${es}${ns}<g class="lkl"></g></svg>` };
}
function drawLink() {
  const el = $("#lkBox"); if (!el) return; const D = lkData(LKM), o = linkSvg(D, el.clientWidth || 760);
  el.innerHTML = o.svg + `<button class="ibx sm lkz" type="button" title="ขยายดูเต็มจอ (ซูม / เลื่อนได้)" aria-label="ขยายดูเต็มจอ">${IC("zoom", 15)}</button>`;
  const svg = el.querySelector("svg");
  const show = (id) => {                                                 // ไฮไลต์เส้น/กล่องที่เชื่อมกับ id + ยอดบนเส้น (วางที่ปลายฝั่งตรงข้าม ไม่ให้ป้ายซ้อน)
    svg.classList.toggle("hl", !!id); const nb = new Set(id ? [id] : []), lab = [];
    svg.querySelectorAll(".lke").forEach((g) => { const on = !!id && (g.dataset.a === id || g.dataset.b === id); g.classList.toggle("on", on);
      if (on) { const far = g.dataset.a === id ? "b" : "a"; nb.add(g.dataset[far]); const [x, y] = g.dataset["l" + far].split(",").map(Number); lab.push({ x, y: y - 5, t: g.dataset.v, bk: g.classList.contains("bk") }); } });
    svg.querySelectorAll(".lkn").forEach((n) => n.classList.toggle("on", nb.has(n.dataset.lk)));
    lab.sort((p, q) => p.y - q.y); const put = []; lab.forEach((l) => { put.forEach((p) => { if (Math.abs(p.x - l.x) < 70 && l.y - p.y < 14) l.y = p.y + 14; }); put.push(l); });
    svg.querySelector(".lkl").innerHTML = put.map((l) => `<text x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" text-anchor="middle" class="lkv${l.bk ? " bk" : ""}">${esc(l.t)}</text>`).join(""); };
  show(LKF); lkFocUI(D);
  svg.addEventListener("pointerover", (e) => { const n = e.target.closest(".lkn"); if (n && e.pointerType === "mouse") show(n.dataset.lk); });
  svg.addEventListener("pointerout", (e) => { if (e.target.closest(".lkn") && e.pointerType === "mouse") show(LKF); });
  el.onclick = (e) => { if (e.target.closest(".lkz")) { e.stopPropagation(); return openSvg("แผนผังความเชื่อมโยง", linkSvg(D, 1200).svg, 1200); }
    const ed = e.target.closest(".lke"); if (ed && (!LKF || ed.classList.contains("on"))) { e.stopPropagation(); return lkGo(ed.dataset.a, ed.dataset.b); }
    const n = e.target.closest(".lkn"); e.stopPropagation();
    LKF = n ? (LKF === n.dataset.lk ? "" : n.dataset.lk) : ""; show(LKF); lkFocUI(D); };
}
function lkFocUI(D) {                                                   // ปุ่มของโหนดที่โฟกัส (แถบบน) + ตารางเส้นเงินของโหนด (ใต้ชาร์ต)
  const fb = $("#lkFb"), fp = $("#lkFoc"); if (!fb || !fp) return; const id = LKF;
  if (!id) { fb.innerHTML = ""; fp.innerHTML = ""; return; }
  const S = DB.formal.suspects, gk = new Set(lkGroups(D)), okE = (x) => x === "t1" || !!S[x] || gk.has(x), col = eCol(id), lab = lkName(id);
  fb.innerHTML = `${gTag(col, lab)}${ibx("flow", "วิเคราะห์เส้นเงินทั้งหมดของ " + lab, `data-lkgo="${id}"`)}${S[id] ? ibx("user", "พฤติการณ์รายคน", `data-lksus="${id}"`) : id === "t1" ? ibx("bank", "บทบัญชีรับบริจาค", 'data-lkt1="1"') : ibx("list", "รายละเอียดกลุ่ม (รายบัญชี)", `data-lkgrp="${id}"`)}${ibx("x", "ยกเลิกไฮไลต์", 'data-lkf=""')}`;
  const R = []; D.M.forEach(([v, n], k) => { const [a, b] = k.split(">"); if ((a === id || b === id) && okE(a) && okE(b) && v >= 1) R.push({ a, b, v, n, bk: lkKind(a) === 2 || b === "t1" }); });
  R.sort((p, q) => q.v - p.v); const tin = R.filter((r) => r.b === id).reduce((t, r) => t + r.v, 0), tout = R.filter((r) => r.a === id).reduce((t, r) => t + r.v, 0);
  fp.innerHTML = `<div class="lab">${IC("route", 15)} เส้นเงินของ ${esc(lab)} <small>${R.length} คู่ · รับ ${M(tin)} · จ่าย ${M(tout)}</small></div>
    <div class="tblwrap"><table class="lkft"><tr><th>ผู้โอน</th><th>ผู้รับ</th><th class="n">ยอดเงิน (บาท)</th><th class="n">ครั้ง</th><th data-nos="1"></th></tr>
    ${R.map((r) => `<tr class="click${r.bk ? " bk" : ""}" data-lkgo="${r.a}" data-lkgo2="${r.b}" title="วิเคราะห์เส้นเงินคู่นี้"><td>${gTag(eCol(r.a), lkName(r.a))}</td><td>${gTag(eCol(r.b), lkName(r.b))}${r.bk ? ' <small class="amt-out">โอนกลับ</small>' : ""}</td><td class="n"><b class="${r.bk ? "amt-out" : ""}">${fmt(r.v)}</b></td><td class="n">${fmt0(r.n)}</td><td class="gchev">${IC("flow", 15)}</td></tr>`).join("")}</table></div>`;
}
/* รายละเอียดกลุ่มที่เลือก: การ์ดสรุป + ชาร์ต 3 ชั้น (ต้นทาง → บุคคลในกลุ่ม → โอนกลับเข้าใคร) + กราฟ + ตารางรายบัญชี */
function drawGrp(scroll) {
  const el = $("#grpD"); if (!el) return; if (CH.bGrp) { CH.bGrp.destroy(); delete CH.bGrp; }
  const D = lkData(LKM), A0 = D.AC.get(BRG), t = A0 && D.agg(BRG); if (!t) { el.innerHTML = ""; return; }
  const c = grpCol(BRG), SRC = D.coreL.filter((e) => (t.in[e] || 0) >= 1), DST = D.coreL.filter((e) => (t.out[e] || 0) >= 1), sv = (o) => Object.values(o).reduce((q, v) => q + v, 0);
  const accs = [...A0.entries()].map(([key, a]) => ({ key, lab: D.lab(key), stm: D.stm(key), in: a.in, out: a.out, tin: sv(a.in), tout: sv(a.out) })).sort((a, b) => b.tin + b.tout - (a.tin + a.tout));
  const PM = new Map(); accs.forEach((x) => {                           // รวมหลายบัญชีของคนเดียวกันเป็นกล่องเดียว (ไม่สนคำนำหน้า / ชื่อที่ statement ตัดท้าย)
    const nm = accNm(x.lab).replace(/\s+/g, " ").trim(); let kk = nm.replace(/^(นางสาว|น\.ส\.|นาย|นาง)\s*/, "").replace(/\s+/g, "");
    const k0 = [...PM.keys()].find((k) => k === kk || (Math.min(k.length, kk.length) >= 8 && (k.startsWith(kk) || kk.startsWith(k))));
    if (k0 && kk.length > k0.length) { const o = PM.get(k0); PM.delete(k0); o.nm = nm; PM.set(kk, o); } else if (k0) kk = k0;
    const e = PM.get(kk) || { nm, n: 0, in: {}, out: {}, tin: 0, tout: 0, accs: [] }; e.n++; e.tin += x.tin; e.tout += x.tout; e.accs.push(x);
    Object.entries(x.in).forEach(([k, v]) => (e.in[k] = (e.in[k] || 0) + v)); Object.entries(x.out).forEach(([k, v]) => (e.out[k] = (e.out[k] || 0) + v)); PM.set(kk, e); });
  const top = [...PM.values()].sort((a, b) => b.tin + b.tout - (a.tin + a.tout)), NP = 7, A = top.slice(0, NP), R = top.slice(NP);
  const oth = { nm: `อื่น ๆ (${R.reduce((q, a) => q + a.n, 0)} บัญชี)`, other: 1, n: 0, in: {}, out: {}, tin: 0, tout: 0 };
  R.forEach((a) => { oth.tin += a.tin; oth.tout += a.tout; Object.entries(a.in).forEach(([k, v]) => (oth.in[k] = (oth.in[k] || 0) + v)); Object.entries(a.out).forEach(([k, v]) => (oth.out[k] = (oth.out[k] || 0) + v)); });
  const MID = A.concat(R.length ? [oth] : []);
  const cols = [SRC.map((e) => ({ id: "s" + e, lab: eLab(e), v: t.in[e], col: eCol(e) })), MID.map((a, i) => ({ id: "m" + i, lab: a.other ? a.nm : a.nm + (a.n > 1 ? ` (${a.n})` : ""), tip: a.other ? a.nm : `${a.nm} · ${a.n} บัญชี`, v: Math.max(a.tin, a.tout), vin: a.tin, col: a.other ? "#B0BEC5" : c })),
    DST.map((e) => ({ id: "d" + e, lab: eLab(e), v: t.out[e], col: eCol(e) }))];
  const links = []; MID.forEach((a, i) => { SRC.forEach((e) => { if ((a.in[e] || 0) > 0) links.push({ a: "s" + e, b: "m" + i, v: a.in[e] }); }); DST.forEach((e) => { if ((a.out[e] || 0) > 0) links.push({ a: "m" + i, b: "d" + e, v: a.out[e], col: "#B3261E" }); }); });
  const oS = (o) => D.sum(o, (k) => k !== "t1" && k !== "pan" && k !== "ath"), tags = (o) => Object.entries(o).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]).map(([e, v]) => `<span class="gtag" style="--c:${eCol(e)}" title="${esc(fmt(v))} บาท"><i></i>${esc(eLab(e).replace("ผู้ต้องหาที่ ", "ที่ "))}</span>`).join(" ");
  el.innerHTML = `<div class="card gx grpd" style="--c:${c}"><div class="grpd-h">${gTag(c, GRPT[BRG])}${ibx("less", "ปิด", 'data-grpx="1"')}</div>
    <div class="hero-k sm">${kpiC(M(t.tin), "รับเข้ากลุ่ม", "", c)}${kpiC(M(t.tout), "โอนกลับ", t.tin ? `${(t.tout / t.tin * 100).toFixed(1)}%` : "", "#B3261E")}${kpiC(`${t.n}`, "บัญชี", `มี statement ${t.stm}`, "#00264D")}</div>
    <div class="grpd-f" id="grpF"></div>
    <div class="chartbox" style="height:${Math.max(220, 46 + MID.length * 34)}px"><canvas id="bGrp"></canvas></div>
    ${tbl(["บัญชี", "STM", "จากบัญชีรับบริจาค", "จากผู้ต้องหาที่ 1", "จากผู้ต้องหาที่ 2", "จากผู้ต้องหาอื่น", "โอนกลับ", "กลับเข้า"], accs.map((x) => [labAcc(x.lab), x.stm ? `<span class="badge g">${IC("check", 12)}</span>` : "–", `<span class="amt-in">${M(x.in.t1 || 0)}</span>`, M(x.in.pan || 0), M(x.in.ath || 0), M(oS(x.in)), `<b class="amt-out">${M(x.tout)}</b>`, tags(x.out)]), [2, 3, 4, 5, 6])}</div>`;
  flow3($("#grpF"), cols, links, ["ต้นทาง", "", DST.length ? "โอนกลับเข้า" : ""]);
  const lab = MID.map((a) => (a.other ? "อื่น ๆ" : fitT(a.nm, 150, "600 12px Sarabun, sans-serif")));
  CH.bGrp = new Chart($("#bGrp"), { type: "bar", data: { labels: lab, datasets: SRC.map((e) => ({ label: eLab(e), data: MID.map((a) => (a.in[e] || 0) / 1e6), backgroundColor: eCol(e), stack: "in" })).concat([{ label: "โอนกลับ", data: MID.map((a) => a.tout / 1e6), backgroundColor: "#B3261E", stack: "back" }]) },
    options: { indexAxis: "y", maintainAspectRatio: false, onClick: (ev, els) => { if (!els.length) return; const a = MID[els[0].index], L = a.other ? R.flatMap((p) => p.accs || []) : a.accs || [], host = detHost($("#bGrp").closest(".chartbox"), "bGrp"); host._go = null;
        xtMount(host, { id: "chd-bGrp", title: `บัญชีของ ${a.other ? "อื่น ๆ" : a.nm}`, rows: L, noBar: true, sort0: [[2, -1]], note: "กดแถว = หน้าวิเคราะห์เส้นเงินของบัญชีนั้น (มี statement = บัญชีนั้น ; ไม่มี = ค้นหาเลขบัญชีเป็นคู่โอน)",
          cols: [["บัญชี", (x) => x.lab, "t", (x) => labAcc(x.lab)], ["STM", (x) => (x.stm ? "มี" : ""), "t", (x) => (x.stm ? `<span class="badge g">${IC("check", 12)}</span>` : "–")], ["จากบัญชีรับบริจาค", (x) => x.in.t1 || 0, "a", (x) => `<span class="amt-in">${M(x.in.t1 || 0)}</span>`],
            ["จากผู้ต้องหา", (x) => D.sum(x.in, (q) => q !== "t1"), "a", (x) => M(D.sum(x.in, (q) => q !== "t1"))], ["โอนกลับ", (x) => x.tout, "a", (x) => `<b class="amt-out">${M(x.tout)}</b>`], ["", () => "", "x", () => `<span class="gchev">${IC("route", 15)}</span>`]],
          sum: (Q) => `รับ ${M(Q.reduce((t, x) => t + x.tin, 0))} · โอนกลับ ${M(Q.reduce((t, x) => t + x.tout, 0))}`, post: detPost(false), rowAttr: () => 'class="click"',
          onRow: (x) => { const m = String(x.key).match(/^a(\d+)$/), ai = m ? DB.accounts.findIndex((q) => dg(q.acc) === m[1]) : -1; if (ai >= 0) return anaGo({ accs: [ai] }); const c = String(x.key).startsWith("c") ? DB.cps[+String(x.key).slice(1)] : null; anaGo({}, c ? c[0] || c[1] : (x.lab.match(/^\S+ (\S+)/) || [0, ""])[1]); } });
        detScroll(host); }, plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } }, tooltip: { callbacks: { label: (q) => ` ${q.dataset.label}: ${M(q.raw * 1e6)}` } } }, scales: { x: { stacked: true, ticks: { callback: (v) => v + " ล." } }, y: { stacked: true, ticks: { font: { size: 11 } } } } } });
  if (window.enhance) enhance(el);
  if (scroll) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
}
/* ชาร์ตความเชื่อมโยง 3 คอลัมน์ (ต้นทาง → บุคคลในกลุ่ม → ปลายทางที่โอนกลับ) ; สีเส้น = สีกล่องต้นทาง (เส้นโอนกลับ = แดง) ; จอแคบป้ายวางบนเส้นมีขอบสีพื้น */
function flow3(el, C3, links, hd) {
  if (!el) return; const cw = el.clientWidth || 700, nar = cw < 600, W = Math.max(300, cw), bw = 12, pad = 8;
  const xs = nar ? [4, Math.round(W * 0.4), W - bw - 4] : [Math.round(W * 0.2), Math.round(W * 0.52), Math.round(W * 0.8)];
  const tot = Math.max(1, ...C3.map((c) => c.reduce((q, n) => q + n.v, 0))), nMax = Math.max(1, ...C3.map((c) => c.length));
  const H0 = Math.max(200, nMax * 40), sc = (H0 - pad * (nMax - 1)) / tot, slot = (n) => Math.max(n.h, 28) + pad;
  C3.forEach((col) => col.forEach((n) => (n.h = Math.max(5, n.v * sc))));
  const colH = C3.map((col) => col.reduce((q, n) => q + slot(n), 0)), H = Math.max(...colH) + 30;
  C3.forEach((col, ci) => { let y = 26 + (H - 30 - colH[ci]) / 2; col.forEach((n) => { n.x = xs[ci]; n.y = y; n.oi = y; n.oo = y; y += slot(n); }); });
  const by = {}; C3.flat().forEach((n) => (by[n.id] = n));
  const F1 = "600 12px Sarabun, sans-serif";
  let svg = (hd || []).map((h, ci) => (h && C3[ci].length ? `<text x="${ci === 0 && !nar ? xs[0] + bw : ci === 2 && nar ? xs[2] + bw : xs[ci]}" y="13" text-anchor="${(ci === 0 && !nar) || (ci === 2 && nar) ? "end" : "start"}" class="flh">${esc(h)}</text>` : "")).join("");
  links.forEach((l) => { const a = by[l.a], b = by[l.b]; if (!a || !b) return; const th = Math.max(1, l.v * sc), y0 = a.oo + th / 2, y1 = b.oi + th / 2, x0 = a.x + bw, x1 = b.x, mx = (x0 + x1) / 2; a.oo += th; b.oi += th;
    svg += `<path class="fl" d="M${x0},${y0.toFixed(1)} C${mx},${y0.toFixed(1)} ${mx},${y1.toFixed(1)} ${x1},${y1.toFixed(1)}" stroke="${l.col || a.col}" stroke-width="${th.toFixed(1)}"><title>${esc(a.tip || a.lab)} → ${esc(b.tip || b.lab)} : ${fmt(l.v)} บาท</title></path>`; });
  C3.forEach((col, ci) => col.forEach((n) => {
    const right = ci === 2 && nar, left = ci === 0 && !nar, lx = left || right ? n.x - 6 : n.x + bw + 6, anc = left || right ? "end" : "start";
    const avail = ci === 0 ? (nar ? xs[1] - xs[0] - bw - 14 : xs[0] - 10) : ci === 1 ? xs[2] - xs[1] - bw - 14 : (nar ? xs[2] - xs[1] - 30 : W - xs[2] - bw - 10);
    const halo = ci === 1 || nar ? " flhalo" : "", cy = n.y + n.h / 2;
    svg += `<g><rect x="${n.x}" y="${n.y.toFixed(1)}" width="${bw}" height="${n.h.toFixed(1)}" rx="3" fill="${n.col}"><title>${esc(n.tip || n.lab)}</title></rect><text x="${lx}" y="${(cy - 2).toFixed(1)}" text-anchor="${anc}" class="fl1${halo}">${esc(fitT(n.lab, avail, F1))}</text><text x="${lx}" y="${(cy + 12).toFixed(1)}" text-anchor="${anc}" class="fl2${halo}">${esc(M(n.vin != null ? n.vin : n.v))}</text></g>`; }));
  el.innerHTML = `<svg width="${W}" height="${Math.ceil(H)}" viewBox="0 0 ${W} ${Math.ceil(H)}">${svg}</svg>`;
}

/* ---------- ชี้ชื่อ / รูปบุคคล = การ์ดบทบาท (ผู้ใช้สั่ง 20 พ.ย. 69 "เอาเม้าจี้ให้แสดงรายละเอียด เช่น บทบาทในคดี") ----------
   ข้อมูลบทบาทจากหน้าบุคคล (people() ← แท็บข้อมูลทำผังของชีตชุดทำคดี) จับด้วยเลขบัญชีก่อน แล้วชื่อ (ตัดคำนำหน้า ; ชื่อบัญชีที่ต่อท้ายด้วยชื่อสาขา เช่น "เค พาร์ค" ใช้ชื่อบุคคลที่ขึ้นต้นตรงกัน)
   data-pt = ชื่อ / data-pa = เลขบัญชี / data-ptg = ดัชนีกลุ่ม (รายชื่อบุคคลในกลุ่มที่มีบทบาท) ; มือถือแตะรูปบนหัวกล่องกลุ่มได้ */
let PTI = null;
const ptNorm = (s) => (perOn() ? String(s || "").replace(NK_RK, "") : String(s || "")).replace(/(นางสาว|นาวสาว|นาย|นาง|น\.ส\.|ด\.ญ\.|ด\.ช\.|ว่าที่\s*ร\.[ตอ]\.(หญิง)?|ว่าที่ร้อยตรีหญิง|mr\.?|mrs\.?|miss)\s*/gi, "").replace(/\s+/g, "");   // ตัดคำนำหน้าทุกตำแหน่ง + ช่องว่าง
const ptRole = (p) => !!(p && p.note && !/^[A-Z]{2,6}\s*[\d-]+$/.test(p.note.trim()));                  // มีบทบาทจริง (ไม่ใช่แค่เลขบัญชี เช่นบัญชีรับบริจาค)
function ptIdx() {
  if (PTI && PTI.src === PPL) return PTI; const P = typeof people === "function" ? people() : [], byA = new Map(), byN = [];
  P.forEach((p) => { (p.accs || []).forEach((a) => { const k = dg(a.acc); if (k && !byA.has(k)) byA.set(k, p); }); const k = ptNorm(p.name); if (k) byN.push([k, p]); });
  byN.sort((a, b) => b[0].length - a[0].length); return (PTI = { src: PPL, byA, byN, C: new Map() });
}
const ptCell = (el) => ptText(el.textContent || "");
function ptText(t) {                                                    // ชื่อ / เลขบัญชีในช่องตาราง / กล่องในผัง -> บุคคลที่มีบทบาท (แคชตามข้อความ)
  if (t.length < 4 || t.length > 200) return null; const I = ptIdx(); if (I.C.has(t)) return I.C.get(t); let p = null;
  for (const d of (t.match(/\d[\d-]{8,}\d/g) || []).map(dg)) { const q = I.byA.get(d); if (q) { p = ptRole(q) ? q : 0; break; } }   // เลขบัญชีตรงก่อน (บัญชีที่ไม่ใช่บุคคล = ไม่แสดง)
  if (p === null) { const n = ptNorm(t); let h = null, at = 1e9; for (const x of I.byN) if (x[0].length >= 6) { const i = n.indexOf(x[0]); if (i >= 0 && i < at) { at = i; h = x; } } p = h && ptRole(h[1]) ? h[1] : null; }   // หลายชื่อในข้อความเดียว = ชื่อที่ขึ้นก่อน (ชื่อของกล่อง / ผู้โอน) ไม่ใช่ชื่อที่ยาวกว่า
  p = p || null; I.C.set(t, p); return p;
}
function ptFind(name, acc) { const I = ptIdx(), a = dg(acc || ""); if (a && I.byA.has(a)) { const p = I.byA.get(a); if (p.note || p.img) return p; } const k = ptNorm(name || ""); if (!k) return null;
  const h = I.byN.find(([n]) => n === k) || I.byN.find(([n]) => n.length >= 6 && (k.startsWith(n) || n.startsWith(k))); return h ? h[1] : null; }
/* บทบาทแบบย่อในการ์ดเมื่อชี้ (ผู้ใช้สั่ง 11 ธ.ค. 69 "ไม่ต้องมากขนาดนี้ ให้แสดงแบบเว็บคดีต้นแบบ ที่บอกว่ามีฐานะอะไร เกี่ยวข้องอย่างไร") :
   บันทึกสั้น (≤ PT_MAX) แสดงตามเดิม ; บันทึกยาว (เช่น บุคคลตามข่าวที่มีผลเทียบ statement ต่อท้าย) = ประโยคแรกก่อน " — " / " ; " / " · " นอกวงเล็บ
   + คงคำ "(ตามข่าว)" ; รายละเอียดเต็มอยู่หน้าบุคคล */
const PT_MAX = 150;
function ptShort(t) {
  t = String(t || "").trim(); if (t.length <= PT_MAX) return t;
  let o = "", d = 0; const s = t.split(/\s+—\s+|\n/)[0];
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "(") d++; else if (c === ")") d = Math.max(0, d - 1); if (!d && (s.startsWith(" ; ", i) || s.startsWith(" · ", i))) break; o += c; }
  o = o.trim(); if (o.length > PT_MAX) o = o.slice(0, PT_MAX - 2).replace(/\s+\S*$/, "") + " …";
  if (/ตามข่าว/.test(t) && !/ตามข่าว/.test(o)) o += " (ตามข่าว)"; return o;
}
function ptCard(p, nm) { const cat = (DB.pcats || []).find((c) => c[0] === p.cat), rl = typeof witRoleH === "function" && p.w ? witRoleH(p.w) : "";
  return `<div class="pth">${p.img ? `<img alt="" src="data:image/jpeg;base64,${p.img.th}">` : `<span class="ph">${IC(p.org ? "build" : "user", 22)}</span>`}<div><b>${esc(p.name || nm)}</b>${rl ? `<span class="ptr">${rl}</span>` : ""}${cat ? `<small><i style="background:${cat[2]}"></i>${esc(cat[1])}</small>` : ""}</div></div>${p.note ? `<div class="ptn">${esc(ptShort(p.note))}</div>` : '<div class="ptn muted">ไม่มีบันทึกบทบาทในชีตชุดทำคดี</div>'}${(p.accs || []).length ? `<div class="pta">${IC("bank", 12)} ${p.accs.length} บัญชี</div>` : ""}${window.ppOpen && window.ppOn && ppOn() ? `<button type="button" class="p1go" data-p1n="${esc(p.name)}">ดูรายละเอียดบุคคล ›</button>` : ""}`; }
function ptShow(el, pp) {
  let html = "";
  if (pp) html = ptCard(pp, pp.name);
  else if (el.dataset.ptg != null) { const g = +el.dataset.ptg, seen = new Set(), L = [];
    (ACC_ROWS ? ACC_ROWS.rows : []).filter((r) => r.g === g).forEach((r) => { const p = ptFind(r.name, r.acc); if (p && p.note && !seen.has(p.name)) { seen.add(p.name); L.push(p); } });
    if (!L.length) return ptHide(); html = `<div class="ptl">${L.slice(0, 12).map((p) => `<div><b>${esc(p.name)}</b><span>${esc(p.note.split("\n")[0])}</span></div>`).join("")}${L.length > 12 ? `<div class="muted">+ อีก ${L.length - 12} คน</div>` : ""}</div>`; }
  else { const p = ptFind(el.dataset.pt, el.dataset.pa); if (!p) return ptHide(); html = ptCard(p, el.dataset.pt); }
  let d = document.getElementById("ptip"); if (!d) { d = document.createElement("div"); d.id = "ptip"; document.body.appendChild(d); }
  d.innerHTML = html; d.hidden = false; const r = el.getBoundingClientRect(), w = Math.min(320, innerWidth - 24); d.style.width = w + "px";
  d.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left)) + "px"; const below = r.bottom + 8 + d.offsetHeight < innerHeight; d.style.top = (below ? r.bottom + 8 : r.top - d.offsetHeight - 8) + scrollY + "px"; d._el = el; d._sy = scrollY;
}
function ptHide() { const d = document.getElementById("ptip"); if (d) d.hidden = true; }
/* ทุกตาราง (ผู้ใช้สั่ง 20 พ.ย. 69 "ทำการ์ดบทบาทแบบนี้ชื่อบุคคลกับทุกตาราง"): ชี้ช่องตารางที่มีชื่อ / เลขบัญชีของบุคคลที่มีบทบาท = การ์ดเดียวกัน (ไม่ต้องใส่ data-pt ทีละตาราง) */
const PT_TD = "#main td, #modal td, .chdet td";
document.addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse") return; const el = e.target.closest("[data-pt],[data-ptg]"); if (el) return ptShow(el);
  const td = e.target.closest(PT_TD); if (!td) { const d0 = document.getElementById("ptip"), g = ptSvgG(e.target, e.clientX, e.clientY); if (g) { if (!(d0 && !d0.hidden && d0._el === g.el)) { ptShow(g.el, g.p); document.getElementById("ptip")._sv = g.el; } } else if (d0 && !d0.hidden && d0._sv && d0._sv === d0._el && !e.target.closest("#ptip")) ptHide(); return; }
  if (td.closest("#ptip") || !DB) return; const d = document.getElementById("ptip"); if (d && !d.hidden && d._el === td) return;
  const p = ptCell(td); if (p) { td.classList.add("ptok"); ptShow(td, p); } else if (d && !d.hidden && d._sv && d._sv === d._el) ptHide(); });
/* กล่องในชาร์ต SVG (ผู้ใช้สั่ง 10 ธ.ค. 69 "ตัวละครที่เกี่ยวข้องกับชื่อบัญชี เอาเมาส์จี้แล้วแสดง … แบบคดีบุ๋ม") : ไล่จากจุดที่ชี้ขึ้นไปหากลุ่ม g ที่ข้อความสั้น (ชื่อ / เลขบัญชีของกล่องเดียว) แล้วจับบุคคลด้วย ptCell */
function ptSvgG(t, x, y) {
  /* การ์ดเป็นของ "กล่องที่อยู่ใต้เมาส์" เท่านั้น (ผู้ใช้แจ้ง 14 ธ.ค. 69 "เอาเม้าจี้ขึ้นชื่อมั่วไม่ตรงกับที่เม้าชี้ และดิ้นไปอยู่จุดอื่น") : 1 กลุ่มอาจมีหลายกล่อง (แท็บตามเวลา 1 แถว = ผู้โอน + ผู้รับ)
     → ใช้เฉพาะข้อความในกล่องที่เมาส์ทับ และวางการ์ดติดกล่องนั้น ; เมาส์อยู่บนเส้น / ที่ว่าง = ไม่ขึ้นการ์ด */
  if (typeof DB === "undefined" || !DB || !t.closest || !t.closest("#main svg, #modal svg") || t.closest(".bqlt")) return null;   // .bqlt = เกจก้อนเงิน มีการ์ดของตัวเอง
  const on = (q) => x >= q.left - 2 && x <= q.right + 2 && y >= q.top - 2 && y <= q.bottom + 2;
  for (let g = t.closest("g"); g && g.tagName.toLowerCase() === "g"; g = g.parentElement && g.parentElement.closest("g")) {
    const T = [...g.querySelectorAll("text")], L = T.reduce((n, e) => n + (e.textContent || "").length, 0); if (L > 420) break; if (L < 4) continue;
    const B = [...g.querySelectorAll("rect")].filter((b) => { const f = b.getAttribute("fill"), o = b.getAttribute("fill-opacity"); return f !== "none" && f !== "transparent" && !(o !== null && +o < 0.02) && !b.closest("clipPath,defs"); }).map((b) => [b, b.getBoundingClientRect()]).filter(([, q]) => q.width >= 56 && q.width <= 480 && q.height >= 18 && q.height <= 280);
    if (B.length) { const H = B.filter(([, q]) => on(q)).sort((a, b) => b[1].width * b[1].height - a[1].width * a[1].height)[0]; if (!H) return null;   // มีกล่องในกลุ่ม แต่เมาส์ไม่ได้อยู่บนกล่องใด
      const tt = B.length === 1 ? g.querySelector(":scope > title") : null, p = ptText(T.filter((e) => { const q = e.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2; return cx >= H[1].left - 1 && cx <= H[1].right + 1 && cy >= H[1].top - 1 && cy <= H[1].bottom + 1; }).map((e) => e.textContent).join(" ")) || (tt ? ptText(tt.textContent) : null); return p ? { el: H[0], p } : null; }
    if (L > 220) break; const p = ptText(T.map((e) => e.textContent).join(" ")); if (!p) continue;                                                            // ไม่มีกล่อง (วงกลมรูปบุคคล + ชื่อใต้รูป)
    const q = g.getBoundingClientRect(); return q.width <= 360 && q.height <= 260 ? { el: g, p } : null;
  }
  return null;
}
document.addEventListener("pointerout", (e) => { if (e.pointerType !== "mouse") return; const el = e.target.closest("[data-pt],[data-ptg],td.ptok"); if (el && !el.contains(e.relatedTarget)) ptHide(); else if (!e.relatedTarget) { const d = document.getElementById("ptip"); if (d && d._sv && d._sv === d._el) ptHide(); } });
/* มือถือ (ผู้ใช้สั่ง 20 พ.ย. 69 "ทำให้มือถือกดดูการ์ดบทบาทได้ด้วย"): ช่องตารางที่มีบุคคลที่มีบทบาท = ปุ่มรูปคนเล็ก (.ptb) ท้ายช่อง แตะ = การ์ด (ไม่ไปกระตุ้นการกดแถว) ;
   กดค้างที่ช่องนั้น ~0.45 วินาที = การ์ดเช่นกัน ; แตะที่อื่น / เลื่อนจอ = ปิด ; สแกนเฉพาะช่องใหม่ (data-ptx) เมื่อหน้า/ตารางเปลี่ยน */
const PT_TOUCH = matchMedia("(hover:none)");
let PTB_T = 0, PT_LP = null, PT_SUP = 0;
function ptBadges() {
  if (!PT_TOUCH.matches || typeof DB === "undefined" || !DB) return;
  document.querySelectorAll(PT_TD.split(",").map((x) => x.trim() + ":not([data-ptx])").join(",")).forEach((td) => { td.dataset.ptx = "1"; if (td.querySelector(".ptb")) return; const p = ptCell(td); if (!p) return;
    td.classList.add("ptok"); const tr = td.parentElement; if (tr) { tr._ptp = tr._ptp || new Set(); if (tr._ptp.has(p.name)) return; tr._ptp.add(p.name); }   // 1 ปุ่มต่อบุคคลต่อแถว (เลขบัญชี + ชื่อในแถวเดียวกัน = ปุ่มเดียว ; กดค้างได้ทั้งสองช่อง)
    td.insertAdjacentHTML("beforeend", `<button class="ptb" type="button" aria-label="บทบาท ${esc(p.name)}" title="บทบาท">${IC("user", 12)}</button>`); });
}
new MutationObserver(() => { if (!PT_TOUCH.matches) return; clearTimeout(PTB_T); PTB_T = setTimeout(ptBadges, 160); }).observe(document.body, { childList: true, subtree: true });
const ptToggle = (el, p) => { const d = document.getElementById("ptip"); if (d && !d.hidden && d._el === el) return ptHide(); ptShow(el, p); };
document.addEventListener("click", (e) => {
  if (PT_SUP && Date.now() - PT_SUP < 700) { PT_SUP = 0; e.stopPropagation(); e.preventDefault(); return; }   // กดค้างแล้วปล่อย = ไม่นับเป็นการแตะแถว
  const b = e.target.closest(".ptb"); if (b) { e.stopPropagation(); e.preventDefault(); const td = b.closest("td"), p = td && ptCell(td); if (p) ptToggle(td, p); return; }
  const el = e.target.closest(".ghd [data-pt], .ghd [data-ptg]"); if (el && PT_TOUCH.matches) { e.stopPropagation(); return ptToggle(el); }
  if (!e.target.closest("#ptip")) ptHide(); }, true);
document.addEventListener("touchstart", (e) => { const td = e.target.closest("td.ptok"); clearTimeout(PT_LP); if (!td) return; const t = e.touches[0], x0 = t.clientX, y0 = t.clientY;
  PT_LP = setTimeout(() => { const p = ptCell(td); if (p) { PT_SUP = Date.now(); ptShow(td, p); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e2) { } } }, 450);
  td._lp = [x0, y0]; }, { passive: true });
document.addEventListener("touchmove", (e) => { const td = e.target.closest("td.ptok"); if (!td || !td._lp) return clearTimeout(PT_LP); const t = e.touches[0]; if (Math.abs(t.clientX - td._lp[0]) > 8 || Math.abs(t.clientY - td._lp[1]) > 8) clearTimeout(PT_LP); }, { passive: true });
document.addEventListener("touchend", () => clearTimeout(PT_LP), { passive: true });
document.addEventListener("contextmenu", (e) => { if (PT_SUP && Date.now() - PT_SUP < 1500 && e.target.closest("td.ptok")) e.preventDefault(); });
addEventListener("scroll", () => { const d = document.getElementById("ptip"); if (d && !d.hidden && Math.abs(scrollY - (d._sy || 0)) > 40) ptHide(); }, { passive: true });   // เลื่อนเกิน 40 px จึงปิด (มือถือมีเลื่อนเล็กน้อยตอนแตะ)

/* ---------- หุบ / ขยายแถบเมนูด้านซ้าย (จอคอม ; ผู้ใช้สั่ง 24 พ.ย. 69 ตามแบบเว็บเคสอื่น) — จำค่าไว้ในเครื่อง ---------- */
// ปุ่มหุบ-ขยาย = แถวบนสุดของแถบข้าง แบบแถบแท็บแนวตั้งของ Chrome (ผู้ใช้สั่ง 4 ธ.ค. 69 ; แทนปุ่มวงกลมลอยที่ขอบแถบ)
function tgTitle() { const b = document.querySelector(".side-tg"); if (!b) return; const t = document.body.classList.contains("nav-mini") ? "ขยายแถบข้างค้างไว้" : "หุบแถบข้าง"; b.title = t; b.setAttribute("aria-label", t); }   // ข้อ G2: ไอคอนอย่างเดียว ชี้แล้วบอกชื่อ
function navToggle() {
  document.body.classList.remove("nav-peek");
  const m = document.body.classList.toggle("nav-mini"); try { localStorage.setItem("cib_nav_mini", m ? "1" : ""); } catch (e) { }
  const f = document.getElementById("navFly"); if (f) { f.classList.remove("on"); f.hidden = true; }
  tgTitle();
  [60, 380].forEach((t) => setTimeout(() => dispatchEvent(new Event("resize")), t));
}
(function navMini() {
  let mini = false; try { const v = localStorage.getItem("cib_nav_mini"); mini = v === "1" || (v == null && PERN()); } catch (e) { }   /* per : ยังไม่เคยตั้ง = หุบเป็นแถบไอคอน ชี้แล้วกาง (ข้อ A3) ; ปุ่มบนสุดของแถบ = กางค้าง */
  document.body.classList.toggle("nav-mini", mini);
  // แถบแบบหุบ: ชี้แล้วขยายทับเนื้อหาชั่วคราว (แบบแถบแท็บแนวตั้ง Chrome ; ผู้ใช้สั่ง 4 ธ.ค. 69) — เอาเมาส์ออก = หุบกลับ ; แทนป้ายลอย navFly
  const side = document.getElementById("tabs"); if (!side) return; let pt = 0;
  const can = () => document.body.classList.contains("nav-mini") && innerWidth >= 1100;
  const peek = (on, ms) => { clearTimeout(pt); pt = setTimeout(() => document.body.classList.toggle("nav-peek", on && can()), ms); };
  side.addEventListener("mouseenter", () => can() && peek(true, 140));
  side.addEventListener("mouseleave", () => peek(false, 260));
  side.addEventListener("focusin", () => can() && peek(true, 0));
  side.addEventListener("focusout", (e) => { if (!side.contains(e.relatedTarget)) peek(false, 0); });
})();

/* ---------- ป้ายลอยของแถบเมนูแบบหุบ (จอคอม ; 3 ธ.ค. 69) : ชี้ไอคอน = ชื่อหน้า + ตัวเลขสรุป + หน้าย่อย (กดได้) ; แถบขยาย = ตัวเลขสรุปใน title ---------- */
function navFly(nav) {
  if (document.getElementById("navFly")) return;
  const f = document.createElement("div"); f.id = "navFly"; f.className = "navfly"; f.hidden = true; document.body.appendChild(f);
  const side = $("#tabs"); let cur = null, tm = 0;
  const mini = () => false;   // แถบหุบใช้ "ชี้แล้วขยาย" (nav-peek) แทนป้ายลอยแล้ว (4 ธ.ค. 69)
  const hide = () => { clearTimeout(tm); cur = null; f.classList.remove("on"); tm = setTimeout(() => { if (!cur) f.hidden = true; }, 200); };
  const sb = (x, kid) => `<button data-sgo="${x.go}" class="${x.on ? "on" : ""}">${kid ? `<span class="no">${x.no}</span>` : IC(x.ic, 15)}<span>${esc(x.l)}</span></button>`;
  const show = (b) => {
    clearTimeout(tm); if (cur === b) return; cur = b;
    const k = b.dataset.t || "", sm = $("small", b), lb = $(".tx span", b), subs = k && SUBS[k] ? SUBS[k]() : [];
    f.innerHTML = `<div class="nf-h"><b>${esc(lb ? lb.textContent : "")}</b>${sm && sm.textContent ? `<small>${esc(sm.textContent)}</small>` : ""}</div>` +
      (subs.length ? `<div class="nf-s">${subs.map((x) => sb(x) + (x.kids ? `<div class="side-sub3">${x.kids.map((c) => sb(c, 1)).join("")}</div>` : "")).join("")}</div>` : "");
    f.hidden = false; const r = b.getBoundingClientRect(), hh = f.offsetHeight;
    f.style.top = Math.round(Math.max(68, Math.min(r.top + r.height / 2 - Math.min(hh / 2, 27), innerHeight - hh - 10))) + "px";
    setTimeout(() => { if (cur === b) f.classList.add("on"); }, 16);
  };
  side.addEventListener("mouseover", (e) => { const b = e.target.closest("button[data-t], button[data-x]"); if (!b) return;
    if (!mini()) { const sm = $("small", b); if (sm && sm.textContent) b.title = sm.textContent; return; }   // แถบขยาย: ตัวเลขสรุปอยู่ใน title (ไม่แสดงใต้ชื่อเมนูแล้ว)
    b.removeAttribute("title"); show(b); });
  side.addEventListener("focusin", (e) => { if (!mini()) return; const b = e.target.closest("button[data-t], button[data-x]"); if (b && b.matches(":focus-visible")) show(b); });
  side.addEventListener("mouseleave", () => { clearTimeout(tm); tm = setTimeout(hide, 150); });
  side.addEventListener("scroll", () => { if (cur) hide(); }, { passive: true });
  side.addEventListener("click", () => { if (cur) hide(); });
  f.addEventListener("mouseenter", () => clearTimeout(tm)); f.addEventListener("mouseleave", hide);
  f.onclick = (e) => { if (!e.target.closest("button")) return; nav(e); hide(); };
  addEventListener("keydown", (e) => { if (e.key === "Escape" && cur) hide(); });
}

/* ---------- ขอ statement (ผู้ใช้สั่ง 2 ธ.ค. 69 ; รวมเป็นตารางเดียว 2 ธ.ค. 69 บ่าย) ----------
   ตารางเดียว = ทุกบัญชีในตารางบัญชี (accRows : แท็บคุมบัญชี + บัญชีที่มี statement + แท็บอายัด) + บัญชีที่ควรขอ statement (DB.formal.pending) ที่ยังไม่มีแถว ; 1 แถวต่อเลขบัญชี
   เรียงตามขั้น STG: เลขไม่ครบ -> ยังไม่ขอ -> ขอแล้ว -> ได้แล้ว รอนำเข้า -> อยู่ในระบบวิเคราะห์ ; ในขั้นเดียวกัน บัญชีที่ควรขอขึ้นก่อน (ตามลำดับ) แล้วยอดรับมากไปน้อย
   ยอดรับ: บัญชีที่ควรขอใช้ค่าจากข้อมูลสรุปทางการ ; บัญชีอื่นคำนวณจากรายการใน statement ฝั่งผู้โอน (บัญชีรับบริจาค / บัญชีผู้ต้องหา) ; แสดงในหน้า บัญชี / บุคคล › ตารางบัญชี (pAccTable ใน app.js ; รวมเป็นตารางเดียวกับตารางบัญชี 3 ธ.ค. 69 — ไม่มีหน้า / แท็บแยกแล้ว) */
const STG = [["mask", "เลขบัญชีไม่ครบ", smc("gry", "#6D4C41"), "hash", ""], ["todo", "ยังไม่ขอ", smc("gry", "#B3261E"), "warn", smk("", "r")], ["wait", "ขอแล้ว รอผล", smc("yel", "#E0A800"), "cal", "y"], ["got", "ได้แล้ว รอนำเข้า", smc("grn", "#1565C0"), "clock", smk("g", "")], ["done", "อยู่ในระบบวิเคราะห์", smc("grn", "#1B7A4A"), "check", "g"]];
function stmRows() {
  const X = DB.formal, P = (X && X.pending) || [], AD = LS.get("cib_teamadd") || {}, AR = accRows(), SO = Object.fromEntries(STG.map((s, i) => [s[0], i]));
  const susA = new Set(); if (X) susKeys().forEach((k) => (X.suspects[k].accounts || []).forEach((a) => susA.add(dg(a.acc))));
  const susI = new Set(DB.accounts.map((a, i) => (susA.has(dg(a.acc)) && !AR.T1.has(i) ? i : -1)).filter((i) => i >= 0));
  const cpA = DB.cps.map((c) => dg(c[0])), lastM = new Map();
  DB.tx.forEach((r) => { if (IN_K.includes(r[2])) return; const k = cpA[r[4]]; if (k && (AR.T1.has(r[0]) || susI.has(r[0])) && !(lastM.get(k) >= r[1])) lastM.set(k, r[1]); });
  const pk = (x) => { const m = String(x.acc).match(/^(\S+) (\S+) (.+)$/) || [0, "", x.acc, ""]; return { bank: m[1], acc: m[2], name: m[3], k: dg(m[2]), mask: /x/i.test(m[2]) }; };
  const PM = new Map(), used = new Set(); P.forEach((x, i) => { const o = pk(x); if (!o.mask && o.k) PM.set(o.k, { x, i }); });
  const gN = (g) => (DB.groups[g] ? DB.groups[g][1].split(" (")[0] : "อื่น ๆ"), gC = (g) => (DB.groups[g] ? DB.groups[g][2] : "#90A4AE");
  const R = AR.rows.map((r) => { const p = PM.get(r.k), sa = r.sa, sd = (r.sheet && r.sheet.data) || (sa ? (sa.stm === "ได้แล้ว" ? "ได้แล้ว (ชีตบัญชีผู้ต้องหา)" : sa.letter ? `ขอแล้ว (หนังสือ ${sa.letter})` : "") : ""), inSys = r.ai >= 0 || !!r.cc; if (p) used.add(p.i);
    const stg = inSys ? "done" : /x/i.test(r.acc) ? "mask" : /ได้แล้ว/.test(sd) ? "got" : !sd || /ยังไม่/.test(sd) ? "todo" : "wait";
    const sus = Object.entries((r.x && r.x.by) || {}).reduce((s, [ai, v]) => s + (susI.has(+ai) ? v : 0), 0), lm = lastM.get(r.k);
    return { k: r.k, bank: r.bank || "", acc: r.acc, name: r.name || "", gl: gN(r.g), gc: (typeof pcColN === "function" && pcColN(r.name, r.acc)) || gC(r.g), stg, row: r, inSheet: !!r.sheet, added: AD[r.k],
      stx: r.cc ? r.st : inSys ? "" : sd || (r.sheet ? "อยู่ในแท็บคุมบัญชี · ยังไม่ขอ" : ""), rank: p ? p.i + 1 : 0, t1: p ? p.x.t1 : (r.x && r.x.t1) || 0, sus: p ? p.x.sus : sus,
      last: p ? p.x.last : lm != null ? min2iso(lm).slice(0, 10) : "", ref: r.sheet ? r.sheet.ref || "" : "",
      det: [r.sheet && r.sheet.ref ? "หนังสือ " + r.sheet.ref : "", r.sheet && r.sheet.wd ? "ถอนเงิน: " + r.sheet.wd : "", r.sheet ? r.sheet.note : "", r.fz ? `อายัด ${fmt(r.fz.amt)} บาท` : "",
        sa ? [sa.letter ? `หนังสือ ${sa.letter}${sa.date ? " ลงวันที่ " + sa.date : ""}` : "", sa.ans ? "หนังสือตอบ: " + sa.ans : "", sa.open ? "คำขอเปิดบัญชี: " + sa.open : "", sa.stm ? "Statement: " + sa.stm : "", sa.sus ? "ผู้ต้องหา: " + sa.sus : "", sa.note].filter(Boolean).join(" · ") + " (ชีตบัญชีผู้ต้องหา)" : ""].filter(Boolean).join(" · ") }; });
  P.forEach((x, i) => { if (used.has(i)) return; const o = pk(x), c = ENTC[x.ent] || "#90A4AE", gi = DB.groups.findIndex((g) => g[0] === x.ent);   // บัญชีที่ควรขอ ซึ่งยังไม่มีแถวในตารางบัญชี (รวมเลขบัญชีไม่ครบ)
    R.push({ k: o.mask ? "" : o.k, bank: o.bank, acc: o.acc, name: o.name, gi, gl: gi >= 0 ? gN(gi) : X.suspects[x.ent] ? `ผู้ต้องหาที่ ${X.suspects[x.ent].no}` : (X.ent[x.ent] || x.ent || "อื่น ๆ"), gc: gi >= 0 ? gC(gi) : c, stg: o.mask ? "mask" : "todo", row: null, inSheet: false,
      added: o.mask ? null : AD[o.k], stx: o.mask ? "statement แสดงเลขบัญชีไม่ครบ ต้องหาเลขเต็มก่อน" : "", rank: i + 1, t1: x.t1, sus: x.sus, last: x.last, ref: "", det: "" }); });
  return R.sort((a, b) => SO[a.stg] - SO[b.stg] || (a.rank || 999) - (b.rank || 999) || (b.t1 + b.sus) - (a.t1 + a.sus) || String(a.name).localeCompare(String(b.name), "th"));
}

/* วาดหน้าใหม่ทั้งหน้า (สลับเลขย่อ / ซ่อนบัญชี ฯลฯ) ขณะดูผังเต็มจอ = คงเต็มจอ + ตำแหน่งเลื่อน (ผู้ใช้แจ้ง 13 ธ.ค. 69 "เวลากดเต็มจอแล้วไปเลือกดูเลขย่อ หรือเต็ม มีบัคครับ เด้งออก หรือปรับไม่ได้") */
function fsKeep(fn) {
  const t = TAB, $q = (s) => document.querySelector(s), av = $q("#avR.bqfs"), fl = !!$q(".flws.flfs"), I = "#avR .bqfl,#avR .avkch1,#avR .avsq,.flws.flfs #flow", a = $q(I), p = (av || fl) && a ? [a.scrollLeft, a.scrollTop] : null;
  if (window.chf) chf.tab(); fn(); if (window.lvFsOn && lvFsOn() && TAB !== "ana") lvFsOff(); if (TAB !== t) { document.body.classList.remove("flfsb"); return; }
  if (av) { const b = $q("#avR"); if (b && !b.classList.contains("bqfs")) { b.classList.add("bqfs"); if (typeof avShow === "function") avShow(); } }
  if (fl && !$q(".flws.flfs")) { if ($q(".flws") && typeof flFs === "function") { const m = flFs._m; flFs(); flFs._m = m; } else document.body.classList.remove("flfsb"); }
  if (p) { const b = $q(I); if (b) { b.scrollLeft = p[0]; b.scrollTop = p[1]; } }
}
if (typeof render === "function") { const r0 = render; render = function () { fsKeep(() => r0.apply(this, arguments)); }; }
window.monFlip = () => { PREF.money = (PREF.money || "full") === "full" ? "m" : "full"; savePref(); monBtnSync(); if (DB) render(); toast(PREF.money === "full" ? "ตัวเลขเงินแบบเต็ม" : "ตัวเลขเงินแบบย่อ (k / m)"); };
/* ปุ่มสลับตัวเลขเงิน เต็ม ⇄ ย่อ (k / m) บนแถบหัว — ใช้ทั้งระบบ (ผู้ใช้สั่ง 11 ธ.ค. 69) */
function monBtnSync() {
  const pb = document.getElementById("prefBtn"); if (!pb) return;
  let b = document.getElementById("monBtn");
  if (!b) { b = document.createElement("button"); b.id = "monBtn"; b.type = "button"; b.className = "ib monb";
    b.onclick = () => monFlip();
    pb.before(b); }
  const full = (PREF.money || "full") === "full";
  b.innerHTML = `<span>${full ? "1,250,000" : "1.25m"}</span>`;
  b.title = full ? "ตัวเลขเงินแบบเต็ม — กด = ย่อ (หลักหมื่น–แสน = k / ล้านขึ้นไป = m)" : "ตัวเลขเงินแบบย่อ — กด = แสดงเต็ม";
  b.setAttribute("aria-label", b.title); b.classList.toggle("on", !full);
}
