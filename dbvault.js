/* dbvault.js — ศูนย์รวมฐานข้อมูลคดีรุ่น 2 แท็บ (เฉพาะ perOn() — ไม่กระทบเว็บหลัก)
   1) แท็บ "คลังข้อมูลคดี" : รวมทุกแหล่งไว้เป็นถังเดียวแต่แยกหมวดชัดเจน (Google Sheet · ถังข้อมูล OneDrive/Drive · ไฟล์คำให้การ/เอกสารคดี · เพจ Facebook · ข่าวสาร · ไฟล์ที่ทีมอัปโหลด) ไม่มีกล่องอัปโหลดซ้ำซ้อน
   2) แท็บ "อัปโหลดไฟล์ / ลิงก์" : จุดอัปโหลดเพียงหน้าเดียว โยนไฟล์/โฟลเดอร์/ลิงก์อะไรก็ได้ → ระบบ/AI วิเคราะห์อัตโนมัติว่าจะเก็บไปแสดงหน้าไหนในเว็บ (หน้าคำให้การ / หน้าแผนงานพร้อมอัปเดตสถานะ / งานบัญชี STM / Facebook-ข่าวสาร / คลังเอกสารคดี) และเก็บโดยใคร
   ห้ามเขียนชื่อบุคคล / คดี / ลิงก์ / รหัสใด ๆ ในไฟล์นี้ (deploy_site.sh ตรวจ) */
