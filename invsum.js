/* ทะเบียนฝ่ายสอบสวน (DB.inv ← webapp/inv_sheet.py ; ผู้ใช้สั่ง 9 ธ.ค. 69)
   - invSumH(): สรุปคดี = ผู้ต้องหาทั้งหมด / ผู้กล่าวหา / พยานผู้เสียหาย / พยาน + ผลเทียบรายการโอนกับ statement
                + เงินจากบัญชี: ถอนเงินสด → ฝากเข้าบัญชีใด / ไม่พบรายการฝาก ; บัตรเครดิต ; ใช้ส่วนตัว ; เงินทอนจากกลุ่มช่าง + ข้อสังเกตชีต + เทียบบัญชี
   - invWitH(w): ส่วน "ทะเบียนฝ่ายสอบสวน" ในรายละเอียดบุคคล (รายการโอนตามชีต + ผลเทียบ statement / การชำระค่าที่ดิน)
   - invSusX(): ผู้ต้องหานิติบุคคลที่ไม่มีหน้าพฤติการณ์การเงินแยก (DB.formal.sus_x) ; invSusModal(no)
   ข้อมูลทั้งหมดมาจาก DB (เข้ารหัส) — ห้ามเขียนชื่อบุคคล / คดี / ลิงก์ชีตในไฟล์นี้ */
