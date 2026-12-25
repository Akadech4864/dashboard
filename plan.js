/* ติดตามแผนรายวัน (ผู้ใช้สั่ง 8 ธ.ค. 69 "ตารางนี้เหมาะ และดูง่ายสำหรับการเห็นภาพรวม การแบ่งงาน … ให้ ai คิดตลอดเวลาว่าแต่ละวันควรติดตามผลอันไหน")
   ข้อมูล = DB.plan (build_data <- webapp/plan_daily.py : ชีตแผนสั่งการของทีม อ่านอย่างเดียว + สรุปประจำวันที่ AI เขียนทุกเช้า)
   เปิดหน้า = อ่านชีตสดซ้ำ (CSV ; credentials omit) แล้วคำนวณ เลยกำหนด / ถึงกำหนด / รองานก่อนหน้า ตามวันที่ของเครื่อง — อ่านไม่ได้ใช้ข้อมูลรอบ build
   pPlan() หน้าเว็บ ; pldOpen(id) หน้าต่างรายละเอียดงาน
   ห้ามเขียนชื่อบุคคล / ชื่อคดี / ลิงก์ชีต ในไฟล์นี้ (ไฟล์สาธารณะ) — ป้ายทั้งหมดมาจากข้อมูลเข้ารหัส */
const PLD_ST = { "เสร็จสิ้น": ["#2E7D32", "check"], "กำลังดำเนินการ": ["#1565C0", "play"], "รอเอกสารตอบกลับ": ["#EF6C00", "clock"], "รอดำเนินการ": ["#78909C", "dot"], "ไม่ต้องดำเนินการ": ["#B0BEC5", "x"] };
const PLD_ORD = ["เสร็จสิ้น", "กำลังดำเนินการ", "รอเอกสารตอบกลับ", "รอดำเนินการ", "ไม่ต้องดำเนินการ"];
/* ไม่ต้องดำเนินการ (ผู้ใช้สั่ง 13 ธ.ค. 69) : ขีดฆ่าแต่คงแถวเดิมไว้ ไม่นับเป็นงานค้าง / เลยกำหนด และไม่นับเป็นฐานของ % เสร็จ */
const PLD_NA = "ไม่ต้องดำเนินการ", pldEnd = (t) => { const s = t && typeof t === "object" ? t.status : t; return s === "เสร็จสิ้น" || s === PLD_NA; }, pldStL = (a) => [...new Set([...(a && a.length ? a : PLD_ORD), PLD_NA])];
const PLD_PRIO = { "ด่วนมาก": "#C62828", "ด่วน": smc("yel", "#EF6C00") };
const PLD_K = [["id", /^ลำดับ|^รหัส$/], ["phase", /^ระยะ/], ["type", /^ประเภท|^หมวด$/], ["team", /^ชุด/], ["owner", /ผู้รับผิดชอบ/], ["task", /สิ่งที่ต้องดำเนินการ|^งาน$/], ["purpose", /จุดประสงค์|^เป้าหมาย$/], ["detail", /^รายละเอียด|^วิธีทำ$/],
  ["law", /ฐานกฎหมาย|อำนาจที่ใช้/], ["start", /^วันสั่งการ|^เริ่ม$/], ["due", /^วันส่งงาน|กำหนดส่ง/], ["deliver", /ผลลัพธ์|ต้องส่งมอบ|^ผลงานที่ต้องส่ง$/], ["status", /^สถานะ/], ["ev", /รหัสอ้างอิง|^รหัสหลักฐาน$/], ["link", /ลิงก์|^ไฟล์งาน$/], ["prio", /ความสำคัญ|^เร่งด่วน$/], ["note", /^หมายเหตุ|ข้อควรระวัง/],
  ["dep", /^งานก่อนหน้า$/], ["upd", /^อัปเดตล่าสุด$/]];   // รุ่น 2 ของชีต (8 ธ.ค. 69) ใช้หัวสั้น : รหัส หมวด งาน เป้าหมาย วิธีทำ เริ่ม กำหนดส่ง เร่งด่วน ผลงานที่ต้องส่ง ไฟล์งาน รหัสหลักฐาน งานก่อนหน้า
const PLD_LK = [["off", /^ฐานความผิด/], ["sec", /มาตรา/], ["el", /องค์ประกอบ/], ["act", /พฤติการณ์/], ["tasks", /รหัสงาน/], ["key", /พยานหลักฐาน/], ["st", /^สถานะ/], ["note", /หมายเหตุ/]];
let PLD = null, PLDLIVE = 0, PLDV = "plan", PLDNF = "all"; // PLDV หน้าย่อย plan แผนงาน / news กระดานข่าว / pend รอส่งเข้าชีต ; PLDNF ตัวกรองข่าว
                                            // PLD = ข้อมูลที่ใช้วาด (สด หรือรอบ build) ; PLDLIVE 0 ยังไม่อ่าน / 1 กำลังอ่าน / 2 สด / 3 อ่านไม่ได้
