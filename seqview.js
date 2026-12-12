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
  if (p.ai >= 0) { const a = DB.accounts[p.ai]; return { lab: a.name || `${a.bank} ${a.acc}`, sub: `${a.bank} ${a.acc}`, col: DB.groups[a.g][2], g: a.g }; }
  const c = DB.cps[p.ci], gl = DB.groups[c[3]][1].split(" (")[0];
  return { lab: c[1] || (c[0] ? `${c[2]} ${c[0]}` : gl), sub: `${c[2] || ""} ${c[0] || ""}`.trim(), col: DB.groups[c[3]][2], g: c[3] };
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
  show.forEach((o, j) => { o.inf = sqInfo(o.p); pos.set(o.k, j); });
  return { show, rest, nL, LW, TW, W: Math.ceil(TW + LW * nL), x: (j) => TW + LW * (j + 0.5), of: (k) => (pos.has(k) ? pos.get(k) : nL - 1), has: (k) => pos.has(k) };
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
      `<path d="M${x2.toFixed(1)},${yc} l${-dir * 9},-4.5 v9 z" fill="${col}"/>` +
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
  const pager = pages > 1 ? ` <button class="chip sm" data-sqp="-1"${pg ? "" : " disabled"} title="หน้าก่อน" aria-label="หน้าก่อน">◀</button> รายการ ${fmt0(pg * SQ_PER + 1)}–${fmt0(pg * SQ_PER + part.length)} <button class="chip sm" data-sqp="1"${pg < pages - 1 ? "" : " disabled"} title="หน้าถัดไป" aria-label="หน้าถัดไป">▶</button>` : "";
  box.innerHTML = `<div class="ftleg"><span class="ftn"><b>${fmt0(n)} รายการ</b> รวม ${fmt(tot)} บาท · ${sqRange(rows)}${dup > 0 ? ` · รายการที่เห็นจาก statement 2 ฝั่งนับครั้งเดียว (${fmt0(dup)} แถว)` : ""}${pager}</span></div>` + sqSvg(part, L, { tip: true });
  box.scrollLeft = 0;
}

/* ---------- หน้าต่าง "ก่อน-หลังรายการนี้" / รายการของเส้นที่กด ---------- */
function seqOpen(i, keep) {
  mirInit();
  if (keep && SQM) { SQM.hist.push({ i: SQM.i, list: SQM.list, title: SQM.title }); SQM.i = i; SQM.list = null; }
  else SQM = { i, w: 3, min: 0, hist: [], list: null, title: "" };
  sqModal();
}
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
    head = `รายการตั้งต้น: <b>${dTh(min2iso(r[1]))} ${esc(txT(i))}</b> · ${esc(fI.lab)} → ${esc(tI.lab)} · <b>${fmt(r[3])}</b> บาท · แสดงรายการของ ${accs.map((ai) => esc(DB.accounts[ai].name)).join(" และ ")} ช่วง ${m.w} วันก่อน-หลัง${m.min ? ` ยอดตั้งแต่ ${fmt0(m.min)} บาท` : ""} รวม ${fmt0(rows.length)} รายการ`;
  }
  if (rows.length > SQ_CAP) { const k = Math.max(0, fi >= 0 ? rows.indexOf(fi) : 0), s = Math.max(0, Math.min(rows.length - SQ_CAP, k - SQ_CAP / 2));
    note = ` · แสดง ${fmt0(SQ_CAP)} รายการ${list ? "แรก" : "รอบรายการตั้งต้น"} จาก ${fmt0(rows.length)} รายการ — ${list ? "กรองช่วงเวลาให้แคบลง" : "ลดจำนวนวัน หรือเพิ่มยอดขั้นต่ำ"}`; rows = rows.slice(s, s + SQ_CAP); }
  const ctl = (m.hist.length ? `<button class="ibx" type="button" data-sqb="1" title="ย้อนกลับ" aria-label="ย้อนกลับ">${IC("back", 16)}</button>` : "") +
    (list ? "" : `<span class="seg">${SQ_WIN.map((w) => `<button type="button" data-sqw="${w}" class="${m.w === w ? "on" : ""}">${w} วัน</button>`).join("")}</span>` +
      `<select id="sqMin" title="ยอดขั้นต่ำของรายการที่แสดง">${SQ_MINS.map((v) => `<option value="${v}"${m.min === v ? " selected" : ""}>${v ? "ตั้งแต่ " + fmt0(v) + " บาท" : "ทุกยอด"}</option>`).join("")}</select>`);
  openModal(`<h3>${IC("route", 18)} ลำดับเหตุการณ์ ${list ? "ของเส้นที่กด" : "ก่อน-หลังรายการนี้"} ${infoI("1 ลูกศร = 1 รายการจริงตาม statement เรียงจากบนลงล่างตามเวลา เลนละ 1 บัญชี · สีลูกศร = สีกลุ่มของผู้โอน · แถบเหลือง = รายการตั้งต้น · กดลูกศร = ย้ายรายการตั้งต้นไปรายการนั้น (เดินตามเงินต่อได้ทีละช่วง) · รายการที่เห็นจาก statement 2 ฝั่งนับครั้งเดียว · หน้าต่างนี้ไม่เปลี่ยนตัวกรองของหน้า")}</h3>
    <div class="sqctl">${ctl}</div><div class="sqfoc">${head}${note}</div><div class="sqwrap" id="sqWrap"></div>
    <div class="modal-foot">${list ? "" : `<button class="btn o" id="sqTx">${IC("list", 15)} รายละเอียดรายการตั้งต้น</button>`}<button class="btn" id="sqC">ปิด</button></div>`, "wide");
  const wrap = $("#sqWrap"), E0 = fi >= 0 ? sqEnds(fi) : null;
  const L = sqLanes(rows, Math.max(300, wrap.clientWidth - 4), (p) => (E0 ? (p.k === E0[0].k ? 0 : p.k === E0[1].k ? 1 : -1) : -1));
  wrap.innerHTML = sqSvg(rows, L, { focus: fi });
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
