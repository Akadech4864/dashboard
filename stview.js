/* ชาร์ตหน้าเริ่มต้นแบบค่อย ๆ คลี่ (ผู้ใช้เลือก "ก. ประเภท 5 กล่อง" 8 ธ.ค. 69 จากภาพข้อเสนอ 5)
   เปิดหน้าวิเคราะห์ = บัญชีรับบริจาค (หรือบัญชีที่เลือก) เงินเข้า-ออก รวมเป็นประเภท ก–จ → ＋ แยกกลุ่ม → ＋ รายบัญชี → ▸ ไปต่อ (เพิ่มคอลัมน์ทางขวา)
   ยอด = ทุกรายการตาม statement ในช่วงที่กรอง (คอลัมน์ทอดถัดไป = เงินออกทั้งหมดของบัญชีในกล่องที่กด ▸ ไม่ใช่การไล่ก้อนเงิน)
   รายการที่เห็นจาก statement ฝั่งผู้รับฝั่งเดียว (statement ผู้โอนไม่ครอบคลุม) นับด้วย ตัดซ้ำด้วยแถวคู่ MIRO / MIRI แบบเดียวกับตัวกรองหน้า
   สถานะ STV.acts = ลำดับการกด (เส้นทางที่คลี่ / breadcrumb) ; ห้ามเขียนชื่อบุคคลในไฟล์นี้ */
