/* บัญชีต้องตรวจต่อ — แท็บย่อยของ วิเคราะห์เส้นเงิน (เฉพาะเว็บที่เปิด per ; ผู้ใช้สั่ง 21 ธ.ค. 69 : แถบชิป "มี statement แต่ยังไม่อยู่ในผัง" ใต้ผังใช้ยาก ไม่เด่น
   ให้ย้ายมาเมนูซ้าย และบอกว่าบัญชีใดปรากฏในรายงานสืบสวนของหน่วยอื่น)
   1 แถว = 1 คน :
   - คนที่มี statement (ยกเว้นเจ้าของบัญชีตั้งต้น) : อยู่ในแถว 1 ของผังแล้วหรือยัง + ปุ่ม ＋ เพิ่มในผัง (linkview.js lvRootAdd)
   - คนที่ปรากฏในรายงานของหน่วยอื่น (DB.xrep จาก 0_ค่าตั้งและบันทึกงาน/รายงานหน่วยอื่น.json) : ป้าย + ข้อเท็จจริงด้านการเงินตามรายงาน + ข้อที่อ้าง (ระดับ ข่าวกรอง)
   - เงินกับบัญชีตั้งต้น = รวมจากรายการเดินบัญชีของบัญชีตั้งต้น จับคู่ด้วยเลขบัญชี / ชื่อ / ชื่อภาษาอังกฤษตามรายงาน (การจับคู่ด้วยชื่อเป็นการช่วยค้น)
   ห้ามเขียนชื่อบุคคล / คดี / หน่วย ในไฟล์นี้ */
