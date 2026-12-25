/* Timeline ไล่ก้อนเงิน มุมมอง "ผัง" (ผู้ใช้เลือกภาพ 6 ข้อ 2 "ข. สลับ ผัง ⇄ ตาราง" 8 ธ.ค. 69 ; แบบเคส Luxury Scammer)
   วงกลมรูปบุคคล (ขอบแดง = ผู้ต้องหา / ขอบสีกลุ่ม = กลุ่มอื่น / ขอบส้ม = ผู้บริจาค / เทา = คงอยู่ในบัญชี) ป้ายใต้รูป
   เส้น = ลำดับ (ก้อน)-รายการที่ i,j,k เรียงตามเวลาในก้อน + วันเวลา + ยอดที่นับเป็นของก้อน + Σ ; ▸ ไปต่อ = ผังทอดถัดไปงอกทางขวา (เปิดมาแสดงทอดแรกของก้อน แบบภาพข้อเสนอ ; คลี่ทุกทอด = ปุ่มหัว Timeline)
   ข้อมูลชุดเดียวกับตารางทีละทอด (tlTreeOf / runTrace โหมด lot หรือ fifo) — ยอดรวมทุกปลายทาง = ยอดก้อน ; เกิน TG_MAX ปลายทางรวมเป็นกล่อง "อีก n ปลายทาง" (ยอดครบ กดแสดงทั้งหมดได้)
   เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ; ห้ามเขียนชื่อบุคคลในไฟล์นี้ */
const TG_MAX = 8, TG_TX = 4, TG_R = 30, TG_EW = 330, TG_LW = 210, TG_BUS = 118, TG_NB = 150, TG_CAP = 40;
let TG = { sig: "", ex: new Set(), all: new Set(), E: new Map() }, TGU = 0;
const tgArr = (x, y, c) => `<path d="M${x},${y} l-9,-5 v10 z" fill="${c}"/>`;   // หัวลูกศร (วาดเอง — marker ใช้สีเส้นไม่ได้ทุกเบราว์เซอร์)
const tgRk = (p) => (p.i < 0 && !p.mix ? 1 : 0);
function tgGroups(TR, lots) {                                           // แถวของก้อน (หลายก้อนรวมกัน) -> กลุ่มตามปลายทาง + ลำดับรายการตามเวลา
  const rows = []; for (const l of lots) for (const p of TR.kids.get(l) || []) rows.push(p);
  rows.sort((x, y) => tgRk(x) - tgRk(y) || x.t - y.t || x.id - y.id);
  let q = 0; const seq = new Map(); for (const p of rows) if (p.i >= 0) seq.set(p.id, ++q);
  const G = new Map();
  for (const p of rows) { const dk = p.i < 0 ? (p.mix ? "mix" : "rem") : p.to >= 0 ? "a" + p.to : "c" + p.ci;
    let g = G.get(dk); if (!g) G.set(dk, (g = { dk, rows: [], seqs: [], amt: 0, lots: [], s0: Infinity }));
    g.rows.push(p); if (seq.has(p.id)) { const s = seq.get(p.id); g.seqs.push(s); g.s0 = Math.min(g.s0, s); } g.amt += p.amt;
    if (p.nl != null && !p.end && (TR.kids.get(p.nl) || []).length) g.lots.push(p.nl); }
  return { G: [...G.values()], n: q, sum: rows.reduce((t, p) => t + p.amt, 0) };
}
function tgEnds(TR, rows) {                                             // ปลายสายของกลุ่ม -> [[ยอด, ป้าย, สี]]
  const m = new Map(), add = (k, v, l, c) => { const x = m.get(k); if (x) x[0] += v; else m.set(k, [v, l, c]); };
  for (const p of rows) { if (p.nl != null && !p.end) { for (const [k, v] of TR.lotE(p.nl).m) add(k, v[0], v[1], v[2]); } else { const c = tlCat(p); add(c[0], p.amt, c[1], c[2]); } }
  return [...m.values()].sort((a, b) => b[0] - a[0]);
}
const tgSeq = (a) => { const o = []; for (let i = 0; i < a.length; ) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; o.push(j - i >= 2 ? `${a[i]}-${a[j]}` : j > i ? `${a[i]},${a[j]}` : `${a[i]}`); i = j + 1; }
  let s = o.join(","); if (s.length > 30) { s = s.slice(0, 28); s = s.slice(0, Math.max(s.lastIndexOf(","), 1)) + ",…"; } return s; };
