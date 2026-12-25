/* วิเคราะห์ความเชื่อมโยงจากกล่องที่เลือกในชาร์ตเส้นเงิน (แบบ i2 Select / Analyse) — ผู้ใช้เลือกแบบ 7 ธ.ค. 69
   - กดกล่อง = เลือกเสมอ (Ctrl / Shift หรือเปิด "เลือกหลายกล่อง" = เลือกเพิ่ม) ; คลี่ทอด = ปุ่ม ▾ หน้าชื่อกล่อง / ดับเบิลคลิก (app.js)
   - ผล = ไฮไลต์ในชาร์ต (กล่อง / เส้นที่พบเด่น ที่เหลือจาง) + แผงข้าง (รายการ + Excel ; กดแถว = ตารางรายการครบทุกแถว)
   - คำสั่ง (ริบบอน แท็บ วิเคราะห์) : เชื่อมโยงโดยตรง / คู่โอนร่วม / เส้นทาง / เครือข่ายเชื่อมต่อ / จุดรวมเงิน / เชื่อมโยงมากสุด / ช่วงเวลาที่เคลื่อนไหว / ขยายการเลือก / กรองตามที่เลือก
   กราฟ = nvGraph ของ netview.js (ใช้ร่วม อ่านอย่างเดียว) ตามช่วงวันที่ + ยอดขั้นต่ำของหน้าวิเคราะห์ : ทุกบัญชีในระบบ ไม่จำกัดตามตัวกรองบัญชี / คู่โอน
   1 กล่อง = 1 ชุดบัญชี (กล่องกลุ่ม = ทุกบัญชีของกลุ่มนั้น) ; ไม่ได้เลือกกล่อง = ใช้บัญชีตามตัวกรองบัญชีของหน้า
   ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่บทบาทของบุคคล ; ห้ามเขียนชื่อบุคคล / ชื่อคดีในไฟล์นี้ (ไฟล์สาธารณะ) — ป้ายทั้งหมดมาจากข้อมูลที่เข้ารหัส */
const LA_SKIPG = ["cash", "noacc", "don"], LA_EMAX = 12, LA_PCAP = 3000, LA_STEP = 2e6, LA_CHIPS = 8, LA_TOP = 20;
const LA = { sel: new Map(), multi: !!(window.matchMedia && matchMedia("(hover:none)").matches), res: null, hit: null, G: null, kind: "", tabbed: false, wide: false, go: null,
  opt: { K: 3, und: false, tm: true, gap: 0, skip: true, scope: "all", rank: "hub", bk: "auto" } };
Object.assign(ICP, {
  laSel: '<path d="M5 3l14 8-6.2 1.8L11 19z"/>',
  laMul: '<rect x="3" y="3" width="11" height="11" rx="2"/><path d="M10 17.5V19a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1.5"/><path d="M8.5 6v5M6 8.5h5"/>',
  laAll: '<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 3"/><path d="M8 12l3 3 5-6"/>',
  laClr: '<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 3"/><path d="M9 9l6 6M15 9l-6 6"/>',
  laExp: '<circle cx="12" cy="12" r="2.8"/><path d="M12 9V3M12 21v-6M9 12H3M21 12h-6M9.8 5.2L12 3l2.2 2.2M9.8 18.8L12 21l2.2-2.2M5.2 9.8L3 12l2.2 2.2M18.8 9.8L21 12l-2.2 2.2"/>',
  laDir: '<circle cx="5" cy="12" r="2.6"/><circle cx="19" cy="12" r="2.6"/><path d="M7.6 12h8.8M13.6 9l3 3-3 3"/>',
  laCom: '<circle cx="5" cy="6" r="2.4"/><circle cx="5" cy="18" r="2.4"/><circle cx="18.5" cy="12" r="2.8"/><path d="M7.2 7l8.6 3.9M7.2 17l8.6-3.9"/>',
  laPath: '<circle cx="4.5" cy="18" r="2.2"/><circle cx="12" cy="6" r="2.2"/><circle cx="19.5" cy="18" r="2.2"/><path d="M5.7 16.1l5.1-8.2M13.2 7.9l5.1 8.2"/>',
  laNet: '<circle cx="12" cy="4.5" r="2"/><circle cx="4.5" cy="12" r="2"/><circle cx="19.5" cy="12" r="2"/><circle cx="12" cy="19.5" r="2"/><path d="M10.6 6L6 10.6M13.4 6l4.6 4.6M6 13.4l4.6 4.6M18 13.4L13.4 18M6.5 12h11"/>',
  laHub: '<circle cx="12" cy="12" r="3.2"/><path d="M3 5l6.3 4.7M3 19l6.3-4.7M21 5l-6.3 4.7M21 19l-6.3-4.7M3 12h5.6"/>',
  laDeg: '<circle cx="12" cy="12" r="2.6"/><circle cx="4" cy="5.5" r="1.6"/><circle cx="20" cy="5.5" r="1.6"/><circle cx="4" cy="18.5" r="1.6"/><circle cx="20" cy="18.5" r="1.6"/><circle cx="12" cy="3" r="1.6"/><path d="M5.3 6.6l4.6 3.7M18.7 6.6l-4.6 3.7M5.3 17.4l4.6-3.7M18.7 17.4l-4.6-3.7M12 4.6v4.8"/>',
  laAct: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 13.5h2M11 13.5h2M15 13.5h2M7 17h2M11 17h2"/>',
  laRun: '<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/>',
  laPlus: '<path d="M12 5v14M5 12h14"/>',
  laNo: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  ctab: '<path d="M3 20V7a2 2 0 0 1 2-2h4.5l2 3H19a2 2 0 0 1 2 2v10z"/><path d="M15 12v5M12.5 14.5h5"/>',
});
/* คำสั่งวิเคราะห์ : [ชื่อ, ไอคอน, จำนวนกล่องขั้นต่ำ, คำอธิบาย] */
const LA_FN = {
  dir: ["เชื่อมโยงโดยตรง", "laDir", 1, "ทุกบัญชีที่โอนเงินเข้า-ออกกับกล่องที่เลือกโดยตรง + การโอนตรงระหว่างกล่องที่เลือกด้วยกัน"],
  com: ["คู่โอนร่วม", "laCom", 2, "บัญชีที่ทำรายการกับกล่องที่เลือกตั้งแต่ 2 กล่อง : รับ-ส่ง (รับจากกล่องหนึ่งแล้วโอนให้อีกกล่อง แยกเรียงเวลา / เวลาไม่เรียง) / ผู้รับร่วม / ผู้โอนร่วม"],
  path: ["เส้นทาง", "laPath", 2, "เส้นทางเงินระหว่างกล่องที่เลือกทุกคู่ ไม่เกินจำนวนทอดที่กำหนด — เลือกเรียงตามเวลา และช่วงห่างระหว่างทอดได้"],
  netw: ["เครือข่ายเชื่อมต่อ", "laNet", 2, "ทุกบัญชีและทุกเส้นเงินที่อยู่บนทางเชื่อมระหว่างกล่องที่เลือก ไม่เกินจำนวนทอดที่กำหนด"],
  hub: ["จุดรวมเงิน", "laHub", 0, "จัดอันดับบัญชีที่รับเงินจากหลายบัญชี (จำนวนผู้โอนเข้า) — ไม่ต้องเลือกกล่อง"],
  deg: ["เชื่อมโยงมากสุด", "laDeg", 0, "จัดอันดับบัญชีที่มีคู่โอนมากที่สุด (รับ + โอน) — ไม่ต้องเลือกกล่อง"],
  act: ["ช่วงเวลาเคลื่อนไหว", "laAct", 1, "ช่วงเวลาที่แต่ละกล่องมีรายการ (เข้า / ออก รายช่วง) และช่วงที่เคลื่อนไหวพร้อมกัน"],
};
const LA_RANK = [["hub", "จุดรวมเงิน (ผู้โอนเข้ามาก)"], ["out", "จุดกระจายเงิน (ผู้รับมาก)"], ["deg", "เชื่อมโยงมากสุด (คู่โอนมาก)"], ["btw", "เป็นทางผ่านระหว่างบัญชี"]];
const LA_GAP = [[0, "ไม่จำกัด"], [1440, "1 วัน"], [4320, "3 วัน"], [10080, "7 วัน"], [43200, "30 วัน"]];
const LA_HELP = "กดกล่องในชาร์ต = เลือก (กดซ้ำ = เอาออก) · ค้นหาบัญชี = เลือกบัญชีใดก็ได้ในระบบ ไม่ต้องมีกล่องในชาร์ต · Ctrl / Shift + กด หรือเปิด เลือกหลายกล่อง = เลือกเพิ่ม · ดับเบิลคลิกกล่อง หรือปุ่ม ▾ หน้าชื่อกล่อง = คลี่ทอดถัดไป · คำสั่งวิเคราะห์อยู่ที่แท็บ วิเคราะห์ — ผลแสดงเป็นไฮไลต์ในชาร์ต + แผงผลลัพธ์ กดแถว = รายการครบทุกแถว · คำนวณจากทุกบัญชีในระบบตามช่วงวันที่และยอดขั้นต่ำของหน้า (ไม่จำกัดตามตัวกรองบัญชี / คู่โอน ; ไม่นับถอน-ฝากเงินสด รายการไม่ระบุบัญชี และยอดรวมผู้บริจาครายเดือน) · กล่องกลุ่ม = ทุกบัญชีของกลุ่มนั้น · ไม่ได้เลือกกล่อง = ใช้บัญชีตามตัวกรองบัญชีของหน้า · บัญชีที่ยังไม่มี statement เห็นเฉพาะรายการกับบัญชีที่มี statement · ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่บทบาท";

/* ---------- กล่อง / การเลือก ---------- */
const laOk = (id) => /^[acGgs]\d+$/.test(id || "");
const laSL = (k) => (typeof snIdx === "function" ? snIdx().L[k] : null);
const laKey = (id) => { const t = id[0], k = +id.slice(1);   // s = กล่องรายชื่อบัญชีที่มี statement (โหมดเป็นกลุ่ม ; app.js snIdx) : บัญชีเดียว = คีย์เดียวกับรายบัญชี (acK) / หลายบัญชี = คีย์ S
  if (t === "a") return acK(k); if (t === "c") return cpK(k); if (t === "s") { const p = laSL(k); return p && p.ais.length === 1 ? acK(p.ais[0]) : "S" + k; } return "G" + k; };
const laSA = (k) => (k && k[0] === "S" && laSL(+k.slice(1)) ? laSL(+k.slice(1)).ais : null);
const laGOf = (id) => { const t = id[0], k = +id.slice(1); return t === "a" ? (DB.accounts[k] || {}).g : t === "c" ? (DB.cps[k] || [])[3] : t === "s" ? (laSL(k) || {}).g : k; };
const laAccIt = (ai) => { const a = DB.accounts[ai]; return { id: "a" + ai, lab: a.name || `${a.bank} ${a.acc}`, sub: `${a.bank} ${a.acc}`, col: DB.groups[a.g] ? accCol(ai) : "#90A4AE" }; };
/* การเลือกแบบครอบคลุม (ผู้ใช้แจ้ง 11 ธ.ค. 69 : เลือกกล่องในชาร์ตแล้วเปิดหน้าต่างเลือกบัญชีไม่เห็นติ๊ก / ติ๊กทั้งกลุ่มแล้วบัญชีฝั่งขวาไม่ติ๊ก / ติ๊กบัญชีแล้วกลายเป็นเลือกคู่) :
   บัญชีถือว่า "เลือกอยู่" เมื่อเลือกตรง หรือมี ทั้งกลุ่ม (G) / ชื่อเดียวกัน (S) ครอบอยู่ ; เอาติ๊กออกจากบัญชีที่ถูกครอบ = แตกตัวที่ครอบเป็นรายบัญชีที่เหลือ (ไม่เกิดรายการซ้ำ = ไม่กลายเป็นคู่บัญชี) */
function laCovBy(k, g) {                                                 // คีย์ในการเลือกที่ครอบบัญชีนี้ ("" = ไม่ได้เลือก)
  if (!k) return ""; if (LA.sel.has(k)) return k;
  if (g != null && g >= 0 && LA.sel.has("G" + g)) return "G" + g;
  const sa0 = laSA(k), ai = laAK().get(k);
  for (const sk of LA.sel.keys()) { const sa = laSA(sk); if (!sa) continue; if (ai != null && sa.includes(ai)) return sk; }
  if (sa0 && sa0.length && sa0.every((x) => LA.sel.has(acK(x)))) return k;   // กล่องรายชื่อ : ทุกบัญชีถูกเลือกรายบัญชี = เลือกอยู่
  return "";
}
const laPartS = (k) => { const sa = laSA(k); return !!sa && sa.some((x) => LA.sel.has(acK(x))); };   // กล่องรายชื่อ : เลือกบางบัญชีของชื่อนี้อยู่
function laUncover(k, g) {                                               // เอาออกจากการเลือก ; ถูกครอบ = แตกตัวที่ครอบเป็นรายบัญชีที่เหลือ
  const c = laCovBy(k, g); if (!c) return "";
  const ex = new Set(laSA(k) || []), ai0 = laAK().get(k); if (ai0 != null) ex.add(ai0);
  if (c === k) { LA.sel.delete(k); (laSA(k) || []).forEach((x) => LA.sel.delete(acK(x))); return "d"; }
  LA.sel.delete(c);
  const rest = c[0] === "S" ? laSA(c) : DB.accounts.map((a, i) => (a.g === g ? i : -1)).filter((i) => i >= 0);
  rest.filter((x) => !ex.has(x)).forEach((x) => LA.sel.set(acK(x), laAccIt(x)));
  return c[0];
}
function laGrpOn(g) {                                                    // เลือกทั้งกลุ่ม = รวมบัญชีของกลุ่มที่เลือกไว้รายบัญชีเป็นรายการเดียว
  for (const [k] of [...LA.sel]) { if (k[0] === "G") continue; const sa = laSA(k), ai = laAK().get(k);
    if (sa ? sa.every((x) => DB.accounts[x].g === g) : ai != null ? DB.accounts[ai].g === g : false) LA.sel.delete(k); }
  LA.sel.set("G" + g, laGrpIt(g));
}
const laKeyN = (n) => { const id = String(n || "").split(":")[1] || ""; return laOk(id) ? laKey(id) : ""; };
const laCut = (s, n) => { s = String(s || ""); return s.length > n ? s.slice(0, Math.max(1, n - 1)) + "…" : s; };
function laCan(id) {                                                     // "" = เลือกได้ ; ข้อความ = เหตุผลที่เลือกไม่ได้
  if (!laOk(id)) return "กล่องนี้เป็นยอดรวม ไม่ใช่บัญชี — เลือกไม่ได้";
  const t = id[0], k = +id.slice(1), g = t === "a" ? (DB.accounts[k] || {}).g : t === "c" ? (DB.cps[k] || [])[3] : t === "s" ? ((typeof snIdx === "function" && snIdx().L[k]) || {}).g : k, gc = DB.groups[g] ? DB.groups[g][0] : "";
  if (LA_SKIPG.includes(gc) || (t === "c" && !DB.cps[k][0] && !DB.cps[k][1])) return "กล่องนี้ไม่ใช่บัญชี (เงินสด / ไม่ระบุบัญชี / ยอดรวมผู้บริจาค) — เลือกไม่ได้";
  return "";
}
const laSvg = () => { const sv = typeof flSvg === "function" ? flSvg() : document.querySelector("#flow svg"); return sv && sv.querySelector(".fn[data-n]") ? sv : null; };
const laLv = () => !!(window.lvOn && lvOn() && window.lvIds);              // ผังเส้นเงิน 5 แบบ (linkview.js) กำลังแสดงอยู่
const laMain = () => !F.dn && (!!laSvg() || laLv());
function laClick(g, e) {                                                 // เรียกจากตัวกดกล่องของชาร์ต (app.js) : กด = เลือก
  if (e && e.detail > 1) return;                                         // ครั้งที่ 2 ของดับเบิลคลิก = คลี่ทอด (ตัวจัดการ dblclick)
  const id = String(g.dataset.n || "").split(":")[1] || "", why = laCan(id); if (why) return toast(why);
  const k = laKey(id), f = flowInfo0(id), add = LA.multi || (e && (e.ctrlKey || e.shiftKey || e.metaKey)), it = { id, lab: f.lab, sub: f.sub || "", col: f.col }, gg = laGOf(id);
  if (k[0] === "G") { if (add) { if (LA.sel.has(k)) LA.sel.delete(k); else laGrpOn(+k.slice(1)); } else { const only = LA.sel.size === 1 && LA.sel.has(k); LA.sel.clear(); if (!only) LA.sel.set(k, it); } }
  else if (add) { if (!laUncover(k, gg)) { (laSA(k) || []).forEach((x) => LA.sel.delete(acK(x))); LA.sel.set(k, it); } }            // ถูกครอบโดยทั้งกลุ่ม / ชื่อเดียวกัน = เอาออก (ไม่เพิ่มซ้ำ)
  else { const only = LA.sel.size === 1 && !!laCovBy(k, gg); LA.sel.clear(); if (!only) LA.sel.set(k, it); }
  laSelChanged(true);
}
function laTabAna() { if (typeof I2T !== "undefined" && I2T !== "ana" && document.querySelector('[data-i2t="ana"]')) { I2T = "ana"; if (typeof i2Paint === "function") i2Paint(); } }   // เปิดแท็บ วิเคราะห์ ของริบบอน (กลุ่มปุ่มของที่เลือกอยู่ซ้ายสุด)
/* เพิ่มคนจากผังเส้นเงิน 5 แบบ (linkview.js) เข้าการเลือก เพื่อใช้คำสั่งวิเคราะห์ความเชื่อมโยงเดิมได้ครบ */
function laPut(ids) { let n = 0; ids.forEach((id) => { if (laCan(id)) return; const k = laKey(id), f = flowInfo0(id); if (laCovBy(k, laGOf(id))) return; (laSA(k) || []).forEach((x) => LA.sel.delete(acK(x))); LA.sel.set(k, { id, lab: f.lab, sub: f.sub || "", col: f.col }); n++; }); laSelChanged(true); return n; }
function laSelChanged(hint) {
  if (!LA.sel.size) LA.tabbed = false;
  else { const first = !LA.tabbed; LA.tabbed = true;                     // เลือกกล่องในชาร์ต = เปิดแท็บ วิเคราะห์ ทุกครั้ง (กลุ่มปุ่มของที่เลือกอยู่ซ้ายสุด ; ผู้ใช้สั่ง 11 ธ.ค. 69)
    if (first || hint) laTabAna();
    if (first && hint) { let n = 0; try { n = +localStorage.getItem("cib_lahint") || 0; if (n < 3) localStorage.setItem("cib_lahint", String(n + 1)); } catch (e) { }
      if (n < 3) toast("เลือกแล้ว · Ctrl / Shift = เลือกเพิ่ม · ดับเบิลคลิก หรือปุ่ม ▾ = คลี่ทอด"); } }
  laApply(); laSync(); laStale(); laAutoRun();
}
/* เลือกแล้ววิเคราะห์เอง (ผู้ใช้สั่ง 11 ธ.ค. 69 "เมื่อเลือกก็วิเคราะห์เองไปเลย ไม่ต้องกดวิเคราะห์เอง") : เลือก 1 = เชื่อมโยงโดยตรง · 2 ขึ้นไป = เครือข่ายเชื่อมต่อ (ไม่ดูทิศ = โอนตรงระหว่างกัน + บัญชีตัวเชื่อม) · เกินเพดาน = คู่โอนร่วม
   ผู้ใช้กดคำสั่งวิเคราะห์เอง = คงคำสั่งนั้นแล้วคำนวณใหม่ตามที่เลือก ; ปิดได้ที่ปุ่ม วิเคราะห์เอง (จำในเครื่อง PREF.laAuto) ; หน้าต่างเลือกบัญชีเปิดอยู่ = รอปิดก่อน */
