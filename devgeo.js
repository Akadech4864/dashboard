/* ผู้ถือบัญชี (อุปกรณ์ · พิกัด) + ถอนเงินสดแล้วฝากต่อ (ผู้ใช้สั่ง 10 ธ.ค. 69 ; ออกแบบตามหน้าแผนที่ของเว็บอีกคดี : ตัวกรองบัญชี / ประเภท / วันที่ · จุดที่ใช้ · พร้อมกัน · เล่นไล่ทีละวัน)
   ข้อมูล DB.dg จาก webapp/devgeo.py (เฉพาะคดีที่ statement มีคอลัมน์ เบอร์โทร / IP / Latitude / Longitude) — อยู่ในข้อมูลเข้ารหัส
   ev = [บัญชี, วินาทีจาก t0, ขาออก, ช่องทาง K แอป · A ตู้ ATM · C ตู้ฝาก · B สาขา · E จุดบริการ · S ร้านค้า · O แอปธนาคารอื่น · X อื่น · L บันทึกการใช้แอปที่ธนาคารส่งแยก (ไม่ใช่รายการโอน ยอด 0), ยอด, lat, lon, เบอร์, IP, จุด, คู่โอน, ชื่อช่องทาง, ประเภท, Teller]
   ขาออก = เครื่องของผู้สั่งทำรายการ (ผู้ถือบัญชี) ; ขาเข้า = เครื่องของผู้โอน (บุคคลภายนอก เก็บแบบปิดบางส่วน)
   หน้า dev (3 แท็บ : สรุป / แผนที่ / รายการ) ; หน้า cashx ; แผนที่ Leaflet + OpenStreetMap โหลดเมื่อเปิดแท็บแผนที่เท่านั้น
   ทุกข้อเป็นข้อเท็จจริงจาก statement ห้ามสรุปว่าใครเป็นผู้ถือบัญชี ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
(function () {
  if (typeof TABS === "undefined") return;
  if (typeof ICP !== "undefined") {
    ICP.dvph = '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>';
    ICP.dvpin = '<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>';
    ICP.dvcash = '<rect x="3" y="7" width="18" height="10" rx="2"/><circle cx="12" cy="12" r="2.4"/><path d="M6 10v4M18 10v4"/>';
    ICP.dveye = '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>';
  }
  const add = (k, l, ic, after) => { if (TABS.some((t) => t[0] === k)) return; TABS.splice(TABS.findIndex((t) => t[0] === after) + 1, 0, [k, l, ic]);
    if (typeof GROUPS !== "undefined") { const g = GROUPS.find((x) => x[1].includes(after)) || GROUPS[1]; if (g && !g[1].includes(k)) g[1].splice(g[1].indexOf(after) + 1, 0, k); } };
  add("dev", "ผู้ถือบัญชี (อุปกรณ์ · พิกัด)", "dvph", "ana");
  add("cashx", "ถอนเงินสดแล้วฝากต่อ", "dvcash", "dev");
  window.navNeed = Object.assign(window.navNeed || {}, { dev: () => !!(typeof DB !== "undefined" && DB && DB.dg), cashx: () => !!(typeof DB !== "undefined" && DB && DB.dg && DB.dg.cash && DB.dg.cash.length) });
})();

const DVS = { a: -1, tab: "share", full: true, R: 1, T: 60, kinds: null, accs: null, col: "k", from: "", to: "", mt: "pl", day: -1, map: null, lay: null, timer: null };
const DVK = { K: ["แอป (ผู้ถือบัญชีสั่งโอน)", "#1565C0"], I: ["แอป (ผู้โอนเข้า)", "#90A4AE"], A: ["ตู้ ATM", "#6A1B9A"], C: ["ตู้ฝากเงิน CDM", "#B3261E"], B: ["สาขา / จุดบริการ", "#E08A00"], S: ["ร้านค้า EDC / QR", "#00838F"], L: ["บันทึกการใช้แอป (ผู้ถือบัญชี)", "#2E7D32"] };
const dvPal = (i) => { const a = DB.dg && DB.dg.accs && DB.dg.accs[i]; return (a && typeof pcColN === "function" && pcColN(a.name, a.acc)) || DVPAL[i % DVPAL.length]; };   // สีประจำตัวรายคน (percol.js)
const DVPAL = ["#00838F", "#6A1B9A", "#E08A00", "#5D4037", "#AD1457", "#283593", "#827717", "#BF360C"];
const dvD = () => DB.dg;
const dvIso = (t) => new Date(Date.UTC(2015, 0, 1) + t * 1000).toISOString().slice(0, 19).replace("T", " ");
const dvDT = (t) => { const s = dvIso(t); return `${dtD(s)} ${s.slice(11)}`; };
const dvDay = (t) => dvIso(t).slice(0, 10);
const dvB = (x) => Number(x || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dvAcc = (i) => dvD().accs[i];
const dvAccL = (i, short) => { const a = dvAcc(i), n = a.acc.replace(/^(\d{3})(\d)(\d{5})(\d)$/, "$1-$2-$3-$4"); return short ? `${a.name} ${a.bank} ${n}` : `${a.name} · ${a.bank} ${n}`; };   // ทุกตารางแสดงชื่อ + ธนาคาร + เลขบัญชีครบ (ผู้ใช้สั่ง 11 ธ.ค. 69)
const dvPh = (pi) => { if (pi < 0) return ""; const p = dvD().ph[pi]; return !p[1] ? p[0] : DVS.full ? p[0].replace(/^(\d{3})(\d{3})(\d+)$/, "$1-$2-$3") : "xxx-xxx-" + p[0].slice(-4); };
const dvIp = (ii) => { if (ii < 0) return ""; const p = dvD().ip[ii]; return !p[1] || DVS.full ? p[0] : p[0].split(".").slice(0, 2).join(".") + ".x.x"; };
const dvIpG = (ii) => (ii < 0 ? "" : dvD().ip[ii][0].split(".").slice(0, 2).join(".") + ".*");
const dvKind = (e) => (e[3] === "K" ? (e[2] ? "K" : "I") : e[3] === "E" ? "B" : DVK[e[3]] ? e[3] : "");
const dvGeo = (e) => e[5] !== 0 && e[6] !== 0;
const dvOwnTx = (e) => e[2] === 1 && e[3] === "K";                  /* รายการขาออกผ่านแอป (เครื่องผู้ถือบัญชีสั่งโอน) */
const dvOwn = (e) => e[2] === 1 && (e[3] === "K" || e[3] === "L");  /* เครื่องของผู้ถือบัญชี = ขาออกผ่านแอป + บันทึกการใช้แอปที่ธนาคารส่งแยก (11 ธ.ค. 69) */
const dvEvTx = (e) => (e[3] === "L" ? "เข้าใช้แอป" : `${e[12]} ${dvB(e[4])}`);
const dvAmtH = (e) => (e[3] === "L" ? '<span class="muted">–</span>' : `<span class="${e[2] ? "amt-out" : "amt-in"}">${dvB(e[4])}</span>`);
function dvHav(a, b, c, d) { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(Math.min(1, x))); }
const dvPlace = (e) => { const m = e[9] >= 0 ? dvD().mc[e[9]] : null; return m ? m[1] + (m[0] ? ` (${m[0]})` : "") : dvGeo(e) ? `${e[5].toFixed(4)}, ${e[6].toFixed(4)}` : ""; };
const dvCp = (e) => { const c = dvD().cp[e[10]] || ["", "", ""], nm = String(c[0] || "").trim(), ac = String(c[1] || "").trim(), bk = String(c[2] || "").trim();   // ชื่อ + ธนาคาร + เลขบัญชี (statement ไม่พิมพ์เลข = บอกไว้)
  if (!nm && !ac) return ""; const n = ac.replace(/^(\d{3})(\d)(\d{5})(\d)$/, "$1-$2-$3-$4"); return ac ? `${nm}${nm ? " · " : ""}${bk ? bk + " " : ""}${n}` : `${nm} (statement ไม่ระบุเลขบัญชี)`; };
const dvTag = (k) => (DVK[k] ? `<span class="dvkb" style="background:${DVK[k][1]}">${DVK[k][0]}</span>` : "");
const dvN = (l, g) => [l, g, "n", (r) => fmt0(g(r))];        /* คอลัมน์จำนวน (xtMount ชนิด n ที่ไม่มีตัวแสดงผล = เลขลำดับแถว) */
const dvInfo = "ข้อมูลจากคอลัมน์ ช่องทาง · หมายเลขโทรศัพท์ · IP Address · Latitude / Longitude · ตู้ ATM/CDM ใน statement ที่ธนาคารจัดส่ง + บันทึกการใช้แอปที่ธนาคารส่งแยกจาก statement (เวลา / IP / พิกัดของการเข้าใช้แอป เช่น ธนาคารไทยพาณิชย์ — ไม่ผูกกับรายการโอน นับเป็นเครื่องของผู้ถือบัญชี) — รายการขาออก = เครื่องของผู้สั่งทำรายการ (ผู้ถือบัญชี) · รายการขาเข้า = เครื่องของผู้โอน (แสดงแบบปิดบางส่วน) · พิกัด 0 = ธนาคารไม่มีข้อมูลพิกัดของรายการนั้น · IP ของเครือข่ายมือถือใช้ร่วมกันหลายคนได้ จึงดูช่วงเวลาประกอบ · เป็นข้อเท็จจริงจาก statement ไม่ใช่ข้อสรุปว่าใครเป็นผู้ถือบัญชี — ต้องยืนยันด้วยข้อมูลผู้จดทะเบียนเบอร์ / ผู้ให้บริการอินเทอร์เน็ต";