const ST_T = [
  ["p", "ก. บัญชีบุคคลที่เกี่ยวข้อง", ["pan", "ath", "tre", "rel", "pco"]],
  ["c", "ข. ผู้รับเหมา / ผู้ขายที่ดิน", ["con", "bld", "ctr", "lnd"]],
  ["x", "ค. เงินสด / ทรัพย์สิน / ใช้จ่าย", ["cash", "inv", "per"]],
  ["o", "ง. อื่น ๆ / ยังไม่ระบุบทบาท", null],
  ["d", "จ. สาธารณกุศล / บริจาค", ["pub"]],
];
const ST_TOP = 12, ST_MORE = 40, ST_HOPS = 8;
let STV = { sig: "", acts: [] }, STX = null;
const stGL = (g) => DB.groups[g][1].split(" (")[0];
function stRoot() {                                                     // บัญชีกลาง : เลือกบัญชี / ทั้งกลุ่ม (เฉพาะที่มี statement) ; ไม่ได้เลือก = กลุ่มบัญชีรับบริจาค
  const s = new Set(F.accs || []);
  const hs = (i) => typeof hidSkip === "function" && hidSkip(i);         // บัญชีที่ซ่อนไม่นำมาวิเคราะห์ (app.js)
  if (F.gx && F.gx.size) DB.accounts.forEach((a, i) => { if (F.gx.has(a.g) && !hs(i)) s.add(i); });
  if ((F.accs && F.accs.size) || (F.gx && F.gx.size)) return [...s];
  const t = DB.groups.findIndex((g) => g[0] === "t1"); DB.accounts.forEach((a, i) => { if (a.g === t && !hs(i)) s.add(i); });
  if (!s.size && typeof startAi === "function") { const a = startAi(); if (a >= 0 && !hs(a)) s.add(a); else if (typeof tierRoots === "function") tierRoots().forEach((i) => s.add(i)); }   // บัญชีรับบริจาคถูกซ่อน = บัญชีเริ่มต้นของคดี
  return [...s];
}
const stDef = () => !(F.accs && F.accs.size) && !(F.gx && F.gx.size);
function stWhy() {                                                      // ตัวกรองที่หน้าเริ่มต้นใช้ไม่ได้ (คืนข้อความ ; ว่าง = ใช้ได้)
  if (F.dn && typeof DNQ !== "undefined" && DNQ) return "ไล่เงินผู้บริจาค";
  const w = [];
  if ((F.q || "").trim()) w.push("คำค้น");
  if (F.ak && F.ak.length) w.push("กรรมรายเรื่อง / รายกรรม");
  if (F.kinds && F.kinds.size) w.push("ประเภทรายการ");
  if ((F.cpg && F.cpg.size) || (F.cpa && F.cpa.size)) w.push("คู่โอน");
  if (F.cpm !== "raw") w.push("คู่ถอน-ฝากเงินสด");
  if (!w.length && !stRoot().length) w.push("กลุ่มที่ยังไม่มี statement");
  return w.join(" / ");
}
const stOn = () => !stWhy();
function stIdx() {                                                      // แถวจาก statement ฝั่งอื่นที่คู่โอนเป็นบัญชีที่มี statement : ai -> [แถว]
  mirInit(); if (STX) return STX;
  const by = new Map();
  for (let i = 0; i < DB.tx.length; i++) { const r = DB.tx[i], xa = CPAI.get(cpOf(i)); if (xa == null || xa === r[0]) continue; let L = by.get(xa); if (!L) by.set(xa, (L = [])); L.push(i); }
  return (STX = by);
}
const stType = (g, dir) => { const c = DB.groups[g][0]; if (c === "don" && dir === "i") return "b"; for (const t of ST_T) if (t[2] && t[2].includes(c)) return t[0]; return "o"; };
/* เงินเข้า (dir i) / ออก (dir o) ของชุดบัญชี S : คืน {R: คีย์บัญชีคู่โอน -> rec, tin, tout (รายบัญชี)} ; internal = คู่โอนอยู่ใน S , back = คู่โอนอยู่ในบัญชีกลาง (ทอด ≥ 1) , b2 = กลับเข้าบัญชีที่คลี่แล้วในทอดก่อนหน้า (กันวนลูปไม่สิ้นสุด) */
function stAgg(S, dir, root, seen) {
  const A0 = day2min(F.from), B0 = day2min(F.to) + 1440, mn = F.min || 0, by = stIdx(), R = new Map(), tin = new Map(), tout = new Map(), inR = (x) => x >= 0 && root && root.has(x), inP = (x) => x >= 0 && seen && seen.has(x);
  const tot = (M_, ai, v, n) => { const e = M_.get(ai) || [0, 0]; e[0] += v; e[1] += n; M_.set(ai, e); };
  const add = (ai, ci, oai, g, v, n, i) => {
    const k = oai >= 0 ? acK(oai) : cpK(ci); let e = R.get(k);
    if (!e) { const t = oai >= 0 && S.has(oai) ? "r" : dir === "o" && inR(oai) ? "k" : dir === "o" && inP(oai) ? "b2" : stType(g, dir); R.set(k, (e = { k, g, t, ci, oai, v: 0, n: 0, ps: new Map(), cv: new Map(), is: [] })); }
    if (i >= 0) e.is.push(i);
    e.v += v; e.n += n; e.ps.set(ai, (e.ps.get(ai) || 0) + v); const c = (e.cv.get(ci) || 0) + v; e.cv.set(ci, c); if (c > (e.cv.get(e.ci) || 0)) e.ci = ci; };
  for (const ai of S) {
    for (const i of txOfAcc(ai)) { const r = DB.tx[i]; if (r[1] < A0 || r[1] >= B0 || r[3] < mn) continue;
      const inn = IN_K.includes(r[2]), n = r[5] || 1; tot(inn ? tin : tout, ai, r[3], n); if ((dir === "i") !== inn) continue;
      const ci = cpOf(i), oai = CPAI.has(ci) ? CPAI.get(ci) : -1; if (dir === "i" && oai >= 0 && S.has(oai)) continue;   // เงินเข้าจากบัญชีในชุดเดียวกัน = โอนภายใน (แสดงฝั่งเงินออก)
      add(ai, ci, oai, DB.cps[ci][3], r[3], n, dir === "o" ? i : -1); }
    if (dir === "o") for (const i of txOfAcc(ai)) { const r = DB.tx[i]; if (!IN_K.includes(r[2]) || r[1] < A0 || r[1] >= B0 || r[3] < mn) continue;   // โอนภายในที่เห็นจาก statement ผู้รับฝั่งเดียว = เงินออกของบัญชีผู้โอนในชุด (ยอดครบทุกบาท)
      const ci = cpOf(i), oai = CPAI.has(ci) ? CPAI.get(ci) : -1; if (oai < 0 || oai === ai || !S.has(oai)) continue;
      const j = MIRO[i]; if (j >= 0 && DB.tx[j][0] === oai) { const q = DB.tx[j]; if (q[1] >= A0 && q[1] < B0 && q[3] >= mn) continue; }
      const n = r[5] || 1, yc = acpOf(ai); tot(tout, oai, r[3], n); add(oai, yc >= 0 ? yc : ci, ai, DB.accounts[ai].g, r[3], n); }
    for (const i of by.get(ai) || []) { const r = DB.tx[i]; if (S.has(r[0]) || r[1] < A0 || r[1] >= B0 || r[3] < mn || (typeof hidSkip === "function" && hidSkip(r[0]))) continue;
      const inn = IN_K.includes(r[2]), j = inn ? MIRO[i] : MIRI[i];      // แถวจาก statement ของอีกฝั่ง : มุมมองของ S กลับทิศ
      if (j >= 0 && DB.tx[j][0] === ai) { const q = DB.tx[j]; if (q[1] >= A0 && q[1] < B0 && q[3] >= mn) continue; }   // มีแถวคู่ใน statement ของ S แล้ว
      const n = r[5] || 1; tot(inn ? tout : tin, ai, r[3], n); if ((dir === "o") !== inn) continue;
      const yc = acpOf(r[0]); add(ai, yc >= 0 ? yc : cpOf(i), r[0], DB.accounts[r[0]].g, r[3], n); }
  }
  return { R, tin, tout };
}
const stTint = (hex, a) => { let h = String(hex || "#888888").replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); const n = parseInt(h, 16) || 0x888888, m = (c) => Math.round(c + (255 - c) * a); return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`; };
const stRecLab = (e) => { if (e.oai >= 0) { const a = DB.accounts[e.oai]; return [a.name || "ไม่ระบุชื่อ", `${a.bank} ${a.acc}`]; } const c = DB.cps[e.ci] || []; return [c[1] || (c[0] ? "ไม่ระบุชื่อ" : stGL(e.g)), `${c[2] || ""} ${c[0] || ""}`.trim()]; };
/* รายการกล่องของคอลัมน์ (ประเภท → กลุ่ม → รายบัญชี ซ้อนในคอลัมน์เดียว) ; ex = Set คีย์ที่ขยาย / mo = Map กลุ่ม -> จำนวนบัญชีที่แสดงเพิ่ม */
function stItems(R, dir, h, ex, mo, lab) {
  const T = new Map();
  const ccS = new Set(((DB.cc && DB.cc.card_info) || []).map((x) => "n" + String(x.acc || "").replace(/\D/g, "")));   // บัญชีบัตรเครดิตที่มี statement บัตร
  for (const e of R.values()) { if (!(e.v > 0)) continue; let t = T.get(e.t); if (!t) T.set(e.t, (t = { v: 0, n: 0, G: new Map() })); t.v += e.v; t.n += e.n; let g = t.G.get(e.g); if (!g) t.G.set(e.g, (g = { v: 0, n: 0, A: [] })); g.v += e.v; g.n += e.n; g.A.push(e); }
  const order = dir === "i" ? ["b", "p", "c", "x", "o", "d"] : ["r", "k", "b2", "p", "c", "x", "o", "d"], out = [];
  const tLab = (t) => (t === "b" ? "เงินบริจาค" : t === "r" ? lab.r : t === "k" ? lab.k : t === "b2" ? lab.b2 : ST_T.find((x) => x[0] === t)[1]);
  for (const t of order) { const tt = T.get(t); if (!tt || tt.v <= 0) continue;
    const G = [...tt.G.entries()].sort((a, b) => b[1].v - a[1].v), recs = G.flatMap(([, g]) => g.A), big = G[0][0], kT = "T:" + t, oT = ex.has(kT), lp = t === "r" || t === "k" || t === "b2";
    out.push({ k: kT, kind: "T", lvl: 0, lab: tLab(t), v: tt.v, n: tt.n, col: DB.groups[big][2], recs, grp: G.map((x) => x[0]), lp, dn: t === "b",
      sub: G.slice(0, 4).map(([g, x]) => `${stGL(g)} ${M(x.v)}`).join(" · ") + (G.length > 4 ? ` · อีก ${G.length - 4} กลุ่ม` : ""), exp: G.length > 0 && t !== "b", open: oT && t !== "b", ng: G.length });
    if (!oT || t === "b") continue;
    for (const [g, x] of G) { const kG = "G:" + t + ":" + g, oG = ex.has(kG), A = x.A.slice().sort((a, b) => b.v - a.v);
      out.push({ k: kG, kind: "G", lvl: 1, lab: stGL(g), v: x.v, n: x.n, col: DB.groups[g][2], recs: A, grp: [g], lp, exp: true, open: oG, sub: `${fmt0(A.length)} บัญชี` });
      if (!oG) continue;
      const lim = ST_TOP + (mo.get(kG) || 0);
      for (const e of A.slice(0, lim)) { const [nm, ac] = stRecLab(e); out.push({ k: "A:" + e.k, kind: "A", lvl: 2, lab: nm, ac, v: e.v, n: e.n, col: (typeof pcColN === "function" && pcColN(nm, String(ac || "").replace(/^\S+\s+/, ""))) || DB.groups[g][2], recs: [e], grp: [g], lp, nost: e.oai < 0 && dir !== "i", cc: e.oai < 0 && ccS.has(e.k), rq: e.oai < 0 && /^n\d/.test(e.k) && typeof stmSt === "function" ? stmSt(e.k.slice(1)) : "" }); }
      if (A.length > lim) { const rest = A.slice(lim); out.push({ k: "M:" + kG, kind: "M", lvl: 2, lab: `อีก ${fmt0(rest.length)} บัญชี`, v: rest.reduce((s, e) => s + e.v, 0), n: rest.reduce((s, e) => s + e.n, 0), col: DB.groups[g][2], recs: rest, grp: [g], lp, mk: kG }); } } }
  out.forEach((it) => { const st = it.recs.filter((e) => e.oai >= 0).map((e) => e.oai); it.ais = [...new Set(st)]; it.go = dir === "o" && !it.lp && it.kind !== "M" && it.ais.length > 0 && h + 1 < ST_HOPS; });
  return out;
}
/* สร้างทุกคอลัมน์จาก STV.acts + ตัดการกดที่กล่องไม่แสดงแล้วออก (ยุบกล่องแม่ / บัญชีกลางเปลี่ยน) */
function stBuild() {
  const X = stRoot(), sig = X.slice().sort((a, b) => a - b).join(","); if (STV.sig !== sig) STV = { sig, acts: [] };
  const root = new Set(X), dflt = stDef(), labs = (h) => ({ r: h ? "⟲ โอนระหว่างบัญชีในกล่องนี้" : dflt ? "⟲ โอนระหว่างบัญชีรับบริจาค" : "⟲ โอนระหว่างบัญชีที่เลือก", k: dflt ? "⟲ กลับเข้าบัญชีรับบริจาค" : "⟲ กลับเข้าบัญชีที่เลือก", b2: "⟲ กลับเข้าบัญชีที่คลี่ไปแล้ว" });
  for (let pass = 0; ; pass++) {
    const acts = STV.acts, keep = new Array(acts.length).fill(true), hops = [];
    const exOf = (h) => new Set(acts.filter((a, j) => keep[j] && a.h === h && a.a === "x").map((a) => a.k));
    const moOf = (h) => { const m = new Map(); acts.forEach((a, j) => { if (keep[j] && a.h === h && a.a === "m") m.set(a.k, (m.get(a.k) || 0) + ST_MORE); }); return m; };
    const IA = stAgg(root, "i", null, null), OA = stAgg(root, "o", root, null);
    const left = stItems(IA.R, "i", -1, exOf(-1), moOf(-1), labs(0));
    let S = root, srcK = null, prevItems = null;
    const seen = new Set(root);
    for (let h = 0; h < ST_HOPS; h++) {
      const ag = h === 0 ? OA : stAgg(S, "o", root, seen), items = stItems(ag.R, "o", h, exOf(h), moOf(h), labs(h)), K = new Set(items.map((x) => x.k));
      hops.push({ h, S, items, srcK, tot: [...ag.R.values()].reduce((s, e) => s + e.v, 0), n: [...ag.R.values()].reduce((s, e) => s + e.n, 0), prev: prevItems });
      let go = null;
      acts.forEach((a, j) => { if (!keep[j] || a.h !== h) return; if (a.a === "g") { const it = items.find((x) => x.k === a.k && x.go); if (it) go = it; else keep[j] = false; } else if (!K.has(a.k) && !K.has("M:" + a.k)) keep[j] = false; });
      if (!go) { acts.forEach((a, j) => { if (a.h > h) keep[j] = false; }); break; }
      go.gon = true; S.forEach((ai) => seen.add(ai)); S = new Set(go.ais); srcK = go.k; prevItems = items;
    }
    { const LK = new Set(left.map((x) => x.k)); acts.forEach((a, j) => { if (a.h < 0 && !LK.has(a.k) && !LK.has("M:" + a.k)) keep[j] = false; }); }
    if (keep.every(Boolean) || pass >= 5) return { X, root, dflt, left, hops, tin: IA.tin, tout: IA.tout };
    STV.acts = acts.filter((a, j) => keep[j]);
  }
}
/* ---------- วาด ---------- */
function drawFlowStart(box) {
  const B = stBuild(), nar = (box.clientWidth || 900) < 700, CW = nar ? 190 : 238, GW = nar ? 46 : 92, TOP = 30, IND = nar ? 10 : 14;
  const font1 = "700 12.5px Sarabun, 'Leelawadee UI', Tahoma, sans-serif", font2 = "12px Sarabun, 'Leelawadee UI', Tahoma, sans-serif", font3 = "10.5px Sarabun, 'Leelawadee UI', Tahoma, sans-serif";
  const HT = { T: 60, G: 44, A: 44, M: 30, X: 76 }, cols = [];
  // คอลัมน์ 0 = เงินเข้า / 1 = บัญชีกลาง / 2.. = เงินออกแต่ละทอด
  const mid = B.X.map((ai) => { const a = DB.accounts[ai], ti = B.tin.get(ai) || [0, 0], to = B.tout.get(ai) || [0, 0]; return { k: "X:" + ai, ai, kind: "X", lvl: 0, lab: a.name, ac: `${a.bank} ${a.acc}`, vin: ti[0], nin: ti[1], vout: to[0], nout: to[1], v: Math.max(ti[0], to[0]), col: accCol(ai) }; });
  cols.push({ head: B.dflt ? "เงินเข้า (รวมประเภท)" : "เงินเข้าจาก (รวมประเภท)", items: B.left, side: "L" });
  cols.push({ head: B.dflt ? "บัญชีรับบริจาค" : "บัญชีที่เลือก", items: mid, side: "M" });
  B.hops.forEach((hp, j) => { const src = j === 0 ? null : B.hops[j - 1].items.find((x) => x.gon);
    cols.push({ head: j === 0 ? "เงินออก (รวมประเภท)" : `${src ? src.lab : ""} → โอนต่อไปที่`, items: hp.items, side: "O", hop: hp, src, foot: `รวม ${M(hp.tot)} · ${fmt0(hp.n)} ครั้ง` }); });
  let x = 8, H = 0;
  cols.forEach((c) => { c.x = x; let y = TOP; c.items.forEach((it, i) => { if (i && it.lvl === 0) y += 6; it.x = x + it.lvl * IND; it.w = CW - it.lvl * IND; it.h = (HT[it.kind] || 44) + (it.kind === "A" ? 13 : 0); it.y = y; y += it.h + 5; }); c.bot = y; H = Math.max(H, y + (c.foot ? 18 : 0)); x += CW + GW; });
  const W = Math.max(x - GW + 8, 320);
  // เส้น : เงินเข้า → บัญชีกลาง (รายบัญชี) / บัญชีกลาง → ทอด 1 (รายบัญชี) / กล่องที่กด ▸ → ทอดถัดไป
  const leaf = (it) => !(it.open && (it.kind === "T" || it.kind === "G"));
  const L = [];
  const byAi = (it, ai) => it.recs.reduce((s, e) => s + (e.ps.get(ai) || 0), 0);
  cols[0].items.filter(leaf).forEach((it) => mid.forEach((m) => { const v = byAi(it, m.ai); if (v > 0) L.push({ s: it, t: m, v, col: it.col }); }));
  cols.slice(2).forEach((c, j) => { const L_ = c.items.filter(leaf);
    if (j === 0) mid.forEach((m) => L_.forEach((it) => { const v = byAi(it, m.ai); if (v > 0) L.push({ s: m, t: it, v, col: m.col }); }));
    else if (c.src) L_.forEach((it) => { if (it.v > 0) L.push({ s: c.src, t: it, v: it.v, col: c.src.col }); }); });
  const VM = Math.max(1, ...L.map((l) => l.v)), th = (v) => Math.max(1.4, 20 * Math.sqrt(v / VM));
  const OUT = new Map(), INN = new Map(); L.forEach((l) => { (OUT.get(l.s) || OUT.set(l.s, []).get(l.s)).push(l); (INN.get(l.t) || INN.set(l.t, []).get(l.t)).push(l); });
  for (const [n, A] of OUT) { A.sort((a, b) => a.t.y - b.t.y); A.forEach((l, k) => (l.y0 = n.y + 8 + ((k + 0.5) * (n.h - 16)) / A.length)); }
  for (const [n, A] of INN) { A.sort((a, b) => a.s.y - b.s.y); A.forEach((l, k) => (l.y1 = n.y + 8 + ((k + 0.5) * (n.h - 16)) / A.length)); }
  let svg = "";
  for (const l of L.sort((a, b) => b.v - a.v)) { const x0 = l.s.x + l.s.w, x1 = l.t.x, mx = (x0 + x1) / 2;
    svg += `<path class="fl flsxl" d="M${x0.toFixed(1)},${l.y0.toFixed(1)} C${mx.toFixed(1)},${l.y0.toFixed(1)} ${mx.toFixed(1)},${l.y1.toFixed(1)} ${x1.toFixed(1)},${l.y1.toFixed(1)}" stroke="${l.col}" stroke-width="${th(l.v).toFixed(1)}" data-tip="${esc(`${l.s.lab} → ${l.t.lab} : ${fmt(l.v)} บาท`)}"/>`; }
  const T_ = (s, w, f) => esc(fitT(s, w, f));
  const btn = (bx, by, g, act, tip, on) => `<g class="flsxb${on ? " on" : ""}" data-stv="${act}" data-tip="${esc(tip)}"><rect x="${bx}" y="${by}" width="20" height="18" rx="5"/><text x="${bx + 10}" y="${by + 13}" text-anchor="middle">${g}</text></g>`;
  cols.forEach((c, ci) => {
    svg += `<text class="flh" x="${c.x}" y="16">${T_(c.head, CW, "700 12px Sarabun, Tahoma, sans-serif")}</text>`;
    const hk = ci === 0 ? -1 : ci - 2;
    c.items.forEach((it) => { const { x: bx, y: by, w: bw, h: bh } = it, isH = it.open && (it.kind === "T" || it.kind === "G"), id = `${hk}:${it.k}`;
      const fill = it.kind === "X" ? stTint(it.col, 0.84) : isH ? stTint(it.col, 0.72) : stTint(it.col, it.kind === "A" || it.kind === "M" ? 0.92 : 0.88);
      const bodyAct = it.kind === "X" ? `mid:${it.ai}` : it.kind === "M" ? `m:${hk}:${it.mk}` : it.kind === "A" ? (it.go ? `g:${id}` : `l:${id}`) : it.dn ? "dn" : it.exp ? `x:${id}` : `l:${id}`;
      const tipT = it.kind === "X" ? `${it.ac} ${it.lab} : เงินเข้า ${fmt(it.vin)} บาท (${fmt0(it.nin)} ครั้ง) · เงินออก ${fmt(it.vout)} บาท (${fmt0(it.nout)} ครั้ง) · กด = ดูเฉพาะบัญชีนี้ / กดอีกครั้ง = กลับ`
        : `${it.lab}${it.ac ? " " + it.ac : ""} : ${fmt(it.v)} บาท (${fmt0(it.n)} ครั้ง)${it.cc ? " · บัญชีบัตรเครดิต มี statement บัตร (ดูที่หน้าบัตรเครดิต)" : it.nost ? (it.rq === "req" ? " · ยังไม่มี statement — ขอแล้ว รอผล (แท็บคุมบัญชี)" : it.rq === "got" ? " · ได้ statement แล้ว รอนำเข้า" : " · ยังไม่มี statement") : ""}${it.kind === "M" ? " · กด = แสดงเพิ่ม" : it.dn ? " · กด = รายชื่อผู้บริจาค" : it.exp ? (it.open ? " · กด = ยุบ" : " · กด ＋ = แยก" + (it.kind === "T" ? "เป็นกลุ่ม" : "รายบัญชี")) : ""}`;
      let g = `<g class="flsxn${it.gon ? " gon" : ""}${isH ? " hd" : ""}${STSEL && STSEL.h === hk && STSEL.k === it.k && stSelOk() ? " scp" : ""}" data-stv="${bodyAct}" data-tip="${esc(tipT)}"><rect class="flsxbg" x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8" fill="${fill}" stroke="${it.gon ? "#B45309" : it.rq === "req" || it.rq === "got" ? "#2E7D32" : it.col}" stroke-width="${it.gon ? 2.4 : it.rq === "req" || it.rq === "got" ? 2 : 1}"${it.rq === "req" ? ' stroke-dasharray="5 3"' : ""}/><rect x="${bx}" y="${by}" width="5" height="${bh}" rx="2.5" fill="${it.col}"/>`;
      const nb = [it.exp ? 1 : 0, it.go ? 1 : 0, it.kind !== "X" && !it.dn ? 1 : 0].reduce((s, v) => s + v, 0), tw = bw - 18 - nb * 23;
      if (it.kind === "X") {
        g += `<text class="flsx3" x="${bx + 12}" y="${by + 16}">${T_(it.ac, bw - 20, font3)}</text>`;
        const nm = it.lab || "", one = fitT(nm, bw - 20, font1) === nm;
        if (one) g += `<text class="flsx1" x="${bx + 12}" y="${by + 34}">${esc(nm)}</text>`;
        else { const cut = (() => { let best = -1; for (let i = 1; i < nm.length; i++) if (nm[i] === " " && fitT(nm.slice(0, i), bw - 20, font1) === nm.slice(0, i)) best = i; return best > 0 ? best : Math.floor(nm.length / 2); })();
          g += `<text class="flsx1" x="${bx + 12}" y="${by + 31}">${esc(nm.slice(0, cut).trim())}</text><text class="flsx1" x="${bx + 12}" y="${by + 46}">${T_(nm.slice(cut).trim(), bw - 20, font1)}</text>`; }
        g += `<text class="flsx2" x="${bx + 12}" y="${by + 66}">เข้า <tspan class="flsxv">${esc(M(it.vin))}</tspan> · ออก <tspan class="flsxv">${esc(M(it.vout))}</tspan></text>`;
      } else if (it.kind === "M") {
        g += `<text class="flsx2" x="${bx + 12}" y="${by + 19}">＋ ${esc(it.lab)} · <tspan class="flsxv">${esc(M(it.v))}</tspan></text>`;
      } else {
        g += `<text class="flsx1" x="${bx + 12}" y="${by + 18}">${T_(it.lab, tw, font1)}</text>`;
        const l2 = it.kind === "A" ? `${it.ac || ""}` : "", vs = `${M(it.v)} · ${fmt0(it.n)} ครั้ง`;
        if (it.kind === "A") g += (l2 ? `<text class="flsx3" x="${bx + 12}" y="${by + 34}">${T_(l2, bw - 36, font3)}</text>` : "") + `<text class="flsx3" x="${bx + 12}" y="${by + (l2 ? 49 : 34)}"><tspan class="flsxv">${esc(M(it.v))}</tspan> · ${fmt0(it.n)} ครั้ง${it.nost ? " · " : ""}` + (it.nost ? `${it.cc ? `<tspan class="flsxk">บัตรเครดิต — มี statement บัตร</tspan>` : (it.rq === "req" ? `<tspan class="flsxq">ขอ STM แล้ว · รอผล</tspan>` : it.rq === "got" ? `<tspan class="flsxq">ได้ STM แล้ว · รอนำเข้า</tspan>` : `<tspan class="flsxw">ยังไม่มี statement</tspan>`)}</text>` : "</text>");   // เลขบัญชีเต็มบรรทัดของตัวเอง (โลโก้ธนาคารติดโดย banklogo.js) / ยอด · ครั้ง · สถานะ statement (ฝั่งผู้รับ) — ผู้ใช้แจ้งเลขบัญชีถูกตัด 10 ธ.ค. 69
        else g += `<text class="flsx2" x="${bx + 12}" y="${by + 35}"><tspan class="flsxv">${esc(M(it.v))}</tspan> · ${fmt0(it.n)} ครั้ง${it.kind === "G" && !isH ? ` · ${esc(it.sub)}` : ""}</text>`;
        if (it.kind === "T" && !isH) g += `<text class="flsx3" x="${bx + 12}" y="${by + 51}">${T_(it.dn ? "เงินบริจาค = ยอดรวมรายเดือน · กด = รายชื่อผู้บริจาค" : it.sub, bw - (window.useMix && useMix(it.recs.flatMap((e) => e.is || [])).length ? 26 + 19 * Math.min(4, useMix(it.recs.flatMap((e) => e.is || [])).length) : 20), font3)}</text>`;
        let bx2 = bx + bw - 25;
        if (it.exp) { g += btn(bx2, by + 5, isH ? "−" : "＋", `x:${id}`, isH ? "ยุบ" : it.kind === "T" ? `แยกเป็นกลุ่ม (${it.ng} กลุ่ม)` : "แยกรายบัญชี"); bx2 -= 23; }
        if (it.go) { g += btn(bx2, by + 5, "▸", `g:${id}`, it.gon ? "ยุบคอลัมน์ทางขวา" : `ดูว่าเงินไปไหนต่อ — เงินออกของ ${it.ais.length} บัญชีที่มี statement ในกล่องนี้`, it.gon); bx2 -= 23; }
        if (!it.dn) g += btn(bx2, by + 5, "≡", `l:${id}`, "ดูรายการของกล่องนี้ในตารางด้านล่าง (ย้อนกลับได้)");
      }
      if (it.kind !== "X" && window.useMks) { const is = it.recs.flatMap((e) => e.is || []); if (is.length) g += useMks(bx + bw - 6, it.kind === "M" ? by + 14 : by + bh - 13, 8.5, is, it.kind === "T" ? 4 : 2)[0]; }   /* สัญลักษณ์ประเภทการใช้เงินของเงินออกในกล่องนี้ */
      svg += g + "</g>";
    });
    if (c.foot) svg += `<text class="flsx3" x="${c.x + 4}" y="${c.bot + 12}">${esc(c.foot)} · ยอดครบทุกบาท</text>`;
  });
  // หัวชาร์ต : ↺ กลับหน้าเริ่มต้น + เส้นทางที่คลี่ + ไกด์ (ซ่อนได้ จำในเครื่อง)
  const cr = [], lab = (h, k) => { const hp = B.hops[h]; const it = hp && hp.items.find((x) => x.k === k); return it ? it.lab : ""; };
  STV.acts.forEach((a, j) => { if (a.h < 0 || a.a === "m") return; const l = lab(a.h, a.k); if (l) cr.push([j, a.a === "g" ? "▸ " + l : l]); });
  const mn = (typeof perOn === "function" && perOn()); let gd = !mn; try { const g0 = localStorage.getItem("cib_stguide"); gd = mn ? g0 === "1" : g0 !== "0"; } catch (e) { }
  const sa0 = typeof startAi === "function" ? startAi() : -1, home0 = sa0 >= 0 ? F.accs.size === 1 && F.accs.has(sa0) && !(F.gx && F.gx.size) : B.dflt;   // หน้าเริ่มต้น = บัญชีที่คดีกำหนด (ถ้ามี)
  const busy = STV.acts.some((a) => a.h >= 0) || !home0 || F.from !== DB.lo || F.to !== DB.hi || F.min;
  const hd = `<div class="flsxh" style="width:${Math.max(280, (box.clientWidth || 900) - 6)}px">
    <div class="flsxt">${mn && !busy ? "" : `<button type="button" class="chip flsxr${busy ? " on" : ""}" data-stv="rs" title="กลับหน้าเริ่มต้น — บัญชีรับบริจาค เข้า-ออก รวมประเภท (ล้างตัวกรองและการคลี่ · กด ย้อนกลับ คืนตัวกรองได้)">↺ กลับหน้าเริ่มต้น</button>`}
      <span class="flsxc"${mn && !cr.length ? " hidden" : ""}><b>${mn ? "" : "เส้นทางที่คลี่:"}</b> <button type="button" data-stv="c:-1" class="${cr.length ? "" : "cur"}">เริ่มต้น</button>${cr.map(([j, l], i) => ` › <button type="button" data-stv="c:${j}" class="${i === cr.length - 1 ? "cur" : ""}">${esc(l)}</button>`).join("")}</span>
      ${gd ? "" : `<button type="button" class="chip sm" data-stv="gdo" title="แสดงไกด์การใช้งาน">${mn ? "?" : "? ไกด์"}</button>`}<button type="button" class="chip sm" data-stv="help" title="ชาร์ตนี้นับยอดอย่างไร">${mn ? "ⓘ" : "ⓘ นับยอดอย่างไร"}</button></div>
    ${gd ? `<div class="flsxg"><span><i>1</i>กด <b>＋</b> บนกล่อง = แยกเป็นกลุ่ม / รายบัญชี</span><span><i>2</i>กด <b>▸</b> = ดูว่าเงินไปไหนต่อ (เพิ่มคอลัมน์ทางขวา)</span><span><i>3</i><b>↺</b> กลับหน้าเริ่มต้นได้ทุกเมื่อ · <b>≡</b> = ดูรายการ</span><button type="button" class="chip sm" data-stv="gd" title="ซ่อนไกด์ (จำในเครื่องนี้)">ซ่อนไกด์ ✕</button></div>` : ""}
    ${B.hops.length > 1 ? `<div class="flnote flv">${vPill("คอลัมน์ทอดถัดไป", "เงินออกทั้งหมดของบัญชีในกล่องที่กด ▸ ในช่วงที่กรอง", "mu", "ไม่ใช่เฉพาะเงินที่มาจากกล่องก่อนหน้า — ไล่เฉพาะเงินก้อนใช้ หน้าหลัก › ไล่ก้อนเงิน")}</div>` : ""}</div>`;
  const sx0 = box.scrollLeft, ssg = [...(F.accs || [])].join(",") + "|" + [...(F.gx || [])].join(",") + "|" + F.from + "|" + F.to + "|" + (F.min || 0);   // คงตำแหน่งเลื่อนเมื่อกด ＋ / ▸ (เดิมเด้งกลับคอลัมน์บัญชีกลางทุกครั้ง ; ผู้ใช้แจ้ง 10 ธ.ค. 69)
  box.innerHTML = hd + `<svg class="flsx" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + 8}" width="${W}" height="${H + 8}" role="img" aria-label="ชาร์ตเส้นเงินแบบค่อย ๆ คลี่">${svg}</svg>`;
  if (STV._ss === ssg) box.scrollLeft = sx0;
  else { STV._ss = ssg; if (nar && !STV.acts.some((a) => a.h >= 0) && W > box.clientWidth) box.scrollLeft = Math.max(0, cols[1].x - 6); }   // เลื่อนไปคอลัมน์บัญชีกลางเฉพาะครั้งแรกของชุดตัวกรอง   // จอแคบ : เปิดมาเห็นคอลัมน์บัญชีกลาง + เงินออก ก่อน (เลื่อนซ้ายดูเงินเข้า)
}
/* ---------- กด ---------- */
function stAct(a) {                                                     // เพิ่ม / เอาออก การกด (ขยาย x · ไปต่อ g · แสดงเพิ่ม m)
  const A = STV.acts, i = A.findIndex((z) => z.h === a.h && z.a === a.a && z.k === a.k);
  if (a.a === "m") { A.push(a); return; }
  if (i >= 0) { A.splice(i, 1); if (a.a === "g") STV.acts = A.filter((z) => z.h <= a.h); return; }   // กดซ้ำ = ยุบ
  if (a.a === "g") STV.acts = A.filter((z) => z.h < a.h || (z.h === a.h && z.a !== "g")).concat([a]);
  else A.push(a);
}
function stFind(h, k) { const B = stBuild(); const c = h < 0 ? B.left : (B.hops[h] || {}).items || []; return { B, it: c.find((x) => x.k === k), S: h < 0 ? B.root : (B.hops[h] || {}).S }; }
function stReset() {
  const s = fSnap(), h = FHIST, n = clrAllN() || F.fls !== "st";
  if (typeof LA !== "undefined") { LA.sel.clear(); LA.res = null; LA.hit = null; LA.kind = ""; LA.tabbed = false; }
  resetF(); if (typeof startF === "function") startF(); FHIST = h; if (n) FHIST.push(s); STV = { sig: "", acts: [] };
  if (typeof toast === "function") toast("กลับหน้าเริ่มต้นแล้ว" + (n ? " — กด ย้อนกลับ เพื่อคืนตัวกรองเดิม" : ""));
  pAna(); const w = $("#flWs"); if (w) w.scrollIntoView({ behavior: "smooth", block: "start" });
}
function stRs() { STV = { sig: "", acts: [] }; STSEL = null; try { localStorage.removeItem("cib_stguide"); } catch (e) { } }   // ปุ่ม กลับมุมมองเริ่มต้น (app.js เรียก) : ยุบกล่องที่คลี่ คงตัวกรอง
/* กล่องที่กดล่าสุด (แยก ＋ / ไปต่อ ▸) : ตัวเลขและตารางใต้ผังเป็นของกล่องนั้น ผังทำงานเหมือนเดิม (anascope.js ; ผู้ใช้สั่ง 14 ธ.ค. 69) */
let STSEL = null;
const stSelOk = () => !!STSEL && STSEL.sig === STV.sig && STV.acts.some((a) => a.a === STSEL.a && a.h === STSEL.h && a.k === STSEL.k);   // กล่องยังคลี่อยู่ในผังเดิม (กลับหน้าเริ่มต้น / เปลี่ยนบัญชีกลาง = เลิกเลือกเอง)
window.stSel = () => (stSelOk() ? STSEL.h + ":" + STSEL.k + "|" + STV.sig : "");
window.stSelOff = (d) => { const z = STSEL; STSEL = null; if (d && z) drawFlowStart($("#flow")); };
window.stScope = (m, X) => {
  if (!stSelOk()) return null; const { B, it, S } = stFind(STSEL.h, STSEL.k), h = STSEL.h; if (!it || !S) return null; const A1 = it.kind === "A", s = { nm: it.lab.replace(/^⟲\s*/, ""), sub: it.ac || "", c: it.col };
  const C = A1 ? new Set(it.recs.map((e) => e.k)) : new Set(), ais = A1 ? it.ais || [] : [], src = h < 0 ? "" : h === 0 ? (B.dflt ? "บัญชีรับบริจาค" : "บัญชีที่เลือก") : ((B.hops[h - 1].items.find((x) => x.k === B.hops[h].srcK) || {}).lab || "กล่องก่อนหน้า");
  s.m = A1 ? m : "f"; if (A1) s.modes = [["f", h < 0 ? "เฉพาะยอดในกล่อง" : `เฉพาะที่รับจาก ${src}`, "เท่ากับยอดในกล่อง"], ["a", "ทุกรายการของบัญชีนี้", "ทุกรายการเข้า-ออกที่มีในระบบ"]]; else if (src) s.sub = `จาก ${src}`;
  if (s.m === "a") { if (ais.length) { s.FA = new Set(ais); s.rows = X.all(s.FA); } else { s.FC = C; s.flip = true; s.rows = X.swap(s, filterTx); } s.file = s.nm; return s; }
  s.FA = new Set(S); if (A1 || it.lp) s.FC = new Set(it.recs.map((e) => e.k)); else s.FG = new Set(it.grp); const inS = h === 0 && (/^[TG]:r(:|$)/.test(it.k) || (A1 && ais.length > 0 && ais.every((ai) => S.has(ai)))); if (inS) s.inn = 1; else s.FK = new Set(h < 0 ? IN_K : DB.kinds.map((_, i) => i).filter((i) => !IN_K.includes(i))); s.rows = X.swap(s, filterTx); if (inS && A1) s.rows = s.rows.filter((i) => ais.includes(IN_K.includes(DB.tx[i][2]) ? DB.tx[i][0] : CPAI.get(cpOf(i)))); s.file = h < 0 ? s.nm : `${src} กับ ${s.nm}`; return s; };
