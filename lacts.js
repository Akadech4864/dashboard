/* กรรมฟอกเงินรายรายการ : 1 รายการโอน / ถอนออกจากบัญชีรับบริจาค = 1 กรรม
   เกณฑ์นับ (ผู้ใช้เลือก 14 ธ.ค. 69 ดึก) : แทนแล้วด้วยเกณฑ์ 15 ธ.ค. 69 : บุคคล / นิติบุคคลทุกราย (หมวด ก ข1 ข2 ค ง จ) ; ซ ฉ ช ไม่นับ ; ทอดถัดไปรวมเงินทอน = บรรยายประกอบ ไม่นับเพิ่ม
   ข้อมูล : DB.lacts (สรุป) + docs/lacts.enc (รายการทุกกรรม / ชุดเหตุการณ์ / ถังเงินรายบัญชี / ผู้บริจาคที่เป็นพยาน ; โหลดเมื่อเปิดหน้า) ← launder_tx_acts.py
   หน้าย่อย LAV : list รายการกรรม · ev ชุดเหตุการณ์ (ถังเงิน) · sum ตารางขมวดรวม · oth เงินส่วนอื่นที่อาจนำไปฟอก · wit ผู้บริจาคที่เป็นพยาน
   "ไปจบที่" / "ส่วนเงินบริจาค" = ไล่ตามสัดส่วนตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ; ห้ามเขียนชื่อบุคคลในไฟล์นี้ */
(() => {
  if (typeof TABS !== "undefined" && !TABS.some((t) => t[0] === "lacts")) TABS.splice(Math.max(0, TABS.findIndex((t) => t[0] === "iss") + 1), 0, ["lacts", "กรรมฟอกเงิน", "scale"]);
  if (typeof GROUPS !== "undefined") { const g = GROUPS.find((x) => x[1].includes("iss")); if (g && !g[1].includes("lacts")) g[1].splice(g[1].indexOf("iss") + 1, 0, "lacts"); }
})();
var LAV = "list";
var LAV_T = [["list", "รายการกรรม", "list"], ["ev", "ชุดเหตุการณ์ (ถังเงิน)", "flow"], ["sum", "ตารางขมวดรวม", "chart"], ["oth", "เงินส่วนอื่นที่อาจนำไปฟอก", "coin"], ["wit", "ผู้บริจาคที่เป็นพยาน", "users"]];
var LAD = null, LADP = null, LAE = 0;
const laLoad = () => (LAD ? Promise.resolve(LAD) : LADP || (LADP = (async () => { LAD = await gunzipJSON(await decrypt(KEY, await fetchEnc("lacts.enc"))); return LAD; })().catch((e) => { LADP = null; throw e; })));
const LA_CC = { W: "#9575CD", A: "#C62828", B1: "#6A1B9A", B2: "#AD1457", C: "#546E7A", K: "#E65100", D: "#8D6E63", E: "#90A4AE", K2: "#BCAAA4", F: "#C9A000", G: "#B0BEC5", N: "#78909C" };
const LA_BC = { P: "#C62828", U: "#90A4AE", C: "#E0B000", R: "#1565C0", B: "#2E7D32" };
const LA_SC = ["#0D2C54", "#1565C0", "#00ACC1", "#5C6BC0"];
const laG = (g) => { const x = (DB.groups || []).find((y) => y[0] === g); return x ? x[2] : "#90A4AE"; };
const laGL = (g) => { const x = (DB.groups || []).find((y) => y[0] === g); return x ? x[1] : g; };
const laB = (x) => nf(Number(x || 0), 2);
const laTm = (t) => (t ? `${dTh(t)} ${String(t).slice(11, 16)}` : "");
const laCat = (c) => { const L = DB.lacts.cats[c] || {}; return `<span class="lact" style="--c:${LA_CC[c] || "#90A4AE"}" title="${esc(L.desc || "")}">${esc(L.lab || c)}</span>`; };
const laCnt = (c) => ((DB.lacts.cats[c] || {}).cnt ? "นับเป็นกรรม" : c === "F" ? "ไม่นับ (สาธารณกุศล)" : c === "G" ? "ไม่นับ (รายการของธนาคาร)" : c[0] === "K" ? "ทอดถัดไป (บรรยายประกอบ ไม่นับเพิ่ม)" : "รอพิสูจน์ (ยังไม่นับ)");
function laEndsBar(e, w) {                                                 // แถบ "ไปจบที่" ตามหมวดใหญ่ ใช้ส่วนตัว / พิสูจน์ไม่ได้ / สาธารณกุศล / คงอยู่ / กลับเข้าบัญชีรับบริจาค
  const EL = DB.lacts.ends_lab || {}, by = {}; let t = 0;
  Object.entries(e || {}).forEach(([c, v]) => { const b = (EL[c] || ["U"])[0]; by[b] = (by[b] || 0) + v; t += v; });
  if (!t) return "";
  const tip = Object.entries(e).sort((a, b) => b[1] - a[1]).map(([c, v]) => `${(EL[c] || [0, c])[1]} ${laB(v)}`).join("\n");
  return `<span class="laeb" style="width:${w || 120}px" title="${esc(tip)}">${Object.keys(LA_BC).map((b) => (by[b] ? `<i style="width:${(by[b] / t * 100).toFixed(2)}%;background:${LA_BC[b]}"></i>` : "")).join("")}</span>`;
}
const laLeg = () => `<span class="laleg">${Object.entries(DB.lacts.big_lab || {}).map(([b, l]) => `<span><i style="background:${LA_BC[b]}"></i>${esc(l)}</span>`).join("")}</span>`;
const LA_NOTE = "1 รายการโอน / ถอนออกจากบัญชีรับบริจาค = 1 กรรม (ไม่นับโอนระหว่างบัญชีรับบริจาคด้วยกัน ; รวมรายการที่เห็นจาก statement ผู้รับฝั่งเดียว) · นับเป็นกรรม = เงินที่ออกไปหาบุคคลธรรมดา / นิติบุคคลทุกราย รวมถอนเงินสด (หมวด ก ข1 ข2 ค ง จ) · ไม่นับ : ฉ สาธารณกุศล · ซ ธนาคารไม่ระบุผู้รับ (ยกประโยชน์ให้จำเลยไว้ก่อน รอข้อมูลธนาคาร) · ช รายการของธนาคาร (ค่าธรรมเนียม ภาษี แก้ไขรายการ คืนเงินโอนผิดบัญชี เช็คคืน) · ทอดถัดไปทุกทอด รวมเงินทอน (หมวด ท ท2) บรรยายประกอบ ไม่นับเพิ่ม · ถอนเงินสดครั้งเดียวที่แบ่งแสดง 2 ส่วน = 1 กรรม · เลขกรรมเรียงตามเวลาทั้งคดี + รหัสรายการคงที่ (บัญชีต้นทาง-ปีเดือนวัน พ.ศ.-ชั่วโมงนาที) · \"ไปจบที่\" และ \"ส่วนเงินบริจาค\" = ไล่ตามสัดส่วนตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน — ข้อกฎหมายให้พนักงานสอบสวนตรวจทาน";
const laNav = () => `<div class="frow subnav only-m" style="margin-bottom:10px">${LAV_T.map(([k, l, ic]) => `<button class="chip ${LAV === k ? "on" : ""}" data-lav="${k}">${IC(ic, 15)} ${l}</button>`).join("")}</div>`;
const laHd = (ic, t, eb, acts) => `<div class="br-hd"><div><span class="eyebrow">${eb}</span><h1>${IC(ic, 24)} ${t} ${infoI(LA_NOTE)}</h1></div><div class="br-act">${acts || ""}</div></div>`;
function laCards() {
  const L = DB.lacts, card = (c) => { const v = L.cats[c]; if (!v || !v.n) return ""; return `<button class="acard${v.cnt ? "" : " dim"}" data-lak="${c}" style="--c:${LA_CC[c]}" title="${esc(v.desc + " — " + laCnt(c))}"><span class="acv">${fmt0(v.n)}</span><span class="acl">${esc(v.lab)} · ${M(v.amt)}</span><span class="acs">${esc(v.desc.split(" (")[0])}</span></button>`; };
  return `<div class="acards lacards"><button class="acard tot" data-lak="" style="--c:#00264D"><span class="acv">${fmt0(L.n_cnt)}</span><span class="acl">นับเป็นกรรม · ${M(L.amt_cnt)}</span><span class="acs">ทุกรายการในฐานข้อมูล ${fmt0(L.n_all)}</span></button>${Object.keys(L.cats).map(card).join("")}</div>`;
}

