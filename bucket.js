/* ผังเส้นเงิน (ชาร์ตเดียว 2 มุมมอง : ถังเงิน / ดั้งเดิม i2) — แท็บ "ถังเงิน" ในหน้าไล่เงินเรียงกรรม (เฉพาะเว็บที่เปิด per ; ผู้ใช้สั่ง 11 ธ.ค. 69 "ให้ตั้งค่าเริ่มต้นแบบ 1 ที่ให้เห็น % ของถังด้วย")
   ถัง = เงินที่นับในบัญชีหนึ่ง : เงินที่ไล่มา (ทอดแรก = เงินบริจาคตามไลน์ของกรรมที่เลือก / ทอดถัดไป = รายการที่ไล่มาจากทอดก่อน)
         + ยอดคงเหลือเดิม (ก่อนเงินก้อนแรกของถังเข้า ; แบบ 1, 5 และทอดแรกของแบบ 3) + เงินปะปน (เงินเข้าอื่นในห้วงเดียวกัน ; แบบ 1, 4 และทอดแรกของแบบ 3)
   เงินออก = รายการโอนออก / ถอนของบัญชีนั้นตั้งแต่เงินก้อนแรกของถังเข้า เรียงตามเวลา นับเต็มรายการ (รายการสุดท้ายที่ทำให้ถังหมดเกินได้ 1 รายการ)
   จนเงินในถังหมด ; ผู้รับที่มี statement ครอบคลุมเวลานั้น = ถังใหม่ในทอดถัดไป (ห้วงปะปน = ตั้งแต่รับก้อนแรกถึงก้อนสุดท้ายจากทอดก่อน)
   เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
var BQS = { hm: (typeof PREF === "object" && PREF && PREF.bqHm) || {}, vw: (typeof PREF === "object" && PREF && PREF.bqVw) || "t", sec: null, hop: 0, sbm: 0, pk: "", sel: -1, so: "a", dn: {}, dall: 0, gn: 0, ln: 1 };   // dn = จำนวนปลายทางที่แสดงรายถัง (คีย์ ทอด:บัญชี) / dall = ขยายทั้งหมด / gn = รวมชื่อเดียวกัน (ผู้ใช้สั่ง 12 ธ.ค. 69)                                    // so = เรียงกล่องปลายทาง d ตามวันเวลา (ค่าเริ่มต้น) / a ตามยอดเงิน
/* วิธีนับเงินในถัง เลือกได้แยกตามทอด (ผู้ใช้สั่ง 13 ธ.ค. 69 "รวมกันเป็นชาร์ตเดียว แล้วเลือกตั้งค่าได้ตามแต่ละแถว") แทนการ์ด 5 แบบ
   1 = คงเหลือเดิม + ปะปน + รับจริง / 2 = คงเหลือเดิม + รับจริง / 3 = รับจริง ; ค่าเริ่มต้น (เลือกอัตโนมัติ) = BQ_DEF : ทอด 1 แบบ 1 / ทอด 2 เป็นต้นไป แบบ 3 (ผู้ใช้สั่ง 13 ธ.ค. 69 "แถวถัดไปก็ให้เริ่มเพียงเฉพาะยอดเงินนั้น ๆ +- ได้ไม่เกิน 1 แถวบัญชี และแสดงยอดเกิน หรือขาดเท่าไหร่ด้วย")
   แบบ 3 (nr) : รายการสุดท้ายนับเมื่อทำให้ใกล้ยอดกว่าการหยุดก่อน (รายการ ≤ 2 เท่าของยอดที่เหลือ) ไม่งั้นหยุด = ขาด ; ต่างจากยอดในถังไม่เกิน 1 รายการเสมอ ; รับจริง = เงินบริจาค (ทอดแรก) / เงินที่ไล่มาจากทอดก่อน (ทอดถัดไป)
   BQS.hm[ทอด] = 1 2 3 ; bqCur() = แบบที่ใช้อยู่ ; ทุกจุดที่ถามว่าถังนี้นับส่วนใดต้องผ่าน bqO(แบบ, ทอด) ; ผลไล่ = bqRT(D, แบบ) (คำนวณเมื่อใช้ เก็บแคช) */
const BQ_M = { 1: { t: "คงเหลือ + ปะปน + รับจริง", bal: 1, mix: 1 }, 2: { t: "คงเหลือ + รับจริง", bal: 1, mix: 0 }, 3: { t: "รับจริง", bal: 0, mix: 0, nr: 1 } };
const BQ_DEF = (h) => (h === 1 ? 1 : 3), bqAuto = () => Object.keys(BQS.hm).every((h) => BQS.hm[h] === BQ_DEF(+h));   // วิธีที่แนะนำ / กำลังใช้ตามที่แนะนำ
const bqMk = (hm) => { const H = Array.from({ length: BQ_HOP }, (_, i) => hm[i + 1] || BQ_DEF(i + 1)); let z = BQ_HOP; while (z > 1 && H[z - 2] === H[z - 1]) z--;   // z = ทอดแรกที่ตั้งแต่นั้นไปเหมือนกันหมด
  const t = z === 1 ? `ทุกทอด ${BQ_M[H[0]].t}` : H.slice(0, z).map((m, i) => `ทอด ${i + 1}${i + 1 === z ? "+" : ""} ${BQ_M[m].t}`).join(" / ");
  return { k: H.join(""), t, hm: H, bal: BQ_M[H[0]].bal, mix: BQ_M[H[0]].mix }; };
const bqCur = () => bqMk(BQS.hm), bqWith = (o, hop, m) => { const h = {}; o.hm.forEach((v, i) => { h[i + 1] = v; }); h[hop] = m; return bqMk(h); };
const bqO = (o, hop) => { const m = BQ_M[o.hm[hop - 1] || 1]; return { ...o, bal: m.bal, mix: m.mix, nr: m.nr }; };
const bqRT = (D, o) => D.R[o.k] || (D.R[o.k] = bqTrace(D.acts, D.wins, o));
const BQ_C = { bal: "#00264D", don: "#FFD403", prv: "#F39C12", mix: "#4FA3E0", off: "#CFD8DC" };   // ธีม CIB : คงเหลือเดิม น้ำเงินเข้ม · ปะปน ฟ้า · บริจาค เหลือง · ไล่มา ส้มทอง (ผู้ใช้สั่ง 11 ธ.ค. 69)
const BQ_OUT = "#C62828";                                               // เงินออก (ไม่ใช้น้ำเงินเข้ม เพราะชนกับคงเหลือเดิม)
const BQ_END = { cash: "ถอนเงินสด", nost: "บัญชีที่ยังไม่มี statement", back: "กลับเข้าบัญชีที่ไล่แล้ว", ncov: "statement ไม่ครอบคลุมช่วงนี้ (ต้องขอเพิ่ม)", max: "ครบจำนวนทอด", nomatch: "ไม่พบรายการคู่กันใน statement ผู้รับ" };
const BQ_HOP = 6, BQ_MAXD = 7;
let BQX = null, BQC = null;
const bqIn = (k) => IN_K.includes(k);
const bqSec = (i) => (DB.txs ? DB.txs[i] || 0 : 0);
const bqKey = (i) => DB.tx[i][1] * 60 + bqSec(i);
function bqIdx() {                                                       // แถวของแต่ละบัญชีเรียงตามเวลา + ยอดคงเหลือสะสม
  if (BQX && BQX.db === DB) return BQX;
  const BY = DB.accounts.map(() => []), POS = new Int32Array(DB.tx.length), op = trOpen(), CUM = [];
  DB.tx.forEach((r, i) => { if (BY[r[0]]) BY[r[0]].push(i); });
  BY.forEach((L, ai) => { L.sort((x, y) => DB.tx[x][1] - DB.tx[y][1] || bqSec(x) - bqSec(y) || x - y); const c = new Float64Array(L.length + 1); c[0] = op[ai] || 0; L.forEach((i, p) => { POS[i] = p; c[p + 1] = c[p] + (bqIn(DB.tx[i][2]) ? DB.tx[i][3] : -DB.tx[i][3]); }); CUM[ai] = c; });
  if (!CPAI) cpaiInit();
  return (BQX = { db: DB, BY, POS, CUM });
}
function bqRun(nd, opt, X) {                                             // ถังของบัญชีหนึ่ง
  const ai = nd.ai, L = X.BY[ai], arr = nd.arr.slice().sort((a, b) => X.POS[a.i] - X.POS[b.i]);
  const p0 = X.POS[arr[0].i], B0 = Math.max(0, X.CUM[ai][p0]), aset = new Set(arr.map((x) => x.i));
  const ev = arr.map((x) => ({ p: X.POS[x.i], amt: x.amt }));
  const inW = (t) => !nd.win || nd.win.some((w) => t >= w[0] && t <= w[1]);
  let mixAll = 0, mixAllN = 0, mix = 0, pEnd = p0; const mixI = new Set();
  for (let p = p0; p < L.length; p++) {
    const i = L[p], r = DB.tx[i];
    if (nd.pEnd != null && p >= nd.pEnd) break;
    if (nd.wEnd != null && r[1] > nd.wEnd) break;
    pEnd = p + 1;
    if (aset.has(i) || !bqIn(r[2]) || !inW(r[1])) continue;
    mixAll += r[3]; mixAllN++; mixI.add(i);
    if (opt.mix) { ev.push({ p, amt: r[3], m: 1 }); mix += r[3]; }
  }
  ev.sort((x, y) => x.p - y.p);
  const lastIn = ev.length ? ev[ev.length - 1].p : p0;
  let rem = opt.bal ? B0 : 0, e = 0, pz = 0, stop = null; const take = [], tr = [{ p: p0 - 0.5, rem }];
  for (let p = p0; p < L.length; p++) {
    while (e < ev.length && ev[e].p <= p) { rem += ev[e].amt; tr.push({ p: ev[e].p, rem }); e++; pz = 0; }
    const i = L[p]; if (bqIn(DB.tx[i][2])) continue;
    if (rem > 0.005 && !pz) {
      if (opt.nr && DB.tx[i][3] > 2 * rem) { pz = 1; stop = { i, rem }; }   // รายการนี้ใหญ่กว่ายอดที่เหลือเกิน 2 เท่า : หยุดก่อน (ขาด) ใกล้ยอดกว่านับทั้งรายการ (เกิน) ; เงินก้อนถัดไปเข้า = นับต่อจากยอดที่เหลือ
      else { const before = rem; rem -= DB.tx[i][3]; take.push({ i, before, after: rem }); tr.push({ p, rem }); stop = null; } }
    else if (p > lastIn) break;
    if ((rem <= 0.005 || pz) && p >= lastIn) break;
  }
  const tin = arr.reduce((t, x) => t + x.amt, 0), tout = take.reduce((t, x) => t + DB.tx[x.i][3], 0), pool = (opt.bal ? B0 : 0) + tin + mix;
  return { ai, hop: nd.hop, win: nd.win || null, B0, mix, mixAll, mixAllN, mixI, arr, take, rem, tr, p0, pEnd, lastIn, tin, tout, pool, done: rem <= 0.005 || !!pz, stop: pz ? stop : null, stopT: take.length ? take[take.length - 1].i : null };
}
/* ก้อนเงินในถัง (ผู้ใช้สั่ง 14 ธ.ค. 69 "ให้มีเส้นประ โยงให้เห็นว่าเงินมาจากก้อนไหน … เกจเล็ก ๆ ที่แสดงว่ายอดเงินหมดก้อน")
   ก้อน = คงเหลือเดิม (b) / เงินที่ไล่มาแต่ละรายการ (a ; si = แถวของผู้โอน) / เงินเข้าอื่นที่นับ (m) ; รายการโอนออกของถังใช้ก้อนที่เข้าก่อนให้หมดก่อน
   ยอดที่โอนเกินเงินในถัง (debt) หักจากก้อนถัดไปที่เข้า = ตรงกับ take.after ของ bqRun ทุกรายการ ; เป็นลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน */
