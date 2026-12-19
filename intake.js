/* รับ-ส่งไฟล์จากผู้ร่วมงาน (ผู้ใช้สั่ง 6 ธ.ค. 69 — ระยะ 1 ; รุ่น 2 : อัปโหลดก่อน · ทั้งโฟลเดอร์ · กรอกอัตโนมัติ · ตรวจไฟล์ซ้ำ · ตัวเตือน)
   ส่งไฟล์ (แบ่งชิ้น) หรือส่งลิงก์ถังข้อมูล ไปที่ระบบรับไฟล์ (Apps Script ของผู้ดูแล ; URL + รหัสส่งไฟล์ = DB.intake ในข้อมูลเข้ารหัสเท่านั้น)
   ไฟล์พักชั่วคราวใน Google Drive ของผู้ดูแล -> ตัวช่วยบนเครื่องวิเคราะห์ (stm_helper.py / intake_pull.py) ดึงเข้าโฟลเดอร์ OneDrive "0_ไฟล์รับจากภายนอก (รอจัดเรียง)"
   ทั้งโฟลเดอร์ : ชื่อไฟล์ที่ส่ง = เส้นทางย่อยคั่นด้วย "／" (U+FF0F — ระบบรับไฟล์แทน / \ ด้วย _) ; intake_pull.py แตกกลับเป็นโฟลเดอร์ย่อย
   เกิน 40 ไฟล์ = แบ่งส่งหลายครั้ง หมายเหตุมี "ชุดอัปโหลด <yyyymmdd-HHMM-xxxx> ส่วนที่ k/N" -> intake_pull.py รวมไว้โฟลเดอร์เดียว
   ทะเบียนรับไฟล์ = ดึงสดจากระบบรับไฟล์ (เปิดหน้า / ทุก 5 นาที) ; กระดิ่ง = รายการใหม่ที่เครื่องนี้ยังไม่เปิดดู (LS cib_intk)
   ห้ามใส่ชื่อบุคคล / อีเมล / ลิงก์ถังข้อมูล / รหัสใด ๆ ในไฟล์นี้ (deploy_site.sh ตรวจ) */