const laAutoOn = () => typeof PREF === "undefined" || PREF.laAuto !== false;
const laAutoKind = (n) => (n < 1 ? "" : window.lmxOk && lmxOk(n) ? "mx" : n === 1 ? "dir" : n <= LA_EMAX ? "netw" : "com");
function laAutoRun() {
  clearTimeout(LA.autoT); if (!laAutoOn() || typeof nvGraph !== "function") return;
  LA.autoT = setTimeout(() => {
    const md = document.getElementById("modal"); if (md && !md.hidden && document.getElementById("laFq")) { LA.autoPend = 1; return; }
    LA.autoPend = 0; if (!document.getElementById("flow")) return; const n = LA.sel.size;
    if (!n) { if (LA.res && LA.resAuto) { LA.res = null; LA.hit = null; LA.kind = ""; LA.resAuto = 0; laPanel(); laApply(); laSync(); } return; }
    const man = !!LA.res && !LA.resAuto && !!LA.kind && LA.kind !== "rank" && (LA_FN[LA.kind] || [0, 0, 99])[2] <= n && !(n > LA_EMAX && (LA.kind === "path" || LA.kind === "netw"));
    const kind = man ? LA.kind : laAutoKind(n), sig = laEntKeys().join(",");
    if (!(LA.res && LA.kind === kind && LA.res.X && LA.res.X.sig === sig)) { if (!man) { LA.resAuto = 1; if (kind === "netw") LA.opt.und = true; } laRun(kind, true); }
    if (LA.pickDone) { LA.pickDone = 0; laTabAna(); laAutoShow(); if (kind === "mx") setTimeout(() => { const pn = document.getElementById("laPn"); if (pn && !pn.hidden) pn.scrollIntoView({ behavior: "smooth", block: "start" }); }, 600); }
  }, 140);
}
const LA_SHOWMAX = 300;
function laAutoShow() {                                                  // เลือกจากหน้าต่างเลือกบัญชีแล้วกด เสร็จ : ที่เลือกยังไม่มีกล่องในชาร์ต = แสดงในชาร์ตให้เอง (บัญชีที่ยังไม่มี statement เลือกได้เหมือนกัน)
  const R = LA.res, sv = laSvg(); if (!R || R.need || F.dn) return; if (sv && sv.querySelector(".fn.lasel")) return;
  const n = LA.sel.size, hn = R.hitN ? R.hitN.size : 0;
  if (n === 1) return laView("");
  if (!hn) return toast(`ไม่พบความเชื่อมโยงระหว่างบัญชีที่เลือกภายใน ${LA.opt.K} ทอด — ปรับจำนวนทอดได้ในแผงผล`);
  if (hn > LA_SHOWMAX) return toast(`พบบัญชีที่เชื่อม ${fmt0(hn)} บัญชี — มากเกินจะแสดงเอง กด แสดงชุดนี้ในชาร์ต ในแผงผล`);
  F.pvx = true; if (F.fls === "lk" && !perOn()) F.fls = "sum"; toast(`แสดงบัญชีที่เลือก + บัญชีที่เชื่อมในชาร์ต ${fmt0(hn)} บัญชี (กด ย้อนกลับ ได้)`); laAna([...R.hitN]);
}
function laEntKeys() { return LA.sel.size ? [...LA.sel.keys()] : [...(F.accs || [])].map((ai) => acK(ai)); }
function laEnts(G) {                                                     // กล่องที่เลือก -> ชุดโหนดของกราฟ (บัญชีเดี่ยวก่อนกลุ่ม ; 1 โหนดอยู่ได้กล่องเดียว)
  const keys = laEntKeys(), E = keys.map((k, i) => {
    const s = LA.sel.get(k); let lab, sub = "", col;
    if (k[0] === "G") { const g = DB.groups[+k.slice(1)]; lab = g ? g[1].split(" (")[0] : k; col = g ? g[2] : "#90A4AE"; }
    else if (s) { lab = s.lab; sub = s.sub; col = s.col; }
    else { const x = G.id.get(k), I = x != null ? nvInf(G, x) : null, ai = DB.accounts.findIndex((_, q) => acK(q) === k), a = ai >= 0 ? DB.accounts[ai] : null;
      lab = I ? I.lab : a ? a.name : k; sub = I ? I.sub : a ? `${a.bank} ${a.acc}` : ""; col = I ? I.col : a ? accCol(ai) : "#90A4AE"; }
    return { k, i, lab, sub, col, grp: k[0] === "G", nodes: [] }; });
  const ent = new Int32Array(G.n).fill(-1), gi = new Map();
  for (const en of E) { if (en.grp) { gi.set(+en.k.slice(1), en.i); continue; }
    const sa = laSA(en.k); if (sa) { for (const ai of sa) { const x = G.id.get(acK(ai)); if (x != null && ent[x] < 0) { ent[x] = en.i; en.nodes.push(x); } } continue; }   // กล่องรายชื่อ = ทุกบัญชีที่มี statement ชื่อนั้น
    const x = G.id.get(en.k); if (x != null && ent[x] < 0) { ent[x] = en.i; en.nodes.push(x); } }
  if (gi.size) for (let x = 0; x < G.n; x++) { if (ent[x] >= 0) continue; const i = gi.get(G.GG[x]); if (i != null) { ent[x] = i; E[i].nodes.push(x); } }
  return { E, ent, fromSel: LA.sel.size > 0, sig: keys.join(",") };
}

/* ---------- ตัวคำนวณ (บนกราฟ nvGraph) ---------- */
const laES = (G, es) => { let v = 0, n = 0, t0 = Infinity, t1 = -Infinity; for (const e of es) { v += G.W[e]; n += G.C[e]; const t = nvTimes(G, e); if (t.length) { if (t[0] < t0) t0 = t[0]; if (t[t.length - 1] > t1) t1 = t[t.length - 1]; } } return { v, n, t0, t1 }; };
const laD = (t) => (isFinite(t) ? min2iso(t).slice(0, 10) : "");
function laAmong(G, X, hitE) {                                           // โอนตรงระหว่างกล่องที่เลือก
  const { E, ent } = X, AM = new Map();
  for (const en of E) for (const s of en.nodes) for (const e of G.out[s]) { const j = ent[G.eV[e]]; if (j < 0 || j === en.i) continue; if (hitE) hitE.add(e);
    const k = en.i + ">" + j; let a = AM.get(k); if (!a) AM.set(k, (a = { a: en.i, b: j, es: [] })); a.es.push(e); }
  return [...AM.values()].map((a) => ({ ...a, ...laES(G, a.es) })).sort((p, q) => q.v - p.v);
}
function laDirect(G, X) {
  const { E, ent } = X, R = new Map(), hitE = new Set(), hitN = new Set();
  const get = (x) => { let r = R.get(x); if (!r) R.set(x, (r = { x, fo: [], ti: [], ss: new Set() })); return r; };
  for (const en of E) for (const s of en.nodes) { hitN.add(s);
    for (const e of G.out[s]) { const x = G.eV[e]; if (ent[x] >= 0) continue; hitE.add(e); const r = get(x); r.fo.push(e); r.ss.add(en.i); }
    for (const e of G.inn[s]) { const x = G.eU[e]; if (ent[x] >= 0) continue; hitE.add(e); const r = get(x); r.ti.push(e); r.ss.add(en.i); } }
  const among = laAmong(G, X, hitE);
  const rows = [...R.values()].map((r) => { const I = nvInf(G, r.x), a = laES(G, r.fo), b = laES(G, r.ti); hitN.add(r.x);
    return { x: r.x, I, gl: nvGl(I.g), vIn: a.v, vOut: b.v, v: a.v + b.v, n: a.n + b.n, t0: Math.min(a.t0, b.t0), t1: Math.max(a.t1, b.t1), ss: r.ss.size, es: r.fo.concat(r.ti) }; }).sort((p, q) => q.v - p.v);
  return { rows, among, hitN, hitE };
}
function laCommon(G, X, o) {                                             // o = {tm, skip}
  const { E, ent } = X, C = new Map(), skip = o.skip ? (x) => nvMerch(G, x) : () => false;
  const get = (x) => { let c = C.get(x); if (!c) C.set(x, (c = { x, fromS: new Map(), toS: new Map() })); return c; };
  const push = (m, i, e) => { const a = m.get(i); if (a) a.push(e); else m.set(i, [e]); };
  for (const en of E) for (const s of en.nodes) {
    for (const e of G.out[s]) { const x = G.eV[e]; if (ent[x] < 0 && !skip(x)) push(get(x).fromS, en.i, e); }   // กล่อง → x
    for (const e of G.inn[s]) { const x = G.eU[e]; if (ent[x] < 0 && !skip(x)) push(get(x).toS, en.i, e); } }  // x → กล่อง
  const rows = [], hitN = new Set(), hitE = new Set(); E.forEach((en) => en.nodes.forEach((s) => hitN.add(s)));
  for (const c of C.values()) {
    const ss = new Set([...c.fromS.keys(), ...c.toS.keys()]); if (ss.size < 2) continue;
    let rl = 0, rx = 0; for (const [i, e1] of c.fromS) { const f0 = laES(G, e1).t0; for (const [j, e2] of c.toS) if (i !== j) { rx++; if (laES(G, e2).t1 >= f0) rl++; } }   // รับ-ส่ง เรียงเวลา / เวลาไม่เรียง (ตรงกับ nvCommon)
    const fo = [...c.fromS.values()].flat(), ti = [...c.toS.values()].flat(), a = laES(G, fo), b = laES(G, ti), I = nvInf(G, c.x);
    rows.push({ x: c.x, I, gl: nvGl(I.g), ss: ss.size, rl, rx, pat: rl ? "r" : rx ? "m" : c.fromS.size >= 2 ? "a" : c.toS.size >= 2 ? "b" : "m", vIn: a.v, vOut: b.v, v: a.v + b.v, n: a.n + b.n, t0: Math.min(a.t0, b.t0), t1: Math.max(a.t1, b.t1), es: fo.concat(ti) });
    hitN.add(c.x); for (const e of fo) hitE.add(e); for (const e of ti) hitE.add(e);
  }
  rows.sort((p, q) => q.v - p.v);
  return { rows, among: laAmong(G, X, hitE), hitN, hitE };
}
function laPaths(G, X, o) {                                              // o = {K, und, tm, gap (นาที ; 0 = ไม่จำกัด), skip} : จากทุกบัญชีของกล่องหนึ่ง ถึงทุกบัญชีของอีกกล่อง
  const { E, ent } = X, K = o.K, U = o.und ? nvUnd(G) : null, tm = !!o.tm && !o.und, gap = tm ? o.gap || 0 : 0;
  const skip = o.skip ? (x) => ent[x] < 0 && nvMerch(G, x) : () => false;
  const res = [], dist = new Int32Array(G.n), onP = new Uint8Array(G.n); let steps = 0, cut = false;
  for (let i = 0; i < E.length && !cut; i++) for (let j = 0; j < E.length && !cut; j++) {
    if (i === j || (o.und && j < i) || !E[i].nodes.length || !E[j].nodes.length) continue;
    dist.fill(99); let fr = E[j].nodes.slice(); for (const v of fr) dist[v] = 0;
    for (let d = 1; d <= K && fr.length; d++) { const nx = [];           // ระยะถึงกล่องปลายทาง (ไม่เดินผ่านกล่องต้นทาง / ปลายทางเอง)
      for (const v of fr) { const nb = o.und ? U[v].map((z) => z[0]) : G.inn[v].map((e) => G.eU[e]);
        for (const u of nb) { if (dist[u] <= d || ent[u] === j) continue; if (ent[u] === i) { dist[u] = d; continue; } if (skip(u)) continue; dist[u] = d; nx.push(u); } }
      fr = nx; }
    const P = [], Ed = [], D = [], TS = [];                              // TS = เวลาที่เป็นไปได้ของแต่ละทอด (เรียงตามเวลา ; gap = ห่างจากทอดก่อนไม่เกิน)
    const walk = (u) => {
      const left = K - Ed.length, nb = o.und ? U[u] : G.out[u].map((e) => [G.eV[e], e, 1]);
      for (const [v, e, dir] of nb) {
        if (cut) return; if (res.length >= LA_PCAP || ++steps > LA_STEP) { cut = true; return; }
        if (onP[v] || ent[v] === i || dist[v] > left - 1) continue;
        let F2 = null;
        if (tm) { const ts = nvTimes(G, e), pv = TS.length ? TS[TS.length - 1] : null;
          if (!pv) F2 = ts;
          else if (!gap) { const q = nvLb(ts, pv[0]); if (q >= ts.length) continue; F2 = ts.subarray(q); }
          else { const out = []; let p = 0; for (let q = 0; q < ts.length; q++) { const t = ts[q]; while (p < pv.length && pv[p] < t - gap) p++; if (p < pv.length && pv[p] <= t) out.push(t); } if (!out.length) continue; F2 = out; } }
        P.push(v); Ed.push(e); D.push(dir); if (tm) TS.push(F2);
        if (ent[v] === j) { let bt = Infinity; for (const x of Ed) bt = Math.min(bt, G.W[x]); let T = null;
          if (tm) { const k = TS.length; T = new Array(k); T[k - 1] = TS[k - 1][0];   // เวลาที่ใช้ : ทอดสุดท้ายเร็วสุด แล้วย้อนหารายการล่าสุดก่อนหน้าของแต่ละทอด
            for (let h = k - 2; h >= 0; h--) { const A = TS[h]; let lo = 0, hi = A.length; while (lo < hi) { const m = (lo + hi) >> 1; if (A[m] <= T[h + 1]) lo = m + 1; else hi = m; } T[h] = A[Math.max(0, lo - 1)]; } }
          res.push({ A: i, B: j, p: P.slice(), e: Ed.slice(), d: D.slice(), t: T, hops: Ed.length, bott: bt }); }
        else { onP[v] = 1; walk(v); onP[v] = 0; }
        P.pop(); Ed.pop(); D.pop(); if (tm) TS.pop();
      }
    };
    for (const a of E[i].nodes) { if (cut) break; if (dist[a] > K) continue; P.length = 0; P.push(a); onP[a] = 1; walk(a); onP[a] = 0; }
  }
  const hitN = new Set(), hitE = new Set(); E.forEach((en) => en.nodes.forEach((s) => hitN.add(s)));
  for (const r of res) { r.p.forEach((x) => hitN.add(x)); r.e.forEach((e) => hitE.add(e)); r.span = r.t ? r.t[r.t.length - 1] - r.t[0] : 0; }
  res.sort((p, q) => q.bott - p.bott || p.hops - q.hops);
  return { rows: res, cut, tm, hitN, hitE };
}
function laNetw(G, X, o) {                                               // o = {K, und, skip} : บัญชี / เส้นที่อยู่บนทางเชื่อมระหว่างกล่องที่เลือก ไม่เกิน K ทอด
  const { E, ent } = X, K = o.K, n = G.n, U = o.und ? nvUnd(G) : null, skip = o.skip ? (x) => ent[x] < 0 && nvMerch(G, x) : () => false;
  const bfs = (src, fwd) => { const d = new Int8Array(n).fill(99); let fr = src.slice(); for (const v of fr) d[v] = 0;
    for (let h = 1; h <= K && fr.length; h++) { const nx = [];
      for (const v of fr) { const nb = o.und ? U[v].map((z) => z[0]) : fwd ? G.out[v].map((e) => G.eV[e]) : G.inn[v].map((e) => G.eU[e]);
        for (const u of nb) { if (d[u] <= h || skip(u)) continue; d[u] = h; nx.push(u); } }
      fr = nx; }
    return d; };
  const dF = E.map((en) => bfs(en.nodes, true)), dB = o.und ? dF : E.map((en) => bfs(en.nodes, false)), m = E.length;
  const hitN = new Set(), hitE = new Set(), R = new Map(); E.forEach((en) => en.nodes.forEach((s) => hitN.add(s)));
  for (let e = 0; e < G.eU.length; e++) { const u = G.eU[e], v = G.eV[e]; if (ent[u] >= 0 && ent[u] === ent[v]) continue; let on = false;
    for (let i = 0; i < m && !on; i++) { const a = dF[i][u], a2 = o.und ? dF[i][v] : 99; if (a > K && a2 > K) continue;
      for (let j = 0; j < m; j++) { if (i === j) continue; if (a + 1 + dB[j][v] <= K || (o.und && a2 + 1 + dB[j][u] <= K)) { on = true; break; } } }
    if (!on) continue; hitE.add(e);
    for (const x of [u, v]) if (ent[x] < 0) { let r = R.get(x); if (!r) R.set(x, (r = { x, es: [], vIn: 0, vOut: 0, n: 0 })); r.es.push(e); if (x === v) r.vIn += G.W[e]; else r.vOut += G.W[e]; r.n += G.C[e]; } }
  const rows = [];
  for (const r of R.values()) { let pairs = 0, best = 99;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { if (i === j || (o.und && j < i)) continue; const s = dF[i][r.x] + dB[j][r.x]; if (s <= K) { pairs++; if (s < best) best = s; } }
    if (!pairs) continue; const I = nvInf(G, r.x); hitN.add(r.x); rows.push({ ...r, I, gl: nvGl(I.g), pairs, best, v: r.vIn + r.vOut }); }
  rows.sort((p, q) => q.pairs - p.pairs || q.v - p.v);
  return { rows, among: laAmong(G, X, null), hitN, hitE };
}
function laRank(G, X, o) {                                               // o = {rank, scope, skip} : จัดอันดับบัญชีตามจำนวนผู้โอนเข้า / ผู้รับ / คู่โอน / การเป็นทางผ่าน
  const { E, ent } = X, U = nvUnd(G), near = o.scope === "near" && E.some((en) => en.nodes.length);
  let IN = null; if (near) { IN = new Uint8Array(G.n); for (const en of E) for (const s of en.nodes) for (const z of U[s]) if (ent[z[0]] < 0) IN[z[0]] = 1; }
  let BW = null, bw = null;
  if (o.rank === "btw") { bw = nvBetw(G, [], { und: true, skip: o.skip ? (x) => nvMerch(G, x) : () => false }); BW = new Map(bw.rows.map((r) => [r.x, r.pct])); }
  const rows = []; let low = 0;
  for (let x = 0; x < G.n; x++) { if ((IN && !IN[x]) || (o.skip && nvMerch(G, x))) continue;
    const nin = G.inn[x].length, nout = G.out[x].length, deg = U[x].length; if (!deg) continue;
    if (o.rank === "hub" ? nin < 2 : o.rank === "out" ? nout < 2 : o.rank === "btw" ? !BW.has(x) : deg < 2) { low++; continue; }
    const I = nvInf(G, x), vIn = G.sIn[x], vOut = G.sOut[x], mx = Math.max(vIn, vOut);
    rows.push({ x, I, gl: nvGl(I.g), nin, nout, deg, vIn, vOut, thru: mx > 0 ? (Math.min(vIn, vOut) / mx) * 100 : 0, pct: BW ? BW.get(x) : 0, st: I.stm ? "มี statement" : "ยังไม่มี statement" }); }
  const key = o.rank === "hub" ? (r) => r.nin * 1e15 + r.vIn : o.rank === "out" ? (r) => r.nout * 1e15 + r.vOut : o.rank === "btw" ? (r) => r.pct * 1e15 + r.deg : (r) => r.deg * 1e15 + r.vIn + r.vOut;
  rows.sort((p, q) => key(q) - key(p));
  const hitN = new Set(); E.forEach((en) => en.nodes.forEach((s) => hitN.add(s))); rows.slice(0, LA_TOP).forEach((r) => hitN.add(r.x));
  return { rows, low, near, bw, hitN, hitE: new Set() };
}
function laBuckets(bk) {                                                 // แบ่งช่วงเวลาตามตัวกรองวันที่ : เดือน / ไตรมาส / ปี (อัตโนมัติให้ไม่เกิน ~30 ช่วง)
  const y0 = +F.from.slice(0, 4), m0 = +F.from.slice(5, 7) - 1, y1 = +F.to.slice(0, 4), m1 = +F.to.slice(5, 7) - 1, nm = (y1 - y0) * 12 + (m1 - m0) + 1;
  const g = bk && bk !== "auto" ? bk : nm <= 30 ? "m" : nm <= 90 ? "q" : "y", st = g === "m" ? 1 : g === "q" ? 3 : 12, B = [], end = day2min(F.to) + 1440;
  let k = y0 * 12 + m0; k -= k % st;
  for (; k <= y1 * 12 + m1; k += st) { const y = Math.floor(k / 12), m = k % 12, iso = `${y}-${String(m + 1).padStart(2, "0")}-01`, yy = String(y + 543).slice(2);
    B.push({ t: day2min(iso), iso, y, lab: g === "m" ? `${MTH[m + 1]} ${yy}` : g === "q" ? `ไตรมาส ${m / 3 + 1}/${yy}` : `ปี ${y + 543}` }); }
  B.forEach((b, i) => { b.t1 = B[i + 1] ? B[i + 1].t : end; const e = min2iso(Math.min(b.t1, end) - 1440).slice(0, 10); b.from = b.iso < F.from ? F.from : b.iso; b.to = e > F.to ? F.to : e; });
  return { g, B };
}
function laActivity(G, X, o) {                                           // รายการของแต่ละกล่องตามเวลา : statement ของบัญชีในกล่อง + รายการที่เห็นจาก statement ของอีกฝั่ง (ไม่นับซ้ำแถวคู่)
  mirInit();
  const { E, ent } = X, a = day2min(F.from), b = day2min(F.to) + 1440, mn = F.min || 0, { g, B } = laBuckets(o.bk), nb = B.length, bt = B.map((x) => x.t);
  const S = E.map((en) => ({ i: en.i, lab: en.lab, sub: en.sub, col: en.col, n: 0, vIn: 0, vOut: 0, t0: Infinity, t1: -Infinity, days: new Set(), bi: new Float64Array(nb), bo: new Float64Array(nb), bn: new Int32Array(nb) }));
  const bix = (t) => { let lo = 0, hi = nb; while (lo < hi) { const m = (lo + hi) >> 1; if (bt[m] <= t) lo = m + 1; else hi = m; } return Math.max(0, lo - 1); };
  const add = (s, r, inn) => { const k = bix(r[1]), c = r[5] || 1; s.n += c; s.bn[k] += c; if (inn) { s.vIn += r[3]; s.bi[k] += r[3]; } else { s.vOut += r[3]; s.bo[k] += r[3]; }
    if (r[1] < s.t0) s.t0 = r[1]; if (r[1] > s.t1) s.t1 = r[1]; if (r[2] !== 4) s.days.add(Math.floor(r[1] / 1440)); };
  const AX = DB.accounts.map((_, ai) => { const x = G.id.get(acK(ai)); return x != null ? ent[x] : -1; });
  for (let i = 0; i < DB.tx.length; i++) { const r = DB.tx[i]; if (r[1] < a || r[1] >= b || r[3] < mn || !(r[3] > 0) || (typeof hidSkip === "function" && hidSkip(r[0]))) continue;
    const inn = IN_K.includes(r[2]), ea = AX[r[0]], ci = DB.txq && DB.txq[i] ? DB.txo[i] : r[4], xc = G.id.get(cpK(ci)), ec = xc != null ? ent[xc] : -1;
    if (ea >= 0 && ec === ea) continue;                                  // โอนภายในกล่องเดียวกัน
    if (ea >= 0) add(S[ea], r, inn);
    if (ec >= 0 && !(G.AI[xc] >= 0 && (inn ? MIRO[i] : MIRI[i]) >= 0)) add(S[ec], r, !inn);   // เห็นจาก statement ของอีกฝั่งเท่านั้น
  }
  S.forEach((s) => { let pk = -1, pv = 0; for (let k = 0; k < nb; k++) { const v = s.bi[k] + s.bo[k]; if (v > pv) { pv = v; pk = k; } } s.pk = pk; s.nd = s.days.size; s.act = Array.from(s.bn, (c) => c > 0); });
  const both = []; if (S.length > 1) for (let k = 0; k < nb; k++) if (S.every((s) => s.act[k])) both.push(k);
  const hitN = new Set(); E.forEach((en) => en.nodes.forEach((s) => hitN.add(s)));
  return { rows: S, B, g, both, hitN: null, selN: hitN };
}

