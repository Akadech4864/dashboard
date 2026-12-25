/* ไล่เงินเรียงกรรม (ผู้ใช้สั่ง 9 ธ.ค. 69 ตามภาพข้อเสนอ 3 : "แสดงเรียงกรรม และสามารถกดค้นหาได้ และสามารถเลือกดูได้มากกว่า 1 กรรม คล้ายๆ luxury
   และแสดงทั้งชาร์ต และเส้น timeline ไล่เส้นเงินพร้อมกัน … มินิมอลที่สุด (timeline ไว้ดูประกอบการร่างฟ้องอัยการ / link chart เน้นไล่บัญชีแถวถัดไป)")
   - 1 รายการเงินเข้าบัญชีที่วิเคราะห์ = 1 กรรม เรียงตามเวลา (เลขกรรมคงที่ตามลำดับเวลาของทุกรายการเงินเข้าในบัญชี)
   - ไล่ด้วยเครื่องไล่กลาง runTrace โหมด lot (ไล่ก้อนเงิน · เฉพาะส่วนของก้อน) ทุกกรรมของบัญชีอยู่คิวเดียวกัน + นับเงินเดิมทุกทอด (lp 2)
     ผลของแต่ละกรรมจึงเหมือนเดิมไม่ว่าเลือกกรรมใดคู่กัน ; ยอดปลายทางรวมทุกทอด = ยอดกรรม
   - ผัง (link chart) : ผู้โอน → บัญชีที่วิเคราะห์ → ปลายทาง ; ▸ ไปต่อ = ทอดถัดไปของบัญชีที่มี statement
   - Timeline แบบ i2 : แถวละ 1 บัญชี ลูกศรตามเวลา (เฉพาะเส้นที่แสดงในผัง) + คัดลอกข้อความลำดับเหตุการณ์ / Excel ครบทุกทอด
   - จุดประสงค์จากไลน์กลุ่ม = DB.lineacts (line_acts.py) — ข้อมูลประกอบ ไม่ใช่การยืนยันเจตนา
   เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ; ห้ามเขียนชื่อบุคคล / ชื่อคดีในไฟล์นี้ (ไฟล์สาธารณะ) */
(() => {
  if (typeof TABS !== "undefined" && !TABS.some((t) => t[0] === "acts")) TABS.splice(TABS.findIndex((t) => t[0] === "ana") + 1, 0, ["acts", "ไล่เงินเรียงกรรม", "tline"]);
  if (typeof GROUPS !== "undefined") { const g = GROUPS.find((x) => x[1].includes("ana")); if (g && !g[1].includes("acts")) g[1].splice(g[1].indexOf("ana") + 1, 0, "acts"); }
})();
if (typeof ICP !== "undefined" && !ICP.chat) ICP.chat = '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>';
var AKV = { cps: new Set(), pv: "pot", sc: "", m: "", ai: -1, q: "", g: "", cp: 0, big: 0, ln: 0, sel: [], v: "both", ex: new Set(), all: new Set(), lim: 150, tlAll: 0 };
var AKC = { ai: -1, m: "", acts: null, all: null, R: null, L: null };
const AV_CHK = { ok: ["✓", "สลิปในไลน์ ชื่อผู้โอนตรงกับ statement", "#2E7D32"], acc: ["✓", "สลิปในไลน์ เลขบัญชีตรงกับ statement (ชื่อใน statement ภาษาอังกฤษ / ต่างจากสลิป — หมายเหตุไว้)", "#2E7D32"], eng: ["⚠︎", "สลิปในไลน์ — statement เป็นชื่ออังกฤษ (ตรวจทาน)", "#E65100"], chat: ["⚠︎", "ข้อความหรือเวลาโพสต์ในแชต — ไม่เห็นชื่อผู้โอนในสลิป (ตรวจทาน)", "#E65100"], diff: ["⚠︎", "ชื่อในสลิปไม่ตรงกับ statement (ตรวจทาน)", "#C62828"] };
const AV_LNOTE = "โหมด ผู้บริจาคตามไลน์ (ผู้ใช้กำหนด 9 ธ.ค. 69) : จำนวนครั้งที่ฉ้อโกง = จำนวนครั้งที่ผู้บริจาคโอนเข้า ซึ่งกำหนดชัดได้จากสลิป / ข้อความแจ้งยอดในไลน์กลุ่ม (วันเดียวกัน + ยอดเท่ากัน) · เงินที่ออกจากบัญชีนี้มีเงินอื่นปนอยู่แล้ว (แยกเงินบริจาคกับเงินอื่นไม่ได้) จึงไม่ไล่รายกรรม · กรรมฟอกเงิน (ผู้ใช้กำหนด 10 ธ.ค. 69 + สั่งเพิ่ม 13 ธ.ค. 69) = รายการโอนออกจากบัญชีนี้เข้าบัญชีบุคคล / นิติบุคคล และรายการถอนเงินสด 1 รายการ = 1 กรรม เรียงตามเวลา ไม่นับบริจาค / สาธารณกุศลจริง ค่าธรรมเนียม-ดอกเบี้ย-ภาษี และรายการที่ไม่ระบุคู่โอน (แสดงยอดแยกไว้ ยอดครบ) · ตาราง 2 ชุดรวมบัญชีชื่อเดียวกัน (รวมจากชื่อ — ยังไม่ยืนยันว่าเป็นคนเดียวกัน) กดแถว = แตกรายบัญชี → รายวัน → รายการ · ผังขมวดรวมผู้รับที่นับเป็นกรรมฟอกเงิน เป็นกล่องผู้รับ เรียงตามยอดเงิน เพื่อดูว่านำเงินไปใช้ / โอนต่อให้ใคร และไล่บัญชีแถวถัดไป (▸ ไปต่อ = เงินออกทั้งหมดของบัญชีนั้นในช่วงเดียวกัน ไม่ว่าเงินมาจากที่ใด) · ข้อสังเกตในกล่อง (รับหลายครั้ง / โอนภายใน 24 ชม. หลังผู้บริจาคโอนเข้า / มีเงินโอนกลับ / ถอนเงินสด) เป็นประเด็นให้ตรวจลักษณะการฟอกเงิน ไม่ใช่ข้อสรุป · ป้าย ⚠︎ = ชื่อในสลิปกับชื่อใน statement ต้องตรวจทาน";
const avNote = () => (AKC.m === "ln" ? AV_LNOTE : typeof avAllM === "function" && avAllM() && AKC.L ? "ทุกรายการเงินเข้าของบัญชีนี้ตาม statement (รวมเงินโอนของตนเอง ฝากเงินสด และดอกเบี้ย) · ยืนยันว่าเป็นเงินบริจาคได้เฉพาะรายการที่พบในไลน์กลุ่ม ซึ่งภาพแคปแชตที่มียังไม่ครบ รายการอื่นจึงเป็น ยังไม่พบในไลน์ ไม่ใช่ข้อสรุปว่าไม่ใช่เงินบริจาค" : AV_NOTE);
const AV_ALLMAX = 2500;   // บัญชีที่ไม่มีข้อมูลไลน์และเงินเข้าเกินนี้ = ใช้แบบเลือกทีละกรรม (ผังรวมหนักเกินไป)
const avPotOn = () => (AKC.m === "ln" && !!AKC.L) || (AKC.m === "all" && avNL() && (!!AKC.L || ((AKC.acts || []).length > 0 && AKC.acts.length <= AV_ALLMAX)));
/* โหมด ทุกรายการเงินเข้า (เว็บ per ; ผู้ใช้สั่ง 21 ธ.ค. 69) : ใช้ผังรวม + หัวแฟ้มเดียวกับโหมดไลน์ แต่ยังไม่เรียกว่าเงินบริจาค / กรรมฉ้อโกง — ยืนยันเฉพาะรายการที่พบในไลน์กลุ่ม (ภาพแคปแชตยังไม่ครบ) */
const avAllM = () => AKC.m === "all" && avPotOn(), avDW = (ln, all) => (avAllM() ? all : ln), AV_NOLN = "ยังไม่พบในไลน์ (รอแคปแชตให้ครบ)";
/* แถบบอกความครบของหลักฐานไลน์ : ยืนยันแล้ว / ยังไม่พบ (รอแคปแชต) */
const avLnBar = (P) => { if (!AKC.L) return ""; const v = (f) => P.acts.filter(f).reduce((t, a) => t + a.amt, 0), k = (a) => a.ln && a.ln[7], [y, n] = avLnN(P.acts); return `<div class="avlb"><span class="y"><b>${fmt0(y)}</b> รายการพบในไลน์ <i>${M(v(k))}</i></span><span class="n"><b>${fmt0(n)}</b> รายการยังไม่พบในไลน์ <i>${M(v((a) => !k(a)))}</i></span><small>ยืนยันว่าเป็นเงินบริจาคได้เฉพาะที่พบในไลน์ · รอแคปแชตให้ครบ</small></div>`; };
const avLnN = (A) => { const c = (A || []).filter((a) => a.ln && a.ln[7]).length; return [c, (A || []).length - c]; };
const AV_MAX = 12, AV_TX = 4, AV_R = 26, AV_COLW = 340, AV_BUS = 96, AV_LW = 230, AV_NB = 92, AV_SLOT = 94, AV_DY = 70, AV_TLL = 270, AV_TLCAP = 600, AV_SELMAX = 40, AV_LXTX = 30;   // AV_LXTX = จำนวนเส้นที่เขียนบนป้ายต่อกล่อง ในแท็บ เรียงเส้นเงิน
const AV_FONT = `Sarabun, 'Leelawadee UI', Tahoma, sans-serif`;
let AV_IN = "#FB8C00", AV_MAIN = "#C62828", AV_INT = "#E65100";          // ผู้บริจาค / บัญชีที่วิเคราะห์ / ตัวอักษรผู้บริจาค — เว็บที่ใช้สีรายคน : percol.js pcInit + avShow ตั้งเป็นโทนนุ่มและสีประจำตัวของบัญชีที่วิเคราะห์
const avInk = (c) => (typeof pcInk === "function" ? pcInk(c) : c), avCi = (ci, g) => (ci != null && ci >= 0 ? cpCol(ci) : avGC(g));
const AV_NOTE = "1 รายการเงินเข้าบัญชีที่วิเคราะห์ = 1 กรรม เรียงตามเวลา · ไล่ด้วยวิธีไล่ก้อนเงิน (เฉพาะส่วนของกรรม) ทุกกรรมในคิวเดียวกัน และนับเงินที่อยู่ในบัญชีก่อนหน้าให้ใช้ออกก่อนตามลำดับเวลาทุกทอด — ผลของแต่ละกรรมไม่เปลี่ยนตามกรรมที่เลือกดูคู่กัน · ผัง = ไล่บัญชีแถวถัดไป (▸ ไปต่อ ได้เฉพาะบัญชีที่มี statement) · Timeline = แถวละ 1 บัญชี ลูกศรตามลำดับเวลา (เฉพาะเส้นที่แสดงในผัง) ใช้ประกอบการร่างฟ้อง · จุดประสงค์จากไลน์กลุ่มเป็นข้อมูลประกอบ ไม่ใช่การยืนยันเจตนา · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน";
const avAcc = (s) => String(s || "").replace(/^(x+\d+)-\d+$/i, "$1");
const avB = (x) => nfz(Number(x || 0));                                  // ไม่ใส่ .00 (ตัวกลาง nfz ใน app.js)
const avGL = (g) => (DB.groups[g] ? String(DB.groups[g][1]).split(" (")[0] : "");
const avGC = (g) => (DB.groups[g] ? DB.groups[g][2] : "#90A4AE");
const avW = (t, px, b) => (typeof susW === "function" ? susW(t, px, b) : String(t).length * px * 0.55);
const avCut = (t, w, px, b) => (typeof susCut === "function" ? susCut(t, w, px, b) : String(t || ""));
function avD(t, i) { return dtC(t, i); }                                // ในผัง : 21 มิ.ย.67 21:54
function avDT(t, i) { return dtT(t, i); }                               // ในตาราง : 21 มิ.ย.67 21:54:19
const avDay = (t) => dtD(tlIso(t));
function avDL(t, i) { const s = tlIso(t, i); return `${dTh(s.slice(0, 10))} เวลา ${s.slice(11)} น.`; }
const avTx = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}"${o.a ? ` text-anchor="${o.a}"` : ""} font-size="${o.s || 11.5}"${o.b ? ' font-weight="700"' : ""} fill="${o.c || "#263238"}">${esc(t)}</text>`; };
const avArr = (x, y, c, dir) => (dir === "d" ? `<path d="M${x},${y} l-5,-9 h10 z" fill="${c}"/>` : dir === "u" ? `<path d="M${x},${y} l-5,9 h10 z" fill="${c}"/>` : `<path d="M${x},${y} l-9,-5 v10 z" fill="${c}"/>`);
function avSeq(a, full) { const o = []; for (let i = 0; i < a.length; ) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; o.push(j - i >= 2 ? `${a[i]}–${a[j]}` : j > i ? `${a[i]},${a[j]}` : `${a[i]}`); i = j + 1; } let s = o.join(full ? ", " : ","); if (!full && s.length > 26) { s = s.slice(0, 24); s = s.slice(0, Math.max(s.lastIndexOf(","), 1)) + ",…"; } return s; }

/* ---------- ข้อมูล ---------- */
function avDefAi() {
  const L = DB.lineacts && DB.lineacts[0];
  if (L) { const i = DB.accounts.findIndex((a) => dg(a.acc) === dg(L.acc)); if (i >= 0) return i; }
  let best = 0, bn = -1;
  DB.accounts.forEach((a, i) => { if (DB.groups[a.g] && DB.groups[a.g][0] === "t1") return; const n = txOfAcc(i).filter((j) => IN_K.includes(DB.tx[j][2])).length; if (n > bn) { bn = n; best = i; } });
  return best;
}
function avCN(ci) { const c = DB.cps[ci]; if (!c) return ["ไม่ระบุผู้โอน", "", "#90A4AE", "", -1]; const N = tlCN(ci); return [N[0], avAcc(N[1]), N[2], avAcc(c[0]), c[3]]; }
function avActs(ai) {
  if (AKC.ai === ai && AKC.m === AKV.m && AKC.acts) return AKC.acts;
  const op = trOpen()[ai] || 0, rows = txOfAcc(ai).slice().sort((p, q) => DB.tx[p][1] - DB.tx[q][1] || p - q);
  const L = (DB.lineacts || []).find((x) => dg(x.acc) === dg(DB.accounts[ai].acc)) || null, LM = new Map(), CT = new Map(), CA = new Map();
  if (L) { for (const r of L.acts) { const k = r[0] + "|" + (+r[1]).toFixed(2); if (!LM.has(k)) LM.set(k, []); LM.get(k).push(r); } for (const c of L.camps || []) { if (!c.oth) CT.set(c.no, c); CA.set(c.no, c); } }
  let bal = op; const A = [];
  for (const i of rows) {
    const r = DB.tx[i], inn = IN_K.includes(r[2]);
    if (inn) { const ci = r[4], N = avCN(ci), lq = LM.get(r[1] + "|" + (+r[3]).toFixed(2)), ln = lq && lq.length ? lq.shift() : null;
      const a = { n: A.length + 1, i, t: r[1], amt: r[3], ci, g: N[4], N, pre: Math.max(0, bal), ln, cp: ln && ln[2] ? CT.get(ln[2]) || CA.get(ln[2]) || null : null };
      a.s = [a.n, N[0], N[1], dg(N[1]), avB(a.amt), String(a.amt), avD(a.t, i), a.cp ? `ครั้งที่ ${a.cp.no} ${a.cp.title}` : "", ln ? ln[4] + " " + ln[5] + " " + ln[6] : ""].join(" ").toLowerCase();
      A.push(a); }
    bal += inn ? r[3] : -r[3];
  }
  let out = A;
  if (AKV.m === "ln" && L) out = A.filter((a) => a.ln && a.ln[7]).map((a, k) => { const b = Object.assign({}, a, { n: k + 1, sn: a.n }); b.s = k + 1 + " " + a.s; return b; });
  AKC = { ai, m: AKV.m, acts: out, all: A, R: null, L, CT };
  return out;
}
function avTrace() {
  const A = avActs(AKV.ai); if (AKC.R) return AKC.R;
  const items = A.map((a) => ({ ai: AKV.ai, t: a.t, amt: a.amt, src: [a.N[0], a.N[1], a.N[2], a.N[3], a.g] }));
  const R = runTrace(items, "lot", () => true, TL_MAX, () => "", Object.assign({}, trSet(), { cap: 250000, lp: 2 }));
  const X = avTIdx(R);
  AKC.R = { R, kids: X.kids, top: X.top, lab: X.lab }; return AKC.R;
}
const avLabF = (s) => { if (!s) return ""; const d = s.indexOf("."), h = s.indexOf("-"); return d < 0 ? `(${s.slice(0, h)})${s.slice(h)}` : `(${s.slice(0, d)})${s.slice(d)}`; };   // "35-6" -> (35)-6 / "35-6.2" -> (35-6).2
function avTIdx(R) {                                                    // ผลไล่ -> ลูกของแต่ละแถว / แถวทอดแรกรายกรรม / ป้าย (กรรม)-ลำดับ
  const kids = new Map(), top = new Map(), lab = new Map(), add = (m, k, p) => { let a = m.get(k); if (!a) m.set(k, (a = [])); a.push(p); };
  for (const p of R.P) { if (p.par === -1) add(top, p.sk, p); else add(kids, p.par, p); }
  const so = (a) => a.sort((x, y) => (x.i < 0) - (y.i < 0) || x.t - y.t || x.id - y.id), Q = [];
  for (const [sk, rows] of top) { so(rows); let j = 0; for (const p of rows) if (p.i >= 0) { lab.set(p.id, `${sk + 1}-${++j}`); Q.push(p); } }
  for (let q = 0; q < Q.length; q++) { const p = Q[q], ks = kids.get(p.id); if (!ks) continue; so(ks); let j = 0; for (const c of ks) if (c.i >= 0) { lab.set(c.id, lab.get(p.id) + "." + ++j); Q.push(c); } }
  return { kids, top, lab };
}
/* ---------- เรียงเส้นเงิน (แบบคดี Luxury Scammer ; ผู้ใช้สั่ง 10 ธ.ค. 69 "ไล่เส้นเงินแบบเคส Luxury scam มาปรับใช้ … สโคปห้วงเวลาเหตุการณ์รับบริจาค / รายกรรมแต่ละคนที่บริจาค ไปยังบัญชี และไปทอดต่อไปแบบเรียงเส้นเงิน ไม่ขมวดรวม")
   1 กรรม = 1 ก้อน เข้าคิวตามเวลา · รายการโอนออกถัดไปของบัญชีนับให้กรรมหน้าคิวจนครบยอด · รายการที่คาบเกี่ยว 2 กรรม : แบ่งยอดตามยอดที่เหลือ (ค่าเริ่มต้น ยอดครบทุกบาท) หรือ นับทั้งรายการให้กรรมแรก เกินยอดได้ (AKV.lxm = "w")
   ไม่นับเงินเดิม / เงินเข้าอื่น · ก้อนของกรรมสิ้นสุดเมื่อสิ้นช่วงของเหตุการณ์ (ถึงก่อนเปิดรับครั้งถัดไป) · ทอดถัดไปของบัญชีที่มี statement ไล่ต่อแบบเดียวกัน
   ทุกกรรมของบัญชีอยู่ในคิวเดียวกัน ผลของแต่ละกรรมไม่เปลี่ยนตามเหตุการณ์ที่เลือกแสดง */
const avLxOn = () => avNL() && avPotOn() && avScopes().length > 0 && AKV.tab === "lx";
function avLxTrace() {
  const A = avActs(AKV.ai), m = AKV.lxm === "w" ? "w" : ""; if (AKC.LX && AKC.LX.m === m) return AKC.LX;
  const SC = avScopes().filter((x) => x.cp), endOf = (a) => { const own = a.cp ? SC.find((x) => x.cp === a.cp.no) : null; if (own && a.t <= own.t1) return own.t1; const w = SC.find((x) => a.t >= x.t0 && a.t <= x.t1); return w ? w.t1 : null; };
  const items = A.map((a) => ({ ai: AKV.ai, t: a.t, amt: a.amt, end: endOf(a), src: [a.N[0], a.N[1], a.N[2], a.N[3], a.g] }));
  // m "" (ค่าเริ่มต้น) = รายการที่คาบเกี่ยว 2 กรรม แบ่งยอดตามยอดที่เหลือของกรรม (ยอดครบทุกบาท) / "w" = นับทั้งรายการให้กรรมหน้าคิว เกินยอดได้ (กรรมยอดเล็กกินรายการใหญ่ทั้งรายการ)
  const R = runTrace(items, m === "w" ? "fifo" : "lot", () => true, TL_MAX, () => "", Object.assign({}, trSet(), { tol: -1, pf: 0, pp: 0, lp: 0, cap: 250000, endOn: 1 }));
  const X = avTIdx(R);
  AKC.LX = { m, R, kids: X.kids, top: X.top, lab: X.lab, lx: 1 }; return AKC.LX;
}
function avT() { return avLxOn() ? avLxTrace() : avTrace(); }
function avLxList() { const sc = avScope(), N = avSelN(); return (N ? [...N] : (AKC.acts || []).filter((a) => !sc || (a.t >= sc.t0 && a.t <= sc.t1)).map((a) => a.n)).sort((a, b) => a - b); }
function avDefCamp() { const st = DB.start, no = st && st.camp != null ? +st.camp : 0; return no && AKC.CT && AKC.CT.has(no) && !AKC.CT.get(no).oth ? no : 0; }   // เหตุการณ์ที่แสดงก่อน (site.json start.camp)
function avAll(n) {                                                      // ทุกแถวของกรรม n (ทุกทอด) เรียงตามเวลา
  const T = avTrace(), out = [], st = [...(T.top.get(n - 1) || [])];
  while (st.length) { const p = st.shift(); out.push(p); for (const c of T.kids.get(p.id) || []) st.push(c); }
  return out.sort((x, y) => x.t - y.t || x.hop - y.hop || x.id - y.id);
}
function avFilt() {
  const A = avActs(AKV.ai), q = AKV.q.trim().toLowerCase(), qs = q ? q.split(/\s+/) : [];
  const sc = avPotOn() ? avScope() : null;
  return A.filter((a) => (!sc || (a.t >= sc.t0 && a.t <= sc.t1)) && (!AKV.g || String(a.g) === AKV.g) && (!AKV.big || a.amt >= 50000) && (!AKV.ln || a.ln) && (!AKV.cp || (a.cp && a.cp.no === AKV.cp))
    && (!qs.length || qs.every((w) => (/^\d+$/.test(w) && +w === a.n) || a.s.includes(w))));
}

/* ---------- โครงผัง ---------- */
function avInfo(p) {
  if (p.i < 0 && p.exp) return { dk: "remx", name: "ยังอยู่ในบัญชีเมื่อสิ้นช่วงเหตุการณ์", sub: "ไม่พบรายการโอนออกต่อภายในช่วง", kind: "bank", col: "#9AA7B5", ring: "#B0BEC5", stm: 0, gl: "", acc: "" };
  if (p.i < 0) return { dk: "rem", name: "คงอยู่ในบัญชี", sub: "ยังไม่พบรายการโอนออกจนสิ้นข้อมูล", kind: "bank", col: "#9AA7B5", ring: "#B0BEC5", stm: 0, gl: "", acc: "" };
  let acc = "", bank = "", name = "", gi = -1, stm = 0, dk = "";
  if (p.to >= 0) { const a = DB.accounts[p.to]; acc = a.acc; bank = a.bank; name = a.name || a.acc; gi = a.g; stm = 1; dk = "a" + p.to;
    if (typeof TR_NCV !== "undefined" && p.end === TR_NCV) { const I = avMk(dk + "x", name, `${bank} ${acc}`, acc, gi, 1); I.st = `statement เริ่ม ${dTh(a.first)}`; I.extra = ["ไม่ครอบคลุมช่วงที่เงินเข้า — ต้องขอ statement ช่วงที่ขาด"]; I.ncv = 1; return I; } }
  else { const c = DB.cps[p.ci] || ["", "", "", 0]; acc = avAcc(c[0]); bank = c[2] || ""; name = cpN(p.ci) || avGL(c[3]) || "ไม่ระบุ"; gi = c[3]; dk = "c" + p.ci; }
  return avMk(dk, name, acc ? `${bank} ${acc}`.trim() : "", acc, gi, stm);
}
function avMk(dk, name, sub, acc, gi, stm) {
  const su = window.susOf ? susOf(acc, name) : null, th = window.susImg ? susImg(acc, name) : "", kind = window.susKind ? susKind(name, gi, acc) : "per", col = (avNL() && typeof pcColN === "function" && pcColN(name, acc)) || avGC(gi);
  const cash = gi >= 0 && DB.groups[gi] && DB.groups[gi][0] === "cash";
  return { dk, name, sub, acc, gi, stm, su, th, kind, col, ring: su ? window.SUS_RING || "#D32F2F" : col, gl: avGL(gi), st: stm ? "มี statement" : cash || !acc ? "" : "ไม่มี statement" };
}
function avGroup(rows) {
  const G = new Map();
  for (const p of rows) { const I = avInfo(p); let g = G.get(I.dk); if (!g) G.set(I.dk, (g = Object.assign({ rows: [], amt: 0, t0: Infinity }, I))); g.rows.push(p); g.amt += p.amt; if (p.i >= 0) g.t0 = Math.min(g.t0, p.t); }
  return [...G.values()];
}
/* สายที่เงินไปถึงการดูแลผู้ป่วย (helpmk.js) : คลี่ไว้ตั้งแต่เปิด + เส้นเหลือง ; AKV.ex : คีย์ = กดคลี่เอง · "!คีย์" = กดยุบเอง · "!*" = ยุบทั้งหมด */
function avHp(g) { if (typeof hpTx !== "function" || !hpOn() || !g || g.more) return ""; if (g.txs) return hpSt(g.txs).st || g.hpv || ""; const z = hpSt((g.rows || []).filter((p) => p.i >= 0).map((p) => p.i)).st; if (z) return z; const T = avT(), m = T._hp || (T._hp = new Map()); let b = "";
  const go = (p) => { if (m.has(p.id)) return m.get(p.id); m.set(p.id, ""); let s = ""; for (const c of T.kids.get(p.id) || []) { const a = c.i >= 0 && hpTx(c.i), q = a ? a.st : go(c); if (q === "ok") { s = "ok"; break; } if (q) s = q; } m.set(p.id, s); return s; };
  for (const p of g.rows || []) if (go(p)) { b = "via"; break; } return b; }
const avOpen = (c) => AKV.ex.has(c.key) || (!AKV.ex.has("!" + c.key) && !AKV.ex.has("!*") && avHp(c) === "via" && c.key.split(">").filter((z) => z === c.dk).length < 2);   // บัญชีเดียวกันโอนกลับไปมา = คลี่เองครั้งเดียว ไม่วนซ้ำ
function avBuild(n, rows, depth) {                                       // n = กล่อง ; rows = แถวที่ออกจากกล่องนี้
  const T = avT(); let G = avGroup(rows);
  G.sort((a, b) => /^rem/.test(a.dk) - /^rem/.test(b.dk) || a.t0 - b.t0 || b.amt - a.amt);
  if (G.length > AV_MAX && !AKV.all.has(n.key) && !AKV.fall) { const keep = new Set(G.slice().sort((a, b) => b.amt - a.amt).slice(0, AV_MAX - 1)); G.forEach((g) => { if (avHp(g)) keep.add(g); }); const rest = G.filter((g) => !keep.has(g));
    G = G.filter((g) => keep.has(g)); if (rest.length) G.push({ dk: "_more", more: 1, nG: rest.length, rows: rest.flatMap((g) => g.rows), amt: rest.reduce((t, g) => t + g.amt, 0), name: `อีก ${fmt0(rest.length)} ปลายทาง`, sub: "", kind: "more", col: "#90A4AE", ring: "#B0BEC5", st: "", gl: "", t0: Infinity }); }
  n.kids = G.map((g) => { const c = Object.assign({}, g, { key: n.key + ">" + g.dk, depth: depth + 1, pkey: n.key, kids: [] });
    c.next = g.more ? [] : g.rows.flatMap((p) => T.kids.get(p.id) || []);
    if (c.next.length && avOpen(c) && depth < TL_MAX) avBuild(c, c.next, depth + 1);
    return c; });
  return n;
}
function avTree(list) {
  const T = avT(), A = AKC.acts, sel = (list || AKV.sel).map((n) => A[n - 1]).filter(Boolean);
  const a = DB.accounts[AKV.ai], main = avMk("a" + AKV.ai, a.name || a.acc, `${a.bank} ${a.acc}`, a.acc, a.g, 1);
  Object.assign(main, { key: "m", depth: 1, main: 1, ring: AV_MAIN });
  const S = new Map();                                                   // ผู้โอน (กรรมจากผู้โอนเดียวกันรวมกล่อง)
  for (const x of sel) { const k = x.ci != null ? "c" + x.ci : "u"; let s = S.get(k); if (!s) { s = avMk(k, x.N[0], x.N[1], x.N[3], x.g, 0); Object.assign(s, { key: "s:" + k, acts: [], amt: 0, ring: AV_IN, send: 1 }); S.set(k, s); } s.acts.push(x); s.amt += x.amt; }
  avBuild(main, sel.flatMap((x) => T.top.get(x.n - 1) || []), 1);
  return { main, send: [...S.values()], sel };
}

/* ---------- ผัง (link chart) ---------- */
function avUTx(R) { const M = new Map(); for (const p of R) { let g = M.get(p.i); if (!g) M.set(p.i, (g = { i: p.i, t: p.t, full: p.full, ps: [] })); g.ps.push(p); } return [...M.values()].sort((x, y) => x.t - y.t || x.i - y.i); }   // แถวผลไล่ -> รายการโอนจริง (ไม่ซ้ำ)
function avESum(n) {                                                     // ข้อความยอดรวมใต้ป้ายเส้น : ผังไล่ = ยอดโอนจริงตาม statement (รายการไม่ซ้ำ) / ผังขมวดก้อน = ยอดของกล่อง
  if (n.lab || n.send) { const R = n.lab ? [0, 0] : n.acts; return R.length > 1 || n.more ? `Σ ${avB(n.amt)}` : ""; }
  const R = (n.rows || []).filter((p) => p.i >= 0), U = avUTx(R); if (!U.length) return avB(n.amt);
  /* ผู้ใช้สั่ง 11 ธ.ค. 69 ("ทำไมยอดที่ออกทอดต่อไปเกินยอดที่รับ") : Σ = ยอดที่นับเป็นเงินของกรรม · ยอดโอนเต็มตาม statement กำกับเมื่อไม่เท่ากัน
     (บรรทัดรายการยังเป็นยอดเต็มของแต่ละรายการ) */
  const full = U.reduce((t, g) => t + g.full, 0), got = R.reduce((t, p) => t + p.amt, 0);
  if (avNL() && Math.abs(full - got) > 0.005) return typeof perOn === "function" && perOn() ? `โอนจริง ${avB(full)} · ไล่ได้ ${avB(got)}` : `Σ ${avB(got)} · ยอดโอน ${avB(full)}`;   // เฉพาะคดีกัน
  return U.length > 1 || n.more ? `Σ ${avB(full)}` : "";
}
/* รายการบนเส้น หุบ / ขยาย (ผู้ใช้สั่ง 13 ธ.ค. 69 "ทำแบบหุบขยายรายการได้ด้วยเพื่อลดพื้นที่กราฟ กรณีอยากเห็นเป็นจำนวนครั้ง และยอดเงินรวม" ; แท็บ เรียงเส้นเงิน / ขมวดก้อน / ไล่จนสุดสาย)
   หุบ (ค่าเริ่มต้น) = จำนวนครั้ง + เลขกรรม + ช่วงวันที่ + Σ ยอดรวม ; ขยาย = ทุกรายการ ; ปุ่ม ▸ บนเส้น = รายเส้น (AKV.lnx = เส้นที่ต่างจากค่าทั้งผัง) / ปุ่มบนแถบเครื่องมือ = ทั้งผัง (PREF.avLn) */
