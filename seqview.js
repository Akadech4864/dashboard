/* ลำดับเหตุการณ์ (เลนรายบัญชี) + ภาพคู่บัญชี ไป-กลับ — ผู้ใช้เลือกจากภาพข้อเสนอ 7 ธ.ค. 69
   ไฟล์นี้อ่านข้อมูลอย่างเดียว : ไม่แก้ตัวกรอง ไม่แตะเครื่องไล่เงิน ; ใช้รายการชุดเดียวกับตาราง (FA_IDX) ผลรวมจึงเท่าตาราง
   - drawFlowSeq(box)                 มุมมอง "ลำดับเหตุการณ์" ของแถว เส้นเงิน : 1 ลูกศร = 1 รายการจริง เรียงตามเวลา เลนละ 1 บัญชี (ครบทุกรายการ แบ่งหน้า)
   - seqOpen(i)                       หน้าต่าง "ก่อน-หลังรายการนี้" : รายการของบัญชีผู้โอน / ผู้รับ ที่มี statement รอบรายการ i (ไม่เปลี่ยนตัวกรองของหน้า)
   - flowPairOn() / drawFlowPair(box) เลือกทั้งบัญชีและคู่โอน = ภาพคู่บัญชี ฝั่งที่โอนออกมากกว่าอยู่ซ้ายเสมอ จึงได้ภาพเดียวกันไม่ว่าเลือกฝั่งใดเป็นบัญชี
   ห้ามเขียนชื่อบุคคล / ชื่อคดีในไฟล์นี้ (ไฟล์สาธารณะ) — ป้ายทั้งหมดมาจากข้อมูลที่เข้ารหัส */
const SQ_PER = 120, SQ_WIN = [1, 3, 7, 30], SQ_MINS = [0, 10000, 100000, 1000000], SQ_CAP = 240;
let SQP = { sig: "", page: 0 }, SQM = null, PVL = null;