/* ---------- เรียกคำสั่ง ---------- */
function laRun(kind, quiet) {
  if (typeof nvGraph !== "function") return toast("โหลดตัวคำนวณเครือข่ายบัญชีไม่สำเร็จ — โหลดหน้าใหม่แล้วลองอีกครั้ง");
  const G = (LA.G = nvGraph({ from: F.from, to: F.to, min: F.min || 0, mg: false })), X = laEnts(G), need = (LA_FN[kind === "rank" ? "hub" : kind] || [0, 0, 0])[2], o = LA.opt;
  if (X.E.length < need) { if (!quiet) return toast(need === 1 ? "เลือกกล่องในชาร์ตก่อน (หรือเลือกบัญชีที่ตัวกรอง)" : "เลือกอย่างน้อย 2 กล่อง — Ctrl / Shift + กด หรือเปิด เลือกหลายกล่อง");
    LA.kind = kind; LA.res = { kind, X, need, rows: [] }; LA.hit = null; laPanel(); laApply(); laSync(); return; }
  if (X.E.length > LA_EMAX && (kind === "path" || kind === "netw")) return toast(`คำสั่งนี้เลือกได้ไม่เกิน ${LA_EMAX} กล่อง`);
  const t0 = performance.now(); let R;
  if (kind === "dir") R = laDirect(G, X); else if (kind === "com") R = laCommon(G, X, o); else if (kind === "path") R = laPaths(G, X, o); else if (kind === "netw") R = laNetw(G, X, o);
  else if (kind === "rank") R = laRank(G, X, o); else if (kind === "act") R = laActivity(G, X, o); else if (kind === "mx" && window.lmxCalc) R = lmxCalc(G, X, o); else return;
  if ((kind === "path" || kind === "netw") && !o.und && !R.rows.length && !(R.hitE && R.hitE.size)) {   // ตามทิศเงินไม่พบ : ตรวจแบบไม่ดูทิศ แล้วบอกจำนวนในแผง (ผู้ใช้กดแสดงเอง)
    for (const tm of kind === "path" && o.tm ? [true, false] : [o.tm]) { const o2 = Object.assign({}, o, { und: true, tm }), R2 = kind === "path" ? laPaths(G, X, o2) : laNetw(G, X, o2);
      if (R2.rows.length || (R2.hitE && R2.hitE.size)) { R.alt = { n: R2.rows.length, e: R2.hitE ? R2.hitE.size : 0, tm }; break; } } }
  if (o.skip && typeof nvWhy === "function" && (kind === "com" || kind === "path" || kind === "netw" || (kind === "rank" && o.rank !== "btw"))) R.sk = laSkipOf(G, X, kind, o, R);   // ร้านค้า / บัญชีกลางที่ไม่นับ (7 ธ.ค. 69)
  R.kind = kind; R.X = X; R.ms = performance.now() - t0;
  LA.kind = kind; LA.res = R; LA.hit = R.hitN ? laHitKeys(G, R.hitN, R.hitE) : null;
  laPanel(); laApply(); laSync();
  if (!quiet) { const pn = document.getElementById("laPn"); if (pn && (innerWidth < 1180 || (window.lvOn && lvOn()))) pn.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
}
function laSkipOf(G, X, kind, o, R) {                                    // คำนวณแบบนับทุกบัญชีอีกรอบ แล้วเทียบ -> บัญชีที่ไม่นับ (ร้านค้า / บัญชีกลาง / ผู้ตรวจกดไม่นับ) ที่จะปรากฏในผล
  const o0 = Object.assign({}, o, { skip: false }), R0 = kind === "com" ? laCommon(G, X, o0) : kind === "path" ? laPaths(G, X, o0) : kind === "netw" ? laNetw(G, X, o0) : laRank(G, X, o0);
  const S = new Set(), add = (x) => { if (X.ent[x] < 0 && nvMerch(G, x)) S.add(x); };
  if (kind === "path") { for (const r of R0.rows) for (let q = 1; q < r.p.length - 1; q++) add(r.p[q]); } else for (const r of R0.rows) add(r.x);
  return { xs: [...S], lost: kind === "path" ? Math.max(0, R0.rows.length - R.rows.length) : Math.max(0, R0.rows.length - R.rows.length - S.size), cut: !!R0.cut };
}
function laSkipList() {                                                  // รายชื่อบัญชีที่ไม่นับเป็นตัวเชื่อม + นับกลับรายบัญชี (ผู้ใช้สั่ง 7 ธ.ค. 69 แบบ ค)
  const R = LA.res, G = LA.G; if (!R || !G) return;
  const xs = new Set(R.sk ? R.sk.xs : []); for (const [k, v] of nvOv()) if (v === 1) { const x = G.id.get(k); if (x != null) xs.add(x); }
  const rows = [...xs].map((x) => { const I = nvInf(G, x), M = nvOv().get(G.K[x]); return { x, k: G.K[x], lab: I.lab, sub: I.sub, col: I.col, why: nvWhy(G, x) || "นับเป็นตัวเชื่อมแล้ว", man: M === 1, gl: nvGl(I.g), deg: G.out[x].length + G.inn[x].length, v: G.sIn[x] + G.sOut[x] }; });
  const nm = nvOvN(1) + nvOvN(0);
  openModal(`<div class="lafm-h">${IC("laNo", 17)}<b>บัญชีที่ไม่นับเป็นตัวเชื่อม</b>${infoI("ตัวเลือก ไม่นับร้านค้า : บัญชีที่ยังไม่มี statement ซึ่งเป็นร้านค้าเครือ / ตัวกลางรับชำระเงิน / หน่วยงานรัฐ / ธนาคาร / มูลนิธิ / ใช้จ่ายส่วนตัว / กองทุน-ประกัน (จัดจากชื่อด้วยตัวจัดประเภทกลาง) และบัญชีที่ผู้ตรวจกดไม่นับเอง ไม่ใช้เป็นตัวเชื่อม / ทางผ่าน · รายการเงินยังอยู่ครบในชาร์ต ตาราง และเอกสาร · บริษัทที่ยังไม่รู้ว่าทำอะไรไม่ถูกตัดเอง — กดปุ่ม ⦸ หน้าชื่อในตารางผล เพื่อไม่นับรายบัญชี · ค่าที่ตั้งเองจำไว้ในเครื่องนี้")}<span class="hx">${nm ? `<button type="button" class="chip sm" data-nvr="1" title="ล้างค่าที่ตั้งเอง (ไม่นับ ${nvOvN(1)} · นับกลับ ${nvOvN(0)}) แล้วใช้กฎอัตโนมัติ">ล้างค่าที่ตั้งเอง ${fmt0(nm)}</button>` : ""}${ibx("x", "ปิด", 'data-lacl="1"')}</span></div>
    <p class="muted lpnote">ผล ${esc(laTitle(R))} · ไม่นับ ${fmt0(rows.length)} บัญชี${R.sk && R.sk.lost ? ` · ${R.kind === "path" ? "เส้นทาง" : "บัญชีที่เชื่อมผ่านบัญชีเหล่านี้เท่านั้น"} ${fmt0(R.sk.lost)}` : ""} — กด นับบัญชีนี้ = ใช้เป็นตัวเชื่อมแล้วคำนวณใหม่</p><div id="laSkT"></div>`, "wide");
  if (typeof XTS !== "undefined") delete XTS.laSk;
  xtMount(document.getElementById("laSkT"), { id: "laSk", title: "ไม่นับเป็นตัวเชื่อม", ph: "ค้นหาชื่อ / เลขบัญชี", rows, xl: () => ["บัญชีที่ไม่นับเป็นตัวเชื่อม - " + laTitle(R), laSelFile()], xlr: () => fRange(F.from, F.to),
    cols: [["#", () => 0, "n"], ["ชื่อบัญชี", (r) => r.lab, "t", (r) => `<span class="gbar" style="--c:${r.col}">${esc(r.lab)}</span>`], ["ธนาคาร / เลขบัญชี", (r) => r.sub, "t"], ["เหตุที่ไม่นับ", (r) => r.why, "t"], ["กลุ่ม", (r) => r.gl, "t"],
      ["บัญชีที่มี statement ที่ทำรายการด้วย", (r) => r.deg, "a"], laAm("ยอดรวม", (r) => r.v), ["", (r) => (r.man ? 1 : 0), "t", (r) => `<button type="button" class="chip sm" data-nvi="${esc(r.k)}">นับบัญชีนี้</button>`]],
    facets: [["w", "ทุกเหตุ", (r) => r.why], ["g", "ทุกกลุ่ม", (r) => r.gl]], sort0: [[6, -1]] });
  const box = document.getElementById("modalBox");
  box.onclick = (e) => { const t = e.target.closest("[data-nvi],[data-nvr],[data-lacl]"); if (!t) return; if (t.dataset.lacl) return closeModal();
    if (t.dataset.nvr) nvOvReset(); else { const k = t.dataset.nvi; nvOvSet(k, nvOv().get(k) === 1 ? null : 0); }
    closeModal(); laRun(LA.kind, true); toast(t.dataset.nvr ? "ล้างค่าที่ตั้งเองแล้ว — ใช้กฎอัตโนมัติ" : "นับบัญชีนี้เป็นตัวเชื่อมแล้ว — จำไว้ในเครื่องนี้"); };
}
const laSkHtml = (R) => { const s = R.sk; if (!s || (!s.xs.length && !nvOvN(1))) return "";
  return ` · <button type="button" class="chip sm lask" data-la="skl" title="ร้านค้า / ตัวกลางชำระเงิน / หน่วยงานรัฐ / ธนาคาร / มูลนิธิ / กองทุน-ประกัน ที่ยังไม่มี statement และบัญชีที่กดไม่นับเอง ไม่ใช้เป็นตัวเชื่อม — กดดูรายชื่อ / นับกลับรายบัญชี">${IC("laNo", 12)} ไม่นับร้านค้า / บัญชีกลาง ${fmt0(s.xs.length)} บัญชี${s.lost ? ` · ${R.kind === "path" ? "เส้นทาง" : "บัญชี"}ที่หายไป ${fmt0(s.lost)}` : ""}</button>`; };
function laHitKeys(G, hitN, hitE) {                                      // โหนด / เส้นของผล -> คีย์กล่องในชาร์ต (รายบัญชี + กลุ่ม)
  const N = new Set(), E = new Set(), AK = laAK(), sk = (x) => { const ai = typeof snOf === "function" ? AK.get(G.K[x]) : null; return ai != null ? ["S" + snOf(ai)] : []; };   // + กล่องรายชื่อ (โหมดเป็นกลุ่ม)
  for (const x of hitN) { N.add(G.K[x]); N.add("G" + G.GG[x]); sk(x).forEach((k) => N.add(k)); }
  for (const e of hitE || []) { const u = G.eU[e], v = G.eV[e], a = [G.K[u], "G" + G.GG[u], ...sk(u)], b = [G.K[v], "G" + G.GG[v], ...sk(v)]; for (const p of a) for (const q of b) E.add(p + ">" + q); }
  return { N, E };
}
function laApply() {                                                     // ใส่สถานะ เลือก / พบ ลงชาร์ต (เรียกทุกครั้งที่ชาร์ตวาดใหม่)
  const sv = laSvg(), H = LA.hit; let nh = 0;
  if (sv) {
    sv.classList.toggle("laon", !!H);
    sv.querySelectorAll(".lasb").forEach((x) => x.remove());
    sv.querySelectorAll(".fn[data-n]").forEach((g) => { const id = String(g.dataset.n).split(":")[1] || "", k = laKeyN(g.dataset.n), s = !!k && (!!laCovBy(k, laOk(id) ? laGOf(id) : -1) || laPartS(k)), h = !!(H && k && H.N.has(k));   // เลือกอยู่ = เลือกตรง หรือถูกครอบโดยทั้งกลุ่ม / ชื่อเดียวกัน
      g.classList.toggle("lasel", s); g.classList.toggle("lahit", h); if (h) nh++;
      if (s) { try { const b = g.getBBox(); if (b.width > 0) { const r = document.createElementNS("http://www.w3.org/2000/svg", "rect"); r.setAttribute("class", "lasb");
        r.setAttribute("x", (b.x - 4).toFixed(1)); r.setAttribute("y", (b.y - 2).toFixed(1)); r.setAttribute("width", (b.width + 8).toFixed(1)); r.setAttribute("height", (b.height + 4).toFixed(1)); r.setAttribute("rx", "5"); g.parentNode.insertBefore(r, g); } } catch (e) { } } });
    sv.querySelectorAll("path.fl").forEach((p) => { let h = false; if (H && p.dataset.l) { const q = p.dataset.l.split(">"), ka = laKeyN(q[0]), kb = laKeyN(q[1]); h = !!(ka && kb && H.E.has(ka + ">" + kb)); } p.classList.toggle("lahit", h); });
  }
  const lv = laLv(); if (lv) nh = lvMark();
  const v = document.getElementById("laVis"); if (v) v.textContent = LA.hit ? (sv || lv ? (nh ? `ในชาร์ตตอนนี้ไฮไลต์ ${fmt0(nh)} กล่อง` : "บัญชีในผลนี้ยังไม่มีกล่องในชาร์ต — กด แสดงชุดนี้ในชาร์ต") : "มุมมองชาร์ตนี้ไม่แสดงไฮไลต์") : "";
}
function laSync() {                                                      // สถานะปุ่มริบบอน + แถบการเลือก
  laBridgeAuto(); ctPaint(); if (typeof clrAllSync === "function") clrAllSync();
  const r = document.getElementById("flWs") || document.getElementById("rib"), main = laMain(),   /* ปุ่มของริบบอนอาจย้ายไปอยู่แถบซ้ายของผัง 5 แบบ */ n = LA.sel.size, ne = n || (F.accs ? F.accs.size : 0), ok = typeof nvGraph === "function";
  if (r) { const set = (c, on) => r.querySelectorAll(`[data-la="${c}"]`).forEach((b) => b.classList.toggle("dis", !on));
    set("find", ok); set("multi", main); set("all", main); set("clear", n > 0 || !!LA.res); set("flt", n > 0); set("tab", n > 0);
    r.querySelectorAll('[data-lat="exp"]').forEach((b) => b.classList.toggle("dis", !(main && n)));
    for (const k in LA_FN) set(k, ok && ne >= LA_FN[k][2]);
    const cur = LA.res ? (LA.kind === "rank" ? (LA.opt.rank === "deg" ? "deg" : LA.opt.rank === "hub" ? "hub" : "") : LA.kind) : "";
    r.querySelectorAll("[data-la]").forEach((b) => { const c = b.dataset.la; if (c === "multi") b.classList.toggle("on", LA.multi); else if (LA_FN[c]) b.classList.toggle("on", c === cur); });
    const nb = document.getElementById("laN"); if (nb) nb.textContent = n ? `(${n})` : "";
    r.querySelectorAll('[data-la="auto"]').forEach((b) => { b.classList.remove("dis"); b.classList.toggle("on", laAutoOn()); });
    laCtxPaint(); }
  const bar = document.getElementById("laBar"); if (!bar) return;
  bar.hidden = !main && !n && !ok; if (bar.hidden) return;
  const ch = [...LA.sel].slice(0, LA_CHIPS).map(([k, s]) => `<button type="button" class="lach" data-la="unsel" data-lk="${esc(k)}" style="--c:${s.col}" title="${esc(s.lab + (s.sub ? " · " + s.sub : ""))} — กดเพื่อเอาออกจากการเลือก"><i></i><span>${esc(laCut(s.lab, 24))}</span><b>✕</b></button>`).join("");
  bar.innerHTML = `<span class="labi">${IC("laSel", 15)}</span>` + (n ? `<b class="labn">เลือก ${fmt0(n)}</b><span class="labc">${ch}${n > LA_CHIPS ? `<span class="muted">+${n - LA_CHIPS}</span>` : ""}</span>` : `<span class="muted labn" title="กดกล่องในชาร์ต หรือค้นหาบัญชี เพื่อเลือก">ยังไม่ได้เลือก — กดกล่องในชาร์ต หรือค้นหาบัญชี</span><span class="labc"></span>`)
    + `<span class="labx">${LA.res && LA.kind === "netw" ? "" : laBrChip()}${laResChip()}${ok ? ibx("search", "เลือก / ค้นหาบัญชีใดก็ได้ในระบบ", 'data-la="find"') : ""}${n ? ibx("ctab", "เปิดเป็นแท็บชาร์ตใหม่ (ชาร์ตหลักไม่เปลี่ยน)", 'data-la="tab"') + ibx("laClr", "ล้างการเลือก", 'data-la="clear"') : ""}${typeof lhBtn === "function" ? lhBtn(1) : ""}${infoI(LA_HELP)}</span>`;
}
const laResChip = () => { const R = LA.res; if (!R || R.need || !LA.resAuto || !R.rows) return ""; const k = R.kind, am = (R.among || []).length;   // ผลวิเคราะห์อัตโนมัติแบบย่อในแถบการเลือก (กด = ไปที่แผงผล)
  const t = k === "dir" ? `ทำรายการกับ ${fmt0(R.rows.length)} บัญชี` : k === "netw" ? `ตัวเชื่อม ${fmt0(R.rows.length)} บัญชี${am ? ` · โอนตรง ${fmt0(am)} คู่` : ""}` : k === "com" ? `คู่โอนร่วม ${fmt0(R.rows.length)} บัญชี` : k === "mx" && window.lmxChip ? lmxChip(R) : "";
  return t ? `<button type="button" class="lach lares" data-la="gores" style="--c:#1565C0" title="ผลวิเคราะห์อัตโนมัติของที่เลือก — กดเพื่อไปที่แผงผล"><i></i><span>${t}</span></button>` : ""; };
/* กลุ่มปุ่มของที่เลือก ซ้ายสุดของแท็บ วิเคราะห์ (ผู้ใช้สั่ง 11 ธ.ค. 69 "เมื่อกดเลือกบัญชี ทั้งราย บช และ กลุ่ม บช. อยากให้ส่วน Ribbon แสดงหน้าต่างๆ พร้อมสำหรับการกด") :
   ดูเฉพาะที่เลือก (1 = บัญชีนั้น · 2 = คู่บัญชี ไป-กลับ · 3+ = ระหว่างที่เลือก) · ทุกรายการของที่เลือก · ไล่ก้อนเงิน · แท็บใหม่ · หน้าอื่นของบัญชีนั้น (เรียงกรรม / ผู้ถือบัญชี) · ขอ statement */
function laCtxPaint() {
  const box = document.getElementById("laCtx"); if (!box) return; const it = laItems(), n = it.length; box.hidden = !n; if (!n) return;
  const o = it[0], one = n === 1, what = !one ? "" : o.t === "g" ? "กลุ่มนี้" : o.t === "s" ? "ทุกบัญชีชื่อนี้" : "บัญชีนี้", md = laViewMode(n), stm = it.some((x) => x.t !== "c"), ai = one && o.t === "a" ? o.ai : -1;
  const pg = (k) => typeof TABS !== "undefined" && TABS.some((t) => t[0] === k) && !(typeof navNA === "function" && navNA(k)) && !(window.navNeed && navNeed[k] && !navNeed[k]());
  const B = (cx, ic, l, t, dis) => `<button type="button" class="i2b${dis ? " dis" : ""}" data-la="ctx" data-cx="${cx}" title="${esc(t)}" aria-label="${esc(t)}">${IC(ic, 22)}<span>${l}</span></button>`, S = (cx, ic, l, t) => i2s(ic, l, `data-la="ctx" data-cx="${cx}"`, t);
  let h = `<button type="button" class="i2b pri" data-la="flt" title="${esc(LA_VT[md])}" aria-label="${esc(LA_VT[md])}">${IC(md === "pair" ? "laDir" : md === "among" ? "laNet" : "filt", 22)}<span>${one ? "ดูเฉพาะ" + what : md === "pair" ? "ดูคู่บัญชี ไป-กลับ" : "ดูระหว่างที่เลือก"}</span></button>`;
  if (!one) h += B("all", "flow", "ทุกรายการของที่เลือก", laViewOk("all", it) || LA_VT.all, !!laViewOk("all", it));
  if (stm && typeof tlChunks === "function") h += B("tl", "route", "ไล่ก้อนเงิน", "Timeline ไล่ก้อนเงินของที่เลือก — กรองหน้าเป็นบัญชีที่เลือก แล้วไล่ทุกก้อนเงินออกก้อนใหญ่ต่อเองทุกทอดจนจบ");
  const sm = [i2s("ctab", "เปิดแท็บใหม่", 'data-la="tab"', "เปิดชาร์ตของที่เลือกในแท็บใหม่เหนือชาร์ต — ชาร์ตหลักไม่เปลี่ยน")];
  if (ai >= 0 && pg("acts")) sm.push(S("acts", "tline", "ไล่เงินเรียงกรรม", "เปิดหน้า ไล่เงินเรียงกรรม ของบัญชีนี้"));
  if (ai >= 0 && pg("dev")) sm.push(S("dev", "users", "ผู้ถือบัญชี (อุปกรณ์)", "เปิดหน้า ผู้ถือบัญชี (อุปกรณ์ · พิกัด) ของบัญชีนี้"));
  if (one && o.t === "c" && typeof stmReqBtn === "function") { const m = /data-stmq="([^"]*)"/.exec(stmReqBtn(o.s.sub, o.s.lab) || ""); if (m) sm.push(i2s("laPlus", "ขอ statement", `data-stmq="${m[1]}"`, "เพิ่ม / เอาออกจากรายการขอ statement (ตะกร้ามุมซ้ายล่าง)")); }
  document.getElementById("laCtxI").innerHTML = h + i2k(...sm);
  document.getElementById("laCtxL").innerHTML = one ? `ที่เลือก: <b>${esc(laCut(o.s.lab, 26))}</b>` : `ที่เลือก <b>${fmt0(n)}</b> รายการ`;
}
function laCtxCmd(cx) {
  const it = laItems(), o = it[0]; if (!o) return;
  if (cx === "all") { const why = laViewOk("all", it); return why ? toast(why) : laView("all"); }
  if (cx === "tl") { laView(it.length > 1 && !laViewOk("all", it) ? "all" : ""); return setTimeout(() => {   // ไล่ก้อนเงินของที่เลือก : ไม่มีก้อนถึงเกณฑ์ = ลดเกณฑ์ลงเองจนพบ (บัญชียอดเล็ก)
      if (typeof tlChunkSeed !== "function" || typeof tlOpenSeed !== "function") { if (typeof tlChunks === "function") tlChunks(0); return; }
      const m0 = typeof tlMinV === "function" ? tlMinV() : 5e6; let sd = null;
      for (const m of [m0, 1e6, 5e5, 1e5, 5e4, 2e4, 1e4].filter((m, i) => !i || m < m0)) { sd = tlChunkSeed(m, null); if (!sd || sd.items.length) break; }
      if (!sd) return toast("ไม่พบบัญชีที่มี statement ให้ไล่"); if (!sd.items.length) return toast(`ไม่พบรายการโอนออกตั้งแต่ ${M(sd.min)} ของที่เลือกในช่วงเวลาที่กรอง`);
      if (sd.min < m0) toast(`แสดงก้อนเงินออกตั้งแต่ ${M(sd.min)} ของที่เลือก`); tlOpenSeed(sd, false); }, 450); }
  if ((cx === "acts" || cx === "dev") && it.length === 1 && o.ai >= 0) {
    if (cx === "acts" && typeof AKV !== "undefined" && AKV.ai !== o.ai) { AKV.ai = o.ai; AKV.m = ""; AKV.sc = ""; AKV.g = ""; AKV.cp = 0; AKV.q = ""; }
    if (cx === "dev" && typeof DVS !== "undefined") DVS.a = o.ai;
    return go(cx); }
}
function laBrSig() { const n = LA.sel.size; return n >= 2 && n <= LA_EMAX && typeof nvGraph === "function" ? [...LA.sel.keys()].join(",") + "|" + [F.from, F.to, F.min || 0, LA.opt.K, LA.opt.skip, typeof NVOV_V !== "undefined" ? NVOV_V : 0].join("|") : ""; }
function laBrCalc() {                                                    // บัญชีสะพานเชื่อมของการเลือกปัจจุบัน (ไม่ดูทิศ ; กราฟตามช่วงวันที่ / ยอดขั้นต่ำของหน้า) — แคชตามการเลือก ; null = เลือกไม่ถึง 2 / เกินเพดาน
  const sig = laBrSig(); if (!sig) return null; if (LA.brc && LA.brc.sig === sig) return LA.brc;
  const G = nvGraph({ from: F.from, to: F.to, min: F.min || 0, mg: false }), X = laEnts(G), R = X.E.filter((e) => e.nodes.length).length >= 2 ? laNetw(G, X, { K: LA.opt.K, und: true, skip: LA.opt.skip }) : null;
  return (LA.brc = { sig, G, R, n: R ? R.rows.length : 0, h: R ? laHops(R.rows) : "" });
}
function laBridgeAuto() {                                                // เลือกตั้งแต่ 2 กล่อง = นับบัญชีสะพานเชื่อมให้เอง -> ชิปในแถบการเลือก
  const sig = laBrSig(); if (!sig) { LA.br = null; return; } if (LA.br && LA.br.sig === sig) return;
  if (LA.brc && LA.brc.sig === sig) { LA.br = { sig, n: LA.brc.n, h: LA.brc.h }; return; }
  LA.br = { sig, n: -1 }; clearTimeout(LA.brT);
  LA.brT = setTimeout(() => { if (!LA.br || LA.br.sig !== sig) return; const C = laBrCalc(); if (!C || C.sig !== sig) return; LA.br = { sig, n: C.n, h: C.h }; laSync(); }, 60);
}
const laHops = (rows) => { const h = {}; for (const b of rows) h[b.best] = (h[b.best] || 0) + 1; return Object.keys(h).sort((a, b) => a - b).map((k) => `${k} ทอด${+k === 2 ? " (ทำรายการกับทั้งคู่โดยตรง)" : ""} ${fmt0(h[k])}`).join(" · "); };
const laBrChip = () => { const b = LA.br; if (!b || b.n < 0 || LA.sel.size < 2) return "";
  return b.n ? `<button type="button" class="lach labr" data-la="bridge" style="--c:#E65100" title="พบบัญชีที่เป็นสะพานเชื่อมระหว่างที่เลือก ${fmt0(b.n)} บัญชี (ไม่เกิน ${LA.opt.K} ทอด ไม่ดูทิศ : ${b.h || ""}) — กดเพื่อดูในชาร์ตและแผงผลลัพธ์"><i></i><span>สะพานเชื่อม ${fmt0(b.n)}</span></button>`
    : `<span class="muted labr0" title="ไม่พบบัญชีที่เป็นสะพานเชื่อมระหว่างที่เลือก ภายใน ${LA.opt.K} ทอด (ไม่ดูทิศ)">ไม่พบสะพานเชื่อม</span>`; };
