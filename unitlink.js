/* จุดเชื่อม 2 หน่วย (ส่วนวิเคราะห์ DSI ช่วง 3 ; ผู้ใช้เลือกแบบ ก 16 ธ.ค. 69) — ทำงานเมื่อมี DB.units ที่มีโหมดรวม
   ฝั่ง "หน่วยอื่น" = บัญชีที่หน่วยนั้นส่ง statement (DB.units.acc) + บัญชีหลักของหน่วย (list[].main) ; ฝั่ง "หน่วยเริ่มต้น" = บัญชีที่มี statement ที่เหลือ
   ① เงินข้ามฝั่งโดยตรง : รายการระหว่างบัญชีที่มี statement คนละฝั่ง ; คู่ที่เห็นจาก statement ทั้ง 2 ฝั่ง ใช้ยอดฝั่งที่มากกว่า (ไม่นับซ้ำ)
   ② บัญชีที่ทำรายการกับทั้ง 2 ฝั่ง : คู่โอนที่ยังไม่มี statement (เลขบัญชีเต็ม) ปรากฏใน statement ของทั้ง 2 ฝั่ง ; ไม่นับร้านค้า / ตัวกลางชำระเงิน (DB.hub) / เงินสด / เงินบริจาค
   ③ อุปกรณ์ / อินเทอร์เน็ต / สถานที่ร่วม : ผลของหน้า ผู้ถือบัญชี (devshare.js chf.devGroups) เฉพาะกลุ่มที่มีบัญชีทั้ง 2 ฝั่ง
   ต้องเปิดในโหมดรวม (ข้อมูลทั้ง 2 ฝั่ง) ; เป็นข้อเท็จจริงทางบัญชี ไม่ใช่การสรุปบทบาท ; ห้ามเขียนชื่อหน่วย / คดี / บุคคลในไฟล์นี้ */
