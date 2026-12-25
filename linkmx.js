/* ตารางความเชื่อมโยงคนละคน (ผู้ใช้อนุมัติภาพ 15 ธ.ค. 69 ; เฉพาะเว็บที่เปิด per)
   เลือกคน / บัญชีตั้งแต่ 2 คน = ตาราง แถว = ผู้โอน คอลัมน์ = ผู้รับ
   ช่องเขียว = โอนตรง · ช่องส้ม = ไม่โอนตรง มีบัญชีคนกลาง (1 ทอด) · ช่องส้มอ่อน = ผ่านคนกลาง 2 ทอด · ช่องเทา = ไม่พบ
   บัญชีหลายบัญชีของคนเดียวกัน (ชื่อเดียวกัน / ไทย-อังกฤษ) รวมเป็นคนเดียว = อาจเป็นคนเดียวกัน ยังไม่ยืนยัน
   ใช้กราฟ nvGraph + กล่อง laEnts ของ linkan.js (ไม่เขียนตัวคำนวณกราฟใหม่) */
(function () {
  "use strict";
  const MAXP = 12;
  const on = () => typeof perOn === "function" && perOn() && typeof nvGraph === "function";
  window.lmxOk = (n) => on() && n >= 1;
  if (typeof LA_FN !== "undefined") LA_FN.mx = ["ตารางความเชื่อมโยง", "laNet", 1, "เลือกคน / บัญชี : ตารางคนละคน (เลือกคนเดียว = เทียบกับทุกคนที่มี statement) แถว = ผู้โอน คอลัมน์ = ผู้รับ · เขียว = โอนตรง · ส้ม = ไม่โอนตรงแต่มีบัญชีคนกลาง · เทา = ไม่พบความเชื่อมโยง · บัญชีหลายบัญชีของคนเดียวกันรวมเป็นคนเดียว (อาจเป็นคนเดียวกัน ยังไม่ยืนยัน)"];
  const nk = (s) => String(s || "").replace(/^(นาย|นางสาว|นาง|น\.ส\.|MR\.?|MRS\.?|MISS|MS\.?)\s*/i, "").replace(/[\s.]/g, "").toUpperCase();
  function persons(E) {                                             // กล่อง -> คน
    const par = E.map((_, i) => i), f = (i) => (par[i] === i ? i : (par[i] = f(par[i]))), u = (a, b) => { a = f(a); b = f(b); if (a !== b) par[b] = a; };
    for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const a = E[i], b = E[j]; if (a.grp || b.grp) continue;
      if (nk(a.lab) && nk(a.lab) === nk(b.lab)) { u(i, j); continue; } if (typeof nmSameName === "function" && nmSameName(a.lab, b.lab)) u(i, j); }
    const P = [], at = new Map();
    E.forEach((en, i) => { const r = f(i); let p = at.get(r); if (p == null) { at.set(r, (p = P.length)); P.push({ ents: [], nodes: [], lab: en.lab, col: en.col, grp: en.grp, subs: [] }); }
      const q = P[p]; q.ents.push(i); q.nodes.push(...en.nodes); if (en.sub) q.subs.push(en.sub);
      if (!/[ก-๙]/.test(q.lab) && /[ก-๙]/.test(en.lab)) { q.lab = en.lab; q.col = en.col; } });   // ชื่อไทยก่อน
    P.forEach((p) => { p.n = p.ents.length; });
    return P;
  }
  function refs(G, P) {                                             // เลือกคนเดียว = เทียบกับทุกคนที่มี statement (รวมบัญชีชื่อเดียวกัน)
    const used = new Set(); P.forEach((p) => p.nodes.forEach((x) => used.add(x))); const R = [];
    (DB.accounts || []).forEach((a, ai) => { if (typeof hidSkip === "function" && hidSkip(ai)) return; const x = G.id.get(acK(ai)); if (x == null || used.has(x)) return;
      let p = R.find((q) => nk(q.lab) === nk(a.name) || (typeof nmSameName === "function" && nmSameName(q.lab, a.name)));
      if (!p) R.push((p = { ents: [], nodes: [], lab: a.name, col: typeof accCol === "function" ? accCol(ai) : "#90A4AE", grp: false, subs: [], ref: 1 }));
      p.nodes.push(x); p.subs.push(`${a.bank} ${a.acc}`); p.n = p.subs.length; used.add(x); });
    return R;
  }
  window.lmxCalc = function (G, X, o) {
    let P = persons(X.E); const one = P.length === 1; if (one) P = P.concat(refs(G, P)); const m = P.length, pOf = new Int32Array(G.n).fill(-1); P.forEach((p, i) => p.nodes.forEach((x) => { pOf[x] = i; }));
    const skip = (x) => !!(o && o.skip && typeof nvMerch === "function" && nvMerch(G, x));
    const C = []; for (let i = 0; i < m; i++) { C.push([]); for (let j = 0; j < m; j++) C[i].push({ es: [], via: new Map(), h3: 0 }); }
    const hitN = new Set(), hitE = new Set(); P.forEach((p) => p.nodes.forEach((x) => hitN.add(x)));
    const mid = new Map();                                          // คนกลาง x -> {from: Map(p -> edges)}
    for (let i = 0; i < m; i++) for (const s of P[i].nodes) for (const e of G.out[s]) { const v = G.eV[e], j = pOf[v];
      if (j >= 0) { if (j !== i) C[i][j].es.push(e); if (!one || j === i || (i && j)) continue; }   // เลือกคนเดียว : ผู้มี statement คนอื่นเป็นคนกลางได้
      if (skip(v)) continue; let r = mid.get(v); if (!r) mid.set(v, (r = new Map())); let L = r.get(i); if (!L) r.set(i, (L = [])); L.push(e); }
    for (const [x, from] of mid) for (const e of G.out[x]) { const j = pOf[G.eV[e]], kx = pOf[x]; if (j < 0 || j === kx) continue;
      for (const [i, L] of from) { if (i === j || (one && i && j)) continue; let c = C[i][j].via.get(x); if (!c) C[i][j].via.set(x, (c = { a: L, b: [] })); c.b.push(e); } }
    for (let i = 0; i < m; i++) {                                    // 2 ทอดผ่านคนกลาง (เฉพาะช่องที่ยังไม่พบ)
      const need = []; for (let j = 0; j < m; j++) if (j !== i && !(one && i && j) && !C[i][j].es.length && !C[i][j].via.size) need.push(j); if (!need.length) continue;
      const d1 = new Set(); for (const [x, from] of mid) if (from.has(i) && pOf[x] < 0) d1.add(x);
      const d2 = new Map(); for (const x of d1) for (const e of G.out[x]) { const v = G.eV[e]; if (pOf[v] >= 0 || d1.has(v) || skip(v)) continue; let L = d2.get(v); if (!L) d2.set(v, (L = [])); L.push([x, e]); }
      for (const [y, L] of d2) for (const e of G.out[y]) { const j = pOf[G.eV[e]]; if (j < 0 || j === i || !need.includes(j)) continue; const c = C[i][j]; c.h3++;
        if (!c.ch) c.ch = []; if (c.ch.length < 400) for (const [x, e1] of L) { c.ch.push({ x, y, a: mid.get(x).get(i), e1, e2: e }); if (c.ch.length >= 400) break; } } }
    const R = new Map();                                            // ตารางคนกลาง
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const c = C[i][j]; if (one && i && j) { c.es = []; c.via.clear(); }
      const s = (es) => { let v = 0, n = 0; for (const e of es) { v += G.W[e]; n += G.C[e]; } return { v, n }; };
      Object.assign(c, s(c.es)); c.es.forEach((e) => hitE.add(e));
      for (const [x, z] of c.via) { hitN.add(x); z.a.forEach((e) => hitE.add(e)); z.b.forEach((e) => hitE.add(e));
        let r = R.get(x); if (!r) R.set(x, (r = { x, es: new Set(), prs: new Set(), vIn: 0, vOut: 0, n: 0 })); r.prs.add(i + ">" + j); z.a.forEach((e) => r.es.add(e)); z.b.forEach((e) => r.es.add(e)); } }
    const rows = [...R.values()].map((r) => { const es = [...r.es]; let vIn = 0, vOut = 0, n = 0; for (const e of es) { if (G.eV[e] === r.x) vIn += G.W[e]; else vOut += G.W[e]; n += G.C[e]; }
      const I = nvInf(G, r.x); return { x: r.x, I, gl: nvGl(I.g), es, vIn, vOut, n, pairs: r.prs.size, prl: [...r.prs].map((k) => { const [a, b] = k.split(">").map(Number); return `${P[a].lab} → ${P[b].lab}`; }).join(" · ") }; })
      .sort((p, q) => q.pairs - p.pairs || (q.vIn + q.vOut) - (p.vIn + p.vOut));
    const st = (i, j) => (C[i][j].es.length ? "d" : C[i][j].via.size ? "v" : C[i][j].h3 ? "w" : "n");
    const link = P.map((_, i) => P.some((__, j) => j !== i && (st(i, j) !== "n" || st(j, i) !== "n")));
    return { P, C, st, link, rows, among: [], hitN, hitE, one, big: m > (one ? 40 : MAXP) };
  };
  const cut = (s, n) => (typeof laCut === "function" ? laCut(s, n) : String(s).slice(0, n));
  const E = (s) => (typeof esc === "function" ? esc(s) : String(s));
  window.lmxSum = function (R) {
    const m = R.P.length; let d = 0, v = 0, w = 0; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (i !== j && !(R.one && i && j)) { const s = R.st(i, j); if (s === "d") d++; else if (s === "v") v++; else if (s === "w") w++; }
    const nl = R.link.filter((x) => !x).length;
    if (R.one) { const k = R.P.filter((p, j) => j && (R.st(0, j) !== "n" || R.st(j, 0) !== "n")).length; return `<b>${E(R.P[0].lab)} เชื่อมกับผู้มี statement ${k} / ${m - 1} คน</b> · โอนตรง ${d} ช่อง · ผ่านคนกลาง ${v + w} ช่อง`; }
    return `<b>${nl ? `เชื่อมโยง ${m - nl} / ${m} คน` : `เชื่อมโยงกันทุกคน ${m} / ${m} คน`}</b> · โอนตรง ${d} ช่อง · ผ่านคนกลาง ${v + w} ช่อง`;
  };
  window.lmxChip = (R) => { if (R.one) return `ตารางความเชื่อมโยง ${R.P.length} คน`; const nl = R.link.filter((x) => !x).length, m = R.P.length; return nl ? `เชื่อมโยง ${m - nl} / ${m} คน` : `เชื่อมโยงกันทุกคน ${m} คน`; };
  window.lmxH = function (R) {
    const P = R.P, m = P.length, MM = typeof M === "function" ? M : (v) => v;
    if (R.big) return `<div class="lmx-w"><span class="lawarn">เลือก ${m} คน — ตารางแสดงได้ไม่เกิน ${MAXP} คน เลือกน้อยลง หรือใช้ เทียบ 2 ฝั่ง A ⇄ B</span></div>`;
    const hd = (p) => `<span class="lmxn" style="--c:${p.col}" title="${E(p.lab + (p.subs.length ? " · " + p.subs.join(" · ") : ""))}">${E(cut(p.lab, 22))}</span>${p.n > 1 ? `<small>${p.n} บัญชี</small>` : ""}${p.nodes.length ? "" : `<small class="lmxz">ไม่มีรายการในช่วงนี้</small>`}${p.ref ? "" : `<small class="lmxme">ที่เลือก</small>`}`;
    const cell = (i, j) => { if (i === j) return `<td class="x">—</td>`; const c = R.C[i][j], s = R.st(i, j);
      if (s === "d") return `<td class="d"><button type="button" data-la="mxc" data-p="${i}" data-q="${j}" title="ดูรายการโอนตรงทุกครั้ง"><b>${MM(c.v)}</b><small>${fmt0(c.n)} ครั้ง${c.via.size ? ` · + คนกลาง ${fmt0(c.via.size)}` : ""}</small></button></td>`;
      if (s === "v") return `<td class="v"><button type="button" data-la="mxc" data-p="${i}" data-q="${j}" title="ดูคนกลางและรายการ">ไม่โอนตรง<small>ผ่านคนกลาง ${fmt0(c.via.size)} ราย</small></button></td>`;
      if (s === "w") return `<td class="w"><button type="button" data-la="mxc" data-p="${i}" data-q="${j}" title="ดูคนกลาง 2 ทอดและรายการ">ไม่โอนตรง<small>ผ่านคนกลาง 2 ทอด · ${fmt0(new Set((c.ch || []).map((z) => z.x + ">" + z.y)).size)} สาย</small></button></td>`;
      return `<td class="n">ไม่พบ</td>`; };
    if (R.one) { const o = P.slice(1), cl = (i, j) => cell(i, j).replace("<td", '<td');
      const nc = o.filter((p, q) => R.st(0, q + 1) === "n" && R.st(q + 1, 0) === "n");
      return `<div class="lmx-w"><div class="lmx-s"><table class="lmx lmx1"><thead><tr><th class="lmxc">ผู้มี statement</th><th>${hd(P[0])}<small>โอนให้ →</small></th><th>${hd(P[0])}<small>← รับจาก</small></th></tr></thead><tbody>`
        + o.map((p, q) => `<tr><th>${hd(p)}</th>${cell(0, q + 1)}${cell(q + 1, 0)}</tr>`).join("") + `</tbody></table></div>`
        + `<div class="lmxk"><span><i class="d"></i>โอนตรง (กด = รายการทุกครั้ง)</span><span><i class="v"></i>ผ่านคนกลาง 1 ทอด / 2 ทอด (กด = ดูคนกลางและรายการ)</span><span><i class="n"></i>ไม่พบความเชื่อมโยง</span></div>`
        + `<div class="lmxr">${nc.length ? `<span class="lmxu">ไม่พบความเชื่อมโยงกับ : ${nc.map((p) => `<b>${E(p.lab)}</b>`).join(" · ")}</span>` : `<span class="muted">เชื่อมกับผู้มี statement ทุกคน</span>`}</div>`
        + `<p class="muted lmxt">เลือกคนเดียว = เทียบกับทุกคนที่มี statement (ไม่รวมบัญชีที่ซ่อน) · ยอด = ยอดรวมทุกรายการในช่วงที่กรอง · บัญชีหลายบัญชีของคนเดียวกันรวมเป็นคนเดียว = อาจเป็นคนเดียวกัน ยังไม่ยืนยัน · คนกลาง = บัญชีที่รับเงินจากฝั่งหนึ่งแล้วโอนให้อีกฝั่ง · ตารางคนกลาง 1 ทอดอยู่ด้านล่าง</p></div>`; }
    const nl = P.filter((_, i) => !R.link[i]);
    return `<div class="lmx-w"><div class="lmx-s"><table class="lmx"><thead><tr><th class="lmxc">ผู้โอน ↓ / ผู้รับ →</th>${P.map((p) => `<th>${hd(p)}</th>`).join("")}</tr></thead><tbody>`
      + P.map((p, i) => `<tr><th>${hd(p)}</th>${P.map((_, j) => cell(i, j)).join("")}</tr>`).join("") + `</tbody></table></div>`
      + `<div class="lmxk"><span><i class="d"></i>โอนตรง (กด = รายการทุกครั้ง)</span><span><i class="v"></i>ไม่โอนตรง มีบัญชีคนกลาง (กด = ดูคนกลาง)</span><span><i class="n"></i>ไม่พบความเชื่อมโยง</span></div>`
      + `<div class="lmxr">${nl.length ? `<span class="lmxu">ไม่เชื่อมโยงกับใครเลย : ${nl.map((p) => `<b>${E(p.lab)}</b>`).join(" · ")}</span>` : `<span class="muted">ไม่มีคนที่ไม่เชื่อมโยงกับใครเลย</span>`}</div>`
      + `<p class="muted lmxt">ยอด = ยอดรวมทุกรายการในช่วงที่กรอง · บัญชีหลายบัญชีของคนเดียวกัน (ชื่อเดียวกัน / ไทย-อังกฤษ) รวมเป็นคนเดียว = อาจเป็นคนเดียวกัน ยังไม่ยืนยัน · บัญชีที่ยังไม่มี statement เห็นเฉพาะรายการกับบัญชีที่มี statement · ตารางคนกลางด้านล่าง = บัญชีที่รับเงินจากคนหนึ่งแล้วโอนให้อีกคน</p></div>`;
  };
  window.lmxCfg = function (R, acc, acn, grp, rk, node) {
    return { cols: [["#", () => 0, "n"], acc, acn, ["เชื่อมระหว่าง", (r) => r.prl, "t", (r) => `<small>${E(r.prl)}</small>`], ["กี่คู่", (r) => r.pairs, "a"], laAm("รับจากที่เลือก", (r) => r.vIn), laAm("โอนให้ที่เลือก", (r) => r.vOut), ["ครั้ง", (r) => r.n, "a"], grp],
      facets: [["g", "ทุกกลุ่ม", (r) => r.gl]], onRow: node, rowAttr: rk, title: "บัญชีคนกลาง" };
  };
  window.lmxClick = function (R, b) {
    const G = LA.G, i = +b.dataset.p, j = +b.dataset.q, c = R.C[i] && R.C[i][j]; if (!c) return; const A = R.P[i], B = R.P[j], s = R.st(i, j);
    if (s === "d") return laTx(`โอนตรง: ${A.lab} → ${B.lab}`, `${fmt(c.v)} บาท · ${fmt0(c.n)} ครั้ง`, c.es.map((e) => ({ e })), false, [...new Set(c.es.flatMap((e) => [G.eU[e], G.eV[e]]))]);
    if (s === "v") { const L = []; for (const [, z] of c.via) { z.a.forEach((e) => L.push({ e, hop: 1 })); z.b.forEach((e) => L.push({ e, hop: 2 })); }
      const names = [...c.via.keys()].map((x) => nvInf(G, x).lab);
      return laTx(`${A.lab} → คนกลาง → ${B.lab}`, `คนกลาง ${fmt0(c.via.size)} ราย : ${names.slice(0, 6).join(" · ")}${names.length > 6 ? ` และอีก ${names.length - 6} ราย` : ""} · ทอด 1 = ${A.lab} โอนให้คนกลาง · ทอด 2 = คนกลางโอนให้ ${B.lab} · เป็นข้อเท็จจริงทางบัญชี ไม่ใช่การระบุตัวเงิน`, L, true, [...new Set(L.flatMap((z) => [G.eU[z.e], G.eV[z.e]]))]); }
    if (s === "w") { const L = [], seen = new Set(), add = (e, hop) => { const k = e + "|" + hop; if (seen.has(k)) return; seen.add(k); L.push({ e, hop }); };
      for (const z of c.ch || []) { (z.a || []).forEach((e) => { if (G.eV[e] === z.x) add(e, 1); }); add(z.e1, 2); add(z.e2, 3); }
      const ch = [...new Set((c.ch || []).map((z) => nvInf(G, z.x).lab + " → " + nvInf(G, z.y).lab))];
      return laTx(`${A.lab} → คนกลาง 2 ทอด → ${B.lab}`, `${fmt0(ch.length)} สาย : ${ch.slice(0, 5).join(" · ")}${ch.length > 5 ? ` และอีก ${ch.length - 5} สาย` : ""} · ทอด 1 = ${A.lab} โอนให้คนกลางแรก · ทอด 2 = คนกลางแรกโอนให้คนกลางที่สอง · ทอด 3 = โอนให้ ${B.lab} · เป็นข้อเท็จจริงทางบัญชี ไม่ใช่การระบุตัวเงิน`, L, true, [...new Set(L.flatMap((z) => [G.eU[z.e], G.eV[z.e]]))]); }
  };
  const css = document.createElement("style");
  css.textContent = ".lmx-w{margin:6px 0 10px}.lmx-s{overflow-x:auto}.lmx{border-collapse:separate;border-spacing:3px;font-size:12.5px;min-width:100%}.lmx th,.lmx td{border-radius:8px;padding:0;text-align:center;vertical-align:middle;min-width:96px}.lmx thead th{font-weight:600;padding:6px 6px;background:var(--sd,#F3F6FA);color:var(--tx,#1D1D1F)!important}.lmx tbody th{font-weight:600;text-align:left;padding:6px 8px;background:var(--sd,#F3F6FA);color:var(--tx,#1D1D1F)!important;min-width:120px;position:static}.lmx th small{display:block;font-weight:400;color:var(--mut,#6E6E73);font-size:11px}.lmx th small.lmxz{color:#A32D2D}.lmxn{display:inline-block;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-left:4px solid var(--c);padding-left:5px;vertical-align:middle}.lmxc{font-weight:400!important;color:var(--mut,#6E6E73);font-size:11.5px}.lmx td button{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;min-height:46px;padding:5px 6px;cursor:pointer;border-radius:8px;line-height:1.25}.lmx td button:hover{outline:2px solid #185FA5}.lmx td button b{font-weight:700}.lmx td small{font-size:11px;opacity:.85}.lmx td.d{background:#EAF3DE;color:#27500A}.lmx td.v{background:#FAEEDA;color:#633806}.lmx td.w{background:#FDF6EA;color:#7A4A0B}.lmx td.n{background:var(--card,#fff);color:var(--mut,#8A8A90);border:1px dashed var(--ln,#D9DEE6);min-height:46px;height:46px}.lmx td.x{background:repeating-linear-gradient(45deg,var(--sd,#F3F6FA),var(--sd,#F3F6FA) 5px,transparent 5px,transparent 10px);color:var(--mut,#8A8A90)}.lmxk{display:flex;flex-wrap:wrap;gap:12px;margin:8px 2px 4px;font-size:12px;color:var(--mut,#5F5E5A)}.lmxk i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:4px}.lmxk i.d{background:#EAF3DE;border:1px solid #97C459}.lmxk i.v{background:#FAEEDA;border:1px solid #EF9F27}.lmxk i.n{border:1px dashed #B4B2A9}.lmxr{margin:4px 2px;font-size:13px}.lmxu{color:#A32D2D}.lmxt{font-size:11.5px;margin:4px 2px 0}.lmx th small.lmxme{color:#185FA5}.lmx1 td{min-width:150px}";
  document.head.appendChild(css);
})();
