(function () {
  const on = () => typeof perOn === "function" && typeof DB !== "undefined" && DB && perOn(), E = (s) => esc(String(s == null ? "" : s)), KY = (a) => String(a || "").replace(/\D/g, "").replace(/^0+/, ""), MK = (a) => /x/i.test(a || "");
  const ST = { r: null, w: 0, hist: [], multi: 0, orig: null, tx: null, side: "r", sd: 0, lp: null }, nar = () => innerWidth < 760;

  let IX = null;
  function idx() {
    if (IX && IX.db === DB) return IX;
    const m = new Map(), get = (k, acc, bank, name) => { let o = m.get(k); if (!o) m.set(k, (o = { k, acc, bank, name: "", ai: -1, cis: [], g: -1 })); if (!o.name && name) o.name = name; if (!o.bank && bank) o.bank = bank; return o; };
    DB.accounts.forEach((a, i) => { const o = get(KY(a.acc), a.acc, a.bank, a.name); o.ai = i; o.g = a.g; });
    DB.cps.forEach((c, i) => { if (!c[0]) return; const k = MK(c[0]) ? "x" + String(c[0]).toLowerCase() + "|" + (c[2] || "") : KY(c[0]); if (k.length < 4) return; const o = get(k, c[0], c[2], c[1]); o.cis.push(i); if (o.ai < 0 && (o.g < 0 || DB.groups[o.g][0] === "oth")) o.g = c[3]; });
    return (IX = { db: DB, m });
  }
  const BK = /([A-Z][A-Z-]{1,6})\s+([\dxX][\dxX-]{3,})/g;
  function parse(t, nm) {
    const out = [], M_ = idx().m;
    for (const x of String(t).matchAll(BK)) {
      let o = null;
      if (MK(x[2])) {
        const a = x[2].toLowerCase(), L = [...M_.values()].filter((z) => z.k[0] === "x" && z.bank === x[1] && [String(z.acc).toLowerCase(), String(z.acc).toLowerCase().replace(/-\d+$/, "")].includes(a)), n = String(nm || "").replace(/[…\s]/g, "");
        o = L.find((z) => n.length > 3 && String(z.name).replace(/\s/g, "").startsWith(n)) || (L.length === 1 ? L[0] : null);
      } else { const k = KY(x[2]), cut = String(t)[x.index + x[0].length] === "…"; if (!cut && k.length >= 5) o = M_.get(k) || null;
        if (cut && k.length >= 4) { const n = String(nm || "").replace(/[…\s]/g, ""), L = [...M_.values()].filter((z) => z.bank === x[1] && z.k.startsWith(k)), N = n.length > 2 ? L.filter((z) => String(z.name).replace(/\s/g, "").startsWith(n)) : []; o = N.length === 1 ? N[0] : L.length === 1 ? L[0] : null; } }
      if (o && !out.includes(o)) out.push(o);
    }
    return out;
  }
  const colOf = (o) => (o.ai >= 0 ? accCol(o.ai) : o.cis.length ? cpCol(o.cis[0]) : "#90A4AE"), accT = (o) => `${o.bank} ${o.acc}`.trim();
  const rec = (L, nm, col) => { if (!L.length) return null; const a = L.find((o) => o.ai >= 0) || L[0]; return { L, nm: nm || a.name || "(statement ไม่ระบุชื่อ)", col: col || colOf(a), key: L.map((o) => o.k).sort().join(",") }; };
  const perL = (u) => { const P = typeof perIdx === "function" && perIdx().L[u]; return P ? P.cis.map((ci) => DB.cps[ci]).filter((c) => c[0]).map((c) => parse(`${c[2]} ${c[0]}`, c[1])[0]).filter((x, i, A) => x && A.indexOf(x) === i) : []; };

  const SKIP = "[data-stmq],[data-bqov],[data-bqm],[data-bqwhy],[data-bqhh],[data-bqlt],[data-hpgo],[data-lvop],[data-lvx2],[data-lvmore],[data-lvcap],[data-lvself],[data-lvn] [data-lve],.fxb,.flsxb,[data-go^='x:'],[data-sp],[data-avx],[data-avln],[data-ave],[data-tlgx],[data-tlge],[data-tlgm],[data-cmp],[data-cbk],[data-cbg],[data-rcgo],.bqll,.info,a,button";
  const NOT = "#avL,.bqsd,.avstp,.bqopt,#ppL,#ovMap,[data-nap]";
  function boxAt(t, x, y) {
    const sv = t.closest && t.closest("svg"); if (!sv || sv.classList.contains("ic") || !sv.closest("#main") || sv.closest(NOT) || t.closest(SKIP)) return null;
    const n = t.closest("[data-lvn]");
    if (n && window.lvNode) { const v = lvNode(n.dataset.lvn); if (!v) return null; const r = rec(v.A.map((a) => parse(a, v.nm)[0]).filter(Boolean), v.nm, v.c); if (r) { r.ids = v.ids; r.cis = v.cis; } return { el: n, r }; }
    const f = t.closest(".fn[data-n]");
    if (f) { const id = String(f.dataset.n).split(":")[1] || "", k = +id.slice(1), ai = id[0] === "a" ? [k] : id[0] === "s" && typeof snIdx === "function" ? snIdx().L[k].ais : null;
      if (ai) return { el: f, r: rec(ai.map((i) => idx().m.get(KY(DB.accounts[i].acc))).filter(Boolean)) };
      if (id[0] === "c" && DB.cps[k]) return { el: f, r: rec(parse(`${DB.cps[k][2]} ${DB.cps[k][0]}`, DB.cps[k][1]), DB.cps[k][1]) };
      if (id[0] === "u") return { el: f, r: rec(perL(k), (perIdx().L[k] || {}).name) }; return null; }
    const d = t.closest("[data-bqd]"), u = d && /\|p(\d+)$/.exec(d.dataset.bqd); if (u) return { el: d, r: rec(perL(+u[1]), (perIdx().L[+u[1]] || {}).name) };
    const in_ = (q) => x >= q.left - 2 && x <= q.right + 2 && y >= q.top - 2 && y <= q.bottom + 2;
    for (let g = t.closest("g"); g && g.tagName.toLowerCase() === "g"; g = g.parentElement && g.parentElement.closest("g")) {
      const T = [...g.querySelectorAll("text")], len = T.reduce((a, e) => a + (e.textContent || "").length, 0); if (len > 520) return null; if (len < 6) continue;
      const B = [...g.querySelectorAll("rect")].filter((b) => { const c = b.getAttribute("fill"), o = b.getAttribute("fill-opacity"); return c !== "none" && c !== "transparent" && !(o !== null && +o < 0.02) && !b.closest("clipPath,defs"); }).map((b) => [b, b.getBoundingClientRect()]).filter(([, q]) => q.width >= 44 && q.width <= 620 && q.height >= 14 && q.height <= 420);
      let L = T, el = g;
      if (B.length) { const h = B.filter(([, q]) => in_(q) && q.width * q.height > 1200).sort((a, b) => b[1].width * b[1].height - a[1].width * a[1].height)[0], mid = (e) => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; };
        if (!h) { if (g.dataset.avti || len > 300 || ![...g.querySelectorAll("circle")].some((c) => +c.getAttribute("r") >= 14)) return null; L = T.filter((e) => { const [cx, cy] = mid(e); return !B.some(([, q]) => cx >= q.left && cx <= q.right && cy >= q.top && cy <= q.bottom); }); }
        else { el = h[0]; L = T.filter((e) => { const q = e.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2; return cx >= h[1].left - 1 && cx <= h[1].right + 1 && cy >= h[1].top - 1 && cy <= h[1].bottom + 1; }); } }
      else if (len > 240) return null;
      const tx = L.map((e) => e.textContent.trim()), i = tx.findIndex((s) => s.match(BK)); if (i < 0) { if (B.length) return null; continue; }
      const nm = i ? tx.slice(0, i).filter((s) => !/^[\d,.()\s✓/-]+$/.test(s)).pop() || "" : "", A = parse(tx.filter((s) => s.match(BK)).join(" · "), nm);
      return A.length ? { el, r: rec(A, A.length > 1 ? nm : A[0].name || nm) } : null;
    }
    return null;
  }

  function flow(r, W) {
    const CB = perOn() && !DB.pv, hK = CB ? DB.accounts.map((_, i) => (typeof hidSkip === "function" && hidSkip(i) ? 1 : 0)).join("") : ""; if (r._f && r._f.w === W && r._f.db === DB && (r._f.hK || "") === hK) return r._f; if (typeof mirInit === "function") mirInit();
    const A = new Set(), C = new Uint8Array(DB.cps.length), o = { w: W, db: DB, hK, hd: new Set(), in: new Map(), out: new Map(), iv: 0, in_: 0, ov: 0, on: 0, sv: 0, sn: 0, is: [], a: -1, b: -1 };
    r.L.forEach((x) => { if (x.ai >= 0) A.add(x.ai); if (!(CB && r.cis && r.cis.length)) x.cis.forEach((c) => (C[c] = 1)); }); if (CB && r.cis) r.cis.forEach((c) => (C[c] = 1));
    const PR = CB ? new Map() : null, pk = (ci) => { const j = accOfCp(ci); return j >= 0 ? "a" + j : "c" + ci; };
    for (let i = 0; i < DB.tx.length; i++) {
      const t = DB.tx[i], a = A.has(t[0]), c = C[t[4]]; if (!a && !c) continue; if (CB && !a && hK[t[0]] === "1") { o.hd.add(t[0]); continue; } if (W && !W.some((w) => t[1] >= w[0] && t[1] <= w[1])) continue;
      const inn = IN_K.includes(t[2]), v = t[3], n = t[5] || 1;
      if (a && c) { if (inn && MIRO && MIRO[i] >= 0) continue; o.sv += v; o.sn += n; o.is.push(i); continue; }
      if (PR) { const out = a ? !inn : inn, me = a ? "a" + t[0] : pk(t[4]), ot = a ? pk(t[4]) : "a" + t[0], k = (out ? "o" : "i") + me + ">" + ot; let p = PR.get(k); if (!p) PR.set(k, (p = { out, s: null, r: null })); const sd = inn ? "r" : "s", z = p[sd] || (p[sd] = { v: 0, n: 0, is: [], ci: a ? t[4] : -1, ai: a ? -1 : t[0] }); z.v += v; z.n += n; z.is.push(i); continue; }
      if (!a) { const m = inn ? (MIRO ? MIRO[i] : -1) : MIRI ? MIRI[i] : -1; if (m >= 0 && A.has(DB.tx[m][0])) continue; }
      const out = a ? !inn : inn, M_ = out ? o.out : o.in, k = a ? "c" + t[4] : "a" + t[0]; let g = M_.get(k); if (!g) M_.set(k, (g = { v: 0, n: 0, is: [], ci: a ? t[4] : -1, ai: a ? -1 : t[0] }));
      g.v += v; g.n += n; g.is.push(i); o.is.push(i); if (out) { o.ov += v; o.on += n; } else { o.iv += v; o.in_ += n; }
    }
    if (PR) for (const p of PR.values()) { const S_ = p.s || { v: 0, n: 0 }, R_ = p.r || { v: 0, n: 0 }, z = Math.round(S_.v * 100) > Math.round(R_.v * 100) || (Math.round(S_.v * 100) === Math.round(R_.v * 100) && S_.n >= R_.n) ? S_ : R_, M_ = p.out ? o.out : o.in, k = z.ci >= 0 ? "c" + z.ci : "a" + z.ai, g = M_.get(k); if (g) { g.v += z.v; g.n += z.n; for (const i of z.is) g.is.push(i); } else M_.set(k, z); for (const i of z.is) o.is.push(i); if (p.out) { o.ov += z.v; o.on += z.n; } else { o.iv += z.v; o.in_ += z.n; } }
    const mg = (M_) => { const R = new Map();
      for (const g of M_.values()) { const c = g.ci >= 0 ? DB.cps[g.ci] : null, q = c ? (!c[0] ? null : MK(c[0]) ? parse(`${c[2]} ${c[0]}`, c[1])[0] : idx().m.get(KY(c[0]))) : idx().m.get(KY(DB.accounts[g.ai].acc)), k = q ? q.k : "t" + (c ? c[1] || c[2] : "");
        let z = R.get(k); if (!z) R.set(k, (z = { k, q, nm: q ? q.name || "(statement ไม่ระบุชื่อ)" : c[1] || "ไม่ระบุคู่โอน", sub: q ? accT(q) : "", col: q ? colOf(q) : cpCol(g.ci), v: 0, n: 0, is: [] })); z.v += g.v; z.n += g.n; z.is.push(...g.is); }
      return [...R.values()].sort((a, b) => b.v - a.v); };
    o.I = mg(o.in); o.O = mg(o.out); o.OS = new Set(o.O.flatMap((z) => z.is)); o.is.forEach((i) => { const t = DB.tx[i][1]; if (o.a < 0 || t < DB.tx[o.a][1]) o.a = i; if (o.b < 0 || t > DB.tx[o.b][1]) o.b = i; });
    ["iv", "ov", "sv"].forEach((k) => (o[k] = Math.round(o[k] * 100) / 100)); return (r._f = o);
  }
  let WN = null;
  function win() {
    try {
      if (TAB === "acts" && typeof bqData === "function") { const D = bqData(); if (D.wins && D.wins.length) { if (WN && WN.w === D.wins) return WN; const a = Math.min(...D.wins.map((w) => w[0])), b = Math.max(...D.wins.map((w) => w[1])); return (WN = { w: D.wins, l: `${dtD(tlIso(a))} – ${dtD(tlIso(b))}` }); } }
      if (TAB === "ana" && (F.from > DB.lo || F.to < DB.hi)) { const k = F.from + "|" + F.to; if (WN && WN.k === k) return WN; return (WN = { k, w: [[day2min(F.from), day2min(F.to) + 1439]], l: `${dtD(F.from)} – ${dtD(F.to)}` }); }
    } catch (e) { }
    return null;
  }

  const I = (d, z) => `<svg class="ic" width="${z || 16}" height="${z || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I_GO = '<path d="M4 12h14M13 6l6 6-6 6"/>', I_ONE = '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>', I_MUL = '<rect x="4" y="4" width="11" height="11" rx="2.5"/><path d="M9 20h8.500a2.500 2.500 0 0 0 2.500-2.500V9M7 9.500l2 2 3.500-4"/>';
  let P = null, TR = null;
  let Y0 = 0, VW = false, MAN = 0, KEEP = 0;
  const panel = () => { if (!P) { P = document.createElement("aside"); P.id = "acPan"; P.hidden = true; P.setAttribute("aria-label", "ข้อมูลบัญชี"); document.body.appendChild(P); P.addEventListener("click", click); if (window.layBk) layBk.watch(P, (e) => { const v = !e.hidden && !e.classList.contains("tk") && document.body.classList.contains("perc"); if (v && !VW) { Y0 = scrollY; KEEP = 0; if (innerWidth < 860) { MAN = 1; try { history.replaceState(Object.assign({}, history.state || {}, { y: Y0 }), "", location.hash); history.scrollRestoration = "manual"; } catch (e) { } } } if (!v && VW && MAN) setTimeout(() => { if (MAN && !isL()) auto(); }, 900); VW = v; return v; }, "acpan", () => close()); } return P; };
  const logo = (b) => { const u = window.bankLogo && bankLogo(b); return u ? `<img class="bkl" alt="" src="${u}">` : ""; };
  const stmH = (r) => r.L.map((o) => {
    if (o.ai >= 0) { const a = DB.accounts[o.ai]; return `<span class="apb ok">✓ มี statement${a.first ? ` ${dtD(a.first)} – ${dtD(a.last)}` : ""}</span>`; }
    if (MK(o.acc)) return '<span class="apb">เลขบัญชีไม่เต็ม (statement พิมพ์เลขท้าย)</span>';
    const p2 = typeof perOn === "function" && perOn();
    const s = p2 && typeof stmNeed === "function" ? stmNeed(o.acc, r.nm) : (typeof stmSt === "function" ? stmSt(o.acc) : "");
    if (p2) {
      if (s === "asset") return '<span class="apb" style="background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE">💬 ห้างร้านใหญ่ / แปลงทรัพย์สิน · แนะนำขอหลักฐานประกอบหรือสอบปากคำ</span>';
      if (s === "req") return '<span class="apb rq" style="background:#FFF7ED;color:#C2410C">🕒 ขอ STM แล้ว · รอข้อมูลจากธนาคาร</span>';
      if (s === "got" || s === "have") return '<span class="apb ok">✓ ได้รับ STM แล้ว · รอนำเข้า</span>';
      if (s === "prop") return '<span class="apb rq">✉ เสนอขอ STM แล้ว (รอออกหนังสือ)</span>';
      return '<span class="apb no">📄+ ยังไม่ขอ STM · ควรขอ</span>';
    }
    return `<span class="apb ${s === "req" || s === "got" || s === "have" ? "rq" : "no"}">ยังไม่มี statement · ${{ req: "ขอแล้ว รอผล", got: "ได้แล้ว รอนำเข้า", have: "ได้แล้ว รอนำเข้า", prop: "เสนอขอแล้ว" }[s] || "ยังไม่ขอ"}</span>`; });
  function addDon(f, V) { const z0 = f.O.find((z) => z.k === V.main.replace(/^0+/, "")), v0 = z0 ? z0.v : 0, n0 = z0 ? z0.n : 0; if (V.don <= v0 + 0.01) return f; const o = idx().m.get(V.main.replace(/^0+/, "")); if (!o) return f; const n = Math.max(V.donN, n0), z = { k: o.k, q: o, nm: o.name, sub: accT(o), col: colOf(o), v: V.don, n, is: z0 ? z0.is : [] }; return { ...f, ov: Math.round((f.ov - v0 + V.don) * 100) / 100, on: f.on - n0 + n, O: [...f.O.filter((q) => q !== z0), z].sort((a, b) => b.v - a.v), add: 1 }; }
  const dock = () => { document.body.classList.toggle("apl", !!ST.r && ST.side === "l"); if (window.pvDock) pvDock(!!ST.r && !ST.tk); };
  function paint() {
    const p = panel(), r = ST.r; if (!r) { p.hidden = true; document.body.classList.remove("apon"); tuck(0); dock(); return; }
    if (ST.lp && window.lp) { const y0 = p.querySelector(".apc") ? p.querySelector(".apc").scrollTop : 0; p.className = `ap-${ST.side}`; p.setAttribute("aria-label", "เส้นทางของเงินก้อนนี้"); p.style.setProperty("--c", r.col); p.hidden = false; p.classList.toggle("tk", !!ST.tk); document.body.classList.toggle("apon", !ST.tk); p.innerHTML = lp.html(); const c0 = p.querySelector(".apc"); if (c0) c0.scrollTop = y0; mark(); return; }
    p.setAttribute("aria-label", "ข้อมูลบัญชี"); const y = p.querySelector(".apc") ? p.querySelector(".apc").scrollTop : 0, W = win(), f0 = flow(r, ST.w && W ? W.w : null), one = r.L.length === 1, none = !r.L.length, a0 = r.L[0] || { acc: "", bank: "", k: "", ai: -1, cis: [], g: -1 }, V = window.pvPan ? pvPan(r.pv, r.L.map((o) => o.acc)) : null, f = V && V.don && !(ST.w && W) ? addDon(f0, V) : f0, has = r.L.some((o) => o.ai >= 0), g = (r.L.find((o) => o.ai >= 0) || a0).g, inf = window.ppInfo ? ppInfo(r.nm, r.L.map((o) => o.acc)) : null, pt = typeof ptFind === "function" ? ptFind(r.nm, a0.acc) : null, ph = pt && pt.img;
    const row = (z, c) => `<button type="button" class="aprw" ${z.q ? `data-ap="o:${E(z.k)}"` : "disabled"} style="--c:${z.col}" title="${z.q ? "กด = ดูข้อมูลของบัญชีนี้" : E(z.nm)}"><span class="n"><b>${E(z.nm)}</b>${z.sub ? `<small>${logo(z.sub.split(" ")[0])}${E(z.sub)}</small>` : ""}</span><span class="v ${c}"><b>${M(z.v)}</b><small>${z.n ? fmt0(z.n) + " ครั้ง" : ""}</small></span></button>`;
    const sec = (t, L, v, c, k) => `<section><h4><i style="background:${c === "i" ? "#1565C0" : "#C62828"}"></i>${t} <em>${fmt0(L.length)} ราย</em>${L.length ? `<button type="button" class="lnk" data-ap="${k}">ดูครบ ›</button>` : ""}</h4>${L.length ? L.slice(0, 5).map((z) => row(z, c)).join("") + (L.length > 5 ? `<p class="apm">อีก ${fmt0(L.length - 5)} ราย · ${M(Math.round((v - L.slice(0, 5).reduce((s, z) => s + z.v, 0)) * 100) / 100)} บาท</p>` : "") : `<p class="apm">${has || k === "in" ? "ไม่พบรายการ" : "ยังไม่เห็น เพราะบัญชีนี้ยังไม่มี statement"}</p>`}</section>`;
    const big = f.is.slice().sort((a, b) => DB.tx[b][3] - DB.tx[a][3]).slice(0, 3), dir = (i) => { const s = nvSides(i); return f.OS.has(i) ? ["ออก", s[1], "o"] : ["เข้า", s[0], "i"]; };
    const acr = typeof accRows === "function" ? accRows().rows.find((z) => r.L.some((o) => KY(z.acc) === o.k)) : null, rq = r.L.filter((o) => o.ai < 0 && !MK(o.acc) && (typeof stmSt !== "function" || !/^(req|got|have|prop)$/.test(stmSt(o.acc)))), sel = selR(r);
    p.className = `ap-${ST.side}`; p.style.setProperty("--c", r.col); p.hidden = false; p.classList.toggle("tk", !!ST.tk); document.body.classList.toggle("apon", !ST.tk);
    p.innerHTML = `<button type="button" class="apgrip" data-ap="min" title="หุบแผงไปข้างจอ (กดแท็บข้างจอเพื่อเปิดกลับ)" aria-label="หุบแผง">${I(ST.side === "r" ? '<path d="m9 6 6 6-6 6"/>' : '<path d="m15 6-6 6 6 6"/>')}</button><div class="aph"><div class="t">${ST.hist.length ? `<button type="button" class="ib" data-ap="back" title="กลับไปบัญชีก่อนหน้า" aria-label="กลับ">${I('<path d="m15 6-6 6 6 6"/>')}</button>` : ""}<span>ข้อมูลบัญชี</span><button type="button" class="ib" data-ap="side" title="${ST.side === "r" ? "ย้ายแผงไปซ้าย" : "ย้ายแผงไปขวา"}" aria-label="ย้ายแผงไปอีกฝั่ง">${I(ST.side === "r" ? '<path d="M19 12H5M11 6l-6 6 6 6"/>' : '<path d="M5 12h14M13 6l6 6-6 6"/>')}</button><button type="button" class="ib" data-ap="x" title="ปิด (Esc)" aria-label="ปิด">✕</button></div>
      <div class="h">${ph ? `<img class="av zm" alt="" title="กดดูรูปขนาดใหญ่" data-img="${E(ph.id)}" src="data:image/jpeg;base64,${ph.th}">` : `<span class="av">${IC((pt && pt.org) || r.org ? "build" : "user", 24)}</span>`}<div><h3>${E(r.nm)}</h3>${one ? `<div class="ac">${logo(a0.bank)}${E(accT(a0))}</div>` : none ? `<div class="ac">${E(r.sub || "ไม่มีเลขบัญชีในรายการ")}</div>` : `<div class="ac">${fmt0(r.L.length)} บัญชี ${r.ow ? `(รวม ${E(r.ow)})` : "ชื่อเดียวกัน (รวมจากชื่อ)"}</div>`}</div></div></div>
      <div class="apc">${one || none ? "" : `<div class="apks">${r.L.slice(0, 12).map((o) => `<button type="button" class="chip sm" data-ap="o:${E(o.k)}" title="ดูเฉพาะบัญชีนี้">${logo(o.bank)}${E(accT(o))}${r.on && r.on.get(KD(o.acc)) ? ` ${E(r.on.get(KD(o.acc)))}` : ""}</button>`).join("")}</div>`}
      <div class="apbs">${[...new Set(stmH(r))].slice(0, 4).join("")}${V ? `<span class="apb g" style="border-left:4px solid ${V.col}">${E(V.ty)}</span>` : g >= 0 && DB.groups[g] ? `<span class="apb g">${E(DB.groups[g][1].split(" (")[0])}</span>` : ""}</div>${pt && pt.note ? `<p class="apn">${E(ptShort(pt.note))}</p>` : ""}
      ${ST.tx != null ? `<div class="aptx"><span><b>${E(dtTi(ST.tx))}</b> · ${M(DB.tx[ST.tx][3])} บาท</span><button type="button" class="lnk" data-ap="tx:${ST.tx}">รายการที่กด ›</button>${window.lp && lp.can(ST.tx) ? `<button type="button" class="lnk" data-lp="go:${ST.tx}">เส้นทาง ›</button>` : ""}</div>` : ""}${ST.orig ? `<div class="aptx"><span>${E(ST.orig.t)}</span><button type="button" class="lnk" data-ap="orig">เปิด ›</button></div>` : ""}
      ${V ? V.top : ""}${W && !none ? `<div class="bqsg apw" role="group" aria-label="ช่วงเวลา"><button type="button" class="${ST.w ? "" : "on"}" data-ap="w:0">ทุกช่วงเวลา</button><button type="button" class="${ST.w ? "on" : ""}" data-ap="w:1">ช่วงที่ดูอยู่<br>${E(W.l)}</button></div>` : ""}
      ${none ? "" : `<div class="apk"><div class="i"><small>เงินเข้า</small><b>${M(f.iv)}</b><span>${fmt0(f.in_)} ครั้ง</span></div><div class="o"><small>เงินออก</small><b>${M(f.ov)}</b><span>${f.on ? fmt0(f.on) + " ครั้ง" : ""}</span></div></div>${f.hd && f.hd.size ? `<p class="apm">ไม่นับจาก statement ของ ${fmt0(f.hd.size)} บัญชีที่ซ่อนไว้ในผัง</p>` : ""}`}
      ${f.sn ? `<p class="apm">โอนระหว่างบัญชีในชื่อนี้เอง ${M(f.sv)}${BTNB}${fmt0(f.sn)} ครั้ง (ไม่นับข้างบน)</p>` : ""}${f.a >= 0 ? `<p class="apm">รายการแรก ${dtD(tlIso(DB.tx[f.a][1]))} · ล่าสุด ${dtD(tlIso(DB.tx[f.b][1]))}</p>` : ""}
      ${V ? V.sec : ""}
      ${window.pfPan && !none ? pfPan(f) : ""}
      ${has ? "" : none ? `<p class="apw1">${V && V.full ? "เห็นเฉพาะยอดข้างบน ยังไม่มี statement ของบัญชีนี้ จึงยังไม่เห็นเงินเข้าออกอื่น" : "ธนาคารไม่แสดงเลขบัญชีเต็ม จึงยังไม่เห็นเงินเข้าออกอื่นของรายนี้"}</p>` : `<p class="apw1">ยังไม่มี statement ของบัญชีนี้ ตัวเลขนี้เห็นจาก statement ของบัญชีอื่นที่โอนกับบัญชีนี้เท่านั้น เงินที่โอนต่อไปที่อื่นยังไม่เห็น</p>`}
      ${none ? "" : sec("รับเงินจาก", f.I, f.iv, "i", "in") + sec("โอนให้", f.O, f.ov, "o", "out")}
      ${big.length ? `<section><h4><i style="background:#5E35B1"></i>รายการยอดมากที่สุด <button type="button" class="lnk" data-ap="all">ทุกรายการ ${fmt0(f.is.length)} ›</button></h4>${big.map((i) => { const d = dir(i); return `<button type="button" class="aprw" data-ap="tx:${i}" style="--c:${d[1][2]}"><span class="n"><b>${d[0]} · ${E(d[1][0])}</b><small>${E(dtTi(i))}</small></span><span class="v ${d[2]}"><b>${M(DB.tx[i][3])}</b></span></button>`; }).join("")}</section>` : ""}
      ${inf ? infoH(inf) : ""}</div>
      <div class="apf">${none ? '<div class="b">' : `<div class="m"><button type="button" class="cta" data-ap="go">${I(I_GO, 18)} ไล่เงินจากบัญชีนี้</button><button type="button" class="cta t" data-ap="tb" >${tbL(r)}</button></div><div class="b"><button type="button" data-ap="one">${I(I_ONE, 15)} ดูเฉพาะบัญชีนี้</button>`}${acr || inf ? `<button type="button" data-ap="full">${IC("list", 15)} รายละเอียดเต็ม</button>` : ""}${V ? `<button type="button" class="${V.rq[2] ? "on" : ""}" data-pvw="${E(V.rq[0])}">${IC("doc", 15)} ${V.rq[1]}</button>` : rq.length ? `<button type="button" data-stmq="${E(rq[0].acc + "|" + rq[0].bank + "|" + r.nm)}">${IC("doc", 15)} ขอ statement</button>` : ""}${none ? "" : `<button type="button" class="${sel ? "on" : ""}" data-ap="pick" title="เลือกหลายบัญชีเพื่อวิเคราะห์ความเชื่อมโยง (Ctrl หรือ ⌘ + กดในผังก็ได้)">${I(I_MUL, 15)} ${sel ? "เลือกไว้แล้ว" : "เลือกหลายบัญชี"}</button>`}</div>${V && V.ok ? `<button type="button" class="apok${V.ok[2] ? " on" : ""}" data-pvw="${E(V.ok[0])}">${V.ok[1]}</button>` : ""}</div>`;
    if (V && window.pvFill) pvFill(p); const c = p.querySelector(".apc"); if (c) c.scrollTop = y; mark(); dock();
  }
  function infoH(q) {
    const L = [], R = (t, h) => L.push(`<div class="apq"><b>${t}</b><span>${h}</span></div>`);
    if (q.st || q.docs || q.next) R("คำให้การ", `${q.st || ""}${q.next ? ` <small>นัด ${E(dtD(q.next))}</small>` : ""}${q.docs ? ` <small>ชุดสอบปากคำ ${fmt0(q.docs)} ไฟล์</small>` : ""}`);
    if (q.news.length) R(`ข่าว ${fmt0(q.news.length)}`, q.news.slice(0, 2).map((x) => `<button type="button" class="lnk" data-ap="nw:${E(x.id)}">${E(x.title)}</button>`).join(""));
    if (q.tasks.length) R(`งาน ${fmt0(q.tasks.length)}`, q.tasks.slice(0, 3).map((t) => `<button type="button" class="lnk" data-ap="tk:${E(t.id)}">${E(t.id)} ${E(t.task)}</button>`).join(""));
    return `<section><h4><i style="background:#00695C"></i>ข้อมูลคดี <button type="button" class="lnk" data-ap="pp">หน้าบุคคล ›</button></h4>${L.join("") || '<p class="apm">มีรายชื่อในหน้าบุคคล ยังไม่มีข่าวหรืองานที่กล่าวถึง</p>'}<p class="apm">จับคู่จากชื่อ ต้องตรวจทาน</p></section>`;
  }
  function open(r, o) {
    o = o || {}; if (!r) return; if (!o.keep) ST.hist = !o.lp && window.lp && lp.cur() ? [lp.cur()] : []; ST.lp = o.lp || null; ST.r = r; ST.hold = 0; ST.tk = 0; ST.man = 0; if (TB) TB.hidden = true; ST.orig = o.orig || null; ST.tx = o.tx == null ? null : o.tx; setTimeout(clrS, 0);
    if (!ST.sd && o.el && !nar()) { const q = o.el.getBoundingClientRect(); ST.side = (q.left + q.right) / 2 > innerWidth - 430 ? "l" : "r"; }
    const c = P && P.querySelector(".apc"); if (c) c.scrollTop = 0; paint(); [260, 900, 2000].forEach((w) => setTimeout(() => { const b = ST.r === r && P && P.querySelector("[data-ap=tb]"); if (b) b.innerHTML = tbL(r); }, w));
  }
  const close = () => { const wl = ST.lp; ST.lp = null; ST.r = null; ST.hist = []; ST.orig = null; ST.tx = null; ST.sd = 0; paint(); mark(); if (wl && window.lp) lp.off(); clrS(); };
  const clrS = () => { if (typeof perOn === "function" && perOn() && typeof clrAllSync === "function") clrAllSync(); };
  const recK = (k) => { const o = idx().m.get(k); return o ? rec([o], o.name) : null; };
  const node = (r) => { try { if (TAB !== "acts" || typeof bqRT !== "function" || avTab() === "pick") return null; const T = bqRT(bqData(), bqCur()); return (T && T.nodes.find((n) => r.L.some((o) => o.ai === n.ai))) || null; } catch (e) { return null; } };
  const inFs = () => document.body.classList.contains("fsx");
  const tbL = (r) => `${IC("list", 17)} ${below(r) ? "ตารางด้านล่าง" : "ตารางรายการ"}`;
  function below(r) {
    if (inFs()) return null; if (TAB === "acts" && typeof avTab === "function" && avTab() === "bk") { const t = document.getElementById("bqLw"); return t && r.L.length === 1 && r.L[0].ai >= 0 && r.L[0].ai === BQS.sel ? t : null; }
    if (TAB === "ana") { const t = document.getElementById("aScp"), n = t && t.querySelector(".ascn"); return t && !t.hidden && t.classList.contains("sel") && n && n.textContent === r.nm ? t : null; } return null; }
  function table(k) {
    const r = ST.r, W = win(), f = flow(r, ST.w && W ? W.w : null), nd = node(r); if (!k) k = nd ? "t" : "all"; if (k === "t" && !nd) k = "all"; const n = k === "in" ? f.I : f.O, mm = (z, q) => Math[q](...z.is.map((i) => DB.tx[i][1])), pr = ST.w && W ? W.l : "ทุกช่วงเวลา";
    openModal(`<div class="nvfh"><h3>${IC("list", 18)} ${E(r.nm)} <small class="muted">${r.L.length === 1 ? E(accT(r.L[0])) : `${fmt0(r.L.length)} บัญชี`}</small></h3><span class="hx">${ibx("x", "ปิด", 'onclick="closeModal()"')}</span></div>
      <div class="bqsg aptab" role="group" aria-label="ตารางของบัญชี">${[...(nd ? [["t", `เงินในถัง ทอดที่ ${nd.hop}`]] : []), ["all", `ทุกรายการ ${fmt0(f.is.length)}`], ["in", `รับเงินจาก ${fmt0(f.I.length)} ราย`], ["out", `โอนให้ ${fmt0(f.O.length)} ราย`]].map(([a, t]) => `<button type="button" class="${a === k ? "on" : ""}" data-apt="${a}">${t}</button>`).join("")}</div><p class="apm">${k === "t" ? "ตารางเดียวกับใต้ผังเส้นเงิน เฉพาะรายการที่นับในผังนี้และช่วงเดียวกัน" : `${E(pr)} · รายการที่เห็นจาก statement ทั้ง 2 ฝั่งนับครั้งเดียว`}</p><div id="apTb"></div>`, "wide xw");
    if (typeof XTS !== "undefined") { delete XTS.aptb; delete XTS.apta; delete XTS.avbqm; } const host = document.getElementById("apTb"), side = (q) => [(i) => nvSides(i)[q].slice(0, 2).join(" "), "t", (i) => { const v = nvSides(i)[q]; return `<span class="gbar" style="--c:${v[2]}">${E(v[0])} <small class="muted">${E(v[1])}</small></span>`; }]; let X = null;
    if (k === "t") { host.innerHTML = '<div class="apbq"></div>'; X = bqTbl(host.firstChild, nd.ai); }
    else if (k === "all") X = xtMount(host, { id: "apta", title: "รายการ", ph: "ค้นหาชื่อ / เลขบัญชี", rows: f.is, xl: () => ["ทุกรายการของ " + r.nm, pr], sort0: [[1, 1]], lims: [100, 300, 0], search: (i) => nvSides(i).map((v) => v.slice(0, 2).join(" ")).join(" ") + " " + DB.tx[i][3] + " " + txCh(i), facets: [["d", "เข้า / ออก", (i) => (f.OS.has(i) ? "เงินออก" : "เงินเข้า")]],
      cols: [["#", () => 0, "n"], ["วันเวลา", (i) => tlIso(DB.tx[i][1], i), "d", (i) => `<span class="nw">${E(dtTi(i))}</span>`], ["เข้า / ออก", (i) => (f.OS.has(i) ? "เงินออก" : "เงินเข้า"), "t", (i) => (f.OS.has(i) ? '<span class="amt-out">ออก</span>' : '<span class="amt-in">เข้า</span>')], ["ผู้โอน", ...side(0)], ["ผู้รับ", ...side(1)], ...(window.useCol ? useCol((i) => i) : []), ["ยอดเงิน (บาท)", (i) => DB.tx[i][3], "a", (i) => `<b class="${f.OS.has(i) ? "amt-out" : "amt-in"}">${fmt(DB.tx[i][3])}</b>`], ["ช่องทาง", (i) => txCh(i), "t"]], rowAttr: (i) => `class="click" data-aptr="${i}"`, sum: (R) => `รวม ${M(Math.round(R.reduce((t, i) => t + DB.tx[i][3], 0) * 100) / 100)}` });
    else { const tot = k === "in" ? f.iv : f.ov; X = xtMount(host, { id: "aptb", title: k === "in" ? "รับเงินจาก" : "โอนให้", ph: "ค้นหาชื่อ / เลขบัญชี", rows: n, xl: () => [k === "in" ? `เงินเข้า ${r.nm}` : `เงินออกจาก ${r.nm}`, pr], sort0: [[3, 0]], lims: [100, 0],
      cols: [["#", () => 0, "n"], [k === "in" ? "ผู้โอน" : "ผู้รับ", (z) => `${z.nm} ${z.sub}`, "t", (z) => `<span class="gbar" style="--c:${z.col}">${E(z.nm)} <small class="muted">${E(z.sub)}</small></span>`], [k === "in" ? "ผู้รับ" : "ผู้โอน", () => `${r.nm} ${r.L.length === 1 ? accT(r.L[0]) : fmt0(r.L.length) + " บัญชี"}`, "t", () => `<span class="nw">${E(r.nm)} <small class="muted">${r.L.length === 1 ? E(accT(r.L[0])) : fmt0(r.L.length) + " บัญชี"}</small></span>`], ["ยอดเงิน (บาท)", (z) => z.v, "a", (z) => `<b>${fmt(z.v)}</b>`], ["ครั้ง", (z) => z.n, "a", (z) => fmt0(z.n)], ["%", (z) => (z.v / tot) * 100, "a", (z) => nf((z.v / tot) * 100, 1)],
        ["รายการแรก", (z) => tlIso(mm(z, "min")).slice(0, 10), "d", (z) => dtD(tlIso(mm(z, "min")))], ["ล่าสุด", (z) => tlIso(mm(z, "max")).slice(0, 10), "d", (z) => dtD(tlIso(mm(z, "max")))]], rowAttr: (z) => `class="click" data-aptx="${E(z.k)}"`, sum: (R) => `รวม ${M(Math.round(R.reduce((s, z) => s + z.v, 0) * 100) / 100)}` }); }
    const bk = () => { const m = document.getElementById("modalBox"), h = m && m.querySelector(".nvfh,h3"); if (!h) return; const b = document.createElement("button"); b.type = "button"; b.className = "chip apbk"; b.textContent = "‹ กลับไปตาราง"; b.onclick = (e) => { e.stopPropagation(); if (ST.r) table(k); }; h.before(b); };
    document.getElementById("modalBox").onclick = (e) => { let x; if ((x = e.target.closest("[data-apt]"))) return table(x.dataset.apt);
      if ((x = e.target.closest("[data-bqf]"))) { const [a, v] = x.dataset.bqf.split("|"); xtSet("avbqm", a, v, a === "d"); if (X && X.upd) X.upd(); return; }
      if ((x = e.target.closest("[data-avfi],[data-aptr]"))) { txModal(+(x.dataset.avfi || x.dataset.aptr)); return bk(); }
      if ((x = e.target.closest("[data-aptx]"))) { const z = n.find((q) => q.k === x.dataset.aptx); if (z) { famTx(k === "in" ? `${z.nm} → ${r.nm}` : `${r.nm} → ${z.nm}`, z.is, ""); bk(); } } };
  }

  let TB = null; const chart = () => [...document.querySelectorAll("#main .bqfl,#main .avkch1,#main .avsq,#main .lvmn,#main .chfm,#main #flow")].find((e) => { const q = e.getBoundingClientRect(); return q.width > 80 && q.height > 60; });
  function tuck(v) {
    ST.tk = v && ST.r ? 1 : 0; if (!TB && ST.tk) { TB = document.createElement("button"); TB.type = "button"; TB.id = "apTab"; TB.onclick = (e) => { e.stopPropagation(); ST.hold = 1; ST.man = 0; tuck(0); }; document.body.appendChild(TB); }
    if (P) P.classList.toggle("tk", !!ST.tk); document.body.classList.toggle("apon", !!ST.r && !ST.tk); if (TB) { TB.hidden = !ST.tk; if (ST.tk) { TB.className = `ap-${ST.side}`; TB.style.setProperty("--c", ST.r.col); TB.title = ST.lp ? "เปิดรายละเอียดเส้นทาง" : `เปิดข้อมูลบัญชี ${ST.r.nm}`; TB.innerHTML = `<span>${ST.lp ? "เส้นทางของเงิน" : "ข้อมูลบัญชี"}</span>`; TB.setAttribute("aria-label", TB.title); } } dock();
  }
  function scr() { if (!ST.r || nar()) return; const c = chart(), q = c && c.getBoundingClientRect(), away = !inFs() && q && q.bottom < innerHeight * 0.45; if (!away) { if (ST.go && Date.now() - ST.go < 700) return; ST.go = 0; ST.hold = 0; if (ST.tk && !ST.man) tuck(0); } else if (!ST.tk && !ST.hold) tuck(1); }
  let SR = 0; addEventListener("scroll", () => { if (!ST.r || SR) return; SR = setTimeout(() => { SR = 0; scr(); }, 70); }, { passive: true });

  const offFs = () => { if (typeof bqFS === "function" && bqFS()) bqFs(1); if (window.chf && chf.off) chf.off(); if (window.lvFsOn && lvFsOn()) lvFs(0); const x = document.querySelector(".flws.flfs [data-czfs], .chb.fs [data-czfs]"); if (x) x.click(); };
  const until = (f, n) => new Promise((ok) => { let k = 0; const t = setInterval(() => { const z = f(); if (z || ++k > (n || 60)) { clearInterval(t); ok(!!z); } }, 60); }), wait = (n) => new Promise((z) => setTimeout(z, n));
  const toAna = async () => { if (TAB === "ana") return; go("ana"); await until(() => document.getElementById("flow") && typeof ANA_UPD !== "undefined" && ANA_UPD, 80); await wait(200); };
  async function go_(star) {
    const r = ST.r, AI = r.L.filter((o) => o.ai >= 0).map((o) => o.ai), CK = AI.length ? [] : r.L.flatMap((o) => o.cis.map((c) => cpK(c))), has = r.L.some((o) => o.ai >= 0), f = flow(r, null), W = win(), rg = W && TAB === "acts" ? [tlIso(Math.min(...W.w.map((w) => w[0]))).slice(0, 10), tlIso(Math.max(...W.w.map((w) => w[1]))).slice(0, 10)] : TAB === "ana" ? [F.from, F.to] : [DB.lo, DB.hi];
    const st = !!star || (!has && !f.O.length); offFs(); close(); await toAna();
    const sn = typeof fSnap === "function" ? fSnap() : null; resetF(); if (sn) FHIST = [sn]; F.from = rg[0] < DB.lo ? DB.lo : rg[0]; F.to = rg[1] > DB.hi ? DB.hi : rg[1]; F.fls = "lk"; const q = document.getElementById("fQ"); if (q) q.value = ""; ANA_UPD(); await wait(60);
    let ok = window.lvGo && lvGo(AI, CK, st), all = 0; if (!ok) { F.from = DB.lo; F.to = DB.hi; all = 1; ok = window.lvGo && lvGo(AI, CK, st); } if (!ok) return toast("ไม่พบบัญชีนี้ในผังเส้นเงิน");
    const pr = `${dtD(F.from)} – ${dtD(F.to)}`; toast(all ? "บัญชีนี้ไม่มีรายการในช่วงที่ดูอยู่ จึงแสดงทุกช่วงเวลา" : st && !star ? `ยังไม่มี statement ของบัญชีนี้ จึงแสดงเงินที่เห็นจากบัญชีอื่น · ${pr}` : `${star ? "ดูเฉพาะ" : "ไล่เงินจาก"} ${r.nm} · ${pr}`);
    const w = document.getElementById("flWs"); if (w) w.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  const LAon = () => typeof LA !== "undefined" && LA.sel, ids = (o) => (o.ai >= 0 ? ["a" + o.ai] : o.cis.slice(0, 1).map((c) => "c" + c)), idsR = (r) => r.ids || r.L.flatMap(ids), selR = (r) => { const A = LAon() ? idsR(r).filter((id) => !laCan(id)) : []; return A.length > 0 && A.every((id) => !!laCovBy(laKey(id), laGOf(id))); };
  const chg = () => { try { laSelChanged(false); } catch (e) { } if (window.lvOn && lvOn() && window.lvMark) lvMark(); tray(); if (ST.r) paint(); else mark(); };
  function tog(r) {
    const A = idsR(r).filter((id) => !laCan(id)); if (!A.length) return toast("กล่องนี้ไม่ใช่บัญชี เลือกไม่ได้"); const all = selR(r);
    A.forEach((id) => { const k = laKey(id), g = laGOf(id); if (all) laUncover(k, g); else if (!laCovBy(k, g)) { const f = flowInfo0(id); LA.sel.set(k, { id, lab: f.lab || r.nm, sub: f.sub || "", col: r.col }); } }); chg(); return true;
  }
  function tray() {
    const n = LAon() ? LA.sel.size : 0, show = !!on() && (!!ST.multi || n > 1 || (n === 1 && TAB !== "ana")); if (!TR) { if (!show) return; TR = document.createElement("div"); TR.id = "apTray"; document.body.appendChild(TR); TR.addEventListener("click", click); }
    TR.hidden = !show; document.body.classList.toggle("aptr", show); if (!show) return;
    TR.innerHTML = `<b>${n ? `เลือก ${fmt0(n)}` : "เลือกหลายบัญชี"}</b><span class="c">${[...LA.sel].map(([k, s]) => `<button type="button" data-ap="u:${E(k)}" style="--c:${s.col}" title="${E(s.lab + " " + s.sub)} — กดเพื่อเอาออก"><i></i>${E(s.lab.length > 22 ? s.lab.slice(0, 21) + "…" : s.lab)} ✕</button>`).join("") || "<em>กดบัญชีในผังเพื่อเลือก กดซ้ำเพื่อเอาออก</em>"}</span>
      <span class="a"><button type="button" class="p" data-ap="netw"${n < 2 ? " disabled" : ""}>วิเคราะห์ความเชื่อมโยง</button><button type="button" data-ap="path"${n < 2 ? " disabled" : ""}>เส้นทางระหว่างกัน</button>${window.abFromSel && typeof perOn === "function" && perOn() ? `<button type="button" data-ap="ab"${n < 1 ? " disabled" : ""} title="ที่เลือกอยู่ = ฝั่ง A แล้วเลือกฝั่ง B — หาเฉพาะเงินระหว่าง 2 ฝั่ง ไม่หาเส้นทางภายในฝั่งเดียวกัน">เทียบ 2 ฝั่ง A ⇄ B</button>` : ""}<button type="button" data-ap="clr">${ST.multi && !n ? "เลิกเลือก" : "ล้าง"}</button>${window.anaKeys && typeof perOn === "function" && perOn() ? '<button type="button" data-ap="keys" title="คีย์ลัด : Ctrl+คลิก เลือกหลายกล่อง · Esc ยกเลิก · Ctrl+Enter วิเคราะห์ · B เทียบ 2 ฝั่ง">?</button>' : ""}</span>`;
  }
  async function run(kind) {
    if (LA.sel.size > LA_EMAX) return toast(`เลือกได้ไม่เกิน ${LA_EMAX} บัญชีต่อครั้ง`); ST.multi = 0; offFs(); close(); const far = TAB !== "ana"; await toAna(); if (far) await wait(300); if (LA.sel.size < 2) return;
    LA.opt.und = true; LA.resAuto = 0; laRun(kind); try { laAutoShow(); } catch (e) { } tray();
    const x = () => document.getElementById("laPn"), p = await until(() => x() && !x().hidden && x().textContent.trim().length > 20, 50); if (p) x().scrollIntoView({ block: nar() ? "start" : "center", behavior: "smooth" });
  }
  const NS = "http://www.w3.org/2000/svg", solid = (r) => r.tagName.toLowerCase() === "rect" && r.getAttribute("fill") !== "none" && !(r.getAttribute("fill-opacity") !== null && +r.getAttribute("fill-opacity") < 0.02);
  function mark() {
    document.querySelectorAll(".apsel").forEach((z) => z.remove()); if (!on()) return; const S = new Set();
    if (LAon()) LA.sel.forEach((s, k) => { const id = String(s.id || ""), i = +id.slice(1); if (id[0] === "a" && DB.accounts[i]) S.add(KY(DB.accounts[i].acc)); else if (id[0] === "c" && DB.cps[i]) S.add(KY(DB.cps[i][0])); else if (k[0] === "S" && typeof laSA === "function") (laSA(k) || []).forEach((x) => S.add(KY(DB.accounts[x].acc))); });
    const cur = new Set(ST.r && !ST.lp ? ST.r.L.filter((o) => o.k[0] !== "x").map((o) => o.k) : []); if (!S.size && !cur.size) return;
    document.querySelectorAll("#main svg:not(.ic)").forEach((sv) => {
      if (sv.closest(NOT) || sv.querySelector(".fn[data-n]") || sv.classList.contains("lvsvg") || !sv.getClientRects().length) return; const own = !!sv.closest(".bqfl");
      [...sv.querySelectorAll("text")].forEach((t) => {
        const m = /^\s*[A-Z][A-Z-]{1,6}\s+([\d-]{6,})/.exec(t.textContent || ""); if (!m) return; const k = KY(m[1]), ct = /^\s*\S+\s+[\d-]+…/.test(t.textContent), has = (Q) => Q.has(k) || (ct && [...Q].some((z) => z.startsWith(k))), s = has(S); if (!s && (own || !has(cur))) return;
        const q = t.getBoundingClientRect(), x = q.left + Math.min(20, q.width / 2), y = q.top + q.height / 2; let g = t.parentNode, R = null;
        for (let d = 0; g && g.tagName && g.tagName.toLowerCase() === "g" && d < 4 && !R; d++, g = g.parentNode) { if (g.childElementCount > 260) break; R = [...g.children].filter(solid).map((r) => [r, r.getBoundingClientRect()]).filter(([, b]) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom && b.width > q.width * 0.7 && b.height > 12).sort((a, b) => b[1].width * b[1].height - a[1].width * a[1].height)[0]; }
        const z = document.createElementNS(NS, "rect"), set = (o) => Object.entries(o).forEach(([a, v]) => z.setAttribute(a, v)); let b, at = t.parentNode;
        if (R) { b = ["x", "y", "width", "height"].map((a) => +R[0].getAttribute(a) || 0); at = R[0].parentNode; } else { const w = t.getBBox(), cy = w.y + w.height / 2; let X0 = w.x, Y0 = w.y, X1 = w.x + w.width, Y1 = w.y + w.height;
          for (const el of t.parentNode.children) { const tg = el.tagName.toLowerCase(); if (el === t || (tg !== "text" && tg !== "image") || el.classList.contains("apsel")) continue; let v; try { v = el.getBBox(); } catch (e) { continue; } if (!v.width || Math.abs(v.y + v.height / 2 - cy) > 24 || v.x > X1 + 30 || v.x + v.width < X0 - 30) continue; X0 = Math.min(X0, v.x); Y0 = Math.min(Y0, v.y); X1 = Math.max(X1, v.x + v.width); Y1 = Math.max(Y1, v.y + v.height); }
          b = [X0, Y0, X1 - X0, Y1 - Y0]; }
        set({ class: "apsel", "pointer-events": "none", fill: "none", stroke: s ? "#1565C0" : "#0A84FF", "stroke-width": 3.2, rx: 9, x: b[0] - 4, y: b[1] - 4, width: b[2] + 8, height: b[3] + 8 }); if (s) z.setAttribute("stroke-dasharray", "7 4"); at.appendChild(z);
      });
    });
  }

  function click(e) {
    const x = e.target.closest("[data-ap]"); if (!x) return; e.stopPropagation(); const i0 = x.dataset.ap.indexOf(":"), c = i0 < 0 ? x.dataset.ap : x.dataset.ap.slice(0, i0), v = i0 < 0 ? "" : x.dataset.ap.slice(i0 + 1), r = ST.r, inf = () => window.ppInfo && ppInfo(r.nm, r.L.map((o) => o.acc));
    if (c === "x") return close();
    if (c === "back") { const z = ST.hist.pop(); ST.lp = z.lp || null; ST.r = z.lp ? z.r : z; ST.orig = null; ST.tx = null; if (ST.lp && window.lp && lp.st.P && lp.st.P !== ST.lp) return lp.open(ST.lp.i, { keep: 2 }); return paint(); }
    if (c === "min") { ST.man = 1; ST.hold = 0; tuck(1); return; }
    if (c === "side") { ST.side = ST.side === "r" ? "l" : "r"; ST.sd = 1; return paint(); }
    if (c === "o") { const n = recK(v); if (n) { ST.hist.push(ST.lp ? { r, lp: ST.lp } : r); open(n, { keep: 1 }); } return; }
    if (c === "w") { ST.w = +v; return paint(); }
    if (c === "tx") return txModal(+v);
    if (c === "in" || c === "out" || c === "all") return table(c);
    if (c === "tb") { const b = below(r); if (!b) return table(); const t = document.querySelector("header.top"); scrollTo(0, scrollY + b.getBoundingClientRect().top - (t ? t.getBoundingClientRect().height : 60) - 10); ST.go = Date.now(); tuck(1); return; }
    if (c === "orig") { const o = ST.orig; return o && o.f(); }
    if (c === "go" || c === "one") return go_(c === "one");
    if (c === "pick") { if (!selR(r)) tog(r); ST.multi = 1; tray(); if (nar()) close(); else paint(); return toast("กดบัญชีอื่นในผังเพื่อเลือกเพิ่ม"); }
    if (c === "full") { const z = accRows().rows.find((q) => r.L.some((o) => KY(q.acc) === o.k)); if (z) return accDetail(z.k); const k = inf(); if (k) { offFs(); close(); return ppOpen({ k: k.k }); } return; }
    if (c === "pp") { const k = inf(); offFs(); close(); return k && ppOpen({ k: k.k }); }
    if (c === "nw") { offFs(); close(); return ppNews(v); }
    if (c === "tk") return window.ppTask && ppTask(v);
    if (c === "u") { LA.sel.delete(v); return chg(); }
    if (c === "clr") { ST.multi = 0; LA.sel.clear(); return chg(); }
    if (c === "netw" || c === "path") return run(c);
    if (c === "ab") { ST.multi = 0; close(); return abFromSel(); }
    if (c === "keys") return window.anaKeys && anaKeys();
  }
  let PASS = 0;
  document.addEventListener("click", (e) => {
    const t = e.target; if (PASS || e.button || !t.closest || !on() || !t.closest("#main svg") || t.closest("#modal")) return;
    const h = t.closest(".bqfl,.avkch1,.avsq,.lvmn,.chfm,#flow"); if (h && h._skip && Date.now() - h._skip < 250) return;
    const many = e.ctrlKey || e.metaKey || e.shiftKey || ST.multi; if (!many && window.lp && lp.hit(e)) { e.preventDefault(); e.stopImmediatePropagation(); return; } const b = boxAt(t, e.clientX, e.clientY); if (!b || !b.r) return;
    if (many) { e.preventDefault(); e.stopImmediatePropagation(); tog(b.r); return; }
    const row = t.closest(".avsq [data-avti]"), nv = t.closest("[data-nvf],[data-ce],[data-lac],.fab[data-fae],.chf [data-go]");
    if (row || nv) { e.preventDefault(); e.stopImmediatePropagation(); return open(b.r, { el: b.el, tx: row ? +row.dataset.avti : null, orig: nv ? { t: nv.dataset.ce != null ? "การถอน / ฝากเงินสดครั้งนี้" : nv.dataset.go != null ? "ข้อมูลเดิมของกล่องนี้ในผัง" : nv.dataset.fae != null ? "รายการของเส้นนี้" : "ผังและรายการของกล่องนี้", f: () => { PASS = 1; try { nv.dispatchEvent(new MouseEvent("click", { bubbles: true })); } finally { PASS = 0; } } } : null }); }
    const q = b.el.getBoundingClientRect(), el = { getBoundingClientRect: () => q };
    setTimeout(() => { const m = document.getElementById("modal"); if (m && !m.hidden && m.innerHTML) return; open(b.r, { el }); }, 0);
  }, true);
  document.addEventListener("click", (e) => { if (!on() || (e.target.closest && e.target.closest("#acPan,#apTray"))) return; setTimeout(() => { tray(); if (ST.r || (LAon() && LA.sel.size)) mark(); }, 260); });
  document.addEventListener("keydown", (e) => { if (e.key !== "Escape" || (!ST.r && !ST.multi)) return; const m = document.getElementById("modal"); if (m && !m.hidden && m.innerHTML) return; if (window.lp && lp.st.f && lp.st.k) return; e.stopImmediatePropagation(); e.preventDefault(); if (ST.r) close(); else { ST.multi = 0; tray(); } }, true);
  let MT = 0; new MutationObserver((L) => { if (!ST.r && !(LAon() && LA.sel.size)) return; const me = (n) => n.nodeType === 1 && n.classList && n.classList.contains("apsel"); if (!L.some((m) => [...m.addedNodes, ...m.removedNodes].some((n) => n.nodeType === 1 && !me(n)))) return; clearTimeout(MT); MT = setTimeout(mark, 180); }).observe(document.getElementById("main") || document.body, { childList: true, subtree: true });
  let T0 = ""; new MutationObserver(() => { const t = typeof TAB === "undefined" ? "" : TAB; if (t !== T0) { T0 = t; if (ST.r) close(); if (window.lp) lp.quit(); ST.multi = 0; tray(); } }).observe(document.getElementById("main") || document.body, { childList: true });
  window.apKey = { clear: () => { if (ST.r) close(); ST.multi = 0; if (LAon() && LA.sel.size) LA.sel.clear(); chg(); }, run: (k) => run(k), at: (t, x, y) => boxAt(t, x, y), open: (r, el) => open(r, { el }), tog: (r) => tog(r), ids: (r) => idsR(r), sel: (r) => selR(r), has: () => !!ST.r || (LAon() && LA.sel.size > 0) };
  const KD = (a) => String(a || "").replace(/\D/g, "").replace(/^0+/, "");
  const openPv = (q, keep) => { const L = []; q.a.forEach(([b, a]) => { if (!a) return; const o = MK(a) ? parse(`${b} ${a}`, q.nm)[0] : idx().m.get(KY(a)); if (o && !L.includes(o)) L.push(o); }); const r = L.length ? rec(L, q.nm) : { L, nm: q.nm, col: q.col, key: "pv|" + q.id }; r.pv = q.id; r.org = q.org; r.ow = q.ow || ""; r.on = q.ow ? new Map(q.a.map((x) => [KD(x[1]), x[2]])) : null; r.sub = q.a.filter((x) => x[1]).slice(0, 2).map((x) => x.slice(0, 2).join(" ") + (q.ow && x[2] ? ` ${x[2]}` : "")).join(" , ") + (q.na > 2 ? ` และอีก ${q.na - 2} บัญชี` : ""); if (keep && ST.r && ST.tk) { ST.r = r; ST.lp = null; const m = ST.man; paint(); ST.man = m; return tuck(1); } open(r); };
  const isL = () => !!(history.state && history.state.lay === "acpan"), auto = () => { MAN = 0; KEEP = 0; try { history.scrollRestoration = "auto"; } catch (e) { } };
  const stay = () => { if (MAN && isL()) KEEP = 1; };
  addEventListener("popstate", () => { if (isL()) return; if (!MAN) { if (history.scrollRestoration === "manual") auto(); return; }     const k = KEEP; if (!k) scrollTo(0, Y0); auto(); });
  window.acPan = { stay, openPv, redraw: () => { if (ST.r && !panel().hidden) paint(); }, recA: (ai) => recK(KY(DB.accounts[ai].acc)), recC: (ci) => { const c = ci != null && DB.cps[ci]; if (!c || !c[0]) return null; const A = parse(`${c[2]} ${c[0]}`, c[1]); return A.length ? rec(A, A[0].name || c[1]) : null; }, show: (r, P_, keep) => { if (keep === 1 && ST.r) ST.hist.push(ST.lp ? { r: ST.r, lp: ST.lp } : ST.r); ST.tk = 0; open(r, { lp: P_, keep }); }, tuck, open: (acc) => { const r = recK(KY(acc)); if (r) open(r); return !!r; }, at: boxAt, flow: (acc, w) => { const r = recK(KY(acc)); return r ? flow(r, w || null) : null; }, close, st: ST, tog, idx, run, go: go_, mark };
})();