(() => {
  "use strict";
  const ON = () => typeof perOn === "function" && perOn();
  const E = (s) => esc(String(s == null ? "" : s));
  const cut = (s, n) => { const t = String(s || "").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
  const mb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
  const SEP = "／", MAXP = 150, SYS = /^(desktop\.ini|thumbs\.db|\.ds_store|~\$.*|\..*)$/i;
  const openU = (u) => { if (/^https?:\/\//i.test(u)) window.open(u, "_blank", "noopener,noreferrer"); };

  const CATS = [
    ["all", "ทั้งหมด", "📚", "#00264D"],
    ["sheet", "Google Sheet & ชีตงาน", "📊", "#0F9D58"],
    ["drive", "โฟลเดอร์ & ถังข้อมูล", "☁️", "#0078D4"],
    ["doc", "คำให้การ & เอกสารคดี", "📄", "#15803D"],
    ["fb", "เพจ Facebook & โซเชียล", "📘", "#1877F2"],
    ["news", "ข่าวสาร & แหล่งข่าว", "📰", "#D97706"],
    ["team", "ไฟล์/ลิงก์ที่ทีมอัปโหลด", "📥", "#6E4CE6"]
  ];
  const CAT_M = Object.fromEntries(CATS.map((c) => [c[0], c]));

  const DESTS = [
    ["wit", "📝", "หน้าคำให้การ", "ไฟล์คำให้การที่สอบแล้ว · AI ย่อสรุป & สร้างคำถามพาดพิงทั้งทีม", "#15803D", "บันทึกคำให้การ"],
    ["plan", "📋", "หน้าแผนงาน (อัปเดตสถานะ)", "หลักฐาน/เอกสารตามงาน Txx · อัปเดตสถานะลงชีตอัตโนมัติ", "#1D4ED8", "ส่งงานตามแผน"],
    ["stm", "🏦", "งานบัญชี / Statement", "Statement ธนาคาร · หมายเรียก · KYC · ตาราง Excel", "#0F766E", "statement ธนาคาร"],
    ["social", "📘", "Facebook / ข่าวสาร", "ลิงก์เพจ Facebook · โพสต์ · คลิป · ลิงก์ข่าวสาร", "#1877F2", "ลิงก์ข่าว/โซเชียล"],
    ["vault", "📁", "คลังเอกสารคดีทั่วไป", "รายงานสืบสวน · ลิงก์ Drive / OneDrive / Sheet · ภาพถ่าย", "#6E4CE6", "เอกสารคดีทั่วไป"]
  ];
  const DEST_M = Object.fromEntries(DESTS.map((d) => [d[0], d]));

  const VS = {
    tab: "vault",   /* "vault" | "upload" | "legacy" */
    cat: "all",
    view: "table",  /* "table" | "grid" */
    q: "",
    ld: 0,
    files: [],
    urls: "",
    note: "",
    dest: "vault",
    task: "",
    newSt: "",
    whoWit: "",
    aiRes: null,
    busy: false,
    msg: ""
  };

  /* ---------- จำแนกหมวดหมู่อัตโนมัติสำหรับคลังข้อมูล ---------- */
  function classifySrc(x) {
    const u = String(x.url || ""), nm = String(x.name || ""), k = String(x.kind || "");
    if (/facebook\.com|fb\.watch|instagram\.com|tiktok\.com|youtu\.?be|x\.com|twitter\.com/i.test(u) || /facebook|เพจ/i.test(nm)) return "fb";
    if (/news\.google\.com|ข่าว/i.test(u + " " + nm)) return "news";
    if (k === "sheet" || k === "script" || /docs\.google\.com\/spreadsheets|script\.google\.com/i.test(u)) return "sheet";
    if (/คำให้การ|เอกสารคดี|รายงานสืบสวน/i.test(nm) && !/โฟลเดอร์/.test(nm)) return "doc";
    if (k === "folder" || /drive\.google\.com|1drv\.ms|onedrive|sharepoint|canva\.com/i.test(u) || /โฟลเดอร์|ถังข้อมูล|สไลด์/i.test(nm)) return "drive";
    return "drive";
  }

  function classifySub(s) {
    const tx = String((s && s.c && s.c.text) || ""), L = ((s && s.links && s.links.file) || []);
    const all = `${tx} ${L.map((x) => x.t + " " + x.u).join(" ")}`;
    if (/คำให้การ|#WITLIVE|ส\s*๕๖|ส\.?\s*56/i.test(all)) return "doc";
    if (/facebook\.com|fb\.watch|tiktok\.com|youtu\.?be|x\.com|โซเชียล/i.test(all)) return "fb";
    if (/news\.google|ข่าวสาร|ลิงก์ข่าว/i.test(all)) return "news";
    if (/docs\.google\.com\/spreadsheets|Google Sheet/i.test(all)) return "sheet";
    if (/drive\.google\.com\/drive\/folders|1drv\.ms|onedrive|sharepoint/i.test(all)) return "drive";
    if (/รายงานสืบสวน|เอกสารคดี/i.test(all)) return "doc";
    return "team";
  }

  function cleanSubText(tx) {
    return String(tx || "").replace(/#WITLIVE:[\s\S]*$/m, "").replace(/^\[[^\]]{2,45}\]\s*/, "").trim();
  }

  /* ---------- ผลตรวจรอบเช้าของแต่ละแหล่ง (DB.vault ; vault_daily.py) ---------- */
  const VR = (k) => (DB.vault && DB.vault.rows && DB.vault.rows[k]) || null;
  const vTxt = (k) => { const r = VR(k); return !r ? "" : !r.ok ? `ตรวจไม่ได้ : ${r.err || ""}` : r.t ? `ใหม่รอบล่าสุด : ${r.t}` : "ตรวจแล้ว ไม่มีของใหม่"; };
  function vaultBar() {
    const V = DB.vault; if (!V || !V.rows) return "";
    const R = Object.values(V.rows), ch = R.filter((r) => r.t).length, w = V.rows.wdrv || {}, wait = (w.wait || []).map((x) => x[0]), bad = V.bad || [];
    return `<div class="card dv-vb" style="display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;padding:10px 14px;margin:0 0 10px;font-size:14px"><b>ตรวจ ${fmt0(R.length)} แหล่ง · ${E(V.at)} น.</b><span>เปลี่ยน ${fmt0(ch)} แหล่ง</span><span>คำให้การใหม่ : <b>${(w.ppl || []).length ? E(w.ppl.join(" · ")) : "ไม่มี"}</b></span>${wait.length ? `<span>มาพบแล้วแต่ยังไม่มีไฟล์ : <b>${E(wait.join(" · "))}</b></span>` : ""}${bad.length ? `<span style="color:#B3261E">ตรวจไม่ได้ : <b>${E(bad.join(" · "))}</b></span>` : ""}</div>`;
  }

  /* ---------- รวบรวมรายการทั้งหมดเข้าถังเดียว (ไม่ซ้ำซ้อน) ---------- */
  function buildVaultItems() {
    const out = [], seenU = new Set();
    const normU = (u) => String(u || "").trim().replace(/\/+$/, "");

    /* 1) โฟลเดอร์คำให้การ Google Drive + โฟลเดอร์หลักคดี */
    const wdrv = (DB.wit && DB.wit.drive) || null;
    if (wdrv && wdrv.url) {
      seenU.add(normU(wdrv.url));
      out.push({
        id: "wdrv", cat: "drive", subcat: "Google Drive · คำให้การ", icon: "📁",
        title: `โฟลเดอร์เก็บคำให้การของคดี (${wdrv.name || "03 คำให้การที่สอบแล้ว"})`,
        desc: `วางไฟล์คำให้การที่สอบแล้วที่นี่ ระบบตรวจซิงก์อัตโนมัติทุก 5 นาที (และรอบเช้า 07:00 น.) · คงข้อมูลต้นฉบับครบถ้วน${vTxt("wdrv") ? ` · ${vTxt("wdrv")}` : ""}${wdrv.synced_at ? ` · ตรวจล่าสุด ${wdrv.synced_at} (${fmt0(wdrv.count || 0)} ไฟล์)` : ""}`,
        by: "ระบบอัตโนมัติ", at: wdrv.synced_at || "", url: wdrv.url, kind: "wdrv"
      });
    }
    if (typeof HUB !== "undefined" && HUB && HUB.root && !seenU.has(normU(HUB.root))) {
      seenU.add(normU(HUB.root));
      out.push({
        id: "hroot", cat: "drive", subcat: "Google Drive · โฟลเดอร์หลัก", icon: "☁️",
        title: "โฟลเดอร์ไฟล์งานหลักของคดี (Google Drive)",
        desc: ["โฟลเดอร์รวมไฟล์งานทีม เอกสารตัวอย่าง ไฟล์งานตามรหัส Txx และไฟล์ส่งทั่วไป", vTxt("hroot")].filter(Boolean).join(" · "),
        by: "ระบบแผนงาน", at: HUB.at || "", url: HUB.root, kind: "url"
      });
    }

    /* 2) เอกสารคดีในระบบ (DB.docs — อ่านในเว็บและย่อคำให้การได้ทันที) */
    const docs = window.docItems ? docItems() : ((DB.docs && DB.docs.items) || []);
    docs.forEach((d) => {
      const catLbl = ((DB.docs && DB.docs.cats) || []).find((c) => c[0] === d.cat);
      const isWit = d.cat === "wit";
      const isOth = d.cat === "oth";
      out.push({
        id: "doc:" + d.id, cat: "doc", subcat: catLbl ? catLbl[1].split(" (")[0] : "เอกสารคดี", icon: isWit ? "📝" : isOth ? "📑" : "📄",
        title: d.name,
        desc: `${fmt0(d.ch || 0)} ตัวอักษร${d.mt ? ` · วันที่ไฟล์ ${dTh(d.mt.slice(0, 10))}` : ""}`,
        by: "คลังเอกสารคดี", at: d.mt ? d.mt.slice(0, 10) : "", docId: d.id, docObj: d, isWit, kind: "doc",
        hayExtra: (window.docTextOf && docTextOf(d.id)) || ""
      });
    });

    /* 3) แหล่งข้อมูลจาก DB.src (Google Sheet / OneDrive / โฟลเดอร์ / สคริปต์) */
    ((DB.src && DB.src.items) || []).forEach((x) => {
      if (x.url && seenU.has(normU(x.url))) return;
      if (x.url) seenU.add(normU(x.url));
      const cat = classifySrc(x);
      const pv = window.srcPv ? srcPv(x) : { l: x.kind || "แหล่งข้อมูล" };
      const st = x.st || {};
      const vr = VR(x.id), stTxt = vr ? vTxt(x.id) + (vr.note ? ` (${vr.note})` : "") : st.err ? `ตรวจไม่ได้: ${cut(st.err, 50)}` : st.ok ? `เชื่อมโยงปกติ · ล่าสุด ${st.ok}` : "";
      out.push({
        id: "src:" + x.id, cat, subcat: pv.l, icon: cat === "sheet" ? "📊" : cat === "fb" ? "📘" : cat === "news" ? "📰" : "☁️",
        title: x.name || x.url || "แหล่งข้อมูล",
        desc: [x.note, stTxt].filter(Boolean).join(" · "),
        by: x.sys ? "แหล่งข้อมูลระบบ" : "เพิ่มโดยทีม", at: (vr && vr.at) || st.checked || "", url: x.url || "", kind: "src", raw: x
      });
    });

    /* 4) แหล่งข่าวและเพจ Facebook จาก DB.plan.news.sources */
    const nSrc = (DB.plan && DB.plan.news && DB.plan.news.sources) || [];
    nSrc.forEach((x, idx) => {
      if (x.url && seenU.has(normU(x.url))) return;
      if (x.url) seenU.add(normU(x.url));
      const isFb = x.via === "Facebook" || /facebook\.com/i.test(x.url || "");
      out.push({
        id: "nsrc:" + idx, cat: isFb ? "fb" : "news", subcat: isFb ? "เพจ Facebook (ติดตามอัตโนมัติ)" : "Google News (ติดตามอัตโนมัติ)",
        icon: isFb ? "📘" : "📰",
        title: String(x.name || "").replace(/^Google News\s*:\s*/i, ""),
        desc: isFb ? "ตรวจโพสต์และความเคลื่อนไหวอัตโนมัติทุกเช้า" : "คำค้นติดตามข่าวคดีอัตโนมัติทุกเช้า",
        by: "ระบบตรวจข่าวอัตโนมัติ", at: (DB.plan.news.auto && DB.plan.news.auto.at) || "", url: x.url || "", kind: "url"
      });
    });

    /* 5) ไฟล์ / ลิงก์ที่ทีมอัปโหลดเข้ามา (HUB.subs) */
    const subs = (typeof HUB !== "undefined" && HUB && Array.isArray(HUB.subs)) ? HUB.subs.slice().reverse() : [];
    subs.forEach((s, idx) => {
      const L = ((s.links && s.links.file) || []).filter((x) => /^https?:\/\//i.test(x.u));
      const tx = cleanSubText(s.c && s.c.text);
      const tagM = String((s.c && s.c.text) || "").match(/^\[([^\]]{2,45})\]/);
      const subCat = classifySub(s);
      const title = L.length ? L.map((x) => String(x.t || "").split(SEP).join(" / ")).join(", ") : cut(tx, 90) || "รายการส่งข้อมูล";
      const dSt = (DB.share && s.c && DB.share[s.c.sid]) || null;
      const anaSt = dSt ? (dSt[0] === "in" ? "เข้าเครื่องวิเคราะห์แล้ว" : dSt[0] === "mv" ? "จัดเรียงเข้าคดีแล้ว" : "ดึงไม่สำเร็จ") : (s.c && s.c.kind === "ไฟล์" ? "อยู่บน Drive · รอดึงรอบ 30 นาที" : "บันทึกในชีตกลางแล้ว");
      out.push({
        id: "sub:" + ((s.c && s.c.sid) || idx),
        cat: "team",
        alsoCat: subCat !== "team" ? subCat : "",
        subcat: (tagM ? tagM[1] : (s.c && s.c.kind) || "อัปโหลดจากทีม") + (s.c && s.c.task ? ` · งาน ${s.c.task}` : ""),
        icon: subCat === "doc" ? "📝" : subCat === "fb" ? "📘" : subCat === "news" ? "📰" : subCat === "sheet" ? "📊" : "📥",
        title,
        desc: [tx, anaSt].filter(Boolean).join(" · "),
        by: (s.c && s.c.by) || "ทีมงาน",
        at: (s.c && s.c.t) || "",
        url: L[0] ? L[0].u : "",
        links: L,
        task: (s.c && s.c.task) || "",
        kind: "sub",
        raw: s
      });
    });

    return out;
  }

  /* ---------- วิเคราะห์อัตโนมัติ (Heuristic + AI) ว่าไฟล์/ลิงก์ควรเก็บจุดไหนของเว็บ ---------- */
  function heurRoute(files, urls, note) {
    const names = files.map((x) => x.n.split(SEP).join(" / ")).join(" ");
    const blob = `${names} ${urls.join(" ")} ${note}`.trim();
    let dest = "vault", reason = "เก็บเข้าคลังเอกสารและแหล่งข้อมูลคดี", catLbl = "เอกสารคดีทั่วไป", task = "", newSt = "", whoWit = "";
    if (/คำให้การ|ส\s*๕๖|ส\.?\s*56|สอบปากคำ|ถ้อยคำ/i.test(blob)) {
      dest = "wit"; catLbl = "บันทึกคำให้การ"; reason = "ตรวจพบว่าเป็นบันทึกคำให้การ — แนะนำเก็บเข้าหน้าคำให้การ พร้อมย่อสรุปและสร้างคำถามพาดพิงผู้เกี่ยวข้องรายอื่น";
    } else if (/statement|\bstm\b|เดินบัญชี|เคลื่อนไหว|kyc|หมายเรียก.*ธนาคาร|เปิดบัญชี|\.(xlsx?|csv)\b/i.test(blob)) {
      dest = "stm"; catLbl = /kyc|หมายเรียก/i.test(blob) ? "หมายเรียก / KYC / เอกสารธนาคาร" : "statement ธนาคาร";
      reason = "ตรวจพบว่าเป็นเอกสารทางการเงิน / Statement / ตารางข้อมูลบัญชี";
    } else if (/facebook\.com|fb\.watch|tiktok\.com|youtu\.?be|x\.com|twitter\.com|news\.google|ข่าว|โพสต์|คลิป/i.test(blob)) {
      dest = "social"; catLbl = /facebook|fb\.watch/i.test(blob) ? "เพจ Facebook / โซเชียล" : "ลิงก์ข่าวสาร";
      reason = "ตรวจพบว่าเป็นลิงก์โซเชียลมีเดียหรือข่าวสาร — เก็บเข้าหมวด Facebook / ข่าวสารในคลังข้อมูล";
    }
    /* จับคู่งานในแผนงานถ้ามีรหัส Txx หรือคำตรงกับงาน */
    const T = (typeof PLD !== "undefined" && PLD && PLD.plan && PLD.plan.tasks) ? PLD.plan.tasks.filter((t) => t.status !== "ไม่ต้องดำเนินการ") : [];
    const mId = blob.match(/\b(T\d{2,3})\b/i);
    if (mId && T.some((t) => t.id.toUpperCase() === mId[1].toUpperCase())) {
      task = mId[1].toUpperCase();
      if (dest === "vault") { dest = "plan"; catLbl = "ส่งงานตามแผน"; reason = `พบรหัสงาน ${task} — แนะนำผูกกับหน้าแผนงานและอัปเดตสถานะอัตโนมัติ`; }
    } else if (dest === "vault" && T.length && blob.length >= 6) {
      const toks = blob.toLowerCase().replace(/[^\u0E00-\u0E7Fa-z0-9]+/gi, " ").split(/\s+/).filter((w) => w.length >= 4);
      let best = null, bsc = 0;
      T.forEach((t) => {
        const hay = `${t.id} ${t.task} ${t.deliver} ${t.phase}`.toLowerCase();
        let sc = 0; toks.forEach((w) => { if (hay.includes(w)) sc += 2; });
        if (!pldEnd(t)) sc += 0.5;
        if (sc > bsc) { bsc = sc; best = t; }
      });
      if (best && bsc >= 4) { task = best.id; dest = "plan"; reason = `คำสำคัญตรงกับงาน ${best.id} (${cut(best.task, 45)})`; }
    }
    if (task) {
      newSt = /เสร็จ|ครบแล้ว|เรียบร้อย|ได้แล้ว|สอบแล้ว|ผลตรวจ/.test(blob) ? "เสร็จสิ้น" : /รอตอบ|ส่งหนังสือ|ออกหมาย/.test(blob) ? "รอเอกสารตอบกลับ" : "กำลังดำเนินการ";
    }
    return {
      mode: "heuristic",
      dest, catLbl, task, newSt, whoWit,
      summary: cut(note || names || urls[0] || "รายการนำเข้าใหม่", 180),
      reason
    };
  }

  async function aiRouteAnalyze(files, urls, note, onStep) {
    if (!window.aiCore || !aiCore.ready()) return heurRoute(files, urls, note);
    const T = (typeof PLD !== "undefined" && PLD && PLD.plan && PLD.plan.tasks) ? PLD.plan.tasks.filter((t) => t.status !== "ไม่ต้องดำเนินการ") : [];
    const sts = typeof pldStL === "function" ? pldStL(typeof HUB !== "undefined" && HUB && HUB.status) : ["รอดำเนินการ", "กำลังดำเนินการ", "รอเอกสารตอบกลับ", "เสร็จสิ้น"];
    const snips = [], imgs = [];
    let chars = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i].f, nm = files[i].n.split(SEP).join(" / ");
      if (onStep) onStep(`กำลังอ่านไฟล์ ${i + 1}/${files.length}: ${nm}…`);
      if (window.docRead && /\.(docx|txt|md|csv|tsv|json|log)$/i.test(f.name)) {
        try {
          const r = await docRead(f);
          const red = String(r.text || "");
          const cap = Math.min(5000, Math.max(0, 14000 - chars));
          if (cap > 0 && red) { chars += Math.min(cap, red.length); snips.push(`### ไฟล์: ${nm}\n${red.slice(0, cap)}`); }
          else snips.push(`### ไฟล์: ${nm} (${mb(f.size)})`);
        } catch (e) { snips.push(`### ไฟล์: ${nm}`); }
      } else if (/^image\/(jpeg|png|webp|gif)$/i.test(f.type) && f.size <= 1500000 && imgs.length < 2 && typeof hubB64 === "function") {
        try { imgs.push({ type: "image", source: { type: "base64", media_type: f.type, data: await hubB64(f) } }); snips.push(`### ภาพ: ${nm}`); }
        catch (e) { snips.push(`### ภาพ: ${nm}`); }
      } else {
        snips.push(`### ไฟล์: ${nm} (${mb(f.size)})`);
      }
    }
    const sys = `คุณคือระบบจัดเก็บและคัดแยกข้อมูลอัตโนมัติของเว็บแอพสืบสวนสอบสวน
หน้าที่: วิเคราะห์ไฟล์/ลิงก์/ข้อความที่ผู้ใช้โยนเข้ามา แล้วตัดสินใจว่าควรจัดเก็บไปแสดงที่หน้าไหนในเว็บแอพ และสรุปสาระสำคัญ
ปลายทาง (dest) มี 5 ค่าให้เลือก 1 ค่าที่เหมาะสมที่สุด:
- "wit": ไฟล์บันทึกคำให้การที่สอบปากคำแล้ว (เพื่อแสดงหน้าคำให้การ ย่อสรุป และสร้างคำถามพาดพิงผู้เกี่ยวข้องรายอื่น)
- "plan": หลักฐาน/เอกสารส่งมอบที่ตรงกับงานในแผนงาน (เพื่อผูกกับรหัสงาน Txx และอัปเดตสถานะในชีต)
- "stm": Statement ธนาคาร / หมายเรียกธนาคาร / KYC / ตารางเดินบัญชี Excel
- "social": ลิงก์เพจ Facebook / โพสต์โซเชียล / คลิปวิดีโอ / ลิงก์ข่าวสาร
- "vault": รายงานสืบสวน / ลิงก์ Google Sheet / Google Drive / OneDrive / เอกสารทั่วไป
ตอบเป็น JSON Object เท่านั้น:
{
  "dest": "wit | plan | stm | social | vault",
  "summary": "สรุปสั้น 1-2 ประโยคว่าไฟล์/ลิงก์นี้คือเรื่องอะไร",
  "reason": "เหตุผลสั้นๆ ที่แนะนำให้เก็บไว้ที่ปลายทางนี้",
  "catLbl": "ป้ายหมวดสั้นๆ เช่น บันทึกคำให้การ / statement ธนาคาร / เพจ Facebook / รายงานสืบสวน",
  "task": "รหัสงานที่ตรงที่สุด เช่น T07 (หรือค่าว่างถ้าไม่ตรงงานใด)",
  "newSt": "สถานะใหม่จากรายการ ${sts.join(" | ")} (เฉพาะเมื่อมี task ที่ตรงกัน)",
  "whoWit": "ชื่อ-สกุลผู้ให้ถ้อยคำ (เฉพาะเมื่อ dest เป็น wit)"
}`;
    const uTxt = [
      urls.length ? `ลิงก์ที่วาง:\n${urls.join("\n")}` : "",
      note ? `หมายเหตุจากผู้ส่ง:\n${note}` : "",
      snips.length ? `ไฟล์และเนื้อหา:\n${snips.join("\n\n")}` : "",
      `รายการงานในแผนงาน:\n${JSON.stringify(T.map((t) => ({ id: t.id, task: t.task, deliver: t.deliver, status: t.status })))}`
    ].filter(Boolean).join("\n\n");
    if (onStep) onStep("กำลังให้ AI วิเคราะห์เนื้อหาและเลือกปลายทางจัดเก็บ…");
    try {
      const resp = await aiCore.post({ max_tokens: 1200, system: sys, messages: [{ role: "user", content: imgs.concat([{ type: "text", text: uTxt }]) }] });
      const raw = (resp && resp.content || []).filter((x) => x.type === "text").map((x) => x.text).join("\n").trim();
      const s0 = raw.indexOf("{"), s1 = raw.lastIndexOf("}");
      if (s0 < 0 || s1 <= s0) throw new Error("AI ไม่ได้คืนค่า JSON");
      const j = JSON.parse(raw.slice(s0, s1 + 1));
      const dest = DEST_M[j.dest] ? j.dest : "vault";
      const task = T.some((t) => t.id === j.task) ? j.task : "";
      const newSt = task && sts.includes(j.newSt) ? j.newSt : (task ? "กำลังดำเนินการ" : "");
      return {
        mode: "ai", dest,
        summary: String(j.summary || "").trim() || "วิเคราะห์ข้อมูลสำเร็จ",
        reason: String(j.reason || "").trim(),
        catLbl: String(j.catLbl || DEST_M[dest][5]).trim(),
        task, newSt,
        whoWit: String(j.whoWit || "").trim()
      };
    } catch (e) {
      const fb = heurRoute(files, urls, note);
      fb.aiErr = e.message || String(e);
      return fb;
    }
  }

  /* ---------- ช่วยอ่านโฟลเดอร์ที่ลากวาง ---------- */
  async function walkEntries(ents) {
    const out = [];
    const w = async (e) => {
      if (!e) return;
      if (e.isFile) { const f = await new Promise((ok, no) => e.file(ok, no)).catch(() => null); if (f) out.push([f, (e.fullPath || f.name).replace(/^\/+/, "")]); return; }
      if (e.isDirectory) { const rd = e.createReader(); for (;;) { const L = await new Promise((ok, no) => rd.readEntries(ok, no)).catch(() => []); if (!L.length) break; for (const c of L) await w(c); } }
    };
    for (const e of ents) await w(e);
    return out;
  }
  const cleanRel = (rel) => {
    const p = String(rel || "").split(/[\\/]+/).filter((x) => x && x !== "." && x !== "..").map((x) => x.replace(/[:*?"<>|#%／]/g, "_"));
    let n = p.join(SEP);
    while (n.length > MAXP && p.length > 1) { p.shift(); n = p.join(SEP); }
    return n.length > MAXP ? n.slice(0, MAXP - 12) + "…" + n.slice(-11) : n;
  };

  /* ---------- เรนเดอร์หน้า 2 แท็บ (คลังข้อมูลคดี + ศูนย์อัปโหลดเดียว) ---------- */
  function renderHub() {
    if (window.navSubSync) setTimeout(navSubSync, 0);                    // แท็บย่อยใต้เมนูซ้ายตรงกับแท็บในหน้า
    const m = $("#main");
    if (!m) return;

    /* โหลด HUB.subs และเนื้อหาเอกสาร docLoad เบื้องหลังครั้งแรก */
    if (!VS.ld) {
      VS.ld = 1;
      Promise.all([
        (typeof HUBST !== "undefined" && HUBST === 0 && typeof hubLoad === "function") ? hubLoad().catch(() => { }) : Promise.resolve(),
        (window.docLoad && DB.docs && (DB.docs.items || []).length) ? docLoad().catch(() => { }) : Promise.resolve()
      ]).finally(() => { if (typeof TAB !== "undefined" && TAB === "db") renderHub(); });
    }

    const ALL = buildVaultItems();
    const nTeam = ALL.filter((x) => x.cat === "team").length;

    const head = `<div class="nh-head dv-head">
      <div class="nh-htop">
        <div class="nh-htx">
          <span class="nh-eb">ฐานข้อมูลคดี (ถังเดียวแยกหมวด · จุดอัปโหลดเดียว)</span>
          <h1>${IC("db", 22)} คลังข้อมูลคดี &amp; ศูนย์อัปโหลด</h1>
        </div>
        <div class="nh-hact">
          ${window.linkUpdate ? `<button type="button" class="nh-btn" data-dv="sync">${IC("sync", 15)} อัปเดตข้อมูล</button>` : ""}
          ${VS.tab !== "upload" ? `<button type="button" class="nh-btn pr" data-dvt="upload">${IC("upload", 15)} อัปโหลดไฟล์ / ลิงก์</button>` : `<button type="button" class="nh-btn" data-dvt="vault">📚 กลับคลังข้อมูลคดี</button>`}
        </div>
      </div>
      <div class="dv-tabs" role="tablist">
        <button type="button" role="tab" class="${VS.tab === "vault" ? "on" : ""}" data-dvt="vault">📚 คลังข้อมูล &amp; แหล่งข้อมูลคดี <em>${fmt0(ALL.length)}</em></button>
        <button type="button" role="tab" class="${VS.tab === "upload" ? "on" : ""}" data-dvt="upload">📤 อัปโหลดไฟล์ / ลิงก์ (จุดเดียวจบ)${VS.files.length ? ` <em>${VS.files.length} ไฟล์รอส่ง</em>` : nTeam ? ` <em>ส่งแล้ว ${fmt0(nTeam)}</em>` : ""}</button>
      </div>
    </div>`;

    if (VS.tab === "legacy" && typeof (window._nhSrcDb || window._dvOrigDb) === "function") {
      (window._nhSrcDb || window._dvOrigDb)();
      const dup = document.getElementById("dbShare");
      if (dup) dup.remove();
      m.insertAdjacentHTML("afterbegin", `${head}<div class="nh-subbar"><button type="button" class="btn o sm" data-dvt="vault">${IC("back", 14)} กลับคลังข้อมูลแบบแยกหมวด</button><span class="muted">โหมดตั้งค่าตารางแหล่งข้อมูลระบบ (ตั้งเวลาตรวจ / เพิ่ม-ลบแหล่งข้อมูลเครื่องวิเคราะห์)</span></div>`);
      wireHeader(m);
      return;
    }

    if (VS.tab === "upload") {
      m.innerHTML = head + renderUploadTab(ALL.filter((x) => x.cat === "team"));
      wireHeader(m);
      wireUpload(m);
      return;
    }

    m.innerHTML = head + renderVaultTab(ALL);
    wireHeader(m);
    wireVault(m, ALL);
  }

  function renderVaultTab(ALL) {
    const cnt = (k) => k === "all" ? ALL.length : ALL.filter((x) => x.cat === k || x.alsoCat === k).length;
    const q = VS.q.trim().toLowerCase();
    const filtered = ALL.filter((x) => {
      if (VS.cat !== "all" && x.cat !== VS.cat && x.alsoCat !== VS.cat) return false;
      if (!q) return true;
      const hay = `${x.title} ${x.subcat} ${x.desc} ${x.by} ${x.url || ""} ${x.hayExtra || ""}`.toLowerCase();
      return q.split(/\s+/).every((w) => hay.includes(w));
    });

    const pills = CATS.map(([k, lb, ic, col]) => {
      const n = cnt(k);
      return `<button type="button" class="dv-pill${VS.cat === k ? " on" : ""}" data-dvc="${k}" style="--c:${col}"><span>${ic} ${lb}</span><b>${fmt0(n)}</b></button>`;
    }).join("");

    const actHtml = (x) => {
      const actions = [];
      if (x.kind === "doc") {
        actions.push(`<button type="button" class="btn sm" data-dopen="${E(x.docId)}">📖 อ่านในเว็บ</button>`);
        if (x.isWit && window.witLiveSummarizeDoc) actions.push(`<button type="button" class="chip sm" data-dvsum="${E(x.docId)}" style="background:#eef2ff;color:#3730a3;border-color:#c7d2fe;font-weight:700">✨ ย่อคำให้การ</button>`);
      } else if (x.url) {
        actions.push(`<a class="btn sm" href="${E(x.url)}" target="_blank" rel="noopener">${IC("ext", 13)} เปิดลิงก์</a>`);
        actions.push(`<button type="button" class="chip sm" data-dvcp="${E(x.url)}" title="คัดลอกลิงก์">${IC("copy", 13)}</button>`);
      }
      if (x.task && typeof pldOpen === "function") actions.push(`<button type="button" class="chip sm" data-dvtk="${E(x.task)}">งาน ${E(x.task)}</button>`);
      return actions.join("");
    };

    const bodyHtml = !filtered.length
      ? `<div class="card muted" style="text-align:center;padding:34px">ไม่พบรายการในหมวดนี้ — กดปุ่ม <b>📤 อัปโหลดไฟล์ / ลิงก์</b> เพื่อนำเข้าข้อมูลใหม่ได้เลย</div>`
      : VS.view === "grid"
        ? `<div class="dv-grid">${filtered.map((x) => {
            const cm = CAT_M[x.cat] || CAT_M.all;
            return `<article class="dv-card" style="--c:${cm[3]}">
              <div class="dv-ctop">
                <span class="dv-cic">${x.icon}</span>
                <div class="dv-cttl"><b>${E(x.title)}</b><span class="dv-ctag">${E(x.subcat)}</span></div>
              </div>
              ${x.desc ? `<p class="dv-cdesc">${E(cut(x.desc, 170))}</p>` : ""}
              <div class="dv-cfoot">
                <small class="muted">เก็บโดย: <b>${E(x.by || "ระบบ")}</b>${x.at ? ` · ${E(x.at)}` : ""}</small>
                <div class="dv-cact">${actHtml(x)}</div>
              </div>
            </article>`;
          }).join("")}</div>`
        : `<div class="card dv-twrap">
            <div class="dv-tmeta">แสดง <b>${fmt0(filtered.length)}</b> รายการ${VS.cat !== "all" ? ` · หมวด ${(CAT_M[VS.cat] || [""])[1]}` : ""}${q ? ` · คำค้น “${E(VS.q.trim())}”` : ""}</div>
            <div class="dv-tscroll">
              <table class="dv-tbl">
                <thead>
                  <tr>
                    <th style="width:44px;text-align:center">#</th>
                    <th style="width:170px">หมวดหมู่ / ประเภท</th>
                    <th>ชื่อไฟล์ / แหล่งข้อมูล / รายละเอียด</th>
                    <th style="width:155px">เก็บโดย / แหล่งที่มา</th>
                    <th style="width:125px">วันที่ / สถานะ</th>
                    <th style="width:210px;text-align:right">การดำเนินการ</th>
                  </tr>
                </thead>
                <tbody>${filtered.map((x, idx) => {
                  const cm = CAT_M[x.cat] || CAT_M.all;
                  const ttlEl = x.kind === "doc"
                    ? `<button type="button" class="dv-tlink" data-dopen="${E(x.docId)}">${E(x.title)}</button>`
                    : x.url
                      ? `<a class="dv-tlink" href="${E(x.url)}" target="_blank" rel="noopener">${E(x.title)}</a>`
                      : `<b>${E(x.title)}</b>`;
                  return `<tr style="--c:${cm[3]}">
                    <td class="dv-tnum">${idx + 1}</td>
                    <td><span class="dv-tbadge">${x.icon} ${E(x.subcat)}</span></td>
                    <td class="dv-tmain">${ttlEl}${x.desc ? `<div class="dv-tdesc">${E(cut(x.desc, 190))}</div>` : ""}</td>
                    <td class="dv-tby"><b>${E(x.by || "ระบบ")}</b>${x.task ? `<div class="muted" style="font-size:.74rem">งาน ${E(x.task)}</div>` : ""}</td>
                    <td class="dv-tat">${E(x.at || "–")}</td>
                    <td class="dv-tact"><div class="dv-cact" style="justify-content:flex-end">${actHtml(x)}</div></td>
                  </tr>`;
                }).join("")}</tbody>
              </table>
            </div>
          </div>`;

    return `<div class="card dv-bar">
        <div class="dv-pills">${pills}</div>
        <div class="dv-searchrow">
          <label class="sbox" style="flex:1">${IC("search", 16)}<input type="search" id="dvQ" value="${E(VS.q)}" placeholder="ค้นหาชื่อไฟล์ · เนื้อหาคำให้การ · ชื่อชีต · เพจ Facebook · ผู้เก็บข้อมูล"></label>
          <div class="dv-vsw" role="group" aria-label="มุมมอง">
            <button type="button" class="${VS.view === "table" ? "on" : ""}" data-dvv="table" title="แสดงแบบตาราง">☰ ตาราง</button>
            <button type="button" class="${VS.view === "grid" ? "on" : ""}" data-dvv="grid" title="แสดงแบบการ์ด">⊞ การ์ด</button>
          </div>
          <button type="button" class="chip sm" data-dvt="legacy" title="เปิดตารางแหล่งข้อมูลระบบเดิมเพื่อตั้งเวลาตรวจหรือแก้ไขรายการ">${IC("gear", 14)} จัดการตารางแหล่งข้อมูลระบบ</button>
        </div>
      </div>
      ${vaultBar()}${bodyHtml}`;
  }

  function renderUploadTab(recentTeam) {
    const staff = (typeof HUB !== "undefined" && HUB && HUB.people) || [];
    const me = typeof hubBy === "function" ? hubBy() : "";
    const byOpts = `<option value="">— เลือกชื่อผู้เก็บ / ผู้อัปโหลด —</option>${staff.map((p) => `<option${p === me ? " selected" : ""}>${E(p)}</option>`).join("")}${me && !staff.includes(me) ? `<option selected>${E(me)}</option>` : ""}<option value="*">อื่น ๆ (พิมพ์ชื่อ)</option>`;
    const T = (typeof PLD !== "undefined" && PLD && PLD.plan && PLD.plan.tasks) ? PLD.plan.tasks.filter((t) => t.status !== "ไม่ต้องดำเนินการ") : [];
    const sts = typeof pldStL === "function" ? pldStL(typeof HUB !== "undefined" && HUB && HUB.status) : ["รอดำเนินการ", "กำลังดำเนินการ", "รอเอกสารตอบกลับ", "เสร็จสิ้น"];
    const hasAi = !!(window.aiCore && aiCore.ready());

    const flHtml = VS.files.length ? `<div class="dv-fl">${VS.files.map((x, i) => {
      const big = x.f.size > (typeof HUB_MAXB !== "undefined" ? HUB_MAXB : 20 * 1048576);
      const bad = typeof HUB_BAD !== "undefined" && HUB_BAD.test(x.f.name);
      return `<div class="dv-fi${big || bad ? " bad" : ""}">${IC("file", 14)}<span class="nm">${E(x.n.split(SEP).join(" / "))}</span><small class="muted">${mb(x.f.size)}</small>${big ? '<b style="color:#C62828">เกิน 20 MB</b>' : bad ? '<b style="color:#C62828">ไม่รับไฟล์โปรแกรม</b>' : ""}<button type="button" class="ibx sm" data-dvrm="${i}">✕</button></div>`;
    }).join("")}<div class="dv-fsum muted">${VS.files.length} ไฟล์ · ${mb(VS.files.reduce((a, x) => a + x.f.size, 0))} <button type="button" class="chip sm" data-dvclr="1">ล้างรายการไฟล์</button></div></div>` : "";

    const destCards = `<div class="dv-dgrid">${DESTS.map(([k, ic, lb, sub, col]) => `<button type="button" class="dv-dest${VS.dest === k ? " on" : ""}" data-dvdest="${k}" style="--c:${col}">
      <span class="dv-dic">${ic}</span>
      <span><b>${lb}</b><small>${sub}</small></span>
    </button>`).join("")}</div>`;

    const extraDest = VS.dest === "plan"
      ? `<div class="dv-extra">
          <label class="dv-f"><span>งานในแผนงานที่จะผูกข้อมูล</span><select id="dvTask"><option value="">— เลือกงาน (Txx) —</option>${T.map((t) => `<option value="${E(t.id)}"${t.id === VS.task ? " selected" : ""}>${E(t.id)} · ${E(cut(t.task, 65))} [${E(t.status)}]</option>`).join("")}</select></label>
          <label class="dv-f"><span>อัปเดตสถานะงานในชีตอัตโนมัติเป็น</span><select id="dvNewSt"><option value="">— ไม่เปลี่ยนสถานะเดิม —</option>${sts.map((s) => `<option value="${E(s)}"${s === VS.newSt ? " selected" : ""}>${E(s)}</option>`).join("")}</select></label>
        </div>`
      : VS.dest === "wit"
      ? `<div class="dv-extra">
          <label class="dv-f" style="grid-column:1/-1"><span>ชื่อ-นามสกุลผู้ให้ถ้อยคำ (หากเลือกไฟล์ .docx ระบบจะอ่านและย่อคำให้การพร้อมสร้างคำถามพาดพิงทั้งทีมอัตโนมัติ)</span>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <input id="dvWhoWit" type="text" value="${E(VS.whoWit)}" placeholder="เว้นว่างเพื่อให้ AI อ่านชื่อจากหัวคำให้การ หรือพิมพ์ชื่อ-นามสกุล" style="flex:1;min-width:220px">
              ${window.witLiveOpen ? `<button type="button" class="chip sm" data-dv="openwit" style="background:#dcfce7;color:#15803d;font-weight:700">📝 เปิดหน้าต่างย่อคำให้การแบบละเอียด ›</button>` : ""}
            </div>
          </label>
        </div>`
      : "";

    const aiBox = VS.aiRes ? `<div class="dv-aires">
      <div class="dv-airhd"><b>${VS.aiRes.mode === "ai" ? "🧠 ผลการวิเคราะห์โดย AI" : "⚡ ผลการคัดแยกเบื้องต้นอัตโนมัติ"}</b><span class="dv-tag">${E(DEST_M[VS.dest] ? DEST_M[VS.dest][2] : "")}</span></div>
      ${VS.aiRes.aiErr ? `<small style="color:#b45309">เรียก AI ไม่สำเร็จ (${E(VS.aiRes.aiErr)}) — ใช้ระบบคัดแยกเบื้องต้นแทน</small>` : ""}
      <p><b>เรื่องที่ตรวจพบ:</b> ${E(VS.aiRes.summary)}</p>
      ${VS.aiRes.reason ? `<small class="muted">เหตุผลแนะนำปลายทาง: ${E(VS.aiRes.reason)}</small>` : ""}
    </div>` : "";

    const recentHtml = recentTeam.length ? `<div class="card dv-rec">
      <h3>📥 ประวัติไฟล์และลิงก์ที่ทีมอัปโหลดล่าสุด (${fmt0(recentTeam.length)} รายการ)</h3>
      <div class="dv-rlist">${recentTeam.slice(0, 15).map((x) => `<div class="dv-ritem">
        <span>${x.icon}</span>
        <div class="dv-rbody"><b>${E(x.title)}</b><small>${E(x.subcat)} · เก็บโดย <b>${E(x.by)}</b>${x.at ? ` · ${E(x.at)}` : ""}</small>${x.desc ? `<small class="muted">${E(cut(x.desc, 130))}</small>` : ""}</div>
        ${x.url ? `<a class="chip sm" href="${E(x.url)}" target="_blank" rel="noopener">${IC("ext", 13)} เปิด</a>` : ""}
      </div>`).join("")}</div>
    </div>` : "";

    return `<div class="card dv-up">
      <div class="dv-step"><span>1</span><b>โยนไฟล์ โฟลเดอร์ หรือวางลิงก์ที่ต้องการนำเข้า (ไม่ต้องแยกหน้า)</b></div>
      <div class="dv-dz" id="dvDz">
        ${IC("upload", 28)}
        <b>ลากไฟล์ หรือทั้งโฟลเดอร์ มาวางที่นี่ได้เลย</b>
        <div class="dv-dzb">
          <button type="button" class="btn sm" data-dv="pf">${IC("file", 14)} เลือกไฟล์</button>
          <button type="button" class="btn o sm" data-dv="pd">${IC("folder", 14)} เลือกทั้งโฟลเดอร์</button>
        </div>
        <small>รองรับ Word (.docx), PDF, Excel, CSV, รูปภาพ, ข้อความ, ZIP (ไฟล์ละไม่เกิน 20 MB)</small>
        <input type="file" id="dvF" multiple hidden>
        <input type="file" id="dvD" webkitdirectory directory multiple hidden>
      </div>
      ${flHtml}
      <div class="dv-formg">
        <label class="dv-f full"><span>วางลิงก์ (Google Drive / Google Sheet / OneDrive / Facebook / ข่าว — บรรทัดละ 1 ลิงก์)</span><textarea id="dvUrl" rows="2" placeholder="https://...">${E(VS.urls)}</textarea></label>
        <label class="dv-f"><span>เก็บข้อมูลโดย (ผู้ส่ง) *</span><select id="dvBy">${byOpts}</select></label>
        <label class="dv-f"><span>คำอธิบายสั้น ๆ (ถ้ามี)</span><input id="dvNote" type="text" value="${E(VS.note)}" placeholder="เช่น คำให้การพยาน / statement ครบแล้ว / เพจข่าวเพิ่มเติม"></label>
      </div>

      <div class="dv-step" style="margin-top:14px"><span>2</span><b>ให้ระบบ/AI วิเคราะห์ว่าจะเก็บไปแสดงจุดไหนบนเว็บ (หรือเลือกเองได้ 1 คลิก)</b>
        <button type="button" class="dv-aibtn" id="dvAnalyze" style="margin-left:auto">${hasAi ? "✨ ให้ AI วิเคราะห์ปลายทางอัตโนมัติ" : "⚡ วิเคราะห์ปลายทางอัตโนมัติ"}</button>
      </div>
      ${aiBox}
      ${destCards}
      ${extraDest}

      <div class="dv-act">
        <span class="dv-msg" id="dvMsg">${E(VS.msg)}</span>
        <button type="button" class="dv-go" id="dvSubmit"${VS.busy ? " disabled" : ""}>✅ ยืนยันอัปโหลด &amp; จัดเก็บเข้าคลังคดี</button>
      </div>
    </div><div id="stmOk" hidden></div>${recentHtml}`;
  }

  function wireHeader(m) {
    const hd = m.querySelector(".dv-head");
    if (!hd) return;
    hd.onclick = (e) => {
      const t = e.target.closest("[data-dvt]");
      if (t) { e.stopPropagation(); VS.tab = t.dataset.dvt; renderHub(); return; }
      const b = e.target.closest("[data-dv]");
      if (b && b.dataset.dv === "sync") { e.stopPropagation(); if (window.dataUpd) dataUpd(); else if (window.linkUpdate) linkUpdate(); }
    };
    const sub = m.querySelector(".nh-subbar [data-dvt]");
    if (sub) sub.onclick = () => { VS.tab = sub.dataset.dvt; renderHub(); };
  }

  function wireVault(m, ALL) {
    const qi = m.querySelector("#dvQ");
    let tm;
    if (qi) {
      qi.oninput = (e) => {
        clearTimeout(tm);
        tm = setTimeout(() => {
          VS.q = e.target.value;
          renderHub();
          const x = document.getElementById("dvQ");
          if (x) { x.focus(); x.setSelectionRange(VS.q.length, VS.q.length); }
        }, 200);
      };
    }
    m.addEventListener("click", (e) => {
      const c = e.target.closest("[data-dvc]"); if (c) { VS.cat = c.dataset.dvc; return renderHub(); }
      const vw = e.target.closest("[data-dvv]"); if (vw) { VS.view = vw.dataset.dvv; return renderHub(); }
      const t = e.target.closest("[data-dvt]"); if (t && !t.closest(".dv-head")) { VS.tab = t.dataset.dvt; return renderHub(); }
      const cp = e.target.closest("[data-dvcp]"); if (cp) { if (navigator.clipboard) navigator.clipboard.writeText(cp.dataset.dvcp).then(() => toast("คัดลอกลิงก์แล้ว"), () => toast("คัดลอกไม่ได้")); return; }
      const tk = e.target.closest("[data-dvtk]"); if (tk && typeof pldOpen === "function") return pldOpen(tk.dataset.dvtk);
      const sm = e.target.closest("[data-dvsum]");
      if (sm && window.witLiveSummarizeDoc) {
        const it = ALL.find((x) => x.docId === sm.dataset.dvsum);
        if (it && it.docObj) return witLiveSummarizeDoc("", it.docObj);
      }
    });
  }

  function wireUpload(m) {
    const dz = m.querySelector("#dvDz"), fi = m.querySelector("#dvF"), fd = m.querySelector("#dvD");
    const addFiles = (L) => {
      let skip = 0;
      L.forEach(([f, rel]) => {
        if (SYS.test(f.name)) { skip++; return; }
        const n = cleanRel(rel);
        if (!VS.files.some((x) => x.n === n && x.f.size === f.size)) VS.files.push({ f, n });
      });
      if (skip) toast(`ข้ามไฟล์ระบบ ${skip} ไฟล์`);
      const h = heurRoute(VS.files, VS.urls.split(/[\s\n]+/).filter(Boolean), VS.note);
      VS.dest = h.dest; if (h.task && !VS.task) VS.task = h.task; if (h.newSt && !VS.newSt) VS.newSt = h.newSt;
      renderHub();
    };
    if (fi) fi.onchange = () => { addFiles([...fi.files].map((f) => [f, f.name])); fi.value = ""; };
    if (fd) fd.onchange = () => { addFiles([...fd.files].map((f) => [f, f.webkitRelativePath || f.name])); fd.value = ""; };
    if (dz) {
      dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("on"); };
      dz.ondragleave = () => dz.classList.remove("on");
      dz.ondrop = (e) => {
        e.preventDefault(); dz.classList.remove("on");
        const dt = e.dataTransfer, ents = [...(dt.items || [])].filter((it) => it.kind === "file").map((it) => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null));
        if (!ents.some(Boolean)) return addFiles([...(dt.files || [])].map((f) => [f, f.name]));
        walkEntries(ents).then(addFiles);
      };
    }
    if (window.stmokMount) stmokMount(m.querySelector("#stmOk"));
    const syncFields = () => {
      const u = m.querySelector("#dvUrl"), n = m.querySelector("#dvNote"), tk = m.querySelector("#dvTask"), st = m.querySelector("#dvNewSt"), ww = m.querySelector("#dvWhoWit");
      if (u) VS.urls = u.value;
      if (n) VS.note = n.value;
      if (tk) VS.task = tk.value;
      if (st) VS.newSt = st.value;
      if (ww) VS.whoWit = ww.value;
    };
    const uEl = m.querySelector("#dvUrl");
    if (uEl) uEl.onchange = () => { syncFields(); const h = heurRoute(VS.files, VS.urls.split(/[\s\n]+/).filter(Boolean), VS.note); if (!VS.aiRes) { VS.dest = h.dest; renderHub(); } };
    const byEl = m.querySelector("#dvBy");
    if (byEl) byEl.onchange = (e) => {
      let v = e.target.value;
      if (v === "*") { v = (prompt("ชื่อผู้เก็บข้อมูล (ยศ ชื่อ นามสกุล)") || "").trim(); }
      if (typeof pldLS === "function") pldLS("cib_pldby", v || null);
      syncFields(); renderHub();
    };
    const setMsg = (s, err) => { VS.msg = s; const el = document.getElementById("dvMsg"); if (el) { el.textContent = s; el.style.color = err ? "#C62828" : "#334155"; } };

    m.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-dv]");
      if (b) {
        const k = b.dataset.dv;
        if (k === "pf") { fi && fi.click(); return; }
        if (k === "pd") { fd && fd.click(); return; }
        if (k === "openwit" && window.witLiveOpen) { syncFields(); return witLiveOpen(VS.whoWit); }
      }
      const rm = e.target.closest("[data-dvrm]"); if (rm) { syncFields(); VS.files.splice(+rm.dataset.dvrm, 1); return renderHub(); }
      const clr = e.target.closest("[data-dvclr]"); if (clr) { syncFields(); VS.files = []; VS.aiRes = null; return renderHub(); }
      const ds = e.target.closest("[data-dvdest]"); if (ds) { syncFields(); VS.dest = ds.dataset.dvdest; return renderHub(); }
      if (e.target.closest("#dvAnalyze")) {
        if (VS.busy) return;
        syncFields();
        const U = VS.urls.split(/[\s\n]+/).map((x) => x.trim()).filter(Boolean);
        if (!VS.files.length && !U.length && !VS.note.trim()) return setMsg("กรุณาเลือกไฟล์ วางลิงก์ หรือพิมพ์คำอธิบายก่อนวิเคราะห์", true);
        VS.busy = true; setMsg("กำลังวิเคราะห์ปลายทางที่เหมาะสม…");
        try {
          const r = await aiRouteAnalyze(VS.files, U, VS.note.trim(), (s) => setMsg(s));
          VS.aiRes = r; VS.dest = r.dest;
          if (r.task) VS.task = r.task;
          if (r.newSt) VS.newSt = r.newSt;
          if (r.whoWit) VS.whoWit = r.whoWit;
          setMsg("วิเคราะห์เสร็จแล้ว — ตรวจสอบปลายทางแล้วกดยืนยันอัปโหลดได้เลย");
        } finally { VS.busy = false; renderHub(); }
        return;
      }
      if (e.target.closest("#dvSubmit")) {
        if (VS.busy) return;
        syncFields();
        const by = (m.querySelector("#dvBy") && m.querySelector("#dvBy").value) || (typeof hubBy === "function" ? hubBy() : "");
        if (!by || by === "*") return setMsg("กรุณาเลือกชื่อผู้เก็บข้อมูล (ผู้ส่ง) ก่อน", true);
        if (typeof pldLS === "function") pldLS("cib_pldby", by);
        const U = VS.urls.split(/[\s\n]+/).map((x) => x.trim()).filter(Boolean);
        const badU = U.find((u) => !/^https?:\/\//i.test(u));
        if (badU) return setMsg("ลิงก์ต้องขึ้นต้นด้วย https:// หรือ http://", true);
        const maxB = typeof HUB_MAXB !== "undefined" ? HUB_MAXB : 20 * 1048576;
        const F = VS.files.filter((x) => x.f.size <= maxB && !(typeof HUB_BAD !== "undefined" && HUB_BAD.test(x.f.name)));
        const note = VS.note.trim();
        if (!F.length && !U.length && !note) return setMsg("ยังไม่มีไฟล์ ลิงก์ หรือข้อความที่จะอัปโหลด", true);

        /* ถ้าปลายทางคือหน้าคำให้การ และมีไฟล์ .docx 1 ไฟล์ → เปิดหน้าต่างย่อคำให้การสดทันทีเพื่อให้ AI สกัดผู้ถูกพาดพิงครบถ้วน */
        if (VS.dest === "wit" && F.length === 1 && /\.(docx|txt|md)$/i.test(F[0].f.name) && window.witLiveOpen && window.docRead) {
          try {
            const rd = await docRead(F[0].f);
            const full = String(rd.text || "");
            return witLiveOpen(VS.whoWit, { file: F[0].f, text: full, docName: F[0].f.name, autoRun: true });
          } catch (er) { /* fallback to normal upload */ }
        }

        const dm = DEST_M[VS.dest] || DEST_M.vault;
        const tag = (VS.aiRes && VS.aiRes.catLbl) || dm[5];
        const task = VS.dest === "plan" ? VS.task : "";
        const sumTxt = note || (VS.aiRes && VS.aiRes.summary) || "";
        const tagNote = `[${tag}] ${sumTxt}`.trim();

        VS.busy = true;
        const btn = document.getElementById("dvSubmit"); if (btn) btn.disabled = true;
        let n = 0, stUpd = "";
        try {
          for (let i = 0; i < U.length; i++) {
            setMsg(`กำลังบันทึกลิงก์ ${i + 1}/${U.length}…`);
            await hubCall("post", { task, url: U[i], label: `${tag}${sumTxt ? " — " + cut(sumTxt, 70) : ""}`, text: tagNote });
            n++;
          }
          for (let i = 0; i < F.length; i++) {
            const x = F[i];
            setMsg(`กำลังอัปโหลดไฟล์ ${i + 1}/${F.length}: ${x.n.split(SEP).pop()} (${mb(x.f.size)})…`);
            await hubCall("upload", { task, name: x.n, mime: x.f.type || "application/octet-stream", note: tagNote, b64: await hubB64(x.f) });
            n++;
          }
          if (!U.length && !F.length && note) {
            setMsg("กำลังบันทึกข้อความลงชีต…");
            await hubCall("post", { task, text: tagNote });
            n++;
          }
          if (VS.dest === "plan" && task && VS.newSt) {
            setMsg(`กำลังอัปเดตสถานะงาน ${task} → ${VS.newSt} ลงชีต…`);
            const cells = { status: VS.newSt };
            if (sumTxt) {
              const tkObj = typeof PLD !== "undefined" && PLD && PLD.plan && PLD.plan.tasks.find((z) => z.id === task);
              const curN = String((tkObj && tkObj.note) || "").trim();
              const d = new Date(), sp = `${d.getDate()}/${d.getMonth() + 1}/${String(d.getFullYear() + 543).slice(-2)}`;
              if (!curN.includes(sumTxt)) cells.note = curN ? `${curN} | [${sp}] ${sumTxt}` : `[${sp}] ${sumTxt}`;
            }
            await hubCall("updateTask", { id: task, cells });
            stUpd = ` และอัปเดต ${task} → ${VS.newSt}`;
          }
          VS.files = []; VS.urls = ""; VS.note = ""; VS.aiRes = null; VS.task = ""; VS.newSt = ""; VS.whoWit = "";
          VS.msg = `อัปโหลดสำเร็จ ${n} รายการ${stUpd} — แสดงในคลังข้อมูลแล้ว`;
          toast(VS.msg);
          if (typeof hubLoad === "function") { window.HUBST = 0; await hubLoad(true).catch(() => { }); }
          VS.tab = "vault"; VS.cat = "team";
          renderHub();
        } catch (er) {
          setMsg(`ส่งไม่สำเร็จ (ส่งแล้ว ${n} รายการ): ${er.message || er}`, true);
          if (btn) btn.disabled = false;
        } finally { VS.busy = false; }
      }
    });
  }

  /* ---------- เชื่อมแทน pDb เดิม (เฉพาะ perOn() — รักษา go("docs") และ go("intk")) ---------- */
  const origDb = window.pDb;
  window._dvOrigDb = origDb;
  window.dvTab = (t, c) => { VS.tab = t === "upload" ? "upload" : "vault"; if (VS.tab === "vault") VS.cat = c || "all"; }; window.dvCur = () => VS.tab;   // แท็บย่อยใต้เมนูซ้าย (shell.js SUBS.db)
  const origGo = window.go;
  if (typeof origGo === "function") {
    window.go = function (t, noHist) {
      if (ON()) {
        if (t === "docs") { VS.tab = "vault"; VS.cat = "doc"; t = "db"; }
        else if (t === "intk") { VS.tab = "upload"; t = "db"; }
        else if (t === "db" && typeof DBV !== "undefined" && DBV === "sync") { VS.tab = "legacy"; }
      }
      return origGo.call(this, t, noHist);
    };
  }
  window.pDb = function () {
    if (!ON()) return origDb && origDb();
    return renderHub();
  };

  /* ---------- CSS ---------- */
  const css = document.createElement("style");
  css.textContent = `
.dv-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;background:rgba(148,163,184,.13);padding:4px;border-radius:13px}
.dv-tabs button{border:0;background:transparent;color:var(--mut,#546E7A);border-radius:10px;padding:10px 14px;font:inherit;font-size:.92rem;font-weight:700;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;transition:all .14s}
.dv-tabs button:hover{color:#0f172a}.dv-tabs button.on{background:#fff;color:#0A6CFF;box-shadow:0 2px 10px rgba(15,23,42,.1)}
.dv-tabs button em{font-style:normal;font-size:.76rem;padding:1px 8px;border-radius:999px;background:rgba(10,132,255,.12);color:#0A6CFF}
.dv-bar{padding:12px 14px;margin-bottom:12px;display:flex;flex-direction:column;gap:10px}
.dv-pills{display:flex;flex-wrap:wrap;gap:6px}
.dv-pill{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:1.5px solid color-mix(in srgb,var(--c,#00264D) 22%,#e2e8f0);background:#fff;color:#1e293b;font-size:.82rem;font-weight:600;transition:all .12s}
.dv-pill:hover{border-color:var(--c);background:color-mix(in srgb,var(--c) 6%,#fff)}
.dv-pill.on{background:var(--c);color:#fff;border-color:var(--c)}.dv-pill b{font-size:.8rem;opacity:.85}.dv-pill.on b{opacity:1;color:#fff}
.dv-searchrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dv-vsw{display:inline-flex;background:#f1f5f9;padding:3px;border-radius:9px;gap:2px}
.dv-vsw button{border:0;background:transparent;color:#475569;font:inherit;font-size:.78rem;font-weight:700;padding:5px 10px;border-radius:7px;cursor:pointer}
.dv-vsw button.on{background:#fff;color:#0A6CFF;box-shadow:0 1px 4px rgba(15,23,42,.1)}
.dv-twrap{padding:0;overflow:hidden}
.dv-tmeta{padding:9px 14px;font-size:.82rem;color:#475569;border-bottom:1px solid #e2e8f0;background:#f8fafc}
.dv-tscroll{overflow-x:auto}
.dv-tbl{width:100%;border-collapse:collapse;font-size:.86rem}
.dv-tbl thead th{background:#0b2b52;color:#fff;font-weight:700;text-align:left;padding:10px 12px;font-size:.8rem;white-space:nowrap;position:sticky;top:0;z-index:1}
.dv-tbl tbody tr{border-bottom:1px solid #edf2f7;transition:background .1s}
.dv-tbl tbody tr:nth-child(even){background:#fafcff}
.dv-tbl tbody tr:hover{background:#eef5ff}
.dv-tbl td{padding:10px 12px;vertical-align:top;line-height:1.45}
.dv-tnum{text-align:center;color:#94a3b8;font-weight:700;font-size:.8rem}
.dv-tbadge{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:.76rem;font-weight:700;background:color-mix(in srgb,var(--c,#00264D) 12%,transparent);color:var(--c,#00264D);border:1px solid color-mix(in srgb,var(--c,#00264D) 22%,transparent);white-space:nowrap}
.dv-tmain{min-width:240px}
.dv-tlink{all:unset;box-sizing:border-box;cursor:pointer;font-weight:700;color:#0f172a;text-decoration:none;display:inline;word-break:break-word}
.dv-tlink:hover{color:#0A6CFF;text-decoration:underline}
.dv-tdesc{font-size:.78rem;color:#64748b;margin-top:3px;word-break:break-word}
.dv-tby{font-size:.8rem;color:#334155;white-space:nowrap}
.dv-tat{font-size:.79rem;color:#475569;white-space:nowrap}
.dv-tact{white-space:nowrap}
.dv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px}
.dv-card{background:var(--card,#fff);border:1px solid var(--ln,#e2e8f0);border-left:4px solid var(--c,#00264D);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 8px rgba(15,23,42,.04);transition:transform .12s,box-shadow .12s}
.dv-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px rgba(15,23,42,.08)}
.dv-ctop{display:flex;align-items:flex-start;gap:10px}
.dv-cic{font-size:1.35rem;line-height:1.1;flex:none}
.dv-cttl{min-width:0;flex:1}.dv-cttl b{display:block;font-size:.92rem;color:#0f172a;word-break:break-word}.dv-ctag{display:inline-block;margin-top:3px;font-size:.73rem;font-weight:700;padding:1px 8px;border-radius:999px;background:color-mix(in srgb,var(--c) 12%,transparent);color:var(--c)}
.dv-cdesc{margin:0;font-size:.8rem;color:#475569;line-height:1.45;word-break:break-word}
.dv-cfoot{margin-top:auto;padding-top:8px;border-top:1px solid #f1f5f9;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dv-cfoot small{font-size:.74rem}.dv-cact{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.dv-up{padding:16px 18px;display:flex;flex-direction:column;gap:12px}
.dv-step{display:flex;align-items:center;gap:9px;flex-wrap:wrap;font-size:.94rem;color:#0f172a}
.dv-step>span{width:24px;height:24px;border-radius:50%;background:#1d4ed8;color:#fff;font-size:.8rem;font-weight:800;display:grid;place-items:center;flex:none}
.dv-dz{border:2px dashed #60a5fa;border-radius:16px;background:linear-gradient(135deg,#f8fbff,#eff6ff);padding:20px 16px;text-align:center;transition:all .15s}
.dv-dz.on{border-color:#2563eb;background:#dbeafe}
.dv-dz b{display:block;font-size:.95rem;color:#1e3a8a;margin-top:6px}.dv-dz small{display:block;color:#64748b;font-size:.77rem;margin-top:6px}
.dv-dzb{display:flex;justify-content:center;gap:8px;margin-top:10px;flex-wrap:wrap}
.dv-fl{display:flex;flex-direction:column;gap:5px}
.dv-fi{display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:9px;background:#fff;font-size:.82rem}
.dv-fi.bad{border-color:#ef4444;background:#fef2f2}.dv-fi .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
.dv-fsum{display:flex;align-items:center;gap:8px;font-size:.78rem}
.dv-formg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.dv-f{display:flex;flex-direction:column;gap:4px;font-size:.82rem}.dv-f>span{font-weight:700;color:#334155}
.dv-f input,.dv-f select,.dv-f textarea{width:100%;box-sizing:border-box;font:inherit;font-size:.85rem;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;background:#fff}
.dv-f.full{grid-column:1/-1}
.dv-aibtn{border:0;border-radius:10px;padding:7px 14px;background:linear-gradient(135deg,#4f46e5,#1d4ed8);color:#fff;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;box-shadow:0 3px 10px rgba(79,70,229,.26)}
.dv-aibtn:hover{filter:brightness(1.06)}
.dv-aires{background:linear-gradient(135deg,#f5f3ff,#eff6ff);border:1px solid #c7d2fe;border-radius:12px;padding:11px 13px;font-size:.83rem}
.dv-airhd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}.dv-airhd b{color:#3730a3}
.dv-tag{padding:2px 9px;border-radius:999px;background:#3730a3;color:#fff;font-size:.74rem;font-weight:700}
.dv-aires p{margin:4px 0}
.dv-dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.dv-dest{text-align:left;cursor:pointer;border:1.5px solid #e2e8f0;background:#fff;border-radius:12px;padding:10px 11px;display:flex;align-items:flex-start;gap:9px;font:inherit;transition:all .13s}
.dv-dest:hover{border-color:var(--c);background:color-mix(in srgb,var(--c) 4%,#fff)}
.dv-dest.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 10%,#fff);box-shadow:0 3px 12px color-mix(in srgb,var(--c) 22%,transparent)}
.dv-dic{font-size:1.3rem;line-height:1.1;flex:none}
.dv-dest b{display:block;font-size:.85rem;color:#0f172a}.dv-dest.on b{color:var(--c)}.dv-dest small{display:block;font-size:.74rem;color:#64748b;margin-top:2px;line-height:1.35}
.dv-extra{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px}
.dv-act{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #e2e8f0}
.dv-msg{font-size:.83rem;color:#334155;font-weight:600}
.dv-go{border:0;border-radius:11px;padding:10px 20px;background:linear-gradient(135deg,#15803d,#059669);color:#fff;font:inherit;font-size:.9rem;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(21,128,61,.28)}
.dv-go:hover{filter:brightness(1.06)}.dv-go:disabled{opacity:.55;cursor:default}
.dv-rec{margin-top:12px;padding:14px 16px}.dv-rec h3{margin:0 0 10px;font-size:.95rem;color:#00264D}
.dv-rlist{display:flex;flex-direction:column;gap:6px}
.dv-ritem{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid #f1f5f9;border-radius:10px;background:#fafcff}
.dv-rbody{flex:1;min-width:0}.dv-rbody b{display:block;font-size:.85rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dv-rbody small{display:block;font-size:.75rem;color:#475569}
@media(max-width:760px){.dv-tabs,.dv-formg,.dv-extra{grid-template-columns:1fr}.dv-grid{grid-template-columns:1fr}}`;
  document.head.appendChild(css);
})();