function pLacts() {
  const m = $("#main");
  if (!DB.lacts) { m.innerHTML = `<div class="card"><h2>${IC("scale")} กรรมฟอกเงิน</h2><p class="muted">ยังไม่มีฐานข้อมูลกรรมรายรายการของคดีนี้</p></div>`; return; }
  m.innerHTML = `${laNav()}<div id="laBody"><p class="muted">กำลังโหลดรายการกรรม…</p></div>`;
  m.onclick = (e) => { const b = e.target.closest("[data-lav]"); if (b) { LAV = b.dataset.lav; VMENU = true; render(); scrollTo(0, 0); } };
  laLoad().then(() => { if (TAB !== "lacts") return; ({ list: laList, ev: laEv, sum: laSum, oth: laOth, wit: laWit }[LAV] || laList)(); }).catch((e) => { const b = $("#laBody"); if (b) b.innerHTML = `<p class="muted">โหลดฐานข้อมูลกรรมไม่สำเร็จ (${esc(e.message || e)}) — ลองโหลดหน้าเว็บใหม่</p>`; });
}

/* ---------- รายการกรรม ---------- */
function laList() {
  const B = $("#laBody"), L = DB.lacts, A = LAD.acts, S = xtS("lacts");
  if (!S._init) { S._init = 1; xtSet("lacts", "cnt", "นับเป็นกรรม"); }
  B.innerHTML = `${laHd("scale", "กรรมฟอกเงิน (1 รายการ = 1 กรรม)", `ข้อมูล ณ ${dTh(L.made)} · นับเป็นกรรม ${fmt0(L.n_cnt)} กรรม ${M(L.amt_cnt)} · ชุดเหตุการณ์ ${fmt0(L.n_ev)}`)}${laCards()}<div id="laX"></div>`;
  const yr = (r) => String(+String(r.t).slice(0, 4) + 543);
  const X = xtMount($("#laX"), { id: "lacts", title: "รายการกรรม", ph: "ค้นหา เลขกรรม รหัส ชื่อ เลขบัญชี", rows: A,
    cols: [["เลขกรรม", (r) => r.no || 0, "a", (r) => (r.no ? `<b>${fmt0(r.no)}</b>` : `<span class="muted">–</span>`)],
      ["รหัสรายการ", (r) => r.id, "t", (r) => `<code class="laid">${esc(r.id)}</code>`],
      ["วันเวลา", (r) => r.t, "t", (r) => laTm(r.t)],
      ["หมวด", (r) => (L.cats[r.cat] || {}).lab || r.cat, "t", (r) => laCat(r.cat)],
      ["ต้นทาง", (r) => r.src_lab, "t"],
      ["ผู้รับ", (r) => r.dst_lab, "t", (r) => `${esc(r.dst_lab)}<br>${gTag(laG(r.g), r.gl)}${r.pair ? ' <small class="muted">ถอนสด-ฝาก</small>' : ""}${r.ro ? ' <small class="muted">เห็นจาก statement ผู้รับ</small>' : ""}`],
      ["ผู้ต้องหาที่เกี่ยวข้อง", (r) => r.dst_own || r.own || "", "t"],
      ["ยอด (บาท)", (r) => r.amt, "a", (r) => laB(r.amt)],
      ["ชุด", (r) => r.ev || "", "t", (r) => (r.ev ? `<button class="chip sm" data-laev="${r.ev}" title="เปิดชุดเหตุการณ์">${IC("flow", 13)} ${r.ev}</button>` : "")],
      ["ไปจบที่", () => "", "x", (r) => (r.cat[0] === "K" ? (r.don != null ? `<small class="muted">เงินบริจาคในรายการ ≈ ${laB(r.don)}</small>` : "") : laEndsBar(r.ends))], ["เลขกรรมในรายงาน 9 ธ.ค. 69", (r) => r.no0 || "", "a", (r) => r.no0 || "", "xl"]],
    facets: [["cnt", "ทุกสถานะ", (r) => laCnt(r.cat)], ["cat", "ทุกหมวด", (r) => r.cat, Object.keys(L.cats).map((c) => [c, `${L.cats[c].lab} ${L.cats[c].desc.split(" (")[0]}`, LA_CC[c]])],
      ["g", "ทุกกลุ่มผู้รับ", (r) => r.gl], ["src", "ทุกบัญชีต้นทาง", (r) => r.src_lab], ["own", "ทุกผู้ต้องหา", (r) => r.dst_own || r.own || "(ไม่ระบุ)"], ["per", "ก่อน / หลังจดทะเบียน", (r) => r.per + "จดทะเบียน"], ["yr", "ทุกปี", yr]],
    search: (r) => `${r.no || ""} ${r.id} ${r.src_lab} ${r.dst_lab} ${r.dst} ${r.gl} ${r.dst_own} ${r.own}`,
    sort0: [], sum: (R) => laB(R.reduce((a, r) => a + r.amt, 0)) + " บาท",
    xl: () => ["กรรมฟอกเงินรายรายการ (1 รายการ = 1 กรรม)"], note: LA_NOTE,
    onRow: (r, e) => { if (e.target.closest("[data-laev]")) return; laActModal(r); } });
  B.onclick = (e) => {
    const k = e.target.closest("[data-lak]"); if (k) { xtS("lacts").f = {}; if (k.dataset.lak) xtSet("lacts", "cat", k.dataset.lak, true); else xtSet("lacts", "cnt", "นับเป็นกรรม"); B.querySelectorAll("[data-lak]").forEach((x) => x.classList.toggle("on", x === k)); X.upd(); return; }
    const v = e.target.closest("[data-laev]"); if (v) { LAE = +v.dataset.laev; LAV = "ev"; render(); scrollTo(0, 0); }
  };
}
function laActModal(r) {
  const L = DB.lacts, EL = L.ends_lab || {}, sib = r.no && LAD ? LAD.acts.filter((x) => x.no === r.no) : [], e = Object.entries(r.ends || {}).sort((a, b) => b[1] - a[1]), t = e.reduce((a, x) => a + x[1], 0);
  openModal(`<div class="mh"><b>${r.no ? `กรรมที่ ${fmt0(r.no)}` : r.cat[0] === "K" ? "เงินทอน (ทอดถัดไป ไม่นับกรรมเพิ่ม)" : "รายการที่ไม่นับเป็นกรรม"} · <code>${esc(r.id)}</code></b><button class="ib" data-close="1" aria-label="ปิด">✕</button></div>
    <table class="kv"><tr><th>หมวด</th><td>${laCat(r.cat)} ${esc((L.cats[r.cat] || {}).desc || "")} — ${laCnt(r.cat)}</td></tr><tr><th>วันเวลา</th><td>${laTm(r.t)}</td></tr>
    <tr><th>ต้นทาง</th><td>${esc(r.src_lab)}</td></tr><tr><th>ผู้รับ</th><td>${esc(r.dst_lab)} ${gTag(laG(r.g), r.gl)}</td></tr>${r.dst_own || r.own ? `<tr><th>ผู้ต้องหาที่เกี่ยวข้อง</th><td>${esc(r.dst_own || r.own)}</td></tr>` : ""}
    <tr><th>ยอด</th><td><b>${laB(r.amt)}</b> บาท</td></tr>${r.ch ? `<tr><th>ช่องทาง</th><td>${esc(r.ch)}</td></tr>` : ""}${r.pair ? `<tr><th>หมายเหตุ</th><td>ถอนเงินสดแล้วฝากเข้าบัญชีผู้รับ (คู่ถอน-ฝากที่จับคู่ได้)</td></tr>` : ""}${r.ro ? `<tr><th>แหล่งที่เห็น</th><td>statement ของผู้รับฝั่งเดียว (statement บัญชีต้นทางไม่ครอบคลุม)</td></tr>` : ""}${r.rs ? `<tr><th>ชื่อผู้รับ</th><td>จาก statement ของผู้รับ (วันเวลาและยอดตรงกัน ; statement ผู้โอนไม่พิมพ์ผู้รับ)</td></tr>` : ""}${sib.length > 1 ? `<tr><th>ถอนครั้งเดียวกัน</th><td>ถอน ${laB(sib.reduce((a, x) => a + x.amt, 0))} บาท นับ 1 กรรม แบ่งแสดง ${sib.map((x) => `${esc(x.dst_lab)} ${laB(x.amt)}`).join(" + ")}</td></tr>` : ""}${r.no0 && r.no0 !== r.no ? `<tr><th>เลขเดิม</th><td>กรรมที่ ${fmt0(r.no0)} ในรายงาน 9 ธ.ค. 69</td></tr>` : ""}</table>
    ${e.length ? `<h3>${IC("flow", 16)} เงินกรรมนี้ไปจบที่ (ตามสัดส่วน) ${laLeg()}</h3><table class="xt"><thead><tr><th>ปลายทาง</th><th class="n">ยอด</th><th class="n">%</th></tr></thead><tbody>${e.map(([c, v]) => `<tr><td><span class="dot" style="background:${LA_BC[(EL[c] || ["U"])[0]]}"></span> ${esc((EL[c] || [0, c])[1])}</td><td class="n">${laB(v)}</td><td class="n">${(v / t * 100).toFixed(2)}</td></tr>`).join("")}</tbody></table>` : r.cat[0] === "K" && r.don != null ? `<p>เงินบริจาคที่ปนอยู่ในรายการเงินทอนนี้ (ตามสัดส่วน) ≈ <b>${laB(r.don)}</b> บาท</p>` : ""}
    <p class="muted" style="font-size:.85em">ไล่ตามสัดส่วนตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน</p>
    <div class="frow">${typeof txModal === "function" && r.i != null ? `<button class="chip" data-latx="${r.i}">${IC("doc", 14)} รายการใน statement</button>` : ""}${r.ev ? `<button class="chip" data-laev2="${r.ev}">${IC("flow", 14)} ชุดเหตุการณ์ที่ ${r.ev}</button>` : ""}</div>`, "wide");
  $("#modalBox").onclick = (e) => { const b = e.target.closest("[data-latx],[data-laev2]"); if (!b) return; if (b.dataset.latx) txModal(+b.dataset.latx); else { closeModal && closeModal(); LAE = +b.dataset.laev2; LAV = "ev"; go("lacts"); scrollTo(0, 0); } };
}

