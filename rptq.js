/* ร่างรายงานสอบสวน — เมนูสำหรับทีมพนักงานสอบสวน (ผู้ใช้สั่ง 15 ธ.ค. 69) ทำงานเฉพาะเว็บที่มี DB.rptq
   DB.rptq.kind = "gun" : คดีที่กรรมคำนวณสดจากหน้าไล่เงินเรียงกรรม (caserpt.js gather → ตัวสร้างชุดเดียวกับไฟล์ในเครื่อง) / ไม่มี = คดีต้นแบบ (prep_bm.js)
   ที่มาของกรรม (ผู้ใช้สั่ง 15 ธ.ค. 69) : ค่าเริ่มต้น / ตามที่เลือกในหน้าไล่เงินเรียงกรรม (เชื่อมสด) / ตามตัวกรองหน้าวิเคราะห์ (เก็บค่าตอนกดใช้) + ปุ่มไปเลือกแล้วกลับ (แถบลอย #rqRet)
   ตั้งค่าข้อหารายผู้ต้องหา + เกณฑ์นับกรรม (ประเภทใหญ่ก่อน แล้วบัญชีผู้รับ) + เลือกผู้ร่าง → สร้าง Word ด้วยตัวสร้างชุดเดียวกับไฟล์ในเครื่อง (docs/rptq.enc : prep_bm.js + rpt_short.js)
   ค่าเริ่มต้น = รู้แน่ชัด (เงินเข้าผู้ต้องหาที่แจ้งข้อหาฟอกเงิน + ใช้ส่วนตัว / ทรัพย์สิน / ที่ดิน) — ชุดทางการ (ทุกบุคคล / นิติบุคคล) เลือกได้
   คลังเอกสาร = Google Drive ของคดีผ่าน Apps Script (DB.rptdocs) ; ยังไม่เชื่อม = เก็บในเครื่องนี้ (IndexedDB)
   ห้ามเขียนชื่อบุคคล / คดี / หน่วยในไฟล์นี้ (ป้ายมาจากข้อมูลเข้ารหัส) */