/* ผู้โอน / ผู้รับ ของรายการ — บัญชีที่มี statement ใช้คีย์เดียวกัน ไม่ว่าเห็นจาก statement ฝั่งใด */
function sqEnds(i) {
  const r = DB.tx[i], ci = cpOf(i), cai = CPAI.get(ci), inn = IN_K.includes(r[2]);
  const A = { k: acK(r[0]), ai: r[0], ci: -1 }, C = cai != null ? { k: acK(cai), ai: cai, ci } : { k: cpK(ci), ai: -1, ci };
  return inn ? [C, A] : [A, C];
}
function sqInfo(p) {
  if (p.ai >= 0) { const a = DB.accounts[p.ai]; return { lab: a.name || `${a.bank} ${a.acc}`, sub: `${a.bank} ${a.acc}`, col: (typeof pcCol === "function" && pcCol("a" + p.ai)) || DB.groups[a.g][2], g: a.g }; }
  const c = DB.cps[p.ci], gl = DB.groups[c[3]][1].split(" (")[0];
  return { lab: cpN(p.ci) || (c[0] ? `${c[2]} ${c[0]}` : gl), sub: `${c[2] || ""} ${c[0] || ""}`.trim(), col: (typeof pcCol === "function" && pcCol("c" + p.ci)) || DB.groups[c[3]][2], g: c[3] };
}
const sqCut = (s, n) => { s = String(s || ""); return s.length > n ? s.slice(0, Math.max(1, n - 1)) + "…" : s; };
/* เรียงตามเวลา + ตัดแถวซ้ำของรายการเดียวกันที่เห็นจาก statement 2 ฝั่ง (เก็บแถวโอนออก) */
function sqRows(idx) {
  mirInit();
  const S = new Set(idx), sec = (i) => { const s = txSec(i); return s >= 0 ? s : 0; };
  return idx.filter((i) => { if (!IN_K.includes(DB.tx[i][2])) return true; const j = MIRO[i]; return !(j >= 0 && S.has(j)); })
    .sort((a, b) => DB.tx[a][1] - DB.tx[b][1] || sec(a) - sec(b) || a - b);
}
/* เลนของหน้าที่แสดง : บัญชีที่ต้องอยู่ซ้าย (ฝั่งบัญชีตามตัวกรอง / รายการตั้งต้น) ก่อน แล้วเรียงตามยอด ; เกินความกว้าง = เลนสุดท้ายรวม (ชื่อเขียนบนลูกศรทุกรายการ) */
function sqLanes(rows, W, first) {
  const T = new Map();
  for (const i of rows) { const v = DB.tx[i][3]; for (const p of sqEnds(i)) { let o = T.get(p.k); if (!o) T.set(p.k, (o = { k: p.k, p, v: 0 })); o.v += v; } }
  const L = [...T.values()].map((o) => ({ ...o, f: first(o.p) })).sort((a, b) => (a.f < 0) - (b.f < 0) || (a.f >= 0 && b.f >= 0 ? a.f - b.f : 0) || b.v - a.v);
  const nar = W < 520, TW = nar ? 52 : 78, mn = nar ? 84 : 128, max = Math.max(3, Math.min(9, Math.floor((W - TW) / mn))), show = L.length > max ? L.slice(0, max - 1) : L, rest = L.length - show.length;
  const nL = show.length + (rest ? 1 : 0), LW = Math.max(mn, Math.min(300, (W - TW) / Math.max(1, nL))), pos = new Map();
  if (typeof pcSet === "function") pcSet(show.map((o) => pcKey(o.p.ai >= 0 ? "a" + o.p.ai : "c" + o.p.ci)));
  show.forEach((o, j) => { o.inf = sqInfo(o.p); pos.set(o.k, j); });
  return { show, rest, nL, LW, TW, W: Math.ceil(TW + LW * nL), x: (j) => TW + LW * (j + 0.5), of: (k) => (pos.has(k) ? pos.get(k) : nL - 1), has: (k) => pos.has(k) };
}
const sqUm = (i, x, y) => (window.useMk && window.useTx ? useMk(x, y, 8.5, useTx(i)) : "");   // สัญลักษณ์ประเภทการใช้เงินของรายการเงินออก (ไม่มีข้อมูลประเภท = ไม่แสดง)
const sqLo = (g, x1, x2, y) => (g ? `<g transform="translate(${((x1 + x2) / 2).toFixed(1)} ${y + 5}) scale(.74)">${g}</g>` : "");   // วางใต้เส้น ไม่ทับชื่อ / ยอดที่อยู่เหนือเส้น
function sqHp(i, x1, x2, y, dir, c) {                                   // เส้นเหลือง = เงินไปถึงการช่วยเหลือ (helpmk.js)
  const z = typeof hpRow === "function" ? hpRow(i) : ""; return z ? hpDraw([[`M${(x1 + dir * 4).toFixed(1)},${y} H${(x2 - dir * 12).toFixed(1)}`, z, c]], [[x2, y, z, c, "", dir < 0 ? "l" : ""]]) + (z === "via" ? sqLo(sqUm(i, 0, 0), x1, x2, y) : sqLo(hpBadge(0, 0, z, hpTx(i).t), x1, x2, y)) : sqLo(sqUm(i, 0, 0), x1, x2, y);
}
function sqSvg(rows, L, o) {
  const RH = 30, HD = 46, DB_ = 22, mc = Math.max(8, Math.floor((L.LW - 18) / 6.6)), day = (i) => min2iso(DB.tx[i][1]).slice(0, 10);
  let y = HD + 8, body = "", last = "", cnt = 0;
  const names = () => L.show.map((s, j) => `<text class="fl2" x="${L.x(j).toFixed(1)}" y="${(y + 15).toFixed(1)}" text-anchor="middle">${esc(sqCut(s.inf.lab, mc))}</text>`).join("") +
    (L.rest ? `<text class="fl2" x="${L.x(L.nL - 1).toFixed(1)}" y="${(y + 15).toFixed(1)}" text-anchor="middle">รายอื่น</text>` : "");
  for (const i of rows) {
    const r = DB.tx[i], d = day(i);
    if (d !== last || cnt >= 20) {                                      // แถบวันที่ (ซ้ำชื่อเลนให้อ่านได้เมื่อเลื่อนลง)
      body += `<rect class="sqday" x="0" y="${y}" width="${L.W}" height="${DB_}"/><text class="flh" x="4" y="${y + 15}">${esc(dtD(d))}</text>` + (y > HD + 8 ? names() : "");
      y += DB_; last = d; cnt = 0; }
    cnt++;
    const [f, t] = sqEnds(i), jf = L.of(f.k), jt = L.of(t.k), fi = L.has(f.k) ? null : sqInfo(f), ti = L.has(t.k) ? null : sqInfo(t), fI = fi || L.show[jf].inf, tI = ti || L.show[jt].inf;
    const yc = y + 20, x1 = L.x(jf), same = jf === jt, x2 = same ? x1 + Math.min(46, L.LW / 2 - 10) : L.x(jt), dir = x2 >= x1 ? 1 : -1, col = fI.col;
    const amt = `${o.tag && o.tag(i) ? o.tag(i) + " · " : ""}${fmt(r[3])}${(r[5] || 1) > 1 ? ` (${fmt0(r[5])} ครั้ง)` : ""}`, nm = (fi ? sqCut(fi.lab, 18) + " → " : "") + amt + (ti ? " → " + sqCut(ti.lab, 18) : "");
    const tw = nm.length * 6.2, lx = same ? x2 + 6 : Math.max(L.TW + tw / 2, Math.min(L.W - 4 - tw / 2, x1 + dir * L.LW / 2)), an = same ? "start" : "middle";   // ป้ายที่มีชื่อ (เลนรายอื่น) ไม่ล้นขอบ
    const tip = `${fI.lab}${fI.sub ? " " + fI.sub : ""} → ${tI.lab}${tI.sub ? " " + tI.sub : ""} : ${fmt(r[3])} บาท · ${dTh(d)} ${txT(i)}${txCh(i) ? " · " + txCh(i) : ""} · กด = ดูรายการก่อน-หลังของรายการนี้`;
    body += `<g class="sqr${o.focus === i ? " sqf" : ""}" data-sq="${i}"${o.tip ? ` data-tip="${esc(tip)}"` : ""}>${o.tip ? "" : `<title>${esc(tip)}</title>`}<rect class="sqhit" x="0" y="${y}" width="${L.W}" height="${RH}"/>` +
      `<text class="fl2" x="4" y="${yc + 4}">${esc(/^\d/.test(txT(i)) ? txT(i).slice(0, 5) : txT(i))}</text>` +
      `<line x1="${x1.toFixed(1)}" y1="${yc}" x2="${(x2 - dir * 6).toFixed(1)}" y2="${yc}" stroke="${col}" stroke-width="1.8"/><circle cx="${x1.toFixed(1)}" cy="${yc}" r="2.6" fill="${col}"/>` +
      `<path d="M${x2.toFixed(1)},${yc} l${-dir * 9},-4.5 v9 z" fill="${col}"/>` + sqHp(i, x1, x2, yc, dir, col) +
      `<text class="sqa" x="${lx.toFixed(1)}" y="${same ? yc + 4 : yc - 6}" text-anchor="${an}">${esc(nm)}</text></g>`;
    y += RH;
  }
  const H = y + 8;
  const head = L.show.map((s, j) => { const x = L.x(j) - L.LW / 2 + 5, w = L.LW - 10;
    return `<g><title>${esc(s.inf.lab + (s.inf.sub ? " " + s.inf.sub : ""))}</title><rect class="sqhd" x="${x.toFixed(1)}" y="2" width="${w.toFixed(1)}" height="${HD - 6}" rx="6" stroke="${s.inf.col}"/><rect x="${x.toFixed(1)}" y="2" width="${w.toFixed(1)}" height="5" rx="2" fill="${s.inf.col}"/>` +
      `<text class="fl1" x="${L.x(j).toFixed(1)}" y="23" text-anchor="middle">${esc(sqCut(s.inf.lab, mc))}</text><text class="fl2" x="${L.x(j).toFixed(1)}" y="37" text-anchor="middle">${esc(sqCut(s.inf.sub, mc + 2))}</text></g>`; }).join("") +
    (L.rest ? `<rect class="sqhd" x="${(L.x(L.nL - 1) - L.LW / 2 + 5).toFixed(1)}" y="2" width="${(L.LW - 10).toFixed(1)}" height="${HD - 6}" rx="6" stroke="#B0B8C4"/><text class="fl1" x="${L.x(L.nL - 1).toFixed(1)}" y="23" text-anchor="middle">รายอื่น ${fmt0(L.rest)} ราย</text><text class="fl2" x="${L.x(L.nL - 1).toFixed(1)}" y="37" text-anchor="middle">ชื่ออยู่บนลูกศร</text>` : "");
  const life = Array.from({ length: L.nL }, (_, j) => `<line class="sql" x1="${L.x(j).toFixed(1)}" x2="${L.x(j).toFixed(1)}" y1="${HD}" y2="${H - 4}"/>`).join("");
  return `<svg class="sqsvg" width="${L.W}" height="${H}" viewBox="0 0 ${L.W} ${H}">${life}${head}${body}</svg>`;
}
/* รุ่น ผู้โอน → บัญชีหลัก → ผู้รับ (ผู้ใช้สั่ง 13 ธ.ค. 69 "ปรับในกล่องไล่ย้อนนี้ด้วย" = แบบเดียวกับแท็บ ตามเวลา) : ซ้าย = ผู้โอนเข้า · กลาง = บัญชีของรายการตั้งต้นที่มี statement (1 หรือ 2 บัญชี) · ขวา = ผู้รับ
   ชื่อ / เลขบัญชี / กล่อง / เส้น = สีประจำบัญชี ; เปิดเฉพาะเว็บที่รวมรายบุคคล (perOn) */