/* ---------- ชุดเหตุการณ์ : หลายกรรม → ถัง → เงินออก ---------- */
function laEv() {
  const B = $("#laBody"), L = DB.lacts, E = LAD.events, R = L.rules || {};
  B.innerHTML = `${laHd("flow", "ชุดเหตุการณ์ (ถังเงิน)", `ผู้รับคนเดิมได้ตั้งแต่ 2 กรรม ห่างกันไม่เกิน ${R.gap_h} ชม. → เงินออกจากบัญชีผู้รับจนถึง ${R.after_h} ชม. หลังกรรมสุดท้าย · ${fmt0(E.length)} ชุด (มีรายจ่ายก้อนใหญ่ ≥ ${fmt0(R.big)} บาท ${fmt0(L.n_ev_big)} ชุด)`)}<div id="laEvD"></div><div id="laEvX"></div>`;
  const yr = (e) => String(+String(e.f).slice(0, 4) + 543);
  xtMount($("#laEvX"), { id: "lactev", title: "ชุดเหตุการณ์", ph: "ค้นหา ผู้รับ เลขกรรม", rows: E,
    cols: [["ชุด", (e) => e.n, "a"], ["ผู้รับ (ถัง)", (e) => e.dst_lab, "t", (e) => `${esc(e.dst_lab)}<br>${gTag(laG(e.g), laGL(e.g))}${e.stm ? "" : ' <small class="muted">ยังไม่มี statement</small>'}`],
      ["ผู้ต้องหา", (e) => e.own || "", "t"], ["ช่วงเวลา", (e) => e.f, "t", (e) => `${laTm(e.f)} –<br>${laTm(e.l)}`],
      ["กรรม", (e) => e.acts.length, "a", (e) => `<b>${e.acts.length}</b> <small class="muted">(${esc(compressNo(e.acts))})</small>`],
      ["ยอดที่รับ", (e) => e.amt, "a", (e) => laB(e.amt)], ["เงินออกจากถัง", (e) => e.out_amt, "a", (e) => (e.stm ? `${laB(e.out_amt)}<br><small class="muted">${fmt0(e.outs.length)} รายการ · ก้อนใหญ่ ${fmt0(e.outs.filter((o) => o.big).length)}</small>` : "–")],
      ["ส่วนเงินบริจาค", (e) => e.out_don, "a", (e) => (e.stm ? laB(e.out_don) : "–")]],
    facets: [["big", "ทุกชุด", (e) => (e.big ? "มีรายจ่ายก้อนใหญ่" : e.stm ? "ไม่มีรายจ่ายก้อนใหญ่" : "ผู้รับยังไม่มี statement")], ["own", "ทุกผู้ต้องหา", (e) => e.own || "(ไม่ระบุ)"], ["g", "ทุกกลุ่มผู้รับ", (e) => laGL(e.g)], ["yr", "ทุกปี", yr]],
    search: (e) => `${e.n} ${e.dst_lab} ${e.dst} ${e.own} ${e.acts.join(" ")} ${e.ids.join(" ")}`, sort0: [],
    sum: (R_) => `รับ ${laB(R_.reduce((a, e) => a + e.amt, 0))} บาท`, xl: () => ["ชุดเหตุการณ์กรรมฟอกเงิน (ถังเงิน)"],
    note: "ชุด = ผู้รับคนเดิมได้ตั้งแต่ 2 กรรมจากบัญชีรับบริจาค แต่ละกรรมห่างกันไม่เกิน 24 ชม. ; เงินออกจากถัง = ทุกรายการเงินออกของบัญชีผู้รับตั้งแต่กรรมแรกถึง 72 ชม. หลังกรรมสุดท้าย (ครบทุกรายการในตารางใต้ภาพ) ; ส่วนเงินบริจาค = ตามสัดส่วนเงินบริจาค : ยอดคงเหลือในบัญชี ณ เวลาที่จ่าย (นับเงินบริจาคที่มาทุกทอด)",
    onRow: (e) => { LAE = e.n; laEvShow(); $("#laEvD").scrollIntoView({ behavior: "smooth", block: "start" }); } });
  if (!LAE && E.length) { const b = E.filter((e) => e.big).sort((a, b) => b.out_amt - a.out_amt)[0] || E[0]; LAE = b.n; }
  laEvShow();
}
function compressNo(a) {
  const n = a.filter(Boolean).sort((x, y) => x - y), o = []; let s = null, p = null;
  n.forEach((x) => { if (s == null) s = p = x; else if (x === p + 1) p = x; else { o.push(s === p ? fmt0(s) : `${fmt0(s)}–${fmt0(p)}`); s = p = x; } });
  if (s != null) o.push(s === p ? fmt0(s) : `${fmt0(s)}–${fmt0(p)}`); return o.join(", ");
}
function laEvShow() {
  const D = $("#laEvD"); if (!D) return; const e = LAD.events.find((x) => x.n === LAE); if (!e) { D.innerHTML = ""; return; }
  const acts = e.ids.map((id) => LAD.acts.find((x) => x.id === id)).filter(Boolean), T1 = Object.keys(DB.lacts.t1 || {});
  const big = e.outs.filter((o) => o.big), sm = e.outs.filter((o) => !o.big), CAP = 14;
  const L_ = acts.slice(0, CAP), R_ = big.slice(0, CAP), rest = big.slice(CAP).concat(sm);
  const rows = Math.max(L_.length + (acts.length > CAP ? 1 : 0), R_.length + (rest.length ? 1 : 0), 3), H = 70 + rows * 46, W = 980, cy = 50 + rows * 23;
  const bx = 360, bw = 250, by = cy - 62, bh = 124, frac = (big[0] || e.outs[0] || {}).frac;
  const box = (x, y, w, t1, t2, c, fill) => `<g><rect x="${x}" y="${y}" width="${w}" height="38" rx="7" fill="${fill || "#fff"}" stroke="${c}" stroke-width="1.6"/><text x="${x + 8}" y="${y + 15}" font-size="11.5" font-weight="700" fill="#1D2B3A">${esc(t1)}</text><text x="${x + 8}" y="${y + 30}" font-size="10.5" fill="#455A64">${esc(t2)}</text></g>`;
  let s = `<svg class="laevsvg" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px"><defs><marker id="laah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#78909C"/></marker></defs>`;
  const y0 = (n) => cy - (n * 46) / 2 + 4;
  L_.forEach((a, k) => { const y = y0(L_.length + (acts.length > CAP ? 1 : 0)) + k * 46, c = LA_SC[Math.max(0, T1.indexOf(a.src)) % LA_SC.length];
    s += box(10, y, 290, `กรรมที่ ${fmt0(a.no)} · ${laTm(a.t)}`, `${a.src} → ${laB(a.amt)}`, c, "#F3F8FE");
    s += `<path d="M300,${y + 19} C330,${y + 19} 330,${cy} ${bx},${cy}" fill="none" stroke="${c}" stroke-width="1.8"/>`; });
  if (acts.length > CAP) { const y = y0(L_.length + 1) + L_.length * 46; s += box(10, y, 290, `อีก ${acts.length - CAP} กรรม`, "ดูในตารางรายการกรรม", "#90A4AE"); }
  s += `<path d="M${bx},${by} L${bx + bw},${by} L${bx + bw - 16},${by + bh} Q${bx + bw / 2},${by + bh + 14} ${bx + 16},${by + bh} Z" fill="#E8F5E9" stroke="#2E7D32" stroke-width="2"/>`;
  const lab = String(e.dst_lab), l1 = lab.length > 34 ? lab.slice(0, 33) + "…" : lab;
  s += `<text x="${bx + bw / 2}" y="${by + 22}" text-anchor="middle" font-size="12" font-weight="700" fill="#1B5E20">ถัง : ${esc(l1)}</text>`
    + `<text x="${bx + bw / 2}" y="${by + 44}" text-anchor="middle" font-size="11" fill="#1B5E20">รับ ${acts.length} กรรม = ${laB(e.amt)}</text>`
    + `<text x="${bx + bw / 2}" y="${by + 64}" text-anchor="middle" font-size="11" fill="#1B5E20">+ เงินอื่นในบัญชี</text>`
    + (e.stm ? `<text x="${bx + bw / 2}" y="${by + 88}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1B5E20">เงินบริจาคในถัง ≈ ${frac != null ? (frac * 100).toFixed(1) : "-"} %</text><text x="${bx + bw / 2}" y="${by + 104}" text-anchor="middle" font-size="9.5" fill="#33691E">(ณ รายจ่ายก้อนแรก ; ตามสัดส่วน)</text>`
      : `<text x="${bx + bw / 2}" y="${by + 92}" text-anchor="middle" font-size="11" fill="#B3261E">ผู้รับยังไม่มี statement — ไม่เห็นเงินออก</text>`);
  const nR = R_.length + (rest.length ? 1 : 0);
  R_.forEach((o, k) => { const y = y0(nR) + k * 46, c = o.g === "cash" ? "#546E7A" : laG(o.g);
    s += `<path d="M${bx + bw - 8},${cy} C${bx + bw + 30},${cy} ${bx + bw + 30},${y + 19} 660,${y + 19}" fill="none" stroke="#78909C" stroke-width="1.6" marker-end="url(#laah)"/>`;
    s += box(662, y, 308, `${laTm(o.t)} จ่าย ${laB(o.amt)}`, `${String(o.dst).slice(0, 40)} · บริจาค ≈ ${laB(o.don)}`, c); });
  if (rest.length) { const y = y0(nR) + R_.length * 46, ta = rest.reduce((a, o) => a + o.amt, 0), td = rest.reduce((a, o) => a + o.don, 0);
    s += `<path d="M${bx + bw - 8},${cy} C${bx + bw + 30},${cy} ${bx + bw + 30},${y + 19} 660,${y + 19}" fill="none" stroke="#B0BEC5" stroke-width="1.2" stroke-dasharray="4 3" marker-end="url(#laah)"/>`;
    s += box(662, y, 308, `รายการอื่น ${fmt0(rest.length)} รายการ · ${laB(ta)}`, `บริจาค ≈ ${laB(td)} (ครบในตารางด้านล่าง)`, "#B0BEC5"); }
  s += "</svg>";
  D.innerHTML = `<div class="card laevc"><h2 class="hasx">${IC("flow")} ชุดที่ ${e.n} · ${esc(e.dst_lab)} <small>${esc(e.own || "")} · ${laTm(e.f)} – ${laTm(e.l)}</small><span class="ibxs hx">${ibx("xls", "ส่งออก Excel ชุดนี้ (กรรม + เงินออกจากถังครบทุกรายการ)", 'data-laevx="1"')}</span></h2>
    ${s}<p class="muted" style="font-size:.85em">เส้นจากกรรมสีตามบัญชีรับบริจาคต้นทาง ; เงินออกจากถัง = ยอดจริงทุกบาท ; "บริจาค ≈" = ส่วนเงินบริจาคตามสัดส่วน ณ เวลาที่จ่าย (ไม่ใช่การระบุตัวเงิน)</p>
    ${e.stm ? `<div class="tblwrap"><table class="xt"><thead><tr><th>วันเวลา</th><th>ปลายทาง</th><th>กลุ่ม</th><th class="n">ยอด</th><th class="n">ส่วนเงินบริจาค</th><th class="n">เงินบริจาคในถัง</th></tr></thead><tbody>${e.outs.map((o) => `<tr${o.big ? ' class="labig"' : ""}><td>${laTm(o.t)}</td><td>${esc(o.dst)}</td><td>${o.g === "cash" ? "ถอนเงินสด" : gTag(laG(o.g), laGL(o.g))}</td><td class="n">${laB(o.amt)}</td><td class="n">${laB(o.don)}</td><td class="n">${(o.frac * 100).toFixed(1)}%</td></tr>`).join("")}</tbody></table></div>` : ""}</div>`;
  D.onclick = (ev) => { if (!ev.target.closest("[data-laevx]")) return;
    const rows = [["ประเภทแถว", "เลขกรรม / ลำดับ", "รหัสรายการ", "วันเวลา", "ต้นทาง / ปลายทาง", "ยอด", "ส่วนเงินบริจาค", "สัดส่วนเงินบริจาคในถัง"]]
      .concat(acts.map((a) => ["กรรม", a.no, a.id, a.t, `${a.src_lab} → ${a.dst_lab}`, a.amt, "", ""]))
      .concat(e.outs.map((o, k) => ["เงินออกจากถัง" + (o.big ? " (ก้อนใหญ่)" : ""), k + 1, "", o.t, o.dst, o.amt, o.don, o.frac]));
    download2(fName([`ชุดเหตุการณ์ที่ ${e.n}`, e.dst_lab], "xlsx", `${dTh(e.f)} – ${dTh(e.l)}`), xlsxBlob("ชุดเหตุการณ์", rows, [16, 12, 18, 18, 60, 16, 16, 14])); };
}