/* ---------- การคำนวณ ---------- */
function dvEv(ai) { return dvD().ev.filter((e) => e[0] === ai); }
function dvOwnDev(ai) {                                             /* เบอร์ของเครื่องที่สั่งทำรายการขาออก */
  const m = new Map();
  dvD().ev.forEach((e) => { if (e[0] !== ai || !e[2] || e[7] < 0) return; const v = m.get(e[7]) || { pi: e[7], n: 0, amt: 0, lo: e[1], hi: e[1], ips: new Set(), geo: 0 }; v.n++; v.amt += e[4]; v.lo = Math.min(v.lo, e[1]); v.hi = Math.max(v.hi, e[1]); if (e[8] >= 0) v.ips.add(e[8]); if (dvGeo(e)) v.geo++; m.set(e[7], v); });
  return [...m.values()].sort((a, b) => b.n - a.n);
}
function dvOwnIp(ai, withApp) {                                     /* IP ของเครื่องผู้ถือบัญชี : tx = สั่งโอนออก · app = บันทึกการใช้แอป (withApp) */
  const m = new Map();
  dvD().ev.forEach((e) => { if (e[0] !== ai || !e[2] || e[8] < 0 || (e[3] === "L" && !withApp)) return; const v = m.get(e[8]) || { ii: e[8], n: 0, tx: 0, app: 0, lo: e[1], hi: e[1], ts: [] }; v.n++; if (e[3] === "L") v.app++; else v.tx++; v.lo = Math.min(v.lo, e[1]); v.hi = Math.max(v.hi, e[1]); v.ts.push(e[1]); m.set(e[8], v); });
  return [...m.values()].sort((a, b) => b.n - a.n);
}
function dvAppPl(ai) {                                              /* บันทึกการใช้แอป : จุดที่ใช้ (ปัด 2 ตำแหน่ง ≈ 1 กม.) */
  const m = new Map();
  dvD().ev.forEach((e) => { if (e[0] !== ai || e[3] !== "L" || !dvGeo(e)) return; const k = `${e[5].toFixed(2)},${e[6].toFixed(2)}`, v = m.get(k) || { n: 0, sla: 0, slo: 0, lo_t: e[1], hi_t: e[1], ips: new Set(), night: 0, ev: [] };
    v.n++; v.sla += e[5]; v.slo += e[6]; v.lo_t = Math.min(v.lo_t, e[1]); v.hi_t = Math.max(v.hi_t, e[1]); if (e[8] >= 0) v.ips.add(e[8]); const h = +dvIso(e[1]).slice(11, 13); if (h >= 22 || h < 6) v.night++; v.ev.push(e); m.set(k, v); });
  return [...m.values()].map((v) => Object.assign(v, { la: v.sla / v.n, lo: v.slo / v.n })).sort((a, b) => b.n - a.n);
}
function dvCo(evA, evB, R, T) {                                     /* คู่เหตุการณ์ คนละชุด ระยะ ≤ R กม. ภายใน T นาที */
  const B = evB.filter(dvGeo).sort((x, y) => x[1] - y[1]), out = [];
  evA.filter(dvGeo).forEach((a) => { let lo = 0, hi = B.length; while (lo < hi) { const m = (lo + hi) >> 1; if (B[m][1] < a[1] - T * 60) lo = m + 1; else hi = m; }
    for (let j = lo; j < B.length && B[j][1] <= a[1] + T * 60; j++) { const km = dvHav(a[5], a[6], B[j][5], B[j][6]); if (km <= R) out.push([a, B[j], km]); } });
  return out;
}
function dvCompare(ai) {                                            /* เทียบเครื่องของบัญชีนี้กับบัญชีอื่นที่มี statement */
  const D = dvD(), mine = dvEv(ai), myPh = new Set(mine.filter((e) => e[2] && e[7] >= 0).map((e) => e[7])), myGeo = mine.filter((e) => dvGeo(e) && (dvOwn(e) || "ACBE".includes(e[3])));
  return D.accs.map((b, bi) => {
    if (bi === ai) return null;
    const ev = dvEv(bi), ph = new Set(ev.filter((e) => e[2] && e[7] >= 0 && myPh.has(e[7])).map((e) => e[7]));
    const ipx = D.ipx.filter((x) => (x[1] === ai && x[2] === bi) || (x[2] === ai && x[1] === bi));
    const og = ev.filter((e) => dvGeo(e) && (dvOwn(e) || "ACBE".includes(e[3])));
    const near = new Set(); myGeo.forEach((a, i) => { if (og.some((o) => dvHav(a[5], a[6], o[5], o[6]) <= DVS.R)) near.add(`${a[5].toFixed(3)},${a[6].toFixed(3)}`); });
    return { bi, ph: ph.size, ip: ipx.length, ip24: ipx.filter((x) => x[3] <= 24).length, ip1: ipx.filter((x) => x[3] <= 1).length, near: near.size, co: dvCo(myGeo, og, DVS.R, DVS.T).length, hasDev: ev.some((e) => e[2] && (e[7] >= 0 || e[8] >= 0)), hasGeo: og.length };
  }).filter(Boolean);
}
function dvPlaces(evs) {                                            /* รวมจุด (ปัด 4 ตำแหน่ง ≈ 11 ม.) */
  const m = new Map();
  evs.filter(dvGeo).forEach((e) => { const k = `${e[5].toFixed(4)},${e[6].toFixed(4)}`, v = m.get(k) || { la: e[5], lo: e[6], n: 0, amt: 0, lo_t: e[1], hi_t: e[1], accs: new Map(), ks: new Map(), lab: "", night: 0, ev: [] };
    v.n++; v.amt += e[4]; v.lo_t = Math.min(v.lo_t, e[1]); v.hi_t = Math.max(v.hi_t, e[1]); v.accs.set(e[0], (v.accs.get(e[0]) || 0) + 1); const k2 = dvKind(e); v.ks.set(k2, (v.ks.get(k2) || 0) + 1);
    if (!v.lab && e[9] >= 0) v.lab = dvD().mc[e[9]][1]; const h = +dvIso(e[1]).slice(11, 13); if (h >= 22 || h < 6) v.night++; v.ev.push(e); m.set(k, v); });
  return [...m.values()].sort((a, b) => b.n - a.n);
}