(() => {
  const ON = () => typeof perOn === "function" && perOn() && typeof DB !== "undefined" && DB && Array.isArray(DB.accounts) && typeof pcX === "function";
  const E = (s) => esc(String(s == null ? "" : s)), d_ = (s) => String(s || "").replace(/\D/g, "");
  const LD = { f: "out", open: new Set() };
  /* ลงทะเบียนหน้า (รอข้อมูลโหลดก่อน ; เว็บที่ไม่เปิด per ไม่มีหน้านี้) */
  (function wait(n) { if (typeof DB !== "undefined" && DB && typeof TABS !== "undefined") { if (ON() && !TABS.some((t) => t[0] === "lead")) TABS.push(["lead", "พิสูจน์ทราบเงินเข้า–ออก", "zoom"]); return; } if (n < 120) setTimeout(() => wait(n + 1), 500); })(0);
  window.navNeed = window.navNeed || {}; window.navNeed.lead = () => ON();

  let RC = null;
  function rows() {
    if (RC && RC.db === DB && RC.t === (window.lvMap ? [...lvMap()].map(([i, w]) => i + (w.open ? "+" : "")).join(",") : "") && RC.acc === [...F.accs].join(",") && RC.h === (typeof hidA === "function" ? [...hidA()].join(",") : "")) return RC.R;
    const LM = window.lvMap ? lvMap() : new Map(), X = pcX(), S = X.S, s0 = typeof startAi === "function" ? startAi() : -1, k0 = s0 >= 0 ? S.of[s0] : -1, XR = DB.xrep || null, R = [], byN = new Map(), byD = new Map();
    const hid = (ai) => (typeof hidSkip === "function" ? hidSkip(ai) : false), aT = (ai) => `${DB.accounts[ai].bank || ""} ${DB.accounts[ai].acc || ""}`.trim();
    S.L.forEach((p, k) => { if (k === k0) return; const r = { key: "s" + k, k, name: p.name, ais: p.ais.slice(), stm: true, hid: p.ais.every(hid), inR: p.ais.some((ai) => F.accs.has(ai)), w: LM.get("s" + k) || null, accs: p.ais.map(aT), col: (typeof pcColK === "function" && pcColK(typeof pcKeyA === "function" ? pcKeyA(p.ais[0]) : "")) || (typeof accCol === "function" ? accCol(p.ais[0]) : "") || "#8C9BB5", rep: null, ra: new Set(), vi: 0, ni: 0, vo: 0, no: 0 };
      R.push(r); byN.set(pcN(p.name), r); p.ais.forEach((ai) => byD.set(d_(DB.accounts[ai].acc), r)); });
    const al = new Map(((XR && XR.alias) || []).map(([e, t]) => [pcN(e), pcN(t)]));
    ((XR && XR.people) || []).forEach((x, i) => { const n = pcN(x.name); let r = byN.get(n);
      if (!r && s0 >= 0 && pcN(DB.accounts[s0].name) === n) r = { key: "s0", k: k0, name: DB.accounts[s0].name, ais: [s0], stm: true, self: 1, hid: false, inR: true, accs: [aT(s0)], col: "#0B2A4A", rep: null, ra: new Set(), vi: 0, ni: 0, vo: 0, no: 0 };
      if (!r) { r = { key: "x" + i, k: -1, name: x.name, ais: [], stm: false, hid: false, inR: false, accs: [], col: "#8E9AA6", rep: null, ra: new Set(), vi: 0, ni: 0, vo: 0, no: 0 }; byN.set(n, r); }
      if (!R.includes(r)) R.push(r);
      r.rep = x; (x.accs || []).forEach((a) => { const d = d_(a); r.ra.add(d); if (!byD.has(d)) byD.set(d, r); if (!r.stm && !r.accs.includes(a)) r.accs.push(a); }); });
    /* เงินระหว่างคนนั้นกับบัญชีตั้งต้น (จากรายการเดินบัญชีของบัญชีตั้งต้น) */
    if (s0 >= 0 && typeof txOfAcc === "function") txOfAcc(s0).forEach((i) => { const t = DB.tx[i], ci = t[4]; if (ci == null) return; const c = DB.cps[ci];
      let r = byD.get(d_(c[0])); if (!r) { let n = pcN((typeof perIdx === "function" ? perIdx().L[perOf(ci)].name : "") || c[1]); if (al.has(n)) n = al.get(n); r = byN.get(n); } if (!r || r.self) return;
      const v = Math.abs(+t[3] || 0); if (IN_K.includes(t[2])) { r.vi += v; r.ni++; } else { r.vo += v; r.no++; } });
    R.forEach((r) => { r.ex = !!(r.w && r.w.open); r.out = r.stm && !r.self && !r.hid && !r.ex; });
    R.sort((a, b) => !!b.rep - !!a.rep || b.out - a.out || (b.vi + b.vo) - (a.vi + a.vo) || a.name.localeCompare(b.name, "th"));
    RC = { db: DB, t: [...LM].map(([i, w]) => i + (w.open ? "+" : "")).join(","), acc: [...F.accs].join(","), h: typeof hidA === "function" ? [...hidA()].join(",") : "", R };
    return R;
  }
  window.leadCount = () => { if (!ON()) return null; try { const R = rows(); return { out: R.filter((r) => r.out).length, rep: R.filter((r) => r.rep).length }; } catch (e) { return null; } };

  window.pLead = function () {
    const m = $("#main"); if (!m) return;
    if (window.navSubSync) setTimeout(navSubSync, 0);
    if (!ON()) { m.innerHTML = '<div class="card"><p class="muted">หน้านี้ใช้ได้เฉพาะเว็บที่เปิดผังเส้นเงินแบบใหม่</p></div>'; m.onclick = null; return; }
    const R = rows(), XR = DB.xrep || null, tag = (XR && XR.tag) || "", nO = R.filter((r) => r.out).length, nX = R.filter((r) => r.rep).length;
    if (LD.f === "rep" && !nX) LD.f = "out"; if (LD.f === "out" && !nO) LD.f = nX ? "rep" : "all";
    const L = R.filter((r) => (LD.f === "out" ? r.out : LD.f === "rep" ? !!r.rep : true));
    const seg = [["out", "ยังไม่ได้ขยาย", nO], ...(nX ? [["rep", `อยู่ในรายงาน ${tag}`, nX]] : []), ["all", "ทั้งหมด", R.length]].map(([k, l, n]) => `<button type="button" class="${LD.f === k ? "on" : ""}" data-ldf="${k}">${E(l)} <b>${fmt0(n)}</b></button>`).join("");
    const money = (r) => { const a = []; if (r.ni) a.push(`<div class="ldm in"><small>โอนเข้าบัญชีตั้งต้น</small><b>${M(r.vi)}</b><span>${fmt0(r.ni)} ครั้ง</span></div>`); if (r.no) a.push(`<div class="ldm out"><small>รับจากบัญชีตั้งต้น</small><b>${M(r.vo)}</b><span>${fmt0(r.no)} ครั้ง</span></div>`); return a.join("") || '<div class="ldm none"><small>ไม่พบเงินกับบัญชีตั้งต้นโดยตรง</small></div>'; };
    const act = (r) => r.self ? '<span class="ldst ok">บัญชีตั้งต้น</span>'
      : !r.stm ? '<span class="ldst">ยังไม่มี statement</span>'
      : r.hid ? '<span class="ldst">ซ่อนอยู่ (ไม่ใช้ statement)</span>'
      : r.ex ? `<span class="ldst ok">✓ ขยายในผังแล้ว</span><span class="ldbt"><button type="button" class="chip sm" data-go="ana">ดูในผัง ›</button><button type="button" class="chip sm ldrm" data-ldcl="${r.k}" title="หุบกลับเป็นกล่องเดียว">หุบ</button></span>`
      : r.w ? `<button type="button" class="btn sm ldadd" data-ldadd="${r.k}" title="${r.w.lv === 0 ? "ขยายในตำแหน่งเดิม : ดูว่าคนนี้รับเงินมาจากใคร" : "ขยายในตำแหน่งเดิม : ดูว่าคนนี้โอนต่อให้ใคร"}">＋ ขยายในผัง</button><small class="ldwh">${r.w.lv === 0 ? "อยู่ในคอลัมน์ โอนเข้ามา" : r.w.lv > 0 ? `อยู่ในแถว ${r.w.lv}` : "อยู่ในคอลัมน์ รับเงินมาจาก"}</small>`
      : `<button type="button" class="btn sm o" data-ldadd="${r.k}" title="ไม่มีเงินกับบัญชีตั้งต้นโดยตรง : เปิดผังของคนนี้แยก (กด ‹ ย้อนกลับ เพื่อกลับ)">ดูผังแยก ›</button><small class="ldwh">ไม่มีเงินกับบัญชีตั้งต้นโดยตรง</small>`;
    const accH = (r) => { const op = LD.open.has(r.key), A = r.accs, sh = op ? A : A.slice(0, 2); return `${sh.map((a) => `<span class="lda${r.ra.has(d_(a)) ? " x" : ""}"${r.ra.has(d_(a)) ? ` title="เลขบัญชีนี้อยู่ในรายงาน"` : ""}>${E(a)}</span>`).join("")}${A.length > 2 ? `<button type="button" class="ldmore" data-ldo="${E(r.key)}">${op ? "ย่อ" : `+${A.length - 2} บัญชี`}</button>` : ""}`; };
    const repH = (r) => !r.rep ? "" : `<div class="ldrep"><span class="ldtag">${E(tag)}</span><ul>${(r.rep.fact || []).map((f) => `<li>${E(f)}</li>`).join("")}</ul><small>${E(r.rep.ref || "")}</small></div>`;
    const row = (r) => `<div class="ldr${r.rep ? " rep" : ""}${r.out ? " out" : ""}" style="--pc:${E(r.col)}"><div class="ldn"><b>${E(r.name)}</b><small>${r.stm ? `มี statement ${fmt0(r.ais.length)} บัญชี` : "ยังไม่มี statement"}</small><div class="ldas">${accH(r)}</div></div>
      <div class="ldx">${repH(r) || `<div class="ldrep none"><small>${r.stm ? "มี statement แต่ยังไม่ได้วางในผังนี้" : ""}</small></div>`}</div><div class="ldmm">${money(r)}</div><div class="ldac">${act(r)}</div></div>`;
    m.innerHTML = `<div class="card ldcard"><div class="ldhd"><div><h2>${IC("zoom", 20)} บัญชีต้องตรวจต่อ</h2>
      <p class="muted">คนที่มี statement ที่ยังไม่ได้ขยายในผัง${nX ? ` และคนที่ปรากฏใน${E(XR.src || "รายงานของหน่วยอื่น")}${XR.topic ? ` เรื่อง${E(XR.topic)}` : ""}` : ""} · กด <b>＋ ขยายในผัง</b> = ขยายจากตำแหน่งเดิมในผัง (ไม่ย้ายไปแถว 1)</p></div>
      ${nX ? `<span class="ldgr" title="ข้อมูลจากรายงานของเจ้าหน้าที่รัฐ = ข่าวกรอง ; ตรวจกับเอกสารต้นฉบับก่อนอ้างอิง">ข่าวกรอง</span>` : ""}</div>
      ${(() => { const IN = R.filter((r) => r.inR && !r.self && r.stm); return IN.length ? `<div class="ldin"><span>เพิ่มในผังอยู่ ${fmt0(IN.length)} คน :</span>${IN.map((r) => `<button type="button" class="chip sm ldrm" data-ldrm="${r.k}" title="เอาออกจากผัง (ยืนยันก่อน)">${E(r.name)} ✕</button>`).join("")}<button type="button" class="chip sm ldrmall" data-ldrmall title="กลับไปเริ่มที่บัญชีตั้งต้นบัญชีเดียว">เอาออกทั้งหมด</button></div>` : ""; })()}
      <div class="bqsg ldseg">${seg}</div>
      <div class="ldl">${L.length ? `<div class="ldr ldh"><div>บุคคล / บัญชี</div><div>${nX ? `ตามรายงาน ${E(tag)}` : "หมายเหตุ"}</div><div>เงินกับบัญชีตั้งต้น</div><div></div></div>` + L.map(row).join("") : '<p class="muted" style="padding:14px">ไม่มีรายการ</p>'}</div></div>`;
    m.onclick = (e) => { const t = e.target;
      const f = t.closest("[data-ldf]"); if (f) { LD.f = f.dataset.ldf; return pLead(); }
      const o = t.closest("[data-ldo]"); if (o) { const k = o.dataset.ldo; LD.open.has(k) ? LD.open.delete(k) : LD.open.add(k); return pLead(); }
      if (t.closest("[data-ldrmall]")) { openModal(`<div class="lvrmq"><h3>เอาออกทั้งหมด ?</h3><p>ผังจะกลับไปเริ่มที่บัญชีตั้งต้นบัญชีเดียว — ไม่ลบข้อมูล</p><div class="lvrmb"><button type="button" class="btn o" data-close>ยกเลิก</button><button type="button" class="btn lvrmok">เอาออกทั้งหมด</button></div></div>`, "lvrmm"); $("#modalBox").onclick = (e2) => { if (e2.target.closest("[data-close]")) return closeModal(); if (e2.target.closest(".lvrmok")) { closeModal(); if (typeof FHIST !== "undefined" && typeof fSnap === "function") FHIST.push(fSnap()); const s0 = startAi(); F.accs = new Set(s0 >= 0 ? [s0] : []); RC = null; toast("กลับไปเริ่มที่บัญชีตั้งต้นแล้ว"); pLead(); } }; return; }
      const rm = t.closest("[data-ldrm]"); if (rm) return window.lvRootRm && lvRootRm(+rm.dataset.ldrm, () => { RC = null; pLead(); });
      const cl = t.closest("[data-ldcl]"); if (cl) { RC = null; if (window.lvShrink) lvShrink(+cl.dataset.ldcl); return pLead(); }
      const a = t.closest("[data-ldadd]"); if (a) { RC = null; return window.lvGrow && lvGrow(+a.dataset.ldadd); }
      const g = t.closest("[data-go]"); if (g) return go(g.dataset.go); };
  };
})();