function laStale() { const b = document.querySelector('#laPn [data-la="rerun"]'); if (b && LA.res && LA.res.X) b.hidden = LA.res.X.sig === laEntKeys().join(","); }
function laOnDraw() {                                                    // ชาร์ตวาดใหม่ : ช่วงวันที่ / ยอดขั้นต่ำเปลี่ยน = คำนวณผลใหม่ ; นอกนั้นใส่ไฮไลต์เดิมกลับ
  if (LA.res && LA.G && LA.G.key !== [F.from, F.to, F.min || 0, 0].join("|")) return laRun(LA.kind, true);
  laApply(); laSync(); laStale();
}
function laMount() {                                                     // เรียกจาก pAna หลังวางหน้า
  const fl = document.getElementById("flow"); if (!fl) return;
  if (LA.keep) { Object.assign(LA, LA.keep); LA.keep = null; setTimeout(() => { if (LA.res) laPanel(); }, 0); }   // สลับแท็บชาร์ตกลับมา = คืนผลวิเคราะห์ของแท็บนั้น
  else { LA.res = null; LA.hit = null; LA.kind = ""; }                   // เปิดหน้าใหม่ = ไม่มีผลค้าง (การเลือกยังอยู่)
  if (window.MutationObserver) new MutationObserver(laOnDraw).observe(fl, { childList: true });
  const rib = document.getElementById("rib"); if (rib) rib.addEventListener("change", (e) => { const t = e.target; if (t.dataset && t.dataset.lax) { const v = t.value; t.value = ""; if (v) laExpand(v); } });
  if (!LA.mo && window.MutationObserver) { const md = document.getElementById("modal"); if (md) { LA.mo = new MutationObserver(() => { if (md.hidden && LA.autoPend) laAutoRun(); }); LA.mo.observe(md, { attributes: true, attributeFilter: ["hidden"] }); } }
  laSync(); if (LA.sel.size && !LA.res) laAutoRun();
}
function laRibbon(p) {                                                   // แท็บ วิเคราะห์ ของริบบอน 4 แท็บ (ผู้ใช้เลือก 7 ธ.ค. 69) : 1 = การเลือก · 2 = ความเชื่อมโยง · จัดอันดับ + ใช้การเลือก
  const T = (c, ic, l, t) => i2b(ic, l, `data-la="${c}"`, t), S = (c, ic, l, t) => i2s(ic, l, `data-la="${c}"`, t), fs = (k) => S(k, LA_FN[k][1], LA_FN[k][0], LA_FN[k][3]);
  const E = (v, ic, l, t) => i2s(ic, l, `data-la="exp" data-lv="${v}" data-lat="exp"`, t + " (ตามเส้นที่แสดงในชาร์ต)");
  const a = `<div class="i2g lactx" id="laCtx" hidden><div class="i2gi" id="laCtxI"></div><div class="i2gl" id="laCtxL"></div></div>` + i2g("การเลือก", T("find", "search", "ค้นหา / เลือกบัญชี", "ค้นหาบัญชีใดก็ได้ในระบบด้วยชื่อ / เลขบัญชี / ธนาคาร — ทั้งบัญชีที่มี statement และบัญชีคู่โอนที่ยังไม่มี — แล้วเพิ่มเข้าการเลือก (ไม่ต้องมีกล่องในชาร์ต)")
      + (window.abOpen ? i2b("swap", "ค้นหา A ⇄ B", 'data-abo="1"', "ค้นหาความเชื่อมโยงระหว่างฝั่ง A กับฝั่ง B — แต่ละฝั่งเลือกได้หลายรายการ ทั้งบัญชีที่มี statement / ไม่มี statement / ผู้บริจาค : โอนตรง 2 ทิศ · เส้นทางผ่านบัญชีอื่น · บัญชีที่เชื่อมทั้ง 2 ฝั่ง (เว้นฝั่ง B = เงินฝั่ง A ไปต่อที่ใด)") : "")
      + i2k(S("multi", "laMul", "เลือกหลายกล่อง", "เปิด = กดกล่องแล้วเลือกเพิ่ม / เอาออกทีละกล่อง (เท่ากับกด Ctrl / Shift ค้าง)"), S("all", "laAll", "เลือกทั้งหมด", "เลือกทุกกล่องบัญชีที่แสดงในชาร์ต"), S("clear", "laClr", "ล้างการเลือก", "ล้างการเลือกและปิดผลวิเคราะห์"))
      + i2k(E("o", "next", "ขยายตามเงินออก", "เพิ่มกล่องที่รับเงินจากกล่องที่เลือก"), E("i", "back", "ขยายตามเงินเข้า", "เพิ่มกล่องที่โอนเงินให้กล่องที่เลือก"), E("b", "swap", "ขยายทั้งสองทาง", "เพิ่มกล่องที่มีเส้นเงินต่อกับกล่องที่เลือกทั้งสองทาง")));
  const b = i2g("ความเชื่อมโยง · จัดอันดับ", (LA_FN.mx && window.lmxOk && lmxOk(1) ? T("mx", LA_FN.mx[1], LA_FN.mx[0], LA_FN.mx[3]) + i2k(fs("netw"), fs("dir"), fs("com")) + i2k(fs("path"), fs("hub"), fs("deg")) + i2k(fs("act")) : T("netw", LA_FN.netw[1], LA_FN.netw[0], LA_FN.netw[3]) + i2k(fs("dir"), fs("com"), fs("path")) + i2k(fs("hub"), fs("deg"), fs("act"))))
    + i2g("ใช้การเลือก", T("flt", "filt", "กรองตามที่เลือก", "กรองทั้งหน้าตามที่เลือก ไม่ต้องแยกฝั่งบัญชี / คู่โอน : เลือก 1 = ดูบัญชีนั้น · 2 = คู่บัญชี ไป-กลับ · 3 ขึ้นไป = รายการระหว่างที่เลือก (ย้อนกลับได้)")
      + i2k(S("auto", "laRun", "วิเคราะห์เอง", "เปิด (สีเหลือง) = เลือกบัญชี / กล่องแล้วระบบวิเคราะห์ให้เอง ไม่ต้องกดคำสั่ง : เลือก 1 = บัญชีที่ทำรายการด้วยโดยตรง · 2 ขึ้นไป = โอนตรงระหว่างกัน + บัญชีตัวเชื่อม — ปิดได้ (จำในเครื่องนี้)"), S("tab", "ctab", "เปิดแท็บใหม่", "เปิดชาร์ตของที่เลือกในแท็บใหม่เหนือชาร์ต (1 = บัญชีนั้น · 2 = คู่บัญชี ไป-กลับ · 3 ขึ้นไป = รายการระหว่างกัน) — ชาร์ตหลักไม่เปลี่ยน ปิดด้วย ✕ ที่แท็บ"),
        typeof netFromAna === "function" ? i2s("net", "หน้าเครือข่ายบัญชี", `data-neto="1"`, "เปิดหน้าเครือข่ายบัญชี (ตัวเชื่อมร่วม · เส้นทาง · บัญชีศูนย์กลาง) ด้วยบัญชีตามตัวกรองของหน้า") : ""));
  return p === 1 ? a : p === 2 ? b : a + b;
}
function laRs() { if (!LA.sel.size && !LA.res) return; LA.sel.clear(); Object.assign(LA, { res: null, hit: null, kind: "", resAuto: 0, wide: false }); laPanel(); laSelChanged(); }   // ปุ่ม กลับมุมมองเริ่มต้น : ล้างกล่องที่เลือกและไฮไลต์
document.addEventListener("czreset", (e) => { const el = e.detail && e.detail.el; if (el && el.closest("#lvBox")) setTimeout(laRs, 0); });   // ผังเส้นเงิน 5 แบบ วาดใหม่เองก่อน (linkview.js)
function laCmd(c, b) {                                                   // ปุ่มทุกปุ่มที่มี data-la (ริบบอน / แถบการเลือก / แผงผลลัพธ์)
  if (c === "exp") return laExpand(b && b.dataset.lv);                  // ขยายการเลือก (ปุ่มเล็ก 3 ทาง)
  if (c === "find") return laFind();
  if (c === "auto") { PREF.laAuto = !laAutoOn(); if (typeof savePref === "function") savePref(); laSync(); toast(laAutoOn() ? "เปิดวิเคราะห์เอง — เลือกแล้วระบบวิเคราะห์ให้ทันที" : "ปิดวิเคราะห์เอง — กดคำสั่งวิเคราะห์เองเมื่อต้องการ"); if (laAutoOn()) laAutoRun(); return; }
  if (c === "gores") { const pn = document.getElementById("laPn"); if (pn && !pn.hidden) pn.scrollIntoView({ behavior: "smooth", block: "nearest" }); return; }
  if (c === "ctx") return laCtxCmd(b && b.dataset.cx);
  if (c === "bridge" || c === "hub" || c === "deg" || c === "rerun" || c === "alt" || LA_FN[c]) LA.resAuto = 0;   // ผู้ใช้กดคำสั่งเอง = ไม่ใช่ผลอัตโนมัติ
  if (c === "bridge") { LA.opt.und = true; return laRun("netw"); }
  if (c === "multi") { LA.multi = !LA.multi; return laSync(); }
  if (c === "all" && laLv()) { const n = laPut(lvIds()); return toast(n ? `เลือกทุกคนที่แสดงในผังแล้ว (เพิ่ม ${fmt0(n)} รายการ)` : "เลือกทุกคนที่แสดงในผังอยู่แล้ว"); }
  if (c === "all") { const sv = laSvg(); if (!sv) return; sv.querySelectorAll(".fn[data-n]").forEach((g) => { const id = g.dataset.n.split(":")[1]; if (laCan(id)) return; const k = laKey(id); if (!laCovBy(k, laGOf(id)) && !laPartS(k)) { const f = flowInfo0(id); LA.sel.set(k, { id, lab: f.lab, sub: f.sub || "", col: f.col }); } }); return laSelChanged(); }
  if (c === "clear") { LA.sel.clear(); LA.res = null; LA.hit = null; LA.kind = ""; LA.resAuto = 0; laPanel(); return laSelChanged(); }
  if (c === "unsel") { LA.sel.delete(b.dataset.lk); return laSelChanged(); }
  if (c === "close") { LA.res = null; LA.hit = null; LA.kind = ""; LA.resAuto = 0; laPanel(); laApply(); return laSync(); }
  if (c === "wide") { LA.wide = !LA.wide; return laPanel(); }
  if (c === "rerun") return laRun(LA.kind);
  if (c === "hub" || c === "deg") { LA.opt.rank = c; return laRun("rank"); }
  if (LA_FN[c]) return laRun(c);
  if (c === "flt") return laFilter();
  if (c === "tab") return LA.sel.size ? laView("", true) : toast("เลือกบัญชีก่อน (กดกล่องในชาร์ต หรือค้นหาบัญชี)");
  const R = LA.res, G = LA.G; if (!R || !G) return;
  if (c === "nvx") { const x = +b.dataset.x, k = G.K[x], I = nvInf(G, x), was = nvOv().get(k) === 1; nvOvSet(k, was ? null : 1); if (!was) LA.opt.skip = true;   // ไม่นับรายบัญชี (ผู้ใช้สั่ง 7 ธ.ค. 69 แบบ ค)
    toast(was ? `นับ ${I.lab} เป็นตัวเชื่อมแล้ว` : `ไม่นับ ${I.lab} เป็นตัวเชื่อมแล้ว — จำไว้ในเครื่องนี้ (ดูรายชื่อ / นับกลับ ที่ปุ่ม ไม่นับร้านค้า / บัญชีกลาง)`); return laRun(LA.kind, true); }
  if (c === "skl") return laSkipList();
  if (c === "show") { if (!R.hitN || !R.hitN.size) return; toast(`กรองชาร์ตด้วยบัญชี ${fmt0(R.hitN.size)} บัญชีของผลนี้ (กด ย้อนกลับ ได้)`); F.pvx = true; if (F.fls === "lk" && !perOn()) F.fls = "sum"; return laAna([...R.hitN]); }   // pvx = ชาร์ตแบบคอลัมน์ (ภาพคู่บัญชีไม่มีกล่องให้ไฮไลต์)
  if (c === "tabshow") { if (!R.hitN || !R.hitN.size) return; const xs = [...R.hitN];
    return ctOpen("ผล: " + laTitle(R), [], () => { F.accs = new Set(xs.map((x) => G.AI[x]).filter((ai) => ai >= 0)); F.gx = new Set(); F.cpa = new Set(xs.flatMap((x) => G.MEM[x])); F.cpg = new Set(); F.q = ""; F.dn = false; F.noAuto = false; F.chain = []; F.pvx = true; if (F.fls === "lk" && !perOn()) F.fls = "sum"; }); }
  if (c === "lac") return window.lacOpen ? lacOpen() : toast("โหลดชาร์ตผลวิเคราะห์ไม่สำเร็จ — โหลดหน้าใหม่");
  if (c === "alt") { if (!R.alt) return; LA.opt.und = true; LA.opt.tm = R.alt.tm; return laRun(LA.kind); }
  if (c === "txall") { const es = [...(R.hitE || [])]; if (!es.length) return toast("ผลนี้ไม่มีเส้นเงินให้แสดงรายการ"); return laTx("รายการทั้งหมดของผล: " + laTitle(R), "", es.map((e) => ({ e })), false, null); }
  if (c === "mxc") return window.lmxClick ? lmxClick(R, b) : undefined;
  if (c === "am") { const a = R.among[+b.dataset.i]; if (!a) return; const E = R.X.E; return laTx(`โอนตรง: ${E[a.a].lab} → ${E[a.b].lab}`, `${fmt(a.v)} บาท · ${fmt0(a.n)} ครั้ง`, a.es.map((e) => ({ e })), false, [...new Set(a.es.flatMap((e) => [G.eU[e], G.eV[e]]))]); }
  if (c === "addk") { const x = +b.dataset.x, I = nvInf(G, x), k = G.K[x]; if (!laUncover(k, I.g)) LA.sel.set(k, { id: laIdOf(G, x), lab: I.lab, sub: I.sub, col: I.col }); toast(laCovBy(k, I.g) ? "เพิ่มเข้าการเลือกแล้ว" : "เอาออกจากการเลือกแล้ว"); return laSelChanged(); }
  if (c === "bk") { const B = R.B[+b.dataset.b]; if (!B) return; FHIST.push(fSnap()); F.from = B.from; F.to = B.to; const p = document.getElementById("fFrom"), q = document.getElementById("fTo"); if (p) p.value = F.from; if (q) q.value = F.to; F.noAuto = false; toast(`กรองช่วง ${dTh(F.from)} – ${dTh(F.to)} (ย้อนกลับได้)`); if (ANA_UPD) ANA_UPD(); }
}
function laExpand(dir) {                                                 // ขยายการเลือกตามเส้นที่แสดงในชาร์ต : o ปลายทาง / i ต้นทาง / b ทั้งสองทาง
  if (laLv()) { if (!LA.sel.size) return toast("เลือกคนในผังก่อน แล้วจึงขยายตามเส้นเงิน"); const m = laPut(lvNear(dir)); return toast(m ? `เพิ่ม ${fmt0(m)} รายการเข้าการเลือก` : "ไม่มีคนอื่นที่ต่อกับคนที่เลือกในทิศนี้ (ตามที่แสดงในผัง)"); }
  const sv = laSvg(); if (!sv || !LA.sel.size) return; const cur = new Set(LA.sel.keys()); let n = 0;
  const put = (id) => { if (laCan(id)) return; const k = laKey(id); if (laCovBy(k, laGOf(id)) || laPartS(k)) return; const f = flowInfo0(id); LA.sel.set(k, { id, lab: f.lab, sub: f.sub || "", col: f.col }); n++; };
  sv.querySelectorAll("path.fl[data-l]").forEach((p) => { const q = p.dataset.l.split(">"), ia = q[0].split(":")[1], ib = q[1].split(":")[1], ka = laOk(ia) ? laKey(ia) : "", kb = laOk(ib) ? laKey(ib) : "";
    if (dir !== "i" && ka && cur.has(ka)) put(ib); if (dir !== "o" && kb && cur.has(kb)) put(ia); });
  toast(n ? `เพิ่ม ${fmt0(n)} กล่องเข้าการเลือก` : "ไม่มีกล่องที่ต่อกับกล่องที่เลือกในทิศนี้ (ตามเส้นที่แสดงในชาร์ต)"); if (n) laSelChanged();
}
function laFilter() {                                                    // กรองทั้งหน้าตามที่เลือก : 1 = บัญชีนั้น · 2 = คู่บัญชี ไป-กลับ · 3 ขึ้นไป = รายการระหว่างที่เลือก (กติกาเดียวกับหน้าต่างเลือกบัญชี)
  if (!LA.sel.size) return; laView("");
}
function laAna(xs) {                                                     // กรองหน้าวิเคราะห์ด้วยบัญชีชุดนี้ : บัญชีที่มี statement = ฝั่งบัญชี ; ทุกบัญชีของชุด = ฝั่งคู่โอน
  const G = LA.G; if (!G || !xs || !xs.length) return; FHIST.push(fSnap());
  F.accs = new Set(xs.map((x) => G.AI[x]).filter((ai) => ai >= 0)); F.gx = new Set(); F.cpa = new Set(xs.flatMap((x) => G.MEM[x])); F.cpg = new Set(); F.q = ""; F.dn = false; F.noAuto = false;
  const q = document.getElementById("fQ"); if (q) q.value = ""; if (ANA_UPD) ANA_UPD();
}

