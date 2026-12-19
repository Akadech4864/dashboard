/* ส่งไฟล์ / ลิงก์เข้าคดี ในหน้า "ลิงก์และแหล่งข้อมูล" (ผู้ใช้ถาม 11 ธ.ค. 69 "นำไฟล์ หรืออื่นๆ ไปรวมอยู่หน้า ลิงก์และแหล่งข้อมูล ด้วยได้หรือไม่" แล้วสั่ง "ทำเลย")
   ใช้กับเว็บที่ไม่มีระบบรับไฟล์ (intake) แต่มีสคริปต์ชีตแผนสั่งการ (CIB plan) — ไม่ต้องติดตั้งสคริปต์เพิ่ม :
     ส่ง  = hubCall upload (ไฟล์ละไม่เกิน 20 MB → Google Drive ของคดี โฟลเดอร์ของงาน / 02 ไฟล์ส่งทั่วไป) / post (ลิงก์ / ข้อความ) → แถวในแท็บ ส่งงาน ของชีต
     อ่าน = hubCall list (subs) ; สถานะในเครื่องวิเคราะห์ = DB.share (webapp/share_pull.py ดึงไฟล์ทุก 30 นาที → build_data)
     ทั้งโฟลเดอร์ : ชื่อไฟล์ที่ส่ง = เส้นทางย่อยคั่นด้วย "／" (U+FF0F) ; share_pull.py แตกกลับเป็นโฟลเดอร์ย่อย
   เว็บที่มีระบบรับไฟล์ (intake.js) = การ์ดย่อชี้ไปหน้า รับ-ส่งไฟล์ เดิม
   ห้ามเขียนชื่อบุคคล / คดี / ลิงก์ / รหัสใด ๆ ในไฟล์นี้ (deploy_site.sh ตรวจ) */
