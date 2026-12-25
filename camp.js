/* ไล่ก้อนเงินตามช่วงเปิดรับบริจาค (ผู้ใช้เลือกภาพ 7 "แบบ ก + ข" 8 ธ.ค. 69 ; กติกา 4 ข้อตามที่แนะนำในภาพ)
   ข้อมูล DB.camp (webapp/camp_data.py) : ช่วงที่ระบบเสนอจากวันที่เงินบริจาคเข้าพุ่ง + โพสต์บอกบุญที่พบในช่วง + ช่วงที่ผู้วิเคราะห์แก้ / เพิ่มในไฟล์ค่าตั้ง
   ก้อน = เงินบริจาคเข้ารายชั่วโมงต่อบัญชีในช่วง (เริ่มนับเมื่อสิ้นชั่วโมงนั้น ; ชั่วโมงติดกันที่ไม่มีรายการโอนออกคั่นรวมเป็นก้อนเดียว — ผลการไล่เท่าเดิม)
   ไล่ด้วย runTrace โหมด lot (Timeline ไล่ก้อนเงิน) ทุกช่วงใช้คิวเดียวกัน ; แสดง แถบเวลา + ตารางเทียบทุกเรื่อง (แบบ ข) + การ์ดเรื่อง + ผังก้อนเงินของเรื่อง (แบบ ก ; วาดด้วย tlgraph.js)
   ผู้วิเคราะห์ยืนยัน / แก้ชื่อ / ไม่นับ ได้ในหน้าเว็บ (เก็บในเครื่อง cib_camp) + ส่งออกไฟล์ค่าตั้งไปวางใน 0_ค่าตั้งและบันทึกงาน แล้วสร้างเว็บใหม่
   เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
const CP_CAP = 250000, CP_LS = "cib_camp";
const CPC = [["p", "บัญชีบุคคลที่เกี่ยวข้อง", "#2E7D32"], ["c", "ผู้รับเหมา / ผู้ขายที่ดิน", "#C62828"], ["cash", "ถอนเงินสด", "#90A4AE"], ["u", "ใช้จ่ายส่วนตัว / ทรัพย์สิน", "#263238"],
  ["o", "อื่น ๆ / ยังไม่ระบุบทบาท", "#A1887F"], ["d", "สาธารณกุศล / บริจาค", "#F9A825"], ["r", "คงอยู่ในบัญชี / หยุดไล่", "#CFD8DC"]];
const CP_ST = { fb: ["พบโพสต์บอกบุญในช่วง (ตรวจทาน)", smc("blu", "#1877F2")], ok: ["ผู้วิเคราะห์ยืนยันแล้ว", "#2E7D32"], wait: ["รอยืนยัน", smc("yel", "#E65100")], x: ["ไม่นับ (ไม่ใช่ช่วงรับบริจาค)", smc("gry", "#9E9E9E")] };
const CP_SRC = { fb: "โพสต์เฟซบุ๊ก", sys: "ระบบเสนอ", news: "ข่าว", post: "โพสต์", web: "แหล่งข้อมูลเปิด" };
const CP_TH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
let CMP = { ck: null };                                                  // null = เปิดมาเลือกเรื่องที่ยอดมากที่สุด
const cpOv = () => { try { return JSON.parse(localStorage.getItem(CP_LS) || "{}") || {}; } catch (e) { return {}; } };
const cpOk = () => !!(typeof DB !== "undefined" && DB && DB.camp && DB.camp.items && DB.camp.items.length && DB.camp.lots && DB.camp.lots.length);
function cpItems() { const o = cpOv(); return DB.camp.items.map((it, i) => Object.assign({ i }, it, o[it.id] || {})); }
const cpDth = (s, y) => { const d = new Date(s + "T00:00:00Z"); return `${d.getUTCDate()} ${CP_TH[d.getUTCMonth()]}${y === false ? "" : " " + ((d.getUTCFullYear() + 543) % 100)}`; };
function cpRng(s, e) {
  if (s === e) return cpDth(s); const a = new Date(s + "T00:00:00Z"), b = new Date(e + "T00:00:00Z");
  if (a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth()) return `${a.getUTCDate()}–${cpDth(e)}`;
  return a.getUTCFullYear() === b.getUTCFullYear() ? `${cpDth(s, false)} – ${cpDth(e)}` : `${cpDth(s)} – ${cpDth(e)}`;
}
const cmpCol = (it) => (CP_ST[it.st] || CP_ST.wait)[1];
function cpCat(key) {                                                   // คีย์ปลายสายของ tlCat -> ประเภทของตาราง
  if (key === "cash") return "cash"; if (key === "rem" || key === "mix" || key === "stop" || key === "self") return "r";
  if (key[0] !== "g") return "o"; const code = (DB.groups[+key.slice(1)] || [""])[0];
  if (code === "cash") return "cash"; if (code === "inv" || code === "per") return "u"; if (code === "pub") return "d";
  if (["pan", "ath", "tre", "rel", "pco"].includes(code)) return "p"; if (["con", "bld", "ctr", "lnd"].includes(code)) return "c"; return "o";
}
function campSeed() {                                                   // ก้อนรายชั่วโมง -> ต้นสายของ Timeline (รวมชั่วโมงติดกันที่ไม่มีรายการโอนออกของบัญชีนั้นคั่น)
  if (!cpOk()) return null;
  const IT = cpItems(), skip = new Set(IT.filter((x) => x.st === "x").map((x) => x.i)), outT = new Map();
  const outs = (ai) => { let a = outT.get(ai); if (!a) { a = txOfAcc(ai).filter((i) => !IN_K.includes(DB.tx[i][2])).map((i) => DB.tx[i][1]).sort((x, y) => x - y); outT.set(ai, a); } return a; };
  const has = (a, lo, hi) => { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; if (a[m] < lo) l = m + 1; else h = m; } return l < a.length && a[l] < hi; };
  const G = new Map();
  for (const [ci, ai, m, v, n] of DB.camp.lots) { if (skip.has(ci)) continue; const k = ci + "|" + ai; let g = G.get(k); if (!g) G.set(k, (g = [])); g.push([m + 59, v, n]); }
  const items = [];
  for (const [k, L] of G) { const [ci, ai] = k.split("|").map(Number); L.sort((x, y) => x[0] - y[0]); const o = outs(ai); let cur = null;
    for (const [t, v, n] of L) { if (cur && !has(o, cur.t, t)) { cur.amt = Math.round((cur.amt + v) * 100) / 100; cur.n += n; cur.h++; continue; } cur = { ai, t, amt: v, n, h: 1, ci }; items.push(cur); } }
  items.sort((x, y) => x.t - y.t || x.ai - y.ai);
  const nC = IT.length - skip.size;
  const CA = campAccs(), an = CA.length === 1 ? ((a) => `${a.name || ""} ${a.bank} ${a.acc}`.trim())(DB.accounts[CA[0]]) : `${fmt0(CA.length)} บัญชี`;
  return { label: `ช่วงเปิดรับบริจาค ${fmt0(nC)} ช่วง — เงินบริจาคเข้าบัญชีรับบริจาค ${an}`, items, camp: true, donor: true, col: "#F9A825", cap: CP_CAP };
}
function campAccs() { return [...new Set(DB.camp.lots.map((x) => x[1]))]; }   // บัญชีรับบริจาคที่ใช้คำนวณช่วงเปิดรับบริจาค
function campOff() {                                                    // ตัวกรองของหน้าเลือกบัญชี / กลุ่มที่ไม่ใช่บัญชีรับบริจาคของช่วงเปิดรับ -> [บัญชีที่เลือก]
  if (typeof F === "undefined" || !F || !cpOk()) return null; const gx = F.gx && F.gx.size ? F.gx : null; if (!F.accs.size && !gx) return null;
  const A = campAccs(); if (A.some((ai) => F.accs.has(ai) || (gx && gx.has(DB.accounts[ai].g)))) return null;
  return [...F.accs];
}
function campWarn() {                                                   // ผู้ใช้ถาม 10 ธ.ค. 69 "กดดูเฉพาะบัญชีบุคคล แต่ Timeline แสดงบัญชีมูลนิธิได้อย่างไร"
  const off = campOff(); if (!off) return "";
  const nm = (ai) => { const a = DB.accounts[ai]; return `${a.name || ""} ${a.bank} ${a.acc}`.trim(); }, ak = typeof akAi === "function" && typeof akOn === "function" && akOn() ? akAi() : -1;
  return `<div class="flnote flw cpwarn">${IC("info", 15)} <span>Timeline นี้คำนวณจาก <b>บัญชีรับบริจาค</b> (${esc(campAccs().map(nm).join(" , "))}) — <b>ไม่ใช่บัญชีที่เลือกในตัวกรอง</b>${off.length ? ` (${esc(off.slice(0, 2).map(nm).join(" , "))}${off.length > 2 ? " …" : ""})` : ""}</span>
    ${ak >= 0 && (!off.length || off.includes(ak)) ? `<button type="button" class="chip sm on" data-cpgo="acts">ไล่เงินเรียงกรรมของบัญชีที่เลือก</button>` : ""}<button type="button" class="chip sm" data-cpgo="close">ปิด Timeline นี้</button></div>`;
}
function campOpen() {
  if (!cpOk()) return toast("ยังไม่มีข้อมูลช่วงเปิดรับบริจาคของคดีนี้");
  { const off = campOff(), ak = typeof akAi === "function" && typeof akOn === "function" && akOn() ? akAi() : -1;   // เลือกบัญชีบุคคลที่มีเหตุการณ์รับบริจาคตามไลน์อยู่ -> หน้าไล่เงินเรียงกรรมของบัญชีนั้น
    if (off && ak >= 0 && off.includes(ak)) { toast("ช่วงรับบริจาคของบัญชีที่เลือกอยู่ในหน้า ไล่เงินเรียงกรรม — เปิดให้แล้ว (ปุ่มนี้ใช้กับบัญชีรับบริจาค)"); return go("acts"); } }
  const sd = campSeed(); if (!sd.items.length) return toast("ไม่มีช่วงเปิดรับบริจาคที่นับ (ทุกช่วงตั้งเป็น ไม่นับ)");
  CMP.ck = null; tlOpenSeed(sd);
}
function campSeedA(x) { const it = cpItems()[x.ci] || {}; return [`ช่วงที่ ${x.ci + 1} ${it.t || ""}`.trim(), it.s ? cpRng(it.s, it.e) : "", "#F9A825"]; }
function campAgg(T) {                                                   // ผลไล่ -> รายช่วง : ยอดก้อน / ปลายสาย (คีย์ tlCat) / ประเภท / รายบัญชี
  if (T._cp) return T._cp;
  const TR = tlTreeOf(T), A = new Map();
  T.items.forEach((x, k) => {
    let a = A.get(x.ci); if (!a) A.set(x.ci, (a = { amt: 0, n: 0, m: new Map(), cat: {}, acc: new Map(), h: 0, t: 0 }));
    a.amt += x.amt; a.n += x.n || 0; const o = TR.rootE(k); a.h = Math.max(a.h, o.h); a.t = Math.max(a.t, o.t);
    let b = a.acc.get(x.ai); if (!b) a.acc.set(x.ai, (b = { amt: 0, n: 0, lots: [], k: [] })); b.amt += x.amt; b.n += x.n || 0; b.k.push(k);
    const R = TR.roots[k] || {}; if (R.lot != null) b.lots.push(R.lot);
    for (const [kk, v] of o.m) { const z = a.m.get(kk); if (z) z[0] += v[0]; else a.m.set(kk, v.slice()); const c = cpCat(kk); a.cat[c] = (a.cat[c] || 0) + v[0]; } });
  return (T._cp = A);
}
const cpBar = (cat, tot, h) => `<span class="tleb" style="height:${h || 8}px">${CPC.map(([k, l, c]) => { const v = cat[k] || 0; return v > 0.005 ? `<i style="width:${(v / (tot || 1) * 100).toFixed(2)}%;background:${c}" title="${esc(l)} ${fmt(v)} บาท"></i>` : ""; }).join("")}</span>`;
function campStrip(IT, sel) {                                           // แถบเวลาเงินบริจาคเข้ารายวัน + ช่วงเปิดรับบริจาค (สเกลราก)
  const C = DB.camp, v = C.day.v, b0 = Date.parse(C.day.s + "T00:00:00Z"), di = (s) => Math.round((Date.parse(s + "T00:00:00Z") - b0) / 864e5);
  const a0 = Math.max(0, Math.min(...IT.map((x) => di(x.s))) - 90), a1 = v.length - 1, N = Math.max(1, a1 - a0 + 1);
  const W = 1200, H = 192, X0 = 46, X1 = 1188, YB = 156, TOP = 56, dx = (X1 - X0) / N, xd = (d) => X0 + (d - a0) * dx;
  let mx = 0; for (let i = a0; i <= a1; i++) mx = Math.max(mx, v[i] || 0); const sq = Math.sqrt(mx || 1), yv = (x) => YB - (Math.sqrt(x) / sq) * (YB - TOP);
  const own = new Int32Array(N).fill(-1); IT.forEach((it, j) => { for (let d = Math.max(a0, di(it.s)); d <= Math.min(a1, di(it.e)); d++) own[d - a0] = j; });
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">`;
  for (const t of [0.1, 0.5, 1, 5, 20, 50, 100].filter((t) => t * 1e6 <= mx).slice(-4)) { const y = yv(t * 1e6); s += `<line x1="${X0}" x2="${X1}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E3E8EF"/><text x="${X0 - 6}" y="${(y + 4).toFixed(1)}" font-size="11" fill="#90A4AE" text-anchor="end">${typeof MAx === "function" ? MAx(t * 1e6) : t}</text>`; }
  IT.forEach((it, j) => { const c = cmpCol(it), a = xd(di(it.s)), b = xd(di(it.e) + 1), w = Math.max(5, b - a), x = b - a < 5 ? (a + b) / 2 - 2.5 : a, on = j === sel;
    s += `<rect data-cmp="${j}" x="${x.toFixed(1)}" y="${TOP - 10}" width="${w.toFixed(1)}" height="${YB - TOP + 10}" fill="${c}" fill-opacity="${on ? 0.24 : 0.12}" stroke="${c}" stroke-width="${on ? 2.2 : 1}"${it.st === "wait" || it.st === "x" ? ' stroke-dasharray="3 2"' : ""}/>`; });
  const P = new Map(); for (let d = a0; d <= a1; d++) { const val = v[d] || 0; if (val <= 0) continue; const j = own[d - a0], c = j >= 0 ? cmpCol(IT[j]) : "#9FB0C0", y = yv(val);
    P.set(c, (P.get(c) || "") + `M${xd(d).toFixed(2)},${YB}V${y.toFixed(1)}h${Math.max(dx * 0.85, 0.8).toFixed(2)}V${YB}z`); }
  for (const [c, d] of P) s += `<path d="${d}" fill="${c}"/>`;
  s += `<line x1="${X0}" x2="${X1}" y1="${YB}" y2="${YB}" stroke="#90A4AE"/>`;
  const st = N > 1500 ? 12 : N > 700 ? 6 : N > 300 ? 3 : 1, D0 = new Date(b0 + a0 * 864e5); let y = D0.getUTCFullYear(), m = D0.getUTCMonth() + 1; if (m > 11) { m = 0; y++; }
  while (m % st) { m++; if (m > 11) { m = 0; y++; } }
  for (;;) { const d = di(`${y}-${String(m + 1).padStart(2, "0")}-01`); if (d > a1) break; const x = xd(d);
    s += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${YB}" y2="${YB + 5}" stroke="#90A4AE"/><text x="${(x + 3).toFixed(1)}" y="${YB + 18}" font-size="11.5" fill="#607D8B">${CP_TH[m]} ${(y + 543) % 100}</text>`;
    m += st; while (m > 11) { m -= 12; y++; } }
  let lastx = -99, row = 0;
  IT.forEach((it, j) => { const x = (xd(di(it.s)) + xd(di(it.e) + 1)) / 2; row = x - lastx < 22 ? (row + 1) % 3 : 0; lastx = x; const yy = 12 + row * 15, c = cmpCol(it), on = j === sel;
    s += `<g data-cmp="${j}"><title>${esc(`${j + 1}. ${it.t} · ${cpRng(it.s, it.e)} · ${fmt(it.T)} บาท`)}</title><circle cx="${x.toFixed(1)}" cy="${yy}" r="${on ? 9.5 : 7.5}" fill="${c}"${on ? ' stroke="#00264D" stroke-width="2"' : ""}/><text x="${x.toFixed(1)}" y="${yy + 4}" font-size="${j >= 99 ? 8.5 : 10}" font-weight="700" fill="#fff" text-anchor="middle">${j + 1}</text></g>`; });
  s += `<text x="${X0}" y="${H - 3}" font-size="11" fill="#90A4AE">ล้านบาท / วัน (สเกลราก) — เงินบริจาคเข้ารวมทุกบัญชีรับบริจาค ตามยอดใน statement · กดหมายเลข / แถบ = ดูเรื่องนั้น</text></svg>`;
  return s;
}
function campGraphH(sd, T, ci, a, it) {                                 // ผังก้อนเงินของเรื่อง : เรื่อง -> บัญชีรับบริจาค -> ปลายทาง (▸ ไปต่อทอดถัดไปได้)
  const TR = tlTreeOf(T), sig = TLC.key + "#c" + ci;
  { const w0 = document.querySelector("#tlBox .tgw"); TG.sl = w0 && TG.sig === sig ? w0.scrollLeft : null; TG.st = w0 && TG.sig === sig ? w0.scrollTop : null; }
  const accs = [...a.acc.entries()].filter(([, b]) => b.lots.length).sort((x, y) => y[1].amt - x[1].amt);
  if (TG.sig !== sig) { TG.sig = sig; TG.ex = new Set(); TG.all = new Set(); TG.first = true; TG.keepK = null;   // เปิดเรื่องใหม่ : คลี่ทุกบัญชีถ้าปลายทางรวมไม่เกิน 12 กล่อง ไม่งั้นคลี่บัญชีที่รับมากที่สุด
    let tot = 0; for (const [, b] of accs) tot += Math.min(TG_MAX, tgGroups(TR, b.lots).G.length); accs.forEach(([ai], j) => { if (tot <= 12 || j === 0) TG.ex.add("a" + ai); }); if (typeof hpOpenTG === "function") accs.forEach(([ai, b]) => { if (hpLots(TR, b.lots)) { TG.ex.add("a" + ai); hpOpenTG(TR, "a" + ai, b.lots); } }); }
  TG.E = new Map();
  const nodes = accs.map(([ai, b], j) => { const ha = DB.accounts[ai], D = tlAN(ai), su = window.susOf ? susOf(ha.acc, ha.name) : null, m = new Map();
    for (const l of b.lots) for (const [k, v] of TR.lotE(l).m) { const z = m.get(k); if (z) z[0] += v[0]; else m.set(k, v.slice()); }
    const n = { key: "a" + ai, code: `${ci + 1}.${j + 1}`, depth: 1, lots: b.lots, kids: [], D, col: D[2], su, ring: su ? (window.SUS_RING || "#D32F2F") : D[2], th: window.susImg ? susImg(ha.acc, ha.name) : "", kind: window.susKind ? susKind(ha.name, ha.g, ha.acc) : "co", gl: DB.groups[ha.g][1].split(" (")[0], ends: [...m.values()].sort((x, y) => y[0] - x[0]), amt: b.amt, nl: b.lots.length };
    if (TG.ex.has(n.key)) tgBuild(T, TR, n, 1);
    n.lab = [[`(ช่วง ${ci + 1}) เงินบริจาค ${fmt0(b.lots.length)} ก้อน`, "t"], [`${fmt(b.amt)} บาท`, ""]]; n.top = Math.max(TG_R + 8, 14 + n.lab.length * 15); return n; });
  let y = 24; for (const n of nodes) { y += tgLay(n, y) + 6; }
  const seed = { D: [it.t || `ช่วงที่ ${ci + 1}`, `ช่วงที่ ${ci + 1} · ${cpRng(it.s, it.e)}`, "#F9A825"], col: "#F9A825", su: null, ring: "#F9A825", th: "", kind: "cash", gl: "", ends: null, kids: [] };
  seed.cy = nodes.length ? (nodes[0].cy + nodes[nodes.length - 1].cy) / 2 : 60; TG.rootCy = seed.cy; setTimeout(tgAfter, 0);
  let md = 1; const dep = (n, d) => { md = Math.max(md, d); n.kids.forEach((c) => dep(c, d + 1)); }; nodes.forEach((n) => dep(n, 1));
  const S = TG_BUS + TG_EW + TG_R, cx0 = 22 + TG_LW / 2, cx1 = cx0 + S, W = Math.ceil(cx0 + md * S + TG_LW / 2 + 24), Hh = Math.ceil(Math.max(y, seed.cy + TG_NB) + 40);
  const out = { e: "", n: "", id: ++TGU }, bx = cx0 + TG_BUS, ys = nodes.map((n) => n.cy), y1 = Math.min(seed.cy, ...ys), y2 = Math.max(seed.cy, ...ys), sc = "#F9A825";
  out.e += `<path d="M${cx0 + TG_R + 5},${seed.cy} H${bx}" stroke="${sc}" stroke-width="3" fill="none"/><path d="M${bx},${y1} V${y2}" stroke="${sc}" stroke-width="3" fill="none"/><circle cx="${bx}" cy="${seed.cy}" r="4.5" fill="#263238"/>`;
  for (const n of nodes) {
    out.e += `<path d="M${bx},${n.cy} H${cx1 - TG_R - 14}" stroke="${sc}" stroke-width="3" fill="none"/>` + tgArr(cx1 - TG_R - 6, n.cy, sc);
    const mx = (bx + cx1 - TG_R) / 2; n.lab.forEach(([s, cl], j) => { out.e += `<text x="${mx}" y="${n.cy - 8 - (n.lab.length - 1 - j) * 15}" text-anchor="middle" class="tg2 ${cl}">${esc(s)}</text>`; });
    out.n += tgNode(n, cx1, "kid"); tgEdges(n, cx1, 1, S, out); }
  out.n += tgNode(seed, cx0, "seed");
  const sum = nodes.reduce((t, n) => t + n.amt, 0);
  return `<div class="tgw"><svg class="tgx" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg">${out.e}${out.n}</svg></div>
    <div class="tgsum"><b>${fmt0(nodes.length)} บัญชีรับบริจาค · รวม ${fmt(sum)} บาท</b> ${Math.abs(sum - a.amt) < 1 ? "(ครบยอดก้อนของเรื่อง)" : `(ยอดก้อนของเรื่อง ${fmt(a.amt)} บาท)`}</div>
    <p class="tlnote tgnote">วงกลมเหลือง = เรื่อง (ช่วงเปิดรับบริจาค) · กล่องถัดไป = บัญชีรับบริจาคที่รับเงินในช่วง (▸ ไปต่อ = ดูว่าเงินก้อนของเรื่องออกไปที่ใด) · ลำดับ (ช่วง.บัญชี)-i,j เรียงตามเวลา · ยอดบนเส้น = ยอดที่นับเป็นของเรื่องนี้ · กดป้ายบนเส้น = รายการทั้งหมดของเส้นนั้น · คลี่ทุกทอด = ปุ่มหัว Timeline · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน</p>`;
}
function campTreeH(sd, T) {                                             // เรียกจาก tlTreeH (app.js) เมื่อ sd.camp
  if (CMP.dir === "b" && cbOk()) return cbView();                        // ย้อนจากก้อนใหญ่ (ภาพ 8)
  const IT = cpItems(), A = campAgg(T); if (CMP.ck != null && CMP.ck >= IT.length) CMP.ck = null;
  if (CMP.ck == null) { let b = -1; for (const [j, g] of A) if (b < 0 || g.amt > A.get(b).amt) b = j; CMP.ck = Math.max(0, b); }
  let ck = CMP.ck; if (!A.has(ck) || IT[ck].st === "x") { const f = IT.findIndex((x, j) => A.has(j) && x.st !== "x"); if (f >= 0) ck = CMP.ck = f; }
  const it = IT[ck], a = A.get(ck), C = DB.camp, inc = IT.filter((x) => x.st !== "x");
  const tot = inc.reduce((t, x) => t + x.T, 0), ex = inc.reduce((t, x) => t + x.x, 0), traced = [...A.values()].reduce((t, x) => t + x.amt, 0);
  const allC = {}; for (const x of A.values()) for (const k in x.cat) allC[k] = (allC[k] || 0) + x.cat[k];
  const nSt = (k) => IT.filter((x) => x.st === k).length;
  const leg = `<div class="cplg">${CPC.map(([k, l, c]) => `<span><i style="background:${c}"></i>${esc(l)}${allC[k] ? ` <b>${M(allC[k])}</b>` : ""}</span>`).join("")}</div>`;
  const help = `ช่วงเปิดรับบริจาค : ${C.rules || ""} · ช่วงที่ระบบเสนอเป็นช่วงที่เงินเข้าพุ่ง ชื่อเรื่องมาจากหมวดของโพสต์บอกบุญที่พบในช่วง หรือ "ช่วงเงินเข้าพุ่ง" เมื่อไม่พบโพสต์${C.fb ? ` (ดัชนีโพสต์เฟซบุ๊กที่เก็บไว้ครอบคลุม ${cpDth(C.fb[0])} – ${cpDth(C.fb[1])})` : ""} — ต้องตรวจทานกับโพสต์ / ข่าวก่อนอ้างอิง · ผู้วิเคราะห์ยืนยัน / แก้ชื่อ / ไม่นับ ได้ที่ปุ่มแก้ไขรายเรื่อง (เก็บในเครื่องนี้) แล้วกดส่งออกไฟล์ค่าตั้ง นำไปวางในโฟลเดอร์ 0_ค่าตั้งและบันทึกงาน ของคดี แล้วสร้างเว็บใหม่ (ไฟล์ค่าตั้งแก้วันเริ่ม-สิ้นสุด และเพิ่มช่วงเองได้) · ก้อน = เงินบริจาคเข้ารายชั่วโมงต่อบัญชีในช่วง เริ่มนับเมื่อสิ้นชั่วโมงนั้น (ชั่วโมงติดกันที่ไม่มีรายการโอนออกคั่นรวมเป็นก้อนเดียว ผลเท่าเดิม) · เงินบริจาคเข้าทั้งหมดในช่วงนับเป็นก้อนของเรื่อง (ส่วนที่เกินระดับปกติแสดงประกอบ) · ไล่ด้วยวิธีไล่ก้อนเงิน · เฉพาะส่วนของก้อน ทุกเรื่องใช้คิวเดียวกัน (เงินเข้าก่อนถูกนับก่อน) · ไม่เกิน ${TL_MAX} ทอด · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน`;
  const tr = IT.map((x, j) => { const g = A.get(j), t2 = g ? g.amt : 0, pc = (k) => (g && g.cat[k] ? `${Math.round((g.cat[k] / (t2 || 1)) * 100)}%` : "–"), st = CP_ST[x.st] || CP_ST.wait;
    return `<tr data-cmp="${j}" class="${j === ck ? "on" : ""}${x.st === "x" ? " x" : ""}"><td><span class="cpnb" style="background:${cmpCol(x)}">${j + 1}</span></td><td>${cpRng(x.s, x.e)}</td><td><b>${esc(x.t)}</b>${x.url ? ` <a href="${esc(x.url)}" target="_blank" rel="noopener" title="ลิงก์ที่มา">${IC("next", 13)}</a>` : ""}<br><small class="muted">${esc(CP_SRC[x.src] || x.src || "")}${x.nC ? ` · โพสต์บอกบุญ ${fmt0(x.nC)}` : ""}${x.note ? ` · ${esc(x.note)}` : ""}</small></td>
      <td><span class="cpsrc" style="color:${st[1]};border-color:${st[1]}">${esc(st[0])}</span></td><td class="n">${fmt(x.T)}</td><td class="n">${fmt(x.x)}</td><td>${g ? cpBar(g.cat, t2, 10) : `<small class="muted">${x.st === "x" ? "ไม่นับ" : "—"}</small>`}</td>
      ${CPC.map(([k]) => `<td class="n">${pc(k)}</td>`).join("")}<td>${ibx("edit", "ยืนยัน / แก้ชื่อเรื่อง / ไม่นับ", `data-cmpe="${j}"`)}</td></tr>`; }).join("");
  const table = `${cbSwitch()}<div class="cph"><b>${IC("cal", 16)} ช่วงเปิดรับบริจาค ${fmt0(IT.length)} ช่วง</b><span class="muted">นับ ${fmt0(inc.length)} ช่วง · เงินเข้าในช่วง ${M(tot)} (เกินระดับปกติ ${M(ex)}) · ไล่ได้ ${M(traced)}${nSt("fb") ? ` · พบโพสต์ ${nSt("fb")}` : ""}${nSt("ok") ? ` · ยืนยันแล้ว ${nSt("ok")}` : ""}${nSt("wait") ? ` · รอยืนยัน ${nSt("wait")}` : ""}</span>
      <span class="cpbt">${infoI(help)}${ibx("xls", "ส่งออก Excel ตารางเทียบทุกเรื่อง + ปลายสายรายเรื่อง + โพสต์ที่พบ", 'data-cmpx="1"')}${ibx("dl", "ส่งออกไฟล์ค่าตั้งช่วงเปิดรับบริจาค (นำไปวางในโฟลเดอร์ 0_ค่าตั้งและบันทึกงาน แล้วสร้างเว็บใหม่)", 'data-cmpj="1"')}</span></div>
    <div class="cpst">${campStrip(IT, ck)}</div>${leg}
    <div class="tblwrap cptw" data-noxbar="1"><table class="tbl cptb"><thead><tr><th></th><th>ช่วงวันที่</th><th>เรื่อง / ที่มา</th><th>สถานะ</th><th class="n">เงินเข้าในช่วง</th><th class="n">เกินระดับปกติ</th><th>ไปจบที่</th>${CPC.map(([, l, c]) => `<th class="n" title="${esc(l)}"><i class="cpdot" style="background:${c}"></i>${esc(l.split(" / ")[0])}</th>`).join("")}<th></th></tr></thead><tbody>${tr}</tbody></table></div>`;
  const cards = IT.map((x, j) => { const g = A.get(j); if (!g) return "";
    const E = CPC.map(([k, l]) => [g.cat[k] || 0, l]).filter((z) => z[0] > 0.005).sort((p, q) => q[0] - p[0]), top = E[0];
    return `<button type="button" class="tlcd${j === ck ? " on" : ""}" data-cmp="${j}" style="--c:${cmpCol(x)}"><span class="r1"><span><span class="cpnb" style="background:${cmpCol(x)}">${j + 1}</span> ${esc(x.t)}</span><span>${M(g.amt)}</span></span><span class="r2">${cpRng(x.s, x.e)} · ${fmt0(g.acc.size)} บัญชี</span>${cpBar(g.cat, g.amt)}<span class="r3">${top ? `${esc(top[1])} ${M(top[0])} (${Math.round((top[0] / (g.amt || 1)) * 100)}%)` : ""}${g.h ? ` · ${g.h} ทอด` : ""}</span></button>`; }).join("");
  if (!a) return `${table}<p class="muted">ไม่มีเรื่องที่นับ</p>`;
  const EL = tlEnds({ m: a.m }), S0 = it.st === "x" ? null : 1;
  const right = `<div class="tlsd g">
    <div class="tlsdh"><small class="muted">เรื่องที่ ${fmt0(ck + 1)}/${fmt0(IT.length)} · ${cpRng(it.s, it.e)}</small>${tlBx([it.t, (CP_ST[it.st] || CP_ST.wait)[0], cmpCol(it)])}<span class="tlamt">${fmt(a.amt)}</span>${vPill("ไล่ได้", `${a.h} ทอด`, "mu")}${vPill("บัญชี", fmt0(a.acc.size), "mu")}${it.x ? vPill("เกินระดับปกติ", M(it.x), "o", `ระดับปกติ ${fmt(it.b)} บาท / วัน`) : ""}${S0 ? ibx("edit", "ยืนยัน / แก้ชื่อเรื่อง / ไม่นับ", `data-cmpe="${ck}"`) : ""}</div>
    ${it.posts && it.posts.length ? `<div class="cpps"><b>โพสต์บอกบุญที่พบในช่วง</b>${it.posts.slice(0, 6).map((p) => `<span>${cpDth(p[0])} · ${esc(p[1])}${p[3] ? ` <a href="${esc(p[3])}" target="_blank" rel="noopener">${IC("next", 12)}</a>` : ""}</span>`).join("")}${it.posts.length > 6 ? `<span class="muted">+ อีก ${it.posts.length - 6} โพสต์ (Excel)</span>` : ""}</div>` : ""}
    <div class="tlsdl"><b>เงินก้อนของเรื่องนี้ไปจบที่</b>${a.t ? ` <span class="muted">ถึง ${tlTh(tlIso(a.t))}</span>` : ""}</div>${tlBar(EL, a.amt, 1)}${tlLeg(EL, a.amt)}
    ${campGraphH(sd, T, ck, a, it)}</div>`;
  return `${table}<div class="tlw cpw"><div class="tlcl"><div class="tlclh"><b>เรื่องตามช่วงเวลา</b><span>${fmt0(A.size)} เรื่อง · ${M(traced)}</span><span class="tlall">ทุกเรื่องรวม ไปจบที่ ${infoI("ทุกเรื่องใช้คิวเดียวกัน — รายการโอนออก 1 รายการนับให้ก้อนที่เข้ามาก่อนตามเวลา ไม่นับซ้ำหลายเรื่อง · กดการ์ด = ดูเรื่องนั้น")}</span>${cpBar(allC, traced)}</div>${cards}</div>${right}</div>`;
}
function campExAll() {                                                  // คลี่ทุกทอดของเรื่องที่เลือก (ไม่เกิน TG_CAP กล่อง)
  const T = TLC.res; if (!T) return; const TR = tlTreeOf(T), a = campAgg(T).get(CMP.ck); if (!a) return;
  let c = 0; const Q = [];
  for (const [ai, b] of a.acc) if (b.lots.length) { TG.ex.add("a" + ai); Q.push({ key: "a" + ai, lots: b.lots, d: 1 }); }
  while (Q.length && c < TG_CAP) { const n = Q.shift(); for (const g of tgGroups(TR, n.lots).G) if (g.lots.length && c < TG_CAP && n.d < TL_MAX) { const key = n.key + ">" + g.dk; TG.ex.add(key); c++; Q.push({ key, lots: g.lots, d: n.d + 1 }); } }
}
function campEdit(j) {                                                  // ยืนยัน / แก้ชื่อเรื่อง / ไม่นับ (เก็บในเครื่องนี้)
  const it = cpItems()[j]; if (!it) return; const base = DB.camp.items[j];
  const sts = ["ok", "wait", "x"].concat(base.st === "fb" ? ["fb"] : []);
  openModal(`<h3>${IC("cal", 18)} ช่วงที่ ${j + 1} · ${cpRng(it.s, it.e)}</h3>
    <p class="muted" style="margin:0 0 8px;font-size:.86rem">เงินเข้าในช่วง ${fmt(it.T)} บาท · ระดับปกติ ${fmt(it.b)} บาท / วัน · ที่ระบบเสนอ: ${esc(base.t)} (${esc((CP_ST[base.st] || CP_ST.wait)[0])})</p>
    <label>เรื่อง<input id="cpT" value="${esc(it.t || "")}"></label>
    <label>สถานะ<select id="cpS">${sts.map((k) => `<option value="${k}"${it.st === k ? " selected" : ""}>${esc(CP_ST[k][0])}</option>`).join("")}</select></label>
    <label>ลิงก์ที่มา (โพสต์ / ข่าว)<input id="cpU" value="${esc(it.url || "")}" placeholder="https://"></label>
    <label>หมายเหตุ<input id="cpN" value="${esc(it.note || "")}"></label>
    <p class="muted" style="font-size:.8rem;margin:6px 0 0">เก็บในเครื่องนี้ · สถานะ ไม่นับ = เอาเงินในช่วงนี้ออกจากการไล่ (ไล่ใหม่ทั้งชุด) · แก้วันเริ่ม-สิ้นสุด หรือเพิ่มช่วงเอง ทำในไฟล์ค่าตั้ง (ปุ่มส่งออกไฟล์ค่าตั้ง) แล้วสร้างเว็บใหม่</p>
    <div class="modal-foot"><button class="btn" id="cpR">คืนค่าที่ระบบเสนอ</button><button class="btn" onclick="closeModal()">ยกเลิก</button><button class="btn pri" id="cpOk">บันทึก</button></div>`);
  const save = (v) => { const o = cpOv(); if (v) o[base.id] = v; else delete o[base.id]; localStorage.setItem(CP_LS, JSON.stringify(o)); closeModal();
    const was = it.st === "x", now = v ? v.st === "x" : base.st === "x"; if (was !== now) { const sd = campSeed(); TLC.key = ""; TLS.seed = sd; } TLS.keep = true; tlRender(); toast("บันทึกในเครื่องนี้แล้ว — ส่งออกไฟล์ค่าตั้งเพื่อให้มีผลกับเว็บ"); };
  $("#cpOk").onclick = () => { const v = { t: $("#cpT").value.trim() || base.t, st: $("#cpS").value, url: $("#cpU").value.trim(), note: $("#cpN").value.trim() };
    if (v.url && !/^https?:\/\//i.test(v.url)) return toast("ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://"); save(v); };
  $("#cpR").onclick = () => save(null);
}
function campJson() {                                                   // ไฟล์ค่าตั้ง = ค่าที่แก้ในไฟล์เดิม (DB.camp.E / A) + ค่าที่แก้ในเครื่องนี้
  const C = DB.camp, o = cpOv(), E = Object.assign({}, C.E || {});
  for (const it of C.items) { const v = o[it.id]; if (!v) continue; E[it.id] = Object.assign({}, E[it.id] || {}, { title: v.t, st: v.st, url: v.url || undefined, note: v.note || undefined }); }
  const J = { _readme: "ค่าตั้งช่วงเปิดรับบริจาค (webapp/camp_data.py) : edits = แก้ช่วงที่ระบบเสนอ คีย์ = วันเริ่มที่ระบบเสนอ (title / st ok-wait-x-fb / url / note / s / e / del) ; add = ช่วงที่เพิ่มเอง {s, e, title, src, st, url, note} ; วางไฟล์นี้ในโฟลเดอร์ 0_ค่าตั้งและบันทึกงาน ของคดี แล้วสร้างเว็บใหม่", edits: E, add: C.A || [] };
  download2(fName(["ค่าตั้งช่วงเปิดรับบริจาค"], "json"), new Blob([JSON.stringify(J, null, 2)], { type: "application/json" }));
}
function campXls() {                                                    // Excel : ตารางเทียบทุกเรื่อง + ปลายสายรายเรื่องรายบัญชี + โพสต์ที่พบ + วิธีแบ่งช่วง
  const T = TLC.res; if (!T) return; const IT = cpItems(), A = campAgg(T), TR = tlTreeOf(T);
  const r1 = [["ลำดับ", "วันเริ่ม", "วันสิ้นสุด", "เรื่อง", "ที่มาของช่วง", "สถานะ", "ลิงก์ที่มา", "หมายเหตุ", "โพสต์บอกบุญที่พบในช่วง", "เงินบริจาคเข้าในช่วง (บาท)", "ระดับปกติ / วัน (บาท)", "ส่วนที่เกินระดับปกติ (บาท)", "ยอดก้อนที่ไล่ (บาท)", "จำนวนบัญชี", "ไล่ได้ (ทอด)", ...CPC.flatMap(([, l]) => [`${l} (บาท)`, `${l} (%)`])]];
  IT.forEach((x, j) => { const g = A.get(j), t2 = g ? g.amt : 0;
    r1.push([j + 1, x.s, x.e, x.t, CP_SRC[x.src] || x.src || "", (CP_ST[x.st] || CP_ST.wait)[0], x.url || "", x.note || "", x.nC || 0, x.T, x.b, x.x, Math.round(t2 * 100) / 100, g ? g.acc.size : 0, g ? g.h : 0,
      ...CPC.flatMap(([k]) => { const v = g ? g.cat[k] || 0 : 0; return [Math.round(v * 100) / 100, t2 ? Math.round((v / t2) * 10000) / 100 : ""]; })]); });
  const r2 = [["ลำดับเรื่อง", "เรื่อง", "บัญชีรับบริจาค", "ยอดก้อนของเรื่องในบัญชี (บาท)", "ปลายสาย", "ประเภท", "ยอด (บาท)", "ร้อยละของก้อนในบัญชี"]];
  for (const [j, g] of [...A.entries()].sort((p, q) => p[0] - q[0])) for (const [ai, b] of g.acc) { const m = new Map();
    for (const k of b.k) for (const [kk, v] of TR.rootE(k).m) { const z = m.get(kk); if (z) z[0] += v[0]; else m.set(kk, v.slice()); }
    const an = tlAN(ai); for (const [kk, v] of [...m.entries()].sort((p, q) => q[1][0] - p[1][0])) r2.push([j + 1, IT[j].t, `${an[0]} ${an[1]}`, Math.round(b.amt * 100) / 100, v[1], (CPC.find((c) => c[0] === cpCat(kk)) || CPC[4])[1], Math.round(v[0] * 100) / 100, Math.round((v[0] / (b.amt || 1)) * 10000) / 100]); }
  const r3 = [["ลำดับเรื่อง", "เรื่อง", "วันที่โพสต์", "หมวด (จัดจากข้อความโพสต์)", "ข้อความสั้น", "ลิงก์"]];
  IT.forEach((x, j) => (x.posts || []).forEach((p) => r3.push([j + 1, x.t, p[0], p[1], p[2], p[3]])));
  const C = DB.camp, r4 = [["หัวข้อ", "รายละเอียด"], ["การแบ่งช่วง", C.rules || ""], ["ดัชนีโพสต์เฟซบุ๊ก", C.fb ? `${C.fb[0]} ถึง ${C.fb[1]} (นอกช่วงนี้ไม่มีโพสต์ให้จับคู่)` : "ไม่มี"],
    ["ก้อนเงิน", "เงินบริจาคเข้ารายชั่วโมงต่อบัญชีในช่วง เริ่มนับเมื่อสิ้นชั่วโมงนั้น · ชั่วโมงติดกันที่ไม่มีรายการโอนออกของบัญชีคั่น รวมเป็นก้อนเดียว (ผลการไล่เท่าเดิม) · เงินบริจาคเข้าทั้งหมดในช่วงนับเป็นก้อนของเรื่อง ส่วนที่เกินระดับปกติแสดงประกอบ"],
    ["วิธีไล่", `${trLab(T.mode)} · ทุกเรื่องใช้คิวเดียวกัน (เงินเข้าก่อนถูกนับก่อน รายการโอนออก 1 รายการไม่นับซ้ำหลายเรื่อง) · ไม่เกิน ${TL_MAX} ทอด`],
    ["ข้อจำกัด", "ชื่อเรื่องของช่วงที่ระบบเสนอมาจากหมวดของโพสต์ที่พบในช่วง หรือ 'ช่วงเงินเข้าพุ่ง' — ต้องตรวจทานกับโพสต์ / ข่าว · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ต้องตรวจทานกับ statement ก่อนอ้างอิง"], ["ข้อมูล statement ณ", dTh(DB.made)]];
  if (T.cut) r4.push(["หมายเหตุ", `ตัดที่ ${fmt0(CP_CAP)} รายการ — บางเส้นยังไม่ครบทอด`]);
  download2(fName(["ไล่ก้อนเงินตามช่วงเปิดรับบริจาค", "เทียบทุกเรื่อง"], "xlsx"), xlsxBook([{ name: "ช่วงเปิดรับบริจาค", rows: r1, widths: [7, 11, 11, 30, 14, 26, 30, 24, 10, 16, 14, 16, 16, 9, 9, ...CPC.flatMap(() => [15, 8])] },
    { name: "ปลายสายรายเรื่องรายบัญชี", rows: r2, widths: [8, 30, 42, 16, 34, 26, 15, 10] }, { name: "โพสต์ที่พบ", rows: r3, widths: [8, 30, 12, 28, 60, 50] }, { name: "วิธีแบ่งช่วง", rows: r4, widths: [18, 130] }]));
}
function campClick(e) {                                                 // ตัวจับคลิก (เรียกต้น box.onclick ของ tlRender)
  const sd = TLS.seed; if (!sd || !sd.camp) return false;
  { const g = e.target.closest("[data-cpgo]"); if (g) { if (g.dataset.cpgo === "acts") go("acts"); else { TLS.seed = null; TLS.hist = []; TLS.open = false; tlRender(); } return true; } }
  if (cbClick(e)) return true;                                           // ปุ่มสลับ / ย้อนจากก้อนใหญ่ (ภาพ 8)
  const ed = e.target.closest("[data-cmpe]"); if (ed) { campEdit(+ed.dataset.cmpe); return true; }
  if (e.target.closest("[data-cmpx]")) { campXls(); return true; } if (e.target.closest("[data-cmpj]")) { campJson(); return true; }
  if (e.target.closest("a[href]")) return true;
  const c = e.target.closest("[data-cmp]"); if (c) { const j = +c.dataset.cmp; if (cpItems()[j] && cpItems()[j].st === "x") { toast("เรื่องนี้ตั้งเป็น ไม่นับ — กดปุ่มแก้ไขเพื่อนับกลับ"); return true; }
    CMP.ck = j; TLS.keep = true; tlRender(); const r_ = document.querySelector("#tlBox .cpw .tlsd"); if (r_ && (c.closest(".cptb") || c.closest(".cpst") || innerWidth <= 900)) r_.scrollIntoView({ behavior: "smooth", block: "start" }); return true; }
  return false;
}
/* ---------- ย้อนจากก้อนใหญ่ (ผู้ใช้เลือกภาพ 8 ตามที่แนะนำทั้ง 4 ข้อ 9 ธ.ค. 69) ----------
   ข้อมูล DB.camp.bk (camp_data.back) : ก้อนที่ออกจากบัญชีรับบริจาคไปบัญชีอื่น + ชั้นเงินที่ก้อนใช้ 2 วิธี (เงินเข้าหลังออกก่อน = ค่าเริ่มต้น / เข้าก่อนออกก่อน) รวมเป็นยอดรายวัน
   หน้าเว็บจับวันที่ของเงินบริจาคที่ใช้ -> ช่วงเปิดรับบริจาค (ตามค่าที่แก้ในเครื่อง) แล้วรวมกลุ่มตามเรื่อง ; 1 ก้อนแยกยอดได้หลายเรื่อง ยอดครบทุกบาท
   ไปจบที่ = ไล่ก้อนต่อทุกทอดด้วย runTrace โหมด lot (ตัวไล่กลางชุดเดียวกับ Timeline ไล่ก้อนเงิน) -> ใช้จ่ายส่วนตัว / ทรัพย์สิน / ถอนเงินสด / คงอยู่ในบัญชี ฯลฯ ตามกลุ่มของปลายสาย
   แสดง (ก) เส้นเวลา เงินบริจาคเข้า (บน) ← กรวย ← ก้อนที่ออก (ล่าง) · (ข) ตารางรวมกลุ่มตามเรื่อง · (ค) การ์ดก้อนของเรื่องที่เลือก ; Excel ครบทุกก้อน
   เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ; ห้ามเขียนชื่อบุคคล / คดีในส่วนนี้ */