const sq2On = () => typeof nuOn === "function" && nuOn() && typeof avTx === "function" && typeof pcTint === "function" && typeof bqMx === "function";
function sq2Foc(rows, E0) {                                              // บัญชีหลัก (คีย์) ไม่เกิน 2 บัญชี ครอบทุกรายการ ; ไม่ได้ = null (ใช้แบบเลนเดิม)
  if (E0) { const f = E0.filter((p) => p.ai >= 0); return f.length ? (f.length === 2 && f[0].k === f[1].k ? [f[0]] : f) : null; }
  const N = new Map(); for (const i of rows) for (const p of sqEnds(i)) if (p.ai >= 0) { const o = N.get(p.k) || { p, n: 0 }; o.n++; N.set(p.k, o); }
  const L = [...N.values()].sort((a, b) => b.n - a.n).slice(0, 2).map((o) => o.p), S = new Set(L.map((p) => p.k));
  return L.length && rows.every((i) => sqEnds(i).some((p) => S.has(p.k))) ? L : null;
}
function sq2Svg(rows, FO, W0, focus) {
  const nF = FO.length, K = new Map(FO.map((p, j) => [p.k, j])), nar = W0 < 700, RH = 38, I = new Map(), inf = (p) => { let o = I.get(p.k); if (!o) { o = sqInfo(p); if (/^[\sx0]*$/.test(o.sub)) o.sub = ""; I.set(p.k, o); } return o; };
  if (typeof pcSet === "function") pcSet(FO.map((p) => pcKey("a" + p.ai)));
  const lb = (x, y, t, o) => avTx(x, y, t, o).replace("<text ", '<text stroke="#fff" stroke-width="3.5" stroke-opacity=".9" paint-order="stroke" ');
  const chip = (x, y, o, w, h, al) => { const ink = avInk(o.col); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${pcTint(o.col, 0.82)}" stroke="${o.col}" stroke-width="1.5"/><rect x="${x}" y="${y}" width="6" height="${h}" rx="3" fill="${o.col}"/>` + avTx(x + 13, y + (o.sub ? 13.5 : 20.5), avCut(o.lab, w - 18, 11.5, 1), { s: 11.5, b: 1, c: ink }) + (o.sub ? avTx(x + 13, y + 26.5, avCut(o.sub, w - 18, 10.5), { s: 10.5, c: ink }) : ""); };
  const tip = (i, a, b) => `${a.lab}${a.sub ? " " + a.sub : ""} → ${b.lab}${b.sub ? " " + b.sub : ""} : ${fmt(DB.tx[i][3])} บาท · ${dtTi(i)}${txCh(i) ? " · " + txCh(i) : ""} · กด = ย้ายรายการตั้งต้นมารายการนี้`;
  const hm = (i) => (/^\d/.test(txT(i)) ? txT(i).slice(0, 5) : ""), S = { in: [0, 0], out: [0, 0], mid: [0, 0] };
  for (const i of rows) { const [a, b] = sqEnds(i), z = K.has(a.k) ? (K.has(b.k) ? "mid" : "out") : "in"; S[z][0] += DB.tx[i][3]; S[z][1]++; }
  let y = 4, s = "", day = "";
  if (nar) {                                                             // จอแคบ : 1 รายการ = 1 กล่อง สีของอีกฝ่าย แถบซ้าย = สีผู้โอน
    for (const i of rows) { const d = min2iso(DB.tx[i][1]).slice(0, 10), [a, b] = sqEnds(i), A = inf(a), B = inf(b), out = K.has(a.k), o = out ? B : A, me = out ? A : B, x = out ? 58 : 44, w = W0 - x - 4, amt = bqMx(DB.tx[i][3]), aw = susW(amt, 12, 1), ink = avInk(o.col);
      if (d !== day) { day = d; s += `<rect x="0" y="${y}" width="${W0}" height="22" rx="5" fill="#EDF2F7"/>` + avTx(8, y + 15.5, dtD(d), { s: 12.5, b: 1, c: "#00264D" }); y += 27; }
      s += `<g class="sqr${focus === i ? " sqf" : ""}" data-sq="${i}"><title>${esc(tip(i, A, B))}</title><rect class="sqhit" x="0" y="${y - 3}" width="${W0}" height="52"/>` + avTx(4, y + 16, hm(i), { s: 11, c: "#546E7A" }) + `<rect x="${x}" y="${y}" width="${w}" height="46" rx="8" fill="${pcTint(o.col, 0.84)}" stroke="${o.col}" stroke-width="1.4"/><rect x="${x}" y="${y}" width="6" height="46" rx="3" fill="${A.col}"/>` + avTx(x + 13, y + 15, avCut(o.lab, w - 30 - aw, 12, 1), { s: 12, b: 1, c: ink }) + avTx(x + w - 8, y + 15, amt, { a: "end", s: 12, b: 1, c: out ? "#B3372C" : "#1558B0" }) + (o.sub ? avTx(x + 13, y + 29, avCut(o.sub, w - 24, 10.5), { s: 10.5, c: ink }) : "") + avTx(x + 13, y + 41, avCut(out ? `รับจาก ${me.lab}` : `โอนเข้า ${me.lab}`, w - 24, 10), { s: 10, c: "#546E7A" }) + ((z) => (z ? hpDraw([[`M${x - 5},${y + 2} V${y + 44}`, z, A.col]], []) + (z === "via" ? "" : hpBadge(x + w - 12, y + 34, z, hpTx(i).t) + (window.useRoMk ? useRoMk(x + w - 34, y + 34, 9.5, i) : "")) : sqUm(i, x + w - 14, y + 34)))(typeof hpRow === "function" ? hpRow(i) : "") + "</g>"; y += 52; }
    return `<svg class="sqsvg" width="${W0}" height="${y + 4}" viewBox="0 0 ${W0} ${y + 4}" font-family="${AV_FONT}">${pcSvgS(s)}</svg>`;
  }
  const G = 58, CH = Math.max(176, Math.min(250, Math.round(W0 * 0.2))), GP = Math.max(112, Math.floor((W0 - G - 2 * CH - 16) / (nF + 1))), XI = G, XF = FO.map((_, j) => G + CH + GP * (j + 1)), XO = G + CH + GP * (nF + 1), W = XO + CH + 10, fi = FO.map(inf);
  const head = (x, w, t, sub, col) => `<rect x="${x}" y="4" width="${w}" height="44" rx="9" fill="${pcTint(col, 0.8)}" stroke="${col}" stroke-width="1.8"/><rect x="${x}" y="4" width="${w}" height="5" rx="2.5" fill="${col}"/>` + avTx(x + w / 2, 24, avCut(t, w - 12, 12.5, 1), { a: "middle", s: 12.5, b: 1, c: avInk(col) }) + avTx(x + w / 2, 40, avCut(sub, w - 12, 10.5), { a: "middle", s: 10.5, c: avInk(col) });
  const HW = Math.min(212, GP - 10); s += head(XI, CH, "ผู้โอนเข้า", `${fmt0(S.in[1])} ครั้ง · ${bqMx(S.in[0])}`, "#8FA3B8") + fi.map((o, j) => head(XF[j] - HW / 2, HW, o.lab, o.sub, o.col)).join("") + head(XO, CH, "ผู้รับ", `${fmt0(S.out[1])} ครั้ง · ${bqMx(S.out[0])}`, "#8FA3B8");
  y = 56; const y0 = y;
  for (const i of rows) { const d = min2iso(DB.tx[i][1]).slice(0, 10), [a, b] = sqEnds(i), A = inf(a), B = inf(b), ja = K.get(a.k), jb = K.get(b.k), sc = pcDeep(A.col), amt = `${bqMx(DB.tx[i][3])}${(DB.tx[i][5] || 1) > 1 ? ` (${fmt0(DB.tx[i][5])} ครั้ง)` : ""}`;
    if (d !== day) { day = d; s += `<rect x="0" y="${y}" width="${W}" height="22" fill="#EDF2F7"/>` + avTx(8, y + 15.5, dtD(d), { s: 12, b: 1, c: "#00264D" }) + fi.map((o, j) => avTx(XF[j], y + 15, avCut(o.lab, GP - 16, 10.5), { a: "middle", s: 10.5, c: "#78909C" })).join(""); y += 24; }
    const m = y + RH / 2; let g = avTx(8, m + 4, hm(i), { s: 11, c: "#546E7A" });
    const x1 = ja != null ? XF[ja] : XI + CH, x2 = jb != null ? XF[jb] : XO, dir = x2 >= x1 ? 1 : -1;
    g += (ja != null ? `<circle cx="${x1}" cy="${m}" r="4.5" fill="${sc}"/>` : chip(XI, m - 16, A, CH, 32)) + `<path d="M${x1},${m} H${x2 - dir * (jb != null ? 12 : 10)}" stroke="${sc}" stroke-width="2.2"/><path d="M${x2 - dir * (jb != null ? 4 : 2)},${m} l${-dir * 9},-4.8 v9.6 z" fill="${sc}"/>` + (jb != null ? "" : chip(XO, m - 16, B, CH, 32)); { const z = typeof hpRow === "function" ? hpRow(i) : "", xe = x2 - dir * (jb != null ? 4 : 2); if (z) g += hpDraw([[`M${x1 + dir * 4},${m} H${xe - dir * 12}`, z, sc]], [[xe, m, z, sc, "", dir < 0 ? "l" : ""]]) + (z === "via" || jb != null ? "" : hpBadge(XO + CH - 2, m + 13, z, hpTx(i).t) + (window.useRoMk ? useRoMk(XO + CH - 24, m + 13, 9.5, i) : "")); if (!z || z === "via") g += jb != null ? sqUm(i, (x1 + x2) / 2 + 30, m) : sqUm(i, XO + CH - 4, m + 11); }
    const lx = jb != null && ja == null ? x2 - 18 : x1 + dir * 12; g += lb(lx, m - 5, amt, { a: (jb != null && ja == null) || dir < 0 ? "end" : "start", s: 12, b: 1, c: avInk(A.col) });
    s += `<g class="sqr${focus === i ? " sqf" : ""}" data-sq="${i}" data-nwt="1"><title>${esc(tip(i, A, B))}</title><rect class="sqhit" x="0" y="${y}" width="${W}" height="${RH}"/>${g}</g>`; y += RH; }
  const bg = fi.map((o, j) => `<rect x="${XF[j] - 10}" y="${y0}" width="20" height="${y - y0}" fill="${o.col}" fill-opacity=".13"/><path d="M${XF[j]},${y0} V${y}" stroke="${o.col}" stroke-width="2" stroke-dasharray="3 5"/>`).join("");
  return `<svg class="sqsvg" width="${W}" height="${y + 6}" viewBox="0 0 ${W} ${y + 6}" font-family="${AV_FONT}">${pcSvgS(bg + s)}</svg>`;
}
const sqRange = (rows) => { const a = dTh(min2iso(DB.tx[rows[0]][1])), b = dTh(min2iso(DB.tx[rows[rows.length - 1]][1])); return a === b ? a : `${a} – ${b}`; };

/* ---------- มุมมอง "ลำดับเหตุการณ์" ในชาร์ตเส้นเงินตามตัวกรอง ---------- */
function drawFlowSeq(box) {
  const I = typeof FA_IDX !== "undefined" && FA_IDX && FA_IDX.length ? FA_IDX : filterTx();
  if (!I.length) { box.innerHTML = '<p class="muted" style="padding:20px">ไม่มีรายการตามตัวกรอง</p>'; return; }
  const rows = sqRows(I), n = rows.length, sig = `${n}|${rows[0]}|${rows[n - 1]}`;
  if (SQP.sig !== sig) SQP = { sig, page: 0 };
  const pages = Math.ceil(n / SQ_PER), pg = Math.min(SQP.page, pages - 1), part = rows.slice(pg * SQ_PER, (pg + 1) * SQ_PER); SQP.page = pg;
  const xin = xIn(), L = sqLanes(part, Math.max(300, box.clientWidth - 6), (p) => (xin && p.ai >= 0 && xin(p.ai) ? 0 : -1));
  const tot = rows.reduce((t, i) => t + DB.tx[i][3], 0), dup = I.length - n;
  const pager = pages > 1 ? ` <button class="chip sm" data-sqp="-1"${pg ? "" : " disabled"} title="หน้าก่อน" aria-label="หน้าก่อน">‹</button> รายการ ${fmt0(pg * SQ_PER + 1)}–${fmt0(pg * SQ_PER + part.length)} <button class="chip sm" data-sqp="1"${pg < pages - 1 ? "" : " disabled"} title="หน้าถัดไป" aria-label="หน้าถัดไป">›</button>` : "";
  box.innerHTML = `<div class="ftleg"><span class="ftn"><b>${fmt0(n)} รายการ</b> รวม ${fmt(tot)} บาท · ${sqRange(rows)}${dup > 0 ? ` · รายการที่เห็นจาก statement 2 ฝั่งนับครั้งเดียว (${fmt0(dup)} แถว)` : ""}${pager}</span></div>` + sqSvg(part, L, { tip: true });
  box.scrollLeft = 0;
}

function sqAllPr() {                                                      // ทุกรายการตามตัวกรอง ให้หน้าต่างพิมพ์ (chartprint.js)
  if (F.fls !== "seq") return null; const rows = sqRows(typeof FA_IDX !== "undefined" && FA_IDX && FA_IDX.length ? FA_IDX : filterTx()); if (rows.length <= SQ_PER) return null; const xin = xIn();
  return { n: rows.length, svg: () => sqSvg(rows, sqLanes(rows, 1180, (p) => (xin && p.ai >= 0 && xin(p.ai) ? 0 : -1)), { tip: true }) };
}

/* ---------- หน้าต่าง "ก่อน-หลังรายการนี้" / รายการของเส้นที่กด ---------- */
function seqOpen(i, keep) {
  mirInit();
  if (keep && SQM) { SQM.hist.push({ i: SQM.i, list: SQM.list, title: SQM.title }); SQM.i = i; SQM.list = null; }
  else SQM = { i, w: 3, min: 0, hist: [], list: null, title: "" };
  sqModal();
}
function sqRs() { SQP = { sig: "", page: 0 }; }                             // ปุ่ม กลับมุมมองเริ่มต้น (app.js เรียก) : กลับหน้าแรก
document.addEventListener("czreset", (e) => { const el = e.detail && e.detail.el; if (!SQM || !el || !el.closest(".sqctl")) return; SQM.w = 3; SQM.min = 0; sqModal(); });
function seqList(rows, title) { mirInit(); SQM = { i: -1, w: 3, min: 0, hist: [], list: rows, title }; sqModal(); }
function sqModal() {
  const m = SQM, list = !!m.list;
  let rows, fi = -1, note = "", head;
  if (list) { rows = sqRows(m.list); head = `<b>${esc(m.title)}</b> · ${fmt0(rows.length)} รายการ รวม ${fmt(rows.reduce((t, i) => t + DB.tx[i][3], 0))} บาท · ${sqRange(rows)}`; }
  else {
    const i = m.i, r = DB.tx[i], E = sqEnds(i), accs = [...new Set(E.filter((p) => p.ai >= 0).map((p) => p.ai))], a = r[1] - m.w * 1440, b = r[1] + m.w * 1440, S = new Set([i]);
    for (const ai of accs) for (const j of txOfAcc(ai)) { const q = DB.tx[j]; if (q[1] < a || q[1] > b || q[2] === 4 || q[3] < m.min) continue; S.add(j); }
    rows = sqRows([...S]); fi = rows.includes(i) ? i : MIRO[i];
    const fI = sqInfo(E[0]), tI = sqInfo(E[1]);
    const N2 = sq2On();
    head = N2 ? `<span class="sqseed"><i></i><b>${dtTi(i)}</b> ${esc(fI.lab)} → ${esc(tI.lab)} <b>${fmt(r[3])}</b></span> ${fmt0(rows.length)} รายการ` : `รายการตั้งต้น: <b>${dTh(min2iso(r[1]))} ${esc(txT(i))}</b> · ${esc(fI.lab)} → ${esc(tI.lab)} · <b>${fmt(r[3])}</b> บาท · แสดงรายการของ ${accs.map((ai) => esc(DB.accounts[ai].name)).join(" และ ")} ช่วง ${m.w} วันก่อน-หลัง${m.min ? ` ยอดตั้งแต่ ${fmt0(m.min)} บาท` : ""} รวม ${fmt0(rows.length)} รายการ`;
  }
  if (rows.length > SQ_CAP) { const k = Math.max(0, fi >= 0 ? rows.indexOf(fi) : 0), s = Math.max(0, Math.min(rows.length - SQ_CAP, k - SQ_CAP / 2));
    note = ` · แสดง ${fmt0(SQ_CAP)} รายการ${list ? "แรก" : "รอบรายการตั้งต้น"} จาก ${fmt0(rows.length)} รายการ — ${list ? "กรองช่วงเวลาให้แคบลง" : "ลดจำนวนวัน หรือเพิ่มยอดขั้นต่ำ"}`; rows = rows.slice(s, s + SQ_CAP); }
  const ctl = (m.hist.length ? `<button class="ibx" type="button" data-sqb="1" title="ย้อนกลับ" aria-label="ย้อนกลับ">${IC("back", 16)}</button>` : "") +
    (list ? "" : `<span class="seg">${SQ_WIN.map((w) => `<button type="button" data-sqw="${w}" class="${m.w === w ? "on" : ""}">${w} วัน</button>`).join("")}</span>` +
      `<select id="sqMin" title="ยอดขั้นต่ำของรายการที่แสดง">${SQ_MINS.map((v) => `<option value="${v}"${m.min === v ? " selected" : ""}>${v ? "ตั้งแต่ " + fmt0(v) + " บาท" : "ทุกยอด"}</option>`).join("")}</select>${window.czRsB ? czRsB("ibx") : ""}`);
  openModal(`<h3>${IC("route", 18)} ลำดับเหตุการณ์ ${list ? "ของเส้นที่กด" : "ก่อน-หลังรายการนี้"} ${infoI((sq2On() ? "1 แถว = 1 รายการจริง เรียงบนลงล่างตามเวลา · ซ้าย = ผู้โอนเข้า กลาง = บัญชีของรายการตั้งต้น ขวา = ผู้รับ · สีชื่อ เลขบัญชี และเส้น = สีประจำบัญชีชุดเดียวกับผังเส้นเงิน · แถบเหลือง = รายการตั้งต้น · " : "") + "1 ลูกศร = 1 รายการจริงตาม statement เรียงจากบนลงล่างตามเวลา เลนละ 1 บัญชี · สีลูกศร = สีกลุ่มของผู้โอน · แถบเหลือง = รายการตั้งต้น · กดลูกศร = ย้ายรายการตั้งต้นไปรายการนั้น (เดินตามเงินต่อได้ทีละช่วง) · รายการที่เห็นจาก statement 2 ฝั่งนับครั้งเดียว · หน้าต่างนี้ไม่เปลี่ยนตัวกรองของหน้า")}</h3>
    <div class="sqctl">${ctl}</div><div class="sqfoc">${head}${note}</div><div class="sqwrap" id="sqWrap"></div>
    <div class="modal-foot">${list ? "" : `<button class="btn o" id="sqTx">${IC("list", 15)} รายละเอียดรายการตั้งต้น</button>`}<button class="btn" id="sqC">ปิด</button></div>`, sq2On() ? "wide xw" : "wide");
  const wrap = $("#sqWrap"), E0 = fi >= 0 ? sqEnds(fi) : null;
  const L = sqLanes(rows, Math.max(300, wrap.clientWidth - 4), (p) => (E0 ? (p.k === E0[0].k ? 0 : p.k === E0[1].k ? 1 : -1) : -1));
  const FO = sq2On() ? sq2Foc(rows, E0) : null;
  wrap.innerHTML = FO ? sq2Svg(rows, FO, Math.max(300, wrap.clientWidth - 18), fi) : sqSvg(rows, L, { focus: fi });
  const fr = $(".sqf", wrap); if (fr && fr.scrollIntoView) fr.scrollIntoView({ block: "center" });
  const b = $("#modalBox");
  b.onclick = (e) => {
    if (e.target.closest("#sqC")) return closeModal();
    if (e.target.closest("#sqTx")) return txModal(m.i);
    if (e.target.closest("[data-sqb]")) { const h = m.hist.pop(); if (h) { m.i = h.i; m.list = h.list; m.title = h.title; } return sqModal(); }
    const w = e.target.closest("[data-sqw]"); if (w) { m.w = +w.dataset.sqw; return sqModal(); }
    const g = e.target.closest("[data-sq]"); if (g) { const j = +g.dataset.sq; if (j !== fi) seqOpen(j, true); }
  };
  b.onchange = (e) => { if (e.target.id === "sqMin") { m.min = +e.target.value; sqModal(); } };
}

/* ---------- ภาพคู่บัญชี ไป-กลับ (เลือกทั้งบัญชีและคู่โอน) ---------- */
function flowPairSides() { return (F.accs.size > 0 || !!(F.gx && F.gx.size)) && (F.cpg.size > 0 || !!(F.cpa && F.cpa.size)); }
function flowPairOn() { return (F.fls === "sum" || (F.fls === "st" && typeof stOn === "function" && !stOn())) && !F.pvx && !(F.dn && typeof DNQ !== "undefined" && DNQ) && flowPairSides(); }
function drawFlowPair(box) {
  const I = typeof FA_IDX !== "undefined" && FA_IDX && FA_IDX.length ? FA_IDX : filterTx();
  const sw = `<button class="chip sm" data-pvx="1" title="แสดงแบบ 3 คอลัมน์เดิม (เงินเข้าจาก · บัญชี · เงินออกไป) ซึ่งกดกล่อง ▼ คลี่ทอดถัดไปได้">แบบคอลัมน์</button>`;
  if (!I.length) { box.innerHTML = `<p class="muted" style="padding:20px">ไม่มีรายการตามตัวกรอง ${sw}</p>`; return; }
  mirInit();
  const xin = xIn(), det = F.flm === "d", gxs = F.gx && F.gx.size ? F.gx : null, N = F.fln;
  const isX = (p) => (p.ai >= 0 ? !!(xin && xin(p.ai)) : !!gxs && gxs.has(DB.cps[p.ci][3]));
  const E = I.map((i) => sqEnds(i)), cn = new Map();                    // บัญชีที่ยังไม่มี statement เลขเดียวกันหลายชื่อ = กล่องเดียว (ใช้รายการลำดับแรกสุดเป็นตัวแทน)
  for (const e of E) for (const p of e) if (p.ai < 0 && !(cn.get(p.k) <= p.ci)) cn.set(p.k, p.ci);
  const bid = (p) => (det ? (p.ai >= 0 ? "a" + p.ai : "c" + cn.get(p.k)) : "g" + (p.ai >= 0 ? DB.accounts[p.ai].g : DB.cps[p.ci][3]));
  const add = (m, k, v) => m.set(k, (m.get(k) || 0) + v), XB = new Map(), YB = new Map(), R = [], NS = [[0, 0], [0, 0]];
  let TXY = 0, TYX = 0;                                                 // ยอดสะสมเป็นสตางค์ (จำนวนเต็ม) = ผลรวมไม่ขึ้นกับลำดับแถว
  I.forEach((i, x) => { const [f, t] = E[x], r = DB.tx[i], v = Math.round(r[3] * 100), n = r[5] || 1, fx = isX(f) || !isX(t), px = fx ? f : t, py = fx ? t : f, xi = bid(px), yi = bid(py);
    add(XB, xi, v); add(YB, yi, v); if (fx) TXY += v; else TYX += v; R.push([i, xi, yi, fx ? 0 : 1, v, n]);
    if (px.ai < 0) { NS[0][0] += v; NS[0][1] += n; } if (py.ai < 0) { NS[1][0] += v; NS[1][1] += n; } });
  const mk = (m) => [...m.keys()].sort()[0], xLeft = TXY > TYX || (TXY === TYX && mk(XB) <= mk(YB));   // ฝั่งที่โอนออกมากกว่าอยู่ซ้าย = ภาพเดียวกันไม่ว่าเลือกฝั่งใดเป็นบัญชี
  const LB = xLeft ? XB : YB, RB = xLeft ? YB : XB, top = (m) => new Set([...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, N).map((x) => x[0])), kL = top(LB), kR = top(RB);
  const LK = new Map(), nodes = [new Map(), new Map()];
  const nd = (c, id) => { let n = nodes[c].get(id); if (!n) nodes[c].set(id, (n = { id, c, out: 0, in: 0, nO: 0, nI: 0, inf: flowInfo(id) })); return n; };
  for (const [i, xi, yi, d, v, n] of R) { const l0 = xLeft ? xi : yi, r0 = xLeft ? yi : xi, l = kL.has(l0) ? l0 : "o", r = kR.has(r0) ? r0 : "o", fwd = xLeft ? d === 0 : d === 1, k = l + ">" + r;
    let o = LK.get(k); if (!o) LK.set(k, (o = { l, r, v: [0, 0], n: [0, 0], rows: [[], []] })); const z = fwd ? 0 : 1; o.v[z] += v; o.n[z] += n; o.rows[z].push(i);
    const a = nd(0, l), b = nd(1, r); if (fwd) { a.out += v; a.nO += n; b.in += v; b.nI += n; } else { b.out += v; b.nO += n; a.in += v; a.nI += n; } }
  const links = [...LK.values()], vmax = Math.max(1, ...links.map((o) => Math.max(o.v[0], o.v[1]))), th = (v) => (v > 0 ? Math.max(2.5, Math.min(40, (v / vmax) * 40)) : 0);
  const W = Math.max(300, box.clientWidth - 6), wide = W > 900, nar = W < 560, LWd = wide ? 260 : 150, bw = 16, xL = nar ? 2 : LWd, xR = nar ? W - bw - 2 : W - LWd - bw, pad = 14, topY = 12;
  const lh = nar ? (det ? 3 : 2) * 14 + 5 : 0;                              // จอแคบ : ชื่อกล่องอยู่เหนือกล่อง
  const nLk = links.reduce((t, o) => t + (o.v[0] > 0) + (o.v[1] > 0), 0), showLab = nLk <= 24;   // ป้ายยอดบนเส้น : เส้นบางได้ช่องของตัวเองสูงพอวางป้าย (ป้ายไม่ทับกัน) ; เส้นมากกว่านี้ไม่วางป้าย (ชี้ / กดเส้นดูยอด)
  const slot = (t) => (t > 0 ? (showLab && t < 16 ? t + 15 : t) : 0);
  const cols = nodes.map((m) => [...m.values()].sort((a, b) => (a.id === "o") - (b.id === "o") || (b.out + b.in) - (a.out + a.in) || (a.id < b.id ? -1 : 1)));
  for (const o of links) { o.t = [th(o.v[0]), th(o.v[1])]; o.s = [slot(o.t[0]), slot(o.t[1])]; const a = nodes[0].get(o.l), b = nodes[1].get(o.r); a.sf = (a.sf || 0) + o.s[0]; a.sb = (a.sb || 0) + o.s[1]; b.sf = (b.sf || 0) + o.s[0]; b.sb = (b.sb || 0) + o.s[1]; }
  let H = 0;
  cols.forEach((c, j) => { let y = topY; c.forEach((n) => { n.h = Math.max(det ? 54 : 40, (n.sf || 0) + (n.sb || 0) + (n.sf && n.sb ? 10 : 0) + 14); n.x = j ? xR : xL; n.y = y + lh; n.pf = n.y + 7; n.pb = n.y + n.h - 7; y += lh + n.h + pad; }); H = Math.max(H, y - pad); });
  const yOf = (id, c) => nodes[c].get(id).y;
  links.sort((p, q) => yOf(p.l, 0) - yOf(q.l, 0) || yOf(p.r, 1) - yOf(q.r, 1));
  PVL = new Map(); let svg = "", lab = ""; const mx = (xL + bw + xR) / 2;
  const lbl = (x, an, y0, t, v, n) => `<text class="sqa" x="${x}" y="${(t < 16 ? y0 - t / 2 - 3 : y0 + 4).toFixed(1)}" text-anchor="${an}">${M(v / 100)} (${fmt0(n)} ครั้ง)</text>`;
  links.forEach((o, k) => { const a = nodes[0].get(o.l), b = nodes[1].get(o.r);                    // เงินไป : ช่องบนของกล่อง
    if (o.t[0]) { const t = o.t[0], sl = o.s[0], y0 = a.pf + sl - t / 2, y1 = b.pf + sl - t / 2; a.pf += sl; b.pf += sl; PVL.set(k + "f", { rows: o.rows[0], title: `${a.inf.lab} → ${b.inf.lab}` });
      svg += `<path class="pvl" data-pvl="${k}f" d="M${xL + bw},${y0.toFixed(1)} C${mx},${y0.toFixed(1)} ${mx},${y1.toFixed(1)} ${xR - 8},${y1.toFixed(1)}" stroke="${a.inf.col}" stroke-width="${t.toFixed(1)}" data-tip="${esc(a.inf.lab)} → ${esc(b.inf.lab)} : ${fmt(o.v[0] / 100)} บาท (${fmt0(o.n[0])} ครั้ง) · กด = ดูลำดับเหตุการณ์ของเส้นนี้"/>` +
        `<path d="M${xR},${y1.toFixed(1)} l-10,${(-t / 2 - 4).toFixed(1)} v${(t + 8).toFixed(1)} z" fill="${a.inf.col}"/>`;
      if (showLab) lab += lbl(xL + bw + 12, "start", y0, t, o.v[0], o.n[0]); } });
  [...links].reverse().forEach((o) => { const k = links.indexOf(o), a = nodes[0].get(o.l), b = nodes[1].get(o.r);   // เงินกลับ : ช่องล่างของกล่อง
    if (o.t[1]) { const t = o.t[1], sl = o.s[1], y0 = b.pb - t / 2, y1 = a.pb - t / 2; b.pb -= sl; a.pb -= sl; PVL.set(k + "b", { rows: o.rows[1], title: `${b.inf.lab} → ${a.inf.lab}` });
      svg += `<path class="pvl" data-pvl="${k}b" d="M${xR},${y0.toFixed(1)} C${mx},${y0.toFixed(1)} ${mx},${y1.toFixed(1)} ${xL + bw + 8},${y1.toFixed(1)}" stroke="${b.inf.col}" stroke-width="${t.toFixed(1)}" data-tip="${esc(b.inf.lab)} → ${esc(a.inf.lab)} : ${fmt(o.v[1] / 100)} บาท (${fmt0(o.n[1])} ครั้ง) · กด = ดูลำดับเหตุการณ์ของเส้นนี้"/>` +
        `<path d="M${xL + bw},${y1.toFixed(1)} l10,${(-t / 2 - 4).toFixed(1)} v${(t + 8).toFixed(1)} z" fill="${b.inf.col}"/>`;
      if (showLab) lab += lbl(xR - 12, "end", y0, t, o.v[1], o.n[1]); } });
  const mc = wide ? 32 : nar ? Math.max(12, Math.floor((W / 2 - 8) / 6.4)) : 17;
  cols.forEach((c, j) => c.forEach((n) => { const tx = nar ? (j ? W - 2 : 2) : j ? n.x + bw + 7 : n.x - 7, an = nar ? (j ? "end" : "start") : j ? "start" : "end", cy = n.y + n.h / 2, f = n.inf;
    const tip = `${f.lab}${f.sub ? " " + f.sub : ""} : โอนออก ${fmt(n.out / 100)} บาท (${fmt0(n.nO)} ครั้ง) / รับ ${fmt(n.in / 100)} บาท (${fmt0(n.nI)} ครั้ง)`;
    const ln = [[f.lab, "fl1"], det && f.sub && n.id !== "o" ? [f.sub, "fl2"] : null, [`โอนออก ${M(n.out / 100)} · รับ ${M(n.in / 100)}`, "fl2"]].filter(Boolean), y1 = nar ? n.y - 6 - (ln.length - 1) * 14 : cy - (ln.length - 1) * 7.5 + 4;
    svg += `<g data-tip="${esc(tip)}"><rect x="${n.x}" y="${n.y.toFixed(1)}" width="${bw}" height="${n.h.toFixed(1)}" rx="3" fill="${f.col}"/>` +
      ln.map(([tx_, cls], q) => `<text class="${cls}" x="${tx}" y="${(y1 + q * (nar ? 14 : 15)).toFixed(1)}" text-anchor="${an}">${esc(sqCut(tx_, mc))}</text>`).join("") + `</g>`; }));
  const gOf = (id) => (id[0] === "a" ? DB.accounts[+id.slice(1)].g : id[0] === "c" ? DB.cps[+id.slice(1)][3] : id[0] === "g" ? +id.slice(1) : -1);
  const sideLab = (c, many) => { const v = cols[c]; if (v.length === 1) return v[0].inf.lab; const gs = new Set(v.map((n) => gOf(n.id)));
    return gs.size === 1 && !gs.has(-1) ? `${DB.groups[[...gs][0]][1].split(" (")[0]} ${fmt0(v.length)} บัญชี` : `${many} ${fmt0(v.length)} กล่อง`; };
  const sideCol = (c) => { const k = new Set(cols[c].map((n) => String(n.inf.col).toLowerCase())); return k.size === 1 ? cols[c][0].inf.col : "#8A94A3"; };
  const nsL = NS[xLeft ? 0 : 1], nsR = NS[xLeft ? 1 : 0], nsT = (a, b) => (a[1] ? ` · ในนี้เป็นบัญชีที่ยังไม่มี statement ของ${esc(b)} ${M(a[0] / 100)} (${fmt0(a[1])} ครั้ง)` : "");
  const lL = sideLab(0, "ฝั่งซ้าย"), lR = sideLab(1, "ฝั่งขวา"), tF = links.reduce((t, o) => t + o.v[0], 0), tB = links.reduce((t, o) => t + o.v[1], 0), nF = links.reduce((t, o) => t + o.n[0], 0), nB = links.reduce((t, o) => t + o.n[1], 0);
  const cL = sideCol(0), cR = sideCol(1);                                // สีในคำอธิบาย = สีกล่องที่เงินออก (สีเดียวกับเส้น)
  const leg = (col, a, b, v, n) => `<span class="ftk"><i style="background:${col}"></i><span><b>${esc(a)} → ${esc(b)}</b> ${n ? `${fmt(v / 100)} บาท (${fmt0(n)} ครั้ง)` : "ไม่มีรายการ"}</span></span>`;
  box.innerHTML = `<div class="ftleg">${leg(cL, lL, lR, tF, nF)}${leg(cR, lR, lL, tB, nB)}<span class="ftn">สุทธิ ${esc(lL)} โอนออกมากกว่ารับ ${fmt((tF - tB) / 100)} บาท${nsT(nsL, lL)}${nsT(nsR, lR)} ${infoI("ภาพคู่บัญชี = แสดงเมื่อเลือกทั้งบัญชีและคู่โอน · ฝั่งที่โอนออกมากกว่าอยู่ซ้ายเสมอ จึงได้ภาพเดียวกันไม่ว่าเลือกฝั่งใดเป็นบัญชี · อ่าน statement ทั้ง 2 ฝั่ง รายการที่เห็น 2 ฝั่งนับครั้งเดียว · เส้นบน = เงินไป เส้นล่าง = เงินกลับ สีเส้น = สีกล่องที่เงินออก · กดเส้น = ดูลำดับเหตุการณ์ของเส้นนั้น · บัญชีที่ยังไม่มี statement เห็นได้จาก statement ของอีกฝั่งเท่านั้น : ถ้าเลือกฝั่งนั้นแบบรายบัญชี ยอดส่วนนี้จะไม่รวม ให้เลือกแบบ ทั้งกลุ่ม ยอดจึงเท่ากันเมื่อสลับฝั่ง")} ${sw} <button class="chip sm" data-sid="flS" data-sv="seq" title="ดูรายการทั้งหมดของคู่นี้เรียงตามเวลา 1 ลูกศร = 1 รายการ">ลำดับเหตุการณ์</button></span></div>` +
    `<svg class="pvsvg" width="${W}" height="${Math.ceil(H + 10)}" viewBox="0 0 ${W} ${Math.ceil(H + 10)}">${svg}${lab}</svg>`;
  box.scrollLeft = 0;
}
function seqClick(el) {
  if (el.dataset.pvx != null) { F.pvx = el.dataset.pvx === "1"; if (typeof ANA_UPD === "function") ANA_UPD(); return; }
  if (el.dataset.sqp != null) { if (el.disabled) return; SQP.page = Math.max(0, SQP.page + +el.dataset.sqp); drawFlowSeq($("#flow")); const f = $("#flow"); if (f && f.scrollIntoView) f.scrollIntoView({ block: "start" }); return; }
  if (el.dataset.pvl != null) { const L = PVL && PVL.get(el.dataset.pvl); if (L) seqList(L.rows, L.title); return; }
  if (el.dataset.sq != null) seqOpen(+el.dataset.sq);
}
