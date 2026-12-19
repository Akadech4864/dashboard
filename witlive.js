/* witlive.js — อัปโหลดคำให้การที่สอบแล้ว + AI สกัดข้อเท็จจริง/บุคคลที่ถูกพาดพิง แชร์เข้าฐานสอบปากคำทั้งทีมทันที (เฉพาะ perOn() — ไม่กระทบเว็บหลัก)
   การเก็บข้อมูลสด (ไม่ต้องติดตั้ง Apps Script เพิ่ม) :
     1) อัปโหลดไฟล์ต้นฉบับ (.docx / .pdf / .txt) ขึ้น Google Drive ผ่าน hubCall("upload") พร้อมบันทึกสรุปและโครงสร้าง #WITLIVE:{...} ในแท็บ ส่งงาน ของชีตแผนสั่งการ (ไม่เกิน 5,000 ตัวอักษร ตัดข้อมูลส่วนบุคคลออกก่อนส่ง)
     2) ทุกคนในทีมที่เปิดหน้าเว็บหรือกดเตรียมสอบปากคำจะดึง HUB.subs อัตโนมัติ → witLiveMerged() ผสานเข้า DB.wit.P → qaset.js (xwQ) สร้างคำถามหมวด "จากคำให้การผู้อื่น (อัปเดตสด)" ให้ผู้ที่ถูกพาดพิงทันทีโดยไม่เปิดเผยชื่อผู้ให้การ
     3) แคชทันทีใน localStorage (cib_witlive) เพื่อให้ผู้ส่งเห็นผลทันที 0 วินาที และผสานซ้ำกับ HUB.subs อัตโนมัติเมื่อชีตซิงก์เสร็จ
   ห้ามเขียนชื่อบุคคล / คดี / หน่วย ในไฟล์นี้ (deploy_site.sh ตรวจ) */