function bqLots(R, o) {
  if (R._lt) return R._lt; const X = bqIdx(), m = bqO(o, R.hop), E = R.arr.map((x) => ({ k: "a", i: x.i, si: x.si != null ? x.si : x.i, amt: x.amt, p: X.POS[x.i] }));
  if (m.mix) R.mixI.forEach((i) => E.push({ k: "m", i, si: i, amt: DB.tx[i][3], p: X.POS[i] })); E.sort((a, b) => a.p - b.p);
  const L = m.bal && R.B0 > 0.005 ? [{ k: "b", i: -1, si: -1, amt: R.B0, p: R.p0 - 0.5 }, ...E] : E, Q = new Map(), S = new Map(); let e = 0, h = 0, debt = 0;
  L.forEach((z, n) => { z.n = n; z.left = z.amt; z.dr = []; z.pre = 0; if (z.k === "a") S.set(z.si, z); });
  const add = (p) => { for (; e < L.length && L[e].p <= p; e++) if (debt > 0.005) { const z = L[e], u = Math.min(debt, z.left); z.pre = u; z.left -= u; debt -= u; if (z.left < 0.005) z.left = 0; } };
  R.take.forEach((tk) => { add(X.POS[tk.i]); let q = DB.tx[tk.i][3]; const u = [];
    while (h < e && q > 0.005) { const z = L[h]; if (z.left <= 0.005) { h++; continue; } const v = Math.min(q, z.left); z.left -= v; q -= v; if (z.left < 0.005) z.left = 0; const d = { z, i: tk.i, v, left: z.left }; z.dr.push(d); u.push(d); if (!z.left) h++; }
    if (q > 0.005) debt += q; Q.set(tk.i, { u, over: q > 0.005 ? q : 0, rem: tk.after }); });
  add(Infinity); return (R._lt = { L, Q, S, debt });
}
function bqTrace(acts, wins, opt) {
  const X = bqIdx(), nodes = [], ends = [], used = new Set([AKV.ai]), usedIn = new Set();
  let level = [{ ai: AKV.ai, hop: 1, arr: acts.map((a) => ({ i: a.i, amt: a.amt })), win: wins, wEnd: Math.max(...wins.map((w) => w[1])) }];
  while (level.length) {
    const next = new Map();
    for (const nd of level) {
      const R = bqRun(nd, bqO(opt, nd.hop), X); R.id = nodes.length; nodes.push(R);
      for (const tk of R.take) {
        const r = DB.tx[tk.i], ci = r[4], amt = r[3], dest = ci != null && ci >= 0 && CPAI.has(ci) ? CPAI.get(ci) : -1;
        let end = null, mi = null;
        if (r[2] === 3) end = "cash";
        else if (dest < 0) end = "nost";
        else if (used.has(dest)) end = "back";
        else if (!trCovOk(dest, r[1])) end = "ncov";
        else if (R.hop >= BQ_HOP) end = "max";
        if (!end) {                                                     // แถวเงินเข้าที่คู่กันใน statement ผู้รับ (ยอดเท่ากัน ห่างไม่เกิน 26 ชม.)
          let best = null; const k0 = bqKey(tk.i);
          for (const j of X.BY[dest]) { if (usedIn.has(j) || !bqIn(DB.tx[j][2]) || Math.abs(DB.tx[j][3] - amt) > 0.005) continue; const cj = DB.tx[j][4]; if (cj != null && cj >= 0 && CPAI.has(cj) && CPAI.get(cj) !== R.ai) continue; const d = Math.abs(bqKey(j) - k0); if (d <= 26 * 3600 && (!best || d < best[0])) best = [d, j]; }
          if (best) { mi = best[1]; usedIn.add(mi); } else end = "nomatch";
        }
        tk.end = end; tk.ci = ci;
        if (end) { ends.push({ from: R.id, i: tk.i, amt, end, ci }); continue; }
        tk.to = dest;
        if (!next.has(dest)) next.set(dest, { ai: dest, hop: R.hop + 1, arr: [] });
        next.get(dest).arr.push({ i: mi, amt: DB.tx[mi][3], from: R.id, si: tk.i });
      }
    }
    level = [];
    for (const [ai, nn] of next) { used.add(ai); nn.pEnd = Math.max(...nn.arr.map((x) => X.POS[x.i])) + 1; level.push(nn); }
  }
  return { nodes, ends };
}
function bqData() {                                                      // กรรมที่เลือก (ตามแท็บ / เหตุการณ์ของหน้า) -> ผลทุกแบบ
  const list = avLxList(), acts = list.map((n) => AKC.acts[n - 1]).filter(Boolean).sort((a, b) => a.t - b.t || a.i - b.i);
  const sig = AKV.ai + "|" + acts.map((a) => a.i).join(",");
  if (BQC && BQC.sig === sig && BQC.db === DB) return BQC;
  if (!acts.length) return (BQC = { sig, db: DB, acts, R: {} });
  const S = avScopes(), nos = [...new Set(acts.map((a) => (a.cp ? a.cp.no : 0)))];
  const wins = nos.map((no) => S.find((x) => x.k === "c" + no)).filter(Boolean).map((x) => [x.t0, x.t1]);
  if (!wins.length) { const sc = avScope(); wins.push([sc.t0, sc.t1]); }
  const R = {};
  return (BQC = { sig, db: DB, acts, nos, wins, R });
}
const bqDf = (R) => { const d = R.tout - R.pool; return Math.abs(d) < 0.005 ? ["พอดี", 0, "#2E7D32"] : d > 0 ? ["เกิน", d, "#C2410C"] : R.done ? ["ขาด", -d, "#1565C0"] : ["เหลือ", -d, "#B45309"]; };   // เงินออกที่นับ เทียบเงินในถัง
const bqDfT = (R) => { const d = bqDf(R); return d[1] ? `${d[0]} ${bqMx(d[1])}` : d[0]; };
function bqWhy(id) {                                                     // กด ⓘ ข้างยอดเกิน / ขาด = เหตุผล
  const D = bqData(), o = bqCur(), T = bqRT(D, o), R = T.nodes[id]; if (!R) return; const d = bqDf(R), q = bqO(o, R.hop), z = R.take[R.take.length - 1], tx = (i) => `${esc(avDT(DB.tx[i][1], i))} · ${esc(bqCpN(DB.tx[i][4]))} · <b>${avB(DB.tx[i][3])}</b> บาท`;
  const why = d[0] === "เกิน" ? `รายการสุดท้ายที่นับ ${tx(z.i)}<br>ก่อนรายการนี้เหลือในถัง <b>${avB(z.before)}</b> บาท จึงนับทั้งรายการ ส่วนที่เกิน <b>${avB(d[1])}</b> บาท มาจากเงินอื่นในบัญชี` : d[0] === "ขาด" ? `รายการถัดไป ${tx(R.stop.i)}<br>ใหญ่กว่ายอดที่เหลือ <b>${avB(R.stop.rem)}</b> บาท เกิน 2 เท่า ถ้านับจะเกินมากกว่าขาด จึงหยุดก่อนรายการนี้` : d[0] === "เหลือ" ? `นับรายการโอนออกจนสิ้น statement แล้ว เงินในถังยังเหลือ <b>${avB(d[1])}</b> บาท` : "เงินออกเท่ากับเงินในถังพอดี";
  openModal(`<div class="modal-h" style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px"><h3 style="margin:0">${d[0] === "พอดี" ? "เงินออกพอดีกับเงินในถัง" : `เงินออก${d[0]} ${avB(d[1])} บาท`}</h3><button class="ibx" data-close title="ปิด">✕</button></div><p><b>${esc(DB.accounts[R.ai].name || "")}</b> ${esc(bqAccL(R.ai))} · ทอด ${R.hop} · ${BQ_M[o.hm[R.hop - 1]].t}</p><table class="pldkv"><tr><th>เงินในถัง</th><td class="n">${avB(R.pool)}</td></tr><tr><th>เงินออก ${fmt0(R.take.length)} รายการ</th><td class="n">${avB(R.tout)}</td></tr><tr><th>${d[0]}</th><td class="n"><b style="color:${d[2]}">${avB(d[1])}</b></td></tr></table><p>${why}</p><p class="muted">เงินออกนับเต็มรายการตาม statement${q.nr ? " ให้ใกล้ยอดที่รับมาที่สุด" : " จนเงินในถังหมด"} จึงต่างได้ไม่เกิน 1 รายการ · เป็นการไล่ตามลำดับเวลา ไม่ใช่การระบุตัวเงิน</p>`);
}
function bqDfSvg(R, xr, y) {                                             // ป้าย เกิน / ขาด ⓘ ชิดขวา
  const d = bqDf(R), t = bqDfT(R), w = bqTw(t, 10.5, 1) + 30, x = xr - w; return `<g data-bqwhy="${R.id}" style="cursor:pointer"><title>กดดูเหตุผล</title><rect x="${x}" y="${y - 13}" width="${w}" height="18" rx="9" fill="#fff" stroke="${d[2]}" stroke-width="1.2"/><text x="${x + 8}" y="${y + 0.5}" font-size="10.5" font-weight="700" fill="${d[2]}">${esc(t)}</text><circle cx="${xr - 11}" cy="${y - 4}" r="5.6" fill="none" stroke="${d[2]}" stroke-width="1.2"/><path d="M${xr - 11},${y - 4.6} v3.6 M${xr - 11},${y - 7} v.4" stroke="${d[2]}" stroke-width="1.5" stroke-linecap="round"/></g>`;
}
const bqPct = (v, t) => (t > 0 ? Math.round((v / t) * 100) : 0);
function bqIcon(o, w, h) {
  w = w || 46; h = h || 50; let y = h - 5, s = `<path d="M5 6 L8 ${h - 2} L${w - 8} ${h - 2} L${w - 5} 6" fill="#fff" stroke="#00264D" stroke-width="2"/>`;
  for (const [k, on] of [["bal", o.bal], ["don", 1], ["mix", o.mix]]) { const hh = 11, yy = y - hh, ins = 9 - ((h - 2 - y) / (h - 8)) * 3; s += `<rect x="${ins + 1}" y="${yy}" width="${w - 2 * ins - 2}" height="${hh - 1}" rx="2" fill="${on ? BQ_C[k] : "transparent"}"${on ? "" : ` stroke="#B0BEC5" stroke-dasharray="3 2"`}/>`; y = yy; }
  return `<svg class="bqic" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
}
const bqAccL = (ai) => `${DB.accounts[ai].bank} ${DB.accounts[ai].acc}`;
const bqCpN = (ci) => (ci != null && ci >= 0 && DB.cps[ci] ? cpN(ci) || "(statement ไม่ระบุชื่อ)" : "(ไม่ระบุคู่โอน)");
const bqCpA = (ci) => (ci != null && ci >= 0 && DB.cps[ci] ? `${DB.cps[ci][2] || ""} ${avAcc(DB.cps[ci][0])}`.trim() : "");
const bqCpC = (ci) => (ci != null && ci >= 0 && DB.cps[ci] ? cpCol(ci) : "#BDBDBD");
const bqP = () => typeof pcOn === "function" && pcOn(), bqTn = (c) => (bqP() ? pcTint(c, 0.86) : "#fff");   // สีรายคน : พื้นทั้งกล่อง
function bqParts(R, o) { o = bqO(o, R.hop); return [[R.B0, BQ_C.bal, o.bal, "คงเหลือเดิม"], [R.tin, R.hop === 1 ? BQ_C.don : BQ_C.prv, 1, R.hop === 1 ? avDW("บริจาค", "เงินเข้า") : "ไล่มา"], [R.mixAll, BQ_C.mix, o.mix, "ปะปน"]]; }
const HPJ = typeof hpTx === "function";                                 // เส้นเหลือง + หัวใจ (helpmk.js) ; ไม่มีไฟล์ = วาดแบบเดิม
const bqHpN = (d) => (HPJ && d && d.kind === "end" && !d.hp && hpCi(d.ci) ? ' data-hpn="1"' : "");   // บัญชีเดียวกันแต่ไม่ใช่รายการที่นับ = ไม่ติดหัวใจ
/* มีสัญลักษณ์ นำเงินไปใช้ เป็นหัวใจอยู่ในกล่องแล้ว = ไม่ติดหัวใจซ้ำที่มุม (av = ผังไอคอน ไม่มีสัญลักษณ์ในกล่อง) */
const bqHpB = (x, y, d, av) => { if (!av && d && d.is && window.useMix && useMix(d.is).some((u) => u.k === "help")) return ""; const h = HPJ && d && d.hp ? hpOf(d.hp) : null; return h && h.st ? hpBadge(x, y, h.st, h.t) : ""; };
function bqDests(R, all) {                                               // all = ครบทุกปลายทาง เรียงตามวันเวลา (Excel ; ไม่รวมเป็น อีก n ปลายทาง)                                                  // ปลายทางของถัง : ถังทอดถัดไป + จบสาย (รวมกล่องเล็กเมื่อเกิน BQ_MAXD) ; เก็บวันเวลาแรก-สุดท้าย
  const kids = new Map(), g = new Map(), tm = (x, i) => { const t = DB.tx[i][1]; if (x.t0 == null || t < x.t0) { x.t0 = t; x.i0 = i; } if (x.t1 == null || t >= x.t1) { x.t1 = t; x.i1 = i; } };
  for (const tk of R.take) {
    if (tk.to != null) { const v = kids.get(tk.to) || { kind: "kid", ai: tk.to, amt: 0, n: 0 }; v.amt += DB.tx[tk.i][3]; v.n++; (v.is = v.is || []).push(tk.i); tm(v, tk.i); kids.set(tk.to, v); continue; }
    if (!tk.end) continue; const k = tk.end === "cash" ? "cash" : tk.end + ":" + (tk.ci >= 0 ? tk.ci : "u");
    if (!g.has(k)) g.set(k, { kind: "end", k, end: tk.end, ci: tk.ci, amt: 0, n: 0, rid: R.id }); const x = g.get(k); x.amt += DB.tx[tk.i][3]; x.n++; (x.is = x.is || []).push(tk.i); tm(x, tk.i); if (HPJ && hpTx(tk.i)) (x.hp = x.hp || []).push(tk.i);
  }
  let L = [...g.values()]; const K = [...kids.values()].sort((a, b) => b.amt - a.amt); K.forEach((x) => (x.ra = R.ai)); L.forEach((x) => (x.ra = R.ai));
  if (all) return [...K, ...L].sort((a, b) => a.t0 - b.t0 || (a.i0 || 0) - (b.i0 || 0) || b.amt - a.amt);
  if (BQS.gn && typeof perOf === "function") {                           // มุมมองรวมชื่อเดียวกัน : คู่โอนชื่อเดียวกัน (perIdx — รวมจากชื่อ ยังไม่ยืนยันว่าเป็นคนเดียวกัน) = กล่องเดียว
    const G = new Map();
    for (const x of L) { if (x.end === "cash" || x.ci == null || x.ci < 0) { G.set(x.k, x); continue; }
      const u = perOf(x.ci), k = "p" + u; let y = G.get(k); if (!y) G.set(k, (y = { kind: "end", k, end: x.end, ci: x.ci, amt: 0, n: 0, rid: R.id, ks: [], cis: [], u, b0: -1 }));
      y.ks.push(x.k); y.cis.push(x.ci); y.amt += x.amt; y.n += x.n; y.is = (y.is || []).concat(x.is || []); if (x.hp) y.hp = (y.hp || []).concat(x.hp); if (x.amt > y.b0) { y.b0 = x.amt; y.ci = x.ci; y.end = x.end; } tm(y, x.i0); tm(y, x.i1); }
    L = [...G.values()]; L.forEach((x) => (x.ra = R.ai));
  }
  L.sort((a, b) => b.amt - a.amt);
  const SN = bqShowN(R), cut = L.length > SN + 1, kp = cut ? L.slice(SN).filter((x) => x.hp || (typeof perOn === "function" && perOn() && (x.kind === "kid" || x.end === "ncov"))) : [], show = cut ? L.slice(0, SN).concat(kp) : L;   // ปลายทางที่ช่วยเหลือ + บัญชีที่มี statement แสดงเสมอ (ผู้ใช้สั่ง 17 ธ.ค. 69 แสดงทุกบัญชีที่มี stm ในผังรอไว้)
  let more = null;
  if (cut && L.length > SN + kp.length) { const rest = L.slice(SN).filter((x) => !x.hp); more = { ra: R.ai, xs: rest, kind: "end", k: "more", end: "more", amt: rest.reduce((t, x) => t + x.amt, 0), n: rest.reduce((t, x) => t + x.n, 0), c: rest.length, rid: R.id, sn: SN, tot: L.length, is: rest.flatMap((x) => x.is || []), ks: rest.flatMap((x) => x.ks || [x.k]) }; for (const x of rest) { tm(more, x.i0); tm(more, x.i1); } }
  else if (!cut && SN > bqMD() && L.length > bqMD() + 1) more = { kind: "end", k: "less", end: "less", c: L.length, rid: R.id, sn: SN, amt: 0, n: 0 };
  // เรียงตามวันเวลาโอนครั้งแรก (ผู้ใช้สั่ง 11 ธ.ค. 69 "เรียงตามวันเวลาดีกว่า จะได้มองเห็นภาพว่าเงินที่เข้ามาจากการบริจาค ค่อยออกไปอย่างไร") ; ตามยอดเงิน = ถังทอดถัดไปก่อน แล้วปลายทางตามยอด
  // ค่าเริ่มต้น = ตามยอดเงิน (ผู้ใช้สั่ง 12 ธ.ค. 69 "ตั้งค่าเริ่มต้นเรียงตามยอดเงินก่อน" แทนค่าเริ่มต้นตามวันเวลาของ 11 ธ.ค. 69)
  const hv = HPJ && BQS.so === "a" && hpOn() ? bqDests.V : null, hs = (d) => (!hv ? 0 : d.hp ? 3 - ((hpOf(d.hp) || {}).st !== "ok") : d.kind === "kid" && hv.has(d.ai) ? 1 : 0);   // เรียงตามยอด : เงินถึงการดูแลผู้ป่วยอยู่บนสุด ติดกับบัญชีที่โอน (ผู้ใช้สั่ง 14 ธ.ค. 69 "ให้คลี่ชาร์ตออกมาเลย")
  const out = BQS.so === "a" ? [...K, ...show].map((d, i) => [hs(d), i, d]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[2]) : [...K, ...show].sort((a, b) => a.t0 - b.t0 || (a.i0 || 0) - (b.i0 || 0) || b.amt - a.amt);
  return more ? [...out, more] : out;
}
const bqHb = (i, hz) => { if (!hz || hz === "via") return false; const u = window.useTx ? useTx(i) : null; return !(u && u.k === "help"); };   // ผังตามเวลา : ติดหัวใจที่มุมเฉพาะเมื่อในกล่องไม่มีหัวใจ
const bqSK = (R) => R.hop + ":" + R.ai;                                  // คีย์ถังสำหรับจำนวนปลายทางที่แสดง (คงเดิมเมื่อสลับแบบการนับ)
const bqX = () => (window.bqOvOn && bqOvOn() ? window.bqOZ : BQS), bqMD = () => (window.bqOvOn && bqOvOn() ? 3 : BQ_MAXD);   // ภาพรวมตอนเต็มจอ (bqover.js) มีสถานะ ขยาย / ซูม ของตัวเอง และแสดง 3 ปลายทางแรกต่อบัญชี
const bqShowN = (R) => { const X = bqX(), v = X.dn[bqSK(R)]; return v != null ? v : X.dall > 0 ? 1e9 : X.dall < 0 ? 0 : bqMD(); };   // dall : 1 = คลี่ทุกแถว / -1 = หุบทุกแถว (เหลือบัญชีที่ไล่ต่อได้ + กล่องรวม) / 0 = ค่าเริ่มต้น
function bqRs(t) {                                                       // ปุ่ม กลับมุมมองเริ่มต้น (actview.js เรียก) : t = แท็บ ; คงบัญชีและกรรมที่เลือก
  Object.assign(BQS, { sec: null, hop: 0, sbm: 0, sbl: 0, sbf: 0, _st: 0 }); const D = (...k) => { if (typeof PREF === "object" && PREF) k.forEach((x) => delete PREF[x]); }; D("bqSb");
  if (t === "bk") { Object.assign(BQS, { hm: {}, vw: "t", pk: "", sel: -1, so: "a", dn: {}, dall: 0, gn: 0, ln: 1, lg: false, z: 0 }); D("bqHm", "bqVw"); if (window.bqOvRs) bqOvRs(); }
  if (t === "seq") { Object.assign(AKV, { sqm: "", sqp: 0, sqv: "", sqd: "" }); D("bqSqa", "bqLk", "bqGg", "bqNo"); if (window.sqb) sqb.rs(); }
}
function bqAll(v) {                                                      // คลี่ทุกแถว / หุบทุกแถว (ผู้ใช้สั่ง 14 ธ.ค. 69 ค่ำ) ; กดปุ่มเดิมซ้ำ = กลับเป็นค่าเริ่มต้น
  const X = bqX(), t = Object.keys(X.dn).length || (X.x && Object.keys(X.x).length); X.dall = X.dall === v && !t ? 0 : v; X.dn = {}; if (X.x) X.x = {}; if (v <= 0 && X.ev) X.ev = 0; avShow();
}
const bqNa = (d) => new Set((d.cis || [d.ci]).map((ci) => { const c = DB.cps[ci]; const a = c ? dg(c[0]) : ""; return a && !/x/i.test(c[0] || "") ? a : "i" + ci; })).size;
function bqPill(x, y, t, attr, on) {                                    // ปุ่มในผัง : คืน [svg, ความกว้าง]
  const w = (typeof susW === "function" ? susW(t, 11, 1) : t.length * 6.4) + 18;
  return [`<g ${attr} style="cursor:pointer"><rect x="${x}" y="${y - 13}" width="${w}" height="19" rx="9.5" fill="${on ? "#00264D" : "#fff"}" stroke="#00264D" stroke-width="1.2"/><text x="${x + w / 2}" y="${y + 1}" text-anchor="middle" font-size="11" font-weight="700" fill="${on ? "#FFD403" : "#00264D"}">${esc(t)}</text></g>`, w + 6];
}
function bqMoreSvg(x, y, w, h, d, R) {                                  // กล่อง อีก n ปลายทาง (กด = แสดงเพิ่มทีละ 10) / กล่องแสดงครบ (กด = หุบ) (ผู้ใช้สั่ง 12 ธ.ค. 69)
  const k = bqSK(R), fit = (t, ww, px, b) => avCut(String(t || ""), ww, px, b);
  if (d.end === "less") {
    let s = `<g data-bqm="${k}|less" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#F4F7FA" stroke="#9aa3ad" stroke-width="1.3" stroke-dasharray="5 3"/>` + avTx(x + 15, y + 18, fit(`แสดงครบ ${fmt0(d.c)} ปลายทาง`, w - 30, 12, 1), { s: 12, b: 1, c: "#455A64" });
    const [p1] = bqPill(x + 15, y + 37, `− หุบเหลือ ${bqMD()} อันดับแรก`, `data-bqm="${k}|less"`); return s + p1 + `</g>`;
  }
  let s = `<g data-bqm="${k}|10|${d.sn}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="#9aa3ad" stroke-width="1.8"/><rect x="${x}" y="${y}" width="8" height="${h}" rx="3" fill="#9aa3ad"/>` +
    avTx(x + 15, y + 17, fit(`อีก ${fmt0(d.c)} ปลายทาง${d.sn ? " (ยอดน้อยกว่า)" : ""}`, w - 26, 12, 1), { s: 12, b: 1 }) + (bqLn() ? "" : avTx(x + 15, y + 32, fit(bqWhen(d), w - 26, 10.5), { s: 10.5, c: "#546E7A" }) +
    avTx(x + 15, y + 49, fit(bqAmt(d, R.tout), w - 26, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" }));
  let px = x + 15; const py = y + h - 10, add = (t, a, on) => { const [g, pw] = bqPill(px, py, t, a, on); s += g; px += pw; };
  const sh = w < 270; add(`＋${fmt0(Math.min(10, d.c))}${sh ? "" : " รายการ"}`, `data-bqm="${k}|10|${d.sn}"`, 1); add(sh ? "ทั้งหมด" : `แสดงทั้งหมด`, `data-bqm="${k}|all"`);
  if (d.sn > bqMD()) add("− หุบ", `data-bqm="${k}|less"`); add("รายชื่อ", `class="bqd" data-bqd="${d.rid}|more"`);
  return s + `</g>`;
}
/* ป้ายบนเส้น (ผู้ใช้สั่ง 13 ธ.ค. 69 "เอาวันที่ จำนวนเงิน ครั้ง % ไว้บนเส้นแต่ละเส้น" → เลือกแบบ ก) : ยอด · ครั้ง · % เหนือเส้น / วันที่ใต้เส้น กล่องเหลือชื่อกับเลขบัญชี ; ห้ามให้ป้ายทับเส้น */
const bqLn = () => (BQS.ln && !avVOn() ? BQS.ln : 0);                   // ป้าย วันที่ / ยอด / ครั้ง / % อยู่บนเส้น (ผังแนวนอน) : 0 = อยู่ในกล่องแบบเดิม / 1 = เหนือ-ใต้เส้น
const bqEndH = (d, h) => (d.end === "more" ? (bqLn() ? 56 : h + 26) : d.end === "less" ? 46 : h);
function bqWhen(d) {                                                     // วันเวลาของปลายทาง : 1 รายการ = วันเวลา / หลายรายการ = ช่วงวันที่
  if (d.t0 == null) return "";
  if (d.n === 1 || d.t0 === d.t1) return avD(d.t0, d.i0);
  return avDay(d.t0) === avDay(d.t1) ? `${avD(d.t0, d.i0)}–${avD(d.t1, d.i1).slice(-5)}` : `${avDay(d.t0)} – ${avDay(d.t1)}`;
}
const BQ_NCV = "#E53935";
/* statement ที่ได้มาไม่ถึงช่วงที่เงินเข้า : เขียนวันที่ตรง ๆ แทนคำว่า ขาดช่วง (ผู้ใช้ถาม 13 ธ.ค. 69 "ขาดช่วงเพราะอะไร … ก็ครอบคลุมอยู่" — เห็นแค่คำว่าขาดช่วงไม่รู้ว่าขาดตรงไหน) */
function bqNcv(d) {
  const c = d.ci != null && d.ci >= 0 ? DB.cps[d.ci] : null, a = c ? DB.accounts.find((x) => x.acc === c[0]) : null; if (!a || !a.first) return { s: "STM ไม่ถึงช่วงนี้", l: "มี statement แต่ไม่ครอบคลุมช่วงที่เงินเข้า — ต้องขอ statement ช่วงที่ขาด" };
  const pre = d.t0 != null && d.t0 < Date.parse(a.first.slice(0, 10) + "T00:00:00Z") / 60000 - T0, w = `${dTh(a.first)} – ${dTh(a.last)}`;
  return { s: pre ? `STM เริ่ม ${dTh(a.first)}` : `STM ถึง ${dTh(a.last)}`, l: `statement ที่ได้มา ${w} แต่เงินเข้าบัญชีนี้ ${bqWhen(d)} — ต้องขอ statement ช่วง${pre ? "ก่อน " + dTh(a.first) : "หลัง " + dTh(a.last)} เพิ่ม` };
}
/* สัญลักษณ์ นำเงินไปใช้ประเภทใด (usekind.js useTx) ของกล่องปลายทาง : ชิดขวาที่ x → [svg, ความกว้าง] ; บัญชีที่มีถังทอดถัดไป = ไม่ติด (ดูปลายทางของถังนั้น) */
const bqUse = (x, y, r, d, m) => (window.useMks && d && d.is && d.kind === "end" && d.end !== "less" ? useMks(x, y, r, d.is, m || 2) : ["", 0]);
const bqHk = (h, L) => (window.hlp && hlp.on() && L && L.length ? ` data-hk="${L.map((i) => h + ":" + i).join(",")}"` : "");   // แถว / รายการของกล่องหรือเส้น (hlpath.js กดเส้น = ไฮไลต์จนสุดสาย)
const bqHkN = (R) => (window.hlp && hlp.on() ? ` data-hk="${R.arr.map((x) => (R.hop === 1 ? "0:" + x.i : R.hop - 1 + ":" + x.si)).concat(R.take.map((k) => R.hop + ":" + k.i)).join(",")}"` : "");
const bqHn = (a, b) => ` data-hn="${esc(a + " → " + b)}"`;
const bqHit = (hk, d, D, c, ar, nm) => (hk ? `<path class="bqhit" d="${d}" stroke-width="16"${hk}${D ? ` data-hd="${D}" data-ha="${ar}" data-hc="${c}"` : ""}${nm || ""}><title>กดเส้น = ดูว่ามาจากบัญชีไหน ไปต่อบัญชีไหน จนสุดสาย</title></path>` : "");
function bqBadge(x, y, d) {                                              // สัญลักษณ์มุมขวาบนของกล่องปลายทาง : สถานะขอ statement (stmBdg) / statement ขาดช่วงนี้
  if (d.cis && bqNa(d) > 1) return "";                                  // กล่องรวมชื่อหลายบัญชี : สถานะรายบัญชีอยู่ในหน้าต่างรายชื่อ
  if (d.end === "ncov") return `<g><title>${esc(bqNcv(d).l)}</title><path d="M${x},${y - 11} L${x + 11.5},${y + 8.5} L${x - 11.5},${y + 8.5} Z" fill="${BQ_NCV}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">!</text></g>`;
  if (d.end !== "nost" || d.ci == null || d.ci < 0 || typeof stmBdg !== "function" || (d.cis && bqNa(d) > 1)) return "";
  const c = DB.cps[d.ci]; if (!c || /x/i.test(c[0])) return "";
  return stmBdg(x, y, 0, c[0], c[2], c[1]);
}
const bqMx = (v) => M(v);                                                // ยอดย่อในผัง (ตัวเลขเต็มอยู่ในตาราง / Excel)
const bqCnt = (v, n, pct) => `${bqMx(v)} · ${fmt0(n)} ครั้ง · ${pct}%`;   // ป้ายในผัง : ยอด · n ครั้ง · % (ผู้ใช้สั่ง 11 ธ.ค. 69)
/* ยอดโอนจริงของคู่ผู้โอน → ผู้รับ ในช่วงวันที่ที่เขียนใต้เส้น (เว็บ per ; กติกา 26 : ตัวเลขใหญ่ = ยอดโอนจริง) ; ยอดที่ไล่ตามลำดับเวลาได้กำกับต่อท้ายเมื่อไม่เท่ากัน */
function bqReal(d) {
  if (!d || d.ra == null || !d.is || !d.is.length || !(typeof perOn === "function" && perOn())) return null; if (d.rl !== undefined) return d.rl;
  if (d.xs) { let v = 0, n = 0; d.xs.forEach((x) => { const z = bqReal(x) || { v: x.amt, n: x.n }; v += z.v; n += z.n; }); return (d.rl = { v, n }); }
  const X = bqIdx(), B = X.BY[d.ra], day = (i) => avDay(DB.tx[i][1], i), C = new Set(), A = new Set(); d.is.forEach((i) => { const c = DB.tx[i][4]; C.add(c); const a = c != null && DB.cps[c] ? dg(DB.cps[c][0]).replace(/^0+/, "") : ""; if (a.length >= 9) A.add(a); }); if (d.kind === "kid") A.add(dg(DB.accounts[d.ai].acc).replace(/^0+/, ""));
  let a = X.POS[d.i0], b = X.POS[d.i1]; const d0 = day(d.i0), d1 = day(d.i1); while (a > 0 && day(B[a - 1]) === d0) a--; while (b < B.length - 1 && day(B[b + 1]) === d1) b++;
  let v = 0, n = 0; for (let p = a; p <= b; p++) { const r = DB.tx[B[p]]; if (bqIn(r[2])) continue; const c = r[4]; if (C.has(c) || (A.size && c != null && DB.cps[c] && A.has(dg(DB.cps[c][0]).replace(/^0+/, "")))) { v += r[3]; n++; } }
  return (d.rl = { v, n });
}
const bqAmt = (d, tot) => { const r = bqReal(d); return r && r.v - d.amt > 0.005 ? `${bqMx(r.v)} · ${fmt0(r.n)} ครั้ง · ไล่ได้ ${bqMx(d.amt)} (${bqPct(d.amt, tot)}%)` : bqCnt(d.amt, d.n, bqPct(d.amt, tot)); };
function bqEndL(d) {                                                     // ชื่อ / บัญชี / สี / ป้ายสั้น ของกล่องปลายทาง
  if (d.kind === "kid") return { lab: DB.accounts[d.ai].name || "", sub: bqAccL(d.ai), col: bqP() ? accCol(d.ai) : BQ_C.prv, tag: "", tc: "#E65100" };
  if (d.end === "more") return { lab: `อีก ${fmt0(d.c)} ปลายทาง (ยอดน้อยกว่า)`, sub: "กดดูรายชื่อครบทุกราย", col: "#9aa3ad", tag: "", tc: "#6b7280" };
  if (d.end === "less") return { lab: `แสดงครบ ${fmt0(d.c)} ปลายทาง`, sub: "", col: "#9aa3ad", tag: "", tc: "#6b7280" };
  if (d.cis && bqNa(d) > 1) { const P = perIdx().L[d.u], ac = [...new Set(d.cis.map((ci) => bqCpA(ci)).filter(Boolean))];
    return { lab: `${P ? P.name : bqCpN(d.ci)} (${fmt0(bqNa(d))} บัญชี)`, sub: ac.join(" · "), col: bqCpC(d.ci), tag: "รวมชื่อ", tc: "#6A1B9A" }; }
  if (d.end === "cash") return { lab: "ถอนเงินสด", sub: "", col: "#9E9E9E", tag: "", tc: "#6b7280" };
  return { lab: bqCpN(d.ci), sub: bqCpA(d.ci), col: bqP() ? bqCpC(d.ci) : d.end === "ncov" ? BQ_NCV : d.end === "back" ? "#1565C0" : bqCpC(d.ci), tag: d.end === "ncov" ? bqNcv(d).s : d.end === "back" ? "← ไล่แล้ว" : d.end === "max" ? "ครบทอด" : d.end === "nomatch" ? "ไม่พบคู่" : "", tc: d.end === "ncov" ? BQ_NCV : "#1565C0" };
}
/* กล่องถัง (ผู้ใช้สั่ง 11 ธ.ค. 69) : ชื่อ / บัญชี / วันเวลารับเงิน / (ทอด 2+) ยอด · ครั้ง · % ของเงินที่ถังก่อนหน้าโอนออก
   → รูปถังน้ำซ้าย (ชั้นล่าง = คงเหลือเดิม · กลาง = ปะปน · บน = บริจาค / ไล่มา) + คำอธิบายสีขวาเรียงตามชั้นน้ำ + รวม
   → ออก … → กรอบไฮไลต์ เงินในถังหมด (สัญลักษณ์ถังเปล่า) */
function bqNodeHt(T, R) { return (R.hop > 1 ? bqLn() ? 44 : 76 + 17 * Math.max(0, bqFrom(T, R).length - 1) : 59) + 119; }
function bqTank(id, x, y, w, h, L) {                                     // L = ชั้นน้ำ ล่าง → บน [[ยอด, สี], …] เฉพาะที่นับ
  const tot = L.reduce((t, l) => t + l[0], 0), ix = x + 2.5, iw = w - 5, iy = y + 7, ih = h - 9.5;
  let g = `<clipPath id="bqc${id}"><rect x="${ix}" y="${y + 2.5}" width="${iw}" height="${h - 5}" rx="5"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#F4F7FA" stroke="#00264D" stroke-width="1.8"/><rect x="${x - 3}" y="${y - 2}" width="${w + 6}" height="5" rx="2.5" fill="#00264D"/>`;
  if (tot > 0.005) { const hs = L.map((l) => (l[0] > 0.005 ? Math.max(4, ih * l[0] / tot) : 0)), sm = hs.reduce((t, v) => t + v, 0) || 1, k = ih / sm; let yb = iy + ih, w0 = "";
    L.forEach((l, i) => { const hh = hs[i] * k; if (hh <= 0) return; yb -= hh; w0 += `<rect x="${ix}" y="${yb.toFixed(1)}" width="${iw}" height="${(hh + 0.6).toFixed(1)}" fill="${l[1]}"/>`; });
    g += `<g clip-path="url(#bqc${id})">${w0}<path d="M${ix},${yb.toFixed(1)} q${iw / 8},-3 ${iw / 4},0 t${iw / 4},0 t${iw / 4},0 t${iw / 4},0" fill="none" stroke="#fff" stroke-width="1.4" opacity=".75"/></g>`; }
  return g;
}
function bqNodeW(T, o) {                                                 // ความกว้างกล่องถัง = พอดีข้อความที่ยาวที่สุด (264–330)
  let w = 264; for (const R of T.nodes) { const m = bqO(o, R.hop), A = DB.accounts[R.ai], rw = (lab, v, c, on, pv) => 88 + bqTw(`■ ${lab} ${bqMx(v)}${c} · ${on ? bqPct(pv, R.pool) + "%" : "ไม่นับ"}`, 11.5);
    w = Math.max(w, 24 + bqTw(A.name, 12.5, 1) + 34, 56 + bqTw(bqAccL(R.ai) + (R.ai === AKV.ai ? " · บัญชีที่วิเคราะห์" : ""), 11), rw(R.hop === 1 ? avDW("บริจาค", "เงินเข้า") : "ไล่มา", R.tin, ` · ${fmt0(R.arr.length)} ${R.hop === 1 ? "กรรม" : "ครั้ง"}`, 1, R.tin), rw("ปะปน", R.mixAll, ` · ${fmt0(R.mixAllN)} ครั้ง`, m.mix, R.mix), rw("คงเหลือเดิม", R.B0, "", m.bal, R.B0), 22 + bqTw(`ออก ${bqMx(R.tout)} · ${fmt0(R.take.length)} ครั้ง`, 11.5, 1) + bqTw(bqDfT(R), 10.5, 1) + 40); }
  return Math.min(330, Math.ceil(w));
}
function bqNodeSvg(T, R, o, x, y, W, tag) {
  o = bqO(o, R.hop); const LN = R.hop > 1 && bqLn();
  const fit = (t, w, px, b) => avCut(String(t || ""), w, px, b), sel = false, FR = R.hop > 1 ? bqFrom(T, R) : [], inC = R.hop === 1 ? BQ_C.don : BQ_C.prv;
  let s = `<g class="bqnd" data-bqn="${R.ai}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${W}" height="${bqNodeHt(T, R)}" rx="8" fill="${bqP() ? bqTn(accCol(R.ai)) : sel ? "#FFFBEA" : "#fff"}" stroke="${bqP() ? (sel ? pcDeep(accCol(R.ai)) : accCol(R.ai)) : "#00264D"}" stroke-width="${sel ? 2.8 : bqP() ? 1.8 : 1.2}"/>`;
  s += bqNmT(x + 12, y + 18, DB.accounts[R.ai].name, tag, W - 24, 12.5);
  s += avTx(x + 12, y + 34, fit(bqAccL(R.ai) + (R.ai === AKV.ai ? " · บัญชีที่วิเคราะห์" : ""), W - 44, 11), { s: 11, c: "#374151" }) + (LN ? "" : avTx(x + 12, y + 49, fit(bqRecv(R), W - 24, 11), { s: 11, c: "#546E7A" }));
  if (!LN) FR.forEach((f, k) => { s += avTx(x + 12, y + 66 + k * 17, fit(bqCnt(f.amt, f.n, nf(f.pct, 1)) + (FR.length > 1 ? ` จาก ${f.name}` : ""), W - 24, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" }); });
  const top = y + (LN ? 44 : R.hop > 1 ? 76 + 17 * Math.max(0, FR.length - 1) : 59), TW = 50, TH = 64, lx = x + 12 + TW + 12, lw = W - (lx - x) - 10;
  const nIn = R.arr.length, nMix = o.mix ? R.mixAllN : 0, mixV = o.mix ? R.mix : 0, balV = o.bal ? R.B0 : 0;
  s += bqTank(R.id, x + 13, top + 2, TW, TH, [[balV, BQ_C.bal], [mixV, BQ_C.mix], [R.tin, inC]]);
  const row = (k, c, lab, v, cnt, on, pv) => `<text x="${lx}" y="${top + 13 + k * 17}" font-size="11.5"><tspan fill="${on ? c : "#B0BEC5"}" font-weight="700">■</tspan><tspan fill="${on ? "#263238" : "#9aa3ad"}"> ${esc(fit(`${lab} ${bqMx(v)}${cnt} · ${on ? bqPct(pv, R.pool) + "%" : "ไม่นับ"}`, lw - 12, 11.5))}</tspan></text>`;
  s += row(0, inC, R.hop === 1 ? avDW("บริจาค", "เงินเข้า") : "ไล่มา", R.tin, ` · ${fmt0(nIn)} ${R.hop === 1 ? "กรรม" : "ครั้ง"}`, 1, R.tin) + row(1, BQ_C.mix, R.hop > 1 && typeof perOn === "function" && perOn() ? "เข้าอื่น + ไล่ไม่ถึง" : "ปะปน", R.mixAll, ` · ${fmt0(R.mixAllN)} ครั้ง`, o.mix, R.mix) + row(2, BQ_C.bal, "คงเหลือเดิม", R.B0, "", o.bal, R.B0);
  s += `<line x1="${lx}" y1="${top + 53}" x2="${x + W - 12}" y2="${top + 53}" stroke="#CFD8DC"/>` + avTx(lx, top + 67, fit(`รวม ${bqMx(R.pool)} · ${fmt0(nIn + nMix)} ครั้ง`, lw, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" });
  const yo = top + TH + 20;
  s += avTx(x + 12, yo, fit(`ออก ${bqMx(R.tout)} · ${fmt0(R.take.length)} ครั้ง`, W - 24 - bqTw(bqDfT(R), 10.5, 1) - 34, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" }) + bqDfSvg(R, x + W - 10, yo);
  const emp = R.done && R.stopT != null && !R.stop, st = R.stop ? `หยุดก่อนรายการ ${avD(DB.tx[R.stop.i][1], R.stop.i)}` : emp ? `เงินในถังหมด ${avD(DB.tx[R.stopT][1], R.stopT)}` : R.done ? "ไม่มีเงินออก" : `ยังเหลือ ${bqMx(R.rem)} เมื่อสิ้น statement`;
  const fc = R.stop ? ["#E9F2FC", "#1E88E5", "#1565C0"] : emp ? ["#FFEBEE", "#E53935", "#B3261E"] : R.done ? ["#F1F4F8", "#B0BEC5", "#607D8B"] : ["#FFF8E1", "#F9A825", "#B45309"], fy = yo + 7, ix0 = x + 18;
  s += `<rect x="${x + 10}" y="${fy}" width="${W - 20}" height="22" rx="6" fill="${fc[0]}" stroke="${fc[1]}" stroke-width="1.3"/>` +
    `<path d="M${ix0},${fy + 5} l1.6,12 h7.8 l1.6,-12" fill="${emp || R.done ? "none" : fc[1]}" stroke="${fc[2]}" stroke-width="1.6" stroke-linejoin="round"/>` + (emp ? `<line x1="${ix0 - 1.5}" y1="${fy + 18.5}" x2="${ix0 + 12.5}" y2="${fy + 3.5}" stroke="${fc[2]}" stroke-width="1.6"/>` : "") +
    avTx(ix0 + 18, fy + 15.5, fit(st, W - 60, 11, 1), { s: 11, b: 1, c: fc[2] });
  return s + `</g>`;
}
function bqFlowV(T, D, W) {                                              // ผังแนวตั้งพอดีจอ (จอแคบ) : ที่มาของเงิน (เรียงกรรม) → ถังทอดแรก → ปลายทาง → ถังทอดถัดไป …
  const o = bqCur(), P = 6, IW = W - 2 * P, R0 = T.nodes[0], fit = (t, w, px, b) => avCut(String(t || ""), w, px, b);
  let y = 4, s = ""; BQ_G = {}; const HPV = (bqDests.V = HPJ ? hpKids(T) : new Set());
  const hd = (t) => { s += avTx(P, y + 13, t, { s: 12.5, b: 1, c: "#00264D" }); y += 22; };
  const box = (x, w, h, col, on, attr) => `<g${attr || ""}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${on ? bqTn(col) : "#F5F7F9"}" stroke="${on ? col : BQ_C.off}" stroke-width="${on ? 1.6 : 1}"${on ? "" : ` stroke-dasharray="5 3"`}/><rect x="${x}" y="${y}" width="7" height="${h}" rx="3" fill="${on ? col : BQ_C.off}"/>`;
  const SG = bqSenders(D), VK = SG.map((g) => bqKc(g.acts[0].ci));
  for (const R of T.nodes) { VK.push(bqKa(R.ai)); for (const d of bqDests(R)) VK.push(bqEndKey(d)); }
  const VT = bqDupTags(VK); let vi = 0;
  const hh = (h, t) => { s += bqHh(h, P, y, t); y += 26; }; hh(0, "ที่มาของเงิน (เรียงกรรม)");
  const EV = new Map(bqEvents(D).map((e) => [e.no, e])); let evN = null;
  for (const g of SG) {
    if (g.no !== evN) { evN = g.no; const e = EV.get(evN); s += `<g${bqEvA(e)}><title>${esc(e.title)}</title><rect x="${P}" y="${y}" width="${IW}" height="54" rx="8" fill="#FFE0B2" stroke="#EF6C00" stroke-width="1.8"/>` + avTx(P + 12, y + 18, fit((e.no ? `ครั้งที่ ${e.no} ` : "") + e.t, IW - 24, 13, 1), { s: 13, b: 1 }) + avTx(P + 12, y + 33, fit(e.d ? `เปิดรับ ${e.d}${e.wb ? ` · นับเงินถึง ${dtD(e.wb)}` : ""}` : "", IW - 24, 11), { s: 11, c: "#5D4037" }) + avTx(P + 12, y + 47, `${fmt0(e.n)} กรรม · ${bqMx(e.v)}`, { s: 11.5, b: 1, c: "#BF360C" }) + `</g>`; y += 60; }
    const A = g.acts.slice(0, BQ_ACTL), n = A.length + (g.acts.length > BQ_ACTL ? 1 : 0), h = 34 + n * 14 + 4;
    s += box(P, IW, h, BQ_C.don, 1, ` class="bqs"${bqHk(0, g.acts.map((a) => a.i))} data-bqs="${esc(g.k)}" style="cursor:pointer"`) + bqNmT(P + 14, y + 16, g.name, VT[vi++], IW - 24, 12) + avTx(P + 14, y + 30, fit(g.sub, IW - 44, 10.5), { s: 10.5, c: "#546E7A" });
    A.forEach((a, k) => { s += avTx(P + 14, y + 45 + k * 14, fit(bqActL(a), IW - 24, 11), { s: 11, c: "#5D4037" }); });
    if (g.acts.length > BQ_ACTL) s += avTx(P + 14, y + 45 + A.length * 14, `+ อีก ${fmt0(g.acts.length - BQ_ACTL)} กรรม`, { s: 11, b: 1, c: "#1565C0" });
    s += `</g>`; y += h + 6;
  }
  for (const [lab, amt, col, on, cn] of [["ยอดคงเหลือเดิม", R0.B0, BQ_C.bal, o.bal, ""], ["เงินปะปน", R0.mixAll, BQ_C.mix, o.mix, ` · ${fmt0(R0.mixAllN)} ครั้ง`]]) {
    s += box(P, IW, 24, col, on) + avTx(P + 14, y + 16, fit(`${lab} · ${bqMx(amt)}${cn}${on ? ` · ${bqPct(amt, R0.pool)}%` : " · ไม่นับ"}`, IW - 24, 11.5, 1), { s: 11.5, b: 1, c: on ? "#1f2937" : "#9aa3ad" }) + `</g>`;
    y += 30;
  }
  for (const R of T.nodes) {
    if (R.hop === 1) { s += avArr(W / 2, y + 12, AV_IN, "d"); y += 18; hh(1, avDW("ทอดที่ 1 · บัญชีที่รับเงินบริจาค", "ทอดที่ 1 · บัญชีที่วิเคราะห์")); }
    else { y += 10; s += `<line x1="${P}" y1="${y}" x2="${W - P}" y2="${y}" stroke="#CFD8DC" stroke-width="1.5"/>`; y += 8; hh(R.hop, fit(`ทอดที่ ${R.hop} · รับจาก ${bqFrom(T, R).map((f) => `${f.name} ${f.bank}`).join(" / ")}`, W - 2 * P - 46, 12, 1)); }   // แต่ละบัญชี = ส่วนของตัวเอง ไม่มีลูกศรต่อจากบัญชีก่อนหน้า (13 ธ.ค. 69)
    const iv = BQS.vw === "i", H = iv ? 58 : bqNodeHt(T, R); (BQ_G[R.hop] = BQ_G[R.hop] || { n: [] }).n.push([P, y, IW, H]);
    if (iv) { const I = bqWho({ kind: "node", R }); s += `<g class="bqnd"${bqHkN(R)} data-bqn="${R.ai}" data-nobl="1" data-nwt="1" style="cursor:pointer"><rect x="${P}" y="${y}" width="${IW}" height="${H}" rx="9" fill="${bqTn(I.col)}" stroke="${I.col}" stroke-width="1.6"/>${bqIco(P + 6, y + 4, 50, 20, IW, I, VT[vi++], avCut(`ในถัง ${bqMx(R.pool)} · ออก ${bqMx(R.tout)} · ${bqDfT(R)}`, IW - 66, 11, 1), "", IW - 76)}</g>`; } else s += `<g${bqHkN(R)}>` + bqNodeSvg(T, R, o, P, y, IW, VT[vi++]) + `</g>`;
    y += H + 6;
    const DS = bqDests(R), y0 = y, LX = P + 9, RX = P + 22, RW = IW - 22, hz = [], hc = bqP() ? pcDeep(accCol(R.ai)) : "#546E7A";
    let lm = y0 + 28;
    for (const d of DS) {
      const L = bqEndL(d), hk = bqHk(R.hop, d.is), attr = d.kind === "kid" ? ` class="bqnd"${hk} data-bqn="${d.ai}" style="cursor:pointer"` : ` class="bqd"${hk} data-bqd="${d.rid}|${d.k}" style="cursor:pointer"${bqHpN(d)}`;
      if (d.end === "more" || d.end === "less") { const hh = bqEndH(d, 56); lm = y + hh / 2; s += `<line x1="${LX}" y1="${lm}" x2="${RX}" y2="${lm}" stroke="#90A4AE" stroke-width="1.5"/>` + bqMoreSvg(RX, y, RW, hh, d, R); y += hh + 6; continue; }
      lm = y + 28; { const z = !HPJ ? "" : d.kind === "kid" ? (HPV.has(d.ai) ? "via" : "") : d.hp ? (hpOf(d.hp) || {}).st : ""; if (z) hz.push([lm, z]); }
      s += `<line x1="${LX}" y1="${y + 28}" x2="${RX}" y2="${y + 28}" stroke="#90A4AE" stroke-width="1.5"/>` + bqHit(hk, `M${LX - 6},${y + 28} H${RX}`, `M${LX},${y0 - 6} V${y + 28} H${RX}`, hc, `${RX},${y + 28}`, bqHn(DB.accounts[R.ai].name || "", d.kind === "kid" ? DB.accounts[d.ai].name || "" : L.lab)) + box(RX, RW, 56, L.col, 1, attr) +
        bqNmT(RX + 13, y + 16, L.lab, VT[vi++], RW - 46, 12) +
        avTx(RX + 13, y + 31, fit([L.sub, bqWhen(d)].filter(Boolean).join(" · "), RW - Math.max(L.sub ? 44 : 24, bqUse(0, 0, 8, d)[1] + 24), 10.5), { s: 10.5, c: "#546E7A" }) + bqUse(RX + RW - 5, y + (L.tag ? 31 : 33), L.tag ? 7.2 : 8, d)[0] +
        avTx(RX + 13, y + 49, fit(bqAmt(d, R.tout), RW - 80, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" }) + (L.tag ? avTx(RX + RW - 8, y + 49, L.tag, { s: 10.5, b: 1, a: "end", c: L.tc }) : "") + bqBadge(RX + RW - 14, y + 14, d) + bqHpB(RX + RW - 13, y + 49, L.tag ? null : d) + (L.tag ? bqHpB(RX + RW - 36, y + 14, d) : "") + `</g>`;
      y += 62;
    }
    if (DS.length) s += `<line x1="${LX}" y1="${y0 - 6}" x2="${LX}" y2="${lm}" stroke="#90A4AE" stroke-width="1.5"/>`;
    if (hz.length) s += hpDraw([[`M${LX},${y0 - 6} V${Math.max(...hz.map((q) => q[0]))}`, hpBest(hz.map((q) => q[1])), hc], ...hz.map((q) => [`M${LX},${q[0]} H${RX}`, q[1], hc])], []);
    y += 4;
  }
  return `<svg width="${W}" height="${y + 4}" viewBox="0 0 ${W} ${y + 4}" font-family="${AV_FONT}">${pcSvgS(s)}</svg>`;
}
const bqKa = (ai) => "n" + String(DB.accounts[ai].acc || "").replace(/\D/g, "").replace(/^0+/, "");   // คีย์บัญชี (เลขบัญชีเดียวกัน = กล่องเดียวกัน)
function bqKc(ci) { const c = ci != null && ci >= 0 ? DB.cps[ci] : null; if (!c) return ""; const d = String(c[0] || "").replace(/\D/g, "").replace(/^0+/, ""); return /x/i.test(c[0]) || d.length < 6 ? "c" + ci : "n" + d; }
function bqDupTags(keys) {                                               // บัญชีเดียวกันหลายกล่อง = แท็ก ลำดับ/ทั้งหมด ตามลำดับที่วาด (ผู้ใช้สั่ง 11 ธ.ค. 69 "ใส่เลขกำกับด้วยเช่น 1/2, 2/2")
  const n = new Map(), k2 = new Map(); for (const k of keys) if (k) n.set(k, (n.get(k) || 0) + 1);
  return keys.map((k) => { if (!k || n.get(k) < 2) return ""; const i = (k2.get(k) || 0) + 1; k2.set(k, i); return `${i}/${n.get(k)}`; });
}
function bqTag(x, y, t) {                                                // แท็กลำดับหน้าชื่อ : คืน [svg, ความกว้าง]
  if (!t) return ["", 0]; const w = 10 + t.length * 6.4;
  return [`<rect x="${x}" y="${y - 11}" width="${w}" height="15" rx="7.5" fill="#C62828"/><text x="${x + w / 2}" y="${y}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${t}</text>`, w + 5];
}
const bqTw = (t, z, b) => (t ? (typeof susW === "function" ? susW(t, z, b) : String(t).length * z * 0.55) : 0);
function bqNmT(x, y, name, tag, w, z) {                                  // ชื่อบัญชี + แท็กลำดับต่อท้ายชื่อ (ผู้ใช้สั่ง 13 ธ.ค. 69 "ตัวเลข 1/2 2/2 ไปวางไว้ หลังชื่อ บช" ; ห้ามกลับไปไว้หน้าชื่อ)
  const t = avCut(String(name || ""), w - (tag ? 16 + tag.length * 6.4 : 0), z, 1); return avTx(x, y, t, { s: z, b: 1 }) + bqTag(x + bqTw(t, z, 1) + 6, y, tag)[0];
}
function bqNm2(name, w, z) {                                             // ชื่อยาว = 2 บรรทัด ตัดที่ขอบคำ
  name = String(name || ""); if (bqTw(name, z, 1) <= w) return [name]; let a = "";
  const sg = typeof Intl !== "undefined" && Intl.Segmenter ? [...new Intl.Segmenter("th", { granularity: "word" }).segment(name)].map((q) => q.segment) : name.split(/(?<= )/);
  for (const q of sg) { if (bqTw(a + q, z, 1) > w) break; a += q; } if (!a.trim()) return [avCut(name, w, z, 1)];
  const sp = a.lastIndexOf(" "); if (sp > a.length * 0.55 && !/\s$/.test(a)) a = a.slice(0, sp + 1);
  return [a.trim(), name.slice(a.length).trim()];
}
/* กล่องผู้รับเงิน (แคบลง สูงขึ้น ; ผู้ใช้สั่ง 13 ธ.ค. 69 "กล่องดูยาวเกินไป และเตี้ยเกินไปขยายให้สูงอีกนิด") : ชื่อ 1–2 บรรทัด / ธนาคาร เลขบัญชี / หมายเหตุ */
const BQ_CE = 236;
function bqEL(L, note) { const nm = bqNm2(L.lab, BQ_CE - 52, 12.5), n = nm.length + (L.sub ? 1 : 0) + (note ? 1 : 0); return { nm, n, h: Math.max(58, n * 16 + 16) }; }
function bqEBody(b, L, note, nc) {
  const E = b.el, x = b.x + 17, U = b.kind === "end" ? bqUse(b.x + (b.w || BQ_CE) - 6, b.y + b.h - 15, 10, b.d, 2) : ["", 0], uw = U[1] ? U[1] + 24 : 0; let y = b.y + (b.h - E.n * 16) / 2 + 12.5, s = "";
  E.nm.forEach((t, k) => { const z = k === E.nm.length - 1; s += bqNmT(x, y, t, z ? b.tag : "", BQ_CE - (k ? 26 : 52), 12.5); y += 16; });
  if (L.sub) { s += avTx(x, y, avCut(L.sub, BQ_CE - (note ? 40 : Math.max(40, uw)), 11), { s: 11, c: "#546E7A" }); y += 16; }
  return s + (note ? avTx(x, y, avCut(note, BQ_CE - Math.max(26, uw), 10.5, 1), { s: 10.5, b: 1, c: nc }) : "") + U[0];
}
const bqEndKey = (d) => (d.kind === "kid" ? bqKa(d.ai) : d.end === "more" || d.end === "less" || d.end === "cash" ? "" : d.cis && bqNa(d) > 1 ? "p" + d.u : bqKc(d.ci));
function bqFrom(T, R) {                                                  // ถังทอดถัดไป : รับจากถังใด เท่าไร คิดเป็น % ของเงินที่ถังนั้นโอนออก (ผู้ใช้สั่ง 11 ธ.ค. 69)
  if (R.hop === 1) return [];
  const m = new Map(), c = new Map(); for (const x of R.arr) { m.set(x.from, (m.get(x.from) || 0) + x.amt); c.set(x.from, (c.get(x.from) || 0) + 1); }
  return [...m].map(([id, v]) => { const P = T.nodes[id]; return P ? { name: DB.accounts[P.ai].name || bqAccL(P.ai), bank: DB.accounts[P.ai].bank || "", amt: v, n: c.get(id) || 0, out: P.tout, pct: P.tout > 0 ? (v / P.tout) * 100 : 0 } : null; }).filter(Boolean);
}
function bqRecv(R) {                                                     // บรรทัดวันเวลารับเงินเข้าถัง (ผู้ใช้ชี้ 11 ธ.ค. 69 "กล่องที่ลูกศรชี้ไม่มีวันที่ระบุ")
  const A = R.arr.slice().sort((a, b) => DB.tx[a.i][1] - DB.tx[b.i][1] || a.i - b.i), a = A[0], z = A[A.length - 1]; if (!a) return "";
  return `${R.hop === 1 ? "รับบริจาค" : "รับเงิน"} ${bqWhen({ t0: DB.tx[a.i][1], i0: a.i, t1: DB.tx[z.i][1], i1: z.i, n: A.length })}`;
}
const bqFromTxt = (f) => `↳ ${nf(f.pct, 1)}% ของยอดที่ ${String(f.name).replace(/^(น\.ส\.|นางสาว|นาง|นาย|ด\.ช\.|ด\.ญ\.|MRS?\.?|MISS|MS\.?)\s*/i, "")}${f.bank ? " " + f.bank : ""} โอนออก`;
function bqPartRows(R, o) { o = bqO(o, R.hop);                                               // 3 บรรทัดในกล่องถัง : คงเหลือเดิม / บริจาค (ไล่มา) / ปะปน = ยอด + % ของถัง (ผู้ใช้สั่ง 11 ธ.ค. 69)
  return [[BQ_C.bal, "คงเหลือเดิม", R.B0, o.bal, ""], [R.hop === 1 ? BQ_C.don : BQ_C.prv, R.hop === 1 ? avDW("บริจาค", "เงินเข้า") : "ไล่มา", R.tin, 1, ` · ${fmt0(R.arr.length)} ${R.hop === 1 ? "กรรม" : "ครั้ง"}`], [BQ_C.mix, "ปะปน", R.mixAll, o.mix, ` · ${fmt0(R.mixAllN)} ครั้ง`]]
    .map(([c, l, v, on, n]) => `<tspan fill="${on ? c : "#B0BEC5"}" font-weight="700">■</tspan><tspan fill="${on ? "#263238" : "#9aa3ad"}"> ${l} ${bqMx(v)}${n} · ${on ? bqPct(on === 1 && l === "ปะปน" ? R.mix : v, R.pool) + "%" : "ไม่นับ"}</tspan>`);
}
function bqDonPill(x, y, amt, n, side) {                                 // ป้ายเหลือง ยอดรวมเงินบริจาค (ตัวเลขตามปุ่ม เต็ม / ย่อ) ; side = วางขวาของจุด x
  const t = `บริจาค ${M(amt)} (${fmt0(n)} กรรม)`, w = (typeof susW === "function" ? susW(t, 11.5, 1) : t.length * 6.4) + 18, x0 = side ? x + 10 : x - w / 2;
  return `<g><rect x="${x0}" y="${y - 10}" width="${w}" height="20" rx="10" fill="#FFD403" stroke="#E0A800"/><text x="${x0 + w / 2}" y="${y + 4.5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3E2723">${esc(t)}</text></g>`;
}
const BQ_ACTL = 6;                                                       // จำนวนกรรมที่เขียนในกล่องผู้โอน (ที่เหลือ = "+ อีก n กรรม" ; กดกล่อง = ครบทุกกรรม)
function bqSenders(D) {                                                  // ที่มาเงินบริจาค เรียงกรรม : 1 กล่อง = ผู้โอน 1 ราย ใน 1 เหตุการณ์ (เหตุการณ์เรียงตามวันที่เปิดรับ คงเลขครั้งเดิม ผู้ใช้สั่ง 14 ธ.ค. 69 แล้วเรียงตามกรรมแรก)
  const M_ = new Map();
  for (const a of D.acts) { const no = a.cp ? a.cp.no : 0, k = no + "|" + (a.ci != null && a.ci >= 0 ? "c" + a.ci : "u" + a.n); let g = M_.get(k); if (!g) M_.set(k, (g = { k, no, name: a.N[0], sub: a.N[1], acts: [], amt: 0 })); g.acts.push(a); g.amt += a.amt; }
  return [...M_.values()].sort((x, y) => evOrd(x.no) - evOrd(y.no) || x.acts[0].n - y.acts[0].n);
}
// เหตุการณ์ที่เปิดรับของกรรมที่เลือก (ผู้ใช้สั่ง 12 ธ.ค. 69 "แสดงเหตุการณ์ที่เปิดรับบริจาคด้วย บอกห้วงเวลา") : ห้วงเปิดรับ = ข้อความ / สลิปในไลน์ ; ห้วงที่นับเงิน = ถึงก่อนวันที่พบเรื่องถัดไป
const bqDr = (a, b) => (!a ? "" : !b || a === b ? dtD(a) : a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8, 10)}–${dtD(b)}` : `${dtD(a)} – ${dtD(b)}`);
function bqEvents(D) {
  const M_ = new Map(), SC = avScopes();
  for (const a of D.acts) { const no = a.cp ? a.cp.no : 0; let e = M_.get(no); if (!e) { const c = a.cp, w = SC.find((x) => x.k === "c" + no), t = c ? (DB.rel && DB.rel.cases && DB.rel.cases[no]) || c.title : typeof avAllM === "function" && avAllM() ? (AKC.L ? AV_NOLN : "เงินเข้าบัญชีนี้") : "ไม่อยู่ในช่วงเปิดรับ"; M_.set(no, (e = { no, t, title: c ? c.title : "", d: c ? bqDr(c.a, c.b) : "", w: w ? bqDr(w.a, w.b) : "", wb: w ? w.b : "", n: 0, v: 0 })); } e.n++; e.v += a.amt; }
  return [...M_.values()].sort((x, y) => evOrd(x.no) - evOrd(y.no));
}
const bqEvA = (e) => (e.no ? ` class="bqev" data-bqev="${e.no}" style="cursor:pointer"` : "");
const bqActL = (a) => `(${a.n}) ${avD(a.t, a.i)} · ${bqMx(a.amt)}${a.ln && AV_CHK[a.ln[7]] ? " " + AV_CHK[a.ln[7]][0] : ""}`;
const BQ_LN = ["#1F4E9E", "#00796B", "#8E24AA", "#B45309", "#C2185B", "#558B2F", "#5D4037", "#0277BD"];   // สีเส้นของแต่ละบัญชีที่โอนออก (คอลัมน์เดียวกันไม่ซ้ำกันใน 8 บัญชีแรก)
/* จุดต่อเส้นที่ขอบกล่อง b : เลือกให้ตรงกับกล่องปลายทางที่ใกล้กึ่งกลางที่สุดและยังอยู่ในความสูงของกล่อง = เส้นนั้นเป็นเส้นตรง ไม่หักมุม (ผู้ใช้สั่ง 13 ธ.ค. 69 "บางเส้นไม่ต้องหักมุม") ; ไม่มีกล่องใดตรง = กึ่งกลาง */
const bqPort = (b, ys) => { const m = b.y + b.h / 2, L = ys.filter((q) => q >= b.y + 14 && q <= b.y + b.h - 14).sort((p, q) => Math.abs(p - m) - Math.abs(q - m)); return L.length ? L[0] : m; };
function bqFlow(T, D) {
  bqDests.V = HPJ ? hpKids(T) : null;                                                 // ผังแนวนอน : เส้นมุมฉากแบบบัส (แบบผังอื่นในหน้านี้) ตัวเลขไม่อยู่บนเส้น ; ตัวอักษรน้อยที่สุด
  const o = bqCur(), LM = bqLn(), CW = LM ? bqNodeW(T, o) : 344, CE = LM ? BQ_CE : CW, CW0 = LM ? 224 : 252, cw = [CW0], GAP0 = 90, GAP = 110, GB = LM ? 22 : 30, BH = LM ? 44 : 70, VG = 12, X0 = 10, LH = 14, EW = 216, EG = 44, EX = X0 + EW + EG;   // EW = คอลัมน์เหตุการณ์ที่เปิดรับ (ซ้ายสุด)
  const R0 = T.nodes[0], SD = bqSenders(D), T_ = (x, y, t, z) => avTx(x, y, t, z), fit = (t, w, px, b) => avCut(String(t || ""), w, px, b);
  const gp = [], cx = (h) => { let x = EX; for (let k = 0; k < h; k++) x += k === 0 ? CW0 + (gp[0] || GAP0) : (cw[k] || CW) + (gp[k] || GAP); return x; };   // gp[k] = ช่องระหว่างคอลัมน์ k กับ k + 1 : พอดีกับป้ายที่ยาวที่สุดของช่องนั้น (ผู้ใช้สั่ง 13 ธ.ค. 69 "ไม่เหลือพื้นที่ด้านหลังเลข % มากเกิน")
  const tWd = (t, z, b) => (t ? (typeof susW === "function" ? susW(t, z, b) : String(t).length * z * 0.55) : 0), lbW = (L) => Math.max(tWd(L[0], 12, 1), tWd(L[1], 10.5));
  const lbE = (b, c) => [bqAmt(c.d, b.R.tout), bqWhen(c.d)], lbS = (g) => { const A = g.acts, a = A[0], z = A[A.length - 1]; return A.length === 1 ? [bqActL(a).replace(/^(\(\d+\)) (.*?) · /, "$1 "), avD(a.t, a.i)] : [`${bqMx(g.amt)} · ${fmt0(A.length)} กรรม`, bqWhen({ t0: a.t, i0: a.i, t1: z.t, i1: z.i, n: A.length })]; };
  const cols = [[]];
  for (const g of SD) { const n = Math.min(g.acts.length, BQ_ACTL) + (g.acts.length > BQ_ACTL ? 1 : 0); cols[0].push({ kind: "snd", g, h: LM && g.acts.length === 1 ? 48 : 34 + n * LH + 6, col: BQ_C.don, on: 1 }); }
  cols[0].push({ kind: "src", lab: "ยอดคงเหลือเดิม", amt: R0.B0, col: BQ_C.bal, on: o.bal, h: 28 });
  cols[0].push({ kind: "src", lab: "เงินปะปน", cn: ` · ${fmt0(R0.mixAllN)} ครั้ง`, amt: R0.mixAll, col: BQ_C.mix, on: o.mix, h: 28 });
  const nodeOf = new Map(T.nodes.map((n) => [n.hop + ":" + n.ai, n])), placed = new Set();
  cols[1] = [{ kind: "node", R: R0, h: bqNodeHt(T, R0) }]; placed.add(R0.id);
  for (let h = 1; cols[h] && cols[h].length; h++) {
    const nx = [];
    for (const b of cols[h]) { if (b.kind !== "node") continue; b.ch = [];
      for (const d of bqDests(b.R)) { if (d.kind === "kid") { const ch = nodeOf.get(b.R.hop + 1 + ":" + d.ai); if (!ch) continue; if (placed.has(ch.id)) { const rb = { kind: "ref", R: ch, P: b.R, d, h: BH }; if (LM) { rb.el = bqEL(bqEndL(d), "ดู"); rb.h = rb.el.h; } nx.push(rb); b.ch.push(rb); continue; }   // ถังนี้มีกล่องแล้ว (รับจากบัญชีอื่นด้วย) = กล่องอ้างอิง ยอดที่โอนจากบัญชีนี้
          placed.add(ch.id); const nb = { kind: "node", R: ch, h: bqNodeHt(T, ch), d }; nx.push(nb); b.ch.push(nb); }
        else { const eb = { kind: "end", d, R: b.R, h: bqEndH(d, BH) }; if (LM) { if (d.end === "more" || d.end === "less") eb.h = Math.max(58, eb.h); else { const L = bqEndL(d); eb.el = bqEL(L, L.tag); eb.h = eb.el.h; } } nx.push(eb); b.ch.push(eb); } } }
    if (nx.length) cols[h + 1] = nx;
  }
  cols.forEach((C, h) => { if (h) { cw[h] = C.some((b) => b.kind === "node") ? Math.max(CW, CE) : CE; C.forEach((b) => { b.w = b.kind === "node" ? CW : CE; }); } });
  const EV = bqEvents(D).map((e) => ({ e, x: X0, y: 0, h: 82, a: 0, b: 0, B: [] })), evOf = new Map(EV.map((x) => [x.e.no, x]));
  let y = 30, lastNo = null; for (const b of cols[0]) { const ev = b.kind === "snd" ? evOf.get(b.g.no) : null, no = ev ? ev.e.no : null;
    if (no !== lastNo && lastNo !== null) { const p = evOf.get(lastNo); y = Math.max(y, p.y + p.h + VG) + 10; }
    if (ev && no !== lastNo) ev.y = y; lastNo = no; b.x = cx(0); b.y = y; y += b.h + VG; if (ev) ev.B.push(b); }
  cols[1][0].x = cx(1); cols[1][0].y = 30;                                 // ถังแรกอยู่บนสุด (เดิมกึ่งกลางรายชื่อผู้โอน : เปิดมาไม่เห็นถัง + ผังสูงเกินจำเป็น)
  // แต่ละบัญชีที่โอนออก = แถบของตัวเอง (สีเส้น + พื้นอ่อน + ป้าย จาก …) : บัญชีถัดไปในคอลัมน์เดียวกันเริ่มใต้กลุ่มผู้รับของบัญชีก่อนหน้า เส้นตั้งจึงไม่ซ้อนกัน
  // (ผู้ใช้แจ้ง 13 ธ.ค. 69 "เส้นเลยเชื่อมกันหมดดูงงมากว่าเงินมาจากบัญชีไหน" — เดิมเส้นตั้งของทุกบัญชีอยู่แนวเดียวกัน อ่านเป็นทุกบัญชีโอนไปทุกกล่อง ; ห้ามกลับไปใช้แกนร่วม)
  // 13 ธ.ค. 69 ค่ำ (ผู้ใช้แจ้ง "แก้บัคกล่องนภัส แยกมาด้านล่างเพราะไปทับกล่องสีด้านบน และกล่องสีจากแถวต่อ ๆ ไป ไม่มีหรอ") : ทุกบัญชีที่โอนต่อตั้งแต่ทอดที่ 2 มีกรอบสีของตัวเอง
  // กรอบคลุมบัญชี + ผู้รับทุกทอดที่ต่อจากบัญชีนั้น (กรอบลูกอยู่ในกรอบแม่ ไม่ตัดกัน) ; กล่องถัดไปทุกคอลัมน์เริ่มใต้กรอบเสมอ
  const PR = cols.map((C) => C.filter((b) => b.kind === "node" && b.ch && b.ch.length)), LB = 22, free = cols.map(() => 30);
  PR.forEach((L, h) => L.forEach((b, i) => { b.mp = h > 1; b.lc = bqP() ? pcDeep(accCol(b.R.ai)) : b.mp ? BQ_LN[(i + h) % BQ_LN.length] : "#00264D"; }));
  const pad = (b, h) => { b.dh = h; b.dp = 0; if (!b.ch) return; for (const c of b.ch) { pad(c, h + 1); b.dh = Math.max(b.dh, c.dh); if (c.mp) b.dp = Math.max(b.dp, c.dp + 1); } };   // dh = คอลัมน์ลึกสุดของสาย / dp = จำนวนชั้นกรอบที่ซ้อนอยู่ข้างใน
  pad(cols[1][0], 1); const PD = (b) => (b.mp ? 9 + 6 * b.dp : 0);
  if (LM) { gp[0] = Math.max(90, Math.ceil(Math.max(0, ...cols[0].filter((b) => b.kind === "snd").map((b) => lbW(lbS(b.g))))) + 8 + 8 + GB + 6);
    PR.forEach((L, h) => { if (h < 1 || !L.length) return; let w = 0; for (const b of L) for (const c of b.ch) if (c.d && c.d.end !== "less") w = Math.max(w, lbW(lbE(b, c)) + PD(c)); gp[h] = Math.max(90, Math.ceil(w) + GB + 9 + 20); }); }
  const place = (b, h) => {
    b.x = cx(h); b.y = free[h] + PD(b); b.sb = b.y + b.h; free[h] = b.sb + VG; if (!b.ch || !b.ch.length) return;
    b.by = Math.max(free[h + 1], b.y); free[h + 1] = b.by + (b.mp ? LB : 0);
    for (const c of b.ch) { place(c, h + 1); b.sb = Math.max(b.sb, c.sb + PD(c)); }
    if (b.mp) for (let k = h; k < free.length; k++) free[k] = Math.max(free[k], b.sb + PD(b) + VG);
  };
  place(cols[1][0], 1);
  const W = cx(cols.length - 1) + cw[cols.length - 1] + X0 + 6 + Math.max(0, ...PR.flat().map((b) => PD(b))), Hh = Math.max(...cols.flat().map((b) => b.y + b.h + 4), ...PR.flat().map((b) => b.sb + PD(b)), ...EV.map((v) => v.y + v.h)) + 12, mid = (b) => b.y + b.h / 2;
  { const all = cols.flatMap((C, h) => C.map((b) => [h, b])).sort((p, q) => p[0] - q[0] || p[1].y - q[1].y).map((x) => x[1]);
    const tg = bqDupTags(all.map((b) => (b.kind === "snd" ? bqKc(b.g.acts[0].ci) : b.kind === "node" || b.kind === "ref" ? bqKa(b.R.ai) : b.kind === "end" ? bqEndKey(b.d) : "")));
    all.forEach((b, k) => { b.tag = tg[k]; }); }
  let e = "", s = "";
  cols.forEach((C, h) => { s += bqHh(h, cx(h), 2, h === 0 ? "ที่มาของเงิน (เรียงกรรม)" : h === 1 ? avDW("ทอดที่ 1 · บัญชีที่รับเงินบริจาค", "ทอดที่ 1 · บัญชีที่วิเคราะห์") : `ทอดที่ ${h} · ผู้รับเงินจากทอดที่ ${h - 1}`); });
  s += T_(X0, 16, "เหตุการณ์ที่เปิดรับ · ห้วงเวลา", { s: 12.5, b: 1, c: "#00264D" });
  for (const v of EV) { const ys = v.B.map((b) => b.y + 18), m = ys.find((q) => q >= v.y + 12 && q <= v.y + v.h - 12) || v.y + 24, bx = X0 + EW + 16, E_ = v.e;   // เหตุการณ์ → ผู้โอนของเหตุการณ์นั้น (เส้นมุมฉาก)
    e += `<path d="M${X0 + EW},${m} H${bx} M${bx},${Math.min(m, ...ys)} V${Math.max(m, ...ys)}${ys.map((q) => ` M${bx},${q} H${EX - 8}`).join("")}" stroke="#EF6C00" stroke-width="2" fill="none"/>` + ys.map((q) => avArr(EX - 1, q, "#EF6C00")).join("");
    s += `<g${bqEvA(E_)}><title>${esc(E_.title)}</title><rect x="${X0}" y="${v.y}" width="${EW}" height="${v.h}" rx="9" fill="#FFE0B2" stroke="#EF6C00" stroke-width="1.8"/>` + T_(X0 + 12, v.y + 19, fit((E_.no ? `ครั้งที่ ${E_.no} ` : "") + E_.t, EW - 22, 12.5, 1), { s: 12.5, b: 1 }) + T_(X0 + 12, v.y + 36, fit(E_.d ? `เปิดรับ ${E_.d}` : "", EW - 22, 11.5, 1), { s: 11.5, b: 1, c: "#5D4037" }) + T_(X0 + 12, v.y + 52, fit(E_.wb ? `นับเงินถึง ${dtD(E_.wb)}` : "", EW - 22, 10.5), { s: 10.5, c: "#6D4C41" }) + T_(X0 + 12, v.y + 71, `${fmt0(E_.n)} กรรม · ${bqMx(E_.v)}`, { s: 12, b: 1, c: "#BF360C" }) + `</g>`; }
  const lab = (x, yy, t, c) => `<text x="${x}" y="${yy}" font-size="11" font-weight="700" fill="${c || "#374151"}" stroke="#fff" stroke-width="3.5" paint-order="stroke">${esc(t)}</text>`;
  const ll = (x, yy, t, z, b, c) => (t ? `<text x="${x}" y="${yy}" font-size="${z}"${b ? ` font-weight="700"` : ""} fill="${c}" stroke="#fff" stroke-width="3" stroke-opacity=".75" paint-order="stroke">${esc(t)}</text>` : "");   // ป้ายบนเส้น
  const nb0 = cols[1][0], bxL = nb0.x - (LM ? GB + 6 : 30), ys0 = cols[0].map((b) => mid(b)), my0 = bqPort(nb0, ys0);
  e += `<path d="M${bxL},${Math.min(my0, ...ys0)} V${Math.max(my0, ...ys0)}" stroke="${AV_IN}" stroke-width="2.2" fill="none"/><path d="M${bxL},${my0} H${nb0.x - 9}" stroke="${AV_IN}" stroke-width="2.4" fill="none"/>` + avArr(nb0.x - 1, my0, AV_IN);
  for (const b of cols[0]) { const yy = mid(b), c = b.on ? b.col : BQ_C.off; e += `<path d="M${b.x + CW0},${yy} H${bxL}" stroke="${c}" stroke-width="2.2" fill="none"${b.on ? "" : ` stroke-dasharray="6 4"`}/><circle cx="${bxL}" cy="${yy}" r="3" fill="${b.on ? AV_IN : BQ_C.off}"/>`;
    if (b.kind === "snd") s += bqHit(bqHk(0, b.g.acts.map((a) => a.i)), `M${b.x + CW0},${yy} H${bxL}`, `M${b.x + CW0},${yy} H${bxL} V${my0} H${nb0.x - 9}`, "#C99A00", `${nb0.x - 1},${my0}`, bqHn(b.g.name, DB.accounts[nb0.R.ai].name || ""));
    if (LM && b.kind === "snd") { const t = lbS(b.g); s += `<g class="bqll"${bqHk(0, b.g.acts.map((a) => a.i))}${bqHn(b.g.name, DB.accounts[nb0.R.ai].name || "")} data-bqs="${esc(b.g.k)}" style="cursor:pointer">` + ll(b.x + CW0 + 8, yy - 7, t[0], 12, 1, "#6D4C00") + ll(b.x + CW0 + 8, yy + 16, t[1], 10.5, 0, "#546E7A") + `</g>`; } }

  const HPV = HPJ ? hpKids(T) : new Set(), HPP = [], HPA = [];            // เส้นเหลือง : เงินที่ไปถึงการช่วยเหลือ (helpmk.js)
  for (let h = 1; cols[h]; h++) for (const b of cols[h]) { if (b.kind !== "node" || !b.ch || !b.ch.length) continue;
    const bx = b.x + CW + GB, ky = b.ch.map((c) => mid(c)), py = bqPort(b, ky), lc = b.lc, cxx = cx(h + 1);
    if (b.mp) { e += `<rect class="bqfr" x="${b.x - PD(b)}" y="${b.y - PD(b)}" width="${cx(b.dh) + cw[b.dh] - b.x + 2 * PD(b)}" height="${b.sb - b.y + 2 * PD(b)}" rx="14" fill="${lc}" fill-opacity=".085" stroke="${lc}" stroke-opacity=".6" stroke-width="1.5"/>`;
      s += T_(cxx + 2, b.by + 13, fit(`จาก ${DB.accounts[b.R.ai].name || ""} ${bqAccL(b.R.ai)}`, cw[h + 1] - 6, 12, 1), { s: 12, b: 1, c: avInk(lc) }); }
    e += `<path d="M${b.x + CW},${py} H${bx}" stroke="${lc}" stroke-width="2.6" fill="none"/><circle cx="${b.x + CW}" cy="${py}" r="4.5" fill="${lc}"/><path d="M${bx},${Math.min(py, ...ky)} V${Math.max(py, ...ky)}" stroke="${lc}" stroke-width="2.4" fill="none"/>`;
    if (HPV.size) { const z = b.ch.map((c) => (c.kind === "end" ? (c.d && c.d.hp ? (hpOf(c.d.hp) || {}).st : "") : HPV.has(c.R.ai) ? "via" : "")); const on = b.ch.filter((c, i) => z[i]), ys = on.map(mid), st = hpBest(z.filter(Boolean)); if (on.length) { HPP.push([`M${b.x + CW},${py} H${bx} M${bx},${Math.min(py, ...ys)} V${Math.max(py, ...ys)}`, st, lc]); b.ch.forEach((c, i) => { if (!z[i]) return; HPP.push([`M${bx},${mid(c)} H${c.x - 11}`, z[i], lc]); HPA.push([c.x - 1, mid(c), z[i], lc]); }); } }
    s += bqHit(bqHk(b.R.hop, b.R.take.map((k) => k.i)), `M${b.x + CW},${py} H${bx} M${bx},${Math.min(py, ...ky)} V${Math.max(py, ...ky)}`, "", "", "", bqHn(DB.accounts[b.R.ai].name || "", "ผู้รับทุกราย"));
    for (const c of b.ch) { const yy = mid(c), kd = c.kind !== "end"; e += `<path d="M${bx},${yy} H${c.x - 9}" stroke="${lc}" stroke-width="${kd ? 3.4 : 1.8}" fill="none"/>` + avArr(c.x - 1, yy, lc); const hk = c.d ? bqHk(b.R.hop, c.d.is) : "", hn = bqHn(DB.accounts[b.R.ai].name || "", (c.kind === "end" ? bqEndL(c.d).lab : DB.accounts[c.R.ai].name || "")); if (c.d) s += bqHit(hk, `M${bx},${yy} H${c.x - 6}`, `M${b.x + CW},${py} H${bx} V${yy} H${c.x - 9}`, lc, `${c.x - 1},${yy}`, hn);
      if (LM && c.d && c.d.end !== "less") { const t = lbE(b, c), d = c.d; s += `<g class="bqll"${hk}${hn} ${d.kind === "kid" ? `data-bqn="${d.ai}"` : `data-bqd="${d.rid}|${d.k}"`} style="cursor:pointer">` + ll(bx + 9, yy - 7, t[0], 12, 1, avInk(lc)) + ll(bx + 9, yy + 16, t[1], 10.5, 0, "#546E7A") + `</g>`; } } }
  if (HPP.length) e += hpDraw(HPP, HPA);
  const frame = (b, col, on, attr, w) => `<g${attr || ""}><rect x="${b.x}" y="${b.y}" width="${w || b.w || CW}" height="${b.h}" rx="8" fill="${on ? bqTn(col) : "#F5F7F9"}" stroke="${on ? col : BQ_C.off}" stroke-width="${on ? 1.8 : 1}"${on ? "" : ` stroke-dasharray="5 3"`}/><rect x="${b.x}" y="${b.y}" width="8" height="${b.h}" rx="3" fill="${on ? col : BQ_C.off}"/>`;
  for (const b of cols[0]) {
    if (b.kind === "snd") { const g = b.g, A = g.acts.slice(0, BQ_ACTL);
      s += frame(b, b.col, 1, ` class="bqs"${bqHk(0, g.acts.map((a) => a.i))} data-bqs="${esc(g.k)}" style="cursor:pointer"`, CW0) + bqNmT(b.x + 15, b.y + (LM && A.length === 1 ? 20 : 16), g.name, b.tag, CW0 - 24, 12) + T_(b.x + 15, b.y + (LM && A.length === 1 ? 36 : 30), fit(g.sub, CW0 - 42, 10.5), { s: 10.5, c: "#546E7A" });
      if (!(LM && A.length === 1)) A.forEach((a, k) => { s += T_(b.x + 15, b.y + 45 + k * LH, fit(bqActL(a), CW0 - 24, 11), { s: 11, c: "#5D4037" }); });
      if (g.acts.length > BQ_ACTL) s += T_(b.x + 15, b.y + 45 + A.length * LH, `+ อีก ${fmt0(g.acts.length - BQ_ACTL)} กรรม`, { s: 11, b: 1, c: "#1565C0" });
      s += `</g>`; continue; }
    s += frame(b, b.col, b.on, "", CW0) + T_(b.x + 15, b.y + 18, fit(`${b.lab} · ${bqMx(b.amt)}${b.cn || ""}${b.on ? ` · ${bqPct(b.amt, R0.pool)}%` : " · ไม่นับ"}`, CW0 - 24, 11.5, 1), { s: 11.5, b: 1, c: b.on ? "#1f2937" : "#9aa3ad" }) + `</g>`;
  }
  for (let h = 1; cols[h]; h++) for (const b of cols[h]) {
    if (b.kind === "node") { s += `<g${bqHkN(b.R)}>` + bqNodeSvg(T, b.R, o, b.x, b.y, CW, b.tag) + `</g>`; continue; }
    if (b.kind === "ref") { const L = bqEndL(b.d); s += frame(b, bqP() ? accCol(b.R.ai) : BQ_C.prv, 1, ` class="bqnd"${b.d ? bqHk(b.R.hop - 1, b.d.is) : ""} data-bqn="${b.R.ai}" style="cursor:pointer"`) + bqEBody(b, L, "↑ ดูถังด้านบน", "#E65100") + `</g>`; continue; }
    const d = b.d, L = bqEndL(d);
    if (d.end === "more" || d.end === "less") { s += `<g${bqHk(b.R.hop, d.is)}>` + bqMoreSvg(b.x, b.y, b.w, b.h, d, b.R) + `</g>`; continue; }
    s += frame(b, L.col, 1, ` class="bqd"${bqHk(b.R.hop, d.is)} data-bqd="${d.rid}|${d.k}" style="cursor:pointer"${bqHpN(d)}`) + bqEBody(b, L, L.tag, L.tc) + bqBadge(b.x + b.w - 17, b.y + 17, d) + bqHpB(b.x + b.w - 3, b.y + b.h - 3, d) + `</g>`;
  }
  bqGeo(cols, (h) => cx(h), (h) => cw[h], Hh);
  return `<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" font-family="${AV_FONT}">${pcSvgS(e + s)}</svg>`;
}
function bqEvModal(no) {                                                 // กดเหตุการณ์ = ข้อความเปิดรับในไลน์ + ห้วงเวลา + กรรมของเหตุการณ์
  const D = bqData(), A = D.acts.filter((a) => a.cp && a.cp.no === no), e = bqEvents(D).find((x) => x.no === no); if (!e || !A.length) return; const c = A[0].cp;
  openModal(`<div class="modal-h"><h3>ครั้งที่ ${no} ${esc(c.title || "")}</h3><button class="ibx" data-close title="ปิด">✕</button></div><p><b>เปิดรับ</b> ${esc(e.d)} (ข้อความ / สลิปในไลน์กลุ่ม) · <b>ห้วงที่นับเงิน</b> ${esc(e.w)} · ${fmt0(e.n)} กรรม · ${avB(e.v)} บาท</p>${c.msg ? `<details class="acc"><summary>ข้อความเปิดรับ</summary><p>${esc(c.msg)}</p></details>` : ""}<div id="bqSm"></div>`, "wide xw");
  xtMount($("#bqSm"), { id: "avbqe", title: "กรรมฉ้อโกงของเหตุการณ์นี้", rows: A, sort0: [[0, 0]], xl: () => ["ไล่กรรมแบบถังเงิน เหตุการณ์", "ครั้งที่ " + no],
    cols: [["กรรมที่", (a) => a.n, "n", (a) => `<b>(${a.n})</b>`], ["วันเวลา", (a) => tlIso(a.t, a.i), "d", (a) => esc(avDT(a.t, a.i))], ["ผู้โอน", (a) => `${a.N[0]} ${a.N[1]}`, "t", (a) => `<b>${esc(a.N[0])}</b> <small class="muted">${esc(a.N[1])}</small>`], ["ยอดเงิน", (a) => a.amt, "a", (a) => `<span class="amt-in">${avB(a.amt)}</span>`]],
    rowAttr: (a) => `data-avti="${a.i}" class="click"`, lims: [100, 0] });
  $("#modalBox").onclick = (ev) => { if (ev.target.closest("[data-close]")) { $("#modal").hidden = true; return; } const t = ev.target.closest("[data-avti]"); if (t) txModal(+t.dataset.avti); };
}
function bqSendModal(k, ln) {                                              // กดกล่องผู้โอน = ทุกกรรมของผู้โอนรายนั้น
  const g = bqSenders(bqData()).find((x) => x.k === k); if (!g) return; if (ln && window.lp && lp.one(g.acts.map((a) => a.i))) return;
  openModal(`<div class="modal-h"><h3>${esc(g.name)} <small>${esc(g.sub || "")}</small></h3><button class="ibx" data-close title="ปิด">✕</button></div><p class="muted">${fmt0(g.acts.length)} กรรม · ${avB(g.amt)} บาท</p><div id="bqSm"></div>`, "wide xw");
  xtMount($("#bqSm"), { id: "avbqs", title: "กรรมฉ้อโกง (ผู้บริจาคโอนเข้า)", rows: g.acts, sort0: [[0, 0]], xl: () => ["ไล่กรรมแบบถังเงิน ผู้โอน", g.name],
    cols: [["กรรมที่", (a) => a.n, "n", (a) => `<b>(${a.n})</b>`], ["วันเวลา", (a) => tlIso(a.t, a.i), "d", (a) => esc(avDT(a.t, a.i))], ["ยอดเงิน", (a) => a.amt, "a", (a) => `<span class="amt-in">${avB(a.amt)}</span>`],
      ["ครั้งที่เปิดรับ", (a) => (a.cp ? "ครั้งที่ " + a.cp.no : ""), "t"], ["ตรวจชื่อ", (a) => (a.ln && AV_CHK[a.ln[7]] ? AV_CHK[a.ln[7]][1] : ""), "t"]],
    rowAttr: (a) => `data-avti="${a.i}" class="click"`, lims: [100, 0] });
  $("#modalBox").onclick = (e) => { if (e.target.closest("[data-close]")) { $("#modal").hidden = true; return; } const t = e.target.closest("[data-avti]"); if (t) txModal(+t.dataset.avti); };
}
function bqTl(T, R) {                                                   // ถังเงินตามเวลา : แท่งขึ้น = เงินเข้าถัง แท่งลง = เงินออก เส้น = เงินในถัง
  const X = bqIdx(), L = X.BY[R.ai], o = bqO(bqCur(), R.hop);
  const pB = Math.min(L.length - 1, Math.max(R.lastIn, R.take.length ? X.POS[R.take[R.take.length - 1].i] : R.p0));
  const aset = new Set(R.arr.map((x) => x.i)), tk = new Map(R.take.map((x) => [x.i, x])), rows = [];
  for (let p = R.p0; p <= pB; p++) { const i = L[p], inn = bqIn(DB.tx[i][2]); let k;
    if (aset.has(i)) k = R.hop === 1 ? "บริจาค" : "ไล่มาจากทอดก่อน"; else if (inn) k = R.mixI && R.mixI.has(i) ? (o.mix ? "ปะปน (นับ)" : "ปะปน (ไม่นับ)") : "เงินเข้า (นอกห้วง ไม่นับ)";
    else k = tk.has(i) ? "ออก (นับ)" : "ออก (ไม่นับ — ถังว่าง)";
    rows.push({ p, i, inn, k, t: tk.get(i) }); }
  const n = rows.length || 1, Wd = Math.max(720, Math.min(1400, n * 9 + 120)), Hh = 350, pl = 124, pr = 20, mid = 230, UP = 190, DN = 92, xs = (k) => pl + (Wd - pl - pr) * (k + 0.5) / n;
  const mA = Math.max(1, ...rows.map((r) => DB.tx[r.i][3]), o.bal ? R.B0 : 0), mR = Math.max(1, ...R.tr.map((x) => x.rem));
  const yA = (v, up) => (v > 0 ? Math.max(3, Math.sqrt(v / mA) * (up ? UP - 14 : DN - 14)) : 0);   // ความสูงแท่ง = สเกลรากที่สอง : ยอดเล็กยังเห็น (ยอดจริงอยู่ในตาราง)
  let s = `<line x1="${pl}" y1="${mid}" x2="${Wd - pr}" y2="${mid}" stroke="#9aa3ad"/>`;
  for (const f of [0.25, 0.5, 0.75, 1]) { const yy = mid - Math.sqrt(f) * (UP - 14); s += `<line x1="${pl - 44}" y1="${yy.toFixed(1)}" x2="${Wd - pr}" y2="${yy.toFixed(1)}" stroke="#ECEFF1"/>` + avTx(pl - 48, yy + 4, MAx(mA * f), { s: 9.5, a: "end", c: "#90A4AE" }); }
  if (o.bal && R.B0 > 0) s += `<rect x="${pl - 34}" y="${mid - yA(R.B0, 1)}" width="22" height="${yA(R.B0, 1)}" fill="${BQ_C.bal}"/>` + avTx(pl - 23, mid + 14, "ยกมา", { s: 10, a: "middle", c: "#00264D" });
  rows.forEach((r, k) => { const v = DB.tx[r.i][3], x = xs(k), w = Math.max(2, (Wd - pl - pr) / n - 2);
    const c = r.inn ? (r.k === "บริจาค" ? BQ_C.don : r.k === "ไล่มาจากทอดก่อน" ? BQ_C.prv : r.k === "ปะปน (นับ)" ? BQ_C.mix : "#E0E0E0") : r.t ? BQ_OUT : "#E0E0E0", hh = yA(v, r.inn);
    s += `<rect x="${x - w / 2}" y="${r.inn ? mid - hh : mid}" width="${w}" height="${hh}" fill="${c}"${c === BQ_C.don ? ' stroke="#C9A300" stroke-width=".6"' : ""}><title>${esc(avDT(DB.tx[r.i][1], r.i) + " " + r.k + " " + avB(v))}</title></rect>`; });
  const pk = new Map(rows.map((r, k) => [r.p, k])); let path = "";
  for (const t of R.tr) { const k = t.p < R.p0 ? -1 : pk.get(Math.round(t.p)); if (k == null) continue; const x = k < 0 ? pl : xs(k), y = mid - (Math.max(0, t.rem) / mR) * (UP - 14); path += (path ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
  s += `<path d="${path}" fill="none" stroke="#2E7D32" stroke-width="2.2" stroke-dasharray="6 3" opacity=".9"/>`;
  [...new Set([0, 1, 2, 3, 4, 5].map((j) => Math.round((n - 1) * j / 5)))].forEach((k) => { if (rows[k]) s += avTx(xs(k), Hh - 6, avDay(DB.tx[rows[k].i][1]), { s: 10.5, a: "middle", c: "#6b7280" }); });
  const lg = [[R.hop === 1 ? BQ_C.don : BQ_C.prv, R.hop === 1 ? avDW("บริจาค", "เงินเข้า") : "ไล่มา"], [BQ_C.mix, "ปะปน (นับ)"], [BQ_OUT, "ออก (นับ)"], ["#E0E0E0", "ไม่นับ"]];
  lg.forEach((g, k) => { s += `<rect x="${pl + k * 82}" y="2" width="10" height="10" fill="${g[0]}"/>` + avTx(pl + k * 82 + 14, 11, g[1], { s: 10.5, c: "#374151" }); });
  s += avTx(Wd - pr, 11, "- - เงินในถัง (เส้นประ สเกลจริง)", { s: 11, a: "end", c: "#2E7D32" }) + (typeof perOn === "function" && perOn() ? "" : avTx(pl + 4 * 82 + 6, 11, "ความสูงแท่งย่อสเกล ยอดเล็กยังเห็น — ยอดจริงดูในตาราง", { s: 10, c: "#90A4AE" })) + avTx(4, 30, "เงินเข้าถัง ↑", { s: 11, c: "#6b7280" }) + avTx(4, mid + 40, "เงินออก ↓", { s: 11, c: "#6b7280" });
  return { svg: `<svg width="${Wd}" height="${Hh}" viewBox="0 0 ${Wd} ${Hh}" font-family="${AV_FONT}">${s}</svg>`, rows };
}
function bqSave() { if (bqAuto()) BQS.hm = {}; if (typeof PREF === "object" && PREF) { PREF.bqHm = BQS.hm; PREF.bqVw = BQS.vw; if (typeof savePref === "function") savePref(); } }
const bqMini = (m) => `<svg class="bqic" width="16" height="20" viewBox="0 0 16 20"><rect x="1" y="1.5" width="14" height="17.5" rx="3" fill="#fff" stroke="#00264D" stroke-width="1.5"/>${[[1, BQ_C.don, 3.6], [m.mix, BQ_C.mix, 8.4], [m.bal, BQ_C.bal, 13.2]].map(([on, c, y]) => `<rect x="3" y="${y}" width="10" height="4" rx=".8" fill="${on ? c : "none"}"${on ? "" : ' stroke="#B0BEC5" stroke-width=".8" stroke-dasharray="1.6 1.4"'}/>`).join("")}</svg>`;   // รูปถังย่อ : ชั้นที่นับ = มีสี / ไม่นับ = เส้นประ
const BQ_ICP = { rpt: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.500h6M9 8.500h2"/>', open: '<path d="M10.500 6H20M10.500 12H20M10.500 18H20M3.500 8.500 7 12l-3.500 3.500"/>', sel: '<path d="m3.500 6.500 1.800 1.800L8.500 5M3.500 13l1.800 1.800 3.200-3.300M3.500 19.500l1.800 1.800 3.200-3.300M12 6.500h8.500M12 13h8.500M12 19.500h8.500"/>', wand: '<path d="m4 20 10.5-10.5M14 5.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9zM19 12.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6zM7 4l.6 1.4L9 6l-1.4.6L7 8l-.6-1.4L5 6l1.4-.6z"/>', side: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M9 4.5v15M5.5 8h1M5.5 11h1M5.5 14h1"/>', trace: '<circle cx="5.5" cy="6" r="2.2"/><circle cx="18.5" cy="18" r="2.2"/><path d="M7.7 6H14a3.5 3.5 0 0 1 0 7h-4a2.5 2.5 0 0 0 0 5h6.3"/>', view: '<rect x="3" y="5" width="7.5" height="14" rx="1.8"/><circle cx="17" cy="8" r="2.6"/><circle cx="17" cy="16" r="2.6"/>', exp: '<path d="M12 3v7M9 6l3-3 3 3M12 21v-7M9 18l3 3 3-3M4 12h16"/>', disp: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', leg: '<circle cx="7" cy="7" r="3"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><path d="M7 14l3.4 6H3.6zM14 17h6"/>', out: '<path d="M7 9V3.5h10V9M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6.5H7z"/>', old: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.4 2"/>', chev: '<path d="m9 6 6 6-6 6"/>', ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', png: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="m5 18 5-4.5 3 2.5 3.5-3.5L20 16"/>', xls: '<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M4 9h16M4 14.5h16M10 9v11.5"/>', wide: '<path d="M4 5v14M20 5v14M7 12h10M9.5 9.5 7 12l2.5 2.5M14.5 9.5 17 12l-2.5 2.5"/>', up: '<path d="M12 4v6M9 7l3 3 3-3M12 20v-6M9 17l3-3 3 3M4 12h16"/>' };
const BQ_IC = (k, z) => `<svg class="ic" width="${z || 16}" height="${z || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BQ_ICP[k]}</svg>`;
const bqSm = () => window.innerWidth < 860, bqSbF = () => bqFS() && typeof perOn === "function" && perOn(), bqSbOn = () => (bqSm() ? !!BQS.sbm : window.lp && lp.is() ? !!BQS.sbl : bqSbF() ? !!BQS.sbf : typeof perOn === "function" && perOn() ? !!(typeof PREF === "object" && PREF && PREF.bqSb === 1) : !(typeof PREF === "object" && PREF && PREF.bqSb === 0));   /* เว็บ per : หุบเป็นค่าเริ่มต้น (ข้อ D5) */
/* แถบตั้งค่าซ้ายแบบ macOS (ผู้ใช้สั่ง 13 ธ.ค. 69 "แบบแอพสมัยใหม่ แบบใน Mac os … แถบซ้ายแล้วแยกเป็นแต่ละเรื่อง … ไฮไลท์ส่วนที่กำลังจะเปลี่ยน … กดซ่อนแถบข้างได้")
   BQS.sec = เรื่องที่เปิดอยู่ / BQS.hop = ทอดที่กำลังเลือก (ไฮไลต์ในผังด้วย bqHi) ; จอแคบ = แผ่นเลื่อนทับจากซ้าย (BQS.sbm) */
function bqSelH() {                                                     // เรื่อง กรรมที่เลือก : ใช้ร่วมทุกแท็บ (เลือกที่แท็บใด แท็บอื่นเปลี่ยนตาม)
  const P = window.avPick, A = AKC.acts || []; if (!P) return ""; const S = P.cur(), V = P.vic(), VE = P.vicEv(), sum = (L) => L.reduce((t, a) => t + a.amt, 0), st = (L) => { const n = L.filter((a) => S.has(a.n)).length; return !n ? 0 : n === L.length ? 2 : 1; }, by = new Map(), vs = new Set(V);
  for (const a of A) { const k = a.cp ? a.cp.no : 0; if (!by.has(k)) by.set(k, []); by.get(k).push(a); }
  const row = (L, at, t, sub, bd) => { const z = st(L); return `<button type="button" class="bqrw bqsl" ${at} role="checkbox" aria-checked="${z === 2 ? "true" : z ? "mixed" : "false"}"><i class="bqcb${z === 2 ? " on" : z ? " bqcp" : ""}">${z === 2 ? BQ_IC("ok", 12) : ""}</i><span>${t}<small>${sub}</small></span>${bd || ""}</button>`; }, as = A.filter((a) => S.has(a.n));
  return `<div class="bqgp"><div class="bqrw st bqsm"><span><b>${S.size ? `เลือก ${fmt0(S.size)} กรรม` : `ทุกกรรม ${fmt0(A.length)}`}</b><small>${avB(S.size ? sum(as) : sum(A))} บาท${S.size ? "" : " · ไม่ได้เลือก = แสดงทุกกรรม"}</small></span></div><div class="bqrw st bqs2"><button type="button" data-bqsl="all"${S.size === A.length ? " disabled" : ""}>เลือกทั้งหมด</button><button type="button" data-bqsl="none"${S.size ? "" : " disabled"}>ยกเลิกทั้งหมด</button></div></div>` +
    (V.length ? `<div class="bqgp">${row(VE, 'data-bqsl="ve"', "เหตุการณ์ที่ผู้เสียหายแจ้งความ", `${fmt0(new Set(VE.map((a) => a.cp.no)).size)} เหตุการณ์ · ${fmt0(VE.length)} กรรม · ${bqMx(sum(VE))}`)}${row(V, 'data-bqsl="v"', "เฉพาะกรรมของผู้เสียหาย", `${fmt0(V.length)} กรรม · ${bqMx(sum(V))}`)}</div>` : "") +
    `<div class="bqgp">${[...by].sort((x, y) => evOrd(x[0]) - evOrd(y[0])).map(([no, L]) => row(L, `data-bqsl="e:${no}"`, no ? `${no}. ${esc(P.name(no, L[0].cp && L[0].cp.title))}` : "ไม่อยู่ในครั้งเปิดรับ", `${fmt0(L.length)} กรรม · ${bqMx(sum(L))}`, L.some((a) => vs.has(a)) ? `<u class="bqvb">ผสห.</u>` : "")).join("")}</div>`;
}
/* โครงหน้าต่างเดียวกันทุกแท็บ : แถบหัว + แถบตั้งค่าซ้าย + เนื้อหา (ผู้ใช้สั่ง 13 ธ.ค. 69 "เอาให้เป็นธีมเดียวกันให้หมด") */
function bqFrm(t, info, mid, tools, main, T, o, D) {
  const SB = bqSbOn();
  return `<div class="card avkbox bqw bqapp avfsc${SB ? "" : " nosb"}"><div class="bqtt"><button type="button" class="bqti${SB ? " on" : ""}" data-bqsb title="${SB ? "ซ่อนแถบตั้งค่า" : "แสดงแถบตั้งค่า"}" aria-label="แถบตั้งค่า">${BQ_IC("side", 19)}</button><b>${t}</b>${infoI(info)}<span class="bqttm${/class="bqsqp"/.test(mid) ? " hasp" : ""}">${mid}</span>${tools}</div>
  <div class="bqbod">${bqSide(T, o, D)}<div class="bqmn">${main}</div></div></div>`;
}
const bqFS = () => { const b = $("#avR"); return !!(b && b.classList.contains("bqfs")); };
function bqPickH() {                                                     // แท็บ เลือกกรรม : เนื้อหา = #avL (actview.js avList) ย้ายเข้ากรอบนี้
  const D = bqData(), o = bqCur(), T = D.acts.length ? bqRT(D, o) : null, S = window.avPick.cur(), A = AKC.acts || [], L = S.size ? A.filter((a) => S.has(a.n)) : A;
  return bqFrm("เลือกกรรม", "กดกล่องเหตุการณ์ = ทั้งเหตุการณ์ · กดกล่องผู้บริจาค = ทุกกรรมของคนนั้นในเหตุการณ์นั้น · เลือกทั้งหมด / ยกเลิกทั้งหมด / เหตุการณ์ที่ผู้เสียหายแจ้งความ อยู่ที่แถบซ้าย กรรมที่เลือก · ที่เลือกไว้ใช้กับทุกแท็บ (ผังเส้นเงิน · ตามเวลา · กรรมฉ้อโกง · กรรมฟอกเงิน) และจำไว้ในเครื่องนี้ · พื้นเหลืองขอบส้ม = ผู้เสียหาย (ฐานะในแฟ้มคำให้การ จับกับเงินเข้าด้วยเลขบัญชีเต็ม) ขึ้นก่อนในทุกเหตุการณ์ · ผู้รับเงินต่อ = เงินออกทั้งหมดของบัญชีในช่วงเดียวกัน ไม่ได้ระบุว่าเป็นเงินของผู้บริจาครายใด", `<span class="bqsqn">${S.size ? `เลือก <b>${fmt0(S.size)}</b> กรรม` : `ทุกกรรม <b>${fmt0(A.length)}</b>`} · <b>${avB(L.reduce((t, a) => t + a.amt, 0))}</b> บาท</span>`, typeof czTools === "function" ? czTools(avZS(), { fs: bqFS(), bare: 1 }) : "", `<div id="avLh"></div>`, T, o, D);
}
function bqSide(T, o, D) {
  const TB = typeof avTab === "function" ? avTab() : "bk", nT = !T; if (nT) T = { nodes: [{ hop: 1, ai: AKV.ai }] };
  const H = Math.max(...T.nodes.map((n) => n.hop)), sec = BQS.sec == null ? (TB === "pick" ? "sel" : "trace") : BQS.sec, uni = o.hm.slice(0, H).every((v) => v === o.hm[0]) ? o.hm[0] : 0, VV = avVOn();
  const row = (ic, t, at, r) => `<button type="button" class="bqrw" ${at}>${ic ? `<i class="bqri">${BQ_IC(ic, 17)}</i>` : ""}<span>${t}</span>${r || ""}</button>`, sw = (t, on, at) => `<button type="button" class="bqrw" role="switch" aria-checked="${!!on}" ${at}><span>${t}</span><i class="bqsw${on ? " on" : ""}"></i></button>`;
  const seg = (L) => `<span class="bqsg">${L.map(([t, on, at]) => `<button type="button" class="${on ? "on" : ""}" ${at}>${t}</button>`).join("")}</span>`;
  const who = (h) => { const N = T.nodes.filter((n) => n.hop === h); return N.length === 1 ? DB.accounts[N[0].ai].name || bqAccL(N[0].ai) : `${N.length} บัญชี`; };
  const auto = bqAuto(), jar = (m, h, W, Hh) => { const L = [["bal", BQ_C.bal], ["mix", BQ_C.mix], ["in", h === 1 ? BQ_C.don : BQ_C.prv]], b = BQ_M[m], lh = (Hh - 13) / 3; return `<svg class="bqjar" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}"><rect x="3" y="4" width="${W - 6}" height="${Hh - 6}" rx="7" fill="#F7F9FB" stroke="#00264D" stroke-width="1.8"/><rect x="1" y="2" width="${W - 2}" height="5" rx="2.5" fill="#00264D"/>${L.map(([k, c], i) => { const on = k === "in" || b[k], y = Hh - 5 - (i + 1) * lh; return `<rect x="6.5" y="${y + 1}" width="${W - 13}" height="${lh - 2}" rx="2.5" fill="${on ? c : "none"}"${on ? "" : ` stroke="#B8C2CC" stroke-dasharray="3 2.5" stroke-width="1.1"`}/>`; }).join("")}</svg>`; };
  const sum = (h, m) => { const N = bqRT(D, bqWith(o, h, m)).nodes.filter((n) => n.hop === h); let out = 0, n = 0, ov = 0, sh = 0; N.forEach((x) => { out += x.tout; n += x.take.length; const d = bqDf(x); if (d[0] === "เกิน") ov += d[1]; else sh += d[1]; }); return { out, n, ov, sh }; };
  const rsn = (h) => { if (h === 1) return "แนะนำ แบบ 1 : บัญชีที่วิเคราะห์ นับทุกบาทที่อยู่ในบัญชี ไม่ตัดเงินส่วนใดออก รายการโอนออกจากบัญชีนี้ตรวจกับ statement ได้ตรงทุกรายการ จึงเป็นหลักฐานหลัก"; const N = bqRT(D, bqWith(o, h, 1)).nodes.filter((n) => n.hop === h), mx = N.reduce((t, n) => t + n.mixAll, 0), ti = N.reduce((t, n) => t + n.tin, 0); return `แนะนำ แบบ 3 : บัญชีผู้รับในทอดนี้มีเงินเข้าอื่นที่ไม่ได้มาจากทอดก่อน ${avB(mx)} บาท เทียบกับเงินที่ไล่มา ${avB(ti)} บาท ถ้านับรวมจะทำให้ยอดเงินออกสูงเกินเงินที่ไล่มา จึงไล่เฉพาะยอดที่รับมา แล้วหยุดที่รายการซึ่งทำให้ยอดใกล้ที่สุด (เกินหรือขาดไม่เกิน 1 รายการ)`; };
  const chip = (c, t, on) => `<i class="${on ? "" : "off"}"><b style="background:${on ? c : "#fff"}"></b>${t}</i>`;
  const opt = (h, m, cur) => { const x = sum(h, m), b = BQ_M[m], rc = m === BQ_DEF(h); return `<div class="bqo1${cur === m ? " on" : ""}" data-bqh="${h}|${m}" role="radio" tabindex="0" aria-checked="${cur === m}">${jar(m, h, 50, 62)}<div class="bqot1"><div class="bqoh"><b>แบบ ${m}</b>${rc ? `<span class="bqrc">แนะนำ</span>${infoI(rsn(h))}` : ""}${cur === m ? `<span class="bqck">${BQ_IC("ok", 13)}</span>` : ""}</div><div class="bqly">${chip(BQ_C.bal, "คงเหลือ", b.bal)}${chip(BQ_C.mix, "ปะปน", b.mix)}${chip(h === 1 ? BQ_C.don : BQ_C.prv, "รับจริง", 1)}</div><small>ออก ${bqMx(x.out)} · ${fmt0(x.n)} ครั้ง</small><small>${x.ov ? `<u style="color:#C2410C">เกิน ${bqMx(x.ov)}</u>` : ""}${x.ov && x.sh ? " · " : ""}${x.sh ? `<u style="color:#1565C0">ขาด ${bqMx(x.sh)}</u>` : ""}${!x.ov && !x.sh ? "พอดี" : ""}</small></div></div>`; };
  const hopR = (h) => { const cur = o.hm[h - 1], op = BQS.hop === h; return `<button type="button" class="bqrw bqhp${op ? " op" : ""}" data-bqho="${h}" aria-expanded="${op}">${jar(cur, h, 28, 34)}<span><b>ทอด ${h}<u>${esc(who(h))}</u></b><small>${BQ_M[cur].t}</small></span><i class="bqcv">${BQ_IC("chev", 14)}</i></button>` + (op ? `<div class="bqop" data-bqhr="${h}">${[1, 2, 3].map((m) => opt(h, m, cur)).join("")}</div>` : ""); };
  const thT = `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/><rect x="8" y="14" width="30" height="36" rx="4" fill="#fff" stroke="#8E7CB5" stroke-width="1.6"/><rect x="13" y="26" width="10" height="18" rx="2" fill="#FFD403" stroke="#00264D" stroke-width="1.2"/><path d="M27 29h7M27 35h7M27 41h5" stroke="#9aa3ad" stroke-width="1.8"/><path d="M38 32h14M52 16v32M52 16h8M52 32h8M52 48h8" stroke="#B98267" stroke-width="1.8" fill="none"/><rect x="62" y="9" width="34" height="13" rx="3" fill="#fff" stroke="#D98E68" stroke-width="1.5"/><rect x="62" y="26" width="34" height="13" rx="3" fill="#fff" stroke="#6FAE7B" stroke-width="1.5"/><rect x="62" y="43" width="34" height="13" rx="3" fill="#fff" stroke="#8E7CB5" stroke-width="1.5"/></svg>`;
  const thI = `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/><circle cx="17" cy="32" r="8" fill="#DCD3EA" stroke="#8E7CB5" stroke-width="1.8"/><path d="M28 30h12M28 35h8" stroke="#9aa3ad" stroke-width="1.8"/><path d="M42 32h10M52 13v38M52 13h8M52 26h8M52 38h8M52 51h8" stroke="#B98267" stroke-width="1.6" fill="none"/>${[[13, "#D98E68"], [26, "#6FAE7B"], [38, "#8E7CB5"], [51, "#D4A93A"]].map(([y, c]) => `<circle cx="66" cy="${y}" r="4.6" fill="#fff" stroke="${c}" stroke-width="1.7"/><path d="M74 ${y - 1.5}h19M74 ${y + 2.5}h12" stroke="#9aa3ad" stroke-width="1.5"/>`).join("")}</svg>`;
  const tri = (c, t, tc) => `<svg width="17" height="16" viewBox="0 0 16 15"><path d="M8,1 L15,14 L1,14 Z" fill="${c}"/><text x="8" y="12.5" text-anchor="middle" font-size="9" font-weight="800" fill="${tc || "#fff"}">${t}</text></svg>`, sq = (c) => `<b class="bqsq" style="background:${c}"></b>`, lg = (a, t) => `<div class="bqlg"><i>${a}</i><span>${t}</span></div>`;
  const thC = `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/><path d="M30 8v48M58 8v48M86 8v48" stroke="#C5CFDA" stroke-dasharray="2 3"/>${[[14, 8, 30, "#E0B62F"], [27, 30, 58, "#8E7CB5"], [40, 58, 86, "#D98E68"], [53, 58, 86, "#D98E68"]].map(([y, a, b, c]) => `<path d="M${a} ${y}H${b - 5}" stroke="${c}" stroke-width="2"/><path d="M${b - 1} ${y}l-6-3.4v6.800z" fill="${c}"/>`).join("")}</svg>`;
  const thL = `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/>${[[8, 10, "#E0B62F"], [22, 18, "#8E7CB5"], [36, 26, "#D98E68"], [50, 26, "#D98E68"]].map(([y, x, c]) => `<rect x="${x}" y="${y}" width="${94 - x}" height="10" rx="2.500" fill="#fff" stroke="${c}" stroke-width="1.400"/><rect x="${x}" y="${y}" width="4" height="10" rx="1.500" fill="${c}"/>`).join("")}</svg>`;
  const thP = `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/><rect x="6" y="22" width="22" height="16" rx="3" fill="#FFE0B2" stroke="#CDA544" stroke-width="1.400"/>${[10, 26, 42].map((y, i) => `<rect x="38" y="${y}" width="26" height="11" rx="2.500" fill="${i ? "#fff" : "#FFE9A8"}" stroke="${i ? "#F3CF86" : "#E65100"}" stroke-width="1.400"/>`).join("")}<circle cx="86" cy="31" r="10" fill="#DCD3EA" stroke="#8E7CB5" stroke-width="1.800"/><path d="M28 30h5v-14h5M33 30v18h5M64 16h6v15h6M64 32h6M64 48h6v-17" fill="none" stroke="#B98267" stroke-width="1.400"/></svg>`;
  const thG = `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/><rect x="8" y="8" width="88" height="10" rx="2" fill="#00264D"/>${[22, 32, 42, 52].map((y, i) => `<rect x="8" y="${y}" width="88" height="8" fill="#fff"/><rect x="11" y="${y + 2}" width="4" height="4" rx="1" fill="${i % 2 ? "#fff" : "#0A84FF"}" stroke="#90A4AE" stroke-width=".700"/><path d="M20 ${y + 4}h34M76 ${y + 4}h16" stroke="#9aa3ad" stroke-width="1.600"/>`).join("")}</svg>`;
  const thumbs = (L) => `<div class="bqth">${L.map(([on, at, svg, t, u]) => `<button type="button" class="${on ? "on" : ""}" ${at}>${svg}<b>${t}</b><small>${u}</small></button>`).join("")}</div>`;
  const S = [
    ["sel", "กรรมที่เลือก", "#FF375F", window.avPick ? (window.avPick.cur().size ? `${fmt0(window.avPick.cur().size)} กรรม` : "ทุกกรรม") : "", bqSelH(), "pick bk seq"],
    ["trace", "การไล่เส้นเงิน", "#0A84FF", auto ? "อัตโนมัติ" : uni ? `แบบ ${uni} ทุกทอด` : "กำหนดเอง", `<div class="bqgp"><div class="bqrw bqau${auto ? " on" : ""}" data-bqau role="radio" tabindex="0" aria-checked="${auto}"><i class="bqri">${BQ_IC("wand", 18)}</i><span>เลือกอัตโนมัติ<small>ทอด 1 แบบ 1 · ทอดถัดไป แบบ 3</small></span>${infoI("เลือกวิธีที่แนะนำให้ทุกทอด : ทอด 1 (บัญชีที่วิเคราะห์ → ผู้รับ) นับทุกบาทในบัญชี = คงเหลือ + ปะปน + รับจริง ; ทอด 2 เป็นต้นไป ไล่เฉพาะยอดที่รับมาจากทอดก่อน เพราะเงินเข้าอื่นของผู้รับไม่ใช่เงินก้อนนี้ ; เงินออกนับเต็มรายการ เกินหรือขาดจากยอดที่ไล่ไม่เกิน 1 รายการ และแสดงยอดเกิน / ขาดในกล่องบัญชี")}${auto ? `<span class="bqck">${BQ_IC("ok", 13)}</span>` : ""}</div></div><div class="bqgp">${Array.from({ length: H }, (_, i) => hopR(i + 1)).join("")}</div><div class="bqgp"><div class="bqrw st"><span>ใช้แบบเดียวทุกทอด</span>${seg([1, 2, 3].map((m) => [String(m), uni === m, `data-bqh="all|${m}" title="ทุกทอด : ${BQ_M[m].t}" aria-label="ทุกทอด : ${BQ_M[m].t}"`]))}</div></div>`, "pick bk seq"],
    ["view", "มุมมอง", "#5E5CE6", AKV.sqv === "v" ? "รายการ" : "คอลัมน์", thumbs([[AKV.sqv !== "v", 'data-bqsv=""', thC, "คอลัมน์ตามทอด", "ซ้ายไปขวา"], [AKV.sqv === "v", 'data-bqsv="v"', thL, "รายการ", "เรียงลงมา"]]), "seq"],
    ["view", "มุมมอง", "#5E5CE6", AKV.pkv === "t" ? "ตาราง" : "ผัง", thumbs([[AKV.pkv !== "t", 'data-bqpv=""', thP, "ผัง", "เหตุการณ์ → ผู้บริจาค"], [AKV.pkv === "t", 'data-bqpv="t"', thG, "ตาราง", "ทีละกรรม"]]), "pick"],
    ["view", "มุมมอง", "#5E5CE6", BQS.vw === "i" ? "ดั้งเดิม" : "แบบใหม่", `<div class="bqth">${[["t", "แบบใหม่", "ถังเงิน", thT], ["i", "ดั้งเดิม", "i2 กระชับ", thI]].map((x) => `<button type="button" class="${BQS.vw === x[0] ? "on" : ""}" data-bqvw="${x[0]}">${x[3]}<b>${x[1]}</b><small>${x[2]}</small></button>`).join("")}</div>`, "bk"],
    ["exp", "ขยาย / หุบ", "#FF9F0A", "", `<div class="bqgp">${row("exp", "แสดงผู้บริจาคทุกราย", 'data-bqpo="1"')}${row("up", "ย่อรายชื่อ", 'data-bqpo="0"')}${row("wide", "ผังพอดีความกว้าง", 'data-cz="w"')}</div>`, "pick"],
    ["exp", "ขยาย / หุบ", "#FF9F0A", bqX().dall > 0 ? "คลี่ทุกแถว" : bqX().dall < 0 ? "หุบทุกแถว" : "", `<div class="bqgp">${row("exp", "คลี่ทุกแถว", 'data-bqma="all"')}${row("up", "หุบทุกแถว", 'data-bqma="none"')}${row("wand", `ค่าเริ่มต้น (${bqMD()} อันดับแรก)`, 'data-bqma="def"')}${row("wide", "ผังพอดีความกว้าง", 'data-cz="w"')}</div>`, "bk"],
    ["disp", "การแสดงผล", "#8E8E93", "", `<div class="bqgp">${TB === "seq" ? `<div class="bqrw st"><span>เรียงเวลา</span>${seg([["เก่า → ใหม่", !AKV.sqd, 'data-bqsd=""'], ["ใหม่ → เก่า", AKV.sqd, 'data-bqsd="d"']])}</div>${sw("ทุกช่วงเวลาในหน้าเดียว", bqSqa(), `data-bqsa="${bqSqa() ? 0 : 1}"`)}${sw("เส้นประโยงก้อนเงิน", bqLkOn(), 'data-bqtg="bqLk"')}${sw("เกจเงินคงเหลือในก้อน", bqGgOn(), 'data-bqtg="bqGg"')}${sw("เลขหัวข้อย่อยในกล่อง (40.1)", bqNoOn(), 'data-bqtg="bqNo"')}${window.sqb ? sqb.side(sw) : ""}${HPJ ? hpSw(sw) : ""}` : ""}${sw("ตัวเลขแบบย่อ (k / m)", PREF.money === "m", "data-bqmo")}</div>`, "seq pick"],
    ["disp", "การแสดงผล", "#8E8E93", "", `<div class="bqgp"><div class="bqrw st"><span>เรียงผู้รับตาม</span>${seg([["ยอดเงิน", BQS.so === "a", 'data-bqso="a"'], ["วันเวลา", BQS.so !== "a", 'data-bqso="d"']])}</div>${HPJ ? hpSw(sw) : ""}${sw("รวมบัญชีชื่อเดียวกัน", BQS.gn, `data-bqgn="${BQS.gn ? 0 : 1}"`)}${sw("ตัวเลขแบบย่อ (k / m)", PREF.money === "m", "data-bqmo")}${bqSm() || AKV.cv ? sw("ผังแนวตั้ง", VV, "data-avcv") : ""}</div>`, "bk"],
    ["leg", "สีและสัญลักษณ์", "#30B0C7", "", `<div class="bqgp pd">${lg(sq("#E0B62F"), "ผู้บริจาค")}${lg("<b>ฉ.</b>", "กรรมฉ้อโกง : ผู้บริจาคโอนเข้า")}${lg("<b>ฟ.</b>", "กรรมฟอกเงิน : โอนเข้าบัญชีคน / บริษัท · ถอนเงินสด")}${lg("→", "สีเส้น = สีของบัญชีที่โอนออก")}${lg('<svg width="22" height="16" viewBox="0 0 22 16"><path d="M1 8h9v7" fill="none" stroke="#B4765A" stroke-width="1.700" stroke-dasharray="4 3"/></svg>', "เส้นประ : เงินก้อนนี้ถูกโอนออกที่รายการใด")}${lg('<svg width="24" height="18" viewBox="0 0 24 18"><rect x="1" y="1" width="7" height="16" rx="2" fill="#fff" stroke="#B4765A" stroke-width="1.400"/><rect x="3" y="8" width="3" height="7" fill="#B4765A"/><rect x="14" y="1" width="7" height="16" rx="2" fill="#fff" stroke="#C62828" stroke-width="1.400"/><path d="M15.800 7.300l3.400 3.400m0-3.400l-3.400 3.400" stroke="#C62828" stroke-width="1.300"/></svg>', "เกจ : เงินที่เหลือในก้อน / หมดก้อน")}${lg("1 แถว", "1 รายการจริงใน statement")}${HPJ ? hpLeg(lg) : ""}${window.useLegH ? useLegH(lg) : ""}</div>`, "seq"],
    ["leg", "สีและสัญลักษณ์", "#30B0C7", "", `<div class="bqgp pd">${lg('<b class="bqsq" style="background:#FFE9A8;outline:2px solid #E65100"></b>', "ผู้เสียหาย (แจ้งความแล้ว)")}${lg('<b class="bqsq" style="background:#fff;outline:2px solid #1565C0"></b>', "กรอบน้ำเงิน = เลือกอยู่")}${lg('<b class="bqsq" style="background:#F5F7F9;outline:1.5px dashed #90A4AE"></b>', "เหตุการณ์ที่เปิดรับผ่านบัญชีอื่น")}${lg('<b class="bqsq" style="background:#FFE9A8;outline:2px dashed #E65100"></b>', "ผู้เสียหาย รายการที่ไม่อยู่ในข้อมูลไลน์")}${window.useLegH ? useLegH(lg) : ""}</div>`, "pick"],
    ["leg", "สีและสัญลักษณ์", "#30B0C7", "", `<div class="bqgp pd">${lg(sq(BQ_C.bal), "คงเหลือเดิมในบัญชี")}${lg(sq(BQ_C.mix), "ปะปน (เงินเข้าอื่น)")}${lg(sq(BQ_C.don), "รับจริง : เงินบริจาค")}${lg(sq(BQ_C.prv), "รับจริง : เงินที่ไล่มาจากทอดก่อน")}${typeof perOn === "function" && perOn() && typeof stmLegItems === "function" && typeof stmSvgIco === "function" ? stmLegItems(true).map(([k, l]) => lg(stmSvgIco(k, 18), l)).join("") : `${lg(tri("#FBC02D", "!", "#3E2723"), "ยังไม่ขอ statement")}${lg(tri("#1E88E5", "+"), "เสนอขอแล้ว")}${lg(tri("#F57C00", "!"), "ขอแล้ว รอผล")}${lg(tri("#00897B", "✓"), "ได้แล้ว รอนำเข้า")}${lg(tri(BQ_NCV, "!"), "มี statement แต่ไม่ถึงช่วงที่เงินเข้า")}`}${lg('<b class="bqtg">1/2</b>', "บัญชีเดียวกันหลายกล่อง")}${lg("✓ ⚠︎", "ชื่อตรงกับไลน์ / ต้องตรวจทานชื่อ")}${lg("%", "ส่วนของเงินที่ออกจากบัญชีนั้น")}${HPJ ? hpLeg(lg) : ""}${window.useLegH ? useLegH(lg) : ""}</div>`, "bk"],
    ["out", "พิมพ์และส่งออก", "#34C759", "", outMenu(row, TB === "pick" ? row("xls", "Excel ทุกกรรมของบัญชี", "data-avxl") : row("xls", "Excel ครบทุกรายการ", "data-avx2")), "seq pick"],
    ["out", "พิมพ์และส่งออก", "#34C759", "", outMenu(row, row("xls", "Excel ครบทุกรายการ", "data-bqx")), "bk"],
    ["old", "ผังแบบก่อนรวม", "#A2845E", "", `<div class="bqgp">${row("", "เรียงเส้นเงิน", 'data-avtab="lx"')}${row("", "ผังขมวดก้อน", 'data-avtab="pot"')}${row("", "ไล่จนสุดสาย", 'data-avtab="tr"')}</div>`, "bk"]].filter((x) => x[5].split(" ").includes(TB));
  const nS = window.avPick ? window.avPick.cur().size : 0, rail = `<nav class="bqrl" aria-label="ตั้งค่าผัง (แบบย่อ)"><button type="button" data-bqsb title="แสดงแถบตั้งค่า" aria-label="แสดงแถบตั้งค่า">${BQ_IC("open", 19)}</button><hr>${S.map(([k, t, c, v]) => `<button type="button" data-bqrl="${k}" title="${t}${v ? " : " + v : ""}" aria-label="${t}"><i class="bqic2" style="background:${c}">${BQ_IC(k, 16)}</i>${k === "sel" && nS ? `<b>${nS > 99 ? "99+" : nS}</b>` : ""}</button>`).join("")}</nav>`;   // ซ่อนแถบตั้งค่า = เหลือแถบไอคอน กดไอคอน = เปิดเรื่องนั้น (ผู้ใช้สั่ง 13 ธ.ค. 69 "คงไอคอนเมนูขนาดย่อไว้แบบเว็บแอพ และ Chrome")
  return `<div class="bqbk" data-bqsb></div>${rail}<aside class="bqsd" id="bqSd" aria-label="ตั้งค่าผัง"><div class="bqsh"><b>ตั้งค่าผัง</b><button type="button" class="bqti" data-bqsb title="ซ่อนแถบตั้งค่า" aria-label="ซ่อนแถบตั้งค่า">✕</button></div>${S.map(([k, t, c, v, h]) => `<section class="bqsc${sec === k ? " op" : ""}"><button type="button" class="bqs1" data-bqsec="${k}" aria-expanded="${sec === k}"><i class="bqic2" style="background:${c}">${BQ_IC(k, 16)}</i><span>${t}</span>${v ? `<em>${v}</em>` : ""}<i class="bqcv">${BQ_IC("chev", 14)}</i></button>${sec === k ? `<div class="bqsb">${h}</div>` : ""}</section>`).join("")}</aside>`;
}
const bqGeo = (cols, X, W, H) => { BQ_G = {}; bqGeo.c = cols.map((C, h) => ({ x: X(h), w: W(h), y: Math.min(...C.map((b) => b.y)), b: Math.max(...C.map((b) => b.y + b.h)), p: C.filter((b) => b.kind === "node" && b.ch && b.ch.length).map((b) => ({ R: b.R, y: b.y })) }));   /* .c = ขอบเขตแต่ละคอลัมน์ ใช้เดินทีละทอด (bqover.js) */ cols.forEach((C, h) => { const N = h ? C.filter((b) => b.kind === "node") : []; if (N.length) BQ_G[h] = { band: [X(h) - 10, 20, W(h) + 20, Math.max(...N.map((b) => b.y + b.h)) - 10], n: N.map((b) => [b.x, b.y, b.w || W(h), b.h]) }; }); };
let BQ_G = {};                                                          // ตำแหน่งของแต่ละทอดในผังที่วาดอยู่ {ทอด: {band: [x, y, w, h], n: [[x, y, w, h], …]}}
function bqHi(h, go) {                                                   // ไฮไลต์บัญชีของทอดที่กำลังจะเปลี่ยนวิธีนับ ; go = เลื่อนผังไปหา
  const w = $(".bqfl"), sv = w && w.querySelector("svg"); if (!sv) return; sv.querySelectorAll(".bqhi").forEach((z) => z.remove()); const G = h === "all" ? Object.values(BQ_G) : BQ_G[h] ? [BQ_G[h]] : []; if (!G.length) return;
  sv.insertAdjacentHTML("afterbegin", `<g class="bqhi" pointer-events="none">${G.map((g) => (g.band ? `<rect x="${g.band[0]}" y="${g.band[1]}" width="${g.band[2]}" height="${g.band[3]}" rx="12" fill="#FFD403" fill-opacity=".16"/>` : "")).join("")}</g>`);
  sv.insertAdjacentHTML("beforeend", `<g class="bqhi" pointer-events="none">${G.flatMap((g) => g.n).map((r) => `<rect x="${r[0] - 4}" y="${r[1] - 4}" width="${r[2] + 8}" height="${r[3] + 8}" rx="12" fill="none" stroke="#FF9F0A" stroke-width="3.5"/>`).join("")}</g>`);
  if (go && G[0] && !w.classList.contains("avkv")) { const k = sv.getBoundingClientRect().width / (+sv.getAttribute("width") || 1), r = G[0].n[0]; if (r) w.scrollTo({ left: Math.max(0, r[0] * k - 120), top: Math.max(0, r[1] * k - 60), behavior: "smooth" }); }
}
function bqSideUp() { const a = $("#bqSd"); if (!a) return; const D = bqData(), o = bqCur(), y = a.scrollTop, P_ = a.parentNode; P_.querySelectorAll(":scope>.bqbk,:scope>.bqrl").forEach((z) => z.remove()); a.outerHTML = bqSide(D.acts.length ? bqRT(D, o) : null, o, D); const b = $("#bqSd"); if (b) b.scrollTop = y; bqHi(BQS.sec === "trace" || BQS.sec == null ? BQS.hop : 0, 1); }
document.addEventListener("keydown", (e) => { const x = (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.matches("#bqSd [role=radio][tabindex]") ? e.target : null; if (x) { e.preventDefault(); x.click(); } });
document.addEventListener("pointerover", (e) => { if (e.pointerType === "touch" || !e.target.closest) return; const x = e.target.closest("#bqSd [data-bqho],#bqSd [data-bqh],#bqSd [data-bqhr]"); if (x) { const h = x.dataset.bqho || x.dataset.bqhr || x.dataset.bqh.split("|")[0]; if (bqHi._h !== h) { bqHi._h = h; bqHi(h === "all" ? h : +h); } } else if (bqHi._h) { bqHi._h = 0; bqHi(BQS.hop && (BQS.sec == null || BQS.sec === "trace") ? BQS.hop : 0); } });
/* มุมมองดั้งเดิม (i2) แบบกระชับ (ผู้ใช้สั่ง 13 ธ.ค. 69 "ปรับแบบดั้งเดิมให้กระชับ ไม่กินพื้นที่ในแนวตั้งและนอนมากขนาดนี้") : ไอคอน / รูปวงกลม + ชื่อข้างขวา ข้อมูลและเส้นชุดเดียวกับมุมมองถังเงิน
   คอลัมน์กว้างเท่าข้อความที่ยาวที่สุด ; กล่องที่ไม่มีเงินโอนต่อวางชิดใต้บัญชีก่อนหน้า ; บัญชีที่โอนต่อเริ่มใต้กลุ่มผู้รับของบัญชีก่อนหน้า (เส้นตั้งไม่ซ้อนกัน) */
function bqWho(b) {                                                      // ข้อมูลไอคอนของ 1 จุดในผัง
  let name, acc = "", bank = "", g = -1, col;
  if (b.kind === "node" || b.kind === "ref") { const a = DB.accounts[b.R.ai]; name = a.name || ""; acc = a.acc; bank = a.bank; g = a.g; col = typeof accCol === "function" ? accCol(b.R.ai) : "#00264D"; }
  else if (b.kind === "snd") { const c = DB.cps[b.g.acts[0].ci] || []; name = b.g.name; acc = c[0] || ""; bank = c[2] || ""; g = c[3]; col = BQ_C.don; }
  else { const c = b.d.ci != null && b.d.ci >= 0 ? DB.cps[b.d.ci] : null, L = bqEndL(b.d); name = L.lab; acc = c && b.d.end !== "cash" ? c[0] : ""; bank = c && b.d.end !== "cash" ? c[2] : ""; g = c ? c[3] : -1; col = L.col; }
  const su = window.susOf && b.kind !== "snd" ? susOf(acc, name) : null;
  return { name, acc, sub: `${bank || ""} ${typeof avAcc === "function" && acc ? avAcc(acc) : acc || ""}`.trim(), th: window.susImg ? susImg(acc, name) : "", kd: ((u) => (u && !["per", "grp", "co", "help", "cash", "unk"].includes(u.k) ? "u:" + u.k : window.susKind ? susKind(name, g, acc) : "per"))(b.d && b.d.kind === "end" && b.d.is && window.useMix ? useMix(b.d.is)[0] : null), ring: su ? window.SUS_RING || "#D32F2F" : col, col };
}
function bqIco(x, y, h, r, W, I, tag, l3, bdg, nmax) {                    // ไอคอนวงกลม + ชื่อ / เลขบัญชี / บรรทัดเสริม ทางขวา (x, y = มุมซ้ายบน)
  const cx = x + r + 3, cy = y + h / 2, tx = x + 2 * r + 13, y1 = l3 ? y + 13 : I.sub ? y + h / 2 - 3 : y + h / 2 + 4;
  return (window.susAv ? susAv(cx, cy, r, I.th, I.kd, I.ring, 2.6, I.sub) : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#DFE5EC" stroke="${I.ring}" stroke-width="2.6"/>`) + (bdg ? `<g transform="translate(${cx + r * 0.78},${cy - r * 0.78}) scale(.66)">${bdg}</g>` : "") +
    bqNmT(tx, y1, I.name, tag, nmax + (tag ? 16 + tag.length * 6.4 : 0), 12) + (I.sub ? `<text x="${tx}" y="${y1 + 14}" font-size="10.5" fill="#546E7A">${esc(I.sub)}${I.ex ? `<tspan fill="${I.exc}" font-weight="700"> · ${esc(I.ex)}</tspan>` : ""}</text>` : "") + (l3 ? avTx(tx, y1 + 28, l3, { s: 11, b: 1, c: "#00264D" }) : "");
}
function bqFlowI(T, D) {
  bqDests.V = HPJ ? hpKids(T) : null;
  const o = bqCur(), R0 = T.nodes[0], SD = bqSenders(D), X0 = 6, EW = 196, EG = 34, GB = 20, VG = 8, NM = 214, RE = 15, RN = 20, HE = 34, HN = 48;
  const tWd = (t, z, b) => (t ? (typeof susW === "function" ? susW(t, z, b) : String(t).length * z * 0.55) : 0), T_ = (x, y, t, z) => avTx(x, y, t, z), mid = (b) => b.y + b.h / 2;
  const ll = (x, yy, t, z, b, c) => (t ? `<text x="${x}" y="${yy}" font-size="${z}"${b ? ` font-weight="700"` : ""} fill="${c}" stroke="#fff" stroke-width="3" stroke-opacity=".85" paint-order="stroke">${esc(t)}</text>` : "");
  const lbE = (b, c) => [bqAmt(c.d, b.R.tout), bqWhen(c.d)], lbS = (g) => { const A = g.acts, a = A[0], z = A[A.length - 1]; return A.length === 1 ? [bqActL(a).replace(/^(\(\d+\)) (.*?) · /, "$1 "), avD(a.t, a.i)] : [`${bqMx(g.amt)} · ${fmt0(A.length)} กรรม`, bqWhen({ t0: a.t, i0: a.i, t1: z.t, i1: z.i, n: A.length })]; }, lbW = (L) => Math.max(tWd(L[0], 12, 1), tWd(L[1], 10.5));
  const nodeOf = new Map(T.nodes.map((n) => [n.hop + ":" + n.ai, n])), placed = new Set([R0.id]), cols = [[], [{ kind: "node", R: R0, h: HN }]];
  for (const g of SD) cols[0].push({ kind: "snd", g, h: HE });
  cols[0].push({ kind: "src", lab: "ยอดคงเหลือเดิม", amt: R0.B0, col: BQ_C.bal, on: o.bal, h: 18 }, { kind: "src", lab: "เงินปะปน", cn: ` · ${fmt0(R0.mixAllN)} ครั้ง`, amt: R0.mixAll, col: BQ_C.mix, on: o.mix, h: 18 });
  for (let h = 1; cols[h] && cols[h].length; h++) { const nx = [];
    for (const b of cols[h]) { if (b.kind !== "node") continue; b.ch = [];
      for (const d of bqDests(b.R)) { let c; if (d.kind === "kid") { const R = nodeOf.get(b.R.hop + 1 + ":" + d.ai); if (!R) continue; c = placed.has(R.id) ? { kind: "ref", R, d, h: HE } : { kind: "node", R, d, h: HN }; placed.add(R.id); } else c = { kind: "end", d, R: b.R, h: d.end === "more" ? 54 : d.end === "less" ? 46 : HE }; nx.push(c); b.ch.push(c); } }
    if (nx.length) cols[h + 1] = nx; }
  { const all = cols.flatMap((C, h) => C.map((b) => b)); for (const b of all) if (b.kind !== "src") b.key = b.kind === "snd" ? bqKc(b.g.acts[0].ci) : b.kind === "end" ? bqEndKey(b.d) : bqKa(b.R.ai); b_tag: { const tg = bqDupTags(all.map((b) => b.key || "")); all.forEach((b, k) => { b.tag = tg[k]; }); } }
  const cw = cols.map((C, h) => { let w = 120; for (const b of C) { if (b.kind === "src") { b.w = tWd(`${b.lab} ${bqMx(b.amt)}${b.cn || ""} · 100%`, 11, 1) + 18; } else if (b.kind === "end" && (b.d.end === "more" || b.d.end === "less")) b.w = 262;
      else { const I = (b.I = bqWho(b)), r = b.kind === "node" ? RN : RE; if (b.kind === "end") { const L = bqEndL(b.d); I.ex = L.tag; I.exc = L.tc; } if (b.kind === "ref") { I.ex = "↑ ดูด้านบน"; I.exc = "#E65100"; }
        if (b.kind === "node") b.l3 = `ในถัง ${bqMx(b.R.pool)} · ออก ${bqMx(b.R.tout)} · ${bqDfT(b.R)}`;
        b.w = 2 * r + 13 + Math.max(Math.min(NM, tWd(I.name, 12, 1)) + (b.tag ? 10 + b.tag.length * 6.4 + 5 : 0), tWd(I.sub + (I.ex ? " · " + I.ex : ""), 10.5) + (I.ex ? 6 : 0) + (DB.newacc && I.acc && DB.newacc[I.acc] ? 42 : 0), tWd(b.l3, 11, 1)) + 4; }
      w = Math.max(w, b.w); } return Math.ceil(w); });
  const gp = cols.map((C, h) => { let w = 0; if (h === 0) for (const b of C) { if (b.kind === "snd") w = Math.max(w, lbW(lbS(b.g))); } else for (const b of C) if (b.ch) for (const c of b.ch) if (c.d.end !== "less") w = Math.max(w, lbW(lbE(b, c))); return Math.max(56, Math.ceil(w) + GB + 24); });
  const EX = X0 + EW + EG, cx = (h) => { let x = EX; for (let k = 0; k < h; k++) x += cw[k] + gp[k]; return x; };
  const EV = bqEvents(D).map((e) => ({ e, y: 0, h: 58, B: [] })), evOf = new Map(EV.map((x) => [x.e.no, x])); let y = 26, last = null;
  for (const b of cols[0]) { const ev = b.kind === "snd" ? evOf.get(b.g.no) : null, no = ev ? ev.e.no : null; if (no !== last && last !== null) { const p = evOf.get(last); y = Math.max(y, p.y + p.h + VG) + 6; } if (ev && no !== last) ev.y = y; last = no; b.x = cx(0); b.y = y; y += b.h + VG; if (ev) ev.B.push(b); }
  const free = cols.map(() => 26), end = cols.map(() => 0);
  const place = (b, h) => { const has = b.ch && b.ch.length; b.x = cx(h); b.y = Math.max(b.y0 || 0, free[h], has ? end[h] : 0); free[h] = b.y + b.h + VG; if (!has) return;
    const d0 = (b.h - b.ch[0].h) / 2; free[h + 1] = Math.max(free[h + 1], b.y + d0); for (const c of b.ch) place(c, h + 1); const ny = b.ch[0].y - d0; if (ny > b.y) { b.y = ny; free[h] = b.y + b.h + VG; } end[h] = Math.max(b.y + b.h, ...b.ch.map((c) => c.y + c.h)) + VG + 8; free[h + 1] = Math.max(free[h + 1], end[h]); };
  place(cols[1][0], 1);
  const W = cx(cols.length - 1) + cw[cols.length - 1] + 12, H = Math.max(...cols.flat().map((b) => b.y + b.h), ...EV.map((v) => v.y + v.h)) + 10; let e = "", s = "";
  cols.forEach((C, h) => { s += bqHh(h, cx(h), 0, h === 0 ? "ที่มาของเงิน (เรียงกรรม)" : `ทอดที่ ${h}`); }); s += T_(X0, 14, "เหตุการณ์ที่เปิดรับ", { s: 12, b: 1, c: "#00264D" });
  for (const v of EV) { const E_ = v.e, ys = v.B.map((b) => mid(b)), m = ys.find((q) => q >= v.y + 10 && q <= v.y + v.h - 10) || v.y + 17, bx = X0 + EW + 14; e += `<path d="M${X0 + EW},${m} H${bx} M${bx},${Math.min(m, ...ys)} V${Math.max(m, ...ys)}${ys.map((q) => ` M${bx},${q} H${EX - 6}`).join("")}" stroke="#EF6C00" stroke-width="1.6" fill="none"/>` + ys.map((q) => avArr(EX + 1, q, "#EF6C00")).join("");
    s += `<g${bqEvA(E_)}><title>${esc(E_.title)}</title><rect x="${X0}" y="${v.y}" width="${EW}" height="${v.h}" rx="8" fill="#FFE0B2" stroke="#EF6C00" stroke-width="1.5"/>` + T_(X0 + 10, v.y + 17, avCut((E_.no ? `ครั้งที่ ${E_.no} ` : "") + E_.t, EW - 18, 12, 1), { s: 12, b: 1 }) + T_(X0 + 10, v.y + 33, avCut(E_.d ? `เปิดรับ ${E_.d}` : "", EW - 18, 10.5), { s: 10.5, c: "#5D4037" }) + T_(X0 + 10, v.y + 49, `${fmt0(E_.n)} กรรม · ${bqMx(E_.v)}`, { s: 11.5, b: 1, c: "#BF360C" }) + `</g>`; }
  const n0 = cols[1][0], bxL = n0.x - GB, y0 = cols[0].map(mid), my = y0.find((q) => Math.abs(q - mid(n0)) <= 12) || mid(n0);
  e += `<path d="M${bxL},${Math.min(my, ...y0)} V${Math.max(my, ...y0)} M${bxL},${my} H${n0.x - 6}" stroke="${AV_IN}" stroke-width="2" fill="none"/>` + avArr(n0.x + 1, my, AV_IN);
  for (const b of cols[0]) { const yy = mid(b), c = b.kind === "snd" ? BQ_C.don : b.on ? b.col : BQ_C.off, x1 = b.x + b.w + 4, on = b.kind === "snd" || b.on; e += `<path d="M${x1},${yy} H${bxL}" stroke="${c}" stroke-width="1.8" fill="none"${on ? "" : ` stroke-dasharray="6 4"`}/><circle cx="${bxL}" cy="${yy}" r="2.6" fill="${on ? AV_IN : BQ_C.off}"/>`;
    if (b.kind === "snd") { const t = lbS(b.g), lx = b.x + cw[0] + 4, hk = bqHk(0, b.g.acts.map((a) => a.i)), hn = bqHn(b.g.name, DB.accounts[n0.R.ai].name || ""); s += bqHit(hk, `M${x1},${yy} H${bxL}`, `M${x1},${yy} H${bxL} V${my} H${n0.x - 6}`, "#C99A00", `${n0.x + 1},${my}`, hn) + `<g class="bqll"${hk}${hn} data-bqs="${esc(b.g.k)}" style="cursor:pointer">${ll(lx, yy - 5, t[0], 12, 1, "#6D4C00")}${ll(lx, yy + 13, t[1], 10.5, 0, "#546E7A")}</g><g class="bqs"${hk} data-bqs="${esc(b.g.k)}" data-nobl="1" data-nwt="1" style="cursor:pointer"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="#fff" fill-opacity="0"/>${bqIco(b.x, b.y, b.h, RE, b.w, b.I, b.tag, "", "", NM)}</g>`; }
    else s += `<rect x="${b.x + 2}" y="${b.y + 4}" width="10" height="10" rx="2" fill="${b.on ? b.col : BQ_C.off}"/>` + T_(b.x + 17, b.y + 13, `${b.lab} ${bqMx(b.amt)}${b.cn || ""} · ${b.on ? bqPct(b.amt, R0.pool) + "%" : "ไม่นับ"}`, { s: 11, b: 1, c: b.on ? "#374151" : "#9aa3ad" }); }
  const PR = cols.map((C) => C.filter((b) => b.ch && b.ch.length)), HPV = HPJ ? hpKids(T) : new Set(), HPP = [], HPA = [];
  PR.forEach((L, h) => L.forEach((b, i) => { const lc = bqP() ? pcDeep(accCol(b.R.ai)) : L.length > 1 ? BQ_LN[(i + h) % BQ_LN.length] : "#00264D", bx = b.x + cw[h] + GB - 8, py = mid(b), ky = b.ch.map(mid);
    e += `<path d="M${b.x + b.w + 4},${py} H${bx} M${bx},${Math.min(py, ...ky)} V${Math.max(py, ...ky)}" stroke="${lc}" stroke-width="2" fill="none"/>`;
    if (HPV.size) { const z = b.ch.map((c) => (c.kind === "end" ? (c.d.hp ? (hpOf(c.d.hp) || {}).st : "") : HPV.has(c.R.ai) ? "via" : "")), ys = b.ch.filter((c, j) => z[j]).map(mid); if (ys.length) { HPP.push([`M${b.x + b.w + 4},${py} H${bx} M${bx},${Math.min(py, ...ys)} V${Math.max(py, ...ys)}`, hpBest(z.filter(Boolean)), lc]); b.ch.forEach((c, j) => { if (!z[j]) return; HPP.push([`M${bx},${mid(c)} H${c.x - 9}`, z[j], lc]); HPA.push([c.x + 1, mid(c), z[j], lc]); }); } }
    for (const c of b.ch) { const yy = mid(c), kd = c.kind !== "end"; e += `<path d="M${bx},${yy} H${c.x - 6}" stroke="${lc}" stroke-width="${kd ? 2.6 : 1.5}" fill="none"/>` + avArr(c.x + 1, yy, lc); if (c.d.end === "less") continue; const t = lbE(b, c), d = c.d, hk = bqHk(b.R.hop, d.is), hn = bqHn(DB.accounts[b.R.ai].name || "", (c.kind === "end" ? bqEndL(c.d).lab : DB.accounts[c.R.ai].name || "")); s += bqHit(hk, `M${bx},${yy} H${c.x - 4}`, `M${b.x + b.w + 4},${py} H${bx} V${yy} H${c.x - 6}`, lc, `${c.x + 1},${yy}`, hn) + `<g class="bqll"${hk}${hn} ${d.kind === "kid" ? `data-bqn="${d.ai}"` : `data-bqd="${d.rid}|${d.k}"`} style="cursor:pointer">${ll(bx + 7, yy - 5, t[0], 12, 1, avInk(lc))}${ll(bx + 7, yy + 13, t[1], 10.5, 0, "#546E7A")}</g>`; } }));
  if (HPP.length) e += hpDraw(HPP, HPA);
  const OK = `<circle cx="0" cy="0" r="9.5" fill="#2E7D32" stroke="#fff" stroke-width="2"/><path d="M-4,0.2 l2.9,3 l5.2,-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let h = 1; cols[h]; h++) for (const b of cols[h]) { if (b.kind === "end" && (b.d.end === "more" || b.d.end === "less")) { s += bqMoreSvg(b.x, b.y, b.w, b.h, b.d, b.R); continue; }
    const nd = b.kind !== "end", sel = false, at = nd ? ` class="bqnd"${b.kind === "ref" ? bqHk(b.R.hop - 1, b.d.is) : bqHkN(b.R)} data-bqn="${b.R.ai}"` : ` class="bqd"${bqHk(b.R.hop, b.d.is)} data-bqd="${b.d.rid}|${b.d.k}"${bqHpN(b.d)}`;
    s += `<g${at} data-nobl="1" data-nwt="1" style="cursor:pointer"><rect x="${b.x - 2}" y="${b.y - 1}" width="${b.w + 4}" height="${b.h + 2}" rx="9" fill="${sel ? "#FFF3C4" : "#fff"}" fill-opacity="${sel ? 1 : 0}"/>${bqIco(b.x, b.y, b.h, b.kind === "node" ? RN : RE, b.w, b.I, b.tag, b.l3 || "", nd ? OK : bqBadge(0, 0, b.d), NM)}${nd ? "" : bqHpB(b.x + RE * 1.85 + 3, b.y + b.h / 2 + RE - 2, b.d, 1)}</g>`; }
  bqGeo(cols, cx, (h) => cw[h], H);
  return `<svg width="${Math.ceil(W)}" height="${Math.ceil(H)}" viewBox="0 0 ${Math.ceil(W)} ${Math.ceil(H)}" font-family="${AV_FONT}">${pcSvgS(e + s)}</svg>`;
}
function bqHh(h, x, y, t) {                                             // หัวทอด กดได้ = ยอดรวมของทอดนั้นบนแถบตัวเลข (ผู้ใช้สั่ง 13 ธ.ค. 69 "กดดูยอดรวมของแต่ละแถวได้โดยกดที่ ทอดที่ ด้านบน")
  const w = bqTw(t, 12, 1) + 42; return `<g class="bqhh" data-bqhh="${h}" style="cursor:pointer"><title>กดดูยอดรวม</title><rect x="${x - 2}" y="${y}" width="${w}" height="21" rx="10.5" fill="#EAF1F9" stroke="#B9CCE2" stroke-width="1"/><text x="${x + 9}" y="${y + 15}" font-size="12" font-weight="700" fill="#00264D">${esc(t)}</text><g class="bqsg2"><circle cx="${x + w - 14}" cy="${y + 10.5}" r="7" fill="#00264D"/><text x="${x + w - 14}" y="${y + 14.2}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFD403">Σ</text></g></g>`;
}
/* การเลือกในผัง (ผู้ใช้สั่ง 13 ธ.ค. 69 "กดยกเลิกการเลือกได้โดยกดที่ว่าง ๆ … แสดงข้อความว่าเลือกบัญชีไหนอยู่ และตัวเลขแดชบอร์ดขยับด้วย")
   BQS.pk = "" / "n:<บัญชี>" ถัง / "d:<ถัง>|<ปลายทาง>" ผู้รับ / "s:<ผู้โอน>" / "h:<ทอด>" ; เปลี่ยนการเลือก = อัปเดตเฉพาะแถบตัวเลข + กรอบเน้น + ตารางใต้ผัง (ไม่วาดผังใหม่ ตำแหน่งเลื่อนคงเดิม) */
function bqPk(T, D) {                                                    // ของที่เลือกอยู่ : คืน null ถ้าไม่มีในผังนี้
  const m = /^([ndsh]):(.*)$/.exec(BQS.pk || ""); if (!m) return null; const k = m[2];
  if (m[1] === "n") { const R = T.nodes.find((n) => n.ai === +k); return R ? { t: "n", R } : null; }
  if (m[1] === "h") { const h = +k, H = Math.max(...T.nodes.map((n) => n.hop)); return h <= H + 1 && (h <= H || T.nodes.some((n) => n.hop === H && n.take.some((q) => q.end))) ? { t: "h", h } : null; }
  if (m[1] === "s") { const g = bqSenders(D).find((x) => String(x.k) === k); return g ? { t: "s", g } : null; }
  const [rid, dk] = k.split(/\|(.*)/s), R = T.nodes[+rid], d = R && bqDests(R).find((x) => x.k === dk && x.kind === "end"); return d ? { t: "d", R, d } : null;
}
function bqHopSum(T, D, h) {                                             // ยอดรวมของทอด h : เงินที่เข้าทอดนี้ (= เงินออกของทุกถังทอดก่อน) แยกตามสถานะ + เงินออกของถังในทอดนี้
  const N = T.nodes.filter((n) => n.hop === h), o = { N, in: 0, inN: 0, acc: new Set(), kid: [0, 0], nost: [0, 0], ncov: [0, 0], cash: [0, 0], oth: [0, 0], pool: 0, out: 0, n: 0, ov: 0, sh: 0 };
  for (const R of T.nodes) if (R.hop === h - 1) for (const tk of R.take) { const a = DB.tx[tk.i][3], k = tk.to != null ? "kid" : tk.end === "nost" || tk.end === "ncov" || tk.end === "cash" ? tk.end : "oth"; o.in += a; o.inN++; o[k][0] += a; o[k][1]++; if (tk.end !== "cash") o.acc.add(tk.to != null ? bqKa(tk.to) : bqKc(tk.ci) || "c" + tk.ci); }
  for (const R of N) { o.pool += R.pool; o.out += R.tout; o.n += R.take.length; const d = bqDf(R); if (d[0] === "เกิน") o.ov += d[1]; else if (d[1]) o.sh += d[1]; }
  return o;
}
function bqDash(T, o, D) {
  const P = bqPk(T, D), R0 = T.nodes[0], RS = P && P.t === "n" ? P.R : R0, oR = bqO(o, RS.hop), es = {}; for (const e of T.ends) es[e.end] = (es[e.end] || 0) + e.amt;
  const pill = (a, b, c) => `<div class="bqpl"${c ? ` style="--c:${c}"` : ""}><small>${a}</small><b>${b}</b></div>`, vn = (v, n, u) => `${bqMx(v)} <i>${fmt0(n)} ${u || "ครั้ง"}</i>`;
  const bar = (col, t, sub, act) => `<div class="bqpkb${P ? " on" : ""}" style="--c:${col}"><span class="bqpkd"></span><span class="bqpkt">${t}${sub ? ` <small>${sub}</small>` : ""}</span>${act || ""}${hops}${P ? `<button type="button" class="bqpkx" data-bqpx title="ยกเลิกการเลือก (หรือกดที่ว่างในผัง)" aria-label="ยกเลิกการเลือก">✕</button>` : ""}</div>`, HS = Math.max(...T.nodes.map((n) => n.hop)), last = T.nodes.some((n) => n.hop === HS && n.take.some((q) => q.end)) ? HS + 1 : HS, hops = `<span class="bqpkh" title="ยอดรวมของแต่ละทอด"><i>Σ ทอด</i>${Array.from({ length: last }, (_, i) => `<button type="button" class="${P && P.t === "h" && P.h === i + 1 ? "on" : ""}" data-bqhh="${i + 1}" title="ยอดรวมทอดที่ ${i + 1}">${i + 1}</button>`).join("")}</span>`, btn = (t, at) => `<button type="button" class="bqpka" ${at}>${t}</button>`, sel = (nm, ac) => `เลือกอยู่ : <b>${esc(nm)}</b> ${esc(ac)}`;
  const who = window.ppBtn && (!P || P.t === "n") ? ppBtn([DB.accounts[RS.ai].name], DB.accounts[RS.ai].acc) : "", wrap = (b, p) => `${b}<div class="bqpls${P ? " on" : ""}">${p}</div>`;
  if (P && P.t === "h") {
    if (P.h === 0) { const S = bqSenders(D); return wrap(bar("#E0A800", `เลือกอยู่ : <b>ที่มาของเงิน</b>`, `เงินที่นับเข้าถังทอด 1`), pill("ผู้โอน", `${fmt0(S.length)} ราย`) + pill(avDW("เงินบริจาคตามไลน์", "เงินเข้าทุกรายการ"), vn(R0.tin, D.acts.length, "กรรม"), BQ_C.don) + pill("ยอดคงเหลือเดิม", bqMx(R0.B0) + (o.bal ? "" : " (ไม่นับ)"), BQ_C.bal) + pill("เงินปะปน", vn(R0.mixAll, R0.mixAllN) + (o.mix ? "" : " (ไม่นับ)"), BQ_C.mix) + pill("รวมในถังทอด 1", bqMx(R0.pool))); }
    const q = bqHopSum(T, D, P.h), L = [];
    if (P.h > 1) { L.push(pill("เงินเข้าทอดนี้ทั้งหมด", vn(q.in, q.inN), BQ_C.prv), pill("บัญชีในทอดนี้", `${fmt0(q.acc.size)} บัญชี`)); if (q.kid[1]) L.push(pill(`ไล่ต่อได้ ${fmt0(q.N.length)} บัญชี`, vn(...q.kid), "#2E7D32")); if (q.nost[1]) L.push(pill("ยังไม่มี statement", vn(...q.nost), "#FBC02D")); if (q.ncov[1]) L.push(pill("statement ไม่ครอบคลุม", vn(...q.ncov), BQ_NCV)); if (q.cash[1]) L.push(pill("ถอนเงินสด", vn(...q.cash), "#78909C")); if (q.oth[1]) L.push(pill("จบสายอื่น", vn(...q.oth), "#78909C")); }
    if (q.N.length) { L.push(pill(P.h > 1 ? `ในถัง ${fmt0(q.N.length)} บัญชี` : "ในถัง", bqMx(q.pool)), pill("เงินออกจากทอดนี้", vn(q.out, q.n), BQ_OUT)); if (q.ov) L.push(pill("เกินจากเงินในถัง", bqMx(q.ov), "#C2410C")); if (q.sh) L.push(pill("ขาดจากเงินในถัง", bqMx(q.sh), "#1565C0")); }
    return wrap(bar("#00264D", `ยอดรวม : <b>ทอดที่ ${P.h}</b>`, P.h === 1 ? "บัญชีที่วิเคราะห์" : `ผู้รับเงินจากทอดที่ ${P.h - 1}`), L.join(""));
  }
  if (P && P.t === "d") { const d = P.d, L = bqEndL(d), key = bqEndKey(d), all = []; T.nodes.forEach((R) => bqDests(R, BQS.gn ? 0 : 1).forEach((x) => { if (key && x.kind === "end" && bqEndKey(x) === key) all.push([R, x]); })); const av = all.reduce((t, x) => t + x[1].amt, 0), an = all.reduce((t, x) => t + x[1].n, 0);
    return wrap(bar(L.col, sel(L.lab, L.sub), `ทอดที่ ${P.R.hop + 1}`, btn(`ดูรายการ ${fmt0(d.n)} ครั้ง`, `data-bqls="d:${P.R.id}|${esc(d.k)}"`)), pill(`รับจาก ${esc(DB.accounts[P.R.ai].name || "")}`, vn(d.amt, d.n), BQ_C.prv) + pill("% ของเงินออกจากบัญชีนั้น", nf(P.R.tout > 0 ? d.amt / P.R.tout * 100 : 0, 1) + "%") + pill("วันเวลา", bqWhen(d)) + (all.length > 1 ? pill(`รวมทั้งผัง ${fmt0(all.length)} กล่อง`, vn(av, an)) : "") + pill("สถานะ statement", esc(String(bqStmS(d) || "-")), d.end === "ncov" ? BQ_NCV : "#FBC02D")); }
  if (P && P.t === "s") { const g = P.g, a = g.acts[0], z = g.acts[g.acts.length - 1]; return wrap(bar("#E0A800", sel(g.name, g.sub), "ผู้โอน", btn(`ดูรายการ ${fmt0(g.acts.length)} กรรม`, `data-bqls="s:${esc(g.k)}"`)), pill("โอนเข้าบัญชีที่วิเคราะห์", vn(g.amt, g.acts.length, "กรรม"), BQ_C.don) + pill(avDW("% ของเงินบริจาค", "% ของเงินเข้า"), bqPct(g.amt, R0.tin) + "%") + pill("วันเวลา", bqWhen({ t0: a.t, i0: a.i, t1: z.t, i1: z.i, n: g.acts.length })) + pill("กรรมที่", g.acts.slice(0, 8).map((x) => x.n).join(", ") + (g.acts.length > 8 ? " …" : ""))); }
  const d = bqDf(RS);
  return wrap(P ? bar(bqP() ? accCol(RS.ai) : "#00264D", sel(DB.accounts[RS.ai].name || "", bqAccL(RS.ai)), `ทอดที่ ${RS.hop}`, btn("ตารางตามเวลา ↓", `data-bqls="n"`)) : bar("#B0BEC5", `ตัวเลขของ <b>ทอดที่ 1</b> ${esc(DB.accounts[R0.ai].name || "")}`, "กดบัญชี หรือหัวทอด เพื่อดูยอดของส่วนนั้น"),
    pill("ยอดคงเหลือเดิม", bqMx(RS.B0) + (oR.bal ? ` · ${bqPct(RS.B0, RS.pool)}%` : " (ไม่นับ)"), BQ_C.bal) + pill(RS.hop === 1 ? `${avDW("เงินบริจาคตามไลน์", "เงินเข้าทุกรายการ")} (${fmt0(D.acts.length)} กรรม)` : `เงินที่ไล่มา (${fmt0(RS.arr.length)} รายการ)`, `${bqMx(RS.tin)} · ${bqPct(RS.tin, RS.pool)}%`, RS.hop === 1 ? BQ_C.don : BQ_C.prv) + pill(`เงินปะปน (${fmt0(RS.mixAllN)})`, bqMx(RS.mixAll) + (oR.mix ? ` · ${bqPct(RS.mix, RS.pool)}%` : " (ไม่นับ)"), BQ_C.mix) +
    pill(RS.hop === 1 ? "ในถังทอดแรก" : `ในถัง (ทอด ${RS.hop})`, bqMx(RS.pool)) + pill(`${RS.hop === 1 ? "ออกจากบัญชีที่วิเคราะห์" : "ออกจากถังนี้"} (${fmt0(RS.take.length)})`, bqMx(RS.tout), BQ_OUT) + pill(`${d[0]}จากเงินในถัง`, bqMx(d[1]), d[2]) + bqFrom(T, RS).map((f) => pill(`รับจากถัง ${f.name}`, `${nf(f.pct, 1)}% ของยอดที่โอนออก`, BQ_C.prv)).join("") +
    (P ? "" : pill("ถึงบัญชีที่ยังไม่มี statement (ทุกทอด)", bqMx(es.nost || 0)) + pill("statement ไม่ครอบคลุม (ทุกทอด)", bqMx(es.ncov || 0)) + pill("ถอนเงินสด (ทุกทอด)", bqMx(es.cash || 0))) + who);
}
function bqMark() {                                                      // กรอบเน้นของที่เลือก (บัญชีเดียวกันทุกกล่อง / ทั้งคอลัมน์)
  const sv = $(".bqfl svg"); if (!sv) return; sv.querySelectorAll(".bqpk").forEach((z) => z.remove()); sv.querySelectorAll(".bqhh rect").forEach((z) => { z.setAttribute("fill", "#EAF1F9"); z.nextElementSibling.setAttribute("fill", "#00264D"); });
  const m = /^([ndsh]):(.*)$/.exec(BQS.pk || ""); if (!m) return; const Q = (t, k) => [...sv.querySelectorAll(`g[data-${t}]:not(.bqll)`)].filter((g) => g.getAttribute("data-" + t) === k);
  if (m[1] === "h") { const g = sv.querySelector(`[data-bqhh="${m[2]}"]`); if (g) { g.querySelector("rect").setAttribute("fill", "#00264D"); g.querySelector("rect + text").setAttribute("fill", "#FFD403"); } const b = BQ_G[m[2]] && BQ_G[m[2]].band; if (b) sv.insertAdjacentHTML("afterbegin", `<rect class="bqpk" pointer-events="none" x="${b[0]}" y="${b[1] + 2}" width="${b[2]}" height="${Math.max(b[3], (+sv.getAttribute("height") || 0) - b[1] - 8)}" rx="12" fill="#FFD403" fill-opacity=".13"/>`); return; }
  const L = Q(m[1] === "n" ? "bqn" : m[1] === "d" ? "bqd" : "bqs", m[2]); L.forEach((g) => { const r = g.querySelector("rect"); if (!r) return; const v = (k) => +r.getAttribute(k); sv.insertAdjacentHTML("beforeend", `<rect class="bqpk" pointer-events="none" x="${v("x") - 4}" y="${v("y") - 4}" width="${v("width") + 8}" height="${v("height") + 8}" rx="12" fill="none" stroke="#0A84FF" stroke-width="3.5"/>`); });
}
function bqPick(k) {                                                     // เลือก / ยกเลิก (กดซ้ำ = ยกเลิก)
  const was = BQS.sel; BQS.pk = k && k !== BQS.pk ? k : ""; const m = /^n:(\d+)$/.exec(BQS.pk); BQS.sel = m ? +m[1] : AKV.ai;
  const D = bqData(), o = bqCur(), T = bqRT(D, o), ds = $("#bqDs"); if (!ds) return avShow();
  ds.innerHTML = bqDash(T, o, D); ds.classList.remove("mv"); void ds.offsetWidth; ds.classList.add("mv"); bqMark();
  if (BQS.sel !== was) { const lw = $("#bqLw"), RS = T.nodes.find((n) => n.ai === BQS.sel) || T.nodes[0]; if (lw) { lw.innerHTML = bqLow(T, o, D, RS); bqTbl(); } }
}
const bqLow = (T, o, D, RS) => { const TL = bqTl(T, RS); return `<div class="card avkbox bqw"><div class="avkst avnst"><b>ถังเงินของ ${esc(DB.accounts[RS.ai].name || "")} (${esc(bqAccL(RS.ai))}) ทอดที่ ${RS.hop} — ตามเวลา</b><span class="muted">กดกล่องบัญชีในผัง = ดูถังของบัญชีนั้น</span></div>
    <div class="bqtl">${TL.svg}</div><div id="bqTt"></div></div>
  <div class="card avkbox bqw"><div class="avkst avnst"><b>เทียบวิธีนับของทอดที่ ${RS.hop} — ถังของ ${esc(DB.accounts[RS.ai].name || "")} ${esc(bqAccL(RS.ai))}</b><span class="muted">กดกล่องถังในผัง = เปลี่ยนตัวเลขในตารางนี้</span></div><div class="tblwrap"><table class="bqcmp"><tr><th>นับเงินในถัง</th><th>ทอด</th><th class="n">ในถัง</th><th class="n">% ${RS.hop === 1 ? avDW("เงินบริจาค", "เงินเข้า") : "เงินที่ไล่มา"}ในถัง</th><th class="n">ออกจากถัง</th><th class="n">เกิน / ขาด</th><th>เงินในถังหมด / หยุดนับ</th><th class="n">บัญชีที่ไล่ (ทุกทอด)</th><th class="n">ถึงบัญชีที่ยังไม่มี statement</th><th class="n">statement ไม่ครอบคลุม</th><th class="n">ถอนเงินสด</th></tr>${[1, 2, 3].map((m) => { const x = bqWith(o, RS.hop, m), L_ = BQ_M[m].t, at = `data-bqh="${RS.hop}|${m}"`, t = bqRT(D, x), r = t.nodes.find((n) => n.ai === RS.ai), e2 = {}; for (const e of t.ends) e2[e.end] = (e2[e.end] || 0) + e.amt;
      if (!r) return `<tr class="${x.k === o.k ? "on" : ""}" ${at}><td>${L_}</td><td colspan="10" class="muted">แบบนี้ไม่ได้ไล่ถึงบัญชีนี้</td></tr>`;
      return `<tr class="${x.k === o.k ? "on" : ""}" ${at}><td>${L_}${m === BQ_DEF(RS.hop) ? ` <span class="bqrc">แนะนำ</span>` : ""}</td><td>${r.hop}</td><td class="n">${avB(r.pool)}</td><td class="n">${bqPct(r.tin, r.pool)}%</td><td class="n">${avB(r.tout)} (${fmt0(r.take.length)})</td><td class="n" style="color:${bqDf(r)[2]}">${bqDf(r)[0]} ${bqDf(r)[1] ? avB(bqDf(r)[1]) : ""}</td><td>${r.done ? (r.stopT != null ? esc(avD(DB.tx[r.stopT][1], r.stopT)) : "-") : "ยังเหลือ " + avB(r.rem)}</td><td class="n">${t.nodes.length}</td><td class="n">${avB(e2.nost || 0)}</td><td class="n">${avB(e2.ncov || 0)}</td><td class="n">${avB(e2.cash || 0)}</td></tr>`; }).join("")}</table></div></div>`; };
const bqHpS = (T) => (HPJ ? hpStrip(hpSt(T.nodes.flatMap((R) => R.take.map((q) => q.i)))) : "");
function avBqH(box) {
  const D = bqData();
  if (!D.acts.length) return `<div class="card"><p class="muted">ยังไม่มีกรรมในเหตุการณ์ที่เลือก — กดปุ่ม เหตุการณ์ หรือแท็บ เลือกรายกรรม</p></div>`;
  const o = bqCur(), T = bqRT(D, o), R0 = T.nodes[0];
  if (BQS.sel < 0 || !T.nodes.some((n) => n.ai === BQS.sel)) BQS.sel = AKV.ai;
  const evl = `<span class="bqevs">${bqEvents(D).map((e) => `<button type="button" class="bqevc"${e.no ? ` data-bqev="${e.no}"` : " disabled"} title="${esc(e.title)}"><b>${e.no ? `ครั้งที่ ${e.no} ` : ""}${esc(e.t)}</b><small>${esc(e.d)} · ${fmt0(e.n)} กรรม · ${bqMx(e.v)}</small></button>`).join("")}</span>`;
  const FS = !!(box && box.classList && box.classList.contains("bqfs"));
  const RS = T.nodes.find((n) => n.ai === BQS.sel) || R0, VV = avVOn(), VB = window.innerWidth < 760 || AKV.cv ? `<button class="chip avcv" data-avcv title="สลับผัง แนวตั้ง (พอดีจอ) / แนวนอน (เลื่อนซ้าย-ขวา)">${VV ? "แนวนอน" : "แนวตั้ง"}</button>` : "";
  const info = "ถัง = เงินที่นับในบัญชีหนึ่ง (เลือกได้แยกตามทอด : คงเหลือเดิม + ปะปน + รับจริง / คงเหลือเดิม + รับจริง / รับจริง ; รับจริง = เงินบริจาคในทอดแรก หรือเงินที่ไล่มาจากทอดก่อน) · เงินออกนับเต็มรายการตามเวลา ตั้งแต่เงินก้อนแรกของถังเข้า จนเงินในถังหมด (รายการสุดท้ายเกินได้ 1 รายการ ; แบบ รับจริง = หยุดที่ยอดใกล้เงินที่รับมาที่สุด เกินหรือขาดไม่เกิน 1 รายการ) · ยอดคงเหลือเดิม = ยอดในบัญชีก่อนเงินก้อนแรกของถังเข้า · เงินปะปน = เงินเข้าอื่นของบัญชีในห้วงเดียวกัน (ทอดแรก = ห้วงเปิดรับของเรื่องที่เลือก / ทอดถัดไป = ตั้งแต่รับก้อนแรกถึงก้อนสุดท้ายจากทอดก่อน) · กล่องปลายทางเรียงตามยอดเงินมากไปน้อย (ถังที่ไล่ต่อได้อยู่บนสุด ; สลับเป็นตามวันเวลาโอนครั้งแรกได้ ; กล่องเล็กเกิน 7 ราย รวมเป็น อีก n ปลายทาง ไว้ท้าย — กดกล่องนั้น = แสดงเพิ่มทีละ 10 · แสดงทั้งหมด · หุบ ; คลี่ทุกแถว / หุบทุกแถว อยู่ที่แถบตั้งค่า › ขยาย / หุบ และบนแถบตอนเต็มจอ ; รวมชื่อเดียวกัน = คู่โอนชื่อเดียวกันหลายบัญชีเป็นกล่องเดียว (รวมจากชื่อ ยังไม่ยืนยันว่าเป็นคนเดียวกัน ; ถังที่มี statement ยังแยกรายบัญชี)) · % ในกล่องบัญชี = สัดส่วนแต่ละส่วนในถัง (สีตามคำอธิบายสี) / % ในกล่องปลายทาง = สัดส่วนของเงินที่ออกจากถังนั้น · สามเหลี่ยมมุมกล่อง = สถานะ statement ของบัญชีปลายทาง (กด = เพิ่มเข้ารายการขอ statement) · ตัวเลขบนเส้น = ยอด · จำนวนครั้ง · % ของเงินที่ออกจากถังนั้น (วันที่อยู่ใต้เส้น) ; เลขเต็ม / เลขย่อ สลับที่ปุ่มบนแถบหัว · ผู้รับที่มี statement ครอบคลุมเวลานั้นไล่ต่อเป็นทอดถัดไป · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน · กล่องเหตุการณ์ : เปิดรับ = วันที่ตามข้อความ / สลิปในไลน์กลุ่ม ; นับเงินถึง = วันก่อนพบเรื่องถัดไป (ห้วงที่ใช้นับเงินปะปน) · ซูม : ปุ่ม − / + / พอดีกว้าง / พอดีจอ หรือกด Ctrl แล้วหมุนล้อเมาส์ ลากพื้นที่ผัง = เลื่อน ; พิมพ์ใหญ่ = ตั้งขนาดกระดาษหรือม้วนยาวไม่จำกัด ระบบย่อ-ขยายให้พอดี (ใช้ Chrome / Edge บนคอมพิวเตอร์)";
  const SB = bqSbOn(); { const a = $("#bqSd"); BQS._st = a ? a.scrollTop : 0; }
  return `<div class="card avkbox bqw bqapp${SB ? "" : " nosb"}"><div class="bqtt"><button type="button" class="bqti${SB ? " on" : ""}" data-bqsb title="${SB ? "ซ่อนแถบตั้งค่า" : "แสดงแถบตั้งค่า"}" aria-label="แถบตั้งค่า">${BQ_IC("side", 19)}</button><b>ผังเส้นเงิน</b>${infoI(info)}<span class="bqttm">${evl}</span>${window.bqOvBar ? bqOvBar() : ""}${typeof czTools === "function" ? czTools(bqX(), { fs: FS, bare: 1 }) : ""}</div>
  <div class="bqbod">${bqSide(T, o, D)}<div class="bqmn">
    <div id="bqDs">${bqDash(T, o, D)}</div>
    ${bqHpS(T)}<div class="avkch1 bqfl${VV ? " avkv" : ""}">${VV ? bqFlowV(T, D, avVW(box)) : window.bqOvOn && bqOvOn() ? bqFlowO(T, D) : BQS.vw === "i" ? bqFlowI(T, D) : bqFlow(T, D)}</div></div></div></div>
  <div id="bqLw">${bqLow(T, o, D, RS)}</div>`;
}
const BQ_ENDS = { cash: "→ ถอนเงินสด", nost: "→ ยังไม่มี statement", back: "→ กลับบัญชีที่ไล่แล้ว", ncov: "→ statement ไม่ถึงช่วงนี้", max: "→ ครบจำนวนทอด", nomatch: "→ ไม่พบรายการคู่" };   // ป้ายสั้นในตาราง (คำเต็มอยู่ใน Excel / ผัง)
function bqZoom() { if (typeof czMount === "function" && !BQS.z && $(".bqfl.avkv")) BQS.z = "w";   // ผังแนวตั้งบนจอแคบ = พอดีความกว้างตั้งแต่เปิด
  if (typeof czMount === "function") czMount($(".bqfl"), bqX(), () => $("#avR .czt")); if (window.bqOvMount) bqOvMount(); }
function bqPrint() {                                                    // พิมพ์ใหญ่ : ผังตามที่แสดงอยู่ + แถบคำอธิบายสี + เหตุการณ์
  const sv = $(".bqfl svg"); if (!sv || typeof cpOpen !== "function") return; const on = bqCur();
  cpOpen({ svg: () => bqPngSvg(sv), file: (x) => fName(["ไล่กรรมแบบถังเงิน", on.t, avName()], x) });
}
function avBqMount() {
  if (BQS._st) { const a = $("#bqSd"); if (a) a.scrollTop = BQS._st; }
  bqHi(BQS.hop && (BQS.sec == null || BQS.sec === "trace") && bqSbOn() ? BQS.hop : 0);                                                   // ตารางรายการของถัง : ผู้โอน → ผู้รับ · หมายเหตุ · เกจเงินในถัง (ผู้ใช้สั่ง 11 ธ.ค. 69 "คล้ายหน้าวิเคราะห์เส้นเงิน … เห็นเงินแบบเกจ")
  bqZoom(); bqMark(); bqTbl();
}
function bqTbl(h_, ai_) {                                                // ตารางรายการของถังที่เลือก ; h_ , ai_ = วางในหน้าต่างของแผงข้อมูลบัญชี (acpan.js) ตารางเดียวกัน
  const host = h_ || $("#bqTt"), xid = h_ ? "avbqm" : "avbq"; if (!host || typeof xtMount !== "function") return;
  const D = bqData(), T = bqRT(D, bqCur()), RS = T && (T.nodes.find((n) => n.ai === (h_ ? ai_ : BQS.sel)) || T.nodes[0]); if (!RS) return;
  const o = bqO(bqCur(), RS.hop), TL = bqTl(T, RS), me = { nm: DB.accounts[RS.ai].name || "", ac: bqAccL(RS.ai), gc: "#00264D", me: 1 };
  const actN = new Map(D.acts.map((x) => [x.i, x.n])), NT = { don: ["บริจาค", BQ_C.don, "#00264D"], prv: ["จากบัญชีต้นทาง", BQ_C.prv, "#00264D"], mix: ["ปะปน (เงินเข้าอื่น)", BQ_C.mix, "#00264D"], bal: ["คงเหลือเดิมในบัญชี", BQ_C.bal, "#fff"], out: ["ออกจากถัง", BQ_OUT, "#fff"] };
  const t00 = DB.tx[RS.arr[0].i][1], i00 = RS.arr[0].i; let rem = o.bal ? RS.B0 : 0, peak = rem;
  const LY = { bal: o.bal ? RS.B0 : 0, mix: 0, inn: 0 }, snap = () => ({ bal: Math.max(0, LY.bal), mix: Math.max(0, LY.mix), inn: Math.max(0, LY.inn) });   // ชั้นน้ำในถัง (เงินออก = หักทุกชั้นตามสัดส่วน เหมือนน้ำที่ผสมกันแล้ว)
  // ห้วงที่นับเงินปะปน : ถังแรก = ห้วงเปิดรับของเหตุการณ์ที่เลือก / ถังทอดถัดไป = ตั้งแต่รับเงินก้อนแรกถึงก้อนสุดท้ายจากถังก่อนหน้า
  const tA = RS.arr.map((x) => DB.tx[x.i][1]), wA = RS.win && RS.win.length ? Math.min(...RS.win.map((w) => w[0])) : Math.min(...tA), wB = RS.win && RS.win.length ? Math.max(...RS.win.map((w) => w[1])) : Math.max(...tA);
  const wTx = RS.win && RS.win.length ? `ห้วงเปิดรับที่เลือก ${dtD(tlIso(wA).slice(0, 10))} – ${dtD(tlIso(wB).slice(0, 10))}` : `ห้วงรับเงินจากถังก่อนหน้า ${avD(wA)} – ${avD(wB)}`;
  const rows = [{ i: -1, t: t00, iso: tlIso(t00, i00), k: "คงเหลือเดิม", nk: o.bal ? "bal" : "", note: o.bal ? "" : "แบบนี้ไม่นับ", inn: 1, cnt: !!o.bal, amt: RS.B0, fr: { nm: "ยอดคงเหลือเดิมในบัญชี", ac: "ก่อนเงินก้อนแรกของถังเข้า", gc: BQ_C.bal }, to: me, after: o.bal ? rem : null, add: o.bal ? RS.B0 : 0, ly: snap(), lk: "bal", end: "" }];
  for (const r of TL.rows) { const x = DB.tx[r.i], cp = { nm: bqCpN(x[4]), ac: bqCpA(x[4]), gc: bqCpC(x[4]) }, cnt = r.inn ? /^(บริจาค|ไล่มา|ปะปน \(นับ\))/.test(r.k) : !!r.t;
    const nk = r.inn ? (r.k === "บริจาค" ? "don" : /^ไล่มา/.test(r.k) ? "prv" : r.k === "ปะปน (นับ)" ? "mix" : "") : r.t ? "out" : "";
    const before = rem; if (cnt) rem += r.inn ? x[3] : -x[3]; if (rem > peak) peak = rem;
    if (cnt && r.inn) LY[nk === "mix" ? "mix" : "inn"] += x[3];
    else if (cnt) { const tot = Math.max(0, LY.bal) + Math.max(0, LY.mix) + Math.max(0, LY.inn), take = Math.min(x[3], tot); if (tot > 0) for (const k of ["bal", "mix", "inn"]) LY[k] -= take * Math.max(0, LY[k]) / tot; }
    const outW = !cnt && r.inn && !/ปะปน/.test(r.k) ? `${x[1] < wA ? "ก่อน" : "หลัง"}${wTx}` : "";
    const end = r.t ? (r.t.end ? BQ_ENDS[r.t.end] || BQ_END[r.t.end] : r.t.to != null ? "→ ถังทอดถัดไป" : "") : "";
    rows.push({ i: r.i, t: x[1], iso: tlIso(x[1], r.i), k: r.k, nk, inn: r.inn, cnt, amt: x[3], fr: r.inn ? cp : me, to: r.inn ? me : cp, after: cnt ? rem : null, before, add: cnt && r.inn ? x[3] : 0, sub: cnt && !r.inn ? Math.min(x[3], Math.max(0, before)) : 0, end, ly: snap(), lk: nk === "mix" ? "mix" : "inn",
      note: nk === "don" && actN.has(r.i) ? `กรรมที่ ${actN.get(r.i)}` : nk === "out" ? end : nk ? "" : r.inn ? (/ปะปน/.test(r.k) ? "ปะปน — แบบนี้ไม่นับ" : outW + " — ไม่นับ") : "ถังว่างแล้ว — ไม่นับ" }); }
  peak = Math.max(peak, 1); const pw = (v) => Math.max(0, Math.min(100, (v / peak) * 100)).toFixed(1);
  const who = (c) => `<span class="bqwho${c.me ? " me" : ""}" title="${esc(c.nm + " " + c.ac)}">${c.me ? "" : `<span class="gbar" style="--c:${c.gc}"></span>`}<b>${esc(c.nm)}</b> <small class="muted">${esc(c.ac)}</small></span>`;
  const chip = (r) => (r.nk ? `<span class="bqnt" style="background:${NT[r.nk][1]};color:${NT[r.nk][2]}">${NT[r.nk][0]}</span>` : "") + (r.note ? `${r.nk ? "<br>" : ""}<small class="${r.nk ? "muted" : "bqnoff"}">${esc(r.note)}</small>` : "");
  const gauge = (r) => { if (r.after == null) return `<span class="bqnoff">–</span>`;
    const aft = Math.max(0, r.after), zero = aft < 0.005, L = r.ly || { bal: 0, mix: 0, inn: aft }, inC = RS.hop === 1 ? BQ_C.don : BQ_C.prv;
    const seg = (k, c) => { let v = L[k]; const add = r.add && r.lk === k ? Math.min(r.add, v) : 0; v -= add; return (v > 0.005 ? `<i style="width:${pw(v)}%;background:${c}"></i>` : "") + (add > 0.005 ? `<i class="bqga" style="width:${pw(add)}%;background:${c}"></i>` : ""); };
    const tip = `เงินในถังหลังรายการ ${avB(aft)} = คงเหลือเดิม ${avB(L.bal)} · ปะปน ${avB(L.mix)} · ${RS.hop === 1 ? avDW("บริจาค", "เงินเข้า") : "ไล่มา"} ${avB(L.inn)} (เต็มหลอด = ยอดสูงสุดของถัง ${avB(peak)})`;
    return `<div class="bqg${zero ? " z" : ""}" title="${esc(tip)}"><span class="bqgb">${seg("bal", BQ_C.bal)}${seg("mix", BQ_C.mix)}${seg("inn", inC)}${r.sub ? `<i class="bqgo" style="width:${pw(r.sub)}%"></i>` : ""}</span><b>${zero ? "ถังหมด" : avB(aft)}</b>${r.after < -0.005 ? `<small class="bqnoff">เกินถัง ${avB(-r.after)}</small>` : ""}</div>`; };
  const old = host.previousElementSibling; if (old && old.classList.contains("bqgl")) old.remove();
  host.insertAdjacentHTML("beforebegin", `<div class="bqgl"><b>เกจเงินในถัง (ชั้นน้ำสีเดียวกับถังในผัง)</b><span><i style="background:${BQ_C.bal}"></i>คงเหลือเดิม</span><span><i style="background:${BQ_C.mix}"></i>ปะปน</span><span><i style="background:${RS.hop === 1 ? BQ_C.don : BQ_C.prv}"></i>${RS.hop === 1 ? avDW("บริจาค", "เงินเข้า") : "ไล่มา"}</span><span><i class="bqga" style="background:#90A4AE"></i>ส่วนที่เข้ารายการนี้ (ขอบเข้ม)</span><span><i class="bqgo"></i>ส่วนที่ออกรายการนี้</span><span class="muted">เงินออกหักทุกชั้นตามสัดส่วน · เต็มหลอด = ยอดสูงสุดของถัง ${avB(peak)}</span><span class="bqmeK"><i></i>แถบเหลืองอ่อน = บัญชีของถังนี้</span></div>`);
  for (const r of rows) { r.dir = r.inn ? "ขาเข้า" : "ขาออก"; r.nt = r.nk ? NT[r.nk][0] : "ไม่นับ"; }
  const XS = xtS(xid), cntD = (v) => rows.filter((r) => r.dir === v).length, nts = [...new Set(rows.map((r) => r.nt))];
  const ntC = (v) => { const k = Object.keys(NT).find((x) => NT[x][0] === v); return k ? NT[k][1] : "#B0BEC5"; };
  const barX = `<span class="xtch bqfch">${["ขาเข้า", "ขาออก"].map((v) => `<button type="button" class="chip gchip" data-bqf="d|${v}" style="--c:${v === "ขาเข้า" ? "#1565C0" : "#B3261E"}"><span class="dot" style="background:${v === "ขาเข้า" ? "#1565C0" : "#B3261E"}"></span>${v} <b>${fmt0(cntD(v))}</b></button>`).join("")}<i class="bqfsep"></i>${nts.map((v) => `<button type="button" class="chip gchip" data-bqf="k|${esc(v)}" style="--c:${ntC(v)}"><span class="dot" style="background:${ntC(v)}"></span>${esc(v)} <b>${fmt0(rows.filter((r) => r.nt === v).length)}</b></button>`).join("")}</span>`;
  const xm_ = xtMount(host, { id: xid, title: "รายการของถังตามเวลา", ph: "ค้นหาชื่อ / เลขบัญชี / ยอด", rows, sort0: [[0, 1]], xlNoSum: true, barX,
    onUpdate: () => { host.querySelectorAll("[data-bqf]").forEach((b) => { const [k, v] = b.dataset.bqf.split("|"); b.classList.toggle("on", !!(XS.f[k] && XS.f[k].has(v))); }); },
    xl: () => ["ไล่กรรมแบบถังเงิน", o.t, `${me.nm} ${me.ac} ทอดที่ ${RS.hop}`],
    search: (r) => `${r.k} ${r.fr.nm} ${r.fr.ac} ${r.to.nm} ${r.to.ac} ${r.amt} ${r.iso} ${r.note}`,
    cols: [["วันเวลา", (r) => r.iso, "d", (r) => (r.i < 0 ? `<small class="muted">ก่อน</small> ` : "") + esc(avDT(r.t, r.i < 0 ? i00 : r.i))],
      ["เข้า / ออก", (r) => r.dir, "t", (r) => `<span class="bqdir ${r.inn ? "in" : "out"}${r.cnt ? "" : " off"}">${r.inn ? "↓ ขาเข้า" : "↑ ขาออก"}</span>`],
      ["ผู้โอน", (r) => r.fr.nm, "t", (r) => who(r.fr)], ["ผู้รับ", (r) => r.to.nm, "t", (r) => who(r.to)], ...(window.useCol ? useCol((r) => r.i) : []),
      ["ยอดเงิน", (r) => (r.inn ? r.amt : -r.amt), "a", (r) => `<span class="${r.cnt ? (r.inn ? "amt-in" : "amt-out") : "bqnoff"}">${r.inn ? "+" : "−"}${avB(r.amt)}</span>`],
      ["หมายเหตุ", (r) => r.nt + (r.note ? " · " + r.note : ""), "t", chip],
      ["เงินในถัง", (r) => r.after, "a", gauge],
      ["บัญชีผู้โอน", (r) => r.fr.ac, "t", null, "xl"], ["บัญชีผู้รับ", (r) => r.to.ac, "t", null, "xl"]],
    facets: [["d", "ขาเข้า / ขาออก", (r) => r.dir, null, true], ["k", "ประเภทหมายเหตุ", (r) => r.nt, null, true]], rowAttr: (r) => (r.i >= 0 ? `data-avfi="${r.i}" class="click${r.cnt ? "" : " bqoff"}"` : `class="bqb0${r.cnt ? "" : " bqoff"}"`), lims: [100, 300, 0] }); if (!h_) avBqMount._x = xm_; return xm_;
}
function bqDestModal(key, ln) {                                         // ln = กดป้ายบนเส้น
  const [rid, k] = key.split("|"), D = bqData(), T = bqRT(D, bqCur()), R = T.nodes[+rid]; if (!R) return;
  const dd = k === "more" || k[0] === "p" ? bqDests(R).find((x) => x.k === k) : null, ks = new Set(dd ? dd.ks || [] : [k]);
  const ii = R.take.filter((tk) => tk.end && ks.has(tk.end === "cash" ? "cash" : tk.end + ":" + (tk.ci >= 0 ? tk.ci : "u"))); if (ln && window.lp && lp.one(ii.map((tk) => tk.i))) return;
  const rows = ii.map((tk) => { const x = DB.tx[tk.i]; return { i: tk.i, t: x[1], iso: tlIso(x[1], tk.i), nm: bqCpN(x[4]), ac: bqCpA(x[4]), amt: x[3], before: tk.before, end: BQ_END[tk.end] || "" }; });
  openModal(`<div class="modal-h"><h3>เงินออกจากถัง ${esc(DB.accounts[R.ai].name || "")} <small>${esc(bqAccL(R.ai))} · ทอดที่ ${R.hop}</small></h3><button class="ibx" data-close title="ปิด">✕</button></div><p class="muted">${fmt0(rows.length)} รายการ · ${avB(rows.reduce((t, r) => t + r.amt, 0))} บาท</p><div id="bqDm"></div>`, "wide xw");
  xtMount($("#bqDm"), { id: "avbqd", title: "เงินออกจากถัง", rows, sort0: [[0, 1]], xl: () => ["ไล่กรรมแบบถังเงิน รายการของปลายทาง", bqAccL(R.ai)],
    cols: [["วันเวลา", (r) => r.iso, "d", (r) => esc(avDT(r.t, r.i))], ["ไปที่", (r) => r.nm, "t", (r) => `<b>${esc(r.nm)}</b> <small class="muted">${esc(r.ac)}</small>`], ...(window.useCol ? useCol((r) => r.i) : []), ["ยอดเงิน", (r) => r.amt, "a", (r) => avB(r.amt)], ["เงินในถังก่อนรายการ", (r) => r.before, "a", (r) => avB(r.before)], ["จบสาย", (r) => r.end, "t"]],
    rowAttr: (r) => `data-avti="${r.i}" class="click"`, lims: [100, 0] });
  $("#modalBox").onclick = (e) => { if (e.target.closest("[data-close]")) { $("#modal").hidden = true; return; } const t = e.target.closest("[data-avti]"); if (t) txModal(+t.dataset.avti); };
}
function bqStmS(d) {                                                    // สถานะ statement ของปลายทาง (ข้อความในตาราง / Excel)
  if (d.kind === "kid") return "มี statement — ไล่ต่อทอดถัดไป";
  if (d.end === "cash") return "ถอนเงินสด"; if (d.end === "ncov") return "มี statement แต่ไม่ครอบคลุมช่วงนี้ (ต้องขอเพิ่ม)"; if (d.end === "back") return "กลับเข้าบัญชีที่ไล่แล้ว";
  const c = d.ci != null && d.ci >= 0 ? DB.cps[d.ci] : null; if (!c) return "ไม่ระบุคู่โอน"; if (/x/i.test(c[0])) return "เลขบัญชีไม่เต็ม (statement พิมพ์เลขท้าย)";
  const st = typeof stmNeed === "function" ? stmNeed(c[0], c[1]) : ""; return st == null ? "มี statement" : { "": "ยังไม่มี statement · ยังไม่ขอ (ควรขอ)", prop: "ยังไม่มี statement · เสนอขอแล้ว", req: "ยังไม่มี statement · ขอแล้ว รอข้อมูล", got: "ได้รับ statement แล้ว · รอนำเข้า", asset: "ห้างร้านใหญ่ / แปลงทรัพย์สิน — แนะนำขอหลักฐานประกอบหรือสอบปากคำ" }[st] || "ยังไม่มี statement";
}
function bqSheets(D, o) {                                                // ชีตไล่ถังเงินของแบบที่เลือก (ผู้ใช้สั่ง 11 ธ.ค. 69 "ใส่ใน Excel แบบไล่ถังเงินด้วย") — ครบทุกรายการ ไม่รวมเป็นรายอื่น
  const T = bqRT(D, o), tag = "", pc = (v, t, on) => (on ? (t > 0 ? v / t : 0) : "ไม่นับ"), sh = [];
  sh.push({ name: "ถังเงิน สรุป" + tag, rows: [["ทอด", "บัญชีของถัง", "ธนาคาร เลขบัญชี", "ยอดคงเหลือเดิม", "% คงเหลือเดิม", "เงินบริจาค / ไล่มา", "จำนวน", "% บริจาค / ไล่มา", "เงินปะปน", "จำนวน", "% ปะปน", "เงินในถัง (ที่นับ)", "เงินออก", "จำนวนรายการออก", "เกิน (+) / ขาด (−) จากเงินในถัง", "เริ่มนับ", "เงินในถังหมดเมื่อ", "เหลือในถัง (สิ้น statement)", "รับจากถังก่อนหน้า (% ของยอดที่ถังนั้นโอนออก)"]]
    .concat(T.nodes.map((R) => [R.hop, DB.accounts[R.ai].name || "", bqAccL(R.ai), R.B0, pc(R.B0, R.pool, bqO(o, R.hop).bal), R.tin, R.arr.length, pc(R.tin, R.pool, 1), R.mixAll, R.mixAllN, pc(R.mix, R.pool, bqO(o, R.hop).mix), R.pool, R.tout, R.take.length, Math.round((R.tout - R.pool) * 100) / 100,
      tlIso(DB.tx[R.arr[0].i][1], R.arr[0].i), R.done && R.stopT != null ? tlIso(DB.tx[R.stopT][1], R.stopT) : "", R.done ? "" : R.rem, bqFrom(T, R).map((f) => `${f.name} ${nfz(f.amt)} = ${nf(f.pct, 2)}% ของ ${nfz(f.out)}`).join(" ; ")])),
    fmt: { k: ["i", "s", "s", "m", "p", "m", "i", "p", "m", "i", "p", "m", "m", "i", "m", "t", "t", "m", "s"] } });
  sh.push({ name: "ถังเงิน ที่มาเงินบริจาค", rows: [["กรรมที่", "วันเวลา", "ผู้โอน", "ธนาคาร เลขบัญชีผู้โอน", "ยอดเงิน", "ครั้งที่เปิดรับ", "ตรวจชื่อ"]]
    .concat(D.acts.map((a) => [a.n, tlIso(a.t, a.i), a.N[0], a.N[1], a.amt, a.cp ? `ครั้งที่ ${a.cp.no} ${a.cp.title}` : "", a.ln && AV_CHK[a.ln[7]] ? AV_CHK[a.ln[7]][1] : ""])), fmt: { k: ["i", "t", "s", "s", "m", "s", "s"] } });
  const tl = [["ทอด", "บัญชีของถัง", "วันเวลา", "รายการ", "คู่โอน", "ธนาคาร เลขบัญชีคู่โอน", "เงินเข้าถัง (ที่นับ)", "เงินเข้า (ไม่นับ)", "เงินออก (ที่นับ)", "เงินออก (ไม่นับ)", "เงินในถังหลังรายการ", "ไปต่อ / จบสาย"]];
  for (const R of T.nodes) {
    const q = bqO(o, R.hop); let rem = q.bal ? R.B0 : 0; const acc = `${DB.accounts[R.ai].name || ""} ${bqAccL(R.ai)}`;
    tl.push([R.hop, acc, tlIso(DB.tx[R.arr[0].i][1], R.arr[0].i), "ยอดคงเหลือเดิม (ก่อนเงินก้อนแรกของถังเข้า)", "", "", q.bal ? R.B0 : "", q.bal ? "" : R.B0, "", "", rem, ""]);
    for (const r of bqTl(T, R).rows) { const x = DB.tx[r.i], cnt = r.inn ? /^(บริจาค|ไล่มา|ปะปน \(นับ\))/.test(r.k) : !!r.t;
      if (cnt) rem += r.inn ? x[3] : -x[3];
      tl.push([R.hop, acc, tlIso(x[1], r.i), r.k, bqCpN(x[4]), bqCpA(x[4]), r.inn && cnt ? x[3] : "", r.inn && !cnt ? x[3] : "", !r.inn && cnt ? x[3] : "", !r.inn && !cnt ? x[3] : "", cnt ? rem : "", r.t ? (r.t.end ? BQ_END[r.t.end] : r.t.to != null ? "ไล่ต่อ " + bqAccL(r.t.to) : "") : ""]); }
  }
  sh.push({ name: "ถังเงิน ตามเวลา" + tag, rows: tl, fmt: { k: ["i", "s", "t", "s", "s", "s", "m", "m", "m", "m", "m", "s"] } });
  const ds = [["ทอด", "จากถังของบัญชี", "โอนครั้งแรก", "โอนครั้งสุดท้าย", "ผู้รับ", "ธนาคาร เลขบัญชีผู้รับ", "ยอดเงิน", "จำนวนรายการ", "% ของเงินออกจากถัง", "สถานะ statement / จบสาย"]];
  for (const R of T.nodes) for (const d of bqDests(R, 1)) { const L = bqEndL(d); ds.push([R.hop, `${DB.accounts[R.ai].name || ""} ${bqAccL(R.ai)}`, d.t0 != null ? tlIso(d.t0, d.i0) : "", d.t1 != null ? tlIso(d.t1, d.i1) : "", L.lab, L.sub, d.amt, d.n, R.tout > 0 ? d.amt / R.tout : 0, bqStmS(d)]); }
  sh.push({ name: "ถังเงิน ปลายทาง" + tag, rows: ds, fmt: { k: ["i", "s", "t", "t", "s", "s", "m", "i", "p", "s"] } });
  return sh;
}
const bqUni = (o) => { const U = [1, 2, 3].map((m) => bqMk({ 1: m, 2: m, 3: m, 4: m, 5: m, 6: m })); return U.some((u) => u.k === o.k) ? U : [o, ...U]; };   // แบบที่เลือก + 3 แบบที่นับเหมือนกันทุกทอด (Excel)
function bqXls() {
  const D = bqData(); if (!D.acts.length) return;
  const o = bqCur(), sh = bqSheets(D, o);
  sh.push({ name: "เทียบวิธีนับ", rows: [["แบบ", "ยอดคงเหลือเดิม", "เงินบริจาค", "เงินปะปน (ทั้งหมดในห้วง)", "ในถังทอดแรก", "% เงินบริจาคในถัง", "ออกจากบัญชีที่วิเคราะห์", "จำนวนรายการ", "เกิน (+) / ขาด (−)", "บัญชีที่ไล่"]].concat(bqUni(o).map((x) => { const r = bqRT(D, x).nodes[0]; return [x.t, r.B0, r.tin, r.mixAll, r.pool, bqPct(r.tin, r.pool) / 100, r.tout, r.take.length, Math.round((r.tout - r.pool) * 100) / 100, bqRT(D, x).nodes.length]; })), fmt: { k: ["s", "m", "m", "m", "m", "p", "m", "i", "m", "i"] } });
  for (const x of bqUni(o)) {
    const T = bqRT(D, x), rows = [["ทอด", "บัญชีของถัง", "วันเวลา", "ไปที่ (บัญชี)", "ไปที่ (ชื่อ)", "ยอดเงิน", "เงินในถังก่อนรายการ", "เงินในถังหลังรายการ", "ไปต่อ / จบสาย"]];
    for (const R of T.nodes) for (const tk of R.take) { const t = DB.tx[tk.i]; rows.push([R.hop, `${DB.accounts[R.ai].name || ""} ${bqAccL(R.ai)}`, tlIso(t[1], tk.i), bqCpA(t[4]), bqCpN(t[4]), t[3], tk.before, tk.after, tk.end ? BQ_END[tk.end] : tk.to != null ? "ไล่ต่อ " + bqAccL(tk.to) : ""]); }
    sh.push({ name: "เส้นเงินทุกทอด " + (x.k === o.k ? "ที่เลือก" : "แบบ " + x.k[0]), rows, fmt: { k: ["i", "s", "t", "s", "s", "m", "m", "m", "s"] } });
  }
  download2(fName(["ไล่กรรมแบบถังเงิน", o.t, avName(), D.nos.filter(Boolean).map((n) => "ครั้งที่ " + n).join(" ")], "xlsx"), xlsxBook(sh));
}
function bqFs(off) {                                                     // เต็มจอ = ซ้อนทั้งหน้าต่าง (ใช้ได้ทุกเครื่อง หน้าต่างรายการยังเปิดทับได้) ; คำอธิบายสีอยู่กับที่ (ผู้ใช้สั่ง 11 ธ.ค. 69)
  const box = $("#avR"); if (!box) return; const on = off ? false : !box.classList.contains("bqfs");
  box.classList.toggle("bqfs", on); BQS.sbf = 0; if (on && window.bqOvIn) bqOvIn(); avShow(); if (on) { const w = box.querySelector(".bqfl, .avkch1"); if (w) w.focus && w.focus(); }
}
document.addEventListener("keydown", (e) => { const m = $("#modal"); if (e.key === "Escape" && $("#avR.bqfs") && !(m && !m.hidden && m.innerHTML)) bqFs(1); });
function bqPngSvg(sv) {                                                  // สำเนาผังสำหรับภาพ PNG : แถบคำอธิบายสีอยู่บนสุดของภาพ
  const W = +sv.getAttribute("width"), H = +sv.getAttribute("height"), WM = Math.max(W, 360) - 6, o = bqCur();
  const p2Leg = typeof perOn === "function" && perOn() && typeof stmSvgGlyph === "function";
  const it = [["sq", BQ_C.bal, "คงเหลือเดิม"], ["sq", BQ_C.don, "บริจาค"], ["sq", BQ_C.prv, "ไล่มา"], ["sq", BQ_C.mix, "ปะปน"]]
    .concat(p2Leg ? [["gl", "have", "มี STM"], ["gl", "got", "ได้รับแล้ว รอนำเข้า"], ["gl", "req", "รอข้อมูล STM"], ["gl", "prop", "เสนอขอแล้ว"], ["gl", "", "ยังไม่ขอ (ควรขอ/นอมินี)"], ["gl", "asset", "ห้างร้าน/แปลงทรัพย์สิน (ขอหลักฐาน/สอบปากคำ)"], ["gl", "ncov", "STM ไม่ถึงช่วงนี้"]]
      : [["tr", "#FBC02D", "ยังไม่ขอ statement"], ["tr", "#F57C00", "ขอแล้ว รอผล"], ["tr", "#00897B", "ได้แล้ว รอนำเข้า"], ["tr", BQ_NCV, "มี statement แต่ไม่ถึงช่วงที่เงินเข้า"]])
    .concat([["tg", "#C62828", "บัญชีเดียวกันหลายกล่อง"], ["tx", "", "ยอด · ครั้ง · % = ส่วนของเงินที่ออกจากถังนั้น"]]);
  let x = 10, g = avTx(10, 15, `ผังเส้นเงิน · ${o.t} · ${bqEvents(bqData()).map((e) => (e.no ? "ครั้งที่ " + e.no : e.t)).join(", ")}`, { s: 12.5, b: 1, c: "#00264D" }); let y = 34, xm = 0;
  for (const [k, c, t] of it) { const tw = (typeof susW === "function" ? susW(t, 11) : t.length * 6.2); if (x > 10 && x + tw + 30 > WM) { x = 10; y += 18; }   // คำอธิบายสีขึ้นบรรทัดใหม่ตามความกว้างผัง
    if (k === "sq") { g += `<rect x="${x}" y="${y - 10}" width="11" height="11" rx="2" fill="${c}"/>`; x += 15; }
    else if (k === "gl") { g += `<g transform="translate(${x + 7},${y - 4.5}) scale(0.62)">${stmSvgGlyph(c, 0, 0)}</g>`; x += 19; }
    else if (k === "tr") { g += `<path d="M${x + 7},${y - 12} L${x + 14},${y + 1} L${x},${y + 1} Z" fill="${c}" stroke="#fff"/>`; x += 18; }
    else if (k === "tg") { g += `<rect x="${x}" y="${y - 11}" width="24" height="14" rx="7" fill="${c}"/><text x="${x + 12}" y="${y}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">1/2</text>`; x += 28; }
    g += avTx(x, y, t, { s: 11, c: "#374151" }); x += tw + 16; if (x > xm) xm = x; }
  const LH = y - 4, W2 = Math.max(W, xm), cp = sv.cloneNode(true); cp.querySelectorAll("[data-bqm] [data-bqm],[data-bqm] [data-bqd],.bqhi,.bqpk,.bqsg2,.ovveil").forEach((z) => z.remove());   // ปุ่มในกล่อง อีก n ปลายทาง ไม่พิมพ์
  const d = document.createElement("div"); d.innerHTML = `<svg width="${W2}" height="${H + LH + 16}" viewBox="0 0 ${W2} ${H + LH + 16}" font-family="${AV_FONT}">${g}<g transform="translate(0,${LH + 16})">${cp.innerHTML}</g></svg>`;
  return d.firstChild;
}
function avBqClick(e) {                                                 // คืน true เมื่อจัดการแล้ว
  const b = (s) => e.target.closest(s); let x; if ((x = b("[data-bqov]")) && window.bqOvClick) return bqOvClick(x.dataset.bqov);
  if (b("[data-stmq]")) return false;
  if ((x = b(".avsq [data-bqlt]"))) { bqTip(x, 1); return true; }
  if ((x = b("[data-bqtg]"))) { const k = x.dataset.bqtg; PREF[k] = PREF[k] === 0 ? 1 : 0; if (typeof savePref === "function") savePref(); bqTipOff(1); avShow(); return true; }
  if ((x = b(".avsq [data-avti]"))) { if (typeof txModal === "function") txModal(+x.dataset.avti); return true; }
  if ((x = b("[data-bqh]"))) { const [h, m] = x.dataset.bqh.split("|"); if (h === "all") { BQS.hm = {}; for (let i = 1; i <= BQ_HOP; i++) BQS.hm[i] = +m; } else BQS.hm = { ...BQS.hm, [h]: +m }; bqSave(); avShow(); return true; }
  if (b("[data-bqsb]")) { if (bqSm()) BQS.sbm = BQS.sbm ? 0 : 1; else if (window.lp && lp.is()) BQS.sbl = BQS.sbl ? 0 : 1; else if (bqSbF()) BQS.sbf = BQS.sbf ? 0 : 1; else { PREF.bqSb = bqSbOn() ? 0 : 1; if (typeof savePref === "function") savePref(); } avShow(); return true; }
  if ((x = b("[data-bqrl]"))) { BQS.sec = x.dataset.bqrl; if (bqSm()) BQS.sbm = 1; else if (window.lp && lp.is()) BQS.sbl = 1; else if (bqSbF()) BQS.sbf = 1; else { PREF.bqSb = 1; if (typeof savePref === "function") savePref(); } avShow(); return true; }
  if ((x = b("[data-bqsec]"))) { const k = x.dataset.bqsec; BQS.sec = (BQS.sec == null ? "trace" : BQS.sec) === k ? "" : k; bqSideUp(); return true; }
  if ((x = b("[data-bqho]"))) { const h = +x.dataset.bqho; BQS.hop = BQS.hop === h ? 0 : h; bqSideUp(); return true; }
  if ((x = b("[data-bqwhy]"))) { bqWhy(+x.dataset.bqwhy); return true; }
  if (b(".bqsd .info")) return true;
  if (b("[data-bqau]")) { BQS.hm = {}; BQS.hop = 0; bqSave(); avShow(); return true; }
  if ((x = b("[data-bqsl]"))) { const P = window.avPick, k = x.dataset.bqsl, A = AKC.acts || []; if (!P || x.disabled) return true; BQS.pk = ""; if (k === "all") P.put(new Set((avTab() === "pick" && typeof avFilt === "function" ? avFilt() : A).map((a) => a.n))); else if (k === "none") P.put(new Set()); else { const L = k === "v" ? P.vic() : k === "ve" ? P.vicEv() : A.filter((a) => String(a.cp ? a.cp.no : 0) === k.slice(2)); if (L.length) P.flip(L); } return true; }
  if ((x = b("[data-bqsv]"))) { AKV.sqv = x.dataset.bqsv; AKV.sqp = 0; if (avZS()) avZS().z = 0; avShow(); return true; }
  if ((x = b("[data-bqsa]"))) return bqSqaSet(+x.dataset.bqsa);
  if ((x = b("[data-bqsd]"))) { AKV.sqd = x.dataset.bqsd; AKV.sqp = 0; avShow(); return true; }
  if ((x = b("[data-bqpv]"))) { AKV.pkv = x.dataset.bqpv; avShow(); return true; }
  if ((x = b("[data-bqpo]"))) { if (window.avPick) window.avPick.open(+x.dataset.bqpo); return true; }
  if (b("[data-bqmo]")) { if (window.monFlip) monFlip(); return true; }
  if ((x = b("[data-bqvw]"))) { BQS.vw = x.dataset.bqvw; BQS.z = 0; bqSave(); avShow(); return true; }
  if ((x = b("[data-bqso]"))) { BQS.so = x.dataset.bqso; avShow(); return true; }
  if ((x = b("[data-bqgn]"))) { BQS.gn = +x.dataset.bqgn; BQS.dn = {}; avShow(); return true; }
  if ((x = b("[data-bqma]"))) { bqAll({ all: 1, none: -1 }[x.dataset.bqma] || 0); return true; }
  if (b("[data-bqfs],[data-czfs]")) { bqFs(); return true; }
  if (b("[data-bqlg]")) { BQS.lg = !BQS.lg; avShow(); return true; }
  if ((x = b("[data-cz]")) && $(".bqfl")) { if (typeof czSet === "function") czSet($(".bqfl"), bqX(), x.dataset.cz); return true; }
  if (b("[data-cpr]") && $(".bqfl")) { bqPrint(); return true; }
  if ((x = b("[data-bqev]"))) { bqEvModal(+x.dataset.bqev); return true; }
  if ((x = b("[data-bqf]"))) { const [k, v] = x.dataset.bqf.split("|"); xtSet("avbq", k, v, k === "d"); if (avBqMount._x && avBqMount._x.upd) avBqMount._x.upd(); return true; }
  if (b("[data-bqpx]")) { bqPick(""); return true; }
  if ((x = b("[data-bqls]"))) { const k = x.dataset.bqls; if (k === "n") { if ($("#avR.bqfs")) bqFs(); const t = $("#bqLw"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); } else if (k[0] === "d") bqDestModal(k.slice(2)); else bqSendModal(k.slice(2)); return true; }
  if ((x = b("[data-bqhh]"))) { bqPick("h:" + x.dataset.bqhh); return true; }
  if ((x = b("[data-bqn]"))) { bqPick("n:" + x.dataset.bqn); return true; }
  if ((x = b("[data-bqd]"))) { if (b(".bqll") || /\|(more|less)$/.test(x.dataset.bqd)) bqDestModal(x.dataset.bqd, !!b(".bqll")); else bqPick("d:" + x.dataset.bqd); return true; }   // ป้ายบนเส้น = รายการของเส้น / กล่อง = เลือก
  if ((x = b("[data-bqm]"))) { const [k, c, n] = x.dataset.bqm.split("|"); bqX().dn[k] = c === "all" ? 1e9 : c === "less" ? bqMD() : (n === "0" ? 0 : +n || bqMD()) + 10; avShow(); return true; }
  if ((x = b("[data-bqs]"))) { if (b(".bqll")) bqSendModal(x.dataset.bqs, 1); else bqPick("s:" + x.dataset.bqs); return true; }
  if (b("[data-bqx]")) { bqXls(); return true; }
  if (b(".bqfl") && !b("button")) { if (BQS.pk) bqPick(""); return true; }   // กดที่ว่างในผัง = ยกเลิกการเลือก (ลากเลื่อนผังไม่นับ)
  if (b("[data-bqpng]")) { const sv = $(".bqfl svg"); if (sv && typeof svgPng === "function") svgPng(bqPngSvg(sv), fName(["ไล่กรรมแบบถังเงิน", bqCur().t, avName()], "png")); return true; }
  return false;
}
/* แท็บ ตามเวลา : เส้นเงินเรียงตามเวลา แยกคอลัมน์ตามทอด (ผู้ใช้สั่ง 13 ธ.ค. 69 "รวมกลุ่มคนบริจาคไว้ซ้ายสุด แล้วแสดงชื่อแต่ละคนบนเส้นแทน ตามด้วยบัญชีแถวแรก และบัญชีแถว 2 แถว 3 แสดงชื่อ แยกสีให้ชัดเจน … สีชื่อ บช. เลข บช. ตามกล่อง")
   1 แถว = 1 รายการจริง ; ผู้บริจาค (เลนซ้ายสุด) → ทอด 1 บัญชีที่วิเคราะห์ → ทอด 2 → ทอด 3 … ; รายการชุดเดียวกับผังเส้นเงิน (bqRT ตามวิธีนับที่ตั้งในแถบซ้ายของผัง) + กรรมฟอกเงินของบัญชีที่วิเคราะห์ในห้วงที่เลือกที่ไม่อยู่ในถัง */
function bqSeqRows(D, T, m) {
  const R0 = T.nodes[0], P = avPot(), out = [], on = (k) => m === "a" || m === k; if (on("d")) D.acts.forEach((a) => out.push({ i: a.i, h: 0, a, amt: a.amt }));
  T.nodes.forEach((R) => { if (on(String(R.hop))) R.take.forEach((tk) => out.push({ i: tk.i, h: R.hop, R, tk, amt: DB.tx[tk.i][3] })); });
  if (on("1") && P) { const S = new Set(R0.take.map((q) => q.i)); P.LO.forEach((i) => { if (!S.has(i)) out.push({ i, h: 1, R: R0, tk: { i, ci: DB.tx[i][4], end: DB.tx[i][2] === 3 ? "cash" : "nost" }, amt: DB.tx[i][3] }); }); }
  return out.sort((a, b) => bqKey(a.i) - bqKey(b.i) || a.h - b.h || a.i - b.i);
}
const bqSeqTo = (r) => (r.tk.to != null ? { nm: DB.accounts[r.tk.to].name || "", ac: bqAccL(r.tk.to), col: accCol(r.tk.to) } : r.tk.end === "cash" ? { nm: "ถอนเงินสด", ac: "", col: "#78909C" } : { nm: bqCpN(r.tk.ci), ac: bqCpA(r.tk.ci), col: bqCpC(r.tk.ci) });
const bqHpR = (r, V) => { if (!HPJ || !hpOn() || !r.h) return ""; const a = hpTx(r.i); return a ? a.st : r.tk.to != null && V.has(r.tk.to) ? "via" : ""; };   // แถวของแท็บ ตามเวลา : ok / may / via
const bqHm = (i) => tlIso(DB.tx[i][1], i).slice(11, 16);
/* เส้นประโยงก้อนเงิน + เกจเงินคงเหลือในก้อน (ผู้ใช้สั่ง 14 ธ.ค. 69 "กรณีแถวถัดไปที่เชื่อมจากทอดที่ 2 ให้มีเส้นประ โยงให้เห็นว่าเงินมาจากก้อนไหนด้วย และมีเกจเล็ก ๆ อย่าให้กินพื้นที่มาก … กดเปิด-ปิดได้ เอาเมาส์ชี้ค้างไว้จะเห็นยอดเงินคงเหลือจากก้อนนั้น ๆ")
   ก้อน = 1 รายการที่เข้าบัญชีของทอดนั้น (bqLots ; เข้าก่อนใช้ก่อน) ; 1 ก้อน = 1 เลนทางขวาของกล่องบัญชี ตั้งแต่แถวที่เงินเข้าถึงรายการสุดท้ายที่ใช้ก้อนนั้น เกจอยู่บนเลนทุกรายการที่ใช้
   ทอด 1 = เกจของเงินในบัญชีที่วิเคราะห์ทั้งหมด (ทุกก้อนรวมกัน) เพราะเส้นประแนวตั้งของบัญชีนั้นคือถังเดียวอยู่แล้ว ; เปิด-ปิดที่แถบซ้าย › การแสดงผล (PREF.bqLk / PREF.bqGg)
   ALL = รายการทุกหน้า , a / n = แถวแรก / จำนวนแถวของหน้านี้ , one = จอแคบ ใช้เลนชุดเดียวทุกทอด */
const bqLkOn = () => !(typeof PREF === "object" && PREF && PREF.bqLk === 0), bqGgOn = () => !(typeof PREF === "object" && PREF && PREF.bqGg === 0);
function bqSeqLk(ALL, a, n, T, o, one, only) {                                 // only = เฉพาะก้อนเหล่านี้ (เส้นทางของเงินก้อนที่กด ; lotpath.js)
  const G = new Map(), HZ = {}, pos = new Map(ALL.map((r, k) => [r.h + ":" + r.i, k])), inP = (k) => k != null && k >= a && k < a + n, put = (k, v) => { k -= a; if (!G.has(k)) G.set(k, []); G.get(k).push(v); }, hz = (h) => HZ[one ? 0 : h] || (HZ[one ? 0 : h] = { iv: [], oth: 0, n: 0 });
  if (!bqLkOn() && !bqGgOn()) return { G, HZ };
  for (const R of T.nodes) { const Z = bqLots(R, o), pk = R.tr.reduce((t, x) => Math.max(t, x.rem), 1), tank = (tk, oth) => ({ R, t: 1, oth, i: tk.i, lv: Math.max(0, tk.after) / pk, end: tk.after <= 0.005 });
    if (R.hop === 1) { if (bqGgOn()) R.take.forEach((tk) => { const k = pos.get("1:" + tk.i); if (inP(k)) { if (one) hz(0).oth = 1; put(k, tank(tk, 0)); } }); continue; }
    const H = hz(R.hop);
    if (bqGgOn() && !only) R.take.forEach((tk) => { const k = pos.get(R.hop + ":" + tk.i); if (inP(k) && Z.Q.get(tk.i).u.some((d) => d.z.k !== "a")) { H.oth = 1; put(k, tank(tk, 1)); } });   // ทอดที่ 2 ขึ้นไปที่นับคงเหลือเดิม / ปะปนด้วย : รายการที่ใช้เงินส่วนนั้น = เกจเงินรวมในบัญชี (ไม่มีเส้นประ)
    Z.L.forEach((z) => {
      if (z.k !== "a" || (only && !only.has(R.id + "." + z.n))) return;
      const ki = pos.get((R.hop - 1) + ":" + z.si), K = z.dr.map((d) => pos.get(R.hop + ":" + d.i)).filter((k) => k != null), A = ki == null ? K : [ki, ...K]; if (!A.some(inP)) return;
      const v = { R, z, lo: Math.max(-1, Math.min(...A) - a), hi: Math.min(n, Math.max(...A) - a), ln: 0 }; H.iv.push(v);
      if (inP(ki)) put(ki, { R, z, v, i: -1, lv: (z.amt - z.pre) / z.amt, end: z.amt - z.pre <= 0.005 });
      z.dr.forEach((d, j) => { const k = pos.get(R.hop + ":" + d.i); if (inP(k)) put(k, { R, z, v, i: d.i, lv: d.left / z.amt, end: !d.left, rest: j === z.dr.length - 1 && d.left ? d.left : 0 }); }); }); }
  Object.values(HZ).forEach((H) => { const E = []; H.iv.sort((p, q) => p.lo - q.lo || p.hi - q.hi).forEach((v) => { let l = E.findIndex((e) => e < v.lo); if (l < 0) l = E.length; E[l] = v.hi; v.ln = l; }); H.n = E.length; });
  return { G, HZ };
}
const bqLtK = (g) => `${g.R.id}|${g.t ? "t" : g.z.n}|${g.i}`;
function bqBead(x, m, g, c, k) {                                         // เกจ 1 อัน (หรือจุดเชื่อม เมื่อปิดเกจ) ; พื้นที่ชี้ใหญ่กว่ารูป
  const W = 8, H = 22, lv = Math.max(0, Math.min(1, g.lv)), y = m - H / 2, h = Math.max(1.5, (H - 4) * lv);
  return `<g class="bqlt" data-bqlt="${bqLtK(g)}" data-lk="${k}"><rect x="${x - 6}" y="${m - 17}" width="12" height="34" fill="#fff" fill-opacity="0"/>` + (bqGgOn() ? `<rect x="${x - W / 2}" y="${y}" width="${W}" height="${H}" rx="2.5" fill="#fff" stroke="${g.end ? "#C62828" : c}" stroke-width="1.5"/>` + (g.end ? `<path d="M${x - 2},${m - 2} l4,4 m0,-4 l-4,4" stroke="#C62828" stroke-width="1.4"/>` : `<rect x="${x - W / 2 + 2}" y="${(y + H - 2 - h).toFixed(1)}" width="${W - 4}" height="${h.toFixed(1)}" rx="1" fill="${c}"/>`) : `<circle cx="${x}" cy="${m}" r="3" fill="${c}"/>`) + `</g>`;
}
function bqNote(L) {                                                     // ข้อความสั้นใต้เส้น : ก้อนหมดที่รายการนี้ / ก้อนที่ไม่มีรายการออกต่อ เหลือเท่าใด
  if (!bqGgOn() || !L) return null; const D = L.filter((g) => g.i >= 0), t = D.find((g) => g.t && (g.end || !g.oth)), E = D.filter((g) => g.end && !g.t).length, r = D.reduce((s, g) => s + (g.rest || 0), 0);
  return t ? (t.end ? ["เงินในถังหมด", "#C62828"] : null) : E ? [E > 1 ? `หมด ${E} ก้อน` : "หมดก้อน", "#C62828"] : r ? ["เหลือ " + bqMx(r), "#1565C0"] : null;
}
function bqLines(H, X, ys, top, bot, rx, cOf) {                          // เส้นประของทุกก้อนในเลนชุดหนึ่ง ; X(ln) = ตำแหน่งเลน , ys[k] = กึ่งกลางแถว k , rx(v) = ขอบขวากล่องบัญชีที่รับเงินก้อนนั้น
  if (!bqLkOn()) return ""; return H.iv.filter((v) => v.hi > v.lo || v.up).map((v) => { const x = X(v.ln), y0 = v.lo < 0 ? top : ys[v.lo], y1 = v.hi >= ys.length ? bot : ys[v.hi], c = cOf(v.R), a = v.yi != null ? `M${rx(v)},${v.yi} H${x} ` : "";
    return `<g class="bqlk" data-lk="${v.R.id}.${v.z.n}"><path d="${a}M${x},${y0} V${y1}" fill="none" stroke="${c}" stroke-width="1.7" stroke-dasharray="4 3"/>${v.lo < 0 ? `<path d="M${x},${top - 5} l-4,6 h8 z" fill="${c}"/>` : ""}${v.hi >= ys.length ? `<path d="M${x},${bot + 5} l-4,-6 h8 z" fill="${c}"/>` : ""}</g>`; }).join("");
}
/* เลขหัวข้อย่อยในกล่อง (ผู้ใช้สั่ง 14 ธ.ค. 69 "ให้แสดงเป็นลำดับตัวเลขหัวข้อย่อยในแต่ละกล่อง สามารถกดเปิดปิดได้") : 40 = เงินก้อน ฟ.40 · 40.1 = รายการโอนออกรายการแรกที่ใช้เงินก้อนนั้น · 40.1.1 = ทอดถัดไปของ 40.1
   นับจากก้อนเงินชุดเดียวกับเส้นประ (bqLots ; ก้อนที่เข้าก่อนใช้ก่อน) ทุกหน้า ทุกตัวกรอง เลขเดิม ; รายการที่ใช้หลายก้อน = เลขของก้อนแรก + เลขของก้อนถัดไป ; ด = คงเหลือเดิม อ = เงินเข้าอื่น (เฉพาะทอดที่เลือกวิธีนับแบบ 1 / 2)
   คีย์ "ทอด:รายการ" → { n เลข , x [เลขของก้อนอื่นที่ใช้ด้วย] , hd มีหัวข้อย่อยต่อ } ; เปิด-ปิดที่แถบซ้าย › การแสดงผล (PREF.bqNo) */
const bqNoOn = () => !(typeof PREF === "object" && PREF && PREF.bqNo === 0);
function bqSeqNos(T, o, tag) {
  const N = new Map(), P = avPot(), hop1 = (i, k) => { const t = tag(i); return { n: t ? t.replace(/^\D+/, "") : k, x: [] }; }; let k1 = 0;
  T.nodes.forEach((R) => {
    if (R.hop === 1) return R.take.forEach((tk) => N.set("1:" + tk.i, hop1(tk.i, tag(tk.i) ? "" : "น" + ++k1)));
    const Z = bqLots(R, o), C = new Map(), up = (z) => N.get(R.hop - 1 + ":" + z.si), base = (z) => (z.k === "a" ? (up(z) || {}).n || "" : z.k === "b" ? "ด" : "อ");
    Z.L.forEach((z) => { if (z.k === "a" && z.dr.length && up(z)) up(z).hd = 1; });
    R.take.forEach((tk) => { const q = Z.Q.get(tk.i), L = new Map(); (q ? q.u : []).forEach((d) => { const s = base(d.z); if (!s || L.has(s)) return; const c = (C.get(s) || 0) + 1; C.set(s, c); L.set(s, s + "." + c); }); const A = [...L.values()]; N.set(R.hop + ":" + tk.i, { n: A[0] || "", x: A.slice(1) }); }); });
  if (P) P.LO.forEach((i) => { if (!N.has("1:" + i)) N.set("1:" + i, hop1(i, "")); });
  return N;
}
const bqNoL = (q) => [q.n, !q.x.length ? "" : q.x.length === 1 ? "+" + q.x[0] : `+${q.x.length} ก้อน`], bqNoW = (q) => (q && q.n ? Math.ceil(Math.max(bqTw(q.n, 10.5, 1), bqTw(bqNoL(q)[1], 9, 1))) + 12 : 0);
function bqNoC(x, y, h, w, q, col) {                                    // ช่องเลขซ้ายของกล่อง : พื้นเข้ม = หัวข้อที่มีหัวข้อย่อยต่อ (เงินก้อนที่เข้าบัญชีแล้วมีรายการโอนออกต่อ) / พื้นอ่อน = หัวข้อย่อย
  const [a, z] = bqNoL(q), ink = avInk(col), R = 7, hd = q.hd, c = hd ? "#fff" : ink;
  return `<g class="bqno"${q.x.length ? ` data-nox="${esc([q.n, ...q.x].join(" + "))}"` : ""}><path d="M${x + R},${y} H${x + w} V${y + h} H${x + R} a${R},${R} 0 0 1 -${R},-${R} V${y + R} a${R},${R} 0 0 1 ${R},-${R} z" fill="${hd ? ink : pcTint(col, 0.6)}" stroke="${hd ? ink : col}" stroke-width="1.5"/>` + avTx(x + w / 2, y + (z ? h / 2 - 1.5 : h / 2 + 4), a, { a: "middle", s: 10.5, b: 1, c }) + (z ? avTx(x + w / 2, y + h / 2 + 10, z, { a: "middle", s: 9, b: 1, c }) : "") + "</g>";
}
const BQ_X = "#7B8FA3";   // เงินเข้าอื่น / คงเหลือเดิม ในผังเฉพาะเส้นทาง
/* วัน เวลา ที่เปิด / ปิดบัญชีที่วิเคราะห์ ตามแถวที่ธนาคารพิมพ์ใน statement (ผู้ใช้สั่ง 22 ธ.ค. 69) : แถบในผังตรงตำแหน่งเวลาจริง + บรรทัดสรุปเหนือผัง */
const bqOcD = (v) => `${dtD(v[0].slice(0, 10))} ${v[0].slice(11, 19)} น.`;
function bqOcAt(ai, all, a, n) {                                          // แถบที่ต้องแทรกในหน้านี้ : Map(ลำดับแถวในหน้า -> [แถบ]) ; ลำดับ n = ท้ายหน้า
  const oc = (DB.accounts[ai] || {}).oc, M = new Map(); if (!oc || !all.length) return M; const rev = all.length > 1 && bqKey(all[0].i) > bqKey(all[all.length - 1].i), t0 = Date.parse(DB.t0.slice(0, 10) + "T00:00:00Z") / 1000;
  [["o", "เปิดบัญชี"], ["c", "ปิดบัญชี"]].forEach(([k, t]) => { const v = oc[k]; if (!v) return; const q = Date.parse(v[0].replace(" ", "T") + "Z") / 1000 - t0; let j = all.findIndex((r) => (rev ? (k === "c" ? bqKey(r.i) <= q : bqKey(r.i) < q) : bqKey(r.i) > q)); if (j < 0) j = all.length;
    if (j >= a && (j < a + n || (j === all.length && a + n === all.length))) { const L = M.get(j - a) || []; rev ? L.unshift({ k, t, v }) : L.push({ k, t, v }); M.set(j - a, L); } }); return M;
}
function bqOcB(z, y, W, x, nar) {                                        // 1 แถบ สูง 26
  const c = z.k === "o" ? "#1B7F4B" : "#B3261E", t = `${z.t} ${bqOcD(z.v)}`, w = bqTw(t, 12.5, 1) + 40; return `<g class="bqoc"><title>${esc(`${t} · ${z.v[1]} · ตามแถว ${z.t} ใน statement`)}</title><rect x="${x}" y="${y}" width="${W - x - 2}" height="26" rx="7" fill="${pcTint(c, 0.88)}" stroke="${c}" stroke-width="1.4"/><circle cx="${x + 15}" cy="${y + 13}" r="6.5" fill="${c}"/><path d="${z.k === "o" ? `M${x + 11.5},${y + 13} h7 M${x + 15},${y + 9.5} v7` : `M${x + 12.4},${y + 10.4} l5.2,5.2 m0,-5.2 l-5.2,5.2`}" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>${avTx(x + 28, y + 17.5, avCut(t, W - x - 36, 12.5, 1), { s: 12.5, b: 1, c })}${!nar && z.v[1] ? avTx(x + w, y + 17.5, avCut(z.v[1], W - x - w - 10, 11.5), { s: 11.5, c: "#37474F" }) : ""}</g>`;
}
function bqOcH(ai) {                                                     // บรรทัดสรุปเหนือผัง
  const oc = (DB.accounts[ai] || {}).oc; if (!oc) return ""; const f = (k, t) => (oc[k] ? `<span class="nw"><b>${t}</b> ${esc(bqOcD(oc[k]))}</span>${oc[k][1] ? ` <small class="muted">${esc(oc[k][1])}</small>` : ""}` : "");
  return `<div class="bqocl">${IC("bank", 15)}<span class="nw">${esc(bqAccL(ai))}</span>${[f("o", "เปิดบัญชี"), f("c", "ปิดบัญชี")].filter(Boolean).join('<i aria-hidden="true">·</i>')}</div>`;
}
function bqSeqSvg(rows, T, D, tag, AW, LK, NO, LP, OC, SB) {                              // AW = ความกว้างที่มี : แคบลง = ย่อช่องไฟ / กล่องก่อน (ไม่ย่อตัวอักษร)
  const NW = {}; if (NO) NO.forEach((q, k) => { const h = +k.split(":")[0], w = bqNoW(q); if (LP && h > LP.H) return; if (h > 1) NW[h] = Math.max(NW[h] || 0, w); NW[h + 1] = Math.max(NW[h + 1] || 0, w); });   // ช่องเลขกว้างเท่ากันทั้งคอลัมน์
  const H = LP ? LP.H : Math.max(...T.nodes.map((n) => n.hop)), LW = 12, LZ = (h) => { const z = LK && LK.HZ[h]; return z && (z.n || z.oth) ? (z.n + z.oth) * LW + 5 : 0; }, ZS = (h) => { let t = 0; for (let j = 2; j < h; j++) t += LZ(j); return t; }, w0 = (q) => (520 - 70 * q) + H * (188 - 30 * q) + (H - 1) * (108 - 22 * q) + 12 + ZS(H + 1) + Object.values(NW).reduce((t, v) => t + v, 0), q = !AW ? 0 : Math.max(0, Math.min(1, (w0(0) - AW) / Math.max(1, w0(0) - w0(1)))), G = 56, CH = Math.round(188 - 30 * q), X1 = Math.round(372 - 44 * q), C0 = Math.round(520 - 70 * q), GP = Math.round(108 - 22 * q), RH = SB && SB.bl ? 46 : 38, R0 = T.nodes[0], c1 = accCol(R0.ai), yl = "#E0B62F", K = H + 1, NS = (h) => { let t = 0; for (let j = 2; j < h; j++) t += NW[j] || 0; return t; }, CW = (h) => CH + (NW[h] || 0), cx = (h) => C0 + (h - 2) * (CH + GP) + ZS(h) + NS(h), W = cx(K) + CW(K) + 12, lx = (h, ln) => cx(h) + CW(h) + 9 + (ln + LK.HZ[h].oth) * LW;
  const lb = (x, y, t, o) => avTx(x, y, t, o).replace("<text ", '<text stroke="#fff" stroke-width="3.5" stroke-opacity=".9" paint-order="stroke" '), sum = (h) => bqHopSum(T, D, h);
  const chip = (x, y, nm, ac, col, w, no, nw, u, hb) => { const ink = avInk(col), x0 = x, w0_ = w, N_ = no && no.n && nw, us = u && window.useMk ? useMk(x + w - (hb ? 21 : 13), y + 16, 9.5, u) : ""; if (us) w -= (hb ? 27 : 19) + useRoW(u, 9.5) + (u.ro ? 4 : 0); if (N_) { x += nw - 6; w -= nw - 6; } return `<rect x="${x0}" y="${y}" width="${w0_}" height="32" rx="7" fill="${pcTint(col, 0.82)}" stroke="${col}" stroke-width="1.5"/>${N_ ? bqNoC(x0, y, 32, nw, no, col) : `<rect x="${x}" y="${y}" width="6" height="32" rx="3" fill="${col}"/>`}` + avTx(x + 13, y + (ac ? 13.5 : 20.5), avCut(nm, w - 18, 11.5, 1), { s: 11.5, b: 1, c: ink }) + (ac ? avTx(x + 13, y + 26.5, avCut(ac, w - 18, 10.5), { s: 10.5, c: ink }) : "") + us; };
  const head = (x, w, t, sub, col) => `<rect x="${x}" y="4" width="${w}" height="44" rx="9" fill="${pcTint(col, 0.8)}" stroke="${col}" stroke-width="1.8"/><rect x="${x}" y="4" width="${w}" height="5" rx="2.5" fill="${col}"/>` + avTx(x + w / 2, 24, avCut(t, w - 12, 12.5, 1), { a: "middle", s: 12.5, b: 1, c: avInk(col) }) + avTx(x + w / 2, 40, avCut(sub, w - 12, 10.5), { a: "middle", s: 10.5, c: avInk(col) });
  const nD = typeof perIdx === "function" ? new Set(D.acts.map((a) => perIdx().of[a.ci])).size : bqSenders(D).length, HPV = HPJ ? hpKids(T) : new Set(); let y = 60 + (LP ? LP.pad || 0 : 0), s = "", hd = "", bg = "", day = "", db = ""; const ys = [];
  hd += head(G, CH, LP ? LP.hd[0][0] : `ผู้บริจาค ${fmt0(nD)} ราย`, LP ? LP.hd[0][1] : `${fmt0(D.acts.length)} กรรม · ${bqMx(R0.tin)}`, yl) + head(X1 - 78, Math.min(188, C0 + 62 - X1), DB.accounts[R0.ai].name || "", bqAccL(R0.ai), c1);
  for (let h = 2; h <= K; h++) { if (LP) { hd += head(cx(h), CW(h), LP.hd[h][0], LP.hd[h][1], "#8FA3B8"); continue; } const q = sum(h); hd += head(cx(h), CW(h), `ทอดที่ ${h} · ${fmt0(q.acc.size)} บัญชี`, `${fmt0(q.inN)} ครั้ง · ${bqMx(q.in)}`, "#8FA3B8"); }
  if (LP && LP.nt) LP.nt.forEach((z) => { const m = y + RH / 2; s += chip(G, m - 16, z.t, "", BQ_X, CH) .replace("<rect", `<title>${esc(z.t)}</title><rect`) + `<path d="M${G + CH},${m} H${X1 - 12}" stroke="${BQ_X}" stroke-width="2.4"/>` + avArr(X1 - 4, m, BQ_X) + lb(G + CH + 9, m - 5, bqMx(z.v), { s: 11.5, b: 1, c: avInk(BQ_X) }); y += RH; });   // ที่มาที่ไม่มีแถวรายการ : คงเหลือเดิม ฯลฯ
  const ocB = (k) => { if (OC && OC.has(k)) { OC.get(k).forEach((z) => { s += bqOcB(z, y + 2, W, 4); y += 32; }); day = ""; } };
  const sbW = Math.min(W - 6, 760), sbB = (z) => { if (z) { s += `<g transform="translate(0,2)">${z.s}</g>`; y += z.h + 2; } };   // แถบยอดคงเหลือ (seqbal.js)
  for (let k = 0; k < rows.length; k++) { ocB(k); if (SB && !SB.rev && sqb.at(SB, k, rows.length)) sbB(sqb.preS(SB, 4, y, sbW)); const r = rows[k], d = tlIso(DB.tx[r.i][1], r.i).slice(0, 10), gl = LK ? LK.G.get(k) : null;
    if (d !== day) { day = d; db += `<rect x="0" y="${y}" width="${W}" height="22" fill="#EDF2F7" data-dy="${y}" data-dt="${esc(dtD(d))}"/>` + avTx(8, y + 15.5, dtD(d), { s: 12, b: 1, c: "#00264D" }); y += 24; }   // แถววันที่ = วันที่อย่างเดียว (หัวคอลัมน์ตรึงอยู่ด้านบนแล้ว ; ผู้ใช้สั่ง 13 ธ.ค. 69)
    if (SB && !SB.rev) sbB(sqb.barS(SB, r, 4, y, sbW));
    const sk0 = LP && LP.skip && LP.skip.get(r.h + ":" + r.i); if (sk0) { s += bqSkB(sk0, r.h === 1 ? X1 + 14 : cx(r.h), y + 1, W, 11); y += 24; }
    const m = y + 19, sb = SB ? sqb.txt(SB, r) : null, tg = tag(r.i), amt = bqMx(r.amt), nt = r.h ? bqNote(gl) : null; ys.push(m); let g = avTx(8, m + 4, bqHm(r.i), { s: 11, c: "#546E7A" });
    if (r.h === 0) { const N = r.a.N, c0 = r.mx ? r.mc : r.ext ? BQ_X : yl, us = r.ext && !r.mx && r.amt - r.v > 0.009 ? lb(G + CH + 9, m + 13, `ใช้ ${bqMx(r.v)}`, { s: 9.5, b: 1, c: "#1565C0" }) : ""; g += chip(G, m - 16, N[0], N[1], c0, CH) + `<path d="M${G + CH},${m} H${X1 - 12}" stroke="${c0}" stroke-width="2.4"/>` + avArr(X1 - 4, m, c0) + lpA(lb(G + CH + 9, m - 5, `${tg ? tg + " · " : ""}${amt}`, { s: 11.5, b: 1, c: avInk(c0) })) + us + (sb ? lb(G + CH + 9, m + 13, sb.s, { s: 10, b: 1, c: sb.c }) : ""); }
    else { const t = bqSeqTo(r), hz = bqHpR(r, HPV), sc = accCol(r.R.ai), sk = pcDeep(sc), xd = cx(r.h + 1), nq = NO && NO.get(r.h + ":" + r.i), xs = r.h === 1 ? X1 : cx(r.h) + CW(r.h), xt = xs + (r.h > 1 ? LZ(r.h) : 0) + 9; if (r.h > 1) g += chip(cx(r.h), m - 16, DB.accounts[r.R.ai].name || "", bqAccL(r.R.ai), sc, CW(r.h), nq && { n: nq.n, x: nq.x }, NW[r.h]);
      g += `${r.h === 1 && !gl ? `<circle cx="${X1}" cy="${m}" r="4.5" fill="${sk}"/>` : ""}${hz ? hpPath(`M${xs},${m} H${xd - 12}`, hz, sk, 3) + hpArr(xd - 1, m, hz, sk) : `<path d="M${xs},${m} H${xd - 10}" stroke="${sk}" stroke-width="2.2"/>` + avArr(xd - 2, m, sk)}` + lpA(lb(xt, m - 5, `${tg ? tg + " · " : ""}${amt}`, { s: 11.5, b: 1, c: avInk(sc) })) + (nt ? lb(xt, m + 13, nt[0], { s: 9.5, b: 1, c: nt[1] }) : "") + (sb ? lb(xt, m + (nt ? 24.5 : 13), sb.s, { s: 10, b: 1, c: sb.c }) : "") + chip(xd, m - 16, t.nm, t.ac, t.col, CW(r.h + 1), nq, NW[r.h + 1], window.useTx ? useTx(r.i) : null, bqHb(r.i, hz)) + (bqHb(r.i, hz) ? hpBadge(xd + CW(r.h + 1) - 2, m + 13, hz, hpTx(r.i).t) : ""); }
    if (gl) gl.forEach((q) => { const h = q.R.hop, c = q.oth ? BQ_C.bal : pcDeep(accCol(q.R.ai)); if (q.v && q.i < 0) q.v.yi = m; g += bqBead(q.oth ? cx(h) + CW(h) + 9 : q.t ? X1 : lx(h, q.v.ln), m, q, c, q.t ? "" : `${q.R.id}.${q.z.n}`); });
    s += `<g data-avti="${r.i}" data-hh="${r.h}" data-hpn="1" style="cursor:pointer"><rect x="0" y="${y}" width="${W}" height="${RH}" fill="#fff" fill-opacity="0"/>${g}</g>`; y += RH; if (SB && SB.rev) sbB(sqb.barS(SB, r, 4, y, sbW)); }
  if (SB && SB.rev && sqb.at(SB, rows.length, rows.length)) sbB(sqb.preS(SB, 4, y, sbW));
  ocB(rows.length);
  let ln = ""; if (LK) for (let h = 2; h < K; h++) if (LK.HZ[h]) ln += bqLines(LK.HZ[h], (l) => lx(h, l), ys, 59, y - 4, () => cx(h) + CW(h), (R) => pcDeep(accCol(R.ai)));
  for (let h = 2; h <= K; h++) bg += `<rect x="${cx(h) - 8}" y="52" width="${CW(h) + 16 + LZ(h)}" height="${y - 52}" fill="#8FA3B8" fill-opacity=".07"/>`;
  bg += `<rect x="${G - 8}" y="52" width="${CH + 16}" height="${y - 52}" fill="${yl}" fill-opacity=".08"/><rect x="${X1 - 10}" y="52" width="20" height="${y - 52}" fill="${c1}" fill-opacity=".13"/><path d="M${X1},52 V${y}" stroke="${c1}" stroke-width="2" stroke-dasharray="3 5"/>`;
  return `<svg width="${W}" height="${y + 6}" viewBox="0 0 ${W} ${y + 6}" font-family="${AV_FONT}">${pcSvgS(bg + db + ln + s + `<g class="bqhd">${bqDyBar(W, 53)}<rect x="0" y="0" width="${W}" height="53" fill="#fff"/><path d="M0,53 H${W}" stroke="#D5DEE8"/>${hd}</g>`)}</svg>`;
}
/* แถววันที่ที่กำลังดูอยู่ ตรึงใต้หัวคอลัมน์ ; เลื่อนถึงวันใหม่ = วันใหม่ดันวันเดิมขึ้นไป (ผู้ใช้สั่ง 13 ธ.ค. 69 "ตรึงแถววันที่ … เมื่อข้ามวันนั้นก็ตรึงอีกวัน") ; display="none" ในตัว svg = ไม่ติดในภาพ PNG / พิมพ์ */
const bqDyBar = (W, h) => `<g class="bqdy" display="none" data-h="${h}"><rect x="0" y="${h}" width="${W}" height="22" fill="#DFE9F5"/><path d="M0,${h + 22} H${W}" stroke="#A9BDD3"/>${avTx(8, h + 15.5, "", { s: 12.5, b: 1, c: "#00264D" })}</g>`;
/* หัวคอลัมน์ของแท็บ ตามเวลา ตรึงไว้ด้านบนเมื่อเลื่อนลง (ผู้ใช้สั่ง 13 ธ.ค. 69) : เลื่อนกลุ่ม .bqhd ด้วยตัวแปร --hdy ที่กรอบ (ไม่อยู่ในตัว svg จึงไม่ติดในภาพ PNG / พิมพ์) */
function bqHdSync() {
  const sv = document.querySelector("#avR .avsq svg"), h = sv && sv.querySelector(".bqhd") && sv.closest(".avsq"); if (!h) return; const r = sv.getBoundingClientRect(), H = +sv.getAttribute("viewBox").split(" ")[3], k = r.height / H || 1, tb = document.querySelector("header.top, .topbar, header"), t0 = tb && getComputedStyle(tb).position !== "static" && !bqFS() ? tb.getBoundingClientRect().bottom : 0;
  const sc = getComputedStyle(h).overflowY !== "visible", top = Math.max(t0, sc ? h.getBoundingClientRect().top : 0), v = Math.max(0, Math.min(H - 100, (top - r.top) / k)); h.style.setProperty("--hdy", v.toFixed(1) + "px");
  const d = sv.querySelector(".bqdy"); if (!d) return; const hh = +d.dataset.h, L = d._L || (d._L = [...sv.querySelectorAll("[data-dy]")].map((e) => [+e.dataset.dy, e.dataset.dt])); let i = -1; while (i + 1 < L.length && L[i + 1][0] <= v + hh + 0.5) i++;
  const on = v > 0 && i >= 0; d.classList.toggle("on", on); if (!on) return; const t = d.querySelector("text"); if (d._i !== i) { d._i = i; t.textContent = L[i][1]; } t.setAttribute("x", (8 + Math.max(0, (h.getBoundingClientRect().left - r.left) / k)).toFixed(1));
  d.style.transform = `translateY(${L[i + 1] ? Math.min(0, L[i + 1][0] - (v + hh + 22)).toFixed(1) : 0}px)`;
}
document.addEventListener("scroll", bqHdSync, { capture: true, passive: true }); window.addEventListener("resize", bqHdSync);
const lpA = (t, r) => (window.lp && typeof perOn === "function" && perOn() ? `<g class="lpa"><title>กด = เส้นทางของเงินก้อนนี้</title>${r || ""}${t}</g>` : t);   // ยอดเงินในแถวของผังตามเวลา : กดได้ (lotpath.js)
function bqSeqV(rows, T, D, tag, W, LK, NO, LP, OC, SB) {                                // จอแคบ : 1 รายการ 2 บรรทัด ย่อหน้าและแถบสีตามทอด
  const R0 = T.nodes[0], HPV = HPJ ? hpKids(T) : new Set(), yl = "#E0B62F", Z0 = LK && LK.HZ[0], LW = 11, ZV = Z0 && (Z0.n || Z0.oth) ? (Z0.n + Z0.oth) * LW + 4 : 0, CW = W - ZV, lx = (l) => CW + 5 + (l + Z0.oth) * LW, ys = []; let y = 4 + (LP ? LP.pad || 0 : 0), s = "", day = "", db = "";
  if (LP && LP.nt) LP.nt.forEach((z) => { s += `<g><title>${esc(z.t)}</title><rect x="44" y="${y}" width="${CW - 46}" height="26" rx="8" fill="${pcTint(BQ_X, 0.84)}" stroke="${BQ_X}" stroke-width="1.4"/>` + avTx(56, y + 17, avCut(z.t, CW - 74 - bqTw(bqMx(z.v), 12, 1), 11.5, 1), { s: 11.5, b: 1, c: avInk(BQ_X) }) + avTx(CW - 10, y + 17, bqMx(z.v), { a: "end", s: 12, b: 1, c: "#1f2937" }) + `</g>`; y += 32; });
  const ocB = (k) => { if (OC && OC.has(k)) { OC.get(k).forEach((z) => { s += bqOcB(z, y, W, 1, 1); y += 32; }); day = ""; } };
  const sbB = (z) => { if (z) { s += z.s; y += z.h; } };
  for (let k = 0; k < rows.length; k++) { ocB(k); if (SB && !SB.rev && sqb.at(SB, k, rows.length)) sbB(sqb.preS(SB, 1, y, CW - 3)); const r = rows[k], gl = LK ? LK.G.get(k) : null, nt = r.h ? bqNote(gl) : null, d = tlIso(DB.tx[r.i][1], r.i).slice(0, 10); if (d !== day) { day = d; db += `<rect x="0" y="${y}" width="${W}" height="22" rx="5" fill="#EDF2F7" data-dy="${y}" data-dt="${esc(dtD(d))}"/>` + avTx(8, y + 15.5, dtD(d), { s: 12.5, b: 1, c: "#00264D" }); y += 27; }
    if (SB && !SB.rev) sbB(sqb.barS(SB, r, 1, y, CW - 3));
    const sk0 = LP && LP.skip && LP.skip.get(r.h + ":" + r.i); if (sk0) { s += bqSkB(sk0, 4, y, CW, 10); y += 24; }
    const don = r.h === 0, hz = bqHpR(r, HPV), t = don ? { nm: r.a.N[0], ac: r.a.N[1], col: r.mx ? r.mc : r.ext ? BQ_X : yl } : bqSeqTo(r), sb = SB ? sqb.txt(SB, r) : null, hh = sb ? 62 : 46, sc = don ? (r.mx ? r.mc : r.ext ? BQ_X : yl) : accCol(r.R.ai), xb = 44 + r.h * 12, nq = !don && NO ? NO.get(r.h + ":" + r.i) : null, nc = nq && nq.n ? bqNoW(nq) : 0, x = xb + (nc ? nc - 6 : 0), w = CW - x - 2, nw = nt ? bqTw(nt[0], 10, 1) + 8 : 0, mk_ = !don && window.useMk ? useTx(r.i) : null, ink = avInk(t.col), amt = `${tag(r.i) ? tag(r.i) + " · " : ""}${bqMx(r.amt)}`, aw = bqTw(amt, 12, 1);
    s += `<g data-avti="${r.i}" data-hh="${r.h}" data-hpn="1" data-nwp="${nc ? (xb + (nc - 6) / 2 - 16.5).toFixed(1) : 4} ${nc ? y - 5 : y + 24}" style="cursor:pointer">` + avTx(4, y + 16, bqHm(r.i), { s: 11, c: "#546E7A" }) + `<rect x="${xb}" y="${y}" width="${CW - xb - 2}" height="${hh}" rx="8" fill="${pcTint(t.col, 0.84)}" stroke="${t.col}" stroke-width="1.4"/>${nc ? bqNoC(xb, y, hh, nc, nq, sc) : `<rect x="${x}" y="${y}" width="6" height="${hh}" rx="3" fill="${sc}"/>`}` + avTx(x + 13, y + 15, avCut(t.nm, w - 30 - aw, 12, 1), { s: 12, b: 1, c: ink }) + lpA(avTx(x + w - 8, y + 15, amt, { a: "end", s: 12, b: 1, c: "#1f2937" }), `<rect x="${x + w - 20 - aw}" y="${y}" width="${aw + 20}" height="32" fill="#fff" fill-opacity="0"/>`) + (t.ac ? avTx(x + 13, y + 29, avCut(t.ac, w - 44, 10.5), { s: 10.5, c: ink }) : "") + (mk_ ? useMk(x + w - 14 - nw, y + 37, 7, mk_) : "") + avTx(x + 13, y + 41, avCut(don ? `${r.mx ? r.lab : r.ext ? `เงินเข้าอื่น${r.amt - r.v > 0.009 ? ` ใช้ ${bqMx(r.v)}` : ""}` : "ผู้บริจาค"} → ทอด 1 ${DB.accounts[R0.ai].name || ""}` : `ทอด ${r.h} → ${r.h + 1} · จาก ${DB.accounts[r.R.ai].name || ""} ${bqAccL(r.R.ai)}`, w - 24 - nw - (mk_ ? 16 + useRoW(mk_, 7) : 0), 10), { s: 10, c: "#546E7A" }) + (nt ? avTx(x + w - 8, y + 41, nt[0], { a: "end", s: 10, b: 1, c: nt[1] }) : "") + (gl ? gl.map((q) => { const c = q.oth ? BQ_C.bal : pcDeep(accCol(q.R.ai)), bx = q.t ? CW + 5 : lx(q.v.ln), m = y + 23; if (q.v && q.i < 0) q.v.yi = m; return (q.i >= 0 ? `<path d="M${CW - 2},${m} H${bx}" stroke="${c}" stroke-width="1.7"/>` : "") + bqBead(bx, m, q, c, q.t ? "" : `${q.R.id}.${q.z.n}`); }).join("") : "") + (hz ? (hz === "via" ? hpPath(`M${xb - 5},${y + 2} V${y + 44}`, "via", sc, 2) : hpPath(`M${xb - 5},${y + 2} V${y + 44}`, hz, sc, 3) + (bqHb(r.i, hz) ? hpBadge(xb - 19, y + 35, hz, hpTx(r.i).t) : "")) : "") + (sb ? `<path d="M${x + 12},${y + 46} H${x + w - 8}" stroke="${t.col}" stroke-opacity=".45"/>` + sqb.foot(sb, x + 13, y + 57, w - 21) : "") + `</g>`; ys.push(y + 23); y += hh + 6; if (SB && SB.rev) sbB(sqb.barS(SB, r, 1, y, CW - 3)); }
  if (SB && SB.rev && sqb.at(SB, rows.length, rows.length)) sbB(sqb.preS(SB, 1, y, CW - 3));
  ocB(rows.length); const ln = Z0 ? bqLines(Z0, lx, ys, 8, y - 2, () => CW - 2, (R) => pcDeep(accCol(R.ai))) : "";
  return `<svg width="${W}" height="${y + 4}" viewBox="0 0 ${W} ${y + 4}" font-family="${AV_FONT}">${pcSvgS(db + ln + s + `<g class="bqhd">${bqDyBar(W, 0)}</g>`)}</svg>`;
}
const bqSkT = (L) => (L.length > 2 ? `ใช้เงิน ${fmt0(L.length)} ก้อนที่จ่ายรายการอื่นไปก่อนแล้วบางส่วน เหลือรวม ${bqMx(L.reduce((t, u) => t + u.left, 0))}` : L.map((u) => `ก้อน ${u.no || "นี้"} รับ ${bqMx(u.amt)} จ่ายรายการอื่นไปก่อน ${fmt0(u.c)} ครั้ง ${bqMx(u.v)} เหลือ ${bqMx(u.left)}`).join(" · "));
function bqSkB(L, x, y, W, s) {                                          // แถบเหนือแถว (เฉพาะเส้นทางของเงินก้อนที่กด) : ก้อนนี้ถูกใช้ไปก่อนแล้วเท่าใด เหลือเท่าใด จึงหมดก้อนที่รายการนี้ ; กด = เส้นทางของทั้งก้อน
  const t0 = bqSkT(L), w = Math.min(W - x - 4, bqTw(t0, s, 1) + 20), t = avCut(t0, w - 14, s, 1); return `<g data-lp="go:${L[0].i}" style="cursor:pointer"><title>${esc(t0)} — กด = ดูทุกรายการที่ใช้เงินก้อนนี้</title><rect x="${x}" y="${y}" width="${w}" height="20" rx="6" fill="#fff" stroke="#90A4AE"/>${avTx(x + 9, y + 14, t, { s, b: 1, c: "#37474F" })}</g>`;
}
const bqSqa = () => !!(typeof PREF === "object" && PREF && PREF.bqSqa);       // แท็บ ตามเวลา : ทุกช่วงเวลาในผังเดียว ไม่แบ่งหน้า (ผู้ใช้สั่ง 14 ธ.ค. 69 ค่ำ)
function bqSqaSet(v) {                                                   // สลับแล้วอยู่ที่รายการเดิม
  const per = typeof SQ_PER !== "undefined" ? SQ_PER : 120, h = () => $("#avR .avsq"), a = h(), n = (bqSeqH.n || 1), p = a && a.scrollHeight ? a.scrollTop / a.scrollHeight : 0, at = bqSqa() ? Math.floor(p * n) : (AKV.sqp || 0) * per + Math.floor(p * Math.min(per, n - (AKV.sqp || 0) * per));
  PREF.bqSqa = v ? 1 : 0; if (typeof savePref === "function") savePref(); AKV.sqp = v ? 0 : Math.floor(at / per); avShow(); const b = h(); if (b) b.scrollTop = Math.max(0, ((v ? at / n : (at - AKV.sqp * per) / Math.min(per, n - AKV.sqp * per)) * b.scrollHeight)); return true;
}
function bqSeqH(W) {
  const D = bqData(); if (!D.acts.length) return avSeqH(W); const T = bqRT(D, bqCur()), H = Math.max(...T.nodes.map((n) => n.hop)), LP = window.lp ? lp.set() : null; let m = LP ? "a" : AKV.sqm || "a"; if (m === "l") m = "1"; if (m !== "a" && m !== "d" && !(+m >= 1 && +m <= H)) m = "a";
  const rows = LP ? bqSeqRows(D, T, m).filter((r) => LP.K.has(r.h + ":" + r.i)).concat((LP.ext || []).map((z) => ({ i: z.i, h: 0, ext: 1, v: z.v, a: { N: [bqCpN(DB.tx[z.i][4]) || "เงินเข้าอื่น", bqCpA(DB.tx[z.i][4]) || "เงินเข้าอื่น ไม่พบในไลน์"] }, amt: DB.tx[z.i][3] }))).sort((a, b) => bqKey(a.i) - bqKey(b.i) || a.h - b.h || a.i - b.i) : window.sqb ? sqb.rows(bqSeqRows(D, T, m), D, T, m) : bqSeqRows(D, T, m), n = rows.length, per = LP || bqSqa() ? 1e9 : typeof SQ_PER !== "undefined" ? SQ_PER : 120, pages = Math.max(1, Math.ceil(n / per)), pg = LP ? 0 : Math.max(0, Math.min(AKV.sqp || 0, pages - 1)), ALL = AKV.sqd ? rows.reverse() : rows, part = ALL.slice(pg * per, (pg + 1) * per), tag = avTagOf(), nar = W < 700 || AKV.sqv === "v", LK = bqSeqLk(ALL, pg * per, part.length, T, bqCur(), nar, LP && LP.Z), NO = bqNoOn() ? bqSeqNos(T, bqCur(), tag) : null, SB = LP || !window.sqb ? null : sqb.cur(pg * per, AKV.sqd), OC = LP ? null : bqOcAt(T.nodes[0].ai, ALL, pg * per, part.length); if (!LP) { AKV.sqp = pg; bqSeqH.n = n; }
  const sw = `<span class="seg">${[["a", "ทั้งหมด"], ["d", "ผู้บริจาค → ทอด 1"], ...Array.from({ length: H }, (_, i) => [String(i + 1), `ทอด ${i + 1} → ${i + 2}`])].map(([k, t]) => `<button class="chip sm${m === k ? " on" : ""}" data-avsqm="${k}">${t}</button>`).join("")}</span>`;
  const pager = LP || n <= (typeof SQ_PER !== "undefined" ? SQ_PER : 120) ? "" : pages > 1 ? `<button class="chip sm" data-avsqp="-1"${pg ? "" : " disabled"} aria-label="หน้าก่อน">‹</button><span class="muted">${fmt0(pg * per + 1)}–${fmt0(pg * per + part.length)} จาก ${fmt0(n)}</span><button class="chip sm" data-avsqp="1"${pg < pages - 1 ? "" : " disabled"} aria-label="หน้าถัดไป">›</button><button class="chip sm sqall" data-bqsa="1" title="แสดงทุกรายการตั้งแต่วันแรกถึงวันสุดท้ายในผังเดียว ไม่แบ่งหน้า">ทุกช่วงเวลา</button>` : `<span class="muted">${avDay(DB.tx[part[0].i][1])} – ${avDay(DB.tx[part[n - 1].i][1])}</span><button class="chip sm on sqall" data-bqsa="0" aria-pressed="true" title="กดซ้ำ = แบ่งหน้าละ 120 รายการ">ทุกช่วงเวลา</button>`;
  return bqFrm("ตามเวลา", "1 แถว = 1 รายการจริง เรียงบนลงล่างตามเวลา · ซ้ายสุด = ผู้บริจาค แล้วเป็นทอดที่ 1 บัญชีที่วิเคราะห์ ทอดที่ 2 ทอดที่ 3 ตามลำดับ · สีชื่อและเลขบัญชีเป็นสีประจำบัญชี ชุดเดียวกับผังเส้นเงิน · รายการและวิธีนับเดียวกับผังเส้นเงิน (ตั้งค่าที่แถบซ้าย ใช้ร่วมกันทุกแท็บ) · ฉ. = กรรมฉ้อโกง ฟ. = กรรมฟอกเงิน · เส้นประ = โยงจากแถวที่เงินก้อนนั้นเข้าบัญชี ไปยังรายการที่โอนเงินก้อนนั้นออก (ตั้งแต่ทอดที่ 2) ก้อนที่เข้าก่อนใช้ก่อน เป็นการไล่ตามลำดับเวลา ไม่ใช่การระบุตัวเงิน · เกจ = เงินที่เหลือในก้อนหลังรายการนั้น ว่าง = หมดก้อน (ทอดที่ 1 = เงินในบัญชีที่วิเคราะห์ทุกก้อนรวมกัน) ชี้หรือแตะเกจ = ยอดคงเหลือ · เลขในกล่อง = หัวข้อย่อย : 40 = เงินก้อน ฟ.40 , 40.1 = รายการโอนออกรายการแรกที่ใช้เงินก้อนนั้น , 40.1.1 = ทอดถัดไป ; พื้นเข้ม = มีหัวข้อย่อยต่อ ; บรรทัดที่มี + = รายการนั้นใช้เงินมากกว่า 1 ก้อน ; ด = คงเหลือเดิม อ = เงินเข้าอื่น · เปิด / ปิดที่ การแสดงผล " + (window.lp ? "· กดยอดเงิน / เส้น / เลขในกล่อง = เส้นทางของเงินก้อนนั้น · กดผู้บริจาค = เส้นทางของทั้งกรรม · กดกล่องบัญชี = ข้อมูลบัญชี" : "· กดแถว = รายละเอียดรายการ") + " · ยอดรวมทุกทอดนับเงินก้อนเดียวกันซ้ำตามจำนวนทอด", `<span class="bqsqn"><b>${fmt0(n)}</b> รายการ${LP ? "ในเส้นทาง" : ` · ${avB(rows.reduce((t, r) => t + r.amt, 0))} บาท`}</span>${pager ? `<span class="bqsqp">${pager}</span>` : ""}`, typeof czTools === "function" ? czTools(avZS(), { fs: bqFS(), bare: 1 }) : "", `${LP ? LP.bar : `<div id="bqDs" class="bqsqh">${sw}</div>${window.sqb ? sqb.head() : ""}${bqOcH(T.nodes[0].ai)}`}<div class="avkch1 avsq${nar && W < 700 ? " sqn" : ""}">${nar ? bqSeqV(part, T, D, tag, W < 700 ? W : Math.min(760, W - 40 - (LP ? LP.w : 0)), LK, NO, LP, OC, SB) : bqSeqSvg(part, T, D, tag, W - (bqSbOn() ? (window.innerWidth <= 1180 ? 272 : 292) : 0) - 24 - (LP ? LP.w : 0), LK, NO, LP, OC, SB)}</div>`, T, bqCur(), D);
}
/* การ์ดเมื่อชี้ / แตะเกจ : ยอดคงเหลือของก้อนนั้นหลังรายการนั้น (ผู้ใช้สั่ง 14 ธ.ค. 69) ; ชี้ = เน้นเส้นประของก้อนเดียวกัน */
function bqTipH(key) {
  const [rid, n, ti] = key.split("|"), o = bqCur(), T = bqRT(bqData(), o), R = T.nodes[+rid], i = +ti; if (!R) return ""; const Z = bqLots(R, o), A = DB.accounts[R.ai], tag = avTagOf(), me = `${esc(A.name || "")} <span class="nw">${esc(bqAccL(R.ai))}</span>`, q = Z.Q.get(i), bar = (v, t, c) => `<div class="bqtb"><i style="width:${(100 * Math.max(0, Math.min(1, v / t))).toFixed(1)}%;background:${c}"></i></div>`, dt = (k) => `<span class="nw">${dtCi(k)}</span>`, c = accCol(R.ai), ft = `<div class="bqtf">ก้อนที่เข้าก่อนใช้ก่อน · ไล่ตามลำดับเวลา ไม่ใช่การระบุตัวเงิน</div>`, row = (a, v, k) => `<div class="bqtr${k ? " " + k : ""}"><span>${a}</span><b>${v}</b></div>`;
  const zn = (z) => (z.k === "b" ? "คงเหลือเดิมในบัญชี" : z.k === "m" ? `เงินเข้าอื่น ${dt(z.i)}` : R.hop === 1 ? `${esc(tag(z.si))} ${esc(bqCpN(DB.tx[z.si][4]))}` : `เงินก้อน ${dt(z.si)}`);
  if (n === "t") { const pk = R.tr.reduce((t, x) => Math.max(t, x.rem), 1), left = Math.max(0, q.rem), U = q.u.slice(0, 5);
    return `<div class="bqth1"><b>เงินที่นับในบัญชี หลังรายการนี้</b><small>${me}</small></div>${bar(left, pk, c)}<div class="bqtv${left <= 0.005 ? " z" : ""}">${left <= 0.005 ? "หมด" : avB(left) + " บาท"}</div>${row("รายการนี้โอนออก", avB(DB.tx[i][3]))}<div class="bqts">ใช้จาก</div>${U.map((d) => row(zn(d.z), avB(d.v) + (d.left ? ` <em>เหลือ ${avB(d.left)}</em>` : ` <em class="z">หมดก้อน</em>`))).join("")}${q.u.length > U.length ? row(`อีก ${q.u.length - U.length} ก้อน`, avB(q.u.slice(5).reduce((t, d) => t + d.v, 0))) : ""}${q.over ? row("เกินเงินที่นับในบัญชี", avB(q.over), "z") : ""}${ft}`; }
  const z = Z.L[+n]; if (!z) return ""; const d = i >= 0 ? z.dr.find((x) => x.i === i) : null, L = z.dr[z.dr.length - 1], left = d ? d.left : z.amt - z.pre, fr = z.k === "a" ? T.nodes[R.arr.find((x) => x.si === z.si).from] : null;
  const nz = bqNoOn() && z.k === "a" ? bqSeqNos(T, o, tag) : null, n1 = nz && nz.get(R.hop - 1 + ":" + z.si), n2 = nz && d ? nz.get(R.hop + ":" + i) : null;
  return `<div class="bqth1"><b>${z.k === "a" ? (n1 && n1.n ? `เงินก้อน ${esc(n1.n)} · ` : "เงินก้อน ") + avB(z.amt) + " บาท" : zn(z) + " " + avB(z.amt) + " บาท"}</b><small>เข้า ${me}</small>${fr ? `<small>${dt(z.si)}${tag(z.si) ? " · " + esc(tag(z.si)) : ""} จาก ${esc(DB.accounts[fr.ai].name || "")}</small>` : ""}</div>${bar(left, z.amt, c)}<div class="bqtv${left <= 0.005 ? " z" : ""}">${left <= 0.005 ? "หมดก้อน" : "คงเหลือ " + avB(left) + " บาท"}</div>`
    + (d ? (n2 && n2.n ? row("เลขหัวข้อย่อยของรายการนี้", esc([n2.n, ...n2.x].join(" + "))) : "") + row("รายการนี้ใช้จากก้อนนี้", avB(d.v)) + (DB.tx[i][3] - d.v > 0.005 ? row("ยอดโอนทั้งรายการ", avB(DB.tx[i][3])) : "") + (q && q.over ? row("เกินเงินที่ไล่มา", avB(q.over), "z") : "") + (d !== L ? row("ยังมีรายการใช้ก้อนนี้ต่อ", `${fmt0(z.dr.length - 1 - z.dr.indexOf(d))} รายการ`) : d.left ? `<div class="bqts">ไม่พบรายการโอนออกถัดไปที่นับเป็นเงินก้อนนี้</div>` : "")
      : L ? row("โอนออกจากก้อนนี้", `${fmt0(z.dr.length)} รายการ`) + (L.left ? row("เหลือหลังรายการสุดท้าย", avB(L.left)) : row("หมดก้อนเมื่อ", dt(L.i))) : left > 0.005 ? `<div class="bqts">ยังไม่พบรายการโอนออกที่นับเป็นเงินก้อนนี้</div>` : "")
    + (z.pre ? row("รายการก่อนหน้าโอนเกินไว้ หักจากก้อนนี้", avB(z.pre)) : "") + ft;
}
let BQ_TP = null;
function bqTipOff(all) { const d = document.getElementById("bqtip"); if (!d || (d._pin && !all)) return; d.hidden = true; d._pin = 0; if (BQ_TP) { BQ_TP.classList.remove("bqlon"); BQ_TP.querySelectorAll(".on[data-lk]").forEach((e) => e.classList.remove("on")); BQ_TP = null; } }
function bqTip(el, pin) {
  let d = document.getElementById("bqtip"); if (!d) { d = document.createElement("div"); d.id = "bqtip"; d.setAttribute("role", "status"); document.body.appendChild(d); }
  if (pin && d._pin && !d.hidden && d._k === el.dataset.bqlt) return bqTipOff(1);
  bqTipOff(1); if (typeof ptHide === "function") ptHide(); const h = bqTipH(el.dataset.bqlt); if (!h) return; d.innerHTML = h; d.hidden = false; d._pin = pin ? 1 : 0; d._k = el.dataset.bqlt;
  const r = el.getBoundingClientRect(), w = d.offsetWidth, H = d.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left - 12)), dn = r.bottom + 6 + H < innerHeight - 8; d.style.left = x + "px"; d.style.top = (dn ? r.bottom + 6 : Math.max(8, r.top - H - 6)) + "px";   // ใต้แถวที่ชี้ ไม่บังยอดของแถวนั้น
  const sv = el.closest("svg"), k = el.dataset.lk; if (sv && k) { BQ_TP = sv; sv.classList.add("bqlon"); sv.querySelectorAll(`[data-lk="${k}"]`).forEach((e) => e.classList.add("on")); }
}
document.addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse" || !e.target.closest) return; const el = e.target.closest(".avsq [data-bqlt]"), d = document.getElementById("bqtip"); if (el) { if (!(d && !d.hidden && d._k === el.dataset.bqlt)) bqTip(el); } else bqTipOff(); });
document.addEventListener("click", (e) => { if (!e.target.closest(".avsq [data-bqlt],#bqtip")) bqTipOff(1); }, true);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") bqTipOff(1); });
document.addEventListener("scroll", () => bqTipOff(1), { capture: true, passive: true });
