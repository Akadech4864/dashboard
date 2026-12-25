/* ยุบรวมเมนูข้างและศูนย์รวมข้อมูล (เฉพาะเว็บที่เปิด perOn() — ไม่กระทบเว็บหลัก)
   1) กลุ่ม ฐานข้อมูล : ยุบ แหล่งข้อมูล / ลิงก์ + เอกสาร + รับ-ส่งไฟล์ เป็นเมนูเดียว "แหล่งข้อมูล & เอกสาร" (สลับ 3 แท็บด้านบน · ลิงก์เดิม go("docs") / go("intk") ใช้ได้เหมือนเดิม)
   2) เมนู คำให้การ : ยุบ 4 หัวข้อย่อย (ทะเบียนการสอบปากคำ · อ่านคำให้การ · นัดหมาย · ทะเบียนพยานแผนงาน) เป็นหน้าเดียวแบบแบ่งระยะ
      ดึงข้อมูลจากทุกแหล่งมารวมรายบุคคล : นัดหมายสอบปากคำ (หมายเรียก + ชีตแผนงานสด) · ชุดเตรียมสอบ (ร่างคำให้การ / ประเด็นคำถาม / เอกสารแนบท้าย + สร้างสด/พรีวิว/ห้องสอบด้วยเสียง) · สอบปากคำแล้ว · เอกสารคำให้การที่สอบแล้ว & สรุปคำให้การ
   ห้ามเขียนชื่อบุคคล / คดี / หน่วย ในไฟล์นี้ (deploy_site.sh ตรวจ) */