/* ---------- ตารางขมวดรวม ---------- */
function laSum() {
  const B = $("#laBody"), L = DB.lacts, S = Object.keys(L.t1 || {}), EL = L.ends_lab || {};
  const endsT = (E, tit) => { const t = Object.values(E).reduce((a, v) => a + v, 0), by = {}; Object.entries(E).forEach(([c, v]) => { const b = (EL[c] || ["U"])[0]; by[b] = (by[b] || 0) + v; });
    return `<div class="card"><h2>${IC("flow")} ${tit} <small>${laB(t)} บาท</small></h2>${laEndsBar(E, 600)}<table class="xt"><thead><tr><th>ไปจบที่</th><th class="n">ยอด (ตามสัดส่วน)</th><th class="n">%</th></tr></thead><tbody>
      ${Object.entries(L.big_lab).map(([b, bl]) => `<tr class="lagrp"><td><span class="dot" style="background:${LA_BC[b]}"></span> <b>${esc(bl)}</b></td><td class="n"><b>${laB(by[b] || 0)}</b></td><td class="n"><b>${t ? ((by[b] || 0) / t * 100).toFixed(2) : "-"}</b></td></tr>`
        + Object.entries(E).filter(([c, v]) => (EL[c] || ["U"])[0] === b && v).map(([c, v]) => `<tr><td style="padding-left:24px">${esc(EL[c][1])}</td><td class="n">${laB(v)}</td><td class="n">${(v / t * 100).toFixed(2)}</td></tr>`).join("")).join("")}</tbody></table></div>`; };
  B.innerHTML = `${laHd("chart", "ตารางขมวดรวม", "ฟ้องเน้นกรรมจากบัญชีรับบริจาคไปบัญชีใคร · ทอดต่อไปเล่าเป็นภาพรวมแบบถังเงิน (เงินปนกันในบัญชี ไม่แยกก้อน)")}<div id="laT1"></div>${endsT(L.endsA, "ตาราง 2 เงินบริจาคที่เข้าบัญชีผู้ได้ประโยชน์ (หมวด ก) ไปจบที่")}${endsT(L.endsAll, "เงินทุกกรรมที่นับ (แถว 2 เป็นต้นไป) ถูกนำไปใช้อะไร")}<div id="laBk"></div>`;
  const rows = L.tab1.slice();
  xtMount($("#laT1"), { id: "lat1", title: "ตาราง 1 กรรมทอดแรก (บัญชีรับบริจาค → ผู้รับ) ขมวดรวมรายผู้รับ × บัญชีต้นทาง", rows, noBar: true,
    cols: [["ผู้รับ", (t) => t.gl, "t", (t) => gTag(laG(t.g), t.gl)]].concat(S.flatMap((s) => [[`${s} กรรม`, (t) => (t.src[s] || [0])[0], "a"], [`${s} ยอด`, (t) => (t.src[s] || [0, 0])[1], "a", (t) => ((t.src[s] || [0])[0] ? laB(t.src[s][1]) : "–")]]))
      .concat([["รวมกรรม", (t) => t.n, "a", (t) => `<b>${fmt0(t.n)}</b>`], ["รวมยอด", (t) => t.amt, "a", (t) => `<b>${laB(t.amt)}</b>`], ["เลขกรรม", (t) => `${t.no1}–${t.no2}`, "t"], ["ช่วงวันที่", (t) => t.f, "t", (t) => `${dTh(t.f)} – ${dTh(t.l)}`], ["กรรมใหญ่สุด", (t) => t.max, "a", (t) => laB(t.max)]]),
    sum: (R) => `รวม ${fmt0(L.n_cnt)} กรรม ${laB(R.reduce((a, t) => a + t.amt, 0))} บาท`, xl: () => ["ตาราง 1 กรรมทอดแรก ขมวดรวมรายผู้รับ"],
    note: "แต่ละแถว = กลุ่มผู้รับ ; เลขกรรม = กรรมแรก–กรรมสุดท้ายของกลุ่ม (เรียงตามเวลาทั้งคดี มีกรรมของกลุ่มอื่นคั่น) — รายการครบในหน้า รายการกรรม" });
  xtMount($("#laBk"), { id: "labk", title: "ถังเงินรายบัญชีผู้รับ (กรรมที่นับ)", rows: LAD.bucket, ph: "ค้นหา ชื่อ เลขบัญชี",
    cols: [["ผู้รับ", (b) => b.lab, "t", (b) => `${esc(b.lab)}<br>${gTag(laG(b.g), b.gl)}`], ["ผู้ต้องหา", (b) => b.own || "", "t"], ["statement", (b) => (b.stm ? "มี" : "ไม่มี"), "t"],
      ["กรรม", (b) => b.n, "a"], ["เงินบริจาคที่รับ", (b) => b.amt, "a", (b) => laB(b.amt)], ["เงินเข้าทั้งหมดในบัญชี", (b) => b.inn, "a", (b) => (b.stm ? laB(b.inn) : "–")],
      ["เลขกรรม", (b) => b.nos, "t", (b) => `<small>${esc(b.nos.length > 80 ? b.nos.slice(0, 80) + "…" : b.nos)}</small>`], ["ไปจบที่", () => "", "x", (b) => laEndsBar(b.ends)]],
    facets: [["g", "ทุกกลุ่ม", (b) => b.gl], ["stm", "มี / ไม่มี statement", (b) => (b.stm ? "มี statement" : "ยังไม่มี statement")], ["own", "ทุกผู้ต้องหา", (b) => b.own || "(ไม่ระบุ)"]],
    sum: (R) => laB(R.reduce((a, b) => a + b.amt, 0)) + " บาท", xl: () => ["ถังเงินรายบัญชีผู้รับ"], sort0: [[4, -1]],
    note: "ถัง = บัญชีผู้รับ : เงินบริจาคที่รับ (กรรม) ปนกับเงินอื่นที่เข้าบัญชี ; ไปจบที่ = เงินบริจาคส่วนนี้ไปจบที่ใดตามสัดส่วน" });
}