(function () {
  if (typeof ICP === "object" && !ICP.ext) ICP.ext = '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>';
  const VC = { ok: ["#1B7A4A", "check"], okx: ["#00838F", "warn"], in: ["#43A047", "check"], part: ["#E0A800", "warn"], cash: ["#757575", "coin"], nf: ["#C62828", "warn"], cov: ["#9E9E9E", "cal"], na: ["#BDBDBD", ""], nd: ["#BDBDBD", ""] };
  const VO = ["ok", "okx", "in", "part", "cash", "nf", "cov", "na"];
  const I = () => (typeof DB === "object" && DB && DB.inv) || null;
  const vl = (v) => ((I() || {}).vst || {})[v] || v;
  const vB = (t) => { const c = VC[t.v] || VC.na; return t.v ? `<span class="badge" style="background:${c[0]};color:#fff" title="${esc(t.vt || "")}">${c[1] ? IC(c[1], 12) : ""} ${esc(vl(t.v))}</span>` : ""; };
  const nm = (o) => `${esc(o.name)}${o.via ? ` <small class="muted">${esc(o.via)}</small>` : ""}${o.rep ? ` <small class="muted">โดย ${esc(o.rep)}</small>` : ""}${o.al ? ` <small class="badge y" title="ชื่อในชีต: ${esc(o.al)} — จับคู่กับชื่อเต็มในระบบ (ตรวจทาน)">ชื่อในชีต ${esc(o.al)}</small>` : ""}`;
  const amtS = (t) => (t.amt != null ? fmt(t.amt) : `<span class="muted">${esc(t.ax || t.pay || "-")}</span>`);
  const txTab = (tx, full) => `<div class="tblwrap"><table class="xt"><thead><tr><th>วันที่</th><th class="n">ยอด (บาท)</th><th>จากบัญชี</th><th>เข้าบัญชี</th>${full ? "<th>วัตถุประสงค์</th>" : ""}<th>เทียบ statement</th></tr></thead><tbody>${tx.map((t) => `<tr>
      <td>${t.d ? dTh(t.d) : esc(t.dx || "-")}</td><td class="n">${amtS(t)}</td>
      <td>${esc([t.sb, t.sa].filter((x) => x && x !== "-").join(" "))}<br><small class="muted">${esc(t.sn || "")}</small></td>
      <td>${esc([t.db, t.da].filter((x) => x && x !== "-").join(" "))}<br><small class="muted">${esc(t.dn || "")}</small></td>${full ? `<td>${esc(t.pur || "")}</td>` : ""}
      <td>${vB(t)}${t.vt && t.v !== "ok" ? `<br><small class="muted">${esc(t.vt)}</small>` : ""}</td></tr>`).join("")}
    <tr class="tot"><td><b>รวม ${fmt0(tx.length)} รายการ</b></td><td class="n"><b>${fmt(tx.reduce((a, t) => a + (t.amt || 0), 0))}</b></td><td colspan="${full ? 4 : 3}"></td></tr></tbody></table></div>`;
  const landTab = (P) => P.map((pr) => `<div class="card wstm"><div class="wsh"><b>${esc(pr.deed || "แปลงที่ดิน")}</b>${pr.price ? ` <span class="muted">· ราคา ${fmt(pr.price)} บาท</span>` : ""}</div>${pr.pays.length ? `<div class="tblwrap"><table class="xt"><thead><tr><th>วันที่</th><th>การชำระ</th><th class="n">ยอด (บาท)</th><th>จาก</th><th>ถึง</th><th>หมายเหตุ</th></tr></thead><tbody>${pr.pays.map((y) => `<tr>
      <td>${y.d ? dTh(y.d) : esc(y.dx || "-")}</td><td>${esc(y.lab ? y.lab + " · " : "")}${esc(y.kind)}</td><td class="n">${y.amt != null ? fmt(y.amt) : ""}${y.bad ? `<br><span class="badge y" title="รูปแบบตัวเลขในชีตไม่ครบ — ตรวจทานกับเอกสาร">${esc(y.pay)}</span>` : ""}</td>
      <td>${esc([y.sb, y.sa].filter(Boolean).join(" "))}<br><small class="muted">${esc(y.sn || "")}</small></td><td>${esc([y.db, y.da].filter(Boolean).join(" "))}<br><small class="muted">${esc(y.dn || "")}</small></td><td>${esc(y.note || "")}</td></tr>`).join("")}</tbody></table></div>` : `<div class="muted">ชีตยังไม่ระบุการชำระ</div>`}</div>`).join("");

  window.invWitH = function (w) {
    const L = (w && w.inv) || []; if (!L.length) return "";
    const X = I() || {};
    return `<h3 class="wh3">${IC("list", 16)} ทะเบียนฝ่ายสอบสวน <small>${L.length}</small> ${infoI(`ข้อมูลจากชีตที่ฝ่ายสอบสวนรวบรวม${X.sum && X.sum.as_of ? ` (ข้อมูล ณ ${X.sum.as_of})` : ""} ดึงล่าสุด ${X.fetched || "-"} · อ่านอย่างเดียว ; ผลเทียบ statement = จับคู่กับเงินเข้าบัญชีรับบริจาค (เลขบัญชีผู้โอน / ชื่อ / วันที่ + ยอด) ไม่ใช่การยืนยันตัวบุคคล`)}</h3>` +
      L.map((e) => `<div class="card wstm"><div class="wsh"><span class="badge">${IC("list", 13)} ${esc(e.sec)}</span>${e.no ? ` <b>ลำดับ ${esc(e.no)}</b>` : ""}${e.off ? ` <span class="muted">· พงส. ${esc(e.off)}</span>` : ""}${e.stx ? ` <span class="badge y">${esc(e.stx)}</span>` : ""}</div>
        ${e.via || e.rep || e.al ? `<div class="muted">${e.via ? `ในนาม / บัญชีของ ${esc(e.via)}` : ""}${e.rep ? ` · โดย ${esc(e.rep)}` : ""}${e.al ? ` · ชื่อในชีต "${esc(e.al)}" (จับคู่ชื่อเต็ม — ตรวจทาน)` : ""}</div>` : ""}
        ${e.pos || e.rel ? `<div class="wsum"><span class="l">ตำแหน่ง / ความเกี่ยวข้อง</span>${esc([e.pos, e.rel].filter(Boolean).join(" · "))}</div>` : ""}
        ${e.note || e.x ? `<div class="wsum"><span class="l">หมายเหตุในชีต</span>${esc([e.x, e.note].filter(Boolean).join(" · "))}</div>` : ""}
        ${(e.tx || []).length ? txTab(e.tx, 1) : ""}${(e.parcels || []).length ? landTab(e.parcels) : ""}</div>`).join("");
  };

  window.invSusX = () => ((DB.formal && DB.formal.sus_x) || []);
  // ผู้ต้องหาที่ไม่มีหน้าพฤติการณ์การเงินแยก = นิติบุคคล (org) + บุคคลที่ปรับสถานะตามชีต (14 ธ.ค. 69) ; ข้อหา = แท็บคุมหมายเรียก ไม่ระบุ = เว้นว่าง
  window.invSusKind = (o) => (o.org ? "ผู้ต้องหานิติบุคคล" : "ผู้ต้องหา");
  window.invSusGrp = (o) => { const g = (DB.groups || []).find((x) => x[0] === o.grp); return g && !o.org ? "กลุ่มในระบบ: " + String(g[1]).split(" (")[0] : ""; };
  window.invSusPos = (o) => [o.pos, o.x, o.rep ? "โดย " + o.rep : ""].filter(Boolean).join(" · ") || (o.org ? "นิติบุคคล" : invSusGrp(o) || "ชีตไม่ระบุตำแหน่ง");
  window.invSusSrc = (o) => o.src || "ทะเบียนฝ่ายสอบสวน";
  window.invSusCh = (o) => (o.charges ? chChips(o.charges) : `<span class="badge">ยังไม่ระบุข้อหาในชีต</span>`);
  window.invSusModal = function (no) {
    const s = invSusX().find((x) => String(x.no) === String(no)); if (!s) return;
    const A = s.accounts || [], have = new Set(DB.accounts.map((a) => dg(a.acc)));
    openModal(`<div class="prof">${(() => { const i = !s.org && typeof photoOf === "function" ? photoOf(s.name) : null; return i ? `<span class="pf">${thumbEl(i)}</span>` : `<span class="pf ph">${IC(s.org ? "build" : "user", 44)}</span>`; })()}<div><span class="eyebrow">ผู้ต้องหาที่ ${esc(s.no)}${s.org ? " (นิติบุคคล)" : ""}</span><h3>${esc(s.name)}</h3><div class="muted">${esc([invSusPos(s), invSusGrp(s)].filter((x, i, a) => x && a.indexOf(x) === i).join(" · "))}</div><div style="margin-top:6px">${invSusCh(s)}</div></div></div>
      <div class="wsum"><span class="l">ที่มา</span>${esc(s.src ? `${s.src} (ยังไม่อยู่ในทะเบียนผู้ต้องหาของฝ่ายสอบสวน${s.stc ? ` ; อยู่ในแท็บพยานที่ปรับสถานะ${s.wait ? " ลงว่า \"รอ\"" : ""}` : ""})` : (DB.formal && DB.formal.sus_src) || "ทะเบียนผู้ต้องหา ฝ่ายสอบสวน")}${s.ch_raw ? ` · หมายเรียก: ${esc(s.ch_raw)}` : ""}${s.off ? ` · พงส. ${esc(s.off)}` : ""}</div>
      <h3 style="margin-top:12px">${IC("bank", 18)} บัญชี <small>${A.length}</small></h3>
      ${A.length ? `<div class="card">${A.map((a) => li(`${esc(a.bank)} ${esc(a.acc)}`, esc(a.name) + (a.nosh ? ` <small class="muted">(ชื่อบัญชีตรงกัน — ไม่อยู่ในชีต)</small>` : ""), have.has(dg(a.acc)) ? `<span class="badge g">${IC("check", 12)} มี statement</span>` : `<span class="badge r">ยังไม่มี statement</span>`)).join("")}</div>` : `<p class="muted">ยังไม่พบบัญชีในชื่อนี้</p>`}
      <div class="modal-foot">${A.length ? `<button class="btn o" data-invana="${esc(s.no)}">${IC("flow", 15)} ดูเส้นเงินของบัญชีเหล่านี้</button>` : ""}<button class="btn" onclick="closeModal()">ปิด</button></div>`);
    const m = $("#modal"); if (m) m.onclick = (e) => { const b = e.target.closest("[data-invana]"); if (!b) return; closeModal(); invAna(s); };
  };
  window.invAna = function (s) {                                       // บัญชีของผู้ต้องหาที่ไม่มีหน้าแยก -> หน้าวิเคราะห์ (บัญชีที่มี statement = ฝั่งบัญชี / ที่เหลือ = คู่โอนรายบัญชี)
    resetF(); const A = s.accounts || [], ai = new Set(), cpa = new Set();
    A.forEach((a) => { const i = DB.accounts.findIndex((x) => dg(x.acc) === dg(a.acc)); if (i >= 0) ai.add(i); else DB.cps.forEach((c, ci) => { if (c[0] && dg(c[0]) === dg(a.acc)) cpa.add(cpK(ci)); }); });
    if (ai.size) F.accs = ai; if (cpa.size) F.cpa = cpa; F.flm = "d"; go("ana");
  };

  /* ---------------- สรุปคดีตามทะเบียนฝ่ายสอบสวน + เงิน */
  const pc = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : "-");
  const grpC = (g) => { const i = (DB.groups || []).findIndex((x) => x[0] === g); return i >= 0 ? DB.groups[i][2] : "#607D8B"; };
  const nTx = (L) => L.reduce((a, p) => a + (p.tx || []).length, 0), sTx = (L) => L.reduce((a, p) => a + (p.tx || []).reduce((b, t) => b + (t.amt || 0), 0), 0);
  const uniq = (L) => new Set(L.map((p) => p.name)).size;
  function vSum(L) { const c = {}; L.forEach((p) => (p.tx || []).forEach((t) => { const k = t.v || "na"; (c[k] = c[k] || [0, 0]); c[k][0]++; c[k][1] += t.amt || 0; })); return c; }
  const vBar = (c) => { const tot = VO.reduce((a, k) => a + ((c[k] || [0])[0]), 0) || 1;
    return `<div class="ivbar">${VO.filter((k) => c[k]).map((k) => `<i style="width:${((c[k][0] / tot) * 100).toFixed(1)}%;background:${VC[k][0]}" title="${esc(vl(k))}: ${c[k][0]} รายการ ${fmt(c[k][1])} บาท"></i>`).join("")}</div>
      <div class="ivleg">${VO.filter((k) => c[k]).map((k) => `<span><i style="background:${VC[k][0]}"></i>${esc(vl(k))} <b>${fmt0(c[k][0])}</b> <small>${M(c[k][1])}</small></span>`).join("")}</div>`; };

  window.invSumH = function (opt) {
    const X = I(); if (!X) return "";
    opt = opt || {};
    const sus = X.sus_all || [], acc = X.acc || [], vw = X.vw || [], oth = X.oth || [], cat = {};
    oth.forEach((o) => (cat[o.catl] = (cat[o.catl] || 0) + 1));
    const people = [
      ["scale", "ผู้ต้องหา", `${sus.length} ราย`, `บุคคล ${sus.filter((s) => !s.org).length} · นิติบุคคล ${sus.filter((s) => s.org).length}${sus.some((s) => s.src) ? ` · ทะเบียน ${sus.filter((s) => !s.src).length} + ชีตบัญชีผู้ต้องหา ${sus.filter((s) => s.src).length}` : ""}`, "#C62828", "sus"],
      ["users", "ผู้กล่าวหา (ผู้บริจาค)", `${acc.length} แถว · ${uniq(acc)} ราย`, `${fmt0(nTx(acc))} รายการโอน · ${M(sTx(acc))}`, "#8E24AA", "acc"],
      ["coin", "พยานผู้เสียหาย (ผู้บริจาค)", `${vw.length} ราย`, `${fmt0(nTx(vw))} รายการโอน · ${M(sTx(vw))}`, "#EF6C00", "vic"],
      ["swap", "พยานที่ปรับสถานะ", `${(X.stc || []).length} ราย`, (X.stc || []).filter((o) => /รอ/.test(o.pos + o.rel)).length ? `รอ ${(X.stc || []).filter((o) => /รอ/.test(o.pos + o.rel)).length} ราย` : "", "#6D4C41", "wit"],
      ["user", "พยานอื่น ๆ", `${oth.length} ราย`, Object.entries(cat).map(([k, v]) => `${k} ${v}`).join(" · "), "#1565C0", "wit"],
      ["bank", "พยานเจ้าหน้าที่รัฐ", `${(X.gov || []).length} ราย`, "", "#3949AB", "wit"],
      ["home", "พยานซื้อขายที่ดิน", `${(X.land || []).length} ราย`, `${(X.land || []).reduce((a, p) => a + p.parcels.length, 0)} แปลง`, "#00838F", "wit"]];
    const vc = vSum([...acc, ...vw]);
    const F = X.flow || {}, gl = (g) => (F.glab || {})[g] || g;
    const wd = (F.wd || []).filter((w) => w.amt > 0);
    const wdRows = wd.map((w) => { const pr = w.pair.reduce((a, x) => a + x[2], 0);
      return [`${gTag(grpC(w.g), w.lab)}`, `<b>${M(w.amt)}</b><br><small class="muted">${fmt0(w.n)} ครั้ง</small>`,
        pr ? `${M(pr)} <small class="muted">(${pc(pr, w.amt)})</small><br><small>${w.pair.slice(0, 4).map((x) => `${esc(gl(x[0]))} ${M(x[2])}`).join(" · ")}${w.pair.length > 4 ? " …" : ""}</small>` : "-",
        `${M(w.cash[0])} <small class="muted">(${pc(w.cash[0], w.amt)})</small>`]; });
    const cc = F.cc || {}, ccT1 = (cc.src || []).filter((s) => s[1]).reduce((a, s) => a + s[2], 0);
    const pu = F.pu, kick = F.kick || [];
    const kRows = kick.map((k) => { const tr = Object.values(k.tr).reduce((a, v) => a + v[0], 0), ca = Object.values(k.cash).reduce((a, v) => a + v[0], 0);
      return [gTag(grpC(k.g), k.lab), tr ? `${M(tr)}<br><small class="muted">${Object.entries(k.tr).map(([d, v]) => `→ ${esc(gl(d))} ${M(v[0])} (${fmt0(v[1])})`).join(" · ")}</small>` : "-",
        ca ? `${M(ca)}<br><small class="muted">${Object.entries(k.cash).map(([d, v]) => `→ ${esc(gl(d))} ${M(v[0])} (${fmt0(v[1])})`).join(" · ")}</small>` : "-", `<b>${M(tr + ca)}</b>`]; });
    const kT = kick.reduce((a, k) => a + Object.values(k.tr).reduce((b, v) => b + v[0], 0) + Object.values(k.cash).reduce((b, v) => b + v[0], 0), 0);
    const bank = X.bank || [], bNo = bank.filter((b) => b.sys === "no"), bx = X.bank_x || [];
    return `<section class="invs">${secH("list", "สรุปคดีตามทะเบียนฝ่ายสอบสวน", X.sum && X.sum.as_of ? `ข้อมูล ณ ${esc(X.sum.as_of)}` : "", infoI(`ดึงจากชีตที่ฝ่ายสอบสวนรวบรวม (อ่านอย่างเดียว) ล่าสุด ${X.fetched || "-"} · ระบบตรวจทุก 60 นาที เปลี่ยนแล้วสร้างข้อมูลเว็บใหม่ ; ตัดเบอร์โทร / เลขบัตรออกก่อนเก็บ`) + (X.url ? ` <button class="ibx" data-invurl="1" title="เปิดชีตฝ่ายสอบสวน">${IC("ext", 16)}</button>` : ""))}
      <div class="ivp">${people.map(([ic, t, v, s, c, r]) => `<button class="ivc" data-invr="${r}" style="--c:${c}">${IC(ic, 20)}<b>${esc(v)}</b><span>${esc(t)}</span>${s ? `<small>${esc(s)}</small>` : ""}</button>`).join("")}</div>
      <div class="card"><div class="ivh">${IC("search", 16)} รายการโอนของผู้กล่าวหา + พยานผู้เสียหาย เทียบกับ statement บัญชีรับบริจาค <small>${fmt0(nTx(acc) + nTx(vw))} รายการ · ${M(sTx(acc) + sTx(vw))}</small> ${infoI("จับคู่กับเงินเข้าบัญชีรับบริจาคทุกบัญชี ด้วยเลขบัญชีผู้โอน → ชื่อผู้โอน → วันที่ + ยอด (เลขที่ปิดบางหลัก / ชื่อสะกดต่าง) ; ตรงวันที่และยอด แต่คนละบัญชี = ชีตระบุบัญชีปลายทางต่างจาก statement ; ไม่ตรง = วันที่หรือยอดในชีตต่างจาก statement (ดูรายละเอียดในหน้าบุคคล)")}</div>${vBar(vc)}</div>
      ${secH("coin", "เงินจากบัญชี: ถอน → ฝาก · บัตรเครดิต · ใช้ส่วนตัว · เงินสด · เงินทอนจากกลุ่มช่าง", "ทุกช่วงเวลา")}
      <div class="card"><div class="ivh">${IC("coin", 16)} ถอนเงินสด และการนำฝากเข้าบัญชีอื่น ${infoI("ถอนเงินสด = รายการถอนใน statement ของบัญชีกลุ่มนั้น ; ฝากเข้าบัญชีอื่น = คู่ถอน-ฝากที่จับได้ (ยอดเท่ากัน / ต่างกัน ระดับ A–C / แตก-รวมยอด / ถอนก้อนใหญ่ / ถอนจากบัญชีรับบริจาคแล้วฝากภายใน 30 นาที) ; ที่เหลือ = เงินสดที่ไม่พบรายการฝาก (ยังไม่ทราบว่านำไปใช้อะไร)")}</div>
        ${tbl(["บัญชีกลุ่ม", "ถอนเงินสด", "ฝากเข้าบัญชีอื่น (คู่ที่จับได้)", "เงินสดที่ไม่พบรายการฝาก"], wdRows, [1, 2, 3])}</div>
      <div class="grid g2">
        <div class="card"><div class="ivh">${IC("card", 16)} บัตรเครดิต (statement บัตร)</div>
          ${tbl(["รายการ", "ยอด"], [["ใช้จ่ายด้วยบัตร (สุทธิ)", `<b>${M(cc.spend || 0)}</b> <small class="muted">${fmt0(cc.spend_n || 0)} รายการ</small>`], ["ชำระค่าบัตรทั้งหมด", `${M(cc.total || 0)} <small class="muted">${fmt0(cc.n || 0)} ครั้ง</small>`],
            ["— ชำระจากบัญชีรับบริจาค", `<b style="color:var(--red)">${M(ccT1)}</b> <small class="muted">(${pc(ccT1, cc.total)})</small>`], ...(cc.src || []).filter((s) => !s[1]).map((s) => [`— ${esc(s[0])}`, `${M(s[2])} <small class="muted">${fmt0(s[3])} ครั้ง</small>`]),
            ["เงินชำระเกินโอนคืนเข้าบัญชีเงินฝาก", M(cc.refund || 0)]], [1])}
          <button class="btn o sm" data-go="cc">${IC("card", 14)} หน้าบัตรเครดิต</button></div>
        <div class="card"><div class="ivh">${IC("user", 16)} การใช้เงินที่โอนเข้าผู้ได้ประโยชน์ ${infoI(pu ? `ฐาน = รายการโอนตรงจากบัญชีรับบริจาคเข้าผู้ได้ประโยชน์ ${fmt0(pu.n_base)} รายการ ${M(pu.total)} ไล่ต่อทุกทอดตามสัดส่วน (เงินบริจาค : เงินอื่นในบัญชี ณ เวลาโอน) — เป็นการไล่ตามลำดับเวลา ไม่ใช่การระบุตัวเงิน ; สร้างเมื่อ ${pu.made || "-"}` : "ยังไม่มีผลการไล่ (personal_use_trace.py)")}</div>
          ${pu ? tbl(["หมวด", "ยอด", "%"], [...pu.big.map((b) => [`<b>${esc(b[1])}</b>`, `<b>${M(b[2])}</b>`, pc(b[2], pu.total)]),
            ...pu.cat.filter((c) => c[1] === "P" || c[0] === "cash").map((c) => [`<small>— ${esc(c[2])}</small>`, `<small>${M(c[3])}</small>`, `<small>${pc(c[3], pu.total)}</small>`])], [1, 2]) : `<p class="muted">ยังไม่มีข้อมูล</p>`}</div></div>
      <div class="card"><div class="ivh">${IC("swap", 16)} เงินทอนจากกลุ่มช่าง / ผู้รับเหมา / ผู้ขายที่ดิน เข้าบัญชีผู้ต้องหา-ญาติ <small>${M(kT)}</small> ${infoI("โอนตรง = เงินโอนกลับเข้าบัญชีผู้ต้องหาที่ 1–2 / ญาติ ที่เห็นจาก statement ฝั่งผู้รับ (ชุดเดียวกับรายงาน STM ตามประเภทบัญชี) ; ถอนสด → ฝาก = ถอนเงินสดจากบัญชีกลุ่มนั้นแล้วฝากเข้าบัญชีผู้ต้องหา / ญาติ / บริษัท / บัญชีรับบริจาค (คู่ที่จับได้จากยอดและเวลา — ต้องขอใบถอน / ใบนำฝากยืนยัน)")}</div>
        ${kRows.length ? tbl(["กลุ่ม", "โอนตรง", "ถอนสด → ฝาก", "รวม"], kRows, [1, 2, 3]) : `<p class="muted">ไม่พบ</p>`}</div>
      ${(X.chk || []).length ? accd(`${IC("warn", 15)} ข้อสังเกตความครบถ้วนของชีต (ให้ฝ่ายสอบสวนตรวจทาน)`, `${X.chk.length} ข้อ`, `<ol>${X.chk.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>`) : ""}
      ${(X.chg || []).length ? accd(`${IC("clock", 15)} เปลี่ยนจากรอบก่อน${X.chg_at ? ` (${esc(X.chg_at)})` : ""}`, `${X.chg.length} รายการ`, `<ol>${X.chg.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>`) : ""}
      ${bank.length ? accd(`${IC("bank", 15)} บัญชีตามชีตฝ่ายสอบสวน เทียบระบบ`, `${bank.length} บัญชี · ยังไม่มี statement ${bNo.length} · มีในระบบแต่ไม่อยู่ในชีต ${bx.length}`,
        tbl(["ธนาคาร / บัญชี", "ชื่อบัญชี", "ความเกี่ยวข้อง (ชีต)", "ในระบบ"], bank.map((b) => [`${esc(b.bank)} ${esc(b.acc)}`, esc(b.name), esc([b.rel, b.note].filter(Boolean).join(" · ")), b.sys === "no" ? `<span class="badge r">${esc(b.st)}</span>` : `<span class="badge g">${esc(b.st)}</span>`])) +
        (bx.length ? `<h4 style="margin:10px 0 4px">บัญชีที่มี statement ในระบบ แต่ยังไม่อยู่ในชีตนี้ <small class="muted">${bx.length}</small></h4>` + tbl(["ธนาคาร / บัญชี", "ชื่อบัญชี", "กลุ่ม"], bx.map((b) => [`${esc(b.bank)} ${esc(b.acc)}`, esc(b.name), gTag(grpC(b.g), gl(b.g))])) : "")) : ""}
      ${(X.extra || []).length ? `<div class="muted wsrc">แท็บในชีตที่ระบบยังไม่อ่าน: ${X.extra.map((e) => esc(e[1])).join(" · ")}</div>` : ""}</section>`;
  };
  window.invSumBind = function (root) {                                // ปุ่มในสรุป : เปิดชีต / ไปหน้าคำให้การตามฐานะ
    (root || document).addEventListener("click", (e) => {
      const u = e.target.closest("[data-invurl]"); if (u && I() && I().url) { window.open(I().url, "_blank", "noopener"); return; }
      const r = e.target.closest("[data-invr]"); if (!r) return;
      if (typeof xtSet === "function") { try { xtSet("wtreg", "role", r.dataset.invr, true); } catch (er) {} }
      if (typeof WTV !== "undefined") WTV = "reg"; go("wit");
    });
  };
  invSumBind();
})();