(() => {
  if (typeof chf === "undefined" || typeof TABS === "undefined") return;
  const U = () => (typeof DB !== "undefined" && DB && DB.units) || null;
  const ALL = () => { const u = U(); return u && u.list.find((x) => x.all); };
  const OTH = () => { const u = U(); return u && u.list.find((x) => !x.def && !x.all); };
  const DEF = () => { const u = U(); return u && (u.list.find((x) => x.def) || u.list[0]); };
  const ok = () => !!(ALL() && OTH());
  const isAll = () => ok() && U().cur === ALL().id;
  if (!TABS.some((t) => t[0] === "ulink")) TABS.splice(Math.max(0, TABS.findIndex((t) => t[0] === "net") + 1) || TABS.length, 0, ["ulink", "จุดเชื่อม 2 หน่วย", "net"]);
  if (typeof GROUPS !== "undefined") { const g = GROUPS.find((x) => x[1].includes("net") || x[1].includes("ana")); if (g && !g[1].includes("ulink")) { const i = g[1].indexOf("net"); g[1].splice(i >= 0 ? i + 1 : g[1].length, 0, "ulink"); } }
  window.navNeed = Object.assign(window.navNeed || {}, { ulink: ok });

  const E = (s) => esc(String(s == null ? "" : s)), dg = (s) => String(s || "").replace(/\D/g, "").replace(/^0+/, "");
  const { T, R: RC, cut } = chf.tx, LS = "cib_ulink";
  const P0 = { tab: 1, fdn: 0, top: 8 }; let P = { ...P0 }; try { P = { ...P, ...JSON.parse(localStorage.getItem(LS) || "{}") }; } catch (e) { }
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(P)); } catch (e) { } };
  const LD = () => (OTH() || {}).label || "", LP = () => (DEF() || {}).label || "";
  const CD = "#E65100", CP = "#00264D";

  /* ---------- ฝั่งของบัญชี ---------- */
  let SC = null;
  function sides() {
    if (SC && SC.db === DB) return SC;
    const u = U(), o = OTH(), D = new Set(Object.entries(u.acc || {}).filter(([, v]) => v === o.id).map(([k]) => dg(k)));
    if (o.main) D.add(dg(o.main));
    const side = DB.accounts.map((a) => (D.has(dg(a.acc)) ? "D" : "P")), ix = new Map(DB.accounts.map((a, i) => [dg(a.acc), i]));
    return (SC = { db: DB, side, ix, main: o.main ? ix.get(dg(o.main)) : -1 });
  }
  const box = (ai) => { const a = DB.accounts[ai]; return { id: "a" + ai, ai, name: a.name, bank: a.bank, acc: a.acc, col: typeof accCol === "function" ? accCol(ai) || "#5B6B7B" : "#5B6B7B", st: 1, t1: /มูลนิธิ/.test(a.name) ? 1 : 0 }; };
  const cbox = (ci) => { const c = DB.cps[ci]; return { id: "c" + ci, ci, name: c[1] || "ไม่ระบุชื่อ", bank: c[2] || "", acc: c[0], col: (typeof cpCol === "function" && cpCol(ci)) || "#8C99A6", st: 0, t1: 0 }; };
  const nmA = (ai) => { const a = DB.accounts[ai]; return `${a.name} ${a.bank} ${chf.acF ? chf.acF(a.acc) : a.acc}`; };
  const nmC = (ci) => { const c = DB.cps[ci]; return `${c[1] || "ไม่ระบุชื่อ"} ${c[2] || ""} ${chf.acF ? chf.acF(c[0]) : c[0]}`.trim(); };
  const inn = (k) => (typeof IN_K !== "undefined" ? IN_K : [0, 1, 4]).includes(k);
  const nOf = (r) => r[5] || 1;

  /* ---------- ① เงินข้ามฝั่งโดยตรง ---------- */
  let C1 = null;
  function direct() {
    if (C1 && C1.db === DB) return C1;
    const { side, ix } = sides(), F = new Map();
    DB.tx.forEach((r, i) => {
      const j = ix.get(dg(DB.cps[r[4]][0])); if (j == null || side[r[0]] === side[j]) return;
      const into = inn(r[2]), from = into ? j : r[0], to = into ? r[0] : j, k = from + ">" + to;
      let f = F.get(k); if (!f) F.set(k, (f = { from, to, o: { v: 0, n: 0, is: [] }, i: { v: 0, n: 0, is: [] } }));
      const s = into ? f.i : f.o; s.v += r[3]; s.n += nOf(r); s.is.push(i);
    });
    const L = [...F.values()].map((f) => { const b = f.o.v >= f.i.v ? f.o : f.i, ts = b.is.map((i) => DB.tx[i][1]); return { ...f, v: b.v, n: b.n, is: b.is, via: f.o.n && f.i.n ? "ทั้ง 2 ฝั่ง" : f.o.n ? "ผู้โอน" : "ผู้รับ", lo: Math.min(...ts), hi: Math.max(...ts), dir: side[f.from] }; }).sort((a, b) => b.v - a.v);
    return (C1 = { db: DB, L, v: L.reduce((t, x) => t + x.v, 0), n: L.reduce((t, x) => t + x.n, 0) });
  }

  /* ---------- ② บัญชีที่ทำรายการกับทั้ง 2 ฝั่ง ---------- */
  let C2 = null;
  const PAT = { dp: ["รับจาก D แล้วส่งให้ P", "#B3541E"], pd: ["รับจาก P แล้วส่งให้ D", "#1E5AA8"], rr: ["รับเงินจากทั้ง 2 ฝั่ง", "#6A1B9A"], ss: ["โอนเงินให้ทั้ง 2 ฝั่ง", "#2E7D32"], mx: ["รับและโอนกับทั้ง 2 ฝั่ง", "#5B6B7B"] };
  const patL = (k) => PAT[k][0].replace(/\bD\b/, LD()).replace(/\bP\b/, LP());
  function common() {
    if (C2 && C2.db === DB && C2.fdn === P.fdn) return C2;
    const { side, ix, main } = sides(), hub = new Set(((DB.hub && DB.hub.c) || []).map((x) => x[0])), M_ = new Map();
    DB.tx.forEach((r, i) => {
      const c = DB.cps[r[4]], d = dg(c[0]); if (d.length < 9 || /x/i.test(String(c[0])) || ix.has(d) || hub.has(r[4])) return;
      const g = DB.groups[c[3]] && DB.groups[c[3]][0]; if (/^(cash|noacc|don|t1)$/.test(g || "")) return;
      let m = M_.get(r[4]); if (!m) M_.set(r[4], (m = { ci: r[4], D: { in: 0, out: 0, n: 0, a: new Set(), t: [] }, P: { in: 0, out: 0, n: 0, a: new Set(), t: [] }, is: [] }));
      const s = m[side[r[0]]]; if (inn(r[2])) s.out += r[3]; else s.in += r[3]; s.n += nOf(r); s.a.add(r[0]); s.t.push([r[1], inn(r[2]) ? "o" : "i"]); m.is.push(i);   // out = คู่โอนส่งให้บัญชีฝั่งนั้น
    });
    const L = [];
    for (const m of M_.values()) {
      if (!m.D.n || !m.P.n) continue;
      if (!P.fdn && main >= 0 && m.D.a.size === 1 && m.D.a.has(main)) continue;
      const fst = (s, k) => Math.min(...s.t.filter((x) => x[1] === k).map((x) => x[0])), lst = (s, k) => Math.max(...s.t.filter((x) => x[1] === k).map((x) => x[0]));
      let pat = "mx", ord = 0;
      if (m.D.in && m.P.out && !m.D.out && !m.P.in) { pat = "dp"; ord = fst(m.D, "i") <= lst(m.P, "o"); }
      else if (m.P.in && m.D.out && !m.P.out && !m.D.in) { pat = "pd"; ord = fst(m.P, "i") <= lst(m.D, "o"); }
      else if (m.D.in && m.P.in && !m.D.out && !m.P.out) pat = "rr";
      else if (m.D.out && m.P.out && !m.D.in && !m.P.in) pat = "ss";
      const vD = m.D.in + m.D.out, vP = m.P.in + m.P.out, ts = m.is.map((i) => DB.tx[i][1]);
      L.push({ ...m, pat, ord, vD, vP, s: Math.min(vD, vP), lo: Math.min(...ts), hi: Math.max(...ts), g: DB.groups[DB.cps[m.ci][3]] });
    }
    L.sort((a, b) => b.s - a.s);
    return (C2 = { db: DB, fdn: P.fdn, L });
  }

  /* ---------- ③ อุปกรณ์ร่วม (ผลของหน้า ผู้ถือบัญชี) ---------- */
  const KD = { ph: ["เครื่องโทรศัพท์เดียวกัน", "#7E57C2"], ip: ["อินเทอร์เน็ตเดียวกัน", "#2E7D32"], geo: ["สถานที่เดียวกัน", "#0288A8"] };
  function devs() {
    if (!DB.dg || !chf.devGroups) return { L: [], T: 0, R: 0 };
    const { side, ix } = sides(), Z = chf.devGroups(), sd = (a) => { const j = ix.get(dg(a.acc)); return j == null ? "" : side[j]; };
    const L = Z.G.map((g) => { const A = g.A.filter((x) => x.a.st), d = A.filter((x) => sd(x.a) === "D"), p = A.filter((x) => sd(x.a) === "P"); return { g, d, p, oc: g.oc.filter((o) => sd(o.a) && sd(o.b) && sd(o.a) !== sd(o.b)) }; })
      .filter((x) => x.d.length && x.p.length && x.oc.length).sort((a, b) => b.oc.length - a.oc.length);
    return { L, T: Z.T, R: Z.R };
  }

  /* ---------- ผัง 3 คอลัมน์ (ซ้าย = หน่วยอื่น · กลาง = ตัวกลาง / หลักฐาน · ขวา = หน่วยเริ่มต้น) ---------- */
  const BH = 60, GAP = 12, TOP = 40;
  function cols(w, N, Lc, Mc, Rc, Es, ttl) {
    if (!Lc.length && !Rc.length) return chf.svg(Math.max(320, w), 80, [T(16, 46, "ไม่พบรายการในหัวข้อนี้", { f: 14, c: "#5B6B7B" })]);
    if (N) return colsN(w, Lc, Mc, Rc, Es);
    const BW = 300, MW = Mc.length ? 280 : 0, nE = Math.min(Es.length, 30), W = Math.max(w, Mc.length ? BW * 2 + MW + 2 * (320 + nE * 9) : BW * 2 + 360 + nE * 9), xR = W - BW, xM = (W - MW) / 2;
    /* ความสูงกล่องตามจำนวนเส้น (ป้ายยอดห่างกันอย่างน้อย PS) ; ลำดับจุดต่อเส้นเรียงตามระดับของปลายอีกด้าน (เส้นไม่ไขว้กันที่ขอบกล่อง) */
    const PS = 24, colOf = new Map(); Lc.forEach((n) => colOf.set(n.id, 0)); Mc.forEach((n) => colOf.set(n.id, 1)); Rc.forEach((n) => colOf.set(n.id, 2));
    const lr = (e) => (colOf.get(e.a) < colOf.get(e.b) ? [e.a, "r", e.b, "l"] : [e.a, "l", e.b, "r"]);
    const port = new Map(), use = (id, side, e) => { const k = id + side; if (!port.has(k)) port.set(k, []); port.get(k).push(e); };
    Es.forEach((e) => { const [a, sa, b, sb] = lr(e); use(a, sa, e); use(b, sb, e); });
    const hOf = (n) => Math.max(BH, 16 + Math.max((port.get(n.id + "l") || []).length, (port.get(n.id + "r") || []).length) * PS);
    const y0 = (L) => { let y = TOP; return L.map((n) => { const v = y; y += hOf(n) + GAP; return v; }); }, YL = y0(Lc), YM = y0(Mc), YR = y0(Rc);
    const end = (L, Y) => (L.length ? Y[L.length - 1] + hOf(L[L.length - 1]) : TOP), H = Math.max(end(Lc, YL), end(Mc, YM), end(Rc, YR)) + 14;
    const pos = new Map(); Lc.forEach((n, i) => pos.set(n.id, { x: 0, y: YL[i], h: hOf(n), s: "L" })); Mc.forEach((n, i) => pos.set(n.id, { x: xM, y: YM[i], h: hOf(n), s: "M" })); Rc.forEach((n, i) => pos.set(n.id, { x: xR, y: YR[i], h: hOf(n), s: "R" }));
    const CL = [...new Set(Es.map((e) => e.col))], mk = (c) => "ulAr" + CL.indexOf(c), o = [`<defs>${CL.map((c) => `<marker id="${mk(c)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join("")}</defs>`,
      T(10, 22, ttl[0], { f: 15, b: 1, c: CD }), Mc.length ? T(xM + MW / 2, 22, ttl[1], { f: 13, b: 1, c: "#5B6B7B", a: "middle" }) : "", T(W - 10, 22, ttl[2], { f: 15, b: 1, c: CP, a: "end" })];
    const oth = (e, id) => { const q = pos.get(e.a === id ? e.b : e.a); return q.y + q.h / 2; };
    for (const [k, L] of port) { const id = k.slice(0, -1); L.sort((x, y) => oth(x, id) - oth(y, id)); }
    const py = (id, side, e) => { const L = port.get(id + side), p = pos.get(id), n = L.length, i = L.indexOf(e); return p.y + p.h / 2 + (i - (n - 1) / 2) * PS; };
    /* เลน : เรียงตามระดับต้นทาง ให้เส้นไม่ไขว้มาก ; แต่ละช่วง (ซ้าย-กลาง / กลาง-ขวา / ซ้าย-ขวา) แยกเลน */
    const seg = (e) => { const a = pos.get(e.a).s + pos.get(e.b).s; return /LM|ML/.test(a) ? "LM" : /MR|RM/.test(a) ? "MR" : "LR"; };
    const G = { LM: [], MR: [], LR: [] }; Es.forEach((e) => G[seg(e)].push(e));
    const rng = { LM: [BW + 160, xM - 160], MR: [xM + MW + 160, xR - 160], LR: [BW + 170, xR - 170] };
    const lab = [];
    for (const k of Object.keys(G)) {
      const L = G[k].map((z0) => { const e = z0, [a, sa, b, sb] = lr(e); return { e, a, sa, b, sb, ya: py(a, sa, z0), yb: py(b, sb, z0) }; }).sort((p, q) => p.ya - q.ya), [l0, l1] = rng[k], n = L.length;
      L.forEach((z, i) => {
        const pa = pos.get(z.a), pb = pos.get(z.b), xa = z.sa === "r" ? pa.x + (pa.s === "M" ? MW : BW) : pa.x, xb = z.sb === "l" ? pb.x : pb.x + (pb.s === "M" ? MW : BW), lx = n === 1 ? (l0 + l1) / 2 : l0 + (i * (l1 - l0)) / (n - 1);
        const d = z.e.rev ? `M${xb} ${z.yb}H${lx.toFixed(1)}V${z.ya}H${xa}` : `M${xa} ${z.ya}H${lx.toFixed(1)}V${z.yb}H${xb}`;
        o.push(`<g data-go="${z.e.go}" style="cursor:pointer"><path d="${d}" fill="none" stroke="#fff" stroke-width="7" opacity=".9"/><path d="${d}" fill="none" stroke="${z.e.col}" stroke-width="${z.e.sw || 2.6}"${z.e.dash ? ` stroke-dasharray="${z.e.dash}"` : ""} marker-end="url(#${mk(z.e.col)})"/></g>`);
        if (z.e.lab) { const sx = z.e.rev ? xb : xa, ly = z.e.rev ? z.yb : z.ya, ex = lx, t = z.e.lab, tw = chf.tx.wd(t, 12, 1) + 12, cx = sx < ex ? Math.min(ex - tw / 2 - 6, sx + 10 + tw / 2) : Math.max(ex + tw / 2 + 6, sx - 10 - tw / 2); lab.push(`<g data-go="${z.e.go}" style="cursor:pointer">${RC(cx - tw / 2, ly - 19, tw, 18, "#fff", z.e.col, { r: 6, sw: 1 })}${T(cx, ly - 6, t, { f: 12, b: 1, c: z.e.col, a: "middle" })}</g>`); }
      });
    }
    Lc.forEach((n, i) => o.push(chf.acBox(0, YL[i], BW, hOf(n), n.a, n.sub, n.go)));
    Mc.forEach((n, i) => o.push(n.sym ? midSym(xM, YM[i], MW, n, hOf(n)) : chf.acBox(xM, YM[i], MW, hOf(n), n.a, n.sub, n.go)));
    Rc.forEach((n, i) => o.push(chf.acBox(xR, YR[i], BW, hOf(n), n.a, n.sub, n.go)));
    return chf.svg(W, H, o.concat(lab));
  }
  const midSym = (x, y, w, n, h) => `<g data-go="${n.go}" style="cursor:pointer">${RC(x, y, w, h || BH, chf.tx.soft(n.col, 0.18), n.col)}${T(x + 14, y + 24, cut(n.t1, w - 26, 13, 1), { f: 13, b: 1, c: n.col })}${T(x + 14, y + 44, cut(n.t2, w - 26, 11.5), { f: 11.5, c: "#4A5A6A" })}</g>`;
  /* จอแคบ : กล่องฝั่งซ้ายเรียงลงล่าง แต่ละกล่องตามด้วยปลายทางของมัน (ไม่ย่อตัวอักษร) */
  function colsN(w, Lc, Mc, Rc, Es) {
    const W = Math.max(320, w), all = new Map([...Lc, ...Mc, ...Rc].map((n) => [n.id, n])), o = []; let y = 6;
    const inM = new Set(Mc.map((n) => n.id)), inL = new Set(Lc.map((n) => n.id));
    for (const n of Lc.concat(Mc)) {
      const es = Es.filter((e) => (e.a === n.id || e.b === n.id) && !(inM.has(n.id) && (inL.has(e.a) || inL.has(e.b)))); if (!es.length) continue;
      o.push(n.sym ? midSym(0, y, W - 2, n) : chf.acBox(0, y, W - 2, BH, n.a, n.sub, n.go)); const top = y + BH; y += BH + 8;
      es.forEach((e) => { const m = all.get(e.a === n.id ? e.b : e.a), out = e.rev ? e.b === n.id : e.a === n.id;
        o.push(`<g data-go="${e.go}"><path d="M14 ${top}V${y + 28}H30" fill="none" stroke="${e.col}" stroke-width="2.4"/>${T(36, y + 12, `${out ? "→" : "←"} ${e.lab || ""}`, { f: 12, b: 1, c: e.col })}</g>`, m.sym ? midSym(30, y + 16, W - 32, m) : chf.acBox(30, y + 16, W - 32, BH, m.a, m.sub, m.go)); y += BH + 26; });
      y += 10;
    }
    return chf.svg(W, y + 4, o);
  }

  /* ---------- ข้อมูลผังตามแท็บ ---------- */
  function graph() {
    const { side } = sides();
    if (P.tab === 1) {
      const Z = direct(), Ls = new Map(), Rs = new Map();
      Z.L.forEach((f) => { const d = f.dir === "D" ? f.from : f.to, p = f.dir === "D" ? f.to : f.from; Ls.set(d, (Ls.get(d) || 0) + f.v); Rs.set(p, (Rs.get(p) || 0) + f.v); });
      const mk = (M_) => [...M_].sort((a, b) => b[1] - a[1]).map(([ai, v]) => ({ id: "a" + ai, a: box(ai), sub: `ข้ามฝั่ง ${M(v)}`, go: "a:" + ai }));
      const Es = Z.L.map((f, i) => { const D = f.dir === "D"; return { a: "a" + (D ? f.from : f.to), b: "a" + (D ? f.to : f.from), rev: !D, col: D ? CD : CP, lab: `${M(f.v)} · ${fmt0(f.n)} ครั้ง`, go: "e:" + i }; });
      return [mk(Ls), [], mk(Rs), Es];
    }
    if (P.tab === 2) {
      const Z = common().L.slice(0, P.top), Ls = new Map(), Rs = new Map(), Es = [];
      Z.forEach((m, i) => { for (const [S, Mp] of [["D", Ls], ["P", Rs]]) { const per = new Map(); m.is.forEach((ti) => { const r = DB.tx[ti]; if (side[r[0]] !== S) return; const p = per.get(r[0]) || { o: 0, i: 0 }; if (inn(r[2])) p.i += r[3]; else p.o += r[3]; per.set(r[0], p); });
          [...per].sort((a, b) => b[1].o + b[1].i - a[1].o - a[1].i).slice(0, 2).forEach(([ai, p]) => { Mp.set(ai, (Mp.get(ai) || 0) + p.o + p.i); const toCp = p.o >= p.i, v = Math.max(p.o, p.i);
            Es.push(S === "D" ? { a: "a" + ai, b: "c" + m.ci, rev: !toCp, col: CD, lab: M(v), go: `c:${i}:${ai}` } : { a: "c" + m.ci, b: "a" + ai, rev: toCp, col: CP, lab: M(v), go: `c:${i}:${ai}` }); }); } });
      const mk = (M_) => [...M_].sort((a, b) => b[1] - a[1]).map(([ai]) => ({ id: "a" + ai, a: box(ai), sub: "", go: "a:" + ai }));
      return [mk(Ls), Z.map((m, i) => ({ id: "c" + m.ci, a: cbox(m.ci), sub: patL(m.pat), go: "m:" + i })), mk(Rs), Es];
    }
    const Z = devs(), Ls = new Map(), Rs = new Map(), Es = [], { ix } = sides();
    const Mc = Z.L.slice(0, P.top).map((x, i) => { const k = KD[x.g.k] || ["หลักฐานร่วม", "#5B6B7B"];
      x.d.forEach((y) => { const j = ix.get(dg(y.a.acc)); Ls.set(j, 1); Es.push({ a: "a" + j, b: "g" + i, col: k[1], dash: "6 4", go: "g:" + i }); });
      x.p.forEach((y) => { const j = ix.get(dg(y.a.acc)); Rs.set(j, 1); Es.push({ a: "g" + i, b: "a" + j, col: k[1], dash: "6 4", go: "g:" + i }); });
      return { id: "g" + i, sym: 1, col: k[1], t1: k[0], t2: `${fmt0(x.oc.length)} ช่วงเวลาที่ใกล้กัน · ${new Set(x.oc.map((o) => dvDay(o.t))).size} วัน`, go: "g:" + i }; });
    const mk = (M_) => [...M_.keys()].map((ai) => ({ id: "a" + ai, a: box(ai), sub: "", go: "a:" + ai }));
    return [mk(Ls), Mc, mk(Rs), Es];
  }

  /* ---------- หน้าต่างรายการ ---------- */
  function list(t, is) {
    openModal(`<div class="modal-h"><h3>${E(t)}</h3><button class="ibx" data-x1 title="ปิด" aria-label="ปิด">✕</button></div><div id="ulO"></div>`, "wide xw"); $("#modalBox").onclick = (e) => { if (e.target.closest("[data-x1]")) $("#modal").hidden = true; };
    const KN = DB.kinds || [];
    xtMount($("#ulO"), { id: "uldet", title: "รายการ", rows: is.slice(), sort0: [[0, 1]], lims: [100, 500, 0], xl: () => ["จุดเชื่อม 2 หน่วย", t], xlNoSum: 0,
      cols: [["วันเวลา", (i) => tlIso(DB.tx[i][1], i), "d", (i) => `<span class="nw">${E(dtT(DB.tx[i][1], i))}</span>`], ["บัญชีที่มี statement", (i) => nmA(DB.tx[i][0]), "t"], ["รายการ", (i) => KN[DB.tx[i][2]] || "", "t"], ["คู่โอน", (i) => nmC(DB.tx[i][4]), "t"], ["ยอดเงิน", (i) => DB.tx[i][3], "a", (i) => M(DB.tx[i][3])], ["ครั้ง", (i) => nOf(DB.tx[i]), "a"]],
      onRow: (i) => { if (typeof txModal === "function") txModal(i); } });
  }

  /* ---------- ตาราง ---------- */
  function tables(h) {
    if (P.tab === 1) { const Z = direct(); return xtMount(h, { id: "ul1", title: "เงินข้ามฝั่งโดยตรง ครบทุกคู่", rows: Z.L, sort0: [[2, 1]], xl: () => ["จุดเชื่อม 2 หน่วย", "เงินข้ามฝั่งโดยตรง"],
      cols: [["จาก", (f) => nmA(f.from) + ` (${f.dir === "D" ? LD() : LP()})`, "t"], ["ไปที่", (f) => nmA(f.to) + ` (${f.dir === "D" ? LP() : LD()})`, "t"], ["ยอดเงิน", (f) => f.v, "a", (f) => M(f.v)], ["ครั้ง", (f) => f.n, "a"], ["ครั้งแรก", (f) => tlIso(f.lo), "d", (f) => dtC(f.lo)], ["ล่าสุด", (f) => tlIso(f.hi), "d", (f) => dtC(f.hi)], ["เห็นจาก statement", (f) => f.via, "t"]],
      facets: [["dir", "ทุกทิศทาง", (f) => (f.dir === "D" ? `${LD()} → ${LP()}` : `${LP()} → ${LD()}`)]], onRow: (f) => list(`${nmA(f.from)} → ${nmA(f.to)}`, f.is) }); }
    if (P.tab === 2) { const Z = common(); return xtMount(h, { id: "ul2", title: "บัญชีที่ทำรายการกับทั้ง 2 ฝั่ง ครบทุกบัญชี", rows: Z.L, sort0: [[5, 1]], lims: [100, 500, 0], xl: () => ["จุดเชื่อม 2 หน่วย", "บัญชีที่ทำรายการกับทั้ง 2 ฝั่ง"],
      cols: [["บัญชี", (m) => nmC(m.ci), "t"], ["กลุ่ม", (m) => (m.g ? m.g[1] : ""), "t"], ["ลักษณะ", (m) => patL(m.pat) + (m.pat === "dp" || m.pat === "pd" ? (m.ord ? " (เรียงเวลา)" : " (เวลาไม่เรียง)") : ""), "t"],
        [`${LD()} : รับจาก / ส่งให้`, (m) => m.vD, "a", (m) => `${M(m.D.in)} / ${M(m.D.out)}`], [`${LP()} : รับจาก / ส่งให้`, (m) => m.vP, "a", (m) => `${M(m.P.in)} / ${M(m.P.out)}`], ["ยอดฝั่งที่น้อยกว่า", (m) => m.s, "a", (m) => M(m.s)],
        [`บัญชีฝั่ง ${LD()}`, (m) => [...m.D.a].map(nmA).join(" · "), "t"], [`บัญชีฝั่ง ${LP()}`, (m) => [...m.P.a].map(nmA).join(" · "), "t"], ["ครั้งแรก", (m) => tlIso(m.lo), "d", (m) => dtC(m.lo)], ["ล่าสุด", (m) => tlIso(m.hi), "d", (m) => dtC(m.hi)]],
      facets: [["pat", "ทุกลักษณะ", (m) => patL(m.pat)], ["g", "ทุกกลุ่ม", (m) => (m.g ? m.g[1] : "")]], onRow: (m) => list(`${nmC(m.ci)} — รายการกับบัญชีทั้ง 2 ฝั่ง`, m.is),
      note: `ฝั่ง "${LD()} : รับจาก" = บัญชีนี้รับเงินจากบัญชีฝั่ง ${LD()} ; "ส่งให้" = บัญชีนี้โอนเงินให้บัญชีฝั่ง ${LD()} (เช่นเดียวกันกับฝั่ง ${LP()})` }); }
    const Z = devs(); if (!Z.L.length) { h.innerHTML = `<p class="muted">ไม่พบหลักฐานร่วมข้ามฝั่ง (ตามเกณฑ์ที่ตั้งในหน้า ผู้ถือบัญชี : ${Z.T < 60 ? Z.T + " นาที" : Z.T / 60 + " ชม."} · ${Z.R} กม.)</p>`; return; }
    return xtMount(h, { id: "ul3", title: "อุปกรณ์ / อินเทอร์เน็ต / สถานที่ร่วม ข้ามฝั่ง", rows: Z.L, sort0: [[3, 1]], xl: () => ["จุดเชื่อม 2 หน่วย", "อุปกรณ์ร่วม"],
      cols: [["หลักฐาน", (x) => (KD[x.g.k] || ["หลักฐานร่วม"])[0], "t"], [`บัญชีฝั่ง ${LD()}`, (x) => x.d.map((y) => `${y.a.name} ${y.a.bank} ${chf.acF(y.a.acc)}`).join(" · "), "t"], [`บัญชีฝั่ง ${LP()}`, (x) => x.p.map((y) => `${y.a.name} ${y.a.bank} ${chf.acF(y.a.acc)}`).join(" · "), "t"],
        ["ช่วงเวลาที่ใกล้กัน", (x) => x.oc.length, "a"], ["จำนวนวัน", (x) => new Set(x.oc.map((o) => dvDay(o.t))).size, "a"], ["ครั้งแรก", (x) => dvIso(Math.min(...x.oc.map((o) => o.t))), "d", (x) => dvDT(Math.min(...x.oc.map((o) => o.t)))], ["ล่าสุด", (x) => dvIso(Math.max(...x.oc.map((o) => o.t))), "d", (x) => dvDT(Math.max(...x.oc.map((o) => o.t)))]],
      facets: [["k", "ทุกหลักฐาน", (x) => (KD[x.g.k] || ["หลักฐานร่วม"])[0]]], onRow: () => go("dev"),
      note: `เกณฑ์เดียวกับหน้า ผู้ถือบัญชี (${Z.T < 60 ? Z.T + " นาที" : Z.T / 60 + " ชม."} · ${Z.R} กม.) · กดแถว = เปิดหน้า ผู้ถือบัญชี ดูรายละเอียด` });
  }

  /* ---------- หน้า ---------- */
  const TL = () => [[1, "เงินข้ามฝั่งโดยตรง"], [2, "บัญชีที่ทำรายการกับทั้ง 2 ฝั่ง"], [3, "อุปกรณ์ / อินเทอร์เน็ตร่วม"]];
  const INFO = () => `ฝั่ง ${LD()} = บัญชีหลักของหน่วย + บัญชีที่หน่วยนี้ส่ง statement · ฝั่ง ${LP()} = บัญชีที่มี statement อื่นทั้งหมด · ① รายการระหว่างบัญชีที่มี statement คนละฝั่ง คู่ที่เห็นจาก statement ทั้ง 2 ฝั่งใช้ยอดฝั่งที่มากกว่า (ไม่นับซ้ำ) · ② คู่โอนที่ยังไม่มี statement (เลขบัญชีเต็ม) ที่ปรากฏใน statement ของทั้ง 2 ฝั่ง ไม่นับร้านค้า / ตัวกลางชำระเงิน / เงินสด / เงินบริจาค · ③ ผลของหน้า ผู้ถือบัญชี เฉพาะกลุ่มที่มีบัญชีทั้ง 2 ฝั่ง · เป็นข้อเท็จจริงทางบัญชี ไม่ใช่การสรุปบทบาท`;
  function pUlink() {
    const m = $("#main");
    if (!ok()) { m.innerHTML = `<p class="muted">ยังไม่มีข้อมูลหน่วยงานของคดีนี้</p>`; return; }
    if (!isAll()) { m.innerHTML = `<h2>จุดเชื่อม 2 หน่วย</h2><div class="card" style="padding:18px;max-width:640px"><p style="margin:0 0 12px">หน้านี้ใช้ข้อมูลของทั้ง 2 ฝั่ง — เปิดในโหมด <b>${E(ALL().label)}</b> (หน้าเว็บโหลดใหม่ ไม่ต้องใส่รหัส)</p><button type="button" class="btn" data-ulall>เปิดในโหมด ${E(ALL().label)}</button></div>`;
      m.onclick = (e) => { if (e.target.closest("[data-ulall]")) unitSet(ALL().id, "ulink"); }; return; }
    const z1 = direct(), z2 = common(), z3 = devs(), KP = [[1, M(z1.v), `① เงินข้ามฝั่งโดยตรง · ${fmt0(z1.L.length)} คู่ ${fmt0(z1.n)} รายการ`], [2, fmt0(z2.L.length), `② บัญชีที่ทำรายการกับทั้ง 2 ฝั่ง${P.fdn ? "" : " (ไม่นับที่เชื่อมผ่านบัญชีหลักของหน่วยอย่างเดียว)"}`], [3, `${fmt0(z3.L.length)} กลุ่ม`, `③ อุปกรณ์ / อินเทอร์เน็ต / สถานที่ร่วม · ${fmt0(z3.L.reduce((t, x) => t + x.oc.length, 0))} ช่วงเวลา`]];
    m.innerHTML = `<h2>จุดเชื่อม 2 หน่วย ${typeof infoI === "function" ? infoI(INFO()) : ""}</h2>
      <div class="ulk">${KP.map(([k, v, t]) => `<button type="button" class="ulkc${P.tab === k ? " on" : ""}" data-ultab="${k}"><b>${E(v)}</b><span>${E(t)}</span></button>`).join("")}</div>
      <div id="ulC"></div><div id="ulT" style="margin-top:12px"></div>`;
    m.onclick = (e) => { const t = e.target.closest("[data-ultab]"); if (t) { P.tab = +t.dataset.ultab; save(); render(); } };
    chf.mount($("#ulC"), {
      id: "ulink", title: TL().find((x) => x[0] === P.tab)[1], sec: "view", info: INFO(),
      mid: () => `<span>ซ้าย <b style="color:${CD}">${E(LD())}</b> · ขวา <b style="color:${CP}">${E(LP())}</b></span>`,
      secs: () => [
        ["view", "หลักฐานที่แสดง", "#5E5CE6", TL().find((x) => x[0] === P.tab)[1], chf.gp(TL().map(([k, t]) => `<button type="button" class="bqrw" role="radio" aria-checked="${P.tab === k}" data-ultab2="${k}"><span>${E(t)}</span>${P.tab === k ? "<b>✓</b>" : ""}</button>`).join(""))],
        ["opt", "ตัวเลือก", "#0288A8", P.tab === 1 ? "" : `${P.top} อันดับแรก`, chf.gp((P.tab === 2 ? chf.sw("นับบัญชีที่เชื่อมผ่านบัญชีหลักของหน่วยอย่างเดียว", !!P.fdn, "data-ulfdn") : "") + (P.tab === 1 ? chf.ft("แสดงครบทุกคู่") : chf.sg("ในผัง", [[8, "8"], [12, "12"], [20, "20"], [40, "40"]].map(([n, t]) => [t, P.top === n, `data-ultop="${n}"`])) + chf.ft("ตารางใต้ผังครบทุกรายการ")))],
        ["leg", "สีและสัญลักษณ์", "#30B0C7", "", chf.gp(chf.lg(`<b class="bqsq" style="background:${CD}"></b>`, `เงินออกจากฝั่ง ${LD()}`) + chf.lg(`<b class="bqsq" style="background:${CP}"></b>`, `เงินออกจากฝั่ง ${LP()}`) + Object.values(KD).map(([t, c]) => chf.lg(`<b class="bqsq" style="background:${c}"></b>`, t + " (เส้นประ)")).join("") + chf.lg('<b class="bqsq" style="background:#fff;outline:1.5px dashed #8C99A6"></b>', "กล่องเส้นประ = ยังไม่มี statement"))],
      ],
      draw: (w, n) => { const [L, Mc, R, Es] = graph(); return cols(w, n, L, Mc, R, Es, [`ฝั่ง ${LD()}`, P.tab === 2 ? "บัญชีที่ทำรายการกับทั้ง 2 ฝั่ง" : P.tab === 3 ? "หลักฐานร่วม" : "", `ฝั่ง ${LP()}`]); },
      foot: () => "กดเส้น / ป้ายยอด = รายการครบทุกแถว · กดกล่องบัญชี = ข้อมูลบัญชี · เป็นข้อเท็จจริงทางบัญชี ไม่ใช่การสรุปบทบาท",
      click: (q) => { let x; const r = () => { save(); render(); return true; };
        if ((x = q("[data-ultab2]"))) { P.tab = +x.dataset.ultab2; return r(); } if (q("[data-ulfdn]")) { P.fdn = P.fdn ? 0 : 1; return r(); } if ((x = q("[data-ultop]"))) { P.top = +x.dataset.ultop; return r(); }
        if ((x = q("[data-go]"))) { const [k, a, b] = x.dataset.go.split(":");
          if (k === "e") { const f = direct().L[+a]; if (f) list(`${nmA(f.from)} → ${nmA(f.to)}`, f.is); return true; }
          if (k === "m") { const m2 = common().L[+a]; if (m2) list(`${nmC(m2.ci)} — รายการกับบัญชีทั้ง 2 ฝั่ง`, m2.is); return true; }
          if (k === "c") { const m2 = common().L[+a]; if (m2) list(`${nmC(m2.ci)} ⇄ ${nmA(+b)}`, m2.is.filter((i) => DB.tx[i][0] === +b)); return true; }
          if (k === "g") { go("dev"); return true; } }
        return false; },
      reset: () => { P = { ...P0 }; try { localStorage.removeItem(LS); } catch (e) { } render(); return true; },
      file: (ext) => fName(["จุดเชื่อม 2 หน่วย", TL().find((x) => x[0] === P.tab)[1]], ext),
      xls: () => xls(),
    });
    tables($("#ulT"));
  }
  function xls() {
    const z1 = direct(), z2 = common(), z3 = devs();
    download2(fName(["จุดเชื่อม 2 หน่วย"], "xlsx"), xlsxBook([
      { name: "เงินข้ามฝั่งโดยตรง", rows: [["จาก", "ฝั่ง", "ไปที่", "ฝั่ง", "ยอดเงิน", "ครั้ง", "ครั้งแรก", "ล่าสุด", "เห็นจาก statement"]].concat(z1.L.map((f) => [nmA(f.from), f.dir === "D" ? LD() : LP(), nmA(f.to), f.dir === "D" ? LP() : LD(), f.v, f.n, tlIso(f.lo), tlIso(f.hi), f.via])) },
      { name: "รายการข้ามฝั่ง", rows: [["วันเวลา", "บัญชีที่มี statement", "รายการ", "คู่โอน", "ยอดเงิน", "ครั้ง", "คู่บัญชี"]].concat(z1.L.flatMap((f) => f.is.map((i) => [tlIso(DB.tx[i][1], i), nmA(DB.tx[i][0]), (DB.kinds || [])[DB.tx[i][2]] || "", nmC(DB.tx[i][4]), DB.tx[i][3], nOf(DB.tx[i]), `${nmA(f.from)} → ${nmA(f.to)}`]))) },
      { name: "ทำรายการกับทั้ง 2 ฝั่ง", rows: [["บัญชี", "กลุ่ม", "ลักษณะ", "เรียงเวลา", `${LD()} รับจาก`, `${LD()} ส่งให้`, `${LP()} รับจาก`, `${LP()} ส่งให้`, `บัญชีฝั่ง ${LD()}`, `บัญชีฝั่ง ${LP()}`, "ครั้งแรก", "ล่าสุด"]].concat(z2.L.map((m) => [nmC(m.ci), m.g ? m.g[1] : "", patL(m.pat), m.pat === "dp" || m.pat === "pd" ? (m.ord ? "ใช่" : "ไม่") : "", m.D.in, m.D.out, m.P.in, m.P.out, [...m.D.a].map(nmA).join(" · "), [...m.P.a].map(nmA).join(" · "), tlIso(m.lo), tlIso(m.hi)])) },
      { name: "อุปกรณ์ร่วม", rows: [["หลักฐาน", `บัญชีฝั่ง ${LD()}`, `บัญชีฝั่ง ${LP()}`, "ช่วงเวลาที่ใกล้กัน", "จำนวนวัน"]].concat(z3.L.map((x) => [(KD[x.g.k] || ["หลักฐานร่วม"])[0], x.d.map((y) => `${y.a.name} ${y.a.bank} ${y.a.acc}`).join(" · "), x.p.map((y) => `${y.a.name} ${y.a.bank} ${y.a.acc}`).join(" · "), x.oc.length, new Set(x.oc.map((o) => dvDay(o.t))).size])) },
      { name: "หมายเหตุ", rows: [["หมายเหตุ"], [INFO()]] },
    ]));
  }
  window.pUlink = pUlink;

  const st = document.createElement("style");
  st.textContent = ".ulk{display:flex;gap:10px;margin:6px 0 12px;flex-wrap:wrap}.ulkc{flex:1 1 220px;text-align:left;border:1.5px solid #D6DDE8;background:var(--card,#fff);border-radius:12px;padding:9px 13px;cursor:pointer;color:inherit;font:inherit}"
    + ".ulkc b{display:block;font-size:1.35rem;color:#00264D}.ulkc span{font-size:.8rem;color:#56657A}.ulkc.on{border-color:#00264D;background:#EAF1FB;box-shadow:inset 0 0 0 1px #00264D}";
  document.head.appendChild(st);
})();