(() => {
  const TYPES = ["รายงานสืบสวน", "บันทึกคำให้การ", "statement ธนาคาร", "หมายเรียก / KYC / เอกสารธนาคาร", "ภาพถ่าย / ภาพหน้าจอ", "ตาราง Excel / CSV", "Google Sheet", "เอกสารอื่น"];
  const SEP = "／", MAXP = 150, SYS = /^(desktop\.ini|thumbs\.db|\.ds_store|~\$.*|\..*)$/i;
  const SH = { files: [], busy: false, msg: "", ld: false };
  const hubOk = () => { try { const W = pldWs(); return !!(W.token && /^https:\/\/script\.google\.com\//.test(W.url)); } catch (e) { return false; } };
  const intkOk = () => typeof DB !== "undefined" && DB && DB.intake && DB.intake.url;
  window.shareOn = () => !intkOk() && typeof hubCall === "function" && hubOk();
  const E = (s) => esc(String(s == null ? "" : s));
  const mb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
  const guess = (n) => (/สืบสวน/.test(n) ? TYPES[0] : /คำให้การ|ส\s*๕๖|ส\.?\s*56/i.test(n) ? TYPES[1] : /statement|\bstm\b|edit|เดินบัญชี|เคลื่อนไหว/i.test(n) ? TYPES[2]
    : /kyc|หมายเรียก|ตช\.|เปิดบัญชี/i.test(n) ? TYPES[3] : /\.(jpe?g|png|heic|gif|webp|tiff?|bmp)$/i.test(n) ? TYPES[4] : /\.(xlsx?|csv)$/i.test(n) ? TYPES[5]
    : /docs\.google\.com\/spreadsheets/i.test(n) ? TYPES[6] : TYPES[7]);
  const tagOf = (t) => { const m = String(t || "").match(/^\[([^\]]{2,40})\]\s*/); return m ? [m[1], t.slice(m[0].length)] : ["", String(t || "")]; };
  const isoBE = (s) => { const m = String(s || "").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/); if (!m) return ""; const y = +m[3] > 2400 ? +m[3] - 543 : +m[3];
    return `${y}-${String(m[2]).padStart(2, "0")}-${String(m[1]).padStart(2, "0")} ${String(m[4] || "00").padStart(2, "0")}:${m[5] || "00"}`; };
  const urls = (t) => (String(t || "").match(/https?:\/\/[^\s<>"']+/g) || []);
  const linksOf = (s) => { const L = ((s.links && s.links.file) || []).filter((x) => /^https:\/\//.test(x.u)); urls(s.c.text).forEach((u) => { if (/^https:\/\//.test(u) && !L.some((x) => x.u === u)) L.push({ t: u.replace(/^https:\/\/(www\.)?/, "").slice(0, 60), u }); }); return L; };
  const subs = () => ((typeof HUB !== "undefined" && HUB && HUB.subs) || []);
  const stOf = (s) => { const d = (typeof DB !== "undefined" && DB.share && DB.share[s.c.sid]) || null;
    if (d) return d[0] === "in" ? "ในเครื่องวิเคราะห์ · รอจัดเรียง" : d[0] === "mv" ? "จัดเรียงแล้ว" : d[0] === "rej" ? "ไม่รับไฟล์ชนิดนี้" : "ดึงไม่สำเร็จ";
    return s.c.kind === "ไฟล์" && /เว็บแอพ/.test(s.c.ch || "") ? "รอดึงเข้าเครื่องวิเคราะห์" : s.c.kind === "ไฟล์" || s.c.kind === "ลิงก์" ? "ลิงก์ (ไม่ดึงอัตโนมัติ)" : "ข้อความ"; };
  const SC = { "ในเครื่องวิเคราะห์ · รอจัดเรียง": "g", "จัดเรียงแล้ว": "", "รอดึงเข้าเครื่องวิเคราะห์": "y", "ดึงไม่สำเร็จ": "r", "ไม่รับไฟล์ชนิดนี้": "r", "ลิงก์ (ไม่ดึงอัตโนมัติ)": "b", "ข้อความ": "" };
  const openU = (u) => { if (/^https:\/\//.test(u)) window.open(u, "_blank", "noopener,noreferrer"); };
  const HELP = "ส่งรายงานสืบสวน บันทึกคำให้การ statement ภาพ Excel หรือลิงก์ Google Sheet / Drive ให้ผู้วิเคราะห์ · ไฟล์เข้า Google Drive ของคดี (โฟลเดอร์ของงานที่เลือก หรือโฟลเดอร์ไฟล์ส่งทั่วไป) และบันทึกแถวในแท็บ ส่งงาน ของชีตแผนสั่งการ — ทุกคนที่เข้าเว็บนี้เห็นรายการเดียวกัน · ไฟล์ละไม่เกิน 20 MB (ใหญ่กว่านั้นให้วางลิงก์ Drive / OneDrive ที่เปิดแชร์แทน) · ไม่รับไฟล์โปรแกรม / สคริปต์ · เครื่องวิเคราะห์ดึงไฟล์ที่ส่งจากเว็บเข้าโฟลเดอร์ไฟล์รับจากภายนอก (รอจัดเรียง) ของคดีทุก 30 นาที ลิงก์ไม่ดาวน์โหลดอัตโนมัติ · ผู้วิเคราะห์จัดเรียงไฟล์เข้าโฟลเดอร์ของคดีแล้วข้อมูลจึงขึ้นในหน้าต่าง ๆ ของเว็บเมื่อสร้างเว็บใหม่ (รอบอัตโนมัติทุกเช้า 07:00) · ห้ามใส่รหัสผ่านเปิดไฟล์ในหมายเหตุ · ชื่อผู้ส่งยืนยันตัวตนไม่ได้";

  /* ---------- การ์ดส่งไฟล์ + ตารางรายการที่ส่ง ---------- */
  function mount(host, full) {
    if (!host) return;
    if (intkOk()) {                                                       // เว็บที่มีระบบรับไฟล์ : การ์ดย่อชี้ไปหน้าเดิม
      host.innerHTML = `<div class="card shmini"><span class="shmi">${IC("upload", 20)}</span><span><b>ส่งไฟล์ / ลิงก์เข้าคดี</b><small class="muted">${E(((x) => (!x || /^ส่งไฟล์/.test(x) ? "ช่องส่งไฟล์และทะเบียนรับไฟล์อยู่ในหน้า รับ-ส่งไฟล์" : x))(window.intkStat ? intkStat() : ""))}</small></span><button class="btn sm" type="button" data-db="intk">${IC("upload", 14)} เปิดหน้า รับ-ส่งไฟล์</button></div>`;
      return;
    }
    if (!window.shareOn()) return (host.innerHTML = "");
    host.innerHTML = `<div class="card shc ik-form"><h2 class="hasx">${IC("upload")} ส่งไฟล์ / ลิงก์เข้าคดี <span class="ibxs hx">${ibx("reset", "อ่านรายการจากชีตใหม่", 'data-sh="reload"')}<span id="shRoot"></span>${infoI(HELP)}</span></h2>
      <div class="ik-drop" id="shDrop">${IC("upload", 26)}<b>ลากไฟล์ หรือทั้งโฟลเดอร์ มาวางที่นี่</b>
        <div class="ik-pick"><button class="btn" type="button" data-sh="pf">${IC("file", 15)} เลือกไฟล์</button><button class="btn o" type="button" data-sh="pd">${IC("folder", 15)} เลือกทั้งโฟลเดอร์</button></div>
        <small>ไฟล์ละไม่เกิน 20 MB · Word PDF รูปภาพ Excel CSV ZIP</small>
        <input type="file" id="shF" multiple hidden><input type="file" id="shD" webkitdirectory directory multiple hidden></div>
      <div id="shL"></div>
      <div class="shg">
        <label class="srcf"><span>ผู้ส่ง</span><select id="shBy"></select></label>
        <label class="srcf"><span>ประเภทข้อมูล</span><select id="shTy"><option value="">อ่านจากชื่อไฟล์ / ลิงก์ให้</option>${TYPES.map((t) => `<option>${E(t)}</option>`).join("")}</select></label>
        <label class="srcf"><span>งานที่เกี่ยวข้อง (ถ้ามี)</span><select id="shT"></select></label>
        <label class="srcf shw"><span>ลิงก์ Google Sheet / Drive / OneDrive (บรรทัดละ 1 ลิงก์ ถ้ามี)</span><textarea id="shU" rows="2" maxlength="6000" placeholder="https://…"></textarea></label>
        <label class="srcf shw"><span>หมายเหตุ / ข้อความถึงผู้วิเคราะห์</span><textarea id="shX" rows="2" maxlength="3000" placeholder="เช่น รายงานสืบสวนเพิ่มเติมเรื่อง … / ได้รับเอกสารจากธนาคาร … เมื่อวันที่ …"></textarea></label>
      </div>
      <div class="ik-act"><button class="btn" type="button" id="shGo">${IC("upload", 16)} ส่ง</button>${typeof perOn === "function" && perOn() && typeof window.pxAiOpen === "function" ? `<button class="btn o" type="button" id="shAi" style="border-color:#6366f1;color:#3730a3;background:#eef2ff;font-weight:700" title="ให้ AI อ่านไฟล์/ลิงก์ที่กรอกด้านบน จับคู่งานในแผนงาน อัปโหลด และอัปเดตสถานะลงชีตอัตโนมัติ">✨ AI วิเคราะห์ & อัปเดตสถานะแผนงาน</button>` : ""}<span id="shM" class="ik-msg" role="status"></span></div></div>
      <div id="stmOk" hidden></div><div class="card" id="shR"></div>`;
    if (window.stmokMount) stmokMount(host.querySelector("#stmOk"));
    const dz = host.querySelector("#shDrop"), fi = host.querySelector("#shF"), fd = host.querySelector("#shD");
    fi.onchange = () => { add([...fi.files].map((f) => [f, f.name])); fi.value = ""; };
    fd.onchange = () => { add([...fd.files].map((f) => [f, f.webkitRelativePath || f.name])); fd.value = ""; };
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("on"); };
    dz.ondragleave = () => dz.classList.remove("on");
    dz.ondrop = (e) => {
      e.preventDefault(); dz.classList.remove("on");
      const dt = e.dataTransfer, ents = [...(dt.items || [])].filter((it) => it.kind === "file").map((it) => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null));
      if (!ents.some(Boolean)) return add([...(dt.files || [])].map((f) => [f, f.name]));
      walk(ents).then(add);
    };
    host.querySelector("#shGo").onclick = send;
    const aiBtn = host.querySelector("#shAi");
    if (aiBtn) aiBtn.onclick = () => {
      const files = SH.files.map((x) => x.f);
      const urls = (host.querySelector("#shU") ? host.querySelector("#shU").value : "").trim();
      const note = (host.querySelector("#shX") ? host.querySelector("#shX").value : "").trim();
      const task = host.querySelector("#shT") ? host.querySelector("#shT").value : "";
      window.pxAiOpen(task || "__auto__", {
        files, urls, note, autoRun: !!(files.length || urls || note),
        onDone: () => { SH.files = []; paintFiles(host); if (host.querySelector("#shU")) host.querySelector("#shU").value = ""; if (host.querySelector("#shX")) host.querySelector("#shX").value = ""; load(host, true); }
      });
    };
    host.querySelector("#shBy").onchange = (e) => { let v = e.target.value; if (v === "*") v = (prompt("ชื่อผู้ส่ง (ยศ ชื่อ นามสกุล)") || "").trim(); pldLS("cib_pldby", v || null); selects(host); };
    host.onclick = (e) => {
      const u = e.target.closest("[data-shu]"); if (u) { e.preventDefault(); e.stopPropagation(); return openU(u.dataset.shu); }
      const b = e.target.closest("[data-sh]"); if (!b) return;
      const k = b.dataset.sh;
      if (k === "pf") fi.click();
      else if (k === "pd") fd.click();
      else if (k === "rm") { SH.files.splice(+b.dataset.i, 1); paintFiles(host); }
      else if (k === "clr") { SH.files = []; paintFiles(host); }
      else if (k === "reload") load(host, true);
    };
    paintFiles(host); selects(host); reg(host); msg(SH.msg);
    load(host, false);
  }
  async function walk(ents) {                                            // ลากโฟลเดอร์มาวาง : ไล่ทุกไฟล์ในโฟลเดอร์ย่อย (readEntries คืนทีละไม่เกิน 100 รายการ)
    const out = [];
    const w = async (e) => {
      if (!e) return;
      if (e.isFile) { const f = await new Promise((ok, no) => e.file(ok, no)).catch(() => null); if (f) out.push([f, (e.fullPath || f.name).replace(/^\/+/, "")]); return; }
      if (e.isDirectory) { const rd = e.createReader(); for (;;) { const L = await new Promise((ok, no) => rd.readEntries(ok, no)).catch(() => []); if (!L.length) break; for (const c of L) await w(c); } }
    };
    for (const e of ents) await w(e);
    return out;
  }
  const nameOf = (rel) => { const p = String(rel || "").split(/[\\/]+/).filter((x) => x && x !== "." && x !== "..").map((x) => x.replace(/[:*?"<>|#%／]/g, "_"));
    let n = p.join(SEP); while (n.length > MAXP && p.length > 1) { p.shift(); n = p.join(SEP); } return n.length > MAXP ? n.slice(0, MAXP - 12) + "…" + n.slice(-11) : n; };
  function add(L) {
    let skip = 0;
    L.forEach(([f, rel]) => { if (SYS.test(f.name)) { skip++; return; } const n = nameOf(rel); if (SH.files.some((x) => x.n === n && x.f.size === f.size)) return; SH.files.push({ f, n }); });
    const h = document.getElementById("shL"); if (h) paintFiles(h.closest(".card").parentNode);
    if (skip) toast(`ข้ามไฟล์ระบบ ${skip} ไฟล์`);
  }
  function paintFiles(host) {
    const el = host.querySelector("#shL"); if (!el) return;
    const seen = new Set(subs().flatMap((s) => ((s.links && s.links.file) || []).map((x) => String(x.t || "").toLowerCase())));
    if (!SH.files.length) return (el.innerHTML = "");
    el.innerHTML = `<div class="shfl">${SH.files.map((x, i) => { const big = x.f.size > HUB_MAXB, bad = HUB_BAD.test(x.f.name), dup = seen.has(x.n.toLowerCase());
      return `<div class="shfi${big || bad ? " bad" : ""}">${IC("file", 14)}<span class="shfn" title="${E(x.n)}">${E(x.n.split(SEP).join(" / "))}</span><small class="muted">${mb(x.f.size)} · ${E(guess(x.f.name))}</small>${big ? '<b class="shw1">เกิน 20 MB — วางเป็นลิงก์แทน</b>' : bad ? '<b class="shw1">ไม่รับไฟล์โปรแกรม</b>' : dup ? '<b class="shw2">ชื่อซ้ำกับที่เคยส่ง</b>' : ""}<button class="ibx" type="button" data-sh="rm" data-i="${i}" title="เอาออก">✕</button></div>`; }).join("")}</div>
      <div class="shfs muted">${SH.files.length} ไฟล์ · ${mb(SH.files.reduce((a, x) => a + x.f.size, 0))} <button class="chip" type="button" data-sh="clr">ล้างรายการ</button></div>`;
  }
  function selects(host) {
    const by = host.querySelector("#shBy"), t = host.querySelector("#shT"); if (!by || !t) return;
    const me = hubBy(), P = (typeof HUB !== "undefined" && HUB && HUB.people) || [];
    by.innerHTML = `<option value="">— เลือกชื่อ —</option>${P.map((p) => `<option${p === me ? " selected" : ""}>${E(p)}</option>`).join("")}${me && !P.includes(me) ? `<option selected>${E(me)}</option>` : ""}<option value="*">อื่น ๆ (พิมพ์ชื่อ)</option>`;
    const tv = t.value, T = typeof hubTasks === "function" ? hubTasks() : [];
    t.innerHTML = `<option value="">— ไม่ระบุงาน (ไฟล์ส่งทั่วไป) —</option>` + T.map((c) => `<option value="${E(c.id)}"${c.id === tv ? " selected" : ""}>${E(c.id)} ${E(String(c.task || "").slice(0, 60))}</option>`).join("");
    const rt = host.querySelector("#shRoot"); if (rt) rt.innerHTML = typeof HUB !== "undefined" && HUB && /^https:\/\//.test(HUB.root || "") ? ibx("ext", "เปิดโฟลเดอร์ไฟล์ของคดีใน Google Drive", `data-shu="${E(HUB.root)}"`) : "";
  }
  async function load(host, force) {
    if (typeof hubLoad !== "function") return;
    if (force) HUBST = 0;
    if (HUBST !== 2 || force) { SH.ld = true; reg(host); await hubLoad(force); for (let i = 0; i < 60 && HUBST === 1; i++) await new Promise((r) => setTimeout(r, 400)); SH.ld = false; }
    if (!document.body.contains(host)) return;
    selects(host); paintFiles(host); reg(host);
  }
  function reg(host) {
    const R = host.querySelector("#shR"); if (!R) return;
    if (SH.ld && !subs().length) return (R.innerHTML = '<p class="muted">กำลังอ่านรายการจากชีต…</p>');
    if (typeof HUB !== "undefined" && HUB && HUB.err && !subs().length) return (R.innerHTML = `<p style="color:#C62828">อ่านรายการจากชีตไม่ได้: ${E(HUB.err)}</p>`);
    const rows = subs().slice().reverse().map((s) => { const [tg, tx] = tagOf(s.c.text); return { s, tg: tg || (s.c.kind === "ลิงก์" ? guess(urls(s.c.text).join(" ") + " " + linksOf(s).map((x) => x.u).join(" ")) : s.c.kind === "ไฟล์" ? guess(linksOf(s).map((x) => x.t).join(" ")) : "ข้อความ"), tx, L: linksOf(s), st: stOf(s), iso: isoBE(s.c.t) }; });
    xtMount(R, { id: "shreg", title: "ไฟล์และลิงก์ที่ผู้ร่วมงานส่ง", ph: "ค้นหาผู้ส่ง / ชื่อไฟล์ / งาน / หมายเหตุ", rows, sort0: [],
      cols: [
        ["วันเวลา", (r) => r.iso, "d", (r) => (r.iso ? `<span class="nw">${E(tlTh(r.iso))}</span>` : E(r.s.c.t))],
        ["ผู้ส่ง", (r) => r.s.c.by || "", "t"],
        ["ประเภท", (r) => r.tg, "t", (r) => `<span class="pldtag">${E(r.tg)}</span>`],
        ["ไฟล์ / ลิงก์", (r) => r.L.map((x) => x.t).join(" | "), "t", (r) => (r.L.length ? r.L.map((x) => `<a href="#" class="shln" data-shu="${E(x.u)}">${IC("ext", 12)} ${E(String(x.t).split(SEP).join(" / "))}</a>`).join("") : '<span class="muted">–</span>')],
        ["งาน", (r) => [r.s.c.task, r.s.c.tname].filter(Boolean).join(" "), "t", (r) => (r.s.c.task ? `<b>${E(r.s.c.task)}</b> <small class="muted">${E(String(r.s.c.tname || "").slice(0, 50))}</small>` : '<span class="muted">–</span>')],
        ["หมายเหตุ", (r) => r.tx, "t", (r) => `<small>${E(r.tx.length > 140 ? r.tx.slice(0, 139) + "…" : r.tx)}</small>`],
        ["เครื่องวิเคราะห์", (r) => r.st, "t", (r) => `<span class="badge ${SC[r.st] || ""}">${E(r.st)}</span>`],
      ],
      facets: [["k", "ทุกประเภท", (r) => r.tg], ["b", "ทุกผู้ส่ง", (r) => r.s.c.by || ""], ["s", "ทุกสถานะ", (r) => r.st]],
      note: "รายการจากแท็บ ส่งงาน ของชีตแผนสั่งการ (ส่งจากเว็บ หรือวางในชีตเอง) · กดชื่อไฟล์ = เปิดใน Google Drive (แท็บใหม่) · สถานะเครื่องวิเคราะห์ ณ เวลาที่สร้างเว็บล่าสุด : ไฟล์ที่ส่งจากเว็บถูกดึงเข้าโฟลเดอร์ไฟล์รับจากภายนอก (รอจัดเรียง) ของคดีทุก 30 นาที ; ลิงก์ผู้วิเคราะห์เปิดดู / ดาวน์โหลดเอง",
      onRow: (r, e) => { if (!(e && e.target && e.target.closest && e.target.closest("[data-shu]"))) detail(r); }, xl: "ไฟล์และลิงก์ที่ผู้ร่วมงานส่ง" });
  }
  function detail(r) {
    const s = r.s, d = (typeof DB !== "undefined" && DB.share && DB.share[s.c.sid]) || null;
    openModal(`<div class="shm"><h3>${IC("file", 18)} ${E(r.tg)} <small class="muted">${E(s.c.t)}</small></h3><table class="tbl pldkv"><tbody>
      <tr><th>ผู้ส่ง</th><td>${E(s.c.by || "–")}</td></tr>${s.c.task ? `<tr><th>งาน</th><td><b>${E(s.c.task)}</b> ${E(s.c.tname || "")}</td></tr>` : ""}
      ${r.tx ? `<tr><th>หมายเหตุ</th><td>${E(r.tx)}</td></tr>` : ""}
      <tr><th>ไฟล์ / ลิงก์</th><td>${r.L.length ? r.L.map((x) => `<a href="#" class="shln" data-shu="${E(x.u)}">${IC("ext", 12)} ${E(String(x.t).split(SEP).join(" / "))}</a>`).join("") : "–"}</td></tr>
      <tr><th>เครื่องวิเคราะห์</th><td><span class="badge ${SC[r.st] || ""}">${E(r.st)}</span>${d && d[1] ? `<br><small class="muted">${E(d[1])}${d[2] ? ` · ดึงเมื่อ ${E(d[2])}` : ""}</small>` : ""}</td></tr>
      <tr><th>ช่องทาง</th><td>${E(s.c.ch || "–")} <small class="muted">${E(s.c.sid || "")}</small></td></tr></tbody></table></div>`, "wide");
    const m = document.querySelector(".shm"); if (m) m.onclick = (e) => { const u = e.target.closest("[data-shu]"); if (u) { e.preventDefault(); openU(u.dataset.shu); } };
  }
  const msg = (s) => { SH.msg = s; const m = document.getElementById("shM"); if (m) m.textContent = s; };
  async function send() {
    if (SH.busy) return;
    const host = document.getElementById("shL") ? document.getElementById("shL").closest(".card").parentNode : null; if (!host) return;
    if (!hubBy()) return msg("เลือกชื่อผู้ส่งก่อน");
    for (let i = 0; i < 40 && typeof HUBST !== "undefined" && HUBST === 1; i++) { msg("กำลังอ่านรายการเดิมจากชีต (ตรวจชื่อไฟล์ซ้ำ)…"); await new Promise((r) => setTimeout(r, 400)); }
    const ty = host.querySelector("#shTy").value, task = host.querySelector("#shT").value, note = host.querySelector("#shX").value.trim();
    const U = host.querySelector("#shU").value.split(/\s+/).map((x) => x.trim()).filter(Boolean);
    const bad = U.find((u) => !/^https:\/\//i.test(u)); if (bad) return msg("ลิงก์ต้องขึ้นต้นด้วย https:// — " + bad.slice(0, 60));
    const F = SH.files.filter((x) => x.f.size <= HUB_MAXB && !HUB_BAD.test(x.f.name)), skip = SH.files.length - F.length;
    if (!F.length && !U.length && !note) return msg("ยังไม่มีไฟล์ ลิงก์ หรือข้อความ");
    if (/รหัส|password|pass\s*[:=]/i.test(note) && !confirm("หมายเหตุมีคำว่า รหัส / password — ห้ามส่งรหัสผ่านเปิดไฟล์ทางนี้ ให้แจ้งผู้ดูแลทางช่องทางอื่น\n\nส่งต่อหรือไม่?")) return;
    const seen = new Set(subs().flatMap((s) => ((s.links && s.links.file) || []).map((x) => String(x.t || "").toLowerCase())));
    const dup = F.filter((x) => seen.has(x.n.toLowerCase()));
    if (dup.length && !confirm(`ไฟล์ชื่อนี้มีอยู่ในระบบแล้ว ${dup.length} ไฟล์ (${dup.slice(0, 3).map((x) => x.n).join(", ")}${dup.length > 3 ? " …" : ""})\nให้อัปโหลดเพิ่มเติมหรือไม่?`)) return;
    if (skip && !confirm(`ข้าม ${skip} ไฟล์ที่เกิน 20 MB หรือเป็นไฟล์โปรแกรม — ส่งไฟล์ที่เหลือหรือไม่?`)) return;
    SH.busy = true; host.querySelector("#shGo").disabled = true;
    let n = 0;
    try {
      for (const u of U) { msg(`กำลังส่งลิงก์ ${n + 1}…`); await hubCall("post", { task, url: u, label: `${ty || guess(u)}${note ? " — " + note.slice(0, 80) : ""}`, text: `[${ty || guess(u)}] ${note}`.trim() }); n++; }
      for (let i = 0; i < F.length; i++) { const x = F[i]; msg(`กำลังอัปโหลด ${i + 1}/${F.length} : ${x.n.split(SEP).pop()} (${mb(x.f.size)})`);
        await hubCall("upload", { task, name: x.n, mime: x.f.type || "application/octet-stream", note: `[${ty || guess(x.f.name)}] ${note}`.trim(), b64: await hubB64(x.f) }); n++; SH.files = SH.files.filter((y) => y !== x); paintFiles(host); }
      if (!U.length && !F.length && note) { msg("กำลังส่งข้อความ…"); await hubCall("post", { task, text: `[${ty || "ข้อความ"}] ${note}` }); n++; }
      host.querySelector("#shU").value = ""; host.querySelector("#shX").value = "";
      msg(`ส่งแล้ว ${n} รายการ — บันทึกในแท็บ ส่งงาน ของชีต`); toast(`ส่งแล้ว ${n} รายการ`);
      await load(host, true);
    } catch (e) { msg(`ส่งไม่สำเร็จ (ส่งแล้ว ${n} รายการ): ${e.message || e}`); }
    finally { SH.busy = false; const g = host.querySelector("#shGo"); if (g) g.disabled = false; }
  }
  window.shareMount = mount;

  /* หน้า ลิงก์และแหล่งข้อมูล : การ์ดอยู่บนตารางแหล่งข้อมูล ; เมนู รับ-ส่งไฟล์ ของเว็บที่ไม่มีระบบรับไฟล์ = หน้าเดียวกันแบบเต็ม */
  const db0 = window.pDb;
  if (db0) window.pDb = () => { db0(); const x = document.getElementById("dbX"); if (x && (window.shareOn() || intkOk())) { x.insertAdjacentHTML("beforebegin", '<div id="dbShare"></div>'); mount(document.getElementById("dbShare")); } };
  const ik0 = window.pIntk;
  window.pIntk = () => { if (!intkOk() && window.shareOn()) { $("#main").innerHTML = '<div id="dbShare"></div>'; mount(document.getElementById("dbShare"), 1); } else if (ik0) ik0(); };

  const st = document.createElement("style");
  st.textContent = `.shc .ik-drop{padding:16px 12px 12px}.shg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px;margin-top:10px}.shg .srcf{display:flex;flex-direction:column;gap:3px;min-width:0}.shg .srcf>span{font-size:12.5px;color:var(--mut)}.shg select,.shg textarea{width:100%;min-width:0}.shg .shw{grid-column:1/-1}
.shfl{display:flex;flex-direction:column;gap:4px;margin-top:10px;max-height:260px;overflow:auto}.shfi{display:flex;align-items:center;gap:8px;padding:5px 8px;border:1px solid var(--line);border-radius:8px;min-width:0}.shfi.bad{border-color:#E57373;background:rgba(229,115,115,.07)}
.shfn{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.shfi small{flex:none}.shw1{color:#C62828;font-size:12px;flex:none}.shw2{color:#B26A00;font-size:12px;flex:none}.shfs{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:12.5px}
.shln{display:inline-flex;align-items:center;gap:3px;margin:1px 8px 1px 0;word-break:break-all}.shmini{display:flex;align-items:center;gap:10px}.shmini>span:nth-child(2){flex:1;display:flex;flex-direction:column}.shmi{display:inline-flex;width:36px;height:36px;border-radius:10px;align-items:center;justify-content:center;background:rgba(0,38,77,.08);color:var(--navy)}
.shm h3{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
@media (max-width:760px){.shg{grid-template-columns:1fr}.shfi small{display:none}.shmini{flex-wrap:wrap}}`;
  document.head.appendChild(st);
})();