Object.assign(ICP, { plan: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M7 13l2 2 4-4M14 17h3"/>' });
Object.entries({                                                         // ไอคอนที่หน้านี้ใช้ (ไม่ทับของเดิม)
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', scale: '<path d="M12 3v18M5 21h14M6 7h12M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', news: '<rect x="3" y="5" width="15" height="15" rx="2"/><path d="M18 9h3v9a2 2 0 0 1-4 0M7 9h7M7 13h7M7 17h4"/>'
}).forEach(([k, v]) => { if (!ICP[k]) ICP[k] = v; });
(() => {                                                                 // เมนู : ต้นกลุ่ม ดำเนินคดี (ไฟล์นี้โหลดไม่ได้ = ไม่มีเมนู)
  if (!TABS.some((t) => t[0] === "plan")) TABS.splice(TABS.findIndex((t) => t[0] === "iss"), 0, ["plan", "ติดตามแผนรายวัน", "plan"]);
  if (typeof GROUPS !== "undefined") { const g = GROUPS.find((x) => x[1].includes("iss")); if (g && !g[1].includes("plan")) g[1].splice(g[1].indexOf("iss"), 0, "plan"); }
})();

/* ---------- อ่านชีตสด (ตรรกะเดียวกับ webapp/plan_daily.py — แก้ที่หนึ่งต้องแก้อีกที่) ---------- */
function pldCsv(s) {
  const R = []; let r = [], f = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
    if (c === '"') q = true; else if (c === ",") { r.push(f.trim()); f = ""; } else if (c === "\n") { r.push(f.trim()); R.push(r); r = []; f = ""; } else if (c !== "\r") f += c;
  }
  if (f || r.length) { r.push(f.trim()); R.push(r); }
  return R;
}
const pldIso = (s) => { let m = String(s || "").match(/^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/), y, mo, d;
  if (m) { d = +m[1]; mo = +m[2]; y = +m[3]; } else { m = String(s || "").match(/^\s*(\d{4})-(\d{2})-(\d{2})/); if (!m) return ""; y = +m[1]; mo = +m[2]; d = +m[3]; }
  if (y > 2400) y -= 543; return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`; };
const pldT = (s, me) => [...new Set((String(s || "").match(/\bT\d{2}\b/g) || []).filter((x) => x !== me))].sort();
function pldMap(h, K) { const M = {}, X = []; h.forEach((c, i) => { const t = String(c || "").replace(/\n/g, " ").trim(); if (!t) return; const k = K.find(([k, rx]) => !(k in M) && rx.test(t)); if (k) M[k[0]] = i; else X.push([i, t]); }); return [M, X]; }
function pldPlan(R) {
  const hi = R.findIndex((r) => (r.some((c) => c.startsWith("ลำดับ")) && r.some((c) => c.includes("สิ่งที่ต้องดำเนินการ"))) || (r.some((c) => c === "รหัส") && r.some((c) => c === "งาน") && r.some((c) => c.startsWith("สถานะ")))); if (hi < 0) throw new Error("ไม่พบหัวตารางแผนสั่งการ");
  const [M, X] = pldMap(R[hi], PLD_K), g = (r, k) => (k in M ? String(r[M[k]] || "").trim() : "");
  const tasks = R.slice(hi + 1).filter((r) => /^T\d+/.test(String(r[0] || "").trim())).map((r) => {
    const t = {}; PLD_K.forEach(([k]) => (t[k] = g(r, k))); t.start = pldIso(t.start); t.due = pldIso(t.due);
    if (!/^https?:\/\//.test(t.link)) t.link = ""; t.x = X.filter(([i]) => r[i] && r[i].trim()).map(([i, h]) => [h, r[i].trim()]); t.deps = pldT(t.detail + " " + t.note + " " + (t.dep || ""), t.id); return t; });
  const head = R.slice(0, hi).map((r) => r[0]).filter((c) => c && !/^[\d.,%]+$/.test(c));
  const km = Object.fromEntries(Object.entries(M).map(([k, i]) => [i, k]));
  const heads = R[hi].map((h, i) => [i, String(h || "").replace(/\n/g, " ").trim(), km[i] || ""]).filter((x) => x[1]);
  return { title: head[0] || "", sub: head[1] && head[1].length > 20 ? head[1] : "", tasks, heads };
}
function pldLaw(R) {
  const hi = R.findIndex((r) => String(r[0] || "").startsWith("ฐานความผิด")); if (hi < 0) return [];
  const [M] = pldMap(R[hi], PLD_LK), g = (r, k) => (k in M ? String(r[M[k]] || "").trim() : "");
  return R.slice(hi + 1).filter((r) => r.filter(Boolean).length >= 3).map((r) => { const x = {}; PLD_LK.forEach(([k]) => (x[k] = g(r, k))); x.tasks = pldT(x.tasks); return x; });
}
function pldBlocks(R) {
  const B = []; let cur = null;
  R.forEach((r) => { const ne = r.filter(Boolean); if (!ne.length) return; let w = 0; r.forEach((c, i) => { if (c) w = i + 1; });
    if (ne.length === 1 && r[0]) { if (cur && !cur.cols.length && !cur.rows.length) cur.sub = ((cur.sub || "") + " " + r[0]).trim(); else B.push((cur = { title: r[0], sub: "", cols: [], rows: [] })); return; }
    if (!cur) B.push((cur = { title: "", sub: "", cols: [], rows: [] }));
    if (!cur.cols.length) cur.cols = r.slice(0, w); else cur.rows.push(r.slice(0, Math.max(w, cur.cols.length))); });
  B.forEach((b) => (b.rows = b.rows.map((x) => Array.from({ length: b.cols.length }, (_, i) => x[i] || ""))));
  return B;
}
function pldCalc(S) {                                                    // คำนวณตามวันที่ของเครื่อง (ข้อมูลรอบ build ก็คำนวณใหม่)
  const T = S.plan.tasks, by = Object.fromEntries(T.map((t) => [t.id, t])), d0 = new Date(), td = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, "0")}-${String(d0.getDate()).padStart(2, "0")}`;
  const dd = (a) => Math.round((Date.parse(a + "T00:00:00") - Date.parse(td + "T00:00:00")) / 864e5);
  T.forEach((t) => { const L = t.due ? dd(t.due) : null, open = !pldEnd(t);
    Object.assign(t, { left: L, over: L != null && L < 0 && open, today: L === 0 && open, soon: L != null && L > 0 && L <= 3 && open, begin: t.start === td,
      wait: (t.deps || []).filter((d) => by[d] && !pldEnd(by[d])), feeds: T.filter((x) => (x.deps || []).includes(t.id)).map((x) => x.id) }); });
  S.cnt = Object.fromEntries(PLD_ORD.map((k) => [k, T.filter((t) => t.status === k).length])); S.cnt.total = T.length; S.td = td;
  return S;
}
async function pldLive() {
  const P = DB.plan, sh = P && P.sheet; if (!sh || !sh.id || PLDLIVE === 1) return;
  PLDLIVE = 1;
  try {
    const get = async (g) => { const r = await fetch(`https://docs.google.com/spreadsheets/d/${sh.id}/export?format=csv&gid=${g}`, { credentials: "omit", cache: "no-store" }); if (!r.ok) throw new Error(r.status); return pldCsv(await r.text()); };
    const G = sh.gids || { plan: 0, law: 1, rec: 2, reg: 3 }, [a, b, c, d] = await Promise.all(["plan", "law", "rec", "reg"].map((k) => get(G[k])));
    PLD = pldCalc(Object.assign({}, P, { plan: pldPlan(a), law: pldLaw(b), rec: pldBlocks(c), reg: pldBlocks(d), at: new Date() }));
    PLDLIVE = 2; hubMerge();
  } catch (e) { PLDLIVE = 3; }
  if (TAB === "plan") pPlan(true);
}

/* ---------- หน้าเว็บ ---------- */
const pldE = (s) => esc(String(s == null ? "" : s));
const pldY = (c) => (typeof perOn === "function" && perOn() ? "#B7791F" : c);   // เว็บ per : สีสถานะชุดเดียว — รอ / ส่งวันนี้ / ใกล้กำหนด = เหลือง
(function () { const f = () => { if (typeof perOn === "function" && perOn()) PLD_ST["รอเอกสารตอบกลับ"][0] = "#B7791F"; else if (typeof DB === "undefined" || !DB) setTimeout(f, 500); }; setTimeout(f, 0); })();
const pldStC = (s) => (PLD_ST[s] || [smTxt(s, "#8D6E63")])[0];
const pldChip = (t, x) => `<button class="pldc${t.status === PLD_NA ? " na" : ""}" type="button" data-pldt="${pldE(t.id)}" style="--c:${t.over ? "#C62828" : pldStC(t.status)}" title="${pldE(t.task)} — ${pldE(t.status)}">${pldE(t.id)}${x ? `<span>${pldE(x)}</span>` : ""}</button>`;
const pldLeft = (t) => (t.left == null ? "" : pldEnd(t) ? "" : t.left < 0 ? `เลยกำหนด ${-t.left} วัน` : t.left === 0 ? "ส่งวันนี้" : `เหลือ ${t.left} วัน`);
const pldStB = (s) => `<span class="pldst" style="--c:${pldStC(s)}">${pldE(s || "—")}</span>`;
function pPlan(keep) {
  const m = $("#main"), P = DB.plan;
  if (!P) { m.innerHTML = '<div class="card"><p class="muted">ยังไม่มีตารางแผนสั่งการของคดีนี้</p></div>'; return; }
  if (!PLD) PLD = pldCalc(JSON.parse(JSON.stringify(P)));
  if (!keep && PLDLIVE !== 1) setTimeout(pldLive, 30);
  const PSH = !!(window.pshOn && pshOn());                                 // แผนงานแบบแท็บชีต (plansheet.js) : แถบแท็บแทนปุ่มสลับ + ตารางอยู่ในแท็บชีต
  if (PSH && /^sh:/.test(PLDV)) { m.innerHTML = `<div class="pld">${pshView(PLDV.slice(3))}</div>`; m.onclick = (e) => pldClick(e, P); pshWire(PLDV.slice(3)); return; }
  const S = PLD, T = S.plan.tasks, B = P.brief, n = S.cnt, nT = n.total - (n[PLD_NA] || 0), pct = nT ? Math.round((n["เสร็จสิ้น"] / nT) * 100) : 0;
  const src = PLDLIVE === 2 ? `ข้อมูลสดจากชีต ${S.at.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} น.` : PLDLIVE === 1 ? "กำลังอ่านชีตล่าสุด…" : `ข้อมูลชีต ณ ${dTh(String(P.read || "").slice(0, 10))} ${String(P.read || "").slice(11)} น.${PLDLIVE === 3 ? " (อ่านชีตสดไม่ได้)" : ""}`;
  const seg = PLD_ORD.map((k) => (n[k] ? `<i style="flex:${n[k]};background:${pldStC(k)}" title="${k} ${n[k]}"></i>` : "")).join("");
  const L = (f) => T.filter((t) => t[f]);
  const Q = [["over", "เลยกำหนด", "#C62828"], ["today", "ส่งวันนี้", pldY("#D84315")], ["soon", "ส่งภายใน 3 วัน", pldY("#EF6C00")], ["begin", "เริ่มวันนี้", "#1565C0"]];
  const W = T.filter((t) => t.wait.length && !pldEnd(t));
  const bOld = B && B.date !== S.td;
  const ol = (a) => (a && a.length ? `<ol>${a.map((x) => `<li>${pldLink(x)}</li>`).join("")}</ol>` : "");
  const brief = B ? `<div class="card pldb"><h2>${IC("bulb", 18)} สรุปประจำวัน <small>${pldE(dTh(B.date))}${bOld ? " — สรุปล่าสุด (รอบถัดไปทุกเช้า)" : ""}</small><span class="ibxs hx">${infoI("AI อ่านชีตแผนสั่งการทุกเช้า เทียบกับข้อมูลในระบบ (statement / คำให้การ / ประเด็นนำสืบ) แล้วเขียนสรุปนี้ — เป็นข้อเสนอให้ทีมพิจารณา ไม่ใช่คำสั่งการ ต้องตรวจทานก่อนใช้ ; ตัวเลขงานถึงกำหนดด้านล่างคำนวณจากชีตสดทุกครั้งที่เปิดหน้า")}</span></h2>
      ${B.headline ? `<p class="pldhl">${pldLink(B.headline)}</p>` : ""}
      ${(B.focus || []).length ? `<div class="pldf">${B.focus.map((f) => `<div class="pldfi"><div class="pldfh">${f.t ? pldChipId(f.t) : ""}<b>${pldE(f.title)}</b></div>${f.why ? `<p class="muted">${pldLink(f.why)}</p>` : ""}${ol(f.steps)}</div>`).join("")}</div>` : ""}
      ${(B.next || []).length ? `<h3>ขั้นต่อไป (ลำดับ)</h3>${ol(B.next)}` : ""}
      ${(B.risks || []).length ? `<h3>ข้อควรระวัง</h3><ul>${B.risks.map((x) => `<li>${pldLink(x)}</li>`).join("")}</ul>` : ""}
      ${(B.progress || []).length ? `<h3>ความคืบหน้า</h3><ul>${B.progress.map((x) => `<li>${pldLink(x)}</li>`).join("")}</ul>` : ""}
      ${(B.sys || []).length ? `<h3>ข้อมูลในระบบที่ใช้ประกอบงาน</h3><ul>${B.sys.map((x) => `<li>${pldLink(x)}</li>`).join("")}</ul>` : ""}
      <p class="pldsrc muted">เขียนโดย AI ${pldE(B.made || "")} — ข้อเสนอให้ทีมพิจารณา ต้องตรวจทาน${B.src ? ` ; ${pldE(B.src)}` : ""}</p></div>`
    : `<div class="card pldb"><h2>${IC("bulb", 18)} สรุปประจำวัน</h2><p class="muted">ยังไม่มีสรุปประจำวัน — AI จะเขียนทุกเช้า</p></div>`;
  const NW = (P.news && P.news.items) || [], nNew = NW.filter((x) => x.found === S.td).length, nPend = pldPend().length;
  const head = `<div class="card pldh"><h2>${IC("plan", 20)} ${PSH ? "ภาพรวมแผนงาน" : "ติดตามแผนรายวัน"} <span class="ibxs hx"${PSH ? " hidden" : ""}><button class="btn sm pldadd" type="button" data-plda title="สั่งงานพิสูจน์ใหม่ (AI ช่วยร่าง / แบ่งงาน) แล้วส่งเข้าชีต">＋ สั่งงาน</button><button class="ibx" type="button" data-pldr title="อ่านชีตใหม่">${IC("reset", 16)}</button>${P.sheet && P.sheet.url ? `<button class="ibx" type="button" data-pldo title="เปิดชีตแผนสั่งการ">${IC("ext", 16)}</button>` : ""}<button class="ibx" type="button" data-pldws title="ตั้งค่าสคริปต์เขียนงานเข้าชีต">${IC("fx", 16)}</button>${infoI("ข้อมูลจากชีตแผนสั่งการของทีม (แก้สถานะ / วันส่งงานในชีต แล้วกดอ่านชีตใหม่) ; เลยกำหนด = วันส่งงานผ่านแล้วแต่ยังไม่ เสร็จสิ้น ; รองานก่อนหน้า = รายละเอียด / หมายเหตุของงานอ้างรหัสงานอื่นที่ยังไม่เสร็จ ; ＋ สั่งงาน = ร่างงานใหม่ครบทุกคอลัมน์ของชีต (AI ช่วยวิเคราะห์ จัดชุด แบ่งงาน และร่างตัวอย่างเอกสาร) แล้วส่งเข้าชีตพร้อมคอลัมน์ ที่มาของงาน")}</span></h2>
      <div class="pldvs"${PSH ? " hidden" : ""}><button type="button" data-pldv="plan" class="${PLDV === "plan" ? "on" : ""}">${IC("plan", 15)} แผนงาน</button><button type="button" data-pldv="hub" class="${PLDV === "hub" ? "on" : ""}">${IC("send", 15)} ส่งงาน / ประสานงาน${HUB && HUB.subs ? `<b>${HUB.subs.length}</b>` : ""}</button><button type="button" data-pldv="news" class="${PLDV === "news" ? "on" : ""}">${IC("bell", 15)} กระดานข่าว / อัปเดต${nNew ? `<b>${nNew} ใหม่</b>` : ""}</button>${nPend ? `<button type="button" data-pldv="pend" class="${PLDV === "pend" ? "on" : ""} pldvw">รอส่งเข้าชีต <b>${nPend}</b></button>` : ""}</div>
      <p class="pldt1">${pldE(S.plan.title)}</p>${S.plan.sub ? `<p class="muted pldt2">${pldE(S.plan.sub)}</p>` : ""}
      <div class="pldbar">${seg}</div>
      <div class="pldcnt"><span class="pldpct"><b>${pct}%</b> เสร็จ (${fmt0(n["เสร็จสิ้น"])}/${fmt0(nT)})</span>${PLD_ORD.filter((k) => k !== PLD_NA || n[k]).map((k) => `<button class="gchip" type="button" data-plds="${k}" style="--c:${pldStC(k)}">${pldE(k)} <b>${fmt0(n[k] || 0)}</b></button>`).join("")}<span class="muted pldsrcl">วันนี้ ${pldE(dTh(S.td))} · ${pldE(src)}</span></div></div>`;
  if (HUBST === 0 && pldWs().url) setTimeout(() => hubLoad(), 60);
  if (PLDV !== "plan") { m.innerHTML = `<div class="pld">${PSH ? "" : head}${PLDV === "news" ? pldNewsH(S, P) : PLDV === "hub" ? hubH(S) : pldPendH()}</div>`; m.onclick = (e) => pldClick(e, P); if (PLDV === "hub") hubWire(); return; }
  m.innerHTML = `<div class="pld">
    ${head}
    ${brief}
    <div class="pldqs">${Q.map(([f, l, c]) => { const A = L(f); return `<div class="card pldq" style="--c:${c}"><h3>${pldE(l)} <b>${A.length}</b></h3>${A.length ? A.map((t) => `<div class="pldqi" data-pldt="${pldE(t.id)}">${pldChipId(t.id)}<span>${pldE(t.task)}</span><small>${pldE(dTh(t.due))} · ${pldE(t.status)}</small></div>`).join("") : '<p class="muted">—</p>'}</div>`; }).join("")}
      <div class="card pldq" style="--c:#6A1B9A"><h3>รองานก่อนหน้า <b>${W.length}</b></h3>${W.length ? W.map((t) => `<div class="pldqi" data-pldt="${pldE(t.id)}">${pldChipId(t.id)}<span>${pldE(t.task)}</span><small>รอ ${t.wait.map(pldE).join(", ")}</small></div>`).join("") : '<p class="muted">—</p>'}</div></div>
    <div class="card"><h2>${IC("cal", 18)} ไทม์ไลน์งาน <span class="ibxs hx">${infoI("แถบ = วันสั่งการ ถึงวันส่งงาน ; สีตามสถานะ (แดง = เลยกำหนด) ; เส้นแดงแนวตั้ง = วันนี้ ; กดแถบ = รายละเอียดงาน")}</span></h2>${pldGantt(S)}</div>
    ${PSH ? "" : '<div id="pldX"></div>'}
    ${!PSH && S.law && S.law.length ? `<div class="card"><h2>${IC("scale", 18)} องค์ประกอบความผิด ⇄ งานที่เกี่ยวข้อง <span class="ibxs hx">${infoI("จากแท็บ พิสูจน์องค์ประกอบความผิด ของชีต ; ความพร้อม = จำนวนงานที่อ้างถึงซึ่งเสร็จสิ้นแล้ว — ใช้ติดตาม ไม่ใช่ความเห็นทางกฎหมาย (พนักงานสอบสวนตรวจทาน)")}</span></h2>${pldLawT(S)}</div>` : ""}
    <div class="card"><h2>${IC("clock", 18)} ความเปลี่ยนแปลงจากรอบก่อน <small>${pldE(P.prev ? "เทียบ " + dTh(P.prev) : "รอบแรก")}</small></h2>${(P.chg || []).length ? `<ul class="pldchg">${P.chg.map((c) => `<li>${pldLink(c.s)}</li>`).join("")}</ul>` : '<p class="muted">ยังไม่มีความเปลี่ยนแปลงที่บันทึก (เทียบรอบ build ทุกวัน)</p>'}${pldHist(P.hist)}</div>
    ${!PSH && (S.rec || []).concat(S.reg || []).length ? `<details class="acc card"><summary>${IC("doc", 18)} ตารางกระทบยอดค่ารักษา / ทะเบียนเป้าหมายและพยาน (จากชีต)</summary>${(S.rec || []).concat(S.reg || []).map(pldBlk).join("")}</details>` : ""}
  </div>`;
  if (!PSH) pldTable(S);
  m.onclick = (e) => pldClick(e, P);
}
function pldClick(e, P) {
  const hb = e.target.closest("[data-hub]"); if (hb) { e.preventDefault(); return hubAct(hb.dataset.hub, hb.dataset); }
  const b = e.target.closest("[data-pldt],[data-plds],[data-pldr],[data-pldo],[data-pldv],[data-plda],[data-pldws],[data-pldn],[data-pldu],[data-pldq],[data-pldnf]"); if (!b) return;
  const d = b.dataset;
  if (d.pldt) { e.preventDefault(); return pldOpen(d.pldt); }
  if (d.pldr != null) { PLDLIVE = 0; pldLive(); if (pldWs().url) { HUBST = 0; hubLoad(true); } return pPlan(true); }
  if (d.pldo != null) return window.open(P.sheet.url, "_blank", "noopener");
  if (d.pldv) { PLDV = d.pldv; return pPlan(true); }
  if (d.plda != null) return pldAdd({ kind: "manual" });
  if (d.pldws != null) return pldWsCfg();
  if (d.pldu) return window.open(d.pldu, "_blank", "noopener");
  if (d.pldnf) { PLDNF = d.pldnf; return pPlan(true); }
  if (d.pldn) { const it = ((P.news && P.news.items) || []).find((x) => x.id === d.pldn); if (!it) return; const k = d.pldi; return pldAdd({ kind: "news", item: it, issue: k != null && k !== "" ? it.issues[+k] : null }); }
  if (d.pldq) return pldPendAct(d.pldq, +d.pldqi);
  if (d.plds && window.pshOn && pshOn() && window.pshGoStatus && pshGoStatus(d.plds)) return;
  if (d.plds) { if (PLDV !== "plan") { PLDV = "plan"; pPlan(true); } xtSet("pld", "st", d.plds, true); const x = $("#pldX"); if (x && x._x) x._x.upd(); x && x.scrollIntoView({ behavior: "smooth", block: "start" }); }
}
const pldChipId = (id) => { const t = PLD && PLD.plan.tasks.find((x) => x.id === id); return t ? pldChip(t) : `<span class="pldc">${pldE(id)}</span>`; };
const pldLink = (s) => pldE(s).replace(/\bT\d{2}\b/g, (id) => (PLD && PLD.plan.tasks.some((x) => x.id === id) ? `<a href="#" data-pldt="${id}" class="pldl">${id}</a>` : id));
function pldGantt(S) {
  const T = S.plan.tasks.filter((t) => (t.start || t.due) && t.status !== PLD_NA); if (!T.length) return '<p class="muted">ไม่มีวันสั่งการ / วันส่งงาน</p>';
  const ms = (d) => Date.parse(d + "T00:00:00"), all = T.flatMap((t) => [t.start, t.due].filter(Boolean)).concat([S.td]);
  const a = Math.min(...all.map(ms)), b = Math.max(...all.map(ms)) + 864e5, W = b - a, x = (d) => (((ms(d) - a) / W) * 100).toFixed(2);
  const days = []; for (let t = a; t < b; t += 864e5) days.push(new Date(t));
  const ph = []; T.forEach((t) => { if (!ph.includes(t.phase)) ph.push(t.phase); });
  return `<div class="pldg"><div class="pldgx">${days.map((d, i) => `<span style="left:${((i * 864e5) / W * 100).toFixed(2)}%;width:${(864e5 / W * 100).toFixed(2)}%">${d.getDate()}</span>`).join("")}</div>
    ${ph.map((p) => `<div class="pldgp">${pldE(p)}</div>${T.filter((t) => t.phase === p).map((t) => { const s = t.start || t.due, e = t.due || t.start, l = x(s), w = Math.max(1.2, (((ms(e) + 864e5 - ms(s)) / W) * 100)).toFixed(2);
      return `<div class="pldgr" data-pldt="${pldE(t.id)}"><span class="pldgl">${pldE(t.id)} ${pldE(t.task)}</span><span class="pldgt"><i style="left:${l}%;width:${w}%;--c:${t.over ? "#C62828" : pldStC(t.status)}" title="${pldE(t.id)} ${pldE(dTh(s))} – ${pldE(dTh(e))} · ${pldE(t.status)}"></i></span></div>`; }).join("")}`).join("")}
    <div class="pldgn" style="left:calc(var(--pldgw) + (100% - var(--pldgw)) * ${x(S.td) / 100} + (100% - var(--pldgw)) * ${(864e5 / W) / 2})"></div></div>`;
}
function pldTable(S) {
  const rows = S.plan.tasks, has = (g, v) => rows.some((r) => g(r) === v);
  const cols = [["งาน", (r) => r.id, "t", (r) => pldChip(r)],
    ["สิ่งที่ต้องดำเนินการ", (r) => r.task, "t", (r) => `<b>${pldE(r.task)}</b>${r.purpose ? `<div class="muted pldsm">${pldE(r.purpose)}</div>` : ""}${pldSrc(r) ? `<div class="pldsm pldsrcx" title="${pldE(pldSrc(r))}">${IC("link", 12)} ${pldE(pldSrc(r).slice(0, 90))}${pldSrc(r).length > 90 ? "…" : ""}</div>` : ""}`],
    ["ชุด / ผู้รับผิดชอบ", (r) => r.team + " " + r.owner, "t", (r) => `<span class="pldsm">${pldE(r.team.replace(/^ชุดที่\s*(\d+).*/, "ชุดที่ $1"))}<br>${pldE(r.owner)}</span>`],
    ["วันส่งงาน", (r) => r.due, "d", (r) => `${pldE(dTh(r.due))}${pldLeft(r) ? `<div class="pldsm" style="color:${r.over ? "#C62828" : r.today || r.soon ? pldY("#EF6C00") : "inherit"}">${pldE(pldLeft(r))}</div>` : ""}`],
    ["สถานะ", (r) => r.status, "t", (r) => pldStB(r.status)],
    ["ความสำคัญ", (r) => r.prio, "t", (r) => (r.prio ? `<span class="pldst" style="--c:${PLD_PRIO[r.prio] || "#607D8B"}">${pldE(r.prio)}</span>` : "")],
    ["รองาน", (r) => r.wait.join(" "), "t", (r) => r.wait.map((d) => pldChipId(d)).join(" ")],
    ["หลักฐาน", (r) => r.ev, "t", (r) => `<span class="pldsm">${pldE(r.ev)}</span>`]];
  const ph = [...new Set(rows.map((r) => r.phase))], tm = [...new Set(rows.map((r) => r.team))];
  const facets = [["st", "ทุกสถานะ", (r) => r.status, PLD_ORD.filter((k) => has((r) => r.status, k)).map((k) => [k, k, pldStC(k)])],
    ["ph", "ทุกระยะ", (r) => r.phase, ph.map((p) => [p, p.split(":")[0]])], ["tm", "ทุกชุด", (r) => r.team, tm.map((p) => [p, p.split(":")[0]])],
    ["pr", "ทุกความสำคัญ", (r) => r.prio], ["due", "ทุกกำหนด", (r) => (r.over ? "over" : r.today ? "today" : r.soon ? "soon" : r.status === PLD_NA ? "na" : r.status === "เสร็จสิ้น" ? "done" : "later"),
      [["over", "เลยกำหนด", "#C62828"], ["today", "ส่งวันนี้", pldY("#D84315")], ["soon", "ภายใน 3 วัน", pldY("#EF6C00")], ["later", "หลังจากนั้น", "#78909C"], ["done", "เสร็จสิ้น", "#2E7D32"], ["na", PLD_NA, "#B0BEC5"]]]];
  const host = $("#pldX");
  host._x = xtMount(host, { id: "pld", title: "งานตามแผนสั่งการ", ph: "ค้นหางาน / ผู้รับผิดชอบ / รายละเอียด / หมายเหตุ", rows, cols, facets, sort0: [],
    search: (r) => [r.id, r.phase, r.type, r.team, r.owner, r.task, r.purpose, r.detail, r.law, r.deliver, r.status, r.ev, r.prio, r.note, ...r.x.map((x) => x[1])].join(" "),
    onRow: (r) => pldOpen(r.id), xl: () => ["แผนสั่งการ - งานตามแผน"], note: "" });
}
function pldLawT(S) {
  const by = Object.fromEntries(S.plan.tasks.map((t) => [t.id, t]));
  return `<div class="tblwrap"><table class="pldlt"><thead><tr><th>ฐานความผิด</th><th>องค์ประกอบที่ต้องพิสูจน์</th><th>งานที่เกี่ยวข้อง</th><th>ความพร้อม</th><th>สถานะการพิสูจน์</th></tr></thead><tbody>${S.law.map((x) => {
    const T = x.tasks.map((k) => by[k]).filter((t) => t && t.status !== PLD_NA), d = T.filter((t) => t.status === "เสร็จสิ้น").length, p = T.length ? Math.round((d / T.length) * 100) : 0;
    return `<tr><td><b>${pldE(x.off)}</b><div class="pldsm muted">${pldE(x.sec)}</div></td><td>${pldE(x.el)}${x.act ? `<div class="pldsm muted">${pldE(x.act)}</div>` : ""}</td><td>${x.tasks.map(pldChipId).join(" ")}</td>
      <td><div class="pldmini"><i style="width:${p}%"></i></div><span class="pldsm">${d}/${T.length} เสร็จ</span></td><td>${pldStB(x.st)}${x.note ? `<div class="pldsm muted">${pldE(x.note)}</div>` : ""}</td></tr>`; }).join("")}</tbody></table></div>`;
}
function pldHist(H) {
  const K = Object.keys(H || {}).sort(); if (K.length < 2) return "";
  return `<div class="pldh2"><h3>จำนวนงานตามสถานะรายวัน</h3><div class="tblwrap"><table class="pldlt"><thead><tr><th>วันที่</th>${PLD_ORD.map((k) => `<th>${pldE(k)}</th>`).join("")}<th>รวม</th></tr></thead><tbody>${K.slice(-14).reverse().map((d) => `<tr><td>${pldE(dTh(d))}</td>${PLD_ORD.map((k) => `<td>${fmt0(H[d][k])}</td>`).join("")}<td>${fmt0(H[d].total)}</td></tr>`).join("")}</tbody></table></div></div>`;
}
const pldBlk = (b) => `<div class="pldbk"><h3>${pldE(b.title)}</h3>${b.sub ? `<p class="muted pldsm">${pldE(b.sub)}</p>` : ""}${b.cols.length ? `<div class="tblwrap"><table class="pldlt"><thead><tr>${b.cols.map((c) => `<th>${pldE(c)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${pldE(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}</div>`;
function pldOpen(id) {
  const S = PLD, t = S && S.plan.tasks.find((x) => x.id === id); if (!t) return;
  const B = DB.plan.brief, F = B && (B.focus || []).filter((f) => f.t === id), LW = (S.law || []).filter((x) => x.tasks.includes(id));
  const row = (l, v) => (v ? `<tr><th>${pldE(l)}</th><td>${v}</td></tr>` : "");
  openModal(`<div class="pldm"><h2>${pldChip(t)} ${pldE(t.task)} <button class="ibx" type="button" onclick="closeModal()" title="ปิด">✕</button></h2>
    <p>${pldStB(t.status)} ${t.prio ? `<span class="pldst" style="--c:${PLD_PRIO[t.prio] || "#607D8B"}">${pldE(t.prio)}</span>` : ""} <span class="muted">${pldE(t.phase)} · ${pldE(t.type)}</span>
      <span class="hubmb">${typeof perOn === "function" && perOn() && typeof window.pxAiOpen === "function" ? `<button class="btn sm" type="button" data-pldai="${pldE(t.id)}" style="background:linear-gradient(135deg,#1d4ed8,#4f46e5);border:0">✨ ส่งไฟล์/ลิงก์ (AI อัปเดตสถานะ)</button>` : ""}<button class="btn sm${typeof perOn === "function" && perOn() ? " o" : ""}" type="button" data-hub="go" data-t="${pldE(t.id)}">${IC("send", 14)} ส่งงาน / อัปโหลด</button><button class="btn o sm" type="button" data-hub="edit" data-t="${pldE(t.id)}">แก้ไขงาน</button></span></p>
    ${F && F.length ? `<div class="pldfi">${F.map((f) => `<b>สรุปประจำวัน: ${pldE(f.title)}</b>${f.why ? `<p class="muted">${pldLink(f.why)}</p>` : ""}${(f.steps || []).length ? `<ol>${f.steps.map((s) => `<li>${pldLink(s)}</li>`).join("")}</ol>` : ""}`).join("")}</div>` : ""}
    <table class="pldkv">${row("ชุดปฏิบัติ", pldE(t.team))}${row("ผู้รับผิดชอบ", pldE(t.owner))}${row("วันสั่งการ → วันส่งงาน", `${pldE(dTh(t.start))} → ${pldE(dTh(t.due))} ${pldLeft(t) ? `<b style="color:${t.over ? "#C62828" : "inherit"}">(${pldE(pldLeft(t))})</b>` : ""}`)}
      ${row("จุดประสงค์ (องค์ประกอบที่พิสูจน์)", pldE(t.purpose))}${row("รายละเอียดและขั้นตอน", pldLink(t.detail))}${row("ฐานกฎหมาย / อำนาจที่ใช้", pldE(t.law))}${row("ผลลัพธ์ / พยานหลักฐานที่ต้องส่งมอบ", pldE(t.deliver))}
      ${row("รหัสอ้างอิงหลักฐาน", pldE(t.ev))}${(() => { const L = t.L || {}, fu = (L.files && L.files[0] && L.files[0].u) || t.link; return row("ไฟล์งาน (โฟลเดอร์ Drive ของงาน)", fu ? `<button class="btn o sm" type="button" onclick="window.open(this.dataset.u,'_blank','noopener')" data-u="${pldE(fu)}">${IC("ext", 14)} ${pldE((L.files && L.files[0] && L.files[0].t) || "เปิด")}</button>` : '<span class="muted">ยังไม่มีโฟลเดอร์ (ตั้งค่าสคริปต์แล้วกดอ่านชีตใหม่)</span>'); })()}
      ${t.L && t.L.doc && t.L.doc.length ? row("เอกสารตัวอย่าง (แยกรายฉบับ)", `<div class="hubdl">${t.L.doc.map((x) => `<a href="#" data-pldu="${pldE(x.u)}">${IC("doc", 13)} ${pldE(x.t)}</a>`).join("")}</div>`) : ""}
      ${row("บุคคลที่เกี่ยวข้อง", window.ppChips ? ppChips(`${t.task} ${t.purpose} ${t.detail} ${t.note}`, "") : "")}${row("หมายเหตุ / ข้อควรระวัง", pldLink(t.note))}${t.x.filter(([h]) => !(t.L && t.L.doc && /^เอกสารตัวอย่าง/.test(h))).map(([h, v]) => row(h, pldLink(v))).join("")}
      ${row("รองานก่อนหน้า", (t.deps || []).map((d) => pldChipId(d)).join(" "))}${row("งานที่รอผลนี้", (t.feeds || []).map((d) => pldChipId(d)).join(" "))}
      ${row("องค์ประกอบความผิดที่เกี่ยวข้อง", LW.map((x) => `${pldE(x.off)} — ${pldE(x.el)}`).join("<br>"))}</table></div>`, "wide");
  $("#modalBox").onclick = (e) => { const ai = e.target.closest("[data-pldai]"); if (ai && typeof window.pxAiOpen === "function") { e.preventDefault(); closeModal(); return window.pxAiOpen(ai.dataset.pldai); }
    const h = e.target.closest("[data-hub],[data-pldu]"); if (h) { e.preventDefault(); if (h.dataset.pldu) return window.open(h.dataset.pldu, "_blank", "noopener"); return hubAct(h.dataset.hub, h.dataset); }
    const b = e.target.closest("[data-pldt]"); if (b && b.dataset.pldt !== id) { e.preventDefault(); pldOpen(b.dataset.pldt); } };
}
/* ---------- กระดานข่าว + สั่งงานพิสูจน์จากเว็บ (ผู้ใช้สั่ง 8 ธ.ค. 69 : ข่าวทุกเช้า → กดสั่งงาน → AI ร่าง / จัดชุด / แบ่งงาน ครบทุกคอลัมน์ → ปรากฏในชีตและเว็บ พร้อมที่มาของงาน)
   ข่าว = DB.plan.news (งานทุกเช้าเขียน news.json ; สรุปด้วยคำของผู้วิเคราะห์) ; ส่งเข้าชีต = Apps Script ที่ผู้ใช้ติดตั้ง (URL / โทเคนจากข้อมูลเข้ารหัส หรือ URL ที่ตั้งในเครื่อง)
   งานที่ส่งไม่ได้ เก็บในเครื่อง (LS cib_pldpend) ส่งซ้ำ / คัดลอกแถวไปวางเองได้ ; งานใหม่ในชีตผูกกับข่าวด้วยรหัสข่าว [N-…] ในคอลัมน์ ที่มาของงาน */
const PLD_DOC = /^ตัวอย่างเอกสาร/, PLD_SRC = /ที่มาของงาน/;
const PLD_LAB = { id: "ลำดับที่", phase: "ระยะ", type: "ประเภท", team: "ชุดปฏิบัติ", owner: "ผู้รับผิดชอบ", task: "สิ่งที่ต้องดำเนินการ", purpose: "จุดประสงค์ (องค์ประกอบที่พิสูจน์)", detail: "รายละเอียดและขั้นตอนการปฏิบัติ",
  law: "ฐานกฎหมาย/อำนาจที่ใช้", start: "วันสั่งการ", due: "วันส่งงาน", deliver: "ผลลัพธ์/พยานหลักฐานที่ต้องส่งมอบ", status: "สถานะงาน", ev: "รหัสอ้างอิงหลักฐาน", link: "ลิงก์โฟลเดอร์จัดเก็บ (Drive)", prio: "ระดับความสำคัญ", note: "หมายเหตุ/ข้อควรระวัง" };
const PLD_HINT = { phase: "เลือกจากระยะที่มี", type: "เลือกจากประเภทที่มี", team: "เลือกจากชุดปฏิบัติที่มี (ข้อความเต็ม)", owner: "ผู้รับผิดชอบของชุดนั้น", task: "ชื่องานสั้น ขึ้นต้นด้วยกริยา",
  purpose: "องค์ประกอบความผิด / ข้อเท็จจริงที่งานนี้พิสูจน์", detail: "ขั้นตอนเป็นข้อ ๆ ระบุช่วงวันที่ / บัญชี / บุคคลที่เกี่ยวข้อง และอ้างรหัสงานเดิมที่ต่อยอด", law: "ฐานกฎหมาย / อำนาจที่ใช้",
  start: "YYYY-MM-DD (ค.ศ.) = วันนี้", due: "YYYY-MM-DD (ค.ศ.)", deliver: "พยานหลักฐานที่ต้องได้", status: "รอดำเนินการ", ev: "รหัสหลักฐานรูปแบบเดียวกับงานเดิม ไม่ซ้ำรหัสเดิม", link: "[รอสร้างโฟลเดอร์]",
  prio: "ด่วนมาก | ด่วน | ปกติ", note: "ข้อควรระวัง / เงื่อนไขก่อนทำ / ข้อมูลที่ยังไม่ยืนยัน", doc: "{label, body} ตัวอย่างเอกสารของงาน" };
const pldSrc = (t) => ((t.x || []).find(([h]) => PLD_SRC.test(h)) || [])[1] || "";
const pldByNews = (id) => (PLD ? PLD.plan.tasks.filter((t) => pldSrc(t).includes("[" + id + "]")) : []);
function pldLS(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
const pldPend = () => pldLS("cib_pldpend") || [];
const pldWs = () => { const W = (typeof DB !== "undefined" && DB && DB.plan && DB.plan.ws) || {}; return { url: pldLS("cib_pldws") || W.url || "", token: W.token || "" }; };
const pldBE = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[3]}/${m[2]}/${+m[1] + 543}` : ""; };
const pldNow = () => { const d = new Date(); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear() + 543} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} น.`; };
function pldHeads() {
  let H = (PLD && PLD.plan.heads) || (DB.plan && DB.plan.plan && DB.plan.plan.heads) || [];
  if (!H.length) H = PLD_K.map(([k], i) => [i, PLD_LAB[k], k]);
  H = H.map(([i, h, k]) => ({ i, h, k: k || (PLD_DOC.test(h) ? "doc" : PLD_SRC.test(h) ? "src" : "") })).sort((a, b) => a.i - b.i);
  if (!H.some((x) => x.k === "src")) H.push({ i: Math.max(-1, ...H.map((x) => x.i)) + 1, h: "ที่มาของงาน", k: "src" });
  return H;
}

/* แหล่งข่าวที่ตรวจอัตโนมัติ (webapp/news_fetch.py : Google News + เพจ Facebook ตาม news_sources.json) — ผู้ใช้สั่ง 11 ธ.ค. 69 */
function pldSrcH(N) {
  const L = N.sources || [], A = N.auto; if (!L.length && !A) return "";
  const fb = L.filter((x) => x.via === "Facebook"), gn = L.filter((x) => x.via !== "Facebook");
  return `<div class="pldsrc"><span class="muted pldsm">${IC("sync", 13)} ตรวจอัตโนมัติ${A ? ` ล่าสุด ${pldE(dTh(A.at.slice(0, 10)) + " " + A.at.slice(11))} น. · พบใหม่ ${A.new} รายการ` : ""} :</span> ${fb.map((x) => `<a href="#" class="pldtag pldsrcl" data-pldu="${pldE(x.url)}" title="เปิดเพจ Facebook">${IC("ext", 12)} ${pldE(x.name)}</a>`).join(" ")}${gn.length ? ` <a href="#" class="pldtag pldsrcl" data-pldu="${pldE(gn[0].url)}" title="${pldE(gn.map((x) => x.name.replace(/^Google News : /, "")).join(" · "))}">${IC("ext", 12)} Google News ${gn.length} คำค้น</a>` : ""}${A && A.err && A.err.length ? ` <span class="pldtag" style="background:#FFF3E0;color:#E65100" title="${pldE(A.err.join("\n"))}">ตรวจไม่ได้ ${A.err.length} แหล่ง</span>` : ""}</div>`;
}
function pldNewsH(S, P) {
  const N = P.news || {}, I = N.items || [], U = N.upd || [], chg = P.chg || [];
  const age = (d) => Math.round((Date.parse(S.td) - Date.parse(d)) / 864e5);
  const fl = { all: () => true, today: (x) => x.found === S.td, "7": (x) => age(x.found) <= 7, open: (x) => !pldByNews(x.id).length };
  const F = I.filter(fl[PLDNF] || fl.all), grp = {};
  F.forEach((x) => (grp[x.found] = grp[x.found] || []).push(x));
  const card = (x) => { const T = pldByNews(x.id);
    return `<div class="card pldn"><div class="pldnh"><b class="pldno">${pldE(x.outlet || "")}</b><span class="muted pldsm">${pldE(x.dtx || dTh(x.date || x.found))}</span>${x.grade === "intel" ? `<span class="pldtag" style="background:#1E7D53;color:#fff" title="ข่าวกรอง : ยืนยันด้วยพยานหลักฐาน / คำให้การเจ้าหน้าที่รัฐหรือพยานที่น่าเชื่อถือ">ข่าวกรอง</span>` : `<span class="pldtag" title="ข่าวทั่วไปจากสื่อ ยังไม่ยืนยันด้วยพยานหลักฐาน">ข่าวทั่วไป</span>`}${(x.tags || []).map((t) => `<span class="pldtag">${pldE(t)}</span>`).join("")}<span class="pldnid">${pldE(x.id)}</span></div>
      <h3>${x.url ? `<a href="#" data-pldu="${pldE(x.url)}">${pldE(x.title)} ${IC("ext", 13)}</a>` : pldE(x.title)}</h3>${x.sum ? `<p>${pldE(x.sum)}</p>` : ""}${window.ppChips ? ppChips(`${x.title} ${x.sum || ""}`, "บุคคลในข่าว") : ""}
      ${(x.more || []).length ? `<p class="pldsm muted">ข่าวเดียวกันจากแหล่งอื่น: ${x.more.map((u, i) => `<a href="#" data-pldu="${pldE(u)}">แหล่งที่ ${i + 2}</a>`).join(" · ")}</p>` : ""}
      ${x.chk ? `<div class="pldchk">${IC("check", 14)} <b>เทียบข้อมูลในระบบ:</b> ${pldLink(x.chk)}</div>` : ""}
      ${(x.issues || []).length ? `<div class="pldis"><b>ประเด็นที่อาจสืบเพิ่ม</b>${x.issues.map((s, i) => `<div class="pldisi"><div><b>${i + 1}.</b> ${pldLink(s.t)}${s.why ? `<div class="muted pldsm">${pldLink(s.why)}</div>` : ""}<div class="pldsm pldrel">${s.team ? `<span class="pldtag">${pldE(s.team)}</span>` : ""}${(s.rel || []).map((r) => pldChipId(r)).join(" ")}</div></div><button class="btn sm" type="button" data-pldn="${pldE(x.id)}" data-pldi="${i}">${IC("send", 14)} สั่งงานพิสูจน์</button></div>`).join("")}</div>` : ""}
      <div class="pldnf2">${T.length ? `<span class="pldok">${IC("check", 14)} สั่งงานแล้ว ${T.map((t) => pldChip(t)).join(" ")}</span>` : '<span class="muted pldsm">ยังไม่มีงานที่สั่งจากข่าวนี้</span>'}<button class="btn o sm" type="button" data-pldn="${pldE(x.id)}">${IC("send", 14)} สั่งงานจากข่าวนี้</button></div></div>`; };
  const cnt = (k) => I.filter(fl[k]).length;
  const KND = { doc: "เอกสาร", sys: "ระบบ", sheet: "ชีต", stm: "statement" };
  return `<div class="card pldnb"><h2>${IC("news", 18)} กระดานข่าวและข้อมูลอัปเดต <small>ตรวจข่าวล่าสุด ${pldE(N.checked ? dTh(N.checked.slice(0, 10)) + " " + N.checked.slice(11) + " น." : "—")}</small><span class="ibxs hx">${infoI((N.note || "AI ค้นข่าวทุกเช้า สรุปด้วยคำของผู้วิเคราะห์ — ข่าวไม่ใช่พยานหลักฐาน ต้องตรวจทานกับต้นฉบับ") + " ; กด สั่งงานพิสูจน์ = เปิดหน้าต่างร่างงาน (AI ช่วยวิเคราะห์ จัดชุด แบ่งงาน และร่างตัวอย่างเอกสาร ครบทุกคอลัมน์ของชีต) แล้วส่งเข้าชีต — คอลัมน์ ที่มาของงาน จะมีชื่อข่าว ลิงก์ รหัสข่าว และวันเวลาที่สั่ง ; งานที่สั่งแล้วแสดงใต้ข่าว (อ่านจากชีต)")}</span></h2>
      ${pldSrcH(N)}<div class="pldcnt">${[["all", "ทั้งหมด"], ["today", "พบวันนี้"], ["7", "7 วัน"], ["open", "ยังไม่สั่งงาน"]].map(([k, l]) => `<button class="pldfc${PLDNF === k ? " on" : ""}" type="button" data-pldnf="${k}">${l} <b>${cnt(k)}</b></button>`).join("")}</div></div>
    ${Object.keys(grp).sort().reverse().map((d) => `<div class="pldday">${pldE(dTh(d))}${d === S.td ? " (วันนี้)" : ""} · ${grp[d].length} ข่าว</div>${grp[d].map(card).join("")}`).join("") || '<div class="card"><p class="muted">ไม่มีข่าวตามตัวกรอง</p></div>'}
    <div class="card"><h2>${IC("clock", 18)} อัปเดตข้อมูลในระบบ / ชีต</h2>${U.length || chg.length ? `<ul class="pldchg">${U.map((u) => `<li><span class="pldtag">${pldE(KND[u.kind] || u.kind || "")}</span> ${pldE(dTh(u.date))} — ${pldLink(u.s)}</li>`).join("")}${chg.map((c) => `<li><span class="pldtag">ชีต</span> ${pldLink(c.s)}</li>`).join("")}</ul>` : '<p class="muted">—</p>'}</div>`;
}

const pldTitles = (q) => { const h = (pldHeads().find((x) => x.k === "task") || {}).h; return q.tasks.map((t) => (h && t.v[h]) || "(ไม่มีชื่องาน)"); };
function pldPendH() {
  const Q = pldPend();
  return `<div class="card"><h2>${IC("send", 18)} งานที่สั่งจากเว็บ ยังไม่อยู่ในชีต <small>${Q.length} ชุด</small><span class="ibxs hx">${infoI("เก็บในเบราว์เซอร์เครื่องนี้เท่านั้น — เกิดเมื่อยังไม่ได้ตั้งค่าสคริปต์เขียนชีต หรือส่งไม่สำเร็จ ; กด ส่งเข้าชีต อีกครั้ง หรือ คัดลอกแถว แล้ววางต่อท้ายตารางในชีตเอง (คอลัมน์ตรงกับชีต)")}</span></h2>
    ${Q.length ? Q.map((q, i) => `<div class="pldpq"><div><b>${q.tasks.length} งาน</b> — ${pldE(pldTitles(q).join(" / "))}<div class="pldsm muted">${pldE(q.src)} · บันทึก ${pldE(q.at)}${q.err ? ` · <span style="color:#C62828">ส่งไม่สำเร็จ: ${pldE(q.err)}</span>` : ""}</div></div>
      <span class="pldpqb"><button class="btn sm" type="button" data-pldq="send" data-pldqi="${i}">${IC("send", 14)} ส่งเข้าชีต</button><button class="btn o sm" type="button" data-pldq="tsv" data-pldqi="${i}">คัดลอกแถว</button><button class="btn o sm" type="button" data-pldq="edit" data-pldqi="${i}">แก้ไข</button><button class="ibx" type="button" data-pldq="del" data-pldqi="${i}" title="ลบ">${IC("trash", 15)}</button></span></div>`).join("") : '<p class="muted">ไม่มี</p>'}</div>`;
}
async function pldPendAct(a, i) {
  const Q = pldPend(), q = Q[i]; if (!q) return;
  if (a === "del") { if (!confirm("ลบงานชุดนี้ออกจากเครื่องนี้? (ยังไม่อยู่ในชีต)")) return; Q.splice(i, 1); pldLS("cib_pldpend", Q); if (!Q.length) PLDV = "plan"; return pPlan(true); }
  if (a === "tsv") return pldCopy(pldTsv(q), `คัดลอก ${q.tasks.length} แถวแล้ว — วางที่ช่องแรกของแถวว่างต่อจากงานสุดท้ายในชีต`);
  if (a === "edit") { Q.splice(i, 1); pldLS("cib_pldpend", Q); return pldAdd({ kind: "pend", q }); }
  if (a === "send") {
    try { const o = await pldSend(q); Q.splice(i, 1); pldLS("cib_pldpend", Q); toast(`ส่งเข้าชีตแล้ว ${o.ids.join(", ")}`); if (!Q.length) PLDV = "plan"; PLDLIVE = 0; pldLive(); pPlan(true); }
    catch (e) { q.err = e.message; pldLS("cib_pldpend", Q); toast("ส่งไม่สำเร็จ: " + e.message); pPlan(true); }
  }
}
function pldCopy(t, msg) { if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast(msg), () => download("แถวงานสำหรับวางในชีต.tsv", t, "text/plain")); else download("แถวงานสำหรับวางในชีต.tsv", t, "text/plain"); }
function pldTsv(q) {
  const H = pldHeads(), W = Math.max(...H.map((x) => x.i)) + 1, st = pldNow();
  let n = Math.max(0, ...((PLD && PLD.plan.tasks) || []).map((t) => +String(t.id).replace(/\D/g, "") || 0));
  const qt = (s) => { s = String(s == null ? "" : s); return /[\t\n"]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return q.tasks.map((t) => { n += 1; const R = Array(W).fill("");
    H.forEach((x) => { R[x.i] = x.k === "id" ? "T" + String(n).padStart(2, "0") : x.k === "src" ? qt(`${q.src} ; คัดลอกจากเว็บแอพ ${st}`) : x.k === "doc" ? qt(t.doc ? [t.doc.label, t.doc.body].filter(Boolean).join("\n") : "") : x.k === "start" || x.k === "due" ? pldBE(t.v[x.h]) : qt(t.v[x.h]); });
    return R.join("\t"); }).join("\n");
}
async function pldSend(q) {
  const W = pldWs();
  if (!W.token) throw new Error("เว็บนี้ยังไม่มีโทเคนสคริปต์เขียนชีต (ผู้ดูแลต้องสร้างไฟล์ติดตั้งและ build ใหม่)");
  if (!/^https:\/\/script\.google\.com\//.test(W.url)) throw new Error("ยังไม่ได้ตั้งค่า URL สคริปต์เขียนชีต (ปุ่ม ƒ บนหัวหน้า)");
  const H = pldHeads();
  const tasks = q.tasks.map((t) => { const cells = {}; H.forEach((x) => { if (["id", "src", "doc"].includes(x.k)) return; const v = t.v[x.h]; if (v != null && String(v).trim()) cells[x.h] = String(v).trim(); });
    return { cells, doc: t.doc && (t.doc.label || t.doc.body) ? { label: t.doc.label || "", body: t.doc.body || "" } : null }; });
  let r; try { r = await fetch(W.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ token: W.token, action: "addTasks", src: q.src, tasks }), redirect: "follow" }); }
  catch (e) { throw new Error("เชื่อมต่อสคริปต์ไม่ได้ (เครือข่าย / URL)"); }
  const o = await r.json().catch(() => null);
  if (!o || !o.ok) throw new Error((o && o.err) || `HTTP ${r.status}`);
  return o;
}
function pldWsCfg() {
  const W = pldWs(), own = pldLS("cib_pldws") || "";
  openModal(`<div class="pldm"><h2>${IC("fx", 18)} สคริปต์เขียนงานเข้าชีต <button class="ibx" type="button" onclick="closeModal()" title="ปิด">✕</button></h2>
    <p>โทเคน: <b>${W.token ? "มีแล้ว (ในข้อมูลเข้ารหัสของเว็บ)" : "ยังไม่มี"}</b> · URL: <b>${W.url ? (own ? "ตั้งในเครื่องนี้" : "ตั้งจากผู้ดูแลเว็บ") : "ยังไม่ตั้ง"}</b></p>
    <label class="pldlab">URL เว็บแอป Apps Script (ลงท้าย /exec)<input id="pldwU" type="url" value="${pldE(W.url)}" placeholder="https://script.google.com/macros/s/…/exec"></label>
    <div class="pldab"><button id="pldwS" class="btn sm" type="button">บันทึกในเครื่องนี้</button><button id="pldwT" class="btn o sm" type="button">ทดสอบการเชื่อมต่อ</button>${own ? '<button id="pldwC" class="btn o sm" type="button">ล้างค่าในเครื่อง</button>' : ""}<span id="pldwM" class="pldsm muted"></span></div>
    <details class="pldsm"><summary>วิธีติดตั้ง (ผู้ดูแลชีตทำครั้งเดียว ด้วยบัญชี Google ที่แก้ไขชีตได้)</summary><ol><li>เปิดชีตแผนสั่งการ › ส่วนขยาย › Apps Script › วางโค้ดจากไฟล์ติดตั้งที่ผู้ดูแลเว็บให้ (มีรหัสชีตและค่าตรวจโทเคนแล้ว) › บันทึก › เรียกใช้ setup › อนุญาตสิทธิ์</li><li>ทำให้ใช้งานได้ › การทำให้ใช้งานได้รายการใหม่ › เว็บแอป › ดำเนินการในฐานะ: ฉัน › ผู้ที่มีสิทธิ์เข้าถึง: ทุกคน</li><li>คัดลอก URL เว็บแอป มาวางที่ช่องด้านบน (หรือส่งให้ผู้ดูแลเว็บใส่ให้ทุกเครื่อง)</li></ol><p>สคริปต์ทำได้: อ่านงาน / เพิ่มงาน / แก้ช่องของงาน / ลบงาน (ย้ายไปแท็บ _ลบแล้ว) / ส่งข้อความ-ลิงก์-ไฟล์ (เข้าโฟลเดอร์ Drive ของงาน + แท็บ ส่งงาน) / เพิ่ม-แก้-ลบประเด็น — ทุกการเขียนบันทึกชื่อผู้ทำและเวลาในคอลัมน์ อัปเดตล่าสุด</p></details></div>`, "wide");
  const msg = (t) => ($("#pldwM").textContent = t);
  $("#pldwS").onclick = () => { const u = $("#pldwU").value.trim(); if (u && !/^https:\/\/script\.google\.com\/.+\/exec$/.test(u)) return msg("URL ต้องขึ้นต้น https://script.google.com/ และลงท้าย /exec"); pldLS("cib_pldws", u || null); msg("บันทึกแล้ว"); };
  if ($("#pldwC")) $("#pldwC").onclick = () => { pldLS("cib_pldws", null); closeModal(); pldWsCfg(); };
  $("#pldwT").onclick = async () => {
    const u = $("#pldwU").value.trim(); if (!W.token) return msg("เว็บนี้ยังไม่มีโทเคน"); msg("กำลังทดสอบ…");
    try { const r = await fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ token: W.token, action: "ping" }), redirect: "follow" }); const o = await r.json();
      msg(o.ok ? `เชื่อมต่อได้ — แท็บ ${o.sheet} · ${o.heads.length} คอลัมน์ · งานล่าสุด ${o.last}${o.src ? " · มีคอลัมน์ที่มาของงานแล้ว" : " · จะเพิ่มคอลัมน์ที่มาของงานเมื่อส่งงานแรก"}` : "ไม่สำเร็จ: " + o.err); }
    catch (e) { msg("เชื่อมต่อไม่ได้ — ตรวจ URL / การทำให้ใช้งานได้ (ผู้ที่มีสิทธิ์เข้าถึง: ทุกคน)"); }
  };
}

/* หน้าต่างสั่งงานพิสูจน์ : A = {src, q (คำสั่ง), tasks: [{v: {หัวคอลัมน์: ค่า}, doc: {label, body}}], an (ผลวิเคราะห์ AI)} */
function pldSrcTxt(s, by) {
  let t = s.kind === "news" ? `ข่าว ${s.item.outlet || ""} ${s.item.dtx ? "" : dTh(s.item.date || s.item.found)} «${s.item.title}» ${s.item.url || ""} [${s.item.id}]${s.issue ? " ; ประเด็น: " + s.issue.t : ""}`
    : s.kind === "pend" ? s.q.src.replace(/ ; ผู้สั่ง: .*$/, "") : "เพิ่มจากเว็บแอพ (หน้า ติดตามแผนรายวัน)";
  t = t.replace(/\s+/g, " ").trim();
  return by ? `${t} ; ผู้สั่ง: ${by}` : t;
}
function pldBlank(s) {
  const H = pldHeads(), v = {}, T = (PLD && PLD.plan.tasks) || [], hk = (k) => (H.find((x) => x.k === k) || {}).h;
  const d = new Date(), iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (hk("start")) v[hk("start")] = iso(d);
  if (hk("due")) v[hk("due")] = iso(new Date(d.getTime() + 3 * 864e5));
  if (hk("status")) v[hk("status")] = "รอดำเนินการ";
  if (hk("link")) v[hk("link")] = "[รอสร้างโฟลเดอร์]";
  if (s && s.issue) {
    if (hk("task")) v[hk("task")] = s.issue.t.slice(0, 160);
    if (hk("purpose") && s.issue.why) v[hk("purpose")] = s.issue.why;
    const tm = s.issue.team && [...new Set(T.map((t) => t.team))].find((x) => x.startsWith(s.issue.team));
    if (tm && hk("team")) { v[hk("team")] = tm; const ow = T.find((t) => t.team === tm); if (ow && hk("owner")) v[hk("owner")] = ow.owner; }
    if (hk("note") && (s.issue.rel || []).length) v[hk("note")] = "เกี่ยวข้องกับงาน " + s.issue.rel.join(", ");
  }
  return { v, doc: { label: "", body: "" } };
}
function pldAdd(s) {
  if (!PLD) PLD = pldCalc(JSON.parse(JSON.stringify(DB.plan)));
  const dr = pldLS("cib_pldraft");                                        // ร่างค้าง (หน้าต่างถูกปิดโดยไม่ได้ส่ง / เก็บ)
  if (s.kind !== "pend" && dr && dr.tasks && dr.tasks.length) { if (confirm(`มีงานที่ร่างค้างไว้ ${dr.tasks.length} งาน (${dr.at}) — เปิดร่างนั้นต่อหรือไม่?
(ยกเลิก = เริ่มใหม่ และลบร่างเดิม)`)) s = { kind: "pend", q: dr }; }
  pldLS("cib_pldraft", null);
  const H = pldHeads(), T = PLD.plan.tasks, by0 = pldLS("cib_pldby") || "";
  const A = s.kind === "pend" ? { src: s, srcT: s.q.src, q: s.q.q || "", tasks: s.q.tasks, an: s.q.an || "" }
    : { src: s, srcT: pldSrcTxt(s, by0), q: s.kind === "news" ? (s.issue ? `พิสูจน์ประเด็น: ${s.issue.t}${s.issue.why ? "\nเหตุผล: " + s.issue.why : ""}` : `วิเคราะห์ข่าวนี้ว่ามีประเด็นใดต้องพิสูจน์เพิ่ม แล้วแบ่งงานตามชุดปฏิบัติ`) : "", tasks: [pldBlank(s)], an: "" };
  const uniq = (f) => [...new Set(T.map(f).filter(Boolean))];
  const DL = { phase: uniq((t) => t.phase), type: uniq((t) => t.type), team: uniq((t) => t.team), owner: uniq((t) => t.owner) };
  const W = pldWs(), wsOk = !!(W.token && W.url);
  const sel = (o, v) => o.map((x) => `<option${x === v ? " selected" : ""}>${pldE(x)}</option>`).join("");
  const fld = (t, j, x) => {
    const v = t.v[x.h] == null ? "" : t.v[x.h], a = `data-j="${j}" data-h="${pldE(x.h)}"`, lab = `<span>${pldE(x.h)}</span>`;
    if (x.k === "doc") return `<label class="pldlab pldwide">${lab}<input ${a.replace("data-h", "data-dl")} placeholder="ชื่อเอกสาร เช่น [หนังสือภายนอก] เอกสารที่ … : ขอ …" value="${pldE(t.doc.label)}"><textarea data-j="${j}" data-db rows="9" placeholder="ร่างเอกสารฉบับเต็ม (ส่งเข้าชีตแล้วสคริปต์สร้างเป็น Google Docs และใส่ลิงก์ในคอลัมน์นี้)">${pldE(t.doc.body)}</textarea></label>`;
    if (x.k === "status") return `<label class="pldlab">${lab}<select ${a}>${sel(PLD_ORD, v || "รอดำเนินการ")}</select></label>`;
    if (x.k === "prio") return `<label class="pldlab">${lab}<select ${a}><option></option>${sel(["ด่วนมาก", "ด่วน", "ปกติ"], v)}</select></label>`;
    if (x.k === "start" || x.k === "due") return `<label class="pldlab">${lab}<input type="date" ${a} value="${pldE(v)}"></label>`;
    if (DL[x.k]) return `<label class="pldlab">${lab}<input ${a} list="pldDL_${x.k}" value="${pldE(v)}"></label>`;
    if (["task", "ev", "link"].includes(x.k)) return `<label class="pldlab${x.k === "task" ? " pldwide" : ""}">${lab}<input ${a} value="${pldE(v)}"></label>`;
    return `<label class="pldlab pldwide">${lab}<textarea ${a} rows="${x.k === "detail" ? 4 : 2}">${pldE(v)}</textarea></label>`;
  };
  const card = (t, j) => `<div class="pldtc"><div class="pldtch"><b>งานที่ ${j + 1}</b><span class="muted pldsm">ลำดับที่ (T…) สคริปต์ใส่ให้ตอนส่งเข้าชีต</span><button class="ibx" type="button" data-pldx="${j}" title="ลบงานนี้">${IC("trash", 15)}</button></div>
      <div class="pldtg">${H.filter((x) => x.k !== "id" && x.k !== "src").map((x) => fld(t, j, x)).join("")}</div></div>`;
  const read = () => {
    $$("#pldaT [data-j]").forEach((el) => { const t = A.tasks[+el.dataset.j]; if (!t) return; if (el.dataset.dl != null) t.doc.label = el.value; else if (el.dataset.db != null) t.doc.body = el.value; else t.v[el.dataset.h] = el.value; });
    A.q = $("#pldaQ").value; const by = $("#pldaBy").value.trim(); pldLS("cib_pldby", by || null);
    A.srcT = $("#pldaSrc").value.replace(/\s+/g, " ").trim();
    if (by && !/ผู้สั่ง:/.test(A.srcT)) A.srcT += ` ; ผู้สั่ง: ${by}`; else if (by) A.srcT = A.srcT.replace(/ผู้สั่ง: .*$/, "ผู้สั่ง: " + by);
  };
  const paint = () => {
    $("#pldaT").innerHTML = A.tasks.map(card).join("") || '<p class="muted">ยังไม่มีงาน — กดให้ AI ร่าง หรือเพิ่มงานเปล่า</p>';
    $("#pldaAn").innerHTML = A.an ? `<div class="pldfi"><b>${IC("bulb", 15)} AI วิเคราะห์</b><p>${pldLink(A.an)}</p><p class="muted pldsm">ร่างโดย AI — ตรวจทาน / แก้ทุกช่องก่อนส่ง</p></div>` : "";
    $("#pldaSend").textContent = `ส่งเข้าชีต (${A.tasks.length} งาน)`;
  };
  openModal(`<div class="pldm pldam"><h2>${IC("send", 18)} สั่งงานพิสูจน์ <button class="ibx" type="button" data-pldclose title="ปิด">✕</button></h2>
    ${Object.entries(DL).map(([k, o]) => `<datalist id="pldDL_${k}">${o.map((x) => `<option value="${pldE(x)}">`).join("")}</datalist>`).join("")}
    ${s.kind === "news" ? `<div class="pldchk">${IC("news", 14)} <b>${pldE(s.item.title)}</b> <span class="muted pldsm">${pldE(s.item.outlet || "")}</span>${s.issue ? `<div class="pldsm">ประเด็น: ${pldLink(s.issue.t)}</div>` : ""}</div>` : ""}
    <div class="pldsrcb"><label class="pldlab pldwide"><span>ที่มาของงาน (บันทึกลงคอลัมน์ ที่มาของงาน ในชีต พร้อมวันเวลาที่สั่ง)</span><textarea id="pldaSrc" rows="2">${pldE(A.srcT)}</textarea></label><label class="pldlab"><span>ผู้สั่งงาน</span><input id="pldaBy" value="${pldE(by0)}" placeholder="ชื่อ / ตำแหน่ง (จำในเครื่องนี้)"></label></div>
    <label class="pldlab pldwide"><span>สิ่งที่ต้องการพิสูจน์ / คำสั่งถึง AI</span><textarea id="pldaQ" rows="3" placeholder="เช่น ตรวจว่าค่ากล้องมองกลางคืนตรงกับรายการจ่ายใดในบัญชีมูลนิธิ แบ่งงานให้ชุดการเงินและชุดสอบปากคำ">${pldE(A.q)}</textarea></label>
    <div class="pldab"><button id="pldaAI" class="btn sm" type="button">${IC("bulb", 15)} ให้ AI วิเคราะห์ จัดชุด แบ่งงาน</button><button id="pldaNew" class="btn o sm" type="button">＋ เพิ่มงานเปล่า</button><span id="pldaMsg" class="muted pldsm">${window.aiCore && aiCore.ready() ? "" : "ผู้ช่วย AI ยังไม่ได้ตั้งค่าในเครื่องนี้ — กรอกเองได้"}</span></div>
    <div id="pldaAn"></div><div id="pldaT"></div>
    <div class="pldaf"><button id="pldaSend" class="btn" type="button"></button><button id="pldaTsv" class="btn o sm" type="button">คัดลอกแถวสำหรับวางในชีต</button><button id="pldaSave" class="btn o sm" type="button">เก็บไว้ส่งภายหลัง</button>
      <span class="muted pldsm">${wsOk ? "ส่งตรงเข้าชีตผ่านสคริปต์ที่ติดตั้งแล้ว" : "ยังไม่ได้ตั้งค่าสคริปต์เขียนชีต — กดส่งแล้วจะเก็บไว้ในเครื่อง (รอส่ง) หรือคัดลอกแถวไปวางเอง"}</span></div></div>`, "wide");
  paint();
  const box = $("#modalBox"), msg = (t) => ($("#pldaMsg").textContent = t);
  const pack = () => ({ at: pldNow(), src: A.srcT, q: A.q, an: A.an, tasks: A.tasks });
  let dt = 0;
  const keep = (err) => { clearTimeout(dt); const Q = pldPend(); Q.unshift(Object.assign(pack(), err ? { err } : {})); pldLS("cib_pldpend", Q); pldLS("cib_pldraft", null); };
  box.oninput = box.onchange = () => { clearTimeout(dt); dt = setTimeout(() => { if (!$("#modal").hidden && $("#pldaQ")) { read(); pldLS("cib_pldraft", pack()); } }, 400); };
  box.onclick = async (e) => {
    const b = e.target.closest("button,[data-pldt]"); if (!b) return;
    if (b.dataset.pldt) { e.preventDefault(); return; }
    if (b.dataset.pldclose != null) { read(); const dirty = A.tasks.some((t) => Object.values(t.v).some((x) => x && !/^\d{4}-\d{2}-\d{2}$|^รอดำเนินการ$|^\[รอสร้างโฟลเดอร์\]$/.test(x)) || t.doc.body);
      if (dirty && !confirm("ปิดหน้าต่าง? งานที่ร่างไว้จะหาย (กด เก็บไว้ส่งภายหลัง เพื่อเก็บ)")) return; pldLS("cib_pldraft", null); return closeModal(); }
    if (b.dataset.pldx != null) { read(); A.tasks.splice(+b.dataset.pldx, 1); return paint(); }
    if (b.id === "pldaNew") { read(); A.tasks.push(pldBlank(null)); return paint(); }
    if (b.id === "pldaTsv") { read(); if (!A.tasks.length) return; return pldCopy(pldTsv(pack()), `คัดลอก ${A.tasks.length} แถวแล้ว — วางที่ช่องแรกของแถวว่างต่อจากงานสุดท้ายในชีต`); }
    if (b.id === "pldaSave") { read(); if (!A.tasks.length) return; keep(); closeModal(); toast("เก็บไว้ในเครื่องแล้ว (แท็บ รอส่งเข้าชีต)"); return TAB === "plan" && pPlan(true); }
    if (b.id === "pldaSend") {
      read(); const ht = (pldHeads().find((x) => x.k === "task") || {}).h;
      if (!A.tasks.length) return msg("ยังไม่มีงาน"); if (ht && A.tasks.some((t) => !String(t.v[ht] || "").trim())) return msg("ทุกงานต้องมีช่อง สิ่งที่ต้องดำเนินการ");
      if (!A.srcT) return msg("ต้องระบุที่มาของงาน");
      const W2 = pldWs(); if (!(W2.token && W2.url)) { keep("ยังไม่ได้ตั้งค่าสคริปต์เขียนชีต"); closeModal(); toast("ยังไม่ได้ตั้งค่าสคริปต์ — เก็บไว้ในเครื่อง (แท็บ รอส่งเข้าชีต)"); PLDV = "pend"; return TAB === "plan" && pPlan(true); }
      b.disabled = true; msg("กำลังส่งเข้าชีต…");
      try { const o = await pldSend(pack()); clearTimeout(dt); pldLS("cib_pldraft", null); closeModal(); toast(`ส่งเข้าชีตแล้ว ${o.ids.join(", ")}${o.docs && o.docs.length ? ` + เอกสารตัวอย่าง ${o.docs.length} ฉบับ` : ""}`); PLDLIVE = 0; pldLive(); if (TAB === "plan") pPlan(true); }
      catch (err) { b.disabled = false; msg("ส่งไม่สำเร็จ: " + err.message); if (confirm(`ส่งไม่สำเร็จ (${err.message}) — เก็บไว้ในเครื่องเพื่อส่งภายหลัง?`)) { keep(err.message); closeModal(); PLDV = "pend"; if (TAB === "plan") pPlan(true); } }
      return;
    }
    if (b.id === "pldaAI") {
      read(); if (!window.aiCore || !aiCore.ready()) return msg("ยังไม่ได้ตั้งค่าผู้ช่วย AI ในเครื่องนี้ (เมนู ผู้ช่วย AI › ตั้งค่า)");
      b.disabled = true; msg("AI กำลังวิเคราะห์และร่างงาน… (ราว 30–90 วินาที)");
      try { const o = await pldAI(A, H, s); A.an = o.analysis || ""; const nt = (o.tasks || []).map((x) => pldFromAI(x, H)).filter(Boolean);
        if (!nt.length) throw new Error("AI ไม่ได้ร่างงาน"); const blank = A.tasks.length === 1 && !A.tasks[0].doc.body && !(A.tasks[0].v[(H.find((x) => x.k === "detail") || {}).h]);
        A.tasks = blank ? nt : A.tasks.concat(nt); paint(); pldLS("cib_pldraft", pack()); msg(`AI ร่าง ${nt.length} งาน — ตรวจทานทุกช่องก่อนส่ง`); }
      catch (err) { msg("AI ไม่สำเร็จ: " + err.message); }
      b.disabled = false;
    }
  };
}
function pldEx(t, H) { const o = {}; H.forEach((x) => { if (x.k === "id" || x.k === "src") return; if (x.k === "doc") { const v = (t.x || []).find(([h]) => h === x.h); o.doc = { label: v ? v[1] : "" }; return; } o[x.k || x.h] = x.k ? t[x.k] : ((t.x || []).find(([h]) => h === x.h) || [])[1] || ""; }); return o; }
function pldFromAI(o, H) {
  if (!o || typeof o !== "object") return null;
  const v = {}; H.forEach((x) => { if (x.k === "id" || x.k === "src" || x.k === "doc") return; const val = x.k ? o[x.k] : o[x.h] != null ? o[x.h] : (o.extra || {})[x.h]; if (val != null) v[x.h] = Array.isArray(val) ? val.join("\n") : String(val); });
  const d = o.doc || {}; return { v, doc: { label: String(d.label || ""), body: String(d.body || "") } };
}
async function pldAI(A, H, s) {
  const S = PLD, T = S.plan.tasks, uniq = (f) => [...new Set(T.map(f).filter(Boolean))];
  const cols = H.filter((x) => x.k !== "id" && x.k !== "src").map((x) => `- "${x.k || x.h}" = คอลัมน์ "${x.h}"${PLD_HINT[x.k] ? " : " + PLD_HINT[x.k] : ""}`).join("\n");
  const ctx = [`วันนี้ ${pldBE(S.td)} (ค.ศ. ${S.td})`, `ชื่อแผน: ${S.plan.title}`, S.plan.sub ? `ข้อหา / ขอบเขต: ${S.plan.sub}` : "",
    `ชุดปฏิบัติที่มี:\n${uniq((t) => t.team).map((x) => "- " + x + " — ผู้รับผิดชอบ: " + uniq((t) => (t.team === x ? t.owner : "")).join(" / ")).join("\n")}`,
    `ระยะที่มี: ${uniq((t) => t.phase).join(" | ")}`, `ประเภทที่มี: ${uniq((t) => t.type).join(" | ")}`,
    `งานเดิมในชีต (รหัส | ชุด | งาน | สถานะ | วันส่ง | รหัสหลักฐาน):\n${T.map((t) => [t.id, t.team.split(":")[0], t.task, t.status, t.due, t.ev].join(" | ")).join("\n")}`,
    (S.law || []).length ? `องค์ประกอบความผิดในชีต:\n${S.law.map((x) => `- ${x.off} (${x.sec}): ${x.el} — งาน ${x.tasks.join(",")}`).join("\n")}` : "",
    `ตัวอย่างงานเดิม 2 แถว (รูปแบบการเขียนของแต่ละคอลัมน์):\n${JSON.stringify(T.slice(0, 2).map((t) => pldEx(t, H)))}`,
    DB.plan.brief ? `สรุปประจำวันล่าสุด: ${DB.plan.brief.headline}` : ""].filter(Boolean).join("\n\n");
  const src = s.kind === "news" ? `ข่าวที่เป็นที่มาของงาน (สรุปโดยผู้วิเคราะห์):\n${JSON.stringify({ id: s.item.id, outlet: s.item.outlet, date: s.item.dtx || s.item.date, title: s.item.title, url: s.item.url, sum: s.item.sum, chk: s.item.chk, issues: s.item.issues })}` : `ที่มาของงาน: ${A.srcT}`;
  const sys = `คุณเป็นผู้ช่วยวางแผนงานสืบสวนสอบสวนของทีมพนักงานสอบสวน ทำหน้าที่ร่าง "งานพิสูจน์" ใหม่ลงตารางแผนสั่งการของทีม (Google Sheet) ให้ครบทุกคอลัมน์ เขียนภาษาไทยแบบราชการ กระชับ รูปแบบเดียวกับงานเดิม
กติกา:
1) แตกเป็น 1–4 งานตามชุดปฏิบัติที่เหมาะสม (team ใช้ข้อความเต็มจากรายชื่อชุดที่มี ; owner ใช้ผู้รับผิดชอบของชุดนั้น) — 1 งานต่อ 1 ชุดปฏิบัติ ต่อ 1 ผลลัพธ์ที่ส่งมอบ
2) ห้ามซ้ำงานเดิม: ถ้างานเดิมครอบคลุมบางส่วน ให้เขียนเป็นงานต่อยอด และอ้างรหัสงานเดิมในรายละเอียด / หมายเหตุ (เช่น "ต่อจาก T03") ; งานที่ต้องรอผลงานอื่นให้เขียนในหมายเหตุว่า "รอ Txx"
3) start = วันนี้ ; due = ภายใน 2–7 วันตามความเร่งด่วน ; วันที่รูปแบบ YYYY-MM-DD (ค.ศ.) ; status = "รอดำเนินการ" ; prio = "ด่วนมาก" | "ด่วน" | "ปกติ" ; ev = รหัสหลักฐานรูปแบบเดียวกับงานเดิม ไม่ซ้ำรหัสเดิม ; link = "[รอสร้างโฟลเดอร์]"
4) doc = ตัวอย่างเอกสารของงาน: label รูปแบบเดียวกับงานเดิม (เช่น "[หนังสือภายนอก] …" / "[ประเด็นสอบ] …" / "[บันทึก] …") ; body = ร่างเอกสารฉบับเต็มพร้อมใช้ — หนังสือขอข้อมูล: ที่ / วันที่ / เรื่อง / เรียน / อ้างถึง / ข้อความ / รายการเอกสารที่ขอเป็นข้อ / ช่วงวันที่ / ผู้ประสานงาน ; ประเด็นสอบปากคำ: คำถามเรียงข้อ ; บันทึก: หัวข้อและขั้นตอน — ใช้ ……… แทนข้อมูลที่ไม่ทราบ (เลขหนังสือ ชื่อผู้ลงนาม)
5) ห้ามสรุปว่าบุคคลใดกระทำผิดหรือมีบทบาทเกินข้อมูล ; ข้อมูลจากข่าวต้องกำกับ "(ตามข่าว)" ; ห้ามใส่เลขประจำตัวประชาชน เบอร์โทรศัพท์ ที่อยู่ ; ฐานกฎหมายอ้างตามที่มีในชีต และระบุในหมายเหตุว่าให้พนักงานสอบสวนตรวจทาน
6) analysis = วิเคราะห์ 2–4 ประโยค: ประเด็นนี้เกี่ยวกับองค์ประกอบความผิด / งานเดิมใด และเหตุผลที่แบ่งงานแบบนี้
ตอบเป็น JSON อย่างเดียว ไม่มีข้อความอื่น รูปแบบ: {"analysis": "...", "tasks": [{"<คีย์คอลัมน์>": "...", "doc": {"label": "...", "body": "..."}}]}
คีย์คอลัมน์ของชีต:
${cols}`;
  const r = await aiCore.post({ system: sys, messages: [{ role: "user", content: `${ctx}\n\n${src}\n\nคำสั่ง / สิ่งที่ต้องการพิสูจน์:\n${A.q || "(ไม่ระบุ — วิเคราะห์จากที่มาของงาน)"}` }], max_tokens: 14000 });
  const txt = (r.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
  const a = txt.indexOf("{"), b = txt.lastIndexOf("}"); if (a < 0 || b < a) throw new Error("AI ไม่ได้ตอบเป็นรูปแบบที่อ่านได้");
  return JSON.parse(txt.slice(a, b + 1));
}

(() => {                                                                 // สไตล์ของหน้านี้ (ไม่แก้ shell.css)
  const s = document.createElement("style");
  s.textContent = `.pld{display:grid;gap:12px}.pldt1{font-weight:700;margin:2px 0}.pldt2{margin:0 0 6px;font-size:13px}
