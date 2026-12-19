/* ค้นหาความเชื่อมโยง ฝั่ง A ⇄ ฝั่ง B (ผู้ใช้เลือกภาพข้อเสนอ 2 ข. 9 ธ.ค. 69)
   - ช่องค้นหา 2 ฝั่งแยกกัน แต่ละฝั่งเลือกได้หลายรายการ : บัญชีที่มี statement / บัญชีที่ยังไม่มี statement (ปรากฏใน statement ของบัญชีอื่น) / ผู้บริจาค
   - ผล : เงินบริจาคเข้า (ผู้บริจาค → บัญชีที่รับ) · โอนตรง A → B และ B → A · เส้นทางไม่เกิน K ทอด · บัญชีที่เชื่อมทั้ง 2 ฝั่ง (คู่โอนร่วม / สะพาน)
   - ฝั่ง B ว่าง = เงินจากฝั่ง A ไปต่อที่ใดบ้าง (ทอดแรก) + ปุ่มไล่เงินผู้บริจาค / Timeline ก้อนเงิน
   - กราฟ = nvGraph ของ netview.js ตามช่วงวันที่ / ยอดขั้นต่ำของหน้าวิเคราะห์ ; ตัวคำนวณเส้นทาง / คู่โอนร่วม = laPaths / laCommon ของ linkan.js (ห้ามเขียนซ้ำ)
   - ผู้บริจาคไม่ใช่บัญชีในเครือข่าย (เงินบริจาคเข้าบัญชีรับบริจาคเป็นยอดรวมรายเดือน) : เริ่มจากบัญชีที่รับเงินบริจาคของผู้บริจาค + บัญชีของผู้บริจาคเองถ้าปรากฏเป็นคู่โอน
   ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่การสรุปบทบาท ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
var AB = { A: new Map(), B: new Map(), tab: { A: "all", B: "all" }, q: { A: "", B: "" }, K: 3, und: false, tm: true, skip: true, R: null, FI: null };
const AB_LIM = 60, AB_TABS = [["all", "ทุกบัญชี"], ["stm", "มี statement"], ["nos", "ไม่มี statement"], ["don", "ผู้บริจาค"]];
const abNs = (t) => String(t || "").toLowerCase().replace(/[\s\-]/g, "");
const abFI = () => AB.FI || (AB.FI = laFindIdx());

const abNm = () => typeof perOn === "function" && perOn() && typeof nmExpand === "function", abNmOf = (r) => r.I.lab;
function abAuto() {                                                      // เว็บที่เปิด per : ทั้ง 2 ฝั่งมีบัญชี = ค้นหาเอง (ไม่ต้องกดปุ่ม)
  if (!abNm() || !document.getElementById("abRes")) return; clearTimeout(abAuto.t); const sig = [...AB.A.keys()].sort().join() + "|" + [...AB.B.keys()].sort().join() + "|" + AB.K + AB.und + AB.tm + AB.skip;
  if (!AB.A.size || !AB.B.size || sig === abAuto.sig) return; abAuto.t = setTimeout(() => { abAuto.sig = sig; abRun(); }, 650);
}
function abFromSel() {                                                   // หน้าต่างเลือกบัญชี -> ฝั่ง A = ที่เลือกอยู่ (ทั้งกลุ่ม / ชื่อเดียวกัน แตกเป็นรายบัญชี)
  const FI = abFI(), G0 = FI.G, by = new Map(FI.rows.map((r) => [G0.K[r.x], r])), put = (r) => { if (r) AB.A.set("a:" + G0.K[r.x], { t: "a", k: G0.K[r.x], lab: r.I.lab, sub: r.I.sub, stm: !!r.I.stm, col: r.I.col }); };
  AB.A = new Map(); AB.R = null; abAuto.sig = "";
  for (const k of LA.sel.keys()) { if (k[0] === "G") { const g = +k.slice(1); FI.rows.filter((r) => r.I.g === g && r.I.stm).forEach(put); continue; } const sa = typeof laSA === "function" ? laSA(k) : null; if (sa) { sa.forEach((ai) => put(by.get(acK(ai)))); continue; } put(by.get(k)); }
  abOpen(); setTimeout(() => { const q = document.querySelector('[data-abq="B"]'); if (q) q.focus(); }, 60); if (AB.A.size) toast(`ฝั่ง A = ที่เลือกไว้ ${fmt0(AB.A.size)} บัญชี — เลือกฝั่ง B แล้วระบบค้นหาให้เอง`);
}
function abOpen(pre) {
  if (typeof nvGraph !== "function" || typeof laPaths !== "function") return toast("หน้าต่างนี้ต้องใช้ข้อมูลเครือข่ายบัญชี (โหลดไม่ได้)");
  if (pre && pre.donors) loadDonors().then((D) => { for (const i of pre.donors) { const d = D.d[i]; if (d) AB.A.set("d:" + i, { t: "d", i, lab: d[2] || `${d[1]} ${d[0]}`, sub: `${d[1]} ${d[0]}` }); } abPaint("A"); });
  AB.R = null;
  openModal(`<div class="abh"><h3>${IC("swap", 18)} ค้นหาความเชื่อมโยง ฝั่ง A ⇄ ฝั่ง B</h3><span class="hx">${typeof infoI === "function" ? infoI("เลือกบัญชีฝั่ง A และฝั่ง B ได้ฝั่งละหลายรายการ — ทั้งบัญชีที่มี statement บัญชีที่ยังไม่มี statement (ปรากฏใน statement ของบัญชีอื่น) และผู้บริจาค · ระบบหาโอนตรง 2 ทิศ เส้นทางไม่เกินกี่ทอด และบัญชีที่ทำรายการกับทั้ง 2 ฝั่ง · เว้นฝั่ง B ว่าง = ดูว่าเงินจากฝั่ง A ไปต่อที่ใด · ใช้ช่วงวันที่และยอดขั้นต่ำของหน้าวิเคราะห์ · ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่การสรุปบทบาท") : ""}${ibx("x", "ปิด", 'data-abx="1"')}</span></div>
    <div class="abgrid">${["A", "B"].map((s) => `<div class="abside ab${s}" data-side="${s}"><div class="abst"><b>ฝั่ง ${s}</b><span id="abN${s}" class="muted"></span>${s === "A" ? `<button type="button" class="chip sm" data-absw="1" title="สลับฝั่ง A ⇄ B">⇄ สลับฝั่ง</button>` : ""}</div>
      <div id="abSel${s}" class="absel"></div>
      <div class="abtabs">${AB_TABS.map(([k, l]) => `<button type="button" data-abt="${k}" data-abs="${s}">${l}</button>`).join("")}</div>
      <input type="search" class="abq" data-abq="${s}" placeholder="ค้นชื่อ / เลขบัญชี / ธนาคาร" autocomplete="off">
      <div id="abL${s}" class="ablist"></div></div>`).join("")}</div>
    <div class="abopt">ทอดไม่เกิน <select id="abK">${[2, 3, 4].map((k) => `<option value="${k}"${AB.K === k ? " selected" : ""}>${k}</option>`).join("")}</select>
      <label><input type="checkbox" id="abU"${AB.und ? " checked" : ""}> ไม่ดูทิศเงิน</label>
      <label><input type="checkbox" id="abT"${AB.tm ? " checked" : ""}> เรียงตามเวลา</label>
      <label><input type="checkbox" id="abS"${AB.skip ? " checked" : ""}> ไม่นับร้านค้า / บัญชีกลาง</label>
      <button type="button" class="btn y" data-abgo="1">${IC("search", 15)} ค้นหาความเชื่อมโยง</button>${abNm() ? '<span class="ab-auto">เลือกครบ 2 ฝั่งแล้วระบบค้นหาให้เอง</span>' : ""}<button type="button" class="btn o" data-abclr="1">ล้างทั้ง 2 ฝั่ง</button></div>
    <div id="abRes"></div>`, "wide abm");
  const box = document.getElementById("modalBox");
  box.onclick = abClick; box.oninput = (e) => { const q = e.target.closest("[data-abq]"); if (!q) return; const s = q.dataset.abq; AB.q[s] = q.value; clearTimeout(abOpen._t); abOpen._t = setTimeout(() => abList(s), 220); };
  box.onchange = (e) => { const t = e.target; if (t.id === "abK") AB.K = +t.value; if (t.id === "abU") AB.und = t.checked; if (t.id === "abT") AB.tm = t.checked; if (t.id === "abS") AB.skip = t.checked; abAuto(); };
  for (const s of ["A", "B"]) { const q = box.querySelector(`[data-abq="${s}"]`); q.value = AB.q[s]; abPaint(s); }
}
function abPaint(s) {
  const el = document.getElementById("abSel" + s); if (!el) return;
  el.innerHTML = AB[s].size ? [...AB[s]].map(([k, it]) => `<span class="abchip ${it.t === "d" ? "d" : it.stm ? "s" : "x"}" title="${esc(it.sub || "")}">${esc(it.lab)}${it.t === "d" ? " <small>ผู้บริจาค</small>" : ""}<button type="button" data-abrm="${esc(k)}" data-abs="${s}" title="เอาออก">✕</button></span>`).join("")
    : `<span class="muted">${s === "B" ? "ยังไม่ได้เลือก — เว้นว่าง = ดูว่าเงินจากฝั่ง A ไปต่อที่ใด" : "ยังไม่ได้เลือก"}</span>`;
  const n = document.getElementById("abN" + s); if (n) n.textContent = AB[s].size ? ` · เลือก ${fmt0(AB[s].size)}` : "";
  document.querySelectorAll(`.abtabs [data-abs="${s}"]`).forEach((b) => b.classList.toggle("on", b.dataset.abt === AB.tab[s]));
  abList(s); abAuto();
}
async function abList(s) {
  const el = document.getElementById("abL" + s); if (!el) return;
  const tab = AB.tab[s], q = AB.q[s].trim(), ql = abNs(q), out = [];
  if (tab !== "don") {
    if (tab !== "stm" && ql.length < 2) { el.innerHTML = `<p class="muted">พิมพ์ชื่อ / เลขบัญชีอย่างน้อย 2 ตัวอักษร${tab === "all" ? " (ค้นผู้บริจาคด้วยเมื่อพิมพ์ 3 ตัวขึ้นไป)" : ""}</p>`; if (tab === "all") return; }
    else { const FI = abFI(), G0 = FI.G;
      const ok = (r) => (tab === "stm" ? r.I.stm : tab === "nos" ? !r.I.stm : true);
      let rs = FI.rows.filter((r) => ok(r) && (!ql || abNs(r.s).includes(ql))).sort((a, b) => (b.I.stm ? 1 : 0) - (a.I.stm ? 1 : 0) || b.vIn + b.vOut - a.vIn - a.vOut);
      const itOf = (r) => ({ k: "a:" + G0.K[r.x], it: { t: "a", k: G0.K[r.x], lab: r.I.lab, sub: r.I.sub, stm: !!r.I.stm, col: r.I.col }, m: `${r.st} · ${r.gl || ""} · คู่โอน ${fmt0(r.deg)}` });
      if (abNm() && ql) { const X = nmExpand(rs, FI.rows, abNmOf).filter(ok); rs = rs.concat(X); const C = nmCluster(rs, abNmOf), multi = C.filter((c) => c.length > 1), one = C.filter((c) => c.length === 1).map((c) => c[0]);   /* รายคน (ชื่อไทย-อังกฤษ) */
        el._pp = multi.map((c) => c.map((r) => itOf(r))); multi.forEach((c, i) => { const th = c.filter((r) => nmTh(r, abNmOf)).length, lab = (c.find((r) => nmTh(r, abNmOf)) || c[0]).I.lab; out.push({ pp: i, lab, n: c.length, mix: th && th < c.length }); c.forEach((r) => out.push(itOf(r))); });
        for (const r of one.slice(0, AB_LIM)) out.push(itOf(r)); if (one.length > AB_LIM) out.push({ more: one.length - AB_LIM }); }
      else { for (const r of rs.slice(0, AB_LIM)) out.push(itOf(r)); if (rs.length > AB_LIM) out.push({ more: rs.length - AB_LIM }); } }
  }
  if ((tab === "don" || tab === "all") && ql.length >= 3) {
    let D = null; try { D = await loadDonors(); } catch (e) { /* ไม่มีไฟล์ผู้บริจาค */ }
    if (D) { const mf = dnQ(q), hit = []; D.d.forEach((d, i) => { if (mf(d[0], d[2])) hit.push(i); });
      const tot = new Map(hit.map((i) => [i, 0])); for (const x of D.x) if (tot.has(x[0])) tot.set(x[0], tot.get(x[0]) + x[4]);
      hit.sort((a, b) => tot.get(b) - tot.get(a));
      for (const i of hit.slice(0, tab === "don" ? AB_LIM : 20)) { const d = D.d[i]; out.push({ k: "d:" + i, it: { t: "d", i, lab: d[2] || `${d[1]} ${d[0]}`, sub: `${d[1]} ${d[0]}` }, m: `ผู้บริจาค · ${esc(d[3] || "")} · ${fmt(tot.get(i))} บาท` }); }
      if (!hit.length && tab === "don") out.push({ none: "ไม่พบในรายชื่อผู้บริจาคชุดหลัก — ค้นในผู้บริจาครายย่อยได้ที่ช่องค้นหาหน้าวิเคราะห์" }); }
  } else if (tab === "don") out.push({ none: "พิมพ์ชื่อ / เลขบัญชีผู้บริจาคอย่างน้อย 3 ตัวอักษร" });
  if (AB.q[s].trim() !== q) return;                                     // พิมพ์ต่อระหว่างโหลด
  el.innerHTML = out.length ? out.map((o) => o.pp !== undefined ? `<div class="abpp"><b>${esc(o.lab)}</b><span class="muted">${fmt0(o.n)} บัญชี${o.mix ? " · ชื่อไทย-อังกฤษ อาจเป็นคนเดียวกัน (ยังไม่ยืนยัน)" : ""}</span><button type="button" class="chip sm" data-abpp="${o.pp}" data-abs="${s}">${(el._pp && el._pp[o.pp] || []).every((x) => AB[s].has(x.k)) ? "เอาออกทั้งคน" : "เลือกทั้งคน"}</button></div>` : o.more ? `<p class="muted">อีก ${fmt0(o.more)} บัญชี — พิมพ์ให้เจาะจงขึ้น</p>` : o.none ? `<p class="muted">${esc(o.none)}</p>`
    : `<label class="abr"><input type="checkbox" data-abk="${esc(o.k)}" data-abs="${s}"${AB[s].has(o.k) ? " checked" : ""}><span><b>${esc(o.it.lab)}</b> <small class="muted">${esc(o.it.sub || "")}</small><br><small class="muted">${o.m}</small></span></label>`).join("") : `<p class="muted">ไม่พบ</p>`;
  el._o = new Map(out.filter((o) => o.k).map((o) => [o.k, o.it])); if (!el._pp) el._pp = [];
}
function abClick(e) {
  const t = e.target;
  if (t.closest("[data-abx]")) return closeModal();
  const ck = t.closest("input[data-abk]");
  if (ck) { const s = ck.dataset.abs, k = ck.dataset.abk, it = document.getElementById("abL" + s)._o.get(k); if (ck.checked) AB[s].set(k, it); else AB[s].delete(k); abPaint(s); return; }
  const pp = t.closest("[data-abpp]"); if (pp) { const s = pp.dataset.abs, L = (document.getElementById("abL" + s)._pp || [])[+pp.dataset.abpp] || [], all = L.every((x) => AB[s].has(x.k)); L.forEach((x) => (all ? AB[s].delete(x.k) : AB[s].set(x.k, x.it))); return abPaint(s); }
  const rm = t.closest("[data-abrm]"); if (rm) { AB[rm.dataset.abs].delete(rm.dataset.abrm); return abPaint(rm.dataset.abs); }
  const tb = t.closest("[data-abt]"); if (tb) { AB.tab[tb.dataset.abs] = tb.dataset.abt; return abPaint(tb.dataset.abs); }
  if (t.closest("[data-absw]")) { const a = AB.A; AB.A = AB.B; AB.B = a; const q = AB.q.A; AB.q.A = AB.q.B; AB.q.B = q; abPaint("A"); abPaint("B"); document.querySelectorAll("[data-abq]").forEach((x) => { x.value = AB.q[x.dataset.abq]; }); return; }
  if (t.closest("[data-abclr]")) { AB.A.clear(); AB.B.clear(); AB.R = null; abPaint("A"); abPaint("B"); document.getElementById("abRes").innerHTML = ""; return; }
  if (t.closest("[data-abgo]")) return abRun();
  const a = t.closest("[data-aba]"); if (a) return abAct(a.dataset.aba);
}

