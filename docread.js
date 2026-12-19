/* ---------- เอกสาร Word / ข้อความ — ตัวอ่านกลางของทั้งแอพ (ผู้ใช้สั่ง 6 ธ.ค. 69 "ให้รองรับการอ่านไฟล์ .docx … อัปโหลดคำให้การ หรือรายงานสืบสวน ทั้งหมดที่เป็นเอกสารในแอพนี้") ----------
   docxParse(blob) / docRead(file) = อ่านในเบราว์เซอร์ (ไม่ส่งไฟล์ออกนอกเครื่อง ; .doc รุ่นเก่า / PDF อ่านในเบราว์เซอร์ไม่ได้)
     ผลเป็นส่วนเอกสารชุดเดียวกับฝั่งเครื่องวิเคราะห์ (webapp/doc_text.py): ["h", ระดับ, ข้อความ] / ["p", ข้อความ] / ["t", แถว[ช่อง]] / ["i", จำนวนภาพ]
   docRedact(text) = ตัดเลขบัตร / เบอร์โทร / ที่อยู่ ก่อนส่งข้อความเอกสารให้ผู้ช่วย AI (กติกาเดียวกับ doc_text.py — แก้ที่หนึ่งต้องแก้อีกที่)
   docView / docOpen = ตัวแสดงเอกสาร (หัวข้อ ย่อหน้า ตาราง) + ค้นในเอกสาร + คัดลอก / ดาวน์โหลดข้อความ
   docLoad() = เนื้อหาเอกสารของคดี (docs/doctext.enc โหลดเมื่อใช้ ; รายการ = DB.docs) ; หน้า เอกสาร = pDocs (เมนู ฐานข้อมูล)
   docUpload(cat) = อัปโหลดคำให้การ / รายงานสืบสวน: อ่าน + จับคู่บุคคล แล้วส่งเข้าเครื่องวิเคราะห์ (ตัวช่วยนำเข้า /api/docsave) หรือส่งผ่านหน้า รับ-ส่งไฟล์
   ห้ามเขียนชื่อบุคคล/คดีในไฟล์นี้ (deploy_site.sh) */