function tgInfo(TR, g) {                                                // กลุ่ม -> ข้อมูลกล่อง (ชื่อ / เลขบัญชี / สี / ผู้ต้องหา / รูป)
  const p = g.rows[0], D = tlDst(p);
  let acc = "", name = D[0], gi = -1;
  if (p.i >= 0 && p.to >= 0) { const a = DB.accounts[p.to]; acc = a.acc; name = a.name || a.acc; gi = a.g; }
  else if (p.i >= 0 && p.ci >= 0) { const c = DB.cps[p.ci]; acc = c[0]; name = cpN(p.ci) || D[0]; gi = c[3]; }
  const su = acc || name ? (window.susOf ? susOf(acc, name) : null) : null, th = p.i >= 0 && window.susImg ? susImg(acc, name) : "";
  const kind = p.i < 0 ? (p.mix ? "more" : "bank") : window.susKind ? susKind(name, gi, acc) : "per", col = p.i < 0 ? "#9AA7B5" : D[2];
  return { D, acc, name, gi, su, th, kind, col, ring: su ? (window.SUS_RING || "#D32F2F") : col, gl: gi >= 0 ? DB.groups[gi][1].split(" (")[0] : "", ends: tgEnds(TR, g.rows) };
}
function tgBuild(T, TR, n, depth) {                                     // ต้นไม้ที่จะวาด (เฉพาะกล่องที่คลี่)
  const { G, sum } = tgGroups(TR, n.lots); n.sum = sum;
  G.sort((a, b) => a.s0 - b.s0 || b.amt - a.amt); G.forEach((g, j) => (g.j = j + 1));   // เลขปลายทางคงที่ (ไม่เปลี่ยนเมื่อกด แสดงทั้งหมด) — ใช้ร่วมกับตาราง / รายงาน
  let show = G; const lim = TG.all.has(n.key) ? Infinity : TG_MAX;
  if (G.length > lim) { const keep = new Set(G.slice().sort((a, b) => b.amt - a.amt).slice(0, lim - 1)); if (typeof hpGrp === "function") G.forEach((g) => { if (hpGrp(TR, g)) keep.add(g); }); show = G.filter((g) => keep.has(g));
    const rest = G.filter((g) => !keep.has(g)); n.rest = { dk: "_more", rows: rest.flatMap((g) => g.rows), seqs: [], amt: rest.reduce((t, g) => t + g.amt, 0), lots: [], nG: rest.length, s0: Infinity }; }
  n.kids = show.map((g) => { const c = Object.assign({ key: n.key + ">" + g.dk, code: `${n.code}.${g.j}`, depth: depth + 1, g, lots: g.lots, kids: [] }, tgInfo(TR, g)); if (TG.ex.has(c.key) && c.lots.length && depth + 1 < TL_MAX + 1) tgBuild(T, TR, c, depth + 1); return c; });
  if (n.rest) n.kids.push({ key: n.key + ">_more", code: "", depth: depth + 1, g: n.rest, lots: [], kids: [], more: 1, pkey: n.key, D: [`อีก ${fmt0(n.rest.nG)} ปลายทาง`, "", "#90A4AE"], kind: "more", col: "#90A4AE", ring: "#B0BEC5", ends: tgEnds(TR, n.rest.rows), gl: "" });
  return n;
}
function tgLines(n) {                                                   // ป้ายบนเส้นที่เข้ากล่อง n : [ข้อความ, คลาส]
  const g = n.g, R = g.rows.filter((p) => p.i >= 0), L = [];
  if (n.more) { L.push([`อีก ${fmt0(g.nG)} ปลายทาง · ${fmt0(R.length)} รายการ`, "t"]); return L; }
  if (!R.length) { L.push([g.rows[0] && g.rows[0].mix ? "หยุดไล่ — รายการใหญ่กว่ายอดที่เหลือ" : "คงอยู่ในบัญชี", "t"]); return L; }
  L.push([`(${n.pcode})-${tgSeq(g.seqs)}`, "t"]);
  for (const p of R.slice(0, TG_TX)) { L.push([`${dtC(p.t, p.i)}   ${fmt(p.amt)}`, ""]); if (p.amt < p.full - 0.005) L.push([`(ส่วนของก้อน จาก ${fmt(p.full)})`, "w"]); }
  if (R.length > TG_TX) L.push([`+ อีก ${fmt0(R.length - TG_TX)} รายการ · กดดูทั้งหมด`, "m"]);
  return L;
}
function tgLay(n, y0) {                                                 // วางกล่องจากบนลงล่าง (กล่องแม่อยู่กึ่งกลางกล่องลูก) -> ความสูงของบล็อก
  const bot = TG_NB + 14;
  if (!n.kids.length) { n.cy = y0 + n.top; return n.top + bot; }
  let y = y0; for (const c of n.kids) { c.pcode = n.code; c.top = Math.max(TG_R + 8, 14 + tgLines(c).length * 15); y += tgLay(c, y); c.y1 = y; }
  let cy = (n.kids[0].cy + n.kids[n.kids.length - 1].cy) / 2; const sh = Math.max(0, y0 + n.top - cy);
  if (sh) { const mv = (k) => { k.cy += sh; if (k.y1 != null) k.y1 += sh; k.kids.forEach(mv); }; n.kids.forEach(mv); cy += sh; y += sh; }
  n.cy = cy; return Math.max(y - y0, cy + bot - y0);
}
function tgNode(n, cx, role) {                                          // วงกลม + ป้ายใต้รูป
  const cy = n.cy, R = TG_R; let s = `<g class="tgn">` + (window.susAv ? susAv(cx, cy, R, n.th, n.kind, n.ring, n.su ? 5 : 4, n.D && n.D[1]) : `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#DFE5EC" stroke="${n.ring}" stroke-width="4"/>`);
  const cut = (t, px, b) => (window.susCut ? susCut(t, TG_LW, px, b) : String(t));
  if (role === "kid" && n.acc !== undefined && window.stmBdg) s += stmBdg(cx, cy, R, n.acc, n.D && n.D[1], n.D && n.D[0]);
  s = s.replace('<g class="tgn">', `<g class="tgn" data-nobl="1" data-k="${esc(n.key || role)}" data-cy="${cy}">`);
  let y = cy + R + 17;
  if (n.D[1]) { s += `<text x="${cx}" y="${y}" text-anchor="middle" class="tg3">${esc(cut(n.D[1], 12))}</text>`; y += 16; }
  s += `<text x="${cx}" y="${y}" text-anchor="middle" class="tg1">${esc(cut(n.D[0], 13, 1))}</text>`; y += 6;
  if (n.su && window.susPillSvg) { s += susPillSvg(cx, y, n.su, TG_LW + 20, "middle"); y += 22; }
  else if (role === "seed") { s += `<text x="${cx}" y="${y + 12}" text-anchor="middle" class="tg3 b" fill="${n.ring}">(ต้นสาย)</text>`; y += 20; }
  else if (n.gl) { s += `<text x="${cx}" y="${y + 12}" text-anchor="middle" class="tg3 b" fill="${n.col}">(${esc(cut(n.gl, 11.5, 1))})</text>`; y += 20; }
  else y += 4;
  const tot = n.ends && n.ends.reduce((t, e) => t + e[0], 0);
  if (tot > 0.005) { let x = cx - 90; s += `<g><title>${esc(n.ends.map(([v, l]) => `${l} ${fmt(v)} บาท`).join("\n"))}</title><rect x="${cx - 90}" y="${y}" width="180" height="7" rx="3.5" fill="#ECEFF1"/>`;
    for (const [v, , c] of n.ends) { const w = (v / tot) * 180; if (w > 0.2) s += `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="7" fill="${c}"/>`; x += w; }
    s += `</g>`; y += 20;
    const top = n.ends.slice(0, 3).map(([v, l]) => `${l} ${M(v)}`).join(" · ") + (n.ends.length > 3 ? " · …" : "");
    s += `<text x="${cx}" y="${y}" text-anchor="middle" class="tg4">${esc(cut("จบที่: " + top, 11.5))}</text>`; y += 8; }
  if (role === "hold") s += `<text x="${cx}" y="${y + 14}" text-anchor="middle" class="tg4 b">${esc(n.hlab || "")}</text>`;
  else if (n.more) s += `<g class="tgb" data-tlgm="${esc(n.pkey)}"><rect x="${cx - 52}" y="${y + 2}" width="104" height="20" rx="10"/><text x="${cx}" y="${y + 16}" text-anchor="middle">แสดงทั้งหมด</text></g>`;
  else if (n.lots && n.lots.length && role !== "seed") { const on = n.kids && n.kids.length; s += `<g class="tgb${on ? " on" : ""}" data-tlgx="${esc(n.key)}"><rect x="${cx - 40}" y="${y + 2}" width="80" height="20" rx="10"/><text x="${cx}" y="${y + 16}" text-anchor="middle">${on ? "▾ ยุบ" : "▸ ไปต่อ"}</text></g>`; }
  return s + `</g>`;
}
function tgEdges(n, cx, depth, S, out) {                                // เส้นแบบบัส + ป้ายบนเส้น (วนทุกกล่องที่คลี่)
  if (!n.kids.length) return;
  const bx = cx + TG_BUS, kx = cx + S, c = n.col || "#00264D", ys = n.kids.map((k) => k.cy), y1 = Math.min(n.cy, ...ys), y2 = Math.max(n.cy, ...ys);
  out.e += `<path d="M${cx + TG_R + 5},${n.cy} H${bx}" stroke="${c}" stroke-width="2.6" fill="none"/><path d="M${bx},${y1} V${y2}" stroke="${c}" stroke-width="2.6" fill="none"/><circle cx="${bx}" cy="${n.cy}" r="4.5" fill="#263238"/>`;
  const HZ = [], HA = [], hk = (k) => { const z = typeof hpTx === "function" && k.g && k.g.rows ? hpSt(k.g.rows.filter((p) => p.i >= 0).map((p) => p.i)).st : ""; return z || ((k.kids || []).some(hk) ? "via" : ""); };   // เส้นเหลือง (helpmk.js)
  for (const k of n.kids) { const z = hk(k); if (z) { HZ.push([`M${cx + TG_R + 5},${n.cy} H${bx} V${k.cy} H${kx - TG_R - 18}`, z, c]); HA.push([kx - TG_R - 5, k.cy, z, c]); if (z !== "via" && !TG.hpP) TG.hpP = [kx, k.cy]; }
    out.e += `<path d="M${bx},${k.cy} H${kx - TG_R - 14}" stroke="${c}" stroke-width="2.6" fill="none"/>` + tgArr(kx - TG_R - 6, k.cy, c);
    const L = tgLines(k), mx = (bx + kx - TG_R) / 2, R_ = k.g.rows.filter((p) => p.i >= 0);
    TG.E.set(k.key, k.g.rows);
    let t = `<g class="tge" data-tlge="${esc(k.key)}"><title>กด = รายการทั้งหมดของเส้นนี้</title>`;
    L.forEach(([s, cl], j) => { t += `<text x="${mx}" y="${k.cy - 8 - (L.length - 1 - j) * 15}" text-anchor="middle" class="tg2 ${cl}">${esc(s)}</text>`; });
    if (R_.length > 1 || k.more) t += `<text x="${mx}" y="${k.cy + 19}" text-anchor="middle" class="tg2 t">Σ ${fmt(k.g.amt)}</text>`;
    else if (!R_.length) t += `<text x="${mx}" y="${k.cy + 19}" text-anchor="middle" class="tg2">${fmt(k.g.amt)}</text>`;
    out.e += t + `</g>`;
    out.n += tgNode(k, kx, "kid");
    tgEdges(k, kx, depth + 1, S, out);
  }
  if (HZ.length) out.e += hpDraw(HZ, HA);
}
function tlGraphH(sd, T, k) {                                           // เรียกจาก tlTreeH (app.js) เมื่อ TLS.tv ไม่ใช่ "t"
  const TR = tlTreeOf(T), R0 = TR.roots[k] || {}; if (R0.lot == null) return "";
  const L = T.lots[R0.lot], S0 = tlSeedDs(sd, T, k), sig = TLC.key + "#" + k;
  const root = { key: "r", code: String(k + 1), depth: 1, lots: [R0.lot], kids: [] };
  { const w0 = document.querySelector("#tlBox .tgw"); TG.sl = w0 && TG.sig === sig ? w0.scrollLeft : null; TG.st = w0 && TG.sig === sig ? w0.scrollTop : null; }   // วาดใหม่เอง (ปรับจอ / ตัวกรอง) = คงตำแหน่งเลื่อนเดิม
  if (TG.sig !== sig) { TG.sig = sig; TG.ex = new Set(); TG.all = new Set(); TG.first = true; TG.keepK = null; if (typeof hpOpenTG === "function") hpOpenTG(TR, "r", [R0.lot]); }   // สายที่เงินไปถึงการดูแลผู้ป่วย = คลี่ไว้เลย
  TG.E = new Map();
  tgBuild(T, TR, root, 1);
  const ha = DB.accounts[L.ai], hsu = window.susOf ? susOf(ha.acc, ha.name) : null, HD = tlAN(L.ai);
  Object.assign(root, { D: [HD[0], HD[1], HD[2]], col: HD[2], su: hsu, ring: hsu ? (window.SUS_RING || "#D32F2F") : HD[2], th: window.susImg ? susImg(ha.acc, ha.name) : "", kind: window.susKind ? susKind(ha.name, ha.g, ha.acc) : "per", gl: DB.groups[ha.g][1].split(" (")[0], ends: tlEnds(TR.lotE(R0.lot)), hlab: `ทอด ${L.hop} · ใช้ก้อน ${fmt(L.bud)}` });
  const x0 = T.items[k]; let sa = { acc: "", name: S0.a[0], g: -1 };
  if (x0.i != null) { const a = DB.accounts[DB.tx[x0.i][0]]; sa = { acc: a.acc, name: a.name || a.acc, g: a.g }; }
  else if (x0.src) sa = { acc: x0.src[3] || "", name: x0.src[0], g: x0.src[4] != null ? x0.src[4] : -1 };   // ต้นสายเงินเข้า / เงินบริจาค = ผู้โอน
  const ssu = sa.acc && window.susOf ? susOf(sa.acc, sa.name) : null;
  const seed = { acc: sa.acc, D: S0.a, col: S0.a[2], su: ssu, ring: ssu ? (window.SUS_RING || "#D32F2F") : S0.a[2], th: sa.acc && window.susImg ? susImg(sa.acc, sa.name) : "", kind: sa.g >= 0 && window.susKind ? susKind(sa.name, sa.g, sa.acc) : "per", gl: sa.g >= 0 ? DB.groups[sa.g][1].split(" (")[0] : "", ends: null, kids: [] };
  const sLab = [[`(${k + 1}) ก้อนเงิน`, "t"], [`${dtC(S0.t, S0.ti)}   ${fmt(S0.amt)}`, ""]];
  root.top = Math.max(TG_R + 8, 14 + sLab.length * 15);
  const H = tgLay(root, 24); seed.cy = root.cy; TG.rootCy = root.cy; TG.cuts = root.kids.map((c) => c.y1).filter((y) => y != null); setTimeout(tgAfter, 0);
  let md = 1; const dep = (n, d) => { md = Math.max(md, d); n.kids.forEach((c) => dep(c, d + 1)); }; dep(root, 1);
  const S = TG_BUS + TG_EW + TG_R, cx0 = 22 + TG_LW / 2, W = Math.ceil(cx0 + md * S + TG_LW / 2 + 24), Hh = Math.ceil(Math.max(H, root.cy + TG_NB) + 40);
  const id = ++TGU, out = { e: "", n: "", id };
  const cx1 = cx0 + S, sc = seed.col || "#00264D"; TG.rootCx = cx1;
  out.e += `<path d="M${cx0 + TG_R + 5},${seed.cy} H${cx1 - TG_R - 14}" stroke="${sc}" stroke-width="3" fill="none"/>` + tgArr(cx1 - TG_R - 6, seed.cy, sc);
  sLab.forEach(([s, cl], j) => { out.e += `<text x="${(cx0 + cx1) / 2}" y="${seed.cy - 8 - (sLab.length - 1 - j) * 15}" text-anchor="middle" class="tg2 ${cl}">${esc(s)}</text>`; });
  out.n += tgNode(seed, cx0, "seed") + tgNode(root, cx1, "hold");
  TG.hpP = null; tgEdges(root, cx1, 1, S, out);
  const nG = root.kids.reduce((t, c) => t + (c.more ? c.g.nG : 1), 0), eq = Math.abs(root.sum - L.bud) < 1;
  const svg = `<svg class="tgx" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg">${out.e}${out.n}</svg>`;
  const lg = [["#D32F2F", "ผู้ต้องหา (รูปจากแท็บข้อมูลทำผัง)"], [(DB.groups.find((g) => g[0] === "t1") || [0, 0, "#1565C0"])[2], "บัญชีรับบริจาค"], ["#78909C", "ขอบสีกลุ่ม = บัญชีกลุ่มอื่น"], ["#F9A825", "ผู้บริจาค"], ["#9AA7B5", "คงอยู่ในบัญชี / ยังไม่ระบุ"]];
  return `<div class="tgw">${svg}</div>
    <div class="tgsum"><b>รวม ${fmt0(nG)} ปลายทาง = ${fmt(root.sum)} บาท</b> ${eq ? "(ครบยอดก้อน)" : `(ยอดก้อน ${fmt(L.bud)} บาท)`}
      <span class="tglg">${lg.map(([c, l]) => `<span><i style="--r:${c}"></i>${esc(l)}</span>`).join("")}<span class="tgst"><b style="color:#F9A825">▲!</b> ยังไม่ขอ statement</span><span class="tgst"><b style="color:#F57C00">▲!</b> ขอแล้ว รอผล</span><span class="tgst"><b style="color:#00897B">▲✓</b> ได้แล้ว รอนำเข้า</span></span></div>
    <p class="tlnote tgnote">ลำดับ (ก้อน)-i,j เรียงตามเวลาในก้อน · ยอดบนเส้น = ยอดที่นับเป็นของก้อนนี้ (รายการที่ใหญ่กว่ายอดที่เหลือ บอก "ส่วนของก้อน จาก …") · กดป้ายบนเส้น = รายการทั้งหมดของเส้นนั้น · ▸ ไปต่อ = ผังทอดถัดไปงอกทางขวา (ระบบคลี่ปลายทางที่ยอดมากที่สุดของแต่ละทอดให้แล้ว) · ปลายทางเกิน ${TG_MAX} รายรวมเป็นกล่อง "อีก n ปลายทาง" (ยอดครบ) · ตารางครบทุกรายการกดปุ่ม ตาราง · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน</p>`;
}
function tgEdgeModal(key) {                                             // รายการทั้งหมดของเส้น
  const rows = (TG.E.get(key) || []).filter((p) => p.i >= 0); if (!rows.length) return toast("เส้นนี้ไม่มีรายการโอน (คงอยู่ในบัญชี)");
  const tot = rows.reduce((t, p) => t + p.amt, 0), full = rows.reduce((t, p) => t + p.full, 0);
  openModal(`<h3>${IC("list", 18)} รายการของเส้นนี้</h3><p class="muted" style="margin:0 0 6px;font-size:.86rem">${fmt0(rows.length)} รายการ · นับเป็นของก้อน ${fmt(tot)} บาท${full - tot > 0.5 ? ` (ยอดรายการเต็ม ${fmt(full)} บาท)` : ""} · เรียงตามเวลา</p>
    <div class="tblwrap" style="max-height:60vh" data-noxbar="1"><table class="tbl dtx"><thead><tr><th>#</th><th>วันเวลา</th><th>จาก</th><th>ไปที่</th><th class="r">ยอดรายการ</th><th class="r">นับเป็นของก้อน</th></tr></thead><tbody>${rows.map((p, j) => { const D = tlDst(p);
      return `<tr class="click" data-dti="${p.i}"><td>${j + 1}</td><td>${tlTh(tlIso(p.t, p.i))}</td><td>${esc(tlAcc(p.from))}</td><td>${esc(D[0])}<br><small class="muted">${esc(D[1])}</small>${window.susRow ? susRow(p) : ""}</td><td class="r">${fmt(p.full)}</td><td class="r"><b>${fmt(p.amt)}</b></td></tr>`; }).join("")}</tbody></table></div>
    <div class="modal-foot"><button class="btn" onclick="closeModal()">ปิด</button></div>`, "wide xw");
  const tb = document.querySelector("#modalBox table"); if (tb) tb.onclick = (ev) => { const r = ev.target.closest("[data-dti]"); if (r && typeof txModal === "function") txModal(+r.dataset.dti); };
}
function tgAfter() {                                                   // หลังวาดใหม่ : กล่องที่กดอยู่ตำแหน่งเดิมบนจอ / เปิดก้อนใหม่ = เลื่อนไปที่ต้นสาย
  const w = document.querySelector("#tlBox .tgw"); if (!w) return;
  if (TG.keepK != null) { const g = [...w.querySelectorAll(".tgn[data-k]")].find((x) => x.dataset.k === TG.keepK); if (g) w.scrollTop = Math.max(0, +g.dataset.cy - TG.keepOff); w.scrollLeft = TG.keepL; TG.keepK = null; }
  else if (TG.first) { const nw = w.clientWidth < 760;   // จอแคบ : เลื่อนให้เห็นบัญชีที่รับก้อน + เส้นไปปลายทาง (เดิมเห็นแค่กล่องต้นสายกับพื้นที่ว่าง ; ผู้ใช้ส่งภาพ 10 ธ.ค. 69)
    w.scrollTop = Math.max(0, TG.rootCy - (nw ? Math.min(w.clientHeight * 0.3, 200) : 150)); if (nw && TG.rootCx) w.scrollLeft = Math.max(0, TG.rootCx - 75); TG.first = false;
    const sg = TG.sig, t0 = w.scrollTop, l0 = w.scrollLeft, go = () => { const z = document.querySelector("#tlBox .tgw"); if (!z || TG.sig !== sg || z.scrollTop || (z.scrollLeft && z.scrollLeft !== l0)) return; const m = TG.hpP && [0, TG.hpP[0] + TG_R, TG.hpP[1]], sv = z.querySelector("svg.tgx"), k = sv ? sv.getBoundingClientRect().width / (+sv.getAttribute("width") || 1) || 1 : 1;
      if (m) { const y1 = Math.min(+m[2], TG.rootCy) * k, y2 = Math.max(+m[2], TG.rootCy) * k; z.scrollLeft = Math.max(0, +m[1] * k + 120 - z.clientWidth); z.scrollTop = Math.max(0, y2 - y1 < z.clientHeight - 170 ? (y1 + y2) / 2 - z.clientHeight / 2 : +m[2] * k - z.clientHeight / 2); } else { z.scrollTop = t0; z.scrollLeft = l0; } };
    w.scrollTop = w.scrollLeft = 0; setTimeout(go, 60); setTimeout(go, 420); }   // กรอบเครื่องมือกลาง (chartframe.js) ย้ายผังเข้ากรอบหลังวาด ทำให้ตำแหน่งเลื่อนกลับเป็น 0 → ตั้งซ้ำ ; มีปลายทางดูแลผู้ป่วย = เลื่อนให้เห็นทั้งต้นทางและปลายทางนั้น
  else if (TG.st != null) { w.scrollLeft = TG.sl; w.scrollTop = TG.st; }
}
function tgKeep(el, key) { const w = document.querySelector("#tlBox .tgw"); const g = el.closest(".tgn"); if (!w || !g) return; TG.keepK = key || g.dataset.k; TG.keepOff = +g.dataset.cy - w.scrollTop; TG.keepL = w.scrollLeft; }
function tlgClick(e) {                                                  // ตัวจับคลิกของผัง (เรียกต้น box.onclick ของ tlRender)
  const lp = e.target.closest("[data-tllp]"); if (lp) { TLS.lp = +lp.dataset.tllp; TLS.keep = true; tlRender(); return true; }   // เงินเดิมในบัญชี : ไม่นับ / บัญชีที่รับบริจาค / ทุกทอด
  const ta = e.target.closest("[data-tlta]"); if (ta) { TLS.ta = ta.dataset.tlta; TLS.keep = true; tlRender(); return true; }   // ตาราง : ตามที่คลี่ในผัง / ทุกทอด
  const v = e.target.closest("[data-tltv]"); if (v) { TLS.tv = v.dataset.tltv; TLS.keep = true; tlRender(); return true; }
  const x = e.target.closest("[data-tlgx]"); if (x) { const k = x.dataset.tlgx; tgKeep(x); if (TG.ex.has(k)) { for (const z of [...TG.ex]) if (z === k || z.indexOf(k + ">") === 0) TG.ex.delete(z); } else TG.ex.add(k); TLS.keep = true; tlRender(); return true; }
  const m = e.target.closest("[data-tlgm]"); if (m) { tgKeep(m); TG.all.add(m.dataset.tlgm); TLS.keep = true; tlRender(); return true; }
  const g = e.target.closest("[data-tlge]"); if (g) { tgEdgeModal(g.dataset.tlge); return true; }
  return false;
}
function tlgExAll() {                                                   // ปุ่ม คลี่ทุกทอด : คลี่ทุกกล่องที่ไปต่อได้ (ไม่เกิน TG_CAP กล่อง)
  if (TLS.seed && TLS.seed.camp && window.campExAll) return campExAll();   // ช่วงเปิดรับบริจาค (camp.js)
  const T = TLC.res; if (!T) return; const TR = tlTreeOf(T), R0 = TR.roots[TLS.ck] || {}; if (R0.lot == null) return;
  let c = 0; const Q = [{ key: "r", lots: [R0.lot], d: 1 }];
  while (Q.length && c < TG_CAP) { const n = Q.shift(); for (const g of tgGroups(TR, n.lots).G) if (g.lots.length && c < TG_CAP && n.d < TL_MAX) { const key = n.key + ">" + g.dk; TG.ex.add(key); c++; Q.push({ key, lots: g.lots, d: n.d + 1 }); } }
}
/* ปุ่ม กลับมุมมองเริ่มต้น (chartprint.js) : การคลี่ / มุมมอง / วิธีไล่ / ช่วงต้นสาย กลับค่าเริ่มต้น ; คงต้นสายและก้อนที่เลือก */
document.addEventListener("czreset", (e) => { const el = e.detail && e.detail.el; if (!el || !el.closest("#tlBox")) return;
  Object.assign(TLS, { v: "tree", m: "lot", adv: false, lim: 60, ex: new Set(), more: new Set(), exk: "", from: "", to: "", keep: true }); delete TLS.tv; delete TLS.ta; delete TLS.lp; Object.assign(TG, { sig: "", sl: null, st: null }); if (window.campRs) campRs(); tlRender(); });