/* ---------- เงินส่วนอื่นที่อาจนำไปฟอก ---------- */
function laOth() {
  const B = $("#laBody"), L = DB.lacts, O = L.other || {}, C_ = L.cats, cc = DB.inv && DB.inv.flow && DB.inv.flow.cc;
  const gl = (g) => laGL(g), kv = (o) => Object.entries(o || {}).map(([g, v]) => `${gl(g)} ${Array.isArray(v) ? `${fmt0(v[0])} ครั้ง ${M(v[1])}` : M(v)}`).join(" · ");
  const kt = (o) => Object.values(o || {}).reduce((a, v) => a + (Array.isArray(v) ? v[1] : v), 0);
  const it = [
    ["ถอนเงินสดจากบัญชีรับบริจาค", `${fmt0(O.cash.n)} ครั้ง ${M(O.cash.amt)} — ฝากเข้าบัญชีอื่นที่จับคู่ได้ ${M(kt(O.cash.pair))} (${kv(O.cash.pair)}) · ไม่พบรายการฝาก ${fmt0(O.cash.nopair[0])} ครั้ง ${M(O.cash.nopair[1])}`, "ขอใบถอน / ภาพกล้องวงจรปิด / ใบนำฝาก"],
    ["เงินทอนจากกลุ่มช่าง / ผู้ขายที่ดิน / ผู้ทำบัญชี กลับเข้าบัญชีผู้ต้องหา-ญาติ", `โอน ${M(kt(O.kick))} (${kv(O.kick)}) + ถอนสด-ฝาก ${M(kt(O.kick_cash))} (${kv(O.kick_cash)}) — จากผู้ต้องหาร่วม ${fmt0(C_.K.n)} รายการ ${M(C_.K.amt)} ; จากรายอื่น ${fmt0(C_.K2.n)} รายการ ${M(C_.K2.amt)} (ทอดถัดไป บรรยายประกอบ ไม่นับกรรมเพิ่ม)`, "ขอ statement ผู้รับเหมาที่ยังไม่มี"],
    ["ชำระบัตรเครดิตส่วนตัว", `${cc ? `ชำระค่าบัตรทั้งหมด ${M(cc.total)} — จากบัญชีรับบริจาค ${M((cc.src || []).filter((x) => x[1]).reduce((a, x) => a + x[2], 0))} ; ` : ""}เงินบริจาคที่ไปจบที่บัตรเครดิต (ตามสัดส่วน ทุกทอด) ${M(O.card_all)}`, "อายัดยอดค้าง / ขอหลักฐานชำระ"],
    ["ซื้อประกัน / กองทุน / สลาก", `จ่ายตรงจากบัญชีรับบริจาค ${fmt0(O.inv_direct[0])} กรรม ${M(O.inv_direct[1])} ; รวมทุกทอด (ตามสัดส่วน) ${M(O.inv_all)}`, "ยึด / อายัดกรมธรรม์ หน่วยลงทุน"],
    ["ซื้อที่ดิน / จ่ายผู้ขายที่ดิน", `จ่ายตรงจากบัญชีรับบริจาค ${fmt0(O.lnd_direct[0])} กรรม ${M(O.lnd_direct[1])} ; รวมทุกทอด (ตามสัดส่วน) ${M(O.lnd_all)}`, "เอกสารซื้อขาย / โฉนด"],
    ["เงินวนกลับเข้าบัญชีรับบริจาค", `${M(O.back)} (ตามสัดส่วน) — ทำให้ยอดเงินบริจาคดูสูงขึ้น / อำพรางที่มา (ข้อสันนิษฐาน)`, "ตรวจเหตุการณ์รายครั้ง"],
    ["บริษัทของผู้ต้องหาที่ 1 (กลุ่มบริษัท)", `เงินออกจากบัญชีบริษัท : ${Object.entries(O.pco_out || {}).slice(0, 6).map(([g, v]) => `${g === "cash" ? "ถอนเงินสด" : gl(g)} ${M(v)}`).join(" · ")}`, "ต้นทางเงินเข้าบริษัท (เช็ค / เงินสด) ยังพิสูจน์ไม่ได้ — ขอภาพเช็ค"],
    ["บัญชีต้องสงสัยที่ระบุตัว / กลุ่มทริป (หมวด ง)", `จ่ายตรงจากบัญชีรับบริจาค ${fmt0(O.D[0])} รายการ ${M(O.D[1])}`, "รอพิสูจน์ — ขอ statement / สอบปากคำ ก่อนยกเป็นกรรม"],
    ["เงินรายย่อยจำนวนมากเข้าบัญชีส่วนตัว (เบาะแส)", (O.small || []).slice(0, 3).map((x) => `${x[1]} ${x[0]} ${x[2]} รับ ${fmt0(x[3])} รายการ ${M(x[4])} จาก ${fmt0(x[5])} ผู้โอน`).join(" · ") + " (รายการละไม่ถึง 20,000)", "ตรวจว่ามีการประกาศให้โอนเข้าบัญชีส่วนตัวหรือไม่ — ห้ามสรุปว่าเป็นเงินบริจาค"],
    ["ปลายทางยังไม่ทราบ (หมวด จ ซ + ทอดต่อไปที่พิสูจน์ไม่ได้)", `บุคคล-บริษัทอื่น ${fmt0(O.E[0])} รายการ ${M(O.E[1])} ; ระบุปลายทางไม่ได้ ${fmt0((C_.N || {}).n || 0)} รายการ ${M((C_.N || {}).amt || 0)} ; ทอดต่อไปที่พิสูจน์ไม่ได้ (ตามสัดส่วน) ${M(O.U)}`, "รอพิสูจน์ — ขอ statement ปลายทางรายใหญ่ตามลำดับยอด"],
    ["คงอยู่ในบัญชี", `${M(O.rem)} ณ วันสุดท้ายของ statement (ตามสัดส่วน)`, "อายัด"]];
  B.innerHTML = `${laHd("coin", "เงินส่วนอื่นที่อาจนำไปฟอก", "ครบทุกประเด็น · ตัวเลขจากระบบ · ไม่สรุปเจตนา")}<div class="card"><div class="tblwrap"><table class="xt"><thead><tr><th>#</th><th>ประเด็น</th><th>ตัวเลข</th><th>ต้องทำต่อ</th></tr></thead><tbody>${it.map(([a, b, c], i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td class="muted">${esc(c)}</td></tr>`).join("")}</tbody></table></div></div>`;
}

/* ---------- ผู้บริจาคที่เป็นพยาน ---------- */
function laWit() {
  const B = $("#laBody"), L = DB.lacts, W = LAD.wit || [], M_ = L.wit_meta || {}, VST = M_.vst || {}, K = (DB.formal || {}).kpi || {}, DN = (DB.formal || {}).donors || {};
  const VC = { ok: "#2E7D32", okx: smc("grn", "#558B2F"), in: "#1565C0", part: smc("yel", "#EF6C00"), cash: "#6D4C41", nf: "#C62828", cov: "#78909C", na: "#B0BEC5", nd: "#B0BEC5" };
  B.innerHTML = `${laHd("users", "ผู้บริจาค : ภาพรวม + ผู้ที่เป็นพยาน", `ทะเบียนฝ่ายสอบสวน${M_.as_of ? " ณ " + esc(M_.as_of) : ""} · ไม่มีตารางรายชื่อผู้บริจาคทั้งหมด`)}
    <div class="acards"><div class="acard tot" style="--c:#E0A800"><span class="acv">${M(K.donor_in || 0)}</span><span class="acl">เงินบริจาคเข้าบัญชีรับบริจาค</span><span class="acs">${fmt0(K.donor_n || 0)} ครั้ง</span></div>
      <div class="acard" style="--c:#00897B"><span class="acv">${fmt0(DN.unique || 0)}</span><span class="acl">ผู้บริจาคที่ระบุตัวได้ (ราย)</span><span class="acs">ภาพรวม — ไม่แจกแจงรายชื่อ</span></div>
      <div class="acard" style="--c:#8E24AA"><span class="acv">${fmt0(M_.n_acc || 0)}</span><span class="acl">ผู้กล่าวหา (แถว)</span><span class="acs">${fmt0(W.filter((w) => w.role === "ผู้กล่าวหา").length)} รายการโอน</span></div>
      <div class="acard" style="--c:#EF6C00"><span class="acv">${fmt0(M_.n_vw || 0)}</span><span class="acl">พยานผู้เสียหาย (ราย)</span><span class="acs">${fmt0(W.filter((w) => w.role !== "ผู้กล่าวหา").length)} รายการโอน</span></div></div>
    <div id="laW"></div>`;
  xtMount($("#laW"), { id: "lawit", title: "รายการโอนของผู้บริจาคที่เป็นพยาน (ตามทะเบียนฝ่ายสอบสวน) เทียบ statement", rows: W, ph: "ค้นหา ชื่อ เลขบัญชี",
    cols: [["ฐานะ", (w) => w.role, "t"], ["ชื่อ", (w) => w.name, "t"], ["วันที่", (w) => w.d || w.dx, "t", (w) => (w.d ? dTh(w.d) : esc(w.dx))], ["ยอด", (w) => +w.amt || 0, "a", (w) => (w.amt != null ? laB(w.amt) : "–")],
      ["บัญชีผู้โอน", (w) => `${w.sb} ${w.sa}`, "t"], ["บัญชีรับบริจาค", (w) => w.da, "t"], ["วัตถุประสงค์", (w) => w.pur, "t"],
      ["ผลเทียบ statement", (w) => VST[w.v] || w.v, "t", (w) => `<span class="lact" style="--c:${VC[w.v] || "#90A4AE"}" title="${esc(w.vt || "")}">${esc(VST[w.v] || w.v || "")}</span>`], ["พงส.", (w) => w.off, "t"]],
    facets: [["role", "ทุกฐานะ", (w) => w.role], ["v", "ทุกผลเทียบ", (w) => VST[w.v] || w.v], ["da", "ทุกบัญชีรับบริจาค", (w) => w.da]],
    sum: (R) => laB(R.reduce((a, w) => a + (+w.amt || 0), 0)) + " บาท", xl: () => ["ผู้บริจาคที่เป็นพยาน เทียบ statement"],
    note: "ผู้กล่าวหา / พยานผู้เสียหาย ตามทะเบียนฝ่ายสอบสวน ใช้ประกอบภาพรวมของผู้บริจาคทั้งหมด — ไม่ใช้ตัดกรรม (แนวทางร่างฟ้อง 9 ธ.ค. 69) ; ผลเทียบ statement เป็นการจับคู่ด้วยเลขบัญชี / ชื่อ / วันที่-ยอด ต้องตรวจทาน" });
}
window.pLacts = pLacts;
