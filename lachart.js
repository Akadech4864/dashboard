/* ชาร์ตผลวิเคราะห์ความเชื่อมโยง (ผู้ใช้เลือกภาพ 3 "แบบ A+B" 8 ธ.ค. 69)
   เปิดจากแผงผล (ปุ่ม ชาร์ตผลวิเคราะห์ data-la="lac") เป็นแท็บชาร์ตใหม่ : ใช้ได้กับ เชื่อมโยงโดยตรง / คู่โอนร่วม / เส้นทาง / เครือข่ายเชื่อมต่อ
   A = แซนด์วิช : บัญชีที่เลือก (เงินออก) ซ้าย → บัญชีในผล จัดกล่องตามบทบาท กลาง → บัญชีที่เลือก (เงินเข้า) ขวา ; โอนตรงระหว่างบัญชีที่เลือก = เส้นโค้งด้านบน ; เส้นระหว่างบัญชีในผลด้วยกัน (เส้นทาง / เครือข่าย) = เส้นประด้านขวากล่องกลาง
   B = ตารางภาพ (เมทริกซ์) ครบทุกบัญชีในผล : แถว = บัญชีในผล (จัดตามบทบาท) / คอลัมน์ = บัญชีที่เลือก รับจาก · โอนให้ (แท่งยาวตามยอด)
   ข้อมูล = ผลของคำสั่งในแผง (LA.res + กราฟ LA.G ของ netview.js) — ช่วงวันที่ / ยอดขั้นต่ำของหน้าเปลี่ยน = คำนวณใหม่ด้วยกล่องที่เลือกชุดเดิม
   ยอดเส้น = ยอดรวมของคู่บัญชีในช่วงที่กรอง (ฝั่งที่มากกว่าเมื่อเห็นจาก statement 2 ฝั่ง) ; ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่บทบาทของบุคคล ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
const LAC_KINDS = ["dir", "com", "path", "netw"], LAC_WARN = 300, LAC_TOPS = [10, 20, 30], LAC_FAV = [100000, 500000, 1000000, 5000000];
const LAC_ORD = ["r", "m", "a", "b", "p"];
const lacRoleL = (r, kind) => ({ r: "รับ-ส่ง (เรียงเวลา)", m: "รับ-ส่ง (เวลาไม่เรียง)", a: kind === "com" ? "ผู้รับร่วม" : "รับเงินจากบัญชีที่เลือก", b: kind === "com" ? "ผู้โอนร่วม" : "โอนเงินให้บัญชีที่เลือก", p: "ทางผ่าน (เชื่อมผ่านบัญชีอื่นในผล)" })[r];
const lacRoleC = (r) => (r === "p" ? "#6D4C41" : typeof NV_PAT !== "undefined" && NV_PAT[r] ? NV_PAT[r][1] : "#607D8B");
const lacRoleT = { r: "รับเงินจากบัญชีที่เลือก แล้วโอนให้บัญชีที่เลือก (รายการโอนออกเกิดหลังรายการรับ)", m: "รับจากบัญชีที่เลือกและโอนให้บัญชีที่เลือก แต่รายการโอนออกเกิดก่อนรายการรับ", a: "มีแต่เงินเข้าจากบัญชีที่เลือก", b: "มีแต่เงินออกให้บัญชีที่เลือก", p: "ไม่ได้ทำรายการกับบัญชีที่เลือกโดยตรง — เชื่อมผ่านบัญชีอื่นในผล (เส้นทาง / เครือข่าย)" };
const LAC_FONT = 'font-family:Sarabun,&quot;Leelawadee UI&quot;,Tahoma,sans-serif';
function lacOpen() {                                                    // ปุ่มในแผงผล -> แท็บชาร์ตใหม่
  const R = LA.res, G = LA.G;
  if (!R || !G || !LAC_KINDS.includes(R.kind)) return toast("ชาร์ตผลวิเคราะห์ใช้กับผล เชื่อมโยงโดยตรง / คู่โอนร่วม / เส้นทาง / เครือข่ายเชื่อมต่อ");
  if (!R.hitE || !R.hitE.size) return toast("ผลนี้ไม่มีเส้นเงินให้วาด");
  const E = R.X.E, L = { kind: R.kind, opt: Object.assign({}, LA.opt), sel: new Map(E.map((en) => [en.k, { lab: en.lab, sub: en.sub, col: en.col }])), R, G, f: F.from, t: F.to, m: F.min || 0, role: "", top: 0, fav: 0, ok: 0 };
  const xs = [...R.hitN];
  ctOpen("ชาร์ต: " + laTitle(R), E.slice(0, 3).map((en) => en.col), () => { F.accs = new Set(xs.map((x) => G.AI[x]).filter((ai) => ai >= 0)); F.gx = new Set(); F.cpa = new Set(xs.flatMap((x) => G.MEM[x])); F.cpg = new Set(); F.q = ""; F.dn = false; F.noAuto = false; F.chain = []; F.pvx = true; F.fls = "lac"; F.lac = L; });
}
function lacRs() { if (F.lac) Object.assign(F.lac, { role: "", top: 0, fav: 0, ok: 0 }); }   // ปุ่ม กลับมุมมองเริ่มต้น (app.js เรียก)
function lacCalc(L) {                                                   // ช่วงวันที่ / ยอดขั้นต่ำเปลี่ยน -> คำนวณผลใหม่ด้วยกล่องชุดเดิม
  const G = nvGraph({ from: F.from, to: F.to, min: F.min || 0, mg: false }), keep = LA.sel; let X;
  LA.sel = new Map(L.sel); try { X = laEnts(G); } finally { LA.sel = keep; }
  const o = L.opt, R = L.kind === "dir" ? laDirect(G, X) : L.kind === "com" ? laCommon(G, X, o) : L.kind === "path" ? laPaths(G, X, o) : laNetw(G, X, o);
  R.X = X; R.kind = L.kind; Object.assign(L, { R, G, f: F.from, t: F.to, m: F.min || 0, _d: null, ok: 0 });
}
function lacData(L) {                                                   // ผล -> บัญชีที่เลือก / บัญชีในผล (บทบาท) / เส้น
  if (L._d) return L._d;
  const G = L.G, R = L.R, E = R.X.E, ent = R.X.ent, nodes = new Map(), AM = new Map(), IN = new Map();
  const nd = (x) => { let n = nodes.get(x); if (!n) nodes.set(x, (n = { x, I: nvInf(G, x), fo: new Map(), ti: new Map(), io: [] })); return n; };
  const push = (m, k, e) => { const a = m.get(k); if (a) a.push(e); else m.set(k, [e]); };
  for (const e of R.hitE) { const u = G.eU[e], v = G.eV[e], iu = ent[u], iv = ent[v];
    if (iu >= 0 && iv >= 0) { if (iu !== iv) push(AM, iu + ">" + iv, e); }
    else if (iu >= 0) push(nd(v).fo, iu, e);                             // บัญชีที่เลือก -> บัญชีในผล
    else if (iv >= 0) push(nd(u).ti, iv, e);                             // บัญชีในผล -> บัญชีที่เลือก
    else { nd(u).io.push(e); nd(v).io.push(e); push(IN, u + ">" + v, e); } }
  const pat = L.kind === "com" ? new Map(R.rows.map((r) => [r.x, r.pat])) : null, sm = (m) => { const o = new Map(); for (const [k, es] of m) o.set(k, Object.assign(laES(G, es), { es })); return o; };
  const N = [];
  for (const n of nodes.values()) { n.F = sm(n.fo); n.T = sm(n.ti); n.vr = [...n.F.values()].reduce((t, z) => t + z.v, 0); n.vs = [...n.T.values()].reduce((t, z) => t + z.v, 0);
    n.vi = laES(G, n.io).v; n.v = n.vr + n.vs; n.ss = new Set([...n.F.keys(), ...n.T.keys()]).size;
    if (pat && pat.has(n.x)) n.role = pat.get(n.x);
    else if (n.F.size && n.T.size) { let rl = false; for (const [i, a] of n.F) for (const [j, b] of n.T) if ((i !== j || E.length === 1) && b.t1 >= a.t0) rl = true; n.role = rl ? "r" : "m"; }
    else n.role = n.F.size ? "a" : n.T.size ? "b" : "p";
    n.su = typeof susOf === "function" ? susOf(n.I.sub, n.I.lab) : null; N.push(n); }
  N.sort((p, q) => LAC_ORD.indexOf(p.role) - LAC_ORD.indexOf(q.role) || q.v + q.vi - (p.v + p.vi));
  const among = [...AM].map(([k, es]) => { const [a, b] = k.split(">").map(Number); return Object.assign({ a, b, es }, laES(G, es)); }).sort((p, q) => q.v - p.v);
  const inner = [...IN].map(([k, es]) => { const [s0, d0] = k.split(">").map(Number); return Object.assign({ s0, d0, es }, laES(G, es)); });   // s0 / d0 = โหนด (v = ยอด จาก laES)
  return (L._d = { E, N, among, inner, cnt: LAC_ORD.reduce((o, r) => ((o[r] = N.filter((n) => n.role === r).length), o), {}) });
}
function lacVis(L, D) {                                                 // ตัวเลือกที่ผู้ใช้กด -> บัญชี / เส้นที่วาด (ตารางเมทริกซ์ยังครบทุกบัญชี)
  const fav = L.fav || 0, out = [];
  for (const r of LAC_ORD) { if (L.role && L.role !== r) continue;
    let A = D.N.filter((n) => n.role === r).map((n) => { const f = [...n.F].filter(([, z]) => z.v >= fav), t = [...n.T].filter(([, z]) => z.v >= fav); return { n, f, t, v: f.reduce((s, x) => s + x[1].v, 0) + t.reduce((s, x) => s + x[1].v, 0) }; })
      .filter((o) => o.f.length || o.t.length || (r === "p" && !fav));
    const all = A.length, allV = A.reduce((s, o) => s + o.v + o.n.vi, 0); if (!all) continue;
    if (L.top) A = A.slice(0, L.top);
    out.push({ r, A, all, allV, hid: all - A.length, hidV: allV - A.reduce((s, o) => s + o.v + o.n.vi, 0) }); }
  return out;
}
function lacPill(x, y, s, anchor) {                                     // ป้ายแดงสั้น "ผู้ต้องหาที่ n" (รายละเอียดเมื่อชี้)
  const t = typeof susLab === "function" ? susLab(s, true) : "ผู้ต้องหาที่ " + s.no, w = Math.ceil((typeof susW === "function" ? susW(t, 10.5, 1) : t.length * 6) + 12), x0 = anchor === "end" ? x - w : x;
  return { w, s: `<g><title>${esc(typeof susTip === "function" ? susTip(s) : t)}</title><rect x="${x0}" y="${y - 9}" width="${w}" height="15" rx="7.5" fill="#FDECEA" stroke="#E57373"/><text x="${x0 + 6}" y="${y + 2.5}" font-size="10.5" font-weight="700" fill="#B71C1C">${esc(t)}</text></g>` };
}
const lacSub = (sub) => { const m = String(sub || "").match(/^(\S+)\s+(.*)$/); if (!m) return ""; const d = m[2].replace(/-\d+$/, "").replace(/\D/g, ""); return d.length >= 4 ? `${m[1]} …${d.slice(-4)}` : m[2].length <= 8 ? m[1] + " " + m[2] : m[1]; };   // ธนาคาร + เลขท้าย 4 หลัก (ชื่อซ้ำกันแยกได้)
const lacCut = (t, w, px, b) => (typeof susCut === "function" ? susCut(t, w, px, b) : laCut(t, Math.max(4, Math.floor(w / (px * 0.6)))));
function lacSvg(L, D, V, Wd) {                                          // แบบ A : แซนด์วิช
  const E = D.E, L_ = { lines: [], amH: [] }, BW = 12, xL = 168, xR = Wd - 168 - BW, mw = Math.max(320, Math.min(400, Math.round(Wd * 0.3))), mx = Math.round((Wd - mw) / 2), RH = 28;
  const am = D.among.filter((a) => a.v >= (L.fav || 0)), AMR = 24, amB = am.length ? 36 + Math.min(am.length, 12) * AMR + (am.length > 12 ? 14 : 0) : 0, hy = amB + 18, top0 = hy + 16;   // แถบโอนตรงระหว่างบัญชีที่เลือก อยู่บนสุด แล้วจึงหัวคอลัมน์
  // กล่องกลาง
  let y = top0 + 8; const rows = [], boxes = [];
  for (const g of V) { const h0 = y; y += 30; for (const o of g.A) { rows.push({ o, y: y + RH / 2 }); o.y = y + RH / 2; y += RH; } if (g.hid) y += 22; y += 8; boxes.push({ g, y0: h0, y1: y }); y += 14; }
  const midH = y;
  // บัญชีที่เลือก : พอร์ตซ้าย (เงินออก) / ขวา (เงินเข้า)
  const PS = 13, sideOf = (right) => E.map((en, i) => { const P = []; for (const r of rows) { const z = right ? r.o.t.find(([j]) => j === i) : r.o.f.find(([j]) => j === i); if (z) P.push({ r, z: z[1] }); } P.sort((p, q) => p.r.y - q.r.y); return { en, i, P, h: Math.max(64, P.length * PS + 18) }; });
  const LS = sideOf(false), RS = sideOf(true);
  const place = (S) => { const slot = Math.max(1, midH - top0) / Math.max(1, S.length);   // แถบอยู่ระดับเฉลี่ยของแถวที่เชื่อม (เส้นไม่ลาดชัน) แล้วเลื่อนลงไม่ให้ทับกัน
    S.forEach((s, k) => { s.c = s.P.length ? s.P.reduce((t, p) => t + p.r.y, 0) / s.P.length : top0 + slot * (k + 0.5); });
    const O = [...S].sort((p, q) => p.c - q.c || p.i - q.i), GAP = 46, lim = Math.max(midH, top0 + O.reduce((t, s) => t + s.h, 0) + (O.length - 1) * GAP);
    let yy = top0; for (const s of O) { s.y = Math.max(yy, s.c - s.h / 2); yy = s.y + s.h + GAP; }
    let lo = lim; for (const s of [...O].reverse()) { if (s.y + s.h > lo) s.y = lo - s.h; lo = s.y - GAP; }   // ล้นล่าง = ดันขึ้น
    yy = top0; for (const s of O) { s.y = Math.max(yy, s.y); yy = s.y + s.h + GAP; } return yy - GAP; };
  const hL = place(LS), hR = place(RS), H = Math.ceil(Math.max(midH, hL, hR) + 26);
  const vmax = Math.max(1, ...rows.flatMap((r) => [...r.o.f.map((x) => x[1].v), ...r.o.t.map((x) => x[1].v)]), ...am.map((a) => a.v)), sw = (v) => (1.2 + 6.5 * Math.sqrt(v / vmax)).toFixed(2);
  let s = `<svg width="${Wd}" height="${H}" viewBox="0 0 ${Wd} ${H}" xmlns="http://www.w3.org/2000/svg" style="${LAC_FONT}"><rect width="${Wd}" height="${H}" fill="#fff"/>`;
  s += `<text x="${xL + BW / 2}" y="${hy}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#475569">บัญชีที่เลือก (เงินออก)</text><text x="${mx + mw / 2}" y="${hy}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#475569">บัญชีในผล (จัดตามบทบาท)</text><text x="${xR + BW / 2}" y="${hy}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#475569">บัญชีที่เลือก (เงินเข้า)</text>`;
  let ln = "", lb = "";
  const tip = (a, b, z) => `${a} → ${b} : ${fmt(z.v)} บาท (${fmt0(z.n)} ครั้ง) · ${laD(z.t0)} – ${laD(z.t1)} · กด = รายการ`;
  // โอนตรงระหว่างบัญชีที่เลือก : แถบลูกศรบนสุด (ซ้าย = ผู้โอน · ขวา = ผู้รับ) ไม่พาดผ่านกล่องกลาง
  if (am.length) { s += `<rect x="${xL - 150}" y="4" width="${xR + BW + 150 - (xL - 150)}" height="${amB - 6}" rx="8" fill="#EFF6FF" stroke="#BFDBFE"/><text x="${Wd / 2}" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#1D4ED8">โอนตรงระหว่างบัญชีที่เลือก</text>`;
    am.slice(0, 12).forEach((a, k) => { const ya = 40 + k * AMR + 4, x0 = xL + BW / 2, x1 = xR + BW / 2, c = E[a.a].col, id = L_.amH.push(a) - 1, w = Math.min(+sw(a.v), 6);
      ln += `<g style="cursor:pointer" data-lac="a:${id}" data-tip="${esc(tip(E[a.a].lab, E[a.b].lab, a))}"><path d="M${x0},${ya} H${x1 - 8}" stroke="${c}" stroke-width="${w}" stroke-opacity=".75" fill="none"/><path d="M${x1},${ya} l-9,-5 v10 z" fill="${c}"/><circle cx="${x0}" cy="${ya}" r="4" fill="${c}"/>`
        + `<text x="${x0 - 8}" y="${ya + 4}" text-anchor="end" font-size="11" font-weight="700" fill="${c}">${esc(lacCut(E[a.a].lab, 140, 11, 1))}</text><text x="${x1 + 8}" y="${ya + 4}" font-size="11" font-weight="700" fill="${E[a.b].col}">${esc(lacCut(E[a.b].lab, 140, 11, 1))}</text>`
        + `<text x="${Wd / 2}" y="${ya - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="${c}" stroke="#EFF6FF" stroke-width="4" paint-order="stroke">${esc(M(a.v))} · ${fmt0(a.n)} ครั้ง</text></g>`; });
    if (am.length > 12) s += `<text x="${Wd / 2}" y="${40 + 12 * AMR + 8}" text-anchor="middle" font-size="10.5" fill="#64748B">+ อีก ${fmt0(am.length - 12)} คู่ (ดูในชิปเหนือชาร์ต / แผงผล)</text>`; }
  // กล่องบทบาท
  for (const b of boxes) { const c = lacRoleC(b.g.r);
    s += `<g><title>${esc(lacRoleT[b.g.r])}</title><rect x="${mx}" y="${b.y0}" width="${mw}" height="${b.y1 - b.y0}" rx="10" fill="${c}" fill-opacity=".07" stroke="${c}" stroke-opacity=".45"/><text x="${mx + 12}" y="${b.y0 + 20}" font-size="12.5" font-weight="700" fill="${c}">${esc(lacRoleL(b.g.r, L.kind))} · ${fmt0(b.g.all)} บัญชี</text><text x="${mx + mw - 12}" y="${b.y0 + 20}" text-anchor="end" font-size="11" fill="#64748B">${M(b.g.allV)}</text></g>`;
    if (b.g.hid) s += `<text x="${mx + 14}" y="${b.y1 - 13}" font-size="11" fill="#64748B">… อีก ${fmt0(b.g.hid)} บัญชี · ${M(b.g.hidV)} — ครบทุกบัญชีในตารางด้านล่าง</text>`; }
  // เส้นเข้า-ออกของบัญชีในผล
  const line = (x0, y0, x1, y1, c, v, t, k) => `<path d="M${x0},${y0} C${(x0 + x1) / 2},${y0} ${(x0 + x1) / 2},${y1} ${x1 - 7},${y1}" fill="none" stroke="${c}" stroke-width="${sw(v)}" stroke-opacity=".55" style="cursor:pointer" data-lac="e:${k}" data-tip="${esc(t)}"/><path d="M${x1},${y1} l-8,-4.5 v9 z" fill="${c}" fill-opacity=".85"/>`;
  for (const S of LS) S.P.forEach((p, q) => { const py = S.y + 12 + q * PS, k = L_.lines.push({ es: p.z.es, t: `${S.en.lab} → ${p.r.o.n.I.lab}` }) - 1;
    ln += line(xL + BW, py, mx, p.r.y, S.en.col, p.z.v, tip(S.en.lab, p.r.o.n.I.lab, p.z), k);
    if (S.P.length <= 40) lb += `<text x="${xL + BW + 4}" y="${py - 2}" font-size="10" fill="${S.en.col}" stroke="#fff" stroke-width="3" paint-order="stroke">${M(p.z.v)}</text>`; });
  for (const S of RS) S.P.forEach((p, q) => { const py = S.y + 12 + q * PS, n = p.r.o.n, k = L_.lines.push({ es: p.z.es, t: `${n.I.lab} → ${S.en.lab}` }) - 1;
    ln += line(mx + mw, p.r.y, xR, py, n.I.col, p.z.v, tip(n.I.lab, S.en.lab, p.z), k); });
  for (const r of rows) { const T = r.o.t; if (!T.length) continue;
    const lab = T.length <= 2 ? T.map(([j, z]) => `→ ${laCut(E[j].lab, 14)} ${M(z.v)}`) : [`→ ${fmt0(T.length)} บัญชี ${M(T.reduce((t, x) => t + x[1].v, 0))}`];
    lab.forEach((t, q) => (lb += `<text x="${mx + mw + 6}" y="${r.y - 3 + q * 11 - (lab.length - 1) * 5}" font-size="10" fill="#334155" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(t)}</text>`)); }
  // เส้นระหว่างบัญชีในผลด้วยกัน (เส้นทาง / เครือข่าย) : เส้นประด้านขวากล่องกลาง
  const ry = new Map(rows.map((r) => [r.o.n.x, r.y]));
  for (const a of D.inner) { const y0 = ry.get(a.s0), y1 = ry.get(a.d0); if (y0 == null || y1 == null || a.v < (L.fav || 0)) continue;
    const bx = mx + mw, bul = Math.min(110, 26 + Math.abs(y1 - y0) * 0.25), c = nvInf(L.G, a.s0).col, k = L_.lines.push({ es: a.es, t: `${nvInf(L.G, a.s0).lab} → ${nvInf(L.G, a.d0).lab}` }) - 1;
    ln += `<path d="M${bx},${y0} C${bx + bul},${y0} ${bx + bul},${y1} ${bx + 6},${y1}" fill="none" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 3" stroke-opacity=".75" style="cursor:pointer" data-lac="e:${k}" data-tip="${esc(tip(nvInf(L.G, a.s0).lab, nvInf(L.G, a.d0).lab, a) + " (ระหว่างบัญชีในผล)")}"/><path d="M${bx},${y1} l7,-4 v8 z" fill="${c}"/>`; }
  // แถวบัญชีในผล
  let nd = "";
  for (const r of rows) { const n = r.o.n, ry_ = r.y, amt = M(r.o.v + n.vi), aw = (typeof susW === "function" ? susW(amt, 11) : amt.length * 6) + 6;
    let pill = null; if (n.su) pill = lacPill(mx + mw - 12 - aw, ry_ + 1, n.su, "end");
    const sb = lacSub(n.I.sub), sbW = sb ? (typeof susW === "function" ? susW(sb, 10) : sb.length * 5.6) + 8 : 0, nmW = mw - 40 - aw - (pill ? pill.w + 6 : 0) - 10 - sbW;
    nd += `<g style="cursor:pointer" data-lac="n:${n.x}" data-tip="${esc(`${n.I.lab}${n.I.sub ? " · " + n.I.sub : ""} · ${lacRoleL(n.role, L.kind)} · รับจากที่เลือก ${fmt(n.vr)} · โอนให้ที่เลือก ${fmt(n.vs)}${n.vi ? ` · ระหว่างบัญชีในผล ${fmt(n.vi)}` : ""} บาท · กด = รายการ`)}"><rect x="${mx + 7}" y="${ry_ - 12}" width="${mw - 14}" height="24" rx="5" fill="#fff" fill-opacity=".85"/><rect x="${mx + 12}" y="${ry_ - 6}" width="12" height="12" rx="2.5" fill="${n.I.col}"/>`
      + `<text x="${mx + 30}" y="${ry_ + 4}" font-size="12" fill="#0F172A">${esc(lacCut(n.I.lab, nmW, 12))}${sb ? `<tspan font-size="10" fill="#64748B" dx="6">${esc(sb)}</tspan>` : ""}</text>${pill ? pill.s : ""}<text x="${mx + mw - 12}" y="${ry_ + 4}" text-anchor="end" font-size="11" fill="#475569">${esc(amt)}</text></g>`; }
  // แถบบัญชีที่เลือก
  const ent = (S, right) => { const x = right ? xR : xL, c = S.en.col, ax = right ? x + BW + 8 : x - 8, an = right ? "start" : "end", su = typeof susOf === "function" ? susOf(S.en.sub, S.en.lab) : null;
    let t = `<g style="cursor:pointer" data-lac="s:${S.i}" data-tip="${esc(`${S.en.lab}${S.en.sub ? " · " + S.en.sub : ""} · กด = รายการทั้งหมดของบัญชีนี้ในชาร์ต`)}"><rect x="${x}" y="${S.y}" width="${BW}" height="${S.h}" rx="3" fill="${c}"/>`;
    const cy = S.y + S.h / 2;
    t += `<text x="${ax}" y="${cy - 2}" text-anchor="${an}" font-size="12.5" font-weight="700" fill="${c}">${esc(lacCut(S.en.lab, 150, 12.5, 1))}</text>`;
    if (S.en.sub) t += `<text x="${ax}" y="${cy + 13}" text-anchor="${an}" font-size="10.5" fill="#64748B">${esc(lacCut(S.en.sub, 150, 10.5))}</text>`;
    if (su) t += lacPill(ax, cy + 28, su, right ? "start" : "end").s;
    return t + `</g>`; };
  for (const S of LS) nd += ent(S, false); for (const S of RS) nd += ent(S, true);
  s += ln + nd + lb + `</svg>`;
  return { svg: s, L_, mx };
}
function lacMatrix(host, L, D) {                                        // แบบ B : ตารางภาพ (เมทริกซ์) ครบทุกบัญชีในผล
  const E = D.E, G = L.G, mx = Math.max(1, ...D.N.flatMap((n) => [...[...n.F.values()].map((z) => z.v), ...[...n.T.values()].map((z) => z.v)]));
  const bar = (v, c) => (v > 0 ? `<span class="lcxbr"><i style="width:${Math.max(3, Math.round((v / mx) * 100))}%;background:${c}"></i><b title="${fmt(v)} บาท">${M(v)}</b></span>` : `<span class="muted">–</span>`);
  const cols = [["#", () => 0, "n"], ["บัญชีในผล", (r) => r.I.lab, "t", (r) => `<span class="gbar" style="--c:${r.I.col}">${esc(r.I.lab)}</span>${typeof susTag === "function" ? susTag(r.I.sub, r.I.lab, "s") : ""}`],
    ["ธนาคาร / เลขบัญชี", (r) => r.I.sub || "", "t", (r) => esc(r.I.sub || "") + (typeof stmReqBtn === "function" ? stmReqBtn(r.I.sub, r.I.lab) : "")], ["บทบาท", (r) => lacRoleL(r.role, L.kind), "t", (r) => `<span class="lapat" style="--c:${lacRoleC(r.role)}" title="${esc(lacRoleT[r.role])}">${esc(lacRoleL(r.role, L.kind))}</span>`]];
  E.forEach((en, i) => { cols.push([`รับจาก ${laCut(en.lab, 16)}`, (r) => (r.F.get(i) || {}).v || 0, "a", (r) => bar((r.F.get(i) || {}).v || 0, en.col)]); cols.push([`โอนให้ ${laCut(en.lab, 16)}`, (r) => (r.T.get(i) || {}).v || 0, "a", (r) => bar((r.T.get(i) || {}).v || 0, r.I.col)]); });
  if (D.inner.length) cols.push(["ระหว่างบัญชีในผล", (r) => r.vi, "a", (r) => (r.vi ? `<span title="${fmt(r.vi)} บาท">${M(r.vi)}</span>` : `<span class="muted">–</span>`)]);
  cols.push(["รวม", (r) => r.v + r.vi, "a", (r) => `<b>${M(r.v + r.vi)}</b>`], ["กลุ่ม", (r) => nvGl(r.I.g), "t"]);
  if (typeof XTS !== "undefined" && host._sig !== L._d) { delete XTS.lacMx; host._sig = L._d; }
  xtMount(host, { id: "lacMx", title: "แบบ B — ตารางภาพ (เมทริกซ์) ครบทุกบัญชีในผล", ph: "ค้นหาชื่อ / เลขบัญชี", rows: D.N, lims: D.N.length > 500 ? [200, 0] : [0, 200], sort0: [],   // ผลใหญ่ : เปิดมาแสดง 200 อันดับ (เลือก แสดงทุกรายการ ได้ ; Excel ครบทุกแถว)
    xl: () => ["ชาร์ตผลวิเคราะห์ (ตารางเมทริกซ์) - " + laTitle(L.R), fList(E.map((en) => en.lab), 3)], xlr: () => fRange(F.from, F.to),
    note: "แถว = บัญชีในผล จัดตามบทบาท · คอลัมน์ = บัญชีที่เลือก แยก รับจาก / โอนให้ (แท่งยาวตามยอด เทียบทั้งตาราง) · ยอด = ยอดรวมของคู่บัญชีในช่วงที่กรอง · กดแถว = รายการโอนของบัญชีนั้นกับบัญชีที่เลือก · ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่บทบาทของบุคคล",
    cols, facets: [["r", "ทุกบทบาท", (r) => lacRoleL(r.role, L.kind)], ["g", "ทุกกลุ่ม", (r) => nvGl(r.I.g)]], rowAttr: () => 'class="click" title="รายการโอนของบัญชีนี้กับบัญชีที่เลือก"',
    onRow: (r) => lacTx(L, "n:" + r.x), sum: (R_) => `รวม ${M(R_.reduce((t, r) => t + r.v + r.vi, 0))}` });
}
function drawFlowLac(box) {                                             // เรียกจาก drawFlow (app.js) เมื่อ F.fls === "lac"
  const L = F.lac; if (!L || typeof nvGraph !== "function") return;
  if (L.f !== F.from || L.t !== F.to || L.m !== (F.min || 0)) lacCalc(L);
  LA.G = L.G;                                                            // ตารางรายการ (laTx) ใช้กราฟชุดเดียวกับชาร์ต
  const D = lacData(L), V = lacVis(L, D), nRow = V.reduce((t, g) => t + g.A.length, 0), E = D.E;
  const chip = (k, v, lab, on, tip) => `<button type="button" class="chip sm${on ? " on" : ""}" data-lac="${k}:${v}"${tip ? ` title="${esc(tip)}"` : ""}>${lab}</button>`;
  const roles = chip("role", "", "ทุกบทบาท", !L.role) + LAC_ORD.filter((r) => D.cnt[r]).map((r) => chip("role", r, `<i class="lcxd" style="--c:${lacRoleC(r)}"></i>${esc(lacRoleL(r, L.kind))} ${fmt0(D.cnt[r])}`, L.role === r, lacRoleT[r])).join("");
  const tops = chip("top", 0, "ทุกเส้น", !L.top) + LAC_TOPS.map((n) => chip("top", n, `${n} อันดับแรก / บทบาท`, L.top === n)).join("");
  const favS = `<label class="lcxf">ยอดต่อเส้น <select data-lacv="fav"><option value="0">ทุกยอด</option>${LAC_FAV.map((v) => `<option value="${v}"${L.fav === v ? " selected" : ""}>≥ ${fmt0(v)}</option>`).join("")}</select></label>`;
  const head = `<div class="lcxh"><div class="lcxt"><b>${IC("laCom", 16)} ชาร์ตผลวิเคราะห์ — ${esc(laTitle(L.R))}</b><span class="muted">${fmt0(E.length)} บัญชีที่เลือก · ${fmt0(D.N.length)} บัญชีในผล · ${dTh(F.from)} – ${dTh(F.to)}${F.min ? ` · ยอดต่อรายการ ≥ ${fmt0(F.min)}` : ""}</span>${infoI("แบบ A แซนด์วิช : บัญชีที่เลือกอยู่ทั้ง 2 ฝั่ง (สีเดียวกัน) ซ้าย = เงินออกจากบัญชีที่เลือก · ขวา = เงินเข้าบัญชีที่เลือก · กลาง = บัญชีในผลจัดกล่องตามบทบาท (ตัวกลาง = มีเส้นเข้าจากซ้ายและเส้นออกไปขวา เห็นทันทีว่าเงินผ่านใคร · ผู้รับร่วม = มีแต่เส้นเข้า · ผู้โอนร่วม = มีแต่เส้นออก · ทางผ่าน = เชื่อมผ่านบัญชีอื่นในผล เส้นประ) · โอนตรงระหว่างบัญชีที่เลือก = เส้นโค้งด้านบน · สีเส้น = สีกล่องที่เงินออก · ความหนา = ยอดรวมในช่วงเวลาที่กรอง · กดบัญชี = รายการโอนของบัญชีนั้นกับบัญชีที่เลือก · กดเส้น = รายการของคู่นั้น · แบบ B ตารางด้านล่าง = ครบทุกบัญชีในผล · ช่วงเวลา / ยอดขั้นต่ำของหน้าเปลี่ยน = คำนวณใหม่ด้วยบัญชีที่เลือกชุดเดิม · ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่บทบาทของบุคคล")}</div>
    <div class="lcxr"><span class="lcxg">${roles}</span><span class="lcxg">${tops}${favS}</span></div></div>`;
  const amH = D.among.length ? `<div class="lcxa"><span class="muted">โอนตรงระหว่างบัญชีที่เลือก</span>${D.among.map((a, k) => `<button type="button" class="chip sm" data-lac="ad:${k}">${esc(laCut(E[a.a].lab, 16))} → ${esc(laCut(E[a.b].lab, 16))} · <b>${M(a.v)}</b> · ${fmt0(a.n)} ครั้ง</button>`).join("")}</div>` : "";
  let body;
  if (!nRow) body = `<p class="muted" style="padding:16px">ไม่มีเส้นที่ตรงเงื่อนไข — เลือก ทุกบทบาท / ทุกยอด</p>`;
  else if (nRow > LAC_WARN && L.ok !== nRow) body = `<div class="flnote">${IC("info", 14)} ผลนี้มี ${fmt0(nRow)} บัญชีในผล — ชาร์ตจะยาวมาก · เลือก ${LAC_TOPS.map((n) => chip("top", n, `${n} อันดับแรก / บทบาท`, false)).join(" ")} หรือ ${chip("ok", nRow, "แสดงครบทุกบัญชี", false)} · ตาราง B ด้านล่างครบทุกบัญชีเสมอ</div>`;
  else { const r = lacSvg(L, D, V, Math.max(1100, (box.clientWidth || 1200) - 4)); L._L = r.L_; L._mx = r.mx; body = `<div class="lcxs">${r.svg}</div>`; }
  box.innerHTML = head + amH + body + `<div class="lcxb" data-lacb="1"><div id="lacMx"></div></div>`;
  const sel = box.querySelector('select[data-lacv="fav"]'); if (sel) sel.onchange = () => { L.fav = +sel.value; drawFlowLac(box); };
  lacMatrix(box.querySelector("#lacMx"), L, D);
  const sc = box.querySelector(".lcxs"); if (sc && sc.clientWidth < 760 && L._mx) sc.scrollLeft = Math.max(0, L._mx - 8);   // จอแคบ : เปิดมาเห็นกล่องกลาง (บัญชีในผล) ก่อน
}
function lacTx(L, id) {                                                 // กดบัญชี / เส้น / แถบบัญชีที่เลือก -> ตารางรายการครบทุกแถว
  const D = lacData(L), G = L.G, E = D.E, [t, v] = id.split(":"), k = +v; LA.G = G;
  if (t === "n") { const n = D.N.find((z) => z.x === k); if (!n) return; const es = [...[...n.F.values()].flatMap((z) => z.es), ...[...n.T.values()].flatMap((z) => z.es), ...n.io];
    return laTx(`${n.I.lab}${n.I.sub ? " · " + n.I.sub : ""}`, `${lacRoleL(n.role, L.kind)} · เส้นเงินกับบัญชีที่เลือก${n.io.length ? " และบัญชีอื่นในผล" : ""}`, es.map((e) => ({ e })), false, [...new Set(es.flatMap((e) => [G.eU[e], G.eV[e]]))]); }
  if (t === "e") { const z = L._L && L._L.lines[k]; if (!z) return; return laTx(z.t, "", z.es.map((e) => ({ e })), false, [...new Set(z.es.flatMap((e) => [G.eU[e], G.eV[e]]))]); }
  if (t === "a" || t === "ad") { const a = t === "a" ? L._L && L._L.amH[k] : D.among[k]; if (!a) return; return laTx(`โอนตรง: ${E[a.a].lab} → ${E[a.b].lab}`, `${fmt(a.v)} บาท · ${fmt0(a.n)} ครั้ง`, a.es.map((e) => ({ e })), false, [...new Set(a.es.flatMap((e) => [G.eU[e], G.eV[e]]))]); }
  if (t === "s") { const en = E[k]; if (!en) return; const es = [];
    for (const n of D.N) { const f = n.F.get(k), q = n.T.get(k); if (f) es.push(...f.es); if (q) es.push(...q.es); } for (const a of D.among) if (a.a === k || a.b === k) es.push(...a.es);
    if (!es.length) return toast("บัญชีนี้ไม่มีเส้นเงินในชาร์ต"); return laTx(`${en.lab}${en.sub ? " · " + en.sub : ""}`, "เส้นเงินทั้งหมดของบัญชีนี้ในชาร์ตผลวิเคราะห์", es.map((e) => ({ e })), false, [...new Set(es.flatMap((e) => [G.eU[e], G.eV[e]]))]); }
}
function lacClick(el, e) {                                              // ตัวจับคลิกใน #flow (เรียกต้น fb.onclick ของ app.js)
  const L = F.lac; if (!L) return; const [t, v] = el.dataset.lac.split(":"), box = document.getElementById("flow");
  if (t === "role") { L.role = v || ""; return drawFlowLac(box); }
  if (t === "top") { L.top = +v || 0; L.ok = 0; return drawFlowLac(box); }
  if (t === "ok") { L.ok = +v; return drawFlowLac(box); }
  return lacTx(L, el.dataset.lac);
}
