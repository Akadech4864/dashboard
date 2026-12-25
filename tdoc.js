/* ร่างคำให้การ (แบบพิมพ์ ส ๕๖-๔ / ส ๕๖-๕) + เอกสารแนบท้าย + ตัดประเด็นข้อกฎหมาย (ผู้ใช้สั่ง 6 ธ.ค. 69)
   "2 หน้านี้ทำงานแบบร่วมมือกัน … กดเลือกได้ว่าตัดประเด็นข้อกฎหมายใดที่ไม่ต้องใส่ในคำให้การ … ส่งออกเป็นไฟล์ให้พนักงานสอบสวนใช้ได้เลย"
   "ร่างคำให้การให้แยกเป็นอีกไฟล์ … ใช้การจัดเอกสารการพิมพ์คำให้การจากโปรแกรมต้นทาง" / "ต้องมีโปรแกรมสร้างเอกสารแนบท้าย พร้อมลงลายมือชื่อ … วันที่ เวลา … คดีใด เลขคดี หน่วยงาน"
   - หน้า ประเด็นนำสืบ › แนวการสอบปากคำ (issues.js) และหน้าต่าง ชุดข้อมูลสอบปากคำ (wpack.js) ใช้สถานะชุดเดียวกัน TD (localStorage cib_tdoc เครื่องนี้):
     TD.cur = ผู้ให้ถ้อยคำล่าสุด ("s:<รหัสผู้ต้องหา>" / "r:<บทบาทพยาน>" / "g:<w|d>") ; TD.per[pk] = { ex: [รหัสข้อหา/องค์ประกอบที่ตัด], name, kind, roleAs, date, time, facts, ans } ; TD.meta = หัวเอกสาร + ผู้ลงชื่อ
   - แบบพิมพ์คำให้การ = docs/tform.enc (webapp/tform_sync.py รวมจากโปรแกรมต้นทางทุกเที่ยงคืน — แก้แบบพิมพ์ที่ต้นทางเท่านั้น)
   - เอกสารแนบท้าย: 1 ฉบับต่อ 1 ตาราง / ประเด็น — หัวกระดาษทุกแผ่น (ฉบับที่ · ผู้ให้ถ้อยคำ · คดีอาญาที่ · แผ่นที่ n/N แยกฉบับ) + ท้ายกระดาษลงชื่อกำกับทุกแผ่น + ช่องลงลายมือชื่อท้ายฉบับ
     ตารางครบทุกแถว (เอกสารในสำนวนห้ามคัดยอด) ; ดูตัวอย่าง / สั่งพิมพ์บนเว็บ + ไฟล์ Word
   - ห้ามเขียนชื่อบุคคล / หน่วยงาน / คดีในไฟล์นี้ (ค่าตั้งต้นมาจาก DB.doc / DB.formal ที่เข้ารหัส) */
