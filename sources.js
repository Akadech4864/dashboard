/* เมนู ฐานข้อมูล (ผู้ใช้สั่ง 6 ธ.ค. 69) — รวมทุกลิงก์ / แหล่งข้อมูลที่ระบบจำไว้ + ตั้งเวลาตรวจ + สถานะการเชื่อมโยง + การเชื่อมต่อ
   หน้าเดียว (DB1 รอบมินิมอล 6 ธ.ค. 69 — ห้ามแยกหน้าย่อยกลับ): แถบเชื่อมโยงข้อมูลล่าสุด + ตารางลิงก์และแหล่งข้อมูล + กล่องยุบ "รายละเอียดการเชื่อมโยง / การเปลี่ยนแปลง"
     การเชื่อมต่อ = แผงตั้งค่า › ข้อมูล (window.dbConn) ; DBV "sync" / "conn" จากลิงก์เดิม = เปิดกล่องรายละเอียด / หน้าต่างการเชื่อมต่อ
   รายการ = DB.src (webapp/sources_sync.py : รายการที่ระบบใช้ + ที่ผู้ใช้เพิ่ม + สถานะการตรวจตามเวลาของเครื่องวิเคราะห์)
     แก้/เพิ่ม/ลบ : เปิดตัวช่วยบนเครื่องวิเคราะห์อยู่ = บันทึกลงเครื่องวิเคราะห์ (/api/sources ; ใช้กับงานตั้งเวลา "CIB sources sync")
                   ไม่ได้เปิด = บันทึกเฉพาะเบราว์เซอร์นี้ (LS cib_src) และตรวจชีตที่เพิ่มเองขณะเปิดเว็บ (LS cib_srcst / cib_srcev)
   window.linkStrip(cls) / linkUpdate() = แถบ "เชื่อมโยงข้อมูลล่าสุด" + ปุ่มอัปเดตเอง ใช้ในหน้าประเด็นนำสืบ / ร่างคำให้การ
   ห้ามใส่ชื่อบุคคล / ลิงก์ / รหัสใด ๆ ในไฟล์นี้ (ค่าทั้งหมดมาจากข้อมูลเข้ารหัส) */