/* ---------- หน้า ผู้ถือบัญชี ---------- */
function pDev() {
  const m = $("#main"), D = dvD();
  if (!D) { m.innerHTML = '<p class="muted">ยังไม่มีข้อมูลอุปกรณ์ / พิกัดของคดีนี้</p>'; return; }
  dvStop();
  if (!DVS.fi) { DVS.fi = 1; if (typeof perOn === "function" && perOn()) DVS.full = false; }   /* เว็บ per : ไม่แสดงเบอร์ / IP เต็มตั้งแต่เปิดหน้า (กติกา 26 ข้อ 3) */
  if (DVS.a < 0) { const s = DB.start && DB.start.acc ? D.accs.findIndex((a) => a.acc === DB.start.acc) : -1; DVS.a = s >= 0 ? s : Math.max(0, D.accs.findIndex((a) => !a.t1)); }
  if (!DVS.kinds) DVS.kinds = new Set(["K", "A", "C", "B", "S", "L"]);
  if (!DVS.accs) DVS.accs = new Set(D.accs.map((_, i) => i));
  const ai = DVS.a, ev = dvEv(ai), dev = dvOwnDev(ai), ips = dvOwnIp(ai), own = ev.filter((e) => e[2] && e[3] !== "L" && (e[7] >= 0 || e[8] >= 0));
  const mcs = new Set(ev.filter((e) => "ACBE".includes(e[3]) && e[9] >= 0).map((e) => e[9]));
  const card = (ic, v, l, t) => `<div class="dvc" title="${esc(t || "")}">${IC(ic, 20)}<b>${v}</b><span>${l}</span></div>`;
  m.innerHTML = `<style>${DV_CSS}</style><div class="dvw">
    <div class="dvh"><h2>${IC("dvph")} ผู้ถือบัญชี — อุปกรณ์ · พิกัด ${infoI(dvInfo + (D.accs[DVS.a] && D.accs[DVS.a].big ? ` · บัญชีนี้มี ${fmt0(D.accs[DVS.a].n)} รายการ หน้านี้จึงแสดงเฉพาะเงินออก เงินสด และเงินเข้าที่มาจากเครื่องของผู้ถือบัญชี (เงินเข้าจากบุคคลทั่วไปดูที่หน้าวิเคราะห์เส้นเงิน)` : ""))}</h2>
      <span class="dvt"${DVS.tab === "share" ? " hidden" : ""}><!--dvt-hide--><button class="ibx${DVS.full ? " on" : ""}" data-dvfull title="${DVS.full ? "ปิดบางส่วน (เมื่อนำเสนอ)" : "แสดงเบอร์ / IP ของเครื่องผู้ถือบัญชีแบบเต็ม"}" aria-label="แสดงเลขเต็ม">${IC("dveye", 17)}</button>${ibx("xls", "Excel : รายการที่มีเบอร์ / IP / พิกัด ของบัญชีนี้ (สำหรับขอข้อมูลผู้ให้บริการ)", "data-dvxl")}</span></div>
    <div class="dvtabs seg">${[["share", "ชาร์ตใช้ร่วมกัน"], ["who", "สรุปรายบัญชี"], ["map", "แผนที่"], ["ev", "รายการ"]].map(([k, l]) => `<button class="${DVS.tab === k ? "on" : ""}" data-dvtab="${k}">${l}</button>`).join("")}</div>
    ${DVS.tab === "share" ? "" : `<div class="dva">${D.accs.map((a, i) => a.cs ? "" : `<button class="chip${i === ai ? " on" : ""}" data-dva="${i}" title="${esc(a.bank + " " + a.acc)}">${esc(a.name)} <small>xxx${a.acc.slice(-3)}</small></button>`).join("")}</div>
    <div class="dvcs">${card("dvph", dev.length, "เบอร์ของเครื่องที่สั่งโอนออก", "หมายเลขโทรศัพท์ที่ธนาคารบันทึกกับรายการขาออกของบัญชีนี้")}${card("net", ips.length, "IP ที่ใช้สั่งโอนออก")}${card("list", fmt0(own.length), "รายการขาออกที่มีข้อมูลเครื่อง")}${card("dvpin", fmt0(ev.filter((e) => dvOwnTx(e) && dvGeo(e)).length), "รายการขาออกที่มีพิกัด", "พิกัดจากแอปของผู้ถือบัญชี (ไม่นับตู้ ATM)")}${card("dvcash", mcs.size, "ตู้ ATM / CDM / สาขา ที่ใช้")}${(() => { const ap = ev.filter((e) => e[3] === "L"); return ap.length ? card("dvpin", fmt0(ap.length), "บันทึกการใช้แอป (ครั้ง)", `ธนาคารส่งแยกจาก statement : มีพิกัด ${fmt0(ap.filter(dvGeo).length)} ครั้ง · ${dvDT(ap[0][1]).slice(0, -9)} – ${dvDT(ap[ap.length - 1][1]).slice(0, -9)}`) : ""; })()}</div>`}
    <div id="dvBody"></div></div>`;
  ({ share: () => (window.devShare ? devShare($("#dvBody")) : dvWho()), who: dvWho, map: dvMap, ev: dvList }[DVS.tab] || dvWho)();
  m.onclick = (e) => {
    const b = e.target.closest("button,[data-dvgo]"); if (!b) return;
    if (b.dataset.dva != null) { DVS.a = +b.dataset.dva; DVS.day = -1; pDev(); }
    else if (b.dataset.dvtab) { DVS.tab = b.dataset.dvtab; pDev(); }
    else if (b.hasAttribute("data-dvfull")) { DVS.full = !DVS.full; pDev(); }
    else if (b.hasAttribute("data-dvxl")) dvXls();
    else if (b.dataset.dvgo) { DVS.tab = b.dataset.dvgo; pDev(); }
  };
}
function dvWho() {
  const D = dvD(), ai = DVS.a, box = $("#dvBody"), dev = dvOwnDev(ai), ips = dvOwnIp(ai), ipa = dvOwnIp(ai, 1), ev = dvEv(ai), cmp = dvCompare(ai), app = ev.filter((e) => e[3] === "L"), apl = dvAppPl(ai);
  const hip = new Set(ipa.map((x) => D.ip[x.ii][0]));
  const others = (pi) => D.accs.map((a, i) => (i !== ai && D.ev.some((e) => e[0] === i && e[2] && e[7] === pi) ? dvAccL(i, 1) : "")).filter(Boolean);
  const sg = D.sight.filter((s) => (s[0] === "p" ? dev.some((d) => D.ph[d.pi][0] === s[1]) : hip.has(s[1])));
  const sgOther = sg.filter((s) => s[2] !== ai || (s[3] && s[3].replace(/\s/g, "") !== dvAcc(ai).name.replace(/\s/g, "")));
  /* กลุ่ม IP */
  const ig = new Map(); ipa.forEach((x) => { const g = dvIpG(x.ii), v = ig.get(g) || { g, n: 0, ip: 0, lo: x.lo, hi: x.hi }; v.n += x.n; v.ip++; v.lo = Math.min(v.lo, x.lo); v.hi = Math.max(v.hi, x.hi); ig.set(g, v); });
  /* จุด / ตู้ที่ใช้กับบัญชี */
  const pl = dvPlaces(ev.filter((e) => "ACBE".includes(e[3]) && e[9] >= 0)), og = D.ev.filter((e) => e[0] !== ai && dvOwn(e) && dvGeo(e));
  const noMc = ev.filter((e) => "ACBE".includes(e[3]) && !dvGeo(e) && (e[9] >= 0 || /เงินสด/.test(e[12])));
  const obs = [];
  if (!dev.length && !ips.length) obs.push("statement ของบัญชีนี้ไม่มีเบอร์ / IP ของเครื่องที่สั่งโอนออก" + (app.length ? " — ใช้บันทึกการใช้แอปที่ธนาคารส่งแยกมาแทน (ข้อด้านล่าง)" : ""));
  if (dev.length === 1) obs.push(`รายการขาออกผ่านแอปทั้งหมดที่มีเบอร์ ใช้เบอร์เดียว (${dvPh(dev[0].pi)}) ${fmt0(dev[0].n)} รายการ ${dvDT(dev[0].lo).slice(0, -9)} – ${dvDT(dev[0].hi).slice(0, -9)}`);
  if (dev.length > 1) obs.push(`รายการขาออกผ่านแอปใช้ ${dev.length} เบอร์`);
  dev.forEach((d) => { const o = others(d.pi); if (o.length) obs.push(`เบอร์ ${dvPh(d.pi)} ใช้สั่งโอนออกจากบัญชีอื่นด้วย : ${o.join(" · ")}`); });
  if (dev.length && !dev.some((d) => others(d.pi).length)) obs.push("เบอร์ของเครื่องนี้ไม่พบว่าใช้สั่งโอนออกจากบัญชีอื่นที่มี statement");
  const ownGeo = ev.filter((e) => dvOwnTx(e) && dvGeo(e)).length, ownAll = ev.filter(dvOwnTx).length;
  if (ownAll) obs.push(ownGeo ? `รายการขาออกผ่านแอปมีพิกัด ${fmt0(ownGeo)} จาก ${fmt0(ownAll)} รายการ` : `รายการขาออกผ่านแอป ${fmt0(ownAll)} รายการ ธนาคารไม่มีพิกัด (พิกัดเป็น 0 ทุกรายการ) — ตำแหน่งของผู้ถือบัญชีดูได้จากตู้ ATM / CDM และ IP`);
  if (app.length) { const ag = app.filter(dvGeo);
    obs.push(`บันทึกการใช้แอปที่ธนาคารส่งแยกจาก statement ${fmt0(app.length)} ครั้ง (${dvDT(app[0][1]).slice(0, -3)} – ${dvDT(app[app.length - 1][1]).slice(0, -3)}) · IP ${fmt0(new Set(app.filter((e) => e[8] >= 0).map((e) => e[8])).size)} ค่า · มีพิกัด ${fmt0(ag.length)} ครั้ง ${apl.length} จุด (ปัดรัศมีราว 1 กม.)`);
    apl.slice(0, 3).forEach((p, i) => { const nb = D.accs.map((a, j) => (j !== ai && og.some((o) => o[0] === j && dvHav(p.la, p.lo, o[5], o[6]) <= DVS.R) ? dvAccL(j, 1) : "")).filter(Boolean);
      obs.push(`จุดที่ใช้แอป${i ? "รองลงมา" : "บ่อยที่สุด"} ${fmt0(p.n)} ครั้ง ช่วง ${dvDT(p.lo_t).slice(0, -9)} – ${dvDT(p.hi_t).slice(0, -9)}${nb.length ? ` · ในรัศมี ${DVS.R} กม. มีจุดที่เครื่องของ ${nb.join(" · ")} เคยใช้` : ""}`); }); }
  cmp.forEach((c) => { if (c.ip1) obs.push(`IP เดียวกับเครื่องของ ${dvAccL(c.bi, 1)} ภายใน 1 ชั่วโมง ${c.ip1} IP`); if (c.co) obs.push(`อยู่ในรัศมี ${DVS.R} กม. ภายใน ${DVS.T} นาที กับรายการของ ${dvAccL(c.bi, 1)} ${c.co} ครั้ง`); });
  const sameNm = [...new Map(sg.filter((s) => s[0] === "p" && s[4] && s[4] !== dvAcc(ai).acc).map((s) => [s[4], s])).values()];
  sameNm.forEach((s) => obs.push(`เบอร์เดียวกันปรากฏเป็นเครื่องของผู้โอน จากบัญชีเลขที่ ${s[4]} ชื่อบัญชี ${s[3] || "(ไม่ระบุ)"} — เบอร์นี้ใช้กับบัญชีดังกล่าวด้วย (ยังไม่มี statement ให้พิจารณาขอ)`));
  if (sgOther.length) obs.push(`เบอร์ / IP ของเครื่องนี้ปรากฏฝั่งผู้โอนในบัญชีอื่น ${sgOther.length} รายการ (ตารางด้านล่าง)`);
  box.innerHTML = `
    <div class="dvobs"><b>ข้อสังเกตจาก statement</b><ul>${obs.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
      ${dvTasksH("ตรวจต่อเพื่อยืนยันตัวผู้ถือบัญชี (งานในแผนสั่งการ — กดดูรายละเอียด / เอกสารตัวอย่าง)") || `<b>ตรวจต่อเพื่อยืนยันตัวผู้ถือบัญชี</b><ul><li>ขอข้อมูลผู้จดทะเบียนและข้อมูลการใช้งานของเบอร์ที่สั่งโอนออก จากผู้ให้บริการโทรศัพท์</li><li>ขอข้อมูลผู้ใช้บริการของ IP พร้อมวันเวลา (ปุ่ม Excel มุมขวาบน) จากผู้ให้บริการอินเทอร์เน็ต</li><li>ขอบันทึกการทำรายการของตู้ ATM / CDM และใบนำฝาก ตามวันเวลาในตารางตู้ที่ใช้</li></ul>`}</div>
    <div id="dvT0"></div><div id="dvT1"></div><div id="dvT2"></div><div id="dvT3"></div><div id="dvT4"></div><div id="dvT5"></div>`;
  if (apl.length) xtMount($("#dvT0"), { id: "dvapp", title: `บันทึกการใช้แอปที่ธนาคารส่งแยก — จุดที่ใช้ (${apl.length} จุด)`, rows: apl.map((p) => ({ p, near: D.accs.map((a, j) => { if (j === ai) return null; const n = og.filter((o) => o[0] === j && dvHav(p.la, p.lo, o[5], o[6]) <= DVS.R).length; return n ? `${dvAccL(j, 1)} ${n}` : null; }).filter(Boolean).join(" · ") })), sort0: [[1, -1]],
    xl: () => ["บันทึกการใช้แอป จุดที่ใช้", dvAcc(ai).name, dvAcc(ai).acc], note: `เวลา / IP / พิกัดของการเข้าใช้แอป ที่ธนาคารส่งแยกจาก statement (ไม่ผูกกับรายการโอน) — รวมจุดที่ปัดพิกัดรัศมีราว 1 กม. · คอลัมน์สุดท้าย = จำนวนรายการที่เครื่องของผู้ถือบัญชีอื่นอยู่ในรัศมี ${DVS.R} กม. (ทุกช่วงเวลา) · ดูทีละวันที่แท็บ แผนที่`,
    cols: [["จุด (พิกัดกลาง)", (r) => `${r.p.la.toFixed(4)}, ${r.p.lo.toFixed(4)}`, "t", (r) => `<b>${r.p.la.toFixed(4)}, ${r.p.lo.toFixed(4)}</b>`], dvN("ครั้ง", (r) => r.p.n), ["ครั้งแรก", (r) => dvIso(r.p.lo_t), "d", (r) => esc(dvDT(r.p.lo_t))], ["ล่าสุด", (r) => dvIso(r.p.hi_t), "d", (r) => esc(dvDT(r.p.hi_t))],
      dvN("IP", (r) => r.p.ips.size), dvN("ช่วง 22–06 น.", (r) => r.p.night), ["เครื่องผู้ถือบัญชีอื่นในรัศมี", (r) => r.near || "ไม่พบ", "t", (r) => (r.near ? `<b class="dvhit">${esc(r.near)}</b>` : "ไม่พบ")]] });
  xtMount($("#dvT1"), { id: "dvdev", title: "เครื่องที่สั่งทำรายการขาออก (ตามเบอร์โทร)", rows: dev, sort0: [[1, -1]], xl: () => ["เครื่องที่สั่งทำรายการขาออก", dvAcc(ai).name, dvAcc(ai).acc],
    cols: [["เบอร์", (r) => dvPh(r.pi), "t", (r) => `<b>${esc(dvPh(r.pi))}</b>`], dvN("รายการ", (r) => r.n), ["ยอดรวม", (r) => r.amt, "a", (r) => `<span class="amt-out">${dvB(r.amt)}</span>`],
      ["ครั้งแรก", (r) => dvIso(r.lo), "d", (r) => esc(dvDT(r.lo))], ["ล่าสุด", (r) => dvIso(r.hi), "d", (r) => esc(dvDT(r.hi))], dvN("IP ที่ใช้", (r) => r.ips.size), dvN("มีพิกัด", (r) => r.geo),
      ["ใช้สั่งโอนออกจากบัญชีอื่น", (r) => others(r.pi).join(" · ") || "ไม่พบ", "t"]] });
  xtMount($("#dvT2"), { id: "dvcmp", title: `เทียบกับบัญชีอื่นที่มี statement (รัศมี ${DVS.R} กม. · ${DVS.T} นาที)`, rows: cmp, sort0: [], note: "เบอร์เดียวกัน = เบอร์ที่สั่งโอนออกของทั้ง 2 บัญชี · IP เดียวกัน = IP ของเครื่องผู้ถือบัญชีทั้ง 2 บัญชี (สั่งโอนออก หรือบันทึกการใช้แอปที่ธนาคารส่งแยก ; ทั้งหมด / ใช้ห่างกันไม่เกิน 24 ชม. / 1 ชม.) · จุดใกล้กัน = จุดของบัญชีนี้ (แอป / ตู้) ที่อีกบัญชีมีรายการในรัศมี · พร้อมกัน = รายการของ 2 บัญชีในรัศมีและช่วงเวลาที่กำหนด",
    cols: [["บัญชี", (r) => dvAccL(r.bi), "t", (r) => `<b>${esc(dvAcc(r.bi).name)}</b><br><small class="muted">${esc(dvAcc(r.bi).bank + " " + dvAcc(r.bi).acc)}</small>`], ["เบอร์เดียวกัน", (r) => r.ph, "n", (r) => (r.ph ? `<b class="dvhit">${r.ph}</b>` : r.hasDev ? "0" : '<span class="muted">ไม่มีข้อมูลเบอร์</span>')],
      dvN("IP เดียวกัน", (r) => r.ip), ["IP ≤ 24 ชม.", (r) => r.ip24, "n", (r) => (r.ip24 ? `<b class="dvhit">${r.ip24}</b>` : "0")], ["IP ≤ 1 ชม.", (r) => r.ip1, "n", (r) => (r.ip1 ? `<b class="dvhit">${r.ip1}</b>` : "0")],
      ["จุดใกล้กัน", (r) => r.near, "n", (r) => (r.hasGeo ? r.near : '<span class="muted">ไม่มีพิกัด</span>')], ["พร้อมกัน", (r) => r.co, "n", (r) => (r.co ? `<b class="dvhit">${r.co}</b>` : "0")]] });
  xtMount($("#dvT3"), { id: "dvsg", title: "เบอร์ / IP ของเครื่องนี้ ที่ปรากฏฝั่งผู้โอนในรายการรับโอนของบัญชีที่มี statement", rows: sg, sort0: [[5, -1]], note: "เบอร์ = เบอร์เดียวกับที่สั่งโอนออกของบัญชีนี้ ไปปรากฏเป็นเครื่องของผู้โอนในรายการรับโอนของบัญชีใด ชื่อบัญชีผู้โอนใด · IP = ผู้โอนใช้ IP เดียวกับเครื่องของผู้ถือบัญชี ภายใน 24 ชม. (อยู่เครือข่ายเดียวกันในช่วงเวลาใกล้กัน)",
    cols: [["ชนิด", (r) => (r[0] === "p" ? "เบอร์" : "IP"), "t"], ["ค่า", (r) => (r[0] === "p" ? dvPh(D.ph.findIndex((p) => p[0] === r[1])) : dvIp(D.ip.findIndex((p) => p[0] === r[1]))), "t"], ["ปรากฏในบัญชี", (r) => dvAccL(r[2], 1), "t"],
      ["ชื่อบัญชีผู้โอน", (r) => r[3] || "(statement ไม่ระบุชื่อ)", "t"], ["เลขบัญชีผู้โอน", (r) => r[4], "t"], dvN("ครั้ง", (r) => r[5]), ["ยอดรวม", (r) => r[6], "a", (r) => dvB(r[6])], ["ครั้งแรก", (r) => r[7], "d", (r) => esc(dtD(r[7]) + " " + r[7].slice(11))], ["ล่าสุด", (r) => r[8], "d", (r) => esc(dtD(r[8]) + " " + r[8].slice(11))]] });
  /* IP เต็มทุกตัว (ผู้ใช้สั่ง 11 ธ.ค. 69 "ไม่แสดงเลข IP เต็ม ให้แสดงให้เต็มด้วย") ; กลุ่มเลข 2 ชุดแรกเป็นตัวกรอง (ปุ่มตา = ปิดบางส่วนเมื่อนำเสนอ) */
  const ipOther = (ii) => { const v = D.ip[ii][0]; return D.ipx.filter((x) => x[0] === v && (x[1] === ai || x[2] === ai)).map((x) => { const o = x[1] === ai ? x[2] : x[1]; return `${dvAccL(o, 1)} (ห่าง ${x[3] < 1 ? Math.round(x[3] * 60) + " นาที" : x[3] < 48 ? x[3].toFixed(1) + " ชม." : Math.round(x[3] / 24) + " วัน"})`; }).join(" · "); };
  xtMount($("#dvT4"), { id: "dvipg", title: `IP ของเครื่องผู้ถือบัญชี (${ipa.length} IP · ${ig.size} กลุ่ม)${app.length ? " — สั่งโอนออก + บันทึกการใช้แอป" : ""}`, rows: ipa, sort0: [[2, -1]], ph: "ค้นหา IP", xl: () => ["IP ที่ใช้สั่งโอนออก", dvAcc(ai).name, dvAcc(ai).acc],
    note: "IP ที่ธนาคารบันทึกกับรายการขาออกผ่านแอปของบัญชีนี้ + IP ในบันทึกการใช้แอปที่ธนาคารส่งแยก — ผู้ใช้ IP ตามวันเวลาต้องขอจากผู้ให้บริการอินเทอร์เน็ต (IP เครือข่ายมือถือใช้ร่วมกันหลายคน) ; กลุ่ม = เลข 2 ชุดแรก ; ใช้กับบัญชีอื่น = IP เดียวกันกับเครื่องผู้ถือบัญชีอื่น (ช่วงห่างน้อยสุด)",
    search: (r) => dvD().ip[r.ii][0], facets: [["g", "ทุกกลุ่ม IP", (r) => dvIpG(r.ii)], ["s", "แหล่ง", (r) => (r.tx && r.app ? "สั่งโอน + บันทึกแอป" : r.app ? "บันทึกการใช้แอป" : "สั่งโอนออก")], ["o", "ใช้กับบัญชีอื่น", (r) => (ipOther(r.ii) ? "พบ" : "ไม่พบ")]],
    cols: [["IP", (r) => dvIp(r.ii), "t", (r) => `<b class="nw">${esc(dvIp(r.ii))}</b>`], ["กลุ่ม", (r) => dvIpG(r.ii), "t", (r) => `<span class="muted nw">${esc(dvIpG(r.ii))}</span>`], dvN("สั่งโอนออก", (r) => r.tx), dvN("บันทึกแอป", (r) => r.app),
      ["ครั้งแรก", (r) => dvIso(r.lo), "d", (r) => esc(dvDT(r.lo))], ["ล่าสุด", (r) => dvIso(r.hi), "d", (r) => esc(dvDT(r.hi))], ["ใช้กับบัญชีอื่น", (r) => ipOther(r.ii), "t", (r) => (ipOther(r.ii) ? `<b class="dvhit">${esc(ipOther(r.ii))}</b>` : "")]] });
  const plR = pl.map((p) => ({ p, near: D.accs.map((a, i) => { if (i === ai) return null; const n = og.filter((o) => o[0] === i && dvHav(p.la, p.lo, o[5], o[6]) <= DVS.R).length; return n ? `${dvAccL(i, 1)} ${n}` : null; }).filter(Boolean).join(" · ") }))
    .concat([...new Map(noMc.map((e) => [dvPlace(e) || dvD().ch[e[11]], e])).entries()].map(([lab]) => { const es = noMc.filter((e) => (dvPlace(e) || dvD().ch[e[11]]) === lab); return { p: { lab, n: es.length, amt: es.reduce((s, e) => s + e[4], 0), lo_t: Math.min(...es.map((e) => e[1])), hi_t: Math.max(...es.map((e) => e[1])), ks: new Map([[dvKind(es[0]), 1]]), la: 0, lo: 0 }, near: "" }; }));
  xtMount($("#dvT5"), { id: "dvpl", title: "ตู้ ATM / CDM / สาขา ที่ใช้กับบัญชีนี้", rows: plR, sort0: [[2, -1]], xl: () => ["ตู้ ATM CDM สาขา ที่ใช้", dvAcc(ai).name, dvAcc(ai).acc], note: `คอลัมน์สุดท้าย = จำนวนรายการที่เครื่องของผู้ถือบัญชีอื่น (แอป ขาออก) อยู่ในรัศมี ${DVS.R} กม. จากจุดนั้น (ทุกช่วงเวลา) — ดูแบบจำกัดช่วงเวลาที่แท็บ แผนที่ › พร้อมกัน`,
    cols: [["สถานที่", (r) => r.p.lab || `${r.p.la.toFixed(4)}, ${r.p.lo.toFixed(4)}`, "t", (r) => `<b>${esc(r.p.lab || "ไม่ระบุชื่อ")}</b>${r.p.la ? `<br><small class="muted">${r.p.la.toFixed(5)}, ${r.p.lo.toFixed(5)}</small>` : ""}`],
      ["ประเภท", (r) => [...r.p.ks.keys()].map((k) => (DVK[k] || [""])[0]).join(" · "), "t", (r) => [...r.p.ks.keys()].map(dvTag).join(" ")], dvN("ครั้ง", (r) => r.p.n), ["ยอดรวม", (r) => r.p.amt, "a", (r) => dvB(r.p.amt)],
      ["ครั้งแรก", (r) => dvIso(r.p.lo_t), "d", (r) => esc(dvDT(r.p.lo_t))], ["ล่าสุด", (r) => dvIso(r.p.hi_t), "d", (r) => esc(dvDT(r.p.hi_t))], ["เครื่องผู้ถือบัญชีอื่นในรัศมี", (r) => r.near || "ไม่พบ", "t"]] });
}
function dvList() {
  const D = dvD(), ai = DVS.a, ev = dvEv(ai).filter((e) => e[7] >= 0 || e[8] >= 0 || dvGeo(e) || e[9] >= 0);
  $("#dvBody").innerHTML = '<div id="dvT6"></div>';
  xtMount($("#dvT6"), { id: "dvev", title: "รายการที่มีข้อมูลเครื่อง / พิกัด / ตู้", ph: "ค้นหาชื่อ / เบอร์ / IP / สถานที่ / ยอด", rows: ev, sort0: [[0, 1]], lims: [200, 1000, 0], xlNoSum: 1, xl: () => ["รายการที่มีข้อมูลเครื่อง พิกัด ตู้", dvAcc(ai).name, dvAcc(ai).acc],
    search: (e) => `${dvCp(e)} ${dvPh(e[7])} ${dvIp(e[8])} ${dvPlace(e)} ${e[4]} ${e[12]} ${D.ch[e[11]]}`,
    facets: [["d", "ทิศทาง", (e) => (e[3] === "L" ? "บันทึกการใช้แอป (เครื่องผู้ถือบัญชี)" : e[2] ? "ขาออก (เครื่องผู้ถือบัญชี)" : "ขาเข้า (เครื่องผู้โอน)")], ["c", "ช่องทาง", (e) => D.ch[e[11]]], ["g", "พิกัด", (e) => (dvGeo(e) ? "มีพิกัด" : "ไม่มีพิกัด")]],
    cols: [["วันเวลา", (e) => dvIso(e[1]), "d", (e) => `<span class="nw">${esc(dvDT(e[1]))}</span>`], ["ประเภท", (e) => e[12], "t"], ["ช่องทาง", (e) => D.ch[e[11]], "t"], ["คู่โอน", (e) => dvCp(e), "t"],
      ["ยอดเงิน", (e) => e[4], "a", dvAmtH], ["เบอร์", (e) => dvPh(e[7]), "t"], ["IP", (e) => dvIp(e[8]), "t"], ["สถานที่ / พิกัด", (e) => dvPlace(e), "t"]] });
}
function dvXls() {
  const D = dvD(), ai = DVS.a, a = dvAcc(ai), full = DVS.full; DVS.full = true;
  const ev = dvEv(ai), H = ["วันที่", "เวลา", "ทิศทาง", "ประเภทรายการ", "ช่องทาง", "คู่โอน", "ยอดเงิน", "หมายเลขโทรศัพท์", "IP Address", "Latitude", "Longitude", "ตู้ / สถานที่", "Teller"];
  const row = (e) => { const s = dvIso(e[1]); return [s.slice(0, 10), s.slice(11), e[2] ? "ขาออก" : "ขาเข้า", e[12], D.ch[e[11]], dvCp(e), e[4], dvPh(e[7]), dvIp(e[8]), dvGeo(e) ? e[5] : "", dvGeo(e) ? e[6] : "", e[9] >= 0 ? dvPlace(e) : "", e[13] || ""]; };
  const out = ev.filter((e) => e[2] && e[3] !== "L" && (e[7] >= 0 || e[8] >= 0)), ips = dvOwnIp(ai, 1), dev = dvOwnDev(ai), app = ev.filter((e) => e[3] === "L");
  const sh = [{ name: "ขาออก (เครื่องผู้ถือบัญชี)", rows: [H].concat(out.map(row)) },
    { name: "IP ที่ใช้", rows: [["IP Address", "สั่งโอนออก", "บันทึกการใช้แอป", "ครั้งแรก", "ล่าสุด", "วันเวลาที่ใช้ทุกครั้ง"]].concat(ips.map((x) => [dvIp(x.ii), x.tx, x.app, dvIso(x.lo), dvIso(x.hi), x.ts.map(dvIso).join(" | ")])) },
    ...(app.length ? [{ name: "บันทึกการใช้แอป", rows: [["วันที่", "เวลา", "IP Address", "Latitude", "Longitude", "ช่องทาง"]].concat(app.map((e) => { const s = dvIso(e[1]); return [s.slice(0, 10), s.slice(11), dvIp(e[8]), dvGeo(e) ? e[5] : "", dvGeo(e) ? e[6] : "", D.ch[e[11]]]; })) }] : []),
    { name: "เบอร์ที่ใช้", rows: [["หมายเลขโทรศัพท์", "รายการ", "ยอดรวม", "ครั้งแรก", "ล่าสุด", "จำนวน IP"]].concat(dev.map((d) => [dvPh(d.pi), d.n, d.amt, dvIso(d.lo), dvIso(d.hi), d.ips.size])) },
    { name: "ตู้ ATM CDM สาขา", rows: [H].concat(ev.filter((e) => "ACBE".includes(e[3])).map(row)) },
    { name: "หมายเหตุ", rows: [["หมายเหตุ"], ["บัญชี " + a.bank + " " + a.acc + " " + a.name], ["ขาออก = เครื่องของผู้สั่งทำรายการ ตามคอลัมน์ หมายเลขโทรศัพท์ / IP Address / Latitude / Longitude ของ statement ที่ธนาคารจัดส่ง"], ["บันทึกการใช้แอป = เวลา / IP / พิกัดของการเข้าใช้แอปที่ธนาคารส่งแยกจาก statement (ไม่ผูกกับรายการโอน)"], ["เป็นข้อเท็จจริงจาก statement ต้องยืนยันตัวผู้ใช้กับผู้ให้บริการโทรศัพท์ / อินเทอร์เน็ต"]] }];
  DVS.full = full;
  download2(fName(["เครื่อง IP พิกัด ของผู้สั่งทำรายการ", a.name, a.bank + " " + a.acc], "xlsx"), xlsxBook(sh));
}