(() => {
  if (typeof ICP !== "undefined") {
    if (!ICP.upload) ICP.upload = '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>';
    if (!ICP.folder) ICP.folder = '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
    if (!ICP.dl) ICP.dl = '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>';
    if (!ICP.file) ICP.file = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>';
    if (!ICP.bell) ICP.bell = '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>';
  }
  const OK = /\.(xlsx|xls|csv|pdf|txt|docx|doc|zip|7z|rar|jpg|jpeg|png|heic|tif|tiff|json|xml)$/i;
  const SYS = /^(desktop\.ini|thumbs\.db|\.ds_store|~\$.*|\..*)$/i;
  const SEP = "／", MAXP = 180, MAXF = 300 * 1048576, BATCH = 40, MAXB = 15, HASH_MAX = 150 * 1048576, PAR = 2;
  const ST = { "กำลังส่ง": "y", "รอดึงเข้า OneDrive": "y", "ลิงก์ รอดาวน์โหลด": "y", "อยู่ใน OneDrive แล้ว (รอจัดเรียง)": "g", "จัดเรียงแล้ว": "", "ส่งไม่สำเร็จ": "r" };
  const NEW = new Set(["รอดึงเข้า OneDrive", "ลิงก์ รอดาวน์โหลด", "อยู่ใน OneDrive แล้ว (รอจัดเรียง)"]);
  const INBOX = "0_ไฟล์รับจากภายนอก (รอจัดเรียง)/";
  const BKS = [["KBANK", "กสิกร"], ["SCB", "ไทยพาณิชย์"], ["BBL", "ธนาคารกรุงเทพ|ธ\\.กรุงเทพ"], ["KTB", "กรุงไทย"], ["BAY", "กรุงศรี"], ["TTB", "ทหารไทย|ทีทีบี"], ["GSB", "ออมสิน"], ["BAAC", "ธ\\.?ก\\.?ส"], ["GHB", "อาคารสงเคราะห์"], ["UOB", "ยูโอบี"], ["CIMB", "ซีไอเอ็มบี"], ["KKP", "เกียรตินาคิน"], ["LHB", "แลนด์ แอนด์ เฮ้าส์"], ["TISCO", "ทิสโก้"]]
    .map(([k, th]) => [k, new RegExp(`(?<![A-Za-z])${k}(?![A-Za-z])|${th}`, "i")]);
  const I = { rows: null, err: "", t: 0, busy: false, files: [], up: null, hs: null, tm: 0, fresh: new Set(), gid: "", part: 0, edit: false, all: false };
  const cfg = () => (typeof DB !== "undefined" && DB && DB.intake && /^https:\/\/script\.google\.com\//.test(DB.intake.url || "") && DB.intake.token ? DB.intake : null);
  const mem = () => LS.get("cib_intk") || { seen: [], mine: [] };
  const memSet = (m) => LS.set("cib_intk", { seen: (m.seen || []).slice(-3000), mine: (m.mine || []).slice(-500), me: m.me || {}, ntf: (m.ntf || []).slice(-500), push: !!m.push });
  const sz = (n) => (n >= 1048576 ? (n / 1048576).toFixed(n >= 104857600 ? 0 : 1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
  const tTh = (t) => (t ? `${dTh(t.slice(0, 10))} ${t.slice(11, 16)}` : "");
  const tot = (r) => (r.files || []).reduce((a, f) => a + (f.s || 0), 0);
  const helper = () => (window.stmupApi && stmupApi.ok() ? stmupApi : null);
  const pth = (p) => String(p || "").split(SEP).join(" / ");
  const base = (p) => String(p || "").split(SEP).pop();
  const dg = (s) => String(s || "").replace(/\D/g, "").replace(/^0+/, "");
  const pad2 = (n) => String(n).padStart(2, "0");
  const nowTh = () => { const d = new Date(); return `${dTh(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`)} ${pad2(d.getHours())}:${pad2(d.getMinutes())} น.`; };

  async function api(a, body) {
    const c = cfg(); if (!c) throw new Error("ยังไม่ได้ตั้งค่าระบบรับไฟล์");
    let r;
    try { r = await fetch(c.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ a, k: c.token }, body || {})), redirect: "follow", cache: "no-store" }); }
    catch (e) { throw new Error("เชื่อมต่อระบบรับไฟล์ไม่ได้ — ตรวจอินเทอร์เน็ตแล้วลองใหม่"); }
    if (!r.ok) throw new Error("ระบบรับไฟล์ตอบ " + r.status);
    return r.json();
  }
  async function load(force) {
    if (!cfg() || I.busy || (!force && Date.now() - I.t < 60000)) return;
    I.busy = true;
    try { const j = await api("list"); if (!j.ok) throw new Error(j.error === "auth" ? "รหัสส่งไฟล์ไม่ถูกต้อง — ข้อมูลเว็บอาจเก่า ลองโหลดหน้าเว็บใหม่" : "ดึงทะเบียนไม่ได้ (" + j.error + ")"); I.rows = j.rows || []; I.err = ""; I.t = Date.now(); }
    catch (e) { I.err = e.message || String(e); }
    finally { I.busy = false; }
    push();
    if (typeof TAB !== "undefined" && TAB === "intk") { markFresh(); seeAll(); paintReg(); if (I.files.some((x) => x.dk === 0)) { dupMark(I.files.filter((x) => x.dk === 0)); paintList(); } }
    try { if (window.ntfBadge) ntfBadge(); } catch (e) { }
  }
  function markFresh() { if (!I.rows) return; const m = mem(), s = new Set(m.seen), mine = new Set(m.mine); I.rows.forEach((r) => { if (!s.has(r.sid) && !mine.has(r.sid)) I.fresh.add(r.sid); }); }
  function seeAll() { if (!I.rows) return; const m = mem(), s = new Set(m.seen); I.rows.forEach((r) => s.add(r.sid)); m.seen = [...s]; memSet(m); }
  /* แจ้งเตือนของเครื่อง (Notification) — เปิดเองที่ปุ่มกระดิ่งในทะเบียน ; ข้อความไม่มีชื่อผู้ส่ง (ขึ้นหน้าจอล็อกได้) */
  function push() {
    const m = mem(); if (!m.push || !I.rows || !("Notification" in window) || Notification.permission !== "granted") return;
    const seen = new Set(m.seen), mine = new Set(m.mine), done = new Set(m.ntf || []);
    const L = I.rows.filter((r) => NEW.has(r.st) && !seen.has(r.sid) && !mine.has(r.sid) && !done.has(r.sid));
    if (!L.length) return;
    try { const n = new Notification("ไฟล์ใหม่ส่งเข้าคดี", { body: `${L.length} รายการ · ${L.reduce((a, r) => a + (r.files || []).length, 0)} ไฟล์ — เปิดหน้า รับ-ส่งไฟล์ เพื่อดู`, tag: "cib-intake" }); n.onclick = () => { focus(); go("intk"); n.close(); }; } catch (e) { }
    m.ntf = [...done, ...L.map((r) => r.sid)]; memSet(m);
  }
  /* กระดิ่ง (notify.js) : รายการใหม่ที่เครื่องนี้ยังไม่เปิดดู ไม่นับที่ส่งจากเครื่องนี้ */
  window.intakeNote = () => {
    if (!I.rows) return [];
    const m = mem(), seen = new Set(m.seen), mine = new Set(m.mine);
    return I.rows.filter((r) => NEW.has(r.st) && !seen.has(r.sid) && !mine.has(r.sid)).map((r) => ({ id: r.sid, t: r.name + (r.acc ? " · " + r.acc : ""), s: `${(r.files || []).length ? (r.files || []).length + " ไฟล์ " + sz(tot(r)) : ""}${(r.links || []).length ? ((r.files || []).length ? " + " : "") + r.links.length + " ลิงก์" : ""} · ${tTh(r.t)}`, st: r.st }));
  };
  window.intakeOpen = (sid) => { go("intk"); setTimeout(() => { const r = (I.rows || []).find((x) => x.sid === sid); if (r) detail(r); }, 120); };
  window.intkStat = () => (!cfg() ? "" : I.rows ? `รอจัดเรียง ${I.rows.filter((r) => NEW.has(r.st)).length} · ทั้งหมด ${I.rows.length} ครั้ง` : "ส่งไฟล์ / ลิงก์เข้าคดี");
  window.intakeRows = () => I.rows;
  window.intakeAdd = (files, note) => { go("intk"); setTimeout(() => { add(files.map((f) => [f, f.name])); const n = $("#ikNote"); if (n && note && !n.value) n.value = note; window.scrollTo(0, 0); }, 150); };                                       // หน้า ฐานข้อมูล (sources.js) ใช้นับ/แสดงสถานะ

  /* ---------- ชื่อผู้ส่ง (จำไว้ในเครื่อง ; ตั้งต้นจากชื่อผู้จัดทำ/พนักงานสอบสวนในร่างคำให้การของเครื่องนี้) ---------- */
  function senders() {
    const L = [], me = mem().me || {}, add = (s) => { s = String(s || "").trim(); if (s && !L.includes(s)) L.push(s); };
    add(me.name);
    try { const M = (LS.get("cib_tdoc") || {}).meta || {}; add(M.maker && M.maker.name); (M.invs || []).forEach((x) => add(x && x.name)); add(M.recorder); } catch (e) { }
    return L;
  }
  const sender = () => (mem().me || {}).name || "";

  /* ---------- หน้า ---------- */
  window.pIntk = () => {
    const c = cfg(), H = helper(), me = mem().me || {};
    if (!me.name && senders()[0]) { const m = mem(); m.me = Object.assign({}, m.me, { name: senders()[0] }); memSet(m); }
    $("#main").innerHTML = `<div class="card ik-form">
      <h2 class="hasx">${IC("upload")} ส่งไฟล์เข้าคดี ${infoI("ส่ง statement ธนาคาร หรือเอกสารอื่น ให้ผู้วิเคราะห์ · เลือกได้ทั้งไฟล์และทั้งโฟลเดอร์ (ลากโฟลเดอร์มาวางก็ได้) — โครงโฟลเดอร์ย่อยคงไว้ตามเดิมในเครื่องวิเคราะห์ · เกิน 40 ไฟล์ระบบแบ่งส่งเป็นชุดให้เอง (ไม่เกิน 15 ชุดต่อชั่วโมง) แล้วรวมไว้โฟลเดอร์เดียว · ผู้ส่ง = ชื่อที่จำไว้ในเครื่องนี้ (แก้ได้) วันเวลาระบบบันทึกเองตอนกดส่ง · เลขบัญชี/ธนาคารระบบอ่านจากชื่อไฟล์และโฟลเดอร์ให้ · ไฟล์ชื่อซ้ำกับที่เคยส่ง/อยู่ในโฟลเดอร์ไฟล์ดิบของคดี ระบบถามก่อนว่าจะอัปโหลดเพิ่มเติมหรือไม่ · ไฟล์พักชั่วคราวในระบบรับไฟล์ของผู้ดูแล แล้วถูกดึงเข้าโฟลเดอร์รับไฟล์จากภายนอกของคดี ผู้วิเคราะห์จัดเรียงเอง (ไม่นำเข้าวิเคราะห์อัตโนมัติ) · รับ xlsx xls csv pdf txt docx doc zip 7z rar jpg png heic tif json xml ไฟล์ละไม่เกิน 300 MB · ไม่รับไฟล์มาโคร (xlsm docm) และโปรแกรม — ระบบข้ามไฟล์ระบบ/ชนิดที่ไม่รับให้เองแล้วแจ้งจำนวน · ห้ามใส่รหัสผ่านเปิดไฟล์ในหมายเหตุ — แจ้งผู้ดูแลทางช่องทางอื่น · ชื่อผู้ส่งยืนยันตัวตนไม่ได้")}</h2>
      ${c ? "" : `<p class="muted">${IC("warn", 14)} ยังไม่ได้ตั้งค่าระบบรับไฟล์ของเว็บนี้ — แจ้งผู้ดูแลระบบ</p>`}
      <div class="ik-drop" id="ikDrop">${IC("upload", 28)}<b>ลากไฟล์ หรือทั้งโฟลเดอร์ มาวางที่นี่</b>
        <div class="ik-pick"><button class="btn" data-ik="pf">${IC("file", 15)} เลือกไฟล์</button><button class="btn o" data-ik="pd">${IC("folder", 15)} เลือกทั้งโฟลเดอร์</button></div>
        <small>ไฟล์ละไม่เกิน 300 MB · เกิน 40 ไฟล์แบ่งส่งเป็นชุดอัตโนมัติ</small>
        <input type="file" id="ikFile" multiple hidden><input type="file" id="ikDir" webkitdirectory directory multiple hidden></div>
      <div id="ikList"></div>
      <div class="ik-who" id="ikWho"></div>
      <button type="button" class="ik-mlink" data-ik="more" aria-expanded="false">+ รายละเอียด <small class="muted">(ไม่บังคับ — ติดต่อกลับ / เลขบัญชี / ธนาคาร / หมายเหตุ / ลิงก์ถังข้อมูล)</small></button>
      <div class="ik-more" id="ikMore" hidden><div class="ik-grid">
        <label><span>ช่องทางติดต่อกลับ</span><input id="ikCon" maxlength="120" value="${esc(me.contact || "")}" placeholder="เบอร์โทร / LINE"></label>
        <label><span>เลขบัญชี <small class="muted">(อ่านจากชื่อไฟล์ให้)</small></span><input id="ikAcc" maxlength="60" inputmode="numeric"></label>
        <label><span>ธนาคาร <small class="muted">(อ่านจากชื่อไฟล์ให้)</small></span><input id="ikBank" maxlength="60" list="ikBanks"><datalist id="ikBanks">${["KBANK กสิกรไทย", "SCB ไทยพาณิชย์", "BBL กรุงเทพ", "KTB กรุงไทย", "BAY กรุงศรีอยุธยา", "TTB ทหารไทยธนชาต", "GSB ออมสิน", "BAAC ธ.ก.ส.", "GHB อาคารสงเคราะห์", "UOB ยูโอบี", "CIMB ซีไอเอ็มบี", "KKP เกียรตินาคินภัทร", "LHB แลนด์ แอนด์ เฮ้าส์", "TISCO ทิสโก้"].map((b) => `<option value="${b}">`).join("")}</datalist></label>
        <label class="ik-wide"><span>หมายเหตุ <small class="muted">(เว้นว่าง = ระบบเขียนให้จากรายการไฟล์)</small></span><textarea id="ikNote" rows="2" maxlength="900"></textarea></label>
        <label class="ik-wide"><span>${IC("link", 14)} ลิงก์ถังข้อมูลที่เปิดแชร์ (บรรทัดละ 1 ลิงก์)</span><textarea id="ikLinks" rows="2" maxlength="20000" placeholder="https://…"></textarea></label></div></div>
      <div class="ik-act"><button class="btn" id="ikSend" ${c ? "" : "disabled"}>${IC("upload", 16)} ส่ง</button><span id="ikMsg" class="ik-msg" role="status"></span></div>
    </div>
    ${H ? `<div class="card ik-h" id="ikH"></div>` : ""}
    <div id="ikX"></div>`;
    const dz = $("#ikDrop"), fi = $("#ikFile"), fd = $("#ikDir");
    fi.onchange = () => { add([...fi.files].map((f) => [f, f.name])); fi.value = ""; };
    fd.onchange = () => { add([...fd.files].map((f) => [f, f.webkitRelativePath || f.name])); fd.value = ""; };
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("on"); };
    dz.ondragleave = () => dz.classList.remove("on");
    dz.ondrop = (e) => {
      e.preventDefault(); dz.classList.remove("on");
      const dt = e.dataTransfer, ents = [...(dt.items || [])].filter((it) => it.kind === "file").map((it) => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null)), raw = [...(dt.files || [])];
      if (!ents.some(Boolean)) { add(raw.map((f) => [f, f.name])); return; }
      msg("", "กำลังอ่านรายการในโฟลเดอร์…");
      walkAll(ents).then(add);
    };
    ["#ikAcc", "#ikBank"].forEach((s) => { $(s).oninput = (e) => { e.target.dataset.man = e.target.value ? "1" : ""; }; });
    $("#ikSend").onclick = send;
    $("#main").onclick = (e) => {
      const b = e.target.closest("[data-ik]"); if (!b) return;
      const k = b.dataset.ik;
      if (k === "pf") { e.preventDefault(); fi.click(); }
      else if (k === "pd") { e.preventDefault(); fd.click(); }
      else if (k === "rm") { I.files.splice(+b.dataset.i, 1); autoFill(); paintList(); }
      else if (k === "clr") { I.files = []; I.gid = ""; I.part = 0; autoFill(); paintList(); msg("", ""); }
      else if (k === "all") { I.all = !I.all; paintList(); }
      else if (k === "view") { const x = I.files[+b.dataset.i]; if (x && x.doc && window.docOpen) { const kp = typeof perOn === "function" && perOn(), rb = kp ? x.doc.b : docRedB(x.doc.b); docOpen({ title: x.f.name, sub: esc(`ยังไม่ได้ส่ง — อ่านในเบราว์เซอร์เครื่องนี้${!kp && rb.n ? ` · ซ่อนข้อมูลส่วนบุคคล ${rb.n} จุด` : ""}`), b: rb, note: kp ? "อ่านไฟล์ในเบราว์เซอร์เครื่องนี้เท่านั้น (ยังไม่ส่งออก) ; แสดงข้อมูลครบถ้วนตามต้นฉบับ" : "อ่านไฟล์ในเบราว์เซอร์เครื่องนี้เท่านั้น (ยังไม่ส่งออก) ; เลขประจำตัวประชาชน / เบอร์โทร / ที่อยู่ ซ่อนในการแสดงผล แต่ไฟล์ที่ส่งเป็นต้นฉบับเดิม" }); } }
      else if (k === "more") { const p = $("#ikMore"), op = p.hidden; p.hidden = !op; b.setAttribute("aria-expanded", op); b.firstChild.textContent = op ? "− รายละเอียด " : "+ รายละเอียด "; }
      else if (k === "who") { I.edit = true; paintWho(); const el = $("#ikName"); if (el) { el.focus(); el.select(); } }
      else if (k === "ref") load(true);
      else if (k === "push") togglePush();
      else if (k === "hpull") hRun("pull");
      else if (k === "hdir") hOpen("");
    };
    paintList(); autoFill(); paintMsg(); paintReg(); if (H) hPaint();
    if (I.rows) { markFresh(); seeAll(); }
    load(!I.rows);
    clearInterval(I.clk); I.clk = setInterval(() => { const el = $("#ikNow"); if (el) el.textContent = nowTh(); else clearInterval(I.clk); }, 20000);
    if (!H && window.stmupApi && stmupApi.auto) stmupApi.auto().then((ok) => { if (ok && TAB === "intk") pIntk(); });
  };
  /* ลากโฟลเดอร์มาวาง : ไล่ทุกไฟล์ในโฟลเดอร์ย่อย (readEntries คืนทีละไม่เกิน 100 รายการ ต้องเรียกซ้ำจนว่าง) */
  async function walkAll(ents) {
    const out = [];
    const walk = async (e) => {
      if (!e) return;
      if (e.isFile) { const f = await new Promise((ok, no) => e.file(ok, no)).catch(() => null); if (f) out.push([f, (e.fullPath || f.name).replace(/^\/+/, "")]); return; }
      if (e.isDirectory) { const rd = e.createReader(); for (;;) { const L = await new Promise((ok, no) => rd.readEntries(ok, no)).catch(() => []); if (!L.length) break; for (const c of L) await walk(c); } }
    };
    for (const e of ents) await walk(e);
    return out;
  }
  const clipName = (n) => { if (n.length <= MAXP) return n; const m = n.match(/(\.[^.]{1,8})$/), ext = m ? m[1] : ""; return n.slice(0, MAXP - ext.length - 1) + "…" + ext; };
  function pathOf(rel) {                                                 // เส้นทางย่อย -> ชื่อที่ส่ง (ตัดโฟลเดอร์ชั้นนอกออกถ้ายาวเกิน 180 ตัวอักษร)
    const parts = String(rel || "").split(/[\\/]+/).filter((x) => x && x !== "." && x !== "..").map((x) => x.replace(/[:*?"<>|／]/g, "_"));
    const name = clipName(parts.pop() || "ไฟล์"); let dirs = parts;
    while (dirs.length && (dirs.join(SEP) + SEP + name).length > MAXP) dirs = dirs.slice(1);
    return dirs.length ? dirs.join(SEP) + SEP + name : name;
  }
  function add(L) {
    const skip = { type: [], big: [], sys: 0 }, added = [];
    for (const [f, rel] of L) {
      if (SYS.test(f.name)) { skip.sys++; continue; }
      if (!OK.test(f.name)) { skip.type.push(f.name); continue; }
      if (!f.size || f.size > MAXF) { skip.big.push(f.name + (f.size ? " (เกิน 300 MB)" : " (ไฟล์ว่าง)")); continue; }
      const p = pathOf(rel || f.name);
      if (I.files.some((x) => x.p === p && x.f.size === f.size)) continue;
      const x = { f, p, done: 0 }; I.files.push(x); added.push(x);
    }
    added.filter((x) => window.docRead && docCanRead(x.f.name) && x.f.size <= 30 * 1048576).forEach((x) => docRead(x.f).then((r) => { x.doc = r; if (I.files.includes(x)) { autoFill(); paintList(); } }, () => { }));
    const t = [];
    if (added.length) t.push(`เพิ่ม ${added.length} ไฟล์`);
    if (skip.type.length) t.push(`ข้ามชนิดที่ไม่รับ ${skip.type.length} ไฟล์ (${skip.type.slice(0, 3).join(", ")}${skip.type.length > 3 ? " …" : ""})`);
    if (skip.big.length) t.push(`ข้าม ${skip.big.length} ไฟล์: ${skip.big.slice(0, 2).join(", ")}${skip.big.length > 2 ? " …" : ""}`);
    if (skip.sys) t.push(`ข้ามไฟล์ระบบ ${skip.sys} ไฟล์`);
    const nb = Math.ceil(I.files.length / BATCH);
    if (nb > MAXB) t.push(`มี ${I.files.length} ไฟล์ = ${nb} ชุด เกิน ${MAXB} ชุดต่อชั่วโมง — ส่งได้ ${MAXB} ชุดแรก ที่เหลือค้างในรายการให้กดส่งอีกครั้งภายหลัง (หรือบีบอัดเป็น zip)`);
    msg(skip.type.length || skip.big.length || nb > MAXB ? "bad" : "", t.join(" · "));
    autoFill(); paintList();
    if (added.length) dupAsk(added, "add");
  }

  /* ---------- ตรวจไฟล์ซ้ำ : ทะเบียนรับไฟล์ (ชื่อ ± ขนาด) + โฟลเดอร์ไฟล์ดิบของคดี (DB.rawf) ---------- */
  function known() {
    const K = new Map(), put = (n, v) => { const k = String(n || "").toLowerCase(); if (!k) return; if (!K.has(k)) K.set(k, []); K.get(k).push(v); };
    (I.rows || []).forEach((r) => (r.files || []).forEach((f) => put(base(f.n), { s: f.s, t: r.t, who: r.name, sid: r.sid })));
    Object.values((typeof DB !== "undefined" && DB && DB.rawf) || {}).forEach((e) => (e.in || []).forEach((p) => put(String(p).split("/").pop(), { raw: p })));
    return K;
  }
  function dupMark(L) { const K = known(); L.forEach((x) => { const h = K.get(x.f.name.toLowerCase().replace(/[\\\/:*?"<>|]/g, "_")) || K.get(x.f.name.toLowerCase()) || []; x.dh = h; x.dup = h.length ? (h.some((v) => v.s === x.f.size) ? "same" : "name") : ""; x.dk = I.rows ? 1 : 0; }); }
  function dupAsk(L, mode, then) {
    dupMark(L); paintList();
    const D = L.filter((x) => x.dup && !x.ok);
    if (!D.length) { if (then) then(true); return; }
    const where = (x) => x.dh.slice(0, 3).map((v) => v.raw ? `อยู่ในโฟลเดอร์ไฟล์ดิบของคดี<br><small class="muted">${esc(v.raw)}</small>` : `ส่งแล้ว ${esc(tTh(v.t))} · ${esc(v.who)} · ${sz(v.s || 0)}${v.s === x.f.size ? " <b>(ขนาดเท่ากัน)</b>" : ""}`).join("<br>") + (x.dh.length > 3 ? `<br><small class="muted">+ อีก ${x.dh.length - 3} แห่ง</small>` : "");
    openModal(`<div class="ik-det"><h3>${IC("warn", 18)} ไฟล์ชื่อนี้มีอยู่ในระบบแล้ว ${D.length} ไฟล์</h3><p>ให้อัปโหลดเพิ่มเติมหรือไม่</p>
      <div class="tblwrap"><table class="tbl"><thead><tr><th>ไฟล์ที่เลือก</th><th>พบในระบบ</th></tr></thead><tbody>${D.map((x) => `<tr><td>${esc(pth(x.p))}<br><small class="muted">${sz(x.f.size)}</small></td><td>${where(x)}</td></tr>`).join("")}</tbody></table></div>
      <div class="modal-foot ik-act"><button class="btn" data-ikq="all">${IC("upload", 15)} อัปโหลดเพิ่มเติม</button><button class="btn o" data-ikq="skip">ไม่อัปโหลดไฟล์ที่ซ้ำ (${D.length})</button>${mode === "send" ? `<button class="btn o" data-ikq="no">ยกเลิกการส่ง</button>` : ""}</div></div>`, "wide");
    $("#modalBox").onclick = (e) => {
      const b = e.target.closest("[data-ikq]"); if (!b) return;
      const k = b.dataset.ikq; closeModal();
      if (k === "no") { if (then) then(false); return; }
      if (k === "skip") { I.files = I.files.filter((x) => !D.includes(x)); msg("", `ไม่อัปโหลดไฟล์ที่ซ้ำ ${D.length} ไฟล์`); }
      else D.forEach((x) => { x.ok = 1; });
      autoFill(); paintList();
      if (then) then(I.files.length > 0);
    };
  }

  /* ---------- กรอกอัตโนมัติ : ผู้ส่ง / วันเวลา / เลขบัญชี-ธนาคารจากชื่อไฟล์และโฟลเดอร์ / หมายเหตุ ---------- */
  let ACC = null;
  function accMap() {
    if (ACC) return ACC; ACC = new Map();
    try { (DB.accounts || []).forEach((x) => ACC.set(dg(x.acc), { n: x.name, b: x.bank })); (DB.cps || []).forEach((c) => { const k = dg(c[0]); if (k.length >= 9 && !ACC.has(k) && c[1]) ACC.set(k, { n: c[1], b: c[2] || "" }); }); } catch (e) { }
    return ACC;
  }
  function detect() {
    const accs = new Map(), banks = new Set(), dirs = new Set();
    I.files.forEach((x) => {
      const s = x.p.split(SEP).join(" "); const top = x.p.includes(SEP) ? x.p.split(SEP)[0] : ""; if (top) dirs.add(top);
      for (const m of s.matchAll(/(?<!\d)(\d{3}-\d-\d{5}-\d|\d{3}-\d{6}-\d|\d{10,15})(?!\d)/g)) { const k = dg(m[1]); if (k.length >= 9 && !accs.has(k)) accs.set(k, Object.assign({ a: m[1].replace(/-/g, "") }, accMap().get(k) || {})); }
      BKS.forEach(([k, re]) => { if (re.test(s)) banks.add(k); });
      if (x.doc && x.doc.text) {                                   // เนื้อหาเอกสาร: เฉพาะเลขบัญชีที่มีในระบบ หรือเขียนแบบ xxx-x-xxxxx-x (เลข 10 หลักลอย ๆ อาจเป็นเบอร์โทร / เลขบัตร)
        const t = x.doc.text.slice(0, 400000);
        for (const m of t.matchAll(/(?<![\d-])(\d{3}-\d-\d{5}-\d|\d{10,12})(?![\d-])/g)) { const k = dg(m[1]), hit = accMap().get(k); if ((hit || m[1].includes("-")) && k.length >= 9 && !accs.has(k)) accs.set(k, Object.assign({ a: m[1].replace(/-/g, ""), doc: 1 }, hit || {})); }
        BKS.forEach(([k, re]) => { if (re.test(t)) banks.add(k); });
      }
    });
    [...accs.values()].forEach((v) => { if (v.b) banks.add(String(v.b).split(/\s/)[0]); });
    return { accs: [...accs.values()], banks: [...banks], dirs: [...dirs] };
  }
  function autoNote(d) {
    if (!I.files.length) return "";
    const n = I.files.length, s = I.files.reduce((a, x) => a + x.f.size, 0);
    return [`${n} ไฟล์ ${sz(s)}`, d.dirs.length ? `โฟลเดอร์ ${d.dirs.slice(0, 4).join(", ")}${d.dirs.length > 4 ? " …" : ""}` : "", d.accs.length ? `บัญชี ${d.accs.slice(0, 6).map((v) => v.a).join(", ")}${d.accs.length > 6 ? " …" : ""}` : ""].filter(Boolean).join(" · ");
  }
  function autoFill() {
    const d = (I.det = detect());
    const a = $("#ikAcc"), b = $("#ikBank"), n = $("#ikNote");
    if (a && !a.dataset.man) a.value = d.accs.map((v) => v.a).join(", ").slice(0, 60);
    if (b && !b.dataset.man) b.value = d.banks.join(", ").slice(0, 60);
    if (n) n.placeholder = autoNote(d) || "เช่น ได้จากหนังสือเลขที่ / ช่วงวันที่ / เป็นไฟล์ของใคร";
    paintWho();
  }
  function paintWho() {
    const el = $("#ikWho"); if (!el) return;
    const nm = sender(), d = I.det || { accs: [], banks: [] }, ed = I.edit || !nm;
    el.innerHTML = `<div class="ik-wr"><span class="ik-k">${IC("user", 14)} ผู้ส่ง</span>${ed ? `<input id="ikName" maxlength="100" value="${esc(nm)}" placeholder="ยศ ชื่อ / หน่วย (จำไว้ในเครื่องนี้)" list="ikWhoL" autocomplete="name"><datalist id="ikWhoL">${senders().map((s) => `<option value="${esc(s)}">`).join("")}</datalist>` : `<b>${esc(nm)}</b>${ibx("edit", "เปลี่ยนชื่อผู้ส่ง", 'data-ik="who"')}`}</div>
      <div class="ik-wr"><span class="ik-k">${IC("clock", 14)} วันเวลาที่ส่ง</span><span id="ikNow">${nowTh()}</span><small class="muted">ระบบบันทึกให้เมื่อกดส่ง</small></div>
      ${d.accs.length || d.banks.length ? `<div class="ik-wr"><span class="ik-k">${IC("bank", 14)} พบใน${I.files.some((x) => x.doc) ? "ชื่อไฟล์ / เนื้อหา" : "ชื่อไฟล์"}</span>${d.banks.map((k) => `<span class="chip sm">${esc(k)}</span>`).join("")}${d.accs.slice(0, 12).map((v) => `<span class="chip sm" title="${esc(v.n || "ยังไม่มีบัญชีนี้ในระบบ")}">${esc(v.a)}${v.n ? ` · ${esc(v.n.length > 26 ? v.n.slice(0, 25) + "…" : v.n)}` : ` <small>(ใหม่)</small>`}</span>`).join("")}${d.accs.length > 12 ? `<small class="muted">+ อีก ${d.accs.length - 12} บัญชี</small>` : ""}</div>` : ""}`;
    const inp = $("#ikName");
    if (inp) inp.onchange = inp.onblur = () => { const v = inp.value.trim(); if (!v) return; const m = mem(); m.me = Object.assign({}, m.me, { name: v }); memSet(m); if (I.edit) { I.edit = false; paintWho(); } };
  }
  function paintList() {
    const el = $("#ikList"); if (!el) return;
    const busy = !!(I.up && I.up.run), N = I.files.length, LIM = 12, show = I.all ? I.files : I.files.slice(0, LIM);
    const nd = I.files.filter((x) => x.dup).length, nb = Math.ceil(N / BATCH);
    el.innerHTML = N ? `<div class="ik-files"><div class="ik-fh"><b>${N} ไฟล์ · ${sz(I.files.reduce((a, x) => a + x.f.size, 0))}</b>${nb > 1 ? `<span class="badge">${Math.min(nb, MAXB)} ชุด${nb > MAXB ? ` (ค้าง ${N - MAXB * BATCH} ไฟล์)` : ""}</span>` : ""}${nd ? `<span class="badge y">${IC("warn", 12)} ซ้ำ ${nd}</span>` : ""}<span class="ik-sp"></span>${busy ? "" : ibx("x", "ล้างรายการทั้งหมด", 'data-ik="clr"')}</div>
      ${show.map((x) => { const i = I.files.indexOf(x), p = x.f.size ? Math.min(100, Math.round((x.done / x.f.size) * 100)) : 0, dir = x.p.includes(SEP) ? x.p.slice(0, x.p.lastIndexOf(SEP)) : "";
        return `<div class="ik-f">${IC("file", 16)}<span class="ik-fn" title="${esc(pth(x.p))}">${dir ? `<small class="muted">${esc(pth(dir))} / </small>` : ""}${esc(x.f.name)}${x.dup ? ` <span class="badge y" title="${x.dup === "same" ? "ชื่อและขนาดเท่ากับไฟล์ที่มีในระบบ" : "ชื่อซ้ำกับไฟล์ที่มีในระบบ"}">${x.dup === "same" ? "ซ้ำ" : "ชื่อซ้ำ"}</span>` : ""}</span><small>${sz(x.f.size)}</small><span class="ik-bar"><i style="width:${p}%"></i></span>${x.doc ? ibx("eye", "ดูเนื้อหาเอกสาร (อ่านในเบราว์เซอร์เครื่องนี้)", `data-ik="view" data-i="${i}"`) : ""}${busy ? `<small>${p}%</small>` : ibx("x", "เอาไฟล์นี้ออก", `data-ik="rm" data-i="${i}"`)}</div>`; }).join("")}
      ${N > LIM ? `<button class="chip" data-ik="all">${I.all ? "ย่อรายการ" : `แสดงทั้งหมด (${N} ไฟล์)`}</button>` : ""}</div>` : "";
    const s = $("#ikSend"); if (s) { s.disabled = busy || !cfg(); s.innerHTML = `${IC("upload", 16)} ${N ? `ส่ง ${N} ไฟล์` : "ส่ง"}`; }
  }
  function msg(cls, t) { I.msg = [cls, t]; paintMsg(); }
  function paintMsg() { const el = $("#ikMsg"); if (!el) return; const [c, t] = I.msg || ["", ""]; el.className = "ik-msg " + (c || ""); el.textContent = t || ""; }
  const ERRS = { auth: "รหัสส่งไฟล์ไม่ถูกต้อง — ข้อมูลเว็บอาจเก่า ลองโหลดหน้าเว็บใหม่", rate: "ส่งบ่อยเกินไป (เกิน 15 ครั้งต่อชั่วโมง)", sid: "การส่งนี้หมดอายุ — กรุณาส่งใหม่", server: "ระบบรับไฟล์ขัดข้อง — ลองใหม่ภายหลัง" };
  const b64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  async function sha(f) { if (f.size > HASH_MAX || !crypto.subtle) return ""; const h = await crypto.subtle.digest("SHA-256", await f.arrayBuffer()); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join(""); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const newGid = () => { const d = new Date(); return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}-${Math.random().toString(36).slice(2, 6).padEnd(4, "0")}`; };
  function send() {
    if (I.up && I.up.run) return;
    const nm = ($("#ikName") && $("#ikName").value.trim()) || sender();
    if (!nm) { I.edit = true; paintWho(); msg("bad", "กรุณาระบุชื่อผู้ส่งครั้งแรก (ระบบจำไว้ในเครื่องนี้)"); const el = $("#ikName"); if (el) el.focus(); return; }
    if (nm !== sender()) { const m = mem(); m.me = Object.assign({}, m.me, { name: nm }); memSet(m); }
    const un = I.files.filter((x) => !x.ok && x.dk !== 1);
    if (un.length && I.rows) dupAsk(un, "send", (go) => { if (go) sendNow(); });
    else sendNow();
  }
  async function sendNow() {
    const name = sender(), contact = $("#ikCon").value.trim(), acc = $("#ikAcc").value.trim(), bank = $("#ikBank").value.trim();
    const links = $("#ikLinks").value.split(/\s+/).map((s) => s.trim()).filter(Boolean);
    let note = $("#ikNote").value.trim() || autoNote(I.det || detect());
    if (!I.files.length && !links.length) { msg("bad", "ยังไม่ได้เลือกไฟล์หรือวางลิงก์"); return; }
    const badL = links.filter((u) => !/^https:\/\/\S+$/i.test(u)); if (badL.length) { msg("bad", "ลิงก์ต้องขึ้นต้นด้วย https:// : " + badL[0].slice(0, 60)); return; }
    if (links.length > 30) { msg("bad", "ลิงก์ครั้งละไม่เกิน 30 ลิงก์"); return; }
    if (/รหัส|password|pass\s*[:=]/i.test(note)) { if (!confirm("หมายเหตุมีคำว่า รหัส / password — ห้ามส่งรหัสผ่านเปิดไฟล์ทางนี้ ต้องการส่งต่อหรือไม่?")) return; }
    const m0 = mem(); m0.me = Object.assign({}, m0.me, { name, contact }); memSet(m0);
    const groups = []; for (let i = 0; i < I.files.length; i += BATCH) groups.push(I.files.slice(i, i + BATCH));
    if (!groups.length) groups.push([]);
    const many = groups.length > 1 || I.gid;
    if (many && !I.gid) I.gid = newGid();
    const todo = groups.slice(0, MAXB), N = I.part + groups.length;
    const U = (I.up = { run: true }); paintList();
    const unload = (e) => { e.preventDefault(); e.returnValue = ""; };
    addEventListener("beforeunload", unload);
    let okN = 0, sid = "";
    try {
      for (let g = 0; g < todo.length; g++) {
        const G = todo[g], k = I.part + 1, tag = many ? ` · ชุดอัปโหลด ${I.gid} ส่วนที่ ${k}/${N}` : "";
        msg("", `${many ? `ชุดที่ ${k}/${N} : ` : ""}กำลังเตรียมไฟล์…`);
        const F = []; for (const x of G) { x.done = 0; F.push({ n: x.p, s: x.f.size, h: await sha(x.f) }); }
        const j = await api("init", { name, contact, acc, bank, note: (note.slice(0, 1000 - tag.length) + tag), files: F, links: g === 0 && !I.part ? links : [], d: typeof guardDev === "function" ? guardDev() : "", ua: navigator.userAgent.slice(0, 150) });
        if (!j.ok) throw Object.assign(new Error(j.msg || ERRS[j.error] || "ส่งไม่สำเร็จ (" + j.error + ")"), { code: j.error });
        sid = U.sid = j.sid; const ch = j.chunk || 4194304, m2 = mem(); m2.mine = [...(m2.mine || []), sid]; m2.seen = [...(m2.seen || []), sid]; memSet(m2);
        const tasks = []; G.forEach((x, fi) => { for (let ci = 0; ci * ch < x.f.size; ci++) tasks.push([fi, ci]); });
        const total = G.reduce((a, x) => a + x.f.size, 0); let sent = 0;
        const one = async ([fi, ci]) => {
          const x = G[fi], blob = x.f.slice(ci * ch, Math.min(x.f.size, (ci + 1) * ch)), data = await b64(blob);
          for (let n = 0; ; n++) {
            try { const r = await api("chunk", { sid, f: fi, c: ci, b64: data }); if (r.ok) break; if (r.error === "auth" || r.error === "sid" || r.error === "range") throw Object.assign(new Error(ERRS[r.error] || r.error), { fatal: 1 }); throw new Error(r.error); }
            catch (e) { if (e.fatal || n >= 4) throw e; await wait(2000 * 2 ** n); }
          }
          x.done += blob.size; sent += blob.size; msg("", `${many ? `ชุดที่ ${k}/${N} : ` : ""}กำลังส่ง ${Math.round((sent / total) * 100)}% (${sz(sent)} / ${sz(total)})`); paintList();
        };
        const q = tasks.slice(); await Promise.all(Array.from({ length: Math.min(PAR, q.length) }, async () => { while (q.length) await one(q.shift()); }));
        let d = tasks.length ? await api("done", { sid }) : { ok: true };
        if (!d.ok && d.error === "missing") { for (const t of d.miss || []) await one(t); d = await api("done", { sid }); }
        if (!d.ok) throw new Error(ERRS[d.error] || "ส่งไม่ครบ (" + d.error + ") — กรุณาส่งใหม่");
        I.files = I.files.filter((x) => !G.includes(x)); I.part++; okN++;
        if (g === 0) { const el = $("#ikLinks"); if (el) el.value = ""; }
        paintList();
      }
      const left = I.files.length;
      if (!left) { I.gid = ""; I.part = 0; ["#ikAcc", "#ikBank", "#ikNote", "#ikLinks"].forEach((s) => { const el = $(s); if (el) { el.value = ""; el.dataset.man = ""; } }); }
      autoFill();
      msg(left ? "bad" : "ok", left ? `ส่งแล้ว ${okN} ชุด · ค้าง ${left} ไฟล์ (เกิน ${MAXB} ชุดต่อชั่วโมง) — กดส่งอีกครั้งภายหลัง ระบบรวมไว้โฟลเดอร์เดียวกัน` : `ส่งเรียบร้อย${many ? ` ${okN} ชุด` : ""} · รหัสการส่ง ${sid} — ผู้ดูแลได้รับแจ้งแล้ว`);
      load(true);
    } catch (e) {
      autoFill();
      msg("bad", ((e && e.message) || "ส่งไม่สำเร็จ") + (okN ? ` — ส่งสำเร็จแล้ว ${okN} ชุด ไฟล์ที่เหลือยังอยู่ในรายการ กดส่งอีกครั้งได้` : "") + (e && e.code === "rate" ? " — รอประมาณ 1 ชั่วโมงแล้วกดส่งอีกครั้ง" : ""));
      if (okN) load(true);
    }
    finally { U.run = false; removeEventListener("beforeunload", unload); paintList(); }
  }
  async function togglePush() {
    const m = mem();
    if (!("Notification" in window)) { alert("เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือนของเครื่อง"); return; }
    if (!m.push) { const p = await Notification.requestPermission(); if (p !== "granted") { alert("เบราว์เซอร์ไม่อนุญาตการแจ้งเตือน — เปิดได้ที่การตั้งค่าเว็บไซต์ของเบราว์เซอร์"); return; } m.push = true; m.ntf = [...new Set([...(m.ntf || []), ...(I.rows || []).map((r) => r.sid)])]; }
    else m.push = false;
    memSet(m); paintReg();
  }

  /* ---------- ทะเบียนรับไฟล์ ---------- */
  function paintReg() {
    const host = $("#ikX"); if (!host) return;
    if (!cfg()) { host.innerHTML = ""; return; }
    if (!I.rows) { host.innerHTML = `<div class="card"><p class="muted">${I.err ? IC("warn", 14) + " " + esc(I.err) : "กำลังดึงทะเบียนรับไฟล์…"}</p></div>`; return; }
    const fr = (r) => I.fresh.has(r.sid) && NEW.has(r.st);
    const cols = [
      ["เวลาที่ส่ง", (r) => r.t, "t", (r) => `<span class="nw">${esc(tTh(r.t))}</span>${fr(r) ? ` <span class="badge r">ใหม่</span>` : ""}`],
      ["ผู้ส่ง", (r) => r.name + " " + (r.contact || ""), "t", (r) => `<b>${esc(r.name)}</b>${r.contact ? `<br><small class="muted">${esc(r.contact)}</small>` : ""}`],
      ["ไฟล์ / ลิงก์", (r) => (r.files || []).map((f) => f.n).join(" ") + " " + (r.links || []).map((l) => l.u).join(" "), "t",
        (r) => (r.files || []).slice(0, 4).map((f) => `<div class="ik-cf" title="${esc(pth(f.n))}">${IC("file", 13)} ${esc(base(f.n))}</div>`).join("") + ((r.files || []).length > 4 ? `<small class="muted">+ อีก ${(r.files || []).length - 4} ไฟล์</small>` : "") + ((r.links || []).length ? `<div class="ik-cf">${IC("link", 13)} ${(r.links || []).length} ลิงก์</div>` : "")],
      ["ขนาด", (r) => tot(r), "a", (r) => (tot(r) ? sz(tot(r)) : "–")],
      ["บัญชี", (r) => [r.bank, r.acc].filter(Boolean).join(" "), "t"],
      ["หมายเหตุ", (r) => r.note || "", "t", (r) => `<small>${esc((r.note || "").length > 120 ? r.note.slice(0, 119) + "…" : r.note || "")}</small>`],
      ["สถานะ", (r) => r.st, "t", (r) => `<span class="badge ${ST[r.st] || ""}">${esc(r.st)}</span>`],
    ];
    const n = I.rows.filter((r) => NEW.has(r.st)).length, nf = I.rows.filter(fr).length, pu = !!mem().push;
    xtMount(host, { id: "intk", title: "ทะเบียนรับไฟล์จากภายนอก", ph: "ค้นหาผู้ส่ง / ชื่อไฟล์ / เลขบัญชี / หมายเหตุ", rows: I.rows, cols, sort0: [[0, -1]],
      facets: [["st", "ทุกสถานะ", (r) => r.st], ["name", "ผู้ส่งทุกคน", (r) => r.name]],
      note: `รอจัดเรียง ${n} ครั้ง · ดึงล่าสุด ${I.t ? new Date(I.t).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) : "-"} น. · ป้าย "ใหม่" = ส่งเข้ามาหลังเครื่องนี้เปิดดูครั้งก่อน · ปุ่มกระดิ่ง = แจ้งเตือนของเครื่องเมื่อมีไฟล์ใหม่ขณะเปิดเว็บไว้ (${pu ? "เปิดอยู่" : "ปิดอยู่"}) · สถานะ: กำลังส่ง → รอดึงเข้า OneDrive → อยู่ใน OneDrive แล้ว (รอจัดเรียง) → จัดเรียงแล้ว · ลิงก์ = รอผู้ดูแลดาวน์โหลด${I.err ? " · " + I.err : ""}`,
      post: (nf ? `<span class="nb" title="ส่งเข้ามาหลังเครื่องนี้เปิดดูครั้งก่อน">${nf} ใหม่</span>` : "") + ibx("bell", pu ? "ปิดการแจ้งเตือนของเครื่อง" : "เปิดการแจ้งเตือนของเครื่องเมื่อมีไฟล์ใหม่", `data-ik="push"${pu ? ' data-on="1"' : ""}`) + ibx("sync", "ดึงทะเบียนล่าสุด", 'data-ik="ref"'), onRow: (r) => detail(r), xl: "ทะเบียนรับไฟล์จากภายนอก (ตามตัวกรอง)" });
  }
  function detail(r) {
    const H = helper(), dest = (r.dest || "").startsWith(INBOX) ? r.dest.slice(INBOX.length) : "";
    openModal(`<div class="ik-det"><h3>${IC("upload", 18)} การส่งไฟล์ <small class="muted">${esc(r.sid)}</small></h3>
      <table class="ik-kv"><tbody>
        <tr><th>เวลาที่ส่ง</th><td>${esc(tTh(r.t))}</td></tr><tr><th>ผู้ส่ง</th><td>${esc(r.name)} <small class="muted">(ชื่อที่ผู้ส่งตั้งไว้ในเครื่อง)</small></td></tr>
        ${r.contact ? `<tr><th>ช่องทางติดต่อ</th><td>${esc(r.contact)}</td></tr>` : ""}${r.acc || r.bank ? `<tr><th>บัญชี</th><td>${esc([r.bank, r.acc].filter(Boolean).join(" "))}</td></tr>` : ""}
        ${r.note ? `<tr><th>หมายเหตุ</th><td>${esc(r.note)}</td></tr>` : ""}<tr><th>สถานะ</th><td><span class="badge ${ST[r.st] || ""}">${esc(r.st)}</span></td></tr>
        ${r.dest ? `<tr><th>โฟลเดอร์ในเครื่องวิเคราะห์</th><td><small>${esc(r.dest)}</small></td></tr>` : ""}
      </tbody></table>
      ${(r.files || []).length ? `<h3>${IC("file", 16)} ไฟล์ ${(r.files || []).length} ไฟล์ · ${sz(tot(r))}</h3><ul class="ik-ul">${r.files.map((f) => `<li>${esc(pth(f.n))} <small class="muted">${sz(f.s)}</small></li>`).join("")}</ul>` : ""}
      ${(r.links || []).length ? `<h3>${IC("link", 16)} ลิงก์ ${(r.links || []).length} ลิงก์</h3><ul class="ik-ul">${r.links.map((l) => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener noreferrer">${esc(l.u.length > 90 ? l.u.slice(0, 89) + "…" : l.u)}</a></li>`).join("")}</ul>` : ""}
      <div class="modal-foot ik-act"><span class="ik-msg" id="ikDm"></span>${H && dest ? `<button class="chip" data-ikd="dir">${IC("folder", 14)} เปิดโฟลเดอร์ของการส่ง</button>` : ""}${H && /^ลิงก์/.test(r.st) ? `<button class="chip" data-ikd="links">${IC("dl", 14)} ดาวน์โหลดลิงก์เข้าโฟลเดอร์</button>` : ""}<button class="btn o" data-close="1">ปิด</button></div></div>`, "wide");
    $("#modalBox").onclick = async (e) => {
      if (e.target.closest("[data-close]")) return closeModal();
      const b = e.target.closest("[data-ikd]"); if (!b) return;
      const dm = $("#ikDm");
      try {
        if (b.dataset.ikd === "dir") { await hOpen(dest); dm.textContent = "เปิดโฟลเดอร์ในเครื่องแล้ว"; }
        if (b.dataset.ikd === "links") { await hRun("links", [r.sid]); dm.textContent = "เริ่มดาวน์โหลดลิงก์แล้ว — ดูผลที่การ์ดตัวช่วยบนหน้ารับ-ส่งไฟล์"; }
      } catch (x) { dm.textContent = x.message || String(x); }
    };
  }

  /* ---------- ตัวช่วยบนเครื่องวิเคราะห์ (แสดงเฉพาะเครื่องที่เปิดตัวช่วยไว้) ---------- */
  async function hOpen(p) { const H = helper(); if (!H) throw new Error("ยังไม่ได้เชื่อมตัวช่วยบนเครื่อง"); await H.post("/api/open", { k: "inbox", p }); }
  async function hRun(op, sids) {
    const H = helper(); if (!H) return;
    try { await H.post("/api/intake", { op, sids: sids || [] }, 15000); } catch (e) { I.hs = { err: e.message }; hPaint(); return; }
    hPoll();
  }
  async function hPoll() {
    clearTimeout(I.tm); const H = helper(); if (!H) return;
    try { I.hs = await H.get("/api/intake"); } catch (e) { I.hs = { err: e.message }; }
    hPaint();
    if (I.hs && I.hs.run) I.tm = setTimeout(hPoll, 2500);
    else if (I.hs && I.hs.res && I.hs.t !== I.hsT) { I.hsT = I.hs.t; load(true); }
  }
  function hPaint() {
    const el = $("#ikH"); if (!el) return; const s = I.hs;
    if (!s) { el.innerHTML = `<h2 class="hasx">${IC("folder")} ตัวช่วยบนเครื่องนี้ <small>กำลังตรวจ…</small></h2>`; hPoll(); return; }
    const r = s.res || {}, err = s.err || (r.err && r.err.length ? r.err.join(" · ") : "");
    el.innerHTML = `<h2 class="hasx">${IC("folder")} ดึงไฟล์เข้า OneDrive (เครื่องนี้) ${infoI("แสดงเฉพาะเครื่องวิเคราะห์ที่เปิดตัวช่วยนำเข้า STM ไว้ · ตัวช่วยดึงไฟล์ที่ส่งครบแล้วเข้าโฟลเดอร์ " + INBOX.slice(0, -1) + " ของคดีอัตโนมัติทุก 10 นาที (และงานตั้งเวลา Windows ทุก 30 นาที) แล้วย้ายไฟล์ที่พักไว้ในระบบรับไฟล์ลงถังขยะ · ส่งทั้งโฟลเดอร์ = แตกเป็นโฟลเดอร์ย่อยตามเดิม · ส่งหลายชุดในครั้งเดียว = รวมไว้โฟลเดอร์เดียว · ย้ายไฟล์ออกจากโฟลเดอร์ของการส่งแล้ว รอบถัดไปสถานะเป็น จัดเรียงแล้ว · ลิงก์ดาวน์โหลดเมื่อกดสั่งในรายละเอียดการส่งเท่านั้น")}
      <span class="ibxs hx">${ibx("dl", "ดึงไฟล์เข้า OneDrive ตอนนี้", 'data-ik="hpull"' + (s.run || !s.cfg || s.dry ? " disabled" : ""))}${ibx("folder", "เปิดโฟลเดอร์รับไฟล์จากภายนอก", 'data-ik="hdir"')}</span></h2>
      <p class="muted">${s.run ? `${IC("sync", 14)} กำลัง${s.op === "links" ? "ดาวน์โหลดลิงก์" : "ดึงไฟล์"}…` : !s.cfg ? `${IC("warn", 14)} ตัวช่วยยังไม่ได้ตั้งค่าระบบรับไฟล์` : s.dry ? "ตัวช่วยเปิดในโหมดทดสอบ — ไม่ดึงไฟล์จริง" : s.t ? `ดึงล่าสุด ${esc(s.t.slice(11, 16))} น. · ดึงแล้ว ${r.pulled || 0} · ลิงก์ใหม่ ${r.links || 0} · จัดเรียงแล้ว ${r.sorted || 0}${s.next != null ? ` · รอบถัดไปอีก ${Math.ceil(s.next / 60)} นาที` : ""}` : "ยังไม่ได้ดึงในรอบนี้"}${err ? ` · ${IC("warn", 14)} ${esc(err)}` : ""}</p>
      ${s.log && s.log.length && (s.run || err) ? `<pre class="ik-log">${esc(s.log.slice(-8).join("\n"))}</pre>` : ""}`;
  }

  /* ดึงทะเบียนเป็นระยะ (เพื่อกระดิ่ง / แจ้งเตือนของเครื่อง) — เริ่มหลังเข้าระบบ */
  function tick() { if (document.visibilityState === "visible" && typeof DB !== "undefined" && DB && cfg()) load(false); }
  setInterval(tick, 300000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Date.now() - I.t > 240000) tick(); });
  const boot = setInterval(() => { if (typeof DB !== "undefined" && DB && document.getElementById("ntfBtn")) { clearInterval(boot); if (cfg()) load(true); } }, 1500);
})();