var DBV = "src";
const DBV_T = [["src", "ลิงก์และแหล่งข้อมูล", "link"]];
(() => {
  const KIND = { sheet: ["ชีต Google", "grid"], folder: ["โฟลเดอร์ในเครื่อง", "list"], url: ["ลิงก์", "link"], script: ["สคริปต์ (Apps Script)", "gear"] };
  /* แหล่งที่มาของลิงก์ (ผู้ใช้สั่ง 6 ธ.ค. 69 : แยก Google Sheet / OneDrive / อื่น ๆ ด้วยไอคอน) — ดูจากโดเมนของลิงก์ / ชนิดรายการ */
  const PV = {
    gsheet: ["Google Sheet", '<rect x="4" y="2" width="16" height="20" rx="2.5" fill="#0F9D58"/><path d="M15 2v5h5" fill="#87CEAC"/><rect x="7.5" y="10" width="9" height="8" rx=".6" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M7.5 14h9M12 10v8" stroke="#fff" stroke-width="1.4"/>'],
    gdoc: ["Google Docs", '<rect x="4" y="2" width="16" height="20" rx="2.5" fill="#4285F4"/><path d="M15 2v5h5" fill="#A1C2FA"/><path d="M8 11h8M8 14h8M8 17h5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>'],
    gdrive: ["Google Drive", '<path d="M8.6 3h6.8l6.1 10.6-3.4 5.9z" fill="#FBBC04"/><path d="M8.6 3 2.5 13.6l3.4 5.9L12 8.9z" fill="#34A853"/><path d="M5.9 19.5h12.2l3.4-5.9H9.3z" fill="#4285F4"/>'],
    gscript: ["Google Apps Script", '<rect x="2" y="2" width="20" height="20" rx="5" fill="#1A73E8"/><path d="M9.5 8 6 12l3.5 4M14.5 8 18 12l-3.5 4" fill="none" stroke="#FBBC04" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'],
    onedrive: ["OneDrive", '<rect x="2" y="2" width="20" height="20" rx="5" fill="#E8F1FB"/><path d="M7.2 17.5h10.6a3.2 3.2 0 0 0 .5-6.4 4.6 4.6 0 0 0-8.7-1.3 3.9 3.9 0 0 0-2.4 7.7z" fill="#0078D4"/>'],
    github: ["GitHub", '<rect x="2" y="2" width="20" height="20" rx="5" fill="#24292F"/><circle cx="9" cy="7.5" r="1.7" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="9" cy="16.5" r="1.7" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="15.5" cy="9.5" r="1.7" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M9 9.2v5.6M15.5 11.2c0 2.6-2.3 3-5 4" fill="none" stroke="#fff" stroke-width="1.5"/>'],
    web: ["เว็บไซต์", '<rect x="2" y="2" width="20" height="20" rx="5" fill="#00264D"/><circle cx="12" cy="12" r="6" fill="none" stroke="#FFD403" stroke-width="1.5"/><path d="M6 12h12M12 6c-2.2 2.4-2.2 9.6 0 12M12 6c2.2 2.4 2.2 9.6 0 12" fill="none" stroke="#FFD403" stroke-width="1.3"/>'],
    folder: ["โฟลเดอร์ในเครื่องวิเคราะห์", '<path d="M2.5 6.5A2 2 0 0 1 4.5 4.5h4.6l2 2.2h8.4a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="#F2B33D"/><path d="M2.5 9.5h19v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="#F9CF6B"/>'],
    link: ["ลิงก์อื่น ๆ", '<rect x="2" y="2" width="20" height="20" rx="5" fill="#E7EBF1"/><path d="M10.6 13.4a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-1 1M13.4 10.6a3 3 0 0 0-4.2 0l-2.3 2.3a3 3 0 0 0 4.2 4.2l1-1" fill="none" stroke="#5B6B7F" stroke-width="1.6" stroke-linecap="round"/>'],
  };
  const pvOf = (x) => {
    const u = String((x && x.url) || "");
    if (x && x.kind === "folder" && !u) return "folder";
    if (/docs\.google\.com\/spreadsheets/i.test(u)) return "gsheet";
    if (/docs\.google\.com\/(document|presentation|forms)/i.test(u)) return "gdoc";
    if (/script\.google\.com/i.test(u)) return "gscript";
    if (/drive\.google\.com|docs\.google\.com/i.test(u)) return "gdrive";
    if (/1drv\.ms|onedrive\.live\.com|sharepoint\.com|onedrive/i.test(u)) return "onedrive";
    if (/github\.com/i.test(u)) return "github";
    if (/^https?:/i.test(u)) return "web";
    return x && x.kind === "sheet" ? "gsheet" : "link";
  };
  const pvIc = (k, n) => `<svg class="pvic" width="${n || 22}" height="${n || 22}" viewBox="0 0 24 24" aria-hidden="true">${(PV[k] || PV.link)[1]}</svg>`;
  const pvL = (k) => (PV[k] || PV.link)[0];
  window.srcPv = (x) => ({ k: pvOf(x), l: pvL(pvOf(x)), ic: pvIc(pvOf(x)) });
  const R = { st: null, job: null, tm: 0, busy: false, msg: "" };
  const H = () => (window.stmupApi && stmupApi.ok() ? stmupApi : null);
  const pad2 = (n) => String(n).padStart(2, "0");
  const stamp = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
  const tT = (t) => (t ? `${dTh(String(t).slice(0, 10))}${String(t).length > 10 ? " " + String(t).slice(11, 16) + " น." : ""}` : "–");
  const ago = (t) => { if (!t) return ""; const m = (Date.now() - new Date(String(t).replace(" ", "T")).getTime()) / 60000; return m < 1 ? "เมื่อสักครู่" : m < 60 ? `${Math.round(m)} นาทีก่อน` : m < 1440 ? `${Math.round(m / 60)} ชม.ก่อน` : `${Math.round(m / 1440)} วันก่อน`; };
  const local = () => LS.get("cib_src") || { items: {}, del: [] };
  const sid = (u) => ((String(u || "").match(/\/spreadsheets\/d\/([A-Za-z0-9_-]{20,})/) || [])[1] || "");
  const gid = (u) => ((String(u || "").match(/[#?&]gid=(\d+)/) || [])[1] || "");
  const schedT = (s) => (!s || s.mode === "off" || !s.mode ? "ไม่ตรวจอัตโนมัติ" : s.mode === "every" ? (s.min % 1440 === 0 ? `ทุก ${s.min / 1440} วัน` : s.min % 60 === 0 ? `ทุก ${s.min / 60} ชั่วโมง` : `ทุก ${s.min} นาที`) : `ทุกวัน ${s.at} น.`);

  /* ---------- รายการ ---------- */
  function items() {
    const base = (R.st && R.st.items) || (DB.src && DB.src.items) || [], L = local(), out = [];
    base.forEach((x) => { const o = L.items[x.id]; out.push(o && !H() ? Object.assign({}, x, pick(o, x.sys ? ["name", "sched", "rebuild", "on", "note"] : Object.keys(o)), { lo: 1 }) : Object.assign({}, x)); });
    if (!H()) Object.values(L.items).forEach((o) => { if (!out.some((x) => x.id === o.id) && !(L.del || []).includes(o.id)) out.push(Object.assign({ sys: 0, on: 1, sched: { mode: "off" }, st: {}, lo: 1 }, o)); });
    const S = LS.get("cib_srcst") || {};
    out.forEach((x) => { x.st = Object.assign({}, x.st || {}); const b = S[x.id]; if (b && (!x.st.checked || b.checked > x.st.checked)) Object.assign(x.st, b, { br: 1 }); });
    return out.filter((x) => !(L.del || []).includes(x.id) || x.sys);
  }
  const pick = (o, ks) => { const r = {}; ks.forEach((k) => { if (o[k] !== undefined) r[k] = o[k]; }); return r; };
  async function refresh() {
    const h = H(); if (!h) return;
    try { const j = await h.get("/api/sources"); if (j && j.ok) { R.st = j; R.job = j.job; } } catch (e) { }
    if (R.job && R.job.run) { clearTimeout(R.tm); R.tm = setTimeout(() => refresh().then(paint), 2500); }
  }
  async function saveItem(x, del) {
    const h = H();
    if (h) {
      const j = await h.post("/api/sources", del ? { op: "save", del: [x.id] } : { op: "save", set: [x] });
      if (!j || !j.ok) throw new Error((j && (j.error || j.msg)) || "บันทึกไม่สำเร็จ");
      R.st = Object.assign({}, R.st, j); return "บันทึกลงเครื่องวิเคราะห์แล้ว — งานตั้งเวลาใช้ค่านี้ตั้งแต่รอบถัดไป";
    }
    const L = local();
    if (del) { delete L.items[x.id]; L.del = [...new Set([...(L.del || []), x.id])]; }
    else L.items[x.id] = x;
    LS.set("cib_src", L);
    return "บันทึกเฉพาะเบราว์เซอร์นี้ (ไม่ได้เปิดตัวช่วยบนเครื่องวิเคราะห์) — งานตั้งเวลาของเครื่องวิเคราะห์ยังไม่เห็นรายการนี้";
  }

  /* ---------- ตรวจชีตในเบราว์เซอร์ (รายการที่เพิ่มเอง ; ชีตที่ระบบใช้ดึงสดแบบแถวอยู่แล้วใน notify.js) ---------- */
  async function hash(t) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 32); }
  async function csv(x, g) {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${sid(x.url)}/export?format=csv&gid=${g}`, { credentials: "omit", cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const t = await r.text(); if (/^\s*<(!doctype|html)/i.test(t)) throw new Error("ชีตไม่ได้เปิดให้ทุกคนที่มีลิงก์ดูได้");
    return t;
  }
  async function checkB(x) {
    const S = LS.get("cib_srcst") || {}, o = S[x.id] || {}, sig = {}, n = {};
    try {
      for (const g of (x.tabs && x.tabs.length ? x.tabs : [gid(x.url) || "0"])) { const t = await csv(x, g); sig[g] = await hash(t); n[g] = parseCSV(t).length; }
      const ch = o.sig && JSON.stringify(o.sig) !== JSON.stringify(sig);
      S[x.id] = { checked: stamp(), ok: stamp(), changed: ch ? stamp() : o.changed || "", err: "", sig, n: Object.values(n).reduce((a, b) => a + b, 0) };
      if (ch) ev({ kind: "chg", key: x.id, t: `${x.name} มีการเปลี่ยนแปลง`, s: Object.keys(sig).filter((g) => (o.sig || {})[g] !== sig[g]).map((g) => `แท็บ gid ${g}${(o.nn || {})[g] != null && o.nn[g] !== n[g] ? `: ${o.nn[g]} → ${n[g]} แถว` : ": แก้ไขเนื้อหา"}`).join(" · ") });
      S[x.id].nn = n;
    } catch (e) { S[x.id] = Object.assign({}, o, { checked: stamp(), err: e.message || String(e) }); }
    LS.set("cib_srcst", S);
    return S[x.id];
  }
  function ev(e) {
    const L = LS.get("cib_srcev") || [], id = "b" + Math.random().toString(36).slice(2, 10);
    L.unshift(Object.assign({ id, tab: "src", d: stamp() }, e)); LS.set("cib_srcev", L.slice(0, 100)); window.srcLive = L.slice(0, 100);
    try { if (window.ntfBadge) ntfBadge(); } catch (x) { }
  }
  window.srcLive = (LS.get("cib_srcev") || []).slice(0, 100);
  function dueB(x) {
    const s = x.sched || {}, last = ((LS.get("cib_srcst") || {})[x.id] || {}).checked || "";
    if (!x.on || x.sys || x.kind !== "sheet" || !s.mode || s.mode === "off") return false;
    if (!last) return true;
    const lt = new Date(last.replace(" ", "T")).getTime();
    if (s.mode === "every") return Date.now() - lt >= (s.min || 60) * 60000 - 60000;
    const [hh, mm] = String(s.at || "06:00").split(":").map(Number), at = new Date(); at.setHours(hh, mm, 0, 0); if (Date.now() < at.getTime()) at.setDate(at.getDate() - 1);
    return lt < at.getTime();
  }
  async function tickB() { if (typeof DB === "undefined" || !DB || document.visibilityState !== "visible") return; for (const x of items().filter(dueB)) await checkB(x); if (typeof TAB !== "undefined" && TAB === "db") paint(); }
  setInterval(tickB, 300000);
  const boot = setInterval(() => { if (typeof DB !== "undefined" && DB && document.getElementById("ntfBtn")) { clearInterval(boot); setTimeout(tickB, 8000); } }, 2000);

  /* ---------- แถบเวลาเชื่อมโยงข้อมูล (ใช้ร่วมหลายหน้า) ---------- */
  function parts() {
    const L = DB.link || {}, T = (typeof TEAM === "function" ? TEAM() : DB.team) || {}, tabs = T.tabs || {}, W = DB.wit || {};
    const live = T.live ? " (ดึงสด)" : "";
    const P = [
      { k: "stm", ic: "flow", l: "Statement / เส้นเงิน", t: L.stm || DB.made, s: `ไฟล์ EDIT ล่าสุด · ข้อมูลเว็บสร้าง ${tT(DB.made)}` },
      { k: "wit", ic: "doc", l: "คำให้การ", t: L.witf || W.made, s: `ไฟล์คำให้การล่าสุด · สรุปเข้าระบบ ${tT(W.made)}`, na: !(W.P && W.P.length) && !L.witf },   // W.P = [] (build แล้วแต่ไม่มีคำให้การ) ก็นับว่ายังไม่มีข้อมูล
      { k: "team", ic: "grid", l: "ชีตชุดทำคดี", t: T.fetched || L.team, s: "หมายเรียก / ทรัพย์สิน / คุมบัญชี" + live, err: Object.values(tabs).some((x) => !x.sid && x.err), na: !T.id },
    ];
    if (tabs.sacc) P.push({ k: "sacc", ic: "bank", l: "ชีตบัญชีผู้ต้องหา", t: T.fetched || L.team, s: "หนังสือ / คำขอเปิดบัญชี / Statement / แบ่งสายสอบพยานธนาคาร" + live, err: tabs.sacc.err || (tabs.bwit && tabs.bwit.err) || "" });
    if (DB.tform) P.push({ k: "tform", ic: "doc", l: "แบบพิมพ์คำให้การ", t: DB.tform.synced, s: `รุ่น ${DB.tform.ver || "-"}` });
    P.push({ k: "src", ic: "sync", l: "ตรวจแหล่งข้อมูลตามเวลา", t: (R.st && R.st.run) || (DB.src && DB.src.run) || "", s: "งานตั้งเวลาเครื่องวิเคราะห์ (ทุก 30 นาที)", na: !!window.SITE_KEY });
    return P;
  }
  window.linkStrip = (cls) => {
    const P = parts().filter((p) => p.k !== "src"), old = P.filter((p) => !p.na && p.t && Date.now() - new Date(String(p.t).replace(" ", "T")).getTime() > 3 * 86400000);
    return `<div class="lks ${cls || ""}" data-lks="1">${IC("sync", 14)}<b>เชื่อมโยงข้อมูลล่าสุด</b>${P.map((p) => p.na ? `<span class="lksp na" title="${esc(p.l + " · ยังไม่มีข้อมูลในเว็บนี้")}">${esc(p.l)} <em>ยังไม่มีข้อมูล</em></span>` : `<span class="lksp${p.err ? " bad" : ""}" title="${esc(p.l + " · " + p.s + (p.err ? " · ดึงไม่ได้: " + p.err : ""))}">${esc(p.l)} <em>${p.t ? esc(tT(p.t).replace(/ \d{4}/, "")) : "–"}</em></span>`).join("")}${old.length ? `<span class="lksp bad" title="ข้อมูลบางส่วนเก่ากว่า 3 วัน">${IC("warn", 12)} เก่า ${old.length}</span>` : ""}<span class="lks-sp"></span>${ibx("sync", "อัปเดตตอนนี้ (Manual) — ดึงชีตล่าสุด ทะเบียนรับไฟล์ และคำนวณประเด็นใหม่ ; เปิดตัวช่วยบนเครื่องวิเคราะห์อยู่ = สร้างข้อมูลเว็บใหม่จากคำให้การ/แหล่งข้อมูลล่าสุดด้วย", 'data-lku="1"')}${ibx("link", "ดูสถานะการเชื่อมโยงทั้งหมด", 'data-lkgo="1"')}</div>`;
  };
  /* อัปเดตเอง : (1) ชีตสด (2) ทะเบียนรับไฟล์ (3) ตัวช่วยบนเครื่อง = ตรวจทุกแหล่ง + สร้างเว็บใหม่ (4) วาดหน้าใหม่ (ประเด็น/คำถามคำนวณจากข้อมูลล่าสุด) */
  window.linkUpdate = async (full) => {
    if (R.busy) return; R.busy = true; const log = []; R.msg = "กำลังอัปเดต…"; paintBusy();
    if (typeof perOn === "function" && perOn() && typeof DB !== "undefined" && DB && DB.plan) {
      try {
        if (window.hubLoad) { window.HUBST = 0; await hubLoad(true); }
        if (window.pxPull) await pxPull(true);
        log.push("ดึงชีตแผนงาน & แหล่งข้อมูลล่าสุดแล้ว");
      } catch (e) { log.push("ดึงชีตแผนงานไม่ได้: " + e.message); }
    } else {
      try { await teamLive(); log.push("ดึงชีตล่าสุดแล้ว"); } catch (e) { log.push("ดึงชีตไม่ได้: " + e.message); }
    }
    try { if (window.intakeRows) { /* ทะเบียนรับไฟล์ดึงเองทุก 5 นาที */ } } catch (e) { }
    for (const x of items().filter((x) => !x.sys && x.kind === "sheet" && x.on)) { const r = await checkB(x); if (r.err) log.push(`${x.name}: ${r.err}`); }
    const h = H();
    if (h && full !== false) {
      try { const j = await h.post("/api/sources", { op: "sync", rebuild: true }); log.push(j && j.ok ? "สั่งเครื่องวิเคราะห์ตรวจทุกแหล่ง + สร้างข้อมูลเว็บใหม่แล้ว (เว็บโหลดรุ่นใหม่เองเมื่อเสร็จ)" : "เครื่องวิเคราะห์: " + ((j && (j.error || j.msg)) || "สั่งไม่สำเร็จ")); refresh().then(paint); }
      catch (e) { log.push("เครื่องวิเคราะห์: " + e.message); }
    } else if (full !== false) log.push("ไม่ได้เปิดตัวช่วยบนเครื่องวิเคราะห์ — คำให้การ/statement ใหม่เข้าระบบเมื่อเครื่องวิเคราะห์ตรวจรอบถัดไป (ทุก 30 นาที)");
    R.busy = false; R.msg = log.join(" · "); R.mt = stamp();
    try { if (window.ntfBadge) ntfBadge(); } catch (e) { }
    if (typeof render === "function") render();
    if (typeof toast === "function") toast(log[0] || "อัปเดตแล้ว");
    return log;
  };
  function paintBusy() { document.querySelectorAll('[data-lku="1"]').forEach((b) => { b.disabled = R.busy; b.classList.toggle("spin", R.busy); }); }
  document.addEventListener("click", (e) => {
    const u = e.target.closest('[data-lku="1"]'); if (u) { e.preventDefault(); e.stopPropagation(); linkUpdate(); return; }
    const g = e.target.closest('[data-lkgo="1"]'); if (g) { e.preventDefault(); e.stopPropagation(); DBV = "sync"; window._dbsyScroll = 1; go("db"); }
  }, true);

  window.dbStat = () => { const L = items(), bad = L.filter((x) => x.on && x.st && x.st.err).length; return `${L.length} แหล่ง${bad ? ` · ผิดพลาด ${bad}` : ""}`; };

  if (!ICP.ext) ICP.ext = '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>';
  if (!ICP.go) ICP.go = '<path d="M5 12h13M13 6l6 6-6 6"/>';
  /* ---------- ข้อความในตาราง / ปุ่มรายแถว (ผู้ใช้สั่ง 7 ธ.ค. 69 "จัดดี ๆ กว่านี้ และกดดูไฟล์ หรือลิงก์จากตารางได้") ---------- */
  const stOf = (x) => (x.na ? x.nak || "ยังไม่มีข้อมูล" : !x.on ? "ปิด" : x.st && x.st.err ? "ผิดพลาด" : x.kind === "url" || x.kind === "script" ? "ลิงก์" : x.task ? "งานตั้งเวลา" : !x.sched || x.sched.mode === "off" ? "ไม่ตรวจ" : x.st && x.st.ok ? "ปกติ" : "รอตรวจ");
  const SC = { "ปกติ": "g", "ผิดพลาด": "r", "ปิด": "", "รอตรวจ": "y" };
  const updT = (x) => {                                                 // [ข้อความหลัก, บรรทัดรอง]
    if (x.task) { const [n, t] = String(x.task).split(/\s+—\s+/); return t ? [t, `งานตั้งเวลา ${n}`] : [x.task, ""]; }
    if (x.kind === "url" || x.kind === "script") return x.live ? [`หน้าเว็บดึงสดทุก ${x.live} นาที`, ""] : ["–", ""];
    const sub = [x.rebuild && x.sched && x.sched.mode !== "off" ? "เปลี่ยนแล้วสร้างเว็บใหม่" : "", x.live ? `หน้าเว็บดึงสดทุก ${x.live} นาที` : ""].filter(Boolean).join(" · ");
    return [schedT(x.sched), sub];
  };
  const hasFiles = (x) => x.kind === "folder" && x.inc !== 0;
  const canPv = (x) => x.kind === "sheet" && !x.sys && !!sid(x.url);       // ชีตของระบบ (ชุดทำคดี / บัญชีผู้ต้องหา) มีคอลัมน์เลขบัตร ที่อยู่ เบอร์โทร — ไม่แสดงตัวอย่างในเว็บ ใช้ เปิดลิงก์
  const cellT = (c) => (window.docRedact ? docRedact(String(c || "")).t : String(c || ""));
  const actBtns = (x) => x.na ? "" : [
    x.url ? ibx("ext", `เปิดลิงก์ (${pvL(pvOf(x))}) ในแท็บใหม่`, `data-db="open" data-id="${esc(x.id)}"`) : "",
    hasFiles(x) ? ibx("folder", "ดูไฟล์ในโฟลเดอร์", `data-db="files" data-id="${esc(x.id)}"`) : "",
    canPv(x) ? ibx("eye", "ดูข้อมูลในชีต", `data-db="pv" data-id="${esc(x.id)}"`) : "",
    ibx("edit", "แก้ไข / ตั้งเวลาตรวจ", `data-db="edit" data-id="${esc(x.id)}"`)].join("");
  const openUrl = (x) => { if (x && /^https:\/\//i.test(x.url || "")) window.open(x.url, "_blank", "noopener"); else toast("ไม่มีลิงก์"); };
  const PAGE = { wit: ["wit", "หน้า คำให้การ"], rdoc: ["docs", "หน้า เอกสาร"], inbox: ["intk", "หน้า รับ-ส่งไฟล์"], intake: ["intk", "หน้า รับ-ส่งไฟล์"], raw: ["acct", "ตารางบัญชี"], meet: ["meet", "หน้า ประชุม"], team: ["work", "หน้า งาน / ความคืบหน้า"], sacc: ["acct", "ตารางบัญชี"], plan: ["plan", "หน้า แผนงาน"] };
  const kb = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(n >= 10485760 ? 0 : 1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
  const fT = (s) => { const d = new Date(s * 1000); return `${dTh(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
  const extIc = (n) => { const e = (String(n).match(/\.([a-z0-9]+)$/i) || [, ""])[1].toLowerCase();
    return /^(xlsx?|xlsm|csv)$/.test(e) ? ["#1D6F42", "XLS"] : /^docx?$/.test(e) ? ["#2B579A", "DOC"] : e === "pdf" ? ["#B3261E", "PDF"] : /^(jpe?g|png|gif|webp)$/.test(e) ? ["#7B1FA2", "IMG"] : e === "zip" || e === "rar" || e === "7z" ? ["#6D4C41", "ZIP"] : e === "txt" || e === "md" ? ["#5B6B7F", "TXT"] : ["#5B6B7F", (e || "?").slice(0, 4).toUpperCase()]; };
  const OPEN_EXT = /\.(docx?|xlsx?|xlsm|csv|pdf|txt|jpe?g|png|pptx|md)$/i;
  const docOf = (x, rel) => { if (!window.docItems) return null; const p = (String(x.path || "").replace(/\\/g, "/").replace(/\/$/, "") + "/" + rel).toLowerCase(); return docItems().find((d) => d.rel && d.rel.toLowerCase() === p) || null; };

  /* ---------- หน้าต่างดูแหล่งข้อมูล (กดแถว) : ลิงก์ = เปิด / ชีต = ดูข้อมูล / โฟลเดอร์ = รายชื่อไฟล์ (อ่าน · เปิด · แสดงในโฟลเดอร์ · ดาวน์โหลด ผ่านตัวช่วยบนเครื่องวิเคราะห์) ---------- */
  function view(x, tab) {
    const h = H(), pg = PAGE[x.id], kind = hasFiles(x) ? "files" : canPv(x) ? "pv" : "";
    const meta = [["ใช้ใน", esc(x.use || "–")],
      x.url ? ["ลิงก์", `<span class="srcurl" title="${esc(x.url)}">${esc(x.url)}</span>${ibx("copy", "คัดลอกลิงก์", 'data-sv="copy"')}`] : x.path ? ["โฟลเดอร์", `<span class="srcurl">${esc(x.inc === 0 ? x.path.split(/[\\/]/).slice(-3).join(" / ") : x.path.replace(/\\/g, " / "))}</span>${x.inc === 0 ? '<small class="muted">อยู่นอกโฟลเดอร์คดี (ไม่แสดงรายชื่อไฟล์)</small>' : ""}`] : null,
      ["การอัปเดต", esc(updT(x).filter(Boolean).join(" · "))],
      ["ตรวจล่าสุด", x.st && x.st.checked ? esc(`${tT(x.st.checked)} (${ago(x.st.checked)})${x.st.changed ? ` · เปลี่ยนล่าสุด ${tT(x.st.changed)}` : ""}`) : "–"],
      ["สถานะ", `<span class="badge ${SC[stOf(x)] || ""}">${esc(stOf(x))}</span>${x.st && x.st.err ? ` <b class="bad">${esc(x.st.err)}</b>` : ""}`],
      x.note ? ["หมายเหตุ", esc(x.note)] : null].filter(Boolean);
    openModal(`<div class="srcv"><h3 class="srch3">${pvIc(pvOf(x), 28)} ${esc(x.name)}<span class="pvtag">${pvIc(pvOf(x), 16)}${esc(pvL(pvOf(x)))}</span></h3>
      <dl class="srcvm">${meta.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
      <div class="srcva">${x.url ? `<button class="btn" data-sv="open">${IC("ext", 15)} เปิดลิงก์</button>` : ""}${hasFiles(x) && h ? `<button class="btn o" data-sv="dir">${IC("folder", 15)} เปิดโฟลเดอร์ในเครื่อง</button>` : ""}${pg ? `<button class="btn o" data-sv="go">${IC("go", 15)} ${pg[1]}</button>` : ""}<span class="dvsp"></span><button class="chip" data-sv="edit">${IC("edit", 14)} แก้ไข / ตั้งเวลา</button></div>
      <div id="svB"></div>
      <div class="modal-foot"><span class="ik-msg" id="svMsg"></span><button class="btn o" data-close="1">ปิด</button></div></div>`, "wide srcvw");
    const box = $("#modalBox"), B = $("#svB"), msg = (t) => { const m = $("#svMsg"); if (m) m.textContent = t || ""; };
    const FL = { q: "", list: null, live: 0 };
    const paintFiles = () => {
      const L = FL.list || [], q = FL.q.trim().toLowerCase(), R = q ? L.filter((f) => f[0].toLowerCase().includes(q)) : L;
      const tot = L.reduce((a, f) => a + (+f[1] || 0), 0), canOpen = h && x.id !== "inbox";
      const tb = $("#svT"); if (!tb) return;
      tb.innerHTML = R.map((f, i) => { const p = f[0].split("/"), n = p.pop(), [c, t] = extIc(n), d = docOf(x, f[0]), j = L.indexOf(f);
        return `<tr><td><span class="sffn"><i class="sfx" style="--c:${c}">${t}</i><span><b>${esc(n)}</b>${p.length ? `<small class="muted">${esc(p.join(" / "))}</small>` : ""}</span></span></td><td class="n nw">${kb(+f[1] || 0)}</td><td class="nw">${f[2] ? fT(f[2]) : "–"}</td>
          <td class="sfa">${d ? ibx("eye", "อ่านในเว็บ (ข้อความจากไฟล์ — ตัดข้อมูลส่วนบุคคลแล้ว)", `data-sf="read" data-d="${d.id}"`) : ""}${canOpen && OPEN_EXT.test(n) ? ibx("ext", "เปิดไฟล์ด้วยโปรแกรมในเครื่องวิเคราะห์", `data-sf="open" data-i="${j}"`) : ""}${h ? ibx("folder", "แสดงในโฟลเดอร์ (Explorer)", `data-sf="folder" data-i="${j}"`) + ibx("dl", "ดาวน์โหลด", `data-sf="dl" data-i="${j}"`) : ""}</td></tr>`; }).join("") || `<tr><td colspan="4" class="muted" style="text-align:center">${L.length ? "ไม่พบไฟล์ตามคำค้น" : "ไม่มีไฟล์"}</td></tr>`;
      $("#svN").textContent = `${q ? `${fmt0(R.length)} / ` : ""}${fmt0(L.length)} ไฟล์ · ${kb(tot)}${FL.live ? " · ล่าสุดจากเครื่องวิเคราะห์" : DB.made ? ` · ข้อมูล ณ ${tT(DB.made)}` : ""}`;
    };
    const showFiles = async () => {
      B.innerHTML = `<div class="sfbar"><h4>${IC("folder", 16)} ไฟล์ในโฟลเดอร์ <small class="muted" id="svN"></small></h4><label class="sbox">${IC("search", 16)}<input type="search" id="svQ" placeholder="ค้นชื่อไฟล์"></label>${h ? "" : infoI("รายชื่อไฟล์ ณ เวลาสร้างข้อมูลเว็บ · อ่านในเว็บได้เฉพาะเอกสาร Word ที่อยู่ในเมนู เอกสาร · เปิดไฟล์ / แสดงในโฟลเดอร์ / ดาวน์โหลด ใช้ได้บนเครื่องวิเคราะห์เมื่อเปิดตัวช่วยนำเข้า STM (ไฟล์ไม่ขึ้นเว็บ)")}</div>
        <div class="tblwrap sflist"><table class="tbl sft"><thead><tr><th>ไฟล์</th><th class="n">ขนาด</th><th>แก้ไขล่าสุด</th><th></th></tr></thead><tbody id="svT"></tbody></table></div>`;
      FL.list = (x.files || []).slice(); FL.live = 0; paintFiles();
      if (h) { try { const j = await h.get("/api/srcfiles?id=" + encodeURIComponent(x.id)); if (j && j.ok) { FL.list = j.files || []; FL.live = 1; paintFiles(); } } catch (e) { msg("ดึงรายชื่อไฟล์ล่าสุดไม่ได้: " + e.message + " (แสดงรายชื่อ ณ เวลาสร้างข้อมูลเว็บ)"); } }
    };
    const showPv = async () => {
      B.innerHTML = `<p class="muted">กำลังดึงข้อมูลชีต…</p>`;
      try { const g = (x.tabs && x.tabs[0]) || gid(x.url) || "0", rows = parseCSV(await csv(x, g)).filter((r) => r.some((c) => String(c).trim())), w = Math.max(0, ...rows.map((r) => r.length));
        B.innerHTML = `<h4>${IC("eye", 14)} แท็บ gid ${esc(g)} · ${fmt0(rows.length)} แถว ${infoI("แสดงแท็บแรกที่ตรวจ (อ่านอย่างเดียว) — ดูทุกแท็บ / แก้ไข ที่ปุ่ม เปิดลิงก์")}</h4><div class="tblwrap srcpv"><table class="tbl"><tbody>${rows.map((r) => `<tr>${Array.from({ length: w }, (_, i) => `<td>${esc(cellT(r[i]))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      } catch (e) { B.innerHTML = `<p class="muted">ดึงข้อมูลชีตไม่ได้: ${esc(e.message || String(e))} — กด เปิดลิงก์ เพื่อดูใน Google Sheet</p>`; }
    };
    if (kind === "files" || tab === "files") showFiles(); else if (kind === "pv" && tab === "pv") showPv(); else if (kind === "pv") B.innerHTML = `<button class="chip" data-sv="pv">${IC("eye", 14)} ดูข้อมูลในชีต (แท็บแรก)</button>`;
    box.oninput = (e) => { if (e.target.id === "svQ") { FL.q = e.target.value; paintFiles(); } };
    box.onclick = async (e) => {
      if (e.target.closest("[data-close]")) return closeModal();
      const b = e.target.closest("[data-sv],[data-sf]"); if (!b) return;
      const a = b.dataset.sv;
      if (a === "open") return openUrl(x);
      if (a === "copy") return (navigator.clipboard ? navigator.clipboard.writeText(x.url) : Promise.reject()).then(() => toast("คัดลอกลิงก์แล้ว"), () => toast("คัดลอกไม่ได้"));
      if (a === "edit") { closeModal(); return edit(x); }
      if (a === "pv") return showPv();
      if (a === "go") { closeModal(); if (x.id === "raw" || x.id === "sacc") { try { ACS = "tbl"; } catch (er) { } } return go(pg[0]); }
      if (a === "dir") { try { await h.post("/api/srcfile", { id: x.id, mode: "folder" }); toast("เปิดโฟลเดอร์บนเครื่องวิเคราะห์แล้ว"); } catch (er) { msg(er.message); } return; }
      const k = b.dataset.sf; if (!k) return;
      if (k === "read") return window.docOpenId && docOpenId(b.dataset.d);
      const f = (FL.list || [])[+b.dataset.i]; if (!f || !h) return;
      try {
        if (k === "dl") { const j = await h.post("/api/srcfile", { id: x.id, p: f[0], mode: "dl" }), A = document.createElement("a"); A.href = h.base() + j.url; A.download = j.name || ""; A.rel = "noopener"; document.body.appendChild(A); A.click(); A.remove(); toast("กำลังดาวน์โหลด " + (j.name || "")); }
        else { await h.post("/api/srcfile", { id: x.id, p: f[0], mode: k }); toast(k === "folder" ? "เปิดโฟลเดอร์บนเครื่องวิเคราะห์แล้ว" : "เปิดไฟล์บนเครื่องวิเคราะห์แล้ว"); }
      } catch (er) { msg(er.message || String(er)); }
    };
  }

  /* ---------- หน้า ---------- */
  let SYO = false;                                                      // กล่องรายละเอียดการเชื่อมโยงเปิดอยู่
  window.pDb = () => {
    if (DBV === "sync") SYO = true; const wantConn = DBV === "conn"; DBV = "src";
    $("#main").innerHTML = `<div id="dbL"></div><div id="dbX"></div><div id="dbS"></div>`;
    if (wantConn) setTimeout(() => window.dbConn(), 0);
    $("#main").onclick = (e) => {
      const b = e.target.closest("[data-db]"); if (!b) return;
      const k = b.dataset.db, x = items().find((y) => y.id === b.dataset.id);
      if (k === "add") edit(null);
      else if (k === "all") linkUpdate();
      else if (k === "edit" && x) edit(x);
      else if (k === "open" && x) openUrl(x);
      else if ((k === "files" || k === "pv") && x) view(x, k);
      else if (k === "set") SETDB();
      else if (k === "meet") go("meet");
      else if (k === "intk") go("intk");
      else if (k === "helper") { if (window.stmupOpen) stmupOpen(); }
    };
    paint();
    if (H()) refresh().then(paint);
    else if (window.stmupApi && stmupApi.auto) stmupApi.auto().then((ok) => { if (ok && TAB === "db") refresh().then(paint); });
  };
  function paint() {
    const host = $("#dbX"); if (!host || typeof TAB === "undefined" || TAB !== "db") return;
    const lk = $("#dbL"); if (lk) lk.innerHTML = window.linkStrip("dblks");
    const sy = $("#dbS"); if (sy) { const was = sy.querySelector("details"); if (was) SYO = was.open;
      sy.innerHTML = `<details class="acc dbsy"${SYO ? " open" : ""}><summary><span class="t">${IC("sync", 16)} รายละเอียดการเชื่อมโยง / การเปลี่ยนแปลงของแหล่งข้อมูล</span><span class="a"></span></summary><div class="body" id="dbSy"></div></details>`;
      pSync($("#dbSy")); const d = sy.querySelector("details"); d.ontoggle = () => (SYO = d.open); if (SYO && DBV === "src" && lk && window._dbsyScroll) { window._dbsyScroll = 0; d.scrollIntoView({ block: "start" }); } }
    const L = items(), h = H();
    const cols = [
      ["แหล่งข้อมูล", (x) => x.name + " " + (x.use || "") + " " + (x.note || "") + " " + (x.url || x.path || ""), "t", (x) => `<span class="srcn">${pvIc(pvOf(x), 28)}<span class="srcnt"><b>${esc(x.name)}</b><small class="muted">${esc(pvL(pvOf(x)))}${x.sys ? "" : x.lo ? " · เพิ่มในเบราว์เซอร์นี้" : " · เพิ่มเอง"}${x.use ? ` · ${esc(x.use)}` : ""}</small>${x.note ? `<small class="srcnote">${esc(x.note)}</small>` : ""}</span></span>`],
      ["การอัปเดต", (x) => updT(x)[0], "t", (x) => { const [a, b] = updT(x); return `<span class="srcu">${esc(a)}${b ? `<small class="muted">${esc(b)}</small>` : ""}</span>`; }],
      ["ตรวจล่าสุด", (x) => (x.st && x.st.checked) || "", "t", (x) => `<span class="srcu">${x.st && x.st.checked ? `${esc(tT(x.st.checked))}<small class="muted">${esc([ago(x.st.checked), x.st.n ? `${fmt0(x.st.n)} ${x.kind === "folder" ? "ไฟล์" : "แถว"}` : "", x.st.changed ? `เปลี่ยน ${tT(x.st.changed)}` : ""].filter(Boolean).join(" · "))}</small>` : '<span class="muted">–</span>'}</span>`],
      ["สถานะ", stOf, "t", (x) => `<span class="badge ${SC[stOf(x)] || ""}" ${x.st && x.st.err ? `title="${esc(x.st.err)}"` : ""}>${esc(stOf(x))}</span>`],
      ["", () => "", "x", (x) => `<span class="srca">${actBtns(x)}</span>`],
    ];
    xtMount(host, { id: "src", title: "ลิงก์และแหล่งข้อมูล", ph: "ค้นหาชื่อ / ลิงก์ / การใช้งาน", rows: L, cols, sort0: [],
      facets: [["k", "ทุกแหล่งที่มา", (x) => pvL(pvOf(x))], ["s", "ทุกสถานะ", stOf]],
      note: `รวมทุกลิงก์และแหล่งข้อมูลที่ระบบจำไว้ · กดแถว = แก้ไข / ตั้งเวลาตรวจ / เปิดลิงก์ / ตรวจเดี๋ยวนี้ / ลบ (รายการที่ระบบใช้อยู่ลบไม่ได้ ปิดแทน) · ตรวจตามเวลาบนเครื่องวิเคราะห์ (งานตั้งเวลา CIB sources sync ทุก 30 นาที) — ชีต = เทียบเนื้อหาทุกแท็บ / โฟลเดอร์ = เทียบรายชื่อไฟล์ เปลี่ยนแล้วขึ้นกระดิ่ง และสร้างเว็บใหม่ถ้าตั้งไว้ · ชีตต้องเปิดแบบทุกคนที่มีลิงก์ดูได้ · ${h ? "เชื่อมตัวช่วยบนเครื่องวิเคราะห์อยู่ — แก้แล้วบันทึกลงเครื่องวิเคราะห์" : "ไม่ได้เชื่อมตัวช่วยบนเครื่องวิเคราะห์ — แก้แล้วบันทึกเฉพาะเบราว์เซอร์นี้ และตรวจชีตที่เพิ่มเองขณะเปิดเว็บ"}`,
      post: ibx("plus", "เพิ่มลิงก์ / แหล่งข้อมูล", 'data-db="add"') + ibx("sync", "ตรวจ / อัปเดตทั้งหมดตอนนี้", 'data-db="all"'), onRow: (x) => (x.na ? toast(x.na) : view(x)), rowAttr: (x) => (x.na ? 'class="srcna"' : ""), xl: "ลิงก์และแหล่งข้อมูล" });
    const tb = host.querySelector("table.xt"); if (tb) tb.classList.add("srct");
  }

  function edit(x0) {
    const isNew = !x0, h = H(), x = Object.assign({ id: "", kind: "sheet", name: "", url: "", path: "", tabs: [], sched: { mode: "daily", at: "06:00" }, rebuild: 0, on: 1, note: "", sys: 0 }, x0 || {});
    const s = x.sched || { mode: "off" }, sysx = !!x.sys, canF = !!h;
    const row = (l, body, cls) => `<label class="srcf ${cls || ""}"><span>${l}</span>${body}</label>`;
    openModal(`<div class="srcm"><h3 class="srch3">${isNew ? IC("plus", 18) : pvIc(pvOf(x), 24)} ${isNew ? "เพิ่มลิงก์ / แหล่งข้อมูล" : esc(x.name)}<span class="pvtag" id="sPvT">${pvIc(pvOf(x), 16)}${esc(pvL(pvOf(x)))}</span></h3>
      ${sysx ? `<p class="srcinfo">${IC("info", 14)}<span>รายการที่ระบบใช้อยู่ — แก้ได้เฉพาะชื่อ ตารางเวลา การสร้างเว็บใหม่ เปิด/ปิด และหมายเหตุ${x.use ? `<br><small class="muted">ใช้ใน: ${esc(x.use)}</small>` : ""}</span></p>` : ""}
      <div class="srcg">
        ${row("ชื่อ", `<input id="sN" maxlength="120" value="${esc(x.name)}" placeholder="เช่น ชีตคุมหมายเรียกชุดใหม่">`, "w")}
        ${sysx ? "" : row("ชนิด", `<select id="sK"><option value="sheet"${x.kind === "sheet" ? " selected" : ""}>ชีต Google (ตรวจการเปลี่ยนแปลงได้)</option><option value="url"${x.kind === "url" ? " selected" : ""}>ลิงก์ทั่วไป (จำไว้เปิดเร็ว)</option>${canF ? `<option value="folder"${x.kind === "folder" ? " selected" : ""}>โฟลเดอร์ในเครื่องวิเคราะห์</option>` : ""}</select>`)}
        ${sysx ? (x.url || x.path ? row(x.kind === "folder" ? "โฟลเดอร์" : "ลิงก์", `<input value="${esc(x.url || x.path)}" readonly>`, "w") : "") : `${row("ลิงก์", `<input id="sU" maxlength="600" value="${esc(x.url)}" placeholder="https://docs.google.com/spreadsheets/d/…">`, "w sU")}${row("โฟลเดอร์ (ในโฟลเดอร์คดี)", `<input id="sP" maxlength="300" value="${esc(x.path)}" placeholder="เช่น 5_เอกสาร/ชื่อโฟลเดอร์">`, "w sP")}${row("แท็บที่ตรวจ (gid คั่นด้วย ,)", `<input id="sT" value="${esc((x.tabs || []).join(", "))}" placeholder="เว้นว่าง = แท็บตามลิงก์">`, "sT")}`}
        ${row("ตรวจอัตโนมัติ", `<select id="sM"><option value="off"${s.mode === "off" || !s.mode ? " selected" : ""}>ไม่ตรวจ</option><option value="every"${s.mode === "every" ? " selected" : ""}>ทุก … นาที</option><option value="daily"${s.mode === "daily" ? " selected" : ""}>ทุกวัน เวลา …</option></select>`, "sM")}
        ${row("ทุกกี่นาที (15 – 10080)", `<input id="sE" type="number" min="15" max="10080" step="5" value="${esc(s.min || 60)}">`, "sE")}
        ${row("เวลา", `<input id="sA" type="time" value="${esc(s.at || "06:00")}">`, "sA")}
        <div class="srcsw"><label class="srck"><input type="checkbox" id="sO"${x.on ? " checked" : ""}> เปิดใช้งาน</label><label class="srck srckR"><input type="checkbox" id="sR"${x.rebuild ? " checked" : ""}> เปลี่ยนแล้วสร้างข้อมูลเว็บใหม่ <small class="muted">(เครื่องวิเคราะห์)</small></label></div>
        ${row("หมายเหตุ", `<input id="sX" maxlength="300" value="${esc(x.note || "")}">`, "w")}
      </div>
      ${x.st && (x.st.checked || x.st.err) ? `<p class="muted srcst">ตรวจล่าสุด ${esc(tT(x.st.checked))}${x.st.changed ? ` · เปลี่ยนล่าสุด ${esc(tT(x.st.changed))}` : ""}${x.st.n ? ` · ${fmt0(x.st.n)} ${x.kind === "folder" ? "ไฟล์" : "แถว"}` : ""}${x.st.err ? ` · <b class="bad">${esc(x.st.err)}</b>` : ""}</p>` : ""}
      <div id="sPv"></div>
      <div class="modal-foot ik-act"><span class="ik-msg" id="sMsg"></span>
        ${!isNew && x.url ? `<a class="chip" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${IC("ext", 14)} เปิดลิงก์</a>` : ""}
        ${!isNew && hasFiles(x) ? `<button class="chip" data-se="files">${IC("folder", 14)} ดูไฟล์</button>` : ""}
        ${!isNew && canPv(x) ? `<button class="chip" data-se="pv">${IC("eye", 14)} ดูข้อมูล</button>` : ""}
        ${!isNew && (x.kind === "sheet" || x.kind === "folder") ? `<button class="chip" data-se="chk">${IC("sync", 14)} ตรวจเดี๋ยวนี้</button>` : ""}
        ${!isNew && !sysx ? `<button class="chip" data-se="del">${IC("x", 14)} ลบ</button>` : ""}
        <button class="btn o" data-close="1">ปิด</button><button class="btn" data-se="save">บันทึก</button></div></div>`, "wide");
    const box = $("#modalBox"), q = (s2) => box.querySelector(s2);
    const vis = () => { const k = q("#sK") ? q("#sK").value : x.kind, m = q("#sM").value;
      box.querySelectorAll(".sU,.sT").forEach((e) => (e.hidden = k === "folder")); box.querySelectorAll(".sP").forEach((e) => (e.hidden = k !== "folder")); box.querySelectorAll(".sT").forEach((e) => (e.hidden = k !== "sheet"));
      q(".sE").hidden = m !== "every"; q(".sA").hidden = m !== "daily"; box.querySelectorAll(".sM, .sE, .sA, .srckR").forEach((e) => { if (k === "url" || k === "script") e.hidden = true; }); q(".sM").hidden = k === "url" || k === "script"; };
    const pvT = () => { const t = q("#sPvT"); if (!t) return; const y = { kind: q("#sK") ? q("#sK").value : x.kind, url: q("#sU") ? q("#sU").value.trim() : x.url }, k = pvOf(y); t.innerHTML = pvIc(k, 16) + esc(pvL(k)); };
    box.onchange = box.oninput = (e) => { if (e.target.id === "sU" && q("#sK") && sid(e.target.value) && q("#sK").value !== "sheet") q("#sK").value = "sheet"; vis(); pvT(); };
    vis();
    const val = () => {
      const k = q("#sK") ? q("#sK").value : x.kind, m = q("#sM").value, y = Object.assign({}, x0 && !x0.sys ? x0 : {}, { id: x.id, name: q("#sN").value.trim(), on: q("#sO").checked ? 1 : 0, rebuild: q("#sR").checked ? 1 : 0, note: q("#sX").value.trim(),
        sched: k === "url" ? { mode: "off" } : m === "every" ? { mode: "every", min: Math.max(15, Math.min(10080, +q("#sE").value || 60)) } : m === "daily" ? { mode: "daily", at: q("#sA").value || "06:00" } : { mode: "off" } });
      delete y.st; delete y.lo; delete y.br;
      if (!sysx) {
        y.kind = k; y.url = k === "folder" ? "" : q("#sU").value.trim(); y.path = k === "folder" ? q("#sP").value.trim() : ""; y.tabs = k === "sheet" ? q("#sT").value.split(/[,\s]+/).filter((t) => /^\d+$/.test(t)) : [];
        if (k !== "folder" && !/^https:\/\/\S+$/i.test(y.url)) throw new Error("ลิงก์ต้องขึ้นต้นด้วย https://");
        if (k === "sheet" && !sid(y.url)) throw new Error("ไม่ใช่ลิงก์ Google Sheet");
        if (k === "folder" && (!y.path || /^[a-z]:|^[\\/]|\.\./i.test(y.path))) throw new Error("โฟลเดอร์ต้องเป็นเส้นทางในโฟลเดอร์คดี");
        if (k === "sheet" && !y.tabs.length) y.tabs = [gid(y.url) || "0"];
        if (!y.name) y.name = (y.url || y.path).replace(/^https:\/\//, "").slice(0, 60);
        if (!y.id) y.id = "u_" + Math.random().toString(36).slice(2, 10);
        y.added = y.added || stamp();
      }
      return y;
    };
    box.onclick = async (e) => {
      if (e.target.closest("[data-close]")) return closeModal();
      const b = e.target.closest("[data-se]"); if (!b) return;
      const m = q("#sMsg"), k = b.dataset.se;
      try {
        if (k === "files") { closeModal(); return view(x, "files"); }
        if (k === "save") { const y = val(); m.textContent = "กำลังบันทึก…"; const t = await saveItem(y); closeModal(); toast(t); paint(); }
        else if (k === "del") { if (!confirm(`ลบ "${x.name}" ออกจากรายการที่ระบบจำไว้? (ไม่ลบไฟล์/ชีตต้นทาง)`)) return; const t = await saveItem(x, true); closeModal(); toast(t.replace("บันทึก", "ลบ")); paint(); }
        else if (k === "chk") {
          m.textContent = "กำลังตรวจ…";
          if (h && x.sys !== undefined && (x.sys || !x.lo)) { const j = await h.post("/api/sources", { op: "sync", ids: [x.id], rebuild: false }); m.textContent = j && j.ok ? "สั่งเครื่องวิเคราะห์ตรวจแล้ว — ผลขึ้นในตารางภายในไม่กี่วินาที" : (j && (j.error || j.msg)) || "สั่งไม่สำเร็จ"; refresh().then(paint); }
          else if (x.kind === "sheet") { const r = await checkB(x); m.textContent = r.err ? "ตรวจไม่ได้: " + r.err : `ตรวจแล้ว ${fmt0(r.n || 0)} แถว${r.changed === r.checked ? " · มีการเปลี่ยนแปลง" : " · ไม่เปลี่ยน"}`; paint(); }
          else m.textContent = "โฟลเดอร์ตรวจได้เฉพาะเมื่อเปิดตัวช่วยบนเครื่องวิเคราะห์";
        }
        else if (k === "pv") {
          m.textContent = "กำลังดึงข้อมูล…"; const g = (x.tabs && x.tabs[0]) || gid(x.url) || "0", rows = parseCSV(await csv(x, g)).filter((r) => r.some((c) => String(c).trim()));
          const w = Math.max(0, ...rows.map((r) => r.length));
          q("#sPv").innerHTML = `<h4>${IC("eye", 14)} แท็บ gid ${esc(g)} · ${fmt0(rows.length)} แถว</h4><div class="tblwrap srcpv"><table class="tbl"><tbody>${rows.map((r) => `<tr>${Array.from({ length: w }, (_, i) => `<td>${esc(cellT(r[i]))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
          m.textContent = "";
        }
      } catch (er) { m.textContent = er.message || String(er); }
    };
  }

  function pSync(host) {
    const P = parts(), J = R.job, B = (R.st && R.st.build) || (DB.src && DB.src.build) || {};
    const evs = [...(window.srcLive || []), ...((DB.feed || []).filter((x) => x.tab === "src"))].sort((a, b) => String(b.d).localeCompare(String(a.d)));
    host.innerHTML = `<div class="card"><h2 class="hasx">${IC("sync")} สถานะการเชื่อมโยงข้อมูล ${infoI("แต่ละส่วนของระบบเชื่อมโยงกันล่าสุดเมื่อใด — ประเด็นนำสืบ / แนวการสอบปากคำ / ร่างคำให้การ คำนวณจากข้อมูลชุดนี้ทุกครั้งที่เปิดหน้า · อัตโนมัติ: ชีตดึงสดทุก 5 นาทีขณะเปิดเว็บ / เครื่องวิเคราะห์ตรวจชีต-โฟลเดอร์คำให้การตามเวลาที่ตั้ง แล้วสร้างเว็บใหม่เมื่อเปลี่ยน · อัปเดตตอนนี้ (Manual) = ใช้เมื่อเพิ่งสอบพยานเพิ่ม/ได้ข้อมูลใหม่ หรือระบบอัตโนมัติมีปัญหา")}<span class="ibxs hx"><button class="btn" data-db="all"${R.busy ? " disabled" : ""}>${IC("sync", 15)} อัปเดตตอนนี้</button></span></h2>
      <div class="lkgrid">${P.map((p) => { if (p.na) return `<div class="lksc na">${IC(p.ic, 20)}<div><b>${esc(p.l)}</b><span class="lkt">ยังไม่มีข้อมูล</span><small class="muted">ยังไม่ได้เชื่อมโยงในเว็บนี้</small></div></div>`; const old = p.t && Date.now() - new Date(String(p.t).replace(" ", "T")).getTime() > 3 * 86400000;
        return `<div class="lksc${p.err ? " bad" : old ? " old" : ""}">${IC(p.ic, 20)}<div><b>${esc(p.l)}</b><span class="lkt">${p.t ? esc(tT(p.t)) : "ยังไม่มีข้อมูล"}</span><small class="muted">${esc(p.t ? ago(p.t) : "")}${p.err ? ` · ดึงไม่ได้: ${esc(p.err)}` : old ? " · เก่ากว่า 3 วัน" : ""}</small><small class="muted">${esc(p.s)}</small></div></div>`; }).join("")}</div>
      ${R.msg ? `<p class="lkmsg">${IC("info", 13)} ${esc(R.mt ? tT(R.mt) + " · " : "")}${esc(R.msg)}</p>` : ""}
      ${J && (J.run || (J.log && J.log.length)) ? `<p class="muted">${J.run ? `${IC("sync", 13)} เครื่องวิเคราะห์กำลังตรวจ/สร้างเว็บ…` : `งานล่าสุดบนเครื่องวิเคราะห์ ${esc(tT(J.t))} ${J.rc === 0 ? "สำเร็จ" : J.rc == null ? "" : `ผิดพลาด (รหัส ${J.rc})`}`}</p><pre class="ik-log">${esc((J.log || []).slice(-12).join("\n"))}</pre>` : ""}
      ${B.t ? `<p class="muted">สร้างเว็บจากแหล่งข้อมูลที่เปลี่ยนล่าสุด ${esc(tT(B.t))} · ${esc(B.why || "")} · ${B.rc === 0 ? "สำเร็จ" : `ผิดพลาด (รหัส ${B.rc})`}${B.pending ? ` · ค้างสร้างรอบถัดไป: ${esc(B.pending)}` : ""}</p>` : ""}</div>
      <div class="card"><h2 class="hasx">${IC("bell")} การเปลี่ยนแปลงของแหล่งข้อมูล <small>${evs.length}</small></h2>${evs.length ? `<div class="tblwrap"><table class="tbl"><thead><tr><th>วันเวลาที่พบ</th><th>รายการ</th><th>รายละเอียด</th></tr></thead><tbody>${evs.map((e) => `<tr><td class="nw">${esc(tT(e.d))}</td><td><span class="badge ${e.kind === "err" ? "r" : e.kind === "build" ? "g" : "y"}">${e.kind === "err" ? "ผิดพลาด" : e.kind === "build" ? "อัปเดตเว็บ" : "เปลี่ยน"}</span> ${esc(e.t || "")}</td><td><small>${esc(e.s || "")}</small></td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">ยังไม่พบการเปลี่ยนแปลงตั้งแต่เริ่มตรวจ</p>`}</div>`;
  }

  window.dbConn = () => {                                               // การเชื่อมต่อ (ย้ายจากหน้าย่อยฐานข้อมูลไปแผงตั้งค่า › ข้อมูล ; DB1 6 ธ.ค. 69)
    openModal(`<div id="dbCn"></div><p style="margin-top:10px;text-align:right"><button class="btn o" onclick="closeModal()">ปิด</button></p>`);
    pConn($("#dbCn"));
    $("#modalBox").onclick = (e) => { const b = e.target.closest("[data-db]"); if (!b) return; const k = b.dataset.db; closeModal();
      if (k === "set") SETDB(); else if (k === "meet") go("meet"); else if (k === "intk") go("intk"); else if (k === "helper" && window.stmupOpen) stmupOpen(); };
  };
  function pConn(host) {
    const sh = typeof sheetCfg === "function" ? sheetCfg() : {}, tw = typeof teamWs === "function" ? teamWs() : {}, mw = LS.get("cib_meetws") || (DB.meet_ws || {}), h = H();
    const ok = (b) => `<span class="badge ${b ? "g" : ""}">${b ? "เชื่อมแล้ว" : "ยังไม่ตั้งค่า"}</span>`;
    const R2 = [
      ["db", "บันทึกเนื้อหาเว็บ (ข้อต่อสู้ / งาน / ข้อเสนอแนะ ฯลฯ) ขึ้น Google Sheet", ok(sh.url), "ไม่ตั้งค่า = เก็บในเบราว์เซอร์นี้เท่านั้น", `<button class="chip" data-db="set">${IC("gear", 14)} ตั้งค่า</button>`],
      ["bank", "เพิ่มบัญชีลงแท็บคุมบัญชีของชีตชุดทำคดี (Apps Script)", ok(tw.url), "ใช้กับปุ่ม + ในบัญชีที่ควรขอ statement", `<button class="chip" data-db="set">${IC("gear", 14)} ตั้งค่า</button>`],
      ["users", "ชีตประชุมและคำสั่งการ", ok(mw.url), "ตั้งค่าในหน้า ประชุม / คำสั่งการ", `<button class="chip" data-db="meet">${IC("next", 14)} ไปหน้าประชุม</button>`],
      ["upload", "ระบบรับไฟล์จากผู้ร่วมงาน", ok(DB.intake && DB.intake.url), window.intkStat ? intkStat() : "", `<button class="chip" data-db="intk">${IC("next", 14)} ไปหน้ารับ-ส่งไฟล์</button>`],
      window.stmupOff ? ["folder", "ตัวช่วยบนเครื่องวิเคราะห์ (นำเข้า statement / ดึงไฟล์ / ตรวจแหล่งข้อมูล)", '<span class="badge">ยังไม่รองรับ</span>', window.stmupOff, "", 1]
        : ["folder", "ตัวช่วยบนเครื่องวิเคราะห์ (นำเข้า statement / ดึงไฟล์ / ตรวจแหล่งข้อมูล)", `<span class="badge ${h ? "g" : ""}">${h ? "เชื่อมอยู่" : "ไม่ได้เชื่อม"}</span>`, "ใช้ได้เฉพาะเครื่องวิเคราะห์ที่เปิดโปรแกรมตัวช่วยไว้", window.stmupOpen ? `<button class="chip" data-db="helper">${IC("folder", 14)} เปิดตัวช่วย</button>` : ""],
    ];
    if (window.SITE_KEY && typeof navNA === "function") [[2, "meet"], [3, "intk"]].forEach(([i, pg]) => { const r = navNA(pg); if (r) R2[i] = [R2[i][0], R2[i][1], '<span class="badge">ยังไม่มีข้อมูล</span>', r, "", 1]; });
    if (window.SITE_KEY && !(DB.team && DB.team.id)) R2[1] =["bank", R2[1][1], '<span class="badge">ยังไม่มีข้อมูล</span>', "ยังไม่มีชีตชุดทำคดีของคดีนี้", "", 1];   // เว็บคดีอื่น: ชีตชุดทำคดีที่มีอยู่เป็นของคดีต้นแบบ (ผู้ใช้สั่ง 7 ธ.ค. 69 ยังไม่มีข้อมูล = สีเทา)
    host.innerHTML = `<div class="card"><h2 class="hasx">${IC("gear")} การเชื่อมต่อ ${infoI("ระบบภายนอกที่เว็บนี้เชื่อมเพื่อบันทึก/รับข้อมูล · รหัส/โทเคนเก็บในเบราว์เซอร์นี้หรือในข้อมูลเข้ารหัสเท่านั้น")}</h2>
      <div class="tblwrap"><table class="tbl" data-noxbar="1"><tbody>${R2.map(([ic, l, st, s, act, na]) => `<tr${na ? ' class="srcna"' : ""}><td>${IC(ic, 18)}</td><td><b>${esc(l)}</b>${s ? `<br><small class="muted">${esc(s)}</small>` : ""}</td><td>${st}</td><td class="nw">${act}</td></tr>`).join("")}</tbody></table></div></div>`;
  }
})();