/* ---------- ค้นหาบัญชี : ทุกบัญชีที่ปรากฏใน statement (มี / ยังไม่มี statement) -> เพิ่มเข้าการเลือก ---------- */
const laIdOf = (G, x) => (G.AI[x] >= 0 && acK(G.AI[x]) === G.K[x] ? "a" + G.AI[x] : G.CI[x] >= 0 ? "c" + G.CI[x] : "");
function laFindIdx() {                                                   // ตลอดช่วงข้อมูล ไม่จำกัดตามช่วงวันที่ / ยอดขั้นต่ำ / ตัวกรองของหน้า
  const G = nvGraph({ from: DB.lo, to: DB.hi, min: 0, mg: false });
  if (LA.FI && LA.FI.G === G) return LA.FI;
  const nm = Array.from({ length: G.n }, () => new Set()), nsp = (t) => String(t || "").replace(/\s+/g, "");
  DB.cps.forEach((c, ci) => { const x = G.id.get(cpK(ci)); if (x != null && c[1]) nm[x].add(c[1]); });   // ชื่อทุกแบบที่ statement พิมพ์ของบัญชีเดียวกัน
  const rows = [];
  for (let x = 0; x < G.n; x++) {
    const I = nvInf(G, x), ps = new Set(); for (const e of G.out[x]) ps.add(G.eV[e]); for (const e of G.inn[x]) ps.add(G.eU[e]);
    if (!ps.size && G.AI[x] < 0) continue;
    const dg = String(I.sub || "").replace(/\D/g, ""), names = [I.lab, ...nm[x]].join(" ");
    rows.push({ x, I, gl: nvGl(I.g), st: I.stm ? "มี statement" : "ยังไม่มี statement", deg: ps.size, vIn: G.sIn[x], vOut: G.sOut[x], alt: nm[x].size > 1 ? nm[x].size : 0, br: 0, bp: 0,
      s: `${names} ${nsp(names)} ${I.sub} ${dg}${dg.length === 10 ? ` ${dg.slice(0, 3)}-${dg.slice(3, 4)}-${dg.slice(4, 9)}-${dg.slice(9)}` : ""}` });
  }
  return (LA.FI = { G, rows });
}
/* หน้าต่างเลือกบัญชี = ปุ่ม บัญชี (แท็บหน้าหลัก) + ค้นหาบัญชี (แท็บวิเคราะห์) ใช้หน้าต่างเดียวกัน (ผู้ใช้เลือกรวม 7 ธ.ค. 69 : "อยากให้เหมือนการเลือกแบบหน้าแรก แต่ทำเป็น Pop up ขึ้นมาแบบหน้าเชื่อมโยง"
   + "ค้นหาแบบ บัญชีเดียวก็ได้ หรือคู่บัญชีก็ได้ ไม่จำเป็นต้องกดทั้ง 2 ฝั่ง")
   รุ่นสองช่อง (ผู้ใช้เลือก "แบบ ก สองช่อง" 7 ธ.ค. 69 — กังวลว่าบัญชี / กลุ่มมากแล้วต้องคอยหุบ-เปิด) : ช่องซ้าย = รายการกลุ่ม / ประเภทบัญชี (ช่องติ๊ก = ทั้งกลุ่ม) + ผลค้นหา / ที่เลือกแล้ว / สะพานเชื่อม
   ช่องขวา = บัญชีของรายการที่กดทางซ้าย (มี statement ก่อน ต่อด้วยยังไม่มี statement) ไม่มีหุบ-เปิด ; มือถือ = ช่องซ้ายเป็นแถวชิปเลื่อนข้างด้านบน
   การเลือก = LA.sel ชุดเดียว ; ปุ่มดู : เลือก 1 = ดูบัญชีนี้ · 2 = คู่บัญชี ไป-กลับ · 3 ขึ้นไป = รายการระหว่างที่เลือก (หรือทุกรายการของที่เลือก) ; แท็บใหม่ = ผลเดียวกันในแท็บชาร์ต */
const LP_LIM = 120, LP_GX = ["t1", "pan", "pco", "ath", "rel", "tre", "con", "bld", "ctr", "lnd", "nom", "trip", "com", "kpk", "sst", "sus"];
const LP_HELP = "หน้าต่างเดียวสำหรับเลือกบัญชี ทั้งเพื่อดูในชาร์ต และเพื่อวิเคราะห์ความเชื่อมโยง · ช่องซ้าย = กลุ่ม / ประเภทบัญชี : กดชื่อกลุ่ม = รายชื่อบัญชีของกลุ่มนั้นแสดงในช่องขวาทันที (บัญชีที่มี statement ก่อน ต่อด้วยบัญชีที่ยังไม่มี statement) ไม่ต้องหุบ-เปิด · ช่องติ๊กหน้าชื่อกลุ่ม = เลือกทั้งกลุ่ม (รวมบัญชีของกลุ่มที่ยังไม่มี statement ซึ่งเห็นจาก statement ของบัญชีอื่น) · ติ๊กบัญชีในช่องขวา = เลือกรายบัญชี · พิมพ์ชื่อ เลขบัญชี (มีหรือไม่มีขีด) หรือธนาคาร = ค้นทุกบัญชีทุกกลุ่ม (ผลค้นหาอยู่บนสุดของช่องซ้าย) · ผู้บริจาค = ค้นในรายชื่อผู้บริจาคไปพร้อมกัน (ผู้บริจาคไม่ใช่คู่โอนในรายการ เพราะเงินบริจาคเข้าเป็นยอดรวมรายเดือน จึงเลือกเป็นบัญชีในชาร์ตไม่ได้ — กดชื่อ = ไล่เงินผู้บริจาครายนั้น ; statement บางธนาคารตัดท้ายชื่อเป็น ++ หรือพิมพ์แค่เลขท้ายบัญชี ระบบจับชื่อเต็มที่ขึ้นต้นตรงกับชื่อที่ถูกตัด และเลขบัญชีเต็มที่เลขท้ายตรง ให้ป้าย ตรงบางส่วน = ยังไม่ยืนยันตัวบุคคล) · ที่เลือกแล้ว = ดู / เอาออก · ไม่ต้องแยกเลือกฝั่งบัญชี / ฝั่งคู่โอน : เลือก 1 รายการ = ดูบัญชีนี้ · 2 รายการ = ดูคู่บัญชี เงินไป-กลับระหว่างกัน (อ่าน statement ทั้ง 2 ฝั่ง) · 3 รายการขึ้นไป = รายการระหว่างที่เลือก หรือทุกรายการของที่เลือก · แท็บใหม่ = เปิดผลเดียวกันในแท็บชาร์ตเหนือชาร์ต ชาร์ตหลักไม่เปลี่ยน · วิเคราะห์ = เชื่อมโยงโดยตรง / คู่โอนร่วม / เส้นทาง / เครือข่ายเชื่อมต่อ · สะพานเชื่อม = เลือกตั้งแต่ 2 รายการ ระบบหาบัญชีที่อยู่บนทางเชื่อมระหว่างกันให้เอง (นับทอดสั้นสุด ไม่ดูทิศเงิน ตามช่วงวันที่และยอดขั้นต่ำของหน้า) · ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่การสรุปบทบาท · บัญชีที่ยังไม่มี statement เห็นเฉพาะรายการกับบัญชีที่มี statement · เงินเข้า-ออก / คู่โอน ในรายการ = ตลอดช่วงข้อมูล";
const LA_VIEW = { one: "ดูบัญชีนี้", pair: "ดูคู่บัญชี (ไป-กลับ)", among: "ดูรายการระหว่างที่เลือก", all: "ดูทุกรายการของที่เลือก" };
const LA_VT = { one: "กรองหน้าให้เห็นทุกรายการของบัญชี / กลุ่มที่เลือก (ย้อนกลับได้)", pair: "กรองหน้าให้เห็นเฉพาะเงินไป-กลับระหว่าง 2 รายการที่เลือก — ภาพคู่บัญชี อ่าน statement ทั้ง 2 ฝั่ง (ย้อนกลับได้)",
  among: "กรองหน้าให้เห็นเฉพาะรายการโอนระหว่างบัญชี / กลุ่มที่เลือกด้วยกัน (ย้อนกลับได้)", all: "กรองหน้าให้เห็นทุกรายการของบัญชี / กลุ่มที่เลือก รวมรายการกับบัญชีอื่น (ย้อนกลับได้)" };