/* ---------- แผนที่ (แบบเว็บแผนที่ของอีกคดี) ---------- */
function dvLeaflet() {
  if (window.L) return Promise.resolve();
  if (dvLeaflet._p) return dvLeaflet._p;
  const base = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
  dvLeaflet._p = new Promise((ok, no) => {
    const c = document.createElement("link"); c.rel = "stylesheet"; c.href = base + "leaflet.min.css"; c.integrity = "sha512-h9FcoyWjHcOcmEVkxOfTLnmZFWIH0iZhZT1H2TbOq55xssQGEJHEaIm+PgoUaZbRvQTNTluNOEfb1ZRy6D3BOw=="; c.crossOrigin = "anonymous"; c.referrerPolicy = "no-referrer"; document.head.appendChild(c);
    const s = document.createElement("script"); s.src = base + "leaflet.min.js"; s.integrity = "sha512-puJW3E/qXDqYp9IfhAI54BJEaWIfloJ7JWs7OeD5i6ruC9JZL1gERT1wjtwXFlh7CjE7ZJ+/vcRZRkIYIb6p4g=="; s.crossOrigin = "anonymous"; s.referrerPolicy = "no-referrer";
    s.onload = () => ok(); s.onerror = () => { dvLeaflet._p = null; no(new Error("โหลดแผนที่ไม่ได้")); }; document.head.appendChild(s);
  });
  return dvLeaflet._p;
}
function dvStop() { if (DVS.timer) { clearInterval(DVS.timer); DVS.timer = null; } if (DVS.map) { try { DVS.map.remove(); } catch (e) { } DVS.map = null; } }
function dvMapEv() {                                                /* รายการตามตัวกรองของแผนที่ */
  const lo = DVS.from ? Date.parse(DVS.from + "T00:00:00Z") / 1000 - Date.UTC(2015, 0, 1) / 1000 : -Infinity, hi = DVS.to ? Date.parse(DVS.to + "T23:59:59Z") / 1000 - Date.UTC(2015, 0, 1) / 1000 : Infinity;
  return dvD().ev.filter((e) => dvGeo(e) && DVS.accs.has(e[0]) && DVS.kinds.has(dvKind(e)) && e[1] >= lo && e[1] <= hi);
}
function dvMap() {
  const D = dvD(), box = $("#dvBody");
  box.innerHTML = `<div class="dvmb">
      <span class="dvmg">${D.accs.map((a, i) => a.cs ? "" : `<button class="chip dvac${DVS.accs.has(i) ? " on" : ""}" data-dvma="${i}" style="--c:${dvPal(i)}"><span class="dot" style="background:${dvPal(i)}"></span>${esc(a.name)} <small>xxx${a.acc.slice(-3)}</small></button>`).join("")}</span>
      <span class="dvmg">${Object.entries(DVK).map(([k, v]) => `<button class="chip dvkc${DVS.kinds.has(k) ? " on" : ""}" data-dvmk="${k}" style="--c:${v[1]}"><span class="dot" style="background:${v[1]}"></span>${v[0]}</button>`).join("")}</span>
      <span class="dvmg"><label>ตั้งแต่ <input type="date" id="dvFrom" value="${DVS.from}"></label><label>ถึง <input type="date" id="dvTo" value="${DVS.to}"></label>
        <span class="seg sm"><button class="${DVS.col === "k" ? "on" : ""}" data-dvcol="k">สีตามประเภท</button><button class="${DVS.col === "a" ? "on" : ""}" data-dvcol="a">สีตามบัญชี</button></span>
        <label title="รายการของคนละบัญชี ในรัศมีและช่วงเวลาที่กำหนด">พร้อมกัน ≤ <input type="number" id="dvR" min="0.1" step="0.5" value="${DVS.R}"> กม. <input type="number" id="dvTm" min="1" step="5" value="${DVS.T}"> นาที</label></span></div>
    <div class="dvmv"><span class="seg">${[["pl", "จุดที่ใช้"], ["co", "พร้อมกัน"], ["sq", "ไล่ทีละวัน"]].map(([k, l]) => `<button class="${DVS.mt === k ? "on" : ""}" data-dvmt="${k}">${l}</button>`).join("")}</span><span class="muted" id="dvSum"></span></div>
    <div class="dvmap"><div id="dvMapBox"></div><div class="dvday" id="dvDayB" hidden></div>
      <div class="dvlg"><span id="dvLg"></span><span><span class="dot" style="background:#FFD403;outline:2px solid #00264D"></span>หลายบัญชีใช้จุดเดียวกัน</span><span><span class="dot" style="background:transparent;outline:2px dashed #B3261E"></span>พร้อมกัน</span></div></div>
    <div class="dvpl" id="dvPlayer" ${DVS.mt === "sq" ? "" : "hidden"}><button class="ibx" id="dvPlay" title="เล่น / หยุด">▶︎</button><button class="ibx" id="dvPrev" title="วันก่อนหน้า">‹</button><input type="range" id="dvSl" min="0" max="0" value="0"><button class="ibx" id="dvNext" title="วันถัดไป">›</button><b id="dvPlab"></b></div>
    <div id="dvMT"></div>`;
  const paint = () => {
    const evs = dvMapEv(), L_ = window.L, lay = DVS.lay; if (!L_ || !DVS.map) return;
    lay.clearLayers();
    const own = evs.filter((e) => dvOwn(e) || "ACBE".includes(e[3])), co = [];
    for (let i = 0; i < D.accs.length; i++) for (let j = i + 1; j < D.accs.length; j++) if (DVS.accs.has(i) && DVS.accs.has(j)) dvCo(own.filter((e) => e[0] === i), own.filter((e) => e[0] === j), DVS.R, DVS.T).forEach((c) => co.push(c));
    const coSet = new Set(); co.forEach(([a, b]) => { coSet.add(a); coSet.add(b); });
    const days = [...new Set(evs.map((e) => dvDay(e[1])))].sort();
    let show = evs;
    if (DVS.mt === "sq") { if (DVS.day < 0 || DVS.day >= days.length) DVS.day = 0; show = evs.filter((e) => dvDay(e[1]) === days[DVS.day]); const sl = $("#dvSl"); sl.max = Math.max(0, days.length - 1); sl.value = DVS.day; $("#dvPlab").textContent = days.length ? `${dtD(days[DVS.day])} · ${show.length} รายการ (วันที่ ${DVS.day + 1}/${days.length})` : "ไม่มีรายการ"; }
    const pl = dvPlaces(show);
    pl.forEach((p) => { const ks = [...p.ks.entries()].sort((a, b) => b[1] - a[1]), as = [...p.accs.entries()].sort((a, b) => b[1] - a[1]), col = DVS.col === "a" ? dvPal(as[0][0]) : (DVK[ks[0][0]] || ["", "#555"])[1];
      const ownAcc = new Set(p.ev.filter((e) => dvOwn(e) || "ACBE".includes(e[3])).map((e) => e[0])), isCo = p.ev.some((e) => coSet.has(e));
      const mk = L_.circleMarker([p.la, p.lo], { radius: Math.min(22, 5 + Math.sqrt(p.n) * 1.6), color: isCo ? "#B3261E" : ownAcc.size > 1 ? "#00264D" : col, weight: isCo ? 2.5 : ownAcc.size > 1 ? 2.5 : 1, dashArray: isCo ? "5 4" : null, fillColor: ownAcc.size > 1 ? "#FFD403" : col, fillOpacity: 0.62 }).addTo(lay);
      mk.bindPopup(`<b>${esc(p.lab || `${p.la.toFixed(4)}, ${p.lo.toFixed(4)}`)}</b><br>${p.n} รายการ${p.amt ? ` · ${dvB(p.amt)} บาท` : ""}<br>${esc(dvDT(p.lo_t))} – ${esc(dvDT(p.hi_t))}<br>${as.map(([i, n]) => `${esc(dvAccL(i, 1))} ${n}`).join("<br>")}<br>${ks.map(([k, n]) => `${(DVK[k] || [""])[0]} ${n}`).join(" · ")}${p.night ? `<br>ช่วง 22:00–06:00 ${p.night} รายการ` : ""}`); });
    if (DVS.mt === "sq") { D.accs.forEach((a, i) => { const s = show.filter((e) => e[0] === i && (dvOwn(e) || "ACBE".includes(e[3]))).sort((x, y) => x[1] - y[1]); if (s.length > 1) L_.polyline(s.map((e) => [e[5], e[6]]), { color: dvPal(i), weight: 2.5, opacity: 0.8 }).addTo(lay); }); const b = $("#dvDayB"); b.hidden = !days.length; b.textContent = days.length ? dtD(days[DVS.day]) : ""; } else $("#dvDayB").hidden = true;
    if (pl.length && (!paint._fit || DVS.mt === "sq")) { const TH = pl.filter((p) => p.la > 5.5 && p.la < 20.6 && p.lo > 97.2 && p.lo < 105.8), FB = TH.length && TH.length < pl.length && !paint._all ? TH : pl; DVS.map.fitBounds(L_.latLngBounds(FB.map((p) => [p.la, p.lo])).pad(0.15), { maxZoom: 15 }); paint._fit = true; }
    const fo = pl.filter((p) => !(p.la > 5.5 && p.la < 20.6 && p.lo > 97.2 && p.lo < 105.8)), sm = $("#dvSum"); sm.innerHTML = `${fmt0(show.length)} รายการ · ${fmt0(pl.length)} จุด · พร้อมกัน ${fmt0(co.length)} คู่${fo.length ? ` <button type="button" class="chip sm" title="${paint._all ? "ซูมกลับมาที่ประเทศไทย" : "ซูมออกให้เห็นทุกจุด"}">${paint._all ? "เฉพาะในไทย" : `ต่างประเทศ ${fmt0(fo.length)} จุด`}</button>` : ""}`;   // เปิดมาเห็นประเทศไทยก่อน (14 ธ.ค. 69)
    const fb = sm.querySelector("button"); if (fb) fb.onclick = (e) => { e.stopPropagation(); paint._all = !paint._all; paint._fit = false; paint(); };
    $("#dvLg").innerHTML = (DVS.col === "a" ? D.accs.map((a, i) => (DVS.accs.has(i) ? `<span><span class="dot" style="background:${dvPal(i)}"></span>${esc(a.name)}</span>` : "")).join("") : Object.entries(DVK).map(([k, v]) => (DVS.kinds.has(k) ? `<span><span class="dot" style="background:${v[1]}"></span>${v[0]}</span>` : "")).join(""));
    const host = $("#dvMT");
    if (DVS.mt === "co") xtMount(host, { id: "dvco", title: `พร้อมกัน — รายการของคนละบัญชี ในรัศมี ${DVS.R} กม. ภายใน ${DVS.T} นาที`, rows: co, sort0: [[0, 1]], note: "นับรายการที่เป็นเครื่องของผู้ถือบัญชี (แอป ขาออก + บันทึกการใช้แอปที่ธนาคารส่งแยก) และตู้ ATM / CDM / สาขา — ไม่นับเครื่องของผู้โอนเข้า", xl: ["รายการพร้อมกัน ตามพิกัด"],
      cols: [["วันเวลา (1)", (r) => dvIso(r[0][1]), "d", (r) => `<span class="nw">${esc(dvDT(r[0][1]))}</span>`], ["บัญชี (1)", (r) => dvAccL(r[0][0], 1), "t"], ["รายการ (1)", (r) => dvEvTx(r[0]), "t", (r) => `${dvTag(dvKind(r[0]))} ${esc(dvEvTx(r[0]))}`], ["สถานที่ (1)", (r) => dvPlace(r[0]), "t"],
        ["เวลา (2)", (r) => dvIso(r[1][1]), "d", (r) => `<span class="nw">${esc(dvDT(r[1][1]))}</span>`], ["บัญชี (2)", (r) => dvAccL(r[1][0], 1), "t"], ["รายการ (2)", (r) => dvEvTx(r[1]), "t", (r) => `${dvTag(dvKind(r[1]))} ${esc(dvEvTx(r[1]))}`], ["สถานที่ (2)", (r) => dvPlace(r[1]), "t"],
        ["ห่าง (นาที)", (r) => Math.abs(r[0][1] - r[1][1]) / 60, "a", (r) => (Math.abs(r[0][1] - r[1][1]) / 60).toFixed(1)], ["ระยะ (กม.)", (r) => r[2], "a", (r) => r[2].toFixed(2)]] });
    else if (DVS.mt === "sq") xtMount(host, { id: "dvsq", title: "รายการของวันที่เลือก (เรียงตามเวลา)", rows: show.slice().sort((a, b) => a[1] - b[1]), sort0: [], xl: ["รายการตามพิกัด รายวัน"],
      cols: [["เวลา", (e) => dvIso(e[1]), "d", (e) => esc(dvIso(e[1]).slice(11))], ["บัญชี", (e) => dvAccL(e[0], 1), "t"], ["รายการ", (e) => e[12], "t", (e) => `${dvTag(dvKind(e))} ${esc(e[12])}`], ["คู่โอน", (e) => dvCp(e), "t"], ["ยอดเงิน", (e) => e[4], "a", dvAmtH], ["สถานที่ / พิกัด", (e) => dvPlace(e), "t"]] });
    else xtMount(host, { id: "dvpls", title: "จุดที่ใช้ (ตามตัวกรองของแผนที่)", rows: pl, sort0: [[2, -1]], lims: [100, 500, 0], xl: ["จุดที่ใช้ตามพิกัด"], onRow: (r) => { DVS.map.setView([r.la, r.lo], 16); },
      cols: [["สถานที่ / พิกัด", (r) => r.lab || `${r.la.toFixed(4)}, ${r.lo.toFixed(4)}`, "t", (r) => `<b>${esc(r.lab || "พิกัดจากแอป")}</b><br><small class="muted">${r.la.toFixed(5)}, ${r.lo.toFixed(5)}</small>`], ["บัญชี", (r) => [...r.accs.entries()].map(([i, n]) => `${dvAccL(i, 1)} ${n}`).join(" · "), "t"],
        dvN("รายการ", (r) => r.n), ["ยอดรวม", (r) => r.amt, "a", (r) => dvB(r.amt)], dvN("ช่วง 22–06 น.", (r) => r.night), ["ครั้งแรก", (r) => dvIso(r.lo_t), "d", (r) => esc(dvDT(r.lo_t))], ["ล่าสุด", (r) => dvIso(r.hi_t), "d", (r) => esc(dvDT(r.hi_t))],
        ["ประเภท", (r) => [...r.ks.keys()].map((k) => (DVK[k] || [""])[0]).join(" · "), "t", (r) => [...r.ks.keys()].map(dvTag).join(" ")]] });
  };
  const MB = $("#dvMapBox");
  dvLeaflet().then(() => {
    if (!MB || !MB.isConnected || $("#dvMapBox") !== MB) return;
    const map = window.L.map(MB, { preferCanvas: true }).setView([13.8, 100.6], 10);
    window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, referrerPolicy: "strict-origin-when-cross-origin", attribution: "© OpenStreetMap contributors" }).addTo(map);
    DVS.map = map; DVS.lay = window.L.layerGroup().addTo(map); paint._fit = false; paint();
  }).catch((e) => { $("#dvMapBox").innerHTML = `<p class="muted" style="padding:16px">${esc(e.message)} — ตารางด้านล่างยังใช้ได้</p>`; });
  box.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const tg = (S, v) => (S.has(v) ? S.delete(v) : S.add(v));
    if (b.dataset.dvma != null) { tg(DVS.accs, +b.dataset.dvma); b.classList.toggle("on"); paint._fit = false; paint(); }
    else if (b.dataset.dvmk) { tg(DVS.kinds, b.dataset.dvmk); b.classList.toggle("on"); paint(); }
    else if (b.dataset.dvcol) { DVS.col = b.dataset.dvcol; $$("[data-dvcol]").forEach((x) => x.classList.toggle("on", x === b)); paint(); }
    else if (b.dataset.dvmt) { DVS.mt = b.dataset.dvmt; if (DVS.timer) { clearInterval(DVS.timer); DVS.timer = null; } $$("[data-dvmt]").forEach((x) => x.classList.toggle("on", x === b)); $("#dvPlayer").hidden = DVS.mt !== "sq"; paint._fit = false; paint(); }
    else if (b.id === "dvPrev") { DVS.day = Math.max(0, DVS.day - 1); paint(); }
    else if (b.id === "dvNext") { DVS.day++; paint(); }
    else if (b.id === "dvPlay") { if (DVS.timer) { clearInterval(DVS.timer); DVS.timer = null; b.textContent = "▶︎"; } else { b.textContent = "❚❚"; DVS.timer = setInterval(() => { if (!$("#dvSl") || DVS.day >= +$("#dvSl").max) { clearInterval(DVS.timer); DVS.timer = null; if ($("#dvPlay")) $("#dvPlay").textContent = "▶︎"; return; } DVS.day++; paint(); }, 1500); } }
    else return;
    e.stopPropagation();
  };
  box.onchange = (e) => { const t = e.target;
    if (t.id === "dvFrom") DVS.from = t.value; else if (t.id === "dvTo") DVS.to = t.value; else if (t.id === "dvR") DVS.R = Math.max(0.1, +t.value || 1); else if (t.id === "dvTm") DVS.T = Math.max(1, +t.value || 60); else if (t.id === "dvSl") DVS.day = +t.value; else return;
    paint._fit = false; paint(); };
}