(() => {
  "use strict";
  const ON = () => typeof perOn === "function" && perOn();
  const LS_KEY = "cib_witlive";
  const MARK = "#WITLIVE:";
  const MAX_NOTE = 4600;
  const E = (s) => esc(String(s == null ? "" : s));
  const TD = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  const TT = /^(?:ว่าที่\s*)?(?:(?:[ก-ฮ]{1,3}\.){2,4}(?:หญิง)?|นางสาว|น\.ส\.|นาย|นาง|ด\.ช\.|ด\.ญ\.|MR\.?|MRS\.?|MISS|MS\.?|บจก\.?|บริษัท|หจก\.?)\s*/i;
  const nKey = (s) => String(s || "").replace(/\([^)]*\)/g, " ").replace(TT, "").replace(/[\s.\-_]/g, "").toLowerCase();
  const cut = (s, n) => { const t = String(s || "").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };

  /* ---------- อ่าน / เขียน แคชท้องถิ่น + ดึงจาก HUB.subs ---------- */
  function readLS() {
    try { const a = JSON.parse(localStorage.getItem(LS_KEY) || "[]"); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function saveLS(rec) {
    try {
      const L = readLS().filter((x) => x && x.id !== rec.id);
      L.unshift(rec);
      localStorage.setItem(LS_KEY, JSON.stringify(L.slice(0, 60)));
    } catch (e) { }
  }
  function parseMark(txt, sub) {
    const s = String(txt || ""), i = s.indexOf(MARK);
    if (i < 0) return null;
    const raw = s.slice(i + MARK.length).trim();
    const s0 = raw.indexOf("{"), s1 = raw.lastIndexOf("}");
    if (s0 < 0 || s1 <= s0) return null;
    try {
      const j = JSON.parse(raw.slice(s0, s1 + 1));
      if (!j || !j.n) return null;
      const fl = (sub && sub.links && sub.links.file && sub.links.file[0]) || null;
      return {
        v: j.v || 1,
        id: j.id || (sub && sub.c && sub.c.sid) || ("wl_" + nKey(j.n) + "_" + (j.d || "")),
        n: String(j.n || "").trim(),
        r: String(j.r || "พยาน").trim(),
        d: String(j.d || "").trim(),
        off: String(j.off || "").trim(),
        stance: String(j.stance || "").trim(),
        sum: String(j.sum || "").trim(),
        said: Array.isArray(j.said) ? j.said.map((x) => String(x || "").trim()).filter(Boolean) : [],
        refs: Array.isArray(j.refs) ? j.refs.filter((x) => x && x.who).map((x) => ({
          who: String(x.who || "").trim(),
          fact: String(x.fact || "").trim(),
          q: String(x.q || "").trim()
        })) : [],
        by: (sub && sub.c && sub.c.by) || j.by || "",
        at: (sub && sub.c && sub.c.t) || j.at || "",
        url: (fl && fl.u) || j.url || "",
        fname: (fl && fl.t) || j.fname || "",
        sid: (sub && sub.c && sub.c.sid) || "",
        fromSheet: !!sub
      };
    } catch (e) { return null; }
  }

  function witLiveList() {
    if (!ON()) return [];
    const out = [], seen = new Set();
    const push = (r) => {
      if (!r || !r.n) return;
      const k = r.id || (nKey(r.n) + "|" + r.d + "|" + r.sum.slice(0, 40));
      if (seen.has(k)) return;
      seen.add(k); out.push(r);
    };
    const subs = (typeof HUB !== "undefined" && HUB && Array.isArray(HUB.subs)) ? HUB.subs.slice().reverse() : [];
    subs.forEach((s) => { const r = parseMark(s && s.c && s.c.text, s); if (r) push(r); });
    readLS().forEach((r) => push(r));
    return out;
  }

  function witLiveMerged(baseWit) {
    const W = baseWit || (typeof DB !== "undefined" && DB && DB.wit) || { P: [] };
    if (!ON()) return W;
    const live = witLiveList();
    if (!live.length) return W;
    const P = (W.P || []).map((p) => Object.assign({}, p, { s: (p.s || []).slice(), o: (p.o || []).slice() }));
    live.forEach((rec) => {
      const k = nKey(rec.n);
      const stObj = {
        date: rec.d || "",
        stance: rec.stance || "",
        sum: rec.sum || "",
        said: rec.said || [],
        refs: rec.refs || [],
        officer: rec.off || "",
        live: 1,
        url: rec.url || "",
        fname: rec.fname || "",
        by: rec.by || ""
      };
      let p = P.find((x) => { const xk = nKey(x.n); return xk && k && (xk === k || (xk.length >= 6 && k.includes(xk)) || (k.length >= 6 && xk.includes(k))); });
      if (p) {
        if (!p.s.some((z) => z.live && z.sum === stObj.sum && z.date === stObj.date)) p.s.unshift(stObj);
        if (!p.d && rec.d) p.d = rec.d;
        p.st = "stmt";
        p.live = 1;
        (p.ev || []).forEach((e) => {
          if (e.st !== "done" && (!e.d || e.d <= (rec.d || TD()))) { e.st = "done"; e.stx = "มาตามนัดแล้ว · สอบปากคำแล้ว"; }
        });
      } else {
        const roleCode = /ผู้ต้องหา/.test(rec.r) ? "sus" : /ผู้เสียหาย/.test(rec.r) ? "vic" : "wit";
        P.push({ n: rec.n, r: roleCode, st: "stmt", d: rec.d || "", live: 1, s: [stObj], o: [] });
      }
    });
    return Object.assign({}, W, { P });
  }

  /* ---------- บีบอัดข้อมูลให้อยู่ในขีดจำกัดช่อง Google Sheet (≤ 4,600 ตัวอักษร) ---------- */
  function buildSheetNote(rec) {
    const clean = (o) => {
      const hdr = `[คำให้การที่สอบแล้ว] ${o.n} (${o.r || "พยาน"})${o.d ? " · สอบวันที่ " + o.d : ""}${o.stance ? " · " + o.stance : ""}`;
      const body = o.sum ? `สรุป: ${o.sum}` : "";
      const refNames = (o.refs || []).map((x) => x.who).filter(Boolean);
      const rline = refNames.length ? `พาดพิง: ${refNames.join(", ")}` : "";
      const json = MARK + JSON.stringify(o);
      return [hdr, body, rline, json].filter(Boolean).join("\n");
    };
    const o = {
      v: 1, id: rec.id, n: cut(rec.n, 90), r: cut(rec.r || "พยาน", 30), d: rec.d || "",
      off: cut(rec.off || "", 80), stance: cut(rec.stance || "", 80),
      sum: cut(rec.sum || "", 420),
      said: (rec.said || []).slice(0, 8).map((x) => cut(x, 220)),
      refs: (rec.refs || []).slice(0, 8).map((x) => ({ who: cut(x.who, 70), fact: cut(x.fact, 180), q: cut(x.q, 240) }))
    };
    let s = clean(o);
    while (s.length > MAX_NOTE && o.said.length > 2) { o.said.pop(); s = clean(o); }
    while (s.length > MAX_NOTE && o.refs.length > 3) { o.refs.pop(); s = clean(o); }
    if (s.length > MAX_NOTE) {
      o.sum = cut(o.sum, 240);
      o.said = o.said.map((x) => cut(x, 140));
      o.refs = o.refs.map((x) => ({ who: x.who, fact: cut(x.fact, 120), q: cut(x.q, 160) }));
      s = clean(o);
    }
    return s.slice(0, MAX_NOTE);
  }

  /* ---------- รวบรวมรายชื่อบุคคลทั้งหมดในคดี (ใช้จับคู่ผู้ให้ถ้อยคำและผู้ถูกพาดพิง) ---------- */
  function casePeopleList() {
    const m = new Map();
    const add = (nm) => {
      const t = String(nm || "").trim();
      const k = nKey(t);
      if (!k || k.length < 4 || m.has(k)) return;
      m.set(k, t);
    };
    try { (typeof people === "function" ? people() : []).forEach((p) => add(p.name)); } catch (e) { }
    try { ((DB.rel && DB.rel.people) || []).forEach((p) => add(p.name)); } catch (e) { }
    try { ((DB.wit && DB.wit.P) || []).forEach((p) => add(p.n)); } catch (e) { }
    return [...m.values()];
  }

  function guessSpeaker(text, fname) {
    const P = casePeopleList();
    const head = nKey(String(text || "").slice(0, 2600));
    let best = null;
    P.forEach((nm) => {
      const k = nKey(nm);
      if (k.length < 6) return;
      const i = head.indexOf(k);
      if (i >= 0 && (!best || i < best.i || (i === best.i && k.length > best.k.length))) best = { i, k, nm };
    });
    if (!best && fname) {
      const fk = nKey(fname);
      const hit = P.find((nm) => { const k = nKey(nm); return k.length >= 6 && fk.includes(k); });
      if (hit) best = { nm: hit };
    }
    const rM = /เป็น\s*(ผู้ต้องหา|พยาน|ผู้เสียหาย|ผู้กล่าวหา)/.exec(String(text || "").slice(0, 3000));
    const dM = /วันที่\s*(\d{1,2})\s*(มกราคม|กุมภาพันธ์|มีนาคม|เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|สิงหาคม|กันยายน|ตุลาคม|พฤศจิกายน|ธันวาคม|ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s*(?:พ\.ศ\.?\s*)?(\d{4})/.exec(String(text || "").slice(0, 2500));
    let iso = TD();
    if (dM) {
      const mos = ["มกรา", "กุมภา", "มีนา", "เมษา", "พฤษภา", "มิถุนา", "กรกฎา", "สิงหา", "กันยา", "ตุลา", "พฤศจิกา", "ธันวา"];
      const mo2 = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
      let mi = mos.findIndex((x) => dM[2].startsWith(x));
      if (mi < 0) mi = mo2.indexOf(dM[2]);
      const y = +dM[3] > 2400 ? +dM[3] - 543 : +dM[3];
      if (mi >= 0 && y > 2000 && y < 2100) iso = `${y}-${String(mi + 1).padStart(2, "0")}-${String(+dM[1]).padStart(2, "0")}`;
    }
    return { name: best ? best.nm : "", role: rM ? rM[1] : "พยาน", date: iso };
  }

  /* ---------- สกัดข้อเท็จจริงและผู้ถูกพาดพิง (AI + fallback) ---------- */
  function heurExtract(who, role, text) {
    const clean = String(text || "").replace(/\r/g, "").trim();
    const lines = clean.split(/\n+/).map((x) => x.trim()).filter((x) => x.length >= 25);
    const ans = lines.filter((x) => /^(ตอบ|ข้าฯ|ข้าพเจ้า|ขอให้การ|ความจริง)/.test(x)).slice(0, 6);
    const said = (ans.length ? ans : lines.slice(0, 5)).map((x) => cut(x.replace(/^ตอบ\s*/, ""), 200));
    const sum = said.length ? cut(said.slice(0, 2).join(" · "), 320) : `บันทึกคำให้การของ ${who}`;
    const meK = nKey(who);
    const refs = [];
    const bodyK = nKey(clean);
    casePeopleList().forEach((nm) => {
      const k = nKey(nm);
      if (!k || k.length < 6 || k === meK || (meK && (k.includes(meK) || meK.includes(k)))) return;
      if (!bodyK.includes(k)) return;
      const firstWord = nm.replace(TT, "").split(/\s+/)[0];
      const hitLine = lines.find((ln) => ln.includes(firstWord) || nKey(ln).includes(k)) || "";
      const fact = cut(hitLine.replace(/ข้าพเจ้า|ข้าฯ/g, "ผู้ให้ถ้อยคำ") || `มีการกล่าวถึง ${nm} ในคำให้การ`, 170);
      refs.push({
        who: nm,
        fact,
        q: `มีพยานบุคคลให้การต่อพนักงานสอบสวนในทำนองว่า ${fact} ท่านจะให้การว่าอย่างไร และข้อเท็จจริงตรงกับที่ท่านทราบหรือไม่`
      });
    });
    return { mode: "heuristic", stance: "ให้การแล้ว (อัปเดตสด)", sum, said, refs: refs.slice(0, 8) };
  }

  async function aiExtractTestimony(who, role, text, onStep) {
    const red = String(text || "");
    if (!window.aiCore || !aiCore.ready() || red.trim().length < 30) {
      return heurExtract(who, role, red);
    }
    const P = casePeopleList().slice(0, 90);
    const sys = `คุณคือผู้ช่วยพนักงานสอบสวน วิเคราะห์บันทึกคำให้การที่สอบเสร็จแล้ว เพื่อสกัดข้อเท็จจริงสำคัญและสร้างคำถามซักค้านสำหรับผู้เกี่ยวข้องรายอื่นในคดี
กฎสำคัญ:
1. ห้ามแต่งเติมข้อเท็จจริงนอกเหนือจากคำให้การที่ให้มา
2. ในฟิลด์ "fact" และ "q" ของแต่ละบุคคลที่ถูกพาดพิง ห้ามเปิดเผยชื่อของผู้ให้ถ้อยคำรายนี้เด็ดขาด ให้ใช้คำว่า "มีพยานบุคคลให้การต่อพนักงานสอบสวนในทำนองว่า..."
3. คำถามใน "q" ต้องเป็นสำนวนสอบสวนสุภาพ ชัดเจน ถามตรงประเด็นที่ถูกพาดพิง (เรื่องเงิน บัญชี การสั่งการ การรับมอบ หรือความสัมพันธ์)
4. ตอบเป็น JSON Object เท่านั้น ตามโครงสร้างนี้:
{
  "stance": "ท่าทีการให้การสั้นๆ เช่น ให้การเป็นประโยชน์ / รับบางส่วน / ปฏิเสธ",
  "sum": "สรุปสาระสำคัญของคำให้การทั้งหมด 2-3 ประโยคภาษาไทย",
  "said": ["ข้อเท็จจริงสำคัญข้อที่ 1 (ระบุชื่อบุคคล/บัญชี/ยอดเงินที่กล่าวถึงให้ชัด)", "ข้อที่ 2", "...ไม่เกิน 7 ข้อ"],
  "refs": [
    {
      "who": "ชื่อ-นามสกุลผู้เกี่ยวข้องที่ถูกพาดพิง (อิงสะกดตามรายชื่อบุคคลในคดีถ้าตรงกัน และห้ามใส่ชื่อผู้ให้ถ้อยคำเอง)",
      "fact": "สาระที่ถูกพาดพิง 1 ประโยค (ห้ามเอ่ยชื่อผู้ให้ถ้อยคำ)",
      "q": "คำถามสำหรับสอบปากคำบุคคลนี้ (ขึ้นต้นว่า มีพยานบุคคลให้การต่อพนักงานสอบสวนในทำนองว่า ... ท่านจะให้การว่าอย่างไร)"
    }
  ]
}`;
    const userTxt = [
      `ผู้ให้ถ้อยคำ: ${who} (${role || "พยาน"})`,
      `รายชื่อบุคคลในคดี (ใช้เทียบสะกดชื่อผู้ถูกพาดพิง): ${P.join(", ")}`,
      `เนื้อหาคำให้การ (ต้นฉบับครบถ้วน):\n${red.slice(0, 22000)}`
    ].join("\n\n");
    if (onStep) onStep("กำลังให้ AI อ่านคำให้การ สกัดข้อเท็จจริง และจับคู่ผู้ถูกพาดพิง…");
    try {
      const resp = await aiCore.post({ max_tokens: 2400, system: sys, messages: [{ role: "user", content: userTxt }] });
      const raw = (resp && resp.content || []).filter((x) => x.type === "text").map((x) => x.text).join("\n").trim();
      const s0 = raw.indexOf("{"), s1 = raw.lastIndexOf("}");
      if (s0 < 0 || s1 <= s0) throw new Error("AI ไม่ได้ส่ง JSON");
      const j = JSON.parse(raw.slice(s0, s1 + 1));
      const meK = nKey(who);
      const refs = (Array.isArray(j.refs) ? j.refs : [])
        .filter((x) => x && x.who && nKey(x.who) !== meK)
        .map((x) => ({
          who: String(x.who || "").trim(),
          fact: String(x.fact || "").trim(),
          q: String(x.q || "").trim()
        })).slice(0, 8);
      return {
        mode: "ai",
        stance: String(j.stance || "").trim() || "ให้การแล้ว",
        sum: String(j.sum || "").trim(),
        said: (Array.isArray(j.said) ? j.said : []).map((x) => String(x || "").trim()).filter(Boolean).slice(0, 8),
        refs
      };
    } catch (e) {
      const fb = heurExtract(who, role, red);
      fb.aiErr = e.message || String(e);
      return fb;
    }
  }

  /* ---------- จับคู่งานแผนงานเกี่ยวกับการสอบปากคำ (ถ้ามี) ---------- */
  function findWitTask(who) {
    try {
      const T = (typeof PLD !== "undefined" && PLD && PLD.plan && PLD.plan.tasks) || [];
      const wk = nKey(who);
      if (wk.length >= 4) {
        const hit = T.find((t) => /สอบ/.test(t.task || "") && nKey(t.task + " " + (t.detail || "")).includes(wk));
        if (hit) return hit.id;
      }
      const gen = T.find((t) => /สอบพยาน|สอบปากคำ/.test(t.task || "") && !pldEnd(t));
      return gen ? gen.id : "";
    } catch (e) { return ""; }
  }

  /* ---------- เปิดเตรียมสอบปากคำบุคคลที่ถูกพาดพิงทันที ---------- */
  function openPrepByName(nm) {
    if (!nm) return;
    closeModal();
    if (window.nhOpenPrepByName) return window.nhOpenPrepByName(nm);
    if (window.dxNew) {
      const P = typeof people === "function" ? people() : [];
      const p = P.find((x) => nKey(x.name) === nKey(nm) || nKey(x.name).includes(nKey(nm)));
      const accs = ((p && p.accs) || []).map((a) => a.acc || a);
      return dxNew({ n: (p && p.name) || nm, accs, role: "ผู้ให้ถ้อยคำ" });
    }
  }
  window.witLivePrep = openPrepByName;

  /* ---------- หน้าต่างอัปโหลดคำให้การ + AI สกัดพาดพิง ---------- */
  function witLiveOpen(presetName, prefill) {
    if (!ON()) return;
    const P = casePeopleList();
    const staff = (typeof HUB !== "undefined" && HUB && HUB.people) || [];
    const me = typeof hubBy === "function" ? hubBy() : "";
    const tasks = (typeof PLD !== "undefined" && PLD && PLD.plan && PLD.plan.tasks) ? PLD.plan.tasks.filter((t) => t.status !== "ไม่ต้องดำเนินการ") : [];
    const hasAi = !!(window.aiCore && aiCore.ready());
    const st = { file: (prefill && prefill.file) || null, text: (prefill && prefill.text) || "", res: null, busy: false, docName: (prefill && prefill.docName) || "" };

    const byOpts = `<option value="">— เลือกชื่อผู้บันทึก —</option>${staff.map((p) => `<option${p === me ? " selected" : ""}>${E(p)}</option>`).join("")}${me && !staff.includes(me) ? `<option selected>${E(me)}</option>` : ""}<option value="*">อื่น ๆ (พิมพ์ชื่อ)</option>`;
    const tDef = presetName ? findWitTask(presetName) : "";
    const tOpts = `<option value="">— เก็บเข้าคลังไฟล์คดีทั่วไป —</option>` + tasks.map((t) => `<option value="${E(t.id)}"${t.id === tDef ? " selected" : ""}>${E(t.id)} · ${E(cut(t.task, 60))}</option>`).join("");
    const drv = (typeof DB !== "undefined" && DB && DB.wit && DB.wit.drive) || null;

    openModal(`<div class="wlm">
      <div class="wlm-hd">
        <h2><span class="wlm-dots"><i style="background:#FF5F56"></i><i style="background:#FFBD2E"></i><i style="background:#27C93F"></i></span>${st.docName ? "✨ ย่อคำให้การอัตโนมัติ (AI)" : "📤 อัปโหลดคำให้การที่สอบแล้ว (ย่อคำให้การ & อัปเดตคำถามทั้งทีม)"}</h2>
        <button type="button" class="ibx" id="wlX" title="ปิด">✕</button>
      </div>
      <div class="wlm-note">
        <b>วิธีทำงาน:</b> อัปโหลดไฟล์คำให้การ (<code>.docx</code>, <code>.txt</code>, <code>.pdf</code>) หรือวางข้อความ → AI ย่อสาระสำคัญและสกัดรายชื่อผู้ถูกพาดพิง (คงข้อมูลต้นฉบับครบถ้วน) → บันทึกขึ้น Drive &amp; ชีตกลางทันที พร้อมปรับสถานะเป็น <b>มาตามนัดแล้ว · สอบปากคำแล้ว</b> และสร้างคำถามพาดพิงผู้เกี่ยวข้องรายอื่นให้อัตโนมัติทั้งทีมโดยไม่เปิดเผยชื่อผู้ให้การ${drv && drv.url ? `<div style="margin-top:5px">📁 งานประจำ: วางไฟล์ไว้ใน <a href="${E(drv.url)}" target="_blank" rel="noopener"><b>โฟลเดอร์ Google Drive (${E(drv.name || "03 คำให้การที่สอบแล้ว")}) ↗</b></a> ระบบตรวจซิงก์และอัปเดตหน้าเว็บอัตโนมัติทุก 5 นาที (และรอบเช้า 07:00 น.)</div>` : ""}
      </div>
      ${st.docName ? `<div class="wlm-fi">${IC("file", 15)}<b>${E(st.docName)}</b><span class="wlm-tag g">อ่านจากเอกสารในระบบแล้ว</span></div>` : `<div class="wlm-dz" id="wlDz">
        ${IC("upload", 24)}
        <b>ลากไฟล์คำให้การมาวางที่นี่ หรือคลิกเลือกไฟล์</b>
        <small>รองรับ Word <code>.docx</code> (อ่านเนื้อหาอัตโนมัติ) · <code>.txt</code> · <code>.pdf</code> / <code>.doc</code> (ส่งขึ้น Drive ได้ และวางสรุปด้านล่างได้) · ${hasAi ? "AI พร้อมย่อและสกัดประเด็นพาดพิง" : "โหมดย่อและจับคู่คำสำคัญอัตโนมัติ"}</small>
        <input type="file" id="wlF" hidden accept=".docx,.doc,.pdf,.txt,.md">
      </div>`}
      <div id="wlFileBox"></div>
      <div class="wlm-grid">
        <label class="wlm-f"><span>ชื่อ-นามสกุล ผู้ให้ถ้อยคำ *</span><input id="wlWho" list="wlPpl" value="${E(presetName || "")}" placeholder="พิมพ์หรือเลือกชื่อผู้ให้ถ้อยคำ"><datalist id="wlPpl">${P.map((n) => `<option value="${E(n)}">`).join("")}</datalist></label>
        <label class="wlm-f"><span>ฐานะ</span><select id="wlRole"><option>พยาน</option><option>ผู้ต้องหา</option><option>ผู้เสียหาย</option><option>ผู้ให้ถ้อยคำ</option></select></label>
        <label class="wlm-f"><span>วันที่สอบปากคำ</span><input id="wlDate" type="date" value="${E((prefill && prefill.date) || TD())}"></label>
        <label class="wlm-f"><span>ผู้บันทึก / ผู้อัปโหลด</span><select id="wlBy">${byOpts}</select></label>
        <label class="wlm-f full"><span>ผูกกับงานในแผนงาน (ถ้ามี)</span><select id="wlTask">${tOpts}</select></label>
        <label class="wlm-f full"><span>เนื้อหาคำให้การ / สรุปเพิ่มเติม <small class="muted" id="wlTxtStat">${st.text ? `(โหลดแล้ว ${fmt0(st.text.length)} ตัวอักษร)` : "(อ่านอัตโนมัติจากไฟล์ .docx หรือวางข้อความเพิ่มได้)"}</small></span><textarea id="wlTxt" rows="4" placeholder="เมื่อเลือกไฟล์ .docx ระบบจะอ่านเนื้อหาใส่ให้อัตโนมัติ (หรือวางข้อความคำให้การ/สรุปสำหรับไฟล์ PDF สแกน)">${E(st.text)}</textarea></label>
      </div>
      <div id="wlResBox"></div>
      <div class="wlm-ft">
        <span class="wlm-st" id="wlSt"></span>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn o sm" id="wlClose">ปิด</button>
          <button type="button" class="wlm-btn" id="wlRun">✨ ย่อคำให้การ &amp; สกัดผู้ถูกพาดพิง</button>
        </div>
      </div>
    </div>`, "wide");

    const dz = $("#wlDz"), fi = $("#wlF"), fb = $("#wlFileBox"), rb = $("#wlResBox"), stEl = $("#wlSt");
    const setMsg = (s, err) => { if (stEl) { stEl.textContent = s; stEl.style.color = err ? "#C62828" : "#475569"; } };
    const mb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");

    const pickFile = async (f) => {
      if (!f) return;
      if (f.size > (typeof HUB_MAXB !== "undefined" ? HUB_MAXB : 20 * 1048576)) return setMsg("ไฟล์ใหญ่เกิน 20 MB", true);
      st.file = f;
      fb.innerHTML = `<div class="wlm-fi">${IC("file", 15)}<b>${E(f.name)}</b><small class="muted">${mb(f.size)}</small><span id="wlReadTag" class="wlm-tag">กำลังอ่าน…</span><button type="button" class="ibx sm" id="wlFRm">✕</button></div>`;
      $("#wlFRm").onclick = () => { st.file = null; fb.innerHTML = ""; };
      if (window.docRead && /\.(docx|txt|md)$/i.test(f.name)) {
        try {
          const r = await docRead(f);
          const full = String(r.text || "");
          st.text = full;
          $("#wlTxt").value = full;
          $("#wlTxtStat").textContent = `(อ่านได้ ${fmt0(full.length)} ตัวอักษร · คงข้อมูลต้นฉบับครบถ้วน)`;
          if ($("#wlReadTag")) $("#wlReadTag").textContent = "✓ อ่านข้อความแล้ว";
          const g = guessSpeaker(full, f.name);
          if (g.name && !$("#wlWho").value.trim()) { $("#wlWho").value = g.name; const tk = findWitTask(g.name); if (tk) $("#wlTask").value = tk; }
          if (g.role) $("#wlRole").value = g.role;
          if (g.date) $("#wlDate").value = g.date;
        } catch (e) {
          if ($("#wlReadTag")) $("#wlReadTag").textContent = "อ่านไม่ได้ (วางสรุปด้านล่างได้)";
          setMsg(e.message || "อ่านไฟล์ไม่ได้", true);
        }
      } else {
        if ($("#wlReadTag")) $("#wlReadTag").textContent = "พร้อมอัปโหลดขึ้น Drive (วางสรุปด้านล่างเพื่อให้ AI สกัดพาดพิง)";
        const g = guessSpeaker("", f.name);
        if (g.name && !$("#wlWho").value.trim()) { $("#wlWho").value = g.name; const tk = findWitTask(g.name); if (tk) $("#wlTask").value = tk; }
      }
    };

    if (dz && fi) {
      dz.onclick = () => fi.click();
      fi.onchange = () => { if (fi.files && fi.files[0]) pickFile(fi.files[0]); fi.value = ""; };
      dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("on"); };
      dz.ondragleave = () => dz.classList.remove("on");
      dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove("on"); if (e.dataTransfer.files && e.dataTransfer.files[0]) pickFile(e.dataTransfer.files[0]); };
    }
    $("#wlX").onclick = $("#wlClose").onclick = closeModal;
    $("#wlBy").onchange = (e) => {
      let v = e.target.value;
      if (v === "*") { v = (prompt("ชื่อผู้บันทึก (ยศ ชื่อ นามสกุล)") || "").trim(); if (v) { const o = document.createElement("option"); o.value = o.textContent = v; o.selected = true; e.target.insertBefore(o, e.target.lastElementChild); } else e.target.value = ""; }
      if (typeof pldLS === "function") pldLS("cib_pldby", v || null);
    };

    const paintRes = (r) => {
      st.res = r;
      const refs = r.refs || [];
      rb.innerHTML = `<div class="wlm-res">
        <div class="wlm-rhd">
          <b>${r.mode === "ai" ? "🧠 ผลสกัดข้อเท็จจริงจากคำให้การโดย AI" : "⚡ ผลสกัดข้อเท็จจริงเบื้องต้น"}</b>
          <span class="wlm-tag g">พบผู้ถูกพาดพิง ${refs.length} ราย</span>
        </div>
        ${r.aiErr ? `<div style="font-size:.76rem;color:#b45309">เรียก AI ไม่สำเร็จ (${E(r.aiErr)}) — ใช้ระบบจับคู่เบื้องต้นแทน</div>` : ""}
        <div class="wlm-grid">
          <label class="wlm-f"><span>จุดยืน / ท่าทีการให้การ</span><input id="wlRStance" value="${E(r.stance || "")}"></label>
          <label class="wlm-f"><span>พนง.สอบสวนผู้สอบ (ถ้าทราบ)</span><input id="wlROff" value="${E($("#wlBy").value && $("#wlBy").value !== "*" ? $("#wlBy").value : "")}" placeholder="ระบุหรือไม่ก็ได้"></label>
          <label class="wlm-f full"><span>สรุปสาระสำคัญของคำให้การ</span><textarea id="wlRSum" rows="2">${E(r.sum || "")}</textarea></label>
          <label class="wlm-f full"><span>ประเด็นข้อเท็จจริงสำคัญ (บรรทัดละ 1 ข้อ — ระบบนำไปจับคู่กับผู้เกี่ยวข้องรายอื่นด้วย)</span><textarea id="wlRSaid" rows="4">${E((r.said || []).join("\n"))}</textarea></label>
        </div>
        <div class="wlm-refs">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
            <b style="font-size:.82rem;color:#3730a3">🎯 รายชื่อผู้ถูกพาดพิง &amp; คำถามที่จะนำไปถามอัตโนมัติ (ไม่เปิดเผยชื่อผู้ให้การ)</b>
            <button type="button" class="chip sm" id="wlAddRef">＋ เพิ่มผู้ถูกพาดพิง</button>
          </div>
          <div id="wlRefList">${refs.length ? refs.map((x, i) => refRowH(x, i)).join("") : '<p class="muted" style="font-size:.78rem;margin:4px 0">ยังไม่พบชื่อผู้ถูกพาดพิงชัดเจน — กด "＋ เพิ่มผู้ถูกพาดพิง" เพื่อเพิ่มเองได้</p>'}</div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px">
          <button type="button" class="wlm-btn ok" id="wlPublish">✅ บันทึกขึ้น Drive &amp; อัปเดตฐานคำถามทั้งทีมทันที</button>
        </div>
      </div>`;
      wireRefs();
      $("#wlPublish").onclick = publishLive;
    };

    const refRowH = (x, i) => `<div class="wlm-ref" data-ri="${i}">
      <div class="wlm-ref1"><input data-rf="who" list="wlPpl" value="${E(x.who || "")}" placeholder="ชื่อ-นามสกุลผู้ถูกพาดพิง"><button type="button" class="ibx sm" data-rrm="${i}" title="เอาออก">✕</button></div>
      <input data-rf="fact" value="${E(x.fact || "")}" placeholder="ข้อเท็จจริงที่พาดพิง (ไม่เอ่ยชื่อผู้ให้ถ้อยคำ)">
      <textarea data-rf="q" rows="2" placeholder="คำถามที่จะใช้สอบปากคำบุคคลนี้ (ระบบเติมให้โดยไม่เปิดเผยชื่อผู้ให้การ)">${E(x.q || "")}</textarea>
    </div>`;

    const wireRefs = () => {
      const box = $("#wlRefList"); if (!box) return;
      box.onclick = (e) => { const b = e.target.closest("[data-rrm]"); if (b) b.closest(".wlm-ref").remove(); };
      const addB = $("#wlAddRef");
      if (addB) addB.onclick = () => {
        const empty = box.querySelector("p.muted"); if (empty) empty.remove();
        box.insertAdjacentHTML("beforeend", refRowH({ who: "", fact: "", q: "" }, Date.now()));
      };
    };

    const runExtract = async () => {
      if (st.busy) return;
      const who = $("#wlWho").value.trim(), role = $("#wlRole").value, text = $("#wlTxt").value.trim();
      if (!who) { $("#wlWho").focus(); return setMsg("กรุณาระบุชื่อ-นามสกุลผู้ให้ถ้อยคำก่อน", true); }
      if (!text && !st.file) return setMsg("กรุณาแนบไฟล์คำให้การ หรือวางข้อความคำให้การ", true);
      st.busy = true; $("#wlRun").disabled = true;
      setMsg("กำลังวิเคราะห์คำให้การ…");
      try {
        const r = await aiExtractTestimony(who, role, text || `คำให้การของ ${who} (${st.file ? st.file.name : ""})`, (s) => setMsg(s));
        paintRes(r);
        setMsg("สกัดข้อเท็จจริงเสร็จแล้ว — ตรวจสอบแล้วกดบันทึกเพื่ออัปเดตทั้งทีม");
      } finally { st.busy = false; if ($("#wlRun")) $("#wlRun").disabled = false; }
    };

    const publishLive = async () => {
      if (st.busy) return;
      const who = $("#wlWho").value.trim(), role = $("#wlRole").value, date = $("#wlDate").value || TD();
      const by = $("#wlBy").value || (typeof hubBy === "function" ? hubBy() : "");
      if (!who) return setMsg("กรุณาระบุชื่อผู้ให้ถ้อยคำ", true);
      if (!by || by === "*") { $("#wlBy").focus(); return setMsg("กรุณาเลือกชื่อผู้บันทึกก่อน", true); }
      if (typeof pldLS === "function") pldLS("cib_pldby", by);

      const refs = [...document.querySelectorAll("#wlRefList .wlm-ref")].map((el) => ({
        who: el.querySelector('[data-rf="who"]').value.trim(),
        fact: el.querySelector('[data-rf="fact"]').value.trim(),
        q: el.querySelector('[data-rf="q"]').value.trim()
      })).filter((x) => x.who && (x.fact || x.q));
      const rec = {
        v: 1,
        id: "wl_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
        n: who, r: role, d: date,
        off: ($("#wlROff") ? $("#wlROff").value.trim() : ""),
        stance: ($("#wlRStance") ? $("#wlRStance").value.trim() : ""),
        sum: ($("#wlRSum") ? $("#wlRSum").value.trim() : ""),
        said: ($("#wlRSaid") ? $("#wlRSaid").value.split(/\n+/).map((x) => x.trim()).filter(Boolean) : []),
        refs, by, at: new Date().toLocaleString("th-TH"),
        fname: st.file ? st.file.name : ""
      };
      const notePayload = buildSheetNote(rec);
      const task = $("#wlTask").value || "";
      const hasHub = typeof hubCall === "function" && typeof pldWs === "function" && pldWs().url && pldWs().token;

      st.busy = true;
      const pb = $("#wlPublish"); if (pb) pb.disabled = true;
      try {
        if (hasHub) {
          if (st.file) {
            setMsg(`กำลังอัปโหลดไฟล์ ${st.file.name} ขึ้น Google Drive & ชีตกลาง…`);
            const upName = st.file.name.includes(who.split(" ")[0]) ? st.file.name : `คำให้การ${role} ${who}${(st.file.name.match(/\.[^.]+$/) || [".docx"])[0]}`;
            const res = await hubCall("upload", { task, name: upName, mime: st.file.type || "application/octet-stream", note: notePayload, b64: await hubB64(st.file) });
            if (res && res.url) rec.url = res.url;
          } else {
            setMsg("กำลังบันทึกสรุปคำให้การลงชีตกลาง (แชร์ทั้งทีม)…");
            await hubCall("post", { task, text: notePayload });
          }
          saveLS(rec);
          if (typeof hubLoad === "function") { window.HUBST = 0; hubLoad(true).catch(() => {}); }
        } else {
          saveLS(rec);
        }
        toast(`อัปเดตคำให้การของ ${who} แล้ว — ระบบสร้างคำถามพาดพิงให้ ${refs.length} รายทันที`);
        if (typeof render === "function" && typeof TAB !== "undefined" && TAB === "wit") setTimeout(() => render(), 60);
        rb.innerHTML = `<div class="wlm-done">
          <h3>✅ อัปเดตคำให้การเข้าฐานสอบปากคำเรียบร้อยแล้ว!</h3>
          <p>บันทึกคำให้การของ <b>${E(who)}</b>${rec.url ? ` · <a href="${E(rec.url)}" target="_blank" rel="noopener">เปิดไฟล์ใน Google Drive ↗</a>` : ""} และแชร์เข้าชีตกลางของทีมแล้ว</p>
          ${refs.length ? `<div class="wlm-next"><b>เปิดเตรียมสอบปากคำผู้ถูกพาดพิงทันที (ระบบเติมคำถามจากคำให้การนี้ให้อัตโนมัติแล้ว):</b>
            <div class="wlm-chips">${refs.map((x) => `<button type="button" class="wlm-go" data-wlgo="${E(x.who)}">🎯 เตรียมสอบ ${E(x.who)} ›</button>`).join("")}</div></div>` : '<p class="muted">เมื่อเปิดเตรียมสอบปากคำบุคคลใดที่เกี่ยวข้องกับข้อความในคำให้การนี้ ระบบจะดึงประเด็นมาถามให้อัตโนมัติทันที</p>'}
        </div>`;
        rb.onclick = (e) => { const g = e.target.closest("[data-wlgo]"); if (g) openPrepByName(g.dataset.wlgo); };
        setMsg("เสร็จสมบูรณ์ — ทุกคนในทีมเห็นข้อมูลนี้ทันที");
      } catch (e) {
        setMsg("บันทึกไม่สำเร็จ: " + (e.message || e), true);
        if (pb) pb.disabled = false;
      } finally { st.busy = false; }
    };

    $("#wlRun").onclick = runExtract;
    if (prefill && prefill.autoRun) setTimeout(runExtract, 80);
  }

  async function witLiveSummarizeDoc(whoName, docObj) {
    if (!ON() || !docObj) return;
    try {
      if (window.docLoad && (!window.docTextOf || !docTextOf(docObj.id))) {
        toast("กำลังโหลดเนื้อหาคำให้การ…");
        await docLoad();
      }
    } catch (e) { }
    const txt = (window.docTextOf && docTextOf(docObj.id)) || "";
    if (!txt) return toast("ไม่พบข้อความในเอกสารนี้");
    const g = guessSpeaker(txt, docObj.name);
    witLiveOpen(whoName || g.name, { text: txt, docName: docObj.name, date: (docObj.mt && docObj.mt.slice(0, 10)) || g.date, autoRun: true });
  }

  /* ---------- CSS ---------- */
  const st = document.createElement("style");
  st.textContent = `
.wlm{display:flex;flex-direction:column;gap:11px}
.wlm-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:10px;border-bottom:1px solid #e2e8f0}
.wlm-hd h2{margin:0;font-size:1.03rem;color:#0f172a;display:flex;align-items:center;gap:8px}
.wlm-dots{display:inline-flex;gap:5px;margin-right:3px}.wlm-dots i{width:10px;height:10px;border-radius:50%;display:inline-block}
.wlm-note{background:linear-gradient(135deg,#f0fdf4,#eff6ff);border:1px solid #bbf7d0;border-radius:11px;padding:9px 12px;font-size:.8rem;color:#1e293b;line-height:1.5}
.wlm-dz{border:2px dashed #60a5fa;border-radius:14px;background:#f8fbff;padding:16px 14px;text-align:center;cursor:pointer;transition:all .15s}
.wlm-dz:hover,.wlm-dz.on{border-color:#2563eb;background:#eff6ff}
.wlm-dz b{display:block;font-size:.88rem;color:#1e3a8a;margin-top:4px}.wlm-dz small{color:#64748b;font-size:.75rem}
.wlm-fi{display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;font-size:.82rem}
.wlm-fi b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wlm-tag{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:.72rem;font-weight:700;background:#e0f2fe;color:#0369a1}
.wlm-tag.g{background:#dcfce7;color:#15803d}
.wlm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.wlm-f{display:flex;flex-direction:column;gap:3px;font-size:.8rem}
.wlm-f>span{font-weight:700;color:#334155}
.wlm-f input,.wlm-f select,.wlm-f textarea{width:100%;box-sizing:border-box;font:inherit;font-size:.83rem;padding:7px 10px;border:1px solid #cbd5e1;border-radius:9px;background:#fff}
.wlm-f.full{grid-column:1/-1}
.wlm-res{border:1px solid #c7d2fe;background:linear-gradient(135deg,#f5f3ff,#eff6ff);border-radius:14px;padding:13px;display:flex;flex-direction:column;gap:10px}
.wlm-rhd{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.wlm-rhd b{color:#3730a3;font-size:.9rem}
.wlm-refs{display:flex;flex-direction:column;gap:6px}
.wlm-ref{background:#fff;border:1px solid #ddd6fe;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:5px;margin-bottom:6px}
.wlm-ref1{display:flex;align-items:center;gap:6px}
.wlm-ref input,.wlm-ref textarea{width:100%;box-sizing:border-box;font:inherit;font-size:.8rem;padding:5px 8px;border:1px solid #e2e8f0;border-radius:7px}
.wlm-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:10px;border:0;background:linear-gradient(135deg,#1d4ed8,#4f46e5);color:#fff;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;box-shadow:0 3px 10px rgba(37,99,235,.25)}
.wlm-btn.ok{background:linear-gradient(135deg,#15803d,#059669);box-shadow:0 3px 10px rgba(5,150,105,.25)}
.wlm-btn:disabled{opacity:.55;cursor:default}
.wlm-ft{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #e2e8f0}
.wlm-st{font-size:.8rem;color:#475569}
.wlm-done{background:linear-gradient(135deg,#f0fdf4,#ecfdf5);border:1px solid #86efac;border-radius:14px;padding:14px}
.wlm-done h3{margin:0 0 6px;font-size:.95rem;color:#166534}
.wlm-done p{margin:0 0 8px;font-size:.83rem;color:#1e293b}
.wlm-next{margin-top:8px;font-size:.8rem;color:#1e3a8a}
.wlm-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.wlm-go{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:999px;background:#1d4ed8;color:#fff;font-size:.78rem;font-weight:700;box-shadow:0 2px 6px rgba(29,78,216,.25)}
.wlm-go:hover{background:#1e40af}
@media(max-width:680px){.wlm-grid{grid-template-columns:1fr}}`;
  document.head.appendChild(st);

  window.witLiveList = witLiveList;
  window.witLiveMerged = witLiveMerged;
  window.witLiveOpen = witLiveOpen;
  window.witLiveSummarizeDoc = witLiveSummarizeDoc;
})();