const avLnAll = () => !!(AKV.lnall || PREF.avLn === "o");
const avLnOpen = (n) => avLnAll() !== !!(!AKV.lnall && AKV.lnx && AKV.lnx.has(n.key));
function avLnTx(n) {                                                     // รายการของเส้น : [{c เลข, t, i, v ยอดเต็ม}] + เลขกรรมที่เกี่ยวข้อง
  if (n.more || n.main) return null;
  if (n.send) { const A = n.acts ? n.acts.slice().sort((x, y) => x.t - y.t) : null; return A ? { X: A.map((x) => ({ c: `(${x.n})`, t: x.t, i: x.i, v: x.amt })), N: A.map((x) => x.n), p: "กรรม " } : (n.txs || []).length ? { X: n.txs.slice().sort((a, b) => DB.tx[a][1] - DB.tx[b][1]).map((i) => ({ c: "", t: DB.tx[i][1], i, v: DB.tx[i][3] })), N: [], p: "" } : null; }
  if (n.txs) { const P = avPot(), L = n.pkey === "m" && P ? P.LN : null; return { X: n.txs.slice().sort((a, b) => DB.tx[a][1] - DB.tx[b][1] || a - b).map((i) => ({ c: L && L.has(i) ? "ฟ." + L.get(i) : "", t: DB.tx[i][1], i, v: DB.tx[i][3] })), N: L ? n.txs.map((i) => L.get(i)).filter(Boolean).sort((a, b) => a - b) : [], p: "ฟ." }; }
  const R = (n.rows || []).filter((p) => p.i >= 0).sort((x, y) => x.t - y.t || x.id - y.id); if (!R.length) return null;
  const lab = avT().lab, act = new Set(); R.forEach((p) => { const m = /^\d+/.exec(lab.get(p.id) || ""); if (m) act.add(+m[0]); });
  return { X: avUTx(R).map((g) => ({ c: avLnTag(g, lab), t: g.t, i: g.i, v: g.full })), N: [...act].sort((a, b) => a - b), p: "กรรม " };
}
function avLnTag(g, lab) { const a = g.ps.map((p) => lab.get(p.id) || ""); if (a.length < 2) return avLabF(a[0]); return a.every((x) => x.indexOf(".") < 0) ? `(${avSeq([...new Set(a.map((x) => +x.split("-")[0]))].sort((x, y) => x - y))})` : `${avLabF(a[0])} …`; }
function avLines(n) {
  const T = avNL() && avPotOn() ? avLnTx(n) : null; if (!T || T.X.length < 2) return avLines0(n);
  const op = avLnOpen(n), X = T.X, L = [], hd = n.lab && n.lab[0] && /^อันดับ/.test(n.lab[0][0]) ? n.lab[0][0].split(" · ")[0] + " · " : "", d0 = avDay(X[0].t), d1 = avDay(X[X.length - 1].t);
  L.push([`${hd}${fmt0(X.length)} ครั้ง`, "g", op ? 1 : 0]);
  if (T.N.length && !(n.send && op)) L.push([T.p + avSeq([...new Set(T.N)]), "t"]);
  if (op) { for (const x of X.slice(0, AV_LXTX)) L.push([`${x.c ? x.c + " · " : ""}${avD(x.t, x.i)} · ${avB(x.v)}`, ""]); if (X.length > AV_LXTX) L.push([`+ อีก ${fmt0(X.length - AV_LXTX)} รายการ · กดดูทั้งหมด`, "m"]); }
  else L.push([d0 === d1 ? d0 : `${d0} – ${d1}`, ""]);
  if (n.lab) n.lab.forEach((x) => { if (x[1] === "w") L.push(x); });
  return L;
}
const avLnH = (L) => L.length * 14 + (L.some((x) => x[1] === "g") ? 7 : 0);
function avLnPill(n, L0, x, y, c, mid) {                                 // ปุ่ม ▸ n ครั้ง / ▾ n ครั้ง (x = กึ่งกลาง หรือขอบซ้าย ; y = เส้นฐานตัวอักษร)
  const t = `${L0[2] ? "▾" : "▸"} ${L0[0]}`, w = (typeof susW === "function" ? susW(t, 11, 1) : t.length * 6.2) + 16, x0 = mid ? x - w / 2 : x;
  return `<g data-avln="${esc(n.key)}" data-avlo="${L0[2] ? 1 : 0}" style="cursor:pointer"><title>${L0[2] ? "หุบรายการของเส้นนี้ (เหลือจำนวนครั้ง + ยอดรวม)" : "ขยายดูทุกรายการของเส้นนี้"}</title><rect x="${x0}" y="${y - 13.5}" width="${w}" height="18" rx="9" fill="${L0[2] ? "#fff" : c}" stroke="${c}" stroke-width="1.3"/>${avTx(x0 + w / 2, y, t, { a: "middle", s: 11, b: 1, c: L0[2] ? c : "#fff" })}</g>`;
}
/* สัญลักษณ์สถานะ statement บนวงกลมบัญชี ชุดเดียวกับหน้าถังเงิน (ผู้ใช้สั่ง 13 ธ.ค. 69) : ✓ วงกลมเขียว = มี statement / สามเหลี่ยม แดง = ขาดช่วง · เหลือง = ยังไม่ขอ · ส้ม = ขอแล้ว รอผล · เขียวอมฟ้า ✓ = ได้แล้ว รอนำเข้า */
function avBdg(n, cx, cy, r) {
  if (n.send || n.more) return ""; const [x, y] = avPos(cx, cy, r, "tr");
  if (avNL() && n.ncv) return `<g><title>มี statement แต่ไม่ถึงช่วงที่เงินเข้า (${esc(n.st || "")}) — ต้องขอ statement ช่วงที่ขาด</title><path d="M${x},${y - 11} L${x + 11.5},${y + 8.5} L${x - 11.5},${y + 8.5} Z" fill="#D32F2F" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">!</text></g>`;
  if (n.stm || n.main) return avNL() ? `<g><title>มี statement แล้ว</title><circle cx="${x}" cy="${y}" r="8.5" fill="#2E7D32" stroke="#fff" stroke-width="2"/><path d="M${x - 3.8},${y + 0.2} l2.7,2.9 l5,-5.6" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></g>` : "";
  return window.stmBdg ? stmBdg(cx, cy, r, n.acc, n.sub, n.name) : "";
}
function avLeg() {                                                       // คำอธิบายสัญลักษณ์ 1 บรรทัดเหนือผัง
  if (typeof perOn === "function" && perOn() && typeof stmLegItems === "function" && typeof stmSvgIco === "function") {
    return `<div class="bqhow bqleg avleg">${stmLegItems(true).map(([k, l]) => `<span>${stmSvgIco(k, 17)}${l}</span>`).join("")}</div>`;
  }
  const tri = (c, t, tc) => `<svg width="16" height="15" viewBox="0 0 16 15"><path d="M8,1 L15,14 L1,14 Z" fill="${c}" stroke="#fff" stroke-width="1"/><text x="8" y="12.5" text-anchor="middle" font-size="9" font-weight="800" fill="${tc || "#fff"}">${t}</text></svg>`;
  return `<div class="bqhow bqleg avleg"><span><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#2E7D32"/><path d="M4.6,8.2 l2.3,2.4 l4.4,-4.8" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>มี statement แล้ว</span><span>${tri("#FBC02D", "!", "#3E2723")}ยังไม่ขอ statement</span><span>${tri("#1E88E5", "+")}เสนอขอแล้ว (ยังไม่ออกหนังสือ)</span><span>${tri("#F57C00", "!")}ขอแล้ว รอผล</span><span>${tri("#00897B", "✓")}ได้แล้ว รอนำเข้า</span><span>${tri("#D32F2F", "!")}มี statement แต่ไม่ถึงช่วงที่เงินเข้า</span></div>`;
}
function avLines0(n) {                                                   // ป้ายบนเส้นที่เข้ากล่อง n
  if (n.lab) return n.lab;
  const L = [];
  if (n.send) { const A = n.acts.slice().sort((x, y) => x.t - y.t); L.push([`(${avSeq(A.map((x) => x.n))})`, "t"]); for (const x of A.slice(0, AV_TX)) L.push([`${avD(x.t, x.i)} · ${avB(x.amt)}`, ""]); if (A.length > AV_TX) L.push([`+ อีก ${fmt0(A.length - AV_TX)} กรรม`, "m"]); return L; }
  const TT = avT(), lab = TT.lab, R = n.rows.filter((p) => p.i >= 0).sort((x, y) => x.t - y.t || x.id - y.id);
  if (n.more) { L.push([`อีก ${fmt0(n.nG)} ปลายทาง · ${fmt0(R.length)} รายการ`, "t"]); return L; }
  if (!R.length) { L.push([n.dk === "remx" ? "ไม่พบรายการโอนออกต่อในช่วง" : "คงอยู่ในบัญชี", "t"]); return L; }
  // 1 บรรทัด = 1 รายการโอนจริงตาม statement (ยอดเต็ม) — รายการเดียวที่นับให้หลายกรรมเขียนบรรทัดเดียว ; ส่วนที่นับเป็นเงินของแต่ละกรรมอยู่ในตารางเมื่อกดป้าย
  const U = avUTx(R), tg = (g) => { const a = g.ps.map((p) => lab.get(p.id) || ""); if (a.length < 2) return avLabF(a[0]);          // รายการเดียวนับให้หลายกรรม = (กรรมแรก–กรรมสุดท้าย) สั้นพอให้เห็นยอดเงิน
      return a.every((x) => x.indexOf(".") < 0) ? `(${avSeq([...new Set(a.map((x) => +x.split("-")[0]))].sort((x, y) => x - y))})` : `${avLabF(a[0])} …`; };
  if (TT.lx) {                                                           // เรียงเส้นเงิน : ทุกบรรทัดมีเลข (กรรม)-ลำดับ ของตัวเอง
    if (U.length > 1) L.push([`${fmt0(U.length)} รายการ`, "t"]);
    for (const g of U.slice(0, AV_LXTX)) L.push([`${tg(g)} · ${avD(g.t, g.i)} · ${avB(g.full)}`, ""]);
    if (U.length > AV_LXTX) L.push([`+ อีก ${fmt0(U.length - AV_LXTX)} รายการ · กดดูทั้งหมด`, "m"]);
    return L; }
  const P = new Map(); for (const p of R) { const s = lab.get(p.id) || "", k = Math.max(s.lastIndexOf("."), s.lastIndexOf("-")); const pre = s.slice(0, k), num = +s.slice(k + 1), sep = s[k]; if (!P.has(pre)) P.set(pre, [sep, []]); P.get(pre)[1].push(num); }
  L.push([[...P].slice(0, 3).map(([pre, [sep, a]]) => `(${pre})${sep}${avSeq(a.sort((x, y) => x - y))}`).join(" ") + (P.size > 3 ? " …" : ""), "t"]);
  for (const g of U.slice(0, AV_TX)) L.push([`${avD(g.t, g.i)} · ${avB(g.full)}`, ""]);
  if (U.length > AV_TX) L.push([`+ อีก ${fmt0(U.length - AV_TX)} รายการ · กดดูทั้งหมด`, "m"]);
  return L;
}
function avLay(n, y0) {
  const bot = AV_NB + 12;
  if (!n.kids.length) { n.cy = y0 + n.top; return n.top + bot; }
  let y = y0; for (const c of n.kids) { c.top = Math.max(AV_R + 8, 16 + avLnH(avLines(c))); y += avLay(c, y); }
  let cy = (n.kids[0].cy + n.kids[n.kids.length - 1].cy) / 2; const sh = Math.max(0, y0 + n.top - cy);
  if (sh) { const mv = (k) => { k.cy += sh; k.kids.forEach(mv); }; n.kids.forEach(mv); cy += sh; y += sh; }
  n.cy = cy; return Math.max(y - y0, cy + bot - y0);
}
function avNode(n, cx) {
  const cy = n.cy, R = AV_R;
  let s = `<g data-avn="${esc(n.key)}" data-nobl="1">` + (window.susAv ? susAv(cx, cy, R, n.th, n.kind, n.ring, n.su ? 5 : 4, n.sub) + avBdg(n, cx, cy, R) : `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#DFE5EC" stroke="${n.ring}" stroke-width="4"/>`);
  let y = cy + R + 16;
  if (n.sub) { s += avTx(cx, y, avCut(n.sub, AV_LW, 11), { a: "middle", s: 11, c: "#546E7A" }); y += 15; }
  s += avTx(cx, y, avCut(n.name, AV_LW, 12.5, 1), { a: "middle", s: 12.5, b: 1, c: "#00264D" }); y += 5;
  if (n.su && window.susPillSvg) { s += susPillSvg(cx, y, n.su, AV_LW, "middle"); y += 21; }
  else { const t = n.tag != null ? n.tag : n.main ? "(บัญชีที่วิเคราะห์)" : n.send && n.acts ? `(ผู้โอน · ${n.acts.length > 1 ? fmt0(n.acts.length) + " กรรม" : "กรรมที่ " + n.acts[0].n})` : n.more ? "" : ((x) => (x ? `(${x})` : ""))([n.gl, n.send || (avNL() && !n.ncv) ? "" : n.st].filter(Boolean).join(" · "));
    if (t) { s += avTx(cx, y + 12, avCut(t, AV_LW, 11, 1), { a: "middle", s: 11, b: 1, c: avInk(n.main ? AV_MAIN : n.send ? AV_INT : n.col) }); y += 19; } }
  if (n.extra) for (const e of n.extra) { s += avTx(cx, y + 13, e, { a: "middle", s: 11, c: "#6D4C41" }); y += 15; }
  else if (n.main && AKV.sel.length === 1 && !avLxOn()) { const a = AKC.acts[AKV.sel[0] - 1]; if (a && a.pre > 0.005) { s += avTx(cx, y + 13, `เงินในบัญชีก่อนกรรม ${avB(a.pre)} ใช้ออกก่อน`, { a: "middle", s: 11, c: "#6D4C41" }); y += 18; } }
  if (n.more) s += `<g data-avm="${esc(n.pkey)}" style="cursor:pointer"><rect x="${cx - 50}" y="${y + 4}" width="100" height="20" rx="10" fill="#ECEFF1" stroke="#90A4AE"/>${avTx(cx, y + 18, "แสดงทั้งหมด", { a: "middle", s: 11, b: 1, c: "#37474F" })}</g>`;
  else if (n.next && n.next.length) { const on = n.kids.length; s += `<g data-avx="${esc(n.key)}" style="cursor:pointer"><rect x="${cx - 42}" y="${y + 4}" width="84" height="21" rx="10.5" fill="${on ? "#00264D" : "#FFD403"}"/>${avTx(cx, y + 18.5, on ? "▾ ยุบ" : "▸ ไปต่อ", { a: "middle", s: 11.5, b: 1, c: on ? "#fff" : "#00264D" })}</g>`; }
  return s + `</g>`;
}
function avEdgeLab(k, x, yBase, c) {
  const L = avLines(k); c = avInk(c); let t = `<g data-ave="${esc(k.key)}" style="cursor:pointer"><title>กด = รายการทั้งหมดของเส้นนี้</title>`;
  L.forEach(([s, cl], j) => { if (cl === "g") { t += avLnPill(k, L[j], x, yBase - 12 - (L.length - 1 - j) * 14, /^#(90A4AE|B0BEC5|FFCC80)$/i.test(c) ? "#78909C" : c, 1); return; } t += avTx(x, yBase - 8 - (L.length - 1 - j) * 14, avCut(s, AV_COLW - AV_BUS - AV_R - 22, 11, cl === "t"), { a: "middle", s: 11, b: cl === "t", c: cl === "t" ? c : cl === "w" ? "#8D6E63" : cl === "m" ? "#1565C0" : "#263238" }); });
  const sm = avESum(k); if (sm) t += avTx(x, yBase + 17, sm, { a: "middle", s: 11, b: 1, c });
  return t + `</g>`;
}
function avEdges(n, cx, out) {
  if (!n.kids.length) return;
  const bx = cx + AV_BUS, kx = cx + AV_COLW, c = n.main ? AV_MAIN : n.col || "#00264D", ys = n.kids.map((k) => k.cy), y1 = Math.min(n.cy, ...ys), y2 = Math.max(n.cy, ...ys);
  out.e += `<path d="M${cx + AV_R + 5},${n.cy} H${bx} M${bx},${y1} V${y2}" stroke="${c}" stroke-width="2.4" fill="none"/><circle cx="${bx}" cy="${n.cy}" r="4" fill="#263238"/>`;
  { const Z = n.kids.map((k) => [k, avHp(k)]).filter((q) => q[1]); if (Z.length) out.hp = (out.hp || "") + hpDraw(Z.map(([k, z]) => [`M${cx + AV_R + 5},${n.cy} H${bx} V${k.cy} H${kx - AV_R - 17}`, z, c]), Z.map(([k, z]) => [kx - AV_R - 4, k.cy, z, c])); }
  for (const k of n.kids) { out.e += `<path d="M${bx},${k.cy} H${kx - AV_R - 13}" stroke="${c}" stroke-width="2.4" fill="none"/>` + avArr(kx - AV_R - 5, k.cy, c);
    out.e += avEdgeLab(k, (bx + kx - AV_R) / 2, k.cy, c); out.n += avNode(k, kx); avEdges(k, kx, out); }
}
function avDepth(n) { return n.kids.length ? 1 + Math.max(...n.kids.map(avDepth)) : 0; }
const pcSvgS = (s) => (typeof pcSvg === "function" ? pcSvg(s) : s);
function avChart(TR) {
  const { main, send } = TR; main.top = 0;
  let h = avLay(main, 24);
  for (const s of send) s.top = Math.max(AV_R + 8, 16 + avLnH(avLines(s)));
  const hs = send.reduce((t, s) => t + s.top + AV_NB + 12, 0);
  let sy = 0; for (const s of send) { s.cy = sy + s.top; sy += s.top + AV_NB + 12; }   // ผู้โอนกล่องกลางอยู่ระดับเดียวกับบัญชีที่วิเคราะห์ = เส้นตรง ไม่หักมุม (ผู้ใช้ชี้ 9 ธ.ค. 69)
  const mid = send[Math.floor((send.length - 1) / 2)], off = mid ? main.cy - mid.cy : 0;
  for (const s of send) s.cy += off; sy += off;
  const top0 = send.length ? send[0].cy - send[0].top : 24;
  if (top0 < 24) { const d = 24 - top0, mv = (k) => { k.cy += d; k.kids.forEach(mv); }; mv(main); for (const s of send) s.cy += d; sy += d; }
  const x0 = 24 + AV_LW / 2, mx = x0 + AV_COLW, out = { e: "", n: "" }, bxL = mx - AV_BUS;
  const ys = send.map((s) => s.cy), y1 = Math.min(main.cy, ...ys), y2 = Math.max(main.cy, ...ys);
  out.e += (send.length > 1 ? `<path d="M${bxL},${y1} V${y2}" stroke="${AV_IN}" stroke-width="2.4" fill="none"/>` : "") + `<path d="M${bxL},${main.cy} H${mx - AV_R - 13}" stroke="${AV_IN}" stroke-width="2.4" fill="none"/>` + avArr(mx - AV_R - 5, main.cy, AV_IN);
  for (const s of send) { out.e += `<path d="M${x0 + AV_R + 5},${s.cy} H${bxL}" stroke="${s.ec || AV_IN}" stroke-width="2.4" fill="none"/>${send.length > 1 && Math.abs(s.cy - main.cy) > 0.5 ? `<circle cx="${bxL}" cy="${s.cy}" r="3.5" fill="${AV_IN}"/>` : ""}`; out.e += avEdgeLab(s, (x0 + AV_R + bxL) / 2, s.cy, s.ec || AV_IN); out.n += avNode(s, x0); }
  out.n += avNode(main, mx); avEdges(main, mx, out);
  const H = Math.max(...send.map((x) => x.cy + AV_R + 70), ...(function all(n) { return [n.cy + AV_R + (n.kids.length || !(n.next && n.next.length) ? 62 : 90)].concat(...n.kids.map(all)); })(main)) + 12;
  const W = mx + avDepth(main) * AV_COLW + AV_LW / 2 + 30;
  return `<svg class="avsv" xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(W)}" height="${Math.ceil(H)}" viewBox="0 0 ${Math.ceil(W)} ${Math.ceil(H)}" font-family="${AV_FONT}">${pcSvgS(out.e + (out.hp || "") + out.n)}</svg>`;
}

/* ---------- Timeline แบบ i2 ---------- */
function avTlData(TR) {
  const rows = [], RI = new Map(), lab = AKC.R.lab, E = [];
  const row = (k, n) => { if (RI.has(k)) return RI.get(k); RI.set(k, rows.length); rows.push(n); return rows.length - 1; };
  for (const s of TR.send) row(s.dk, s);
  row("a" + AKV.ai, TR.main);
  const q = [TR.main];
  let hid = 0; for (let i = 0; i < q.length; i++) for (const k of q[i].kids) { if (k.more) { hid += k.rows.filter((p) => p.i >= 0).length; continue; } if (k.dk !== "rem") row(k.dk, k); q.push(k); }
  for (const s of TR.send) for (const x of s.acts) E.push({ t: x.t, i: x.i, a: RI.get(s.dk), b: RI.get("a" + AKV.ai), amt: x.amt, full: x.amt, code: `(${x.n})`, c: AV_IN, n: x.n, hop: 0 });
  for (let i = 1; i < q.length; i++) { const k = q[i]; if (k.dk === "rem") continue; const b = RI.get(k.dk);
    for (const p of k.rows) { if (p.i < 0) continue; const a = RI.has("a" + p.from) ? RI.get("a" + p.from) : RI.get("a" + AKV.ai);
      E.push({ t: p.t, i: p.i, a, b, amt: p.amt, full: p.full, code: lab.get(p.id) || "", c: rows[a] ? (rows[a].main ? AV_MAIN : rows[a].col) : "#6D4C41", hop: p.hop }); } }
  E.sort((x, y) => x.t - y.t || x.hop - y.hop || (x.code > y.code ? 1 : -1));
  return { rows, E, hid };
}
function avTimeline(TR) {
  const { rows, E: E0, hid, note } = TR.pot ? avTlPot(TR) : avTlData(TR), cut = !AKV.tlAll && E0.length > AV_TLCAP, E = cut ? E0.slice(0, AV_TLCAP) : E0;
  const top = 76, L = AV_TLL; let x = L + 50, s = "", hd = "", lastM = "", prevT = null;
  const X = E.map((e) => { if (prevT != null && e.t - prevT > 30 * 1440) { hd += `<text x="${x + 2}" y="${top - 52}" font-size="10.5" fill="#90A4AE">≈ ${esc(tlGap(e.t - prevT))}</text><path d="M${x - 4},${top - 8} l8,-12 M${x + 4},${top - 8} l8,-12" stroke="#B0BEC5" stroke-width="1.5"/>`; x += 46; }
    const m = tlIso(e.t).slice(0, 7); if (m !== lastM) { hd += avTx(x - 4, top - 28, dTh(m), { s: 12, b: 1, c: "#00264D" }) + `<path d="M${x},${top - 22} V${top - 6}" stroke="#CFD8DC"/>`; lastM = m; }
    prevT = e.t; const xx = x; x += AV_SLOT; return xx; });
  const W = Math.max(x + 40, L + 400), H = top + rows.length * AV_DY + 34;
  rows.forEach((n, r) => { const y = top + r * AV_DY + AV_DY / 2;
    s += `<path d="M${L + 10},${y} H${W - 10}" stroke="${r % 2 ? "#ECEFF1" : "#E3E8EF"}" stroke-width="1.4"/>`;
    s += (window.susAv ? susAv(30, y, 17, n.th, n.kind, n.main ? AV_MAIN : n.send ? AV_IN : n.ring, n.su ? 4 : 3, n.sub) + (window.stmBdg && !n.stm && !n.send && !n.main ? stmBdg(30, y, 17, n.acc, n.sub, n.name) : "") : `<circle cx="30" cy="${y}" r="17" fill="#DFE5EC" stroke="${n.ring}" stroke-width="3"/>`);
    s += avTx(56, y - 7, avCut(n.name, L - 64, 12, 1), { s: 12, b: 1, c: "#00264D" });
    s += avTx(56, y + 8, avCut(n.sub || "", L - 64, 10.5), { s: 10.5, c: "#546E7A" });
    const st = n.main ? "บัญชีที่วิเคราะห์" : n.send ? (n.tag ? n.tag.replace(/[()]/g, "") : "ผู้โอน") : n.more ? "" : [n.su ? `ผู้ต้องหาที่ ${n.su.no}` : "", n.gl, n.st].filter(Boolean).join(" · ");
    if (st) s += avTx(56, y + 22, avCut(st, L - 64, 10, 1), { s: 10, b: 1, c: n.main ? AV_MAIN : n.send ? "#E65100" : n.su ? "#B71C1C" : n.col }); });
  s += `<path d="M${L + 4},${top - 4} V${H - 20}" stroke="#CFD8DC"/>`;
  E.forEach((e, k) => { const xx = X[k] - 34, ya = top + e.a * AV_DY + AV_DY / 2, yb = top + e.b * AV_DY + AV_DY / 2, dn = yb > ya, y2 = dn ? yb - 19 : yb + 19;
    s += `<g data-avt="${e.i}" style="cursor:pointer"><title>${esc(`${e.code} ${avDL(e.t, e.i)} · ${avB(e.amt)} บาท${e.amt < e.full - 0.005 ? ` (จากยอดโอน ${avB(e.full)} · ที่เหลือเป็นเงินอื่นในบัญชี)` : ""}`)}</title>`;
    s += `<circle cx="${xx}" cy="${ya}" r="3.5" fill="${e.c}"/><path d="M${xx},${ya} V${dn ? y2 - 8 : y2 + 8}" stroke="${e.c}" stroke-width="2.2"/>` + avArr(xx, y2, e.c, dn ? "d" : "u");
    const my = (ya + yb) / 2, lines = [[e.code, 1, e.c], [avB(e.amt), 1, "#263238"], [avDay(e.t), 0, "#546E7A"], [tlIso(e.t, e.i).slice(11, 16), 0, "#546E7A"]].filter((l) => l[0] !== "");
    if (e.amt < e.full - 0.005) lines.push([`จาก ${avB(e.full)}`, 0, "#8D6E63"]);
    const bh = lines.length * 12 + 4, by = my - bh / 2;
    s += `<rect x="${xx + 4}" y="${by}" width="${AV_SLOT - 22}" height="${bh}" rx="4" fill="#fff" fill-opacity="0.9"/>`;
    lines.forEach(([t, b, c], j) => { s += avTx(xx + 7, by + 12 + j * 12, avCut(t, AV_SLOT - 26, 10.5, b), { s: 10.5, b, c }); });
    s += `</g>`; });
  const svg = `<svg class="avsv" xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(W)}" height="${Math.ceil(H)}" viewBox="0 0 ${Math.ceil(W)} ${Math.ceil(H)}" font-family="${AV_FONT}"><rect width="100%" height="${top - 2}" fill="#F7F9FC"/>${hd}${s}</svg>`;
  return { svg, n: E0.length, cut, hid, note };
}

/* ---------- หน้า ---------- */
function pActs() {
  const m = $("#main");
  if (!DB.accounts || !DB.accounts.length) { m.innerHTML = `<div class="card"><p class="muted">ยังไม่มีบัญชีที่มี statement</p></div>`; return; }
  if (AKV.ai < 0 || !DB.accounts[AKV.ai]) AKV.ai = avDefAi();
  const hasL = (DB.lineacts || []).some((x) => dg(x.acc) === dg(DB.accounts[AKV.ai].acc));
  if (!AKV.m || (AKV.m === "ln" && !hasL)) AKV.m = hasL ? "ln" : "all";
  const A = avActs(AKV.ai);
  if (avNL() && !AKV.init1 && avPotOn() && avScopes().length) { AKV.init1 = 1; if (!AKV.tab) AKV.tab = typeof avBqH === "function" ? "bk" : "lx"; const no = avDefCamp(); if (!AKV.sel.length && !(AKV.cps && AKV.cps.size) && !avSelLoad() && no) AKV.cps = new Set([no]); }
  if (!AKV.sel.length && A.length && !avPotOn()) { const L = A.filter((a) => a.ln), pool = L.length ? L : A; AKV.sel = [pool.slice().sort((x, y) => y.amt - x.amt)[0].n]; }
  m.innerHTML = avNL() ? `<div class="avk avn"><section class="card avntop" id="avTop"></section><aside class="avkl card" id="avL" hidden></aside><section class="avkr" id="avR"></section></div>` : `<div class="avk">
    <aside class="avkl card" id="avL"></aside>
    <section class="avkr" id="avR"></section></div>`;
  m.onclick = avClick; m.oninput = avInput; m.onchange = avChange;
  avList(); avShow();
}
function avList() {
  const box = $("#avL"), NL = avNL(); if (!box) return;
  const lw0 = box.querySelector(".lnw"), ls0 = lw0 ? [lw0.scrollLeft, lw0.scrollTop] : null, FR = !!$("#avLh");
  const A = avActs(AKV.ai), F_ = avFilt(), sel = new Set(AKV.sel), L = AKC.L;
  const gc = new Map(); for (const a of A) gc.set(a.g, (gc.get(a.g) || 0) + 1);
  const gs = [...gc].sort((x, y) => y[1] - x[1]).slice(0, 6);
  const chip = (on, attr, t, c) => `<button class="chip avkc${on ? " on" : ""}" ${attr}${c ? ` style="--c:${c}"` : ""}>${c ? `<i style="background:${c}"></i>` : ""}${t}</button>`;
  const accs = DB.accounts.map((a, i) => `<option value="${i}"${i === AKV.ai ? " selected" : ""}>${esc(`${a.name || ""} ${a.bank} ${a.acc}`)}</option>`).join("");
  const camps = L ? [...AKC.CT.values()] : [], pot = avPotOn(), SC = pot ? avScopes() : [], sc0 = pot ? avScope() : null;
  const EV = AKV.cps || new Set(), on = (a) => sel.has(a.n) || (pot && a.cp && EV.has(a.cp.no));
  const row = (a) => `<div class="avkrow${on(a) ? " on" : ""}" data-avn="${a.n}" style="--c:${avCi(a.ci, a.g)}">
      <input type="checkbox" data-avc="${a.n}"${on(a) ? " checked" : ""}${pot && a.cp && EV.has(a.cp.no) && !sel.has(a.n) ? " disabled title=\"อยู่ในเหตุการณ์ที่เลือก\"" : ""} aria-label="เลือกกรรมที่ ${a.n}">
      <b class="avkn">${a.n}</b>
      <span class="avkm"><small>${esc(avDT(a.t, a.i))}</small><b>${esc(a.N[0])}</b><small>${esc(a.N[1])}</small>${window.susTag ? susTag(a.N[3], a.N[0], "s") : ""}${a.cp ? `<span class="avkt" title="${esc(`ไลน์กลุ่ม ครั้งที่ ${a.cp.no} — ${a.cp.title}${a.ln && a.ln[3] ? " · " + a.ln[3] : ""}${a.ln && AV_CHK[a.ln[7]] ? " · " + AV_CHK[a.ln[7]][1] : ""}`)}"${a.ln && AV_CHK[a.ln[7]] ? ` style="color:${AV_CHK[a.ln[7]][2]}"` : ""}>${a.ln && AV_CHK[a.ln[7]] ? AV_CHK[a.ln[7]][0] + " " : ""}ครั้งที่ ${a.cp.no} ${esc(avCut(a.cp.title, 150, 11))}</span>` : ""}</span>
      <b class="avka">${avB(a.amt)}</b></div>`;
  box.innerHTML = `${NL ? "" : `<div class="avkh">${IC("tline", 18)}<b>ไล่เงินเรียงกรรม</b>${infoI(avNote())}</div>`}
    ${L && !NL ? `<span class="seg avkmd"><button class="chip${AKV.m === "ln" ? " on" : ""}" data-avmd="ln" title="กรรม = เงินเข้าที่ตรงกับสลิป / ข้อความแจ้งยอดในไลน์กลุ่มเท่านั้น">ผู้บริจาคตามไลน์ ${fmt0(AKC.all.filter((a) => a.ln && a.ln[7]).length)}</button><button class="chip${AKV.m === "all" ? " on" : ""}" data-avmd="all" title="กรรม = ทุกรายการเงินเข้าในบัญชี (รวมเงินที่แยกไม่ได้ว่ามาจากไหน)">ทุกรายการเงินเข้า ${fmt0(AKC.all.length)}</button></span>` : ""}
    ${DB.accounts.length > 1 && !NL ? `<select id="avAcc" class="avks" title="บัญชีที่วิเคราะห์">${accs}</select>` : ""}
    <label class="avkq">${IC("search", 16)}<input id="avQ" type="search" placeholder="ค้นหา เลขกรรม / ชื่อ / เลขบัญชี / ยอด / จุดประสงค์" value="${esc(AKV.q)}" autocomplete="off"></label>
    <div class="avkch">${chip(!AKV.g && !AKV.big && !AKV.ln, 'data-avf="all"', `ทุกกรรม ${fmt0(A.length)}`)}${gs.map(([g, n]) => chip(AKV.g === String(g), `data-avg="${g}"`, `${esc(avGL(g))} ${fmt0(n)}`, avGC(g))).join("")}${chip(AKV.big, 'data-avf="big"', "ยอด ≥ 50,000")}${L ? chip(AKV.ln, 'data-avf="ln"', "มีข้อมูลไลน์") : ""}</div>
    ${pot && !NL ? (() => { const sc1 = avScope(), cm = new Map(); for (const a of A) if (a.cp && (!sc1 || (a.t >= sc1.t0 && a.t <= sc1.t1))) { const v = cm.get(a.cp.no) || [a.cp, 0, 0]; v[1]++; v[2] += a.amt; cm.set(a.cp.no, v); }
      return cm.size ? `<div class="avkev"><small>เหตุการณ์ (เลือกได้หลายครั้ง)</small><div class="avkch">${[...cm].sort((x, y) => evOrd(x[0]) - evOrd(y[0])).map(([no, v]) => `<button class="chip avkc${EV.has(no) ? " on" : ""}" data-avev="${no}" title="${esc(`ครั้งที่ ${no} ${v[0].title} · ${v[1]} ครั้ง ${avB(v[2])} บาท`)}">ครั้งที่ ${no} <small>${esc(avCut(v[0].title, 70, 11))}</small> ${fmt0(v[1])}</button>`).join("")}</div></div>` : ""; })() : ""}
    ${NL ? "" : pot && SC.length ? `<select id="avSc" class="avks" title="ช่วงที่วิเคราะห์ (ตามการเปิดรับบริจาคในไลน์กลุ่ม)">${SC.map((x) => `<option value="${x.k}"${x === sc0 ? " selected" : ""}>${esc(x.lab)} (${esc(dTh(x.a))} – ${esc(dTh(x.b))})</option>`).join("")}</select>` : camps.length ? `<select id="avCp" class="avks" title="ครั้งที่เปิดรับบริจาคตามไลน์กลุ่ม"><option value="0">ทุกครั้งเปิดรับ (ไลน์กลุ่ม)</option>${camps.map((c) => `<option value="${c.no}"${AKV.cp === c.no ? " selected" : ""}>ครั้งที่ ${c.no} · ${esc(c.title)}</option>`).join("")}</select>` : ""}
    ${FR ? "" : `<div class="avkbar"><span>${pot ? "ฉ้อโกง " : ""}${fmt0(F_.length)} ${pot ? "ครั้ง" : "กรรม"} · ${M(F_.reduce((t, a) => t + a.amt, 0))}</span><span>${pot && (EV.size || sel.size) ? `<small class="avsel">เลือก ${fmt0((avSelN() || new Set()).size)}</small>` : ""}${NL ? (window.avLaneSw ? avLaneSw() : "") + (window.avLaneOn && avLaneOn() ? "" : `<button class="chip on" data-avtab="" title="ดูผังของกรรมที่เลือก">ดูผัง ›</button>`) : ""}${SMP && NL ? "" : `<button class="ibx sm" data-avsa title="เลือกทุกกรรมที่กรอง (ไม่เกิน ${AV_SELMAX})">${IC("check", 15)}</button><button class="ibx sm" data-avsc title="ล้างที่เลือก">${IC("reset", 15)}</button>`}<button class="ibx sm" data-avxl title="Excel ทุกกรรมของบัญชี">${IC("xls", 15)}</button></span></div>`}
    ${SMP && (FR || (NL && !(window.avLaneOn && avLaneOn()))) ? (() => { const S_ = avSelN() || new Set(), fl = F_.length < A.length, nF = F_.filter((a) => S_.has(a.n)).length, v = A.reduce((t, a) => t + (S_.has(a.n) ? a.amt : 0), 0);   /* แถบเลือกทั้งหมด / ยกเลิกทั้งหมด เหนือรายการกรรม (ผู้ใช้ถาม 21 ธ.ค. 69 ; เดิมอยู่ในแถบตั้งค่าซ้าย มือถือมองไม่เห็น) */
      return `<div class="avpkb"><span>${S_.size ? `เลือก <b>${fmt0(S_.size)}</b> กรรม · <b>${M(v)}</b>` : `ยังไม่ได้เลือก${FR ? " <small>= นับทุกกรรม</small>" : ""}`}</span><div><button type="button" class="chip" ${FR ? 'data-bqsl="all"' : 'data-avsa data-k="all"'}${nF === F_.length ? " disabled" : ""}>${IC("check", 15)} เลือกทั้งหมด${fl ? ` ${fmt0(F_.length)}` : ""}</button><button type="button" class="chip" ${FR ? 'data-bqsl="none"' : "data-avsc"}${S_.size ? "" : " disabled"}>${IC("x", 15)} ยกเลิกทั้งหมด</button></div></div>`; })() : ""}
    ${NL ? (window.avLaneOn && avLaneOn() && F_.length ? avLaneH(F_) : avPickT(F_, on, EV, sel, pot)) : `<div class="avklist">${F_.slice(0, AKV.lim).map(row).join("") || `<p class="muted" style="padding:10px">ไม่พบกรรมตามที่ค้น</p>`}${F_.length > AKV.lim ? `<button class="chip" data-avmore style="margin:8px">แสดงเพิ่ม (${fmt0(F_.length - AKV.lim)})</button>` : ""}</div>`}`;
  if (NL && avList._st != null) { const w = box.querySelector(".avpw"); if (w) w.scrollTop = avList._st; }
  if (FR) { const w = box.querySelector(".lnw"); const z_ = avZS(), v_ = w && w.querySelector("svg"); if (!z_.z && v_) z_.z = +v_.getAttribute("width") > w.clientWidth && w.clientWidth / +v_.getAttribute("width") > 0.7 ? "w" : 1; avZMount(); if (w && ls0) { w.scrollLeft = ls0[0]; w.scrollTop = ls0[1]; } }
}
function avPickT(F_, on, EV, sel, pot) {                                  // ตารางเลือกรายกรรม : กลุ่มตามครั้งที่เปิดรับ ; ติ๊กหัวกลุ่ม = ทั้งครั้ง ; กดแถว = เลือก / เอาออก
  if (!F_.length) return `<p class="muted" style="padding:10px">ไม่พบกรรมตามที่ค้น</p>`;
  const G = new Map(); for (const a of F_) { const k = a.cp ? a.cp.no : 0; if (!G.has(k)) G.set(k, []); G.get(k).push(a); }
  let h = `<div class="avpw"><table class="avpt" data-enh="1" data-noxbar="1"><thead><tr><th class="avpc">${SMP ? `<input type="checkbox" ${F_.every((a) => on(a)) ? "data-avsc checked" : "data-avsa"} aria-label="เลือก / ยกเลิกทุกกรรม" title="เลือก / ยกเลิกทุกกรรมที่แสดง">` : ""}</th><th>กรรม</th><th class="avpd">วันเวลา</th><th>ผู้โอน</th><th class="n">ยอด (บาท)</th><th title="ตรวจชื่อผู้โอนกับไลน์">ชื่อ</th></tr></thead><tbody>`;
  for (const [no, as] of [...G].sort((x, y) => evOrd(x[0]) - evOrd(y[0]))) {
    const cp = as[0].cp, ev = pot && no && EV.has(no), sum = as.reduce((t, a) => t + a.amt, 0);
    h += `<tr class="avpg"><td class="avpc">${pot && no ? `<input type="checkbox" data-avev="${no}"${ev ? " checked" : ""} aria-label="เลือกทั้งครั้งที่ ${no}" title="เลือกทุกกรรมของครั้งนี้">` : SMP ? `<input type="checkbox" data-avga="${no}"${as.every((a) => on(a)) ? " checked" : ""} aria-label="เลือก / ยกเลิกทั้งกลุ่ม" title="เลือก / ยกเลิกทุกกรรมของกลุ่มนี้">` : ""}</td><td colspan="5"><b>${no ? `ครั้งที่ ${no}` : "ไม่อยู่ในครั้งเปิดรับ"}</b> ${cp ? esc(avCut(cp.title, 520, 12)) : ""} <span class="muted">· ${fmt0(as.length)} ครั้ง · ${avB(sum)}</span></td></tr>`;
    for (const a of as.slice(0, AKV.lim)) { const ck = a.ln && AV_CHK[a.ln[7]], o = on(a), dis = ev && !sel.has(a.n);
      h += `<tr class="avpr${o ? " on" : ""}" data-avr="${a.n}"${dis ? ' data-dis="1"' : ""} style="--c:${avCi(a.ci, a.g)}"><td class="avpc"><input type="checkbox" data-avc="${a.n}"${o ? " checked" : ""}${dis ? ' disabled title="อยู่ในครั้งที่เลือกทั้งครั้ง"' : ""} aria-label="เลือกกรรมที่ ${a.n}"></td><td><b>${a.n}</b></td><td class="avpd">${esc(avDT(a.t, a.i))}</td><td><span class="gbar" style="--c:${avCi(a.ci, a.g)}"><b>${esc(a.N[0])}</b></span> <small class="muted">${esc(a.N[1])}</small>${window.susTag ? susTag(a.N[3], a.N[0], "s") : ""}</td><td class="n"><b>${avB(a.amt)}</b></td><td${ck ? ` style="color:${ck[2]}" title="${esc(ck[1])}"` : ""}>${ck ? ck[0] : ""}</td></tr>`; }
  }
  return h + `</tbody></table>${F_.length > AKV.lim ? `<button class="chip" data-avmore style="margin:8px">แสดงเพิ่ม</button>` : ""}</div>`;
}
function avHead(TR) {
  const sel = TR.sel; if (!sel.length) return `<div class="card avkhd"><p class="muted">เลือกกรรมทางซ้าย (ติ๊กได้หลายกรรม)</p></div>`;
  const tot = sel.reduce((t, a) => t + a.amt, 0), one = sel.length === 1 ? sel[0] : null, F_ = avFilt(), ix = one ? F_.findIndex((a) => a.n === one.n) : -1;
  const seg = (k, t) => `<button class="chip${AKV.v === k ? " on" : ""}" data-avv="${k}">${t}</button>`;
  let h = `<div class="card avkhd"><div class="avkhr"><div class="avkht">`;
  if (one) h += `<span class="avkbig">กรรมที่ ${one.n}</span>${one.sn ? `<span class="muted" title="ลำดับของรายการเงินเข้านี้ในทุกรายการเงินเข้าของบัญชี">(รายการเงินเข้าที่ ${one.sn})</span>` : ""}${one.ln && AV_CHK[one.ln[7]] ? `<span style="color:${AV_CHK[one.ln[7]][2]};font-size:.8rem">${AV_CHK[one.ln[7]][0]} ${AV_CHK[one.ln[7]][1]}</span>` : ""}<span>${esc(avDL(one.t, one.i))}</span><b>${avB(one.amt)} บาท</b><span class="muted">จาก ${esc(one.N[0])}${one.N[1] ? " · " + esc(one.N[1]) : ""}</span>`;
  else h += `<span class="avkbig">${fmt0(sel.length)} กรรม</span><b>${avB(tot)} บาท</b><span class="muted">กรรมที่ ${esc(avSeq(sel.map((a) => a.n).sort((x, y) => x - y)))} · ${esc(dTh(tlIso(sel[0].t).slice(0, 10)))} – ${esc(dTh(tlIso(sel[sel.length - 1].t).slice(0, 10)))}</span>`;
  h += `</div><div class="avkhb">${one ? `<button class="ibx sm" data-avp="-1" title="กรรมก่อนหน้า"${ix <= 0 ? " disabled" : ""}>‹</button><button class="ibx sm" data-avp="1" title="กรรมถัดไป"${ix < 0 || ix >= F_.length - 1 ? " disabled" : ""}>›</button>` : ""}
    ${typeof perOn === "function" && perOn() ? "" : `<span class="seg">${seg("both", "ผัง + Timeline")}${seg("ch", "ผัง")}${seg("tl", "Timeline")}</span>`}
    <button class="ibx sm" data-avexa title="คลี่ทุกทอด (บัญชีที่มี statement)">${IC("more", 15)}</button><button class="ibx sm" data-avexc title="ยุบทุกทอด">${IC("less", 15)}</button>
    <button class="ibx sm" data-avcp title="คัดลอกข้อความลำดับเหตุการณ์ (ประกอบร่างฟ้อง)">${IC("copy", 15)}</button><button class="ibx sm" data-avx2 title="Excel กรรมที่เลือก ครบทุกทอด">${IC("xls", 15)}</button></div></div>`;
  const LN = sel.filter((a) => a.cp || a.ln);
  if (LN.length) { const by = new Map(); for (const a of LN) { const k = a.cp ? a.cp.no : 0; if (!by.has(k)) by.set(k, []); by.get(k).push(a); }
    const fold_ = SMP && by.size > 3; h += `${fold_ ? `<details class="avklnd"><summary>${IC("chat", 14)} ข้อความในไลน์กลุ่มของกรรมที่เลือก ${fmt0(by.size)} ครั้ง — กดเพื่ออ่าน</summary>` : ""}<div class="avkln">${[...by].map(([k, as]) => { const c = as[0].cp; const sl = as.filter((a) => a.ln && a.ln[5]);
      return `<div><b>${IC("chat", 14)} ไลน์กลุ่ม${c ? ` ครั้งที่ ${c.no} — ${esc(c.title)}` : ""}</b>${c && c.msg ? infoI("ข้อความเปิดรับบริจาค (ตามเอกสารสรุปภาพหน้าจอไลน์): " + c.msg + (c.extra && c.extra.length ? "\n\n" + c.extra.join("\n") : "")) : ""}
        ${sl.length ? `<span>${sl.slice(0, 3).map((a) => `กรรมที่ ${a.n}: ${esc(a.ln[4] ? "ชื่อในไลน์ " + a.ln[4] + " · " : "")}สลิป ${esc(a.ln[5])}${a.ln[6] ? ` · "${esc(avCut(a.ln[6], 260, 12))}"` : ""}`).join("<br>")}${sl.length > 3 ? `<br>+ อีก ${sl.length - 3} กรรม` : ""}</span>` : `<span class="muted">${as.length} กรรมอยู่ในช่วงเปิดรับ (ไม่พบสลิปในภาพ)</span>`}</div>`; }).join("")}<small class="muted">ข้อมูลประกอบจากไลน์กลุ่ม ไม่ใช่การยืนยันเจตนา</small></div>${fold_ ? "</details>" : ""}`; }
  if (AKC.R && AKC.R.R.cut) h += `<p class="muted" style="color:#B71C1C">⚠︎ ไล่ถึงจำนวนรายการสูงสุดแล้ว ผลบางส่วนอาจไม่ครบ</p>`;
  return h + `</div>`;
}
/* ---------- ผังแนวตั้ง (จอแคบ) : กล่อง / เส้น / ป้ายชุดเดียวกับผังแนวนอน เรียงแถวละ 1 กล่องให้พอดีความกว้างจอ ---------- */
const AV_VR = 19, AV_VIN = 40, AV_VX = 12;
function avVOn() { return AKV.cv ? AKV.cv === "v" : window.innerWidth < 760; }
function avWrap2(t, w, px, b) {                                         // ตัดขึ้นบรรทัดที่ 2 ที่ช่องว่าง (เกิน 2 บรรทัด = ตัดท้าย)
  t = String(t || ""); if (typeof susW !== "function" || susW(t, px, b) <= w) return [t];
  const ws = t.split(" "); let a = "", i = 0;
  for (; i < ws.length; i++) { const x = a ? a + " " + ws[i] : ws[i]; if (a && susW(x, px, b) > w) break; a = x; }
  return i >= ws.length ? [avCut(a, w, px, b)] : [avCut(a, w, px, b), avCut(ws.slice(i).join(" "), w, px, b)];
}
function avVNode(n, cx, y0, W, ec, out) {                               // วาดกล่อง n เริ่มที่ y0 (ec = สีเส้นที่เข้ากล่อง) ; คืนความสูงรวมลูกทุกชั้น
  const R = AV_VR, cy = y0 + R + 7, tx = cx + R + 12, tw = Math.max(96, W - tx - 6); n.cy = cy;
  let s = `<g data-avn="${esc(n.key)}" data-nobl="1">` + (window.susAv ? susAv(cx, cy, R, n.th, n.kind, n.ring, n.su ? 4.5 : 3.5, n.sub) + avBdg(n, cx, cy, R) : `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#DFE5EC" stroke="${n.ring}" stroke-width="3.5"/>`);
  let y = y0 + 17;
  for (const t of avWrap2(n.name, tw, 13, 1)) { s += avTx(tx, y, t, { s: 13, b: 1, c: "#00264D" }); y += 15; }
  if (n.sub) { s += avTx(tx, y, avCut(n.sub, tw, 11), { s: 11, c: "#546E7A" }); y += 14; }
  if (n.su && window.susPillSvg) { s += susPillSvg(tx, y - 10, n.su, tw); y += 22; }
  else { const t = n.tag != null ? n.tag : n.main ? "(บัญชีที่วิเคราะห์)" : n.send && n.acts ? `(ผู้โอน · ${n.acts.length > 1 ? fmt0(n.acts.length) + " กรรม" : "กรรมที่ " + n.acts[0].n})` : n.more ? "" : ((x) => (x ? `(${x})` : ""))([n.gl, n.send || (avNL() && !n.ncv) ? "" : n.st].filter(Boolean).join(" · "));
    if (t) { s += avTx(tx, y, avCut(t, tw, 11, 1), { s: 11, b: 1, c: avInk(n.main ? AV_MAIN : n.send ? AV_INT : n.col) }); y += 14; } }
  if (n.extra) for (const e of n.extra) { s += avTx(tx, y, avCut(e, tw, 11), { s: 11, c: "#6D4C41" }); y += 14; }
  else if (n.main && AKV.sel.length === 1 && !avLxOn()) { const a = AKC.acts[AKV.sel[0] - 1]; if (a && a.pre > 0.005) { s += avTx(tx, y, avCut(`เงินในบัญชีก่อนกรรม ${avB(a.pre)} ใช้ออกก่อน`, tw, 11), { s: 11, c: "#6D4C41" }); y += 14; } }
  if (!n.main) {                                                         // ป้ายของเส้นที่เข้ากล่อง (กด = รายการทั้งหมด)
    const Lg = avLines(n), gp = Lg.length && Lg[0][1] === "g" ? Lg[0] : null, L = (gp ? Lg.slice(1) : Lg).flatMap(([t, cl]) => (cl === "w" ? avWrap2(t, tw - 8, 11) : [avCut(t, tw - 8, 11, cl === "t")]).map((x) => [x, cl])), tc = /^#(90A4AE|B0BEC5|FFCC80)$/i.test(ec) ? "#546E7A" : avInk(ec);
    const sum = avESum(n), gh = gp ? 23 : 0, hh = gh + L.length * 14 + (sum ? 16 : 0) + 8, by = y - 7;
    s += `<g data-ave="${esc(n.key)}" style="cursor:pointer"><title>กด = รายการทั้งหมดของเส้นนี้</title><rect x="${tx - 7}" y="${by}" width="${tw + 7}" height="${hh}" rx="7" fill="${ec}" fill-opacity=".1"/><rect x="${tx - 7}" y="${by + 3}" width="3" height="${hh - 6}" rx="1.5" fill="${ec}"/>`;
    if (gp) s += avLnPill(n, gp, tx + 2, by + 18, tc, 0); let ly = by + gh + 15; for (const [t, cl] of L) { s += avTx(tx + 3, ly, t, { s: 11, b: cl === "t", c: cl === "t" ? tc : cl === "w" ? "#8D6E63" : cl === "m" ? "#1565C0" : "#263238" }); ly += 14; }
    if (sum) s += avTx(tx + 3, ly + 1, sum, { s: 12, b: 1, c: tc });
    s += `</g>`; y = by + hh + 16;
  }
  if (n.more) { s += `<g data-avm="${esc(n.pkey)}" style="cursor:pointer"><rect x="${tx}" y="${y - 12}" width="100" height="21" rx="10.5" fill="#ECEFF1" stroke="#90A4AE"/>${avTx(tx + 50, y + 2.5, "แสดงทั้งหมด", { a: "middle", s: 11, b: 1, c: "#37474F" })}</g>`; y += 26; }
  else if (n.next && n.next.length) { const on = n.kids.length; s += `<g data-avx="${esc(n.key)}" style="cursor:pointer"><rect x="${tx}" y="${y - 12}" width="84" height="22" rx="11" fill="${on ? "#00264D" : "#FFD403"}"/>${avTx(tx + 42, y + 3, on ? "▾ ยุบ" : "▸ ไปต่อ", { a: "middle", s: 11.5, b: 1, c: on ? "#fff" : "#00264D" })}</g>`; y += 27; }
  out.n += s + `</g>`;
  let yy = y0 + Math.max(y - y0 - 8, 2 * R + 16) + 8;
  if (n.kids && n.kids.length) { const c = n.main ? AV_MAIN : n.col || "#00264D", kx = cx + AV_VIN, HZ = []; let last = cy;
    for (const k of n.kids) { yy += avVNode(k, kx, yy, W, c, out); out.e += `<path d="M${cx},${k.cy} H${kx - R - 12}" stroke="${c}" stroke-width="2.4" fill="none"/>` + avArr(kx - R - 4, k.cy, c); last = k.cy; const z = avHp(k); if (z) HZ.push([k.cy, z]); }
    if (HZ.length) out.hp = (out.hp || "") + hpDraw(HZ.map((q) => [`M${cx},${cy + R + 4} V${q[0]} H${kx - R - 16}`, q[1], c]), HZ.map((q) => [kx - R - 3, q[0], q[1], c]));
    out.e += `<path d="M${cx},${cy + R + 4} V${last}" stroke="${c}" stroke-width="2.4" fill="none"/>`; }
  return yy - y0;
}
function avChartV(TR, W) {
  const { main, send } = TR, out = { e: "", n: "" }, cx = AV_VX + AV_VIN; let y = 6;
  for (const s of send) { const c = s.ec || AV_IN; y += avVNode(s, cx, y, W, c, out); out.e += `<path d="M${cx - AV_VR - 4},${s.cy} H${AV_VX}" stroke="${c}" stroke-width="2.4" fill="none"/><circle cx="${AV_VX}" cy="${s.cy}" r="3.5" fill="${AV_IN}"/>`; }
  const h = avVNode(main, cx, y + (send.length ? 4 : 0), W, AV_MAIN, out);
  if (send.length) out.e += `<path d="M${AV_VX},${send[0].cy} V${main.cy} H${cx - AV_VR - 13}" stroke="${AV_IN}" stroke-width="2.4" fill="none"/>` + avArr(cx - AV_VR - 5, main.cy, AV_IN);
  const H = Math.ceil(y + 4 + h + 8);
  return `<svg class="avsv" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${AV_FONT}"><rect width="${W}" height="${H}" fill="#fff"/>${pcSvgS(out.e + (out.hp || "") + out.n)}</svg>`;
}
window.addEventListener("resize", () => { clearTimeout(avVOn._t); avVOn._t = setTimeout(() => { const b = $("#avR"), d = avShow._v; if (!b || !d || !b.querySelector(".avkch1")) return; const v = avVOn(); if (v !== d[0] || (v && Math.abs(avVW(b) - d[1]) > 12)) avShow(); }, 260); });
function avVW(box) { return Math.round(Math.min(620, Math.max(300, box.clientWidth - 24))); }
/* ---------- เลย์เอาต์ใหม่ (เว็บที่เปิด per ; ผู้ใช้สั่ง 10 ธ.ค. 69 "จัดเลย์เอ้าใหม่ทั้งหมด ให้ดูคลีน ใช้งานง่าย") : หัวหน้าเดียว + แท็บเนื้อหา ทีละอย่าง ---------- */
const avNL = () => typeof perOn === "function" && perOn();
function avTab() { const pot = avPotOn() && avScopes().length, t = AKV.tab || ""; if (t === "pick") return t; if (pot && (t === "d" || t === "l" || t === "seq" || ((t === "lx" || t === "bk") && avNL()))) return t; return pot && AKV.pv === "tr" ? "tr" : "pot"; }
function avTop() {
  const box = $("#avTop"); if (!box) return;
  const L = AKC.L, pot = avPotOn(), A = avActs(AKV.ai), SC = pot ? avScopes() : [], sc0 = pot ? avScope() : null, EV = AKV.cps || new Set(), camps = L ? [...AKC.CT.values()] : [], tab = avTab();
  const P = pot && SC.length ? avPot() : null, nsel = pot ? (avSelN() || new Set()).size : AKV.sel.length;
  const accs = DB.accounts.map((a, i) => `<option value="${i}"${i === AKV.ai ? " selected" : ""}>${esc(`${a.name || ""} ${a.bank} ${a.acc}`)}</option>`).join("");
  const cm = new Map(); if (pot) for (const a of A) if (a.cp && (!sc0 || (a.t >= sc0.t0 && a.t <= sc0.t1))) { const v = cm.get(a.cp.no) || [a.cp, 0, 0]; v[1]++; v[2] += a.amt; cm.set(a.cp.no, v); }
  let k = "", KX = null;
  if (P) { const xs = Object.keys(AV_XK).filter((x) => P.EX[x] && P.EX[x].length).map((x) => [AV_XK[x], P.EX[x].reduce((t, i) => t + DB.tx[i][3], 0), P.EX[x].length]), ex = xs.reduce((t, x) => t + x[1], 0), exn = xs.reduce((t, x) => t + x[2], 0);
    const eq = P.contig ? `ยอดยกมา ${avB(P.B0)} + ผู้บริจาคที่เลือก ${avB(P.D)} (${fmt0(P.acts.length)})${P.od.length ? ` + ผู้บริจาคอื่นในช่วง ${avB(P.OD)} (${fmt0(P.od.length)})` : ""} + เงินเข้าอื่น ${avB(P.O)} (${fmt0(P.oth.length)}) − เงินออก ${avB(P.OUT)} (${fmt0(P.outs.length)}) = คงเหลือ ${avB(P.B1)}` : `ช่วงที่เลือกไม่ต่อเนื่อง จึงไม่แสดงยอดยกมา / คงเหลือ · เงินเข้า ${avB(P.D + P.OD + P.O)} · เงินออก ${avB(P.OUT)} (${fmt0(P.outs.length)})`;
    const ok = P.acts.filter((a) => a.ln && (a.ln[7] === "ok" || a.ln[7] === "acc")).length; KX = { xs, ex, exn, eq, ok };
    k = `<div class="avnk"><button type="button" class="avnk1 f${tab === "d" ? " on" : ""}" data-avtab="d" title="ผู้บริจาคโอนเข้า (ไลน์) · ✓ ${fmt0(ok)} · ⚠︎ ${fmt0(P.acts.length - ok)} — กด = ตาราง"><small>กรรมฉ้อโกง</small><b>${fmt0(P.acts.length)} ครั้ง</b><span>${M(P.D)}</span></button>
      <button type="button" class="avnk1 l${tab === "l" ? " on" : ""}" data-avtab="l" title="โอนออกเข้าบัญชีบุคคล / นิติบุคคล + ถอนเงินสด — กด = ตาราง"><small>กรรมฟอกเงิน${P.LO.length < P.LNN ? ` (จาก ฟ.1–${P.LNN})` : ""}</small><b>${fmt0(P.LO.length)} ครั้ง</b><span>${M(P.LOUT)}</span></button>
      <div class="avnk1 o"><small>เงินออกที่ไม่นับเป็นกรรม ${infoI(xs.length ? xs.map((x) => `${x[0]} ${avB(x[1])} (${fmt0(x[2])})`).join(" · ") : "ไม่มี")}</small><b>${M(ex)}</b><span>${fmt0(exn)} รายการ</span></div>
      <div class="avnk1 b"><small>เงินเข้าอื่น (แยกที่มาไม่ได้) ${infoI(eq + " · " + AV_LNOTE)}</small><b>${M(P.O)}</b><span>${fmt0(P.oth.length)} รายการ</span></div></div>`; }
  const tb = (key, t, n) => `<button type="button" class="avnt1${tab === key ? " on" : ""}" data-avtab="${key}">${t}${n != null ? ` <b>${fmt0(n)}</b>` : ""}</button>`;
  const evR = [...cm].sort((x, y) => evOrd(x[0]) - evOrd(y[0])).map(([no, v]) => `<button type="button" class="avner${EV.has(no) ? " on" : ""}" data-avev="${no}" title="${esc(v[0].title)}"><b>${no}</b><span>${esc(v[0].title)}</span><small>${fmt0(v[1])} ครั้ง · ${M(v[2])}</small></button>`).join("");
  /* เว็บ per : หัวหน้าเป็นขั้นจริง 1 เลือกเรื่อง → 2 ดูผล → 3 ออกรายงาน (ผู้ใช้สั่ง 21 ธ.ค. 69 "ทำข้อแบบเบาให้ลึกขึ้น") — ขั้น 1 = แท็บเลือกกรรม + ตัวเลือกบัญชี / ช่วง / เหตุการณ์ ; ขั้น 2 = แท็บผล ยอดกรรมอยู่บนแท็บ ; ไม่เปลี่ยนวิธีนับกรรม */
  let SX = "";
  if (P && KX && avNL() && typeof avBqH === "function") { const isP = tab === "pick"; if (!isP) AKV.rt = tab; const rt = AKV.rt || "bk", a0 = DB.accounts[AKV.ai] || {}, rp = window.rptOn && rptOn(), sub = { lx: "เรียงเส้นเงิน", pot: "ผังขมวดก้อน", tr: "ไล่จนสุดสาย" }[tab];
    const nm1_ = a0.name || `${a0.bank || ""} ${a0.acc || ""}`, ev1_ = EV.size ? `เหตุการณ์ ${fmt0(EV.size)} จาก ${fmt0(cm.size)}` : "", sm1 = [nm1_, `${fmt0(P.acts.length)} กรรม`, ev1_].filter(Boolean).join(" · "), sm1T = [nm1_, sc0 ? sc0.lab : "", ev1_].filter(Boolean).join(" · ");   /* แท็บ 3 ขั้นกว้างเท่ากัน ข้อความสั้น รายละเอียดเต็มอยู่ในคำชี้ (ผู้ใช้สั่ง 22 ธ.ค. 69 "ให้ดูสมดุลกัน ดูยาวเกินไป") */
    SX = `<div class="avst"><button type="button" class="avst1 s1${isP ? " on" : " done"}" data-avtab="pick" title="${esc(sm1T)} — กดเพื่อเปลี่ยนบัญชี / ช่วงเวลา / เหตุการณ์ หรือเลือกทีละรายการ"><i>${isP ? 1 : "✓"}</i><span><b>เลือกเรื่อง</b><small>${esc(sm1)}</small></span><em>${isP ? "" : "เปลี่ยน"}</em></button>
      <button type="button" class="avst1${isP ? "" : " on"}" data-avtab="${rt}" title="ผังเส้นเงิน · ตามเวลา · รายการกรรม"><i>2</i><span><b>ดูผล</b><small>${avDW("กรรมฉ้อโกง", "เงินเข้า")} ${fmt0(P.acts.length)}${avAllM() ? ` · ${AKC.L ? `ในไลน์ ${fmt0(avLnN(P.acts)[0])}` : `เงินออก ${fmt0(P.LO.length)}`}` : ` · กรรมฟอกเงิน ${fmt0(P.LO.length)}`}</small></span></button>
      ${rp ? `<button type="button" class="avst1 rp" data-rpt="s" title="ร่างรายงานจากเรื่อง / กรรมที่เลือกอยู่"><i>3</i><span><b>ออกรายงาน</b><small>สอบสวน · สืบสวน 2 ฉบับ</small></span></button>` : ""}
      <span class="avnr">${infoI(avNote())}<button class="ibx sm" data-avcp title="คัดลอกข้อความสรุป (ประกอบร่างฟ้อง)">${IC("copy", 15)}</button><button class="ibx sm" data-avx2 title="Excel ครบทุกรายการของช่วงนี้">${IC("xls", 15)}</button></span></div>`
      + (isP ? `<div class="avs1r">${DB.accounts.length > 1 ? `<label class="avfl"><span>บัญชี</span><select id="avAcc" class="avks" title="บัญชีที่วิเคราะห์">${accs}</select></label>` : ""}
          ${L ? `<label class="avfl"><span>นับกรรมจาก</span><span class="seg avkmd"><button class="chip${AKV.m === "ln" ? " on" : ""}" data-avmd="ln" title="กรรม = เงินเข้าที่ตรงกับสลิป / ข้อความแจ้งยอดในไลน์กลุ่มเท่านั้น">ผู้บริจาคตามไลน์</button><button class="chip${AKV.m === "all" ? " on" : ""}" data-avmd="all" title="กรรม = ทุกรายการเงินเข้าในบัญชี (รวมเงินที่แยกไม่ได้ว่ามาจากไหน)">ทุกรายการเงินเข้า</button></span></label>` : ""}
          ${SC.length > 1 ? `<label class="avfl"><span>ช่วงเวลา</span><select id="avSc" class="avks avnsc" title="ช่วงที่วิเคราะห์ (ตามการเปิดรับบริจาคในไลน์กลุ่ม)">${SC.map((x) => `<option value="${x.k}"${x === sc0 ? " selected" : ""}>${esc(x.lab)} (${esc(dTh(x.a))} – ${esc(dTh(x.b))})</option>`).join("")}</select></label>` : ""}
          ${cm.size ? `<label class="avfl"><span>เหตุการณ์</span><button type="button" class="chip avnb${EV.size ? " on" : ""}" data-avevo="1">${EV.size ? `${fmt0(EV.size)} จาก ${fmt0(cm.size)}` : `ทั้งหมด ${fmt0(cm.size)}`} ${AKV.evo ? "▴" : "▾"}</button></label>` : ""}
          ${nsel ? `<span class="avsel">เลือก ${fmt0(nsel)} กรรม</span><button class="ibx sm" data-avsc title="ล้างที่เลือก">${IC("reset", 14)}</button>` : ""}
          <button type="button" class="avnx" data-avtab="${rt}">ดูผล ›</button>${avAllM() ? avLnBar(P) : ""}</div>${AKV.evo && cm.size ? `<div class="avne">${evR}</div>` : ""}`
        : `<div class="avntabs avs2"><button type="button" class="avnt1${["bk", "lx", "pot", "tr"].includes(tab) ? " on" : ""}" data-avtab="bk">ผังเส้นเงิน</button>${sub ? `<button type="button" class="chip sm" data-avtab="bk" title="กลับชาร์ตรวม">${sub} ✕</button>` : ""}${tb("seq", "ตามเวลา")}
          <button type="button" class="avnt1 kf${tab === "d" ? " on" : ""}" data-avtab="d" title="ผู้บริจาคโอนเข้า (ไลน์) · ✓ ${fmt0(KX.ok)} · ⚠︎ ${fmt0(P.acts.length - KX.ok)} — กด = ตาราง">${avDW("กรรมฉ้อโกง", "เงินเข้า")} <b>${fmt0(P.acts.length)} ครั้ง</b><em>${M(P.D)}</em></button>
          <button type="button" class="avnt1 kl${tab === "l" ? " on" : ""}" data-avtab="l" title="โอนออกเข้าบัญชีบุคคล / นิติบุคคล + ถอนเงินสด — กด = ตาราง">${avDW("กรรมฟอกเงิน", "เงินออก")}${P.LO.length < P.LNN ? ` (จาก ฟ.1–${P.LNN})` : ""} <b>${fmt0(P.LO.length)} ครั้ง</b><em>${M(P.LOUT)}</em></button>
          <span class="avnx2"><span>${avDW("เงินออกที่ไม่นับเป็นกรรม", "ค่าธรรมเนียม / รายการอื่น")} <b>${M(KX.ex)}</b> · ${fmt0(KX.exn)} รายการ ${infoI(KX.xs.length ? KX.xs.map((x) => `${x[0]} ${avB(x[1])} (${fmt0(x[2])})`).join(" · ") : "ไม่มี")}</span><span>เงินเข้าอื่น <b>${M(P.O)}</b> · ${fmt0(P.oth.length)} รายการ ${infoI(KX.eq + " · " + AV_LNOTE)}</span></span></div>`); }
  box.classList.toggle("avsx", !!SX); box.classList.toggle("r2", !!SX && tab !== "pick");
  if (SX) { box.innerHTML = SX; if (window.rpHead) rpHead(); } else
  box.innerHTML = `<div class="avnh"><span class="avnti">${IC("tline", 18)}<b>ไล่เงินเรียงกรรม</b>${infoI(avNote())}</span>
      ${DB.accounts.length > 1 ? `<select id="avAcc" class="avks" title="บัญชีที่วิเคราะห์">${accs}</select>` : ""}
      ${L ? `<span class="seg avkmd"><button class="chip${AKV.m === "ln" ? " on" : ""}" data-avmd="ln" title="กรรม = เงินเข้าที่ตรงกับสลิป / ข้อความแจ้งยอดในไลน์กลุ่มเท่านั้น">ผู้บริจาคตามไลน์</button><button class="chip${AKV.m === "all" ? " on" : ""}" data-avmd="all" title="กรรม = ทุกรายการเงินเข้าในบัญชี (รวมเงินที่แยกไม่ได้ว่ามาจากไหน)">ทุกรายการเงินเข้า</button></span>` : ""}
      ${P ? `<span class="avnr"><button class="ibx sm" data-avcp title="คัดลอกข้อความสรุป (ประกอบร่างฟ้อง)">${IC("copy", 15)}</button><button class="ibx sm" data-avx2 title="Excel ครบทุกรายการของช่วงนี้">${IC("xls", 15)}</button></span>` : ""}</div>
    ${k}
    ${pot && cm.size ? `<div class="avnf"><button type="button" class="chip avnb${EV.size ? " on" : ""}" data-avevo="1">เหตุการณ์ ${EV.size ? `${fmt0(EV.size)} จาก ${fmt0(cm.size)}` : `ทั้งหมด ${fmt0(cm.size)}`} ${AKV.evo ? "▴" : "▾"}</button>
        ${SC.length > 1 ? `<select id="avSc" class="avks avnsc" title="ช่วงที่วิเคราะห์ (ตามการเปิดรับบริจาคในไลน์กลุ่ม)">${SC.map((x) => `<option value="${x.k}"${x === sc0 ? " selected" : ""}>${esc(x.lab)} (${esc(dTh(x.a))} – ${esc(dTh(x.b))})</option>`).join("")}</select>` : ""}
        ${nsel ? `<span class="avsel">เลือก ${fmt0(nsel)} กรรม</span><button class="ibx sm" data-avsc title="ล้างที่เลือก">${IC("reset", 14)}</button>` : ""}</div>${AKV.evo ? `<div class="avne">${evR}</div>` : ""}`
      : !pot && camps.length ? `<div class="avnf"><select id="avCp" class="avks avnsc" title="ครั้งที่เปิดรับบริจาคตามไลน์กลุ่ม"><option value="0">ทุกครั้งเปิดรับ (ไลน์กลุ่ม)</option>${camps.map((c) => `<option value="${c.no}"${AKV.cp === c.no ? " selected" : ""}>ครั้งที่ ${c.no} · ${esc(c.title)}</option>`).join("")}</select>${nsel ? `<span class="avsel">เลือก ${fmt0(nsel)} กรรม</span>` : ""}</div>` : ""}
    <div class="avntabs">${P ? tb("pick", "เลือกกรรม", nsel || null) : ""}${P ? (typeof avBqH === "function" ? `<button type="button" class="avnt1${["bk", "lx", "pot", "tr"].includes(tab) ? " on" : ""}" data-avtab="bk">ผังเส้นเงิน</button>${{ lx: 1, pot: 1, tr: 1 }[tab] ? `<button type="button" class="chip sm" data-avtab="bk" title="กลับชาร์ตรวม">${{ lx: "เรียงเส้นเงิน", pot: "ผังขมวดก้อน", tr: "ไล่จนสุดสาย" }[tab]} ✕</button>` : ""}` : tb("lx", "เรียงเส้นเงิน") + tb("pot", "ผังขมวดก้อน") + tb("tr", "ไล่จนสุดสาย")) + tb("seq", "ตามเวลา") + tb("d", "กรรมฉ้อโกง", P.acts.length) + tb("l", "กรรมฟอกเงิน", P.LO.length) : tb("pot", "ผัง")}${P ? "" : tb("pick", "เลือกรายกรรม", nsel || null)}${typeof perOn === "function" && perOn() && window.rptOn && rptOn() ? `<button type="button" class="avnrp" data-rpt="s" title="ร่างรายงานจากเรื่อง / กรรมที่เลือกอยู่">ออกรายงาน ›</button>` : ""}</div>`;
  const tw = box.querySelector(".avntabs"), to = tw && tw.querySelector(".avnt1.on"); if (to && tw.scrollWidth > tw.clientWidth + 4) tw.scrollLeft = Math.max(0, to.offsetLeft - tw.offsetLeft - 40);   // จอแคบ : แท็บที่เลือกอยู่ในจอเสมอ
}
/* แถบเครื่องมือผังแบบย่อ + เต็มจอ / ซูม / พอดีจอ ทุกแท็บที่มีผัง (chartprint.js czTools ; ผู้ใช้สั่ง 12 ธ.ค. 69) ; สถานะซูมแยกรายแท็บ */
const AVZ = {};
const avZS = () => { const t = avTab(); return AVZ[t] || (AVZ[t] = {}); };
const avChName = () => (avNL() && avTab() === "lx" ? "ผังเรียงเส้นเงินรายกรรม" : avNL() && avTab() === "pick" ? "ผังเลือกกรรม" : avNL() && avTab() === "seq" ? "เส้นเงินตามเวลา" : avPotOn() && AKV.pv === "tr" ? "ผังไล่เรียงกรรมจนสุดสาย" : avPotOn() ? "ผังขมวดก้อนฟอกเงิน" : "ผังไล่เงินเรียงกรรม");
function avTools(noEx) {
  if (typeof czTools !== "function") return `<button class="chip pngbtn" data-avpng="1">PNG</button>`;
  const box = $("#avR"), nar = window.innerWidth < 760 || AKV.cv, mo = (noEx ? "" : `<button type="button" data-avexa>คลี่ทุกบัญชีที่มี statement</button><button type="button" data-avexc>ยุบทั้งหมด</button>${nar ? `<button type="button" data-avcv>ผัง${avVOn() ? "แนวนอน" : "แนวตั้ง"}</button>` : ""}`);
  return (noEx || !avNL() ? "" : `<button type="button" class="chip sm czg" data-avlna title="${avLnAll() ? "หุบรายการบนเส้นทั้งผัง เหลือจำนวนครั้ง + ยอดรวม" : "ขยายรายการบนเส้นทั้งผัง เห็นทุกครั้ง"}">${avLnAll() ? "▾ หุบรายการ" : "▸ ขยายรายการ"}</button>`) + czTools(avZS(), { fs: !!(box && box.classList.contains("bqfs")), png: 'data-avpng="1"', more: mo + (mo ? "<i></i>" : "") });
}
function avZMount() { const box = $("#avR"), h = box && box.querySelector(".avkch1"); if (!h || typeof czMount !== "function") return; const S = avZS(); if (!S.z && h.classList.contains("avkv")) S.z = "w"; czMount(h, S, () => $("#avR .czt")); }
/* ปุ่ม กลับมุมมองเริ่มต้น (chartprint.js) : คืนค่าตั้งของผังในแท็บที่เปิดอยู่ ; คงแท็บ บัญชี ช่วง เหตุการณ์ และกรรมที่เลือก */
document.addEventListener("czreset", (e) => {
  const el = e.detail && e.detail.el; if (!el || !el.closest("#avR,#avL")) return;
  if (window.hlp) hlp.clear(); if (window.lp && lp.is()) { const p = window.acPan && acPan.st.r, hs = lp.st.hs, q = lp.clear(); lp.st.hs = lp.st.sc = 0; if (p) acPan.close(); if (q && q.from) { AKV.tab = q.tab; AKV.sqm = q.sqm; } if (hs && window.vSubEnd) vSubEnd(); }   /* เลิกดูเฉพาะเส้นทางเงินก้อนเดียว */
  const t = avTab(); if (typeof bqRs === "function") bqRs(t); Object.assign(AKV, { cv: "", fall: 0, lnall: 0 }); avZS().z = 0;
  if (t === "pick") { Object.assign(AKV, { pkv: "", g: "", big: 0, ln: 0, cp: 0, q: "", lim: 150 }); avList._st = 0; avShow._ps = null; if (window.avLaneRs) avLaneRs(); }
  if (t === "lx" || t === "pot" || t === "tr") { Object.assign(AKV, { ex: new Set(), all: new Set(), lnx: new Set(), lxm: "", so: "", tlAll: 0, v: "both" }); delete PREF.avLn; }
  if (typeof savePref === "function") savePref(); if (t === "pick") avList(); avShow();
});
function avSeqAll() {                                                    // แท็บ ตามเวลา : ผังครบทุกแถวให้หน้าต่างพิมพ์ (หน้าจอแบ่งหน้าละ SQ_PER)
  if (!(avNL() && avTab() === "seq") || typeof SQ_PER === "undefined") return null; const bq = typeof bqSeqH === "function" && bqData().acts.length; if (bq && (bqSqa() || (window.lp && lp.set()))) return null;
  const rows = bq ? null : sqRows(avSeqIdx()), n = bq ? bqSeqH.n || 0 : rows.length; if (n <= SQ_PER) return null;
  return { n, svg: () => { if (!bq) return sqSvg(rows, sqLanes(rows, 1180, (p) => (p.ai === AKV.ai ? 0 : -1)), { tag: avTagOf() }); const a = AKV.sqp, b = PREF.bqSqa; PREF.bqSqa = 1; try { return bqSeqH(1180); } finally { PREF.bqSqa = b; AKV.sqp = a; } } };
}
function avZClick(e) {                                                   // ซูม / เต็มจอ / พิมพ์ใหญ่ ของแท็บที่ไม่ใช่ถังเงิน ; คืน true เมื่อจัดการแล้ว
  const z = e.target.closest("[data-cz],[data-cpr],[data-czfs]"), h = z && !$("#avR .bqfl") && $("#avR .avkch1"); if (!h) return false;
  if (z.dataset.cz != null) { if (typeof czSet === "function") czSet(h, avZS(), z.dataset.cz); }
  else if (z.dataset.cpr != null) { const sv = h.querySelector("svg"); if (sv && typeof cpOpen === "function") { const sq = avTab() === "seq" && typeof perOn === "function" && perOn() && typeof bqSeqH === "function" && bqData().acts.length; cpOpen({ svg: () => (sq ? bqSeqH(1180) : sv.cloneNode(true)), long: !!sq, file: (x) => fName([avChName(), avName(), avPotOn() ? avScope().lab : ""], x), all: avSeqAll() }); }   /* ผังตามเวลา : วาดแบบแคบสำหรับพิมพ์ กว้างพอดี 1 แผ่น */ }
  else if (typeof bqFs === "function") bqFs();
  return true;
}
/* คำอธิบายวิธีไล่เป็นภาพ แบบเดียวกับการ์ดถังเงิน (ผู้ใช้สั่ง 12 ธ.ค. 69 "ให้มีคำอธิบายการไล่ แบบในหน้าถังเงิน" + "อธิบายเป็นภาพ เหมือนถังเงินที") : ภาพย่อ + ข้อความสั้น ; วิธีไล่ของแท็บใดเปลี่ยน ต้องแก้ภาพ / ข้อความของแท็บนั้นด้วย */
const avPx = (() => {
  const NV = "#00264D", GY = "#90A4AE", BL = "#4FA3E0", YL = "#FFE082";
  const tx = (x, y, t, c, z) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z || 9.5}" font-weight="700" fill="${c || NV}">${t}</text>`;
  const bar = (x, y, w, h, c, t, tc) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>${t ? tx(x + w / 2, y + h / 2 + 3.4, t, tc || "#fff") : ""}`;
  const ar = (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (d) => `${(x2 - 6 * Math.cos(a + d)).toFixed(1)} ${(y2 - 6 * Math.sin(a + d)).toFixed(1)}`; return `<path d="M${x1} ${y1}L${x2} ${y2}M${q(0.5)}L${x2} ${y2}L${q(-0.5)}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`; };
  const man = (x, y, c, r) => { r = r || 11; return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y - r * 0.26}" r="${r * 0.3}" fill="${c}"/><path d="M${x - r * 0.55} ${y + r * 0.6}a${r * 0.55} ${r * 0.5} 0 0 1 ${r * 1.1} 0z" fill="${c}"/>`; };
  const org = (x, y, c) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M${x - 5} ${y + 5}V${y - 5}H${x + 5}V${y + 5}z" fill="${c}"/><path d="M${x - 2.5} ${y - 2}h1.6M${x + 1} ${y - 2}h1.6M${x - 2.5} ${y + 1.5}h1.6M${x + 1} ${y + 1.5}h1.6" stroke="#fff" stroke-width="1.5"/>`;
  const tank = (x, y, w, h, L) => { let b = y + h - 4, r = `<path d="M${x} ${y}L${x + 3} ${y + h}H${x + w - 3}L${x + w} ${y}" fill="#fff" stroke="${NV}" stroke-width="2" stroke-linejoin="round"/>`; for (const [c, hh, d] of L) { b -= hh; r += `<rect x="${x + 5}" y="${b}" width="${w - 10}" height="${hh - 1.2}" rx="1.6" fill="${d ? "none" : c}"${d ? ` stroke="${c}" stroke-dasharray="3 2"` : ""}/>`; } return r; };
  const clk = (x, y, c) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#fff" stroke="${c}" stroke-width="1.8"/><path d="M${x} ${y - 3.4}V${y}L${x + 2.8} ${y + 1.6}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`;
  const svg = (w, b) => `<svg class="avpic" width="${w}" height="54" viewBox="0 0 ${w} 54" aria-hidden="true">${b}</svg>`;
  const I = () => AV_IN, O = () => AV_MAIN;
  return {
    // ---- เรียงเส้นเงิน
    mdSplit: () => svg(104, bar(2, 8, 30, 20, I(), "ฉ.1") + bar(2, 29, 30, 18, YL, "ฉ.2", NV) + ar(37, 28, 53, 28, O()) + `<rect x="60" y="6" width="40" height="36" rx="5" fill="none" stroke="${O()}" stroke-width="2.2"/>` + bar(63, 9, 34, 18, I(), "ฉ.1") + bar(63, 28, 34, 11, YL, "ฉ.2", NV) + tx(80, 52, "ออก 1 รายการ", O(), 7.6)),
    mdWhole: () => svg(104, bar(2, 8, 30, 20, I(), "ฉ.1") + bar(2, 29, 30, 18, YL, "ฉ.2", NV) + ar(37, 28, 53, 28, O()) + `<rect x="60" y="6" width="40" height="36" rx="5" fill="none" stroke="${O()}" stroke-width="2.2"/>` + bar(63, 9, 34, 30, I(), "") + `<path d="M61 28H99" stroke="#fff" stroke-width="1.4" stroke-dasharray="3 2"/>` + tx(80, 21, "ฉ.1", "#fff") + tx(80, 36.5, "เกินยอด", "#fff", 7) + tx(80, 52, "ออก 1 รายการ", O(), 7.6)),
    one: () => svg(78, man(14, 27, I()) + ar(28, 27, 45, 27, I()) + bar(50, 16, 26, 22, I(), "ฉ.1")),
    queue: () => svg(84, bar(2, 20, 22, 20, I(), "1") + bar(27, 20, 22, 20, I(), "2") + bar(52, 20, 22, 20, YL, "3", NV) + clk(13, 9, NV) + ar(23, 9, 74, 9, GY)),
    head: () => svg(84, bar(27, 18, 22, 20, I(), "2") + bar(52, 18, 22, 20, YL, "3", NV) + `<rect x="2" y="18" width="22" height="20" rx="3" fill="#fff" stroke="${I()}" stroke-dasharray="3 2"/>` + bar(2, 30, 22, 8, I(), "") + tx(13, 28, "1", I()) + ar(13, 40, 13, 52, O()) + tx(46, 50, "หน้าคิวก่อน", O(), 8)),
    stop: () => svg(84, `<path d="M3 40H80" stroke="${GY}" stroke-width="2"/>` + `<path d="M50 8V44" stroke="${O()}" stroke-width="2.2"/><path d="M50 8H70L65 14L70 20H50z" fill="${O()}"/>` + bar(8, 22, 14, 14, I(), "") + bar(26, 22, 14, 14, I(), "") + `<rect x="58" y="25" width="14" height="11" rx="2" fill="none" stroke="${GY}" stroke-dasharray="3 2"/>`),
    next: () => svg(96, man(14, 27, O()) + ar(28, 27, 41, 27, O()) + man(54, 27, "#1565C0") + `<circle cx="63" cy="36" r="5.5" fill="#2E7D32"/><path d="M60.4 36l1.9 2 3.2-3.8" fill="none" stroke="#fff" stroke-width="1.6"/>` + ar(70, 27, 91, 27, "#1565C0")),
    // ---- ผังขมวดก้อน
    tankIn: () => svg(78, tank(26, 12, 42, 40, [[NV, 10], [BL, 9], [I(), 12]]) + ar(8, 10, 24, 17, I()) + ar(6, 27, 22, 27, BL) + ar(8, 45, 22, 41, NV)),
    tankOut: () => svg(92, tank(2, 12, 34, 38, [["#78909C", 28]]) + ar(40, 20, 54, 11, O()) + ar(40, 30, 54, 29, O()) + ar(40, 40, 54, 45, O()) + `<rect x="58" y="2" width="31" height="17" rx="3" fill="${O()}"/><rect x="58" y="23" width="22" height="13" rx="3" fill="${O()}" opacity=".78"/><rect x="58" y="40" width="13" height="10" rx="3" fill="${O()}" opacity=".58"/>`),
    fRcv: () => svg(86, man(20, 20, O()) + org(62, 20, O()) + bar(8, 37, 24, 14, O(), "ฟ.1") + bar(50, 37, 24, 14, O(), "ฟ.2")),
    fNo: () => svg(86, `<g opacity=".95"><rect x="5" y="12" width="32" height="19" rx="3" fill="#ECEFF1" stroke="${GY}" stroke-width="1.8"/><circle cx="21" cy="21.5" r="4.6" fill="none" stroke="${GY}" stroke-width="1.8"/><path d="M62 31.5c-9-6-12-9.5-12-13.6a6 6 0 0 1 12-2.2 6 6 0 0 1 12 2.2c0 4.1-3 7.6-12 13.6z" fill="#ECEFF1" stroke="${GY}" stroke-width="1.8"/></g>` + tx(43, 49, "ไม่นับ", "#607D8B", 10.5)),
    // ---- ไล่จนสุดสาย
    trIn: () => svg(80, tank(34, 14, 42, 38, [[NV, 12], [I(), 12]]) + man(11, 13, I(), 9) + `<path d="M23 7H55" fill="none" stroke="${I()}" stroke-width="2.2" stroke-linecap="round"/>` + ar(55, 7, 55, 22, I())),
    trOld: () => svg(84, tank(4, 8, 40, 42, [[NV, 12, 1], [I(), 13]]) + bar(58, 33, 22, 13, NV, "เดิม") + ar(44, 40, 55, 40, NV)),
    trOwn: () => svg(84, tank(4, 8, 40, 42, [[I(), 13, 1]]) + bar(58, 33, 22, 13, I(), "ฉ.1") + ar(44, 40, 55, 40, O())),
    trEnd: () => svg(104, man(12, 27, O()) + ar(25, 27, 36, 27, O()) + man(49, 27, O()) + ar(62, 27, 73, 27, O()) + man(86, 27, O()) + `<path d="M101 14V40" stroke="${NV}" stroke-width="3" stroke-linecap="round"/>`),
    // ---- ตามเวลา
    sqOne: () => svg(80, `<path d="M14 6V50M64 6V50" stroke="${GY}" stroke-width="2"/>` + ar(16, 30, 61, 30, NV) + tx(39, 24, "1 รายการ", NV, 8.4)),
    sqDown: () => svg(88, `<path d="M28 4V50M76 4V50" stroke="${GY}" stroke-width="1.8"/>` + ar(30, 11, 73, 11, NV) + ar(74, 25, 31, 25, NV) + ar(30, 39, 73, 39, NV) + clk(9, 10, "#607D8B") + ar(9, 21, 9, 48, "#607D8B")),
    sqIn: () => svg(84, man(12, 27, I()) + ar(26, 27, 60, 27, I()) + `<path d="M64 6V50" stroke="${NV}" stroke-width="2.4"/>` + tx(43, 20, "ฉ.1", I(), 10)),
    sqOut: () => svg(84, `<path d="M8 6V50" stroke="${NV}" stroke-width="2.4"/>` + ar(12, 27, 54, 27, O()) + man(70, 27, O()) + tx(33, 20, "ฟ.1", O(), 10)),
  };
})();
const AV_HOW = {                                                          // [ภาพ, หัวข้อ, รายละเอียดสั้น]
  lx: [["one", "โอน 1 ครั้ง = 1 กรรม", "ผู้บริจาคตามไลน์"], ["queue", "เข้าคิวตามเวลา", "โอนก่อน อยู่หน้าคิว"], ["head", "เงินออก นับหน้าคิวก่อน", "ครบยอด จึงถึงกรรมถัดไป"], ["stop", "สิ้นช่วงเหตุการณ์ = หยุด", "ที่เหลือยังอยู่ในบัญชี"], ["next", "มี statement = ไล่ต่อ", "กด ▸ ไปต่อ ในผัง"]],
  pot: [["tankIn", "เงินเข้ารวมเป็นก้อนเดียว", "ยอดยกมา + เงินเข้าอื่น + ผู้บริจาค"], ["tankOut", "โอนออกจริงทุกรายการ", "ยอดเต็ม จัดกล่องตามผู้รับ"], ["fRcv", "โอนเข้าคน / บริษัท · ถอนสด = ฟ.", "1 รายการ = 1 กรรมฟอกเงิน"], ["fNo", "รายการที่ไม่นับเป็นกรรม", "ค่าธรรมเนียม · บริจาคจริง · ไม่ระบุคู่โอน"]],
  tr: [["trIn", "เงินของกรรมเข้าบัญชี", "ซ้อนบนเงินที่มีอยู่เดิม"], ["trOld", "เงินที่อยู่ก่อน ออกก่อน", "เงินเดิม + เงินอื่นที่เข้ามาก่อน"], ["trOwn", "แล้วจึงถึงเงินของกรรม", "นับเฉพาะส่วนของกรรม"], ["trEnd", "ตามต่อทุกทอดจนสุดสาย", "ไม่ตัดที่สิ้นช่วงเหตุการณ์"]],
  seq: [["sqOne", "1 แถว = 1 รายการจริง", "ซ้าย → ขวา : ผู้บริจาค → ทอด 1 → 2 → 3"], ["sqDown", "บนลงล่าง = ตามเวลา", "สีตามบัญชี ชุดเดียวกับผัง"], ["sqIn", "ฉ. = ผู้บริจาคโอนเข้า", "กรรมฉ้อโกง"], ["sqOut", "ฟ. = โอนเข้าคน / บริษัท · ถอนสด", "กรรมฟอกเงิน"]],
};
const avHow = (k) => { const L = AV_HOW[k]; return L ? `<div class="bqhow avhow"><div class="avsteps n${L.length}">${L.map(([p, t, d]) => `<div class="avstp">${avPx[p]()}<span class="avstt"><b>${t}</b><small>${d}</small></span></div>`).join("")}</div>${k === "seq" ? "" : `<p class="avhn">ไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน</p>`}</div>` : ""; };
/* การ์ดเลือกวิธีนับของหน้าเรียงเส้นเงิน (แทนปุ่มคู่เดิม) : ภาพ + ตัวเลขจริงของทั้ง 2 วิธี ; ตัวเลขเก็บตามกรรมที่แสดง */
function avLxBoth(list) {
  const key = AKV.ai + "|" + list.join(","); if (AKC.LXN && AKC.LXN.key === key) return AKC.LXN.v;
  const m0 = AKV.lxm, c0 = AKC.LX, v = {};
  try { for (const m of ["", "w"]) { AKV.lxm = m; v[m] = avLxSum(list.map((n) => AKC.acts[n - 1]).filter(Boolean)); } } finally { AKV.lxm = m0; AKC.LX = c0; }
  AKC.LXN = { key, v }; return v;
}
function avLxCards(sel, D) {
  const N = avLxBoth(sel.map((a) => a.n)), wm = AKV.lxm === "w" ? "w" : "";
  const one = (m, pic, t, d) => { const S = N[m]; return `<button type="button" class="bqopt avmd${wm === m ? " on" : ""}" data-avlxm="${m}">${avPx[pic]()}<span class="bqot"><b>${t}</b>${m === "" ? `<i class="bqbd">ค่าเริ่มต้น</i>` : ""}<small>${d}</small><small>เข้า <b>${M(D)}</b> → ออก <b>${M(S.full)}</b> · ${fmt0(S.n)} ครั้ง · มีเงินออก ${fmt0(S.na)}/${fmt0(sel.length)} กรรม${S.ov > 0.005 ? ` · เกินยอด <b>${M(S.ov)}</b>` : ""}${S.rem > 0.005 ? ` · ยังอยู่ในบัญชี <b>${M(S.rem)}</b>` : ""}</small></span></button>`; };
  return `<div class="bqopts avmds">${one("", "mdSplit", "แบ่งตามยอดกรรม", "ออก 1 รายการ คาบ 2 กรรม = แบ่งยอดให้ทั้ง 2 กรรม")}${one("w", "mdWhole", "นับทั้งรายการ", "ทั้งรายการเป็นของกรรมหน้าคิว เกินยอดได้")}</div>`;
}
function avShow() {
  if (typeof pcOn === "function" && avNL()) { const c_ = AKV.ai >= 0 && DB.accounts[AKV.ai] ? accCol(AKV.ai) : ""; AV_MAIN = c_ ? pcDeep(c_) : "#B77F7F"; }   // สีประจำตัวของบัญชีที่วิเคราะห์
  const box = $("#avR"); if (!box) return;
  const NL = avNL(); let tab = "";
  if (NL) { tab = avTab(); avTop(); const lb = $("#avL"); const FR = typeof bqFrm === "function" && window.avPick && avPotOn() && avScopes().length; if (lb && box.contains(lb)) { const z = lb.querySelector(".lnw,.avpw"); avShow._ps = z ? [z.scrollLeft, z.scrollTop] : null; box.parentNode.insertBefore(lb, box); } if (lb) lb.hidden = tab !== "pick"; box.hidden = tab === "pick" && !FR; avSelSave();
    if (tab === "pick") { if (!FR) { if (window.avLaneFit) avLaneFit(); return; } box.innerHTML = bqPickH(); $("#avLh").appendChild(lb); avList(); const z = lb.querySelector(".lnw,.avpw"); if (z && avShow._ps) { z.scrollLeft = avShow._ps[0]; z.scrollTop = avShow._ps[1]; } return; } }
  const sl = (k) => { const w = box.querySelector(k); return w ? [w.scrollLeft, w.scrollTop] : null; }, s1 = sl(".avkch1"), s2 = sl(".avktl1");
  const pot = avPotOn() && avScopes().length, trm = pot && AKV.pv === "tr" && typeof perOn === "function" && perOn(), PT = pot ? avPotTree() : null;
  if (!(NL && pot && tab !== "d" && tab !== "l")) box.classList.remove("bqfs");   // เต็มจอใช้ได้ทุกแท็บที่มีผัง (ถังเงิน / เรียงเส้นเงิน / ผังขมวดก้อน / ไล่จนสุดสาย / ตามเวลา)
  if (NL && pot && tab === "seq") { const a_ = $("#bqSd"), k_ = (AKV.sqm || "a") + "|" + (AKV.sqp || 0) + "|" + (AKV.sqv || "") + "|" + (AKV.sqd || ""); if (typeof BQS === "object") BQS._st = a_ ? a_.scrollTop : 0; box.innerHTML = (typeof bqSeqH === "function" ? bqSeqH : avSeqH)(box.clientWidth - 30); { const a = $("#bqSd"); if (a && typeof BQS === "object" && BQS._st) a.scrollTop = BQS._st; } const z_ = avZS(), w_ = box.querySelector(".avkch1"), v_ = w_ && w_.querySelector("svg"); if (!z_.z && v_) { const q_ = (w_.clientWidth - 6) / (+v_.getAttribute("width") || 1); z_.z = q_ < 1 && q_ > 0.78 ? "w" : 1; } avZMount(); if (w_ && s1 && avShow._sk === k_) { w_.scrollLeft = s1[0]; w_.scrollTop = s1[1]; } avShow._sk = k_; return; }
  if (NL && pot && tab === "bk" && typeof avBqH === "function") { const w0 = box.querySelector(".bqfl"), s0 = w0 ? [w0.scrollLeft, w0.scrollTop] : null; box.innerHTML = avBqH(box); avBqMount(); const w1 = box.querySelector(".bqfl"); if (w1 && s0) { w1.scrollLeft = s0[0]; w1.scrollTop = s0[1]; } return; }
  if (NL && pot && tab === "lx") { box.innerHTML = avLxH(box); avLxMount(); avZMount(); const w1 = box.querySelector(".avkch1"); if (w1 && s1) { w1.scrollLeft = s1[0]; w1.scrollTop = s1[1]; } return; }
  if (NL && pot && (tab === "d" || tab === "l")) { if (AKV.tv === "x" && typeof xtMount === "function") return avFlatMount(box, tab); box.innerHTML = avTbl(tab); return; }
  const TR = trm ? avTree(avTrList()) : PT || avTree(); let h = NL && pot ? (TR.sel.length === 1 ? `<div class="card avkhd avn1">${avOneH(TR.sel[0])}</div>` : "") : pot ? avPotHead(PT) : avHead(TR);
  const VV = avVOn(), VWd = avVW(box), VB = window.innerWidth < 760 || AKV.cv ? `<button class="chip avcv" data-avcv title="สลับผัง แนวตั้ง (พอดีจอ) / แนวนอน (เลื่อนซ้าย-ขวา)">${VV ? "แนวนอน" : "แนวตั้ง"}</button>` : ""; avShow._v = [VV, VWd];
  if (pot || TR.sel.length) {
    const NOTL = typeof perOn === "function" && perOn();             // เว็บที่เปิด per : ไม่มี Timeline (ผู้ใช้สั่ง 10 ธ.ค. 69 เฉพาะคดีกัน)
    const ttl = trm ? "ไล่เรียงกรรม — เงินของกรรมที่เลือก ทีละทอดจนสุดสาย" : pot ? "ขมวดก้อนฟอกเงิน — เงินเข้า → บัญชี → ผู้รับที่นับเป็นกรรมฟอกเงิน (เรียงตามยอด)" : "ไล่บัญชีแถวถัดไป";
    const dif = " · ทำไมยอดไม่เท่ากัน : ผังขมวดก้อน = นับรายการโอนออกจริงทุกรายการที่เข้าบัญชีบุคคล / นิติบุคคล และถอนเงินสด ในช่วงของเหตุการณ์ ยอดเต็มตาม statement ไม่ได้ไล่ตัวเงิน (ใช้นับกรรมฟอกเงิน) · ไล่จนสุดสาย = ตามเฉพาะเงินของผู้บริจาคตามลำดับเวลา เงินเดิมและเงินเข้าอื่นในบัญชีถูกใช้ออกก่อน ตัดยอดรายการเป็นส่วน และตามต่อจนเงินหมดแม้เลยช่วงเหตุการณ์ · เรียงเส้นเงิน = เรียงรายการโอนออกถัดไปของแต่ละกรรมตามลำดับเวลา ยอดเต็มตาม statement ไม่นับเงินเดิม เฉพาะในช่วงของเหตุการณ์";
    const sub = trm ? `${fmt0(TR.sel.length)} กรรม · เข้าก่อนออกก่อนแบบก้อนเงิน (เงินเดิม / เงินเข้าอื่นในบัญชีนับเป็นเงินอื่น ไม่ไล่ต่อ) · ▸ ไปต่อ / ปุ่มคลี่ทุกทอด = จนสุดสาย · ไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน` : pot ? "เรียงกล่องผู้รับได้ ตามยอดเงิน / ตามวันที่โอนครั้งแรก (อันดับ = อันดับตามยอดเสมอ) · ข้อสันนิษฐานตามลำดับเวลา ไม่ใช่การระบุตัวเงิน · ▸ ไปต่อ = เงินออกทั้งหมดของบัญชีนั้นในช่วงเดียวกัน" : "▸ ไปต่อ = ทอดถัดไปของบัญชีที่มี statement";
    if (NL) h += `<div class="card avkbox avfsc"><div class="avkst avnst"><span class="muted">${trm ? `${fmt0(TR.sel.length)} กรรม · ตามเฉพาะเงินผู้บริจาค (เงินเดิมในบัญชีออกก่อน) — ภาพประกอบ` : pot ? "รายการโอนออกจริงทุกรายการในช่วง — ใช้นับกรรมฟอกเงิน" : "ไล่บัญชีแถวถัดไป"}</span>${infoI(ttl + " · " + sub + " · กดป้ายสีของกล่อง = รายการทั้งหมด" + (pot ? dif : ""))}<span class="avnsr">${pot && !trm ? `<button type="button" class="chip sm czg" data-avso="${AKV.so === "d" ? "a" : "d"}" title="เรียงกล่องผู้รับ${AKV.so === "d" ? "ตามวันที่โอนครั้งแรก" : "ตามยอดเงิน"} — กด = สลับ">⇅ ${AKV.so === "d" ? "วันที่" : "ยอดเงิน"}</button>` : ""}${avTools()}</span></div>${avHow(trm ? "tr" : pot ? "pot" : "")}${avLeg()}${trm && AKC.trCut ? `<p class="muted" style="color:#B71C1C">เลือกไว้ ${fmt0(AKC.trCut)} กรรม — แสดง ${AV_SELMAX} กรรมแรก</p>` : ""}${trm && !TR.sel.length ? `<p class="muted">ยังไม่ได้เลือกกรรม — กดปุ่ม เหตุการณ์ หรือแท็บ เลือกรายกรรม</p>` : `<div class="avkch1${VV ? " avkv" : ""}">${VV ? avChartV(TR, VWd) : avChart(TR)}</div>`}</div>`;
    else if (NOTL || AKV.v !== "tl") h += `<div class="card avkbox"><div class="avkst">${IC(trm ? "route" : "net", 16)} <b>${ttl}</b><span class="muted">${sub} · กดป้ายบนเส้น = รายการทั้งหมด</span>${VB}<button class="chip pngbtn" data-avpng="1">PNG</button></div>${trm && AKC.trCut ? `<p class="muted" style="color:#B71C1C">เลือกไว้ ${fmt0(AKC.trCut)} กรรม — ผังไล่เรียงกรรมแสดง ${AV_SELMAX} กรรมแรก (เลือกเหตุการณ์ / กรรมให้น้อยลง)</p>` : ""}${trm && !TR.sel.length ? `<p class="muted">ไม่มีกรรมในช่วงที่เลือก</p>` : `<div class="avkch1${VV ? " avkv" : ""}">${VV ? avChartV(TR, VWd) : avChart(TR)}</div>`}</div>`;
    if (pot && NOTL && !NL) h += avTbl("d") + avTbl("l");
    if (!NOTL && AKV.v !== "ch") { const T = avTimeline(TR); h += `<div class="card avkbox"><div class="avkst">${IC("tline", 16)} <b>Timeline — ${pot ? "ผู้บริจาคโอนเข้า และเงินออก ตามลำดับเวลา" : "ลำดับเวลา (ประกอบการร่างฟ้อง)"}</b><span class="muted">${fmt0(T.n)} รายการ · แถวละ 1 บัญชี · กดลูกศร = รายละเอียดรายการ</span><button class="chip pngbtn" data-avpng="2">PNG</button></div>${T.note ? `<p class="muted">${esc(T.note)}</p>` : ""}${T.hid ? `<p class="muted">ไม่รวม ${fmt0(T.hid)} รายการของปลายทางที่รวมไว้ในกล่อง "อีก n ปลายทาง" — กด แสดงทั้งหมด ในผังเพื่อให้ขึ้นใน Timeline</p>` : ""}${T.cut ? `<p class="muted">แสดง ${fmt0(AV_TLCAP)} รายการแรกจาก ${fmt0(T.n)} <button class="chip" data-avtla>แสดงทั้งหมด</button></p>` : ""}<div class="avktl1">${T.svg}</div></div>`; }
  }
  box.innerHTML = h; if (NL) avZMount();
  const rs = (k, v) => { const w = box.querySelector(k); if (w && v) { w.scrollLeft = v[0]; w.scrollTop = v[1]; } }; rs(".avkch1", s1); rs(".avktl1", s2);
}

function avLxSum(sel) {                                                  // ผลไล่ของกรรมที่แสดง : ทอดแรก (ออกจากบัญชีที่วิเคราะห์)
  const T = avLxTrace(), U = new Set(); let out = 0, rem = 0, ov = 0, na = 0, full = 0;
  for (const a of sel) { const rows = T.top.get(a.n - 1) || []; let got = 0; for (const p of rows) { if (p.i >= 0) { out += p.amt; ov += p.ov || 0; got = 1; if (!U.has(p.i)) { U.add(p.i); full += p.full; } } else rem += p.amt; } if (got) na++; }
  return { out, n: U.size, rem, ov, na, full };
}
function avLxRows(list) {                                                // เส้นเงินเรียงตามลำดับ : กรรม -> (กรรม)-ลำดับ -> ทอดถัดไป
  const T = avLxTrace(), A = AKC.acts, me = DB.accounts[AKV.ai], meN = `${me.name || ""} · ${me.bank} ${me.acc}`, R = [];
  const an = (ai) => { const a = DB.accounts[ai]; return `${a.name || ""} · ${a.bank} ${a.acc}`; }, cn = (ci) => { const c = DB.cps[ci]; return c ? `${cpN(ci) || avGL(c[3])}${c[0] ? " · " + (c[2] || "") + " " + avAcc(c[0]) : ""}` : "ไม่ระบุคู่โอน"; };
  for (const n of list) { const a = A[n - 1]; if (!a) continue; const ev = a.cp ? `ครั้งที่ ${a.cp.no}` : "";
    R.push({ o: R.length, k: `(${a.n})`, act: a.n, hop: 0, t: a.t, i: a.i, from: `${a.N[0]}${a.N[1] ? " · " + a.N[1] : ""}`, to: meN, amt: a.amt, full: a.amt, ov: 0, g: "ผู้บริจาคโอนเข้า (กรรมฉ้อโกง)", gc: AV_IN, ev, nt: a.ln && AV_CHK[a.ln[7]] ? AV_CHK[a.ln[7]][1] : "" });
    const walk = (rows) => { for (const p of rows) { const lb = avLabF(T.lab.get(p.id)), gi = p.i < 0 ? -1 : p.to >= 0 ? DB.accounts[p.to].g : (DB.cps[p.ci] || [0, 0, 0, -1])[3];
        R.push({ o: R.length, k: lb, act: a.n, hop: p.hop, t: p.t, i: p.i, from: an(p.from), to: p.i < 0 ? (p.exp ? "ยังอยู่ในบัญชีเมื่อสิ้นช่วงเหตุการณ์" : "คงอยู่ในบัญชี (ยังไม่พบรายการโอนออก)") : p.to >= 0 ? an(p.to) : cn(p.ci), amt: p.amt, full: p.i < 0 ? 0 : p.full, ov: p.ov || 0, g: p.i < 0 ? "คงอยู่ในบัญชี" : avGL(gi), gc: p.i < 0 ? "#9AA7B5" : p.to >= 0 ? accCol(p.to) : avCi(p.ci, gi), ev, nt: p.i >= 0 && p.to >= 0 ? "ปลายทางมี statement" : "" });
        walk(T.kids.get(p.id) || []); } };
    walk(T.top.get(a.n - 1) || []); }
  return R;
}
function avLxEvLab() {                                                   // เหตุการณ์ที่แสดงอยู่
  const EV = [...(AKV.cps || [])].sort((a, b) => a - b), SC = avScopes();
  if (EV.length) { const one = EV.length === 1 ? SC.find((x) => x.cp === EV[0]) : null; return EV.map((no) => { const c = AKC.CT.get(no); return `ครั้งที่ ${no}${c && EV.length <= 2 ? " · " + c.title : ""}`; }).join(" , ") + (one ? ` (${dTh(one.a)} – ${dTh(one.b)})` : ""); }
  if (AKV.sel.length) return `กรรมที่เลือก ${avSeq(AKV.sel)}`;
  return `ทุกเหตุการณ์ · ${avScope().lab}`;
}
function avLxH(box) {
  const list = avLxList(), TR = avTree(list), sel = TR.sel, S = avLxSum(sel), D = sel.reduce((t, a) => t + a.amt, 0), def = avDefCamp(), EV = AKV.cps || new Set();
  const VV = avVOn(), VWd = avVW(box), VB = window.innerWidth < 760 || AKV.cv ? `<button class="chip avcv" data-avcv title="สลับผัง แนวตั้ง (พอดีจอ) / แนวนอน (เลื่อนซ้าย-ขวา)">${VV ? "แนวนอน" : "แนวตั้ง"}</button>` : ""; avShow._v = [VV, VWd];
  const isDef = def && EV.size === 1 && EV.has(def) && !AKV.sel.length, isAll = !EV.size && !AKV.sel.length, dc = def ? AKC.CT.get(def) : null;
  const wm = AKV.lxm === "w";
  const note = "ไล่แบบเรียงเส้นเงินรายกรรม : ผู้บริจาคโอนเข้า 1 ครั้ง = 1 กรรม เข้าคิวตามเวลา · รายการโอนออกถัดไปของบัญชีนับให้กรรมหน้าคิวจนครบยอดของกรรม แล้วจึงนับให้กรรมถัดไป · ยอดบนเส้น = ยอดเต็มของรายการโอนออกจริงตาม statement · รายการที่คาบเกี่ยว 2 กรรม : แบบ แบ่งตามยอดกรรม = นับให้กรรมแรกเท่ายอดที่เหลือ ที่เหลือนับให้กรรมถัดไป (ยอดครบทุกบาท) / แบบ นับทั้งรายการ = นับทั้งรายการให้กรรมแรก เกินยอดได้ (กรรมยอดเล็กจะได้รายการใหญ่ทั้งรายการ และกรรมท้ายคิวอาจไม่เหลือรายการ) · ไม่นับเงินเดิมในบัญชีและเงินเข้าอื่น (แบบนับเงินเดิม ดูแท็บ ไล่จนสุดสาย) · นับเฉพาะรายการโอนออกภายในช่วงของเหตุการณ์ (ตั้งแต่เปิดรับครั้งนั้นถึงก่อนเปิดรับครั้งถัดไป) ที่เหลือ = ยังอยู่ในบัญชีเมื่อสิ้นช่วง · ▸ ไปต่อ = ทอดถัดไปของบัญชีที่มี statement ไล่แบบเดียวกัน · ป้าย (กรรม)-ลำดับ · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน เพราะเงินในบัญชีปนกับเงินแหล่งอื่น";
  const pill = (l, v, c) => `<span class="avlxp"${c ? ` style="--c:${c}"` : ""}><small>${l}</small><b>${v}</b></span>`;
  let h = `<div class="card avkbox avfsc"><div class="avkst avnst"><span class="avlxe" title="เหตุการณ์ที่แสดง">${IC("tline", 15)} <b>${esc(avLxEvLab())}</b></span>${infoI(note)}
      <span class="avnsr">${avTools()}</span></div>${avLxCards(sel, D)}${avHow("lx")}${avLeg()}
    <div class="avlxb">${def ? `<button type="button" class="chip sm${isDef ? " on" : ""}" data-avdef="1" title="${esc(dc ? dc.title : "")}">เฉพาะครั้งที่ ${def}</button>` : ""}<button type="button" class="chip sm${isAll ? " on" : ""}" data-avsc="1" title="แสดงทุกเหตุการณ์ที่เปิดรับผ่านบัญชีนี้">ทุกเหตุการณ์</button><button type="button" class="chip sm${!isDef && !isAll ? " on" : ""}" data-avevo="1" title="เลือกเหตุการณ์เอง (ได้หลายเหตุการณ์) — รายการอยู่ที่แถบด้านบน">เลือกเหตุการณ์ ${AKV.evo ? "▴" : "▾"}</button>
      <span class="seg avlxm bqfso" title="รายการโอนออกที่คาบเกี่ยว 2 กรรม"><button type="button" class="chip sm${wm ? "" : " on"}" data-avlxm="" title="นับให้กรรมแรกเท่ายอดที่เหลือของกรรม ส่วนที่เหลือนับให้กรรมถัดไป — ยอดครบทุกบาท">แบ่งตามยอดกรรม</button><button type="button" class="chip sm${wm ? " on" : ""}" data-avlxm="w" title="นับทั้งรายการให้กรรมหน้าคิว เกินยอดได้ (แบบ เติมให้เต็มยอด)">นับทั้งรายการ</button></span></div>
    <div class="avlxb bqfso">${pill("ผู้บริจาคโอนเข้า", `${fmt0(sel.length)} กรรม · ${avB(D)}`, AV_IN)}${pill("โอนออกต่อ", `${fmt0(S.n)} รายการ · ${avB(S.full)}`, AV_MAIN)}${S.rem > 0.005 ? pill("ยังอยู่ในบัญชีเมื่อสิ้นช่วง", avB(S.rem), "#78909C") : ""}</div>
    ${sel.length ? `<div class="avkch1${VV ? " avkv" : ""}">${VV ? avChartV(TR, VWd) : avChart(TR)}</div>` : `<p class="muted">ไม่มีกรรมในเหตุการณ์ที่เลือก — กด ทุกเหตุการณ์ หรือ เลือกเหตุการณ์</p>`}</div>`;
  h += `<div class="card avkbox avtb"><div id="avLxT"></div></div>`;
  return h;
}
function avLxMount() {
  const host = $("#avLxT"); if (!host || typeof xtMount !== "function") return;
  const R = avLxRows(avLxList()), sc = avScope();
  xtMount(host, { id: AKV.lxm === "w" ? "avlxw" : "avlx", title: "เส้นเงินเรียงตามลำดับ", ph: "ค้นหาชื่อ / เลขบัญชี / ยอด", rows: R, sort0: [], lims: [100, 300, 0], xlNoSum: 1,
    note: "แถวกรรม (กรรม) = ผู้บริจาคโอนเข้า · แถวถัดไป (กรรม)-ลำดับ = รายการโอนออกที่ไล่ได้ของกรรมนั้น ตามลำดับเวลา · (กรรม)-ลำดับ.ลำดับ = ทอดถัดไป · ยอดโอน = ยอดเต็มของรายการตาม statement · เป็นการไล่ตามลำดับเวลา ไม่ใช่การระบุตัวเงิน",
    xl: () => ["เส้นเงินเรียงตามลำดับ (เรียงกรรม)", avName(), avLxEvLab()], xlr: sc ? fRange(sc.a, sc.b) : "",
    search: (r) => `${r.k} ${r.from} ${r.to} ${r.amt} ${r.g} ${r.ev} ${tlIso(r.t, r.i)}`,
    cols: [["เส้นที่", (r) => r.k, "t", (r) => (r.hop ? `<span class="avlxk h${Math.min(r.hop, 3)}">${esc(r.k || "–")}</span>` : `<b class="avlxk h0">${esc(r.k)}</b>`)], ["ทอด", (r) => r.hop, "a", (r) => (r.hop ? fmt0(r.hop) : "เข้า")],
      ["วันเวลา", (r) => tlIso(r.t, r.i), "t", (r) => `<span class="nw">${esc(avDT(r.t, r.i))}</span>`], ["จาก", (r) => r.from, "t", (r) => (r.hop ? esc(r.from) : `<span class="gbar" style="--c:${AV_IN}"></span><b>${esc(r.from)}</b>`)],
      ["ไปที่", (r) => r.to, "t", (r) => `<span class="gbar" style="--c:${r.hop ? r.gc : AV_MAIN}"></span>${esc(r.to)}`], ...(window.useCol ? useCol((r) => (r.hop ? r.i : -1)) : []),
      ["ยอดโอน (บาท)", (r) => r.full, "a", (r) => (r.i < 0 ? "–" : `<span class="${r.hop ? "amt-out" : "amt-in"}">${avB(r.full)}</span>`)],
      AKV.lxm === "w" ? ["เกินยอดกรรม", (r) => r.ov || 0, "a", (r) => (r.ov > 0.005 ? avB(r.ov) : "–")] : ["นับเป็นเงินของกรรม", (r) => (r.hop ? r.amt : 0), "a", (r) => (!r.hop ? "–" : r.i >= 0 && r.amt >= r.full - 0.005 ? `<span class="muted">${avB(r.amt)}</span>` : `<b>${avB(r.amt)}</b>`)],
      ["กลุ่มปลายทาง", (r) => r.g, "t", (r) => gTag(r.gc, r.g)], ["เหตุการณ์", (r) => r.ev, "t"], ["หมายเหตุ", (r) => r.nt, "t", null, "xl"]],
    facets: [["ev", "เหตุการณ์", (r) => r.ev], ["g", "กลุ่มปลายทาง", (r) => r.g], ["act", "กรรม", (r) => "กรรมที่ " + r.act]],
    rowAttr: (r) => (r.i >= 0 ? `data-avfi="${r.i}" class="click${r.hop ? "" : " avlxr0"}"` : 'class="avlxrm"') });
}
/* จำกรรมที่เลือกไว้ในเครื่อง (ผู้ใช้สั่ง 13 ธ.ค. 69) : เก็บครั้งที่เปิดรับ + วันเวลา|ยอด ของกรรม (เลขกรรมเลื่อนได้เมื่อข้อมูลเพิ่ม) */
const avCps = () => (DB.lineacts || []).flatMap((z) => z.camps || []), avCid = (n) => { const c = avCps().find((x) => x.no === n); return c && c.id != null ? c.id : n; }, avCno = (d) => { const c = avCps().find((x) => (x.id != null ? x.id : x.no) === d); return c ? c.no : d; };   // เก็บ id เดิมของครั้งที่เปิดรับ เลขที่แสดงเรียงใหม่ได้เมื่อพบเหตุการณ์เพิ่ม
function avSelSave() { if (!avNL() || !avPotOn() || avAllM() || AKV.ai < 0 || !DB.accounts[AKV.ai]) return; const K = (n) => { const a = (AKC.acts || [])[n - 1]; return a ? a.t + "|" + a.amt : ""; }, v = JSON.stringify({ acc: DB.accounts[AKV.ai].acc, c: [...(AKV.cps || [])].map(avCid), s: AKV.sel.map(K).filter(Boolean) }); if (avSelSave._v === v) return; avSelSave._v = v; try { localStorage.setItem("cib_avsel", v); } catch (e) { } }
function avSelLoad() { try { const o = JSON.parse(localStorage.getItem("cib_avsel") || "null"); if (!o || dg(o.acc) !== dg(DB.accounts[AKV.ai].acc)) return false; const M_ = new Map((AKC.acts || []).map((a) => [a.t + "|" + a.amt, a.n])), N = new Set((AKC.acts || []).map((a) => (a.cp ? a.cp.no : 0))); AKV.cps = new Set((o.c || []).map(avCno).filter((x) => N.has(x))); AKV.sel = (o.s || []).map((k) => M_.get(k)).filter(Boolean); return true; } catch (e) { return false; } }
function avSet(sel) { AKV.sel = [...new Set(sel)].sort((a, b) => a - b); AKV.tlAll = 0; avList(); avShow(); }
function avEdgeRows(key) {
  const TR = avCur(), find = (n) => { if (n.key === key) return n; for (const k of n.kids) { const r = find(k); if (r) return r; } return null; };
  const own = (i) => { const a = DB.accounts[DB.tx[i][0]]; return `${a.name || ""} · ${a.bank} ${a.acc}`; }, cpn = (i) => { const c = DB.cps[DB.tx[i][4]]; return c ? `${cpN(DB.tx[i][4]) || avGL(c[3])}${c[0] ? " · " + (c[2] || "") + " " + avAcc(c[0]) : ""}` : "ไม่ระบุคู่โอน"; };
  if (TR.pot) { const s0 = TR.send.find((x) => x.key === key) || find(TR.main); if (!s0) return null; const inn = !!s0.send;
    return { n: s0, rows: (s0.txs || []).slice().sort((x, y) => DB.tx[x][1] - DB.tx[y][1]).map((i) => { const a = s0.acts && s0.acts.find((z) => z.i === i), PP = avPot(); return { lab: a ? `ฉ.${a.n}` : PP && PP.LN && PP.LN.has(i) ? `ฟ.${PP.LN.get(i)}` : "", t: DB.tx[i][1], i, from: inn ? cpn(i) : own(i), to: inn ? own(i) : cpn(i), amt: DB.tx[i][3], full: DB.tx[i][3] }; }) }; }
  const s = TR.send.find((x) => x.key === key); if (s) return { n: s, rows: s.acts.map((a) => ({ lab: `(${a.n})`, t: a.t, i: a.i, from: s.name + (s.sub ? " · " + s.sub : ""), to: TR.main.name, amt: a.amt, full: a.amt })) };
  const n = find(TR.main); if (!n) return null;
  const lab = avT().lab, fr = (p) => { const a = DB.accounts[p.from]; return `${a.name || ""} · ${a.bank} ${a.acc}`; };
  return { n, rows: n.rows.filter((p) => p.i >= 0).sort((x, y) => x.t - y.t).map((p) => ({ lab: lab.get(p.id) || "", t: p.t, i: p.i, from: fr(p), to: n.name + (n.sub ? " · " + n.sub : ""), amt: p.amt, full: p.full, ov: p.ov || 0 })) };
}
function avEdgeModal(key) {                                             // ตารางรายการของเส้น (กดป้ายในผัง) — ส่วนที่นับเป็นเงินของแต่ละกรรมอยู่ที่นี่ ไม่เขียนในผัง
  const X = avEdgeRows(key); if (!X) return;
  const TR = avCur(), tr = !TR.pot && !X.n.send, lx = tr && avLxOn(), wm = lx && AKV.lxm === "w";
  const U = new Map(); for (const r of X.rows) U.set(r.i, r.full); const full = [...U.values()].reduce((t, v) => t + v, 0), tot = X.rows.reduce((t, r) => t + r.amt, 0);
  const rows = tr ? X.rows.map((r) => Object.assign({}, r, { lab: avLabF(r.lab) })) : X.rows;
  const note = !tr ? "" : `<p class="avemn"><b>หมายเหตุ</b> ยอดโอน = ยอดเต็มของรายการตาม statement (ตรงกับที่เขียนในผัง) · นับเป็นเงินของกรรม = ส่วนของรายการนั้นที่ไล่ตามลำดับเวลาว่าเป็นเงินของกรรมในช่องแรก${lx && !wm ? " — รายการเดียวอาจนับให้หลายกรรม จึงมีหลายแถว" : ""}${wm ? " · เกินยอดกรรม = รายการสุดท้ายของกรรมที่ใหญ่กว่ายอดที่เหลือ" : ""}${lx ? "" : " · เงินอื่น = ส่วนที่เหลือของรายการ มาจากเงินที่มีอยู่ในบัญชีก่อน หรือเงินเข้าอื่น"} · เป็นข้อสันนิษฐานตามลำดับเวลา ไม่ใช่การระบุตัวเงิน</p>`;
  openModal(`<div class="modal-h"><h3>${esc(X.n.name)} ${X.n.sub ? `<small>${esc(X.n.sub)}</small>` : ""}</h3><button class="ibx" data-close title="ปิด">✕</button></div>
    <p class="muted">${fmt0(U.size)} รายการ · ยอดโอนรวม ${avB(full)} บาท${tr ? ` · นับเป็นเงินของกรรม ${avB(tot)} บาท` : ""}</p>${note}<div id="avEx" class="${new Set(rows.map((r) => r.from)).size <= 1 ? "hf" : ""} ${new Set(rows.map((r) => r.to)).size <= 1 ? "ht" : ""}"></div>`, "wide xw");   // จอแคบ : คอลัมน์ จาก / ไปที่ ที่เหมือนกันทุกแถว (ชื่ออยู่ที่หัวหน้าต่างแล้ว) ไม่แสดง
  const C = [[tr ? "เส้นที่" : "กรรมที่", (r) => r.lab, "t", (r) => `<b>${esc(r.lab)}</b>`], ["วันเวลา", (r) => tlIso(r.t, r.i), "t", (r) => `<span class="nw">${esc(avDT(r.t, r.i))}</span>`], ["จาก", (r) => r.from, "t"], ["ไปที่", (r) => r.to, "t"], ...(window.useCol && !X.n.send ? useCol((r) => r.i) : []),
    ["ยอดโอน", (r) => r.full, "a", (r) => (tr ? avB(r.full) : `<b class="${X.n.send ? "amt-in" : "amt-out"}">${avB(r.full)}</b>`)]];
  if (tr) C.push(["นับเป็นเงินของกรรม", (r) => r.amt, "a", (r) => `<b class="amt-out">${avB(r.amt)}</b>`]);
  if (wm) C.push(["เกินยอดกรรม", (r) => r.ov || 0, "a", (r) => (r.ov > 0.005 ? avB(r.ov) : "–")]);
  else if (tr && !lx) C.push(["เงินอื่น", (r) => Math.max(0, r.full - r.amt), "a", (r) => (r.full - r.amt > 0.005 ? avB(r.full - r.amt) : "–")]);
  xtMount($("#avEx"), { id: !tr ? "avedgep" : wm ? "avedgex" : lx ? "avedgel" : "avedge", title: "รายการ", ph: "ค้นหา", rows, sort0: [[1, 1]], xl: () => ["รายการของเส้น", X.n.name, X.n.sub || ""], xlNoSum: tr ? 1 : 0,
    search: (r) => `${r.lab} ${r.from} ${r.to} ${r.amt} ${r.full}`, cols: C,
    rowAttr: (r) => `data-avti="${r.i}" class="click"`, lims: [100, 0] });
  $("#modalBox").onclick = (e) => { if (e.target.closest("[data-close]")) { $("#modal").hidden = true; return; } const t = e.target.closest("[data-avti]"); if (t) txModal(+t.dataset.avti); };
}
function avExAll() {
  [...AKV.ex].forEach((z) => { if (z[0] === "!") AKV.ex.delete(z); }); let n = 0; const go = (k) => { for (const c of k.kids) { if (c.next && c.next.length && !AKV.ex.has(c.key) && n < 60) { AKV.ex.add(c.key); n++; } } };
  for (let r = 0; r < TL_MAX && n < 60; r++) { const before = n; const t = avCur(); const walk = (k) => { go(k); k.kids.forEach(walk); }; walk(t.main); if (n === before) break; }
  if (n >= 60) toast("คลี่แล้ว 60 กล่อง — กด ▸ ไปต่อ ที่กล่องที่ต้องการเพิ่ม");
  avShow();
}
function avName() { const a = DB.accounts[AKV.ai]; return `${a.name || ""} ${a.bank} ${a.acc}`.trim(); }
function avRowsXl(acts) {
  const lab = avTrace().lab, out = [["ลำดับ", "กรรมที่", "ทอด", "วันเวลา", "จากบัญชี", "ไปที่", "ธนาคาร / เลขบัญชีปลายทาง", "ยอดที่นับเป็นของกรรม", "ยอดรายการ", "สถานะ / ปลายทาง"]];
  for (const a of acts) for (const p of avAll(a.n)) { const I = avInfo(p), f = DB.accounts[p.from];
    out.push([p.i >= 0 ? lab.get(p.id) || "" : "", a.n, p.hop, p.i >= 0 ? tlIso(p.t, p.i) : tlIso(p.t), `${f.name || ""} ${f.bank} ${f.acc}`, I.name, I.sub, p.amt, p.i >= 0 ? p.full : "", p.end || "ไล่ต่อ"]); }
  return out;
}
function avActRow(a) { return [a.n, a.sn || a.n, a.ln && AV_CHK[a.ln[7]] ? AV_CHK[a.ln[7]][1] : "", tlIso(a.t, a.i), a.N[0], a.N[1], a.amt, avGL(a.g), a.pre, a.cp ? a.cp.no : "", a.cp ? a.cp.title : "", a.ln ? a.ln[3] : "", a.ln ? a.ln[4] : "", a.ln ? a.ln[5] : "", a.ln ? a.ln[6] : ""]; }
const AV_AH = ["กรรมที่", "รายการเงินเข้าที่ (ทุกรายการ)", "ตรวจชื่อสลิป", "วันเวลา", "ผู้โอน (statement)", "ธนาคาร / เลขบัญชีผู้โอน", "ยอด (บาท)", "กลุ่มผู้โอน", "เงินในบัญชีก่อนกรรม", "ครั้งที่ (ไลน์กลุ่ม)", "จุดประสงค์ตามข้อความเปิดรับในไลน์", "การจับคู่กับไลน์", "ชื่อในไลน์", "ชื่อตามสลิป", "หมายเหตุในสลิป / แชท"];
function avXls(only) {
  const A = avActs(AKV.ai), S = only ? AKV.sel.map((n) => A[n - 1]).filter(Boolean) : A;
  const sh = [{ name: only ? "กรรมที่เลือก" : "ทุกกรรม", rows: [AV_AH, ...S.map(avActRow)], widths: [8, 10, 34, 18, 32, 20, 14, 22, 14, 9, 44, 26, 18, 30, 40] }];
  if (only) sh.push({ name: "ไล่เงินทีละทอด", rows: avRowsXl(S), widths: [14, 8, 6, 18, 36, 32, 22, 15, 15, 34] });
  sh.push({ name: "วิธีไล่", rows: [["หมายเหตุ"], [avNote()], [AKC.L ? `จุดประสงค์ตามไลน์: ${AKC.L.doc} — ${AKC.L.note}` : ""]], widths: [140] });
  download2(fName(["ไล่เงินเรียงกรรม", avName(), only ? (S.length === 1 ? `กรรมที่ ${S[0].n}` : `กรรมที่ ${avSeq(S.map((a) => a.n))}`) : "ทุกกรรม"], "xlsx"), xlsxBook(sh));
}
function avText() {                                                      // ข้อความลำดับเหตุการณ์ (ประกอบการร่างฟ้อง)
  const A = avActs(AKV.ai), S = AKV.sel.map((n) => A[n - 1]).filter(Boolean), lab = avTrace().lab, a0 = DB.accounts[AKV.ai], L = [];
  const nm = (p) => { const I = avInfo(p); return `${I.name}${I.sub ? " บัญชี " + I.sub : ""}`; };
  for (const a of S) {
    L.push(`กรรมที่ ${a.n}${a.sn ? ` (รายการเงินเข้าที่ ${a.sn})` : ""} เมื่อวันที่ ${avDL(a.t, a.i)} ${a.N[0]}${a.N[1] ? " บัญชี " + a.N[1] : ""} โอนเงินจำนวน ${avB(a.amt)} บาท เข้าบัญชี ${a0.name || ""} ${a0.bank} ${a0.acc}`);
    if (a.cp) L.push(`  ตามไลน์กลุ่ม (ข้อมูลประกอบ) : ครั้งที่ ${a.cp.no} ${a.cp.title}${a.ln && a.ln[5] ? ` ; สลิป ${a.ln[5]}${a.ln[4] ? ` (ชื่อในไลน์ ${a.ln[4]})` : ""}${a.ln[6] ? ` ; ${a.ln[6]}` : ""}` : " ; อยู่ในช่วงเปิดรับ ไม่พบสลิปในภาพ"}`);
    if (a.pre > 0.005) L.push(`  ก่อนกรรมนี้มีเงินอยู่ในบัญชี ${avB(a.pre)} บาท (นับให้ใช้ออกก่อนตามลำดับเวลา)`);
    L.push(`  ต่อมา (ไล่ตามลำดับเวลา) :`);
    for (const p of avAll(a.n)) { const ind = "  ".repeat(p.hop + 1);
      if (p.i < 0) { const f = DB.accounts[p.from]; L.push(`${ind}คงอยู่ในบัญชี ${f.name || ""} ${f.bank} ${f.acc} จำนวน ${avB(p.amt)} บาท (ยังไม่พบรายการโอนออก)`); continue; }
      const f = DB.accounts[p.from];
      L.push(`${ind}(${lab.get(p.id) || ""}) วันที่ ${avDL(p.t, p.i)} จากบัญชี ${f.name || ""} ${f.bank} ${f.acc} ${DB.tx[p.i][2] === 3 ? "ถอนเงินสด" : "โอนไปยัง " + nm(p)} ${avB(p.amt)} บาท${p.amt < p.full - 0.005 ? ` (ส่วนหนึ่งของรายการ ${avB(p.full)} บาท)` : ""}${p.end && !/ไม่มี statement|ถอนเงินสด/.test(p.end) ? ` — ${p.end}` : ""}`); }
    L.push("");
  }
  L.push("หมายเหตุ: " + avNote());
  const t = L.join("\n");
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("คัดลอกข้อความลำดับเหตุการณ์แล้ว"), () => download(fName(["ลำดับเหตุการณ์ไล่เงินเรียงกรรม", avName()], "txt"), t, "text/plain"));
  else download(fName(["ลำดับเหตุการณ์ไล่เงินเรียงกรรม", avName()], "txt"), t, "text/plain");
}
function avClick(e) {
  if (window.avLaneClick && avLaneClick(e)) return;
  if (avZClick(e)) return;                       // ผังเลือกกรรมแบบเลน (actlane.js)
  if (typeof avBqClick === "function" && avBqClick(e)) return;
  const b = (s) => e.target.closest(s);
  let x;
  if ((x = b("tr.avpr[data-avr]")) && !e.target.closest("input")) { if (x.dataset.dis) return; const w = $("#avL .avpw"); avList._st = w ? w.scrollTop : 0; const n = +x.dataset.avr, s = new Set(AKV.sel); if (s.has(n)) s.delete(n); else { if (!SMP && s.size >= AV_SELMAX && !(avNL() && avPotOn())) return toast(`เลือกได้ไม่เกิน ${AV_SELMAX} กรรมพร้อมกัน`); s.add(n); } return avSet([...s]); }
  if ((x = b("[data-avc]"))) { if (x.disabled) return; { const w = $("#avL .avpw"); avList._st = w ? w.scrollTop : 0; } const n = +x.dataset.avc, s = new Set(AKV.sel); if (s.has(n)) s.delete(n); else { if (!SMP && s.size >= AV_SELMAX && !(avNL() && avPotOn())) return toast(`เลือกได้ไม่เกิน ${AV_SELMAX} กรรมพร้อมกัน`); s.add(n); } return avSet([...s]); }
  if ((x = b(".avkrow[data-avn]"))) { if (avNL()) AKV.tab = ""; if (avPotOn()) AKV.cps = new Set(); avSet([+x.dataset.avn]); if (innerWidth <= 900) { const r = $("#avR"); if (r) r.scrollIntoView({ behavior: "smooth", block: "start" }); } return; }
  if ((x = b("[data-avtab]"))) { const kk = x.dataset.avtab; if (kk === "lx" && AKV.tab !== "lx") { AKV.ex = new Set(); AKV.all = new Set(); } AKV.tab = kk; if (kk === "pot" || kk === "tr") { if (AKV.pv !== kk) { AKV.pv = kk; AKV.ex = new Set(); AKV.all = new Set(); } AKV.tab = ""; } if (kk === "pick") avList(); return avShow(); }
  if (b("[data-avevo]")) { AKV.evo = AKV.evo ? 0 : 1; return avTop(); }
  if ((x = b("[data-avmd]"))) { if (AKV.m === x.dataset.avmd) return; AKV.m = x.dataset.avmd; if (avNL()) AKV.sc = ""; AKV.sel = []; AKV.cps = new Set(); AKV.ex = new Set(); AKV.all = new Set(); AKV.cp = 0; return pActs(); }
  if ((x = b("[data-avg]"))) { AKV.g = AKV.g === x.dataset.avg ? "" : x.dataset.avg; AKV.lim = 150; return avList(); }
  if ((x = b("[data-avf]"))) { const k = x.dataset.avf; if (k === "all") { AKV.g = ""; AKV.big = 0; AKV.ln = 0; AKV.cp = 0; AKV.q = ""; } else AKV[k] = AKV[k] ? 0 : 1; AKV.lim = 150; return avList(); }
  if (b("[data-avmore]")) { AKV.lim += 300; return avList(); }
  if (b("[data-avsa]")) { const F_ = avFilt(); if (SMP) { const w = $("#avL .avpw"); avList._st = w ? w.scrollTop : 0; return avSet(F_.map((a) => a.n)); } if (F_.length > AV_SELMAX) toast(`เลือก ${AV_SELMAX} กรรมแรกที่กรอง`); return avSet(F_.slice(0, AV_SELMAX).map((a) => a.n)); }
  if ((x = b("[data-avga]"))) { const w = $("#avL .avpw"); avList._st = w ? w.scrollTop : 0; const no = +x.dataset.avga, G_ = avFilt().filter((a) => (a.cp ? a.cp.no : 0) === no).map((a) => a.n), s = new Set(AKV.sel), all = G_.every((n) => s.has(n)); G_.forEach((n) => (all ? s.delete(n) : s.add(n))); return avSet([...s]); }   // ติ๊กหัวกลุ่ม = ทั้งครั้ง (โหมดทุกรายการเงินเข้า)
  if (b("[data-avsc]")) { AKV.cps = new Set(); AKV.ex = new Set(); AKV.all = new Set(); return avSet([]); }
  if ((x = b("[data-avlxm]"))) { const v = x.dataset.avlxm === "w" ? "w" : ""; if ((AKV.lxm || "") === v) return; AKV.lxm = v; AKV.ex = new Set(); AKV.all = new Set(); return avShow(); }
  if (b("[data-avdef]")) { const no = avDefCamp(); if (!no) return; AKV.cps = new Set([no]); AKV.ex = new Set(); AKV.all = new Set(); return avSet([]); }
  if ((x = b("[data-avev]"))) { { const w = $("#avL .avpw"); avList._st = w ? w.scrollTop : 0; } const no = +x.dataset.avev, C = AKV.cps || (AKV.cps = new Set()); if (C.has(no)) C.delete(no); else C.add(no); AKV.ex = new Set(); AKV.all = new Set(); avList(); return avShow(); }
  if ((x = b("[data-avpv]"))) { if (AKV.pv === x.dataset.avpv) return; AKV.pv = x.dataset.avpv; AKV.ex = new Set(); AKV.all = new Set(); return avShow(); }
  if (b("[data-avxl]")) return avXls(false);
  if (b("[data-avx2]")) return avPotOn() ? avPotXls() : avXls(true);
  if (b("[data-avcp]")) return avPotOn() ? avPotText() : avText();
  if ((x = b("[data-avp]"))) { const F_ = avFilt(), ix = F_.findIndex((a) => a.n === AKV.sel[0]), j = ix + +x.dataset.avp; if (F_[j]) avSet([F_[j].n]); return; }
  if ((x = b("[data-avtr]"))) { const k = x.dataset.avtr, O = AKV.to || (AKV.to = new Set()); if (O.has(k)) { O.delete(k); [...O].forEach((y) => { if (y.startsWith(k + "|")) O.delete(y); }); } else O.add(k); return avShow(); }
  if ((x = b("[data-avtd]"))) return avTDay(x.dataset.avtd);
  if ((x = b("[data-avto]"))) { const T = avTTree(x.dataset.avto), K = avTKeys(T, []), O = AKV.to || (AKV.to = new Set()), open = T.some((n) => O.has(n.k)); K.forEach((k) => (open ? O.delete(k) : O.add(k))); return avShow(); }
  if ((x = b("[data-avtm]"))) { AKV.dgp = x.dataset.avtm === "p" ? 1 : 0; return avShow(); }
  if ((x = b("[data-avtx]"))) return avTXls(x.dataset.avtx);
  if ((x = b("[data-avtw]"))) return avTDoc(x.dataset.avtw);
  if ((x = b("[data-avso]"))) { AKV.so = x.dataset.avso === "d" ? "d" : ""; return avShow(); }
  if ((x = b("[data-avsqm]"))) { AKV.sqm = x.dataset.avsqm; AKV.sqp = 0; return avShow(); }
  if ((x = b("[data-avsqp]"))) { if (x.disabled) return; AKV.sqp = Math.max(0, (AKV.sqp || 0) + +x.dataset.avsqp); avShow(); const r0 = $("#avR"); if (r0 && r0.scrollIntoView) r0.scrollIntoView({ block: "start" }); return; }
  if ((x = b("[data-avtv]"))) { AKV.tv = x.dataset.avtv === "x" ? "x" : ""; return avShow(); }
  if ((x = b("[data-avfi]"))) return txModal(+x.dataset.avfi);
  if ((x = b("#avR .avsq [data-sq]"))) return typeof seqOpen === "function" ? seqOpen(+x.dataset.sq) : txModal(+x.dataset.sq);
  if ((x = b("[data-avv]"))) { AKV.v = x.dataset.avv; return avShow(); }
  if (b("[data-avexa]")) return avExAll();
  if (b("[data-avexc]")) { AKV.ex = new Set(["!*"]); AKV.all = new Set(); return avShow(); }
  if (b("[data-avtla]")) { AKV.tlAll = 1; return avShow(); }
  if ((x = b("[data-avx]"))) { const k = x.dataset.avx, on = /▾/.test(x.textContent); if (on) { AKV.ex.delete(k); AKV.ex.add("!" + k); } else { AKV.ex.delete("!" + k); AKV.ex.add(k); } return avShow(); }
  if ((x = b("[data-avm]"))) { AKV.all.add(x.dataset.avm); return avShow(); }
  if ((x = b("[data-avcv]"))) { const nv = avVOn() ? "h" : "v"; AKV.cv = (nv === "v") === (window.innerWidth < 760) ? "" : nv; return avShow(); }
  if ((x = b("[data-avln]"))) { const k = x.dataset.avln, S = AKV.lnx || (AKV.lnx = new Set()); if (AKV.lnall) return; if (S.has(k)) S.delete(k); else S.add(k); return avShow(); }   // หุบ / ขยายรายการของเส้น
  if (b("[data-avlna]")) { PREF.avLn = avLnAll() ? "" : "o"; AKV.lnx = new Set(); if (typeof savePref === "function") savePref(); return avShow(); }
  if ((x = b("[data-ave]"))) return avEdgeModal(x.dataset.ave);
  if ((x = b("[data-avt]"))) return txModal(+x.dataset.avt);
  if ((x = b("[data-avpng]"))) { const w = $(x.dataset.avpng === "1" ? ".avkch1 svg" : ".avktl1 svg"); if (w) svgPng(w, fName([x.dataset.avpng === "1" ? (avNL() && avTab() === "lx" ? "ผังเรียงเส้นเงินรายกรรม" : avNL() && avTab() === "seq" ? "เส้นเงินตามเวลา " + ({ d: "ผู้บริจาคโอนเข้า", l: "โอนออก" }[AKV.sqm] || "ผู้บริจาคโอนเข้า-โอนออก") : avPotOn() && AKV.pv === "tr" ? "ผังไล่เรียงกรรมจนสุดสาย" : avPotOn() ? "ผังขมวดก้อนฟอกเงิน" : "ผังไล่เงินเรียงกรรม") : "Timeline ไล่เงินเรียงกรรม", avName(), avPotOn() ? avScope().lab : AKV.sel.length === 1 ? `กรรมที่ ${AKV.sel[0]}` : `กรรมที่ ${avSeq(AKV.sel)}`], "", avPotOn() ? fRange(avScope().a, avScope().b) : "")); return; }
}
let AVQT = 0;
function avInput(e) { if (e.target.id === "avQ") { AKV.q = e.target.value; AKV.lim = 150; clearTimeout(AVQT); AVQT = setTimeout(() => { avList(); const q = $("#avQ"); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 220); } }
function avChange(e) {
  if (e.target.id === "avAcc") { AKV.ai = +e.target.value; AKV.m = ""; AKV.sc = ""; AKV.sel = []; AKV.cps = new Set(); AKV.ex = new Set(); AKV.all = new Set(); AKV.g = ""; AKV.cp = 0; AKV.q = ""; return pActs(); }
  if (e.target.id === "avSc") { AKV.sc = e.target.value; AKV.ex = new Set(); AKV.all = new Set(); AKV.sel = []; AKV.cps = new Set(); AKV.lim = 150; avList(); return avShow(); }
  if (e.target.id === "avCp") { AKV.cp = +e.target.value; AKV.lim = 150; return avList(); }
}

/* ---------- โหมดผู้บริจาคตามไลน์ : นับกรรมจากผู้บริจาคโอนเข้า + ขมวดรวมเงินออกเป็นก้อนเดียว (ผู้ใช้กำหนด 9 ธ.ค. 69) ---------- */
const avCur = () => (avLxOn() ? avTree(avLxList()) : avPotOn() && avScopes().length ? (AKV.pv === "tr" ? avTree(avTrList()) : avPotTree()) : avTree());
function avDayB(iso) { return new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) - 864e5).toISOString().slice(0, 10); }
function avScopes() {                                                    // ช่วงที่วิเคราะห์ : ทุกครั้งที่เปิดรับผ่านบัญชีนี้ / ถึงก่อนเปลี่ยนไปใช้บัญชีอื่น / รายครั้ง
  if (AKC.SC) return AKC.SC;
  const C = [...(AKC.CT || new Map()).values()].filter((c) => c.a && c.b).sort((x, y) => (x.a < y.a ? -1 : 1));
  if (!C.length && !(AKC.m === "all" && AKC.all && AKC.all.length)) return (AKC.SC = []);
  const O = ((AKC.L && AKC.L.camps) || []).filter((c) => c.oth && c.a).sort((x, y) => (x.a < y.a ? -1 : 1));
  const a0 = C.length ? C[0].a : "", b0 = !C.length ? "" : C.reduce((m, c) => (c.b > m ? c.b : m), C[0].b), nx = C.length ? O.find((c) => c.a > b0) : null;
  const mk = (k, lab, a, b, cp) => ({ k, lab, a, b, cp: cp || 0, t0: day2min(a), t1: day2min(b) + 1439 });
  if (AKC.m === "all" && AKC.all && AKC.all.length) {                      // ทุกรายการเงินเข้า : ทั้ง statement ก่อน แล้วรายครั้ง + ช่วงก่อนเปิดรับครั้งแรก
    const T = txOfAcc(AKC.ai).map((i) => DB.tx[i][1]).reduce((m, t) => [Math.min(m[0], t), Math.max(m[1], t)], [Infinity, -Infinity]), d0 = tlIso(T[0]).slice(0, 10), d1 = tlIso(T[1]).slice(0, 10), Z = [mk("all", "ทั้ง statement ของบัญชีนี้", d0, d1)];
    if (a0 && d0 < a0) Z.push(mk("c0", "ก่อนเปิดรับครั้งแรก", d0, avDayB(a0)));
    C.forEach((c, k) => { let e = c.until ? avDayB(c.until) : d1; if (k === C.length - 1) e = d1; if (e < c.b) e = c.b; Z.push(mk("c" + c.no, `ครั้งที่ ${c.no} · ${c.title}`, c.a, e, c.no)); });
    return (AKC.SC = Z);
  }
  const S = [mk("span", `ช่วงเปิดรับผ่านบัญชีนี้ ครั้งที่ ${C[0].no}–${C[C.length - 1].no}`, a0, b0)];
  if (nx) S.push(mk("ext", `ถึงก่อนเปลี่ยนไปใช้บัญชีอื่น (ครั้งที่ ${nx.no})`, a0, avDayB(nx.a)));
  for (const c of C) { let e = c.until ? avDayB(c.until) : nx ? avDayB(nx.a) : c.b; if (e < c.b) e = c.b; S.push(mk("c" + c.no, `ครั้งที่ ${c.no} · ${c.title}`, c.a, e, c.no)); }
  return (AKC.SC = S);
}
function avScope() { const S = avScopes(); return S.find((x) => x.k === AKV.sc) || S[0]; }
function avFlags(g, X) {                                                 // ข้อสังเกตให้ตรวจลักษณะการฟอกเงิน (ไม่ใช่ข้อสรุป)
  const F = [];
  if (g.gi >= 0 && DB.groups[g.gi] && DB.groups[g.gi][0] === "cash") F.push("ถอนเงินสด");
  if (g.n >= 3) F.push(`รับ ${fmt0(g.n)} ครั้ง`);
  const b = g.ci != null && X.inCp.get(g.ci); if (b) F.push(`มีเงินโอนเข้าบัญชีนี้ด้วย ${avB(b[1])} บาท (${fmt0(b[0])} ครั้ง)`);
  if (X.donorT && X.donorT.length) { let k = 0; for (const i of g.txs) { const t = DB.tx[i][1]; if (X.donorT.some((d) => d <= t && t - d <= 1440)) k++; } if (k) F.push(`โอนภายใน 24 ชม. หลังผู้บริจาคโอนเข้า ${fmt0(k)} ครั้ง`); }
  if (g.dai >= 0) F.push("มี statement — ไล่ต่อได้");
  return F;
}
function avOutG(idx, X) {                                                // รายการเงินออก -> กล่องผู้รับ เรียงตามยอด
  const G = new Map();
  for (const i of idx) { const r = DB.tx[i], ci = r[4], c = ci != null ? DB.cps[ci] : null, k = c ? "c" + ci : "k" + r[2];
    let g = G.get(k);
    if (!g) { const dai = c ? accOfCp(ci) : -1;
      const I = c ? avMk(k, cpN(ci) || avGL(c[3]) || "ไม่ระบุ", c[0] ? `${c[2] || ""} ${avAcc(c[0])}`.trim() : "", avAcc(c[0]), c[3], dai >= 0 ? 1 : 0) : avMk(k, String((DB.kinds && DB.kinds[r[2]]) || "ไม่ระบุคู่โอน").split(" (")[0], "", "", -1, 0);
      g = Object.assign(I, { ci: c ? ci : null, dai, n: 0, amt: 0, f: r[1], l: r[1], txs: [] }); G.set(k, g); }
    g.n++; g.amt += r[3]; g.txs.push(i); if (r[1] < g.f) g.f = r[1]; if (r[1] > g.l) g.l = r[1]; }
  const out = [...G.values()].sort((a, b) => b.amt - a.amt);
  for (const g of out) g.flags = avFlags(g, X);
  return out;
}
function avWin(ai, sc) {                                                 // รายการของบัญชีในช่วง -> {ins, outs, inCp}
  const ins = [], outs = [], inCp = new Map();
  for (const i of txOfAcc(ai)) { const r = DB.tx[i]; if (r[1] < sc.t0 || r[1] > sc.t1) continue;
    if (IN_K.includes(r[2])) { ins.push(i); if (r[4] != null) { const v = inCp.get(r[4]) || [0, 0]; v[0]++; v[1] += r[3]; inCp.set(r[4], v); } } else outs.push(i); }
  return { ins, outs, inCp };
}

/* ---------- กรรมฟอกเงิน = โอนออกเข้าบัญชีบุคคล / นิติบุคคล (ผู้ใช้สั่ง 10 ธ.ค. 69) + ตารางรวมรายบุคคล → รายบัญชี → รายวัน ---------- */
const AV_XK = { pub: "บริจาค / สาธารณกุศลจริง", fee: "ค่าธรรมเนียม / ดอกเบี้ย / ภาษี", cash: "ถอนเงินสด", nc: SMP ? "รายการไม่มีเลขบัญชี (บัตร / QR ฯลฯ)" : "ไม่ระบุคู่โอน" };
function avLK(i) {                                                       // L = นับเป็นกรรมฟอกเงิน ; อื่น ๆ = เหตุที่ไม่นับ
  const r = DB.tx[i], ci = r[4], c = ci != null ? DB.cps[ci] : null, cd = c && DB.groups[c[3]] ? DB.groups[c[3]][0] : "", k = String((DB.kinds && DB.kinds[r[2]]) || "");
  if (/ถอนเงินสด/.test(k) || cd === "cash") return avNL() ? "L" : "cash";   // ถอนเงินสดนับเป็นกรรมฟอกเงิน (ผู้ใช้สั่ง 13 ธ.ค. 69 "ถอนสด ก็นับเป็นกรรมฟอกเงินนะครับ" ; เฉพาะคดีกัน — แก้เกณฑ์ต้องแก้ webapp/issues_auto.py a3 ด้วย)
  if (c && /ค่าธรรมเนียม|ดอกเบี้ย|ภาษี/.test(c[1] || "")) return "fee";
  if (cd === "pub") return "pub";
  if (!c || cd === "noacc" || cd === "don") return "nc";
  return "L";
}
function avTRows(kind) {                                                 // d = กรรมฉ้อโกง (ผู้บริจาคโอนเข้า) / l = กรรมฟอกเงิน
  const P = avPot(); if (!P) return [];
  return kind === "d" ? P.acts.map((a) => ({ n: a.n, i: a.i, t: a.t, amt: a.amt, ci: a.ci, nm: a.N[0], ac: a.N[1] }))
    : P.LO.map((i) => { const r = DB.tx[i], c = r[4] != null ? DB.cps[r[4]] : null; return { n: P.LN.get(i), i, t: r[1], amt: r[3], ci: r[4], nm: c ? cpN(r[4]) || avGL(c[3]) : "ไม่ระบุ", ac: c ? `${c[2] || ""} ${avAcc(c[0])}`.trim() : "" }; });
}
function avPTree(R, kp) {                                               // แถวรายการ -> บุคคล (รวมชื่อเดียวกัน) -> บัญชี -> วัน
  const G = new Map(), PX = typeof perIdx === "function" ? perIdx() : null, add = (o, x) => { o.amt += x.amt; o.n++; o.ns.push(x.n); };
  for (const x of R) {
    const c = x.ci != null ? DB.cps[x.ci] : null, u = c && PX ? PX.of[x.ci] : -1, pk = u >= 0 ? "u" + u : "n" + x.nm;
    let g = G.get(pk); if (!g) G.set(pk, (g = { k: kp + "|" + pk, t: "p", name: u >= 0 && PX.L[u].name ? PX.L[u].name : x.nm, col: c ? cpCol(x.ci) : "#90A4AE", ci: x.ci, amt: 0, n: 0, ns: [], ui: [], A: new Map() })); g.ui.push(x.i);
    const ak = x.ac || "—"; let a = g.A.get(ak); if (!a) g.A.set(ak, (a = { k: g.k + "|" + ak, t: "a", name: ak, sub: x.nm, amt: 0, n: 0, ns: [], D: new Map() }));
    const dk = tlIso(x.t, x.i).slice(0, 10); let d = a.D.get(dk); if (!d) a.D.set(dk, (d = { t: "d", name: dk, amt: 0, n: 0, ns: [], is: [] }));
    add(g, x); add(a, x); add(d, x); d.is.push(x.i);
  }
  const out = [...G.values()].sort((a, b) => b.amt - a.amt);
  for (const g of out) { const As = [...g.A.values()].sort((a, b) => b.amt - a.amt); for (const a of As) a.kids = [...a.D.values()].sort((x, y) => (x.name < y.name ? -1 : 1));
    g.na = As.length; g.kids = As.length === 1 ? As[0].kids : As; g.acc1 = As.length === 1 ? As[0].name : ""; for (const a of As) if (a.sub === g.name) a.sub = ""; }
  return out;
}
function avTTree(kind) {                                                 // ผู้บริจาค : แยกตามครั้งที่เปิดรับในไลน์กลุ่ม (ค่าเริ่มต้น) / รวมรายบุคคล
  const R = avTRows(kind);
  if (kind !== "d" || AKV.dgp) return avPTree(R, kind);
  const P = avPot(), byN = new Map(P.acts.map((a) => [a.n, a])), C = new Map();
  for (const x of R) { const a = byN.get(x.n), no = a && a.cp ? a.cp.no : 0; if (!C.has(no)) C.set(no, { no, cp: a && a.cp, R: [] }); C.get(no).R.push(x); }
  return [...C.values()].sort((a, b) => evOrd(a.no) - evOrd(b.no)).map((c) => { const kids = avPTree(c.R, "d|c" + c.no), o = { k: "d|c" + c.no, t: "c", name: c.no ? `ครั้งที่ ${c.no}` : "ไม่ระบุครั้ง", sub: c.cp ? c.cp.title : "", col: AV_IN, amt: 0, n: 0, ns: [], kids, np: kids.length };
    for (const x of c.R) { o.amt += x.amt; o.n++; o.ns.push(x.n); } return o; });
}
/* คัดลอกชื่อ + เลขบัญชีจากตาราง (ผู้ใช้แจ้ง 21 ธ.ค. 69 "ไม่สามารถกด copy ชื่อบัญชีในตารางได้") : ปุ่มท้ายชื่อ ; ลากเลือกข้อความในแถวได้ ไม่ทำให้แถวขยาย / หุบ */
const avCpB = (t) => (typeof perOn === "function" && perOn() ? `<button type="button" class="avcpb" data-avcpn="${esc(t)}" title="คัดลอกชื่อและเลขบัญชี" aria-label="คัดลอกชื่อและเลขบัญชี">${IC("copy", 13)}</button>` : "");
window.addEventListener("click", (e) => {
  if (!e.target.closest || !(typeof perOn === "function" && perOn())) return; const b = e.target.closest("[data-avcpn]");
  if (b) { e.preventDefault(); e.stopImmediatePropagation(); const t = b.dataset.avcpn, ok = () => toast("คัดลอกแล้ว : " + t.replace(/\n/g, " · ")), old = () => { const x = document.createElement("textarea"); x.value = t; x.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(x); x.select(); let y = false; try { y = document.execCommand("copy"); } catch (er) { } x.remove(); y ? ok() : toast("เบราว์เซอร์ไม่อนุญาตให้คัดลอก"); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, old); else old(); return; }
  const td = e.target.closest("#main td, #modalBox td"), s = td && getSelection(); if (s && !s.isCollapsed && String(s).trim() && (td.contains(s.anchorNode) || td.contains(s.focusNode))) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
{ const st = document.createElement("style"); st.textContent = ".avcpb{display:inline-flex;align-items:center;justify-content:center;width:26px;height:24px;margin-left:4px;padding:0;border:0;border-radius:6px;background:none;color:var(--mut,#607D8B);opacity:.35;cursor:pointer;vertical-align:-6px}tr:hover .avcpb{opacity:.9}.avcpb:hover,.avcpb:focus-visible{opacity:1;background:rgba(21,101,192,.12);color:#1565C0}.avt td,.avt td *{user-select:text;-webkit-user-select:text}"; document.head.appendChild(st); }
const avNsF = (ns) => avSeq(ns.slice().sort((a, b) => a - b), 1);   // เลขครบทุกเลข (Word / Excel)
const avNs = (ns) => avSeq(ns.slice().sort((a, b) => a - b));
function avTKeys(T, out) { for (const n of T) if (n.k && n.kids && n.kids.length && n.t !== "d") { out.push(n.k); avTKeys(n.kids, out); } return out; }
/* ช่วงวันที่ที่ตารางนับ (เว็บ per) : ผังเส้นเงินนับจนเงินในถังหมด ช่วงจึงอาจยาวกว่าตาราง ต้องเขียนกำกับ */
function avTRg(kind) { if (!(typeof perOn === "function" && perOn())) return ""; const L = avTRows(kind).map((x) => x.i).filter((i) => i >= 0 && DB.tx[i]); if (!L.length) return ""; let a = L[0], b = L[0]; L.forEach((i) => { if (DB.tx[i][1] < DB.tx[a][1]) a = i; if (DB.tx[i][1] > DB.tx[b][1]) b = i; }); return ` · นับ ${avDay(DB.tx[a][1])} – ${avDay(DB.tx[b][1])} ${infoI("ตารางนี้นับเฉพาะรายการในช่วงเปิดรับที่เลือก ; ผังเส้นเงินนับจนเงินในถังหมด จึงอาจนับช่วงยาวกว่าและยอดรวมมากกว่า")}`; }
function avTbl(kind) {
  const T = avTTree(kind), tot = T.reduce((t, g) => t + g.amt, 0), nn = T.reduce((t, g) => t + g.n, 0), O = AKV.to || (AKV.to = new Set());
  const PP = kind === "d" && !AKV.dgp ? T.flatMap((c) => c.kids) : T, np = new Set(PP.map((g) => g.k.split("|").pop())).size, na = new Set(PP.flatMap((g) => [...g.A.keys()])).size;
  const pre = kind === "d" ? avDW("ฉ.", "") : "ฟ.", tt = kind === "d" ? avDW("กรรมฉ้อโกง — ผู้บริจาคโอนเข้า (ตามไลน์กลุ่ม)", "ทุกรายการเงินเข้า (ยืนยันเป็นเงินบริจาคเฉพาะที่พบในไลน์)") : avDW("กรรมฟอกเงิน — โอนออกเข้าบัญชีบุคคล / นิติบุคคล + ถอนเงินสด", "เงินออก — โอนเข้าบัญชีบุคคล / นิติบุคคล + ถอนเงินสด");
  const pc = (v) => (tot ? ((v / tot) * 100).toFixed(1) + "%" : ""), ind = (d) => `style="padding-left:${6 + d * 20}px"`;
  const sw = kind === "d" ? `<span class="seg avtsw"><button class="chip sm${AKV.dgp ? "" : " on"}" data-avtm="c" title="แยกผู้บริจาคตามครั้งที่เปิดรับในไลน์กลุ่ม">ตามครั้งที่เปิดรับ</button><button class="chip sm${AKV.dgp ? " on" : ""}" data-avtm="p" title="รวมทุกครั้ง เป็นรายบุคคล">รายบุคคล</button></span>` : "";
  let h = `<div class="card avkbox avtb"><div class="avkst">${IC(kind === "d" ? "users" : "route", 16)} <b>${tt}</b><span class="muted">${fmt0(nn)} ครั้ง · ${kind === "d" && !AKV.dgp ? `${fmt0(T.length)} ครั้งเปิดรับ · ` : ""}${fmt0(np)} ราย ${fmt0(na)} บัญชี · <b>${avB(tot)}</b> บาท${avTRg(kind)}</span>${sw}
    ${avNL() ? `<span class="seg"><button class="chip sm on" data-avtv="g">รายบุคคล</button><button class="chip sm" data-avtv="x" title="ตารางรายรายการ — ค้นหา กรองทุกคอลัมน์ เรียง Excel แบบหน้าวิเคราะห์">รายรายการ</button></span>` : ""}<button class="ibx sm" data-avto="${kind}" title="คลี่ / ยุบทั้งหมด">${IC("more", 15)}</button><button class="ibx sm" data-avtw="${kind}" title="เอกสารประกอบ (Word) : สรุป + ยอดรายวัน + รายการครบทุกรายการ">${IC("doc", 15)}</button><button class="ibx sm" data-avtx="${kind}" title="Excel ตารางนี้ (ทุกระดับถึงรายการ)">${IC("xls", 15)}</button></div>
    <div class="avtw"><table class="avt" data-enh="1"><thead><tr><th>${kind === "d" ? "ผู้บริจาค" : "ผู้รับ"}</th><th>กรรมที่</th><th class="n">ครั้ง</th><th class="n">ยอด (บาท)</th><th class="n">%</th></tr></thead><tbody>`;
  const row = (n, d) => {
    const open = n.t !== "d" && O.has(n.k), tg = n.t === "d" ? IC("cal", 13) : `<span class="avtg">${open ? "▾" : "▸"}</span>`;
    const lab = n.t === "c" ? `<b>${esc(n.name)}</b> <span class="muted">${esc(avCut(n.sub, 300, 12))}</span> <span class="cppn avtcn">${fmt0(n.np)} ราย</span>`
      : n.t === "p" ? `<b>${esc(n.name)}</b>${n.na > 1 ? ` <span class="cppn" title="${esc([...n.A.keys()].join(" , "))} — รวมจากชื่อ / เลขบัญชี ยังไม่ยืนยันว่าเป็นคนเดียวกัน">${n.na} บัญชี</span>` : ` <small class="muted">${esc(n.acc1)}</small>`}${kind === "l" && n.ci != null && window.susC ? susC(n.ci) : ""}${kind === "l" && window.useMix ? useMix(n.ui).slice(0, 3).map((u) => useChip(u)).join("") : ""}${avCpB([n.name, ...(n.na > 1 ? n.A.keys() : [n.acc1])].join("\n"))}`
      : n.t === "a" ? `${esc(n.name)}${n.sub ? ` <small class="muted">${esc(n.sub)}</small>` : ""}${avCpB([n.sub, n.name].filter(Boolean).join("\n"))}` : esc(dTh(n.name));
    let r = `<tr class="avt${{ c: 0, p: 1, a: 2, d: 3 }[n.t]}" ${n.t === "d" ? `data-avtd="${n.is.join(",")}" title="ดูรายการ"` : `data-avtr="${esc(n.k)}"`}${n.col ? ` style="--c:${n.col}"` : ""}><td ${ind(d)}><span class="avtn">${tg}${lab}</span></td><td class="avtk">${pre}${esc(avNs(n.ns))}</td><td class="n">${fmt0(n.n)}</td><td class="n">${n.t === "d" ? avB(n.amt) : `<b>${avB(n.amt)}</b>`}</td><td class="n muted">${n.t === "d" ? "" : pc(n.amt)}</td></tr>`;
    if (open) for (const k of n.kids) r += row(k, d + 1);
    return r; };
  h += T.length ? T.map((n) => row(n, 0)).join("") : `<tr><td colspan="5" class="muted">ไม่มีรายการ</td></tr>`;
  return h + `</tbody>${T.length ? `<tfoot><tr><td>รวม ${fmt0(np)} ราย ${fmt0(na)} บัญชี</td><td></td><td class="n">${fmt0(nn)}</td><td class="n"><b>${avB(tot)}</b></td><td></td></tr></tfoot>` : ""}</table></div></div>`;
}
function avTDay(is) {
  const L = is.split(",").map(Number); if (L.length === 1) return txModal(L[0]);
  const P = avPot(), dn = new Map((P ? P.acts : []).map((a) => [a.i, "ฉ." + a.n]));
  openModal(`<h3>${esc(dTh(tlIso(DB.tx[L[0]][1], L[0]).slice(0, 10)))} · ${fmt0(L.length)} รายการ</h3><div class="tblwrap"><table><thead><tr><th>กรรมที่</th><th>เวลา</th><th>ผู้โอน</th><th>ผู้รับ</th><th class="n">ยอด (บาท)</th></tr></thead><tbody>${L.sort((a, b) => DB.tx[a][1] - DB.tx[b][1]).map((i) => { const r = DB.tx[i], inn = IN_K.includes(r[2]), c = r[4] != null ? DB.cps[r[4]] : null, cn = c ? `${cpN(r[4]) || ""} ${c[2] || ""} ${avAcc(c[0])}`.trim() : "ไม่ระบุ", me = (() => { const a = DB.accounts[r[0]]; return `${a.name || ""} ${a.bank} ${a.acc}`; })();
      return `<tr class="click" data-avt="${i}"><td>${dn.get(i) || (P && P.LN.has(i) ? "ฟ." + P.LN.get(i) : "")}</td><td>${esc(tlIso(r[1], i).slice(11))}</td><td>${esc(inn ? cn : me)}</td><td>${esc(inn ? me : cn)}</td><td class="n">${avB(r[3])}</td></tr>`; }).join("")}</tbody></table></div>`, "wide xw");
  const mb = $("#modalBox"); if (mb) mb.addEventListener("click", (e) => { const t = e.target.closest("[data-avt]"); if (t) txModal(+t.dataset.avt); });
}
function avTFlat(kind) {
  const T = avTTree(kind), pre = kind === "d" ? "ฉ." : "ฟ.", P = avPot(), nOf = (i) => (kind === "d" ? (P.acts.find((x) => x.i === i) || {}).n : P.LN.get(i));
  const R = [["ระดับ", "ครั้งที่เปิดรับ (ไลน์)", kind === "d" ? "ผู้บริจาค (รวมชื่อเดียวกัน)" : "ผู้รับ (รวมชื่อเดียวกัน)", "บัญชี", "ชื่อบัญชีตาม statement", "วันที่ / วันเวลา", "กรรมที่", "ครั้ง", "ยอด (บาท)"]];
  const walk = (n, cp, pn, ac, an) => {
    if (n.t === "c") { R.push(["ครั้งที่เปิดรับ", `${n.name} ${n.sub}`.trim(), "", "", "", "", pre + avNsF(n.ns), n.n, n.amt]); for (const k of n.kids) walk(k, `${n.name} ${n.sub}`.trim(), "", "", ""); return; }
    if (n.t === "p") { R.push(["บุคคล", cp, n.name, n.na > 1 ? [...n.A.keys()].join("\n\n") : n.acc1, "", "", pre + avNsF(n.ns), n.n, n.amt]);   /* หลายบัญชี = แสดงครบทุกเลข (ผู้ใช้สั่ง 21 ธ.ค. 69) */ for (const k of n.kids) walk(k, cp, n.name, n.acc1, ""); return; }
    if (n.t === "a") { R.push(["บัญชี", cp, pn, n.name, n.sub, "", pre + avNsF(n.ns), n.n, n.amt]); for (const k of n.kids) walk(k, cp, pn, n.name, n.sub); return; }
    R.push(["วัน", cp, pn, ac, an, n.name, pre + avNsF(n.ns), n.n, n.amt]);
    for (const i of n.is.slice().sort((x, y) => DB.tx[x][1] - DB.tx[y][1])) R.push(["รายการ", cp, pn, ac, an, tlIso(DB.tx[i][1], i), pre + nOf(i), 1, DB.tx[i][3]]); };
  for (const n of T) walk(n, "", "", "", "");
  return R;
}
/* เอกสารประกอบตารางกรรม (Word A4 แนวนอน) : สรุป + ยอดรายวัน + รายการครบทุกรายการ — ผู้ใช้สั่ง 10 ธ.ค. 69 "ตารางที่แสดงยอดละเอียดเป็นวัน ก็ให้มีเอกสารประกอบ" */
function avTDoc(kind) {
  if (typeof wpDocx !== "function" || typeof wT !== "function") return toast("ส่วนสร้างไฟล์ Word ยังไม่พร้อม");
  const R = avTFlat(kind).slice(1), P = avPot(), sc = avScope(), fr = kind === "d", W = 14838;
  const h1 = (t) => wP(t, { style: "Heading1" }), h2 = (t) => wP(wR(t, { b: 1, sz: 30, color: "00264D" }), { style: "Heading2", keep: 1 }), pp = (t, o) => wP(wR(t, o || {}), { after: 80 });
  const hd = (a) => ({ h: 1, cells: a.map((t) => ({ t })) }), num = (v) => ({ t: avB(v), align: "right" }), cn = (v) => ({ t: String(v), align: "center" });
  const IT = R.filter((r) => r[0] === "รายการ"), tot = IT.reduce((t, r) => t + r[8], 0), ttl = fr ? "ตารางกรรมฉ้อโกง — ผู้บริจาคโอนเข้าตามไลน์กลุ่ม" : "ตารางกรรมฟอกเงิน — โอนออกเข้าบัญชีบุคคล / นิติบุคคล และถอนเงินสด";
  if (!IT.length) return toast("ไม่มีรายการในช่วงที่เลือก");
  toast("กำลังสร้างไฟล์ Word…");
  let b = h1(ttl);
  b += pp(`บัญชีที่วิเคราะห์ : ${avName()}`, { sz: 28 });
  b += pp(`ช่วงที่วิเคราะห์ : ${sc ? `${sc.lab} (${dTh(sc.a)} – ${dTh(sc.b)})` : "-"}${P && P.Wn && P.Wn.length ? " · เฉพาะ " + P.Wn.map((w) => "ครั้งที่ " + w.no).join(", ") : ""}`, { sz: 28 });
  b += pp(`รวม ${fmt0(IT.length)} ครั้ง ${avB(tot)} บาท · 1 รายการ${fr ? "เงินเข้าที่ตรงกับสลิป / ข้อความแจ้งยอดในไลน์กลุ่ม" : "เงินออกเข้าบัญชีบุคคล / นิติบุคคล หรือถอนเงินสด"} = 1 กรรม เรียงเลขกรรมตามเวลา${fr ? "" : " (ไม่นับ บริจาค-สาธารณกุศลจริง / ค่าธรรมเนียม / ไม่ระบุคู่โอน)"}`, { sz: 28 });
  // 1. สรุป
  const S1 = R.filter((r) => r[0] === "ครั้งที่เปิดรับ" || r[0] === "บุคคล");
  b += h2("1. สรุป" + (fr && !AKV.dgp ? "ตามครั้งที่เปิดรับบริจาค และรายบุคคล" : "รายบุคคล (รวมบัญชีชื่อเดียวกัน)"));
  b += wT([900, 6400, 3000, 1900, 900, 1738], [hd(["ลำดับ", fr ? "ครั้งที่เปิดรับ / ผู้บริจาค" : "ผู้รับ", "บัญชี", "กรรมที่", "ครั้ง", "ยอด (บาท)"])].concat((() => { let k = 0; return S1.map((r) => (r[0] === "ครั้งที่เปิดรับ"
    ? { cells: [{ t: "", fill: "EEF3F8" }, { t: r[1], b: 1, fill: "EEF3F8" }, { t: "", fill: "EEF3F8" }, { t: r[6], fill: "EEF3F8" }, Object.assign(cn(r[7]), { fill: "EEF3F8", b: 1 }), Object.assign(num(r[8]), { fill: "EEF3F8", b: 1 })] }
    : { cells: [cn(++k), { t: r[2] }, { t: r[3] }, { t: r[6] }, cn(r[7]), num(r[8])] })); })()).concat([{ cells: [{ t: "" }, { t: "รวม", b: 1 }, { t: "" }, { t: "" }, Object.assign(cn(IT.length), { b: 1 }), Object.assign(num(tot), { b: 1 })] }]), { sz: 24 });
  // 2. ยอดรายวัน
  const D = new Map(); for (const r of IT) { const d = String(r[5]).slice(0, 10), v = D.get(d) || [0, 0, []]; v[0]++; v[1] += r[8]; v[2].push(r[6]); D.set(d, v); }
  b += h2("2. ยอดรายวัน");
  b += wT([900, 2600, 1300, 2200, 7838], [hd(["ลำดับ", "วันที่", "ครั้ง", "ยอด (บาท)", "กรรมที่"])].concat([...D].sort((x, y) => (x[0] < y[0] ? -1 : 1)).map(([d, v], i) => ({ cells: [cn(i + 1), { t: dTh(d) }, cn(v[0]), num(v[1]), { t: v[2].join(", ") }] })))
    .concat([{ cells: [{ t: "" }, { t: `รวม ${fmt0(D.size)} วัน`, b: 1 }, Object.assign(cn(IT.length), { b: 1 }), Object.assign(num(tot), { b: 1 }), { t: "" }] }]), { sz: 24 });
  // 3. รายการครบทุกรายการ เรียงตามเวลา
  const L3 = IT.slice().sort((x, y) => (String(x[5]) < String(y[5]) ? -1 : String(x[5]) > String(y[5]) ? 1 : 0));
  b += h2("3. รายการเรียงตามเวลา (ครบทุกรายการ)");
  b += wT(fr ? [800, 1100, 2300, 3900, 2900, 2238, 1600] : [800, 1100, 2300, 4600, 4438, 1600], [hd(fr ? ["ลำดับ", "กรรมที่", "วันเวลา", "ผู้โอน (ชื่อบัญชีตาม statement)", "ธนาคาร / เลขบัญชี", "ครั้งที่เปิดรับ (ไลน์)", "ยอด (บาท)"] : ["ลำดับ", "กรรมที่", "วันเวลา", "ผู้รับ (ชื่อบัญชีตาม statement)", "ธนาคาร / เลขบัญชี", "ยอด (บาท)"])]
    .concat(L3.map((r, i) => ({ cells: [cn(i + 1), cn(r[6]), { t: String(r[5]).replace("T", " ") }, { t: r[4] || r[2] }, { t: r[3] }].concat(fr ? [{ t: String(r[1] || "").slice(0, 60) }] : []).concat([num(r[8])]) })))
    .concat([{ cells: [{ t: "" }, { t: "" }, { t: "รวม", b: 1 }, { t: `${fmt0(IT.length)} รายการ`, b: 1 }, { t: "" }].concat(fr ? [{ t: "" }] : []).concat([Object.assign(num(tot), { b: 1 })]) }]), { sz: 22 });
  b += h2("หมายเหตุ");
  b += pp("1) รวมบัญชีชื่อเดียวกันจากชื่อบัญชี / เลขบัญชี — ยังไม่ยืนยันว่าเป็นบุคคลเดียวกัน", { sz: 26 });
  b += pp(fr ? "2) การจับคู่กับสลิป / ข้อความในไลน์กลุ่มเป็นข้อมูลประกอบ ไม่ใช่การยืนยันเจตนาของผู้โอน" : "2) เงินที่ออกจากบัญชีนี้มีเงินอื่นปนอยู่ จึงนับเป็นรายการโอนออก ไม่ได้ระบุว่าเป็นเงินของผู้บริจาครายใด", { sz: 26 });
  b += pp(`3) ข้อมูลจาก statement ในระบบ ณ ${DB.made ? dTh(DB.made) + " " + String(DB.made).slice(11) + " น." : dTh(new Date().toISOString().slice(0, 10))} — พนักงานสอบสวนตรวจทานก่อนใช้ประกอบสำนวน`, { sz: 26 });
  if (window.sigDocx && window.sigMaker) b += sigDocx([sigMaker("ผู้จัดทำ")], W, 28);
  download2(fName([fr ? "เอกสารประกอบ ตารางกรรมฉ้อโกง" : "เอกสารประกอบ ตารางกรรมฟอกเงิน", avName(), sc ? sc.lab : ""], "docx", sc ? fRange(sc.a, sc.b) : ""), wpDocx(b, [], ttl));
}
function avTXls(kind) {                                                 // แบบ Pv out ของไฟล์สรุปรวม (ผู้ใช้สั่ง 10 ธ.ค. 69) : สรุป (หัวกลุ่ม) / Pv (All) รายบัญชี / DB รายการ / เงื่อนไข
  const F_ = avTFlat(kind), H = F_[0], R = F_.slice(1), fr = kind === "d", sc = avScope(), who = fr ? "ผู้บริจาค" : "ผู้รับ";
  const IT = R.filter((r) => r[0] === "รายการ"); if (!IT.length) return toast("ไม่มีรายการในช่วงที่เลือก");
  const tot = IT.reduce((t, r) => t + r[8], 0), cnt = IT.length;
  const xs = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) + 25569 : ""; };
  // 1) สรุป : ครั้งที่เปิดรับ / บุคคล / บัญชี (หัวกลุ่ม) — ไม่รวมแถวรายวัน / รายการ
  const S1 = [["ระดับ", H[1], H[2], H[3], H[4], H[6], H[7], H[8], "% ของยอดรวม"]], RK = ["n"];
  S1.push(["ผลรวมตามตัวกรอง", "", "", "", "", "", cnt, tot, tot ? 1 : 0]); RK.push("t");
  for (const r of R) { if (!/^(ครั้งที่เปิดรับ|บุคคล|บัญชี)$/.test(r[0])) continue; S1.push([r[0], r[1], r[2], String(r[3] || "").replace(/\n\n/g, " , "), r[4], r[6], r[7], r[8], tot ? r[8] / tot : 0]); RK.push(r[0] === "ครั้งที่เปิดรับ" ? "g" : r[0] === "บุคคล" ? "b" : "n"); }
  // 2) Pv (All) : 1 แถว = 1 บัญชี (รวมทุกครั้งที่เปิดรับ) + กลุ่มชื่อเหมือน/คล้าย
  const AG = new Map(); for (const r of IT) { const k = r[3] + "|" + r[4]; let o = AG.get(k); if (!o) AG.set(k, (o = { ac: r[3], nm: r[4] || r[2], pn: r[2], cps: new Set(), n: 0, v: 0, lo: "", hi: "", ks: [] })); o.n++; o.v += r[8]; if (r[1]) o.cps.add(r[1]); const d = String(r[5]); if (!o.lo || d < o.lo) o.lo = d; if (!o.hi || d > o.hi) o.hi = d; o.ks.push(r[6]); }
  const PN = new Map(); for (const o of AG.values()) { const g = PN.get(o.pn) || { v: 0, n: 0 }; g.v += o.v; g.n++; PN.set(o.pn, g); }
  const pOrd = [...PN.entries()].sort((a, b) => b[1].v - a[1].v).map((x) => x[0]), code = new Map(pOrd.map((p, i) => [p, "G" + String(i + 1).padStart(4, "0")]));
  const A2 = [...AG.values()].sort((a, b) => pOrd.indexOf(a.pn) - pOrd.indexOf(b.pn) || b.v - a.v);
  const P2 = [["บัญชี" + who, "ชื่อบัญชีตาม statement", "ครั้งที่เปิดรับ (ไลน์)", "จำนวนครั้ง", "ยอดรวม (บาท)", "% ของยอดรวม", "วันที่ครั้งแรก", "วันที่ครั้งล่าสุด", "กรรมที่", "กลุ่มชื่อเหมือน/คล้าย"],
    ["ผลรวมตามตัวกรอง", `(ทั้งหมด ${fmt0(A2.length)} บัญชี ยอด ${fmt(tot)})`, "", cnt, tot, tot ? 1 : 0, "", "", "", ""]];
  for (const o of A2) { const g = PN.get(o.pn); P2.push([o.ac, o.nm, [...o.cps].join(" ; "), o.n, o.v, tot ? o.v / tot : 0, xs(o.lo), xs(o.hi), o.ks.join(", "), `${code.get(o.pn)} ${o.pn}${g.n > 1 ? ` (ชื่อเหมือน/คล้าย ${g.n} บัญชี รวม ${fmt(g.v)})` : ""}`]); }
  // 3) DB : ทุกรายการ
  const D3 = [["กรรมที่", "วันเวลา", "วันที่", "ครั้งที่เปิดรับ (ไลน์)", who + " (รวมชื่อเดียวกัน)", "บัญชี", "ชื่อบัญชีตาม statement", "ยอด (บาท)", "กลุ่มชื่อเหมือน/คล้าย"]];
  for (const r of IT) D3.push([r[6], r[5], xs(r[5]), r[1], r[2], r[3], r[4] || r[2], r[8], `${code.get(r[2])} ${r[2]}`]);
  const nm = fr ? "กรรมฉ้อโกง" : "กรรมฟอกเงิน";
  const SH = [{ name: `สรุป ${nm}`, rows: S1, widths: [16, 34, 34, 24, 34, 22, 9, 16, 11], fmt: { r: RK, fz: [1, 2], k: ["s", "s", "s", "s", "s", "s", "i", "m", "p"] } },
    { name: "Pv (All) รายบัญชี", rows: P2, widths: [24, 36, 34, 11, 16, 11, 13, 13, 30, 50], fmt: { r: ["n", "t"], fz: [1, 2], k: ["s", "s", "s", "i", "m", "p", "d", "d", "s", "s"] } },
    { name: "DB (รายการ)", rows: D3, widths: [10, 20, 12, 34, 34, 24, 34, 16, 46], fmt: { fz: [0, 1], k: ["s", "s", "d", "s", "s", "s", "s", "m", "s"] } },
    { name: "เงื่อนไข", rows: [["หัวข้อ", "รายละเอียด"], ["ข้อมูล", fr ? "กรรมฉ้อโกง — ผู้บริจาคโอนเข้าตามไลน์กลุ่ม" : "กรรมฟอกเงิน — โอนออกเข้าบัญชีบุคคล / นิติบุคคล และถอนเงินสด (ไม่นับบริจาคจริง ค่าธรรมเนียม ไม่ระบุคู่โอน)"], ["บัญชีที่วิเคราะห์", avName()], ["ช่วง", sc ? sc.lab : ""],
      ["ชีต", "สรุป = ครั้งที่เปิดรับ (ฟ้า) / บุคคล (ตัวหนา) / บัญชี · Pv (All) = 1 แถว 1 บัญชี แถว 2 = ผลรวม · DB = ทุกรายการ ใช้ทำ PivotTable ได้"], ["หมายเหตุ", "รวมบัญชีชื่อเดียวกันจากชื่อ / เลขบัญชี — ยังไม่ยืนยันว่าเป็นคนเดียวกัน"]], widths: [18, 120] }];
  download2(fName([fr ? "ตารางกรรมฉ้อโกง ผู้บริจาคตามไลน์" + (AKV.dgp ? " รายบุคคล" : " แยกตามครั้งที่เปิดรับ") : "ตารางกรรมฟอกเงิน โอนออกบุคคล-นิติบุคคล", avName(), sc ? sc.lab : "", "แบบ Pv out"], "xlsx", sc ? fRange(sc.a, sc.b) : ""), xlsxBook(SH));
}
/* ---------- เลือกได้หลายกรรมฉ้อโกง + หลายเหตุการณ์ (ผู้ใช้สั่ง 10 ธ.ค. 69) ----------
   ที่เลือก = กรรมที่ติ๊ก ∪ ทุกกรรมของเหตุการณ์ที่เลือก ; ไม่ได้เลือก = ทุกกรรมในช่วง
   ช่วงเงินออก = ช่วงของเหตุการณ์ที่เลือก (เริ่มเปิดรับครั้งนั้น ถึงก่อนครั้งถัดไป ตัดที่ช่วงรวม) ; เลือกรายกรรม = ช่วงของเหตุการณ์ของกรรมนั้น
   เลขกรรมฟอกเงิน ฟ. = เลขเดียวตลอดช่วงรวม (ไม่เปลี่ยนตามที่เลือก) */
/* ---------- ทุกเส้นเงินตามเวลา + ตารางรายรายการ (ผู้ใช้สั่ง 10 ธ.ค. 69 "ชาร์ตแยกเส้นเงินทุกเส้นตามเวลา … ตารางแบบเดียวกับหน้าวิเคราะห์เส้นเงิน") ---------- */
function avSeqIdx() { const P = avPot(); if (!P) return []; const m = AKV.sqm || "a"; return (m !== "l" ? P.acts.map((a) => a.i) : []).concat(m !== "d" ? P.LO : []); }
function avTagOf() { const P = avPot(), dn = new Map(P ? P.acts.map((a) => [a.i, a.n]) : []); return (i) => (dn.has(i) ? "ฉ." + dn.get(i) : P && P.LN.has(i) ? "ฟ." + P.LN.get(i) : ""); }
function avSeqH(W) {
  const P = avPot(), I = avSeqIdx(), m = AKV.sqm || "a";
  const sw = `<span class="seg">${[["a", "ทั้งหมด"], ["d", "ผู้บริจาคโอนเข้า"], ["l", "โอนออก"]].map(([k, t]) => `<button class="chip sm${m === k ? " on" : ""}" data-avsqm="${k}">${t}</button>`).join("")}</span>`;
  if (!P || !I.length || typeof sqSvg !== "function") return `<div class="card avkbox"><div class="avkst avnst">${sw}</div><p class="muted">ไม่มีรายการในช่วงที่เลือก</p></div>`;
  const rows = sqRows(I), n = rows.length, per = typeof SQ_PER !== "undefined" ? SQ_PER : 120, pages = Math.ceil(n / per), pg = Math.max(0, Math.min(AKV.sqp || 0, pages - 1)), part = rows.slice(pg * per, (pg + 1) * per); AKV.sqp = pg;
  const L = sqLanes(part, Math.max(300, W), (p) => (p.ai === AKV.ai ? 0 : -1)), tot = rows.reduce((t, i) => t + DB.tx[i][3], 0);
  const pager = pages > 1 ? `<button class="chip sm" data-avsqp="-1"${pg ? "" : " disabled"} aria-label="หน้าก่อน">‹</button><span class="muted">${fmt0(pg * per + 1)}–${fmt0(pg * per + part.length)}</span><button class="chip sm" data-avsqp="1"${pg < pages - 1 ? "" : " disabled"} aria-label="หน้าถัดไป">›</button>` : "";
  return `<div class="card avkbox avfsc"><div class="avkst avnst">${sw}<span class="muted"><b>${fmt0(n)}</b> รายการ${typeof perOn === "function" && perOn() ? " รวมทุกทอด" : ` · ${avB(tot)} บาท`}</span>${infoI("1 ลูกศร = 1 รายการจริง เรียงบนลงล่างตามเวลา · เลนละ 1 บัญชี (บัญชีที่วิเคราะห์อยู่ซ้าย) · ฉ. = กรรมฉ้อโกง (ผู้บริจาคโอนเข้า) ฟ. = กรรมฟอกเงิน (โอนออกเข้าบัญชีบุคคล / นิติบุคคล และถอนเงินสด) · กดลูกศร = รายการก่อน-หลังของรายการนั้น · เงินเข้าอื่นและเงินออกที่ไม่นับเป็นกรรมไม่แสดง")}<span class="avnsr">${pager}${avTools(1)}</span></div>${avHow("seq")}<div class="avkch1 avsq">${sqSvg(part, L, { tag: avTagOf() })}</div></div>`;
}
function avFlatMount(box, kind) {                                       // ตารางรายรายการ (ธีมและตัวกรองเดียวกับตารางหน้าวิเคราะห์)
  const P = avPot(), fr = kind === "d", tag = avTagOf(), A = DB.accounts[AKV.ai], me = `${A.name || ""}`.trim(), meS = `${A.bank} ${A.acc}`;
  const R = (fr ? P.acts.map((a) => a.i) : P.LO.slice()).map((i) => { const r = DB.tx[i], c = r[4] != null ? DB.cps[r[4]] : null, a = fr ? P.acts.find((x) => x.i === i) : null;
    return { i, k: tag(i), no: +(tag(i).slice(2)) || 0, t: r[1], iso: tlIso(r[1], i), nm: c ? cpN(r[4]) || "" : "", ac: c ? `${c[2] || ""} ${avAcc(c[0])}`.trim() : "", g: c ? avGL(c[3]) : "", gc: c ? cpCol(r[4]) : "#90A4AE", amt: r[3], ch: txCh(i),
      ev: a && a.cp ? `ครั้งที่ ${a.cp.no}` : "", evt: a && a.cp ? a.cp.title : "", ck: a && a.ln && AV_CHK[a.ln[7]] ? AV_CHK[a.ln[7]][1] : "" }; });
  const cp = (r) => `<span class="gbar" style="--c:${r.gc}"></span><b>${esc(r.nm || "ไม่ระบุ")}</b> <small class="muted">${esc(r.ac)}</small>${avCpB([r.nm, r.ac].filter(Boolean).join("\n"))}`, own = `<b>${esc(me)}</b> <small class="muted">${esc(meS)}</small>`;
  const sc = avScope(), sw = `<span class="seg xtch"><button class="chip sm" data-avtv="g">รายบุคคล</button><button class="chip sm on" data-avtv="x">รายรายการ</button></span>`;
  box.innerHTML = `<div class="card avkbox avtb"><div id="avFx"></div></div>`;
  xtMount($("#avFx"), { id: "avf" + kind, title: fr ? "กรรมฉ้อโกง — ผู้บริจาคโอนเข้า" : "กรรมฟอกเงิน — โอนออก", ph: "ค้นหาชื่อ / เลขบัญชี / ยอด", rows: R, sort0: [[0, 1]], barX: sw,
    xl: () => [fr ? "กรรมฉ้อโกง รายรายการ" : "กรรมฟอกเงิน รายรายการ", avName(), sc ? sc.lab : ""], xlr: sc ? fRange(sc.a, sc.b) : "",
    search: (r) => `${r.k} ${r.nm} ${r.ac} ${r.g} ${r.ev} ${r.evt} ${r.amt} ${r.iso}`,
    cols: [["กรรมที่", (r) => r.no, "n", (r) => `<b>${r.k}</b>`], ["วันเวลา", (r) => r.iso, "d", (r) => esc(avDT(r.t, r.i))],
      ["ผู้โอน", (r) => (fr ? r.nm : me), "t", (r) => (fr ? cp(r) : own)], ["ผู้รับ", (r) => (fr ? me : r.nm), "t", (r) => (fr ? own : cp(r))],
      ["ยอดเงิน", (r) => r.amt, "a", (r) => `<span class="${fr ? "amt-in" : "amt-out"}">${avB(r.amt)}</span>`]]
      .concat(fr ? [["ครั้งที่เปิดรับ", (r) => r.ev, "t", (r) => `<span title="${esc(r.evt)}">${esc(r.ev)}</span>`], ["ตรวจชื่อ", (r) => r.ck, "t"]] : [["กลุ่มผู้รับ", (r) => r.g, "t", (r) => gTag(r.gc, r.g)], ...(window.useCol ? useCol((r) => r.i) : [])])
      .concat([["ช่องทาง", (r) => r.ch, "t"], ["เลขบัญชีคู่โอน", (r) => r.ac, "t", null, "xl"]]),
    facets: fr ? [["ev", "ครั้งที่เปิดรับ", (r) => r.ev], ["ck", "ตรวจชื่อ", (r) => r.ck]] : [["g", "กลุ่มผู้รับ", (r) => r.g], ["nm", "ผู้รับ", (r) => r.nm]],
    rowAttr: (r) => `data-avfi="${r.i}" class="click"`, lims: [50, 100, 0] });
}
function avSelN() { const C = AKV.cps || new Set(); if (!C.size && !AKV.sel.length) return null; const S = new Set(AKV.sel); for (const a of AKC.acts || []) if (a.cp && C.has(a.cp.no)) S.add(a.n); return S; }
function avSelW(sc) {
  const C = AKV.cps || new Set(); if (!C.size && !AKV.sel.length) return null;
  const nos = new Set(C);
  if (!C.size) for (const n of AKV.sel) { const a = AKC.acts[n - 1]; if (a && a.cp && avScopes().some((x) => x.k === "c" + a.cp.no)) nos.add(a.cp.no); else if (a && avAllM()) { const q = avScopes().filter((x) => x.k !== "all" && a.t >= x.t0 && a.t <= x.t1).pop(); if (!q) return null; nos.add(+q.k.slice(1)); } else return null; }
  const S = avScopes();
  return [...nos].map((no) => S.find((x) => x.k === "c" + no)).filter(Boolean).map((x) => ({ t0: Math.max(x.t0, sc.t0), t1: Math.min(x.t1, sc.t1), no: x.cp, a: x.a, b: x.b }))
    .filter((w) => w.t0 <= w.t1).sort((a, b) => a.t0 - b.t0);
}
function avTrList() {                                                    // กรรมที่ไล่แบบเรียงกรรม (ไม่เกิน AV_SELMAX)
  if (!avPotOn()) return AKV.sel;
  const sc = avScope(), N = avSelN(); let L = N ? [...N] : (AKC.acts || []).filter((a) => !sc || (a.t >= sc.t0 && a.t <= sc.t1)).map((a) => a.n);
  L.sort((a, b) => a - b); AKC.trCut = L.length > AV_SELMAX ? L.length : 0; return L.slice(0, AV_SELMAX);
}
function avPot() {
  const sc = avScope(); if (!sc) return null;
  const ai = AKV.ai, Wn = avSelW(sc), selN = avSelN(), key = [ai, sc.k, Wn ? Wn.map((w) => w.t0 + "-" + w.t1).join(",") : "*", selN ? [...selN].sort((a, b) => a - b).join(",") : "*"].join("|");
  if (AKC.pot && AKC.pot.key === key) return AKC.pot;
  const inW = (t) => (Wn ? Wn.some((w) => t >= w.t0 && t <= w.t1) : t >= sc.t0 && t <= sc.t1);
  const span = Wn && Wn.length ? Object.assign({}, sc, { t0: Wn[0].t0, t1: Wn[Wn.length - 1].t1 }) : sc, contig = !Wn || Wn.every((w, k) => !k || w.t0 <= Wn[k - 1].t1 + 1);
  let bal = trOpen()[ai] || 0, B0 = null;
  for (const i of txOfAcc(ai).slice().sort((p, q) => DB.tx[p][1] - DB.tx[q][1] || p - q)) { const r = DB.tx[i]; if (r[1] > span.t1) break; if (r[1] >= span.t0 && B0 == null) B0 = bal; bal += IN_K.includes(r[2]) ? r[3] : -r[3]; }
  if (B0 == null) B0 = bal;
  const W0 = avWin(ai, sc), all = AKC.acts.filter((a) => a.t >= sc.t0 && a.t <= sc.t1), dset = new Set(all.map((a) => a.i));
  const acts = selN ? all.filter((a) => selN.has(a.n)) : all.filter((a) => inW(a.t)), aset = new Set(acts.map((a) => a.i));
  const od = all.filter((a) => inW(a.t) && !aset.has(a.i));              // ผู้บริจาคในช่วงเดียวกันที่ไม่ได้เลือก
  const ins = W0.ins.filter((i) => inW(DB.tx[i][1])), outs = W0.outs.filter((i) => inW(DB.tx[i][1]));
  const oth = ins.filter((i) => !dset.has(i)), sum = (a) => a.reduce((t, i) => t + DB.tx[i][3], 0);
  const LOall = W0.outs.filter((i) => avLK(i) === "L").sort((p, q) => DB.tx[p][1] - DB.tx[q][1] || p - q), LN = new Map(); LOall.forEach((i, k) => LN.set(i, k + 1));
  const LO = LOall.filter((i) => inW(DB.tx[i][1])), EX = {};
  for (const i of outs) { const k = avLK(i); if (k !== "L") (EX[k] || (EX[k] = [])).push(i); }
  const groups = avOutG(LO, { inCp: W0.inCp, donorT: acts.map((a) => a.t).sort((x, y) => x - y) });
  const byC = new Map(); for (const a of acts) { const k = a.cp ? a.cp.no : 0; if (!byC.has(k)) byC.set(k, []); byC.get(k).push(a); }
  return (AKC.pot = { key, sc, span, Wn, contig, B0, B1: bal, acts, D: acts.reduce((t, a) => t + a.amt, 0), od, OD: od.reduce((t, a) => t + a.amt, 0), oth, O: sum(oth), outs, OUT: sum(outs), LO, LOUT: sum(LO), LN, LNN: LOall.length, EX, groups, byC });
}
function avPotKids(n, G, depth, sc) {
  let show = G;
  if (G.length > AV_MAX && !AKV.all.has(n.key) && !AKV.fall) { const keep = G.filter((g, i) => i < AV_MAX - 1 || avHp(g)), rest = G.filter((g) => !keep.includes(g));
    show = keep.concat([{ dk: "_more", more: 1, nG: rest.length, amt: rest.reduce((t, g) => t + g.amt, 0), n: rest.reduce((t, g) => t + g.n, 0), txs: rest.flatMap((g) => g.txs), name: `อีก ${fmt0(rest.length)} ราย (ยอดน้อยกว่า)`, sub: "", kind: "more", col: "#90A4AE", ring: "#B0BEC5", st: "", gl: "", flags: [] }]); }
  if (AKV.so === "d") show = show.filter((g) => !g.more).sort((a, b) => a.f - b.f || b.amt - a.amt).concat(show.filter((g) => g.more));
  n.kids = show.map((g, j) => { const c = Object.assign({}, g, { key: n.key + ">" + g.dk, depth: depth + 1, pkey: n.key, kids: [], par: n });
    const fl = (g.flags || []).filter((f) => !/^มี statement|^รับ \d/.test(f));
    c.lab = g.more ? [[`อีก ${fmt0(g.nG)} ราย · ${fmt0(g.n)} รายการ`, "t"]] : [[`อันดับ ${G.indexOf(g) + 1} · ${fmt0(g.n)} ครั้ง`, "t"], [`${avDay(g.f)}${avDay(g.l) !== avDay(g.f) ? " – " + avDay(g.l) : ""}`, ""]].concat(fl.slice(0, 2).map((f) => [f, "w"]));
    c.next = !g.more && g.dai >= 0 && depth < 6 ? avOutG(avWin(g.dai, sc).outs, Object.assign(avWin(g.dai, sc), { donorT: null })) : [];
    if (c.next.length && typeof hpSt === "function" && c.next.some((x) => hpSt(x.txs).st)) c.hpv = "via";
    if (c.next.length && avOpen(c)) avPotKids(c, c.next, depth + 1, sc);
    return c; });
  return n;
}
function avPotTree() {
  const P = avPot(); if (!P) return { main: { kids: [] }, send: [], sel: [] };
  const a = DB.accounts[AKV.ai], main = avMk("a" + AKV.ai, a.name || a.acc, `${a.bank} ${a.acc}`, a.acc, a.g, 1);
  Object.assign(main, { key: "m", depth: 1, main: 1, ring: AV_MAIN, kids: [], extra: P.contig ? [`ยกมา ${avB(P.B0)} · เงินเข้า ${avB(P.D + P.OD + P.O)}`, `เงินออก ${avB(P.OUT)} · คงเหลือ ${avB(P.B1)}`] : [`เงินเข้า ${avB(P.D + P.OD + P.O)} · เงินออก ${avB(P.OUT)}`, "ช่วงที่เลือกไม่ต่อเนื่อง"] });
  const send = [], d8 = (t) => avDay(t);
  for (const [no, as] of [...P.byC].sort((x, y) => evOrd(x[0]) - evOrd(y[0]))) { const c = as[0].cp;
    send.push({ key: "s:c" + no, dk: "s:c" + no, send: 1, name: c ? `ครั้งที่ ${no} ${c.title}${c.oth ? " (ประกาศบัญชีอื่น แต่โอนเข้าบัญชีนี้)" : ""}` : avDW("ผู้บริจาคตามไลน์", AKC.L ? AV_NOLN : "เงินเข้าบัญชีนี้"), sub: `${avDW("ผู้บริจาคตามไลน์", "เงินเข้า")} ${fmt0(as.length)} ครั้ง`, kind: "per", col: AV_IN, ring: AV_IN, tag: avAllM() && !c ? "(ยังไม่ยืนยันว่าเป็นเงินบริจาค)" : "(ผู้บริจาค — นับเป็นกรรม)", th: "", su: null, kids: [], acts: as, txs: as.map((x) => x.i), amt: as.reduce((t, x) => t + x.amt, 0),
      lab: [[`กรรมที่ ${avSeq(as.map((x) => x.n))}`, "t"], [`${fmt0(as.length)} ครั้ง · ${d8(as[0].t)}${as.length > 1 ? " – " + d8(as[as.length - 1].t) : ""}`, ""]] }); }
  if (P.od.length) send.push({ key: "s:d", dk: "s:d", send: 1, name: "ผู้บริจาคอื่นในช่วง (ไม่ได้เลือก)", sub: `${fmt0(P.od.length)} ครั้ง`, kind: "per", col: "#FFCC80", ring: "#FFCC80", ec: "#FFCC80", tag: "(กรรมที่ไม่ได้เลือก)", th: "", su: null, kids: [], acts: P.od, txs: P.od.map((x) => x.i), amt: P.OD, lab: [[`กรรมที่ ${avSeq(P.od.map((x) => x.n))}`, "t"]] });
  if (P.oth.length) send.push({ key: "s:o", dk: "s:o", send: 1, name: "เงินเข้าอื่น (แยกที่มาไม่ได้)", sub: `${fmt0(P.oth.length)} รายการ`, kind: "bank", col: "#90A4AE", ring: "#90A4AE", ec: "#90A4AE", tag: "(ไม่นับเป็นกรรม)", th: "", su: null, kids: [], txs: P.oth, amt: P.O, lab: [[`${fmt0(P.oth.length)} รายการ`, "t"]] });
  if (P.B0 > 0.005 && P.contig) send.push({ key: "s:b", dk: "s:b", send: 1, name: "ยอดยกมาต้นช่วง", sub: `ณ ${dTh(tlIso(P.span.t0).slice(0, 10))}`, kind: "bank", col: "#B0BEC5", ring: "#B0BEC5", ec: "#B0BEC5", tag: "(เงินในบัญชีก่อนช่วง)", th: "", su: null, kids: [], txs: [], amt: P.B0, lab: [["ยอดคงเหลือ", "t"]] });
  avPotKids(main, P.groups, 1, P.span);
  return { main, send, pot: P, sel: AKV.sel.map((n) => AKC.acts[n - 1]).filter(Boolean) };
}
function avTlPot(TR) {
  const rows = [], RI = new Map(), E = [], P = TR.pot, row = (k, n) => { if (!RI.has(k)) { RI.set(k, rows.length); rows.push(n); } return RI.get(k); };
  const sd = TR.send.filter((s) => s.acts);
  for (const s of sd) row(s.key, s); row("m", TR.main);
  const q = [TR.main]; let hid = 0;
  for (let i = 0; i < q.length; i++) for (const k of q[i].kids) { if (k.more) { hid += k.txs.length; continue; } row(k.dk, k); q.push(k); }
  for (const s of sd) for (const a of s.acts) E.push({ t: a.t, i: a.i, a: RI.get(s.key), b: RI.get("m"), amt: a.amt, full: a.amt, code: `(${a.n})`, c: AV_IN, hop: 0 });
  for (let i = 1; i < q.length; i++) { const k = q[i], pa = k.par.main ? RI.get("m") : RI.get(k.par.dk), c = k.par.main ? AV_MAIN : k.par.col;
    for (const t of k.txs) E.push({ t: DB.tx[t][1], i: t, a: pa, b: RI.get(k.dk), amt: DB.tx[t][3], full: DB.tx[t][3], code: "", c, hop: k.depth }); }
  E.sort((x, y) => x.t - y.t || x.hop - y.hop);
  return { rows, E, hid, note: P.oth.length ? `ไม่แสดงเงินเข้าอื่น ${fmt0(P.oth.length)} รายการ ${avB(P.O)} บาท (อยู่ใน Excel)` : "" };
}
function avOneH(one) { return `<div class="avkln"><div><b>กรรมที่ ${one.n}</b>${one.sn ? `<span class="muted">(รายการเงินเข้าที่ ${one.sn})</span>` : ""}<span>${esc(avDL(one.t, one.i))}</span><b>${avB(one.amt)} บาท</b><span>จาก ${esc(one.N[0])}${one.N[1] ? " · " + esc(one.N[1]) : ""}</span>${one.ln && AV_CHK[one.ln[7]] ? `<span style="color:${AV_CHK[one.ln[7]][2]}">${AV_CHK[one.ln[7]][0]} ${AV_CHK[one.ln[7]][1]}</span>` : ""}<button class="chip" data-avt="${one.i}">ดูรายการ</button>
    <span>${one.cp ? `${IC("chat", 14)} ไลน์กลุ่ม ครั้งที่ ${one.cp.no} — ${esc(one.cp.title)}` : ""}${one.ln && one.ln[5] ? ` · ${one.ln[4] ? "ชื่อในไลน์ " + esc(one.ln[4]) + " · " : ""}สลิป ${esc(one.ln[5])}${one.ln[6] ? ` · "${esc(avCut(one.ln[6], 320, 12))}"` : ""}` : ""}</span></div><small class="muted">ข้อมูลประกอบจากไลน์กลุ่ม ไม่ใช่การยืนยันเจตนา</small></div>`; }
function avPotHead(TR) {
  const P = TR.pot; if (!P) return `<div class="card avkhd"><p class="muted">ไม่มีช่วงเปิดรับบริจาคของบัญชีนี้</p></div>`;
  const sc = P.sc, ok = P.acts.filter((a) => a.ln && (a.ln[7] === "ok" || a.ln[7] === "acc")).length, cat = new Map();
  for (const g of P.groups) { const k = g.gl || g.name, v = cat.get(k) || [0, 0, 0, g.col]; v[0] += g.amt; v[1] += g.n; v[2]++; cat.set(k, v); }
  const seg = (k, t) => `<button class="chip${AKV.v === k ? " on" : ""}" data-avv="${k}">${t}</button>`, one = TR.sel.length === 1 ? TR.sel[0] : null;
  const xs = Object.keys(AV_XK).filter((k) => P.EX[k] && P.EX[k].length).map((k) => `${AV_XK[k]} ${avB(P.EX[k].reduce((t, i) => t + DB.tx[i][3], 0))} (${fmt0(P.EX[k].length)})`);
  let h = `<div class="card avkhd"><div class="avkhr"><div class="avkht avk2s"><span class="avks2 f"><small>กรรมฉ้อโกง</small><b>${fmt0(P.acts.length)} ครั้ง</b><span>${avB(P.D)} บาท</span><em>ผู้บริจาคโอนเข้า (ไลน์) · ✓ ${fmt0(ok)} · ⚠︎ ${fmt0(P.acts.length - ok)}</em></span><span class="avks2 l"><small>กรรมฟอกเงิน${P.LO.length < P.LNN ? ` (จาก ฟ.1–${P.LNN})` : ""}</small><b>${fmt0(P.LO.length)} ครั้ง</b><span>${avB(P.LOUT)} บาท</span><em>โอนออกเข้าบัญชีบุคคล / นิติบุคคล</em></span>${infoI(AV_LNOTE)}</div>
    <div class="avkhb">${typeof perOn === "function" && perOn() ? `<span class="seg"><button class="chip${AKV.pv !== "tr" ? " on" : ""}" data-avpv="pot" title="ขมวดรวมเงินออกของบัญชีในช่วง เป็นกล่องผู้รับที่นับเป็นกรรมฟอกเงิน">ขมวดก้อนฟอกเงิน</button><button class="chip${AKV.pv === "tr" ? " on" : ""}" data-avpv="tr" title="ไล่เงินของกรรมที่เลือกทีละทอดจนสุดสาย (แบบเรียงกรรม)">ไล่เรียงกรรมจนสุดสาย</button></span>` : `<span class="seg">${seg("both", "ผัง + Timeline")}${seg("ch", "ผัง")}${seg("tl", "Timeline")}</span>`}
    <button class="ibx sm" data-avexa title="คลี่ทุกบัญชีที่มี statement">${IC("more", 15)}</button><button class="ibx sm" data-avexc title="ยุบทั้งหมด">${IC("less", 15)}</button>
    <button class="ibx sm" data-avcp title="คัดลอกข้อความสรุป (ประกอบร่างฟ้อง)">${IC("copy", 15)}</button><button class="ibx sm" data-avx2 title="Excel ครบทุกรายการของช่วงนี้">${IC("xls", 15)}</button></div></div>
    <div class="avkpl">${IC("clock", 14)} ${P.Wn ? (P.Wn.length ? P.Wn.map((w) => `<b>ครั้งที่ ${w.no}</b> ${esc(dTh(tlIso(w.t0).slice(0, 10)))} – ${esc(dTh(tlIso(w.t1).slice(0, 10)))}`).join(" · ") : `<span class="muted">ไม่มีช่วงในช่วงรวมที่เลือก</span>`) : `<b>${esc(dTh(sc.a))} – ${esc(dTh(sc.b))}</b> <span class="muted">${esc(sc.lab)}</span>`}${avSelN() ? ` <span class="avsel">เลือก ${fmt0(P.acts.length)} กรรม</span>` : ""}</div>
    ${P.contig ? `<div class="avkpl">ยอดยกมา ${avB(P.B0)} + ผู้บริจาคที่เลือก <b>${avB(P.D)}</b> (${fmt0(P.acts.length)})${P.od.length ? ` + ผู้บริจาคอื่นในช่วง ${avB(P.OD)} (${fmt0(P.od.length)})` : ""} + เงินเข้าอื่น ${avB(P.O)} (${fmt0(P.oth.length)}) − เงินออก <b>${avB(P.OUT)}</b> (${fmt0(P.outs.length)}) = คงเหลือ ${avB(P.B1)}</div>` : `<div class="avkpl muted">ช่วงที่เลือกไม่ต่อเนื่อง จึงไม่แสดงยอดยกมา / คงเหลือ · เงินเข้า ${avB(P.D + P.OD + P.O)} · เงินออก ${avB(P.OUT)} (${fmt0(P.outs.length)})</div>`}
    <div class="avkpl">เงินออก = กรรมฟอกเงิน <b>${avB(P.LOUT)}</b> (${fmt0(P.LO.length)})${xs.length ? ` + ไม่นับ : ${esc(xs.join(" · "))}` : ""}</div>
    <div class="avkpl avkcats"><b>กรรมฟอกเงินไปที่</b>${[...cat].sort((x, y) => y[1][0] - x[1][0]).map(([k, v]) => `<span class="avkcat" style="--c:${v[3]}"><i></i>${esc(k)} <b>${avB(v[0])}</b> · ${fmt0(v[2])} ราย ${fmt0(v[1])} ครั้ง</span>`).join("")}</div>`;
  if (one) h += avOneH(one);
  return h + `<small class="muted">เงินที่ออกจากบัญชีนี้มีเงินอื่นปนอยู่ จึงขมวดรวมเป็นก้อนเดียว ไม่ไล่รายกรรม · กล่องผู้รับเรียงตามยอดเงิน · ข้อสังเกตในกล่องเป็นประเด็นให้ตรวจ ไม่ใช่ข้อสรุป</small></div>`;
}
function avPotXls() {
  const P = avPot(); if (!P) return;
  const own = (i) => { const a = DB.accounts[DB.tx[i][0]]; return `${a.name || ""} ${a.bank} ${a.acc}`; }, cp = (i) => { const c = DB.cps[DB.tx[i][4]]; return c ? [cpN(DB.tx[i][4]) || avGL(c[3]), `${c[2] || ""} ${avAcc(c[0])}`.trim(), avGL(c[3])] : ["ไม่ระบุคู่โอน", "", ""]; };
  const sh = [{ name: "จำนวนครั้งที่ฉ้อโกง", rows: [AV_AH, ...P.acts.map(avActRow)], widths: [8, 10, 34, 18, 32, 20, 14, 22, 14, 9, 44, 26, 18, 30, 40] }];
  sh.push({ name: "กรรมฟอกเงิน (โอนออกบุคคล-นิติบุคคล)", rows: [["กรรมฟอกเงินที่", "วันเวลา", "ผู้รับ", "ธนาคาร / เลขบัญชี", "กลุ่ม", "ยอด (บาท)"], ...P.LO.map((i) => [P.LN.get(i), tlIso(DB.tx[i][1], i), ...cp(i).slice(0, 2), cp(i)[2], DB.tx[i][3]])], widths: [10, 18, 34, 22, 22, 14] });
  sh.push({ name: "ผู้รับกรรมฟอกเงิน (ขมวดรวม)", rows: [["อันดับ", "ผู้รับ", "ธนาคาร / เลขบัญชี", "กลุ่ม", "มี statement", "ครั้ง", "ยอด (บาท)", "รายการแรก", "รายการล่าสุด", "ข้อสังเกตให้ตรวจ (ไม่ใช่ข้อสรุป)"], ...P.groups.map((g, j) => [j + 1, g.name, g.sub, g.gl, g.dai >= 0 ? "มี" : "", g.n, g.amt, tlIso(g.f), tlIso(g.l), (g.flags || []).join(" · ")])], widths: [7, 34, 22, 22, 9, 7, 14, 17, 17, 60] });
  sh.push({ name: "เงินออกทุกรายการในช่วง", rows: [["วันเวลา", "จากบัญชี", "ไปที่", "ธนาคาร / เลขบัญชี", "กลุ่ม", "ยอด (บาท)", "การนับ"], ...P.outs.slice().sort((x, y) => DB.tx[x][1] - DB.tx[y][1]).map((i) => [tlIso(DB.tx[i][1], i), own(i), ...cp(i).slice(0, 2), cp(i)[2], DB.tx[i][3], P.LN.has(i) ? `กรรมฟอกเงินที่ ${P.LN.get(i)}` : "ไม่นับ — " + AV_XK[avLK(i)]])], widths: [18, 36, 34, 22, 22, 14, 34] });
  const ex = [];
  for (const g of P.groups) if (g.dai >= 0) { const W = avWin(g.dai, P.sc); for (const i of W.outs) ex.push([g.name, tlIso(DB.tx[i][1], i), own(i), ...cp(i).slice(0, 2), cp(i)[2], DB.tx[i][3]]); }
  if (ex.length) sh.push({ name: "ทอดถัดไป (บัญชีที่มี statement)", rows: [["ผู้รับจากบัญชีที่วิเคราะห์", "วันเวลา", "จากบัญชี", "ไปที่", "ธนาคาร / เลขบัญชี", "กลุ่ม", "ยอด (บาท)"], ...ex], widths: [30, 18, 36, 34, 22, 22, 14] });
  sh.push({ name: "เงินเข้าอื่นในช่วง", rows: [["วันเวลา", "ผู้โอน", "ธนาคาร / เลขบัญชี", "กลุ่ม", "ยอด (บาท)"], ...P.oth.map((i) => [tlIso(DB.tx[i][1], i), ...cp(i).slice(0, 2), cp(i)[2], DB.tx[i][3]])], widths: [18, 34, 22, 22, 14] });
  sh.push({ name: "สรุปยอดในช่วง", rows: [["รายการ", "ยอด (บาท)", "ครั้ง"], ["ช่วงที่วิเคราะห์", `${P.sc.a} ถึง ${P.sc.b} (${P.sc.lab})`, ""], ["ยอดยกมาต้นช่วง", P.B0, ""], ["ผู้บริจาคโอนเข้า (กำหนดชัดจากไลน์) = จำนวนครั้งที่ฉ้อโกง", P.D, P.acts.length], ["เงินเข้าอื่น (แยกที่มาไม่ได้)", P.O, P.oth.length], ["เงินออกทั้งหมด", P.OUT, P.outs.length], ["  โอนออกเข้าบัญชีบุคคล / นิติบุคคล + ถอนเงินสด = จำนวนครั้งที่ฟอกเงิน", P.LOUT, P.LO.length], ...Object.keys(AV_XK).filter((k) => P.EX[k]).map((k) => ["  ไม่นับ — " + AV_XK[k], P.EX[k].reduce((t, i) => t + DB.tx[i][3], 0), P.EX[k].length]), ["คงเหลือสิ้นช่วง", P.B1, ""], [""], ["หมายเหตุ"], [AV_LNOTE]], widths: [60, 40, 10] });
  if (avNL() && typeof bqSheets === "function") { try { const D2 = bqData(); if (D2.acts.length) sh.push(...bqSheets(D2, bqCur())); } catch (e) { console.warn(e); } }   // ชีตไล่ถังเงิน (เฉพาะคดีกัน)
  download2(fName(["ไล่เงินเรียงกรรม ผู้บริจาคตามไลน์", avName(), P.sc.lab], "xlsx", fRange(P.sc.a, P.sc.b)), xlsxBook(sh));
}
function avPotText() {                                                   // ข้อความสรุป (ประกอบการร่างฟ้อง)
  const P = avPot(); if (!P) return;
  const a0 = DB.accounts[AKV.ai], acc = `${a0.name || ""} ธนาคาร ${a0.bank} เลขที่ ${a0.acc}`, L = [];
  L.push(`ระหว่างวันที่ ${dTh(P.sc.a)} ถึงวันที่ ${dTh(P.sc.b)} (${P.sc.lab}) มีผู้บริจาคโอนเงินเข้าบัญชี ${acc} ตามที่ปรากฏในไลน์กลุ่ม รวม ${fmt0(P.acts.length)} ครั้ง เป็นเงิน ${avB(P.D)} บาท ดังนี้`);
  for (const [no, as] of [...P.byC].sort((x, y) => evOrd(x[0]) - evOrd(y[0]))) { const c = as[0].cp; L.push(`  ${c ? `ครั้งที่ ${no} ${c.title}` : "ไม่ระบุครั้ง"} : ${fmt0(as.length)} ครั้ง ${avB(as.reduce((t, x) => t + x.amt, 0))} บาท`);
    for (const a of as) L.push(`    กรรมที่ ${a.n} วันที่ ${avDL(a.t, a.i)} ${a.N[0]}${a.N[1] ? " บัญชี " + a.N[1] : ""} โอน ${avB(a.amt)} บาท${a.ln && a.ln[7] && a.ln[7] !== "ok" ? ` (${AV_CHK[a.ln[7]][1]})` : ""}`); }
  L.push(`ในช่วงเดียวกัน บัญชีดังกล่าวมียอดยกมา ${avB(P.B0)} บาท และมีเงินเข้าอื่นที่แยกที่มาไม่ได้ ${fmt0(P.oth.length)} รายการ ${avB(P.O)} บาท เงินที่ออกจากบัญชีจึงมีเงินอื่นปนอยู่ ไม่อาจระบุได้ว่าส่วนใดเป็นเงินของผู้บริจาค`);
  L.push(`เงินออกจากบัญชีในช่วงดังกล่าว รวม ${fmt0(P.outs.length)} รายการ ${avB(P.OUT)} บาท คงเหลือสิ้นช่วง ${avB(P.B1)} บาท ในจำนวนนี้เป็นการโอนเข้าบัญชีบุคคล / นิติบุคคล และถอนเงินสด ${fmt0(P.LO.length)} ครั้ง ${avB(P.LOUT)} บาท (นับเป็นกรรมฟอกเงิน 1 รายการ = 1 กรรม)${Object.keys(AV_XK).filter((k) => P.EX[k]).map((k) => ` · ${AV_XK[k]} ${fmt0(P.EX[k].length)} รายการ ${avB(P.EX[k].reduce((t, i) => t + DB.tx[i][3], 0))} บาท (ไม่นับ)`).join("")} แยกตามผู้รับ (เรียงตามยอด) ดังนี้`);
  P.groups.forEach((g, j) => L.push(`  ${j + 1}. ${g.name}${g.sub ? " บัญชี " + g.sub : ""}${g.gl ? ` (${g.gl})` : ""} ${fmt0(g.n)} ครั้ง ${avB(g.amt)} บาท ระหว่าง ${dTh(tlIso(g.l).slice(0, 10)) === dTh(tlIso(g.f).slice(0, 10)) ? dTh(tlIso(g.f).slice(0, 10)) : dTh(tlIso(g.f).slice(0, 10)) + " – " + dTh(tlIso(g.l).slice(0, 10))}${g.flags && g.flags.length ? ` — ข้อสังเกต: ${g.flags.join(" ; ")}` : ""}`));
  L.push(""); L.push("หมายเหตุ: " + AV_LNOTE);
  const t = L.join("\n");
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("คัดลอกข้อความสรุปแล้ว"), () => download(fName(["สรุปผู้บริจาคตามไลน์และการใช้เงิน", avName()], "txt"), t, "text/plain"));
  else download(fName(["สรุปผู้บริจาคตามไลน์และการใช้เงิน", avName()], "txt"), t, "text/plain");
}