/* ---------- หน้า ถอนเงินสดแล้วฝากต่อ ---------- */
const DVLV = { ...Object.fromEntries((window.cashLv || [["จุดเดียวกัน ยอดเท่ากัน", "#B3261E"], ["จุดเดียวกัน ยอดต่างกัน", "#D9663B"], ["ต่างจุด ยอดเท่ากัน", "#1565C0"], ["จุดใกล้กัน / บัญชีเดียวกันไม่ทราบจุด", "#607D8B"]]).map(([t, c], i) => [String(i + 1), [String(i + 1), t, c]])), A: ["A", "ยอดเท่ากัน · จุดเดียวกัน · ไม่เกิน 3 ชม.", "#B3261E"], B: ["B", "ยอดเท่ากัน · ไม่เกิน 48 ชม. (เดินทางทัน)", "#E08A00"], C: ["C", "ฝากน้อยกว่ายอดถอน · ใกล้กัน ≤ 5 กม. · ไม่เกิน 3 ชม.", "#1565C0"] };
function pCashx() {
  const m = $("#main"), D = dvD();
  if (!D || !D.cash) { m.innerHTML = '<p class="muted">ยังไม่มีข้อมูลเงินสดของคดีนี้</p>'; return; }
  dvStop();
  const C_ = D.cash, how = (c) => c[14] || (c[1] ? "ถอนเงินสด" : "ฝากเงินสด"), W = C_.filter((c) => c[1]), Dp = C_.filter((c) => how(c) === "ฝากเงินสด"), Ct = C_.filter((c) => /^รับโอนที่/.test(how(c))), Cq = C_.filter((c) => how(c) === "ฝากด้วยเช็ค"), Ca = C_.filter((c) => how(c) === "รับโอนผ่านตู้ ATM"), CP = window.cashPairs ? cashPairs() : null, P = CP ? CP.L.filter((p) => p.a.cx != null && p.b.cx != null).map((p) => ({ lv: String(p.l), w: p.a.cx, d: p.b.cx })) : D.pairs, MU = D.multi || [], sum = (a) => a.reduce((s, c) => s + c[4], 0);
  const inPair = new Map(); P.forEach((p) => { [p.w, p.d].forEach((i) => { const v = inPair.get(i); if (!v || p.lv < v) inPair.set(i, p.lv); }); });
  const own = D.ev.filter((e) => dvOwn(e) && dvGeo(e)).sort((a, b) => a[1] - b[1]);
  const nearOf = (c) => { if (!c[11]) return ""; const o = new Map(); own.forEach((e) => { if (e[0] !== c[0] && Math.abs(e[1] - c[2]) <= 3600 && dvHav(c[11], c[12], e[5], e[6]) <= 1) o.set(e[0], (o.get(e[0]) || 0) + 1); }); return [...o.entries()].map(([i, n]) => `${dvAccL(i, 1)} ${n}`).join(" · "); };
  const cl = (c) => `${c[7]}${c[8] ? ` (${c[8]})` : ""}`, lv = (k) => `<span class="dvkb" style="background:${DVLV[k][2]}" title="${DVLV[k][1]}">${/^\d$/.test(k) ? DVLV[k][1] : "ระดับ " + k}</span>`;
  const card = (v, l, s) => `<div class="dvc"><b>${v}</b><span>${l}</span>${s ? `<small>${s}</small>` : ""}</div>`;
  const note = "ทุกบัญชีที่มี statement ทุกธนาคาร · รายการติดกันของบัญชีเดียว จุดเดียว ห่างไม่เกิน 10 นาที นับเป็น 1 ครั้ง · จับคู่ 2 ทาง : ถอนแล้วฝากต่อ และ ฝากแล้วถอนต่อ ภายใน 1 ชม. เป็นค่าเริ่มต้น (เปลี่ยนได้ที่ วิธีจับคู่) · ลำดับ : จุดเดียวกันยอดเท่ากัน · จุดเดียวกันยอดต่างกัน · ต่างจุดยอดเท่ากัน (เดินทางทัน) · จุดใกล้กันไม่เกิน 5 กม. หรือบัญชีเดียวกันที่ธนาคารไม่บอกจุด · ตู้ที่ตั้งในสาขา = สาขานั้น · ที่ตั้งที่ธนาคารเว้นว่าง เติมจากรายการอื่นของตู้เดียวกัน · การจับคู่เป็นประเด็นให้ตรวจ ต้องยืนยันด้วยใบถอน ใบนำฝาก และภาพจากกล้อง";
  m.innerHTML = `<style>${DV_CSS}</style><div class="dvw">
    <div class="dvh"><h2>${IC("dvcash")} ถอนเงินสดแล้วฝากต่อ ${infoI(note)}</h2></div>
    <div class="dvcs">${card(fmt0(W.length), "ถอนเงินสด (ครั้ง)", dvB(sum(W)) + " บาท")}${card(fmt0(Dp.length), "ฝากเงินสด (ครั้ง)", dvB(sum(Dp)) + " บาท")}${card(fmt0(Ct.length), "รับโอนที่เคาน์เตอร์ / ตู้ CDM", dvB(sum(Ct)) + " บาท")}${Cq.length ? card(fmt0(Cq.length), "ฝากด้วยเช็ค", dvB(sum(Cq)) + " บาท") : ""}${card(fmt0(Ca.length), "รับโอนผ่านตู้ ATM", dvB(sum(Ca)) + " บาท")}${CP ? card(CP.L.length, `คู่ที่จับได้ ภายใน ${CP.h} ชม.`, `ถอน → ฝาก ${CP.L.filter((p) => p.dr === "wd").length} · ฝาก → ถอน ${CP.L.filter((p) => p.dr === "dw").length}`) : card(P.length, "คู่ ถอน → ฝากเข้าอีกบัญชี")}${card(MU.length, "ฝากคนละบัญชี จุดเดียวกัน ≤ 15 นาที")}</div>
    ${dvTasksH("สิ่งที่ต้องตรวจต่อ (งานในแผนสั่งการ)", ["DG-3", "DG-4", "DG-6"])}
    <div id="cxG"></div><div id="cxP"></div><div id="cxM"></div><div id="cxS"></div><div id="cxA"></div></div>`;
  if (window.cashTabs) cashTabs($("#cxG")); else if (window.atmChart) atmChart($("#cxG"));
  xtMount($("#cxM"), { id: "cxm", title: "เงินเข้าคนละบัญชี ที่จุดเดียวกัน ภายใน 15 นาที", rows: MU, sort0: [], xl: ["เงินสดเข้าคนละบัญชี จุดเดียวกัน ภายใน 15 นาที"], note: "ฝากเงินสด / รับโอนที่เคาน์เตอร์ / ตู้ CDM เข้า 2 บัญชี ที่ตู้หรือสาขาเดียวกัน ห่างกันไม่เกิน 15 นาที — อาจเป็นผู้ฝากรายเดียวกัน ต้องยืนยันด้วยใบนำฝาก",
    cols: [["วันเวลา (1)", (m) => dvIso(C_[m[0]][2]), "d", (m) => `<span class="nw">${esc(dvDT(C_[m[0]][2]))}</span>`], ["เข้าบัญชี (1)", (m) => dvAccL(C_[m[0]][0], 1), "t"], ["ยอด (1)", (m) => C_[m[0]][4], "a", (m) => dvB(C_[m[0]][4])],
      ["เวลา (2)", (m) => dvIso(C_[m[1]][2]), "d", (m) => `<span class="nw">${esc(dvDT(C_[m[1]][2]))}</span>`], ["เข้าบัญชี (2)", (m) => dvAccL(C_[m[1]][0], 1), "t"], ["ยอด (2)", (m) => C_[m[1]][4], "a", (m) => dvB(C_[m[1]][4])],
      ["สถานที่", (m) => cl(C_[m[0]]), "t"], ["ห่าง (นาที)", (m) => m[2], "a", (m) => m[2].toFixed(1)], ["Teller", (m) => (m[3] ? "คนเดียวกัน" : ""), "t"]] });
  /* จุดเงินสดที่มากกว่า 1 บัญชีใช้ร่วมกัน (ตู้ / สาขาเดียวกัน) */
  const sp = new Map(); C_.forEach((c) => { if (!c[7]) return; const k = c[8] ? c[8] + "|" + c[7] : c[7], v = sp.get(k) || { lab: cl(c), k: c[6], n: 0, amt: 0, lo: c[2], hi: c[2], by: new Map() }; v.n++; v.amt += c[4]; v.lo = Math.min(v.lo, c[2]); v.hi = Math.max(v.hi, c[2]);
    const b = v.by.get(c[0]) || { w: 0, wa: 0, d: 0, da: 0 }; if (c[1]) { b.w++; b.wa += c[4]; } else { b.d++; b.da += c[4]; } v.by.set(c[0], b); sp.set(k, v); });
  const SP = [...sp.values()].filter((v) => v.by.size > 1 && [...v.by.keys()].some((i) => !D.accs[i].t1)).sort((a, b) => b.by.size - a.by.size || b.n - a.n);
  const byTxt = (v, html) => [...v.by.entries()].map(([i, b]) => `${html ? `<b>${esc(dvAccL(i, 1))}</b>` : dvAccL(i, 1)} ${b.d ? `เงินเข้า ${b.d} ครั้ง ${fmt0(b.da)}` : ""}${b.d && b.w ? " · " : ""}${b.w ? `ถอน ${b.w} ครั้ง ${fmt0(b.wa)}` : ""}`).join(html ? "<br>" : " | ");
  xtMount($("#cxS"), { id: "cxs", title: "ตู้ / สาขา ที่มากกว่า 1 บัญชีใช้ทำรายการเงินสด", rows: SP, sort0: [], xl: ["ตู้ สาขา ที่หลายบัญชีใช้เงินสดร่วมกัน"], note: "จุดเดียวกัน = รหัสตู้และชื่อสถานที่เดียวกันตาม statement — แสดงเฉพาะจุดที่มีบัญชีบุคคลอย่างน้อย 1 บัญชี",
    cols: [["สถานที่", (v) => v.lab, "t", (v) => `<b>${esc(v.lab)}</b>`], dvN("จำนวนบัญชี", (v) => v.by.size), ["บัญชีที่ใช้", (v) => byTxt(v), "t", (v) => byTxt(v, 1)], dvN("ครั้ง", (v) => v.n), ["ยอดรวม", (v) => v.amt, "a", (v) => dvB(v.amt)],
      ["ครั้งแรก", (v) => dvIso(v.lo), "d", (v) => esc(dvDT(v.lo))], ["ล่าสุด", (v) => dvIso(v.hi), "d", (v) => esc(dvDT(v.hi))]] });
  window.cxPairs = () => { const h = document.getElementById("cxP"); if (!h || !window.cashPairs) return; const Z = cashPairs(), ac = (e) => `${DB.accounts[e.ai].name} ${DB.accounts[e.ai].bank} ${DB.accounts[e.ai].acc}`, pl = (e) => `${e.lab || "ไม่ระบุจุด"}${e.code && !e.lab.includes(e.code) ? ` (${e.code})` : ""}`, DR = { wd: "ถอน → ฝาก", dw: "ฝาก → ถอน" };
    const cnt = (dr, l) => Z.L.filter((p) => p.dr === dr && p.l === l).length, sm = Object.keys(DR).map((dr) => `<tr><th>${DR[dr]}</th>${cashLv.map((x, i) => `<td><b>${fmt0(cnt(dr, i + 1))}</b><small>บังเอิญล้วนราว ${Z.nz[dr][i].toFixed(1)}</small></td>`).join("")}</tr>`).join("");
    h.innerHTML = `<div class="cxsm"><table><thead><tr><th>คู่ภายใน ${Z.h} ชม.</th>${cashLv.map((x) => `<th><i style="background:${x[1]}"></i>${esc(x[0])}</th>`).join("")}</tr></thead><tbody>${sm}</tbody></table></div><div id="cxPt"></div>`;
    xtMount($("#cxPt"), { id: "cxp2", title: `คู่ ถอน → ฝาก และ ฝาก → ถอน ภายใน ${Z.h} ชม.`, rows: Z.L, sort0: [[1, 1]], lims: [100, 500, 0], note, xl: ["คู่ถอน-ฝากเงินสด"],
      facets: [["dr", "ทิศทาง", (p) => DR[p.dr]], ["lv", "ลำดับ", (p) => `${p.l} ${cashLv[p.l - 1][0]}`], ["rel", "ความสัมพันธ์", (p) => p.rel], ["a", "บัญชีรายการแรก", (p) => ac(p.a)], ["b", "บัญชีรายการหลัง", (p) => ac(p.b)]],
      cols: [["ลำดับ", (p) => p.l, "t", (p) => lv(String(p.l))], ["ทิศทาง", (p) => DR[p.dr], "t", (p) => `<span class="nw">${DR[p.dr]}</span>`], ["รายการแรก", (p) => dvIso(p.a.t0), "d", (p) => `<span class="nw">${esc(dvDT(p.a.t0))}</span>`], ["บัญชี (แรก)", (p) => ac(p.a), "t"], ["ยอด (แรก)", (p) => p.a.v, "a", (p) => `<span class="${p.a.o ? "amt-out" : "amt-in"}">${dvB(p.a.v)}</span>`], ["จุด (แรก)", (p) => pl(p.a), "t"],
        ["ห่าง (นาที)", (p) => Math.round(p.gap / 60), "a"], ["รายการหลัง", (p) => dvIso(p.b.t0), "d", (p) => `<span class="nw">${esc(dvDT(p.b.t0))}</span>`], ["บัญชี (หลัง)", (p) => ac(p.b), "t"], ["ยอด (หลัง)", (p) => p.b.v, "a", (p) => `<span class="${p.b.o ? "amt-out" : "amt-in"}">${dvB(p.b.v)}</span>`], ["จุด (หลัง)", (p) => pl(p.b), "t"],
        ["จับคู่กันได้ (บาท)", (p) => Math.round(p.v * 100) / 100, "a", (p) => dvB(p.v)], ["ระยะ (กม.)", (p) => (p.same ? 0 : p.km == null ? -1 : p.km), "a", (p) => (p.same ? "จุดเดียวกัน" : p.km == null ? '<span class="muted">ไม่ทราบ</span>' : p.km.toFixed(1))], ["ความสัมพันธ์", (p) => p.rel, "t"]] }); };
  cxPairs();
  const rows = C_.map((c, i) => ({ c, i, st: inPair.get(i) || "", near: nearOf(c) }));
  xtMount($("#cxA"), { id: "cxa", title: "เงินสด / รายการที่เคาน์เตอร์และตู้ ทุกครั้ง ทุกบัญชี", rows, sort0: [[0, 1]], lims: [200, 1000, 0], xl: ["เงินสด ถอน-ฝาก ทุกบัญชี"], ph: "ค้นหาสถานที่ / ตู้ / ชื่อ / ยอด",
    note: "คอลัมน์ เครื่องผู้ถือบัญชีอื่นที่อยู่ใกล้ = เครื่องของผู้ถือบัญชีอื่น (แอป ขาออก หรือบันทึกการใช้แอป มีพิกัด) ที่ทำรายการในรัศมี 1 กม. ภายใน 60 นาที ก่อน-หลังรายการเงินสดนั้น",
    facets: [["d", "ประเภท", (r) => how(r.c)], ["a", "บัญชี", (r) => dvAccL(r.c[0], 1)], ["k", "ช่องทาง", (r) => ({ A: "ตู้ ATM", C: "ตู้ CDM", B: "สาขา", E: "จุดบริการ" }[r.c[6]] || "อื่น ๆ")], ["s", "จับคู่", (r) => (r.st ? "พบคู่ " + (DVLV[r.st] || ["", r.st])[1] : "ไม่พบคู่")]],
    cols: [["วันเวลา", (r) => dvIso(r.c[2]), "d", (r) => `<span class="nw">${esc(dvDT(r.c[2]))}</span>`], ["บัญชี", (r) => dvAccL(r.c[0], 1), "t"], ["รายการ", (r) => how(r.c), "t"],
      ["ยอดเงิน", (r) => r.c[4], "a", (r) => `<span class="${r.c[1] ? "amt-out" : "amt-in"}">${dvB(r.c[4])}</span>${r.c[5] > 1 ? `<br><small class="muted">${r.c[5]} รายการ : ${r.c[13].map((x) => fmt0(x)).join(" + ")}</small>` : ""}`],
      ["สถานที่", (r) => cl(r.c), "t"], ["คู่โอนตาม statement", (r) => r.c[15] || "", "t"], ["Teller / สาขา", (r) => (r.c[6] === "B" || r.c[6] === "E" ? `${r.c[9]} ${r.c[10]}` : ""), "t"], ["จับคู่", (r) => r.st, "t", (r) => (r.st ? lv(r.st) : '<span class="muted">ไม่พบคู่</span>')],
      ["เครื่องผู้ถือบัญชีอื่นที่อยู่ใกล้", (r) => r.near, "t", (r) => (r.near ? `<b class="dvhit">${esc(r.near)}</b>` : "")]] });
}

