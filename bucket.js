/* ไล่กรรมแบบถังเงิน 4 แบบ — แท็บ "ถังเงิน" ในหน้าไล่เงินเรียงกรรม (เฉพาะเว็บที่เปิด per ; ผู้ใช้สั่ง 11 ธ.ค. 69 "ให้ตั้งค่าเริ่มต้นแบบ 1 ที่ให้เห็น % ของถังด้วย")
   ถัง = เงินที่นับในบัญชีหนึ่ง : เงินที่ไล่มา (ทอดแรก = เงินบริจาคตามไลน์ของกรรมที่เลือก / ทอดถัดไป = รายการที่ไล่มาจากทอดก่อน)
         + ยอดคงเหลือเดิม (ก่อนเงินก้อนแรกของถังเข้า ; แบบ 1, 4) + เงินปะปน (เงินเข้าอื่นในห้วงเดียวกัน ; แบบ 1, 3)
   เงินออก = รายการโอนออก / ถอนของบัญชีนั้นตั้งแต่เงินก้อนแรกของถังเข้า เรียงตามเวลา นับเต็มรายการ (รายการสุดท้ายที่ทำให้ถังหมดเกินได้ 1 รายการ)
   จนเงินในถังหมด ; ผู้รับที่มี statement ครอบคลุมเวลานั้น = ถังใหม่ในทอดถัดไป (ห้วงปะปน = ตั้งแต่รับก้อนแรกถึงก้อนสุดท้ายจากทอดก่อน)
   เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
var BQS = { o: 1, sel: -1, so: "a", dn: {}, dall: 0, gn: 0 };   // dn = จำนวนปลายทางที่แสดงรายถัง (คีย์ ทอด:บัญชี) / dall = ขยายทั้งหมด / gn = รวมชื่อเดียวกัน (ผู้ใช้สั่ง 12 ธ.ค. 69)                                    // so = เรียงกล่องปลายทาง d ตามวันเวลา (ค่าเริ่มต้น) / a ตามยอดเงิน
const BQ_OPT = [
  { k: 1, t: "1 ครบทุกบาท", s: "คงเหลือเดิม + บริจาค + ปะปน", bal: 1, mix: 1 },
  { k: 2, t: "2 เฉพาะเงินบริจาค", s: "บริจาคอย่างเดียว", bal: 0, mix: 0 },
  { k: 3, t: "3 บริจาค + ปะปน", s: "ไม่รวมคงเหลือเดิม", bal: 0, mix: 1 },
  { k: 4, t: "4 บริจาค + คงเหลือเดิม", s: "ไม่รวมเงินปะปน", bal: 1, mix: 0 }];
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
  let rem = opt.bal ? B0 : 0, e = 0; const take = [], tr = [{ p: p0 - 0.5, rem }];
  for (let p = p0; p < L.length; p++) {
    while (e < ev.length && ev[e].p <= p) { rem += ev[e].amt; tr.push({ p: ev[e].p, rem }); e++; }
    const i = L[p]; if (bqIn(DB.tx[i][2])) continue;
    if (rem > 0.005) { const before = rem; rem -= DB.tx[i][3]; take.push({ i, before, after: rem }); tr.push({ p, rem }); }
    else if (p > lastIn) break;
    if (rem <= 0.005 && p >= lastIn) break;
  }
  const tin = arr.reduce((t, x) => t + x.amt, 0), tout = take.reduce((t, x) => t + DB.tx[x.i][3], 0), pool = (opt.bal ? B0 : 0) + tin + mix;
  return { ai, hop: nd.hop, win: nd.win || null, B0, mix, mixAll, mixAllN, mixI, arr, take, rem, tr, p0, pEnd, lastIn, tin, tout, pool, done: rem <= 0.005, stopT: take.length ? take[take.length - 1].i : null };
}
function bqTrace(acts, wins, opt) {
  const X = bqIdx(), nodes = [], ends = [], used = new Set([AKV.ai]), usedIn = new Set();
  let level = [{ ai: AKV.ai, hop: 1, arr: acts.map((a) => ({ i: a.i, amt: a.amt })), win: wins, wEnd: Math.max(...wins.map((w) => w[1])) }];
  while (level.length) {
    const next = new Map();
    for (const nd of level) {
      const R = bqRun(nd, opt, X); R.id = nodes.length; nodes.push(R);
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
        next.get(dest).arr.push({ i: mi, amt: DB.tx[mi][3], from: R.id });
      }
    }
    level = [];
    for (const [ai, nn] of next) { used.add(ai); nn.pEnd = Math.max(...nn.arr.map((x) => X.POS[x.i])) + 1; level.push(nn); }
  }
  return { nodes, ends };
}
function bqData() {                                                      // กรรมที่เลือก (ตามแท็บ / เหตุการณ์ของหน้า) -> ผลทั้ง 4 แบบ
  const list = avLxList(), acts = list.map((n) => AKC.acts[n - 1]).filter(Boolean).sort((a, b) => a.t - b.t || a.i - b.i);
  const sig = AKV.ai + "|" + acts.map((a) => a.i).join(",");
  if (BQC && BQC.sig === sig && BQC.db === DB) return BQC;
  if (!acts.length) return (BQC = { sig, db: DB, acts, R: {} });
  const S = avScopes(), nos = [...new Set(acts.map((a) => (a.cp ? a.cp.no : 0)))];
  const wins = nos.map((no) => S.find((x) => x.k === "c" + no)).filter(Boolean).map((x) => [x.t0, x.t1]);
  if (!wins.length) { const sc = avScope(); wins.push([sc.t0, sc.t1]); }
  const R = {}; for (const o of BQ_OPT) R[o.k] = bqTrace(acts, wins, o);
  return (BQC = { sig, db: DB, acts, nos, wins, R });
}
const bqPct = (v, t) => (t > 0 ? Math.round((v / t) * 100) : 0);
function bqIcon(o, w, h) {
  w = w || 46; h = h || 50; let y = h - 5, s = `<path d="M5 6 L8 ${h - 2} L${w - 8} ${h - 2} L${w - 5} 6" fill="#fff" stroke="#00264D" stroke-width="2"/>`;
  for (const [k, on] of [["bal", o.bal], ["don", 1], ["mix", o.mix]]) { const hh = 11, yy = y - hh, ins = 9 - ((h - 2 - y) / (h - 8)) * 3; s += `<rect x="${ins + 1}" y="${yy}" width="${w - 2 * ins - 2}" height="${hh - 1}" rx="2" fill="${on ? BQ_C[k] : "transparent"}"${on ? "" : ` stroke="#B0BEC5" stroke-dasharray="3 2"`}/>`; y = yy; }
  return `<svg class="bqic" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
}
const bqAccL = (ai) => `${DB.accounts[ai].bank} ${DB.accounts[ai].acc}`;
const bqCpN = (ci) => (ci != null && ci >= 0 && DB.cps[ci] ? DB.cps[ci][1] || "(statement ไม่ระบุชื่อ)" : "(ไม่ระบุคู่โอน)");
const bqCpA = (ci) => (ci != null && ci >= 0 && DB.cps[ci] ? `${DB.cps[ci][2] || ""} ${avAcc(DB.cps[ci][0])}`.trim() : "");
const bqCpC = (ci) => (ci != null && ci >= 0 && DB.cps[ci] ? avGC(DB.cps[ci][3]) : "#BDBDBD");
function bqParts(R, o) { return [[R.B0, BQ_C.bal, o.bal, "คงเหลือเดิม"], [R.tin, R.hop === 1 ? BQ_C.don : BQ_C.prv, 1, R.hop === 1 ? "บริจาค" : "ไล่มา"], [R.mixAll, BQ_C.mix, o.mix, "ปะปน"]]; }
function bqDests(R, all) {                                               // all = ครบทุกปลายทาง เรียงตามวันเวลา (Excel ; ไม่รวมเป็น อีก n ปลายทาง)                                                  // ปลายทางของถัง : ถังทอดถัดไป + จบสาย (รวมกล่องเล็กเมื่อเกิน BQ_MAXD) ; เก็บวันเวลาแรก-สุดท้าย
  const kids = new Map(), g = new Map(), tm = (x, i) => { const t = DB.tx[i][1]; if (x.t0 == null || t < x.t0) { x.t0 = t; x.i0 = i; } if (x.t1 == null || t >= x.t1) { x.t1 = t; x.i1 = i; } };
  for (const tk of R.take) {
    if (tk.to != null) { const v = kids.get(tk.to) || { kind: "kid", ai: tk.to, amt: 0, n: 0 }; v.amt += DB.tx[tk.i][3]; v.n++; tm(v, tk.i); kids.set(tk.to, v); continue; }
    if (!tk.end) continue; const k = tk.end === "cash" ? "cash" : tk.end + ":" + (tk.ci >= 0 ? tk.ci : "u");
    if (!g.has(k)) g.set(k, { kind: "end", k, end: tk.end, ci: tk.ci, amt: 0, n: 0, rid: R.id }); const x = g.get(k); x.amt += DB.tx[tk.i][3]; x.n++; tm(x, tk.i);
  }
  let L = [...g.values()]; const K = [...kids.values()].sort((a, b) => b.amt - a.amt);
  if (all) return [...K, ...L].sort((a, b) => a.t0 - b.t0 || (a.i0 || 0) - (b.i0 || 0) || b.amt - a.amt);
  if (BQS.gn && typeof perOf === "function") {                           // มุมมองรวมชื่อเดียวกัน : คู่โอนชื่อเดียวกัน (perIdx — รวมจากชื่อ ยังไม่ยืนยันว่าเป็นคนเดียวกัน) = กล่องเดียว
    const G = new Map();
    for (const x of L) { if (x.end === "cash" || x.ci == null || x.ci < 0) { G.set(x.k, x); continue; }
      const u = perOf(x.ci), k = "p" + u; let y = G.get(k); if (!y) G.set(k, (y = { kind: "end", k, end: x.end, ci: x.ci, amt: 0, n: 0, rid: R.id, ks: [], cis: [], u, b0: -1 }));
      y.ks.push(x.k); y.cis.push(x.ci); y.amt += x.amt; y.n += x.n; if (x.amt > y.b0) { y.b0 = x.amt; y.ci = x.ci; y.end = x.end; } tm(y, x.i0); tm(y, x.i1); }
    L = [...G.values()];
  }
  L.sort((a, b) => b.amt - a.amt);
  const SN = bqShowN(R), cut = L.length > SN + 1, show = cut ? L.slice(0, SN) : L;
  let more = null;
  if (cut) { const rest = L.slice(SN); more = { kind: "end", k: "more", end: "more", amt: rest.reduce((t, x) => t + x.amt, 0), n: rest.reduce((t, x) => t + x.n, 0), c: rest.length, rid: R.id, sn: SN, tot: L.length, ks: rest.flatMap((x) => x.ks || [x.k]) }; for (const x of rest) { tm(more, x.i0); tm(more, x.i1); } }
  else if (SN > BQ_MAXD && L.length > BQ_MAXD + 1) more = { kind: "end", k: "less", end: "less", c: L.length, rid: R.id, sn: SN, amt: 0, n: 0 };
  // เรียงตามวันเวลาโอนครั้งแรก (ผู้ใช้สั่ง 11 ธ.ค. 69 "เรียงตามวันเวลาดีกว่า จะได้มองเห็นภาพว่าเงินที่เข้ามาจากการบริจาค ค่อยออกไปอย่างไร") ; ตามยอดเงิน = ถังทอดถัดไปก่อน แล้วปลายทางตามยอด
  // ค่าเริ่มต้น = ตามยอดเงิน (ผู้ใช้สั่ง 12 ธ.ค. 69 "ตั้งค่าเริ่มต้นเรียงตามยอดเงินก่อน" แทนค่าเริ่มต้นตามวันเวลาของ 11 ธ.ค. 69)
  const out = BQS.so === "a" ? [...K, ...show] : [...K, ...show].sort((a, b) => a.t0 - b.t0 || (a.i0 || 0) - (b.i0 || 0) || b.amt - a.amt);
  return more ? [...out, more] : out;
}
const bqSK = (R) => R.hop + ":" + R.ai;                                  // คีย์ถังสำหรับจำนวนปลายทางที่แสดง (คงเดิมเมื่อสลับแบบการนับ)
const bqShowN = (R) => { const v = BQS.dn[bqSK(R)]; return v != null ? v : BQS.dall ? 1e9 : BQ_MAXD; };
const bqNa = (d) => new Set((d.cis || [d.ci]).map((ci) => { const c = DB.cps[ci]; const a = c ? dg(c[0]) : ""; return a && !/x/i.test(c[0] || "") ? a : "i" + ci; })).size;
function bqPill(x, y, t, attr, on) {                                    // ปุ่มในผัง : คืน [svg, ความกว้าง]
  const w = (typeof susW === "function" ? susW(t, 11, 1) : t.length * 6.4) + 18;
  return [`<g ${attr} style="cursor:pointer"><rect x="${x}" y="${y - 13}" width="${w}" height="19" rx="9.5" fill="${on ? "#00264D" : "#fff"}" stroke="#00264D" stroke-width="1.2"/><text x="${x + w / 2}" y="${y + 1}" text-anchor="middle" font-size="11" font-weight="700" fill="${on ? "#FFD403" : "#00264D"}">${esc(t)}</text></g>`, w + 6];
}
function bqMoreSvg(x, y, w, h, d, R) {                                  // กล่อง อีก n ปลายทาง (กด = แสดงเพิ่มทีละ 10) / กล่องแสดงครบ (กด = หุบ) (ผู้ใช้สั่ง 12 ธ.ค. 69)
  const k = bqSK(R), fit = (t, ww, px, b) => avCut(String(t || ""), ww, px, b);
  if (d.end === "less") {
    let s = `<g data-bqm="${k}|less" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#F4F7FA" stroke="#9aa3ad" stroke-width="1.3" stroke-dasharray="5 3"/>` + avTx(x + 15, y + 18, fit(`แสดงครบ ${fmt0(d.c)} ปลายทาง`, w - 30, 12, 1), { s: 12, b: 1, c: "#455A64" });
    const [p1] = bqPill(x + 15, y + 37, `− หุบเหลือ ${BQ_MAXD} อันดับแรก`, `data-bqm="${k}|less"`); return s + p1 + `</g>`;
  }
  let s = `<g data-bqm="${k}|10|${d.sn}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="#9aa3ad" stroke-width="1.8"/><rect x="${x}" y="${y}" width="8" height="${h}" rx="3" fill="#9aa3ad"/>` +
    avTx(x + 15, y + 17, fit(`อีก ${fmt0(d.c)} ปลายทาง (ยอดน้อยกว่า)`, w - 26, 12, 1), { s: 12, b: 1 }) + avTx(x + 15, y + 32, fit(bqWhen(d), w - 26, 10.5), { s: 10.5, c: "#546E7A" }) +
    avTx(x + 15, y + 49, fit(bqAmt(d, R.tout), w - 26, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" });
  let px = x + 15; const py = y + h - 10, add = (t, a, on) => { const [g, pw] = bqPill(px, py, t, a, on); s += g; px += pw; };
  add(`＋${fmt0(Math.min(10, d.c))} รายการ`, `data-bqm="${k}|10|${d.sn}"`, 1); add(`แสดงทั้งหมด`, `data-bqm="${k}|all"`);
  if (d.sn > BQ_MAXD) add("− หุบ", `data-bqm="${k}|less"`); add("รายชื่อ", `class="bqd" data-bqd="${d.rid}|more"`);
  return s + `</g>`;
}
const bqEndH = (d, h) => (d.end === "more" ? h + 26 : d.end === "less" ? 46 : h);
function bqWhen(d) {                                                     // วันเวลาของปลายทาง : 1 รายการ = วันเวลา / หลายรายการ = ช่วงวันที่
  if (d.t0 == null) return "";
  if (d.n === 1 || d.t0 === d.t1) return avD(d.t0, d.i0);
  return avDay(d.t0) === avDay(d.t1) ? `${avD(d.t0, d.i0)}–${avD(d.t1, d.i1).slice(-5)}` : `${avDay(d.t0)} – ${avDay(d.t1)}`;
}
const BQ_NCV = "#E53935";
function bqBadge(x, y, d) {                                              // สัญลักษณ์มุมขวาบนของกล่องปลายทาง : สถานะขอ statement (stmBdg) / statement ขาดช่วงนี้
  if (d.cis && bqNa(d) > 1) return "";                                  // กล่องรวมชื่อหลายบัญชี : สถานะรายบัญชีอยู่ในหน้าต่างรายชื่อ
  if (d.end === "ncov") return `<g><title>มี statement แต่ไม่ครอบคลุมช่วงที่เงินเข้า — ต้องขอ statement ช่วงที่ขาด</title><path d="M${x},${y - 11} L${x + 11.5},${y + 8.5} L${x - 11.5},${y + 8.5} Z" fill="${BQ_NCV}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">!</text></g>`;
  if (d.end !== "nost" || d.ci == null || d.ci < 0 || typeof stmBdg !== "function" || (d.cis && bqNa(d) > 1)) return "";
  const c = DB.cps[d.ci]; if (!c || /x/i.test(c[0])) return "";
  return stmBdg(x, y, 0, c[0], c[2], c[1]);
}
const bqMx = (v) => M(v);                                                // ยอดย่อในผัง (ตัวเลขเต็มอยู่ในตาราง / Excel)
const bqCnt = (v, n, pct) => `${bqMx(v)} · ${fmt0(n)} ครั้ง · ${pct}%`;   // ป้ายในผัง : ยอด · n ครั้ง · % (ผู้ใช้สั่ง 11 ธ.ค. 69)
const bqAmt = (d, tot) => bqCnt(d.amt, d.n, bqPct(d.amt, tot));
function bqEndL(d) {                                                     // ชื่อ / บัญชี / สี / ป้ายสั้น ของกล่องปลายทาง
  if (d.kind === "kid") return { lab: DB.accounts[d.ai].name || "", sub: bqAccL(d.ai), col: BQ_C.prv, tag: "", tc: "#E65100" };
  if (d.end === "more") return { lab: `อีก ${fmt0(d.c)} ปลายทาง (ยอดน้อยกว่า)`, sub: "กดดูรายชื่อครบทุกราย", col: "#9aa3ad", tag: "", tc: "#6b7280" };
  if (d.end === "less") return { lab: `แสดงครบ ${fmt0(d.c)} ปลายทาง`, sub: "", col: "#9aa3ad", tag: "", tc: "#6b7280" };
  if (d.cis && bqNa(d) > 1) { const P = perIdx().L[d.u], ac = [...new Set(d.cis.map((ci) => bqCpA(ci)).filter(Boolean))];
    return { lab: `${P ? P.name : bqCpN(d.ci)} (${fmt0(bqNa(d))} บัญชี)`, sub: ac.join(" · "), col: bqCpC(d.ci), tag: "รวมชื่อ", tc: "#6A1B9A" }; }
  if (d.end === "cash") return { lab: "ถอนเงินสด", sub: "", col: "#9E9E9E", tag: "", tc: "#6b7280" };
  return { lab: bqCpN(d.ci), sub: bqCpA(d.ci), col: d.end === "ncov" ? BQ_NCV : d.end === "back" ? "#1565C0" : bqCpC(d.ci), tag: d.end === "ncov" ? "ขาดช่วง" : d.end === "back" ? "↩ ไล่แล้ว" : d.end === "max" ? "ครบทอด" : d.end === "nomatch" ? "ไม่พบคู่" : "", tc: d.end === "ncov" ? BQ_NCV : "#1565C0" };
}
/* กล่องถัง (ผู้ใช้สั่ง 11 ธ.ค. 69) : ชื่อ / บัญชี / วันเวลารับเงิน / (ทอด 2+) ยอด · ครั้ง · % ของเงินที่ถังก่อนหน้าโอนออก
   → รูปถังน้ำซ้าย (ชั้นล่าง = คงเหลือเดิม · กลาง = ปะปน · บน = บริจาค / ไล่มา) + คำอธิบายสีขวาเรียงตามชั้นน้ำ + รวม
   → ออก … → กรอบไฮไลต์ เงินในถังหมด (สัญลักษณ์ถังเปล่า) */
