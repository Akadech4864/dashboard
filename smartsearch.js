/* ค้นหาอัจฉริยะ (AI) ในช่องค้นหา Ctrl K — ผู้ใช้สั่ง 10 ธ.ค. 69 "ถามแล้วเชื่อมโยงไปยังหน้าต่าง ๆ ที่เกี่ยวข้อง … เส้นเงินของคนที่บริจาค / เงินไปที่ไหนบ้างให้แสดงเป็นเวลา … กรองบัญชีนั้น ๆ แบบอัจฉริยะ"
   ทำงาน: คำถาม + รายชื่อหน้า / กลุ่ม / บัญชีที่มี statement / คู่โอนที่ชื่อหรือเลขตรงคำถาม -> ผู้ช่วย AI (aiCore.post ใน ai.js ; key ไม่ออกนอก ai.js) ตอบเป็น JSON ตาม schema (structured outputs)
   -> เปิดหน้า + ตัวกรอง + รูปแบบชาร์ต + Timeline ให้เอง ; แผงผลลอยมุมขวาล่างบอกสิ่งที่เปิด + ทางเลือกอื่น
   ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ (deploy_site.sh) */
(() => {
  if (typeof window === "undefined") return;
  const SS = { busy: 0, last: null, ctl: null };
  const KIND5 = { transfer_in: 0, cash_deposit: 1, transfer_out: 2, cash_withdraw: 3, donation: 4 };
  const VIEWS = { st: "ค่อย ๆ คลี่", sum: "รวมยอดต่อคู่", split: "แยกเส้นละรายการ", acc: "แยกรายบัญชี", time: "เส้นเวลา 2 ฝั่ง", seq: "ลำดับเหตุการณ์", lk: "ผังเส้นเงินหลัก (หลายทอด : คลี่ไปทางขวา / น้ำตก / คนกลาง / ราง / ตารางไขว้)" };
  const TRACE = { all: "ทุกรายการในช่วง", fifo: "เข้าก่อนออกก่อน", pro: "ตามสัดส่วน" };
  const EX = ["เงินที่เข้าบัญชีรับบริจาคถูกโอนต่อไปที่ไหนบ้าง แสดงเป็นไทม์ไลน์", "บัญชีรับบริจาคโอนเงินให้บุคคลใดมากที่สุดในปี 2567", "ดูเงินเข้า-ออกของบัญชีบุคคลที่มี statement ตามเวลา", "ใครถือโทรศัพท์ที่สั่งโอนจากบัญชีบุคคล", "ถอนเงินสดแล้วนำไปฝากต่อ"];
  const ok = () => typeof DB !== "undefined" && DB && DB.accounts && window.aiCore && aiCore.post;
  const E = (s) => (typeof esc === "function" ? esc(s) : String(s == null ? "" : s));
  const D = (s) => String(s || "").replace(/\D/g, "");
  const nn = (s) => (typeof nrm === "function" ? nrm(s) : String(s || "").toLowerCase().replace(/\s/g, ""));
  const TT = /^(นางสาว|น\.ส\.|นาย|นาง|ด\.ช\.|ด\.ญ\.|mr\.?|mrs\.?|miss|ms\.?|บจก\.?|บริษัท|หจก\.?)/i;

  /* หน้าที่เปิดได้ในเว็บนี้ */
  const pages = () => (typeof TABS !== "undefined" ? TABS : []).filter((t) => !(typeof navNA === "function" && navNA(t[0]))).map((t) => [t[0], String(t[1]).replace(/<[^>]+>/g, "")]);
  /* คู่โอน / บัญชีที่ชื่อหรือเลขตรงกับคำในคำถาม (ไม่เกิน 25) */
  function cands(q) {
    const toks = String(q).split(/[\s,，、]+/).map((t) => t.replace(TT, "")).filter((t) => t.length >= 3 && !/^\d+$/.test(t)).map(nn).filter((t) => t.length >= 3);
    const nums = (String(q).match(/[\d-]{4,}/g) || []).map(D).filter((d) => d.length >= 5 || (d.length === 4 && !/^(25|20|19)\d\d$/.test(d)));   /* ตัดเลขปี */
    const out = [], seen = new Set(), Q = nn(String(q).replace(/[\d-]+/g, " "));
    const first = (name) => nn(String(name || "").replace(TT, "").trim().split(/\s+/)[0] || "");   /* ชื่อต้น — คำถามภาษาไทยไม่เว้นวรรค จึงเทียบว่าชื่อต้นอยู่ในคำถามด้วย */
    const hit = (name, acc) => { const n = nn(name), d = D(acc).replace(/^0+/, ""), f = first(name);
      return toks.some((t) => n.includes(t)) || (f.length >= 4 && Q.includes(f)) || nums.some((x) => d && (d.endsWith(x.replace(/^0+/, "")) || d.includes(x))); };
    (DB.accounts || []).forEach((a) => { if (hit(a.name, a.acc)) { seen.add("a" + D(a.acc)); out.push({ k: "statement", acc: a.acc, bank: a.bank, name: a.name, g: (DB.groups[a.g] || [])[0] }); } });
    for (let ci = 0; ci < (DB.cps || []).length && out.length < 25; ci++) { const c = DB.cps[ci]; if (!c[0] || seen.has("a" + D(c[0]))) continue; if (hit(c[1], c[0])) { seen.add("a" + D(c[0])); out.push({ k: "counterparty", acc: c[0], bank: c[2] || "", name: c[1] || "", g: (DB.groups[c[3]] || [])[0] }); } }
    return out;
  }
  /* เหตุการณ์เปิดรับบริจาคตามไลน์กลุ่ม (DB.lineacts camps) — ให้ AI จับคำถามที่อ้างเหตุการณ์ เช่น "ช่วงเคสเด็กถูกสาดน้ำกรด" เป็นช่วงวันที่ + บัญชี (ผู้ใช้ทดสอบ 10 ธ.ค. 69) */
  function events() {
    if (SS.ev && SS.ev.db === DB) return SS.ev.L; const L = [], ad = (d, n) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
    for (const x of DB.lineacts || []) for (const c of x.camps || []) { if (!c.no || !c.a) continue;
      L.push({ no: +c.no, title: String(c.title || ""), alias: (c.alias || []).join(" / "), a: c.a, b: c.until ? ad(c.until, -1) : c.b || c.a, acc: D(c.oth ? c.acc || "" : x.acc), msg: String(c.msg || "").replace(/\s+/g, " ").slice(0, 220) }); }
    L.sort((p, q) => (p.a < q.a ? -1 : 1)); SS.ev = { db: DB, L }; return L;
  }
  const evOf = (no) => events().find((e) => e.no === +no);
  function story() {   // เรื่องเล่าคดี + ลำดับเหตุการณ์ (หน้าแรก / ลำดับเหตุการณ์) ให้ AI ใช้เทียบคำถามที่อ้างเหตุการณ์ด้วยคำของผู้ใช้
    const c = typeof C !== "undefined" && C ? C : {}, cut = (t, n) => { t = String(t || "").replace(/\s+/g, " "); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
    const L = [...(c.story || []).map((x) => `- ${cut(x.title, 80)} : ${cut(x.detail, 200)}`), ...(c.events || []).slice(0, 40).map((x) => `- ${x.date || ""} ${cut(x.title, 90)}${x.detail ? " : " + cut(x.detail, 120) : ""}`)];
    return L.join("\n");
  }
  function schema(P) {
    const ids = P.map((p) => p[0]), arr = (t) => ({ type: "array", items: t });
    const core = { page: { type: "string", enum: ids }, view: { type: "string", enum: ["", ...Object.keys(VIEWS)] }, timeline: { type: "boolean" } };
    return { type: "object", additionalProperties: false,
      required: ["page", "title", "event", "accs", "groups", "cpgroups", "cpaccs", "q", "donor", "from", "to", "kinds", "min", "view", "trace", "timeline", "alts"],
      properties: Object.assign({}, core, { title: { type: "string" }, event: { type: "integer" }, accs: arr({ type: "string" }), groups: arr({ type: "string" }), cpgroups: arr({ type: "string" }), cpaccs: arr({ type: "string" }),
        q: { type: "string" }, donor: { type: "string" }, from: { type: "string" }, to: { type: "string" }, kinds: arr({ type: "string", enum: Object.keys(KIND5) }), min: { type: "number" },
        trace: { type: "string", enum: ["", ...Object.keys(TRACE)] },
        alts: arr({ type: "object", additionalProperties: false, required: ["label", "page", "view", "timeline"], properties: Object.assign({ label: { type: "string" } }, core) }) }) };
  }
  function sysPrompt(P, C) {
    const G = (DB.groups || []).map((g) => `${g[0]} = ${String(g[1]).split(" (")[0]}`).join("\n");
    const A = (DB.accounts || []).map((a) => `${a.bank} ${a.acc} | ${a.name} | กลุ่ม ${(DB.groups[a.g] || [])[0]}`).join("\n");
    const S = DB.formal && DB.formal.suspects ? Object.values(DB.formal.suspects).concat((DB.formal.sus_x || []).map((o) => ({ no: o.no, name: o.name, accs: (o.accounts || []).map((a) => a.acc) }))).map((s) => `ผู้ต้องหาที่ ${s.no} ${s.name}${(s.accs || []).length ? " บัญชี " + s.accs.slice(0, 6).join(", ") : ""}`).join("\n") : "";
    return `คุณเป็นตัวช่วยค้นหาในเว็บแอพวิเคราะห์เส้นทางการเงินของคดี (${E(DB.case || "")}) หน้าที่ : แปลคำถามภาษาไทยของผู้ใช้เป็น "หน้าที่ต้องเปิด + ตัวกรอง" ตาม schema ตอบเป็น JSON อย่างเดียว ไม่ต้องตอบคำถามเอง
ข้อมูลมีช่วง ${DB.lo} ถึง ${DB.hi} (ปี พ.ศ. = ค.ศ. + 543 ; แปลงเป็น YYYY-MM-DD ค.ศ.)

หน้าที่มี (page):
${P.map((p) => `${p[0]} = ${p[1]}`).join("\n")}

กติกาเลือกหน้า:
- ana (วิเคราะห์เส้นเงิน) = เส้นเงินของบัญชี / บุคคล / กลุ่ม / ช่วงเวลา ; ใส่ accs (บัญชีที่มี statement เท่านั้น) หรือ groups (ทั้งกลุ่ม) เป็นฝั่งบัญชี และ cpgroups / cpaccs เป็นฝั่งคู่โอน (เฉพาะที่โอนกับ…)
- ถามเส้นเงินของผู้บริจาค / ผู้เสียหาย / คนที่โอนเงินเข้ามาบริจาค = page ana + donor (ชื่อ หรือเลขบัญชีผู้บริจาคตามที่ผู้ใช้พิมพ์) ระบบจะค้นรายชื่อผู้บริจาคและไล่เงินให้ ; ถ้าถามว่าเงินไปที่ไหน / ตามเวลา ใส่ timeline true
- "เงินไปที่ไหนบ้าง แสดงเป็นเวลา / ไทม์ไลน์ / ไล่เป็นทอด" = timeline true (Timeline ไล่เงินเป็นทอด) ; "เงินเข้า-ออกตามช่วงเวลา" = view time ; "เรียงลำดับเหตุการณ์ รายการต่อรายการ" = view seq ; "ภาพรวม / ค่อย ๆ ไล่" = view st ; "ยอดรวมต่อคู่ / ใครโอนให้ใครเท่าไร" = view sum ; "ทุกเส้นแยกรายบัญชี" = view acc ; "แยกรายการ" = view split
- trace (วิธีไล่เงินในชาร์ตแบบรวมยอด) ใส่เฉพาะเมื่อผู้ใช้ขอ : all ทุกรายการในช่วง / fifo เข้าก่อนออกก่อน / pro ตามสัดส่วน
- kinds ใส่เฉพาะเมื่อผู้ใช้จำกัดประเภทรายการ : transfer_in รับโอน / cash_deposit ฝากเงินสด / transfer_out โอนออก / cash_withdraw ถอนเงินสด / donation เงินบริจาค ; min = ยอดขั้นต่ำต่อรายการ (บาท) หรือ 0
- หน้าอื่น : ไล่เงินเรียงกรรม / กรรมฉ้อโกง-ฟอกเงิน = acts (ใส่ accs บัญชีที่วิเคราะห์ ถ้ามี) ; ผู้ถือบัญชี โทรศัพท์ IP พิกัด = dev ; ถอนเงินสดแล้วฝากต่อ = cashx ; ความเชื่อมโยงหลายบัญชี = net ; รายชื่อบัญชี / สถานะ statement = acct (ใส่ q) ; คำให้การ = wit ; งาน / แผน = plan หรือ work ; ใช้เฉพาะ page ที่มีในรายการ
- q = คำค้นข้อความเพิ่มเติมในหน้าวิเคราะห์ (ชื่อคู่โอนที่ไม่อยู่ในรายการด้านล่าง) ปกติเว้นว่าง
- from / to = ช่วงวันที่ถ้าผู้ใช้ระบุ (เช่น ปี 2567 = 2024-01-01 ถึง 2024-12-31) ไม่ระบุเว้นว่าง
- ใช้เลขบัญชีจากรายการด้านล่างเท่านั้น ห้ามแต่งเลขบัญชีเอง ; ฟิลด์ที่ไม่ใช้ = "" / [] / 0 / false
- title = ประโยคสั้น ๆ ภาษาไทยว่าเปิดอะไร กรองอะไร ; alts = หน้าอื่นที่เกี่ยวข้องกับคำถาม 1–3 ทาง (ใช้ตัวกรองชุดเดียวกัน) เช่น ดูแบบไทม์ไลน์ / ดูลำดับเหตุการณ์ / ผู้ถือบัญชี
- ห้ามสรุปบทบาทบุคคลใน title
- event = เลข "ครั้งที่" ของเหตุการณ์เปิดรับบริจาคด้านล่าง เมื่อคำถามอ้างเหตุการณ์ / เคส / ช่วงที่ระดมเงิน (เทียบจากชื่อเหตุการณ์และข้อความประกาศ เช่น ถูกสาดน้ำกรด / น้ำท่วม) ไม่อ้าง = 0 ; ระบบใส่ช่วงวันที่และบัญชีของเหตุการณ์ให้เอง (from / to / accs เว้นว่างได้)
- "ชื่อเรียกตามข่าว" ที่ผู้ใช้ยืนยันแล้ว ตรงกับคำถาม = ใช้เหตุการณ์นั้นได้เลย (ไม่ต้องเขียนว่าใกล้เคียง)
- คำที่ผู้ใช้ใช้อาจไม่ตรงชื่อเหตุการณ์ (เรียกตามข่าว / ชื่อผู้ป่วย / ลักษณะเหตุ) : เทียบกับเรื่องเล่าคดีด้านล่างแล้วเลือกเหตุการณ์ที่ใกล้เคียงที่สุด และเขียนใน title ว่าใช้เหตุการณ์ใด เช่น "ใกล้เคียง: ครั้งที่ 5 …" ; ไม่มีเหตุการณ์ใกล้เคียง = event 0
- ถามผู้บริจาค / ผู้โอน / กรรม / เงินไปไหน "ในช่วงเหตุการณ์" = page acts + event (หน้าไล่เงินเรียงกรรมแสดงผู้บริจาคทุกครั้งของเหตุการณ์ + ผังเส้นเงินต่อ) ; alts ใส่ page ana (view seq หรือ sum) ช่วงเดียวกัน ; ขอชาร์ต / Timeline ของเหตุการณ์ = page ana + event + kinds ตามคำถาม

กลุ่ม (groups / cpgroups ใช้รหัสซ้ายมือ):
${G}

บัญชีที่มี statement (accs):
${A}
${story() ? "\nเรื่องเล่าคดี / ลำดับเหตุการณ์ (ข้อมูลประกอบการเทียบคำถาม):\n" + story() + "\n" : ""}${events().length ? "\nเหตุการณ์เปิดรับบริจาค (event = ครั้งที่):\n" + events().map((e) => `ครั้งที่ ${e.no} | ${e.a} ถึง ${e.b} | บัญชี ${e.acc || "-"} | ${e.title}${e.alias ? " | ชื่อเรียกตามข่าว: " + e.alias : ""}${e.msg ? " | ประกาศ: " + e.msg : ""}`).join("\n") + "\n" : ""}
${S ? "\nผู้ต้องหา (ตามทะเบียน):\n" + S + "\n" : ""}
คู่โอน / บัญชีที่ชื่อหรือเลขตรงกับคำถาม (cpaccs หรือ accs ถ้าเป็นบัญชีที่มี statement):
${C.length ? C.map((c) => `${c.k} | ${c.bank} ${c.acc} | ${c.name} | กลุ่ม ${c.g}`).join("\n") : "(ไม่พบในรายการคู่โอน — ถ้าเป็นผู้บริจาคให้ใส่ donor)"}`;
  }

  /* เรียก AI */
  async function ask(q) {
    const P = pages(), C = cands(q);
    if (SS.ctl) SS.ctl.abort(); SS.ctl = new AbortController();
    const r = await aiCore.post({ max_tokens: 4000, output_config: { effort: "low", format: { type: "json_schema", schema: schema(P) } }, system: sysPrompt(P, C), messages: [{ role: "user", content: q }] }, SS.ctl.signal);
    if (r.stop_reason === "refusal") throw new Error("ผู้ช่วย AI ไม่ตอบคำถามนี้ — ลองถามใหม่ให้เจาะจงขึ้น");
    const t = (r.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
    let a; try { a = JSON.parse(t); } catch (e) { throw new Error("อ่านผลจากผู้ช่วย AI ไม่ได้ — ลองใหม่อีกครั้ง"); }
    return clean(a, P);
  }
  function clean(a, P) {   /* ตรวจผลก่อนใช้ — ตัดค่าที่ไม่อยู่ในข้อมูล */
    const ids = new Set(P.map((p) => p[0])), gk = new Set((DB.groups || []).map((g) => g[0])), iso = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s || "") ? s : "");
    const x = { page: ids.has(a.page) ? a.page : "ana", title: String(a.title || "").slice(0, 200), q: String(a.q || "").slice(0, 80), donor: String(a.donor || "").slice(0, 80),
      accs: (a.accs || []).filter((n) => (DB.accounts || []).some((ac) => D(ac.acc) === D(n))), groups: (a.groups || []).filter((g) => gk.has(g)), cpgroups: (a.cpgroups || []).filter((g) => gk.has(g)),
      cpaccs: (a.cpaccs || []).map(D).filter((d) => d.length >= 4), from: iso(a.from), to: iso(a.to), kinds: (a.kinds || []).filter((k) => k in KIND5), min: Math.max(0, +a.min || 0),
      view: a.view in VIEWS ? a.view : "", trace: a.trace in TRACE ? a.trace : "", timeline: !!a.timeline, event: evOf(a.event) ? +a.event : 0 };
    const ev = evOf(x.event);   // เหตุการณ์ = ช่วงวันที่ + บัญชีของเหตุการณ์ (ถ้า AI ไม่ได้ระบุเอง)
    if (ev) { if (!x.from) x.from = ev.a; if (!x.to) x.to = ev.b; if (!x.accs.length && !x.groups.length && ev.acc && (DB.accounts || []).some((ac) => D(ac.acc) === ev.acc)) x.accs = [ev.acc]; }
    x.alts = (a.alts || []).filter((t) => ids.has(t.page)).slice(0, 3).map((t) => ({ label: String(t.label || "").slice(0, 80), page: t.page, view: t.view in VIEWS ? t.view : "", timeline: !!t.timeline }));
    return x;
  }

  /* เปิดหน้า + ตัวกรอง */
  const accIx = (n) => (DB.accounts || []).findIndex((a) => D(a.acc) === D(n));
  const grpIx = (k) => (DB.groups || []).findIndex((g) => g[0] === k);
  function tlOpen() { if (typeof tlRender !== "function" || typeof TLS === "undefined") return; TLS.open = true; TLS.keep = true; tlRender(); const b = document.getElementById("tlBox"); if (b) setTimeout(() => b.scrollIntoView({ behavior: "smooth", block: "start" }), 120); }
  async function exec(a) {
    if (a.page === "ana") {
      resetF(); F.from = a.from || DB.lo; F.to = a.to || DB.hi;
      if (typeof TLS !== "undefined") { TLS.seed = null; TLS.hist = []; TLS.open = false; TLS.keep = false; }   // ล้าง Timeline / ต้นสายของการค้นหาครั้งก่อน (เดิมค้างแสดงผลเก่า ; ผู้ใช้ทดสอบ 10 ธ.ค. 69)
      if (typeof FA_IDX !== "undefined") try { FA_IDX = null; } catch (e) { }
      a.accs.map(accIx).filter((i) => i >= 0).forEach((i) => F.accs.add(i)); a.groups.map(grpIx).filter((i) => i >= 0).forEach((i) => F.gx.add(i)); a.cpgroups.map(grpIx).filter((i) => i >= 0).forEach((i) => F.cpg.add(i));
      a.cpaccs.forEach((d) => F.cpa.add("n" + String(d).replace(/^0+/, "")));   /* คีย์คู่โอน cpK ตัด 0 นำหน้า (เดิมเลขขึ้นต้น 0 กรองแล้วไม่พบรายการ) */ a.kinds.forEach((k) => F.kinds.add(KIND5[k])); F.min = a.min || 0; F.q = a.q || "";
      if (a.view) F.fls = a.view; if (a.trace) { F.flt = a.trace === "all" ? false : a.trace; if (F.fls === "st" || F.fls === "lk") F.fls = "sum"; } else if (window.lvOk && lvOk() && perOn() && !a.donor && (!a.view || a.view === "st" || a.view === "sum")) F.fls = "lk";   // ผังหลักของหน้า = ผังเส้นเงิน 5 แบบ (linkview.js)
      go("ana");
      if (a.donor && typeof donorSearch === "function") { const x = document.getElementById("fQ"); if (x) x.value = a.donor; await donorSearch(a.donor, true);
        if (a.timeline && F.dn) tlOpen(); else if (a.timeline) toast("ไม่พบผู้บริจาคตามคำค้น — Timeline ยังไม่เปิด"); }
      else if (a.timeline) setTimeout(tlOpen, 300);
      return;
    }
    const ai = a.accs.length ? accIx(a.accs[0]) : -1;
    if (a.page === "acts" && typeof AKV !== "undefined") { const ev = evOf(a.event), ai2 = ai >= 0 ? ai : ev ? accIx(ev.acc) : -1;
      if (ai2 >= 0 && ai2 !== AKV.ai) { AKV.ai = ai2; AKV.m = ""; AKV.sc = ""; AKV.g = ""; AKV.cp = 0; AKV.q = ""; }
      if (ev) { AKV.cps = new Set([ev.no]); AKV.sel = []; AKV.ex = new Set(); AKV.all = new Set(); AKV.init1 = 1; if (!AKV.tab) AKV.tab = "lx"; } }
    if ((a.page === "dev" || a.page === "cashx") && typeof DVS !== "undefined" && ai >= 0) DVS.a = ai;
    if (a.page === "acct" && typeof AXF !== "undefined") { ACS = "tbl"; AXF = { g: "", st: "", fz: "", nd: "", q: a.q || (a.accs[0] || a.cpaccs[0] || ""), sort: "" }; }
    go(a.page);
  }
  /* แผงผลลอย */
  function chips(a) {
    const L = [], al = (n) => { const i = accIx(n), x = DB.accounts[i]; return x ? `${x.name} ${x.bank} ${typeof fa === "function" ? fa(x.acc) : x.acc}` : n; };
    a.accs.forEach((n) => L.push(al(n))); a.groups.forEach((g) => L.push("ทั้งกลุ่ม " + String((DB.groups[grpIx(g)] || [])[1] || g).split(" (")[0]));
    if (a.cpgroups.length || a.cpaccs.length) L.push("กับ " + [...a.cpgroups.map((g) => String((DB.groups[grpIx(g)] || [])[1] || g).split(" (")[0]), ...a.cpaccs.map((d) => { const c = (DB.cps || []).find((c) => D(c[0]) === d); return c ? `${c[1] || ""} ${c[0]}`.trim() : d; })].join(" · "));
    { const ev = evOf(a.event); if (ev) L.push(`เหตุการณ์ครั้งที่ ${ev.no} · ${ev.title.length > 40 ? ev.title.slice(0, 39) + "…" : ev.title}`); }
    if (a.donor) L.push("ผู้บริจาค: " + a.donor); if (a.from || a.to) L.push(`${a.from ? dTh(a.from) : "…"} – ${a.to ? dTh(a.to) : "…"}`);
    if (a.kinds.length) L.push(a.kinds.map((k) => String((DB.kinds || [])[KIND5[k]] || k).split(" (")[0]).join(" / ")); if (a.min) L.push("ยอด ≥ " + fmt0(a.min)); if (a.q) L.push("คำค้น: " + a.q);
    if (a.view) L.push("ชาร์ต: " + VIEWS[a.view]); if (a.trace) L.push("ไล่เงิน: " + TRACE[a.trace]); if (a.timeline) L.push("Timeline เป็นทอด");
    return L;
  }
  const pgLab = (id) => ((pages().find((p) => p[0] === id) || [])[1] || id);
  function panel(q, a, err) {
    let p = document.getElementById("ssPanel"); if (!p) { p = document.createElement("div"); p.id = "ssPanel"; document.body.appendChild(p); }
    p.hidden = false;
    if (err) p.innerHTML = `<div class="ssh">${IC("warn", 16)} <b>ค้นหาอัจฉริยะ</b><button class="ibx" data-ssx title="ปิด">✕</button></div><p class="sse">${E(err)}</p><p class="ssq">“${E(q)}”</p>`;
    else if (!a) p.innerHTML = `<div class="ssh">${IC("search", 16)} <b>ค้นหาอัจฉริยะ</b><button class="ibx" data-ssx title="ยกเลิก">✕</button></div><p class="ssq">“${E(q)}”</p><p class="ssw"><span class="ssd"></span> กำลังให้ผู้ช่วย AI เลือกหน้าและตัวกรอง…</p>`;
    else p.innerHTML = `<div class="ssh">${IC("search", 16)} <b>${E(a.title || pgLab(a.page))}</b><button class="ibx" data-ssx title="ปิด">✕</button></div>
      <p class="ssq">“${E(q)}” → ${E(pgLab(a.page))}</p>${chips(a).length ? `<div class="ssc">${chips(a).map((c) => `<span>${E(c)}</span>`).join("")}</div>` : ""}
      ${a.alts.length ? `<div class="ssa">${a.alts.map((t, i) => `<button class="btn o sm" data-ssalt="${i}">${E(t.label || pgLab(t.page))}</button>`).join("")}</div>` : ""}
      <p class="ssn">${infoI("ผู้ช่วย AI เลือกหน้าและตัวกรองจากคำถาม — ตรวจตัวกรองบนหน้าอีกครั้ง ; คำถามและรายชื่อบัญชีที่ตรงคำถามถูกส่งไปยังผู้ให้บริการ AI เหมือนผู้ช่วย AI")} <a href="#" data-ssre>ถามใหม่</a></p>`;
    p.classList.remove("mini"); clearTimeout(SS.mt);
    if (a && !err && innerWidth < 760) SS.mt = setTimeout(() => p.classList.add("mini"), 4000);   // มือถือ : 4 วินาทีแล้วย่อเหลือแถบหัวเรื่อง กดแถบ = ขยาย (ผู้ใช้ส่งภาพ 10 ธ.ค. 69 แผงบังชาร์ต)
    p.onclick = (e) => {
      if (e.target.closest("[data-ssx]")) { if (SS.ctl) SS.ctl.abort(); p.hidden = true; return; }
      if (p.classList.contains("mini")) { p.classList.remove("mini"); clearTimeout(SS.mt); return; }
      if (e.target.closest(".ssh") && innerWidth < 760 && SS.last) { p.classList.add("mini"); return; }
      if (e.target.closest("[data-ssre]")) { e.preventDefault(); p.hidden = true; openSearch(); const s = $("#sq"); s.value = q; runSearch(q); return; }
      const b = e.target.closest("[data-ssalt]"); if (b && SS.last) { const t = SS.last.alts[+b.dataset.ssalt]; exec(Object.assign({}, SS.last, { page: t.page, view: t.view || SS.last.view, timeline: t.timeline, alts: [] })); }
    };
  }
  async function run(q) {
    q = String(q || "").trim(); if (q.length < 3) return toast("พิมพ์คำถามอย่างน้อย 3 ตัวอักษร");
    if (!ok()) return toast("ยังไม่ได้ตั้งค่าผู้ช่วย AI — เปิดปุ่มผู้ช่วย AI เพื่อตั้งค่าก่อน");
    if (!aiCore.ready()) return toast("ยังไม่ได้ตั้งค่า API key ของผู้ช่วย AI");
    if (typeof closeSearch === "function") closeSearch(); if (typeof drawer === "function") drawer(false);
    panel(q, null); SS.busy = 1;
    try { const a = await ask(q); SS.last = a; await exec(a); panel(q, a); }
    catch (e) { if (String(e.message).includes("ยกเลิก")) return; panel(q, null, e.message || String(e)); }
    finally { SS.busy = 0; }
  }
  window.smartSearch = run;
  window.ssEvents = () => { const L = events(); return L.length ? "เหตุการณ์เปิดรับบริจาคตามไลน์กลุ่ม (open_app_view event = ครั้งที่ ; คำของผู้ใช้อาจไม่ตรงชื่อ ให้เทียบกับเรื่องเล่าคดีแล้วเลือกที่ใกล้เคียงที่สุด และบอกผู้ใช้ว่าใช้ครั้งใด) :\n" + L.map((e) => `  ครั้งที่ ${e.no} | ${e.a} ถึง ${e.b} | บัญชี ${e.acc || "-"} | ${e.title}${e.alias ? " | ชื่อเรียกตามข่าว: " + e.alias : ""}${e.msg ? " | ประกาศ: " + e.msg.slice(0, 120) : ""}`).join("\n") : ""; };
  addEventListener("scroll", () => { const p = document.getElementById("ssPanel"); if (p && !p.hidden && innerWidth < 760 && SS.last && !SS.busy && !p.classList.contains("mini")) { clearTimeout(SS.mt); SS.mt = setTimeout(() => p.classList.add("mini"), 600); } }, { passive: true });
  /* ผู้ช่วย AI (ai.js เครื่องมือ open_app_view) เปิดหน้า / ชาร์ต / Timeline ด้วยตัวเปิดชุดเดียวกัน (ทดสอบผู้ใช้ 10 ธ.ค. 69 : ถามในแชตแล้วไม่ขึ้นชาร์ต) */
  window.ssOpen = (a, q) => {
    const x = clean(Object.assign({ accs: [], groups: [], cpgroups: [], cpaccs: [], kinds: [], alts: [] }, a || {}), pages());
    SS.last = x; exec(x).then(() => panel(q || x.title || "ผู้ช่วย AI", x)).catch((e) => panel(q || "ผู้ช่วย AI", null, e.message || String(e)));
    return { page: x.page, label: pgLab(x.page), filters: chips(x), dropped: { accs: ((a && a.accs) || []).length - x.accs.length } };
  };

  /* ต่อเข้ากับช่องค้นหาเดิม : แถวบนสุด + Ctrl/Shift + Enter */
  function inject(q) {
    const out = document.getElementById("sres"); if (!out || !ok()) return; q = String(q || "").trim();
    out.querySelectorAll(".ss-r,.ss-ex").forEach((x) => x.remove());
    if (!q) { out.insertAdjacentHTML("beforeend", `<div class="ss-ex"><div class="s-g">${IC("search", 14)} ค้นหาอัจฉริยะ — พิมพ์เป็นคำถามแล้วกด Ctrl + Enter</div>${EX.map((x) => `<button class="s-r" data-ssex="${E(x)}">${IC("chat", 16)}<span><b>${E(x)}</b></span></button>`).join("")}</div>`); return; }
    if (q.length < 3) return;
    const has = !!out.querySelector("[data-si]");   /* มีผลค้นหาปกติ = แถว AI อยู่ท้าย (Enter ยังเปิดผลแรก) ; ไม่มีผล = แถว AI อยู่บนสุด */
    out.insertAdjacentHTML(has ? "beforeend" : "afterbegin", `<button class="s-r ss-r" data-ssgo>${IC("search", 18)}<span><b>ค้นหาอัจฉริยะ (AI) : “${E(q)}”</b><small>ให้ผู้ช่วย AI เปิดหน้า ตัวกรอง ชาร์ต หรือ Timeline ที่ตรงคำถาม · Ctrl + Enter</small></span></button>`);
  }
  function wire() {
    const s = document.getElementById("search"), q = document.getElementById("sq"); if (!s || !q || wire.d) return; wire.d = 1;
    s.addEventListener("click", (e) => { const g = e.target.closest("[data-ssgo]"), x = e.target.closest("[data-ssex]"); if (g) { e.stopPropagation(); run(q.value); } else if (x) { e.stopPropagation(); run(x.dataset.ssex); } }, true);
    q.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey || e.shiftKey || !document.querySelector("#sres [data-si]"))) { e.preventDefault(); e.stopImmediatePropagation(); run(q.value); } }, true);
    q.setAttribute("placeholder", "ค้นหา ชื่อ · เลขบัญชี · ยอดเงิน · หน้า — หรือพิมพ์คำถาม (Ctrl + Enter = ค้นหาอัจฉริยะ)");
  }
  const orig = window.runSearch;
  if (typeof orig === "function") window.runSearch = function (q) { orig(q); try { inject(q); } catch (e) { } };
  document.addEventListener("DOMContentLoaded", wire); if (document.readyState !== "loading") wire();
  const css = document.createElement("style");
  css.textContent = `#ssPanel{position:fixed;right:16px;bottom:16px;z-index:60;width:min(420px,calc(100vw - 32px));background:var(--card,#fff);color:inherit;border:1px solid var(--line,#dde3ec);border-left:4px solid #FFD403;border-radius:12px;box-shadow:0 10px 30px rgba(0,20,50,.22);padding:10px 12px;font-size:.92em}
#ssPanel[hidden]{display:none}#ssPanel .ssh{display:flex;align-items:center;gap:6px}#ssPanel .ssh b{flex:1;line-height:1.35}
#ssPanel.mini{padding:6px 12px;cursor:pointer;width:auto;max-width:calc(100vw - 40px);left:50%;right:auto;top:64px;bottom:auto;transform:translateX(-50%);border-radius:999px;border-left-width:1px;border-color:#FFD403;box-shadow:0 6px 18px rgba(0,20,50,.25)}#ssPanel.mini>:not(.ssh){display:none}#ssPanel.mini .ssh b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.9em}#ssPanel.mini .ssh::after{content:"▴";opacity:.6;margin-left:2px}#ssPanel p{margin:6px 0}#ssPanel .ssq{opacity:.75;font-size:.9em}#ssPanel .sse{color:#C62828}
#ssPanel .ssc{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}#ssPanel .ssc span{background:#E8EEF7;color:#00264D;border-radius:999px;padding:2px 8px;font-size:.86em}
#ssPanel .ssa{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#ssPanel .ssn{display:flex;align-items:center;gap:8px;font-size:.85em;opacity:.85}
#ssPanel .ssd{display:inline-block;width:10px;height:10px;border-radius:50%;background:#FFD403;animation:ssp 1s infinite alternate;margin-right:4px}@keyframes ssp{from{opacity:.25}to{opacity:1}}
#sres .ss-r{border-left:3px solid #FFD403;background:rgba(255,212,3,.10)}#sres .ss-ex .s-r b{font-weight:500}
@media (max-width:640px){#ssPanel{right:8px;left:8px;width:auto;bottom:72px}}`;
  document.head.appendChild(css);
})();