(function () {
  const ok = () => typeof DB !== "undefined" && DB && DB.rptq;
  const GUN = () => !!(ok() && DB.rptq.kind === "gun");
  if (typeof TABS !== "undefined" && !TABS.some((t) => t[0] === "rptq")) TABS.splice(Math.max(0, TABS.findIndex((t) => t[0] === "iss")), 0, ["rptq", "ร่างรายงานสอบสวน", "edit"]);
  if (typeof GROUPS !== "undefined") { const g = GROUPS.find((x) => x[1].includes("iss")); if (g && !g[1].includes("rptq")) g[1].splice(g[1].indexOf("iss"), 0, "rptq"); }
  window.navNeed = window.navNeed || {}; window.navNeed.rptq = ok;

  const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document", KS = "cib_rpqset", KW = "cib_rpqwho";
  const DOCS = [["1", "inv", "ร่างรายงานการสอบสวน"], ["2", "fin", "ร่างรายงานสืบสวนเส้นเงิน"], ["3", "ann", "ตารางแนบท้าย ก ฉ้อโกง - ข ฟอกเงิน - ค ขมวดกรรม - ง เส้นเงิน"]];
  const CATS = ["A", "B1", "B2", "C", "D", "E", "N", "F", "G"], CH3 = { F: "ฉ้อโกงประชาชน", C: "พ.ร.บ.คอมพิวเตอร์", M: "ฟอกเงิน + สมคบกันฟอกเงิน" };
  const FRS = [["tx", "ผู้บริจาคโอน 1 ครั้ง = 1 กรรม", "ตามรายการเดินบัญชีของบัญชีรับบริจาค"], ["day", "เงินบริจาคเข้าแต่ละวัน = 1 กรรม", "รวม 3 บัญชีต่อวัน"], ["camp", "ช่วงเปิดรับบริจาคแต่ละช่วง = 1 กรรม", "วันที่อยู่นอกช่วงนับวันละ 1 กรรม"]];
  const RQ = { tab: "set", S: null, D: null, J: null, X: null, busy: 0, out: null, lib: null, libErr: "", gx: {}, more: {}, t: 0 };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const E = (s) => esc(s == null ? "" : String(s)), B2 = (v) => nfz(Math.round(v * 100) / 100), N0 = (v) => fmt0(v);

  /* ---------- ข้อมูล ---------- */
  async function load() {
    if (RQ.D) return RQ.D;
    if (!RQ.lp) RQ.lp = (async () => {
      const dec = async (f) => gunzipJSON(await decrypt(KEY, await fetchEnc(f)));
      if (GUN()) { RQ.D = { B: window.RPQ_RAW || (await dec("rptq.enc")) }; return RQ.D; }
      const [L, M2, B] = await Promise.all([laLoad(), window.MA_RAW && window.MA_RAW.don ? window.MA_RAW : dec("acts2.enc"), window.RPQ_RAW || dec("rptq.enc")]);
      if (!window.rptPrep) new Function(B.prep)();
      RQ.D = { L, M: M2, B }; return RQ.D;
    })().catch((e) => { RQ.lp = null; throw e; });
    return RQ.lp;
  }
  const PRE = (k) => clone(rptPrep.PRESET[k]);
  const BASE = () => (GUN() ? { src: "def" } : { p: "team", v2: 1, th: 1e6, ov: {}, rx: {}, fr: "tx", src: "def" }), defS = () => (GUN() ? BASE() : Object.assign(BASE(), PRE("team"))), fromSaved = (s) => Object.assign(BASE(), s);   /* ค่าที่บันทึกไว้ไม่ปนกับค่าของชุดรู้แน่ชัด */
  function getS() { if (RQ.S) return RQ.S; let s = LS.get(KS); if (s && !GUN() && !s.v2) s = null;   /* ค่าที่บันทึกก่อนเพิ่มชุดตามคณะพนักงานสอบสวน (20 ธ.ค. 69) เริ่มใหม่ที่ค่าเริ่มต้น */ RQ.S = s && (GUN() ? s.src : s.lc) ? fromSaved(s) : defS(); return RQ.S; }
  const saveS = () => LS.set(KS, RQ.S);
  const eqO = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});
  const lcOf = (o) => Object.fromEntries(Object.keys(o || {}).filter((k) => o[k]).sort().map((k) => [k, 1]));
  function presetOf(S) {
    if (Object.keys(S.rx || {}).length || Object.keys(S.ov || {}).length || S.th !== 1e6) return "custom";
    for (const k of ["team", "known", "all"]) { const P = PRE(k); if (eqO(lcOf(S.lc), lcOf(P.lc)) && (S.gs === "*" ? P.gs === "*" : P.gs !== "*" && eqO(lcOf(S.gs), lcOf(P.gs))) && !!S.sm === !!P.sm && (S.sus || 0) === (P.sus || 0)) return k; }
    return "custom";
  }
  const isOff = (S) => presetOf(S) === "all" && S.fr === "tx";
  /* ผู้ลงชื่อ (ผู้ใช้สั่ง 15 ธ.ค. 69) : รายงานการสอบสวน = เฉพาะผู้ที่ตำแหน่งมีคำว่า สอบสวน / พงส. · รายงานสืบสวนเส้นเงิน = ไม่รวมผู้มีตำแหน่งสอบสวน
     รายชื่อ = DB.staff (ชีตกำลังพล) + ที่เพิ่ม / แก้จากเว็บ (ยศ ชื่อ ตำแหน่ง) — บันทึกทับในทะเบียนกลาง Google Drive ของคดี (rptdocs staffSet ; แถวล่างสุดของคนเดียวกัน = ล่าสุด) ยังไม่เชื่อม = เก็บในเครื่องนี้ */
  const INVP = /สอบสวน|พงส/, isInv = (x) => !!x && INVP.test(x.pos || ""), notInv = (x) => !!x && !INVP.test(x.pos || ""), KSF = "cib_rpqstaff";
  function staffAll() {
    const E_ = new Map(), byCur = (n) => [...E_.values()].find((e) => e.name === n || e.orig === n);
    (DB.staff || []).forEach(([n, p]) => E_.set(n, { name: n, pos: p || "", orig: n, ed: 0 }));
    (RQ.stf || []).slice().sort((a, b) => String(a.t).localeCompare(String(b.t))).forEach((o) => {
      const e = (o.old && byCur(o.old)) || byCur(o.name);
      if (e) { e.name = o.name; e.pos = o.pos; e.ed = 1; } else E_.set("+" + o.name, { name: o.name, pos: o.pos, orig: o.name, ed: 2 });
    });
    return [...E_.values()];
  }
  const resolve = (x) => { if (!x || !x.name) return null; const e = staffAll().find((s) => s.name === x.name || s.orig === x.name); return e ? { name: e.name, pos: e.pos } : x; };
  function who() { const w = LS.get(KW) || {}, inv = resolve(w.inv), fin = resolve(w.fin); return { inv: isInv(inv) ? inv : null, fin: notInv(fin) ? fin : null }; }
  function whoCfg() {
    const w = who(), f = (x) => { if (!x || !x.name) return null; const sp = typeof sigSplit === "function" ? sigSplit(x.name) : { rk: "", nm: x.name }; return { rank: sp.rk, name: sp.nm, pos: x.pos || "" }; };
    const inv = f(w.inv), fin = f(w.fin); return inv || fin ? { inv, fin } : null;
  }
  async function staffLoad() {
    let L = LS.get(KSF) || [];
    if (DRV()) { try { const j = await rqCall("staff"); L = j.items || []; LS.set(KSF, L); RQ.stfSrc = "drive"; } catch (e) { RQ.stfSrc = "local"; } } else RQ.stfSrc = "local";
    RQ.stf = L; return L;
  }
  function staffEdit(k) {   /* k = inv | fin */
    const w = who(), cur = w[k], inv = k === "inv", pv = (cur && cur.pos) || "";
    openModal(`<div class="rpqse"><h3>${inv ? "ผู้ร่างรายงานการสอบสวน (พนักงานสอบสวน)" : "ผู้รายงานสืบสวนเส้นเงิน"}</h3>
      <p class="muted sm">${inv ? "ต้องเป็นผู้ที่ตำแหน่งมีคำว่า สอบสวน" : "ต้องไม่ใช่ผู้ที่ตำแหน่งมีคำว่า สอบสวน"} · ${DRV() ? "บันทึกทับทะเบียนกลางใน Google Drive ของคดี ทุกคนในทีมเห็นพร้อมกัน" : "ยังไม่ได้เชื่อม Google Drive — บันทึกในเครื่องนี้"}</p>
      <label>ยศ ชื่อ นามสกุล<input type="text" id="rpqSeN" value="${E((cur && cur.name) || "")}" placeholder="เช่น พ.ต.ท. ชื่อ นามสกุล"></label>
      <label>ตำแหน่ง<input type="text" id="rpqSeP" value="${E(pv)}" placeholder="${inv ? "เช่น สว.(สอบสวน) ตามคำสั่ง" : "เช่น รอง สว.(ป.) ตามคำสั่ง"}"></label>
      <div class="rpqseb">${cur ? `<button type="button" class="btn pri" data-rqse="over">บันทึกทับ (เปลี่ยนชื่อ / ยศ / ตำแหน่งของคนนี้)</button>` : ""}<button type="button" class="btn ${cur ? "" : "pri"}" data-rqse="new">เพิ่มเป็นชื่อใหม่</button><button type="button" class="btn" data-rqse="x">ยกเลิก</button></div>
      ${cur ? `<p class="muted sm">คนที่เลือกอยู่ : ${E(cur.name)} · ${E(cur.pos)}</p>` : ""}</div>`, "rpqsem");
    $("#modalBox").onclick = async (e) => {
      const b = e.target.closest("[data-rqse]"); if (!b) return; if (b.dataset.rqse === "x") return closeModal();
      const name = $("#rpqSeN").value.replace(/\s+/g, " ").trim(), pos = $("#rpqSeP").value.replace(/\s+/g, " ").trim();
      if (!name) return toast("ใส่ ยศ ชื่อ นามสกุล ก่อน");
      if (inv && !INVP.test(pos)) return toast("รายงานการสอบสวน : ตำแหน่งต้องมีคำว่า สอบสวน");
      if (!inv && INVP.test(pos)) return toast("รายงานสืบสวนเส้นเงิน : เลือกผู้ที่มีตำแหน่งสอบสวนไม่ได้");
      const rec = { old: b.dataset.rqse === "over" && cur ? cur.name : "", name, pos };
      b.disabled = true; let where = "เครื่องนี้";
      if (DRV()) { try { await rqCall("staffSet", rec); where = "ทะเบียนกลาง (Google Drive ของคดี)"; } catch (x) { toast("บันทึกเข้า Google Drive ไม่สำเร็จ — เก็บในเครื่องนี้แทน (" + x.message + ")"); } }
      if (where === "เครื่องนี้") { const L = LS.get(KSF) || []; L.push(Object.assign({ t: new Date(Date.now() + 7 * 3600e3).toISOString().replace("T", " ").slice(0, 19), by: byName() }, rec)); LS.set(KSF, L); }
      await staffLoad(); if (where === "เครื่องนี้" && RQ.stfSrc === "drive") { RQ.stf = (RQ.stf || []).concat([Object.assign({ t: "9" }, rec)]); }
      const W_ = LS.get(KW) || {}; W_[k] = { name, pos }; LS.set(KW, W_); RQ.out = null; closeModal(); paint(); toast(`บันทึกแล้วใน${where}`);
    };
  }
  function calc() {
    if (GUN()) return calcG();
    const { L, M } = RQ.D, S = getS(), src = S.src || "def";
    let off = isOff(S), pk = null, scope = "", img = off;
    if (src === "acts") {
      if (!(window.MACT && MACT.raw())) { RQ.J = { err: "กำลังโหลดกรรมจากหน้าไล่เงินเรียงกรรม…" }; RQ.X = rptPrep.ctx(DB, L, S); return RQ.J; }
      pk = pickActs(); off = false; img = pk.all; scope = `กรรมตามที่เลือกในหน้าไล่เงินเรียงกรรม — ${pk.lab}${pk.tick ? " (กรรมฉ้อโกงนับทั้งหมด)" : ""}`;
    } else if (src === "ana" && S.ana) { pk = pickAna(S.ana); off = false; img = false; scope = `ตัวกรองหน้าวิเคราะห์เส้นเงิน — ${S.ana.lab}`; }
    S.p = presetOf(S);
    const Sx = pk ? Object.assign({}, S, { pick: pk, scope }) : S;
    let J; try { J = rptPrep(DB, L, M, off ? null : Sx); } catch (e) { J = { err: e.message }; }
    if (!J.err) { J.cfg = Object.assign(J.cfg || {}, { who: whoCfg(), eo: getS().eo || {}, img: img && (DB.rptq.img || []).includes("bm_seq-1.png") ? 1 : 0 }); }
    if (!J.err && !(pk && pk.dok)) J.frx = frx(M);   /* ที่มาของยอดเงินฉ้อโกง (ทุกช่วงเวลา ชุดเดียวกับการ์ดในหน้าไล่เงินเรียงกรรม) — ขอบเขตตามช่วงไม่มีรายการหักรายวัน จึงไม่ใส่ */
    RQ.J = J; RQ.X = rptPrep.ctx(DB, L, off ? Object.assign({}, S, { gs: "*", rx: {}, ov: {} }) : Sx); RQ.off = off;
    return J;
  }

  function frx(M) {                                                      /* เงินเข้าทั้งหมด − ที่ไม่ใช่ของผู้บริจาค = เงินฉ้อโกง (กติกาเดียวกับ recon() ในหน้าไล่เงินเรียงกรรม) */
    if (!M || !M.x || !M.sum) return null; const RL = ["t1", "pan", "ath"], G = new Map(), r2 = (v) => Math.round(v * 100) / 100;
    M.x.forEach(([, , , nm, g, n, v]) => { const q = g === "pco" ? "pan" : g; if (!RL.includes(q)) return; const z = G.get(q) || [0, 0, ""]; z[0] += n; z[1] += v; if (!z[2] && nm) z[2] = nm; G.set(q, z); });
    const RX = M.x.filter((z) => !RL.includes(z[4]) && z[4] !== "pco"), rows = [...G].sort((a, b) => (a[0] === "t1" ? 0 : 1) - (b[0] === "t1" ? 0 : 1) || b[1][1] - a[1][1]).map(([g, z]) => [g === "t1" ? "เงินโอนระหว่างบัญชีรับบริจาคด้วยกัน" : `เงินโอนจากบัญชี ${z[2]}`, z[0], z[1] / 100]);
    if (RX.length) rows.push([`เงินโอนจากญาติและผู้เกี่ยวข้องอื่น ${new Set(RX.map((z) => z[1])).size} บัญชี`, RX.reduce((a, z) => a + z[5], 0), RX.reduce((a, z) => a + z[6], 0) / 100]);
    if ((M.int || []).length) rows.push(["ดอกเบี้ยที่ธนาคารจ่าย", M.int.length, M.int.reduce((a, z) => a + z[2], 0) / 100]);
    const xn = rows.reduce((a, r) => a + r[1], 0), xv = rows.reduce((a, r) => a + r[2], 0);
    return { rows: rows.map((r) => [r[0], r[1], r2(r[2])]), in: [M.sum.don[0] + xn, r2(M.sum.don[1] / 100 + xv)] };
  }

  /* ---------- ที่มาของกรรม ---------- */
  const KR = "cib_rqret", SRCL = { def: "", acts: "ตามที่เลือกในหน้าไล่เงินเรียงกรรม", ana: "ตามตัวกรองหน้าวิเคราะห์" };
  function anaSnap() {                                                   /* ตัวกรองหน้าวิเคราะห์ ณ ตอนนี้ */
    if (typeof F === "undefined" || !F || !F.accs) return null;
    const gc = (g) => String((DB.groups[g] || [])[0] || ""), t1 = (ai) => gc(DB.accounts[ai].g) === "t1", sc = typeof anaScope === "function" ? anaScope() : { parts: [], range: "" };
    const A = [...F.accs], src = A.filter(t1).map((ai) => dg(DB.accounts[ai].acc)), rcv = A.filter((ai) => !t1(ai)).map((ai) => dg(DB.accounts[ai].acc)), gx = [...(F.gx || [])];
    if (gx.some((g) => gc(g) === "t1")) DB.accounts.forEach((a, ai) => { if (t1(ai)) src.push(dg(a.acc)); });
    [...(F.cpa || [])].forEach((k) => { if (k[0] === "n") rcv.push(k.slice(1)); });
    const gs = gx.map(gc).filter((c) => c && c !== "t1").concat([...(F.cpg || [])].map(gc).filter(Boolean));
    /* กล่องที่กดในชาร์ต (ผังที่กดดูทีละกล่อง ascCur + กล่องที่เลือกหลายกล่อง LA.sel) = เอาเฉพาะ ; บัญชีที่ซ่อน = ไม่เอา (ผู้ใช้สั่ง 15 ธ.ค. 69) */
    const pa = new Set(), bx = [], cpa = [...(F.cpa || [])], addA = (ai) => { if (ai == null || ai < 0 || !DB.accounts[ai]) return; pa.add(ai); (t1(ai) ? src : rcv).push(dg(DB.accounts[ai].acc)); };
    const addG = (g) => { const c = gc(g); if (c === "t1") DB.accounts.forEach((a, ai) => { if (t1(ai)) src.push(dg(a.acc)); }); else if (c) gs.push(c); }, addK = (k) => { if (k && k[0] === "n") rcv.push(k.slice(1)); };
    const cur = typeof ascCur === "function" ? ascCur() : null;
    if (cur && !cur.root) { (cur.FA ? [...cur.FA] : []).forEach(addA); (cur.FC ? [...cur.FC] : []).forEach(addK); (cur.FG ? [...cur.FG] : []).forEach(addG); bx.push(cur.nm); }
    const its = typeof laItems === "function" && typeof LA !== "undefined" && LA && LA.sel && LA.sel.size ? laItems() : [];
    its.forEach((o) => { if (o.t === "a") addA(o.ai); else if (o.t === "s") o.ais.forEach(addA); else if (o.t === "g") addG(o.g); else addK(o.k); const l = o.s && o.s.lab; if (l && !bx.includes(l)) bx.push(l); });
    const H = typeof hidA === "function" && typeof hidOn === "function" && hidOn() ? [...hidA()].filter((ai) => !F.accs.has(ai) && !pa.has(ai)) : [];
    const exs = H.filter(t1).map((ai) => dg(DB.accounts[ai].acc)), ex = H.filter((ai) => !t1(ai)).map((ai) => dg(DB.accounts[ai].acc));
    const st0 = [...(sc.parts || []), sc.range].join(" "), bxn = bx.filter((x) => !st0.includes(x));
    const lab = [...(sc.parts || []), sc.range, GUN() ? "" : bxn.length ? `เลือกในชาร์ต ${bxn.length > 3 ? bxn.slice(0, 3).join(" , ") + ` และอีก ${bxn.length - 3}` : bxn.join(" , ")}` : "", !GUN() && H.length && !/ซ่อน/.test(st0) ? `ไม่นับบัญชีที่ซ่อน ${H.length} บัญชี${H.length <= 2 ? " (" + H.map((ai) => DB.accounts[ai].name || DB.accounts[ai].acc).join(" , ") + ")" : ""}` : ""].filter(Boolean).join(" · ");
    return { from: F.from && F.from > DB.lo ? F.from : "", to: F.to && F.to < DB.hi ? F.to : "", src: [...new Set(src)], rcv: [...new Set(rcv)], gs: [...new Set(gs)], cpa, ex: [...new Set(ex)], exs: [...new Set(exs)], bx, lab: lab || "ทุกช่วงเวลา ทุกบัญชี" };
  }
  function pickAna(a) {                                                   /* คดีต้นแบบ : ช่วงวัน + บัญชีรับบริจาค + ผู้รับ ซ้อนกับเกณฑ์ที่ตั้ง */
    const src = a.src.length ? new Set(a.src) : null, rcv = a.rcv.length || a.gs.length ? { acc: new Set(a.rcv), gs: new Set(a.gs) } : null, t0 = a.from || null, t1 = a.to || null;
    const iso = (d) => new Date(Date.UTC(2015, 0, 1) + d * 864e5).toISOString().slice(0, 10);
    const ex = a.ex && a.ex.length ? new Set(a.ex) : null, exs = a.exs && a.exs.length ? new Set(a.exs) : null;
    return { t0, t1, src, rcv, ex, exs, dok: t0 || t1 || src || exs ? (d, acc) => { const k = iso(d); return (!t0 || k >= t0) && (!t1 || k <= t1) && (!src || src.has(acc)) && (!exs || !exs.has(acc)); } : null };
  }
  function pickActs() { const C = MACT.cur(); return { nos: new Set(C.acts.map((x) => x.no)), dok: C.tick || C.all ? null : (d) => C.ok(d), lab: C.lab, all: C.all, tick: C.tick, n: C.n }; }
  function akInit() { if (typeof AKV === "undefined" || AKV.init1 || AKV.rqInit) return; try { AKV.rqInit = 1; AKV.ai = akAi(); if (AKV.ai >= 0) { avActs(AKV.ai); avSelLoad(); } } catch (e) { } }
  function actsSum() {
    if (GUN()) { akInit(); const c = [...((typeof AKV !== "undefined" && AKV.cps) || [])], k = (typeof AKV !== "undefined" && AKV.sel) || []; return c.length || k.length ? [c.length ? `${N0(c.length)} เรื่อง (ครั้งที่ ${c.sort((x, y) => (typeof evOrd === "function" ? evOrd(x) - evOrd(y) : x - y)).join(", ")})` : "", k.length ? `เลือก ${N0(k.length)} กรรม` : ""].filter(Boolean).join(" + ") : "ยังไม่ได้เลือก = ทุกเรื่อง"; }
    if (window.MACT && MACT.raw()) { const C = MACT.cur(); return `${C.lab} · ${N0(C.n)} กรรม`; }
    return "ตามที่เลือกล่าสุดในหน้านั้น";
  }
  /* คดีอื่น (kind gun) : เรื่อง / กรรมที่เลือก → caseRpt.gather → ข้อมูลรูปแบบเดียวกับไฟล์ในเครื่อง (gun.json) */
  function gunSel() {
    const S = getS(), src = S.src || "def";
    if (src === "acts") { akInit(); return { cps: [...((AKV && AKV.cps) || [])], sel: [...((AKV && AKV.sel) || [])], scope: `ตามที่เลือกในหน้าไล่เงินเรียงกรรม — ${actsSum()}` }; }
    if (src === "ana" && S.ana) {
      const a = S.ana, L = (DB.lineacts && DB.lineacts[0] && DB.lineacts[0].camps) || [], f = a.from || "0000", t = a.to || "9999";
      const cps = L.filter((c) => c.a && c.a <= t && (c.until || c.b || c.a) >= f).map((c) => c.no);
      let sel = [];
      if (a.cpa && a.cpa.length && typeof akWith === "function") { const K = new Set(a.cpa); sel = akWith([], [], () => avPot().acts).filter((x) => x.ci != null && K.has(cpK(x.ci)) && (!a.from || min2iso(x.t).slice(0, 10) >= a.from) && (!a.to || min2iso(x.t).slice(0, 10) <= a.to)).map((x) => x.n); return { cps: [], sel, scope: `ตัวกรองหน้าวิเคราะห์เส้นเงิน — ${a.lab}`, none: !sel.length }; }
      return { cps, sel, scope: `ตัวกรองหน้าวิเคราะห์เส้นเงิน — ${a.lab}`, none: !cps.length && !!(a.from || a.to) };
    }
    return { cps: [], sel: [], scope: "" };
  }
  function gunJ(d) {
    const iso = (t) => min2iso(t), drop = (o, ks) => { const z = Object.assign({}, o); ks.forEach((k) => delete z[k]); return z; }, R = DB.recon, ic = DB.rptq.img_camp;
    const ev = d.ev.map((e) => ({ no: e.no, id: e.cp ? e.cp.id : null, title: e.cp ? e.cp.title : "", a: e.cp ? e.cp.a : "", b: e.cp ? e.cp.b : "", an: e.a.map((x) => x.n), l: e.l.map((x) => x.n) }));
    const has = (id) => id != null && ev.some((e) => e.an.length && String(e.id) === String(id));
    return { acc: d.acc, A0: { bank: d.A0.bank, acc: d.A0.acc, name: d.A0.name }, A: d.A.map((x) => Object.assign(drop(x, ["i"]), { t: iso(x.t) })), L: d.L.map((x) => Object.assign(drop(x, ["i", "E"]), { t: iso(x.t) })),
      ev: ev.map((e) => drop(e, ["id"])), G: d.G.map((g) => Object.assign({}, g, { ac: [...g.ac.entries()], f: iso(g.f), l: iso(g.l), c: typeof pcColN === "function" ? pcColN(g.nm, g.ac.size ? [...g.ac.keys()][0] : "") || "" : "" })), ycol: "#E0A800", nodes: JSON.parse(JSON.stringify(d.nodes)), dbt: d.dbt.map((z) => ({ u: z.u, nm: z.nm, ns: z.ns, amt: z.amt, w: !!z.w, g: !!z.g })),
      pers: d.pers, t0: iso(d.t0), t1: iso(d.t1), B0: d.P.B0, rpt: DB.rpt, ovw: window.caseRpt && caseRpt.ovwS ? caseRpt.ovwS(d) : null, recon: R && R.use && has(R.camp) ? { total: R.total, use: R.use.map((u) => ({ n: u.n, st: u.st, v: u.v, c: (u.tx || []).length })) } : null, _img: has(ic) };
  }
  function calcG() {
    const g = gunSel(), k = JSON.stringify([g.cps, g.sel, DB.made || ""]);
    if (RQ.GC && RQ.GC.k === k) { RQ.J = RQ.GC.J; RQ.J.cfg.who = whoCfg(); return RQ.J; }
    let J;
    if (g.none) J = { err: "ไม่มีเรื่อง / กรรมที่ตรงตัวกรองของหน้าวิเคราะห์ — ปรับตัวกรองแล้วกด ใช้ตัวกรองปัจจุบัน" };
    else try {
      if (!window.caseRpt) throw new Error("โหลดตัวรวบรวมกรรมไม่สำเร็จ");
      const sv = [AKV.cps, AKV.sel]; let d; AKV.cps = new Set(g.cps); AKV.sel = g.sel.slice();
      try { d = caseRpt.gather(true); } finally { AKV.cps = sv[0]; AKV.sel = sv[1]; }
      if (!d.A.length) throw new Error("ไม่มีกรรมในขอบเขตที่เลือก");
      J = gunJ(d); J.cfg = { who: whoCfg(), img: J._img && (DB.rptq.img || []).includes("gun_seq-1.png") ? 1 : 0, scope: g.scope };
    } catch (e) { J = { err: e.message }; }
    RQ.J = J; if (!J.err) RQ.GC = { k, J }; return J;
  }
  function srcH() {
    const S = getS(), src = S.src || "def", G_ = GUN();
    const card = (k, t, d, btns) => `<div class="rpqsrc ${src === k ? "on" : ""}"><button type="button" class="rpqsrcb" data-rqsrc="${k}"><i class="rd"></i><span class="tx"><b>${t}</b><span>${E(d)}</span></span></button>${btns ? `<div class="bt">${btns}</div>` : ""}</div>`;
    return `<section class="card rpqc"><h3>ที่มาของกรรม ${infoI("เลือกได้ 3 แบบ : ค่าเริ่มต้น · ตามที่เลือกในหน้าไล่เงินเรียงกรรม (เปลี่ยนที่หน้านั้นแล้วหน้านี้เปลี่ยนตาม) · ตามตัวกรองในหน้าวิเคราะห์เส้นเงิน (กด ใช้ตัวกรองปัจจุบัน เพื่อนำตัวกรองล่าสุดมาใช้ ; ที่นำมาใช้ = ช่วงเวลา · บัญชี / บุคคลที่เลือก · กล่องที่กดในชาร์ต (Ctrl + กด เลือกหลายกล่อง) = เอาเฉพาะ · บัญชีที่ซ่อนด้วยปุ่ม ซ่อนบัญชี = ไม่นับเป็นกรรม) · ปุ่ม ไป… = เปิดหน้านั้นพร้อมแถบด้านล่าง กดแถบแล้วกลับมาหน้านี้เอง")}</h3><div class="rpqsrcs">
      ${card("def", G_ ? "ทุกเรื่องที่เปิดรับ (ค่าเริ่มต้น)" : "ตามเกณฑ์ที่ตั้งในหน้านี้ (ค่าเริ่มต้น)", G_ ? "ทุกกรรมของทุกเรื่องในบัญชีที่ใช้รับเงิน" : "ชุดเกณฑ์ + ผู้รับเงิน 7 ประเภท ด้านล่าง")}
      ${card("acts", "ตามที่เลือกในหน้าไล่เงินเรียงกรรม", actsSum(), `<button type="button" class="btn sm${src === "acts" ? " pri" : ""}" data-rqgo="acts">ไปเลือกกรรม ›</button>`)}
      ${card("ana", "ตามตัวกรองในหน้าวิเคราะห์เส้นเงิน", S.ana ? S.ana.lab : "ยังไม่ได้นำตัวกรองมาใช้", `<button type="button" class="btn sm" data-rqana="1">ใช้ตัวกรองปัจจุบัน</button><button type="button" class="btn sm${src === "ana" ? " pri" : ""}" data-rqgo="ana">ไปหน้าวิเคราะห์ ›</button>`)}
      </div>${!G_ && src === "acts" ? `<p class="muted sm rpqsrcn">กรรมฟอกเงินตามที่เลือกในหน้าไล่เงินเรียงกรรม ใช้เลขกรรมเดียวกับหน้านั้น — ชุดเกณฑ์และผู้รับ 7 ประเภทไม่ใช้ในแบบนี้</p>` : !G_ && src === "ana" ? `<p class="muted sm rpqsrcn">นับเฉพาะกรรมที่ตรงทั้งตัวกรองนี้และเกณฑ์ในข้อ 1 ข้อ 4</p>` : ""}</section>`;
  }
  async function setSrc(k) {
    const S = getS();
    if (k === "ana" && !S.ana) { S.ana = anaSnap(); if (!S.ana) { toast("ยังไม่มีตัวกรองจากหน้าวิเคราะห์ — กด ไปหน้าวิเคราะห์"); return; } }
    S.src = k; RQ.out = null; saveS();
    if (k === "acts" && !GUN() && window.MACT && !MACT.raw()) { paint(); try { await MACT.load(); } catch (e) { toast("โหลดกรรมไม่สำเร็จ — " + e.message); } }
    paint();
  }
  function goPick(k) {
    try { sessionStorage.setItem(KR, k); } catch (e) { }
    if (k === "acts") { if (GUN()) { if (typeof AKV !== "undefined") AKV.tab = "pick"; } else if (window.MACT && MACT.P) MACT.P.tab = "pick"; }
    go(k === "acts" ? "acts" : "ana");
  }
  function retBar() {
    let k = null; try { k = sessionStorage.getItem(KR); } catch (e) { }
    let el = document.getElementById("rqRet"); const tg = k === "acts" ? "acts" : "ana";
    if (!k || !ok() || TAB !== tg) { if (el) el.remove(); clearInterval(retBar.t); if (k && TAB !== "rptq" && TAB !== tg) try { sessionStorage.removeItem(KR); } catch (e) { } return; }
    if (!el) { el = document.createElement("div"); el.id = "rqRet"; el.className = "rqret"; document.body.appendChild(el); el.onclick = retClick; }
    const lab = () => (k === "acts" ? actsSum() : (anaSnap() || {}).lab || ""), pos = () => { const bn = document.querySelector(".bnav"), h = bn && getComputedStyle(bn).display !== "none" ? bn.getBoundingClientRect().height : 0; el.style.bottom = (h ? Math.round(h) + 14 : 18) + "px"; };
    el.innerHTML = `<span class="i">${IC("edit", 18)}</span><span class="t"><b>${k === "acts" ? "เลือกกรรมสำหรับร่างรายงานสอบสวน" : "ตั้งตัวกรองสำหรับร่างรายงานสอบสวน"}</b><small>${E(lab())}</small></span><button type="button" class="btn pri" data-rqr="use">${k === "acts" ? "ใช้ที่เลือกนี้" : "ใช้ตัวกรองนี้"} ร่างรายงาน ›</button><button type="button" class="x" data-rqr="x" aria-label="ยกเลิก" title="ยกเลิก">×</button>`;
    pos(); clearInterval(retBar.t); retBar.t = setInterval(() => { const z = document.getElementById("rqRet"); if (!z) return clearInterval(retBar.t); pos(); const s_ = z.querySelector("small"); if (s_) try { s_.textContent = lab(); } catch (e) { } }, 1500);
  }
  function retClick(e) {
    const b = e.target.closest("[data-rqr]"); if (!b) return; let k = null; try { k = sessionStorage.getItem(KR); sessionStorage.removeItem(KR); } catch (x) { }
    if (b.dataset.rqr === "x" || !k) { retBar(); return; }
    const S = getS(); S.src = k; if (k === "ana") S.ana = anaSnap(); RQ.out = null; RQ.tab = "set"; saveS(); go("rptq"); toast(k === "acts" ? "ใช้กรรมที่เลือกในหน้าไล่เงินเรียงกรรมแล้ว" : "ใช้ตัวกรองจากหน้าวิเคราะห์แล้ว");
  }
  if (typeof render === "function") { const r0 = render; render = function () { const v = r0.apply(this, arguments); try { retBar(); } catch (e) { } return v; }; }


  /* ---------- หน้า ---------- */
  window.pRptq = function () {
    const m = $("#main");
    if (!ok()) { m.innerHTML = '<p class="muted">เว็บนี้ยังไม่มีข้อมูลสำหรับร่างรายงาน</p>'; return; }
    m.innerHTML = `<div class="rpq"><h2 class="hasx">ร่างรายงานสอบสวน ${infoI(GUN() ? "เลือกที่มาของกรรม (ทุกเรื่อง / ตามที่เลือกในหน้าไล่เงินเรียงกรรม / ตามตัวกรองหน้าวิเคราะห์) แล้วสร้างร่างรายงานการสอบสวน / รายงานสืบสวนเส้นเงิน / ตารางแนบท้าย เป็น Word ตัวเลขทุกตัวคำนวณสดจากหน้าไล่เงินเรียงกรรม · เป็นร่างให้พนักงานสอบสวนตรวจทาน ข้อกฎหมายต้องตรวจกับตัวบท" : "ตั้งค่าข้อหารายผู้ต้องหาและเกณฑ์นับกรรม แล้วสร้างร่างรายงานการสอบสวน / รายงานสืบสวนเส้นเงิน / ตารางแนบท้าย เป็น Word ตัวเลขทุกตัวคำนวณจากข้อมูลในระบบตามค่าที่ตั้ง · ร่างที่สร้างบันทึกเข้าคลังพร้อมประวัติฉบับ · เป็นร่างให้พนักงานสอบสวนตรวจทาน ข้อกฎหมายต้องตรวจกับตัวบท")}</h2>
      <div class="subnav rpqtabs">${[["set", "ตั้งค่าและสร้างเอกสาร"], ["lib", "คลังเอกสาร"]].map(([k, l]) => `<button class="chip ${RQ.tab === k ? "on" : ""}" data-rqt="${k}">${l}${k === "lib" && RQ.lib ? ` (${RQ.lib.filter((x) => x.st !== "ลบแล้ว").length})` : ""}</button>`).join("")}</div>
      <div id="rpqB"><p class="muted">กำลังโหลดข้อมูลกรรม…</p></div></div>`;
    m.onclick = click; m.onchange = change; m.oninput = input;
    Promise.all([load(), staffLoad()]).then(async () => { if (!GUN() && getS().src === "acts" && window.MACT && !MACT.raw()) { if (TAB === "rptq") paint(); try { await MACT.load(); } catch (e) { } } if (TAB === "rptq") paint(); }).catch((e) => { const b = $("#rpqB"); if (b) b.innerHTML = `<p class="muted">โหลดข้อมูลไม่สำเร็จ — ${E(e.message)}</p>`; });
    if (!RQ.lib) libLoad().then(() => { if (TAB === "rptq") { const t = document.querySelector('[data-rqt="lib"]'); if (t) t.textContent = `คลังเอกสาร (${RQ.lib.filter((x) => x.st !== "ลบแล้ว").length})`; if (RQ.tab === "lib") paint(); } });
  };
  function paint() {
    const b = $("#rpqB"); if (!b || !RQ.D) return;
    document.querySelectorAll("[data-rqt]").forEach((x) => x.classList.toggle("on", x.dataset.rqt === RQ.tab));
    if (RQ.tab === "lib") return libPaint(b);
    calc();
    const src = getS().src || "def", left = GUN() ? srcH() + evH() : srcH() + (src === "acts" ? "" : preH()) + susH() + frH() + (src === "acts" ? "" : critH());
    const y = window.scrollY; b.innerHTML = `<div class="rpqg"><div class="rpql">${left}</div><aside class="rpqr" id="rpqSum">${sumH()}</aside></div>`; window.scrollTo(0, y);
  }
  const repaintSoon = () => { clearTimeout(RQ.t); RQ.t = setTimeout(() => { saveS(); paint(); }, 60); };

  function evH() {
    const J = RQ.J; if (!J || J.err) return `<section class="card rpqc"><p class="muted">${E((J && J.err) || "กำลังคำนวณ")}</p></section>`;
    const sA = (q) => q.reduce((t, x) => t + x.amt, 0), An = new Map(J.A.map((x) => [x.n, x])), Ln = new Map(J.L.map((x) => [x.n, x]));
    const rows = J.ev.filter((e) => e.an.length || e.l.length).map((e) => { const a = e.an.map((n) => An.get(n)).filter(Boolean), l = e.l.map((n) => Ln.get(n)).filter(Boolean); return `<tr><td class="n">${E(e.no)}</td><td>${E(e.title)}<div class="muted sm">${e.a ? dtD(e.a) + (e.b && e.b !== e.a ? " – " + dtD(e.b) : "") : ""}</div></td><td class="n">${N0(a.length)}<div class="muted sm">${B2(sA(a))}</div></td><td class="n">${N0(l.length)}<div class="muted sm">${B2(sA(l))}</div></td></tr>`; }).join("");
    const ch = ((DB.rpt && DB.rpt.charges) || []).map((c) => `<li><b>${E(c.name)}</b>${c.law ? ` <span class="muted sm">${E(c.law)}</span>` : ""}</li>`).join("");
    return `<section class="card rpqc"><h3>เรื่องและกรรมที่จะอยู่ในร่าง ${infoI("ฉ. = ผู้โอนตามหลักฐานในกลุ่มไลน์ โอน 1 ครั้ง = 1 กรรม · ฟ. = เงินออกถึงผู้รับ หรือถอนเงินสด 1 รายการ = 1 กรรม (ในห้วงของเรื่อง) · เลขกรรมเดียวกับหน้าไล่เงินเรียงกรรม")}</h3>
      <div class="rpqtw"><table class="rpqt" data-enh="1"><thead><tr><th>ที่</th><th>เรื่อง</th><th class="rr">ฉ. กรรม · บาท</th><th class="rr">ฟ. กรรม · บาท</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${ch ? `<div class="rpqsub">ข้อหาที่ตั้งเป็นประเด็นสอบสวน</div><ul class="rpqch3">${ch}</ul>` : ""}</section>`;
  }
  function preH() {
    const S = getS(), p = presetOf(S), card = (k, t, d) => `<button class="rpqpre ${p === k ? "on" : ""}" data-rqp="${k}"><b>${t}</b><span>${d}</span></button>`;
    return `<section class="card rpqc"><h3>1. ชุดเกณฑ์ ${infoI("ตามคณะพนักงานสอบสวน = นับเฉพาะรายการที่โอน / ถอน / ชำระออกจากบัญชีรับบริจาค 3 บัญชีถึงบัญชีผู้ต้องหาที่ 1–10 โดยตรง (บุคคล 8 · นิติบุคคล 2) ซึ่งพิสูจน์ได้แน่ชัดว่าใช้ประโยชน์ส่วนตน · รู้แน่ชัด = นับเฉพาะเงินที่ออกจากบัญชีรับบริจาคไปหาผู้ต้องหาที่แจ้งข้อหาฟอกเงิน และเงินที่รู้ว่านำไปใช้ส่วนตัว / ซื้อทรัพย์สิน / ซื้อที่ดิน (มีคำให้การผู้ขายที่ดินและผู้ขายทรัพย์) · ทุกบุคคล / นิติบุคคล = เกณฑ์ในร่างรายงานฉบับย่อ (ยกเว้นสาธารณกุศล รายการที่ธนาคารไม่ระบุผู้รับ และรายการของธนาคาร) · เปลี่ยนค่าใดก็ตาม = กำหนดเอง")}</h3>
      <div class="rpqpres">${card("team", "ตามคณะพนักงานสอบสวน (ค่าเริ่มต้น)", "เงินถึงมือผู้ต้องหาที่ 1–10 โดยตรง = ใช้ประโยชน์ส่วนตนแน่ชัด")}${card("known", "รู้แน่ชัด", "ผู้ต้องหาที่แจ้งข้อหาฟอกเงิน + ใช้ส่วนตัว / ทรัพย์สิน / ที่ดิน")}${card("all", "ทุกบุคคล / นิติบุคคล", "ตามร่างรายงานฉบับย่อ")}${p === "custom" ? card("custom", "กำหนดเอง", "ค่าที่ปรับเพิ่มจากชุดเกณฑ์") : ""}</div></section>`;
  }
  function susH() {
    const S = getS(), X = RQ.X, J = RQ.J, jn = new Map(((J && J.sus) || []).map((s) => [s.no, s]));
    const rows = X.SUS.map((s) => {
      const o = S.ov[s.no] || {}, cur = X.CH.get(s.no) || "", rcv = X.RCV.get(s.no) || 0, js = jn.get(s.no) || {};
      const chip = (k) => { if (s.no === 3) return `<span class="rpqch ${cur.includes(k) ? "on" : ""} fix" title="ตามทะเบียน">${k}</span>`; const st = o[k] === 1 ? "ตั้งเอง: แจ้ง" : o[k] === 0 ? "ตั้งเอง: ไม่แจ้ง" : k === "M" ? `อัตโนมัติ (รับตรง${rcv > S.th ? "เกิน" : "ไม่เกิน"}เกณฑ์)` : "ตามทะเบียน"; return `<button class="rpqch ${cur.includes(k) ? "on" : ""} ${o[k] != null ? "man" : ""}" data-rqc="${s.no}:${k}" title="${CH3[k]} — ${st} · กดเพื่อเปลี่ยน">${k}</button>`; };
      return `<tr class="${cur.includes("M") ? "m" : ""}"><td class="n">${s.no}</td><td>${E(s.name)}<div class="muted sm rpqrcv">รับตรง ${rcv ? B2(rcv) : "–"}${js.n ? ` · นับ ${N0(js.n)} กรรม` : ""}</div></td><td class="n cr">${rcv ? B2(rcv) : "–"}</td><td class="c">${["F", "C", "M"].map(chip).join("")}</td><td class="n cr">${js.n ? `${N0(js.n)} กรรม<div class="muted sm">${B2(js.amt)}</div>` : "–"}</td></tr>`;
    }).join("");
    return `<section class="card rpqc"><h3>2. ข้อหารายผู้ต้องหา ${infoI("F = ฉ้อโกงประชาชน · C = พ.ร.บ.คอมพิวเตอร์ · M = ร่วมกันฟอกเงิน และสมคบกันฟอกเงิน (พ.ร.บ.ฟอกเงิน ม.5 ม.9 ม.60 ; นิติบุคคล ม.61) · กดตัวอักษรเพื่อเปลี่ยน (ตามทะเบียน / อัตโนมัติ → แจ้ง → ไม่แจ้ง) · M อัตโนมัติ = รับเงินจากบัญชีรับบริจาคโดยตรงเกินเกณฑ์ · ข้อหาในเว็บส่วนอื่นยังเป็นตามทะเบียนของฝ่ายสอบสวน")}
      <span class="hx"><label class="rpqth">เกณฑ์ข้อหาฟอกเงิน รับตรงเกิน <input type="text" inputmode="numeric" id="rpqTh" value="${N0(S.th)}"> บาท</label></span></h3>
      <div class="rpqtw"><table class="rpqt" data-enh="1"><thead><tr><th>ที่</th><th>ผู้ต้องหา</th><th class="cr rr">รับตรงจากบัญชีรับบริจาค</th><th class="rqc">ข้อหา</th><th class="cr rr">กรรมฟอกเงินที่นับ</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
  }
  const RK = () => window.rcvRank;
  /* ผู้รับ 7 ประเภทใหญ่ (rcvrank.js) → รายบัญชี เรียงสำคัญก่อน + หมายเหตุ */
  function catRows() {
    const S = getS(), X = RQ.X, lcs = new Set(["A", "B1", "B2", "C", "D", "E", ...Object.keys(S.lc || {}).filter((k) => S.lc[k])]), Mp = new Map();
    X.base.forEach((a) => {
      if (!lcs.has(a.cat)) return;
      const ck = RK().catOf(a.g), z = Mp.get(ck) || Mp.set(ck, { k: ck, gs: new Set(), n: 0, amt: 0, cn: 0, ca: 0, rc: new Map() }).get(ck), inc = RQ.off ? true : X.inc(a), k = rptPrep.key(a);
      z.gs.add(a.g); z.n++; z.amt += a.amt; if (inc) { z.cn++; z.ca += a.amt; }
      const r = z.rc.get(k) || z.rc.set(k, { k, acc: a.dst, lab: (a.dst_lab || "").replace("ถอนสด → ฝากเข้า ", ""), g: a.g, n: 0, v: 0, cn: 0 }).get(k); r.n++; r.v += a.amt; if (inc) r.cn++;
    });
    return [...RK().CG.map((c) => c[0]), "x"].filter((k) => Mp.has(k)).map((k) => { const z = Mp.get(k); z.lab = (RK().CG.find((c) => c[0] === k) || [0, "อื่น ๆ (สาธารณกุศล / รายการของธนาคาร)"])[1]; z.items = [...z.rc.values()].sort(RK().cmp(k, (r) => r)); return z; });
  }
  /* ประเภทรายการเป็นชาร์ตแท่งติ๊กเลือก (ผู้ใช้สั่ง 15 ธ.ค. 69 "งง ตรง ก ไก่คืออะไร ข1 ข2 ไม่เห็นคำอธิบายอะไรเลย สร้างเป็นภาพชาร์ตให้ติ๊กเลือก") — แถบบน = เงินออกทั้งหมดแยกประเภท (ทึบ = นับ / ลาย = ไม่นับ) ; แถวละประเภท = ป้าย + คำอธิบาย + ผู้รับหลัก + แท่งตามยอด */
  const CATC = { A: "#B3261E", B1: "#C2410C", B2: "#D99A00", C: "#6D4C41", D: "#7B1FA2", E: "#546E7A", N: "#78909C", F: "#2E7D32", G: "#9E9E9E" };
  function catChart(S, cats) {
    const K = CATS.filter((k) => cats[k]), tot = K.reduce((t, k) => t + cats[k].amt, 0) || 1, mx = Math.max(...K.map((k) => cats[k].amt)) || 1, on = (k) => !!(S.lc || {})[k];
    const sel = K.filter(on), sn = sel.reduce((t, k) => t + cats[k].n, 0), sa = sel.reduce((t, k) => t + cats[k].amt, 0);
    const seg = K.map((k) => `<i class="${on(k) ? "on" : "off"}" style="--c:${CATC[k] || "#78909C"};width:${(100 * cats[k].amt) / tot}%" title="${E(cats[k].lab + " " + cats[k].desc)} · ${M(cats[k].amt)}"></i>`).join("");
    const row = (k) => { const c = cats[k], col = CATC[k] || "#78909C", by = (c.by || []).slice(0, 3).map((b) => `${E(b[1])} ${N0(b[2])}`).join(" · ") + ((c.by || []).length > 3 ? ` · อีก ${N0(c.by.length - 3)} กลุ่ม` : "");
      return `<label class="rpqcb ${on(k) ? "on" : ""}" style="--c:${col}"><input type="checkbox" data-rql="${k}" ${on(k) ? "checked" : ""}><span class="bx">${on(k) ? "✓" : ""}</span><span class="lb">${E(c.lab)}</span>
        <span class="tx"><b>${E(c.desc)}</b>${by ? `<small>${by}</small>` : ""}<span class="bar"><i style="width:${Math.max(1.5, (100 * c.amt) / mx)}%"></i></span></span><span class="v"><b>${N0(c.n)}</b> รายการ<small>${B2(c.amt)}</small></span></label>`; };
    const grp = (t, ks) => (ks.length ? `<div class="rpqcbg">${t}</div>${ks.map(row).join("")}` : "");
    return `<div class="rpqcbt"><div class="rqbar">${seg}</div><div class="rqsm"><b>นับ ${N0(sel.length)} ประเภท · ${N0(sn)} รายการ · ${B2(sa)} บาท</b> <span class="muted">(${((100 * sa) / tot).toFixed(1)}% ของเงินออกทั้งหมด ${B2(tot)} บาท)</span></div></div>
      ${grp("เงินออกที่นับเป็นกรรมได้", K.filter((k) => cats[k].cnt))}${grp("ปกติไม่นับเป็นกรรม (ติ๊กเพิ่มได้)", K.filter((k) => !cats[k].cnt))}`;
  }
  /* แผนภาพเลือกกรรมฟอกเงิน (ผู้ใช้เลือก "ใช้แผนภาพนี้" 15 ธ.ค. 69 แทนรายการประเภท ก–ช + ผู้รับเงิน 7 ประเภทที่ซ้ำซ้อนกัน) :
     ซ้าย บัญชีรับบริจาค 3 บัญชี → กลาง ประเภทบัญชีผู้รับ (แถว 2) ติ๊ก = นับเป็นกรรม กด ▸ = รายผู้รับในประเภทนั้น ติ๊กรายบัญชีได้ → ขวา ปลายทางแถวถัดไป ติ๊ก = บรรยายในรายงาน (ไม่นับกรรม) */
  const EBK = { per: "P", inv: "P", card: "P", lnd: "P", cash: "cash", sus0: "U", ctr0: "U", sst0: "U", noacc: "U", gap: "U", oth: "oth", back: "back", pub: "pub", rem: "rem" };
  const ENDS = [["P", "ใช้ส่วนตัว ซื้อทรัพย์สิน ที่ดิน บัตรเครดิต"], ["cash", "ถอนเงินสด"], ["U", "บัญชีที่ยังไม่มีรายการเดินบัญชี"], ["oth", "บุคคล บริษัทอื่น"], ["back", "กลับเข้าบัญชีรับบริจาค"], ["pub", "สาธารณกุศล"], ["rem", "คงอยู่ในบัญชี"]];
  function typeRows() {
    const X = RQ.X, Mp = new Map(), cats = (DB.lacts || {}).cats || {};
    X.base.forEach((a) => {
      const z = Mp.get(a.cat) || Mp.set(a.cat, { k: a.cat, gs: new Set(), n: 0, amt: 0, cn: 0, ca: 0, rc: new Map() }).get(a.cat), inc = RQ.off ? true : X.inc(a), k = rptPrep.key(a);
      z.gs.add(a.g); z.n++; z.amt += a.amt; if (inc) { z.cn++; z.ca += a.amt; }
      const r = z.rc.get(k) || z.rc.set(k, { k, acc: a.dst, lab: (a.dst_lab || "").replace("ถอนสด → ฝากเข้า ", ""), g: a.g, n: 0, v: 0, cn: 0 }).get(k); r.n++; r.v += a.amt; if (inc) r.cn++;
    });
    return CATS.filter((k) => Mp.has(k)).map((k) => { const z = Mp.get(k), c = cats[k] || {}; z.lab = c.lab || k; z.desc = c.desc || ""; z.cnt = !!c.cnt; z.items = [...z.rc.values()].sort(RK().cmp(k === "D" || k === "E" ? "o" : "", (r) => r)); return z; });
  }
  function recRow(S, r) {
    const gl = rptPrep.GL || {}, ov = (S.rx || {})[r.k], st = ov === 1 ? "on" : ov === 0 ? "off" : r.cn ? "on" : "off", I = RK().info(r), tc = RK().TC[I.t];
    return `<div class="rpqrr ${st} ${ov != null ? "man" : ""}"><button class="rpqbx ${st}" data-rqx="${E(r.k)}" title="${ov != null ? "ตั้งเองรายบัญชี — กดเพื่อคืนค่าตามประเภท" : "ตามประเภท — กดเพื่อกำหนดรายบัญชีเอง"}">${st === "on" ? "✓" : ""}</button><span class="l">${tc ? `<i class="rpqdot" style="background:${tc}"></i>` : ""}${E(r.lab)} <span class="muted sm">(${E(gl[r.g] || r.g)})</span>${I.why.map((w) => ` <span class="rpqtag" style="${tc ? `background:${tc}1a;color:${tc}` : ""}">${E(w)}</span>`).join("")}${ov != null ? ' <span class="rpqtag m">ตั้งเอง</span>' : ""}</span><span class="v">${N0(r.n)} · ${B2(r.v)}</span></div>`;
  }
  function diagH(S) {
    const T = typeRows(), J = RQ.J || {}, src = J.src || [], tot = T.reduce((t, z) => t + z.amt, 0), eo = S.eo || {};
    const box = (z) => {
      const st = z.cn && z.cn === z.n ? 2 : z.cn ? 1 : 0, op = !!RQ.gx["t:" + z.k], lim = RQ.more["t:" + z.k] || 30, imp = z.items.filter((r) => RK().info(r).t <= 2).length;
      const tools = z.k === "D" || z.k === "E" ? `<div class="rpqtools"><span class="muted sm">เรียง</span><button class="chip ${RK().mode() === "sus" ? "on" : ""}" data-rqsrt="sus">ตามความสงสัย</button><button class="chip ${RK().mode() === "amt" ? "on" : ""}" data-rqsrt="amt">ตามยอดเงิน</button><span class="muted sm">เลือกด่วน</span><button class="chip" data-rqtq="${z.k}:sus">เฉพาะที่ต้องสงสัย (${N0(imp)})</button><button class="chip" data-rqtq="${z.k}:amt">เฉพาะ ≥ 1 ล้าน (${N0(z.items.filter((r) => r.v >= 1e6).length)})</button></div>` : "";
      const sub = op ? `<div class="rpqrc dg">${tools}${z.items.slice(0, lim).map((r) => recRow(S, r)).join("")}${z.items.length > lim ? `<button class="chip" data-rqm="t:${z.k}">แสดงอีก ${N0(z.items.length - lim)} ราย</button>` : ""}</div>` : "";
      return `<div class="rqdb ${st === 2 ? "on" : st ? "part" : "off"}" style="--c:${CATC[z.k] || "#78909C"}"><div class="h"><button class="rpqbx ${st === 2 ? "on" : st ? "part" : ""}" data-rqty="${z.k}" title="นับ / ไม่นับทั้งประเภท">${st === 2 ? "✓" : st ? "–" : ""}</button>
        <button class="t" data-rqte="${z.k}"><b>${E(z.lab)}</b> <span>${E(z.desc)}</span><small>${N0(z.items.length)} ราย · ${N0(z.n)} รายการ · ${M(z.amt)}${z.cn ? ` · นับ ${N0(z.cn)} กรรม` : ""}${imp && (z.k === "D" || z.k === "E") ? ` · สำคัญ ${N0(imp)} ราย` : ""}</small><span class="car ${op ? "op" : ""}">›</span></button></div>${sub}</div>`;
    };
    const ev = {}; (J.groups || []).forEach((g) => Object.entries(g.ends || {}).forEach(([k, v]) => { const b = EBK[k] || k; ev[b] = (ev[b] || 0) + v; }));
    const eOn = ENDS.filter(([b]) => !eo[b]).reduce((t, [b]) => t + (ev[b] || 0), 0);
    const end = ([b, t]) => `<button type="button" class="rqde ${eo[b] ? "off" : "on"}" data-rqen="${b}"><span class="rpqbx ${eo[b] ? "" : "on"}">${eo[b] ? "" : "✓"}</span><span>${t}</span><small>${M(ev[b] || 0)}</small></button>`;
    return `<div class="rqdw"><div class="rqdg"><div class="c1"><div class="rqdh">1. บัญชีรับบริจาค</div>${src.map((s, i) => `<div class="rqds">(${"กขค"[i]}) KBANK ${E(s[0])}<small>${E(s[1] || "")}</small></div>`).join("")}<div class="muted sm">เงินออกทั้งหมด<br>${B2(tot)} บาท</div></div>
      <div class="ar">→</div><div class="c2"><div class="rqdh">2. ประเภทบัญชีผู้รับ (แถว 2) — ติ๊ก = นับเป็นกรรม · กดชื่อ = รายผู้รับ</div>${T.filter((z) => z.cnt).map(box).join("")}<div class="rqdg2">ปกติไม่นับเป็นกรรม (ติ๊กเพื่อนับเพิ่ม)</div>${T.filter((z) => !z.cnt).map(box).join("")}</div>
      <div class="ar">→</div><div class="c3"><div class="rqdh">3. แถวถัดไป — บรรยาย ไม่นับกรรม</div>${ENDS.map(end).join("")}<div class="muted sm">ยอดตามกรรมที่เลือก ไล่ตามสัดส่วนตามเวลา (ไม่ใช่การระบุตัวเงิน)</div></div></div>
      <div class="rqdk"><div><span>กรรมฟอกเงิน</span><b>${N0(J.n || 0)}</b></div><div><span>ยอดเงิน (บาท)</span><b>${B2(J.amt || 0)}</b></div><div><span>บรรยายแถวถัดไป (บาท)</span><b>${B2(eOn)}</b></div></div></div>`;
  }
  function typeTog(k) {
    const S = getS(), z = typeRows().find((x) => x.k === k); if (!z) return;
    if (S.gs === "*") S.gs = Object.fromEntries(typeRows().flatMap((x) => [...x.gs]).map((g) => [g, 1]));
    S.gs = S.gs || {}; S.lc = S.lc || {}; S.rx = S.rx || {}; const on = !(z.cn && z.cn === z.n);
    if (on) { S.lc[k] = 1; z.gs.forEach((g) => (S.gs[g] = 1)); z.items.forEach((r) => delete S.rx[r.k]); }
    else { delete S.lc[k]; z.items.forEach((r) => { if (S.rx[r.k] === 1) delete S.rx[r.k]; }); }
    RQ.out = null; repaintSoon();
  }
  function typeQuick(k, how) {
    const S = getS(), z = typeRows().find((x) => x.k === k); if (!z) return;
    if (S.gs === "*") S.gs = Object.fromEntries(typeRows().flatMap((x) => [...x.gs]).map((g) => [g, 1]));
    S.gs = S.gs || {}; S.lc = S.lc || {}; S.rx = S.rx || {}; S.lc[k] = 1; z.gs.forEach((g) => delete S.gs[g]);
    let n = 0; z.items.forEach((r) => { const pick = how === "amt" ? r.v >= 1e6 : RK().info(r).t <= 2; if (pick) { S.rx[r.k] = 1; n++; } else delete S.rx[r.k]; });
    RQ.gx["t:" + k] = true; RQ.out = null; repaintSoon(); toast(`เลือก ${N0(n)} ราย ใน${z.lab} ${z.desc}`);
  }
  function critH() {
    const S = getS();
    return `<section class="card rpqc"><h3>4. เกณฑ์นับกรรมฟอกเงิน ${infoI("แผนภาพ 3 ช่วง : บัญชีรับบริจาค → ประเภทบัญชีผู้รับในแถว 2 (ติ๊ก = นับเป็นกรรม ; กดชื่อประเภท = รายผู้รับ ติ๊กรายบัญชีได้) → ปลายทางแถวถัดไป (ติ๊ก = บรรยายในรายงาน ไม่นับกรรมเพิ่ม) · รายผู้รับเรียงสำคัญก่อน : ผู้ต้องหา → ชุดสืบสวนระบุว่าต้องสงสัย / โอนเงินกลับเข้าผู้ต้องหา → มีคำให้การ → รับตั้งแต่ 1 ล้านบาท แล้วตามยอดเงิน · หมายเหตุใต้ชื่อมาจากข้อมูลในระบบ ไม่ใช่ข้อสรุปบทบาท · เลขกรรมเรียงตามเวลาใหม่ตามที่เลือก")}
      <span class="hx"><button class="chip" data-rqa="all">เลือกทั้งหมด</button><button class="chip" data-rqa="none">ยกเลิกทั้งหมด</button></span></h3>
      ${diagH(S)}
      <label class="rpqsm"><input type="checkbox" data-rqs="1" ${S.sm ? "checked" : ""}> นับทุกรายการที่เข้าบัญชีผู้ต้องหาที่แจ้งข้อหาฟอกเงิน (ไม่ว่าอยู่ประเภทใด)</label></section>`;
  }
  function frH() {
    const S = getS();
    return `<section class="card rpqc"><h3>3. วิธีนับกรรมฉ้อโกงประชาชน</h3><div class="rpqfr">${FRS.map(([k, t, d]) => `<label class="${S.fr === k ? "on" : ""}"><input type="radio" name="rpqfr" value="${k}" ${S.fr === k ? "checked" : ""}><b>${t}</b><span class="muted sm">${d}</span></label>`).join("")}</div></section>`;
  }
  function staffOpt(sel, k) {
    const st = staffAll().filter((x) => (k === "inv" ? isInv(x) : notInv(x))), cur = sel && sel.name ? sel.name : "";
    return `<option value="">— เลือก (${st.length} คน) —</option>${st.map((x) => `<option value="${E(x.name)}" ${x.name === cur ? "selected" : ""}>${E(x.name)}${x.pos ? " · " + E(x.pos) : ""}${x.ed === 2 ? " (เพิ่มจากเว็บ)" : x.ed ? " (แก้ไขแล้ว)" : ""}</option>`).join("")}`;
  }

  function sumH() {
    const J = RQ.J, S = getS(), w = who();
    if (!J || J.err) return `<div class="card rpqs"><p class="muted">${E((J && J.err) || "กำลังคำนวณ")}</p></div>`;
    const res = RQ.out ? `<div class="rpqout"><b>สร้างแล้ว ${RQ.out.files.length} ฉบับ</b>${RQ.out.files.map(([f, b], i) => `<button class="chip" data-rqd="${i}">${IC("doc", 13)} ${E(f.replace(/\.docx$/, ""))}</button>`).join("")}${RQ.out.saved ? `<div class="muted sm">${E(RQ.out.saved)}</div>` : ""}</div>` : "";
    let kpi;
    if (GUN()) { const sA = J.A.reduce((t, x) => t + x.amt, 0), sL = J.L.reduce((t, x) => t + x.amt, 0), ne = J.ev.filter((e) => e.an.length).length;
      kpi = `<div class="rpqk f"><span>กรรมฉ้อโกงประชาชน</span><b>${N0(J.A.length)} กรรม</b><small>ผู้โอน ${N0(J.pers)} ราย · ${B2(sA)} บาท</small></div>
      <div class="rpqk m"><span>กรรมฟอกเงิน</span><b>${N0(J.L.length)} กรรม</b><small>${B2(sL)} บาท · ผู้รับ ${N0(J.G.length)} ราย</small></div>
      <div class="rpqk"><span>เรื่องที่เปิดรับ</span><b>${N0(ne)} เรื่อง</b><small>${E(J.cfg.scope || "ทุกเรื่อง")}</small></div>`; }
    else {
      const fr = J.frc ? J.frc : { n: J.don[0], how: FRS[0][1] }, unc = J.unc || ((DB.lacts || {}).cats ? Object.entries(DB.lacts.cats).filter(([k, c]) => !c.cnt && CATS.includes(k)).map(([, c]) => [c.lab + " " + c.desc, c.n, c.amt]) : []);
      const ua = unc.reduce((t, u) => t + u[2], 0), un = unc.reduce((t, u) => t + u[1], 0), mS = RQ.X.SUS.filter((s) => (RQ.X.CH.get(s.no) || "").includes("M")).map((s) => s.no);
      kpi = `<div class="rpqk f"><span>กรรมฉ้อโกงประชาชน</span><b>${N0(fr.n)} กรรม</b><small>${E(fr.how)} · ${B2(J.don[1])} บาท</small></div>
      <div class="rpqk m"><span>กรรมฟอกเงิน</span><b>${N0(J.n)} กรรม</b><small>${B2(J.amt)} บาท · ${N0(J.rows)} รายการ</small></div>
      <div class="rpqk u"><span>${(S.src || "def") !== "def" ? "เงินออกนอกขอบเขต / ไม่นับเป็นกรรม" : "เงินออกที่ไม่นับเป็นกรรม"}</span><b>${N0(un)} รายการ</b><small>${B2(ua)} บาท</small>${unc.slice(0, 5).map((u) => `<div class="rpqu"><span>${E(u[0])}</span><span>${N0(u[1])} · ${M(u[2])}</span></div>`).join("")}</div>
      <div class="rpqk"><span>แจ้งข้อหาฟอกเงิน</span><b>${mS.length} ราย</b><small>ผู้ต้องหาที่ ${mS.join(" ")}</small></div>${J.cfg && J.cfg.scope ? `<div class="rpqk"><span>ขอบเขต</span><small>${E(J.cfg.scope)}</small></div>` : ""}`; }
    return `<div class="card rpqs"><h3>สรุปตามค่าที่ตั้ง</h3>${kpi}
      <div class="rpqsub">ผู้ร่าง / ผู้ลงชื่อ</div>
      <div class="rpqw"><span>รายงานการสอบสวน (เฉพาะตำแหน่งสอบสวน)</span><div class="rpqwr"><select data-rqw="inv">${staffOpt(w.inv, "inv")}</select><button type="button" class="ibx" data-rqwe="inv" title="เพิ่มชื่อใหม่ / แก้ยศ ชื่อ ตำแหน่ง" aria-label="เพิ่มชื่อใหม่ / แก้ยศ ชื่อ ตำแหน่ง">${IC("edit", 16)}</button></div></div>
      <div class="rpqw"><span>รายงานสืบสวนเส้นเงิน (ไม่รวมผู้มีตำแหน่งสอบสวน)</span><div class="rpqwr"><select data-rqw="fin">${staffOpt(w.fin, "fin")}</select><button type="button" class="ibx" data-rqwe="fin" title="เพิ่มชื่อใหม่ / แก้ยศ ชื่อ ตำแหน่ง" aria-label="เพิ่มชื่อใหม่ / แก้ยศ ชื่อ ตำแหน่ง">${IC("edit", 16)}</button></div></div>
      <p class="muted sm">${RQ.stfSrc === "drive" ? "รายชื่อแก้จากเว็บใช้ร่วมกันทั้งทีม (Google Drive ของคดี)" : "รายชื่อที่แก้จากเว็บเก็บในเครื่องนี้ (ยังไม่ได้เชื่อม Google Drive)"}</p>
      <div class="rpqsub">เอกสารที่สร้าง</div>
      <div class="rpqdocs">${DOCS.map(([n, k, t]) => `<label><input type="checkbox" data-rqk="${n}" ${(S.docs || "123").includes(n) ? "checked" : ""}> ${t}</label>`).join("")}</div>
      <input type="text" id="rpqNote" class="rpqnote" placeholder="หมายเหตุฉบับนี้ (ไม่บังคับ)" value="${E(RQ.note || "")}">
      <div class="rpqbtns"><button class="btn pri" data-rqgen="save" ${RQ.busy ? "disabled" : ""}>${RQ.busy ? "กำลังสร้าง…" : "สร้าง + บันทึกเข้าคลัง"}</button><button class="btn" data-rqgen="dl" ${RQ.busy ? "disabled" : ""}>สร้างอย่างเดียว</button></div>
      ${res}
      <p class="muted sm">${GUN() ? (J.cfg && J.cfg.img ? "แนบภาพชาร์ตตามเวลาของเรื่องที่ทำภาพไว้ (เลขกรรมตรงกับหน้า ไล่เงินเรียงกรรม)" : "ขอบเขตนี้ไม่มีภาพชาร์ตที่ทำไว้ — พิมพ์ชาร์ตตามเวลาจากหน้า ไล่เงินเรียงกรรม แนบเอง") : J.cfg && J.cfg.img ? "แนบภาพชาร์ตตามเวลา (กรรมตั้งแต่ 5 ล้านบาท) ชุดเดียวกับร่างฉบับย่อ" : "ภาพชาร์ตตามเวลาแนบเฉพาะชุดทุกบุคคล / นิติบุคคล (เลขกรรมตรงกับหน้า ไล่เงินเรียงกรรม) — ชุดอื่นพิมพ์ชาร์ตจากหน้า ไล่เงินเรียงกรรม แนบเอง"}</p></div>`;
  }

  /* ---------- การกด ---------- */
  function setPre(k) { const S = getS(), keep = { v2: 1, th: 1e6, ov: {}, rx: {}, fr: S.fr, docs: S.docs, src: S.src, ana: S.ana, eo: S.eo }; RQ.S = Object.assign({ p: k }, PRE(k), keep); RQ.out = null; repaintSoon(); }
  function cyc(no, k) {   /* 2 สถานะ : ตามทะเบียน / อัตโนมัติ ⇄ ตั้งเองตรงข้าม */
    const S = getS(), o = S.ov[no] || (S.ov[no] = {});
    if (o[k] == null) o[k] = (RQ.X.CH.get(no) || "").includes(k) ? 0 : 1; else delete o[k];
    if (!Object.keys(o).length) delete S.ov[no];
    RQ.out = null; repaintSoon();
  }
  function catTog(k) {   /* ติ๊กทั้งประเภท : เปิด = ทุกกลุ่มในประเภท + ล้างค่าตั้งเองรายบัญชี / ปิด = เอากลุ่มออก + บังคับไม่นับรายการที่ยังนับอยู่ (เช่น ผู้ต้องหา) */
    const S = getS(), z = catRows().find((x) => x.k === k); if (!z) return;
    if (S.gs === "*") S.gs = Object.fromEntries(catRows().flatMap((x) => [...x.gs]).map((g) => [g, 1]));
    S.gs = S.gs || {}; const on = !(z.cn && z.cn === z.n);
    z.gs.forEach((g) => { if (on) S.gs[g] = 1; else delete S.gs[g]; });
    z.items.forEach((r) => { if (on) delete S.rx[r.k]; else if (r.cn || S.rx[r.k] === 1) S.rx[r.k] = 0; else delete S.rx[r.k]; });
    RQ.out = null; repaintSoon();
  }
  function rxTog(k) {
    const S = getS(), X = RQ.X; if (S.rx[k] != null) { delete S.rx[k]; RQ.out = null; repaintSoon(); return; }
    const inc = X.base.some((a) => rptPrep.key(a) === k && (RQ.off || X.inc(a))); S.rx[k] = inc ? 0 : 1;
    if (RQ.off) { S.gs = "*"; }
    RQ.out = null; repaintSoon();
  }
  function quick(how) {   /* ประเภท บัญชีต้องสงสัย / บุคคล-บริษัทอื่น : เลือกตามความสงสัย หรือยอดเงิน */
    const S = getS(), z = catRows().find((x) => x.k === "o"); if (!z) return;
    if (S.gs === "*") S.gs = Object.fromEntries(catRows().flatMap((x) => [...x.gs]).map((g) => [g, 1]));
    z.gs.forEach((g) => delete S.gs[g]);
    let n = 0; z.items.forEach((r) => { const pick = how === "amt" ? r.v >= 1e6 : RK().info(r).t <= 2; if (pick) { S.rx[r.k] = 1; n++; } else delete S.rx[r.k]; });
    RQ.gx.o = true; RQ.out = null; repaintSoon(); toast(`เลือก ${N0(n)} ราย ในประเภทบัญชีต้องสงสัย / บุคคล-บริษัทอื่น`);
  }
  function allNone(on) {
    const S = getS();
    if (on) { S.lc = Object.assign(S.lc || {}, { A: 1, B1: 1, B2: 1, C: 1, D: 1, E: 1 }); S.gs = "*"; S.rx = {}; }
    else { S.gs = {}; S.sm = 0; S.rx = {}; }
    RQ.out = null; repaintSoon();
  }
  function click(e) {
    const t = e.target.closest("[data-rqty],[data-rqte],[data-rqen],[data-rqtq],[data-rqsrc],[data-rqgo],[data-rqana],[data-rqwe],[data-rqt],[data-rqp],[data-rqc],[data-rqg],[data-rqo],[data-rqx],[data-rqm],[data-rqa],[data-rqgen],[data-rqd],[data-rqlib],[data-rqsrt],[data-rqqs],[data-info]");
    if (!t || t.dataset.info) return;
    const d = t.dataset;
    if (d.rqsrc) { setSrc(d.rqsrc); return; }
    if (d.rqgo) { goPick(d.rqgo); return; }
    if (d.rqana) { const a = anaSnap(); if (!a) { toast("ยังไม่มีตัวกรองจากหน้าวิเคราะห์"); return; } const S = getS(); S.ana = a; S.src = "ana"; RQ.out = null; saveS(); paint(); toast("ใช้ตัวกรองจากหน้าวิเคราะห์ : " + a.lab); return; }
    if (d.rqwe) { staffEdit(d.rqwe); return; }
    if (d.rqt) { RQ.tab = d.rqt; paint(); return; }
    if (d.rqp) { if (d.rqp !== "custom") setPre(d.rqp); return; }
    if (d.rqc) { const [no, k] = d.rqc.split(":"); cyc(+no, k); return; }
    if (d.rqg) { catTog(d.rqg); return; }
    if (d.rqty) { typeTog(d.rqty); return; }
    if (d.rqte) { RQ.gx["t:" + d.rqte] = !RQ.gx["t:" + d.rqte]; paint(); return; }
    if (d.rqtq) { const [k, h] = d.rqtq.split(":"); typeQuick(k, h); return; }
    if (d.rqen) { const S = getS(); S.eo = S.eo || {}; if (S.eo[d.rqen]) delete S.eo[d.rqen]; else S.eo[d.rqen] = 1; RQ.out = null; repaintSoon(); return; }
    if (d.rqsrt) { RK().setMode(d.rqsrt); paint(); return; }
    if (d.rqqs) { quick(d.rqqs); return; }
    if (d.rqo) { RQ.gx[d.rqo] = !RQ.gx[d.rqo]; paint(); return; }
    if (d.rqx) { rxTog(d.rqx); return; }
    if (d.rqm) { RQ.more[d.rqm] = (RQ.more[d.rqm] || 30) + 50; paint(); return; }
    if (d.rqa) { allNone(d.rqa === "all"); return; }
    if (d.rqgen) { gen(d.rqgen === "save"); return; }
    if (d.rqd != null && RQ.out) { const f = RQ.out.files[+d.rqd]; if (f) download2(f[0], f[1]); return; }
    if (d.rqlib) libAct(d.rqlib, t.dataset.id);
  }
  function change(e) {
    const t = e.target, d = t.dataset, S = getS();
    if (d.rql) { S.lc = S.lc || {}; if (t.checked) S.lc[d.rql] = 1; else delete S.lc[d.rql]; RQ.out = null; repaintSoon(); return; }
    if (d.rqs) { S.sm = t.checked ? 1 : 0; RQ.out = null; repaintSoon(); return; }
    if (t.name === "rpqfr") { S.fr = t.value; RQ.out = null; repaintSoon(); return; }
    if (d.rqk) { const s = new Set((S.docs || "123").split("")); if (t.checked) s.add(d.rqk); else s.delete(d.rqk); S.docs = [...s].sort().join("") || "1"; saveS(); return; }
    if (d.rqw) {
      const v = t.value, w = LS.get(KW) || {}, x = staffAll().find((s_) => s_.name === v); w[d.rqw] = x ? { name: x.name, pos: x.pos } : null;
      LS.set(KW, w); RQ.out = null; paint(); return;
    }
    if (t.id === "rpqTh") { const v = +String(t.value).replace(/[^\d.]/g, ""); if (v > 0) { S.th = v; RQ.out = null; repaintSoon(); } }
  }
  function input(e) { if (e.target.id === "rpqNote") RQ.note = e.target.value; }

  /* ---------- สร้างเอกสาร ---------- */
  const u8 = (b64) => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  const b64of = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] || ""); r.onerror = rej; r.readAsDataURL(blob); });
  const preLab = () => { const S = getS(), sl = { acts: "ตามที่เลือกในหน้าไล่เงินเรียงกรรม", ana: "ตามตัวกรองหน้าวิเคราะห์" }[S.src]; if (GUN()) return sl || "ทุกเรื่อง"; return S.src === "acts" ? sl : ({ team: "ตามคณะพนักงานสอบสวน", known: "รู้แน่ชัด", all: "ทุกบุคคล-นิติบุคคล", custom: "กำหนดเอง" })[presetOf(S)] + (sl ? " " + sl : ""); };
  function sumTxt() { const J = RQ.J; if (GUN()) return `ฉ้อโกง ${N0(J.A.length)} กรรม · ฟอกเงิน ${N0(J.L.length)} กรรม ${B2(J.L.reduce((t, x) => t + x.amt, 0))} บาท · ${preLab()}`; const fr = J.frc ? J.frc.n : J.don[0]; return `ฉ้อโกง ${N0(fr)} กรรม · ฟอกเงิน ${N0(J.n)} กรรม ${B2(J.amt)} บาท · เกณฑ์ ${preLab()}`; }
  async function gen(save) {
    if (RQ.busy || !RQ.J || RQ.J.err) return;
    const S = getS(), want = new Set((S.docs || "123").split("")), J = RQ.J, B = RQ.D.B, files = [];
    if (!whoCfg() && !confirm("ยังไม่ได้เลือกผู้ร่าง — ช่องลงชื่อจะเป็นช่องว่างให้กรอกเอง สร้างต่อหรือไม่")) return;
    RQ.busy = 1; RQ.out = null; const sb = $("#rpqSum"); if (sb) sb.innerHTML = sumH();
    const stamp = new Date(), ds = stamp.toISOString().slice(0, 10), set = "S" + stamp.getTime().toString(36).toUpperCase();
    try {
      window.RPT_ENV = { KIND: GUN() ? "gun" : "bm", J, img: (f) => { if (!B.img[f]) throw new Error("ไม่มีภาพ " + f); return u8(B.img[f]); }, tpl: (k) => { if (!B.tpl || !B.tpl[k]) throw new Error("ไม่มีแม่แบบรายงาน " + k); return B.tpl[k]; }, cgm: () => B.cgm || {}, gcol: () => Object.fromEntries((DB.groups || []).map((g) => [g[0], g[2]])), save: async (file, fl) => { if (want.has(file[0])) files.push([file, await zipPack(fl, DOCX)]); } };
      new Function(B.gen)(); await window.RPT_RUN();
      const named = files.map(([f, blob]) => [`${f.replace(/\.docx$/, "")} - ${GUN() ? "" : "เกณฑ์"}${preLab()} ${dTh(ds)}.docx`, blob, f]).sort((x, y) => x[2].localeCompare(y[2]));   /* เรียง 1 2 3 ตามเลขฉบับ */
      RQ.out = { files: named.map(([n, b]) => [n, b]), set };
      if (named.length === 1) download2(named[0][0], named[0][1]);
      if (save) RQ.out.saved = await libSave(named, set);
    } catch (e) { toast("สร้างเอกสารไม่สำเร็จ — " + e.message); }
    finally { RQ.busy = 0; delete window.RPT_ENV; delete window.RPT_RUN; if (TAB === "rptq") paint(); }
  }

  /* ---------- คลังเอกสาร : Google Drive ของคดี / เครื่องนี้ ---------- */
  const DRV = () => (DB.rptdocs && DB.rptdocs.url ? DB.rptdocs : null);
  const byName = () => { const w = who(); return (w.inv && w.inv.name) || "ผู้ใช้เว็บแอพ"; };
  async function rqCall(action, body) {
    const c = DRV(); if (!c) throw new Error("ยังไม่ได้เชื่อม Google Drive");
    const r = await fetch(c.url, { method: "POST", body: JSON.stringify(Object.assign({}, body || {}, { action, token: c.token, by: byName() })) });
    const j = await r.json(); if (!j.ok) throw new Error(j.err || "ผิดพลาด"); return j;
  }
  const idb = () => new Promise((res, rej) => { const q = indexedDB.open("cib_rpq", 1); q.onupgradeneeded = () => q.result.createObjectStore("docs", { keyPath: "id" }); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  async function idbAll() { const d = await idb(); return new Promise((res) => { const q = d.transaction("docs").objectStore("docs").getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); }
  async function idbPut(o) { const d = await idb(); return new Promise((res, rej) => { const tx = d.transaction("docs", "readwrite"); tx.objectStore("docs").put(o); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
  async function libLoad() {
    RQ.libErr = ""; let A = [];
    try { A = (await idbAll()).map((o) => Object.assign({}, o, { loc: "local" })); } catch (e) { }
    if (DRV()) { try { const j = await rqCall("list"); RQ.root = j.root; RQ.sheet = j.sheet; A = A.concat((j.items || []).map((o) => Object.assign({}, o, { loc: "drive" }))); } catch (e) { RQ.libErr = e.message; } }
    RQ.lib = A.sort((a, b) => String(b.t).localeCompare(String(a.t))); return RQ.lib;
  }
  async function libSave(named, set) {
    const S = getS(), cfg = JSON.stringify({ S, who: who(), v: 1 }), who_ = whoCfg(), wn = who_ ? [who_.inv, who_.fin].filter(Boolean).map((x) => (x.rank ? x.rank + " " : "") + x.name).filter((v, i, a) => a.indexOf(v) === i).join(" / ") : "", sum = sumTxt(), note = RQ.note || "";
    const kindOf = (f) => (DOCS.find((d) => d[0] === f[0]) || [0, "oth"])[1], t = new Date(Date.now() + 7 * 3600e3).toISOString().replace("T", " ").slice(0, 19);   /* เวลาไทย */
    if (DRV()) {
      try {
        for (const [n, blob, f] of named) await rqCall("save", { kind: kindOf(f), name: f.replace(/\.docx$/, ""), ext: ".docx", mime: DOCX, b64: await b64of(blob), set, who: wn, sum, note, cfg });
        RQ.lib = null; await libLoad(); return "บันทึกเข้าคลังเอกสาร (Google Drive ของคดี) แล้ว";
      } catch (e) { toast("บันทึกเข้า Google Drive ไม่สำเร็จ — เก็บในเครื่องนี้แทน (" + e.message + ")"); }
    }
    const prev = (RQ.lib || []).filter((x) => x.loc === "local");
    for (const [n, blob, f] of named) { const nm = f.replace(/\.docx$/, ""), ver = 1 + prev.filter((x) => x.kind === kindOf(f) && x.name === nm).length; await idbPut({ id: set + "-" + f[0], t, kind: kindOf(f), name: nm, ver, set, who: wn, by: byName(), sum, note, cfg, blob, st: "ใช้งาน" }); }
    RQ.lib = null; await libLoad(); return DRV() ? "เก็บในเครื่องนี้ (บันทึกเข้า Google Drive ไม่สำเร็จ)" : "เก็บในเครื่องนี้แล้ว — ยังไม่ได้เชื่อม Google Drive ของคดี";
  }
  const KL = { inv: "1 รายงานการสอบสวน", fin: "2 รายงานสืบสวนเส้นเงิน", ann: "3 ตารางแนบท้าย", st: "4 คำให้การ", oth: "9 อื่น ๆ" };
  function libPaint(b) {
    const L = (RQ.lib || []).filter((x) => x.st !== "ลบแล้ว");
    const head = DRV() ? `<p class="muted sm">เก็บใน Google Drive ของคดี (แชร์ทั้งทีม) ${RQ.root ? `· <a href="${E(RQ.root)}" target="_blank" rel="noopener">เปิดโฟลเดอร์</a>` : ""} ${RQ.sheet ? `· <a href="${E(RQ.sheet)}" target="_blank" rel="noopener">ทะเบียน</a>` : ""}${RQ.libErr ? ` · <b>เชื่อมไม่สำเร็จ : ${E(RQ.libErr)}</b>` : ""}</p>`
      : `<p class="muted sm">ยังไม่ได้เชื่อม Google Drive ของคดี — ร่างที่สร้างเก็บในเครื่องนี้เท่านั้น (ผู้ดูแลติดตั้งสคริปต์คลังเอกสารแล้วจะเห็นร่วมกันทั้งทีม)</p>`;
    b.innerHTML = `<section class="card rpqc">${head}<div id="rpqLib"></div></section>`;
    if (!RQ.lib) { b.querySelector("#rpqLib").innerHTML = '<p class="muted">กำลังโหลด…</p>'; libLoad().then(() => TAB === "rptq" && RQ.tab === "lib" && paint()); return; }
    xtMount(b.querySelector("#rpqLib"), { id: "rpqlib", title: "ร่างเอกสารสำนวน", ph: "ค้นหาชื่อเอกสาร / ผู้ร่าง / หมายเหตุ", rows: L, sort0: [[0, 1]],
      cols: [["เวลา", (r) => r.t, "t", (r) => `<span class="nw">${E(String(r.t).slice(0, 16))}</span>`],
        ["โฟลเดอร์", (r) => KL[r.kind] || r.kind, "t"], ["เอกสาร", (r) => r.name, "t", (r) => `<b>${E(r.name)}</b> <span class="rpqtag">ฉบับที่ ${E(r.ver)}</span>${r.note ? `<div class="muted sm">${E(r.note)}</div>` : ""}`],
        ["ผู้ร่าง", (r) => r.who || r.by, "t"], ["สรุป", (r) => r.sum, "t", (r) => `<span class="sm">${E(r.sum)}</span>`],
        ["ที่เก็บ", (r) => (r.loc === "drive" ? "Google Drive" : "เครื่องนี้"), "t"],
        ["", () => "", "t", (r) => `<span class="nw"><button class="chip" data-rqlib="open" data-id="${E(r.id)}">เปิด</button><button class="chip" data-rqlib="use" data-id="${E(r.id)}" title="นำค่าที่ตั้งของฉบับนี้กลับมาใช้">ใช้ค่าที่ตั้ง</button><button class="chip" data-rqlib="del" data-id="${E(r.id)}">ลบ</button></span>`]],
      facets: [["kind", "ทุกโฟลเดอร์", (r) => r.kind, Object.entries(KL).filter(([k]) => L.some((r) => r.kind === k))], ["loc", "ทุกที่เก็บ", (r) => r.loc, [["drive", "Google Drive"], ["local", "เครื่องนี้"]]]],
      search: (r) => [r.name, r.who, r.by, r.note, r.sum].join(" "), xl: () => ["ทะเบียนร่างเอกสารสำนวน"] });
  }
  async function libAct(a, id) {
    const r = (RQ.lib || []).find((x) => String(x.id) === String(id)); if (!r) return;
    if (a === "open") { if (r.loc === "drive") window.open(r.url, "_blank", "noopener"); else download2(`${r.name} (ฉบับที่ ${r.ver}).docx`, r.blob); return; }
    if (a === "use") { try { const c = JSON.parse(r.cfg || "{}"); if (c.S) { RQ.S = fromSaved(c.S); saveS(); } if (c.who) LS.set(KW, c.who); RQ.tab = "set"; RQ.out = null; paint(); toast("ใช้ค่าที่ตั้งของฉบับที่ " + r.ver + " แล้ว"); } catch (e) { toast("อ่านค่าที่ตั้งไม่ได้"); } return; }
    if (a === "del") {
      if (!confirm(`ลบ "${r.name}" ฉบับที่ ${r.ver} ออกจากคลัง?\n(Google Drive = ย้ายไปโฟลเดอร์ _ลบแล้ว กู้คืนได้)`)) return;
      try { if (r.loc === "drive") await rqCall("del", { id: r.id }); else await idbPut(Object.assign({}, r, { st: "ลบแล้ว", loc: undefined })); RQ.lib = null; await libLoad(); paint(); } catch (e) { toast("ลบไม่สำเร็จ — " + e.message); }
    }
  }

  /* ---------- แนะนำฟังก์ชันใหม่ให้พนักงานสอบสวน (ผู้ใช้สั่ง 15 ธ.ค. 69 "ให้ขึ้นฟังชั่นใหม่ แนะนำ พงส.สำหรับร่างฟ้องนี้ ในครั้งแรกที่เข้าหน้าแอพ หรือเปิดหลังจากกดอัพเดทแอพทุกครั้ง")
     app.js เรียก window.featIntro() หลังกดอัปเดตในหน้าต่างแจ้งการปรับปรุง (ครั้งแรกในเครื่อง = หน้าต่างแจ้งการปรับปรุงขึ้นก่อนเสมอ) ---------- */
  window.featIntro = () => {
    if (!ok() || !TABS.some((t) => t[0] === "rptq")) return;
    const ds = (t, c) => `<span class="dc"${c ? ` style="--c:${c}"` : ""}><i></i>${t}</span>`, chip = (k, on) => `<b class="ch${on ? " on" : ""}">${k}</b>`;
    const PICK = `<div class="il col"><div class="pg"><div class="pgh">ไล่เงินเรียงกรรม › เลือกกรรม</div><div class="pgr"><i></i><i class="on"></i><i class="on"></i><i></i><i class="on"></i></div></div><div class="rb"><span>เลือกกรรมสำหรับร่างรายงาน</span><b>ใช้ที่เลือกนี้ ›</b></div></div>`;
    const SRC3 = (a) => `<div class="il col"><div class="cr${a === 0 ? "" : " off"}"><b>${a === 0 ? "✓" : ""}</b>${GUN() ? "ทุกเรื่องที่เปิดรับ" : "ตามเกณฑ์ที่ตั้ง"} (ค่าเริ่มต้น)</div><div class="cr${a === 1 ? "" : " off"}"><b>${a === 1 ? "✓" : ""}</b>ตามที่เลือกในหน้าไล่เงินเรียงกรรม</div><div class="cr${a === 2 ? "" : " off"}"><b>${a === 2 ? "✓" : ""}</b>ตามตัวกรองหน้าวิเคราะห์เส้นเงิน</div></div>`;
    const SL0 = [
      ["ร่างรายงานสอบสวน เสร็จในไม่กี่คลิก", "เลือกข้อหาและกรรมเอง ระบบคำนวณจากรายการเดินบัญชีจริงทุกบาท แล้วออกเป็น Word ให้ทันที",
        `<div class="il hero"><div class="bx">${IC("edit", 26)}<span>ตั้งค่า</span></div><i class="ar">›</i><div class="bx y">${IC("play", 26)}<span>กดสร้าง</span></div><i class="ar">›</i><div class="docs"><div class="dw">W<small>รายงานการสอบสวน</small></div><div class="dw">W<small>รายงานสืบสวน</small></div><div class="dw">W<small>ตารางแนบท้าย</small></div></div></div>`],
      ["1 · เลือกชุดเกณฑ์", "เริ่มที่ รู้แน่ชัด : เงินเข้าผู้ต้องหาที่แจ้งข้อหาฟอกเงิน + เงินที่นำไปใช้ส่วนตัว ซื้อทรัพย์สิน ซื้อที่ดิน",
        `<div class="il"><div class="pc on"><b>รู้แน่ชัด</b><small>ค่าเริ่มต้น</small></div><div class="pc"><b>ทุกบุคคล / นิติบุคคล</b><small>ตามร่างฉบับย่อ</small></div></div>`],
      ["2 · ตั้งข้อหารายผู้ต้องหา", "แตะตัวอักษรเพื่อสลับ ข้อหาฟอกเงินขึ้นเองเมื่อรับเงินจากบัญชีรับบริจาคโดยตรงเกิน 1 ล้านบาท",
        `<div class="il col">${[["ผู้ต้องหาที่ 1", "FCM"], ["ผู้ต้องหาที่ 2", "M"], ["ผู้ต้องหาที่ 5", "FC"]].map(([n, c]) => `<div class="sr"><span>${n}</span>${["F", "C", "M"].map((k) => chip(k, c.includes(k))).join("")}</div>`).join("")}</div>`],
      ["3 · เลือกผู้รับเงิน 7 ประเภท", "รายสำคัญขึ้นก่อนเสมอ พร้อมหมายเหตุ ติ๊กทั้งประเภทหรือเลือกรายบัญชี",
        `<div class="il col"><div class="cr"><b>✓</b>ผู้ต้องหาหลัก / กรรมการ ${ds("ผู้ต้องหา", "#B3261E")}</div><div class="cr"><b>✓</b>ผู้ขายที่ดิน ${ds("มีคำให้การ", "#1B5E20")}</div><div class="cr off"><b></b>บัญชีต้องสงสัย ${ds("ชุดสืบระบุ", "#C2410C")}</div></div>`],
      ["4 · เลือกผู้ลงชื่อ แล้วกดสร้าง", "รายงานการสอบสวนเลือกจากพนักงานสอบสวน รายงานสืบสวนเลือกจากผู้ที่ไม่ใช่สายสอบสวน แก้ยศ ชื่อ ตำแหน่งได้เอง · ร่างทุกฉบับเก็บเข้าคลังเอกสารพร้อมประวัติ",
        `<div class="il col"><div class="sg">${IC("edit", 15)} พนักงานสอบสวน ▾</div><div class="sg">${IC("edit", 15)} ผู้รายงานสืบสวน ▾</div><div class="go">สร้าง + บันทึกเข้าคลัง</div></div>`]];
    const SL = GUN() ? [SL0[0],
      ["1 · เลือกที่มาของกรรม", "เริ่มที่ทุกเรื่องที่เปิดรับ หรือใช้กรรมที่เลือกไว้ในหน้าไล่เงินเรียงกรรม / ตัวกรองในหน้าวิเคราะห์เส้นเงินก็ได้ ตามที่ถนัด", SRC3(0)],
      ["2 · กดไปเลือกกรรม แล้วกลับมาเอง", "ปุ่ม ไปเลือกกรรม เปิดหน้าเลือกกรรมให้ทันที เลือกเสร็จกดแถบด้านล่าง ระบบพากลับมาที่ร่างรายงานพร้อมกรรมที่เลือก", PICK],
      ["3 · ตรวจจำนวนกรรมก่อนสร้าง", "เห็นทันทีว่ากรรมฉ้อโกง (ฉ.) และกรรมฟอกเงิน (ฟ.) มีกี่กรรม แยกตามเรื่อง เลขกรรมเดียวกับหน้าไล่เงินเรียงกรรม", `<div class="il"><div class="kp f"><small>ฉ. ฉ้อโกงประชาชน</small><b>n กรรม</b><small>แยกตามเรื่อง</small></div><div class="kp m"><small>ฟ. ฟอกเงิน</small><b>n กรรม</b><small>แยกตามผู้รับ</small></div></div>`],
      SL0[4]] : [SL0[0], SL0[1],
      ["2 · ใช้กรรมจากหน้าอื่นก็ได้", "กด ไปเลือกกรรม หรือ ไปหน้าวิเคราะห์ เลือกเสร็จกดแถบด้านล่าง ระบบพากลับมาที่ร่างรายงานพร้อมกรรมที่เลือก", PICK],
      ...SL0.slice(2, 4).map((x) => [x[0].replace(/^(\d)/, (m) => String(+m + 1)), x[1], x[2]]), [SL0[4][0].replace(/^4/, "5"), SL0[4][1], SL0[4][2]]];
    let i = 0; const N = SL.length;
    const draw = () => {
      const [t, d, il] = SL[i], b = $("#modalBox");
      b.innerHTML = `<div class="rpqv"><div class="top"><span class="tag">ฟังก์ชันใหม่ สำหรับพนักงานสอบสวน</span><button type="button" class="x" data-rqv="x" aria-label="ปิด">×</button></div>${il}<h2>${E(t)}</h2><p>${E(d)}</p>
        <div class="dots">${SL.map((_, k) => `<button type="button" class="${k === i ? "on" : ""}" data-rqv="d${k}" aria-label="หน้าที่ ${k + 1}"></button>`).join("")}</div>
        <div class="nav">${i ? '<button type="button" class="btn" data-rqv="p">‹ ก่อนหน้า</button>' : '<button type="button" class="btn" data-rqv="x">ไว้ภายหลัง</button>'}${i < N - 1 ? '<button type="button" class="btn pri" data-rqv="n">ถัดไป ›</button>' : '<button type="button" class="btn pri" data-rqv="go">เริ่มร่างรายงานเลย</button>'}</div></div>`;
    };
    openModal("", "rpqvm"); draw();
    const box = $("#modalBox"); let sx = null;
    box.onclick = (e) => { const b = e.target.closest("[data-rqv]"); if (!b) return; const v = b.dataset.rqv;
      if (v === "x") return closeModal(); if (v === "go") { closeModal(); return go("rptq"); }
      i = v === "n" ? Math.min(N - 1, i + 1) : v === "p" ? Math.max(0, i - 1) : +v.slice(1); draw(); };
    box.ontouchstart = (e) => { sx = e.touches[0].clientX; };
    box.ontouchend = (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) { i = dx < 0 ? Math.min(N - 1, i + 1) : Math.max(0, i - 1); draw(); } };
  };

  /* ---------- ปุ่มลัดหน้าแรก (ทีมพนักงานสอบสวน) ---------- */
  window.rqHome = () => (ok() && TABS.some((t) => t[0] === "rptq") ? `<button type="button" class="rpqhome" data-go="rptq"><span class="ic">${IC("edit", 22)}</span><span class="t"><b>ร่างรายงานสอบสวน</b><span>${GUN() ? "สำหรับทีมพนักงานสอบสวน · ใช้กรรมจากหน้าไล่เงินเรียงกรรมหรือหน้าวิเคราะห์ แล้วสร้างร่างรายงานเป็น Word" : "สำหรับทีมพนักงานสอบสวน · ตั้งข้อหา เกณฑ์นับกรรม แล้วสร้างร่างรายงานเป็น Word"}</span></span><span class="go">เปิด ›</span></button>` : "");

  const css = document.createElement("style");
  css.textContent = `.rpq h2{margin:4px 0 8px}.rpqtabs{margin-bottom:10px}.rpqg{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:14px;align-items:start}
.rpql{min-width:0;display:flex;flex-direction:column;gap:12px}.rpqr{position:sticky;top:64px}.rpqc,.rpqs{padding:12px 14px;min-width:0;overflow:hidden}.rpqgr .t b{min-width:0;overflow-wrap:anywhere}.rpqc h3{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 10px;font-size:16px}.rpqc h3 .hx{margin-left:auto;display:flex;gap:6px;align-items:center}
.rpqpres{display:flex;gap:8px;flex-wrap:wrap}.rpqpre{flex:1 1 200px;text-align:left;border:1.5px solid var(--line,#d6dbe3);background:var(--card,#fff);border-radius:12px;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:2px;color:inherit}
.rpqpre span{font-size:12.5px;opacity:.75}.rpqpre.on{border-color:#00264D;background:#FFD403;color:#00264D}.rpqpre.on span{opacity:.9}
.rpqtw{overflow-x:auto}.rpqt{width:100%;border-collapse:collapse}.rpqt th{background:#00264D;color:#fff;text-align:left;font-weight:600}.rpqt td,.rpqt th{white-space:normal;padding:6px 8px;border-bottom:1px solid var(--line,#e3e7ee);font-size:13.5px}.rpqt td.n{text-align:right;white-space:nowrap}.rpqt td.c{white-space:nowrap}.rpqt tr.m td:nth-child(2){font-weight:700}
.rpqch{min-width:30px;height:28px;margin:1px;padding:0 4px;box-sizing:border-box;border-radius:8px;border:1.5px solid #b9c2cf;background:transparent;font-weight:700;color:#8a94a3;cursor:pointer}.rpqch.on{background:#00264D;border-color:#00264D;color:#fff}.rpqch.man{box-shadow:0 0 0 2px #FFD403}.rpqch.fix{display:inline-flex;align-items:center;justify-content:center;cursor:default}
.rpqth{font-size:13px;font-weight:400;display:flex;align-items:center;gap:4px}.rpqth input{width:110px;text-align:right;padding:3px 6px}
.rpqsub{font-size:12.5px;font-weight:700;opacity:.7;margin:10px 0 6px}.rpqcats{display:flex;flex-wrap:wrap;gap:6px}.rpqcat{display:flex;align-items:center;gap:6px;border:1.5px solid var(--line,#d6dbe3);border-radius:10px;padding:6px 10px;cursor:pointer;font-size:13.5px}.rpqcat.on{border-color:#00264D;background:rgba(0,38,77,.06)}
.rqdw{container-type:inline-size}.rqdg{display:grid;grid-template-columns:150px 22px minmax(0,1fr) 22px 205px;align-items:start;margin:6px 0 4px}.rqdg .ar{color:var(--muted,#8a93a3);font-size:20px;text-align:center;padding-top:110px}.rqdh{font-size:12.5px;font-weight:600;color:var(--muted,#5c6677);margin:0 0 6px}
.rqds{border:1px solid #9cc0ea;background:#e9f2fc;color:#0c447c;border-radius:10px;padding:7px 9px;margin-bottom:7px;font-size:13px;font-weight:600}.rqds small{display:block;font-weight:400;font-size:11.5px;color:#185fa5}
.rqdb{border:1px solid var(--line,#e3e7ee);border-radius:10px;margin-bottom:6px;background:var(--card,#fff)}.rqdb.on{border-left:5px solid var(--c);border-radius:0 10px 10px 0}.rqdb.part{border-left:5px dashed var(--c);border-radius:0 10px 10px 0}.rqdb.off{opacity:.7}.rqdb .h{display:flex;align-items:flex-start;gap:8px;padding:7px 9px}
.rqdb .t{flex:1;min-width:0;text-align:left;background:none;border:0;cursor:pointer;font:inherit;color:inherit;padding:0;position:relative;padding-right:18px}.rqdb .t b{color:var(--c)}.rqdb .t span:not(.car){font-size:13px}.rqdb .t small{display:block;color:var(--muted,#6b7588);font-size:12px}.rqdb .car{position:absolute;right:0;top:2px;transition:transform .15s}.rqdb .car.op{transform:rotate(90deg)}
.rqdg2{font-size:12px;color:var(--muted,#8a93a3);margin:10px 0 6px}.rpqrc.dg{padding:2px 8px 8px 34px}
.rqde{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:1px solid var(--line,#e3e7ee);border-radius:10px;background:var(--card,#fff);padding:6px 9px;margin-bottom:6px;cursor:pointer;font:inherit;font-size:13px;color:inherit}.rqde small{margin-left:auto;color:var(--muted,#6b7588);white-space:nowrap}.rqde.off{color:var(--muted,#9aa3b2)}.rqde .rpqbx{pointer-events:none;width:18px;height:18px;min-width:18px;font-size:11px;line-height:16px;flex:none}
.rqdk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0 6px}.rqdk div{background:var(--soft,#f3f5f8);border-radius:10px;padding:8px 11px}.rqdk span{display:block;font-size:12px;color:var(--muted,#6b7588)}.rqdk b{font-size:18px}
@container (max-width:700px){.rqdg{grid-template-columns:minmax(0,1fr)}.rqdg .ar{padding:0;transform:rotate(90deg);height:22px;line-height:22px}.rqdg .c1{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:0 8px}.rqdg .c1 .rqdh,.rqdg .c1>.muted{grid-column:1/-1}.rqdk{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-width:560px){.rqdk{grid-template-columns:minmax(0,1fr)}}
.rpqsm{display:flex;align-items:center;gap:8px;font-size:13.5px;margin:8px 0}.rpqgrs{display:flex;flex-direction:column;gap:4px}.rpqgr{border:1px solid var(--line,#e3e7ee);border-radius:10px}.rpqgr.on{border-color:#7a8ba3}
.rpqgr .h{display:flex;align-items:center;gap:8px;padding:6px 8px}.rpqgr .t{flex:1;text-align:left;background:none;border:0;color:inherit;cursor:pointer;font-size:14px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:2px}.rpqgr .car{margin-left:auto;transition:transform .15s;font-size:18px;opacity:.6}.rpqgr .car.op{transform:rotate(90deg)}
.rpqbx{flex:none;width:24px;height:24px;border-radius:6px;border:1.5px solid #8a94a3;background:transparent;font-weight:800;color:#fff;cursor:pointer;line-height:1;padding:0}.rpqbx.on{background:#00264D;border-color:#00264D}.rpqbx.part{background:#7a8ba3;border-color:#7a8ba3}
.rpqrc{padding:4px 8px 8px 40px;display:flex;flex-direction:column;gap:2px}.rpqrr{display:flex;align-items:center;gap:8px;font-size:13px;padding:3px 0;border-top:1px dashed var(--line,#e8ebf0)}.rpqrr .l{flex:1;min-width:0}.rpqrr .v{white-space:nowrap;opacity:.8}.rpqrr.off .l{opacity:.55}.rpqrr .rpqbx{width:20px;height:20px}
.rpqtag{display:inline-block;font-size:11.5px;padding:1px 7px;border-radius:999px;background:#eef1f5;color:#33475b;font-weight:600;white-space:nowrap}.rpqtag.s{background:#fde4e1;color:#9b1c13}.rpqtag.w{background:#e3f2e8;color:#1b5e20}.rpqtag.m{background:#FFD403;color:#00264D}.rpqdot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;vertical-align:middle}.rpqnote{font-size:12.5px;background:#FFFBEA;border:1px solid #E6CF7A;color:#5D4A00;border-radius:8px;padding:6px 9px;margin:4px 0}.rpqtools{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:4px 0 6px}
.rpqfr{display:flex;flex-direction:column;gap:6px}.rpqfr label{display:flex;align-items:center;gap:8px;border:1.5px solid var(--line,#d6dbe3);border-radius:10px;padding:8px 10px;cursor:pointer;flex-wrap:wrap}.rpqfr label.on{border-color:#00264D;background:rgba(0,38,77,.06)}
.rpqs{padding:12px 14px}.rpqs h3{margin:0 0 8px;font-size:15px}.rpqk{display:flex;flex-direction:column;border-left:4px solid #8a94a3;padding:4px 10px;margin:6px 0;background:rgba(0,0,0,.02);border-radius:0 8px 8px 0}.rpqk span{font-size:12.5px;opacity:.75}.rpqk b{font-size:20px}.rpqk small{font-size:12.5px;opacity:.8}
.rpqk.f{border-color:#E0A800}.rpqk.m{border-color:#B3261E}.rpqk.u{border-color:#78909C}.rpqu{display:flex;justify-content:space-between;gap:8px;font-size:12px;opacity:.85}.rpqu span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rpqw{display:flex;flex-direction:column;gap:3px;font-size:12.5px;margin:6px 0}.rpqw select{width:100%;padding:6px;min-width:0}.rpqwr{display:flex;gap:6px;align-items:center}.rpqwr select{flex:1}.rpqsem{max-width:460px}.rpqse h3{margin:0 0 4px}.rpqse label{display:block;margin:10px 0 0;font-size:13px}.rpqse input{width:100%;box-sizing:border-box;padding:8px;margin-top:3px}.rpqseb{display:flex;flex-direction:column;gap:6px;margin-top:14px}.rpqseb .btn:not(.pri){background:#fff;color:#00264D;border:1.5px solid #00264D}.rpqdocs{display:flex;flex-direction:column;gap:4px;font-size:13.5px}.rpqnote{width:100%;margin:8px 0;padding:7px 9px;box-sizing:border-box}
.rpqbtns{display:flex;gap:8px;flex-wrap:wrap}.rpqbtns .btn{flex:1 1 auto;white-space:nowrap}.rpqout{margin-top:10px;display:flex;flex-direction:column;gap:6px;align-items:flex-start}.rpqout .chip{text-align:left;white-space:normal}
.rpqhome{display:flex;width:100%;border:0;font:inherit;text-align:left;cursor:pointer;align-items:center;gap:12px;margin:0 0 12px;padding:12px 16px;border-radius:14px;background:#00264D;color:#fff;text-decoration:none;box-shadow:0 2px 10px rgba(0,38,77,.18)}.rpqhome .ic{flex:none;width:42px;height:42px;border-radius:12px;background:#FFD403;color:#00264D;display:flex;align-items:center;justify-content:center}
.rpqhome .t{display:flex;flex-direction:column;min-width:0}.rpqhome .t b{font-size:16.5px}.rpqhome .t span{font-size:13px;opacity:.85}.rpqhome .go{margin-left:auto;background:#FFD403;color:#00264D;font-weight:700;border-radius:999px;padding:6px 14px;white-space:nowrap}
.rpq{container-type:inline-size}@container (max-width:900px){.rpqg{grid-template-columns:minmax(0,1fr)}.rpqr{position:static}.rpqrc{padding-left:10px}}@media (max-width:640px){.rpqhome .t span{display:none}}.rpqvm{max-width:520px}.rpqv{text-align:center}.rpqv .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.rpqv .tag{background:#FFD403;color:#00264D;font-weight:800;font-size:12.5px;border-radius:999px;padding:3px 11px}.rpqv .x{border:0;background:transparent;font-size:24px;line-height:1;cursor:pointer;color:inherit;opacity:.6}.rpqv h2{margin:14px 0 6px;color:#00264D;font-size:21px}.rpqv p{margin:0 auto;max-width:420px;font-size:14px;opacity:.85}.rpqv .il{background:linear-gradient(160deg,#00264D,#0A3D70);border-radius:16px;min-height:178px;display:flex;align-items:center;justify-content:center;gap:10px;padding:16px;box-sizing:border-box;color:#00264D;animation:rpqvIn .35s ease}.rpqv .il.col{flex-direction:column;align-items:stretch}.rpqv .il.hero{flex-wrap:wrap}.rpqv .il .bx span{white-space:nowrap}.rpqv .docs{flex:1 1 170px;max-width:220px}.rpqv .dw small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rpqv .il .bx{background:#fff;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;align-items:center;gap:4px;font-weight:700;font-size:13px}.rpqv .il .bx.y{background:#FFD403;animation:rpqvPulse 1.6s ease-in-out infinite}.rpqv .il .ar{color:#FFD403;font-size:26px;font-style:normal;font-weight:800}.rpqv .docs{display:flex;flex-direction:column;gap:5px}.rpqv .dw{background:#fff;border-left:6px solid #2B579A;border-radius:6px;padding:4px 8px;font-weight:800;color:#2B579A;font-size:15px;text-align:left;display:flex;gap:6px;align-items:center;animation:rpqvDoc .5s ease both}.rpqv .dw:nth-child(2){animation-delay:.15s}.rpqv .dw:nth-child(3){animation-delay:.3s}.rpqv .dw small{color:#00264D;font-weight:600;font-size:11.5px}.rpqv .pc{background:#fff;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;text-align:left;opacity:.75;min-width:120px}.rpqv .pc.on{background:#FFD403;opacity:1;box-shadow:0 0 0 3px #fff}.rpqv .pc small{font-size:11.5px;opacity:.8}.rpqv .sr{background:#fff;border-radius:10px;padding:7px 10px;display:flex;align-items:center;gap:6px;font-weight:700;font-size:13px}.rpqv .sr span{flex:1;text-align:left}.rpqv .ch{width:28px;height:26px;border-radius:7px;border:1.5px solid #b9c2cf;display:flex;align-items:center;justify-content:center;color:#8a94a3}.rpqv .ch.on{background:#00264D;border-color:#00264D;color:#FFD403}.rpqv .cr{background:#fff;border-radius:10px;padding:8px 10px;display:flex;align-items:center;gap:7px;font-weight:700;font-size:13px;text-align:left;flex-wrap:wrap}.rpqv .cr b{width:20px;height:20px;border-radius:5px;background:#00264D;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px}.rpqv .cr.off{opacity:.8}.rpqv .cr.off b{background:#fff;border:1.5px solid #8a94a3}.rpqv .dc{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff);border-radius:999px;padding:1px 8px}.rpqv .dc i{width:7px;height:7px;border-radius:50%;background:var(--c)}.rpqv .sg{background:#fff;border-radius:10px;padding:9px 12px;font-weight:700;font-size:13px;display:flex;gap:6px;align-items:center}.rpqv .go{background:#FFD403;border-radius:12px;padding:11px;font-weight:800;animation:rpqvPulse 1.6s ease-in-out infinite}.rpqv .dots{display:flex;justify-content:center;gap:7px;margin:14px 0 4px}.rpqv .dots button{width:9px;height:9px;border-radius:50%;border:0;padding:0;background:#c7d0db;cursor:pointer}.rpqv .dots button.on{background:#00264D;width:22px;border-radius:5px}.rpqv .nav{display:flex;gap:8px;margin-top:10px}.rpqv .nav .btn{flex:1}.rpqv .nav .btn:not(.pri){background:#fff;color:#00264D;border:1.5px solid #00264D}@keyframes rpqvIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@keyframes rpqvPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}@keyframes rpqvDoc{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.rpqv .il,.rpqv .bx.y,.rpqv .dw,.rpqv .go{animation:none}}.rpqinm{max-width:560px}.rpqin .h{background:#00264D;color:#fff;border-radius:14px;padding:16px 18px;margin:-4px -4px 12px}.rpqin .h .tag{display:inline-block;background:#FFD403;color:#00264D;font-weight:800;font-size:12.5px;border-radius:999px;padding:2px 10px}.rpqin .h h2{margin:8px 0 4px;color:#FFD403;font-size:22px}.rpqin .h p{margin:0;font-size:13.5px;opacity:.9}.rpqin ol{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px}.rpqin li{display:flex;gap:12px;align-items:flex-start}.rpqin li .n{flex:none;width:30px;height:30px;border-radius:50%;background:#FFD403;color:#00264D;display:flex;align-items:center;justify-content:center;font-size:15px}.rpqin li span{display:flex;flex-direction:column}.rpqin li small{font-size:13px;opacity:.8}.rpqin .ft{font-size:12px;opacity:.7;margin:12px 0 0}.rpqin .b{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}.rpqin .b .btn{flex:1 1 auto}.rpqin .b .btn:not(.pri){background:#fff;color:#00264D;border:1.5px solid #00264D}.rpqrcv{display:none}@container (max-width:600px){.rpqt .cr{display:none}.rpqt .rpqrcv{display:block}.rpqt td,.rpqt th{padding:5px 5px}.rpqch{min-width:26px}}`;
  css.textContent += `.rpqsrcs{display:flex;flex-direction:column;gap:8px}.rpqsrc{border:1.5px solid var(--line,#d6dbe3);border-radius:12px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:2px 8px 2px 2px}.rpqsrc.on{border-color:#00264D;background:rgba(255,212,3,.16)}
.rpqsrcb{flex:1 1 260px;display:flex;gap:10px;align-items:flex-start;text-align:left;background:none;border:0;color:inherit;cursor:pointer;padding:9px 8px;font:inherit;min-width:0}.rpqsrcb .rd{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid #8a94a3;margin-top:2px;box-sizing:border-box}.rpqsrc.on .rd{border:6px solid #00264D}
.rpqsrcb .tx{display:flex;flex-direction:column;min-width:0;gap:1px}.rpqsrcb .tx span{font-size:12.5px;opacity:.78;overflow-wrap:anywhere}.rpqsrc .bt{display:flex;gap:6px;flex-wrap:wrap;padding:4px 2px}.rpqsrc .btn.sm{padding:5px 11px;font-size:13px;white-space:nowrap}.rpqsrc .btn.sm:not(.pri){background:#fff;color:#00264D;border:1.5px solid #00264D}.rpqsrcn{margin:8px 0 0}
.rpqt th.rr{text-align:right}.rpqch3{margin:0;padding-left:20px;font-size:13.5px;display:flex;flex-direction:column;gap:3px}
.rqret{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:45;display:flex;align-items:center;gap:10px;background:#00264D;color:#fff;border-radius:16px;padding:10px 12px;box-shadow:0 6px 24px rgba(0,0,0,.3);max-width:min(680px,calc(100vw - 24px));width:max-content;box-sizing:border-box;animation:rpqvIn .3s ease}
.rqret .i{flex:none;width:34px;height:34px;border-radius:10px;background:#FFD403;color:#00264D;display:flex;align-items:center;justify-content:center}.rqret .t{display:flex;flex-direction:column;min-width:0}.rqret .t b{font-size:14px}.rqret .t small{font-size:12px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:320px}
.rqret .btn.pri{background:#FFD403;color:#00264D;border:0;white-space:nowrap;font-weight:800;padding:9px 14px;border-radius:10px}.rqret .x{background:none;border:0;color:#fff;font-size:24px;line-height:1;cursor:pointer;opacity:.75;padding:0 4px}
@media (max-width:760px){.rqret{width:calc(100vw - 16px);flex-wrap:wrap;gap:8px}.rqret .t{flex:1 1 60%}.rqret .t small{max-width:none;white-space:normal}.rqret .btn.pri{flex:1 1 auto}}
.rpqv .pg{background:#fff;border-radius:10px;padding:8px 10px}.rpqv .pgh{font-weight:700;font-size:12.5px;text-align:left;margin-bottom:6px}.rpqv .pgr{display:flex;gap:5px}.rpqv .pgr i{flex:1;height:24px;border-radius:6px;background:#e3e8ef}.rpqv .pgr i.on{background:#FFD403}
.rpqv .rb{background:#FFD403;border-radius:12px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px;font-weight:700;text-align:left;animation:rpqvPulse 1.6s ease-in-out infinite}.rpqv .rb b{background:#00264D;color:#fff;border-radius:999px;padding:3px 10px;white-space:nowrap}
.rpqv .kp{background:#fff;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;align-items:flex-start;min-width:120px;border-left:6px solid #E0A800}.rpqv .kp.m{border-left-color:#B3261E}.rpqv .kp b{font-size:20px}.rpqv .kp small{font-size:11.5px;opacity:.8}
@media (prefers-reduced-motion:reduce){.rpqv .rb,.rqret{animation:none}}`;
  css.textContent += `.rpqt th.rqc,.rpqt td.c{text-align:center}
.rpqcbt{border:1px solid var(--line,#e3e7ee);border-radius:12px;padding:10px 12px;margin:0 0 8px}.rpqcbt .rqbar{display:flex;align-items:stretch;height:18px;border-radius:6px;overflow:hidden;gap:2px;background:#eef1f5}.rpqcbt .rqbar i{display:block;height:100%;flex:none;min-width:3px;background:var(--c)}.rpqcbt .rqbar i.off{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--c) 35%,#fff) 0 4px,#fff 4px 7px)}.rpqcbt .rqsm{font-size:13px;margin-top:6px}
.rpqcbg{font-size:12.5px;font-weight:700;opacity:.7;margin:10px 0 4px}
.rpqcb{position:relative;display:grid;grid-template-columns:24px 40px minmax(0,1fr) auto;gap:10px;align-items:center;border:1.5px solid var(--line,#e3e7ee);border-radius:12px;padding:8px 12px;margin:0 0 6px;cursor:pointer;background:var(--card,#fff)}.rpqcb input{position:absolute;opacity:0;pointer-events:none}.rpqcb.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 6%,var(--card,#fff))}
.rpqcb .bx{width:22px;height:22px;border-radius:6px;border:1.5px solid #8a94a3;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;font-size:13px}.rpqcb.on .bx{background:var(--c);border-color:var(--c)}
.rpqcb .lb{width:40px;height:30px;border-radius:8px;background:color-mix(in srgb,var(--c) 14%,#fff);color:var(--c);font-weight:800;display:flex;align-items:center;justify-content:center;font-size:15px}.rpqcb.on .lb{background:var(--c);color:#fff}
.rpqcb .tx{display:flex;flex-direction:column;gap:2px;min-width:0}.rpqcb .tx b{font-size:14px;overflow-wrap:anywhere}.rpqcb .tx small{font-size:12px;opacity:.75;overflow-wrap:anywhere}.rpqcb .bar{height:7px;border-radius:4px;background:#eef1f5;margin-top:3px;overflow:hidden}.rpqcb .bar i{display:block;height:100%;border-radius:4px;background:color-mix(in srgb,var(--c) 40%,#fff)}.rpqcb.on .bar i{background:var(--c)}
.rpqcb .v{text-align:right;font-size:12.5px;white-space:nowrap;display:flex;flex-direction:column}.rpqcb .v b{font-size:15px}.rpqcb .v small{font-size:12px;opacity:.8}
.rpqcb:focus-within{outline:2px solid #FFD403;outline-offset:1px}
@container (max-width:600px){.rpqcb{grid-template-columns:22px 34px minmax(0,1fr);padding:8px}.rpqcb .lb{width:34px}.rpqcb .v{grid-column:3;text-align:left;flex-direction:row;gap:6px;align-items:baseline}}`;
  document.head.appendChild(css);
})();