function bqNodeHt(T, R) { return (R.hop > 1 ? 76 + 17 * Math.max(0, bqFrom(T, R).length - 1) : 59) + 119; }
function bqTank(id, x, y, w, h, L) {                                     // L = ชั้นน้ำ ล่าง → บน [[ยอด, สี], …] เฉพาะที่นับ
  const tot = L.reduce((t, l) => t + l[0], 0), ix = x + 2.5, iw = w - 5, iy = y + 7, ih = h - 9.5;
  let g = `<clipPath id="bqc${id}"><rect x="${ix}" y="${y + 2.5}" width="${iw}" height="${h - 5}" rx="5"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#F4F7FA" stroke="#00264D" stroke-width="1.8"/><rect x="${x - 3}" y="${y - 2}" width="${w + 6}" height="5" rx="2.5" fill="#00264D"/>`;
  if (tot > 0.005) { const hs = L.map((l) => (l[0] > 0.005 ? Math.max(4, ih * l[0] / tot) : 0)), sm = hs.reduce((t, v) => t + v, 0) || 1, k = ih / sm; let yb = iy + ih, w0 = "";
    L.forEach((l, i) => { const hh = hs[i] * k; if (hh <= 0) return; yb -= hh; w0 += `<rect x="${ix}" y="${yb.toFixed(1)}" width="${iw}" height="${(hh + 0.6).toFixed(1)}" fill="${l[1]}"/>`; });
    g += `<g clip-path="url(#bqc${id})">${w0}<path d="M${ix},${yb.toFixed(1)} q${iw / 8},-3 ${iw / 4},0 t${iw / 4},0 t${iw / 4},0 t${iw / 4},0" fill="none" stroke="#fff" stroke-width="1.4" opacity=".75"/></g>`; }
  return g;
}
function bqNodeSvg(T, R, o, x, y, W, tag) {
  const fit = (t, w, px, b) => avCut(String(t || ""), w, px, b), sel = R.ai === BQS.sel, FR = R.hop > 1 ? bqFrom(T, R) : [], inC = R.hop === 1 ? BQ_C.don : BQ_C.prv;
  let s = `<g class="bqnd" data-bqn="${R.ai}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${W}" height="${bqNodeHt(T, R)}" rx="8" fill="${sel ? "#FFFBEA" : "#fff"}" stroke="#00264D" stroke-width="${sel ? 2.5 : 1.2}"/>`;
  { const [tt, tw] = bqTag(x + 12, y + 18, tag); s += tt + avTx(x + 12 + tw, y + 18, fit(DB.accounts[R.ai].name || "", W - 24 - tw, 12.5, 1), { s: 12.5, b: 1 }); }
  s += avTx(x + 12, y + 34, fit(bqAccL(R.ai) + (R.ai === AKV.ai ? " · บัญชีที่วิเคราะห์" : ""), W - 44, 11), { s: 11, c: "#374151" }) + avTx(x + 12, y + 49, fit(bqRecv(R), W - 24, 11), { s: 11, c: "#546E7A" });
  FR.forEach((f, k) => { s += avTx(x + 12, y + 66 + k * 17, fit(bqCnt(f.amt, f.n, nf(f.pct, 1)) + (FR.length > 1 ? ` จาก ${f.name}` : ""), W - 24, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" }); });
  const top = y + (R.hop > 1 ? 76 + 17 * Math.max(0, FR.length - 1) : 59), TW = 50, TH = 64, lx = x + 12 + TW + 12, lw = W - (lx - x) - 10;
  const nIn = R.arr.length, nMix = o.mix ? R.mixAllN : 0, mixV = o.mix ? R.mix : 0, balV = o.bal ? R.B0 : 0;
  s += bqTank(R.id, x + 13, top + 2, TW, TH, [[balV, BQ_C.bal], [mixV, BQ_C.mix], [R.tin, inC]]);
  const row = (k, c, lab, v, cnt, on, pv) => `<text x="${lx}" y="${top + 13 + k * 17}" font-size="11.5"><tspan fill="${on ? c : "#B0BEC5"}" font-weight="700">■</tspan><tspan fill="${on ? "#263238" : "#9aa3ad"}"> ${esc(fit(`${lab} ${bqMx(v)}${cnt} · ${on ? bqPct(pv, R.pool) + "%" : "ไม่นับ"}`, lw - 12, 11.5))}</tspan></text>`;
  s += row(0, inC, R.hop === 1 ? "บริจาค" : "ไล่มา", R.tin, ` · ${fmt0(nIn)} ${R.hop === 1 ? "กรรม" : "ครั้ง"}`, 1, R.tin) + row(1, BQ_C.mix, "ปะปน", R.mixAll, ` · ${fmt0(R.mixAllN)} ครั้ง`, o.mix, R.mix) + row(2, BQ_C.bal, "คงเหลือเดิม", R.B0, "", o.bal, R.B0);
  s += `<line x1="${lx}" y1="${top + 53}" x2="${x + W - 12}" y2="${top + 53}" stroke="#CFD8DC"/>` + avTx(lx, top + 67, fit(`รวม ${bqMx(R.pool)} · ${fmt0(nIn + nMix)} ครั้ง`, lw, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" });
  const yo = top + TH + 20;
  s += avTx(x + 12, yo, fit(`ออก ${bqMx(R.tout)} · ${fmt0(R.take.length)} ครั้ง`, W - 24, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" });
  const emp = R.done && R.stopT != null, st = emp ? `เงินในถังหมด ${avD(DB.tx[R.stopT][1], R.stopT)}` : R.done ? "ไม่มีเงินออก" : `ยังเหลือ ${bqMx(R.rem)} เมื่อสิ้น statement`;
  const fc = emp ? ["#FFEBEE", "#E53935", "#B3261E"] : R.done ? ["#F1F4F8", "#B0BEC5", "#607D8B"] : ["#FFF8E1", "#F9A825", "#B45309"], fy = yo + 7, ix0 = x + 18;
  s += `<rect x="${x + 10}" y="${fy}" width="${W - 20}" height="22" rx="6" fill="${fc[0]}" stroke="${fc[1]}" stroke-width="1.3"/>` +
    `<path d="M${ix0},${fy + 5} l1.6,12 h7.8 l1.6,-12" fill="${emp || R.done ? "none" : fc[1]}" stroke="${fc[2]}" stroke-width="1.6" stroke-linejoin="round"/>` + (emp ? `<line x1="${ix0 - 1.5}" y1="${fy + 18.5}" x2="${ix0 + 12.5}" y2="${fy + 3.5}" stroke="${fc[2]}" stroke-width="1.6"/>` : "") +
    avTx(ix0 + 18, fy + 15.5, fit(st, W - 60, 11, 1), { s: 11, b: 1, c: fc[2] });
  return s + `</g>`;
}
function bqFlowV(T, D, W) {                                              // ผังแนวตั้งพอดีจอ (จอแคบ) : ที่มาของเงิน (เรียงกรรม) → ถังทอดแรก → ปลายทาง → ถังทอดถัดไป …
  const o = BQ_OPT.find((x) => x.k === BQS.o), P = 6, IW = W - 2 * P, R0 = T.nodes[0], fit = (t, w, px, b) => avCut(String(t || ""), w, px, b);
  let y = 4, s = "";
  const hd = (t) => { s += avTx(P, y + 13, t, { s: 12.5, b: 1, c: "#00264D" }); y += 22; };
  const box = (x, w, h, col, on, attr) => `<g${attr || ""}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${on ? "#fff" : "#F5F7F9"}" stroke="${on ? col : BQ_C.off}" stroke-width="${on ? 1.6 : 1}"${on ? "" : ` stroke-dasharray="5 3"`}/><rect x="${x}" y="${y}" width="7" height="${h}" rx="3" fill="${on ? col : BQ_C.off}"/>`;
  const SG = bqSenders(D), VK = SG.map((g) => bqKc(g.acts[0].ci));
  for (const R of T.nodes) { VK.push(bqKa(R.ai)); for (const d of bqDests(R)) VK.push(bqEndKey(d)); }
  const VT = bqDupTags(VK); let vi = 0;
  hd("ที่มาของเงิน (เรียงกรรม)");
  const EV = new Map(bqEvents(D).map((e) => [e.no, e])); let evN = null;
  for (const g of SG) {
    if (g.no !== evN) { evN = g.no; const e = EV.get(evN); s += `<g${bqEvA(e)}><title>${esc(e.title)}</title><rect x="${P}" y="${y}" width="${IW}" height="54" rx="8" fill="#FFE0B2" stroke="#EF6C00" stroke-width="1.8"/>` + avTx(P + 12, y + 18, fit((e.no ? `ครั้งที่ ${e.no} ` : "") + e.t, IW - 24, 13, 1), { s: 13, b: 1 }) + avTx(P + 12, y + 33, fit(e.d ? `เปิดรับ ${e.d}${e.wb ? ` · นับเงินถึง ${dtD(e.wb)}` : ""}` : "", IW - 24, 11), { s: 11, c: "#5D4037" }) + avTx(P + 12, y + 47, `${fmt0(e.n)} กรรม · ${bqMx(e.v)}`, { s: 11.5, b: 1, c: "#BF360C" }) + `</g>`; y += 60; }
    const tg0 = bqTag(P + 14, y + 16, VT[vi++]);
    const A = g.acts.slice(0, BQ_ACTL), n = A.length + (g.acts.length > BQ_ACTL ? 1 : 0), h = 34 + n * 14 + 4;
    s += box(P, IW, h, BQ_C.don, 1, ` class="bqs" data-bqs="${esc(g.k)}" style="cursor:pointer"`) + tg0[0] + avTx(P + 14 + tg0[1], y + 16, fit(g.name, IW - 24 - tg0[1], 12, 1), { s: 12, b: 1 }) + avTx(P + 14, y + 30, fit(g.sub, IW - 44, 10.5), { s: 10.5, c: "#546E7A" });
    A.forEach((a, k) => { s += avTx(P + 14, y + 45 + k * 14, fit(bqActL(a), IW - 24, 11), { s: 11, c: "#5D4037" }); });
    if (g.acts.length > BQ_ACTL) s += avTx(P + 14, y + 45 + A.length * 14, `+ อีก ${fmt0(g.acts.length - BQ_ACTL)} กรรม`, { s: 11, b: 1, c: "#1565C0" });
    s += `</g>`; y += h + 6;
  }
  for (const [lab, amt, col, on, cn] of [["ยอดคงเหลือเดิม", R0.B0, BQ_C.bal, o.bal, ""], ["เงินปะปน", R0.mixAll, BQ_C.mix, o.mix, ` · ${fmt0(R0.mixAllN)} ครั้ง`]]) {
    s += box(P, IW, 24, col, on) + avTx(P + 14, y + 16, fit(`${lab} · ${bqMx(amt)}${cn}${on ? ` · ${bqPct(amt, R0.pool)}%` : " · ไม่นับ"}`, IW - 24, 11.5, 1), { s: 11.5, b: 1, c: on ? "#1f2937" : "#9aa3ad" }) + `</g>`;
    y += 30;
  }
  for (const R of T.nodes) {
    s += avArr(W / 2, y + 12, R.hop === 1 ? AV_IN : "#00264D", "d"); y += 18;
    hd(R.hop === 1 ? "ทอดที่ 1 · บัญชีที่รับเงินบริจาค" : `ทอดที่ ${R.hop} · ผู้รับเงินจากทอดที่ ${R.hop - 1}`);
    const H = bqNodeHt(T, R); s += bqNodeSvg(T, R, o, P, y, IW, VT[vi++]);
    y += H + 6;
    const DS = bqDests(R), y0 = y, LX = P + 9, RX = P + 22, RW = IW - 22;
    let lm = y0 + 28;
    for (const d of DS) {
      const L = bqEndL(d), attr = d.kind === "kid" ? ` class="bqnd" data-bqn="${d.ai}" style="cursor:pointer"` : ` class="bqd" data-bqd="${d.rid}|${d.k}" style="cursor:pointer"`;
      if (d.end === "more" || d.end === "less") { const hh = bqEndH(d, 56); lm = y + hh / 2; s += `<line x1="${LX}" y1="${lm}" x2="${RX}" y2="${lm}" stroke="#90A4AE" stroke-width="1.5"/>` + bqMoreSvg(RX, y, RW, hh, d, R); y += hh + 6; continue; }
      lm = y + 28;
      s += `<line x1="${LX}" y1="${y + 28}" x2="${RX}" y2="${y + 28}" stroke="#90A4AE" stroke-width="1.5"/>` + box(RX, RW, 56, L.col, 1, attr) +
        (() => { const [tt, tw] = bqTag(RX + 13, y + 16, VT[vi++]); return tt + avTx(RX + 13 + tw, y + 16, fit(L.lab, RW - 46 - tw, 12, 1), { s: 12, b: 1 }); })() +
        avTx(RX + 13, y + 31, fit([L.sub, bqWhen(d)].filter(Boolean).join(" · "), RW - (L.sub ? 44 : 24), 10.5), { s: 10.5, c: "#546E7A" }) +
        avTx(RX + 13, y + 49, fit(bqAmt(d, R.tout), RW - 80, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" }) + (L.tag ? avTx(RX + RW - 8, y + 49, L.tag, { s: 10.5, b: 1, a: "end", c: L.tc }) : "") + bqBadge(RX + RW - 14, y + 14, d) + `</g>`;
      y += 62;
    }
    if (DS.length) s += `<line x1="${LX}" y1="${y0 - 6}" x2="${LX}" y2="${lm}" stroke="#90A4AE" stroke-width="1.5"/>`;
    y += 4;
  }
  return `<svg width="${W}" height="${y + 4}" viewBox="0 0 ${W} ${y + 4}" font-family="${AV_FONT}">${s}</svg>`;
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
function bqPartRows(R, o) {                                               // 3 บรรทัดในกล่องถัง : คงเหลือเดิม / บริจาค (ไล่มา) / ปะปน = ยอด + % ของถัง (ผู้ใช้สั่ง 11 ธ.ค. 69)
  return [[BQ_C.bal, "คงเหลือเดิม", R.B0, o.bal, ""], [R.hop === 1 ? BQ_C.don : BQ_C.prv, R.hop === 1 ? "บริจาค" : "ไล่มา", R.tin, 1, ` · ${fmt0(R.arr.length)} ${R.hop === 1 ? "กรรม" : "ครั้ง"}`], [BQ_C.mix, "ปะปน", R.mixAll, o.mix, ` · ${fmt0(R.mixAllN)} ครั้ง`]]
    .map(([c, l, v, on, n]) => `<tspan fill="${on ? c : "#B0BEC5"}" font-weight="700">■</tspan><tspan fill="${on ? "#263238" : "#9aa3ad"}"> ${l} ${bqMx(v)}${n} · ${on ? bqPct(on === 1 && l === "ปะปน" ? R.mix : v, R.pool) + "%" : "ไม่นับ"}</tspan>`);
}
function bqDonPill(x, y, amt, n, side) {                                 // ป้ายเหลือง ยอดรวมเงินบริจาค (ตัวเลขตามปุ่ม เต็ม / ย่อ) ; side = วางขวาของจุด x
  const t = `บริจาค ${M(amt)} (${fmt0(n)} กรรม)`, w = (typeof susW === "function" ? susW(t, 11.5, 1) : t.length * 6.4) + 18, x0 = side ? x + 10 : x - w / 2;
  return `<g><rect x="${x0}" y="${y - 10}" width="${w}" height="20" rx="10" fill="#FFD403" stroke="#E0A800"/><text x="${x0 + w / 2}" y="${y + 4.5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3E2723">${esc(t)}</text></g>`;
}
const BQ_ACTL = 6;                                                       // จำนวนกรรมที่เขียนในกล่องผู้โอน (ที่เหลือ = "+ อีก n กรรม" ; กดกล่อง = ครบทุกกรรม)
function bqSenders(D) {                                                  // ที่มาเงินบริจาค เรียงกรรม : 1 กล่อง = ผู้โอน 1 ราย ใน 1 เหตุการณ์ (เหตุการณ์เรียงตามเลขครั้ง 1 – สุดท้าย ผู้ใช้สั่ง 12 ธ.ค. 69 แล้วเรียงตามกรรมแรก)
  const M_ = new Map();
  for (const a of D.acts) { const no = a.cp ? a.cp.no : 0, k = no + "|" + (a.ci != null && a.ci >= 0 ? "c" + a.ci : "u" + a.n); let g = M_.get(k); if (!g) M_.set(k, (g = { k, no, name: a.N[0], sub: a.N[1], acts: [], amt: 0 })); g.acts.push(a); g.amt += a.amt; }
  return [...M_.values()].sort((x, y) => (x.no || 1e9) - (y.no || 1e9) || x.acts[0].n - y.acts[0].n);
}
// เหตุการณ์ที่เปิดรับของกรรมที่เลือก (ผู้ใช้สั่ง 12 ธ.ค. 69 "แสดงเหตุการณ์ที่เปิดรับบริจาคด้วย บอกห้วงเวลา") : ห้วงเปิดรับ = ข้อความ / สลิปในไลน์ ; ห้วงที่นับเงิน = ถึงก่อนวันที่พบเรื่องถัดไป
const bqDr = (a, b) => (!a ? "" : !b || a === b ? dtD(a) : a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8, 10)}–${dtD(b)}` : `${dtD(a)} – ${dtD(b)}`);
function bqEvents(D) {
  const M_ = new Map(), SC = avScopes();
  for (const a of D.acts) { const no = a.cp ? a.cp.no : 0; let e = M_.get(no); if (!e) { const c = a.cp, w = SC.find((x) => x.k === "c" + no), t = c ? (DB.rel && DB.rel.cases && DB.rel.cases[no]) || c.title : "ไม่อยู่ในช่วงเปิดรับ"; M_.set(no, (e = { no, t, title: c ? c.title : "", d: c ? bqDr(c.a, c.b) : "", w: w ? bqDr(w.a, w.b) : "", wb: w ? w.b : "", n: 0, v: 0 })); } e.n++; e.v += a.amt; }
  return [...M_.values()].sort((x, y) => (x.no || 1e9) - (y.no || 1e9));
}
const bqEvA = (e) => (e.no ? ` class="bqev" data-bqev="${e.no}" style="cursor:pointer"` : "");
const bqActL = (a) => `(${a.n}) ${avD(a.t, a.i)} · ${bqMx(a.amt)}${a.ln && AV_CHK[a.ln[7]] ? " " + AV_CHK[a.ln[7]][0] : ""}`;
function bqFlow(T, D) {                                                 // ผังแนวนอน : เส้นมุมฉากแบบบัส (แบบผังอื่นในหน้านี้) ตัวเลขไม่อยู่บนเส้น ; ตัวอักษรน้อยที่สุด
  const o = BQ_OPT.find((x) => x.k === BQS.o), CW = 344, CW0 = 252, GAP0 = 90, GAP = 110, BH = 70, VG = 12, X0 = 10, LH = 14, EW = 216, EG = 44, EX = X0 + EW + EG;   // EW = คอลัมน์เหตุการณ์ที่เปิดรับ (ซ้ายสุด)
  const R0 = T.nodes[0], SD = bqSenders(D), T_ = (x, y, t, z) => avTx(x, y, t, z), fit = (t, w, px, b) => avCut(String(t || ""), w, px, b);
  const cx = (h) => (h === 0 ? EX : EX + CW0 + GAP0 + (h - 1) * (CW + GAP));
  const cols = [[]];
  for (const g of SD) { const n = Math.min(g.acts.length, BQ_ACTL) + (g.acts.length > BQ_ACTL ? 1 : 0); cols[0].push({ kind: "snd", g, h: 34 + n * LH + 6, col: BQ_C.don, on: 1 }); }
  cols[0].push({ kind: "src", lab: "ยอดคงเหลือเดิม", amt: R0.B0, col: BQ_C.bal, on: o.bal, h: 28 });
  cols[0].push({ kind: "src", lab: "เงินปะปน", cn: ` · ${fmt0(R0.mixAllN)} ครั้ง`, amt: R0.mixAll, col: BQ_C.mix, on: o.mix, h: 28 });
  const nodeOf = new Map(T.nodes.map((n) => [n.hop + ":" + n.ai, n])), placed = new Set();
  cols[1] = [{ kind: "node", R: R0, h: bqNodeHt(T, R0) }]; placed.add(R0.id);
  for (let h = 1; cols[h] && cols[h].length; h++) {
    const nx = [];
    for (const b of cols[h]) { if (b.kind !== "node") continue; b.ch = [];
      for (const d of bqDests(b.R)) { if (d.kind === "kid") { const ch = nodeOf.get(b.R.hop + 1 + ":" + d.ai); if (!ch) continue; if (placed.has(ch.id)) continue; placed.add(ch.id); const nb = { kind: "node", R: ch, h: bqNodeHt(T, ch), d }; nx.push(nb); b.ch.push(nb); }
        else { const eb = { kind: "end", d, R: b.R, h: bqEndH(d, BH) }; nx.push(eb); b.ch.push(eb); } } }
    if (nx.length) cols[h + 1] = nx;
  }
  const EV = bqEvents(D).map((e) => ({ e, x: X0, y: 0, h: 82, a: 0, b: 0, B: [] })), evOf = new Map(EV.map((x) => [x.e.no, x]));
  let y = 30, lastNo = null; for (const b of cols[0]) { const ev = b.kind === "snd" ? evOf.get(b.g.no) : null, no = ev ? ev.e.no : null;
    if (no !== lastNo && lastNo !== null) { const p = evOf.get(lastNo); y = Math.max(y, p.y + p.h + VG) + 10; }
    if (ev && no !== lastNo) ev.y = y; lastNo = no; b.x = cx(0); b.y = y; y += b.h + VG; if (ev) ev.B.push(b); }
  cols[1][0].x = cx(1); cols[1][0].y = 30;                                 // ถังแรกอยู่บนสุด (เดิมกึ่งกลางรายชื่อผู้โอน : เปิดมาไม่เห็นถัง + ผังสูงเกินจำเป็น)
  for (let h = 2; cols[h]; h++) { let yy = 30, cur = null;
    for (const b of cols[h]) { const par = cols[h - 1].find((p) => p.ch && p.ch.includes(b)); if (par && par !== cur) { yy = Math.max(yy, par.y); cur = par; } b.x = cx(h); b.y = yy; yy += b.h + VG; } }
  const W = cx(cols.length - 1) + CW + X0 + 6, Hh = Math.max(...cols.flat().map((b) => b.y + b.h), ...EV.map((v) => v.y + v.h)) + 12, mid = (b) => b.y + b.h / 2;
  { const all = cols.flatMap((C, h) => C.map((b) => [h, b])).sort((p, q) => p[0] - q[0] || p[1].y - q[1].y).map((x) => x[1]);
    const tg = bqDupTags(all.map((b) => (b.kind === "snd" ? bqKc(b.g.acts[0].ci) : b.kind === "node" ? bqKa(b.R.ai) : b.kind === "end" ? bqEndKey(b.d) : "")));
    all.forEach((b, k) => { b.tag = tg[k]; }); }
  let e = "", s = "";
  cols.forEach((C, h) => { s += T_(cx(h), 16, h === 0 ? "ที่มาของเงิน (เรียงกรรม)" : h === 1 ? "ทอดที่ 1 · บัญชีที่รับเงินบริจาค" : `ทอดที่ ${h} · ผู้รับเงินจากทอดที่ ${h - 1}`, { s: 12.5, b: 1, c: "#00264D" }); });
  s += T_(X0, 16, "เหตุการณ์ที่เปิดรับ · ห้วงเวลา", { s: 12.5, b: 1, c: "#00264D" });
  for (const v of EV) { const m = v.y + 24, ys = v.B.map((b) => b.y + 16), bx = X0 + EW + 16, E_ = v.e;   // เหตุการณ์ → ผู้โอนของเหตุการณ์นั้น (เส้นมุมฉาก)
    e += `<path d="M${X0 + EW},${m} H${bx} M${bx},${Math.min(m, ...ys)} V${Math.max(m, ...ys)}${ys.map((q) => ` M${bx},${q} H${EX - 8}`).join("")}" stroke="#EF6C00" stroke-width="2" fill="none"/>` + ys.map((q) => avArr(EX - 1, q, "#EF6C00")).join("");
    s += `<g${bqEvA(E_)}><title>${esc(E_.title)}</title><rect x="${X0}" y="${v.y}" width="${EW}" height="${v.h}" rx="9" fill="#FFE0B2" stroke="#EF6C00" stroke-width="1.8"/>` + T_(X0 + 12, v.y + 19, fit((E_.no ? `ครั้งที่ ${E_.no} ` : "") + E_.t, EW - 22, 12.5, 1), { s: 12.5, b: 1 }) + T_(X0 + 12, v.y + 36, fit(E_.d ? `เปิดรับ ${E_.d}` : "", EW - 22, 11.5, 1), { s: 11.5, b: 1, c: "#5D4037" }) + T_(X0 + 12, v.y + 52, fit(E_.wb ? `นับเงินถึง ${dtD(E_.wb)}` : "", EW - 22, 10.5), { s: 10.5, c: "#6D4C41" }) + T_(X0 + 12, v.y + 71, `${fmt0(E_.n)} กรรม · ${bqMx(E_.v)}`, { s: 12, b: 1, c: "#BF360C" }) + `</g>`; }
  const lab = (x, yy, t, c) => `<text x="${x}" y="${yy}" font-size="11" font-weight="700" fill="${c || "#374151"}" stroke="#fff" stroke-width="3.5" paint-order="stroke">${esc(t)}</text>`;
  const nb0 = cols[1][0], bxL = nb0.x - 30, my0 = mid(nb0), ys0 = cols[0].map((b) => mid(b));
  e += `<path d="M${bxL},${Math.min(my0, ...ys0)} V${Math.max(my0, ...ys0)}" stroke="${AV_IN}" stroke-width="2.2" fill="none"/><path d="M${bxL},${my0} H${nb0.x - 9}" stroke="${AV_IN}" stroke-width="2.4" fill="none"/>` + avArr(nb0.x - 1, my0, AV_IN);
  for (const b of cols[0]) { const yy = mid(b), c = b.on ? b.col : BQ_C.off; e += `<path d="M${b.x + CW0},${yy} H${bxL}" stroke="${c}" stroke-width="2.2" fill="none"${b.on ? "" : ` stroke-dasharray="6 4"`}/><circle cx="${bxL}" cy="${yy}" r="3" fill="${b.on ? AV_IN : BQ_C.off}"/>`; }

  for (let h = 1; cols[h]; h++) for (const b of cols[h]) { if (b.kind !== "node" || !b.ch || !b.ch.length) continue;
    const bx = b.x + CW + 22, py = mid(b), ky = b.ch.map((c) => mid(c));
    e += `<path d="M${b.x + CW},${py} H${bx}" stroke="#00264D" stroke-width="2.2" fill="none"/><path d="M${bx},${Math.min(py, ...ky)} V${Math.max(py, ...ky)}" stroke="#00264D" stroke-width="2.2" fill="none"/>`;
    for (const c of b.ch) { const yy = mid(c), col = c.kind === "node" ? BQ_C.prv : "#00264D"; e += `<path d="M${bx},${yy} H${c.x - 9}" stroke="${col}" stroke-width="${c.kind === "node" ? 3 : 1.8}" fill="none"/>` + avArr(c.x - 1, yy, col);
 } }
  const frame = (b, col, on, attr, w) => `<g${attr || ""}><rect x="${b.x}" y="${b.y}" width="${w || CW}" height="${b.h}" rx="8" fill="${on ? "#fff" : "#F5F7F9"}" stroke="${on ? col : BQ_C.off}" stroke-width="${on ? 1.8 : 1}"${on ? "" : ` stroke-dasharray="5 3"`}/><rect x="${b.x}" y="${b.y}" width="8" height="${b.h}" rx="3" fill="${on ? col : BQ_C.off}"/>`;
  for (const b of cols[0]) {
    if (b.kind === "snd") { const g = b.g, A = g.acts.slice(0, BQ_ACTL);
      s += frame(b, b.col, 1, ` class="bqs" data-bqs="${esc(g.k)}" style="cursor:pointer"`, CW0) + (() => { const [tt, tw] = bqTag(b.x + 15, b.y + 16, b.tag); return tt + T_(b.x + 15 + tw, b.y + 16, fit(g.name, CW0 - 24 - tw, 12, 1), { s: 12, b: 1 }); })() + T_(b.x + 15, b.y + 30, fit(g.sub, CW0 - 42, 10.5), { s: 10.5, c: "#546E7A" });
      A.forEach((a, k) => { s += T_(b.x + 15, b.y + 45 + k * LH, fit(bqActL(a), CW0 - 24, 11), { s: 11, c: "#5D4037" }); });
      if (g.acts.length > BQ_ACTL) s += T_(b.x + 15, b.y + 45 + A.length * LH, `+ อีก ${fmt0(g.acts.length - BQ_ACTL)} กรรม`, { s: 11, b: 1, c: "#1565C0" });
      s += `</g>`; continue; }
    s += frame(b, b.col, b.on, "", CW0) + T_(b.x + 15, b.y + 18, fit(`${b.lab} · ${bqMx(b.amt)}${b.cn || ""}${b.on ? ` · ${bqPct(b.amt, R0.pool)}%` : " · ไม่นับ"}`, CW0 - 24, 11.5, 1), { s: 11.5, b: 1, c: b.on ? "#1f2937" : "#9aa3ad" }) + `</g>`;
  }
  for (let h = 1; cols[h]; h++) for (const b of cols[h]) {
    if (b.kind === "node") { s += bqNodeSvg(T, b.R, o, b.x, b.y, CW, b.tag); continue; }
    const d = b.d, L = bqEndL(d);
    if (d.end === "more" || d.end === "less") { s += bqMoreSvg(b.x, b.y, CW, b.h, d, b.R); continue; }
    s += frame(b, L.col, 1, ` class="bqd" data-bqd="${d.rid}|${d.k}" style="cursor:pointer"`) + (() => { const [tt, tw] = bqTag(b.x + 15, b.y + 17, b.tag); return tt + T_(b.x + 15 + tw, b.y + 17, fit(L.lab, CW - 50 - tw, 12, 1), { s: 12, b: 1 }); })() +
      T_(b.x + 15, b.y + 31, fit(L.sub, CW - 42, 10.5), { s: 10.5, c: "#546E7A" }) + T_(b.x + 15, b.y + 45, fit(bqWhen(d), CW - 26, 10.5), { s: 10.5, c: "#546E7A" }) +
      T_(b.x + 15, b.y + 62, fit(bqAmt(d, b.R.tout), CW - 80, 11.5, 1), { s: 11.5, b: 1, c: "#00264D" }) + (L.tag ? T_(b.x + CW - 8, b.y + 62, L.tag, { s: 10.5, b: 1, a: "end", c: L.tc }) : "") + bqBadge(b.x + CW - 14, b.y + 14, d) + `</g>`;
  }
  return `<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" font-family="${AV_FONT}">${e}${s}</svg>`;
}
function bqEvModal(no) {                                                 // กดเหตุการณ์ = ข้อความเปิดรับในไลน์ + ห้วงเวลา + กรรมของเหตุการณ์
  const D = bqData(), A = D.acts.filter((a) => a.cp && a.cp.no === no), e = bqEvents(D).find((x) => x.no === no); if (!e || !A.length) return; const c = A[0].cp;
  openModal(`<div class="modal-h"><h3>ครั้งที่ ${no} ${esc(c.title || "")}</h3><button class="ibx" data-close title="ปิด">✕</button></div><p><b>เปิดรับ</b> ${esc(e.d)} (ข้อความ / สลิปในไลน์กลุ่ม) · <b>ห้วงที่นับเงิน</b> ${esc(e.w)} · ${fmt0(e.n)} กรรม · ${avB(e.v)} บาท</p>${c.msg ? `<details class="acc"><summary>ข้อความเปิดรับ</summary><p>${esc(c.msg)}</p></details>` : ""}<div id="bqSm"></div>`, "wide xw");
  xtMount($("#bqSm"), { id: "avbqe", title: "กรรมฉ้อโกงของเหตุการณ์นี้", rows: A, sort0: [[0, 0]], xl: () => ["ไล่กรรมแบบถังเงิน เหตุการณ์", "ครั้งที่ " + no],
    cols: [["กรรมที่", (a) => a.n, "n", (a) => `<b>(${a.n})</b>`], ["วันเวลา", (a) => tlIso(a.t, a.i), "d", (a) => esc(avDT(a.t, a.i))], ["ผู้โอน", (a) => `${a.N[0]} ${a.N[1]}`, "t", (a) => `<b>${esc(a.N[0])}</b> <small class="muted">${esc(a.N[1])}</small>`], ["ยอดเงิน", (a) => a.amt, "a", (a) => `<span class="amt-in">${avB(a.amt)}</span>`]],
    rowAttr: (a) => `data-avti="${a.i}" class="click"`, lims: [100, 0] });
  $("#modalBox").onclick = (ev) => { if (ev.target.closest("[data-close]")) { $("#modal").hidden = true; return; } const t = ev.target.closest("[data-avti]"); if (t) txModal(+t.dataset.avti); };
}
function bqSendModal(k) {                                                // กดกล่องผู้โอน = ทุกกรรมของผู้โอนรายนั้น
  const g = bqSenders(bqData()).find((x) => x.k === k); if (!g) return;
  openModal(`<div class="modal-h"><h3>${esc(g.name)} <small>${esc(g.sub || "")}</small></h3><button class="ibx" data-close title="ปิด">✕</button></div><p class="muted">${fmt0(g.acts.length)} กรรม · ${avB(g.amt)} บาท</p><div id="bqSm"></div>`, "wide xw");
  xtMount($("#bqSm"), { id: "avbqs", title: "กรรมฉ้อโกง (ผู้บริจาคโอนเข้า)", rows: g.acts, sort0: [[0, 0]], xl: () => ["ไล่กรรมแบบถังเงิน ผู้โอน", g.name],
    cols: [["กรรมที่", (a) => a.n, "n", (a) => `<b>(${a.n})</b>`], ["วันเวลา", (a) => tlIso(a.t, a.i), "d", (a) => esc(avDT(a.t, a.i))], ["ยอดเงิน", (a) => a.amt, "a", (a) => `<span class="amt-in">${avB(a.amt)}</span>`],
      ["ครั้งที่เปิดรับ", (a) => (a.cp ? "ครั้งที่ " + a.cp.no : ""), "t"], ["ตรวจชื่อ", (a) => (a.ln && AV_CHK[a.ln[7]] ? AV_CHK[a.ln[7]][1] : ""), "t"]],
    rowAttr: (a) => `data-avti="${a.i}" class="click"`, lims: [100, 0] });
  $("#modalBox").onclick = (e) => { if (e.target.closest("[data-close]")) { $("#modal").hidden = true; return; } const t = e.target.closest("[data-avti]"); if (t) txModal(+t.dataset.avti); };
}
function bqTl(T, R) {                                                   // ถังเงินตามเวลา : แท่งขึ้น = เงินเข้าถัง แท่งลง = เงินออก เส้น = เงินในถัง
  const X = bqIdx(), L = X.BY[R.ai], o = BQ_OPT.find((x) => x.k === BQS.o);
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
  const lg = [[R.hop === 1 ? BQ_C.don : BQ_C.prv, R.hop === 1 ? "บริจาค" : "ไล่มา"], [BQ_C.mix, "ปะปน (นับ)"], [BQ_OUT, "ออก (นับ)"], ["#E0E0E0", "ไม่นับ"]];
  lg.forEach((g, k) => { s += `<rect x="${pl + k * 82}" y="2" width="10" height="10" fill="${g[0]}"/>` + avTx(pl + k * 82 + 14, 11, g[1], { s: 10.5, c: "#374151" }); });
  s += avTx(Wd - pr, 11, "- - เงินในถัง (เส้นประ สเกลจริง)", { s: 11, a: "end", c: "#2E7D32" }) + avTx(pl + 4 * 82 + 6, 11, "ความสูงแท่งย่อสเกล ยอดเล็กยังเห็น — ยอดจริงดูในตาราง", { s: 10, c: "#90A4AE" }) + avTx(4, 30, "เงินเข้าถัง ↑", { s: 11, c: "#6b7280" }) + avTx(4, mid + 40, "เงินออก ↓", { s: 11, c: "#6b7280" });
  return { svg: `<svg width="${Wd}" height="${Hh}" viewBox="0 0 ${Wd} ${Hh}" font-family="${AV_FONT}">${s}</svg>`, rows };
}
function avBqH(box) {
  const D = bqData();
  if (!D.acts.length) return `<div class="card"><p class="muted">ยังไม่มีกรรมในเหตุการณ์ที่เลือก — กดปุ่ม เหตุการณ์ หรือแท็บ เลือกรายกรรม</p></div>`;
  const o = BQ_OPT.find((x) => x.k === BQS.o) || BQ_OPT[0], T = D.R[o.k], R0 = T.nodes[0];
  if (BQS.sel < 0 || !T.nodes.some((n) => n.ai === BQS.sel)) BQS.sel = AKV.ai;
  const cards = BQ_OPT.map((x) => { const t = D.R[x.k], r = t.nodes[0], hops = new Set(t.nodes.map((n) => n.hop)).size;
    return `<button type="button" class="bqopt${x.k === o.k ? " on" : ""}" data-bqo="${x.k}">${bqIcon(x)}<span class="bqot"><b>${x.t}</b>${x.k === 1 ? `<i class="bqbd">ค่าเริ่มต้น</i>` : ""}<small>${x.s}</small><small>ในถัง <b>${M(r.pool)}</b> → ออก <b>${M(r.tout)}</b> · ${fmt0(r.take.length)} ครั้ง · ${hops} ทอด</small></span></button>`; }).join("");
  const es = {}; for (const e of T.ends) es[e.end] = (es[e.end] || 0) + e.amt;
  const evl = `<span class="bqevs">${bqEvents(D).map((e) => `<button type="button" class="bqevc"${e.no ? ` data-bqev="${e.no}"` : " disabled"} title="${esc(e.title)}"><b>${e.no ? `ครั้งที่ ${e.no} ` : ""}${esc(e.t)}</b><small>${esc(e.d)} · ${fmt0(e.n)} กรรม · ${bqMx(e.v)}</small></button>`).join("")}</span>`;
  const FS = !!(box && box.classList && box.classList.contains("bqfs"));
  const pill = (a, b, c) => `<div class="bqpl"${c ? ` style="--c:${c}"` : ""}><small>${a}</small><b>${b}</b></div>`;
  const RS = T.nodes.find((n) => n.ai === BQS.sel) || R0, TL = bqTl(T, RS), VV = avVOn(), VB = window.innerWidth < 760 || AKV.cv ? `<button class="chip avcv" data-avcv title="สลับผัง แนวตั้ง (พอดีจอ) / แนวนอน (เลื่อนซ้าย-ขวา)">${VV ? "แนวนอน" : "แนวตั้ง"}</button>` : "";
  const tri = (c, t, tc) => `<svg width="16" height="15" viewBox="0 0 16 15"><path d="M8,1 L15,14 L1,14 Z" fill="${c}" stroke="#fff" stroke-width="1"/><text x="8" y="12.5" text-anchor="middle" font-size="9" font-weight="800" fill="${tc || "#fff"}">${t}</text></svg>`, sq = (c) => `<b class="bqsq" style="background:${c}"></b>`;
  const how = `<div class="bqhow"><span>${bqIcon({ bal: 0, mix: 0 }, 22, 24)} เงินเข้าถัง</span><i>→</i><span><b class="bqbars"></b> จ่ายออกตามเวลา เต็มรายการ</span><i>→</i><span>ถังหมด = หยุด</span><i>→</i><span>${sq(BQ_C.prv)} ผู้รับมี statement = ถังใหม่</span><button type="button" class="chip sm czg${BQS.lg ? " on" : ""}" data-bqlg title="คำอธิบายสีและสัญลักษณ์ในผัง">สัญลักษณ์ ${BQS.lg ? "▴" : "▾"}</button></div>
    <div class="bqhow bqleg"${BQS.lg || FS ? "" : " hidden"}><span>${sq(BQ_C.bal)}คงเหลือเดิม</span><span>${sq(BQ_C.don)}บริจาค</span><span>${sq(BQ_C.prv)}ไล่มา</span><span>${sq(BQ_C.mix)}ปะปน</span><span>${tri("#FBC02D", "!", "#3E2723")}ยังไม่ขอ statement</span><span>${tri("#F57C00", "!")}ขอแล้ว รอผล</span><span>${tri("#00897B", "✓")}ได้แล้ว รอนำเข้า</span><span>${tri(BQ_NCV, "!")}statement ขาดช่วง</span><span><b class="bqtg">1/2</b>บัญชีเดียวกันหลายกล่อง</span><span>✓ ชื่อตรงกับไลน์ · ⚠ ต้องตรวจทานชื่อ</span><span>ยอด · ครั้ง · % = ส่วนของเงินที่ออกจากถังนั้น</span></div>`;
  const info = "ถัง = เงินที่นับในบัญชีหนึ่ง (แบบ 1 คงเหลือเดิม + บริจาค + ปะปน / 2 บริจาคอย่างเดียว / 3 บริจาค + ปะปน / 4 บริจาค + คงเหลือเดิม) · เงินออกนับเต็มรายการตามเวลา ตั้งแต่เงินก้อนแรกของถังเข้า จนเงินในถังหมด (รายการสุดท้ายเกินได้ 1 รายการ) · ยอดคงเหลือเดิม = ยอดในบัญชีก่อนเงินก้อนแรกของถังเข้า · เงินปะปน = เงินเข้าอื่นของบัญชีในห้วงเดียวกัน (ทอดแรก = ห้วงเปิดรับของเรื่องที่เลือก / ทอดถัดไป = ตั้งแต่รับก้อนแรกถึงก้อนสุดท้ายจากทอดก่อน) · กล่องปลายทางเรียงตามยอดเงินมากไปน้อย (ถังที่ไล่ต่อได้อยู่บนสุด ; สลับเป็นตามวันเวลาโอนครั้งแรกได้ ; กล่องเล็กเกิน 7 ราย รวมเป็น อีก n ปลายทาง ไว้ท้าย — กดกล่องนั้น = แสดงเพิ่มทีละ 10 · แสดงทั้งหมด · หุบ ; ปุ่มบนหัวผัง ขยายทั้งหมด / หุบทั้งหมด ; รวมชื่อเดียวกัน = คู่โอนชื่อเดียวกันหลายบัญชีเป็นกล่องเดียว (รวมจากชื่อ ยังไม่ยืนยันว่าเป็นคนเดียวกัน ; ถังที่มี statement ยังแยกรายบัญชี)) · % ในกล่องบัญชี = สัดส่วนแต่ละส่วนในถัง (สีตามคำอธิบายสี) / % ในกล่องปลายทาง = สัดส่วนของเงินที่ออกจากถังนั้น · สามเหลี่ยมมุมกล่อง = สถานะ statement ของบัญชีปลายทาง (กด = เพิ่มเข้ารายการขอ statement) · ยอดในผังเป็นยอดย่อ ยอดเต็มอยู่ในตาราง / Excel · ผู้รับที่มี statement ครอบคลุมเวลานั้นไล่ต่อเป็นทอดถัดไป · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน · กล่องเหตุการณ์ : เปิดรับ = วันที่ตามข้อความ / สลิปในไลน์กลุ่ม ; นับเงินถึง = วันก่อนพบเรื่องถัดไป (ห้วงที่ใช้นับเงินปะปน) · ซูม : ปุ่ม − / + / พอดีกว้าง / พอดีจอ หรือกด Ctrl แล้วหมุนล้อเมาส์ ลากพื้นที่ผัง = เลื่อน ; พิมพ์ใหญ่ = ตั้งขนาดกระดาษหรือม้วนยาวไม่จำกัด ระบบย่อ-ขยายให้พอดี (ใช้ Chrome / Edge บนคอมพิวเตอร์)";
  return `<div class="card avkbox bqw">
    <div class="avkst avnst"><b>ไล่กรรมแบบถังเงิน</b><span class="muted">${fmt0(D.acts.length)} กรรม · ${fmt0(D.nos.filter(Boolean).length)} เหตุการณ์</span>${infoI(info)}<span class="avnsr"><button type="button" class="chip sm czg" data-bqso="${BQS.so === "a" ? "d" : "a"}" title="เรียงกล่องปลายทาง${BQS.so === "a" ? "ตามยอดเงิน" : "ตามวันเวลา"} — กด = สลับเป็น${BQS.so === "a" ? "ตามวันเวลา" : "ตามยอดเงิน"}">⇅ ${BQS.so === "a" ? "ยอดเงิน" : "วันเวลา"}</button><button type="button" class="chip sm czg${BQS.gn ? " on" : ""}" data-bqgn="${BQS.gn ? 0 : 1}" title="รวมคู่โอนชื่อเดียวกันหลายบัญชีเป็นกล่องเดียว (รวมจากชื่อ — ยังไม่ยืนยันว่าเป็นคนเดียวกัน) — กด = เปิด / ปิด">รวมชื่อ</button><span class="seg bqfso" title="แบบการนับ">${BQ_OPT.map((x) => `<button class="chip sm${x.k === o.k ? " on" : ""}" data-bqo="${x.k}" title="${esc(x.t)}">แบบ ${x.k}</button>`).join("")}</span>${typeof czTools === "function" ? czTools(BQS, { fs: FS, png: 'data-bqpng="1"', more: `<button type="button"${BQS.dall && !Object.keys(BQS.dn).length ? ' class="on"' : ""} data-bqma="all">ขยายปลายทางทั้งหมด</button><button type="button" data-bqma="none">หุบปลายทางทั้งหมด</button>${window.innerWidth < 760 || AKV.cv ? `<button type="button" data-avcv>ผัง${VV ? "แนวนอน" : "แนวตั้ง"}</button>` : ""}<button type="button" data-bqx>Excel ครบทุกรายการ</button><i></i>` }) : ""}</span></div>
    <div class="bqevr">${evl}</div><div class="bqopts">${cards}</div>${how}
    ${RS !== R0 ? `<div class="bqsel">ตัวเลขของถัง <b>${esc(DB.accounts[RS.ai].name || "")}</b> ${esc(bqAccL(RS.ai))} · ทอดที่ ${RS.hop}<button type="button" class="chip sm" data-bqn="${R0.ai}">✕ กลับถังแรก</button></div>` : ""}<div class="bqpls">${pill("ยอดคงเหลือเดิม", bqMx(RS.B0) + (o.bal ? ` · ${bqPct(RS.B0, RS.pool)}%` : " (ไม่นับ)"), BQ_C.bal)}${pill(RS.hop === 1 ? `เงินบริจาคตามไลน์ (${fmt0(D.acts.length)} กรรม)` : `เงินที่ไล่มา (${fmt0(RS.arr.length)} รายการ)`, `${bqMx(RS.tin)} · ${bqPct(RS.tin, RS.pool)}%`, RS.hop === 1 ? BQ_C.don : BQ_C.prv)}${pill(`เงินปะปน (${fmt0(RS.mixAllN)})`, bqMx(RS.mixAll) + (o.mix ? ` · ${bqPct(RS.mix, RS.pool)}%` : " (ไม่นับ)"), BQ_C.mix)}${pill(RS.hop === 1 ? "ในถังทอดแรก" : `ในถัง (ทอด ${RS.hop})`, bqMx(RS.pool))}${pill(`${RS.hop === 1 ? "ออกจากบัญชีที่วิเคราะห์" : "ออกจากถังนี้"} (${fmt0(RS.take.length)})`, bqMx(RS.tout))}${bqFrom(T, RS).map((f) => pill(`รับจากถัง ${f.name}`, `${nf(f.pct, 1)}% ของยอดที่โอนออก`, BQ_C.prv)).join("")}${pill("ถึงบัญชีที่ยังไม่มี statement (ทุกทอด)", bqMx(es.nost || 0))}${pill("statement ไม่ครอบคลุม (ทุกทอด)", bqMx(es.ncov || 0))}${pill("ถอนเงินสด (ทุกทอด)", bqMx(es.cash || 0))}${window.ppBtn ? ppBtn([DB.accounts[RS.ai].name], DB.accounts[RS.ai].acc) : ""}</div>
    <div class="avkch1 bqfl${VV ? " avkv" : ""}">${VV ? bqFlowV(T, D, avVW(box)) : bqFlow(T, D)}</div></div>
  <div class="card avkbox bqw"><div class="avkst avnst"><b>ถังเงินของ ${esc(DB.accounts[RS.ai].name || "")} (${esc(bqAccL(RS.ai))}) ทอดที่ ${RS.hop} — ตามเวลา</b><span class="muted">กดกล่องบัญชีในผัง = ดูถังของบัญชีนั้น</span></div>
    <div class="bqtl">${TL.svg}</div><div id="bqTt"></div></div>
  <div class="card avkbox bqw"><div class="avkst avnst"><b>เทียบ 4 แบบ — ถังของ ${esc(DB.accounts[RS.ai].name || "")} ${esc(bqAccL(RS.ai))}</b><span class="muted">กดกล่องถังในผัง = เปลี่ยนตัวเลขในตารางนี้</span></div><div class="tblwrap"><table class="bqcmp"><tr><th>แบบ</th><th>ทอด</th><th class="n">ในถัง</th><th class="n">% ${RS.hop === 1 ? "เงินบริจาค" : "เงินที่ไล่มา"}ในถัง</th><th class="n">ออกจากถัง</th><th>เงินในถังหมด</th><th class="n">บัญชีที่ไล่ (ทุกทอด)</th><th class="n">ถึงบัญชีที่ยังไม่มี statement</th><th class="n">statement ไม่ครอบคลุม</th><th class="n">ถอนเงินสด</th></tr>${BQ_OPT.map((x) => { const t = D.R[x.k], r = t.nodes.find((n) => n.ai === RS.ai), e2 = {}; for (const e of t.ends) e2[e.end] = (e2[e.end] || 0) + e.amt;
      if (!r) return `<tr class="${x.k === o.k ? "on" : ""}" data-bqo="${x.k}"><td>${x.t}</td><td colspan="9" class="muted">แบบนี้ไม่ได้ไล่ถึงบัญชีนี้</td></tr>`;
      return `<tr class="${x.k === o.k ? "on" : ""}" data-bqo="${x.k}"><td>${x.t}</td><td>${r.hop}</td><td class="n">${avB(r.pool)}</td><td class="n">${bqPct(r.tin, r.pool)}%</td><td class="n">${avB(r.tout)} (${fmt0(r.take.length)})</td><td>${r.done ? (r.stopT != null ? esc(avD(DB.tx[r.stopT][1], r.stopT)) : "-") : "ยังเหลือ " + avB(r.rem)}</td><td class="n">${t.nodes.length}</td><td class="n">${avB(e2.nost || 0)}</td><td class="n">${avB(e2.ncov || 0)}</td><td class="n">${avB(e2.cash || 0)}</td></tr>`; }).join("")}</table></div></div>`;
}
const BQ_ENDS = { cash: "→ ถอนเงินสด", nost: "→ ยังไม่มี statement", back: "→ กลับบัญชีที่ไล่แล้ว", ncov: "→ statement ขาดช่วง", max: "→ ครบจำนวนทอด", nomatch: "→ ไม่พบรายการคู่" };   // ป้ายสั้นในตาราง (คำเต็มอยู่ใน Excel / ผัง)
function bqZoom() { if (typeof czMount === "function" && !BQS.z && $(".bqfl.avkv")) BQS.z = "w";   // ผังแนวตั้งบนจอแคบ = พอดีความกว้างตั้งแต่เปิด
  if (typeof czMount === "function") czMount($(".bqfl"), BQS, () => $("#avR .czt")); }
function bqPrint() {                                                    // พิมพ์ใหญ่ : ผังตามที่แสดงอยู่ + แถบคำอธิบายสี + เหตุการณ์
  const sv = $(".bqfl svg"); if (!sv || typeof cpOpen !== "function") return; const on = BQ_OPT.find((y) => y.k === BQS.o) || BQ_OPT[0];
  cpOpen({ svg: () => bqPngSvg(sv), file: (x) => fName(["ไล่กรรมแบบถังเงิน", on.t, avName()], x) });
}
function avBqMount() {                                                   // ตารางรายการของถัง : ผู้โอน → ผู้รับ · หมายเหตุ · เกจเงินในถัง (ผู้ใช้สั่ง 11 ธ.ค. 69 "คล้ายหน้าวิเคราะห์เส้นเงิน … เห็นเงินแบบเกจ")
  bqZoom();
  const host = $("#bqTt"); if (!host || typeof xtMount !== "function") return;
  const D = bqData(), T = D.R[BQS.o], RS = T && (T.nodes.find((n) => n.ai === BQS.sel) || T.nodes[0]); if (!RS) return;
  const o = BQ_OPT.find((x) => x.k === BQS.o) || BQ_OPT[0], TL = bqTl(T, RS), me = { nm: DB.accounts[RS.ai].name || "", ac: bqAccL(RS.ai), gc: "#00264D", me: 1 };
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
    const tip = `เงินในถังหลังรายการ ${avB(aft)} = คงเหลือเดิม ${avB(L.bal)} · ปะปน ${avB(L.mix)} · ${RS.hop === 1 ? "บริจาค" : "ไล่มา"} ${avB(L.inn)} (เต็มหลอด = ยอดสูงสุดของถัง ${avB(peak)})`;
    return `<div class="bqg${zero ? " z" : ""}" title="${esc(tip)}"><span class="bqgb">${seg("bal", BQ_C.bal)}${seg("mix", BQ_C.mix)}${seg("inn", inC)}${r.sub ? `<i class="bqgo" style="width:${pw(r.sub)}%"></i>` : ""}</span><b>${zero ? "ถังหมด" : avB(aft)}</b>${r.after < -0.005 ? `<small class="bqnoff">เกินถัง ${avB(-r.after)}</small>` : ""}</div>`; };
  const old = host.previousElementSibling; if (old && old.classList.contains("bqgl")) old.remove();
  host.insertAdjacentHTML("beforebegin", `<div class="bqgl"><b>เกจเงินในถัง (ชั้นน้ำสีเดียวกับถังในผัง)</b><span><i style="background:${BQ_C.bal}"></i>คงเหลือเดิม</span><span><i style="background:${BQ_C.mix}"></i>ปะปน</span><span><i style="background:${RS.hop === 1 ? BQ_C.don : BQ_C.prv}"></i>${RS.hop === 1 ? "บริจาค" : "ไล่มา"}</span><span><i class="bqga" style="background:#90A4AE"></i>ส่วนที่เข้ารายการนี้ (ขอบเข้ม)</span><span><i class="bqgo"></i>ส่วนที่ออกรายการนี้</span><span class="muted">เงินออกหักทุกชั้นตามสัดส่วน · เต็มหลอด = ยอดสูงสุดของถัง ${avB(peak)}</span><span class="bqmeK"><i></i>แถบเหลืองอ่อน = บัญชีของถังนี้</span></div>`);
  for (const r of rows) { r.dir = r.inn ? "ขาเข้า" : "ขาออก"; r.nt = r.nk ? NT[r.nk][0] : "ไม่นับ"; }
  const XS = xtS("avbq"), cntD = (v) => rows.filter((r) => r.dir === v).length, nts = [...new Set(rows.map((r) => r.nt))];
  const ntC = (v) => { const k = Object.keys(NT).find((x) => NT[x][0] === v); return k ? NT[k][1] : "#B0BEC5"; };
  const barX = `<span class="xtch bqfch">${["ขาเข้า", "ขาออก"].map((v) => `<button type="button" class="chip gchip" data-bqf="d|${v}" style="--c:${v === "ขาเข้า" ? "#1565C0" : "#B3261E"}"><span class="dot" style="background:${v === "ขาเข้า" ? "#1565C0" : "#B3261E"}"></span>${v} <b>${fmt0(cntD(v))}</b></button>`).join("")}<i class="bqfsep"></i>${nts.map((v) => `<button type="button" class="chip gchip" data-bqf="k|${esc(v)}" style="--c:${ntC(v)}"><span class="dot" style="background:${ntC(v)}"></span>${esc(v)} <b>${fmt0(rows.filter((r) => r.nt === v).length)}</b></button>`).join("")}</span>`;
  avBqMount._x = xtMount(host, { id: "avbq", title: "รายการของถังตามเวลา", ph: "ค้นหาชื่อ / เลขบัญชี / ยอด", rows, sort0: [[0, 1]], xlNoSum: true, barX,
    onUpdate: () => { host.querySelectorAll("[data-bqf]").forEach((b) => { const [k, v] = b.dataset.bqf.split("|"); b.classList.toggle("on", !!(XS.f[k] && XS.f[k].has(v))); }); },
    xl: () => ["ไล่กรรมแบบถังเงิน", o.t, `${me.nm} ${me.ac} ทอดที่ ${RS.hop}`],
    search: (r) => `${r.k} ${r.fr.nm} ${r.fr.ac} ${r.to.nm} ${r.to.ac} ${r.amt} ${r.iso} ${r.note}`,
    cols: [["วันเวลา", (r) => r.iso, "d", (r) => (r.i < 0 ? `<small class="muted">ก่อน</small> ` : "") + esc(avDT(r.t, r.i < 0 ? i00 : r.i))],
      ["เข้า / ออก", (r) => r.dir, "t", (r) => `<span class="bqdir ${r.inn ? "in" : "out"}${r.cnt ? "" : " off"}">${r.inn ? "↓ ขาเข้า" : "↑ ขาออก"}</span>`],
      ["ผู้โอน", (r) => r.fr.nm, "t", (r) => who(r.fr)], ["ผู้รับ", (r) => r.to.nm, "t", (r) => who(r.to)],
      ["ยอดเงิน", (r) => (r.inn ? r.amt : -r.amt), "a", (r) => `<span class="${r.cnt ? (r.inn ? "amt-in" : "amt-out") : "bqnoff"}">${r.inn ? "+" : "−"}${avB(r.amt)}</span>`],
      ["หมายเหตุ", (r) => r.nt + (r.note ? " · " + r.note : ""), "t", chip],
      ["เงินในถัง", (r) => r.after, "a", gauge],
      ["บัญชีผู้โอน", (r) => r.fr.ac, "t", null, "xl"], ["บัญชีผู้รับ", (r) => r.to.ac, "t", null, "xl"]],
    facets: [["d", "ขาเข้า / ขาออก", (r) => r.dir, null, true], ["k", "ประเภทหมายเหตุ", (r) => r.nt, null, true]], rowAttr: (r) => (r.i >= 0 ? `data-avfi="${r.i}" class="click${r.cnt ? "" : " bqoff"}"` : `class="bqb0${r.cnt ? "" : " bqoff"}"`), lims: [100, 300, 0] });
}
function bqDestModal(key) {
  const [rid, k] = key.split("|"), D = bqData(), T = D.R[BQS.o], R = T.nodes[+rid]; if (!R) return;
  const dd = k === "more" || k[0] === "p" ? bqDests(R).find((x) => x.k === k) : null, ks = new Set(dd ? dd.ks || [] : [k]);
  const ii = R.take.filter((tk) => tk.end && ks.has(tk.end === "cash" ? "cash" : tk.end + ":" + (tk.ci >= 0 ? tk.ci : "u")));
  const rows = ii.map((tk) => { const x = DB.tx[tk.i]; return { i: tk.i, t: x[1], iso: tlIso(x[1], tk.i), nm: bqCpN(x[4]), ac: bqCpA(x[4]), amt: x[3], before: tk.before, end: BQ_END[tk.end] || "" }; });
  openModal(`<div class="modal-h"><h3>เงินออกจากถัง ${esc(DB.accounts[R.ai].name || "")} <small>${esc(bqAccL(R.ai))} · ทอดที่ ${R.hop}</small></h3><button class="ibx" data-close title="ปิด">✕</button></div><p class="muted">${fmt0(rows.length)} รายการ · ${avB(rows.reduce((t, r) => t + r.amt, 0))} บาท</p><div id="bqDm"></div>`, "wide xw");
  xtMount($("#bqDm"), { id: "avbqd", title: "เงินออกจากถัง", rows, sort0: [[0, 1]], xl: () => ["ไล่กรรมแบบถังเงิน รายการของปลายทาง", bqAccL(R.ai)],
    cols: [["วันเวลา", (r) => r.iso, "d", (r) => esc(avDT(r.t, r.i))], ["ไปที่", (r) => r.nm, "t", (r) => `<b>${esc(r.nm)}</b> <small class="muted">${esc(r.ac)}</small>`], ["ยอดเงิน", (r) => r.amt, "a", (r) => avB(r.amt)], ["เงินในถังก่อนรายการ", (r) => r.before, "a", (r) => avB(r.before)], ["จบสาย", (r) => r.end, "t"]],
    rowAttr: (r) => `data-avti="${r.i}" class="click"`, lims: [100, 0] });
  $("#modalBox").onclick = (e) => { if (e.target.closest("[data-close]")) { $("#modal").hidden = true; return; } const t = e.target.closest("[data-avti]"); if (t) txModal(+t.dataset.avti); };
}
function bqStmS(d) {                                                    // สถานะ statement ของปลายทาง (ข้อความในตาราง / Excel)
  if (d.kind === "kid") return "มี statement — ไล่ต่อทอดถัดไป";
  if (d.end === "cash") return "ถอนเงินสด"; if (d.end === "ncov") return "มี statement แต่ไม่ครอบคลุมช่วงนี้ (ต้องขอเพิ่ม)"; if (d.end === "back") return "กลับเข้าบัญชีที่ไล่แล้ว";
  const c = d.ci != null && d.ci >= 0 ? DB.cps[d.ci] : null; if (!c) return "ไม่ระบุคู่โอน"; if (/x/i.test(c[0])) return "เลขบัญชีไม่เต็ม (statement พิมพ์เลขท้าย)";
  const st = typeof stmNeed === "function" ? stmNeed(c[0]) : ""; return st == null ? "มี statement" : { "": "ยังไม่มี statement · ยังไม่ขอ", prop: "ยังไม่มี statement · เสนอขอแล้ว", req: "ยังไม่มี statement · ขอแล้ว รอผล", got: "ได้ statement แล้ว · รอนำเข้า" }[st] || "ยังไม่มี statement";
}
function bqSheets(D, o) {                                                // ชีตไล่ถังเงินของแบบที่เลือก (ผู้ใช้สั่ง 11 ธ.ค. 69 "ใส่ใน Excel แบบไล่ถังเงินด้วย") — ครบทุกรายการ ไม่รวมเป็นรายอื่น
  const T = D.R[o.k], tag = ` (แบบ ${o.k})`, pc = (v, t, on) => (on ? (t > 0 ? v / t : 0) : "ไม่นับ"), sh = [];
  sh.push({ name: "ถังเงิน สรุป" + tag, rows: [["ทอด", "บัญชีของถัง", "ธนาคาร เลขบัญชี", "ยอดคงเหลือเดิม", "% คงเหลือเดิม", "เงินบริจาค / ไล่มา", "จำนวน", "% บริจาค / ไล่มา", "เงินปะปน", "จำนวน", "% ปะปน", "เงินในถัง (ที่นับ)", "เงินออก", "จำนวนรายการออก", "เริ่มนับ", "เงินในถังหมดเมื่อ", "เหลือในถัง (สิ้น statement)", "รับจากถังก่อนหน้า (% ของยอดที่ถังนั้นโอนออก)"]]
    .concat(T.nodes.map((R) => [R.hop, DB.accounts[R.ai].name || "", bqAccL(R.ai), R.B0, pc(R.B0, R.pool, o.bal), R.tin, R.arr.length, pc(R.tin, R.pool, 1), R.mixAll, R.mixAllN, pc(R.mix, R.pool, o.mix), R.pool, R.tout, R.take.length,
      tlIso(DB.tx[R.arr[0].i][1], R.arr[0].i), R.done && R.stopT != null ? tlIso(DB.tx[R.stopT][1], R.stopT) : "", R.done ? "" : R.rem, bqFrom(T, R).map((f) => `${f.name} ${nfz(f.amt)} = ${nf(f.pct, 2)}% ของ ${nfz(f.out)}`).join(" ; ")])),
    fmt: { k: ["i", "s", "s", "m", "p", "m", "i", "p", "m", "i", "p", "m", "m", "i", "t", "t", "m", "s"] } });
  sh.push({ name: "ถังเงิน ที่มาเงินบริจาค", rows: [["กรรมที่", "วันเวลา", "ผู้โอน", "ธนาคาร เลขบัญชีผู้โอน", "ยอดเงิน", "ครั้งที่เปิดรับ", "ตรวจชื่อ"]]
    .concat(D.acts.map((a) => [a.n, tlIso(a.t, a.i), a.N[0], a.N[1], a.amt, a.cp ? `ครั้งที่ ${a.cp.no} ${a.cp.title}` : "", a.ln && AV_CHK[a.ln[7]] ? AV_CHK[a.ln[7]][1] : ""])), fmt: { k: ["i", "t", "s", "s", "m", "s", "s"] } });
  const tl = [["ทอด", "บัญชีของถัง", "วันเวลา", "รายการ", "คู่โอน", "ธนาคาร เลขบัญชีคู่โอน", "เงินเข้าถัง (ที่นับ)", "เงินเข้า (ไม่นับ)", "เงินออก (ที่นับ)", "เงินออก (ไม่นับ)", "เงินในถังหลังรายการ", "ไปต่อ / จบสาย"]];
  for (const R of T.nodes) {
    let rem = o.bal ? R.B0 : 0; const acc = `${DB.accounts[R.ai].name || ""} ${bqAccL(R.ai)}`;
    tl.push([R.hop, acc, tlIso(DB.tx[R.arr[0].i][1], R.arr[0].i), "ยอดคงเหลือเดิม (ก่อนเงินก้อนแรกของถังเข้า)", "", "", o.bal ? R.B0 : "", o.bal ? "" : R.B0, "", "", rem, ""]);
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
function bqXls() {
  const D = bqData(); if (!D.acts.length) return;
  const o = BQ_OPT.find((x) => x.k === BQS.o) || BQ_OPT[0], sh = bqSheets(D, o);
  sh.push({ name: "เทียบ 4 แบบ", rows: [["แบบ", "ยอดคงเหลือเดิม", "เงินบริจาค", "เงินปะปน (ทั้งหมดในห้วง)", "ในถังทอดแรก", "% เงินบริจาคในถัง", "ออกจากบัญชีที่วิเคราะห์", "จำนวนรายการ", "บัญชีที่ไล่"]].concat(BQ_OPT.map((x) => { const r = D.R[x.k].nodes[0]; return [x.t, r.B0, r.tin, r.mixAll, r.pool, bqPct(r.tin, r.pool) / 100, r.tout, r.take.length, D.R[x.k].nodes.length]; })), fmt: { k: ["s", "m", "m", "m", "m", "p", "m", "i", "i"] } });
  for (const x of BQ_OPT) {
    const T = D.R[x.k], rows = [["ทอด", "บัญชีของถัง", "วันเวลา", "ไปที่ (บัญชี)", "ไปที่ (ชื่อ)", "ยอดเงิน", "เงินในถังก่อนรายการ", "เงินในถังหลังรายการ", "ไปต่อ / จบสาย"]];
    for (const R of T.nodes) for (const tk of R.take) { const t = DB.tx[tk.i]; rows.push([R.hop, `${DB.accounts[R.ai].name || ""} ${bqAccL(R.ai)}`, tlIso(t[1], tk.i), bqCpA(t[4]), bqCpN(t[4]), t[3], tk.before, tk.after, tk.end ? BQ_END[tk.end] : tk.to != null ? "ไล่ต่อ " + bqAccL(tk.to) : ""]); }
    sh.push({ name: "แบบ " + x.k + " เส้นเงินทุกทอด", rows, fmt: { k: ["i", "s", "t", "s", "s", "m", "m", "m", "s"] } });
  }
  download2(fName(["ไล่กรรมแบบถังเงิน", o.t, avName(), D.nos.filter(Boolean).map((n) => "ครั้งที่ " + n).join(" ")], "xlsx"), xlsxBook(sh));
}
function bqFs(off) {                                                     // เต็มจอ = ซ้อนทั้งหน้าต่าง (ใช้ได้ทุกเครื่อง หน้าต่างรายการยังเปิดทับได้) ; คำอธิบายสีอยู่กับที่ (ผู้ใช้สั่ง 11 ธ.ค. 69)
  const box = $("#avR"); if (!box) return; const on = off ? false : !box.classList.contains("bqfs");
  box.classList.toggle("bqfs", on); avShow(); if (on) { const w = box.querySelector(".bqfl, .avkch1"); if (w) w.focus && w.focus(); }
}
document.addEventListener("keydown", (e) => { const m = $("#modal"); if (e.key === "Escape" && $("#avR.bqfs") && !(m && !m.hidden && m.innerHTML)) bqFs(1); });
function bqPngSvg(sv) {                                                  // สำเนาผังสำหรับภาพ PNG : แถบคำอธิบายสีอยู่บนสุดของภาพ
  const W = +sv.getAttribute("width"), H = +sv.getAttribute("height"), WM = Math.max(W, 360) - 6, o = BQ_OPT.find((y) => y.k === BQS.o) || BQ_OPT[0];
  const it = [["sq", BQ_C.bal, "คงเหลือเดิม"], ["sq", BQ_C.don, "บริจาค"], ["sq", BQ_C.prv, "ไล่มา"], ["sq", BQ_C.mix, "ปะปน"], ["tr", "#FBC02D", "ยังไม่ขอ statement"], ["tr", "#F57C00", "ขอแล้ว รอผล"], ["tr", "#00897B", "ได้แล้ว รอนำเข้า"], ["tr", BQ_NCV, "statement ขาดช่วง"], ["tg", "#C62828", "บัญชีเดียวกันหลายกล่อง"], ["tx", "", "ยอด · ครั้ง · % = ส่วนของเงินที่ออกจากถังนั้น"]];
  let x = 10, g = avTx(10, 15, `ไล่กรรมแบบถังเงิน · แบบ ${o.t} · ${bqEvents(bqData()).map((e) => (e.no ? "ครั้งที่ " + e.no : e.t)).join(", ")}`, { s: 12.5, b: 1, c: "#00264D" }); let y = 34, xm = 0;
  for (const [k, c, t] of it) { const tw = (typeof susW === "function" ? susW(t, 11) : t.length * 6.2); if (x > 10 && x + tw + 30 > WM) { x = 10; y += 18; }   // คำอธิบายสีขึ้นบรรทัดใหม่ตามความกว้างผัง
    if (k === "sq") { g += `<rect x="${x}" y="${y - 10}" width="11" height="11" rx="2" fill="${c}"/>`; x += 15; }
    else if (k === "tr") { g += `<path d="M${x + 7},${y - 12} L${x + 14},${y + 1} L${x},${y + 1} Z" fill="${c}" stroke="#fff"/>`; x += 18; }
    else if (k === "tg") { g += `<rect x="${x}" y="${y - 11}" width="24" height="14" rx="7" fill="${c}"/><text x="${x + 12}" y="${y}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">1/2</text>`; x += 28; }
    g += avTx(x, y, t, { s: 11, c: "#374151" }); x += tw + 16; if (x > xm) xm = x; }
  const LH = y - 4, W2 = Math.max(W, xm), cp = sv.cloneNode(true); cp.querySelectorAll("[data-bqm] [data-bqm],[data-bqm] [data-bqd]").forEach((z) => z.remove());   // ปุ่มในกล่อง อีก n ปลายทาง ไม่พิมพ์
  const d = document.createElement("div"); d.innerHTML = `<svg width="${W2}" height="${H + LH + 16}" viewBox="0 0 ${W2} ${H + LH + 16}" font-family="${AV_FONT}">${g}<g transform="translate(0,${LH + 16})">${cp.innerHTML}</g></svg>`;
  return d.firstChild;
}
function avBqClick(e) {                                                 // คืน true เมื่อจัดการแล้ว
  const b = (s) => e.target.closest(s); let x;
  if (b("[data-stmq]")) return false;
  if ((x = b("[data-bqo]"))) { BQS.o = +x.dataset.bqo; avShow(); return true; }
  if ((x = b("[data-bqso]"))) { BQS.so = x.dataset.bqso; avShow(); return true; }
  if ((x = b("[data-bqgn]"))) { BQS.gn = +x.dataset.bqgn; BQS.dn = {}; avShow(); return true; }
  if ((x = b("[data-bqma]"))) { BQS.dall = x.dataset.bqma === "all" ? 1 : 0; BQS.dn = {}; avShow(); return true; }
  if (b("[data-bqfs],[data-czfs]")) { bqFs(); return true; }
  if (b("[data-bqlg]")) { BQS.lg = !BQS.lg; avShow(); return true; }
  if ((x = b("[data-cz]")) && $(".bqfl")) { if (typeof czSet === "function") czSet($(".bqfl"), BQS, x.dataset.cz); return true; }
  if (b("[data-cpr]") && $(".bqfl")) { bqPrint(); return true; }
  if ((x = b("[data-bqev]"))) { bqEvModal(+x.dataset.bqev); return true; }
  if ((x = b("[data-bqf]"))) { const [k, v] = x.dataset.bqf.split("|"); xtSet("avbq", k, v, k === "d"); if (avBqMount._x && avBqMount._x.upd) avBqMount._x.upd(); return true; }
  if ((x = b("[data-bqn]"))) { BQS.sel = +x.dataset.bqn; avShow(); const t = $("#bqTt"); if (t && !$("#avR.bqfs")) t.closest(".card").scrollIntoView({ behavior: "smooth", block: "start" }); return true; }
  if ((x = b("[data-bqd]"))) { bqDestModal(x.dataset.bqd); return true; }
  if ((x = b("[data-bqm]"))) { const [k, c, n] = x.dataset.bqm.split("|"); BQS.dn[k] = c === "all" ? 1e9 : c === "less" ? BQ_MAXD : (+n || BQ_MAXD) + 10; avShow(); return true; }
  if ((x = b("[data-bqs]"))) { bqSendModal(x.dataset.bqs); return true; }
  if (b("[data-bqx]")) { bqXls(); return true; }
  if (b("[data-bqpng]")) { const sv = $(".bqfl svg"); if (sv && typeof svgPng === "function") svgPng(bqPngSvg(sv), fName(["ไล่กรรมแบบถังเงิน", BQ_OPT.find((y) => y.k === BQS.o).t, avName()], "png")); return true; }
  return false;
}