const laItOf = (G, r) => ({ id: laIdOf(G, r.x), lab: r.I.lab, sub: r.I.sub, col: r.I.col });
const laGrpIt = (g) => ({ id: "G" + g, lab: nvGl(g), sub: "ทั้งกลุ่ม", col: DB.groups[g][2] });
function laAK() { if (!LA.ak) { LA.ak = new Map(); DB.accounts.forEach((a, i) => LA.ak.set(acK(i), i)); } return LA.ak; }
function laItems() {                                                     // การเลือก -> [{k, s, t: a มี statement | c ยังไม่มี statement | g ทั้งกลุ่ม, ai, g}]
  const AK = laAK();
  return [...LA.sel].map(([k, s]) => { if (k[0] === "G") return { k, s, t: "g", g: +k.slice(1), ai: -1 };
    const sa = laSA(k); if (sa) return { k, s, t: "s", ais: sa.slice(), ai: sa[0], g: -1 };   // กล่องรายชื่อ = บัญชีที่มี statement ทุกบัญชีของชื่อนั้น
    const ai = AK.has(k) ? AK.get(k) : -1; return { k, s, t: ai >= 0 ? "a" : "c", ai, g: -1 }; });
}
const laViewMode = (n) => (n === 1 ? "one" : n === 2 ? "pair" : "among");
function laViewOk(mode, it) {                                            // "" = ทำได้ ; ข้อความ = เหตุผล
  if (!it.length) return "ยังไม่ได้เลือกบัญชี";
  if (mode === "pair" && it.length !== 2) return "คู่บัญชีต้องเลือก 2 รายการ";
  if (mode === "all") { const nc = it.filter((o) => o.t === "c").length; if (nc && nc < it.length) return "บัญชีที่ยังไม่มี statement ดูทุกรายการรวมกับบัญชีอื่นไม่ได้ — ใช้ ดูคู่บัญชี / ดูรายการระหว่างที่เลือก"; }
  return "";
}
function laViewSets(mode, it) {                                          // ฝั่ง X = บัญชีมี statement / ทั้งกลุ่ม ; ฝั่ง Y = คู่โอน (filterTx นับรายการระหว่าง X กับ Y จาก statement ฝั่งใดก็ได้)
  const S = { accs: new Set(), gx: new Set(), cpa: new Set(), cpg: new Set(), note: "" };
  const X = (o) => { if (o.t === "a") S.accs.add(o.ai); else if (o.t === "s") o.ais.forEach((ai) => S.accs.add(ai)); else if (o.t === "g") S.gx.add(o.g); }, Y = (o) => { if (o.t === "g") S.cpg.add(o.g); else if (o.t === "s") o.ais.forEach((ai) => S.cpa.add(acK(ai))); else S.cpa.add(o.k); };
  if (mode === "pair") { let a = it.findIndex((o) => o.t === "a" || o.t === "s"); if (a < 0) a = it.findIndex((o) => o.t === "g");
    if (a < 0) { it.forEach(Y); S.note = "ทั้ง 2 บัญชียังไม่มี statement — แสดงรายการของทั้งสองบัญชีกับบัญชีที่มี statement"; } else { X(it[a]); Y(it[1 - a]); } }
  else if (mode === "among") it.forEach((o) => { X(o); Y(o); });
  else if (it.every((o) => o.t === "c")) it.forEach(Y); else it.forEach(X);   // one / all
  return S;
}
function laViewApply(mode, it) {                                         // ตั้งตัวกรองของหน้า (ไม่บันทึกประวัติ)
  const S = laViewSets(mode, it); F.accs = S.accs; F.gx = S.gx; F.cpa = S.cpa; F.cpg = S.cpg; F.q = ""; F.dn = false; F.noAuto = false; F.chain = [];
  if (mode === "pair") F.pvx = false; return S;
}
const laTabLab = (it) => (it.length === 1 ? it[0].s.lab : it.length === 2 ? `${laCut(it[0].s.lab, 18)} ⇄ ${laCut(it[1].s.lab, 18)}` : `${laCut(it[0].s.lab, 18)} + ${it.length - 1}`);
function laView(mode, tab) {                                             // ปุ่มดู (หน้าต่างเลือกบัญชี / กรองตามที่เลือก / แท็บใหม่) ; mode ว่าง = ตามจำนวนที่เลือก
  const it = laItems(); mode = mode || laViewMode(it.length); const why = laViewOk(mode, it); if (why) return toast(why);
  if (tab) return ctOpen(laTabLab(it), it.map((o) => o.s.col), () => laViewApply(mode, it));
  FHIST.push(fSnap()); const S = laViewApply(mode, it), q = document.getElementById("fQ"); if (q) q.value = "";
  toast((S.note ? S.note + " · " : "") + LA_VIEW[mode] + " (กด ย้อนกลับ ได้)"); if (ANA_UPD) ANA_UPD();
}
function laFind(q0) { return laPick("link", q0); }
const laNm = () => typeof perOn === "function" && perOn() && typeof nmExpand === "function", laNmOf = (r) => r.I.lab;   // ค้นหาแบบรายคน (ชื่อไทย-อังกฤษ) เฉพาะเว็บที่เปิด per
function laPick(src, q0) {
  if (typeof nvGraph !== "function") return toast("โหลดตัวคำนวณเครือข่ายบัญชีไม่สำเร็จ — โหลดหน้าใหม่แล้วลองอีกครั้ง");
  const FI = laFindIdx(), G = FI.G, need = { dir: 1, com: 2, path: 2, netw: 2 };
  if (!FI.LP) { for (const r of FI.rows) r.sl = r.s.toLowerCase(); FI.byK = new Map(FI.rows.map((r) => [G.K[r.x], r])); FI.ST = FI.rows.filter((r) => r.I.stm);
    const st = new Map(), ns = new Map(), add = (m, g, r) => { let a = m.get(g); if (!a) m.set(g, (a = [])); a.push(r); }, vs = (p, q) => q.vIn + q.vOut - (p.vIn + p.vOut);
    for (const r of FI.rows) { const g = r.I.g; if (!DB.groups[g] || LA_SKIPG.includes(DB.groups[g][0])) continue; add(r.I.stm ? st : ns, g, r); }
    for (const a of st.values()) a.sort(vs); for (const a of ns.values()) a.sort(vs);
    const gs = [...new Set([...st.keys(), ...ns.keys()])].sort((a, b) => a - b);
    FI.LP = { st, ns, gs, gx: gs.filter((g) => st.has(g) || LP_GX.includes(DB.groups[g][0])) }; }
  const P = FI.LP, V = LA.pv || (LA.pv = {}), isG = (a) => typeof a === "number" && (P.st.has(a) || P.ns.has(a));
  V.q = q0 || ""; V.lim = {};
  if (!isG(V.last)) V.last = P.gs.find((g) => P.st.has(g)) ?? P.gs[0];   // เปิดครั้งแรก = กลุ่มแรกที่มีบัญชี statement ; ครั้งต่อไป = กลุ่มที่ดูล่าสุด
  V.act = V.q.trim() ? "q" : V.last;
  if (!LA.sel.size && src === "acc" && (F.accs || new Set()).size + (F.gx || new Set()).size + (F.cpa || new Set()).size + (F.cpg || new Set()).size <= 12) {   /* ตัวกรองที่มาจากผลวิเคราะห์ (หลายร้อยบัญชี) ไม่ดึงเข้าการเลือก — เคยดึง 712 บัญชีจนดูเหมือนยกเลิกไม่ได้ (15 ธ.ค. 69) */                                   // เปิดจากปุ่ม บัญชี = เริ่มจากตัวกรองบัญชี / คู่โอนที่ใช้อยู่
    const pk = (k) => { const r = FI.byK.get(k); if (r) LA.sel.set(G.K[r.x], laItOf(G, r)); };
    (F.accs || []).forEach((ai) => pk(acK(ai))); (F.gx || []).forEach((g) => LA.sel.set("G" + g, laGrpIt(g))); (F.cpa || []).forEach(pk); (F.cpg || []).forEach((g) => LA.sel.set("G" + g, laGrpIt(g)));
    if (LA.sel.size) { LA.tabbed = true; laSelChanged(); } }
  const cov = (r) => laCovBy(G.K[r.x], r.I.g), on = (r) => !!cov(r), qq = () => V.q.trim().toLowerCase();   // เลือกอยู่ = เลือกตรง หรือถูกครอบโดยทั้งกลุ่ม / ชื่อเดียวกัน
  const mt = (r, q, q2) => !q || r.sl.includes(q) || (q2 && q2 !== q && r.sl.includes(q2));
  const gc = (g) => (DB.groups[g] ? DB.groups[g][2] : "#8A94A6");
  const brSync = () => {                                                 // ใส่ทอด / จำนวนคู่ของสะพานเชื่อมลงแถว (ตามการเลือกปัจจุบัน)
    const C = laBrCalc(), sig = C ? C.sig : ""; if (V.brSig === sig && V.brFI === FI) return C;
    for (const r of FI.rows) { r.br = 0; r.bp = 0; } V.brL = [];
    if (C && C.R) { for (const b of C.R.rows) { const r = FI.byK.get(C.G.K[b.x]); if (r) { r.br = b.best; r.bp = b.pairs; r.bv = b.v; V.brL.push(r); } } V.brL.sort((p, q) => p.br - q.br || q.bp - p.bp || q.bv - p.bv); }
    V.brSig = sig; V.brFI = FI; return C; };
  const rowH = (r, gl) => { const cv = cov(r), o = !!cv, g = r.I.g, by = cv && cv !== G.K[r.x] ? (cv[0] === "G" ? "ทั้งกลุ่ม" : "ชื่อเดียวกัน") : "";   // 1 แถว = 1 บัญชี (ช่องติ๊ก + ชื่อ + เลขบัญชี / ธนาคาร + ยอด) ; gl = บอกชื่อกลุ่มด้วย (ผลรวมหลายกลุ่ม) ; by = ถูกครอบโดยรายการใด
    return `<label class="lpr${o ? " on" : ""}" style="--c:${gc(g)}" title="${esc(r.I.lab + " · " + r.I.sub + " · " + r.st + (r.br ? ` · สะพานเชื่อม ${r.br} ทอด (${r.bp} คู่)` : "") + (by ? ` · เลือกอยู่ผ่าน "${by}" — เอาติ๊กออก = เลือกต่อเฉพาะบัญชีอื่นที่เหลือ` : ""))}"><input type="checkbox" data-lpx="${r.x}"${o ? " checked" : ""}>`
      + `<span class="lprn"><b>${esc(r.I.lab)}</b><small>${esc(r.I.sub)}${gl && DB.groups[g] ? ` · ${esc(nvGl(g))}` : ""}${r.I.stm ? (gl ? " · มี statement" : "") : ` · คู่โอน ${fmt0(r.deg)}`} · ${M(r.vIn + r.vOut)}</small></span>${by ? `<em class="lpbt lpby">${by}</em>` : ""}${r.br ? `<em class="lpbt">${r.br} ทอด</em>` : ""}</label>`; };
  const shH = (t, n, c) => `<div class="lpsh"${c ? ` style="--c:${c}"` : ""}>${c ? "<i></i>" : ""}<b>${t}</b><span>${fmt0(n)}</span></div>`;
  const matches = () => { const q = qq(); if (!q) return null; const q2 = q.replace(/[\s-]/g, ""), m = new Map();
    for (const g of P.gs) { const st = (P.st.get(g) || []).filter((r) => mt(r, q, q2)), ns = (P.ns.get(g) || []).filter((r) => mt(r, q, q2)); if (st.length || ns.length) m.set(g, { st, ns }); }
    if (laNm()) { const H = []; for (const v of m.values()) H.push(...v.st, ...v.ns); const X = nmExpand(H, FI.rows, laNmOf);   /* ชื่อไทย / อังกฤษ ที่อาจเป็นคนเดียวกัน (เว็บที่เปิด per) */
      for (const r of X) { if (!DB.groups[r.I.g] || LA_SKIPG.includes(DB.groups[r.I.g][0])) continue; r.xp = 1; let v = m.get(r.I.g); if (!v) m.set(r.I.g, (v = { st: [], ns: [] })); (r.I.stm ? v.st : v.ns).push(r); } }
    return m; };
  const dnOk = () => typeof dnQ === "function" && typeof loadDonors === "function" && typeof donorShow === "function" && qq().length >= 3;
  const dnHits = () => {                                                 // ผู้บริจาค (ไฟล์ผู้บริจาค ชุดหลัก) ที่ตรงคำค้น — ผู้บริจาคไม่ใช่คู่โอนในรายการ (เงินบริจาคเข้าเป็นยอดรวมรายเดือน) จึงไม่อยู่ในรายการบัญชี
    if (!dnOk()) return null; const q = V.q.trim();
    if (!DN) { if (!V.dnL) { V.dnL = 1; loadDonors().then(() => { V.dnL = 0; if ($i("lpGl")) paint(true); }, () => { V.dnL = 0; V.dnE = 1; if ($i("lpGl")) paint(true); }); } return { q, L: null }; }
    if (V.dnC && V.dnC.q === q && V.dnC.n === DN.d.length) return V.dnC;
    if (!DN._tt || DN._tt.length !== DN.d.length) { const t = new Float64Array(DN.d.length); for (const x of DN.x) t[x[0]] += x[4]; DN._tt = t; }
    const mf = dnQ(q), L = []; DN.d.forEach((d, i) => { const h = mf(d[0], d[2]); if (h) L.push([i, h]); }); L.sort((a, b) => DN._tt[b[0]] - DN._tt[a[0]]);
    return (V.dnC = { q, n: DN.d.length, L }); };
  const leftH = (MQ, C) => {                                             // ช่องซ้าย : ผลค้นหา / ที่เลือกแล้ว / สะพานเชื่อม + ทุกกลุ่ม (เลื่อนในช่อง ไม่มีหุบ-เปิด)
    const selC = new Map(); for (const k of LA.sel.keys()) { const sa = laSA(k); if (sa) { sa.forEach((ai) => selC.set(DB.accounts[ai].g, (selC.get(DB.accounts[ai].g) || 0) + 1)); continue; } const r = FI.byK.get(k); if (r) selC.set(r.I.g, (selC.get(r.I.g) || 0) + 1); }
    const sp = (a, ic, lab, n, cls) => `<div class="lpgi lpsp${V.act === a ? " on" : ""}${cls || ""}" data-lpa="${a}" tabindex="0" role="button">${IC(ic, 15)}<span class="lpgt"><b>${lab}</b></span><em class="lpgc">${fmt0(n)}</em></div>`;
    let h = "";
    if (MQ) { let n = 0; for (const m of MQ.values()) n += m.st.length + m.ns.length; h += sp("q", "search", "ผลค้นหา", n, n ? "" : " z"); }
    const DH = dnHits(); if (DH) h += DH.L ? sp("dn", "users", "ผู้บริจาค", DH.L.length, " lpdng" + (DH.L.length ? "" : " z")) : `<div class="lpgi lpsp lpdng${V.act === "dn" ? " on" : ""}" data-lpa="dn" tabindex="0" role="button">${IC("users", 15)}<span class="lpgt"><b>ผู้บริจาค</b></span><em class="lpgc">${V.dnE ? "!" : "…"}</em></div>`;
    h += sp("sel", "laSel", "ที่เลือกแล้ว", LA.sel.size, LA.sel.size ? "" : " z");
    if (C && C.R) h += sp("br", "laNet", "สะพานเชื่อม", C.n, " lpbrg");
    h += `<div class="lpgsep">กลุ่ม / ประเภทบัญชี</div>`;
    return h + P.gs.map((g) => {
      const st = (P.st.get(g) || []).length, ns = (P.ns.get(g) || []).length, m = MQ ? MQ.get(g) : null, mn = m ? m.st.length + m.ns.length : 0;
      const gon = LA.sel.has("G" + g), sc = selC.get(g) || 0, gx = P.gx.includes(g), nm = nvGl(g);
      return `<div class="lpgi${V.act === g ? " on" : ""}${gon ? " gon" : ""}${MQ && !mn ? " z" : ""}" data-lpa="${g}" tabindex="0" role="button" style="--c:${gc(g)}" title="${esc(nm)} — กดเพื่อดูรายชื่อบัญชี${gx ? " · ช่องติ๊ก = เลือกทั้งกลุ่ม" : ""}">`
        + (gx ? `<input type="checkbox" data-lpg="${g}"${gon ? " checked" : ""} title="เลือกทั้งกลุ่ม" aria-label="เลือกทั้งกลุ่ม ${esc(nm)}">` : `<span class="lpgx0"></span>`)
        + `<span class="lpgd"></span><span class="lpgt"><b>${esc(nm)}</b><small>${MQ ? (mn ? `พบ ${fmt0(mn)}` : "ไม่พบ") : [st ? `มี statement ${fmt0(st)}` : "", ns ? `ยังไม่มี ${fmt0(ns)}` : ""].filter(Boolean).join(" · ")}</small></span>`
        + (gon ? `<em class="lpgn">ทั้งกลุ่ม</em>` : sc ? `<em class="lpgn">${fmt0(sc)}</em>` : "") + `</div>`; }).join(""); };
  const rightH = (MQ, C) => {                                            // ช่องขวา : บัญชีของรายการที่กดทางซ้าย
    const q = qq(), a = V.act, lim = V.lim[a] || LP_LIM;
    const more = (n) => (n > lim ? `<button type="button" class="lpo lpm" data-lpm="${a}">แสดงเพิ่ม ${fmt0(Math.min(200, n - lim))} จาก ${fmt0(n)}</button>` : "");
    if (a === "br") { const B = V.brL || [];
      return `<div class="lprh" style="--c:#E65100"><span class="lpgd"></span><b>สะพานเชื่อม ${fmt0(B.length)} บัญชี</b><small>${esc(C && C.h ? C.h : "")}</small>${C && C.n ? `<button type="button" class="chip sm lafsee" data-lafn="1" title="ปิดหน้าต่างนี้ แล้วแสดงเส้นเงินของเครือข่ายเชื่อมต่อในชาร์ตและแผงผลลัพธ์">${IC("laNet", 13)} ดูเส้นเงินในชาร์ต</button>` : ""}</div>`
        + `<p class="muted lpnote">ไม่เกิน ${LA.opt.K} ทอด · ไม่ดูทิศ · ตามช่วงวันที่ / ยอดขั้นต่ำของหน้า · เป็นข้อเท็จจริงทางบัญชี ไม่ใช่บทบาท</p>`
        + (B.length ? B.slice(0, lim).map((r) => rowH(r, true)).join("") + more(B.length) : `<p class="muted lafe">${LA.sel.size < 2 ? "เลือกตั้งแต่ 2 รายการ ระบบจะหาสะพานเชื่อมให้เอง" : "ไม่พบบัญชีสะพานเชื่อม"}</p>`); }
    if (a === "dn") { const DH = dnHits(), q0 = esc(V.q.trim());
      const top = `<div class="lprh" style="--c:#F9A825"><span class="lpgd"></span><b>ผู้บริจาค “${q0}”</b><small>${DH && DH.L ? `พบ ${fmt0(DH.L.length)} บัญชี (ชุดหลัก)` : ""}</small><button type="button" class="chip sm" data-lpdq="1" title="ปิดหน้าต่างนี้ แล้วค้นในรายชื่อผู้บริจาคทั้งหมด รวมผู้บริจาครายย่อย (ผลค้นหาอยู่ใต้ชาร์ต)">${IC("search", 13)} ค้นทั้งหมดรวมรายย่อย</button></div>`
        + `<p class="muted lpnote">ผู้บริจาคไม่ใช่คู่โอนในรายการ (เงินบริจาคเข้าบัญชีรับบริจาคเป็นยอดรวมรายเดือน) จึงเลือกเป็นบัญชีในชาร์ตไม่ได้ — กดชื่อ = ไล่เงินผู้บริจาครายนั้นในชาร์ต · <span class="dnpm">ตรงบางส่วน</span> = statement ตัดท้ายชื่อ (++) หรือเห็นแค่เลขท้าย ยังไม่ยืนยันตัวบุคคล</p>`;
      if (!DH || !DH.L) return top + `<p class="muted lafe">${V.dnE ? "โหลดรายชื่อผู้บริจาคไม่ได้" : "กำลังถอดรหัสรายชื่อผู้บริจาค…"}</p>`;
      if (!DH.L.length) return top + `<p class="muted lafe">ไม่พบในรายชื่อผู้บริจาคชุดหลัก — กด ค้นทั้งหมดรวมรายย่อย</p>`;
      return top + DH.L.slice(0, lim).map(([i, h]) => { const d = DN.d[i];
        return `<button type="button" class="lpdr" data-lpdn="${i}" title="ไล่เงินผู้บริจาครายนี้ในชาร์ต"><span class="lprn"><b>${esc(d[2] || "ไม่ระบุชื่อ")}${h > 1 ? ` <span class="dnpm">ตรงบางส่วน</span>` : ""}</b><small>${esc([d[1], d[0]].filter(Boolean).join(" "))} · ${esc(d[3] || "")} · ${M(DN._tt[i] || 0)}</small></span>${IC("flow", 14)}</button>`; }).join("") + more(DH.L.length); }
    if (a === "sel") { const it = laItems();
      if (!it.length) return `<p class="muted lafe">ยังไม่ได้เลือก — กดชื่อกลุ่มแล้วติ๊กบัญชี ติ๊กหน้าชื่อกลุ่ม = ทั้งกลุ่ม หรือพิมพ์ค้นหา</p>`;
      return `<div class="lprh"><b>ที่เลือกแล้ว ${fmt0(it.length)} รายการ</b><small>เอาติ๊กออก = เอาออกจากการเลือก</small><button type="button" class="chip sm" data-lafc="1">ล้างทั้งหมด</button></div>`
        + it.map((o) => { if (o.t === "g") return `<label class="lpr on" style="--c:${o.s.col}"><input type="checkbox" data-lpg="${o.g}" checked><span class="lprn"><b>${esc(o.s.lab)}</b><small>ทั้งกลุ่ม (รวมบัญชีของกลุ่มที่ยังไม่มี statement)</small></span></label>`;
          const r = FI.byK.get(o.k); return r ? rowH(r, true) : `<label class="lpr on" style="--c:${o.s.col}"><input type="checkbox" data-lafu="${esc(o.k)}" checked><span class="lprn"><b>${esc(o.s.lab)}</b><small>${esc(o.s.sub || "")}</small></span></label>`; }).join(""); }
    if (a === "q" && laNm()) { const all = []; for (const m of (MQ || new Map()).values()) all.push(...m.st, ...m.ns);   /* รายคน : บัญชีของคนเดียวกัน (ชื่อตรงกัน หรือชื่อไทย-อังกฤษที่อาจเป็นคนเดียวกัน) อยู่กลุ่มเดียว ติ๊กทั้งกลุ่มได้ */
      const C = nmCluster(all, laNmOf), multi = C.filter((c) => c.length > 1), one = C.filter((c) => c.length === 1).map((c) => c[0]); V.cl = multi; const out = [];
      multi.forEach((c, i) => { c.sort((p, q) => (q.I.stm ? 1 : 0) - (p.I.stm ? 1 : 0) || q.vIn + q.vOut - p.vIn - p.vOut); const nOn = c.filter(on).length, th = c.filter((r) => nmTh(r, laNmOf)).length, mix = th && th < c.length, lab = (c.find((r) => nmTh(r, laNmOf)) || c[0]).I.lab, v = c.reduce((t, r) => t + r.vIn + r.vOut, 0);
        out.push(`<label class="lpsh lpper${nOn === c.length ? " on" : ""}"><input type="checkbox" data-lpp="${i}"${nOn === c.length ? " checked" : ""}${nOn && nOn < c.length ? ' data-mid="1"' : ""}><b>${esc(lab)}</b><span>${fmt0(c.length)} บัญชี${mix ? ` · ไทย ${fmt0(th)} · อังกฤษ ${fmt0(c.length - th)}` : ""} · ${M(v)}</span>${c.some((r) => r.xp) || mix ? '<em class="lpbt lpby" title="ชื่อสะกดไทย / อังกฤษ หรือธนาคารตัดท้ายชื่อ — ระบบจับจากเสียงของชื่อ ยังไม่ยืนยันว่าเป็นคนเดียวกัน">อาจเป็นคนเดียวกัน</em>' : ""}</label>`);
        c.forEach((r) => out.push(rowH(r, true))); });
      if (one.length) { out.push(shH(multi.length ? "บัญชีอื่นที่ตรงคำค้น" : "บัญชีที่ตรงคำค้น", one.length)); one.slice(0, lim).forEach((r) => out.push(rowH(r, true))); }
      const tot = all.length;
      return `<div class="lprh"><b>ผลค้นหา “${esc(V.q.trim())}”</b><small>พบ ${fmt0(tot)} บัญชี${multi.length ? ` · ${fmt0(multi.length)} คนที่มีหลายบัญชี` : ""}</small></div>`
        + (tot ? out.join("") + more(one.length) : `<p class="muted lafe">ไม่พบบัญชีที่ตรงกับ “${esc(V.q.trim())}”</p>`); }
    if (a === "q") { let tot = 0, k = 0; const out = [];
      for (const [g, m] of MQ || []) { const rs = m.st.concat(m.ns); tot += rs.length; if (k >= lim) continue;
        out.push(shH(esc(nvGl(g)), rs.length, gc(g))); for (const r of rs) { if (k >= lim) break; out.push(rowH(r, false)); k++; } }
      return `<div class="lprh"><b>ผลค้นหา “${esc(V.q.trim())}”</b><small>พบ ${fmt0(tot)} บัญชี${MQ && MQ.size ? ` ใน ${fmt0(MQ.size)} กลุ่ม` : ""}</small></div>`
        + (tot ? out.join("") + more(tot) : `<p class="muted lafe">ไม่พบบัญชีที่ตรงกับ “${esc(V.q.trim())}”</p>`); }
    const g = a, q2 = q.replace(/[\s-]/g, ""), st = (P.st.get(g) || []).filter((r) => mt(r, q, q2)), ns = (P.ns.get(g) || []).filter((r) => mt(r, q, q2));
    const gon = LA.sel.has("G" + g), allSt = st.length > 0 && st.every(on);
    return `<div class="lprh" style="--c:${gc(g)}"><span class="lpgd"></span><b>${esc(nvGl(g))}</b><small>${q ? `ตรงคำค้น ${fmt0(st.length + ns.length)}` : ""}</small>`
      + (P.gx.includes(g) ? `<label class="lpwg" title="ทุกบัญชีของกลุ่ม รวมบัญชีที่ยังไม่มี statement (เห็นจาก statement ของบัญชีอื่น)"><input type="checkbox" data-lpg="${g}"${gon ? " checked" : ""}> ทั้งกลุ่ม</label>` : "")
      + (st.length ? `<button type="button" class="chip sm" data-lpga="${g}">${allSt ? "ยกเลิกบัญชีที่มี statement" : "ติ๊กทุกบัญชีที่มี statement"}</button>` : "") + `</div>`
      + (gon ? `<p class="lpnote">เลือกทั้งกลุ่มอยู่ — นับทุกบัญชีของกลุ่ม รวมบัญชีที่ยังไม่มี statement</p>` : "")
      + (st.length ? shH("มี statement", st.length) + st.map((r) => rowH(r, false)).join("") : "")
      + (ns.length ? shH("ยังไม่มี statement", ns.length) + ns.slice(0, lim).map((r) => rowH(r, false)).join("") + more(ns.length) : "")
      + (st.length || ns.length ? "" : `<p class="muted lafe">${q ? "ไม่พบบัญชีในกลุ่มนี้ที่ตรงคำค้น" : "ไม่มีบัญชี"}</p>`); };
  const $i = (id) => document.getElementById(id);
  const paintFoot = (C) => {
    const it = laItems(), n = it.length, md = laViewMode(n);
    const ch = it.slice(0, 10).map((o) => `<button type="button" class="lach" data-lafu="${esc(o.k)}" style="--c:${o.s.col}" title="${esc(o.s.lab + (o.s.sub ? " · " + o.s.sub : ""))} — กดเพื่อเอาออก"><i></i><span>${esc(laCut(o.s.lab, 20))}</span><b>✕</b></button>`).join("");
    const bc = C && C.R ? (C.n ? `<button type="button" class="lach labr${V.act === "br" ? " on" : ""}" data-lpb="1" style="--c:#E65100" title="บัญชีที่อยู่บนทางเชื่อมระหว่างที่เลือก ${fmt0(C.n)} บัญชี (${C.h}) — กดเพื่อดูรายชื่อ"><i></i><span>สะพานเชื่อม ${fmt0(C.n)}</span></button>` : `<span class="muted labr0">ไม่พบสะพานเชื่อม</span>`) : "";
    const vb = n ? [md, ...(n >= 2 ? ["all"] : [])].map((m, i) => { const why = laViewOk(m, it); return why && i ? "" : `<button type="button" class="chip sm${i ? "" : " lpgo"}${why ? " dis" : ""}" data-lpv="${m}" title="${esc(why || LA_VT[m])}">${IC(m === "pair" ? "laDir" : m === "among" ? "laNet" : "flow", 14)} ${m === "one" && it[0].t === "g" ? "ดูทั้งกลุ่มนี้" : m === "one" && it[0].t === "s" ? "ดูทุกบัญชีชื่อนี้" : LA_VIEW[m]}</button>`; }).join("")
      + `<button type="button" class="chip sm" data-lpt="1" title="เปิดผลเดียวกับปุ่มดูในแท็บชาร์ตใหม่เหนือชาร์ต — ชาร์ตหลักไม่เปลี่ยน ; ปิดด้วย ✕ ที่แท็บ">${IC("ctab", 14)} แท็บใหม่</button>` : "";
    const an = n ? `<span class="lpsep">วิเคราะห์</span>` + Object.keys(need).map((k) => `<button type="button" class="chip sm${n < need[k] ? " dis" : ""}" data-lafr="${k}" title="${esc(LA_FN[k][3])}${n < need[k] ? ` — เลือกอย่างน้อย ${need[k]} รายการ` : ""}">${IC(LA_FN[k][1], 14)} ${LA_FN[k][0]}</button>`).join("") : "";
    $i("laFdF").innerHTML = `<div class="lafsel"><b class="lafn">${n ? `เลือก ${fmt0(n)}` : `<span class="muted">ยังไม่ได้เลือก — กดกลุ่มแล้วติ๊กบัญชี หรือพิมพ์ค้นหา</span>`}</b><span class="labc">${ch}${n > 10 ? `<span class="muted">+${n - 10}</span>` : ""}</span>${bc}${n ? ibx("laClr", "ล้างการเลือกทั้งหมด", 'data-lafc="1"') : ""}</div>`
      + `<div class="lafa">${laNm() && window.abFromSel ? `<button type="button" class="chip sm lpab" data-lpab="1" title="แบ่งเป็น 2 ฝั่ง : ที่เลือกอยู่ = ฝั่ง A แล้วเลือกฝั่ง B — หาเฉพาะเงินระหว่าง 2 ฝั่ง (โอนตรง ไป-กลับ / เส้นทางผ่านบัญชีอื่น / บัญชีที่เชื่อมทั้ง 2 ฝั่ง) ไม่หาเส้นทางภายในฝั่งเดียวกัน">${IC("swap", 14)} เทียบ 2 ฝั่ง A ⇄ B</button>` : ""}${vb}${an}<button type="button" class="chip sm lpcpb" data-lpcp="1" title="ตัวเลือกเสริม: จำกัดเฉพาะรายการที่โอนกับกลุ่ม / บัญชีคู่โอนที่เลือก (แผงตัวกรองคู่โอน)">${IC("users", 14)} เฉพาะที่โอนกับ…</button><button type="button" class="chip sm lafd" data-lacl="1">เสร็จ</button></div>`; };
  const paint = (keep) => { const C = brSync(), L = $i("lpGl"), R = $i("lpAc"); if (!L || !R) return;
    if (V.act === "br" && !(C && C.R)) V.act = V.last; if (V.act === "q" && !qq()) V.act = V.last; if (V.act === "dn" && !dnOk()) V.act = V.last;
    const MQ = matches(), DH = V.act === "q" && MQ && !MQ.size ? dnHits() : null; if (DH && DH.L && DH.L.length) V.act = "dn";   // ไม่พบในรายการบัญชี แต่พบในรายชื่อผู้บริจาค = แสดงผู้บริจาคเอง
    const ls = L.scrollTop, ll = L.scrollLeft, rs = keep ? R.scrollTop : 0;
    L.innerHTML = leftH(MQ, C); R.innerHTML = rightH(MQ, C); R.querySelectorAll("[data-mid]").forEach((x) => { x.indeterminate = true; }); L.scrollTop = ls; L.scrollLeft = ll; R.scrollTop = rs; paintFoot(C); };
  const act = (a) => { V.act = a; if (isG(a)) V.last = a; V.lim = {}; paint();
    const el = $i("lpGl") && $i("lpGl").querySelector(".lpgi.on"); if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest", inline: "nearest" }); };
  openModal(`<div class="lafm-h">${IC("bank", 17)}<b>เลือกบัญชี / บุคคล</b>${infoI(LP_HELP)}${typeof lhBtn === "function" ? lhBtn(1) : ""}<span class="hx">${ibx("x", "ปิด", 'data-lacl="1"')}</span></div>
    <div class="lafm-t"><label class="sbox lafq">${IC("search", 16)}<input type="search" id="laFq" value="${esc(V.q)}" placeholder="พิมพ์ชื่อ / เลขบัญชี / ธนาคาร — ค้นได้ทุกบัญชีทุกกลุ่ม" autocomplete="off" aria-label="ค้นหาบัญชี"></label></div>
    <div class="lpw"><div class="lpgl" id="lpGl" aria-label="กลุ่ม / ประเภทบัญชี"></div><div class="lpac" id="lpAc" aria-label="รายชื่อบัญชี"></div></div><div class="lafb" id="laFdF"></div>`, "lafm lpk");
  const box = $i("modalBox"), after = () => { if (LA.sel.size) LA.tabbed = true; paint(true); laSelChanged(); };
  const put = (r) => LA.sel.set(G.K[r.x], laItOf(G, r));
  box.onchange = (e) => { const t = e.target; if (!t.dataset) return;
    if (t.dataset.lpx != null) { const r = FI.byK.get(G.K[+t.dataset.lpx]); if (!r) return;
      if (t.checked) { if (!on(r)) put(r); return after(); }
      const w = laUncover(G.K[r.x], r.I.g); if (w === "G" || w === "S") toast(`เอาออกจาก "${w === "G" ? "ทั้งกลุ่ม" : "ชื่อเดียวกัน"}" แล้ว — เลือกต่อเฉพาะบัญชีอื่นที่เหลือเป็นรายบัญชี`); return after(); }
    if (t.dataset.lpg != null) { const g = +t.dataset.lpg, k = "G" + g; if (t.checked) laGrpOn(g); else LA.sel.delete(k); return after(); }
    if (t.dataset.lpp != null) { const c = (V.cl || [])[+t.dataset.lpp]; if (!c) return; if (t.checked) c.forEach((r) => { if (!on(r)) put(r); }); else c.forEach((r) => { if (on(r)) laUncover(G.K[r.x], r.I.g); }); return after(); } };
  box.onclick = (e) => { const q = (z) => e.target.closest(z); let t;
    if (q("[data-lacl]")) { LA.pickDone = LA.sel.size ? 1 : 0; if (LA.sel.size) laTabAna(); return closeModal(); }   // เสร็จ / ปิด = วิเคราะห์เอง + แสดงที่เลือกในชาร์ต (laAutoShow)
    if (q("[data-lpab]")) { closeModal(); return abFromSel(); }
    if (q("[data-lpcp]")) { closeModal(); return setTimeout(() => typeof cpgOpen === "function" && cpgOpen(), 0); }   // ตัวเลือกเสริม เฉพาะที่โอนกับ… (app.js)
    if (e.target.tagName === "INPUT") { if (e.target.dataset.lafu != null) { LA.sel.delete(e.target.dataset.lafu); return after(); } return; }   // ช่องติ๊ก = onchange (ไม่สลับกลุ่มที่ดู)
    if ((t = q("[data-lpa]"))) { const a = t.dataset.lpa; return act(/^\d+$/.test(a) ? +a : a); }
    if ((t = q("[data-lpga]"))) { const g = +t.dataset.lpga, s = qq(), vis = (P.st.get(g) || []).filter((r) => mt(r, s, s.replace(/[\s-]/g, ""))); if (!vis.length) return;
      const all = vis.every(on); if (all) { LA.sel.delete("G" + g); for (const r of vis) { if (on(r)) laUncover(G.K[r.x], r.I.g); } } else for (const r of vis) { if (!on(r)) put(r); } return after(); }
    if ((t = q("[data-lpm]"))) { const k = t.dataset.lpm; V.lim[k] = (V.lim[k] || LP_LIM) + 200; return paint(true); }
    if (q("[data-lpb]")) return act(V.act === "br" ? V.last : "br");
    if ((t = q("[data-lpdn]"))) { const i = +t.dataset.lpdn, d = DN && DN.d[i]; if (!d) return; closeModal(); return donorShow([i], d[2] || [d[1], d[0]].filter(Boolean).join(" ")); }   // ไล่เงินผู้บริจาครายนี้ (app.js)
    if (q("[data-lpdq]")) { const s = V.q.trim(), x = document.getElementById("fQ"); closeModal(); if (x) x.value = s; return donorSearch(s, true); }      // ค้นรายชื่อผู้บริจาคทั้งหมด รวมรายย่อย (ผลใต้ชาร์ต)
    if ((t = q("[data-lafu]"))) { LA.sel.delete(t.dataset.lafu); return after(); }
    if (q("[data-lafc]")) { LA.sel.clear(); return after(); }
    if ((t = q("[data-lpv]"))) { if (t.classList.contains("dis")) return toast(t.title); closeModal(); return laView(t.dataset.lpv); }
    if (q("[data-lpt]")) { closeModal(); return laView("", true); }
    if (q("[data-lafn]")) { closeModal(); return laCmd("bridge"); }
    if ((t = q("[data-lafr]"))) { if (t.classList.contains("dis")) return toast(`เลือกอย่างน้อย ${need[t.dataset.lafr]} รายการก่อน`); closeModal(); return laCmd(t.dataset.lafr); } };
  box.onkeydown = (e) => { if (e.key !== "Enter" && e.key !== " ") return; const t = e.target; if (t.classList && t.classList.contains("lpgi")) { e.preventDefault(); t.click(); } };
  box.oninput = (e) => { if (e.target.id !== "laFq") return; const v = e.target.value; clearTimeout(LA.fqT);
    LA.fqT = setTimeout(() => { V.q = v; V.lim = {}; V.act = v.trim() ? (V.act === "dn" ? "dn" : "q") : V.last; paint(); }, 180); };   // พิมพ์ = ผลค้นหาทุกกลุ่ม ; ลบคำค้น = กลับกลุ่มที่ดูล่าสุด
  paint();
  const qi = $i("laFq"); if (qi && !(window.matchMedia && matchMedia("(hover:none)").matches)) setTimeout(() => qi.focus(), 30);
}


/* ---------- แท็บชาร์ต (ผู้ใช้เลือกแบบ ก 7 ธ.ค. 69 : "แยกออกมาดูอีกชาร์ตเป็นอีกหน้าต่างได้ เหมือน new tab และกดปิดเปิดได้") ----------
   แถบแท็บเหนือชาร์ต = ชาร์ตหลัก + แท็บที่เปิดจากการเลือก (แสดงเมื่อมีแท็บเพิ่ม) ; แต่ละแท็บเก็บตัวกรอง / ประวัติย้อนกลับ / การเลือก / ผลวิเคราะห์ของตัวเอง
   สลับแท็บ = ทั้งหน้าเปลี่ยนตามแท็บนั้น ; ✕ = ปิดแท็บ (กลับชาร์ตหลัก) ; ล้าง / ย้อนกลับ มีผลเฉพาะแท็บที่เปิดอยู่ */
const CT = { tabs: [], cur: -1, main: null, seq: 0 }, CT_MAX = 8;
const ctClone = (o) => ({ ...o, accs: new Set(o.accs), gx: new Set(o.gx || []), kinds: new Set(o.kinds), cpg: new Set(o.cpg), cpa: new Set(o.cpa || []), pq: new Set(o.pq), chain: (o.chain || []).map((a) => (Array.isArray(a) ? [...a] : [a])) });
const ctSave = () => ({ F: fSnap(), H: FHIST.slice(), sel: new Map(LA.sel), res: LA.res, hit: LA.hit, kind: LA.kind, G: LA.G });
function ctLoad(s) { F = ctClone(s.F); FHIST = s.H.slice(); LA.sel = new Map(s.sel); LA.tabbed = LA.sel.size > 0; LA.keep = s.res ? { res: s.res, hit: s.hit, kind: s.kind, G: s.G } : null; LA.res = null; LA.hit = null; LA.kind = ""; }
function ctStash() { const s = ctSave(); if (CT.cur < 0) CT.main = s; else if (CT.tabs[CT.cur]) CT.tabs[CT.cur].st = s; return s; }
function ctOpen(lab, cols, apply) {
  if (CT.tabs.length >= CT_MAX) return toast(`เปิดแท็บชาร์ตได้ไม่เกิน ${CT_MAX} แท็บ — ปิดแท็บที่ไม่ใช้ก่อน`);
  const s = ctStash(); F = ctClone(s.F); FHIST = []; apply(); LA.res = null; LA.hit = null; LA.kind = ""; LA.keep = null;
  CT.tabs.push({ id: ++CT.seq, lab, cols: (cols || []).slice(0, 3), st: null }); CT.cur = CT.tabs.length - 1;
  toast(`เปิดแท็บ “${lab}” — ชาร์ตเดิมอยู่ที่แท็บ ชาร์ตหลัก`); pAna();
}
function ctGo(i) { if (i === CT.cur || (i >= 0 && !CT.tabs[i]) || (i < 0 && !CT.main)) return; ctStash(); ctLoad(i < 0 ? CT.main : CT.tabs[i].st); CT.cur = i; pAna(); }
function ctClose(i) {
  if (!CT.tabs[i]) return;
  if (CT.cur !== i) { CT.tabs.splice(i, 1); if (CT.cur > i) CT.cur--; return ctPaint(); }
  CT.tabs.splice(i, 1); CT.cur = -1; if (CT.main) ctLoad(CT.main); pAna();
}
function ctPaint() {
  const el = document.getElementById("ctTabs"); if (!el) return; el.hidden = !CT.tabs.length; if (el.hidden) { el.innerHTML = ""; return; }
  const tab = (i, lab, cols, x) => `<div class="ctab${CT.cur === i ? " on" : ""}" role="tab" aria-selected="${CT.cur === i}"><button type="button" class="ctb" data-ct="${i}" title="${esc(lab)}">${(cols || []).map((c) => `<i style="--c:${c}"></i>`).join("")}<span>${esc(lab)}</span></button>${x ? `<button type="button" class="ctx" data-ctx="${i}" title="ปิดแท็บนี้" aria-label="ปิดแท็บ ${esc(lab)}">✕</button>` : ""}</div>`;
  el.innerHTML = tab(-1, "ชาร์ตหลัก", [], false) + CT.tabs.map((t, i) => tab(i, t.lab, t.cols, true)).join("")
    + `<button type="button" class="ctn${LA.sel.size ? "" : " dis"}" data-ctn="1" title="${LA.sel.size ? "เปิดแท็บใหม่จากบัญชีที่เลือก" : "เลือกบัญชี (กดกล่องในชาร์ต หรือค้นหาบัญชี) แล้วกดเพื่อเปิดแท็บใหม่"}" aria-label="แท็บใหม่">${IC("laPlus", 14)}</button>`
    + infoI("แท็บชาร์ต : แต่ละแท็บเก็บตัวกรอง ประวัติย้อนกลับ การเลือก และผลวิเคราะห์ของตัวเอง — สลับแท็บแล้วทั้งหน้า (ชาร์ต ตาราง ตัวเลข) เปลี่ยนตามแท็บนั้น · ปุ่ม + / แท็บใหม่ = เปิดชาร์ตของบัญชีที่เลือก (1 = บัญชีนั้น · 2 = คู่บัญชีไป-กลับ · 3 ขึ้นไป = รายการระหว่างกัน) · ✕ = ปิดแท็บ · แท็บหายเมื่อโหลดหน้าใหม่");
  el.onclick = (e) => { const t = e.target.closest("[data-ct],[data-ctx],[data-ctn]"); if (!t) return; e.stopPropagation();
    if (t.dataset.ctx != null) return ctClose(+t.dataset.ctx); if (t.dataset.ctn) return LA.sel.size ? laView("", true) : toast("เลือกบัญชีก่อน (กดกล่องในชาร์ต หรือค้นหาบัญชี)"); ctGo(+t.dataset.ct); };
}

/* ---------- แผงผลลัพธ์ ---------- */
const laAltHtml = (R) => (R.alt ? ` · <span class="lawarn">ไม่พบตามทิศเงิน</span> — ถ้าไม่ดูทิศ${R.kind === "path" && LA.opt.tm && !R.alt.tm ? " และไม่เรียงตามเวลา" : ""} พบ ${R.kind === "path" ? `${fmt0(R.alt.n)} เส้นทาง` : R.alt.n ? `ตัวกลาง ${fmt0(R.alt.n)} บัญชี` : `เส้นเงิน ${fmt0(R.alt.e)} เส้น`} <button type="button" class="chip sm" data-la="alt" title="เปลี่ยนตัวเลือกเป็น ไม่ดูทิศ แล้วแสดงผล">แสดง</button>` : "");
const laTitle = (R) => (R.kind === "rank" ? (LA_RANK.find((x) => x[0] === LA.opt.rank) || LA_RANK[0])[1].split(" (")[0] : LA_FN[R.kind][0] === "เส้นทาง" ? "เส้นทางระหว่างกล่อง" : LA_FN[R.kind][0]);
const laSelNames = () => (LA.sel.size ? [...LA.sel.values()].map((x) => x.lab) : [...(F.accs || [])].map((ai) => (DB.accounts[ai] || {}).name));   // ชื่อไฟล์ส่งออก (8 ธ.ค. 69)
const laSelFile = () => (typeof fList === "function" ? fList(laSelNames(), 3) : "");
const laAccCell = (G, x, I, plus) => `<span class="laac">${plus ? `<button type="button" class="ibx sm laadd${LA.sel.has(G.K[x]) ? " on" : ""}" data-la="addk" data-x="${x}" title="เพิ่มเข้า / เอาออกจากการเลือก" aria-label="เพิ่มเข้าการเลือก">${IC(LA.sel.has(G.K[x]) ? "check" : "laMul", 13)}</button>` : ""}${plus && G.AI[x] < 0 && LA.kind !== "dir" && typeof nvOv === "function" ? `<button type="button" class="ibx sm lanx${nvOv().get(G.K[x]) === 1 ? " on" : ""}" data-la="nvx" data-x="${x}" title="ไม่นับบัญชีนี้เป็นตัวเชื่อม / ทางผ่าน (เช่น ร้านค้า / บัญชีกลาง) — จำไว้ในเครื่องนี้ ; นับกลับได้ที่ปุ่ม ไม่นับร้านค้า / บัญชีกลาง" aria-label="ไม่นับบัญชีนี้">${IC("laNo", 13)}</button>` : ""}<span class="gbar" style="--c:${I.col}">${esc(I.lab)} <small class="muted">${esc(I.sub)}${I.stm ? " · มี statement" : ""}</small>${window.susTag ? susTag(I.sub, I.lab, "s") : ""}</span></span>`;
function laOptHtml(k) {
  const o = LA.opt, sel = (key, list, lab) => `<label class="laol">${lab}<select data-lao="${key}">${list.map(([v, l]) => `<option value="${v}"${String(o[key]) === String(v) ? " selected" : ""}>${l}</option>`).join("")}</select></label>`,
    tg = (key, lab, tip, dis) => `<button type="button" class="chip sm${o[key] ? " on" : ""}${dis ? " dis" : ""}" data-lat="${key}" title="${esc(tip)}"${dis ? " disabled" : ""}>${lab}</button>`;
  const hop = sel("K", [[2, "2 ทอด"], [3, "3 ทอด"], [4, "4 ทอด"]], "ไม่เกิน"), dir = sel("und", [[false, "ตามทิศเงิน"], [true, "ไม่ดูทิศ"]], "ทิศ"), sk = tg("skip", "ไม่นับร้านค้า", "ไม่นับร้านค้าเครือ / ตัวกลางรับชำระเงิน / หน่วยงานรัฐ / ธนาคาร / มูลนิธิ / ใช้จ่ายส่วนตัว / กองทุน-ประกัน ที่ยังไม่มี statement และบัญชีที่กด ⦸ ไม่นับเอง เป็นตัวเชื่อม (บริษัทที่ยังไม่รู้ว่าทำอะไรไม่ถูกตัดเอง)");
  if (k === "com" || k === "mx") return sk;                                          // ลักษณะ รับ-ส่ง แยกเรียงเวลา / เวลาไม่เรียง เสมอ (9 ธ.ค. 69)
  if (k === "path") return hop + dir + tg("tm", "เรียงตามเวลา", "แต่ละทอดต้องเกิดหลังทอดก่อนหน้า (ใช้ไม่ได้เมื่อไม่ดูทิศ)", o.und) + (o.tm && !o.und ? sel("gap", LA_GAP, "ห่างกันไม่เกิน") : "") + sk;
  if (k === "netw") return hop + dir + sk;
  if (k === "rank") return sel("rank", LA_RANK, "จัดตาม") + sel("scope", [["all", "ทั้งเครือข่าย"], ["near", "เฉพาะที่เชื่อมกับที่เลือก"]], "ขอบเขต") + sk;
  if (k === "act") return sel("bk", [["auto", "อัตโนมัติ"], ["m", "เดือน"], ["q", "ไตรมาส"], ["y", "ปี"]], "ช่วงละ");
  return "";
}
function laPanel() {
  const card = document.querySelector(".flws .flowcard") || document.querySelector("#flow") && document.querySelector("#flow").parentNode; if (!card) return;
  let pn = document.getElementById("laPn"); const R = LA.res;
  const was = (card.classList.contains("lapn-on") ? 1 : 0) + (card.classList.contains("lapn-w") ? 2 : 0), redraw = (now) => { if (now !== was && ANA_UPD && innerWidth >= 1180) setTimeout(ANA_UPD, 0); else if (typeof flZoomApply === "function") flZoomApply(); };
  if (!R) { if (pn) { pn.hidden = true; pn.innerHTML = ""; } card.classList.remove("lapn-on", "lapn-w"); return redraw(0); }
  if (!pn) { pn = document.createElement("aside"); pn.id = "laPn"; pn.className = "lapn"; card.appendChild(pn);
    pn.addEventListener("change", (e) => { const t = e.target, k = t.dataset && t.dataset.lao; if (!k) return; const v = t.value; LA.opt[k] = k === "K" || k === "gap" ? +v : k === "und" ? v === "true" : v; laRun(LA.kind, true); });
    pn.addEventListener("click", (e) => { const t = e.target.closest("[data-lat]"); if (!t || t.disabled) return; LA.opt[t.dataset.lat] = !LA.opt[t.dataset.lat]; laRun(LA.kind, true); });
    pn.addEventListener("mouseover", (e) => { const tr = e.target.closest("tr[data-lak]"), sv = laSvg(); if (!sv) return; sv.querySelectorAll(".lahov").forEach((x) => x.classList.remove("lahov"));
      if (tr) { const ks = tr.dataset.lak.split("|"), AK = laAK(); if (typeof snOf === "function") ks.slice().forEach((k) => { const ai = AK.get(k); if (ai != null) ks.push("S" + snOf(ai)); });   // + กล่องรายชื่อ (โหมดเป็นกลุ่ม)
        sv.querySelectorAll(".fn[data-n]").forEach((g) => { if (ks.includes(laKeyN(g.dataset.n))) g.classList.add("lahov"); }); } });
    pn.addEventListener("mouseleave", () => { const sv = laSvg(); if (sv) sv.querySelectorAll(".lahov").forEach((x) => x.classList.remove("lahov")); }); }
  pn.hidden = false; card.classList.add("lapn-on"); card.classList.toggle("lapn-w", LA.wide); card.classList.toggle("lapn-auto", !!LA.resAuto);
  const G = LA.G, X = R.X, E = X.E, k = R.kind, ic = k === "rank" ? (LA.opt.rank === "deg" ? "laDeg" : "laHub") : LA_FN[k][1], help = (k === "rank" ? LA_FN.hub[3] + " · " + LA_FN.deg[3] : LA_FN[k][3]);
  const scope = `ทุกบัญชีในระบบ · ${dTh(F.from)} – ${dTh(F.to)}${F.min ? ` · ยอดต่อรายการ ≥ ${fmt0(F.min)}` : ""}`;
  const chips = E.length ? E.map((en) => `<span class="lach st" style="--c:${en.col}" title="${esc(en.lab + (en.sub ? " · " + en.sub : "") + (en.grp ? ` · กลุ่ม ${fmt0(en.nodes.length)} บัญชี` : "") + (en.nodes.length ? "" : " · ไม่มีรายการในช่วงนี้"))}"><i></i><span>${esc(laCut(en.lab, 22))}</span>${en.grp ? `<small>${fmt0(en.nodes.length)}</small>` : ""}${en.nodes.length ? "" : "<small>–</small>"}</span>`).join("") : "";
  let sum = "", top = "", foot = "", note = "";
  const am = (R.among || []).length ? `<div class="laam"><span class="muted">โอนตรงระหว่างกล่องที่เลือก</span>${R.among.map((a, i) => `<button type="button" class="chip sm" data-la="am" data-i="${i}" title="ดูรายการ">${esc(laCut(E[a.a].lab, 16))} → ${esc(laCut(E[a.b].lab, 16))} · <b>${M(a.v)}</b> · ${fmt0(a.n)} ครั้ง</button>`).join("")}</div>` : "";
  if (R.need) sum = `<span class="lawarn">${R.need === 1 ? "เลือกกล่องในชาร์ตก่อน (หรือเลือกบัญชีที่ตัวกรอง)" : "คำสั่งนี้ต้องเลือกอย่างน้อย 2 กล่อง"}</span>`;
  else if (k === "dir") { sum = `<b>${fmt0(R.rows.length)} บัญชี</b> · รับจากที่เลือก ${M(R.rows.reduce((t, r) => t + r.vIn, 0))} · โอนให้ที่เลือก ${M(R.rows.reduce((t, r) => t + r.vOut, 0))}`; top = am; }
  else if (k === "com") { const c = { r: 0, a: 0, b: 0, m: 0 }; R.rows.forEach((r) => c[r.pat]++); sum = `<b>${fmt0(R.rows.length)} บัญชี</b>` + ["r", "a", "b", "m"].filter((p) => c[p]).map((p) => ` · ${NV_PAT[p][0]} ${fmt0(c[p])}`).join(""); top = am; }
  else if (k === "path") { sum = `<b>${fmt0(R.rows.length)} เส้นทาง</b>${R.rows.length ? ` · สั้นสุด ${Math.min(...R.rows.map((r) => r.hops))} ทอด` : ""}${R.cut ? ` · <span class="lawarn">ถึงเพดานการค้นหา — ลดจำนวนทอด / เพิ่มยอดขั้นต่ำ / จำกัดช่วงห่าง</span>` : ""}${laAltHtml(R)}`;
    note = "ยอดคอขวด = ยอดรวมทั้งช่วงของคู่บัญชีที่น้อยที่สุดในเส้นทาง ไม่ใช่ยอดที่ผ่านจริง · เรียงตามเวลา = ทุกทอดมีรายการที่เกิดหลังทอดก่อนหน้า (วันที่ที่แสดง = รายการที่ใช้) · เป็นข้อสันนิษฐานจากลำดับเวลา ไม่ใช่การระบุตัวเงิน"; }
  else if (k === "mx") { sum = lmxSum(R); top = lmxH(R); note = "บัญชีที่รับเงินจากคนที่เลือกคนหนึ่งแล้วโอนให้อีกคน (1 ทอด) · เป็นข้อเท็จจริงทางบัญชี ไม่ใช่การระบุตัวเงิน"; }
  else if (k === "netw") { sum = `<b>ตัวกลาง ${fmt0(R.rows.length)} บัญชี</b> · เส้นเงิน ${fmt0(R.hitE.size)} เส้น${laAltHtml(R)}`; top = am; note = "บัญชีที่อยู่บนทางเชื่อมระหว่างกล่องที่เลือก (นับจำนวนทอดสั้นสุด ไม่ดูลำดับเวลา) · เชื่อมกี่คู่ = จำนวนคู่ของกล่องที่เลือกที่บัญชีนี้อยู่ระหว่างกลาง"; }
  else if (k === "rank") { sum = `<b>${fmt0(R.rows.length)} บัญชี</b>${R.near ? " · เฉพาะที่เชื่อมกับที่เลือก" : ""} · ไฮไลต์ ${LA_TOP} อันดับแรกในชาร์ต${R.low ? ` · ไม่ถึงเกณฑ์ ${fmt0(R.low)} บัญชี` : ""}`;
    note = "ผู้โอนเข้า / ผู้รับ = จำนวนบัญชีไม่ซ้ำ · บัญชีที่ยังไม่มี statement เห็นเฉพาะรายการกับบัญชีที่มี statement จำนวนจึงต่ำกว่าจริง · ผ่านต่อ % = ยอดฝั่งน้อย ÷ ยอดฝั่งมาก (ใกล้ 100 = เงินเข้าแล้วออกใกล้เคียงกัน)" + (LA.opt.rank === "btw" ? " · ทางผ่าน % = สัดส่วนทางเชื่อมสั้นสุดระหว่างบัญชีที่มี statement ทุกคู่ ที่ผ่านบัญชีนี้ (นับทอด ไม่ดูทิศ ไม่ถ่วงยอดเงิน)" : ""); }
  else if (k === "act") { const S = R.rows, mx = S.map((s) => Math.max(1, ...Array.from(s.bi), ...Array.from(s.bo))), al = (v, m) => (v > 0 ? Math.max(0.16, Math.sqrt(v / m)).toFixed(2) : 0);
    sum = `<b>${fmt0(S.length)} กล่อง</b> · ${R.B.length} ช่วง (${R.g === "m" ? "รายเดือน" : R.g === "q" ? "รายไตรมาส" : "รายปี"})` + (S.length > 1 ? ` · เคลื่อนไหวพร้อมกัน <b>${fmt0(R.both.length)}</b> ช่วง${R.both.length ? ` (${esc(R.B[R.both[0]].lab)}${R.both.length > 1 ? " – " + esc(R.B[R.both[R.both.length - 1]].lab) : ""})` : ""}` : "");
    top = `<div class="lagw"><div class="lag" style="--nb:${R.B.length}"><div class="lagr lagh"><span></span><div class="lagc">${R.B.map((b, q) => `<i>${q === 0 || R.B[q - 1].y !== b.y ? String(b.y + 543).slice(2) : ""}</i>`).join("")}</div></div>`
      + S.map((s, q) => `<div class="lagr"><span class="lagl" style="--c:${s.col}" title="${esc(s.lab)}">${esc(laCut(s.lab, 16))}</span><div class="lagc">${R.B.map((b, c) => `<button type="button" class="lac${R.both.includes(c) ? " bo" : ""}" data-la="bk" data-b="${c}" style="--i:${al(s.bi[c], mx[q])};--o:${al(s.bo[c], mx[q])}" title="${esc(`${b.lab} : เข้า ${fmt(s.bi[c])} · ออก ${fmt(s.bo[c])} · ${fmt0(s.bn[c])} ครั้ง — กดเพื่อกรองช่วงนี้`)}"></button>`).join("")}</div></div>`).join("") + `</div></div><div class="lagk"><i class="ki"></i>เงินเข้า <i class="ko"></i>เงินออก <i class="kb"></i>เคลื่อนไหวพร้อมกันทุกกล่อง</div>`;
    note = "นับจาก statement ของบัญชีในกล่อง รวมถอน-ฝากเงินสด + รายการที่เห็นจาก statement ของอีกฝั่ง (ไม่นับซ้ำ) · โอนภายในกล่องเดียวกันไม่นับ · เงินบริจาคที่เป็นยอดรวมรายเดือนไม่นับเป็นวันที่เคลื่อนไหว · ความเข้มของสี = เทียบกับช่วงที่มากที่สุดของกล่องนั้น"; }
  if (R.sk && !R.need) sum += laSkHtml(R);
  if (!R.need && R.hitE && R.hitE.size) foot = `<button type="button" class="chip sm" data-la="txall">${IC("list", 13)} รายการทั้งหมดของผล</button>`;
  if (!R.need && R.hitN && R.hitN.size) foot += `<button type="button" class="chip sm" data-la="show" title="กรองหน้าวิเคราะห์ให้ชาร์ตแสดงบัญชีที่เลือก + บัญชีที่พบ ${fmt0(R.hitN.size)} บัญชี (กด ย้อนกลับ ได้)">${IC("flow", 13)} แสดงชุดนี้ในชาร์ต</button><button type="button" class="chip sm" data-la="tabshow" title="เปิดชุดนี้ในแท็บชาร์ตใหม่ — ชาร์ตหลักไม่เปลี่ยน">${IC("ctab", 13)} แท็บใหม่</button>`;
  if (!R.need && R.hitE && R.hitE.size && window.lacOpen && ["dir", "com", "path", "netw"].includes(k)) foot += `<button type="button" class="chip sm" data-la="lac" title="ชาร์ตผลวิเคราะห์ (แท็บใหม่) : บัญชีที่เลือก ซ้าย-ขวา · บัญชีในผลจัดตามบทบาท ตรงกลาง + ตารางเมทริกซ์ครบทุกบัญชี">${IC("laCom", 13)} ชาร์ตผลวิเคราะห์</button>`;
  pn.innerHTML = `<div class="laph"><b>${IC(ic, 17)} ${esc(laTitle(R))}</b>${infoI(help + " · " + LA_HELP.split(" · ").slice(4).join(" · "))}<span class="hx"><button type="button" class="chip sm lare" data-la="rerun" hidden title="การเลือกเปลี่ยนแล้ว — คำนวณใหม่ตามที่เลือกตอนนี้">${IC("laRun", 13)} คำนวณใหม่</button>${ibx(LA.wide ? "shrink" : "fs", LA.wide ? "ย่อแผง" : "ขยายแผง", 'data-la="wide"')}${ibx("x", "ปิดผลวิเคราะห์", 'data-la="close"')}</span></div>
    <div class="lape">${X.fromSel ? "" : `<span class="muted">ตามตัวกรองบัญชี</span>`}${chips}</div>
    ${R.need ? "" : `<div class="lapo">${laOptHtml(k)}</div>`}
    <div class="laps"><div>${sum}</div><small class="muted">${scope} · <span id="laVis"></span></small></div>${top}
    <div id="laTb"></div>${foot ? `<div class="lapf">${foot}</div>` : ""}`;
  if (!R.need) laTable(document.getElementById("laTb"), R, note);
  laStale(); redraw(1 + (LA.wide ? 2 : 0));
}
const laAm = (h, g) => [h, g, "a", (r) => (g(r) ? `<span title="${fmt(g(r))} บาท">${M(g(r))}</span>` : "–")];
function laTable(host, R, note) {
  const G = LA.G, E = R.X.E, k = R.kind, acc = ["ชื่อบัญชี", (r) => r.I.lab, "t", (r) => laAccCell(G, r.x, r.I, true) + (typeof stmReqBtn === "function" ? stmReqBtn(r.I.sub, r.I.lab) : "")], acn = ["ธนาคาร / เลขบัญชี", (r) => r.I.sub, "t"], grp = ["กลุ่ม", (r) => r.gl, "t"];
  const d0 = ["ครั้งแรก", (r) => laD(r.t0), "d"], d1 = ["ล่าสุด", (r) => laD(r.t1), "d"], rk = (r) => `data-lak="${esc(G.K[r.x])}|G${G.GG[r.x]}"`;
  const node = (r) => laTx(`${r.I.lab}${r.I.sub ? " · " + r.I.sub : ""}`, `${nvGl(r.I.g)} · เส้นเงินกับ${k === "netw" ? "เครือข่ายที่พบ" : "กล่องที่เลือก"}`, r.es.map((e) => ({ e })), false, [...new Set(r.es.flatMap((e) => [G.eU[e], G.eV[e]]))]);
  let cfg;
  if (k === "dir") cfg = { cols: [["#", () => 0, "n"], acc, acn, laAm("รับจากที่เลือก", (r) => r.vIn), laAm("โอนให้ที่เลือก", (r) => r.vOut), ["ครั้ง", (r) => r.n, "a"], ...(E.length > 1 ? [["เชื่อมกี่กล่อง", (r) => r.ss, "a"]] : []), d0, d1, grp], facets: [["g", "ทุกกลุ่ม", (r) => r.gl]], onRow: node, rowAttr: rk, sum: (L) => `รับ ${M(L.reduce((t, r) => t + r.vIn, 0))} · โอนให้ ${M(L.reduce((t, r) => t + r.vOut, 0))}` };
  else if (k === "com") cfg = { cols: [["#", () => 0, "n"], acc, acn, ["ลักษณะ", (r) => NV_PAT[r.pat][0], "t", (r) => `<span class="lapat" style="--c:${NV_PAT[r.pat][1]}" title="${esc(NV_PAT[r.pat][2])}">${NV_PAT[r.pat][0]}</span>`], laAm("รับจากที่เลือก", (r) => r.vIn), laAm("โอนให้ที่เลือก", (r) => r.vOut), ["ครั้ง", (r) => r.n, "a"], ...(E.length > 2 ? [["เชื่อมกี่กล่อง", (r) => r.ss, "a"]] : []), d0, d1, grp],
    facets: [["p", "ทุกลักษณะ", (r) => NV_PAT[r.pat][0]], ["g", "ทุกกลุ่ม", (r) => r.gl]], onRow: node, rowAttr: rk };
  else if (k === "path") { const pl = (r) => r.p.map((x) => nvInf(G, x).lab).join(r.d.includes(-1) ? " – " : " → ");
    cfg = { cols: [["#", () => 0, "n"], ["เส้นทาง", pl, "t", (r) => r.p.map((x, q) => { const I = nvInf(G, x); return `<span class="lapn1${q === 0 || q === r.p.length - 1 ? " end" : ""}" style="--c:${I.col}" title="${esc(I.lab + " · " + I.sub)}">${esc(laCut(I.lab, 20))}</span>` + (q < r.e.length ? `<span class="lapar">${r.d[q] < 0 ? "←" : "→"}${r.t ? `<small>${dTh(laD(r.t[q]))}</small>` : ""}</span>` : ""); }).join("")],
        ["ทอด", (r) => r.hops, "a"], laAm("ยอดคอขวด", (r) => r.bott), ...(R.tm ? [["เริ่ม", (r) => laD(r.t[0]), "d"], ["ใช้เวลา (วัน)", (r) => Math.round(r.span / 1440), "a", (r) => fmt0(Math.round(r.span / 1440))]] : []), ["จาก", (r) => E[r.A].lab, "t"], ["ถึง", (r) => E[r.B].lab, "t"]],
      facets: [["h", "ทุกจำนวนทอด", (r) => r.hops + " ทอด"], ["ab", "ทุกคู่กล่อง", (r) => `${laCut(E[r.A].lab, 18)} → ${laCut(E[r.B].lab, 18)}`]], sort0: [[3, -1]], rowAttr: (r) => `data-lak="${esc(r.p.map((x) => G.K[x]).join("|"))}"`,
      onRow: (r) => laTx("เส้นทาง: " + r.p.map((x) => laCut(nvInf(G, x).lab, 22)).join(r.d.includes(-1) ? " – " : " → "), `${r.hops} ทอด · ยอดคอขวด ${fmt(r.bott)} บาท${r.t ? " · ★ = รายการที่ใช้ในแต่ละทอด" : ""}`,
        r.e.map((e, q) => { let used = -1; if (r.t) { const ii = G.eT[e].find((i) => Math.abs(DB.tx[i][1] + Math.max(0, txSec(i)) / 60 - r.t[q]) < 1e-6); if (ii != null) used = ii; } return { e, hop: q + 1, used }; }), true, r.p) }; }
  else if (k === "mx") cfg = lmxCfg(R, acc, acn, grp, rk, node);
  else if (k === "netw") cfg = { cols: [["#", () => 0, "n"], acc, acn, ["เชื่อมกี่คู่", (r) => r.pairs, "a"], ["ทอดสั้นสุด", (r) => r.best, "a"], laAm("รับ (ในเครือข่าย)", (r) => r.vIn), laAm("โอน (ในเครือข่าย)", (r) => r.vOut), ["ครั้ง", (r) => r.n, "a"], grp], facets: [["g", "ทุกกลุ่ม", (r) => r.gl]], onRow: node, rowAttr: rk };
  else if (k === "rank") { const o = LA.opt.rank, s0 = o === "hub" ? 3 : o === "out" ? 5 : o === "btw" ? 9 : 7;
    cfg = { cols: [["#", () => 0, "n"], acc, acn, ["ผู้โอนเข้า", (r) => r.nin, "a"], laAm("เงินเข้า", (r) => r.vIn), ["ผู้รับ", (r) => r.nout, "a"], laAm("เงินออก", (r) => r.vOut), ["คู่โอน", (r) => r.deg, "a"], ["ผ่านต่อ %", (r) => Math.round(r.thru), "a"], ...(o === "btw" ? [["ทางผ่าน %", (r) => +r.pct.toFixed(2), "a", (r) => r.pct.toFixed(2)]] : []), grp, ["statement", (r) => r.st, "t"]],
      facets: [["g", "ทุกกลุ่ม", (r) => r.gl], ["s", "statement ทั้งหมด", (r) => r.st]], sort0: [[s0, -1]], rowAttr: rk,
      onRow: (r) => laTx(`${r.I.lab}${r.I.sub ? " · " + r.I.sub : ""}`, `${nvGl(r.I.g)} · ผู้โอนเข้า ${fmt0(r.nin)} บัญชี · ผู้รับ ${fmt0(r.nout)} บัญชี`, [...G.inn[r.x], ...G.out[r.x]].map((e) => ({ e })), false, [r.x]) }; }
  else if (k === "act") cfg = { cols: [["#", () => 0, "n"], ["กล่อง", (r) => r.lab, "t", (r) => `<span class="laac"><span class="gbar" style="--c:${r.col}">${esc(r.lab)} <small class="muted">${esc(r.sub || "")}</small></span></span>`], ["ธนาคาร / เลขบัญชี", (r) => r.sub || "", "t"], ["ครั้งแรก", (r) => laD(r.t0), "d"], ["ล่าสุด", (r) => laD(r.t1), "d"], ["วันที่มีรายการ", (r) => r.nd, "a"], laAm("เงินเข้า", (r) => r.vIn), laAm("เงินออก", (r) => r.vOut), ["ครั้ง", (r) => r.n, "a"], ["ช่วงที่มากสุด", (r) => (r.pk >= 0 ? R.B[r.pk].lab : ""), "t"]], sort0: [] };
  if (typeof XTS !== "undefined") delete XTS.laRes;
  host.className = k === "path" ? "" : "lat-acn";                       // คอลัมน์ 3 (ธนาคาร / เลขบัญชี) ซ่อนในแผง — เลขบัญชีแสดงใต้ชื่อ ; ยังอยู่ใน Excel และการค้นหา
  xtMount(host, Object.assign({ id: "laRes", title: "ผลลัพธ์", ph: "ค้นหาชื่อ / เลขบัญชี", rows: R.rows, xl: () => ["วิเคราะห์ความเชื่อมโยง - " + laTitle(R), laSelFile(), F.min ? "ตั้งแต่ " + fmt0(F.min) + " บาท" : ""], xlr: () => fRange(F.from, F.to), note }, cfg));
}
function laTx(title, sub, L, hop, nodes) {                               // ตารางรายการครบทุกแถวของชุดเส้นเงิน (รายการที่เห็นจาก 2 statement แสดงแถวเดียว)
  const G = LA.G, rows = nvTxRows(G, L); LA.go = nodes && nodes.length ? nodes : null;
  openModal(`<div class="nvfh"><h3>${IC("list", 18)} ${esc(title)}</h3><span class="hx">${LA.go ? ibx("flow", "กรองหน้าวิเคราะห์ด้วยบัญชีชุดนี้ (ย้อนกลับได้)", 'data-lago="1"') : ""}${ibx("x", "ปิด", 'data-lacl="1"')}</span></div>${sub ? `<p class="muted nvfs">${sub}</p>` : ""}<div id="laFt"></div>`, "wide xw");
  const box = document.getElementById("modalBox"); box.onclick = (e) => { const b = e.target.closest("[data-lago],[data-lacl]"); if (!b) return; closeModal(); if (b.dataset.lago) laAna(LA.go); };
  if (typeof XTS !== "undefined") delete XTS.laTx;
  const side = (q) => [(r) => nvSides(r.i)[q].slice(0, 2).join(" "), "t", (r) => { const s = nvSides(r.i)[q]; return `<span class="gbar" style="--c:${s[2]}">${esc(s[0])} <small class="muted">${esc(s[1])}</small></span>${window.susTag ? susTag(s[1], s[0]) : ""}`; }];
  xtMount(document.getElementById("laFt"), { id: "laTx", title: "รายการ", ph: "ค้นหาชื่อ / เลขบัญชี", rows, xl: () => ["รายการโอน - " + title], xlr: () => fRange(F.from, F.to), sort0: hop ? [[2, 1], [1, 1]] : [[1, 1]], lims: [100, 0],
    note: "รายการตาม statement ของคู่บัญชีในผล ครบทุกแถว · รายการเดียวกันที่เห็นจาก statement ทั้ง 2 ฝั่งแสดงแถวเดียว (แถวโอนออก) · ยอดในแผงผลลัพธ์ใช้ยอดฝั่งที่มากกว่าของคู่บัญชี",
    cols: [["#", () => 0, "n"], ["วันเวลา", (r) => tlIso(DB.tx[r.i][1], r.i), "t", (r) => `<span class="nw">${esc(dtTi(r.i))}</span>`],
      ...(hop ? [["ทอด", (r) => r.hop, "a", (r) => `${r.hop}${r.star ? " ★" : ""}`]] : []), ["ผู้โอน", ...side(0)], ["ผู้รับ", ...side(1)], ...(window.useCol ? useCol((r) => r.i) : []),
      ["ยอดเงิน (บาท)", (r) => DB.tx[r.i][3], "a", (r) => `<b>${fmt(DB.tx[r.i][3])}</b>${(DB.tx[r.i][5] || 1) > 1 ? ` <small class="muted">(${fmt0(DB.tx[r.i][5])} ครั้ง)</small>` : ""}`],
      ["ช่องทาง", (r) => txCh(r.i), "t"], ["statement ของ", (r) => { const a = DB.accounts[DB.tx[r.i][0]]; return `${a.bank} ${a.acc}`; }, "t"]],
    sum: (R) => `รวม ${M(R.reduce((t, r) => t + DB.tx[r.i][3], 0))}` });
}
addEventListener("keydown", (e) => {                                     // Esc : ปิดผลวิเคราะห์ก่อน แล้วจึงล้างการเลือก (เฉพาะหน้าวิเคราะห์ ไม่มีหน้าต่างเปิดอยู่ ไม่ได้พิมพ์อยู่)
  if (e.key !== "Escape" || !document.getElementById("laBar") || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "")) return;
  const md = document.getElementById("modal"); if ((md && !md.hidden) || document.fullscreenElement) return;
  if (LA.res) laCmd("close"); else if (LA.sel.size) laCmd("clear");
});