/* งานในแผนสั่งการที่มาจากหน้านี้ (รหัสหลักฐาน DG-n ; ข้อมูลชีตสดถ้าเปิดหน้าแผนงานแล้ว ไม่งั้นรอบ build) */
function dvPlanT(evs) { const P = (typeof PLD !== "undefined" && PLD) || (typeof DB !== "undefined" && DB.plan), T = (P && P.plan && P.plan.tasks) || [];
  return T.filter((t) => /^DG-/.test(t.ev || "") && (!evs || evs.includes(t.ev))); }
function dvTaskOpen(id) { if (typeof pldOpen !== "function") return go("plan");
  if (typeof PLD !== "undefined" && !PLD && DB.plan && typeof pldCalc === "function") PLD = pldCalc(JSON.parse(JSON.stringify(DB.plan)));
  pldOpen(id); }
function dvTasksH(title, evs) { const T = dvPlanT(evs); if (!T.length) return "";
  const st = (x) => (typeof pldStB === "function" ? pldStB(x) : esc(x || ""));
  return `<div class="dvtk"><b>${esc(title)}</b><div class="dvtkl">${T.map((t) => `<button type="button" class="dvtki" onclick="dvTaskOpen('${esc(t.id)}')"><span class="dvtid">${esc(t.id)}</span><span class="dvtt">${esc(t.task)}</span><span class="dvtm">${st(t.status)}${t.due ? ` <span class="nw">ส่ง ${esc(dTh(t.due))}</span>` : ""}${t.over ? ' <b style="color:#C62828">เลยกำหนด</b>' : ""}</span></button>`).join("")}</div></div>`; }
