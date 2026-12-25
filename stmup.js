/* ---------- อัปโหลด statement + ดูไฟล์ดิบ (ผู้ใช้สั่ง 3 ธ.ค. 69) ----------
   ไฟล์ถูกส่งให้ "ตัวช่วยนำเข้า" (webapp/stm_helper.py) ที่รันบนเครื่องวิเคราะห์ ผ่าน http://127.0.0.1:8770 เท่านั้น — ไม่ผ่านเซิร์ฟเวอร์ภายนอก
   ตัวช่วยทำต่อเอง: cleanse -> เก็บไฟล์ดิบ / ไฟล์ EDIT เข้าโฟลเดอร์คดี -> สรุปบัญชี -> วิเคราะห์เส้นเงิน -> สร้างข้อมูลเว็บ -> เผยแพร่
   ไม่ติดต่อตัวช่วยเองจนกว่าผู้ใช้กดปุ่ม หรือเครื่องนี้เคยเชื่อมต่อสำเร็จแล้ว (LS cib_stmhelper) เพราะเบราว์เซอร์อาจถามสิทธิ์เครือข่ายภายใน
   รหัสเปิดไฟล์ที่ผู้ใช้พิมพ์ ส่งให้ตัวช่วยอย่างเดียว ไม่เก็บใน localStorage ; ห้ามใส่ชื่อบุคคล / ชื่อโฟลเดอร์คดีในไฟล์นี้ (ชื่อโฟลเดอร์มาจากตัวช่วยตอนใช้งาน)
   ดาวน์โหลดไฟล์ดิบ / ไฟล์ EDIT (ผู้ใช้สั่ง 4 ธ.ค. 69): ตัวช่วยส่งไฟล์ให้เบราว์เซอร์บนเครื่องเดียวกันผ่านลิงก์ใช้ครั้งเดียว (/api/dl -> /api/get/<ตั๋ว>) หลายไฟล์รวมเป็น zip
   ส่งออก: stmupOpen(row) / stmupFiles(row) / stmupDl(row, kind) / stmupLive() / stmupChip() / stmupNote() */