function tlgClr() { TG.ex = new Set(); TG.all = new Set(); }

/* ---------- ตารางของก้อน (ธีมตารางกลาง xtMount) · ส่งออกภาพ PNG · รายงาน Word ตามที่แสดง + ประเด็นการสอบสวน (ผู้ใช้สั่ง 10 ธ.ค. 69) ----------
   ผัง ⇄ ตาราง ⇄ รายงาน ใช้สถานะการคลี่ชุดเดียวกัน (TG.ex) : ลำดับ (ก้อน)-i ในตาราง = ป้ายบนเส้นของผัง ; ตาราง = ค้นหา / กรอง / Excel / สีเงินเข้า-ออก แบบตารางอื่นของแอพ
   รายงาน = ภาพผังตามที่แสดง + ตารางตามที่แสดง (ตัวกรองของตารางด้วย) + ประเด็นการสอบสวนที่ตั้งจากรายการเดินบัญชี (คำถามเป็นกลาง ไม่สรุปบทบาท) ; ห้ามเขียนชื่อบุคคลในส่วนนี้ */
const TG_DIR = { in: ["เงินเข้า (ต้นสาย)", "#1565C0"], out: ["เงินออก", "#B3261E"], cash: ["ถอนเงินสด", "#757575"], rem: ["คงอยู่ในบัญชี", "#607D8B"], mix: ["หยุดไล่", "#90A4AE"] };
const tgR2 = (v) => Math.round(v * 100) / 100;
function tgFlat(sd, T, k, all) {                                        // แถวของก้อน k ตามที่คลี่ (all = ทุกทอด) : ต้นสาย (เงินเข้า) + รายการโอนออกของแต่ละบัญชีที่ถือก้อน เรียงตามลำดับในผัง
  const TR = tlTreeOf(T), R0 = TR.roots[k] || {}, S0 = tlSeedDs(sd, T, k), rows = [], hid = [], nodes = [], x0 = T.items[k];
  const accOf = (d) => String(d[1] || "").split(" ").pop();
  rows.push({ o: 0, lab: `(${k + 1})`, hop: 0, dir: "in", t: S0.t, i: S0.ti, a: S0.a, b: S0.b, aa: x0.i != null ? DB.accounts[DB.tx[x0.i][0]].acc : (x0.src && x0.src[3]) || "", ba: accOf(S0.b), full: S0.amt, amt: S0.amt, bal: S0.amt, st: "", gl: "", gc: "", note: "ต้นสาย — เงินก้อนที่ไล่", seed: 1, gap: null });
  if (R0.lot == null) { if (R0.row) rows[0].note = `จบที่ทอด ${R0.row.hop} — ${R0.row.end || ""}`; return { rows, hid, nodes, S0, deep: false }; }
  let o = 0, deep = false;
  const walk = (key, code, lots, d) => {
    const G = tgGroups(TR, lots).G; G.sort((a, b) => a.s0 - b.s0 || b.amt - a.amt); G.forEach((g, j) => (g.j = j + 1));
    const ST = new Map(), L1 = T.lots[lots[0]]; let bud = 0;
    for (const lk of lots) { const L = T.lots[lk]; bud += L.bud; for (const s of tlSegs(TR.kids.get(lk) || [], L)) for (const r of s.r) ST.set(r.p.id, r.st); }
    const A = []; for (const g of G) { let q = 0; for (const p of g.rows) A.push({ p, g, seq: p.i >= 0 ? g.seqs[q++] : 1e9 }); }
    A.sort((x, y) => x.seq - y.seq || tgRk(x.p) - tgRk(y.p) || x.p.t - y.p.t || x.p.id - y.p.id);
    const node = { key, code, ai: L1.ai, hop: L1.hop, bud: tgR2(bud), d, n: 0, full: 0, amt: 0, rem: 0, t1: Infinity, t2: -Infinity, tin: Math.min(...lots.map((lk) => T.lots[lk].t)), dst: new Map() };
    nodes.push(node);
    let used = 0; const seen = new Set();
    for (const { p, g, seq } of A) {
      const real = p.i >= 0, D = tlDst(p), ck = key + ">" + g.dk, can = g.lots.length > 0 && d < TL_MAX, on = can && (all || TG.ex.has(ck)), c = tlCat(p), st = ST.get(p.id) || "";
      const gi = !real ? -1 : p.to >= 0 ? DB.accounts[p.to].g : p.ci >= 0 ? DB.cps[p.ci][3] : -1, cont = p.nl != null && !p.end, cash = real && c[0] === "cash";
      if (real) used = tgR2(used + p.amt);
      let note = st === "part" ? `ครบยอดก้อนที่รายการนี้ · อีก ${fmt(p.full - p.amt)} ของรายการเป็นเงินอื่น` : st === "ov" ? `เกินยอดก้อน ${fmt(p.ov)}` : st === "mix" ? `รายการ ${fmt(p.full)} ใหญ่กว่ายอดที่เหลือ — หยุดไล่` : st === "rem" ? "ไม่พบรายการโอนออกต่อ" : "";
      let endT = "";
      if (real && cont) { const E = tlEnds(TR.lotE(p.nl)); endT = E.length ? "ไล่ต่อ → " + E.slice(0, 2).map(([v, l]) => `${l} ${M(v)}`).join(" · ") + (E.length > 2 ? " · …" : "") : "ไล่ต่อ"; }
      else if (real && !cash) endT = /ไม่มี statement/.test(p.end || "") ? "ยังไม่มี statement" : p.end || "";
      const r = { o: ++o, lab: real ? `(${code})-${seq}` : "", seq, hop: node.hop, dir: !real ? (p.mix ? "mix" : "rem") : cash ? "cash" : "out", t: p.t, i: p.i, a: tlAN(p.from), b: D, aa: DB.accounts[p.from].acc, ba: !real ? "" : p.to >= 0 ? DB.accounts[p.to].acc : p.ci >= 0 ? DB.cps[p.ci][0] : "",
        full: real || p.mix ? p.full : 0, amt: p.amt, bal: real ? Math.max(0, tgR2(bud - used)) : p.amt, st, gl: gi >= 0 ? DB.groups[gi][1].split(" (")[0] : c[1], gc: gi >= 0 ? DB.groups[gi][2] : c[2], gi, note: [note, endT].filter(Boolean).join(" · "),
        p, can: can && !seen.has(g.dk), on, key: ck, node, dk: g.dk, cont, stm: real && p.to >= 0, gap: real ? p.t - node.tin : null };
      seen.add(g.dk); rows.push(r);
      if (real) { node.n++; node.full += p.full; node.amt += p.amt; node.t1 = Math.min(node.t1, p.t); node.t2 = Math.max(node.t2, p.t); } else node.rem += p.amt;
      let ds = node.dst.get(g.dk); if (!ds) node.dst.set(g.dk, (ds = { node, dk: g.dk, key: ck, b: D, ba: r.ba, gl: r.gl, gi, dir: r.dir, n: 0, full: 0, amt: 0, t1: Infinity, t2: -Infinity, i1: -1, labs: [], can, on, stm: r.stm, ends: tgEnds(TR, g.rows), part: [] }));
      ds.n++; ds.full += r.full; ds.amt += p.amt; if (real) { if (p.t < ds.t1) { ds.t1 = p.t; ds.i1 = p.i; } ds.t2 = Math.max(ds.t2, p.t); ds.labs.push(seq); if (st === "part") ds.part.push(r); }
    }
    for (const g of G) if (g.lots.length && d < TL_MAX) { deep = true; const ck = key + ">" + g.dk; if (all || TG.ex.has(ck)) walk(ck, `${code}.${g.j}`, g.lots, d + 1); else hid.push({ key: ck, node, dk: g.dk }); }
  };
  walk("r", String(k + 1), [R0.lot], 1);
  return { rows, hid, nodes, S0, deep };
}
function tlgMount(sd, T) {                                              // มุมมอง ตาราง : เรียกจาก tlRender หลังวาด (ที่วาง #tlTb)
  const host = document.getElementById("tlTb"); if (!host || typeof xtMount !== "function") return;
  const k = TLS.ck, sig = TLC.key + "#" + k, F0 = tgFlat(sd, T, k, TLS.ta === "all"), R = F0.rows, n = T.items.length;
  if (TG.tSig !== sig) { TG.tSig = sig; if (typeof XTS !== "undefined") delete XTS.tlt; }
  const multi = new Set(R.filter((r) => !r.seed).map((r) => r.hop)).size > 1, sus = (d) => (window.susTag && d[1] ? susTag(d[1], d[0]) : "");
  const who = (d) => `${gTag(d[2], d[0])}${d[1] ? `<small>${esc(d[1])}</small>` : ""}${sus(d)}`;
  const C = [["ลำดับ", (r) => r.lab, "t", (r) => `<b class="tglb">${esc(r.lab)}</b>`]];
  if (multi) C.push(["ทอด", (r) => r.hop, "a", (r) => (r.hop ? r.hop : "–")]);
  C.push(["วันเวลา", (r) => (r.dir === "rem" ? "" : tlIso(r.t, r.i)), "t", (r) => (r.dir === "rem" ? "—" : `<span class="nw">${esc(dtT(r.t, r.i))}</span>${r.gap != null ? `<small>${esc(tlGap(r.gap))} หลังเงินเข้า</small>` : ""}`)],
    ["ประเภท", (r) => TG_DIR[r.dir][0], "t", (r) => gTag(TG_DIR[r.dir][1], TG_DIR[r.dir][0])],
    ["ผู้โอน", (r) => `${r.a[0]} ${r.a[1]}`, "t", (r) => who(r.a)],
    ["ผู้รับ", (r) => `${r.b[0]} ${r.b[1]}`, "t", (r) => who(r.b)],
    ["ยอดโอน (บาท)", (r) => r.full, "a", (r) => (r.dir === "rem" ? "" : `<span class="${r.dir === "in" ? "amt-in" : "amt-out"}">${fmt(r.full)}</span>`)],
    ["นับเป็นของก้อน", (r) => r.amt, "a", (r) => (r.st === "part" ? `<b>${fmt(r.amt)}</b>` : fmt(r.amt))],
    ["คงเหลือของก้อน", (r) => r.bal, "a", (r) => fmt(r.bal)],
    ["กลุ่มผู้รับ", (r) => r.gl, "t", (r) => (r.gl ? gTag(r.gc, r.gl) : "")],
    ["หมายเหตุ", (r) => r.note, "t", (r) => `<small class="tgnt${r.st === "part" ? " w" : ""}">${esc(r.note)}</small>`]);
  if (F0.deep && TLS.ta !== "all") C.push(["", () => "", "x", (r) => (r.can ? `<button type="button" class="tlgo${r.on ? " on" : ""}" data-tlgx="${esc(r.key)}" title="${r.on ? "ยุบทอดถัดไปของบัญชีนี้" : "แสดงทอดถัดไป: บัญชีนี้โอนต่อไปที่ใด"}">${r.on ? "▾ ยุบ" : "▸ ไปต่อ"}</button>` : "")]);
  const dirs = ["in", "out", "cash", "rem", "mix"].filter((d) => R.some((r) => r.dir === d)), FA = [["dir", "ทุกประเภท", (r) => r.dir, dirs.map((d) => [d, TG_DIR[d][0], TG_DIR[d][1]]), true]];
  if (multi) FA.push(["hop", "ทุกทอด", (r) => (r.hop ? "ทอด " + r.hop : "ต้นสาย")]);
  FA.push(["g", "ทุกกลุ่มผู้รับ", (r) => r.gl || "ต้นสาย"]);
  const sum = (X) => { const s = (f, key) => X.filter(f).reduce((t, r) => t + r[key], 0), isO = (r) => r.dir === "out" || r.dir === "cash", of = s(isO, "full"), oa = s(isO, "amt"), rm = s((r) => r.dir === "rem" || r.dir === "mix", "amt");
    return `เงินเข้า ${fmt(s((r) => r.dir === "in", "full"))} · ${multi ? "เงินออกรวมทุกทอด" : "เงินออก"} ${fmt(of)}${Math.abs(of - oa) > 0.005 ? ` (นับเป็นของก้อน ${fmt(oa)})` : ""}${rm > 0.005 ? ` · คงอยู่ในบัญชี ${fmt(rm)}` : ""}`; };
  const barX = `<span class="xtch">${dirs.map((d) => `<button type="button" class="chip gchip" data-xk="dir" data-xv="${d}" style="--c:${TG_DIR[d][1]}"><span class="dot" style="background:${TG_DIR[d][1]}"></span>${TG_DIR[d][0]} <small class="muted">${fmt0(R.filter((r) => r.dir === d).length)}</small></button>`).join("")}`
    + (F0.deep ? `<span class="seg tlta">${[["", "ตามที่คลี่ในผัง"], ["all", "ทุกทอด"]].map(([v, l]) => `<button type="button" data-tlta="${v}" class="${(TLS.ta || "") === v ? "on" : ""}">${l}</button>`).join("")}</span>` : "") + `</span>`;
  xtMount(host, { id: "tlt", title: `รายการของก้อนนี้${n > 1 ? ` (ก้อนที่ ${fmt0(k + 1)}/${fmt0(n)})` : ""}`, ph: "ค้นหาชื่อ / เลขบัญชี / ยอด", rows: R, cols: C, facets: FA, barX, sum, sort0: [], xlNoSum: 1,
    xl: () => tlParts(`รายการของก้อนที่ ${k + 1}${TLS.ta === "all" ? " ทุกทอด" : ""}`).p, xlr: () => tlParts("").r,
    note: "แถวแรก = เงินเข้า (ต้นสายของก้อน) · แถวถัดไป = รายการโอนออกของบัญชีที่รับก้อน เรียงตามเวลา จนครบยอดก้อน · ลำดับ (ก้อน)-i ตรงกับป้ายบนเส้นของผัง · ยอดโอน = ยอดเต็มตาม statement · นับเป็นของก้อน = ส่วนที่นับให้ก้อนนี้ (รายการที่ใหญ่กว่ายอดที่เหลือ นับเฉพาะส่วนที่เหลือ ที่เหลือของรายการเป็นเงินอื่นในบัญชี) · คงเหลือของก้อน = ยอดก้อนในบัญชีผู้โอนหลังรายการนั้น · ▸ ไปต่อ = ทอดถัดไปของบัญชีผู้รับ (ชุดเดียวกับผัง) · กดแถว = รายละเอียดรายการ · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน",
    rowAttr: (r) => `class="click${r.seed ? " tgin" : r.st === "part" ? " tgpt" : ""}"`, onRow: (r) => { if (r.i >= 0 && typeof txModal === "function") txModal(r.i); },
    onUpdate: (X) => { TG.fR = X; TG.fSig = sig + "#" + (TLS.ta || ""); } });
}
/* ภาพ PNG ของผัง (ตามที่แสดง) : ฝังสไตล์ของผัง ตัดปุ่มในผังออก ใส่หัวเรื่อง 2 บรรทัด */
function tgCss() { let css = ""; for (const ss of document.styleSheets) { try { for (const r of ss.cssRules) if (/\.tgx|\.sussv/.test(r.selectorText || "")) css += r.cssText; } catch (e) { } } return css; }
function tgHeadOf(sd, T, k) {
  const l2 = `${trLab(T.mode)} · ข้อมูล statement ณ ${dTh(DB.made)} · ไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน`;
  if (sd.camp) return [`ผังไล่ก้อนเงิน · ${String(T.label || "")}`, l2];
  const S0 = tlSeedDs(sd, T, k), n = T.items.length, s = (d) => `${d[0]}${d[1] ? " " + d[1] : ""}`;
  return [`ผังไล่ก้อนเงิน${n > 1 ? ` — ก้อนที่ ${k + 1}/${n}` : ""} · ${dtT(S0.t, S0.ti)} · ${s(S0.a)} → ${s(S0.b)} · ${fmt(S0.amt)} บาท`, l2];
}
function tgCanvas(svg, head) {
  return new Promise((res) => {
    if (!svg) return res(null);
    const W = +svg.getAttribute("width"), H = +svg.getAttribute("height"), hh = head && head.length ? 20 + head.length * 21 : 0, HT = H + hh;
    const c = svg.cloneNode(true); c.querySelectorAll(".tgb,title").forEach((x) => x.remove());
    c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); c.setAttribute("viewBox", `0 ${-hh} ${W} ${HT}`); c.setAttribute("width", W); c.setAttribute("height", HT);
    const cut = (t, px, b) => (window.susCut ? susCut(t, W - 36, px, b) : String(t));
    const hd = (head || []).map((t, j) => `<text x="18" y="${-hh + 27 + j * 21}" style="font-size:${j ? 12 : 15}px;font-weight:${j ? 400 : 700};fill:${j ? "#5B6B7C" : "#00264D"}">${esc(cut(t, j ? 12 : 15, !j))}</text>`).join("");
    c.insertAdjacentHTML("afterbegin", `<style>text{font-family:"Leelawadee UI",Tahoma,sans-serif}${tgCss()}</style><rect x="0" y="${-hh}" width="${W}" height="${HT}" fill="#fff"/>${hd}${hh ? `<path d="M18,-6 H${W - 18}" stroke="#FFD403" stroke-width="2" fill="none"/>` : ""}`);
    const sc = Math.max(1, Math.min(2, 14000 / Math.max(W, HT), Math.sqrt(9e7 / (W * HT)))), im = new Image();
    im.onload = () => { const cv = document.createElement("canvas"); cv.width = Math.round(W * sc); cv.height = Math.round(HT * sc); const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height); cv._sc = sc; cv._hh = hh; res(cv); };
    im.onerror = () => res(null);
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c));
  });
}
function tlgSvg(sd, T, k) {                                             // ผังที่แสดงอยู่ ; มุมมองตาราง = วาดผังตามสถานะการคลี่เดียวกัน (ไม่ใส่ในหน้า)
  const sv = document.querySelector("#tlBox svg.tgx"); if (sv || sd.camp) return sv;
  if ((tlTreeOf(T).roots[k] || {}).lot == null) return null;
  const d = document.createElement("div"); d.innerHTML = tlGraphH(sd, T, k); return d.querySelector("svg.tgx");
}
function tlgPng() {
  const T = TLC.res, sd = tlSeeds(); if (!T || !sd) return;
  const k = TLS.ck, sv = tlgSvg(sd, T, k); if (!sv) return toast("ก้อนนี้ไม่มีผังให้ส่งออก");
  tgCanvas(sv, tgHeadOf(sd, T, k)).then((cv) => { if (!cv) return toast("สร้างภาพไม่สำเร็จ");
    cv.toBlob((b) => { download2(tlFile("", "png", `ผังไล่ก้อนเงิน${!sd.camp && T.items.length > 1 ? ` ก้อนที่ ${k + 1}` : ""}`), b); toast("ส่งออกภาพผังแล้ว"); }, "image/png"); });
}
function tgSlices(H, W, cuts) {                                         // ผังสูงเกินหน้า A4 แนวนอน = แบ่งหลายภาพที่ขอบของปลายทางทอดแรก (ไม่ตัดกลางกล่อง)
  const ph = W * 0.56, out = [], C = (cuts || []).filter((y) => y > 0 && y < H - 30).sort((a, b) => a - b); let a = 0;
  while (H - a > ph * 1.04) { let b = 0; for (const y of C) if (y > a + 60 && y - a <= ph) b = y;
    if (!b) { const nx = C.find((y) => y > a + 60); b = nx && nx - a <= ph * 2.4 ? nx : a + ph; } out.push([a, b]); a = b; }
  out.push([a, H]); return out;
}
function tgIssues(sd, T, k, FL, rows) {                                 // ประเด็นการสอบสวนจากรายการที่แสดง : [ข้อเท็จจริง, ประเด็นที่ควรสอบ, พยานหลักฐานที่ควรรวบรวม]
  const Q = [], S0 = FL.S0, x0 = T.items[k], one = (d) => `${d[0]}${d[1] ? " " + d[1] : ""}`, shown = new Set(rows.map((r) => r.o));
  const su = (acc, name) => { const s = window.susOf ? susOf(acc, name) : null; return s && typeof susLab === "function" ? ` [${susLab(Object.assign({}, s, { st: s.stS }), false)}]` : ""; };
  const r0 = FL.rows[0];
  if (shown.has(0)) {
    if (x0.i != null) Q.push([`บัญชี ${one(S0.a)}${su(r0.aa, S0.a[0])} โอนเงิน ${fmt(S0.amt)} บาท ให้ ${one(S0.b)}${su(r0.ba, S0.b[0])} เมื่อ ${dtT(S0.t, S0.ti)}`,
      "รายการโอนนี้ผู้ใดเป็นผู้ทำรายการหรือสั่งให้โอน โอนเพื่อการใด และมีเอกสารอนุมัติ สัญญา ใบแจ้งหนี้ หรือหลักฐานประกอบการจ่ายเงินหรือไม่",
      "ข้อมูลการทำรายการของธนาคาร (ช่องทาง อุปกรณ์ ผู้ทำรายการ) · เอกสารประกอบการจ่ายเงิน"]);
    else Q.push([`${sd.donor ? "ผู้บริจาค " : ""}${one(S0.a)}${su(r0.aa, S0.a[0])} โอนเงิน ${fmt(S0.amt)} บาท เข้าบัญชี ${one(S0.b)}${su(r0.ba, S0.b[0])} เมื่อ ${dtT(S0.t, S0.ti)}`,
      "ผู้โอนโอนเงินจำนวนนี้เพื่อวัตถุประสงค์ใด ทราบเลขบัญชีจากที่ใด ผู้ใดเป็นผู้แจ้งหรือเชิญชวน ได้รับแจ้งว่าจะนำเงินไปใช้อย่างไร และภายหลังได้รับแจ้งผลการใช้เงินหรือไม่",
      "หลักฐานการโอนของผู้โอน (สลิป) · ข้อความ โพสต์ หรือการสนทนาที่เกี่ยวกับการโอน · เลขบัญชีเต็มและเอกสารยืนยันตัวผู้โอน"]);
  }
  for (const nd of FL.nodes) {
    const D = [...nd.dst.values()], A = tlAN(nd.ai), acc = DB.accounts[nd.ai], vis = rows.some((r) => r.node === nd); if (!vis) continue;
    const outs = D.filter((x) => x.dir === "out" || x.dir === "cash");
    if (nd.n) Q.push([`บัญชี ${one(A)}${su(acc.acc, acc.name)} (ทอด ${nd.hop}) ได้รับเงินของก้อนนี้ ${fmt(nd.bud)} บาท แล้วมีรายการโอนออก ${fmt0(nd.n)} รายการ ${nd.n > 1 ? `ระหว่าง ${dtC(nd.t1)} – ${dtC(nd.t2)}` : `เมื่อ ${dtC(nd.t1)}`} (${tlGap(nd.t1 - nd.tin)}${nd.t2 > nd.t1 ? ` ถึง ${tlGap(nd.t2 - nd.tin)}` : ""} หลังเงินเข้า) ยอดโอนรวม ${fmt(nd.full)} บาท${Math.abs(nd.full - nd.amt) > 0.005 ? ` นับเป็นของก้อน ${fmt(nd.amt)} บาท` : ""} ไปยัง ${fmt0(outs.length)} ปลายทาง${nd.rem > 0.005 ? ` · คงอยู่ในบัญชี ${fmt(nd.rem)} บาท` : ""}`,
      "ในช่วงเวลาดังกล่าวผู้ใดเป็นผู้ครอบครองและใช้บัญชีนี้ (สมุดบัญชี บัตร ATM แอปพลิเคชันธนาคาร) · เงินที่รับเข้าเป็นเงินอะไร ทราบที่มาหรือไม่ · รายการโอนออกแต่ละปลายทางทำเพื่อการใด ผู้ใดเป็นผู้สั่งหรือทำรายการ",
      `เอกสารเปิดบัญชี · ข้อมูลการผูกแอปพลิเคชันและอุปกรณ์ที่ทำรายการ · รายการเดินบัญชีช่วง ${dtD(tlIso(nd.tin))} – ${dtD(tlIso(nd.t2))}`]);
    for (const x of D) {
      if (!rows.some((r) => r.node === nd && r.dk === x.dk)) continue;
      const lab = x.labs.length ? ` ลำดับ (${nd.code})-${tgSeq(x.labs)}` : "", when = x.n > 1 ? `ระหว่าง ${dtC(x.t1)} – ${dtC(x.t2)}` : `เมื่อ ${dtT(x.t1, x.i1)}`, cnt = Math.abs(x.full - x.amt) > 0.005 ? ` (นับเป็นของก้อน ${fmt(x.amt)} บาท)` : "";
      if (x.dir === "rem") { Q.push([`ยอด ${fmt(x.amt)} บาท ของก้อนยังคงอยู่ในบัญชี ${one(A)} (ไม่พบรายการโอนออกต่อจนสิ้นข้อมูลรายการเดินบัญชี)`, "ตรวจยอดคงเหลือปัจจุบันของบัญชี และพิจารณามาตรการเกี่ยวกับทรัพย์สินตามอำนาจหน้าที่", "รายการเดินบัญชีล่าสุดของบัญชีนี้"]); continue; }
      if (x.dir === "mix") { Q.push([`ยอด ${fmt(x.amt)} บาท ของก้อนในบัญชี ${one(A)} หยุดไล่ เพราะรายการโอนออกถัดไปใหญ่กว่ายอดที่เหลือ`, "ตรวจรายการโอนออกถัดไปของบัญชีนี้ด้วยตนเองว่าควรนับเป็นเงินของก้อนหรือไม่", "รายการเดินบัญชีของบัญชีนี้ช่วงหลังเงินเข้า"]); continue; }
      if (x.dir === "cash") { Q.push([`ถอนเงินสดจากบัญชี ${one(A)} ${fmt0(x.n)} รายการ${lab} ${when} ยอดรวม ${fmt(x.full)} บาท${cnt}`, "ผู้ใดเป็นผู้ถอนเงินสด ถอนที่สาขาหรือตู้ใด นำเงินสดไปใช้หรือส่งมอบให้ผู้ใด เพื่อการใด มีหลักฐานการรับเงินหรือไม่", "ใบถอนเงิน / ข้อมูลตู้ ATM และภาพกล้องวงจรปิดของธนาคาร ณ วันเวลาที่ถอน"]); continue; }
      const org = window.susKind && x.gi >= 0 && susKind(x.b[0], x.gi) === "co", part = /x{3,}/i.test(x.ba) || /-\d{1,2}$/.test(x.ba);
      const nx = x.can ? (x.on ? " — ทอดถัดไปของบัญชีนี้แสดงในผังและตารางแล้ว" : ` — เงินส่วนนี้ไปต่อ: ${x.ends.slice(0, 3).map(([v, l]) => `${l} ${fmt(v)}`).join(" · ")} (ยังไม่ได้คลี่ทอดถัดไป)`) : "";
      Q.push([`${one(x.b)}${su(x.ba, x.b[0])}${x.gl ? ` (กลุ่ม ${x.gl})` : ""} รับเงินจากบัญชี ${A[0]} ${fmt0(x.n)} รายการ${lab} ${when} ยอดโอนรวม ${fmt(x.full)} บาท${cnt}${nx}`,
        org ? `การโอนเงินให้นิติบุคคล / ร้านค้านี้เป็นค่าสินค้าหรือบริการใด ผู้ใดเป็นผู้สั่งซื้อหรือใช้ประโยชน์ มีใบแจ้งหนี้ ใบเสร็จ หรือสัญญาหรือไม่${x.n > 1 ? " และเหตุใดจึงโอนหลายครั้ง" : ""}`
          : `ผู้รับเป็นผู้ใด เกี่ยวข้องกับเจ้าของบัญชีผู้โอนอย่างไร รับเงินเป็นค่าอะไร${x.n > 1 ? " เหตุใดจึงโอนหลายครั้ง" : ""} มีเอกสารหลักฐานประกอบหรือไม่ และเมื่อรับเงินแล้วนำไปใช้หรือโอนต่ออย่างไร`,
        x.stm ? "คำให้การเจ้าของบัญชีผู้รับ · เอกสารหลักฐานการรับเงิน (สัญญา ใบเสร็จ ใบแจ้งหนี้)"
          : `${part ? "เลขบัญชีในรายการเดินบัญชีไม่เต็ม — ขอเลขบัญชีเต็มและชื่อเจ้าของบัญชีจากธนาคารผู้โอนตามวันเวลาของรายการ · " : ""}ขอรายการเดินบัญชีของบัญชีผู้รับตั้งแต่ ${dtD(tlIso(x.t1))} เป็นต้นไป เพื่อไล่ทอดถัดไป · เอกสารเปิดบัญชี (ยืนยันเจ้าของบัญชี)`]);
      for (const r of x.part) Q.push([`รายการลำดับ ${r.lab} เมื่อ ${dtT(r.t, r.i)} ยอดโอน ${fmt(r.full)} บาท นับเป็นของก้อนนี้ ${fmt(r.amt)} บาท ส่วนที่เหลือ ${fmt(r.full - r.amt)} บาท เป็นเงินอื่นในบัญชี`,
        "เงินส่วนที่เหลือของรายการเดียวกันมาจากแหล่งใด (ตรวจรายการเงินเข้าก่อนหน้าในบัญชีผู้โอน)", "รายการเดินบัญชีของบัญชีผู้โอนช่วงก่อนรายการนี้"]);
    }
  }
  return Q;
}
function tgRelIssues(rows) {                                            // ประเด็นนำสืบในระบบที่อ้างถึงเลขบัญชีในผัง (เลขเต็ม 10 หลักขึ้นไป)
  const I = typeof DB !== "undefined" && DB.issues && DB.issues.items; if (!I || !I.length) return [];
  const K = new Set(); for (const r of rows) for (const a of [r.aa, r.ba]) { const d = String(a || "").replace(/\D/g, ""); if (d.length >= 10 && !/x/i.test(String(a))) { K.add(d); if (d.length === 10) K.add(`${d.slice(0, 3)}-${d[3]}-${d.slice(4, 9)}-${d[9]}`); } }
  if (!K.size) return []; const cats = new Map((DB.issues.cats || []).map((c) => [c[0], c[1]])), ST = { ok: "มีข้อมูลแล้ว", part: "มีบางส่วน", need: "ต้องหาเพิ่ม" };
  return I.filter((it) => { const s = JSON.stringify([it.title, it.sum, it.facts, it.need]); for (const x of K) if (s.includes(x)) return true; return false; }).map((it) => [it.id || "", cats.get(it.cat) || it.cat || "", it.title || "", ST[it.st] || it.st || ""]);
}
async function tlgReport() {                                            // รายงาน Word ของก้อนที่เลือก : ผังตามที่แสดง + ตารางตามที่แสดง + ประเด็นการสอบสวน
  const T = TLC.res, sd = tlSeeds(); if (!T || !sd) return;
  if (typeof wpDocx !== "function" || typeof wT !== "function") return toast("โหลดตัวสร้างเอกสารไม่สำเร็จ");
  toast("กำลังสร้างรายงาน…");
  const k = TLS.ck, n = T.items.length, TR = tlTreeOf(T), R0 = TR.roots[k] || {}, E0 = TR.rootE(k), EL = tlEnds(E0), tbl = TLS.tv === "t", all = tbl && TLS.ta === "all";
  const FL = tgFlat(sd, T, k, all), S0 = FL.S0, sig = TLC.key + "#" + k + "#" + (all ? "all" : ""); let rows = FL.rows, filt = false;
  if (tbl && TG.fR && TG.fSig === sig && TG.fR.length < rows.length) { const ids = new Set(TG.fR.map((r) => r.o)); rows = rows.filter((r) => ids.has(r.o)); filt = true; }
  const multi = new Set(FL.rows.filter((r) => !r.seed).map((r) => r.hop)).size > 1, one = (d) => `${d[0]}${d[1] ? " " + d[1] : ""}`, two = (d) => `${d[0]}${d[1] ? "\n\n" + d[1] : ""}`;
  /* ภาพผัง */
  const sv = tlgSvg(sd, T, k), cv = sv ? await tgCanvas(sv, null) : null, IM = [];
  if (cv) { const W = +sv.getAttribute("width"), H = +sv.getAttribute("height"), sc = cv._sc;
    for (const [a, b] of tgSlices(H, W, TG.cuts)) { const c2 = document.createElement("canvas"); c2.width = cv.width; c2.height = Math.max(1, Math.round((b - a) * sc)); const g = c2.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c2.width, c2.height); g.drawImage(cv, 0, Math.round(a * sc), cv.width, c2.height, 0, 0, c2.width, c2.height);
      IM.push({ png: await wpPng(c2), w: c2.width, h: c2.height }); c2.width = c2.height = 0; }
    cv.width = cv.height = 0; }
  const B = [], kv = (l, t, b) => ({ cells: [{ t: l, b: 1, fill: "E8EEF4" }, { t, b }] }), L0 = R0.lot != null ? T.lots[R0.lot] : null;
  B.push(wP(wR("รายงานไล่ก้อนเงิน (เส้นเงินตามลำดับเวลา)", { b: 1, sz: 40, color: "FFFFFF" }), { shd: "00264D", after: 0 }));
  B.push(wP(wR(`${S0.a[0]} → ${S0.b[0]} · ${fmt(S0.amt)} บาท`, { b: 1, sz: 32, color: "00264D" }), { shd: "FFD403", after: 120 }));
  B.push(wP("1. ก้อนเงินที่ไล่", { style: "Heading1" }));
  B.push(wT([3200, 11600], [
    kv("วันเวลาที่เงินเข้า", dtT(S0.t, S0.ti)), kv("ผู้โอน (ต้นสาย)", one(S0.a)), kv("บัญชีที่รับเงิน", one(S0.b)), kv("ยอดก้อน", `${fmt(S0.amt)} บาท`, 1),
    kv("ชุดต้นสาย", `${String(T.label || "")}${n > 1 ? `\n\nรายงานนี้เป็นของก้อนที่ ${fmt0(k + 1)} จาก ${fmt0(n)} ก้อน (ก้อนอื่นอยู่ในไฟล์ Excel ครบทุกรายการ ทุกก้อน)` : ""}`),
    kv("วิธีไล่", `${trLab(T.mode)}${L0 && L0.pv ? ` · เงินเดิมในบัญชีก่อนเงินเข้า ${fmt(L0.pv)} บาท (ใช้ก่อนตามลำดับเวลา)` : ""}`),
    kv("ผลการไล่", `ไล่ได้ ${fmt0(E0.h)} ทอด · ${fmt0(E0.n)} รายการ${E0.t ? ` · ช่วงเวลา ${dtC(S0.t)} – ${dtC(E0.t)}` : ""}`),
    kv("ก้อนนี้ไปจบที่", EL.map(([v, l]) => `${l} ${fmt(v)} บาท (${(v / (S0.amt || 1) * 100).toFixed(1)}%)`).join("\n\n") || "-"),
    kv("จัดทำเมื่อ", `${dTh(isoNow().slice(0, 10))} จากข้อมูลรายการเดินบัญชี ณ ${dTh(DB.made)}`)], { sz: 28 }));
  let sec = 2;
  if (IM.length) { B.push(wP(`${sec++}. ผังเส้นเงิน (ตามที่แสดงบนหน้าจอ)`, { style: "Heading1", pb: 1 }));
    B.push(wP(wR(`ลำดับ (ก้อน)-i บนเส้น = ลำดับรายการตามเวลา ตรงกับคอลัมน์ลำดับของตารางในข้อถัดไป · ยอดบนเส้น = ยอดที่นับเป็นของก้อน${FL.hid.length ? ` · บัญชีที่ยังโอนต่อแต่ไม่ได้คลี่ทอดถัดไปในผัง ${fmt0(FL.hid.length)} บัญชี (กด ▸ ไปต่อ หรือ คลี่ทุกทอด แล้วออกรายงานใหม่เพื่อให้แสดง)` : ""}${IM.length > 1 ? ` · ผังสูงเกินหน้า แบ่งเป็น ${IM.length} ภาพ` : ""}`, { sz: 24, color: "455A64" }), { after: 60 }));
    IM.forEach((m, j) => { let cx = 9300000, cy = Math.round(cx * m.h / m.w); if (cy > 5000000) { cx = Math.round(cx * 5000000 / cy); cy = 5000000; } if (j) B.push(wP("", { pb: 1, after: 0 })); B.push(wImg(`rIdImg${j + 1}`, j + 1, cx, cy)); }); }
  /* ตารางรายการตามที่แสดง */
  B.push(wP(`${sec++}. ตารางรายการ (ตามที่แสดง${all ? " — ทุกทอด" : ""}${filt ? " — ตามตัวกรองของตาราง" : ""})`, { style: "Heading1", pb: 1 }));
  if (filt) B.push(wP(wR(`แสดง ${fmt0(rows.length)} จาก ${fmt0(FL.rows.length)} รายการ ตามตัวกรองที่เลือกในตาราง — ล้างตัวกรองแล้วออกรายงานใหม่เพื่อให้ครบทุกรายการ`, { b: 1, color: "B45309", sz: 26 })));
  const Wd = multi ? [1150, 550, 1750, 1200, 2700, 2700, 1300, 1300, 1300, 850] : [1100, 0, 1800, 1250, 2800, 2800, 1350, 1350, 1350, 1000], use = (a) => a.filter((_, j) => Wd[j] > 0);
  const isO = (r) => r.dir === "out" || r.dir === "cash", sm = (f, key) => rows.filter(f).reduce((t, r) => t + r[key], 0);
  B.push(wT(use(Wd), [{ h: 1, cells: use([{ t: "ลำดับ" }, { t: "ทอด" }, { t: "วันเวลา" }, { t: "ประเภท" }, { t: "ผู้โอน" }, { t: "ผู้รับ" }, { t: "ยอดโอน (บาท)" }, { t: "นับเป็นของก้อน" }, { t: "คงเหลือของก้อน" }, { t: "หมายเหตุ" }]) },
    ...rows.map((r) => ({ fill: r.seed ? "E8F1FB" : r.st === "part" ? "FFF8E1" : undefined, cells: use([{ t: r.lab, b: 1, sz: 24 }, { t: r.hop ? String(r.hop) : "-", align: "center", sz: 24 }, { t: r.dir === "rem" ? "-" : dtT(r.t, r.i), sz: 24 }, { t: TG_DIR[r.dir][0], sz: 24, color: TG_DIR[r.dir][1].slice(1) },
      { t: two(r.a), sz: 24 }, { t: two(r.b) + (r.gl ? `\n\n(${r.gl})` : ""), sz: 24 }, { t: r.dir === "rem" ? "" : fmt(r.full), align: "right", sz: 24, color: r.dir === "in" ? "1565C0" : "B3261E" }, { t: fmt(r.amt), align: "right", sz: 24, b: r.st === "part" }, { t: fmt(r.bal), align: "right", sz: 24 }, { t: r.note, sz: 20 }]) })),
    { b: 1, fill: "FFF4C2", cells: use([{ t: "รวม", sz: 24 }, { t: "" }, { t: `${fmt0(rows.length)} รายการ`, sz: 24 }, { t: "" }, { t: `เงินเข้า ${fmt(sm((r) => r.dir === "in", "full"))}`, sz: 24 }, { t: `${multi ? "เงินออกรวมทุกทอด" : "เงินออก"} ${fmt(sm(isO, "full"))}`, sz: 24 }, { t: fmt(sm(isO, "full")), align: "right", sz: 24 }, { t: fmt(sm(isO, "amt")), align: "right", sz: 24 }, { t: "" }, { t: "" }]) }], { sz: 24 }));
  /* สรุปรายผู้รับ */
  const DS = FL.nodes.flatMap((nd) => [...nd.dst.values()]).filter((x) => rows.some((r) => r.node === x.node && r.dk === x.dk));
  if (DS.length) { B.push(wP(`${sec++}. สรุปรายผู้รับ (ตามที่แสดง)`, { style: "Heading1" }));
    B.push(wT([600, 3300, 3700, 2000, 900, 1500, 1500, 1300], [{ h: 1, cells: [{ t: "#" }, { t: "จากบัญชี" }, { t: "ผู้รับ / ปลายทาง" }, { t: "กลุ่ม" }, { t: "รายการ" }, { t: "ยอดโอน (บาท)" }, { t: "นับเป็นของก้อน" }, { t: "ช่วงวันที่" }] },
      ...DS.map((x, j) => ({ cells: [{ t: String(j + 1), align: "center", sz: 24 }, { t: `ทอด ${x.node.hop} · ${tlAN(x.node.ai)[0]}`, sz: 24 }, { t: two(x.b), sz: 24 }, { t: x.gl, sz: 24 }, { t: fmt0(x.n), align: "right", sz: 24 }, { t: x.dir === "rem" ? "" : fmt(x.full), align: "right", sz: 24 }, { t: fmt(x.amt), align: "right", sz: 24, b: 1 }, { t: isFinite(x.t1) ? (dtD(tlIso(x.t1)) + (x.t2 > x.t1 && dtD(tlIso(x.t2)) !== dtD(tlIso(x.t1)) ? " – " + dtD(tlIso(x.t2)) : "")) : "-", sz: 22 }] }))], { sz: 24 })); }
  /* ประเด็นการสอบสวน */
  const Q = tgIssues(sd, T, k, FL, rows);
  B.push(wP(`${sec++}. ประเด็นการสอบสวน (ตั้งจากรายการที่แสดง)`, { style: "Heading1", pb: 1 }));
  B.push(wP(wR("ประเด็นตั้งโดยอัตโนมัติจากรายการเดินบัญชีในผังและตารางข้างต้น เป็นข้อเสนอให้พนักงานสอบสวนพิจารณา ไม่ใช่ข้อสรุปบทบาทของบุคคลใด — ฐานะของผู้ให้ถ้อยคำและข้อกฎหมายให้พนักงานสอบสวนกำหนดและตรวจทาน", { sz: 24, i: 1, color: "455A64" }), { after: 80 }));
  B.push(wT([600, 5300, 5300, 3600], [{ h: 1, cells: [{ t: "#" }, { t: "ข้อเท็จจริงจากรายการเดินบัญชี" }, { t: "ประเด็นที่ควรสอบสวน" }, { t: "พยานหลักฐานที่ควรรวบรวม" }] },
    ...Q.map((q, j) => ({ split: 1, cells: [{ t: String(j + 1), align: "center", b: 1, sz: 24 }, { t: q[0], sz: 24 }, { t: q[1], sz: 24 }, { t: q[2], sz: 24 }] }))], { sz: 24 }));
  const RI = tgRelIssues(rows);
  if (RI.length) { B.push(wP(`${sec++}. ประเด็นนำสืบในระบบที่อ้างถึงบัญชีในผัง`, { style: "Heading1" }));
    B.push(wT([1300, 3600, 7900, 2000], [{ h: 1, cells: [{ t: "รหัส" }, { t: "หมวด" }, { t: "ประเด็น" }, { t: "สถานะ" }] }, ...RI.map((r) => ({ cells: r.map((t, j) => ({ t: String(t), sz: 24, b: j === 0 })) }))], { sz: 24 })); }
  B.push(wP(wR(`วิธีไล่: เงินก้อนที่เข้าบัญชี ณ เวลาใด จับกับรายการโอนออกของบัญชีนั้นตั้งแต่เวลานั้นเป็นต้นไป เรียงตามเวลาจนครบยอดก้อน (รายการที่ใหญ่กว่ายอดที่เหลือ นับเฉพาะส่วนที่เหลือ) ไล่ต่อเฉพาะบัญชีที่มีรายการเดินบัญชี ไม่เกิน ${TL_MAX} ทอด — เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ต้องตรวจทานกับรายการเดินบัญชีก่อนอ้างอิง`, { sz: 24, color: "607D8B" }), { before: 160 }));
  const blob = wpDocx(B.join(""), IM.map((x) => x.png), `รายงานไล่ก้อนเงิน — ${S0.a[0]} → ${S0.b[0]}`);
  download2(tlFile("", "docx", `รายงานไล่ก้อนเงิน${n > 1 ? ` ก้อนที่ ${k + 1}` : ""}`), blob);
  toast(`สร้างรายงานแล้ว: ผัง ${fmt0(IM.length)} ภาพ · ตาราง ${fmt0(rows.length)} รายการ · ประเด็น ${fmt0(Q.length)} ข้อ`);
}
