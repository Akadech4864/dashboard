(() => {
  if (typeof chf === "undefined") return;
  const { T, R: RC, cut, soft } = chf.tx, LS = "cib_devsh", D = () => DB.dg, E = (s) => esc(String(s == null ? "" : s));
  const P0 = { v: "g", k: "", who: "all", T: 60, R: 1, off: [] }; let P = { ...P0 }; try { P = { ...P, ...JSON.parse(localStorage.getItem(LS) || "{}") }; } catch (e) { } P.x = {};
  const save = () => { try { const { x, ...o } = P; localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { } };
  const KD = { ph: ["เครื่องโทรศัพท์เดียวกัน", "#7E57C2", "เบอร์เดียวกัน"], ip: ["อินเทอร์เน็ตเดียวกัน", "#0288A8", "IP เดียวกัน"], geo: ["สถานที่เดียวกัน", "#D9663B", "พิกัดใกล้กัน"] };
  const IPMAX = 6;
  const sA = (a) => "xxx" + String(a.acc).slice(-3);
  const acF = chf.acF = (a) => String(a || "").replace(/^(\d{3})(\d)(\d{5})(\d)$/, "$1-$2-$3-$4"), loose = (s) => (typeof nkL === "function" ? nkL(s) : String(s || "").replace(/\s+/g, ""));
  const dur = (s) => { s = Math.abs(s); return s < 1 ? "เวลาเดียวกัน" : s < 60 ? `${Math.round(s)} วินาที` : s < 5400 ? `${Math.round(s / 60)} นาที` : s < 129600 ? `${(s / 3600).toFixed(1)} ชม.` : `${Math.round(s / 86400)} วัน`; };
  const tm = (t) => dvIso(t).slice(11, 16), dS = (t) => dtD(dvIso(t).slice(0, 10)), rng = chf.rng = (a, b) => (dvDay(a) === dvDay(b) ? dS(a) : `${dS(a)} – ${dS(b)}`);
  const km = (v) => (v < 0.05 ? "จุดเดียวกัน" : v < 1 ? `${Math.round(v * 1000)} ม.` : `${v.toFixed(1)} กม.`);

  const SY = {
    ph: (c) => `<rect x="-8" y="-14" width="16" height="28" rx="3.5" fill="#fff" stroke="${c}" stroke-width="2.4"/><path d="M-4.500 -9.500h9v15h-9z" fill="${c}" opacity=".22"/><circle cx="0" cy="9.800" r="1.800" fill="${c}"/>`,
    ip: (c) => `<path d="M-13 -3.500a18 18 0 0 1 26 0M-8.500 2a11.500 11.500 0 0 1 17 0M-4 7.200a5.500 5.500 0 0 1 8 0" fill="none" stroke="${c}" stroke-width="2.800" stroke-linecap="round"/><circle cx="0" cy="11.500" r="2.400" fill="${c}"/>`,
    geo: (c) => `<path d="M0 15C-6 7.500 -10.500 2.500 -10.500 -3.500a10.500 10.500 0 0 1 21 0C10.500 2.500 6 7.500 0 15z" fill="${c}" opacity=".2"/><path d="M0 15C-6 7.500 -10.500 2.500 -10.500 -3.500a10.500 10.500 0 0 1 21 0C10.500 2.500 6 7.500 0 15z" fill="none" stroke="${c}" stroke-width="2.400" stroke-linejoin="round"/><circle cx="0" cy="-3.500" r="3.600" fill="${c}"/>`,
  };
  const sym = (k, x, y, z) => `<g transform="translate(${x},${y}) scale(${z || 1})">${SY[k](KD[k][1])}</g>`, symI = (k, w) => `<svg width="${w || 22}" height="${w || 22}" viewBox="-17 -17 34 34">${SY[k](KD[k][1])}</svg>`;

  let AC = new Map(), CK = null, ND = null;
  function accS(i) { const id = "s" + i; if (!AC.has(id)) { const a = D().accs[i]; AC.set(id, { id, i, st: 1, name: a.name, acc: a.acc, bank: a.bank, t1: a.t1, col: dvPal(i), k: loose(a.name) }); } return id; }
  function accN(ci) { if (ND.has(ci)) return ND.get(ci); const id = accN0(ci); ND.set(ci, id); return id; }
  function accN0(ci) {
    const c = D().cp[ci] || ["", "", ""], n0 = String(c[0] || "").trim(), ac = String(c[1] || "").replace(/\D/g, ""); if (ac.length < 9 || ac.length > 12 || /x/i.test(String(c[1])) || /ธนาคาร/.test(n0)) return "";
    const z = ac.replace(/^0+/, ""), s = D().accs.findIndex((a) => a.acc.replace(/^0+/, "") === z); if (s >= 0) return accS(s);
    const id = "n" + z; if (!AC.has(id)) { const k = DB.cps.find((x) => String(x[0]).replace(/^0+/, "") === z && x[1]), f = (k && String(k[1]).length >= n0.length && k[1]) || n0 || "ไม่ระบุชื่อ"; AC.set(id, { id, i: -1, st: 0, name: f, acc: String(c[1]), bank: String(c[2] || ""), t1: 0, col: (typeof pcColN === "function" && pcColN(f, ac)) || "#8C99A6", k: loose(f) }); }
    return id;
  }
  const same = chf.sameNm = (a, b) => { const x = a.k.replace(/[+…]+$/, ""), y = b.k.replace(/[+…]+$/, ""); return x === y || (x.length >= 6 && y.length >= 6 && (x.startsWith(y) || y.startsWith(x))); };
  chf.accS = (i) => { accS(i); return AC.get("s" + i); };

  function near(A, B, Tm, dist) {
    const out = []; A.sort((x, y) => x[1] - y[1]); B.sort((x, y) => x[1] - y[1]); let lo = 0;
    for (const a of A) { while (lo < B.length && B[lo][1] < a[1] - Tm) lo++; let best = null; for (let i = lo; i < B.length && B[i][1] <= a[1] + Tm; i++) { const d = dist(a, B[i]); if (d < 0) continue; const g = Math.abs(a[1] - B[i][1]); if (!best || g < best.g) best = { t: Math.min(a[1], B[i][1]), g, d, e1: a, e2: B[i] }; } if (best) out.push(best); }
    return out;
  }
  function merge(O) {
    const L = new Map(); O.sort((x, y) => x.t - y.t); const out = [];
    for (const o of O) { const k = o.a.id < o.b.id ? o.a.id + "|" + o.b.id : o.b.id + "|" + o.a.id, c = L.get(k); if (c && o.t - c.end <= 3600) { c.n++; c.end = Math.max(c.end, o.t + o.g); if (o.g < c.g || (o.g === c.g && (o.d || 0) < (c.d || 0))) Object.assign(c, { g: o.g, d: o.d, e1: o.e1, e2: o.e2, a: o.a, b: o.b, ip: o.ip }); } else { const n = { ...o, n: 1, end: o.t + o.g }; L.set(k, n); out.push(n); } }
    return out;
  }
  function calc() {
    const key = [P.T, P.R, D().ev.length].join("|"); if (CK && CK.key === key && CK.ev === D().ev) return CK; AC = new Map(); ND = new Map();
    const ev = D().ev, G = [], Tm = P.T * 60, own = new Set(), PH = new Map(), IU = new Map(), IE = new Map(), GE = new Map(), push = (M_, k, v) => { let a = M_.get(k); if (!a) M_.set(k, (a = [])); a.push(v); };
    for (const e of ev) if (e[2] === 1 && e[7] >= 0 && e[3] === "K") own.add(e[7]);
    for (const e of ev) {
      if (e[7] >= 0 && own.has(e[7])) { const id = e[3] !== "K" ? "" : e[2] ? accS(e[0]) : accN(e[10]); if (id) { if (!PH.has(e[7])) PH.set(e[7], new Map()); push(PH.get(e[7]), id, e); } }
      if (e[8] >= 0) { if (!IU.has(e[8])) IU.set(e[8], new Set()); const u = IU.get(e[8]); if (u.size <= IPMAX) { if (e[2]) u.add("s" + e[0]); else { const c = D().cp[e[10]] || []; u.add(loose(c[0]) || String(c[1])); } } if (dvOwn(e)) push(IE, e[8], e); }
      if (dvGeo(e) && (dvOwn(e) || "ACBE".includes(e[3]))) push(GE, e[0], e);
    }
    for (const [pi, m] of PH) { if (m.size < 2) continue;
      const A = [...m].map(([id, v]) => { v.sort((x, y) => x[1] - y[1]); const s = new Set(), u = v.filter((e) => { const k = e[1] + "|" + e[4]; if (s.has(k)) return false; s.add(k); return true; }); return { a: AC.get(id), ev: u, n: u.length, lo: u[0][1], hi: u[u.length - 1][1] }; }).sort((x, y) => y.a.st - x.a.st || y.n - x.n);
      const all = []; A.forEach((x) => x.ev.forEach((e) => all.push([e, x.a]))); all.sort((x, y) => x[0][1] - y[0][1]); const oc = []; for (let i = 1; i < all.length; i++) if (all[i][1] !== all[i - 1][1]) oc.push({ t: all[i - 1][0][1], g: all[i][0][1] - all[i - 1][0][1], d: 0, e1: all[i - 1][0], e2: all[i][0], a: all[i - 1][1], b: all[i][1] });
      G.push({ k: "ph", id: "ph" + pi, pi, A, all, oc: merge(oc.filter((o) => o.g <= 86400)), diff: A.some((x) => !same(x.a, A[0].a)) }); }
    const pr = new Map(), put = (k, i, j, o) => { const id = `${k}${i}_${j}`; let v = pr.get(id); if (!v) pr.set(id, (v = { k, id, i, j, oc: [], s1: new Set(), s2: new Set() })); v.oc.push(o); v.s1.add(o.e1); v.s2.add(o.e2); };
    for (const [ip, L] of IE) { if ((IU.get(ip) || []).size > IPMAX) continue; const by = new Map(); L.forEach((e) => push(by, e[0], e)); if (by.size < 2) continue; const K = [...by.keys()].sort((a, b) => a - b); for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) near(by.get(K[i]), by.get(K[j]), Tm, () => 0).forEach((o) => put("ip", K[i], K[j], { ...o, ip })); }
    const K = [...GE.keys()].sort((a, b) => a - b); for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) near(GE.get(K[i]), GE.get(K[j]), Tm, (a, b) => { const d = dvHav(a[5], a[6], b[5], b[6]); return d <= P.R ? d : -1; }).forEach((o) => put("geo", K[i], K[j], o));
    for (const v of pr.values()) { const a = AC.get(accS(v.i)), b = AC.get(accS(v.j)), all = [...[...v.s1].map((e) => [e, a]), ...[...v.s2].map((e) => [e, b])].sort((x, y) => x[0][1] - y[0][1]); G.push({ k: v.k, id: v.id, A: [{ a, n: v.s1.size }, { a: b, n: v.s2.size }], all, oc: merge(v.oc.map((o) => (o.e1[1] <= o.e2[1] ? { ...o, a, b } : { ...o, a: b, b: a, e1: o.e2, e2: o.e1 }))), diff: !same(a, b) }); }
    return (CK = { key, ev, G });
  }
  chf.devGroups = () => { const C = calc(); return { G: C.G, T: P.T, R: P.R }; };
  const ORD = ["ph", "ip", "geo"];
  function rows() {
    const off = new Set(P.off);
    return calc().G.filter((g) => (!P.k || g.k === P.k) && (P.who === "all" || (P.who === "d") === g.diff)).map((g) => { const A = g.A.filter((x) => !off.has(x.a.acc)), oc = g.oc.filter((o) => !off.has(o.a.acc) && !off.has(o.b.acc)); return { ...g, A, oc, days: new Set(oc.map((o) => dvDay(o.t))).size }; }).filter((g) => g.A.length > 1 && (g.k === "ph" || g.oc.length))
      .sort((a, b) => b.diff - a.diff || ORD.indexOf(a.k) - ORD.indexOf(b.k) || b.A.filter((x) => x.a.st).length - a.A.filter((x) => x.a.st).length || b.days - a.days || b.oc.length - a.oc.length);
  }

  const acBox = chf.acBox = (x, y, w, h, a, sub, go) => { const th = typeof photoOf === "function" && !a.t1 ? (photoOf(a.name) || {}).th : "", tx = x + 45, tw = w - 53, pi = DB.pv && window.pvIc ? pvIc(a.name, a.acc) : null;
    return `<g data-go="${go || "a:" + E(a.id)}">${RC(x, y, w, h, soft(a.col, 0.2), a.col, { d: a.st ? "" : "5 3" })}${susAv(x + 23, y + h / 2, 15, th, pi ? "p:" + pi.k : a.t1 || /บริษัท|บจก|หจก|มูลนิธิ/.test(a.name) ? "org" : "person", a.col, 2.4)}${pi ? pvBd(pi.b, x + w - 10, y - 8, 15) : window.posBd ? pvBd(posBd(a.name, a.acc), x + w - 10, y - 8, 15) : ""}${T(tx, y + 18, cut(a.name, tw, 12.5, 1), { f: 12.5, b: 1 })}${T(tx, y + 34, `${a.bank} ${acF(a.acc)}`, { f: 11.5, c: "#4A5A6A" })}${sub ? T(tx, y + 50, cut(sub, tw, 11), { f: 11, c: "#4A5A6A" }) : ""}</g>`; };
  const evS = (e) => (e[3] === "L" ? "เข้าใช้แอป" : "ACBE".includes(e[3]) ? { A: "ตู้ ATM", C: "ตู้ CDM", B: "สาขา", E: "จุดบริการ" }[e[3]] : "สั่งโอน"), gapT = (o, k) => (k === "geo" ? `ห่าง ${dur(o.g)} · ${km(o.d || 0)}` : `ห่าง ${dur(o.g)}`), plc = (o) => nmP(dvPlace(o.e1[9] >= 0 ? o.e1 : o.e2[9] >= 0 ? o.e2 : o.e1));
  const nmP = chf.nmP = (s) => String(s || "").replace(/\s*\((?:ศูนย์ฯ?|GPRS|GSM|ADSL)\)\s*/g, " ").replace(/\s+/g, " ").trim();

  function shG(W, N) {
    const G = rows(); if (!G.length) return ""; const w = N ? Math.max(330, W) : Math.max(790, Math.min(W, 1560)), L2 = N || w < 1010, BH = 60, bw = L2 ? Math.round(w * 0.262) : Math.min(300, Math.round(w * 0.232)), o = []; let y = 4, sec = "";
    for (const g of G) {
      const sk = g.diff ? "คนละชื่อบัญชี" : "บัญชีชื่อเดียวกัน"; if (sk !== sec) { sec = sk; y += y > 10 ? 6 : 0; o.push(`${RC(0, y, w, 28, "#00264D", "", { r: 7 })}${T(12, y + 19, `${sk}  ·  ${G.filter((x) => x.diff === g.diff).length} กลุ่ม`, { f: 13.5, b: 1, c: "#FFD403" })}`); y += 36; }
      const c = KD[g.k][1], A0 = g.A[0], Bs = g.A.slice(1), lim = P.x[g.id] ? 9999 : L2 ? Math.max(2, Math.round(Bs.length * 1.6)) : Math.max(3, Bs.length * 2), oc = g.oc.slice().sort((a, b) => a.g - b.g || (a.d || 0) - (b.d || 0)).slice(0, lim).sort((a, b) => a.t - b.t), more = g.oc.length - oc.length, ex = P.x[g.id] && g.oc.length > 2;
      const subOf = (x) => (g.k === "ph" ? `${fmt0(x.n)} รายการ · ${rng(x.lo, x.hi)}` : `${fmt0(x.n)} รายการที่ตรงกัน`), t1 = g.k === "ph" ? dvPh(g.pi) : `${fmt0(g.oc.length)} ช่วงเวลา`, t2 = g.k === "ph" ? KD.ph[2] : `${fmt0(g.days)} วัน`;
      const LH = L2 ? 36 : 19, dh = 26 + Math.max(1, oc.length) * LH + (more > 0 || ex ? 20 : 0), line = (d) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2"/>`;
      const det = (X, Y, WW) => {
        let s = T(X + 12, Y + 17, g.k === "geo" ? "วันเวลาที่น่าจะอยู่ที่เดียวกัน" : g.k === "ip" ? "วันเวลาที่น่าจะใช้อินเทอร์เน็ตเดียวกัน" : "วันเวลาที่น่าจะใช้เครื่องเดียวกัน", { f: 11.5, b: 1, c }) + (L2 ? "" : T(X + WW - 6, Y + 17, g.oc.length ? "เรียงตามวัน · เลือกครั้งที่ใกล้กันที่สุด" : "", { f: 10.5, c: "#7A8794", a: "end" }));
        oc.forEach((z, i) => { const yy = Y + 37 + i * LH, tx = `${sA(z.a)} ${tm(z.e1[1])} ${evS(z.e1)} ⇄ ${sA(z.b)} ${dvDay(z.e1[1]) === dvDay(z.e2[1]) ? "" : dS(z.e2[1]) + " "}${tm(z.e2[1])} ${evS(z.e2)}`, gp = gapT(z, g.k); if (L2) s += T(X + 12, yy, dS(z.e1[1]), { f: 12, b: 1 }) + T(X + WW - 10, yy, gp, { f: 11.5, c: "#4A5A6A", a: "end" }) + T(X + 12, yy + 16, cut(tx, WW - 22, 11.5), { f: 11.5 }); else { const gw = chf.tx.wd(gp, 11.5), p = g.k === "geo" ? plc(z) : "", tw = chf.tx.wd(tx, 12); s += T(X + 12, yy, dS(z.e1[1]), { f: 12, b: 1 }) + T(X + 90, yy, cut(tx, WW - 106 - gw, 12), { f: 12 }) + (p && WW - 120 - gw - tw > 70 && !/^\d/.test(p) ? T(X + 102 + tw, yy, cut(p, WW - 124 - gw - tw, 11), { f: 11, c: "#7A8794" }) : "") + T(X + WW - 6, yy, gp, { f: 11.5, c: "#4A5A6A", a: "end" }); } });
        if (!oc.length) s += T(X + 12, Y + 37, "ใช้เครื่องเดียวกันคนละวัน (ห่างเกิน 24 ชม.)", { f: 12, c: "#4A5A6A" }); const ly = Y + 37 + Math.max(1, oc.length) * LH; if (more > 0 || ex) s += `<g data-go="x:${g.id}"><rect x="${X + 6}" y="${ly - 14}" width="150" height="20" fill="#fff" fill-opacity="0"/>${T(X + 12, ly, more > 0 ? `＋ อีก ${fmt0(more)} ช่วงเวลา` : "− ย่อ", { f: 11.5, b: 1, c: "#0A66C2" })}</g>`; return s; };
      if (N) {
        const X0 = 52, H = 30 + g.A.length * (BH + 8), ys = g.A.map((x, i) => y + 30 + i * (BH + 8) + BH / 2), mid = (ys[0] + ys[ys.length - 1]) / 2; o.push(`<g data-go="g:${g.id}">${RC(0, y, w, H + dh + 6, "#FBFCFD", "#D5DDE6")}${T(12, y + 20, `${KD[g.k][0]} · ${t1}${g.k === "ph" ? "" : " · " + t2}`, { f: 12.5, b: 1, c })}</g>`);
        o.push(line(`M25 ${ys[0]}V${ys[ys.length - 1]}` + ys.map((v) => `M25 ${v}H${X0}`).join("")), `<g data-go="g:${g.id}"><circle cx="25" cy="${mid}" r="20" fill="#fff" stroke="${c}" stroke-width="2"/>${sym(g.k, 25, mid, 0.84)}</g>`); g.A.forEach((x, i) => o.push(acBox(X0, ys[i] - BH / 2, w - X0 - 8, BH, x.a, subOf(x)))); o.push(det(0, y + H, w)); y += H + dh + 16; continue;
      }
      const stk = Bs.length * (BH + 8) - 8, H = Math.max(stk, BH + 24, dh) + 16, my = y + H / 2, b0 = my - stk / 2, X1 = 10, sx = X1 + bw + (L2 ? 42 : 52), rx = sx + (L2 ? 44 : 62) + (Bs.length > 1 ? 12 : 0), ux = sx + (L2 ? 40 : 50), ddx = rx + bw + 14;
      o.push(`<g data-go="g:${g.id}">${RC(0, y, w, H, "#FBFCFD", "#D5DDE6")}</g>`, line(`M${X1 + bw} ${my}H${sx - 25}M${sx + 25} ${my}H${Bs.length > 1 ? ux : rx}`)); if (Bs.length > 1) { const ys = Bs.map((_, i) => b0 + i * (BH + 8) + BH / 2); o.push(line(`M${ux} ${ys[0]}V${ys[ys.length - 1]}` + ys.map((v) => `M${ux} ${v}H${rx}`).join(""))); }
      o.push(`<g data-go="g:${g.id}"><circle cx="${sx}" cy="${my}" r="25" fill="#fff" stroke="${c}" stroke-width="2.2"/>${sym(g.k, sx, my, 1.02)}${T(sx, my + 40, t1, { f: 11, b: 1, c, a: "middle" })}${T(sx, my - 31, t2, { f: 11, c: "#4A5A6A", a: "middle" })}</g>`, acBox(X1, my - BH / 2, bw, BH, A0.a, subOf(A0))); Bs.forEach((x, i) => o.push(acBox(rx, b0 + i * (BH + 8), bw, BH, x.a, subOf(x))));
      o.push(`<path d="M${ddx} ${y + 10}V${y + H - 10}" stroke="#D5DDE6"/>` + det(ddx, my - dh / 2, w - ddx - 8)); y += H + 10;
    }
    return chf.svg(w, y, o);
  }

  function shT(W, N) {
    const G = rows().filter((g) => g.oc.length); if (!G.length) return ""; const w = Math.max(N ? 330 : 900, W), lx = N ? 0 : 340, x0 = N ? 18 : lx + 18, x1 = w - 26, lo = Math.min(...G.map((g) => g.oc[0].t)) - 86400 * 12, hi = Math.max(...G.map((g) => g.oc[g.oc.length - 1].t)) + 86400 * 12, ax = chf.axis(lo, hi, x0, x1, N), RH = N ? 78 : 58, top = 30, H = top + G.length * RH + 8, o = [];
    G.forEach((g, i) => { if (i % 2) o.push(`<rect x="0" y="${top + i * RH}" width="${w}" height="${RH}" fill="#F7F9FB"/>`); }); o.push(chf.axisSvg(ax, top, H));
    G.forEach((g, i) => { const y = top + i * RH, c = KD[g.k][1], cy = y + (N ? 58 : RH / 2), A = g.A.map((x) => x.a), lw = N ? w : lx;
      o.push(`<g data-go="g:${g.id}"><rect x="0" y="${y}" width="${lw}" height="${N ? 40 : RH}" fill="${i % 2 ? "#F7F9FB" : "#fff"}"/>${sym(g.k, 20, y + (N ? 20 : RH / 2), 0.8)}${T(42, y + (N ? 17 : 24), cut(A.length > 2 ? `${A[0].name} + อีก ${A.length - 1} บัญชี` : `${A[0].name} ⇄ ${A[1].name}`, lw - 50, 12.5, 1), { f: 12.5, b: 1 })}${T(42, y + (N ? 33 : 42), cut(`${KD[g.k][0]}${g.k === "ph" ? " " + dvPh(g.pi) : ""} · ${fmt0(g.oc.length)} ช่วงเวลา ${fmt0(g.days)} วัน`, lw - 50, 11), { f: 11, c: "#4A5A6A" })}</g><path d="M${x0} ${cy}H${x1}" stroke="#C9D3DD" stroke-width="1.2"/>`);
      for (const v of chf.bins(g.oc, (z) => ax.sc(z.t), 9)) { const x = v.reduce((s, z) => s + ax.sc(z.t), 0) / v.length, r = Math.min(13, 5 + Math.sqrt(v.length) * 1.7), tip = `${rng(v[0].t, v[v.length - 1].t)} · ${v.length} ช่วงเวลา · ใกล้สุด ${gapT(v.slice().sort((a, b) => a.g - b.g)[0], g.k)}`; o.push(`<g data-go="t:${g.id}:${v[0].t}:${v[v.length - 1].t}"><title>${E(tip)}</title><circle cx="${x.toFixed(1)}" cy="${cy}" r="${r.toFixed(1)}" fill="${c}" fill-opacity=".74" stroke="#fff" stroke-width="1.5"/>${v.length > 1 && r > 7.6 ? T(x.toFixed(1), cy + 3.6, String(v.length), { f: 10, b: 1, c: "#fff", a: "middle" }) : ""}</g>`); } });
    return chf.svg(w, H, o);
  }

  const aL = (a) => `${a.name} ${a.bank} ${acF(a.acc)}`;
  function modal(g, a, b) {
    const occ = a == null ? g.oc : g.oc.filter((z) => z.t >= a && z.t <= b), L = g.all.filter(([e, x]) => g.A.some((v) => v.a === x) && (a == null || (e[1] >= a - 86400 && e[1] <= b + 86400))), k = KD[g.k], xl = g.A.map((x) => x.a.name).filter((v, i, z) => z.indexOf(v) === i).join(" กับ ");
    openModal(`<div class="modal-h"><h3>${symI(g.k, 24)} ${k[0]}${g.k === "ph" ? " " + E(dvPh(g.pi)) : ""}</h3><button class="ibx" data-x1 title="ปิด" aria-label="ปิด">✕</button></div><p class="muted" style="margin:0 0 8px">${g.A.map((x) => E(aL(x.a))).join(" ⇄ ")}</p><div id="dcO"></div><div id="dcE"></div>`, "wide xw");
    $("#modalBox").onclick = (e) => { if (e.target.closest("[data-x1]")) $("#modal").hidden = true; };
    if (occ.length) xtMount($("#dcO"), { id: "dco", title: "ช่วงเวลาที่ใกล้กัน", rows: occ.slice(), sort0: [[0, 1]], lims: [50, 300, 0], note: "รายการของคนละบัญชีที่ห่างกันน้อยที่สุดของแต่ละช่วงเวลา (รายการต่อเนื่องห่างไม่เกิน 60 นาที นับเป็นช่วงเดียว)", xl: [k[0], xl],
      cols: [["วันเวลา (1)", (z) => dvIso(z.e1[1]), "d", (z) => `<span class="nw">${E(dvDT(z.e1[1]))}</span>`], ["บัญชี (1)", (z) => aL(z.a), "t"], ["รายการ (1)", (z) => `${evS(z.e1)}${z.e1[3] === "L" ? "" : " " + dvB(z.e1[4])}`, "t"], ["วันเวลา (2)", (z) => dvIso(z.e2[1]), "d", (z) => `<span class="nw">${E(dvDT(z.e2[1]))}</span>`], ["บัญชี (2)", (z) => aL(z.b), "t"], ["รายการ (2)", (z) => `${evS(z.e2)}${z.e2[3] === "L" ? "" : " " + dvB(z.e2[4])}`, "t"], ["ห่าง (นาที)", (z) => +(z.g / 60).toFixed(1), "a", (z) => dur(z.g)], ...(g.k === "geo" ? [["ระยะ (ม.)", (z) => Math.round((z.d || 0) * 1000), "a", (z) => km(z.d || 0)], ["สถานที่", (z) => plc(z), "t"]] : g.k === "ip" ? [["IP Address", (z) => dvIp(z.ip), "t"]] : []), ["คู่รายการในช่วง", (z) => z.n, "a", (z) => fmt0(z.n)]] });
    xtMount($("#dcE"), { id: "dce", title: g.k === "ph" ? "รายการทั้งหมดของเครื่องนี้" : "รายการที่ใช้เทียบ", rows: L.slice(), sort0: [[0, 1]], lims: [100, 500, 0], xl: ["รายการ " + k[0], xl],
      cols: [["วันเวลา", (r) => dvIso(r[0][1]), "d", (r) => `<span class="nw">${E(dvDT(r[0][1]))}</span>`], ["บัญชีที่ใช้เครื่อง", (r) => aL(r[1]), "t"], ["รายการ", (r) => r[0][12] || evS(r[0]), "t", (r) => `${dvTag(dvKind(r[0]))} ${E(r[0][12] || "")}`], ["ยอดเงิน", (r) => r[0][4], "a", (r) => (r[0][3] === "L" ? '<span class="muted">–</span>' : dvB(r[0][4]))], ...(perOn() ? [["ผู้โอน", (r) => dvSd(r[0], 0), "t"], ["ผู้รับ", (r) => dvSd(r[0], 1), "t"]] : [["คู่โอน", (r) => (r[0][2] ? dvCp(r[0]) : "เข้า " + dvAccL(r[0][0], 1)), "t"]]), ["เบอร์", (r) => dvPh(r[0][7]), "t"], ["IP Address", (r) => dvIp(r[0][8]), "t"], ["สถานที่ / พิกัด", (r) => (dvGeo(r[0]) || r[0][9] >= 0 ? nmP(dvPlace(r[0])) : ""), "t"]] });
  }
  function accGo(id) { const a = AC.get(id); if (!a) return; if (a.st) { DVS.a = a.i; DVS.tab = "who"; return TAB === "dev" ? pDev() : go("dev"); } toast(`${aL(a)} — ยังไม่มี statement`); }

  const TH = chf.TH = {
    g: `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/><rect x="7" y="24" width="26" height="15" rx="3" fill="#E7DDF3" stroke="#8E7CB5"/><circle cx="52" cy="31.500" r="10" fill="#fff" stroke="#7E57C2" stroke-width="1.600"/><rect x="49" y="25.500" width="6" height="12" rx="1.500" fill="#7E57C2"/><path d="M33 31.500h9M62 31.500h5M67 18v27M67 18h5M67 45h5" stroke="#7E57C2" fill="none"/><rect x="72" y="11" width="25" height="14" rx="3" fill="#DDEFE3" stroke="#6FAE7B"/><rect x="72" y="38" width="25" height="14" rx="3" fill="#FBE3D6" stroke="#D98E68"/></svg>`,
    t: `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/>${[16, 33, 50].map((y, i) => `<path d="M10 ${y}h84" stroke="#B8C4D0"/>${[[20, 4], [38, 6], [70, 5], [86, 3]].slice(i, i + 3).map(([x, r]) => `<circle cx="${x + i * 4}" cy="${y}" r="${r}" fill="${["#7E57C2", "#0288A8", "#D9663B"][i]}" opacity=".8"/>`).join("")}`).join("")}</svg>` };
  const accSw = chf.accSw = (L, off, at) => chf.gp(L.map((a) => `<button type="button" class="bqrw" role="switch" aria-checked="${!off.includes(a.acc)}" ${at}="${E(a.acc)}"><span class="chfac"><i style="background:${a.col}"></i><span>${E(a.name)}<small>${E(a.bank)} ${acF(a.acc)}</small></span></span><i class="bqsw${off.includes(a.acc) ? "" : " on"}"></i></button>`).join(""));

  function under(host) {
    if (!(typeof perOn === "function" && perOn()) || !host || !host.isConnected) return; let t = document.getElementById("dvShT");
    if (!t) { t = document.createElement("div"); t.id = "dvShT"; t.style.marginTop = "14px"; } if (t.previousElementSibling !== host) host.after(t);
    const G = rows(), R = G.flatMap((g) => (g.oc.length ? g.oc.map((z) => ({ g, z })) : [{ g, z: null }])), sg = ({ g, z }) => (g.k === "ph" ? dvPh(g.pi) : !z ? "" : g.k === "ip" ? dvIp(z.ip) : plc(z)), ls = (e) => `${evS(e)}${e[3] === "L" ? "" : " " + dvB(e[4])}`, dt = (e) => `<span class="nw">${E(dvDT(e[1]))}</span>`;
    xtMount(t, { id: "dvsh", title: `ตารางกำกับ อุปกรณ์ที่อาจใช้ร่วมกัน${P.k ? " เฉพาะ" + KD[P.k][0] : ""}`, ph: "ค้นหาชื่อ / เลขบัญชี", rows: R, sort0: [], lims: [50, 200, 0], xl: ["ตารางกำกับ อุปกรณ์ที่อาจใช้ร่วมกัน", P.k ? KD[P.k][0] : ""], xlNoSum: true, note: "1 แถว = 1 ช่วงเวลาที่ 2 บัญชีใช้เครื่อง อินเทอร์เน็ต หรือสถานที่ใกล้กัน ตามที่เลือกในชาร์ต ; เป็นข้อเท็จจริงตามที่ธนาคารบันทึก ยังไม่ใช่การระบุตัวผู้ใช้เครื่อง", onRow: (r) => modal(r.g, null, null),
      cols: [["หลักฐาน", (r) => KD[r.g.k][0], "t"], ["บัญชี (1)", (r) => aL(r.z ? r.z.a : r.g.A[0].a), "t"], ["วันเวลา (1)", (r) => (r.z ? dvIso(r.z.e1[1]) : ""), "d", (r) => (r.z ? dt(r.z.e1) : "")], ["รายการ (1)", (r) => (r.z ? ls(r.z.e1) : ""), "t"], ["บัญชี (2)", (r) => (r.z ? aL(r.z.b) : r.g.A.slice(1).map((x) => aL(x.a)).join(", ")), "t"], ["วันเวลา (2)", (r) => (r.z ? dvIso(r.z.e2[1]) : ""), "d", (r) => (r.z ? dt(r.z.e2) : "")], ["รายการ (2)", (r) => (r.z ? ls(r.z.e2) : ""), "t"], ["ห่าง (นาที)", (r) => (r.z ? +(r.z.g / 60).toFixed(1) : ""), "a", (r) => (r.z ? dur(r.z.g) : "ไม่มีช่วงใกล้กัน")], ["เบอร์ / IP / สถานที่", sg, "t"], ["เจ้าของบัญชี", (r) => (r.g.diff ? "คนละชื่อ" : "ชื่อเดียวกัน"), "t"]] });
  }
  window.devShareOn = () => !!(D() && D().ev && D().ev.length);
  window.devShare = (host) => chf.mount(host, {
    id: "devshare", title: "อุปกรณ์ที่อาจใช้ร่วมกัน", sec: "kind",
    info: `หลักฐานร่วม 3 แบบ : เครื่องโทรศัพท์เดียวกัน = หมายเลขโทรศัพท์ที่ธนาคารบันทึกกับเครื่องที่สั่งทำรายการเป็นเบอร์เดียวกัน · อินเทอร์เน็ตเดียวกัน = เครื่องของผู้ถือบัญชี 2 บัญชีใช้ IP เดียวกันภายในเวลาที่ตั้ง (ไม่นับ IP ที่มีผู้ใช้เกิน ${IPMAX} ราย) · สถานที่เดียวกัน = พิกัดของแอปหรือตู้ / สาขา ห่างกันไม่เกินระยะที่ตั้ง ภายในเวลาที่ตั้ง · กรอบเส้นประ = บัญชีที่ยังไม่มี statement เห็นเฉพาะเมื่อเครื่องเดียวกันโอนเข้าบัญชีที่มี statement · เป็นข้อเท็จจริงตามที่ธนาคารบันทึก ยังไม่ใช่การระบุว่าใครเป็นผู้ถือบัญชี ต้องยืนยันกับผู้ให้บริการโทรศัพท์ / อินเทอร์เน็ต`,
    mid: () => { const G = rows(), n = (k) => G.filter((g) => g.k === k).length; return `<span>เครื่อง <b>${n("ph")}</b> · อินเทอร์เน็ต <b>${n("ip")}</b> · สถานที่ <b>${n("geo")}</b> กลุ่ม</span>`; },
    secs: () => { const G = calc().G, n = (k) => G.filter((g) => !k || g.k === k).length, al = [...new Map(G.flatMap((g) => g.A.map((x) => [x.a.acc, x.a]))).values()].filter((a) => a.st); return [
      ["kind", "หลักฐานที่แสดง", "#7E57C2", P.k ? KD[P.k][0] : "ทุกแบบ", chf.gp([["", "ทุกแบบ"], ...ORD.map((k) => [k, KD[k][0]])].map(([k, t]) => `<button type="button" class="bqrw" role="radio" aria-checked="${P.k === k}" data-dck="${k}"><i class="bqri">${k ? symI(k, 22) : BQ_IC("leg", 17)}</i><span>${t}</span><em>${n(k)}</em></button>`).join("")) + chf.gp(chf.sg("แสดง", [["ทั้งหมด", P.who === "all", 'data-dcw="all"'], ["คนละชื่อ", P.who === "d", 'data-dcw="d"'], ["ชื่อเดียว", P.who === "s", 'data-dcw="s"']])), "leg"],
      ["view", "มุมมอง", "#5E5CE6", P.v === "t" ? "เส้นเวลา" : "ผัง", chf.thumbs([[P.v !== "t", 'data-dcv="g"', TH.g, "ผัง", "เครื่อง → บัญชี"], [P.v === "t", 'data-dcv="t"', TH.t, "เส้นเวลา", "วันที่ใช้ร่วมกัน"]])],
      ["near", "ใกล้กันแค่ไหน", "#0288A8", `${P.T < 60 ? P.T + " นาที" : P.T / 60 + " ชม."} · ${P.R} กม.`, chf.gp(chf.sg("เวลา", [[5, "5 นาที"], [30, "30"], [60, "1 ชม."], [180, "3 ชม."]].map(([v, t]) => [t, P.T === v, `data-dct="${v}"`])) + chf.sg("ระยะ", [[0.1, "100 ม."], [0.5, "500"], [1, "1 กม."], [3, "3 กม."]].map(([v, t]) => [t, P.R === v, `data-dcr="${v}"`]))) + chf.ft("ใช้กับอินเทอร์เน็ตเดียวกันและสถานที่เดียวกัน · เบอร์เดียวกันไม่จำกัดเวลา"), "wide"],
      ["who", "บัญชีที่แสดง", "#0A84FF", P.off.length ? `ซ่อน ${P.off.length}` : "ทุกบัญชี", accSw(al, P.off, "data-dca"), "sel"],
      ["disp", "การแสดงผล", "#8E8E93", "", chf.gp(chf.sw("แสดงเบอร์ / IP เต็ม", DVS.full, "data-dcf") + chf.row("exp", "แสดงทุกช่วงเวลา", 'data-dcx="1"') + chf.row("up", "ย่อช่วงเวลา", 'data-dcx="0"') + chf.row("wide", "ผังพอดีความกว้าง", 'data-cz="w"'))],
      ["leg", "สีและสัญลักษณ์", "#30B0C7", "", chf.gp(ORD.map((k) => chf.lg(symI(k), `${KD[k][0]} (${KD[k][2]})`)).join("") + chf.lg('<b class="bqsq" style="background:#D98E68"></b>', "สีกล่อง = สีประจำเจ้าของบัญชี") + chf.lg('<b class="bqsq" style="background:#fff;outline:1.5px dashed #90A4AE"></b>', "ยังไม่มี statement"), 1), "view"]]; },
    draw: (w, n) => { setTimeout(() => under(host), 0); return P.v === "t" ? shT(w, n) : shG(w, n); },
    lg: 1, foot: () => "ตามที่ธนาคารบันทึก ยังไม่ใช่การระบุตัวผู้ใช้เครื่อง · กดกลุ่ม = ทุกรายการ",
    more: () => P.v !== "t" && rows().some((g) => !P.x[g.id] && g.oc.length > 3), expand: (on) => { P.x = on ? Object.fromEntries(rows().map((g) => [g.id, 1])) : {}; },
    click: (q) => { let x; const r = () => { save(); chf.redraw("devshare"); return true; };
      if ((x = q("[data-dck]"))) { P.k = x.dataset.dck; return r(); } if ((x = q("[data-dcw]"))) { P.who = x.dataset.dcw; return r(); } if ((x = q("[data-dcv]"))) { P.v = x.dataset.dcv; return r(); } if ((x = q("[data-dct]"))) { P.T = +x.dataset.dct; return r(); } if ((x = q("[data-dcr]"))) { P.R = +x.dataset.dcr; return r(); }
      if ((x = q("[data-dca]"))) { const a = x.dataset.dca; P.off = P.off.includes(a) ? P.off.filter((v) => v !== a) : P.off.concat(a); return r(); } if (q("[data-dcf]")) { DVS.full = !DVS.full; return r(); } if ((x = q("[data-dcx]"))) { P.x = x.dataset.dcx === "1" ? Object.fromEntries(rows().map((g) => [g.id, 1])) : {}; return r(); }
      if ((x = q("[data-go]"))) { const [k, id, a, b] = x.dataset.go.split(":"); if (k === "x") { if (P.x[id]) delete P.x[id]; else P.x[id] = 1; return r(); } if (k === "a") { accGo(id); return true; } const g = rows().find((v) => v.id === id); if (g) modal(g, a == null ? null : +a, b == null ? null : +b); return true; } return false; },
    reset: () => { P = { ...P0, off: [], x: {} }; DVS.full = !(typeof perOn === "function" && perOn()); try { localStorage.removeItem(LS); } catch (e) { } },
    file: (ext) => fName(["อุปกรณ์ที่อาจใช้ร่วมกัน", P.k ? KD[P.k][0] : "", P.v === "t" ? "เส้นเวลา" : ""], ext),
    xls: () => { const G = rows(), a = (v) => `${v.name} ${v.bank} ${v.acc}`; download2(fName(["อุปกรณ์ที่อาจใช้ร่วมกัน"], "xlsx"), xlsxBook([
      { name: "สรุปกลุ่ม", rows: [["หลักฐาน", "เบอร์", "ชื่อบัญชี", "บัญชีที่ใช้ร่วมกัน", "ช่วงเวลาที่ใกล้กัน", "จำนวนวัน", "ห่างน้อยที่สุด (นาที)", "ครั้งแรก", "ล่าสุด"]].concat(G.map((g) => [KD[g.k][0], g.k === "ph" ? dvPh(g.pi) : "", g.diff ? "คนละชื่อ" : "ชื่อเดียวกัน", g.A.map((x) => `${a(x.a)} (${x.n} รายการ)`).join(" | "), g.oc.length, g.days, g.oc.length ? +(Math.min(...g.oc.map((z) => z.g)) / 60).toFixed(1) : "", dvIso(g.all[0][0][1]), dvIso(g.all[g.all.length - 1][0][1])])) },
      { name: "ช่วงเวลาที่ใกล้กัน", rows: [["หลักฐาน", "บัญชี (1)", "วันเวลา (1)", "รายการ (1)", "ยอด (1)", "บัญชี (2)", "วันเวลา (2)", "รายการ (2)", "ยอด (2)", "ห่าง (นาที)", "ระยะ (ม.)", "เบอร์ / IP", "สถานที่"]].concat(G.flatMap((g) => g.oc.map((z) => [KD[g.k][0], a(z.a), dvIso(z.e1[1]), evS(z.e1), z.e1[4], a(z.b), dvIso(z.e2[1]), evS(z.e2), z.e2[4], +(z.g / 60).toFixed(1), g.k === "geo" ? Math.round((z.d || 0) * 1000) : "", g.k === "ph" ? dvPh(g.pi) : g.k === "ip" ? dvIp(z.ip) : "", g.k === "geo" ? plc(z) : ""]))) },
      { name: "ทุกรายการที่ใช้เทียบ", rows: [["หลักฐาน", "วันเวลา", "บัญชีที่ใช้เครื่อง", "รายการ", "ยอดเงิน", "เบอร์", "IP Address", "Latitude", "Longitude", "ตู้ / สถานที่"]].concat(G.flatMap((g) => g.all.map(([e, v]) => [KD[g.k][0], dvIso(e[1]), a(v), e[12] || evS(e), e[4], dvPh(e[7]), dvIp(e[8]), dvGeo(e) ? e[5] : "", dvGeo(e) ? e[6] : "", e[9] >= 0 ? nmP(dvPlace(e)) : ""]))) },
      { name: "หมายเหตุ", rows: [["หมายเหตุ"], ["เป็นข้อเท็จจริงจากคอลัมน์ หมายเลขโทรศัพท์ / IP Address / Latitude / Longitude ที่ธนาคารส่ง ยังไม่ใช่การระบุตัวผู้ใช้เครื่อง"], [`อินเทอร์เน็ตเดียวกัน / สถานที่เดียวกัน นับเมื่อห่างกันไม่เกิน ${P.T} นาที ; สถานที่ห่างไม่เกิน ${P.R} กม. ; ไม่นับ IP ที่มีผู้ใช้เกิน ${IPMAX} ราย`], ["รายการต่อเนื่องห่างไม่เกิน 60 นาที นับเป็น 1 ช่วงเวลา ; เบอร์เดียวกัน แสดงช่วงเวลาที่ห่างกันไม่เกิน 24 ชม."]] }])); },
  });
})();