(function () {
  Object.assign(ICP, {
    upload: ICP.upload || '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    file: ICP.file || '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    clip: ICP.clip || '<path d="M21 11l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4L15 7.4"/>',
  });
  const DOCX_T = "application/vnd.openxmlformats-officedocument.wordprocessingml.document", WNS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const MAXF = 60 * 1048576;
  /* ---------- อ่าน .docx (zip → word/document.xml ด้วย DecompressionStream) ---------- */
  async function zipEntry(buf, want) {
    const dv = new DataView(buf), td = new TextDecoder(); let e = buf.byteLength - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error("ไม่ใช่ไฟล์ .docx (อ่านโครงไฟล์ไม่ได้)");
    let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true);
    for (let i = 0; i < n && dv.getUint32(p, true) === 0x02014b50; i++) {
      const meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), fl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      if (td.decode(new Uint8Array(buf, p + 46, fl)) === want) {
        const raw = new Uint8Array(buf, off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), csz);
        if (meth === 0) return td.decode(raw);
        if (meth !== 8 || typeof DecompressionStream === "undefined") throw new Error("เบราว์เซอร์นี้แตกไฟล์ .docx ไม่ได้ — ลองใช้ Chrome / Edge รุ่นใหม่");
        return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
      }
      p += 46 + fl + xl + cl;
    }
    return null;
  }
  async function docxParse(blob) {
    const buf = await blob.arrayBuffer(), xml = await zipEntry(buf, "word/document.xml");
    if (xml == null) throw new Error("ไม่พบเนื้อหาเอกสารในไฟล์ .docx");
    const sty = {};
    try { const sx = await zipEntry(buf, "word/styles.xml"); if (sx) { const sd = new DOMParser().parseFromString(sx, "application/xml");
      for (const s of sd.getElementsByTagNameNS(WNS, "style")) { const nm = s.getElementsByTagNameNS(WNS, "name")[0]; sty[s.getAttributeNS(WNS, "styleId")] = nm ? nm.getAttributeNS(WNS, "val") || "" : ""; } } } catch (e) { }
    const doc = new DOMParser().parseFromString(xml, "application/xml"), body = doc.getElementsByTagNameNS(WNS, "body")[0];
    if (!body) throw new Error("อ่านเนื้อหาเอกสารไม่ได้");
    const pT = (el) => { let t = ""; const walk = (e) => { for (const c of e.children) { const l = c.localName; if (l === "Fallback") continue;
        if (c.namespaceURI === WNS) { if (l === "t") { t += c.textContent; continue; } if (l === "tab") { t += "\t"; continue; } if (l === "br" || l === "cr") { t += "\n"; continue; } if (l === "p" && t) t += "\n"; }
        walk(c); } }; walk(el); return t.replace(/[ \t]+\n/g, "\n").replace(/^\n+|\n+$/g, ""); };
    const kid = (el, name) => [...el.children].find((c) => c.localName === name);
    const hlev = (p) => { const pp = kid(p, "pPr"); if (!pp) return 0; const ps = kid(pp, "pStyle"), nm = ps ? sty[ps.getAttributeNS(WNS, "val")] || "" : "";
      const m = /(?:heading|หัวเรื่อง)\s*(\d)/i.exec(nm); if (m) return Math.min(3, +m[1]); if (/^(title|ชื่อเรื่อง)/i.test(nm)) return 1;
      const ol = kid(pp, "outlineLvl"); return ol ? Math.min(3, (+ol.getAttributeNS(WNS, "val") || 0) + 1) : 0; };
    const hasImg = (el) => el.getElementsByTagNameNS(WNS, "drawing").length + el.getElementsByTagNameNS(WNS, "pict").length > 0;
    const B = [], img = () => { const l = B[B.length - 1]; if (l && l[0] === "i") l[1]++; else B.push(["i", 1]); };
    const walk = (el) => { for (const c of el.children) { if (c.namespaceURI !== WNS) continue; const l = c.localName;
      if (l === "p") { const t = pT(c); if (t.trim()) { const h = hlev(c); B.push(h && t.length < 200 ? ["h", h, t.trim()] : ["p", t]); } if (hasImg(c)) img(); }
      else if (l === "tbl") { const rows = [...c.children].filter((tr) => tr.localName === "tr").map((tr) => [...tr.children].filter((tc) => tc.localName === "tc").map((tc) => [...tc.getElementsByTagNameNS(WNS, "p")].map(pT).filter((x) => x.trim()).join("\n"))).filter((r) => r.some((x) => x.trim()));
        if (rows.length) B.push(["t", rows]); if (hasImg(c)) img(); }
      else if (l === "sdt") { const sc = kid(c, "sdtContent"); if (sc) walk(sc); } } };
    walk(body);
    return B;
  }
  const docText = (B) => (B || []).map((b) => (b[0] === "p" ? b[1] : b[0] === "h" ? b[2] : b[0] === "t" ? b[1].map((r) => r.join(" | ")).join("\n") : "")).filter(Boolean).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  async function docRead(f) {
    const n = f.name || "", ext = ((/\.([^.]+)$/.exec(n) || [])[1] || "").toLowerCase();
    if (f.size > MAXF) throw new Error("ไฟล์ใหญ่เกิน 60 MB — เปิดด้วยโปรแกรม Word");
    if (ext === "docx" || f.type === DOCX_T) { const b = await docxParse(f); return { name: n, ext: "docx", b, text: docText(b) }; }
    if (/^(txt|md|csv|tsv|json|log)$/.test(ext) || /^text\//.test(f.type)) { const t = await f.text(); return { name: n, ext, b: t.split(/\n\s*\n/).filter((x) => x.trim()).map((x) => ["p", x]), text: t }; }
    if (ext === "doc") throw new Error("ไฟล์ .doc รุ่นเก่าเปิดอ่านในเบราว์เซอร์ไม่ได้ — บันทึกเป็น .docx ก่อน (หรือส่งเข้าคดี เครื่องวิเคราะห์แปลงให้เองตอนสร้างข้อมูลเว็บ)");
    if (ext === "pdf") throw new Error("PDF อ่านข้อความในเบราว์เซอร์ไม่ได้ — เปิดด้วยโปรแกรมอ่าน PDF");
    throw new Error("อ่านได้เฉพาะ Word .docx และไฟล์ข้อความ .txt");
  }
  const canRead = (n) => /\.(docx|txt|md|csv|tsv|json|log)$/i.test(n || "");
  /* ---------- ตัดข้อมูลส่วนบุคคล (ชุดเดียวกับ webapp/doc_text.py) ---------- */
  const D = "0-9๐-๙";
  const PROV = "กรุงเทพมหานคร กระบี่ กาญจนบุรี กาฬสินธุ์ กำแพงเพชร ขอนแก่น จันทบุรี ฉะเชิงเทรา ชลบุรี ชัยนาท ชัยภูมิ ชุมพร เชียงราย เชียงใหม่ ตรัง ตราด ตาก นครนายก นครปฐม นครพนม นครราชสีมา นครศรีธรรมราช นครสวรรค์ นนทบุรี นราธิวาส น่าน บึงกาฬ บุรีรัมย์ ปทุมธานี ประจวบคีรีขันธ์ ปราจีนบุรี ปัตตานี พระนครศรีอยุธยา อยุธยา พะเยา พังงา พัทลุง พิจิตร พิษณุโลก เพชรบุรี เพชรบูรณ์ แพร่ ภูเก็ต มหาสารคาม มุกดาหาร แม่ฮ่องสอน ยโสธร ยะลา ร้อยเอ็ด ระนอง ระยอง ราชบุรี ลพบุรี ลำปาง ลำพูน เลย ศรีสะเกษ สกลนคร สงขลา สตูล สมุทรปราการ สมุทรสงคราม สมุทรสาคร สระแก้ว สระบุรี สิงห์บุรี สุโขทัย สุพรรณบุรี สุราษฎร์ธานี สุรินทร์ หนองคาย หนองบัวลำภู อ่างทอง อำนาจเจริญ อุดรธานี อุตรดิตถ์ อุทัยธานี อุบลราชธานี".split(" ").sort((a, b) => b.length - a.length).join("|");
  const TAG = { id: "〔เลขบัตร — ตัดออก〕", ph: "〔เบอร์โทร — ตัดออก〕", ad: "〔ที่อยู่ — ตัดออก〕" };
  const PH_LAB = String.raw`(?:หมายเลขโทรศัพท์|โทรศัพท์มือถือ|โทรศัพท์|เบอร์โทรศัพท์|เบอร์โทร|เบอร์มือถือ|มือถือ|โทร\.?|[Tt]el\.?|TEL\.?|[Mm]obile)`;
  const PH_NUM = String.raw`(?:\+?66(?:\s?-\s?|\s)?|[0๐])[${D}](?:(?:\s?[-–]\s?|\s)?[${D}]){7,8}`;
  const RX = {
    idl: new RegExp(String.raw`((?:เลข(?:ที่)?(?:ประจำตัว)?(?:ประชาชน|บัตร(?:ประจำตัว)?(?:ประชาชน)?)|บัตรประ(?:จำตัว)?ชาชน(?:\s*เลขที่)?)\s*(?:เลขที่)?\s*[:：]?\s*)([${D}xX][${D}xX\- ]{8,22}[${D}xX])`, "g"),
    id: new RegExp(String.raw`(?<![${D}])[1-8๑-๘][- ]?[${D}]{4}[- ]?[${D}]{5}[- ]?[${D}]{2}[- ]?[${D}](?![${D}])`, "g"),
    phl: new RegExp(String.raw`(${PH_LAB}(?:(?!บัญชี|โอน)[^${D}\n]){0,40}?)(${PH_NUM}(?:\s*(?:,|/|และ|หรือ)\s*${PH_NUM})*)`, "g"),
    phf: new RegExp(String.raw`(?<![${D}\-])(?:[0๐][689๖๘๙][${D}]-[${D}]{3}-[${D}]{4}|[0๐][689๖๘๙][${D}]-[${D}]{7}|[0๐][2-7๒-๗]-[${D}]{3}-[${D}]{4}|\+66[- ]?[${D}]{1,2}[- ]?[${D}]{3,4}[- ]?[${D}]{4})(?![${D}\-])`, "g"),
    ads: new RegExp(String.raw`(?:บ้านเลขที่|(?<!ตั้ง)อยู่\s*เลขที่|ท(?:ี่|ี|ิ่)อยู่(?:ปัจจุบัน|ตามทะเบียนบ้าน|ตามบัตร(?:ประจำตัว)?(?:ประชาชน)?|ที่ติดต่อได้|ตามภูมิลำเนา)?\s*(?:คือ)?\s*[:：]?\s*(?:เลขที่)?|ภูมิลำเนา(?:อยู่)?\s*(?:ที่)?\s*(?:เลขที่)?)\s*[:：]?\s*(?=[${D}])`, "g"),
    ade: new RegExp(String.raw`(?:จังหวัด|จ\.)\s*(?:${PROV})|กรุงเทพ(?:มหานคร|ฯ)?|กทม\.?|(?:จังหวัด|จ\.)\s*[ก-๙]{2,14}?(?=[\s,/()]|$)`),
    post: new RegExp(String.raw`^\s*[${D}]{5}(?![${D}])`),
    ade2: /(?:อำเภอ|อ\.|เขต)\s*[ก-๙]{2,16}?(?=[\s,/()]|$)/g,
  };
  function docRedact(s) {
    const n = { id: 0, ph: 0, ad: 0 }; if (!s) return { t: s || "", n };
    s = s.replace(RX.idl, (m, a) => (n.id++, a + TAG.id)).replace(RX.id, () => (n.id++, TAG.id)).replace(RX.phl, (m, a) => (n.ph++, a + TAG.ph)).replace(RX.phf, () => (n.ph++, TAG.ph));
    let out = "", i = 0, m; RX.ads.lastIndex = 0;
    while ((m = RX.ads.exec(s))) {
      if (m.index < i) continue;
      let w = s.slice(m.index + m[0].length, m.index + m[0].length + 240); const cut = w.indexOf("\n"); if (cut >= 0) w = w.slice(0, cut);
      const e = RX.ade.exec(w); let end;
      if (e) { end = e.index + e[0].length; const p = RX.post.exec(w.slice(end)); if (p) end += p[0].length; }
      else { const e2 = [...w.slice(0, 160).matchAll(RX.ade2)]; end = e2.length ? e2[e2.length - 1].index + e2[e2.length - 1][0].length : Math.min(w.length, 70); }
      out += s.slice(i, m.index) + TAG.ad; i = m.index + m[0].length + end; n.ad++; RX.ads.lastIndex = Math.max(RX.ads.lastIndex, i);
    }
    return { t: out ? out + s.slice(i) : s, n };
  }
  function redB(B) {                                                    // บล็อกเอกสารที่ตัดเลขบัตร / เบอร์โทร / ที่อยู่ แล้ว (ใช้แสดงไฟล์จากเครื่องผู้ใช้ — ไฟล์ของคดีตัดจากเครื่องวิเคราะห์แล้ว)
    let n = 0; const R = (t) => { const x = docRedact(t); n += x.n.id + x.n.ph + x.n.ad; return x.t; };
    const out = (B || []).map((b) => b[0] === "h" ? [b[0], b[1], R(b[2])] : b[0] === "p" ? [b[0], R(b[1])]
      : b[0] === "t" ? [b[0], b[1].map((r) => { const p = R(r.map((c) => String(c).replace(/[\t\n]+/g, " ")).join("\t")).split("\t"); while (p.length < r.length) p.push(""); return p.slice(0, Math.max(r.length, 1)); })] : b);
    out.n = n; return out;
  }
  /* ---------- แสดงเอกสาร ---------- */
  const rxEsc = (q) => q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const qRx = (q) => { const ws = String(q || "").trim().split(/\s+/).filter((x) => x.length > 1); return ws.length ? new RegExp(ws.map((x) => rxEsc(esc(x))).join("|"), "gi") : null; };
  const hl = (s, rx) => { let h = esc(s).replace(/〔([^〕<]{1,40})〕/g, '<span class="dvr">〔$1〕</span>'); return rx ? h.replace(/(<[^>]*>)|([^<]+)/g, (m, tag, tx) => tag || tx.replace(rx, (x) => `<mark>${x}</mark>`)) : h; };
  function docView(B, q) {
    const rx = qRx(q);
    return `<div class="dv">${(B || []).map((b) => b[0] === "h" ? `<h${b[1] + 2} class="dvh">${hl(b[2], rx)}</h${b[1] + 2}>`
      : b[0] === "p" ? `<p class="dvp">${hl(b[1], rx)}</p>`
      : b[0] === "t" ? `<div class="dvtw"><table class="dvt">${b[1].map((r) => `<tr>${r.map((c) => `<td>${hl(c, rx)}</td>`).join("")}</tr>`).join("")}</table></div>`
      : b[0] === "i" ? `<div class="dvi">${IC("img", 14)} ภาพ ${b[1]} ภาพ — ไม่แสดงในเว็บ (ดูจากไฟล์ต้นฉบับ)</div>` : "").join("") || '<p class="muted">ไม่มีข้อความในเอกสาร</p>'}</div>`;
  }
  const keepPii = () => (typeof perOn === "function" && perOn()) || !!(typeof DB !== "undefined" && DB && DB.docs && DB.docs.keep_pii);
  const DV_NOTE = "ข้อความจากไฟล์ Word ของคดี (อ่านอย่างเดียว) ; เลขประจำตัวประชาชน / เบอร์โทร / ที่อยู่ ถูกตัดออกก่อนนำขึ้นเว็บ (〔… — ตัดออก〕) ; ภาพในเอกสาร (เช่น ภาพหน้าจอ) ไม่แสดงในเว็บ — ดูจากไฟล์ต้นฉบับ ; ตารางที่ช่องผสานกันในไฟล์เดิมอาจแสดงเรียงช่องต่างจาก Word";
  const DV_NOTE_FULL = "ข้อความจากไฟล์ Word ของคดี (อ่านอย่างเดียว) ; คงข้อมูลส่วนบุคคลครบถ้วนตามต้นฉบับ (เข้ารหัสเฉพาะทีม) ; ภาพในเอกสาร (เช่น ภาพหน้าจอ) ดูจากไฟล์ต้นฉบับ ; ตารางที่ช่องผสานกันในไฟล์เดิมอาจแสดงเรียงช่องต่างจาก Word";
  function docOpen(o) {
    let q = o.q || "", k = 0;
    openModal(`<div class="dvhd"><h2>${IC("doc")} ${esc(o.title || "เอกสาร")}</h2>${o.sub ? `<div class="muted dvsub">${o.sub}</div>` : ""}</div>
      <div class="dvbar"><label class="sbox">${IC("search", 16)}<input type="search" id="dvQ" value="${esc(q)}" placeholder="ค้นในเอกสาร"></label><span id="dvN" class="muted"></span>${ibx("back", "คำที่พบก่อนหน้า", 'data-dv="prev"')}${ibx("next", "คำที่พบถัดไป", 'data-dv="next"')}<span class="dvsp"></span>${o.acts || ""}${ibx("copy", "คัดลอกข้อความทั้งหมด", 'data-dv="copy"')}${ibx("dl", "ดาวน์โหลดข้อความ (.txt)", 'data-dv="txt"')}${infoI(o.note || (keepPii() ? DV_NOTE_FULL : DV_NOTE))}</div>
      <div class="dvbody" id="dvB"></div><div class="modal-foot"><button class="btn" data-dv="x">ปิด</button></div>`, "wide dvm");
    const box = $("#modalBox"), body = $("#dvB");
    const paint = () => { body.innerHTML = docView(o.b, q); const M = body.querySelectorAll("mark"); k = 0; $("#dvN").textContent = q.trim() ? (M.length ? `1 / ${fmt0(M.length)}` : "ไม่พบ") : ""; if (M.length) { M[0].classList.add("on"); M[0].scrollIntoView({ block: "center" }); } };
    const step = (d) => { const M = body.querySelectorAll("mark"); if (!M.length) return; M[k].classList.remove("on"); k = (k + d + M.length) % M.length; M[k].classList.add("on"); M[k].scrollIntoView({ block: "center" }); $("#dvN").textContent = `${k + 1} / ${fmt0(M.length)}`; };
    paint();
    let tm; box.oninput = (e) => { if (e.target.id !== "dvQ") return; clearTimeout(tm); tm = setTimeout(() => { q = e.target.value; paint(); }, 250); };
    box.onkeydown = (e) => { if (e.target.id === "dvQ" && e.key === "Enter") { e.preventDefault(); step(e.shiftKey ? -1 : 1); } };
    box.onclick = (e) => { const b = e.target.closest("[data-dv],[data-dva]"); if (!b) return;
      if (b.dataset.dva) return o.onAct && o.onAct(b.dataset.dva);
      const a = b.dataset.dv;
      if (a === "x") closeModal(); else if (a === "next") step(1); else if (a === "prev") step(-1);
      else if (a === "copy") (navigator.clipboard ? navigator.clipboard.writeText(docText(o.b)) : Promise.reject()).then(() => toast("คัดลอกข้อความแล้ว"), () => toast("คัดลอกไม่ได้ในเบราว์เซอร์นี้"));
      else if (a === "txt") download2(String(o.title || "เอกสาร").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]/g, " ").slice(0, 90) + ".txt", new Blob(["﻿" + docText(o.b)], { type: "text/plain;charset=utf-8" })); };
  }
  /* ---------- เอกสารของคดี (DB.docs + docs/doctext.enc) ---------- */
  let DT = null, DTP = null; const DTL = {};
  const docLoad = () => (DT ? Promise.resolve(DT) : DTP || (DTP = (async () => { DT = await gunzipJSON(await decrypt(KEY, await fetchEnc("doctext.enc"))); return DT; })().catch((e) => { DTP = null; throw e; })));
  const LOCAL = [];                                                     // ไฟล์ที่เปิดอ่านจากเครื่องนี้ในรอบนี้ (ไม่บันทึก ไม่อัปโหลด)
  const CATC = { inv: "#1565C0", wit: "#2E7D32", oth: "#B45309", srch: "#6D4C41", man: "#5E35B1", loc: "#E0A800" };
  const items = () => ((DB.docs && DB.docs.items) || []).concat(LOCAL);
  const catL = (k) => (k === "loc" ? "เปิดจากเครื่องนี้ (ยังไม่อยู่ในคดี)" : ((DB.docs && DB.docs.cats) || []).find((c) => c[0] === k)?.[1] || k);
  const blocksOf = (it) => (it.b ? it.b : DT ? DT[it.id] || [] : null);
  const txtL = (it) => { if (DTL[it.id] != null) return DTL[it.id]; const B = blocksOf(it); return B ? (DTL[it.id] = docText(B).toLowerCase()) : ""; };
  const nRed = (it) => (it.n ? (it.n.id || 0) + (it.n.ph || 0) + (it.n.ad || 0) + (it.n.col || 0) : 0);
  const subOf = (it) => [catL(it.cat), it.mt ? `ไฟล์ ${dTh(it.mt.slice(0, 10))}` : "", it.ch ? `${fmt0(it.ch)} ตัวอักษร` : "", it.img ? `ภาพ ${it.img} ภาพ (ไม่แสดง)` : "", (!keepPii() && nRed(it)) ? `ตัดข้อมูลส่วนบุคคล ${nRed(it)} จุด` : ""].filter(Boolean).map(esc).join(" · ");
  async function docOpenId(id, q, acts, onAct) {
    const it = items().find((x) => x.id === id); if (!it) return toast("ไม่พบเอกสาร");
    if (!blocksOf(it)) { toast("กำลังโหลดเอกสาร…"); try { await docLoad(); } catch (e) { return toast("โหลดเอกสารไม่ได้: " + e.message); } }
    docOpen({ title: it.name, sub: subOf(it), b: blocksOf(it), q, acts, onAct });
  }
  const forWit = (w) => { const F = new Set((w && w.f) || []); return F.size ? items().filter((x) => x.cat === "wit" && F.has(x.name)) : []; };
  async function openLocal(files) {
    for (const f of files) {
      try { const r = await docRead(f); const kp = keepPii(), rb = kp ? r.b : redB(r.b), it = { id: "L" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), cat: "loc", name: f.name, mt: isoNow().slice(0, 16).replace("T", " "), kb: Math.round(f.size / 1024), ch: r.text.length, img: r.b.filter((b) => b[0] === "i").reduce((a, b) => a + b[1], 0), b: rb, f };
        LOCAL.unshift(it); if (TAB === "docs") window.pDocs(); docOpen({ title: f.name, sub: esc(`เปิดจากเครื่องนี้ — ยังไม่ได้ส่งเข้าคดี (ไม่อัปโหลด ไม่บันทึก)${!kp && rb.n ? ` · ซ่อนข้อมูลส่วนบุคคล ${rb.n} จุด` : ""}`), b: rb, note: kp ? LOC_NOTE_FULL : LOC_NOTE }); }
      catch (e) { toast(`${f.name}: ${e.message}`); }
    }
  }
  const LOC_NOTE = "อ่านไฟล์ในเบราว์เซอร์เครื่องนี้เท่านั้น ไม่ส่งไฟล์ออกนอกเครื่อง ; เลขประจำตัวประชาชน / เบอร์โทร / ที่อยู่ ซ่อนในการแสดงผล (〔… — ตัดออก〕) แต่ไฟล์ที่ส่งเข้าคดีเป็นต้นฉบับเดิม — ดูฉบับเต็มจากไฟล์ใน Word ; ส่งเข้าคดีได้ด้วยปุ่มอัปโหลดในหน้า เอกสาร / คำให้การ";
  const LOC_NOTE_FULL = "อ่านไฟล์ในเบราว์เซอร์เครื่องนี้เท่านั้น ไม่ส่งไฟล์ออกนอกเครื่อง ; แสดงข้อมูลครบถ้วนตามต้นฉบับ";
  const pick = (accept, multi) => new Promise((ok) => { const i = document.createElement("input"); i.type = "file"; i.accept = accept; i.multiple = !!multi; i.onchange = () => ok([...i.files]); i.click(); });
  /* ---------- หน้า เอกสาร ---------- */
  window.pDocs = () => {
    const m = $("#main"), S = xtS("docs");
    m.innerHTML = `<div id="dcX"></div>`;
    const rows = items(), need = !DT && rows.some((x) => !x.b);
    const snip = (it) => { const rx = qRx(S.q); if (!rx || !S.q.trim()) return ""; const B = blocksOf(it); if (!B) return ""; const t = docText(B), ws = S.q.trim().toLowerCase().split(/\s+/).filter((x) => x.length > 1); if (!ws.length) return "";
      const tl = t.toLowerCase(); let i = -1; for (const w of ws) { i = tl.indexOf(w); if (i >= 0) break; } if (i < 0) return "";
      const c = ws.reduce((a, w) => a + tl.split(w).length - 1, 0), a = Math.max(0, i - 50), b = Math.min(t.length, i + 90);
      return `<div class="dcsn">${a ? "…" : ""}${hl(t.slice(a, b).replace(/\s+/g, " "), rx)}${b < t.length ? "…" : ""} <span class="badge">พบ ${fmt0(c)}</span></div>`; };
    const kp = keepPii();
    const cols = [["เอกสาร", (r) => r.name, "t", (r) => `<span class="dcnm">${IC(r.cat === "loc" ? "eye" : "file", 16)}<span><b>${esc(r.name)}</b>${snip(r)}</span></span>`],
      ["ประเภท", (r) => catL(r.cat), "t", (r) => gTag(CATC[r.cat] || "#757575", catL(r.cat).split(" (")[0])],
      ["วันที่ไฟล์", (r) => (r.mt || "").slice(0, 10), "d"],
      ["ตัวอักษร", (r) => r.ch || 0, "a"],
      ["ภาพ", (r) => r.img || 0, "a"]];
    if (!kp) cols.push(["ตัดข้อมูลส่วนบุคคล", (r) => nRed(r), "a", (r) => (nRed(r) ? `<span title="${esc(`เลขบัตร ${r.n.id || 0} · เบอร์โทร ${r.n.ph || 0} · ที่อยู่ ${(r.n.ad || 0) + (r.n.col || 0)}`)}">${fmt0(nRed(r))}</span>` : r.cat === "loc" ? '<span class="muted">—</span>' : "–")]);
    const cats = [...new Set(rows.map((r) => r.cat))].map((k) => [k, catL(k).split(" (")[0], CATC[k]]);
    const X = xtMount($("#dcX"), { id: "docs", title: "เอกสาร", ph: need ? "กำลังโหลดเนื้อหาเอกสาร…" : "ค้นในชื่อและเนื้อหาเอกสารทุกฉบับ", rows, cols,
      facets: [["cat", "ทุกประเภท", (r) => r.cat, cats]], sort0: [], search: (r) => `${r.name} ${catL(r.cat)} ${txtL(r)}`,
      barX: `${ibx("upload", "อัปโหลดคำให้การ / รายงานสืบสวน (.docx) — อ่าน จับคู่บุคคล แล้วส่งเข้าคดี", 'data-dc="up"')}${ibx("eye", "เปิดอ่านไฟล์ในเครื่องนี้ (.docx / .txt) — ไม่อัปโหลด", 'data-dc="open"')}`,
      note: `เอกสาร Word ของคดี: รายงานสืบสวน · ต้นฉบับคำให้การ · เอกสารอื่น/คำชี้แจง · ผลการตรวจค้น · คู่มือแนวทาง — ค้นข้อความเต็มทุกฉบับได้จากช่องค้นหา กดแถวเพื่ออ่าน ; ${kp ? "คงข้อมูลครบถ้วนตามต้นฉบับ (เข้ารหัสเฉพาะทีม)" : "ตัดเลขประจำตัวประชาชน / เบอร์โทร / ที่อยู่ ก่อนนำขึ้นเว็บ"} ; ข้อมูล ณ ${(DB.docs && DB.docs.made) || "-"}`,
      onRow: (r) => (r.cat === "loc" ? docOpen({ title: r.name, sub: esc("เปิดจากเครื่องนี้ — ยังไม่ได้ส่งเข้าคดี"), b: r.b, q: S.q }) : docOpenId(r.id, S.q)), xl: "รายการเอกสารของคดี" });
    m.onclick = (e) => { const b = e.target.closest("[data-dc]"); if (!b) return; if (b.dataset.dc === "up") { if (typeof perOn === "function" && perOn() && window.witLiveOpen) return witLiveOpen(); docUpload(); } else pick(".docx,.txt,.md,.csv", true).then(openLocal); };
    if (need) docLoad().then(() => { if (TAB === "docs") X.upd(); const i = m.querySelector("[data-xq]"); if (i) i.placeholder = "ค้นในชื่อและเนื้อหาเอกสารทุกฉบับ"; }).catch((e) => toast("โหลดเนื้อหาเอกสารไม่ได้: " + e.message));
  };
  window.docStat = () => { const L = (DB.docs && DB.docs.items) || []; return L.length ? `${L.length} ฉบับ` : ""; };
  window.docSearch = (I, nrm) => { try { items().forEach((it) => I.push({ g: "เอกสาร", ic: "file", t: it.name, s: catL(it.cat), key: nrm(it.name + " " + catL(it.cat) + " " + (DT ? txtL(it) : "")), go: () => (it.cat === "loc" ? docOpen({ title: it.name, b: it.b }) : docOpenId(it.id)) })); } catch (e) { } };
  /* ---------- อัปโหลดคำให้การ / รายงานสืบสวน ---------- */
  const UPC = { wit: "คำให้การ (ต้นฉบับ)", inv: "รายงานสืบสวน" };
  function guessWit(text) {                                              // หาผู้ให้ถ้อยคำจากหัวเอกสาร (ชื่อในรายชื่อบุคคลที่ปรากฏก่อน) + ฐานะ "เป็น ผู้ต้องหา / พยาน / ผู้เสียหาย"
    const head = nkL(text.slice(0, 3000)); let best = null;
    (typeof people === "function" ? people() : []).forEach((p) => { const k = nkL(p.name); if (k.length < 6) return; const i = head.indexOf(k); if (i >= 0 && (!best || i < best.i || (i === best.i && k.length > best.k.length))) best = { i, k, p }; });
    const r = /เป็น\s*(ผู้ต้องหา|พยาน|ผู้เสียหาย|ผู้กล่าวหา)/.exec(text.slice(0, 3000));
    return { name: best ? best.p.name : "", role: r ? r[1] : "" };
  }
  const fname = (it) => { if (it.cat !== "wit" || !it.who) return it.f.name; const k = nkL(it.who), base = nkL(it.f.name); if (k.length >= 6 && base.includes(k)) return it.f.name;
    const ext = (/\.[^.]+$/.exec(it.f.name) || [".docx"])[0]; return `คำให้การ${it.role ? it.role : ""} ${it.who}${ext}`.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " "); };
  function docUpload(cat0) {
    const U = { cat: cat0 === "inv" ? "inv" : "wit", L: [] }, H = window.stmupApi;
    const paint = () => {
      const hok = !!(H && H.ok());
      $("#dcU").innerHTML = U.L.map((it, i) => `<div class="dcuf"><div class="dcuh">${IC("file", 16)}<b>${esc(it.f.name)}</b><small class="muted">${Math.max(1, Math.round(it.f.size / 1024))} KB</small><span class="dvsp"></span>${it.r ? ibx("eye", "อ่านเอกสาร", `data-du="view" data-i="${i}"`) : ""}${ibx("x", "เอาออก", `data-du="rm" data-i="${i}"`)}</div>
        ${it.err ? `<div class="muted dcue">${esc(it.err)}</div>` : !it.r ? '<div class="muted">กำลังอ่าน…</div>' : `<div class="dcpv">${hl(docText(keepPii() ? it.r.b.slice(0, 12) : redB(it.r.b.slice(0, 12))).slice(0, 600).replace(/\s+/g, " ").slice(0, 260))}${it.r.text.length > 260 ? "…" : ""}</div>`}
        ${U.cat === "wit" ? `<div class="dcuw"><label>ผู้ให้ถ้อยคำ <input data-dw="${i}" list="dcPpl" value="${esc(it.who || "")}" placeholder="ชื่อ-นามสกุล (ระบบจับคู่จากชื่อไฟล์)"></label>${it.role ? `<span class="badge">${esc(it.role)}</span>` : ""}${it.gw ? '<small class="muted">ระบบเดาจากหัวเอกสาร</small>' : ""}</div>` : ""}
        <div class="muted dcut">บันทึกเป็น: ${esc(fname(it))}</div></div>`).join("") || '<p class="muted">ยังไม่ได้เลือกไฟล์</p>';
      $("#dcCat").querySelectorAll("[data-uc]").forEach((b) => b.classList.toggle("on", b.dataset.uc === U.cat));
      $("#dcSave").disabled = !U.L.length || !hok; $("#dcSave").title = hok ? "บันทึกเข้าโฟลเดอร์คดีบนเครื่องวิเคราะห์ แล้วสร้างข้อมูลเว็บใหม่" : "ต้องเปิดตัวช่วยนำเข้า STM บนเครื่องวิเคราะห์ก่อน (ใช้ได้เฉพาะเครื่องวิเคราะห์)";
      $("#dcInt").disabled = !U.L.length;
    };
    const add = async (files) => {
      for (const f of files) {
        if (!/\.(docx|doc|pdf|txt)$/i.test(f.name)) { toast(`${f.name}: รับเฉพาะ .docx / .doc / .pdf / .txt`); continue; }
        const it = { f, cat: U.cat }; U.L.push(it); paint();
        if (canRead(f.name)) { try { it.r = await docRead(f); if (U.cat === "wit") { const g = guessWit(it.r.text); if (g.name && !it.who) { it.who = g.name; it.gw = 1; } it.role = g.role; } } catch (e) { it.err = e.message; } }
        else it.err = /\.doc$/i.test(f.name) ? "ไฟล์ .doc อ่านในเบราว์เซอร์ไม่ได้ — ส่งเข้าคดีได้ เครื่องวิเคราะห์แปลงให้ตอนสร้างข้อมูลเว็บ" : "PDF อ่านข้อความในเบราว์เซอร์ไม่ได้ — ส่งเข้าคดีได้ตามเดิม";
        if (U.cat === "wit" && !it.who) { const P = typeof people === "function" ? people() : [], b = nkL(f.name), p = P.find((x) => nkL(x.name).length >= 6 && b.includes(nkL(x.name))); if (p) it.who = p.name; }
        paint();
      }
    };
    openModal(`<h2>${IC("upload")} อัปโหลดเอกสารเข้าคดี ${infoI("อ่านไฟล์ในเบราว์เซอร์ก่อน (ไม่ส่งออกนอกเครื่องจนกว่าจะกดส่ง) ; ส่งเข้าเครื่องวิเคราะห์ = บันทึกลงโฟลเดอร์คดี (คำให้การ → 5_เอกสาร/คำให้การ…/1_ต้นฉบับคำให้การ · รายงานสืบสวน → 5_เอกสาร/ข้อมูลทีมสืบสวน/รายงานสืบสวน) แล้วสร้างข้อมูลเว็บใหม่ให้เอง — ใช้ได้เมื่อเปิดตัวช่วยนำเข้า STM บนเครื่องวิเคราะห์ ; เครื่องอื่นใช้ ส่งผ่านหน้า รับ-ส่งไฟล์ (ผู้วิเคราะห์จัดเรียงเข้าคดี) ; ชื่อไฟล์คำให้การต้องมีชื่อ-นามสกุลผู้ให้ถ้อยคำ ระบบจึงจับคู่กับหน้าบุคคล/คำให้การได้ — ระบบตั้งชื่อให้ถ้าชื่อไฟล์เดิมไม่มี")}</h2>
      <div class="frow" id="dcCat">${Object.entries(UPC).map(([k, l]) => `<button class="chip" data-uc="${k}">${l}</button>`).join("")}</div>
      <div class="dcdrop" id="dcDrop">${IC("file", 22)} <button class="btn o" data-du="pick">เลือกไฟล์</button> <span class="muted">หรือลากไฟล์มาวาง · Word .docx (.doc / .pdf ส่งได้แต่อ่านในเบราว์เซอร์ไม่ได้)</span></div>
      <datalist id="dcPpl">${(typeof people === "function" ? people() : []).map((p) => `<option value="${esc(p.name)}">`).join("")}</datalist>
      <div id="dcU" class="dcul"></div>
      <div class="modal-foot"><button class="btn" id="dcSave" data-du="save">${IC("upload", 15)} ส่งเข้าเครื่องวิเคราะห์</button><button class="btn o" id="dcInt" data-du="intk">ส่งผ่านหน้า รับ-ส่งไฟล์</button><button class="btn o" data-du="x">ปิด</button></div>`, "wide");
    const box = $("#modalBox"), dz = $("#dcDrop");
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("on"); }; dz.ondragleave = () => dz.classList.remove("on");
    dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove("on"); add([...e.dataTransfer.files]); };
    box.oninput = (e) => { const i = e.target.dataset.dw; if (i != null) { U.L[+i].who = e.target.value.trim(); U.L[+i].gw = 0; const t = e.target.closest(".dcuf").querySelector(".dcut"); if (t) t.textContent = "บันทึกเป็น: " + fname(U.L[+i]); } };
    box.onclick = async (e) => { const b = e.target.closest("[data-du],[data-uc]"); if (!b || b.disabled) return;
      if (b.dataset.uc) { U.cat = b.dataset.uc; U.L.forEach((it) => (it.cat = U.cat)); return paint(); }
      const a = b.dataset.du, it = U.L[+b.dataset.i];
      if (a === "pick") add(await pick(".docx,.doc,.pdf,.txt", true));
      else if (a === "rm") { U.L.splice(+b.dataset.i, 1); paint(); }
      else if (a === "view" && it && it.r) { const kp = keepPii(), rb = kp ? it.r.b : redB(it.r.b); docOpen({ title: it.f.name, sub: esc(`ยังไม่ได้ส่งเข้าคดี — อ่านในเบราว์เซอร์เครื่องนี้${!kp && rb.n ? ` · ซ่อนข้อมูลส่วนบุคคล ${rb.n} จุด` : ""}`), b: rb, note: kp ? LOC_NOTE_FULL : LOC_NOTE }); }
      else if (a === "x") closeModal();
      else if (a === "intk") { if (!window.intakeAdd) return toast("หน้ารับ-ส่งไฟล์ยังไม่พร้อม"); const L = U.L.map((x) => new File([x.f], fname(x), { type: x.f.type })); closeModal(); intakeAdd(L, `${UPC[U.cat]}: ${U.L.map((x) => x.who || fname(x)).join(", ")}`.slice(0, 900)); }
      else if (a === "save") {
        if (U.cat === "wit" && U.L.some((x) => !x.who)) return toast("ระบุชื่อผู้ให้ถ้อยคำให้ครบทุกไฟล์ก่อน");
        b.disabled = true; b.innerHTML = "กำลังส่ง…"; const ok = [], bad = [];
        for (const x of U.L) { const fd = new FormData(); fd.append("file", x.f, x.f.name); fd.append("cat", U.cat); fd.append("name", fname(x));
          try { const j = await H.form("/api/docsave", fd, 120000); ok.push(j.name || fname(x)); } catch (er) { bad.push(`${x.f.name}: ${er.message}`); } }
        if (ok.length) { try { await H.post("/api/sources", { op: "sync", ids: [U.cat === "wit" ? "wit" : "rdoc"], rebuild: true }); } catch (er) { } }
        closeModal(); toast(ok.length ? `บันทึกเข้าคดีแล้ว ${ok.length} ไฟล์ — เครื่องวิเคราะห์กำลังสร้างข้อมูลเว็บใหม่ (ไม่กี่นาที)${bad.length ? ` ; ไม่สำเร็จ ${bad.length}: ${bad[0]}` : ""}` : `ส่งไม่สำเร็จ: ${bad[0] || ""}`);
      } };
    paint();
    if (H && !H.ok() && H.auto) H.auto().then(() => { if (!$("#modal").hidden && $("#dcU")) paint(); });
  }
  // ลิงก์อ่านเอกสารจากที่ใดก็ได้ในแอพ: ใส่ data-dopen="<รหัสเอกสาร>" (เช่น ชื่อไฟล์คำให้การในรายละเอียดบุคคล)
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-dopen]"); if (!b) return; e.preventDefault(); e.stopPropagation(); docOpenId(b.dataset.dopen); }, true);
  Object.assign(window, { docxParse, docxText: async (blob) => docText(await docxParse(blob)), docText, docRead, docCanRead: canRead, docRedact, docRedB: redB, docView, docOpen, docLoad, docOpenId, docItems: items, docForWit: forWit, docUpload, docTextOf: (id) => (DT && DT[id] ? docText(DT[id]) : null) });
})();