(() => {
  "use strict";
  const ON = () => typeof perOn === "function" && perOn();
  const E = (s) => esc(String(s == null ? "" : s));
  const TD = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  const dDiff = (d) => (d ? Math.round((Date.parse(d) - Date.parse(TD())) / 864e5) : null);
  const TT = /^(?:ว่าที่\s*)?(?:(?:[ก-ฮ]{1,3}\.){2,4}(?:หญิง)?|นางสาว|น\.ส\.|นาย|นาง|ด\.ช\.|ด\.ญ\.|MR\.?|MRS\.?|MISS|MS\.?|บจก\.?|บริษัท|หจก\.?)\s*/i;
  const nKey = (s) => String(s || "").replace(/\([^)]*\)/g, " ").replace(TT, "").replace(/[\s.\-_]/g, "").toLowerCase();
  const hitName = (a, b) => {
    const x = nKey(a), y = nKey(b);
    if (!x || !y || x.length < 4 || y.length < 4) return false;
    return x === y || (x.length >= 6 && y.includes(x)) || (y.length >= 6 && x.includes(y));
  };
  /* ชื่ออื่นของคนเดียวกันจากผังบุคคล (DB.rel.people : name / s / al) — สะกดนามสกุลต่างกันในชีตกับคำให้การ (20 ธ.ค. 69) */
  const relAl = (nm) => { const R = (typeof DB !== "undefined" && DB.rel && DB.rel.people) || []; const q = R.find((r) => [r.name, ...(r.al || [])].some((a) => hitName(a, nm))); return q ? [q.name, ...(q.al || [])] : []; };
  const hitAl = (a, b) => hitName(a, b) || relAl(a).some((x) => hitName(x, b));
  const gid = (u) => (String(u || "").match(/\/d\/([\w-]{20,})/) || String(u || "").match(/[?&]id=([\w-]{20,})/) || [])[1] || "";

  /* =========================================================================
     1. ยุบรวมเมนูข้าง : ซ่อน docs / intk แยก · ลบเมนูย่อย 4 ข้อของ wit · เปลี่ยนชื่อ db
     ========================================================================= */
  let DBHUB = ""; /* "docs" | "share" | "src" */
  const nh0 = window.navHide;
  window.navHide = (k) => (ON() && (k === "docs" || k === "intk")) || (nh0 ? nh0(k) : false);

  const sh0 = window.shellInit;
  if (typeof sh0 === "function") {
    window.shellInit = function () {
      if (ON()) {
        try {
          const tDb = typeof TABS !== "undefined" && TABS.find((t) => t[0] === "db");
          if (tDb) tDb[1] = "แหล่งข้อมูล & เอกสาร";
          if (typeof SUBS !== "undefined" && SUBS.wit) delete SUBS.wit;
        } catch (e) { }
      }
      return sh0.apply(this, arguments);
    };
  }

  const go0 = window.go;
  if (typeof go0 === "function") {
    window.go = function (t, noHist) {
      if (ON()) {
        if (t === "docs") { DBHUB = "docs"; t = "db"; }
        else if (t === "intk") { DBHUB = "share"; t = "db"; }
        else if (t === "db" && typeof DBV !== "undefined" && DBV === "sync") { DBHUB = "src"; }
      }
      return go0.call(this, t, noHist);
    };
  }

  const ns0 = window.navStats;
  if (typeof ns0 === "function") {
    window.navStats = function () {
      const r = ns0.apply(this, arguments);
      if (ON()) {
        try {
          const bDb = document.querySelector('#tabs button[data-t="db"] small');
          if (bDb) {
            const dn = (DB.docs && DB.docs.items) ? DB.docs.items.length : 0;
            const sn = (DB.src && DB.src.items) ? DB.src.items.length : 0;
            const sh = (typeof HUB !== "undefined" && HUB && HUB.subs) ? HUB.subs.length : 0;
            bDb.textContent = [dn ? `เอกสาร ${dn}` : "", sn ? `แหล่ง ${sn}` : "", sh ? `ส่งไฟล์ ${sh}` : ""].filter(Boolean).join(" · ") || "เอกสาร · ลิงก์ · รับ-ส่งไฟล์";
          }
        } catch (e) { }
      }
      return r;
    };
  }

  /* =========================================================================
     2. ศูนย์รวม "แหล่งข้อมูล & เอกสาร" (รวม เอกสารคดี + รับ-ส่งไฟล์ + แหล่งข้อมูล/ลิงก์)
     ========================================================================= */
  const pDbOrig = window.pDb;
  window._nhSrcDb = pDbOrig;
  const pDocsOrig = window.pDocs;
  const pIntkOrig = window.pIntk;

  function dbCounts() {
    const docsN = window.docItems ? docItems().length : ((DB.docs && DB.docs.items) || []).length;
    const srcN = (DB.src && DB.src.items) ? DB.src.items.length : 0;
    const shareN = (DB.intake && DB.intake.url && window.intakeRows && intakeRows())
      ? intakeRows().length
      : (typeof HUB !== "undefined" && HUB && HUB.subs ? HUB.subs.length : 0);
    return { docsN, srcN, shareN };
  }

  function dbHubHeader() {
    const c = dbCounts();
    const tabs = [
      ["docs", "file", "เอกสารคดี", c.docsN, "รายงานสืบสวน · ต้นฉบับคำให้การ · คู่มือ (ค้นข้อความเต็มได้)"],
      ["share", "upload", "รับ-ส่งไฟล์", c.shareN, "อัปโหลดไฟล์ / โฟลเดอร์ / ลิงก์เข้าคดี และติดตามสถานะ"],
      ["src", "link", "แหล่งข้อมูล / ลิงก์", c.srcN, "ชีต โฟลเดอร์ ลิงก์ทั้งหมด และสถานะการเชื่อมโยงข้อมูล"]
    ];
    return `<div class="nh-head" id="nhDbHead">
      <div class="nh-htop">
        <div class="nh-htx">
          <span class="nh-eb">ฐานข้อมูลคดี (รวมศูนย์)</span>
          <h1>${IC("db", 22)} แหล่งข้อมูล เอกสาร และรับ-ส่งไฟล์</h1>
        </div>
        <div class="nh-hact">
          ${window.linkUpdate ? `<button type="button" class="nh-btn" data-nhdb="sync">${IC("sync", 15)} อัปเดตข้อมูล</button>` : ""}
          ${window.docUpload ? `<button type="button" class="nh-btn pr" data-nhdb="up">${IC("upload", 15)} อัปโหลดเอกสาร (.docx)</button>` : ""}
        </div>
      </div>
      <div class="nh-seg" role="tablist">${tabs.map(([k, ic, lb, n, tip]) => `<button type="button" role="tab" aria-selected="${DBHUB === k}" class="${DBHUB === k ? "on" : ""}" data-nhdbt="${k}" title="${E(tip)}">${IC(ic, 16)}<span>${lb}</span>${n ? `<em>${fmt0(n)}</em>` : ""}</button>`).join("")}</div>
    </div>`;
  }

  window.pDb = function () {
    if (!ON()) return pDbOrig && pDbOrig();
    if (!DBHUB) {
      const c = dbCounts();
      DBHUB = c.docsN ? "docs" : (window.shareOn && shareOn()) || (DB.intake && DB.intake.url) ? "share" : "src";
    }
    if (DBHUB === "docs" && typeof pDocsOrig === "function") {
      pDocsOrig();
      if (!window._nhDocLd && window.docLoad && DB.docs && (DB.docs.items || []).length) {
        docLoad().then(() => { window._nhDocLd = 1; if (TAB === "db" && DBHUB === "docs") window.pDb(); }).catch(() => { });
      }
    } else if (DBHUB === "share" && typeof pIntkOrig === "function") {
      pIntkOrig();
    } else if (typeof pDbOrig === "function") {
      pDbOrig();
      /* ในแท็บ แหล่งข้อมูล/ลิงก์ ซ่อนกล่องส่งไฟล์ซ้ำของ srcshare.js (ย้ายไปอยู่แท็บ รับ-ส่งไฟล์ ให้สะอาดตา) */
      const dup = document.getElementById("dbShare");
      if (dup) dup.remove();
    }
    const m = $("#main");
    if (!m) return;
    m.insertAdjacentHTML("afterbegin", dbHubHeader());
    const hd = document.getElementById("nhDbHead");
    if (hd) {
      hd.addEventListener("click", (e) => {
        const t = e.target.closest("[data-nhdbt]");
        if (t) { e.stopPropagation(); DBHUB = t.dataset.nhdbt; render(); return; }
        const a = e.target.closest("[data-nhdb]");
        if (a) {
          e.stopPropagation();
          if (a.dataset.nhdb === "sync" && window.linkUpdate) linkUpdate();
          else if (a.dataset.nhdb === "up" && window.docUpload) docUpload();
        }
      });
    }
  };

  /* =========================================================================
     3. ศูนย์รวม "คำให้การ" แบบแบ่งระยะ (รวม 4 เมนูย่อยเดิม + ชุดเตรียมสอบ + ต้นฉบับ)
     ========================================================================= */
  const pWitOrig = window.pWit;
  const wtOpenOrig = window.wtOpen;
  const WH = { stage: "all", role: "", q: "", sel: "", mode: "hub", loaded: 0, loading: 0 };

  const KN_DOC = [
    ["ร่างคำให้การ", "ส ๕๖", "#0A84FF"],
    ["ประเด็นคำถาม", "พงส.", "#D97706"],
    ["เอกสารแนบท้าย", "ตาราง", "#6E4CE6"],
    ["บันทึกชี้แจง", "ชี้แจง", "#455A64"],
    ["คำให้การเพิ่มเติม", "ใบต่อ", "#00897B"],
    ["ประเด็นเพิ่มเติม", "เพิ่ม", "#B45309"],
    ["แนบท้ายเพิ่มเติม", "เพิ่ม", "#5E35B1"]
  ];
  const KX_DOC = { "ประเด็นคำถาม": 1, "เอกสารแนบท้าย": 2, "บันทึกชี้แจง": 3, "คำให้การเพิ่มเติม": 4, "ประเด็นคำถามเพิ่มเติม": 5, "เอกสารแนบท้ายเพิ่มเติม": 6 };

  function driveDocList() {
    const H = typeof HUB !== "undefined" && HUB && HUB.tasks ? HUB : null;
    if (!H) return [];
    const L = [];
    H.tasks.forEach((h) => ((h.links && h.links.doc) || []).forEach((x) => {
      const t = String(x.t || "").trim();
      const a = t.match(/^ร่างคำให้การ\s+(.+?)\s+[—–-]\s+(คำให้การเพิ่มเติม|ประเด็นคำถามเพิ่มเติม|เอกสารแนบท้ายเพิ่มเติม|ประเด็นคำถาม|เอกสารแนบท้าย|บันทึกชี้แจง)/);
      const b = a ? null : t.match(/^ร่างคำให้การ\s+(.+?)\s*\(ส\s*[๐-๙\d].*\)$/);
      if ((a || b) && x.u) L.push({ n: (a || b)[1].trim(), k: !a ? 0 : KX_DOC[a[2]], u: x.u, t, task: (h.c && h.c.id) || "" });
    }));
    return L;
  }

  function sheetWitRows() {
    try {
      const tabs = (DB.plan && DB.plan.tabs) || [];
      const wt = tabs.find((t) => /เป้าหมาย|พยาน/.test(t.name));
      if (!wt || typeof pshRows !== "function") return [];
      const R = pshRows(wt.gid);
      let H = null;
      const out = [];
      R.forEach((r) => {
        const ne = r.filter(Boolean).length;
        if (ne >= 3 && /^รหัส/.test(r[0] || "")) { H = r; return; }
        if (!H || ne < 3) return;
        const code = String(r[0] || "").trim(), nm = String(r[1] || "").trim();
        if (!nm || !/WIT|พยาน/i.test(code + " " + H[0])) return;
        const f = (rx) => H.findIndex((c) => rx.test(c || ""));
        const iSt = f(/สถานะ/), iOff = f(/พงส|ผู้รับผิดชอบ/), iAp = f(/นัดหมาย/), iNt = f(/หมายเหตุ|ประเด็น/);
        out.push({ code, nm, st: iSt >= 0 ? r[iSt] || "" : "", off: iOff >= 0 ? r[iOff] || "" : "", ap: iAp >= 0 ? r[iAp] || "" : "", note: iNt >= 0 ? r[iNt] || "" : "" });
      });
      return out;
    } catch (e) { return []; }
  }

  function buildUnifiedWit() {
    const P = typeof people === "function" ? people() : [];
    const byK = new Map();
    const list = [];
    const getOrAdd = (nm) => {
      const k = nKey(nm);
      if (!k) return null;
      let u = byK.get(k);
      if (!u) {
        u = list.find((x) => hitAl(x.name, nm) || (x.p && (x.p.al || []).some((a) => hitName(a, nm)))) || null;
        if (u) { byK.set(k, u); return u; }
        u = { key: k, name: String(nm || "").trim(), pIdx: -1, p: null, w: null, roles: [], appts: [], driveDocs: [], doneDocs: [], sheetRows: [], off: "", hay: "" };
        byK.set(k, u); list.push(u);
      }
      return u;
    };

    /* 1) จาก DB.wit (people() ที่มี w) */
    P.forEach((p, idx) => {
      if (!p || !p.w) return;
      const u = getOrAdd(p.name);
      if (!u) return;
      u.pIdx = idx; u.p = p; u.w = p.w;
      (p.w.roles || []).forEach((r) => { if (!u.roles.includes(r)) u.roles.push(r); });
      (p.w.ev || []).forEach((e) => {
        u.appts.push({ d: e.d || "", dx: e.dx || "", t: e.t || "", st: e.st || "", stx: e.stx || (WIS[e.st] ? WIS[e.st][0] : ""), sec: e.sec || "", off: e.off || "", det: [e.iss, e.det, e.stn].filter(Boolean).join(" · "), note: e.note || "" });
      });
      if (!u.off && typeof witOff === "function") u.off = witOff(p.w) || "";
    });

    /* 2) นัดหมายสดจากชีตแผนงาน (ppApptAll) */
    const shAp = window.ppApptAll ? ppApptAll() : [];
    shAp.forEach((a) => {
      const nm = String(a.nm || "").split("\n")[0].replace(/\s*\([^)]*\)\s*$/, "").trim();
      if (!nm) return;
      const u = getOrAdd(nm);
      if (!u) return;
      if (u.pIdx < 0) { const pi = P.findIndex((p) => hitAl(p.name, nm) || (p.al || []).some((a) => hitName(a, nm))); if (pi >= 0) { u.pIdx = pi; u.p = P[pi]; if (P[pi].w) u.w = P[pi].w; } }
      const ex = a.d && u.appts.find((x) => x.d === a.d);
      if (ex) {
        if (a.t && !ex.t) ex.t = a.t;
        if (a.off && !ex.off) ex.off = a.off;
        if (a.st && !ex.stx) ex.stx = a.st;
        if (a.note && !ex.note) ex.note = a.note;
      } else {
        const done = /มาพบ|สอบแล้ว/.test(a.st || "") && !/ยัง/.test(a.st || "");
        u.appts.push({ d: a.d || "", dx: a.dx || "", t: a.t || "", st: done ? "done" : a.d ? "sent" : "", stx: a.st || "", sec: a.sec || "ชีตแผนงาน", off: a.off || "", det: "", note: a.note || "" });
      }
      if (!u.off && a.off) u.off = a.off;
    });

    /* 3) ชุดไฟล์เตรียมสอบใน Google Drive (ร่างคำให้การ · ประเด็นคำถาม · เอกสารแนบท้าย) */
    driveDocList().forEach((d) => {
      const u = getOrAdd(d.n);
      if (!u) return;
      if (u.pIdx < 0) { const pi = P.findIndex((p) => hitAl(p.name, d.n) || (p.al || []).some((a) => hitName(a, d.n))); if (pi >= 0) { u.pIdx = pi; u.p = P[pi]; if (P[pi].w) u.w = P[pi].w; } }
      if (!u.driveDocs.some((x) => x.u === d.u)) u.driveDocs.push(d);
    });

    /* 4) เอกสารต้นฉบับคำให้การที่สอบแล้วใน DB.docs */
    const allWitDocs = window.docItems ? docItems().filter((x) => x.cat === "wit") : [];
    list.forEach((u) => {
      const byW = u.w && window.docForWit ? docForWit(u.w) : [];
      byW.forEach((d) => { if (!u.doneDocs.some((x) => x.id === d.id)) u.doneDocs.push(d); });
      allWitDocs.forEach((d) => {
        const dn = String(d.name || "").replace(/\.[^.]+$/, "").replace(/^(?:คำให้การ|บันทึกถ้อยคำ|บันทึกคำให้การ)(เพิ่มเติม|พยาน|ผู้เสียหาย|ผู้ต้องหา|ผู้กล่าวหา)?\s*[-–—]?\s*/, "").replace(/\s*[-–—]\s*\d.*$/, "");
        if ((hitAl(u.name, dn) || (nKey(dn).length >= 6 && nKey(u.name).startsWith(nKey(dn)))) && !u.doneDocs.some((x) => x.id === d.id)) u.doneDocs.push(d);
      });
    });

    /* 5) แถวพยานในชีตแผนงาน (เป้าหมาย-พยาน) */
    sheetWitRows().forEach((sr) => {
      const u = getOrAdd(sr.nm);
      if (!u) return;
      u.sheetRows.push(sr);
      if (!u.off && sr.off) u.off = sr.off;
      if (!u.roles.length) u.roles.push("wit");
    });

    /* 6) คำให้การอัปเดตสด / ย่อคำให้การโดย AI จากชีตกลางและแคช (witlive.js) */
    const liveAll = window.witLiveList ? witLiveList() : [];
    liveAll.forEach((rec) => {
      const u = getOrAdd(rec.n);
      if (!u) return;
      if (u.pIdx < 0) { const pi = P.findIndex((p) => hitAl(p.name, rec.n) || (p.al || []).some((a) => hitName(a, rec.n))); if (pi >= 0) { u.pIdx = pi; u.p = P[pi]; if (P[pi].w) u.w = P[pi].w; } }
      u.liveRecs = u.liveRecs || [];
      u.liveRecs.push(rec);
      if (!u.roles.length) u.roles.push(/ผู้ต้องหา/.test(rec.r) ? "sus" : /ผู้เสียหาย/.test(rec.r) ? "vic" : "wit");
      if (!u.off && rec.off) u.off = rec.off;
    });

    /* คำนวณระยะ (Stage) และข้อมูลสรุปของแต่ละบุคคล */
    const today = TD();
    list.forEach((u) => {
      u.liveRecs = u.liveRecs || [];
      u.driveDocs.sort((a, b) => a.k - b.k);
      u.appts.sort((a, b) => {
        const af = a.d && a.d >= today && a.st !== "done", bf = b.d && b.d >= today && b.st !== "done";
        if (af !== bf) return bf - af;
        if (af) return a.d.localeCompare(b.d);
        return String(b.d || "").localeCompare(String(a.d || ""));
      });
      u.hasSummary = !!((u.w && (u.w.s || []).length > 0) || u.liveRecs.length > 0);
      u.hasOther = !!(u.w && (u.w.o || []).length > 0);
      u.hasDraft = u.driveDocs.some((x) => x.k === 0 || x.k === 4);
      u.hasIssues = u.driveDocs.some((x) => x.k === 1 || x.k === 5);
      u.hasAnnex = u.driveDocs.some((x) => x.k === 2 || x.k === 6);
      u.hasPrep = u.driveDocs.length > 0;
      u.hasDoneDoc = u.doneDocs.length > 0 || u.liveRecs.some((r) => !!r.url || !!r.fname);
      u.isDone = !!(u.w && WDONE.has(u.w.st)) || u.hasDoneDoc || u.hasSummary || u.appts.some((a) => a.st === "done");
      u.doneDate = (u.liveRecs[0] && u.liveRecs[0].d) || (u.w && u.w.d) || (u.doneDocs[0] && u.doneDocs[0].mt ? u.doneDocs[0].mt.slice(0, 10) : "") || ((u.appts.find((a) => a.st === "done") || {}).d) || "";
      /* หากมีไฟล์คำให้การที่สอบจริงแล้ว ให้ถือว่ามาตามนัดและสอบปากคำแล้ว (สำหรับนัดหมายถึงวันที่สอบ/วันนี้) */
      if (u.hasDoneDoc || u.hasSummary) {
        const cutD = u.doneDate || today;
        u.appts.forEach((a) => {
          if (a.st !== "done" && (!a.d || a.d <= cutD || a.d <= today)) {
            a.st = "done";
            a.stx = "มาตามนัดแล้ว · สอบปากคำแล้ว";
          }
        });
      }
      u.nextAppt = u.appts.find((a) => a.d && a.d >= today && a.st !== "done") || null;
      u.overAppt = !u.isDone ? (u.appts.find((a) => a.d && a.d < today && a.st !== "done") || null) : null;
      u.hasApptPending = !!(u.nextAppt || u.overAppt || (!u.isDone && u.w && (u.w.st === "sent" || u.w.st === "nosh")));

      if (u.nextAppt && dDiff(u.nextAppt.d) === 0) u.stage = { k: "today", l: "นัดวันนี้", c: smc("yel", "#C62828"), p: 0 };
      else if (u.nextAppt && dDiff(u.nextAppt.d) <= 7) u.stage = { k: "week", l: `นัดอีก ${dDiff(u.nextAppt.d)} วัน`, c: smc("yel", "#E65100"), p: 1 };
      else if (u.overAppt) u.stage = { k: "over", l: "เลยวันนัด", c: smc("red", "#B71C1C"), p: 2 };
      else if (u.nextAppt) u.stage = { k: "appt", l: `นัด ${dTh(u.nextAppt.d).replace(/ \d+$/, "")}`, c: "#1565C0", p: 3 };
      else if (u.hasSummary || u.hasDoneDoc) u.stage = { k: "done_doc", l: u.liveRecs.length ? "✅ สอบแล้ว · ย่อสด" : u.hasSummary ? "✅ สอบแล้ว · มีสรุป" : "✅ สอบแล้ว · มีเอกสาร", c: smc("grn", "#1B5E20"), p: 4 };
      else if (u.isDone) u.stage = { k: "done", l: typeof perOn === "function" && perOn() && !u.hasDoneDoc && !u.hasSummary ? "✅ สอบแล้ว · รอไฟล์" : "✅ สอบปากคำแล้ว", c: "#2E7D32", p: 5 };   /* ยังไม่มีไฟล์คำให้การในไดรฟ์ จึงยังไม่มีสรุป */
      else if (u.hasPrep) u.stage = { k: "prep", l: "มีชุดเตรียมสอบ", c: smc("blu", "#6E4CE6"), p: 6 };
      else if (u.hasApptPending) u.stage = { k: "sent", l: "ออกหมาย / รอมาพบ", c: smc("yel", "#D97706"), p: 7 };
      else u.stage = { k: "plan", l: "รอดำเนินการ", c: smc("gry", "#607D8B"), p: 8 };

      const roleTx = u.roles.map((r) => (WROLE[r] && WROLE[r][0]) || "").join(" ");
      const sumTx = u.w ? [...(u.w.s || []), ...(u.w.o || [])].map((s) => [s.stance, s.sum, ...(s.said || []), s.officer].join(" ")).join(" ") : "";
      const liveTx = u.liveRecs.map((r) => [r.stance, r.sum, ...(r.said || []), ...(r.refs || []).map((x) => x.who + " " + x.fact)].join(" ")).join(" ");
      const docTx = u.doneDocs.map((d) => d.name + " " + ((window.docTextOf && docTextOf(d.id)) || "")).join(" ");
      const apTx = u.appts.map((a) => [a.d, a.sec, a.off, a.det, a.note, a.stx].join(" ")).join(" ");
      const shTx = u.sheetRows.map((s) => [s.code, s.st, s.off, s.ap, s.note].join(" ")).join(" ");
      u.hay = [u.name, roleTx, u.off, sumTx, liveTx, docTx, apTx, shTx, u.driveDocs.map((d) => d.t).join(" ")].join(" ").toLowerCase();
    });

    list.sort((a, b) => a.stage.p - b.stage.p || String(b.doneDate || (b.nextAppt && b.nextAppt.d) || "").localeCompare(String(a.doneDate || (a.nextAppt && a.nextAppt.d) || "")) || a.name.localeCompare(b.name, "th"));
    return list;
  }

  function matchStage(u, st) {
    if (st === "appt") return u.hasApptPending;
    if (st === "prep") return u.hasPrep;
    if (st === "done") return u.isDone;
    if (st === "docs") return u.hasDoneDoc || u.hasSummary;
    return true;
  }

  function openPrepFor(u, docIdx) {
    const ap = u.nextAppt || u.appts[0] || {};
    const apO = { d: ap.d || "", t: ap.t || "" };
    if (u.driveDocs.length && window.dxOpen) {
      const L = u.driveDocs.filter((x) => x.k < 3);
      if (L.length) return dxOpen(L, Math.max(0, Math.min(docIdx || 0, L.length - 1)), apO);
    }
    if (window.dxNew) {
      const accs = ((u.p && u.p.accs) || []).map((a) => a.acc || a);
      const role = u.roles.length && WROLE[u.roles[0]] ? WROLE[u.roles[0]][0] : "ผู้ให้ถ้อยคำ";
      return dxNew({ n: u.name, accs, role, d: apO.d, t: apO.t });
    }
    toast("ไม่สามารถเปิดหน้าเตรียมสอบปากคำได้");
  }

  function badgeStrip(u) {
    const b = (ok, cls, lb, tip) => `<span class="wh-b ${ok ? cls : "off"}" title="${E(tip)}">${lb}</span>`;
    return `<div class="wh-badges">
      ${b(u.hasDraft, "b-dr", "📄 ร่างฯ", u.hasDraft ? "มีไฟล์ร่างคำให้การ (ส ๕๖) ใน Drive" : "ยังไม่มีไฟล์ร่างใน Drive (สร้างสดได้)")}
      ${b(u.hasIssues, "b-is", "❓ ประเด็น", u.hasIssues ? "มีไฟล์ประเด็นคำถาม" : "ยังไม่มีไฟล์ประเด็น")}
      ${b(u.hasAnnex, "b-ax", "📎 แนบท้าย", u.hasAnnex ? "มีเอกสารแนบท้าย" : "ยังไม่มีเอกสารแนบท้าย")}
      ${b(u.hasDoneDoc || u.hasSummary, "b-dn", u.hasSummary ? "✅ สรุปแล้ว" : "✅ มีต้นฉบับ", u.hasSummary ? "สอบแล้วและมีสรุปคำให้การ" : u.hasDoneDoc ? "มีไฟล์ต้นฉบับคำให้การในระบบ" : "ยังไม่มีเอกสารคำให้การที่สอบแล้ว")}
    </div>`;
  }

  function renderDetail(u, pos, total) {
    if (!u) return `<div class="card wh-empty">${IC("doc", 32)}<p class="muted">เลือกรายชื่อทางซ้ายเพื่อดูนัดหมาย ชุดเอกสารเตรียมสอบ และคำให้การทั้งหมดในหน้าเดียว</p></div>`;
    const roleH = u.w ? witRoleH(u.w) : u.roles.map((r) => WROLE[r] ? `<span class="badge" style="--c:${WROLE[r][1]}">${WROLE[r][0]}</span>` : "").join("");
    const im0 = (u.p && u.p.img) || (typeof photoOf === "function" ? photoOf(u.name) : null), imgH = im0 ? `<button type="button" class="pf" data-img="${im0.id}">${thumbEl(im0)}</button>` : `<span class="pf ph">${IC(u.p && u.p.org ? "build" : "user", 36)}</span>`;
    const accH = u.p && u.p.accs && u.p.accs.length && typeof pplAccH === "function" ? `<div class="wh-accs">${pplAccH(u.p.accs)}</div>` : "";
    const coreDocs = u.driveDocs.filter((x) => x.k < 3);
    const extraDocs = u.driveDocs.filter((x) => x.k >= 3);

    const apHtml = u.appts.length
      ? `<div class="wh-aplist">${u.appts.map((a) => {
          const dd = a.d ? dDiff(a.d) : null;
          const tag = a.st === "done" ? `<span class="wh-tag g">มาพบ / สอบแล้ว</span>`
            : dd === 0 ? `<span class="wh-tag r">นัดวันนี้</span>`
            : dd > 0 ? `<span class="wh-tag b">อีก ${dd} วัน</span>`
            : dd != null && dd < 0 ? `<span class="wh-tag r">เลยนัด ${-dd} วัน</span>`
            : `<span class="wh-tag">${E(a.stx || "รอวันนัด")}</span>`;
          return `<div class="wh-ap">
            <div class="wh-ap1"><b>${a.d ? dTh(a.d) : E(a.dx || "ยังไม่ระบุวันนัด")}${a.t ? ` เวลา ${E(a.t)} น.` : ""}</b>${tag}</div>
            <div class="wh-ap2">${[a.sec, a.off ? `พงส. ${a.off}` : "", a.det, a.note ? noteClean(a.note) : ""].filter(Boolean).map(E).join(" · ")}</div>
          </div>`;
        }).join("")}</div>`
      : '<p class="muted wh-sm">ยังไม่มีนัด</p>';

    const prepHtml = `<div class="wh-prep-cta">
        <button type="button" class="btn sm" data-wh="prep" data-i="0">${IC("doc", 15)} เปิดชุดเตรียมสอบ</button>
        ${window.witLiveOpen ? `<button type="button" class="btn o sm" data-wh="up1" title="อัปโหลดคำให้การที่สอบแล้วของคนนี้">${IC("upload", 14)} อัปโหลด</button>` : ""}
        ${u.pIdx >= 0 ? `<button type="button" class="btn o sm" data-wh="pp" title="หน้าบุคคลและเส้นเงิน">${IC("bank", 15)} เส้นเงิน</button>` : ""}
        ${u.w && (u.hasSummary || u.hasOther) ? `<button type="button" class="btn o sm" data-wh="word1" title="สรุปคำให้การเป็น Word">${IC("doc", 15)} Word</button>` : ""}
      </div>
      ${u.driveDocs.length ? `<div class="wh-docgrid">${u.driveDocs.map((d) => {
        const meta = KN_DOC[d.k] || ["เอกสาร", "", "#455A64"], di = coreDocs.indexOf(d), id = gid(d.u);
        return `<div class="wh-doccard" style="--c:${meta[2]}" title="${E(d.t)}">
          <div class="wh-dc-t"><b>${E(meta[0])}</b></div>
          <div class="wh-dc-a">
            ${di >= 0 ? `<button type="button" class="chip sm" data-wh="prep" data-i="${di}">เปิด</button>` : id ? `<a class="chip sm" href="https://drive.google.com/uc?export=download&id=${id}">Word</a>` : ""}
            <a class="ibx" href="${E(d.u)}" target="_blank" rel="noopener" title="เปิดใน Google Drive">${IC("ext", 14)}</a>
          </div>
        </div>`;
      }).join("")}</div>` : ""}`;

    const doneDocHtml = u.doneDocs.length
      ? `<div class="wh-docgrid">${u.doneDocs.map((d) => `<div class="wh-doccard" style="--c:#1B5E20" title="${E(d.name)}">
          <div class="wh-dc-t"><b>${E(d.name.replace(/\.(docx?|pdf|txt)$/i, ""))}</b><small>ไฟล์คำให้การ${d.mt ? ` · ${dTh(d.mt.slice(0, 10))}` : ""}</small></div>
          <div class="wh-dc-a"><button type="button" class="chip sm" data-dopen="${E(d.id)}">อ่าน</button></div>
        </div>`).join("")}</div>`
      : "";

    const liveHtml = (u.liveRecs && u.liveRecs.length && !(u.p && u.w && u.hasSummary))
      ? `<div class="wh-livelist">${u.liveRecs.map((rec) => `<div class="wh-livecard">
          <div class="wh-lvhd">
            <b>สรุปคำให้การ${rec.d ? ` · ${E(dTh(rec.d))}` : ""}</b>
            ${rec.stance ? `<span class="wh-tag g">${E(rec.stance)}</span>` : ""}
            ${rec.url ? `<a class="chip sm" href="${E(rec.url)}" target="_blank" rel="noopener">${IC("ext", 13)} เปิดไฟล์ Drive</a>` : ""}
          </div>
          ${rec.sum ? `<p class="wh-lvsum">${E(rec.sum)}</p>` : ""}
          ${(rec.said && rec.said.length) ? `<ul class="wh-lvul">${rec.said.map((x) => `<li>${E(x)}</li>`).join("")}</ul>` : ""}
          ${(rec.refs && rec.refs.length) ? `<div class="wh-lvrefs"><small>พาดพิง</small><div>${rec.refs.map((x) => `<button type="button" class="wh-lvgo" data-wh="wlgo" data-nm="${E(x.who)}" title="${E(x.fact)}">${E(x.who)} ›</button>`).join("")}</div></div>` : ""}
          <div class="wh-lvmeta">บันทึกโดย ${E(rec.by || "ทีมสอบสวน")}${rec.at ? ` · ${E(rec.at)}` : ""}${rec.fname ? ` · ไฟล์ ${E(rec.fname)}` : ""}</div>
        </div>`).join("")}</div>`
      : "";

    const shHtml = u.sheetRows.length
      ? `<div class="wh-sh">${u.sheetRows.map((s) => `<span class="wh-shc"><b>${E(s.code)}</b>${s.st ? ` · ${E(s.st)}` : ""}${s.note ? ` · ${E(s.note)}` : ""}</span>`).join("")}</div>`
      : "";

    return `<div class="wh-det">
      <div class="card wh-dh">
        ${imgH}
        <div class="wh-di">
          <div class="wh-drow"><h3>${E(u.name)}</h3><span class="wh-st" style="--c:${u.stage.c}">${E(u.stage.l)}</span></div>
          <div class="wh-dsub">${roleH}${u.off ? `<span class="wh-off">พงส. ${E(u.off)}</span>` : ""}</div>
          ${accH}${shHtml}
        </div>
        <div class="wh-dpn">
          ${ibx("back", "คนก่อนหน้า", `data-wh="step" data-v="-1"${pos <= 0 ? " disabled" : ""}`)}
          <span class="muted">${pos >= 0 ? `${pos + 1}/${total}` : ""}</span>
          ${ibx("next", "คนถัดไป", `data-wh="step" data-v="1"${pos < 0 || pos >= total - 1 ? " disabled" : ""}`)}
        </div>
      </div>

      <section class="card wh-sec s-ap">
        <h4>${IC("cal", 16)} นัดหมาย${u.appts.length > 1 ? ` (${u.appts.length})` : ""}</h4>
        ${apHtml}
      </section>

      <section class="card wh-sec s-pr">
        <h4>${IC("doc", 16)} เตรียมสอบ</h4>
        ${prepHtml}
      </section>

      <section class="card wh-sec s-dn">
        <h4>${IC("book", 16)} คำให้การ</h4>
        ${liveHtml}
        ${doneDocHtml}
        ${u.p && u.w ? `<div id="whWitBody">${witSec(u.p)}</div>` : (!u.doneDocs.length && !liveHtml ? '<p class="muted wh-sm">ยังไม่มี</p>' : "")}
      </section>
    </div>`;
  }

  /* ---------- ตารางรวมรายบุคคล (ผู้ใช้สั่ง 20 ธ.ค. 69 "เป็นตารางเรียงรายชื่อ ข้อมูลครบ เห็นทุกอย่างผ่านตาราง") ----------
     1 แถว = 1 คน : นัดหมาย (ครั้งที่ 1 / ถัดไป) · สอบแล้วกี่ครั้ง (ครั้งแรก / เพิ่มเติม) · ไฟล์คำให้การที่สอบแล้ว · ร่างและชุดเตรียมสอบแยกครั้งแรก / เพิ่มเติม
     · ประวัติ + ความสัมพันธ์ในผังบุคคล · เส้นเงินในนามคนนั้น ; ใช้ทั้งหน้าคำให้การและตารางหน้าบุคคล (window.whX) */
  const isAddT = (s) => /เพิ่มเติม|ครั้งที่\s*[2-9๒-๙]/.test(String(s || ""));
  const dShort = (d) => (d ? dTh(d).replace(/ (\d{2})(\d{2})$/, " $2") : "");
  /* ไม่นับการสอบ / นัดของหน่วยงานอื่น (ผู้ใช้สั่ง 20 ธ.ค. 69 "ไม่เอาของ DSI สอบ คนละหน่วยงานกัน") */
  const OTHU = /DSI|ดีเอสไอ|กรมสอบสวนคดีพิเศษ|ตามข่าว/i;
  const ownAp = (a) => !OTHU.test([a.off, a.sec].join(" "));
  function sessOf(u) {
    const M = new Map(), add = (d, off, ad) => { d = String(d || "").slice(0, 10); const k = d || "?"; const s = M.get(k) || { d, off: "", add: false, n: 0 }; if (off && !s.off) s.off = String(off).split(" (")[0]; if (ad) s.add = true; s.n++; M.set(k, s); return s; };
    u.appts.filter((a) => a.st === "done" && ownAp(a)).forEach((a) => add(a.d, a.off, isAddT(a.sec + " " + a.det)));
    ((u.w && u.w.s) || []).forEach((x) => { if ((x.date || x.kind === "doc") && !OTHU.test([x.officer, x.unit, x.src].join(" "))) add(x.date, x.officer || x.unit, isAddT(x.src)); });
    u.liveRecs.forEach((r) => add(r.d, r.off, isAddT(r.fname)));
    let L = [...M.values()];
    if (L.some((s) => s.d)) L = L.filter((s) => s.d);
    L = L.filter((s) => !(s.news && s.n === 1 && L.some((t) => t !== s && t.off === s.off && Math.abs(Date.parse(t.d) - Date.parse(s.d)) <= 2 * 864e5)));   // ข่าวรายงานการสอบครั้งเดียวกัน (ห่างไม่เกิน 2 วัน หน่วยเดียวกัน) = ครั้งเดียว
    if (!L.length && (u.hasDoneDoc || u.liveRecs.length)) L = [{ d: u.doneDate || "", off: u.off || "", add: false }];
    L.sort((a, b) => String(a.d).localeCompare(String(b.d)));
    L.forEach((s, i) => { if (i) s.add = true; });
    return L;
  }
  const docLab = (nm) => String(nm || "").replace(/\.(docx?|pdf|txt)$/i, "");
  const tagOf = (a) => { const dd = a.d ? dDiff(a.d) : null; return a.st === "done" ? ["สอบแล้ว", "g"] : dd === 0 ? ["วันนี้", smk("y", "r")] : dd > 0 ? [`อีก ${dd} วัน`, "b"] : dd != null && dd < 0 ? [`เลยนัด ${-dd} วัน`, "r"] : [a.stx || "รอวันนัด", ""]; };
  const cApptH = (u) => {
    const A = u.appts.filter(ownAp).sort((a, b) => String(a.d || "9").localeCompare(String(b.d || "9")));
    if (!A.length) return '<small class="muted">ยังไม่มีนัด</small>';
    return A.map((a, i) => { const [t, c] = tagOf(a), nx = u.nextAppt === a; return `<div class="wht-l${nx ? " nx" : ""}"><b>ครั้งที่ ${i + 1}</b> ${a.d ? E(dShort(a.d)) : E(a.dx || "ยังไม่ระบุวัน")}${a.t ? ` ${E(a.t)} น.` : ""} <span class="wh-tag ${c}">${E(t)}</span>${a.off ? `<small class="muted"> · ${E(String(a.off).split(" (")[0])}</small>` : ""}</div>`; }).join("");
  };
  const cSessH = (u) => { const S = sessOf(u); return S.length ? `<b class="wht-n">${S.length} ครั้ง</b>${S.map((s, i) => `<div class="wht-l"><span class="wh-tag ${s.add ? "b" : "g"}">${i ? "เพิ่มเติม" : "ครั้งแรก"}</span> ${s.d ? E(dShort(s.d)) : "ไม่ทราบวัน"}${s.off ? `<small class="muted"> · ${E(s.off)}</small>` : ""}${s.news && s.n === 1 ? ' <span class="wh-tag" title="ข่าวทั่วไป (information) — ยังไม่มีเอกสาร">ตามข่าว</span>' : ""}</div>`).join("")}` : '<small class="muted">ยังไม่สอบ</small>'; };
  const cDocH = (u) => {
    const D = u.doneDocs.map((d) => `<button type="button" class="wht-c ${isAddT(d.name) ? "ad" : "dn"}" data-dopen="${E(d.id)}" title="อ่านไฟล์ ${E(d.name)}">${IC("doc", 12)} ${E(docLab(d.name).slice(0, 34))}</button>`);
    u.liveRecs.forEach((r) => { if (r.url && !u.doneDocs.some((d) => docLab(d.name) === docLab(r.fname))) D.push(`<a class="wht-c ${isAddT(r.fname) ? "ad" : "dn"}" href="${E(r.url)}" target="_blank" rel="noopener">${IC("ext", 12)} ${E(docLab(r.fname || "ไฟล์ใน Drive").slice(0, 34))}</a>`); });
    const sm = (u.w && (u.w.s || []).length) || u.liveRecs.length;
    return (D.length ? D.join("") : '<small class="muted">ยังไม่มีไฟล์</small>') + (sm ? `<div><small class="muted">สรุปคำให้การ ${sm} ฉบับ</small></div>` : "");
  };
  const cPrepH = (u) => {
    const ch = (d) => { const m_ = KN_DOC[d.k] || ["เอกสาร", "", "#455A64"]; return `<a class="wht-c" style="--c:${m_[2]}" href="${E(d.u)}" target="_blank" rel="noopener" title="${E(d.t)}">${E(["ร่างคำให้การ", "ประเด็นคำถาม", "เอกสารแนบท้าย", "บันทึกชี้แจง", "ร่างคำให้การ", "ประเด็นคำถาม", "เอกสารแนบท้าย"][d.k] || m_[0])}</a>`; };
    const A = u.driveDocs.filter((d) => d.k < 4), B = u.driveDocs.filter((d) => d.k >= 4);
    if (!A.length && !B.length) return '<small class="muted">ยังไม่มีชุดเตรียม</small>';
    return `${A.length ? `<div class="wht-l"><small>ครั้งแรก</small> ${A.map(ch).join("")}</div>` : ""}${B.length ? `<div class="wht-l"><small>เพิ่มเติม</small> ${B.map(ch).join("")}</div>` : ""}`;
  };
  function ppRowOf(u, PR) { return PR.find((o) => (u.pIdx >= 0 && (o.p === u.pIdx || o.p2 === u.pIdx)) || hitName(o.nm, u.name)) || null; }
  const relsOf = (o) => (o && o.rel ? (DB.rel.rel || []).filter((r) => r.a === o.rel.id || r.b === o.rel.id).map((r) => { const q = r.a === o.rel.id ? r.b : r.a, qp = (DB.rel.people || []).find((x) => x.id === q); return [qp ? qp.s : q, r.l, r.t]; }) : []);
  const histTx = (u, o) => { const p = u.p || (o && o.p >= 0 ? people()[o.p] : null); return [o && o.rel ? o.rel.r : "", o && o.rel && o.rel.note ? o.rel.note : "", p && p.note ? (typeof ptShort === "function" ? ptShort(p.note) : p.note) : "", o ? o.txt : ""].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(" · "); };
  const cHistH = (u, o) => { const t = histTx(u, o), R = relsOf(o); return (t ? `<div class="wht-tx" title="${E(t)}">${E(t.length > 100 ? t.slice(0, 98) + "…" : t)}</div>` : "") + (R.length ? `<div class="wht-l">${R.slice(0, 3).map(([n, l, ty]) => `<span class="wht-r${ty === "wed" || ty === "lov" ? " w" : ty === "deny" ? " d" : ""}">${E(n)} <small>${E(String(l).slice(0, 26))}</small></span>`).join("")}${R.length > 3 ? `<small class="muted"> +${R.length - 3}</small>` : ""}</div>` : "") || '<small class="muted">–</small>'; };
  const moneyV = (o) => (o ? (o.fo ? o.fo.v : 0) + (o.fi ? o.fi.v : o.dv || 0) : 0);
  const cMoneyH = (u, o) => {
    if (!o) return '<small class="muted">–</small>';
    const L = [];
    if (o.accs && o.accs.length) L.push(`<div class="wht-l"><b>${fmt0(o.accs.length)}</b> บัญชีในนาม${o.have ? ` · <span class="wh-tag g">statement ${fmt0(o.have)}</span>` : ""}${o.req ? ` · <span class="wh-tag ${smk("y", "b")}">ขอแล้ว ${fmt0(o.req)}</span>` : ""}</div>`);
    if (o.fo) L.push(`<div class="wht-l">รับจากบัญชีกลาง <b class="wht-out">${M(o.fo.v)}</b> <small class="muted">${fmt0(o.fo.n || 0)} ครั้ง</small></div>`);
    if (o.fi) L.push(`<div class="wht-l">โอนเข้าบัญชีกลาง <b class="wht-in">${M(o.fi.v)}</b> <small class="muted">${fmt0(o.fi.n || 0)} ครั้ง</small></div>`);
    else if (o.dv) L.push(`<div class="wht-l">บริจาค <b class="wht-in">${M(o.dv)}</b> <small class="muted">${fmt0(o.dn)} กรรม · เคส ${E([...o.cases.keys()].join(", "))}</small></div>`);
    if (L.length && window.ppOpen) L.push(`<button type="button" class="wht-c" data-whppn="${E(u.name)}">${IC("flow", 12)} ดูเส้นเงิน</button>`);
    return L.join("") || '<small class="muted">ยังไม่พบเงินในนาม</small>';
  };
  window.whX = {
    list: () => buildUnifiedWit(),
    find: (L, nm, pi) => L.find((u) => (pi >= 0 && u.pIdx === pi) || hitName(u.name, nm)) || null,
    sess: sessOf, appt: cApptH, sessH: cSessH, doc: cDocH, prep: cPrepH,
    nextD: (u) => (u ? (u.appts.filter(ownAp).find((a) => a.d && a.st !== "done" && dDiff(a.d) >= 0) || {}).d || "" : ""), nSess: (u) => (u ? sessOf(u).length : 0),
    money: (o, nm) => cMoneyH({ name: nm }, o), moneyV, hist: (o) => cHistH({ p: null }, o), histTx: (o) => histTx({ p: null }, o)
  };
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-whppn]"); if (!b || !ON()) return; e.preventDefault(); e.stopPropagation(); if (window.ppOpen) ppOpen({ nm: b.dataset.whppn }); }, true);
  const stOwnH = (u) => { const S = sessOf(u), nx = u.appts.filter(ownAp).find((a) => a.d && a.st !== "done" && dDiff(a.d) >= 0);
    const st = nx && dDiff(nx.d) === 0 ? ["นัดวันนี้", smc("yel", "#C62828")] : nx ? [`นัด ${dShort(nx.d)}`, "#1565C0"] : S.length ? [`✅ สอบแล้ว ${S.length} ครั้ง`, "#2E7D32"] : u.hasPrep ? ["มีชุดเตรียมสอบ", smc("blu", "#6E4CE6")] : ["ยังไม่สอบ", smc("gry", "#607D8B")];
    return `<span class="wh-st sm" style="--c:${st[1]}">${E(st[0])}</span>`; };
  function witTable(host, rows, PR) {
    const R = rows.map((u) => ({ u, o: ppRowOf(u, PR) }));
    xtMount(host, {
      id: "whtbl", title: "ตารางรวมผู้ให้ถ้อยคำ", ph: "ค้นชื่อ · พงส. · วันนัด · เนื้อหาคำให้การ · ชื่อเอกสาร", rows: R, sort0: [],
      search: (r) => r.u.hay + " " + histTx(r.u, r.o),
      xl: () => ["ตารางผู้ให้ถ้อยคำ"],
      cols: [
        ["บุคคล", (r) => r.u.name, "t", (r) => { const p = r.u.p; return `<span class="pnm">${p && p.img ? thumbEl(p.img, "pth") : `<span class="pth">${IC(p && p.org ? "build" : "user", 16)}</span>`}<span><b>${E(r.u.name)}</b><small class="pptx">${r.u.roles.map((k) => (WROLE[k] ? WROLE[k][0] : "")).filter(Boolean).join(" / ")}</small>${stOwnH(r.u)}</span></span>`; }],
        ["นัดหมาย", (r) => { const A = r.u.appts.filter(ownAp); return (A.find((a) => a.d && a.st !== "done" && dDiff(a.d) >= 0) || A[0] || {}).d || ""; }, "t", (r) => cApptH(r.u)],
        ["สอบแล้ว", (r) => sessOf(r.u).length, "n", (r) => cSessH(r.u)],
        ["ไฟล์คำให้การที่สอบแล้ว", (r) => r.u.doneDocs.map((d) => d.name).join(" ; "), "t", (r) => cDocH(r.u)],
        ["ร่าง / ชุดเตรียมสอบ", (r) => r.u.driveDocs.map((d) => (KN_DOC[d.k] || [""])[0]).join(" ; "), "t", (r) => cPrepH(r.u)],
        ["ประวัติ / ความสัมพันธ์", (r) => histTx(r.u, r.o), "t", (r) => cHistH(r.u, r.o)],
        ["เส้นเงินในนาม", (r) => moneyV(r.o), "a", (r) => cMoneyH(r.u, r.o)],
        ["พงส.", (r) => r.u.off, "t", null, "xl"]
      ],
      rowAttr: () => 'class="click"', onRow: (r, e) => { if (e.target.closest("button,a")) return; WH.v = "c"; WH.fromT = 1; WH.sel = r.u.key; renderWitHub(); scrollTo(0, 0); },
      note: "1 แถว = 1 คน รวมจากหมายเรียก · นัดในชีตแผนงาน · ชุดเตรียมสอบใน Drive · ไฟล์คำให้การที่สอบแล้ว · ผังบุคคล · statement ; ครั้งที่สอบนับจากวันที่ไม่ซ้ำของนัดที่สอบแล้ว + สรุปคำให้การ เฉพาะหน่วยเรา (ไม่นับการสอบ / นัดของ DSI และที่รู้จากข่าว) ; กดแถว = ดูรายละเอียดทั้งหมดของคนนั้น"
    });
  }

  window.whView = (v) => { WH.v = v === "c" ? "c" : "t"; WH.fromT = 0; WH.sel = ""; WH.mode = "hub"; LS.set("cib_whv", WH.v); }; window.whViewCur = () => WH.v || LS.get("cib_whv") || "t"; window.whMode = () => WH.mode;   // แท็บย่อยใต้เมนูซ้าย (shell.js SUBS.wit)
  window.nhDbTab = (k) => { DBHUB = k; }; window.nhDbCur = () => DBHUB;
  function renderWitHub() {
    const m = $("#main");
    if (!m) return;
    if (window.navSubSync) setTimeout(navSubSync, 0);
    if (!WH.v) WH.v = LS.get("cib_whv") || "t";
    if (WH.mode === "sheet" && window.accHubPage) {
      accHubPage("wit");
      m.insertAdjacentHTML("afterbegin", `<div class="nh-subbar"><button type="button" class="btn o sm" id="whBackHub">${IC("back", 15)} กลับศูนย์รวมคำให้การ (แบ่งระยะ)</button><span class="muted">แก้ไขตารางพยานในชีตแผนงานได้โดยตรง</span></div>`);
      const b = document.getElementById("whBackHub");
      if (b) b.onclick = () => { WH.mode = "hub"; renderWitHub(); };
      return;
    }

    /* โหลดลิงก์เอกสาร Drive (HUB) + นัดหมายสด (ppApptLoad) + ข้อความต้นฉบับคำให้การ (docLoad) เบื้องหลังครั้งแรก */
    if (!WH.loaded && !WH.loading) {
      WH.loading = 1;
      Promise.all([
        (typeof HUBST !== "undefined" && HUBST === 0 && typeof hubLoad === "function") ? hubLoad().catch(() => { }) : Promise.resolve(),
        window.ppApptLoad ? ppApptLoad().catch(() => { }) : Promise.resolve(),
        (window.docLoad && DB.docs) ? docLoad().catch(() => { }) : Promise.resolve()
      ]).finally(() => { WH.loading = 0; WH.loaded = 1; if (TAB === "wit" && WH.mode === "hub") renderWitHub(); });
    }

    const ALL = buildUnifiedWit();
    const q = WH.q.trim().toLowerCase(), ws = q ? q.split(/\s+/).filter(Boolean) : [];
    const byRole = ALL.filter((u) => !WH.role || u.roles.includes(WH.role));
    const filtered = byRole.filter((u) => matchStage(u, WH.stage) && (!ws.length || ws.every((w) => u.hay.includes(w))));
    const wide = isWide();
    let cur = WH.sel ? ALL.find((u) => u.key === WH.sel) : null;
    if (!cur && wide && filtered.length) cur = filtered[0];
    if (cur && !filtered.some((x) => x.key === cur.key) && wide && filtered.length) cur = filtered[0];
    const pos = cur ? filtered.findIndex((x) => x.key === cur.key) : -1;

    const cAll = byRole.length;
    const cAppt = byRole.filter((u) => u.hasApptPending).length;
    const cOver = byRole.filter((u) => u.overAppt).length;
    const cSoon = byRole.filter((u) => u.nextAppt && dDiff(u.nextAppt.d) <= 7).length;
    const cPrep = byRole.filter((u) => u.hasPrep).length;
    const cDone = byRole.filter((u) => u.isDone).length;
    const cDocs = byRole.filter((u) => u.hasDoneDoc || u.hasSummary).length;

    const stages = [
      ["all", "#00264D", "users", cAll, "ทั้งหมด", "รวมทุกคนจากหมายเรียก · แผนงาน · Drive"],
      ["appt", smc("yel", "#D97706"), "cal", cAppt, "1. รอสอบ", [cOver ? `เลยนัด ${cOver}` : "", cSoon ? `ใน 7 วัน ${cSoon}` : ""].filter(Boolean).join(" · ") || "รอมาพบ / ออกหมาย"],
      ["prep", smc("blu", "#6E4CE6"), "doc", cPrep, "2. มีชุดเตรียม", "ร่างคำให้การ · ประเด็น · แนบท้าย"],
      ["done", "#2E7D32", "check", cDone, "3. สอบแล้ว", "มาพบและให้ถ้อยคำแล้ว"],
      ["docs", smc("grn", "#0A84FF"), "book", cDocs, "4. มีคำให้การ", "มีต้นฉบับคำให้การ / สรุปพร้อมอ่าน"]
    ];

    const wtExportRows = () => filtered.filter((u) => u.p && u.w).map((u) => ({ p: u.p, i: u.pIdx, w: u.w }));
    const hasSheetTab = !!(DB.plan && DB.plan.tabs && DB.plan.tabs.some((t) => /เป้าหมาย|พยาน/.test(t.name)) && window.pxEmbed);

    const listH = `<div class="card wh-lf">
        <label class="sbox">${IC("search", 16)}<input type="search" id="whQ" value="${E(WH.q)}" placeholder="ค้นชื่อ · พงส. · วันนัด · เนื้อหาคำให้การ · ชื่อเอกสาร"></label>
        <div class="wh-rf">
          <button type="button" class="chip sm${!WH.role ? " on" : ""}" data-whr="">ทุกฐานะ <small>${ALL.length}</small></button>
          ${WROLE_O.map((k) => { const n = ALL.filter((u) => u.roles.includes(k)).length; return n ? `<button type="button" class="chip sm gchip${WH.role === k ? " on" : ""}" data-whr="${k}" style="--c:${WROLE[k][1]}"><span class="dot" style="background:${WROLE[k][1]}"></span>${WROLE[k][0]} <small>${n}</small></button>` : ""; }).join("")}
        </div>
      </div>
      <div class="wh-list">${filtered.length ? filtered.map((u) => {
        const sub = u.nextAppt ? `นัด ${dTh(u.nextAppt.d)}${u.nextAppt.t ? ` ${u.nextAppt.t} น.` : ""}`
          : u.overAppt ? `เลยนัด ${dTh(u.overAppt.d)}`
          : u.doneDate ? `สอบเมื่อ ${dTh(u.doneDate)}`
          : u.off ? `พงส. ${u.off.split(" (")[0]}` : "";
        return `<button type="button" class="wh-item${cur && cur.key === u.key ? " on" : ""}" data-whk="${E(u.key)}" style="--c:${u.stage.c}">${(() => { const im = (u.p && u.p.img) || (typeof photoOf === "function" ? photoOf(u.name) : null); return `<span class="wh-iph">${im ? thumbEl(im, "pth") : `<span class="pth">${IC(u.p && u.p.org ? "build" : "user", 18)}</span>`}</span>`; })()}<span class="wh-ibd">
          <div class="wh-itop"><b>${E(u.name)}</b><span class="wh-st sm" style="--c:${u.stage.c}">${E(u.stage.l)}</span></div>
          <div class="wh-isub">${u.roles.map((r) => WROLE[r] ? WROLE[r][0] : "").filter(Boolean).join(" / ")}${sub ? ` · ${E(sub)}` : ""}</div></span>
        </button>`;   /* รูปหน้าในรายชื่อด้านซ้าย (ผู้ใช้สั่ง 21 ธ.ค. 69) */
      }).join("") : '<div class="card muted" style="text-align:center;padding:24px">ไม่พบรายชื่อตามตัวกรองนี้</div>'}</div>`;

    const drv = (DB.wit && DB.wit.drive) || null;
    const drvUrl = (drv && drv.url) || (typeof HUB !== "undefined" && HUB && HUB.root) || "";
    const drvName = (drv && drv.name) || "03 คำให้การที่สอบแล้ว";
    const drvBar = drvUrl ? `<div class="wh-drv">
        <div class="wh-drv-i"><span class="wh-drv-ic">📁</span><b title="วางไฟล์คำให้การที่สอบแล้วในโฟลเดอร์นี้ ระบบดึงและย่อให้เองทุกเช้า">${E(drvName)}</b></div>
        <div class="wh-drv-a">
          <a class="wh-dbtn pr" href="${E(drvUrl)}" target="_blank" rel="noopener">${IC("ext", 14)} เปิด</a>
          <button type="button" class="wh-dbtn" data-wh="cpdrv" data-u="${E(drvUrl)}" title="คัดลอกลิงก์โฟลเดอร์">${IC("copy", 14)}</button>
        </div>
      </div>` : "";

    m.innerHTML = `<div class="nh-head wh-head">
        <div class="nh-htop">
          <div class="nh-htx">
            <h1>${IC("doc", 22)} คำให้การ</h1>
          </div>
          <div class="nh-hact">
            <span class="ppseg" role="tablist">${[["t", "ตาราง"], ["c", "รายคน"]].map(([k, l]) => `<button type="button" data-whv="${k}" class="${WH.v === k ? "on" : ""}">${l}</button>`).join("")}</span>
            ${hasSheetTab ? `<button type="button" class="nh-btn" data-wh="sheet">${IC("edit", 15)} ตารางชีตแผนงาน</button>` : ""}
            ${window.witLiveOpen || window.docUpload ? `<button type="button" class="nh-btn pr" data-wh="up">${IC("upload", 15)} อัปโหลดคำให้การ</button>` : ""}
            ${drvUrl ? `<a class="nh-btn whdrvb" href="${E(drvUrl)}" target="_blank" rel="noopener" title="${E(drvName)} — วางไฟล์คำให้การที่สอบแล้วในโฟลเดอร์นี้ ระบบดึงและย่อให้เองทุกเช้า">${IC("ext", 15)} โฟลเดอร์ Drive</a>` : ""}
            ${ibx("doc", "ส่งออก Word สรุปคำให้การตามตัวกรอง", 'data-wh="word"')}
            ${ibx("xls", "ส่งออก Excel ทะเบียน + คำให้การตามตัวกรอง", 'data-wh="xls"')}
          </div>
        </div>
        ${drvBar}
        <div class="wh-stages">${stages.map(([k, col, ic, n, lb, sub]) => `<button type="button" class="wh-sc${WH.stage === k ? " on" : ""}" data-whs="${k}" style="--c:${col}">
          <span class="wh-sic">${IC(ic, 18)}</span>
          <span class="wh-stx" title="${E(sub)}"><b>${fmt0(n)}</b><span>${lb.replace(/^\d\. /, "")}</span></span>
        </button>`).join("")}</div>
      </div>
      ${WH.v === "t" ? `<div class="wh-rf wht-rf">
          <button type="button" class="chip sm${!WH.role ? " on" : ""}" data-whr="">ทุกฐานะ <small>${ALL.length}</small></button>
          ${WROLE_O.map((k) => { const n = ALL.filter((u) => u.roles.includes(k)).length; return n ? `<button type="button" class="chip sm gchip${WH.role === k ? " on" : ""}" data-whr="${k}" style="--c:${WROLE[k][1]}"><span class="dot" style="background:${WROLE[k][1]}"></span>${WROLE[k][0]} <small>${n}</small></button>` : ""; }).join("")}
        </div><div class="card wht" id="whT"></div>`
      : (WH.fromT && cur ? `<button type="button" class="back" data-wh="totbl">${IC("back", 18)} กลับตาราง</button>` : "") + (wide ? `<div class="wh-md"><div class="wh-l">${listH}</div><div class="wh-r">${renderDetail(cur, pos, filtered.length)}</div></div>`
        : (WH.sel && cur ? `${WH.fromT ? "" : `<button type="button" class="back" data-wh="backlist">${IC("back", 18)} กลับรายชื่อ (${filtered.length})</button>`}${renderDetail(cur, pos, filtered.length)}` : listH))}`;
    if (WH.v === "t") { const h = document.getElementById("whT"); if (h) witTable(h, filtered, window.ppX ? ppX.rows() : []); }

    if (cur && WH.q.trim() && typeof wtMark === "function") wtMark(document.getElementById("whWitBody"), WH.q);
    const activeEl = m.querySelector(".wh-item.on");
    if (activeEl && wide) activeEl.scrollIntoView({ block: "nearest" });

    let tm;
    m.oninput = (e) => {
      if (e.target.id !== "whQ") return;
      clearTimeout(tm);
      tm = setTimeout(() => {
        WH.q = e.target.value;
        renderWitHub();
        const x = document.getElementById("whQ");
        if (x) { x.focus(); x.setSelectionRange(WH.q.length, WH.q.length); }
      }, 260);
    };
    m.onclick = (e) => {
      const s = e.target.closest("[data-whs]"); if (s) { WH.stage = s.dataset.whs; WH.sel = ""; return renderWitHub(); }
      const r = e.target.closest("[data-whr]"); if (r) { WH.role = r.dataset.whr; WH.sel = ""; return renderWitHub(); }
      const it = e.target.closest("[data-whk]"); if (it) { WH.sel = it.dataset.whk; renderWitHub(); if (!wide) scrollTo(0, 0); return; }
      const vv = e.target.closest("[data-whv]"); if (vv) { WH.v = vv.dataset.whv; WH.fromT = 0; LS.set("cib_whv", WH.v); return renderWitHub(); }
      const a = e.target.closest("[data-wh]"); if (!a || a.disabled) return;
      const k = a.dataset.wh;
      if (k === "totbl") { WH.v = "t"; WH.fromT = 0; WH.sel = ""; return renderWitHub(); }
      if (k === "backlist") { WH.sel = ""; return renderWitHub(); }
      if (k === "sheet") { WH.mode = "sheet"; return renderWitHub(); }
      if (k === "up") { if (window.witLiveOpen) return witLiveOpen(); if (window.docUpload) return docUpload("wit"); return; }
      if (k === "up1" && cur && window.witLiveOpen) return witLiveOpen(cur.name);
      if (k === "cpdrv" && a.dataset.u) { if (navigator.clipboard) navigator.clipboard.writeText(a.dataset.u).then(() => toast("คัดลอกลิงก์โฟลเดอร์ Google Drive แล้ว — ส่งแชร์ให้ทีมได้เลย"), () => toast("คัดลอกไม่ได้")); return; }
      if (k === "aisum" && cur && window.witLiveSummarizeDoc) { const d = cur.doneDocs.find((x) => x.id === a.dataset.did); if (d) return witLiveSummarizeDoc(cur.name, d); return; }
      if (k === "wlgo" && a.dataset.nm) { const target = ALL.find((x) => hitName(x.name, a.dataset.nm)); if (target) return openPrepFor(target, 0); if (window.witLivePrep) return witLivePrep(a.dataset.nm); return; }
      if (k === "word" && typeof wtWord === "function") return wtWord(wtExportRows(), `คำให้การ (${WH.stage})`);
      if (k === "xls" && typeof wtXls === "function") return wtXls(wtExportRows(), `คำให้การ (${WH.stage})`);
      if (k === "step") { const nx = filtered[pos + +a.dataset.v]; if (nx) { WH.sel = nx.key; renderWitHub(); if (!wide) scrollTo(0, 0); } return; }
      if (k === "prep" && cur) return openPrepFor(cur, +a.dataset.i || 0);
      if (k === "pp" && cur) { if (window.ppOpen) { if (ppOpen({ nm: cur.name })) return; } if (cur.pIdx >= 0 && typeof pplModal === "function") pplModal(people(), cur.pIdx); return; }
      if (k === "word1" && cur && cur.p && cur.w && typeof wtWord === "function") return wtWord([{ p: cur.p, i: cur.pIdx, w: cur.w }], cur.name);
    };
  }

  window.pWit = function () {
    if (!ON()) return pWitOrig && pWitOrig();
    return renderWitHub();
  };

  window.wtOpen = function (i, from) {
    if (!ON()) return wtOpenOrig && wtOpenOrig(i, from);
    const P = typeof people === "function" ? people() : [];
    const p = P[i];
    if (p) { WH.sel = nKey(p.name); WH.stage = "all"; WH.role = ""; WH.q = ""; WH.mode = "hub"; }
    if (TAB !== "wit") go("wit"); else renderWitHub();
    if (!isWide()) scrollTo(0, 0);
  };

  /* เชื่อม accHubGo("wit") ให้เปิดศูนย์คำให้การโหมดตารางชีตเมื่อกดมาจากแผนงาน */
  const ahg0 = window.accHubGo;
  if (typeof ahg0 === "function") {
    window.accHubGo = function (k) {
      if (ON() && k === "wit") { WH.mode = "sheet"; return go("wit"); }
      return ahg0.apply(this, arguments);
    };
  }

  window.nhOpenPrepByName = function (nm) {
    if (!ON() || !nm) return;
    const ALL = buildUnifiedWit();
    const u = ALL.find((x) => hitName(x.name, nm));
    if (u) return openPrepFor(u, 0);
    if (window.dxNew) return dxNew({ n: nm, accs: [], role: "ผู้ให้ถ้อยคำ" });
  };

  /* ---------- CSS สไตล์ macOS เรียบ สะอาดตา ---------- */
  const st = document.createElement("style");
  st.textContent = `
.nh-head{background:var(--card,#fff);border:1px solid var(--ln,#e3e8ef);border-radius:18px;padding:14px 16px;margin-bottom:14px;box-shadow:0 2px 12px rgba(15,23,42,.04)}
.nh-htop{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.nh-eb{display:block;font-size:.76rem;font-weight:700;color:#0A6CFF;letter-spacing:.02em;text-transform:uppercase}
.nh-htx h1{margin:2px 0 0;font-size:1.3rem;display:flex;align-items:center;gap:8px}
.nh-hact{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.nh-btn{border:1px solid var(--ln,#d7dde8);background:var(--card,#fff);color:inherit;border-radius:10px;padding:7px 13px;font:inherit;font-size:.86rem;font-weight:600;display:inline-flex;align-items:center;gap:6px;cursor:pointer}
.nh-btn:hover{border-color:#0A84FF;color:#0A6CFF}.nh-btn.pr{background:linear-gradient(135deg,#0A84FF,#005CE6);border-color:transparent;color:#fff}.nh-btn.pr:hover{filter:brightness(1.06);color:#fff}
.nh-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;background:rgba(148,163,184,.12);padding:4px;border-radius:13px}
.nh-seg button{border:0;background:transparent;color:var(--mut,#546E7A);border-radius:10px;padding:9px 12px;font:inherit;font-size:.9rem;font-weight:600;display:flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;transition:all .14s}
.nh-seg button:hover{color:var(--ink,#1D1D1F)}.nh-seg button.on{background:var(--card,#fff);color:#0A6CFF;box-shadow:0 2px 8px rgba(15,23,42,.1)}
.nh-seg button em{font-style:normal;font-size:.76rem;padding:1px 7px;border-radius:999px;background:rgba(10,132,255,.12);color:#0A6CFF}
.nh-subbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}
.wh-drv{margin:0 0 12px;padding:12px 15px;border-radius:14px;background:linear-gradient(135deg,#0f2d5e 0%,#1d4ed8 100%);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;box-shadow:0 4px 14px rgba(15,45,94,.18)}
.wh-drv-i{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.wh-drv-ic{font-size:1.55rem;line-height:1;flex:none}
.wh-drv-i b{display:block;font-size:.9rem;color:#fff}.wh-drv-i small{display:block;font-size:.76rem;color:rgba(255,255,255,.86);line-height:1.4;margin-top:2px}
.wh-drv-a{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.wh-dbtn{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:9px;font-size:.78rem;font-weight:700;background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.28);text-decoration:none;transition:all .12s;white-space:nowrap}
.wh-dbtn:hover{background:rgba(255,255,255,.28)}
.wh-dbtn.pr{background:#FFD403;color:#00264D;border-color:#FFD403}.wh-dbtn.pr:hover{background:#ffe14d}
.wh-dbtn.ai{background:linear-gradient(135deg,#22c55e,#059669);color:#fff;border-color:transparent}
.wht-rf{margin:0 0 10px}
#ppT table.xt td{vertical-align:top}#ppT .wht-l{white-space:nowrap}
.wht table.xt td{white-space:normal;vertical-align:top;font-size:.84rem;line-height:1.45}
.wht table.xt td:nth-child(1){min-width:190px}.wht table.xt td:nth-child(2){min-width:200px}.wht table.xt td:nth-child(3){min-width:150px}.wht table.xt td:nth-child(4){min-width:190px}.wht table.xt td:nth-child(5){min-width:170px}.wht table.xt td:nth-child(6){min-width:230px}.wht table.xt td:nth-child(7){min-width:200px}
.wht table.xt tbody td:first-child{position:sticky;left:0;z-index:1;background:var(--card,#fff);box-shadow:2px 0 4px rgba(15,23,42,.06)}
.wht table.xt thead th:first-child{position:sticky;left:0;z-index:3}
.wht .pnm{display:flex;gap:8px;align-items:flex-start;min-width:0}.wht .pnm b{white-space:normal;overflow-wrap:anywhere}.wht .pnm .wh-st{align-self:flex-start;max-width:100%;white-space:normal}.wht table.xt td:first-child{overflow:hidden}.wht .pnm>span:last-child{display:flex;flex-direction:column;gap:3px;min-width:0}
.wht-l{margin:2px 0}.wht-l.nx{font-weight:600;background:rgba(10,132,255,.08);border-radius:6px;padding:1px 4px}
.wht-n{display:block;font-size:.95rem;color:#1B5E20}
.wht-c{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:4px;margin:2px 3px 2px 0;padding:2px 8px;border-radius:8px;font-size:.76rem;font-weight:600;border:1px solid color-mix(in srgb,var(--c,#455A64) 45%,transparent);color:var(--c,#455A64);background:color-mix(in srgb,var(--c,#455A64) 8%,transparent);text-decoration:none;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wht-c.dn{--c:#1B5E20}.wht-c.ad{--c:#00897B}.wht-c:hover{filter:brightness(.9)}
.wht-tx{color:var(--mut,#546E7A);font-size:.8rem}
.wht-r{display:inline-block;margin:2px 4px 2px 0;padding:1px 7px;border-radius:999px;background:rgba(126,87,194,.1);color:#5E35B1;font-size:.75rem;font-weight:600}.wht-r small{font-weight:400;color:var(--mut,#546E7A)}.wht-r.w{background:rgba(194,24,91,.1);color:#AD1457}.wht-r.d{background:rgba(120,144,156,.14);color:#546E7A}
@media(max-width:700px){.wht table.xt td{font-size:.76rem}.wht table.xt td:nth-child(1){min-width:112px;max-width:124px}.wht table.xt td:nth-child(n+2){min-width:150px}.wht table.xt td:nth-child(6){min-width:180px}.wht .pnm>.pth,.wht .pnm>img{display:none}.wht .wh-st.sm{font-size:.68rem}}
.wht-in{color:#B7791F}.wht-out{color:#C62828}
.wh-livelist{display:flex;flex-direction:column;gap:9px;margin-bottom:10px}
.wh-livecard{background:linear-gradient(135deg,#f0fdf4,#eff6ff);border:1px solid #86efac;border-left:4px solid #15803d;border-radius:12px;padding:11px 13px}
.wh-lvhd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.wh-lvhd b{font-size:.86rem;color:#14532d}
.wh-lvsum{margin:0 0 6px;font-size:.83rem;color:#0f172a;line-height:1.5}
.wh-lvul{margin:0 0 8px;padding-left:18px;font-size:.81rem;color:#334155;line-height:1.5}
.wh-lvrefs{margin-top:6px;padding-top:7px;border-top:1px dashed #bbf7d0}.wh-lvrefs small{display:block;font-size:.75rem;color:#1e3a8a;font-weight:700;margin-bottom:5px}
.wh-lvrefs>div{display:flex;flex-wrap:wrap;gap:6px}
.wh-lvgo{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;background:#1d4ed8;color:#fff;font-size:.75rem;font-weight:700}
.wh-lvgo:hover{background:#1e40af}
.wh-lvmeta{margin-top:6px;font-size:.72rem;color:#64748b}
.wh-stages{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.wh-sc{border:1.5px solid var(--ln,#e2e8f0);background:var(--bg,#F8FAFC);color:inherit;border-radius:13px;padding:10px 11px;text-align:left;display:flex;align-items:flex-start;gap:9px;cursor:pointer;transition:all .14s}
.wh-sc:hover{border-color:var(--c);transform:translateY(-1px)}.wh-sc.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 10%,var(--card,#fff));box-shadow:0 4px 14px color-mix(in srgb,var(--c) 18%,transparent)}
.wh-sic{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c)}
.wh-stx{min-width:0;display:flex;flex-direction:column;line-height:1.25}.wh-stx b{font-size:1.22rem;color:var(--c)}.wh-stx span{font-size:.84rem;font-weight:700;margin-top:1px}.wh-stx small{font-size:.73rem;color:var(--mut,#64748b);margin-top:2px}
.wh-md{display:grid;grid-template-columns:minmax(320px,380px) minmax(0,1fr);gap:14px;align-items:start}
.wh-lf{padding:10px 12px;margin-bottom:8px}.wh-rf{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
.wh-list{display:flex;flex-direction:column;gap:7px;max-height:74vh;overflow:auto;padding-right:2px}
.wh-item{width:100%;text-align:left;border:1px solid var(--ln,#e2e8f0);border-left:4px solid var(--c);background:var(--card,#fff);color:inherit;border-radius:12px;padding:9px 11px;cursor:pointer;transition:all .12s;font:inherit}
.wh-item:hover{border-color:var(--c);box-shadow:0 2px 10px rgba(15,23,42,.06)}.wh-item.on{border-color:#0A84FF;background:color-mix(in srgb,#0A84FF 7%,var(--card,#fff));box-shadow:0 4px 14px rgba(10,132,255,.14)}
.wh-item{display:flex;align-items:center;gap:10px}.wh-iph{flex:none}.wh-iph .pth{width:42px;height:42px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#E9EFF7;color:#78909C}.wh-iph .pth img{width:100%;height:100%;object-fit:cover}.wh-ibd{flex:1;min-width:0;display:block}.wh-itop{display:flex;align-items:center;justify-content:space-between;gap:6px}.wh-itop b{font-size:.95rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wh-isub{font-size:.8rem;color:var(--mut,#64748b);margin:2px 0 6px}
.wh-st{font-size:.75rem;font-weight:700;padding:2px 9px;border-radius:999px;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c);white-space:nowrap;flex:none}
.wh-st.sm{font-size:.71rem;padding:1px 7px}
.wh-badges{display:flex;flex-wrap:wrap;gap:4px}
.wh-b{font-size:.72rem;font-weight:600;padding:1px 7px;border-radius:6px;border:1px solid transparent}
.wh-b.b-dr{background:#EBF4FF;color:#0055B3;border-color:rgba(10,132,255,.25)}
.wh-b.b-is{background:#FFF8E6;color:#9A5400;border-color:rgba(217,119,6,.28)}
.wh-b.b-ax{background:#F3EFFF;color:#5232B8;border-color:rgba(110,76,230,.28)}
.wh-b.b-dn{background:#E8F6ED;color:#146837;border-color:rgba(31,138,76,.3)}
.wh-b.off{background:rgba(148,163,184,.1);color:#94A3B8;opacity:.6}
.wh-det{display:flex;flex-direction:column;gap:11px}
.wh-dh{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;padding:13px 15px}
.wh-di{flex:1 1 220px;min-width:0}.wh-drow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.wh-drow h3{margin:0;font-size:1.15rem}
.wh-dsub{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:5px}.wh-off{font-size:.8rem;color:var(--mut,#64748b)}
.wh-accs{margin-top:6px}.wh-dpn{display:flex;align-items:center;gap:5px;flex:none}
.wh-sh{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.wh-shc{font-size:.78rem;background:rgba(148,163,184,.14);border-radius:7px;padding:2px 8px}
.wh-sec{padding:13px 15px;border-left:4px solid var(--ln)}.wh-sec.s-ap{border-left-color:#D97706}.wh-sec.s-pr{border-left-color:#6E4CE6}.wh-sec.s-dn{border-left-color:#1F8A4C}
.wh-sec h4{margin:0 0 9px;font-size:.96rem;display:flex;align-items:center;gap:7px}
.wh-sm{margin:4px 0 0;font-size:.86rem}
.wh-aplist{display:flex;flex-direction:column;gap:6px}
.wh-ap{padding:8px 10px;border-radius:10px;background:rgba(148,163,184,.08);border:1px solid var(--ln,#e2e8f0)}
.wh-ap1{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.wh-ap2{font-size:.82rem;color:var(--mut,#546E7A);margin-top:3px}
.wh-tag{font-size:.73rem;font-weight:700;padding:1px 8px;border-radius:999px;background:rgba(148,163,184,.18);color:var(--mut,#475569)}
.wh-tag.g{background:#E8F6ED;color:#146837}.wh-tag.r{background:#FDECEC;color:#B71C1C}.wh-tag.b{background:#EBF4FF;color:#0055B3}
.wh-prep-cta{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px}
.wh-docgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px;margin-bottom:8px}
.wh-doccard{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-radius:11px;border:1px solid var(--ln,#e2e8f0);border-left:4px solid var(--c);background:var(--bg,#F8FAFC)}
.wh-dc-t{min-width:0;flex:1}.wh-dc-t b{display:block;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wh-dc-t small{display:block;font-size:.74rem;color:var(--mut,#64748b);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wh-dc-a{display:flex;align-items:center;gap:5px;flex:none}
.wh-empty{text-align:center;padding:40px 20px}
@media (max-width:1100px){.wh-stages{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:860px){.wh-md{grid-template-columns:1fr}.wh-list{max-height:none}.nh-seg{grid-template-columns:1fr}.wh-stages{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
  document.head.appendChild(st);
})();