const CB_MINS = [1e6, 5e6, 1e7], CB_LS = "cib_campdir", CB_LIM = 24;
const CB_K = { out: ["เงินบริจาคช่วงปกติ (นอกช่วงเปิดรับบริจาค)", "#9FB0C0"], sin: ["เงินที่บัญชีที่มี statement โอนเข้า (ไม่ใช่เงินบริจาค)", "#7B1FA2"],
  o: ["ยอดยกมาก่อนมี statement", "#78909C"], p: ["เงินจากบัญชีรับบริจาคช่วงที่ยังไม่มี statement", "#5C6BC0"], x: ["ไม่พอในข้อมูล (ขาด)", "#B0BEC5"] };
const CB_M = { l: "เงินเข้าหลังออกก่อน", f: "เข้าก่อนออกก่อน" };
CMP.dir = (() => { try { return localStorage.getItem(CB_LS) === "b" ? "b" : "f"; } catch (e) { return "f"; } })();
CMP.bm = "l"; CMP.bmin = null; CMP.bg = null; CMP.bo = null; CMP.blim = CB_LIM;
window.campRs = () => { try { localStorage.removeItem(CB_LS); } catch (e) { } Object.assign(CMP, { dir: "f", bm: "l", bmin: null, bo: null, blim: CB_LIM }); };   // ปุ่ม กลับมุมมองเริ่มต้น (tlgraph.js เรียก) : ไม่แตะเรื่องที่ผู้วิเคราะห์แก้ไว้
const cbOk = () => !!(cpOk() && DB.camp.bk && DB.camp.bk.rows && DB.camp.bk.rows.length);
function cbMin() { if (CMP.bmin != null) return CMP.bmin; const R = DB.camp.bk.rows; for (const v of [5e6, 1e6]) if (R.some((r) => r[3] >= v)) return v; return DB.camp.bk.floor || 1e5; }
const cbB0 = () => Date.parse(DB.camp.bk.d0 + "T00:00:00Z");
const cbDayF = (m) => ((m + T0) * 60000 - cbB0()) / 864e5;              // นาทีของรายการ -> วัน (ทศนิยม) นับจากวันฐาน
const cbIso = (d) => new Date(cbB0() + d * 864e5).toISOString().slice(0, 10);
function cbGL(g, IT) {                                                  // คีย์กลุ่ม -> [ชื่อ, สี, เลขลำดับเรื่อง | ""]
  if (g[0] === "c") { const j = +g.slice(1), it = IT[j] || {}; return [it.t || `ช่วงที่ ${j + 1}`, cmpCol(it), j + 1]; }
  const k = CB_K[g] || ["อื่น ๆ", "#9E9E9E"]; return [k[0], k[1], ""];
}
function cbCats(r) {                                                    // ก้อน -> ยอดตามประเภทปลายทางแรก (ส่วนย่อยของคู่ถอน-ฝากแยกตามผู้ฝาก)
  const o = {}; for (const [ci, v] of cbSub(r)) { const g = DB.cps[ci] ? DB.cps[ci][3] : -1, k = g >= 0 ? cpCat("g" + g) : "o"; o[k] = (o[k] || 0) + v; } return o;
}
const cbSub = (r) => r[4] || [[DB.tx[r[0]][4], r[3], r[0]]];          // ส่วนย่อย [[คู่โอน, ยอด, ดัชนี DB.tx]]
const cbDom = (cat) => { let b = "o", v = -1; for (const k in cat) if (cat[k] > v) { v = cat[k]; b = k; } return b; };
const cbCC = (k) => (CPC.find((c) => c[0] === k) || CPC[4])[2];
function cbTo(r) { const S = cbSub(r), ci = S[0][0]; return `${DB.cps[ci] ? tlCp(ci) : ""}${S.length > 1 ? ` + อีก ${S.length - 1} ส่วน (ถอนสด-ฝาก)` : ""}`; }
const cbMadd = (o, m, f) => { for (const [k, v] of m) { const z = o.get(k); if (z) z[0] += v[0] * f; else o.set(k, [v[0] * f, v[1], v[2]]); } };
function cbAgg() {                                                      // ก้อนตามเกณฑ์ -> กลุ่มตามเรื่อง (คีย์ c<ลำดับเรื่อง> / out / sin / o / p / x)
  const IT = cpItems(), mn = cbMin(), m = CMP.bm, sig = [mn, m, IT.map((x) => x.st + x.s + x.e).join(",")].join("|");
  if (cbAgg.sig === sig && cbAgg.R) return cbAgg.R;
  const b0 = cbB0(), di = (s) => Math.round((Date.parse(s + "T00:00:00Z") - b0) / 864e5), N = DB.camp.day.v.length + 800, MAP = new Int16Array(N).fill(-1);
  IT.forEach((it, j) => { if (it.st === "x") return; for (let d = Math.max(0, di(it.s)); d <= Math.min(N - 1, di(it.e)); d++) MAP[d] = j; });
  const gk = (d) => { const j = d >= 0 && d < N ? MAP[d] : -1; return j >= 0 ? "c" + j : "out"; };
  const split = (z) => { const o = new Map(), add = (k, v) => o.set(k, (o.get(k) || 0) + v); for (let q = 0; q < z.d.length; q += 2) add(gk(z.d[q]), z.d[q + 1]);
    for (const s of z.s || []) add("sin", s[1]); for (const k of ["o", "p", "x"]) if (z[k]) add(k, z[k]); return o; };
  const G = new Map(), gget = (g) => { let a = G.get(g); if (!a) G.set(g, (a = { g, amt: 0, alt: 0, n: 0, rows: [], cat: {}, t1: Infinity, t2: -Infinity })); return a; };
  const rows = [];
  DB.camp.bk.rows.forEach((r, k) => { if (r[3] < mn - 0.005) return; const cat = cbCats(r), z = r[m === "l" ? 5 : 6], za = r[m === "l" ? 6 : 5], sp = split(z), sa = split(za);
    const R = { k, n: rows.length, r, cat, dom: cbDom(cat), z, za, sp, sa }; rows.push(R);
    for (const [g, u] of sp) { if (u < 0.005) continue; const a = gget(g); a.amt += u; a.n++; a.rows.push([R, u]); a.t1 = Math.min(a.t1, r[1]); a.t2 = Math.max(a.t2, r[1]); for (const c in cat) a.cat[c] = (a.cat[c] || 0) + (u * cat[c]) / (r[3] || 1); }
    for (const [g, u] of sa) if (u >= 0.005) gget(g).alt += u; });
  const L = [...G.values()].sort((a, b) => b.amt - a.amt || b.alt - a.alt);
  L.forEach((a) => a.rows.sort((p, q) => q[1] - p[1]));
  const R = { IT, mn, m, rows, G, L, tot: rows.reduce((t, x) => t + x.r[3], 0), gk };
  cbAgg.sig = sig; cbAgg.R = R; return R;
}
function cbEnds(A) {                                                    // ไปจบที่ : ไล่ก้อนต่อทุกทอด (runTrace lot ทุกก้อนคิวเดียวกัน) -> ปลายสายรายก้อน + รายกลุ่ม
  if (A.E) return A.E;
  const S = []; A.rows.forEach((R) => cbSub(R.r).forEach(([ci, v, ti]) => { if (DB.tx[ti]) S.push([ti, v, R.n]); }));
  S.sort((a, b) => DB.tx[a[0]][1] - DB.tx[b[0]][1] || a[0] - b[0]);
  const items = S.map(([i, amt]) => ({ i, amt })), Rr = runTrace(items, "lot", () => true, TL_MAX, () => "", Object.assign({}, trSet(), { cap: CP_CAP }));
  const TR = tlTreeOf({ P: Rr.P, lots: Rr.lots || [], items, mode: "lot" }), E = A.rows.map(() => new Map());
  items.forEach((x, k) => cbMadd(E[S[k][2]], TR.rootE(k).m, 1));
  for (const a of A.G.values()) { a.E = new Map(); for (const [R, u] of a.rows) cbMadd(a.E, E[R.n], u / (R.r[3] || 1)); }
  A.Eall = new Map(); E.forEach((m) => cbMadd(A.Eall, m, 1)); A.cut = Rr.cut;
  return (A.E = E);
}
function cbQ(z) {                                                       // ช่วงวันของเงินบริจาคที่ก้อนใช้ ครอบคลุม 90% ของยอด (5% – 95%)
  let t = 0; for (let q = 1; q < z.d.length; q += 2) t += z.d[q]; if (t <= 0) return null;
  let c = 0, lo = null, hi = null; for (let q = 0; q < z.d.length; q += 2) { c += z.d[q + 1]; if (lo == null && c >= t * 0.05) lo = z.d[q]; if (hi == null && c >= t * 0.95) { hi = z.d[q]; break; } }
  return [lo, hi == null ? z.d[z.d.length - 2] : hi, t];
}
function cbSwitch() {                                                   // ปุ่มสลับ ไล่ไปข้างหน้า ⇄ ย้อนจากก้อนใหญ่ (ใช้ทั้ง 2 โหมด)
  if (!cbOk()) return "";
  const b = CMP.dir === "b";
  return `<div class="cbsw"><span class="cbsg"><button type="button" class="${b ? "" : "on"}" data-cbd="f" title="เงินบริจาคในแต่ละช่วง → ออกไปที่ใด (ไล่ก้อนเงิน)">${IC("next", 15)} ไล่ไปข้างหน้า</button><button type="button" class="${b ? "on" : ""}" data-cbd="b" title="ก้อนใหญ่ที่ออกจากบัญชีรับบริจาค → ใช้เงินบริจาคช่วงไหน → เรื่อง / โพสต์ → ไปจบที่ใด">${IC("back", 15)} ย้อนจากก้อนใหญ่</button></span>${b ? cbTools() : ""}</div>`;
}
function cbTools() {
  const mn = cbMin(), cust = !CB_MINS.includes(mn), fl = (DB.camp.bk.floor || 1e5) / 1e6;
  return `<span class="cbsg">${CB_MINS.map((v) => `<button type="button" class="${mn === v ? "on" : ""}" data-cbmin="${v}">≥ ${v / 1e6} ล้าน</button>`).join("")}<label class="cbc${cust ? " on" : ""}" title="กำหนดเอง (ล้านบาท ไม่ต่ำกว่า ${fl})">≥ <input id="cbMinC" type="number" inputmode="decimal" step="0.1" min="${fl}" value="${cust ? +(mn / 1e6).toFixed(2) : ""}" placeholder="กำหนดเอง"> ล้าน</label></span>
    <span class="cbsg">${["l", "f"].map((k) => `<button type="button" class="${CMP.bm === k ? "on" : ""}" data-cbm="${k}" title="${k === "l" ? "ค่าเริ่มต้น : ก้อนที่ออกใช้เงินที่เพิ่งเข้าล่าสุดก่อน (ก้อนที่ออกหลังยอดพุ่ง ชี้ไปช่วงนั้น)" : "ก้อนที่ออกใช้เงินที่เข้ามาก่อนสุดที่ยังเหลืออยู่"}">${CB_M[k]}</button>`).join("")}</span>
    <span class="cbbt">${infoI(cbHelp())}${ibx("xls", "ส่งออก Excel ครบทุกก้อน (ตารางรวมตามเรื่อง / ก้อนทุกก้อน / ก้อน × เรื่อง / เงินบริจาครายวันที่ใช้ / ปลายทางสุดท้าย / วิธีไล่)", 'data-cbx="1"')}</span>`;
}
function cbHelp() {
  const C = DB.camp, B = C.bk;
  return `${B.rules || ""} · ช่วงเปิดรับบริจาคชุดเดียวกับโหมดไล่ไปข้างหน้า (${C.rules || ""}) — แก้ชื่อ / ยืนยัน / ไม่นับ ที่ปุ่มแก้ไขรายเรื่องในโหมดไล่ไปข้างหน้า แล้วผลในหน้านี้เปลี่ยนตาม ; เรื่องที่ตั้งเป็น ไม่นับ = เงินในช่วงนั้นนับเป็นเงินบริจาคช่วงปกติ${C.fb ? ` · ดัชนีโพสต์เฟซบุ๊กที่เก็บไว้ครอบคลุม ${cpDth(C.fb[0])} – ${cpDth(C.fb[1])} ช่วงที่อยู่นอกนี้จับคู่ได้เฉพาะชื่อเหตุการณ์ (รอยืนยัน) จนกว่าจะเพิ่มลิงก์โพสต์ / ข่าว` : ""} · ไปจบที่ = ไล่ก้อนต่อทุกทอดจนสุดสาย (ไล่ก้อนเงิน · เฉพาะส่วนของก้อน ทุกก้อนใช้คิวเดียวกัน ไม่เกิน ${TL_MAX} ทอด) แยกตามกลุ่มของปลายสาย — ผ่านบัญชีช่าง / ผู้รับเหมาแล้ววนกลับเข้าบัญชีบุคคลที่เกี่ยวข้องก็ไล่ต่อ ; คงอยู่ในบัญชี = ยังไม่พบรายการโอนออกจนสิ้นข้อมูล · คอลัมน์สีเทาในตาราง = ผลของอีกวิธี (เทียบ) · ก้อน = รายการโอนออก / ถอนเงินสด 1 รายการ (ถอนเงินสดที่จับคู่ฝากแล้วรวมกลับเป็นรายการเดียว) · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ต้องตรวจทานกับ statement ก่อนอ้างอิง`;
}
function campSrc() {                                                    // บรรทัดต้นสายของ Timeline (app.js tlRender เรียกเมื่อ sd.camp)
  if (CMP.dir !== "b" || !cbOk()) return null;
  return `<div class="tlsrc" style="--c:#F9A825">${IC("back", 15)} <b>ต้นสาย:</b> ก้อนที่ออกจากบัญชีรับบริจาคไปบัญชีอื่น ตั้งแต่ ${M(cbMin())} · ไล่ย้อนแบบ${CB_M[CMP.bm]} → เงินบริจาคเข้าวันไหน → เรื่อง / โพสต์ที่เปิดรับบริจาค · ไล่ต่อทุกทอด → ไปจบที่ใด</div>`;
}
function cbStrip(A, sel) {                                              // (ก) เงินบริจาคเข้ารายวัน (บน) ← กรวย ← ก้อนที่ออก (ล่าง)
  const C = DB.camp, v = C.day.v, IT = A.IT, b0 = cbB0(), di = (s) => Math.round((Date.parse(s + "T00:00:00Z") - b0) / 864e5);
  const Q = new Map(); let lo = Infinity, hi = -Infinity;
  for (const R of A.rows) { const q = cbQ(R.z), od = cbDayF(R.r[1]); Q.set(R.k, q); hi = Math.max(hi, od); lo = Math.min(lo, q ? q[0] : od); for (const s of R.z.s || []) lo = Math.min(lo, cbDayF(s[2])); }
  if (!isFinite(lo)) return "";
  const a0 = Math.max(0, Math.floor(lo) - 30), a1 = Math.max(Math.ceil(hi) + 6, a0 + 60), N = a1 - a0 + 1;
  const W = 1200, X0 = 46, X1 = 1188, TOP = 46, YB = 168, YF = 300, H = 440, dx = (X1 - X0) / N, xd = (d) => X0 + (d - a0) * dx;
  let mx = 0; for (let i = a0; i <= a1; i++) mx = Math.max(mx, v[i] || 0); const sq = Math.sqrt(mx || 1), yv = (x) => YB - (Math.sqrt(x) / sq) * (YB - TOP);
  const selRows = sel && A.G.get(sel) ? new Set(A.G.get(sel).rows.map(([R]) => R.k)) : null;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">`;
  const own = new Int32Array(N).fill(-1);
  IT.forEach((it, j) => { if (it.st === "x") return; const p = di(it.s), q = di(it.e); if (q < a0 || p > a1) return; for (let d = Math.max(a0, p); d <= Math.min(a1, q); d++) own[d - a0] = j;
    const c = cmpCol(it), a = xd(Math.max(a0, p)), b = xd(Math.min(a1, q) + 1), w = Math.max(4, b - a), on = sel === "c" + j;
    s += `<rect data-cbg="c${j}" x="${(b - a < 4 ? (a + b) / 2 - 2 : a).toFixed(1)}" y="${TOP - 8}" width="${w.toFixed(1)}" height="${YB - TOP + 8}" fill="${c}" fill-opacity="${on ? 0.26 : 0.1}" stroke="${c}" stroke-width="${on ? 2.2 : 1}"${it.st === "wait" ? ' stroke-dasharray="3 2"' : ""}/>`; });
  for (const t of [0.1, 0.5, 1, 5, 20, 50, 100].filter((t) => t * 1e6 <= mx).slice(-3)) { const y = yv(t * 1e6); s += `<line x1="${X0}" x2="${X1}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E3E8EF"/><text x="${X0 - 6}" y="${(y + 4).toFixed(1)}" font-size="11" fill="#90A4AE" text-anchor="end">${typeof MAx === "function" ? MAx(t * 1e6) : t}</text>`; }
  const P = new Map(); for (let d = a0; d <= a1; d++) { const val = v[d] || 0; if (val <= 0) continue; const j = own[d - a0], c = j >= 0 ? cmpCol(IT[j]) : "#9FB0C0";
    P.set(c, (P.get(c) || "") + `M${xd(d).toFixed(2)},${YB}V${yv(val).toFixed(1)}h${Math.max(dx * 0.85, 0.8).toFixed(2)}V${YB}z`); }
  for (const [c, d] of P) s += `<path d="${d}" fill="${c}"/>`;
  s += `<line x1="${X0}" x2="${X1}" y1="${YB}" y2="${YB}" stroke="#90A4AE"/><line x1="${X0}" x2="${X1}" y1="${YF}" y2="${YF}" stroke="#90A4AE"/>`;
  const st = N > 1500 ? 12 : N > 700 ? 6 : N > 300 ? 3 : 1, D0 = new Date(b0 + a0 * 864e5); let y = D0.getUTCFullYear(), m = D0.getUTCMonth() + 1; if (m > 11) { m = 0; y++; }
  while (m % st) { m++; if (m > 11) { m = 0; y++; } }
  for (;;) { const d = di(`${y}-${String(m + 1).padStart(2, "0")}-01`); if (d > a1) break; const x = xd(d);
    s += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${YB}" y2="${YB + 5}" stroke="#90A4AE"/><text x="${(x + 3).toFixed(1)}" y="${YB + 17}" font-size="11.5" fill="#607D8B">${CP_TH[m]} ${(y + 543) % 100}</text>`;
    m += st; while (m > 11) { m -= 12; y++; } }
  const mxA = Math.max(...A.rows.map((R) => R.r[3]), 1), xo = (R) => xd(cbDayF(R.r[1])), len = (R) => 14 + Math.sqrt(R.r[3] / mxA) * 70;
  const ord = [...A.rows].sort((p, q) => q.r[3] - p.r[3]);
  for (const R of ord) { const q = Q.get(R.k); if (!q) continue; const c = cbCC(R.dom), x = xo(R), on = selRows ? selRows.has(R.k) : true, hot = CMP.bo === R.k;
    s += `<path data-cbo="${R.k}" d="M${xd(q[0]).toFixed(1)},${YB + 1}L${xd(q[1] + 1).toFixed(1)},${YB + 1}L${(x + 1.6).toFixed(1)},${YF}L${(x - 1.6).toFixed(1)},${YF}z" fill="${c}" fill-opacity="${hot ? 0.45 : on ? (selRows ? 0.3 : 0.16) : 0.04}" stroke="${c}" stroke-opacity="${hot ? 0.9 : on ? 0.45 : 0.08}" stroke-width="${hot ? 1.6 : 0.8}"><title>${esc(`${tlTh(tlIso(R.r[1], R.r[0]))} · ${fmt(R.r[3])} บาท — ใช้เงินบริจาคเข้า ${cpRng(cbIso(q[0]), cbIso(q[1]))} (ครอบคลุม 90% ของยอดเงินบริจาคที่ใช้)`)}</title></path>`; }
  const SM = new Map(); for (const R of A.rows) for (const sx of R.z.s || []) { const kk = sx[0] + "|" + sx[2]; let o = SM.get(kk); if (!o) SM.set(kk, (o = { ci: sx[0], m: sx[2], u: 0, R: [] })); o.u += sx[1]; o.R.push(R); }
  for (const o of SM.values()) { const x0 = xd(cbDayF(o.m)), on = !selRows || o.R.some((R) => selRows.has(R.k));
    for (const R of o.R) s += `<line x1="${x0.toFixed(1)}" y1="${YB + 4}" x2="${xo(R).toFixed(1)}" y2="${YF}" stroke="#7B1FA2" stroke-width="1.4" stroke-dasharray="4 3" stroke-opacity="${on ? 0.8 : 0.15}"/>`;
    s += `<path data-cbg="sin" d="M${x0.toFixed(1)},${YB - 6}l6,6l-6,6l-6,-6z" fill="#7B1FA2" fill-opacity="${on ? 1 : 0.3}"><title>${esc(`${tlTh(tlIso(o.m))} · ${tlCp(o.ci)} โอนเข้าบัญชีรับบริจาค (ไม่ใช่เงินบริจาค) — ก้อนตามเกณฑ์ใช้เงินส่วนนี้ ${fmt(o.u)} บาท`)}</title></path>`; }
  const LB = [[], [], []];
  for (const R of ord) { const x = xo(R), c = cbCC(R.dom), on = selRows ? selRows.has(R.k) : true, hot = CMP.bo === R.k, l = len(R);
    s += `<line data-cbo="${R.k}" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${YF}" y2="${(YF + l).toFixed(1)}" stroke="${c}" stroke-width="${hot ? 6 : 3.4}" stroke-opacity="${on ? 1 : 0.25}" stroke-linecap="round"><title>${esc(`${tlTh(tlIso(R.r[1], R.r[0]))} · ${tlAN(R.r[2])[1]} → ${cbTo(R.r)} · ${fmt(R.r[3])} บาท`)}</title></line>`;
    const lab = M(R.r[3]), w = lab.length * 6.6 + 6; let row = -1;
    for (let q = 0; q < 3 && row < 0; q++) if (LB[q].every(([a, b]) => x + w / 2 < a || x - w / 2 > b)) row = q;
    if (row >= 0 && on) { LB[row].push([x - w / 2, x + w / 2]); s += `<text data-cbo="${R.k}" x="${x.toFixed(1)}" y="${YF + 98 + row * 14}" font-size="11.5" font-weight="700" fill="${c}" text-anchor="middle">${esc(lab)}</text>`; } }
  let lastx = -99, row = 0;
  IT.forEach((it, j) => { if (it.st === "x") return; const p = di(it.s), q = di(it.e); if (q < a0 || p > a1) return; const x = (xd(Math.max(a0, p)) + xd(Math.min(a1, q) + 1)) / 2; row = x - lastx < 22 ? (row + 1) % 2 : 0; lastx = x;
    const yy = 13 + row * 15, c = cmpCol(it), on = sel === "c" + j;
    s += `<g data-cbg="c${j}"><title>${esc(`${j + 1}. ${it.t} · ${cpRng(it.s, it.e)} · เงินเข้าในช่วง ${fmt(it.T)} บาท`)}</title><circle cx="${x.toFixed(1)}" cy="${yy}" r="${on ? 9.5 : 7.5}" fill="${c}"${on ? ' stroke="#00264D" stroke-width="2"' : ""}/><text x="${x.toFixed(1)}" y="${yy + 4}" font-size="${j >= 99 ? 8.5 : 10}" font-weight="700" fill="#fff" text-anchor="middle">${j + 1}</text></g>`; });
  s += `<text x="${X0}" y="${YB + 34}" font-size="11" fill="#90A4AE">บน : เงินบริจาคเข้ารายวัน (ล้านบาท สเกลราก) · กรวย = ช่วงวันของเงินบริจาคที่ก้อนใช้ (ครอบคลุม 90% ของยอด) · ◆ ม่วง = เงินที่บัญชีที่มี statement โอนเข้า · ล่าง : ก้อนที่ออก (สี = ปลายทางแรก)</text></svg>`;
  return s;
}
function cbHist(z, r, A) {                                              // กราฟแท่งเงินบริจาครายวันที่ก้อนใช้ (สีตามเรื่อง)
  if (!z.d.length) return "";
  const od = Math.floor(cbDayF(r[1])), d0 = z.d[0], span = Math.max(1, od - d0 + 1), bin = span > 400 ? 7 : 1, nb = Math.ceil(span / bin), V = new Float64Array(nb), CL = new Array(nb).fill("#9FB0C0");
  for (let q = 0; q < z.d.length; q += 2) { const b = Math.min(nb - 1, Math.max(0, Math.floor((z.d[q] - d0) / bin))); V[b] += z.d[q + 1]; const g = A.gk(z.d[q]); if (g[0] === "c") CL[b] = cmpCol(A.IT[+g.slice(1)]); }
  const W = 360, H = 64; let mx = 1; for (const x of V) mx = Math.max(mx, x); const bw = (W - 4) / nb;
  let s = `<svg class="cbh" viewBox="0 0 ${W} ${H + 14}" xmlns="http://www.w3.org/2000/svg" font-family="inherit"><line x1="0" x2="${W}" y1="${H}" y2="${H}" stroke="#B0BEC5"/>`;
  for (let b = 0; b < nb; b++) if (V[b] > 0) { const h = Math.max(1.5, (V[b] / mx) * (H - 4)); s += `<rect x="${(2 + b * bw).toFixed(2)}" y="${(H - h).toFixed(1)}" width="${Math.max(0.9, bw * 0.86).toFixed(2)}" height="${h.toFixed(1)}" fill="${CL[b]}"/>`; }
  s += `<text x="1" y="${H + 12}" font-size="10" fill="#78909C">${esc(cpDth(cbIso(d0)))}</text><text x="${W - 1}" y="${H + 12}" font-size="10" fill="#78909C" text-anchor="end">${esc(cpDth(cbIso(od)))}${bin > 1 ? " (แท่งละ 7 วัน)" : ""}</text></svg>`;
  return s;
}
function cbUseTxt(z) {                                                  // สรุปเงินที่ก้อนใช้ 1 บรรทัด
  const q = cbQ(z), out = [];
  if (q) out.push(`เงินบริจาค ${cpRng(cbIso(q[0]), cbIso(q[1]))} · ${M(q[2])}`);
  for (const s of z.s || []) out.push(`เงินจาก ${tlCp(s[0])} โอนเข้าเมื่อ ${tlTh(tlIso(s[2]))} · ${M(s[1])}`);
  if (z.o) out.push(`ยอดยกมา ${M(z.o)}`); if (z.p) out.push(`จากบัญชีรับบริจาคช่วงไม่มี statement ${M(z.p)}`); if (z.x) out.push(`ไม่พอในข้อมูล ${M(z.x)}`);
  return out.join(" · ");
}
const cbTop = (E, tot) => { const L = tlEnds({ m: E }); return L.length ? `ส่วนใหญ่ : ${L[0][1]} ${Math.round((L[0][0] / (tot || 1)) * 100)}%` : ""; };
function cbCard(R, u, A, g) {                                           // (ค) การ์ดก้อน : ใช้เงินบริจาควันไหน + เรื่อง + โพสต์ + ไปจบที่
  const r = R.r, c = cbCC(R.dom), oth = CMP.bm === "l" ? "f" : "l", ci0 = cbSub(r)[0][0], cp0 = DB.cps[ci0] || [];
  const chips = [...R.sp.entries()].filter(([, v]) => v >= 0.5).sort((p, q) => q[1] - p[1]).map(([k, v]) => { const L = cbGL(k, A.IT); return `<span class="cbch${k === g ? " on" : ""}" style="--c:${L[1]}" data-cbg="${k}">${L[2] ? `<i>${L[2]}</i>` : ""}${esc(L[0].length > 34 ? L[0].slice(0, 33) + "…" : L[0])} <b>${M(v)}</b></span>`; }).join("");
  const it = g && g[0] === "c" ? A.IT[+g.slice(1)] : null, EL = tlEnds({ m: A.E[R.n] });
  const posts = it && it.posts && it.posts.length ? `<div class="cbpo">${it.posts.slice(0, 3).map((p) => `<span>${cpDth(p[0])} · ${esc(p[1])}${p[2] ? ` — ${esc(p[2].slice(0, 46))}` : ""}${p[3] ? ` <a href="${esc(p[3])}" target="_blank" rel="noopener" title="เปิดโพสต์">${IC("next", 12)}</a>` : ""}</span>`).join("")}${it.posts.length > 3 ? `<span class="muted">+ อีก ${it.posts.length - 3} โพสต์ (Excel)</span>` : ""}</div>` : it && it.url ? `<div class="cbpo"><span>ที่มา <a href="${esc(it.url)}" target="_blank" rel="noopener">${IC("next", 12)}</a></span></div>` : "";
  return `<div class="cbcd${CMP.bo === R.k ? " on" : ""}" data-cbk="${R.k}" style="--c:${c}">
    <div class="r1"><span>${esc(tlTh(tlIso(r[1], r[0])))} · ${esc(tlAN(r[2])[1])} → <b>${esc(cbTo(r))}</b>${window.susTag && cp0[0] ? susTag(cp0[0], cp0[1], "s") : ""}</span><span class="cbbt">${ibx("doc", "ดูรายการนี้", `data-cbtx="${r[0]}"`)}${ibx("route", "เปิด Timeline ไล่ก้อนเงินของก้อนนี้ (ดูทีละทอด / ผัง)", `data-cbfw="${R.k}"`)}</span></div>
    <div class="amt">${fmt(r[3])} บาท ${g ? `<small class="muted">· ใช้เงินกลุ่มนี้ ${fmt(u)} บาท (${Math.round((u / (r[3] || 1)) * 100)}%)</small>` : ""}</div>
    <div class="cbcs">${chips}</div>
    <div class="cbm"><span class="cbtg">${esc(CB_M[CMP.bm])}</span> ${esc(cbUseTxt(R.z))}</div>${cbHist(R.z, r, A)}
    <div class="cbm alt"><span class="cbtg">${esc(CB_M[oth])}</span> ${esc(cbUseTxt(R.za))}</div>
    <div class="cbm"><b>ก้อนนี้ไปจบที่</b> <small class="muted">(ไล่ต่อทุกทอด)</small></div>${tlBar(EL, r[3], 1)}${tlLeg(EL, r[3])}${posts}</div>`;
}
function cbView() {                                                     // หน้า ย้อนจากก้อนใหญ่ (เรียกจาก campTreeH)
  const A = cbAgg(), mn = A.mn;
  if (!A.rows.length) return `${cbSwitch()}<p class="muted">ไม่มีก้อนตั้งแต่ ${M(mn)} ที่ออกจากบัญชีรับบริจาคไปบัญชีอื่น — เลือกเกณฑ์ที่ต่ำกว่า</p>`;
  cbEnds(A);
  if (!CMP.bg || !A.G.has(CMP.bg) || !A.G.get(CMP.bg).amt) CMP.bg = (A.L.find((a) => a.amt > 0) || A.L[0]).g;
  const g = CMP.bg, a = A.G.get(g), IT = A.IT, oth = CMP.bm === "l" ? "f" : "l";
  const inC = A.L.filter((x) => x.g[0] === "c").reduce((t, x) => t + x.amt, 0), sinT = (A.G.get("sin") || { amt: 0 }).amt, outT = (A.G.get("out") || { amt: 0 }).amt;
  const allC = {}; for (const R of A.rows) for (const k in R.cat) allC[k] = (allC[k] || 0) + R.cat[k];
  const leg = `<div class="cplg"><b>ปลายทางแรก :</b>${CPC.filter(([k]) => k !== "r").map(([k, l, c]) => `<span><i style="background:${c}"></i>${esc(l)}${allC[k] ? ` <b>${M(allC[k])}</b>` : ""}</span>`).join("")}<span><i style="background:#7B1FA2"></i>${esc(CB_K.sin[0])}</span><span><i style="background:#9FB0C0"></i>เงินเข้าช่วงปกติ</span></div>`;
  const srcOf = (x) => { const S = new Map(); for (const [R] of x.rows) for (const s of R.z.s || []) { const kk = s[0] + "|" + s[2]; const o = S.get(kk) || [s[0], s[2], 0]; o[2] += s[1]; S.set(kk, o); }
    const L = [...S.values()].sort((p, q) => q[2] - p[2]); return L.slice(0, 2).map((o) => `${tlCp(o[0])} → ${tlTh(tlIso(o[1]))} ${M(o[2])}`).join(" · ") + (L.length > 2 ? ` · + อีก ${L.length - 2} รายการ` : ""); };
  const tr = A.L.map((x) => { const L = cbGL(x.g, IT), it = x.g[0] === "c" ? IT[+x.g.slice(1)] : null, st = it ? CP_ST[it.st] || CP_ST.wait : null, EL = x.E ? tlEnds({ m: x.E }) : [];
    const sub = it ? `${cpRng(it.s, it.e)}` : x.g === "sin" ? srcOf(x) : x.g === "out" ? "เงินบริจาคที่เข้าในวันที่ไม่อยู่ในช่วงที่ระบบเสนอ / ยืนยัน" : "";
    const srcC = it ? `<span class="cpsrc" style="color:${st[1]};border-color:${st[1]}">${esc(st[0])}</span> <small class="muted cbin">${esc(CP_SRC[it.src] || it.src || "")}${it.nC ? ` · โพสต์บอกบุญ ${fmt0(it.nC)}` : ""}${it.url ? ` · <a href="${esc(it.url)}" target="_blank" rel="noopener">ลิงก์</a>` : ""}</small>` : "";
    return `<tr data-cbg="${x.g}" class="${x.g === g ? "on" : ""}"><td>${L[2] ? `<span class="cpnb" style="background:${L[1]}">${L[2]}</span>` : `<i class="cpdot" style="background:${L[1]}"></i>`}</td><td><b>${esc(L[0])}</b><small class="muted">${esc(sub)}</small>${srcC}</td>
      <td class="n">${it ? fmt(it.T) : "–"}</td><td class="n">${fmt0(x.n)}</td><td class="n"><b>${fmt(x.amt)}</b></td><td class="n">${it && it.T ? (Math.round((x.amt / it.T) * 1000) / 10).toFixed(1) + "%" : "–"}</td><td class="n muted">${fmt(x.alt)}</td>
      <td class="cbdt">${x.n ? `${cpDth(min2iso(x.t1).slice(0, 10))}${x.t2 - x.t1 >= 1440 ? `<br>– ${cpDth(min2iso(x.t2).slice(0, 10))}` : ""}` : "–"}</td>
      <td>${x.amt ? `<small class="muted">ทอดแรก</small>${cpBar(x.cat, x.amt, 7)}<small class="muted">ไปจบที่</small>${tlBar(EL, x.amt)}<small class="muted">${esc(cbTop(x.E || new Map(), x.amt))}</small>` : ""}</td></tr>`; }).join("");
  const altTot = A.L.reduce((t, x) => t + x.alt, 0);
  const table = `<div class="tblwrap cptw" data-noxbar="1"><table class="tbl cptb cbtb"><thead><tr><th></th><th>เรื่อง / ช่วงเปิดรับบริจาค · ที่มา</th><th class="n">เงินบริจาค<br>เข้าในช่วง</th><th class="n">ก้อน</th><th class="n">ก้อนใหญ่ใช้<br>เงินเรื่องนี้</th><th class="n">% ของ<br>เงินเข้า</th><th class="n muted" title="ผลของอีกวิธี (เทียบ)">(เทียบ<br>${esc(CB_M[oth])})</th><th>ก้อนออก<br>ระหว่าง</th><th>ไปที่ใด</th></tr></thead><tbody>${tr}
    <tr class="tot"><td></td><td colspan="3"><b>รวมก้อนที่ออก ≥ ${esc(M(mn))} ไปบัญชีอื่น ${fmt0(A.rows.length)} ครั้ง</b></td><td class="n"><b>${fmt(A.tot)}</b></td><td></td><td class="n muted">${fmt(altTot)}</td><td colspan="2"><small class="muted">1 ก้อนแยกยอดได้หลายเรื่อง จำนวนก้อนในแต่ละแถวจึงรวมแล้วมากกว่าจำนวนก้อน</small></td></tr></tbody></table></div>`;
  const L = cbGL(g, IT), list = a.rows, nShow = Math.min(list.length, CMP.blim), EG = tlEnds({ m: a.E || new Map() });
  const cards = `<div class="cbch2"><b>${L[2] ? `<span class="cpnb" style="background:${L[1]}">${L[2]}</span> ` : ""}${esc(L[0])}</b><span class="muted">${fmt0(list.length)} ก้อนใช้เงินกลุ่มนี้ รวม ${M(a.amt)}${list.length > nShow ? ` · แสดง ${fmt0(nShow)} ก้อนแรก (ยอดที่ใช้มากก่อน)` : ""}</span></div>
    <div class="tlsdl"><b>เงินกลุ่มนี้ไปจบที่</b> <small class="muted">(ไล่ต่อทุกทอด · ตามสัดส่วนที่แต่ละก้อนใช้เงินกลุ่มนี้)</small></div>${tlBar(EG, a.amt, 1)}${tlLeg(EG, a.amt)}
    <div class="cbgrid">${list.slice(0, nShow).map(([R, u]) => cbCard(R, u, A, g)).join("")}</div>${list.length > nShow ? `<button type="button" class="btn" data-cbmore="1">แสดงเพิ่ม ${fmt0(Math.min(CB_LIM, list.length - nShow))} ก้อน</button>` : ""}`;
  const EA = tlEnds({ m: A.Eall });
  const kp = `<div class="cph"><b>${IC("back", 16)} ย้อนจากก้อนใหญ่</b><span class="muted">ก้อนที่ออก ≥ ${M(mn)} ไปบัญชีอื่น ${fmt0(A.rows.length)} ครั้ง ${M(A.tot)} · ใช้เงินบริจาคในช่วงเปิดรับบริจาค ${M(inC)} (${Math.round((inC / (A.tot || 1)) * 100)}%) · ช่วงปกติ ${M(outT)}${sinT > 0.5 ? ` · เงินจากบัญชีที่มี statement ${M(sinT)}` : ""} · ${esc(CB_M[CMP.bm])}</span></div>
    <div class="cbend"><div class="tlsdl"><b>ทุกก้อนไปจบที่</b> <small class="muted">(ไล่ต่อทุกทอด ไม่เกิน ${TL_MAX} ทอด)</small>${A.cut ? ` <span class="badge r">ตัดที่ ${fmt0(CP_CAP)} รายการ — บางเส้นยังไม่ครบทอด</span>` : ""}</div>${tlBar(EA, A.tot, 1)}${tlLeg(EA, A.tot)}</div>`;
  return `${cbSwitch()}${kp}<div class="cpst cbst">${cbStrip(A, g)}</div>${leg}${table}<div class="cbw">${cards}</div>`;
}
function cbXls() {                                                      // Excel ครบทุกก้อนตามเกณฑ์
  const A = cbAgg(), IT = A.IT, mn = A.mn, m = CMP.bm, oth = m === "l" ? "f" : "l", r2 = (x) => Math.round(x * 100) / 100, E = cbEnds(A), CQ = CPC.filter(([k]) => k !== "r");
  const gName = (k) => { const L = cbGL(k, IT); return L[2] ? `${L[2]}. ${L[0]}` : L[0]; };
  const s1 = [["ลำดับเรื่อง", "เรื่อง / แหล่งเงิน", "วันเริ่ม", "วันสิ้นสุด", "สถานะ", "ที่มาของช่วง", "ลิงก์ที่มา", "โพสต์บอกบุญที่พบ", "เงินบริจาคเข้าในช่วง (บาท)", `จำนวนก้อนที่ใช้เงินกลุ่มนี้ (${CB_M[m]})`, `ยอดก้อนใหญ่ที่ใช้เงินกลุ่มนี้ (${CB_M[m]}) (บาท)`, "ร้อยละของเงินเข้าในช่วง", `ยอด (${CB_M[oth]}) (บาท)`, "ก้อนแรก", "ก้อนสุดท้าย", ...CQ.map(([, l]) => `ทอดแรก ${l} (บาท)`), "ไปจบที่ (ไล่ต่อทุกทอด) ส่วนใหญ่"]];
  for (const x of A.L) { const it = x.g[0] === "c" ? IT[+x.g.slice(1)] : null;
    s1.push([it ? +x.g.slice(1) + 1 : "", gName(x.g), it ? it.s : "", it ? it.e : "", it ? (CP_ST[it.st] || CP_ST.wait)[0] : "", it ? CP_SRC[it.src] || it.src || "" : "", it ? it.url || "" : "", it ? it.nC || 0 : "", it ? it.T : "", x.n, r2(x.amt), it && it.T ? r2((x.amt / it.T) * 100) : "", r2(x.alt),
      x.n ? tlIso(x.t1) : "", x.n ? tlIso(x.t2) : "", ...CQ.map(([k]) => r2(x.cat[k] || 0)), cbTop(x.E || new Map(), x.amt)]); }
  s1.push(["", `รวมก้อนที่ออก ≥ ${fmt0(mn)} บาท ${A.rows.length} ครั้ง`, "", "", "", "", "", "", "", "", r2(A.tot), "", r2(A.L.reduce((t, x) => t + x.alt, 0))]);
  const sumG = (sp, keys) => r2([...sp.entries()].filter(([k]) => keys(k)).reduce((t, [, v]) => t + v, 0));
  const s2 = [["ลำดับก้อน", "วันเวลา", "บัญชีรับบริจาค", "ผู้รับ / ปลายทางแรก", "ธนาคาร", "เลขบัญชี", "กลุ่ม", "ประเภทปลายทางแรก", "ยอด (บาท)",
    ...[m, oth].flatMap((k) => [`${CB_M[k]} : เงินบริจาคในช่วงเปิดรับบริจาค`, `${CB_M[k]} : เงินบริจาคช่วงปกติ`, `${CB_M[k]} : เงินจากบัญชีที่มี statement`, `${CB_M[k]} : ยอดยกมา / ช่วงไม่มี statement / ขาด`, `${CB_M[k]} : เรื่องหลัก`, `${CB_M[k]} : ช่วงวันเงินบริจาคที่ใช้ (90%)`]), "ไปจบที่ (ไล่ต่อทุกทอด) ส่วนใหญ่"]];
  A.rows.forEach((R, n) => { const r = R.r, ci = cbSub(r)[0][0], c = DB.cps[ci] || [], an = tlAN(r[2]);
    const part = (sp, z) => { const top = [...sp.entries()].sort((p, q) => q[1] - p[1])[0], q = cbQ(z);
      return [sumG(sp, (k) => k[0] === "c"), sumG(sp, (k) => k === "out"), sumG(sp, (k) => k === "sin"), sumG(sp, (k) => k === "o" || k === "p" || k === "x"), top ? gName(top[0]) : "", q ? `${cbIso(q[0])} ถึง ${cbIso(q[1])}` : ""]; };
    s2.push([n + 1, tlIso(r[1], r[0]), `${an[0]} ${an[1]}`, cbTo(r), c[2] || "", c[0] || "", DB.groups[c[3]] ? DB.groups[c[3]][1] : "", (CPC.find((z) => z[0] === R.dom) || CPC[4])[1], r[3], ...part(R.sp, R.z), ...part(R.sa, R.za), cbTop(E[R.n], r[3])]); });
  const s3 = [["ลำดับก้อน", "วันเวลา", "ผู้รับ / ปลายทางแรก", "ยอดก้อน (บาท)", "วิธีไล่", "เรื่อง / แหล่งเงิน", "ยอด (บาท)", "ร้อยละของก้อน"]];
  const s4 = [["ลำดับก้อน", "วันเวลา", "ผู้รับ / ปลายทางแรก", "วิธีไล่", "วันที่เงินบริจาคเข้า", "เรื่อง", "ยอดที่ก้อนใช้ (บาท)"]];
  const s5 = [["ลำดับก้อน", "วันเวลาก้อน", "ผู้รับ / ปลายทางแรก", "วิธีไล่", "ผู้โอนเข้า (บัญชีที่มี statement)", "วันเวลาที่โอนเข้า", "ยอดที่ก้อนใช้ (บาท)"]];
  const s6 = [["ลำดับก้อน", "วันเวลา", "ผู้รับ / ปลายทางแรก", "ยอดก้อน (บาท)", "ไปจบที่ (กลุ่มของปลายสาย)", "ยอด (บาท)", "ร้อยละของก้อน"]];
  const s7 = [["เรื่อง / แหล่งเงิน", `ยอดก้อนใหญ่ที่ใช้เงินกลุ่มนี้ (${CB_M[m]}) (บาท)`, "ไปจบที่ (กลุ่มของปลายสาย)", "ยอด (บาท ; ตามสัดส่วนที่แต่ละก้อนใช้เงินกลุ่มนี้)", "ร้อยละ"]];
  A.rows.forEach((R, n) => { const r = R.r, t = tlIso(r[1], r[0]), to = cbTo(r);
    for (const [k, sp, z] of [[m, R.sp, R.z], [oth, R.sa, R.za]]) {
      for (const [gg, v] of [...sp.entries()].sort((p, q) => q[1] - p[1])) s3.push([n + 1, t, to, r[3], CB_M[k], gName(gg), r2(v), r2((v / (r[3] || 1)) * 100)]);
      for (let q = 0; q < z.d.length; q += 2) { const gg = A.gk(z.d[q]); s4.push([n + 1, t, to, CB_M[k], cbIso(z.d[q]), gg[0] === "c" ? gName(gg) : CB_K.out[0], z.d[q + 1]]); }
      for (const s of z.s || []) s5.push([n + 1, t, to, CB_M[k], tlCp(s[0]), tlIso(s[2]), s[1]]); }
    for (const [v, l] of tlEnds({ m: E[R.n] })) s6.push([n + 1, t, to, r[3], l, r2(v), r2((v / (r[3] || 1)) * 100)]); });
  for (const x of A.L) for (const [v, l] of tlEnds({ m: x.E || new Map() })) s7.push([gName(x.g), r2(x.amt), l, r2(v), r2((v / (x.amt || 1)) * 100)]);
  const s8 = [["ลำดับเรื่อง", "เรื่อง", "วันที่โพสต์", "หมวด (จัดจากข้อความโพสต์)", "ข้อความสั้น", "ลิงก์"]];
  IT.forEach((x, j) => (x.posts || []).forEach((p) => s8.push([j + 1, x.t, p[0], p[1], p[2], p[3]])));
  const C = DB.camp, s9 = [["หัวข้อ", "รายละเอียด"], ["เกณฑ์ก้อน", `ทุกรายการโอนออก / ถอนเงินสดจากบัญชีรับบริจาคไปบัญชีอื่น ตั้งแต่ ${fmt0(mn)} บาท (${A.rows.length} ครั้ง รวม ${fmt(A.tot)} บาท)`], ["วิธีไล่ย้อน", C.bk.rules || ""],
    ["วิธีหลักในไฟล์นี้", `${CB_M[m]} (คอลัมน์ / แถวของ ${CB_M[oth]} = ผลเทียบ)`], ["ไปจบที่", `ไล่ก้อนต่อทุกทอดจนสุดสาย (ไล่ก้อนเงิน · เฉพาะส่วนของก้อน ทุกก้อนใช้คิวเดียวกัน ไม่เกิน ${TL_MAX} ทอด) แยกตามกลุ่มของปลายสาย ; คงอยู่ในบัญชี = ยังไม่พบรายการโอนออกจนสิ้นข้อมูล${A.cut ? ` ; ตัดที่ ${fmt0(CP_CAP)} รายการ บางเส้นยังไม่ครบทอด` : ""}`],
    ["การแบ่งช่วงเปิดรับบริจาค", C.rules || ""], ["ดัชนีโพสต์เฟซบุ๊ก", C.fb ? `${C.fb[0]} ถึง ${C.fb[1]} (นอกช่วงนี้ไม่มีโพสต์ให้จับคู่)` : "ไม่มี"],
    ["ยอดยกมาก่อนมี statement", Object.entries(C.bk.open || {}).map(([ai, v]) => `${tlAN(+ai)[1]} ${fmt(v)} บาท`).join(" ; ") || "ไม่มี"],
    ["ข้อจำกัด", "ชื่อเรื่องของช่วงที่ระบบเสนอมาจากหมวดของโพสต์ที่พบในช่วง หรือชื่อเหตุการณ์ที่ผู้วิเคราะห์ตั้ง (รอยืนยัน) — ต้องตรวจทานกับโพสต์ / ข่าว · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ต้องตรวจทานกับ statement ก่อนอ้างอิง"], ["ข้อมูล statement ณ", dTh(DB.made)]];
  download2(fName(["ย้อนจากก้อนใหญ่ - ใช้เงินบริจาคช่วงไหน - ไปจบที่ใด", `ก้อนตั้งแต่ ${M(mn)}`, CB_M[m]], "xlsx"), xlsxBook([
    { name: "ตารางรวมตามเรื่อง", rows: s1, widths: [8, 40, 11, 11, 24, 14, 30, 10, 16, 12, 18, 10, 16, 17, 17, ...CQ.map(() => 15), 40] },
    { name: "ก้อนทุกก้อน", rows: s2, widths: [8, 17, 40, 40, 8, 13, 26, 24, 15, 16, 14, 14, 14, 34, 24, 16, 14, 14, 14, 34, 24, 40] },
    { name: "ก้อน × เรื่อง", rows: s3, widths: [8, 17, 40, 15, 18, 40, 15, 9] }, { name: "เงินบริจาครายวันที่ใช้", rows: s4, widths: [8, 17, 40, 18, 12, 40, 15] },
    { name: "เงินจากบัญชีที่มี statement", rows: s5, widths: [8, 17, 40, 18, 44, 17, 15] },
    { name: "ปลายทางสุดท้ายรายก้อน", rows: s6, widths: [8, 17, 40, 15, 40, 15, 9] }, { name: "ปลายทางสุดท้ายรายเรื่อง", rows: s7, widths: [40, 18, 40, 18, 9] },
    { name: "โพสต์ที่พบ", rows: s8, widths: [8, 30, 12, 28, 60, 50] }, { name: "วิธีไล่", rows: s9, widths: [24, 130] }]));
}
function cbFw(k) {                                                      // เปิด Timeline ไล่ก้อนเงินของก้อนเดียว (ส่วนย่อยของคู่ถอน-ฝากเป็นต้นสายแยก)
  const r = DB.camp.bk.rows[k]; if (!r) return;
  const items = cbSub(r).filter(([, , ti]) => DB.tx[ti]).map(([, v, ti]) => ({ i: ti, amt: v }));
  if (items.length === 1) return tlOpenSeed(tlSeedTx(items[0].i));
  tlOpenSeed({ label: `ก้อน ${tlTh(tlIso(r[1], r[0]))} · ${tlAN(r[2])[1]} · ${fmt(r[3])} บาท (ถอนเงินสด ${items.length} ส่วน)`, items, col: accCol(r[2]) });
}
function cbClick(e) {                                                   // ตัวจับคลิกของโหมดย้อน (เรียกต้น campClick)
  const d = e.target.closest("[data-cbd]"); if (d) { CMP.dir = d.dataset.cbd; try { localStorage.setItem(CB_LS, CMP.dir); } catch (x) {} TLS.keep = true; tlRender(); return true; }
  if (CMP.dir !== "b" || !cbOk()) return false;
  const tl = e.target.closest("[data-tl]"); if (tl) { const a = tl.dataset.tl;
    if (a === "xls") { cbXls(); return true; } if (a === "rep") { toast("รายงาน Word ใช้กับโหมดไล่ไปข้างหน้า — โหมดย้อนจากก้อนใหญ่ส่งออกเป็น Excel"); return true; }
    if (a === "exall" || a === "excl") { toast("ใช้กับผังก้อนเงินในโหมดไล่ไปข้างหน้า"); return true; } return false; }
  if (e.target.closest("[data-cbx]")) { cbXls(); return true; }
  const mi = e.target.closest("[data-cbmin]"); if (mi) { CMP.bmin = +mi.dataset.cbmin; CMP.blim = CB_LIM; CMP.bo = null; TLS.keep = true; tlRender(); return true; }
  const mm = e.target.closest("[data-cbm]"); if (mm) { CMP.bm = mm.dataset.cbm; CMP.blim = CB_LIM; TLS.keep = true; tlRender(); return true; }
  if (e.target.closest("#cbMinC") || e.target.closest(".cbc")) return true;
  const tx = e.target.closest("[data-cbtx]"); if (tx) { txModal(+tx.dataset.cbtx); return true; }
  const fw = e.target.closest("[data-cbfw]"); if (fw) { cbFw(+fw.dataset.cbfw); return true; }
  if (e.target.closest("[data-cbmore]")) { CMP.blim += CB_LIM; TLS.keep = true; tlRender(); return true; }
  if (e.target.closest("a[href]")) return true;
  const g = e.target.closest("[data-cbg]"); if (g) { CMP.bg = g.dataset.cbg; CMP.bo = null; CMP.blim = CB_LIM; TLS.keep = true; tlRender(); const w = document.querySelector("#tlBox .cbw"); if (w && (g.closest(".cbtb") || g.closest(".cbst"))) w.scrollIntoView({ behavior: "smooth", block: "start" }); return true; }
  const o = e.target.closest("[data-cbo]"); if (o) { const k = +o.dataset.cbo, A = cbAgg(), R = A.rows.find((x) => x.k === k); if (!R) return true;
    if (!A.G.get(CMP.bg) || !A.G.get(CMP.bg).rows.some(([x]) => x.k === k)) CMP.bg = [...R.sp.entries()].sort((p, q) => q[1] - p[1])[0][0];
    CMP.bo = k; const list = A.G.get(CMP.bg).rows, pos = list.findIndex(([x]) => x.k === k); if (pos >= CMP.blim) CMP.blim = pos + 1; TLS.keep = true; tlRender();
    const c = document.querySelector(`#tlBox .cbcd[data-cbk="${k}"]`); if (c) c.scrollIntoView({ behavior: "smooth", block: "center" }); return true; }
  return false;
}
document.addEventListener("change", (e) => {                            // เกณฑ์ก้อนกำหนดเอง (ล้านบาท)
  if (!e.target || e.target.id !== "cbMinC") return; const fl = (typeof DB !== "undefined" && DB && DB.camp && DB.camp.bk && DB.camp.bk.floor) || 1e5, v = Math.round(parseFloat(e.target.value) * 1e6);
  if (!(v > 0)) CMP.bmin = null; else if (v < fl) { toast(`ต่ำสุด ${fl / 1e6} ล้านบาท`); CMP.bmin = fl; } else CMP.bmin = v;
  CMP.blim = CB_LIM; CMP.bo = null; TLS.keep = true; tlRender();
});
(function () {                                                          // สไตล์ของส่วนนี้ (ไม่แตะ shell.css)
  const st = document.createElement("style");
  st.textContent = `.cph{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;margin:8px 0 2px}.cph b{display:inline-flex;align-items:center;gap:6px}.cph .muted{font-size:.84rem}.cpbt{margin-left:auto;display:inline-flex;gap:4px;align-items:center}
.cpst{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:#fff;margin:6px 0 4px;-webkit-overflow-scrolling:touch}.cpst svg{display:block;width:100%;min-width:880px;height:auto}.cpst [data-cmp]{cursor:pointer}
.cplg{display:flex;flex-wrap:wrap;gap:3px 12px;font-size:12px;margin:4px 0 6px}.cplg i,.cpdot{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.cptw{max-height:420px}.cptb td.n,.cptb th.n{text-align:right;white-space:nowrap}.cptb th{font-size:12px}.cptb td{vertical-align:top;font-size:13px}.cptb tr[data-cmp]{cursor:pointer}.cptb tr.on td{background:color-mix(in srgb,#F9A825 16%,transparent)}.cptb tr.x td{opacity:.55}.cptb .tleb{min-width:140px;margin:4px 0}
.cpnb{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;border-radius:10px;color:#fff;font-size:11.5px;font-weight:700;padding:0 5px;line-height:1}
.cpsrc{display:inline-block;border:1px solid;border-radius:8px;padding:0 6px;font-size:11.5px;white-space:nowrap}
.cpps{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:12.5px;margin:4px 0 6px}.cpps b{width:100%;font-size:12.5px}
.cbsw{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:6px 0 4px}.cbsg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}
.cbsg>button,.cbsg>label{border:0;border-right:1px solid var(--line);background:transparent;padding:5px 10px;font:inherit;font-size:12.5px;color:var(--ink,#263238);cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;margin:0}
.cbsg>:last-child{border-right:0}.cbsg>button.on,.cbsg>label.on{background:#FFD403;color:#00264D;font-weight:700}.cbsg svg.ic{display:inline-block}
.cbc input{width:84px;border:1px solid var(--line);border-radius:6px;padding:1px 4px;font:inherit;font-size:12.5px;display:inline-block;margin:0}
.cbbt{margin-left:auto;display:inline-flex;gap:4px;align-items:center}.cbst svg{min-width:960px}.cbst [data-cbo],.cbst [data-cbg]{cursor:pointer}
.cbend{margin:4px 0 8px}.cbtb td{font-size:12.5px}.cbtb tr[data-cbg]{cursor:pointer}.cbtb tr.on td{background:color-mix(in srgb,#F9A825 16%,transparent)}.cbtb tr.tot td{border-top:2px solid var(--line);background:color-mix(in srgb,#00264D 4%,transparent)}
.cbtb .tleb{min-width:130px;margin:2px 0 3px}.cbtb td small{display:block}.cbtb td small.cbin{display:inline}.cbtb td:nth-child(2){min-width:200px;max-width:270px}.cbtb td.cbdt{white-space:nowrap;font-size:12px}.cbtb td:last-child{width:220px;max-width:220px;white-space:normal}.cbtb td:last-child small{overflow-wrap:anywhere}.cbtb th{line-height:1.25}
.cbw{margin-top:10px}.cbch2{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:4px 0}.cbch2 .muted{font-size:12.5px}
.cbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:10px;margin:8px 0}
.cbcd{border:1px solid var(--line);border-left:5px solid var(--c);border-radius:12px;padding:8px 10px;background:#fff;font-size:12.5px;min-width:0}.cbcd.on{box-shadow:0 0 0 2px var(--c)}
.cbcd .r1{display:flex;gap:6px;justify-content:space-between;align-items:flex-start}.cbcd .r1>span:first-child{min-width:0;overflow-wrap:anywhere}.cbcd .amt{font-size:17px;font-weight:700;color:var(--c);margin:2px 0 4px}
.cbcs{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 4px}.cbch{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--c);border-radius:9px;padding:1px 7px;font-size:11.5px;cursor:pointer;background:color-mix(in srgb,var(--c) 8%,#fff)}
.cbch.on{background:color-mix(in srgb,var(--c) 26%,#fff);font-weight:700}.cbch i{font-style:normal;background:var(--c);color:#fff;border-radius:8px;padding:0 5px;font-size:10.5px;font-weight:700}
.cbm{margin:5px 0 1px;line-height:1.45}.cbm.alt{color:#78909C}.cbtg{display:inline-block;border-radius:7px;padding:0 6px;font-size:11px;background:#00264D;color:#fff;margin-right:4px}.cbm.alt .cbtg{background:#90A4AE}
.cbh{display:block;width:100%;height:auto;max-height:96px}.cbpo{display:flex;flex-direction:column;gap:1px;font-size:12px;margin-top:5px;border-top:1px dashed var(--line);padding-top:4px}
@media (max-width:640px){.cbgrid{grid-template-columns:1fr}.cbbt{margin-left:0}}`;
  document.head.appendChild(st);
})();