(() => {
  const LSK = "cib_stmhelper", LSS = "cib_stmjobs";
  /* เว็บคดีอื่น (window.SITE_KEY จาก site_sync.py ; ผู้ใช้สั่ง 7 ธ.ค. 69 "อะไรที่ไม่เหมือนในคดี … ให้เป็นสีเทา กดไม่ได้ไปก่อน"):
     ตัวช่วยบนเครื่องวิเคราะห์ (stm_helper.py) ผูกกับโฟลเดอร์คดีต้นแบบ — เว็บคดีอื่นห้ามเชื่อม (อัปโหลด/ดาวน์โหลดจะไปผิดคดี) จนกว่าตัวช่วยรองรับหลายคดี */
  const OFF = !!window.SITE_KEY, OFF_T = "ยังไม่รองรับในเว็บคดีนี้ — ตัวช่วยนำเข้าบนเครื่องวิเคราะห์ใช้กับคดีต้นแบบเท่านั้น (statement ของคดีนี้ผู้วิเคราะห์นำเข้าบนเครื่องวิเคราะห์)";
  window.stmupOff = OFF ? OFF_T : "";
  const ov = (() => { try { return localStorage.getItem("cib_stmhelper_url") || ""; } catch (e) { return ""; } })();
  const BASE = /^http:\/\/127\.0\.0\.1:\d{2,5}$/.test(ov) ? ov : "http://127.0.0.1:8770";      // รับเฉพาะเครื่องตัวเอง (loopback)
  const H = { tok: "", ok: false, pw: false, dry: false, folders: [], jobs: [], sig: {}, tm: 0, tried: 0, row: null, items: null, batch: "", fpw: "" };
  const ACT = ["run", "queued", "merge", "need", "err", "stop", "nopw"], BUSY = ["run", "queued", "merge"];
  const STEPS = [["clean", "Cleanse ไฟล์ + เก็บเข้าโฟลเดอร์คดี"], ["scb", "เดาเลขบัญชีคู่โอน"], ["sum", "สรุปรวมบัญชี"], ["type", "จัดประเภทการใช้เงิน"], ["flow", "ตรวจเส้นเงิน 2 ฝั่ง"], ["cash", "จับคู่ถอน-ฝากเงินสด"],
    ["tier", "คำนวณเส้นเงินตามกลุ่ม 3 ช่วงเวลา"], ["back", "เงินโอนกลับ / ผู้รับรายใหญ่"], ["formal", "ข้อมูลสรุปทางการ"], ["build", "สร้างข้อมูลเว็บ (เข้ารหัส)"], ["deploy", "เผยแพร่ขึ้นเว็บ"]];
  const JST = { queued: ["รอคิว", "y"], run: ["กำลังทำ", "y"], merge: ["รอรวมกับงานถัดไป", "y"], need: ["รอเลือก", "r"], err: ["หยุด — มีข้อผิดพลาด", "r"], stop: ["หยุดไว้", "r"], nopw: ["รอรหัสเข้าเว็บ", "r"], done: ["เสร็จ", "g"] };
  const FST = { wait: "รอ cleanse", clean: "กำลัง cleanse", hold: "รอเลือก", ready: "cleanse แล้ว", final: "นำเข้าแล้ว", err: "ไม่สำเร็จ", skip: "ไม่นำเข้า" };
  if (typeof ICP !== "undefined") {
    if (!ICP.upload) ICP.upload = '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>';
    if (!ICP.folder) ICP.folder = '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
    if (!ICP.dl) ICP.dl = '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>';
    if (!ICP.file) ICP.file = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>';
  }
  const seen = () => LS.get(LSS) || {}, kb = (n) => (n >= 1024 ? (n / 1024).toFixed(1) + " MB" : fmt0(n) + " KB");
  const lab = (o) => `${esc(o.bank || "")} ${esc(fa(o.acc || ""))} ${esc(o.name || o.owner || "")}`.trim();

  async function call(path, opt, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 20000); opt = opt || {};
    try {
      const r = await fetch(BASE + path, Object.assign({ signal: c.signal, cache: "no-store" }, opt, { headers: Object.assign({ "X-Helper-Token": H.tok }, opt.headers || {}) }));
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "ตัวช่วยตอบ " + r.status); return j;
    } finally { clearTimeout(t); }
  }
  const post = (path, body, ms) => call(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, ms);
  async function connect() {
    if (OFF) { H.ok = false; H.tok = ""; return false; }
    try { const j = await call("/api/ping", {}, 2500); if (!j.token) throw new Error("no token");
      H.tok = j.token; H.ok = true; H.pw = !!j.pw; H.dry = !!j.dry; H.folders = j.folders || []; LS.set(LSK, 1); await poll(); return true;
    } catch (e) { H.ok = false; H.tok = ""; return false; }
  }
  const auto = () => { if (H.tried || H.ok || !LS.get(LSK)) return; H.tried = 1; connect().then((ok) => { if (ok) paint(true); }); };
  async function poll() {
    clearTimeout(H.tm); if (!H.ok) return;
    try { const j = await call("/api/status", {}, 8000); H.pw = !!j.pw; onJobs(j.jobs || []); }
    catch (e) { H.ok = false; H.tok = ""; H.tried = 1; paint(true); return; }
    H.tm = setTimeout(poll, H.jobs.some((x) => BUSY.includes(x.st)) ? 2000 : document.hidden ? 120000 : 30000);
  }
  function onJobs(jobs) {
    const now = {}; let ch = false, big = false;
    jobs.forEach((j) => { const s = j.st + "|" + j.files.map((f) => f.st).join(",") + "|" + j.steps.map((x) => x.st).join(","); now[j.id] = s;
      const p = H.sig[j.id]; if (p !== s) ch = true;
      if (p && p.split("|")[0] !== j.st) { big = true; const m = j.st === "done" ? (j.cancelled ? "" : "นำเข้า statement เสร็จ" + (H.dry ? " (โหมดทดสอบ)" : " — ข้อมูลเว็บอัปเดตแล้ว")) : j.st === "need" ? "นำเข้า statement: มีไฟล์ที่ต้องเลือก" : j.st === "err" ? "นำเข้า statement หยุด: " + (j.msg || "") : j.st === "nopw" ? "นำเข้าแล้ว รอรหัสเข้าเว็บที่ตัวช่วย" : ""; if (m) toast(m); } });
    H.jobs = jobs; H.sig = now; if (ch) paint(big);
  }
  /* อัปเดตสิ่งที่แสดงอยู่: หน้าต่างงาน / ชิปบนหัวตาราง / กระดิ่ง ; big = สถานะงานเปลี่ยน -> วาดตารางใหม่ (เมื่อไม่มีหน้าต่างเปิดอยู่) */
  function paint(big) {
    const root = document.getElementById("upRoot"), open = root && !$("#modal").hidden;
    if (open && root.dataset.v === "job") vJob(root.dataset.job);
    const c = document.getElementById("stmupChip"); if (c) c.outerHTML = chip();
    try { if (window.ntfBadge) ntfBadge(); } catch (e) { }
    if (big && !open && typeof TAB !== "undefined" && TAB === "acct" && typeof ACS !== "undefined" && ACS === "tbl" && $("#modal").hidden && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) render();
  }
  const cur = () => H.jobs.filter((j) => ACT.includes(j.st) || (j.st === "done" && !j.cancelled && !seen()[j.id]));
  const stepOf = (j) => { const s = j.steps.find((x) => x.st === "run"); return s ? s.lab : ""; };
  function chip() {
    auto(); const J = cur(), j = J.find((x) => x.st !== "done") || J[0];
    if (!j) return '<span id="stmupChip"></span>';
    const n = j.steps.filter((x) => x.st === "ok" || x.st === "warn").length, t = j.st === "run" ? `กำลังนำเข้า · ${esc(stepOf(j) || "เริ่มงาน")}` : j.st === "done" ? "นำเข้าเสร็จ — ดูผล" : `นำเข้า: ${JST[j.st][0]}`;
    return `<button class="chip achip ${j.st === "run" || j.st === "queued" ? "run" : j.st === "done" ? "ok" : "bad"}" id="stmupChip" type="button" data-up="" title="งานนำเข้า statement (ขั้นที่เสร็จ ${n})">${IC(j.st === "done" ? "check" : j.st === "run" ? "sync" : "warn", 14)} ${t}</button>`;
  }
  /* สถานะสดรายบัญชี สำหรับตารางบัญชี: เลขบัญชี (ตัด 0) -> { t ป้าย, isNew บัญชีที่ยังไม่มีแถว } */
  function live() {
    auto(); const m = new Map(), have = new Set(DB.accounts.map((a) => dg(a.acc)));
    cur().forEach((j) => j.files.forEach((f) => { const k = dg(f.acc || ""); if (!k || f.st === "skip") return; if (j.st === "done" && have.has(k)) return;
      const t = f.st === "err" ? "นำเข้าไม่สำเร็จ: " + (f.err || "") : f.st === "hold" ? "รอเลือก: ช่วงวันที่ซ้อนกับข้อมูลเดิม" : f.st === "final" ? (j.st === "done" ? "นำเข้าแล้ว · โหลดข้อมูลใหม่เพื่อดูผล" : "นำเข้าไฟล์แล้ว · " + (stepOf(j) || JST[j.st][0])) : FST[f.st] || "";
      m.set(k, { k, bank: f.bank || "", acc: f.acc, name: f.owner || "", t, isNew: f.st === "final" && !have.has(k) }); }));
    return m;
  }
  /* รายการสำหรับกระดิ่งแจ้งเตือน */
  function note() {
    auto(); return cur().map((j) => ({ id: j.id, st: j.st, cls: JST[j.st][1], t: j.st === "done" ? "นำเข้า statement เสร็จ" : j.st === "run" ? "กำลังนำเข้า statement" : "นำเข้า statement: " + JST[j.st][0],
      s: `${j.files.length} ไฟล์ · ${j.files.filter((f) => f.acc).map((f) => `${f.bank} ${fa(f.acc)}`).slice(0, 3).join(" , ")}${j.st === "run" ? " · " + stepOf(j) : j.msg ? " · " + j.msg : ""}` }));
  }

  /* ---------- หน้าต่าง ---------- */
  const hd = (t, sub) => `<h3>${IC("upload", 18)} ${t}${sub ? ` <small class="muted">${sub}</small>` : ""}</h3>`;
  function show(v, html, job) {
    openModal(`<div id="upRoot" data-v="${v}" data-job="${esc(job || "")}">${html}</div>`, "wide");
    const box = $("#modalBox"); box.onclick = click; box.onchange = change; box.oninput = change;
  }
  const foot = (h) => `<div class="modal-foot">${h}<button class="btn o" type="button" data-u="close">ปิด</button></div>`;
  function vOff() {
    show("off", hd("อัปโหลด statement") + `<div class="upoff">${IC("warn", 22)}<div><b>ยังไม่พบตัวช่วยนำเข้าบนเครื่องนี้</b>
      <p class="muted">การอัปโหลดทำได้เฉพาะเครื่องวิเคราะห์ (เครื่องที่เก็บโฟลเดอร์คดี) ไฟล์ถูกส่งให้โปรแกรมตัวช่วยในเครื่องเดียวกันเท่านั้น ไม่ผ่านเซิร์ฟเวอร์ภายนอก เครื่องอื่นจะเห็นผลหลังเว็บอัปเดต</p>
      <ol><li>เปิดไฟล์ <b>เปิดตัวช่วยนำเข้า STM.bat</b> ในโฟลเดอร์โปรแกรมบนเครื่องวิเคราะห์</li><li>ใส่รหัสเข้าเว็บในหน้าต่างที่เปิดขึ้น (ใช้สร้างข้อมูลเว็บหลังนำเข้า — โปรแกรมไม่บันทึกลงไฟล์)</li><li>กลับมากด เชื่อมต่อใหม่ — ถ้าเบราว์เซอร์ถามสิทธิ์เข้าถึงอุปกรณ์ในเครือข่ายภายใน ให้กดอนุญาต</li></ol></div></div>` +
      foot('<button class="btn" type="button" data-u="retry">เชื่อมต่อใหม่</button>'));
  }
  const jrow = (j) => `<button class="upj" type="button" data-u="job" data-id="${esc(j.id)}"><span class="badge ${JST[j.st][1]}">${JST[j.st][0]}</span><span class="n">${esc(j.t)} · ${j.files.length} ไฟล์${j.files[0] && j.files[0].acc ? " · " + lab({ bank: j.files[0].bank, acc: j.files[0].acc, name: j.files[0].owner }) : ""}${j.files.length > 1 ? " …" : ""}</span>${IC("next", 15)}</button>`;
  function vPick() {
    const r = H.row; H.items = null;
    show("pick", hd("อัปโหลด statement", r ? lab(r) : "") + `<div class="upz" id="upZ" role="button" tabindex="0">${IC("upload", 34)}<b>ลากไฟล์มาวาง หรือกดเพื่อเลือกไฟล์</b>
        <small>ไฟล์ Excel จากธนาคาร (.xlsx / .xls) เลือกได้หลายไฟล์ · ${r ? "ระบบตรวจว่าเลขบัญชีในไฟล์ตรงกับบัญชีนี้" : "ระบบอ่านธนาคาร / เลขบัญชี / ชื่อบัญชี แล้วจับคู่กับตารางบัญชีให้เอง บัญชีที่ยังไม่มีในตารางจะถูกเพิ่มอัตโนมัติ"}</small></div>
      <input type="file" id="upI" multiple accept=".xlsx,.xls" hidden>
      <label>รหัสเปิดไฟล์ (เฉพาะไฟล์ที่ธนาคารตั้งรหัส)<input type="password" id="upP" autocomplete="new-password" value="${esc(H.fpw)}" placeholder="เว้นว่างได้ — ใช้เปิดไฟล์รอบนี้เท่านั้น ไม่ถูกบันทึก"></label>
      ${H.pw || H.dry ? "" : `<p class="upw">${IC("warn", 15)} ตัวช่วยยังไม่มีรหัสเข้าเว็บ — นำเข้าและวิเคราะห์ได้ แต่จะหยุดก่อนขั้นสร้างข้อมูลเว็บ (ปิดแล้วเปิดตัวช่วยใหม่เพื่อใส่รหัส)</p>`}
      ${H.dry ? `<p class="upw">${IC("warn", 15)} ตัวช่วยอยู่ในโหมดทดสอบ — ขั้นวิเคราะห์เป็นขั้นจำลอง</p>` : ""}
      ${H.jobs.length ? `<div class="uplab">งานนำเข้าล่าสุด</div><div class="upjs">${H.jobs.slice().reverse().slice(0, 6).map(jrow).join("")}</div>` : ""}` + foot(""));
    const z = $("#upZ"), inp = $("#upI"); if (!z) return;
    z.ondragover = (e) => { e.preventDefault(); z.classList.add("over"); }; z.ondragleave = () => z.classList.remove("over");
    z.ondrop = (e) => { e.preventDefault(); z.classList.remove("over"); if (e.dataTransfer && e.dataTransfer.files.length) inspect(e.dataTransfer.files); };
    z.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inp.click(); } };
    inp.onchange = () => { if (inp.files.length) inspect(inp.files); };
  }
  async function inspect(files) {
    const L = [...files], pe = $("#upP"); H.fpw = pe ? pe.value : H.fpw;
    const fd = new FormData(); L.forEach((f) => fd.append("files", f, f.name)); if (H.row) fd.append("acc", H.row.acc); if (H.fpw) fd.append("pw", H.fpw);
    show("wait", hd("อัปโหลด statement", H.row ? lab(H.row) : "") + `<p class="muted upbusy">${IC("sync", 16)} กำลังส่งไฟล์ให้ตัวช่วยและอ่านข้อมูลบัญชี… (${L.length} ไฟล์ · ${kb(Math.round(L.reduce((t, f) => t + f.size, 0) / 1024))})</p>`);
    try { const j = await call("/api/inspect", { method: "POST", body: fd }, 600000); H.batch = j.batch; H.folders = j.folders || H.folders;
      H.items = j.items.map((it) => Object.assign(it, { on: !!it.id && !it.dup && !it.locked && !it.mismatch && !it.err, acc0: it.acc, bank0: it.bank })); vReview(); }
    catch (e) { show("err", hd("อัปโหลด statement") + `<p class="upw">${IC("warn", 15)} ส่งไฟล์ไม่สำเร็จ: ${esc(e.message || e)}</p>` + foot('<button class="btn" type="button" data-u="pick">ลองใหม่</button>')); }
  }
  function match(it) {
    const k = dg(it.acc || ""); if (!k) return ["r", "อ่านเลขบัญชีจากไฟล์ไม่ได้ — กรอกเลขบัญชี หรือปล่อยว่างให้อ่านตอน cleanse", null];
    const r = accRows().rows.find((x) => x.k === k), s = r ? null : stmRows().find((x) => x.k === k);
    if (r && r.ai >= 0) return ["g", `มีข้อมูลในระบบแล้ว (${dTh(r.first)} – ${dTh(r.last)}) — เพิ่มช่วงข้อมูลใหม่ ถ้าช่วงวันที่ซ้อนจะถามก่อน`, r];
    if (r) return ["y", `อยู่ในตารางบัญชี · ${r.st} — นำเข้าเป็นข้อมูลของบัญชีนี้`, r];
    if (s) return ["y", "อยู่ในรายการบัญชีที่ควรขอ statement — นำเข้าเป็นข้อมูลของบัญชีนี้", null];
    return ["", "บัญชีใหม่ — เพิ่มในตารางบัญชีให้อัตโนมัติ", null];
  }
  function fdef(it, r) {                                                   // โฟลเดอร์ตั้งต้นของบัญชีใหม่: ตามกลุ่ม (ญาติ / ผู้รับเหมา-ผู้ขายที่ดิน / อื่น ๆ) — ผู้ใช้เปลี่ยนได้
    if (it.folder) return it.folder;
    const code = r && r.g != null && DB.groups[r.g] ? DB.groups[r.g][0] : "", pre = /^rel/.test(code) ? "7_" : /^(ctr|con|bld|lnd)/.test(code) ? "4_" : "6_";
    return H.folders.find((f) => f.startsWith(pre)) || H.folders.find((f) => f.startsWith("6_")) || H.folders[H.folders.length - 1] || "";
  }
  const mcell = (it) => { const [c, t] = match(it); return `<span class="badge ${c}">${c === "g" ? "มีในระบบ" : c === "y" ? "จับคู่ได้" : c === "r" ? "ไม่ทราบเลขบัญชี" : "บัญชีใหม่"}</span><br><small class="muted">${esc(t)}</small>`; };
  function vReview() {
    const I = H.items || [], n = I.filter((x) => x.on).length;
    const row = (it, i) => { if (!it.id) return `<tr><td></td><td colspan="6">${esc(it.name)} <span class="badge r">${esc(it.err || "ไม่รับไฟล์นี้")}</span></td></tr>`;
      const r = match(it)[2]; if (it.fsel == null) it.fsel = fdef(it, r);
      const fl = [it.dup ? `<span class="badge r">ซ้ำกับไฟล์ที่มีอยู่</span> <small class="muted">${esc(it.dup)}</small>` : "", it.locked ? `<span class="badge r">เปิดไฟล์ไม่ได้ — ย้อนกลับไปใส่รหัสเปิดไฟล์</span>` : it.enc ? `<small class="muted">ไฟล์เข้ารหัส (เปิดได้)</small>` : "",
        it.mismatch ? `<span class="badge r">เลขบัญชีในไฟล์ไม่ตรงกับบัญชีที่เลือก</span>` : "", it.from_hint ? `<small class="muted">อ่านเลขบัญชีจากไฟล์ไม่ได้ ใช้บัญชีที่เลือก — ตรวจซ้ำตอน cleanse</small>` : "", it.err ? `<span class="badge r">${esc(it.err)}</span>` : ""].filter(Boolean).join("<br>");
      return `<tr><td><input type="checkbox" data-i="${i}" data-f="on"${it.on ? " checked" : ""}${it.locked ? " disabled" : ""} aria-label="นำเข้าไฟล์นี้"></td>
        <td><b>${esc(it.name)}</b> <small class="muted">${kb(it.kb)}</small>${fl ? "<br>" + fl : ""}</td>
        <td><input data-i="${i}" data-f="bank" value="${esc(it.bank)}" style="width:76px" aria-label="ธนาคาร"></td><td><input data-i="${i}" data-f="acc" value="${esc(it.acc)}" inputmode="numeric" style="width:128px" aria-label="เลขบัญชี"></td>
        <td><input data-i="${i}" data-f="owner" value="${esc(it.owner)}" aria-label="ชื่อบัญชี"></td><td data-mc="${i}">${mcell(it)}</td>
        <td>${it.folder ? `<small class="muted">${esc(it.folder)}<br>(โฟลเดอร์เดิมของบัญชี)</small>` : `<select data-i="${i}" data-f="fsel" aria-label="โฟลเดอร์">${H.folders.map((f) => `<option${f === it.fsel ? " selected" : ""}>${esc(f)}</option>`).join("")}</select>`}</td></tr>`; };
    show("review", hd("ตรวจก่อนนำเข้า", `${I.length} ไฟล์${H.row ? " · " + lab(H.row) : ""}`) + `<div class="tblwrap" data-noxbar="1"><table class="upt"><tr><th></th><th>ไฟล์</th><th>ธนาคาร</th><th>เลขบัญชี</th><th>ชื่อบัญชี</th><th>จับคู่กับตารางบัญชี</th><th>เก็บในโฟลเดอร์</th></tr>${I.map(row).join("")}</table></div>
      <p class="muted upn">กดเริ่มแล้วตัวช่วยทำต่อเอง: cleanse → เก็บไฟล์ดิบและไฟล์ EDIT เข้าโฟลเดอร์คดี → สรุปบัญชี → วิเคราะห์เส้นเงิน → อัปเดตเว็บ · ใช้เวลาตามขนาดข้อมูล ปิดหน้าต่างนี้ได้ งานทำต่อเบื้องหลัง · ไม่สร้างไฟล์ชาร์ต i2 และรายงาน Word</p>` +
      foot(`<button class="btn o" type="button" data-u="pick">ย้อนกลับ</button><button class="btn" type="button" data-u="commit" id="upGo"${n ? "" : " disabled"}>เริ่มนำเข้า ${n} ไฟล์</button>`));
  }
  async function commit() {
    const items = (H.items || []).filter((x) => x.id).map((it) => ({ id: it.id, skip: !it.on, acc: it.acc, bank: it.bank, owner: it.owner, folder: it.fsel || it.folder || "",
      rename: !!it.acc && !!it.bank && (!it.in_name || it.acc !== it.acc0 || it.bank !== it.bank0), want: H.row ? H.row.acc : "" }));
    const b = $("#upGo"); if (b) b.disabled = true;
    try { const j = await post("/api/commit", { batch: H.batch, items }, 60000); H.fpw = ""; H.items = null; await poll(); vJob(j.job); }
    catch (e) { toast("เริ่มนำเข้าไม่สำเร็จ: " + (e.message || e)); if (b) b.disabled = false; }
  }
  function vJob(id) {
    const j = H.jobs.find((x) => x.id === id);
    if (!j) return show("job", hd("นำเข้า statement") + `<p class="muted upbusy">${IC("sync", 16)} กำลังเริ่มงาน…</p>` + foot(""), id);
    if (j.st === "done") { const s = seen(); if (!s[j.id]) { s[j.id] = 1; LS.set(LSS, s); } }
    const by = Object.fromEntries(j.steps.map((s) => [s.k, s])), ST = STEPS.filter(([k]) => k !== "scb" || by.scb), old = $(".uplog"), atEnd = !old || old.scrollTop + old.clientHeight >= old.scrollHeight - 8;
    const frow = (f) => `<div class="upf"><span class="n"><b>${esc(f.orig || f.name)}</b>${f.acc ? `<br><small>${lab({ bank: f.bank, acc: f.acc, name: f.owner })}${f.rows ? ` · ${fmt0(f.rows)} รายการ · ${dTh(f.d0)} – ${dTh(f.d1)}` : ""}${f.folder && f.st === "final" ? ` · ${esc(f.folder)}` : ""}</small>` : ""}
        ${f.st === "hold" ? `<br><small class="upw">ช่วงวันที่ซ้อนกับข้อมูลเดิมของบัญชี (เดิม ${dTh(f.ex.d0)} – ${dTh(f.ex.d1)}) · แทนที่ = ย้ายไฟล์ดิบ / EDIT / สรุปเดิมของบัญชีไปโฟลเดอร์ไฟล์เก่า แล้วใช้ไฟล์นี้</small>` : ""}${f.err ? `<br><small class="upw">${esc(f.err)}</small>` : ""}${f.old ? `<br><small class="muted">ไฟล์เดิมย้ายไป ${esc(f.old)}</small>` : ""}</span>
      ${f.st === "hold" ? `<button class="btn o" type="button" data-u="res" data-file="${esc(f.id)}" data-act="skip">ไม่นำเข้า</button><button class="btn" type="button" data-u="res" data-file="${esc(f.id)}" data-act="replace">แทนที่ข้อมูลเดิม</button>` : `<span class="badge ${f.st === "final" ? "g" : f.st === "err" || f.st === "skip" ? "r" : "y"}">${FST[f.st] || f.st}</span>`}</div>`;
    const srow = ([k, l]) => { const s = by[k] || { st: "wait", msg: "" }; return `<div class="s ${s.st}"><i>${s.st === "ok" ? IC("check", 12) : s.st === "run" ? IC("sync", 12) : s.st === "err" || s.st === "warn" ? IC("warn", 12) : ""}</i><span>${l}${s.msg ? ` <small>— ${esc(s.msg)}</small>` : ""}</span></div>`; };
    const end = j.st === "done" && !j.cancelled;
    show("job", hd("นำเข้า statement", esc(j.t)) + `<p class="upm ${JST[j.st][1]}"><span class="badge ${JST[j.st][1]}">${JST[j.st][0]}</span> ${esc(j.msg || (j.st === "run" ? "ปิดหน้าต่างนี้ได้ งานทำต่อเบื้องหลัง" : ""))}</p>
      <div class="upfl">${j.files.map(frow).join("")}</div><div class="upst">${ST.map(srow).join("")}</div>
      ${j.note && end ? `<p class="muted upn">${IC("info", 14)} ${esc(j.note)}</p>` : ""}${j.log ? `<pre class="uplog">${esc(j.log)}</pre>` : ""}` +
      foot((j.st === "run" || j.st === "queued" ? '<button class="btn o" type="button" data-u="cancel">หยุดงาน</button>' : "") + (["err", "stop", "nopw"].includes(j.st) ? '<button class="btn o" type="button" data-u="cancel">ปิดงานนี้</button><button class="btn" type="button" data-u="retry2">ทำต่อ</button>' : "") +
        (j.st === "need" ? '<button class="btn o" type="button" data-u="cancel">ยกเลิกงาน</button>' : "") + (end && !H.dry ? '<button class="btn" type="button" data-u="reload">โหลดข้อมูลใหม่</button>' : "") + (BUSY.includes(j.st) ? "" : '<button class="btn o" type="button" data-u="pick">อัปโหลดเพิ่ม</button>')), id);
    const lg = $(".uplog"); if (lg && atEnd) lg.scrollTop = lg.scrollHeight;
  }
  function vNA(t) {
    show("off", hd(t || "อัปโหลด statement") + `<div class="upoff">${IC("info", 22)}<div><b>ยังไม่รองรับในเว็บคดีนี้</b><p class="muted">${esc(OFF_T)}</p></div></div>` + foot(""));
  }
  async function open(row) {
    H.row = row || null;
    if (OFF) return vNA();
    show("wait", hd("อัปโหลด statement", row ? lab(row) : "") + `<p class="muted upbusy">${IC("sync", 16)} กำลังเชื่อมต่อตัวช่วยนำเข้า…</p>`);
    if (!H.ok && !(await connect())) return vOff();
    const a = H.jobs.find((j) => ACT.includes(j.st)) || cur()[0];
    if (!row && a) return vJob(a.id);
    vPick();
  }
  async function files(row) {
    if (!row) return;
    const head = `<h3>${IC("folder", 18)} ไฟล์ของบัญชี <small class="muted">${lab(row)}</small></h3>`, k = dg(row.acc);
    show("files", head + `<p class="muted upbusy">${IC("sync", 16)} กำลังอ่านรายการไฟล์…</p>`);
    let on = !OFF && (H.ok || (!!LS.get(LSK) && (await connect()))), e = null;
    if (on) { try { e = (await call("/api/index", {}, 120000)).acc[k] || { in: [], out: [] }; } catch (x) { on = false; } }
    if (!on) { const s = (DB.rawf || {})[k]; e = s ? { in: (s.in || []).map((p) => ({ p })), out: (s.out || []).map((p) => ({ p })) } : null; }
    // ปุ่มดาวน์โหลดอยู่ในหน้าต่างนี้ที่เดียว (ผู้ใช้สั่ง 4 ธ.ค. 69) : เลือกชุด ไฟล์ดิบ / ไฟล์ EDIT / ไฟล์สรุปรวม หรือรายไฟล์ ; ยังไม่เชื่อมตัวช่วย = กดแล้วเชื่อมต่อให้
    const typ = (kind, n) => kind === "in" ? ["raw", "ไฟล์ดิบ", "ไฟล์ statement จากธนาคารตามที่ได้รับ"] : / EDIT/.test(n) ? ["edit", "ไฟล์ EDIT", "รายการเดินบัญชีทุกรายการหลัง cleanse (คู่โอน วันเวลา ยอด) + ชีต PV in / PV out"]
      : /^สรุปรวม/.test(n) ? ["sum", "ไฟล์สรุปรวม", "สรุปผลวิเคราะห์ของบัญชี: ยอดรวมรายคู่โอน + ประเภท (Pv in / out) กดดูรายการได้ · รายเดือน · รายปี · ช่องทาง"] : ["oth", "ไฟล์อื่น", ""];
    const li = (kind) => (o) => { const i = o.p.lastIndexOf("/"), n = o.p.slice(i + 1), t = typ(kind, n);
      return `<div class="upf">${IC("file", 17)}<span class="n"><span class="uft ${t[0]}">${t[1]}</span> <b>${esc(n)}</b>${t[2] ? `<br><small>${t[2]}</small>` : ""}${i > 0 ? `<br><small class="ufd">${IC("folder", 11)} ${esc(o.p.slice(0, i))}</small>` : ""}</span>${o.kb != null ? `<small>${kb(o.kb)}</small>` : ""}
      ${OFF ? ibx("dl", OFF_T, 'disabled aria-disabled="true"') : ibx("dl", "ดาวน์โหลดไฟล์นี้", `data-u="fdl" data-k="${kind}" data-p="${esc(o.p)}"`)}${on ? ibx("doc", "เปิดไฟล์ (บนเครื่องวิเคราะห์)", `data-u="fopen" data-k="${kind}" data-p="${esc(o.p)}" data-m="file"`) + ibx("folder", "เปิดโฟลเดอร์ที่เก็บไฟล์", `data-u="fopen" data-k="${kind}" data-p="${esc(o.p)}" data-m="folder"`) : ""}</div>`; };
    const cnt = (kind, f) => (e ? (e[kind] || []).filter((o) => typ(kind, o.p.slice(o.p.lastIndexOf("/") + 1))[0] === f).length : 0);
    const nI = e ? (e.in || []).length : 0, nE = cnt("out", "edit"), nS = cnt("out", "sum");
    const pick = (k, o, n, t) => `<button class="btn ${n && !OFF ? "" : "o"}${OFF ? " na" : ""}" type="button" data-u="fdla" data-k="${k}"${o ? ` data-o="${o}"` : ""}${n && !OFF ? "" : " disabled"}${OFF ? ` title="${esc(OFF_T)}"` : ""}>${IC("dl", 15)} ${t} <small>(${n} ไฟล์${n > 1 ? " · zip" : ""})</small></button>`;
    const bar = e ? `<div class="updl"><span class="muted">ดาวน์โหลด</span>${pick("in", "", nI, "ไฟล์ดิบ")}${pick("out", "edit", nE, "ไฟล์ EDIT")}${pick("out", "sum", nS, "ไฟล์สรุปรวม")}</div>` : "";
    const sec = (t, L, kind) => `<div class="uplab">${t} <small class="muted">${L.length} ไฟล์</small></div><div class="upfl">${L.length ? L.map(li(kind)).join("") : '<p class="muted" style="margin:6px 0">ไม่พบไฟล์</p>'}</div>`;
    show("files", head + bar + (e ? sec("ไฟล์ดิบจากธนาคาร (input)", e.in || [], "in") + sec("ไฟล์หลัง cleanse และไฟล์สรุป (output)", e.out || [], "out") : `<p class="muted">ยังไม่มีรายการไฟล์ของบัญชีนี้ในข้อมูลเว็บ</p>`) +
      (on ? "" : `<p class="muted upn">${IC("info", 14)} ${e ? "รายชื่อไฟล์ ณ วันที่สร้างข้อมูลเว็บ · " : ""}${OFF ? "ดาวน์โหลด / อัปโหลดในหน้านี้ " + esc(OFF_T) : "ดาวน์โหลด / เปิดไฟล์ได้เฉพาะบนเครื่องวิเคราะห์ที่เปิดตัวช่วยนำเข้า (กดดาวน์โหลดแล้วระบบเชื่อมต่อให้)"}</p>`) +
      foot(OFF ? "" : (on ? "" : '<button class="btn o" type="button" data-u="fconn">เชื่อมต่อตัวช่วย</button>') + (/x/i.test(row.acc) ? "" : '<button class="btn" type="button" data-u="fup">อัปโหลด statement ของบัญชีนี้</button>')));
    H.frow = row;
  }
  /* ดาวน์โหลด: o = {k, p} ไฟล์เดียว หรือ {k, acc, only} ทุกไฟล์ของบัญชี ; เบราว์เซอร์ดาวน์โหลดจากลิงก์ 127.0.0.1 ที่ใช้ได้ครั้งเดียว */
  async function getFile(o) {
    toast(o.p ? "กำลังเตรียมไฟล์…" : "กำลังรวมไฟล์…");
    try { const j = await post("/api/dl", o, 600000), a = document.createElement("a");
      a.href = BASE + j.url; a.download = j.name || ""; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
      toast("ดาวน์โหลด " + (j.name || "ไฟล์") + (j.n > 1 ? ` (${j.n} ไฟล์)` : ""));
    } catch (x) { toast(/404|ไม่พบ/.test(x.message) ? "ไม่พบไฟล์ของบัญชีนี้ในโฟลเดอร์คดี" : /ตัวช่วยตอบ 404|Not Found/.test(x.message) ? "ตัวช่วยนำเข้ารุ่นเก่า — ปิดแล้วเปิด เปิดตัวช่วยนำเข้า STM.bat ใหม่" : "ดาวน์โหลดไม่สำเร็จ: " + x.message); }
  }
  function vOffDl(row) {
    show("off", hd("ดาวน์โหลดไฟล์", row ? lab(row) : "") + `<div class="upoff">${IC("warn", 22)}<div><b>ยังไม่พบตัวช่วยนำเข้าบนเครื่องนี้</b>
      <p class="muted">ไฟล์ดิบและไฟล์ EDIT เก็บอยู่ในโฟลเดอร์คดีบนเครื่องวิเคราะห์ (รวมหลาย GB และเป็นข้อมูลธนาคาร จึงไม่ได้อัปโหลดขึ้นเว็บ) ดาวน์โหลดได้เฉพาะบนเครื่องวิเคราะห์ที่เปิดตัวช่วยนำเข้า — ไฟล์ส่งให้เบราว์เซอร์ในเครื่องเดียวกันเท่านั้น</p>
      <ol><li>เปิดไฟล์ <b>เปิดตัวช่วยนำเข้า STM.bat</b> ในโฟลเดอร์โปรแกรมบนเครื่องวิเคราะห์</li><li>กลับมากด เชื่อมต่อใหม่ — ถ้าเบราว์เซอร์ถามสิทธิ์เข้าถึงอุปกรณ์ในเครือข่ายภายใน ให้กดอนุญาต</li></ol></div></div>` +
      foot('<button class="btn" type="button" data-u="dlretry">เชื่อมต่อใหม่</button>'));
  }
  async function dlAcc(row, kind) {
    if (!row) return; H.drow = [row, kind];
    if (OFF) return vNA("ดาวน์โหลดไฟล์");
    if (!H.ok && !(await connect())) return vOffDl(row);
    return getFile(kind === "edit" ? { k: "out", acc: row.acc, only: "edit" } : { k: "in", acc: row.acc });
  }
  function click(e) {
    const b = e.target.closest("[data-u]"), z = e.target.closest("#upZ"); if (z && !b) { const i = $("#upI"); if (i) i.click(); return; }
    if (!b) return; const u = b.dataset.u, root = document.getElementById("upRoot"), id = root ? root.dataset.job : "";
    if (u === "close") return closeModal();
    if (u === "retry") return open(H.row);
    if (u === "pick") return H.ok ? vPick() : open(H.row);
    if (u === "commit") return commit();
    if (u === "job") return vJob(b.dataset.id);
    if (u === "reload") return location.reload();
    if (u === "res") return post("/api/resolve", { job: id, file: b.dataset.file, act: b.dataset.act }).then(poll).catch((x) => toast("ไม่สำเร็จ: " + x.message));
    if (u === "retry2") return post("/api/retry", { job: id }).then(poll).catch((x) => toast("ไม่สำเร็จ: " + x.message));
    if (u === "cancel") { if (!confirm("หยุด / ปิดงานนำเข้านี้? (ไฟล์ที่นำเข้าแล้วจะยังอยู่ในโฟลเดอร์คดี)")) return; return post("/api/cancel", { job: id }).then(poll).catch((x) => toast("ไม่สำเร็จ: " + x.message)); }
    if (u === "fopen") return post("/api/open", { k: b.dataset.k, p: b.dataset.p, mode: b.dataset.m }).then(() => toast(b.dataset.m === "folder" ? "เปิดโฟลเดอร์บนเครื่องวิเคราะห์แล้ว" : "เปิดไฟล์บนเครื่องวิเคราะห์แล้ว")).catch((x) => toast("เปิดไม่ได้: " + x.message));
    if (u === "fdl" || u === "fdla") { const o = u === "fdl" ? { k: b.dataset.k, p: b.dataset.p } : { k: b.dataset.k, acc: H.frow ? H.frow.acc : "", only: b.dataset.o || "" };
      if (H.ok) return getFile(o);
      return connect().then((ok) => { if (!ok) { H.drow = [H.frow, o]; return vOffDl(H.frow); } files(H.frow); getFile(o); }); }
    if (u === "dlretry") return connect().then((ok) => { if (!ok) return vOffDl(H.drow[0]); const o = H.drow[1]; if (o && typeof o === "object") { files(H.drow[0]); return getFile(o); } closeModal(); dlAcc(H.drow[0], o); });
    if (u === "fconn") return connect().then((ok) => (ok ? files(H.frow) : vOff()));
    if (u === "fup") return open(H.frow);
  }
  function change(e) {
    const t = e.target, i = t.dataset ? t.dataset.i : null; if (i == null || !H.items || !H.items[+i]) return; const it = H.items[+i], f = t.dataset.f;
    if (f === "on") it.on = t.checked; else if (f === "bank") it.bank = t.value.toUpperCase().replace(/[^A-Z]/g, ""); else if (f === "acc") it.acc = t.value.replace(/\D/g, ""); else it[f] = t.value;
    if (f === "acc") { const c = document.querySelector(`[data-mc="${i}"]`); if (c) c.innerHTML = mcell(it); }
    const n = H.items.filter((x) => x.on).length, g = $("#upGo"); if (g) { g.disabled = !n; g.textContent = `เริ่มนำเข้า ${n} ไฟล์`; }
  }
  window.stmupApi = { ok: () => !OFF && H.ok, auto: () => (OFF ? Promise.resolve(false) : H.ok ? Promise.resolve(true) : LS.get(LSK) ? connect() : Promise.resolve(false)), get: (p, ms) => call(p, {}, ms), post, form: (p, fd, ms) => call(p, { method: "POST", body: fd }, ms), base: () => BASE };   // form = multipart (อัปโหลดเอกสาร /api/docsave ; docread.js)   // ใช้ร่วมกับหน้ารับ-ส่งไฟล์ (intake.js)
  window.stmupOpen = open; window.stmupFiles = files; window.stmupDl = dlAcc; window.stmupLive = live; window.stmupChip = chip; window.stmupNote = note;
  document.addEventListener("visibilitychange", () => { if (!document.hidden && H.ok) poll(); });
})();
