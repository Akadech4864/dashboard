/* หน้าต่าง เตรียมเอกสารสอบปากคำก่อนส่งออก (ผู้ใช้สั่ง 13 ธ.ค. 69 "ก่อนกด Export ให้สามารถเลือก/แก้ไขชื่อ ผู้ให้ถ้อยคำ วันที่ ชื่อ พงส. (เลือกตามรายชื่อ ตำแหน่งขึ้นอัตโนมัติ
   และเพิ่มเติมแก้ไขชื่อ ยศ ตำแหน่งได้ … ให้มี Pop up เตือนว่าจะบันทึกทับข้อมูลส่วนบุคคลหรือไม่) ผู้ร่วมเข้าฟังการสอบสวน (ทนายความ, อื่นๆ) เลขคดี")
   dxOpen([{u, k, n, t, task}], i, {d, t}) : เอกสารของบุคคลเดียวกัน (k 0 ร่างคำให้การ ส ๕๖ · 1 ประเด็นคำถาม · 2 เอกสารแนบท้าย) ; i = ฉบับที่กด
   - อ่านไฟล์ Word ฉบับล่าสุดจาก Drive ในเบราว์เซอร์ แล้วแก้เฉพาะช่องที่กรอก — คำตอบ / ข้อความที่พิมพ์ไว้ในไฟล์ไม่เปลี่ยน ไม่แก้ไฟล์ใน Drive
   - PDF : ส่งสำเนาที่กรอกแล้วขึ้น Drive ของคดีเป็นไฟล์ชั่วคราว 1 ไฟล์ต่อเครื่อง (แทนที่ทุกครั้ง ไม่ลงชีต) ให้ Google แปลง ; ฟอนต์ TH SarabunPSK → Sarabun (ความกว้างเท่ากัน)
   - รายชื่อ พงส. = tdStaff() (กำลังพลของหน่วย + ชื่อที่เคยพิมพ์) ; แก้แล้วบันทึกทับ = แชร์ทั้งทีมผ่านแท็บกลางในชีต (tdoc.js tdStaffPush) ใช้ร่วมกับร่างคำให้การของเว็บ
   ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
(() => {
  const E = (s) => esc(String(s ?? "")), WN = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const KN = ["ร่างคำให้การ", "ประเด็นคำถาม", "เอกสารแนบท้าย"], DOT = /[.…]{3,}|…/, DS = "…………………………………………";
  const ns = (s) => String(s || "").replace(/\s+/g, ""), TH = (s) => String(s).replace(/\d/g, (d) => "๐๑๒๓๔๕๖๗๘๙"[d]);
  const MO = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
  const ROLES = ["ผู้ให้ถ้อยคำ", "พยาน", "ผู้กล่าวหา", "ผู้เสียหาย", "ผู้ต้องหา"], ATT = ["ทนายความ", "ผู้ไว้วางใจ", "ล่าม", "นักจิตวิทยา", "พนักงานอัยการ", "ผู้ปกครอง", "ผู้ร่วมฟัง"], CIV = /^(นาย|นาง|นางสาว|น\.ส\.|ด\.ช\.|ด\.ญ\.)$/;
  const full = (p) => [p.pre, p.nm].map((x) => String(x || "").trim()).filter(Boolean).join(CIV.test(String(p.pre || "").trim()) ? "" : " ");
  const cut = (s) => { const x = sigSplit(s); return { pre: x.rk, nm: x.nm }; };
  const AINO = new Set(); let DONE = [];   /* ไฟล์ที่ทำเสร็จในหน้านี้ [ชื่อ, blob, ชนิด] → ปุ่มเปิดไฟล์รายฉบับ (ผู้ใช้สั่ง 16 ธ.ค. 69) */   /* คนที่ผู้ใช้เลือก สร้างไฟล์เลย ไม่ทบทวน (ไม่เตือนซ้ำในหน้านี้) */
  let V = null, D = [], PICK = new Set(), KEY = "", BUSY = 0, PK = -1, HINT = "", SC = { camps: null, rels: null, add: 0, q: "", t: "" };

  /* ---------- zip ---------- */
  async function unzip(buf) {
    const dv = new DataView(buf), td = new TextDecoder(); let p = dv.byteLength - 22;
    while (p >= 0 && dv.getUint32(p, true) !== 0x06054b50) p--;
    if (p < 0) throw new Error("ไฟล์ใน Drive ไม่ใช่ไฟล์ Word");
    const n = dv.getUint16(p + 10, true), out = []; let q = dv.getUint32(p + 16, true);
    for (let i = 0; i < n; i++) {
      const m = dv.getUint16(q + 10, true), cs = dv.getUint32(q + 20, true), fl = dv.getUint16(q + 28, true), off = dv.getUint32(q + 42, true), nm = td.decode(new Uint8Array(buf, q + 46, fl));
      q += 46 + fl + dv.getUint16(q + 30, true) + dv.getUint16(q + 32, true); if (/\/$/.test(nm)) continue;
      const raw = new Uint8Array(buf, off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), cs);
      out.push([nm, m === 0 ? raw.slice() : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer())]);
    }
    return out;
  }
  const gid = (u) => (String(u).match(/\/d\/([\w-]{20,})/) || String(u).match(/[?&]id=([\w-]{20,})/) || [])[1] || "", CF = new Map();
  async function load(x) {                                               // อ่านไฟล์ล่าสุดจาก Drive (ไฟล์เดียวกันภายใน 1 นาทีใช้ซ้ำ) ; ที่อยู่ export?format=docx คืนไฟล์ Word ตัวจริง และเบราว์เซอร์อ่านได้ — ที่อยู่ดาวน์โหลดของ Drive เบราว์เซอร์ถูกกัน
    const id = gid(x.u), c = CF.get(id); if (c && Date.now() - c.t < 60000) return c.b; let r;
    let st = "เครือข่าย";   /* ลองซ้ำ 4 รอบ (ผู้ใช้แจ้ง 16 ธ.ค. 69 "ดาวน์โหลดไฟล์จาก Drive ไม่ได้ (432)" — Google ตอบ 432 / 429 ชั่วคราวกับไฟล์ที่เพิ่งขึ้น / เรียกถี่) */
    for (let k = 0; k < 4; k++) { try { r = await fetch(`https://docs.google.com/document/d/${id}/export?format=docx`, { cache: "no-store" }); if (r.ok) break; st = String(r.status); } catch (e) { st = "เครือข่าย"; r = null; } if (k < 3) await new Promise((z) => setTimeout(z, 1500 * (k + 1))); }
    if (!r || !r.ok) throw new Error(`ดาวน์โหลดไฟล์จาก Drive ไม่ได้ (${st})`);
    const b = await r.arrayBuffer(); CF.set(id, { t: Date.now(), b }); return b;
  }

  /* ---------- XML ---------- */
  const el = (n, name) => [...n.getElementsByTagNameNS(WN, name)], kid = (n, name) => [...n.children].find((c) => c.localName === name && c.namespaceURI === WN), zs = (s) => String(s).replace(/[\u200B\u200D]/g, "");
  const txt = (p) => { let t = ""; const w = (e) => { for (const c of e.children) { if (c.localName === "Fallback") continue; if (c.namespaceURI === WN) { if (c.localName === "t") { t += c.textContent; continue; } if (c.localName === "tab" && e.localName === "r") { t += "\t"; continue; } } w(c); } }; w(p); return zs(t); };
  const zw = (s) => { try { return [...new Intl.Segmenter("th", { granularity: "word" }).segment(String(s))].map((x) => x.segment).join("​").replace(/​(?=[\s)\].,/])/g, "").replace(/([\s([])​/g, "$1"); } catch (e) { return s; } };
  const sp = (t) => t.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve");
  function setT(p, s) {
    const T = el(p, "t"), d = p.ownerDocument;
    if (!T.length) { const r = d.createElementNS(WN, "w:r"), pr = kid(p, "pPr"), rp = pr && kid(pr, "rPr"); if (rp) r.appendChild(rp.cloneNode(true)); const t = d.createElementNS(WN, "w:t"); r.appendChild(t); p.appendChild(r); T.push(t); }
    T[0].textContent = s; sp(T[0]); T.slice(1).forEach((t) => (t.textContent = ""));
  }
  const parse = (b) => new DOMParser().parseFromString(new TextDecoder().decode(b), "application/xml");
  const ser = (d) => new TextEncoder().encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + new XMLSerializer().serializeToString(d).replace(/^<\?xml[^>]*\?>\s*/, ""));

  /* ---------- ข้อความจากค่าที่กรอก ---------- */
  const dP = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? { d: +m[3], m: MO[+m[2] - 1], y: +m[1] + 543 } : null; };
  const dTxt = () => (V.w.date ? tdDTh(V.w.date) + (V.w.time ? ` เวลา ${V.w.time.replace(":", ".")} น.` : "") : "");
  const invs = () => V.invs.filter((v) => v.nm).map((v) => ({ name: full(v), pos: v.pos, phone: v.phone || "" }));
  const atts = () => V.att.filter((a) => a.nm || a.role).map((a) => ({ role: a.role || "ผู้ร่วมฟัง", name: String(a.nm || "").trim(), note: a.note || "" }));
  const caseNo = () => (V.c.caseNo ? tdCaseNo({ caseNo: V.c.caseNo }) : ""), maker = () => (V.c.mkNm ? full({ pre: V.c.mkPre, nm: V.c.mkNm }) : ""), rank = (n) => (String(n || "").trim().match(/^((?:[ก-๙]+\.)+)/) || [])[1] || "";

  /* ---------- ร่างคำให้การ (แบบพิมพ์ ส ๕๖) ----------
     วิธีหลัก : อ่านทุกช่อง + ทุกคำถามคำตอบจากไฟล์ใน Drive แล้วจัดหน้าใหม่ด้วยแบบพิมพ์ชุดเดียวกับที่สร้าง (tdForm) — เพิ่มผู้ลงชื่อ / คำตอบยาวขึ้น หน้าไม่ล้น ช่องลงชื่ออยู่ท้ายหน้าถูกที่
     ไฟล์ที่มีสิ่งที่แบบพิมพ์ไม่มี (ภาพ ตาราง ติดตามการแก้ไข) หรือโครงต่างไป = วิธีสำรอง formPatch : แก้เฉพาะช่อง ไม่จัดหน้าใหม่ */
  const FK = ["age", "race", "nationality", "religion", "occupation", "houseNo", "moo", "tambon", "amphoe", "changwat", "headman", "kamnan", "father", "mother"]; let FMAP = null;
  const cnt = (d) => ["tbl", "pict", "drawing", "ins", "del", "commentReference"].map((k) => el(d, k).length).join();   // จำนวนตาราง / ภาพ / การแก้ไขที่ติดตาม ต้องเท่าแบบพิมพ์เปล่า
  async function fmap(X) {                                               // ตำแหน่งย่อหน้าของแต่ละช่องในตารางหัว : สร้างแบบพิมพ์เปล่าด้วยค่าที่จำได้ แล้วดูว่าอยู่ย่อหน้าที่เท่าไร
    if (FMAP) return FMAP; const g = (k) => "§" + k + "§", pr = { name: g("name") }; FK.forEach((k) => (pr[k] = g(k)));
    const o = X.build({ oneSide: perOn(), kind: "witness", station: g("station"), khet: g("khet"), province: g("province"), day: g("day"), month: g("month"), yearBE: "§y", roleAs: g("roleAs"), accuser: g("accuser"), suspect: g("suspect"), at: g("at"), investigators: [{ name: g("before") }], person: pr, relation: g("relation"), qa: [{ q: "q", a: "a" }] }, "x"), dx = parse(new TextEncoder().encode(String(o.blobs.find((b) => b.name === "word/document.xml").data))), T = el(dx, "p").map((p) => txt(p).trim());
    const m = {}; T.forEach((t, i) => { const k = (t.match(/^§(\w+)§$/) || [])[1]; if (k && m[k] == null) m[k] = i; if (t === "§y") m.y = i; if (k === "name") m.name = i; }); m.q = T.findIndex((t) => /^ถาม\t/.test(t)); return (FMAP = { m, n: cnt(dx) });
  }
  const glue = (a, b) => { if (!a) return b; const j = a + b; try { let n = 0; for (const x of new Intl.Segmenter("th", { granularity: "word" }).segment(j)) { if (n === a.length) return a + " " + b; n += x.segment.length; if (n > a.length) break; } return j; } catch (e) { return a + " " + b; } };   // ประโยคที่แบบพิมพ์ตัดข้ามหน้า : ตัดกลางคำ = ต่อติดกัน ตัดที่ช่องว่าง = คืนช่องว่าง
  async function formRead(F, X) {
    const doc = parse(F.get("word/document.xml")), { m, n } = await fmap(X), P = el(doc, "p"), T = P.map(txt), q0 = T.findIndex((t) => /^ถาม\t/.test(t)), v = {};
    if (q0 !== m.q || cnt(doc) !== n) return null;
    Object.entries(m).forEach(([k, i]) => { if (k !== "q") v[k] = T[i].trim(); }); const ti = T.find((t) => /^บันทึกคำให้การของ/.test(t.trim())) || "", kind = ["witness", "informant"].find((k) => ns(X.kinds[k].title) === ns(ti)); if (!kind) return null;
    const qa = []; let last = null, closing = "", note = 0; const red = (p) => el(p, "color").some((c) => /^FF0000$/i.test(c.getAttributeNS(WN, "val") || ""));
    for (let i = q0; i < P.length; i++) { const t = T[i], s = t.trim(); if (!s || /^\(\s*ส\s*[๐-๙\d]+\s*[-–]\s*[๐-๙\d]+\s*\)$/.test(s)) continue; let x;   // (ส ๕๖ - ๔) = รหัสแบบพิมพ์
      if (closing) { if (/^ลงชื่อ/.test(s)) continue; return null; }                                         // มีข้อความหลังท้ายคำให้การ = จัดหน้าใหม่ไม่ได้
      if (/^\s*ลงชื่อ/.test(t) || /\s{2,}\S.*\s{2,}แผ่นที่\s*[๐-๙\d]+$/.test(s)) continue; if ((x = t.match(/^ถาม\t([\s\S]*)$/))) { last = { q: x[1].trim(), a: "", red: 0 }; qa.push(last); last.at = "q"; continue; }
      if ((x = t.match(/^ตอบ\t([\s\S]*)$/))) { if (!last) return null; last.at = "a"; last.a = last.a ? last.a + "\n\n" + x[1].trim() : x[1].trim(); if (red(P[i])) last.red = 1; continue; }
      if (/^\tอ่านให้ฟังแล้ว/.test(t)) { closing = s; continue; } if (/มีผู้ร่วมฟังการสอบปากคำ ได้แก่/.test(s)) { note = 1; continue; } if (!last) return null;
      const pp = kid(P[i], "pPr"), ind = pp && kid(pp, "ind"), nw = ind && ind.getAttributeNS(WN, "firstLine"); last[last.at] = !/^\t/.test(t) && nw && nw !== "0" ? last[last.at] + "\n\n" + s : glue(last[last.at], s); }
    return qa.length && closing ? { v, kind, qa, closing } : null;
  }
  /* คำถามในร่างคำให้การ (ผู้ใช้สั่ง 15 ธ.ค. 69 "ปรับคำถามทุกวันของทุกคนทุกครั้งที่มีการจะกดสร้างไฟล์ word") : ชุดล่าสุดของบุคคลนั้น = ทุกบัญชี + ข่าวถึงวันนี้ (qaset.js)
     ไฟล์ใน Drive ที่พิมพ์คำตอบแล้วเกินครึ่ง = สอบแล้ว ใช้คำถามตามไฟล์ ไม่แทรกคำถามใหม่ ; พิมพ์ไว้บางข้อ = คงข้อนั้นไว้ ที่เหลือใช้คำถามล่าสุด */
  /* เอกสารที่ผู้ให้ถ้อยคำนำมา (ผู้ใช้สั่ง 16 ธ.ค. 69 "เพิ่มฟังก์ชันแนบไฟล์เพิ่มเติม … จะได้ถามในส่วนนั้นที่นำมายื่นด้วย แล้วค่อยกดร่างคำให้การทีเดียว") : เก็บในหน่วยความจำของหน้าเท่านั้น ไม่ส่งขึ้นที่ใด ; มีไฟล์ = เพิ่มคำถามเรื่องเอกสารก่อนคำถามปิด + ส่งให้ AI อ่านเมื่อกดทบทวน */
  const DXF = new Map(), fOf = (n) => DXF.get(n) || [], fKind = (f) => (/^image\//.test(f.type) ? "img" : /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name) ? "pdf" : "doc");
  const DXP = new Map(), pOf = (n) => String(DXP.get(n) || "").trim();
  const fQ = (n) => { const F = fOf(n); if (!F.length) return null; return { t: "เอกสารที่ผู้ให้ถ้อยคำนำมาแสดง", q: `ท่านได้นำเอกสารหรือข้อมูลมาแสดงต่อพนักงานสอบสวน ${F.length} รายการ ได้แก่ ${F.map((f, i) => `(${i + 1}) ${f.kind === "link" ? `ลิงก์ ${f.note ? f.note + " " : ""}${f.url}` : f.name.replace(/\.[^.]+$/, "")}`).join(" ")} เอกสารแต่ละรายการคืออะไร ท่านได้มาจากที่ใด เมื่อใด เกี่ยวข้องกับเรื่องที่ให้การอย่างไร เป็นสำเนาหรือต้นฉบับ และท่านยินยอมมอบสำเนาให้พนักงานสอบสวนรวมไว้ในสำนวนหรือไม่`, a: "………", el: "", src: "ผู้ให้ถ้อยคำนำมาแสดงในวันสอบ (แนบไว้ในหน้าเตรียมเอกสาร) — ตรวจต้นฉบับ ลงชื่อรับรองสำเนา และระบุเป็นเอกสารประกอบคำให้การ", set: "doc" }; };
  const QN = () => !!(window.qaSet && typeof perOn === "function" && perOn()), qOf = (x) => { if (!QN() || !x) return null; if (x._q === undefined) { try { x._q = qaSet.forPerson(DB, x.n, Object.assign({ accs: x.accs, role: x.role }, scO())); } catch (e) { x._q = null; } if (x._q && window.ivAx) { try { x._q = Object.assign({}, x._q, { qa: ivAx(x.n, x._q.qa) }); } catch (e) { } } const fq = x._q && fQ(x.n); if (fq) { const Q = x._q.qa, i = Q.findIndex((q) => /ปิดการสอบ|ให้การเพิ่มเติม|ชักจูง|โกรธเคือง/.test(q.t || "")); x._q = Object.assign({}, x._q, { qa: Q.slice(0, i < 0 ? Q.length : i).concat([fq], i < 0 ? [] : Q.slice(i)) }); } } return x._q; };
  const qNew = (x, R) => (x && x.gen ? true : V.qm ? V.qm === "new" : !R || R.filter(qaSet.typed).length * 2 < R.length);
  const blank = (x) => { const M = tdMeta(), v = { name: x.n }; FK.forEach((k) => (v[k] = "")); return { v: Object.assign(v, { station: M.station, khet: M.khet, province: M.province, day: "", month: "", y: "", roleAs: /กำหนด/.test((qOf(x) || {}).roleAs || "") || !(qOf(x) || {}).code ? "ผู้ให้ถ้อยคำ" : (qOf(x) || {}).roleAs || "พยาน", accuser: M.accuser, suspect: M.suspect, at: M.at, before: "", relation: "" }), kind: "witness", qa: [] }; };
  async function form(F, x) {
    let X = null, R = null; try { X = await tdForm(); R = x && x.gen ? blank(x) : await formRead(F, X); } catch (e) { R = null; } window.dxTest.way = R ? "จัดหน้าใหม่" : "แก้เฉพาะช่อง"; if (!R) return formPatch(F);
    const Q = qOf(x); window.dxTest.q = "ตามไฟล์"; if (Q && qNew(x, R.qa)) { const K = qaSet.keep(Q.qa, R.qa); R.qa = K.qa; window.dxTest.q = `ล่าสุด ${K.qa.length} ข้อ (คงคำตอบเดิม ${K.typed})`; }
    if (x && x._ov) { R.qa = x._ov.map((q) => ({ q: q.q, a: q.a, red: false })); window.dxTest.q = `จากห้องสอบปากคำ ${R.qa.length} ข้อ`; }
    const v = R.v, d = dP(V.w.date), I = invs(), pr = { name: V.w.nm ? full(V.w) : v.name }; FK.forEach((k) => (pr[k] = v[k] || "")); const bf = v.before.split(/\s{2,}/);
    const o = X.build({ oneSide: perOn(), kind: R.kind, station: v.station, khet: v.khet, province: v.province, day: d ? d.d : v.day, month: d ? d.m : v.month, yearBE: d ? d.y : v.y, roleAs: V.w.role || v.roleAs, accuser: V.c.accuser || v.accuser, suspect: V.c.suspect || v.suspect, at: V.c.at || v.at, investigators: I.length ? I : v.before ? [{ name: bf[0], pos: bf.slice(1).join(" ") }] : [], recorder: I.length ? I[0].name : "", person: pr, relation: v.relation, attendees: atts().map((a) => ({ name: [a.name || "……………………", a.note].filter(Boolean).join(" "), role: a.role })), qa: R.qa.map((q) => ({ q: q.q, a: q.a })), ...(R.closing ? { closing: R.closing } : {}) }, "x");
    let k = -1; F.clear(); for (const b of o.blobs) { let x = b.data; if (/\.xml$/.test(b.name) && typeof x === "string") { x = x.replace(/TH Sarabun ?IT[9๙]/g, "TH SarabunPSK"); if (b.name === "word/document.xml") x = x.replace(/<w:p[ >](?:(?!<\/w:p>)[\s\S])*?<\/w:p>/g, (p) => (/<w:t xml:space="preserve">ตอบ<\/w:t>/.test(p) ? (R.qa[++k] && R.qa[k].red ? tdRedAns(p) : p) : p)).replace(/([A-Za-z]-?)([๐-๙]+)/g, (m, a, n) => a + n.replace(/[๐-๙]/g, (c) => String(c.charCodeAt(0) - 0x0e50))); }
      F.set(b.name, typeof x === "string" ? new TextEncoder().encode(x) : new Uint8Array(x)); }
  }
  function formPatch(F) {
    const doc = parse(F.get("word/document.xml")), P = el(doc, "p"), T = P.map((p) => txt(p).trim());
    const at = (s, from) => { for (let i = Math.max(0, from || 0); i < T.length; i++) if (T[i] === s) return i; return -1; }, nx = (s, v, from) => { const i = at(s, from); if (i >= 0 && v && P[i + 1]) setT(P[i + 1], v); };
    const iN = at("ชื่อ"), old = iN >= 0 ? T[iN + 1] : "", iR = at("เป็น"), nm = V.w.nm ? full(V.w) : "", ab = rank(nm), d = dP(V.w.date), I = invs(), A = atts(), line = (v) => TH([v.name, v.pos].filter(Boolean).join("  "));
    if (nm) { const i = at("คำให้การของ"), j = at("วันที่"); if (i >= 0) setT(P[i + 1], ab); if (j > 0) setT(P[j - 1], ab ? nm.slice(ab.length).trim() : nm); nx("ชื่อ", nm); }
    if (d) { nx("วันที่", TH(d.d)); nx("เดือน", d.m); const i = T.findIndex((t) => /^พ\.ศ\.\s*(๒๕|25)$/.test(t)); if (i >= 0) setT(P[i + 1], TH(d.y % 100)); }
    if (iR >= 0 && V.w.role) setT(P[iR + 1], V.w.role);
    const i1 = at("ผู้กล่าวหา", iR + 2), i2 = at("ผู้ต้องหา", at("คดีระหว่าง"));
    if (i1 > 0 && V.c.accuser) setT(P[i1 - 1], V.c.accuser); if (i2 > 0 && V.c.suspect) setT(P[i2 - 1], V.c.suspect);
    if (I.length) { const i = at("ต่อหน้า"); if (i >= 0) { setT(P[i + 1], line(I[0]));
      if (I.length > 1) { let tr = P[i]; while (tr && tr.localName !== "tr") tr = tr.parentNode; let n = tr && tr.nextElementSibling; while (n && n.localName !== "tr") n = n.nextElementSibling;   // พงส. คนที่ 2 ขึ้นไป = แถวถัดไปของแบบพิมพ์
        const L = n ? el(n, "p") : [], z = L[L.length - 1], r0 = el(P[i + 1], "r")[0]; if (z) { if (!el(z, "r").length && r0) { const r = r0.cloneNode(true); el(r, "t").forEach((t) => (t.textContent = "")); z.appendChild(r); } setT(z, I.slice(1).map(line).join(" , ")); } } } }
    if (V.c.at) nx("สอบสวนที่", TH(V.c.at));
    P.forEach((p, i) => { const m = T[i].match(/^(\S.*?)\s{2,}(\S.*?)\s{2,}(แผ่นที่\s*[๐-๙\d]+)$/); if (m) setT(p, `${nm || m[1]}  ${V.w.role || m[2]}  ${m[3]}`); });
    /* บรรทัดลงชื่อ : ผู้ให้ถ้อยคำ · ผู้สอบสวน / พิมพ์ / อ่าน · พงส. คนที่ 2 ขึ้นไป · ผู้ร่วมฟัง ; เพิ่มกี่บรรทัด = ตัดบรรทัดว่างก่อนช่องลงชื่อออกเท่ากัน หน้าจึงไม่เลื่อน */
    const isS = (p) => /^\s*ลงชื่อ/.test(txt(p)), sg = (p, rk, ro) => { const t = el(p, "t"); if (t.length < 2) return; t[0].textContent = "ลงชื่อ" + (rk ? " " + rk : ""); sp(t[0]); if (ro) t[t.length - 1].textContent = ro; }, B = [];
    P.forEach((p) => { if (!isS(p)) return; const l = B[B.length - 1]; if (l && l[l.length - 1].nextElementSibling === p) l.push(p); else B.push([p]); });
    const ex = I.slice(1).map((v) => [rank(v.name), "พนักงานสอบสวน"]).concat(A.map((a) => [rank(a.name), a.role]));
    for (const b of B) {
      if (nm || V.w.role) sg(b[0], nm ? ab : rank(old), V.w.role || ""); if (!b[1]) continue;
      if (I.length) sg(b[1], rank(I[0].name), ""); if (!ex.length) continue;
      const had = b.length - 2; b.slice(2).forEach((p) => p.remove());
      let z = b[0].previousElementSibling, k = Math.max(0, ex.length - had); while (k > 0 && z && z.localName === "p" && !txt(z).trim() && !el(z, "pageBreakBefore").length) { const q = z.previousElementSibling; z.remove(); z = q; k--; }
      let a = b[1]; ex.forEach(([rk, ro]) => { const c = b[1].cloneNode(true); el(c, "pageBreakBefore").forEach((x) => x.remove()); sg(c, rk, ro); a.after(c); a = c; });
    }
    if (A.length) {                                                      // ข้อความผู้ร่วมฟัง ก่อนคำถามแรก
      const note = TH("ในการสอบปากคำครั้งนี้ มีผู้ร่วมฟังการสอบปากคำ ได้แก่ " + A.map((a) => `${a.name || "……………………"} (${a.role}${a.note ? " " + a.note : ""})`).join(", ")), was = P.find((p) => /มีผู้ร่วมฟังการสอบปากคำ ได้แก่/.test(txt(p))), q = P.find((p) => /^ถาม\t/.test(txt(p)));
      const on = (c) => { const t = el(c, "t"); t.forEach((x) => (x.textContent = "")); t[t.length - 1].textContent = note; sp(t[t.length - 1]); };
      if (was) on(was); else if (q) { const c = q.cloneNode(true); el(c, "keepNext").forEach((x) => x.remove()); on(c); q.before(c); }
    }
    F.set("word/document.xml", ser(doc));
  }

  /* ---------- เอกสารแนบท้าย ---------- */
  function annex(F, pdf) {
    const doc = parse(F.get("word/document.xml")), nm = V.w.nm ? full(V.w) : "", now = new Date(), P = el(doc, "p"), rp = (t, rx, v) => (v ? t.replace(rx, (m, a, b, c) => a + v + c) : t);
    for (const p of P) {
      const s = txt(p); if (!/^(ประกอบบันทึกคำให้การของ|คดีอาญาที่|จัดทำโดย)/.test(s.trim())) continue; let t = s;
      t = rp(t, /(ประกอบบันทึกคำให้การของ )(.+?)( ฐานะ )/, nm); t = rp(t, /( ฐานะ )(.+?)( ลงวันที่ )/, V.w.role); if (V.w.date) t = t.replace(/( ลงวันที่ )(?:[.…]+|\d{1,2} \S+ \d{4}(?: เวลา [\d.]+ น\.)?)/, (m, a) => a + dTxt());
      if (caseNo()) t = t.replace(/คดีอาญาที่ \S+/, caseNo()); t = rp(t, /(ระหว่าง )(.+?)( ผู้กล่าวหา )/, V.c.accuser); t = rp(t, /( ผู้กล่าวหา )(.+?)( ผู้ต้องหา)/, V.c.suspect); t = rp(t, /(จัดทำโดย )(.+?)( เมื่อวันที่ )/, maker() && [maker(), V.c.mkPos].filter(Boolean).join(" "));
      t = t.replace(/เมื่อวันที่ .+? เวลา [.…]+ น\./, `เมื่อวันที่ ${tdDTh(new Date(now - now.getTimezoneOffset() * 6e4).toISOString())} เวลา ${String(now.getHours()).padStart(2, "0")}.${String(now.getMinutes()).padStart(2, "0")} น.`); if (t !== s) setT(p, zw(t));
    }
    const I = invs(), S = [{ n: nm, ro: V.w.role || "ผู้ให้ถ้อยคำ", me: 1 }, ...(I.length ? I : [{ name: "", pos: "" }]).map((v) => ({ n: v.name, pos: v.pos, ro: "พนักงานสอบสวน" })), ...atts().map((a) => ({ n: a.name, pos: a.note, ro: a.role })), { n: maker(), pos: V.c.mkPos, ro: "ผู้จัดทำ" }];
    for (const tb of el(doc, "tbl")) {                                   // ตารางช่องลงชื่อ : วาดใหม่ตามจำนวนผู้ลงชื่อ (แถวละไม่เกิน 4 คน) ใช้รูปแบบช่องเดิม
      const L = el(tb, "p").map((p) => txt(p).trim()); if (!(L.includes("ผู้จัดทำ") && L.some((x) => /^\(.*\)$/.test(x)))) continue;
      const tr0 = el(tb, "tr")[0], tc0 = el(tr0, "tc")[0], pt = el(tc0, "p"), l0 = pt.map((p) => txt(p).trim()), G = kid(tb, "tblGrid"), tot = [...G.children].reduce((a, g) => a + +g.getAttributeNS(WN, "w"), 0), wide = tot > 12000, n = Math.min(S.length, wide ? (S.length === 5 || S.length === 6 ? 3 : 4) : 3), w = Math.floor(tot / n), many = S.length > n, me = l0[0].replace(/[.…\s]+$/, (x) => (/…|\.{3}/.test(x) ? "" : x)).trim();
      const W_ = (e) => e && e.setAttributeNS(WN, "w:w", String(w));
      const cell = (s) => {
        const tc = tc0.cloneNode(true); W_(el(tc, "tcW")[0]); el(tc, "p").forEach((p) => p.remove()); if (!s) { const p = pt[0].cloneNode(true); setT(p, ""); tc.appendChild(p); return tc; }
        const c = s.n ? cut(s.n) : { pre: s.me ? me : "", nm: s.me ? (l0[1] || "").replace(/^\(|\)$/g, "") : "" }, ps = String(s.pos || "").trim(), R = [`${c.pre ? c.pre + " " : ""}${DS}`, `(${c.nm && !DOT.test(c.nm) ? c.nm : DS})`];
        const dup = ps && (ns(ps).includes(ns(s.ro)) || (s.ro === "พนักงานสอบสวน" && /สอบสวน/.test(ps))); if (many && ps && !dup && (ps + s.ro).length <= 40) R.push(`${s.ro} ${ps}`); else { if (ps) R.push(ps); if (!dup) R.push(s.ro); } R.forEach((t, k) => { const p = (k ? pt[1] || pt[0] : pt[0]).cloneNode(true); setT(p, k ? zw(t) : t); if (many) { const sc = el(p, "spacing")[0]; if (sc) { if (!k) sc.setAttributeNS(WN, "w:before", "150"); sc.setAttributeNS(WN, "w:line", "290"); } ["sz", "szCs"].forEach((z) => el(p, z).forEach((e) => e.setAttributeNS(WN, "w:val", "25"))); } tc.appendChild(p); }); return tc; };
      const tr = []; for (let i = 0; i < S.length; i += n) { const r = tr0.cloneNode(true); el(r, "tc").forEach((c) => c.remove()); for (let j = 0; j < n; j++) r.appendChild(cell(S[i + j])); tr.push(r); }
      el(tb, "tr").forEach((r) => r.remove()); tr.forEach((r) => tb.appendChild(r)); while (G.firstChild) G.firstChild.remove();
      for (let j = 0; j < n; j++) { const g = doc.createElementNS(WN, "w:gridCol"); W_(g); G.appendChild(g); } const tw = el(tb, "tblW")[0]; if (tw) tw.setAttributeNS(WN, "w:w", String(w * n));
    }
    const bd = el(doc, "body")[0], lp = [...bd.children].filter((c) => c.localName !== "sectPr").pop(); if (lp && lp.localName === "p" && !txt(lp).trim() && !el(lp, "drawing").length) { const X = parse(new TextEncoder().encode(`<w:p xmlns:w="${WN}"><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:pPr></w:p>`)), q = el(lp, "sectPr")[0]; const np = doc.importNode(X.documentElement, true); if (q) np.firstElementChild.appendChild(q.cloneNode(true)); lp.replaceWith(np); }   // ย่อหน้าว่างท้ายไฟล์ ไม่ดันเป็นแผ่นเปล่า
    F.set("word/document.xml", ser(doc)); head(F, 0);
    /* ไฟล์รุ่นก่อน 13 ธ.ค. 69 : ท้ายกระดาษลงชื่อทุกแผ่นซ้ำกับช่องลงชื่อท้ายเรื่อง -> เฉพาะแผ่นที่ไม่ใช่แผ่นสุดท้าย (ฟิลด์ IF ของ Word) ; แปลง PDF ผ่าน Google ใช้ฟิลด์นี้ไม่ได้ = ตัดออก */
    if (/<w:footerReference[^>]*w:type="(?:first|even)"/.test(new TextDecoder().decode(F.get("word/document.xml")))) return;
    for (const [k, b] of [...F]) {
      if (!/^word\/footer\d+\.xml$/.test(k)) continue; const x = new TextDecoder().decode(b); if (!/ลงชื่อ/.test(zs(x)) || (/<w:instrText[^>]*>\s*IF\s/.test(x) && !pdf)) continue;
      const i = x.search(/<w:p[ >]/), pr = (x.match(/<w:rPr>[\s\S]*?<\/w:rPr>/) || [""])[0], fc = (t) => `<w:r>${pr}<w:fldChar w:fldCharType="${t}"/></w:r>`, it = (t) => `<w:r>${pr}<w:instrText xml:space="preserve">${t}</w:instrText></w:r>`, f = (n) => fc("begin") + it(` ${n} `) + fc("separate") + fc("end");
      F.set(k, new TextEncoder().encode(x.slice(0, i) + (pdf ? "<w:p/>" : `<w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="center"/></w:pPr>${fc("begin")}${it(" IF ")}${f("PAGE")}${it(" = ")}${f("SECTIONPAGES")}${it(' "" "ลงชื่อ ……………………………… ผู้ให้ถ้อยคำ          ลงชื่อ ……………………………… พนักงานสอบสวน" ')}${fc("separate")}${fc("end")}</w:p>`) + "</w:ftr>"));
    }
  }
  function head(F, th) {                                                 // หัวกระดาษ : เลขคดี + แท็บจริงแทนอักขระแท็บ (Google ไม่อ่าน)
    const c = caseNo(); for (const [k, b] of [...F]) { if (!/^word\/header\d*\.xml$/.test(k)) continue; const d = parse(b); let ch = 0;
      for (const t of el(d, "t")) { const s = zs(t.textContent); if (c && /คดีอาญาที่/.test(s)) { t.textContent = s.replace(/คดีอาญาที่\s*\S+/, th ? TH(c) : c); ch = 1; } if (/^\t/.test(t.textContent)) { t.parentNode.insertBefore(d.createElementNS(WN, "w:tab"), t); t.textContent = t.textContent.slice(1); ch = 1; } }
      if (ch) F.set(k, ser(d)); }
  }

  /* ---------- ประเด็นคำถาม ---------- */
  function issue(F, x) {
    const doc = parse(F.get("word/document.xml")); try { issueQ(doc, x); } catch (e) { } const P = el(doc, "p"), nm = V.w.nm ? full(V.w) : "", i = P.findIndex((p) => /^ผู้ให้ถ้อยคำ\s*:/.test(txt(p)));
    if (i >= 0) {
      if (nm && i > 0 && txt(P[i - 1]).trim() && txt(P[i - 1]).trim().length < 60) setT(P[i - 1], zw(nm));   // ชื่อใต้หัวเรื่อง
      const T = el(P[i], "t"), k = T.findIndex((t) => /^\s*ฐานะ\s*:/.test(zs(t.textContent))); if (nm && T[1] && k !== 1) { T[1].textContent = zw(nm); sp(T[1]); } if (V.w.role && k > 0 && T[k + 1]) { T[k + 1].textContent = zw(V.w.role); sp(T[k + 1]); } sp(T[0]); if (k > 0) { T[k].textContent = "     " + zs(T[k].textContent).trim() + " "; sp(T[k]); }
      const L = [["วันที่สอบปากคำ", dTxt()], ["พนักงานสอบสวน", invs().map((v) => [v.name, v.pos].filter(Boolean).join(" ")).join(" , ")], ["ผู้ร่วมฟัง", atts().map((a) => `${a.name || "……………"} (${a.role})`).join(" , ")]].filter((x) => x[1]), b = P[i + 1]; let a = P[i];
      if (b) L.forEach(([h, v]) => { const c = b.cloneNode(true), t = el(c, "t"); if (!t.length) return; t.forEach((x) => (x.textContent = "")); if (t[1]) { t[0].textContent = zw(h) + " : "; t[1].textContent = zw(TH(v)); sp(t[1]); } else t[0].textContent = zw(`${h} : ${TH(v)}`); sp(t[0]); a.after(c); a = c; });
    }
    F.set("word/document.xml", ser(doc)); head(F, 1);
  }
  /* ตารางคำถามในไฟล์ประเด็นคำถาม = ชุดเดียวกับร่างคำให้การ : เขียนแถวใหม่จากแถวต้นแบบ ; มีบันทึกคำตอบจริงแล้ว = ไม่แตะ */
  function issueQ(doc, x) {
    const Q = qOf(x); if (!Q || V.qm === "file") return; const cells = (r) => [...r.children].filter((c) => c.localName === "tc"), ct = (c) => el(c, "p").map(txt).join("\n").trim();
    const T = el(doc, "tbl").find((t) => { const r = el(t, "tr")[0]; return r && cells(r).map(ct).join("|").replace(/\s/g, "").startsWith("ข้อ|หัวข้อ|คำถาม|"); }); if (!T) return; const RW = [...T.children].filter((c) => c.localName === "tr"), B = RW.slice(1).filter((r) => cells(r).length === 7); if (!B.length || B.some((r) => ct(cells(r)[6]))) return;
    const EL = new Map(); B.forEach((r) => ct(cells(r)[4]).split("\n").forEach((l) => { const m = l.trim().match(/^([FCMER]\d)\s+(.+)$/); if (m) EL.set(m[1], l.trim()); })); const put = (c, v) => { const P = el(c, "p"); P.slice(1).forEach((p) => p.remove()); const L = String(v || "").split("\n"); L.forEach((s, i) => { const p = i ? P[0].cloneNode(true) : P[0]; setT(p, zw(s)); if (i) c.appendChild(p); }); };
    const tpl = B[0].cloneNode(true), end = B[B.length - 1].nextSibling; B.forEach((r) => r.remove());
    Q.qa.forEach((q, i) => { const r = tpl.cloneNode(true), C = cells(r); [TH(i + 1), q.t, q.q, q.src || "", String(q.el || "").split(/\s+/).filter((k) => k && k !== "P").map((k) => EL.get(k) || k).join("\n"), q.a, ""].forEach((v, j) => put(C[j], v)); T.insertBefore(r, end); });
    const sum = el(doc, "p").find((p) => /^รวม\s*[๐-๙\d]+\s*ข้อ$/.test(txt(p).trim())); if (sum) setT(sum, zw(`รวม ${TH(Q.qa.length)} ข้อ`));
  }
  /* เอกสารแนบท้าย (ตารางสรุปบัญชี + บุคคลที่ทำรายการด้วย) ของบุคคลที่ยังไม่มีไฟล์ใน Drive : สร้างจากข้อมูลล่าสุดตอนกด */
  const accOf = (x) => { const P = qaSet.person(DB, x.n), L = qaSet.accs(DB, x.n, P), k0 = (a) => String(a).replace(/\D/g, "").replace(/^0+/, ""), H = new Set(L.map((z) => k0(z.a))), f = qaSet.find(DB, x.n); (x.accs || []).concat((f && f.accs) || []).forEach((a) => { const k = k0(a); if (!k || H.has(k)) return; H.add(k); const z = DB.accounts.find((q) => k0(q.acc) === k), c = z ? null : DB.cps.find((q) => k0(q[0]) === k); L.push({ a: String(a).replace(/\D/g, "").padStart(10, "0"), b: z ? z.bank : c ? c[2] : "", n: z ? z.name : c ? c[1] : "", full: true, st: !!z }); }); return L; };
  const genAnx = (x) => (x._ax === undefined ? (x._ax = qaSet.annex(DB, x.n, accOf(x), x.role, scO())) : x._ax);
  /* ประเด็นคำถาม (เฉพาะพนักงานสอบสวน) ของบุคคลที่ยังไม่มีชุดใน Drive (ผู้ใช้ถาม 16 ธ.ค. 69 ทำไมไม่มีเอกสารประกอบเหมือนคนอื่น) : คำถามชุดเดียวกับร่างคำให้การ + ข้อมูลสำหรับผู้สอบ + องค์ประกอบ */
  async function qCharts(code) {   /* ภาพผังของชุดนี้จากข้อมูลเข้ารหัส (หมวด ผังสอบปากคำ คีย์ "รหัส|ก") -> png */
    if (!code) return []; const T = { "ก": "ภาพที่ 1 ผังบุคคลและเส้นเงิน (แบบ ก)", "ข": "ภาพที่ 2 ผู้บริจาค → เคส → บัญชีกองกลาง → ผู้รับเงินต่อ (แบบ ข)", "ค": "ภาพที่ 3 เส้นเงินโดยรวมของผู้ให้ถ้อยคำทุกบัญชี", "ง": "ภาพที่ 4 เฉพาะช่วงเคสที่มีผู้เสียหาย" }, R = [];
    for (const k of ["ก", "ข", "ค", "ง"]) { const im = (DB.images || []).find((i) => i.cat === "ผังสอบปากคำ" && i.key === code + "|" + k); if (!im) continue;
      try { const u = URL.createObjectURL(new Blob([await decrypt(KEY, await fetchEnc(`img/${im.id}.enc`))], { type: "image/jpeg" })), el = new Image(); el.src = u; await el.decode(); const cv = document.createElement("canvas"); cv.width = el.naturalWidth; cv.height = el.naturalHeight; cv.getContext("2d").drawImage(el, 0, 0); URL.revokeObjectURL(u); R.push({ t: T[k], w: cv.width, h: cv.height, png: await wpPng(cv) }); } catch (e) { } }
    return R; }
  async function qGen(x) {
    const Q = qOf(x); if (!Q || !Q.qa.length) throw new Error("ไม่มีชุดคำถามของบุคคลนี้"); const W = 14838, nm = full(V.w) || x.n, inv = V.invs.filter((v) => v.nm).map((v) => [full(v), v.pos].filter(Boolean).join(" ")).join(" / ") || "………", F = fOf(KEY), A = genAnx(x) || [];
    let b = wP(wR("ประเด็นคำถามประกอบการสอบปากคำ (เฉพาะพนักงานสอบสวน)", { b: 1, sz: 40, color: "00264D" }), { align: "center", after: 40 }) + wP(wR(`${nm} (${V.w.role || "ผู้ให้ถ้อยคำ"})`, { b: 1, sz: 32 }), { align: "center", after: 40 }) + wP(wR(`${V.c.caseNo ? "คดีอาญาที่ " + V.c.caseNo : ""}${V.c.caseNo && DB.case ? " · " : ""}${DB.case || ""}`, { sz: 26, color: "607D8B" }), { align: "center", after: 200, line: "FFD403" });
    b += wT([3400, W - 3400], [["วันที่สอบ", `${V.w.date ? tdDTh(V.w.date) : "………"}${V.w.time ? " เวลา " + V.w.time + " น." : ""}`], ["พนักงานสอบสวน", inv], ["เอกสารแนบท้าย", A.length ? A.map((t, i) => `${i + 1}. ${t.title}`).join("\n") : "ไม่มี"], ["เอกสารที่ผู้ให้ถ้อยคำนำมา", F.length ? F.map((f, i) => `${i + 1}. ${f.name}`).join("\n") : "ไม่มี"], ["จัดทำเมื่อ", new Date().toLocaleString("th-TH", { dateStyle: "long", timeStyle: "short" })]].map(([k, v]) => ({ cells: [{ t: k, b: 1, fill: "EEF3F8" }, { t: v }] })), { sz: 26 });
    const CH = await qCharts(Q.code || x.code || ""), imgs = []; if (CH.length) { const EMW = 9300000, EMH = 5300000; CH.forEach((c, k) => { let cx = EMW, cy = Math.round(EMW * c.h / c.w); if (cy > EMH) { cx = Math.round(cx * EMH / cy); cy = EMH; } b += wP(c.t, { style: "Heading1", pb: 1 }) + wImg(`rIdImg${k + 1}`, k + 1, cx, cy) + wP(wR("ใช้ภายในชุดสอบสวน — ความสัมพันธ์บางส่วนมาจากข่าว / เอกสารที่ไม่มีลายมือชื่อ และมีชื่อผู้เสียหาย ไม่ควรให้ผู้ให้ถ้อยคำดู", { sz: 22, i: 1, color: "7A5C00" }), { align: "center" }); imgs.push(c.png); }); b += wP("", { pb: 1, after: 0 }); }   /* ผังประกอบ 4 ภาพแบบชุดในเครื่อง (ผู้ใช้ถาม 17 ธ.ค. 69 "ชาร์ตหายไปไหน") */
    b += wP(`ประเด็นคำถาม ${Q.qa.length} ข้อ (ลำดับเดียวกับร่างคำให้การ) — ช่องข้อเท็จจริงเป็นข้อมูลสำหรับพนักงานสอบสวน ไม่อ่านให้ผู้ให้ถ้อยคำฟัง`, { style: "Heading1" });
    b += issQTabW(Q.qa.map((q) => ({ g: q.t || "", f: q.src || "", q: q.q, p: String(q.el || "").split(/\s+/).filter((k) => k && k !== "P"), a: q.a && !/^[.…\s]*$/.test(q.a) ? q.a : "" })), W);
    b += wP(wR("หมายเหตุ : ร่างคำถามจัดทำจากรายการเดินบัญชี ข่าว และคำให้การที่มีในระบบ เป็นข้อมูลประกอบการสอบ ไม่ใช่ข้อยุติ ให้พนักงานสอบสวนตรวจทานและปรับถ้อยคำตามสถานะผู้ให้ถ้อยคำ", { sz: 22, i: 1, color: "7A5C00" }), { before: 120 });
    return wpDocx(b, imgs, `ประเด็นคำถาม — ${nm}`);
  }
  async function annexGen(x) {
    const M = tdMeta(), nm = full(V.w) || x.n; Object.assign(M, { digits: "arabic", caseNo: V.c.caseNo || M.caseNo, accuser: V.c.accuser || M.accuser, suspect: V.c.suspect || M.suspect, at: V.c.at || M.at, invs: V.invs.filter((v) => v.nm).map((v) => ({ name: full(v), pos: v.pos || "" })), maker: V.c.mkNm ? { name: full({ pre: V.c.mkPre, nm: V.c.mkNm }), pos: V.c.mkPos || "" } : M.maker, others: V.att.filter((v) => v.nm || v.role).map((v) => ({ role: v.role, name: v.nm })) });
    return tdAnnexDocx({ M, P: { date: V.w.date, time: V.w.time }, name: nm, roleAs: V.w.role || "ผู้ให้ถ้อยคำ", A: genAnx(x) || [], made: tdNow() }, { solo: 1, ret: 1 });
  }
  async function build(x, pdf) { if (x.gen) { const G = new Map(); await form(G, x); return G; } const F = new Map(await unzip(await load(x))); if (!F.has("word/document.xml")) throw new Error("ไฟล์ใน Drive ไม่ใช่ไฟล์ Word"); if (x.k === 0) await form(F, x); else if (x.k === 1) issue(F, x); else annex(F, pdf); return F; }

  /* ---------- อ่านค่าที่มีอยู่ในไฟล์มาตั้งต้น ---------- */
  async function peek(x) {
    const F = new Map(await unzip(await load(x))), P = el(parse(F.get("word/document.xml")), "p").map((p) => txt(p).trim()); let n = "", r = "";
    if (x.k === 0) { const i = P.indexOf("ชื่อ"), j = P.indexOf("เป็น"); n = i >= 0 ? P[i + 1] : ""; r = j >= 0 ? P[j + 1] : ""; if (QN()) try { const R = await formRead(F, await tdForm()); if (R) x._f = [R.qa.length, R.qa.filter(qaSet.typed).length]; } catch (e) { } }
    else { const s = P.find((t) => /^(ประกอบบันทึกคำให้การของ|ผู้ให้ถ้อยคำ\s*:)/.test(t)) || "", m = s.match(/^(?:ประกอบบันทึกคำให้การของ|ผู้ให้ถ้อยคำ\s*:)\s*(.+?)\s+ฐานะ\s*:?\s*(.+?)(?:\s+ลงวันที่|\s*\(พนักงาน|$)/); if (m) { n = m[1]; r = m[2]; } }
    return { n: n.replace(/\s*(?:…+|\.{3,})\s*/g, " ").trim(), r: DOT.test(r) || /กำหนด/.test(r) ? "" : r.trim() };
  }

  /* ---------- รายชื่อ พงส. ---------- */
  const staff = () => tdStaff(), sOf = (k) => (k ? staff().find((s) => s.k === k) || null : null);
  const same = (v) => { const s = sOf(v.sid); return !s || (ns(s.name) === ns(full(v)) && String(s.pos || "").trim() === String(v.pos || "").trim() && String(s.phone || "").trim() === String(v.phone || "").trim()); };
  function saveStaff(v) {
    const s = sOf(v.sid); if (!s) return;
    if (s.own) { LS.set("cib_tdppl", (LS.get("cib_tdppl") || []).map((x) => (ns(x.name) === v.sid ? { ...x, name: full(v), pos: v.pos || "", phone: v.phone || "" } : x))); v.sid = ns(full(v)); }
    else { const O = LS.get("cib_staffov") || {}; O[v.sid] = { name: full(v), pos: v.pos || "", phone: v.phone || "", at: new Date().toISOString() }; LS.set("cib_staffov", O); if (tdStTab()) tdStaffPush(v.sid).then((e) => toast(e ? `บันทึกในเครื่องนี้แล้ว ยังไม่ได้แชร์ให้ทีม : ${e} — ระบบจะส่งให้ใหม่เมื่อเปิดหน้าต่างนี้ครั้งหน้า` : "บันทึกและแชร์ให้ทั้งทีมแล้ว")); }
  }
  function ask(L) {                                                      // เตือนก่อนบันทึกทับข้อมูลส่วนบุคคล
    return new Promise((ok) => {
      const w = document.createElement("div"); w.className = "dxask";
      w.innerHTML = `<div role="alertdialog" aria-modal="true" aria-label="ยืนยันบันทึกทับ"><h4>ข้อมูล พงส. ไม่ตรงกับรายชื่อ</h4>${L.map((v) => { const s = sOf(v.sid); return `<table><tr><th>เดิม</th><td>${E(s.name)}<small>${E(s.pos || "ไม่ระบุตำแหน่ง")}${s.phone ? ` · 📞 ${E(s.phone)}` : ""}</small></td></tr><tr><th>ใหม่</th><td><b>${E(full(v))}</b><small>${E(v.pos || "ไม่ระบุตำแหน่ง")}${v.phone ? ` · 📞 ${E(v.phone)}` : ""}</small></td></tr></table>`; }).join("")}<p>บันทึกทับข้อมูลส่วนบุคคลในรายชื่อหรือไม่${tdStTab() ? "<br>บันทึกทับแล้วทุกคนในทีมจะเห็นข้อมูลใหม่" : ""}</p><div class="dxab"><button type="button" class="btn" data-a="save">บันทึกทับ</button><button type="button" class="btn o" data-a="once">ใช้เฉพาะครั้งนี้</button><button type="button" class="btn o" data-a="">กลับไปแก้</button></div></div>`;
      $("#modalBox").appendChild(w); w.querySelector("button").focus(); w.onclick = (e) => { const x = e.target.closest("button"); e.stopPropagation(); if (!x) return; w.remove(); ok(x.dataset.a); };
    });
  }

  /* ---------- หน้าต่าง ---------- */
  const inp = (k, l, v, o) => { o = o || {}; return `<label class="${o.c || ""}"><span>${l}</span><input data-dx="${k}" type="${o.t || "text"}" value="${E(v)}" placeholder="${E(o.ph || "")}" autocomplete="off"></label>`; };
  function invRow(v, i) {
    const s = sOf(v.sid), ch = s && !same(v);
    return `<div class="dxr${ch ? " ch" : ""}"><button type="button" class="dxpb" data-dxp="${i}" aria-expanded="${PK === i}" title="เลือกจากรายชื่อ">เลือกชื่อ ▾</button>${inp(`invs.${i}.pre`, "ยศ", v.pre, { c: "s" })}${inp(`invs.${i}.nm`, "ชื่อ สกุล", v.nm)}${inp(`invs.${i}.pos`, "ตำแหน่ง", v.pos, { c: "l", ph: "ขึ้นเองเมื่อเลือกชื่อ" })}${inp(`invs.${i}.phone`, "เบอร์โทร", v.phone || "", { c: "s2", ph: "ขึ้นเองเมื่อเลือกชื่อ" })}<button type="button" class="ibx" data-dxx="invs.${i}" title="ลบแถว" aria-label="ลบแถว">✕</button>${ch ? `<span class="dxch">เดิมในรายชื่อ : ${E(s.name)} · ${E(s.pos || "ไม่ระบุตำแหน่ง")}${s.phone ? ` · 📞 ${E(s.phone)}` : ""} — <button type="button" class="lnk" data-dxsv="${i}">บันทึกทับ</button> · <button type="button" class="lnk" data-dxrs="${i}">คืนค่าเดิม</button></span>` : ""}${PK === i ? `<div class="dxpk"><input type="search" id="dxQ" placeholder="พิมพ์ชื่อ / ยศ / ตำแหน่ง / เบอร์โทร" aria-label="ค้นรายชื่อ" autocomplete="off"><div id="dxPL">${pickL("")}</div></div>` : ""}</div>`;
  }
  function pickL(q) {
    const k = ns(q).toLowerCase(), L = staff().filter((s) => !k || ns(s.name + (s.pos || "") + (s.phone || "")).toLowerCase().includes(k)).sort((a, b) => (/สอบสวน/.test(b.pos) ? 1 : 0) - (/สอบสวน/.test(a.pos) ? 1 : 0));
    return L.map((s) => `<button type="button" data-dxs="${E(s.k)}"><b>${E(s.name)}</b><small>${E(s.pos || "ไม่ระบุตำแหน่ง")}${s.phone ? ` · 📞 ${E(s.phone)}` : ""}${s.ov ? " · แก้ไขโดยทีม" : s.own ? " · เพิ่มเอง" : ""}</small></button>`).join("") || '<p class="muted">ไม่พบในรายชื่อ พิมพ์ยศ ชื่อ ตำแหน่ง เบอร์โทร ในช่องได้เลย</p>';
  }
  /* ---------- ขอบเขตคำถามก่อนร่าง (ผู้ใช้สั่ง 15 ธ.ค. 69) : เรื่องที่ถาม (ค่าเริ่มต้นทุกเรื่อง ; ปุ่มลัด เฉพาะเรื่องที่มีผู้เสียหาย / เฉพาะเรื่องหลักของคดี) + ความสัมพันธ์ที่จะถาม (จากข้อมูล + เพิ่มเอง)
     เปลี่ยนเมื่อใด = คิดคำถาม เอกสารแนบท้าย และคำถามจากคำให้การของผู้อื่นใหม่ทันที (คำนวณจากข้อมูลในระบบ) */
  const scO = () => ({ camps: SC.camps ? [...SC.camps] : null, rels: SC.rels, wit: (() => { const w = typeof witData === "function" ? witData() : null; const b = Array.isArray(w) ? { P: w } : w && w.P ? w : DB.wit; return window.witLiveMerged ? witLiveMerged(b) : b; })() });
  const scOn = () => QN() && qaSet.camps && qaSet.camps(DB).length > 0;
  const scReset = () => { D.forEach((d) => { d._q = undefined; d._ax = undefined; }); };
  function scVic() { if (scVic.c) return scVic.c; let A = []; try { A = people().filter((p) => p.w && (p.w.roles || []).includes("vic")).flatMap((p) => (p.accs || []).map((a) => a.acc)); } catch (e) { } return (scVic.c = qaSet.hubVic(DB, new Set(A))); }
  const scRel = () => SC.rels || qaSet.relCand(DB, KEY);
  function scH() {
    if (!scOn()) return ""; const C = qaSet.camps(DB), on = (c) => !SC.camps || SC.camps.has(c.id), vic = scVic(), one = String((DB.start && DB.start.camp_id) || ""), oc = C.find((c) => c.id === one), R = scRel(), nOn = C.filter(on).length;
    const mode = !SC.camps ? "all" : SC.camps.size === vic.length && vic.every((v) => SC.camps.has(v)) ? "vic" : SC.camps.size === 1 && SC.camps.has(one) ? "one" : "";
    const ch = (k, t, n, tip) => `<button type="button" class="chip sm${mode === k ? " on" : ""}" data-dxsc="${k}" aria-pressed="${mode === k}" title="${E(tip)}">${E(t)} <b>${n}</b></button>`;
    const P = SC.add ? qaSet.relPool(DB, KEY).filter((p) => !R.some((x) => qaSet.core(x.nm) === qaSet.core(p.nm)) && (!SC.q || ns(p.nm).includes(ns(SC.q)))).slice(0, 40) : [];
    return `<section class="dxsc"><h4>ขอบเขตคำถาม <small class="muted">เลือกแล้วคำถามและเอกสารแนบท้ายคิดใหม่ทันที</small>${infoI("เรื่องที่ถาม : คำถามบัญชีที่ใช้รับเงินบริจาค ตาราง ค และยอดเงินกับบุคคลต่าง ๆ นับเฉพาะรายการในช่วงวันที่ของเรื่องที่เลือก · ความสัมพันธ์ : ระบบตั้งจากข้อมูลที่มีที่มา (ผังบุคคล) ข้อละ 1 คน กดเพื่อตัดออก หรือเพิ่มบุคคลอื่นได้ · ทุกครั้งที่ร่าง ระบบอ่านคำให้การและข้อมูลของผู้อื่นที่กล่าวถึงผู้ให้ถ้อยคำ แล้วตั้งเป็นคำถามโดยไม่เปิดเผยชื่อผู้ให้การ · ผู้ที่เกี่ยวกับเงินช่วยเหลือผู้ป่วยได้คำถามรายรายการตามตารางกระทบยอด")}</h4>
    <div class="dxsr"><span class="lb">เรื่องที่ถาม</span>${ch("all", "ทุกเรื่อง", C.length, "ค่าเริ่มต้น")}${vic.length ? ch("vic", "เฉพาะเรื่องที่มีผู้เสียหาย", vic.length, "เรื่องที่บัญชีของผู้เสียหายโอนเงินเข้า") : ""}${oc ? ch("one", `เฉพาะ${oc.s}`, 1, oc.t) : ""}</div>
    <div class="dxcp">${C.map((c) => `<button type="button" class="dxc${on(c) ? " on" : ""}${vic.includes(c.id) ? " v" : ""}" data-dxcp="${E(c.id)}" aria-pressed="${on(c)}" title="${E(c.t)} · ${E(qaSet.dTh(c.a))} – ${E(qaSet.dTh(c.e))}"><i>${c.no || ""}</i>${E(c.s)}<small>${E(qaSet.dTh(c.a))}</small></button>`).join("")}<span class="dxcn">${nOn} / ${C.length} เรื่อง</span></div>
    <div class="dxsr"><span class="lb">ความสัมพันธ์ที่ถาม</span>${R.length ? R.map((x) => `<button type="button" class="dxc r${x.on !== false ? " on" : ""}" data-dxrl="${E(x.k)}" aria-pressed="${x.on !== false}" title="${E([x.l, x.src, x.via ? "ผ่าน " + x.via : ""].filter(Boolean).join(" · "))}">${x.on !== false ? "✓ " : ""}${E(x.nm)}${x.l ? `<small>${E(x.l)}</small>` : ""}</button>`).join("") : '<span class="muted">ยังไม่มีข้อมูลความสัมพันธ์ของบุคคลนี้</span>'}<button type="button" class="chip sm" data-dxra aria-expanded="${!!SC.add}">＋ เพิ่มบุคคล</button></div>
    ${SC.add ? `<div class="dxpk"><div class="dxg"><label class="l"><span>ค้นชื่อ</span><input type="search" id="dxRq" value="${E(SC.q)}" placeholder="พิมพ์ชื่อ / ชื่อเล่น" autocomplete="off"></label><label class="s2"><span>ความสัมพันธ์</span><select id="dxRt">${qaSet.RELT.map((t) => `<option${SC.t === t ? " selected" : ""}>${t}</option>`).join("")}</select></label></div><div id="dxRL">${P.map((p) => `<button type="button" data-dxrp="${E(p.k)}" data-n="${E(p.nm)}"><b>${E(p.nm)}</b><small>${E(p.src)}</small></button>`).join("") || '<p class="muted">ไม่พบชื่อในข้อมูล</p>'}</div></div>` : ""}</section>`;
  }
  /* ข้อมูลที่ใช้สร้างเอกสาร : โหลดรุ่นล่าสุดก่อนทุกครั้งที่เปิดหน้าต่างนี้ */
  let NOW = { st: 0, t: "" }; const hm = () => new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
  const nowH = () => (QN() ? `<div class="dxnow s${NOW.st}" id="dxNow" role="status">${NOW.st === 1 ? '<span class="spin"></span> กำลังโหลดข้อมูลล่าสุด…' : `${IC("check", 15)} <b>ข้อมูลล่าสุด</b> ณ ${E(dTh(DB.made) + " " + String(DB.made || "").slice(11))} น. · ข่าวถึง ${E(qaSet.dTh(qaSet.lastNews(DB)) || "-")}${NOW.t ? ` · อ่านชีตแผนงาน ${NOW.t} น.` : ""}${NOW.e ? ` · <span class="er">${E(NOW.e)}</span>` : ""}`}</div>` : "");
  function qaH() {
    const i = [...PICK].find((j) => D[j] && D[j].k < 2), x = D[i]; if (x === undefined || !QN()) return ""; const Q = qOf(x); if (!Q) return ""; const z = D.find((y) => y.k === 0) || x, f = z._f, nw = x.gen || (V.qm ? V.qm === "new" : !f || f[1] * 2 < f[0]), cn = (k) => Q.qa.filter((q) => q.set === k).length, an = cn("acc"), pn = cn("ppl"), nn = cn("news"), hn = cn("hub"), rn = cn("rel"), cr = cn("care"), xn = cn("xw"), xlive = Q.qa.filter((q) => q.set === "xw" && q.live).length;
    return `<section class="dxqa"><h4>คำถามในเอกสาร ${x.gen ? `<span class="muted">${Q.code ? "ชุดของบุคคลนี้" : "ชุดกลาง"} ${Q.qa.length} ข้อ</span>` : `<button type="button" class="chip sm${nw ? " on" : ""}" data-dxq="new" aria-pressed="${nw}">ล่าสุด ${Q.qa.length} ข้อ</button><button type="button" class="chip sm${nw ? "" : " on"}" data-dxq="file" aria-pressed="${!nw}">ตามไฟล์ใน Drive${f ? ` ${f[0]} ข้อ` : ""}</button>`}${infoI("ล่าสุด = ถามทุกบัญชีของบุคคลนี้แบบภาพรวม (เป็นของท่านหรือไม่ ใช้ทำอะไร ใครให้เปิด ใครใช้ ค่าจ้าง ใครสั่ง) และคำถามตามข่าวถึงวันนี้ · คำตอบที่พิมพ์ไว้แล้วในไฟล์ไม่หาย · ไฟล์ที่พิมพ์คำตอบแล้วเกินครึ่งจะใช้คำถามตามไฟล์ให้เอง")}</h4>
    ${nw ? `<small>บัญชี ${Q.n || 0} บัญชี ${an} ข้อ${hn ? ` · บัญชีที่ใช้รับเงินบริจาค ${hn} ข้อ` : ""}${rn ? ` · ความสัมพันธ์ ${rn} ข้อ` : ""}${cr ? ` · กระทบยอดเงินช่วยเหลือ ${cr} ข้อ` : ""}${pn ? ` · บุคคลที่เส้นเงินเกี่ยวข้อง ${pn} ข้อ` : ""}${xn ? ` · จากคำให้การ / ข้อมูลของผู้อื่น ${xn} ข้อ${xlive ? ` (✨ อัปเดตสด ${xlive} ข้อ)` : ""}` : ""} · ข่าว ${nn} ข้อ${f && f[1] ? ` · คงคำตอบที่พิมพ์แล้ว ${f[1]} ข้อ` : ""}</small><details><summary>ดูคำถาม ${Q.qa.length} ข้อ</summary><ol>${Q.qa.map((q) => `<li class="${q.set || ""}"><b>${E(q.t)}</b> ${E(q.q)}</li>`).join("")}</ol></details>` : `<small>${f && f[1] ? `พิมพ์คำตอบแล้ว ${f[1]} จาก ${f[0]} ข้อ ` : ""}ใช้คำถามเดิมในไฟล์</small>`}</section>`;
  }
  async function fresh(docs, i, ap) {
    if (!QN()) return true; NOW = { st: 1 }; draw();
    try { const r = window.verCheck ? await Promise.race([verCheck(), new Promise((z) => setTimeout(() => z(null), 8000))]) : null;
      if (r && r.v && sessionStorage.getItem("cib_dxv") !== r.v.v) { sessionStorage.setItem("cib_dxv", r.v.v); sessionStorage.setItem("cib_dxgo", JSON.stringify({ t: Date.now(), docs: docs.map((d) => ({ n: d.n, k: d.k, u: d.u, t: d.t, task: d.task, gen: d.gen, accs: d.accs, role: d.role })), i, ap: ap || null })); NOW.st = 1; say("มีข้อมูลใหม่ กำลังโหลดแล้วเปิดหน้านี้ให้ต่อ…"); keep(); r.go(); return false; } } catch (e) { }
    let e_ = ""; try { if (window.pxPull && DB.plan) { await Promise.race([pxPull(true), new Promise((z, n) => setTimeout(() => n(new Error("ช้า")), 12000))]); } else if (typeof hubLoad === "function" && typeof HUBST !== "undefined" && HUBST !== 2) { await Promise.race([hubLoad(true), new Promise((z) => setTimeout(z, 8000))]); } } catch (e) { e_ = "อ่านชีตสดไม่ได้ ใช้ข้อมูลล่าสุดที่มี"; }
    D.forEach((d) => { d._q = undefined; }); NOW = { st: 2, t: e_ ? "" : hm(), e: e_ }; return true;
  }
  const fH = () => {
    const F = fOf(KEY), nf = F.filter((f) => f.kind !== "link").length, nl = F.length - nf;
    if (!QN()) return `<div class="dxfa"><label class="chip sm dxfb">${IC("doc", 14)} แนบไฟล์ / ภาพ (ได้หลายไฟล์)<input type="file" id="dxFi" multiple accept="image/*,.pdf,.docx,.txt" hidden></label><span class="dxfl"><input type="url" id="dxLk" placeholder="วางลิงก์ แล้วกด ＋ (เพิ่มได้ไม่จำกัด)" aria-label="ลิงก์" autocomplete="off"><input type="text" id="dxLn" placeholder="คำอธิบายลิงก์ (ถ้ามี)" aria-label="คำอธิบายลิงก์" autocomplete="off"><button type="button" class="chip sm" data-dxla>＋ ลิงก์</button></span>${F.length ? '<span class="dxfc">' : ""}${F.map((f, i) => `<span class="chip sm on" title="${E(f.kind === "link" ? f.url : f.name)}">${f.kind === "link" ? "🔗 " : ""}${E(f.kind === "link" ? (f.note || f.url).slice(0, 60) : f.name)} <button type="button" class="lnk" data-dxfx="${i}" aria-label="เอาออก" title="เอาออก">✕</button></span>`).join("")}${F.length ? "</span>" : ""}${F.length ? `<small>ไฟล์ ${nf} · ลิงก์ ${nl} — เพิ่มคำถามเรื่องเอกสารให้แล้ว 1 ข้อ</small>` : ""}</div>`;
    return `<div class="dxfa2">
      <label class="dxdrop" id="dxDrop"><input type="file" id="dxFi" multiple accept="image/*,.pdf,.docx,.txt" hidden><span class="dxdrop-ic">${IC("doc", 20)}</span><span class="dxdrop-tx"><b>คลิกเลือกไฟล์ / ภาพ หรือลากมาวางที่นี่</b><small>ภาพถ่ายสลิป · เอกสาร PDF · Word · ข้อความ (แนบได้หลายไฟล์ไม่จำกัด)</small></span><span class="dxdrop-btn">เลือกไฟล์</span></label>
      <div class="dxfl2"><input type="url" id="dxLk" placeholder="วางลิงก์ https://… แล้วกด ＋ เพิ่มลิงก์" aria-label="ลิงก์" autocomplete="off"><input type="text" id="dxLn" placeholder="คำอธิบายลิงก์ (ถ้ามี)" aria-label="คำอธิบายลิงก์" autocomplete="off"><button type="button" class="dxlbtn" data-dxla>＋ เพิ่มลิงก์</button></div>
      ${F.length ? `<div class="dxfc2">${F.map((f, i) => `<span class="dxtag" title="${E(f.kind === "link" ? f.url : f.name)}">${f.kind === "link" ? "🔗" : "📎"} <span>${E(f.kind === "link" ? (f.note || f.url).slice(0, 56) : f.name)}</span><button type="button" data-dxfx="${i}" aria-label="เอาออก" title="เอาออก">✕</button></span>`).join("")}</div><p class="dxfn">แนบแล้ว ${nf ? `ไฟล์ ${nf} รายการ` : ""}${nf && nl ? " · " : ""}${nl ? `ลิงก์ ${nl} รายการ` : ""} — ระบบเพิ่มคำถามเรื่องพยานเอกสารให้แล้ว 1 ข้อ และส่งต่อเข้าห้องสอบด้วยเสียงให้อัตโนมัติ</p>` : ""}
    </div>`;
  };
  async function fAdd(inp) { const L = [...(inp.files || [])]; if (!L.length) return; const F = fOf(KEY).slice(); L.forEach((f) => { if (!F.some((z) => z.name === f.name && z.size === f.size)) F.push({ name: f.name, type: f.type || "", size: f.size, mime: f.type || "", kind: fKind(f), blob: f }); }); DXF.set(KEY, F); scReset(); draw(); }
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target && (e.target.id === "dxLk" || e.target.id === "dxLn")) { e.preventDefault(); lAdd(); } });
  function lAdd() { const u = ($("#dxLk") || {}).value || "", n = ($("#dxLn") || {}).value || ""; const v = u.trim(); if (!/^https?:\/\/\S+$/i.test(v)) return toast("ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://"); const F = fOf(KEY).slice(); if (F.some((z) => z.kind === "link" && z.url === v)) return toast("มีลิงก์นี้แล้ว"); F.push({ kind: "link", url: v, note: n.trim(), name: n.trim() || v }); DXF.set(KEY, F); scReset(); draw(); const k = $("#dxLk"); if (k) k.focus(); }
  const micSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>';
  const bookSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v18H4.5A2.5 2.5 0 0 1 2 18.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v18h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>';
  function drawMac() {
    const o = V, iQ = [...PICK].find((j) => D[j] && D[j].k < 2), xQ = D[iQ], Q = xQ ? qOf(xQ) : null, qCnt = Q ? Q.qa.length : 0;
    const wNm = full(o.w) || KEY, I = invs(), hasInv = I.length > 0, nf = fOf(KEY).length, aiN = window.ivAxN ? ivAxN(KEY) : 0, revd = !!revOk(KEY);
    const caseSum = [o.c.caseNo ? `คดี ${o.c.caseNo}` : "", o.c.at || "", maker() ? `ผู้จัดทำ ${maker()}` : ""].filter(Boolean).join(" · ") || "กดเพื่อกรอกเลขคดี / สถานที่ / ผู้จัดทำ";
    return `<div class="dxh"><div class="dx-dots" aria-hidden="true"><button type="button" class="dx-dot r" data-dxc title="ปิดหน้าต่าง" aria-label="ปิด"></button><span class="dx-dot y"></span><span class="dx-dot g"></span></div><h3>${IC("doc", 18)} เตรียมสอบปากคำและส่งออกเอกสาร</h3><button type="button" class="dxh-guide" data-dxguide>${bookSvg} วิธีใช้ (การ์ตูน)</button><button type="button" class="ibx" data-dxc title="ปิด" aria-label="ปิด">✕</button></div>
    <nav class="dxsteps" aria-label="ขั้นตอนเตรียมสอบปากคำ">
      <button type="button" class="dxst-p s1${hasInv && wNm ? " ok" : ""}" data-dxjmp="dxS1"><i>${hasInv && wNm ? "✓" : "1"}</i><span>ผู้ให้ถ้อยคำ & พงส.</span></button>
      <button type="button" class="dxst-p s2" data-dxjmp="dxS2"><i>2</i><span>ขอบเขต & คำถาม${qCnt ? ` (${qCnt})` : ""}</span></button>
      <button type="button" class="dxst-p s3${nf || revd ? " ok" : ""}" data-dxjmp="dxS3"><i>${revd ? "✓" : "3"}</i><span>พยานเอกสาร & AI${nf ? ` (${nf})` : ""}</span></button>
      <button type="button" class="dxst-p s4" data-dxjmp="dxS4"><i>4</i><span>เริ่มสอบ / โหลด Word</span></button>
    </nav>
    <div class="dxb">
      <section class="dxcard s1" id="dxS1">
        <div class="dxchd"><span class="dxstep s1">ขั้นตอนที่ 1</span><div class="dxct"><b>ข้อมูลผู้ให้ถ้อยคำและพนักงานสอบสวน</b><small>กรอกหรือตรวจสอบให้เรียบร้อยก่อนเริ่มสอบ (ใช้ทั้งในห้องสอบด้วยเสียงและเอกสาร Word)</small></div><span class="dxstat ${hasInv ? "ok" : "wn"}">${hasInv ? "✓ พร้อมสอบ" : "เลือกชื่อ พงส."}</span></div>
        <div class="dxsub">
          <div class="dxsub-h">ผู้ให้ถ้อยคำและนัดหมายสอบ</div>
          <div class="dxg">${inp("w.pre", "คำนำหน้า / ยศ", o.w.pre, { c: "s" })}${inp("w.nm", "ชื่อ สกุล", o.w.nm, { c: "l" })}<label><span>ฐานะ</span><input data-dx="w.role" list="dxRl" value="${E(o.w.role)}" placeholder="${D[0] && D[0].gen ? "ผู้ให้ถ้อยคำ" : "ตามไฟล์"}" autocomplete="off"></label><datalist id="dxRl">${ROLES.map((r) => `<option value="${r}"></option>`).join("")}</datalist>${inp("w.phone", "เบอร์โทรติดต่อ", o.w.phone || "", { c: "s2", ph: "08x-xxx-xxxx" })}${inp("w.date", "วันที่สอบ", o.w.date, { t: "date" })}${inp("w.time", "เวลา", o.w.time, { t: "time", c: "s" })}</div>
        </div>
        <div class="dxsub">
          <div class="dxsub-h"><span>พนักงานสอบสวน</span><button type="button" class="chip sm" data-dxa="invs">＋ เพิ่ม พงส.</button></div>
          ${o.invs.map(invRow).join("")}
        </div>
        <div class="dxsub compact">
          <div class="dxsub-h"><span>ผู้ร่วมเข้าฟัง (ถ้ามี)</span><span class="dxsub-btns">${ATT.map((r) => `<button type="button" class="chip sm" data-dxa="att" data-r="${r}">＋ ${r}</button>`).join("")}</span></div>
          ${o.att.length ? o.att.map((a, i) => `<div class="dxr">${inp(`att.${i}.role`, "ฐานะ", a.role, { c: "s2" })}${inp(`att.${i}.nm`, "คำนำหน้า ชื่อ สกุล", a.nm)}${inp(`att.${i}.note`, /ทนาย/.test(a.role) ? "ใบอนุญาตเลขที่ / สำนักงาน" : "ตำแหน่ง / ความเกี่ยวข้อง", a.note, { c: "l" })}<button type="button" class="ibx" data-dxx="att.${i}" title="ลบแถว" aria-label="ลบแถว">✕</button></div>`).join("") : ""}
        </div>
        <details class="dxdisc"${PK === "mk" ? " open" : ""}><summary><span>ข้อมูลคดี & ผู้จัดทำเอกสารแนบท้าย</span><small>${E(caseSum)}</small></summary>
          <div class="dxdisc-b">
            <div class="dxg">${inp("c.caseNo", "คดีอาญาที่", o.c.caseNo, { ph: `เช่น 123/${new Date().getFullYear() + 543}` })}${inp("c.accuser", "ผู้กล่าวหา", o.c.accuser)}${inp("c.suspect", "ผู้ต้องหา", o.c.suspect)}${inp("c.at", "สอบสวนที่", o.c.at)}</div>
            <div class="dxsub-h" style="margin-top:10px">ผู้จัดทำเอกสารแนบท้าย</div>
            <div class="dxr"><button type="button" class="dxpb" data-dxp="mk" aria-expanded="${PK === "mk"}" title="เลือกจากรายชื่อ ตำแหน่งขึ้นเอง">เลือกชื่อ ▾</button>${inp("c.mkPre", "ยศ", o.c.mkPre, { c: "s" })}${inp("c.mkNm", "ชื่อ สกุล", o.c.mkNm)}${inp("c.mkPos", "ตำแหน่ง", o.c.mkPos, { c: "l", ph: "ขึ้นเองเมื่อเลือกชื่อ" })}${PK === "mk" ? `<div class="dxpk"><input type="search" id="dxQ" placeholder="พิมพ์ชื่อ / ยศ / ตำแหน่ง" aria-label="ค้นรายชื่อ" autocomplete="off"><div id="dxPL">${pickL("")}</div></div>` : ""}</div>
          </div>
        </details>
      </section>

      <section class="dxcard s2" id="dxS2">
        <div class="dxchd"><span class="dxstep s2">ขั้นตอนที่ 2</span><div class="dxct"><b>เลือกฉบับเอกสารและขอบเขตคำถาม</b><small>เลือกเรื่องและความสัมพันธ์ที่ต้องการถาม ระบบคำนวณคำถามและเอกสารแนบท้ายให้ทันที</small></div></div>
        ${nowH()}
        <div class="dxd"><span class="dxd-lb">ฉบับที่สร้าง</span>${D.map((x, i) => `<button type="button" class="chip${PICK.has(i) ? " on" : ""}" data-dxd="${i}" aria-pressed="${PICK.has(i)}">${PICK.has(i) ? "✓ " : ""}${KN[x.k]}</button>`).join("")}${infoI("เลือกได้หลายฉบับ ข้อมูลที่กรอกใช้กับทุกฉบับของคนนี้ · ระบบอ่านไฟล์ล่าสุดจาก Drive แล้วใส่เฉพาะช่องที่กรอก คำตอบที่พิมพ์ไว้ในไฟล์ไม่เปลี่ยน")}</div>
        ${scH()}${qaH()}
      </section>

      <section class="dxcard s3" id="dxS3">
        <div class="dxchd"><span class="dxstep s3">ขั้นตอนที่ 3</span><div class="dxct"><b>แนบพยานเอกสาร · ป้อนข้อมูลใหม่ / พร้อมท์สั่ง AI ก่อนสอบ</b><small>โยนไฟล์ ลิงก์ หรือพิมพ์ข้อเท็จจริง/คำสั่งเพิ่มถึง AI ได้ทันที ใช้ร่วมกันทั้งห้องสอบด้วยเสียงและ Word</small></div>${revd ? '<span class="dxstat ok">✓ AI ทบทวนแล้ว</span>' : '<span class="dxstat opt">ไม่บังคับ</span>'}</div>
        ${fH()}
        <div class="dxpr">
          <label class="dxpr-lb" for="dxPr"><b>💬 ป้อนข้อมูลใหม่ / คำสั่งเพิ่มเติมถึง AI ก่อนสอบ (Prompt)</b><small>พิมพ์ข้อเท็จจริงที่เพิ่งได้มาสดๆ หรือสั่ง AI ให้เจาะจงประเด็นคำถามและสำนวนที่ต้องการ (ส่งต่อเข้าห้องสอบด้วยเสียงอัตโนมัติ)</small></label>
          <textarea id="dxPr" rows="2" placeholder="เช่น เพิ่งได้ข้อมูลเพิ่มว่าผู้ให้ถ้อยคำติดต่อกับบุคคลอื่นผ่านอีกบัญชีหนึ่ง ให้ AI เพิ่มคำถามเจาะลึกเรื่องความสัมพันธ์และที่มาของเงินก้อนนี้ด้วย...">${E(o.pr || "")}</textarea>
        </div>
        <div class="dxai-bar">
          <button type="button" class="dxai-btn" data-dxai>${IC("spark", 16)} ${nf && pOf(KEY) ? `ให้ AI อ่านเอกสาร ${nf} รายการ + พร้อมท์ และทบทวนคำถาม` : nf ? `ให้ AI อ่านพยานเอกสาร ${nf} รายการ และทบทวนคำถาม` : pOf(KEY) ? "ให้ AI ทบทวนคำถามตามพร้อมท์และข้อมูลล่าสุด" : "ให้ AI ทบทวนคำถามจากข้อมูลล่าสุด"}</button>
          ${aiN ? `<span class="dxai-ok">✓ ใช้ข้อเสนอของ AI แล้ว ${aiN} ข้อ</span>` : '<small class="muted">AI จะนำพร้อมท์ ข้อมูลล่าสุด และเอกสารที่แนบไปปรับปรุงและเสนอคำถามเพิ่มให้ท่านกดยืนยันทีละข้อ</small>'}
        </div>
      </section>

      <section class="dxcard s4" id="dxS4">
        <div class="dxchd"><span class="dxstep s4">ขั้นตอนที่ 4</span><div class="dxct"><b>พร้อมแล้ว — เลือกวิธีสอบปากคำ</b><small>เลือกใช้ห้องสอบด้วยเสียง หรือโหลดไฟล์ Word ไปพิมพ์คำตอบเอง (หรือใช้คู่กันก็ได้)</small></div></div>
        <div class="dxready">
          <span><b>ผู้ให้ถ้อยคำ:</b> ${E(wNm)}${o.w.role ? ` (${E(o.w.role)})` : ""}</span>
          <span><b>พงส.:</b> ${hasInv ? E(I.map((v) => v.name + (v.phone ? ` (${v.phone})` : "")).join(", ")) : '<button type="button" class="dxwarn-lk" data-dxjmp="dxS1">⚠ ยังไม่ได้เลือกชื่อ (กดขึ้นไปเลือก)</button>'}</span>
          <span><b>คำถาม:</b> ${qCnt} ข้อ${nf ? ` · พยานเอกสาร ${nf} รายการ` : ""}</span>
        </div>
        ${window.ivOpen ? `<div class="dxiv-hero">
          <div class="dxiv-htop">
            <div class="dxiv-orb" aria-hidden="true">${micSvg}<span class="dxiv-wv"><i></i><i></i><i></i><i></i></span></div>
            <div class="dxiv-hcopy">
              <div class="dxiv-hrow"><b>แบบที่ 1 · ห้องสอบปากคำด้วยเสียง + AI</b><span class="dxiv-pill">แนะนำ · ใช้ง่ายมาก</span></div>
              <p>กดอัดเสียงครั้งเดียวจบ <b>ไม่ต้องคอยกดเปลี่ยนข้อในเว็บ</b> — สอบคุยและพิมพ์ Word คู่ไปตามปกติ หยุดอัดแล้ว AI จับคู่คำตอบลงทุกข้อให้ทีเดียว พร้อมสร้างคำถามพยานเอกสารตอนท้ายและเสนอประเด็นสอบเพิ่มเติม</p>
            </div>
          </div>
          <div class="dxiv-pts">
            <span><i>1</i>อัดจบในครั้งเดียว AI จับคู่คำตอบลงทุกข้อเอง</span>
            <span><i>2</i>โหลด Word คำถามตรงกัน พิมพ์คู่ไปได้</span>
            <span><i>3</i>ยื่นพยานเอกสารระหว่างสอบ เพิ่มคำถามตอนท้าย</span>
          </div>
          <div class="dxiv-hact">
            <button type="button" class="dxiv-go" data-dxiv>${micSvg.replace('width="24" height="24"', 'width="18" height="18"')} เปิดห้องสอบปากคำด้วยเสียง${nf ? ` (พร้อมเอกสาร ${nf} รายการ)` : ""}</button>
            <button type="button" class="dxiv-gbtn" data-dxguide>${bookSvg} วิธีใช้แบบภาพการ์ตูน 4 ขั้น</button>
          </div>
        </div>` : ""}
        <div class="dxiv-draft">
          <div class="dxiv-dh"><b>แบบที่ 2 · สอบตามร่าง (ดาวน์โหลดไฟล์ Word ไปพิมพ์คำตอบเอง)</b><small>ไฟล์ Word ใช้ข้อมูลผู้ให้ถ้อยคำ พงส. คำถาม และพยานเอกสารจากขั้นตอนที่ 1–3 ครบทั้งหมด</small></div>
          <div class="dxiv-da">
            <button type="button" class="dxw-btn pv" data-dxpv${BUSY ? " disabled" : ""}>👁️ ดูตัวอย่างเอกสาร</button>
            ${PICK.size > 1 ? `<button type="button" class="dxw-btn" data-dxe="dir"${BUSY ? " disabled" : ""}>${IC("doc", 15)} เซฟรวมโฟลเดอร์ (${PICK.size} ฉบับ)</button>` : ""}
            <button type="button" class="dxw-btn p" data-dxe="docx"${BUSY ? " disabled" : ""}>${IC("down", 15)} ดาวน์โหลด Word${PICK.size > 1 ? " แยกไฟล์" : ""}</button>
            ${D[0] && D[0].gen ? "" : `<button type="button" class="dxw-btn" data-dxe="pdf"${BUSY ? " disabled" : ""}>${IC("down", 15)} PDF</button>`}
          </div>
        </div>
      </section>
    </div>
    ${DONE.length && !BUSY ? `<div class="dxdone"><b>${IC("doc", 15)} ไฟล์ที่ทำเสร็จ</b>${DONE.map((f, i) => `<button type="button" class="dxob" data-dxo="${i}" title="${E(f[0])}">${/\.pdf$/i.test(f[0]) ? "PDF" : "Word"} · เปิด${KN[f[2]] ? " " + KN[f[2]] : ""}</button>`).join("")}</div>` : ""}<div class="dxf"><span class="dxst" id="dxSt" role="status">${HINT}</span><button type="button" class="btn o" data-dxpv${BUSY ? " disabled" : ""} title="ดูตัวอย่างเอกสารทุกฉบับที่เลือกในหน้าเว็บก่อนพิมพ์หรือดาวน์โหลด">👁️ ดูตัวอย่าง</button>${PICK.size > 1 ? `<button type="button" class="btn o" data-dxe="dir"${BUSY ? " disabled" : ""} title="บันทึกทุกฉบับที่เลือกรวมในโฟลเดอร์ชื่อบุคคล (Chrome / Edge บนคอม = เลือกที่เก็บ ; อื่น ๆ = ไฟล์ zip)">${IC("doc", 15)} เซฟไฟล์ ${[...PICK].sort((a, b) => a - b).map((j) => (D[j] && KN[D[j].k]) || "เอกสาร").join(" + ")}</button>` : ""}<button type="button" class="btn" data-dxe="docx"${BUSY ? " disabled" : ""}>${IC("down", 15)} Word${PICK.size > 1 ? " แยกไฟล์" : ""}</button>${D[0] && D[0].gen ? "" : `<button type="button" class="btn o" data-dxe="pdf"${BUSY ? " disabled" : ""}>${IC("down", 15)} PDF</button>`}${infoI("PDF แปลงผ่าน Google Drive ของคดี ใช้กับประเด็นคำถามและเอกสารแนบท้าย · ร่างคำให้การ (แบบพิมพ์ตำรวจ ส ๕๖) ได้เป็น Word เพราะตัวแปลงของ Google ทำหัวแบบพิมพ์เพี้ยน")}</div>`;
  }
  function draw() {
    { const mb = $("#modalBox"); if (mb && mb.firstElementChild && !mb.querySelector(".dxh")) return; }   /* หน้าต่างอื่น (ข้อเสนอของ AI ฯลฯ) อยู่บนจอ = ไม่วาดทับ */
    const o = V, sc = $("#modalBox .dxb"), st = sc ? sc.scrollTop : 0;
    if (QN()) {
      $("#modalBox").innerHTML = drawMac();
      const dz = $("#dxDrop");
      if (dz) {
        dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("over"); };
        dz.ondragleave = () => dz.classList.remove("over");
        dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove("over"); if (e.dataTransfer && e.dataTransfer.files.length) fAdd({ files: e.dataTransfer.files }); };
      }
    } else {
      $("#modalBox").innerHTML = `<div class="dxh"><h3>${IC("doc", 19)} เตรียมเอกสารก่อนส่งออก</h3><button type="button" class="ibx" data-dxc title="ปิด" aria-label="ปิด">✕</button></div><div class="dxb">
      <div class="dxd">${D.map((x, i) => `<button type="button" class="chip${PICK.has(i) ? " on" : ""}" data-dxd="${i}" aria-pressed="${PICK.has(i)}">${PICK.has(i) ? "✓ " : ""}${KN[x.k]}</button>`).join("")}${infoI("เลือกได้หลายฉบับ ข้อมูลที่กรอกใช้กับทุกฉบับของคนนี้ · ระบบอ่านไฟล์ล่าสุดจาก Drive แล้วใส่เฉพาะช่องที่กรอก คำตอบที่พิมพ์ไว้ในไฟล์ไม่เปลี่ยน และไม่แก้ไฟล์ใน Drive · ช่องที่เว้นว่างคงตามไฟล์เดิม · ค่าที่กรอกจำไว้ในเครื่องนี้")}</div>
      <section><h4>ผู้ให้ถ้อยคำ</h4><div class="dxg">${inp("w.pre", "คำนำหน้า / ยศ", o.w.pre, { c: "s" })}${inp("w.nm", "ชื่อ สกุล", o.w.nm, { c: "l" })}<label><span>ฐานะ</span><input data-dx="w.role" list="dxRl" value="${E(o.w.role)}" placeholder="${D[0] && D[0].gen ? "ผู้ให้ถ้อยคำ" : "ตามไฟล์"}" autocomplete="off"></label><datalist id="dxRl">${ROLES.map((r) => `<option value="${r}"></option>`).join("")}</datalist>${inp("w.date", "วันที่สอบ", o.w.date, { t: "date" })}${inp("w.time", "เวลา", o.w.time, { t: "time", c: "s" })}</div></section>
      <section><h4>พนักงานสอบสวน <button type="button" class="chip sm" data-dxa="invs">＋ เพิ่มคน</button></h4>${o.invs.map(invRow).join("")}</section>
      <section><h4>ผู้ร่วมเข้าฟังการสอบสวน ${ATT.map((r) => `<button type="button" class="chip sm" data-dxa="att" data-r="${r}">＋ ${r}</button>`).join("")}</h4>${o.att.map((a, i) => `<div class="dxr">${inp(`att.${i}.role`, "ฐานะ", a.role, { c: "s2" })}${inp(`att.${i}.nm`, "คำนำหน้า ชื่อ สกุล", a.nm)}${inp(`att.${i}.note`, /ทนาย/.test(a.role) ? "ใบอนุญาตเลขที่ / สำนักงาน" : "ตำแหน่ง / ความเกี่ยวข้อง", a.note, { c: "l" })}<button type="button" class="ibx" data-dxx="att.${i}" title="ลบแถว" aria-label="ลบแถว">✕</button></div>`).join("")}</section>
      <section><h4>คดี</h4><div class="dxg">${inp("c.caseNo", "คดีอาญาที่", o.c.caseNo, { ph: `เช่น 123/${new Date().getFullYear() + 543}` })}${inp("c.accuser", "ผู้กล่าวหา", o.c.accuser)}${inp("c.suspect", "ผู้ต้องหา", o.c.suspect)}${inp("c.at", "สอบสวนที่", o.c.at)}</div>
      <details open><summary>ผู้จัดทำเอกสารแนบท้าย</summary><div class="dxr"><button type="button" class="dxpb" data-dxp="mk" aria-expanded="${PK === "mk"}" title="เลือกจากรายชื่อ ตำแหน่งขึ้นเอง">เลือกชื่อ ▾</button>${inp("c.mkPre", "ยศ", o.c.mkPre, { c: "s" })}${inp("c.mkNm", "ชื่อ สกุล", o.c.mkNm)}${inp("c.mkPos", "ตำแหน่ง", o.c.mkPos, { c: "l", ph: "ขึ้นเองเมื่อเลือกชื่อ" })}${PK === "mk" ? `<div class="dxpk"><input type="search" id="dxQ" placeholder="พิมพ์ชื่อ / ยศ / ตำแหน่ง" aria-label="ค้นรายชื่อ" autocomplete="off"><div id="dxPL">${pickL("")}</div></div>` : ""}</div></details></section></div>
      ${DONE.length && !BUSY ? `<div class="dxdone"><b>${IC("doc", 15)} ไฟล์ที่ทำเสร็จ</b>${DONE.map((f, i) => `<button type="button" class="dxob" data-dxo="${i}" title="${E(f[0])}">${/\.pdf$/i.test(f[0]) ? "PDF" : "Word"} · เปิด${KN[f[2]] ? " " + KN[f[2]] : ""}</button>`).join("")}</div>` : ""}<div class="dxf"><span class="dxst" id="dxSt" role="status">${HINT}</span>${PICK.size > 1 ? `<button type="button" class="btn o" data-dxe="dir"${BUSY ? " disabled" : ""} title="บันทึกทุกฉบับที่เลือกรวมในโฟลเดอร์ชื่อบุคคล (Chrome / Edge บนคอม = เลือกที่เก็บ ; อื่น ๆ = ไฟล์ zip)">${IC("doc", 15)} เซฟไฟล์ ${[...PICK].sort((a, b) => a - b).map((j) => (D[j] && KN[D[j].k]) || "เอกสาร").join(" + ")}</button>` : ""}<button type="button" class="btn" data-dxe="docx"${BUSY ? " disabled" : ""}>${IC("down", 15)} Word${PICK.size > 1 ? " แยกไฟล์" : ""}</button>${D[0] && D[0].gen ? "" : `<button type="button" class="btn o" data-dxe="pdf"${BUSY ? " disabled" : ""}>${IC("down", 15)} PDF</button>`}${infoI("PDF แปลงผ่าน Google Drive ของคดี ใช้กับประเด็นคำถามและเอกสารแนบท้าย · ร่างคำให้การ (แบบพิมพ์ตำรวจ ส ๕๖) ได้เป็น Word เพราะตัวแปลงของ Google ทำหัวแบบพิมพ์เพี้ยน")}</div>`;
    }
    const n = $("#modalBox .dxb"); if (n) n.scrollTop = st; if (PK >= 0 && window.innerWidth > 760) { const q = $("#dxQ"); if (q) q.focus(); }
  }
  function scGo() { scReset(); const i = [...PICK].find((j) => D[j] && D[j].k < 2), x = D[i]; let n = 0; try { const Q = x && qOf(x); n = Q ? Q.qa.length : 0; } catch (e) { } HINT = n ? `คิดคำถามใหม่ตามที่เลือกแล้ว ${n} ข้อ` : ""; draw(); }
  const say = (t) => { HINT = t; const s = $("#dxSt"); if (s) s.innerHTML = t; }, put = (k, v) => { const a = k.split("."); let o = V; a.slice(0, -1).forEach((x) => (o = o[x])); o[a[a.length - 1]] = v; };
  function keep() {                                                      // จำค่าที่กรอก (รายคน + ค่าร่วมของคดี) และใช้ร่วมกับร่างคำให้การของเว็บ
    const A = LS.get("cib_docx") || {}; A.p = A.p || {}; A.p[KEY] = { w: V.w, att: V.att, invs: V.invs, pr: V.pr || "" }; A.c = V.c; A.invs = V.invs; LS.set("cib_docx", A); if (typeof TD === "undefined" || !TD.meta) return; const M = TD.meta;
    if (V.c.caseNo) M.caseNo = V.c.caseNo; ["accuser", "suspect", "at"].forEach((k) => { if (V.c[k]) M[k] = V.c[k]; }); if (invs().length) M.invs = invs(); if (maker()) M.maker = { name: maker(), pos: V.c.mkPos }; if (typeof tdSave === "function") tdSave(); if (typeof tdLearn === "function") try { tdLearn(); } catch (e) { }
  }
  window.dxOpen = async (docs, i, ap, op) => {
    tdStaffSync().then((n) => { if (n) toast(`แชร์ข้อมูล พงส. ที่เคยบันทึกในเครื่องนี้ให้ทีมแล้ว ${n} คน`); const p = $("#dxPL"), q = $("#dxQ"); if (p) p.innerHTML = pickL(q ? q.value : ""); });
    const x = docs[i]; D = docs.filter((q) => q.gen || gid(q.u)); PICK = new Set(x.gen || (op && op.all) ? D.map((q, j) => j) : [Math.max(0, D.indexOf(x))]); KEY = x.n; PK = -1; BUSY = 0; HINT = ""; SC = { camps: null, rels: null, add: 0, q: "", t: "" }; scVic.c = null;
    const A = LS.get("cib_docx") || {}, S = (A.p || {})[KEY], M = tdMeta(), mk = cut((M.maker && M.maker.name) || ""), bare = (t) => String(t || "").replace(/\s*\(.*\)\s*$/, ""), alt = () => { if (!x.gen || !window.qaSet) return ""; const f = qaSet.find(DB, x.n), g = qaSet.person(DB, x.n); return [f && f.name, g && g.name].map(bare).find((t) => cut(t).pre) || ""; }, c0 = cut(cut(bare(x.n)).pre ? bare(x.n) : alt() || bare(x.n));
    const iv = (L) => (L || []).filter((v) => v && (v.name || v.nm)).map((v) => { if (v.nm) { const s0 = sOf(v.sid) || tdStaffOf(full(v)); return { ...v, phone: v.phone || (s0 && s0.phone) || "" }; } const s = tdStaffOf(v.name), c = cut(v.name); return { pre: c.pre, nm: c.nm, pos: v.pos || (s && s.pos) || "", phone: v.phone || (s && s.phone) || "", sid: s ? s.k : "" }; }), I = iv(S && S.invs && S.invs.some((v) => v.nm) ? S.invs : A.invs && A.invs.some((v) => v.nm) ? A.invs : M.invs);
    V = { w: Object.assign({ pre: c0.pre, nm: c0.pre || x.gen ? c0.nm : "", role: "", phone: "", date: (ap && ap.d) || "", time: (ap && ap.t) || "" }, S && S.w), invs: I.length ? I : [{ pre: "", nm: "", pos: "", phone: "", sid: "" }], att: (S && S.att) || [], c: Object.assign({ caseNo: M.caseNo || "", accuser: M.accuser || "", suspect: M.suspect || "", at: M.at || "", mkPre: mk.pre, mkNm: mk.nm, mkPos: (M.maker && M.maker.pos) || "" }, A.c), pr: (S && S.pr) || pOf(KEY) || "" };
    DXP.set(KEY, V.pr || "");
    V.qm = ""; openModal("", "wide dxm" + (QN() ? " dxmac" : "")); draw(); const b = $("#modalBox"); b.oninput = onIn; b.onclick = onCl; b.onchange = onCh;
    if (!(await fresh(docs, i, ap)) || KEY !== x.n || $("#modal").hidden) return; draw(); const f0 = D.find((y) => y.k === 0); if (QN() && f0 && !f0.gen && !f0._f) { try { say("กำลังอ่านไฟล์ล่าสุดจาก Drive…"); await peek(f0); HINT = ""; if (KEY !== x.n || $("#modal").hidden) return; draw(); } catch (e) { HINT = ""; draw(); } }
    if ((S && S.w) || x.gen) return; try { say("กำลังอ่านไฟล์ล่าสุดจาก Drive…"); const p = await peek(x); if (KEY !== x.n || $("#modal").hidden) return; if (p.n) { const c = cut(p.n); V.w.pre = c.pre; V.w.nm = c.nm; } if (p.r) V.w.role = p.r; HINT = ""; draw(); } catch (e) { say(`<span class="er">${E(e.message)}</span>`); }
  };
  const onIn = (e) => { const t = e.target; if (t.id === "dxQ") { $("#dxPL").innerHTML = pickL(t.value); return; } if (t.id === "dxRq") { SC.q = t.value; const s0 = t.selectionStart; draw(); const n = $("#dxRq"); if (n) { n.focus(); n.setSelectionRange(s0, s0); } return; } if (t.id === "dxRt") { SC.t = t.value; return; } if (t.id === "dxPr") { V.pr = t.value; DXP.set(KEY, t.value); return; } if (t.dataset.dx) put(t.dataset.dx, t.value); };
  const onCh = (e) => { if (e.target.id === "dxFi") return fAdd(e.target); if (e.target.dataset.dx === "c.mkNm" && !V.c.mkPos) { const k = ns(full({ pre: V.c.mkPre, nm: V.c.mkNm })), s = staff().find((z) => ns(z.name) === k || ns(cut(z.name).nm) === ns(V.c.mkNm)); if (s) { const c = cut(s.name); Object.assign(V.c, { mkPre: V.c.mkPre || c.pre, mkPos: s.pos || "" }); keep(); return draw(); } } if (!/^invs\./.test(e.target.dataset.dx || "")) return; setTimeout(() => { if (BUSY || $(".dxask")) return; const a = document.activeElement, f = a && a.dataset && a.dataset.dx; draw(); const n = f && $(`#modalBox [data-dx="${f}"]`); if (n) n.focus(); }, 120); };   // แก้ชื่อ / ยศ / ตำแหน่งแล้ว = แสดงเทียบกับรายชื่อเดิม
  const onCl = (e) => {
    const b = (s) => e.target.closest(s); let x; if (b(".dxask")) return; if (b("[data-dxc]")) { keep(); closeModal(); return; }
    if ((x = b("[data-dxd]"))) { const i = +x.dataset.dxd; if (!PICK.has(i)) PICK.add(i); else if (PICK.size > 1) PICK.delete(i); return draw(); }
    if ((x = b("[data-dxq]"))) { V.qm = x.dataset.dxq; return draw(); }
    if ((x = b("[data-dxsc]"))) { const k = x.dataset.dxsc; SC.camps = k === "all" ? null : k === "vic" ? new Set(scVic()) : new Set([String((DB.start && DB.start.camp_id) || "")]); return scGo(); }
    if ((x = b("[data-dxcp]"))) { const id = x.dataset.dxcp, all = qaSet.camps(DB).map((c) => c.id), S = SC.camps ? new Set(SC.camps) : new Set(all); if (S.has(id)) { if (S.size === 1) { toast("ต้องเลือกอย่างน้อย 1 เรื่อง"); return; } S.delete(id); } else S.add(id); SC.camps = S.size === all.length ? null : S; return scGo(); }
    if ((x = b("[data-dxrl]"))) { const R = scRel().map((z) => Object.assign({}, z)), z = R.find((y) => y.k === x.dataset.dxrl); if (z) z.on = z.on === false; SC.rels = R; return scGo(); }
    if ((x = b("[data-dxra]"))) { SC.add = SC.add ? 0 : 1; return draw(); }
    if ((x = b("[data-dxrp]"))) { const R = scRel().map((z) => Object.assign({}, z)), t = ($("#dxRt") || {}).value || SC.t || ""; R.push({ k: x.dataset.dxrp, nm: x.dataset.n, l: t && t !== "อื่น ๆ" ? t : "", src: "เพิ่มโดยพนักงานสอบสวน", deg: 0, on: true }); SC.rels = R; SC.q = ""; return scGo(); }
    if ((x = b("[data-dxs]")) && PK === "mk") { const s = sOf(x.dataset.dxs), c = cut(s.name); Object.assign(V.c, { mkPre: c.pre, mkNm: c.nm, mkPos: s.pos || "" }); PK = -1; keep(); return draw(); }
    if ((x = b("[data-dxs]"))) { const s = sOf(x.dataset.dxs), c = cut(s.name); Object.assign(V.invs[PK], { pre: c.pre, nm: c.nm, pos: s.pos || "", phone: s.phone || "", sid: s.k }); PK = -1; return draw(); }
    if ((x = b("[data-dxp]"))) { const k = x.dataset.dxp === "mk" ? "mk" : +x.dataset.dxp; PK = PK === k ? -1 : k; return draw(); }
    if ((x = b("[data-dxa]"))) { if (x.dataset.dxa === "invs") { V.invs.push({ pre: "", nm: "", pos: "", phone: "", sid: "" }); PK = V.invs.length - 1; } else V.att.push({ role: x.dataset.r, nm: "", note: "" }); return draw(); }
    if ((x = b("[data-dxx]"))) { const [k, i] = x.dataset.dxx.split("."); V[k].splice(+i, 1); if (!V.invs.length) V.invs.push({ pre: "", nm: "", pos: "", phone: "", sid: "" }); PK = -1; return draw(); }
    if ((x = b("[data-dxrs]"))) { const v = V.invs[+x.dataset.dxrs], s = sOf(v.sid), c = cut(s.name); Object.assign(v, { pre: c.pre, nm: c.nm, pos: s.pos || "", phone: s.phone || "" }); return draw(); }
    if ((x = b("[data-dxsv]"))) { const v = V.invs[+x.dataset.dxsv]; ask([v]).then((a) => { if (a === "save") { saveStaff(v); toast("บันทึกทับข้อมูลในรายชื่อแล้ว (เครื่องนี้)"); draw(); } }); return; }
    if ((x = b("[data-dxjmp]"))) { const t = document.getElementById(x.dataset.dxjmp); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (b("[data-dxiv]")) { keep(); const c = window.dxIv.ctx(); closeModal(); if (window.ivCss) ivCss(); return ivOpen(c); }
    if (b("[data-dxguide]")) { if (window.ivCss) ivCss(); if (window.ivGuide) ivGuide(0); return; }
    if (b("[data-dxla]")) return lAdd();
    if ((x = b("[data-dxfx]"))) { const F = fOf(KEY).slice(); F.splice(+x.dataset.dxfx, 1); DXF.set(KEY, F); scReset(); return draw(); }
    if (b("[data-dxai]")) { keep(); return ivDraftAi(Object.assign(window.dxIv.ctx(), { files: fOf(KEY), prompt: pOf(KEY) }), () => { scReset(); openModal("", "wide dxm" + (QN() ? " dxmac" : "")); draw(); const m = $("#modalBox"); m.oninput = onIn; m.onclick = onCl; m.onchange = onCh; }); }
    if ((x = b("[data-dxo]"))) { const f = DONE[+x.dataset.dxo]; if (!f) return; if (/\.pdf$/i.test(f[0])) { const u = URL.createObjectURL(f[1]); const w = window.open(u, "_blank", "noopener"); if (!w) download2(f[0], f[1]); setTimeout(() => URL.revokeObjectURL(u), 60000); } else download2(f[0], f[1]); return; }   /* Word = ส่งให้เบราว์เซอร์เปิด (คอม = เปิดจากแถบดาวน์โหลด / iPad iPhone = ตัวดูไฟล์) */
    if (b("[data-dxpv]")) { keep(); return openPreview(); }
    if ((x = b("[data-dxgo]"))) { const k = x.dataset.dxgo; $("#dxRm") && $("#dxRm").remove(); if (k === "x") return; AINO.add(KEY); return k === "dir" ? saveDir() : run(k); }
    if ((x = b("[data-dxe]"))) { const k = x.dataset.dxe;   /* ยังไม่ได้ให้ AI ทบทวน = เตือนก่อน (ผู้ใช้สั่ง 16 ธ.ค. 69) กดทบทวนได้ในหน้าต่างเตือนเลย */
      if (QN() && window.ivDraftAi && !revOk(KEY) && !AINO.has(KEY)) { const nf = fOf(KEY).length; $("#dxRm") && $("#dxRm").remove(); $("#modalBox").insertAdjacentHTML("beforeend", `<div id="dxRm" class="dxrm"><div class="dxrmb"><h4>${IC("spark", 18)} ควรให้ AI ทบทวนคำถามก่อนสร้างไฟล์</h4><p>${nf ? `แนบเอกสารไว้ ${nf} รายการ แต่ยังไม่ได้ให้ AI อ่านและเสนอคำถามจากเอกสารนั้น` : "ยังไม่ได้ให้ AI ทบทวนคำถามกับข้อมูลล่าสุด (ข่าว คำให้การของผู้อื่น เส้นเงิน)"} — AI จะเสนอคำถามเพิ่ม / แก้ข้อเดิม ให้เลือกยืนยันทีละข้อ แล้วค่อยสร้างไฟล์</p><div class="dxrmf"><button type="button" class="btn" data-dxai>${IC("spark", 15)} ให้ AI ทบทวนก่อน</button><button type="button" class="btn o" data-dxgo="${k}">สร้างไฟล์เลย ไม่ทบทวน</button><button type="button" class="btn o" data-dxgo="x">ยกเลิก</button></div></div></div>`); return; }
      return k === "dir" ? saveDir() : run(k); }
  };
  const devId = () => { let d = LS.get("cib_dev"); if (!d || typeof d !== "string") { d = Math.random().toString(36).slice(2, 8); LS.set("cib_dev", d); } return d; };
  async function toPdf(F) {                                              // Google แปลง Word -> PDF ผ่านไฟล์ชั่วคราวใน Drive ของคดี
    if (typeof hubCall !== "function") throw new Error("เว็บนี้ยังไม่มีตัวแปลง PDF ให้ดาวน์โหลด Word แล้วบันทึกเป็น PDF");
    const L = [...F].map(([k, b]) => [k, /^word\/.*\.xml$/.test(k) ? new TextDecoder().decode(b).replace(/TH Sarabun ?(?:PSK|New|IT[9๙])/g, "Sarabun") : b]), u8 = new Uint8Array(await (await zipPack(L, TD_DOCX)).arrayBuffer()); let s = "", err = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    const r = await hubCall("putDoc", { key: "PDF-TMP", name: `_ไฟล์ชั่วคราวสำหรับแปลง PDF ${devId()} (ลบได้).docx`, b64: btoa(s) }), id = gid(r.url); if (!id) throw new Error("Drive ไม่ตอบที่อยู่ไฟล์");
    for (let k = 0; k < 4; k++) { try { const q = await fetch(`https://docs.google.com/document/d/${id}/export?format=pdf`, { cache: "no-store" }); if (q.ok) { const b = await q.blob(); if (b.size > 800) return b; } err = String(q.status); } catch (e) { err = "เครือข่าย"; } await new Promise((z) => setTimeout(z, 1500 * (k + 1))); }
    throw new Error(`แปลงเป็น PDF ไม่ได้ (${err}) ให้ดาวน์โหลด Word แทน`);
  }
  /* ตัวแปลงของ Google เว้นบรรทัดกว้างกว่า Word : เอกสารแนบท้ายต้องได้จำนวนแผ่นเท่าที่เขียนในเอกสาร ไม่เท่า = จัดให้กระชับแล้วแปลงใหม่ ยังไม่เท่า = ให้ไฟล์ Word แทน */
  const pgs = async (b) => (new TextDecoder("latin1").decode(await b.arrayBuffer()).match(/\/Type\s*\/Page\b/g) || []).length;
  function want(F) { return el(parse(F.get("word/document.xml")), "p").reduce((a, p) => a + +((/เอกสารแนบท้ายนี้ จำนวน\s*(\d+)\s*แผ่น/.exec(zs(txt(p))) || [])[1] || 0), 0); }
  function tight(F) {
    let x = new TextDecoder().decode(F.get("word/document.xml")); const sc = (v) => Math.round(v * 0.72);
    x = x.replace(/<w:pgMar [^>]*>/g, (m) => m.replace(/w:top="\d+"/, 'w:top="680"').replace(/w:bottom="\d+"/, 'w:bottom="460"').replace(/w:footer="\d+"/, 'w:footer="200"')).replace(/(<(?:wp:extent|a:ext) )cx="(\d+)" cy="(\d+)"/g, (m, a, w, h) => `${a}cx="${sc(+w)}" cy="${sc(+h)}"`);
    x = x.replace(/w:line="(\d+)"( w:lineRule="auto")?/g, (m, n, a) => (+n > 200 ? `w:line="${Math.round(+n * 0.85)}"${a || ""}` : m)); F.set("word/document.xml", new TextEncoder().encode(x)); return F;
  }
  function noTot(F) { for (const [k, b] of [...F]) if (/^word\/header\d*\.xml$/.test(k)) { const d = parse(b); let ch = 0; for (const p of el(d, "p")) { const R = el(p, "r"), i = R.findIndex((q) => el(q, "instrText").some((z) => /SECTIONPAGES/.test(z.textContent))); if (i < 0) continue; let a = i, z = i, dp = 0; const fc = (q) => el(q, "fldChar").map((c) => c.getAttributeNS(WN, "fldCharType")); while (a > 0 && !fc(R[a]).includes("begin")) a--; while (z < R.length - 1 && !fc(R[z]).includes("end")) z++; if (a > 0 && txt(R[a - 1]) === "" && el(R[a - 1], "t").some((t) => t.textContent.trim() === "/")) a--; else if (a > 0) { const t = el(R[a - 1], "t").pop(); if (t) t.textContent = t.textContent.replace(/\/\s*$/, ""); } R.slice(a, z + 1).forEach((q) => q.remove()); ch = 1; } if (ch) F.set(k, ser(d)); } return F; }   // Google ไม่มีฟิลด์จำนวนแผ่นของส่วน : "แผ่นที่ 1/" -> "แผ่นที่ 1"
  async function pdfOf(x) {
    const F = await build(x, true); if (x.k !== 2) return toPdf(noTot(F)); const n = want(F); if (!n) return null; let b = await toPdf(F); if ((await pgs(b)) === n) return b;
    say("จัดหน้าให้พอดีแล้วแปลงใหม่…"); b = await toPdf(tight(F)); return (await pgs(b)) === n ? b : null;
  }
  /* ทำไฟล์ 1 ฉบับ : อ่านจาก Drive ไม่ได้ = ใช้ร่างจากข้อมูลล่าสุดแทน (บอกในสถานะ ; คำตอบที่พิมพ์ไว้ในไฟล์ Drive จะไม่มาด้วย) */
  async function fileOf(x, pdf) {
    const gen = async (y) => (y.k === 2 ? await annexGen(y) : y.k === 1 ? await qGen(y) : await zipPack([...(await build(y, false))], TD_DOCX));
    if (x.gen) return { b: await gen(x) };
    try { return { b: await zipPack([...(await build(x, false))], TD_DOCX) }; }
    catch (e) { if (!/Drive/.test(String(e.message || e)) || !QN()) throw e; const y = Object.assign({}, x, { gen: 1, u: "", accs: x.accs || [] }); return { b: await gen(y), fb: 1 }; }
  }
  async function saveDir() {                                              /* บันทึกทุกฉบับที่เลือกลงโฟลเดอร์ของบุคคลเดียว (ผู้ใช้สั่ง 16 ธ.ค. 69) : Chrome / Edge บนคอม = เลือกโฟลเดอร์แล้วสร้างโฟลเดอร์ย่อยชื่อบุคคล ; เบราว์เซอร์อื่น = ไฟล์ zip ที่มีโฟลเดอร์ชื่อบุคคล */
    if (BUSY) return; keep(); const L = [...PICK].sort((a, b) => a - b).map((i) => D[i]); if (!L.length) return; const nm = full(V.w) || KEY, fold = fName(["ชุดสอบปากคำ", nm, V.w.date ? tdDTh(V.w.date) : ""].filter(Boolean), "x").replace(/\.x$/, "");
    let dir = null; if (window.showDirectoryPicker) { try { const h = await showDirectoryPicker({ id: "cibiv", mode: "readwrite" }); dir = await h.getDirectoryHandle(fold, { create: true }); } catch (e) { if (e && e.name === "AbortError") return; dir = null; } }
    BUSY = 1; DONE = []; draw(); const out = [], fb = []; let n = 0;
    try { for (const x of L) { say(`กำลังทำ ${KN[x.k]} ${++n}/${L.length}…`); const r = await fileOf(x); if (r.fb) fb.push(KN[x.k]); out.push([`${x.k + 1} ${KN[x.k]} - ${nm}.docx`, r.b]); DONE.push([`${x.k + 1} ${KN[x.k]} - ${nm}.docx`, r.b, x.k]); }
      if (dir) { for (const [f, b] of out) { const h = await dir.getFileHandle(f, { create: true }), w = await h.createWritable(); await w.write(b); await w.close(); } HINT = `<span class="ok">บันทึก ${out.length} ไฟล์ลงโฟลเดอร์ "${E(fold)}" แล้ว</span>`; }
      else { const F = await Promise.all(out.map(async ([f, b]) => [`${fold}/${f}`, new Uint8Array(await b.arrayBuffer())])); download2(`${fold}.zip`, await zipStore(F, "application/zip")); HINT = `<span class="ok">ดาวน์โหลด ${out.length} ไฟล์รวมในไฟล์ zip (แตกไฟล์แล้วได้โฟลเดอร์ "${E(fold)}")</span>`; }
      if (fb.length) HINT += ` · <span class="er">${fb.join(" , ")} อ่านจาก Drive ไม่ได้ ใช้ร่างจากข้อมูลล่าสุดแทน (ไม่มีคำตอบที่พิมพ์ไว้ในไฟล์ Drive)</span>`;
    } catch (e) { HINT = `<span class="er">${E(e.message || e)}</span>`; } BUSY = 0; if (!$("#modal").hidden) draw();
  }
  async function run(ext) {
    if (BUSY) return; const ch = V.invs.filter((v) => v.nm && v.sid && !same(v)); if (ch.length) { const a = await ask(ch); if (!a) return; if (a === "save") { ch.forEach(saveStaff); toast("บันทึกทับข้อมูลในรายชื่อแล้ว (เครื่องนี้)"); } }
    keep(); BUSY = 1; PK = -1; DONE = []; draw(); const L = [...PICK].sort((a, b) => a - b).map((i) => D[i]); let n = 0; const wd = [];   // wd = แบบพิมพ์ ส ๕๖ ให้เป็น Word (ตัวแปลงของ Google ทำหัวแบบพิมพ์เพี้ยน)
    try { for (const x of L) { say(`กำลังทำ ${KN[x.k]} ${++n}/${L.length}${ext === "pdf" ? " (แปลง PDF ใช้เวลา 5–20 วินาที)" : ""}…`); const P = ext === "pdf" && x.k !== 0 ? await pdfOf(x) : null, pdf = !!P, nm = fName([KN[x.k], full(V.w) || x.n, V.w.date ? tdDTh(V.w.date) : ""].filter(Boolean), pdf ? "pdf" : "docx"); if (ext === "pdf" && !pdf) wd.push(KN[x.k]); const bb = P || await (async () => { const r = await fileOf(x); if (r.fb) wd.push("__fb" + KN[x.k]); return r.b; })(); DONE.push([nm, bb, x.k]); download2(nm, bb); if (L.length > 1) await new Promise((z) => setTimeout(z, 500)); } const fbs = wd.filter((z) => /^__fb/.test(z)).map((z) => z.slice(4)); wd.splice(0, wd.length, ...wd.filter((z) => !/^__fb/.test(z))); HINT = `<span class="ok">ดาวน์โหลดแล้ว ${L.length} ไฟล์</span>${fbs.length ? ` · <span class="er">${fbs.join(" , ")} อ่านจาก Drive ไม่ได้ ใช้ร่างจากข้อมูลล่าสุดแทน (ไม่มีคำตอบที่พิมพ์ไว้ในไฟล์ Drive)</span>` : ""}${wd.length ? ` · ${wd.join(" , ")} ได้เป็น Word (แปลงแล้วหน้าไม่ตรง) — เปิดใน Word แล้วสั่งพิมพ์หรือบันทึกเป็น PDF` : ""}`; }
    catch (e) { HINT = `<span class="er">${E(e.message || e)}</span>`; } BUSY = 0; if (!$("#modal").hidden) draw();
  }
  /* ---------- ตัวอย่างเอกสารก่อนส่งออก / พิมพ์ในหน้าเว็บ (A4 Preview) ---------- */
  function pvFormHTML(R, qaList, titleLabel) {
    const v = R.v || {}, d = dP(V.w.date), I = invs(), A = atts(), nm = V.w.nm ? full(V.w) : (v.name || KEY), role = V.w.role || v.roleAs || "ผู้ให้ถ้อยคำ";
    const station = v.station || (tdMeta().station || ""), khet = v.khet || "", prov = v.province || (tdMeta().province || "");
    const day = d ? TH(d.d) : (v.day || "………"), mon = d ? d.m : (v.month || "………………"), yr = d ? TH(d.y) : (v.y ? TH(v.y) : "๒๕……");
    const acc = V.c.accuser || v.accuser || "……………………………………", sus = V.c.suspect || v.suspect || "……………………………………", at = V.c.at || v.at || "……………………………………";
    const invTxt = I.length ? I.map((z) => [z.name, z.pos].filter(Boolean).join(" ")).join(" , ") : (v.before || "……………………………………");
    const pers = [v.age ? `อายุ ${TH(v.age)} ปี` : "", v.race ? `เชื้อชาติ ${v.race}` : "", v.nationality ? `สัญชาติ ${v.nationality}` : "", v.religion ? `ศาสนา ${v.religion}` : "", v.occupation ? `อาชีพ ${v.occupation}` : ""].filter(Boolean).join("  ");
    const addr = [v.houseNo ? `บ้านเลขที่ ${TH(v.houseNo)}` : "", v.moo ? `หมู่ที่ ${TH(v.moo)}` : "", v.tambon ? `แขวง/ตำบล ${v.tambon}` : "", v.amphoe ? `เขต/อำเภอ ${v.amphoe}` : "", v.changwat ? `จังหวัด ${v.changwat}` : ""].filter(Boolean).join("  ");
    const par = [v.father ? `ชื่อบิดา ${v.father}` : "", v.mother ? `ชื่อมารดา ${v.mother}` : ""].filter(Boolean).join("  ");
    const qaH2 = (qaList || []).map((q, idx) => {
      const ans = String(q.a || "").trim(), empty = !ans || /^[.…\s]+$/.test(ans);
      const ansHtml = empty ? '<span class="dots">…………………………………………………………………………………………………………</span>' : E(ans).replace(/\n\n+/g, '</p><p class="ap">').replace(/\n/g, "<br>");
      return `<div class="qa"><p class="qp"><span class="qno">ข้อ ${idx + 1}</span><b>ถาม</b><span class="qt">${E(q.q || "")}</span></p><p class="ap${q.red ? " red" : ""}"><b>ตอบ</b><span class="at">${ansHtml}</span></p></div>`;
    }).join("");
    const signers = [{ role, name: nm }].concat(
      (I.length ? I : [{ name: "", pos: "" }]).map((z, idx) => ({ role: idx === 0 ? "พนักงานสอบสวน / ผู้บันทึก / ผู้อ่าน" : "พนักงานสอบสวน", name: z.name })),
      A.map((a) => ({ role: a.role || "ผู้ร่วมฟัง", name: [a.name, a.note].filter(Boolean).join(" ") }))
    );
    const sigHtml = `<div class="sigs">${signers.map((s) => `<div class="sg"><p>(ลงชื่อ) ........................................................ ${E(s.role)}</p><p class="sn">(${E(s.name || "........................................................")})</p></div>`).join("")}</div>`;
    const attLine = A.length ? `<p class="attline"><b>มีผู้ร่วมฟังการสอบปากคำ ได้แก่</b> ${A.map((a) => `${E(a.name || "………………")} (${E(a.role)})`).join(" , ")}</p>` : "";
    return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>${E(titleLabel || "ร่างคำให้การ")} - ${E(nm)}</title><style>
      @page{size:A4 portrait;margin:20mm 18mm 20mm 26mm}
      body{font-family:"TH SarabunPSK","TH Sarabun New",Sarabun,"Leelawadee UI",sans-serif;font-size:16pt;line-height:1.42;color:#111;margin:0;background:#E5E9F0}
      .sheet{background:#fff;width:210mm;min-height:297mm;box-sizing:border-box;margin:18px auto;padding:20mm 18mm 22mm 26mm;box-shadow:0 6px 26px rgba(15,23,42,.18);border-radius:4px}
      .code{text-align:right;font-size:13pt;color:#333;margin:0 0 2pt}
      h1{text-align:center;font-size:19pt;margin:2pt 0 8pt;font-weight:700}
      .hd{border:1pt solid #222;padding:8pt 11pt;margin-bottom:10pt;font-size:15pt;line-height:1.45}
      .hd p{margin:0 0 3pt}.hd b{font-weight:700}.hd .row2{display:flex;justify-content:space-between;gap:12pt;flex-wrap:wrap}
      .attline{margin:6pt 0 8pt;padding:5pt 9pt;background:#F7F9FC;border-left:3pt solid #0A84FF;font-size:14.5pt}
      .qa{margin:0 0 8pt;break-inside:avoid-page}
      .qp,.ap{margin:0 0 2pt;display:flex;gap:8pt;align-items:baseline}
      .qp b,.ap b{flex:none;width:30pt;font-weight:700}.qt,.at{flex:1;min-width:0;text-align:justify}
      .ap.red .at{color:#C62828}
      .qno{display:inline-block;font-size:10.5pt;font-weight:700;color:#0A6CFF;background:#EBF4FF;border-radius:99px;padding:0 6pt;margin-right:4pt;vertical-align:1pt}
      .dots{color:#78909C}
      .close{text-indent:2.5em;margin:14pt 0 12pt;font-weight:700}
      .sigs{margin-top:16pt;display:grid;grid-template-columns:1fr;gap:10pt;padding-left:28%;text-align:center}
      .sg{break-inside:avoid}.sg p{margin:0}.sn{color:#222}
      @media print{body{background:#fff}.sheet{width:auto;min-height:auto;margin:0;padding:0;box-shadow:none;border-radius:0}.qno{display:none}.attline{background:none;border-left:0;padding:0}}
    </style></head><body><div class="sheet">
      <p class="code">(ส ๕๖ - ๔)</p>
      <h1>บันทึกคำให้การของ${E(role)}</h1>
      <div class="hd">
        <div class="row2"><span><b>สถานีตำรวจ / หน่วย</b> ${E(station || "………………")}</span><span><b>วันที่</b> ${E(day)} <b>เดือน</b> ${E(mon)} <b>พ.ศ.</b> ${E(yr)}</span></div>
        ${khet || prov ? `<p>${khet ? `<b>เขต/อำเภอ</b> ${E(khet)}  ` : ""}${prov ? `<b>จังหวัด</b> ${E(prov)}` : ""}</p>` : ""}
        <div class="row2"><span><b>ชื่อ</b> ${E(nm)}</span><span><b>ฐานะ</b> ${E(role)}${V.w.phone ? ` · <b>โทร.</b> ${E(V.w.phone)}` : ""}</span></div>
        ${pers ? `<p>${E(pers)}</p>` : ""}${addr ? `<p>${E(addr)}</p>` : ""}${par ? `<p>${E(par)}</p>` : ""}
        <p><b>คดีระหว่าง</b> ${E(acc)} <b>ผู้กล่าวหา</b> &nbsp;&nbsp; ${E(sus)} <b>ผู้ต้องหา</b></p>
        <p><b>ต่อหน้า</b> ${E(invTxt)}</p>
        <p><b>สอบสวนที่</b> ${E(at)}${V.w.time ? ` &nbsp;&nbsp; <b>เวลา</b> ${E(TH(V.w.time.replace(":", ".")))} น.` : ""}</p>
      </div>
      ${attLine}
      ${qaH2 || '<p style="color:#666;text-align:center;margin:20pt 0">(ยังไม่มีคำถามในร่างคำให้การ)</p>'}
      <p class="close">${E(R.closing || "อ่านให้ฟังแล้วรับรองว่าถูกต้อง จึงให้ลงลายมือชื่อไว้เป็นสำคัญ")}</p>
      ${sigHtml}
    </div></body></html>`;
  }
  function pvIssueHTML(x) {
    const Q = qOf(x), nm = full(V.w) || x.n, I = invs(), F = fOf(KEY), A = genAnx(x) || [];
    const inv = I.map((v) => [v.name, v.pos, v.phone ? `โทร. ${v.phone}` : ""].filter(Boolean).join(" ")).join(" / ") || "………";
    const rows = (Q && Q.qa ? Q.qa : []).map((q, i) => `<tr><td class="c">${i + 1}</td><td><b>${E(q.t || "")}</b></td><td>${E(q.q || "")}</td><td class="src">${E(q.src || "-")}</td><td class="c">${E(String(q.el || "").split(/\s+/).filter((k) => k && k !== "P").join(", ") || "-")}</td><td>${E(q.a && !/^[.…\s]*$/.test(q.a) ? q.a : "-")}</td></tr>`).join("");
    return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>ประเด็นคำถาม - ${E(nm)}</title><style>
      @page{size:A4 landscape;margin:14mm}
      body{font-family:"TH SarabunPSK","TH Sarabun New",Sarabun,sans-serif;font-size:14.5pt;line-height:1.35;color:#111;margin:0;background:#E5E9F0}
      .sheet{background:#fff;width:297mm;min-height:210mm;box-sizing:border-box;margin:16px auto;padding:14mm;box-shadow:0 6px 26px rgba(15,23,42,.18);border-radius:4px}
      h1{text-align:center;font-size:19pt;color:#00264D;margin:0 0 2pt}h2{text-align:center;font-size:15pt;margin:0 0 10pt;font-weight:700;border-bottom:2pt solid #FFD403;padding-bottom:6pt}
      table{border-collapse:collapse;width:100%;margin-bottom:10pt}th,td{border:.75pt solid #455A64;padding:4pt 6pt;vertical-align:top;text-align:left}
      th{background:#00264D;color:#fff;text-align:center;font-weight:700}.meta th{background:#EEF3F8;color:#00264D;text-align:left;width:180pt}
      td.c{text-align:center;white-space:nowrap}td.src{color:#37474F;font-size:13.5pt}tr{break-inside:avoid}
      @media print{body{background:#fff}.sheet{width:auto;min-height:auto;margin:0;padding:0;box-shadow:none}}
    </style></head><body><div class="sheet">
      <h1>ประเด็นคำถามประกอบการสอบปากคำ (เฉพาะพนักงานสอบสวน)</h1>
      <h2>${E(nm)} (${E(V.w.role || "ผู้ให้ถ้อยคำ")})${V.c.caseNo ? ` · คดีอาญาที่ ${E(V.c.caseNo)}` : ""}</h2>
      <table class="meta">
        <tr><th>วันที่สอบ</th><td>${E(dTxt() || "………")}</td></tr>
        <tr><th>พนักงานสอบสวน</th><td>${E(inv)}</td></tr>
        <tr><th>พยานเอกสารที่นำมาแสดง</th><td>${F.length ? F.map((f, i) => `${i + 1}. ${E(f.name || f.url)}`).join("<br>") : "ไม่มี"}</td></tr>
        <tr><th>เอกสารแนบท้าย</th><td>${A.length ? A.map((t, i) => `${i + 1}. ${E(t.title)}`).join("<br>") : "ไม่มี"}</td></tr>
      </table>
      <table><thead><tr><th style="width:32pt">ข้อ</th><th style="width:110pt">หัวข้อ</th><th style="width:28%">คำถาม</th><th style="width:28%">ข้อเท็จจริงสำหรับผู้สอบ (ไม่อ่านให้ฟัง)</th><th style="width:72pt">องค์ประกอบ</th><th>แนวคำตอบ</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="c">ไม่มีรายการคำถาม</td></tr>'}</tbody></table>
    </div></body></html>`;
  }
  async function pvBuildTab(x, qaOverride) {
    if (x.k === 0) {
      let R = null;
      if (!x.gen && !qaOverride && gid(x.u)) {
        try { const F = new Map(await unzip(await load(x))); R = await formRead(F, await tdForm()); } catch (e) { R = null; }
      }
      if (!R) R = blank(x);
      let qaList = R.qa || [];
      if (qaOverride) qaList = qaOverride;
      else { const Q = qOf(x); if (Q && qNew(x, qaList)) qaList = qaSet.keep(Q.qa, qaList).qa; }
      return pvFormHTML(R, qaList, qaOverride ? "คำให้การฉบับ AI" : KN[0]);
    }
    if (x.k === 1) return pvIssueHTML(x);
    if (x.k === 2 && typeof tdAnnexHTML === "function") {
      const M = tdMeta(), nm = full(V.w) || x.n;
      Object.assign(M, { digits: "arabic", caseNo: V.c.caseNo || M.caseNo, accuser: V.c.accuser || M.accuser, suspect: V.c.suspect || M.suspect, at: V.c.at || M.at, invs: invs(), maker: V.c.mkNm ? { name: full({ pre: V.c.mkPre, nm: V.c.mkNm }), pos: V.c.mkPos || "" } : M.maker, others: atts().map((a) => ({ role: a.role, name: a.name })) });
      const A = genAnx(x) || [];
      return A.length ? tdAnnexHTML({ M, P: { date: V.w.date, time: V.w.time }, name: nm, roleAs: V.w.role || "ผู้ให้ถ้อยคำ", A, made: tdNow() }) : '<!doctype html><html lang="th"><body style="font-family:Sarabun,sans-serif;padding:40px;text-align:center;color:#555">ยังไม่มีตารางเอกสารแนบท้ายสำหรับบุคคลนี้</body></html>';
    }
    return '<!doctype html><html lang="th"><body style="font-family:Sarabun,sans-serif;padding:40px;text-align:center;color:#555">ไม่สามารถแสดงตัวอย่างเอกสารฉบับนี้ได้</body></html>';
  }
  async function openPreview(opts) {
    opts = opts || {};
    const list = opts.onlyForm ? [D.find((d) => d.k === 0) || D[0]].filter(Boolean)
      : opts.onlyIdx != null && D[opts.onlyIdx] ? [D[opts.onlyIdx]]
      : [...PICK].sort((a, b) => a - b).map((i) => D[i]).filter(Boolean);
    if (!list.length) return toast("ยังไม่ได้เลือกเอกสารที่จะดูตัวอย่าง");
    const old = document.getElementById("dxPrev"); if (old) old.remove();
    const ov = document.createElement("div"); ov.id = "dxPrev"; ov.className = "dxpv-ov";
    let curIdx = 0; const cache = new Map();
    const nm = full(V.w) || KEY;
    ov.innerHTML = `<div class="dxpv-box" role="dialog" aria-modal="true" aria-label="ตัวอย่างเอกสารก่อนส่งออก">
      <div class="dxpv-hd">
        <div class="dx-dots" aria-hidden="true"><button type="button" class="dx-dot r" data-pv="x" title="ปิดตัวอย่าง" aria-label="ปิด"></button><span class="dx-dot y"></span><span class="dx-dot g"></span></div>
        <b class="dxpv-t">👁️ ${E(opts.title || "ตัวอย่างเอกสารก่อนส่งออก")} — ${E(nm)}</b>
        ${list.length > 1 ? `<div class="dxpv-tabs">${list.map((x, i) => `<button type="button" class="${i === 0 ? "on" : ""}" data-pv="tab" data-i="${i}">${E(KN[x.k] || "เอกสาร")}</button>`).join("")}</div>` : ""}
        <div class="dxpv-act">
          <button type="button" class="dxw-btn" data-pv="print">🖨️ สั่งพิมพ์ / PDF</button>
          <button type="button" class="dxw-btn p" data-pv="docx">${IC("down", 15)} ดาวน์โหลด Word</button>
          <button type="button" class="ibx" data-pv="x" title="ปิด" aria-label="ปิด">✕</button>
        </div>
      </div>
      <div class="dxpv-body"><div class="dxpv-load" id="dxPvLoad"><span class="spin"></span> กำลังสร้างตัวอย่างเอกสาร…</div><iframe id="dxPvIf" title="ตัวอย่างเอกสาร"></iframe></div>
    </div>`;
    document.body.appendChild(ov);
    const loadTab = async (i) => {
      curIdx = i;
      ov.querySelectorAll(".dxpv-tabs button").forEach((b, j) => b.classList.toggle("on", j === i));
      const ld = ov.querySelector("#dxPvLoad"), ifr = ov.querySelector("#dxPvIf");
      if (cache.has(i)) { if (ld) ld.hidden = true; ifr.srcdoc = cache.get(i); return; }
      if (ld) ld.hidden = false;
      try {
        const html = await pvBuildTab(list[i], opts.qaOverride);
        cache.set(i, html);
        if (curIdx === i) { ifr.srcdoc = html; if (ld) ld.hidden = true; }
      } catch (e) {
        if (ld) ld.innerHTML = `<span class="er">สร้างตัวอย่างไม่สำเร็จ : ${E(e.message || e)}</span>`;
      }
    };
    const closePv = () => { document.removeEventListener("keydown", onEsc, true); ov.remove(); };
    const onEsc = (e) => { if (e.key === "Escape") { e.stopPropagation(); closePv(); } };
    document.addEventListener("keydown", onEsc, true);
    ov.onclick = async (e) => {
      if (e.target === ov) return closePv();
      const b = e.target.closest("[data-pv]"); if (!b) return;
      const a = b.dataset.pv;
      if (a === "x") return closePv();
      if (a === "tab") return loadTab(+b.dataset.i);
      if (a === "print") { const ifr = ov.querySelector("#dxPvIf"); try { ifr.contentWindow.focus(); ifr.contentWindow.print(); } catch (err) { toast("สั่งพิมพ์ไม่ได้ : " + (err.message || err)); } return; }
      if (a === "docx") {
        b.disabled = true; const oldT = b.innerHTML; b.textContent = "กำลังสร้าง Word…";
        try {
          if (opts.qaOverride) { download2(window.dxIv.name(opts.title || "คำให้การฉบับ AI", "docx"), await window.dxIv.word(opts.qaOverride)); }
          else { const x = list[curIdx], r = await fileOf(x); download2(fName([KN[x.k], nm, V.w.date ? tdDTh(V.w.date) : ""].filter(Boolean), "docx"), r.b); }
          toast("ดาวน์โหลดไฟล์ Word แล้ว");
        } catch (err) { toast("สร้าง Word ไม่สำเร็จ : " + (err.message || err)); }
        b.innerHTML = oldT; b.disabled = false;
      }
    };
    loadTab(0);
  }
  /* ตัวเชื่อมให้ห้องสอบปากคำ (ivroom.js) : ชุดคำถามของคนที่เปิดอยู่ / ทำไฟล์เตรียมพิมพ์ / แบบพิมพ์จากคำถาม-คำตอบที่บันทึก */
  window.dxIv = {
    ctx: () => { const i = [...PICK].find((j) => D[j] && D[j].k < 2), x = D[i] || D[0]; if (!x) return null; const Q = qOf(x); return { n: KEY, role: V.w.role || (Q && !/กำหนด/.test(Q.roleAs || "") ? Q.roleAs || "" : ""), wPhone: V.w.phone || "", invs: invs(), atts: atts(), qa: Q ? Q.qa : [], docs: D.map((d, j) => ({ i: j, k: d.k, kn: KN[d.k], gen: !!d.gen })), files: fOf(KEY).slice(), prompt: pOf(KEY) }; },
    make: async (i, ext) => { const x = D[i]; if (!x) throw new Error("ไม่พบเอกสาร"); const P = ext === "pdf" && x.k !== 0 ? await pdfOf(x) : null; download2(fName([KN[x.k], full(V.w) || x.n, V.w.date ? tdDTh(V.w.date) : ""].filter(Boolean), P ? "pdf" : "docx"), P || (x.gen && x.k === 2 ? await annexGen(x) : x.gen && x.k === 1 ? await qGen(x) : await zipPack([...(await build(x, false))], TD_DOCX))); },
    word: async (qa) => { const x0 = D.find((d) => d.k === 0) || D[0]; if (!x0) throw new Error("เปิดหน้าต่างร่างคำให้การของบุคคลนี้ก่อน"); return zipPack([...(await build(Object.assign({}, x0, { gen: 1, k: 0, _ov: qa, _q: undefined, _f: undefined }), false))], TD_DOCX); },
    preview: (qa, opts) => openPreview(Object.assign({ qaOverride: qa, onlyForm: true, title: "ตัวอย่างคำให้การฉบับ AI" }, opts || {})),
    previewDoc: (idx) => openPreview({ onlyIdx: idx }),
    name: (kn, ext) => fName([kn, full(V.w) || KEY, V.w.date ? tdDTh(V.w.date) : ""].filter(Boolean), ext)
  };
  /* บุคคลที่ยังไม่มีชุดสอบปากคำใน Drive = สร้างร่างจากคำถามล่าสุดได้เลย */
  function revOk(k) { if (window.ivRev && ivRev.has(k)) return true; try { const t = JSON.parse(sessionStorage.getItem("cib_ivrev") || "{}")[k]; return !!t && Date.now() - t < 6 * 3600e3; } catch (e) { return false; } }   /* ทบทวนแล้วในแท็บนี้ภายใน 6 ชม. = ไม่ถามซ้ำ */
  window.dxNew = (o) => dxOpen([{ gen: 1, k: 0, n: o.n, u: "", accs: o.accs || [], role: o.role || "" }, { gen: 1, k: 1, n: o.n, u: "", accs: o.accs || [], role: o.role || "" }].concat(window.qaSet && genAnx({ n: o.n, accs: o.accs || [] }) ? [{ gen: 1, k: 2, n: o.n, u: "", accs: o.accs || [], role: o.role || "" }] : []), 0, { d: o.d || "", t: o.t || "" });
  (function resume() {                                                   // โหลดเว็บรุ่นใหม่ระหว่างเปิดหน้าต่างส่งออก = เปิดให้ต่อเอง
    let J = null; try { J = JSON.parse(sessionStorage.getItem("cib_dxgo") || "null"); } catch (e) { } if (!J || Date.now() - J.t > 600000) return; let n = 0;
    const t = setInterval(() => { if (++n > 400) return clearInterval(t); if (typeof DB === "undefined" || !DB || !DB.tx || !document.getElementById("app") || document.getElementById("app").hidden || !$("#main").children.length) return; clearInterval(t); sessionStorage.removeItem("cib_dxgo"); setTimeout(() => dxOpen(J.docs, J.i, J.ap), 700); }, 300);
  })();
  window.dxTest = { build: (x, pdf, v) => { V = v; return build(x, pdf); }, unzip, load, peek, toPdf, pgs, want, tight, noTot };

  const st = document.createElement("style"); st.textContent = `.modal-box.dxm{position:relative;padding:0;display:flex;flex-direction:column;max-height:92vh;overflow:hidden;max-width:980px}.dxh{display:flex;align-items:center;gap:8px;padding:14px 18px 10px;border-bottom:1px solid var(--ln,#e3e8ef)}.dxh h3{margin:0;flex:1;display:flex;gap:8px;align-items:center}.dxb{overflow:auto;padding:12px 18px;flex:1;min-height:0}.dxf{display:flex;align-items:center;gap:8px;padding:10px 18px;border-top:1px solid var(--ln,#e3e8ef)}.dxf .btn{min-height:42px;padding:0 20px}.dxm section{margin:0 0 16px}
.modal-box.dxm.dxmac{max-width:1000px;border-radius:20px;background:#F5F5F7;box-shadow:0 24px 68px rgba(0,0,0,.28),0 0 0 1px rgba(0,0,0,.08);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI","Sarabun",sans-serif}
:root[data-theme=dark] .modal-box.dxm.dxmac{background:#1C1C1E;box-shadow:0 24px 68px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.12)}
.dxmac .dxh{gap:12px;padding:13px 18px;background:rgba(255,255,255,.84);backdrop-filter:saturate(1.8) blur(20px);-webkit-backdrop-filter:saturate(1.8) blur(20px);border-bottom-color:rgba(0,0,0,.08)}
:root[data-theme=dark] .dxmac .dxh{background:rgba(44,44,46,.84);border-bottom-color:rgba(255,255,255,.1)}
.dx-dots{display:inline-flex;align-items:center;gap:7px;flex:none}.dx-dot{width:12px;height:12px;border-radius:50%;border:0;padding:0;display:inline-block}.dx-dot.r{background:#FF5F57;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.15);cursor:pointer}.dx-dot.r:hover{filter:brightness(.92)}.dx-dot.y{background:#FEBC2E;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.12)}.dx-dot.g{background:#28C840;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.12)}
.dxmac .dxh h3{font-size:1.05rem;font-weight:700;letter-spacing:-.01em}
.dxh-guide{border:1px solid rgba(10,132,255,.28);background:rgba(10,132,255,.08);color:#0A6CFF;border-radius:999px;padding:5px 12px;font:inherit;font-size:.82rem;font-weight:600;display:inline-flex;align-items:center;gap:5px;cursor:pointer;white-space:nowrap}.dxh-guide:hover{background:rgba(10,132,255,.15)}
.dxsteps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:9px 18px;background:rgba(255,255,255,.78);backdrop-filter:blur(14px);border-bottom:1px solid rgba(0,0,0,.07)}
:root[data-theme=dark] .dxsteps{background:rgba(36,36,38,.86);border-bottom-color:rgba(255,255,255,.09)}
.dxst-p{border:1px solid rgba(0,0,0,.08);background:#fff;color:#3A3A3C;border-radius:11px;padding:6px 9px;font:inherit;font-size:.82rem;font-weight:600;display:flex;align-items:center;gap:7px;cursor:pointer;text-align:left;transition:transform .1s,border-color .15s,background .15s}
.dxst-p:hover{transform:translateY(-1px)}.dxst-p span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dxst-p i{flex:none;width:20px;height:20px;border-radius:50%;font-style:normal;font-size:.74rem;font-weight:700;display:grid;place-items:center;color:#fff}
.dxst-p.s1{border-color:rgba(10,132,255,.26);background:#F2F8FF;color:#0055B3}.dxst-p.s1 i{background:#0A84FF}
.dxst-p.s2{border-color:rgba(217,119,6,.28);background:#FFFBF0;color:#9A5400}.dxst-p.s2 i{background:#D97706}
.dxst-p.s3{border-color:rgba(110,76,230,.28);background:#F7F4FF;color:#5232B8}.dxst-p.s3 i{background:#6E4CE6}
.dxst-p.s4{border-color:rgba(31,138,76,.3);background:#EFFAF3;color:#146837}.dxst-p.s4 i{background:#1F8A4C}
.dxst-p.ok i{background:#1F8A4C}
:root[data-theme=dark] .dxst-p{background:#2C2C2E;color:#E5E5EA;border-color:rgba(255,255,255,.12)}
.dxmac .dxb{padding:14px 18px 20px}
.dxmac .dxf{padding:11px 18px;background:rgba(255,255,255,.88);backdrop-filter:saturate(1.8) blur(20px);-webkit-backdrop-filter:saturate(1.8) blur(20px);border-top-color:rgba(0,0,0,.08)}
:root[data-theme=dark] .dxmac .dxf{background:rgba(44,44,46,.88);border-top-color:rgba(255,255,255,.1)}
.dxmac .dxf .btn{min-height:40px;padding:0 18px;border-radius:11px;font-weight:600}
.dxst{flex:1;min-width:0;font-size:.9rem;color:#546E7A}.dxst .er{color:#B71C1C;font-weight:600}.dxst .ok{color:#1B7F3B;font-weight:600}
.dxnow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:0 0 10px;padding:7px 12px;border-radius:10px;background:#E8F6ED;color:#14532D;font-size:.86rem;border:1px solid rgba(27,127,59,.15)}.dxnow.s1,.dxnow.s0{background:#FFF7D6;color:#5D4300;border-color:rgba(201,164,0,.25)}.dxnow .er{color:#B71C1C}.dxnow .spin{width:14px;height:14px;border-radius:50%;border:2px solid #C9A400;border-right-color:transparent;animation:dxsp .8s linear infinite}@keyframes dxsp{to{transform:rotate(360deg)}}
.dxqa small{color:#546E7A}.dxqa ol{margin:8px 0 0;padding-left:24px;max-height:260px;overflow:auto;font-size:.92rem}.dxqa li{margin:0 0 6px}.dxqa li.acc b{color:#00264D}.dxqa li.news b{color:#8A4B00}
.dxd{display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.dxd-lb{font-size:.84rem;font-weight:700;color:#6E6E73;margin-right:2px}
/* การ์ด 4 ขั้นตอนแบ่งสีกรอบสไตล์ macOS */
.dxmac section.dxcard{margin:0 0 14px;background:#FFFFFF;border-radius:16px;padding:15px 17px;border:1.5px solid rgba(0,0,0,.08);box-shadow:0 2px 8px rgba(0,0,0,.04);scroll-margin-top:10px}
.dxmac section.dxcard.s1{border-color:rgba(10,132,255,.32);border-left:5px solid #0A84FF;background:linear-gradient(180deg,#F8FBFF 0%,#FFFFFF 68px)}
.dxmac section.dxcard.s2{border-color:rgba(217,119,6,.34);border-left:5px solid #D97706;background:linear-gradient(180deg,#FFFCF2 0%,#FFFFFF 68px)}
.dxmac section.dxcard.s3{border-color:rgba(110,76,230,.32);border-left:5px solid #6E4CE6;background:linear-gradient(180deg,#FAF8FF 0%,#FFFFFF 68px)}
.dxmac section.dxcard.s4{border-color:rgba(31,138,76,.35);border-left:5px solid #1F8A4C;background:linear-gradient(180deg,#F4FCF7 0%,#FFFFFF 68px)}
:root[data-theme=dark] .dxmac section.dxcard{background:#2C2C2E;border-color:rgba(255,255,255,.12)}
.dxmac .dxcard section{margin:8px 0 0;padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.02);border:1px solid rgba(0,0,0,.06);box-shadow:none}
.dxmac .dxcard section.dxsc{background:#FFFDF0;border-color:#E5C158}
:root[data-theme=dark] .dxmac .dxcard section.dxsc{background:#2E2A1E;border-color:#7A6220}
.dxchd{display:flex;align-items:flex-start;gap:10px;margin-bottom:12px;flex-wrap:wrap}
.dxstep{flex:none;font-size:.76rem;font-weight:700;padding:3px 10px;border-radius:999px;color:#fff;margin-top:2px;letter-spacing:.01em}
.dxstep.s1{background:#0A84FF}.dxstep.s2{background:#D97706}.dxstep.s3{background:#6E4CE6}.dxstep.s4{background:#1F8A4C}
.dxct{flex:1 1 240px;min-width:0}.dxct b{display:block;font-size:1.02rem;line-height:1.3;color:#1D1D1F}:root[data-theme=dark] .dxct b{color:#F5F5F7}
.dxct small{display:block;font-size:.82rem;color:#6E6E73;margin-top:2px}
.dxstat{flex:none;font-size:.78rem;font-weight:700;padding:3px 10px;border-radius:999px;white-space:nowrap}
.dxstat.ok{background:#E8F6ED;color:#146837}.dxstat.wn{background:#FFF3D6;color:#9A5400}.dxstat.opt{background:#F1F1F4;color:#6E6E73}
.dxsub{background:#F8F9FC;border:1px solid rgba(0,0,0,.06);border-radius:12px;padding:10px 12px;margin-bottom:9px}
:root[data-theme=dark] .dxsub{background:#222224;border-color:rgba(255,255,255,.08)}
.dxsub.compact{padding:8px 12px}
.dxsub-h{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.84rem;font-weight:700;color:#3A3A3C;margin-bottom:7px}:root[data-theme=dark] .dxsub-h{color:#D1D1D6}
.dxsub.compact .dxsub-h{margin-bottom:0}.dxsub.compact .dxr{margin-top:8px}.dxsub-btns{display:flex;gap:5px;flex-wrap:wrap}
.dxdisc{border:1px solid rgba(0,0,0,.07);border-radius:12px;background:#F8F9FC;padding:0;margin-top:4px!important;overflow:hidden}
:root[data-theme=dark] .dxdisc{background:#222224;border-color:rgba(255,255,255,.08)}
.dxdisc summary{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px!important;font-size:.88rem;color:#0A6CFF!important;font-weight:600;list-style:none}
.dxdisc summary::-webkit-details-marker{display:none}.dxdisc summary small{color:#6E6E73;font-weight:400;font-size:.8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dxdisc-b{padding:4px 12px 12px;border-top:1px solid rgba(0,0,0,.06)}
/* ส่วนแนบพยานเอกสาร & ลิงก์ ขั้นที่ 3 */
.dxfa2{display:flex;flex-direction:column;gap:9px}
.dxdrop,.modal-box.dxm label.dxdrop{display:flex!important;flex-direction:row!important;flex:0 0 auto!important;align-items:center;gap:12px;border:1.5px dashed rgba(110,76,230,.42);background:rgba(110,76,230,.04);border-radius:13px;padding:12px 14px;cursor:pointer;transition:background .15s,border-color .15s}
.dxdrop:hover,.dxdrop.over{background:rgba(110,76,230,.1);border-color:#6E4CE6}
.modal-box.dxm label.dxdrop .dxdrop-ic{width:40px;height:40px;border-radius:11px;background:rgba(110,76,230,.14);color:#6E4CE6;display:grid;place-items:center;flex:none}
.modal-box.dxm label.dxdrop .dxdrop-tx{flex:1;min-width:0;font-size:inherit;color:inherit}.dxdrop-tx b{display:block;font-size:.92rem;color:#1D1D1F}:root[data-theme=dark] .dxdrop-tx b{color:#F5F5F7}
.dxdrop-tx small{display:block;font-size:.8rem;color:#6E6E73;margin-top:1px}
.modal-box.dxm label.dxdrop .dxdrop-btn{flex:none;background:#6E4CE6;color:#fff;font-size:.84rem;font-weight:600;padding:7px 14px;border-radius:9px;white-space:nowrap}
.dxfl2{display:grid;grid-template-columns:1.35fr 1fr auto;gap:8px;align-items:center}
.dxfl2 input{width:100%;min-height:38px;padding:6px 11px;border:1px solid rgba(0,0,0,.14);border-radius:10px;background:#fff;font:inherit;font-size:.88rem;box-sizing:border-box}
:root[data-theme=dark] .dxfl2 input{background:#1C1C1E;color:#F2F2F7;border-color:rgba(255,255,255,.15)}
.dxlbtn{border:1px solid rgba(110,76,230,.35);background:#F4F0FF;color:#5232B8;border-radius:10px;min-height:38px;padding:0 14px;font:inherit;font-size:.86rem;font-weight:700;cursor:pointer;white-space:nowrap}.dxlbtn:hover{background:#6E4CE6;color:#fff}
.dxfc2{display:flex;flex-wrap:wrap;gap:6px}
.dxtag{display:inline-flex;align-items:center;gap:6px;background:#F1ECFF;color:#3C1E9E;border:1px solid rgba(110,76,230,.28);border-radius:999px;padding:4px 10px;font-size:.82rem;font-weight:600;max-width:100%}
.dxtag span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px}
.dxtag button{border:0;background:none;color:inherit;cursor:pointer;padding:0 2px;font-size:.85rem;opacity:.75}.dxtag button:hover{opacity:1}
.dxfn{margin:0;font-size:.8rem;color:#5232B8}
.dxpr{margin-top:10px;padding:10px 12px;border-radius:12px;background:rgba(110,76,230,.045);border:1px solid rgba(110,76,230,.2)}
.modal-box.dxm label.dxpr-lb{display:block!important;flex:none!important;margin-bottom:6px;cursor:pointer}.dxpr-lb b{display:block;font-size:.88rem;color:#3C1E9E}.dxpr-lb small{display:block;font-size:.78rem;color:#6E6E73;margin-top:1px}
:root[data-theme=dark] .dxpr{background:rgba(110,76,230,.12);border-color:rgba(167,139,250,.28)}:root[data-theme=dark] .dxpr-lb b{color:#C4B5FD}
.dxpr textarea{width:100%;box-sizing:border-box;border:1px solid rgba(110,76,230,.28);border-radius:10px;padding:8px 11px;font:inherit;font-size:.88rem;line-height:1.5;background:#fff;color:#1D1D1F;resize:vertical;min-height:60px}
.dxpr textarea:focus{outline:2px solid rgba(110,76,230,.45);outline-offset:1px}:root[data-theme=dark] .dxpr textarea{background:#1C1C1E;color:#F2F2F7;border-color:rgba(167,139,250,.3)}
.dxai-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:11px;padding-top:11px;border-top:1px solid rgba(110,76,230,.14)}
.dxai-btn{border:0;background:linear-gradient(135deg,#6E4CE6,#4F46E5);color:#fff;border-radius:11px;padding:9px 16px;font:inherit;font-size:.9rem;font-weight:700;display:inline-flex;align-items:center;gap:7px;cursor:pointer;box-shadow:0 4px 14px rgba(110,76,230,.28)}.dxai-btn:hover{filter:brightness(1.07)}
.dxai-ok{font-size:.86rem;font-weight:700;color:#146837;background:#E8F6ED;padding:4px 11px;border-radius:999px}
/* แถบสรุปความพร้อมขั้นที่ 4 */
.dxready{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;background:#F4F6FA;border:1px solid rgba(0,0,0,.07);border-radius:12px;padding:9px 12px;margin-bottom:12px;font-size:.85rem;color:#3A3A3C}
:root[data-theme=dark] .dxready{background:#222224;border-color:rgba(255,255,255,.09);color:#D1D1D6}
.dxwarn-lk{border:0;background:#FFF3D6;color:#9A5400;font:inherit;font-size:.82rem;font-weight:700;padding:2px 9px;border-radius:999px;cursor:pointer}.dxwarn-lk:hover{background:#FFE4A3}
.dxw-btn{border:1px solid rgba(0,0,0,.14);background:#fff;color:#1D1D1F;border-radius:10px;padding:8px 14px;font:inherit;font-size:.88rem;font-weight:600;display:inline-flex;align-items:center;gap:6px;cursor:pointer}.dxw-btn:hover:not(:disabled){background:#F2F3F7}.dxw-btn.p{background:#00264D;border-color:#00264D;color:#fff}.dxw-btn.p:hover:not(:disabled){filter:brightness(1.12)}.dxw-btn.pv{background:#EBF4FF;border-color:rgba(10,132,255,.35);color:#0055B3}.dxw-btn.pv:hover:not(:disabled){background:#DCEBFF}
.dxpv-ov{position:fixed;inset:0;z-index:88;background:rgba(15,23,42,.56);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:14px;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI","Sarabun",sans-serif}
.dxpv-box{width:min(1160px,100%);height:min(94vh,960px);background:#F2F4F8;border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 28px 80px rgba(0,0,0,.42),0 0 0 1px rgba(255,255,255,.16)}
.dxpv-hd{display:flex;align-items:center;gap:10px;padding:10px 16px;background:rgba(255,255,255,.92);border-bottom:1px solid rgba(0,0,0,.09);flex-wrap:wrap}
.dxpv-t{flex:1 1 200px;min-width:0;font-size:.96rem;color:#1D1D1F;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dxpv-tabs{display:inline-flex;gap:3px;background:#E5E8EE;padding:3px;border-radius:10px}
.dxpv-tabs button{border:0;background:transparent;color:#475569;border-radius:8px;padding:5px 12px;font:inherit;font-size:.84rem;font-weight:600;cursor:pointer}
.dxpv-tabs button.on{background:#fff;color:#0A6CFF;box-shadow:0 1px 4px rgba(0,0,0,.12)}
.dxpv-act{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.dxpv-body{position:relative;flex:1;min-height:0;background:#E5E9F0}
.dxpv-body iframe{width:100%;height:100%;border:0;display:block;background:#E5E9F0}
.dxpv-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:10px;background:rgba(242,244,248,.92);font-weight:600;color:#1D1D1F;z-index:2}.dxpv-load[hidden]{display:none}
:root[data-theme=dark] .dxpv-hd{background:#242426;border-bottom-color:rgba(255,255,255,.12)}:root[data-theme=dark] .dxpv-t{color:#F2F2F7}:root[data-theme=dark] .dxpv-tabs{background:#323236}:root[data-theme=dark] .dxpv-tabs button{color:#A1A1A8}:root[data-theme=dark] .dxpv-tabs button.on{background:#1C1C1E;color:#64B5FF}
:root[data-theme=dark] .dxw-btn{background:#323236;color:#F2F2F7;border-color:rgba(255,255,255,.14)}
.dxiv-hero{position:relative;overflow:hidden;border-radius:18px;padding:16px 18px;background:linear-gradient(135deg,#EAF3FF 0%,#F2ECFF 52%,#E9FAF1 100%);border:1.5px solid rgba(10,108,255,.32);box-shadow:0 8px 26px rgba(10,108,255,.11),inset 0 1px 0 rgba(255,255,255,.85);margin-bottom:10px}
:root[data-theme=dark] .dxiv-hero{background:linear-gradient(135deg,#1A2840 0%,#261F3D 55%,#183028 100%);border-color:rgba(76,155,255,.4);box-shadow:0 8px 26px rgba(0,0,0,.35)}
.dxiv-htop{display:flex;gap:14px;align-items:flex-start}
.dxiv-orb{position:relative;flex:none;width:54px;height:54px;border-radius:16px;background:linear-gradient(145deg,#0A84FF 0%,#5E5CE6 100%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(10,132,255,.35)}
.dxiv-wv{display:flex;gap:2.5px;align-items:flex-end;height:8px;margin-top:2px}.dxiv-wv i{display:block;width:2.5px;border-radius:2px;background:rgba(255,255,255,.92);animation:dxwv 1.3s ease-in-out infinite}.dxiv-wv i:nth-child(1){height:4px;animation-delay:0s}.dxiv-wv i:nth-child(2){height:8px;animation-delay:.2s}.dxiv-wv i:nth-child(3){height:6px;animation-delay:.4s}.dxiv-wv i:nth-child(4){height:4px;animation-delay:.6s}
@keyframes dxwv{0%,100%{transform:scaleY(.5)}50%{transform:scaleY(1.15)}}
.dxiv-hcopy{flex:1;min-width:0}.dxiv-hrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px}.dxiv-hrow b{font-size:1.12rem;color:#0F172A;letter-spacing:-.01em}:root[data-theme=dark] .dxiv-hrow b{color:#F5F5F7}
.dxiv-pill{font-size:.76rem;font-weight:700;padding:2px 10px;border-radius:999px;background:linear-gradient(90deg,#0A84FF,#7A4FD0);color:#fff;letter-spacing:.01em}
.dxiv-hcopy p{margin:0;font-size:.93rem;line-height:1.5;color:#2C3E50}:root[data-theme=dark] .dxiv-hcopy p{color:#D1D1D6}
.dxiv-pts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0 13px}
.dxiv-pts span{display:flex;align-items:center;gap:7px;background:rgba(255,255,255,.76);border:1px solid rgba(10,108,255,.14);border-radius:11px;padding:7px 10px;font-size:.84rem;font-weight:500;color:#1D1D1F;line-height:1.35}
:root[data-theme=dark] .dxiv-pts span{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.1);color:#F2F2F7}
.dxiv-pts i{flex:none;width:20px;height:20px;border-radius:50%;background:#0A84FF;color:#fff;font-style:normal;font-size:.75rem;font-weight:700;display:grid;place-items:center}
.dxiv-hact{display:flex;gap:9px;flex-wrap:wrap;align-items:center}
.dxiv-go{border:0;cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:11px 20px;border-radius:12px;background:linear-gradient(135deg,#0A84FF 0%,#005CE6 100%);color:#fff;font:inherit;font-size:.98rem;font-weight:700;box-shadow:0 6px 18px rgba(10,132,255,.32);transition:transform .12s,box-shadow .15s,filter .15s}
.dxiv-go:hover{transform:translateY(-1px);filter:brightness(1.06);box-shadow:0 8px 22px rgba(10,132,255,.4)}
.dxiv-gbtn{border:1px solid rgba(10,108,255,.28);cursor:pointer;display:inline-flex;align-items:center;gap:7px;padding:10px 15px;border-radius:12px;background:rgba(255,255,255,.88);color:#0A6CFF;font:inherit;font-size:.9rem;font-weight:600;transition:background .15s}
.dxiv-gbtn:hover{background:#fff;border-color:#0A84FF}
:root[data-theme=dark] .dxiv-gbtn{background:rgba(255,255,255,.1);color:#64B5FF;border-color:rgba(100,181,255,.35)}
.dxiv-draft{background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:14px;padding:12px 15px}
:root[data-theme=dark] .dxiv-draft{background:#2C2C2E;border-color:rgba(255,255,255,.1)}
.dxiv-dh{margin-bottom:8px}.dxiv-dh b{display:block;font-size:.95rem}.dxiv-dh small{display:block;color:#6E6E73;font-size:.84rem;margin-top:2px}
.dxiv-da{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px}.dxiv-da em{font-style:normal;font-size:.86rem;font-weight:600;color:#1F8A4C}
.dxsr{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.dxsr .lb,.dxcn{font-size:.86rem;color:#546E7A;font-weight:600;margin-right:4px}.dxcp{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:4px 0 8px}.dxc{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:9px;border:1px solid #CFD8DC;background:#fff;color:#78909C;font-size:.88rem;line-height:1.25}.dxc i{font-style:normal;font-weight:700;min-width:18px;height:18px;border-radius:50%;display:inline-grid;place-items:center;background:#ECEFF1;font-size:.75rem}.dxc small{color:inherit;opacity:.8;font-size:.76rem}.dxc.on{border-color:#00264D;color:#00264D;background:#E8F0FA;font-weight:600}.dxc.on i{background:#00264D;color:#fff}.dxc.v.on{border-color:#C2410C}.dxc.v i{box-shadow:0 0 0 2px #F59E0B}.dxc.r.on{background:#E8F3EC;border-color:#1B7F3B;color:#14532D}.dxc:focus-visible{outline:2px solid #0A84FF;outline-offset:2px}#dxRL{max-height:210px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:4px;margin-top:6px}#dxRL button{all:unset;box-sizing:border-box;cursor:pointer;padding:6px 10px;border-radius:8px;border:1px solid var(--ln,#e3e8ef)}#dxRL button:hover,#dxRL button:focus-visible{background:#FFF6D0;border-color:#E0B62F}#dxRL small{display:block;color:#546E7A}.modal-box.dxm label select{width:100%;min-height:38px;margin:0;border-radius:9px}.dxqa li.rel b{color:#1B7F3B}.dxqa li.care b{color:#B45309}.dxqa li.xw b{color:#6D28D9}.dxqa li.hub b{color:#1565C0}.dxm h4{margin:0 0 8px;font-size:.98rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.dxg,.dxr{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.dxr{position:relative;padding:9px;border:1px solid rgba(0,0,0,.08);border-radius:11px;margin-bottom:6px;background:rgba(0,0,0,.015)}.dxr.ch{border-color:#EF6C00;background:#FFF8F0}
.modal-box.dxm label{display:flex;flex-direction:column;gap:3px;margin:0;flex:1 1 170px;min-width:0;font-weight:500}.modal-box.dxm label span{font-size:.8rem;color:#6E6E73}.modal-box.dxm label.s{flex:0 1 108px}.modal-box.dxm label.s2{flex:0 1 150px}.modal-box.dxm label.l{flex:2 1 240px}.modal-box.dxm label input{width:100%;min-height:38px;margin:0;box-sizing:border-box;border-radius:9px}.dxpb{all:unset;cursor:pointer;display:inline-flex;gap:5px;align-items:center;min-height:38px;padding:0 12px;border-radius:9px;background:#0A84FF;color:#fff;font-size:.88rem;font-weight:600;white-space:nowrap}.dxpb:hover{filter:brightness(1.06)}.dxpb:focus-visible{outline:2px solid #0A84FF;outline-offset:2px}.dxch{flex:1 1 100%;font-size:.86rem;color:#8A4B00}.dxch .lnk{font-weight:700;font-size:inherit}
.dxpk{flex:1 1 100%;border:1px solid #B0BEC5;border-radius:11px;background:var(--card,#fff);box-shadow:0 8px 22px rgba(0,0,0,.14);padding:8px}.dxpk #dxQ{width:100%;min-height:38px;box-sizing:border-box;margin:0 0 6px}#dxPL{max-height:230px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:4px}#dxPL button{all:unset;box-sizing:border-box;cursor:pointer;padding:6px 10px;border-radius:8px;border:1px solid var(--ln,#e3e8ef)}#dxPL button:hover,#dxPL button:focus-visible{background:#FFF6D0;border-color:#E0B62F}#dxPL small{display:block;color:#546E7A}.dxm details{margin-top:8px}.dxm summary{cursor:pointer;color:#0A6CFF;font-weight:600;padding:4px 0}
.dxask{position:absolute;inset:0;background:rgba(0,20,45,.42);backdrop-filter:blur(6px);display:grid;place-items:center;z-index:5;padding:14px}.dxask>div{background:var(--card,#fff);border-radius:16px;padding:18px 20px;max-width:520px;width:100%;box-sizing:border-box;box-shadow:0 18px 48px rgba(0,0,0,.35);max-height:100%;overflow:auto}.dxask h4{margin:0 0 8px;font-size:1.1rem}.dxask table{width:100%;border-collapse:collapse;margin-bottom:8px}.dxask th{width:52px;text-align:left;vertical-align:top;background:none;color:#546E7A;padding:5px 4px}.dxask td{padding:5px 4px;border-bottom:1px solid var(--ln,#e3e8ef);white-space:normal}.dxask small{display:block;color:#546E7A}.dxask p{font-weight:700;margin:8px 0}.dxab{display:flex;gap:8px;flex-wrap:wrap}.dxab .btn{min-height:42px}
@media (max-width:740px){.dxiv-pts{grid-template-columns:1fr}.dxsteps{grid-template-columns:repeat(2,minmax(0,1fr))}.dxfl2{grid-template-columns:1fr}}
@media (max-width:640px){.modal-box.dxm{max-height:96vh;border-radius:16px}.dxb{padding:10px 12px}.dxh,.dxf,.dxsteps{padding-left:12px;padding-right:12px}.dx-dots,.dxh-guide{display:none}.dxdrop{flex-wrap:wrap}.dxiv-go,.dxiv-gbtn{width:100%;justify-content:center}.modal-box.dxm label.s,.modal-box.dxm label.s2{flex:1 1 100px}.dxr .ibx{position:absolute;right:6px;top:6px}.dxf{flex-wrap:wrap}.dxst:empty{display:none}.dxst{flex:1 1 100%}.dxf .btn{flex:1}}`;
  document.head.appendChild(st);
})();