function stClick(el, e) {
  const v = el.dataset.stv, p = v.split(":"), redraw = () => { drawFlowStart($("#flow")); if (window.ascSync) ascSync(); };
  if (v === "rs") return stReset();
  if (v === "gd" || v === "gdo") { try { localStorage.setItem("cib_stguide", v === "gd" ? "0" : "1"); } catch (x) { } return redraw(); }
  if (v === "help") return stHelp();
  if (v === "dn") { const hb = $("#dnHint"); return typeof dnNames === "function" && dnNames(hb, stRoot().filter((ai) => DB.groups[DB.accounts[ai].g][0] === "t1")); }
  if (p[0] === "c") { const j = +p[1]; STV.acts = j < 0 ? STV.acts.filter((a) => a.h < 0) : STV.acts.filter((a, i) => i <= j || a.h < 0); return redraw(); }
  if (p[0] === "mid") { const ai = +p[1], s = fSnap(); s._y = scrollY; FHIST.push(s); const only = F.accs.size === 1 && F.accs.has(ai) && !(F.gx && F.gx.size); F.accs = new Set(only ? [] : [ai]); F.gx = new Set(); return ANA_UPD ? ANA_UPD() : redraw(); }
  const h = +p[1], k = p.slice(2).join(":");
  const mark = () => { const on_ = STV.acts.some((a) => a.a === p[0] && a.h === h && a.k === k); if (on_) STSEL = { a: p[0], h, k, sig: STV.sig }; else if (STSEL && STSEL.h === h && STSEL.k === k) STSEL = null; };
  if (p[0] === "x") { stAct({ h, a: "x", k }); mark(); return redraw(); }
  if (p[0] === "m") { stAct({ h, a: "m", k }); return redraw(); }
  if (p[0] === "g") { stAct({ h, a: "g", k }); mark(); redraw(); const fl = $("#flow"); if (fl && STV.acts.some((a) => a.a === "g" && a.h === h && a.k === k)) setTimeout(() => fl.scrollTo({ left: fl.scrollWidth, behavior: "smooth" }), 30); return; }
  if (p[0] === "l") { const { it, S } = stFind(h, k); if (!it || !S) return;   // ดูรายการ = กรองทั้งหน้าเป็นบัญชีต้นทาง ⇄ คู่โอนของกล่อง (ย้อนกลับได้)
    const s = fSnap(); s._y = scrollY; FHIST.push(s);
    F.accs = new Set(S); F.gx = new Set(); F.cpg = new Set(); F.cpa = new Set();
    if ((it.kind === "T" || it.kind === "G") && !it.lp) F.cpg = new Set(it.grp); else F.cpa = new Set(it.recs.map((e) => e.k));
    F.kinds = new Set(h < 0 ? IN_K : DB.kinds.map((_, i) => i).filter((i) => !IN_K.includes(i)));
    if (ANA_UPD) ANA_UPD(); toast("ตารางด้านล่าง = รายการของกล่องนี้ · กด ย้อนกลับ เพื่อกลับชาร์ตเริ่มต้น");
    setTimeout(() => { const t = $("#txH"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60); return; }
}
function stHelp() {
  const T = ST_T.map(([k, l, cs]) => { const g = DB.groups.filter((x) => (cs ? cs.includes(x[0]) : !ST_T.some((t) => t[2] && t[2].includes(x[0])) && !["t1", "don"].includes(x[0]))).map((x) => x[1].split(" (")[0]); return `<li><b>${esc(l)}</b> — ${esc(g.join(" · ") || "–")}</li>`; }).join("");
  openModal(`<h3>ชาร์ตเริ่มต้นแบบค่อย ๆ คลี่ — นับยอดอย่างไร</h3>
    <ul class="flsxhl"><li>ยอด = ทุกรายการตาม statement ในช่วงเวลาและยอดขั้นต่ำที่กรอง · รายการที่เห็นจาก statement ฝั่งผู้รับฝั่งเดียว (statement ผู้โอนไม่ครอบคลุมช่วงนั้น) นับด้วย โดยตัดรายการคู่ที่เห็นทั้ง 2 ฝั่งออก</li>
    <li>คอลัมน์กลาง = บัญชีรับบริจาค (ไม่ได้เลือกบัญชี) หรือบัญชีที่เลือก ; เข้า / ออก ในกล่อง = ยอดรวมทั้งหมดของบัญชีนั้น รวมการโอนระหว่างกันเอง</li>
    <li>⟲ = โอนระหว่างบัญชีในคอลัมน์กลาง / กลับเข้าบัญชีกลาง — ไม่นับซ้ำในคอลัมน์เงินเข้า</li>
    <li>คอลัมน์ทอดถัดไป (กด ▸) = เงินออกทั้งหมดของบัญชีที่มี statement ในกล่องนั้น ในช่วงที่กรอง — <b>ไม่ใช่การไล่ก้อนเงิน</b> (ไล่เฉพาะเงินก้อนใช้ หน้าหลัก › ไล่ก้อนเงิน / แท็บ วิเคราะห์ › ไล่เงิน)</li>
    <li>เงินบริจาคในตารางรายการเป็นยอดรวมรายเดือน — รายชื่อผู้บริจาครายคนกดที่กล่องเงินบริจาค</li>
    <li>ใช้ได้กับตัวกรองบัญชี / ช่วงเวลา / ยอดขั้นต่ำ — มีตัวกรองคู่โอน / ประเภทรายการ / คำค้น / คู่ถอน-ฝาก = แสดงชาร์ตแบบรวมยอดต่อคู่แทน</li></ul>
    <h4>ประเภทกล่อง</h4><ul class="flsxhl">${T}</ul>
    <p style="text-align:right"><button class="chip" onclick="closeModal()">ปิด</button></p>`);
}
function stNote(box) {                                                  // รูปแบบ ค่อย ๆ คลี่ แต่มีตัวกรองที่ใช้ไม่ได้ -> ชาร์ตแบบรวมยอดต่อคู่ + ป้ายบอก
  if (!box || F.fls !== "st" || F.dn) return; const w = stWhy(); if (!w || box.querySelector(".flsxn0")) return;
  box.insertAdjacentHTML("afterbegin", `<div class="flnote flv flsxn0">${vPill("ค่อย ๆ คลี่", "ใช้ไม่ได้กับตัวกรอง " + w, "mu", "หน้าเริ่มต้นแบบค่อย ๆ คลี่ใช้กับตัวกรองบัญชี / ช่วงเวลา / ยอดขั้นต่ำ — ตอนนี้แสดงแบบรวมยอดต่อคู่")}<button type="button" class="chip sm flsxr on" data-stv="rs">↺ กลับหน้าเริ่มต้น</button></div>`);
}