const TD = (() => { const s = LS.get("cib_tdoc") || {}; return { meta: s.meta || {}, per: s.per || {}, cur: s.cur || "", hint: s.hint || null }; })();
const tdSave = () => LS.set("cib_tdoc", { meta: TD.meta, per: TD.per, cur: TD.cur, hint: TD.hint });
const TDM = ["", "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const tdDTh = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${+m[3]} ${TDM[+m[2]]} ${+m[1] + 543}` : ""; };
const tdNow = () => { const d = new Date(), p = (x) => String(x).padStart(2, "0"); return { iso: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, hm: `${p(d.getHours())}.${p(d.getMinutes())}` }; };
const tdK = () => (DB.issues && DB.issues.kb) || null;
const tdDots = (n) => ".".repeat(n || 30);
const tdFile = (s) => String(s || "").replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
const TD_DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/* ---------- ข้อมูลคดี / ผู้ลงชื่อ ---------- */
/* รายชื่อสำหรับเลือกผู้ลงลายมือชื่อ (ผู้ใช้สั่ง 10 ธ.ค. 69 "เลือกชื่อ พงส. ตามตารางรายชื่อ หรือเพิ่มเติมได้เอง") : กำลังพลของหน่วย DB.staff [[ยศ ชื่อ สกุล, ตำแหน่ง]] + ชื่อที่เคยพิมพ์ในเครื่องนี้ (cib_tdppl)
   เลือกชื่อแล้วเติมตำแหน่งให้ ; ไม่มีในรายชื่อ = พิมพ์เอง ระบบจำไว้ให้เลือกครั้งต่อไป ; ห้ามเขียนชื่อบุคคลในไฟล์นี้ */
const TD_INV = "พนักงานสอบสวน";
/* ข้อมูล พงส. ที่บันทึกทับ = แชร์ทั้งทีม (ผู้ใช้สั่ง 13 ธ.ค. 69) : แท็บ "ข้อมูล พงส. (แก้จากเว็บ)" ของชีตแผนสั่งการ เพิ่มแถวต่อท้ายอย่างเดียว (คำสั่ง rowAdd เดิมของสคริปต์ชีต) แถวล่างสุดของแต่ละคน = ล่าสุด
   เก็บเฉพาะ ยศ ชื่อ สกุล ตำแหน่ง ; เว็บที่ไม่มีแท็บนี้ = เก็บในเครื่องอย่างเดิม ; เขียนชีตไม่สำเร็จ = เก็บในเครื่องแล้วส่งให้ใหม่เมื่อเปิดหน้าต่างครั้งถัดไป */
const TDST = { ov: {}, at: 0, last: 1, key: "", p: null };
const tdStTab = () => (DB && DB.plan && DB.plan.sheet && DB.plan.sheet.id && (DB.plan.tabs || []).find((x) => /^ข้อมูล พงส/.test(x.name))) || null;
async function tdStaffPull(force) {
  const t = tdStTab(); if (!t || typeof pldCsv !== "function") return false; if (!force && TDST.at && Date.now() - TDST.at < 60000) return true; if (TDST.p && !force) return TDST.p;
  TDST.p = (async () => { try {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${DB.plan.sheet.id}/export?format=csv&gid=${t.gid}`, { credentials: "omit", cache: "no-store" }); if (!r.ok) throw new Error(r.status); const R = pldCsv(await r.text()), ov = {}; let last = 1;
    if (!/^รายชื่อเดิม/.test(String((R[0] || [])[0] || ""))) throw new Error("head"); R.forEach((x, i) => { if (!i || !x.some((v) => String(v || "").trim())) return; last = i + 1; const k = String(x[0] || "").replace(/\s+/g, ""), n = String(x[1] || "").trim(); if (k && k !== "—" && n) ov[k] = { name: n, pos: String(x[2] || "").trim(), by: String(x[3] || ""), at: String(x[5] || "") }; });
    Object.assign(TDST, { ov, at: Date.now(), last, key: String((R[last - 1] || [])[0] || "") }); return true; } catch (e) { return false; } finally { TDST.p = null; } })(); return TDST.p;
}
async function tdStaffPush(k) {                                          // ส่งข้อมูลที่บันทึกทับในเครื่องนี้ขึ้นแท็บกลาง ; คืน "" = สำเร็จ / ข้อความ = เหตุที่ยังไม่แชร์
  const o = (LS.get("cib_staffov") || {})[k], t = tdStTab(); if (!o) return ""; if (!t || typeof hubCall !== "function") return "เว็บนี้ยังไม่มีแท็บกลางของทีม"; if (!(await tdStaffPull(true))) return "อ่านชีตของทีมไม่ได้";
  const s = TDST.ov[k]; if (s && String(s.at) >= String(o.at)) return ""; const d = new Date(o.at), by = (typeof hubBy === "function" && hubBy()) || "เว็บแอพ (ไม่ได้เลือกชื่อ)";
  try { const r = await hubCall("rowAdd", { gid: +t.gid, after: TDST.last, key: TDST.key, values: [k, o.name, o.pos, by, `${dtD(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`, o.at] }); TDST.last = r.row || TDST.last + 1; TDST.key = k; TDST.ov[k] = { name: o.name, pos: o.pos, by, at: o.at }; return ""; } catch (e) { return String((e && e.message) || e); }
}
async function tdStaffSync() {                                           // อ่านของทีม + ส่งรายการที่เคยบันทึกไว้เฉพาะเครื่องนี้ ; คืนจำนวนที่ส่ง
  if (!(await tdStaffPull())) return 0; const L = LS.get("cib_staffov") || {}; let n = 0; for (const k in L) { const s = TDST.ov[k]; if (!s || String(s.at) < String(L[k].at || "")) { if (await tdStaffPush(k)) break; n++; } } return n;
}
const tdStaffOv = () => { const a = LS.get("cib_staffov") || {}, m = { ...TDST.ov }; for (const k in a) if (!m[k] || String(a[k].at || "") > String(m[k].at || "")) m[k] = a[k]; return m; };
function tdStaff() {
  const m = new Map(), k = (n) => String(n || "").replace(/\s+/g, ""), ps = (t) => String(t || "").replace(/\)(?=[\u0E01-\u0E2E])/g, ") ");
  const ov = tdStaffOv();                                                // ยศ / ชื่อ / ตำแหน่งที่ทีมบันทึกทับ (docexp.js ; ผู้ใช้สั่ง 13 ธ.ค. 69)
  for (const x of DB.staff || []) if (x && x[0]) { const y = k(x[0]), o = ov[y]; m.set(y, o ? { name: o.name, pos: ps(o.pos), phone: o.phone || x[2] || "", k: y, ov: 1 } : { name: x[0], pos: ps(x[1]), phone: x[2] || "", k: y }); }
  for (const x of LS.get("cib_tdppl") || []) if (x && x.name && !m.has(k(x.name)) && ![...m.values()].some((z) => k(z.name) === k(x.name))) m.set(k(x.name), { name: x.name, pos: x.pos || "", phone: x.phone || "", role: x.role || "", own: 1, k: k(x.name) });
  return [...m.values()];
}
const tdStaffOf = (name) => { const k = String(name || "").replace(/\s+/g, ""); return k ? tdStaff().find((x) => x.name.replace(/\s+/g, "") === k) || null : null; };
function tdLearn() {                                                     // จำชื่อที่พิมพ์เอง (ไม่อยู่ในรายชื่อกำลังพล) ไว้ในเครื่องนี้
  const M = tdMeta(), S = new Set((DB.staff || []).map((x) => String(x[0] || "").replace(/\s+/g, ""))), A = (LS.get("cib_tdppl") || []).filter((x) => x && x.name);
  const put = (name, pos, role, phone) => { const n = String(name || "").trim(), k = n.replace(/\s+/g, ""); if (k.length < 5 || S.has(k)) return; const o = { name: n, pos: pos || "", phone: phone || "", role: role || "" }, i = A.findIndex((x) => x.name.replace(/\s+/g, "") === k); if (i >= 0) A[i] = o; else A.push(o); };
  M.invs.forEach((v) => put(v.name, v.pos, TD_INV, v.phone)); M.others.forEach((v) => put(v.name, v.pos, v.role, v.phone)); put(M.maker.name, M.maker.pos, "", ""); put(M.recorder, "", "", "");
  LS.set("cib_tdppl", A.slice(-80));
}
let TD_AUTO = null;
function tdAuto() {                                                      // ค่าที่ระบบเดาให้ล่วงหน้า (แก้ได้ทุกช่อง) จากข้อมูลในระบบ — ไม่มีข้อมูล = เว้นว่าง ไม่แต่งเอง
  if (TD_AUTO && TD_AUTO.k === DB.made) return TD_AUTO.v;
  const S = tdStaff(), P = (DB.wit && DB.wit.P) || [], cnt = new Map(), ns = (t) => String(t || "").replace(/\s+/g, "");
  for (const p of P) for (const s of [].concat(p.s || [], p.ev || [])) { const o = ns(s && (s.officer || s.off)); if (!o) continue;
    for (const x of S) { const nm = ns(x.name.trim().split(/\s+/).slice(-2).join("")); if (nm.length >= 6 && o.includes(nm)) cnt.set(x.name, (cnt.get(x.name) || 0) + 1); } }   // ผู้ที่ปรากฏเป็นผู้สอบปากคำในหน้าคำให้การมากที่สุด
  const top = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0], by = LS.get("cib_pldby"), who = (r) => P.filter((p) => (p.roles || []).includes(r)).map((p) => p.n).filter(Boolean);
  const acc = who("acc"), sus = who("sus"), F = (DB.formal && DB.formal.suspects) || {}, FL = Object.values(F).sort((a, b) => a.no - b.no), sl = FL.length ? FL.map((x) => x.name) : sus;
  const v = { inv: top ? tdStaffOf(top[0]) : null, mk: by ? tdStaffOf(typeof by === "string" ? by : by.name) : null, accuser: acc.length ? `${acc[0]}${acc.length > 1 ? " กับพวก" : ""}` : "", suspect: sl.length ? `${sl[0]}${sl.length > 1 ? " กับพวก" : ""}` : "" };
  TD_AUTO = { k: DB.made, v }; return v;
}
/* ชื่อผู้กล่าวหาที่ระบบเคยเติมให้จากหัวแบบพิมพ์ (จำไว้ในเครื่อง) แต่คนนั้นไม่ใช่ผู้กล่าวหา / ผู้เสียหายในทะเบียน = ไม่ใช้ (เว็บ per ; 21 ธ.ค. 69) */
const tdAccOk = (v) => { if (!v || !SMP) return true; const n = String(v).replace(/\s*กับพวก\s*$/, ""), p = ((DB.wit && DB.wit.P) || []).find((x) => x.n === n); return !p || (p.roles || []).some((r) => r === "acc" || r === "vic"); };
function tdMeta() {
  const D = DB.doc || {}, M = TD.meta, A = tdAuto();
  const invs = M.invs && M.invs.length ? M.invs : [A.inv ? { name: A.inv.name, pos: A.inv.pos || TD_INV, phone: A.inv.phone || "" } : { name: "", pos: TD_INV, phone: "" }];
  return {
    caseNo: M.caseNo ?? D.case_no ?? "", unit: M.unit ?? D.unit ?? "", station: M.station ?? D.station ?? "", khet: M.khet ?? "", province: M.province ?? D.province ?? "", at: M.at ?? (D.at || D.station || ""),
    accuser: (tdAccOk(M.accuser) ? M.accuser : null) ?? (D.accuser || A.accuser), suspect: M.suspect ?? A.suspect,
    invs, recorder: M.recorder ?? (invs[0] && invs[0].name) ?? "", maker: M.maker || (A.mk ? { name: A.mk.name, pos: A.mk.pos || "" } : { name: "", pos: "" }), others: M.others || [], digits: M.digits || "thai" };
}
const tdCaseNo = (M) => {                                                // กรอกแค่เลข (123) = 123/ปี พ.ศ. ปัจจุบัน ; มี / อยู่แล้วใช้ตามที่กรอก
  const y = new Date().getFullYear() + 543, n = String(M.caseNo || "").trim().replace(/^คดีอาญาที่\s*/, "");
  return `คดีอาญาที่ ${n ? (n.includes("/") ? n : `${n}/${y}`) : `${tdDots(10)}/${y}`}`;
};

/* ---------- ผู้ให้ถ้อยคำ (persona) ---------- */
function tdPersonas() {
  const K = tdK(), out = [];
  (typeof issSus === "function" ? issSus() : []).forEach((s) => out.push({ pk: "s:" + s, label: issSL(s), grp: "ผู้ต้องหา" }));
  if (K) K.roles.filter((r) => !r[0].startsWith("s_")).forEach((r) => out.push({ pk: "r:" + r[0], label: r[1], grp: "พยาน / ผู้เสียหาย ตามบทบาท (แนวการสอบปากคำ)" }));
  const W = typeof wpKW === "function" && wpKW();
  if (W) Object.entries(W).filter(([k]) => k !== "s").forEach(([k, v]) => out.push({ pk: "g:" + k, label: `${v.label} (ทั่วไป)`, grp: "ทั่วไป" }));
  return out;
}
const tdLab = (pk) => (tdPersonas().find((x) => x.pk === pk) || { label: pk || "-" }).label;
function tdPer(pk) { if (!TD.per[pk]) TD.per[pk] = { ex: [] }; if (!TD.per[pk].ex) TD.per[pk].ex = []; return TD.per[pk]; }
function tdKindOf(pk) {
  if (pk.startsWith("s:")) return { kind: "suspect", as: "ผู้ต้องหา" };
  if (/ผู้เสียหาย|victim/.test(pk + " " + tdLab(pk)) || pk === "g:d") return { kind: "accuser", as: "ผู้เสียหาย" };
  return { kind: "witness", as: "พยาน" };
}
const TD_KAS = { suspect: "ผู้ต้องหา", witness: "พยาน", accuser: "ผู้กล่าวหา", informant: "ผู้ให้ถ้อยคำ" };
const tdNameFix = (s) => /^(บัญชีคู่โอน|บัญชีตามตัวกรอง|กลุ่มคู่โอน|บัญชี\s)|\d{6,}/.test(s) && typeof wpCleanName === "function" ? wpCleanName(s) : s;   // ชื่อเดิมที่เป็นป้ายตัวกรอง (มีเลขบัญชี) -> ชื่อบุคคล
function tdName(pk, W) { const P = tdPer(pk); if (P.name) return tdNameFix(P.name); if (typeof wpIsBank === "function" && wpIsBank(pk)) return ""; if (pk.startsWith("s:")) return (DB.formal.suspects[pk.slice(2)] || {}).name || ""; return W ? (W.person != null ? W.person : W.label) : ""; }
/* บัญชีของผู้ต้องหา -> ผู้ต้องหา (ใช้เดาผู้ให้ถ้อยคำในหน้าต่างชุดข้อมูลสอบปากคำ) */
function tdGuess(W) {
  if (TD.hint && Date.now() - TD.hint.t < 15 * 60000) return TD.hint.pk;
  const S = (DB.formal && DB.formal.suspects) || {}, D = new Set(W.subj.map((a) => dg(a.acc)).filter(Boolean));
  for (const [s, x] of Object.entries(S)) if ((x.accounts || []).some((a) => D.has(dg(a.acc)))) return "s:" + s;
  if (typeof wpRoleDef === "function" && wpRoleDef(W) === "s") return TD.cur || "g:w";
  const ti = DB.groups.findIndex((x) => x[0] === "t1"), sa = DB.start && DB.start.acc ? dg(DB.start.acc) : "", rc = (o) => o.g === ti || (sa && (o.avL || []).some((x) => dg(x.lab || "").includes(sa)));
  if (W.outL && W.outL.length && !(W.inL && W.inL.length) && W.outL.every(rc) && tdPersonas().some((x) => x.pk === "g:d")) return "g:d";   // โอนเข้าบัญชีรับบริจาค / บัญชีที่วิเคราะห์ อย่างเดียว = ผู้เสียหาย (ผู้บริจาค) — พนักงานสอบสวนเปลี่ยนได้
  return "g:w";
}

/* ---------- ตัดประเด็นข้อกฎหมาย ---------- */
const tdOff = (pk, c) => { if (!c || c === "P") return false; const ex = tdPer(pk).ex; return ex.includes(c) || ex.includes(String(c)[0]); };
const tdKeep = (pk, codes) => !codes || !codes.length || codes.includes("P") || codes.some((c) => !tdOff(pk, c));
function tdCodes(pk) {
  const K = tdK(); if (!K || !pk) return [];
  if (pk.startsWith("s:")) return issSChg(pk.slice(2));
  if (pk.startsWith("r:")) return issRoleChg(pk.slice(2));
  return K.chg.filter((c) => c.main !== 0).map((c) => c.k);
}
function tdToggle(pk, code) {
  const K = tdK(), P = tdPer(pk), ex = new Set(P.ex);
  if (code.length === 1) { const c = K.chg.find((x) => x.k === code); if (ex.has(code)) { ex.delete(code); c.el.forEach((e) => ex.delete(e[0])); } else ex.add(code); }
  else {
    const c = K.chg.find((x) => x.k === code[0]);
    if (ex.has(code[0])) { ex.delete(code[0]); c.el.forEach((e) => { if (e[0] !== code) ex.add(e[0]); }); }
    else if (ex.has(code)) ex.delete(code); else ex.add(code);
    if (c.el.every((e) => ex.has(e[0]))) { c.el.forEach((e) => ex.delete(e[0])); ex.add(c.k); }
  }
  P.ex = [...ex]; tdSave();
}
const tdChgOn = (pk, c) => !tdOff(pk, c.k) && c.el.some((e) => !tdOff(pk, e[0]));
function tdExHTML(pk) {
  const K = tdK(); if (!K || !pk || pk.startsWith("g:")) return "";
  const codes = tdCodes(pk), all = tdRows(pk, true), keep = all.filter((r) => !r.off).length;
  // ข้อหาที่คำถามอ้างถึงแต่ไม่อยู่ในข้อหาของผู้ให้ถ้อยคำรายนี้ (เช่น องค์ประกอบฉ้อโกงในคำถามของผู้ต้องหาฟอกเงิน) — ให้ตัดได้ด้วย
  const ref = new Set(); all.forEach((r) => (r.p || []).forEach((c) => { if (c && c !== "P") ref.add(String(c)[0]); }));
  const L = K.chg.filter((c) => codes.includes(c.k) || ref.has(c.k)).map((c) => ({ ...c, xr: !codes.includes(c.k) })).sort((a, b) => a.xr - b.xr);
  const nOff = L.reduce((t, c) => t + (tdOff(pk, c.k) ? c.el.length : c.el.filter((e) => tdOff(pk, e[0])).length), 0);
  return `<div class="tdex"><div class="tdexh"><b>${IC("scale", 16)} ประเด็นข้อกฎหมายที่ใส่ในคำให้การ</b><small class="muted">${nOff ? `ตัด ${nOff} องค์ประกอบ · ` : ""}คำถามคงเหลือ ${keep} / ${all.length} ข้อ</small>${nOff ? ibx("reset", "ใส่ทุกประเด็นกลับคืน", 'data-tdr="1"') : ""}${infoI("กดชื่อข้อหา = ตัด / ใส่ทั้งข้อหา ; กดรหัสองค์ประกอบ = ตัด / ใส่เฉพาะองค์ประกอบนั้น — คำถามที่พิสูจน์เฉพาะองค์ประกอบที่ตัดจะไม่อยู่ในร่างคำให้การ ตารางประเด็นคำถาม และ Word ทุกไฟล์ ; ประเด็นนำสืบที่ข้อหาถูกตัดทั้งหมดจะไม่อยู่ในเอกสารแนบท้าย (เลขเอกสารแนบท้ายเรียงใหม่) ; ใช้ร่วมกันทั้งหน้าแนวการสอบปากคำและหน้าต่างชุดข้อมูลสอบปากคำ (เก็บในเครื่องนี้) ; " + (typeof ISNOTE !== "undefined" ? ISNOTE : ""))}</div>
    ${L.map((c) => { const on = tdChgOn(pk, c), col = (typeof issElC === "function" ? issElC(c.k) : "#607D8B");
      return `<div class="tdc"><button class="chip gchip${on ? " on" : ""}" style="--c:${col}" data-tdc="${c.k}" title="${on ? "กดเพื่อตัดทั้งข้อหา" : "กดเพื่อใส่ข้อหานี้"}${c.xr ? " — ไม่อยู่ในข้อหาของผู้ให้ถ้อยคำรายนี้ แต่มีคำถามอ้างถึง" : ""}">${IC(on ? "check" : "x", 14)} ${esc(c.name)}${c.xr ? ' <small class="tdxr">อ้างในคำถาม</small>' : ""}</button>
        <span class="tdel">${c.el.map((e) => `<button class="tdeb${tdOff(pk, e[0]) ? " off" : ""}" style="--c:${col}" data-tde="${e[0]}" title="${esc(e[1])}"><b>${e[0]}</b> ${esc(String(e[1]).length > 34 ? String(e[1]).slice(0, 33) + "…" : e[1])}</button>`).join("")}</span></div>`; }).join("")}</div>`;
}
/* คลิกในกล่องตัดประเด็น -> true = จัดการแล้ว (ผู้เรียกวาดใหม่) */
function tdExClick(e, pk) {
  const b = e.target.closest("[data-tdc],[data-tde],[data-tdr]"); if (!b || !pk) return false;
  if (b.dataset.tdr) { tdPer(pk).ex = []; tdSave(); return true; }
  tdToggle(pk, b.dataset.tdc || b.dataset.tde); return true;
}
function tdChargeText(pk) {
  const K = tdK(); if (!K) return "";
  return K.chg.filter((c) => tdCodes(pk).includes(c.k) && tdChgOn(pk, c)).map((c, i) => `${i + 1}. ${c.name} (${c.law})`).join(" ");
}

/* ---------- คำถาม + เอกสารแนบท้าย ---------- */
function tdItems(pk) {
  const D = typeof issD === "function" && issD(); if (!D) return [];
  if (!pk.startsWith("s:")) return D.items;
  const s = pk.slice(2);
  return D.items.filter((r) => r.sus && r.sus[s] && (!(r.chg || []).length || r.chg.some((c) => !tdOff(pk, issChgEl(c)))));
}
function tdRows(pk, all) {                                               // แถวคำถามจากแนวการสอบปากคำ ; all = รวมแถวที่ตัด (off)
  if (!tdK() || !pk || pk.startsWith("g:")) return [];
  const R = issQRows(pk, { items: tdItems(pk) }).map((r) => ({ ...r, off: !tdKeep(pk, r.p) }));
  const X = tdXRows(pk, null).map((r) => ({ ...r, who: (R[0] || {}).who || r.who, off: false })), ci = R.findIndex((r) => r.g === "ปิดการสอบ");
  if (X.length) R.splice(ci < 0 ? R.length : ci, 0, ...X);
  return all ? R : R.filter((r) => !r.off);
}
/* ---------- คำถามจากคำให้การของผู้อื่น (ผู้ใช้สั่ง 6 ธ.ค. 69 "ตั้งประเด็นให้ พงส. อัตโนมัติ อิงจากเส้นเงิน หรือคำให้การพยานคนอื่นๆ") ----------
   ค้นสรุปคำให้การทุกปาก (DB.wit + สถานะจากชีตสด) ที่กล่าวถึงผู้ให้ถ้อยคำ : ชื่อ / ชื่อเล่นในข้อมูลสรุปทางการ / เลขบัญชีเต็ม / เลขท้ายบัญชี (x1234)
   -> 1 คำถามต่อ 1 ปาก (ภาพรวม ไม่สอบยันรายเส้น) ; ตัวคำถามไม่เปิดเผยชื่อผู้ให้การ (ชื่ออยู่ช่องข้อเท็จจริงสำหรับ พงส.) ; คำนวณใหม่ทุกครั้งที่วาดหน้า = อัปเดตตามคำให้การล่าสุดเอง */
function tdXWho(pk, W) {
  const name = tdName(pk, W); if (!name || typeof witCore !== "function") return null;
  const core = witCore(name), first = core.split(" ")[0] || "", al = (DB.formal && DB.formal.alias) || {}, accs = new Set();
  if (pk.startsWith("s:")) [].concat((DB.formal.suspects[pk.slice(2)] || {}).accounts || []).forEach((a) => a && a.acc && accs.add(dg(a.acc)));
  if (W && W.subj) W.subj.forEach((a) => a.acc && accs.add(dg(a.acc)));
  return { name, k: witK(name), core, first, nick: Object.keys(al).filter((k) => al[k] && first && first.startsWith(al[k]) && k !== al[k]), accs: [...accs].filter((a) => a.length >= 7) };
}
function tdXHit(txt, X) {
  const t = String(txt || ""); if (!t) return false;
  const z = t.replace(/[\s.\-]/g, ""), d = t.replace(/[\s\-]/g, "");
  if (X.core.length >= 6 && z.includes(X.core.replace(/[\s.\-]/g, ""))) return true;
  if (X.first.length >= 4 && t.includes(X.first)) return true;
  if (X.nick.some((n) => t.includes(n))) return true;
  if (X.accs.some((a) => d.includes(a))) return true;
  const m = t.match(/x\s?(\d{4})(?!\d)/gi);
  return !!(m && m.some((x) => X.accs.some((a) => a.endsWith(x.replace(/\D/g, "")))));
}
function tdXRows(pk, W) {
  const X = tdXWho(pk, W), L = typeof witData === "function" ? witData() : null; if (!X || !L) return [];
  const isS = pk.startsWith("s:"), out = [];
  L.forEach((w) => { if (w.k === X.k || !(w.s || []).length) return;
    w.s.forEach((s) => {
      const lines = (s.said || []).filter((x) => tdXHit(x, X)), sumHit = !lines.length && tdXHit(s.sum, X);
      const ai = s.tx && s.tx.cols ? s.tx.cols.findIndex((c) => /ยอด/.test(c)) : -1, tx = s.tx && s.tx.rows ? s.tx.rows.filter((r) => tdXHit(r.join(" "), X)) : [];
      if (!lines.length && !sumHit && !tx.length) return;
      const amt = ai < 0 ? 0 : tx.reduce((a, r) => a + (+r[ai] || 0), 0), when = s.date ? tdDTh(s.date) : "";
      const role = s.role || (w.roles[0] && typeof WROLE !== "undefined" && WROLE[w.roles[0]] ? WROLE[w.roles[0]][0] : "ผู้ให้ถ้อยคำ");
      const said = lines.length ? lines : sumHit ? [s.sum] : [], gist = String(said[0] || "").trim(), txS = tx.length ? `รายการเงินตามคำให้การที่เกี่ยวข้องกับท่าน ${fmt0(tx.length)} รายการ${amt ? ` ยอดรวม ${fmt(amt)} บาท` : ""}` : "";
      const topic = said.length > 1 ? said.map((x, j) => `(${j + 1}) ${String(x).trim()}`).join(" ") + (txS ? ` (${said.length + 1}) ${txS}` : "") : gist ? gist + (txS ? ` และ${txS}` : "") : txS;
      const f = [`• ${role} ${w.n} ให้การ${when ? `เมื่อวันที่ ${when}` : ""}${s.kind === "news" ? " (ตามข่าว — ต้องตรวจทานกับบันทึกคำให้การ)" : s.kind === "doc" ? " (ตามบันทึกคำให้การ)" : ""}`]
        .concat(said.map((x) => `  – ${x}`), txS && gist ? [`  – ${txS}`] : []).join("\n");
      out.push({ who: "", g: "ข้อเท็จจริงจากคำให้การผู้อื่น", f, p: [], x: 1, ref: `คำให้การของ ${w.n}${when ? ` (${when})` : ""}`, a: `ข้าฯ ขอให้การว่า ${TD_B}`,
        q: isS ? `มีพยานบุคคลให้การต่อพนักงานสอบสวนในทำนองว่า ${topic} ท่านจะให้การเกี่ยวกับข้อเท็จจริง${said.length > 1 ? "แต่ละข้อ" : ""}ดังกล่าวอย่างไร`
          : `มีผู้ให้ถ้อยคำอื่นให้การต่อพนักงานสอบสวนในทำนองว่า ${topic} ท่านทราบ หรือเกี่ยวข้องกับเรื่องดังกล่าวหรือไม่ อย่างไร` });
    });
  });
  return out;
}
function tdAnnexW(W, bank) {                                                  // ตารางจากชุดข้อมูลเส้นเงิน (หน้าวิเคราะห์) — ครบทุกแถว
  if (bank && typeof wpBankAcc === "function") return tdAnnexB(W);
  const A = [], rng = isFinite(W.S.t1) ? `${wpD(min2iso(W.S.t1))} ถึง ${wpD(min2iso(W.S.t2))}` : "", src = `ข้อมูลจากรายการเดินบัญชี (statement) ตามขอบเขต: ${W.desc}${rng ? ` · ช่วงวันที่ ${rng}` : ""}`;
  const sum = (L, f) => L.reduce((t, x) => t + f(x), 0);
  if (W.subj.length) A.push({ k: "subj", title: "บัญชีของผู้ให้ถ้อยคำที่พบในรายการเดินบัญชี", desc: src, tables: [{ cols: ["ลำดับ", "ธนาคาร", "เลขบัญชี", "ชื่อบัญชี", "statement", "รับเข้า (บาท)", "ครั้ง", "โอนออก (บาท)", "ครั้ง"], nc: [0, 5, 6, 7, 8],
    rows: W.subj.map((a, k) => [String(k + 1), a.bank || "-", a.acc || "(ไม่ระบุ)", a.name, a.st ? "มี" : "ยังไม่มี", wpB(a.inV), fmt0(a.inN), wpB(a.outV), fmt0(a.outN)]),
    total: ["", `รวม ${fmt0(W.subj.length)} บัญชี`, "", "", "", wpB(sum(W.subj, (a) => a.inV)), fmt0(sum(W.subj, (a) => a.inN)), wpB(sum(W.subj, (a) => a.outV)), fmt0(sum(W.subj, (a) => a.outN))] }] });
  const per = (L, k, title, who) => { if (!L.length) return; const rows = [];
    L.forEach((o, i) => { const multi = o.avL.length > 1;
      rows.push({ c: [String(i + 1), o.name || "(ไม่ระบุชื่อ)", multi ? `รวม ${o.avL.length} บัญชี` : o.avL[0].lab, wpGl(o.g), wpB(o.v), fmt0(o.n), wpRng(o.t1, o.t2)], b: multi ? 1 : 0, fill: multi ? "E8EEF4" : "" });
      if (multi) o.avL.forEach((x, j) => rows.push({ c: [`${i + 1}.${j + 1}`, x.name, x.lab, wpGl(x.g), wpB(x.v), fmt0(x.n), wpRng(x.t1, x.t2)] })); });
    A.push({ k, title, desc: src, tables: [{ cols: ["ลำดับ", who, "บัญชี", "กลุ่ม", "ยอดเงิน (บาท)", "ครั้ง", "ช่วงวันที่"], nc: [4, 5], rows,
      total: ["", `รวม ${fmt0(L.length)} ราย`, `${fmt0(sum(L, (o) => o.avL.length))} บัญชี`, "", wpB(sum(L, (o) => o.v)), fmt0(sum(L, (o) => o.n)), ""] }] }); };
  per(W.inL, "in", "ผู้โอนเงินเข้าบัญชีของผู้ให้ถ้อยคำ — ยอดรวมรายคนและแยกรายบัญชี", "ผู้โอน");
  per(W.outL, "out", "ผู้รับเงินจากบัญชีของผู้ให้ถ้อยคำ — ยอดรวมรายคนและแยกรายบัญชี", "ผู้รับ");
  const amt = (i) => (typeof TXV !== "undefined" && TXV ? TXV.get(i) || 0 : DB.tx[i][3]), AL = W.IDX.slice().sort((a, b) => DB.tx[a][1] - DB.tx[b][1]);
  if (AL.length) A.push({ k: "tx", title: `รายการรับ-โอนเงินทั้งหมด ${fmt0(AL.length)} รายการ (เรียงตามเวลา)`, desc: src, tables: [{ cols: ["ลำดับ", "วันเวลา", "ผู้โอน", "บัญชีผู้โอน", "ผู้รับ", "บัญชีผู้รับ", "ช่องทาง / ประเภทรายการ", "ยอดเงิน (บาท)"], nc: [0, 7],
    rows: AL.map((i, k) => { const [fr, to] = wpSides(i), r = DB.tx[i];
      return [String(k + 1), r[2] === 4 ? wpD(min2iso(r[1])).replace(/^\d+ /, "") + " (ทั้งเดือน)" : wpDT(r[1]), fr.name || "-", `${fr.bank || ""} ${fr.acc || ""}`.trim() || "-", to.name || "-", `${to.bank || ""} ${to.acc || ""}`.trim() || "-", txCh(i) || DB.kinds[r[2]].split(" (")[0], wpB(amt(i)) + ((r[5] || 1) > 1 ? ` (${fmt0(r[5])} ครั้ง)` : "")]; }),
    total: ["", `รวม ${fmt0(AL.length)} รายการ`, "", "", "", "", "", wpB(sum(AL, amt))] }] });
  return A;
}
/* เอกสารแนบท้ายสำหรับเจ้าหน้าที่ธนาคาร (ผู้ใช้สั่ง 8 ธ.ค. 69) = สรุปยอดรายบัญชี + ยอดรายเดือนของแต่ละบัญชี ครบทุกเดือน — ใช้ยืนยันยอดตามเอกสารที่ธนาคารจัดส่ง ไม่มีตารางเส้นเงินรายคู่ */
function tdAnnexB(W) {
  const L = wpBankAcc(W), A = [], src = "สรุปจากรายการเดินบัญชี (statement) ที่ธนาคารจัดส่ง เฉพาะรายการในเอกสารของบัญชีนั้น · เงินรับบริจาคนับเป็นยอดรวมรายเดือนพร้อมจำนวนรายการ";
  if (!L.length) return A;
  const sum = (X, f) => X.reduce((t, x) => t + f(x), 0), per = (o) => (o.d1 === o.d2 ? wpD(o.d1) : `${wpD(o.d1)} ถึง ${wpD(o.d2)}`);
  A.push({ k: "bank", title: "สรุปยอดเงินเข้า-ออกรายบัญชี ตามรายการเดินบัญชีที่ธนาคารจัดส่ง", desc: src, tables: [{ cols: ["ลำดับ", "ธนาคาร", "เลขบัญชี", "ชื่อบัญชี", "ช่วงวันที่", "เงินเข้า (บาท)", "รายการ", "เงินออก (บาท)", "รายการ", "ยอดคงเหลือ ณ วันสุดท้าย (บาท)"], nc: [0, 5, 6, 7, 8, 9],
    rows: L.map((o, k) => [String(k + 1), o.a.bank, o.a.acc, o.a.name, per(o), wpB(o.inV), fmt0(o.inN), wpB(o.outV), fmt0(o.outN), o.bal != null ? wpB(o.bal) : "-"]),
    total: ["", `รวม ${fmt0(L.length)} บัญชี`, "", "", "", wpB(sum(L, (o) => o.inV)), fmt0(sum(L, (o) => o.inN)), wpB(sum(L, (o) => o.outV)), fmt0(sum(L, (o) => o.outN)), ""] }] });
  L.forEach((o) => A.push({ k: "bankm", title: `ยอดเงินเข้า-ออกรายเดือน บัญชี ${o.lab} ${o.a.name}`, desc: src + ` · ช่วงวันที่ ${per(o)}`, tables: [{ cols: ["ลำดับ", "เดือน", "เงินเข้า (บาท)", "รายการ", "เงินออก (บาท)", "รายการ"], nc: [0, 2, 3, 4, 5],
    rows: o.ms.map(([ym, m], k) => [String(k + 1), wpMth(ym), wpB(m.inV), fmt0(m.inN), wpB(m.outV), fmt0(m.outN)]),
    total: ["", `รวม ${fmt0(o.ms.length)} เดือน`, wpB(o.inV), fmt0(o.inN), wpB(o.outV), fmt0(o.outN)] }] }));
  return A;
}
function tdAnnex(pk, W) {
  const A = [];
  if (pk.startsWith("s:")) { const s = pk.slice(2);
    issMine(s, tdItems(pk)).forEach((r) => A.push({ k: "iss", title: r.title, desc: `หมวด ${issCatL(r.cat)} · บทบาทตามข้อมูล: ${r.sus[s]}${r.amt ? ` · ยอดเงินที่เกี่ยวข้อง ${issFmt(r.amt, "บาท")} บาท` : ""}`, sum: r.sum || "",
      tables: [r.facts, r.facts2].filter((f) => f && f.rows && f.rows.length).map((f, j) => ({ title: j ? f.title || "ตารางประกอบ" : "ข้อเท็จจริงจากรายการเดินบัญชี / เอกสาร", cols: f.cols,
        nc: f.cols.map((h, k) => (f.rows.some((x) => typeof x[k] === "number") ? k : -1)).filter((k) => k >= 0), rows: f.rows.map((x) => x.map((v, k) => (typeof v === "number" ? issFmt(v, f.cols[k]) : String(v ?? "")))) })) })); }
  if (W) A.push(...tdAnnexW(W, typeof wpIsBank === "function" && wpIsBank(pk)));
  return A;
}
const tdRng = (a, b) => (a === b ? `ที่ ${a}` : `ที่ ${a}–${b}`);

/* ---------- แนวคำตอบอัตโนมัติ (ผู้ใช้สั่ง 6 ธ.ค. 69 "ไกด์ไลน์การตอบคำถามอัตโนมัติ ช่วยให้พนักงานสอบสวนพิมพ์ให้น้อยที่สุด") ----------
   แม่แบบคำตอบอยู่ webapp/qkb.py ANS (แหล่งเดียว → DB.issues.kb.ans) ; คำถามจากชุดข้อมูลเส้นเงินเติมยอด / บัญชี / จำนวนครั้งจริง (wpQuestions)
   ……… = ส่วนที่ต้องฟังจากผู้ให้ถ้อยคำ ; "ก / ข" = ลบคำที่ไม่ใช่ ; TD.per[pk].st = แนวการให้การของผู้ต้องหา ; .qaN[ชื่อผู้ให้ถ้อยคำ][คีย์คำถาม] = {m: ปุ่มที่กด | "e" แก้เอง, t} ; .am = g แนวคำตอบ / dots / blank */
const TD_B = "………………";
const TD_ST = [["d", "ปฏิเสธ · ชี้แจงรายข้อ"], ["c", "ปฏิเสธ · ขอให้การชั้นศาล"], ["y", "รับสารภาพ · ชี้แจงรายข้อ"]];
const TD_PLEA = { d: "ปฏิเสธตลอดข้อกล่าวหา", c: "ปฏิเสธตลอดข้อกล่าวหา และขอให้การในชั้นศาล", y: "รับสารภาพตลอดข้อกล่าวหา" };
const TD_QS = { s: [["g", "แนวคำตอบ"], ["y", "รับว่าถูกต้อง"], ["n", "ปฏิเสธ"], ["u", "ไม่ทราบ / จำไม่ได้"], ["c", "ให้การชั้นศาล"], ["b", "ว่าง"]],
  w: [["g", "แนวคำตอบ"], ["y", "ใช่ / ถูกต้อง"], ["n", "ไม่ใช่"], ["u", "ไม่ทราบ / จำไม่ได้"], ["b", "ว่าง"]] };
const TD_QT = { s: { y: `ข้าฯ รับว่าข้อเท็จจริงดังกล่าวถูกต้อง โดยขอชี้แจงว่า ${TD_B}`, n: `ข้าฯ ขอปฏิเสธ ข้อเท็จจริงดังกล่าวไม่ถูกต้อง เพราะ ${TD_B}`, u: "ข้าฯ ไม่ทราบ / จำรายละเอียดไม่ได้", c: "ข้าฯ ขอให้การในชั้นศาล", b: "" },
  w: { y: `ใช่ ถูกต้องตามนั้น โดยมีรายละเอียดว่า ${TD_B}`, n: `ไม่ใช่ ข้อเท็จจริงคือ ${TD_B}`, u: "ข้าฯ ไม่ทราบ / จำรายละเอียดไม่ได้", b: "" } };
const tdQK = (q) => String(q || "").replace(/\s+/g, "").slice(0, 90);
const tdNs = (s) => String(s || "").replace(/\s+/g, "");
/* แนวคำตอบจากชุดความรู้ (ต้นคำถามยาวที่สุดที่ตรง — ตรรกะเดียวกับ qkb.ans_of) */
function qkAns(q, role) {
  const A = (tdK() || {}).ans; if (!A) return "";
  const n = tdNs(q); let best = "", bl = 0;
  for (const k in A) { if (k[0] === "@") continue; const kk = tdNs(k); if (kk.length > bl && n.startsWith(kk)) { best = k; bl = kk.length; } }
  return best ? A[best] : A["@" + role] || "";
}
/* คำตอบที่ปรับแล้ว แยกรายบุคคล (บทบาทพยานเดียวกันใช้กับหลายคน — คำตอบต้องไม่ติดข้ามคน) */
const tdQStore = (P, name) => { P.qaN = P.qaN || {}; const k = tdNs(name) || "_"; return (P.qaN[k] = P.qaN[k] || {}); };
const tdAm = (P) => P.am || (P.ans === "dots" ? "dots" : "g");
/* คำตอบตั้งต้นของแถว r (ตามแนวการให้การที่เลือก) */
function tdGen(c, r) {
  const isS = c.pk.startsWith("s:"), st = c.P.st || "d", fill = (s) => String(s || "").replace(/\{suspect\}/g, c.M.suspect || TD_B).replace(/\{topic\}/g, r.g || "")
    .replace(/\{plea\}/g, TD_PLEA[st] || TD_PLEA.d).replace(/\{ref\}/g, r.ref || "เอกสารแนบท้าย");
  if (r.t === "rt") return fill(r.a0);
  if (isS && st === "c" && r.t !== "bg") return "ข้าฯ ขอให้การในชั้นศาล";
  if (r.t === "fx" || r.t === "fw") {
    const acc = r.acc ? ` บัญชี ${r.acc} เป็นบัญชีของข้าฯ${isS && st !== "y" ? " / ไม่ใช่บัญชีของข้าฯ" : ""}` : "";
    if (!isS) return fill(r.a0 || `ข้าฯ ได้ตรวจดู{ref} แล้ว${acc} รายการดังกล่าวถูกต้อง / ไม่ถูกต้องในส่วน ${TD_B}`);
    return fill(st === "y" ? `ข้าฯ ได้ตรวจดู{ref} แล้ว${acc} รับว่ารายการดังกล่าวถูกต้องตามที่พนักงานสอบสวนตรวจพบ โดยขอชี้แจงว่า ${TD_B}`
      : `ข้าฯ ได้ตรวจดู{ref} แล้ว${acc} รายการดังกล่าวถูกต้อง / ไม่ถูกต้อง ข้าฯ ขอปฏิเสธว่าไม่ได้กระทำความผิด โดยขอชี้แจงว่า ${TD_B}`);
  }
  return fill(r.a0 || `ข้าฯ ขอชี้แจงว่า ${TD_B}`);
}
/* ข้าพเจ้า -> ข้าฯ ทุกจุดของร่างคำให้การ รวมคำตอบที่แก้เก็บไว้ในเครื่อง + ข้อความแบบพิมพ์ (ผู้ใช้สั่ง 11 ธ.ค. 69) */
const tdKha = (s) => String(s == null ? "" : s).replace(/ข้าพเจ้า(?=[ก-๛A-Za-z0-9(])/g, "ข้าฯ ").replace(/ข้าพเจ้า/g, "ข้าฯ");
/* คำตอบที่ใช้จริง: แก้เอง > ปุ่มคำตอบด่วน > แนวคำตอบตั้งต้น */
function tdAns(c, r) {
  const x = tdQStore(c.P, c.name)[tdQK(r.q)], sw = c.pk.startsWith("s:") ? "s" : "w";
  if (x && x.m === "e") return tdKha(x.t || "");
  if (x && x.m && x.m !== "g" && TD_QT[sw][x.m] != null) return TD_QT[sw][x.m];
  return tdKha(tdGen(c, r));
}
const tdAnsOut = (c, r) => { const m = tdAm(c.P); return m === "dots" ? tdDots(70) : m === "blank" ? "" : tdAns(c, r); };
const tdNeed = (s) => /………|\s\/\s/.test(s || "");                     // ยังมีช่องต้องเติม / คำให้เลือก

const tdTOf = (r) => (/^ผู้ต้องหาต้องการทนายความ/.test(r.q) ? "rt" : r.t ? r.t : /^ข้อเท็จจริง/.test(r.g || "") && /เอกสารแนบท้าย/.test(r.ref || "") ? "fx" : r.g === "ประวัติ" ? "bg" : r.g === "ปิดการสอบ" ? "cl" : "q");
/* แนวคำตอบตั้งต้นของแถวคำถามจากหน้าแนวการสอบปากคำ (Word ชุดประเด็นสอบปากคำ) — ผู้ต้องหาใช้แนวปฏิเสธ · ชี้แจงรายข้อ */
function tdGuideAns(r, pk) {
  if (!tdK() || !r || !r.q) return "";
  const p = pk || "", role = p.startsWith("r:") ? p.slice(2) : "";
  return tdGen({ pk: p, P: { st: "d" }, M: tdMeta() }, { ...r, a0: r.a != null ? r.a : qkAns(r.q, role), t: tdTOf(r) });
}
/* รายการคำถามรวม (แนวการสอบปากคำ + ข้อเท็จจริงจากชุดข้อมูลเส้นเงิน) -> [{g, f, q, p, ref, a0 แนวคำตอบ, t ชนิดคำถาม}] */
function tdQA(pk, W, name) {
  const role = pk.startsWith("r:") ? pk.slice(2) : "", tOf = tdTOf;
  const out = [], seen = new Set(), add = (r) => { const k = String(r.q || "").replace(/\s+/g, ""); if (!k || seen.has(k)) return; seen.add(k);
    out.push({ g: r.g || "", f: r.f || "", q: r.q, p: r.p || [], ref: r.ref || "", a0: r.a != null ? r.a : qkAns(r.q, role), t: tOf(r), acc: r.acc || "" }); };
  const isS = pk.startsWith("s:"), bank = typeof wpIsBank === "function" && wpIsBank(pk);
  if (bank) {                                                             // เจ้าหน้าที่ธนาคาร (ผู้ใช้สั่ง 8 ธ.ค. 69) : ยืนยันเอกสาร + ยืนยันยอดตามเอกสารของธนาคารเท่านั้น — ไม่ใช้คำถามเจ้าของบัญชี / เส้นเงินรายคู่ / คำขอเอกสาร
    const bq = W ? wpQuestions(W, name, "b") : [], bl = bq.length ? bq.pop() : null, AB = W ? tdAnnexW(W, true) : [], G = "ยืนยันเอกสาร / ยอดเงินตามเอกสารของธนาคาร";
    bq.forEach((r, k) => add({ g: k === 0 && /^สถานะผู้ให้ถ้อยคำ/.test(r.f) ? "ผู้ให้ถ้อยคำ" : G, f: r.f, q: r.q, a: r.a, acc: r.acc || "" }));
    if (AB.length) add({ g: G, f: AB.map((x, i) => `• เอกสารแนบท้ายที่ ${i + 1} ${x.title}`).join("\n"), ref: `เอกสารแนบท้าย${tdRng(1, AB.length)}`, t: "fw",
      q: `พนักงานสอบสวนได้นำสรุปยอดเงินเข้า-ออกรายบัญชีและรายเดือน ซึ่งจัดทำจากรายการเดินบัญชีที่ธนาคารจัดส่ง รายละเอียดตามเอกสารแนบท้าย${tdRng(1, AB.length)} มาให้ท่านตรวจดู ยอดดังกล่าวตรงกับรายการเดินบัญชีและข้อมูลในระบบของธนาคารหรือไม่`,
      a: `ข้าฯ ได้ตรวจดูเอกสารแนบท้าย${tdRng(1, AB.length)} แล้ว ยอดเงินดังกล่าวตรงกับรายการเดินบัญชีที่ธนาคารจัดส่งและข้อมูลในระบบของธนาคาร / ไม่ตรงในส่วน ${TD_B}` });
    if (bl) add({ g: "ปิดการสอบ", q: bl.q, a: bl.a });
    return out;
  }
  const QS = !isS && window.qaSet && typeof perOn === "function" && perOn(), QR = { donor: "don", w_gamb: "don", w_recv: "own", w_staff: "own", w_acc: "own", w_grp: "own", w_co: "own", w_fdr: "top", w_ben: "fam", s_all: "top", s_pres: "top", s_tre: "own", s_com: "top", s_rel: "own", s_ctr: "own" }, qr = pk === "g:d" ? "don" : pk.startsWith("g:") ? "g" : QR[role] || "";
  if (QS && W && qr && (name || W.person || W.subj.some((x) => x.acc))) {        // บุคคล (ผู้ใช้สั่ง 15 ธ.ค. 69) : ถามทุกบัญชีของบุคคลนั้นแบบภาพรวม + ข่าวล่าสุด ไม่ใช่เฉพาะบัญชีที่กดเข้ามา และไม่ไล่รายเส้น — ชุดเดียวกับหน้าบุคคล (qaset.js)
    const Q = qaSet.forPerson(DB, name || W.person || "", { accs: W.subj.filter((x) => x.acc && !/x/i.test(x.acc)).map((x) => dg(x.acc)), role: qr === "g" ? "" : qr }), AX = tdAnnexW(W), rg = isFinite(W.S.t1) ? `ระหว่างวันที่ ${wpD(min2iso(W.S.t1))} ถึง ${wpD(min2iso(W.S.t2))} ` : "";
    Q.qa.forEach((x) => add({ g: x.set === "acc" ? "บัญชีทั้งหมดของผู้ให้ถ้อยคำ" : x.set === "news" ? "ข่าวล่าสุด" : "ข้อเท็จจริง", f: x.src || "", q: x.q, a: x.a, p: String(x.el || "").split(/\s+/).filter((k) => k && k !== "P") }));
    if (AX.length) add({ g: "ข้อเท็จจริงจากรายการเดินบัญชี", f: AX.map((x, i) => `• เอกสารแนบท้ายที่ ${1 + i} ${x.title}`).join("\n"), ref: `เอกสารแนบท้าย${tdRng(1, AX.length)}`, t: "fw", q: `พนักงานสอบสวนได้นำตารางสรุปรายการเดินบัญชีที่เกี่ยวข้องกับท่าน ${rg}มาให้ท่านตรวจดู รายละเอียดตามเอกสารแนบท้าย${tdRng(1, AX.length)} ท่านจะให้การอย่างไร`, a: `ข้าฯ ได้ตรวจดูเอกสารแนบท้าย${tdRng(1, AX.length)} แล้ว ขอให้การว่า ${TD_B}` });
    return tdOrder(out, false);
  }
  const rows = tdRows(pk), close = rows.filter((r) => r.g === "ปิดการสอบ"), main = rows.filter((r) => r.g !== "ปิดการสอบ");
  const nIss = isS ? issMine(pk.slice(2), tdItems(pk)).length : 0, AW = W ? tdAnnexW(W) : [];
  const wq = W && !isS ? wpQuestions(W, name, pk.startsWith("g:") ? pk.slice(2) : "") : [], last = wq.length ? wq.pop() : null;
  if (QS && !W && qr && qr !== "g") {                                     // ยังไม่เลือกบุคคล = คำถามเรื่องบัญชี + ข่าว ชุดกลางของบทบาทนั้น (แทนคำถามเปิด / ให้ใช้บัญชีข้อเดิม)
    qaSet.forRole(DB, qr).forEach((x) => add({ g: x.set === "news" ? "ข่าวล่าสุด" : "บัญชีทั้งหมดของผู้ให้ถ้อยคำ", f: x.src || "", q: x.q, a: x.a })); if (qr !== "don" && qr !== "fam") for (let i = main.length - 1; i >= 0; i--) if (/เปิดบัญชี|ให้ผู้อื่นใช้บัญชี|ถือสมุดบัญชี|ผู้ใดใช้บัญชี/.test(main[i].q) && !/เอกสารแนบท้าย|มูลนิธิ.*เปิดบัญชี/.test(main[i].q)) main.splice(i, 1);
  }
  main.forEach(add);
  if (AW.length) { const a = nIss + 1, b = nIss + AW.length, rng = isFinite(W.S.t1) ? `ระหว่างวันที่ ${wpD(min2iso(W.S.t1))} ถึง ${wpD(min2iso(W.S.t2))} ` : "";
    add({ g: "ข้อเท็จจริงจากรายการเดินบัญชี", f: AW.map((x, i) => `• เอกสารแนบท้ายที่ ${a + i} ${x.title}`).join("\n"), p: isS ? ["M2"] : [], ref: `เอกสารแนบท้าย${tdRng(a, b)}`, t: "fw",
      acc: W.subj.filter((x) => x.acc).map((x) => `${x.bank || ""} ${x.acc}`.trim()).join(" / "),
      a: isS ? "" : `ข้าฯ ได้ตรวจดูเอกสารแนบท้าย${tdRng(a, b)} แล้ว${W.subj.some((x) => x.acc) ? ` บัญชี ${W.subj.filter((x) => x.acc).map((x) => `${x.bank || ""} ${x.acc}`.trim()).join(" / ")} เป็นบัญชีของข้าฯ ข้าฯ เป็นผู้ใช้บัญชีเอง` : ""} รายการรับเงินเข้า ${wpB(W.S.inV)} บาท (${fmt0(W.S.inN)} ครั้ง) และโอนเงินออก ${wpB(W.S.outV)} บาท (${fmt0(W.S.outN)} ครั้ง) ถูกต้อง / ไม่ถูกต้องในส่วน ${TD_B}`,
      q: isS ? `จากการตรวจสอบรายการเดินบัญชีที่เกี่ยวข้องกับท่าน ${rng}พบการรับเงินเข้า ${wpB(W.S.inV)} บาท (${fmt0(W.S.inN)} ครั้ง) และโอนเงินออก ${wpB(W.S.outV)} บาท (${fmt0(W.S.outN)} ครั้ง) รายละเอียดตามเอกสารแนบท้าย${tdRng(a, b)} ท่านจะให้การอย่างไร`
        : `พนักงานสอบสวนได้นำรายการเดินบัญชีที่เกี่ยวข้องกับท่าน ${rng}มาให้ท่านตรวจดู รายละเอียดตามเอกสารแนบท้าย${tdRng(a, b)} บัญชีและรายการดังกล่าวเป็นของท่านหรือไม่ ท่านรับรองความถูกต้องหรือไม่ อย่างไร` }); }
  wq.forEach((r) => add({ g: "ข้อเท็จจริงจากรายการเดินบัญชี", f: r.f, q: r.q, a: r.a }));
  if (!rows.length) tdXRows(pk, W).forEach(add);
  close.forEach(add);
  if (last) add({ g: "ปิดการสอบ", q: last.q, a: last.a });
  return tdOrder(out, isS);
}

/* ลำดับคำถามตามแม่แบบของโปรแกรมต้นทาง (คลังคำถามรายบทบาท + ข้อสุดท้ายของทุกคน = สาเหตุโกรธเคือง ; ผู้ใช้สั่ง 10 ธ.ค. 69 "เล่าประวัติสังเขปก่อน ตามด้วย ท่านมาพบ พงส. เรื่องใด")
   ผู้ต้องหา : ทนายความ / สิทธิ → ประวัติ → เคยต้องโทษ → ข้อเท็จจริง … ; พยาน / ผู้เสียหาย : ประวัติโดยสังเขป → มาพบพนักงานสอบสวนเรื่องใด เกี่ยวข้องอย่างไร → ข้อเท็จจริง
   → ยืนยันรายการเดินบัญชีตามเอกสารแนบท้าย → เอกสาร / ให้การเพิ่มเติม → การชักจูง → สาเหตุโกรธเคือง (ข้อสุดท้าย) ; ลำดับภายในแต่ละช่วงคงตามเดิม ; ไม่มีข้อประวัติ / โกรธเคือง = เติมให้ */
function tdStage(r, isS) {
  const q = String(r.q || "");
  if (/สาเหตุโกรธเคือง/.test(q)) return 95;
  if (/โน้มน้าว|ข่มขู่|ให้การไปในทางใด/.test(q)) return 90;
  if (/ให้การเพิ่มเติม|จะนำมาแสดงเพิ่มเติม|จะส่งมอบเพิ่มเติม/.test(q)) return 85;
  if (isS && /ทนายความ/.test(q) && /ไว้วางใจ|ข้อกล่าวหา|สิทธิ/.test(q)) return 5;
  if (/ประวัติโดย(ย่อ|สังเขป)|ภูมิลำเนา/.test(q)) return 10;
  if (isS && /^ท่านเคยต้องโทษ/.test(q)) return 15;
  if (/มาพบพนักงานสอบสวน/.test(q)) return 20;
  if (r.t === "fw") return 70;
  if (r.g === "ปิดการสอบ") return 80;
  return 50;
}
function tdOrder(out, isS) {
  const WR = /^\((แจ้งคำเตือน[^)]*)\)\s*/; let warn = "";
  for (const r of out) { const m = String(r.q).match(WR); if (m) { warn = warn || m[0]; r.q = String(r.q).replace(WR, ""); } }   // คำเตือนเรื่องให้ถ้อยคำเท็จ = อยู่หน้าข้อแรกเสมอ
  out.forEach((r, i) => { r._s = tdStage(r, isS); r._i = i; });
  if (!out.some((r) => r._s === 10)) out.push({ g: "ผู้ให้ถ้อยคำ", f: "", q: "ขอให้ท่านเล่าประวัติโดยสังเขป ภูมิลำเนาและที่พักอาศัย การศึกษา อาชีพ และรายได้", p: [], ref: "", a0: `ข้าฯ มีภูมิลำเนาและพักอาศัยอยู่ที่ ${TD_B} จบการศึกษา ${TD_B} ประกอบอาชีพ ${TD_B} มีรายได้ประมาณเดือนละ ${TD_B} บาท`, t: "", acc: "", _s: 10, _i: -2 });
  if (!out.some((r) => r._s === 95)) out.push({ g: "ปิดการสอบ", f: "", q: "ท่านเคยมีสาเหตุโกรธเคืองกับผู้ใดในคดีนี้มาก่อนหรือไม่", p: [], ref: "", a0: "ข้าฯ ไม่เคยมีสาเหตุโกรธเคืองกับผู้ใดในคดีนี้มาก่อน", t: "", acc: "", _s: 95, _i: 1e9 });
  out.sort((a, b) => a._s - b._s || a._i - b._i);
  if (warn && out.length && !isS) out[0].q = warn + out[0].q;
  out.forEach((r) => { if (r._s <= 20) r.g = "ผู้ให้ถ้อยคำ"; else if (r._s >= 80) r.g = "ปิดการสอบ"; delete r._s; delete r._i; });
  return out;
}
/* คำตอบในร่างคำให้การ (แนวคำตอบ) = ตัวสีแดง ให้เห็นว่าต้องแก้ตรงไหน — ไม่ใส่วงเล็บหมายเหตุในเนื้อความ (ผู้ใช้สั่ง 10 ธ.ค. 69) */
function tdRedAns(xml) {
  return String(xml).replace(/(<w:t xml:space="preserve">ตอบ<\/w:t><\/w:r><w:r>(?:<w:rPr>[\s\S]*?<\/w:rPr>)?<w:tab\/><\/w:r>)([\s\S]*?)(<\/w:p>)/g, (m, a, body, z) =>
    a + body.replace(/<w:rPr>([\s\S]*?)<\/w:rPr>/g, (r, inner) => (/<w:color /.test(inner) ? r : `<w:rPr>${inner.includes("<w:sz ") ? inner.replace("<w:sz ", '<w:color w:val="FF0000"/><w:sz ') : inner + '<w:color w:val="FF0000"/>'}</w:rPr>`)) + z);
}

/* ---------- แบบพิมพ์คำให้การ (โหลดเมื่อใช้) ---------- */
let TFORM = null;
async function tdForm() {
  if (TFORM) return TFORM;
  const J = await gunzipJSON(await decrypt(KEY, await fetchEnc("tform.enc")));
  TFORM = Object.assign(new Function(J.src)(), { meta: J.meta || {} });
  return TFORM;
}
function tdCtx(pk, W) {
  const P = tdPer(pk), M = tdMeta(), name = tdName(pk, W), dk = tdKindOf(pk), kind = P.kind || dk.kind, roleAs = P.roleAs || (P.kind ? TD_KAS[P.kind] || "" : dk.as);
  return { pk, W, P, M, name, kind, roleAs, QA: tdQA(pk, W, name), A: tdAnnex(pk, W), made: tdNow() };
}
async function tdStatement(c) {
  let X; try { X = await tdForm(); } catch (e) { return toast("โหลดแบบพิมพ์คำให้การไม่ได้ — " + e.message); }
  const { M, P } = c, kind = X.kinds[c.kind] ? c.kind : "witness", roleAs = c.roleAs || X.kinds[kind].as;
  const d = { kind, oneSide: typeof perOn === "function" && perOn(), digits: M.digits === "arabic" ? "arabic" : undefined, station: M.station, khet: M.khet, province: M.province, date: tdDTh(P.date), roleAs, accuser: M.accuser, suspect: M.suspect,
    investigators: M.invs.filter((v) => v.name || v.pos), recorder: M.recorder, at: M.at, person: { name: c.name },
    facts: P.facts || "(พนักงานสอบสวนบรรยายข้อเท็จจริงเกี่ยวกับการกระทำที่กล่าวหาตามบันทึกการแจ้งข้อกล่าวหา)", charge: tdChargeText(c.pk),
    attendees: M.others.filter((o) => o.att && (o.name || o.role)).map((o) => ({ name: o.name, role: o.role })), qa: c.QA.map((r) => ({ q: r.q, a: tdAnsOut(c, r) })) };
  const out = X.build(d, `บันทึกคำให้การ ${c.name}`);
  (out.blobs || []).forEach((b) => { if (/\.xml$/.test(b.name) && typeof b.data === "string") b.data = b.data.replace(/TH Sarabun ?IT[9๙]/g, "TH SarabunPSK"); });   // เครื่องที่ไม่มีฟอนต์ IT9 จะแทนด้วย Cordia แล้วหน้าแบบพิมพ์เลื่อน
  { const d0 = out.blobs.find((b) => b.name === "word/document.xml"); if (d0 && typeof d0.data === "string") d0.data = tdKha(d0.data); }   // ข้อความแบบพิมพ์ต้นทาง
  if (tdAm(P) === "g") { const dx = out.blobs.find((b) => b.name === "word/document.xml"); if (dx && typeof dx.data === "string") dx.data = tdRedAns(dx.data); }   // แนวคำตอบ = ตัวสีแดง
  download2(`ร่างคำให้การ (${X.kinds[kind].code.replace(/[()]/g, "").trim()}) - ${tdFile(c.name || tdLab(c.pk))}.docx`, await zipPack(out.blobs.map((b) => [b.name, b.data]), TD_DOCX));
  const nNeed = tdAm(P) === "g" ? c.QA.filter((r) => tdNeed(tdAns(c, r))).length : 0;
  toast(`ร่างคำให้การ: ${c.QA.length} คำถาม · แบบพิมพ์${X.kinds[kind].title.replace(/\s+/g, " ")}${nNeed ? ` · แนวคำตอบที่ต้องเติม / เลือกคำ ${nNeed} ข้อ` : ""}`);
}

/* ---------- เอกสารแนบท้าย (รูปแบบเอกสารในสำนวนสอบสวนคดีอาญา — แนวเดียวกับบัญชีทรัพย์ประกอบบันทึกการตรวจค้น (ส 56-30) / บันทึกตรวจยึด ; ผู้ใช้สั่ง 6 ธ.ค. 69)
   ฉบับละ 1 ตาราง : หัวเรื่องกึ่งกลาง → บรรทัดรายละเอียดคดี (ประกอบคำให้การของ… / คดีอาญาที่… / ระหว่าง… / จัดทำโดย… เมื่อวันที่… เวลา…) → ตารางเส้นดำ หัวตารางตัวหนาซ้ำทุกแผ่น
   → รวม n รายการ → คำรับรอง (ข้าฯ …) → (ลงชื่อ)……… ตามฐานะ ทีละบรรทัด ; หัวกระดาษ = คดีอาญาที่ / เอกสารแนบท้ายที่ n แผ่นที่ x/N ; ท้ายกระดาษ = ลงชื่อกำกับทุกแผ่น
   แนวตั้ง (ไม่เกิน 7 คอลัมน์) / แนวนอน (คอลัมน์มาก) ; แผ่นแรก = บัญชีเอกสารแนบท้าย (รายการทุกฉบับ) ; ตารางครบทุกแถว ไม่ใช้สีพื้น */
function tdSigners(c) {
  const M = c.M, inv = M.invs.filter((v) => v.name || v.pos);
  return [{ role: c.roleAs || "ผู้ให้ถ้อยคำ", name: c.name }, ...(inv.length ? inv : [{ name: "", pos: "" }]).map((v) => ({ role: "พนักงานสอบสวน", name: v.name, pos: v.pos })),
    ...(M.maker.name || M.maker.pos ? [{ role: "ผู้จัดทำเอกสาร", name: M.maker.name, pos: M.maker.pos }] : []), ...M.others.filter((o) => o.name || o.role).map((o) => ({ role: o.role || "พยาน", name: o.name, pos: o.pos || "" }))];
}
function tdHead(c) {                                                     // บรรทัดรายละเอียดคดีใต้หัวเรื่อง (ทุกฉบับ + บัญชีเอกสารแนบท้าย)
  const M = c.M, P = c.P, iv = P.date ? ` ลงวันที่ ${tdDTh(P.date)}${P.time ? ` เวลา ${P.time.replace(":", ".")} น.` : ""}` : "";
  return [`ประกอบบันทึกคำให้การของ ${c.name || tdDots(40)} ฐานะ ${c.roleAs || "ผู้ให้ถ้อยคำ"}${iv}`,
    `${tdCaseNo(M)}${DB.case ? ` เรื่อง ${DB.case}` : ""}`,
    `ระหว่าง ${M.accuser || tdDots(30)} ผู้กล่าวหา ${M.suspect || tdDots(30)} ผู้ต้องหา`,
    `จัดทำโดย ${M.unit || tdDots(40)}${M.maker.name ? ` (${M.maker.name}${M.maker.pos ? " " + M.maker.pos : ""})` : ""} เมื่อวันที่ ${tdDTh(c.made.iso)} เวลา ${c.made.hm} น.`];
}
const tdSrc = () => `ที่มาของข้อมูล : รายการเดินบัญชีธนาคาร (statement) และเอกสารที่รวบรวมในสำนวน — ข้อมูล ณ วันที่ ${tdDTh(DB.made || "")}${String(DB.made || "").length > 10 ? ` เวลา ${DB.made.slice(11, 16).replace(":", ".")} น.` : ""}`;
const tdCert = (pages) => `ข้าฯ ได้ตรวจดูเอกสารแนบท้ายนี้ จำนวน ${pages} แผ่น ซึ่งพนักงานสอบสวนนำมาแสดงประกอบการสอบปากคำ และได้อ่านให้ฟังแล้ว จึงลงลายมือชื่อไว้เป็นหลักฐาน`;
/* ---------- ช่องลงชื่อ (ผู้ใช้สั่ง 6 ธ.ค. 69) : ยศ / คำนำหน้า อยู่บรรทัดที่เซ็น · วงเล็บเฉพาะชื่อจริง นามสกุล · ตำแหน่ง / ฐานะ · วันที่
   ใช้ทุกเอกสารที่เว็บสร้าง (เอกสารแนบท้าย / รายงาน Word) — แบบพิมพ์คำให้การ ส ๕๖ ใช้รูปแบบของแบบพิมพ์ต้นทาง ---------- */
const SIG_PRE = /^\s*((?:(?:ว่าที่\s*)?(?:พล\.[ตรอ]\.[ตทอ]\.|พ\.ต\.[ตทอ]\.|ร\.ต\.[ตทอ]\.|จ\.ส\.[ตทอ]\.|ส\.ต\.[ตทอ]\.|พ\.[ตทอ]\.|ร\.[ตทอ]\.|น\.[ตทอ]\.|ส\.[ตทอ]\.|ด\.ต\.|พลฯ|(?:ร้อย|พัน|พล)(?:ตำรวจ)?(?:ตรี|โท|เอก))(?:\s*หญิง)?|ดร\.|นางสาว|น\.ส\.|นาง|นาย|ด\.ช\.|ด\.ญ\.)(?![ัิ-ฺ็-๎])\s*)+/;
function sigSplit(full) {
  const s = String(full || "").replace(/\s+/g, " ").trim(), m = s.match(SIG_PRE);
  if (!m) return { rk: "", nm: s.replace(/^\(|\)$/g, "") };
  return { rk: m[1].replace(/\s+/g, " ").trim(), nm: s.slice(m[0].length).trim() };
}
const sigTh = (t) => ((typeof TD !== "undefined" && TD.meta && TD.meta.digits === "arabic") ? String(t) : String(t).replace(/\d/g, (d) => "๐๑๒๓๔๕๖๗๘๙"[d]));
/* s = { name: "ยศ ชื่อ สกุล", pos: "ตำแหน่ง", role: "ฐานะในเอกสาร" } -> บรรทัดของช่องลงชื่อ 1 คน
   o.date = ใส่บรรทัด "วันที่ … / … / ปี" ใต้ชื่อ — เฉพาะเอกสารที่ไม่มีวันที่อยู่ในตัว (ผู้ใช้สั่ง 6 ธ.ค. 69 : มีวันที่ในเอกสารแล้วไม่ต้องใส่ จะได้ไม่ซับซ้อน)
   เอกสารที่เว็บสร้างตอนนี้มีวันที่ทุกฉบับ (เอกสารแนบท้าย = ลงวันที่ / จัดทำเมื่อวันที่ ; รายงาน Word = ข้อมูล ณ …) จึงไม่ใส่ */
function sigLines(s, o = {}) {
  const { rk, nm } = sigSplit(s.name), pos = String(s.pos || "").replace(/^ตำแหน่ง\s*/, "").trim(), role = String(s.role || "").trim();
  const L = [`${rk ? rk + " " : ""}${tdDots(44)}`, `(${nm || tdDots(34)})`];
  if (pos) L.push(pos);
  if (role && !(pos && pos.replace(/\s/g, "").includes(role.replace(/\s/g, "")))) L.push(role);
  if (o.date) L.push(`วันที่ ${tdDots(9)} / ${tdDots(17)} / ${sigTh((new Date().getFullYear() + 543) % 100)}`);
  return L;
}
const sigHTML = (S, o) => `<div class="sig">${S.map((s) => `<div class="sgb">${sigLines(s, o).map((t) => `<p>${esc(t)}</p>`).join("")}</div>`).join("")}</div>`;
/* Word : บล็อกลงชื่อชิดกึ่งกลางค่อนขวา (เริ่ม 35% ของความกว้างหน้า) ไม่แยกข้ามแผ่น */
function sigDocx(S, W, sz, o) {
  const ind = Math.round(W * 0.35);
  return S.map((s) => { const L = sigLines(s, o);
    return L.map((t, k) => `<w:p><w:pPr>${k < L.length - 1 ? "<w:keepNext/><w:keepLines/>" : ""}<w:spacing w:before="${k ? 0 : 360}" w:after="0"/><w:ind w:left="${ind}"/><w:jc w:val="center"/></w:pPr>${wR(t, { sz: sz || 32 })}</w:p>`).join(""); }).join("");
}
/* Word : ลงชื่อเรียงในแถวเดียวกัน คนละคอลัมน์ (เอกสารแนบท้าย ; ผู้ใช้สั่ง 16 ธ.ค. 69 "แก้ส่วนการลงชื่อ ให้เรียง 3 คนไปเลย ในแถวเดียวกัน") — ตารางไม่มีเส้น แถวไม่แยกข้ามแผ่น */
function sigDocxRow(S, W, sz) {
  const n = Math.max(1, S.length), cw = Math.floor(W / n), z = Math.min(sz || 32, n > 2 ? 28 : 30), nb = '<w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/>';
  const cell = (s) => { const L = sigLines(s); L[0] = L[0].replace(/\.{6,}/, tdDots(n > 2 ? 24 : 32)); if (/^\(\.+\)$/.test(L[1] || "")) L[1] = `(${tdDots(n > 2 ? 22 : 30)})`;
    return `<w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/></w:tcPr>${L.map((t, k) => `<w:p><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${k ? 0 : 120}" w:after="0"/><w:jc w:val="center"/></w:pPr>${wR(t, { sz: z })}</w:p>`).join("")}</w:tc>`; };
  return `<w:p><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="0"/></w:pPr></w:p><w:tbl><w:tblPr><w:tblW w:w="${cw * n}" w:type="dxa"/><w:tblBorders>${nb}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="40" w:type="dxa"/><w:right w:w="40" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${S.map(() => `<w:gridCol w:w="${cw}"/>`).join("")}</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>${S.map(cell).join("")}</w:tr></w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>`;
}
/* ผู้จัดทำรายงาน (จากข้อมูลคดีในหน้าต่างร่างคำให้การ) */
const sigMaker = (role) => { const M = (typeof TD !== "undefined" && TD.meta && TD.meta.maker) || {}; return { name: M.name || "", pos: M.pos || "", role }; };
const tdLand = (a) => a.tables.some((t) => t.cols.length > 7);
const tdNRows = (a) => a.tables.reduce((u, t) => u + t.rows.length, 0);

/* ---------- เอกสารแนบท้าย: ดูตัวอย่าง / สั่งพิมพ์ (HTML) ---------- */
function tdAnnexHTML(c, o = {}) {
  const e = (s) => esc(String(s ?? "")), S = tdSigners(c), from = o.from || 1, cs = tdCaseNo(c.M), H = tdHead(c), who = c.roleAs || "ผู้ให้ถ้อยคำ";
  const sig = () => sigHTML(S);
  const init = `(ลงชื่อ)${tdDots(30)}${e(who)} &nbsp;&nbsp;&nbsp;&nbsp; (ลงชื่อ)${tdDots(30)}พนักงานสอบสวน`;
  const head = (t1, t2) => `<p class="t1">${e(t1)}</p>${t2 ? `<p class="t2">${e(t2)}</p>` : ""}${H.map((x) => `<p class="hl">${e(x)}</p>`).join("")}`;
  const tbl = (t, run, nc0) => { const nc = new Set(t.nc || nc0 || []), n = t.cols.length;
    return `<table class="dt"><thead><tr class="run"><th colspan="${n}"><span>${e(cs)}</span><span>${e(run)}</span></th></tr><tr>${t.cols.map((h) => `<th>${e(h)}</th>`).join("")}</tr></thead>
      ${typeof perOn === "function" && perOn() && t.rows.length <= 14 ? "" : `<tfoot><tr class="runf"><td colspan="${n}">${init}</td></tr></tfoot>`}<tbody>${t.rows.map((r) => { const x = Array.isArray(r) ? { c: r } : r;
        return `<tr${x.b ? ' class="b"' : ""}>${x.c.map((v, j) => `<td${nc.has(j) ? ' class="n"' : ""}>${e(v)}</td>`).join("")}</tr>`; }).join("")}
      ${t.total ? `<tr class="b">${t.total.map((v, j) => `<td${nc.has(j) ? ' class="n"' : ""}>${e(v)}</td>`).join("")}</tr>` : ""}</tbody></table>`; };
  const idx = { cols: ["ลำดับ", "เอกสารแนบท้าย (ชื่อตาราง / เรื่อง)", "จำนวนรายการ", "หมายเหตุ"], nc: [0, 2], rows: c.A.map((a, k) => [`เอกสารแนบท้ายที่ ${from + k}`, a.title, fmt0(tdNRows(a)), a.tables.length > 1 ? `${a.tables.length} ตาราง` : ""]) };
  const sec0 = `<section class="ax"><p class="code">บัญชีเอกสารแนบท้าย</p>${head("บัญชีเอกสารแนบท้ายบันทึกคำให้การ", "")}${tbl(idx, "บัญชีเอกสารแนบท้าย")}
    <p class="tot">รวมเอกสารแนบท้าย ${fmt0(c.A.length)} ฉบับ</p><p class="src">${e(tdSrc())}</p>${sig()}</section>`;
  const body = c.A.map((a, k) => { const no = from + k, run = `เอกสารแนบท้ายที่ ${no}`;
    return `<section class="ax${tdLand(a) ? " l" : ""}"><p class="code">${e(run)}</p>${head("เอกสารแนบท้ายบันทึกคำให้การ", a.title)}
      ${[a.desc, a.sum].filter(Boolean).map((x) => `<p class="ds">${e(x).replace(/\n/g, "<br>")}</p>`).join("")}
      ${a.tables.map((t) => `${a.tables.length > 1 ? `<p class="t3">${e(t.title)}</p>` : ""}${tbl(t, run)}<p class="tot">รวม ${fmt0(t.rows.length)} รายการ</p>`).join("") || '<p class="ds">ไม่มีตาราง</p>'}
      <p class="src">${e(tdSrc())}</p><p class="cert">${e(tdCert(tdDots(6)))}</p>${sig()}</section>`; }).join("");
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>เอกสารแนบท้าย - ${e(c.name)}</title><style>
    @page{size:A4 portrait;margin:22mm 18mm 18mm 28mm}@page land{size:A4 landscape;margin:18mm 18mm 16mm 28mm}
    body{font-family:"TH Sarabun New","TH SarabunPSK",Sarabun,"Leelawadee UI",Tahoma,sans-serif;font-size:16pt;line-height:1.25;color:#000;margin:0;background:#fff}
    .ax+.ax{break-before:page;page-break-before:always}.ax.l{page:land}
    p{margin:0}.code{text-align:right;font-size:13pt}.t1{text-align:center;font-weight:700;font-size:18pt;margin-top:2pt}.t2{text-align:center;font-weight:700;font-size:16pt;margin-bottom:6pt}
    .hl{text-indent:0}.ds{text-indent:2.5em;margin-top:4pt}.t3{font-weight:700;margin:8pt 0 2pt}
    table{border-collapse:collapse;width:100%;margin-top:6pt}.dt th,.dt td{border:.75pt solid #000;padding:1pt 4pt;vertical-align:top;text-align:left;font-size:14pt}
    .dt thead tr:not(.run) th{font-weight:700;text-align:center;vertical-align:middle}.dt td.n{text-align:right;white-space:nowrap}.dt tr.b td{font-weight:700}
    .dt tr.run th{border:0;font-weight:400;font-size:12pt;padding:0 0 3pt}.dt tr.run th span:last-child{float:right}
    .dt tfoot td{border:0;font-size:13pt;text-align:center;padding-top:6pt}
    .dt tr{break-inside:avoid;page-break-inside:avoid}thead{display:table-header-group}tfoot{display:table-footer-group}
    .tot{text-align:right;font-weight:700;margin-top:3pt}.src{font-size:13pt;margin-top:6pt}.cert{text-indent:2.5em;margin-top:10pt}
    .sig{margin:6pt 0 0 35%;text-align:center}.sig .sgb{margin-top:18pt;break-inside:avoid;page-break-inside:avoid}.sig p{margin:0}
    @media screen{body{background:#E9EDF2;padding:14px;font-size:15pt}.ax{background:#fff;width:210mm;box-sizing:border-box;margin:0 auto 18px;padding:22mm 18mm 18mm 28mm;box-shadow:0 1px 4px rgba(0,0,0,.2)}.ax.l{width:297mm;padding:18mm 18mm 16mm 28mm}}
  </style></head><body>${sec0}${body}</body></html>`;
}
function tdPreview(c, o = {}) {
  let el = document.getElementById("tdPrev");
  if (!el) { el = document.createElement("div"); el.id = "tdPrev"; document.body.appendChild(el); }
  const rows = c.A.reduce((t, a) => t + tdNRows(a), 0);
  el.innerHTML = `<div class="tdpbar"><b>${IC("print", 18)} เอกสารแนบท้าย ${c.A.length} ฉบับ · ${fmt0(rows)} แถว — ${esc(c.name || tdLab(c.pk))}</b><span class="tdpgo">
    <button class="btn" data-tpp="1">${IC("print", 16)} สั่งพิมพ์</button><button class="btn o" data-tpw="1">${IC("doc", 16)} Word</button>${infoI("รูปแบบเอกสารในสำนวนสอบสวน (แนวเดียวกับบัญชีทรัพย์ประกอบบันทึกการตรวจค้น / บันทึกตรวจยึด) · แผ่นแรก = บัญชีเอกสารแนบท้าย · ฉบับละ 1 ตาราง หัวตารางและบรรทัดลงชื่อกำกับซ้ำทุกแผ่น · ตารางคอลัมน์มากพิมพ์แนวนอน · จำนวนแผ่น / เลขแผ่นที่ n/N แยกรายฉบับมีในไฟล์ Word · ทุกตารางครบทุกแถว")}<button class="btn" data-tpx="1">${IC("x", 16)} ปิด</button></span></div>
    <iframe title="ตัวอย่างเอกสารแนบท้าย"></iframe>`;
  el.hidden = false; document.body.classList.add("tdp-on");
  const f = el.querySelector("iframe"); f.srcdoc = tdAnnexHTML(c, o);
  el.onclick = (ev) => { const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.tpp) { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast("สั่งพิมพ์ไม่ได้: " + e.message); } }
    if (b.dataset.tpw) tdAnnexDocx(c, o);
    if (b.dataset.tpx) { el.hidden = true; el.innerHTML = ""; document.body.classList.remove("tdp-on"); } };
}

/* ---------- เอกสารแนบท้าย: Word (section ละฉบับ ; หัว/ท้ายกระดาษ + เลขแผ่นแยกฉบับ) ---------- */
function tdWidths(t, W) {
  const n = t.cols.length, sam = t.rows.slice(0, 400).map((r) => (Array.isArray(r) ? r : r.c));
  const len = t.cols.map((h, j) => { const v = sam.map((r) => String(r[j] ?? "").length).sort((a, b) => a - b); const p = v.length ? (t.mx && (t.nc || []).includes(j) ? v[v.length - 1] * 1.15 : v[Math.floor(v.length * 0.85)]) : 0; return Math.max(String(h).length * 0.7, Math.min(p, 60), 3); });
  const tot = len.reduce((a, b) => a + b, 0), ws = len.map((x) => Math.max(700, Math.floor(W * x / tot))), k = W / ws.reduce((a, b) => a + b, 0), out = ws.map((x) => Math.floor(x * k));
  out[n - 1] += W - out.reduce((a, b) => a + b, 0);
  return out;
}
function tdOT(ws, t, sz) {                                               // ตารางแบบพิมพ์ราชการ : เส้นดำทุกช่อง หัวตารางตัวหนาซ้ำทุกแผ่น ไม่มีสีพื้น แถวไม่แยกข้ามแผ่น
  const nc = new Set(t.nc || []), sum = ws.reduce((a, b) => a + b, 0), bd = (k) => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="000000"/>`;
  const cell = (w, v, o) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:vAlign w:val="${o.h ? "center" : "top"}"/></w:tcPr>${wP(wR(String(v ?? ""), { sz, b: o.b }), { after: 0, align: o.al })}</w:tc>`;
  const tr = (cells, o = {}) => `<w:tr><w:trPr><w:cantSplit/>${o.h ? "<w:tblHeader/>" : ""}</w:trPr>${cells.map((v, j) => cell(ws[j], v, { h: o.h, b: o.h || o.b, al: o.h ? "center" : nc.has(j) ? "right" : undefined })).join("")}</w:tr>`;
  return `<w:tbl><w:tblPr><w:tblW w:w="${sum}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(bd).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="10" w:type="dxa"/><w:left w:w="70" w:type="dxa"/><w:bottom w:w="10" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${ws.map((w) => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>`
    + tr(t.cols, { h: 1 }) + t.rows.map((r) => { const x = Array.isArray(r) ? { c: r } : r; return tr(x.c, { b: x.b }); }).join("") + (t.total ? tr(t.total, { b: 1 }) : "") + "</w:tbl>";
}
async function tdAnnexDocx(c, o = {}) {
  const M = c.M, from = o.from || 1, cs = tdCaseNo(M), S = tdSigners(c), H = tdHead(c), who = c.roleAs || "ผู้ให้ถ้อยคำ", NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  if (!c.A.length) return toast("ไม่มีเอกสารแนบท้ายสำหรับผู้ให้ถ้อยคำนี้");
  const nRows = c.A.reduce((t, a) => t + tdNRows(a), 0);
  if (nRows > 20000 && !confirm(`เอกสารแนบท้ายมี ${fmt0(nRows)} แถว — ใส่ครบทุกแถว ไฟล์จะใหญ่และใช้เวลาสร้างนาน ต้องการสร้างต่อหรือไม่`)) return;
  const PW = 9071, LW = 14003, SZ = 32;                                  // A4 ขอบซ้าย 3 ซม. ขวา 2 ซม. ; ตัวอักษร 16 pt
  const fld = (x, sz) => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${x} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>${wR("1", { sz })}<w:r><w:fldChar w:fldCharType="end"/></w:r>`;
  const of = o.solo ? 0 : 1, secs = (of ? [{ land: false, run: "บัญชีเอกสารแนบท้าย" }] : []).concat(c.A.map((a, k) => ({ land: tdLand(a), run: `เอกสารแนบท้ายที่ ${from + k}` })));
  const sect = (k) => { const L = secs[k].land; return `<w:sectPr><w:headerReference w:type="default" r:id="rIdH${k}"/><w:footerReference w:type="default" r:id="rIdF${k}"/>${L ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>' : '<w:pgSz w:w="11906" w:h="16838"/>'}<w:pgMar w:top="${L ? 1134 : 1418}" w:right="1134" w:bottom="1134" w:left="1701" w:header="567" w:footer="454" w:gutter="0"/><w:pgNumType w:start="1"/><w:cols w:space="708"/></w:sectPr>`; };
  const P = (t, o2) => wP(wR(t, { sz: SZ, ...(o2 || {}) }), { after: 0, ...(o2 || {}) });
  const ind = (W) => Math.round(W * 0.38);
  const head = (t1, t2) => P(t1, { b: 1, sz: 36, align: "center", before: 60 }) + (t2 ? P(t2, { b: 1, align: "center", after: 80 }) : P("", { after: 40 })) + H.map((x) => P(x)).join("");
  const sigs = (W) => (typeof perOn === "function" && perOn() && S.length > 1 ? sigDocxRow(S, W, SZ) : sigDocx(S, W, SZ));
  const cert = `<w:p><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="0"/><w:ind w:firstLine="1134"/><w:jc w:val="thaiDistribute"/></w:pPr>${wR("ข้าฯ ได้ตรวจดูเอกสารแนบท้ายนี้ จำนวน ", { sz: SZ })}${fld("SECTIONPAGES", SZ)}${wR(" แผ่น ซึ่งพนักงานสอบสวนนำมาแสดงประกอบการสอบปากคำ และได้อ่านให้ฟังแล้ว จึงลงลายมือชื่อไว้เป็นหลักฐาน", { sz: SZ })}</w:p>`;
  const B = [];
  // แผ่นแรก : บัญชีเอกสารแนบท้าย
  if (of) {
  B.push(head("บัญชีเอกสารแนบท้ายบันทึกคำให้การ", ""));
  B.push(P("", { after: 80 }));
  B.push(tdOT([1900, 4600, 1300, PW - 7800], { cols: ["ลำดับ", "เอกสารแนบท้าย (ชื่อตาราง / เรื่อง)", "จำนวนรายการ", "หมายเหตุ"], nc: [2], rows: c.A.map((a, k) => [`เอกสารแนบท้ายที่ ${from + k}`, a.title, fmt0(tdNRows(a)), a.tables.length > 1 ? `${a.tables.length} ตาราง` : ""]) }, 28));
  B.push(P(`รวมเอกสารแนบท้าย ${fmt0(c.A.length)} ฉบับ`, { b: 1, align: "right", before: 60 }));
  B.push(P(tdSrc(), { sz: 26, before: 80 }));
  B.push(sigs(PW));
  B.push(`<w:p><w:pPr>${sect(0)}</w:pPr></w:p>`);
  }
  c.A.forEach((a, k) => { const W = secs[k + of].land ? LW : PW, many = tdNRows(a) > 2000;
    B.push(head("เอกสารแนบท้ายบันทึกคำให้การ", a.title));
    [a.desc, a.sum].filter(Boolean).forEach((x) => String(x).split("\n").forEach((ln) => B.push(`<w:p><w:pPr><w:spacing w:before="60" w:after="0"/><w:ind w:firstLine="1134"/><w:jc w:val="thaiDistribute"/></w:pPr>${wR(ln, { sz: SZ })}</w:p>`)));
    a.tables.forEach((t) => {
      if (a.tables.length > 1) B.push(P(t.title, { b: 1, before: 160, keep: 1 }));
      B.push(P("", { after: 40 }));
      B.push(tdOT(tdWidths(t, W), t, many ? 24 : t.cols.length > 9 ? 26 : 28));
      B.push(P(`รวม ${fmt0(t.cnt || t.rows.length)} รายการ`, { b: 1, align: "right", before: 40 }));
    });
    B.push(P(tdSrc(), { sz: 26, before: 80 }));
    B.push(cert);
    B.push(sigs(W));
    if (k < c.A.length - 1) B.push(`<w:p><w:pPr>${sect(k + of)}</w:pPr></w:p>`);
  });
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${B.join("")}${sect(secs.length - 1)}</w:body></w:document>`;
  const hdr = (k) => { const W = secs[k].land ? LW : PW;
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ${NS}><w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="${W}"/></w:tabs><w:spacing w:after="0"/></w:pPr>${wR(cs, { sz: 26 })}<w:r><w:tab/></w:r>${wR(`${secs[k].run}  แผ่นที่ `, { sz: 26 })}${fld("PAGE", 26)}${wR("/", { sz: 26 })}${fld("SECTIONPAGES", 26)}</w:p></w:hdr>`; };
  /* ลงชื่อกำกับท้ายกระดาษเฉพาะแผ่นที่ไม่ใช่แผ่นสุดท้ายของฉบับ แผ่นสุดท้ายมีช่องลงชื่อแล้ว (ผู้ใช้สั่ง 13 ธ.ค. 69 "ลงชื่อซ้ำซ้อน" ; เฉพาะเว็บที่เปิด per) */
  const once = typeof perOn === "function" && perOn(), fcx = (t) => `<w:r><w:rPr><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr><w:fldChar w:fldCharType="${t}"/></w:r>`, itx = (t) => `<w:r><w:rPr><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr><w:instrText xml:space="preserve">${t}</w:instrText></w:r>`, fnx = (n) => fcx("begin") + itx(` ${n} `) + fcx("separate") + fcx("end");
  const sgl = () => { const t = `(ลงชื่อ)${tdDots(30)}${who}          (ลงชื่อ)${tdDots(30)}พนักงานสอบสวน`; return once ? fcx("begin") + itx(" IF ") + fnx("PAGE") + itx(" = ") + fnx("SECTIONPAGES") + itx(` "" "${esc(t).replace(/"/g, "”")}" `) + fcx("separate") + fcx("end") : wR(t, { sz: 28 }); };
  const ftr = (k) => { const W = secs[k].land ? LW : PW;
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ${NS}><w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="center"/></w:pPr>${sgl()}</w:p><w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="${W}"/></w:tabs><w:spacing w:after="0"/></w:pPr>${wR(`จัดทำเมื่อวันที่ ${tdDTh(c.made.iso)} เวลา ${c.made.hm} น.`, { sz: 22 })}<w:r><w:tab/></w:r>${wR(`(${secs[k].run})`, { sz: 24 })}</w:p></w:ftr>`; };
  const rp = `<w:rPr><w:rFonts w:ascii="${WPF}" w:hAnsi="${WPF}" w:cs="${WPF}" w:eastAsia="${WPF}"/><w:sz w:val="${SZ}"/><w:szCs w:val="${SZ}"/><w:lang w:val="th-TH" w:eastAsia="th-TH" w:bidi="th-TH"/></w:rPr>`;
  const sty = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault>${rp}</w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`;
  const R = (id, t, tg) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${t}" Target="${tg}"/>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${R("rIdSt", "styles", "styles.xml")}${secs.map((_, k) => R(`rIdH${k}`, "header", `header${k}.xml`) + R(`rIdF${k}`, "footer", `footer${k}.xml`)).join("")}</Relationships>`;
  const ov = (p, t) => `<Override PartName="/word/${p}" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${t}+xml"/>`;
  const ct = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${ov("document.xml", "document.main")}${ov("styles.xml", "styles")}${secs.map((_, k) => ov(`header${k}.xml`, "header") + ov(`footer${k}.xml`, "footer")).join("")}</Types>`;
  const blob = await zipPack([["[Content_Types].xml", ct], ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ["word/document.xml", doc], ["word/styles.xml", sty], ["word/_rels/document.xml.rels", rels], ...secs.flatMap((_, k) => [[`word/header${k}.xml`, hdr(k)], [`word/footer${k}.xml`, ftr(k)]])], TD_DOCX);
  if (o.ret) return blob;
  download2(`เอกสารแนบท้าย ${c.A.length} ฉบับ - ${tdFile(c.name || tdLab(c.pk))}.docx`, blob);
  toast(`เอกสารแนบท้าย ${c.A.length} ฉบับ (+ บัญชีเอกสารแนบท้าย) · ${fmt0(nRows)} แถว`);
  return blob;
}

/* ---------- ตารางประเด็นคำถาม (Word แยกไฟล์ ; แทนข้อ 8 เดิมท้ายชุดข้อมูลสอบปากคำ) ---------- */
function tdElW(pk, W) {
  const K = tdK(); let b = "";
  K.chg.filter((c) => tdCodes(pk).includes(c.k) && tdChgOn(pk, c)).forEach((c) => {
    const el = c.el.filter((e) => !tdOff(pk, e[0]));
    b += wP(wR(c.name, { b: 1, sz: 30, color: (issElC(c.k) || "#607D8B").slice(1) }), { after: 40, keep: 1 }) + wP(wR(`${c.law} — ${c.comp}`, { sz: 24, color: "455A64" }), { after: 60 });
    b += wT([900, 3500, 5838, 4600], [{ h: 1, cells: ["รหัส", "องค์ประกอบ", "สอบ / พิสูจน์อย่างไร (ข้อเท็จจริงในคดี)", "แนวคำพิพากษาศาลฎีกา / หลักกฎหมาย"].map((t) => ({ t })) }]
      .concat(el.map((e) => ({ cells: [{ t: e[0], align: "center", b: 1 }, { t: e[1], b: 1 }, { t: e[2] }, { t: e[3] || "-" }] }))), { sz: 22 });
    [["เหตุฉกรรจ์ / ประเด็นเพิ่มโทษ", c.agg || []], ["ข้อควรระวัง", c.warn || []]].filter(([, L]) => L.length).forEach(([h, L]) => {
      b += wP(wR(h, { b: 1, sz: 26 }), { after: 20 }); L.forEach((x) => (b += wP(wR("• " + x, { sz: 24 }), { after: 20 })));
    });
  });
  return b;
}
function tdQWord(c) {
  const W = 14838, M = c.M, K = tdK(), off = K ? K.chg.flatMap((x) => [x, ...x.el.map((e) => ({ k: e[0], name: e[1] }))]).filter((x) => tdOff(c.pk, x.k) && (x.k.length > 1 ? !tdOff(c.pk, x.k[0]) : true)) : [];
  let b = wP(wR("ประเด็นคำถามประกอบการสอบปากคำ", { b: 1, sz: 44, color: "00264D" }), { align: "center", after: 40 }) + wP(wR(`${c.name || tdLab(c.pk)} (${c.roleAs || "ผู้ให้ถ้อยคำ"})`, { b: 1, sz: 34 }), { align: "center", after: 40 })
    + wP(wR(`${tdCaseNo(M)}${DB.case ? " · " + DB.case : ""}`, { sz: 28, color: "607D8B" }), { align: "center", after: 200, line: "FFD403" });
  b += wT([3400, W - 3400], [["ผู้ให้ถ้อยคำ", `${c.name || tdDots(40)} — ${tdLab(c.pk)}`], ["หน่วยงาน", M.unit || "-"], ["พนักงานสอบสวน", M.invs.map((v) => [v.name, v.pos].filter(Boolean).join(" ")).filter(Boolean).join(" / ") || tdDots(40)],
    ["ประเด็นข้อกฎหมายที่ตัดออก", off.length ? off.map((x) => (x.k.length > 1 ? `${x.k} ${x.name}` : `ทั้งข้อหา ${x.name}`)).join(" / ") : "ไม่มี (ใส่ทุกประเด็น)"],
    ["เอกสารแนบท้าย", c.A.length ? c.A.map((a, i) => `${i + 1}. ${a.title}`).join("\n\n") : "ไม่มี"], ["จัดทำเมื่อ", `วันที่ ${tdDTh(c.made.iso)} เวลา ${c.made.hm} น.`]].map(([k, v]) => ({ cells: [{ t: k, b: 1, fill: "EEF3F8" }, { t: v }] })), { sz: 28 });
  if (K && tdCodes(c.pk).length) b += wP("1. องค์ประกอบความผิดที่ต้องพิสูจน์ (เฉพาะประเด็นที่ใส่ในคำให้การ)", { style: "Heading1" }) + tdElW(c.pk, W);
  b += wP(`${K && tdCodes(c.pk).length ? 2 : 1}. ประเด็นคำถาม ${c.QA.length} ข้อ (ลำดับเดียวกับร่างคำให้การ)`, { style: "Heading1" }) + issQTabW(tdAm(c.P) === "g" ? c.QA.map((r) => ({ ...r, a: tdAns(c, r) })) : c.QA, W);
  b += wP(wR("หมายเหตุ: " + (typeof ISNOTE !== "undefined" ? ISNOTE : "") + " ; ร่างคำถามจัดทำจากข้อมูลรายการเดินบัญชีและแนวการสอบสวน ให้พนักงานสอบสวนตรวจทานและปรับถ้อยคำตามสถานะผู้ให้ถ้อยคำ", { sz: 24, i: 1, color: "7A5C00" }), { before: 120 });
  download2(`ประเด็นคำถาม - ${tdFile(c.name || tdLab(c.pk))}.docx`, wpDocx(b, [], `ประเด็นคำถามประกอบการสอบปากคำ — ${c.name || tdLab(c.pk)}`));
}

/* ---------- หน้าต่างกลาง: ร่างคำให้การ + เอกสารแนบท้าย ---------- */
/* ฐานะของผู้ลงลายมือชื่ออื่น : [ฐานะ, ร่วมฟังการสอบ (ลงชื่อในบันทึกคำให้การ), คำใบ้ช่องตำแหน่ง] — กดปุ่ม ＋ ฐานะ = เพิ่มแถวพร้อมฐานะ ไม่ต้องพิมพ์ */
const TD_ROLES = [["ทนายความ", 1, "ใบอนุญาตเลขที่ / สำนักงาน (ถ้ามี)"], ["ผู้ไว้วางใจ", 1, "ความเกี่ยวข้อง เช่น บิดา / ญาติ"], ["ล่าม", 1, "ภาษา / หน่วยงาน"], ["พยาน", 0, "ตำแหน่ง (ถ้ามี)"], ["พนักงานสอบสวนร่วมสอบ", 1, "ตำแหน่ง"], ["ผู้ร่วมฟัง", 1, "ตำแหน่ง / ความเกี่ยวข้อง"]];
const tdRoleOf = (r) => TD_ROLES.find((x) => x[0] === String(r || "").trim()) || null;
function tdMetaHTML() {
  const M = tdMeta(), S = tdStaff().slice().sort((a, b) => (/สอบสวน/.test(b.pos) ? 1 : 0) - (/สอบสวน/.test(a.pos) ? 1 : 0)), has = S.length > 0;
  const inp = (k, l, v, ph, list) => `<label>${l}<input data-tm="${k}" value="${esc(v || "")}" placeholder="${esc(ph || "")}"${list ? ` list="${list}" autocomplete="off"` : ""}></label>`;
  const row = (k, i, x, cols) => `<div class="tdl" data-tl="${k}" data-ti="${i}">${cols.map(([f, ph, w, list]) => `<input data-tf="${f}" value="${esc(x[f] || "")}" placeholder="${esc(ph)}"${w ? ` style="flex:${w}"` : ""}${list ? ` list="${list}" autocomplete="off"` : ""}>`).join("")}${k === "others" ? `<label class="tdatt" title="ร่วมฟังการสอบปากคำ (ลงชื่อในบันทึกคำให้การด้วย)"><input type="checkbox" data-tf="att"${x.att ? " checked" : ""}> ร่วมฟัง</label>` : ""}${ibx("x", "ลบแถว", `data-tld="${k}" data-ti="${i}"`)}</div>`;
  const pick = has ? "เลือกจากรายชื่อ หรือพิมพ์เอง" : "ยศ ชื่อ สกุล";
  return `<datalist id="tdStaffL">${S.map((x) => `<option value="${esc(x.name)}" label="${esc(x.pos || x.role || "")}"></option>`).join("")}</datalist><datalist id="tdRoleL">${TD_ROLES.map((r) => `<option value="${esc(r[0])}"></option>`).join("")}</datalist>
    <div class="tdmeta">${inp("caseNo", "คดีอาญาที่", M.caseNo, `เช่น ${tdDots(4)}/${new Date().getFullYear() + 543}`)}${inp("unit", "หน่วยงานที่จัดทำ", M.unit)}${inp("station", "สถานีตำรวจ / หน่วย (หัวแบบพิมพ์)", M.station)}${inp("khet", "เขต", M.khet)}${inp("province", "จังหวัด", M.province)}${inp("at", "สอบสวนที่", M.at)}
    ${inp("accuser", "ผู้กล่าวหา (คดีระหว่าง)", M.accuser)}${inp("suspect", "ผู้ต้องหา (คดีระหว่าง)", M.suspect)}${inp("recorder", "ผู้สอบสวน / พิมพ์ / อ่าน", M.recorder, pick, "tdStaffL")}
    <label>ผู้จัดทำเอกสารแนบท้าย<input data-tm="maker.name" value="${esc(M.maker.name || "")}" placeholder="${pick}" list="tdStaffL" autocomplete="off"></label><label>ตำแหน่งผู้จัดทำ<input data-tm="maker.pos" value="${esc(M.maker.pos || "")}" placeholder="เติมให้เมื่อเลือกชื่อ"></label>
    <label>ตัวเลขในแบบพิมพ์<select data-tm="digits"><option value="thai"${M.digits !== "arabic" ? " selected" : ""}>เลขไทย</option><option value="arabic"${M.digits === "arabic" ? " selected" : ""}>เลขอารบิก</option></select></label></div>
    <div class="tdlist"><b>พนักงานสอบสวน (ลงชื่อทุกเอกสาร) ${typeof infoI === "function" ? infoI("เลือกชื่อจากรายชื่อกำลังพลของหน่วย — ระบบเติมตำแหน่งให้ · ไม่มีชื่อ = พิมพ์ยศ ชื่อ สกุล และตำแหน่งเอง ระบบจำไว้ในเครื่องนี้ให้เลือกครั้งต่อไป · ค่าที่ระบบเติมให้ล่วงหน้าแก้ได้ทุกช่อง ตรวจก่อนพิมพ์") : ""}</b>${M.invs.map((x, i) => row("invs", i, x, [["name", pick, 2, "tdStaffL"], ["pos", "ตำแหน่ง (เติมให้เมื่อเลือกชื่อ)", 2]])).join("")}<button class="chip" data-tla="invs">${IC("plus", 13)} เพิ่มพนักงานสอบสวน</button></div>
    <div class="tdlist"><b>ผู้ลงลายมือชื่ออื่น</b>${M.others.map((x, i) => { const r = tdRoleOf(x.role); return row("others", i, x, [["role", "ฐานะ", 1.2, "tdRoleL"], ["name", /สอบสวน/.test(x.role || "") ? pick : "ชื่อ สกุล", 2, "tdStaffL"], ["pos", r ? r[2] : "ตำแหน่ง (ถ้ามี)", 1.6]]); }).join("")}
      <span class="tdadd">${TD_ROLES.map((r) => `<button class="chip" data-tla="others" data-tlr="${esc(r[0])}">${IC("plus", 13)} ${esc(r[0])}</button>`).join("")}</span></div>`;
}
/* คำถาม + แนวคำตอบ (แก้ได้ / ปุ่มคำตอบด่วน) */
function tdQRow(c, r, i) {
  const sw = c.pk.startsWith("s:") ? "s" : "w", x = tdQStore(c.P, c.name)[tdQK(r.q)], m = x ? x.m : "g", a = tdAns(c, r);
  return `<div class="tdq${tdNeed(a) ? " need" : ""}" data-qi="${i}"><div class="tdqq"><b>${i + 1}.</b> ${esc(r.q)}${r.ref ? ` <small class="muted">· ${esc(r.ref)}</small>` : ""}</div>
    <div class="tdqc">${TD_QS[sw].map(([k, l]) => `<button class="tdqb${m === k ? " on" : ""}" data-qk="${k}">${l}</button>`).join("")}<span class="tdqe"${m === "e" ? "" : " hidden"}>${IC("edit", 12)} แก้เอง</span></div>
    <textarea data-qa="${i}" rows="${Math.min(6, Math.max(2, Math.ceil(a.length / 95)))}" placeholder="(เว้นว่าง)">${esc(a)}</textarea></div>`;
}
const tdQSum = (c) => { const n = c.QA.filter((r) => tdNeed(tdAns(c, r))).length, e = c.QA.filter((r) => { const x = tdQStore(c.P, c.name)[tdQK(r.q)]; return x && x.m && x.m !== "g"; }).length;
  return `${c.QA.length} ข้อ · ต้องเติม / เลือกคำ ${n} ข้อ${e ? ` · ปรับแล้ว ${e} ข้อ` : ""}`; };
function tdQAHTML(c) {
  const isS = c.pk.startsWith("s:"), st = c.P.st || "d", am = tdAm(c.P);
  return `<div class="tdqtop">${isS ? `<span class="tdst" title="แนวการให้การของผู้ต้องหา — เปลี่ยนแนวคำตอบทุกข้อที่ยังไม่ได้ปรับเอง">${TD_ST.map(([k, l]) => `<button class="${st === k ? "on" : ""}" data-tdst="${k}">${l}</button>`).join("")}</span>` : ""}
    <label class="tdam">ในไฟล์ Word<select id="tdAm"><option value="g"${am === "g" ? " selected" : ""}>ใส่แนวคำตอบ</option><option value="dots"${am === "dots" ? " selected" : ""}>จุดไข่ปลา (เขียนเอง)</option><option value="blank"${am === "blank" ? " selected" : ""}>เว้นว่าง</option></select></label>
    <small class="muted tdqn">${tdQSum(c)}</small>${ibx("reset", "คืนแนวคำตอบตั้งต้นทุกข้อ", 'data-tdqr="1"')}${infoI("แนวคำตอบสร้างอัตโนมัติจากคลังแนวการสอบสวน (แม่แบบรายคำถาม) และข้อมูลจริงในระบบ — เลขบัญชี ยอดเงิน จำนวนครั้ง เลขเอกสารแนบท้าย ; ……… = ส่วนที่ต้องฟังจากผู้ให้ถ้อยคำ ; \"ก / ข\" = ลบคำที่ไม่ใช่ ; กดปุ่มคำตอบด่วนแทนการพิมพ์ หรือแก้ในช่องได้ทันที (จำไว้ในเครื่องนี้ แยกรายผู้ให้ถ้อยคำ) ; ผู้ต้องหาเลือกแนวการให้การด้านบนครั้งเดียว ทุกข้อเปลี่ยนตาม ; ข้อที่มีกรอบเหลือง = ยังมีช่องต้องเติม / คำให้เลือก ; แนวคำตอบเป็นร่างเพื่อลดการพิมพ์ ไม่ใช่คำให้การ — พนักงานสอบสวนต้องแก้ให้ตรงกับถ้อยคำจริงของผู้ให้ถ้อยคำทุกข้อก่อนอ่านให้ฟังและลงลายมือชื่อ")}</div>
    <div class="tdqs">${c.QA.map((r, i) => tdQRow(c, r, i)).join("")}</div>`;
}
function tdOpen(pk, o = {}) {
  const P0 = tdPersonas(); if (!P0.length) return toast("ยังไม่มีชุดความรู้แนวการสอบปากคำในข้อมูลชุดนี้");
  let cur = pk && P0.some((x) => x.pk === pk) ? pk : TD.cur && P0.some((x) => x.pk === TD.cur) ? TD.cur : P0[0].pk;
  const W = o.W || null;
  let C = null, qOpen = !!o.qOpen;
  const opts = () => [...new Set(P0.map((x) => x.grp))].map((g) => `<optgroup label="${esc(g)}">${P0.filter((x) => x.grp === g).map((x) => `<option value="${x.pk}"${x.pk === cur ? " selected" : ""}>${esc(x.label)}</option>`).join("")}</optgroup>`).join("");
  const kinds = [["suspect", "ผู้ต้องหา (ส ๕๖-๕)"], ["witness", "พยาน (ส ๕๖-๔)"], ["accuser", "ผู้กล่าวหา / ผู้เสียหาย (ส ๕๖-๔)"], ["informant", "ผู้ให้ถ้อยคำ (ส ๕๖-๔)"]];
  const draw = () => {
    TD.cur = cur; tdSave();
    const box0 = $("#modalBox"), y0 = box0 ? box0.scrollTop : 0;
    const c = (C = tdCtx(cur, W)), P = c.P, isS = cur.startsWith("s:"), rows = c.A.reduce((t, a) => t + a.tables.reduce((u, x) => u + x.rows.length, 0), 0), tf = DB.tform || {};
    $("#modalBox").innerHTML = `<h3>${IC("edit", 18)} ร่างคำให้การ + เอกสารแนบท้าย ${infoI(`แบบพิมพ์บันทึกคำให้การ (ส ๕๖-๔ / ส ๕๖-๕) จากโปรแกรมต้นทาง${tf.ver ? ` รุ่น ${tf.ver.slice(0, 8)} · ซิงก์ ${dTh(tf.synced)} ${String(tf.synced || "").slice(11, 16)} น. (ตรวจอัปเดตทุกเที่ยงคืน มีแจ้งเตือนที่กระดิ่ง)` : " (ยังไม่มีในข้อมูลชุดนี้)"} ; ข้อมูลคดี / ผู้ลงชื่อ / ประเด็นที่ตัด เก็บในเครื่องนี้และใช้ร่วมกันทั้งหน้าแนวการสอบปากคำและชุดข้อมูลสอบปากคำ`)}</h3>
      <div class="tdtop"><label>ผู้ให้ถ้อยคำ (ชุดคำถาม)<select id="tdP">${opts()}</select></label>
        <label>ชื่อ-สกุลผู้ให้ถ้อยคำ<input id="tdN" value="${esc(c.name)}" placeholder="ชื่อ สกุล"></label>
        <label>แบบพิมพ์ / ฐานะ<select id="tdKd">${kinds.map(([k, l]) => `<option value="${k}"${k === c.kind ? " selected" : ""}>${l}</option>`).join("")}</select></label>
        <label>ฐานะในหัวแบบพิมพ์<input id="tdRa" value="${esc(c.roleAs)}" placeholder="เช่น พยาน / ผู้เสียหาย"></label>
        <label>วันที่สอบ<input type="date" id="tdD" value="${esc(P.date || "")}"></label><label>เวลา<input type="time" id="tdT" value="${esc(P.time || "")}"></label></div>
      ${W ? `<p class="muted tdsrc">${IC("flow", 14)} รวมตารางเส้นเงินจากหน้าวิเคราะห์: ${esc(W.desc)}</p>` : `<p class="muted tdsrc">${IC("warn", 14)} ยังไม่ได้แนบตารางเส้นเงินของผู้ให้ถ้อยคำ — <button class="chip" data-tdana="1">${IC("route", 13)} ไปหน้าวิเคราะห์ (ชุดข้อมูลสอบปากคำ)</button></p>`}
      ${window.linkStrip ? linkStrip("qk") : ""}
      ${tdExHTML(cur)}
      ${accd("ข้อมูลคดีและผู้ลงลายมือชื่อ", `${esc(tdCaseNo(c.M))} · พนักงานสอบสวน ${c.M.invs.filter((v) => v.name).length || "-"} คน`, tdMetaHTML(), !TD.meta.caseNo)}
      ${isS ? accd("ข้อเท็จจริงที่แจ้งให้ผู้ต้องหาทราบ / ข้อหา", tdChargeText(cur) ? "ข้อหาตามประเด็นที่ใส่" : "ทุกข้อหาถูกตัด", `<label>ข้อเท็จจริงเกี่ยวกับการกระทำที่กล่าวหา (ว่าง = ให้พนักงานสอบสวนบรรยายในไฟล์)<textarea id="tdF" rows="4">${esc(P.facts || "")}</textarea></label><p class="muted">ข้อหาในแบบพิมพ์: ${esc(tdChargeText(cur) || "-")}</p>`, false) : ""}
      ${accd(`${IC("list", 15)} คำถาม · แนวคำตอบอัตโนมัติ`, `<span class="tdqsum">${tdQSum(c)}</span>`, tdQAHTML(c), qOpen, "tdqd")}
      <div class="wpstat"><span>คำถาม <b>${c.QA.length}</b> ข้อ</span><span>เอกสารแนบท้าย <b>${c.A.length}</b> ฉบับ</span><span>ตาราง <b>${fmt0(rows)}</b> แถว</span>
        <span class="tdans">คำตอบในไฟล์: <b>${{ g: "แนวคำตอบ", dots: "จุดไข่ปลา", blank: "เว้นว่าง" }[tdAm(P)]}</b></span></div>
      <div class="wpgo">
        <button class="wpopt" data-tdx="st">${IC("doc", 22)}<b>ร่างคำให้การ (แบบพิมพ์ตำรวจ)</b><small>${esc(kinds.find((k) => k[0] === c.kind)[1])} · ถาม-ตอบ ${c.QA.length} ข้อ · ลงชื่อท้ายทุกแผ่น — ไฟล์ Word แยก</small></button>
        <button class="wpopt" data-tdx="pv"${c.A.length ? "" : " disabled"}>${IC("print", 22)}<b>เอกสารแนบท้าย — ดูตัวอย่าง / สั่งพิมพ์</b><small>${c.A.length ? `${c.A.length} ฉบับ หัวกระดาษบอกคดี ผู้ให้ถ้อยคำ วันเวลาจัดทำ ชื่อตาราง + ช่องลงลายมือชื่อ` : "ไม่มีเอกสารแนบท้าย"}</small></button>
        <button class="wpopt" data-tdx="ax"${c.A.length ? "" : " disabled"}>${IC("doc", 22)}<b>เอกสารแนบท้าย (Word)</b><small>ฉบับละ section · แผ่นที่ n/N แยกฉบับ · ครบทุกแถว</small></button>
        <button class="wpopt" data-tdx="qw">${IC("list", 22)}<b>ตารางประเด็นคำถาม (Word)</b><small>ข้อเท็จจริง / คำถาม / เพื่อพิสูจน์ / ช่องบันทึกคำตอบ + องค์ประกอบที่ใส่</small></button>
      </div>
      <div class="modal-foot">${!o.fromGuide && !cur.startsWith("g:") ? `<button class="btn o" data-tdg="1">${IC("users", 15)} แนวการสอบปากคำ</button>` : ""}<button class="btn o" data-tdx="all">ส่งออกทั้งชุด</button><button class="btn" data-tdc0="1">ปิด</button></div>`;
    if (box0) box0.scrollTop = y0;
  };
  openModal("", "wide"); draw();
  const box = $("#modalBox");
  box.addEventListener("toggle", (e) => { if (e.target.classList && e.target.classList.contains("tdqd")) qOpen = e.target.open; }, true);
  const qSync = (row, i) => {                                            // วาดเฉพาะแถวคำถามที่เปลี่ยน (ไม่วาดทั้งหน้าต่าง — ตำแหน่งเลื่อน / เคอร์เซอร์คงเดิม)
    const r = C.QA[i], a = tdAns(C, r), x = tdQStore(C.P, C.name)[tdQK(r.q)], m = x ? x.m : "g", ta = row.querySelector("textarea");
    if (document.activeElement !== ta) ta.value = a;
    row.classList.toggle("need", tdNeed(a)); row.querySelectorAll(".tdqb").forEach((b) => b.classList.toggle("on", b.dataset.qk === m));
    row.querySelector(".tdqe").hidden = m !== "e";
    box.querySelectorAll(".tdqn, .tdqsum").forEach((s) => (s.textContent = tdQSum(C)));
  };
  const setM = (k, v) => { if (k.startsWith("maker.")) { TD.meta.maker = { ...tdMeta().maker, [k.slice(6)]: v }; } else TD.meta[k] = v; tdSave(); };
  box.oninput = (e) => {
    const t = e.target, P = tdPer(cur);
    if (t.dataset.tm) setM(t.dataset.tm, t.value);
    else if (t.dataset.tf) { const L = t.closest("[data-tl]"), k = L.dataset.tl, i = +L.dataset.ti, arr = (TD.meta[k] = tdMeta()[k].map((x) => ({ ...x }))); arr[i][t.dataset.tf] = t.type === "checkbox" ? t.checked : t.value; tdSave(); }
    else if (t.id === "tdN") { P.name = t.value; if (C) C.name = t.value; } else if (t.id === "tdRa") P.roleAs = t.value; else if (t.id === "tdD") P.date = t.value; else if (t.id === "tdT") P.time = t.value; else if (t.id === "tdF") P.facts = t.value;
    else if (t.dataset.qa != null) { const i = +t.dataset.qa, r = C.QA[i]; tdQStore(P, C.name)[tdQK(r.q)] = { m: "e", t: t.value }; tdSave(); return qSync(t.closest(".tdq"), i); }
    tdSave();
  };
  box.onchange = (e) => { const t = e.target, P = tdPer(cur);
    if (t.id === "tdAm") { P.am = t.value; delete P.ans; tdSave(); return draw(); }
    if (t.id === "tdP") { cur = t.value; draw(); }
    else if (t.id === "tdKd") { P.kind = t.value; P.roleAs = ""; draw(); }
    else if (t.dataset.tm === "digits" || t.type === "checkbox") box.oninput(e);
    else if (t.dataset.tf === "name" || t.dataset.tf === "role" || t.dataset.tm === "maker.name" || t.dataset.tm === "recorder") {   // เลือกชื่อจากรายชื่อ = เติมตำแหน่งให้ (ไม่ทับตำแหน่งที่พิมพ์เอง) ; เลือกฐานะ = ตั้งร่วมฟังตามฐานะ
      const x = tdStaffOf(t.value);
      if (t.dataset.tm === "maker.name") { const p = box.querySelector('[data-tm="maker.pos"]'); if (x && x.pos && p && !p.value.trim()) { p.value = x.pos; TD.meta.maker = { ...tdMeta().maker, pos: x.pos }; } }
      else if (t.dataset.tf) { const R = t.closest("[data-tl]"), k = R.dataset.tl, i = +R.dataset.ti, arr = (TD.meta[k] = tdMeta()[k].map((y) => ({ ...y }))), p = R.querySelector('[data-tf="pos"]');
        if (t.dataset.tf === "name" && k === "invs" && i === 0) { const rc = box.querySelector('[data-tm="recorder"]'); if (rc && !rc.value.trim() && TD.meta.recorder == null) rc.value = t.value; }   // ผู้สอบสวน / พิมพ์ / อ่าน = พนักงานสอบสวนคนแรก (แก้ได้)
        if (t.dataset.tf === "name" && x) { if (x.pos && p && (!p.value.trim() || p.value.trim() === TD_INV)) { p.value = x.pos; arr[i].pos = x.pos; } const ro = R.querySelector('[data-tf="role"]'); if (x.own && x.role && ro && (!ro.value.trim() || ro.value.trim() === "พยาน") && k === "others") { ro.value = x.role; arr[i].role = x.role; } }
        if (t.dataset.tf === "role") { const r = tdRoleOf(t.value), c = R.querySelector('[data-tf="att"]'); if (r && c) { c.checked = !!r[1]; arr[i].att = !!r[1]; } if (r && p) p.placeholder = r[2]; } }
      tdSave(); tdLearn(); } };
  box.onclick = async (e) => {
    if (tdExClick(e, cur)) { draw(); if (o.onEx) o.onEx(); return; }
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset, P = tdPer(cur);
    if (d.qk) { const row = b.closest(".tdq"), i = +row.dataset.qi, k = tdQK(C.QA[i].q), Q = tdQStore(P, C.name); if (d.qk === "g") delete Q[k]; else Q[k] = { m: d.qk }; tdSave(); return qSync(row, i); }
    if (d.tdst) { P.st = d.tdst; tdSave(); qOpen = true; return draw(); }
    if (d.tdqr) { if (Object.keys(tdQStore(P, C.name)).length && !confirm("คืนแนวคำตอบตั้งต้นทุกข้อ (คำตอบที่แก้เอง / กดปุ่มไว้จะหาย)?")) return; P.qaN[tdNs(C.name) || "_"] = {}; tdSave(); qOpen = true; return draw(); }
    if (d.tla) { TD.meta[d.tla] = [...tdMeta()[d.tla], d.tla === "invs" ? { name: "", pos: TD_INV } : { name: "", role: d.tlr || "พยาน", pos: "", att: !!(tdRoleOf(d.tlr) && tdRoleOf(d.tlr)[1]) }]; tdSave(); draw(); return; }
    if (d.tld) { const a = tdMeta()[d.tld].slice(); a.splice(+d.ti, 1); TD.meta[d.tld] = a; tdSave(); draw(); return; }
    if (d.tdc0) return closeModal();
    if (d.tdg) { closeModal(); if (typeof IQT !== "undefined") IQT = cur; if (typeof ISV !== "undefined") ISV = "qk"; return go("iss"); }
    if (d.tdana) { closeModal(); return tdToAna(cur); }
    const c = tdCtx(cur, W);
    if (d.tdx === "st") return tdStatement(c);
    if (d.tdx === "pv") return tdPreview(c);
    if (d.tdx === "ax") return tdAnnexDocx(c);
    if (d.tdx === "qw") return tdQWord(c);
    if (d.tdx === "all") { await tdStatement(c); await new Promise((r) => setTimeout(r, 450)); if (c.A.length) { await tdAnnexDocx(c); await new Promise((r) => setTimeout(r, 450)); } tdQWord(c); }
  };
}
/* ไปหน้าวิเคราะห์ด้วยบัญชีของผู้ต้องหา แล้วเปิดชุดข้อมูลสอบปากคำ (ผู้ให้ถ้อยคำเดิม) */
function tdToAna(pk) {
  TD.cur = pk; TD.hint = { pk, t: Date.now() }; tdSave();
  if (pk.startsWith("s:")) {
    const A = new Set(((DB.formal.suspects[pk.slice(2)] || {}).accounts || []).map((a) => dg(a.acc)).filter(Boolean)), idx = DB.accounts.map((a, i) => (A.has(dg(a.acc)) ? i : -1)).filter((i) => i >= 0);
    if (!idx.length) { toast("ยังไม่มี statement ของบัญชีผู้ต้องหารายนี้ในระบบ — ค้นหาชื่อในหน้าวิเคราะห์แทน"); return go("ana"); }
    anaGo({ accs: idx });
    let n = 0; const t = setInterval(() => { const b = document.querySelector("[data-wp]"); if (b || ++n > 30) { clearInterval(t); if (b) b.click(); } }, 150);
    return;
  }
  go("ana"); toast("ค้นหาชื่อ / เลือกบัญชีของผู้ให้ถ้อยคำ แล้วกดไอคอนชุดข้อมูลสอบปากคำ — ระบบจำผู้ให้ถ้อยคำที่เลือกไว้");
}