window.dvTaskOpen = dvTaskOpen;
const DV_CSS = `
.dvw{max-width:1500px;margin:0 auto}
.dvh{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.dvh h2{margin:0;display:flex;align-items:center;gap:8px}.dvt{display:flex;gap:6px;margin-left:auto;min-width:0}
.dva{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.dva small{opacity:.65}
.dvcs{display:flex;gap:8px;overflow-x:auto;margin:4px 0 12px;padding-bottom:4px}
.dvc{flex:1 0 150px;min-width:140px;border:1px solid var(--line,#dde3ec);border-radius:12px;padding:9px 12px;display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center;background:var(--card,#fff)}
.dvc b{font-size:1.25rem;line-height:1.2}.dvc span{grid-column:1/-1;font-size:.8rem;opacity:.75}.dvc small{grid-column:1/-1;font-size:.72rem;opacity:.6}.dvc svg.ic{opacity:.6}
.dvtabs{margin:2px 0 12px;max-width:100%;overflow-x:auto;scrollbar-width:none;flex-wrap:nowrap!important}.dvtabs button{flex:none;white-space:nowrap}.dvt[hidden]{display:none}
.seg{display:inline-flex;border:1px solid var(--line,#ccd5e0);border-radius:10px;overflow:hidden}.seg button{border:0;background:transparent;padding:6px 14px;cursor:pointer;font:inherit;color:inherit}.seg button.on{background:#FFD403;color:#00264D;font-weight:600}.seg.sm button{padding:4px 10px;font-size:.82rem}
.dvtk{margin:8px 0 14px}.dvtk>b{display:block;margin:0 0 6px}.dvtkl{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}.dvtki{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;text-align:left;border:1px solid var(--line,#dde3ec);border-left:4px solid #FFD403;border-radius:10px;background:var(--card,#fff);color:inherit;padding:8px 10px;cursor:pointer;font:inherit}.dvtki:hover{border-color:#00264D}.dvtid{grid-row:1/3;font-weight:700;color:#00264D;background:#FFD403;border-radius:6px;padding:2px 7px;align-self:start}.dvtt{font-weight:600;line-height:1.35}.dvtm{font-size:.85em;opacity:.9}
.dvobs{border:1px solid var(--line,#dde3ec);border-left:4px solid #FFD403;border-radius:10px;padding:10px 14px;margin:0 0 14px;background:var(--card,#fff);font-size:.92rem}.dvobs ul{margin:4px 0 10px;padding-left:20px}.dvobs ul:last-child{margin-bottom:0}.dvobs li{margin:2px 0}
.dvhit{color:#B3261E}
.cxsm{overflow-x:auto;margin:4px 0 14px}.cxsm table{border-collapse:collapse;min-width:640px;width:100%}.cxsm th,.cxsm td{border:1px solid var(--line,#dde3ec);padding:7px 11px;text-align:left;font-size:.88rem}.cxsm thead th{background:#EDF2F7;color:#00264D}.cxsm td b{font-size:1.15rem;margin-right:8px}.cxsm td small{color:#5f6b7a}.cxsm i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
.dvkb{display:inline-block;color:#fff;font-size:.72rem;padding:1px 8px;border-radius:99px;white-space:nowrap}
.dvmb{display:flex;flex-direction:column;gap:8px;margin-bottom:8px}.dvmg{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:.85rem}
.dvmg input[type=number]{width:62px}.dvmg input{font:inherit;padding:3px 6px;border:1px solid var(--line,#ccd5e0);border-radius:8px;background:transparent;color:inherit}
.chip.dvac,.chip.dvkc{opacity:.5}.chip.dvac.on,.chip.dvkc.on{opacity:1;background:transparent;color:inherit;border-color:var(--c)}
.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:middle}
.dvmv{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:6px 0}
.dvmap{position:relative;border-radius:12px;overflow:hidden;border:1px solid var(--line,#dde3ec)}#dvMapBox{height:min(62vh,620px);min-height:340px;background:#e8edf3}
.dvday{position:absolute;top:10px;right:10px;z-index:500;background:#00264D;color:#FFD403;font-weight:700;padding:4px 12px;border-radius:99px}
.dvlg{position:absolute;left:8px;bottom:8px;z-index:500;background:rgba(255,255,255,.92);color:#00264D;border-radius:8px;padding:4px 10px;font-size:.74rem;display:flex;gap:10px;flex-wrap:wrap;max-width:calc(100% - 16px)}.dvlg span span{margin-right:10px}
.dvpl{display:flex;align-items:center;gap:8px;margin:8px 0}.dvpl input[type=range]{flex:1}
.nw{white-space:nowrap}
@media (max-width:640px){.dvc{flex-basis:130px}#dvMapBox{height:56vh}}
`;
window.pDev = pDev; window.pCashx = pCashx;
