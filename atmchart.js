/* ชาร์ตตู้ ATM / สาขา ที่เอาเงินออก (ผู้ใช้สั่ง 14 ธ.ค. 69 "อีกชาร์ทก็แสดงสาขาตู้ atm สาขา ที่เอาเงินออก สร้างเป็นภาพให้ดูง่าย แสดงสัญลักษณ์อย่างชัดเจน")
   ใช้กรอบกลาง chartframe.js + กล่องบัญชีของ devshare.js ; ข้อมูล DB.dg.cash (devgeo.py) : 1 ครั้ง = รายการติดกันของบัญชีเดียว จุดเดียว ห่างไม่เกิน 10 นาที
   มุมมอง ตู้และสาขา (บัญชี → ตู้ / สาขา ; ตู้เดียวกันที่มากกว่า 1 ชื่อบัญชีใช้ = กล่องเหลือง อยู่บนสุด) / เส้นเวลา (ขนาดสัญลักษณ์ = ยอดเงิน)
   การใช้ตู้เดียวกันเป็นจุดให้ตรวจต่อ ไม่ใช่การระบุว่าเป็นคนเดียวกัน ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
(() => {
  if (typeof chf === "undefined" || !chf.acBox) return;
  const { T, R: RC, cut, two } = chf.tx, LS = "cib_atmch", D = () => DB.dg, E = (s) => esc(String(s == null ? "" : s)), OUT = "#B3261E", INN = "#1565C0";
  const P0 = { v: "g", d: "w", so: "a", off: [], tab: "sh", nmin: 3 }; let P = { ...P0 }; try { P = { ...P, ...JSON.parse(localStorage.getItem(LS) || "{}") }; } catch (e) { } P.x = {};
  const save = () => { try { const { x, ...o } = P; localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { } };
  const MT = { A: ["ตู้ ATM", "#1E88A8"], C: ["ตู้ฝาก-ถอน CDM", "#5E8C3A"], B: ["สาขาธนาคาร", "#8E5AA8"], E: ["จุดบริการ", "#A9772B"] };
  const M_ = (v) => M(v), rng = (a, b) => chf.rng(a, b);
  const SY = {
    A: (c) => `<rect x="-13" y="-14" width="26" height="28" rx="3" fill="#fff" stroke="${c}" stroke-width="2.200"/><rect x="-9" y="-10.500" width="18" height="8" rx="1.500" fill="${c}"/><path d="M-9 2h18" stroke="${c}" stroke-width="2.400"/><rect x="-6" y="2" width="12" height="9" rx="1" fill="#7CB98A"/><circle cx="0" cy="6.500" r="2" fill="#fff"/>`,
    C: (c) => `<rect x="-13" y="-14" width="26" height="28" rx="3" fill="#fff" stroke="${c}" stroke-width="2.200"/><rect x="-9" y="-10.500" width="18" height="7" rx="1.500" fill="${c}"/><path d="M-5 0v10M-8.200 6.500l3.200 3.500 3.200-3.500M5 10V0M1.800 3.500L5 0l3.200 3.500" fill="none" stroke="${c}" stroke-width="2"/>`,
    B: (c) => `<path d="M-14 -5L0 -14L14 -5z" fill="${c}"/><path d="M-14 13.500h28M-12 10h24" stroke="${c}" stroke-width="2.400"/><path d="M-9.500 -2.500v11M-3.200 -2.500v11M3.200 -2.500v11M9.500 -2.500v11" stroke="${c}" stroke-width="3"/>`,
    E: (c) => `<path d="M-13 -5l2.500-8.500h21L13 -5z" fill="${c}"/><path d="M-11 -4v17.500h22V-4" fill="#fff" stroke="${c}" stroke-width="2.200"/><rect x="-7" y="2" width="6" height="11.500" fill="${c}" opacity=".5"/><rect x="2" y="2" width="6" height="5" fill="${c}" opacity=".3"/>`,
  };
  chf.sym = SY;                                                           // สัญลักษณ์ตู้ / สาขา ใช้ร่วมกับ cashseq.js
  const sym = (k, x, y, z) => `<g transform="translate(${x},${y}) scale(${z || 1})">${SY[k](MT[k][1])}</g>`, symI = (k, w) => `<svg width="${w || 22}" height="${w || 22}" viewBox="-17 -17 34 34">${SY[k](MT[k][1])}</svg>`;

  /* c = [บัญชี, ออก, t0, t1, ยอด, รายการ, ชนิด, ชื่อ, รหัส, รหัสสาขา, teller, lat, lon, ยอดย่อย, วิธี, คู่โอน] */
  function atm() {
    const w = P.d === "w", C = D().cash.filter((c) => (w ? c[1] : !c[1] && !/เช็ค|ผ่านตู้ ATM/.test(c[14] || "") && !D().accs[c[0]].t1)), off = new Set(P.off), A = new Map(), all = new Map();
    for (const c of C) { const a = chf.accS(c[0]), k = (c[8] || "") + "|" + c[7]; all.set(a.id, a); if (off.has(a.acc)) continue;
      let g = A.get(a.id); if (!g) A.set(a.id, (g = { a, n: 0, v: 0, lo: c[2], hi: c[3], m: new Map() })); g.n++; g.v += c[4]; g.lo = Math.min(g.lo, c[2]); g.hi = Math.max(g.hi, c[3]);
      let m = g.m.get(k); if (!m) g.m.set(k, (m = { k, t: MT[c[6]] ? c[6] : "A", nm: chf.nmP(c[7]) || "ไม่ระบุสถานที่", code: c[8], n: 0, v: 0, lo: c[2], hi: c[3], L: [] })); m.n++; m.v += c[4]; m.lo = Math.min(m.lo, c[2]); m.hi = Math.max(m.hi, c[3]); m.L.push(c); }
    const G = [...A.values()].sort((x, y) => y.v - x.v), S = new Map();
    G.forEach((g) => { g.M = [...g.m.values()].sort((x, y) => (P.so === "d" ? x.lo - y.lo : P.so === "n" ? y.n - x.n || y.v - x.v : y.v - x.v)); g.M.forEach((m) => { if (m.nm === "ไม่ระบุสถานที่" || m.nm === "ATM") return; let s = S.get(m.k); if (!s) S.set(m.k, (s = { k: m.k, t: m.t, nm: m.nm, code: m.code, by: [] })); s.by.push([g, m]); }); });
    const SH = [...S.values()].filter((s) => s.by.length > 1); SH.forEach((s) => { s.diff = s.by.some(([g]) => !chf.sameNm(g.a, s.by[0][0].a)); s.by.forEach(([g, m]) => { m.sh = s.by.filter((x) => x[0] !== g).map((x) => x[0].a); }); });
    return { G, SH: SH.sort((a, b) => b.diff - a.diff || b.by.length - a.by.length), all: [...all.values()], n: G.reduce((t, g) => t + g.n, 0), v: G.reduce((t, g) => t + g.v, 0), pl: new Set(G.flatMap((g) => [...g.m.keys()])).size };
  }
  /* แท็บย่อย (ผู้ใช้สั่ง 17 ธ.ค. 69 "เปลี่ยนเป็นแท็บย่อยกรองอีกที ไม่ใช่ให้ดูข้อมูลยาวๆ") : จุดที่ใช้ร่วมกันก่อน แล้วรายบัญชีทีละแท็บ */
  const tabOf = (Z) => (P.tab === "near" ? "near" : P.tab === "sh" && Z.SH.some((s) => s.diff) ? "sh" : Z.G.some((g) => g.a.id === P.tab) ? P.tab : Z.SH.some((s) => s.diff) ? "sh" : (Z.G[0] && Z.G[0].a.id) || "sh");
  const tabs = (Z) => { const t = tabOf(Z), n = Z.SH.filter((s) => s.diff).length; return `<div class="attabs">${n ? `<button type="button" class="chip sm${t === "sh" ? " on" : ""}" data-att="sh">ใช้ร่วมกัน ${fmt0(n)} แห่ง</button>` : ""}<button type="button" class="chip sm${t === "near" ? " on" : ""}" data-att="near">ย่านเดียวกัน ${fmt0(nearA().length)} ย่าน</button>${Z.G.map((g) => `<button type="button" class="chip sm${t === g.a.id ? " on" : ""}" data-att="${E(g.a.id)}" title="${E(g.a.name)}">${E(cut(g.a.name.replace(/^(นางสาว|น\.ส\.|นาย|นาง|บจก\.|บริษัท)\s*/, ""), 120, 12))} <small>${fmt0(g.n)}</small></button>`).join("")}</div>`; };
  /* ย่านเดียวกัน (ผู้ใช้สั่ง 17 ธ.ค. 69 "วิเคราะห์ว่าใครน่าจะอยู่ในระแวกใกล้เคียงกัน ทำเป็นภาพชาร์ต") :
     จุดที่มีพิกัด = ตู้ / สาขาที่ทำรายการเงินสด (DB.dg.cash) + พิกัดเครื่องของเจ้าของบัญชีตอนใช้แอป (DB.dg.ev ฝั่งผู้ถือบัญชี) ;
     ย่าน = ช่องตาราง GR องศา (~2.5 กม.) ที่มีมากกว่า 1 ชื่อบัญชี — เป็นจุดให้ตรวจต่อ ไม่ใช่การระบุว่าอยู่ด้วยกัน */
  const GR = 0.025; let NA = null;
  function nearA() {
    const off = new Set(P.off), sig = DB.made + "|" + P.off.join(","); if (NA && NA.sig === sig) return NA.L; const A = new Map();
    const add = (ai, la, lo, t, k, nm, c) => { if (!la || !lo || Math.abs(la) < 1) return; const a = chf.accS(ai); if (off.has(a.acc)) return; const key = Math.round(la / GR) + "," + Math.round(lo / GR); let z = A.get(key); if (!z) A.set(key, (z = { key, la: 0, lo: 0, n: 0, P: new Map(), nm: new Map(), C: [] })); z.la += la; z.lo += lo; z.n++; if (nm) z.nm.set(nm, (z.nm.get(nm) || 0) + 1); if (c) z.C.push(c);
      let p = z.P.get(a.id); if (!p) z.P.set(a.id, (p = { a, atm: 0, app: 0, lo: t, hi: t })); p[k]++; p.lo = Math.min(p.lo, t); p.hi = Math.max(p.hi, t); };
    for (const c of D().cash) add(c[0], c[11], c[12], c[2], "atm", chf.nmP(c[7]) || "", c);
    for (const e of D().ev || []) if (e[2] === 1) add(e[0], e[5], e[6], e[1], "app", "", null);
    const L = [...A.values()].map((z) => { const ps = [...z.P.values()], nms = []; ps.forEach((p) => { if (!nms.some((q) => chf.sameNm(q.a, p.a))) nms.push(p); }); return { ...z, la: z.la / z.n, lo: z.lo / z.n, ps: ps.sort((x, y) => y.atm + y.app - x.atm - x.app), np: nms.length, lab: [...z.nm.entries()].sort((x, y) => y[1] - x[1]).map((x) => x[0])[0] || "" }; })
      .filter((z) => z.np > 1).sort((x, y) => y.np - x.np || y.n - x.n);
    NA = { sig, L }; return L;
  }
  function drN(W, N) {
    const A0 = nearA(), L = A0.filter((z) => z.np >= (P.nmin || 2)); if (!A0.length) return chf.svg(Math.max(330, W), 60, [T(12, 34, "ไม่พบย่านที่มีมากกว่า 1 ชื่อบัญชี", { f: 13 })]);
    const w = N ? Math.max(330, W) : Math.max(840, W), BH = 60, o = []; let y = 4;
    /* สรุปคู่บุคคล : ย่านที่ทั้งสองคนเคยทำรายการ / ใช้แอป (นับทุกย่าน ไม่ขึ้นกับตัวกรองจำนวนชื่อ) */
    const PR = new Map(); A0.forEach((z) => { const U = []; z.ps.forEach((p) => { if (!U.some((q) => chf.sameNm(q.a, p.a))) U.push(p); }); for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) { const [a, b] = [U[i], U[j]].sort((x, y) => (x.a.name < y.a.name ? -1 : 1)), k = a.a.id + "|" + b.a.id; let e = PR.get(k); if (!e) PR.set(k, (e = { a: a.a, b: b.a, n: 0, ap: 0 })); e.n++; if (a.app && b.app) e.ap++; } });
    const PS = [...PR.values()].sort((x, y) => y.ap - x.ap || y.n - x.n).slice(0, N ? 10 : 12), mxn = Math.max(1, ...PS.map((e) => e.n)), sn = (a) => cut(a.name.replace(/^(นางสาว|น\.ส\.|นาย|นาง|บจก\.|บริษัท)\s*/, ""), N ? 120 : 190, 12.5);
    o.push(`${RC(0, y, w, 28, "#0B3B66", "", { r: 7 })}${T(12, y + 19, `ใครอยู่ย่านเดียวกันบ่อยที่สุด (รัศมีราว 2.5 กม.) · ${fmt0(PR.size)} คู่`, { f: 13, b: 1, c: "#fff" })}`); y += 36;
    PS.forEach((e) => { const bx = N ? 12 : 470, bw = w - bx - 120; if (N) { o.push(T(12, y + 14, `${sn(e.a)} ⇄ ${sn(e.b)}`, { f: 12.5, b: 1 })); y += 20; } else { o.push(`<circle cx="18" cy="${y + 10}" r="6" fill="${e.a.col}"/>`, T(30, y + 15, sn(e.a), { f: 12.5, b: 1 }), T(232, y + 15, "⇄", { f: 13, c: "#6E6E73" }), `<circle cx="256" cy="${y + 10}" r="6" fill="${e.b.col}"/>`, T(268, y + 15, sn(e.b), { f: 12.5, b: 1 })); }
      o.push(`<rect x="${bx}" y="${y + 3}" width="${Math.max(4, bw * e.n / mxn)}" height="14" rx="4" fill="#5B8FC9"/><rect x="${bx}" y="${y + 3}" width="${Math.max(e.ap ? 4 : 0, bw * e.ap / mxn)}" height="14" rx="4" fill="#0B3B66"/>`, T(bx + Math.max(4, bw * e.n / mxn) + 8, y + 15, `${fmt0(e.n)} ย่าน${e.ap ? ` · ใช้แอปทั้งคู่ ${fmt0(e.ap)}` : ""}`, { f: 12, b: 1, c: "#0B3B66" })); y += 26; });
    o.push(T(12, y + 10, "แท่งเข้ม = ย่านที่ทั้งสองคนใช้แอปจากโทรศัพท์ (พิกัดเครื่อง) · แท่งอ่อน = รวมตู้ / สาขาที่ทำรายการเงินสด — เป็นจุดให้ตรวจต่อ ไม่ใช่การยืนยันว่าอยู่ด้วยกัน", { f: 11, c: "#6E6E73" })); y += 28;
    const NL = P.nlim || 15, LS_ = L.slice(0, NL);
    o.push(`${RC(0, y, w, 28, "#E8F1FB", "", { r: 7 })}${T(12, y + 19, `ย่านที่มีอย่างน้อย ${P.nmin || 2} ชื่อ · ${fmt0(L.length)} ย่าน (แสดง ${fmt0(LS_.length)}) · กดย่าน = รายการเงินสดในย่าน`, { f: 13, b: 1, c: "#0B3B66" })}`); y += 38;
    LS_.forEach((z) => { const zi = A0.indexOf(z); const n = z.ps.length, sub = (p) => [p.atm ? `ตู้/สาขา ${fmt0(p.atm)} ครั้ง` : "", p.app ? `ใช้แอป ${fmt0(p.app)} ครั้ง` : "", rng(p.lo, p.hi)].filter(Boolean).join(" · "), lab = z.lab || `พิกัด ${z.la.toFixed(3)}, ${z.lo.toFixed(3)}`, go = "n:" + zi;
      const head = (x, yy, ww) => `<g data-go="${go}"><title>${E(lab)} — กด = รายการเงินสดในย่าน</title>${RC(x, yy, ww, 64, "#fff", "#5B8FC9", { sw: 1.8 })}<g transform="translate(${x + 24},${yy + 32})"><path d="M0 -13c-6 0-10 4.500-10 10 0 7.500 10 17 10 17s10-9.500 10-17c0-5.500-4-10-10-10z" fill="#1565C0"/><circle cx="0" cy="-3" r="3.800" fill="#fff"/></g>${two(lab, ww - 54, 12, 1).map((s_, i) => T(x + 47, yy + 18 + i * 14.5, s_, { f: 12, b: 1 })).join("")}${T(x + 47, yy + 52, `${fmt0(z.np)} ชื่อ · ${fmt0(n)} บัญชี · ${fmt0(z.n)} ครั้ง`, { f: 11.5, c: "#1565C0", b: 1 })}</g>`;
      if (N) { const H = 64 + 16 + n * (BH + 8) + 6; o.push(RC(0, y, w, H, "#F5F9FE", "#CFE0F3"), head(8, y + 8, w - 16)); z.ps.forEach((p, i) => { const by = y + 64 + 18 + i * (BH + 8); o.push(`<path d="M${20 + i * 5} ${y + 72}V${by + BH / 2}H40" fill="none" stroke="${p.a.col}" stroke-width="2.200"/>`, chf.acBox(40, by, w - 50, BH, p.a, sub(p), "a:" + p.a.id)); }); y += H + 10; return; }
      const H = Math.max(64, n * (BH + 8) - 8) + 18, my = y + H / 2, b0 = my - (n * (BH + 8) - 8) / 2, mw = 340, bx = 12 + mw + 90, bw = Math.min(380, w - bx - 12); o.push(RC(0, y, w, H, "#F5F9FE", "#CFE0F3"), head(12, my - 32, mw));
      z.ps.forEach((p, i) => { const cy = b0 + i * (BH + 8) + BH / 2, py = my + (i - (n - 1) / 2) * 10, vx = 12 + mw + 36 + (i < n / 2 ? i : n - 1 - i) * 8; o.push(`<path d="M${12 + mw} ${py}H${vx}V${cy}H${bx}" fill="none" stroke="${p.a.col}" stroke-width="2.400"/>`, chf.acBox(bx, cy - BH / 2, bw, BH, p.a, sub(p), "a:" + p.a.id)); });
      y += H + 10; });
    if (L.length > NL) { o.push(`<g data-go="nm:more">${RC(0, y, w, 40, "#F4F7FA", "#90A4AE", { d: "5 3" })}${T(16, y + 25, `＋ แสดงอีก ${fmt0(Math.min(15, L.length - NL))} ย่าน (เหลือ ${fmt0(L.length - NL)})`, { f: 13, b: 1, c: "#0A66C2" })}</g>`); y += 48; }
    return chf.svg(w, y, o);
  }
  const CH = 64;
  function card(x, y, w, m, go) {                                        // กล่องตู้ / สาขา : สัญลักษณ์ · ชื่อ · ยอด ครั้ง · ช่วงวันที่
    const L = two(m.nm, w - 54, 12, 1), sh = m.sh && m.sh.length, b = L.length > 1, y0 = b ? 16 : 21;
    return `<g data-go="${go}"><title>${E(m.nm + (m.code ? " (" + m.code + ")" : ""))}</title>${RC(x, y, w, CH, sh ? "#FFF6D6" : "#fff", sh ? "#E0A800" : "#CBD5DF", { sw: sh ? 2.2 : 1.3 })}${sym(m.t, x + 24, y + CH / 2, 1)}${L.map((s, i) => T(x + 47, y + y0 + i * 14.5, s, { f: 12, b: 1 })).join("")}${T(x + 47, y + (b ? 46 : 39), `${M_(m.v)} · ${fmt0(m.n)} ครั้ง`, { f: 12, b: 1, c: P.d === "w" ? OUT : INN })}${T(x + 47, y + (b ? 59.5 : 55), cut(rng(m.lo, m.hi), w - 54 - (sh ? 70 : 0), 10.5), { f: 10.5, c: "#5B6B7C" })}${sh ? `${RC(x + w - 72, y + CH - 19, 66, 15, "#B98300", "", { r: 7 })}${T(x + w - 39, y + CH - 8, "ใช้ร่วมกัน", { f: 10, b: 1, c: "#fff", a: "middle" })}` : ""}</g>`;
  }
  const key = (s) => encodeURIComponent(s).replace(/:/g, "%3A");
  function drG(W, N) {
    const Z = atm(); if (!Z.G.length) return ""; const w = N ? Math.max(330, W) : Math.max(840, W), LW = 256, gx = N ? 22 : LW + 54, cw0 = N ? 290 : 238, nc = Math.max(1, Math.floor((w - gx - 4 + 10) / (cw0 + 10))), cw = (w - gx - 4 - (nc - 1) * 10) / nc, BH = 60, o = []; let y = 4;
    const TB = tabOf(Z), SH = TB === "sh" ? Z.SH.filter((s) => s.diff) : []; if (SH.length) {
      o.push(`${RC(0, y, w, 28, "#FFD403", "", { r: 7 })}${T(12, y + 19, `จุดเดียวกัน ที่มากกว่า 1 ชื่อบัญชีใช้  ·  ${SH.length} แห่ง`, { f: 13.5, b: 1, c: "#00264D" })}`); y += 36;
      for (const s of SH) { const n = s.by.length, ms = s.by.map((x) => x[1]), m0 = { ...s, n: ms.reduce((t, m) => t + m.n, 0), v: ms.reduce((t, m) => t + m.v, 0), lo: Math.min(...ms.map((m) => m.lo)), hi: Math.max(...ms.map((m) => m.hi)) }, go = "s:" + key(s.k), sub = (m) => `${M_(m.v)} · ${fmt0(m.n)} ครั้ง · ${rng(m.lo, m.hi)}`;
        if (N) { const H = CH + 16 + n * (BH + 8) + 6; o.push(RC(0, y, w, H, "#FFFDF4", "#EBD9A0"), card(8, y + 8, w - 16, m0, go)); s.by.forEach(([g, m], i) => { const by = y + CH + 18 + i * (BH + 8); o.push(`<path d="M${20 + i * 5} ${y + CH + 8}V${by + BH / 2}H40" fill="none" stroke="${g.a.col}" stroke-width="2.2"/>`, chf.acBox(40, by, w - 50, BH, g.a, sub(m), `m:${g.a.id}:${key(m.k)}`)); }); y += H + 10; continue; }
        const H = Math.max(CH, n * (BH + 8) - 8) + 18, my = y + H / 2, b0 = my - (n * (BH + 8) - 8) / 2, mw = 340, bx = 12 + mw + 90, bw = Math.min(380, w - bx - 12); o.push(RC(0, y, w, H, "#FFFDF4", "#EBD9A0"), card(12, my - CH / 2, mw, m0, go));
        s.by.forEach(([g, m], i) => { const cy = b0 + i * (BH + 8) + BH / 2, py = my + (i - (n - 1) / 2) * 12, vx = 12 + mw + 36 + (i < n / 2 ? i : n - 1 - i) * 8; o.push(`<path d="M${12 + mw} ${py}H${vx}V${cy}H${bx}" fill="none" stroke="${g.a.col}" stroke-width="2.4"/>`, chf.acBox(bx, cy - BH / 2, bw, BH, g.a, sub(m), `m:${g.a.id}:${key(m.k)}`)); }); y += H + 10; }
      y += 8; }
    for (const g of (TB === "sh" ? [] : Z.G.filter((v) => v.a.id === TB))) {
      const ex = 1, cap = N ? 4 : nc * 2 - 1, full = ex || g.M.length <= cap + 1, L = full ? g.M : g.M.slice(0, cap), rest = full ? [] : g.M.slice(cap), btn = rest.length || (ex && g.M.length > cap + 1) ? 1 : 0, cells = L.length + btn, nr = Math.ceil(cells / nc), gy = N ? y + BH + 10 : y, H = nr * (CH + 10) - 10, c = g.a.col, ys = Array.from({ length: nr }, (_, i) => gy + i * (CH + 10) + CH / 2);
      const hy = N ? y : nr === 1 ? ys[0] - BH / 2 : ys[0] - BH / 2, hm = hy + BH / 2, sx = N ? 9 : LW + 26;
      o.push(`<path d="${N ? `M${sx} ${y + BH}V${ys[nr - 1]}` : `M${LW} ${hm}H${sx}${nr > 1 ? `M${sx} ${ys[0]}V${ys[nr - 1]}` : ""}`}${ys.map((v) => `M${sx} ${v}H${gx}`).join("")}${ys.map((v, r) => Array.from({ length: Math.max(0, Math.min(nc, cells - r * nc) - 1) }, (_, i) => `M${gx + (i + 1) * (cw + 10) - 10} ${v}h10`).join("")).join("")}" fill="none" stroke="${c}" stroke-width="2.2"/>`);
      o.push(chf.acBox(0, hy, N ? w - 2 : LW, BH, g.a, `${P.d === "w" ? "ถอน" : "เข้า"} ${M_(g.v)} · ${fmt0(g.n)} ครั้ง · ${fmt0(g.M.length)} แห่ง`, "a:" + g.a.id)); const at = (i) => [gx + (i % nc) * (cw + 10), gy + Math.floor(i / nc) * (CH + 10)];
      L.forEach((m, i) => { const [X, Y] = at(i); o.push(card(X, Y, cw, m, `m:${g.a.id}:${key(m.k)}`)); });
      if (btn) { const [X, Y] = at(L.length); o.push(`<g data-go="x:${g.a.id}">${RC(X, Y, cw, CH, "#F4F7FA", "#90A4AE", { d: "5 3" })}${rest.length ? T(X + 14, Y + 28, `＋ อีก ${fmt0(rest.length)} แห่ง`, { f: 13, b: 1, c: "#0A66C2" }) + T(X + 14, Y + 47, `${M_(rest.reduce((t, m) => t + m.v, 0))} · ${fmt0(rest.reduce((t, m) => t + m.n, 0))} ครั้ง`, { f: 12, c: "#4A5A6A" }) : T(X + 14, Y + 37, "− ย่อ", { f: 13, b: 1, c: "#0A66C2" })}</g>`); }
      y = Math.max(gy + H, hy + BH) + 24; }
    return chf.svg(w, y, o);
  }
  function drT(W, N) {
    const Z = atm(); if (!Z.G.length) return ""; const w = Math.max(N ? 330 : 900, W), LW = N ? 0 : 268, x0 = N ? 22 : LW + 26, x1 = w - 34, lo = Math.min(...Z.G.map((g) => g.lo)) - 86400 * 15, hi = Math.max(...Z.G.map((g) => g.hi)) + 86400 * 15, ax = chf.axis(lo, hi, x0, x1, N), RH = N ? 152 : 104, top = 30, H = top + Z.G.length * RH + 8, o = [], sh = new Set(Z.SH.filter((s) => s.diff).map((s) => s.k));
    const bins = Z.G.map((g) => chf.bins(g.M.flatMap((m) => m.L.map((c) => ({ c, m }))).sort((p, q) => p.c[2] - q.c[2]), (p) => ax.sc(p.c[2]), N ? 16 : 13)), sv = (v) => v.reduce((s, p) => s + p.c[4], 0), mx = Math.max(...bins.flatMap((b) => b.map(sv)));
    Z.G.forEach((g, i) => { if (i % 2) o.push(`<rect x="0" y="${top + i * RH}" width="${w}" height="${RH}" fill="#F7F9FB"/>`); }); o.push(chf.axisSvg(ax, top, H));
    Z.G.forEach((g, i) => { const y = top + i * RH, cy = y + (N ? 104 : RH / 2 - 4); o.push(chf.acBox(2, N ? y + 4 : y + RH / 2 - 30, N ? w - 6 : LW - 6, 60, g.a, `${P.d === "w" ? "ถอน" : "เข้า"} ${M_(g.v)} · ${fmt0(g.n)} ครั้ง`, "a:" + g.a.id), `<path d="M${x0} ${cy}H${x1}" stroke="#C9D3DD"/>`); let last = -99;
      for (const v of bins[i]) { const V = sv(v), big = v.slice().sort((p, q) => q.c[4] - p.c[4])[0].m, x = v.reduce((s, p) => s + ax.sc(p.c[2]), 0) / v.length, z = 0.4 + 0.85 * Math.sqrt(V / Math.max(mx, 1)), hit = v.some((p) => sh.has(p.m.k)), a = v[0].c[2], b = v[v.length - 1].c[2], t = M_(V), tw = chf.tx.wd(t, 10.5, 1) / 2; o.push(`<g data-go="d:${g.a.id}:${a}:${b}"><title>${E(`${rng(a, b)} · ${v.length} ครั้ง · ${dvB(V)} บาท · ${big.nm}`)}</title>${hit ? `<circle cx="${x.toFixed(1)}" cy="${cy}" r="${(19 * z + 4).toFixed(1)}" fill="#FFF1B8" stroke="#E0A800" stroke-width="2"/>` : ""}${sym(big.t, x.toFixed(1), cy, z.toFixed(2))}${V >= mx * 0.12 && x - tw > last + 4 ? ((last = x + tw), T(x.toFixed(1), y + RH - (N ? 10 : 12), t, { f: 10.5, b: 1, c: P.d === "w" ? OUT : INN, a: "middle" })) : ""}</g>`); } });
    return chf.svg(w, H, o);
  }
  function list(t, L) {
    openModal(`<div class="modal-h"><h3>${E(t)}</h3><button class="ibx" data-x1 title="ปิด" aria-label="ปิด">✕</button></div><div id="dcO"></div>`, "wide xw"); $("#modalBox").onclick = (e) => { if (e.target.closest("[data-x1]")) $("#modal").hidden = true; };
    xtMount($("#dcO"), { id: "dcat", title: "รายการเงินสด", rows: L.slice(), sort0: [[0, 1]], lims: [100, 500, 0], xl: ["รายการเงินสด", t], cols: [["วันเวลา", (c) => dvIso(c[2]), "d", (c) => `<span class="nw">${E(dvDT(c[2]))}</span>`], ["บัญชี", (c) => dvAccL(c[0], 1), "t"], ["รายการ", (c) => c[14] || "", "t"], ["ยอดเงิน", (c) => c[4], "a", (c) => `<span class="${c[1] ? "amt-out" : "amt-in"}">${dvB(c[4])}</span>${c[5] > 1 ? `<br><small class="muted">${c[5]} รายการ : ${c[13].map((x) => fmt0(x)).join(" + ")}</small>` : ""}`], ["ชนิด", (c) => (MT[c[6]] || ["อื่น ๆ"])[0], "t", (c) => (MT[c[6]] ? `<span class="nw">${symI(c[6], 20)} ${MT[c[6]][0]}</span>` : "อื่น ๆ")], ["สถานที่", (c) => chf.nmP(c[7]), "t"], ["รหัสตู้ / สาขา", (c) => c[8] || c[9] || "", "t"]] });
  }
  const THA = `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/><circle cx="17" cy="32" r="9" fill="#FBE3D6" stroke="#D98E68" stroke-width="1.600"/><path d="M26 32h10M36 15v34M36 15h8M36 32h8M36 49h8" stroke="#D98E68" fill="none"/>${[15, 32, 49].map((y, i) => `<g transform="translate(54,${y}) scale(.42)">${SY[i === 1 ? "B" : "A"](MT[i === 1 ? "B" : "A"][1])}</g><path d="M64 ${y - 2}h30M64 ${y + 3}h18" stroke="#9AA8B5" stroke-width="1.600"/>`).join("")}</svg>`;
  const THB = `<svg viewBox="0 0 104 64"><rect width="104" height="64" rx="7" fill="#EEF2F6"/>${[20, 45].map((y, i) => `<path d="M8 ${y}h88" stroke="#B8C4D0"/>${[[20, 0.34, "A"], [44, 0.6, "B"], [72, 0.4, "A"], [88, 0.3, "A"]].slice(i, i + 3).map(([x, z, k]) => `<g transform="translate(${x},${y}) scale(${z})">${SY[k](MT[k][1])}</g>`).join("")}`).join("")}</svg>`;

  window.atmChart = (host) => chf.mount(host, {
    id: "atm", title: "ตู้ ATM และสาขาที่เอาเงินออก", sec: "kind",
    info: "ตู้ / สาขา ตามที่ธนาคารบันทึกใน statement ของทุกบัญชีที่มี statement · 1 ครั้ง = รายการติดกันของบัญชีเดียว จุดเดียว ห่างไม่เกิน 10 นาที · กล่องเหลือง = ตู้หรือสาขาเดียวกันที่มากกว่า 1 บัญชีใช้ · การใช้ตู้เดียวกันเป็นจุดให้ตรวจต่อ ยังไม่ใช่การระบุว่าเป็นคนเดียวกัน",
    head: () => (P.v !== "t" ? tabs(atm()) + (tabOf(atm()) === "near" ? `<span class="attabs">${[2, 3, 4].map((k) => `<button type="button" class="chip sm${(P.nmin || 2) === k ? " on" : ""}" data-atn="${k}">อย่างน้อย ${k} ชื่อ</button>`).join("")}</span>` : "") : ""),
    mid: () => { const Z = atm(); return `<span>${P.d === "w" ? "ถอนเงินสด" : "เงินสดเข้า"} <b>${fmt0(Z.n)}</b> ครั้ง · <b>${M_(Z.v)}</b> บาท · <b>${fmt0(Z.pl)}</b> แห่ง</span>`; },
    secs: () => { const Z = atm(); return [
      ["kind", "รายการที่แสดง", "#D9663B", P.d === "w" ? "ถอนเงินสด" : "เงินสดเข้า", chf.gp(chf.sg("ทิศทาง", [["ถอนออก", P.d === "w", 'data-atd="w"'], ["เงินสดเข้า", P.d !== "w", 'data-atd="d"']]) + chf.sg("เรียงตู้ตาม", [["ยอดเงิน", P.so === "a", 'data-ats="a"'], ["ครั้ง", P.so === "n", 'data-ats="n"'], ["วันที่", P.so === "d", 'data-ats="d"']])), "dvcash"],
      ["view", "มุมมอง", "#5E5CE6", P.v === "t" ? "เส้นเวลา" : "ตู้และสาขา", chf.thumbs([[P.v !== "t", 'data-atv="g"', THA, "ตู้และสาขา", "บัญชี → ตู้ / สาขา"], [P.v === "t", 'data-atv="t"', THB, "เส้นเวลา", "ใหญ่ = ยอดมาก"]])],
      ["who", "บัญชีที่แสดง", "#0A84FF", P.off.length ? `ซ่อน ${P.off.length}` : "ทุกบัญชี", chf.accSw(Z.all, P.off, "data-ata"), "sel"],
      ["disp", "การแสดงผล", "#8E8E93", "", chf.gp(chf.sw("ตัวเลขแบบย่อ (k / m)", PREF.money === "m", "data-chmo") + chf.row("exp", "แสดงตู้และสาขาทั้งหมด", 'data-atx="1"') + chf.row("up", "ย่อเหลือรายการแรก ๆ", 'data-atx="0"') + chf.row("wide", "ผังพอดีความกว้าง", 'data-cz="w"'))],
      ["leg", "สีและสัญลักษณ์", "#30B0C7", "", chf.gp(Object.keys(MT).map((k) => chf.lg(symI(k), MT[k][0])).join("") + chf.lg('<b class="bqsq" style="background:#FFF1B8;outline:2px solid #E0A800"></b>', "มากกว่า 1 บัญชีใช้ร่วมกัน") + chf.lg('<b class="bqsq" style="background:#D98E68"></b>', "สีกล่อง / เส้น = เจ้าของบัญชี"), 1)]]; },
    draw: (w, n) => (P.v === "t" ? drT(w, n) : tabOf(atm()) === "near" ? drN(w, n) : drG(w, n)),
    foot: () => "กดตู้ / สาขา = ทุกรายการ · กล่องเหลือง = ใช้ร่วมกันมากกว่า 1 บัญชี",
    more: () => false, expand: (on) => { P.x = on ? Object.fromEntries(atm().G.map((g) => [g.a.id, 1])) : {}; },
    click: (q) => { let x; const r = () => { save(); chf.redraw("atm"); return true; };
      if ((x = q("[data-att]"))) { P.tab = x.dataset.att; P.nlim = 15; return r(); }
      if ((x = q("[data-atn]"))) { P.nmin = +x.dataset.atn; P.nlim = 15; return r(); }
      if ((x = q('[data-go="nm:more"]'))) { P.nlim = (P.nlim || 15) + 15; return r(); }
      if ((x = q("[data-atd]"))) { P.d = x.dataset.atd; P.x = {}; return r(); } if ((x = q("[data-ats]"))) { P.so = x.dataset.ats; return r(); } if ((x = q("[data-atv]"))) { P.v = x.dataset.atv; return r(); } if ((x = q("[data-ata]"))) { const a = x.dataset.ata; P.off = P.off.includes(a) ? P.off.filter((v) => v !== a) : P.off.concat(a); return r(); } if ((x = q("[data-atx]"))) { P.x = x.dataset.atx === "1" ? Object.fromEntries(atm().G.map((g) => [g.a.id, 1])) : {}; return r(); }
      if ((x = q("[data-go^=\"n:\"]"))) { const z = nearA()[+x.dataset.go.slice(2)]; if (z) { if (z.C.length) list(`ย่าน ${z.lab || "ไม่ระบุชื่อ"} — รายการเงินสดในย่าน`, z.C); else toast("ย่านนี้มีเฉพาะพิกัดจากการใช้แอป — ดูรายละเอียดที่หน้า ผู้ถือบัญชี › แผนที่"); } return true; }
      if ((x = q("[data-go]"))) { const [k, a, b, c] = x.dataset.go.split(":"), Z = atm(), g = Z.G.find((v) => v.a.id === a), all = (u) => u.M.flatMap((m) => m.L); if (k === "x") { if (P.x[a]) delete P.x[a]; else P.x[a] = 1; return r(); } if (k === "m" && g) { const m = g.m.get(decodeURIComponent(b)); if (m) list(`${m.nm} — ${g.a.name}`, m.L); } else if (k === "s") { const s = Z.SH.find((v) => v.k === decodeURIComponent(a)); if (s) list(s.nm, s.by.flatMap((v) => v[1].L)); } else if (k === "d" && g) list(`${g.a.name} ${rng(+b, +c)}`, all(g).filter((v) => v[2] >= +b && v[2] <= +c)); else if (k === "a" && g) list(g.a.name, all(g)); return true; } return false; },
    reset: () => { P = { ...P0, off: [], x: {} }; try { localStorage.removeItem(LS); } catch (e) { } },
    file: (ext) => fName([P.d === "w" ? "ตู้ ATM และสาขาที่ถอนเงินสด" : "ตู้และสาขาที่เงินสดเข้า", P.v === "t" ? "เส้นเวลา" : ""], ext),
    xls: () => { const Z = atm(); download2(fName([P.d === "w" ? "ตู้ ATM และสาขาที่ถอนเงินสด" : "ตู้และสาขาที่เงินสดเข้า"], "xlsx"), xlsxBook([
      { name: "สรุปรายตู้-สาขา", rows: [["บัญชี", "ชนิด", "สถานที่", "รหัส", "ครั้ง", "ยอดเงิน", "ครั้งแรก", "ล่าสุด", "บัญชีอื่นที่ใช้จุดเดียวกัน"]].concat(Z.G.flatMap((g) => g.M.map((m) => [`${g.a.name} ${g.a.bank} ${g.a.acc}`, MT[m.t][0], m.nm, m.code || "", m.n, m.v, dvIso(m.lo), dvIso(m.hi), (m.sh || []).map((a) => `${a.name} ${a.bank} ${a.acc}`).join(" | ")]))) },
      { name: "ทุกครั้ง", rows: [["วันเวลา", "บัญชี", "รายการ", "ยอดเงิน", "จำนวนรายการ", "ชนิด", "สถานที่", "รหัส"]].concat(Z.G.flatMap((g) => g.M.flatMap((m) => m.L)).sort((a, b) => a[2] - b[2]).map((c) => [dvIso(c[2]), dvAccL(c[0], 1), c[14] || "", c[4], c[5], (MT[c[6]] || ["อื่น ๆ"])[0], chf.nmP(c[7]), c[8] || ""])) }])); },
  });
  const st = document.createElement("style"); st.textContent = ".attabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px;max-width:100%;scrollbar-width:thin}.attabs .chip{flex:none;white-space:nowrap}.attabs small{opacity:.7;margin-left:3px}"; document.head.appendChild(st);
})();