.pldbar{display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--line,#e3e7ee);margin:8px 0}.pldbar i{display:block}
.pldcnt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.pldpct{margin-right:6px}.pldsrcl{margin-left:auto;font-size:12px}
.pldb h3{margin:12px 0 4px;font-size:15px}.pldhl{font-size:16px;font-weight:700;margin:4px 0 8px}.pldf{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}
.pldfi{border:1px solid var(--line,#e3e7ee);border-left:4px solid #FFD403;border-radius:8px;padding:8px 10px}.pldfh{display:flex;gap:6px;align-items:center;margin-bottom:2px}.pldfi ol,.pldb ol,.pldb ul{margin:4px 0 0 18px;padding:0}.pldfi p{margin:2px 0}
.pldsrc{font-size:12px;margin-top:10px}.pldqs{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.pldq{border-top:4px solid var(--c);padding:10px}.pldq h3{margin:0 0 6px;font-size:14px;display:flex;justify-content:space-between}.pldq h3 b{color:var(--c)}
.pldqi{display:grid;grid-template-columns:auto 1fr;gap:2px 6px;padding:5px 0;border-top:1px dashed var(--line,#e3e7ee);cursor:pointer;font-size:13px}.pldqi small{grid-column:2;color:var(--mut,#6b7280)}
.pldc{display:inline-flex;gap:4px;align-items:center;border:0;border-radius:6px;padding:1px 7px;background:var(--c,#607D8B);color:#fff;font:700 12px/1.6 inherit;cursor:pointer;white-space:nowrap}.pldc span{font-weight:400}
.pldst{display:inline-block;border-radius:10px;padding:1px 8px;font-size:12px;border:1px solid var(--c);color:var(--c);white-space:nowrap;background:color-mix(in srgb,var(--c) 10%,transparent)}
.pldsm{font-size:12px}.pldl{font-weight:700}.pldchg{margin:4px 0 0 18px;padding:0}
.pldg{--pldgw:min(340px,42%);position:relative;font-size:12px;overflow-x:auto}.pldgx{position:relative;height:18px;margin-left:var(--pldgw);border-bottom:1px solid var(--line,#e3e7ee)}
.pldgx span{position:absolute;text-align:center;color:var(--mut,#6b7280)}.pldgp{font-weight:700;margin:8px 0 2px;color:#00264D}
.pldgr{display:flex;align-items:center;min-height:22px;cursor:pointer}.pldgr:hover{background:color-mix(in srgb,#FFD403 18%,transparent)}
.pldgl{flex:0 0 var(--pldgw);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:6px}.pldgt{position:relative;flex:1;height:14px}
.pldgt i{position:absolute;top:2px;height:10px;border-radius:5px;background:var(--c)}.pldgn{position:absolute;top:0;bottom:0;width:2px;background:#C62828;opacity:.7;pointer-events:none}
.pldlt{width:100%;border-collapse:collapse;font-size:13px}.pldlt th,.pldlt td{border-bottom:1px solid var(--line,#e3e7ee);padding:5px 6px;text-align:left;vertical-align:top}
.pldmini{height:6px;border-radius:3px;background:var(--line,#e3e7ee);overflow:hidden;width:80px}.pldmini i{display:block;height:100%;background:#2E7D32}
.pldbk{margin-top:10px}.pldm h2{display:flex;gap:8px;align-items:center}.pldm h2 .ibx{margin-left:auto}.pldkv{width:100%;border-collapse:collapse;font-size:14px}
.pldkv th{width:30%;text-align:left;vertical-align:top;padding:5px 8px 5px 0;color:var(--mut,#6b7280);font-weight:600}.pldkv td{padding:5px 0;border-bottom:1px solid var(--line,#e3e7ee)}
.pldvs{display:flex;gap:4px;flex-wrap:wrap;margin:2px 0 8px}.pldvs button{border:1px solid var(--line,#d6dbe3);background:transparent;border-radius:8px;padding:5px 12px;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;gap:6px;align-items:center;color:inherit}
.pldvs button.on{background:#FFD403;border-color:#FFD403;color:#00264D;font-weight:700}.pldvs b{background:#C62828;color:#fff;border-radius:9px;padding:0 6px;font-size:11px}.pldvs .pldvw b{background:#EF6C00}
.pldfc{border:1px solid var(--line,#d6dbe3);background:transparent;border-radius:14px;padding:2px 10px;font:inherit;font-size:13px;cursor:pointer;color:inherit}.pldfc.on{background:#00264D;color:#fff;border-color:#00264D}
.pldday{font-weight:700;color:#00264D;margin:6px 2px -4px;font-size:14px}.pldn h3{margin:4px 0;font-size:16px}.pldn h3 a{color:inherit;text-decoration:none}.pldn h3 a:hover{text-decoration:underline}.pldn p{margin:4px 0}
.pldnh{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.pldno{color:#00264D}.pldnid{margin-left:auto;font-size:11px;color:var(--mut,#6b7280);font-family:monospace}
.pldtag{display:inline-block;border-radius:8px;padding:0 7px;font-size:11px;background:color-mix(in srgb,#00264D 9%,transparent);color:#00264D;white-space:nowrap}
.pldchk{border-left:4px solid #2E7D32;background:color-mix(in srgb,#2E7D32 7%,transparent);padding:6px 10px;border-radius:6px;font-size:13px;margin:6px 0}
.pldis{margin-top:6px;display:grid;gap:6px}.pldisi{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:start;border:1px solid var(--line,#e3e7ee);border-left:4px solid #FFD403;border-radius:8px;padding:6px 10px}
.pldrel{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px}.pldnf2{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:8px;border-top:1px dashed var(--line,#e3e7ee);padding-top:6px}
.pldok{color:#2E7D32;font-size:13px;display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap}.pldsrcx{color:#6A1B9A;margin-top:2px}
.pldpq{display:flex;gap:10px;justify-content:space-between;align-items:center;border-top:1px solid var(--line,#e3e7ee);padding:8px 0;flex-wrap:wrap}.pldpqb{display:flex;gap:4px;flex-wrap:wrap}
.pldam{display:grid;gap:8px}.modal-box .pldlab{display:flex;flex-direction:column;gap:2px;font-size:13px;margin:0}.pldlab>span{color:var(--mut,#6b7280);font-weight:600}
.modal-box .pldlab input,.modal-box .pldlab select,.modal-box .pldlab textarea{width:100%;box-sizing:border-box;font:inherit;font-size:14px;padding:5px 7px;border:1px solid var(--line,#cfd5de);border-radius:6px;margin:0}
.pldsrcb{display:grid;grid-template-columns:1fr 220px;gap:8px}.pldtg{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.pldwide{grid-column:1/-1}
.pldtc{border:1px solid var(--line,#d6dbe3);border-top:4px solid #00264D;border-radius:8px;padding:8px 10px;margin-top:8px}.pldtch{display:flex;gap:8px;align-items:center;margin-bottom:6px}.pldtch .ibx{margin-left:auto}
body:has(.pldam) #vback{display:none !important}.pldab,.pldaf{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.pldaf{position:sticky;bottom:-1px;background:var(--card,#fff);padding:8px 0 2px;border-top:1px solid var(--line,#e3e7ee)}
@media (max-width:640px){.pldg{--pldgw:120px}.pldsrcl{margin-left:0;width:100%}.pldkv th{width:38%}.pldsrcb{grid-template-columns:1fr}.pldisi{grid-template-columns:1fr}}`;
  document.head.appendChild(s);
})();
/* ---------- ศูนย์ประสานงานทีม (ผู้ใช้สั่ง 8 ธ.ค. 69 "ทำงานผ่านเว็บแอพสำหรับชุดทำงานทุกคนเพื่อประสานเรื่องราว ส่งข้อมูล อัปโหลดข้อมูลงานที่ได้รับมอบหมาย
   ได้ทั้งไฟล์ word pdf รูปภาพ หรือลิงก์ … เพิ่มแก้ไข ลบได้จากทั้ง แอพ และ google sheet")
   อ่าน = สคริปต์ CIB plan action list (งาน + ลิงก์ไฟล์ / เอกสารตัวอย่าง + แท็บ ส่งงาน / ประเด็น / รายชื่อ)
   เขียน = updateTask / deleteTask (ย้ายไปแท็บ _ลบแล้ว) / post / upload (Drive โฟลเดอร์ของงาน) / addIssue / updateIssue / deleteIssue
   ห้ามเขียนชื่อบุคคลในไฟล์นี้ — รายชื่อมาจากแท็บ รายชื่อ ของชีตตอนใช้งาน */
let HUB = null, HUBST = 0, HUBT = "", HUBV = "feed", HUBQ = "";   // HUBST 0 ยังไม่อ่าน / 1 กำลังอ่าน / 2 ได้ / 3 ไม่ได้ ; HUBT งานที่เลือก ; HUBV feed | mine | iss
const HUB_MAXB = 20 * 1024 * 1024, HUB_BAD = /\.(exe|bat|cmd|com|scr|js|vbs|ps1|msi|jar|apk|dll|lnk|hta)$/i;
const hubBy = () => pldLS("cib_pldby") || "";
async function hubCall(action, o) {
  const W = pldWs();
  if (!W.token) throw new Error("เว็บนี้ยังไม่มีโทเคนสคริปต์ (ผู้ดูแลต้อง build ใหม่)");
  if (!/^https:\/\/script\.google\.com\//.test(W.url)) throw new Error("ยังไม่ได้ตั้งค่า URL สคริปต์ (ปุ่ม ƒ บนหัวหน้า)");
  let r; try { r = await fetch(W.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ token: W.token, action, by: hubBy() || "ผู้ใช้เว็บแอพ" }, o || {})), redirect: "follow" }); }
  catch (e) { throw new Error("เชื่อมต่อสคริปต์ไม่ได้ (เครือข่าย / URL)"); }
  const x = await r.json().catch(() => null);
  if (!x || !x.ok) throw new Error((x && x.err) || `HTTP ${r.status}`);
  return x;
}
async function hubLoad(force) {
  if (HUBST === 1 || (HUBST === 2 && !force)) return;
  const W = pldWs(); if (!W.token || !W.url) { HUBST = 3; HUB = null; return; }
  HUBST = 1; if (TAB === "plan" && PLDV === "hub") pPlan(true);
  try { HUB = await hubCall("list"); HUBST = 2; hubMerge(); } catch (e) { HUBST = 3; HUB = { err: e.message }; }
  if (TAB === "plan") pPlan(true);
}
function hubMerge() { if (!PLD || !HUB || !HUB.tasks) return; const by = Object.fromEntries(HUB.tasks.map((t) => [String(t.c.id).trim(), t])); PLD.plan.tasks.forEach((t) => { const h = by[t.id]; t.L = h ? h.links || {} : {}; }); }
const hubTasks = () => (HUB && HUB.tasks ? HUB.tasks.map((x) => x.c) : ((PLD && PLD.plan.tasks) || []).map((t) => ({ id: t.id, task: t.task, owner: t.owner, team: t.team, status: t.status, due: t.due })));
const hubMine = (c) => { const me = hubBy(); return !!me && String(c.owner || "").split(/\s*,\s*/).includes(me); };
const hubOpt = (L, v) => L.map((x) => `<option${x === v ? " selected" : ""}>${pldE(x)}</option>`).join("");
/* ข้อความส่งงานที่มาจากการอัปโหลดคำให้การ : แสดงแค่หัวเรื่อง ไม่แสดงรหัสของระบบ / ที่อยู่ของพยาน (เนื้อหาอยู่ในหน้าคำให้การ) */
const hubTx = (t) => { t = String(t || ""); return /#WITLIVE:/.test(t) ? t.replace(/#WITLIVE:[\s\S]*$/, "").split(/\s*สรุป\s*:/)[0].trim() + " — อ่านเนื้อหาในหน้าคำให้การ" : t; };
function hubH(S) {
  const W = pldWs();
  if (!W.token || !W.url) return `<div class="card"><h2>${IC("send", 18)} ส่งงาน / ประสานงาน</h2><p>ยังไม่ได้ตั้งค่าสคริปต์ของชีต — ผู้ดูแลติดตั้งสคริปต์ CIB plan ในชีตแผนสั่งการแล้วใส่ URL เว็บแอป (ลงท้าย /exec) ที่ปุ่มด้านล่าง</p><button class="btn sm" type="button" data-pldws>${IC("fx", 14)} ตั้งค่าสคริปต์</button><p class="muted pldsm">ระหว่างนี้ส่งงานในชีตได้โดยตรง: แท็บ ส่งงาน (วางลิงก์ไฟล์) หรือแก้ช่องในแท็บ งาน</p></div>`;
  if (HUBST === 1 && !(HUB && HUB.tasks)) return '<div class="card"><p class="muted">กำลังอ่านข้อมูลจากชีต…</p></div>';
  if (!HUB || !HUB.tasks) return `<div class="card"><h2>${IC("send", 18)} ส่งงาน / ประสานงาน</h2><p style="color:#C62828">อ่านข้อมูลจากสคริปต์ไม่ได้: ${pldE((HUB && HUB.err) || "")}</p><button class="btn sm" type="button" data-hub="reload">ลองใหม่</button> <button class="btn o sm" type="button" data-pldws>${IC("fx", 14)} ตั้งค่าสคริปต์</button></div>`;
  const T = hubTasks(), me = hubBy(), P = HUB.people || [], subs = (HUB.subs || []).slice().reverse();
  const tOpt = `<option value="">— ไม่ระบุงาน (ไฟล์ทั่วไป) —</option>` + T.map((c) => `<option value="${pldE(c.id)}"${c.id === HUBT ? " selected" : ""}>${pldE(c.id)} ${pldE(String(c.task).slice(0, 70))}</option>`).join("");
  const F = HUBT ? subs.filter((s) => s.c.task === HUBT) : subs, mine = T.filter(hubMine), iss = HUB.issues || [];
  const feed = F.length ? F.slice(0, 200).map((s) => { const L = (s.links && s.links.file) || [];
    return `<div class="hubf"><div class="hubfh"><b>${pldE(s.c.by || "—")}</b> <span class="pldtag">${pldE(s.c.kind || "")}</span>${s.c.task ? ` ${pldChipId(s.c.task)}` : ""}<span class="muted pldsm">${pldE(s.c.t)} · ${pldE(s.c.ch || "")}</span></div>
      ${s.c.text ? `<p>${pldLink(hubTx(s.c.text))}</p>` : ""}${L.length ? `<div class="hubdl">${L.map((x) => `<a href="#" data-pldu="${pldE(x.u)}">${IC("ext", 13)} ${pldE(x.t)}</a>`).join("")}</div>` : ""}</div>`; }).join("") : '<p class="muted">ยังไม่มีการส่งงาน' + (HUBT ? "ของงานนี้" : "") + "</p>";
  const mineH = !me ? '<p class="muted">เลือกชื่อผู้ส่งด้านบนก่อน ระบบจะแสดงงานที่ท่านเป็นผู้รับผิดชอบ</p>' : mine.length ? mine.map((c) => `<div class="hubt">${pldChipId(c.id)}<div><b>${pldE(c.task)}</b><div class="pldsm muted">${pldE(c.status)} · กำหนดส่ง ${pldE(c.due || "—")}</div></div><span class="pldpqb"><button class="btn sm" type="button" data-hub="pick" data-t="${pldE(c.id)}">${IC("send", 14)} ส่งงาน</button><button class="btn o sm" type="button" data-hub="edit" data-t="${pldE(c.id)}">แก้ไข</button></span></div>`).join("") : '<p class="muted">ไม่มีงานที่ระบุชื่อท่านเป็นผู้รับผิดชอบ</p>';
  const issH = `<div class="pldab"><button class="btn sm" type="button" data-hub="iss">＋ เพิ่มประเด็น</button><span class="muted pldsm">ประเด็น = ข้อสังเกต / เรื่องที่ควรตรวจเพิ่ม (แก้ได้ทั้งในเว็บและแท็บ ประเด็น ของชีต)</span></div>` +
    (iss.length ? iss.slice().reverse().map((x) => `<div class="hubt"><span class="pldc" style="--c:#6A1B9A">${pldE(x.c.id)}</span><div><b>${pldE(x.c.title)}</b>${x.c.detail ? `<div class="pldsm">${pldLink(x.c.detail)}</div>` : ""}<div class="pldsm muted">${pldE(x.c.st)} · ${pldE(x.c.d)} · เสนอ ${pldE(x.c.by)}${x.c.owner ? " · รับผิดชอบ " + pldE(x.c.owner) : ""}${x.c.rel ? " · " + pldLink(x.c.rel) : ""}</div></div><span class="pldpqb"><button class="btn o sm" type="button" data-hub="iss" data-i="${pldE(x.c.id)}">แก้ไข</button><button class="ibx" type="button" data-hub="issdel" data-i="${pldE(x.c.id)}" title="ลบ">${IC("trash", 15)}</button></span></div>`).join("") : '<p class="muted">ยังไม่มีประเด็น</p>');
  return `<div class="card hubc"><h2>${IC("send", 18)} ส่งงาน / ประสานงาน <small>${pldE(HUB.at || "")}</small><span class="ibxs hx"><button class="ibx" type="button" data-hub="reload" title="อ่านใหม่">${IC("reset", 16)}</button>${HUB.root ? `<button class="ibx" type="button" data-pldu="${pldE(HUB.root)}" title="เปิดโฟลเดอร์ไฟล์งานของคดีใน Google Drive">${IC("ext", 16)}</button>` : ""}${infoI("ส่งงานได้ 3 แบบ: ข้อความ / ลิงก์ / ไฟล์ (Word PDF รูปภาพ Excel ไฟล์ละไม่เกิน 20 MB) — ไฟล์เข้าโฟลเดอร์ Drive ของงานนั้น และบันทึกแถวในแท็บ ส่งงาน ของชีต ; ผู้ไม่ถนัดเว็บแก้ / วางลิงก์ในชีตเองได้ ข้อมูลตรงกัน ; ชื่อผู้ส่งจำในเครื่องนี้")}</span></h2>
    <div class="hubg"><label class="pldlab"><span>ผู้ส่ง</span><select id="hubBy"><option value="">— เลือกชื่อ —</option>${hubOpt(P, me)}${me && !P.includes(me) ? `<option selected>${pldE(me)}</option>` : ""}<option value="*">อื่น ๆ (พิมพ์ชื่อ)</option></select></label>
      <label class="pldlab"><span>งาน</span><select id="hubT">${tOpt}</select></label></div>
    <label class="pldlab"><span>ข้อความ / รายงานความคืบหน้า</span><textarea id="hubX" rows="3" placeholder="เช่น ส่งหนังสือถึงธนาคารแล้ว เลขที่ … / ได้รับเอกสารจาก … / ปัญหาที่พบ"></textarea></label>
    <div class="hubg"><label class="pldlab"><span>ลิงก์ (ถ้ามี)</span><input id="hubU" type="url" placeholder="https://…"></label><label class="pldlab"><span>ชื่อลิงก์</span><input id="hubUL" placeholder="เช่น คลิปวันที่ … / โฟลเดอร์เอกสารธนาคาร"></label></div>
    <label class="pldlab"><span>ไฟล์ (เลือกได้หลายไฟล์)</span><input id="hubF" type="file" multiple accept=".doc,.docx,.pdf,.xls,.xlsx,.csv,.txt,.zip,.ppt,.pptx,image/*,audio/*,video/*"></label><div id="hubFL" class="pldsm muted"></div>
    <div class="pldab"><button class="btn sm" type="button" data-hub="send">${IC("send", 14)} ส่ง</button><span id="hubM" class="pldsm muted"></span></div></div>
    <div class="card"><div class="pldvs">${[["feed", `การส่งงานล่าสุด${HUBT ? " (งาน " + HUBT + ")" : ""}`, F.length], ["mine", "งานของฉัน", mine.length], ["iss", "ประเด็น", iss.length]].map(([k, l, n]) => `<button type="button" data-hub="v" data-v="${k}" class="${HUBV === k ? "on" : ""}">${pldE(l)} <b>${n}</b></button>`).join("")}</div>
      ${HUBV === "mine" ? mineH : HUBV === "iss" ? issH : feed}</div>`;
}
function hubWire() {
  const by = $("#hubBy"), t = $("#hubT"), f = $("#hubF"); if (!by) return;
  by.onchange = () => { let v = by.value; if (v === "*") { v = (prompt("ชื่อผู้ส่ง (ยศ ชื่อ นามสกุล)") || "").trim(); } pldLS("cib_pldby", v || null); pPlan(true); };
  t.onchange = () => { HUBT = t.value; pPlan(true); };
  f.onchange = () => { const L = [...f.files]; $("#hubFL").innerHTML = L.map((x) => `${pldE(x.name)} (${(x.size / 1048576).toFixed(1)} MB)${x.size > HUB_MAXB ? ' <b style="color:#C62828">เกิน 20 MB — ส่งเป็นลิงก์แทน</b>' : HUB_BAD.test(x.name) ? ' <b style="color:#C62828">ไม่รับไฟล์โปรแกรม</b>' : ""}`).join("<br>"); };
}
const hubB64 = (file) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).replace(/^data:[^,]*,/, "")); r.onerror = () => no(new Error("อ่านไฟล์ไม่ได้")); r.readAsDataURL(file); });
async function hubSend() {
  const msg = (s) => { const m = $("#hubM"); if (m) m.textContent = s; };
  if (!hubBy()) return msg("เลือกชื่อผู้ส่งก่อน");
  const task = $("#hubT").value, text = $("#hubX").value.trim(), url = $("#hubU").value.trim(), lab = $("#hubUL").value.trim(), files = [...$("#hubF").files];
  if (!text && !url && !files.length) return msg("ยังไม่มีข้อความ ลิงก์ หรือไฟล์");
  if (url && !/^https?:\/\//i.test(url)) return msg("ลิงก์ต้องขึ้นต้น http:// หรือ https://");
  const bad = files.find((x) => x.size > HUB_MAXB || HUB_BAD.test(x.name)); if (bad) return msg(`ส่งไฟล์ ${bad.name} ไม่ได้ (เกิน 20 MB หรือเป็นไฟล์โปรแกรม)`);
  let n = 0;
  try {
    if (url || (text && !files.length)) { msg("กำลังส่ง…"); await hubCall("post", { task, text, url, label: lab }); n++; }
    for (let i = 0; i < files.length; i++) { msg(`กำลังอัปโหลด ${i + 1}/${files.length} : ${files[i].name}`); await hubCall("upload", { task, name: files[i].name, mime: files[i].type || "application/octet-stream", note: url ? "" : text, b64: await hubB64(files[i]) }); n++; }
    toast(`ส่งแล้ว ${n} รายการ — บันทึกในแท็บ ส่งงาน ของชีต`); HUBT = task; HUBV = "feed"; HUBST = 0; await hubLoad(true);
  } catch (e) { msg(`ส่งไม่สำเร็จ (ส่งแล้ว ${n} รายการ): ${e.message}`); }
}
function hubEdit(id) {
  const c = hubTasks().find((x) => x.id === id); if (!c) return toast("ไม่พบงาน " + id + " (กดอ่านใหม่)");
  const P = HUB.people || [], own = String(c.owner || "").split(/\s*,\s*/).filter(Boolean), tms = String(c.team || "").split(/\s*,\s*/).filter(Boolean);
  const iso = (s) => pldIso(s) || "", st = pldStL(HUB.status), pr = HUB.prio || ["ด่วนมาก", "ด่วน", "ปกติ"];
  const chk = (L, sel, nm) => L.concat(sel.filter((x) => !L.includes(x))).map((x) => `<label class="hubck"><input type="checkbox" name="${nm}" value="${pldE(x)}"${sel.includes(x) ? " checked" : ""}> ${pldE(x)}</label>`).join("");
  openModal(`<div class="pldm pldam"><h2>${pldChipId(id)} แก้ไขงาน <button class="ibx" type="button" onclick="closeModal()" title="ปิด">✕</button></h2><p><b>${pldE(c.task)}</b></p>
    <div class="hubg"><label class="pldlab"><span>สถานะ</span><select id="heS">${hubOpt(st, c.status)}</select></label><label class="pldlab"><span>เร่งด่วน</span><select id="heP"><option value=""></option>${hubOpt(pr, c.prio)}</select></label>
      <label class="pldlab"><span>เริ่ม</span><input id="heA" type="date" value="${pldE(iso(c.start))}"></label><label class="pldlab"><span>กำหนดส่ง</span><input id="heD" type="date" value="${pldE(iso(c.due))}"></label></div>
    <div class="pldlab"><span>ชุด (เลือกได้หลายชุด)</span><div class="hubcks">${chk(HUB.teams || [], tms, "heT")}</div></div>
    <div class="pldlab"><span>ผู้รับผิดชอบ (เลือกได้หลายคน)</span><input id="heQ" placeholder="ค้นชื่อ / ยศ"><div class="hubcks hubckp" id="heO">${chk(P, own, "heO")}</div></div>
    <label class="pldlab"><span>ผลงานที่ต้องส่ง</span><input id="heV" value="${pldE(c.deliver || "")}"></label>
    <label class="pldlab"><span>หมายเหตุ</span><textarea id="heN" rows="2">${pldE(c.note || "")}</textarea></label>
    <div class="pldaf"><button class="btn sm" type="button" id="heOk">บันทึกลงชีต</button><button class="btn o sm" type="button" id="heDel" style="margin-left:auto">${IC("trash", 14)} ลบงาน</button><span id="heM" class="pldsm muted"></span></div></div>`, "wide");
  $("#heQ").oninput = (e) => { const q = e.target.value.trim(); $("#heO").querySelectorAll("label").forEach((l) => (l.style.display = !q || l.textContent.includes(q) ? "" : "none")); };
  const val = (nm) => [...document.querySelectorAll(`input[name="${nm}"]:checked`)].map((x) => x.value);
  $("#heOk").onclick = async () => {
    const cells = {}, put = (k, v, old) => { if (String(v || "") !== String(old || "")) cells[k] = v; };
    put("status", $("#heS").value, c.status); put("prio", $("#heP").value, c.prio); put("start", $("#heA").value, iso(c.start)); put("due", $("#heD").value, iso(c.due));
    put("team", val("heT").join(", "), tms.join(", ")); put("owner", val("heO").join(", "), own.join(", ")); put("deliver", $("#heV").value.trim(), c.deliver); put("note", $("#heN").value.trim(), c.note);
    if (!Object.keys(cells).length) return closeModal();
    $("#heM").textContent = "กำลังบันทึก…";
    try { await hubCall("updateTask", { id, cells }); closeModal(); toast(`บันทึก ${id} แล้ว (${Object.keys(cells).length} ช่อง)`); HUBST = 0; await hubLoad(true); PLDLIVE = 0; pldLive(); }
    catch (e) { $("#heM").textContent = "ไม่สำเร็จ: " + e.message; }
  };
  $("#heDel").onclick = async () => {
    if (!confirm(`ลบงาน ${id} ออกจากตาราง?\nแถวจะย้ายไปแท็บ _ลบแล้ว ของชีต (กู้คืนได้โดยคัดลอกกลับ) ; โฟลเดอร์ไฟล์งานใน Drive ยังอยู่`)) return;
    try { await hubCall("deleteTask", { id }); closeModal(); toast(`ลบ ${id} แล้ว`); HUBST = 0; await hubLoad(true); PLDLIVE = 0; pldLive(); }
    catch (e) { $("#heM").textContent = "ไม่สำเร็จ: " + e.message; }
  };
}
function hubIss(iid) {
  const x = iid ? ((HUB.issues || []).find((r) => r.c.id === iid) || {}).c : null, c = x || {}, P = HUB.people || [];
  openModal(`<div class="pldm pldam"><h2>${iid ? "แก้ไขประเด็น " + pldE(iid) : "เพิ่มประเด็น"} <button class="ibx" type="button" onclick="closeModal()" title="ปิด">✕</button></h2>
    <label class="pldlab"><span>ประเด็น (สั้น ได้ใจความ)</span><input id="hiT" value="${pldE(c.title || "")}"></label>
    <label class="pldlab"><span>รายละเอียด</span><textarea id="hiD" rows="3">${pldE(c.detail || "")}</textarea></label>
    <div class="hubg"><label class="pldlab"><span>ที่มา (ข่าว / เอกสาร / ผู้แจ้ง)</span><input id="hiS" value="${pldE(c.src || "")}"></label><label class="pldlab"><span>งานที่เกี่ยวข้อง (เช่น T03, T16)</span><input id="hiR" value="${pldE(c.rel || "")}"></label></div>
    <div class="hubg"><label class="pldlab"><span>ผู้รับผิดชอบ</span><select id="hiO"><option value=""></option>${hubOpt(P, c.owner)}</select></label><label class="pldlab"><span>สถานะ</span><select id="hiX">${hubOpt(pldStL(HUB.iss_st) || ["เสนอ"], c.st)}</select></label></div>
    <div class="pldaf"><button class="btn sm" type="button" id="hiOk">บันทึกลงชีต</button><span id="hiM" class="pldsm muted"></span></div></div>`, "wide");
  $("#hiOk").onclick = async () => {
    const cells = { title: $("#hiT").value.trim(), detail: $("#hiD").value.trim(), src: $("#hiS").value.trim(), rel: $("#hiR").value.trim(), owner: $("#hiO").value, st: $("#hiX").value };
    if (!cells.title) return ($("#hiM").textContent = "ใส่ประเด็นก่อน");
    try { await hubCall(iid ? "updateIssue" : "addIssue", iid ? { id: iid, cells } : { cells }); closeModal(); toast("บันทึกประเด็นแล้ว"); HUBV = "iss"; HUBST = 0; await hubLoad(true); }
    catch (e) { $("#hiM").textContent = "ไม่สำเร็จ: " + e.message; }
  };
}
async function hubAct(a, d) {
  if (a === "go") { closeModal(); PLDV = "hub"; HUBT = d.t || ""; HUBV = "feed"; if (HUBST !== 2) hubLoad(); return pPlan(true); }
  if (a === "pick") { HUBT = d.t || ""; pPlan(true); const x = $("#hubX"); x && x.focus(); return; }
  if (a === "edit") { if (!HUB || !HUB.tasks) { toast("ต้องตั้งค่าสคริปต์ของชีตก่อน (หรือแก้ในชีตโดยตรง)"); return; } closeModal(); return hubEdit(d.t); }
  if (a === "reload") { HUBST = 0; return hubLoad(true); }
  if (a === "v") { HUBV = d.v; return pPlan(true); }
  if (a === "send") return hubSend();
  if (a === "iss") return hubIss(d.i || "");
  if (a === "issdel") { if (!confirm(`ลบประเด็น ${d.i}? (ย้ายไปแท็บ _ลบแล้ว)`)) return; try { await hubCall("deleteIssue", { id: d.i }); toast("ลบแล้ว"); HUBST = 0; await hubLoad(true); } catch (e) { toast("ไม่สำเร็จ: " + e.message); } }
}
(() => {
  const s = document.createElement("style");
  s.textContent = `.hubg{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-bottom:6px}.hubc .pldlab{display:flex;flex-direction:column;gap:2px;font-size:13px;margin:0 0 6px}
.hubc .pldlab select,.hubc .pldlab input,.hubc .pldlab textarea{width:100%;box-sizing:border-box;font:inherit;font-size:14px;padding:5px 7px;border:1px solid var(--line,#cfd5de);border-radius:6px}
.hubf{border-top:1px solid var(--line,#e3e7ee);padding:8px 0}.hubfh{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.hubfh .muted{margin-left:auto}.hubf p{margin:4px 0}
.hubdl{display:flex;flex-direction:column;gap:3px}.hubdl a{display:inline-flex;gap:4px;align-items:center;font-size:13px}
.hubt{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;border-top:1px solid var(--line,#e3e7ee);padding:7px 0}
.hubmb{display:inline-flex;gap:6px;margin-left:8px;flex-wrap:wrap}.hubcks{display:flex;flex-wrap:wrap;gap:4px 10px;max-height:150px;overflow:auto;border:1px solid var(--line,#e3e7ee);border-radius:6px;padding:6px}
.hubckp{max-height:210px}.modal-box .hubck{display:inline-flex !important;gap:4px;align-items:center;font-size:13px;margin:0;width:auto}.modal-box .hubck input{width:auto !important;margin:0}
@media (max-width:640px){.hubt{grid-template-columns:auto 1fr}.hubt .pldpqb{grid-column:1/-1}}`;
  document.head.appendChild(s);
})();
window.pPlan = pPlan; window.pldOpen = pldOpen;
