/* ---------- คำให้การ / การสอบปากคำ (ผู้ใช้สั่ง 5 ธ.ค. 69 "ออกแบบให้ง่ายต่อการกดดู กรอง และดูรายละเอียดคำให้การทั้งหมด") ----------
   หน้าเดียวรวมทุกปากคำ 3 หน้าย่อย (WTV):
     reg  = ทะเบียนการสอบปากคำ — การ์ดสถานะรายฐานะ (กดแถบสี = กรอง) + ตารางรายบุคคล (xtMount id wtreg) กดแถว = อ่านคำให้การ
     read = อ่านคำให้การ — รายชื่อซ้าย (ค้นทั้งข้อความคำให้การ / ฐานะ / ขอบเขต) อ่านขวา + ‹ › เรียงตามรายชื่อ ; ส่งออก Word / Excel ครบทุกราย
     cal  = นัดหมาย — ทุกหมายเรียกตามวันนัด (เลยวันนัด / วันนี้ / 7 วัน / ถัดไป / มาพบแล้ว) (xtMount id wtcal)
   ข้อมูล people() + witData() + witSec() + pplModal() ใน app.js (DB.wit จาก webapp/witness_data.py) — ห้ามเขียนชื่อบุคคลในไฟล์นี้ */
let WTV = "reg", WTP = -1, WTQ = "", WTR = "", WTS = "done";
const WTV_T = [["reg", "ทะเบียนการสอบปากคำ", "list"], ["read", "อ่านคำให้การ", "doc"], ["cal", "นัดหมาย", "cal"]];
const WTSC = [["done", "สอบแล้ว"], ["stm", "มีสรุปคำให้การ"], ["all", "ทุกคน"]];
const WTG = [["ok", "สอบแล้ว", smc("grn", "#43A047"), (s) => WDONE.has(s)], ["sent", "ออกหมายแล้ว รอมาพบ", smc("yel", "#E0A800"), (s) => s === "sent"], ["nosh", "ยังไม่มาพบ", "#C62828", (s) => s === "nosh"], ["none", "ยังไม่ออกหมาย / ไม่มีข้อมูล", smc("gry", "#9E9E9E"), (s) => s === "none" || !s]];
const WTPER = { over: ["เลยวันนัด ยังไม่มาพบ", "#C62828", "warn"], today: ["นัดวันนี้", smc("yel", "#00264D"), "cal"], week: ["ภายใน 7 วัน", smc("yel", "#E0A800"), "cal"], later: ["นัดถัดไป", "#1565C0", "cal"], nod: ["ไม่ระบุวันนัด", smc("gry", "#9E9E9E"), "cal"], past: ["มาพบแล้ว", smc("grn", "#43A047"), "check"] };
const wtP2 = (x) => String(x).padStart(2, "0");
const wtToday = () => isoNow().slice(0, 10);
const wtAdd = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${wtP2(x.getMonth() + 1)}-${wtP2(x.getDate())}`; };
const wtRows = () => people().map((p, i) => ({ p, i, w: p.w })).filter((r) => r.w);
const wtR0 = (w) => (w.roles.length ? w.roles[0] : "-");
const wtHasS = (w) => (w.s || []).length > 0;
const wtHasO = (w) => (w.o || []).length > 0;                     // ข้อมูลจากแหล่งอื่น (ตามข่าว / หน่วยงานอื่น) = หมายเหตุ ไม่นับเป็นการสอบปากคำ (ผู้ใช้สั่ง 9 ธ.ค. 69)
const wtSL = (w) => (w.st === "stmt" ? "มีสรุป" : w.st === "file" ? "รอสรุป" : wtHasS(w) ? "มีสรุป" : wtHasO(w) ? "แหล่งอื่น (หมายเหตุ)" : "");
const wtEv0 = (w) => w.ev.find((e) => e.st === "done") || w.ev[w.ev.length - 1] || {};
const wtIss = (w) => { const e = wtEv0(w); return [e.iss, e.deed ? "โฉนด " + e.deed : "", e.det].filter(Boolean).join(" · "); };
const wtHay = (r) => { const w = r.w; return [r.p.name, w.n, ...w.roles.map((x) => WROLE[x][0]), ...w.ev.map((e) => [e.sec, e.iss, e.det, e.deed, e.note, e.off, e.stn].join(" ")),
  ...[...(w.s || []), ...(w.o || [])].map((s) => [s.ot, s.stance, s.sum, ...(s.said || []), [].concat(s.docs || []).join(" "), ...(s.chk || []), s.officer, ...((s.tx && s.tx.rows) || []).map((x) => x.join(" "))].join(" ")), ...(w.x || []), ...wtSrcT(w)].join(" ").toLowerCase(); };
const wtSrcT = (w) => (window.docForWit && window.docTextOf ? docForWit(w).map((d) => docTextOf(d.id) || "") : []);   // ข้อความจากไฟล์ต้นฉบับคำให้การ (docs/doctext.enc ; โหลดเมื่อเปิดหน้าอ่าน)
const wtMatch = (r, q) => { const ws = q.trim().toLowerCase().split(/\s+/).filter(Boolean); if (!ws.length) return true; const h = wtHay(r); return ws.every((x) => h.includes(x)); };
const wtRx = (q) => { const ws = q.trim().split(/\s+/).filter((x) => x.length > 1); return ws.length ? new RegExp(ws.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "i") : null; };
function wtSnip(r, q) {                                                  // ข้อความรอบคำที่ค้นพบ (แสดงใต้ชื่อในรายชื่อ)
  const rx = wtRx(q); if (!rx) return "";
  const w = r.w, T = [...(w.s || []), ...(w.o || [])].flatMap((s) => [s.stance, s.sum, ...(s.said || []), ...(s.chk || []), ...((s.tx && s.tx.rows) || []).map((x) => x.join(" "))]).concat(w.ev.map((e) => [e.iss, e.det, e.note].join(" "))).concat(wtSrcT(w)).filter(Boolean);
  for (const t of T) { const m = rx.exec(t); if (!m) continue; const a = Math.max(0, m.index - 40), b = Math.min(t.length, m.index + m[0].length + 60);
    return (a ? "…" : "") + esc(t.slice(a, b)).replace(new RegExp(rx.source, "gi"), (x) => `<mark>${x}</mark>`) + (b < t.length ? "…" : ""); }
  return "";
}
function wtMark(el, q) {                                                 // ไฮไลต์คำค้นในเนื้อหาคำให้การ + คลี่กล่องที่มีคำค้น
  const rx = wtRx(q); if (!rx || !el) return;
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = []; while (tw.nextNode()) L.push(tw.currentNode);
  L.forEach((n) => { if (!rx.test(n.nodeValue) || n.parentNode.closest("button, script, style")) return; const s = document.createElement("span"); s.innerHTML = esc(n.nodeValue).replace(new RegExp(rx.source, "gi"), (x) => `<mark>${x}</mark>`); n.replaceWith(...s.childNodes); });
  el.querySelectorAll("details").forEach((d) => { if (d.querySelector("mark")) d.open = true; });
}
const wtNavH = () => `<div class="frow subnav only-m" style="margin-bottom:10px">${WTV_T.map(([k, l, ic]) => `<button class="chip ${WTV === k ? "on" : ""}" data-wtv="${k}">${IC(ic, 15)} ${l}</button>`).join("")}</div>`;
const wtAccC = () => (typeof perOn === "function" && perOn() && typeof pplAccH === "function" ? [["บัญชี", (r) => ((r.p && r.p.accs) || []).map((a) => `${a.bank || ""} ${a.acc}`.trim()).join(" ; "), "t", (r) => pplAccH((r.p && r.p.accs) || [])]] : []);   // เลขบัญชีของบุคคล (ผู้ใช้สั่ง 11 ธ.ค. 69)
const wtNm = (r) => `<span class="pnm">${r.p.img ? thumbEl(r.p.img, "pth") : `<span class="pth">${IC(r.p.org ? "build" : "user", 16)}</span>`}<span><b>${esc(r.p.name)}</b>${r.p.note ? `<small>${esc(r.p.note)}</small>` : ""}</span></span>`;
const wtStmIc = (w) => (w.st === "stmt" ? `<span class="wst" style="--c:#1B5E20" title="มีสรุปคำให้การ">${IC("doc", 13)}สรุปแล้ว</span>` : w.st === "file" ? `<span class="wst" style="--c:#E0A800" title="มีไฟล์บันทึกคำให้การ รอผู้วิเคราะห์สรุป">${IC("doc", 13)}รอสรุป</span>` : wtHasS(w) ? `<span class="wst" style="--c:#1B5E20" title="มีสรุปการสอบปากคำ">${IC("doc", 13)}สรุปแล้ว</span>` : WDONE.has(w.st) ? '<span class="muted" title="สอบแล้วตามชีต ยังไม่มีไฟล์บันทึกคำให้การ">ยังไม่มีไฟล์</span>' : wtHasO(w) ? `<span class="wst" style="--c:#607D8B" title="${esc(w.o.map((o) => o.ot).join(" / "))} — หมายเหตุ ไม่ใช่การสอบปากคำของหน่วย">${IC("book", 13)}แหล่งอื่น</span>` : WDONE.has(w.st) ? '<span class="muted" title="สอบแล้วตามชีต ยังไม่มีไฟล์บันทึกคำให้การ">ยังไม่มีไฟล์</span>' : "");
const wtCatL = (p) => { const c = (DB.pcats || []).find((x) => x[0] === p.cat) || ["oth", "อื่นๆ", "#757575"]; return [c[1].split(" (")[0], c[2]]; };
function wtBar(R) {                                                      // แถบสถานะการสอบ (กดชิ้นสี = กรองฐานะนั้น + สถานะนั้น)
  return `<span class="wtbar">${WTG.map(([g, l, c, f]) => { const n = R.filter((r) => f(r.w.st)).length; return n ? `<i data-wtg="${g}" style="flex:${n};background:${c}" title="${l} ${n} ราย"></i>` : ""; }).join("")}</span>`;
}
function wtOpen(i, from) {                                                // เปิดอ่านคำให้การของบุคคล (ดัชนี people())
  WTV = "read"; WTP = i;
  if (!wtList().some((r) => r.i === i)) { WTS = "all"; WTR = ""; WTQ = ""; }
  if (TAB !== "wit") go("wit"); else { render(); }
  if (!isWide()) scrollTo(0, 0);
}
window.wtOpen = wtOpen;
function pWit() {
  const m = $("#main");
  if (!DB.wit) { m.innerHTML = `${wtNavH()}<div class="card"><h2>${IC("doc")} คำให้การ</h2><p class="muted">ยังไม่มีข้อมูลคำให้การในชุดข้อมูลนี้ — สร้างข้อมูลเว็บใหม่ (build_data)</p></div>`; return; }
  if (window.accHubTabs) accHubTabs();
  if (WTV === "plan" && window.accHubPage) accHubPage("wit"); else if (WTV === "read") wtRead(); else if (WTV === "cal") wtCal(); else wtReg();
  if (WTV === "plan") m.insertAdjacentHTML("afterbegin", wtNavH());
  const ex = m.onclick;
  m.onclick = (e) => { const b = e.target.closest("[data-wtv]"); if (b) { WTV = b.dataset.wtv; render(); scrollTo(0, 0); return; } if (ex) ex(e); };
}
const wtHd = (ic, t, eb, acts) => `<div class="br-hd"><div><span class="eyebrow">${eb}</span><h1>${IC(ic, 24)} ${t}</h1></div><div class="br-act">${acts || ""}</div></div>`;
const WT_NOTE = "ผู้ต้องหา / พยาน / ผู้เสียหาย ตามแท็บหมายเรียกของชีตชุดทำคดี (มาพบแล้ว = สอบแล้ว) ; คำให้การโดยสรุปจัดทำโดยผู้วิเคราะห์จากไฟล์บันทึกคำให้การในโฟลเดอร์คำให้การ — ต้องตรวจทานกับต้นฉบับ ; สอบแล้วแต่ยังไม่มีไฟล์ = วางไฟล์ที่โฟลเดอร์ 1_ต้นฉบับคำให้การ แล้วสร้างข้อมูลเว็บใหม่ ; การสอบปากคำยึดคำให้การที่พนักงานสอบสวนของหน่วยผู้ทำคดีบันทึกเป็นหลัก — ข้อมูลตามข่าว หรือการให้ถ้อยคำต่อหน่วยงานอื่น อยู่ในส่วน ข้อมูลจากแหล่งอื่น (หมายเหตุ) ไม่นับเป็นการสอบปากคำ";

/* ---------- ทะเบียนการสอบปากคำ ---------- */
function wtReg() {
  const m = $("#main"), A = wtRows(), CAT = DB.pcats || [];
  const ord = (r) => WROLE_O.indexOf(wtR0(r.w)), sk = (w) => w.st || "u";
  const rows = A.slice().sort((a, b) => (ord(a) < 0 ? 9 : ord(a)) - (ord(b) < 0 ? 9 : ord(b)) || WST_ORD.indexOf(a.w.st) - WST_ORD.indexOf(b.w.st) || String(b.w.d || b.w.dn).localeCompare(String(a.w.d || a.w.dn)) || a.p.name.localeCompare(b.p.name, "th"));
  const nS = A.filter((r) => (r.w.s || []).some((s) => s.kind === "doc")).length, nD = A.filter((r) => WDONE.has(r.w.st)).length, nF = A.filter((r) => r.w.st === "file").length;
  const card = (k, c, ic, v, l, s, R, tot) => `<button class="acard${tot ? " tot" : ""}" data-wtk="${k}" style="--c:${c}"><span class="aic">${IC(ic, 24)}</span><span class="acv">${v}</span><span class="acl">${l}</span><span class="acs">${s}</span>${R ? wtBar(R) : ""}</button>`;
  m.innerHTML = `${wtNavH()}${wtHd("list", "ทะเบียนการสอบปากคำ", "ผู้ต้องหา · พยาน · ผู้เสียหาย — สถานะหมายเรียกและคำให้การรายบุคคล", `${ibx("doc", "สรุปคำให้การ (Word) — ตามตัวกรอง ครบทุกราย", 'data-wta="word"')}${ibx("xls", "ทะเบียน + หมายเรียกทุกรายการ + คำให้การ + รายการเงิน (Excel) — ตามตัวกรอง", 'data-wta="xls"')}${window.docUpload ? ibx("upload", "อัปโหลดคำให้การ (.docx) — อ่านในเบราว์เซอร์ จับคู่ผู้ให้ถ้อยคำ แล้วส่งเข้าคดี", 'data-wta="up"') : ""}${infoI(WT_NOTE + " ; ข้อมูล ณ " + (DB.wit.made || ""))}`)}
    <div class="acards wtcards">${card("all|", "#00264D", "users", fmt0(A.length), "ทุกปากคำตามหมายเรียก", `สอบแล้ว ${fmt0(nD)} · มีสรุปคำให้การ ${fmt0(nS)}`, A, 1)}
      ${WROLE_O.map((k) => { const R = A.filter((r) => wtR0(r.w) === k), d = R.filter((r) => WDONE.has(r.w.st)).length; return R.length ? card(`role|${k}`, WROLE[k][1], k === "sus" ? "scale" : k === "vic" ? "coin" : "user", fmt0(R.length), WROLE[k][0], `สอบแล้ว ${fmt0(d)} · ยังไม่สอบ ${fmt0(R.length - d)}`, R) : ""; }).join("")}
      ${card("read|stm", "#1B5E20", "doc", fmt0(nS), "มีสรุปคำให้การ", `อ่านคำให้การ ›${nF ? ` · ไฟล์รอสรุป ${nF}` : ""}`)}</div>
    ${window.invSumH && DB.inv ? accd(`${IC("list", 15)} สรุปตามทะเบียนฝ่ายสอบสวน (ผู้ต้องหา · ผู้กล่าวหา · พยานผู้เสียหาย · พยาน · เทียบ statement)`, DB.inv.sum && DB.inv.sum.as_of ? `ข้อมูล ณ ${esc(DB.inv.sum.as_of)}` : "", invSumH({ wit: 1 })) : ""}
    <div id="wtX"></div>`;
  const per = (w) => (w.d ? w.d.slice(0, 7) : w.dn ? w.dn.slice(0, 7) : "");
  const mL = (ym) => (ym ? dTh(ym + "-01").replace(/^1\s*/, "") : "");
  const cols = [["ชื่อ", (r) => r.p.name, "t", wtNm], ...wtAccC(),
    ["ฐานะ", (r) => r.w.roles.map((x) => WROLE[x][0]).join(" / "), "t", (r) => witRoleH(r.w)],
    ["หมวดหมายเรียก", (r) => wtEv0(r.w).sec || "", "t", (r) => `<span class="wtsm">${esc(wtEv0(r.w).sec || "")}</span>`],
    ["ประเด็น / รายละเอียด", (r) => wtIss(r.w), "t", (r) => `<span class="psay">${esc(wtIss(r.w))}</span>`],
    ["การสอบปากคำ", (r) => (WIS[r.w.st] || WIS[""])[0], "t", (r) => witStH(r.w)],
    ["วันที่สอบ / นัด", (r) => r.w.d || r.w.dn || "", "d", (r) => (r.w.d ? dTh(r.w.d) : r.w.dn ? `<span class="muted">นัด ${dTh(r.w.dn)}</span>` : "")],
    ["พงส.", (r) => witOff(r.w), "t", (r) => `<span class="wtsm">${esc(witOff(r.w))}</span>`],
    ["คำให้การ", (r) => wtSL(r.w), "t", (r) => wtStmIc(r.w)],
    ["ให้การโดยย่อ", (r) => (wtHasS(r.w) ? witSay(r.w) : ""), "t", (r) => (wtHasS(r.w) ? `<span class="psay">${esc(witSay(r.w))}</span>` : "")]];
  const has = (g, v) => rows.some((r) => g(r) === v);
  const facets = [["role", "ทุกฐานะ", (r) => wtR0(r.w), WROLE_O.filter((k) => has((r) => wtR0(r.w), k)).map((k) => [k, WROLE[k][0], WROLE[k][1]])],
    ["st", "ทุกสถานะการสอบ", (r) => sk(r.w), WST_ORD.map((k) => [k || "u", WIS[k][0], WIS[k][1]]).filter(([k]) => has((r) => sk(r.w), k))],
    ["sec", "ทุกหมวดหมายเรียก", (r) => wtEv0(r.w).sec || ""],
    ["off", "ทุก พงส.", (r) => witOff(r.w)],
    ["mon", "ทุกเดือน", (r) => per(r.w), [...new Set(rows.map((r) => per(r.w)).filter(Boolean))].sort().reverse().map((v) => [v, mL(v)])],
    ["cat", "ทุกกลุ่ม", (r) => r.p.cat, CAT.filter((c) => has((r) => r.p.cat, c[0])).map((c) => [c[0], c[1].split(" (")[0], c[2]])]];
  let R = rows;
  const X = xtMount($("#wtX"), { id: "wtreg", title: "รายชื่อตามหมายเรียก + ทะเบียนฝ่ายสอบสวน", ph: "ค้นหาชื่อ / ประเด็น / พงส. / ข้อความในคำให้การ", rows, cols, facets, sort0: [],
    search: (r) => wtHay(r), onRow: (r) => wtOpen(r.i), xl: "ทะเบียนการสอบปากคำ", note: "กดแถว = อ่านคำให้การและรายละเอียดหมายเรียกของบุคคลนั้น",
    onUpdate: (L) => { R = L; wtKSync("wtreg"); } });
  m.onclick = (e) => { const b = e.target.closest("[data-wtk],[data-wta]"); if (!b) return;
    if (b.dataset.wta) return b.dataset.wta === "up" ? docUpload("wit") : b.dataset.wta === "word" ? wtWord(R, wtFLab("wtreg")) : wtXls(R, wtFLab("wtreg"));
    const [k, v] = b.dataset.wtk.split("|"), S = xtS("wtreg"), gi = e.target.closest("i[data-wtg]"), was = b.classList.contains("on") && !(S.f.st && S.f.st.size);
    if (k === "read") { WTV = "read"; WTS = "stm"; WTR = ""; WTQ = ""; WTP = -1; render(); scrollTo(0, 0); return; }
    S.f = {};                                                           // การ์ด = เลือกทีละชุด ; กดการ์ดเดิมซ้ำ = ล้าง ; กดชิ้นสีในแถบ = ฐานะนั้น + สถานะนั้น
    if (k === "role" && (!was || gi)) S.f.role = new Set([v]);
    if (gi) { const G = WTG.find((x) => x[0] === gi.dataset.wtg); S.f.st = new Set([...new Set(rows.map((r) => sk(r.w)))].filter((x) => G[3](x === "u" ? "" : x))); }
    X.upd(); };
}
function wtKSync(id) {
  const S = xtS(id), on = (k) => S.f[k] && S.f[k].size;
  $$(".wtcards .acard[data-wtk]").forEach((b) => { const [k, v] = b.dataset.wtk.split("|"); b.classList.toggle("on", k === "all" ? !Object.values(S.f).some((x) => x.size) : k === "role" ? !!(on("role") && S.f.role.size === 1 && S.f.role.has(v)) : false); });
}
const wtFLab = (id) => { const S = xtS(id), f = Object.entries(S.f).filter(([, v]) => v.size).map(([k, v]) => [...v].map((x) => (k === "role" ? (WROLE[x] || [x])[0] : k === "st" ? (WIS[x === "u" ? "" : x] || [x])[0] : x)).join(" / ")); return (f.length ? f.join(" · ") : "ทุกปากคำ") + (S.q ? ` · ค้น "${S.q}"` : ""); };

/* ---------- อ่านคำให้การ ---------- */
function wtList() {
  const ws = WTQ.trim();
  return wtRows().filter((r) => (!WTR || r.w.roles.includes(WTR)) && (WTS === "all" || (WTS === "stm" ? wtHasS(r.w) || r.w.st === "file" : WDONE.has(r.w.st))) && wtMatch(r, ws))
    .sort((a, b) => (wtHasS(b.w) - wtHasS(a.w)) || String(b.w.d || b.w.dn || "").localeCompare(String(a.w.d || a.w.dn || "")) || a.p.name.localeCompare(b.p.name, "th"));
}
function wtRead() {
  if (!wtRead._w && !WTQ.trim() && WTS !== "all" && !wtList().length) { const s0 = WTS; for (const k of ["stm", "done", "all"]) { if (k === s0) continue; WTS = k; if (wtList().length) break; } if (WTS !== s0) wtRead._w = 1; }   // ขอบเขตเริ่มต้นไม่มีรายชื่อ = ขยายให้เอง (ครั้งเดียว ; ทดสอบผู้ใช้ 10 ธ.ค. 69)
  const m = $("#main"), A = wtRows(), L = wtList(), wide = isWide();
  if (WTP >= 0 && !A.some((r) => r.i === WTP)) WTP = -1;
  const cur = WTP >= 0 ? A.find((r) => r.i === WTP) : wide ? L[0] : null, pos = cur ? L.findIndex((r) => r.i === cur.i) : -1;
  const base = A.filter((r) => WTS === "all" || (WTS === "stm" ? wtHasS(r.w) || r.w.st === "file" : WDONE.has(r.w.st)));
  const chip = (attr, on, l, n, c) => `<button class="chip${c ? " gchip" : ""}${on ? " on" : ""}" ${attr}${c ? ` style="--c:${c}"` : ""}>${c ? `<span class="dot" style="background:${c}"></span>` : ""}${l}${n != null ? ` <small class="muted">${n}</small>` : ""}</button>`;
  const item = (r) => { const w = r.w, s = (w.s || [])[0] || ((w.o || [])[0] ? { sum: `[${w.o[0].ot}] ${w.o[0].stance || w.o[0].sum || ""}` } : null), sn = WTQ.trim() ? wtSnip(r, WTQ) : "";
    return `<button class="wti${cur && cur.i === r.i ? " on" : ""}" data-wtp="${r.i}" style="--c:${(WROLE[wtR0(w)] || [0, "#9E9E9E"])[1]}">${witStH(w, true)}<b>${esc(r.p.name)}</b>
      <span class="m">${witRoleH(w)}${w.d ? `สอบ ${dTh(w.d)}` : w.dn ? `นัด ${dTh(w.dn)}` : ""}${witOff(w) ? ` · ${esc(witOff(w).split(" (")[0])}` : ""}</span>
      ${sn || (s && (s.stance || s.sum)) ? `<span class="x">${sn || esc(s.stance || s.sum)}</span>` : ""}</button>`; };
  const list = `<div class="card wtlf"><label class="sbox">${IC("search", 16)}<input type="search" id="wtQ" value="${esc(WTQ)}" placeholder="ค้นในคำให้การ / ชื่อ / พงส. / ยอดเงิน"></label>
      <div class="wtf">${chip('data-wtr=""', !WTR, "ทุกฐานะ", base.length)}${WROLE_O.map((k) => { const n = base.filter((r) => r.w.roles.includes(k)).length; return n ? chip(`data-wtr="${k}"`, WTR === k, WROLE[k][0], n, WROLE[k][1]) : ""; }).join("")}</div>
      <div class="wtf">${WTSC.map(([k, l]) => chip(`data-wts="${k}"`, WTS === k, l)).join("")}<span class="muted wtcnt">${fmt0(L.length)} ราย</span></div></div>
    <div class="wtl">${L.map(item).join("") || '<div class="muted" style="padding:10px">ไม่พบรายชื่อตามตัวกรอง</div>'}</div>`;
  const det = cur ? `<div class="card prof wthd">${cur.p.img ? `<button class="pf" data-img="${cur.p.img.id}">${thumbEl(cur.p.img)}</button>` : `<span class="pf ph">${IC(cur.p.org ? "build" : "user", 44)}</span>`}
      <div class="wtin"><h3>${esc(cur.p.name)}</h3>${cur.p.eng ? `<div class="muted">${esc(cur.p.eng)}</div>` : ""}<div style="margin-top:6px">${witRoleH(cur.w)}${gTag(wtCatL(cur.p)[1], wtCatL(cur.p)[0])}</div>${cur.p.note ? `<div class="muted wtnote${cur.p.note.length > 150 ? " cl" : ""}">${esc(cur.p.note)}</div>${cur.p.note.length > 150 ? `<button type="button" class="wtnb" data-wtnt>ดูทั้งหมด ▾</button>` : ""}` : ""}</div>
      <div class="wtpn">${ibx("back", "คนก่อนหน้า", `data-wtn="-1"${pos <= 0 ? " disabled" : ""}`)}<span class="muted">${pos >= 0 ? `${pos + 1} / ${L.length}` : ""}</span>${ibx("next", "คนถัดไป", `data-wtn="1"${pos < 0 || pos >= L.length - 1 ? " disabled" : ""}`)}
        ${window.docForWit && docForWit(cur.w).length ? ibx("file", `อ่านต้นฉบับคำให้การ (ข้อความจากไฟล์ ${docForWit(cur.w).length} ไฟล์ — ตัดเลขบัตร / ที่อยู่ / เบอร์โทรแล้ว)`, `data-wtsrc="${cur.i}"`) : ""}${ibx("bank", "ข้อมูลบุคคล บัญชี และเส้นเงิน", `data-wtpp="${cur.i}"`)}${cur.w.roles.includes("vic") ? ibx("users", "ค้นในรายชื่อผู้บริจาค", `data-wtdn="${cur.i}"`) : ""}${wtHasS(cur.w) || wtHasO(cur.w) ? ibx("doc", "คำให้การรายนี้ (Word)", `data-wtw="${cur.i}"`) : ""}${(cur.w.s || []).some((s) => s.tx && (s.tx.rows || []).length) ? ibx("xls", "รายการเงินตามคำให้การ (Excel)", `data-wtx="${cur.i}"`) : ""}</div></div>
    <div id="wtBody">${witSec(cur.p)}</div>` : `<div class="card"><p class="muted">เลือกรายชื่อทางซ้ายเพื่ออ่านคำให้การ</p></div>`;
  m.innerHTML = `${wtNavH()}${wtHd("doc", "อ่านคำให้การ", "วันที่สอบ · พงส. · ให้การอย่างไร · พฤติการณ์โดยย่อ · รายการเงินตามคำให้การ", `${ibx("doc", "สรุปคำให้การ (Word) — รายชื่อตามตัวกรอง ครบทุกราย", 'data-wta="word"')}${ibx("xls", "คำให้การ + รายการเงิน (Excel) — รายชื่อตามตัวกรอง", 'data-wta="xls"')}${window.docUpload ? ibx("upload", "อัปโหลดคำให้การ (.docx) — อ่านในเบราว์เซอร์ จับคู่ผู้ให้ถ้อยคำ แล้วส่งเข้าคดี", 'data-wta="up"') : ""}${infoI(WT_NOTE)}`)}
    ${wide ? `<div class="md wtmd"><div class="md-l">${list}</div><div class="md-r">${det}</div></div>` : cur ? `<button class="back" data-wtp="-1">${IC("back", 18)} รายชื่อ</button>${det}` : list}`;
  if (cur) wtMark($("#wtBody"), WTQ);
  if (window.docLoad && DB.docs && !window._wtDT) docLoad().then(() => { window._wtDT = 1; if (WTQ.trim() && TAB === "wit" && WTV === "read") render(); }).catch(() => { });
  const on = m.querySelector(".wti.on"); if (on && wide) on.scrollIntoView({ block: "nearest" });
  m.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return;
    if (b.dataset.wtnt != null) { const n = b.previousElementSibling, c = n.classList.toggle("cl"); b.textContent = c ? "ดูทั้งหมด ▾" : "ย่อ ▴"; }
    else if (b.dataset.wtp != null) { WTP = +b.dataset.wtp; render(); if (!wide) scrollTo(0, 0); }
    else if (b.dataset.wtr != null) { WTR = b.dataset.wtr; WTP = -1; render(); }
    else if (b.dataset.wts) { WTS = b.dataset.wts; WTP = -1; render(); }
    else if (b.dataset.wtn) { const r = L[pos + +b.dataset.wtn]; if (r) { WTP = r.i; render(); if (!wide) scrollTo(0, 0); } }
    else if (b.dataset.wtpp) pplModal(people(), +b.dataset.wtpp);
    else if (b.dataset.wtdn) pplGo(people()[+b.dataset.wtdn], true);
    else if (b.dataset.wtw) wtWord([A.find((r) => r.i === +b.dataset.wtw)], "รายบุคคล");
    else if (b.dataset.wtx) wtTxXls(A.find((r) => r.i === +b.dataset.wtx));
    else if (b.dataset.wtsrc) { const D_ = docForWit(cur.w), o = D_.slice(1); docOpenId(D_[0].id, WTQ, o.map((d) => `<button class="chip" data-dva="${d.id}">${esc(d.name)}</button>`).join(""), (id) => docOpenId(id, WTQ)); }
    else if (b.dataset.wta) { b.dataset.wta === "up" ? docUpload("wit") : b.dataset.wta === "word" ? wtWord(L, wtRLab()) : wtXls(L, wtRLab()); } };
  let tm; m.oninput = (e) => { if (e.target.id !== "wtQ") return; clearTimeout(tm); tm = setTimeout(() => { WTQ = e.target.value; WTP = -1; render(); const x = $("#wtQ"); if (x) { x.focus(); x.setSelectionRange(WTQ.length, WTQ.length); } }, 350); };
}
const wtRLab = () => [WTR ? WROLE[WTR][0] : "ทุกฐานะ", (WTSC.find((x) => x[0] === WTS) || [0, ""])[1], WTQ.trim() ? `ค้น "${WTQ.trim()}"` : ""].filter(Boolean).join(" · ");

/* ---------- นัดหมาย ---------- */
function wtCal() {
  const m = $("#main"), T = wtToday(), T7 = wtAdd(T, 7);
  const per = (e) => (e.st === "done" ? "past" : !e.d ? "nod" : e.d < T ? "over" : e.d === T ? "today" : e.d <= T7 ? "week" : "later");
  const PO = Object.keys(WTPER);
  const rows = wtRows().flatMap((r) => r.w.ev.map((e) => ({ ...r, e, per: per(e) }))).sort((a, b) => PO.indexOf(a.per) - PO.indexOf(b.per) || (a.per === "past" ? String(b.e.d || "").localeCompare(String(a.e.d || "")) : String(a.e.d || "").localeCompare(String(b.e.d || ""))) || String(a.e.t || "").localeCompare(String(b.e.t || "")));
  m.innerHTML = `${wtNavH()}${wtHd("cal", "นัดหมายการสอบปากคำ", `หมายเรียกทุกรายการตามวันนัด · วันนี้ ${dTh(T)}`, infoI("แต่ละแถว = หมายเรียก 1 รายการ (บุคคลเดียวอาจถูกเรียกหลายครั้ง) ; เลยวันนัด = วันนัดผ่านแล้วแต่ชีตยังไม่บันทึกว่ามาพบ ; ข้อมูลจากแท็บหมายเรียกของชีตชุดทำคดี"))}
    <div class="acards wtcards wtcal">${PO.map((k) => { const n = rows.filter((r) => r.per === k).length; return n ? `<button class="acard" data-wtc="${k}" style="--c:${WTPER[k][1]}"><span class="aic">${IC(WTPER[k][2], 24)}</span><span class="acv">${fmt0(n)}</span><span class="acl">${WTPER[k][0]}</span><span class="acs">${WROLE_O.map((ro) => { const c = rows.filter((r) => r.per === k && r.e.r === ro).length; return c ? `${WROLE[ro][0]} ${c}` : ""; }).filter(Boolean).join(" · ")}</span></button>` : ""; }).join("")}</div>
    <div id="wtX"></div>`;
  const cols = [["วันนัด", (r) => r.e.d || "", "d", (r) => (r.e.d ? `<b>${dTh(r.e.d)}</b>${r.e.t ? ` <span class="muted">${esc(r.e.t)} น.</span>` : ""}` : esc(r.e.dx || ""))],
    ["ช่วง / สถานะ", (r) => (r.per === "past" ? (WIS[r.e.st || ""] || WIS[""])[0] : WTPER[r.per][0]), "t", (r) => { const st = (WIS[r.e.st || ""] || WIS[""])[0], tt = esc(`${WTPER[r.per][0]} · สถานะ: ${r.e.st ? st : r.e.stx || st}`);
      return `<span title="${tt}">${r.per === "past" && r.e.st ? witStH({ st: r.e.st }) : `<span class="wst" style="--c:${WTPER[r.per][1]}">${WTPER[r.per][0]}</span>`}</span>`; }],
    ["ชื่อ", (r) => r.p.name, "t", wtNm], ...wtAccC(),
    ["ฐานะ", (r) => WROLE[r.e.r][0], "t", (r) => witRoleH({ roles: [r.e.r] })],
    ["หมวด", (r) => r.e.sec || "", "t", (r) => `<span class="wtsm">${esc(r.e.sec || "")}</span>`],
    ["ประเด็น / โรงพัก", (r) => [r.e.iss, r.e.deed ? "โฉนด " + r.e.deed : "", r.e.det, r.e.stn].filter(Boolean).join(" · "), "t", (r) => `<span class="psay">${esc([r.e.iss, r.e.deed ? "โฉนด " + r.e.deed : "", r.e.det, r.e.stn ? "โรงพัก " + r.e.stn : ""].filter(Boolean).join(" · "))}</span>`],
    ["พงส.", (r) => r.e.off || "", "t", (r) => `<span class="wtsm">${esc(r.e.off || "")}</span>`],
    ["หมายเหตุ", (r) => noteClean(r.e.note || ""), "t", (r) => `<span class="wtsm">${esc(noteClean(r.e.note || ""))}</span>`]];
  const has = (g, v) => rows.some((r) => g(r) === v);
  const facets = [["per", "ทุกช่วง", (r) => r.per, PO.filter((k) => has((r) => r.per, k)).map((k) => [k, WTPER[k][0], WTPER[k][1]])],
    ["role", "ทุกฐานะ", (r) => r.e.r, WROLE_O.filter((k) => has((r) => r.e.r, k)).map((k) => [k, WROLE[k][0], WROLE[k][1]])],
    ["sec", "ทุกหมวด", (r) => r.e.sec || ""], ["off", "ทุก พงส.", (r) => r.e.off || ""], ["stn", "ทุกโรงพัก", (r) => r.e.stn || ""]];
  const X = xtMount($("#wtX"), { id: "wtcal", title: "หมายเรียก / นัดหมาย", ph: "ค้นหาชื่อ / วันนัด / หมวด / พงส. / โรงพัก", rows, cols, facets, sort0: [], onRow: (r) => wtOpen(r.i), xl: "นัดหมายการสอบปากคำ",
    onUpdate: () => { const S = xtS("wtcal"); $$(".wtcal .acard").forEach((b) => b.classList.toggle("on", !!(S.f.per && S.f.per.size === 1 && S.f.per.has(b.dataset.wtc)))); } });
  m.onclick = (e) => { const b = e.target.closest("[data-wtc]"); if (!b) return; xtSet("wtcal", "per", b.dataset.wtc, true); X.upd(); };
}

/* ---------- ส่งออก: Word สรุปคำให้การ / Excel (ครบทุกรายตามตัวกรอง) ---------- */
function wtWord(L, ttl) {
  L = (L || []).filter(Boolean); if (!L.length) return toast("ไม่มีรายชื่อตามตัวกรอง");
  toast("กำลังสร้างไฟล์ Word…");
  const W = 14838, h1 = (t) => wP(t, { style: "Heading1" }), h2 = (t) => wP(wR(t, { b: 1, sz: 32, color: "00264D" }), { style: "Heading2", keep: 1 }), p = (t, o) => wP(wR(t, o || {}), { after: 80 });
  const kv = (rows) => wT([3000, W - 3000], rows.filter((x) => x[1]).map(([k, v]) => ({ cells: [{ t: k, b: 1, fill: "EEF3F8" }, { t: v }] })));
  const st = (w) => (WIS[w.st] || WIS[""])[0], S = L.filter((r) => (r.w.s || []).length);
  let b = wP(wR("สรุปการสอบปากคำ ผู้ต้องหา / พยาน / ผู้เสียหาย", { b: 1, sz: 44, color: "00264D" }), { align: "center", after: 40 })
    + wP(wR(DB.case || "", { b: 1, sz: 34 }), { align: "center", after: 40 }) + wP(wR(`${ttl} · ${fmt0(L.length)} ราย · มีสรุปคำให้การ ${fmt0(S.length)} ราย · ข้อมูล ณ ${DB.wit.made || ""}`, { sz: 28, color: "607D8B" }), { align: "center", after: 200, line: "FFD403" });
  b += p("หมายเหตุ: คำให้การโดยสรุปจัดทำโดยผู้วิเคราะห์จากบันทึกคำให้การ ต้องตรวจทานกับต้นฉบับก่อนอ้างอิง ; สถานะการมาพบตามแท็บหมายเรียกของชีตชุดทำคดี", { sz: 26, i: 1, color: "7A5C00" });
  b += h1("1. ภาพรวม");
  b += wT([3000].concat(WTG.map(() => 2400)).concat([2238]), [{ h: 1, cells: [{ t: "ฐานะ" }].concat(WTG.map((g) => ({ t: g[1] }))).concat([{ t: "รวม" }]) }]
    .concat(WROLE_O.map((k) => { const R = L.filter((r) => wtR0(r.w) === k); return R.length ? { cells: [{ t: WROLE[k][0], b: 1 }].concat(WTG.map((g) => ({ t: fmt0(R.filter((r) => g[3](r.w.st)).length), align: "center" }))).concat([{ t: fmt0(R.length), align: "center", b: 1 }]) } : null; }).filter(Boolean)), { sz: 24 });
  b += h1(`2. ทะเบียนการสอบปากคำ (${fmt0(L.length)} ราย)`);
  b += wT([700, 3600, 1500, 2700, 1900, 2100, 2338], [{ h: 1, cells: ["ลำดับ", "ชื่อ", "ฐานะ", "หมวดหมายเรียก", "วันที่สอบ / นัด", "สถานะ", "พงส."].map((t) => ({ t })) }]
    .concat(L.map((r, i) => ({ cells: [{ t: String(i + 1), align: "center" }, { t: r.p.name }, { t: r.w.roles.map((x) => WROLE[x][0]).join(" / ") }, { t: wtEv0(r.w).sec || "" }, { t: r.w.d ? dTh(r.w.d) : r.w.dn ? "นัด " + dTh(r.w.dn) : "" }, { t: st(r.w), fill: WDONE.has(r.w.st) ? "E3F2E9" : r.w.st === "nosh" ? "FDE7E7" : undefined }, { t: witOff(r.w) }] }))), { sz: 22 });
  b += h1(`3. คำให้การโดยสรุปรายบุคคล (${fmt0(S.length)} ราย)`);
  if (!S.length) b += p("ยังไม่มีสรุปคำให้การของรายชื่อตามตัวกรอง", { color: "607D8B" });
  S.forEach((r, j) => (r.w.s || []).forEach((s, k) => {
    b += h2(`3.${j + 1}${(r.w.s || []).length > 1 ? "." + (k + 1) : ""} ${r.p.name} — ${s.role || r.w.roles.map((x) => WROLE[x][0]).join(" / ")}`);
    b += kv([["วันที่สอบ", (s.date ? dTh(s.date) : "") + (s.time ? ` เวลา ${s.time} น.` : "")], ["พนักงานสอบสวน", s.officer || ""], ["ที่มา", s.src || ""], ["ไฟล์ต้นฉบับ", s.file || ""], ["ให้การ", s.stance || ""], ["เอกสารที่ส่งมอบ", [].concat(s.docs || []).join(" · ")]]);
    if (s.sum) { b += p("พฤติการณ์โดยย่อ", { b: 1 }); b += p(s.sum); }
    if ((s.said || []).length) { b += p("ให้การโดยสรุป", { b: 1 }); s.said.forEach((x, n) => (b += p(`${n + 1}. ${x}`))); }
    if ((s.chk || []).length) { b += p("ข้อสังเกตผู้วิเคราะห์ (ต้องตรวจทาน)", { b: 1, color: "7A5C00" }); s.chk.forEach((x, n) => (b += p(`${n + 1}. ${x}`, { sz: 26 }))); }
    if (s.tx && (s.tx.rows || []).length) { const c = s.tx.cols, ai = c.findIndex((x) => /ยอด/.test(x)), cw = Math.floor(W / c.length);
      b += p(`รายการเงินตามคำให้การ (${fmt0(s.tx.rows.length)} รายการ${ai >= 0 ? ` รวม ${fmt(s.tx.rows.reduce((a, x) => a + (+x[ai] || 0), 0))} บาท` : ""})`, { b: 1 });
      b += wT(c.map(() => cw), [{ h: 1, cells: c.map((t) => ({ t })) }].concat(s.tx.rows.map((x) => ({ cells: x.map((v, n) => (n === ai ? { t: fmt(+v || 0), align: "right" } : { t: String(v ?? "") })) }))), { sz: 22 }); }
  }));
  const O = L.filter((r) => wtHasO(r.w));
  if (O.length) {
    b += h1(`4. ข้อมูลจากแหล่งอื่น — หมายเหตุ (${fmt0(O.length)} ราย)`);
    b += p(`การสอบปากคำยึดคำให้การที่${(DB.wit || {}).unit || "พนักงานสอบสวนของหน่วย"}บันทึกเป็นหลัก ; ข้อมูลตามข่าว / การให้ถ้อยคำต่อหน่วยงานอื่นในส่วนนี้เป็นหมายเหตุ ไม่นับเป็นการสอบปากคำ ต้องตรวจทานกับบันทึกคำให้การจริง`, { sz: 26, i: 1, color: "7A5C00" });
    O.forEach((r, j) => (r.w.o || []).forEach((s, k) => {
      b += h2(`4.${j + 1}${r.w.o.length > 1 ? "." + (k + 1) : ""} ${r.p.name} — ${s.ot || "แหล่งอื่น"}`);
      b += kv([["วันที่", s.date ? dTh(s.date) : ""], ["ผู้รับถ้อยคำ / แหล่ง", s.officer || ""], ["ที่มา", s.src || ""], ["ไฟล์", s.file || ""]]);
      if (s.sum) b += p(s.sum);
      (s.said || []).forEach((x, n) => (b += p(`${n + 1}. ${x}`)));
      if ((s.chk || []).length) { b += p("ข้อสังเกตผู้วิเคราะห์ (ต้องตรวจทาน)", { b: 1, color: "7A5C00" }); s.chk.forEach((x, n) => (b += p(`${n + 1}. ${x}`, { sz: 26 }))); }
    }));
  }
  b += window.sigDocx ? sigDocx([sigMaker("ผู้วิเคราะห์ / ผู้รายงาน")], W, 28) : p("ลงชื่อ ........................................ ผู้วิเคราะห์ / ผู้รายงาน      วันที่ ............................", { sz: 28 });
  download2(`สรุปคำให้การ - ${ttl.slice(0, 60).replace(/[\\/:*?"<>|]/g, " ")}.docx`, wpDocx(b, [], "สรุปการสอบปากคำ"));
}
function wtXls(L, ttl) {
  L = (L || []).filter(Boolean); if (!L.length) return toast("ไม่มีรายชื่อตามตัวกรอง");
  const s1 = [["ลำดับ", "ชื่อ", "ฐานะ", "กลุ่ม", "หมวดหมายเรียก", "ประเด็น / รายละเอียด", "สถานะการสอบ", "วันที่สอบ", "วันนัด", "พงส.", "คำให้การ", "ให้การโดยย่อ"]]
    .concat(L.map((r, i) => [i + 1, r.p.name, r.w.roles.map((x) => WROLE[x][0]).join(" / "), wtCatL(r.p)[0], wtEv0(r.w).sec || "", wtIss(r.w), (WIS[r.w.st] || WIS[""])[0], r.w.d ? dTh(r.w.d) : "", r.w.dn ? dTh(r.w.dn) : "", witOff(r.w), wtSL(r.w), wtHasS(r.w) ? witSay(r.w) : wtHasO(r.w) ? `[${r.w.o[0].ot}] ${r.w.o[0].stance || r.w.o[0].sum || ""}` : ""]));
  const s2 = [["ชื่อ", "ฐานะ", "หมวด", "ประเด็น", "โฉนด", "รายละเอียด", "โรงพัก", "วันนัด", "เวลา", "สถานะ (ชีต)", "สถานะ", "พงส.", "หมายเหตุ"]]
    .concat(L.flatMap((r) => r.w.ev.map((e) => [r.p.name, WROLE[e.r][0], e.sec || "", e.iss || "", e.deed || "", e.det || "", e.stn || "", e.d ? dTh(e.d) : e.dx || "", e.t || "", e.stx || "", (WIS[e.st || ""] || WIS[""])[0], e.off || "", noteClean(e.note || "")])));
  const s3 = [["ชื่อ", "วันที่สอบ", "พงส.", "หัวข้อ", "ลำดับ", "ข้อความ"]];
  L.forEach((r) => (r.w.s || []).forEach((s) => { const d = s.date ? dTh(s.date) : "", o = s.officer || "";
    s3.push([r.p.name, d, o, "ให้การ", "", s.stance || ""], [r.p.name, d, o, "พฤติการณ์โดยย่อ", "", s.sum || ""]);
    (s.said || []).forEach((x, n) => s3.push([r.p.name, d, o, "ให้การโดยสรุป", n + 1, x]));
    (s.chk || []).forEach((x, n) => s3.push([r.p.name, d, o, "ข้อสังเกตผู้วิเคราะห์ (ต้องตรวจทาน)", n + 1, x]));
    if (s.docs) s3.push([r.p.name, d, o, "เอกสารที่ส่งมอบ", "", [].concat(s.docs).join(" · ")]); s3.push([r.p.name, d, o, "ที่มา", "", `${s.src || ""}${s.file ? " · " + s.file : ""}`]); }));
  L.forEach((r) => (r.w.o || []).forEach((s) => { const d = s.date ? dTh(s.date) : "", o = s.officer || "", t = `หมายเหตุ — ${s.ot || "แหล่งอื่น"}`;
    if (s.sum) s3.push([r.p.name, d, o, t, "", s.sum]); (s.said || []).forEach((x, n) => s3.push([r.p.name, d, o, t, n + 1, x]));
    (s.chk || []).forEach((x, n) => s3.push([r.p.name, d, o, t + " : ข้อสังเกตผู้วิเคราะห์", n + 1, x])); s3.push([r.p.name, d, o, t + " : ที่มา", "", `${s.src || ""}${s.file ? " · " + s.file : ""}`]); }));
  const s4 = [["ชื่อ", "หัวตาราง →"]];
  L.forEach((r) => (r.w.s || []).forEach((s) => { if (!s.tx || !(s.tx.rows || []).length) return; s4.push([r.p.name, ...s.tx.cols]); s.tx.rows.forEach((x) => s4.push([r.p.name, ...x])); }));
  download2(`คำให้การ - ${ttl.slice(0, 60).replace(/[\\/:*?"<>|]/g, " ")}.xlsx`, xlsxBook([{ name: "ทะเบียนรายบุคคล", rows: s1, widths: [7, 30, 16, 22, 26, 44, 22, 14, 14, 30, 12, 60] },
    { name: "หมายเรียกทุกรายการ", rows: s2, widths: [30, 12, 26, 40, 18, 30, 18, 14, 8, 14, 20, 28, 40] }, { name: "คำให้การโดยสรุป", rows: s3, widths: [30, 14, 30, 26, 7, 100] }, { name: "รายการเงินตามคำให้การ", rows: s4, widths: [30, 7, 22, 16, 30, 26, 50] }]));
}
function wtTxXls(r) {
  if (!r) return; const rows = [];
  (r.w.s || []).forEach((s) => { if (!s.tx || !(s.tx.rows || []).length) return; rows.push(s.tx.cols); s.tx.rows.forEach((x) => rows.push(x)); });
  if (rows.length) download2(`รายการเงินตามคำให้การ - ${r.p.name.replace(/[\\/:*?"<>|]/g, " ")}.xlsx`, xlsxBlob("รายการเงินตามคำให้การ", rows, [7, 22, 16, 30, 26, 50]));
}
/* ค้นหารวม (Ctrl K): คำให้การ — shell.js เรียก */
window.wtSearch = (I, nrm) => { try { wtRows().filter((r) => wtHasS(r.w) || WDONE.has(r.w.st)).forEach((r) => I.push({ g: "คำให้การ", ic: "doc", t: r.p.name, s: `${r.w.roles.map((x) => WROLE[x][0]).join(" / ")} · ${(WIS[r.w.st] || WIS[""])[0]}${r.w.d ? " " + dTh(r.w.d) : ""}`, key: nrm(r.p.name + " " + (wtHasS(r.w) ? witSay(r.w) : "")), go: () => wtOpen(r.i) })); } catch (e) { } };