/* ---------- หน้าวิเคราะห์เส้นเงิน : เลือกดูกรรมรายเรื่อง / รายกรรม (ผู้ใช้เลือกภาพข้อเสนอ "แบบ ก" ปุ่มในริบบอน 10 ธ.ค. 69 ; เฉพาะเว็บที่ perOn + มีข้อมูลไลน์กลุ่ม) ----------
   F.ak = ["c6", "f12", "l30", …] : c = เรื่อง (ครั้งที่เปิดรับ) / f = กรรมฉ้อโกง ฉ. / l = กรรมฟอกเงิน ฟ. (เลขเดียวทั้งช่วงรวม)
   หน้าแสดงเฉพาะรายการของกรรมที่เลือก : ผู้บริจาคของเรื่อง / กรรมที่เลือก + กรรมฟอกเงินในช่วงของเรื่องนั้น (กติกาเดียวกับหน้าไล่เงินเรียงกรรม avPot) */
function akAi() { const L = DB.lineacts && DB.lineacts[0]; return L ? DB.accounts.findIndex((a) => dg(a.acc) === dg(L.acc)) : -1; }
function akOn() { return typeof perOn === "function" && perOn() && akAi() >= 0; }
var AKX = { key: "", R: null, C: null };
function akWith(cps, sel, fn) {                                         // คำนวณด้วยสถานะของหน้าไล่เงินเรียงกรรม (บัญชีไลน์ · ผู้บริจาคตามไลน์ · ช่วงรวม) แล้วคืนสถานะเดิม
  const sv = AKV, sc = AKC, ai = akAi();
  AKV = Object.assign({}, sv, { ai, m: "ln", sc: "span", sel: sel || [], cps: new Set(cps || []), q: "", g: "", big: 0, ln: 0, cp: 0 });
  AKC = sc && sc.ai === ai && sc.m === "ln" && sc.acts ? Object.assign({}, sc, { pot: null }) : { ai: -1 };
  try { avActs(ai); return fn(); } finally { AKV = sv; AKC = sc; }
}
function akCamps() {                                                    // ทุกเรื่องในช่วงรวม + จำนวนกรรม
  if (AKX.C) return AKX.C;
  return (AKX.C = akWith([], [], () => { const sc = avScope(), P0 = avPot(), out = [];
    for (const x of avScopes()) { if (!x.cp) continue; const c = AKC.CT.get(x.cp); AKV.cps = new Set([x.cp]); AKC.pot = null; const P = avPot(); if (!P.acts.length && !P.LO.length) continue;
      out.push({ no: x.cp, title: c ? c.title : "", a: tlIso(P.span.t0).slice(0, 10), b: tlIso(P.span.t1).slice(0, 10), nf: P.acts.length, D: P.D, nl: P.LO.length, L: P.LOUT }); }
    return { list: out, acts: AKC.acts.filter((a) => a.t >= sc.t0 && a.t <= sc.t1), LO: P0.LO.slice(), LN: P0.LN, lab: sc.lab }; }));
}
function akCalc() {
  const K = (F.ak || []).join(","); if (AKX.key === K && AKX.R) return AKX.R;
  const cps = [], fs = [], ls = []; for (const x of F.ak || []) { const n = +x.slice(1); (x[0] === "c" ? cps : x[0] === "f" ? fs : ls).push(n); }
  const R = akWith(cps, fs, () => { const idx = new Set(); let D = 0, nf = 0, L = 0, nl = 0;
    if (cps.length || fs.length) { const P = avPot(); P.acts.forEach((a) => idx.add(a.i)); P.LO.forEach((i) => idx.add(i)); D = P.D; nf = P.acts.length; L = P.LOUT; nl = P.LO.length; }
    if (ls.length) { const C = akCamps(), want = new Set(ls); for (const i of C.LO) if (want.has(C.LN.get(i)) && !idx.has(i)) { idx.add(i); L += DB.tx[i][3]; nl++; } }
    return { idx, D, nf, L, nl, cps, fs, ls }; });
  AKX.key = K; AKX.R = R; return R;
}
function akSet() { return F.ak && F.ak.length && akOn() ? akCalc().idx : null; }
function akLab(short) {
  const R = akCalc(), p = [];
  if (R.cps.length) p.push(R.cps.length > 3 ? `${R.cps.length} เรื่อง` : "ครั้งที่ " + R.cps.join(", "));
  if (R.fs.length) p.push(R.fs.length > 3 ? `ฉ. ${R.fs.length} กรรม` : R.fs.map((n) => "ฉ." + n).join(", "));
  if (R.ls.length) p.push(R.ls.length > 3 ? `ฟ. ${R.ls.length} กรรม` : R.ls.map((n) => "ฟ." + n).join(", "));
  return p.join(" · ");
}
/* ช่วงเวลาของกรรมที่เลือก = ช่วงของเรื่องนั้น ๆ → แถบเวลาในผัง และหน้าอื่น (pglink.js) ใช้ช่วงเดียวกัน (14 ธ.ค. 69) */
function akRng(list) {
  const C = akCamps(); let lo = "", hi = ""; const ext = (a, b) => { if (!lo || a < lo) lo = a; if (!hi || b > hi) hi = b; };
  for (const x of list || []) { const n = +x.slice(1); if (x[0] === "c") { const c = C.list.find((z) => z.no === n); if (c) ext(c.a, c.b); continue; }
    const i = x[0] === "f" ? (C.acts[n - 1] || {}).i : C.LO[n - 1]; if (i == null) continue; const d = tlIso(DB.tx[i][1], i).slice(0, 10), c = C.list.find((z) => z.a <= d && z.b >= d); if (c) ext(c.a, c.b); else ext(d, d); }
  return lo ? [lo < DB.lo ? DB.lo : lo, hi > DB.hi ? DB.hi : hi] : [DB.lo, DB.hi];
}
function akUse(list) {                                                  // ตั้งตัวกรองกรรม + ช่วงเวลาของเรื่องนั้น (ไม่วาดหน้าใหม่)
  const r0 = F.akr; F.ak = list && list.length ? list : null; AKX.key = "";
  if (F.ak) { F.accs = new Set([akAi()]); F.gx = new Set(); [F.from, F.to] = akRng(F.ak); F.akr = F.from + "|" + F.to; F.cpg = new Set(); F.cpa = new Set(); F.kinds = new Set(); F.q = ""; F.dn = null; F.chain = []; }
  else { if (r0 && r0 === F.from + "|" + F.to) { F.from = DB.lo; F.to = DB.hi; } F.akr = ""; }
}
function akApply(list) {
  FHIST.push(fSnap()); akUse(list);
  if (typeof ANA_UPD === "function" && ANA_UPD) ANA_UPD();
}
/* เลือกกรรมไว้ แล้วเปลี่ยนช่วงเวลา / ครั้งที่เปิดรับ / บัญชี : กรรมที่เลือกเปลี่ยนตาม ห้ามเหลือตัวกรองกรรมค้างจนไม่มีรายการ (14 ธ.ค. 69) */
function akGuard() {
  if (!F || !F.ak || !F.ak.length || !akOn()) return; const r = F.from + "|" + F.to, full = F.from <= DB.lo && F.to >= DB.hi, off = (t) => { F.ak = null; F.akr = ""; AKX.key = ""; if (typeof toast === "function") toast(t); };
  const g = DB.accounts[akAi()].g; if ((F.accs.size || (F.gx && F.gx.size)) && !F.accs.has(akAi()) && !(F.gx && F.gx.has(g))) return off("แสดงทุกรายการของบัญชีที่เลือก (เลิกเลือกกรรม)");
  if (r === F.akr) return; if (full) return off("แสดงทุกช่วงเวลา (เลิกเลือกกรรม)");
  const c = akCamps().list.find((x) => x.a === F.from && x.b === F.to); if (c) { F.ak = ["c" + c.no]; F.akr = r; AKX.key = ""; return; }
  if (!filterTx().length) off("ช่วงที่เลือกไม่มีกรรมที่เลือกไว้ — แสดงทุกรายการในช่วงนี้");
}
function akBar() {
  const h = document.getElementById("akBar"); if (!h) return;
  document.querySelectorAll("[data-akp]").forEach((b) => { const on = !!(F.ak && F.ak.some((x) => (b.dataset.akp === "c" ? x[0] === "c" : x[0] !== "c"))); b.classList.toggle("on", on); });
  if (!F.ak || !F.ak.length || !akOn()) { h.hidden = true; h.innerHTML = ""; return; }
  const R = akCalc(), C = akCamps(), one = F.ak.length === 1 ? F.ak[0] : "", t = one[0], n = +one.slice(1);
  let pv = "", nx = "";
  if (t === "c") { const L = C.list.map((x) => x.no), j = L.indexOf(n); pv = j > 0 ? "c" + L[j - 1] : ""; nx = j >= 0 && j < L.length - 1 ? "c" + L[j + 1] : ""; }
  if (t === "f") { pv = n > 1 ? "f" + (n - 1) : ""; nx = n < C.acts.length ? "f" + (n + 1) : ""; }
  if (t === "l") { pv = n > 1 ? "l" + (n - 1) : ""; nx = n < C.LO.length ? "l" + (n + 1) : ""; }
  const c1 = t === "c" ? C.list.find((x) => x.no === n) : null;
  const one1 = (t === "f" || t === "l") ? (() => { const i = t === "f" ? (C.acts[n - 1] || {}).i : C.LO[n - 1]; if (i == null) return ""; const r = DB.tx[i], c = r[4] != null ? DB.cps[r[4]] : null; return `<span>${esc(avDT(r[1], i))}</span><span>${esc(c ? `${cpN(r[4]) || ""} ${c[2] || ""} ${avAcc(c[0])}`.trim() : "")}</span><b>${avB(r[3])}</b><button class="chip sm" data-akt="${i}">ดูรายการ</button>`; })() : "";
  h.hidden = false;
  h.innerHTML = `<div class="akbar">${IC("tline", 15)}<b>${esc(akLab())}</b>${c1 ? `<span class="muted">${esc(avCut(c1.title, 260, 12))} · ${esc(dTh(c1.a))} – ${esc(dTh(c1.b))}</span>` : ""}${one1}
    ${R.nf ? `<span class="akf">ฉ. ${fmt0(R.nf)} ครั้ง ${avB(R.D)}</span>` : ""}${R.nl ? `<span class="akl">ฟ. ${fmt0(R.nl)} ครั้ง ${avB(R.L)}</span>` : ""}
    <span class="akbb">${pv ? `<button class="chip sm" data-akn="${pv}" title="ก่อนหน้า">‹ ${esc(pv[0] === "c" ? "ครั้งที่ " + pv.slice(1) : (pv[0] === "f" ? "ฉ." : "ฟ.") + pv.slice(1))}</button>` : ""}${nx ? `<button class="chip sm" data-akn="${nx}" title="ถัดไป">${esc(nx[0] === "c" ? "ครั้งที่ " + nx.slice(1) : (nx[0] === "f" ? "ฉ." : "ฟ.") + nx.slice(1))} ›</button>` : ""}
    <button class="chip sm" data-akp="${F.ak.some((x) => x[0] === "c") ? "c" : "a"}" title="เปลี่ยนที่เลือก">แก้ไข</button><button class="chip sm" data-akgo="1" title="เปิดหน้าไล่เงินเรียงกรรม ด้วยที่เลือกนี้">${IC("tline", 13)} ไล่เรียงกรรม</button><button class="ibx sm" data-akx="1" title="เลิกเลือกกรรม">✕</button></span></div>`;
}
function akPick(tab) {
  const C = akCamps(), S = new Set(F.ak || []); let T = tab === "a" ? "a" : "c", q = "";
  const paint = () => {
    const box = document.getElementById("akPk"); if (!box) return;
    const ql = q.trim().toLowerCase();
    let body = "";
    if (T === "c") body = `<table class="akpt"><thead><tr><th></th><th>เรื่อง (ครั้งที่เปิดรับในไลน์)</th><th>ช่วง</th><th class="n">ฉ้อโกง</th><th class="n">ฟอกเงิน</th></tr></thead><tbody>${C.list.map((x) => `<tr data-akc="c${x.no}" class="${S.has("c" + x.no) ? "on" : ""}"><td><input type="checkbox"${S.has("c" + x.no) ? " checked" : ""}></td><td><b>ครั้งที่ ${x.no}</b> ${esc(x.title)}</td><td class="muted">${esc(dTh(x.a))} – ${esc(dTh(x.b))}</td><td class="n akf">${fmt0(x.nf)} · ${avB(x.D)}</td><td class="n akl">${fmt0(x.nl)} · ${avB(x.L)}</td></tr>`).join("")}</tbody></table>`;
    else { const row = (k, lab, i, extra) => { const r = DB.tx[i], c = r[4] != null ? DB.cps[r[4]] : null, nm = c ? `${cpN(r[4]) || ""} ${c[2] || ""} ${avAcc(c[0])}`.trim() : ""; const s = `${lab} ${nm} ${avB(r[3])} ${r[3]} ${avD(r[1], i)} ${extra}`.toLowerCase();
        if (ql && !ql.split(/\s+/).every((w) => s.includes(w) || s.includes(w.replace(/^(ฉ|ฟ)\.?/, "$1.")))) return "";
        return `<tr data-akc="${k}" class="${S.has(k) ? "on" : ""}"><td><input type="checkbox"${S.has(k) ? " checked" : ""}></td><td><b class="${k[0] === "f" ? "akf" : "akl"}">${lab}</b></td><td class="muted">${esc(avDT(r[1], i))}</td><td>${esc(nm)}${extra ? ` <small class="muted">${esc(extra)}</small>` : ""}</td><td class="n">${avB(r[3])}</td></tr>`; };
      const F_ = C.acts.map((a) => row("f" + a.n, "ฉ." + a.n, a.i, a.cp ? `ครั้งที่ ${a.cp.no}` : "")).join(""), L_ = C.LO.map((i) => row("l" + C.LN.get(i), "ฟ." + C.LN.get(i), i, "")).join("");
      body = `<label class="akpq">${IC("search", 15)}<input id="akQ" type="search" placeholder="ค้นหา ฉ.12 / ฟ.30 / ชื่อ / ยอด / วันที่" value="${esc(q)}" autocomplete="off"></label>
        <table class="akpt"><thead><tr><th></th><th>กรรม</th><th>วันเวลา</th><th>ผู้โอน / ผู้รับ</th><th class="n">ยอด (บาท)</th></tr></thead><tbody>${F_ ? `<tr class="akh"><td colspan="5">กรรมฉ้อโกง — ผู้บริจาคโอนเข้า (${fmt0(C.acts.length)})</td></tr>` + F_ : ""}${L_ ? `<tr class="akh"><td colspan="5">กรรมฟอกเงิน — โอนออกเข้าบัญชีบุคคล / นิติบุคคล + ถอนเงินสด (${fmt0(C.LO.length)})</td></tr>` + L_ : ""}${!F_ && !L_ ? `<tr><td colspan="5" class="muted">ไม่พบ</td></tr>` : ""}</tbody></table>`; }
    box.innerHTML = `<div class="akph"><span class="seg"><button class="chip${T === "c" ? " on" : ""}" data-akt2="c">เรื่อง</button><button class="chip${T === "a" ? " on" : ""}" data-akt2="a">กรรมที่</button></span><span class="muted">${esc(C.lab)} · เลือกได้หลายรายการ</span><button class="ibx sm" data-close title="ปิด">✕</button></div>
      <div class="akpb">${body}</div>
      <div class="akpf"><span>เลือก <b>${fmt0(S.size)}</b></span><button class="chip" data-akclr="1">ล้าง</button><button class="chip on" data-akok="1">แสดงในชาร์ต</button></div>`;
    const qi = document.getElementById("akQ"); if (qi && document.activeElement !== qi && q) { qi.focus(); qi.setSelectionRange(q.length, q.length); }
  };
  openModal(`<div id="akPk" class="akpk"></div>`, "wide");
  paint();
  const mb = document.getElementById("modalBox");
  mb.onclick = (e) => { const b = (s) => e.target.closest(s); let x;
    if (b("[data-close]")) return closeModal();
    if ((x = b("[data-akt2]"))) { T = x.dataset.akt2; return paint(); }
    if ((x = b("tr[data-akc]"))) { const k = x.dataset.akc; S.has(k) ? S.delete(k) : S.add(k); return paint(); }
    if (b("[data-akclr]")) { S.clear(); return paint(); }
    if (b("[data-akok]")) { closeModal(); return akApply([...S].sort((p, q2) => (p[0] === q2[0] ? +p.slice(1) - +q2.slice(1) : p < q2 ? -1 : 1))); } };
  let tq = 0; mb.oninput = (e) => { if (e.target.id === "akQ") { q = e.target.value; clearTimeout(tq); tq = setTimeout(() => { paint(); const qi = document.getElementById("akQ"); if (qi) { qi.focus(); qi.setSelectionRange(q.length, q.length); } }, 200); } };
}
document.addEventListener("click", (e) => {
  if (typeof TAB === "undefined" || TAB !== "ana") return;
  const b = (s) => e.target.closest(s); let x;
  if ((x = b("[data-akp]"))) { e.stopPropagation(); return akPick(x.dataset.akp); }
  if (b("[data-akx]")) { e.stopPropagation(); return akApply(null); }
  if ((x = b("[data-akn]"))) { e.stopPropagation(); return akApply([x.dataset.akn]); }
  if ((x = b("[data-akt]"))) { e.stopPropagation(); return txModal(+x.dataset.akt); }
  if (b("[data-akgo]")) { e.stopPropagation(); const R = akCalc(); AKV.ai = akAi(); AKV.m = "ln"; AKV.sc = "span"; AKV.cps = new Set(R.cps); AKV.sel = R.fs.slice(); AKV.ex = new Set(); AKV.all = new Set(); AKV.pv = "tr"; AKV.tab = ""; return go("acts"); }
}, true);