/* ---------- คำนวณ ---------- */
function abNodes(G, s) {                                                 // รายการที่เลือก -> โหนดของกราฟ + เงินบริจาคเข้า (ผู้บริจาค → บัญชีที่รับ)
  const N = new Set(), don = [], miss = [];
  for (const it of AB[s].values()) {
    if (it.t === "a") { const x = G.id.get(it.k); if (x != null) N.add(x); else miss.push(it.lab); continue; }
    const d = DN.d[it.i], acc = String(d[0] || ""), x0 = /x/i.test(acc) ? null : G.id.get("n" + dg(acc)); if (x0 != null) N.add(x0);
    const by = new Map();
    for (const r of DN.x) { if (r[0] !== it.i) continue; const ai = DB.accounts.findIndex((a) => dg(a.acc) === dg(DN.t1s[r[1]])); if (ai < 0) continue;
      const x = G.id.get(acK(ai)); let o = by.get(ai); if (!o) by.set(ai, (o = { ai, x, v: 0, n: 0, f: 1e9, l: -1 })); o.v += r[4]; o.n += r[5]; const [f_, l_] = dnFL(r); if (f_ >= 0) { o.f = Math.min(o.f, f_); o.l = Math.max(o.l, l_); } }
    for (const o of by.values()) { if (o.x != null) N.add(o.x); don.push({ it, ...o }); }
    if (x0 == null && !by.size) miss.push(it.lab);
  }
  return { N, don, miss };
}
async function abRun() {
  if (!AB.A.size) return toast("เลือกฝั่ง A อย่างน้อย 1 รายการ");
  if ([...AB.A.values(), ...AB.B.values()].some((it) => it.t === "d")) await loadDonors();
  const res = document.getElementById("abRes"); res.innerHTML = '<p class="muted">กำลังค้นหา…</p>';
  await new Promise((r) => setTimeout(r, 30));
  const G = (LA.G = nvGraph({ from: F.from, to: F.to, min: F.min || 0, mg: false })), A = abNodes(G, "A"), B = abNodes(G, "B");
  for (const x of A.N) B.N.delete(x);
  const ent = new Int32Array(G.n).fill(-1); A.N.forEach((x) => { ent[x] = 0; }); B.N.forEach((x) => { ent[x] = 1; });
  const mk = (i, N, s) => ({ i, k: s, lab: "ฝั่ง " + s, sub: "", col: s === "A" ? "#1565C0" : "#C62828", grp: false, nodes: [...N] });
  const X = { E: [mk(0, A.N, "A"), mk(1, B.N, "B")], ent, fromSel: true, sig: "ab" };
  const R = { G, A, B, don: A.don.concat(B.don), dir: [], path: [], com: [], out: [] };
  if (B.N.size) {
    for (const [p, q, lab] of [[A.N, B.N, "A → B"], [B.N, A.N, "B → A"]]) for (const u of p) for (const e of G.out[u]) if (q.has(G.eV[e])) R.dir.push({ ...laES(G, [e]), d: lab, e, u, v: G.eV[e] });
    const P = laPaths(G, X, { K: AB.K, und: AB.und, tm: AB.tm && !AB.und, gap: 0, skip: AB.skip });
    R.path = P.rows.filter((r) => r.hops >= 2).map((r) => ({ ...r, dl: AB.und ? "ไม่ดูทิศ" : r.A === 0 ? "A → B" : "B → A" })); R.pcut = P.cut;
    R.com = laCommon(G, X, { tm: AB.tm, skip: AB.skip }).rows.sort((p, q) => q.v - p.v); R.dir.sort((p, q) => G.W[q.e] - G.W[p.e]);
  } else {
    const M2 = new Map(); for (const u of A.N) for (const e of G.out[u]) { const v = G.eV[e]; if (A.N.has(v)) continue; let o = M2.get(v); if (!o) M2.set(v, (o = { x: v, es: [] })); o.es.push(e); }
    R.out = [...M2.values()].map((o) => ({ ...o, ...laES(G, o.es) })).sort((p, q) => q.v - p.v);
  }
  AB.R = R; abShow();
}
const abAccH = (G, x) => { const I = nvInf(G, x); return `<span class="gbar" style="--c:${I.col}">${esc(I.lab)} <small class="muted">${esc(I.sub)}</small></span>${window.susTag ? susTag(I.sub, I.lab, "s") : ""}${I.stm ? "" : ' <span class="abtg x">ไม่มี statement</span>'}`; };
const abRng = (o) => (isFinite(o.t0) ? `${dTh(laD(o.t0))} – ${dTh(laD(o.t1))}` : "");
const AB_PAT = { r: "รับจากฝั่งหนึ่ง ส่งให้อีกฝั่ง (เรียงเวลา)", m: "รับ-ส่งกับทั้ง 2 ฝั่ง (เวลาไม่เรียง)", a: "รับเงินจากทั้ง 2 ฝั่ง", b: "โอนเงินให้ทั้ง 2 ฝั่ง" };
function abShow() {
  const R = AB.R, G = R.G, res = document.getElementById("abRes"); if (!res) return;
  const miss = R.A.miss.concat(R.B.miss), nD = R.dir.length, vD = R.dir.reduce((t, r) => t + G.W[r.e], 0);
  const sum = AB.B.size ? `โอนตรง ${fmt0(nD)} คู่ ${fmt(vD)} บาท · เส้นทาง 2–${AB.K} ทอด ${fmt0(R.path.length)}${R.pcut ? "+ (ตัดที่ขีดจำกัด)" : ""} · บัญชีที่เชื่อมทั้ง 2 ฝั่ง ${fmt0(R.com.length)}`
    : `เงินออกจากฝั่ง A ไป ${fmt0(R.out.length)} บัญชี ${fmt(R.out.reduce((t, o) => t + o.v, 0))} บาท (ทอดแรก — ยอดรวมทั้งช่วงของบัญชีฝั่ง A ไม่ใช่การไล่ก้อนเงิน)`;
  const dons = [...AB.A.values()].filter((it) => it.t === "d");
  res.innerHTML = `<div class="absum"><b>${sum}</b>${miss.length ? `<br><small class="muted">ไม่พบรายการในช่วงวันที่ / ยอดขั้นต่ำที่กรอง: ${esc(miss.join(", "))}</small>` : ""}
    <div class="aba"><button type="button" class="btn o" data-aba="ana">${IC("flow", 15)} กรองหน้าวิเคราะห์ด้วยบัญชีในผล</button>${dons.length ? `<button type="button" class="btn o" data-aba="dn">${IC("flow", 15)} ไล่เงินผู้บริจาคฝั่ง A (${fmt0(dons.length)} ราย)</button><button type="button" class="btn o" data-aba="tl">${IC("clock", 15)} Timeline ก้อนเงินฝั่ง A</button>` : ""}</div></div>
    ${R.don.length ? '<div id="abDon"></div>' : ""}${AB.B.size ? '<div id="abDir"></div><div id="abPath"></div><div id="abCom"></div>' : '<div id="abOut"></div>'}<div id="abTx"></div>
    <p class="muted" style="font-size:.8rem">บัญชีที่ยังไม่มี statement เห็นเฉพาะรายการที่ปรากฏใน statement ของบัญชีอื่น · ยอดโอนตรง / เส้นทาง = ยอดรวมทั้งช่วงของคู่บัญชี (ฝั่ง statement ที่มากกว่า) ไม่ใช่ยอดที่ผ่านจริง · ผู้บริจาค : เริ่มจากบัญชีที่รับเงินบริจาค ซึ่งมีเงินจากแหล่งอื่นปนด้วย — ไล่เฉพาะเงินบริจาคใช้ปุ่ม Timeline ก้อนเงิน · ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่การสรุปบทบาท</p>`;
  const X = (id, cfg) => { const h = document.getElementById(id); if (h) { if (typeof XTS !== "undefined") delete XTS[cfg.id]; xtMount(h, Object.assign({ lims: [50, 0], xlr: () => fRange(F.from, F.to) }, cfg)); } };
  if (R.don.length) X("abDon", { id: "abDon", title: "เงินบริจาคเข้า (ผู้บริจาค → บัญชีที่รับ)", rows: R.don, xl: () => ["เงินบริจาคเข้า - ค้นหา A-B"],
    cols: [["ผู้บริจาค", (r) => r.it.lab, "t", (r) => `<b>${esc(r.it.lab)}</b> <small class="muted">${esc(r.it.sub)}</small>`], ["บัญชีที่รับ", (r) => DB.accounts[r.ai].name, "t", (r) => `${esc(DB.accounts[r.ai].name)} <small class="muted">${esc(DB.accounts[r.ai].bank)} ${esc(DB.accounts[r.ai].acc)}</small>`],
      ["ยอด (บาท)", (r) => r.v, "a", (r) => fmt(r.v)], ["ครั้ง", (r) => r.n, "a", (r) => fmt0(r.n)], ["ช่วงวันที่", (r) => r.f, "a", (r) => (r.f < 1e9 ? `${dnDay(r.f)}${r.l > r.f ? " – " + dnDay(r.l) : ""}` : "")]] });
  const txRow = (title, L, hop, nodes) => abTx(title, L, hop, nodes);
  if (AB.B.size) {
    X("abDir", { id: "abDir", title: "โอนตรงระหว่าง 2 ฝั่ง (A → B และ B → A)", rows: R.dir, xl: () => ["โอนตรง A-B"], rowAttr: () => 'class="click" title="ดูรายการโอน"', onRow: (r) => txRow(`${nvInf(G, r.u).lab} → ${nvInf(G, r.v).lab}`, [{ e: r.e }], 0, [r.u, r.v]),
      cols: [["ทิศ", (r) => r.d, "t", (r) => `<b>${r.d}</b>`], ["ผู้โอน", (r) => nvInf(G, r.u).lab, "t", (r) => abAccH(G, r.u)], ["ผู้รับ", (r) => nvInf(G, r.v).lab, "t", (r) => abAccH(G, r.v)],
        ["ยอด (บาท)", (r) => G.W[r.e], "a", (r) => `<b>${fmt(G.W[r.e])}</b>`], ["ครั้ง", (r) => G.C[r.e], "a", (r) => fmt0(G.C[r.e])], ["ช่วงวันที่", (r) => r.t0, "a", abRng]],
      sum: (rs) => `รวม ${fmt(rs.reduce((t, r) => t + G.W[r.e], 0))} บาท`, empty: "ไม่พบเงินโอนตรงระหว่าง 2 ฝั่ง" });
    X("abPath", { id: "abPath", title: `เส้นทางผ่านบัญชีอื่น (2–${AB.K} ทอด)`, rows: R.path, xl: () => ["เส้นทาง A-B"], rowAttr: () => 'class="click" title="ดูรายการโอนทุกทอดของเส้นทางนี้"',
      onRow: (r) => txRow(r.p.map((x) => nvInf(G, x).lab).join(" → "), r.e.map((e, h) => ({ e, hop: h + 1, used: r.t ? undefined : undefined })), 1, r.p),
      cols: [["ทิศ", (r) => r.dl, "t"], ["เส้นทาง", (r) => r.p.map((x) => nvInf(G, x).lab).join(" "), "t", (r) => r.p.map((x, h) => (h ? `<span class="abar">${r.d[h - 1] === 1 || !AB.und ? "→" : "—"}</span>` : "") + abAccH(G, x)).join(" ")],
        ["ทอด", (r) => r.hops, "a"], ["ยอดคอขวด (บาท)", (r) => r.bott, "a", (r) => fmt(r.bott)], ["ช่วงเวลา", (r) => (r.t ? r.t[0] : laES(G, r.e).t0), "a", (r) => (r.t ? `${dTh(laD(r.t[0]))} – ${dTh(laD(r.t[r.t.length - 1]))}` : abRng(laES(G, r.e)))]],
      empty: R.path.length ? "" : AB.und ? "ไม่พบเส้นทาง" : "ไม่พบตามทิศเงิน — ลองติ๊ก ไม่ดูทิศเงิน หรือเพิ่มจำนวนทอด" });
    X("abCom", { id: "abCom", title: "บัญชีที่ทำรายการกับทั้ง 2 ฝั่ง (คู่โอนร่วม / สะพาน)", rows: R.com, xl: () => ["บัญชีที่เชื่อมทั้ง 2 ฝั่ง"], rowAttr: () => 'class="click" title="ดูรายการโอน"', onRow: (r) => txRow(nvInf(G, r.x).lab, r.es.map((e) => ({ e })), 0, [r.x]),
      cols: [["บัญชี", (r) => r.I.lab, "t", (r) => abAccH(G, r.x)], ["ลักษณะ", (r) => AB_PAT[r.pat] || "", "t"], ["รับจากฝั่งที่เลือก", (r) => r.vIn, "a", (r) => fmt(r.vIn)], ["โอนให้ฝั่งที่เลือก", (r) => r.vOut, "a", (r) => fmt(r.vOut)], ["ช่วงวันที่", (r) => r.t0, "a", abRng]],
      empty: "ไม่พบบัญชีที่ทำรายการกับทั้ง 2 ฝั่ง" });
  } else X("abOut", { id: "abOut", title: "เงินจากฝั่ง A ไปต่อที่ใด (ทอดแรก)", rows: R.out, xl: () => ["เงินออกจากฝั่ง A"], rowAttr: () => 'class="click" title="ดูรายการโอน"', onRow: (r) => txRow(nvInf(G, r.x).lab, r.es.map((e) => ({ e })), 0, [r.x]),
    cols: [["ผู้รับ", (r) => nvInf(G, r.x).lab, "t", (r) => abAccH(G, r.x)], ["ยอด (บาท)", (r) => r.v, "a", (r) => `<b>${fmt(r.v)}</b>`], ["ครั้ง", (r) => r.n, "a", (r) => fmt0(r.n)], ["ช่วงวันที่", (r) => r.t0, "a", abRng]],
    sum: (rs) => `รวม ${fmt(rs.reduce((t, r) => t + r.v, 0))} บาท`, empty: "ไม่พบเงินออกจากบัญชีฝั่ง A ในช่วงที่กรอง" });
}
function abTx(title, L, hop) {                                          // รายการโอนครบทุกแถวของชุดเส้นเงิน (ใต้ผลในหน้าต่างเดียวกัน)
  const G = AB.R.G, h = document.getElementById("abTx"); if (!h) return;
  const rows = nvTxRows(G, L), side = (q) => [(r) => nvSides(r.i)[q].slice(0, 2).join(" "), "t", (r) => { const s = nvSides(r.i)[q]; return `<span class="gbar" style="--c:${s[2]}">${esc(s[0])} <small class="muted">${esc(s[1])}</small></span>`; }];
  if (typeof XTS !== "undefined") delete XTS.abTx;
  h.innerHTML = '<div id="abTxT"></div>';
  xtMount(document.getElementById("abTxT"), { id: "abTx", title: "รายการโอน: " + title, rows, lims: [100, 0], xl: () => ["รายการโอน - " + title], xlr: () => fRange(F.from, F.to), sort0: hop ? [[2, 1], [1, 1]] : [[1, 1]],
    cols: [["#", () => 0, "n"], ["วันเวลา", (r) => tlIso(DB.tx[r.i][1], r.i), "t", (r) => `<span class="nw">${esc(dtTi(r.i))}</span>`],
      ...(hop ? [["ทอด", (r) => r.hop, "a"]] : []), ["ผู้โอน", ...side(0)], ["ผู้รับ", ...side(1)], ["ยอดเงิน (บาท)", (r) => DB.tx[r.i][3], "a", (r) => `<b>${fmt(DB.tx[r.i][3])}</b>`], ["ช่องทาง", (r) => txCh(r.i), "t"]],
    sum: (R) => `รวม ${fmt(R.reduce((t, r) => t + DB.tx[r.i][3], 0))} บาท` });
  h.scrollIntoView({ behavior: "smooth", block: "start" });
}
function abAct(c) {
  const R = AB.R; if (!R) return;
  if (c === "ana") { const N = new Set([...R.A.N, ...R.B.N]); for (const r of R.path) r.p.forEach((x) => N.add(x)); for (const r of R.com) N.add(r.x); closeModal(); go("ana"); return laAna([...N]); }
  const ids = [...AB.A.values()].filter((it) => it.t === "d").map((it) => it.i); if (!ids.length) return;
  closeModal(); go("ana"); setTimeout(() => { donorShow(ids, ids.length === 1 ? AB.A.get("d:" + ids[0]).lab : `ผู้บริจาคฝั่ง A ${fmt0(ids.length)} ราย`); if (c === "tl") setTimeout(() => tlOpenSeed(null), 60); }, 60);
}
document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-abo]")) abOpen(); });
