/* CIB Case Dashboard — ข้อมูลทั้งหมดถูกเข้ารหัส (AES-GCM) ถอดด้วยรหัสผ่านในเบราว์เซอร์เท่านั้น */
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PREF = (() => { try { return JSON.parse(localStorage.getItem("cib_prefs")) || {}; } catch (e) { return {}; } })();   // ตั้งค่าการแสดงผล (shell.js)
const nf = (v, d) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const nfz = (v) => nf(v, Math.round(Math.abs(v) * 100) % 100 ? 2 : 0);   // เงินเต็ม ไม่ใส่ .00 เมื่อไม่มีสตางค์ (ผู้ใช้สั่ง 11 ธ.ค. 69) : 666,999 / 192,999.17
/* ตัวเลขเงินทั้งระบบ (ผู้ใช้สั่ง 11 ธ.ค. 69 "ในชาร์ตแสดงเลขเงินเต็มๆก่อน อย่าเพิ่งย่อ และสามารถกดสลับมาให้เห็นเลขย่อได้ ตั้งแต่ยอดหลักหมื่นถึงแสนใช้ ...k ยอดล้านขึ้นไปใช้ ...m ปรับใช้ทั้งระบบ")
   ค่าเริ่มต้น = เต็ม (1,250,000.00) ; ย่อ = < 1 หมื่น เลขเต็ม / หลักหมื่น–แสน = k / ล้านขึ้นไป = m ; สลับที่ปุ่มบนแถบหัว (#monBtn) หรือ ตั้งค่า › ตัวเลขเงิน */
/* สีสถานะชุดเดียว (เว็บ per ; ผู้ใช้สั่ง 21 ธ.ค. 69 "ทำสีสถานะให้ครบทุกหน้า") : แดง = เลยกำหนด / ไม่มาพบ / ขาดหลักฐาน · เหลือง = รอ / วันนี้ / ใกล้กำหนด
   เขียว = เสร็จ / ได้แล้ว / สอบแล้ว · น้ำเงิน = กำลังทำ / มีนัด / เสนอ · เทา = ยังไม่เริ่ม / ไม่ต้องทำ ; หน้าใหม่ใช้ smc(คีย์) หรือ smTxt(ข้อความสถานะ) ห้ามใส่สีเอง */
const SMC = { red: "#C62828", yel: "#B7791F", grn: "#2E7D32", blu: "#1565C0", gry: "#78909C" }, SMP = (window.SITE_FEAT || []).includes("per");
const smc = (k, old) => (SMP || !old ? SMC[k] : old), smk = (k, old) => (SMP ? k : old);
const smKey = (s) => { s = String(s || ""); return !s || /ไม่ต้อง|ไม่ใช้|ยกเลิก|ไม่นับ|รอดำเนินการ|ยังไม่(ขอ|เริ่ม|ออก|นัด|ตรวจ|ระบุ|มีข้อมูล|มีภาพ|มีนัด)|ลำดับรอง/.test(s) && !/^รอ(?!ดำเนินการ)/.test(s) ? "gry" : /เลย(กำหนด|วัน|นัด)|เกินกำหนด|ไม่มาพบ|ไม่มีหลักฐาน|ขาด/.test(s) ? "red" : /รอ|ค้าง|วันนี้|ใกล้|บางส่วน/.test(s) ? "yel" : /กำลัง|ระหว่าง|เตรียม|นัด|เสนอ|ประสาน/.test(s) ? "blu" : /แล้ว|เสร็จ|ยืนยัน|ครบ|ยุติ|ได้รับ|เรียบร้อย|มีหลักฐาน/.test(s) ? "grn" : "gry"; };
const smTxt = (s, old) => (SMP ? SMC[smKey(s)] : old), SMCLS = { red: "r", yel: "y", grn: "g", blu: "b", gry: "" };
const moneyS = (x) => { const v = Number(x || 0), a = Math.abs(v), m = PREF.money || "full";
  if (m === "full") return nfz(v);
  if (m === "auto") return a >= 1e6 ? nf(v / 1e6, 2) + " ล." : a >= 1e5 ? nf(v / 1e5, 2) + " แสน" : nf(v, 0);
  if (!a) return "0";
  if (a < 1e4) return nf(v, Math.abs(v % 1) > 0.004 ? 2 : 0);          // ต่ำกว่าหลักหมื่น = เลขเต็ม
  if (a < 999950) { const k = Math.round(v / 100) / 10; return nf(k, Math.abs(k % 1) > 0.001 ? 1 : 0) + "k"; }   // หลักแสน = 100k / 152.4k (ผู้ใช้สั่ง 10 ธ.ค. 69 ; เลขเต็มตั้งค่าได้ที่ ตั้งค่า › ตัวเลขเงิน)
  return nf(v / 1e6, 2) + "m"; };                                         // ล้านขึ้นไป = 1.25m
const MK = (x) => { if (!(window.SITE_FEAT || []).includes("per") || (PREF.money || "full") !== "full") return moneyS(x); const v = Number(x || 0), a = Math.abs(v); return a >= 1e6 ? nf(v / 1e6, 2) + " ล้าน" : a >= 1e5 ? nf(v / 1e5, 2) + " แสน" : nf(v, Math.abs(v % 1) > 0.004 ? 2 : 0); };   // การ์ดสรุปของเว็บ per (ข้อ D7 20 ธ.ค. 69) : ตัวเลขใหญ่อ่านเร็ว เลขเต็มอยู่บรรทัดรอง
const MAx = (v) => ((PREF.money || "full") === "full" ? nf(Number(v || 0), 0) : moneyS(v));   // ป้ายแกน / เส้นกริดในชาร์ต (ยอดกลม ไม่มีสตางค์)
const fmt = (x) => (PREF.tblShort ? moneyS(x) : nfz(Number(x || 0)));
const fmt0 = (x) => Number(x || 0).toLocaleString("en-US", { maximumFractionDigits: 0 });
const M = (x) => moneyS(x);
const MTH = ["", "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const dTh = (iso) => { if (!iso) return ""; const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number); if (!y) return String(iso); if (!m) return `ปี ${y + 543}`; if (!d) return `${MTH[m]} ${String(y + 543).slice(2)}`; return `${d} ${MTH[m]} ${String(y + 543).slice(2)}`; };   // รองรับวันที่ไม่ครบ (ปี / ปี-เดือน)
const toast = (t) => { const e = $("#toast"); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (e.hidden = true), 3200); };

/* อัปเดตเว็บ (ผู้สั่งงาน 28 พ.ย. 69 ; รุ่น 9 ธ.ค. 69 ผู้ใช้สั่ง "ทุกครั้งที่มีการ deploy ใหม่ ในหน้าเว็บแอป ให้มีสัญลักษณ์อัปเดตกด"):
   เทียบ <meta name="site-ver"> ของหน้าที่เปิดอยู่กับบรรทัดแรกของ version.txt (บรรทัด 2 = เวลาเผยแพร่ / 3 = สรุปสิ่งที่เปลี่ยน) ตอนเปิดหน้า + กลับมาที่แท็บ + ทุก 5 นาที
   ไม่ตรง: ยังไม่เข้าระบบ = โหลดรุ่นใหม่เอง ; เข้าระบบแล้ว = ปุ่ม "อัปเดต" (จุดเหลืองกะพริบ) บนแถบหัว / ปุ่มลอยบนมือถือ กดแล้วโหลดรุ่นใหม่ (กุญแจอยู่ใน sessionStorage ไม่ต้องใส่รหัสใหม่)
   หลังโหลด = toast "อัปเดตเป็นรุ่นล่าสุดแล้ว" ; ห้ามใส่ชื่อคดี / บุคคลใน version.txt (ไฟล์สาธารณะ) */
(() => {
  const SV = (document.querySelector('meta[name="site-ver"]') || {}).content || ""; let last = 0, NV = null, UB = null;
  const reload = (v) => { try { sessionStorage.setItem("cib_updated", v.at || "1"); } catch (e) { } location.replace(location.pathname + "?v=" + encodeURIComponent(v.v) + location.hash); };
  const place = () => {   // บนแถบหัวเมื่อเข้าระบบแล้ว ; หน้าเข้าระบบ / มือถือที่แถบหัวซ่อน = ปุ่มลอย
    const b = UB; if (!b) return;   // ถือปุ่มไว้เอง — แถบหัวถูกวาดใหม่ (shell.js) ปุ่มหลุดจาก DOM ได้
    const pb = document.getElementById("prefBtn"), on = pb && pb.offsetParent !== null;
    if (on && b.nextSibling !== pb) pb.before(b); else if (!on && b.parentNode !== document.body) document.body.appendChild(b);
  };
  setInterval(place, 2000);
  /* pop up ทุกครั้งที่มีการปรับปรุง (ผู้ใช้สั่ง 15 ธ.ค. 69 "ขึ้น pop up แสดงว่ามีการปรับปรุงพร้อมบอกเวอร์ชัน และวันที่เวลาที่อัพเดทล่าสุด และกดปุ่มอัพเดทเพื่อเข้าสู่เว็บทุกครั้ง")
     live = เปิดเว็บค้างไว้แล้วมีรุ่นใหม่ (กดอัปเดต = โหลดรุ่นใหม่) / ไม่ live = เข้าเว็บครั้งแรกหลังมีรุ่นใหม่ (กดอัปเดต = เข้าสู่เว็บ) ; จำรุ่นที่เห็นแล้วในเครื่อง cib_seenver
     เลขรุ่น + เวลา = <meta name="site-no"> / บรรทัด 2 และ 4 ของ version.txt (deploy_site.sh นับต่อเนื่องต่อเว็บ) */
  const KSEEN = "cib_seenver", ME = (() => { const [n, at] = ((document.querySelector('meta[name="site-no"]') || {}).content || "").split("|"); return { n: n || "", at: at || "" }; })();
  const intro = () => { };   /* ผู้ใช้สั่ง 16 ธ.ค. 69 เอาแผงแนะนำฟังก์ชันใหม่ออก (ขึ้นบ่อยจนรำคาญ) — ไม่แสดงเองอีก */   /* แนะนำฟังก์ชันใหม่หลังกดอัปเดต (rptq.js ; ผู้ใช้สั่ง 15 ธ.ค. 69) */
  const pop = (v, live) => {
    let d = document.getElementById("updPop"); if (d) d.remove();
    d = document.createElement("div"); d.id = "updPop"; d.className = "updpop"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "updPopT");
    d.innerHTML = `<div class="updpop-b"><button type="button" class="updpop-x" aria-label="ปิด" title="ปิด (ใช้ต่อได้ กดปุ่มอัปเดตบนแถบหัวภายหลัง)">✕</button><div class="updpop-i"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg></div>
      <h3 id="updPopT">มีการปรับปรุงเว็บ</h3><div class="updpop-v">${v.n ? "เวอร์ชัน " + esc(v.n) : "เวอร์ชัน " + esc(String(v.v || "").slice(0, 7))}</div><div class="updpop-t">อัปเดตล่าสุด ${esc(v.at || "–")}</div>
      ${v.note ? `<p class="updpop-n">${esc(v.note)}</p>` : ""}<button type="button" class="updpop-go">อัปเดต</button><small>${live ? "กดอัปเดตเพื่อโหลดเว็บรุ่นล่าสุด แล้วเข้าสู่เว็บ" : "เว็บนี้เป็นรุ่นล่าสุดแล้ว กดอัปเดตเพื่อเข้าสู่เว็บ"}</small></div>`;
    const shut = () => { try { localStorage.setItem(KSEEN, v.v); localStorage.setItem("cib_popshut", v.v); } catch (e) { } d.remove(); };   /* ปิดได้ (ผู้ใช้แจ้ง 16 ธ.ค. 69) ปิดแล้วไม่ขึ้นซ้ำสำหรับรุ่นนี้ */ d.querySelector(".updpop-x").onclick = shut; d.addEventListener("click", (e) => { if (e.target === d) shut(); }); d.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); }); d.querySelector(".updpop-go").onclick = () => { try { localStorage.setItem(KSEEN, v.v); if (live) sessionStorage.setItem("cib_intro", "1"); } catch (e) { } if (live) reload(v); else { d.remove(); intro(); } };
    document.body.appendChild(d); setTimeout(() => { const b = d.querySelector(".updpop-go"); if (b) b.focus(); }, 50);
  };
  { const st = document.createElement("style"); st.textContent = `.updpop{position:fixed;inset:0;z-index:300;background:rgba(0,20,45,.62);display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(3px)}
.updpop-b{position:relative;background:#fff;color:#00264D;border-radius:18px;max-width:380px;width:100%;padding:22px 22px 16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.35);border-top:6px solid #FFD403}
.updpop-i{width:56px;height:56px;margin:0 auto 8px;border-radius:50%;background:#FFD403;color:#00264D;display:flex;align-items:center;justify-content:center}.updpop-b h3{margin:4px 0 6px;font-size:20px}
.updpop-v{font-size:26px;font-weight:800;letter-spacing:.3px}.updpop-t{font-size:14px;opacity:.8;margin-top:2px}.updpop-n{font-size:13.5px;background:#F3F6FA;border-radius:10px;padding:8px 10px;margin:12px 0 0;text-align:left}
.updpop-go{margin-top:16px;width:100%;border:0;border-radius:12px;background:#00264D;color:#FFD403;font:inherit;font-size:17px;font-weight:800;padding:12px;cursor:pointer}.updpop-go:focus-visible{outline:3px solid #FFD403;outline-offset:2px}.updpop-x{position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;border-radius:50%;background:#EEF2F7;color:#00264D;font-size:18px;line-height:1;cursor:pointer}.updpop-x:hover{background:#DCE4EE}.updpop-b small{display:block;margin-top:8px;font-size:12px;opacity:.7}`; document.head.appendChild(st); }
  const show = (v) => {
    { let sh = null; try { sh = localStorage.getItem("cib_popshut"); } catch (e) { } if (sh !== v.v && !document.getElementById("updPop")) pop(v, true); }   /* รุ่นที่ปิดไปแล้ว = เหลือปุ่มอัปเดตบนแถบหัว ไม่ขึ้นซ้ำทุก 5 นาที */
    NV = v; let b = UB;
    if (!b) { b = UB = document.createElement("button"); b.id = "updBtn"; b.type = "button"; b.className = "updb"; b.onclick = () => reload(NV); }
    place();
    b.title = `มีเว็บรุ่นใหม่${v.at ? ` (เผยแพร่ ${v.at})` : ""}${v.note ? ` — ${v.note}` : ""} · กดเพื่อโหลดรุ่นใหม่`;
    b.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg><span>อัปเดต</span><i></i>`;
  };
  const chk = async (force) => {
    if (!SV || (!force && Date.now() - last < 180000)) return; last = Date.now();
    try {
      const r = await fetch("version.txt?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) return;
      const L = (await r.text()).split(/\r?\n/).map((x) => x.trim()), v = { v: L[0] || "", at: L[1] || "", note: L[2] || "", n: L[3] || "" };
      if (!v.v || v.v === SV) return null;
      const k = "cib_reload_" + v.v, app = document.getElementById("app");
      if ((!app || app.hidden) && !sessionStorage.getItem(k)) { sessionStorage.setItem(k, "1"); return reload(v); }   // หน้าเข้าระบบ = โหลดเองได้ ไม่เสียสถานะ
      show(v); return v;
    } catch (e) { return null; }
  };
  window.verCheck = async () => { last = 0; const v = await chk(true); return v ? { v, go: () => reload(v) } : null; };   // เมนู อัปเดตข้อมูล (dataupd.js)
  chk(true); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") chk(); });
  setInterval(() => chk(true), 300000);
  /* เข้าเว็บครั้งแรกหลังมีรุ่นใหม่ (รวมเครื่องที่โหลดรุ่นใหม่เองที่หน้าเข้าระบบ) = pop up ไม่ live */
  const seenT = setInterval(() => {
    const app = document.getElementById("app"); if (!SV || !app || app.hidden || typeof DB === "undefined" || !DB) return; clearInterval(seenT);
    let s0 = null, fi = null; try { s0 = localStorage.getItem(KSEEN); fi = sessionStorage.getItem("cib_intro"); sessionStorage.removeItem("cib_intro"); } catch (e) { } if (s0 === SV || document.getElementById("updPop")) { if (fi) intro(); return; }
    fetch("version.txt?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.text() : "")).catch(() => "").then((t) => { const L = String(t || "").split(/\r?\n/).map((x) => x.trim()); pop({ v: SV, n: ME.n || (L[0] === SV ? L[3] : ""), at: ME.at || (L[0] === SV ? L[1] : ""), note: L[0] === SV ? L[2] || "" : "" }, false); });
  }, 1500);
  addEventListener("load", () => { let u = null; try { u = sessionStorage.getItem("cib_updated"); sessionStorage.removeItem("cib_updated"); } catch (e) { }
    if (u) setTimeout(() => toast(`อัปเดตเป็นรุ่นล่าสุดแล้ว${u !== "1" ? ` (เผยแพร่ ${u})` : ""}`), 1500); });
})();
let KEY = null, DB = null, C = null, CH = {};
const ITER = 600000;

/* ---------- เข้ารหัส / ถอดรหัส ---------- */
async function deriveKey(pass, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, true, ["decrypt"]);
}
async function fetchEnc(url) {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error("โหลดข้อมูลไม่ได้ (" + r.status + ")");
  const b = new Uint8Array(await r.arrayBuffer());
  if (String.fromCharCode(...b.slice(0, 4)) !== "CIB1") throw new Error("รูปแบบไฟล์ไม่ถูกต้อง");
  return { salt: b.slice(4, 20), iv: b.slice(20, 32), ct: b.slice(32) };
}
const decrypt = (key, f) => crypto.subtle.decrypt({ name: "AES-GCM", iv: f.iv }, key, f.ct);
async function gunzipJSON(buf) {
  const ds = new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip")));
  return JSON.parse(await ds.text());
}
/* แท็บคุมบัญชีของชีตแผนสั่งการตามหน่วยที่ดู (DB.units.ctl_tab) ; ไม่มีหน่วย = แท็บแรกที่ชื่อมี "คุมบัญชี" และไม่ใช่แท็บของหน่วยอื่น (DB.units.ctl_tabs) */
function ctlTabOf(T) { T = T || []; const u = typeof DB !== "undefined" && DB && DB.units; if (u && u.ctl_tab) return T.find((x) => x.name === u.ctl_tab); const no = (u && u.ctl_tabs) || []; return T.find((x) => /คุมบัญชี/.test(x.name) && !no.includes(x.name)); }
/* โหมดหน่วยงาน (unitmode.js) : cib_unit = หน่วยที่เลือก -> โหลด data_<id>.enc แทน data.enc ; ไฟล์ไม่มี / ถอดไม่ได้ = กลับข้อมูลเริ่มต้น (window.UNIT_FAIL) */
function unitWant() { try { const u = localStorage.getItem("cib_unit") || ""; return /^[a-z0-9]{1,12}$/.test(u) ? u : ""; } catch (e) { return ""; } }
async function unlock(pass, rawKey, keyObj) {
  const U = unitWant(); let f = null, ux = "";
  if (U) { try { f = await fetchEnc(`data_${U}.enc`); ux = U; } catch (e) { f = null; } }
  if (!f) f = await fetchEnc("data.enc");
  KEY = keyObj || (rawKey ? await crypto.subtle.importKey("raw", rawKey, "AES-GCM", true, ["decrypt"]) : await deriveKey(pass, f.salt));
  try { DB = await gunzipJSON(await decrypt(KEY, f)); }
  catch (e) { if (!ux) throw e; ux = ""; DB = await gunzipJSON(await decrypt(KEY, await fetchEnc("data.enc"))); }
  if (!rawKey && !keyObj) { try { sessionStorage.setItem("cib_k", btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey("raw", KEY))))); } catch (e) { } }
  /* ไฟล์ของหน่วยไม่มี : ที่เก็บในเครื่องยังเป็นของหน่วยนั้นจนกว่าโหลดหน้าใหม่ -> ลบ cib_unit แล้วโหลดใหม่ครั้งเดียว (cib_ufail ให้ unitmode.js แจ้ง) */
  if (U && !ux) {
    window.UNIT_FAIL = U; let ok = false;
    try { localStorage.removeItem("cib_unit"); sessionStorage.setItem("cib_ufail", U); ok = !localStorage.getItem("cib_unit"); } catch (e) { }
    if (ok) { location.reload(); await new Promise(() => { }); }
  }
}
/* หน้าล็อกอินแสดงชื่อเรื่องคดี (ผู้ใช้สั่ง 20 พ.ย. 69) — หน้าก่อนใส่รหัสเป็นไฟล์สาธารณะ ห้ามมีชื่อคดีในไฟล์ (deploy_site.sh)
   จึงจำชื่อเรื่องจากการเข้าระบบสำเร็จครั้งก่อนในเครื่องนั้น (localStorage cib_title) ; เครื่องที่ยังไม่เคยเข้า = หัวข้อกลาง "ระบบข้อมูลคดี" */
function loginTitle(t) { t = String(t || "").trim(); if (!t) return; $("#loginTitle").textContent = t; $("#loginSub").hidden = false; document.title = t + " · CIB"; }
try { loginTitle(localStorage.getItem("cib_title")); } catch (e) { }
// ไอคอนแท็บเบราว์เซอร์ = โลโก้มูลนิธิ (ผู้ใช้สั่ง 4 ธ.ค. 69) — หน้าก่อนเข้าระบบเป็นไฟล์สาธารณะ จึงไม่ฝังโลโก้ใน index.html :
// ตั้งจากภาพโลโก้ในข้อมูลเข้ารหัส (DB.images หมวดนิติบุคคล ชื่อมีคำว่ามูลนิธิ) หลังเข้าระบบ แล้วจำในเครื่องนั้น (cib_icon) แบบเดียวกับ cib_title
function setIcon(u) { if (!/^data:image\//.test(u || "")) return; let l = document.querySelector('link[rel="icon"]'); if (!l) { l = document.createElement("link"); l.rel = "icon"; document.head.appendChild(l); } l.href = u; }
try { setIcon(localStorage.getItem("cib_icon")); } catch (e) { }
// ภาพประจำแอพ (ผู้ใช้สั่ง 7 ธ.ค. 69) = DB.brand จากไฟล์ชื่อ "ภาพประจำแอพ" ในโฟลเดอร์ภาพโลโก้ของคดี -> ภาพหน้าเข้าระบบ + โลโก้แถบหัว + ไอคอนแท็บ + ไอคอนหน้าจอโฮม
//   จำภาพย่อในเครื่องหลังเข้าระบบสำเร็จ (cib_brand) แบบเดียวกับ cib_title ; เครื่องที่ยังไม่เคยเข้า / คดีที่ไม่มีภาพประจำแอพ = ตรา CIB
function setBrand(u) {
  const ok = /^data:image\//.test(u || "");
  document.querySelectorAll(".login-logo,.top-logo").forEach((e) => { e.src = ok ? u : "logo.jpg"; e.alt = ok ? "" : "CIB"; e.classList.toggle("brand", ok); });
  let l = document.querySelector('link[rel="apple-touch-icon"]');
  if (ok) { if (!l) { l = document.createElement("link"); l.rel = "apple-touch-icon"; document.head.appendChild(l); } l.href = u; } else if (l) l.remove();
}
try { const b = localStorage.getItem("cib_brand"); if (b) setBrand(b); } catch (e) { }   // ไม่มีค่าในเครื่อง = คงภาพตาม index.html (เว็บที่ตั้ง brand_public = brand.jpg สาธารณะ)
function brandIcon() {
  const img = new Image();
  img.onload = () => { const s = Math.min(img.width, img.height), sx = (img.width - s) / 2, sy = (img.height - s) / 2;
    const c = document.createElement("canvas"); c.width = c.height = 240; c.getContext("2d").drawImage(img, sx, sy, s, s, 0, 0, 240, 240);
    const u = c.toDataURL("image/jpeg", 0.86); setBrand(u); try { localStorage.setItem("cib_brand", u); } catch (e) { }
    const f = document.createElement("canvas"); f.width = f.height = 64; const g = f.getContext("2d");
    g.beginPath(); g.arc(32, 32, 32, 0, Math.PI * 2); g.clip(); g.drawImage(img, sx, sy, s, s, 0, 0, 64, 64);
    const fu = f.toDataURL("image/png"); setIcon(fu); try { localStorage.setItem("cib_icon", fu); } catch (e) { } };
  img.src = "data:image/jpeg;base64," + DB.brand.th;
}
function caseIcon() {
  if (DB.brand && DB.brand.th) return brandIcon();
  try { if (localStorage.getItem("cib_brand")) { localStorage.removeItem("cib_brand"); localStorage.removeItem("cib_icon"); setBrand(""); } } catch (e) { }
  const im = (DB.images || []).find((i) => i.cat === "นิติบุคคล" && /มูลนิธิ/.test(i.key || i.title || "")); if (!im) return;
  const img = new Image();
  img.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const s = Math.min(img.width, img.height);
    c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 64, 64);
    const u = c.toDataURL("image/png"); setIcon(u); try { localStorage.setItem("cib_icon", u); } catch (e) { } };
  img.src = "data:image/jpeg;base64," + im.th;
}
/* ระบบเฝ้าเว็บ (ผู้สั่งงาน 27 พ.ย. 69): แจ้ง "รหัสผิด" / "เข้าสำเร็จ" ไปที่ Apps Script (window.GUARD_URL จาก guard.js) — ไม่ส่งรหัสที่พิมพ์ ; อุปกรณ์ = รหัสสุ่มประจำเบราว์เซอร์ */
function guardDev() { let d = ""; try { d = localStorage.getItem("cib_dev") || ""; if (!d) { d = Math.random().toString(36).slice(2, 12); localStorage.setItem("cib_dev", d); } } catch (e) { } return d; }
function guardPing(t) {
  try {
    const u = window.GUARD_URL; if (!u || !navigator.sendBeacon) return;
    navigator.sendBeacon(u, JSON.stringify({ t, d: guardDev(), ua: navigator.userAgent.slice(0, 150), s: window.SITE_KEY || undefined }));
  } catch (e) { }
}
/* จดจำรหัสผ่าน / ดูรหัสผ่าน / ลืมรหัสผ่าน (ผู้ใช้สั่ง 6 ธ.ค. 69)
   จดจำ = เก็บ "กุญแจถอดรหัส" (ไม่ใช่ตัวรหัสผ่าน) เป็น CryptoKey ชนิดดึงค่าออกไม่ได้ (extractable false) ใน IndexedDB ของเบราว์เซอร์เครื่องนั้น REM_DAYS วัน
   แล้วเข้าระบบให้อัตโนมัติ ; ออกจากระบบ = ล้าง (cibForget) ; เปลี่ยนรหัสเข้าเว็บ = กุญแจเดิมใช้ไม่ได้ ต้องพิมพ์ใหม่ ; ฟอร์มรองรับตัวจัดการรหัสผ่านของเบราว์เซอร์ด้วย (username + current-password)
   ลืมรหัสผ่าน = ส่งคำขอไป Apps Script ระบบเฝ้าเว็บ (window.GUARD_URL ; action forgot) ซึ่งส่งเมลถึงผู้ดูแลระบบ — อีเมลผู้รับอยู่ในสคริปต์ ไม่อยู่ในไฟล์หน้าเว็บ ; ไม่ส่งรหัสผ่านทางเมล */
const REM_DAYS = 30;
function remDb() { return new Promise((ok, no) => { const r = indexedDB.open("cib_rem", 1); r.onupgradeneeded = () => r.result.createObjectStore("k"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function remOp(mode, fn) {
  const db = await remDb();
  return new Promise((ok, no) => { const tx = db.transaction("k", mode), rq = fn(tx.objectStore("k")); tx.oncomplete = () => { db.close(); ok(rq ? rq.result : undefined); }; tx.onerror = tx.onabort = () => { db.close(); no(tx.error); }; });
}
async function remSave(raw) { const k = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]); await remOp("readwrite", (st) => st.put({ k, exp: Date.now() + REM_DAYS * 864e5 }, "key")); }
async function remClear() { try { await remOp("readwrite", (st) => st.delete("key")); } catch (e) { } }
async function remLoad() { const v = await remOp("readonly", (st) => st.get("key")); if (v && v.k && v.exp > Date.now()) return v.k; if (v) await remClear(); return null; }
window.cibForget = remClear;
try { $("#pwRem").checked = localStorage.getItem("cib_rem_pref") === "1"; } catch (e) { }
$("#pwEye").addEventListener("click", () => {
  const p = $("#pw"), b = $("#pwEye"), on = p.type === "password";
  p.type = on ? "text" : "password"; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on));
  b.title = on ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"; b.setAttribute("aria-label", b.title); p.focus();
});
$("#loginForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const btn = $("#loginBtn"), msg = $("#loginMsg"), rem = $("#pwRem").checked, p = $("#pw");
  if (p.type !== "password") $("#pwEye").click();
  btn.disabled = true; msg.textContent = "กำลังถอดรหัสข้อมูล…";
  try {
    await unlock(p.value); msg.textContent = ""; guardPing("ok");
    try { localStorage.setItem("cib_rem_pref", rem ? "1" : "0"); } catch (e) { }
    if (rem) { try { await remSave(await crypto.subtle.exportKey("raw", KEY)); } catch (e) { } } else await remClear();
    await DOMR; start(); setTimeout(() => { p.value = ""; }, 1500);
  } catch (e) { KEY = null; if (e.name === "OperationError") guardPing("fail"); msg.textContent = e.name === "OperationError" ? "รหัสผ่านไม่ถูกต้อง" : "ผิดพลาด: " + e.message; p.value = ""; }
  btn.disabled = false;
});
/* รอให้ไฟล์สคริปต์ทุกไฟล์ทำงานก่อนวาดหน้า : หน้าที่ลงทะเบียนเมนูเองจากไฟล์ที่โหลดทีหลัง (เรียงกรรม / เครือข่าย / แผนงาน ฯลฯ) เคยหายจากเมนู
   เมื่อเข้าระบบอัตโนมัติเสร็จก่อนไฟล์เหล่านั้นโหลดจบ (เกิดหลังเผยแพร่รุ่นใหม่ ที่ไฟล์ต้องโหลดจากเครือข่าย ; ผู้ใช้แจ้ง 12 ธ.ค. 69) */
const DOMR = new Promise((r) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", r, { once: true }) : r()));
(async () => {
  let k = null; try { k = sessionStorage.getItem("cib_k"); } catch (e) { }
  if (k) { try { await unlock(null, Uint8Array.from(atob(k), (c) => c.charCodeAt(0))); await DOMR; start(); return; } catch (e) { try { sessionStorage.removeItem("cib_k"); } catch (e2) { } } }
  let rk = null; try { rk = await remLoad(); } catch (e) { }
  if (!rk) return;
  const msg = $("#loginMsg"); msg.textContent = "กำลังเข้าสู่ระบบด้วยรหัสที่จดจำไว้…";
  try {
    await unlock(null, null, rk); msg.textContent = "";
    let first = true; try { first = !sessionStorage.getItem("cib_remp"); sessionStorage.setItem("cib_remp", "1"); } catch (e) { }
    if (first) guardPing("ok");
    await DOMR; start();
  } catch (e) { KEY = null; DB = null; await remClear(); msg.textContent = e.name === "OperationError" ? "รหัสเข้าเว็บเปลี่ยนแล้ว — กรุณาพิมพ์รหัสผ่านใหม่" : ""; }
})();
$("#forgotBtn").addEventListener("click", () => { const f = $("#forgotForm"); f.hidden = !f.hidden; if (!f.hidden) $("#fgName").focus(); });
$("#fgCancel").addEventListener("click", () => { $("#forgotForm").hidden = true; });
$("#forgotForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const m = $("#fgMsg"), b = $("#fgSend"), u = window.GUARD_URL, say = (t, c) => { m.textContent = t; m.className = "forgot-msg" + (c ? " " + c : ""); };
  const body = { action: "forgot", name: $("#fgName").value.trim().slice(0, 80), contact: $("#fgContact").value.trim().slice(0, 80), note: $("#fgNote").value.trim().slice(0, 300), d: guardDev(), ua: navigator.userAgent.slice(0, 150), s: window.SITE_KEY || undefined };
  if (!body.name || !body.contact) return say("กรุณากรอกชื่อและช่องทางติดต่อกลับ", "bad");
  if (!u) return say("ระบบส่งคำขอยังไม่พร้อม — กรุณาติดต่อผู้ดูแลระบบโดยตรง", "bad");
  b.disabled = true; say("กำลังส่งคำขอ…");
  try {
    const r = await fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (j.ok) { say("ส่งคำขอถึงผู้ดูแลระบบแล้ว — ผู้ดูแลจะติดต่อกลับตามช่องทางที่แจ้ง", "ok"); $("#fgNote").value = ""; }
    else say(j.error === "rate" ? "ส่งคำขอบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่" : "ส่งคำขอไม่สำเร็จ — กรุณาติดต่อผู้ดูแลระบบโดยตรง", "bad");
  } catch (e) {
    let s = false; try { s = !!(navigator.sendBeacon && navigator.sendBeacon(u, JSON.stringify(body))); } catch (e2) { }
    say(s ? "ส่งคำขอแล้ว (ยืนยันผลจากระบบไม่ได้) — ถ้าไม่มีผู้ติดต่อกลับ กรุณาติดต่อผู้ดูแลระบบโดยตรง" : "ส่งคำขอไม่สำเร็จ — ตรวจการเชื่อมต่ออินเทอร์เน็ต", s ? "" : "bad");
  }
  b.disabled = false;
});

/* ---------- เนื้อหาที่แก้ไขได้ (ฐานข้อมูล Google Sheet) ---------- */
const SEC = {
  story: { label: "เนื้อเรื่อง", f: [["title", "หัวข้อ"], ["detail", "รายละเอียด", "ta"]] },
  case: { label: "รายละเอียดคดี", f: [["title", "หัวข้อ"], ["detail", "รายละเอียด", "ta"]] },
  events: { label: "ลำดับเหตุการณ์", f: [["date", "วันที่", "date"], ["title", "เหตุการณ์"], ["detail", "รายละเอียด", "ta"]] },
  charges: { label: "ข้อหา", f: [["title", "บุคคล"], ["extra1", "บทบาท"], ["detail", "ข้อหา", "ta"], ["status", "สถานะ"]] },
  defences: { label: "ข้อต่อสู้ที่ต้องพิสูจน์", f: [["extra1", "ผู้อ้าง"], ["title", "ข้อต่อสู้"], ["detail", "สิ่งที่ต้องพิสูจน์", "ta"], ["extra2", "หลักฐานที่มี", "ta"], ["status", "สถานะ"]] },
  done: { label: "สิ่งที่ทำไปแล้ว", f: [["title", "งาน"], ["detail", "รายละเอียด", "ta"], ["date", "วันที่", "date"]] },
  recs: { label: "ข้อเสนอแนะ", f: [["title", "ข้อเสนอ"], ["detail", "รายละเอียด", "ta"], ["extra2", "หมวด (เลือกหรือพิมพ์เอง)", "list"], ["extra1", "ผู้รับผิดชอบ"], ["status", "สถานะ", "sel:เสนอ|กำลังดำเนินการ|เสร็จแล้ว"]] },
  todo: { label: "งาน", f: [["title", "งาน"], ["detail", "รายละเอียด", "ta"], ["extra2", "หมวดงาน (เลือกหรือพิมพ์เอง)", "list"], ["extra1", "ผู้รับผิดชอบ"], ["date", "กำหนด / วันที่", "date"],
    ["status", "สถานะ", "sel:ต้องทำ|กำลังดำเนินการ|รอผล|เสร็จแล้ว"]] },
};
const LS = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const sheetCfg = () => { const o = LS.get("cib_sheet") || {}; return { url: o.url || DB.sheet_url || "", token: o.token || DB.sheet_token || "" }; };
async function sheetCall(body) {
  const { url, token } = sheetCfg();
  if (!url) return null;
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ token, ...body }), redirect: "follow" });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || "Sheet ตอบกลับผิดพลาด");
  return j;
}
const rowsToContent = (rows) => { const o = {}; Object.keys(SEC).forEach((k) => (o[k] = [])); rows.filter((r) => SEC[r.section]).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((r) => o[r.section].push(r)); return o; };
const contentToRows = (c) => Object.keys(SEC).flatMap((s) => (c[s] || []).map((it, i) => ({ section: s, id: it.id, order: i + 1, title: it.title || "", detail: it.detail || "", extra1: it.extra1 || "", extra2: it.extra2 || "", status: it.status || "", date: it.date || "" })));
/* หมวดที่ผู้ดูแลเขียนใหม่ทั้งชุด (DB.content._ver) แทนค่าที่ค้างในเครื่องผู้ใช้ — เช่น ลำดับเหตุการณ์รุ่น 20 พ.ย. 69 (ผู้ใช้สั่ง "ใส่เฉพาะสาระสำคัญของคดี") */
function verSync() { const V = DB.content._ver || {}; C._ver = C._ver || {}; let ch = 0;
  Object.keys(V).forEach((k) => { if (C._ver[k] !== V[k]) { C[k] = JSON.parse(JSON.stringify(DB.content[k] || [])); C._ver[k] = V[k]; ch = 1; } }); if (ch) LS.set("cib_content", C); }
function addSync() {                                                    // เพิ่มรายการใหม่จากข้อมูลคดีโดยไม่ทับที่ผู้ใช้แก้ไว้ (DB.content._add = { หมวด: [id] } ; ผู้ใช้สั่ง 3 ธ.ค. 69) — เพิ่มครั้งเดียวต่อเครื่อง ลบเองแล้วไม่เด้งกลับ
  const A = DB.content._add || {}, done = new Set(C._addDone || []), add = [];
  Object.keys(A).forEach((k) => (A[k] || []).forEach((id) => { const key = k + ":" + id, it = (DB.content[k] || []).find((x) => x.id === id); if (done.has(key) || !it) return; done.add(key); if (!(C[k] || []).some((x) => x.id === id)) add.push([k, it]); }));
  C._addDone = [...done]; LS.set("cib_content", C);
  add.forEach(([k, it]) => { C[k] = C[k] || []; saveItem(k, JSON.parse(JSON.stringify(it))); });
}
async function loadContent() {
  C = LS.get("cib_content") || JSON.parse(JSON.stringify(DB.content));
  Object.keys(SEC).forEach((k) => (C[k] = C[k] || (DB.content[k] ? JSON.parse(JSON.stringify(DB.content[k])) : [])));   // หมวดใหม่ (เช่น ข้อเสนอแนะ) ใช้ค่าตั้งต้นจากข้อมูลคดี
  verSync();
  if (!sheetCfg().url) addSync();
  if (sheetCfg().url) {
    try { const j = await sheetCall({ action: "list" }); if (j && j.rows && j.rows.length) { C = rowsToContent(j.rows);
      Object.keys(SEC).forEach((k) => { if (!j.rows.some((r) => r.section === k) && (DB.content[k] || []).length) C[k] = JSON.parse(JSON.stringify(DB.content[k])); });   // หมวดที่ยังไม่มีในชีต
      C._addDone = (LS.get("cib_content") || {})._addDone; LS.set("cib_content", C); toast("ดึงข้อมูลจาก Google Sheet แล้ว"); render(); } }
    catch (e) { toast("เชื่อม Google Sheet ไม่ได้ — ใช้ข้อมูลในเครื่อง"); }
    addSync();
  }
}
async function saveItem(sec, it, del) {
  const arr = C[sec]; const i = arr.findIndex((x) => x.id === it.id);
  if (del) { if (i >= 0) arr.splice(i, 1); } else if (i >= 0) arr[i] = it; else arr.push(it);
  LS.set("cib_content", C); render();
  try { const r = await sheetCall(del ? { action: "delete", id: it.id } : { action: "upsert", row: contentToRows(C).find((x) => x.id === it.id) }); toast(r ? "บันทึกลง Google Sheet แล้ว" : "บันทึกในเครื่องนี้แล้ว (ยังไม่ได้ตั้งค่า Google Sheet)"); }
  catch (e) { toast("บันทึกในเครื่องแล้ว แต่ส่งขึ้น Sheet ไม่ได้: " + e.message); }
}
function openModal(html, cls) { const b = $("#modalBox"); b.className = "modal-box" + (cls ? " " + cls : ""); b.onclick = b.onchange = b.oninput = null; b.innerHTML = html; $("#modal").hidden = false; }
const closeModal = () => ($("#modal").hidden = true);
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" || (e.target.closest && e.target.closest("#modalBox [data-close]"))) closeModal(); });   // ปุ่มที่มี data-close ในหน้าต่างใดก็ปิดได้ แม้หน้าต่างนั้นไม่ได้จับคลิกเอง (21 ธ.ค. 69)
function editItem(sec, id) {
  const it = id ? { ...C[sec].find((x) => x.id === id) } : { id: sec[0] + Date.now().toString(36) };
  openModal(`<h3>${id ? "แก้ไข" : "เพิ่ม"} — ${SEC[sec].label}</h3>` + SEC[sec].f.map(([k, l, t]) =>
    `<label>${l}</label>` + (t === "ta" ? `<textarea data-k="${k}">${esc(it[k])}</textarea>`
      : t && t.startsWith("sel:") ? `<select data-k="${k}">${[...new Set([...t.slice(4).split("|"), it[k] || ""])].filter(Boolean).map((o) => `<option${(it[k] || t.slice(4).split("|")[0]) === o ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`
      : t === "list" ? `<input data-k="${k}" list="dl_${k}" value="${esc(it[k])}" placeholder="เช่น ขอข้อมูลธนาคาร / สอบปากคำ / รายงาน"><datalist id="dl_${k}">${[...new Set(sec === "recs" ? (C.recs || []).map((r) => r.extra2).filter(Boolean) : typeof workRows === "function" ? workRows().map((r) => r.type) : [])].map((o) => `<option value="${esc(o)}">`).join("")}</datalist>`
      : `<input data-k="${k}" type="${t === "date" ? "date" : "text"}" value="${esc(it[k])}">`)).join("") +
    `<div class="modal-foot">${id ? '<button class="btn o" id="mDel">ลบ</button>' : ""}<button class="btn o" id="mCancel">ยกเลิก</button><button class="btn" id="mSave">บันทึก</button></div>`);
  $("#mCancel").onclick = closeModal;
  $("#mSave").onclick = () => { $$("[data-k]", $("#modalBox")).forEach((e) => (it[e.dataset.k] = e.value.trim())); closeModal(); saveItem(sec, it); };
  if (id) $("#mDel").onclick = () => { if (confirm("ลบรายการนี้?")) { closeModal(); saveItem(sec, it, true); } };
}
function SETDB() {                                                     // ตั้งค่าฐานข้อมูล Google Sheet (เรียกจากแผงตั้งค่า)
  const c = sheetCfg();
  openModal(`<h3>ตั้งค่าฐานข้อมูล Google Sheet</h3>
    <p class="muted" style="margin:0;font-size:.88rem">วาง URL ของ Apps Script Web App (ดูวิธีตั้งค่าใน README) — ถ้าเว้นว่าง การแก้ไขจะเก็บในเครื่องนี้เท่านั้น</p>
    <label>URL Web App</label><input id="sUrl" value="${esc(c.url)}" placeholder="https://script.google.com/macros/s/…/exec">
    <label>โทเคน</label><input id="sTok" value="${esc(c.token)}">
    <h4 style="margin:14px 0 2px">เชื่อมแท็บคุมบัญชี (ชีตชุดทำคดี) ${infoI("ใช้กับปุ่ม + ในสรุปทางการ › บัญชีที่ควรขอ statement เพื่อเพิ่มบัญชีลงแท็บคุมบัญชีโดยตรง — ผู้มีสิทธิ์แก้ชีตติดตั้ง Apps Script เอง: กดคัดลอกโค้ด › เปิดชีต › ส่วนขยาย › Apps Script › วางโค้ด ตั้ง TOKEN › ทำให้ใช้งานได้เป็นเว็บแอป (เรียกใช้ในฐานะ: ฉัน / ผู้มีสิทธิ์: ทุกคน) › นำ URL และ TOKEN มาใส่ที่นี่ ; สคริปต์เพิ่มแถวได้อย่างเดียว ไม่ลบ/แก้แถวเดิม ; ยังไม่ตั้งค่า = ปุ่ม + จะคัดลอกข้อมูลแล้วเปิดแท็บคุมบัญชีให้วางเอง")}</h4>
    <label>URL Web App (แท็บคุมบัญชี)</label><input id="tUrl" value="${esc(teamWs().url)}" placeholder="https://script.google.com/macros/s/…/exec">
    <label>โทเคน</label><input id="tTok" value="${esc(teamWs().token)}">
    <div class="frow" style="margin-top:6px"><button class="btn o" id="tCode" type="button">คัดลอกโค้ด Apps Script</button></div>
    <div class="modal-foot"><button class="btn o" id="sPull">ดึงจาก Sheet</button><button class="btn o" id="sPush">ส่งข้อมูลทั้งหมดขึ้น Sheet</button><button class="btn o" id="sExp">ส่งออก JSON</button><button class="btn o" id="sReset">คืนค่าตั้งต้น</button><button class="btn" id="sSave">บันทึก</button></div>`);
  const keep = () => { LS.set("cib_sheet", { url: $("#sUrl").value.trim(), token: $("#sTok").value.trim() }); LS.set("cib_teamws", { url: $("#tUrl").value.trim(), token: $("#tTok").value.trim() }); };
  $("#tCode").onclick = () => { if (navigator.clipboard) navigator.clipboard.writeText(TEAM_GS).then(() => toast("คัดลอกโค้ด Apps Script แล้ว"), () => download("Apps Script เพิ่มบัญชีเข้าแท็บคุมบัญชี.gs", TEAM_GS, "text/plain")); else download("Apps Script เพิ่มบัญชีเข้าแท็บคุมบัญชี.gs", TEAM_GS, "text/plain"); };
  $("#sSave").onclick = () => { keep(); closeModal(); toast("บันทึกการตั้งค่าแล้ว"); };
  $("#sPull").onclick = async () => { keep(); closeModal(); await loadContent(); render(); };
  $("#sPush").onclick = async () => { keep(); try { const r = await sheetCall({ action: "replaceAll", rows: contentToRows(C) }); toast(r ? `ส่งขึ้น Sheet แล้ว ${r.n || ""} แถว` : "ยังไม่ได้ใส่ URL"); } catch (e) { toast("ส่งไม่สำเร็จ: " + e.message); } };
  $("#sExp").onclick = () => download(fName(["เนื้อหาเว็บที่แก้ไข (สำรอง)", "ส่งออก " + dTh(fToday())], "json"), JSON.stringify(C, null, 1), "application/json");
  $("#sReset").onclick = () => { if (confirm("คืนเนื้อหาเป็นค่าตั้งต้น (เฉพาะในเครื่องนี้)?")) { try { localStorage.removeItem("cib_content"); } catch (e) { } C = JSON.parse(JSON.stringify(DB.content)); closeModal(); render(); } };
}
function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + text], { type: type + ";charset=utf-8" })); a.download = fFix(name); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

function download2(name, blob) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fFix(name); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
/* ชื่อไฟล์ส่งออก (ผู้ใช้สั่ง 8 ธ.ค. 69 "ตั้งชื่อไฟล์ทุกอย่างทั้งการ export จากตารางในหน้าวิเคราะห์ และทุกส่วนในแอพ ให้สอดคล้องกับเนื้อหาที่สุด")
   รูปแบบ : <เนื้อหา> - <ขอบเขต / ตัวกรอง> (<ช่วงวันที่>) - <ชื่อคดี>.<นามสกุล>
   fFix (ทุกไฟล์ที่ผ่าน download / download2) = ตัดอักขระที่ใช้ในชื่อไฟล์ไม่ได้ · ยาวไม่เกิน FN_MAX · ต่อท้ายชื่อคดีจาก DB.case (ไฟล์ .enc / .gs ไม่ต่อ)
   fName(ส่วน, นามสกุล, ช่วงวันที่) · anaScope() = ขอบเขตตามตัวกรองหน้าวิเคราะห์ · fileCtx(el) = ตาราง / ชาร์ตทั่วไป (หัวข้อ + หน้า) · flowFile() = รูปชาร์ตเส้นเงิน
   xtMount : cfg.xl = ข้อความ หรือฟังก์ชันคืนอาร์เรย์ส่วนของชื่อ + cfg.xlr = ช่วงวันที่ — ตัวกรองของตาราง (ตัวกรอง / คำค้น / กรองคอลัมน์) ต่อท้ายให้เอง
   ไฟล์ใหม่ที่ส่งออกให้ตั้งชื่อด้วย fName / anaFile ห้ามใช้ชื่อกลาง ๆ เช่น "ตาราง" "รายการที่กรอง" "(ตามตัวกรอง)" */
const FN_MAX = 180;
const fClean = (s) => String(s ?? "").replace(/\s*\/\s*/g, "-").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim();
const fCase = () => fClean((typeof DB !== "undefined" && DB && DB.case) || "");
const fToday = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
const fPrevDay = (iso) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
const fList = (a, n = 3) => { a = [...new Set((a || []).map(fClean).filter(Boolean))]; return a.length <= n ? a.join(" + ") : a.slice(0, n - 1).join(" + ") + ` + อีก ${a.length - n + 1}`; };
const fRange = (a, b) => (a && b ? (a === b ? dTh(a) : `${dTh(a)} – ${dTh(b)}`) : a ? "ตั้งแต่ " + dTh(a) : b ? "ถึง " + dTh(b) : "");
function fCut(s, n) { s = fClean(s); if (s.length <= n) return s; const t = s.slice(0, Math.max(8, n - 1)), k = t.lastIndexOf(" "); return (k > n * 0.6 ? t.slice(0, k) : t).replace(/[\s\-–·,+(]+$/, "") + "…"; }
function fFix(name) {
  const m = /^(.*?)((?:\.[A-Za-z0-9]{1,5})?)$/.exec(String(name || "")), ext = m[2] || "", tag = /\.(enc|gs)$/i.test(ext) ? "" : fCase();
  let b = fClean(m[1]).replace(/[.\s]+$/, ""); const t2 = tag && !b.includes(tag) ? tag : "";
  b = fCut(b, FN_MAX - (t2 ? t2.length + 3 : 0));
  return (b || "ข้อมูล") + (t2 ? " - " + t2 : "") + ext;
}
function fName(parts, ext, range) {
  const Q = [];
  [].concat(parts || []).flat(2).map(fClean).filter(Boolean).forEach((p) => { if (Q.some((q) => q === p || (p.length >= 6 && q.includes(p)))) return;
    for (let i = Q.length - 1; i >= 0; i--) if (Q[i].length >= 6 && p.includes(Q[i])) Q.splice(i, 1); Q.push(p); });
  const r = fClean(range), c = fCase(), room = FN_MAX - (r ? r.length + 3 : 0) - (c ? c.length + 3 : 0);
  return (fCut(Q.join(" - "), Math.max(30, room)) || "ข้อมูล") + (r ? ` (${r})` : "") + (ext ? "." + ext : "");
}
/* บัญชีที่ซ่อน = ไม่ใช้ statement ของบัญชีนั้น : ต้องบอกในชื่อไฟล์ / เงื่อนไข เมื่อไม่ได้เลือกบัญชีเจาะจง (ไม่งั้นอ่านเป็น "ทุกบัญชี" ทั้งที่ไม่ครบ) */
function hidNote() {
  if (!F || F.accs.size || typeof hidSkip !== "function" || typeof hidA !== "function" || !hidA().size) return "";
  const L = DB.accounts.map((a, i) => i).filter((i) => hidSkip(i)); return L.length ? "ไม่รวมบัญชีที่ซ่อน " + fList(L.map((i) => `${DB.accounts[i].name} ${DB.accounts[i].bank} ${DB.accounts[i].acc}`), 2) : "";
}
function anaScope() {                                                   // ขอบเขตตามตัวกรองหน้าวิเคราะห์ -> { parts, range }
  if (typeof F === "undefined" || !F || !F.accs) return { parts: [], range: "" };
  const gl = (g) => String((DB.groups[g] || [])[1] || "").split(" (")[0], P = [], sn_ = TAB === "ana" && window.ascName ? ascName() : "";
  if (sn_) P.push(sn_);   // กล่องที่กดในผัง (anascope.js)
  else if (F.dn && typeof DNT !== "undefined" && DNT && DNT.name) P.push("ไล่เงินผู้บริจาค " + DNT.name, typeof dnMode === "function" && typeof trLab === "function" ? trLab(dnMode()) : "");
  else {
    const aN = (i) => { const a = DB.accounts[i] || {}; return F.accs.size === 1 ? `${a.name || ""} ${a.bank || ""} ${a.acc || ""}` : a.name; };
    const xs = [F.gx && F.gx.size ? "ทั้งกลุ่ม " + fList([...F.gx].map(gl), 2) : "", F.accs.size ? fList([...F.accs].map(aN), 3) : ""].filter(Boolean).join(" + ");
    const ys = fList([...F.cpg].map(gl).concat([...(F.cpa || [])].map((k) => (typeof cpaLab === "function" ? cpaLab(k) : k))), 3);
    P.push(xs && ys ? `${xs} กับ ${ys}` : xs || (ys ? "กับ " + ys : "ทุกบัญชี"));
  }
  if (F.kinds.size) P.push(fList([...F.kinds].map((k) => String(DB.kinds[k] || "").split(" (")[0]), 2));
  if (F.cpm && F.cpm !== "raw") P.push(F.cpm === "pair" ? "เฉพาะคู่ถอน-ฝากเงินสด" : "รวมคู่ถอน-ฝากเงินสด");
  if (F.min) P.push(`ตั้งแต่ ${fmt0(F.min)} บาท`);
  if (F.q && F.q.trim() && !F.dn) P.push("คำค้น " + F.q.trim());
  { const h = hidNote(); if (h) P.push(h); }
  if (F.ak && F.ak.length && typeof akLab === "function" && akOn()) P.push("เฉพาะกรรม " + akLab());   // เลือกเฉพาะรายการของกรรม ต้องบอกในชื่อไฟล์และชีตเงื่อนไข (ไม่ใช่ทุกรายการในช่วง)
  const yr = !!F.from && F.from.slice(5) === "01-01" && F.to === F.from.slice(0, 4) + "-12-31", c = DB.cut && DB.lo && DB.cut > DB.lo ? DB.cut : "";
  const per = c && F.from <= DB.lo && F.to === fPrevDay(c) ? "ก่อนตั้งมูลนิธิ " : c && F.from === c && F.to >= DB.hi ? "หลังตั้งมูลนิธิ " : "";
  return { parts: P, range: yr ? `ปี ${+F.from.slice(0, 4) + 543}` : per + fRange(F.from, F.to) };
}
const anaFile = (t, ext) => { const s = anaScope(); return fName([t, ...s.parts], ext, s.range); };
const anaXl = (t) => ({ xl: () => [t, ...anaScope().parts], xlr: () => anaScope().range });
function fileCtx(el, ext) {                                             // ตาราง / ชาร์ตทั่วไป : หัวข้อ + หน้า (หน้าวิเคราะห์ = หัวข้อ + ขอบเขตตามตัวกรอง)
  const h = titleNear(el);
  if (TAB === "ana") { const s = anaScope(); return fName([h, ...s.parts], ext, s.range); }
  return fName([h, typeof vLab === "function" ? vLab() : ((TABS.find((t) => t[0] === TAB) || [])[1] || "")], ext);
}
function flowFile() {
  if (window.lvOn && lvOn()) return lvFile("png");                                                   // รูปชาร์ตเส้นเงิน : แบบชาร์ต + วิธีไล่ + ขอบเขตตามตัวกรอง
  if (F.fls === "lac" && F.lac && F.lac.R && typeof laTitle === "function") return fName(["ชาร์ตผลวิเคราะห์ " + laTitle(F.lac.R), fList((F.lac._d && F.lac._d.E || []).map((e) => e.lab).filter(Boolean).length ? F.lac._d.E.map((e) => e.lab) : typeof laSelNames === "function" ? laSelNames() : [], 3)], "", fRange(F.from, F.to));
  const o = document.getElementById("flS"), v = o && o.selectedOptions && o.selectedOptions[0] ? fClean(o.selectedOptions[0].textContent.replace(/\([^)]*\)/g, "")) : "", s = anaScope();
  return fName([`ชาร์ตเส้นเงิน${v ? " แบบ" + v : ""}`, F.flt && !F.dn && typeof trLab === "function" ? "ไล่เงิน" + trLab(F.flt).split(" · ")[0] : "", ...s.parts], "", s.range);
}
const asFileParts = (A) => { const P = [[...A.cats].map((k) => (ACAT.find((c) => c[0] === k) || [k, k])[1]), [...A.st].map((k) => (AST[k] || [k])[0]), [...A.own]].map((a) => fList(a, 2));
  if (A.q) P.push("คำค้น " + A.q); if (A.min) P.push("มูลค่าตั้งแต่ " + A.min + " บาท"); return P; };
function ccFile(C) {                                                    // รายการใช้จ่ายบัตรเครดิตตามตัวกรอง
  const P = ["รายการใช้จ่ายบัตรเครดิต", C.cards.size ? fList([...C.cards].map((x) => "บัตร x" + x), 3) : "ทุกบัตร", fList([...C.types], 2)];
  if (C.nats.size && !(C.nats.size === 2 && C.nats.has("per") && C.nats.has("chr"))) P.push(fList([...C.nats].map((k) => NATL[k] || k), 3));
  if (C.ctry.size) P.push(fList([...C.ctry], 2)); if (C.q) P.push("คำค้น " + C.q); if (C.min) P.push("ตั้งแต่ " + C.min + " บาท");
  return fName(P, "xlsx", fRange(C.from, C.to));
}
const tlParts = (v, head) => { const T = (typeof TLC !== "undefined" && TLC.res) || {}, s = String(T.label || "").split(" — ")[0];   // Timeline ไล่ก้อนเงิน : มุมมอง + ต้นสาย + วิธีไล่
  return { p: [head || `Timeline ไล่ก้อนเงิน${v ? " - " + v : ""}`, T.mode === "lot" ? "เฉพาะส่วนของก้อน" : T.mode && typeof trLab === "function" ? trLab(T.mode).split(" · ")[0] : "", s], r: T.n > 1 ? fRange(F.from, F.to) : "" }; };
const tlFile = (v, ext, head) => { const t = tlParts(v, head); return fName(t.p, ext, t.r); };
const tlXl = (v) => ({ xl: () => tlParts(v).p, xlr: () => tlParts(v).r });
const CRCT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (u) => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRCT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files, mime) {                                        // [[ชื่อ, ข้อความ | Uint8Array]] -> Blob zip (STORED)
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  for (const [name, text] of files) {
    const nb = enc.encode(name), db = typeof text === "string" ? enc.encode(text) : text, crc = crc32(db), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true); h.setUint32(18, db.length, true); h.setUint32(22, db.length, true); h.setUint16(26, nb.length, true);
    parts.push(h, nb, db);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, db.length, true); c.setUint32(24, db.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
    cen.push(c, nb); off += 30 + nb.length + db.length;
  }
  const csz = cen.reduce((t, x) => t + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, e], { type: mime || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
/* zip บีบอัด (deflate) ด้วย CompressionStream ของเบราว์เซอร์ — ไฟล์ Word ตารางยาวเล็กลงหลายสิบเท่า ; เบราว์เซอร์ไม่รองรับ = zipStore เดิม */
async function docFont(files) {                                          // ฟอนต์ TH SarabunPSK ติดไปกับไฟล์ Word : เปิดบน macOS แล้วบรรทัดไม่เลื่อน (ผู้ใช้แจ้ง 15 ธ.ค. 69) ; โหลดชุดแบบพิมพ์ไม่ได้ = ไฟล์เดิม
  try {
    const M = new Map(files), dec = (b) => (typeof b === "string" ? b : new TextDecoder().decode(b)); if (!M.has("word/document.xml") || M.has("word/fonts/sarabun1.odttf") || typeof tdForm !== "function") return files;
    const D = dec(M.get("word/document.xml")); if (!/TH Sarabun ?PSK/.test(D + (M.has("word/styles.xml") ? dec(M.get("word/styles.xml")) : ""))) return files;
    const X = await tdForm(); if (!X.embed || !X.fonts) return files; const R = new Map(files), G = { get: (k) => (R.has(k) ? dec(R.get(k)) : undefined), set: (k, v) => R.set(k, v) };
    if (!X.embed(G, typeof X.fonts === "function" ? X.fonts() : X.fonts)) return files; for (const k of R.keys()) if (/^word\/(document|header\d*|footer\d*)\.xml$/.test(k)) R.set(k, X.split(G.get(k))); return [...R];
  } catch (e) { return files; }
}
async function zipPack(files, mime) {
  files = await docFont(files);
  if (typeof CompressionStream === "undefined") return zipStore(files, mime);
  try {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    for (const [name, text] of files) {
      const nb = enc.encode(name), db = typeof text === "string" ? enc.encode(text) : text, crc = crc32(db);
      const cb = new Uint8Array(await new Response(new Blob([db]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 8, true); h.setUint32(14, crc, true); h.setUint32(18, cb.length, true); h.setUint32(22, db.length, true); h.setUint16(26, nb.length, true);
      parts.push(h, nb, cb);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 8, true); c.setUint32(16, crc, true); c.setUint32(20, cb.length, true); c.setUint32(24, db.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
      cen.push(c, nb); off += 30 + nb.length + cb.length;
    }
    const csz = cen.reduce((t, x) => t + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cen, e], { type: mime || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  } catch (err) { return zipStore(files, mime); }
}
function xlsxBlob(sheet, rows, widths) { return xlsxBook([{ name: sheet, rows, widths }]); }
const XMO = Object.fromEntries(MTH.map((m, i) => [m, i]).slice(1));
function xDate(v) {                                                      // ข้อความวันที่ / วันเวลา -> [เลขวันที่ Excel, มีเวลา] ; ไม่ใช่วันที่ = null
  let y, mo, d, h, mi, sc, m;
  if ((m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?Z?)?$/.exec(v))) [, y, mo, d, h, mi, sc] = m;
  else if ((m = /^(\d{1,2}) (ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.) ?(\d{2}|\d{4})(?: (\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(v))) { d = m[1]; mo = XMO[m[2]]; y = m[3]; h = m[4]; mi = m[5]; sc = m[6]; }
  else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})(?: (\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(v))) { d = m[1]; mo = m[2]; y = m[3]; h = m[4]; mi = m[5]; sc = m[6]; }
  else return null;
  y = +y; if (y < 100) y += 1957; else if (y > 2400) y -= 543; mo = +mo; d = +d;                 // ปี 2 หลัก / ปี พ.ศ. -> ค.ศ.
  if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y > 1900 && y < 2200)) return null;
  const day = Date.UTC(y, mo - 1, d) / 864e5 + 25569; if (h == null) return [day, 0];
  return [day + (+h * 3600 + +mi * 60 + (+sc || 0)) / 86400, 1];
}
function xlsxBook(sheets) {                                             // หลายชีต [{name, rows, widths}] -> .xlsx (แถวแรก = หัวตาราง ตัวหนา ตรึงแถว ; ตัวเลข = ค่าตัวเลข)
  const x = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  const col = (n) => { let s = ""; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const SH = sheets.map((s, k) => ({ ...s, name: (String(s.name || "ชีต" + (k + 1)).replace(/[\[\]:*?/\\']/g, " ").slice(0, 31)) || "ชีต" + (k + 1) }));
  const wsOf = (rows, widths, fm) => { fm = fm || {}; const K = fm.k || [], RK = fm.r || [], VK = { s: 0, m: 1, i: 2, p: 3, d: 4, t: 5 }, RKI = { n: 0, t: 1, g: 2, b: 3 };
    const intCol = rows[0].map((_, ci) => K[ci] || (rows.slice(1).some((r) => typeof r[ci] === "number") && rows.slice(1).every((r) => typeof r[ci] !== "number" || Number.isInteger(r[ci])) ? "i" : "m"));
    const sOf = (ri, ci, num, vk0) => { if (!ri) return 3; const rk = RKI[RK[ri] || "n"] || 0, vk = vk0 != null ? vk0 : num ? VK[intCol[ci]] ?? 1 : 0; return 4 + rk * 6 + vk; };
    const body = rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => { const ref = col(ci) + (ri + 1);
      if (typeof v === "number" && isFinite(v)) return `<c r="${ref}" s="${sOf(ri, ci, 1)}"><v>${v}</v></c>`;
      if (ri && typeof v === "string" && v.length >= 8 && v.length <= 26) { const dv = xDate(v); if (dv) return `<c r="${ref}" s="${sOf(ri, ci, 1, dv[1] ? 5 : 4)}"><v>${dv[0]}</v></c>`; }   // ข้อความวันที่ / วันเวลา -> วันที่จริงของ Excel
      if ((v ?? "") === "" && (!ri || !RK[ri] || RK[ri] === "n")) return "";
      return `<c r="${ref}" t="inlineStr" s="${sOf(ri, ci, 0)}"><is><t xml:space="preserve">${x(v ?? "")}</t></is></c>`; }).join("")}</row>`).join("");
    const cols = widths ? `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` : "";
    const [fx, fy] = fm.fz || [0, 1], pane = fx || fy ? `<pane${fx ? ` xSplit="${fx}"` : ""}${fy ? ` ySplit="${fy}"` : ""} topLeftCell="${col(fx)}${fy + 1}" activePane="${fx && fy ? "bottomRight" : fy ? "bottomLeft" : "topRight"}" state="frozen"/>` : "";
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>${cols}<sheetData>${body}</sheetData><autoFilter ref="A1:${col(rows[0].length - 1)}${rows.length}"/><headerFooter><oddFooter>&amp;Lเอกสารลับ — ใช้ในการสอบสวนเท่านั้น · ตัวเลขจาก statement ต้องตรวจทานก่อนอ้างอิง&amp;Rหน้า &amp;P / &amp;N</oddFooter></headerFooter></worksheet>`; };   // ข้อ G3: ข้อความเอกสารลับย้ายจากท้ายหน้าเว็บมาท้ายหน้าพิมพ์ของไฟล์
  /* สไตล์ (ผู้ใช้สั่ง 10 ธ.ค. 69 "ส่งออกตารางให้คล้าย Pv out ของไฟล์สรุปรวม") : 3 = หัวตารางน้ำเงิน ; 4 + แถว×6 + ค่า — แถว n ปกติ / t ผลรวม (เหลือง) / g หัวกลุ่ม (ฟ้า) / b ตัวหนา ; ค่า s ข้อความ / m เงิน / i จำนวน / p % / d วันที่ dd/mm/yyyy / t วันเวลา dd/mm/yyyy hh:mm:ss */
  const XF = (f, fl, n) => `<xf numFmtId="${n}" fontId="${f}" fillId="${fl}" borderId="${fl ? 1 : 0}" applyNumberFormat="1" applyFont="1" applyFill="1"${fl ? ' applyBorder="1"' : ""}/>`;
  const xfs = [`<xf/>`, `<xf fontId="1" applyFont="1"/>`, `<xf numFmtId="164" applyNumberFormat="1"/>`, `<xf fontId="2" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>`];
  [[0, 0], [1, 3], [1, 4], [1, 0]].forEach(([f, fl]) => [0, 164, 3, 165, 166, 167].forEach((n) => xfs.push(XF(f, fl, n))));
  const st = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="4"><numFmt numFmtId="164" formatCode="#,##0.00"/><numFmt numFmtId="165" formatCode="0.00%"/><numFmt numFmtId="166" formatCode="dd/mm/yyyy"/><numFmt numFmtId="167" formatCode="dd/mm/yyyy hh:mm:ss"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Tahoma"/></font><font><b/><sz val="11"/><name val="Tahoma"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Tahoma"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF5B9BD5"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDEBF7"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"><color rgb="FFBFBFBF"/></left><right style="thin"><color rgb="FFBFBFBF"/></right><top style="thin"><color rgb="FFBFBFBF"/></top><bottom style="thin"><color rgb="FFBFBFBF"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const n = SH.length;
  return zipStore([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${SH.map((s, k) => `<Override PartName="/xl/worksheets/sheet${k + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${SH.map((s, k) => `<sheet name="${x(s.name)}" sheetId="${k + 1}" r:id="rId${k + 1}"/>`).join("")}</sheets><definedNames>${SH.map((s, k) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${k}" hidden="1">'${x(s.name)}'!$A$1:$${col(s.rows[0].length - 1)}$${s.rows.length}</definedName>`).join("")}</definedNames></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${SH.map((s, k) => `<Relationship Id="rId${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${k + 1}.xml"/>`).join("")}<Relationship Id="rId${n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ...SH.map((s, k) => [`xl/worksheets/sheet${k + 1}.xml`, wsOf(s.rows, s.widths, s.fmt)]), ["xl/styles.xml", st]]);
}

/* ---------- ส่งออกตารางคู่โอนแบบ Pv out ของไฟล์สรุปรวม (ผู้ใช้สั่ง 10 ธ.ค. 69 "เวลาส่งออกตาราง ข้อมูลงงมาก อยากให้เป็นคล้ายๆ Pv out … กรณีที่กดตารางเป็นรูปแบบรายบัญชีก็เลือกส่งออกแบบ PV out ธรรมดา แบบไม่ได้จัดกลุ่ม")
   ชีต : [รวมชื่อเดียวกัน] รายบุคคล เงินออก / เงินเข้า (หัวกลุ่ม + รายบัญชี) → Pv out (All) / Pv in (All) 1 แถว = 1 บัญชีคู่โอน (แถว 2 = ผลรวม) → DB รายการ ครบทุกรายการ → เงื่อนไข */
const xSer = (m) => Math.floor((m + T0) / 1440) + 25569;               // นาทีของ DB.tx -> เลขวันที่ Excel
let XNAMES = null;
function xOtherNames(c) { if (!XNAMES) { XNAMES = new Map(); DB.cps.forEach((q) => { const a = dg(q[0]); if (!a || /x/i.test(q[0] || "") || !q[1]) return; let S = XNAMES.get(a); if (!S) XNAMES.set(a, (S = new Set())); S.add(String(q[1]).trim()); }); }
  const a = dg(c[0]), S = a && !/x/i.test(c[0] || "") ? XNAMES.get(a) : null; return S ? [...S].filter((n) => n !== String(c[1] || "").trim()).join(" ; ") : ""; }
function cpPvBook(R, grp) {
  const PX = grp ? perIdx() : null, rows = grp ? R.flatMap((G, gi) => G.m.map((r) => ({ r, G, gi }))) : R.map((r) => ({ r }));
  if (rows.some((x) => !x.r.I)) { toast("ข้อมูลรายการของตารางยังไม่พร้อม — กดส่งออกใหม่อีกครั้ง"); return null; }
  const multi = new Set(rows.map((x) => x.r.ai)).size > 1, acs = (ai) => { const a = DB.accounts[ai]; return [a.name || "", a.bank || "", a.acc || ""]; };
  const gcode = (gi) => "G" + String(gi + 1).padStart(4, "0"), glab = (G, gi) => { const na = new Set(G.m.map((r) => r.ci)).size; return `${gcode(gi)} ${PX.L[G.u].name || "ไม่ระบุชื่อ"}${na > 1 ? ` (ชื่อเหมือน/คล้าย ${na} บัญชี รวม ${fmt(G.v)})` : ""}`; };
  const span = (I) => { let lo = Infinity, hi = -Infinity; for (const i of I) { const t = DB.tx[i][1]; if (t < lo) lo = t; if (t > hi) hi = t; } return I.length ? [xSer(lo), xSer(hi)] : ["", ""]; };
  const SH = [];
  for (const inn of [0, 1]) {                                            // 0 = เงินออกจากบัญชีที่มี statement / 1 = เงินเข้า
    const L = rows.filter((x) => x.r.inn === inn); if (!L.length) continue;
    const tot = L.reduce((t, x) => t + x.r.v, 0), cnt = L.reduce((t, x) => t + x.r.n, 0), sd = inn ? "ต้นทาง" : "ปลายทาง", st = inn ? "ปลายทาง (มี statement)" : "ต้นทาง (มี statement)";
    const H = ["ประเภท (กลุ่มคู่โอน)"].concat(multi ? [`บัญชี${st}`, "ธนาคาร", "เลขบัญชี"] : [], [`เลขบัญชี${sd}`, `ธนาคาร${sd}`, `ชื่อบัญชี${sd}`, "จำนวนครั้ง", inn ? "ยอดรวมเงินเข้า" : "ยอดรวมเงินออก", "% ของยอดรวม", "วันที่ครั้งแรก", "วันที่ครั้งล่าสุด", "ชื่ออื่นที่พบ (เลขบัญชีเดียวกัน)", "เห็นจาก statement 2 ฝั่ง"], grp ? ["กลุ่มชื่อเหมือน/คล้าย"] : []);
    const ac0 = new Set(L.map((x) => x.r.ci)).size;
    const T = ["ผลรวมตามตัวกรอง"].concat(multi ? ["", "", ""] : [], [`(ทั้งหมด ${fmt0(ac0)} บัญชี ยอด ${fmt(tot)})`, "", `${fmt0(ac0)} บัญชี`, cnt, tot, tot ? 1 : 0, "", "", "", ""], grp ? [""] : []);
    const B = L.map(({ r, G, gi }) => { const c = DB.cps[r.ci], [f, l] = span(r.I);
      return [cgL(c)].concat(multi ? acs(r.ai) : [], [c[0] || "(ไม่ระบุ)", c[2] || "", c[1] || "", r.n, r.v, tot ? r.v / tot : 0, f, l, xOtherNames(c), r.two ? "ใช่ (ใช้ยอดฝั่งที่มากกว่า)" : ""], grp ? [glab(G, gi)] : []); });
    const nb = multi ? 3 : 0, K = H.map((_, j) => (j === 4 + nb ? "i" : j === 5 + nb ? "m" : j === 6 + nb ? "p" : j === 7 + nb || j === 8 + nb ? "d" : "s"));
    const W = [26].concat(multi ? [34, 9, 16] : [], [20, 10, 40, 11, 18, 11, 13, 13, 40, 14], grp ? [50] : []);
    if (grp) {                                                           // รายบุคคล : หัวกลุ่ม (รวม) + รายบัญชี
      const P2 = [["กลุ่มชื่อเหมือน/คล้าย", "ชื่อ (รวมบัญชีชื่อเดียวกัน)"].concat(multi ? [`บัญชี${st}`] : [], [`เลขบัญชี${sd}`, `ธนาคาร${sd}`, `ชื่อบัญชี${sd}`, "ประเภท (กลุ่มคู่โอน)", "จำนวนครั้ง", inn ? "ยอดรวมเงินเข้า" : "ยอดรวมเงินออก", "% ของยอดรวม", "วันที่ครั้งแรก", "วันที่ครั้งล่าสุด"])], RK = ["n"];
      P2.push(["ผลรวมตามตัวกรอง", `${fmt0(new Set(L.map((x) => x.gi)).size)} คน / บริษัท · ${fmt0(ac0)} บัญชี`].concat(multi ? [""] : [], ["", "", "", "", cnt, tot, tot ? 1 : 0, "", ""])); RK.push("t");
      const seen = new Set();
      for (const { G, gi } of L) { if (seen.has(gi)) continue; seen.add(gi); const nm = PX.L[G.u].name || "ไม่ระบุชื่อ", [f, l] = span(G.m.flatMap((r) => r.I));
        const sa = multi ? [acs(G.ai).filter(Boolean).join(" ")] : [];
        if (G.m.length > 1) { P2.push([glab(G, gi), nm].concat(sa, [`รวม ${G.m.length} บัญชี`, [...new Set(G.m.map((r) => DB.cps[r.ci][2]).filter(Boolean))].join(" "), "", G.gl, G.n, G.v, tot ? G.v / tot : 0, f, l])); RK.push("g"); }
        for (const r of G.m) { const c = DB.cps[r.ci], [f2, l2] = span(r.I); P2.push([glab(G, gi), nm].concat(sa, [c[0] || "(ไม่ระบุ)", c[2] || "", c[1] || "", cgL(c), r.n, r.v, tot ? r.v / tot : 0, f2, l2])); RK.push("n"); } }
      const o = multi ? 1 : 0;
      SH.push({ name: `รายบุคคล ${inn ? "เงินเข้า" : "เงินออก"}`, rows: P2, widths: [46, 34].concat(multi ? [40] : [], [20, 10, 40, 24, 11, 18, 11, 13, 13]),
        fmt: { r: RK, fz: [2, 2], k: P2[0].map((_, j) => (j === 6 + o ? "i" : j === 7 + o ? "m" : j === 8 + o ? "p" : j >= 9 + o ? "d" : "s")) } });
    }
    SH.push({ name: inn ? "Pv in (All)" : "Pv out (All)", rows: [H, T, ...B], widths: W, fmt: { r: ["n", "t"], fz: [1, 2], k: K } });
  }
  // DB : ทุกรายการของทุกแถว (ครบทุกรายการ)
  const nTx = rows.reduce((t, x) => t + x.r.I.length, 0);
  let dbOk = true; if (nTx > 200000) dbOk = confirm(`ชีต DB มี ${fmt0(nTx)} รายการ ไฟล์จะใหญ่และสร้างช้า — ใส่ชีต DB ด้วยหรือไม่ (ยกเลิก = ไม่ใส่ชีต DB ; ชีตสรุปยังครบทุกยอด)`);
  if (dbOk) {
    const DH = (grp ? ["กลุ่มชื่อเหมือน/คล้าย"] : []).concat(["ทิศทาง", "บัญชีที่มี statement", "ธนาคาร", "เลขบัญชี", "เลขบัญชีคู่โอน", "ธนาคารคู่โอน", "ชื่อบัญชีคู่โอน", "ประเภท (กลุ่มคู่โอน)", "วันที่", "เวลา", "ผู้โอน", "ผู้รับ", "ประเภทรายการ", "ช่องทาง", "ยอดเงิน"], TXV ? ["ยอดเต็มรายการ"] : [], ["จำนวนครั้ง", "เห็นจาก statement ของ"]);
    const DR = [DH];
    for (const { r, G, gi } of rows) { const c = DB.cps[r.ci], I = r.I.slice().sort((a, b) => DB.tx[a][1] - DB.tx[b][1] || a - b);
      for (const i of I) { const t = DB.tx[i], [fr, to] = txSides(i), sa = DB.accounts[t[0]];
        DR.push((grp ? [glab(G, gi)] : []).concat([r.inn ? "เงินเข้า" : "เงินออก"], acs(r.ai), [c[0] || "(ไม่ระบุ)", c[2] || "", c[1] || "", cgL(c), xSer(t[1]), txT(i), fr, to, String(DB.kinds[t[2]] || "").split(" (")[0], txCh(i), TXV ? TXV.get(i) : t[3]], TXV ? [t[3]] : [], [t[5] || 1, `${sa.name} ${sa.bank} ${sa.acc}`])); } }
    const g0 = grp ? 1 : 0;
    SH.push({ name: "DB (รายการ)", rows: DR, widths: (grp ? [46] : []).concat([10, 32, 9, 16, 20, 10, 36, 24, 12, 10, 34, 34, 18, 26, 16], TXV ? [16] : [], [9, 44]),
      fmt: { fz: [0, 1], k: DH.map((h, j) => (j === 8 + g0 ? "d" : /^ยอด/.test(h) ? "m" : h === "จำนวนครั้ง" ? "i" : "s")) } });
  }
  const sc = anaScope();
  SH.push({ name: "เงื่อนไข", rows: [["หัวข้อ", "รายละเอียด"], ["ข้อมูล", grp ? "คู่โอนรายใหญ่ — รวมบัญชีชื่อเดียวกัน" : "คู่โอนรายใหญ่ — รายบัญชี"], ["ตัวกรองของหน้า", sc.parts.join(" · ") || "ทั้งหมด"], ["ช่วงเวลา", sc.range || "ทั้งหมด"],
      ["ยอดเงิน", TXV ? "ยอดที่ไล่ได้ตามวิธีไล่เงินผู้บริจาค (ชีต DB มียอดเต็มรายการด้วย)" : "ยอดตาม statement ; คู่ที่เห็นทั้ง statement ผู้โอนและผู้รับ = แถวเดียว ใช้ยอดฝั่งที่มากกว่า"],
      ["ชีต", (grp ? "รายบุคคล = หัวกลุ่ม (ฟ้า) รวมทุกบัญชีชื่อเดียวกัน + แถวรายบัญชี · " : "") + "Pv out / Pv in (All) = 1 แถว 1 บัญชีคู่โอน แถว 2 = ผลรวมตามตัวกรอง · DB = ทุกรายการ ใช้ทำ PivotTable / กรองต่อได้"],
      ...(grp ? [["หมายเหตุ", "รวมบัญชีชื่อเดียวกันจากชื่อ (ตัดคำนำหน้า เว้นวรรค วรรณยุกต์) / เลขบัญชีเดียวกัน — ยังไม่ยืนยันว่าเป็นคนเดียวกัน"]] : []), ...(dbOk ? [] : [["ชีต DB", `ไม่ได้ใส่ (ผู้ใช้เลือก) — ${fmt0(nTx)} รายการ`]])], widths: [18, 120] });
  return xlsxBook(SH);
}

const TMON = { "ม.ค.": 1, "ก.พ.": 2, "มี.ค.": 3, "เม.ย.": 4, "พ.ค.": 5, "มิ.ย.": 6, "ก.ค.": 7, "ส.ค.": 8, "ก.ย.": 9, "ต.ค.": 10, "พ.ย.": 11, "ธ.ค.": 12 };
function cellKey(t) {                                                   // ข้อความในเซลล์ -> ค่าที่ใช้เรียง (วันที่ไทย / ตัวเลข / ข้อความ)
  t = String(t || "").trim();
  const d = t.match(/^(\d{1,2}) (ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.) (\d{2,4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (d) { let y = +d[3]; if (y < 100) y += 2500; return ((y * 100 + TMON[d[2]]) * 100 + +d[1]) * 1e6 + (+(d[4] || 0)) * 1e4 + (+(d[5] || 0)) * 100 + (+(d[6] || 0)); }
  const mu = t.match(/^(-?[\d,]+(?:\.\d+)?)\s*(ล\.|k|m|แสน)$/);         // ยอดย่อ ล. / k / แสน -> บาท (เรียงและส่งออกถูกเมื่อปนหน่วย)
  if (mu) return parseFloat(mu[1].replace(/,/g, "")) * (mu[2] === "k" ? 1e3 : mu[2] === "แสน" ? 1e5 : 1e6);
  const n = t.replace(/[,\s]|บาท|ล\.|ครั้ง|%/g, "");
  if (/^-?\d+(\.\d+)?$/.test(n)) return parseFloat(n);
  return t;
}
const isTotalRow = (tr) => /^(รวม|ผลรวม|ที่เหลือ)/.test((tr.cells[0] || {}).textContent || "") || /^(รวม|ผลรวม)/.test((tr.cells[1] || {}).textContent || "");
function tableRows(tbl) { return [...tbl.rows].map((tr) => [...tr.cells].map((c) => c.innerText.replace(/\s*\n\s*/g, " ").trim())); }
function exportTable(tbl, name) {
  const rows = tableRows(tbl).map((r, i) => (i ? r.map((v) => { const k = cellKey(v); return typeof k === "number" && !/\d{1,2} [ก-๙.]+ \d{2}/.test(v) ? k : v; }) : r));
  download2((name || "ตาราง") + ".xlsx", xlsxBlob("ตาราง", rows, rows[0].map((h, j) => Math.min(48, Math.max(8, ...rows.slice(0, 200).map((r) => String(r[j] ?? "").length + 2))))));
}
function sortTable(tbl) {
  const body = [...tbl.rows].filter((tr) => tr.parentNode && !tr.querySelector("th")), fixed = body.filter(isTotalRow), data = body.filter((tr) => !isTotalRow(tr));
  if (!tbl._orig) tbl._orig = data.slice();
  const keys = tbl._sort || [];
  const arr = keys.length ? data.slice().sort((a, b) => { for (const [c, d] of keys) { const x = cellKey((a.cells[c] || {}).textContent), y = cellKey((b.cells[c] || {}).textContent);
    if (x === y) continue; const r = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "th"); if (r) return r * d; } return tbl._orig.indexOf(a) - tbl._orig.indexOf(b); }) : tbl._orig.filter((tr) => data.includes(tr));
  const parent = (data[0] || fixed[0] || {}).parentNode; if (!parent) return;
  arr.concat(fixed).forEach((tr) => parent.appendChild(tr));
  const hr = [...tbl.rows].find((tr) => tr.querySelector("th"));
  if (hr) [...hr.cells].forEach((th, c) => { let s = th.querySelector(".sx"); const n = keys.findIndex((k) => k[0] === c);
    if (n < 0) { if (s) s.remove(); return; } if (!s) { s = document.createElement("small"); s.className = "sx"; th.appendChild(s); } s.textContent = ` ${keys[n][1] > 0 ? "▲" : "▼"}${keys.length > 1 ? n + 1 : ""}`; });
}
function svgPng(svg, name) {                                            // SVG ชาร์ตเส้นเงิน -> PNG (ฝังสไตล์ข้อความ/เส้น)
  let css = ""; for (const ss of document.styleSheets) { try { for (const r of ss.cssRules) if (/\.(fl|fn|flh)/.test(r.selectorText || "")) css += r.cssText; } catch (e) { } }
  const c = svg.cloneNode(true); c.querySelectorAll(".nwb,.untg,.czqg,.apsel").forEach((z) => z.remove()); c.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  c.insertAdjacentHTML("afterbegin", `<style>text{font-family:Tahoma,'Leelawadee UI',sans-serif}${css}</style><rect width="100%" height="100%" fill="#fff"/>`);
  const w = +svg.getAttribute("width"), h = +svg.getAttribute("height"), im = new Image();
  const draw = (k) => { const cv = document.createElement("canvas"); cv.width = Math.round(w * k); cv.height = Math.round(h * k); const g = cv.getContext("2d"); g.scale(k, k); g.drawImage(im, 0, 0); cv.toBlob((b) => (b ? download2(String(name).replace(/\.png$/i, "") + ".png", b) : k > 0.4 ? draw(k * 0.7) : toast("ผังยาวเกินกว่าจะทำเป็นภาพเดียว — ใช้ พิมพ์ขนาดใหญ่ แทน"))); };   /* ผังยาวมาก (ตามเวลา ทุกช่วงเวลา) เกินขีดจำกัดของเบราว์เซอร์ = ลดความละเอียดเอง */
  im.onload = () => draw(Math.min(2, 65000 / Math.max(w, h), Math.sqrt(2.6e8 / (w * h))));
  im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c));
}
function canvasPng(cv, name) { const o = document.createElement("canvas"); o.width = cv.width; o.height = cv.height; const g = o.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, o.width, o.height); g.drawImage(cv, 0, 0); o.toBlob((b) => download2(String(name).replace(/\.png$/i, "") + ".png", b)); }
const titleNear = (el) => { let e = el; for (let k = 0; k < 6 && e; k++) { let p = e.previousElementSibling; while (p) { if (/^H[23]$/.test(p.tagName) || p.classList.contains("lab")) { const c = p.cloneNode(true); c.querySelectorAll("button,select,input,small,svg,.ibxs,.xbar,.info,.muted,.seg").forEach((x) => x.remove()); const t = c.textContent.replace(/\s+/g, " ").trim(); if (t) return t.slice(0, 120); }   /* หัวข้อไม่รวมปุ่ม / จำนวน (ชื่อไฟล์ 8 ธ.ค. 69) */ p = p.previousElementSibling; } e = e.parentElement; } return TABS.find((t) => t[0] === TAB)?.[1] || "ข้อมูล"; };
/* หัวข้อของตาราง: พี่น้องก่อนหน้า (ข้ามหมายเหตุสั้น 1 ชิ้น) เป็น h2/h3/h4/.lab / หัวการ์ดกลุ่ม .ghd (วางใน .ga) / ตารางอยู่บนสุดในการ์ด → หัวข้อเหนือการ์ด / บนสุดในกล่องยุบ-ขยาย → แถบหัว summary */
function headOf(host) {                                                 // ข้ามหมายเหตุ / รายการสั้น / การ์ดตัวเลข ได้ไม่เกิน 3 ชิ้น ; ไม่พบหัวข้อ = วางลอยขวาในบรรทัดหมายเหตุที่อยู่เหนือตาราง
  const isH = (e) => e && (/^H[234]$/.test(e.tagName) || e.classList.contains("lab"));
  const skip = (e) => e && !isH(e) && (/^(P|UL|OL)$/.test(e.tagName) || /\b(note|hero-k|muted)\b/.test(e.className)) && !e.querySelector("table,canvas,svg");
  let p = host.previousElementSibling; while (p && p.classList.contains("xbar")) p = p.previousElementSibling;
  if (p && p.classList.contains("ghd")) return p.querySelector(".ga") || p;
  let q = p, k = 0; while (skip(q) && k < 3) { q = q.previousElementSibling; k++; }
  if (isH(q)) return q;
  if (!q) { const par = host.parentElement;
    if (par && par.classList.contains("card") && !par.classList.contains("fcard") && !p) { const h = par.previousElementSibling; if (/^H[23]$/.test(h && h.tagName)) return h; }
    if (par && par.classList.contains("body") && par.parentElement && par.parentElement.tagName === "DETAILS") { const sm = par.parentElement.querySelector(":scope > summary"); if (sm) return sm.querySelector(".a") || sm; } }
  return p && p.tagName === "P" ? p : null;
}
function enhance(root) {
  if (window.cfrEnhance) cfrEnhance(root);
  for (const tbl of root.querySelectorAll("table")) {
    if (tbl.dataset.enh) continue; tbl.dataset.enh = "1";
    const hr = [...tbl.rows].find((tr) => tr.querySelector("th"));
    const custom = hr && hr.querySelector("[data-ts],[data-cs],[data-xs]");
    if (hr && !custom) [...hr.cells].forEach((th, c) => { if (th.hasAttribute("data-nos")) return; th.classList.add("srt"); th.title = "เรียง";   // data-nos = คอลัมน์ไม่เรียง/ไม่กรอง (เช่น คอลัมน์รูป)
      th.addEventListener("click", (e) => { e.stopPropagation(); const k = tbl._sort = tbl._sort || [], n = k.findIndex((x) => x[0] === c);
        if (n < 0) k.push([c, 1]); else if (k[n][1] === 1) k[n][1] = -1; else k.splice(n, 1); sortTable(tbl); }); });
    if (tbl.closest("#tTx,[data-noxbar]")) continue;                                 // ตารางรายการมีปุ่มส่งออกทุกแถวของตัวเอง
    const host = tbl.closest(".tblwrap") || tbl;
    const bar = document.createElement("div"); bar.className = "xbar";
    bar.innerHTML = `${hr && !custom ? `<button class="ibx" data-xr="1" title="กลับลำดับเดิม" aria-label="กลับลำดับเดิม">${IC("reset", 15)}</button>` : ""}<button class="ibx" data-xl="1" title="ส่งออก Excel" aria-label="ส่งออก Excel">${IC("xls", 15)}</button>`;
    bar.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; e.stopPropagation(); e.preventDefault();
      if (b.dataset.xl) exportTable(tbl, fileCtx(host)); else { tbl._sort = []; sortTable(tbl); } };
    while (host.previousElementSibling && host.previousElementSibling.classList.contains("xbar")) host.previousElementSibling.remove();   // ตารางที่ถูกวาดใหม่ในกล่องเดิม: เอาแถบปุ่มเก่าออก (กันปุ่ม Excel ซ้อนเป็นแถวยาว ; ผู้ใช้แจ้ง 19 พ.ย. 69)
    const hd = headOf(host);                                            // มีหัวข้อติดตาราง = วางปุ่มในบรรทัดหัวข้อ ฝั่งขวาสุด (ไม่เปลืองบรรทัด ; ผู้ใช้สั่ง 20 พ.ย. 69)
    if (hd && hd.tagName === "P") { hd.querySelectorAll(":scope > .xbar").forEach((x) => x.remove()); bar.classList.add("fl"); hd.prepend(bar); }
    else if (hd) { hd.querySelectorAll(":scope > .xbar, :scope > .hx > .xbar").forEach((x) => x.remove()); bar.classList.add("hx"); hd.classList.add("hasx");
      const ex = hd.querySelector(":scope > .ibxs.hx"); if (ex) { bar.classList.remove("hx"); bar.classList.add("in"); ex.appendChild(bar); } else hd.appendChild(bar); }
    else host.parentNode.insertBefore(bar, host);
  }
  for (const cv of root.querySelectorAll(".chartbox canvas")) {
    const box = cv.closest(".chartbox"); if (box.dataset.enh) continue; box.dataset.enh = "1";
    const b = document.createElement("button"); b.className = "chip pngbtn"; b.textContent = "PNG"; b.title = "ส่งออกรูปชาร์ต";
    b.onclick = (e) => { e.stopPropagation(); canvasPng(cv, fileCtx(box)); }; box.appendChild(b);
  }
  /* รอบมินิมอล 6 ธ.ค. 69 (ผู้ใช้อนุมัติ) — G5: บรรทัดตัวเล็กเหนือชื่อหน้า → ปุ่ม ⓘ ข้างชื่อหน้า (ซ่อนบรรทัดด้วย CSS)
     G8: การ์ดสรุปแบบแถบเตี้ย — ข้อความรองที่ซ่อน (คำอธิบาย / สถานะย่อย) ขึ้นเป็นคำอธิบายเมื่อชี้ */
  for (const e of root.querySelectorAll(".br-hd .eyebrow")) {
    if (e.dataset.enh) continue; e.dataset.enh = "1"; const h = e.nextElementSibling, t = e.textContent.trim();
    if (h && h.tagName === "H1" && t && window.infoI && !h.querySelector(".info")) h.insertAdjacentHTML("beforeend", infoI(t));
  }
  for (const c of root.querySelectorAll(".acard, .kp8 .kpi")) {
    if (c.dataset.enh || c.title) continue; c.dataset.enh = "1";
    const t = [...c.querySelectorAll(".acl, .acs, .asts, .l, .s")].map((x) => x.textContent.trim()).filter(Boolean); if (t.length) c.title = [...new Set(t)].join(" · ");
  }
  for (const card of root.querySelectorAll(".flowcard")) {
    if (card.dataset.enh) continue; card.dataset.enh = "1";
    const b = document.createElement("button"); b.className = "chip pngbtn"; b.textContent = "PNG"; b.title = "ส่งออกรูปชาร์ต"; if (typeof perOn === "function" && perOn()) b.hidden = true;   /* เว็บ per ใช้ PDF คมชัดแทน */
    b.onclick = (e) => { e.stopPropagation(); const sv = (card.querySelector("#flow") && flSvg()) || card.querySelector("svg"); if (sv) svgPng(sv, card.querySelector("#flow") ? flowFile() : fileCtx(card)); }; /* ชาร์ตหลัก = svg ใหญ่สุด (ไม่ใช่ไอคอนในป้ายเหนือชาร์ต) */ card.style.position = "relative"; card.appendChild(b);
  }
}
let ENT = 0;
new MutationObserver(() => { clearTimeout(ENT); ENT = setTimeout(() => { const m = $("#main"); if (m) enhance(m); }, 120); }).observe(document.getElementById("main") || document.body, { childList: true, subtree: true });

/* ---------- โครงหน้า ---------- */
const TABS = [["home", "หน้าแรก", "home"], ["brief", "สรุปทางการ", "book"], ["charges", "ผู้ต้องหา / ข้อหา", "scale"], ["case", "ลำดับเหตุการณ์", "cal"], ["ana", "วิเคราะห์เส้นเงิน", "flow"], ["acct", "บัญชี / บุคคล", "bank"], ["cc", "บัตรเครดิต", "card"], ["over", "สถิติบัญชีรับบริจาค", "chart"],
  ["iss", "ประเด็นนำสืบ", "zoom"], ["wit", "คำให้การ", "doc"], ["recs", "ข้อเสนอแนะ", "bulb"], ["asset", "ทรัพย์สิน", "coin"], ["work", "งาน / ความคืบหน้า", "list"], ["meet", "ประชุม / คำสั่งการ", "users"], ["defences", "ข้อต่อสู้", "shield"], ["srch", "ตรวจค้น", "bag"], ["img", "ภาพ", "img"], ["intk", "รับ-ส่งไฟล์", "upload"], ["db", "แหล่งข้อมูล / ลิงก์", "link"], ["docs", "เอกสาร", "file"]];
let TAB = "home";
function start() {
  $("#login").hidden = true; $("#app").hidden = false;
  $("#caseTitle").textContent = DB.case || "ข้อมูลคดี";
  if (DB.case) { try { localStorage.setItem("cib_title", DB.case); } catch (e) { } loginTitle(DB.case); } caseIcon();
  $("#madeAt").textContent = "ข้อมูล ณ " + dTh(DB.made) + " " + DB.made.slice(11);
  prep();
  C = LS.get("cib_content") || JSON.parse(JSON.stringify(DB.content));
  Object.keys(SEC).forEach((k) => (C[k] = C[k] || (DB.content[k] ? JSON.parse(JSON.stringify(DB.content[k])) : [])));
  verSync();
  shellInit();
  let h0 = (location.hash || "#home").slice(1); const why = (h0.match(/^why=([\dxX-]{6,})/) || [])[1];   // ลิงก์ในหมายเหตุแท็บคุมบัญชี "#why=<เลขบัญชี>" = เปิดชาร์ตเส้นเงินของบัญชีนั้น (stmreq.js)
  if (why) h0 = "ana"; let who = (h0.match(/^who=(.+)/) || [])[1]; if (who) { try { who = decodeURIComponent(who); } catch (e) { who = ""; } h0 = "home"; }   // ลิงก์ "#who=<คีย์บุคคล>" = เปิดหน้าบุคคลของคนนั้น (ppone.js)
  history.replaceState({ t: h0 }, "", "#" + h0);
  go(h0, true);
  if (why && window.stmWhy) setTimeout(() => stmWhy(why), 400);
  if (who && window.ppOpen) setTimeout(() => { if (!ppOpen({ k: who })) toast("ไม่พบบุคคลตามลิงก์นี้"); }, 400);
  loadContent();
  if (window.aiMount) window.aiMount();
  if (window.ntfStart) ntfStart();
}
function go(t, noHist) {                                                // noHist = มาจากปุ่มย้อนกลับ / เปิดครั้งแรก (ไม่เพิ่มประวัติ)
  PV = ""; AV = ""; if (t === "prog") t = "work"; if (t === "charges") { BRV = "chg"; t = "brief"; } if (t === "stmreq" || t === "stmc") { ACS = "tbl"; AXF = { g: "", st: "no", fz: "", nd: "", q: AXF.q || "", sort: "" }; t = "acct"; } if (t === "trace") t = "ana"; if (t === "stm" || t === "acc") { ACS = "tbl"; t = "acct"; } else if (t === "ppl") { ACS = t; t = "acct"; }
  TAB = TABS.some((x) => x[0] === t) ? t : "home";
  if (noHist && typeof VPOP !== "undefined") VPOP = true;              // ประวัติการเปิดหน้า (ปุ่มย้อนกลับ) จัดที่ vNav() ใน render — ครอบคลุมทุกหน้า / บท / หน้าย่อย (ผู้ใช้สั่ง 20 พ.ย. 69)
  render(); shellSync(); window.scrollTo(0, 0);
}
function killCharts() { Object.values(CH).forEach((c) => c.destroy()); CH = {}; }
function render() { if (TAB === "stmc") { TAB = "acct"; ACS = "tbl"; } if (TAB === "recs" && window.pIss) { TAB = "iss"; ISV = "recs"; }   /* ข้อเสนอแนะ = หน้าย่อยของประเด็นนำสืบ (4 ธ.ค. 69) */ if (typeof vNav === "function") vNav(); if (window.colSync) colSync(); killCharts(); ONRS = null; const m_ = $("#main"); m_.onclick = m_.onchange = m_.oninput = null; (window.navNA && navNA(TAB) ? naPage : { home: pHome, brief: pBrief, recs: pRecs, iss: () => (window.pIss ? pIss() : pRecs()), wit: () => (window.pWit ? pWit() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าคำให้การไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), over: pOver, case: pCase, charges: pCharges, defences: pDef, work: pWork, prog: pWork, meet: () => (window.pMeet ? pMeet() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าประชุมไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), acct: pAcct, asset: pAsset, cc: pCc, srch: pSrch, ana: pAna, plan: () => (window.pPlan ? pPlan() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าติดตามแผนรายวันไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), lacts: () => (window.pLacts ? pLacts() : ($("#main").innerHTML = '<p class="muted">โหลดหน้ากรรมฟอกเงินไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), recon: () => (window.pRecon ? pRecon() : ($("#main").innerHTML = '<p class="muted">โหลดหน้ากระทบยอดไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), acts: () => (window.pActs ? pActs() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าไล่เงินเรียงกรรมไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), rptq: () => (window.pRptq ? pRptq() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าร่างรายงานสอบสวนไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), net: () => (window.pNet ? pNet() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าเครือข่ายบัญชีไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), ulink: () => (window.pUlink ? pUlink() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าจุดเชื่อม 2 หน่วยไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), img: pImg, dev: () => (window.pDev ? pDev() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), cashx: () => (window.pCashx ? pCashx() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), slides: () => (window.pSlides ? pSlides() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าสไลด์ไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), intk: () => (window.pIntk ? pIntk() : ($("#main").innerHTML = '<p class="muted">โหลดหน้ารับ-ส่งไฟล์ไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), db: () => (window.pDb ? pDb() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าฐานข้อมูลไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), lead: () => (window.pLead ? pLead() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), rpts: () => (window.pRpts ? pRpts() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าร่างรายงานสืบสวนไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')), docs: () => (window.pDocs ? pDocs() : ($("#main").innerHTML = '<p class="muted">โหลดหน้าเอกสารไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่</p>')) }[TAB])(); navStats(); }
const acts = (sec, id) => `<span class="acts"><button onclick="editItem('${sec}','${id}')">แก้ไข</button></span>`;
const addBtn = (sec) => `<button class="add" onclick="editItem('${sec}')">+ เพิ่ม</button>`;
const badge = (s) => { if (!s) return ""; const c = SMP ? SMCLS[smKey(s)] : /ค้าง|ต้อง|รอ/.test(s) ? "r" : /เสร็จ|มีหลักฐาน|แล้ว/.test(s) ? "g" : /พัก|มติ/.test(s) ? "y" : ""; return `<span class="badge ${c}">${esc(s)}</span>`; };
window.editItem = editItem;
window.closeModal = closeModal;

/* บรรทัดใต้การ์ดยอดรวม (14 ธ.ค. 69) : ยอดการ์ดนับทุกรายการใน statement ส่วนผังไม่นับเงินที่โอนระหว่างบัญชีของชื่อเดียวกัน — บอกส่วนต่างให้ตรวจยอดได้ในหน้าเดียว */
function kpiNote(IDX, xin) {
  if (!xin) { if (!F.cpa.size || F.cpg.size) return ""; const N = [...new Set([...F.cpa].map((k) => { const ci = DB.cps.findIndex((c, i) => cpK(i) === k); return ci >= 0 ? perIdx().L[perOf(ci)].name || DB.cps[ci][1] : ""; }).filter(Boolean))]; return N.length === 1 ? `${esc(N[0])} ยังไม่มี statement ในระบบ — การ์ดเป็นมุมมองของบัญชีที่มี statement : เงินเข้า = เงินที่คนนี้โอนออก · เงินออก = เงินที่คนนี้ได้รับ` : ""; }
  const S = pcX(), s = [0, 0], n = [0, 0], t = [0, 0], pg = (ci) => { const a = accOfCp(ci); if (a >= 0) return S.S.of[a]; const k = pcN(perIdx().L[perOf(ci)].name || DB.cps[ci][1] || ""); return k.length >= 3 && S.nm.has(k) ? S.nm.get(k) : -1; };
  for (const i of IDX) { const r = DB.tx[i]; if (!xin(r[0])) return ""; const j = IN_K.includes(r[2]) ? 0 : 1; t[j] += r[3]; if (pg(r[4]) === S.S.of[r[0]]) { s[j] += r[3]; n[j] += r[5] || 1; } }
  return s[0] + s[1] > 0 ? `ในยอดนี้เป็นเงินโอนระหว่างบัญชีของชื่อเดียวกัน เข้า ${M(s[0])} (${fmt0(n[0])} ครั้ง) · ออก ${M(s[1])} (${fmt0(n[1])} ครั้ง) — ไม่รวมส่วนนี้ เข้า <b>${M(t[0] - s[0])}</b> · ออก <b>${M(t[1] - s[1])}</b>${typeof perOn === "function" && perOn() ? "" : " = ยอดในผัง"}` : "";
}

/* ---------- ภาพรวม ---------- */
function pOver() {
  const o = DB.over, ntx = DB.tx.length;
  const yl = (o.yearly || []).filter((r) => r[0]);                    // ตัดแถวผลรวมช่วงเวลา (ทุกช่วง / ก่อน / หลัง) ออกจากกราฟรายปี
  $("#main").innerHTML = `
  ${overExtra(o)}
  <div class="grid g2w"><div><h2 id="yrUseH">${IC("route")} เงินออกจากบัญชีรับบริจาค ไปกลุ่มใด <small id="yrUseS"></small></h2>
  <div class="card yruse"><div id="yrUse" class="chartbox tall"></div></div></div>
  <div><h2>${IC("chart")} เงินบริจาคเข้า – ออก <span id="yrChT">รายปี</span> <small id="yrChA">รวม 3 บัญชี (ล้านบาท)</small></h2>
  <div class="card"><div class="chartbox tall"><canvas id="cYear"></canvas></div></div></div></div>
  <div id="yrDet"></div>
  <div id="yrBox"></div>`;
  CH.year = new Chart($("#cYear"), { type: "bar", data: { labels: yl.map((r) => r[0] + (r[1] ? (r[1].includes("ก่อน") ? " ก่อนตั้ง" : " หลังตั้ง") : "")), datasets: [{ label: "เงินเข้า", data: yl.map((r) => r[2] / 1e6), backgroundColor: "#FFD403" }, { label: "เงินออก", data: yl.map((r) => r[4] / 1e6), backgroundColor: "#00264D" }] },
    options: { maintainAspectRatio: false, onClick: (ev, els) => { if (els.length && YRCR[els[0].index]) yrPick(yrKey(YRCR[els[0].index]), true); }, onHover: (ev, els) => { ev.native.target.style.cursor = els.length ? "pointer" : ""; },
      plugins: { legend: { labels: { generateLabels: (ch) => ch.data.datasets.map((d, i) => ({ text: d.label, fillStyle: ["#FFD403", "#00264D"][i], strokeStyle: ["#FFD403", "#00264D"][i], lineWidth: 0, hidden: !ch.isDatasetVisible(i), datasetIndex: i, fontColor: Chart.defaults.color })) } },
        tooltip: { callbacks: { label: (c) => ` ${c.dataset.label} ${fmt(c.raw * 1e6)} บาท` } } } } });
  $("#main").onclick = (e) => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); };
  yrTable();
}
/* ---------- สรุปรายปี 3 บัญชีรับบริจาค (เงินเข้า-ออก-คงเหลือ) + เงินออกไปที่ใด แยกประเภท ; สลับ รายปี / ก่อน-หลังตั้งมูลนิธิ ; กดแถว = ดูแยกประเภท (ผู้ใช้สั่ง 20 พ.ย. 69) ----------
   ตาราง = ไฟล์ "สรุปรายปี 3 บัญชีรับบริจาค (เงินเข้า-ออก-คงเหลือ).xlsx" (DB.over.yearly) ; แยกประเภท = รายการเงินออกของ 3 บัญชีตาม statement (ยอดโอนตรง) จัดกลุ่มคู่โอนชุดเดียวกับชาร์ต */
let YRV = "y", YRS = "", YRCR = [];                                    // YRCR = แถวที่กราฟขวาแสดงอยู่ (รายปี หรือ ก่อน/หลังตั้งมูลนิธิ)
let YRC = {}, YRA = "";                                              // YRA = เลขบัญชีรับบริจาคที่เลือก ("" = รวม 3 บัญชี ; ผู้ใช้สั่ง 25 พ.ย. 69 "ดูแยก บช. มูลนิธิได้")
const yrT1 = () => { const ti = DB.groups.findIndex((x) => x[0] === "t1"); return new Set(DB.accounts.map((a, i) => (a.g === ti && (!YRA || String(a.acc).replace(/\D/g, "") === YRA) ? i : -1)).filter((i) => i >= 0)); };
const yrRows = () => (YRA && DB.over.yearly_acc && DB.over.yearly_acc[YRA]) || DB.over.yearly || [];
const yrAccL = (k) => { const a = DB.accounts.find((x) => String(x.acc).replace(/\D/g, "") === k); return a ? `${a.bank} ${a.acc} ${a.name}` : k; };
function yrUse() {
  if (YRC[YRA]) return YRC[YRA];
  const A = yrT1(), cut = DB.cut || "2022-06-25", U = {};
  const put = (k, g, v) => { const o = (U[k] = U[k] || { tot: 0, n: 0, g: {} }), e = (o.g[g] = o.g[g] || [0, 0]); e[0] += v; e[1]++; o.tot += v; o.n++; };
  DB.tx.forEach((r, i) => { if (!A.has(r[0]) || IN_K.includes(r[2])) return; const ci = DB.txq && DB.txq[i] && DB.txo[i] >= 0 ? DB.txo[i] : r[4], g = DB.cps[ci][3], iso = min2iso(r[1]).slice(0, 10), be = +iso.slice(0, 4) + 543, bf = iso < cut;
    put(be === 2565 ? "2565" + (bf ? "b" : "a") : String(be), g, r[3]); put(bf ? "pb" : "pa", g, r[3]); put("all", g, r[3]); });
  return (YRC[YRA] = U);
}
/* ตารางสรุปรายปี -> หน้าเส้นเงิน: ช่วงวันที่ของปี/ช่วง + 3 บัญชีรับบริจาค (+ กลุ่มคู่โอน ถ้ากดแถบกลุ่ม) (ผู้ใช้สั่ง 20 พ.ย. 69) */
function yrRange(k) {                                                  // ช่วงวันที่ (ISO) ของปี / ช่วง ; 2565 แยกที่วันตั้งมูลนิธิ
  const cut = DB.cut || "2022-06-25", prev = (d) => new Date(Date.parse(d + "T00:00:00Z") - 864e5).toISOString().slice(0, 10);
  let a = DB.lo, b = DB.hi; const y = +String(k).slice(0, 4) - 543;
  if (k === "pb") b = prev(cut); else if (k === "pa") a = cut; else if (k !== "all") { a = `${y}-01-01`; b = `${y}-12-31`; if (/b$/.test(k)) b = prev(cut); if (/a$/.test(k)) a = cut; }
  return [a < DB.lo ? DB.lo : a, b > DB.hi ? DB.hi : b];
}
function yrGo(k, g) {
  const ti = DB.groups.findIndex((x) => x[0] === "t1"), [a, b] = yrRange(k);
  resetF(); F.from = a; F.to = b; yrT1().forEach((i) => F.accs.add(i)); void ti; if (g != null && g !== "") F.cpg.add(+g);
  go("ana");
}
function yrGoPair(k, ai, ci) {                                          // แถวรายการย่อย -> หน้าวิเคราะห์ : บัญชีรับบริจาคบัญชีนั้น + ค้นหาคู่โอน
  const [a, b] = yrRange(k), c = DB.cps[ci] || [];
  resetF(); F.from = a; F.to = b; F.accs.add(ai); F.q = c[0] && String(c[0]).trim() ? String(c[0]).trim() : c[1] || ""; go("ana");
}
/* กดแถบกลุ่มในกล่องซ้ายบน = ตารางรายการย่อยใต้กล่อง (ผู้โอน → ผู้รับ รายคู่ ของปี/ช่วงที่เลือก) ; กดแถว / ปุ่มเส้นทาง = หน้าวิเคราะห์เส้นเงิน (ผู้ใช้สั่ง 20 พ.ย. 69) */
let YRG = "";
function yrDet(scroll) {
  const host = $("#yrDet"); if (!host) return; if (YRG === "" || !DB.groups[+YRG]) { host.innerHTML = ""; return; }
  const k = YRS || "all", g = +YRG, A = yrT1(), [d0, d1] = yrRange(k), P = new Map();
  DB.tx.forEach((r, i) => { if (!A.has(r[0]) || IN_K.includes(r[2])) return; const ci = DB.txq && DB.txq[i] && DB.txo[i] >= 0 ? DB.txo[i] : r[4]; if (DB.cps[ci][3] !== g) return;
    const iso = min2iso(r[1]).slice(0, 10); if (iso < d0 || iso > d1) return; const key = r[0] + ":" + ci; let e = P.get(key);
    if (!e) P.set(key, (e = { ai: r[0], ci, v: 0, n: 0, a: iso, b: iso })); e.v += r[3]; e.n += r[5] || 1; if (iso < e.a) e.a = iso; if (iso > e.b) e.b = iso; });
  const rows = [...P.values()], Y = yrRows(), row = Y.find((r) => yrKey(r) === k), pl = row ? yrLab(row) : "รวมทุกช่วง", gn = DB.groups[g][1].split(" (")[0];
  const aL = (r) => { const a = DB.accounts[r.ai]; return `${a.bank} ${a.acc} ${a.name}`; }, cL = (r) => { const c = DB.cps[r.ci]; return c[0] ? `${c[2] || ""} ${c[0]} ${c[1] || ""}`.trim() : c[1] || gn; };
  xtMount(host, { id: "yrDet", title: `รายการย่อย · ${gn} · ${pl}`, rows, noBar: true, lims: [50, 0], xl: ["เงินออกจากบัญชีรับบริจาคไปกลุ่ม " + gn, pl], sort0: [[3, -1]],
    note: (YRA ? "เงินออกจากบัญชี " + yrAccL(YRA) : "เงินออกจาก 3 บัญชีรับบริจาค") + "ไปกลุ่มนี้ ตาม statement ของบัญชีรับบริจาค (ยอดโอนตรง ; คู่ถอน-ฝากเงินสดที่จับคู่ได้นับเป็นผู้ฝาก) · 1 แถว = 1 คู่ ผู้โอน → ผู้รับ · กดแถว = หน้าวิเคราะห์เส้นเงินของคู่นั้นในช่วงเดียวกัน · ปุ่มเส้นทางบนหัวตาราง = ทั้งกลุ่ม",
    cols: [["#", () => 0, "n"], ["ผู้โอน", aL, "t", (r) => labAcc(aL(r))], ["ผู้รับ", cL, "t", (r) => labAcc(cL(r))], ["ยอดเงิน (บาท)", (r) => r.v, "a", (r) => `<b class="amt-out">${fmt(r.v)}</b>`], ["ครั้ง", (r) => r.n, "a", (r) => fmt0(r.n)],
      ["ช่วงวันที่", (r) => r.a, "d", (r) => (r.a === r.b ? dTh(r.a) : `${dTh(r.a)} – ${dTh(r.b)}`)], ["", () => "", "x", () => `<span class="gchev">${IC("route", 15)}</span>`]],
    sum: (R) => `รวม ${M(R.reduce((t, r) => t + r.v, 0))}`,
    post: ibx("route", `วิเคราะห์เส้นเงินทั้งกลุ่ม ${gn} (${pl})`, `data-yrgo="${k}" data-yrg="${g}"`) + ibx("x", "ปิดรายการย่อย", 'data-yrgx="1"'),
    rowAttr: () => 'class="click" title="วิเคราะห์เส้นเงินคู่นี้"', onRow: (r) => yrGoPair(k, r.ai, r.ci) });
  if (!host._yl) { host._yl = 1; host.addEventListener("click", (e) => { const gb = e.target.closest("[data-yrgo]"); if (gb) { e.stopPropagation(); return yrGo(gb.dataset.yrgo, gb.dataset.yrg); }
    if (e.target.closest("[data-yrgx]")) { e.stopPropagation(); YRG = ""; yrSync(); } }); }
  if (scroll) { const t = host.getBoundingClientRect().top; if (t > innerHeight - 160 || t < 60) setTimeout(() => window.scrollTo({ top: host.getBoundingClientRect().top + scrollY - 76, behavior: "smooth" }), 30); }
}
const yrKey = (r) => (r[0] ? String(r[0]) + (r[1] ? (r[1].includes("ก่อน") ? "b" : "a") : "") : /ก่อน/.test(r[1]) ? "pb" : /หลัง/.test(r[1]) ? "pa" : "all");
const yrLab = (r) => (r[0] ? `${r[0]}${r[1] ? (r[1].includes("ก่อน") ? " ก่อนตั้ง" : " หลังตั้ง") : ""}` : /ก่อน/.test(r[1]) ? "ก่อนตั้งมูลนิธิ" : /หลัง/.test(r[1]) ? "หลังตั้งมูลนิธิ" : "รวมทุกช่วง");
const yrIn = (k, rk) => k === "all" || k === rk || (k === "pb" && (rk === "2565b" || (/^\d{4}$/.test(rk) && +rk < 2565))) || (k === "pa" && (rk === "2565a" || (/^\d{4}$/.test(rk) && +rk > 2565)));
function yrPick(k, fromChart) { YRS = YRS === k && k !== "all" ? "all" : k; if (fromChart && YRV !== "y" && !["all", "pb", "pa"].includes(YRS)) YRV = "y"; yrTable(); }
function yrSync() {                                                    // ซ้ายบน = เงินออกไปกลุ่มใดของปี/ช่วงที่เลือก ; กราฟขวา = ไฮไลต์ปีในช่วงที่เลือก
  const k = YRS || "all", Y = yrRows(), row = Y.find((r) => yrKey(r) === k) || Y.find((r) => yrKey(r) === "all");
  const el = $("#yrUse"); if (el) { const U = yrUse()[k], ti = DB.groups.findIndex((g) => g[0] === "t1");
    if (!U) el.innerHTML = `<p class="muted" style="padding:14px">ไม่มีรายการเงินออก</p>`;
    else { const L = Object.entries(U.g).map(([g, v]) => [+g, v[0], v[1]]).sort((a, b) => (a[0] === ti) - (b[0] === ti) || b[1] - a[1]), ext = L.filter((x) => x[0] !== ti).reduce((t, x) => t + x[1], 0) || 1;
      el.innerHTML = `<div class="yrd">${L.map(([g, v, n]) => { const c = DB.groups[g][2], intra = g === ti; return `<div class="yrb click${intra ? " intra" : ""}${String(g) === YRG ? " on" : ""}" data-yrsel="${g}" title="ดูรายการย่อยของกลุ่มนี้ (ตารางใต้กล่อง)" style="--c:${c}"><span class="yl">${gTag(c, intra ? (YRA ? "โอนไปบัญชีรับบริจาคอื่น" : "โอนระหว่าง 3 บัญชี") : DB.groups[g][1].split(" (")[0])}</span><span class="yt"><i style="width:${intra ? 0 : Math.max(0.6, (v / ext) * 100).toFixed(1)}%;background:${c}"></i></span><b class="amt-out">${M(v)}</b><small class="muted">${intra ? "ไม่นับ" : ((v / ext) * 100).toFixed(1) + "%"} · ${fmt0(n)} ครั้ง</small><button class="ibx sm" data-yrgo="${k}" data-yrg="${g}" title="วิเคราะห์เส้นเงินไปกลุ่มนี้" aria-label="วิเคราะห์เส้นเงิน">${IC("route", 14)}</button></div>`; }).join("")}</div>`;
      el.onclick = (e) => { const gb = e.target.closest("[data-yrgo]"); if (gb) { e.stopPropagation(); return yrGo(gb.dataset.yrgo, gb.dataset.yrg); }
        const sb = e.target.closest("[data-yrsel]"); if (sb) { YRG = YRG === sb.dataset.yrsel ? "" : sb.dataset.yrsel; el.querySelectorAll("[data-yrsel]").forEach((x) => x.classList.toggle("on", x.dataset.yrsel === YRG)); yrDet(true); } }; }
    const sub = $("#yrUseS"), ex = U ? Object.entries(U.g).filter(([g]) => +g !== ti).reduce((t, [, v]) => t + v[0], 0) : 0;
    if (sub) sub.innerHTML = `${row ? yrLab(row) : "รวมทุกช่วง"} · ${M(ex)}${k !== "all" ? ` <button class="ibx sm" data-yrall="1" title="กลับค่าเริ่มต้น (รวมทุกช่วง)" aria-label="รวมทุกช่วง">${IC("reset", 14)}</button>` : ""}`;
    const hb = $("#yrUseH"); if (hb) hb.onclick = (e) => { if (e.target.closest("[data-yrall]")) yrPick("all"); }; }
  if (CH.year) { const yl = YRV === "p" ? Y.filter((r) => !r[0] && /ก่อน|หลัง/.test(r[1])) : Y.filter((r) => r[0]), on = (r) => yrIn(k, yrKey(r)), D = CH.year.data, re = YRCR.length !== yl.length || YRCR.some((r, i) => r !== yl[i]);
    YRCR = yl; D.labels = yl.map(yrLab); D.datasets[0].data = yl.map((r) => r[2] / 1e6); D.datasets[1].data = yl.map((r) => r[4] / 1e6);
    D.datasets[0].backgroundColor = yl.map((r) => (on(r) ? "#FFD403" : "rgba(255,212,3,.22)"));
    D.datasets[1].backgroundColor = yl.map((r) => (on(r) ? "#00264D" : "rgba(0,38,77,.18)")); CH.year.stop(); CH.year.update("none"); void re;
    const ct = $("#yrChT"); if (ct) ct.textContent = YRV === "p" ? "ก่อน / หลังตั้งมูลนิธิ" : "รายปี";
    const ca = $("#yrChA"); if (ca) ca.textContent = (YRA ? yrAccL(YRA) : "รวม 3 บัญชี") + " (ล้านบาท)"; }
  yrDet();
}
function yrTable() {
  const el = $("#yrBox"); if (!el) return; const Y = yrRows(); if (!Y.length) { el.innerHTML = ""; return; }
  if (!YRS || !Y.some((r) => yrKey(r) === YRS)) YRS = "all";
  const YA = Object.keys(DB.over.yearly_acc || {}), aSel = YA.length ? `<select id="yrA" class="yrsel" title="เลือกบัญชีรับบริจาค">${[["", "รวม 3 บัญชี"]].concat(YA.map((k) => [k, yrAccL(k)])).map(([k, l]) => `<option value="${k}"${k === YRA ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>` : "";
  const rows = YRV === "y" ? Y.filter((r) => !r[0] && !/ก่อน|หลัง/.test(r[1])).concat(Y.filter((r) => r[0])) : Y.filter((r) => !r[0]);
  const tr = (r) => { const k = yrKey(r), on = YRS === k, tot = !r[0];
    return `<tr class="click${on ? " on" : ""}${tot ? " yrtot" : ""}" data-yr="${k}"><td><b>${yrLab(r)}</b></td><td class="n">${fmt0(r[3])}</td><td class="n amt-in">${M(r[2])}</td><td class="n">${fmt0(r[5])}</td><td class="n amt-out">${M(r[4])}</td><td class="n">${M(r[2] - r[4])}</td><td class="n"><b>${M(r[6])}</b></td><td class="yrgo"><button class="ibx sm" data-yrgo="${k}" title="ดูเส้นเงินของปี / ช่วงนี้ (หน้าเส้นเงิน)" aria-label="ดูเส้นเงิน">${IC("route", 15)}</button></td></tr>`; };
  el.innerHTML = `<h2>${IC("chart")} สรุปรายปี ${YRA ? "บัญชีรับบริจาค" : "3 บัญชีรับบริจาค"} <small>${YRA ? esc(yrAccL(YRA)) : "เงินเข้า – ออก – คงเหลือ"}</small> ${infoI("ตัวเลข = ไฟล์สรุปรายปี 3 บัญชีรับบริจาค (รวม 3 บัญชี = รวมเงินโอนระหว่าง 3 บัญชี ; เลือกบัญชีเดียวที่เมนูด้านขวา = ตัวเลขของบัญชีนั้น) · คงเหลือสิ้นงวด = ผลรวมยอดคงเหลือของบัญชีที่มีรายการแล้ว · ปี 2565 แยกที่ 25 มิ.ย. 2565 · กดแถวหรือแท่งกราฟ = ด้านบนซ้ายแสดงเงินออกของปี / ช่วงนั้นไปกลุ่มใด และกราฟขวาไฮไลต์ตาม · กดแถวเดิมซ้ำ / แถวรวมทุกช่วง / ปุ่มกลับค่าเริ่มต้น = รวมทุกช่วง · ปุ่มเส้นทาง = เปิดหน้าเส้นเงินของปี / ช่วงนั้น")}<span class="ibxs hx">${ibx("xls", "Excel ตารางสรุปรายปี (ทุกปี / ทุกช่วง ยอดเต็ม)", 'data-yrxl="1"')}${window.yrPresent ? ibx("play", "นำเสนอเต็มจอ (สรุปรายปี 3 บัญชีรับบริจาค)", 'data-yrpres="1"') : ""}${aSel}<span class="seg">${[["y", "รายปี"], ["p", "ก่อน / หลังตั้งมูลนิธิ"]].map(([k, l]) => `<button data-yrv="${k}" class="${YRV === k ? "on" : ""}">${l}</button>`).join("")}</span></span></h2>
    <div class="tblwrap" data-noxbar="1"><table class="yrt"><tr><th>ปี / ช่วง</th><th class="n">ครั้งเข้า</th><th class="n">เงินเข้า</th><th class="n">ครั้งออก</th><th class="n">เงินออก</th><th class="n">สุทธิ</th><th class="n">คงเหลือสิ้นงวด</th><th></th></tr>${rows.map(tr).join("")}</table></div>`;
  el.onchange = (e) => { if (e.target.id === "yrA") { e.stopPropagation(); YRA = e.target.value; YRG = ""; yrTable(); } };
  el.onclick = (e) => { const gb = e.target.closest("[data-yrgo]"); if (gb) { e.stopPropagation(); return yrGo(gb.dataset.yrgo, gb.dataset.yrg); }
    if (e.target.closest("[data-yrxl]")) { e.stopPropagation(); const Y2 = yrRows();
      const R = [["ปี / ช่วง", "ครั้งเข้า", "เงินเข้า (บาท)", "ครั้งออก", "เงินออก (บาท)", "สุทธิ (บาท)", "คงเหลือสิ้นงวด (บาท)"]].concat(Y2.map((r) => [String(yrLab(r)).replace(/<[^>]+>/g, ""), r[3], r[2], r[5], r[4], r[2] - r[4], r[6]]));
      return download2(fName(["สรุปรายปี บัญชีรับบริจาค", YRA ? yrAccL(YRA) : "รวมทุกบัญชี"], "xlsx", ""), xlsxBook([{ name: "สรุปรายปี", rows: R, widths: [26, 11, 18, 11, 18, 18, 20] }])); }
    if (e.target.closest("[data-yrpres]")) { e.stopPropagation(); return window.yrPresent && window.yrPresent(); }
    const v = e.target.closest("[data-yrv]"); if (v) { e.stopPropagation(); YRV = v.dataset.yrv; if (YRV === "p" && !["all", "pb", "pa"].includes(YRS)) YRS = "all"; return yrTable(); }
    const t = e.target.closest("tr[data-yr]"); if (t) { e.stopPropagation(); yrPick(t.dataset.yr);
      const u = $("#yrUse"); if (u && u.getBoundingClientRect().top < 60) setTimeout(() => $("#yrUseH").scrollIntoView({ behavior: "smooth", block: "start" }), 30); } };
  yrSync();
}
/* ---------- คดี / ข้อหา / ข้อต่อสู้ / งาน (กล่องไอคอน กดดูรายละเอียด) ---------- */
const acts2 = (sec, id) => `<div class="acts in"><button onclick="editItem('${sec}','${id}')">แก้ไข</button></div>`;
const icFor = (t) => (/มูลนิธิ|บริษัท|นิติบุคคล/.test(t) ? "build" : /บัญชี|ธนาคาร/.test(t) ? "bank" : /วัน|ช่วง|เวลา|ลำดับ/.test(t) ? "cal" : /ผู้ต้องหา|บุคคล|กรรมการ|ผู้เสียหาย|ผู้บริจาค/.test(t) ? "users" : /ข้อหา|กฎหมาย|มาตรา|ศาล|หมาย/.test(t) ? "scale" : /เงิน|ยอด|บริจาค|ทรัพย์/.test(t) ? "coin" : /หน่วย|สอบสวน|ตำรวจ/.test(t) ? "shield" : "doc");
const stDot = (s) => `<span class="dot" style="background:${SMP ? smTxt(s) : /ค้าง|ต้อง|รอ|ยัง/.test(s || "") ? "var(--red)" : /เสร็จ|มีหลักฐาน|แล้ว/.test(s || "") ? "var(--green)" : s ? "#E0A800" : "#B8C2CF"}"></span>`;
const sico = (ic, cls) => `<span class="ico s ${cls || ""}">${IC(ic, 18)}</span>`;
let EVY = "", CHV = -1, DFF = "", WKF = "todo", CHF = "";
/* ลำดับเหตุการณ์ รุ่น 19 พ.ย. 69 (ผู้ใช้สั่ง "ภาพรวมคร่าว ๆ ตั้งแต่เริ่มก่อตั้งจนดำเนินคดี ใคร ข้อหาอะไร"):
   แถบ 4 ช่วง (เริ่มรับบริจาค → จดทะเบียน/ดำเนินงาน → ตรวจสอบ → ดำเนินคดี) + เส้นเวลาแยกช่วง + ปลายทาง "ใครถูกดำเนินคดี ข้อหาอะไร" */
function susPic(title) {
  const ph = {}; imgBy((i) => i.cat === "บุคคล").forEach((i) => (ph[nk(i.key)] = i));
  const k = nk(String(title).split("(")[0]); if (ph[k]) return ph[k];
  const f = Object.keys(ph).find((n) => n.length >= 6 && k.length >= 6 && (k.includes(n) || n.includes(k))); return f ? ph[f] : null;
}
const CHG3 = [["F", "ฉ้อโกงประชาชน", /ฉ้อโกง/, "#B3261E"], ["C", "พ.ร.บ.คอมพิวเตอร์", /คอมพิวเตอร์|ข้อมูล(อัน)?เป็นเท็จ/, "#1565C0"], ["M", "ฟอกเงิน", /ฟอกเงิน/, "#6A1B9A"]];
function casePhases() {                                                 // 4 ช่วงของคดี — ใช้ทั้งหน้าลำดับเหตุการณ์และแถบย่อหน้าแรก (H4 6 ธ.ค. 69)
  const ev = [...C.events].sort((a, b) => String(a.date).localeCompare(String(b.date))), find = (rx, from) => (ev.find((e) => rx.test(e.title) && (!from || e.date >= from)) || {}).date;
  const d2 = find(/จดทะเบียนมูลนิธิ/) || DB.cut || "2022-06-25", d4 = find(/หมายจับ|จับกุม|แจ้งข้อ/, d2) || "9999", d3 = find(/ชี้แจง|รับเรื่อง|แถลง|ร้องเรียน|ข่าว/, d2) || d4;
  const PH = [["เริ่มรับบริจาค", "ก่อนจดทะเบียนมูลนิธิ — รับเงินผ่านบัญชีส่วนตัว", "#00264D", "coin", "", d2], ["จดทะเบียน / ดำเนินงานมูลนิธิ", "จดทะเบียนและรับบริจาคในนามมูลนิธิ", "#1E6FD9", "home", d2, d3 < d4 ? d3 : d4],
    ["ตรวจสอบ", "ข้อสงสัยในสื่อ ร้องเรียน สืบสวน", "#C98A00", "search", d3 < d4 ? d3 : d4, d4], ["ดำเนินคดี", "หมายจับ จับกุม ตรวจค้น สอบพยาน แจ้งข้อกล่าวหา สรุปสำนวน", "#B3261E", "scale", d4, "9999"]]
    .map(([t, s, c, ic, a, b]) => ({ t, s, c, ic, ev: ev.filter((e) => (!a || e.date >= a) && e.date < b) })).filter((p) => p.ev.length);
  return { ev, PH };
}
const phRng = (p) => { const a = p.ev[0].date, b = p.ev[p.ev.length - 1].date; return a === b ? dTh(a) : `${dTh(a)} – ${dTh(b)}`; };
function pCase() {
  const { ev, PH } = casePhases();
  const SUS = tsSus(), sheet = (t) => { const k = nk(String(t).split("(")[0]).slice(0, 6); return SUS.find((r) => nk(r.name).replace(/^สาว/, "").slice(0, 6) === k || nk(r.name).includes(k)); };
  const heads = (s) => String(s.detail || "").split(" / ").map((x) => x.split(" — ")[0]).join(" | ");   // อ่านเฉพาะหัวข้อหา ไม่อ่านหมายเหตุหลัง " — "
  const P = C.charges.map((s) => ({ s, cs: CHG3.filter(([, , rx]) => rx.test(heads(s))), img: susPic(s.title), sh: sheet(s.title) }));
  const SA = (DB.inv && DB.inv.sus_all) || [], k8 = (t) => nk(String(t).split("(")[0]).replace(/^สาว/, "").slice(0, 8);   // ลำดับผู้ต้องหาตามทะเบียน (ห้ามใช้ลำดับในรายการ) + ผู้ต้องหาที่มาจากชีต (14 ธ.ค. 69)
  P.forEach((p, i) => { const o = SA.find((x) => k8(x.name) === k8(p.s.title)); p.no = o ? o.no : i + 1; });
  if (SA.length && typeof invSusX === "function") invSusX().forEach((o) => { if (!P.some((p) => p.no === o.no)) P.push({ no: o.no, jx: o.no, org: o.org, s: { title: o.name, extra1: invSusPos(o), status: o.st || "", detail: "" }, cs: CHG3.filter(([k]) => String(o.charges || "").includes(k)), img: o.org ? null : susPic(o.name), sh: null }); });
  P.sort((a, b) => a.no - b.no);
  const rng = phRng;
  $("#main").innerHTML = `<div class="ahd"><h2>${IC("cal")} ลำดับเหตุการณ์ <small>${ev.length} เหตุการณ์ · ${P.length} ผู้ต้องหา</small></h2>${addBtn("events")}</div>
  ${PH.map((p, i) => `<section class="tlp" id="ph${i}" style="--c:${p.c}"><header><span class="tl4n">${i + 1}</span><div><b>${p.t}</b><small>${p.s} · ${rng(p)}</small></div></header>
    <div class="tlv">${p.ev.map((e) => `<div class="tle"><span class="tld">${dTh(e.date)}</span><div class="tlb"><b>${esc(e.title)}</b>${e.detail ? `<p>${esc(e.detail)}</p>` : ""}${acts2("events", e.id)}</div></div>`).join("")}</div></section>`).join("")}
  <section class="tlp fin" id="phSus" style="--c:#6A1B9A"><header><span class="tl4n">${IC("scale", 15)}</span><div><b>ใครถูกดำเนินคดี ข้อหาอะไร</b><small>${CHG3.map(([k, l, , c]) => `<span class="cc3" style="--k:${c}">${l} ${P.filter((p) => p.cs.some((x) => x[0] === k)).length} ราย</span>`).join(" ")}</small></div></header>
    <div class="susg">${P.map((p, i) => `<button class="susc" data-gosus="${i}"${p.jx ? ` data-jxs="${p.jx}"` : ""}>${p.img ? `<span class="pf">${thumbEl(p.img)}</span>` : `<span class="pf ph">${IC(p.org ? "build" : "user", 28)}</span>`}<div class="susb"><small>ผู้ต้องหาที่ ${p.no} · ${esc(p.s.extra1 || "")}</small><b>${esc(p.s.title)}</b>
      <span class="cc3s">${p.cs.map(([, l, , c]) => `<span class="cc3" style="--k:${c}">${l}</span>`).join("")}${p.jx && !p.cs.length ? `<span class="badge">ยังไม่ระบุข้อหาในชีต</span>` : ""}</span><small class="muted">${esc(p.s.status || "")}${p.sh && p.sh.date ? ` · นัดแจ้งข้อหา ${esc(p.sh.date)}${p.sh.st && !/มาพบแล้ว|ออกหมาย/.test(p.s.status || "") ? " (" + esc(p.sh.st) + ")" : ""}` : ""}</small></div></button>`).join("")}</div>
    <p class="muted" style="font-size:.8rem;margin:6px 0 0">ข้อหาและสถานะตามข้อมูลในเว็บ (ตามข่าว / มติ) และแท็บคุมหมายเรียกผู้ต้องหา — รายละเอียดข้อหารายข้อ ดูที่ สรุปทางการ › ผู้ต้องหาและข้อหา</p></section>`;   // ตัด "ข้อมูลคดีโดยย่อ" (ซ้ำกับ timeline) + ภาพข่าว ออก (ผู้ใช้สั่ง 20 พ.ย. 69)
  const m = $("#main");
  m.onclick = (e) => { const a = e.target.closest("a.tl4c"); if (a) { e.preventDefault(); const t = $(a.getAttribute("href")); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const s = e.target.closest("[data-gosus]"); if (s && s.dataset.jxs && window.invSusModal) return invSusModal(s.dataset.jxs); if (s) { BRV = "chg"; go("brief"); } };
}
const fSel = (attr, cur, allLab, opts) => `<select class="pill fsel ${cur !== "" && cur != null ? "on" : ""}" ${attr}><option value="">${esc(allLab)}</option>${opts.map(([v, l]) => `<option value="${esc(v)}"${String(cur) === String(v) ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
const fSearch = (id, val, ph) => `<label class="sbox">${IC("search", 16)}<input type="search" id="${id}" value="${esc(val)}" placeholder="${ph}"></label>`;
const fClr = (attr, on) => (on ? `<button class="ibx" title="ล้างตัวกรอง" aria-label="ล้างตัวกรอง" ${attr}>${IC("fx", 16)}</button>` : "");
function pCharges(el) {
  // ผู้ต้องหาและข้อหา: หมวดข้อหา (กดกรอง) + ตารางใครถูกแจ้งข้อหาใด + การ์ดรายบุคคล (ผู้สั่งงาน 17 พ.ย. 69)
  const CATS = [["fraud", "ฉ้อโกงประชาชน", /ฉ้อโกง/, "scale", "#B3261E"], ["com", "พ.ร.บ.คอมพิวเตอร์", /คอมพิวเตอร์|ข้อมูล(อัน)?เป็นเท็จ/, "doc", "#1565C0"], ["aml", "ฟอกเงิน", /ฟอกเงิน/, "coin", "#6A1B9A"]];
  const ph = {}; imgBy((i) => i.cat === "บุคคล").forEach((i) => (ph[nk(i.key)] = i));
  const pic = (s) => { const k = nk(String(s.title).split("(")[0]); if (ph[k]) return ph[k]; const f = Object.keys(ph).find((n) => n.length >= 6 && k.length >= 6 && (k.includes(n) || n.includes(k))); return f ? ph[f] : null; };
  const SUS = tsSus();
  const sheet = (s) => { const k = nk(String(s.title).split("(")[0]).slice(0, 6); return SUS.find((r) => nk(r.name).replace(/^สาว/, "").slice(0, 6) === k || nk(r.name).includes(k)); };
  const P = C.charges.map((s, i) => {
    const parts = String(s.detail || "").split(" / ").map((x) => x.trim()).filter(Boolean);
    const cats = new Set(), other = [];
    parts.forEach((x) => { const head = x.split(" — ")[0]; let hit = false; CATS.forEach(([k, , rx]) => { if (rx.test(head)) { cats.add(k); hit = true; } }); if (!hit) other.push(head); });
    return { s, i, parts, cats, other, img: pic(s), sh: sheet(s) };
  });
  // การ์ดสรุป = ชุดข้อหาของแต่ละคน (ครบทุกข้อหา / ฟอกเงินอย่างเดียว / …) — 1 คนอยู่การ์ดเดียว ผลรวมการ์ด = จำนวนผู้ต้องหา
  const cKey = (p) => CATS.filter((c) => p.cats.has(c[0])).map((c) => c[0]).join("+") || "none";
  const COMBO = []; P.forEach((p) => { const k = cKey(p); let c = COMBO.find((x) => x.k === k); if (!c) COMBO.push((c = { k, n: 0 })); c.n++; });
  COMBO.sort((a, b) => (a.k === "none") - (b.k === "none") || b.k.split("+").length - a.k.split("+").length || b.n - a.n);
  const cNames = (k) => (k === "none" ? [] : k.split("+").map((x) => CATS.find((c) => c[0] === x)[1]));
  const cLab = (k) => { const nm = cNames(k); return !nm.length ? "ข้อหาอื่น" : nm.length === CATS.length ? "ครบทุกข้อหา" : nm.length === 1 ? nm[0] + " อย่างเดียว" : nm.join(" + "); };
  const sel = COMBO.some((c) => c.k === CHF) ? CHF : "";
  const show = P.filter((p) => !sel || cKey(p) === sel);
  const tile = (c) => { const ks = c.k === "none" ? [] : c.k.split("+"), one = ks.length === 1 ? CATS.find((x) => x[0] === ks[0]) : null;
    return `<button class="tile ${sel === c.k ? "on" : ""}" data-cf="${c.k}"><span class="ico" style="background:${one ? one[4] : "var(--navy)"};color:#fff">${IC(one ? one[3] : "scale")}</span><span class="v">${c.n}<small> ราย</small></span><span class="l">${esc(cLab(c.k))}</span>${ks.length > 1 ? `<span class="s">${esc(cNames(c.k).join(" + "))}</span>` : ""}</button>`; };
  const tick = (on, col) => (on ? `<span class="ck" style="background:${col}">${IC("check", 15)}</span>` : `<span class="ck no">–</span>`);
  const stat = (p) => { const st = p.s.status || ""; const sh = p.sh; return `${st ? badge(st) : ""}${p.nch ? ` <span class="badge">ยังไม่ระบุข้อหาในชีต</span>` : ""}${sh && sh.issue ? ` <span class="badge y">${IC("cal", 12)} ${esc(sh.issue.replace(/\s+/g, " ").replace(/^แจ้งข้อกล่าวหา\s*/, "นัดแจ้งข้อกล่าวหา "))} ${esc(sh.date)}${sh.time ? " " + esc(sh.time) : ""}${sh.st && !st.includes(sh.st) && !(/ออกแล้ว/.test(sh.st) && /ออกหมาย/.test(st)) ? " · " + esc(sh.st) : ""}</span>` : ""}`; };
  const m = el || $("#main");
  const T1IN = new Map();                                              // รับเงินบริจาคโดยตรง (จากสรุปทางการ) รวมไว้ในตารางนี้แทนตารางซ้ำ (ผู้ใช้สั่ง 20 พ.ย. 69)
  if (DB.formal && DB.formal.suspects && typeof chgOf === "function") Object.values(DB.formal.suspects).forEach((fs) => { const c = chgOf(fs.name); if (c) T1IN.set(c.id, fs.in_t1 || 0); });
  const SKEY = new Map();                                              // ข้อหา (id) -> รหัสผู้ต้องหาในสรุปทางการ : กดแถว = เปิดพฤติการณ์รายคนใต้ตาราง (รวม 2 บท ; ผู้ใช้สั่ง 20 พ.ย. 69)
  if (el && DB.formal && DB.formal.suspects && typeof chgOf === "function") Object.entries(DB.formal.suspects).forEach(([k, fs]) => { const c = chgOf(fs.name); if (c) SKEY.set(c.id, k); });
  // ทะเบียนผู้ต้องหา ฝ่ายสอบสวน (DB.inv ; 9 ธ.ค. 69): ลำดับ + พงส. + ผู้ต้องหานิติบุคคล (ไม่มีข้อหาแยกในชีต) ; เรียงตามลำดับในทะเบียน
  const INV = (DB.inv && DB.inv.sus_all) || [], invOf = (p) => { const k = SKEY.get(p.s.id); return INV.find((o) => (k && o.key === k) || (!o.key && p.jx === o.no)) || INV.find((o) => nk(o.name).slice(0, 8) === nk(String(p.s.title).split("(")[0]).slice(0, 8)) || null; };
  if (INV.length && typeof invSusX === "function") invSusX().forEach((o) => { if (!P.some((p) => nk(String(p.s.title).split("(")[0]).slice(0, 8) === nk(o.name).slice(0, 8))) P.push({ s: { id: "jx" + o.no, title: o.name, extra1: invSusPos(o), status: o.st || "ผู้ต้องหา (ทะเบียนฝ่ายสอบสวน)", detail: "" }, i: -1, jx: o.no, org: o.org, nch: !o.charges && !o.org, parts: [], cats: new Set(CATS.filter((c, i) => String(o.charges || "").includes("FCM"[i])).map((c) => c[0])), other: [], img: o.org ? null : pic({ title: o.name }), sh: null }); });
  const noOf = (p) => { const o = invOf(p); return o ? o.no : 99; };
  if (INV.length) { P.sort((a, b) => noOf(a) - noOf(b)); show.splice(0, show.length, ...P.filter((p) => !sel || cKey(p) === sel)); }
  const ab = addBtn("charges");                                         // ฝังในสรุปทางการ (el) = ไม่ซ้ำหัวข้อกับหัวบท (ผู้ใช้แจ้ง 20 พ.ย. 69 "หัวข้อหลักและย่อยดูซ้ำกัน")
  m.innerHTML = `${el ? (ab ? `<div class="frow" style="justify-content:flex-end;margin:-4px 0 6px">${ab}</div>` : "") : `<h2>${IC("scale")} ผู้ต้องหาและข้อหา <small>${P.length} ราย</small> ${ab}</h2>`}
  <h2>${IC("list")} ใครถูกแจ้ง / ถูกเสนอข้อหาใด <small>${show.length} ราย${sel ? " · " + esc(cLab(sel)) : ""}</small></h2>
  <div class="tblwrap"><table class="cmx"><tr>${INV.length ? `<th class="n">ลำดับ</th>` : ""}<th class="ptc" data-nos="1"></th><th>ผู้ต้องหา</th><th>บทบาท</th>${CATS.map(([, l]) => `<th class="c">${esc(l)}</th>`).join("")}${T1IN.size ? `<th class="n">รับเงินบริจาคโดยตรง</th>` : ""}<th>สถานะ</th>${SKEY.size ? `<th data-nos="1"></th>` : ""}</tr>
    ${show.map((p) => `<tr class="click${SKEY.get(p.s.id) && SKEY.get(p.s.id) === BRS ? " on" : ""}" data-c="${p.i}" data-sk="${SKEY.get(p.s.id) || ""}"${p.jx ? ` data-jx="${p.jx}"` : ""} style="--c:${SCOL[SKEY.get(p.s.id)] || "var(--navy)"}">${INV.length ? `<td class="n"><b>${noOf(p) < 99 ? noOf(p) : "–"}</b></td>` : ""}<td class="ptc">${p.img ? thumbEl(p.img, "tph") : `<span class="tph">${IC(p.org ? "build" : "user", 22)}</span>`}</td><td><b>${esc(p.s.title)}</b></td><td>${esc(p.s.extra1)}</td>${CATS.map(([k, , , , col]) => `<td class="c">${tick(p.cats.has(k), col)}</td>`).join("")}${T1IN.size ? `<td class="n"><b>${T1IN.has(p.s.id) ? M(T1IN.get(p.s.id)) : "–"}</b></td>` : ""}<td>${stat(p)}${INV.length && invOf(p) && invOf(p).off ? `<br><small class="muted">พงส. ${esc(invOf(p).off)}</small>` : ""}</td>${SKEY.size ? `<td class="gchev">${IC("next", 16)}</td>` : ""}</tr>`).join("")}
  </table></div>
`;
  m.onclick = (e) => {
    const b = e.target.closest("[data-cf],[data-c],.back"); if (!b) return;
    if (b.dataset.cf != null) { CHF = b.dataset.cf === sel ? "" : b.dataset.cf; render(); return; }
    if (b.dataset.c != null) {
      if (b.dataset.jx && typeof invSusModal === "function") return invSusModal(b.dataset.jx);
      if (b.dataset.sk) { BRS = BRS === b.dataset.sk ? "" : b.dataset.sk; SUSC = BRS ? 1 : 0; render(); if (window.subPanel) subPanel(); return; }
      const p = P[+b.dataset.c];
      openModal(`<div class="prof">${p.img ? `<span class="pf">${thumbEl(p.img)}</span>` : `<span class="pf ph">${IC("user", 44)}</span>`}<div><h3>${esc(p.s.title)}</h3><div class="muted">${esc(p.s.extra1)}</div><div style="margin-top:6px">${stat(p)}</div></div></div>
        <h3 style="margin-top:14px">${IC("scale", 18)} ข้อหา ${p.parts.length} ข้อ</h3>${p.parts.map((c, k) => `<div class="item" style="margin-top:8px"><span class="num">${k + 1}</span><div><p style="color:var(--ink)">${esc(c)}</p></div></div>`).join("")}
        <div class="modal-foot">${document.body.classList.contains("edit") ? `<button class="btn o" onclick="closeModal();editItem('charges','${p.s.id}')">แก้ไข</button>` : ""}<button class="btn" onclick="closeModal()">ปิด</button></div>`);
    }
  };
}
/* ข้อต่อสู้ รุ่น 19 พ.ย. 69 (ผู้ใช้สั่ง "ให้ดูดี ธีมเดียวกัน ดูง่ายกว่านี้"): การ์ดสถานะ 3 กลุ่ม (กดกรอง) + ค้นหา + เลือกผู้กล่าวอ้าง + การ์ดรายประเด็น ข้ออ้าง → ต้องพิสูจน์ → หลักฐานที่มี */
const DFB = { ok: ["มีหลักฐานแล้ว", smc("grn", "#1B7A4A"), "check"], wait: ["รอข้อมูล / เอกสาร", smc("yel", "#C98A00"), "clock"], todo: ["ต้องทำต่อ", smc("red", "#B3261E"), "warn"] };
const dfB = (s) => (/มีหลักฐาน|เสร็จ|ครบ|ยืนยัน/.test(s || "") ? "ok" : /ต้องทำ|ยังไม่|ค้าง/.test(s || "") ? "todo" : "wait");
let DFS = { b: "", w: "", q: "" };
function pDef() {
  const D = C.defences, who = [...new Set(D.map((s) => s.extra1).filter(Boolean))], q = DFS.q.trim().toLowerCase();
  const show = D.filter((s) => (!DFS.b || dfB(s.status) === DFS.b) && (!DFS.w || s.extra1 === DFS.w) && (!q || `${s.title} ${s.detail} ${s.extra1} ${s.extra2} ${s.status}`.toLowerCase().includes(q)));
  const n = (b) => D.filter((s) => dfB(s.status) === b).length;
  $("#main").innerHTML = `<div class="ahd"><h2>${IC("shield")} ข้อต่อสู้ที่ต้องพิสูจน์ทราบ <small>${show.length} / ${D.length} ประเด็น</small></h2>${addBtn("defences")}</div>
  <div class="acards df3"><button class="acard tot ${!DFS.b ? "on" : ""}" data-dfb=""><span class="aic">${IC("shield", 24)}</span><span class="acv">${D.length}</span><span class="acl">ประเด็นข้อต่อสู้ทั้งหมด</span><span class="acs">ผู้กล่าวอ้าง ${who.length} กลุ่ม</span>
      <span class="abar dfbar">${Object.keys(DFB).map((b) => `<i style="width:${(n(b) / (D.length || 1) * 100).toFixed(1)}%;background:${DFB[b][1]}"></i>`).join("")}</span></button>
    ${Object.entries(DFB).map(([b, [l, c, ic]]) => `<button class="acard ${DFS.b === b ? "on" : ""}" data-dfb="${b}" style="--c:${c}"><span class="aic">${IC(ic, 24)}</span><span class="acv">${n(b)}</span><span class="acl">${l}</span><span class="acs">${(n(b) / (D.length || 1) * 100).toFixed(0)}% ของประเด็นทั้งหมด</span><span class="abar"><i style="width:${(n(b) / (D.length || 1) * 100).toFixed(1)}%"></i></span></button>`).join("")}</div>
  <div class="card fcard"><div class="fline">${fSearch("dfQ", DFS.q, "ค้นหาข้อต่อสู้ / หลักฐาน")}${fSel('id="dfW"', DFS.w, "ผู้กล่าวอ้างทุกคน", who.map((w) => [w, `${w} · ${D.filter((s) => s.extra1 === w).length}`]))}${fClr('data-dfclr="1"', DFS.b || DFS.w || DFS.q)}</div></div>
  <div class="dfgrid">${show.map((s) => { const b = dfB(s.status), [bl, bc, bi] = DFB[b], no = D.indexOf(s) + 1;
    return `<article class="dfc" style="--c:${bc}"><header><span class="dfn">${no}</span><div class="dft"><small>ข้ออ้าง</small><b>“${esc(s.title)}”</b></div></header>
      <div class="dfm"><span class="dfw">${IC("user", 13)} ${esc(s.extra1 || "-")}</span><span class="dfs">${IC(bi, 13)} ${esc(s.status || bl)}</span></div>
      <div class="dfb"><div class="dfx prove"><div class="dfh">${IC("search", 15)} ต้องพิสูจน์</div><p>${esc(s.detail || "-")}</p></div>
        <div class="dfx evi"><div class="dfh">${IC("doc", 15)} หลักฐานที่มี</div><p>${esc(s.extra2 || "ยังไม่มี")}</p></div></div>${acts2("defences", s.id)}</article>`; }).join("") || `<p class="muted">ไม่พบประเด็นตามตัวกรอง</p>`}</div>`;
  const m = $("#main"); let tm;
  m.onclick = (e) => { const b = e.target.closest("[data-dfb]"); if (b) { DFS.b = DFS.b === b.dataset.dfb ? "" : b.dataset.dfb; return render(); } if (e.target.closest("[data-dfclr]")) { DFS = { b: "", w: "", q: "" }; render(); } };
  m.onchange = (e) => { if (e.target.id === "dfW") { DFS.w = e.target.value; render(); } };
  m.oninput = (e) => { if (e.target.id !== "dfQ") return; clearTimeout(tm); tm = setTimeout(() => { DFS.q = e.target.value; render(); const x = $("#dfQ"); if (x) { x.focus(); x.setSelectionRange(DFS.q.length, DFS.q.length); } }, 300); };
}

/* ---------- ข้อมูลชุดทำคดี (Google Sheet — อ่านอย่างเดียว) : ไอคอน + ตัวอ่านแท็บ ---------- */
const ICP = {
  dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  car: '<path d="M5 13l1.6-4.6A2 2 0 0 1 8.5 7h7a2 2 0 0 1 1.9 1.4L19 13"/><rect x="3" y="13" width="18" height="5" rx="1.5"/><circle cx="7.5" cy="18.5" r="1.4"/><circle cx="16.5" cy="18.5" r="1.4"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  bank: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.6.2 4.5 2 4.5 4.9"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3-6 7-6s7 2.4 7 6"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
  build: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.5-4M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4"/>',
  warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.5v.01"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5v11M15 9.3c-.6-.9-1.6-1.3-3-1.3-1.7 0-3 .8-3 2s1.2 1.8 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.4"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-3"/>',
  flow: '<circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="12" r="2.2"/><circle cx="5" cy="18" r="2.2"/><path d="M7.2 6.6l9.6 4.6M7.2 17.4l9.6-4.6"/>',
  img: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 18l5.5-5 4 3.5 2.5-2 4 3.5"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
};
const IC = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICP[n] || ""}</svg>`;
const TEAM = () => DB.team || { tabs: {} };
const tsR = (k) => { const t = TEAM().tabs[k] || {}, n = (t.cols || []).length; return (t.rows || []).map((r) => Array.from({ length: Math.max(n, r.length) }, (_, i) => (r[i] == null ? "" : String(r[i]).trim()))); };
const num = (s) => { const v = parseFloat(String(s || "").replace(/[^\d.\-]/g, "")); return isFinite(v) ? v : 0; };
const isNo = (s) => /^\d+$/.test(s || "");
const MO2 = ["มค", "กพ", "มีค", "เมย", "พค", "มิย", "กค", "สค", "กย", "ตค", "พย", "ธค"];
function pDate(s) { // "12 พ.ย.69" / "20 พ.ย. 69" / "12/11/2569" / "31/10/69" -> ค.ศ. yyyy-mm-dd
  s = String(s || "").trim(); let d, mo, y, m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m) { d = +m[1]; mo = +m[2]; y = +m[3]; }
  else { m = s.match(/(\d{1,2})\s*([฀-๿.]+)\s*(\d{2,4})\s*$/); if (!m) return ""; d = +m[1]; mo = MO2.indexOf(m[2].replace(/\./g, "")) + 1; y = +m[3]; }
  if (!mo || mo > 12 || !d || d > 31) return "";
  if (y < 100) y += 2500; if (y > 2400) y -= 543;
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
const isoNow = () => { const d = new Date(), p = (x) => String(x).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
function parseCSV(t) {
  const out = []; let row = [], cur = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cur); cur = ""; }
    else if (ch === "\n") { row.push(cur); out.push(row); row = []; cur = ""; }
    else if (ch !== "\r") cur += ch;
  }
  if (cur || row.length) { row.push(cur); out.push(row); }
  return out;
}
async function teamLive() { // ดึงสดจากชีต (อ่านอย่างเดียว) ทุกแท็บที่ใช้ — เก็บเฉพาะคอลัมน์ที่กำหนด
  const T = TEAM(); if (!T.id) throw new Error("ยังไม่ได้ตั้งค่าชีต");
  const ks = Object.keys(T.tabs);
  const res = await Promise.all(ks.map(async (k) => {                   // แท็บของชีตอื่น (sid ; ชีตบัญชีผู้ต้องหา 6 ธ.ค. 69) ดึงไม่ได้ = คงข้อมูลเดิม ไม่ทำให้ชีตหลักพัง
    try {
      const r = await fetch(`https://docs.google.com/spreadsheets/d/${T.tabs[k].sid || T.id}/export?format=csv&gid=${T.tabs[k].gid}`, { credentials: "omit", cache: "no-store" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const t = await r.text(); if (/^\s*<(!doctype|html)/i.test(t)) throw new Error("ชีตไม่ได้เปิดให้ทุกคนที่มีลิงก์ดูได้");
      return parseCSV(t);
    } catch (e) { if (!T.tabs[k].sid) throw e; T.tabs[k].err = e.message; return null; }
  }));
  ks.forEach((k, i) => { if (!res[i]) return; const c = T.tabs[k].cols; T.tabs[k].err = ""; T.tabs[k].rows = res[i].map((r) => c.map((j) => (r[j] || "").trim())).filter((r) => r.some(Boolean)); });
  T.fetched = isoNow(); T.live = true;
}
const tsStamp = () => { const T = TEAM(); return T.fetched ? `${dTh(T.fetched)} ${T.fetched.slice(11)}${T.live ? " · สด" : ""}` : "ยังไม่มีข้อมูล"; };
const syncBtn = () => { const t = "ดึงข้อมูลล่าสุดจากชีต · อัปเดตล่าสุด " + tsStamp(); return `<button class="ibx" type="button" id="tsSync" title="${esc(t)}" aria-label="${esc(t)}">${IC("sync", 16)}</button>`; };   // ข้อ G9 (6 ธ.ค. 69): ไอคอน ↻ อย่างเดียว เวลาอัปเดตอยู่ในคำอธิบายปุ่ม
function tsClick(b) { if (b.id !== "tsSync") return false; toast("กำลังดึงข้อมูล…"); teamLive().then(() => { toast("อัปเดตแล้ว"); render(); if (window.ntfBadge) ntfBadge(); }).catch((e) => toast("ดึงไม่ได้: " + e.message)); return true; }
const tile = (k, ic, v, l, s) => `<button class="tile" data-v="${k}"><span class="ico">${IC(ic)}</span><span class="v">${v}</span><span class="l">${l}</span>${s ? `<span class="s">${s}</span>` : ""}<span class="go">${IC("next", 16)}</span></button>`;
const backBtn = () => `<button class="back" data-v="">${IC("back", 18)} กลับ</button>`;
const stBadge = (s) => (!s ? "" : `<span class="badge ${SMP ? SMCLS[smKey(s)] : /มาพบแล้ว|ได้แล้ว|เรียบร้อย/.test(s) ? "g" : /ยังไม่/.test(s) ? "r" : /ออกแล้ว|ขอแล้ว|รอ|อยู่ระหว่าง/.test(s) ? "y" : ""}">${esc(s)}</span>`);
const li = (t, sub, a) => `<div class="li"><div class="t"><b>${t}</b>${sub ? `<small>${sub}</small>` : ""}</div>${a ? `<div class="a">${a}</div>` : ""}</div>`;
const accd = (t, a, body, open, cls, c) => `<details class="acc ${cls || ""}${c ? " gf" : ""}"${c ? ` style="--c:${c};--ci:${inkOn(c)}"` : ""}${open ? " open" : ""}><summary><span class="t">${t}</span><span class="a">${a || ""}</span></summary><div class="body">${body}</div></details>`;
const dShow = (s) => { const d = pDate(s); return d ? dTh(d) : esc(s); };
const dRange = (ds) => { const v = ds.filter(Boolean).sort(); return !v.length ? "" : v[0] === v[v.length - 1] ? dTh(v[0]) : `${dTh(v[0])} – ${dTh(v[v.length - 1])}`; };

/* ตัวอ่านแต่ละแท็บ */
function progTasks() {
  const out = [];
  for (const r of tsR("prog")) {
    const [no, date, title, detail, owner, due, prob, note] = r;
    if (no === "ลำดับ") continue;
    if (!no && !date && out.length) { const t = out[out.length - 1]; if (title) t.title += " / " + title; if (detail) t.detail += (t.detail ? "\n" : "") + detail; if (owner && !t.owner) t.owner = owner; if (due && !t.due) t.due = due; if (prob) t.prob += (t.prob ? " ; " : "") + prob; if (note) t.note += (t.note ? " ; " : "") + note; continue; }
    if (!title && !detail) continue;
    out.push({ no, date: pDate(date), title, detail, owner: owner.replace(/\s+/g, " ").replace(/^ชป\.?\s*(\d)/, "ชป.$1"), due, prob, note });
  }
  out.forEach((t) => { t.st = /เรียบร้อย|เสร็จ/.test(t.due) ? "done" : /รอ/.test(t.due) ? "wait" : t.due ? "doing" : "none"; });
  return out;
}
function tsSum() { // แท็บรวมทรัพย์สิน -> [{name, own:[a,b], items:[[ชื่อ, ยอด, เจ้าของ]], tot:[a,b]}]
  const R = tsR("sum"), out = []; let cur = null;
  for (let i = 0; i < R.length; i++) {
    const [a, b, c, d] = R[i], nx = R[i + 1] || [];
    if (a && !b && !c && !d && nx[0] && !nx[1] && nx[2] && !nx[3]) { cur = { name: a, own: [nx[0], nx[2]], items: [], st: [null, null], tot: [0, 0] }; out.push(cur); i++; continue; }
    if (!cur) continue;
    if (!a && !c) { if (b) cur.st[0] = num(b); if (d) cur.st[1] = num(d); continue; }
    if (a) cur.items.push([a, num(b), 0]);
    if (c) cur.items.push([c, num(d), 1]);
  }
  out.forEach((s) => [0, 1].forEach((o) => { s.tot[o] = s.st[o] != null ? s.st[o] : s.items.filter((x) => x[2] === o).reduce((t, x) => t + x[1], 0); }));
  return out;
}
function tsFrz() { // แท็บอายัดทั้งหมด -> หมวด + รายบัญชี
  const out = []; let cur = null, stated = null;
  for (const r of tsR("frz")) {
    const gi = r.findIndex((x) => /ยอดอายัดทั้งสิ้น/.test(x));
    if (gi >= 0) { stated = num(r.slice(gi + 1).find(Boolean)); continue; }
    if (isNo(r[0]) && r[2]) { if (!cur) { cur = { title: "", rows: [] }; out.push(cur); } cur.rows.push({ bank: r[1], acc: r[2], name: r[3], ref: r[4], date: r[5], amt: num(r[6]), note: r[7] || "" }); continue; }
    if (r.filter(Boolean).length === 1 && r[0]) { cur = { title: r[0], rows: [] }; out.push(cur); }
  }
  return { secs: out.filter((s) => s.rows.length), stated };
}
const tsLand = () => tsR("land").filter((r) => r[1] && r[0] !== "ข้อ" && !/^รวม/.test(r[0])).map((r) => ({ no: r[0], own: r[1], deed: r[2], area: r[3], loc: r[4], bld: r[5], date: r[6], from: r[7], price: num(r[8]), mort: r[9], act: r[10] }));
const tsIns = () => tsR("ins").filter((r) => isNo(r[0]) && r[1]).map((r) => ({ pol: r[1], co: r[2], who: r[3], from: r[4], to: r[5], prem: num(r[6]), st: r[7] }));
const tsAcc = () => tsR("acc").filter((r) => isNo(r[0]) && r[1]).map((r) => ({ acc: r[1], name: r[2], bank: r[3], ref: r[4], data: r[5], wd: r[6], note: r[9] }));
const tsSus = () => tsR("sus").filter((r) => isNo(r[0]) && r[1]).map((r) => ({ name: r[1], issue: r[2], date: r[3], time: r[4], st: r[5], off: r[6], note: r[7] }));
function tsWit() {
  const out = []; let cur = null, land = false;
  for (const r of tsR("wit")) {
    if (r[0] === "ลำดับ") { land = /โฉนด/.test(r[1]); continue; }
    if (r.filter(Boolean).length === 1 && r[0] && !isNo(r[0])) { cur = { title: r[0], rows: [] }; out.push(cur); continue; }
    if (isNo(r[0])) { if (!cur) { cur = { title: "", rows: [] }; out.push(cur); } cur.rows.push({ name: land ? r[2] : r[1], sub: land ? "โฉนด " + r[1] : r[2], date: r[3], time: r[4], st: r[5], off: r[6], note: r[7] }); }
  }
  return out.filter((s) => s.rows.length);
}
const tsAnu = () => tsR("anu").filter((r) => r[0] && r[0] !== "หมายมายัง").map((r) => ({ name: r[0], prov: r[1], issued: r[2], meet: r[3] }));
const tsCo = () => tsR("co").filter((r) => r[0] && !/ชื่อนิติบุคคล/.test(r[0])).map((r) => ({ name: r[0], type: r[1] }));
const linksOf = (s) => [...new Set((String(s || "").match(/https?:\/\/[^\s,;"'<>]+/g) || []).map((u) => u.replace(/[)\].,]+$/, "")))];
function linkLab(u) {
  try {
    const x = new URL(u), h = x.hostname.replace(/^(www|m|web|mobile)\./, "");
    const site = /facebook|fb\.(com|me|watch)/.test(h) ? "Facebook" : /tiktok/.test(h) ? "TikTok" : /instagram/.test(h) ? "Instagram" : /youtube|youtu\.be/.test(h) ? "YouTube" : /line\.me/.test(h) ? "LINE" : /maps|goo\.gl/.test(h + x.pathname) ? "แผนที่" : h;
    const id = x.searchParams.get("id"), seg = decodeURIComponent(x.pathname.replace(/\/+$/, "")).split("/").filter(Boolean).pop() || "";
    const tail = seg && !/\.php$/.test(seg) ? seg : id || "";
    return site + (tail ? " · " + tail.slice(0, 30) : "");
  } catch (e) { return String(u).slice(0, 40); }
}
const linkBtn = (u) => (/^https?:\/\//i.test(u) ? `<a class="chip lnk" href="${esc(u)}" target="_blank" rel="noopener noreferrer" title="${esc(u)}">${IC("link", 14)} ${esc(linkLab(u))}</a>` : "");
const tsPpl = () => tsR("ppl").filter((r) => isNo(r[0]) && r[1]).map((r) => ({ name: r[1], note: noteClean(r[2]), links: linksOf(r[2]) }));

/* ---------- ความคืบหน้าการทำคดี ---------- */
const PST = { done: ["เสร็จ", smc("grn", "#1B7A4A")], wait: ["รอผล", smc("yel", "#E0A800")], doing: ["ดำเนินการ", "#1565C0"], none: ["ยังไม่ระบุ", smc("gry", "#9E9E9E")] };
const KIND = { task: ["check", "งาน"], sus: ["scale", "ผู้ต้องหา"], wit: ["users", "พยาน"], anu: ["doc", "หมายเรียกเอกสาร / รถ"] };
let PV = "", PF = { st: new Set(), own: new Set() }, AF = "";

/* ---------- ทรัพย์สิน (ตามชีตชุดทำคดี) ---------- */
const OC = ["#FFD403", "#6FB1F2"];
let AV = "";
const secIc = (n) => (/ที่ดิน/.test(n) ? "home" : /รถ/.test(n) ? "car" : "shield");
const secNm = (n) => n.split("(")[0].trim();
const amtS = (v) => (v ? M(v) : "–");
/* หน้าทรัพย์สิน รุ่น 19 พ.ย. 69 (ผู้ใช้สั่ง "ตัวกรองแบบบัตรเครดิต + การ์ดไอคอนประเภท + แผนที่ 3 มิติ สลับกับการ์ดปกติ")
   หมวด ACAT: บ้าน / ที่ดินเปล่า / รถ / กระเป๋า / ผ้าพันคอ / แบรนด์เนมอื่น / เงินในบัญชี / เงินชำระเกินในบัตร / ประกัน / กองทุน-หุ้น-สลาก / อื่น ๆ */
const AST = { seized: ["ยึดแล้ว", "r", "#B3261E"], frozen: ["อายัดแล้ว", "r", "#B3261E"], prop: ["เสนออายัด (ยังไม่อายัด)", smk("b", "y"), smc("blu", "#E0A800")], doing: ["อยู่ระหว่างดำเนินการ", smk("b", "y"), smc("blu", "#E0A800")], none: ["ยังไม่มีข้อมูลยึด/อายัด", "", "#9AA5B4"] };
const ACAT = [["house", "บ้าน / ห้องชุด", "home", "#1E6FD9"], ["land", "ที่ดินเปล่า", "land", "#2E8B57"], ["car", "รถยนต์", "car", "#4A6274"], ["bag", "กระเป๋าแบรนด์เนม", "bag", "#C2185B"],
  ["scarf", "ผ้าพันคอแบรนด์เนม", "scarf", "#7B3FB8"], ["lux", "เครื่องประดับ / แบรนด์เนมอื่น", "gem", "#D4407A"], ["cash", "เงินในบัญชี (อายัด)", "lock", "#0E9384"], ["card", "เงินชำระเกินในบัตรเครดิต", "card", "#E8710A"],
  ["ins", "ประกันชีวิต", "umb", "#5E4FC4"], ["fund", "กองทุน / หุ้น / สลาก", "trend", "#D9A400"], ["oth", "ทรัพย์สินอื่น", "box", "#8D6E63"]];
const ACM = Object.fromEntries(ACAT.map((c) => [c[0], c]));
Object.assign(ICP, {
  land: '<path d="M2 20l6-9 4 5 3-3 7 7z"/><circle cx="17" cy="6" r="2"/>',
  scarf: '<path d="M7 3h10l-1.5 6L19 21h-4l-3-8-3 8H5l3.5-12z"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21L8 9l4-6 4 6z"/>',
  umb: '<path d="M22 12a10 10 0 0 0-20 0z"/><path d="M12 12v7a2 2 0 0 0 4 0"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  cube: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
});
function assetRows() {
  const S = tsSum(), FZ = tsFrz();
  const OWNS = (DB.own || []).map(([rx, lab]) => [new RegExp(rx), lab]);
  const OWN = (o) => { const h = OWNS.find(([rx]) => rx.test(o || "")); return h ? h[1] : o || "-"; };
  const R = [];
  tsLand().forEach((r) => { const h = r.bld && !/ไม่พบ/.test(r.bld);
    R.push({ cat: h ? "house" : "land", own: OWN(r.own), name: `${r.loc}${r.deed ? " (เลขที่ " + r.deed + ")" : ""}`, sub: [r.area, h ? r.bld : "", r.date ? "ได้มา " + r.date : "", /จำนอง/.test(r.mort) ? "ติดจำนอง" : ""].filter(Boolean).join(" · "), val: r.price, st: /ดำเนินการ/.test(r.act) && !/^การดำเนินการ$/.test(r.act) ? "doing" : "none", note: r.act || "", u: 1 }); });
  S.filter((s) => !/ที่ดิน/.test(s.name)).forEach((s) => s.items.forEach((x) => { const car = /รถ/.test(s.name);
    R.push({ cat: car ? "car" : /ประกัน/.test(x[0]) ? "ins" : /กองทุน|หุ้น|สลาก/.test(x[0]) ? "fund" : "oth", own: OWN(s.own[x[2]]), name: x[0], sub: "", val: x[1], st: "none", note: "", u: car ? Math.min(6, +((x[0].match(/(\d+)\s*คัน/) || [])[1] || 1)) : 1 }); }));
  (DB.search?.rows || []).forEach((r) => R.push({ cat: /กระเป๋า/.test(r.item) ? "bag" : /ผ้าพันคอ/.test(r.item) ? "scarf" : "lux", own: "ของกลาง จุดที่ " + r.site, name: `${r.item} ${r.model || ""}`.trim(), sub: r.look || "", val: ((r.used_lo || 0) + (r.used_hi || 0)) / 2 * (r.n || 1), st: "seized", note: `ประเมินมือสอง ${fmt0(r.used_lo)}–${fmt0(r.used_hi)} บาท${r.n > 1 ? " × " + r.n : ""}`, u: Math.min(4, r.n || 1) }));
  FZ.secs.forEach((s) => R.push({ cat: "cash", n: s.rows.length, own: /มูลนิธิ/.test(s.title) ? "บัญชีมูลนิธิ" : (OWNS.find(([rx]) => rx.test(s.title)) || [0, "อื่น ๆ"])[1], name: `${s.title || "บัญชีที่อายัด"} (${s.rows.length} บัญชี)`, sub: "รายบัญชีดูที่หน้า บัญชี / บุคคล", val: s.rows.reduce((t, r) => t + r.amt, 0), st: "frozen", note: "", go: "stm", u: 1 }));
  ((DB.cc && DB.cc.card_info) || []).filter((c) => c.bal < -0.005).forEach((c) => R.push({ cat: "card", own: OWN(DB.cc.holder), name: `บัตรเครดิต KBANK ${c.full}`,
    sub: `บัญชีบัตรใน statement ธนาคาร ${c.acc} · ยอดคงค้างติดลบ (ชำระเกิน) ณ รอบบิล ${dTh(c.bal_date)}`, val: -c.bal, st: "prop",
    note: `เงินชำระเข้าบัตรจากบัญชีรับบริจาค ${fmt(c.pay_t1)} บาท · ยังไม่อยู่ในรายการอายัด — เสนออายัดยอดเงินเกิน + ระงับการคืนเงิน/การใช้บัตร (ขอยอดปัจจุบันจากธนาคารก่อน)`, go: "cc", u: 1 }));
  R.forEach((r, i) => { r.i = i; r.mine = r.own !== "บัญชีมูลนิธิ"; r.lab = ACM[r.cat][1]; });
  return R;
}
/* ช่องกรองรายคอลัมน์ (ใช้ร่วมกันหลายหน้า): คั่นด้วย , = หรือ ; ! = ไม่เอา ; คอลัมน์ยอด: >x / <x / x-y / ตัวเลขเดียว = ตั้งแต่ */
function cfMatch(text, amt, v, isAmt) {
  const terms = String(v || "").split(",").map((s) => s.trim()).filter(Boolean); if (!terms.length) return true;
  const neg = terms.filter((t) => t[0] === "!").map((t) => t.slice(1).toLowerCase()).filter(Boolean), pos = terms.filter((t) => t[0] !== "!");
  if (isAmt) { const a = Math.abs(amt || 0), ok = (t) => { const s = t.replace(/[, ]/g, ""); let m;
      if ((m = s.match(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/))) return a >= +m[1] && a <= +m[2];
      if ((m = s.match(/^(>=|<=|>|<|=)(\d+(?:\.\d+)?)$/))) return { ">=": a >= +m[2], "<=": a <= +m[2], ">": a > +m[2], "<": a < +m[2], "=": Math.abs(a - +m[2]) < 0.005 }[m[1]];
      return /^\d+(\.\d+)?$/.test(s) ? a >= +s : true; };
    return (!pos.length || pos.some(ok)) && !neg.some((t) => ok(t)); }
  const x = String(text || "").toLowerCase();
  return (!pos.length || pos.some((t) => x.includes(t.toLowerCase()))) && !neg.some((t) => x.includes(t));
}
const ACOLS = [["#", "i", "n"], ["ประเภท", "lab", "t"], ["ทรัพย์สิน", "name", "t"], ["เจ้าของ / ที่พบ", "own", "t"], ["มูลค่า (บาท)", "val", "a"], ["สถานะ", "st", "t"], ["หมายเหตุ", "note", "t"]];
const aCell = (r, k) => (k === "st" ? AST[r.st][0] : k === "name" ? `${r.name} ${r.sub}` : String(r[k] ?? ""));
let ASF = { q: "", cats: new Set(), st: new Set(), own: new Set(), min: "", cf: {}, sort: [], rz: -32, rx: 56 };
let AR = [], ASH = [];
function asShow() {
  const F = ASF, q = F.q.trim().toLowerCase(), cf = Object.entries(F.cf).filter(([, v]) => v && v.trim());
  const S = AR.filter((r) => (!F.cats.size || F.cats.has(r.cat)) && (!F.st.size || F.st.has(r.st)) && (!F.own.size || F.own.has(r.own)) && (!F.min || (r.val || 0) >= +F.min)
    && (!q || `${r.name} ${r.sub} ${r.note} ${r.own} ${r.lab}`.toLowerCase().includes(q)) && cf.every(([c, v]) => cfMatch(aCell(r, ACOLS[c][1]), r.val, v, ACOLS[c][2] === "a")));
  if (F.sort.length) S.sort((a, b) => { for (const [c, d] of F.sort) { const k = ACOLS[c][1], t = ACOLS[c][2], x = t === "t" ? aCell(a, k) : a[k] || 0, y = t === "t" ? aCell(b, k) : b[k] || 0;
    const v = t === "t" ? String(x).localeCompare(String(y), "th") : x - y; if (v) return v * d; } return 0; });
  return S;
}
function pAsset() {
  const m = $("#main"); AR = assetRows();
  const view = PREF.assetView || "card", owners = [...new Set(AR.map((r) => r.own))], cnt = (f) => AR.filter(f).length;
  m.innerHTML = `<div class="ahd"><h2 class="hasx">${IC("coin")} ทรัพย์สินส่วนตัว <span class="ibxs hx">${syncBtn()}<span class="seg aview"><button data-av2="card" class="${view === "card" ? "on" : ""}">${IC("grid", 15)} การ์ด</button><button data-av2="3d" class="${view === "3d" ? "on" : ""}">${IC("cube", 15)} แผนที่ 3 มิติ</button></span></span></h2></div>
  <div id="asStr" class="asstr"></div>
  <div id="asTop"></div>
  <div class="card fcard" id="asF">
   <div class="fline"><label class="sbox" style="flex:1 1 260px">${IC("search", 16)}<input type="search" id="asQ" value="${esc(ASF.q)}" placeholder="ค้นหาทรัพย์สิน / ที่ตั้ง / ยี่ห้อ / หมายเหตุ"></label><button class="pill" data-asd="own"><span></span></button>
    <input type="number" id="asMin" class="pin" min="0" step="10000" value="${esc(ASF.min)}" placeholder="มูลค่าขั้นต่ำ (บาท)">
    <button class="ibx" id="asClr" hidden title="ล้างตัวกรอง" aria-label="ล้างตัวกรอง">${IC("fx", 16)}</button></div>
   <div class="ddp" data-asp="own" hidden><div class="frow">${owners.map((o) => `<button class="chip" data-aso="${esc(o)}">${esc(o)} <small class="muted">${cnt((r) => r.own === o)}</small></button>`).join("")}</div></div>
  </div>
  <h2>${IC("list")} รายการทรัพย์สิน <small id="asCnt"></small> ${infoI('สถานะ: "ยึดแล้ว" = ของกลางจากการตรวจค้น 11 พ.ย. 69 (มูลค่า = ค่ากลางราคาประเมินมือสอง) · "อายัดแล้ว" = เงินในบัญชีตามแท็บข้อมูลอายัด · "อยู่ระหว่างดำเนินการ" = คอลัมน์การดำเนินการของแท็บทรัพย์สินที่ดิน · ที่เหลือชีตยังไม่ระบุการยึด/อายัด ; เงินในบัญชีมูลนิธิแสดงในรายการแต่ไม่นับเป็นทรัพย์สินส่วนตัว ; ข้อมูลจากชีตชุดทำคดี (อ่านอย่างเดียว)')}<span class="ibxs hx"><button class="ibx" id="asXl" title="ส่งออก Excel (ตามตัวกรอง)" aria-label="ส่งออก Excel">${IC("xls", 16)}</button><button class="ibx" id="asSr" title="กลับลำดับเดิม" aria-label="กลับลำดับเดิม">${IC("reset", 16)}</button><button class="ibx" id="asCfx" title="ล้างช่องกรองคอลัมน์" aria-label="ล้างช่องกรองคอลัมน์">${IC("fx", 16)}</button></span></h2>
  <div class="tblwrap tall" data-noxbar="1"><table id="asT" class="xt"><thead><tr>${ACOLS.map(([l, , t], c) => `<th data-cs="${c}" class="srt${t !== "t" ? " n" : ""}">${l} <span class="si"></span></th>`).join("")}</tr>
    <tr class="cfr">${ACOLS.map(([, , t], c) => (c === 0 ? "<th></th>" : `<th><input data-acf="${c}" value="${esc(ASF.cf[c] || "")}" placeholder="${t === "a" ? "≥ / ช่วง" : "กรอง…"}"></th>`)).join("")}</tr></thead><tbody></tbody></table></div>
  ${DB.cc ? `<p style="margin-top:10px"><button class="chip" data-gocc="1">${IC("card", 14)} ดูการใช้บัตรเครดิต (เมนูบัตรเครดิต) ${M(DB.cc.total)}</button></p>` : ""}`;
  if (view === "3d") a3dBuild();
  cfrEnhance(m); asSync(); asUpd();
  let tm;
  m.onclick = asClick;
  m.oninput = (e) => { const t = e.target; if (t.id === "asQ" || t.id === "asMin" || t.dataset.acf != null) { clearTimeout(tm); tm = setTimeout(() => {
    if (t.id === "asQ") ASF.q = t.value; else if (t.id === "asMin") ASF.min = t.value; else ASF.cf[t.dataset.acf] = t.value; asSync(); asUpd(); }, 250); } };
}
function asSync() {
  const m = $("#main"), F = ASF, setP = (k, txt, on) => { const b = $(`[data-asd="${k}"]`, m); if (!b) return; b.querySelector("span").textContent = txt; b.classList.toggle("on", on); };
  setP("own", F.own.size ? (F.own.size === 1 ? [...F.own][0] : `${F.own.size} เจ้าของ`) : "ทุกเจ้าของ / ที่พบ", F.own.size > 0);
  $$("[data-asc]", m).forEach((b) => b.classList.toggle("on", F.cats.has(b.dataset.asc)));
  $$("[data-ass]", m).forEach((b) => b.classList.toggle("on", F.st.has(b.dataset.ass)));
  $$("[data-aso]", m).forEach((b) => b.classList.toggle("on", F.own.has(b.dataset.aso)));
  const any = F.q || F.cats.size || F.st.size || F.own.size || F.min || Object.values(F.cf).some((v) => v && v.trim());
  const c = $("#asClr"); if (c) c.hidden = !any;
  $$("#asT [data-cs]").forEach((th) => { const i = F.sort.findIndex((x) => x[0] === +th.dataset.cs); th.querySelector(".si").textContent = i < 0 ? "" : (F.sort[i][1] > 0 ? "▲" : "▼") + (F.sort.length > 1 ? i + 1 : ""); });
}
function asUpd() {
  const S = ASH = asShow(), tot = S.reduce((t, r) => t + (r.val || 0), 0), mineTot = S.filter((r) => r.mine).reduce((t, r) => t + (r.val || 0), 0);
  $("#asCnt").textContent = `${fmt0(S.length)} รายการ · ทรัพย์สินส่วนตัว ${M(mineTot)}${tot !== mineTot ? ` · รวมบัญชีมูลนิธิ ${M(tot)}` : ""}`;
  $("#asT tbody").innerHTML = S.map((r, i) => `<tr${r.go ? ` class="click" data-go="${r.go}"` : ""}><td>${i + 1}</td><td><span class="acat" style="--c:${ACM[r.cat][3]}">${IC(ACM[r.cat][2], 14)}</span> ${esc(r.lab)}</td><td><b>${esc(r.name)}</b>${r.sub ? `<br><small class="muted">${esc(r.sub)}</small>` : ""}</td><td>${esc(r.own)}</td><td class="n">${r.val ? fmt0(r.val) : "–"}</td><td><span class="badge ${AST[r.st][1]}">${AST[r.st][0]}</span></td><td><small>${esc(r.note)}</small></td></tr>`).join("") || `<tr><td colspan="7" class="muted" style="text-align:center">ไม่พบรายการตามตัวกรอง</td></tr>`;
  asCards(); if ((PREF.assetView || "card") === "3d") a3dDim();
}
function asCards() {                                                    // การ์ดไอคอนตามประเภท (กดเพื่อกรอง ; ยอดตามตัวกรองอื่นที่ไม่ใช่ประเภท)
  const F = ASF, base = AR.filter((r) => r.mine), all = base.reduce((t, r) => t + (r.val || 0), 0) || 1;
  const fnd = AR.filter((r) => !r.mine).reduce((t, r) => t + (r.val || 0), 0);
  /* S1 รอบมินิมอล 6 ธ.ค. 69: การ์ดใหญ่ 11 ใบ + ปุ่มตัวกรองประเภท/สถานะ → แถบเดียว (การ์ดยอดรวมแบบย่อ + ชิปประเภท มูลค่า·จำนวน + ชิปสถานะ) — ห้ามกลับไปใช้การ์ดใหญ่รายประเภท */
  const chips = ACAT.filter((c) => AR.some((r) => r.cat === c[0])).map(([k, l, ic, col]) => { const ra = AR.filter((r) => r.cat === k), rs = ra.filter((r) => r.mine), v = rs.reduce((t, r) => t + (r.val || 0), 0) || ra.reduce((t, r) => t + (r.val || 0), 0), q = rs.length ? rs : ra;
    const units = k === "cash" ? q.reduce((t, r) => t + (r.n || 1), 0) + " บัญชี" : k === "car" ? q.reduce((t, r) => t + ((r.name.match(/(\d+)\s*คัน/) || [])[1] * 1 || 1), 0) + " คัน" : q.length + " รายการ";
    const sts = Object.entries(AST).filter(([s]) => s !== "none").map(([s, d]) => { const n = q.filter((r) => r.st === s).length; return n ? `${d[0].split(" (")[0]} ${n}` : ""; }).filter(Boolean).join(" · ");
    return `<button class="chip gchip${F.cats.has(k) ? " on" : ""}" data-asc="${k}" style="--c:${col}" title="${esc(`${l} — ${M(v)} · ${units}${sts ? " · " + sts : ""}${(v / all * 100) >= 0.1 ? ` · ${(v / all * 100).toFixed(1)}% ของทรัพย์สินส่วนตัว` : ""}`)}">${IC(ic, 14)} ${l} <b>${M(v)}</b> <small class="muted">${units}</small></button>`; }).join("");
  const stc = Object.entries(AST).filter(([k]) => AR.some((r) => r.st === k)).map(([k, v]) => `<button class="chip gchip${F.st.has(k) ? " on" : ""}" data-ass="${k}" style="--c:${v[2]}"><span class="dot" style="background:${v[2]}"></span>${v[0]} <small class="muted">${AR.filter((r) => r.st === k).length}</small></button>`).join("");
  $("#asStr").innerHTML = `<button class="acard tot astot${!F.cats.size ? " on" : ""}" data-asc="*" title="ทุกประเภท"><span class="acv">${M(all)}</span><span class="acl">มูลค่าทรัพย์สินส่วนตัวทั้งหมด</span><span class="acs">${fmt0(base.length)} รายการ${fnd ? ` · ไม่รวมเงินบัญชีมูลนิธิ <span class="nw">${M(fnd)}</span>` : ""}</span></button>
    <div class="aschips"><div class="frow">${chips}</div><div class="frow">${stc}</div></div>`;
}
/* แผนที่ 3 มิติ (a3dBuild / a3dApply / a3dDim) ย้ายไป estate3d.js รุ่น 20 พ.ย. 69 — WebGL three.js ; a3dPop ยังอยู่ที่นี่ */
function a3dPop(r) {
  const p = $("#a3p"); if (!p) return;
  p.innerHTML = `<button class="ib" data-a3="x" style="float:right">✕</button><div class="lab" style="margin:0;color:${ACM[r.cat][3]}">${IC(ACM[r.cat][2], 15)} ${esc(r.lab)}</div><b>${esc(r.name)}</b>${r.sub ? `<div class="muted" style="font-size:.84rem">${esc(r.sub)}</div>` : ""}
    <div style="margin-top:6px"><span class="badge ${AST[r.st][1]}">${AST[r.st][0]}</span> <b>${r.val ? fmt(r.val) + " บาท" : "ไม่ระบุมูลค่า"}</b></div><div class="muted" style="font-size:.82rem">${esc(r.own)}${r.note ? " · " + esc(r.note) : ""}</div>${r.go ? `<button class="chip" data-go2="${r.go}" style="margin-top:6px">ดูรายละเอียด →</button>` : ""}`;
  p.hidden = false;
}
function asClick(e) {
  const m = $("#main"), F = ASF, b = e.target.closest("button"), upd = () => { asSync(); asUpd(); };
  const box = $("#a3d"); if (box && box._noclick && Date.now() - box._noclick < 300) return;
  const av = e.target.closest("[data-av2]"); if (av) { PREF.assetView = av.dataset.av2; savePref(); return render(); }
  if (b && b.dataset.gocc) return go("cc");
  if (b && b.dataset.go2) return go(b.dataset.go2);
  if (b && b.dataset.a3) { const k = b.dataset.a3; if (k === "x") { $("#a3p").hidden = true; return; } if (k === "l") ASF.rz -= 30; else if (k === "r") ASF.rz += 30; else if (k === "u") ASF.rx = Math.min(75, ASF.rx + 8); else if (k === "d") ASF.rx = Math.max(25, ASF.rx - 8); else { ASF.rz = -32; ASF.rx = 56; } return a3dApply(); }
  const bl = e.target.closest(".it3"); if (bl) { const r = AR[+bl.dataset.ai]; a3dPop(r); return; }
  const th = e.target.closest("#asT th[data-cs]");
  if (th) { const c = +th.dataset.cs, i = F.sort.findIndex((x) => x[0] === c), d0 = ACOLS[c][2] === "t" ? 1 : -1;
    if (!e.shiftKey) F.sort = i < 0 ? [[c, d0]] : [[c, -F.sort[i][1]]]; else if (i < 0) F.sort.push([c, d0]); else if (F.sort[i][1] === d0) F.sort[i][1] *= -1; else F.sort.splice(i, 1);
    return upd(); }
  const tr = e.target.closest("tr[data-go]"); if (tr && !b) return go(tr.dataset.go);
  const z = e.target.closest("[data-asc]");
  if (z) { const k = z.dataset.asc; if (k === "*") F.cats.clear(); else if (z.classList.contains("acard") || z.classList.contains("p3") || z.classList.contains("l3")) { if (F.cats.size === 1 && F.cats.has(k)) F.cats.clear(); else { F.cats.clear(); F.cats.add(k); } } else (F.cats.has(k) ? F.cats.delete(k) : F.cats.add(k)); return upd(); }
  if (!b) { if (!e.target.closest("#asF")) { $$("[data-asp]", m).forEach((p) => (p.hidden = true)); $$("[data-asd]", m).forEach((x) => x.classList.remove("open")); } return; }
  if (tsClick(b)) return;
  if (b.dataset.asd) { const p = $(`[data-asp="${b.dataset.asd}"]`, m), was = p.hidden; $$("[data-asp]", m).forEach((x) => (x.hidden = true)); $$("[data-asd]", m).forEach((x) => x.classList.remove("open")); p.hidden = !was; b.classList.toggle("open", was); return; }
  const tog = (S, v) => (S.has(v) ? S.delete(v) : S.add(v));
  if (b.dataset.ass) { tog(F.st, b.dataset.ass); return upd(); }
  if (b.dataset.aso) { tog(F.own, b.dataset.aso); return upd(); }
  if (b.id === "asClr") { Object.assign(F, { q: "", cats: new Set(), st: new Set(), own: new Set(), min: "", cf: {} }); $("#asQ").value = ""; $("#asMin").value = ""; $$("[data-acf]", m).forEach((x) => (x.value = "")); return upd(); }
  if (b.id === "asCfx") { F.cf = {}; $$("[data-acf]", m).forEach((x) => (x.value = "")); return upd(); }
  if (b.id === "asSr") { F.sort = []; return upd(); }
  if (b.id === "asXl") { const rows = [["#", "ประเภท", "ทรัพย์สิน", "รายละเอียด", "เจ้าของ / ที่พบ", "มูลค่า (บาท)", "สถานะ", "หมายเหตุ"]].concat(ASH.map((r, i) => [i + 1, r.lab, r.name, r.sub, r.own, r.val || 0, AST[r.st][0], r.note]));
    return download2(fName(["รายการทรัพย์สิน", ...asFileParts(ASF)], "xlsx"), xlsxBlob("ทรัพย์สิน", rows, [5, 24, 48, 36, 22, 16, 22, 40])); }
}
let CCS = "";                                                           // บัญชีต้นทางที่เลือกดูชาร์ตการชำระค่าบัตร ("" = ทุกบัญชี)
/* เมนูบัตรเครดิต (แยกจากหน้าทรัพย์สิน ; ผู้สั่งงาน 18 พ.ย. 69)
   รุ่น 19 พ.ย. 69 (ผู้ใช้สั่ง "ออกแบบให้คล้ายวิเคราะห์เส้นเงิน"): 3 หน้าย่อย — รายการใช้จ่าย (ตัวกรอง บัตร/ประเภท/ลักษณะ/ช่วงเวลา/ประเทศ + ค้นหาร้านค้า
   + ชาร์ตตามตัวกรอง กดแท่งเพื่อกรอง + ตารางเรียงหลายคอลัมน์ + ช่องกรองรายคอลัมน์อิสระ) / การชำระค่าบัตร / สรุปภาพรวม */
let CCV = "tx";
const CCV_T = [["tx", "รายการใช้จ่าย", "list"], ["pay", "การชำระค่าบัตร", "bank"]];   // K3 รอบมินิมอล 6 ธ.ค. 69: หน้าย่อย "สรุปภาพรวม" รวมเข้าหน้ารายการ (รายปี·ประเภท = ปุ่มสลับกราฟขวา / ตารางประเภทก่อน-หลังตั้ง / เดินทางต่างประเทศ) — ห้ามแยกกลับ
let CCMV = "m", CCPV = "f";                                             // กราฟขวาหน้ารายการ m รายเดือน·บัตร / y รายปี·ประเภท ; หน้าชำระค่าบัตร f ชาร์ตเส้น / m รายเดือน   // สรุปภาพรวมตัดส่วนที่ซ้ำกับหน้ารายการใช้จ่ายออก (ผู้ใช้สั่ง 19 พ.ย. 69)
const CCF0 = () => ({ q: "", cards: new Set(), types: new Set(), nats: new Set(["per", "chr"]), ctry: new Set(), from: "", to: "", min: "", cf: {}, sort: [[0, -1]], lim: 300 });
let CCF = CCF0();
function ccOpen(l4) { CCF = CCF0(); if (l4) CCF.cards.add(String(l4)); CCV = "tx"; go("cc"); window.scrollTo(0, 0); }   // จุดเชื่อมจากหน้าบัญชี/บุคคล (ผู้ใช้สั่ง 19 พ.ย. 69)
const NATL = { per: "ใช้ส่วนตัว", chr: "บริจาค / ทำบุญ", fin: "ชำระค่าบัตร / คืนเงิน" };
const CARDC = { "4615": "#1565C0", "4260": "#6A1B9A", "6834": "#00897B", "7787": "#F9A825" };
const CCOLS = [["วันที่", 0, "d"], ["บัตร", 1, "t"], ["ร้านค้า / รายการ", 2, "t"], ["เมือง / รายละเอียด", 3, "t"], ["ประเภท", 4, "t"], ["ลักษณะ", 5, "t"], ["ประเทศ", 6, "t"], ["ยอด (บาท)", 7, "a"]];
const ccCell = (r, c) => (c === 0 ? `${r[0]} ${dTh(r[0])} ${+r[0].slice(0, 4) + 543}` : c === 1 ? "x" + r[1] : c === 5 ? NATL[r[5]] || r[5] : String(r[c] ?? ""));
function ccColOk(r, c, v) {                                             // ช่องกรองรายคอลัมน์: คั่นด้วย , = หรือ ; ขึ้นต้น ! = ไม่เอา ; คอลัมน์ยอด: >1000 / <500 / 1000-5000 / ตัวเลขเดียว = ตั้งแต่
  const terms = v.split(",").map((s) => s.trim()).filter(Boolean); if (!terms.length) return true;
  const neg = terms.filter((t) => t[0] === "!").map((t) => t.slice(1).toLowerCase()).filter(Boolean), pos = terms.filter((t) => t[0] !== "!");
  if (CCOLS[c][2] === "a") {
    const a = Math.abs(r[7]), ok = (t) => { const s = t.replace(/[, ]/g, ""); let m;
      if ((m = s.match(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/))) return a >= +m[1] && a <= +m[2];
      if ((m = s.match(/^(>=|<=|>|<|=)(\d+(?:\.\d+)?)$/))) return { ">=": a >= +m[2], "<=": a <= +m[2], ">": a > +m[2], "<": a < +m[2], "=": Math.abs(a - +m[2]) < 0.005 }[m[1]];
      return /^\d+(\.\d+)?$/.test(s) ? a >= +s : true; };
    return (!pos.length || pos.some(ok)) && !neg.some((t) => ok(t));
  }
  const x = ccCell(r, c).toLowerCase();
  return (!pos.length || pos.some((t) => x.includes(t.toLowerCase()))) && !neg.some((t) => x.includes(t));
}
function ccRows() {
  const F = CCF, q = F.q.trim().toLowerCase(), cf = Object.entries(F.cf).filter(([, v]) => v && v.trim());
  const R = DB.cc.tx.filter((r) => (!F.cards.size || F.cards.has(r[1])) && (!F.types.size || F.types.has(r[4])) && (!F.nats.size || F.nats.has(r[5])) && (!F.ctry.size || F.ctry.has(r[6]))
    && (!F.from || r[0] >= F.from) && (!F.to || r[0] <= F.to) && (!F.min || Math.abs(r[7]) >= +F.min)
    && (!q || `${r[2]} ${r[3]} ${r[4]} ${r[6]}`.toLowerCase().includes(q)) && cf.every(([c, v]) => ccColOk(r, +c, v)));
  if (F.sort.length) R.sort((a, b) => { for (const [c, d] of F.sort) { const k = CCOLS[c][2], x = a[c], y = b[c];
    const v = k === "a" ? x - y : String(x).localeCompare(String(y), "th"); if (v) return v * d; } return 0; });
  return R;
}
function pCc() {
  const m = $("#main");
  if (!DB.cc) { m.innerHTML = '<p class="muted">ยังไม่มีข้อมูลบัตรเครดิต</p>'; return; }
  const B = ccBlock(DB.cc);
  const nav = `<div class="frow subnav only-m" style="margin-bottom:10px">${CCV_T.map(([k, l, ic]) => `<button class="chip ${CCV === k ? "on" : ""}" data-ccv="${k}">${IC(ic, 15)} ${l}</button>`).join("")}</div>`;
  if (!CCV_T.some((x) => x[0] === CCV)) CCV = "tx";
  if (CCV === "pay") { m.innerHTML = nav + B.HEAD + B.PAY; ccPayView(DB.cc); }
  else { m.innerHTML = nav + B.HEAD + ccTxShell(); cfrEnhance(m); ccSync(); ccUpd(); }
  let tm;
  m.onclick = (e) => {
    const v = e.target.closest("[data-ccv]"); if (v) { CCV = v.dataset.ccv; render(); shellSync(); return window.scrollTo(0, 0); }
    if (CCV === "tx") return ccTxClick(e);
    const pv = e.target.closest("[data-ccpv]"); if (pv) { CCPV = pv.dataset.ccpv; return ccPayView(DB.cc); }
    const tr = e.target.closest("tr[data-ccs]"), b = e.target.closest("[data-ccg]");
    if (b) { const ai = DB.accounts.findIndex((a) => dg(a.acc) === dg(b.dataset.ccg)); if (ai < 0) return; resetF(); F.accs.add(ai); F.q = "441770"; F.flm = "d"; return go("ana"); }
    if (!tr || e.target.closest("button")) return;
    CCS = CCS === tr.dataset.ccs ? "" : tr.dataset.ccs; ccPayView(DB.cc); $("#ccPay").scrollIntoView({ behavior: "smooth", block: "start" }); };
  m.onchange = (e) => {
    if (e.target.id === "ccSrc") { CCS = e.target.value; ccPayView(DB.cc); return; }
    if (e.target.id === "ccYr") { const y = e.target.value; CCF.from = y ? y + "-01-01" : ""; CCF.to = y ? y + "-12-31" : ""; CCF.lim = 300; ccSync(); ccUpd(); }
    if (e.target.id === "ccFrom" || e.target.id === "ccTo") { CCF[e.target.id === "ccFrom" ? "from" : "to"] = e.target.value; CCF.lim = 300; ccSync(); ccUpd(); }
  };
  m.oninput = (e) => {
    const t = e.target; if (CCV !== "tx") return;
    if (t.id === "ccQ" || t.id === "ccMin" || t.dataset.cf != null) { clearTimeout(tm); tm = setTimeout(() => {
      if (t.id === "ccQ") CCF.q = t.value; else if (t.id === "ccMin") CCF.min = t.value; else CCF.cf[t.dataset.cf] = t.value;
      CCF.lim = 300; ccSync(); ccUpd(); }, 250); }
  };
}
const ccTrips = (C) => (C.trips || []).length ? accd(`${IC("route", 16)} เดินทางต่างประเทศ`, `${C.trips.length} ทริป · ${M(C.trips.reduce((t, x) => t + x.amt, 0))}`, `<div class="tblwrap"><table><tr><th>#</th><th>วันแรก</th><th>วันสุดท้าย</th><th>ประเทศ</th><th class="n">ยอด (บาท)</th><th class="n">ครั้ง</th><th>รายการใหญ่สุด</th></tr>${C.trips.map((t) => `<tr><td>${t.no}</td><td>${dTh(t.start)}</td><td>${dTh(t.end)}</td><td>${esc(t.countries)}</td><td class="n">${fmt(t.amt)}</td><td class="n">${fmt0(t.n)}</td><td><small>${t.top.slice(0, 2).map(([v, d]) => `${esc(d)} ${fmt0(v)}`).join("<br>")}</small></td></tr>`).join("")}</table></div>`) : "";
function ccTxShell() {
  const C = DB.cc, cnt = (f) => fmt0(C.tx.filter(f).length), yrs = [...new Set(C.tx.map((r) => r[0].slice(0, 4)))].sort().reverse();
  const types = [...new Map(C.tx.map((r) => [r[4], r[5]])).entries()].sort((a, b) => a[0].localeCompare(b[0], "th")), ctry = [...new Set(C.tx.map((r) => r[6]))].sort((a, b) => (a === "ไทย" ? -1 : b === "ไทย" ? 1 : a.localeCompare(b, "th")));
  const cinfo = Object.fromEntries((C.card_info || []).map((c) => [c.card, c]));
  return `<div class="card fcard" id="ccF">
   <div class="fline"><label class="sbox" style="flex:1 1 320px">${IC("search", 16)}<input type="search" id="ccQ" value="${esc(CCF.q)}" placeholder="ค้นหาร้านค้า / สินค้า / เมือง / ประเภท"></label></div>
   <div class="fline">${["card", "type", "nat", "per", "ctry"].map((k) => `<button class="pill" data-ccd="${k}"><span></span></button>`).join("")}
    <input type="number" id="ccMin" class="pin" min="0" step="1000" value="${esc(CCF.min)}" placeholder="ยอดขั้นต่ำ (บาท)">
    <button class="ibx" id="ccClr" hidden title="ล้างตัวกรอง" aria-label="ล้างตัวกรอง">${IC("fx", 16)}</button></div>
   <div class="ddp" data-ccp="card" hidden><div class="frow">${C.cards.map((c) => `<button class="chip" data-ccc="${c.card}"><span class="dot" style="background:${CARDC[c.card] || "#5B6B7F"}"></span>${esc(cinfo[c.card] ? cinfo[c.card].full : "x" + c.card)} <small class="muted">${esc(cinfo[c.card] ? cinfo[c.card].ctype || "" : "")} · ${cnt((r) => r[1] === c.card)}</small></button>`).join("")}</div></div>
   <div class="ddp" data-ccp="type" hidden><div class="frow"><button class="chip" data-cct="*">เลือกทั้งหมด / ล้าง</button>${types.map(([t, n]) => `<button class="chip" data-cct="${esc(t)}"><span class="dot" style="background:${NATC[n] || "#9E9E9E"}"></span>${esc(t)} <small class="muted">${cnt((r) => r[4] === t)}</small></button>`).join("")}</div></div>
   <div class="ddp" data-ccp="nat" hidden><div class="frow">${Object.entries(NATL).map(([k, l]) => `<button class="chip" data-ccn="${k}"><span class="dot" style="background:${NATC[k]}"></span>${l} <small class="muted">${cnt((r) => r[5] === k)}</small></button>`).join("")}</div>
     <p class="muted" style="font-size:.8rem;margin:0">ค่าเริ่มต้น = ใช้ส่วนตัว + บริจาค/ทำบุญ (ไม่รวมรายการชำระค่าบัตร/คืนเงินซึ่งเป็นยอดติดลบ)</p></div>
   <div class="ddp" data-ccp="per" hidden><div class="frow"><input type="date" id="ccFrom" value="${CCF.from}"> – <input type="date" id="ccTo" value="${CCF.to}">
     <button class="chip" data-ccpp="all">ทั้งหมด</button><button class="chip" data-ccpp="before">ก่อนตั้งมูลนิธิ</button><button class="chip" data-ccpp="after">หลังตั้งมูลนิธิ</button>
     <select id="ccYr"><option value="">รายปี…</option>${yrs.map((y) => `<option value="${y}">ปี ${+y + 543}</option>`).join("")}</select></div></div>
   <div class="ddp" data-ccp="ctry" hidden><div class="frow">${ctry.map((c) => `<button class="chip" data-ccy="${esc(c)}">${esc(c)} <small class="muted">${cnt((r) => r[6] === c)}</small></button>`).join("")}</div></div>
  </div>
  <div class="grid g4 kp8" id="ccKpi" style="margin-top:12px"></div>
  <div class="grid g2" style="margin-top:12px"><div class="card"><div class="lab" style="margin-top:0">ตามประเภท</div><div class="chartbox tall"><canvas id="cCcT2"></canvas></div></div>
    <div class="card"><div class="lab hasx" style="margin-top:0"><span id="ccMLab"></span><span class="seg sm"><button type="button" data-ccmv="m">รายเดือน · บัตร</button><button type="button" data-ccmv="y">รายปี · ประเภท</button></span></div><div class="chartbox tall"><canvas id="cCcM"></canvas></div></div></div>
  <div id="ccMer"></div><div id="ccTyp"></div>${ccTrips(C)}
  <h2>${IC("list")} รายการ <small id="ccCnt"></small><span class="ibxs hx"><button class="ibx" id="ccXl" title="ส่งออก Excel (ทุกแถวตามตัวกรอง)" aria-label="ส่งออก Excel">${IC("xls", 16)}</button><button class="ibx" id="ccSr" title="กลับลำดับเดิม" aria-label="กลับลำดับเดิม">${IC("reset", 16)}</button><button class="ibx" id="ccCfx" title="ล้างช่องกรองคอลัมน์" aria-label="ล้างช่องกรองคอลัมน์">${IC("fx", 16)}</button></span></h2>
  <div class="tblwrap tall" data-noxbar="1"><table id="ccT"><thead><tr>${CCOLS.map(([l, , k], c) => (c === 5 ? "" : `<th data-cs="${c}" class="srt${k === "a" ? " n" : ""}">${l} <span class="si"></span></th>`)).join("")}</tr>
    <tr class="cfr">${CCOLS.map(([, , k], c) => c === 5 ? "" : `<th><input data-cf="${c}" value="${esc(CCF.cf[c] || "")}" placeholder="${k === "a" ? "≥ / ช่วง" : k === "d" ? "2567 / 2024-05" : "กรอง…"}"></th>`).join("")}</tr></thead><tbody></tbody></table></div>
  <div id="ccMore" style="text-align:center;margin:8px 0"></div>`;
}
function ccSync() {                                                     // ป้ายบนปุ่มตัวกรอง + สถานะชิป
  const m = $("#main"), F = CCF, setP = (k, txt, on) => { const b = $(`[data-ccd="${k}"]`, m); if (!b) return; b.querySelector("span").textContent = txt; b.classList.toggle("on", on); };
  const cut = DB.cut || "2022-06-25";
  setP("card", F.cards.size ? `บัตร x${[...F.cards].join(", x")}` : "บัตรทุกใบ", F.cards.size > 0);
  setP("type", F.types.size ? (F.types.size === 1 ? [...F.types][0] : `${F.types.size} ประเภท`) : "ทุกประเภท", F.types.size > 0);
  const natDef = F.nats.size === 2 && F.nats.has("per") && F.nats.has("chr");
  setP("nat", !F.nats.size ? "ทุกลักษณะ (รวมชำระค่าบัตร)" : natDef ? "ใช้จ่าย (ไม่รวมชำระค่าบัตร)" : [...F.nats].map((k) => NATL[k]).join(" + "), !natDef);
  setP("per", F.from || F.to ? (F.from === cut && !F.to ? "หลังตั้งมูลนิธิ" : !F.from && F.to && F.to < cut ? "ก่อนตั้งมูลนิธิ" : `${F.from ? dTh(F.from) : "…"} – ${F.to ? dTh(F.to) : "…"}`) : "ทุกช่วงเวลา", !!(F.from || F.to));
  setP("ctry", F.ctry.size ? [...F.ctry].join(", ") : "ทุกประเทศ", F.ctry.size > 0);
  $$("[data-ccc]", m).forEach((b) => b.classList.toggle("on", F.cards.has(b.dataset.ccc)));
  $$("[data-cct]", m).forEach((b) => b.classList.toggle("on", F.types.has(b.dataset.cct)));
  $$("[data-ccn]", m).forEach((b) => b.classList.toggle("on", F.nats.has(b.dataset.ccn)));
  $$("[data-ccy]", m).forEach((b) => b.classList.toggle("on", F.ctry.has(b.dataset.ccy)));
  const f = $("#ccFrom"), t = $("#ccTo"); if (f) f.value = F.from; if (t) t.value = F.to;
  const any = F.q || F.cards.size || F.types.size || !natDef || F.ctry.size || F.from || F.to || F.min || Object.values(F.cf).some((v) => v && v.trim());
  const c = $("#ccClr"); if (c) c.hidden = !any;
  $$("#ccT [data-cs]").forEach((th) => { const i = F.sort.findIndex((x) => x[0] === +th.dataset.cs); th.querySelector(".si").textContent = i < 0 ? "" : (F.sort[i][1] > 0 ? "▲" : "▼") + (F.sort.length > 1 ? i + 1 : ""); });
}
function ccUpd() {
  const R = ccRows(), C = DB.cc, cut = DB.cut || "2022-06-25", sum = (A) => A.reduce((t, r) => t + r[7], 0);
  const tot = sum(R), aft = sum(R.filter((r) => r[0] >= cut)), abr = R.filter((r) => r[6] && r[6] !== "ไทย"), mer = new Map();
  R.forEach((r) => { const k = r[2].replace(/\s+/g, " ").trim(), e = mer.get(k) || [0, 0, r[4]]; e[0] += r[7]; e[1]++; mer.set(k, e); });
  const big = R.reduce((b, r) => (Math.abs(r[7]) > Math.abs(b ? b[7] : 0) ? r : b), null);
  $("#ccKpi").innerHTML = [["ยอดรวมตามตัวกรอง", M(tot), `${fmt(tot)} บาท`, ""], ["จำนวนรายการ", fmt0(R.length), `${fmt0(mer.size)} ร้านค้า / รายการ`, ""],
    ["หลังตั้งมูลนิธิ (25 มิ.ย. 65)", M(aft), tot ? `${(aft / tot * 100).toFixed(1)}% ของยอดตามตัวกรอง` : "", "r"], ["ต่างประเทศ", M(sum(abr)), `${fmt0(abr.length)} รายการ`, ""]]
    .map(([l, v, s, c]) => `<div class="card kpi ${c}"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${s}</div></div>`).join("") +
    (big ? `<div class="card kpi" style="grid-column:span 2"><div class="l">รายการใหญ่สุด</div><div class="v">${M(big[7])}</div><div class="s">${dTh(big[0])} · x${big[1]} · ${esc(big[2])}</div></div>` : "");
  // ชาร์ตตามประเภท
  ["ccT2", "ccM"].forEach((k) => { if (CH[k]) { CH[k].destroy(); delete CH[k]; } });
  const tp = new Map(); R.forEach((r) => { const e = tp.get(r[4]) || [0, 0, r[5]]; e[0] += r[7]; e[1]++; tp.set(r[4], e); });
  const T = [...tp.entries()].sort((a, b) => b[1][0] - a[1][0]).slice(0, 16);
  CH.ccT2 = new Chart($("#cCcT2"), { type: "bar", data: { labels: T.map(([t]) => (t.length > 30 ? t.slice(0, 29) + "…" : t)), datasets: [{ data: T.map(([, v]) => v[0] / 1e6), backgroundColor: T.map(([t, v]) => (CCF.types.has(t) ? "#FFD403" : NATC[v[2]] || "#9E9E9E")) }] },
    options: { indexAxis: "y", maintainAspectRatio: false, onClick: (e, el) => { if (!el.length) return; const t = T[el[0].index][0]; CCF.types.has(t) ? CCF.types.delete(t) : CCF.types.add(t); CCF.lim = 300; ccSync(); ccUpd(); },
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.raw * 1e6)} บาท (${fmt0(T[c.dataIndex][1][1])} ครั้ง)` } } }, scales: { x: { title: { display: true, text: "ล้านบาท" } }, y: { ticks: { font: { size: 11 } } } } } });
  $$("[data-ccmv]").forEach((b) => b.classList.toggle("on", b.dataset.ccmv === CCMV)); $("#ccMLab").textContent = CCMV === "y" ? "รายปี แยกประเภทหลัก (ล้านบาท)" : "รายเดือน แยกตามบัตร (ล้านบาท)";
  if (CCMV === "y") { const ys = [...new Set(R.map((r) => r[0].slice(0, 4)))].sort(), top = T.slice(0, 6).map(([t]) => t), YC = ["#00264D", "#B3261E", "#1565C0", "#8E44AD", "#16A085", "#D35400"];
    const yv = (y, f) => R.filter((r) => r[0].startsWith(y) && f(r)).reduce((t, r) => t + r[7], 0) / 1e6;
    CH.ccM = new Chart($("#cCcM"), { type: "bar", data: { labels: ys.map((y) => String(+y + 543)), datasets: [...top.map((t, i) => ({ label: t.split(" / ")[0], backgroundColor: YC[i], stack: "s", data: ys.map((y) => yv(y, (r) => r[4] === t)) })),
        { label: "อื่น ๆ", backgroundColor: "#BDC3C7", stack: "s", data: ys.map((y) => yv(y, (r) => !top.includes(r[4]))) }] },
      options: { maintainAspectRatio: false, onClick: (e, el) => { if (!el.length) return; const y = ys[el[0].index]; CCF.from = y + "-01-01"; CCF.to = y + "-12-31"; CCF.lim = 300; ccSync(); ccUpd(); },
        plugins: { legend: { labels: { boxWidth: 10, font: { size: 10 } } }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label} ${fmt(c.raw * 1e6)}` } } }, scales: { x: { stacked: true }, y: { stacked: true } } } });
  } else {
  const ms = [...new Set(R.map((r) => r[0].slice(0, 7)))].sort(), cards = [...new Set(R.map((r) => r[1]))];
  CH.ccM = new Chart($("#cCcM"), { type: "bar", data: { labels: ms.map((x) => `${MTH[+x.slice(5)]} ${String(+x.slice(0, 4) + 543).slice(2)}`),
      datasets: cards.map((cd) => ({ label: "x" + cd, backgroundColor: CARDC[cd] || "#5B6B7F", stack: "s", data: ms.map((x) => R.filter((r) => r[1] === cd && r[0].startsWith(x)).reduce((t, r) => t + r[7], 0) / 1e6) })) },
    options: { maintainAspectRatio: false, onClick: (e, el) => { if (!el.length) return; const x = ms[el[0].index]; CCF.from = x + "-01"; CCF.to = x + "-31"; CCF.lim = 300; ccSync(); ccUpd(); },
      plugins: { legend: { labels: { boxWidth: 10 } }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label} ${fmt(c.raw * 1e6)}` } } }, scales: { x: { stacked: true, ticks: { maxRotation: 90, autoSkip: true } }, y: { stacked: true } } } });
  }
  // ประเภทการใช้จ่าย ก่อน / หลังตั้งมูลนิธิ ตามตัวกรอง (เดิมอยู่หน้าย่อยสรุปภาพรวม ; K3) — กดแถว = กรองประเภทนั้น
  { const op = !!$("#ccTyp details[open]"), TA = [...tp.entries()].sort((a, b) => b[1][0] - a[1][0]);
    $("#ccTyp").innerHTML = TA.length ? accd(`${IC("list", 16)} ประเภทการใช้จ่าย (ก่อน / หลังตั้งมูลนิธิ)`, `${fmt0(TA.length)} ประเภท`,
      `<div class="tblwrap" data-noxbar="1"><table><tr><th>ประเภท</th><th class="n">ยอด (บาท)</th><th class="n">ครั้ง</th><th class="n">ก่อนตั้ง</th><th class="n">หลังตั้ง</th></tr>${TA.map(([t, v]) => { const a2 = R.filter((r) => r[4] === t && r[0] >= cut).reduce((x, r) => x + r[7], 0);
        return `<tr class="click${CCF.types.has(t) ? " on" : ""}" data-ccty="${esc(t)}"><td><span class="dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${NATC[v[2]] || "#9E9E9E"}"></span> ${esc(t)}</td><td class="n">${fmt(v[0])}</td><td class="n">${fmt0(v[1])}</td><td class="n">${fmt(v[0] - a2)}</td><td class="n">${fmt(a2)}</td></tr>`; }).join("")}</table></div>`, op) : ""; }
  // ร้านค้ารายใหญ่ตามตัวกรอง
  const MR = [...mer.entries()].sort((a, b) => b[1][0] - a[1][0]);
  $("#ccMer").innerHTML = accd(`${IC("users", 16)} ร้านค้า / รายการ รวมตามชื่อ`, `${fmt0(MR.length)} ราย`,
    `<div class="tblwrap" data-noxbar="1"><table><tr><th>#</th><th>ร้านค้า / รายการ</th><th>ประเภท</th><th class="n">ครั้ง</th><th class="n">ยอด (บาท)</th></tr>${MR.slice(0, 50).map(([k, v], i) => `<tr class="click" data-ccq="${esc(k)}"><td>${i + 1}</td><td>${esc(k)}</td><td>${esc(v[2])}</td><td class="n">${fmt0(v[1])}</td><td class="n">${fmt(v[0])}</td></tr>`).join("")}</table></div>${MR.length > 50 ? `<p class="muted" style="font-size:.8rem">แสดง 50 อันดับแรก</p>` : ""}`);
  // ตาราง
  $("#ccCnt").textContent = R.length > CCF.lim ? `แสดง ${fmt0(CCF.lim)} / ${fmt0(R.length)} แถว` : "";   // K1 รอบมินิมอล: จำนวน/ยอดอยู่ในการ์ดด้านบนแล้ว
  $("#ccT tbody").innerHTML = R.slice(0, CCF.lim).map((r) => `<tr><td>${dTh(r[0])}</td><td><span class="dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${CARDC[r[1]] || "#5B6B7F"}"></span> x${esc(r[1])}</td><td>${esc(r[2])}</td><td><small>${esc(r[3])}</small></td><td><span class="dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${NATC[r[5]] || "#999"}" title="${esc(NATL[r[5]] || r[5])}"></span> ${esc(r[4])}</td><td>${esc(r[6])}</td><td class="n${r[7] < 0 ? " neg" : ""}">${fmt(r[7])}</td></tr>`).join("") || `<tr><td colspan="7" class="muted" style="text-align:center">ไม่พบรายการตามตัวกรอง</td></tr>`;
  $("#ccMore").innerHTML = R.length > CCF.lim ? `<button class="chip" id="ccMoreB" title="แสดงเพิ่ม">${IC("more", 14)} ${fmt0(Math.min(500, R.length - CCF.lim))}</button> <button class="chip" id="ccAllB" title="แสดงทั้งหมด">ทั้งหมด ${fmt0(R.length)}</button>` : "";
  CCR = R;
}
let CCR = [];
function ccTxClick(e) {
  const m = $("#main"), F = CCF, b = e.target.closest("button"), upd = () => { F.lim = 300; ccSync(); ccUpd(); };
  const th = e.target.closest("th[data-cs]");
  if (th) { const c = +th.dataset.cs, i = F.sort.findIndex((x) => x[0] === c);
    if (!e.shiftKey) F.sort = i < 0 ? [[c, CCOLS[c][2] === "t" ? 1 : -1]] : [[c, -F.sort[i][1]]];
    else if (i < 0) F.sort.push([c, CCOLS[c][2] === "t" ? 1 : -1]); else if (F.sort[i][1] === (CCOLS[c][2] === "t" ? 1 : -1)) F.sort[i][1] *= -1; else F.sort.splice(i, 1);
    ccSync(); return ccUpd(); }
  const ty = e.target.closest("tr[data-ccty]"); if (ty) { const t = ty.dataset.ccty; F.types.has(t) ? F.types.delete(t) : F.types.add(t); return upd(); }
  if (b && b.dataset.ccmv) { CCMV = b.dataset.ccmv; return ccUpd(); }
  const tr = e.target.closest("tr[data-ccq]"); if (tr) { F.q = tr.dataset.ccq; $("#ccQ").value = F.q; upd(); return $("#ccT").scrollIntoView({ behavior: "smooth", block: "start" }); }
  if (!b) { if (!e.target.closest("#ccF")) { $$("[data-ccp]", m).forEach((p) => (p.hidden = true)); $$("[data-ccd]", m).forEach((x) => x.classList.remove("open")); } return; }
  if (b.dataset.ccd) { const p = $(`[data-ccp="${b.dataset.ccd}"]`, m), was = p.hidden; $$("[data-ccp]", m).forEach((x) => (x.hidden = true)); $$("[data-ccd]", m).forEach((x) => x.classList.remove("open")); p.hidden = !was; b.classList.toggle("open", was); return; }
  const tog = (S, v) => (S.has(v) ? S.delete(v) : S.add(v));
  if (b.dataset.ccc) { tog(F.cards, b.dataset.ccc); return upd(); }
  if (b.dataset.cct) { if (b.dataset.cct === "*") { if (F.types.size) F.types.clear(); else $$("[data-cct]", m).forEach((x) => x.dataset.cct !== "*" && F.types.add(x.dataset.cct)); } else tog(F.types, b.dataset.cct); return upd(); }
  if (b.dataset.ccn) { tog(F.nats, b.dataset.ccn); return upd(); }
  if (b.dataset.ccy) { tog(F.ctry, b.dataset.ccy); return upd(); }
  if (b.dataset.ccpp) { const cut = DB.cut || "2022-06-25", p = b.dataset.ccpp; F.from = p === "after" ? cut : ""; F.to = p === "before" ? new Date(Date.parse(cut) - 864e5).toISOString().slice(0, 10) : ""; $("#ccYr").value = ""; return upd(); }
  if (b.id === "ccClr") { const keep = F.sort; CCF = CCF0(); CCF.sort = keep; $("#ccQ").value = ""; $("#ccMin").value = ""; $$("[data-cf]", m).forEach((x) => (x.value = "")); $("#ccYr").value = ""; ccSync(); return ccUpd(); }
  if (b.id === "ccCfx") { F.cf = {}; $$("[data-cf]", m).forEach((x) => (x.value = "")); return upd(); }
  if (b.id === "ccSr") { F.sort = [[0, -1]]; ccSync(); return ccUpd(); }
  if (b.id === "ccMoreB") { F.lim += 500; return ccUpd(); }
  if (b.id === "ccAllB") { F.lim = CCR.length; return ccUpd(); }
  if (b.id === "ccXl") { const rows = [CCOLS.map((c) => c[0])].concat(CCR.map((r) => [dTh(r[0]), "x" + r[1], r[2], r[3], r[4], NATL[r[5]] || r[5], r[6], r[7]]));
    return download2(ccFile(CCF), xlsxBlob("รายการบัตรเครดิต", rows, [12, 8, 36, 24, 30, 18, 12, 14])); }
}
// ชาร์ต "ค่าบัตรจ่ายโดยบัญชีใด" (ผู้สั่งงาน 18 พ.ย. 69): บัญชีต้นทาง -> บัตร + รายเดือน + รายการรายครั้ง ; กดแถวบัญชีต้นทางในตารางเพื่อดูเฉพาะบัญชีนั้น
/* ชาร์ตเส้นเงินย่อ ; จอแคบ (< 520px) วาดพอดีกว้าง ป้ายฝั่งซ้ายอยู่บนเส้น (มีขอบพื้นหลัง) + ปุ่มขยายเต็มจอ ซูม/เลื่อนได้ (ผู้ใช้แจ้ง 20 พ.ย. 69 "ชาร์ตในมือถือเลื่อนหุบขยายดูไม่ได้") */
const _mfc = document.createElement("canvas").getContext("2d");
const fitT = (t, w, f) => { t = String(t || ""); _mfc.font = f; if (_mfc.measureText(t).width <= w) return t; let s = t; while (s.length > 1 && _mfc.measureText(s + "…").width > w) s = s.slice(0, -1); return s + "…"; };
function miniFlow(el, L, R, links, hd, wFix) {                              // L, R: [{id, lab, sub, v, col}] ; links: [{a, b, v}]
  if (!wFix) el._mf = [L, R, links, hd];
  if (!wFix) el.classList.toggle("mfnar", (el.clientWidth || 760) < 520);
  const cw = el.clientWidth || 760, nar = !wFix && cw < 520;
  const W = wFix || (nar ? Math.max(280, cw) : Math.max(560, cw)), LW = nar ? 6 : W > 900 ? 360 : 200, bw = 14, pad = 8, tot = L.reduce((t, x) => t + x.v, 0) || 1;
  const H0 = Math.max(180, Math.max(L.length, R.length) * 48), sc = (H0 - pad * (Math.max(L.length, R.length) - 1)) / tot;
  const put = (A) => { let y = 22; A.forEach((n) => { n.h = Math.max(16, n.v * sc); n.y = y; n.o = y; y += Math.max(n.h, 26) + pad; }); return y; };   // ช่องป้าย 2 บรรทัดไม่ทับกัน
  const RLW = nar ? Math.min(175, Math.round(W * 0.47)) : W > 900 ? 300 : 170;
  const H = Math.max(put(L), put(R)), xL = LW, xR = W - RLW - bw, cut = (t, n) => (t.length > n ? t.slice(0, n - 1) + "…" : t);
  const byL = Object.fromEntries(L.map((n) => [n.id, n])), byR = Object.fromEntries(R.map((n) => [n.id, n]));
  let svg = `<text x="${nar ? xL : xL + bw}" y="13" text-anchor="${nar ? "start" : "end"}" class="flh">${hd ? hd[0] : "บัญชีที่จ่าย"}</text><text x="${xR}" y="13" class="flh">${hd ? hd[1] : "บัตรเครดิต"}</text>`;
  links.forEach((l) => { const a = byL[l.a], b = byR[l.b]; if (!a || !b) return; const th = Math.max(1, l.v * sc), y0 = a.o + th / 2, y1 = b.o + th / 2, mx = (xL + bw + xR) / 2; a.o += th; b.o += th;
    svg += `<path class="fl" d="M${xL + bw},${y0.toFixed(1)} C${mx},${y0.toFixed(1)} ${mx},${y1.toFixed(1)} ${xR},${y1.toFixed(1)}" stroke="${a.col}" stroke-width="${th.toFixed(1)}" data-tip="${esc(a.lab)} → ${esc(b.lab)} : ${fmt(l.v)} บาท (${fmt0(l.n)} ครั้ง)"><title>${esc(a.lab)} → ${esc(b.lab)} : ${fmt(l.v)} บาท (${fmt0(l.n)} ครั้ง)</title></path>`; });
  const lx = nar ? xL + bw + 6 : xL - 6, la = nar ? "start" : "end", lc = nar ? " flhalo" : "", F1 = "600 12px Sarabun, sans-serif", F2 = "400 11px Sarabun, sans-serif";
  const tL = (t, f) => (nar ? fitT(t, xR - xL - bw - 14, f) : f === F1 ? cut(t, W > 900 ? 44 : 24) : t), tR = (t, f) => (nar ? fitT(t, RLW - 8, f) : f === F1 ? cut(t, 34) : t);
  L.forEach((n) => { svg += `<g><rect x="${xL}" y="${n.y.toFixed(1)}" width="${bw}" height="${n.h.toFixed(1)}" rx="3" fill="${n.col}"/><text x="${lx}" y="${(n.y + n.h / 2 - 3).toFixed(1)}" text-anchor="${la}" class="fl1${lc}">${esc(tL(n.lab, F1))}</text><text x="${lx}" y="${(n.y + n.h / 2 + 12).toFixed(1)}" text-anchor="${la}" class="fl2${lc}">${esc(tL(M(n.v) + " · " + n.sub, F2))}</text></g>`; });
  R.forEach((n) => { svg += `<g data-mfr="${esc(n.id)}"${el && el._onR ? ' class="mfr"' : ""}><rect x="${xR}" y="${n.y.toFixed(1)}" width="${bw}" height="${n.h.toFixed(1)}" rx="3" fill="${n.col}"/><text x="${xR + bw + 6}" y="${(n.y + n.h / 2 - 3).toFixed(1)}" class="fl1">${esc(tR(n.lab, F1))}</text><text x="${xR + bw + 6}" y="${(n.y + n.h / 2 + 12).toFixed(1)}" class="fl2">${esc(tR(M(n.v) + " · " + n.sub, F2))}</text></g>`; });
  const sv = `<svg width="${W}" height="${Math.ceil(H + 6)}" viewBox="0 0 ${W} ${Math.ceil(H + 6)}">${svg}</svg>`;
  if (wFix) return sv;
  el.innerHTML = sv + `<button class="ibx sm mfz" type="button" title="ขยายดูเต็มจอ (ซูม / เลื่อนได้)" aria-label="ขยายดูเต็มจอ">${IC("zoom", 15)}</button>`;
}
document.addEventListener("click", (e) => { const g = e.target.closest("g.mfr[data-mfr]"); if (!g) return; const sv = g.closest("svg"), el = sv && sv.parentNode; if (el && el._onR) { e.stopPropagation(); el._onR(g.dataset.mfr); } });   // กดกล่องปลายทางของชาร์ตเส้นเงินย่อ (หน้าแรก) = รายการย่อย
function openSvg(title, html, w) {                                          // เปิดชาร์ต SVG ในตัวดูภาพเต็มจอ (ปุ่ม − / + / พอดีจอ / 100% + เลื่อนได้ 2 แกน)
  const box = $("#viewerBox"); box.innerHTML = `<div class="svgv">${html}</div>`; VIM = { w, title }; $("#viewerCap").textContent = title; $("#viewer").hidden = false; vZoom(0);
}
document.addEventListener("click", (e) => { const b = e.target.closest(".mfz"); if (!b) return; const el = b.parentNode, a = el && el._mf; if (!a) return; e.stopPropagation();
  const card = el.closest("div:not(.flowbox)"), sec = card && card.parentNode && card.parentNode.querySelector("h2, .sech, h3"), t = (sec && sec.textContent.trim()) || "ชาร์ตเส้นเงิน";
  openSvg(t, miniFlow(el, ...a, 980), 980); });
function ccPayView(C) {
  const box = $("#ccPay"); if (!box) return;
  const P = (C.pay && C.pay.list) || [];
  if (!P.length) { box.innerHTML = ""; return; }
  const NONE = "(ไม่พบ)", nm = Object.fromEntries(C.pay.src.map((s) => [s.acc, s])), key = (r) => r[3] || NONE;
  const srcs = [...new Set(P.map(key))], sel = srcs.includes(CCS) || (CCS && /^\(/.test(CCS)) ? (srcs.includes(CCS) ? CCS : NONE) : "";
  const rows = P.filter((r) => !sel || key(r) === sel), tot = rows.reduce((t, r) => t + r[2], 0);
  const lab = (k) => (k === NONE ? "ไม่พบบัญชีต้นทาง" : (nm[k] ? nm[k].name : k).replace(/^KBNK /, "KBANK ")), col = (k) => (k === NONE ? "#9AA5B4" : nm[k] && nm[k].t1 ? "#B3261E" : "#00264D");
  const CARDC = { "4615": "#1565C0", "4260": "#6A1B9A", "6834": "#00897B", "7787": "#F9A825" }, cinfo = Object.fromEntries((C.card_info || []).map((c) => [c.card, c]));
  const HOWL = ["", "เลขบัญชีบัตร", "ยอด + วันที่", "ถอนเงินสด → เคาน์เตอร์", "ไม่พบ"];
  const isAcc = sel && sel !== NONE && DB.accounts.some((a) => dg(a.acc) === dg(sel));
  box.innerHTML = `<h2>${IC("flow")} ค่าบัตรจ่ายโดยบัญชีใด <small>${sel ? esc(lab(sel)) : "ทุกบัญชี"} · ${fmt0(rows.length)} ครั้ง · ${fmt(tot)} บาท</small></h2>
  <div class="fline" style="margin-bottom:8px">${fSel('id="ccSrc"', sel, `ทุกบัญชีต้นทาง · ${fmt0(P.length)} ครั้ง`, srcs.map((k) => [k, `${lab(k)} · ${fmt0(P.filter((r) => key(r) === k).length)} ครั้ง`]))}
    ${isAcc ? `<button class="chip" data-ccg="${esc(sel)}">${IC("flow", 13)} ดูในหน้าวิเคราะห์</button>` : ""}</div>
  <div class="lab hasx" style="margin:0 0 6px"><span>${CCPV === "m" ? `รายเดือน (ล้านบาท) — ${sel ? "แยกตามบัตร" : "แยกตามบัญชีที่จ่าย"}` : "บัญชีที่จ่าย → บัตร"}</span><span class="seg sm"><button type="button" data-ccpv="f" class="${CCPV !== "m" ? "on" : ""}">ชาร์ตเส้น</button><button type="button" data-ccpv="m" class="${CCPV === "m" ? "on" : ""}">รายเดือน</button></span></div>
  ${CCPV === "m" ? `<div class="card"><div class="chartbox"><canvas id="cCcP"></canvas></div></div>` : `<div class="card flowcard"><div id="ccFl" class="flow"></div></div>`}
  ${accd(`${IC("list", 16)} รายการชำระรายครั้ง`, `${fmt0(rows.length)} ครั้ง`, `<div class="tblwrap tall"><table><tr><th>วันเวลาโอน (ธนาคาร)</th><th>บัญชีที่จ่าย</th><th>บัตร</th><th class="n">ยอด (บาท)</th><th>วิธีจับคู่</th></tr>${rows.map((r) => `<tr><td>${ccTm(r[0])}</td><td>${nm[r[3]] && nm[r[3]].t1 ? `<b style="color:var(--red)">${esc(lab(key(r)))}</b>` : esc(lab(key(r)))}</td><td>x${esc(r[1])}</td><td class="n">${fmt(r[2])}</td><td>${HOWL[r[4]] || ""}</td></tr>`).join("")}</table></div>`, !!sel)}`;
  const agg = (kf) => { const m = new Map(); rows.forEach((r) => { const k = kf(r), e = m.get(k) || [0, 0]; e[0] += r[2]; e[1]++; m.set(k, e); }); return m; };
  const aL = agg(key), aR = agg((r) => r[1]), aK = agg((r) => key(r) + "|" + r[1]);
  const L = [...aL.entries()].sort((a, b) => b[1][0] - a[1][0]).map(([k, v]) => ({ id: k, lab: lab(k), sub: `${fmt0(v[1])} ครั้ง`, v: v[0], col: col(k) }));
  const R = [...aR.entries()].sort((a, b) => b[1][0] - a[1][0]).map(([k, v]) => ({ id: k, lab: cinfo[k] ? cinfo[k].full : "x" + k, sub: `${fmt0(v[1])} ครั้ง`, v: v[0], col: CARDC[k] || "#5B6B7F" }));
  const links = [...aK.entries()].map(([k, v]) => ({ a: k.split("|")[0], b: k.split("|")[1], v: v[0], n: v[1] })).sort((a, b) => L.findIndex((x) => x.id === a.a) - L.findIndex((x) => x.id === b.a) || R.findIndex((x) => x.id === a.b) - R.findIndex((x) => x.id === b.b));
  if ($("#ccFl")) miniFlow($("#ccFl"), L, R, links);
  enhance && enhance(box);
  if (CH.ccP) { CH.ccP.destroy(); delete CH.ccP; }
  if (!$("#cCcP")) return;
  const ms = [...new Set(rows.map((r) => String(r[0]).slice(0, 7)))].sort(), ser = sel ? R.map((x) => [x.id, x.lab, x.col, (r) => r[1]]) : L.map((x) => [x.id, x.lab, x.col, key]);
  CH.ccP = new Chart($("#cCcP"), { type: "bar", data: { labels: ms.map((m) => `${MTH[+m.slice(5)]} ${String(+m.slice(0, 4) + 543).slice(2)}`),
      datasets: ser.map(([id, l, c, kf]) => ({ label: l.length > 40 ? l.slice(0, 39) + "…" : l, backgroundColor: c, stack: "s", data: ms.map((m) => rows.filter((r) => String(r[0]).slice(0, 7) === m && kf(r) === id).reduce((t, r) => t + r[2], 0) / 1e6) })) },
    options: { maintainAspectRatio: false, onClick: (ev, els) => { const p = CH.ccP.getElementsAtEventForMode(ev, "nearest", { intersect: true }, true)[0] || els[0]; if (!p) return;
        const m = ms[p.index], [id, l, , kf] = ser[p.datasetIndex], R = rows.filter((r) => String(r[0]).slice(0, 7) === m && kf(r) === id), host = detHost($("#cCcP").closest(".card"), "ccP"); host._go = null;
        xtMount(host, { id: "chd-ccP", title: `รายการชำระ · ${MTH[+m.slice(5)]} ${+m.slice(0, 4) + 543} · ${l}`, rows: R, noBar: true, sort0: [[0, 1]], note: "กดแถว = หน้าวิเคราะห์เส้นเงินของบัญชีที่จ่าย (วันเดียวกัน ค้นหาเลขบัญชีบัตร)",
          cols: [["วันเวลาโอน (ธนาคาร)", (r) => String(r[0]), "t", (r) => ccTm(r[0])], ["บัญชีที่จ่าย", (r) => lab(key(r)), "t"], ["บัตร", (r) => "x" + r[1], "t"], ["ยอด (บาท)", (r) => r[2], "a", (r) => `<b>${fmt(r[2])}</b>`], ["วิธีจับคู่", (r) => HOWL[r[4]] || "", "t"], ["", () => "", "x", () => `<span class="gchev">${IC("route", 15)}</span>`]],
          sum: (Q) => `รวม ${M(Q.reduce((t, r) => t + r[2], 0))}`, post: detPost(false), rowAttr: () => 'class="click"',
          onRow: (r) => { const ai = DB.accounts.findIndex((a) => dg(a.acc) === dg(r[3])), d = String(r[0]).slice(0, 10), ci_ = (C.card_info || []).find((c) => c.card === r[1]); if (ai >= 0) anaGo({ from: d, to: d, accs: [ai] }, ci_ ? ci_.acc : ""); else toast("บัญชีที่จ่ายยังไม่มี statement ในระบบ"); } });
        detScroll(host); },
      scales: { x: { stacked: true, ticks: { maxRotation: 90, autoSkip: true } }, y: { stacked: true, title: { display: true, text: "ล้านบาท" } } }, plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label} ${fmt(c.raw * 1e6)}` } } } } });
}
const NATC = { per: "#B3261E", chr: "#1B7A4A", fin: "#9E9E9E" };
const ccTm = (t) => (String(t).length > 10 ? `${dTh(String(t).slice(0, 10))} ${String(t).slice(11)}` : dTh(t));
function ccBlock(C) {
  const nat = Object.fromEntries(C.nature.map((x) => [x.k, x])), t1 = C.pay.src.filter((s) => s.t1).reduce((t, s) => t + s.amt, 0);
  const CI = C.card_info || [], RF = C.card_refunds || [], rfSum = RF.reduce((t, r) => t + r.amt, 0), over = CI.reduce((t, c) => t + (c.bal < 0 ? -c.bal : 0), 0);
  const trips = C.trips.reduce((t, x) => t + x.amt, 0);
  const HEAD = `<h2>${IC("card")} การใช้บัตรเครดิต ${esc(C.holder || "")} <small>KBANK VISA x${C.cards.map((c) => c.card).join(" / x")} · ${dTh(C.range[0])} – ${dTh(C.range[1])} · statement ${C.files} ฉบับ</small></h2>`;
  const PAY = `${CI.length ? `<h2>${IC("card")} บัตรแต่ละใบ ${infoI("เลขบัญชีบัตรใน statement ธนาคาร = 6 หลักแรก + 4 หลักท้ายของเลขบัตร")}</h2>
  <div class="tblwrap"><table><tr><th>เลขบัตร</th><th>บัญชีบัตร (statement ธนาคาร)</th><th>ประเภท</th><th>ช่วงรายการ</th><th class="n">ใช้จ่ายสุทธิ</th><th class="n">ชำระเข้าบัตร</th><th class="n">จากบัญชีรับบริจาค</th><th class="n">ยอดคงค้างล่าสุด</th></tr>
    ${CI.map((c) => `<tr><td><b>${esc(c.full)}</b></td><td>KBANK ${esc(c.acc)}</td><td>${esc(c.ctype)}</td><td>${dTh(c.first)} – ${dTh(c.last)} <small class="muted">(${c.stmts} ฉบับ)</small></td><td class="n">${fmt(c.amt)}</td><td class="n">${fmt(c.pay)}</td><td class="n">${c.pay_t1 ? `<b style="color:var(--red)">${fmt(c.pay_t1)}</b>` : ""}</td><td class="n">${c.bal < 0 ? `<b>${fmt(c.bal)}</b><br><small class="muted">ชำระเกิน</small>` : fmt(c.bal || 0)}</td></tr>`).join("")}</table></div>
  ${RF.length ? `<p class="muted" style="font-size:.86rem;margin:.5em 0 0">${IC("warn", 14)} ยอดเงินเกินในบัตรที่โอนคืนเข้าบัญชีเงินฝาก: ${RF.map((r) => `บัตร x${r.card} ${dTh(r.d)} <b>${fmt(r.amt)}</b> บาท → ${esc((r.name || "ไม่พบใน statement ธนาคาร").replace(/^KBNK /, "KBANK "))}${r.time ? " (" + esc(r.time) + ")" : ""}`).join(" ; ")}</p>` : ""}` : ""}
  <h2>${IC("bank")} เงินที่ใช้ชำระค่าบัตรมาจากบัญชีใด ${infoI("จับคู่ statement ธนาคาร ยอดเท่ากัน ห่าง ≤ 3 วัน" + ((C.pay.how || []).length ? " · วิธีจับคู่: " + C.pay.how.map((h) => `${h.how} ${fmt(h.amt)} บาท (${fmt0(h.n)} ครั้ง)`).join(" · ") : "") + " · กดแถว = ชาร์ตการชำระของบัญชีนั้น")}</h2>
  <div class="tblwrap"><table><tr><th>บัญชีต้นทาง</th><th class="n">ยอด (บาท)</th><th class="n">ครั้ง</th><th class="n">ก่อนตั้งมูลนิธิ</th><th class="n">หลังตั้งมูลนิธิ</th></tr>
    ${C.pay.src.map((s) => `<tr class="click" data-ccs="${esc(s.acc)}" title="กดเพื่อดูชาร์ตการชำระของบัญชีนี้"><td>${s.t1 ? `<b style="color:var(--red)">${esc(s.name.replace(/^KBNK /, "KBANK "))}</b> <span class="badge r">บัญชีรับบริจาค</span>` : esc(s.name.replace(/^KBNK /, "KBANK "))}</td><td class="n">${fmt(s.amt)}</td><td class="n">${fmt0(s.n)}</td><td class="n">${fmt(s.before)}</td><td class="n">${fmt(s.after)}</td></tr>`).join("")}
    ${(C.pay.bank_unmatched.by || []).map((r) => `<tr><td>${esc(r[0].replace(/^KBNK /, "KBANK "))} <small class="muted">(ไม่อยู่ใน statement บัตรชุดนี้)</small></td><td class="n">${fmt(r[1])}</td><td class="n">${fmt0(r[2])}</td><td></td><td></td></tr>`).join("")}</table></div>
  ${(C.pay.cash || []).map((c) => `<p style="font-size:.9rem;margin:.4em 0 0">${IC("warn", 14)} ชำระบัตร x${c.card} ที่เคาน์เตอร์ <b>${fmt(c.amt)}</b> บาท เมื่อ ${dTh(c.d)} ตรงกับการถอนเงินสดยอดเท่ากันจาก <b style="color:var(--red)">${esc(c.name.replace(/^KBNK /, "KBANK "))}</b> เวลา ${esc(c.time)}</p>`).join("")}
  <div id="ccPay"></div>
  ${(C.pay_big || []).length || (C.trace || []).length ? `<h2>${IC("clock")} ตารางเวลาเส้นเงินที่ใช้ชำระค่าบัตร ${infoI("ส่วนสืบสวน · เวลาจาก statement ธนาคาร (รายการในบัตรมีเฉพาะวันที่)")}</h2>` : ""}
  ${(C.pay_big || []).length ? accd(`${IC("list", 16)} รายการชำระค่าบัตรตั้งแต่ 300,000 บาท เรียงตามเวลา`, `${C.pay_big.length} รายการ · ${M(C.pay_big.reduce((t, x) => t + x.amt, 0))}`,
    `<div class="tblwrap"><table><tr><th>วันเวลาโอน (ธนาคาร)</th><th>บัญชีต้นทาง</th><th>บัตร</th><th class="n">ยอดชำระ (บาท)</th><th>วิธีจับคู่</th><th>รายการใช้บัตรวันเดียวกัน / ใกล้เคียง</th></tr>${C.pay_big.map((x) => `<tr><td>${ccTm(x.t)}</td><td>${x.t1 ? `<b style="color:var(--red)">${esc(x.src.replace(/^KBNK /, "KBANK "))}</b>` : esc(x.src.replace(/^KBNK /, "KBANK "))}</td><td>x${esc(x.card)}</td><td class="n"><b>${fmt(x.amt)}</b></td><td>${["", "เลขบัญชีบัตร", "ยอด + วันที่", "ถอนเงินสด → เคาน์เตอร์", "ไม่พบ"][x.how] || ""}</td><td>${esc(x.use || "")}</td></tr>`).join("")}</table></div>`) : ""}
  ${(C.trace || []).map((t) => accd(`${IC("route", 16)} ${esc(t.title)}`, `${t.rows.length} แถว`,
    `<p class="muted" style="font-size:.84rem;margin:0 0 6px">${esc(t.note)}</p>${(t.leads || []).length ? `<div class="lab" style="color:var(--red)">${IC("search", 14)} เบาะแสที่พบ</div><ul style="margin:.2em 0 .6em 1.1em;padding:0;font-size:.9rem">${t.leads.map((l) => `<li>${esc(l.replace(/KBNK /g, "KBANK "))}</li>`).join("")}</ul>` : ""}
    <div class="tblwrap"><table><tr><th>วันเวลา</th><th>บัญชี / บัตร</th><th>รายการ / คู่โอน</th><th class="n">เงินเข้า</th><th class="n">เงินออก / ใช้บัตร</th><th class="n">คงเหลือ</th><th>หมายเหตุ</th></tr>${t.rows.map((r) => `<tr${r.note ? ' style="background:#FFF4CC"' : ""}><td>${ccTm(r.t)}</td><td>${r.t1 ? `<b style="color:var(--red)">${esc(r.src.replace(/^KBNK /, "KBANK "))}</b>` : esc(r.src.replace(/^KBNK /, "KBANK "))}</td><td>${esc(r.desc.replace(/KBNK /g, "KBANK "))}</td><td class="n">${r.in ? fmt(r.in) : ""}</td><td class="n">${r.out ? fmt(r.out) : ""}</td><td class="n">${r.bal == null ? "" : fmt(r.bal)}</td><td><b>${esc(r.note || "")}</b></td></tr>`).join("")}</table></div>`)).join("")}
`;
  return { HEAD: HEAD.replace("</h2>", ` ${infoI(CCNOTE)}</h2>`), PAY };
}
const CCNOTE = "จัดประเภทจากชื่อร้านค้าตาม statement บัตร (ไม่ใช่รายการสินค้าจริง) ต้องยืนยันด้วยใบเสร็จ ; รายงานฉบับเต็ม + Excel Pivot อยู่ในโฟลเดอร์ 4_รายงานนำเสนอ/8_บัตรเครดิต";
/* ---------- งานและความคืบหน้า (รวม 2 เมนู ; ผู้สั่งงาน 18 พ.ย. 69) : ตารางงานเดียว กรองได้ การ์ดมีตัวเลข ---------- */
let WF = { type: "", st: "", own: "", q: "" };
const WST = { done: ["เสร็จแล้ว", "g", smc("grn", "#1B7A4A")], doing: ["กำลังดำเนินการ", smk("b", ""), "#1565C0"], wait: ["รอผล / รอนัด", "y", smc("yel", "#E0A800")], todo: ["ยังไม่เสร็จ / ต้องทำ", smk("", "r"), smc("gry", "#B3261E")], none: ["ไม่ระบุสถานะ", "", "#9E9E9E"] };
function workRows() {
  const R = [], today = isoNow().slice(0, 10);
  if (window.meetWork) try { meetWork().forEach((r) => R.push(r)); } catch (e) { }   // คำสั่งการจากที่ประชุม (meet.js) — อยู่กลุ่มแรกของงานค้าง
  const stOf = (s, dflt) => (!s ? dflt : /มาพบแล้ว|เรียบร้อย|เสร็จ|ได้แล้ว|แล้วเสร็จ/.test(s) ? "done" : /ยังไม่/.test(s) ? "todo" : /รอ|ออกแล้ว|ขอแล้ว|นัด/.test(s) ? "wait" : "doing");
  C.todo.forEach((t) => R.push({ type: t.extra2 || "งานผู้วิเคราะห์ (ในเว็บ)", ic: "clock", title: t.title, detail: t.detail || "", own: t.extra1 || "", date: t.date || "", stx: t.status || "ต้องทำ",
    st: /เสร็จ/.test(t.status || "") ? "done" : /รอ/.test(t.status || "") ? "wait" : /กำลัง|ดำเนิน/.test(t.status || "") ? "doing" : "todo", sec: "todo", id: t.id }));
  C.done.forEach((t) => R.push({ type: "งานผู้วิเคราะห์ (ในเว็บ)", ic: "check", title: t.title, detail: t.detail || "", own: t.extra1 || "", date: t.date || "", stx: t.status || "เสร็จแล้ว", st: "done", sec: "done", id: t.id }));
  progTasks().forEach((t) => R.push({ type: "งานชุดทำคดี", ic: "check", title: (t.no ? t.no + ". " : "") + t.title, detail: [t.detail, t.prob ? "ปัญหา: " + t.prob : "", t.note].filter(Boolean).join(" · "), own: t.owner, date: t.date || "", stx: t.due || "", st: t.st === "none" ? "none" : t.st }));
  tsSus().forEach((r) => R.push({ type: "หมายเรียกผู้ต้องหา", ic: "scale", title: r.name, detail: [r.issue, r.off, r.note].filter(Boolean).join(" · "), own: r.off || "", date: pDate(r.date) || "", stx: r.st, st: stOf(r.st, pDate(r.date) > today ? "wait" : "none") }));
  tsWit().forEach((s) => s.rows.forEach((r) => R.push({ type: "หมายเรียกพยาน", ic: "users", title: r.name, detail: [s.title, r.sub, r.note].filter(Boolean).join(" · "), own: r.off || "", date: pDate(r.date) || "", stx: r.st, st: stOf(r.st, pDate(r.date) > today ? "wait" : "none") })));
  tsAnu().forEach((r) => R.push({ type: "หมายเรียกเอกสาร / รถ", ic: "doc", title: r.name, detail: r.prov, own: "", date: pDate(r.meet) || "", stx: r.meet ? "นัด " + r.meet : "", st: pDate(r.meet) && pDate(r.meet) > today ? "wait" : "none" }));
  ((DB.cc && DB.cc.card_info) || []).filter((c) => c.bal < -0.005).forEach((c) => R.push({ type: "เสนออายัดทรัพย์สิน", ic: "lock", title: `เสนออายัดยอดชำระเกินในบัตรเครดิต ${c.full} จำนวน ${fmt(-c.bal)} บาท`,
    detail: `ยอดคงค้างติดลบ ณ รอบบิล ${dTh(c.bal_date)} · เงินชำระเข้าบัตรมาจากบัญชีรับบริจาค ${fmt(c.pay_t1)} บาท · ขอยอดปัจจุบันและรายการหลังรอบบิลจากธนาคารก่อน แล้วเสนอ พงส. อายัด + ระงับการคืนเงิน`,
    own: "", date: "", stx: "ยังไม่อยู่ในรายการอายัด", st: "todo", go: "asset" }));
  accRows().rows.forEach((r) => R.push({ type: "ขอข้อมูลบัญชี (STM)", ic: "bank", k: r.k, g: r.g, title: `${r.bank} ${r.acc} ${r.name}`.trim(),
    detail: [r.sheet && r.sheet.ref ? "หนังสือ " + r.sheet.ref : "", r.sheet && r.sheet.wd ? "ถอนเงิน: " + r.sheet.wd : "", r.sheet ? r.sheet.note : "", r.fz ? `อายัด ${fmt(r.fz.amt)} บาท` : ""].filter(Boolean).join(" · "),
    own: "", date: "", stx: r.st, st: r.ai >= 0 || r.cc ? "done" : /รอนำเข้า/.test(r.st) ? "doing" : /ขอแล้ว|รอ/.test(r.st) ? "wait" : "todo", go: "acct" }));
  tsCo().forEach((r) => R.push({ type: "หมายเรียกนิติบุคคล", ic: "build", title: r.name, detail: r.type, own: "", date: "", stx: "", st: "none" }));
  return R;
}
/* งาน / ความคืบหน้า รุ่นมินิมอล 2 ธ.ค. 69 (ผู้ใช้สั่ง "มินิมอล ดูง่าย ตัวอักษรน้อย ดูหัวข้องานแท็บงานค้างได้สวยงาม" + ย้าย ขอ statement มาเป็นแท็บในหน้านี้ ไม่มีเมนูแยก):
   แถบบน = % งานเสร็จ + แถบสถานะ (ชิปสถานะ = กรองรายการ) ; แท็บ WKV: todo = งานค้างจัดกลุ่มตามหมวดงาน (กล่องยุบ-ขยาย 1 แถว = 1 งาน) / all = ตารางทุกงาน (XT ค้นหา-กรอง-Excel) / stm = ตารางขอ statement (pStmReq ใน shell.js)
   งานหมวด "ขอข้อมูลบัญชี (STM)" ไม่ปนในแท็บงาน (อยู่แท็บ ขอ statement) ; go("stmreq") = เปิดเมนู คุมข้อมูล STM (หน้า stmc ตารางเดียวกับแท็บ stm ; 3 ธ.ค. 69) ของหน้านี้ */
let WKV = "todo", WKQ = "", WKS = "", WKC = new Set(), WKM = new Set();
const WK_STM = "ขอข้อมูลบัญชี (STM)", WK_T = [["todo", "งานค้าง", "clock"], ["all", "ทั้งหมด", "list"]], WK_OPEN = ["todo", "doing", "wait"], WK_MEET = "คำสั่งการผู้บังคับบัญชา";   // WK2 รอบมินิมอล 6 ธ.ค. 69: ไม่มีแท็บขอ statement (อยู่หน้าตารางบัญชี)
function pWork() {
  if (WKV === "stm") WKV = "todo";                                      // 3 ธ.ค. 69: ตารางขอ statement รวมอยู่ในหน้า บัญชี / บุคคล › ตารางบัญชี แล้ว (แท็บนี้ = ทางลัด)
  const ALL = workRows(), R = ALL.filter((r) => r.type !== WK_STM), SR = ALL.filter((r) => r.type === WK_STM), m = $("#main");
  const V = WKV === "stm" ? SR : R, n = (k) => V.filter((r) => r.st === k).length, pct = V.length ? Math.round(n("done") / V.length * 100) : 0;   // แถบสรุปตามแท็บ: งาน หรือ การขอ statement
  const cnt = { todo: R.filter((r) => WK_OPEN.includes(r.st)).length, all: R.length, stm: SR.filter((r) => r.st !== "done").length };
  m.innerHTML = `<div class="ahd"><h2>${IC("list")} งานและความคืบหน้า ${syncBtn()}</h2><button class="btn" onclick="editItem('todo')">+ เพิ่มงาน</button></div>
  <div class="card wksum"><span class="pct">${pct}%</span><span class="bar">${Object.entries(WST).map(([k, v]) => `<i style="width:${V.length ? (n(k) / V.length * 100).toFixed(1) : 0}%;background:${v[2]}" title="${v[0]} ${n(k)}"></i>`).join("")}</span>
    <span class="lg">${WKV === "stm" ? `<span class="muted">มี statement ในระบบ ${fmt0(n("done"))} / ${fmt0(V.length)} บัญชี</span>` : [["todo", "ต้องทำ"], ["doing", "กำลังทำ"], ["wait", "รอผล"], ["done", "เสร็จ"]].filter(([k]) => n(k)).map(([k, l]) => `<button class="chip gchip${WKV === "todo" && WKS === k ? " on" : ""}" data-wks="${k}" style="--c:${WST[k][2]}"><span class="dot" style="background:${WST[k][2]}"></span>${l} <b>${fmt0(n(k))}</b></button>`).join("")}</span></div>
  <div class="subnav wktabs">${WK_T.map(([k, l, ic]) => `<button class="chip${WKV === k ? " on" : ""}" data-wkv="${k}">${IC(ic, 15)} ${l} <small>${fmt0(cnt[k])}</small></button>`).join("")}</div>
  <div id="wkB"></div>`;
  const B = $("#wkB");
  if (WKV === "all") wkTable(B, R); else wkList(B, R);
  m.onclick = (e) => { const b = e.target.closest("button"); if (b && tsClick(b)) return;
    const v = e.target.closest("[data-wkv]"); if (v) { if (v.dataset.wkv === "stm") return go("stmreq"); WKV = v.dataset.wkv; return render(); }
    const s = e.target.closest("[data-wks]"); if (s) { WKS = WKV === "todo" && WKS === s.dataset.wks ? "" : s.dataset.wks; WKV = "todo"; return render(); } };
}
function wkList(B, R) {                                                  // งานค้างจัดกลุ่มตามหมวดงาน ; WKS = ดูเฉพาะสถานะที่เลือกจากชิป (รวม เสร็จ)
  const today = isoNow().slice(0, 10), ord = { todo: 0, doing: 1, wait: 2, done: 3, none: 4 }; let tm;
  B.innerHTML = `<label class="sbox wkq">${IC("search", 16)}<input type="search" id="wkQ" value="${esc(WKQ)}" placeholder="ค้นหางาน"></label><div id="wkG"></div>`;
  const row = (r) => { const late = r.late || (r.sec === "todo" && r.date && r.date < today && r.st !== "done"), meta = [r.own ? esc(r.own) : "", r.date ? `<span class="${late ? "late" : ""}">${dTh(r.date)}</span>` : "", r.stx && r.stx !== WST[r.st][0] ? esc(r.stx) : ""].filter(Boolean);
    return `<div class="wkr${r.sec || r.go || r.mid ? " click" : ""}" data-wki="${R.indexOf(r)}"><span class="dot" style="background:${WST[r.st][2]}" title="${esc(WST[r.st][0])}"></span><span class="wkt"><b>${esc(r.title)}</b>${r.detail ? `<small>${esc(r.detail.slice(0, 220))}</small>` : ""}</span><span class="wkm">${meta.join(" · ")}</span></div>`; };
  const draw = () => { const q = WKQ.trim().toLowerCase();
    const L = R.filter((r) => (WKS ? r.st === WKS : WK_OPEN.includes(r.st)) && (!q || `${r.title} ${r.detail} ${r.own} ${r.type} ${r.stx}`.toLowerCase().includes(q)));
    const MT = !q && window.meetWork ? L.filter((r) => r.type === WK_MEET) : [], ml = MT.filter((r) => r.late).length;
    const types = [...new Set(R.map((r) => r.type))].filter((t) => L.some((r) => r.type === t) && !(MT.length && t === WK_MEET));
    $("#wkG").innerHTML = (MT.length ? `<button class="wkmeet" data-wkgo="meet" title="เปิดหน้าประชุม / คำสั่งการ">${IC("users", 16)}<span>${WKS ? WST[WKS][0].split(" /")[0] : "คำสั่งการค้าง"}</span><b>${fmt0(MT.length)}</b>${ml ? `<span class="late">เกินกำหนด ${fmt0(ml)}</span>` : ""}<span class="wkgo">›</span></button>` : "") + types.map((t) => { const all = R.filter((r) => r.type === t), v = L.filter((r) => r.type === t).sort((a, b) => ord[a.st] - ord[b.st] || String(a.date || "9").localeCompare(String(b.date || "9"))),
      d = all.filter((r) => r.st === "done").length, more = WKM.has(t) || !!q, show = more ? v : v.slice(0, 6);
      return `<div class="wkg" data-wkg="${esc(t)}">` + accd(`${IC(all[0].ic, 16)} ${esc(t)}`, `<span class="wkbar"><i style="width:${all.length ? d / all.length * 100 : 0}%"></i></span><b>${fmt0(v.length)}</b> <small>${WKS ? WST[WKS][0].split(" /")[0] : "ค้าง"} · เสร็จ ${d}/${all.length}</small>`,
        `<div class="wkl">${show.map(row).join("")}</div>${v.length > 6 && !q ? `<div class="wkmore"><button class="chip" data-wkm="${esc(t)}" title="${more ? "แสดงน้อยลง" : "แสดงทั้งหมด"}">${more ? IC("less", 14) : `${IC("more", 14)} ${fmt0(v.length - 6)}`}</button></div>` : ""}`, !WKC.has(t)) + `</div>`; }).join("")
      || (MT.length ? "" : `<p class="muted" style="text-align:center;margin:26px 0">${q ? "ไม่พบงานตามคำค้น" : WKS ? "ไม่มีงานในสถานะนี้" : "ไม่มีงานค้าง"}</p>`);
    $$(".wkg > details", B).forEach((x) => (x.ontoggle = () => { const t = x.parentElement.dataset.wkg; x.open ? WKC.delete(t) : WKC.add(t); })); };
  B.oninput = (e) => { if (e.target.id === "wkQ") { WKQ = e.target.value; clearTimeout(tm); tm = setTimeout(draw, 200); } };
  B.onclick = (e) => { const mm = e.target.closest("[data-wkm]"); if (mm) { const t = mm.dataset.wkm; WKM.has(t) ? WKM.delete(t) : WKM.add(t); return draw(); }
    if (e.target.closest("[data-wkgo]")) return go("meet");
    const w = e.target.closest("[data-wki]"); if (w && !e.target.closest("button")) { const r = R[+w.dataset.wki]; if (!r) return; if (r.mid && window.meetFocus) meetFocus(r.mid); else if (r.sec) editItem(r.sec, r.id); else if (r.go) go(r.go); } };
  draw();
}
function wkTable(B, R) {                                                 // ตารางทุกงาน (รุ่น 19 พ.ย. 69 เดิม) — ค้นหา / ตัวกรอง / เรียง / Excel
  const n = (k) => R.filter((r) => r.st === k).length;
  R = R.slice().sort((a, b) => (a.st === "done") - (b.st === "done") || String(b.date).localeCompare(String(a.date)));
  xtMount(B, { id: "work", title: "ตารางงาน", ph: "ค้นหางาน / ชื่อ / รายละเอียด / ผู้รับผิดชอบ", rows: R, xl: "ตารางงาน (ตามตัวกรอง)",
    search: (r) => `${r.title} ${r.detail} ${r.own} ${r.stx} ${r.type}`,
    cols: [["#", () => 0, "n"], ["วันที่", (r) => r.date || "", "d"], ["หมวด", (r) => r.type, "t", (r) => `${IC(r.ic, 14)} ${esc(r.type)}`],
      ["งาน", (r) => `${r.title} ${r.detail || ""}`, "t", (r) => `<b>${esc(r.title)}</b>${r.detail ? `<br><small class="muted">${esc(r.detail.length > 180 ? r.detail.slice(0, 179) + "…" : r.detail)}</small>` : ""}`],
      ["ผู้รับผิดชอบ", (r) => r.own || "", "t"], ["สถานะ", (r) => WST[r.st][0], "t", (r) => `<span class="badge ${WST[r.st][1]}">${WST[r.st][0]}</span>${r.stx && r.stx !== WST[r.st][0] ? `<br><small class="muted">${esc(r.stx)}</small>` : ""}`],
      ["", () => "", "x", (r) => (r.sec ? `<button class="chip" onclick="editItem('${r.sec}','${r.id}')">แก้ไข</button>` : r.go ? `<span class="muted">${IC("next", 14)}</span>` : "")]],
    facets: [["type", "ทุกหมวดงาน", (r) => r.type], ["st", "ทุกสถานะ", (r) => r.st, Object.entries(WST).filter(([k]) => n(k)).map(([k, v]) => [k, v[0], v[2]])], ["own", "ทุกผู้รับผิดชอบ", (r) => r.own || "(ไม่ระบุ)"]],
    rowAttr: (r) => (r.go || r.mid ? 'class="click"' : ""), onRow: (r, e) => { if (e.target.closest("button")) return; if (r.mid && window.meetFocus) meetFocus(r.mid); else if (r.go) go(r.go); },
    note: "งานที่เพิ่มในเว็บ (ปุ่ม + เพิ่มงาน / แก้ไข — เก็บในเครื่องนี้ หรือ Google Sheet ถ้าตั้งค่าไว้) + แท็บชีตชุดทำคดี: สิ่งที่ดำเนินการ / หมายเรียกผู้ต้องหา / พยาน / เอกสาร-รถ / นิติบุคคล (อ่านอย่างเดียว) · งานค้างเรียงไว้ด้านบน · การขอ statement รายบัญชีอยู่แท็บ ขอ statement" });
}

/* ---------- วิเคราะห์เส้นเงิน ---------- */
const T0 = Date.UTC(2015, 0, 1) / 60000;
const KCOL = ["#1565C0", "#00897B", "#B3261E", "#9E9E9E", "#FFD403"];
const kTag = (k) => gTag(KCOL[k], DB.kinds[k].split(" (")[0]);   // ป้ายประเภทรายการสีตามการ์ด (รับโอน น้ำเงิน / ฝากสด เขียว / โอนออก แดง / ถอนสด เทา / รับบริจาค เหลือง)
const IN_K = [0, 1, 4];
let F = null, TXM = null, SHOWN = 200;
const txSec = (i) => (DB.txs && DB.txs[i] >= 0 ? DB.txs[i] : -1);
const txCh = (i) => (DB.chn && DB.txc ? DB.chn[DB.txc[i]] || "" : "");   // ช่องทางการทำรายการตาม statement (ผู้ใช้สั่ง 24 พ.ย. 69)
// คู่ถอนเงินสด-ฝาก (ผู้สั่งงาน 18 พ.ย. 69): F.cpm = all (ทั้งหมด) | raw (เส้นโอนตาม statement ไม่จับคู่) | pair (เฉพาะคู่ถอน-ฝาก) ; F.pq = ประเภทคู่ที่เลือก (ว่าง = ทุกประเภท)
const txQ = (i) => (DB.txq ? DB.txq[i] : 0);
const txSides = (i) => { const r = DB.tx[i], a = DB.accounts[r[0]], c = DB.cps[cpOf(i)], me = `${a.name} (${a.bank} ${a.acc})`, cp = `${c[1] || "ไม่ระบุชื่อ"} (${`${c[2] || ""} ${c[0] || ""}`.trim()})`; return IN_K.includes(r[2]) ? [cp, me] : [me, cp]; };
function txModal(i) {                                                   // รายละเอียดรายการเดียว (ผู้ใช้สั่ง 25 พ.ย. 69 "กดเข้าไปดูรายละเอียดแต่ละรายการ")
  const r = DB.tx[i], [fr, to] = txSides(i), c = DB.cps[cpOf(i)], q = txQ(i), tv = TXV ? TXV.get(i) : null;
  const row = (k, v) => `<tr><th style="text-align:left;white-space:nowrap;padding-right:10px">${k}</th><td>${v}</td></tr>`;
  openModal(`<h3>${IC("list", 18)} รายละเอียดรายการ</h3><style>.dtx.txd td{white-space:normal;overflow-wrap:anywhere}</style><table class="dtx txd" style="width:100%">${row("วันที่ เวลา", `${esc(dtTi(i))}`)}${row("ประเภทรายการ", esc(DB.kinds[r[2]].split(" (")[0]))}${row("ผู้โอน", esc(fr))}${row("ผู้รับ", esc(to))}${row("ช่องทาง", esc(txCh(i)) || "-")}
    ${row("ยอดเงินของรายการ", `<b>${fmt(r[3])}</b> บาท${(r[5] || 1) > 1 ? ` (ยอดรวม ${fmt0(r[5])} ครั้ง)` : ""}`)}${tv != null ? row("ยอดที่ไล่ได้จากเงินบริจาค", `<b>${fmt(tv)}</b> บาท`) : ""}${row("กลุ่มคู่โอน", gTag(DB.groups[c[3]][2], DB.groups[c[3]][1].split(" (")[0]))}${((u) => (u ? row("นำเงินไปใช้", `${useChip(u)}${u.tip ? ` <small class="muted">${esc(u.tip)}</small>` : ""}`) : ""))(window.useTx ? useTx(i) : null)}${window.pfTx && pfOn() ? ((p) => row("เป็นค่าอะไร", pfChip(p.st) + " " + esc(p.why)) + row("การยืนยัน", pfSrc(p)))(pfTx(i)) : ""}
    ${q && DB.pk ? row("คู่ถอน-ฝากเงินสด", esc(DB.pk[q]) + (DB.txp && DB.txp[i] ? ` — ถอน ${fmt(DB.txp[i][0])} ฝาก ${fmt(DB.txp[i][1])}` : "")) : ""}</table>${window.ppBtn ? ppBtn([fr, to]) : ""}
    <div class="modal-foot">${r[2] === 4 ? "" : `<button class="btn o" id="txmSq">${IC("route", 15)} ก่อน-หลังรายการนี้</button>`}${window.lp && lp.can(i) ? `<button class="btn o" id="txmLp">${IC("route", 15)} เส้นทางของเงินก้อนนี้</button>` : ""}<button class="btn o" id="txmTl">${IC("flow", 15)} ไล่เงินต่อจากรายการนี้</button><button class="btn" id="txmC">ปิด</button></div>`);
  { const sb = $("#txmSq"); if (sb) sb.onclick = () => { if (window.seqOpen) seqOpen(i); }; }
  $("#txmC").onclick = closeModal; { const lb = $("#txmLp"); if (lb) lb.onclick = () => { closeModal(); lp.open(i); }; }
  $("#txmTl").onclick = () => { closeModal(); TLS.hist.push(TLS.seed); TLS.keep = true; TLS.seed = tlSeedTx(i); TLS.v = "tree"; TLS.ck = 0; TLS.open = true; tlRender(); const b = $("#tlBox"); if (b) b.scrollIntoView({ behavior: "smooth", block: "start" }); };
}
const pqOn = (q) => !F.pq.size || F.pq.has(q);
const cpOf = (i) => { const q = txQ(i); return q && (F.cpm === "raw" || !pqOn(q)) ? DB.txo[i] : DB.tx[i][4]; };
const PKC = ["", "#1B7A4A", "#2E7D32", "#9E9D24", "#00838F", "#0277BD", "#6A1B9A", "#AD1457", "#00264D"];
const txT = (i) => { const r = DB.tx[i]; if (r[2] === 4) return "(ทั้งเดือน)"; const sec = txSec(i); return min2iso(r[1]).slice(11, 16) + (sec >= 0 ? ":" + String(sec).padStart(2, "0") : ""); };
const TXS0 = () => [["t", 1]];                                          // ค่าเริ่มต้นตารางรายการ: วันที่-เวลา เก่า -> ใหม่ (ผู้สั่งงาน 18 พ.ย. 69)
let TXS = TXS0();
const TXC = { t: "วันเวลา", a: "บัญชี", k: "ประเภท", v: "ยอด", c: "คู่โอน", g: "กลุ่มคู่โอน", s: "ผู้โอน", d: "ผู้รับ", i: "เงินเข้า", o: "เงินออก", h: "ช่องทาง" };   // ตารางรายการรุ่น 20 พ.ย. 69: ผู้โอนซ้าย ผู้รับขวา แยกช่องเงินเข้า / ออก ไม่มีคอลัมน์ประเภท
const txKey = (k, i) => { const r = DB.tx[i], inn = IN_K.includes(r[2]); switch (k) {
  case "s": case "d": { const c = DB.cps[cpOf(i)], cn = c[1] || c[0] || "", an = DB.accounts[r[0]].name || ""; return (k === "s") === inn ? cn : an; }
  case "i": return inn ? r[3] : 0; case "o": return inn ? 0 : r[3]; case "t": return r[1] * 60 + Math.max(0, txSec(i)); case "a": return DB.accounts[r[0]].name || ""; case "k": return r[2]; case "v": return r[3];
  case "c": { const c = DB.cps[cpOf(i)]; return (c[1] || c[0] || ""); } case "h": return txCh(i); default: return DB.groups[DB.cps[cpOf(i)][3]][1]; } };
function txSort(idx) {
  const ks = TXS.map(([k, d]) => { const m = new Map(); for (const i of idx) m.set(i, txKey(k, i)); return [m, d]; });
  return [...idx].sort((x, y) => { for (const [m, d] of ks) { const a = m.get(x), b = m.get(y); if (a === b) continue;
    const c = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "th"); if (c) return c * d; } return x - y; });
}
const day2min = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 60000 - T0;
const min2iso = (m) => new Date((m + T0) * 60000).toISOString();
function prep() {
  DB.kinds = DB.kinds.map((k) => (/^โอนเข้า/.test(k) ? "รับโอน" : k));   // ป้ายประเภท "โอนเข้า / รับเงิน" -> "รับโอน" ทุกการ์ด/ตาราง (ผู้ใช้สั่ง 20 พ.ย. 69)
  const n = DB.tx.length; TXM = new Int32Array(n);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) { const t = DB.tx[i][1]; const d = new Date((t + T0) * 60000); TXM[i] = d.getUTCFullYear() * 12 + d.getUTCMonth(); if (t < lo) lo = t; if (t > hi) hi = t; }
  DB.lo = min2iso(lo).slice(0, 10); DB.hi = min2iso(hi).slice(0, 10);
  resetF(); startF();
}
let FHIST = [];                                                        // ประวัติตัวกรองก่อนกดชาร์ต/ตาราง (ปุ่มย้อนกลับ ; ผู้สั่งงาน 18 พ.ย. 69)
// ริบบอนหน้าวิเคราะห์ (4 ธ.ค. 69): RIBT = แท็บที่เปิดบนมือถือ (f ตัวกรอง / v มุมมอง) ; FL_ALL = "ทั้งหมด" กล่องต่อคอลัมน์ (ไม่รวมเป็นกล่องรายอื่น)
let RIBT = "f", FL_OK = ""; const FL_ALL = 100000, FL_WARN = 600;
/* ริบบอนแบบ i2 (ผู้ใช้สั่ง 7 ธ.ค. 69 "เลียนแบบฟังก์ชันหรือการจัดวางตาม i2" + "ฟังก์ชันที่จำเป็นต่อการวิเคราะห์คดีนั้น ๆ ใส่เป็นฟังก์ชันพิเศษไว้แต่ละคดี"):
   แถบแท็บสีน้ำเงิน (หน้าหลัก / จัดวาง / วิเคราะห์ / มุมมอง / ส่งออก / เฉพาะคดี) + ช่องค้นหาบนแถบแท็บ + ปุ่มย่อ-ขยาย ;
   แต่ละแท็บ = กลุ่มปุ่ม (ปุ่มใหญ่ไอคอน + ชื่อ / ปุ่มเล็กเรียงแนวตั้ง) ชื่อกลุ่มตัวเล็กใต้กลุ่ม ; ปุ่มที่ใช้ไม่ได้ในมุมมองนั้น = สีจาง กดไม่ได้ (ไม่ซ่อน แบบ i2)
   แท็บ เฉพาะคดี = เฉพาะฟังก์ชันที่คดีนั้นมีข้อมูล (คำนวณจาก DB ทุกครั้ง)
   รุ่น 4 แท็บ (ผู้ใช้เลือก 7 ธ.ค. 69) : หน้าหลัก (ตัวกรอง + ผู้บริจาค + กลุ่ม เฉพาะคดีนี้) / วิเคราะห์ (เดิม วิเคราะห์ + เชื่อมโยง) / มุมมอง (เดิม จัดวาง + มุมมอง) / ส่งออก */
let I2T = "home", FLZ = 0;
Object.assign(ICP, { i2col: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="9.5" y="4" width="5" height="16" rx="1"/><rect x="16" y="4" width="5" height="16" rx="1"/>',
  i2box: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
  i2row: '<rect x="4" y="3" width="16" height="5" rx="1"/><rect x="4" y="9.5" width="16" height="5" rx="1"/><rect x="4" y="16" width="16" height="5" rx="1"/>',
  i2loop: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  i2auto: '<path d="M3 12h6M15 6h6M15 18h6M9 12c3 0 3-6 6-6M9 12c3 0 3 6 6 6"/>',
  i2gte: '<path d="M6 5l12 5-12 5M6 20h12"/>' });
let I2MIN = (() => { try { return localStorage.getItem("cib_i2min") === "1"; } catch (e) { return false; } })();
Object.assign(ICP, { net: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 12h4l6-6M11 12l6 6"/>', lines: '<circle cx="5" cy="12" r="2"/><path d="M7 11l12-6M7 12h12M7 13l12 6"/>', tree: '<rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="17" width="6" height="4" rx="1"/><rect x="15" y="17" width="6" height="4" rx="1"/><path d="M12 7v5M6 17v-3h12v3"/>', bars: '<path d="M3 12h18M6 12V6M10 12V8M14 12V4M18 12V9M8 12v5M12 12v3M16 12v6"/>', tline: '<path d="M6 3v18M18 3v18M6 7h12M18 12H6M6 17h12"/><path d="M15 5l3 2-3 2M9 10l-3 2 3 2M15 15l3 2-3 2"/>', fifo: '<path d="M4 12h12M12 8l4 4-4 4M20 5v14"/>', full: '<path d="M4 12h16M14 6l6 6-6 6"/>', zin: '<circle cx="10" cy="10" r="7"/><path d="M21 21l-6-6M7 10h6M10 7v6"/>', zout: '<circle cx="10" cy="10" r="7"/><path d="M21 21l-6-6M7 10h6"/>', fit: '<path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4"/><rect x="8" y="8" width="8" height="8" rx="1"/>', one: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 10v5M15 10v5M11.5 11v.01M11.5 14v.01"/>', fs: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', tagl: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="7.5" r="1.5"/>' });
const I2IC = { flS: { st: "stp", sum: "net", split: "lines", acc: "tree", time: "bars", seq: "tline", lk: "users" }, flT: { all: "list", win: "clock", fifo: "fifo", pro: "pie" } };
Object.assign(ICP, { stp: '<rect x="2" y="9" width="5" height="6" rx="1"/><rect x="10" y="3" width="5" height="5" rx="1"/><rect x="10" y="16" width="5" height="5" rx="1"/><path d="M7 12h1.5M8.5 5.5v13M8.5 5.5H10M8.5 18.5H10M17 5.5h4M19.5 3.5l2 2-2 2"/>' });   // ชาร์ตเริ่มต้นแบบค่อย ๆ คลี่ (stview.js)
const i2g = (l, h, c = "") => `<div class="i2g${c ? " " + c : ""}"><div class="i2gi">${h}</div><div class="i2gl">${l}</div></div>`;
const i2c = (h) => `<div class="i2c">${h}</div>`;
const i2b = (ic, l, at = "", t = "") => `<button type="button" class="i2b" ${at} title="${esc(t || l)}" aria-label="${esc(t || l)}">${IC(ic, 22)}<span>${l}</span></button>`;
const i2s = (ic, l, at = "", t = "") => `<button type="button" class="i2s" ${at} title="${esc(t || l)}" aria-label="${esc(t || l)}">${IC(ic, 15)}<span>${l}</span></button>`;
const i2dd = (k, ic, l, big) => `<span class="rbw${big ? " big" : ""}"><button class="rbtn" data-dd="${k}" data-l="${l}" aria-label="${l}">${IC(ic, big ? 22 : 15)}<em>${l}</em></button><button class="rbx" data-fax="${k}" hidden title="เอาตัวกรอง${l}ออก" aria-label="เอาตัวกรอง${l}ออก">✕</button></span>`;
// ริบบอน: ปุ่มทุกแบบขนาดเดียวกัน (ผู้ใช้สั่ง 7 ธ.ค. 69 "ไม่สม่ำเสมอ เดี๋ยวใหญ่เต็มบรรทัด เดี๋ยวเป็นไอคอนเล็ก ๆ") — ตัวเลือก = i2o (segSync เติมเมนู + ค่าปัจจุบัน) / ช่องกรอก = i2f
const i2o = (id, ic, l, t = "", c = "") => `<label class="i2b i2o${c ? " " + c : ""}" data-seg="${id}" data-ic="${ic}" data-l="${esc(l)}" title="${esc(t || l)}"></label>`;
const i2rr = (id, l, extra = "", nol, sc = "") => `<span class="rrow${nol ? " nol" : ""}" data-rr="${id}"><label>${l}</label><span class="seg${sc ? " " + sc : ""}" data-seg="${id}"></span>${extra}</span>`;
// ริบบอน 4 แท็บ (ผู้ใช้เลือก "ขอ 4 แท็บ (แยกส่งออก)" 7 ธ.ค. 69 — แบบ i2 / Excel "ไอคอนใหญ่บ้างเล็กบ้าง จัดเป็นหมวดหมู่ ประเภทย่อยเดียวกันรวมกลุ่มกัน") : i2k = ปุ่มเล็กซ้อนไม่เกิน 3 แถว / i2os = ตัวเลือกแบบปุ่มเล็ก "ชื่อ: ค่า ▾"
const i2k = (...h) => `<div class="i2k">${h.filter(Boolean).join("")}</div>`;
const i2os = (id, ic, l, t = "") => `<label class="i2s i2o i2os" data-seg="${id}" data-ic="${ic}" data-l="${esc(l)}" title="${esc(t || l)}"></label>`;
function i2Paint() {
  const r = $("#rib"); if (!r || !r.classList.contains("i2r")) return;
  r.dataset.t = I2T; r.classList.toggle("min", I2MIN);
  $$("[data-i2t]", r).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.i2t === I2T)));
  const mb = $("[data-i2min]", r); if (mb) { mb.innerHTML = IC(I2MIN ? "down" : "up", 16); mb.title = I2MIN ? "ขยายริบบอน" : "ย่อริบบอน"; }
  i2TabVis();
}
function i2TabVis() {   // แท็บที่เลือกต้องอยู่ในแถบที่มองเห็น (มือถือเลื่อนแถบแท็บได้)
  const ts = $(".i2tabs"), ab = ts && $(`[data-i2t="${I2T}"]`, ts); if (!ab) return;
  if (ab.offsetLeft + ab.offsetWidth > ts.scrollLeft + ts.clientWidth) ts.scrollLeft = ab.offsetLeft + ab.offsetWidth - ts.clientWidth + 8; else if (ab.offsetLeft < ts.scrollLeft) ts.scrollLeft = Math.max(0, ab.offsetLeft - 8);
}
function i2Min(v) { I2MIN = v; try { localStorage.setItem("cib_i2min", v ? "1" : "0"); } catch (e) { } i2Paint(); }
function i2Sync(m) {
  const ck = $("#flAutoCk", m); if (ck) ck.checked = PREF.flAuto !== false;
  $$("[data-plab]", m).forEach((x) => x.classList.toggle("on", x.dataset.plab === (PREF.chartLab || "name")));
  { const ps = $("#plabS", m), pl = $("#plabL", m); if (ps) { ps.value = PREF.chartLab || "name"; if (pl) pl.textContent = ps.options[ps.selectedIndex] ? ps.options[ps.selectedIndex].text : ""; } }
  $$("[data-flauto]", m).forEach((x) => x.classList.toggle("on", PREF.flAuto !== false));
  const fb = $(".i2r [data-fb]", m); if (fb) fb.classList.toggle("dis", !FHIST.length);
  flZoomApply(); i2TabVis();
}
/* มุมมอง › ซูม (แบบ i2 Zoom and Pan): FLZ 0 = ขนาดที่วาด (100%) / "f" = พอดีหน้าต่าง / ตัวเลข = เท่า ; ปรับขนาด svg จาก viewBox (ตัวกดกล่อง/เส้นใช้ data-* จึงไม่กระทบ) */
const FLZS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 2, 3];
function flSvg() { if (window.lvSvg && lvSvg()) return lvSvg(); const b = $("#flow"); if (!b) return null; let best = null, ba = 0; $$("svg", b).forEach((x) => { if (x.classList.contains("ic")) return; const v = x.viewBox && x.viewBox.baseVal; if (v && v.width * v.height > ba) { ba = v.width * v.height; best = x; } }); return best; }
/* แถบเครื่องมือชาร์ตเส้นเงิน ชุดเดียวกับหน้าไล่เงินเรียงกรรม (ผู้ใช้สั่ง 13 ธ.ค. 69 "หน้านี้กดขยายเต็มจอได้เหมือน หน้าไล่เงินเรียงกรรมด้วยครับ ฟังชั่นเลียนแบบให้ครบเลย") :
   ค้นหาในผัง · ซูม − % + · พอดีจอ · เต็มจอ · ⋯ (พอดีความกว้าง / ภาพ PNG / พิมพ์ขนาดใหญ่) + ลากเลื่อน / Ctrl+ล้อเมาส์ / 2 นิ้ว ; ตัวกลาง chartprint.js czTools + czMount ; เฉพาะเว็บที่เปิด per */
const FLCZ = { z: 1 }, flTbOn = () => !!$("#flTb") && typeof czMount === "function", flFsOn = () => !!$(".flws.flfs");
function flTbPaint() {
  const tb = $("#flTb"), h = $("#flow"); if (!tb || !h) return; if (window.lvOn && lvOn()) { tb.hidden = true; return; } const sv = flSvg(), act = document.activeElement && tb.contains(document.activeElement);
  if (!act) tb.innerHTML = `<b class="fltt">${IC("flow", 16)} เส้นเงินตามตัวกรอง</b>${window.lvOk && lvOk() && !F.dn ? `<button type="button" class="chip sm" data-sid="flS" data-sv="lk" title="ผังเส้นเงิน 5 แบบ : คลี่ไปทางขวา · น้ำตก · คนกลาง · ราง · ตารางไขว้">${IC("users", 14)} ${perOn() ? "กลับผังเส้นเงิน 5 แบบ" : "ผังเส้นเงิน 5 แบบ"}</button>` : ""}<span class="avnsr">${czTools(FLCZ, { fs: flFsOn(), png: 'data-flpng="1"', more: "" })}</span>`;
  tb.hidden = !sv; if (sv) { const c = h._czS; if (c !== sv) { h._czS = sv; h._cz = 1; } czMount(h, FLCZ, () => $("#flTb .czt")); }
}
/* ปุ่ม กลับมุมมองเริ่มต้น (chartprint.js) : คืนค่าตั้งของชาร์ต ; คงแบบชาร์ตที่เปิด บัญชี ช่วงวันที่ และตัวกรองอื่นของหน้า (กด ย้อนกลับ คืนค่าเดิมได้) */
document.addEventListener("czreset", (e) => {
  const el = e.detail && e.detail.el; if (!el || !el.closest("#flTb")) return; FHIST.push(fSnap());
  if (F.flm !== "d") flmSet("d"); Object.assign(F, { fln: innerWidth > 1100 ? 14 : 8, flc: innerWidth > 1100 ? 5 : 4, flt: false, flg: "a", fat: 0, fav: 0, chain: [], chAuto: false, chOnly: false, noAuto: !!F.tier, tierDone: 0, dnx: null }); delete F.dnm; FLZ = 0; drawFlow._blk = "";
  if (typeof stRs === "function") stRs(); if (typeof sqRs === "function") sqRs(); if (typeof lacRs === "function") lacRs(); if (typeof laRs === "function") laRs(); if (ANA_UPD) ANA_UPD();
});
function flFs(off) {                                                     // เต็มจอ = ซ้อนทั้งหน้าต่าง (ใช้ได้ทุกเครื่องรวม iPhone ; หน้าต่างรายการยังเปิดทับได้) ; ริบบอนย่อไว้ก่อน กดแท็บ = ขยาย
  const w = $(".flws"); if (!w) return; const on = off ? false : !w.classList.contains("flfs"); w.classList.toggle("flfs", on); document.body.classList.toggle("flfsb", on);
  if (on) { flFs._m = I2MIN; I2MIN = true; } else if (flFs._m != null) { I2MIN = flFs._m; flFs._m = null; } i2Paint(); if (ONRS) ONRS(); flTbPaint();
}
function flTbClick(e) {                                                  // คืน true เมื่อจัดการแล้ว
  const x = e.target.closest("#flTb [data-cz],#flTb [data-cpr],#flTb [data-czfs]"); if (!x) return false; const h = $("#flow");
  if (x.dataset.cz != null) czSet(h, FLCZ, x.dataset.cz); else if (x.dataset.cpr != null) { const sv = flSvg(); if (sv && typeof cpOpen === "function") cpOpen({ svg: () => sv.cloneNode(true), file: (ext) => String(flowFile("png")).replace(/\.png$/, "." + ext), all: typeof sqAllPr === "function" ? sqAllPr() : null }); } else flFs();
  return true;
}
document.addEventListener("keydown", (e) => { const m = $("#modal"); if (e.key === "Escape" && flFsOn() && !(m && !m.hidden && m.innerHTML)) flFs(1); });
function flZoomApply() {
  if (flTbOn()) { flTbPaint(); const l = $("#flZl"), h = $("#flow"); if (l) l.textContent = flSvg() ? Math.round((h._cz || 1) * 100) + "%" : "–"; return; }
  const sv = flSvg(), lab = $("#flZl"); if (!sv) { if (lab) lab.textContent = "–"; return; }
  const v = sv.viewBox.baseVal; if (sv.dataset.w0 == null) { sv.dataset.w0 = sv.getAttribute("width") || ""; sv.dataset.h0 = sv.getAttribute("height") || ""; }
  if (FLZ) { const bx = $("#flow"), z = FLZ === "f" ? Math.max(0.1, Math.min(4, (bx.clientWidth - 8) / v.width)) : FLZ; sv.setAttribute("width", Math.round(v.width * z)); sv.setAttribute("height", Math.round(v.height * z)); }
  else if (sv.dataset.w0 && sv.getAttribute("width") !== sv.dataset.w0) { sv.setAttribute("width", sv.dataset.w0); sv.setAttribute("height", sv.dataset.h0); }
  if (lab) { const w = sv.getBoundingClientRect().width; lab.textContent = w && v.width ? Math.round((w / v.width) * 100) + "%" : "–"; }
}
function flZoom(c) {
  const sv = flSvg(); if (!sv) return toast("ยังไม่มีชาร์ต");
  if (window.lvOn && lvOn()) return lvZoom(c);
  if (flTbOn()) { czSet($("#flow"), FLCZ, c === "fit" ? "f" : c); const l = $("#flZl"); if (l) l.textContent = Math.round(($("#flow")._cz || 1) * 100) + "%"; return; }
  const v = sv.viewBox.baseVal, cur = sv.getBoundingClientRect().width / v.width || 1;
  if (c === "fit") FLZ = "f"; else if (c === "1") FLZ = 0;
  else { const up = c === "in", i = up ? FLZS.findIndex((x) => x > cur + 0.01) : FLZS.map((x) => x < cur - 0.01).lastIndexOf(true); if (i < 0) return toast(up ? "ขยายสุดแล้ว" : "ย่อสุดแล้ว"); FLZ = FLZS[i] === 1 ? 0 : FLZS[i]; }
  flZoomApply();
}
function flFull() {
  if (window.lvOn && lvOn()) return lvFs();
  if (flTbOn()) return flFs();
  const c = $(".flws") || $(".flowcard"); if (!c) return;
  if (document.fullscreenElement) return document.exitFullscreen();
  if (!c.requestFullscreen) return toast("เบราว์เซอร์นี้เปิดเต็มจอไม่ได้");
  c.requestFullscreen().catch(() => toast("เบราว์เซอร์นี้เปิดเต็มจอไม่ได้"));
}
document.addEventListener("fullscreenchange", () => setTimeout(flZoomApply, 60));
addEventListener("resize", () => { if (FLZ === "f") flZoomApply(); });
   // FL_WARN = เกินจำนวนกล่องนี้ให้ผู้ใช้กดยืนยันก่อนวาด
const FA_TOP = [10, 20, 30], FA_PRE = [100000, 200000, 300000, 400000, 500000, 600000, 700000, 800000, 900000, 1000000];   // ชาร์ตแยกรายบัญชี: อันดับแรก / ยอดต่อเส้นขั้นต่ำ (ผู้ใช้สั่ง 7 ธ.ค. 69)
Object.assign(ICP, { eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6 0 10 7 10 7a17.6 17.6 0 0 1-3.3 4.1M6.6 6.6C3.9 8.4 2 12 2 12s4 7 10 7c1.8 0 3.4-.6 4.8-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>', filt: '<path d="M3 5h18l-7 8v6l-4-2v-4z"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' });
// แถบปุ่มมุมมอง = ลอกตัวเลือกจาก select ที่ซ่อนอยู่ (logic เดิมของ flS/flM/flN/flC/flT ทำงานผ่าน change event เหมือนเดิม)
function segSync(m) {
  for (const s of $$("#rib select", m)) {
    const rows = $$(`[data-rr="${s.id}"]`, m), segs = $$(`[data-seg="${s.id}"]`, m);
    rows.forEach((r) => (r.closest(".i2r") ? r.classList.toggle("dis", !!s.hidden) : (r.hidden = s.hidden)));   // ในริบบอน = สีจาง (แบบ i2) ไม่ซ่อน
    if (!segs.length) continue;
    for (const seg of segs) {
      const only = seg.dataset.only ? seg.dataset.only.split(",") : null, big = seg.classList.contains("big");
      const opts = [...s.options].filter((o) => !only || only.includes(o.value));
      const lb = (o) => esc(o.text.replace(/^(ไล่แบบ|ไล่เงินบริจาค)\s*/, "").replace(/\s*\(.*\)$/, ""));
      if (seg.classList.contains("i2o")) {   // ริบบอน: ปุ่มตัวเลือกขนาดเดียวกับปุ่มคำสั่ง — ไอคอน + ชื่อ + ค่าปัจจุบัน ; เมนูเลือก (โปร่งใส ทับทั้งปุ่ม) ส่งค่าไป select ต้นทาง
        const sm = seg.classList.contains("i2os"), vm = seg.classList.contains("i2v"), ic = (vm && (I2IC[s.id] || {})[s.value]) || seg.dataset.ic || "list";
        const sg = opts.map((o) => o.value + "=" + o.text).join("|") + "#o" + ic;
        if (seg.dataset.sig !== sg) { seg.dataset.sig = sg; seg.innerHTML = `${IC(ic, sm ? 15 : 22)}<span>${esc(seg.dataset.l || "")}</span><em></em><select class="i2ov" data-pxs="${s.id}" aria-label="${esc(seg.dataset.l || s.id)}">${opts.map((o) => `<option value="${esc(o.value)}">${lb(o)}</option>`).join("")}</select>`; }
        const px = $("select", seg), o_ = opts.find((o) => o.value === s.value); if (px && px.value !== s.value) px.value = s.value;
        const vt = o_ ? o_.text.replace(/^(ไล่แบบ|ไล่เงินบริจาค)\s*/, "").replace(/\s*\(.*\)$/, "") : s.value;
        $("em", seg).textContent = vt; if (vm) $("span", seg).textContent = vt; seg.classList.toggle("dis", !!s.hidden); continue; }
      if (seg.classList.contains("sel")) {   // ริบบอน: ตัวเลือกยาว = เมนูเลือก (แบบ i2) ส่งค่าไป select ต้นทาง
        const sg = opts.map((o) => o.value + "=" + o.text).join("|") + "#s";
        if (seg.dataset.sig !== sg) { seg.dataset.sig = sg; seg.innerHTML = `<select class="i2sel" data-pxs="${s.id}" aria-label="${esc(s.id)}">${opts.map((o) => `<option value="${esc(o.value)}">${lb(o)}</option>`).join("")}</select>`; }
        const px = $("select", seg); if (px && px.value !== s.value) px.value = s.value; continue; }
      const sig = opts.map((o) => o.value + "=" + o.text).join("|") + (big ? "#b" : "");
      if (seg.dataset.sig !== sig) { seg.dataset.sig = sig; seg.innerHTML = opts.map((o) => big ? `<button type="button" class="i2b" data-sid="${s.id}" data-sv="${esc(o.value)}" title="${esc(o.text)}">${IC((I2IC[s.id] || {})[o.value] || "flow", 22)}<span>${lb(o)}</span></button>` : `<button type="button" data-sid="${s.id}" data-sv="${esc(o.value)}" title="${esc(o.text)}">${lb(o)}</button>`).join(""); }
      if (!seg.closest("[data-rr]")) seg.classList.toggle("dis", !!s.hidden);   // ปุ่มใหญ่ในริบบอน: ใช้ไม่ได้ในมุมมองนี้ = สีจาง
      $$("button", seg).forEach((b) => b.classList.toggle("on", b.dataset.sv === s.value));
    }
    if (s.id === "flT") { const dm = F.dn && DNQ;
      rows.forEach((row) => { const l = $("label", row); if (l) l.textContent = dm ? "ไล่เงินบริจาค" : "ไล่เงิน"; row.title = dm ? "วิธีไล่เงินผู้บริจาค" : "วิธีไล่เงินเมื่อกดกล่อง ▼ คลี่ทอดถัดไป"; });
      $$('[data-gl="flT"]', m).forEach((g) => (g.textContent = dm ? "ไล่เงินบริจาค" : "ไล่เงิน"));
      $$('.i2os[data-seg="flT"] > span', m).forEach((x) => (x.textContent = dm ? "ไล่เงินบริจาค" : "ไล่เงิน")); }
  }
}
const fSnap = () => ({ ...F, ak: F.ak ? F.ak.slice() : null, spl: new Set(F.spl || []), accs: new Set(F.accs), gx: new Set(F.gx || []), kinds: new Set(F.kinds), cpg: new Set(F.cpg), cpa: new Set(F.cpa || []), pq: new Set(F.pq), chain: (F.chain || []).map((a) => (Array.isArray(a) ? [...a] : [a])) });
/* ล้างทั้งหมด = ปุ่มบนแถบแท็บริบบอน เห็นทุกแท็บ (ผู้ใช้สั่ง 7 ธ.ค. 69 "สามารถกดยกเลิกการกรองทั้งหมดได้ง่าย ๆ ในเมนูหน้า ribbon")
   ล้างตัวกรองทุกตัว + กล่องที่คลี่ + โหมดไล่เงินผู้บริจาค + การเลือกกล่อง / ผลวิเคราะห์ (linkan.js) ; คงรูปแบบชาร์ต (มุมมอง / กล่อง / คอลัมน์ / วิธีไล่เงิน) ; กด ย้อนกลับ คืนค่าได้ */
const CLR_KEEP = ["fls", "flm", "fln", "flc", "flt", "flg", "pvx", "gran", "cps"];   // แสดงเส้น n อันดับแรก (fat) / ยอดต่อเส้น (fav) ไม่คง : เป็นการซ่อนเส้น
function clrAllN() {
  const n = (F.from !== DB.lo || F.to !== DB.hi ? 1 : 0) + (F.accs.size || (F.gx && F.gx.size) ? 1 : 0) + (F.kinds.size ? 1 : 0) + (F.cpg.size || (F.cpa && F.cpa.size) ? 1 : 0) + (F.min ? 1 : 0) + (F.q ? 1 : 0)
    + (F.cpm !== "raw" || (F.pq && F.pq.size) ? 1 : 0) + (F.dn ? 1 : 0) + ((F.chain || []).length ? 1 : 0) + (F.fat || F.fav ? 1 : 0) + (F.ak && F.ak.length ? 1 : 0);
  return n + (typeof LA !== "undefined" && (LA.sel.size || LA.res) ? 1 : 0);
}
function clrAllSync() { const b = document.getElementById("fClrAll"); if (!b) return; const n = clrAllN(); b.classList.toggle("on", n > 0); const c = document.getElementById("fClrN"); if (c) c.textContent = n ? String(n) : ""; b.title = n ? `ล้างทั้งหมด ${n} รายการ (ตัวกรอง / กล่องที่คลี่ / การเลือกกล่อง / ผลวิเคราะห์) — คงรูปแบบชาร์ต · กด ย้อนกลับ คืนค่าได้` : "ยังไม่มีตัวกรองหรือการเลือก"; }
function clrAll() {
  if (!clrAllN()) return toast("ยังไม่มีตัวกรองหรือการเลือกให้ล้าง");
  const s = fSnap(), keep = {}, h = FHIST; CLR_KEEP.forEach((k) => { if (k in F) keep[k] = F[k]; });
  if (typeof LA !== "undefined") { LA.sel.clear(); LA.res = null; LA.hit = null; LA.kind = ""; LA.tabbed = false; }
  resetF(); Object.assign(F, keep); FHIST = h; FHIST.push(s);
  toast("ล้างตัวกรองทั้งหมดแล้ว — กด ย้อนกลับ เพื่อคืนค่าเดิม"); pAna();
}
function startAi() { const st = DB && DB.start; return st && st.acc ? DB.accounts.findIndex((a) => dg(a.acc) === dg(st.acc)) : -1; }
/* เว็บ per : ทุกหน้าคิดเฉพาะบัญชีรับบริจาคตั้งต้นบัญชีเดียว บัญชีอื่นของเจ้าของเดียวกันแสดงแยก ไม่รวมยอด (ผู้ใช้สั่ง 22 ธ.ค. 69) ; sameAccs = ทุกบัญชีของเจ้าของเดียวกัน บัญชี ai อยู่หน้า */
const oneAcc = () => perOn() && startAi() >= 0;
const sameAccs = (ai) => { const S = pcX().S.of; return [ai, ...DB.accounts.map((_, i) => i).filter((i) => i !== ai && S[i] === S[ai] && !hidSkip(i))]; };
function startF() {
  if (DB && DB.start && DB.start.tier) { let R = tierRoots(); { const s0 = startAi(); if (perOn() && s0 >= 0 && !hidSkip(s0)) R = [s0]; }   /* เว็บ per : แถว 1 = บัญชีเริ่มต้นของคดีบัญชีเดียว บัญชีอื่นที่มี statement กดขยายเอง (ผู้ใช้สั่ง 21 ธ.ค. 69) */ if (R.length) { R.forEach((ai) => F.accs.add(ai)); Object.assign(F, { flm: "d", fls: window.lvOk && lvOk() ? "lk" : "sum", flt: false, tier: 1, tierDone: 0, noAuto: true, tierA: R.slice() }); return true; } }
  const ai = startAi(); if (ai >= 0) { F.accs.add(ai); F.flm = "d"; } return ai >= 0; }
/* สลับ รายบัญชี ⇄ เป็นกลุ่ม ขณะยังเป็นหน้าเริ่มต้นแบบแถว = จัดแถวใหม่ (เป็นกลุ่ม : บัญชีชื่อเดียวกันอยู่แถว 1 กล่องเดียวกัน) ; ผู้ใช้เปลี่ยนตัวกรองแล้ว = เลิกจัดแถว */
function flmSet(v) {
  const was = F.flm; F.flm = v; if (!F.tier || !perOn() || (was === "d") === (v === "d")) return;
  const A = (s) => [...s].map(Number).sort((a, b) => a - b).join(",");
  if (A(F.accs) !== A(F.tierA || []) || (F.gx && F.gx.size) || F.cpa.size || F.cpg.size || F.q || F.dn || F.fls !== "sum") { F.tier = 0; return; }
  const R = tierRoots(v !== "d"); if (!R.length) return; F.accs = new Set(R); F.tierA = R.slice(); F.chain = []; F.tierDone = 0; F.chAuto = false; F.noAuto = true;
}
/* หน้าเริ่มต้นแบบแถว (site.json start.tier ; ผู้ใช้สั่ง 11 ธ.ค. 69 "ค่าเริ่มต้นในหน้าชาร์ตไล่เส้นเงิน ให้แสดงบัญชีเรียงตามยอดเงิน ที่ได้ STM แล้วทั้งหมด กรณีแตกจากแถว 2 ก็ทำต่อไปแถว 3 ยกเว้น บช.มูลนิธิ"):
   บัญชีที่มี statement ทุกบัญชี ยกเว้นกลุ่มบัญชีรับบริจาค (t1) และ start.skip — บัญชีที่รับเงินสุทธิจากบัญชีอื่นในชุดนี้ = อยู่แถวถัดไป (คลี่จากกล่องในคอลัมน์เงินออก) ; ที่เหลือ = คอลัมน์บัญชี (แถว 1)
   ชาร์ตรวมยอดต่อคู่ รายบัญชี ทุกรายการในช่วง กล่องเรียงตามยอดเงิน ; คลี่ต่อทุกแถวที่มีบัญชีมี statement (ไม่คลี่บัญชีรับบริจาค) — ทำครั้งเดียวต่อการเปิด / กลับหน้าเริ่มต้น (F.tierDone) */
const tierSkip = (ai) => { const a = DB.accounts[ai], g = DB.groups[a.g], sk = (DB.start && DB.start.skip) || []; return (g && g[0] === "t1") || sk.some((x) => dg(x) === dg(a.acc)) || hidSkip(ai); };
/* ซ่อนบัญชีไม่ให้นำมาวิเคราะห์ (เฉพาะเว็บที่เปิด per ; ผู้ใช้สั่ง 12 ธ.ค. 69 "… ซ่อนบัญชีมูลนิธิไปได้เลย สามารถกดปุ่มซ่อนบัญชีไม่ให้นำมาวิเคราะห์ได้") :
   บัญชีที่ซ่อน = ไม่ใช้ statement ของบัญชีนั้น (เหมือนยังไม่มี statement) ในหน้าวิเคราะห์ / ชาร์ตเริ่มต้น / ความเชื่อมโยง / เครือข่ายบัญชี / ไล่ก้อนเงิน ;
   ยังเห็นเป็นคู่โอนใน statement ของบัญชีอื่น ; เลือกบัญชีนั้นเองในตัวกรองบัญชี = แสดง ; ค่าเริ่มต้นจาก site.json start.hide ; จำในเครื่อง cib_hidea (รายการเลขบัญชี) */
let HIDX = null, HIDV = 0;
const hidOn = () => nuOn();
function hidA() {
  if (HIDX && HIDX.db === DB && HIDX.v === HIDV) return HIDX.s;
  let L = null; try { L = JSON.parse(localStorage.getItem("cib_hidea") || "null"); } catch (e) { L = null; }
  if (!Array.isArray(L)) L = (DB && DB.start && DB.start.hide) || [];
  const K = new Set(L.map(dg)), s = new Set(); if (hidOn()) DB.accounts.forEach((a, i) => { if (K.has(dg(a.acc))) s.add(i); });
  return (HIDX = { db: DB, v: HIDV, s }).s;
}
const hidSkip = (ai) => hidA().has(ai) && !(F && F.accs && F.accs.has(ai));   // ซ่อนอยู่ และไม่ได้เลือกบัญชีนั้นเองในตัวกรอง
const hidKey = () => [...hidA()].filter((ai) => hidSkip(ai)).join(",");
function hidSave(S, def) {
  try { if (def) localStorage.removeItem("cib_hidea"); else localStorage.setItem("cib_hidea", JSON.stringify([...S].map((i) => DB.accounts[i].acc))); } catch (e) { }
  HIDV++; if (typeof STX !== "undefined") STX = null; if (typeof LA !== "undefined" && LA && LA.brc) LA.brc = null; render(); if ($("#hidM")) hidModal();
}
function hidName(ai) { const a = DB.accounts[ai]; return `${a.name || ""} ${a.bank} ${a.acc}`.trim(); }
function hidModal() {                                                     // หน้าต่างเลือกบัญชีที่ไม่นำมาวิเคราะห์
  const H = hidA(), GL = new Map(); DB.accounts.forEach((a, i) => { const k = a.g; if (!GL.has(k)) GL.set(k, []); GL.get(k).push(i); });
  const N = new Int32Array(DB.accounts.length); DB.tx.forEach((r) => N[r[0]]++);
  const row = (ai) => { const a = DB.accounts[ai], h = H.has(ai);
    return `<tr class="${h ? "hidr" : ""}"><td><b>${esc(a.name || "")}</b> <small class="muted">${esc(a.bank)} ${esc(a.acc)}</small>${h && F.accs.has(ai) ? ` <small class="hidsel">เลือกอยู่ในตัวกรอง — แสดงอยู่</small>` : ""}</td><td class="n">${fmt0(N[ai])}</td>
      <td><button type="button" class="chip sm${h ? "" : " on"}" data-hidt="${ai}" title="${h ? "นำกลับมาวิเคราะห์" : "ซ่อน ไม่นำมาวิเคราะห์"}">${IC(h ? "eyeoff" : "eye", 14)} ${h ? "ซ่อนอยู่" : "วิเคราะห์"}</button></td></tr>`; };
  const body = [...GL].sort((x, y) => x[0] - y[0]).map(([g, L]) => `<tr class="hidg"><td colspan="3">${gTag(DB.groups[g] ? DB.groups[g][2] : "#999", DB.groups[g] ? DB.groups[g][1].split(" (")[0] : "")}</td></tr>` + L.map(row).join("")).join("");
  const box = `<div id="hidM"><div class="modal-h" style="display:flex;align-items:center;justify-content:space-between;gap:10px"><h3 style="margin:0">${IC("eyeoff", 18)} ซ่อนบัญชีไม่ให้นำมาวิเคราะห์</h3><button class="ibx" data-close title="ปิด">✕</button></div>
    <p class="muted">บัญชีที่ซ่อน = ไม่ใช้ statement ของบัญชีนั้นในหน้าวิเคราะห์เส้นเงิน · ชาร์ตเริ่มต้น · ความเชื่อมโยง · เครือข่ายบัญชี · ไล่ก้อนเงิน (เหมือนยังไม่มี statement) — ยังเห็นเป็นคู่โอนใน statement ของบัญชีอื่น · เลือกบัญชีนั้นเองในตัวกรองบัญชี = แสดง · จำในเครื่องนี้</p>
    <div class="hidact"><button type="button" class="chip sm" data-hidall="0">${IC("eye", 14)} วิเคราะห์ทุกบัญชี</button><button type="button" class="chip sm" data-hidall="def">คืนค่าเริ่มต้นของคดี${(DB.start && DB.start.hide || []).length ? ` (ซ่อน ${fmt0(DB.start.hide.length)} บัญชี)` : ""}</button><span class="muted">ซ่อนอยู่ ${fmt0(H.size)} จาก ${fmt0(DB.accounts.length)} บัญชีที่มี statement</span></div>
    <div class="tblwrap"><table class="hidt" data-enh="1"><thead><tr><th>บัญชีที่มี statement</th><th class="n">รายการ</th><th>สถานะ</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
  if ($("#hidM") && !$("#modal").hidden) $("#modalBox").innerHTML = box; else { openModal(box, "wide"); $("#modalBox").onclick = (e) => { if (e.target.closest("[data-close]")) closeModal(); }; }
}
document.addEventListener("click", (e) => {                               // ปุ่มซ่อนบัญชี (ริบบอน / หน้าต่าง / รายละเอียดบัญชี)
  const o = e.target.closest("[data-hida]"); if (o) { e.preventDefault(); e.stopPropagation(); return hidModal(); }
  const t = e.target.closest("[data-hidt]"); if (t) { e.preventDefault(); e.stopPropagation(); const ai = +t.dataset.hidt, S = new Set(hidA()); S.has(ai) ? S.delete(ai) : S.add(ai); toast(`${S.has(ai) ? "ซ่อน" : "นำกลับมาวิเคราะห์"} : ${hidName(ai)}`); return hidSave(S); }
  const z = e.target.closest("[data-hidall]"); if (z) { e.preventDefault(); e.stopPropagation(); return hidSave(new Set(), z.dataset.hidall === "def"); }
}, true);
function hidAccBtn(r) {                                                   // ปุ่มในหน้าต่างรายละเอียดบัญชี (บัญชีที่มี statement)
  if (!hidOn()) return; const ai = DB.accounts.findIndex((a) => dg(a.acc) === dg(r.acc)); if (ai < 0) return;
  const h = $("#modalBox .mhd"); if (!h || h.querySelector("[data-hidt]")) return; const on = hidA().has(ai);
  h.insertAdjacentHTML("beforeend", `<button type="button" class="chip sm hidb${on ? " on" : ""}" data-hidt="${ai}" title="${on ? "บัญชีนี้ซ่อนอยู่ — กดเพื่อนำกลับมาวิเคราะห์" : "ซ่อนบัญชีนี้ ไม่นำมาวิเคราะห์"}">${IC(on ? "eyeoff" : "eye", 14)} ${on ? "ซ่อนอยู่ (ไม่นำมาวิเคราะห์)" : "ซ่อนจากการวิเคราะห์"}</button>`);
}
const TIER_X = 10, TIER_IN = 50;                                        // หน้าเริ่มต้นแบบแถว : ไม่ใส่แถว 1 / ไม่คลี่เอง บัญชีที่เงินหมุนเวียนมากผิดขนาด (คลี่เองได้ด้วยปุ่ม ▾)
function tierRoots(byName) {
  const S = DB.accounts.map((a, i) => i).filter((i) => !tierSkip(i)); if (!S.length) return [];
  const IN = new Set(S), fs = new Map(), fr = new Map(), K = (a, b) => a * 4096 + b, tot = new Map();
  DB.tx.forEach((r) => { const ai = r[0], ci = r[4]; if (!IN.has(ai) || ci == null || ci < 0) return; const bj = accOfCp(ci); const out = r[2] === 2 || r[2] === 3;
    if (out) tot.set(ai, (tot.get(ai) || 0) + Math.abs(r[3]));
    if (bj < 0 || bj === ai || !IN.has(bj)) return;
    if (out) fs.set(K(ai, bj), (fs.get(K(ai, bj)) || 0) + Math.abs(r[3])); else fr.set(K(bj, ai), (fr.get(K(bj, ai)) || 0) + Math.abs(r[3])); });
  const f = (a, b) => Math.max(fs.get(K(a, b)) || 0, fr.get(K(a, b)) || 0);   // คู่ที่เห็นทั้ง 2 statement = ยอดฝั่งที่มากกว่า
  const a0 = S.includes(startAi()) ? startAi() : -1;                      // บัญชีเริ่มต้นของคดี (site.json start.acc) อยู่แถว 1 เสมอ แม้มีเงินโอนเข้าจากบัญชีอื่นในชุด (13 ธ.ค. 69)
  const big = (R) => (a0 < 0 ? R : R.filter((i) => i === a0 || snOf(i) === snOf(a0) || (tot.get(i) || 0) <= TIER_X * Math.max(1, tot.get(a0) || 0)));   // บัญชีที่เงินหมุนเวียนมากกว่าบัญชีเริ่มต้นเกิน TIER_X เท่า (เช่น บัญชีนิติบุคคล) ไม่อยู่แถว 1 — ยังเลือกดูได้จากตัวกรองบัญชี
  if (byName) {                                                         // กล่องเป็นกลุ่ม : คิดเป็นรายชื่อ (บัญชีชื่อเดียวกันอยู่แถว 1 ด้วยกัน ; เงินโอนระหว่างบัญชีชื่อเดียวกันไม่นับ)
    const U = [...new Set(S.map(snOf))], AU = (u) => S.filter((i) => snOf(i) === u), fu = (u, v) => AU(u).reduce((t, a) => t + AU(v).reduce((s, b) => s + f(a, b), 0), 0);
    const u0 = S.includes(startAi()) ? snOf(startAi()) : null, rn = new Set(); U.forEach((u) => U.forEach((v) => { if (u !== v && v !== u0 && fu(u, v) > fu(v, u)) rn.add(v); }));
    let RU = U.filter((u) => !rn.has(u)); if (!RU.length) RU = [snOf(S.slice().sort((a, b) => (tot.get(b) || 0) - (tot.get(a) || 0))[0])];
    return big(S.filter((i) => RU.includes(snOf(i)))); }
  const rcv = new Set(); S.forEach((a) => S.forEach((b) => { if (a !== b && b !== a0 && f(a, b) > f(b, a)) rcv.add(b); }));
  const R = big(S.filter((i) => !rcv.has(i)));
  return R.length ? R : [S.slice().sort((a, b) => (tot.get(b) || 0) - (tot.get(a) || 0))[0]];
}   // เรียกหลัง resetF เฉพาะตอนเปิดแอพ / กด กลับหน้าเริ่มต้น (ล้างทั้งหมด = ไม่มีตัวกรอง)
const flDef = () => (window.lvOk && lvOk() && perOn() ? "lk" : "st");   // ผังแรกของหน้า : เว็บคดีต้นแบบ = ค่อย ๆ คลี่ ตามเดิม (ผู้ใช้สั่ง 14 ธ.ค. 69 "ชาร์ตที่แนบไปยังคงขึ้นเป็นค่าเริ่มต้นอยู่ เพราะมี พงส. ยังใช้ทำข้อมูลอยู่")
function resetF() { FHIST = []; F = { ak: null, spl: new Set(), from: DB.lo, to: DB.hi, accs: new Set(), gx: new Set(), kinds: new Set(), cpg: new Set(), cpa: new Set(), min: 0, q: "", gran: "auto", cps: "t", flm: "d", fln: innerWidth > 1100 ? 14 : 8, cpm: "raw", pq: new Set(), flt: false, pvx: false, fls: flDef(), flg: "a", chain: [], flc: innerWidth > 1100 ? 5 : 4, dn: false, fat: 0, fav: 0 }; SHOWN = 200; }
/* ตัวกรองรายการ รุ่น 20 พ.ย. 69 (ผู้ใช้ถาม "สลับตำแหน่งตัวกรอง บัญชี ↔ กลุ่มคู่โอน ทำไมตัวเลขไม่เท่ากัน"):
   บัญชี / ทั้งกลุ่ม = ฝั่ง X ; กลุ่มคู่โอน = ฝั่ง Y → นับรายการระหว่าง X กับ Y ไม่ว่าจะมาจาก statement ฝั่งใด
   แถวจาก statement ของ X : คู่โอนต้องอยู่ใน Y ; แถวจาก statement ฝั่งอื่นที่คู่โอนอยู่ในกลุ่ม X (ทั้งกลุ่ม) : เจ้าของ statement ต้องอยู่ใน Y
   รายการระหว่าง 2 บัญชีที่มี statement ทั้งคู่ และทั้งสองแถวผ่านตัวกรอง = เก็บแถวเดียว (แถวเงินออก) กันนับซ้ำ */
let CPG = null; const cut_ = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + "…" : String(s));
let CPAI = null;                                                       // ดัชนีคู่โอน -> ดัชนีบัญชีที่มี statement (เลขบัญชีเดียวกัน)
/* ตัวกรองคู่โอนรายบัญชี (ผู้ใช้สั่ง 7 ธ.ค. 69 "คู่โอนไม่แยกบัญชีได้แบบเลือกบัญชี"): F.cpa = ชุดคีย์บัญชีคู่โอน ; ฝั่ง Y = กลุ่มคู่โอนที่เลือก (F.cpg) ∪ บัญชีคู่โอนที่เลือก (F.cpa)
   คีย์ = "n" + เลขบัญชีเต็ม (ชื่อสะกดต่างกันของบัญชีเดียวกัน = คีย์เดียว ; ตรงกับบัญชีที่มี statement acK) / "m" + เลข|ชื่อ|ธนาคาร (เลขท้าย xxxx หรือไม่มีเลข) */
let CPK = null; const CPAN = new Map();                                // CPAN = คีย์ -> {name, bank, acc} สำหรับป้าย
let CPSH = null; const cpSh = (d) => { if (!CPSH) CPSH = new Set((DB.hub && DB.hub.sh) || []); return CPSH.has(d); };   // บัญชีรวมร้านค้า (เลขเดียวหลายร้าน เช่น SCB มณี SHOP) = แยกคีย์รายร้าน (7 ธ.ค. 69 : เดิมรวมเป็นจุดเดียวในเครือข่าย ดูเหมือนเชื่อม 23 บัญชี)
const cpK = (ci) => { if (!CPK) CPK = new Array(DB.cps.length); let k = CPK[ci]; if (k == null) { const c = DB.cps[ci], d = dg(c[0]); k = CPK[ci] = d && !/x/i.test(c[0]) && !cpSh(d) ? "n" + d : "m" + (c[0] || "") + "|" + (c[1] || "") + "|" + (c[2] || ""); } return k; };
const acK = (ai) => "n" + dg(DB.accounts[ai].acc);
/* มุมมองของแถวจากฝั่งบัญชีตามตัวกรอง (ผู้ใช้อนุมัติ 7 ธ.ค. 69 "เลือกครบ 2 ฝั่ง สลับฝั่งแล้วได้ยอดและภาพเดียวกัน")
   แถวที่เห็นจาก statement ของอีกฝั่ง และคู่โอนเป็นบัญชีตามตัวกรองที่มี statement = รายการของบัญชีตามตัวกรองด้วย
   -> ใช้เป็น [บัญชีตามตัวกรอง, คู่โอน = บัญชีเจ้าของ statement, ประเภทรายการกลับทิศ] ทุกที่ที่รวมยอดเข้า / ออก (การ์ด ตารางคู่โอน ชาร์ต)
   xIn() = ตัวตรวจฝั่งบัญชีตามตัวกรอง (null = ไม่ได้เลือกบัญชี) ; txFlip(i, inX) = null เมื่อใช้แถวตาม statement ได้ตรง ๆ ; acpOf(ai) = คู่โอนตัวแทนของบัญชีที่มี statement (รายการที่ใช้มากสุด) */
let ACP = null;
const KFLIP = [2, 3, 0, 1, 2];                                          // รับโอน <-> โอนออก / ฝากเงินสด <-> ถอนเงินสด / รับบริจาค -> โอนออก
function cpaiInit() { if (CPAI) return; const am = new Map(DB.accounts.map((x, i) => [dg(x.acc), i])); CPAI = new Map(); DB.cps.forEach((c, ci) => { const k = dg(c[0]); if (k && !/x/i.test(c[0]) && am.has(k)) CPAI.set(ci, am.get(k)); }); }
function mirInit() { cpaiInit(); if (!MIRO) mirBuild(); }
const acpOf = (ai) => { if (!ACP) { cpaiInit(); ACP = new Int32Array(DB.accounts.length).fill(-1); const u = new Map(); for (const r of DB.tx) u.set(r[4], (u.get(r[4]) || 0) + 1);
    for (const [ci, a] of CPAI) { const cur = ACP[a]; if (cur < 0 || (u.get(ci) || 0) > (u.get(cur) || 0)) ACP[a] = ci; } } return ACP[ai]; };
const xIn = () => { const gx = F.gx && F.gx.size ? F.gx : null, ac = F.accs; return ac.size || gx ? (ai) => ac.has(ai) || (!!gx && gx.has(DB.accounts[ai].g)) : null; };
const txFlip = (i, inX) => { const r = DB.tx[i]; if (!inX || inX(r[0])) return null; if (!CPAI) cpaiInit(); const xa = CPAI.get(cpOf(i)); if (xa == null || xa === r[0] || !inX(xa)) return null; const yc = acpOf(r[0]); return yc < 0 ? null : [xa, yc, KFLIP[r[2]]]; };
/* แถวจาก statement ของอีกฝั่ง : ทิศทาง + คู่โอน ในมุมมองของฝั่งบัญชีตามตัวกรอง [คู่โอน = เจ้าของ statement, ประเภทที่กลับด้าน]
   ใช้ได้แม้บัญชีฝั่งที่เลือกยังไม่มี statement ("ทั้งกลุ่ม") — การ์ดเงินเข้า-ออก / ตัวกรองประเภทรายการ / กลุ่มคู่โอน ใช้ค่านี้ ; คู่บัญชีของชาร์ตคอลัมน์ใช้ txFlip (ย้ายบัญชีได้เฉพาะที่มี statement) */
const txPv = (i, inX) => { const r = DB.tx[i]; if (!inX || inX(r[0])) return null; const yc = acpOf(r[0]); return [yc < 0 ? cpOf(i) : yc, KFLIP[r[2]]]; };
const cpaLab = (k) => { let e = CPAN.get(k);
  if (!e) { const ai = k[0] === "n" ? DB.accounts.findIndex((x) => "n" + dg(x.acc) === k) : -1;
    if (ai >= 0) { const x = DB.accounts[ai]; e = { name: x.name, bank: x.bank, acc: x.acc }; } else { const ci = DB.cps.findIndex((c, i) => cpK(i) === k); if (ci >= 0) { const c = DB.cps[ci]; e = { name: c[1], bank: c[2], acc: c[0] }; } }
    if (e) CPAN.set(k, e); }
  return e ? `${e.name || "ไม่ระบุชื่อ"}${e.acc ? " " + (e.bank || "") + " " + e.acc : ""}`.replace(/\s+/g, " ") : k.slice(1).replace(/\|/g, " ").trim(); };
const cpgLab = (gl) => { const ng = F.cpg.size, na = (F.cpa || new Set()).size; return !ng && !na ? "ทุกกลุ่มคู่โอน" : ng === 1 && !na ? "คู่โอน: " + gl([...F.cpg][0]) : !ng && na === 1 ? "คู่โอน: " + cpaLab([...F.cpa][0]) : "คู่โอน " + [ng ? ng + " กลุ่ม" : "", na ? na + " บัญชี" : ""].filter(Boolean).join(" · "); };
let CPAM = new Map();                                                    // บัญชีฝั่งคู่โอนตามตัวกรองปัจจุบัน (ไม่นับตัวกรองคู่โอนเอง) : คีย์ -> {k, g, name, bank, acc, v, n}
function cpgOpen() {                                                    // ตัวเลือกเสริม "เฉพาะที่โอนกับ…" = แผงตัวกรองคู่โอนเดิม (ผู้ใช้เลือกแบบ ก 7 ธ.ค. 69 : รวมปุ่ม บัญชี + กลุ่มคู่โอน เป็นปุ่มเดียว)
  const p = document.querySelector('[data-ddp="cpg"]'); if (!p) return;
  document.querySelectorAll("[data-ddp]").forEach((x) => (x.hidden = true)); document.querySelectorAll("[data-dd]").forEach((x) => x.classList.remove("open"));
  if (I2MIN) i2Min(false); p.hidden = false; cpaPaint(); p.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function cpaPaint() {                                                   // แผงตัวกรองคู่โอน: การ์ดรายกลุ่ม + รายบัญชี (ติ๊กเลือก) เรียงตามยอด ; แถวจาก statement ฝั่งอื่น (ทั้งกลุ่ม) ฝั่งคู่โอน = เจ้าของ statement
  const box = $("#cpaBox"); if (!box || box.closest("[data-ddp]").hidden) return;
  if (window.netCpaRow) netCpaRow();                                     // แถว "ตัวเชื่อมร่วม" (netview.js ; ผู้ใช้เลือกแบบ C 7 ธ.ค. 69)
  const gxOn = !!(F.gx && F.gx.size), side = F.accs.size || gxOn, inX = (ai) => F.accs.has(ai) || (gxOn && F.gx.has(DB.accounts[ai].g)), AG = new Map();
  for (const i of filterTx(true)) { const r = DB.tx[i], own = side && !inX(r[0]), ci = cpOf(i), k = own ? acK(r[0]) : cpK(ci); let e = AG.get(k);
    if (!e) { const x = own ? DB.accounts[r[0]] : null, c = DB.cps[ci]; AG.set(k, (e = x ? { k, g: x.g, name: x.name, bank: x.bank, acc: x.acc, v: 0, n: 0 } : { k, g: c[3], name: c[1], bank: c[2], acc: c[0], v: 0, n: 0 })); CPAN.set(k, e); }
    e.v += r[3]; e.n += r[5] || 1; }
  CPAM = AG;
  const qs = ($("#cpaQ").value || "").trim().toLowerCase(), cap = qs ? 80 : 12, G = new Map();
  for (const e of AG.values()) { let L = G.get(e.g); if (!L) G.set(e.g, (L = { g: e.g, v: 0, all: [], sel: 0 })); L.v += e.v; L.all.push(e); if (F.cpa.has(e.k)) L.sel++; }
  box.innerHTML = [...G.values()].sort((x, y) => y.v - x.v).map((L) => { const g = DB.groups[L.g], on = F.cpg.has(L.g);
    const hit = (qs ? L.all.filter((e) => (e.name || "").toLowerCase().includes(qs) || String(e.acc || "").includes(qs)) : L.all).sort((x, y) => y.v - x.v); if (qs && !hit.length) return "";
    const top = hit.slice(0, cap); if (!on) for (const e of hit.slice(cap)) if (F.cpa.has(e.k)) top.push(e);   // บัญชีที่เลือกไว้แสดงเสมอ
    return `<div class="accg" style="--c:${g[2]};--ci:${inkOn(g[2])}"><button class="ghead${on ? " on" : ""}" data-c="${L.g}" title="กดเพื่อเลือก / ยกเลิกทั้งกลุ่ม"><span class="dot" style="background:${g[2]}"></span><b>${esc(g[1].split(" (")[0])}</b><span class="n">${on ? "ทั้งกลุ่ม" : `${L.sel}/${fmt0(L.all.length)}`} · ${M(L.v)}</span></button>
      ${top.map((e) => `<label title="${esc(`${e.name || ""} ${e.bank || ""} ${e.acc || ""} · ${fmt(e.v)} บาท (${fmt0(e.n)} ครั้ง)`)}"><input type="checkbox" data-ck="${esc(e.k)}"${on || F.cpa.has(e.k) ? " checked" : ""}><span>${e.name ? esc(e.name) : "ไม่ระบุชื่อ"}</span><small>${esc(e.bank || "")} ${esc(e.acc || "")} · ${M(e.v)}</small></label>`).join("")}
      ${hit.length > top.length ? `<small class="muted cpamore">+ อีก ${fmt0(hit.length - top.length)} บัญชี — พิมพ์ค้นหาเพื่อเลือก</small>` : ""}</div>`; }).join("") || `<p class="muted" style="padding:6px">ไม่พบบัญชีคู่โอน${qs ? "ที่ค้นหา" : ""}</p>`;
  const sel = $("#cpaSel"); if (sel) { const S = [...F.cpa]; sel.innerHTML = S.slice(0, 8).map((k) => `<button class="chip sm on" data-ckx="${esc(k)}" title="เอาบัญชีคู่โอนนี้ออก">${esc(cpaLab(k))} ✕</button>`).join("") + (S.length > 8 ? `<small class="muted">+ อีก ${fmt0(S.length - 8)} บัญชี</small>` : ""); }
}
function cpaTog(k, on) {
  const e = CPAM.get(k) || CPAN.get(k);
  if (on) { if (!(e && F.cpg.has(e.g))) F.cpa.add(k); }
  else if (F.cpa.has(k)) F.cpa.delete(k);
  else if (e && F.cpg.has(e.g)) { F.cpg.delete(e.g); for (const x of CPAM.values()) if (x.g === e.g && x.k !== k) F.cpa.add(x.k); }   // เอา 1 บัญชีออกขณะเลือกทั้งกลุ่ม = บัญชีที่เหลือของกลุ่มกลายเป็นเลือกรายบัญชี
}
/* แถวคู่ของรายการเดียวกันที่เห็นจาก statement 2 ฝั่ง (7 ธ.ค. 69 — เดิมตัดแถวรับโอนทิ้งทุกครั้งที่ "คู่บัญชี" ผ่านตัวกรอง โดยไม่ดูว่า statement ผู้โอนมีรายการนั้นจริงหรือไม่
   → รายการที่เห็นฝั่งเดียว (statement ผู้โอนไม่ครอบคลุมช่วงนั้น / ไม่พิมพ์คู่โอน) หายจากยอด) : จับคู่รายแถว ผู้โอน + ผู้รับ + ยอดเท่ากัน เวลาใกล้สุด (≤ 1 นาที แล้ว ≤ 1 วัน) หนึ่งต่อหนึ่ง
   MIRO[แถวรับโอน] = แถวโอนออก / MIRI[แถวโอนออก] = แถวรับโอน / -1 = เห็นฝั่งเดียว */
let MIRO = null, MIRI = null;
function mirBuild() {
  const n = DB.tx.length; MIRO = new Int32Array(n).fill(-1); MIRI = new Int32Array(n).fill(-1);
  const ocp = (i) => (DB.txq && DB.txq[i] ? DB.txo[i] : DB.tx[i][4]), I = new Map(), O = new Map();
  for (let i = 0; i < n; i++) { const r = DB.tx[i], c = CPAI.get(ocp(i)); if (c == null || c === r[0]) continue;
    const inn = IN_K.includes(r[2]), k = (inn ? c + "|" + r[0] : r[0] + "|" + c) + "|" + Math.round(r[3] * 100), M = inn ? I : O; let L = M.get(k); if (!L) M.set(k, (L = [])); L.push(i); }
  for (const [k, L] of I) { const o = O.get(k); if (!o) continue; const used = new Uint8Array(o.length);
    for (const tol of [1, 1440]) for (const i of L) { if (MIRO[i] >= 0) continue; let best = -1, bd = tol + 1;
      for (let x = 0; x < o.length; x++) { if (used[x]) continue; const dt = Math.abs(DB.tx[o[x]][1] - DB.tx[i][1]); if (dt < bd) { bd = dt; best = x; } }
      if (best >= 0) { used[best] = 1; MIRO[i] = o[best]; MIRI[o[best]] = i; } } }
}
function filterTx(noY) {                                                // noY = ไม่ใช้ตัวกรองคู่โอน (รายชื่อบัญชีคู่โอนในแผงตัวกรอง)
  if (!F.cpa) F.cpa = new Set();
  const a = day2min(F.from), b = day2min(F.to) + 1440, q = F.q.trim().toLowerCase(), gx = !!(F.gx && F.gx.size), side = F.accs.size || gx;
  mirInit();
  const cpa = F.cpa || new Set(), ySet = !noY && (F.cpg.size > 0 || cpa.size > 0), inX = (ai) => F.accs.has(ai) || (gx && F.gx.has(DB.accounts[ai].g));
  const yC = (ci) => !ySet || F.cpg.has(DB.cps[ci][3]) || (cpa.size > 0 && cpa.has(cpK(ci)));   // คู่โอน (แถวจาก statement ฝั่ง X) อยู่ฝั่ง Y
  const yA = (ai) => !ySet || F.cpg.has(DB.accounts[ai].g) || (cpa.size > 0 && cpa.has(acK(ai)));   // เจ้าของ statement อยู่ฝั่ง Y
  const pass = (ai, cg, cy) => (inX(ai) && cy) || (gx && F.gx.has(cg) && !F.accs.has(ai) && yA(ai));
  /* เลือกครบ 2 ฝั่ง (บัญชี + คู่โอน): แถวจาก statement ของฝั่งคู่โอน ที่คู่โอนเป็นบัญชีที่เลือกไว้ = รายการของบัญชีที่เลือกด้วย (statement ของบัญชีที่เลือกอาจไม่ครอบคลุมช่วงนั้น)
     แถวที่มีคู่ใน statement ของบัญชีที่เลือกถูกตัดซ้ำด้านล่าง ; คู่ถอน-ฝากเงินสดที่แปลงเป็นเส้นโอนอยู่ที่แถวถอน จึงเห็นจากฝั่งผู้ฝากด้วย */
  const fx = (i, r, ci) => { if (!ySet || !F.accs.size || inX(r[0])) return false; const xa = CPAI.get(ci); return xa != null && xa !== r[0] && F.accs.has(xa) && yA(r[0]); };
  const sx = side ? inX : null, AKS = typeof akSet === "function" ? akSet() : null, HD = hidA().size ? hidSkip : null;   // HD = บัญชีที่ซ่อน (ไม่ใช้ statement ของบัญชีนั้น)   // AKS = เลือกดูกรรมรายเรื่อง / รายกรรม (actview.js)
  const ok = (i) => { const r = DB.tx[i];                                // แถวผ่านตัวกรองทุกข้อ (ยังไม่ตัดแถวคู่)
    if (AKS && !AKS.has(i)) return false;
    if (HD && HD(r[0])) return false;
    if (r[1] < a || r[1] >= b) return false;
    if (r[3] < F.min) return false;
    if (F.cpm === "pair" && !(txQ(i) && pqOn(txQ(i)))) return false;
    const ci = cpOf(i); let cp = DB.cps[ci], k = r[2];
    if (side) { if (!pass(r[0], cp[3], yC(ci)) && !fx(i, r, ci)) return false; const v = txPv(i, sx); if (v) { k = v[1]; cp = DB.cps[v[0]]; } } else if (ySet && !yC(ci)) return false;
    if (F.kinds.size && !F.kinds.has(k)) return false;
    if (q && !(cp[1].toLowerCase().includes(q) || cp[0].includes(q))) return false;
    return true; };
  const out = [];
  for (let i = 0; i < DB.tx.length; i++) {
    if (!ok(i)) continue;
    if (side) { const r = DB.tx[i], inn = IN_K.includes(r[2]), tq = txQ(i);
      if (tq && F.cpm !== "raw" && pqOn(tq)) {                           // คู่ถอน-ฝากเงินสดที่แปลงเป็นเส้นโอน: กติกาเดิม (ใช้แถวเงินออก)
        const cai = CPAI.get(cpOf(i)); if (inn && cai != null && cai !== r[0] && pass(cai, DB.accounts[r[0]].g, yA(r[0]))) continue; }
      else { const j = inn ? MIRO[i] : MIRI[i];                           // แถวคู่มีจริงและผ่านตัวกรองด้วย = เก็บแถวเดียว : แถวจาก statement ของฝั่ง X ก่อน ไม่งั้นแถวเงินออก
        if (j >= 0 && ok(j)) { const xi = inX(r[0]), xj = inX(DB.tx[j][0]); if (xi !== xj ? xj : inn) continue; } } }
    out.push(i);
  }
  return out;
}
function pAna() {
  const gAcc = {}; DB.accounts.forEach((a, i) => (gAcc[a.g] = gAcc[a.g] || []).push(i));
  const usedCpg = [...new Set(DB.cps.map((c) => c[3]))].sort((x, y) => x - y);
  const GXG = DB.groups.map((g, i) => (["t1", "pan", "pco", "ath", "rel", "tre", "con", "bld", "ctr", "lnd", "nom", "trip", "com", "kpk", "sst", "sus"].includes(g[0]) && (gAcc[i] || usedCpg.includes(i)) ? i : -1)).filter((i) => i >= 0);   // กลุ่มบุคคลที่เลือก "ทั้งกลุ่ม" ได้
  const yrs = []; for (let y = +DB.lo.slice(0, 4); y <= +DB.hi.slice(0, 4); y++) yrs.push(y);
  const PKS = (DB.pk || []).map(() => [0, 0]); (DB.txq || []).forEach((q, i) => { if (q) { PKS[q][0]++; PKS[q][1] += DB.tx[i][3]; } });
  const CPM_BTNS = [["raw", "ยอดโอนตรง (ค่าเริ่มต้น)"], ["all", "รวมคู่ถอน-ฝากเงินสด"], ["pair", "เฉพาะคู่ถอน-ฝากเงินสด"]].map(([k, l]) => `<button class="chip" data-cm="${k}">${l}</button>`).join("");
  const PQ_BTNS = (DB.pk || []).map((l, q) => (q && PKS[q][0] ? `<button class="chip" data-pq="${q}" title="${fmt(PKS[q][1])} บาท"><span class="dot" style="background:${PKC[q]}"></span>${esc(l)} <small>${fmt0(PKS[q][0])} · ${M(PKS[q][1])}</small></button>` : "")).join("") + (DB.pk ? `<button class="chip" data-pq="0">ทุกประเภท</button>` : "");
  // ลำดับหน้า (ผู้สั่งงาน 17 พ.ย. 69): ตัวเลขในกล่องบนสุด → แถบตัวกรอง → ชาร์ตเส้นเงิน → ตารางคู่โอนรายใหญ่ → ตารางรายการ (เต็มความกว้าง ไม่วางคู่กัน) → ชาร์ตอื่น
  $("#main").innerHTML = `
  <section class="flws" id="flWs">   <!-- กรอบเดียว: หัวข้อ + ริบบอน + ชาร์ต (ผู้ใช้สั่ง 7 ธ.ค. 69 "เส้นเงินตามตัวกรองไปไว้บนสุด เอากล่อง ribbon มาติดกับชาร์ต") -->
  <div class="card fcard" id="fCard">
   <!-- แถบตัวกรองมินิมอล (ผู้ใช้สั่ง 4 ธ.ค. 69 บ่าย "คำอธิบายสีเทาซ้ำ / เหลือพื้นที่มาก / ทำไมแยกกล่องค้นหา"):
        บรรทัด 1 = ช่องค้นหาเดียว (พิมพ์ = กรองคู่โอน ; Enter / ปุ่มรูปคน = ค้นรายชื่อผู้บริจาค) + ปุ่มตัวกรองบอกค่าปัจจุบัน (✕ ติดปุ่มที่กรองอยู่) ; บรรทัด 2 = มุมมองชาร์ต
        คำอธิบายอยู่ใน ⓘ ; มือถือ = แท็บ ตัวกรอง / มุมมองชาร์ต (ช่องค้นหาอยู่เหนือแท็บ) -->
   <div class="rib i2r${I2MIN ? " min" : ""}" id="rib" data-t="${I2T}">
    <div class="i2tb">
     <div class="i2ttl">${IC("flow", 17)}<b>เส้นเงินตามตัวกรอง</b>${infoI("ยอดตาม statement ของบัญชีที่เลือก — การโอนระหว่างบัญชีที่มี statement ทั้งสองฝั่งจะปรากฏทั้งฝั่งออกและฝั่งเข้า ; เงินบริจาคเข้าบัญชีมูลนิธิเป็นยอดรวมรายเดือน · กดกล่อง = เลือก (คำสั่งวิเคราะห์ความเชื่อมโยง / กรองตามที่เลือก อยู่ที่แท็บ วิเคราะห์) · ปุ่ม ▾ หน้าชื่อกล่อง หรือดับเบิลคลิกกล่อง = คลี่ทอดถัดไปของบัญชีที่มี statement (คลี่ได้หลายกล่อง กดซ้ำเพื่อยุบ) · ไล่แบบเข้าก่อนออกก่อน = เงินที่เข้า ณ เวลาใด จับกับรายการเงินออกถัดไปตามเวลาจนครบยอด · ตามสัดส่วน = โอนออกตามสัดส่วนยอดที่ไล่มาต่อยอดคงเหลือ (ตรงกับรายงาน) · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน · มุมมองเส้นเวลา 2 ฝั่ง = เรียงตามเวลา แท่งขึ้นคือเงินออกจากบัญชีตามตัวกรอง แท่งลงคือเงินเข้า กดแท่งเพื่อดูเฉพาะช่วงนั้น · มุมมองลำดับเหตุการณ์ = 1 ลูกศรคือ 1 รายการจริง เรียงตามเวลา เลนละ 1 บัญชี กดลูกศรเพื่อดูรายการก่อน-หลังของรายการนั้น · เลือกทั้งบัญชีและคู่โอน = ภาพคู่บัญชี ไป-กลับ ซึ่งเหมือนกันไม่ว่าเลือกฝั่งใดเป็นบัญชี และอ่าน statement ทั้ง 2 ฝั่ง · ค่าเริ่มต้นของชาร์ต = ทุกรายการในช่วง (เปลี่ยนเป็นไล่เงินได้ที่แท็บ วิเคราะห์ › ไล่เงิน) · ป้าย 1/2 2/2 หน้าชื่อ = บัญชีหรือกลุ่มเดียวกันที่ปรากฏหลายกล่อง")}</div>
     <div class="i2tabs" role="tablist">${[["home", "หน้าหลัก"], ["ana", "วิเคราะห์"], ["view", "มุมมอง"], ["pub", "ส่งออก"]].map(([k, l]) => `<button type="button" role="tab" data-i2t="${k}" aria-selected="${k === I2T}">${l}${k === "home" ? ` <b id="ribN"></b>` : k === "ana" ? ` <b id="laN"></b>` : ""}</button>`).join("")}</div>
     <label class="sbox rq">${IC("search", 16)}<input type="search" id="fQ" autocomplete="off" spellcheck="false" value="${esc(F.q)}" placeholder="ค้นหาชื่อ / เลขบัญชี · ผู้บริจาค" title="พิมพ์ = กรองคู่โอนทันที · ไม่พบในคู่โอน = ค้นในรายชื่อผู้บริจาคให้เอง · Enter = ค้นในรายชื่อผู้บริจาคทันที"><button class="sgo" id="dnGo" title="ค้นในรายชื่อผู้บริจาค (Enter)" aria-label="ค้นในรายชื่อผู้บริจาค">${IC("users", 16)}</button></label>
     <span class="i2tr"><button type="button" class="i2ca i2st" id="fStHome" data-streset="1" title="กลับหน้าเริ่มต้น — บัญชีรับบริจาค เข้า-ออก รวมประเภท แล้วค่อย ๆ คลี่ (ล้างตัวกรองและการคลี่ · กด ย้อนกลับ คืนตัวกรองได้)" aria-label="กลับหน้าเริ่มต้น">${IC("reset", 14)}<span>เริ่มต้น</span></button><button type="button" class="i2ca" id="fClrAll" data-clall="1" aria-label="ล้างตัวกรองและการเลือกทั้งหมด">${IC("fx", 14)}<span>ล้าง<span class="i2cax">ทั้งหมด</span></span><b id="fClrN"></b></button>${infoI("ช่องค้นหา: พิมพ์ = กรองคู่โอน (ชื่อ / เลขบัญชีที่โอนเข้า-ออกกับบัญชีที่มี statement) ทันที · กด Enter หรือปุ่มรูปคน = ค้นในรายชื่อผู้บริจาคด้วย (ผู้บริจาคเป็นข้อมูลอีกชุด เพราะเงินบริจาคเข้าบัญชีมูลนิธิเป็นยอดรวมรายเดือน ผู้บริจาครายคนจึงไม่ใช่คู่โอนในรายการ — พบแล้วชาร์ตเปลี่ยนเป็นไล่เงินผู้บริจาค ผลค้นหาอยู่ใต้ชาร์ต) · ปุ่มตัวกรองบอกค่าที่เลือกอยู่ กดเพื่อเลือก / ✕ เพื่อเอาออก ตัวเลขทั้งหน้าเปลี่ยนตาม · ริบบอนแบบ i2 4 แท็บ : หน้าหลัก = ตัวกรอง + ผู้บริจาค + ฟังก์ชันเฉพาะคดีนี้ · วิเคราะห์ = ค้นหา / เลือกบัญชี + วิธีไล่เงิน + ความเชื่อมโยง · มุมมอง = รูปแบบชาร์ต / จัดวาง / ซูม (เปลี่ยนวิธีแสดงอย่างเดียว ยอดเงินไม่เปลี่ยน) · ส่งออก = ไฟล์สำนวน · ปุ่มสีจาง = ใช้ไม่ได้ในมุมมองนั้น · ปุ่มลูกศรขวาบน = ย่อ / ขยายริบบอน")}${typeof lhBtn === "function" ? lhBtn(2) : ""}<button type="button" class="i2mn" data-i2min="1" title="${I2MIN ? "ขยายริบบอน" : "ย่อริบบอน"}" aria-label="ย่อ / ขยายริบบอน">${IC(I2MIN ? "down" : "up", 16)}</button></span>
    </div>
    <div class="i2body">
     <div class="i2pn" data-i2p="home">   <!-- ริบบอน 4 แท็บ ปุ่มใหญ่ปนปุ่มเล็กซ้อน (ผู้ใช้เลือก 7 ธ.ค. 69) : หน้าหลัก = ตัวกรอง + ผู้บริจาค + เฉพาะคดีนี้ -->
      ${i2g("ตัวกรอง", i2dd("acc", "bank", "เลือกบัญชี / บุคคล", 1) + i2k(i2dd("per", "cal", "ช่วงเวลา"), i2dd("kind", "list", "ประเภทรายการ")) + i2k(`<label class="i2s i2f" title="ยอดขั้นต่ำต่อรายการ (บาท)">${IC("i2gte", 15)}<span>ยอดขั้นต่ำ</span><input type="number" id="fMin" class="pin" min="0" step="1000" value="${F.min || ""}" placeholder="บาท" aria-label="ยอดขั้นต่ำ (บาท)"></label>`, `<button type="button" class="i2s dis" id="fClear" title="ล้างตัวกรองทั้งหมด" aria-label="ล้างตัวกรองทั้งหมด">${IC("fx", 15)}<span>ล้างตัวกรอง</span></button>`, i2s("back", "ย้อนกลับ", `data-fb="1"`, "ย้อนกลับตัวกรองก่อนหน้า")))}
      ${hidOn() ? i2g("บัญชี", i2b("eyeoff", hidA().size ? `ซ่อน ${fmt0(hidA().size)} บัญชี` : "ซ่อนบัญชี", `data-hida="1"${hidA().size ? ` data-hon="1"` : ""}`, "เลือกบัญชีที่ไม่นำมาวิเคราะห์ (ไม่ใช้ statement ของบัญชีนั้น)") + (window.unitRibBtn ? unitRibBtn() : "")) : ""}
      ${i2g("ผู้บริจาค", i2b("users", "ไล่เงินผู้บริจาค", `data-dnfind="1"`, "ค้นชื่อ / เลขบัญชีผู้บริจาค แล้วไล่เงินที่บริจาคเข้าบัญชีรับบริจาคไปตามทอด") + i2k(i2s("list", "รายชื่อผู้บริจาค", `data-dnl="1"`, "รายชื่อผู้บริจาครายคน (ชื่อ / เลขบัญชี / ยอดสะสม) ของบัญชีรับบริจาคตามตัวกรอง")))}
      ${i2g("ไล่ก้อนเงิน", i2b("route", "ไล่ก้อนใหญ่", `data-tlch="1"`, "Timeline ไล่ก้อนเงินอัตโนมัติ — ทุกรายการโอนออกตั้งแต่ยอดที่เลือกของบัญชีที่เลือก (ไม่ได้เลือก = บัญชีรับบริจาค) ไล่ต่อเองทุกทอดจนจบ ไม่ต้องตั้งค่า") + (DB.camp && DB.camp.items && DB.camp.items.length ? i2b("cal", "ตามช่วงรับบริจาค", `data-tlcamp="1"`, "ไล่ก้อนเงินตามช่วงเปิดรับบริจาคแต่ละเรื่อง — ช่วงที่เงินบริจาคเข้าพุ่ง + โพสต์บอกบุญที่พบในช่วง (ผู้วิเคราะห์ยืนยัน) · เงินบริจาคในช่วง = ก้อนของเรื่อง · แถบเวลา + ตารางเทียบทุกเรื่อง + ผังก้อนเงินรายเรื่อง") : "") + i2k(...TL_MINS.map((v) => `<button type="button" class="i2s${tlMinV() === v ? " on" : ""}" data-tlmin="${v}" title="ไล่ทุกก้อนตั้งแต่ ${v / 1e6} ล้านบาท" aria-label="ไล่ทุกก้อนตั้งแต่ ${v / 1e6} ล้านบาท">${IC("i2gte", 15)}<span>≥ ${v / 1e6} ล้าน</span></button>`)))}   <!-- Timeline ไล่ก้อนเงิน (ภาพ 4 ; ผู้ใช้เลือก 8 ธ.ค. 69) -->
      ${i2g("มุมมองลัด", i2k(i2os("flM", "i2box", "มุมมอง", "กล่องในชาร์ต: รายบัญชี / เป็นกลุ่ม (ค่าเริ่มต้น รายบัญชี) — ตัวเลือกเดียวกับแท็บ มุมมอง › กล่อง"), i2os("flS", "flow", "รูปแบบ", "รูปแบบชาร์ต — ตัวเลือกเดียวกับแท็บ มุมมอง › รูปแบบชาร์ต"), i2os("flT", "fifo", "ไล่เงิน", "วิธีไล่เงิน — ตัวเลือกเดียวกับแท็บ วิเคราะห์ › ไล่เงิน")))}   <!-- ทางลัด (ผู้ใช้สั่ง 7 ธ.ค. 69) -->
      ${(() => { const p_ = !window.SITE_KEY ? i2k(i2s("cal", "ทุกช่วงเวลา", `data-p="all"`), i2s("cal", "ก่อนตั้งมูลนิธิ", `data-p="before"`), i2s("cal", "หลังตั้งมูลนิธิ", `data-p="after"`)) : "", q_ = [typeof akOn === "function" && akOn() ? i2s("tline", "เรื่อง", `data-akp="c"`, "เลือกดูกรรมตามเหตุการณ์ที่เปิดรับบริจาค (ไลน์กลุ่ม) — เลือกได้หลายเรื่อง") : "", typeof akOn === "function" && akOn() ? i2s("tline", "กรรมที่", `data-akp="a"`, "เลือกดูกรรมฉ้อโกง (ฉ.) / กรรมฟอกเงิน (ฟ.) รายกรรม — เลือกได้หลายกรรม") : "", PKS.some((x) => x[0]) ? i2dd("cash", "coin", "คู่ถอน-ฝากเงินสด") : "", DB.cc ? i2s("card", "การใช้บัตรเครดิต", `data-gocc="1"`, "เปิดหน้าบัตรเครดิต") : ""].filter(Boolean); return p_ || q_.length ? i2g("เฉพาะคดีนี้", p_ + (q_.length ? i2k(...q_) : ""), "case") : ""; })()}
     </div>
     <div class="i2pn" data-i2p="ana">   <!-- วิเคราะห์ = การเลือก + ไล่เงิน + ความเชื่อมโยง · จัดอันดับ + ใช้การเลือก (linkan.js laRibbon) -->
      ${typeof laRibbon === "function" ? laRibbon(1) : ""}
      ${i2g(`<span data-gl="flT">ไล่เงิน</span>`, i2o("flT", "fifo", "ไล่เงิน", "วิธีไล่เงินเมื่อคลี่ทอดถัดไป : เส้นเงินทั้งหมด / เข้าก่อนออกก่อน / ตามสัดส่วน (ตั้ง เกินยอดได้ / หยุดก่อนถึงยอด / ยอดคงเหลือเดิม ที่ปุ่ม ตั้งค่าการไล่)", "i2v") + i2k(i2os("flL", "i2loop", "กล่องซ้ำ", "โหมดทุกรายการในช่วง: กดคลี่กล่องที่ซ้ำกับคอลัมน์ก่อนหน้า = เตือน / ไม่ให้คลี่ / ไม่เตือน"), `<button type="button" class="i2s" id="tlTg" title="Timeline เส้นเงินเป็นทอด" aria-label="Timeline เส้นเงินเป็นทอด">${IC("route", 15)}<span>Timeline เป็นทอด</span></button>`, `<button type="button" class="i2s dis" id="flClr" title="ยุบทอดที่คลี่ทั้งหมด" aria-label="ยุบทอดที่คลี่ทั้งหมด">${IC("shrink", 15)}<span>ยุบทอดที่คลี่</span></button>`) + i2k(`<button type="button" class="i2s" data-trset="1" title="วิธีไล่เงิน + ตั้งค่า : เข้าก่อนออกก่อน เกินยอดได้ / หยุดก่อนถึงยอด · รวมยอดคงเหลือเดิมของบัญชีที่เงินเข้า" aria-label="ตั้งค่าการไล่เงิน">${IC("set", 15)}<span>ตั้งค่าการไล่</span></button>`))}
      ${typeof laRibbon === "function" ? laRibbon(2) : ""}
     </div>
     <div class="i2pn" data-i2p="view">   <!-- มุมมอง = รูปแบบชาร์ต + จัดวาง + ซูม + แสดง (เปลี่ยนวิธีแสดงอย่างเดียว) -->
      ${i2g("รูปแบบชาร์ต", `<span class="seg big" data-seg="flS"></span>`)}
      ${i2g("จัดวาง", i2k(i2os("flM", "i2box", "กล่อง", "กล่องในชาร์ต: รวมเป็นกลุ่ม / แยกรายบัญชี"), i2os("flN", "i2row", "ต่อคอลัมน์", "จำนวนกล่องต่อคอลัมน์ (ที่เหลือรวมเป็นกล่องรายอื่น)"), i2os("flC", "i2col", "คอลัมน์", "จำนวนคอลัมน์ (ทอด) ที่แสดง")) + i2k(i2os("flG", "cal", "ช่วงละ", "เส้นเวลา 2 ฝั่ง: ความกว้างของแต่ละแท่ง"), i2os("flA", "lines", "แสดงเส้น", "ชาร์ตแยกรายบัญชี: แสดงทุกเส้น / n อันดับแรก"), `<label class="i2s i2o i2os" data-rr="flA" title="ยอดต่อเส้นขั้นต่ำ (ยอดรวมของคู่บัญชี) — เฉพาะชาร์ตแยกรายบัญชี">${IC("i2gte", 15)}<span>ยอดต่อเส้น</span><em id="faVl"></em><input type="number" id="faVc" min="0" step="10000" placeholder="บาท" aria-label="ยอดต่อเส้นขั้นต่ำ (กำหนดเอง)" hidden><select id="faV" class="i2ov" aria-label="ยอดต่อเส้นขั้นต่ำ"><option value="0">ทุกยอด</option>${FA_PRE.map((v) => `<option value="${v}">≥ ${fmt0(v)}</option>`).join("")}<option value="c">กำหนดเอง…</option></select></label>`))}
      ${i2g("ซูม", i2b("fit", "พอดีหน้าต่าง", `data-flz="fit"`) + i2k(i2s("zin", "ซูมเข้า", `data-flz="in"`), i2s("zout", "ซูมออก", `data-flz="out"`), `<button type="button" class="i2s" data-flz="1" title="ขนาดจริง (100%)" aria-label="ขนาดจริง (100%)">${IC("one", 15)}<span>ขนาดจริง</span><em id="flZl">100%</em></button>`))}
      ${i2g("แสดง", i2k(`<label class="i2s i2o i2os" title="ป้ายในกล่องชาร์ต: ชื่อบัญชี / เลขบัญชี / ทั้งสอง">${IC("tagl", 15)}<span>ป้ายกล่อง</span><em id="plabL"></em><select class="i2ov" id="plabS" aria-label="ป้ายกล่อง"><option value="name">ชื่อบัญชี</option><option value="acc">เลขบัญชี</option><option value="both">ชื่อ + เลข</option></select></label>`, i2s("i2auto", "คลี่ทอดอัตโนมัติ", `data-flauto="1"`, "คลี่ทอดถัดไปให้เองจนครบจำนวนคอลัมน์ (เปิด / ปิด)"), i2s("fs", "เต็มจอ", `data-flfs="1"`, "แสดงชาร์ตเต็มจอ (กด Esc เพื่อออก)")))}
     </div>
     <div class="i2pn" data-i2p="pub">   <!-- ส่งออก = แท็บแยก (ผู้ใช้เลือก "แยกส่งออก") -->
      ${i2g(typeof perOn === "function" && perOn() ? "รายงานประกอบ" : "สำนวน", i2b("doc", "ชุดข้อมูลสอบปากคำ", `data-wp="1"`, "ชุดข้อมูลสอบปากคำ (ตามตัวกรอง/ชื่อที่ค้นหา): Excel รวม 2 ชีต + ประเด็นคำถาม ตาราง ชาร์ต (Word)") + (window.meetBind ? i2k(`<button type="button" class="i2s" id="fMeet" title="ผูกตัวกรองนี้กับคำสั่งการจากที่ประชุม" aria-label="ผูกตัวกรองนี้กับคำสั่งการจากที่ประชุม">${IC("link", 15)}<span>ผูกคำสั่งการ</span></button>`) : ""))}
      ${window.outMenu && perOn() ? "" : i2g("ไฟล์", i2b("xls", "ตารางรายการ Excel", `data-txx="1"`, "รายการตามตัวกรองทุกแถว (Excel)") + i2k(i2s("img", "ภาพชาร์ต PNG", `data-flpng="1"`, "บันทึกภาพชาร์ต (PNG)")))}
     </div>
    </div>
    <div hidden>
      <select id="flS"><option value="st">ค่อย ๆ คลี่ (เริ่มต้น)</option><option value="sum">รวมยอดต่อคู่</option><option value="split">แยกเส้นละรายการ</option><option value="acc">แยกรายบัญชี (ครบทุกเส้น)</option><option value="time">เส้นเวลา 2 ฝั่ง</option><option value="seq">ลำดับเหตุการณ์</option>${window.lvOk && lvOk() ? `<option value="lk">ผังเส้นเงิน 5 แบบ</option>` : ""}</select>
      <select id="flM"><option value="d">รายบัญชี</option><option value="g">เป็นกลุ่ม</option></select>
      <select id="flN">${[8, 14, 24, 32].map((n) => `<option value="${n}">${n}</option>`).join("")}<option value="${FL_ALL}">ทั้งหมด</option></select>
      <select id="flC">${[3, 4, 5, 6, 8].map((n) => `<option value="${n}">${n}</option>`).join("")}</select>
      <select id="flT"></select>
      <select id="flL"><option value="w">เตือน (ค่าเริ่มต้น)</option><option value="b">ไม่ให้คลี่</option><option value="o">ไม่เตือน</option></select>
      <select id="flG"><option value="a">อัตโนมัติ</option><option value="y">ปี</option><option value="q">ไตรมาส</option><option value="m">เดือน</option><option value="d">วัน</option></select>
      <select id="flA"><option value="0">ทั้งหมด</option>${FA_TOP.map((n) => `<option value="${n}">${n} อันดับแรก</option>`).join("")}</select>
     </div>
   </div>
   <div class="fltact" id="fAct"></div>   <!-- แสดงเฉพาะเมื่อค้นแล้วไม่พบในคู่โอน (ปุ่มค้นต่อในผู้บริจาค) -->
   <span id="fSum" hidden></span>
   <div class="ddp" data-ddp="per" hidden><div class="frow"><input type="date" id="fFrom" value="${F.from}"> – <input type="date" id="fTo" value="${F.to}">
      <button class="chip" data-p="all">ทั้งหมด</button><button class="chip" data-p="before">ก่อนตั้งมูลนิธิ</button><button class="chip" data-p="after">หลังตั้งมูลนิธิ</button>
      <select id="fYr"><option value="">รายปี…</option>${yrs.slice().reverse().map((y) => `<option value="${y}">ปี ${y + 543}</option>`).join("")}</select></div></div>
   <div class="ddp" data-ddp="acc" hidden><div class="frow"><button class="chip" data-cpgo="1">${IC("users", 14)} เฉพาะที่โอนกับ…</button></div><div class="frow gxrow"><span class="gxl">${IC("users", 15)} ทั้งกลุ่ม</span>${GXG.map((g) => `<button class="chip gchip" data-gx="${g}" style="--c:${DB.groups[g][2]}"><span class="dot" style="background:${DB.groups[g][2]}"></span>${esc(DB.groups[g][1].split(" (")[0])}</button>`).join("")}${infoI("ทั้งกลุ่ม = รายการของบัญชีในกลุ่มที่มี statement รวมกับรายการของบัญชีอื่นที่โอนเข้า-ออกกับบัญชีของกลุ่มนี้ จึงเห็นบัญชีของกลุ่มที่ยังไม่มี statement ด้วย (เห็นเฉพาะรายการที่ทำกับบัญชีที่มี statement) · การ์ดยอดเงินเข้า / ออกด้านบนนับจากมุมของบัญชีที่มี statement · ด้านล่าง = เลือกรายบัญชีที่มี statement")}</div><div class="accgroups">${Object.keys(gAcc).map((g) => `<div class="accg" style="--c:${DB.groups[g][2]};--ci:${inkOn(DB.groups[g][2])}"><button class="ghead" data-g="${g}" title="กดเพื่อเลือก / ยกเลิกทั้งกลุ่ม"><span class="dot" style="background:${DB.groups[g][2]}"></span><b>${esc(DB.groups[g][1].split(" (")[0])}</b><span class="n" data-gn="${g}"></span></button>
        ${gAcc[g].map((i) => { const a = DB.accounts[i]; return `<label title="${a.bank} ${a.acc}"><input type="checkbox" data-a="${i}"><span>${esc(a.name)}</span><small>${a.bank} ${a.acc}</small></label>`; }).join("")}</div>`).join("")}</div></div>
   <div class="ddp" data-ddp="kind" hidden><div class="frow">${DB.kinds.map((k, i) => `<button class="chip" data-k="${i}"><span class="dot" style="background:${KCOL[i]}"></span>${k}</button>`).join("")}</div></div>
   <div class="ddp" data-ddp="cpg" hidden><div class="frow ddh"><b>${IC("users", 15)} เฉพาะที่โอนกับ…</b><span class="muted">ตัวเลือกเสริมของ เลือกบัญชี / บุคคล — จำกัดอีกฝั่งของรายการ</span>${ibx("x", "ปิด", 'data-ddx="1"')}</div><div class="frow gxrow"><span class="gxl">${IC("users", 15)} ทั้งกลุ่ม</span>${usedCpg.map((g) => `<button class="chip gchip" data-c="${g}" style="--c:${DB.groups[g][2]}"><span class="dot" style="background:${DB.groups[g][2]}"></span>${esc(DB.groups[g][1].split(" (")[0])}</button>`).join("")}${infoI("ชิปกลุ่ม / หัวการ์ด = ทั้งกลุ่ม · ติ๊กรายบัญชีด้านล่าง = เฉพาะบัญชีคู่โอนนั้น (เลือกได้หลายบัญชี หลายกลุ่ม) · รายชื่อ = บัญชีที่มีรายการกับบัญชีที่เลือกไว้ตามช่วงเวลา เรียงตามยอด · เอา 1 บัญชีออกขณะเลือกทั้งกลุ่ม = เหลือบัญชีอื่นของกลุ่ม")}</div><div class="frow netrow" id="netRow" hidden></div><div class="frow cpaq"><label class="sbox">${IC("search", 15)}<input type="search" id="cpaQ" placeholder="ค้นหาบัญชีคู่โอน (ชื่อ / เลขบัญชี)" aria-label="ค้นหาบัญชีคู่โอน"></label><span id="cpaSel" class="cpasel"></span></div><div class="accgroups" id="cpaBox"></div></div>
   <div class="ddp" data-ddp="cash" hidden><div class="frow">${CPM_BTNS}</div>
     <div class="frow" id="pqRow" hidden><label>ประเภทคู่</label>${PQ_BTNS}</div>
     ${infoI("ยอดโอนตรง = ตาม statement (ถอนเงินสดยังเป็นถอนเงินสด) ; รวมคู่ถอน-ฝาก = รายการถอนเงินสดที่จับคู่กับการฝากได้ แสดงเป็นเงินเข้าบัญชีผู้ฝาก")}</div>
  </div>
  <button class="fback" id="flBack" hidden title="ย้อนกลับ" aria-label="ย้อนกลับ">${IC("back", 20)}<span></span></button>
  ${typeof laRibbon === "function" ? `<div class="labar" id="laBar" hidden></div>` : ""}<div id="akBar" hidden></div>
  <div class="ctabs" id="ctTabs" role="tablist" hidden></div>   <!-- แท็บชาร์ต (linkan.js ctPaint ; ผู้ใช้เลือกแบบ ก 7 ธ.ค. 69) -->
  <div class="card flowcard">${nuOn() && typeof czTools === "function" ? `<div class="fltb" id="flTb"></div>` : ""}<div id="flow" class="flow"></div><div id="flTip" class="fltip" hidden></div></div>
  </section>
  <div id="dnRes" class="dnres"></div>   <!-- ตารางผลค้นหาผู้บริจาคอยู่ใต้ชาร์ต (ผู้ใช้สั่ง 25 พ.ย. 69) -->
  <div id="tlBox"></div>
  <div id="aScp" class="ascb" hidden></div>
  <div class="grid g4 kp8" id="aKpi"></div>   <!-- การ์ดยอดรวมอยู่เหนือตาราง (ผู้ใช้สั่ง 20 พ.ย. 69 "จะได้เห็นยอดรวมง่าย ๆ") -->
  <div id="dnHint"></div>   <!-- เงินบริจาคในตารางเป็นยอดรวมรายเดือน -> ปุ่มเปิดรายชื่อผู้บริจาครายคน (ผู้ใช้ถาม 7 ธ.ค. 69 "จะหาชื่อคนบริจาคอย่างไร") -->
  <div id="tCp"></div>
  <h2 id="txH">${IC("list")} รายการ <small id="txLab"></small> <span class="ibxs hx"><span id="txFb"></span><button class="ibx" id="txReset" title="กลับลำดับเดิม (วันที่-เวลา)" aria-label="กลับลำดับเดิม">${IC("reset", 16)}</button><button class="ibx" id="txXlsx" title="ส่งออก Excel" aria-label="ส่งออก Excel">${IC("xls", 16)}</button><button class="ibx wpb" data-wp="1" title="ชุดข้อมูลสอบปากคำ: Excel รวม 2 ชีต (คู่โอนรายใหญ่ + รายการย่อย) + ประเด็นคำถาม (Word)" aria-label="ชุดข้อมูลสอบปากคำ">${IC("doc", 16)}</button><button class="ibx" id="fCsv" title="ส่งออก CSV" aria-label="ส่งออก CSV">${IC("csv", 16)}</button></span></h2>
  <div class="tblwrap tbl1" id="tTx"></div>
  <p style="text-align:center"><button class="chip" id="more" title="แสดงเพิ่ม" aria-label="แสดงเพิ่ม">${IC("more", 16)}</button></p>
  <h2>ตามเวลา <small id="granLab"></small> <button class="ibx" id="gBtn" title="สลับ รายเดือน / รายปี" aria-label="สลับ รายเดือน / รายปี">${IC("swap", 16)}</button></h2>
  <div class="card"><div class="chartbox"><canvas id="cTime"></canvas></div></div>
  <div class="grid g2" style="margin-top:12px">
    <div><h2>ตามกลุ่มคู่โอน</h2><div class="card"><div class="chartbox tall"><canvas id="cCpg"></canvas></div></div></div>
    <div><h2>ตามบัญชี</h2><div class="card"><div class="chartbox tall"><canvas id="cAcc"></canvas></div></div></div>
  </div>
  `;
  const m = $("#main");
  { const fl = $("#flow"); if (fl && window.MutationObserver) new MutationObserver(() => flZoomApply()).observe(fl, { childList: true }); }   // ริบบอน › มุมมอง › ซูม คงค่าเมื่อชาร์ตวาดใหม่
  const ddClose = () => { $$("[data-ddp]", m).forEach((p) => (p.hidden = true)); $$("[data-dd]", m).forEach((x) => x.classList.remove("open")); };
  m.onclick = (e) => {
    if (!e.target.closest("#fCard,.lvrb,.lvdd")) ddClose();
    if (e.target.closest("[data-trset]") && !e.target.closest("#flow")) return trSetOpen();   // ปุ่มตั้งค่าการไล่ (ริบบอน / Timeline)
    const kc = e.target.closest("[data-kk]"); if (kc && window.ascKind && ascKind(kc.dataset.kk)) return; if (kc) { FHIST.push(fSnap()); const ks = kc.dataset.kk ? kc.dataset.kk.split(",").map(Number) : [], same = ks.length && ks.length === F.kinds.size && ks.every((k) => F.kinds.has(k)); F.kinds = new Set(same ? [] : ks); F.noAuto = false; return upd(); }
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.ddx) return ddClose();
    if (b.dataset.cpgo) return cpgOpen();
    if (b.dataset.sid) { const s = $("#" + b.dataset.sid); if (s.value !== b.dataset.sv) { s.value = b.dataset.sv; s.dispatchEvent(new Event("change", { bubbles: true })); } return; }   // ปุ่มมุมมองชาร์ต
    if (b.dataset.flok) { FL_OK = b.dataset.flok; return upd(); }
    if (b.dataset.netc != null) { FHIST.push(fSnap()); if (window.netPick) netPick(); F.noAuto = false; return upd(); }   // เลือก / เอาออก ตัวเชื่อมร่วมทั้งชุด (netview.js)
    if (b.dataset.neto != null) return window.netFromAna && netFromAna();
    if (b.dataset.ckx != null) { F.cpa.delete(b.dataset.ckx); F.noAuto = false; return upd(); }   // เอาบัญชีคู่โอนที่เลือกออก
    if (b.dataset.i2t) { I2T = b.dataset.i2t; ddClose(); if (I2MIN) i2Min(false); else i2Paint(); return; }   // แท็บริบบอนแบบ i2
    if (b.dataset.i2min) { ddClose(); return i2Min(!I2MIN); }
    if (b.dataset.clall) { clrAll(); return; }                         // ล้างทั้งหมด (แถบแท็บริบบอน)
    if (b.dataset.streset) { if (typeof stReset === "function") stReset(); return; }   // ↺ กลับหน้าเริ่มต้น (stview.js ; ผู้ใช้เลือก 8 ธ.ค. 69)
    if (b.dataset.la) { if (typeof laCmd === "function") laCmd(b.dataset.la, b); return; }   // แท็บ วิเคราะห์ / แถบการเลือก / แผงผลลัพธ์ (linkan.js)
    if (flTbClick(e)) return;
    if (b.dataset.flz) return flZoom(b.dataset.flz);
    if (b.dataset.flfs) return flFull();
    if (b.dataset.flpc) { PREF.flPc = +b.dataset.flpc; if (typeof savePref === "function") savePref(); return upd(); }   // สีรายคน ⇄ สีตามประเภทบัญชี (percol.js)
    if (b.dataset.flauto) { PREF.flAuto = PREF.flAuto === false; if (typeof savePref === "function") savePref(); F.noAuto = false; return upd(); }   // มุมมอง › คลี่ทอดอัตโนมัติ (ปุ่มเปิด-ปิด)
    if (b.dataset.plab) { PREF.chartLab = b.dataset.plab; if (typeof savePref === "function") savePref(); return upd(); }
    if (b.dataset.flpng) { const pb = $(".flowcard .pngbtn"); if (pb) pb.click(); else toast("ยังไม่มีภาพชาร์ต"); return; }
    if (b.dataset.txx) return txXlsx();
    if (b.dataset.gocc) return go("cc");
    if (b.dataset.dnl) { const hb = $("#dnHint"); hb.scrollIntoView({ behavior: "smooth", block: "center" }); return dnNames(hb, hb._accs || []); }   // รายชื่อผู้บริจาครายคน (donors.enc)
    if (b.dataset.dnf) { const q_ = $("#fQ"); if (I2MIN) i2Min(false); q_.scrollIntoView({ block: "center" }); q_.focus(); toast("พิมพ์ชื่อหรือเลขบัญชีผู้บริจาค — ไม่พบในคู่โอน ระบบค้นในรายชื่อผู้บริจาคให้เอง"); return; }
    if (b.dataset.tlcamp) return window.campOpen ? campOpen() : toast("ยังไม่มีข้อมูลช่วงเปิดรับบริจาค");   // ไล่ก้อนเงินตามช่วงเปิดรับบริจาค (camp.js ; ภาพ 7)
    if (b.dataset.tlch || b.dataset.tlmin) return tlChunks(+b.dataset.tlmin || 0, !!b.closest("#tlBox"));   // Timeline ไล่ก้อนเงิน (ภาพ 4)
    if (b.dataset.dnfind) { const q_ = $("#fQ"); if (q_.value.trim()) return qSearch(); q_.focus(); toast("พิมพ์ชื่อหรือเลขบัญชีผู้บริจาคในช่องค้นหา แล้วกด Enter"); return; }
    if (b.dataset.fax) { FHIST.push(fSnap()); const k = b.dataset.fax;   // แถบ "กำลังกรอง" กด ✕ เอาออกทีละอัน
      if (k === "per") { F.from = DB.lo; F.to = DB.hi; $("#fFrom").value = F.from; $("#fTo").value = F.to; }
      else if (k === "acc") { F.accs.clear(); F.gx && F.gx.clear(); F.cpg.clear(); F.cpa.clear(); } else if (k === "kind") F.kinds.clear(); else if (k === "cpg") { F.cpg.clear(); F.cpa.clear(); }
      else if (k === "cash") { F.cpm = "raw"; F.pq.clear(); } else if (k === "min") { F.min = 0; $("#fMin").value = ""; } else if (k === "q") { F.q = ""; $("#fQ").value = ""; } else if (k === "dn") { F.dn = false; DNT = null; $("#fQ").value = F.q; $("#dnRes").innerHTML = ""; }
      F.noAuto = false; SHOWN = 200; return upd(); }
    if (b.dataset.p || b.dataset.g || b.dataset.gx != null || b.dataset.k || b.dataset.c) F.noAuto = false;   // เปลี่ยนตัวกรอง = กลับไปคลี่อัตโนมัติได้
    if (b.dataset.dd === "acc" && typeof laPick === "function") { ddClose(); laPick("acc"); return; }   // ปุ่ม บัญชี = หน้าต่างเลือกบัญชี (linkan.js ; ผู้ใช้เลือกรวม 7 ธ.ค. 69)
    if (b.dataset.dd) { const p = $(`[data-ddp="${b.dataset.dd}"]`, m), was = p.hidden; ddClose(); p.hidden = !was; b.classList.toggle("open", was); if (was && b.dataset.dd === "cpg") cpaPaint(); return; }
    if (b.dataset.p) { const p = b.dataset.p; FHIST.push(fSnap()); F.from = p === "after" ? DB.cut : /^\d+$/.test(p) ? p + "-01-01" : DB.lo; F.to = p === "before" ? "2022-06-24" : /^\d+$/.test(p) ? p + "-12-31" : DB.hi; $("#fFrom").value = F.from; $("#fTo").value = F.to; }
    else if (b.dataset.g) { const ids = gAcc[b.dataset.g]; const all = ids.every((i) => F.accs.has(i)); ids.forEach((i) => (all ? F.accs.delete(i) : F.accs.add(i))); }
    else if (b.dataset.gx != null) tog(F.gx || (F.gx = new Set()), +b.dataset.gx);
    else if (b.dataset.k) tog(F.kinds, +b.dataset.k);
    else if (b.dataset.c) tog(F.cpg, +b.dataset.c);
    else if (b.id === "fClear") { resetF(); return pAna(); }
    else if (b.id === "fMeet") { return meetBind(); }
    else if (b.id === "fCsv") return csv();
    else if (b.id === "gBtn") F.gran = (F._g === "y") ? "m" : "y";
    else if (b.id === "more") { SHOWN += 300; return upd(true); }
    else if (b.id === "txReset") { TXS = TXS0(); return upd(true); }
    else if (b.id === "txXlsx") return txXlsx();
    else if (b.dataset.wp) { if (window.ascApply) ascApply(); return wpOpen({ IDX, SORTED, txRow, TXH }); }   // ชุดข้อมูลสอบปากคำ (wpack.js ; ผู้ใช้สั่ง 25 พ.ย. 69)
    else if (b.dataset.cs) F.cps = b.dataset.cs;
    else if (b.dataset.fm) flmSet(b.dataset.fm);
    else if (b.dataset.cm) { FHIST.push(fSnap()); F.cpm = b.dataset.cm; }
    else if (b.dataset.pq != null) { FHIST.push(fSnap()); const q = +b.dataset.pq; if (!q) F.pq.clear(); else { tog(F.pq, q); if (F.cpm === "raw") F.cpm = "all"; } }
    else if (b.dataset.fn) F.fln = +b.dataset.fn;
    else if (b.dataset.fc) { F.flc = +b.dataset.fc; F.dnx = null; }
    else if (b.id === "flClr") { FHIST.push(fSnap()); F.chain = []; F.noAuto = true; F.chOnly = false; }
    else if (b.dataset.flall) { FHIST.push(fSnap()); F.chOnly = false; }            // แสดงกล่องทอด 1 ทั้งหมด โดยคงกล่องที่คลี่ไว้ -> กดเลือกคลี่เพิ่มได้ (ผู้ใช้ถาม 20 พ.ย. 69 "กดได้ทีละ 1 บช")
    else if (b.dataset.flonly) { FHIST.push(fSnap()); F.chOnly = true; }
    else if (b.dataset.fcmore) { const want = F.flc + +b.dataset.fcmore; F.flc = [3, 4, 5, 6, 8].find((x) => x >= want) || 8; }
    else if (b.id === "flBack" || b.closest("#flBack") || b.dataset.fb) { if (!FHIST.length) return; F = FHIST.pop(); $("#fFrom").value = F.from; $("#fTo").value = F.to; $("#fQ").value = F.q; $("#fMin").value = F.min || ""; const y = F._y; delete F._y; if (y != null) { upd(); setTimeout(() => scrollTo({ top: y }), 30); return; } }
    else if (b.id === "dnGo" || b.dataset.dnb != null) return qSearch();   // ช่องค้นหาเดียว: ปุ่มรูปคน / ค้นต่อในผู้บริจาค / กลับผลค้นหา
    else if (b.dataset.dn != null) return donorDetail(+b.dataset.dn);
    else return;
    SHOWN = 200; upd();
  };
  $("#tCp").addEventListener("click", (e) => { const t = e.target.closest("[data-dti]"); if (t) { e.stopPropagation(); txModal(+t.dataset.dti); } }, true);
  $("#tCp").addEventListener("click", (e) => {                         // ตารางคู่โอนรายใหญ่แบบรวมบัญชีชื่อเดียวกัน
    const pp = e.target.closest("[data-cpp]"); if (pp) { e.stopPropagation(); PREF.cpPer = PREF.cpPer === false; savePref(); return upd(); }
    const f = e.target.closest("[data-cpf],[data-cpm]"); if (!f) return; e.stopPropagation(); e.preventDefault();
    let rows; if (f.dataset.cpf) { const [inn, ai, u] = f.dataset.cpf.split("|").map(Number); const G = (CPG || []).find((x) => x.inn === inn && x.ai === ai && x.u === u); if (!G) return; rows = G.m; }
    else { const [gi, k] = f.dataset.cpm.split("|").map(Number); const G = (CPG || [])[gi]; if (!G || !G.m[k]) return; rows = [G.m[k]]; }
    const s = fSnap(); s._y = scrollY; FHIST.push(s);
    F.cpa = new Set(rows.map((r) => cpK(r.ci))); F.cpg = new Set(); F.accs = new Set(rows.map((r) => r.ai)); F.gx = new Set();
    { const inn = rows[0].inn, want = inn ? IN_K : DB.kinds.map((_, k) => k).filter((k) => !IN_K.includes(k)), keep = want.filter((k) => !F.kinds.size || F.kinds.has(k)); F.kinds = new Set(keep.length ? keep : want); }
    upd(); setTimeout(() => { const t = $("#txH"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30); }, true);
  // ช่องค้นหาเดียว (4 ธ.ค. 69): พิมพ์ = กรองคู่โอน (m.oninput) ; Enter = ค้นรายชื่อผู้บริจาคด้วย ; ระหว่างไล่เงินผู้บริจาค พิมพ์แก้ = รอ Enter ค้นใหม่ / ลบข้อความ = กลับชาร์ตตามตัวกรอง
  // Enter / ปุ่มรูปคน: กรองคู่โอนทันที (ไม่รอหน่วงเวลา) แล้วค้นรายชื่อผู้บริจาค — สลับชาร์ตเป็นไล่เงินผู้บริจาคเองเฉพาะเมื่อไม่พบในคู่โอน
  //   (ชื่อที่เป็นทั้งคู่โอนและผู้บริจาค = ชาร์ตคงผลกรองคู่โอน ผลผู้บริจาคอยู่ใต้ชาร์ตพร้อมปุ่มแสดงในชาร์ต ; ทดสอบ 4 ธ.ค. 69 "สถิตย์" พบผู้บริจาคชื่อซ้ำ 112 บัญชี)
  let dnAT = 0, dnAQ = "";                                                // ไม่พบในคู่โอน = ค้นรายชื่อผู้บริจาคเอง ไม่ต้องกด Enter (ผู้ใช้ถาม 7 ธ.ค. 69)
  const dnAuto = (n) => { clearTimeout(dnAT); const q0 = F.q; if (n || F.dn || !q0 || q0.trim().length < 3 || dnAQ === q0) return;
    dnAT = setTimeout(() => { const x = $("#fQ"); if (F.dn || F.q !== q0 || !x || x.value !== q0) return; dnAQ = q0; donorSearch(q0, true); }, 700); };
  const dnHint = (X) => { const hb = $("#dnHint"); if (!hb) return; let v = 0, n = 0; const A = new Set();
    if (!F.dn) for (const i of X) { const r = DB.tx[i]; if (r[2] === 4) { v += r[3]; n += r[5] || 1; A.add(r[0]); } }
    const k = [...A].sort((p, q) => p - q).join(","), old = document.getElementById("chd-dnn"); if (old && hb._k !== k) old.remove(); hb._k = k; hb._accs = [...A];
    hb.innerHTML = v ? `<div class="dnhint">${IC("users", 18)}<span><b>เงินบริจาค ${M(v)} · ${fmt0(n)} ครั้ง</b> แสดงในตารางเป็นยอดรวมรายเดือน — ชื่อผู้บริจาครายคนอยู่ในรายชื่อผู้บริจาค</span><button class="btn" data-dnl="1">${IC("list", 15)} รายชื่อผู้บริจาค</button><button class="btn o" data-dnf="1">${IC("search", 15)} ค้นหาชื่อ / เลขบัญชี</button></div>` : ""; };
  const qSearch = () => { const v = $("#fQ").value; if (!v.trim()) return; if (!F.dn) { clearTimeout(tmr); F.q = v; upd(); } return donorSearch(v, !(!F.dn && F.q.trim() && FA_IDX.length)); };
  $("#fQ").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); qSearch(); } };
  m.onchange = (e) => { const t = e.target;
    if (t.dataset.pxs) { const s_ = $("#" + t.dataset.pxs); if (s_ && s_.value !== t.value) { s_.value = t.value; s_.dispatchEvent(new Event("change", { bubbles: true })); } return; }   // ริบบอน: เมนูเลือกตัวแทน
    if (t.id === "fFrom") F.from = t.value || DB.lo; else if (t.id === "fTo") F.to = t.value || DB.hi; else if (t.dataset.a) tog(F.accs, +t.dataset.a, t.checked); else if (t.dataset.ck != null) { cpaTog(t.dataset.ck, t.checked); F.noAuto = false; }
    else if (t.id === "flS") F.fls = t.value; else if (t.id === "flM") flmSet(t.value); else if (t.id === "flN") F.fln = +t.value; else if (t.id === "flC") { F.flc = +t.value; F.dnx = null; } else if (t.id === "flT") { if (F.dn && DNQ) { F.dnm = t.value; DNT = null; } else if (F.fls === "lk" && t.value !== "all") { F.fls = "sum"; F.flt = t.value; toast("เปิดชาร์ตไล่เงิน — กด กลับผังเส้นเงิน 5 แบบ เหนือชาร์ตเพื่อกลับ"); } else F.flt = t.value === "all" ? false : t.value; }
    else if (t.id === "flL") { PREF.flLoop = t.value; if (typeof savePref === "function") savePref(); drawFlow._lp = 0; drawFlow._blk = ""; }   // กล่องซ้ำ (โหมดทุกรายการในช่วง): เตือน / ไม่ให้คลี่ / ไม่เตือน — ผู้ใช้สั่ง 7 ธ.ค. 69 "ทั้งหมดที่ท่านแนะนำ"
    else if (t.id === "flG") F.flg = t.value;                             // เส้นเวลา 2 ฝั่ง: ช่วงละ ปี / ไตรมาส / เดือน / วัน
    else if (t.id === "flA") F.fat = +t.value || 0;                       // ชาร์ตแยกรายบัญชี: n อันดับแรก (ผู้ใช้สั่ง 7 ธ.ค. 69)
    else if (t.id === "faV") { if (t.value === "c") { const c = $("#faVc"); c.hidden = false; c.focus(); return; } F.fav = +t.value || 0; }
    else if (t.id === "faVc") F.fav = Math.max(0, +t.value || 0);
    else if (t.id === "plabS") { PREF.chartLab = t.value; if (typeof savePref === "function") savePref(); }   // มุมมอง › ป้ายกล่อง
    else if (t.id === "flAutoCk") { PREF.flAuto = t.checked; if (typeof savePref === "function") savePref(); F.noAuto = false; }   // มุมมอง › คลี่ทอดอัตโนมัติ (ค่าเดียวกับแผงตั้งค่า)
    else if (t.id === "fYr") { if (!t.value) return; F.from = t.value + "-01-01"; F.to = t.value + "-12-31"; $("#fFrom").value = F.from; $("#fTo").value = F.to; }
    else return; upd(); };
  let tmr, tmr2; m.oninput = (e) => { const t = e.target; if (t.id === "cpaQ") { clearTimeout(tmr2); tmr2 = setTimeout(cpaPaint, 180); return; } if (t.id !== "fMin" && t.id !== "fQ") return;
    if (t.id === "fQ" && F.dn) { if (t.value.trim()) return; $("#dnRes").innerHTML = ""; F.dn = false; DNT = null; F.q = ""; return upd(); }   // โหมดไล่เงินผู้บริจาค: ไม่กรองคู่โอนระหว่างพิมพ์
    if (t.id === "fQ" && !t.value.trim()) $("#dnRes").innerHTML = "";
    clearTimeout(tmr); tmr = setTimeout(() => { F.min = +$("#fMin").value || 0; F.q = F.dn ? "" : $("#fQ").value; upd(); }, 280); };
  const tog = (s, v, on) => ((on ?? !s.has(v)) ? s.add(v) : s.delete(v));
  let IDX = [], SORTED = [];
  ANA_UPD = () => upd(); ANA_SC = () => { SHOWN = 200; upd("s"); };   // ANA_SC = เปลี่ยนเฉพาะตัวเลข ตาราง กราฟใต้ผัง ตามกล่องที่กดในผัง (anascope.js)
  // ส่งออกรูปแบบเดียวกับตารางในเว็บ (ผู้ใช้สั่ง 20 พ.ย. 69): ผู้โอนซ้าย ผู้รับขวา แยกช่องเงินเข้า / ออก ไม่มีคอลัมน์ประเภท
  const txRow = (i) => { const r = DB.tx[i], a = DB.accounts[r[0]], c = DB.cps[cpOf(i)], iso = min2iso(r[1]), q = txQ(i), inn = IN_K.includes(r[2]);
    const me = [a.name, a.bank, a.acc], cp = [c[1] || "", c[2] || "", c[0] || ""], [S, D] = inn ? [cp, me] : [me, cp];
    const note = [(r[5] || 1) > 1 ? `ยอดรวม ${fmt0(r[5])} ครั้ง` : "", q && F.cpm !== "raw" && pqOn(q) ? `คู่ถอน-ฝาก: ${DB.pk[q]}${DB.txp && DB.txp[i] ? ` (ถอน ${fmt(DB.txp[i][0])} ฝาก ${fmt(DB.txp[i][1])})` : ""}` : ""].filter(Boolean).join(" · ");
    const t = String(txT(i) || ""), tm = /^\d{1,2}:\d{2}$/.test(t) ? t + ":00" : t;   // ไฟล์ส่งออก: วันที่ 20/11/2026 เวลา 11:00:00 (ผู้ใช้สั่ง 20 พ.ย. 69)
    const tv = TXV ? TXV.get(i) : r[3], note2 = TXV && tv < r[3] - 0.005 ? [note, `ไล่เงินผู้บริจาคได้ ${fmt(tv)} จากรายการ ${fmt(r[3])}`].filter(Boolean).join(" · ") : note;
    const xi_ = TXV ? null : xIn(), fv = xi_ ? txPv(i, xi_) : null;
    return [`${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`, tm, ...S, ...D, txCh(i), Math.round(tv * 100) / 100, cgL(fv ? DB.cps[fv[0]] : c), note2]; };
  const TXH = ["วันที่", "เวลา", "ผู้โอน", "ธนาคารผู้โอน", "บัญชีผู้โอน", "ผู้รับ", "ธนาคารผู้รับ", "บัญชีผู้รับ", "ช่องทาง", "ยอดเงิน (บาท)", "กลุ่มคู่โอน", "หมายเหตุ"];
  function txXlsx() {                                                  // ส่งออก Excel (.xlsx) ทุกแถวที่กรอง เรียงตามที่ตั้งไว้
    const rows = (SORTED.length ? SORTED : IDX).map(txRow);
    download2(anaFile("รายการเงิน", "xlsx"), xlsxBlob("รายการ", [TXH, ...rows], [12, 9, 34, 8, 15, 34, 8, 15, 30, 16, 26, 40]));
    toast(`ส่งออก ${fmt0(rows.length)} แถว`);
  }
  function csv() {
    const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const L = [TXH.join(",")].concat((SORTED.length ? SORTED : IDX).map((i) => txRow(i).map((v, j) => (j === 4 || j === 7 ? q(v ? "'" + v : "") : typeof v === "number" ? v : q(v))).join(",")));
    download(anaFile("รายการเงิน", "csv"), L.join("\r\n"), "text/csv");
  }
  function upd(tableOnly) {
    if (typeof akGuard === "function") akGuard();                     // กรรมที่เลือกไว้เปลี่ยนตามช่วงเวลา / บัญชี (actview.js)
    const SC = window.ascGet ? ascGet() : null, FLP = !!(SC && SC.flip); if (window.ascKey) ascKey(); const unS = SC ? ascSwap(SC) : null;   // SC = กล่องที่กดในผัง : ตัวเลขและตารางเป็นของบัญชีนั้น (anascope.js)
    const fOut = (f) => { if (!SC) return f(); unS(); try { return f(); } finally { ascSwap(SC); } };   // ส่วนที่ใช้ตัวกรองจริงของหน้า (ปุ่ม ริบบอน ผัง)
    try { updIn(tableOnly, SC, FLP, fOut); } finally { if (unS) unS(); } if (window.ascPaint) ascPaint(SC);
  }
  function updIn(tableOnly, SC, FLP, fOut) {
    const fk = (i, k) => (FLP || (SC && SC.inn && IN_K.includes(k) && SC.FA.has(DB.tx[i][0]) && SC.FA.has(CPAI.get(cpOf(i)))) ? KFLIP[k] : k);   // โอนระหว่างบัญชีในชุดเดียวกันที่เห็นจาก statement ผู้รับฝั่งเดียว = เงินออก (กติกาเดียวกับผัง)
    IDX = SC ? SC.rows : window.ascPlus ? ascPlus(filterTx()) : filterTx(); TXV = null;
    if (F.dn && DN && DNQ) { const dkey = `${F.flm}|${F.fln}|${F.cpm}|${[...F.pq].join(",")}|${dnmK()}`; if (!DNT || DNT.key !== dkey) DNT = donorTrace();   // การ์ด ตารางคู่โอน ตารางรายการ ชาร์ตอื่น ใช้ผลไล่เงินผู้บริจาคชุดเดียวกับชาร์ต
      if (DNT && DNT.tu) { TXV = DNT.tu; IDX = [...TXV.keys()].filter((i) => !F.kinds.size || F.kinds.has(DB.tx[i][2])).sort((a, b) => DB.tx[a][1] - DB.tx[b][1] || a - b); } }
    const KF = SC && SC.ks && SC.ks.size ? SC.ks : null, SA = IDX; if (KF) { const x_ = xIn(); IDX = IDX.filter((i) => { const p = x_ ? txPv(i, x_) : null; return KF.has(p ? p[1] : fk(i, DB.tx[i][2])); }); }   // กดการ์ดยอดรวมขณะเลือกบัญชีในผัง = กรองประเภทเฉพาะส่วนใต้ผัง (SA = ทุกประเภท)
    const K = DB.kinds.map(() => [0, 0]), byG = {}, byA = {}, byC = new Map(), byT = new Map(), pair = new Map(), PI = new Map();
    const span = (+F.to.slice(0, 4) * 12 + +F.to.slice(5, 7)) - (+F.from.slice(0, 4) * 12 + +F.from.slice(5, 7));
    const gy = F.gran === "y" || (F.gran === "auto" && span > 47); F._g = gy ? "y" : "m";
    const xin = TXV ? null : xIn();                                     // แถวจาก statement ของอีกฝั่ง -> มุมมองฝั่งบัญชีตามตัวกรอง (txFlip)
    for (const i of IDX) {
      const r0 = DB.tx[i], fv = xin ? txFlip(i, xin) : null, pv_ = xin ? txPv(i, xin) : null, r = fv ? [fv[0], r0[1], fv[2], r0[3], fv[1], r0[5]] : r0;
      const k = r[2], amt = TXV ? TXV.get(i) : r[3], n = r[5] || 1, ci = fv ? fv[1] : cpOf(i), inn = IN_K.includes(k) ? 0 : 1;
      const kp = pv_ ? pv_[1] : fk(i, k), cv = pv_ ? pv_[0] : FLP ? (acpOf(r0[0]) < 0 ? ci : acpOf(r0[0])) : ci, c = DB.cps[cv], innP = IN_K.includes(kp) ? 0 : 1;   // kp / cv = มุมมองของฝั่งที่เลือก (การ์ด กลุ่มคู่โอน กราฟเวลา) ; k / ci = คู่บัญชีของชาร์ต
      K[kp][0] += amt; K[kp][1] += n;
      const pk = ci * 4096 + r[0]; let pv = pair.get(pk); if (!pv) pair.set(pk, (pv = [0, 0, 0, 0])); pv[inn] += amt; pv[2 + inn] += n;
      { const pk2 = pk * 2 + inn; let L_ = PI.get(pk2); if (!L_) PI.set(pk2, (L_ = [])); L_.push(i); }   // โหมดไล่เงินผู้บริจาค: รายการของแต่ละคู่ (แตกใต้แถวตารางคู่โอน)
      (byG[c[3]] = byG[c[3]] || [0, 0])[innP] += amt;
      (byA[r[0]] = byA[r[0]] || [0, 0])[inn] += amt;
      let o = byC.get(cv); if (!o) byC.set(cv, (o = [0, 0, 0])); o[innP] += amt; o[2] += n;
      const tk = gy ? Math.floor(TXM[i] / 12) : TXM[i]; let t = byT.get(tk); if (!t) byT.set(tk, (t = [0, 0, 0, 0, 0])); t[kp] += amt;
    }
    const tin = K[0][0] + K[1][0] + K[4][0], tout = K[2][0] + K[3][0];
    // การ์ดยอดรวม = ตัวกรองประเภทรายการ (กด = กรองชาร์ต/ตาราง ; กดซ้ำ / การ์ดสุทธิ = ทุกประเภท ; ผู้ใช้สั่ง 20 พ.ย. 69) — ยอดบนการ์ดไม่ขึ้นกับตัวกรองประเภท จึงเห็นยอดทุกใบเสมอ
    let KK = K, nAll = IDX.length; if (F.kinds.size || KF) { const ks = F.kinds; F.kinds = new Set(); KK = DB.kinds.map(() => [0, 0]); const I2 = TXV ? [...TXV.keys()] : KF && !ks.size ? SA : SC ? fOut(() => { const k0_ = F.kinds; F.kinds = new Set(); try { return (ascGet() || SC).rows; } finally { F.kinds = k0_; } }) : window.ascPlus ? ascPlus(filterTx()) : filterTx(); nAll = I2.length; for (const i of I2) { const r = DB.tx[i], p2 = xin ? txPv(i, xin) : null, k2 = p2 ? p2[1] : fk(i, r[2]); KK[k2][0] += TXV ? TXV.get(i) : r[3]; KK[k2][1] += r[5] || 1; } F.kinds = ks; }
    const tinK = KK[0][0] + KK[1][0] + KK[4][0], toutK = KK[2][0] + KK[3][0], kO_ = KF || F.kinds, kOn = (ks) => ks.length === kO_.size && ks.every((k) => kO_.has(k));
    $("#aKpi").innerHTML = [["เงินเข้ารวม", tinK, KK[0][1] + KK[1][1] + KK[4][1], "", [0, 1, 4]], ["เงินออกรวม", toutK, KK[2][1] + KK[3][1], "r", [2, 3]], ["ถอนเงินสด", KK[3][0], KK[3][1], "x", [3]], ["ฝากเงินสด", KK[1][0], KK[1][1], "g", [1]], ["โอนออก / จ่าย", KK[2][0], KK[2][1], "r", [2]], ["รับโอน", KK[0][0], KK[0][1], "", [0]], ["รับบริจาค", KK[4][0], KK[4][1], "y", [4]], ["สุทธิ (เข้า − ออก)", tinK - toutK, nAll, "", []]]
      .map(([l, v, n, c, ks]) => `<div class="card kpi click ${c}${ks.length && kOn(ks) ? " on" : ""}" data-kk="${ks.join(",")}" title="${l} · ${fmt(v)} บาท · ${fmt0(n)} ${l.startsWith("สุทธิ") ? "แถวข้อมูล" : "ครั้ง"}${ks.length ? " — กดเพื่อกรองชาร์ตและตาราง" : ""}"><div class="l">${l}</div><div class="v">${MK(v)}</div><div class="s">${fmt(v)} บาท</div><div class="s">${fmt0(n)} ${l.startsWith("สุทธิ") ? "แถวข้อมูล" : "ครั้ง"}</div></div>`).join("");
    { const e0 = $("#aKpiN"); if (e0) e0.remove(); const h_ = !TXV && typeof perOn === "function" && perOn() && typeof pcX === "function" && !SC ? kpiNote(IDX, xin) : ""; if (h_) $("#aKpi").insertAdjacentHTML("afterend", `<p class="kpnote" id="aKpiN">${h_}</p>`); }
    $("#fSum").textContent = TXV ? `ไล่เงินผู้บริจาค ${fmt0(IDX.length)} รายการ · ${DNT.mode === "pro" ? "ยอด = ส่วนของเงินบริจาคที่ไล่ได้" : DNT.mode === "win" ? "ยอดเต็มของรายการในช่วงเวลาหลังเงินเข้า" : "ยอดเต็มของรายการ (เกิน / ขาดจากยอดที่รับ — หมายเหตุในกล่อง)"} · เงินออกรวมนับทุกทอด${DNT.ttg ? " · เฉพาะเส้นที่ถึงปลายทาง " + DNT.ttgL : ""}` : `${fmt0(IDX.length)} แถว`;
    fOut(() => { { const yr = F.from.slice(5) === "01-01" && F.to === F.from.slice(0, 4) + "-12-31" ? F.from.slice(0, 4) : "";
      const pk_ = F.from <= DB.lo && F.to >= DB.hi ? "all" : F.from <= DB.lo && F.to === "2022-06-24" ? "before" : F.from === DB.cut && F.to >= DB.hi ? "after" : "";
      const gl = (g) => DB.groups[g][1].split(" (")[0];
      const L = { per: [pk_ === "all" ? "ทุกช่วงเวลา" : pk_ === "before" ? "ก่อนตั้งมูลนิธิ" : pk_ === "after" ? "หลังตั้งมูลนิธิ" : yr ? "ปี " + (+yr + 543) : `${dTh(F.from)} – ${dTh(F.to)}`, pk_ !== "all"],
        acc: (() => { const xs = [F.gx && F.gx.size ? (F.gx.size === 1 ? "ทั้งกลุ่ม " + gl([...F.gx][0]) : `ทั้งกลุ่ม ${F.gx.size}`) : "", F.accs.size === 1 ? DB.accounts[[...F.accs][0]].name : F.accs.size ? `บัญชี ${F.accs.size}` : ""].filter(Boolean).join(" + "),
            ys = F.cpg.size || F.cpa.size ? cpgLab(gl).replace(/^คู่โอน:\s*/, "") : "";   // ปุ่มเดียว เลือกบัญชี / บุคคล (ผู้ใช้เลือกแบบ ก 7 ธ.ค. 69) : ฝั่งบัญชี ⇄ ฝั่งคู่โอน
          return [xs && ys ? `${xs} ⇄ ${ys}` : xs || (ys ? "กับ " + ys : "ทุกบัญชี"), !!(xs || ys)]; })(),
        kind: [F.kinds.size === 1 ? DB.kinds[[...F.kinds][0]].split(" (")[0] : F.kinds.size ? `ประเภทรายการ ${F.kinds.size}` : "ทุกประเภทรายการ", F.kinds.size > 0],
        cpg: [cpgLab(gl), F.cpg.size > 0 || F.cpa.size > 0],
        cash: [F.cpm === "raw" ? "ยอดโอนตรง" : (F.cpm === "pair" ? "เฉพาะคู่ถอน-ฝาก" : "รวมคู่ถอน-ฝาก") + (F.pq.size ? ` · ${F.pq.size} ประเภท` : ""), F.cpm !== "raw"] };
      // ปุ่มตัวกรองบอกค่าปัจจุบัน (ไม่กรอง = ชื่อตัวกรอง) + ✕ ติดปุ่มที่กรองอยู่ — แทนแถบ "กำลังกรอง" ที่ซ้ำกับปุ่ม (ผู้ใช้สั่ง 4 ธ.ค. 69)
      $$("[data-dd]", m).forEach((b_) => { const k_ = b_.dataset.dd, v = L[k_], t_ = k_ === "cash" && !v[1] ? b_.dataset.l : v[0]; b_.querySelector("em").textContent = t_; b_.title = `${b_.dataset.l}: ${v[0]}`; b_.classList.toggle("on", v[1]); const x_ = $(`.rbx[data-fax="${k_}"]`, m); if (x_) x_.hidden = !v[1]; });
      { const n_ = ["per", "acc", "kind", "cash"].filter((k) => L[k][1]).length + (F.min ? 1 : 0) + (F.q ? 1 : 0) + (F.dn ? 1 : 0);
        $("#ribN").textContent = n_ ? `(${n_})` : "";
        { const qb = $("#fQ"), qon = !!(F.q && F.q.trim()) && !F.dn; if (qb) { qb.parentNode.classList.toggle("on", qon); qb.title = qon ? `กำลังกรองคู่โอนด้วยคำว่า “${F.q.trim()}” — ยอดในชาร์ตและตารางนับเฉพาะคู่โอนที่ชื่อ / เลขบัญชีมีคำนี้ · ลบข้อความ = ยกเลิก` : "พิมพ์ = กรองคู่โอนทันที · Enter = ค้นในรายชื่อผู้บริจาคด้วย"; } }   // ข้อความที่ค้างในช่องค้นหาจำกัดยอดเงียบ ๆ (ผู้ใช้พบยอด 3 ค่า 7 ธ.ค. 69)
        $("#fAct").innerHTML = F.q && !F.dn && !IDX.length ? `<span class="muted">ไม่พบ “${esc(F.q)}” ในคู่โอน${F.q.trim().length >= 3 ? " — กำลังค้นในรายชื่อผู้บริจาคให้" : ""}</span><button class="chip" data-dnb="1">${IC("users", 14)} ค้นในรายชื่อผู้บริจาค</button>` : "";
        dnAuto(IDX.length); dnHint(IDX); }
    if (typeof akBar === "function") akBar();
      $$("[data-p]", m).forEach((b_) => b_.classList.toggle("on", b_.dataset.p === pk_));
      $("#fYr").value = yr && !pk_ ? yr : "";
      $("#pqRow").hidden = F.cpm === "raw";
      $("#fMin").classList.toggle("on", F.min > 0);
      $("#fClear").classList.toggle("dis", !(pk_ !== "all" || F.accs.size || (F.gx && F.gx.size) || F.kinds.size || F.cpg.size || F.cpa.size || F.min || F.q || F.cpm !== "raw" || F.pq.size || F.dn));
      clrAllSync();
      $("#flS").value = F.fls || "sum"; { const sv_ = (F.fls === "st" && typeof stOn === "function" && stOn()) || F.fls === "lac" || F.fls === "lk", ac = F.fls === "acc", sq = F.fls === "seq" && !(F.dn && DNQ), pv = typeof flowPairOn === "function" && flowPairOn(), tm = (F.fls === "time" && !(F.dn && DNQ)) || sq; $("#flM").hidden = $("#flN").hidden = ac || tm || sv_; $("#flC").hidden = ac || tm || pv || sv_; $("#flT").hidden = (ac && !(F.dn && DNQ)) || tm || pv || (sv_ && F.fls !== "lk"); $("#flA").hidden = !ac; $("#flG").hidden = !tm || sq; $("#flG").value = F.flg || "a"; $("#flA").value = String(F.fat || 0);
        const fv = $("#faV"), fc = $("#faVc"), v = F.fav || 0, pre = !v || FA_PRE.includes(v); if (v || fv.value !== "c") fv.value = pre ? String(v) : "c"; fc.hidden = fv.value !== "c"; if (v && !pre) fc.value = v; fv.classList.toggle("on", v > 0); fc.classList.toggle("on", v > 0 && !pre);
          { const l_ = $("#faVl"); if (l_) l_.textContent = fv.value === "c" ? "" : fv.options[fv.selectedIndex] ? fv.options[fv.selectedIndex].text : ""; if (fv.parentNode) fv.parentNode.classList.toggle("act", v > 0); } } $("#flM").value = F.flm; $("#flN").value = F.fln; $("#flC").value = F.flc; { const t = $("#flT"), dm = !!(F.dn && DNQ); if (t.dataset.m !== (dm ? "d" : "n")) { t.dataset.m = dm ? "d" : "n"; t.innerHTML = dm ? FLT_DN : FLT_FL; t.title = dm ? "วิธีไล่เงินผู้บริจาค" : "วิธีไล่เงินเมื่อกดกล่อง ▼ คลี่ทอดถัดไป (กดได้หลายกล่อง)"; }   // โหมดไล่เงินผู้บริจาค ใช้เมนูเดียวกัน (ผู้ใช้สั่ง 25 พ.ย. 69 "ซ้ำกับแถบด้านบน")
        t.value = dm ? dnMode() : F.flt === false ? "all" : F.flt === "pro" ? "pro" : "fifo";
        const l_ = $("#flL"); l_.hidden = t.hidden || dm || F.flt !== false || perOn(); l_.value = flLp(); }
      segSync(m); i2Sync(m); $("#flow").classList.toggle("flall", F.fln >= FL_ALL && F.fls !== "acc" && F.fls !== "time"); }
    $$("[data-k]", m).forEach((b) => { if (perOn() && b.closest("svg")) return; b.classList.toggle("on", F.kinds.has(+b.dataset.k)); });   /* เว็บ per : เส้นในผัง (data-k = คู่โอน) ไม่ใช่ปุ่มประเภทรายการ — เดิมล้างเส้นที่เลือกทุกครั้ง (21 ธ.ค. 69) */
    $$("[data-c]", m).forEach((b) => b.classList.toggle("on", F.cpg.has(+b.dataset.c))); cpaPaint();
    $$("[data-g]", m).forEach((b) => b.classList.toggle("on", gAcc[b.dataset.g].every((i) => F.accs.has(i))));
    $$("[data-a]", m).forEach((b) => (b.checked = F.accs.has(+b.dataset.a)));
    $$("[data-gx]", m).forEach((b) => b.classList.toggle("on", !!(F.gx && F.gx.has(+b.dataset.gx))));
    $$("[data-gn]", m).forEach((e) => { const ids = gAcc[e.dataset.gn]; e.textContent = `${ids.filter((i) => F.accs.has(i)).length}/${ids.length}`; });
    $$("button[data-cs]", m).forEach((b) => b.classList.toggle("on", F.cps === b.dataset.cs));
    $$("[data-fm]", m).forEach((b) => b.classList.toggle("on", F.flm === b.dataset.fm));
    $$("[data-cm]", m).forEach((b) => b.classList.toggle("on", F.cpm === b.dataset.cm));
    $$("[data-pq]", m).forEach((b) => { const q = +b.dataset.pq; b.classList.toggle("on", q ? F.pq.has(q) : !F.pq.size); b.disabled = F.cpm === "raw"; });
    $$("[data-fn]", m).forEach((b) => b.classList.toggle("on", F.fln === +b.dataset.fn));
    $$("[data-fc]", m).forEach((b) => b.classList.toggle("on", F.flc === +b.dataset.fc));
    { const c_ = $("#flClr"); if (c_) c_.classList.toggle("dis", !F.chain.length); }
    { const tf = $("#txFb"); if (tf) tf.innerHTML = FHIST.length ? `<button class="ibx fbk" data-fb="1" title="ย้อนกลับ (ตัวกรองก่อนหน้า)" aria-label="ย้อนกลับ">${IC("back", 16)}${FHIST.length > 1 ? `<small>${FHIST.length}</small>` : ""}</button>` : ""; const hb = $("#backBtn"); if (hb) hb.hidden = NAVD <= 0 && !FHIST.length; }
    { const fb_ = $("#flBack"); if (fb_) { fb_.hidden = !FHIST.length; fb_.querySelector("span").textContent = FHIST.length > 1 ? FHIST.length : ""; } }
    });
    FA_IDX = IDX; if (tableOnly !== "s") fOut(() => { drawFlow($("#flow"), pair); if (typeof stNote === "function") stNote($("#flow")); ONRS = () => { if (TAB !== "ana") return; drawFlow($("#flow"), pair); if (typeof stNote === "function") stNote($("#flow")); };
    tlRender(); });
    // ตาราง
    // คู่โอนรายใหญ่ (ผู้ใช้สั่ง 19 พ.ย. 69): ตารางรายการกลาง XT — เลือก 50 / 100 / 200 / ทุกรายการ + ค้นหาชื่อคู่โอน + ตัวกรองกลุ่ม/ธนาคาร + เรียง + กรองรายคอลัมน์ ; กดแถว = ใช้เป็นคำค้นของหน้า
    // คู่โอนรายใหญ่ รุ่น 20 พ.ย. 69 (ผู้ใช้สั่ง "ควรมีคอลัมน์ผู้โอน กับรับโอน กรณีเลือกผู้โอนหลายบัญชี"): 1 แถว = 1 คู่ ผู้โอน → ผู้รับ (แยกทิศทาง) จาก pair ; กดแถว = ดูรายการของคู่นั้น
    const accL = (ai) => { const a = DB.accounts[ai]; return `${gTag(accCol(ai), a.name)} <small class="muted">${a.bank} ${a.acc}</small>${window.susA ? susA(ai) : ""}`; };   // ป้ายผู้ต้องหา (susmark.js ; ภาพ 6)
    const cpL = (ci) => { const c = DB.cps[ci]; return `<span class="gbar" style="--c:${cpCol(ci)}">${c[1] ? esc(c[1]) : `<span class="muted">ไม่ระบุชื่อ</span>`} <small class="muted">${esc(c[2] || "")} ${esc(c[0] || "")}</small></span>${stmBadge(c[0])}${window.susC ? susC(ci) : ""}`; };
    const cpT = (ci) => { const c = DB.cps[ci]; return `${c[1] || ""} ${c[2] || ""} ${c[0] || ""}`.trim(); }, acT = (ai) => { const a = DB.accounts[ai]; return `${a.name} ${a.bank} ${a.acc}`; };
    const cpRaw = []; for (const [key, v] of pair) { const ci = Math.floor(key / 4096), ai = key % 4096, c = DB.cps[ci], gl = cgL(c);
      if (v[0] > 0) cpRaw.push({ ci, ai, inn: 1, g: c[3], gl, i: v[0], o: 0, n: v[2], v: v[0], I: PI.get(key * 2) });
      if (v[1] > 0) cpRaw.push({ ci, ai, inn: 0, g: c[3], gl, i: 0, o: v[1], n: v[3], v: v[1], I: PI.get(key * 2 + 1) }); }
    /* A2 รอบมินิมอล 6 ธ.ค. 69 (ผู้ใช้อนุมัติ): การโอนระหว่าง 2 บัญชีที่มี statement ทั้งคู่ เดิมขึ้น 2 แถว (แถวโอนออกจาก statement ผู้โอน + แถวรับโอนจาก statement ผู้รับ ป้ายกลุ่มต่างกัน)
       → 1 แถวต่อคู่ ผู้โอน → ผู้รับ ใช้ฝั่งที่ยอดมากกว่า (กติกาเดียวกับชาร์ต: เส้นเงินซ้ำระหว่างคู่บัญชีใช้ยอดที่ใหญ่กว่า) ; คู่โอนชื่อสะกดต่างกันของเลขบัญชีเดียวกันรวมแถวเดียว */
    /* + คู่โอนที่ชื่อ / เลขบัญชี / ธนาคารเหมือนกันทุกช่องแต่เป็นคนละรายการในข้อมูล (DB.cps ซ้ำ เช่น "ถอนเงินสด") = แถวเดียว ยอดรวมกัน */
    const cpRows = [], MIR = new Map(), SAME = new Map(), sm = (L) => L.reduce((t, r) => t + r.v, 0);
    const mrg = (L, two) => { if (L.length === 1 && !two) return L[0]; const b = L.reduce((m, r) => (r.v > m.v ? r : m), L[0]);
      return Object.assign({}, b, { v: sm(L), i: L.reduce((t, r) => t + r.i, 0), o: L.reduce((t, r) => t + r.o, 0), n: L.reduce((t, r) => t + r.n, 0), I: L.some((r) => r.I) ? L.flatMap((r) => r.I || []) : undefined, two }); };
    for (const r of cpRaw) { const cai = CPAI ? CPAI.get(r.ci) : null;
      if (cai == null || cai === r.ai) { const c = DB.cps[r.ci], k = `${r.inn}|${r.ai}|${c[0]}|${c[1]}|${c[2]}`; let L = SAME.get(k); if (!L) SAME.set(k, (L = [])); L.push(r); continue; }
      const k = (r.inn ? cai : r.ai) * 4096 + (r.inn ? r.ai : cai); let o = MIR.get(k); if (!o) MIR.set(k, (o = [[], []])); o[r.inn].push(r); }
    for (const L of SAME.values()) cpRows.push(mrg(L, false));
    for (const [O, I] of MIR.values()) cpRows.push(mrg(!I.length ? O : !O.length ? I : sm(O) >= sm(I) ? O : I, !!(O.length && I.length)));
    cpRows.sort((x, y) => y.v - x.v);
    const cpDet = (r) => { const I = (r.I || []).slice().sort((a, b) => DB.tx[a][1] - DB.tx[b][1] || a - b);
      return `<table class="dtx"><tr><th>#</th><th>วันเวลา</th><th>ผู้โอน</th><th>ผู้รับ</th><th>ช่องทาง</th><th class="n">ยอดที่ไล่ได้ (บาท)</th><th class="n">ยอดเต็มรายการ</th></tr>${I.map((i, k) => { const t_ = DB.tx[i], [fr, to] = txSides(i);
        return `<tr class="click" data-dti="${i}" title="ดูรายละเอียดรายการนี้"><td>${k + 1}</td><td>${dtTi(i)}</td><td>${esc(fr)}</td><td>${esc(to)}</td><td class="chn">${esc(txCh(i))}</td><td class="n"><b>${fmt(TXV ? TXV.get(i) : t_[3])}</b></td><td class="n">${fmt(t_[3])}</td></tr>`; }).join("")}</table>`; };
    /* แถวละ 1 คน / บริษัท (รวมบัญชีชื่อเดียวกัน ; ผู้ใช้เลือก "แบบ ข + ตาราง" 10 ธ.ค. 69) — กดแถว = แตกดูรายบัญชี ; ปุ่มกรวย = กรองหน้าเป็นคนนั้นทุกบัญชี ; ปุ่ม "รวมชื่อเดียวกัน" = สลับกลับแบบรายคู่บัญชี
       ไม่ใช้ในโหมดไล่เงินผู้บริจาค (แถวแตกเป็นรายการย่อยแบบเดิม) */
    const CPGON = !TXV && nuOn() && PREF.cpPer !== false, cpTog = `<button class="chip sm${CPGON ? " on" : ""}" data-cpp="1" title="รวมบัญชีชื่อเดียวกัน (คนเดียว / บริษัทเดียว หลายเลขบัญชี) เป็นแถวเดียว — ยังไม่ยืนยันว่าเป็นคนเดียวกัน">${IC("users", 13)} รวมชื่อเดียวกัน</button>`;
    const fbk = FHIST.length ? `<button class="ibx fbk" data-fb="1" title="ย้อนกลับ (ตัวกรองก่อนหน้า)" aria-label="ย้อนกลับ">${IC("back", 16)}${FHIST.length > 1 ? `<small>${FHIST.length}</small>` : ""}</button>` : "";
    if (CPGON) {
      const PX = perIdx(), GR = new Map();
      for (const r of cpRows) { const u = PX.of[r.ci], k = r.inn + "|" + r.ai + "|" + u; let G = GR.get(k); if (!G) GR.set(k, (G = { u, ai: r.ai, inn: r.inn, g: PX.L[u].g, gl: r.gl, v: 0, n: 0, m: [] })); G.m.push(r); G.v += r.v; G.n += r.n; }
      CPG = [...GR.values()].sort((a, b) => b.v - a.v); CPG.forEach((G) => G.m.sort((a, b) => b.v - a.v));
    }
    const cpAcN = (G) => new Set(G.m.map((r) => { const c = DB.cps[r.ci], a = dg(c[0]); return a && !/x/i.test(c[0] || "") ? a : "i" + r.ci; })).size;
    const perL = (G) => { const p = perIdx().L[G.u], na = cpAcN(G), bk = [...new Set(G.m.map((r) => DB.cps[r.ci][2]).filter(Boolean))];
      return `<span class="gbar" style="--c:${cpCol(G.m[0].ci)}"><b>${esc(p.name || "ไม่ระบุชื่อ")}</b>${na > 1 ? ` <span class="cppn" title="รวมจากชื่อ / เลขบัญชี — ยังไม่ยืนยันว่าเป็นคนเดียวกัน">${na} บัญชี</span>` : ` <small class="muted">${esc(DB.cps[G.m[0].ci][2] || "")} ${esc(DB.cps[G.m[0].ci][0] || "")}</small>${stmBadge(DB.cps[G.m[0].ci][0])}`}${na > 1 ? ` ${bk.map((b) => `<span class="cppb">${esc(b)}</span>`).join("")}${(() => { const q = G.m.filter((r) => /req|got/.test(stmSt(DB.cps[r.ci][0]))).length; return q ? ` <span class="stmq" style="--c:${smc("yel", "#2E7D32")}" title="บัญชีในกลุ่มนี้ที่ขอ statement แล้ว (แท็บคุมบัญชี)">ขอ STM แล้ว ${q}</span>` : ""; })()}` : ""}</span>${window.susC ? susC(G.m[0].ci) : ""} <button class="ibx sm" data-cpf="${G.inn}|${G.ai}|${G.u}" title="กรองหน้าเป็นคนนี้ (ทุกบัญชี)">${IC("fx", 13)}</button>`; };
    const perT = (G) => `${perIdx().L[G.u].name} ` + G.m.map((r) => cpT(r.ci)).join(" ");
    const acsL = (G) => { const A = [...new Set(G.m.map((r) => r.ai))]; return A.length === 1 ? accL(A[0]) : `<span class="muted">${A.length} บัญชี</span> ${A.slice(0, 3).map((ai) => gTag(accCol(ai), DB.accounts[ai].name)).join(" ")}`; };
    const acsT = (G) => [...new Set(G.m.map((r) => acT(r.ai)))].join(" ; ");
    const memT = (G) => G.m.map((r) => { const c = DB.cps[r.ci]; return `${c[1] || ""} ${c[2] || ""} ${c[0] || ""} ${fmt(r.v)} บาท (${r.n} ครั้ง)`.replace(/\s+/g, " ").trim(); }).join(" ; ");
    const perDet = (G) => `<table class="dtx cpd"><tr><th>บัญชี${G.inn ? "ผู้โอน" : "ผู้รับ"} (${G.m.length})</th><th class="n">ยอดเงิน (บาท)</th><th class="n">ครั้ง</th><th class="n">%</th></tr>${G.m.map((r, k) => `<tr class="click" data-cpm="${CPG.indexOf(G)}|${k}" title="ดูรายการของบัญชีนี้"><td>${cpL(r.ci)}</td><td class="n"><b>${fmt(r.v)}</b></td><td class="n">${fmt0(r.n)}</td><td class="n">${G.v ? ((r.v / G.v) * 100).toFixed(1) : "0.0"}%</td></tr>`).join("")}</table>`;
    /* แถวย่อยรายบัญชี เต็มความกว้าง คอลัมน์ตรงกับแถวหลัก : ผู้โอน · ผู้รับ · กลุ่ม · % · ยอด · ครั้ง (ผู้ใช้สั่ง 14 ธ.ค. 69 "ทำส่วนรายละเอียดแยกบัญชีให้ยาวเท่าแถบเดิม รายละเอียดโอนเข้าออกเหมือนเดิม") ; จอแคบใช้ตารางย่อยแบบพอดีจอ */
    const perRows = (G, i0) => innerWidth <= 760 ? "" : G.m.map((r, k) => `<tr class="xsub click${k === G.m.length - 1 ? " last" : ""}" data-cpm="${CPG.indexOf(G)}|${k}" title="ดูรายการของบัญชีนี้"><td class="n"><span class="xcar xcar0"></span> ${i0 + 1}.${k + 1}</td><td>${G.inn ? cpL(r.ci) : accL(r.ai)}</td><td>${G.inn ? accL(r.ai) : cpL(r.ci)}</td><td>${gTag(DB.groups[r.g][2], r.gl)}</td><td class="n" title="สัดส่วนของยอดรวมชื่อนี้">${G.v ? ((r.v / G.v) * 100).toFixed(1) : "0.0"}%</td><td class="n"><b>${fmt(r.v)}</b></td><td class="n">${fmt0(r.n)}</td><td hidden></td></tr>`).join("");
    if (CPGON) xtMount($("#tCp"), { id: "anaCp2g", title: `คู่โอนรายใหญ่ — รวมบัญชีชื่อเดียวกัน (${SC ? SC.nm : "ตามตัวกรองของหน้า"})`, noBar: true, pre: fbk + cpTog,
      note: "1 แถว = 1 คน / บริษัท ต่อ 1 บัญชีที่มี statement ทิศทางเดียวกัน (รวมทุกบัญชีที่ชื่อเดียวกันหลังตัดคำนำหน้า เว้นวรรค วรรณยุกต์ หรือเลขบัญชีเดียวกัน — เป็นการรวมจากชื่อ ยังไม่ยืนยันว่าเป็นคนเดียวกัน) · กดแถว = แตกดูรายบัญชี (กดบัญชี = ดูรายการ) · ปุ่มกรวยท้ายชื่อ = กรองหน้าเป็นคนนั้นทุกบัญชี · Excel มีคอลัมน์รายบัญชีครบ · ปุ่ม รวมชื่อเดียวกัน = สลับเป็นแถวรายคู่บัญชีแบบเดิม",
      rows: CPG, lims: [50, 100, 200, 0], ...anaXl("คู่โอนรายใหญ่ รวมบัญชีชื่อเดียวกัน (แบบ Pv out)"), xlBook: (R) => cpPvBook(R, true), sort0: [], sum: (R) => `รวม ${M(R.reduce((t, r) => t + r.v, 0))}`,
      cols: [["#", () => 0, "n"], ["ผู้โอน", (G) => (G.inn ? perT(G) : acsT(G)), "t", (G) => (G.inn ? perL(G) : acsL(G))], ["ผู้รับ", (G) => (G.inn ? acsT(G) : perT(G)), "t", (G) => (G.inn ? acsL(G) : perL(G))],
        ["กลุ่มคู่โอน", (G) => G.gl, "t", (G) => gTag(DB.groups[G.g][2], G.gl)], ["บัญชี", (G) => cpAcN(G), "a", (G) => fmt0(cpAcN(G))],
        ["ยอดเงิน (บาท)", (G) => G.v, "a", (G) => `<b>${fmt(G.v)}</b>`], ["ครั้ง", (G) => G.n, "a", (G) => fmt0(G.n)], ["รายบัญชี (ยอด / ครั้ง)", memT, "t", null, "xl"]],
      detail: perDet, detailRows: perRows, key: (G) => G.inn + "|" + G.ai + "|" + G.u, hasDet: (G) => G.m.length > 1, rowAttr: (G) => (G.m.length > 1 ? 'class="click" title="แตกดูรายบัญชี"' : 'class="click" title="ดูรายการของคู่นี้"'),
      onRow: (G) => { const b = $(`#tCp [data-cpf="${G.inn}|${G.ai}|${G.u}"]`); if (b) b.click(); } });
    else xtMount($("#tCp"), { id: "anaCp2", title: `คู่โอนรายใหญ่ (${SC ? SC.nm : "ตามตัวกรองของหน้า"})`, noBar: true, pre: fbk + (TXV || !nuOn() ? "" : cpTog),
      note: "1 แถว = 1 คู่ ผู้โอน → ผู้รับ (บัญชีที่มี statement = ป้ายสี ; คู่โอน = แถบสีกลุ่ม) · คู่ที่มี statement ทั้ง 2 ฝั่ง = แถวเดียว ใช้ยอดฝั่งที่มากกว่า · ค้นหา / กรองกลุ่มคู่โอน ใช้ช่องค้นหาและตัวกรองด้านบน · กรวยที่หัวคอลัมน์ = กรองเฉพาะในตารางนี้ · กดแถว = ดูรายการของคู่นั้น",
      rows: cpRows, lims: [50, 100, 200, 0], ...anaXl("คู่โอนรายใหญ่ (แบบ Pv out)"), xlBook: (R) => cpPvBook(R, false), sort0: [], sum: (R) => `รวม ${M(R.reduce((t, r) => t + r.v, 0))}`,
      cols: [["#", () => 0, "n"], ["ผู้โอน", (r) => (r.inn ? cpT(r.ci) : acT(r.ai)), "t", (r) => (r.inn ? cpL(r.ci) : accL(r.ai))], ["ผู้รับ", (r) => (r.inn ? acT(r.ai) : cpT(r.ci)), "t", (r) => (r.inn ? accL(r.ai) : cpL(r.ci))],
        ["กลุ่มคู่โอน", (r) => r.gl, "t", (r) => gTag(DB.groups[r.g][2], r.gl)],
        ["ยอดเงิน (บาท)", (r) => r.v, "a", (r) => `<b${r.two ? ' title="เห็นทั้ง statement ผู้โอนและผู้รับ — ใช้ยอดฝั่งที่มากกว่า"' : ""}>${fmt(r.v)}</b>`], ["ครั้ง", (r) => r.n, "a", (r) => fmt0(r.n)]],
      ...(TXV ? { detail: cpDet, key: (r) => `${r.ci}:${r.ai}:${r.inn}` } : {}),   // ผู้ใช้สั่ง 25 พ.ย. 69: ไล่เงินตามผู้บริจาค กดแถว = แตกรายการย่อยใต้แถว กดรายการ = รายละเอียดรายการนั้น
      rowAttr: () => `class="click" title="${TXV ? "แตกรายการย่อยของคู่นี้" : "ดูรายการของคู่นี้"}"`, onRow: (r) => { const s = fSnap(); s._y = scrollY; FHIST.push(s); F.cpa = new Set([cpK(r.ci)]); F.cpg = new Set(); F.accs = new Set([r.ai]); F.gx = new Set();
        { const want = r.inn ? IN_K : DB.kinds.map((_, k) => k).filter((k) => !IN_K.includes(k)), keep = want.filter((k) => !F.kinds.size || F.kinds.has(k)); F.kinds = new Set(keep.length ? keep : want); }   // กดแถว = เฉพาะทิศทางของแถวนั้น (เดิมเห็นทั้ง 2 ทิศทาง เช่น แถวรับโอน 2 ล. กดแล้วยังขึ้นรายการโอนออก 430 รายการ ; ผู้ใช้ถาม 7 ธ.ค. 69)
        upd(); setTimeout(() => { const t = $("#txH"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30); } });
    SORTED = txSort(IDX);
    const big = SORTED.slice(0, SHOWN);
    $("#txLab").textContent = `${fmt0(big.length)} / ${fmt0(IDX.length)} แถว · ${TXS.map(([k, d]) => `${TXC[k]} ${d > 0 ? "↑" : "↓"}`).join(" , ")}`;
    $("#more").hidden = big.length >= IDX.length;
    const th = (k, l, cls) => { const n = TXS.findIndex((x) => x[0] === k); return `<th class="srt ${cls || ""} ${n >= 0 ? "on" : ""}" data-ts="${k}">${l}${n >= 0 ? ` <small>${TXS[n][1] > 0 ? "▲" : "▼"}${TXS.length > 1 ? n + 1 : ""}</small>` : ""}</th>`; };
    $("#tTx").innerHTML = `<table><tr>${th("t", "วันเวลา")}${th("s", "ผู้โอน")}${th("d", "ผู้รับ")}${th("h", "ช่องทาง")}${th("v", "ยอดเงิน (บาท)", "n")}${th("g", "กลุ่มคู่โอน")}</tr>` +
      big.map((i) => { const r = DB.tx[i], a = DB.accounts[r[0]], c = DB.cps[cpOf(i)], iso = min2iso(r[1]), q = txQ(i), inn = IN_K.includes(r[2]);
        const me = `${gTag(accCol(r[0]), a.name)} <small class="muted">${a.bank} ${a.acc}</small>${window.susA ? susA(r[0]) : ""}`;   // บัญชีที่มี statement = ป้ายสี ; คู่โอน = แถบสีกลุ่ม
        const cp = `<span class="gbar" style="--c:${cpCol(cpOf(i))}">${esc(c[1])} <small class="muted">${c[2]} ${c[0]}</small></span>${window.susC ? susC(cpOf(i)) : ""}${q && F.cpm !== "raw" && pqOn(q) ? `<br><small style="color:${PKC[q]}">● คู่ถอน-ฝาก: ${esc(DB.pk[q])}${DB.txp && DB.txp[i] ? ` — ถอน ${fmt(DB.txp[i][0])} บาท ฝาก ${fmt(DB.txp[i][1])} บาท` : ""}</small>` : ""}`;
        const p1 = xin ? txPv(i, xin) : null, cg = p1 ? DB.cps[p1[0]] : FLP && acpOf(r[0]) >= 0 ? DB.cps[acpOf(r[0])] : c;
        return `<tr class="click" data-ti="${i}" title="ไล่เงินเป็นทอดจากรายการนี้"><td>${dtD(iso)} ${txT(i)}${r[2] === 4 ? "" : ` <button class="ibx sm sqb" type="button" data-sqo="${i}" title="ลำดับเหตุการณ์ ก่อน-หลังรายการนี้" aria-label="ลำดับเหตุการณ์ ก่อน-หลังรายการนี้">${IC("route", 13)}</button>`}</td><td>${inn ? cp : me}</td><td>${inn ? me : cp}</td><td class="chn">${esc(txCh(i))}</td><td class="n"><b>${fmt(TXV ? TXV.get(i) : r[3])}</b>${TXV && TXV.get(i) < r[3] - 0.005 ? `<br><small class="muted" title="ยอดที่ไล่ได้จากเงินบริจาค / ยอดเต็มของรายการ">จากรายการ ${fmt(r[3])}</small>` : ""}</td><td>${gTag(DB.groups[cg[3]][2], cgL(cg))}${window.useTx && useTx(i) && !["per", "grp", "co", "unk", "cash"].includes(useTx(i).k) ? useChip(useTx(i)) : ""}</td></tr>`; }).join("") + "</table>";
    $("#tTx").onclick = (e) => { { const sb = e.target.closest("[data-sqo]"); if (sb) { if (window.seqOpen) seqOpen(+sb.dataset.sqo); return; } } const h = e.target.closest("th[data-ts]");
      if (!h) { const tr = e.target.closest("tr[data-ti]"); if (tr) { TLS.hist.push(TLS.seed); TLS.keep = true; TLS.seed = tlSeedTx(+tr.dataset.ti); TLS.v = "tree"; TLS.ck = 0; TLS.open = true; tlRender(); $("#tlBox").scrollIntoView({ behavior: "smooth", block: "start" }); } return; } const k = h.dataset.ts, n = TXS.findIndex((x) => x[0] === k);
      if (n < 0) TXS.push([k, k === "v" ? -1 : 1]); else if (TXS[n][1] === (k === "v" ? -1 : 1)) TXS[n][1] *= -1; else TXS.splice(n, 1);
      if (!TXS.length) TXS = TXS0(); SHOWN = 200; upd(true); };
    if (tableOnly === true) return;
    // ชาร์ต
    ["time", "cpg", "acc"].forEach((k) => CH[k] && (CH[k].destroy(), delete CH[k]));
    const tks = [...byT.keys()].sort((x, y) => x - y);
    $("#granLab").textContent = gy ? "รายปี" : "รายเดือน";
    CH.time = new Chart($("#cTime"), { type: "bar", data: { labels: tks.map((t) => gy ? String(t + 543) : `${MTH[t % 12 + 1]} ${String(Math.floor(t / 12) + 543).slice(2)}`),
        datasets: DB.kinds.map((l, k) => ({ label: l.split(" (")[0], data: tks.map((t) => (IN_K.includes(k) ? 1 : -1) * byT.get(t)[k] / 1e6), backgroundColor: KCOL[k], stack: "s" })).filter((d) => d.data.some((v) => v)) },
      options: { maintainAspectRatio: false, onClick: (ev, els) => { if (!els.length) return; const t = tks[els[0].index]; FHIST.push(fSnap());
          if (gy) { F.from = `${t}-01-01`; F.to = `${t}-12-31`; } else { const m = `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, "0")}`; [F.from, F.to] = monRange(m); }
          if (F.from < DB.lo) F.from = DB.lo; if (F.to > DB.hi) F.to = DB.hi; const a = $("#fFrom"), b = $("#fTo"); if (a) a.value = F.from; if (b) b.value = F.to; F.noAuto = false; upd(); toast(`กรองช่วง ${dTh(F.from)} – ${dTh(F.to)} · ดูรายการในตารางด้านล่าง`); },
        scales: { x: { stacked: true, ticks: { maxRotation: 90, autoSkip: true } }, y: { stacked: true, title: { display: true, text: "ล้านบาท (เข้า + / ออก −)" } } }, plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label} ${fmt(Math.abs(c.raw) * 1e6)}` } } } } });
    const hb = (id, keys, lab, col, onPick) => new Chart($(id), { type: "bar", data: { labels: keys.map(lab), datasets: [{ label: "เงินเข้า", data: keys.map((k) => k[1][0] / 1e6), backgroundColor: "#1565C0" }, { label: "เงินออก", data: keys.map((k) => k[1][1] / 1e6), backgroundColor: "#B3261E" }] },
      options: { indexAxis: "y", maintainAspectRatio: false, onClick: (e, el) => { if (el.length) onPick(keys[el[0].index][0]); }, scales: { x: { title: { display: true, text: "ล้านบาท" } }, y: { ticks: { font: { size: 11 } } } }, plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label} ${fmt(c.raw * 1e6)}` } } } } });
    const gs = Object.entries(byG).sort((x, y) => (y[1][0] + y[1][1]) - (x[1][0] + x[1][1])).slice(0, 14);
    CH.cpg = hb("#cCpg", gs, (k) => DB.groups[k[0]][1].split(" (")[0], null, (g) => { FHIST.push(fSnap()); tog(F.cpg, +g); upd(); });
    const as = Object.entries(byA).sort((x, y) => (y[1][0] + y[1][1]) - (x[1][0] + x[1][1])).slice(0, 14);
    CH.acc = hb("#cAcc", as, (k) => { const a = DB.accounts[k[0]]; return `${a.name.slice(0, 26)} (${a.bank} ${a.acc})`; }, null, (a) => { FHIST.push(fSnap()); tog(F.accs, +a); upd(); });
  }
  const fb = $("#flow"), tip = $("#flTip");
  fb.onmousemove = (e) => { const t = e.target.closest("[data-tip]"); if (!t) { tip.hidden = true; return; } tip.textContent = t.dataset.tip; tip.hidden = false; tip.style.left = Math.max(4, Math.min(innerWidth - tip.offsetWidth - 8, e.clientX + 14)) + "px"; tip.style.top = (e.clientY + 16) + "px"; };
  fb.onmouseleave = () => (tip.hidden = true);
  fb.onclick = (e) => {
    { const lc = e.target.closest("[data-lac]"); if (lc && window.lacClick) { tip.hidden = true; return lacClick(lc, e); } if (e.target.closest("[data-lacb]")) return; }   // ชาร์ตผลวิเคราะห์ (lachart.js)
    { const st = e.target.closest("[data-stv]"); if (st && typeof stClick === "function") { tip.hidden = true; return stClick(st, e); } }   // ชาร์ตเริ่มต้นแบบค่อย ๆ คลี่ (stview.js)
    { const sq = e.target.closest("[data-sq],[data-sqp],[data-pvl],[data-pvx]"); if (sq && typeof seqClick === "function") { tip.hidden = true; return seqClick(sq, e); } }   // ลำดับเหตุการณ์ / ภาพคู่บัญชี (seqview.js)
    { const tb = e.target.closest("[data-ftb]"); if (tb) { const [a, b] = tb.dataset.ftb.split("|"), sn = fSnap(); sn._y = scrollY; FHIST.push(sn); if (a > F.from) F.from = a; if (b < F.to) F.to = b; $("#fFrom").value = F.from; $("#fTo").value = F.to; tip.hidden = true; return upd(); } }   // เส้นเวลา 2 ฝั่ง: กดแท่ง = ดูเฉพาะช่วงนั้น (ย้อนกลับได้)
    { const sp = e.target.closest("[data-sp]"); if (sp) { const k = sp.dataset.sp; FHIST.push(fSnap()); if (!F.spl) F.spl = new Set();   // แตก / ยุบกล่อง (แบบ ข รวมบัญชีชื่อเดียวกัน)
        if (k[0] === "-") { F.spl.delete(k.slice(1)); if (k[1] === "g") { const g = +k.slice(2); [...F.spl].forEach((x) => { if (x[0] === "u" && perIdx().L[+x.slice(1)].g === g) F.spl.delete(x); }); } } else F.spl.add(k);
        tip.hidden = true; return upd(); } }
    if (e.target.closest("[data-ttgx]")) { tip.hidden = true; F.ttg = new Set(); DNT = null; TLC.key = ""; if (ANA_UPD) ANA_UPD(); return; }   // ✕ ไม่กรองปลายทาง
    if (e.target.closest("[data-dnset],[data-trset]")) { tip.hidden = true; const g_ = e.target.closest("[data-trgo]"); return trSetOpen(g_ ? g_.dataset.trgo : ""); }
    if (e.target.closest("[data-dnoff]")) { F.dn = false; DNT = null; tip.hidden = true; const q_ = $("#fQ"); if (q_) q_.value = F.q; return upd(); }
    if (e.target.closest("[data-tldn]")) { tip.hidden = true; return tlOpenSeed(null); }   // ผู้บริจาค -> Timeline ไล่ก้อนเงิน (ภาพ 4)
    if (e.target.closest("[data-dnrep]")) { tip.hidden = true; return wpDonorOpen(); }   // รายงานผู้บริจาค (wpack.js ; ผู้ใช้สั่ง 25 พ.ย. 69)
    const fa = e.target.closest("[data-fae]"); if (fa) { tip.hidden = true; return faOpen(fa.dataset.fae); }   // ชาร์ตแยกรายบัญชี: กดเส้น/กล่อง = รายการย่อย
    const fo = e.target.closest("[data-faall]"); if (fo) { FA_OK = fo.dataset.faall; return drawFlowAcc(fb); }
    if (e.target.closest("[data-fatall]")) { F.fat = 0; F.fav = 0; tip.hidden = true; return upd(); }   // ชาร์ตแยกรายบัญชี: กลับไปแสดงครบทุกเส้น
    const ti = e.target.closest("[data-ti]"); if (ti) { tip.hidden = true; TLS.hist.push(TLS.seed); TLS.keep = true; TLS.seed = tlSeedTx(+ti.dataset.ti); TLS.v = "tree"; TLS.ck = 0; TLS.open = true; tlRender(); $("#tlBox").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (e.target.closest("[data-dnauto]")) { FHIST.push(fSnap()); F.dnx = null; tip.hidden = true; return upd(); }
    if (F.dn) { const g2 = e.target.closest("[data-n]"); if (g2 && dnTog(g2.dataset.n)) { tip.hidden = true; return upd(); } }   // ไล่เงินผู้บริจาค: กดกล่อง = คลี่/ยุบทอดถัดไป
    const g = e.target.closest("[data-n]"); if (!g || F.dn) { const t = e.target.closest("[data-tip]"); if (t) toast(t.dataset.tip); return; }
    const col = +g.dataset.n.split(":")[0], id = g.dataset.n.split(":")[1], k = +id.slice(1);
    const fx_ = !!e.target.closest("[data-fx]"), la_ = typeof laClick === "function";   // linkan.js : กดกล่อง = เลือกเสมอ ; คลี่ทอด = ปุ่ม ▾ หน้าชื่อกล่อง / ดับเบิลคลิก (ผู้ใช้เลือก 7 ธ.ค. 69) — ไม่มี linkan.js = แบบเดิม
    if (la_ && fx_ && e.detail > 1) return;
    if (la_ && !fx_ && e.type !== "dblclick") { tip.hidden = true; return laClick(g, e); }
    if (col >= 2 && id !== "o" && srcAccs(id).length) { FHIST.push(fSnap()); const at = col - 2;
      const C = (F.chain || []).map((a) => (Array.isArray(a) ? [...a] : [a])), S = C[at] || [];
      if (!S.includes(id) && F.flt === false && flLp() === "b" && drawFlow._ak) {   // ไม่ให้คลี่กล่องที่เป็นบัญชี / กลุ่มเดียวกับคอลัมน์ก่อนหน้า (ยอดชุดเดิมซ้ำ)
        const ak = drawFlow._ak, kk = ak(id), seen = new Set(drawFlow._c1 || []);
        (drawFlow._ch || C).slice(0, at).forEach((ids) => ids.forEach((x) => { const q = ak(x); if (q) seen.add(q); }));
        if (perOn()) (drawFlow._ch || C).forEach((ids, h_) => h_ !== at && ids.forEach((x) => { const q = ak(x); if (q) seen.add(q); }));   // บัญชีเดียวกันคลี่ได้ที่เดียวในชาร์ต (ผู้ใช้สั่ง 13 ธ.ค. 69 : ห้ามวนซ้ำยอดเดิม)
        if (kk && seen.has(kk) && perOn()) { FHIST.pop(); tip.hidden = true; toast(`${flowInfo(id).lab} — คลี่อยู่แล้วในชาร์ตนี้ ไม่คลี่ซ้ำ เพราะยอดเดิมจะนับสองครั้ง`); const bx = [...document.querySelectorAll("#flow [data-ak]")].filter((z) => z.dataset.ak === g.dataset.ak || (g.querySelector("[data-ak]") && z.dataset.ak === g.querySelector("[data-ak]").dataset.ak)); bx.forEach((z) => z.classList.add("akon")); setTimeout(() => bx.forEach((z) => z.classList.remove("akon")), 2600); return; }
        if (kk && seen.has(kk)) { FHIST.pop(); drawFlow._blk = flowInfo(id).lab; toast("ไม่คลี่ — ซ้ำกับคอลัมน์ก่อนหน้า (ตั้งค่า กล่องซ้ำ = ไม่ให้คลี่)"); tip.hidden = true; return upd(); } }
      if (S.includes(id)) { const S2 = S.filter((x) => x !== id); F.chain = S2.length ? C.slice(0, at).concat([S2], C.slice(at + 1)) : C.slice(0, at); }
      else { C[at] = S.concat([id]); F.chain = C.slice(0, at + 1).concat(C.slice(at + 1)); }
      F.noAuto = !(F.chain && F.chain.length); if (at === 0) F.chAuto = false;   // เลือกกล่องทอด 1 เอง = แสดงเฉพาะเส้นที่ไล่ (เว้นแต่กดแสดงกล่องทอด 1 ทั้งหมด F.chAll)
      if (F.noAuto) F.chOnly = false;                                       // ยุบหมดแล้ว = กลับโหมดปกติ
      tip.hidden = true; return upd(); }
    if (la_) { toast(col < 2 ? "คลี่ทอดได้ที่กล่องคอลัมน์ เงินออกไป / ทอดถัดไป" : /^[cg]\d/.test(id) ? "บัญชีนี้ยังไม่มี statement จึงไล่ทอดต่อไม่ได้" : "กล่องนี้คลี่ทอดไม่ได้"); return; }
    if (col >= 3) { toast("บัญชีนี้ยังไม่มี statement จึงไล่ทอดต่อไม่ได้"); return; }
    if ("gcGas".includes(id[0])) FHIST.push(fSnap());
    if (id[0] === "g") tog(F.cpg, k);
    else if (id[0] === "c") tog(F.cpa, cpK(k));
    else if (id[0] === "G" || id[0] === "a" || id[0] === "s") { const ids = id[0] === "G" ? gAcc[k] || [] : id[0] === "s" ? snIdx().L[k].ais.slice() : [k], all = ids.every((i) => F.accs.has(i));
      if (e.shiftKey || e.ctrlKey || e.metaKey) ids.forEach((i) => (all ? F.accs.delete(i) : F.accs.add(i)));
      else { const same = all && F.accs.size === ids.length; F.accs.clear(); if (!same) ids.forEach((i) => F.accs.add(i)); }
      toast(F.accs.size ? `ผู้โอน: ${id[0] === "G" ? DB.groups[k][1].split(" (")[0] : id[0] === "s" ? snIdx().L[k].name : DB.accounts[k].name} — ตารางด้านล่างแสดงเฉพาะผู้โอนนี้` : "แสดงทุกผู้โอน"); }
    else return;
    tip.hidden = true; upd();
  };
  fb.ondblclick = (e) => { if (typeof laClick === "function" && !F.dn && e.target.closest("[data-n]") && !e.target.closest("[data-fx]")) fb.onclick(e); };   // ดับเบิลคลิกกล่อง = คลี่ / ยุบทอด
  if (typeof laMount === "function") laMount();                          // เลือกกล่อง + วิเคราะห์ความเชื่อมโยง (linkan.js)
  upd();
}

/* ---------- ค้นหาผู้บริจาค (donors.enc โหลดเมื่อใช้ ; ผู้สั่งงาน 18 พ.ย. 69) ---------- */
let DN = null, DNH = [];
async function loadDonors() {
  if (DN) return DN;
  const f = await fetchEnc("donors.enc");
  DN = await gunzipJSON(await decrypt(KEY, f));
  DN.t1s = DN.t1.map((t) => (t.match(/\d{10}/) || [t])[0].replace(/^(\d{3})(\d)(\d{5})(\d)$/, "$1-$2-$3-$4"));
  return DN;
}
const dnDay = (d) => { if (d < 0) return ""; const t = new Date(Date.UTC(2015, 0, 1) + d * 864e5); return `${t.getUTCDate()} ${MTH[t.getUTCMonth() + 1]} ${String(t.getUTCFullYear() + 543).slice(2)}`; };
const dnFL = (x) => (x[2] >= 0 ? [x[2], x[2]] : x[7] >= 0 ? [x[7], x[8] ?? x[7]] : [-1, -1]);   // วันแรก-วันล่าสุดของแถวผู้บริจาค (แถวยอดรวมหลายครั้ง x[2] = -1 ใช้ x[7] / x[8])
/* ผู้บริจาครายย่อย (ยอดรวมต่ำกว่า DN.min ; ผู้ใช้สั่ง 25 พ.ย. 69 "ทำในเว็บแอพเป็นหลัก"): ไฟล์ donors_s0..n.enc โหลดทีละไฟล์ ค้นแล้วทิ้ง
   บัญชีที่พบเพิ่มเข้า DN.d / DN.x (ประเภท "ผู้บริจาครายย่อย" ยอดรวม ไม่มีเวลา) จึงใช้ตาราง / รายละเอียด / ไล่เงินชุดเดิมได้ */
const DNS_ADD = new Set(), DNS_Q = new Set();
async function donorSmall(q, box) {
  const D = DN, S = D && D.small; if (!S || !S.ch) return 0;
  const ql = q.toLowerCase().replace(/[\s-]/g, ""), kA = Math.max(0, D.kinds.indexOf("ยอดรวม (ไม่แตกรายการ)")), mf = dnQ(q); let hits = 0;
  for (let c = 0; c < S.ch && hits < 2000; c++) {
    if (box) box.innerHTML = `<p class="muted">ค้นในผู้บริจาครายย่อย ส่วนที่ ${c + 1} / ${S.ch} …</p>`;
    let J; try { J = await gunzipJSON(await decrypt(KEY, await fetchEnc(`donors_s${c}.enc`))); } catch (e) { toast("โหลดไฟล์ผู้บริจาครายย่อยไม่ได้: " + e.message); break; }
    for (const ln of J.r.split("\n")) {
      if (!ln) continue; const f = ln.split("\t");
      if (!mf(f[0], f[2])) continue;
      const key = f[0] + "|" + f[1]; if (DNS_ADD.has(key)) continue; DNS_ADD.add(key); hits++;
      const di = D.d.length, fd = +f[9], ld = +f[10]; D.d.push([f[0], f[1], f[2], "ผู้บริจาครายย่อย"]);
      for (let k = 0; k < 3; k++) { const a = +f[3 + 2 * k]; if (!a) continue; const n = +f[4 + 2 * k] || 1;
        D.x.push(n === 1 && fd === ld && fd >= 0 ? [di, k, fd, "", a, n, kA] : [di, k, -1, "", a, n, kA, fd, ld]); }
      if (hits >= 2000) break;
    }
  }
  DNS_Q.add(ql);
  return hits;
}
const DN_TT = /(นางสาว|นาวสาว|นาย|นาง|น\.ส\.|ด\.ญ\.|ด\.ช\.|ว่าที่\s*ร\.[ตอ]\.(หญิง)?|mrs\.?|mr\.?|miss|ms\.?)\s*/gi;
const dnNk = (s) => String(s || "").toLowerCase().replace(DN_TT, "").replace(/[\s.\-+]/g, "");
function dnQ(q) {   // ตัวจับคำค้นผู้บริจาค (ผู้ใช้ถาม 7 ธ.ค. 69 "ยังค้นหาบัญชีผู้บริจาคไม่ได้") : 1 = ตรงในชื่อ / เลขบัญชี (ไม่นับคำนำหน้า) · 2 = statement ตัดท้ายชื่อเป็น ++ และชื่อที่ค้นขึ้นต้นตรงกับชื่อที่ถูกตัด · 3 = statement เห็นแค่เลขท้าย และเลขบัญชีที่ค้นลงท้ายตรง (2 / 3 = ตรงบางส่วน ยังไม่ยืนยันตัวบุคคล)
  const ql = String(q || "").toLowerCase().replace(/[\s-]/g, ""), qn = dnNk(q), qd = String(q || "").replace(/\D/g, ""), dig = qd.length >= 10 && qd.length === ql.length;
  return (acc, nm) => { if ((String(acc || "") + String(nm || "")).toLowerCase().replace(/[\s-]/g, "").includes(ql)) return 1;
    const n = String(nm || ""); if (qn.length >= 3 && dnNk(n).includes(qn)) return 1;
    if (/\+\+\s*$/.test(n)) { const c = dnNk(n); if (c.length >= 5 && qn.length > c.length && qn.startsWith(c)) return 2; }
    if (dig) { const m = /^x+(\d{3,})/i.exec(String(acc || "")); if (m && qd.endsWith(m[1])) return 3; }
    return 0; };
}
/* ตะกร้าผู้บริจาค (ผู้ใช้เลือกภาพข้อเสนอ 2 ก. 9 ธ.ค. 69) : ติ๊กผู้บริจาคจากผลค้นหาหลายครั้ง สะสมไว้จนกดล้าง แล้วไล่รวมกัน (คิวเดียวกัน) / Timeline / ส่งเข้าฝั่ง A ของหน้าต่างค้นหา A ⇄ B */
const DNB = new Map();
const dnBkH = () => !DNB.size ? "" : `<div class="dnbk" id="dnBk"><b>${IC("users", 15)} ตะกร้าผู้บริจาค ${fmt0(DNB.size)} ราย · ${fmt([...DNB.values()].reduce((t, x) => t + x.t, 0))} บาท</b>
  ${[...DNB].map(([i, x]) => `<span class="dnbkc" title="${esc(x.sub)}">${esc(x.lab)} <small>${M(x.t)}</small><button type="button" data-dnbk="x" data-dni="${i}" title="เอาออก">✕</button></span>`).join("")}
  <span class="dnbka"><button type="button" class="btn" data-dnbk="go">${IC("flow", 15)} ไล่เงิน ${fmt0(DNB.size)} ราย</button><button type="button" class="btn o" data-dnbk="tl">${IC("clock", 15)} Timeline ก้อนเงิน</button>${window.abOpen ? `<button type="button" class="btn o" data-dnbk="ab">${IC("swap", 15)} ส่งเข้าฝั่ง A</button>` : ""}<button type="button" class="btn o" data-dnbk="clr">ล้างตะกร้า</button></span></div>`;
function dnBkGo(how) {
  if (!DNB.size) return toast("ยังไม่ได้เลือกผู้บริจาค — ติ๊กช่องหน้าชื่อในผลค้นหา");
  const ids = [...DNB.keys()], nm = ids.length === 1 ? DNB.get(ids[0]).lab : `ตะกร้าผู้บริจาค ${fmt0(ids.length)} ราย`;
  if (how === "ab") return window.abOpen && abOpen({ donors: ids });
  donorShow(ids, nm); if (how === "tl") setTimeout(() => tlOpenSeed(null), 60);
}
function dnBkClick(e, box) {                                            // คืน true = จัดการแล้ว
  const ck = e.target.closest("input[data-dnk]");
  if (ck) { const i = +ck.dataset.dnk, d = DN.d[i], a = (DNH.find((x) => x[0] === i) || [0, { t: 0 }])[1];
    if (ck.checked) DNB.set(i, { lab: d[2] || `${d[1]} ${d[0]}`, sub: `${d[1]} ${d[0]}`, t: a.t }); else DNB.delete(i);
    const old = box.querySelector("#dnBk"), h = dnBkH(); if (old) { if (h) old.outerHTML = h; else old.remove(); } else if (h) box.insertAdjacentHTML("afterbegin", h); return true; }
  if (e.target.closest(".dnck")) return true;
  const b = e.target.closest("[data-dnbk]"); if (!b) return false;
  const c = b.dataset.dnbk;
  if (c === "x" || c === "clr") { if (c === "x") DNB.delete(+b.dataset.dni); else DNB.clear();
    box.querySelectorAll("input[data-dnk]").forEach((x) => { x.checked = DNB.has(+x.dataset.dnk); });
    const old = box.querySelector("#dnBk"), h = dnBkH(); if (old) { if (h) old.outerHTML = h; else old.remove(); } return true; }
  dnBkGo(c); return true;
}
async function donorSearch(q, auto = true) {   // auto = แสดงผลค้นหาในชาร์ตทันที (false = ตารางใต้ชาร์ต + ปุ่มแสดงในชาร์ต)
  const box = $("#dnRes"); q = String(q || "").trim();
  if (q.length < 3) { box.innerHTML = '<p class="muted">พิมพ์ชื่อ หรือ เลขบัญชี อย่างน้อย 3 ตัวอักษร</p>'; return; }
  box.innerHTML = '<p class="muted">กำลังถอดรหัสข้อมูลผู้บริจาค…</p>';
  let D; try { D = await loadDonors(); } catch (e) { box.innerHTML = `<p class="muted">โหลดข้อมูลผู้บริจาคไม่ได้: ${esc(e.message)}</p>`; return; }
  const ql = q.toLowerCase().replace(/[\s-]/g, ""), agg = new Map(), mf = dnQ(q);
  D.d.forEach((d, i) => { const h = mf(d[0], d[2]); if (h) agg.set(i, { t: 0, n: 0, by: D.t1.map(() => 0), f: 1e9, l: -1, m: h }); });
  for (const x of D.x) { const a = agg.get(x[0]); if (!a) continue; a.t += x[4]; a.n += x[5]; a.by[x[1]] += x[4]; const [f_, l_] = dnFL(x); if (f_ >= 0) { a.f = Math.min(a.f, f_); a.l = Math.max(a.l, l_); } }
  DNH = [...agg.entries()].sort((a, b) => b[1].t - a[1].t);
  const smOk = !!(D.small && D.small.ch && !DNS_Q.has(ql));
  if (!DNH.length && smOk) { const h = await donorSmall(q, box); if (h) return donorSearch(q, auto); }   // ไม่พบในชุดหลัก = ค้นต่อในผู้บริจาครายย่อยเอง
  const smBtn = smOk ? `<button class="btn o" id="dnSm" style="margin-left:6px" title="ค้นในผู้บริจาครายย่อยเพิ่ม (โหลด ${D.small.ch} ไฟล์)">${IC("search", 15)} ค้นเพิ่มในผู้บริจาครายย่อย (ยอดรวมต่ำกว่า ${fmt0(D.min)} บาท · ${fmt0(D.small.n)} บัญชี)</button>` : "";
  const tot = DNH.reduce((s, [, a]) => s + a.t, 0);
  box.innerHTML = !DNH.length ? `<p class="muted">ไม่พบ "${esc(q)}" ในรายชื่อผู้บริจาค${F.q && FA_IDX.length ? " (ชาร์ตและตารางด้านบน = ผลกรองคู่โอน)" : ""} (ชุดหลัก ${fmt0(D.d.length)} บัญชี${D.small ? ` + รายย่อย ${fmt0(D.small.n)} บัญชี` : ""}) — ลองค้นด้วยเลขบัญชี หรือชื่ออย่างเดียว / นามสกุลอย่างเดียว</p>` :
    `<p class="muted" style="font-size:.84rem">พบ ${fmt0(DNH.length)} บัญชี รวม ${fmt(tot)} บาท${DNH.length > 100 ? " (แสดง 100 อันดับแรก)" : ""}${DNH.some(([, x]) => x.m > 1) ? ` · <span class="dnpm">ตรงบางส่วน</span> = statement ตัดท้ายชื่อ (++) หรือเห็นแค่เลขท้าย ยังไม่ยืนยันตัวบุคคล` : ""}${smBtn}</p>
    <div class="tblwrap tbl1"><table><tr><th class="dnck" title="ติ๊ก = ใส่ตะกร้าผู้บริจาค (ค้นชื่อถัดไปได้ ตะกร้าไม่หาย)">☑︎</th><th>#</th><th>ผู้บริจาค</th><th>บัญชี</th><th>ประเภท</th>${D.t1s.map((t) => `<th class="n">เข้า ${t}</th>`).join("")}<th class="n">รวม (บาท)</th><th class="n">ครั้ง</th><th>ช่วงเวลา</th></tr>
    ${DNH.slice(0, 100).map(([i, a], k) => { const d = D.d[i]; return `<tr class="click" data-dnr="${i}"><td class="dnck"><input type="checkbox" data-dnk="${i}"${DNB.has(i) ? " checked" : ""} aria-label="ใส่ตะกร้า"></td><td>${k + 1}</td><td>${esc(d[2]) || '<span class="muted">ไม่ระบุชื่อ</span>'}${a.m > 1 ? `<span class="dnpm" title="${a.m === 2 ? "statement ตัดท้ายชื่อเป็น ++ — ชื่อที่ค้นขึ้นต้นตรงกับชื่อที่ถูกตัด" : "statement เห็นแค่เลขท้าย — เลขบัญชีที่ค้นลงท้ายตรง"} ยังไม่ยืนยันตัวบุคคล ต้องเทียบเลขบัญชีเต็ม">ตรงบางส่วน</span>` : ""}</td><td>${esc(d[1])} ${esc(d[0])}</td><td>${esc(d[3])}</td>${a.by.map((v) => `<td class="n">${v ? fmt(v) : ""}</td>`).join("")}<td class="n"><b>${fmt(a.t)}</b></td><td class="n">${fmt0(a.n)}</td><td>${dnDay(a.f)} – ${dnDay(a.l)}</td></tr>`; }).join("")}</table></div>`;
  if (DNH.length) { box.insertAdjacentHTML("afterbegin", `<p style="margin:6px 0"><button class="btn" id="dnAll">${IC("flow", 15)} แสดงเส้นเงินของผลค้นหานี้ (${fmt0(Math.min(DNH.length, 300))} บัญชี) ในชาร์ตเส้นเงิน</button>${auto ? "" : ` <span class="muted" style="font-size:.82rem">ชื่อนี้เป็นคู่โอนด้วย — ชาร์ตด้านบนยังเป็นผลกรองคู่โอน</span>`}</p>`);
    if (auto) donorShow(DNH.slice(0, 300).map((x) => x[0]), DNH.length === 1 ? (D.d[DNH[0][0]][2] || D.d[DNH[0][0]][0]) : `ผลค้นหา "${q}" ${fmt0(Math.min(DNH.length, 300))} บัญชี`); }
  if (DNB.size) box.insertAdjacentHTML("afterbegin", dnBkH());
  box.onclick = async (e) => { if (dnBkClick(e, box)) return; if (e.target.closest("#dnSm")) { const h = await donorSmall(q, box); toast(`พบเพิ่มในผู้บริจาครายย่อย ${fmt0(h)} บัญชี`); return donorSearch(q, auto); }
    if (e.target.closest("#dnAll")) return donorShow(DNH.slice(0, 300).map((x) => x[0]), `ผลค้นหา "${q}" ${fmt0(Math.min(DNH.length, 300))} บัญชี`);
    const tr = e.target.closest("tr[data-dnr]"); if (tr) donorDetail(+tr.dataset.dnr); };
}
function dnFlow(el, hits, D) {                                          // ชาร์ต 2 คอลัมน์: ผู้บริจาค (12 อันดับ + อื่นๆ) -> บัญชีรับบริจาค
  const top = hits.slice(0, 12), rest = hits.slice(12), L = top.map(([i, a]) => ({ lab: D.d[i][2] || `${D.d[i][1]} ${D.d[i][0]}`, sub: `${D.d[i][1]} ${D.d[i][0]}`, v: a.t, by: a.by }));
  if (rest.length) L.push({ lab: `ผู้บริจาครายอื่น ${fmt0(rest.length)} บัญชี`, sub: "", v: rest.reduce((t, [, a]) => t + a.t, 0), by: D.t1.map((_, k) => rest.reduce((t, [, a]) => t + a.by[k], 0)) });
  const R = D.t1.map((t, k) => ({ lab: t.replace(/^KBANK \d+ /, ""), sub: D.t1s[k], v: L.reduce((s_, x) => s_ + x.by[k], 0), col: ["#1A237E", "#1565C0", "#26C6DA"][k] || "#1565C0" })).filter((x) => x.v > 0);
  const W = Math.max(640, el.clientWidth || 800), LW = W > 900 ? 300 : 180, bw = 14, pad = 6, tot = L.reduce((s_, x) => s_ + x.v, 0) || 1;
  const H0 = Math.max(260, L.length * 30), sc = (H0 - pad * Math.max(L.length - 1, R.length - 1)) / tot;
  let y = 22; L.forEach((n) => { n.h = Math.max(16, n.v * sc); n.y = y; n.o = y; y += n.h + pad; });
  let y2 = 22; R.forEach((n) => { n.h = Math.max(16, n.v * sc); n.y = y2; n.o = y2; y2 += n.h + pad; });
  const H = Math.max(y, y2), xL = LW, xR = W - LW - bw, cut = (t, n) => (t.length > n ? t.slice(0, n - 1) + "…" : t);
  let svg = `<text x="${xL + bw}" y="13" text-anchor="end" class="flh">ผู้บริจาค</text><text x="${xR}" y="13" class="flh">บัญชีรับบริจาค</text>`;
  L.forEach((n) => { R.forEach((r, k0) => { const k = D.t1.findIndex((t) => t.replace(/^KBANK \d+ /, "") === r.lab); const v = n.by[k] || 0; if (!v) return; const th = Math.max(1, v * sc), y0 = n.o + th / 2, y1 = r.o + th / 2, mx = (xL + bw + xR) / 2;
    n.o += th; r.o += th; svg += `<path class="fl" d="M${xL + bw},${y0.toFixed(1)} C${mx},${y0.toFixed(1)} ${mx},${y1.toFixed(1)} ${xR},${y1.toFixed(1)}" stroke="${r.col}" stroke-width="${th.toFixed(1)}" data-tip="${esc(n.lab)} → ${esc(r.sub)} : ${fmt(v)} บาท"/>`; }); });
  L.forEach((n) => { svg += `<g data-tip="${esc(n.lab)} ${esc(n.sub)} : ${fmt(n.v)} บาท"><rect x="${xL}" y="${n.y.toFixed(1)}" width="${bw}" height="${n.h.toFixed(1)}" rx="3" fill="#F9A825"/><text x="${xL - 6}" y="${(n.y + n.h / 2 + 4).toFixed(1)}" text-anchor="end" class="fl1">${esc(cut(n.lab, W > 900 ? 34 : 20))} <tspan class="fl2">${M(n.v)}</tspan></text></g>`; });
  R.forEach((n) => { svg += `<g data-tip="${esc(n.sub)} ${esc(n.lab)} : ${fmt(n.v)} บาท"><rect x="${xR}" y="${n.y.toFixed(1)}" width="${bw}" height="${n.h.toFixed(1)}" rx="3" fill="${n.col}"/><text x="${xR + bw + 6}" y="${(n.y + n.h / 2 - 3).toFixed(1)}" class="fl1">${esc(cut(n.sub, 20))}</text><text x="${xR + bw + 6}" y="${(n.y + n.h / 2 + 12).toFixed(1)}" class="fl2">${M(n.v)} · ${esc(cut(n.lab, 26))}</text></g>`; });
  el.innerHTML = `<svg width="${W}" height="${Math.ceil(H + 6)}" viewBox="0 0 ${W} ${Math.ceil(H + 6)}">${svg}</svg>`;
}
async function donorDetail(i) {
  const D = await loadDonors(), d = D.d[i], box = $("#dnRes");
  const rows = D.x.filter((x) => x[0] === i).sort((a, b) => a[2] - b[2] || String(a[3]).localeCompare(String(b[3])));
  const tot = rows.reduce((s, x) => s + x[4], 0), n = rows.reduce((s, x) => s + x[5], 0);
  donorShow([i], d[2] || `${d[1]} ${d[0]}`);
  box.innerHTML = `<p><button class="btn o" data-dnb="1">← กลับผลค้นหา</button> <span class="muted" style="font-size:.84rem">เส้นเงินของผู้บริจาครายนี้แสดงอยู่ในชาร์ต "เส้นเงินตามตัวกรอง" ด้านล่าง</span></p>
    <div class="grid g3"><div class="card kpi"><div class="l">${esc(d[2]) || "ไม่ระบุชื่อ"}</div><div class="v">${M(tot)}</div><div class="s">${esc(d[1])} ${esc(d[0])} · ${esc(d[3])}</div></div>
    ${D.t1s.map((t, k) => { const v = rows.filter((x) => x[1] === k).reduce((s, x) => s + x[4], 0); return v ? `<div class="card kpi y"><div class="l">เข้าบัญชี ${t}</div><div class="v">${M(v)}</div><div class="s">${fmt(v)} บาท</div></div>` : ""; }).join("")}</div>
    <div class="tblwrap tbl1" style="margin-top:8px"><table><tr><th>วันที่</th><th>เวลา</th><th>เข้าบัญชีรับบริจาค</th><th>ประเภทรายการ</th><th class="n">ยอด (บาท)</th><th class="n">ครั้ง</th></tr>
    ${rows.map((x) => `<tr><td>${x[2] < 0 && x[7] >= 0 ? `${dnDay(x[7])} – ${dnDay(x[8])}` : dnDay(x[2])}</td><td>${esc(x[3])}</td><td>${esc(D.t1[x[1]])}</td><td>${esc(D.kinds[x[6]] || "")}</td><td class="n">${fmt(x[4])}</td><td class="n">${fmt0(x[5])}</td></tr>`).join("")}
    <tr><td colspan="4"><b>รวม</b></td><td class="n"><b>${fmt(tot)}</b></td><td class="n"><b>${fmt0(n)}</b></td></tr></table></div>
    <p class="muted" style="font-size:.8rem">แถวที่จำนวนครั้งมากกว่า 1 = ยอดรวมรายย่อย (ไฟล์ Pivot ไม่แตกรายการ) — รายครั้งดูในไฟล์ EDIT</p>`;
  const mon = new Map(); for (const x of rows) { if (x[2] < 0) continue; const t = new Date(Date.UTC(2015, 0, 1) + x[2] * 864e5), k = t.getUTCFullYear() * 12 + t.getUTCMonth(); let o = mon.get(k); if (!o) mon.set(k, (o = D.t1.map(() => 0))); o[x[1]] += x[4]; }
  const ks = [...mon.keys()].sort((a, b) => a - b);
  if (ks.length) { box.insertAdjacentHTML("beforeend", `<div class="card" style="margin-top:8px"><div class="lab" style="margin:0 0 4px">ยอดบริจาครายเดือน — ${esc(d[2] || d[0])}</div><div class="chartbox"><canvas id="cDn"></canvas></div></div>`);
    CH.dn && CH.dn.destroy(); CH.dn = new Chart($("#cDn"), { type: "bar", data: { labels: ks.map((k) => `${MTH[k % 12 + 1]} ${String(Math.floor(k / 12) + 543).slice(2)}`),
      datasets: D.t1.map((t, j) => ({ label: D.t1s[j], data: ks.map((k) => mon.get(k)[j]), backgroundColor: ["#1A237E", "#1565C0", "#26C6DA"][j], stack: "s" })).filter((ds) => ds.data.some((v) => v)) },
      options: { maintainAspectRatio: false, onClick: (ev, els) => { if (!els.length) return; const k = ks[els[0].index], R = rows.filter((x) => { if (x[2] < 0) return false; const t = new Date(Date.UTC(2015, 0, 1) + x[2] * 864e5); return t.getUTCFullYear() * 12 + t.getUTCMonth() === k; });
          const host = detHost($("#cDn").closest(".card"), "dn"); host._go = null;
          xtMount(host, { id: "chd-dn", title: `รายการบริจาค · ${MTH[k % 12 + 1]} ${Math.floor(k / 12) + 543}`, rows: R, noBar: true, sort0: [[0, 1]], cols: [["วันที่", (x) => x[2], "a", (x) => dnDay(x[2])], ["บัญชีรับบริจาค", (x) => D.t1s[x[1]], "t"], ["ยอด (บาท)", (x) => x[4], "a", (x) => `<b class="amt-in">${fmt(x[4])}</b>`], ["ครั้ง", (x) => x[5], "a", (x) => fmt0(x[5])]],
            sum: (Q) => `รวม ${M(Q.reduce((t, x) => t + x[4], 0))}`, post: detPost(false) }); detScroll(host); },
        scales: { x: { stacked: true }, y: { stacked: true, title: { display: true, text: "บาท" } } }, plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label} ${fmt(c.raw)}` } } } } }); }
}

/* ---------- บัญชี (กล่องรายกลุ่ม กดดูรายบัญชี) ---------- */
let ACV = "", TRV = "";
function pAcc() {
  const S = DB.accounts.map(() => [0, 0, 0, 0]);
  for (const r of DB.tx) { const s = S[r[0]]; if (IN_K.includes(r[2])) s[0] += r[3]; else s[1] += r[3]; if (r[2] === 3) s[2] += r[3]; s[3] += r[5] || 1; }
  const by = {}; DB.accounts.forEach((a, i) => (by[a.g] = by[a.g] || []).push(i));
  const gs = Object.keys(by), sum = (g, k) => by[g].reduce((t, i) => t + S[i][k], 0), nm = (g) => DB.groups[g][1].split(" (")[0];
  const mainH = () => `<h2>${IC("bank")} บัญชีที่มี statement <small>${DB.accounts.length} บัญชี · ${gs.length} กลุ่ม</small></h2>
    <div class="tiles">${gs.map((g) => `<button class="tile" data-v="${g}" style="--c:${DB.groups[g][2]}"><span class="ico" style="background:${DB.groups[g][2]};color:#fff">${IC("bank")}</span><span class="v">${by[g].length}<small> บัญชี</small></span><span class="l">${esc(nm(g))}</span><span class="s">เข้า ${M(sum(g, 0))} · ออก ${M(sum(g, 1))}</span><span class="go">${IC("next", 16)}</span></button>`).join("")}</div>`;
  const det = (g) => (!by[g] ? "" : `${backBtn()}<h2><span class="dot" style="width:14px;height:14px;border-radius:4px;background:${DB.groups[g][2]}"></span> ${esc(DB.groups[g][1])} <small>${by[g].length} บัญชี</small></h2>
    <div class="grid g4" style="margin-bottom:10px">${[["เงินเข้า", 0, ""], ["เงินออก", 1, "r"], ["ถอนเงินสด", 2, "x"]].map(([l, k, c]) => `<div class="card kpi ${c}"><div class="l">${l}</div><div class="v">${M(sum(g, k))}</div><div class="s">${fmt(sum(g, k))} บาท</div></div>`).join("")}</div>
    <div class="grid g3">${by[g].map((i) => { const a = DB.accounts[i], s = S[i]; return `<button class="thumb" data-i="${i}"><b>${a.bank} ${a.acc}</b>${esc(a.name)}
      <div class="row"><span>เงินเข้า</span><span>${fmt(s[0])}</span></div><div class="row"><span>เงินออก</span><span>${fmt(s[1])}</span></div><div class="row"><span>ถอนเงินสด</span><span>${fmt(s[2])}</span></div>
      <div class="muted" style="font-size:.8rem;margin-top:6px">${IC("cal", 13)} ${dTh(a.first)} – ${dTh(a.last)} · ${fmt0(s[3])} รายการ</div></button>`; }).join("")}</div>
    <p class="muted" style="font-size:.84rem">${IC("flow", 14)} กดบัญชีเพื่อเปิดเส้นเงินของบัญชีนั้น</p>`);
  const wide = isWide(), v = wide ? (ACV || gs[0]) : ACV, m = $("#main");
  m.innerHTML = wide ? `<div class="md"><div class="md-l">${mainH()}</div><div class="md-r">${det(v)}</div></div>` : (v ? det(v) : mainH());
  $$(".tile", m).forEach((b) => b.classList.toggle("on", b.dataset.v === v));
  m.onclick = (e) => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.i != null) { resetF(); F.accs.add(+b.dataset.i); F.flm = "d"; go("ana"); }
    else if (b.dataset.v != null) { ACV = b.dataset.v; render(); if (!wide) scrollTo(0, 0); } };
}
/* ---------- ตารางรายการย่อยใต้กราฟ ทุกหน้า (ผู้ใช้สั่ง 20 พ.ย. 69 "ทำตารางรายการย่อยแบบนี้กับกราฟอื่น ๆ ทุกหน้า") ----------
   กดแท่ง / ชิ้นในกราฟ = ตารางรายการย่อยต่อท้ายกราฟในหน้าเดิม (xtMount) ; ปุ่มเส้นทางบนหัวตาราง = ทั้งชุดในหน้าวิเคราะห์ ; กดแถว = คู่นั้น (มีปุ่มลอยกลับ)
   txSub ใช้ filterTx ชุดเดียวกับหน้าวิเคราะห์ (ยอดโอนตรง ; ตัดแถวซ้ำของคู่ที่มี statement 2 ฝั่ง) + กรองทิศทาง send / recv ตามกลุ่ม */
const gIdx = (code) => DB.groups.findIndex((g) => g[0] === (/^rel/.test(String(code)) ? "rel" : code));
const t1Accs = () => DB.accounts.map((a, i) => (DB.groups[a.g] && DB.groups[a.g][0] === "t1" ? i : -1)).filter((i) => i >= 0);
const monRange = (m) => [m + "-01", new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).toISOString().slice(0, 10)];
const yrAD = (y) => [`${y}-01-01`, `${y}-12-31`];
function txSub(f) {
  const keep = F; let out = [];
  F = Object.assign({}, keep, { from: f.from || DB.lo, to: f.to || DB.hi, accs: new Set(f.accs || []), gx: new Set(f.gx || []), cpg: new Set(f.cpg || []), kinds: new Set(f.kinds || []), min: 0, q: f.q || "", cpm: "raw", pq: new Set() });
  try { const P = new Map();
    for (const i of filterTx()) { const r = DB.tx[i], ci = cpOf(i), c = DB.cps[ci], inn = IN_K.includes(r[2]), ag = DB.accounts[r[0]].g, sg = inn ? c[3] : ag, rg = inn ? ag : c[3];
      if ((f.send && !f.send.has(sg)) || (f.recv && !f.recv.has(rg))) continue;
      const iso = min2iso(r[1]).slice(0, 10), k = r[0] + ":" + ci + ":" + (inn ? 1 : 0); let e = P.get(k);
      if (!e) P.set(k, (e = { ai: r[0], ci, inn, v: 0, n: 0, a: iso, b: iso })); e.v += r[3]; e.n += r[5] || 1; if (iso < e.a) e.a = iso; if (iso > e.b) e.b = iso; }
    out = [...P.values()]; } finally { F = keep; }
  return out;
}
function anaGo(f, q) { resetF(); F.from = f.from || DB.lo; F.to = f.to || DB.hi; (f.accs || []).forEach((i) => F.accs.add(i)); (f.gx || []).forEach((g) => F.gx.add(g)); (f.cpg || []).forEach((g) => F.cpg.add(g)); (f.cpa || []).forEach((k) => F.cpa.add(k)); (f.kinds || []).forEach((k) => F.kinds.add(k)); if (q != null) F.q = q; go("ana"); }
function detHost(anchor, id) {
  if (!anchor) return null; let h = document.getElementById("chd-" + id);
  if (!h) { h = document.createElement("div"); h.id = "chd-" + id; h.className = "chdet"; anchor.insertAdjacentElement("afterend", h);
    h.addEventListener("click", (e) => { if (e.target.closest("[data-chx]")) { e.stopPropagation(); h.remove(); return; } const g = e.target.closest("[data-chgo]"); if (g && h._go) { e.stopPropagation(); h._go(); } }); }
  return h;
}
function detScroll(h) { if (!h) return; const t = h.getBoundingClientRect().top; if (t > innerHeight - 140 || t < 56) setTimeout(() => scrollTo({ top: h.getBoundingClientRect().top + scrollY - 76, behavior: "smooth" }), 30); }
const detPost = (go_, tip) => (go_ ? ibx("route", tip || "เปิดทั้งชุดในหน้าวิเคราะห์เส้นเงิน", 'data-chgo="1"') : "") + ibx("x", "ปิดรายการย่อย", 'data-chx="1"');
function chDet(anchor, id, title, f, note) {                            // ตารางคู่ ผู้โอน → ผู้รับ ของชุดกรอง f
  const h = detHost(anchor, id); if (!h) return; const rows = txSub(f); h._go = () => anaGo(f);
  const aL = (ai) => { const a = DB.accounts[ai]; return `${a.bank} ${a.acc} ${a.name}`; }, cL = (ci) => { const c = DB.cps[ci]; return c[0] ? `${c[2] || ""} ${c[0]} ${c[1] || ""}`.trim() : c[1] || DB.groups[c[3]][1].split(" (")[0]; };
  const sL = (r) => (r.inn ? cL(r.ci) : aL(r.ai)), rL = (r) => (r.inn ? aL(r.ai) : cL(r.ci)), gOf = (r) => DB.groups[DB.cps[r.ci][3]], gN = (r) => gOf(r)[1].split(" (")[0];
  xtMount(h, { id: "chd-" + id, title, rows, noBar: true, lims: [50, 0], xl: title.replace(/[\\/:*?"<>|]/g, " "), sort0: [[4, -1]],
    note: (note ? note + " · " : "") + "ตาม statement (ยอดโอนตรง) ชุดเดียวกับหน้าวิเคราะห์เส้นเงิน — อาจต่างจากตัวเลขในกราฟเล็กน้อยเมื่อกราฟใช้ยอดฝั่งที่มากกว่าของคู่บัญชี · 1 แถว = 1 คู่ ผู้โอน → ผู้รับ · กดแถว = หน้าวิเคราะห์ของคู่นั้น · ปุ่มเส้นทางบนหัวตาราง = ทั้งชุด",
    cols: [["#", () => 0, "n"], ["ผู้โอน", sL, "t", (r) => labAcc(sL(r))], ["ผู้รับ", rL, "t", (r) => labAcc(rL(r))], ["กลุ่มคู่โอน", gN, "t", (r) => gTag(gOf(r)[2], gN(r))],
      ["ยอดเงิน (บาท)", (r) => r.v, "a", (r) => `<b>${fmt(r.v)}</b>`], ["ครั้ง", (r) => r.n, "a", (r) => fmt0(r.n)], ["ช่วงวันที่", (r) => r.a, "d", (r) => (r.a === r.b ? dTh(r.a) : `${dTh(r.a)} – ${dTh(r.b)}`)], ["", () => "", "x", () => `<span class="gchev">${IC("route", 15)}</span>`]],
    sum: (R) => `รวม ${M(R.reduce((t, r) => t + r.v, 0))}`, post: detPost(true),
    rowAttr: () => 'class="click" title="วิเคราะห์เส้นเงินคู่นี้"', onRow: (r) => { const c = DB.cps[r.ci]; anaGo({ from: f.from, to: f.to, accs: [r.ai] }, c[0] && String(c[0]).trim() ? String(c[0]).trim() : c[1] || ""); } });
  detScroll(h);
}
async function dnDet(anchor, id, title, o) {                            // ตารางผู้บริจาค (donors.enc) : o.lo-o.hi = ยอดสะสมต่อราย / o.year = ยอดในปีนั้น
  const h = detHost(anchor, id); if (!h) return; h._go = null; h.innerHTML = `<p class="muted" style="padding:10px">กำลังถอดรหัสข้อมูลผู้บริจาค…</p>`; detScroll(h);
  let D; try { D = await loadDonors(); } catch (e) { h.innerHTML = `<p class="muted">โหลดข้อมูลผู้บริจาคไม่ได้: ${esc(e.message)}</p>`; return; }
  const d0 = Date.UTC(2015, 0, 1) / 864e5, yA = o.year != null ? Date.UTC(o.year, 0, 1) / 864e5 - d0 : 0, yB = o.year != null ? Date.UTC(o.year + 1, 0, 1) / 864e5 - d0 : 0, A = new Map();
  for (const x of D.x) { if (o.t1 && !o.t1.includes(x[1])) continue; if (o.year != null) { const [f0, l0] = dnFL(x); if (!(f0 >= yA && l0 < yB)) continue; } if (o.skip && o.skip.has(String(D.d[x[0]][0] || ""))) continue; let a = A.get(x[0]); if (!a) A.set(x[0], (a = { i: x[0], v: 0, n: 0, f: 1e9, l: -1 })); a.v += x[4]; a.n += x[5]; const [f_, l_] = dnFL(x); if (f_ >= 0) { a.f = Math.min(a.f, f_); a.l = Math.max(a.l, l_); } }
  const rows = [...A.values()].filter((a) => (o.names ? /^ผู้บริจาค/.test(D.d[a.i][3]) : D.d[a.i][3] === "ผู้บริจาค") && (o.year != null || (a.v >= o.lo && a.v < o.hi))), nm = (a) => D.d[a.i][2] || D.d[a.i][0] || "", ac = (a) => `${(D.d[a.i][1] || "").replace(/^KBNK$/, "KBANK")} ${D.d[a.i][0] || ""}`.trim();   // เฉพาะประเภท "ผู้บริจาค" (ชุดเดียวกับกราฟ ; ไม่รวมฝากเงินสด / บัญชีเป้าหมาย / บัญชีต้องสงสัย)
  xtMount(h, { id: "chd-" + id, title, rows, noBar: !o.names, lims: [50, 0], xl: title.replace(/[\\/:*?"<>|]/g, " "), sort0: [[3, -1]],
    note: (o.names && D.small && D.small.n ? `ชุดนี้ = บัญชีผู้บริจาคที่ยอดรวมถึงเกณฑ์ชุดหลัก · ผู้บริจาครายย่อยอีก ${fmt0(D.small.n)} บัญชี รวม ${M(D.small.v)} ไม่อยู่ในตารางนี้ — ค้นด้วยชื่อ / เลขบัญชีในช่องค้นหาของหน้า · ` : "") + "จากข้อมูลผู้บริจาครายผู้โอนของบัญชีรับบริจาค (เฉพาะเงินเข้าที่ statement แสดงผู้โอน) · กดแถว = ไล่เงินผู้บริจาครายนั้นในหน้าวิเคราะห์เส้นเงิน",
    cols: [["#", () => 0, "n"], ["ผู้บริจาค", nm, "t"], ["บัญชี", ac, "t"], [o.year != null ? `ยอดปี ${o.year + 543} (บาท)` : "ยอดสะสม (บาท)", (a) => a.v, "a", (a) => `<b class="amt-in">${fmt(a.v)}</b>`], ["ครั้ง", (a) => a.n, "a", (a) => fmt0(a.n)],
      ["ช่วงวันที่", (a) => a.f, "a", (a) => (a.l < 0 ? "–" : a.f === a.l ? dnDay(a.f) : `${dnDay(a.f)} – ${dnDay(a.l)}`)], ["", () => "", "x", () => `<span class="gchev">${IC("route", 15)}</span>`]],
    sum: (R) => `รวม ${M(R.reduce((t, a) => t + a.v, 0))}`, post: detPost(false),
    rowAttr: () => 'class="click" title="ไล่เงินผู้บริจาครายนี้"', onRow: (a) => { const n = nm(a); go("ana"); if (typeof donorShow === "function") donorShow([a.i], n); } });
}
async function dnNames(anchor, ais, skip) {                                   // รายชื่อผู้บริจาครายคนของบัญชีรับบริจาคที่เลือก (ว่าง = ทุกบัญชี) — เรียกจากป้ายเหนือตารางหน้าวิเคราะห์
  let D; try { D = await loadDonors(); } catch (e) { return toast("โหลดข้อมูลผู้บริจาคไม่ได้: " + e.message); }
  const dg_ = (x) => String(x || "").replace(/\D/g, ""), want = new Set((ais || []).map((i) => dg_(DB.accounts[i].acc)));
  const t1 = D.t1s.map((t, k) => (want.has(dg_(t)) ? k : -1)).filter((k) => k >= 0), all = !t1.length || t1.length === D.t1s.length;
  return dnDet(anchor, "dnn", "รายชื่อผู้บริจาค" + (all ? "" : " · เข้าบัญชี " + t1.map((k) => D.t1s[k]).join(" , ")), { lo: 0, hi: Infinity, t1: all ? null : t1, names: 1, skip });
}
function ccDet(anchor, id, title, pred, flt) {                          // ตารางรายการใช้บัตรเครดิต ; ปุ่มเส้นทาง = หน้ารายการใช้จ่ายพร้อมตัวกรองเดียวกัน
  const h = detHost(anchor, id); if (!h) return; const rows = DB.cc.tx.filter(pred);
  h._go = () => { Object.assign(CCF, { cards: new Set(), types: new Set(flt.types || []), nats: new Set(), ctry: new Set(), from: flt.from || "", to: flt.to || "", q: "", cf: {} }); CCV = "tx"; go("cc"); };
  xtMount(h, { id: "chd-" + id, title, rows, noBar: true, lims: [50, 0], xl: title.replace(/[\\/:*?"<>|]/g, " "), sort0: [[7, -1]],
    note: "รายการใช้บัตรตาม statement บัตร · ปุ่มเส้นทางบนหัวตาราง = หน้ารายการใช้จ่ายพร้อมตัวกรองเดียวกัน",
    cols: [["วันที่", (r) => r[0], "d"], ["บัตร", (r) => "x" + r[1], "t"], ["ร้านค้า / รายการ", (r) => r[2], "t"], ["เมือง / รายละเอียด", (r) => r[3], "t"], ["ประเภท", (r) => r[4], "t"], ["ลักษณะ", (r) => (typeof NATL !== "undefined" && NATL[r[5]]) || r[5], "t"], ["ประเทศ", (r) => r[6], "t"], ["ยอด (บาท)", (r) => r[7], "a", (r) => `<b>${fmt(r[7])}</b>`]],
    sum: (R) => `รวม ${M(R.reduce((t, r) => t + r[7], 0))}`, post: detPost(true, "เปิดในหน้ารายการใช้จ่ายบัตรเครดิต") });
  detScroll(h);
}
/* ---------- ไล่เส้นเงิน (กล่องรายชุด กดดูรายละเอียด) ---------- */
function pTrace() {
  const bars = (rows, tot) => rows.map(([l, v]) => `<div class="row"><span>${esc(l)}</span><span>${M(v)}${tot ? ` · ${(v / tot * 100).toFixed(1)}%` : ""}</span></div><div class="bar"><i style="width:${tot ? Math.min(100, v / tot * 100) : 0}%;background:${/มูลนิธิ|บริจาค/.test(l) ? "#1565C0" : /สด/.test(l) ? "#9E9E9E" : /ส่วนตัว|กองทุน|ประกัน/.test(l) ? "#212121" : "#6A1B9A"}"></i></div>`).join("");
  const gl = (c) => { const g = DB.groups.find((x) => x[0] === c); return g ? g[1].split(" (")[0] : c; };
  const GN = { t1: gl("t1"), pan: gl("pan"), ath: gl("ath") }, IT = [];
  Object.values(DB.chang || {}).forEach((g, i) => { const inn = g.agg.filter((r) => r[1] === "t2c"), out = g.agg.filter((r) => r[1] === "c2t"), ti = inn.reduce((s, r) => s + r[2], 0), to = out.reduce((s, r) => s + r[2], 0);
    IT.push({ k: "c" + i, ic: "users", v: M(ti), l: g.title.split(" (")[0], s: `โอนกลับ ${M(to)}`, h: `<div class="grid g2" style="margin-bottom:10px"><div class="card kpi r"><div class="l">รับเงิน</div><div class="v">${M(ti)}</div><div class="s">${fmt(ti)} บาท</div></div><div class="card kpi"><div class="l">โอนกลับเข้า</div><div class="v">${M(to)}</div><div class="s">${fmt(to)} บาท</div></div></div>
      <div class="card"><h3 style="margin:0;color:var(--navy)">${esc(g.title)}</h3><div class="lab">รับจาก</div>${bars(inn.map((r) => [`${GN[r[0]] || r[0]} (${fmt0(r[3])} ครั้ง)`, r[2]]), ti)}
      <div class="lab">โอนกลับเข้า</div>${bars(out.map((r) => [`${GN[r[0]] || r[0]} (${fmt0(r[3])} ครั้ง)`, r[2]]), to)}
      ${g.cash.length ? `<div class="lab">ถอนสดจากบัญชีรับบริจาคนำฝากเข้า</div><div>${M(g.cash.reduce((s, r) => s + r[2], 0))} (${g.cash.length} ครั้ง · ${dTh(g.cash[0][0])})</div>` : ""}</div>` }); });
  IT.push({ k: "cash", ic: "coin", v: DB.cash.pairs + DB.cash.upairs, l: "ถอนเงินสด → ฝากเงินสด", s: "คู่ที่จับได้", h: `<div class="grid g3">
    <div class="card kpi x"><div class="l">คู่ยอดเท่ากัน</div><div class="v">${DB.cash.pairs}</div><div class="s">ยอด ≥ ${fmt0(DB.cash.min_amt)} บาท</div></div>
    <div class="card kpi x"><div class="l">คู่ยอดไม่เท่ากัน ≤ 24 ชม.</div><div class="v">${DB.cash.upairs}</div></div>
    <div class="card kpi r"><div class="l">เงินสดเข้า${esc(GN.ath)} ไม่พบต้นทาง</div><div class="v">${DB.cash.ath_un_n}</div><div class="s">รายการ</div></div></div>
    ${(() => { const v = imgBy((i) => i.cat === "เงินสด"); return v.length ? `<div class="shots big" style="margin-top:10px">${v.map((i) => shot(i)).join("")}</div>` : ""; })()}` });
  DB.sets.forEach((s, i) => IT.push({ k: "s" + i, ic: "route", v: s.total ? M(s.total) : "–", l: s.name.replace(/^(\d+)_/, "$1. "), s: s.n ? `${fmt0(s.n)} ครั้ง` : "", h: `<div class="card"><h3 style="margin:0;color:var(--navy)">${esc(s.name.replace(/^(\d+)_/, "$1. "))}</h3><div class="muted" style="font-size:.86rem">${esc(s.kind)}</div>
    <div class="kpi" style="border:0;padding:6px 0 0"><span class="v">${s.total ? fmt(s.total) : "-"}</span> <span class="s">บาท${s.n ? ` · ${fmt0(s.n)} ครั้ง` : ""}</span></div>
    <div class="muted" style="font-size:.84rem">${esc(s.note)}</div>${bars(s.rows, s.total)}</div>` }));
  const mainH = () => `<h2>${IC("route")} ไล่เส้นเงิน <small>${IT.length} ชุด</small></h2><div class="tiles">${IT.map((x) => tile(x.k, x.ic, x.v, esc(x.l), x.s)).join("")}</div>`;
  const det = (k) => { const x = IT.find((y) => y.k === k); return x ? `${backBtn()}<h2>${IC(x.ic)} ${esc(x.l)}</h2>${x.h}` : ""; };
  if (TRV === "cash") TRV = "";
  const wide = isWide(), v = wide ? (TRV || IT[0].k) : TRV, m = $("#main");
  m.innerHTML = wide ? `<div class="md"><div class="md-l">${mainH()}</div><div class="md-r">${det(v)}</div></div>` : (v ? det(v) : mainH());
  $$(".tile", m).forEach((b) => b.classList.toggle("on", b.dataset.v === v));
  m.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.dataset.v == null) return;
    if (b.dataset.v === "cash") { resetF(); F.cpm = "pair"; return go("ana"); }      // คู่ถอน-ฝากเงินสด = หน้าวิเคราะห์เส้นเงิน กรองเฉพาะคู่ถอน-ฝาก
    TRV = b.dataset.v; render(); if (!wide) scrollTo(0, 0); };
}
/* ---------- จอกว้าง / เมนู ---------- */
Object.assign(ICP, {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5M8.5 11h5M11 8.5v5"/>',
});
const WIDE = matchMedia("(min-width:1100px)");
const isWide = () => WIDE.matches;
let ONRS = null, RST = 0;
WIDE.addEventListener("change", () => DB && TAB && render());
addEventListener("resize", () => { clearTimeout(RST); RST = setTimeout(() => ONRS && ONRS(), 180); });
function navStats() {
  try {
    const S = tsSum(), fz = tsFrz().secs.flatMap((s) => s.rows), T = progTasks(), W = tsWit().flatMap((s) => s.rows), A = tsAcc(), SR = DB.search || { rows: [] };
    const WR = workRows(), WS = WR.filter((r) => r.type === WK_STM);
    const st = {
      home: "เรื่องราวคดีโดยย่อ", brief: DB.formal ? `${Object.keys(DB.formal.suspects).length + (window.invSusX ? invSusX().length : 0)} ผู้ต้องหา · 9 บท` : "", wit: (() => { try { const W = witData() || []; return W.length ? `สอบแล้ว ${W.filter((w) => WDONE.has(w.st)).length}/${W.length} · คำให้การ ${W.filter((w) => (w.s || []).length).length}` : ""; } catch (e) { return ""; } })(), iss: DB.issues ? `${DB.issues.items.length} ประเด็น · ต้องขอเพิ่ม ${DB.issues.items.filter((r) => r.st === "need").length}` : `${(C.recs || []).length} ข้อเสนอแนะ`, recs: `${(C.recs || []).length} ข้อ · เสร็จ ${(C.recs || []).filter((r) => r.status === "เสร็จแล้ว").length}`,
      over: M(DB.over.donor_in) + " เงินเข้า 3 บัญชี", case: `${(C.events || []).length} เหตุการณ์`, charges: `${C.charges.length + (window.invSusX ? invSusX().length : 0)} ราย`, defences: `${C.defences.length} ประเด็น`,
      work: `เสร็จ ${WR.filter((r) => r.st === "done").length}/${WR.length} งาน`,
      asset: `${M(S.reduce((t, s) => t + s.tot[0] + s.tot[1], 0))} · อายัด ${M(fz.reduce((t, r) => t + r.amt, 0))}`,
      cc: DB.cc ? `${M(DB.cc.total)} · ${fmt0(DB.cc.n)} รายการ` : "",
      ppl: `${people().length} ราย · ${imgBy((i) => i.cat === "บุคคล").length} ภาพ`,
      acct: `${DB.accounts.length} บัญชีมี STM · ขอแล้ว ${A.length} · อายัด ${fz.length} บัญชี`,
      srch: `${SR.rows.reduce((t, r) => t + (r.n || 0), 0)} รายการ · ${imgBy((i) => i.cat === "ตรวจค้น").length} ภาพ`,
      intk: window.intkStat ? intkStat() : "", db: window.dbStat ? dbStat() : "", docs: window.docStat ? docStat() : "", ana: `${fmt0(DB.tx.length)} รายการ`, acc: `${DB.accounts.length} บัญชีมี statement`, trace: `${DB.sets.length} ชุด`, img: `${imgBy((i) => i.cat !== "บุคคล" && i.cat !== "นิติบุคคล").length} ภาพ`,
    };
    $$("#tabs button").forEach((b) => { const s = $("small", b); if (s && b.dataset.t) s.textContent = st[b.dataset.t] || ""; });
  } catch (e) { }
  if (window.naSync) naSync();                                          // เมนู / ปุ่มที่ยังไม่มีข้อมูลในคดีนี้ = สีเทา (shell.js ; 7 ธ.ค. 69)
}

/* ---------- ภาพ: ภาพย่อ + ตัวเปิดภาพ (ถอดรหัสทีละภาพ ; ภาพใหญ่แบ่งท่อน) ---------- */
const imgBy = (f) => (DB.images || []).filter(f);
const thumbEl = (i, cls) => `<img class="${cls || (i.cat === "นิติบุคคล" ? "th lg" : "th")}" loading="lazy" alt="" src="data:image/jpeg;base64,${i.th}">`;
const shot = (i, cap) => `<button class="shot" data-img="${i.id}">${thumbEl(i)}${cap === false ? "" : `<span>${esc(cap || i.title)}</span>`}</button>`;
let VIM = null, VS = 1;
function vZoom(d) {
  if (!VIM) return;
  const pp = VIM.cat === "บุคคล", fit = pp ? Math.min(4, (innerWidth - 16) / VIM.w, (innerHeight - 130) / (VIM.h || VIM.w * 1.2)) : Math.min(1, (innerWidth - 16) / VIM.w);   /* รูปบุคคลเล็ก = ขยายเต็มจอ (ผู้ใช้สั่ง 17 ธ.ค. 69) */
  VS = d === 0 ? fit : d === 9 ? 1 : Math.min(pp ? 6 : 2, Math.max(fit * 0.6, VS * (d > 0 ? 1.4 : 1 / 1.4)));
  $("#viewerBox").style.width = Math.round(VIM.w * VS) + "px";
}
async function openImg(id) {
  const im = (DB.images || []).find((x) => x.id === id); if (!im) return;
  const box = $("#viewerBox"); box.innerHTML = ""; VIM = im; $("#viewerCap").textContent = im.title; $("#viewer").hidden = false; vZoom(0);
  toast("กำลังถอดรหัสภาพ…");
  try {
    const files = im.parts ? Array.from({ length: im.parts }, (_, k) => `img/${id}_${k}.enc`) : [`img/${id}.enc`];
    for (const f of files) {
      const e = await fetchEnc(f), el = new Image();
      el.src = URL.createObjectURL(new Blob([await decrypt(KEY, e)], { type: "image/jpeg" }));
      if (VIM !== im) break;
      box.appendChild(el);
    }
    $("#toast").hidden = true;
  } catch (e) { toast("เปิดภาพไม่ได้: " + e.message); }
}
$("#viewer").onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "viewerClose") { $$("#viewerBox img").forEach((i) => URL.revokeObjectURL(i.src)); $("#viewerBox").innerHTML = ""; $("#viewer").hidden = true; VIM = null; }
  else if (b.dataset.z != null) vZoom(+b.dataset.z);
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-img]"); if (b && DB) openImg(b.dataset.img); });
function pImg() {
  const by = {}; imgBy((i) => i.cat !== "บุคคล" && i.cat !== "นิติบุคคล" && i.cat !== "ผังสอบปากคำ").forEach((i) => (by[i.cat] = by[i.cat] || []).push(i));
  $("#main").innerHTML = Object.keys(by).map((c) => `<h2>${IC("img")} ${esc(c)} <small>${by[c].length} ภาพ</small></h2><div class="shots">${by[c].map((i) => shot(i)).join("")}</div>`).join("") +
    `<p class="muted" style="font-size:.84rem">กดภาพเพื่อเปิดภาพเต็ม (ซูมได้) — ไฟล์ต้นฉบับ (.png / .anb) อยู่ในโฟลเดอร์คดี</p>`;
}

/* ---------- เครื่องไล่เงินเป็นทอดกลาง (ชาร์ตเส้นเงิน + Timeline + ไล่เงินผู้บริจาค ใช้ร่วมกัน ; ผู้ใช้สั่ง 19 พ.ย. 69 / รุ่นก้อนเงินแบบเคสอื่น "เรียงกรรม" 7 ธ.ค. 69) ----------
   runTrace(items, mode, cont, maxHop, boxOf, S) -> { P, cut, lots, ov, sh, pr }
   items: [{ i, amt }] = รายการโอนออกทอด 1 (ต้นสาย) หรือ [{ ai, t, amt, hop?, sbox? }] = เงินเข้าบัญชี ai ณ เวลา t
   S = ค่าตั้ง trSet() : tol = รายการสุดท้ายของก้อนเกินยอดที่เหลือได้กี่ % ของยอดก้อน (0 = ไม่ให้เกินยอด / -1 = เติมให้เต็มยอด ไม่จำกัด)
       pf / pp = รวมยอดคงเหลือเดิมของบัญชีที่เงินเข้า (เข้าก่อนออกก่อน / ตามสัดส่วน) ; cap = จำนวนรายการสูงสุด
   mode "fifo" = เข้าก่อนออกก่อนแบบก้อนเงิน: เงินที่เข้าบัญชีแต่ละครั้ง = 1 ก้อน (คิวตามเวลาเข้า) รายการโอนออกถัดไปของบัญชีนั้นนับ "ทั้งรายการ" (ยอดเต็ม ไม่ตัด)
                 ให้ก้อนที่เข้าก่อน จนพอดียอดก้อน — รายการสุดท้ายเกินยอดที่เหลือได้ตาม tol (บันทึก "เกิน") ; รายการที่ใหญ่เกิน tol = ปิดก้อน ยอดที่เหลือ "ขาด" ปนอยู่ในรายการนั้น ไม่ไล่ต่อ
                 รายการโอนออก 1 รายการเป็นของก้อนเดียว ; ปลายทางมี statement = ก้อนใหม่ยอดเต็มของรายการ ; ก้อนที่เหลือ ณ สิ้นข้อมูล = คงอยู่ในบัญชี
                 pf = 1 : ยอดก้อน + ยอดคงเหลือของบัญชีก่อนเงินเข้า หักยอดค้างของก้อนอื่นในบัญชีเดียวกัน (ยอดคงเหลือ = ยอดยกมา + รายการใน statement)
   mode "pro"  = ตามสัดส่วน: เงินที่ไล่มาปนกับเงินอื่นในบัญชี ทุกรายการโอนออกพาเงินที่ไล่ออกไปตามสัดส่วน ยอดที่ไล่มา : เงินในบัญชี ณ เวลาโอน
                 pp = 1 : เงินในบัญชี = ยอดคงเหลือจริง (ยอดยกมา + รายการใน statement ; ใกล้เคียง Timeline กรรมฟอกเงินในรายงาน)
                 pp = 0 : ไม่นับยอดคงเหลือเดิม — เงินในบัญชี = เงินที่ไล่มา + เงินอื่นที่เข้าหลังจากเงินที่ไล่มาถึง
   mode "all"  = เส้นเงินทั้งหมด: ทุกรายการโอนออกของบัญชีที่เงินผ่าน ตั้งแต่เวลาที่เงินเข้าครั้งแรก ยอดเต็ม ไม่จำกัดยอด (ยอดรวมจึงมากกว่ายอดต้นสายได้)
   ทุกแบบเป็นข้อสันนิษฐานตามลำดับเวลา ไม่ใช่การระบุตัวเงิน ; เงินบริจาคในรายการเก็บเป็นยอดรวมรายเดือน ยอดคงเหลือระหว่างเดือนของบัญชีรับบริจาคเป็นค่าประมาณ
   cont(hop, ci) = เงินที่โอนไปคู่โอน ci ในทอด hop ไล่ต่อหรือไม่ (ชาร์ต = เฉพาะกล่องที่คลี่ / Timeline = ทุกสาย) ; boxOf(ci) = รหัสกล่องสำหรับชาร์ต */
let TXORD = null;
function txOrder() {                                                    // ทุกรายการเรียงตามเวลา (เงินเข้าก่อนเงินออกในนาทีเดียวกัน) — สร้างครั้งเดียว
  if (TXORD) return TXORD;
  const n = DB.tx.length, o = new Int32Array(n); for (let i = 0; i < n; i++) o[i] = i;
  TXORD = o.sort((a, b) => DB.tx[a][1] - DB.tx[b][1] || (IN_K.includes(DB.tx[b][2]) - IN_K.includes(DB.tx[a][2])) || a - b);
  return TXORD;
}
let TROPEN = null;
function trOpen() {                                                     // ยอดยกมาของแต่ละบัญชี = ยอดคงเหลือรายการสุดท้าย - ผลรวมรายการในข้อมูล (สร้างครั้งเดียว)
  if (TROPEN) return TROPEN;
  const o = Float64Array.from(DB.accounts, (x) => +x.bal || 0);
  for (const r of DB.tx) o[r[0]] -= IN_K.includes(r[2]) ? r[3] : -r[3];
  return (TROPEN = o);
}
/* ช่วงที่ statement ครอบคลุม (ผู้ใช้สั่ง 11 ธ.ค. 69 "ทำทั้งสองเรื่อง" หลังพบเงินครั้งที่ 5 เข้าบัญชีช่วง พ.ค. – ส.ค. 67
   แต่ statement ที่ได้มาเริ่ม 4 ธ.ค. 67 แล้วตัวไล่ไปนับกับรายการปี 69) : เงินเข้าบัญชีที่มี statement นอกช่วงวันที่รายการแรก – รายการสุดท้ายของ statement นั้น
   = จบสาย "statement ไม่ครอบคลุมช่วงนี้" (ไม่ไล่ต่อ เพราะไม่เห็นว่าเงินออกไปที่ใด) */
const TR_NCV = "statement ไม่ครอบคลุมช่วงนี้ (ต้องขอเพิ่ม)";
let TRCOV = null;
function trCovOk(ai, t) {
  if (!perOn()) return true;                                                // เฉพาะคดีกัน — คดีที่สรุปรายงานแล้วห้ามเปลี่ยนผลการไล่ (ผู้ใช้สั่ง 11 ธ.ค. 69)
  if (!TRCOV || TRCOV.db !== DB) { const dm = (s, add) => { if (!s) return null; const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 60000 - T0 + (add || 0) : null; };
    TRCOV = { db: DB, a: DB.accounts.map((x) => [dm(x.first), dm(x.last, 1440)]) }; }
  const c = TRCOV.a[ai]; return !c || c[0] == null || c[1] == null || (t >= c[0] && t < c[1]);
}
function runTrace(items, mode, cont, maxHop, boxOf, S) {
  S = S || trSet();
  const P = [], lots = [], cap = S.cap || TL_CAP; let cut = false;
  const endOf = (i, dai, from, hop, ci) => (dai < 0 ? (DB.tx[i][2] === 3 ? "ถอนเงินสด" : "ปลายทางไม่มี statement") : dai === from ? "โอนภายในบัญชีเดียวกัน"
    : !trCovOk(dai, DB.tx[i][1]) ? TR_NCV : hop >= maxHop ? `ถึงทอดที่ ${maxHop} (หยุดไล่)` : !cont(hop, ci) ? "ไม่ได้คลี่ทอดต่อ" : "");
  const seedOut = new Map(), seedK = new Map(), seedIn = items.map((x, k) => (x.i == null ? Object.assign({}, x, { k }) : null)).filter(Boolean).sort((p, q) => p.t - q.t); let si = 0, firstT = Infinity;
  items.forEach((x, k) => { if (x.i != null && !seedK.has(x.i)) seedK.set(x.i, k); });   // sk = ลำดับต้นสายใน items (Timeline ไล่ก้อนเงิน)
  for (const x of items) { if (x.i != null) seedOut.set(x.i, (seedOut.get(x.i) || 0) + x.amt); firstT = Math.min(firstT, x.i != null ? DB.tx[x.i][1] : x.t); }
  const res = () => { let ov = 0, sh = 0, pr = 0; for (const L of lots) { ov += L.over; sh += L.mix; pr += L.prior; } return { P, cut, lots, ov, sh, pr }; };
  if (mode === "all" || mode === "win") {                               // ---- ช่วงเวลาหลังเงินเข้า (ผู้ใช้เลือก 7 ธ.ค. 69 "ก+ค" แทน ทุกรายการหลังเงินเข้า) ----
    // เงินเข้าแต่ละครั้ง (เรียงตามเวลา) พาออก = รายการโอนออกของบัญชีนั้นภายใน S.win นาทีหลังเงินเข้า (0 = ไม่จำกัด) และไม่เกิน S.wn รายการแรก (0 = ทุกรายการในช่วง) ยอดเต็มรายการ
    // รายการโอนออก 1 รายการนับครั้งเดียว ให้เงินเข้าที่เร็วที่สุดที่ครอบคลุม (ตัวชี้ต่อบัญชี) ; ไม่จำกัดเวลา + ทุกรายการ = แบบเดิม "ทุกรายการหลังเงินเข้าครั้งแรก"
    const W = mode === "win" && S.win > 0 ? +S.win : Infinity, NN = mode === "win" && S.wn > 0 ? +S.wn : 0, H = [], outs = new Map(), ptr = new Map();
    const outsOf = (ai) => { let o = outs.get(ai); if (!o) outs.set(ai, (o = txOfAcc(ai).filter((i) => !IN_K.includes(DB.tx[i][2])).sort((p, q) => DB.tx[p][1] - DB.tx[q][1] || p - q))); return o; };
    const hp = (x) => { H.push(x); let k = H.length - 1; while (k) { const p = (k - 1) >> 1; if (H[p].t <= x.t) break; H[k] = H[p]; k = p; } H[k] = x; };
    const hpop = () => { const top = H[0], x = H.pop(); if (H.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1].t < H[c].t) c++; if (H[c].t >= x.t) break; H[k] = H[c]; k = c; } H[k] = x; } return top; };
    const emit = (i, hop, par, t0, sbox, L) => { if (P.length >= cap) { cut = true; return; }
      const r = DB.tx[i], ci = cpOf(i), dai = accOfCp(ci), end = endOf(i, dai, r[0], hop, ci), p = { id: P.length, par, hop, t: r[1], i, from: r[0], ci, to: dai, amt: r[3], full: r[3], t0, end, sbox };
      P.push(p); if (L) L.used += r[3]; if (!end) hp({ ai: dai, t: r[1], hop: hop + 1, par: p.id, sbox: boxOf(ci), amt: r[3] }); };
    for (const x of items) { if (cut) break; if (x.i != null) emit(x.i, 1, -1, DB.tx[x.i][1], ""); else hp({ ai: x.ai, t: x.t, hop: x.hop || 1, par: -1, sbox: x.sbox || "", amt: x.amt }); }
    while (H.length && !cut) { const q = hpop(), o = outsOf(q.ai), tE = q.t + W;   // คิวเรียงตามเวลาเงินเข้า : ตัวชี้ของบัญชีเดินหน้าอย่างเดียว
      let k = ptr.get(q.ai) || 0; if (k < o.length && DB.tx[o[k]][1] < q.t) { let lo = k, hi = o.length; while (lo < hi) { const md = (lo + hi) >> 1; if (DB.tx[o[md]][1] < q.t) lo = md + 1; else hi = md; } k = lo; }
      const L = { ai: q.ai, t: q.t, base: q.amt || 0, prior: 0, bud: q.amt || 0, used: 0, over: 0, mix: 0, left: 0, hop: q.hop, par: q.par, sbox: q.sbox, n: 0 }; lots.push(L);
      while (k < o.length && !cut) { const i = o[k]; if (DB.tx[i][1] > tE || (NN && L.n >= NN)) break; k++; if (seedOut.has(i)) continue; emit(i, q.hop, q.par, q.t, q.sbox, L); L.n++; }
      ptr.set(q.ai, k); }
    const G = new Map(); for (const L of lots) { const kk = L.hop + "|" + L.ai; let g = G.get(kk); if (!g) G.set(kk, (g = [0, 0])); g[0] += L.base; g[1] += L.used; }
    let ov = 0, nw = 0; for (const [x, y] of G.values()) { ov += Math.max(0, y - x); nw += Math.max(0, x - y); }   // รวมรายบัญชีรายทอด : เกิน = ออกในช่วงมากกว่าที่รับ / nw = รับแต่ไม่ออกภายในช่วง
    return { P, cut, lots, ov, sh: 0, pr: 0, nw, W, NN };
  }
  const ord = txOrder(), nA = DB.accounts.length, pri = mode === "pro" ? !!S.pp : !!S.pf, done = new Uint8Array(DB.tx.length);
  mirInit();
  if (mode !== "pro") {                                                 // ---- เข้าก่อนออกก่อน (ก้อนเงิน ยอดเต็มรายการ) / lot = เฉพาะส่วนของก้อน ----
    /* lot (ผู้ใช้เลือก "ก. เฉพาะส่วนของก้อน" 8 ธ.ค. 69) : รายการโอนออกนับให้ก้อนหน้าคิวไม่เกินยอดที่เหลือของก้อน ส่วนที่เหลือของรายการนับให้ก้อนถัดไปในคิว (ถ้ามี) ที่เหลือ = เงินอื่น
       ไล่ต่อเฉพาะส่วนที่นับ ยอดปลายสายรวม = ยอดต้นสาย ; ไม่นับยอดคงเหลือเดิม ; แถว P ทุกแถวมี lt = ก้อนที่ใช้ (-1 = ต้นสาย) / sk = ลำดับต้นสาย / nl = ก้อนที่เปิดในบัญชีผู้รับ */
    const part = mode === "lot", pr2 = pri && !part, c2 = (x) => Math.round(x * 100) / 100;
    const tol = S.tol < 0 ? Infinity : (+S.tol || 0) / 100, bal = Float64Array.from(trOpen()), Q = new Map();
    /* S.lp (ไล่ก้อนเงินผู้บริจาค ; ผู้ใช้สั่ง 9 ธ.ค. 69) : 1 = นับเงินเดิมเฉพาะบัญชีที่รับเงินบริจาค · 2 = ทุกทอด + เงินที่บัญชีรับจากที่อื่นระหว่างที่ก้อนยังค้าง (เข้าคิวตามลำดับเวลา ใช้ก่อนก้อนที่เข้าทีหลัง)
       ไม่ใช้กับบัญชีรับบริจาค (กลุ่ม t1 — เงินบริจาคใน DB.tx เป็นยอดรวมรายเดือน) */
    const notT1 = (ai) => DB.groups[DB.accounts[ai].g][0] !== "t1", lpa = part && S.lp >= 2, ownIn = lpa ? new Uint8Array(DB.tx.length) : null, pend = new Map(); let pp = -1;
    const addOther = (j) => { const ai = DB.tx[j][0], q = Q.get(ai); if (q && q.some((x) => !x.pre && x.used < x.bud - 0.005)) q.push({ ai, t: DB.tx[j][1], pre: 1, bud: DB.tx[j][3], used: 0 }); };
    if (lpa) for (const s0 of seedIn) { if (s0.ai == null) continue; const j = txOfAcc(s0.ai).find((k) => !ownIn[k] && IN_K.includes(DB.tx[k][2]) && DB.tx[k][1] === s0.t && Math.abs(DB.tx[k][3] - s0.amt) < 0.01); if (j != null) ownIn[j] = 1; }   // แถวเงินบริจาคต้นสายใน statement
    const open = (ai, t, base, hop, par, sbox, i, sk, end) => {                  // ก้อนเงินใหม่ในบัญชี ai (i = รายการโอนออกของผู้โอน : หาแถวเงินเข้าคู่กันเพื่อคำนวณยอดคงเหลือก่อนเงินเข้า)
      let q = Q.get(ai); if (!q) Q.set(ai, (q = []));
      let prior = 0;
      if (pr2) { let b = bal[ai]; const j = i >= 0 ? MIRI[i] : -1; if (j >= 0 && done[j]) b -= DB.tx[j][3]; for (const L of q) b -= L.bud - L.used; prior = Math.max(0, b); }
      const L = { ai, t, base, prior, bud: base + prior, used: 0, over: 0, mix: 0, left: 0, hop, par, sbox, sk, k: lots.length, end: S.endOn && par === -1 && end != null ? end : null };
      /* นับเงินเดิมในบัญชี (ผู้ใช้สั่ง 9 ธ.ค. 69 "นับเงินเดิมด้วย") : เงินบริจาคเข้าบัญชีบุคคล (ไม่ใช่บัญชีรับบริจาค) ในโหมดไล่ก้อนเงิน
         ยอดคงเหลือก่อนเงินเข้าที่ยังไม่อยู่ในก้อนใด = ก้อนเงินเดิม เข้าคิวก่อน (ใช้ก่อนตามลำดับเวลา) ไม่ไล่ต่อ */
      if (part && S.lp && ((par === -1 && i < 0) || (S.lp >= 2 && par !== -1)) && notT1(ai)) { let b = bal[ai]; const j = i >= 0 ? MIRI[i] : -1;
        if (j >= 0) { if (done[j]) b -= DB.tx[j][3]; ownIn[j] = 1; }          // แถวเงินเข้าคู่กันของผู้รับ = เงินก้อนนี้เอง ไม่ใช่เงินอื่น
        for (const x of q) b -= x.bud - x.used;
        if (b > 0.005) { b = c2(b); q.push({ ai, t, pre: 1, bud: b, used: 0 }); L.pv = b; } }
      q.push(L); lots.push(L); return L.k; };
    const deliver = (i, amt, hop, par, t0, sbox, ov, lt, sk) => {
      if (P.length >= cap) { cut = true; return; }
      const r = DB.tx[i], ci = cpOf(i), dai = accOfCp(ci), end = endOf(i, dai, r[0], hop, ci);
      const p = { id: P.length, par, hop, t: r[1], i, from: r[0], ci, to: dai, amt, full: r[3], t0, end, sbox, ov: ov || 0, lt, sk };
      P.push(p); if (!end) p.nl = open(dai, r[1], amt, hop + 1, p.id, boxOf(ci), i, sk); };
    for (let q = 0; q < ord.length && !cut; q++) {
      const i = ord[q], r = DB.tx[i], ai = r[0];
      if (pp >= 0) { if (!ownIn[pp]) addOther(pp); pp = -1; }             // เงินเข้าที่รอดูว่ารายการโอนออกคู่กันถูกไล่มาหรือไม่
      if (lpa && pend.has(i)) { pp = pend.get(i); pend.delete(i); }
      while (si < seedIn.length && seedIn[si].t <= r[1]) { const s = seedIn[si++]; open(s.ai, s.t, s.amt, s.hop || 1, -1, s.sbox || "", -1, s.k, s.end); }
      done[i] = 1;
      if (IN_K.includes(r[2])) { bal[ai] += r[3];
        if (lpa && !ownIn[i] && notT1(ai)) { const o = MIRO[i]; if (o >= 0 && !done[o]) pend.set(o, i); else addOther(i); }
        continue; }
      bal[ai] -= r[3];
      if (seedOut.has(i)) { deliver(i, seedOut.get(i), 1, -1, r[1], "", 0, -1, seedK.get(i)); continue; }   // รายการต้นสาย ไม่หักจากก้อนในบัญชี (กันนับซ้ำ)
      const qu = Q.get(ai); if (!qu || !qu.length) continue;
      if (S.endOn) {                                                     // ก้อนต้นสายที่เลยเวลาสิ้นสุดของช่วง (เหตุการณ์รับบริจาค) = ปิดก้อน ยอดที่เหลือ "ยังอยู่ในบัญชีเมื่อสิ้นช่วง"
        for (let z = 0; z < qu.length; ) { const c = qu[z]; if (c.end == null || r[1] <= c.end) { z++; continue; } qu.splice(z, 1); const rem = c.bud - c.used;
          if (rem > 0.005 && !c.pre && P.length < cap) { c.left = rem; P.push({ id: P.length, par: c.par, hop: c.hop, t: c.end, i: -1, exp: 1, from: ai, ci: -1, to: -1, amt: rem, full: 0, t0: c.t, end: "ยังอยู่ในบัญชีเมื่อสิ้นช่วง (ไม่พบรายการโอนออกต่อภายในช่วง)", sbox: c.sbox, lt: c.k, sk: c.sk }); } }
        if (!qu.length) continue; }
      const w = r[3]; let L = null;
      if (part) { let left = w;
        while (left > 0.005 && qu.length && !cut) { const c = qu[0], take = c2(Math.min(c.bud - c.used, left));
          if (c.pre) { c.used = c2(c.used + take); left = c2(left - take); if (c.used >= c.bud - 0.005) qu.shift(); continue; }   // ใช้เงินเดิมก่อน (ไม่ไล่ต่อ)
          if (take > 0.005) { c.used = c2(c.used + take); left = c2(left - take); deliver(i, take, c.hop, c.par, c.t, c.sbox, 0, c.k, c.sk); }
          if (c.used >= c.bud - 0.005) qu.shift(); }
        continue; }
      while (qu.length) { const c = qu[0], rem = c.bud - c.used, ov = w - rem;
        if (ov <= 0.005 || tol === Infinity || ov <= c.bud * tol + 0.005) { L = c; break; }
        qu.shift(); c.mix = rem;                                        // รายการนี้ใหญ่กว่ายอดที่เหลือของก้อนเกินที่ตั้ง (มีเงินอื่นปน) -> ปิดก้อน ยอดที่เหลือปนอยู่ในรายการนี้ ไม่ไล่ต่อ
        if (P.length >= cap) { cut = true; break; }
        P.push({ id: P.length, par: c.par, hop: c.hop, t: r[1], i: -1, mi: i, mix: 1, from: ai, ci: -1, to: -1, amt: rem, full: w, t0: c.t, end: "ขาด — ปนในรายการที่ใหญ่กว่ายอดที่เหลือ (ไม่ไล่ต่อ)", sbox: c.sbox, lt: c.k, sk: c.sk }); }
      if (!L) continue;
      const ov = Math.max(0, w - (L.bud - L.used)); L.used += w; L.over += ov;
      deliver(i, w, L.hop, L.par, L.t, L.sbox, ov, L.k, L.sk);
      if (L.used >= L.bud - 0.005) qu.shift();
    }
    if (pp >= 0 && !ownIn[pp]) addOther(pp);
    while (si < seedIn.length) { const s = seedIn[si++]; open(s.ai, s.t, s.amt, s.hop || 1, -1, s.sbox || "", -1, s.k, s.end); }
    for (const q of Q.values()) for (const L of q) { if (L.pre === 1) continue; const rem = L.bud - L.used; if (rem <= 0.005) continue; L.left = rem; if (P.length >= cap) { cut = true; break; }
      P.push({ id: P.length, par: L.par, hop: L.hop, t: L.t, i: -1, from: L.ai, ci: -1, to: -1, amt: rem, full: 0, t0: L.t, end: "คงอยู่ในบัญชี (ยังไม่พบรายการโอนออก)", sbox: L.sbox, lt: L.k, sk: L.sk }); }
    return res();
  }
  // ---- ตามสัดส่วน ----
  const bal = pri ? Float64Array.from(trOpen()) : null, oth = pri ? null : new Float64Array(nA), TK = new Map();
  const B = new Map(), last = new Map(), abox = new Map(), crumb = new Map();
  const bucket = (ai) => { let b = B.get(ai); if (!b) B.set(ai, (b = new Float64Array(maxHop + 2))); return b; };
  const crumbAdd = (ai, v, t, h) => { const c = crumb.get(ai) || [0, t, h]; c[0] += v; c[1] = t; c[2] = Math.min(c[2], h); crumb.set(ai, c); };
  const deliver = (i, take, hop, t0, sbox) => {                       // เงิน take ออกจากรายการ i (ทอด hop)
    if (P.length >= cap) { cut = true; return; }
    const r = DB.tx[i], ci = cpOf(i), dai = accOfCp(ci), end = endOf(i, dai, r[0], hop, ci);
    P.push({ id: P.length, par: -1, hop, t: r[1], i, from: r[0], ci, to: dai, amt: take, full: r[3], t0, end, sbox });
    if (!end) { bucket(dai)[hop + 1] += take; last.set(dai, r[1]); if (!abox.has(dai)) abox.set(dai, boxOf(ci));
      if (!pri) { TK.set(i, (TK.get(i) || 0) + take); const j = MIRI[i]; if (j >= 0 && done[j]) oth[dai] = Math.max(0, oth[dai] - take); } }   // แถวเงินเข้าคู่กันของผู้รับ = เงินที่ไล่มา ไม่ใช่เงินอื่น
  };
  for (let q = 0; q < ord.length && !cut; q++) {
    const i = ord[q], r = DB.tx[i], ai = r[0], inflow = IN_K.includes(r[2]);
    while (si < seedIn.length && seedIn[si].t <= r[1]) { const s = seedIn[si++]; bucket(s.ai)[s.hop || 1] += s.amt; last.set(s.ai, s.t); if (s.sbox && !abox.has(s.ai)) abox.set(s.ai, s.sbox); }
    done[i] = 1;
    if (inflow) { if (pri) bal[ai] += r[3]; else if (B.has(ai)) { const o = MIRO[i]; oth[ai] += Math.max(0, r[3] - (o >= 0 && done[o] ? TK.get(o) || 0 : 0)); } continue; }
    if (seedOut.has(i)) { deliver(i, seedOut.get(i), 1, r[1], ""); if (pri) bal[ai] -= r[3]; continue; }   // รายการต้นสาย ไม่หักจากยอดที่ไล่มา (กันนับซ้ำ)
    if (r[1] >= firstT) {
      const b = B.get(ai);
      if (b) { let tot = 0; for (let h = 1; h <= maxHop; h++) tot += b[h];
        if (tot > 0.005) {
          const pool = pri ? Math.max(bal[ai], tot) : tot + oth[ai], tr = Math.min(tot, r[3] * tot / pool);
          if (!pri) oth[ai] = Math.max(0, oth[ai] - (r[3] - tr));
          for (let h = 1; h <= maxHop; h++) { if (b[h] <= 0) continue; const take = tr * b[h] / tot; b[h] -= take;
            if (take >= 1) deliver(i, take, h, last.get(ai) ?? r[1], abox.get(ai) || ""); else crumbAdd(ai, take, r[1], h); }
          let left = 0; for (let h = 1; h <= maxHop; h++) left += b[h];
          if (left < 1) { crumbAdd(ai, left, r[1], 1); B.delete(ai); if (!pri) oth[ai] = 0; }
        } }
    }
    if (pri) bal[ai] -= r[3];
  }
  while (si < seedIn.length) { const s = seedIn[si++]; bucket(s.ai)[s.hop || 1] += s.amt; last.set(s.ai, s.t); if (s.sbox && !abox.has(s.ai)) abox.set(s.ai, s.sbox); }
  for (const [ai, b] of B) for (let h = 1; h <= maxHop; h++) if (b[h] > 0.005) P.push({ id: P.length, par: -1, hop: h, t: last.get(ai) || 0, i: -1, from: ai, ci: -1, to: -1, amt: b[h], full: 0, t0: last.get(ai) || 0, end: "คงอยู่ในบัญชี (ยังไม่พบรายการโอนออก)", sbox: abox.get(ai) || "" });
  for (const [ai, c] of crumb) if (c[0] > 0.005) P.push({ id: P.length, par: -1, hop: c[2], t: c[1], i: -1, from: ai, ci: -1, to: -1, amt: c[0], full: 0, t0: c[1], end: "เศษยอดย่อย (ต่ำกว่า 1 บาทต่อรายการ)", sbox: abox.get(ai) || "" });
  return res();
}
const trMode = () => (F && F.dn ? dnMode() : F && F.flt === "pro" ? "pro" : "fifo");   // Timeline ใช้วิธี + ค่าตั้งเดียวกับชาร์ต (ชาร์ตโหมดเส้นเงินทั้งหมด = เข้าก่อนออกก่อน เพราะ Timeline ต้องผูกกับยอดต้นสาย)
const trName = (m) => trLab(m);

/* ---------- Timeline เส้นเงินเป็นทอด (ผู้ใช้สั่ง 19 พ.ย. 69) ----------
   ต้นสาย = รายการทอด 1 ของกล่องที่คลี่ในชาร์ต (F.chain[0]) หรือแถวใดก็ได้ที่กด (ตารางรายการ / ตาราง timeline) ; กรองช่วงวัน-เวลาเริ่มต้นได้
   วิธีไล่: เงินที่เข้าบัญชีที่มี statement ณ เวลาใด จับกับรายการเงินออกของบัญชีนั้นตั้งแต่เวลานั้น เรียงตามเวลาจนครบยอด (รายการเงินออก 1 รายการใช้ได้ไม่เกินยอดของมัน)
   ไล่ต่อไม่เกิน TL_MAX ทอด — เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ; ยอดปลายสายรวม = ยอดต้นสาย */
let TLS = { v: "tree", m: "lot", adv: false, ck: 0, lim: 60, ex: new Set(), more: new Set(), exk: "", from: "", to: "", seed: null, hist: [], open: false }, TLC = { key: "", res: null, ck: null };   // v tree / m lot = Timeline ไล่ก้อนเงิน (ภาพ 4 ; 8 ธ.ค. 69)
const TL_MAX = 10, TL_CAP = 30000;
const TLV = [["tree", "ทีละทอด (ก้อนเงิน)"], ["lst", "รายการ"], ["grp", "รวมก้อน"], ["hop", "ตามทอด"], ["end", "ปลายสาย"]];
const tlAcc = (ai) => { const a = DB.accounts[ai]; return `${a.name || ""} · ${a.bank} ${a.acc}`; };
const tlCp = (ci) => { const c = DB.cps[ci]; return `${c[1] || DB.groups[c[3]][1].split(" (")[0]}${c[0] ? ` · ${c[2]} ${c[0]}` : ""}`; };
const tlIso = (t, i) => { const s = min2iso(t); return `${s.slice(0, 10)} ${s.slice(11, 16)}${i != null && i >= 0 && txSec(i) >= 0 ? ":" + String(txSec(i)).padStart(2, "0") : ""}`; };
/* รูปแบบวันเวลามาตรฐานของหน้าเว็บ (ผู้ใช้สั่ง 10 ธ.ค. 69) — ห้ามเขียนรูปแบบวันเวลาเองที่อื่น
   ชาร์ต  : dtC  -> 21 มิ.ย.67 21:54        (ไม่มีวินาที อ่านง่าย)
   ตาราง  : dtT  -> 21 มิ.ย.67 21:54:19     (มีวินาทีเมื่อ statement มี)
   Excel  : ส่งข้อความวันที่ / วันเวลา (ISO หรือรูปแบบข้างบน) ให้ xlsxBook — แปลงเป็นวันที่จริงของ Excel รูปแบบ dd/mm/yyyy และ dd/mm/yyyy hh:mm:ss (ปี ค.ศ.) เอง */
const dtD = (iso) => { const s = String(iso || ""), y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10); return y && m && d ? `${d} ${MTH[m]}${String(y + 543).slice(2)}` : dTh(s); };
const dtC = (t, i) => { const s = tlIso(t, i); return `${dtD(s)} ${s.slice(11, 16)}`; };
const dtT = (t, i) => { const s = tlIso(t, i); return `${dtD(s)} ${s.slice(11)}`; };
const dtCi = (i) => { const r = DB.tx[i]; return r[2] === 4 ? `${dtD(min2iso(r[1]))} (ทั้งเดือน)` : dtC(r[1], i); };   // ชาร์ต จากลำดับรายการ
const dtTi = (i) => { const r = DB.tx[i]; return `${dtD(min2iso(r[1]))} ${txT(i)}`; };                               // ตาราง จากลำดับรายการ
const tlTh = (s) => `${dtD(s)} ${s.slice(11)}`;
const tlMin = (s) => (s ? day2min(s.slice(0, 10)) + (+s.slice(11, 13) || 0) * 60 + (+s.slice(14, 16) || 0) : null);
const tlGap = (m) => {                                                  // ระยะเวลา: นาที / ชม. / ปี เดือน วัน (ผู้ใช้สั่ง 19 พ.ย. 69)
  if (m == null || m < 0) return ""; if (m < 60) return `${Math.round(m)} นาที`; if (m < 1440) return `${Math.floor(m / 60)} ชม. ${Math.round(m % 60)} นาที`;
  let d = Math.round(m / 1440); const y = Math.floor(d / 365); d -= y * 365; const mo = Math.floor(d / 30); d -= mo * 30;
  return [y ? `${y} ปี` : "", mo ? `${mo} เดือน` : "", d || (!y && !mo) ? `${d} วัน` : ""].filter(Boolean).join(" ");
};
function tlSeedTx(i) {                                                  // แถวในตารางรายการ -> ต้นสาย
  const r = DB.tx[i], out = !IN_K.includes(r[2]);
  const ci = cpOf(i), c = DB.cps[ci], N = tlCN(ci);   // ต้นสายเงินเข้า = ระบุชื่อ + ธนาคาร + เลขบัญชีผู้โอน (ผู้ใช้สั่ง 9 ธ.ค. 69)
  return { label: `${out ? "รายการโอนออก" : "เงินเข้า"} ${tlTh(tlIso(r[1], i))} · ${out ? `${DB.accounts[r[0]].name || DB.accounts[r[0]].acc} → ${tlCp(ci)}` : `${N[0]}${N[1] ? " " + N[1] : ""} → ${DB.accounts[r[0]].name || DB.accounts[r[0]].acc}`} · ${fmt(r[3])} บาท`,
    items: out ? [{ i, amt: r[3] }] : [{ ai: r[0], t: r[1], amt: r[3], src: [N[0], N[1] || "ไม่ระบุเลขบัญชีผู้โอน", N[2], c[0] || "", c[3]] }] };
}
function tlSeeds() {
  if (TLS.seed) return TLS.seed;
  if (F.dn) { const d = DNT; if (!d || !d.dons || !d.dons.length) return null;   // โหมดไล่เงินผู้บริจาค: ต้นสาย = เงินบริจาคทุกครั้งที่มีวันเวลา (ทดสอบสถานการณ์ 7 ธ.ค. 69)
    return { label: `ผู้บริจาค ${d.name} — เงินบริจาค ${fmt0(d.dons.length)} ครั้ง${d.undated > 0.5 ? ` (ไม่รวมยอดรวมรายย่อยไม่มีวันที่ ${fmt(d.undated)} บาท)` : ""}`, items: d.dons.map((x) => ({ ai: x.ai, t: x.t, amt: x.amt, src: x.src })), donor: true, col: "#F9A825" }; }
  const C0 = ((F.chain || [])[0] || []).filter((id) => /^[cg]\d/.test(id));
  if (!C0.length && F.cpa && F.cpa.size) {   // เลือกคู่โอน (เช่น ผู้โอนที่ไม่มี statement) = ต้นสายคือเงินที่คู่โอนนั้นโอนเข้าบัญชีที่มี statement ทุกครั้ง (ทดสอบผู้ใช้ 10 ธ.ค. 69)
    const items = []; let nm = "";
    for (const i of filterTx()) { const r = DB.tx[i]; if (!IN_K.includes(r[2]) || r[3] <= 0) continue; const ci = cpOf(i); if (!F.cpa.has(cpK(ci))) continue; nm = nm || DB.cps[ci][1]; const N = tlCN(ci), c = DB.cps[ci]; items.push({ ai: r[0], t: r[1], amt: r[3], src: [N[0], N[1] || "ไม่ระบุเลขบัญชีผู้โอน", N[2], c[0] || "", c[3]] }); }
    if (items.length) return { label: `เงินจาก ${nm} เข้าบัญชีที่มี statement ${fmt0(items.length)} ครั้ง`, items, col: "#F9A825" };
  }
  if (!C0.length) return null;
  const set = new Set(C0), det = F.flm === "d", items = [];
  for (const i of filterTx()) { const r = DB.tx[i]; if (IN_K.includes(r[2])) continue; const ci = cpOf(i); if (set.has(det ? "c" + ci : "g" + DB.cps[ci][3])) items.push({ i, amt: r[3] }); }
  return { label: `${C0.map((id) => flowInfo0(id).lab).join(" + ")} — รายการทอด 1 ตามชาร์ต`, items, chart: true, col: flowInfo0(C0[0]).col };
}
function tlTrace(sd) {
  const a = tlMin(TLS.from), b = tlMin(TLS.to), tOf = (x) => (x.i != null ? DB.tx[x.i][1] : x.t), md = tlM();
  const items = sd.items.filter((x) => sd.items.length === 1 || ((a == null || tOf(x) >= a) && (b == null || tOf(x) <= b))).sort((x, y) => tOf(x) - tOf(y));   // ต้นสายแถวเดียว ไม่ใช้ช่วงเวลา
  const R = runTrace(items, md, () => true, TL_MAX, () => "", Object.assign({}, trSet(), sd.cap ? { cap: sd.cap } : {}, F.dn ? { lp: TLS.lp ?? 2 } : {})), { cut } = R; let P = R.P, tg = "";
  if (F.dn && F.ttg && F.ttg.size) { const K = trKeep(P, (p) => p.i >= 0 && p.ci >= 0 && F.ttg.has(DB.cps[p.ci][3]), md === "pro", F.ttg); P = P.filter((p) => K.keep[p.id]); tg = ttgLab(F.ttg); }   // ไล่เงินผู้บริจาค + ปลายทางที่เลือก
  return { P, lots: R.lots || [], items, cut, cap: sd.cap || TL_CAP, ov: R.ov, sh: R.sh, pr: R.pr, nw: R.nw || 0, tg, n: items.length, total: items.reduce((t, x) => t + x.amt, 0), label: sd.label, mode: md, t1: items.length ? tOf(items[0]) : null, t2: items.length ? tOf(items[items.length - 1]) : null };
}
const tlTo = (p) => (p.i < 0 ? (p.mix ? "(ขาด — ปนในรายการที่ใหญ่กว่า)" : "(คงอยู่ในบัญชี)") : p.to >= 0 ? tlAcc(p.to) : tlCp(p.ci));
// สีกลุ่มชุดเดียวกับชาร์ต (DB.groups) ใช้ทุกตาราง/ป้าย (ผู้ใช้สั่ง 20 พ.ย. 69 "กวาดตาได้จากสีที่ปรากฏในชาร์ต")
const accCol = (ai) => (typeof pcCol === "function" && pcCol("a" + ai)) || DB.groups[DB.accounts[ai].g][2], cpCol = (ci) => (typeof pcCol === "function" && pcCol("c" + ci)) || DB.groups[DB.cps[ci][3]][2];   // สีประจำตัวรายคน (percol.js) ไม่มี = สีกลุ่ม
const gTag = (c, t) => `<span class="gtag" style="--c:${c}"><i></i>${esc(t)}</span>`;
// ป้ายกลุ่มคู่โอน + ป้ายย่อย "นามสกุลเดียวกับ… (ยังไม่ยืนยันความเป็นญาติ)" (4 ธ.ค. 69) — ยอดยังนับในกลุ่มหลัก
const cgL = (c) => { const g = DB.groups[c[3]][1].split(" (")[0], s = DB.subs && DB.subs[c[4]]; return s && s.indexOf("นามสกุลเดียวกับ") === 0 ? `${g} · ${s}` : g; };
const tlToC = (p) => (p.i < 0 ? flowInfo0(p.mix ? "mix" : "rem").col : p.to >= 0 ? accCol(p.to) : cpCol(p.ci));
// แถบ Timeline = สีกลุ่มของต้นสาย ; ยังไม่มีต้นสาย = สีบัญชีรับบริจาค (ผู้ใช้สั่ง 20 พ.ย. 69)
const t1Col = () => (DB.groups.find((g) => g[0] === "t1") || [0, 0, "#1565C0"])[2];
const tlColOf = (sd) => { const s0 = sd && sd.items && sd.items[0]; return (sd && sd.col) || (s0 && s0.i != null ? accCol(DB.tx[s0.i][0]) : s0 && s0.ai != null ? accCol(s0.ai) : "") || t1Col(); };
const tlCol0 = () => { if (TLS.seed) return tlColOf(TLS.seed); const id = F.dn ? null : ((F.chain || [])[0] || []).find((x) => /^[cg]\d/.test(x)); return id ? flowInfo0(id).col : t1Col(); };
const gfA = (c) => ` style="--c:${c};--ci:${inkOn(c)}"`;
const endCol = (e, c) => (/ถอนเงินสด/.test(e || "") ? (DB.groups.find((g) => g[0] === "cash") || [0, 0, "#9E9E9E"])[2] : /ไม่มี statement/.test(e || "") ? flowInfo0("nst").col : /คงอยู่|หยุดไล่|บัญชีเดียวกัน/.test(e || "") ? flowInfo0("rem").col : c);
function tlRender() {
  const box = $("#tlBox"); if (!box) return;
  box.onclick = (e) => { if (e.target.closest("#tlX")) return; if (window.campClick && campClick(e)) return; if (window.tlgClick && tlgClick(e)) return;   /* ผัง Timeline (tlgraph.js ; ภาพ 6) */ const v = e.target.closest("[data-tlv]"); if (v) { if (v.classList.contains("dis")) return toast("มุมมองทีละทอดใช้กับวิธีไล่ก้อนเงิน หรือเข้าก่อนออกก่อน"); TLS.v = v.dataset.tlv; TLS.keep = true; return tlRender(); }
    if (e.target.closest(".tlh") && !e.target.closest("button")) { TLS.open = false; TLS.keep = true; return tlRender(); }
    const tm = e.target.closest("[data-tlm]"); if (tm) { TLS.m = tm.dataset.tlm; TLS.keep = true; return tlRender(); }
    const tc = e.target.closest("[data-tlc]"); if (tc) { TLS.ck = +tc.dataset.tlc; TLS.keep = true; tlRender(); const s_ = $("#tlBox .tlsd"); if (s_ && innerWidth <= 900) s_.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const tx = e.target.closest("[data-tlx]"); if (tx) { const id = +tx.dataset.tlx; if (TLS.ex.has(id)) TLS.ex.delete(id); else TLS.ex.add(id); TLS.keep = true; return tlRender(); }
    const tg_ = e.target.closest("[data-tlg]"); if (tg_) { const gk = tg_.dataset.tlg, ids = (tg_.dataset.tlgr || "").split(",").filter(Boolean).map(Number), on = TLS.ex.has(gk) || ids.some((x) => TLS.ex.has(x));
      if (on) { TLS.ex.delete(gk); ids.forEach((x) => TLS.ex.delete(x)); } else TLS.ex.add(gk); TLS.keep = true; return tlRender(); }
    const tmo = e.target.closest("[data-tlmore]"); if (tmo) { TLS.more.add(+tmo.dataset.tlmore); TLS.keep = true; return tlRender(); }
    const b = e.target.closest("[data-tl]"); if (!b) return; const a = b.dataset.tl;
    if (a === "rep") return tlReport(); if (a === "xls") return tlXls(); if (a === "png") return window.tlgPng ? tlgPng() : null;
    TLS.keep = true;
    if (a === "open" || a === "close") { TLS.open = a === "open"; return tlRender(); } if (a === "back") { TLS.seed = TLS.hist.pop() || null; return tlRender(); }
    if (a === "adv") { TLS.adv = !TLS.adv; return tlRender(); } if (a === "exall") { tlExAll(); if (window.tlgExAll) tlgExAll(); return tlRender(); } if (a === "excl") { TLS.ex = new Set(); if (window.tlgClr) tlgClr(); return tlRender(); } if (a === "lim") { TLS.lim += 200; return tlRender(); } };
  box.onchange = (e) => { if (e.target.id === "tlFrom" || e.target.id === "tlTo") { TLS[e.target.id === "tlFrom" ? "from" : "to"] = e.target.value; TLS.keep = true; tlRender(); } };
  const ck = JSON.stringify(F.chain) + trMode(); if (TLC.ck !== null && TLC.ck !== ck && TLS.seed && !TLS.keep) { TLS.seed = null; TLS.hist = []; } TLC.ck = ck; TLS.keep = false;
  /* A3 รอบมินิมอล 6 ธ.ค. 69 (ผู้ใช้อนุมัติ): แถบใหญ่ "Timeline เส้นเงินเป็นทอด" → ปุ่มไอคอน #tlTg ในแถบเครื่องมือชาร์ต กดแล้วเปิด/ปิดที่เดิม (ห้ามกลับไปใช้แถบเต็มความกว้าง) */
  const tg = $("#tlTg"); if (tg) { tg.classList.toggle("on", !!TLS.open); tg.title = TLS.open ? "ปิด Timeline ไล่ก้อนเงิน" : "Timeline ไล่ก้อนเงิน";
    tg.onclick = () => { TLS.open = !TLS.open; TLS.keep = true; tlRender(); if (TLS.open) $("#tlBox").scrollIntoView({ behavior: "smooth", block: "start" }); }; }
  if (!TLS.open) { box.innerHTML = ""; return; }
  const sd = tlSeeds(), sc = tlColOf(sd), cA = gfA(sc);   // สีต้นสาย = สีกลุ่มของกล่อง/บัญชีต้นสาย
  const hdr = (tree) => `<div class="tlh"><h2>${IC("route")} Timeline ไล่ก้อนเงิน ${infoI("กดครั้งเดียว ไม่ต้องตั้งค่า : ต้นสายแต่ละรายการ = 1 ก้อน · รายการโอนออกถัดไปของบัญชีผู้รับนับให้ก้อนตามเวลาจนครบยอด · รายการที่ใหญ่กว่ายอดที่เหลือ นับเฉพาะส่วนที่เหลือของก้อน (ส่วนเกิน = เงินอื่นในบัญชี) แล้วไล่ต่อเฉพาะส่วนนั้น — ยอดปลายสายรวมเท่ายอดก้อน · ทุกก้อนใช้คิวเดียวกัน รายการออก 1 รายการไม่นับซ้ำ · ไม่เกิน " + TL_MAX + " ทอด · วิธีเดิม (เข้าก่อนออกก่อน เกินยอดได้ / ตามสัดส่วน / ช่วงเวลาหลังเงินเข้า) และมุมมองรายการ / รวมก้อน / ตามทอด / ปลายสาย อยู่ที่ปุ่ม ขั้นสูง · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน")}</h2>
    ${window.czRsB && (!tree || (sd && sd.camp && typeof CMP !== "undefined" && CMP.dir === "b")) ? czRsB("ibx") : ""}${tree ? ibx("more", "คลี่ทุกทอดของก้อนนี้", 'data-tl="exall"') + ibx("shrink", "ยุบทุกแถว", 'data-tl="excl"') + ibx("xls", "ส่งออก Excel ครบทุกรายการ ทุกก้อน", 'data-tl="xls"') : ""}${ibx("doc", tree && window.tlgReport && !sd.camp ? "รายงาน Word ของก้อนที่เลือก: ผัง + ตารางตามที่แสดง + ประเด็นการสอบสวน" : "รายงานสรุปเส้นเงิน (Word)", 'data-tl="rep"')}<button type="button" class="tlad${TLS.adv ? " on" : ""}" data-tl="adv" title="ขั้นสูง: วิธีไล่เดิม / มุมมองตาราง / ช่วงเวลาต้นสาย">${IC("set", 15)}<span>ขั้นสูง</span></button>${TLS.seed ? ibx("back", TLS.hist.length ? "ย้อนกลับ" : "กลับไปตามชาร์ต", 'data-tl="back"') : ""}${ibx("less", "ซ่อน", 'data-tl="close"')}</div>`;
  if (!sd || !sd.items.length) { box.innerHTML = `<div class="card tlc gf"${cA}>${hdr(false)}<p class="muted" style="margin:4px 0 0">กด ไล่ก้อนใหญ่ (แท็บหน้าหลัก) · กดแถวในตารางรายการ · หรือเลือกกล่อง ▼ ในชาร์ต</p></div>`; return; }
  const key = [sd.label, sd.items.length, sd.items.reduce((t, x) => t + x.amt, 0).toFixed(2), TLS.from, TLS.to, tlM(), trK(), F.dn ? ttgK() + "|lp" + (TLS.lp ?? 2) : ""].join("|");
  if (TLC.key !== key) { TLC.res = tlTrace(sd); TLC.key = key; }
  const T = TLC.res, treeOk = T.mode === "lot" || T.mode === "fifo", vw = TLS.v === "tree" && !treeOk ? "lst" : TLS.v, adv = tlAdvH(sd, vw, treeOk);
  const note = T.mode === "win" ? `${T.ov > 0.5 ? ` · ออกในช่วงมากกว่าที่รับ ${M(T.ov)}` : ""}${T.nw > 0.5 ? ` · ไม่ออกในช่วง ${M(T.nw)}` : ""}` : T.ov > 0.5 || T.sh > 0.5 || T.pr > 0.5 ? ` · เกิน ${M(T.ov || 0)} · ขาด ${M(T.sh || 0)}${T.pr > 0.5 ? ` · ยอดคงเหลือเดิม ${M(T.pr)}` : ""}` : "";
  const src = `<div class="tlsrc" style="--c:${sc}">${IC("flow", 15)} <b>ต้นสาย:</b> ${esc(T.label)} · ${TLS.m === "chart" ? trBtn(T.mode) : `<span class="muted">${esc(trLab(T.mode))}</span>`}${T.tg ? ` · <b>เฉพาะเส้นที่ถึง ${esc(T.tg)}</b>` : ""}${note}${T.cut ? ` <span class="badge r">ตัดที่ ${fmt0(T.cap || TL_CAP)} รายการ — ใช้ช่วงเวลาให้แคบลง</span>` : ""}</div>`;
  if (vw === "tree") { box.innerHTML = `<div class="card tlc gf"${cA}>${hdr(true)}${TLS.adv ? adv : ""}${sd.camp && window.campWarn ? campWarn() : ""}${(sd.camp && window.campSrc && campSrc()) || src}<div id="tlT">${tlTreeH(sd, T)}</div></div>`; if (window.tlgMount) tlgMount(sd, T); return; }
  const P = T.P, L = P.filter((p) => p.end), sumE = (rx) => L.filter((p) => rx.test(p.end)).reduce((t, p) => t + p.amt, 0);
  const last = P.reduce((m, p) => Math.max(m, p.t), T.t1 || 0), hopMax = P.reduce((m, p) => Math.max(m, p.hop), 0);
  const kp = [["ยอดต้นสาย", M(T.total), `${fmt0(T.n)} รายการ`, sc], ["ไล่ได้ลึกสุด", `${hopMax} ทอด`, `${fmt0(P.length)} รายการย่อย`], ["ระยะเวลาต้นสาย → สุดสาย", tlGap(last - (T.t1 || last)), T.t1 != null ? `${tlTh(tlIso(T.t1))} – ${tlTh(tlIso(last))}` : ""],
    ["ถอนเป็นเงินสด", M(sumE(/ถอนเงินสด/)), "", endCol("ถอนเงินสด")], ["ไปบัญชีที่ไม่มี statement", M(sumE(/ไม่มี statement/)), "", endCol("ไม่มี statement")], ["คงอยู่ / ขาด / หยุดไล่", M(sumE(/คงอยู่|ปนใน|หยุดไล่|บัญชีเดียวกัน/)), "", endCol("คงอยู่")]];
  box.innerHTML = `<div class="card tlc gf"${cA}>${hdr(false)}${adv}${src}
    <div class="tlk">${kp.map(([l, v, s, c]) => `<div style="--c:${c || "var(--navy)"}"><small>${l}</small><b>${v}</b>${s ? `<span>${s}</span>` : ""}</div>`).join("")}</div>
    <div id="tlX"></div></div>`;
  tlView(T);
}
/* ---------- Timeline ไล่ก้อนเงิน (ผู้ใช้เลือกภาพ 4 + "ก. เฉพาะส่วนของก้อน" 8 ธ.ค. 69) ----------
   กดครั้งเดียว ไม่ต้องตั้งค่า : ไล่ก้อนใหญ่ (แท็บหน้าหลัก ≥ 1 / 5 / 10 ล้าน) · แถวในตารางรายการ · ผู้บริจาค (ปุ่ม Timeline ในแถบผู้บริจาค)
   ตารางทีละทอด: ยอดรายการ / นับเป็นของก้อนนี้ / สะสม / สถานะ (ยังไม่ครบ · ครบพอดี · ครบที่รายการนี้ + ก่อนรายการเหลือ … เงินอื่น … · คงอยู่ในบัญชี)
   ทุกก้อนใช้คิวเดียวกันผ่าน runTrace — ห้ามไล่แยกก้อนอิสระ (รายการออกเดียวกันจะถูกนับซ้ำหลายก้อน) ; ห้ามเขียนชื่อบุคคลในส่วนนี้ */
const TL_MINS = [1e6, 5e6, 1e7], TL_ROWMAX = 2500;
const tlMinV = () => (TL_MINS.includes(+PREF.tlMin) ? +PREF.tlMin : 5e6);
const tlM = () => (TLS.m === "chart" ? trMode() : "lot");
function tlChunkSeed(min, base) {                                       // ก้อนจากบัญชีที่เลือก (ไม่ได้เลือก = บัญชีรับบริจาค) : ทุกรายการโอนออกตั้งแต่ min ในช่วงเวลาที่กรอง
  let A = base ? new Set(base.ais) : new Set(F.accs);
  if (!base && F.gx && F.gx.size) DB.accounts.forEach((a, i) => { if (F.gx.has(a.g) && !hidSkip(i)) A.add(i); });
  if (!A.size) { const g = DB.groups.findIndex((x) => x[0] === "t1"); DB.accounts.forEach((a, i) => { if (a.g === g && !hidSkip(i)) A.add(i); }); }
  if (!A.size && !base) { const s = startAi(); if (s >= 0 && !hidSkip(s)) A.add(s); else tierRoots().forEach((i) => A.add(i)); }   // บัญชีรับบริจาคถูกซ่อนทั้งหมด = บัญชีเริ่มต้นของคดี
  if (!A.size) return null;
  const t1 = base ? base.t1 : day2min(F.from || DB.lo), t2 = base ? base.t2 : day2min(F.to || DB.hi) + 1440, items = [];
  for (const ai of A) for (const i of txOfAcc(ai)) { const r = DB.tx[i]; if (IN_K.includes(r[2]) || r[3] < min || r[1] < t1 || r[1] >= t2) continue; items.push({ i, amt: r[3] }); }
  items.sort((x, y) => DB.tx[x.i][1] - DB.tx[y.i][1] || x.i - y.i);
  const nm = [...A].map((ai) => DB.accounts[ai].name || DB.accounts[ai].acc), who = nm.length > 2 ? `${nm.slice(0, 2).join(" / ")} +${nm.length - 2} บัญชี` : nm.join(" / ");
  return { label: `ก้อนตั้งแต่ ${M(min)} จาก ${who}`, items, chunks: 1, who, min, ais: [...A], t1, t2, col: accCol([...A][0]) };
}
function tlOpenSeed(sd, keepHist) { if (!keepHist) TLS.hist.push(TLS.seed); TLS.keep = true; TLS.seed = sd; TLS.v = "tree"; TLS.ck = 0; TLS.lim = 60; TLS.open = true; tlRender(); const b = $("#tlBox"); if (b && !keepHist) b.scrollIntoView({ behavior: "smooth", block: "start" }); }
function tlChunks(min, inPanel) {                                       // ปุ่ม ไล่ก้อนใหญ่ / ขนาดก้อน (ริบบอนแท็บหน้าหลัก + ในหน้า Timeline)
  if (min) { PREF.tlMin = min; if (typeof savePref === "function") savePref(); }
  document.querySelectorAll(".i2r [data-tlmin]").forEach((b) => b.classList.toggle("on", +b.dataset.tlmin === tlMinV()));
  const keep = inPanel && TLS.seed && TLS.seed.chunks; let sd = tlChunkSeed(tlMinV(), keep ? TLS.seed : null);
  if (sd && !sd.items.length && !min) {                                   // ไม่มีก้อนถึงเกณฑ์ที่จำไว้ -> ลดเกณฑ์ลงเองจนพบ (ไม่เปลี่ยนค่าที่จำ) แล้วบอกผู้ใช้
    for (const m2 of [5e6, 1e6, 5e5, 1e5, 5e4, 1e4]) { if (m2 >= tlMinV()) continue; const s2 = tlChunkSeed(m2, keep ? TLS.seed : null);
      if (s2 && s2.items.length) { toast(`ไม่มีรายการโอนออกตั้งแต่ ${M(sd.min)} — แสดงก้อนตั้งแต่ ${M(m2)} แทน`); sd = s2; break; } } }
  if (!sd) return toast("ไม่พบบัญชีที่มี statement ให้ไล่");
  if (!sd.items.length) return toast(`ไม่พบรายการโอนออกตั้งแต่ ${M(sd.min)} ของ ${sd.who} ในช่วงเวลาที่กรอง`);
  tlOpenSeed(sd, keep);
}
const tlCat = (p) => {                                                  // ปลายสาย -> [คีย์, ป้าย, สี]
  const e = p.end || "";
  if (p.i >= 0 && /ถอนเงินสด/.test(e)) return ["cash", "ถอนเงินสด", endCol("ถอนเงินสด")];
  if (p.i < 0) return p.mix ? ["mix", "หยุดไล่ (รายการใหญ่กว่ายอดที่เหลือ)", flowInfo0("mix").col] : ["rem", "คงอยู่ในบัญชี", flowInfo0("rem").col];
  if (/หยุดไล่/.test(e)) return ["stop", `หยุดไล่ (ครบ ${TL_MAX} ทอด)`, "#90A4AE"];
  if (/บัญชีเดียวกัน/.test(e)) return ["self", "โอนภายในบัญชีเดียวกัน", "#B0BEC5"];
  if (e === TR_NCV) return ["ncv", "statement ไม่ครอบคลุมช่วงนี้ (ต้องขอเพิ่ม)", "#FFB74D"];
  const g = DB.cps[p.ci][3]; return ["g" + g, DB.groups[g][1].split(" (")[0], DB.groups[g][2]];
};
const tlAN = (ai) => { const a = DB.accounts[ai]; return [a.name || a.acc, `${a.bank} ${a.acc}`, accCol(ai)]; };
const tlCN = (ci) => { const c = DB.cps[ci]; return [cpN(ci) || DB.groups[c[3]][1].split(" (")[0], c[0] ? `${c[2] || ""} ${c[0]}`.trim() : "", cpCol(ci)]; };
const tlDst = (p) => (p.i < 0 ? [p.mix ? "หยุดไล่ — รายการใหญ่กว่ายอดที่เหลือ" : "คงอยู่ในบัญชี", p.mix ? "" : "ไม่พบรายการโอนออกจนสิ้นข้อมูล", flowInfo0(p.mix ? "mix" : "rem").col] : p.to >= 0 ? tlAN(p.to) : tlCN(p.ci));
const tlBx = (d) => `<span class="tlbx" style="--c:${d[2]}"><b>${esc(d[0])}</b>${d[1] ? `<small>${esc(d[1])}</small>` : ""}${window.susTag && d[1] ? susTag(d[1], d[0]) : ""}</span>`;
const tlEnds = (o) => [...o.m.values()].sort((a, b) => b[0] - a[0]);   // [ยอด, ป้าย, สี]
const tlBar = (E, tot, big) => `<span class="tleb${big ? " big" : ""}">${E.map(([v, l, c]) => `<i style="width:${Math.max(0, v / (tot || 1) * 100).toFixed(2)}%;background:${c}" title="${esc(l)} ${fmt(v)} บาท"></i>`).join("")}</span>`;
const tlLeg = (E, tot) => { const top = E.slice(0, 6), rest = E.slice(6).reduce((t, x) => t + x[0], 0), sm = E.reduce((t, x) => t + x[0], 0);
  return `<span class="tllg">${top.map(([v, l, c]) => `<span><i style="background:${c}"></i>${esc(l)} <b>${M(v)}</b></span>`).join("")}${rest > 0.005 ? `<span><i style="background:#CFD8DC"></i>อื่น ๆ <b>${M(rest)}</b></span>` : ""}<span class="tlsum">รวม <b>${M(sm)}</b>${Math.abs(sm - tot) < 1 ? " = ยอดก้อน" : ` (ยอดก้อน ${M(tot)})`}</span></span>`; };
function tlTreeOf(T) {                                                  // ก้อน -> แถวที่ใช้ก้อน (เรียงตามเวลา ; คงอยู่ในบัญชีไว้ท้าย) + ต้นสายรายก้อน + ปลายสายรายก้อน (จำไว้ใน T)
  if (T._tr) return T._tr;
  const kids = new Map(), roots = (T.items || []).map(() => ({}));
  for (const p of T.P) { if (p.lt >= 0) { let a = kids.get(p.lt); if (!a) kids.set(p.lt, (a = [])); a.push(p); } else if (p.lt === -1 && roots[p.sk] && !roots[p.sk].row) roots[p.sk].row = p; }
  for (const L of T.lots || []) if (L.par === -1 && roots[L.sk] && roots[L.sk].lot == null) roots[L.sk].lot = L.k;
  for (const r of roots) if (r.row && r.row.nl != null && !r.row.end) r.lot = r.row.nl;
  const rk = (p) => (p.i < 0 && !p.mix ? 1 : 0);
  for (const a of kids.values()) a.sort((x, y) => rk(x) - rk(y) || x.t - y.t || x.id - y.id);
  const memo = new Map(), addC = (o, k, v, l, c) => { const x = o.m.get(k); if (x) x[0] += v; else o.m.set(k, [v, l, c]); };
  const lotE = (k) => { let o = memo.get(k); if (o) return o; o = { m: new Map(), n: 0, h: 0, t: 0 }; memo.set(k, o); for (const p of kids.get(k) || []) addR(o, p); return o; };
  const addR = (o, p) => { o.n++; o.t = Math.max(o.t, p.t); o.h = Math.max(o.h, p.hop);
    if (p.nl != null && !p.end) { const s = lotE(p.nl); for (const [k, v] of s.m) addC(o, k, v[0], v[1], v[2]); o.n += s.n; o.h = Math.max(o.h, s.h); o.t = Math.max(o.t, s.t); }
    else { const c = tlCat(p); addC(o, c[0], p.amt, c[1], c[2]); } };
  const rmemo = new Map(), rootE = (k) => { let o = rmemo.get(k); if (o) return o; const r = roots[k] || {}; o = { m: new Map(), n: 0, h: 0, t: 0 };
    if (r.row) addR(o, r.row); else if (r.lot != null) { const s = lotE(r.lot); for (const [kk, v] of s.m) o.m.set(kk, v.slice()); o.n = s.n; o.h = s.h; o.t = s.t; }
    rmemo.set(k, o); return o; };
  return (T._tr = { kids, roots, lotE, rootE });
}
function tlSeedDs(sd, T, k) {                                           // ต้นสายก้อนที่ k : เวลา / จาก / ไปที่ / ยอด
  const x = T.items[k], R = tlTreeOf(T).roots[k] || {};
  if (x.i != null) { const r = DB.tx[x.i]; return { t: r[1], ti: x.i, a: tlAN(r[0]), b: R.row ? tlDst(R.row) : tlCN(cpOf(x.i)), amt: x.amt }; }
  if (sd && sd.camp && window.campSeedA) return { t: x.t, ti: -1, a: campSeedA(x), b: tlAN(x.ai), amt: x.amt };   // ช่วงเปิดรับบริจาค (camp.js)
  if (x.src) return { t: x.t, ti: -1, a: [x.src[0], x.src[1], sd && sd.donor ? "#F9A825" : x.src[2]], b: tlAN(x.ai), amt: x.amt };   // ชื่อ + ธนาคาร + เลขบัญชีผู้โอน / ผู้บริจาค
  return { t: x.t, ti: -1, a: [sd && sd.donor ? "เงินบริจาค" : "เงินเข้า", sd && sd.donor ? String(sd.label || "").split(" — ")[0] : "", sd && sd.donor ? "#F9A825" : "#90A4AE"], b: tlAN(x.ai), amt: x.amt };
}
function tlSegs(rows, L) {                                              // แถวของก้อน -> สถานะ + สะสม + รวมแถวติดกัน (รายการย่อยต่ำกว่า 1 แสน / ไปบัญชีเดียวกัน)
  const B = L.bud, out = []; let cum = 0;
  for (const p of rows) {
    cum = Math.round((cum + p.amt) * 100) / 100;
    const st = p.i < 0 ? (p.mix ? "mix" : "rem") : p.ov > 0.005 ? "ov" : cum >= B - 0.005 ? (p.amt < p.full - 0.005 ? "part" : "fit") : "no";
    const r = { p, cum, st }, small = st === "no" && p.nl == null && p.amt < 1e5, dk = p.i < 0 ? "" : p.to >= 0 ? "a" + p.to : "c" + p.ci, z = out[out.length - 1];
    if (small && z && z.k === "small") { z.r.push(r); continue; }
    if (!small && st === "no" && dk && z && z.k === "same" && z.dk === dk) { z.r.push(r); continue; }
    out.push({ k: small ? "small" : st === "no" && dk ? "same" : "one", dk, r: [r] });
  }
  return out;
}
const TL_ST = { no: "ยังไม่ครบ", fit: "ครบพอดี", part: "ครบที่รายการนี้", rem: "คงอยู่ในบัญชี", ov: "เกินยอด", mix: "หยุดไล่ (รายการใหญ่กว่ายอดที่เหลือ)" };
function tlRowsH(T, k, d, ctx) {                                        // แถวตารางทีละทอดของก้อน k (ระดับ d) ; ctx.n = จำนวนแถวที่วาดแล้ว (กันหน้าเว็บค้าง)
  const TR = tlTreeOf(T), L = T.lots[k], rows = TR.kids.get(k) || [], segs = tlSegs(rows, L), lim = TLS.more.has(k) ? Infinity : 300;
  const st = (r) => { const p = r.p;
    return r.st === "part" ? `<span class="tlst part">✓ ครบที่รายการนี้</span><small>ก่อนรายการเหลือ ${fmt(p.amt)} · เงินอื่น ${fmt(p.full - p.amt)}</small>`
      : r.st === "fit" ? `<span class="tlst fit">✓ ครบพอดี</span>` : r.st === "rem" ? `<span class="tlst rem">คงอยู่ในบัญชี</span>`
      : r.st === "ov" ? `<span class="tlst ov">เกินยอด</span><small>เกิน ${fmt(p.ov)}</small>` : r.st === "mix" ? `<span class="tlst mix">หยุดไล่</span><small>รายการ ${fmt(p.full)} ใหญ่กว่ายอดที่เหลือ</small>` : `<span class="tlst">ยังไม่ครบ</span>`; };
  const cumH = (r) => `<span class="tlcb"><i style="width:${Math.min(100, (r.cum / (L.bud || 1)) * 100).toFixed(1)}%"></i></span><small>${M(r.cum)} / ${M(L.bud)}</small>`;
  const sub = (p) => { if (p.i < 0) return "";
    if (p.nl != null && !p.end) { const E = tlEnds(TR.lotE(p.nl)); return E.length ? `→ ${E.slice(0, 2).map(([v, l]) => `${esc(l)} ${M(v)}`).join(" · ")}${E.length > 2 ? ` · อื่น ๆ ${M(E.slice(2).reduce((t, x) => t + x[0], 0))}` : ""}` : ""; }
    return /ถอนเงินสด/.test(p.end) ? "ถอนเงินสด" : /ไม่มี statement/.test(p.end) ? "ยังไม่มี statement" : esc(p.end); };
  const tr = (cls) => `${cls ? ` class="${cls}"` : ""}${d ? ` style="--d:${d};--lc:${accCol(L.ai)}"` : ""}`;
  const tm = (t, i) => `${tlTh(tlIso(t, i))}<small>${tlGap(t - L.t)}</small>`;
  const one = (r, inner) => { const p = r.p, D = tlDst(p), can = p.nl != null && !p.end && (TR.kids.get(p.nl) || []).length > 0, on = can && TLS.ex.has(p.id), sb = sub(p); ctx.n++;
    let h = `<tr${tr([r.st === "part" || r.st === "ov" ? r.st : "", inner ? "in" : ""].filter(Boolean).join(" "))}><td>${p.i < 0 && !p.mix ? "—" : tm(p.t, p.i)}</td>
      <td>${gTag(D[2], D[0])}${window.susRow ? susRow(p) : ""}<small>${esc(D[1])}${D[1] && sb ? " · " : ""}${sb}</small></td><td class="n">${p.i >= 0 || p.mix ? fmt(p.full) : ""}</td><td class="n">${r.st === "part" ? `<b>${fmt(p.amt)}</b>` : fmt(p.amt)}</td><td class="tlcc">${cumH(r)}</td><td>${st(r)}</td>
      <td>${can ? `<button type="button" class="tlgo${on ? " on" : ""}" data-tlx="${p.id}">${on ? "▾" : "▸"} ไปต่อ</button>` : p.i >= 0 ? `<span class="tlend">จบ</span>` : ""}</td></tr>`;
    if (on && ctx.n < TL_ROWMAX) { const L2 = T.lots[p.nl], A2 = tlAN(L2.ai);
      h += `<tr class="sub" style="--d:${d + 1};--lc:${A2[2]}"><td colspan="7"><b>ทอด ${L2.hop}</b> ${esc(A2[0])} <span class="muted">${esc(A2[1])}</span> ใช้ ${fmt(L2.bud)} บาท ไปที่ไหน</td></tr>` + tlRowsH(T, p.nl, d + 1, ctx); }
    return h; };
  let h = "", shown = 0;
  for (const s of segs) {
    if (shown >= lim || ctx.n >= TL_ROWMAX) { h += `<tr${tr("more")}><td colspan="7">${ctx.n >= TL_ROWMAX ? `แสดงแล้ว ${fmt0(TL_ROWMAX)} แถว — ยุบบางแถว หรือส่งออก Excel เพื่อดูครบทุกรายการ` : `<button type="button" class="tlgo" data-tlmore="${k}">แสดงอีก ${fmt0(segs.length - shown)} แถว</button>`}</td></tr>`; break; }
    shown++;
    if (s.r.length === 1) { h += one(s.r[0]); continue; }
    const gk = "g" + s.r[0].p.id, open = TLS.ex.has(gk) || s.r.some((r) => TLS.ex.has(r.p.id)), z = s.r[s.r.length - 1], a = s.r[0].p; ctx.n++;
    const sF = s.r.reduce((t, r) => t + r.p.full, 0), sA = s.r.reduce((t, r) => t + r.p.amt, 0), i1 = min2iso(a.t), i2 = min2iso(z.p.t);
    const nm = s.k === "small" ? [...new Set(s.r.map((r) => tlDst(r.p)[0]))] : [], D = s.k === "small" ? null : tlDst(a);
    h += `<tr${tr("grp")}><td>${tlTh(tlIso(a.t))} – ${i1.slice(0, 10) === i2.slice(0, 10) ? i2.slice(11, 16) : tlTh(tlIso(z.p.t))}<small>${tlGap(a.t - L.t)}</small></td>
      <td>${s.k === "small" ? `<b>รายการย่อย ${fmt0(s.r.length)} รายการ</b><small>${esc(nm.slice(0, 2).join(" · "))}${nm.length > 2 ? ` +${nm.length - 2}` : ""} · ต่ำกว่า 1 แสนต่อรายการ</small>` : `${gTag(D[2], D[0])}${window.susRow ? susRow(a) : ""}<small>${esc(D[1])}${D[1] ? " · " : ""}${fmt0(s.r.length)} รายการ</small>`}</td>
      <td class="n">${fmt(sF)}</td><td class="n">${fmt(sA)}</td><td class="tlcc">${cumH(z)}</td><td>${st(z)}</td><td><button type="button" class="tlgo${open ? " on" : ""}" data-tlg="${gk}" data-tlgr="${s.r.map((r) => r.p.id).join(",")}">${open ? "▾" : "▸"} ${fmt0(s.r.length)} รายการ</button></td></tr>`;
    if (open) for (const r of s.r) h += one(r, true);
  }
  return h;
}
function tlExAll() {                                                    // คลี่ทุกทอดของก้อนที่เลือก (ไม่เกิน TL_ROWMAX แถว)
  const T = TLC.res; if (!T) return; const TR = tlTreeOf(T), R = TR.roots[TLS.ck] || {}; let c = 0;
  const walk = (k) => { for (const p of TR.kids.get(k) || []) if (p.nl != null && !p.end && c < TL_ROWMAX) { TLS.ex.add(p.id); c++; walk(p.nl); } };
  if (R.lot != null) walk(R.lot);
}
const tlAdvH = (sd, vw, ok) => `<div class="tladv">
    <div><small>วิธีไล่</small><span class="seg">${[["lot", "ไล่ก้อนเงิน · เฉพาะส่วนของก้อน (ค่าเริ่มต้น)"], ["chart", "ตามวิธีที่ตั้งในชาร์ต"]].map(([k, l]) => `<button type="button" data-tlm="${k}" class="${TLS.m === k ? "on" : ""}">${l}</button>`).join("")}</span>${TLS.m === "chart" ? trBtn(trMode()) : ""}</div>
    <div><small>มุมมองตาราง</small><span class="seg">${TLV.map(([k, l]) => `<button type="button" data-tlv="${k}" class="${vw === k ? "on" : ""}${k === "tree" && !ok ? " dis" : ""}">${l}</button>`).join("")}</span></div>
    ${sd.items.length > 1 ? `<div><small>ช่วงต้นสาย</small><label class="tlt">เริ่ม <input type="datetime-local" id="tlFrom" value="${TLS.from}"></label><label class="tlt">ถึง <input type="datetime-local" id="tlTo" value="${TLS.to}"></label></div>` : ""}</div>`;
function tlTreeH(sd, T) {                                               // ซ้าย = ก้อนทั้งหมด (ถ้ามีมากกว่า 1) / ขวา = ก้อนที่เลือก : ไปจบที่ใด + ตารางทีละทอด
  if (sd.camp && window.campTreeH) return campTreeH(sd, T);             // ไล่ก้อนเงินตามช่วงเปิดรับบริจาค (camp.js ; ผู้ใช้เลือกภาพ 7 "แบบ ก + ข" 8 ธ.ค. 69)
  const TR = tlTreeOf(T), n = T.items.length; if (TLS.ck >= n) TLS.ck = 0;
  const sig = TLC.key + "#" + TLS.ck;
  if (TLS.exk !== sig) { TLS.exk = sig; TLS.ex = new Set(); TLS.more = new Set(); let k = (TR.roots[TLS.ck] || {}).lot, g = 0;   // คลี่อัตโนมัติ : แถวที่ยอดมากที่สุดของแต่ละทอด จนสุดสาย
    while (k != null && g++ <= TL_MAX) { const rs = (TR.kids.get(k) || []).filter((p) => p.nl != null && !p.end && (TR.kids.get(p.nl) || []).length); if (!rs.length) break; const b = rs.reduce((m, p) => (p.amt > m.amt ? p : m)); TLS.ex.add(b.id); k = b.nl; }
    if (typeof hpLots === "function") { const up = (lk, d) => { for (const p of TR.kids.get(lk) || []) if (p.nl != null && !p.end && d < TL_MAX && hpLots(TR, [p.nl])) { TLS.ex.add(p.id); up(p.nl, d + 1); } }; const l0 = (TR.roots[TLS.ck] || {}).lot; if (l0 != null && hpLots(TR, [l0])) up(l0, 1); } }   // สายที่เงินไปถึงการดูแลผู้ป่วย = คลี่ไว้เลย
  const k = TLS.ck, S0 = tlSeedDs(sd, T, k), R0 = TR.roots[k] || {}, E0 = TR.rootE(k), EL = tlEnds(E0);
  let left = "";
  if (n > 1) {
    const A = new Map(); let tot = 0;
    for (let j = 0; j < n; j++) { tot += T.items[j].amt; for (const [kk, v] of TR.rootE(j).m) { const x = A.get(kk); if (x) x[0] += v[0]; else A.set(kk, v.slice()); } }
    const EA = [...A.values()].sort((a, b) => b[0] - a[0]);
    const card = (j) => { const S = tlSeedDs(sd, T, j), o = TR.rootE(j), E = tlEnds(o), top = E[0];
      return `<button type="button" class="tlcd${j === k ? " on" : ""}" data-tlc="${j}" style="--c:${S.a[2]}"><span class="r1"><span>${tlTh(tlIso(S.t, S.ti))}</span><span>${M(S.amt)}</span></span><span class="r2">→ ${esc(S.b[0])}${((z) => (z ? ` ${hpIc(z, 15)}` : ""))(typeof hpLots === "function" && TR.roots[j] && TR.roots[j].lot != null ? hpLots(TR, [TR.roots[j].lot]) : "")}</span>${tlBar(E, S.amt)}<span class="r3">${top ? `${esc(top[1])} ${M(top[0])} (${Math.round((top[0] / (S.amt || 1)) * 100)}%)` : "ไม่ถึงปลายทางที่เลือก"}${o.h ? ` · ${o.h} ทอด` : ""}</span></button>`; };
    const cards = []; for (let j = 0; j < Math.min(n, TLS.lim); j++) cards.push(card(j));
    if (k >= TLS.lim) cards.unshift(card(k));
    left = `<div class="tlcl"><div class="tlclh"><b>${sd.chunks ? `ก้อนจาก ${esc(sd.who)}` : sd.donor ? "เงินบริจาคแต่ละครั้ง" : "ต้นสายแต่ละรายการ"}</b><span>${fmt0(n)} ก้อน · ${M(tot)}</span>
      ${sd.chunks ? `<span class="seg">${TL_MINS.map((v) => `<button type="button" data-tlmin="${v}" class="${sd.min === v ? "on" : ""}">≥ ${v / 1e6} ล้าน</button>`).join("")}</span>` : ""}
      <span class="tlall">ทุกก้อนรวม ไปจบที่ ${infoI("ทุกก้อนใช้คิวเดียวกัน — รายการโอนออก 1 รายการนับให้ก้อนที่เข้ามาก่อนตามเวลา ไม่นับซ้ำหลายก้อน · กดการ์ด = ดูก้อนนั้น")}</span>${tlBar(EA, tot)}</div>
      ${cards.join("")}${n > TLS.lim ? `<button type="button" class="tlgo tlmore" data-tl="lim">แสดงอีก ${fmt0(n - TLS.lim)} ก้อน</button>` : ""}</div>`;
  }
  const gOn = R0.lot != null && TLS.tv !== "t" && !!window.tlGraphH;   // ผัง (ค่าเริ่มต้น) ⇄ ตาราง — ผู้ใช้เลือกภาพ 6 "ข. สลับ ผัง ⇄ ตาราง" 8 ธ.ค. 69
  const xOn = R0.lot != null && TLS.tv === "t" && !!window.tlgMount && !!window.tlGraphH;   // ตารางธีมกลาง (tlgraph.js ; ผู้ใช้สั่ง 10 ธ.ค. 69)
  const tvH = R0.lot != null && window.tlGraphH ? `<span class="tltvw">${window.tlgPng ? `<button type="button" class="chip tgpng" data-tl="png" title="ส่งออกผังเป็นภาพ PNG (ตามที่คลี่อยู่)">${IC("img", 13)} ภาพ PNG</button>` : ""}<span class="seg tltv">${[["g", "flow", "ผัง"], ["t", "list", "ตาราง"]].map(([v, ic, l]) => `<button type="button" data-tltv="${v}" class="${(v === "t") === (TLS.tv === "t") ? "on" : ""}">${IC(ic, 13)}${l}</button>`).join("")}</span></span>` : "";
  const body = gOn ? tlGraphH(sd, T, k) : xOn ? `<div id="tlTb" class="tgtb"></div>` : R0.lot != null ? (() => { const L = T.lots[R0.lot], A = tlAN(L.ai), ctx = { n: 0 };
      return `<div class="tlhop"><b>ทอด ${L.hop}</b>${esc(A[0])} ใช้เงินก้อน ${fmt(L.bud)} บาท ไปที่ไหน — เรียงตามเวลา จนครบยอด</div>
      <div class="tlleg"><span><span class="tlst">ยังไม่ครบ</span> สะสมยังไม่ถึงยอดก้อน</span><span><span class="tlst fit">✓ ครบพอดี</span></span><span><span class="tlst part">✓ ครบที่รายการนี้</span> รายการใหญ่กว่ายอดที่เหลือ — นับเฉพาะส่วนที่เหลือ ส่วนเกิน = เงินอื่นในบัญชี</span><span><span class="tlst rem">คงอยู่ในบัญชี</span> ไม่มีรายการโอนออกจนสิ้นข้อมูล</span></div>
      <div class="tblwrap tlw2" data-noxbar="1"><table class="tlt2"><thead><tr><th data-xs="1">เวลา <small>(ห่างจากเงินเข้า)</small></th><th>ไปที่</th><th class="n">ยอดรายการ</th><th class="n">นับเป็นของก้อนนี้</th><th>สะสม</th><th>สถานะ</th><th></th></tr></thead><tbody>${tlRowsH(T, R0.lot, 0, ctx)}</tbody></table></div>`; })()
    : `<p class="tlend1">${R0.row ? `ก้อนนี้จบที่ทอด ${R0.row.hop}: <b>${esc(tlDst(R0.row)[0])}</b> — ${esc(R0.row.end || "")}` : "ก้อนนี้ไม่ถึงปลายทางที่เลือก"}</p>`;
  const right = `<div class="tlsd${gOn ? " g" : xOn ? " g x" : ""}">
    <div class="tlsdh"><small class="muted">${n > 1 ? `ก้อนที่ ${fmt0(k + 1)}/${fmt0(n)} · ` : ""}${tlTh(tlIso(S0.t, S0.ti))}</small>${tlBx(S0.a)}<span class="tlar">→</span>${tlBx(S0.b)}<span class="tlamt">${fmt(S0.amt)}</span>${vPill("ไล่ได้", `${E0.h} ทอด`, "mu")}${vPill("รายการ", fmt0(E0.n), "mu")}${(() => { const L0 = R0.lot != null ? T.lots[R0.lot] : null; return L0 && L0.pv ? vPill("เงินเดิมในบัญชีก่อนเงินเข้า", `${fmt(L0.pv)} บาท`, "o", "นับเงินเดิมในบัญชีก่อนเงินเข้า: รายการโอนออกหลังเงินเข้าใช้เงินเดิมก่อนจนหมด แล้วจึงนับเป็นของก้อนนี้ (ไล่ตามลำดับเวลา — ข้อสันนิษฐาน ไม่ใช่การระบุตัวเงิน)") : ""; })()}</div>
    ${F.dn && T.mode === "lot" ? `<div class="tllp"><small class="muted">เงินเดิมในบัญชี</small><span class="seg">${[[0, "ไม่นับ"], [1, "บัญชีที่รับบริจาค"], [2, "ทุกทอด + เงินที่เข้าระหว่างทาง"]].map(([v, l]) => `<button type="button" data-tllp="${v}" class="${(TLS.lp ?? 2) === v ? "on" : ""}" title="${v === 2 ? "ทุกบัญชีที่มี statement ที่เงินไปถึง : ยอดคงเหลือก่อนเงินเข้า + เงินที่รับจากที่อื่นระหว่างที่ก้อนยังค้าง ใช้ก่อนตามลำดับเวลา (ไม่ใช้กับบัญชีรับบริจาค)" : v === 1 ? "นับยอดคงเหลือเดิมเฉพาะบัญชีบุคคลที่รับเงินบริจาค (ทอดแรก)" : "ไม่นับเงินที่มีอยู่ในบัญชี — รายการโอนออกถัดไปนับเป็นของก้อนทันที"}">${l}</button>`).join("")}</span></div>` : ""}
    <div class="tlsdl"><b>ก้อนนี้ไปจบที่</b>${E0.t ? ` <span class="muted">ช่วงเวลา ${tlTh(tlIso(S0.t))} – ${tlTh(tlIso(E0.t))}</span>` : ""}${tvH}</div>${tlBar(EL, S0.amt, 1)}${tlLeg(EL, S0.amt)}
    ${body}
    <p class="tlnote">ทุกแถวที่ไปบัญชีที่มี statement มีปุ่ม ▸ ไปต่อ (ระบบคลี่แถวที่ยอดมากที่สุดของแต่ละทอดให้แล้ว) · ใต้ชื่อบอกว่าเงินส่วนนั้นไปจบที่ใด · แถวติดกันที่ไปบัญชีเดียวกัน และรายการย่อยต่ำกว่า 1 แสน รวมเป็นแถวเดียว (กดดูรายครั้ง) · Excel ส่งออกครบทุกรายการ ทุกก้อน · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน</p></div>`;
  return `<div class="tlw${n > 1 ? "" : " one"}">${left}${right}</div>`;
}
function tlXls() {                                                      // Excel ครบทุกรายการ ทุกก้อน (ทีละทอด + ปลายสายรายก้อน + วิธีไล่)
  const T = TLC.res, sd = tlSeeds(); if (!T) return;
  if (!(T.mode === "lot" || T.mode === "fifo")) return toast("ส่งออก Excel ทีละทอดใช้กับวิธีไล่ก้อนเงิน หรือเข้าก่อนออกก่อน — ใช้ Excel ในตารางมุมมองอื่นแทน");
  const TR = tlTreeOf(T), H = ["ก้อนที่", "วันเวลาต้นสาย", "ต้นสาย (จาก)", "ต้นสาย (ไปที่)", "ยอดก้อน (บาท)", "ทอด", "ระดับ", "วันเวลา", "ห่างจากเงินเข้าก้อน", "จากบัญชี", "ไปที่", "เลขบัญชี / ธนาคารปลายทาง", "ยอดรายการ (บาท)", "นับเป็นของก้อนนี้ (บาท)", "สะสมในก้อน (บาท)", "ยอดก้อนในบัญชีนี้ (บาท)", "สถานะ", "เงินอื่นในรายการ (บาท)", "ปลายทาง"];
  const rows = [H], sum = [["ก้อนที่", "วันเวลาต้นสาย", "ต้นสาย (จาก)", "ต้นสาย (ไปที่)", "ยอดก้อน (บาท)", "ปลายสาย", "ยอด (บาท)", "ร้อยละของก้อน"]], nm = (d) => `${d[0]}${d[1] ? " " + d[1] : ""}`;
  T.items.forEach((x, k) => { const S = tlSeedDs(sd, T, k), R = TR.roots[k] || {}, h0 = [k + 1, tlIso(S.t, S.ti), nm(S.a), nm(S.b), S.amt];
    if (R.row) { const p = R.row, D = tlDst(p); rows.push([...h0, p.hop, 0, tlIso(p.t, p.i), "", tlAcc(p.from), D[0], D[1], p.full, p.amt, "", "", "ต้นสาย", "", p.end || "ไล่ต่อ"]); }
    const walk = (lk, dd) => { const L = T.lots[lk]; for (const s of tlSegs(TR.kids.get(lk) || [], L)) for (const r of s.r) { const p = r.p, D = tlDst(p), real = p.i >= 0 || p.mix;
      rows.push([...h0, p.hop, dd, real ? tlIso(p.t, p.i) : "", p.i >= 0 ? tlGap(p.t - L.t) : "", tlAcc(p.from), D[0], D[1], real ? p.full : "", p.amt, r.cum, L.bud, TL_ST[r.st], r.st === "part" ? Math.round((p.full - p.amt) * 100) / 100 : "", p.end || "ไล่ต่อ"]);
      if (p.nl != null && !p.end) walk(p.nl, dd + 1); } };
    if (R.lot != null) walk(R.lot, 1);
    for (const [v, l] of tlEnds(TR.rootE(k))) sum.push([k + 1, tlIso(S.t, S.ti), nm(S.a), nm(S.b), S.amt, l, Math.round(v * 100) / 100, Math.round((v / (S.amt || 1)) * 10000) / 100]); });
  const note = [["หัวข้อ", "รายละเอียด"], ["ต้นสาย", T.label], ["วิธีไล่", trLab(T.mode)], ["จำนวนก้อน", T.items.length], ["หลักการ", "ต้นสายแต่ละรายการ = 1 ก้อน · รายการโอนออกถัดไปของบัญชีผู้รับนับให้ก้อนตามเวลาจนครบยอดก้อน · รายการที่ใหญ่กว่ายอดที่เหลือ นับเฉพาะส่วนที่เหลือของก้อน ส่วนที่เหลือของรายการ = เงินอื่นในบัญชี · ไล่ต่อเฉพาะส่วนที่นับ · ทุกก้อนใช้คิวเดียวกัน (รายการออก 1 รายการไม่นับซ้ำหลายก้อน)"],
    ["ข้อจำกัด", `ไล่ไม่เกิน ${TL_MAX} ทอด · เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ต้องตรวจทานกับ statement ก่อนอ้างอิง`], ["ข้อมูล statement ณ", dTh(DB.made)]];
  if (T.cut) note.push(["หมายเหตุ", `ตัดที่ ${TL_CAP} รายการ — ใช้ช่วงเวลาต้นสายให้แคบลงเพื่อให้ครบ`]);
  download2(tlFile("ทีละทอด ครบทุกรายการ", "xlsx"), xlsxBook([{ name: "ไล่ก้อนเงินทีละทอด", rows, widths: [7, 18, 30, 30, 15, 6, 6, 18, 14, 34, 32, 22, 15, 15, 15, 15, 16, 15, 30] }, { name: "ปลายสายรายก้อน", rows: sum, widths: [7, 18, 30, 30, 15, 30, 15, 10] }, { name: "วิธีไล่", rows: note, widths: [18, 120] }]));
}
function tlAgg(T) {
  const G = new Map(), H = new Map(), E = new Map();
  for (const p of T.P) {
    const gk = `${p.hop}|${p.from}|${p.i < 0 ? (p.mix ? "mix" : "rem") : p.to >= 0 ? "a" + p.to : "c" + p.ci}`;
    let g = G.get(gk); if (!g) G.set(gk, (g = { hop: p.hop, from: tlAcc(p.from), to: tlTo(p), fc: accCol(p.from), tc: tlToC(p), n: 0, amt: 0, t1: p.t, t2: p.t, end: p.end || "ไล่ต่อ" })); g.n++; g.amt += p.amt; g.t1 = Math.min(g.t1, p.t); g.t2 = Math.max(g.t2, p.t);
    let h = H.get(p.hop); if (!h) H.set(p.hop, (h = { hop: p.hop, n: 0, amt: 0, fwd: 0, cash: 0, nst: 0, rem: 0, oth: 0, t1: p.t, t2: p.t, acc: new Set() })); h.n++; h.amt += p.amt; h.acc.add(p.from); h.t1 = Math.min(h.t1, p.t); h.t2 = Math.max(h.t2, p.t);
    if (!p.end) h.fwd += p.amt; else if (/ถอนเงินสด/.test(p.end)) h.cash += p.amt; else if (/ไม่มี statement/.test(p.end)) h.nst += p.amt; else if (/คงอยู่/.test(p.end)) h.rem += p.amt; else h.oth += p.amt;
    if (p.end) { const ek = `${p.end}|${p.i < 0 ? "a" + p.from : "c" + p.ci}`; let e = E.get(ek); if (!e) E.set(ek, (e = { end: p.end, to: p.i < 0 ? tlAcc(p.from) : tlCp(p.ci), tc: p.i < 0 ? accCol(p.from) : cpCol(p.ci), n: 0, amt: 0, h1: p.hop, h2: p.hop, t1: p.t, t2: p.t })); e.n++; e.amt += p.amt; e.h1 = Math.min(e.h1, p.hop); e.h2 = Math.max(e.h2, p.hop); e.t1 = Math.min(e.t1, p.t); e.t2 = Math.max(e.t2, p.t); }
  }
  return { G: [...G.values()], H: [...H.values()].sort((a, b) => a.hop - b.hop), E: [...E.values()] };
}
function tlView(T) {
  const host = $("#tlX"), A = tlAgg(T), money = (k) => (r) => fmt(r[k]), tt = (k) => (r) => tlTh(tlIso(r[k]));
  const reseed = (p) => { TLS.hist.push(TLS.seed); TLS.keep = true;
    TLS.seed = { label: `แถว ทอด ${p.hop} · ${tlTh(tlIso(p.t, p.i))} · ${tlAcc(p.from)} → ${tlTo(p)} · ${fmt(p.amt)} บาท`, items: p.i >= 0 ? [{ i: p.i, amt: p.amt }] : [{ ai: p.from, t: p.t0, amt: p.amt }] }; tlRender(); };
  const sumA = (R) => `รวมทุกทอด ${M(R.reduce((t, r) => t + r.amt, 0))}`;
  if (TLS.v === "grp") return xtMount(host, { id: "tlG", title: "รวมก้อนตามทอด / ผู้โอน / ผู้รับ", ph: "ค้นหาชื่อ / เลขบัญชี", rows: A.G, ...tlXl("รวมก้อน"), sort0: [[0, 1], [5, 1]], sum: sumA,
    cols: [["ทอด", (r) => r.hop, "a"], ["จาก", (r) => r.from, "t", (r) => gTag(r.fc, r.from) + (window.susTxt ? susTxt(r.from, "s") : "")], ["ไปยัง", (r) => r.to, "t", (r) => gTag(r.tc, r.to) + (window.susTxt ? susTxt(r.to, "s") : "")], ["ครั้ง", (r) => r.n, "a"], ["ยอดรวม (บาท)", (r) => r.amt, "a", money("amt")], ["ครั้งแรก", (r) => tlIso(r.t1), "t", tt("t1")], ["ครั้งสุดท้าย", (r) => tlIso(r.t2), "t", tt("t2")], ["ปลายทาง", (r) => r.end, "t", (r) => gTag(endCol(r.end, r.tc), r.end)]],
    facets: [["hop", "ทุกทอด", (r) => "ทอด " + r.hop, [...new Set(A.G.map((r) => r.hop))].sort((a, b) => a - b).map((h) => ["ทอด " + h, "ทอด " + h])], ["end", "ทุกปลายทาง", (r) => r.end]] });
  if (TLS.v === "hop") return xtMount(host, { id: "tlH", title: "สรุปตามทอด", ph: "ค้นหา", rows: A.H, ...tlXl("ตามทอด"), sort0: [[0, 1]], sum: sumA,
    cols: [["ทอด", (r) => r.hop, "a"], ["บัญชีผู้โอน", (r) => r.acc.size, "a"], ["รายการ", (r) => r.n, "a"], ["ยอดในทอดนี้ (บาท)", (r) => r.amt, "a", money("amt")], ["ไล่ต่อทอดถัดไป", (r) => r.fwd, "a", money("fwd")],
      ["ถอนเงินสด", (r) => r.cash, "a", money("cash")], ["ไปบัญชีไม่มี statement", (r) => r.nst, "a", money("nst")], ["คงอยู่ในบัญชี", (r) => r.rem, "a", money("rem")], ["อื่น ๆ", (r) => r.oth, "a", money("oth")], ["ช่วงเวลา", (r) => tlIso(r.t1), "t", (r) => `${tlTh(tlIso(r.t1))} – ${tlTh(tlIso(r.t2))}`]] });
  if (TLS.v === "end") return xtMount(host, { id: "tlE", title: "ปลายสาย — เงินไปจบที่ใด", ph: "ค้นหาปลายทาง", rows: A.E, ...tlXl("ปลายสาย"), sort0: [[2, -1]], sum: (R) => `${M(R.reduce((t, r) => t + r.amt, 0))} จากต้นสาย ${M(T.total)}`,
    cols: [["ประเภทปลายสาย", (r) => r.end, "t", (r) => gTag(endCol(r.end, r.tc), r.end)], ["ปลายทาง", (r) => r.to, "t", (r) => gTag(r.tc, r.to) + (window.susTxt ? susTxt(r.to, "s") : "")], ["ยอด (บาท)", (r) => r.amt, "a", money("amt")], ["ครั้ง", (r) => r.n, "a"], ["ทอด", (r) => r.h1, "a", (r) => (r.h1 === r.h2 ? r.h1 : `${r.h1}–${r.h2}`)], ["ครั้งแรก", (r) => tlIso(r.t1), "t", tt("t1")], ["ครั้งสุดท้าย", (r) => tlIso(r.t2), "t", tt("t2")]],
    facets: [["end", "ทุกประเภทปลายสาย", (r) => r.end]] });
  return xtMount(host, { id: "tlL", title: "รายการเรียงตามเวลา", ph: "ค้นหาชื่อ / เลขบัญชี", rows: T.P, ...tlXl("รายการเรียงตามเวลา"), sort0: [[1, 1]], sum: sumA,
    cols: [["ทอด", (r) => r.hop, "a"], ["วันเวลา", (r) => tlIso(r.t, r.i), "t", (r) => tlTh(tlIso(r.t, r.i))], ["จาก", (r) => tlAcc(r.from), "t", (r) => gTag(accCol(r.from), tlAcc(r.from)) + (window.susA ? susA(r.from, "s") : "")], ["ไปยัง", tlTo, "t", (r) => gTag(tlToC(r), tlTo(r)) + (window.susRow ? susRow(r, "s") : "")], ["ยอดที่ไล่มา (บาท)", (r) => r.amt, "a", money("amt")],
      ["ยอดรายการเต็ม", (r) => r.full, "a", (r) => (r.i < 0 ? "" : fmt(r.full))], ["ห่างจากเงินเข้า", (r) => (r.hop > 1 || r.par >= 0 || (r.i >= 0 && r.t0 != null && r.t !== r.t0) ? r.t - r.t0 : -1), "a", (r) => (r.par >= 0 || (r.i >= 0 && r.t0 != null && r.t !== r.t0) ? tlGap(r.t - r.t0) : "")], ["ปลายทาง", (r) => r.end || "ไล่ต่อ", "t", (r) => gTag(endCol(r.end, tlToC(r)), r.end || "ไล่ต่อ")]],
    facets: [["hop", "ทุกทอด", (r) => "ทอด " + r.hop, [...new Set(T.P.map((r) => r.hop))].sort((a, b) => a - b).map((h) => ["ทอด " + h, "ทอด " + h])], ["end", "ทุกปลายทาง", (r) => r.end || "ไล่ต่อ"]],
    rowAttr: () => 'class="click" title="เริ่มไล่จากแถวนี้"', onRow: reseed });
}
function tlReport() {
  const T = TLC.res; if (!T) return;
  { const sd0 = tlSeeds(); if (window.tlgReport && sd0 && !sd0.camp && TLS.v === "tree" && (T.mode === "lot" || T.mode === "fifo")) return tlgReport(); }   // ก้อนที่เลือก : ผัง + ตารางตามที่แสดง + ประเด็นการสอบสวน (tlgraph.js ; ผู้ใช้สั่ง 10 ธ.ค. 69)
  const A = tlAgg(T), e = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const tb = (h, rows) => `<table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c, j) => `<td${typeof c === "number" ? ' class="n"' : ""}>${typeof c === "number" ? (j === 0 || Number.isInteger(c) && c < 1e4 ? c : fmt(c)) : e(c)}</td>`).join("")}</tr>`).join("")}</table>`;
  const last = T.P.reduce((m, p) => Math.max(m, p.t), T.t1 || 0);
  const E = A.E.slice().sort((a, b) => b.amt - a.amt), G = A.G.slice().sort((a, b) => a.hop - b.hop || a.t1 - b.t1);
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>รายงานสรุปเส้นเงิน</title>
  <style>body{font-family:"TH Sarabun New","Leelawadee UI",sans-serif;font-size:15pt}h1{font-size:20pt;color:#00264D;margin:0}h2{font-size:16pt;color:#00264D;border-bottom:2px solid #FFD403;margin-top:18pt}
  table{border-collapse:collapse;width:100%;font-size:12pt}th{background:#00264D;color:#fff;padding:3pt}td{border:1px solid #bbb;padding:2pt 3pt;vertical-align:top}td.n{text-align:right}.note{font-size:12pt;color:#555}</style></head><body>
  <h1>รายงานสรุปเส้นเงิน (ไล่เป็นทอดตามลำดับเวลา)</h1><p>ต้นสาย: ${e(T.label)}<br>ช่วงต้นสาย: ${T.t1 != null ? e(tlTh(tlIso(T.t1)) + " – " + tlTh(tlIso(T.t2))) : "-"}${TLS.from || TLS.to ? ` (กำหนดช่วงเริ่ม ${e(TLS.from || "…")} ถึง ${e(TLS.to || "…")})` : ""}<br>
  ยอดต้นสาย ${fmt(T.total)} บาท (${fmt0(T.n)} รายการ) · ไล่ได้ลึกสุด ${T.P.reduce((m, p) => Math.max(m, p.hop), 0)} ทอด · ${fmt0(T.P.length)} รายการย่อย · ระยะเวลาต้นสายถึงสุดสาย ${tlGap(last - (T.t1 || last))}<br>สร้างเมื่อ ${e(dTh(isoNow().slice(0, 10)))} จากข้อมูล statement ณ ${e(dTh(DB.made))}</p>
  <h2>1. สรุปตามทอด</h2>${tb(["ทอด", "บัญชีผู้โอน", "รายการ", "ยอดในทอด", "ไล่ต่อ", "ถอนเงินสด", "ไม่มี statement", "คงอยู่ในบัญชี", "อื่น ๆ"], A.H.map((h) => [h.hop, h.acc.size, h.n, h.amt, h.fwd, h.cash, h.nst, h.rem, h.oth]))}
  <h2>2. ปลายสาย — เงินไปจบที่ใด</h2>${tb(["ประเภทปลายสาย", "ปลายทาง", "ยอด (บาท)", "ครั้ง", "ทอด", "ช่วงเวลา"], E.slice(0, 150).map((r) => [r.end, r.to, r.amt, r.n, r.h1 === r.h2 ? String(r.h1) : `${r.h1}–${r.h2}`, `${tlTh(tlIso(r.t1))} – ${tlTh(tlIso(r.t2))}`]))}
  ${E.length > 150 ? `<p class="note">แสดง 150 อันดับแรกจาก ${E.length} ปลายทาง (ทั้งหมดอยู่ใน Excel)</p>` : ""}
  <h2>3. เส้นเงินรวมก้อน เรียงตามทอดและเวลา</h2>${tb(["ทอด", "จาก", "ไปยัง", "ครั้ง", "ยอดรวม (บาท)", "ครั้งแรก", "ครั้งสุดท้าย", "ปลายทาง"], G.slice(0, 300).map((r) => [r.hop, r.from, r.to, r.n, r.amt, tlTh(tlIso(r.t1)), tlTh(tlIso(r.t2)), r.end]))}
  ${G.length > 300 ? `<p class="note">แสดง 300 แถวแรกจาก ${G.length} แถว (ทั้งหมดอยู่ใน Excel)</p>` : ""}
  <p class="note">วิธีไล่: เงินที่เข้าบัญชีที่มี statement ณ เวลาใด จับกับรายการเงินออกของบัญชีนั้นตั้งแต่เวลานั้นเป็นต้นไป เรียงตามเวลาจนครบยอด (รายการเงินออก 1 รายการใช้ได้ไม่เกินยอดของมัน) ไล่ต่อไม่เกิน ${TL_MAX} ทอด — เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน ต้องตรวจทานกับ statement ก่อนอ้างอิง</p></body></html>`;
  download2(tlFile("", "doc", "รายงานสรุปเส้นเงิน (ไล่เป็นทอด)"), new Blob(["﻿" + html], { type: "application/msword" }));
}

/* ---------- ชาร์ตเส้นเงินตามตัวกรอง (เงินเข้า → บัญชี → เงินออก) ---------- */
// ชาร์ตเส้นเงินหลายทอด (ผู้สั่งงาน 18 พ.ย. 69): คอลัมน์ 0 = เงินเข้าจาก / 1 = บัญชีตามตัวกรอง / 2 = เงินออกไป
//   กดกล่องในคอลัมน์ที่ 2 ขึ้นไปที่เป็นบัญชีมี statement -> คลี่ทอดถัดไป (เงินที่บัญชีนั้นโอนต่อ) ไล่ต่อได้เรื่อยๆ (F.chain) ; เลือกจำนวนคอลัมน์ที่เห็นพร้อมกัน (F.flc)
let ACCNO = null;
const accOfCp = (ci) => { if (!ACCNO) { ACCNO = new Map(); DB.accounts.forEach((a, i) => ACCNO.set(dg(a.acc), i)); } const k = dg(DB.cps[ci][0]); return k && ACCNO.has(k) ? ACCNO.get(k) : -1; };
let TXA = null;
const txOfAcc = (ai) => { if (!TXA) { TXA = DB.accounts.map(() => []); DB.tx.forEach((r, i) => TXA[r[0]].push(i)); } return TXA[ai] || []; };
const flLp = () => (perOn() ? "b" : PREF.flLoop || "w");                // กล่องซ้ำ : เว็บที่รวมรายบุคคล = ไม่ให้คลี่ซ้ำเสมอ (ผู้ใช้สั่ง 13 ธ.ค. 69) ; เว็บอื่นตามตั้งค่า
function flowBuild(pair) {
  // รุ่น 19 พ.ย. 69: F.chain = [[กล่องที่คลี่ในคอลัมน์ทอด 1], [ทอด 2], …] คลี่ได้หลายกล่องต่อคอลัมน์ ; โหมดไล่ตามเวลา (F.flt = fifo / pro) ใช้ runTrace บัญชีคุมยอดชุดเดียว
  //   และเมื่อมีกล่องที่คลี่ ชาร์ตแสดงเฉพาะเส้นที่ไล่: คอลัมน์ 0–2 เหลือเฉพาะบัญชีที่โอนเข้ากล่องที่คลี่ (ผู้ใช้สั่ง "แสดงเฉพาะเส้นที่ไฮไลท์ ไม่ใช่ทุกรายการ")
  const det = F.flm === "d", N = F.fln, L = new Map(), R = new Map(), Mi = new Map();
  FLPRES = new Set(); FLSA = new Set(); for (const [key] of pair) { const ci = Math.floor(key / 4096), aj = accOfCp(ci); FLPRES.add(ci); FLSA.add(key % 4096); if (aj >= 0) FLSA.add(aj); }
  const SN = !det && perOn();                                           // กล่องเป็นกลุ่ม : บัญชีที่มี statement = กล่องรายชื่อ (snIdx)
  const lid = (ci) => (det ? "c" + ci : SN ? snLid(ci) : flLid(ci)), mid = (ai) => (det ? "a" + ai : SN ? "s" + snOf(ai) : "G" + DB.accounts[ai].g);
  const add = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
  /* กล่องที่แตกจากกล่องประเภท : นับจำนวนกล่องแยกรายกลุ่ม (ไม่เบียดกล่องอื่น) ส่วนที่เกิน = "รายอื่นใน<กลุ่ม>" (v) — ยอดครบทุกบาท */
  const top = (m) => { const S = new Set(), pg = new Map(); let n0 = 0;
    for (const [id] of [...m.entries()].sort((a, b) => b[1] - a[1])) { let g = flFam(id); if (g != null && id[0] === "c" && F.spl.has("u" + perOf(+id.slice(1)))) g = "u" + perOf(+id.slice(1));   // บัญชีของบุคคลที่แตก = นับแยกต่อบุคคล (ไม่หลุดไปรายอื่น)
      if (g == null) { if (n0 < N) { S.add(id); n0++; } } else { const c = pg.get(g) || 0; if (c < N) { S.add(id); pg.set(g, c + 1); } } }
    return S; };
  const rst = (keep, id) => (keep.has(id) ? id : flFam(id) != null ? "v" + flFam(id) : "o");
  /* กล่องวนกลับ = ต้นทาง / ปลายทางที่เป็นบัญชี (หรือกลุ่ม) เดียวกับกล่องในคอลัมน์บัญชีตามตัวกรอง — ไม่รวมเข้า "อื่นๆ (รวม)" แม้ยอดอยู่นอกอันดับ
     (ผู้ใช้ถาม 7 ธ.ค. 69 : เงินโอนกลับเข้าบัญชีตามตัวกรอง 2 ล. อยู่อันดับ 39 ของผู้รับ จึงหายในกล่องรวม) */
  const xOn = F.accs.size > 0 || !!(F.gx && F.gx.size), XA = new Set(), XG = new Set();
  if (xOn) DB.accounts.forEach((a, i) => { if (F.accs.has(i) || (F.gx && F.gx.has(a.g))) { XA.add(i); XG.add(a.g); } });
  const loop = (id) => xOn && (id[0] === "g" ? XG.has(+id.slice(1)) : id[0] === "c" ? XA.has(accOfCp(+id.slice(1))) : id[0] === "u" && id.length > 1 ? perIdx().L[+id.slice(1)].cis.some((ci) => XA.has(accOfCp(ci))) : id[0] === "s" && id.length > 1 ? snIdx().L[+id.slice(1)].ais.some((ai) => XA.has(ai)) : false);
  const topP = (m) => { const k = top(m); for (const id of m.keys()) if (loop(id)) k.add(id); return k; };
  const cols = [new Map(), new Map(), new Map()], links = new Map();
  const nd = (c, id) => { while (cols.length <= c) cols.push(new Map()); let n = cols[c].get(id); if (!n) cols[c].set(id, (n = { id, c, in: 0, out: 0 })); return n; };
  const lk = (a, b, v, n) => { const k = a + ">" + b; let o = links.get(k); if (!o) links.set(k, (o = { a, b, v: 0, n: 0 })); o.v += v; o.n += n; };
  const CH = (F.chain || []).filter((a) => a && a.length), time = F.flt !== false, chain = [];
  if (time && CH.length) {
    const s0 = new Set(CH[0]), seeds = [], srcA = new Map(), col2 = new Map(), showAll = !!(F.chAuto || !F.chOnly)   /* ค่าเริ่มต้น = แสดงกล่องทอด 1 ทั้งหมด (แบบคลี่ ; ผู้ใช้สั่ง 25 พ.ย. 69) — F.chOnly = ผู้ใช้กดเลือกแสดงเฉพาะเส้นที่ไล่ */, rest = new Map(), srcR = new Map();
    /* โหมดไล่เงิน = ไล่เงินที่ "ออก" จากบัญชีตามตัวกรองไปข้างหน้าตามเวลา — ไม่วาดคอลัมน์เงินเข้าจาก (วางซ้ายของบัญชีแล้วอ่านเป็นลำดับเวลาผิด : ผู้ใช้ชี้ 7 ธ.ค. 69 เงินเข้ามาทีหลังเงินออกก้อนแรกกว่าหนึ่งปี)
       กล่องบัญชีบอกยอดเงินเข้าจริงตามตัวกรอง (inX → n.inx ไม่ใช่ "เข้า 0") ; ป้ายเหนือชาร์ตบอกช่วงวันที่ของเงินออกที่ไล่ + เงินเข้าที่ไม่อยู่ในเส้นที่ไล่ (TR) */
    const inX = new Map(), TR = { oa: Infinity, ob: -Infinity, ia: Infinity, ib: -Infinity, iv: 0, inN: 0 };
    const xin = xIn();
    for (const i of filterTx()) { const r = DB.tx[i], fv = xin ? txFlip(i, xin) : null, k = fv ? fv[2] : r[2], ai = fv ? fv[0] : r[0];   // fv = แถวจาก statement ของอีกฝั่ง (มุมมองฝั่งบัญชีตามตัวกรอง)
      if (IN_K.includes(k)) { const e = inX.get(ai) || [0, 0]; e[0] += r[3]; e[1]++; inX.set(ai, e); TR.iv += r[3]; TR.inN++; if (r[1] < TR.ia) TR.ia = r[1]; if (r[1] > TR.ib) TR.ib = r[1]; continue; }
      if (r[1] < TR.oa) TR.oa = r[1]; if (r[1] > TR.ob) TR.ob = r[1]; const ci = fv ? fv[1] : cpOf(i), d = lid(ci);
      if (!s0.has(d)) { if (showAll) { const e = rest.get(ai + "|" + d) || [0, 0]; e[0] += r[3]; e[1]++; rest.set(ai + "|" + d, e); add(srcR, ai, r[3]); } continue; }
      seeds.push(fv ? { ai: r[0], t: r[1], amt: r[3], hop: 2, sbox: d } : { i, amt: r[3] });   // เห็นจาก statement ผู้รับฝั่งเดียว = เงินเข้าบัญชีผู้รับ ณ เวลานั้น ไล่ต่อเป็นทอดที่ 2
      add(srcA, ai, r[3]); const e = col2.get(ai + "|" + d) || [0, 0]; e[0] += r[3]; e[1]++; col2.set(ai + "|" + d, e); }
    if (seeds.length) {
      // คอลัมน์ 0–2 เฉพาะเส้นที่ไล่
      //   (ไม่แสดงคอลัมน์เงินเข้าจาก เพราะเงินเข้าทั้งหมดของบัญชีต้นทางไม่ใช่เส้นที่ไล่ — ชาร์ตเริ่มที่บัญชีผู้โอนทอด 1)
      for (const [ai, v] of srcA) add(Mi, mid(ai), v);
      for (const [ai, v] of srcR) add(Mi, mid(ai), v);
      const kM = top(Mi);
      if (rest.size) { const Rm = new Map(); for (const [k2, e] of rest) add(Rm, k2.split("|")[1], e[0]); const kR = topP(Rm);   // กล่องทอด 1 ที่ไม่ได้คลี่ = ปลายทาง (ไม่ไล่ต่อ)
        for (const [k2, e] of rest) { const [ai, d0] = k2.split("|"), m0 = mid(+ai), m = kM.has(m0) ? m0 : "O", d = rst(kR, d0); nd(1, m).out += e[0]; nd(2, d).in += e[0]; lk("1:" + m, "2:" + d, e[0], e[1]); } }
      for (const [k2, e] of col2) { const [ai, d] = k2.split("|"), m0 = mid(+ai), m = kM.has(m0) ? m0 : "O"; nd(1, m).out += e[0]; nd(2, d).in += e[0]; lk("1:" + m, "2:" + d, e[0], e[1]); }
      for (const [ai, e] of inX) { const m0 = mid(ai), n = cols[1].get(kM.has(m0) ? m0 : "O"); if (n) { n.inx = (n.inx || 0) + e[0]; n.inxN = (n.inxN || 0) + e[1]; } }
      // ทอดถัดไป
      const maxHop = CH.length + 1;
      const RT = runTrace(seeds, F.flt === "pro" ? "pro" : "fifo", (hop, ci) => hop - 1 < CH.length && CH[hop - 1].includes(lid(ci)), maxHop, lid), P = RT.P;
      const NDF = new Map(); for (const L of RT.lots) { if (!(L.over > 0.005 || L.mix > 0.005 || L.prior > 0.005) || !L.sbox) continue; const k = L.hop + ":" + L.sbox; let o = NDF.get(k); if (!o) NDF.set(k, (o = { ov: 0, sh: 0, pr: 0, n: 0 })); o.ov += L.over; o.sh += L.mix; o.pr += L.prior; o.n++; }   // หมายเหตุ เกิน / ขาด / ยอดคงเหลือเดิม รายกล่อง
      let reach = 1;
      for (let h = 2; h <= maxHop; h++) {
        const c = h + 1, ps = P.filter((p) => p.hop === h && p.sbox && cols[c - 1] && cols[c - 1].has(p.sbox));
        const ex = new Set(CH[h - 2]), ends = P.filter((p) => p.hop === h - 1 && p.i >= 0 && (p.end === "ปลายทางไม่มี statement" || p.end === TR_NCV) && ex.has(lid(p.ci)) && cols[c - 1] && cols[c - 1].has(lid(p.ci)) && (h === 2 || (p.sbox && cols[c - 2] && cols[c - 2].has(p.sbox))));
        if (!ps.length && !ends.length) break;
        const agg = new Map(); ps.forEach((p) => { const d = p.i < 0 ? (p.mix ? "mix" : "rem") : lid(p.ci), e = agg.get(d) || [0, 0]; e[0] += p.amt; e[1]++; agg.set(d, e); });
        const kk = top(new Map([...agg.entries()].filter(([d]) => d !== "rem" && d !== "mix").map(([d, e]) => [d, e[0]]))); for (const d of agg.keys()) if (loop(d)) kk.add(d);
        CH[h - 2].forEach((id) => { if (cols[c - 1].has(id)) cols[c - 1].get(id).out = 0; });
        const lagg = new Map();
        ps.forEach((p) => { const d0 = p.i < 0 ? (p.mix ? "mix" : "rem") : lid(p.ci), d = d0 === "rem" || d0 === "mix" ? d0 : rst(kk, d0), k = p.sbox + ">" + d, e = lagg.get(k) || [0, 0]; e[0] += p.amt; e[1] += p.i < 0 ? 0 : 1; lagg.set(k, e); });
        for (const [k, e] of lagg) { const [sb, d] = k.split(">"); nd(c, d).in += e[0]; nd(c - 1, sb).out += e[0]; lk((c - 1) + ":" + sb, c + ":" + d, e[0], e[1]); }
        { const nagg = new Map(); ends.forEach((p) => { const sb = lid(p.ci) + "\u0001" + (p.end === TR_NCV ? "ncv" : "nst"), e = nagg.get(sb) || [0, 0]; e[0] += p.amt; e[1]++; nagg.set(sb, e); });
          for (const [sb, e] of nagg) { const [sb0, bx] = sb.split("\u0001"); nd(c, bx).in += e[0]; nd(c - 1, sb0).out += e[0]; lk((c - 1) + ":" + sb0, c + ":" + bx, e[0], e[1]); } }
        chain.push(CH[h - 2].filter((id) => cols[c - 1].has(id))); reach = h;
      }
      return { cols, links: [...links.values()], chain, tr: TR, nd: NDF, ts: { ov: RT.ov, sh: RT.sh, pr: RT.pr, cut: RT.cut } };
    }
  }
  // ไม่มีกล่องที่คลี่ หรือโหมด "ทุกรายการในช่วง": ชาร์ตตามตัวกรองเดิม
  for (const [key, v] of pair) { const ci = Math.floor(key / 4096), ai = key % 4096; if (v[0]) add(L, lid(ci), v[0]); if (v[1]) add(R, lid(ci), v[1]); add(Mi, mid(ai), v[0] + v[1]); }
  const kL = topP(L), kR = topP(R), kM = top(Mi);
  for (const [key, v] of pair) {
    const ci = Math.floor(key / 4096), ai = key % 4096, m0 = mid(ai), m = kM.has(m0) ? m0 : "O", l0 = lid(ci);
    if (v[0]) { const l = rst(kL, l0); nd(0, l).out += v[0]; nd(1, m).in += v[0]; lk("0:" + l, "1:" + m, v[0], v[2]); }
    if (v[1]) { const r = rst(kR, l0); nd(2, r).in += v[1]; nd(1, m).out += v[1]; lk("1:" + m, "2:" + r, v[1], v[3]); }
  }
  if (!time) {
    const a0 = day2min(F.from), b0 = day2min(F.to) + 1440;
    for (let k = 0; k < CH.length; k++) {
      const c = 2 + k, ids = CH[k].filter((id) => cols[c] && cols[c].has(id) && srcAccs(id).length); if (!ids.length) break;
      const out = new Map(), tot = new Map();
      for (const id of ids) for (const ai of srcAccs(id)) for (const i of txOfAcc(ai)) { const r = DB.tx[i];
        if (r[1] < a0 || r[1] >= b0 || IN_K.includes(r[2]) || r[3] < F.min) continue;
        if (F.cpm === "pair" && !(txQ(i) && pqOn(txQ(i)))) continue;
        const d = lid(cpOf(i)); if (d === id || (perOn() && loop(d))) continue; /* เงินโอนกลับเข้าบัญชีตามตัวกรอง = แสดงที่คอลัมน์ เงินเข้าจาก แล้ว ไม่วาดซ้ำ */ const k2 = id + ">" + d, o = out.get(k2) || [0, 0]; o[0] += r[3]; o[1] += r[5] || 1; out.set(k2, o); add(tot, d, r[3]); }
      if (!out.size) break;
      const kk = top(tot); for (const d of tot.keys()) if (loop(d)) kk.add(d);
      ids.forEach((id) => (cols[c].get(id).out = 0));
      for (const [k2, v] of out) { const [id, d] = k2.split(">"), dd = rst(kk, d); nd(c + 1, dd).in += v[0]; cols[c].get(id).out += v[0]; lk(c + ":" + id, (c + 1) + ":" + dd, v[0], v[1]); }
      chain.push(ids);
    }
  }
  return { cols, links: [...links.values()], chain };
}
function srcAccs(id) {                                                  // กล่องในคอลัมน์เงินออก -> บัญชีที่มี statement ที่ไล่ต่อได้
  if (id[0] === "c") { const ai = accOfCp(+id.slice(1)); return ai >= 0 ? [ai] : []; }
  if (id[0] === "g") { const g = +id.slice(1); return DB.accounts.map((a, i) => (a.g === g ? i : -1)).filter((i) => i >= 0); }
  if (id[0] === "u" && id.length > 1) { const p = perIdx().L[+id.slice(1)]; return p ? [...new Set(p.cis.map(accOfCp).filter((ai) => ai >= 0))] : []; }
  if (id[0] === "s" && id.length > 1) { const p = snIdx().L[+id.slice(1)]; return p ? p.ais.slice() : []; }
  return [];
}
/* ---------- ไล่เงินผู้บริจาค (ผู้สั่งงาน 18 พ.ย. 69): ผู้บริจาค -> บัญชีรับบริจาค -> รายการโอนออกถัดไปตามเวลา จนครบยอดที่บริจาค หรือจนหมดรายการ ----------
   วิธี: เงินบริจาคแต่ละครั้ง (วัน-เวลา ยอด) จับกับรายการเงินออกของบัญชีนั้นที่เกิดหลังจากนั้น เรียงตามเวลา จนครบยอด (รายการเงินออก 1 รายการใช้ได้ไม่เกินยอดของมัน)
   ถ้าปลายทางเป็นบัญชีที่มี statement ไล่ต่อด้วยวิธีเดียวกันจากเวลาที่เงินเข้า (ไม่เกิน DN_MAXD ทอด) ; เป็นการไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน */
const FLT_FL = `<option value="all">เส้นเงินทั้งหมด (ทุกรายการในช่วง ; ค่าเริ่มต้น)</option><option value="fifo">ไล่แบบ เข้าก่อนออกก่อน</option><option value="pro">ไล่แบบ ตามสัดส่วน</option>`;
const FLT_DN = `<option value="win">ไล่เงินบริจาค ช่วงเวลาหลังเงินเข้า</option><option value="fifo">ไล่เงินบริจาค เข้าก่อนออกก่อน</option><option value="pro">ไล่เงินบริจาค ตามสัดส่วน</option>`;
/* ค่าตั้งวิธีไล่เงิน (ผู้ใช้สั่ง 7 ธ.ค. 69 "เหมือนเคส luxury scammer แบบเรียงกรรม") — จำในเครื่อง PREF.tr ; ใช้ทั้งชาร์ต (คลี่ทอด) · Timeline · ไล่เงินผู้บริจาค · รายงานผู้บริจาค
   tol = 0 หยุดก่อนถึงยอด / -1 เกินยอดได้ (หน้าต่างตั้งค่ามี 2 แบบนี้เท่านั้น ; ตัวไล่ยังรับค่า % ได้) / pf = เข้าก่อนออกก่อน รวมยอดคงเหลือเดิม / pp = ตามสัดส่วน รวมยอดคงเหลือเดิม
   ค่าเริ่มต้น เติมให้เต็มยอด (คงแบบเดิม "รับเข้าแล้วโอนออกถัดไป ยอดเต็ม เกินได้" ที่ผู้ใช้สั่ง 25 พ.ย. 69) · เข้าก่อนออกก่อนไม่รวมยอดคงเหลือเดิม · ตามสัดส่วนรวมยอดคงเหลือเดิม (ใกล้เคียงรายงาน) */
const TR_TOL = [[-1, "เกินยอดได้"], [0, "หยุดก่อนถึงยอด"]];   // ผู้ใช้สั่ง 7 ธ.ค. 69 ตัดตัวเลือก ±% ออก เหลือ 2 แบบ ; ค่า ±% ที่เคยจำในเครื่อง = เกินยอดได้ (trSet)
const trSet = () => { const s = Object.assign({ tol: -1, pf: 0, pp: 1, win: 1440, wn: 0 }, PREF.tr || {}); s.tol = +s.tol === 0 ? 0 : -1; return s; };
const trK = () => { const s = trSet(); return `${s.tol}|${s.pf ? 1 : 0}|${s.pp ? 1 : 0}|${+s.win || 0}|${+s.wn || 0}`; };
const trTolT = (S) => { S = S || trSet(); const x = TR_TOL.find((t) => t[0] === S.tol); return x ? x[1] : "เกินยอดได้"; };
const trLab = (m, S) => { S = S || trSet(); return m === "lot" ? "ไล่ก้อนเงิน · เฉพาะส่วนของก้อน" : m === "fifo" ? `เข้าก่อนออกก่อน · ${trTolT(S)}${S.pf ? " · รวมยอดคงเหลือเดิม" : ""}` : m === "pro" ? `ตามสัดส่วน · ${S.pp ? "รวมยอดคงเหลือเดิม" : "ไม่นับยอดคงเหลือเดิม"}` : m === "win" ? `ช่วงเวลาหลังเงินเข้า · ${trWinT(S)}${S.wn > 0 ? ` · ${+S.wn === 1 ? "รายการแรก" : S.wn + " รายการแรก"}` : ""}` : "เส้นเงินทั้งหมด"; };
const TR_WIN = [[60, "1 ชม."], [360, "6 ชม."], [1440, "24 ชม."], [4320, "3 วัน"], [10080, "7 วัน"], [0, "ไม่จำกัดเวลา"]], TR_WN = [[0, "ทุกรายการในช่วง"], [1, "รายการแรก"], [3, "3 รายการแรก"], [5, "5 รายการแรก"], [10, "10 รายการแรก"]];
const trWinT = (S) => { S = S || trSet(); const w = +S.win || 0; return w <= 0 ? "ไม่จำกัดเวลา" : w < 2880 && w % 60 === 0 ? `${w / 60} ชม.` : w % 1440 === 0 ? `${w / 1440} วัน` : w % 60 === 0 ? `${w / 60} ชม.` : `${w} นาที`; };
const TR_NOTE = {
  win: "ช่วงเวลาหลังเงินเข้า = เงินเข้าแต่ละครั้งพาออก = รายการโอนออกของบัญชีนั้นภายในช่วงเวลาที่ตั้งหลังเงินเข้า (และไม่เกินจำนวนรายการแรกที่ตั้ง) ยอดเต็มรายการ ไม่ตัด ไล่ต่อทุกบัญชีที่มี statement · รายการโอนออก 1 รายการนับครั้งเดียว ให้เงินเข้าที่เร็วที่สุดที่ครอบคลุม · หมายเหตุรายกล่อง: เกิน = เงินออกในช่วงมากกว่ายอดที่รับ / ไม่ออกในช่วง = ยอดที่รับมากกว่าเงินออกในช่วง · ไม่จำกัดเวลา + ทุกรายการ = ทุกรายการโอนออกหลังเงินเข้าครั้งแรก (แบบเดิม)",
  all: "เส้นเงินทั้งหมด = ทุกรายการโอนออกของบัญชีที่เงินผ่าน ตั้งแต่เวลาที่เงินเข้าครั้งแรก ยอดเต็ม ไม่จำกัดยอด ไล่ต่อทุกบัญชีที่มี statement — ยอดรวมจึงมากกว่ายอดต้นสายได้",
  fifo: "เข้าก่อนออกก่อน (แบบก้อนเงิน) = เงินที่เข้าแต่ละครั้งเป็น 1 ก้อน รายการโอนออกถัดไปของบัญชีนับทั้งรายการ (ยอดเต็ม ไม่ตัด) ให้ก้อนที่เข้าก่อนจนพอดียอดก้อน — เกินยอดได้ = รายการสุดท้ายเกินยอดได้ (หมายเหตุ เกิน) / หยุดก่อนถึงยอด = รายการถัดไปที่ใหญ่กว่ายอดที่เหลือ ยอดที่เหลือของก้อนปนอยู่ในรายการนั้น ไม่ไล่ต่อ (หมายเหตุ ขาด) · ไม่พบรายการโอนออกต่อ = คงอยู่ในบัญชี · ตั้งรวมยอดคงเหลือเดิมของบัญชีได้",
  pro: "ตามสัดส่วน = เงินที่ไล่มาปนกับเงินอื่นในบัญชี ทุกรายการโอนออกหลังจากนั้นพาเงินที่ไล่ออกไปตามสัดส่วน ไล่ต่อทุกบัญชีที่มี statement จนสุดสาย ยอดในกล่อง = ส่วนของเงินที่ไล่ ไม่ใช่ยอดเต็มของรายการ · ตั้งรวม / ไม่รวมยอดคงเหลือเดิมได้" };
const dnMode = () => (F.dnm === "pro" ? "pro" : F.dnm === "win" || F.dnm === "all" ? "win" : "fifo");   // ไล่เงินผู้บริจาค : win = ช่วงเวลาหลังเงินเข้า (ค่าเดิม all) / fifo (ค่าเริ่มต้น) / pro
const ttgK = () => (F.ttg && F.ttg.size ? [...F.ttg].sort((x, y) => x - y).join(",") : "");   // ปลายทางที่เลือก (ค.)
const ttgLab = (S) => [...S].map((g) => (DB.groups[g] ? DB.groups[g][1].split(" (")[0] : "?")).join(" / ");
const dnmK = () => dnMode() + "|" + trK() + "|" + ttgK();   // คีย์แคชผลไล่เงินผู้บริจาค (วิธี + ค่าตั้ง)
let DNT = null, DNQ = null, ANA_UPD = null, ANA_SC = null, TXV = null;   // TXV = ยอดที่ไล่ได้ต่อรายการ เมื่ออยู่ในโหมดไล่เงินผู้บริจาค (null = ใช้ยอดเต็ม)
const DN_MAXD = 6, TL_CAP_ALL = 250000;
/* ภาพประกอบหน้าต่างวิธีไล่เงิน (SVG ใช้คลาสสีใน shell.css .trsv — โหมดมืดเปลี่ยนสีเอง) */
const TRS = {
  all: `<svg class="trsv" viewBox="0 0 300 104" aria-hidden="true"><rect class="tyl" x="8" y="58" width="284" height="22"/><line class="ax" x1="8" y1="80" x2="292" y2="80"/><path class="ya" d="M120,16 V74"/><path class="yf" d="M113,66 L120,78 L127,66 Z"/><text class="tyt" x="127" y="24">เงินเข้า</text><rect class="tk" x="40" y="48" width="9" height="32"/><rect class="tk" x="78" y="56" width="9" height="24"/><rect class="tk" x="160" y="40" width="9" height="40"/><rect class="tk" x="205" y="52" width="9" height="28"/><rect class="tk" x="250" y="44" width="9" height="36"/><text class="tkt" x="8" y="98">นับทุกรายการในช่วงที่กรอง ทั้งก่อน-หลังเงินเข้า</text></svg>`,
  win: `<svg class="trsv" viewBox="0 0 300 104" aria-hidden="true"><rect class="tyl" x="40" y="58" width="150" height="22"/><line class="ax" x1="8" y1="80" x2="292" y2="80"/><path class="ya" d="M40,16 V74"/><path class="yf" d="M33,66 L40,78 L47,66 Z"/><text class="tyt" x="47" y="24">เงินเข้า</text><rect class="tk" x="78" y="50" width="9" height="30"/><rect class="tk" x="120" y="38" width="9" height="42"/><rect class="tk" x="168" y="56" width="9" height="24"/><rect class="tgl" x="222" y="46" width="9" height="34"/><rect class="tgl" x="262" y="54" width="9" height="26"/><text class="tkt" x="44" y="98">นับ (ภายในช่วงเวลาที่ตั้ง)</text><text class="tm" x="226" y="98">ไม่นับ</text></svg>`,
  fifo: `<svg class="trsv" viewBox="0 0 300 104" aria-hidden="true"><text class="tyt" x="10" y="20">รับ 500,000</text><rect class="ty" x="10" y="28" width="48" height="66"/><line class="dl" x1="10" y1="28" x2="156" y2="28"/><path class="ar" d="M64,61 H90"/><path class="af" d="M88,56 L97,61 L88,66 Z"/><rect class="tk" x="104" y="81" width="48" height="13"/><rect class="tb" x="104" y="41" width="48" height="40"/><rect class="tk" x="104" y="28" width="48" height="13"/><text x="158" y="92">100,000</text><text x="158" y="65">300,000</text><text x="158" y="39">100,000 = ครบยอด</text></svg>`,
  pro: `<svg class="trsv" viewBox="0 0 300 104" aria-hidden="true"><rect class="gb" x="10" y="12" width="74" height="82"/><rect class="ty" x="10" y="74" width="74" height="20"/><text class="tm" x="16" y="46">เงินอื่น 75%</text><text class="tyt" x="14" y="88">ที่ไล่ 25%</text><path class="ar" d="M90,53 H116"/><path class="af" d="M114,48 L123,53 L114,58 Z"/><rect class="gb" x="132" y="38" width="30" height="56"/><rect class="ty" x="132" y="80" width="30" height="14"/><rect class="gb" x="176" y="56" width="30" height="38"/><rect class="ty" x="176" y="84" width="30" height="10"/><rect class="gb" x="220" y="26" width="30" height="68"/><rect class="ty" x="220" y="77" width="30" height="17"/><text class="tkt" x="132" y="16">ทุกรายการออกพาไป 25%</text></svg>`,
  over: `<svg class="trsv" viewBox="0 0 300 112" aria-hidden="true"><defs><pattern id="trHt" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="toh" width="6" height="6"/><line class="tol" x1="0" y1="0" x2="0" y2="6"/></pattern></defs><text class="tyt" x="8" y="52">รับ 500,000</text><line class="dl" x1="8" y1="58" x2="128" y2="58"/><rect class="tk" x="70" y="98" width="56" height="10"/><rect class="tb" x="70" y="68" width="56" height="30"/><rect class="tk" x="70" y="58" width="56" height="10"/><rect x="70" y="8" width="56" height="50" fill="url(#trHt)" class="tos"/><text x="132" y="107">100,000</text><text x="132" y="87">300,000</text><text x="132" y="66">600,000 (นับทั้งรายการ)</text><text class="tot" x="132" y="28">เกิน 500,000</text><text class="tot2" x="132" y="42">ไล่ต่อทั้ง 600,000</text></svg>`,
  stop: `<svg class="trsv" viewBox="0 0 300 112" aria-hidden="true"><text class="tyt" x="8" y="52">รับ 500,000</text><line class="dl" x1="8" y1="58" x2="128" y2="58"/><rect class="tk" x="70" y="98" width="56" height="10"/><rect class="tb" x="70" y="68" width="56" height="30"/><rect class="trd" x="70" y="58" width="56" height="10"/><text x="132" y="107">100,000</text><text x="132" y="87">300,000</text><text class="trt" x="132" y="66">ขาด 100,000 (หยุด)</text><text class="tm" x="292" y="14" text-anchor="end">รายการถัดไป 600,000</text><rect class="gb" x="250" y="24" width="38" height="60"/><path class="trx" d="M257,32 L281,76 M281,32 L257,76"/></svg>`,
  p0: `<svg class="trsv" viewBox="0 0 300 88" aria-hidden="true"><rect class="tgd" x="10" y="8" width="80" height="74"/><rect class="ty" x="10" y="8" width="80" height="15"/><text class="tm" x="18" y="58">เงินเดิม</text><text class="tyt" x="100" y="20">← รับมา : ไล่เฉพาะส่วนนี้</text></svg>`,
  p1: (m) => `<svg class="trsv" viewBox="0 0 300 88" aria-hidden="true"><rect class="tbl" x="10" y="8" width="80" height="74"/><rect class="ty" x="10" y="8" width="80" height="15"/><text class="tbt" x="18" y="58">เงินเดิม</text><text class="tyt" x="100" y="20">← รับมา + เงินเดิม</text><text x="100" y="46">${m === "pro" ? "เงินที่ไล่ = ที่รับ ÷ เงินทั้งหมด" : "ก้อน = ยอดที่รับ + เงินเดิม"}</text><text class="tm" x="100" y="64">${m === "pro" ? "สัดส่วนจึงเล็กลง" : "ยอดที่ไล่จึงมากขึ้น"}</text></svg>`,
};
function trSetOpen(go) {   // วิธีไล่เงินแบบภาพประกอบ 4 ขั้น (ผู้ใช้เลือก "ทำเฉพาะภาพ 2" 7 ธ.ค. 69 ค่ำ) : 1 วิธี / 2 รายการถัดไปใหญ่กว่ายอดที่เหลือ (เข้าก่อนออกก่อน) หรือ ช่วงเวลา (ช่วงเวลาหลังเงินเข้า) / 3 นับเงินเดิมในบัญชี (เข้าก่อนออกก่อน / ตามสัดส่วน) / 4 ปลายทาง (ไล่เงินผู้บริจาค) ; ไล่เงินผู้บริจาค = F.dnm / ชาร์ตเส้นเงิน = F.flt ; go = "tg" เลื่อนไปขั้นปลายทาง
  const paint = (keepY) => { const S = trSet(), dm = !!(F.dn && DNQ), m = dm ? dnMode() : F.flt === "pro" ? "pro" : F.flt === "fifo" ? "fifo" : "all", pk = m === "pro" ? "pp" : "pf", lt = m === "fifo" || m === "pro";
    const C = (nm, v, on, t, svg, cap, sub) => `<label class="trc${on ? " on" : ""}"><input type="radio" name="${nm}" value="${v}"${on ? " checked" : ""}><b>${t}${sub ? ` <small>${sub}</small>` : ""}</b>${svg}<span>${cap}</span></label>`;
    const ST = (n, t, sub, body, id) => `<div class="trst"${id ? ` id="${id}"` : ""}><h4><i>${n}</i>${t}${sub ? ` <small>${sub}</small>` : ""}</h4>${body}</div>`;
    const B = (on, at, t, ti) => `<button type="button" class="chip${on ? " on" : ""}" ${at} title="${ti}">${t}</button>`;
    const MS = [dm ? ["win", "ช่วงเวลาหลังเงินเข้า", TRS.win, "นับเงินออกที่เกิดภายในช่วงเวลาที่ตั้ง หลังเงินเข้าแต่ละครั้ง (ไม่ผูกกับยอด)"] : ["all", "เส้นเงินทั้งหมด", TRS.all, "ทุกรายการในช่วงเวลาที่กรอง ไม่ไล่ตามเวลา — กล่องที่คลี่ = เงินออกทั้งหมดของบัญชีนั้น", "ค่าเริ่มต้นของชาร์ต"],
      ["fifo", "เข้าก่อนออกก่อน", TRS.fifo, "นับรายการโอนออกถัดไป (ทั้งรายการ) จนครบยอดที่รับ แล้วไล่ต่อทอดถัดไป", dm ? "ค่าเริ่มต้น" : ""],
      ["pro", "ตามสัดส่วน", TRS.pro, "เงินที่ไล่ปนกับเงินอื่นในบัญชี ทุกรายการออกพาเงินที่ไล่ไปตามสัดส่วน"]];
    const st = []; let n = 1;
    st.push(ST(n++, "เลือกวิธี", "", `<div class="trcs">${MS.map(([v, t, svg, cap, sub]) => C("trm", v, m === v, t, svg, cap, sub)).join("")}</div>`));
    if (m === "fifo") st.push(ST(n++, "ถ้ารายการถัดไปใหญ่กว่ายอดที่เหลือ", "", `<div class="trcs two">${C("trtol", -1, S.tol !== 0, "เกินยอดได้", TRS.over, "นับทั้งรายการ ไล่ต่อครบทุกเส้นที่เงินอาจไป — ยอดทอดถัดไปมากกว่ายอดที่รับได้ (หมายเหตุ เกิน)", "ค่าเริ่มต้น")}${C("trtol", 0, S.tol === 0, "หยุดก่อนถึงยอด", TRS.stop, "ยอดที่ไล่ไม่เกินยอดที่รับ — บัญชีที่โอนออกเป็นก้อนใหญ่จะหยุดเร็ว ยอดที่เหลือเป็น ขาด")}</div>`));
    if (m === "win") { const wC = TR_WIN.some((x) => x[0] === +S.win) ? "" : Math.round(+S.win / 6) / 10;
      st.push(ST(n++, "ช่วงเวลาหลังเงินเข้า", "", `<div class="trch"><span>ช่วงเวลา</span><div>${TR_WIN.map(([v, l]) => B(+S.win === v, `data-trwin="${v}"`, l, v ? `รายการโอนออกภายใน ${l} หลังเงินเข้าแต่ละครั้ง` : "ทุกรายการโอนออกหลังเงินเข้า ไม่จำกัดเวลา")).join("")}<label class="dnsc" title="กำหนดเอง (ชั่วโมง)">กำหนดเอง <input type="number" id="trWinC" min="0.1" step="0.5" value="${wC}" placeholder="ชม."> ชม.</label></div>
        <span>จำนวนรายการ</span><div>${TR_WN.map(([v, l]) => B(+S.wn === v, `data-trwn="${v}"`, l, v ? `นับ${l === "รายการแรก" ? "เฉพาะรายการแรก" : " " + l} หลังเงินเข้าแต่ละครั้ง (ภายในช่วงเวลาที่ตั้ง)` : "ทุกรายการในช่วงเวลาที่ตั้ง")).join("")}</div></div>`)); }
    if (lt) st.push(ST(n++, "นับเงินที่มีอยู่ในบัญชีก่อนเงินเข้าด้วยหรือไม่", "(บัญชีที่มี statement ทุกทอด)", `<div class="trcs two">${C("trpri", 0, !S[pk], "ไม่นับ — ไล่เฉพาะเงินที่รับมา", TRS.p0, "ภาพตรงกับเงินที่รับมา", m === "fifo" ? "ค่าเริ่มต้น" : "")}${C("trpri", 1, !!S[pk], "นับ — รวมยอดคงเหลือเดิม", TRS.p1(m), m === "pro" ? "ใกล้เคียงวิธีนับในรายงาน Timeline กรรมฟอกเงิน" : "ยอดคงเหลือ = ยอดยกมา + รายการใน statement ก่อนเงินเข้า", m === "pro" ? "ค่าเริ่มต้น" : "")}</div>`));
    if (dm) { const GS = DNT && DNT.gsum ? [...DNT.gsum.entries()].filter((x) => DB.groups[x[0]]).sort((x, y) => y[1] - x[1]) : [], T0 = F.ttg || new Set();
      const dot = (g) => `<i class="trdot" style="background:${DB.groups[g][2]}"></i>`, gl = (g) => esc(DB.groups[g][1].split(" (")[0]);
      st.push(ST(n++, "ปลายทาง", "แสดงเฉพาะเส้นที่ถึงกลุ่มที่เลือก + ทุกทอดก่อนหน้า (เลือกได้หลายกลุ่ม)", `<div class="trtg">${B(!T0.size, 'data-ttg="-1"', "ทุกเส้น (ไม่กรอง)", "แสดงทุกเส้น")}${GS.map(([g, v]) => B(T0.has(g), `data-ttg="${g}"`, `${dot(g)}${gl(g)} <small>${M(v)}</small>`, `แสดงเฉพาะเส้นที่ถึงกลุ่มนี้ (ยอดที่ไล่ไปถึงกลุ่มนี้ทุกทอด ก่อนกรอง ${fmt(v)} บาท)`)).join("")}${GS.length ? "" : '<span class="muted">ยังไม่มีผลไล่เงิน</span>'}</div>`, "trTg")); }
    const note = `${TR_NOTE[m] || ""} · ${m === "fifo" ? "เกิน = (เกินยอดได้) รายการสุดท้ายของก้อนใหญ่กว่ายอดที่เหลือ · ขาด = (หยุดก่อนถึงยอด) รายการถัดไปใหญ่กว่ายอดที่เหลือ ยอดที่เหลือของก้อนปนอยู่ในรายการนั้น ไม่ไล่ต่อ · คงอยู่ในบัญชี = ไม่พบรายการโอนออกต่อ · " : ""}${m === "win" ? "เกิน = เงินออกในช่วงมากกว่ายอดที่รับ · ไม่ออกในช่วง = ยอดที่รับมากกว่าเงินออกในช่วง (รวมรายกล่อง) · รายการโอนออกที่อยู่ในช่วงของเงินเข้าหลายครั้ง นับให้เงินเข้าครั้งแรก · " : ""}${lt ? "ยอดคงเหลือเดิม = ยอดยกมา + รายการใน statement ก่อนเงินเข้า (เงินบริจาคเก็บเป็นยอดรวมรายเดือน ยอดคงเหลือระหว่างเดือนของบัญชีรับบริจาคเป็นค่าประมาณ) · " : ""}${dm ? "ปลายทาง = แสดงเฉพาะเส้นที่ถึงกลุ่มที่เลือก + ทุกทอดก่อนหน้า ใช้ได้กับทุกวิธี (ไม่แสดงเส้นหลังถึงปลายทาง ; เงินที่ไปที่อื่นรวมเป็นกล่อง ไม่ถึงปลายทางที่เลือก ; ล้างเมื่อกด ล้างทั้งหมด) · " : ""}ใช้กับชาร์ต · Timeline · รายงานผู้บริจาค`;
    const ov = $("#modal"), y0 = keepY && ov ? ov.scrollTop : 0, y1 = keepY ? $("#modalBox").scrollTop : 0;
    openModal(`<h3 class="trh">${IC("set", 18)} วิธีไล่เงิน${dm ? "ผู้บริจาค" : ""} ${infoI(note)}</h3>${st.join("")}
      <div class="modal-foot trft"><small>ไล่ตามลำดับเวลา (ข้อสันนิษฐาน) ไม่ใช่การระบุตัวเงิน · ค่าที่ตั้งจำไว้ในเครื่องนี้</small><button class="btn" onclick="closeModal()">ปิด</button></div>`, "wide trsm");
    if (keepY) { if (ov) ov.scrollTop = y0; $("#modalBox").scrollTop = y1; }
    const mb = $("#modalBox"), redo = () => { DNT = null; TLC.key = ""; if (ANA_UPD) ANA_UPD(); paint(true); };
    const set = (o) => { PREF.tr = Object.assign(trSet(), o); if (typeof savePref === "function") savePref(); redo(); };
    mb.onchange = (ev) => { const t = ev.target; if (t.name === "trm") { if (dm) F.dnm = t.value; else F.flt = t.value === "all" ? false : t.value; redo(); } else if (t.name === "trtol") set({ tol: +t.value }); else if (t.name === "trpri") set({ [pk]: +t.value ? 1 : 0 }); else if (t.id === "trWinC") { const h = +t.value; if (h > 0) set({ win: Math.max(1, Math.round(h * 60)) }); } };
    mb.onclick = (ev) => { const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.trwin != null) set({ win: +b.dataset.trwin }); else if (b.dataset.trwn != null) set({ wn: +b.dataset.trwn });
      else if (b.dataset.ttg != null) { const g = +b.dataset.ttg, s = new Set(F.ttg || []); if (g < 0) s.clear(); else if (s.has(g)) s.delete(g); else s.add(g); F.ttg = s; redo(); } }; };
  paint();
  if (go === "tg") { const e = document.getElementById("trTg"); if (e) e.scrollIntoView({ block: "start" }); }
}
/* ปุ่มใหญ่บอกวิธีที่ใช้อยู่ (ภาพ 2) : กดแล้วเปิดหน้าต่างวิธีไล่เงิน ; at = attribute ของปุ่ม (ริบบอน / Timeline / ชาร์ต = data-trset ; แถบผู้บริจาค = data-dnset) */
const trBtn = (m, S, at) => `<button type="button" class="trbig" ${at || 'data-trset="1"'} title="เปลี่ยนวิธีไล่เงิน / ตั้งค่า (หน้าต่างแบบภาพประกอบ)">${IC("set", 15)}<span>วิธีไล่:</span><em>${esc(trLab(m, S))}</em><i>▾</i></button>`;
const ttgBtn = (on, lab) => `<button type="button" class="trbig o${on ? " on" : ""}" data-dnset="1" data-trgo="tg" title="แสดงเฉพาะเส้นที่ถึงกลุ่มปลายทางที่เลือก + ทุกทอดก่อนหน้า (ใช้ได้กับทุกวิธี)">${IC("fx", 15)}<span>ปลายทาง:</span><em>${on ? esc(lab) : "ทุกเส้น"}</em><i>▾</i></button>`;
// แถบสรุปแบบภาพ (ผู้ใช้สั่ง 8 ธ.ค. 69 "ปรับข้อความเตือนให้เป็นรูปภาพ ปรับปุ่มให้ดูดี ไม่ข้ามบรรทัด") : ตัวเลขเป็นป้าย + แถบสัดส่วน ; คำอธิบายยาวอยู่ใน ⓘ ; ปุ่มทุกปุ่มบรรทัดเดียว
const vPill = (lab, val, cls, tip) => `<span class="vp${cls ? " " + cls : ""}"${tip ? ` title="${esc(tip)}"` : ""}>${lab ? `<i>${lab}</i>` : ""}${val != null && val !== "" ? `<b>${val}</b>` : ""}</span>`;
const vPct = (lab, a, b, k, n, cls) => { const p = b > 0 ? Math.min(100, (a / b) * 100) : 0;
  return `<span class="vp vpc${cls ? " " + cls : ""}" title="${esc(`${lab} ${fmt(a)} จาก ${fmt(b)} บาท (${p.toFixed(1)}%) · ${fmt0(k)} จาก ${fmt0(n)} เส้น`)}"><i>${lab}</i><b>${M(a)}</b><s><u style="width:${p.toFixed(1)}%"></u></s><em>${p.toFixed(0)}% · ${fmt0(k)}/${fmt0(n)} เส้น</em></span>`; };
const vBar = (segs) => { const S = segs.filter((s) => s.v > 0.5), T = S.reduce((t, s) => t + s.v, 0);
  if (!T) return "";
  const pc = (v) => ((v / T) * 100).toFixed(1);
  return `<span class="vbar">${S.map((s) => `<span style="--c:${s.c};width:${pc(s.v)}%" title="${esc(`${s.l} ${fmt(s.v)} บาท (${pc(s.v)}%)`)}"></span>`).join("")}</span><span class="vlg">${S.map((s) => `<span class="vl" title="${esc(`${fmt(s.v)} บาท (${pc(s.v)}%)`)}"><u style="--c:${s.c}"></u>${s.l} <b>${M(s.v)}</b></span>`).join("")}</span>`; };
// แถบไล่เงินผู้บริจาค (ชาร์ตเส้นเงิน + แยกรายบัญชี) : dv = มุมมองคลี่ของ drawFlow (แยกรายบัญชีไม่มี)
const dnBanner = (dn, dv) => {
  const cap = fmt0(dn.cap || TL_CAP);
  const head = `<div class="dnv-h"><span class="dnv-ic">${IC("users", 18)}</span><span class="dnv-t"><small>ไล่เงินผู้บริจาค</small><b title="${esc(dn.name)}">${esc(dn.name)}</b></span>` +
    vPill("บริจาค", M(dn.total), "y", `บริจาครวม ${fmt(dn.total)} บาท`) + vPill("มีวันเวลา", `${fmt0(dn.n)} ครั้ง`) +
    `<span class="trbtns">${trBtn(dn.mode, dn.set, 'data-dnset="1"')}${ttgBtn(dn.ttg, dn.ttgL)}</span>` +
    `<span class="dnv-a"><button type="button" class="chip sm" data-tldn="1" title="Timeline ไล่ก้อนเงิน — เงินบริจาคแต่ละครั้ง = 1 ก้อน ไล่ต่อเองทุกทอดจนจบ">${IC("route", 14)} Timeline</button><button type="button" class="chip sm" data-dnrep="1" title="รายงานสำหรับพนักงานสอบสวน (Word) + รายการโอนเป็นทอดสำหรับชุดสืบสวน (Excel)">${IC("doc", 14)} รายงาน</button>${infoI(`${TR_NOTE[dn.mode] || ""} · เป็นข้อสันนิษฐานตามลำดับเวลา ไม่ใช่การระบุตัวเงิน · ไม่ใช้ตัวกรองช่วงเวลา/บัญชี`)}<button type="button" class="dnv-x" data-dnoff="1" title="ออกจากโหมดไล่เงินผู้บริจาค — กลับชาร์ตตามตัวกรอง" aria-label="ออกจากโหมดไล่เงินผู้บริจาค">✕</button></span></div>`;
  const segs = [{ l: "ถอนเงินสด", v: dn.cash, c: "#5F6B7A" }, { l: "ไม่มี statement / ร้านค้า", v: dn.nst, c: "#A3AFBF" }, { l: "คงอยู่ในบัญชี", v: dn.rem, c: "#2F6FD6" },
    { l: "ขาด (ไม่ไล่ต่อ)", v: dn.mix, c: "#E65100" }, { l: "เศษย่อย", v: dn.crm, c: "#CFD8DC" }, { l: "ไม่มีวันที่", v: dn.undated, c: "#F9A825" }];
  const bar = vBar(segs);
  const body = dn.n ? (bar ? `<div class="dnv-b"><span class="dnv-l">${dn.ttg ? "ปลายสายของเส้นที่แสดง" : "ปลายสาย"}</span>${bar}</div>` : "")
    : `<div class="dnv-n">${vPill("", "ไล่ตามเวลาไม่ได้ — statement มีแต่ยอดรวมของผู้บริจาครายนี้ ไม่มีวันเวลารายครั้ง", "r")}</div>`;
  const N = [];
  if (dn.ttg) N.push(`<span class="vgrp">${vPill("ปลายทาง", esc(dn.ttgL), "bl")}${dn.nHit ? vPill("ถึง", `${M(dn.reach)} · ${fmt0(dn.nHit)} รายการ`, "g", `ถึงปลายทาง ${fmt(dn.reach)} บาท (นับครั้งแรกที่ถึง)`) : vPill("", "ไม่พบเส้นที่ถึงปลายทาง", "r")}${vPill("ไม่ถึง", M(dn.ntg), "mu", `ไม่ถึงปลายทาง (กล่องรวม) ${fmt(dn.ntg)} บาท`)}<button type="button" class="chip sm" data-ttgx="1" title="แสดงทุกเส้น">✕ ไม่กรองปลายทาง</button>${infoI("แสดงเฉพาะเส้นที่ถึงปลายทางที่เลือก + ทุกทอดก่อนหน้า · ไม่แสดงเส้นหลังถึงปลายทาง · เงินที่ไปที่อื่นจากกล่องบนเส้น = กล่อง ไม่ถึงปลายทางที่เลือก")}</span>`);
  if (dn.mode === "fifo" && (dn.ov > 0.5 || dn.sh > 0.5 || dn.pr > 0.5))
    N.push(`<span class="vgrp">${dn.ov > 0.5 ? vPill("เกิน", M(dn.ov), "o", `รายการสุดท้ายของก้อนเกินยอดที่เหลือ รวม ${fmt(dn.ov)} บาท`) : ""}${dn.sh > 0.5 ? vPill("ขาด", M(dn.sh), "r", `ยอดที่เหลือของก้อนปนในรายการที่ใหญ่กว่า ไม่ไล่ต่อ ${fmt(dn.sh)} บาท`) : ""}${dn.pr > 0.5 ? vPill("ยอดคงเหลือเดิม", M(dn.pr), "bl", `รวมยอดคงเหลือเดิมของบัญชีที่เงินเข้า ${fmt(dn.pr)} บาท`) : ""}${infoI(`เกิน / ขาด รวมทุกทอด${dn.ttg ? " ก่อนกรองปลายทาง" : ""} · ยอดเต็มรายการ ไม่ตัด · หมายเหตุรายกล่องอยู่ในชาร์ต (ตัวส้มในกล่อง)`)}</span>`);
  if (dn.mode === "win" && (dn.ov > 0.5 || dn.nw > 0.5))
    N.push(`<span class="vgrp">${dn.ov > 0.5 ? vPill("ออกในช่วงเกินยอดที่รับ", M(dn.ov), "o", fmt(dn.ov) + " บาท") : ""}${dn.nw > 0.5 ? vPill("ไม่ออกในช่วง", M(dn.nw), "mu", `ยอดที่รับแต่ไม่ออกภายในช่วง ${fmt(dn.nw)} บาท`) : ""}${infoI(`${trLab("win", dn.set)} : รายการโอนออกของบัญชีที่เงินผ่าน ภายในช่วงที่ตั้งหลังเงินเข้าแต่ละครั้ง ยอดเต็ม · รายการโอนออก 1 รายการนับครั้งเดียว ${dn.ttg ? "(รวมทุกกล่อง ก่อนกรองปลายทาง)" : "(รวมรายกล่อง · หมายเหตุรายกล่องอยู่ในชาร์ต)"}`)}</span>`);
  if (dn.cut) N.push(vPill("รายการมากเกิน ตัดที่", `${cap} รายการ`, "r"));
  if (dv) N.push(`<span class="vgrp">${dv.auto ? vPill("คอลัมน์", `${fmt0(Math.min(dv.depth, Math.max(3, F.flc)))} / ${fmt0(dv.depth)}`, "", `แสดงทุกกล่องลึก ${fmt0(Math.min(dv.depth, Math.max(3, F.flc)))} คอลัมน์ · ไล่ได้ลึกสุด ${fmt0(dv.depth)} คอลัมน์`) : `${vPill("คลี่เอง", `${fmt0(dv.open.length)} กล่อง`)}<button type="button" class="chip sm" data-dnauto="1" title="กลับไปแสดงทุกกล่องลึกเท่าจำนวนคอลัมน์ที่เลือก">↺ ทุกกล่อง ${fmt0(Math.max(3, F.flc))} คอลัมน์</button>`}${infoI("กดกล่อง ▼ = คลี่ทอดถัดไปของกล่องนั้น · กดกล่อง ▶︎ = ยุบ · เลือกจำนวนคอลัมน์ = แสดงทุกกล่องลึกเท่านั้น (เช่น 3 คอลัมน์ = ผู้บริจาค → บัญชีรับบริจาค → โอนต่อ ทอด 1) · คลี่จนเกินจำนวนคอลัมน์ = คอลัมน์ซ้ายถูกซ่อน กดปุ่ม ◀︎ เพื่อแสดง")}</span>`);
  return `<div class="dnv">${head}${body}${N.length ? `<div class="dnv-n">${N.join("")}</div>` : ""}</div>`;
};
function trKeep(P, hit, pro, TT) {   // ค. เฉพาะเส้นที่ถึงปลายทางที่เลือก (ผู้ใช้เลือก 7 ธ.ค. 69 "ก+ค") : เส้นที่ถึง + ทุกทอดก่อนหน้า ; ไม่แสดงเส้นหลังถึงปลายทาง ; reach = ยอดที่ถึงครั้งแรก
  const keep = new Uint8Array(P.length); let reach = 0, n = 0;
  if (!pro) {                                                           // เข้าก่อนออกก่อน / ช่วงเวลาหลังเงินเข้า : ผูกทอดด้วย par
    for (const p of P) { if (!hit(p)) continue; n++; let first = true;
      for (let q = p.par; q >= 0; q = P[q].par) if (hit(P[q])) { first = false; break; }
      if (first) reach += p.amt;
      for (let q = p.id; q >= 0 && !keep[q]; q = P[q].par) keep[q] = 1; }
    return { keep, reach, n };
  }
  let mh = 0; for (const p of P) mh = Math.max(mh, p.hop);              // ตามสัดส่วนไม่มีเส้นผูกทอด : ไล่ย้อนตามบัญชีรายทอด (บัญชีที่มีเส้นไปถึงปลายทางในทอดถัดไป)
  const KA = []; for (let h = 0; h <= mh + 1; h++) KA.push(new Set());
  for (let h = mh; h >= 1; h--) for (const p of P) { if (p.hop !== h || p.i < 0) continue; const ht = hit(p);
    if (ht || (p.to >= 0 && KA[h + 1].has(p.to))) { keep[p.id] = 1; KA[h].add(p.from); if (ht) { n++; if (!TT.has(DB.accounts[p.from].g)) reach += p.amt; } } }
  return { keep, reach, n };
}
function donorTrace() {
  // รุ่น 7 ธ.ค. 69 (ผู้ใช้สั่ง "เหมือนเคส luxury scammer แบบเรียงกรรม"): เครื่องไล่กลาง runTrace ทุกวิธี + ค่าตั้ง trSet()
  //   all = เส้นเงินทั้งหมด (ทุกรายการหลังเงินเข้า ยอดเต็ม) / fifo = เข้าก่อนออกก่อนแบบก้อนเงิน (ค่าเริ่มต้น ; ยอดเต็มรายการ เกิน / ขาด มีหมายเหตุรายกล่อง) / pro = ตามสัดส่วน
  //   ไล่ต่อทุกบัญชีที่มี statement ไม่เกิน DN_MAXD ทอด ; ปลายสาย = ถอนเงินสด / บัญชีไม่มี statement / คงอยู่ในบัญชี / ขาด (ปนในรายการที่ใหญ่กว่า) / เศษย่อย
  const D = DN, q = DNQ; if (!D || !q) return null;
  const mode = dnMode(), S0 = trSet();   // ค่าเดิม รับเข้าแล้วโอนออกถัดไป / ยอดใกล้เคียง (ตัดออก 7 ธ.ค. 69) = เข้าก่อนออกก่อน
  const idset = new Set(q.ids), t1ai = D.t1.map((t) => { const k = dg((t.match(/\d{10}/) || [""])[0]); return DB.accounts.findIndex((a) => dg(a.acc) === k); });
  const dons = [], TU = new Map(); let undated = 0, total = 0;   // TU = รายการ DB.tx ที่ไล่ถึง -> ยอดที่ไล่ได้ (การ์ด/ตาราง/ชาร์ตอื่นใช้ตาม)
  for (const x of D.x) { if (!idset.has(x[0])) continue; total += x[4];
    if (x[2] < 0 || t1ai[x[1]] < 0) { undated += x[4]; continue; }
    const tm = x[3] ? String(x[3]).split(":") : ["23", "59"]; const dd = D.d[x[0]] || []; dons.push({ ai: t1ai[x[1]], t: x[2] * 1440 + (+tm[0] || 0) * 60 + (+tm[1] || 0), amt: x[4], src: [dd[2] || `${dd[1] || ""} ${dd[0] || ""}`.trim(), `${dd[1] || ""} ${dd[0] || ""}`.trim(), "#F9A825", dd[0] || "", -1] }); }
  dons.sort((a, b) => a.t - b.t);
  const det = F.flm === "d", cols = [new Map(), new Map()], links = new Map();
  const nd = (c, id) => { while (cols.length <= c) cols.push(new Map()); let n = cols[c].get(id); if (!n) cols[c].set(id, (n = { id, c, in: 0, out: 0 })); return n; };
  const lk = (c, a, b, v) => { const k = c + ":" + a + ">" + (c + 1) + ":" + b; let o = links.get(k); if (!o) links.set(k, (o = { c, a, b, v: 0, n: 0 })); o.v += v; o.n++; nd(c, a).out += v; nd(c + 1, b).in += v; };
  const SN = !det && perOn(); if (SN) FLSA = null;                     // กล่องเป็นกลุ่ม (เว็บที่เปิด per) : บัญชีที่มี statement = กล่องรายชื่อ
  const nid = (ai) => (det ? "a" + ai : SN ? "s" + snOf(ai) : "G" + DB.accounts[ai].g), cpid = (ci) => { if (det) return "c" + ci; const aj = SN ? accOfCp(ci) : -1; return aj >= 0 ? "s" + snOf(aj) : "g" + DB.cps[ci][3]; };
  for (const d of dons) lk(0, "D", nid(d.ai), d.amt);
  if (undated > 0.005) lk(0, "D", "und", undated);
  let R = { P: [], cut: false, lots: [], ov: 0, sh: 0, pr: 0 }; const ND = new Map();   // ND = หมายเหตุ เกิน / ขาด / ยอดคงเหลือเดิม รายกล่อง (คีย์ "คอลัมน์:กล่อง")
  if (dons.length) {
    R = runTrace(dons, mode, () => true, DN_MAXD, () => "", Object.assign({}, S0, { cap: mode === "win" ? TL_CAP_ALL : TL_CAP }));
    if (mode === "win") { const G = new Map(); for (const L of R.lots) { const k = L.hop + ":" + nid(L.ai); let g = G.get(k); if (!g) G.set(k, (g = [0, 0, 0])); g[0] += L.base; g[1] += L.used; g[2]++; }   // รวมรายกล่อง : เกิน / ไม่ออกในช่วง
      for (const [k, g] of G) { const ov = Math.max(0, g[1] - g[0]), nw = Math.max(0, g[0] - g[1]); if (ov > 0.005 || nw > 0.005) ND.set(k, { ov, sh: 0, pr: 0, nw, w: 1, n: g[2] }); } }
    else for (const L of R.lots) { if (!(L.over > 0.005 || L.mix > 0.005 || L.prior > 0.005)) continue; const k = L.hop + ":" + nid(L.ai); let o = ND.get(k); if (!o) ND.set(k, (o = { ov: 0, sh: 0, pr: 0, n: 0 })); o.ov += L.over; o.sh += L.mix; o.pr += L.prior; o.n++; }
  }
  const gOf = (p) => (p.i >= 0 && p.ci >= 0 ? DB.cps[p.ci][3] : -1), GS = new Map();   // ยอดเส้นที่ถึงแต่ละกลุ่ม (ทุกทอด ก่อนกรอง) = ตัวเลือกปลายทาง
  for (const p of R.P) { const g = gOf(p); if (g >= 0) GS.set(g, (GS.get(g) || 0) + p.amt); }
  const TT = F.ttg && F.ttg.size ? F.ttg : null; let KP = null, reach = 0, ntg = 0, nHit = 0;
  if (TT) { const K = trKeep(R.P, (p) => TT.has(gOf(p)), mode === "pro", TT); KP = K.keep; reach = K.reach; nHit = K.n; }
  const KS = KP ? new Set(R.P.filter((p) => KP[p.id]).map((p) => p.hop + ":" + nid(p.from))) : null;   // กล่องต้นทางของเส้นที่แสดง : เงินที่ไปที่อื่น = กล่อง ntg
  if (KS) for (const d of dons) KS.add("1:" + nid(d.ai));
  if (KS) for (const k of [...ND.keys()]) if (!KS.has(k)) ND.delete(k);   // กรองปลายทาง : หมายเหตุเฉพาะกล่องที่มีเส้นออกแสดง               // บัญชีรับบริจาคแสดงยอดที่ไม่ถึงปลายทางเสมอ (แม้ไม่พบเส้นที่ถึง)
  let rem = 0, crm = 0, cash = 0, nst = 0, mix = 0;
  for (const p of R.P) {
    if (KP && !KP[p.id]) { if (KS.has(p.hop + ":" + nid(p.from))) { ntg += p.amt; lk(p.hop, nid(p.from), "ntg", p.amt); } continue; }
    if (p.i >= 0) TU.set(p.i, (TU.get(p.i) || 0) + p.amt);
    const b = p.i < 0 ? (/^เศษ/.test(p.end) ? "crm" : p.mix ? "mix" : "rem") : !p.end ? nid(p.to) : cpid(p.ci);
    if (b === "rem") rem += p.amt; else if (b === "crm") crm += p.amt; else if (b === "mix") mix += p.amt; else if (p.end === "ถอนเงินสด") cash += p.amt; else if (p.end) nst += p.amt;
    lk(p.hop, nid(p.from), b, p.amt);
  }
  // ย่อกล่องต่อคอลัมน์ (คอลัมน์ 2 ขึ้นไป) ไม่เกิน F.fln
  const keep = cols.map((m, c) => (c < 2 ? null : new Set([...m.values()].sort((a, b) => Math.max(b.in, b.out) - Math.max(a.in, a.out)).slice(0, F.fln).map((n) => n.id))));
  const mp = (c, id) => (keep[c] && !keep[c].has(id) && id !== "rem" && id !== "crm" && id !== "mix" && id !== "ntg" ? "o" : id);
  const C2 = cols.map(() => new Map()), L2 = new Map();
  for (const l of links.values()) { const a = mp(l.c, l.a), b = mp(l.c + 1, l.b), k = l.c + ":" + a + ">" + (l.c + 1) + ":" + b;
    let o = L2.get(k); if (!o) L2.set(k, (o = { a: l.c + ":" + a, b: (l.c + 1) + ":" + b, v: 0, n: 0 })); o.v += l.v; o.n += l.n;
    for (const [c, id, key] of [[l.c, a, "out"], [l.c + 1, b, "in"]]) { let n = C2[c].get(id); if (!n) C2[c].set(id, (n = { id, c, in: 0, out: 0 })); n[key] += l.v; } }
  return { key: `${F.flm}|${F.fln}|${F.cpm}|${[...F.pq].join(",")}|${dnmK()}`, cols: C2, links: [...L2.values()], total, undated, n: dons.length, rem, crm, cash, nst, mix, ov: R.ov || 0, sh: R.sh || 0, pr: R.pr || 0, nd: ND, set: S0, mode, cut: R.cut, cap: mode === "win" ? TL_CAP_ALL : TL_CAP, name: q.name, tu: TU, P: KP ? R.P.filter((p) => KP[p.id]) : R.P, dons, ids: q.ids, nw: R.nw || 0, gsum: GS, ttg: TT ? [...TT] : null, ttgL: TT ? ttgLab(TT) : "", reach, ntg, nHit };   // P / dons ใช้ในรายงานผู้บริจาค (wpack.js wpDonorReport)
}
/* ไล่เงินผู้บริจาค — คลี่ทีละกล่อง + จำนวนคอลัมน์ (ผู้ใช้สั่ง 3 ธ.ค. 69 "คอลัมน์กดแล้วไม่มีผล / กล่องกดได้ทุกกล่อง"):
   F.dnx = null -> แสดงทุกกล่องลึกเท่าจำนวนคอลัมน์ที่เลือก (F.flc) ; ผู้ใช้กดกล่อง = เปลี่ยนเป็นรายการกล่องที่คลี่ (คีย์ "คอลัมน์:id") กดกล่อง ▼ คลี่ทอดถัดไป / ▶ ยุบ
   คอลัมน์เกิน F.flc = ซ่อนคอลัมน์ซ้าย (ปุ่ม ◀ n คอลัมน์) แบบเดียวกับชาร์ตปกติ ; ยอดในกล่อง = เฉพาะเส้นที่แสดง */
function dnView(dn) {
  const OUT = new Map(); for (const l of dn.links) { let a = OUT.get(l.a); if (!a) OUT.set(l.a, (a = [])); a.push(l); }
  const auto = !(F.dnx && F.dnxk === dn.key), X = new Set(auto ? [] : F.dnx), lim = Math.max(3, F.flc) - 1;
  const isOpen = (key) => { const c = +key.split(":")[0]; return c === 0 || (auto ? c < lim : X.has(key)); };
  const cols = [], links = [], open = [], seen = new Set();
  const nd = (key) => { const c = +key.split(":")[0], id = key.slice(key.indexOf(":") + 1); while (cols.length <= c) cols.push(new Map()); let n = cols[c].get(id); if (!n) cols[c].set(id, (n = { id, c, in: 0, out: 0, more: OUT.has(key), open: false })); return n; };
  let q = dn.links.filter((l) => l.a.startsWith("0:")).map((l) => l.a).filter((k, i, a) => a.indexOf(k) === i);
  q.forEach(nd);
  while (q.length) { const nx = [];
    for (const key of q) { if (seen.has(key)) continue; seen.add(key); const n = nd(key); if (!isOpen(key) || !OUT.has(key)) continue; n.open = true; if (n.c >= 1) open.push(key);
      for (const l of OUT.get(key)) { links.push(l); n.out += l.v; const t = nd(l.b); t.in += l.v; nx.push(l.b); } }
    q = nx; }
  return { cols, links, open, auto, depth: Math.max(...dn.links.map((l) => +l.b.split(":")[0])) + 1 };
}
function dnTog(key) {
  const dn = DNT; if (!dn || !dn.links.some((l) => l.a === key) || key.startsWith("0:")) return false;
  FHIST.push(fSnap());
  const X = new Set(F.dnx && F.dnxk === dn.key ? F.dnx : dnView(dn).open);
  if (X.has(key)) X.delete(key); else X.add(key);
  F.dnx = [...X]; F.dnxk = dn.key; return true;
}
function donorShow(ids, name) {                                         // เรียกจากผลค้นหา / รายละเอียดผู้บริจาค -> แสดงในชาร์ต "เส้นเงินตามตัวกรอง"
  DNQ = { ids, name }; F.dn = true; DNT = null; F.dnx = null; F.q = "";   // ช่องค้นหาเดียว: โหมดไล่เงินผู้บริจาคไม่ใช้ตัวกรองคู่โอน (ข้อความในช่อง = คำค้นผู้บริจาค)
  if (ANA_UPD) ANA_UPD();
  const el = $("#flow"); if (el) (el.closest(".flws") || el.closest(".flowcard")).scrollIntoView({ behavior: "smooth", block: "start" });
}
function flowInfo(id) {                                                 // ป้ายตามตั้งค่า (ชื่อ / เลขบัญชี / ทั้งสอง)
  const o = flowInfo0(id), m = PREF.chartLab || "name", pc = typeof pcCol === "function" ? pcCol(id) : ""; if (pc) o.col = pc;   // สีประจำตัวรายคน (percol.js)
  if (m === "name" || !o.sub || !/\d{4}/.test(o.sub)) return o;
  return m === "acc" ? { ...o, lab: o.sub, sub: o.lab } : { ...o, lab: `${o.lab} · ${o.sub}`, sub: "" };
}
/* ---------- รวมบัญชีชื่อเดียวกัน = 1 บุคคล / บริษัท (ผู้ใช้เลือกภาพข้อเสนอ "แบบ ข + ตาราง" 10 ธ.ค. 69) ----------
   คีย์ = กลุ่มคู่โอน + ชื่อหลังตัดคำนำหน้า เว้นวรรค วรรณยุกต์ (nkL) ; เลขบัญชีเต็มเดียวกัน (ไม่เกิน 2 ชื่อ = ไม่ใช่บัญชีรวมร้านค้า) = คนเดียวกัน (ไทย ⇄ อังกฤษ) ;
   ชื่อที่ธนาคารตัดท้าย (++ / …) รวมเมื่อเป็นต้นชื่อเต็มคนเดียวในกลุ่มเดียวกัน (≥ 5 ตัว) ; เป็นการรวมจากชื่อ — ยังไม่ยืนยันว่าเป็นคนเดียวกัน */
let PERX = null;
/* ลำดับครั้งที่เปิดรับบริจาค = ตามวันที่เปิดรับ คงเลขครั้งเดิม (ผู้ใช้สั่ง 14 ธ.ค. 69 : ครั้งที่พบภายหลังแทรกตามวันที่) ; ใช้ทุกหน้าที่เรียงครั้งที่เปิดรับ ห้ามเรียงด้วยเลขครั้งเอง */
let EVO_ = null;
function evOrd(no) {
  if (!+no) return 1e9;
  if (!EVO_ || EVO_.db !== DB) { const C = new Map(); for (const x of (DB && DB.lineacts) || []) for (const c of x.camps || []) if (+c.no && !C.has(+c.no)) C.set(+c.no, c.a || ""); let last = ""; const L = [...C].sort((x, y) => x[0] - y[0]).map(([n, a]) => { if (a) last = a; return [n, a || last]; }).sort((x, y) => (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : x[0] - y[0])); EVO_ = { db: DB, m: new Map(L.map(([n], i) => [n, i])) }; }
  const v = EVO_.m.get(+no); return v == null ? 1e6 + +no : v;
}
/* nuOn = หน้าตาแบบใหม่ (ผังเส้นเงิน 5 แบบ · แถบเครื่องมือชาร์ต · ตารางคู่โอนรวมชื่อ · ซ่อนบัญชี) : เว็บที่เปิด per และเว็บคดีต้นแบบ (ผู้ใช้สั่ง 14 ธ.ค. 69 "ที่เหลือปรับให้เป็นแบบคดีกัน") ;
   ไม่เปลี่ยนการไล่เงิน / การจัดกลุ่ม / การนับกรรมของคดีต้นแบบ — สิ่งที่เปลี่ยนผลการไล่ยังใช้ perOn เท่านั้น */
const nuOn = () => perOn() || !window.SITE_KEY;
const perOn = () => (window.SITE_FEAT || []).includes("per");    // เปิดเฉพาะเว็บที่ site.json features มี "per" (ผู้ใช้สั่งเฉพาะคดีกัน 10 ธ.ค. 69 — คดีอื่นคงการจัดกลุ่มเดิม)
function perIdx() {
  if (PERX) return PERX;
  const C = DB.cps, n = C.length, P = Array.from({ length: n }, (_, i) => i), fd = (x) => { while (P[x] !== x) x = P[x] = P[P[x]]; return x; }, un = (a, b) => { a = fd(a); b = fd(b); if (a !== b) P[b] = a; };
  const key = (s) => nkL(String(s || "").replace(/\s*(\+\+|…)\s*$/, "")).toLowerCase(), trunc = (s) => /(\+\+|…)\s*$/.test(String(s || ""));
  /* ป้ายช่องทาง / รายการ (ไม่ใช่ชื่อบุคคล) ไม่รวม : โอนเงิน / พร้อมเพย์ / ฝาก-ถอน / ชำระ / ชื่อธนาคารล้วน / ไม่มีตัวอักษร */
  const GEN = /โอนเงิน|เงินโอน|พร้อมเพย์|ฝาก|ถอน|ชำระ|หักบัญชี|ไม่ระบุ|รับโอน|^K ?PLUS|^(KBANK|KTB|SCB|BBL|BAY|TTB|GSB|BAAC|GHB|UOB|CIMB|LHB|KKP|TISCO|TCRB|ธนาคาร\S*)$/i;
  const okN = (s) => { s = String(s || "").trim(); return s.length >= 4 && /[ก-๙a-z]/i.test(s) && !GEN.test(s); }, th = (s) => /[ก-๙]/.test(s);
  const byK = new Map(), byA = new Map();
  C.forEach((c, i) => { const k = okN(c[1]) ? key(c[1]) : ""; if (k) { const kk = c[3] + "|" + k; if (byK.has(kk)) un(byK.get(kk), i); else byK.set(kk, i); }
    const a = dg(c[0]); if (a.length >= 10 && !/x/i.test(c[0] || "") && !cpSh(a)) { const e = byA.get(c[3] + "|" + a) || []; e.push(i); byA.set(c[3] + "|" + a, e); } });
  for (const L of byA.values()) {                                       // เลขบัญชีเดียวกัน : รวมเฉพาะชื่อไทย ⇄ อังกฤษ 1 คู่ (กันต่อสายเป็นโซ่ข้ามคน)
    const ok = L.filter((i) => okN(C[i][1])), ks = [...new Set(ok.map((i) => key(C[i][1])))];
    if (ks.length === 2 && th(ks[0]) !== th(ks[1])) ok.slice(1).forEach((i) => un(ok[0], i)); }
  const KG = new Map(); for (const x of byK.keys()) { const j = x.indexOf("|"), g = x.slice(0, j); (KG.get(g) || KG.set(g, []).get(g)).push(x.slice(j + 1)); } for (const a of KG.values()) a.sort();
  C.forEach((c, i) => { if (!trunc(c[1]) || !okN(c[1])) return; const k = key(c[1]); if (k.length < 5) return; const A = KG.get(String(c[3])); if (!A) return;   // ต้นชื่อเต็มคนเดียว (ค้นแบบเรียงลำดับ)
    let lo = 0, hi = A.length; while (lo < hi) { const md = (lo + hi) >> 1; if (A[md] < k) lo = md + 1; else hi = md; }
    const m = []; for (let j = lo; j < A.length && A[j].startsWith(k) && m.length < 3; j++) if (A[j] !== k) m.push(A[j]); if (m.length === 1) un(byK.get(c[3] + "|" + m[0]), i); });
  /* ชื่ออังกฤษ ⇄ ไทยของเลขบัญชีเดียวกัน (เว็บ per ; ผู้ใช้สั่ง 21 ธ.ค. 69 "รวมกล่องชื่ออังกฤษด้วย") : แสดงเป็นชื่อไทยทุกหน้า ไม่เปลี่ยนการนับกรรม
     หลักฐานที่ใช้รวม = (ก) เลขบัญชีเต็มเดียวกันมีชื่อไทย 1 ชื่อ + ชื่ออังกฤษ 1 ชื่อ (ข) ทะเบียนชื่ออังกฤษของคดี DB.xname (ค) รายงานหน่วยอื่น DB.xrep.alias ; ชื่อคล้ายกันเฉย ๆ ไม่รวม */
  const EN = new Map(), enN = new Map();
  if (perOn()) {
    const la = (s) => /[a-z]{3}/i.test(String(s || "")) && !/[ก-๙]/.test(String(s || "")), SHOP = /ร้าน|ถุงเงิน|line\s*pay|line\s*man|QR by|shop/i, ac = new Map(), T = new Map();
    C.forEach((c) => { const a = dg(c[0]); if (a.length < 10 || /x/i.test(c[0] || "") || cpSh(a) || !okN(c[1]) || SHOP.test(c[1])) { if (a.length >= 10 && SHOP.test(c[1] || "")) T.set(a, { no: 1 }); return; } let z = T.get(a); if (!z) T.set(a, (z = { t: new Map(), e: new Set() })); if (z.no) return; if (th(c[1])) { const k = key(c[1]); if (!z.t.has(k) || z.t.get(k).length < c[1].length) z.t.set(k, c[1]); } else if (la(c[1])) z.e.add(key(c[1])); });
    T.forEach((z, a) => { if (!z.no && z.t.size === 1 && z.e.size === 1) ac.set(a, [...z.t.values()][0]); });
    ((DB.xname && DB.xname.items) || []).forEach((x) => ac.set(dg(x[0]), x[1])); const own = new Map(DB.accounts.map((a) => [key(a.name), a.name]));
    ((DB.xrep && DB.xrep.alias) || []).forEach((x) => enN.set(key(x[0]), own.get(key(x[1])) || x[1]));
    C.forEach((c, i) => { if (!la(c[1])) return; const t = ac.get(dg(c[0])) || enN.get(key(c[1])); if (!t) return; EN.set(i, t); const kk = c[3] + "|" + key(t); if (byK.has(kk)) un(byK.get(kk), i); else byK.set(kk, i); });
  }
  const of = new Int32Array(n), R = new Map(), L = [];
  for (let i = 0; i < n; i++) { const r = fd(i); let u = R.get(r); if (u == null) { R.set(r, (u = L.length)); L.push({ cis: [], g: C[i][3] }); } of[i] = u; L[u].cis.push(i); }
  L.forEach((p) => { const nm = p.cis.map((i) => C[i][1] || "").filter((x) => x && !trunc(x)), th = nm.filter((x) => /[ก-๙]/.test(x));
    p.name = (th.length ? th : nm.length ? nm : p.cis.map((i) => C[i][1] || `${C[i][2]} ${C[i][0]}`)).sort((a, b) => (perOn() ? NK_RK.test(a) - NK_RK.test(b) : 0) || b.length - a.length)[0] || "";
    if (EN.size && !/[ก-๙]/.test(p.name)) { const e = p.cis.find((i) => EN.has(i)); if (e != null) p.name = EN.get(e); }
    p.na = new Set(p.cis.map((i) => { const a = dg(C[i][0]); return a && !/x/i.test(C[i][0] || "") ? a : "i" + i; })).size; });
  const pg = new Map(); L.forEach((p) => pg.set(p.g, (pg.get(p.g) || 0) + 1));
  return (PERX = { of, L, pg, enN, EN });
}
const perOf = (ci) => perIdx().of[ci];
const cpN = (ci) => (ci == null || !DB.cps[ci] ? "" : (perOn() && perIdx().EN.get(ci)) || DB.cps[ci][1]);   // ชื่อคู่โอนที่แสดงในผัง / ตารางกรรม : ชื่ออังกฤษที่ยืนยันเลขบัญชีแล้ว = ชื่อไทย (ตารางรายการเดินบัญชีดิบยังแสดงตามธนาคาร)
let FLPRES = null;                                                      // คู่โอนที่อยู่ในชาร์ตตามตัวกรอง (ป้าย "n บัญชี" นับเฉพาะบัญชีที่มีเงินในชาร์ต)
const perNa = (u) => { const p = perIdx().L[u], C = DB.cps, L = FLPRES ? p.cis.filter((ci) => FLPRES.has(ci)) : p.cis; return new Set((L.length ? L : p.cis).map((ci) => { const a = dg(C[ci][0]); return a && !/x/i.test(C[ci][0] || "") ? a : "i" + ci; })).size; };
/* โหมดกล่องเป็นกลุ่ม (เว็บที่เปิด per) : บัญชีที่มี statement แยกกล่องตามชื่อบัญชี ไม่รวมเข้ากล่องประเภท — หลายบัญชีชื่อเดียวกัน = กล่องเดียว "s<k>" (ผู้ใช้สั่ง 11 ธ.ค. 69)
   ใช้ทั้งคอลัมน์บัญชีและเมื่อบัญชีนั้นเป็นคู่โอนในคอลัมน์อื่น ; คู่โอนที่ยังไม่มี statement รวมตามกลุ่มเดิม ; รวมจากชื่อ — ยังไม่ยืนยันว่าเป็นคนเดียวกัน */
let SNX = null, FLSA = null;                                            // FLSA = บัญชีที่มี statement ที่มีเงินในชาร์ตตามตัวกรอง (ป้าย "n บัญชี")
function snIdx() {
  if (SNX) return SNX;
  const of = new Int32Array(DB.accounts.length), L = [], by = new Map(), key = (s) => nkL(String(s || "").replace(NG_CO, "").replace(/\s*เค\s*พาร์ค\s*$/, "")).toLowerCase();
  DB.accounts.forEach((a, i) => { const k = key(a.name) || "#" + dg(a.acc); let u = by.get(k); if (u == null) { by.set(k, (u = L.length)); L.push({ ais: [], g: a.g, name: a.name || `${a.bank} ${a.acc}` }); } of[i] = u; L[u].ais.push(i); });
  return (SNX = { of, L });
}
const snOf = (ai) => snIdx().of[ai];
const snLid = (ci) => { if (perOn()) { const ai = accOfCp(ci); if (ai >= 0) return "s" + snOf(ai); } return flLid(ci); };   // คู่โอนที่เป็นบัญชีมี statement = กล่องรายชื่อ
const snAis = (k) => { const p = snIdx().L[k], A = FLSA ? p.ais.filter((ai) => FLSA.has(ai)) : []; return A.length ? A : p.ais; };
/* โหมดกล่องเป็นกลุ่ม : กล่องประเภทที่แตก (F.spl "g<กลุ่ม>") = รายบุคคล "u<บุคคล>" ; บุคคลที่แตก ("u<บุคคล>") = รายบัญชี "c<คู่โอน>" ; รายบุคคลที่เกินจำนวนกล่อง = "v<กลุ่ม>" */
function flLid(ci) {
  const g = DB.cps[ci][3]; if (!perOn() || !F.spl || !F.spl.size || !F.spl.has("g" + g)) return "g" + g;
  const u = perOf(ci); return F.spl.has("u" + u) && perIdx().L[u].cis.length > 1 ? "c" + ci : "u" + u;
}
function flFam(id) {                                                    // กล่องนี้อยู่ใต้กล่องประเภทที่แตก -> กลุ่ม ; ไม่ใช่ -> null
  if (F.flm === "d" || !F.spl || !F.spl.size) return null;
  const t = id[0], k = +id.slice(1); if (!(id.length > 1) || isNaN(k)) return null;
  if (t === "u") return perIdx().L[k].g; if (t === "v") return k;
  if (t === "c" && DB.cps[k] && F.spl.has("g" + DB.cps[k][3])) return DB.cps[k][3];
  return null;
}
function flowInfo0(id) {
  const t = id[0], k = +id.slice(1);
  if (id === "o" || id === "O") return { lab: "อื่นๆ (รวม)", sub: "", col: "#B0B8C4" };
  if (id === "D") return { lab: DNQ ? DNQ.name : "ผู้บริจาค", sub: "ผู้บริจาค", col: "#F9A825" };
  if (id === "crm") return { lab: "เศษย่อยต่ำกว่า 1 บาทต่อรายการ (กระจายไปหลายรายการ)", sub: "", col: "#CFD8DC" };
  if (id === "rem") return { lab: "ยังไม่พบรายการโอนออกต่อ (คงอยู่ในบัญชี)", sub: "", col: "#90A4AE" };
  if (id === "nst") return { lab: "บัญชีปลายทางไม่มี statement (ไล่ต่อไม่ได้)", sub: "", col: "#B0BEC5" };
  if (id === "ncv") return { lab: "statement ไม่ครอบคลุมช่วงที่เงินเข้า (ต้องขอ statement ช่วงที่ขาด)", sub: "", col: "#FFCC80" };
  if (id === "mix") return { lab: "ขาด — ปนในรายการที่ใหญ่กว่ายอดที่เหลือ (ไม่ไล่ต่อ)", sub: "", col: "#F6C28B" };
  if (id === "ntg") return { lab: "ไม่ถึงปลายทางที่เลือก (ไปที่อื่น / คงอยู่ในบัญชี)", sub: "", col: "#E0E0E0" };
  if (id === "und") return { lab: "ยอดรวมรายย่อย (ไม่มีวันที่รายครั้ง ไล่ต่อไม่ได้)", sub: "", col: "#CFD8DC" };
  if (t === "g" || t === "G") return { lab: DB.groups[k][1].split(" (")[0], sub: "", col: DB.groups[k][2] };
  if (t === "u") { const p = perIdx().L[k], na = perNa(k); return { lab: p.name + (na > 1 ? ` (${na} บัญชี)` : ""), sub: na > 1 ? "รวมบัญชีชื่อเดียวกัน — ยังไม่ยืนยันว่าเป็นคนเดียวกัน" : (() => { const c = DB.cps[p.cis[0]]; return `${c[2]} ${c[0]}`.trim(); })(), col: DB.groups[p.g][2] }; }
  if (t === "s" && id.length > 1 && snIdx().L[k]) { const p = snIdx().L[k], A = snAis(k).map((i) => DB.accounts[i]);   // บัญชีที่มี statement ชื่อเดียวกัน (กล่องเป็นกลุ่ม)
    return { lab: p.name + (A.length > 1 ? ` (${A.length} บัญชี)` : ""), sub: A.slice(0, 2).map((a, j) => (j && a.bank === A[0].bank ? a.acc : `${a.bank} ${a.acc}`)).join(" · ") + (A.length > 2 ? ` +${A.length - 2}` : ""), col: DB.groups[p.g][2], sn: A.length > 1 }; }
  if (t === "v") return { lab: `รายอื่นใน${DB.groups[k][1].split(" (")[0]}`, sub: "", col: DB.groups[k][2] };
  if (t === "c") { const c = DB.cps[k]; return { lab: c[1] || (c[0] ? `${c[2]} ${c[0]}` : DB.groups[c[3]][1].split(" (")[0]), sub: `${c[2]} ${c[0]}`.trim(), col: DB.groups[c[3]][2] }; }
  const a = DB.accounts[k]; return { lab: a.name || `${a.bank} ${a.acc}`, sub: `${a.bank} ${a.acc}`, col: DB.groups[a.g][2] };
}
/* ---------- มุมมองแยกรายการ (ผู้ใช้สั่ง 24 พ.ย. 69 ตามแบบเว็บเคสอื่น "แยกตามกรรม / ภาพรวม"):
   1 รายการ = 1 กล่อง 1 เส้น (ยอด · วันเวลา · ช่องทาง · ลำดับครั้ง n/N ของคู่เดียวกัน) ; บัญชีที่มี statement อยู่กลาง เงินเข้าซ้าย เงินออกขวา
   รายการเกิน FS_MAX แสดงยอดใหญ่สุด FS_MAX รายการ (เรียงตามเวลา) + ป้ายบอกจำนวนที่ไม่แสดง ; มุมมองรวมยอด = ชาร์ตเดิม (ยอดรวม + จำนวนครั้ง) */
const FS_MAX = 160;
function drawFlowSplit(box) {
  const all = [...filterTx()].sort((a, b) => DB.tx[a][1] - DB.tx[b][1] || a - b);
  if (!all.length) { box.innerHTML = '<p class="muted" style="padding:20px">ไม่มีรายการตามตัวกรอง</p>'; return; }
  const over = all.length > FS_MAX, idx = over ? [...all].sort((a, b) => DB.tx[b][3] - DB.tx[a][3]).slice(0, FS_MAX).sort((a, b) => DB.tx[a][1] - DB.tx[b][1] || a - b) : all;
  const runN = new Map(), runI = new Map(), dir = (i) => (IN_K.includes(DB.tx[i][2]) ? 1 : 0);
  for (const i of all) { const k = DB.tx[i][0] + "|" + cpOf(i) + "|" + dir(i); runN.set(k, (runN.get(k) || 0) + 1); runI.set(i, runN.get(k)); }
  const B = new Map();
  for (const i of idx) { const r = DB.tx[i], inn = dir(i); let b = B.get(r[0]); if (!b) B.set(r[0], (b = { ai: r[0], L: [], R: [], vin: 0, vout: 0 })); (inn ? b.L : b.R).push(i); if (inn) b.vin += r[3]; else b.vout += r[3]; }
  const blocks = [...B.values()].sort((a, b) => b.vin + b.vout - (a.vin + a.vout));
  const W = Math.max(960, box.clientWidth), cw = Math.max(240, Math.min(340, Math.floor((W - 320) / 2) - 40)), ch = 48, gp = 6, top = 28, bwM = 220;
  const xL = 6, xR = W - cw - 6, xM = Math.round(W / 2 - bwM / 2), mc = Math.floor(cw / 6.6);
  const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + "…" : String(s));
  let y = top, svg = "";
  const card = (i, x, cy) => { const r = DB.tx[i], c = DB.cps[cpOf(i)], gc = (typeof pcCol === "function" && pcCol("c" + cpOf(i))) || DB.groups[c[3]][2], k = r[0] + "|" + cpOf(i) + "|" + dir(i), N = runN.get(k), iso = min2iso(r[1]);
    const nm = c[1] || (c[0] ? `${c[2]} ${c[0]}` : DB.groups[c[3]][1].split(" (")[0]), sub = `${c[2] || ""} ${c[0] || ""}`.trim(), chn = txCh(i), tg = N > 1 ? `${runI.get(i)}/${N}` : "";
    const tip = `${dir(i) ? "รับโอนจาก" : "โอนออกไป"} ${nm}${sub ? " " + sub : ""} · ${fmt(r[3])} บาท · ${dTh(iso)} ${txT(i)}${chn ? " · " + chn : ""}${tg ? ` · ครั้งที่ ${tg} ของคู่นี้ (ตามตัวกรอง)` : ""} · กด = ไล่เงินเป็นทอดจากรายการนี้`;
    return `<g class="fsc" data-ti="${i}" data-tip="${esc(tip)}"><rect x="${x}" y="${cy}" width="${cw}" height="${ch}" rx="7" class="fscb" stroke="${gc}"/><rect x="${x}" y="${cy}" width="5" height="${ch}" rx="2" fill="${gc}"/>` +
      `<text x="${x + 11}" y="${cy + 15}" class="fl1">${esc(cut(nm, mc - (tg ? 6 : 0)))}</text>${tg ? `<g class="ftg"><rect x="${x + cw - 8 - (8 + tg.length * 6)}" y="${cy + 4}" width="${8 + tg.length * 6}" height="14" rx="3"/><text x="${x + cw - 8 - (8 + tg.length * 6) / 2}" y="${cy + 15}" text-anchor="middle">${tg}</text></g>` : ""}` +
      `<text x="${x + 11}" y="${cy + 29}" class="fl2"><tspan class="fsa" fill="${dir(i) ? "#1565C0" : "#B3261E"}">${fmt(r[3])}</tspan> · ${dtCi(i)}</text>` +
      `<text x="${x + 11}" y="${cy + 42}" class="fl2">${esc(cut([sub, chn].filter(Boolean).join(" · "), mc + 4))}</text></g>`; };
  for (const b of blocks) {
    const n = Math.max(b.L.length, b.R.length, 1), h = n * (ch + gp) - gp, a = DB.accounts[b.ai], col = (typeof pcCol === "function" && pcCol("a" + b.ai)) || DB.groups[a.g][2], bh = Math.max(h, 70), by = y;
    const lay = (L) => L.map((i, j) => by + (bh - (L.length * (ch + gp) - gp)) / 2 + j * (ch + gp));
    const yl = lay(b.L), yr = lay(b.R), am = (k, L) => by + 8 + ((k + 0.5) * (bh - 16)) / Math.max(1, L.length);
    b.L.forEach((i, j) => { const y0 = yl[j] + ch / 2, y1 = am(j, b.L), x0 = xL + cw, x1 = xM, mx = (x0 + x1) / 2, gc = DB.groups[DB.cps[cpOf(i)][3]][2];
      svg += `<path class="fl" d="M${x0},${y0.toFixed(1)} C${mx},${y0.toFixed(1)} ${mx},${y1.toFixed(1)} ${x1},${y1.toFixed(1)}" stroke="${gc}" stroke-width="2" fill="none"/>` + card(i, xL, yl[j]); });
    b.R.forEach((i, j) => { const y0 = am(j, b.R), y1 = yr[j] + ch / 2, x0 = xM + bwM, x1 = xR, mx = (x0 + x1) / 2;
      svg += `<path class="fl" d="M${x0},${y0.toFixed(1)} C${mx},${y0.toFixed(1)} ${mx},${y1.toFixed(1)} ${x1},${y1.toFixed(1)}" stroke="${col}" stroke-width="2" fill="none"/>` + card(i, xR, yr[j]); });
    const cy = by + bh / 2, an = cut(a.name || "", 30);
    svg += `<g data-tip="${esc(`${a.name} ${a.bank} ${a.acc} · เงินเข้า ${fmt(b.vin)} บาท (${b.L.length} รายการ) · เงินออก ${fmt(b.vout)} บาท (${b.R.length} รายการ)`)}"><rect x="${xM}" y="${by}" width="${bwM}" height="${bh}" rx="9" fill="${col}"/>` +
      `<text x="${xM + bwM / 2}" y="${cy - 10}" text-anchor="middle" class="fsm" fill="${inkOn(col)}">${esc(an)}</text><text x="${xM + bwM / 2}" y="${cy + 6}" text-anchor="middle" class="fsm2" fill="${inkOn(col)}">${esc(a.bank)} ${esc(a.acc)}</text>` +
      `<text x="${xM + bwM / 2}" y="${cy + 21}" text-anchor="middle" class="fsm2" fill="${inkOn(col)}">เข้า ${M(b.vin)} (${b.L.length}) · ออก ${M(b.vout)} (${b.R.length})</text></g>`;
    y += bh + 22;
  }
  const hd = `<text x="${xL}" y="15" class="flh">เงินเข้าจาก (รายรายการ)</text><text x="${xM + bwM / 2}" y="15" text-anchor="middle" class="flh">บัญชี (statement)</text><text x="${xR}" y="15" class="flh">เงินออกไป (รายรายการ)</text>`;
  const note = over ? `<div class="flnote">${IC("info", 14)} มี ${fmt0(all.length)} รายการตามตัวกรอง · แสดงยอดใหญ่สุด ${FS_MAX} รายการ (เรียงตามเวลา) · ตัวเลข n/N นับจากทุกรายการตามตัวกรอง — กรองเพิ่ม (ช่วงเวลา / บัญชี / ค้นหาคู่โอน) เพื่อดูครบ หรือสลับเป็น "รวมยอด"</div>` : "";
  box.innerHTML = note + `<svg width="${W}" height="${Math.ceil(y)}" viewBox="0 0 ${W} ${Math.ceil(y)}">${hd}${svg}</svg>`;
}
/* ---------- ชาร์ตแยกรายบัญชี ครบทุกเส้น (ผู้ใช้สั่ง 25 พ.ย. 69 "ทำชาร์ตแยกรายบัญชีในหน้าวิเคราะห์ด้วย") ----------
   ข้อมูลชุดเดียวกับรายงานชุดสอบปากคำ (wpack.js wpBuild) ; 1 กล่อง = 1 บัญชี แม้ชื่อเดียวกัน ; ทุกเส้นมีป้ายยอด ; ไม่ตัด/ไม่รวมกล่อง
   เงินเข้าจาก (ซ้าย) -> บัญชีตามตัวกรอง (กลาง) -> เงินออกไป (ขวา) + ส่วนโอนระหว่างบัญชีของตนเอง ; ชื่อบัญชีเด่นกว่าเลขบัญชี ; กดเส้น/กล่อง = รายการย่อย */
let FA = null, FA_OK = "", FA_IDX = [];   // FA_IDX = รายการตามตัวกรองของหน้าวิเคราะห์ (ตั้งใน upd)
const FA_WARN = 1500;
function faCol(e) { const pc = !e.col && !e.cash && typeof pcColN === "function" ? pcColN(e.name, e.acc) : ""; return pc ? pc : e.col ? e.col : e.cash ? "#9E9E9E" : (DB.groups[e.g] ? DB.groups[e.g][2] : "#78909C"); }
function faBlock(inE, outE, y0, Wd, heads, full) {
  // full = [เส้นเข้าทั้งหมด, เส้นออกทั้งหมด] เมื่อผู้ใช้เลือกแสดงบางเส้น (อันดับแรก / ยอดต่อเส้น) : กล่องกลาง (บัญชีตามตัวกรอง) ยังแสดงยอดเต็มและครบทุกบัญชี ; วาดเฉพาะเส้นที่เลือก
  const L = new Map(), Mm = new Map(), R = new Map(), ES = [];
  const nd = (m, e) => { const k = wpAk(e); let n = m.get(k); if (!n) m.set(k, (n = { k, e, v: 0, n: 0, vi: 0, vo: 0, ni: 0, no: 0, ins: [], outs: [], all: [] })); if (!n.e.st && e.st) n.e = e; return n; };
  if (full) { full[0].forEach((x) => { const B = nd(Mm, x.b); B.vi += x.v; B.ni += x.n; B.all.push(x); }); full[1].forEach((x) => { const A = nd(Mm, x.a); A.vo += x.v; A.no += x.n; A.all.push(x); }); }
  inE.forEach((x) => { const A = nd(L, x.a), B = nd(Mm, x.b), o = { x, A, B, side: 0 }; A.v += x.v; A.n += x.n; A.vo += x.v; A.no += x.n; if (!full) { B.vi += x.v; B.ni += x.n; } A.outs.push(o); B.ins.push(o); ES.push(o); });
  outE.forEach((x) => { const A = nd(Mm, x.a), B = nd(R, x.b), o = { x, A, B, side: 1 }; if (!full) { A.vo += x.v; A.no += x.n; } B.v += x.v; B.n += x.n; B.vi += x.v; B.ni += x.n; A.outs.push(o); B.ins.push(o); ES.push(o); });
  const M_ = [...Mm.values()].sort((a, b) => b.vi + b.vo - (a.vi + a.vo)), mi = new Map(M_.map((n, k) => [n.k, k]));
  const bary = (n, list, f) => { let s = 0, w = 0; for (const o of list) { const v = o.x.v || 1; s += mi.get(f(o).k) * v; w += v; } return w ? s / w : 0; };
  const Ls = [...L.values()].map((n) => ({ n, b: bary(n, n.outs, (o) => o.B) })).sort((a, b) => a.b - b.b || b.n.v - a.n.v).map((x) => x.n);
  const Rs = [...R.values()].map((n) => ({ n, b: bary(n, n.ins, (o) => o.A) })).sort((a, b) => a.b - b.b || b.n.v - a.n.v).map((x) => x.n);
  const sxOf = (n) => { if (n.sx == null) { n.su = window.susOf && !n.e.cash ? susOf(n.e.acc, n.e.name) : null; n.sx = n.su ? 20 : 0; } return n.sx; };   // กล่องผู้ต้องหาสูงขึ้นสำหรับป้ายแดง (susmark.js ; ภาพ 6)
  const PH = 18, hOf = (m) => Math.max(62, 50 + m * PH), GAP = 10, bw = 300, xL = 4, xM = Math.round(Wd / 2 - bw / 2), xR = Wd - bw - 4, top = y0 + 26;
  const stack = (arr, hf) => { let y = top; arr.forEach((n) => { n.h = hf(n); n.y = y; y += n.h + GAP; }); return y; };
  const yb = Math.max(stack(Ls, (n) => hOf(n.outs.length) + sxOf(n)), stack(M_, (n) => hOf(Math.max(n.ins.length, n.outs.length, 0.2)) + sxOf(n)), stack(Rs, (n) => hOf(n.ins.length) + sxOf(n)));
  const ord = (arr) => new Map(arr.map((n, k) => [n.k, k])), oL = ord(Ls), oR = ord(Rs);
  const pOut = new Map(), pIn = new Map();
  Ls.forEach((n) => n.outs.slice().sort((a, b) => mi.get(a.B.k) - mi.get(b.B.k)).forEach((o, j) => pOut.set(o, n.y + n.sx + 58 + j * PH)));
  M_.forEach((n) => { n.ins.slice().sort((a, b) => oL.get(a.A.k) - oL.get(b.A.k)).forEach((o, j) => pIn.set(o, n.y + n.sx + 58 + j * PH));
    n.outs.slice().sort((a, b) => oR.get(a.B.k) - oR.get(b.B.k)).forEach((o, j) => pOut.set(o, n.y + n.sx + 58 + j * PH)); });
  Rs.forEach((n) => n.ins.slice().sort((a, b) => mi.get(a.A.k) - mi.get(b.A.k)).forEach((o, j) => pIn.set(o, n.y + n.sx + 58 + j * PH)));
  const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + "…" : String(s)), mc = Math.floor(bw / 7.4);
  const lab = (e) => (e.cash ? e.name : e.name || "(ไม่ระบุชื่อ)"), sub = (e) => (e.cash ? "" : `${e.bank || ""} ${e.acc || ""}`.trim() || "(ไม่ระบุเลขบัญชี)");
  let s = `<text x="${xL}" y="${y0 + 15}" class="flh">${heads[0]}</text><text x="${xM + bw / 2}" y="${y0 + 15}" text-anchor="middle" class="flh">${heads[1]}</text>${heads[2] ? `<text x="${xR + bw}" y="${y0 + 15}" text-anchor="end" class="flh">${heads[2]}</text>` : ""}`;
  ES.forEach((o, idx) => { const x0 = o.side ? xM + bw : xL + bw, x1 = o.side ? xR : xM, y_0 = pOut.get(o), y_1 = pIn.get(o), mx = (x0 + x1) / 2, c = faCol(o.A.e), id = FA.E.push(o.x) - 1;
    const tip = `${lab(o.A.e)} ${sub(o.A.e)} → ${lab(o.B.e)} ${sub(o.B.e)} : ${fmt(o.x.v)} บาท (${fmt0(o.x.n)} ครั้ง) · กด = รายการย่อย`;
    s += `<path class="fl" d="M${x0},${y_0} C${mx},${y_0} ${mx},${y_1} ${x1 - 6},${y_1}" stroke="${c}" stroke-width="1.7" fill="none" data-fae="e:${id}" data-tip="${esc(tip)}"/><path d="M${x1},${y_1} l-7,-4 v8 z" fill="${c}"/>`;
    o.lab = `<text x="${x0 + 5}" y="${y_0 - 4}" class="fal" fill="${c}" data-fae="e:${id}" data-tip="${esc(tip)}">${fmt(o.x.v)} (${fmt0(o.x.n)})</text>`; });
  const box = (n, x, mid) => { const c = faCol(n.e), z = (window.susFa && susFa(n, x, mid, c)) || { s: "", dx: 0, p: "" }, zc = Math.round(z.dx / 7.4), ink = mid ? inkOn(c) : null, nid = FA.N.push(mid && full ? n.all : n.ins.concat(n.outs).map((o) => o.x)) - 1;
    const tot = mid ? `เข้า ${M(n.vi)} (${fmt0(n.ni)}) · ออก ${M(n.vo)} (${fmt0(n.no)})` : `${fmt(n.v)} บาท · ${fmt0(n.n)} ครั้ง`;
    const sv_ = (A) => A.reduce((t, o) => t + o.x.v, 0), shown = mid && full && !full.dn ? ` · เส้นที่แสดงในชาร์ต: เข้า ${fmt(sv_(n.ins))} บาท (${fmt0(n.ins.length)} เส้น) · ออก ${fmt(sv_(n.outs))} บาท (${fmt0(n.outs.length)} เส้น)` : "";
    const tip = `${lab(n.e)} ${sub(n.e)} · ${mid ? `รับเข้า ${fmt(n.vi)} บาท (${fmt0(n.ni)} ครั้ง) · โอนออก ${fmt(n.vo)} บาท (${fmt0(n.no)} ครั้ง)${shown}` : `${fmt(n.v)} บาท (${fmt0(n.n)} ครั้ง)`} · กด = รายการย่อย`;
    return `<g class="fab" data-fae="n:${nid}" data-tip="${esc(tip)}"><rect x="${x}" y="${n.y}" width="${bw}" height="${n.h}" rx="8" fill="${mid ? c : c}" fill-opacity="${mid ? 1 : 0.13}" stroke="${c}" stroke-width="1.5"/>${mid ? "" : `<rect x="${x}" y="${n.y + 5}" width="5" height="${n.h - 10}" rx="2" fill="${c}"/>`}` +
      `${z.s}<text x="${x + 12 + z.dx}" y="${n.y + 18}" class="fan"${ink ? ` style="fill:${ink}"` : ""}>${esc(cut(lab(n.e), mc - 2 - zc))}</text>` +
      `<text x="${x + 12 + z.dx}" y="${n.y + 34}" class="fas"${ink ? ` style="fill:${ink}"` : ""}>${esc(cut(sub(n.e), mc + 6 - zc))}</text>` +
      `<text x="${x + 12 + z.dx}" y="${n.y + 49}" class="fat"${ink ? ` style="fill:${ink}"` : ""}>${esc(tot)}</text>${z.p}</g>`; };
  Ls.forEach((n) => (s += box(n, xL))); M_.forEach((n) => (s += box(n, xM, 1))); Rs.forEach((n) => (s += box(n, xR)));
  ES.forEach((o) => (s += o.lab));
  return { svg: s, y: yb };
}
/* เลือกเส้นที่แสดง (ผู้ใช้สั่ง 7 ธ.ค. 69): F.fat = n อันดับแรกของแต่ละฝั่ง (0 = ทั้งหมด) / F.fav = ยอดต่อเส้นขั้นต่ำ (0 = ทุกยอด) — ค่าเริ่มต้นครบทุกเส้น
   เปลี่ยนเฉพาะเส้นที่วาดในชาร์ตนี้ ; กล่องบัญชีตามตัวกรองยังแสดงยอดเต็ม ; ป้ายสรุปบอกจำนวน/ยอดที่ไม่แสดงเสมอ ; ตาราง การ์ด รายงานชุดสอบปากคำ ยังครบทุกยอด
   ตัวเลือก FA_TOP / FA_PRE ประกาศไว้ต้นส่วนหน้าวิเคราะห์ (ใกล้ FL_ALL) */
function drawFlowAcc(box) {
  if (typeof wpBuild !== "function") { box.innerHTML = '<p class="muted" style="padding:20px">กำลังโหลด…</p>'; return; }
  const W = wpBuild({ IDX: FA_IDX }), nAll = W.eI.length + W.eO.length + W.eS.length;
  const fat = F.fat || 0, fav = F.fav || 0, lim = !!(fat || fav);
  const pick = (E) => { let r = fav ? E.filter((e) => e.v >= fav) : E; if (fat) r = r.slice(0, fat); return r; };   // เส้นจาก wpBuild เรียงยอดมาก -> น้อยแล้ว
  const kI = lim ? pick(W.eI) : W.eI, kO = lim ? pick(W.eO) : W.eO, kS = lim ? pick(W.eS) : W.eS, nE = kI.length + kO.length + kS.length;
  const key = `${FA_IDX.length}|${nE}|${W.S.inV}|${W.S.outV}|${fat}|${fav}`;
  const dn = F.dn && DNT ? DNT : null;
  // โหมดไล่เงินผู้บริจาค (ผู้ใช้ถาม 7 ธ.ค. 69 "แยกรายบัญชีไม่พบเงินจากผู้บริจาค"): เงินบริจาครายครั้งอยู่ในไฟล์ผู้บริจาค ไม่ใช่ตารางรายการ (ตารางรายการเก็บเป็นยอดรวมรายเดือน)
  //   -> เติมเส้น ผู้บริจาค -> บัญชีรับบริจาค จาก DNT.dons ; บัญชีที่เงินผ่าน (รับจากทอดก่อนแล้วโอนต่อ) แสดงยอดเข้าในกล่องจากเส้นทอดก่อน (ไม่วาดเส้นซ้ำ)
  const dE = [];
  if (dn) { const by = new Map(); for (const d of dn.dons || []) { let o = by.get(d.ai); if (!o) by.set(d.ai, (o = { v: 0, n: 0, t: [] })); o.v += d.amt; o.n++; o.t.push(d); }
    const gd = DB.groups.findIndex((x) => x[0] === "don"), D_ = { name: dn.name || "ผู้บริจาค", bank: "", acc: "", g: gd >= 0 ? gd : 0, st: 0, col: "#F9A825" };
    for (const [ai, o] of by) { const ac = DB.accounts[ai]; dE.push({ a: D_, b: { name: ac.name, bank: ac.bank, acc: ac.acc, g: ac.g, ai, st: 1 }, v: o.v, n: o.n, pk: new Set(), dn: o.t }); }
    dE.sort((x, y) => y.v - x.v); }
  const ban = dn ? dnBanner(dn, null) : "";
  if (!nAll && !dE.length) { box.innerHTML = ban + '<p class="muted" style="padding:20px">ไม่มีรายการตามตัวกรอง</p>'; return; }
  const sv = (E) => E.reduce((t, e) => t + e.v, 0), pc = (a, b) => (b ? ` (${((a / b) * 100).toFixed(1)}%)` : "");
  const limTxt = [fat ? `${fat} อันดับแรกของแต่ละฝั่ง` : "", fav ? `เส้นที่ยอด ≥ ${fmt0(fav)} บาท` : ""].filter(Boolean).join(" · ");
  const allBtn = `<button class="chip" data-fatall="1">แสดงครบทุกเส้น</button>`;
  if (!nE) { box.innerHTML = ban + `<div class="flnote">${IC("info", 14)} ไม่มีเส้นที่ตรงเงื่อนไข (${limTxt}) จาก ${fmt0(nAll)} เส้นตามตัวกรอง — ยอดต่อเส้นสูงสุด ${fmt(Math.max(0, ...[W.eI, W.eO, W.eS].map((E) => (E[0] ? E[0].v : 0))))} บาท · ลดยอดขั้นต่ำ หรือ ${allBtn}</div>`; return; }
  if (nE > FA_WARN && FA_OK !== key) { box.innerHTML = ban + `<div class="flnote">${IC("info", 14)} ตัวกรองนี้มี ${fmt0(nE)} เส้น (แยกรายบัญชี) — ชาร์ตจะยาวมากและใช้เวลาวาด · กรองเพิ่ม (ค้นหาชื่อ / บัญชี / ช่วงเวลา) หรือเลือก ${FA_TOP.map((n) => `<button class="chip" data-sid="flA" data-sv="${n}">${n} อันดับแรก</button>`).join(" ")} หรือ <button class="chip" data-faall="${esc(key)}">แสดงครบทุกเส้น</button></div>`; return; }
  FA = { W, E: [], N: [] };
  const help = infoI("1 กล่อง = 1 บัญชี (ชื่อเดียวกันแต่คนละบัญชีแยกกล่อง) · ป้ายบนเส้น = ยอดของคู่บัญชีนั้น (จำนวนครั้ง) · สีเส้น = สีกล่องต้นทาง · กดเส้นหรือกล่อง = รายการย่อย · ข้อมูลชุดเดียวกับรายงานชุดสอบปากคำ · แถวมุมมอง \"แสดง\" เลือก 10 / 20 / 30 อันดับแรก (นับแยกฝั่งเงินเข้า / เงินออก / โอนระหว่างบัญชีของตนเอง) หรือยอดต่อเส้นขั้นต่ำ (ยอดรวมของคู่บัญชีนั้น ไม่ใช่ยอดรายครั้ง) — เปลี่ยนเฉพาะเส้นที่วาดในชาร์ตนี้ กล่องบัญชีตามตัวกรองยังแสดงยอดเต็ม ตาราง การ์ด และรายงานชุดสอบปากคำยังครบทุกยอด");
  let sum;
  const dnV = dE.reduce((t, e) => t + e.v, 0), dnN = dE.reduce((t, e) => t + e.n, 0);
  if (dn) sum = `<div class="flnote flv">${vPill("", "แยกรายบัญชี", "y")}${vPill("บริจาคเข้า", `${M(dnV)} · ${fmt0(dE.length)} เส้น`, "y", `เงินบริจาคเข้า ${fmt(dnV)} บาท (${fmt0(dnN)} ครั้งที่มีวันเวลา)`)}${dn.undated > 0.005 ? vPill("ไม่มีวันเวลา", M(dn.undated), "mu", `ไม่มีวันเวลา ${fmt(dn.undated)} บาท (ไล่ไม่ได้)`) : ""}${vPill("เงินออกรวมทุกทอด", `${M(sv(kO))} · ${fmt0(kO.length)}${lim ? "/" + fmt0(W.eO.length) : ""} เส้น`, "r", `${fmt(sv(kO))} บาท — นับทุกบัญชีที่เงินผ่าน`)}${dn.ov > 0.5 ? vPill("เกิน", M(dn.ov), "o", `เกินยอดที่รับ ${fmt(dn.ov)} บาท`) : ""}${dn.sh > 0.5 ? vPill("ขาด", M(dn.sh), "r", `ขาด ${fmt(dn.sh)} บาท`) : ""}${lim ? allBtn : ""}${infoI("ยอดเงินออกนับทุกบัญชีที่เงินผ่าน — มากกว่ายอดบริจาคได้เมื่อเงินโอนต่อหลายทอด · กล่องกลาง: เข้า = รับจากทอดก่อน · ออก = โอนต่อ · ยอดเต็มรายการ ไม่ตัด")}${help}</div>`;
  else if (!lim) sum = `<div class="flnote flv">${vPill("", "แยกรายบัญชี · ครบทุกเส้น", "y")}${vPill("เงินเข้า", `${M(W.S.inV)} · ${fmt0(W.eI.length)} เส้น`, "bl", fmt(W.S.inV) + " บาท")}${vPill("เงินออก", `${M(W.S.outV)} · ${fmt0(W.eO.length)} เส้น`, "r", fmt(W.S.outV) + " บาท")}${W.eS.length ? vPill("โอนระหว่างบัญชีของตนเอง", `${M(W.S.selfV)} · ${fmt0(W.eS.length)} เส้น`, "", fmt(W.S.selfV) + " บาท") : ""}${help}</div>`;
  else { const part = (lab, K, E, c) => (E.length ? vPct(lab, sv(K), sv(E), K.length, E.length, c) : "");
    const hidN = nAll - nE, hidV = sv(W.eI) + sv(W.eO) + sv(W.eS) - sv(kI) - sv(kO) - sv(kS);
    const ps = part("เงินเข้า", kI, W.eI, "bl") + part("เงินออก", kO, W.eO, "r") + part("โอนระหว่างบัญชีของตนเอง", kS, W.eS, "");
    sum = `<div class="flnote flv">${vPill("แสดงเฉพาะ", limTxt, "y")}${ps}${hidN ? vPill("ไม่แสดง", `${fmt0(hidN)} เส้น · ${M(hidV)}`, "r", `ไม่แสดง ${fmt0(hidN)} เส้น ${fmt(hidV)} บาท`) : vPill("", "ครบทุกเส้นแล้ว", "g")}${allBtn}${help}</div>`; }
  const Wd = Math.max(1280, box.clientWidth);
  let fullX = lim ? [W.eI, W.eO] : null;
  if (dn) { const allO = lim ? W.eO : kO, mids = new Set([...allO.map((e) => wpAk(e.a)), ...dE.map((e) => wpAk(e.b))]);
    fullX = [[...dE, ...(lim ? W.eI : kI), ...allO.filter((e) => mids.has(wpAk(e.b)))], allO]; fullX.dn = 1; }
  const b1 = faBlock(dn ? [...dE, ...kI] : kI, kO, 0, Wd, [dn ? "ผู้บริจาค" : "เงินเข้าจาก (แยกรายบัญชี)", dn ? "บัญชีที่เงินบริจาคผ่าน (ทุกทอด)" : "บัญชีตามตัวกรอง", dn ? "โอนต่อไป (แยกรายบัญชี)" : "เงินออกไป (แยกรายบัญชี)"], fullX);
  let svg = b1.svg, H = b1.y;
  if (W.eS.length) { const b2 = faBlock(kS, [], H + 24, Wd, ["โอนระหว่างบัญชีของตนเอง — บัญชีต้นทาง", "บัญชีปลายทาง", ""], lim ? [W.eS, []] : null); svg += `<line x1="0" x2="${Wd}" y1="${H + 12}" y2="${H + 12}" stroke="var(--line,#ccc)" stroke-dasharray="4 4"/>` + b2.svg; H = b2.y; }
  box.innerHTML = ban + sum + `<svg width="${Wd}" height="${Math.ceil(H + 10)}" viewBox="0 0 ${Wd} ${Math.ceil(H + 10)}">${svg}</svg>`;
}
function faOpen(id) {
  if (!FA) return;
  const [t, k] = id.split(":"), E = t === "e" ? [FA.E[+k]] : FA.N[+k] || []; if (!E.length) return;
  if (t === "e" && E[0] && E[0].dn) { const e = E[0], L = e.dn.slice().sort((x, y) => x.t - y.t), hm = (m) => { const r = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(r / 60)).padStart(2, "0") + ":" + String(r % 60).padStart(2, "0"); };
    openModal(`<h3>${IC("users", 18)} เงินบริจาครายครั้ง</h3><p class="muted" style="margin:0 0 6px;font-size:.86rem">${esc(e.a.name)} → ${esc(e.b.name)} · ${esc(e.b.bank || "")} ${esc(e.b.acc || "")} · ${fmt0(L.length)} ครั้ง · ${fmt(e.v)} บาท (จากไฟล์ผู้บริจาค)</p>
      <div class="tblwrap" style="max-height:60vh"><table class="tbl"><thead><tr><th>วันเวลา</th><th class="r">ยอดเงิน</th></tr></thead><tbody>${L.map((d) => `<tr><td>${dTh(min2iso(Math.floor(d.t)))} ${hm(d.t)}</td><td class="r amt-in">${fmt(d.amt)}</td></tr>`).join("")}</tbody></table></div>
      <div class="modal-foot"><button class="btn" onclick="closeModal()">ปิด</button></div>`); return; }
  const seen = new Set(), I = [];
  for (const e of E) for (const pk of e.pk) { const p = FA.W.P.get(pk); if (p) for (const i of p.I) if (!seen.has(i)) { seen.add(i); I.push(i); } }
  I.sort((a, b) => DB.tx[a][1] - DB.tx[b][1] || a - b);
  const amt = (i) => (TXV ? TXV.get(i) || 0 : DB.tx[i][3]), tot = I.reduce((s, i) => s + amt(i), 0), e0 = E[0];
  const nm = (e) => (e.cash ? e.name : `${e.name || "(ไม่ระบุชื่อ)"} · ${e.bank || ""} ${e.acc || ""}`.trim());
  const title = t === "e" ? `${nm(e0.a)} → ${nm(e0.b)}` : `${E.length} เส้นของกล่องนี้`;
  openModal(`<h3>${IC("list", 18)} รายการย่อย</h3><p class="muted" style="margin:0 0 6px;font-size:.86rem">${esc(title)} · ${fmt0(I.length)} รายการ · ${fmt(tot)} บาท</p>
    <div class="tblwrap" style="max-height:60vh"><table class="tbl dtx"><thead><tr><th>วันเวลา</th><th>ผู้โอน</th><th>ผู้รับ</th><th>ช่องทาง</th><th class="r">ยอดเงิน</th></tr></thead><tbody>${I.map((i) => { const [fr, to] = wpSides(i);
      return `<tr class="click" data-dti="${i}"><td>${esc(dtTi(i))}</td><td>${esc(fr.name)}<br><small class="muted">${esc(fr.bank)} ${esc(fr.acc)}</small></td><td>${esc(to.name)}<br><small class="muted">${esc(to.bank)} ${esc(to.acc)}</small></td><td><small>${esc(txCh(i) || DB.kinds[DB.tx[i][2]].split(" (")[0])}</small></td><td class="r ${IN_K.includes(DB.tx[i][2]) ? "amt-in" : "amt-out"}">${fmt(amt(i))}</td></tr>`; }).join("")}</tbody></table></div>
    <div class="modal-foot"><button class="btn" onclick="closeModal()">ปิด</button></div>`, "wide xw");
  const tb = $("#modalBox table"); if (tb) tb.onclick = (ev) => { const r = ev.target.closest("[data-dti]"); if (r) txModal(+r.dataset.dti); };
}
/* ---------- เส้นเวลา 2 ฝั่ง (ผู้ใช้เลือกจากภาพข้อเสนอ 7 ธ.ค. 69) ----------
   แกนนอน = เวลา (ปี / ไตรมาส / เดือน / วัน / ชั่วโมง ตามช่วงของรายการ หรือที่ผู้ใช้เลือก) ; แท่งขึ้น = เงินออกจากฝั่งบัญชีตามตัวกรอง ; แท่งลง = เงินเข้า
   รายการชุดเดียวกับตาราง (ครบทุกยอด) ; โหมด "ทั้งกลุ่ม": แถวที่เห็นจาก statement ของอีกฝั่งกลับทิศให้เป็นมุมมองของฝั่งที่เลือก ; กดแท่ง = กรองช่วงเวลานั้นทั้งหน้า (ย้อนกลับได้) */
const FT_GN = { y: "รายปี", q: "รายไตรมาส", m: "รายเดือน", d: "รายวัน", h: "รายชั่วโมง" }, FT_ORD = ["h", "d", "m", "q", "y"], FT_MAX = 370;
function drawFlowTime(box) {
  const I = FA_IDX && FA_IDX.length ? FA_IDX : filterTx();
  if (!I.length) { box.innerHTML = '<p class="muted" style="padding:20px">ไม่มีรายการตามตัวกรอง</p>'; return; }
  const gxOn = !!(F.gx && F.gx.size), side = F.accs.size > 0 || gxOn, own = (ai) => !side || F.accs.has(ai) || (gxOn && F.gx.has(DB.accounts[ai].g));
  const gl = (gi) => DB.groups[gi][1].split(" (")[0], p2 = (x) => String(x).padStart(2, "0");
  let t0 = Infinity, t1 = -Infinity; for (const i of I) { const t = DB.tx[i][1]; if (t < t0) t0 = t; if (t > t1) t1 = t; }
  const days = (t1 - t0) / 1440, auto = days > 2920 ? "y" : days > 900 ? "q" : days > 92 ? "m" : days > 2 ? "d" : "h", want = F.flg && F.flg !== "a" ? F.flg : auto;
  const bi = (t, g) => { if (g === "h") return Math.floor(t / 60); if (g === "d") return Math.floor(t / 1440); const d = new Date((t + T0) * 60000), y = d.getUTCFullYear(), m = d.getUTCMonth(); return g === "m" ? y * 12 + m : g === "q" ? y * 4 + Math.floor(m / 3) : y; };
  let g = want; while (g !== "y" && bi(t1, g) - bi(t0, g) + 1 > FT_MAX) g = FT_ORD[FT_ORD.indexOf(g) + 1];
  const k0 = bi(t0, g), n = bi(t1, g) - k0 + 1, B = Array.from({ length: n }, () => [0, 0, 0, 0]);   // ต่อช่วง: ยอดออก ครั้ง ยอดเข้า ครั้ง
  const S = [{ v: 0, n: 0, a: -1, b: -1 }, { v: 0, n: 0, a: -1, b: -1 }], XS = new Set(), YS = new Set();   // 0 = ออกจากฝั่งบัญชี / 1 = เข้า ; คีย์ฝั่ง: ลบ = บัญชี statement / บวก = คู่โอน
  for (const i of I) { const r = DB.tx[i], inn = IN_K.includes(r[2]), o = own(r[0]), out = o ? !inn : inn, c = r[5] || 1, b = B[bi(r[1], g) - k0], s = S[out ? 0 : 1], ci = cpOf(i);
    if (out) { b[0] += r[3]; b[1] += c; } else { b[2] += r[3]; b[3] += c; }
    s.v += r[3]; s.n += c; if (s.a < 0 || r[1] < DB.tx[s.a][1]) s.a = i; if (s.b < 0 || r[1] > DB.tx[s.b][1]) s.b = i;
    XS.add(o ? -1 - r[0] : ci); YS.add(o ? ci : -1 - r[0]); }
  const ent = (k) => { if (k < 0) { const a = DB.accounts[-1 - k]; return ["n" + dg(a.acc), `${a.name} ${a.bank} ${a.acc}`, a.g]; } const c = DB.cps[k]; return [cpK(k), `${c[1] || gl(c[3])}${c[0] ? ` ${c[2] || ""} ${c[0]}` : ""}`.replace(/\s+/g, " ").trim(), c[3]]; };
  const sideOf = (K, many) => { const m = new Map(); for (const k of K) { const e = ent(k); if (!m.has(e[0])) m.set(e[0], e); } const v = [...m.values()], gs = [...new Set(v.map((e) => e[2]))];
    return { lab: v.length === 1 ? v[0][1] : gs.length === 1 ? `${gl(gs[0])} (${fmt0(v.length)} บัญชี)` : `${many} (${fmt0(v.length)} บัญชี)`, col: gs.length === 1 ? DB.groups[gs[0]][2] : "" }; };
  const X = sideOf(XS, side ? "บัญชีตามตัวกรอง" : "บัญชีที่มี statement"), Y = sideOf(YS, F.cpg.size || (F.cpa && F.cpa.size) || F.q ? "คู่โอนตามตัวกรอง" : "คู่โอนทั้งหมด");
  let cx = X.col || "#B3261E", cy = Y.col || "#1565C0"; if (String(cx).toLowerCase() === String(cy).toLowerCase()) { cx = "#B3261E"; cy = "#1565C0"; }   // สีแท่ง = สีกลุ่มของฝั่งที่เงินออก (หลายกลุ่ม = แดง ออก / น้ำเงิน เข้า)
  const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
  const rng = (k) => (g === "h" ? [iso((k * 60 + T0) * 60000), iso((k * 60 + T0) * 60000)] : g === "d" ? [iso((k * 1440 + T0) * 60000), iso((k * 1440 + T0) * 60000)]
    : g === "m" ? [iso(Date.UTC(Math.floor(k / 12), k % 12, 1)), iso(Date.UTC(Math.floor(k / 12), (k % 12) + 1, 0))] : g === "q" ? [iso(Date.UTC(Math.floor(k / 4), (k % 4) * 3, 1)), iso(Date.UTC(Math.floor(k / 4), (k % 4) * 3 + 3, 0))] : [k + "-01-01", k + "-12-31"]);
  const yy = (y) => String(y + 543).slice(2), qL = (k) => `${MTH[(k % 4) * 3 + 1]}–${MTH[(k % 4) * 3 + 3]}`;
  const full = (k) => (g === "h" ? `${dTh(rng(k)[0])} ${p2(k % 24)}:00–${p2(k % 24)}:59` : g === "d" ? dTh(rng(k)[0]) : g === "m" ? dTh(rng(k)[0].slice(0, 7)) : g === "q" ? `${qL(k)} ${yy(Math.floor(k / 4))}` : `ปี ${k + 543}`);
  const grp = (k) => (g === "h" ? Math.floor(k / 24) : g === "d" ? rng(k)[0].slice(0, 7) : g === "m" ? Math.floor(k / 12) : g === "q" ? Math.floor(k / 4) : "");
  const grpL = (k) => (g === "h" ? dTh(rng(k)[0]) : g === "d" ? dTh(rng(k)[0].slice(0, 7)) : g === "m" ? String(Math.floor(k / 12) + 543) : g === "q" ? String(Math.floor(k / 4) + 543) : "");
  const W0 = Math.max(300, box.clientWidth - 6), pL = 62, pR = 16, step = Math.max(n > 150 ? 6 : 9, Math.min(76, (W0 - pL - pR) / n)), W = Math.ceil(pL + pR + step * n), bw = Math.max(4, Math.min(44, step * 0.72));
  const short = g === "h" ? (step >= 15 ? (k) => p2(k % 24) : null) : g === "d" ? (step >= 15 ? (k) => String(+rng(k)[0].slice(8)) : null) : g === "m" ? (step >= 26 ? (k) => MTH[(k % 12) + 1] : null)
    : g === "q" ? (step >= 58 ? qL : step >= 24 ? (k) => MTH[(k % 4) * 3 + 1] : null) : (k) => String(k + 543);
  const yEvery = g === "y" && step < 34 ? Math.ceil(34 / step) : 1;
  const mU = Math.max(0, ...B.map((b) => b[0])), mD = Math.max(0, ...B.map((b) => b[2])), vm = Math.max(mU, mD, 1), sc = 210 / vm;
  const hU = Math.max(mU ? 44 : 14, mU * sc), hD = Math.max(mD ? 44 : 14, mD * sc), top = 46, base = top + hU, yAx = base + hD + 28, H = Math.ceil(yAx + (g === "y" ? 10 : 26));
  const nice = (x) => { const p = Math.pow(10, Math.floor(Math.log10(x))), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }, gs = nice(vm / 3);
  const sh = (v) => MAx(v);
  const gline = (y, v) => `<line class="ftg" x1="${pL}" x2="${W - pR}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/><text class="fl2" x="${pL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end">${sh(v)}</text>`;
  let svg = "";
  for (let v = gs; mU && v <= mU * 1.001; v += gs) svg += gline(base - v * sc, v);
  for (let v = gs; mD && v <= mD * 1.001; v += gs) svg += gline(base + v * sc, v);
  if (g !== "y") { let lastG = null, gx0 = pL, lastLab = -1e9;                        // เส้นคั่น + ป้ายกลุ่มเวลา (ปี / เดือน / วัน)
    for (let j = 0; j <= n; j++) { const gk = j < n ? grp(k0 + j) : null;
      if (j && (j === n || gk !== lastG)) { const x1 = pL + j * step, mx = (gx0 + x1) / 2;
        if (x1 - gx0 >= 30 || mx - lastLab >= 46) { svg += `<text class="flh" x="${mx.toFixed(1)}" y="${yAx + 19}" text-anchor="middle">${grpL(k0 + j - 1)}</text>`; lastLab = mx; }
        if (j < n) svg += `<line class="ftsep" x1="${x1.toFixed(1)}" x2="${x1.toFixed(1)}" y1="${top - 6}" y2="${yAx + 22}"/>`; gx0 = x1; }
      lastG = gk; } }
  const jOf = (i) => bi(DB.tx[i][1], g) - k0;
  const mk = (s, col, row) => { if (s.a < 0) return ""; const x = pL + jOf(s.a) * step + step / 2, right = x > W * 0.62;   // จุดเริ่มของแต่ละทิศ
    return `<line class="ftlead" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${row + 2}" y2="${base.toFixed(1)}" stroke="${col}"/><circle cx="${x.toFixed(1)}" cy="${row - 3}" r="3.5" fill="${col}"/><text class="fl2" x="${(right ? x - 8 : x + 8).toFixed(1)}" y="${row}" text-anchor="${right ? "end" : "start"}">เริ่ม ${dTh(min2iso(DB.tx[s.a][1]))}</text>`; };
  svg += mk(S[0], cx, 14) + mk(S[1], cy, 30);
  const jU = mU ? B.findIndex((b) => b[0] === mU) : -1, jD = mD ? B.findIndex((b) => b[2] === mD) : -1, allV = step >= 54;
  B.forEach((b, j) => { const k = k0 + j, x0 = pL + j * step, x = x0 + (step - bw) / 2, mx = x0 + step / 2;
    if (short && j % yEvery === 0) svg += `<text class="fl2" x="${mx.toFixed(1)}" y="${yAx + 3}" text-anchor="middle">${short(k)}</text>`;
    if (!b[1] && !b[3]) return;
    const [fa, fz] = rng(k), can = fa > F.from || fz < F.to, hu = b[1] ? Math.max(2, b[0] * sc) : 0, hd = b[3] ? Math.max(2, b[2] * sc) : 0;
    const tip = `${full(k)}${b[1] ? ` · ${X.lab} → ${Y.lab} ${fmt(b[0])} บาท (${fmt0(b[1])} ครั้ง)` : ""}${b[3] ? ` · ${Y.lab} → ${X.lab} ${fmt(b[2])} บาท (${fmt0(b[3])} ครั้ง)` : ""}${can ? " · กด = ดูเฉพาะช่วงนี้" : ""}`;
    svg += `<g class="${can ? "ftc" : "ftx"}"${can ? ` data-ftb="${fa}|${fz}"` : ""} data-tip="${esc(tip)}"><rect class="fth" x="${x0.toFixed(1)}" y="${top - 6}" width="${step.toFixed(1)}" height="${(hU + hD + 12).toFixed(1)}"/>` +
      (hu ? `<rect x="${x.toFixed(1)}" y="${(base - hu).toFixed(1)}" width="${bw.toFixed(1)}" height="${hu.toFixed(1)}" rx="2" fill="${cx}"/>` : "") + (hd ? `<rect x="${x.toFixed(1)}" y="${base.toFixed(1)}" width="${bw.toFixed(1)}" height="${hd.toFixed(1)}" rx="2" fill="${cy}"/>` : "") +
      (hu && (allV || j === jU) ? `<text class="ftv" x="${mx.toFixed(1)}" y="${(base - hu - 4).toFixed(1)}" text-anchor="middle">${M(b[0])}</text>` : "") + (hd && (allV || j === jD) ? `<text class="ftv" x="${mx.toFixed(1)}" y="${(base + hd + 12).toFixed(1)}" text-anchor="middle">${M(b[2])}</text>` : "") + `</g>`; });
  svg += `<line class="ftb0" x1="${pL}" x2="${W - pR}" y1="${base.toFixed(1)}" y2="${base.toFixed(1)}"/><text class="fl2" x="${pL - 6}" y="${(base + 4).toFixed(1)}" text-anchor="end">0</text>`;
  const dR = (s) => { const p = dTh(min2iso(DB.tx[s.a][1])), q = dTh(min2iso(DB.tx[s.b][1])); return p === q ? p : `${p} – ${q}`; };
  const leg = (s, col, a, b) => `<span class="ftk"><i style="background:${col}"></i><span><b>${esc(a)} → ${esc(b)}</b> ${s.n ? `${M(s.v)} (${fmt0(s.n)} ครั้ง · ${dR(s)})` : "ไม่มีรายการ"}</span></span>`;
  const first = (s) => `${dTh(min2iso(DB.tx[s.a][1]))} ${txT(s.a)} ${fmt(DB.tx[s.a][3])} บาท`;
  let ord = "";
  if (S[0].n && S[1].n) { const u = DB.tx[S[0].a][1], d = DB.tx[S[1].a][1], f = u <= d ? 0 : 1, nm = [[X.lab, Y.lab], [Y.lab, X.lab]];
    ord = ` · รายการแรก: <b>${esc(nm[f][0])} โอนให้ ${esc(nm[f][1])}</b> ${first(S[f])}` + (u === d ? "" : ` · อีกฝั่งโอนครั้งแรก ${first(S[1 - f])} (หลังจากนั้น ${tlGap(Math.abs(u - d))})`) +
      ` · สุทธิ ${esc(X.lab)} ${S[0].v >= S[1].v ? "จ่ายมากกว่ารับ" : "รับมากกว่าจ่าย"} ${M(Math.abs(S[0].v - S[1].v))}`; }
  else { const f = S[0].n ? 0 : 1; ord = ` · รายการแรก ${first(S[f])}`; }
  box.innerHTML = `<div class="ftleg">${leg(S[0], cx, X.lab, Y.lab)}${leg(S[1], cy, Y.lab, X.lab)}<span class="ftn">${FT_GN[g]}${g !== want ? ` (ช่วงเวลายาวเกินสำหรับ${FT_GN[want]})` : ""}${ord} <button class="chip sm" data-sid="flS" data-sv="seq" title="ดูรายการของช่วงนี้เรียงตามเวลา 1 ลูกศร = 1 รายการ">ลำดับเหตุการณ์</button></span></div>` +
    `<svg class="ftsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
  box.scrollLeft = 0;
}
function drawFlow(box, pair) {
  if (!box) return;
  if (F.fls === "lk" && !(window.drawLinkView && lvOk())) F.fls = "sum"; if (F.fls === "lk" && !F.dn && (F.cpm || "raw") === "raw") return drawLinkView(box); if (window.lvHide) lvHide(box);   // ผังเส้นเงิน 5 แบบ (linkview.js ; ผู้ใช้สั่ง 13 ธ.ค. 69 "เก็บไว้ทุกแบบ")
  if (F.fls === "lac") { if (F.lac && window.drawFlowLac) return drawFlowLac(box); F.fls = "st"; }   // ชาร์ตผลวิเคราะห์ความเชื่อมโยง (lachart.js ; ผู้ใช้เลือกภาพ 3 "แบบ A+B" 8 ธ.ค. 69)
  if (F.fls === "st" && typeof drawFlowStart === "function" && stOn()) return drawFlowStart(box);   // ชาร์ตเริ่มต้นแบบค่อย ๆ คลี่ (stview.js ; ผู้ใช้เลือก "ก. ประเภท 5 กล่อง" 8 ธ.ค. 69)
  if (F.fls === "acc") return drawFlowAcc(box);                         // แยกรายบัญชี ครบทุกเส้น (ผู้ใช้สั่ง 25 พ.ย. 69)
  if (F.fls === "split" && !(F.dn && DN && DNQ)) return drawFlowSplit(box);
  if (F.fls === "time" && !(F.dn && DN && DNQ)) return drawFlowTime(box);
  if (F.fls === "seq" && !(F.dn && DN && DNQ) && typeof drawFlowSeq === "function") return drawFlowSeq(box);   // ลำดับเหตุการณ์ (seqview.js)
  if (typeof flowPairOn === "function" && flowPairOn()) return drawFlowPair(box);   // เลือกครบ 2 ฝั่ง = ภาพคู่บัญชี ไป-กลับ ภาพเดียวกันไม่ว่าเลือกฝั่งใดเป็นบัญชี (seqview.js)
  const dkey = `${F.flm}|${F.fln}|${F.cpm}|${[...F.pq].join(",")}|${dnmK()}`;
  if (F.dn && DN && DNQ && (!DNT || DNT.key !== dkey)) DNT = donorTrace();
  const dn = F.dn && DNT ? DNT : null;
  const dv = dn ? dnView(dn) : null;
  { const sg = [F.flt, F.flm, F.fln, F.cpm, [...F.pq], [...F.accs], [...(F.gx || [])], [...F.cpg], [...(F.cpa || [])], [...F.kinds], F.from, F.to, F.min, F.q].map(String).join("|");   // ทดสอบสถานการณ์ 7 ธ.ค. 69 : กล่องที่ระบบคลี่เอง (F.chAuto) ค้างจากตัวกรองก่อนหน้า -> คำนวณใหม่เมื่อตัวกรอง / วิธีไล่เปลี่ยน
    if (!dn && F.chAuto && F.chSig != null && F.chSig !== sg && (F.chain || []).length) F.chain = []; F.chSig = sg; }
  let fb = dn ? { cols: dv.cols, links: dv.links, chain: [] } : flowBuild(pair);
  if (!dn && F.tier && !F.tierDone && F.fls === "sum" && !(F.chain || []).length) {   // หน้าเริ่มต้นแบบแถว : คลี่ทุกกล่องที่เป็นบัญชีมี statement ไปแถวถัดไป (ยกเว้นบัญชีรับบริจาค) — tierRoots
    const used = new Set(F.accs), outA = new Map(); DB.tx.forEach((r) => { if (r[2] === 2 || r[2] === 3) outA.set(r[0], (outA.get(r[0]) || 0) + Math.abs(r[3])); });
    const wide = (n) => srcAccs(n.id).reduce((t, ai) => t + (outA.get(ai) || 0), 0) > TIER_IN * Math.max(1, n.in || n.v || 0);   // เงินออกทั้งหมดของบัญชี มากกว่ายอดที่รับในชาร์ตเกิน TIER_IN เท่า = เงินส่วนใหญ่ไม่เกี่ยวกับเส้นนี้ ไม่คลี่เอง
    F.tierW = [];
    for (let g = 0; g < 8; g++) {
      const last = fb.cols[2 + fb.chain.length]; if (!last) break;
      const ids = [...last.values()].filter((n) => n.id.length > 1 && n.id !== "rem" && n.id !== "nst" && n.id !== "ncv" && srcAccs(n.id).some((ai) => !used.has(ai) && !tierSkip(ai))).filter((n) => { if (!wide(n)) return true; if (!F.tierW.includes(n.id)) F.tierW.push(n.id); return false; }).map((n) => n.id);
      if (!ids.length) break;
      ids.forEach((id) => srcAccs(id).forEach((ai) => used.add(ai)));
      F.chain = fb.chain.map((a) => [...a]).concat([ids]); const nb = flowBuild(pair); if (nb.chain.length <= fb.chain.length) break; fb = nb;
    }
    F.tierDone = 1; F.flc = Math.max(F.flc, 3 + fb.chain.length);
  }
  const GSA = new Set(DB.accounts.map((a) => a.g));                     // กลุ่มที่มีบัญชี statement
  const akey = (id) => { const t = id[0], k = +id.slice(1); if (t === "a" && DB.accounts[k]) return "n" + dg(DB.accounts[k].acc); if (t === "c" && DB.cps[k]) { const c = DB.cps[k]; return c[0] && !/x/i.test(c[0]) && dg(c[0]) ? "n" + dg(c[0]) : id; }
    if (!dn && (t === "G" || t === "g") && id.length > 1 && GSA.has(k)) return "G" + k;   // โหมดเป็นกลุ่ม: กลุ่มเดียวกันหลายกล่อง = ป้ายลำดับเหมือนโหมดรายบัญชี (ผู้ใช้ถาม 7 ธ.ค. 69)
    if (t === "s" && id.length > 1) return "S" + k;                     // กล่องรายชื่อบัญชีที่มี statement
    return ""; };
  if (!dn && PREF.flAuto !== false && !F.noAuto) {                                   // ผู้ใช้เลือกแสดง N คอลัมน์ -> คลี่กล่องใหญ่สุดที่ไล่ต่อได้ของคอลัมน์สุดท้ายจนครบ (ผู้สั่งงาน 19 พ.ย. 69)
    for (let g = 0; g < 8 && 3 + fb.chain.length < F.flc; g++) {
      const last = fb.cols[2 + fb.chain.length]; if (!last) break;
      const usedIds = new Set(fb.chain.flat());
      const usedK = F.flt === false ? new Set([...(fb.cols[1] ? fb.cols[1].keys() : []), ...usedIds].map(akey).filter(Boolean)) : null;   // ทุกรายการในช่วง : ระบบไม่คลี่กล่องที่เป็นบัญชี / กลุ่มเดียวกับคอลัมน์ก่อนหน้าเอง (ยอดซ้ำ คลี่วนได้ไม่จบ) — ผู้ใช้กดคลี่เองได้ มีป้ายเตือน (ผู้ใช้เลือก 7 ธ.ค. 69)
      const nx = [...last.values()].filter((n) => n.id.length > 1 && n.id !== "rem" && n.id !== "nst" && n.id !== "ncv" && !usedIds.has(n.id) && !(usedK && usedK.has(akey(n.id))) && srcAccs(n.id).length).sort((a, b) => Math.max(b.in, b.out) - Math.max(a.in, a.out))[0];
      if (!nx) break;
      if (!fb.chain.length) F.chAuto = true;                                // กล่องทอด 1 ถูกเลือกโดยระบบ = ยังแสดงกล่องทอด 1 อื่นด้วย
      const big = Math.max(...[...last.values()].filter((n) => n.id.length > 1).map((n) => Math.max(n.in, n.out)));
      if (Math.max(nx.in, nx.out) < big * 0.25) break;                    // กล่องที่ไล่ต่อได้เล็กกว่ากล่องใหญ่สุดเกิน 4 เท่า = ไม่คลี่เอง (ให้เห็นทุกกล่องก่อน)
      F.chain = fb.chain.map((a) => [...a]).concat([[nx.id]]); const nb = flowBuild(pair); if (nb.chain.length <= fb.chain.length) break; fb = nb;
    }
  }
  const { cols: C0, links: L0, chain } = fb;
  if (!L0.length) { box.innerHTML = '<p class="muted" style="padding:20px">ไม่มีรายการตามตัวกรอง</p>'; return; }
  const nc = C0.length, first = dn ? Math.max(0, nc - Math.max(3, F.flc)) : Math.max(C0[0] && C0[0].size ? 0 : 1, nc - Math.max(3, F.flc)), vis = [];
  for (let c = first; c < nc; c++) vis.push(c);
  const K1 = new Set(dn || !C0[1] ? [] : [...C0[1].keys()].map(akey).filter(Boolean));   // กล่องวนกลับ (บัญชี / กลุ่มเดียวกับคอลัมน์บัญชี) ขึ้นบนสุดของคอลัมน์ทอดถัดไป
  const cols = vis.map((c) => [...C0[c].values()].map((n) => ({ ...n, lp: c >= 2 && K1.has(akey(n.id)) ? 1 : 0, v: c === vis[0] && c === 0 ? n.out : Math.max(n.in, n.out), exp: dn ? c >= 1 && n.more : c >= 2 && n.id !== "o" && srcAccs(n.id).length > 0, sel: dn ? c >= 1 && n.open : ((c >= 2 && (chain[c - 2] || []).includes(n.id)) || (c === 1 && F.accs.size > 0 && /^[Gas]\d/.test(n.id) && (n.id[0] === "a" ? F.accs.has(+n.id.slice(1)) : n.id[0] === "s" ? snIdx().L[+n.id.slice(1)].ais.some((i) => F.accs.has(i)) : DB.accounts.some((a, i) => a.g === +n.id.slice(1) && F.accs.has(i))))) }))
    .sort((a, b) => (a.id.length === 1) - (b.id.length === 1) || b.lp - a.lp || b.v - a.v));
  if (!dn && F.flm !== "d" && F.spl && F.spl.size) cols.forEach((c) => {   // กล่องที่แตกจากกล่องประเภทเดียวกันอยู่ติดกัน (ครอบครัว) เรียงตามยอดรวมของครอบครัว
    const fam = (n) => { const g = flFam(n.id); return g == null ? "#" + n.id : "g" + g; }, sub = (n) => (n.id[0] === "c" && flFam(n.id) != null ? "u" + perOf(+n.id.slice(1)) : n.id);
    const ft = new Map(), st = new Map(); c.forEach((n) => { ft.set(fam(n), (ft.get(fam(n)) || 0) + n.v); st.set(sub(n), (st.get(sub(n)) || 0) + n.v); });
    const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
    c.sort((a, b) => (a.id.length === 1) - (b.id.length === 1) || b.lp - a.lp || ft.get(fam(b)) - ft.get(fam(a)) || cmp(fam(a), fam(b)) || (a.id[0] === "v") - (b.id[0] === "v") || st.get(sub(b)) - st.get(sub(a)) || cmp(sub(a), sub(b)) || b.v - a.v);
    let pf = "", ps = ""; c.forEach((n) => { const f = fam(n), u = sub(n); n.f1 = f[0] === "g" && f !== pf; n.s1 = n.id[0] === "c" && u[0] === "u" && u !== ps; n.fam = f; pf = f; ps = u; }); });
  const links = L0.filter((l) => +l.a.split(":")[0] >= first);
  { const nB = cols.reduce((t, c) => t + c.length, 0), k = `${dkey}|${F.flc}|${FA_IDX.length}|${nB}`;   // "ทั้งหมด" กล่องจำนวนมาก = ให้ผู้ใช้เลือกเองว่าจะวาดครบ (ไม่ตัดเอง ; กติกา 25 พ.ย. 69)
    if (F.fln >= FL_ALL && nB > FL_WARN && FL_OK !== k) { box.innerHTML = `<div class="flnote">${IC("info", 14)} ตัวกรองนี้มี ${fmt0(nB)} กล่อง — ชาร์ตจะยาวมากและใช้เวลาวาดนาน · กรองเพิ่ม (ค้นหาชื่อ / บัญชี / ช่วงเวลา) หรือ <button class="chip" data-flok="${esc(k)}">แสดงครบ ${fmt0(nB)} กล่อง</button> <button class="chip" data-sid="flN" data-sv="32">32 กล่องต่อคอลัมน์</button></div>`; return; } }
  const NCo = new Map(), NCi = new Map(); for (const l of L0) { NCo.set(l.a, (NCo.get(l.a) || 0) + (l.n || 0)); NCi.set(l.b, (NCi.get(l.b) || 0) + (l.n || 0)); }   // จำนวนครั้งต่อกล่อง (ผู้ใช้สั่ง 24 พ.ย. 69 "รวมเป็นยอดเดียวบอกจำนวนครั้ง")
  const W = Math.max(720, box.clientWidth, vis.length * 250), wide = W > 1000, bw = 14, pad = 7, minH = 20, top = 26;
  const LW = wide ? 250 : 150, gap = (W - LW - bw - (wide ? 200 : 120)) / Math.max(1, vis.length - 1);
  const H0 = Math.max(wide ? 520 : 420, Math.max(...cols.map((c) => c.length)) * 30);
  const sc = Math.min(...cols.filter((c) => c.length).map((c) => (H0 - pad * (c.length - 1)) / c.reduce((t, n) => t + n.v, 0)));
  const pos = {}; let H = 0;
  if (typeof pcSet === "function") pcSet(cols.flat().sort((a, b) => b.v - a.v).map((n) => pcKey(n.id)));
  const ioOf = (n, ci) => (ci === 1 && (n.in > 0 || n.inx > 0)) || n.sel || (dn && n.in > 0 && n.out > 0);   // กล่องที่บอกทั้งยอดเข้าและยอดออก
  cols.forEach((c, j) => { let y = top; const x = LW + j * gap; c.forEach((n) => { n.inf = flowInfo(n.id); n.ac3 = !!(n.inf.sub && /\d{4}/.test(n.inf.sub)); n.h = Math.max(n.ac3 ? Math.max(minH, ioOf(n, vis[j]) ? 62 : 46) : minH, n.v * sc); n.y = y; n.x = x; n.oi = y; n.oo = y; pos[vis[j] + ":" + n.id] = n; y += n.h + pad; }); H = Math.max(H, y - pad); });
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  const AKN = {}; cols.forEach((c) => c.forEach((n) => { n.ak = akey(n.id); if (n.ak) (AKN[n.ak] = AKN[n.ak] || []).push(n); }));
  Object.values(AKN).forEach((L) => { if (L.length > 1) L.forEach((n, i) => (n.tg = `${i + 1}/${L.length}`)); });
  const mcL = wide ? 30 : 17, mcM = Math.max(10, Math.floor((gap - 40) / 7.2)), mcR = wide ? 28 : 16;
  let svg = "";
  links.sort((a, b) => (pos[a.a]?.y || 0) - (pos[b.a]?.y || 0) || (pos[a.b]?.y || 0) - (pos[b.b]?.y || 0));
  for (const l of links) {
    const s = pos[l.a], t = pos[l.b]; if (!s || !t) continue;
    const th = Math.max(1, l.v * sc), y0 = s.oo + th / 2, y1 = t.oi + th / 2, x0 = s.x + bw, x1 = t.x, mx = (x0 + x1) / 2;
    s.oo += th; t.oi += th;
    svg += `<path class="fl" d="M${x0.toFixed(1)},${y0.toFixed(1)} C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}" stroke="${s.inf.col}" stroke-width="${th.toFixed(1)}" data-l="${l.a}>${l.b}" data-tip="${esc(s.inf.lab)} → ${esc(t.inf.lab)} : ${fmt(l.v)} บาท (${fmt0(l.n)} ครั้ง)"/>`;
  }
  if (!dn && F.flm !== "d" && F.spl && F.spl.size) cols.forEach((c) => {   // เส้นแนวตั้งสีกลุ่ม ครอบกล่องที่แตกจากกล่องประเภทเดียวกัน
    let run = []; const flush = () => { if (run.length) { const a = run[0], b = run[run.length - 1], g = +a.fam.slice(1); svg += `<path d="M${(a.x - 6).toFixed(1)},${a.y.toFixed(1)} V${(b.y + b.h).toFixed(1)}" stroke="${DB.groups[g][2]}" stroke-width="3" stroke-linecap="round" opacity=".55" fill="none"><title>แตกจาก ${esc(DB.groups[g][1].split(" (")[0])}</title></path>`; } run = []; };
    c.forEach((n) => { if (n.fam && n.fam[0] === "g") { if (run.length && run[0].fam !== n.fam) flush(); run.push(n); } else flush(); }); flush(); });
  cols.forEach((c, j) => c.forEach((n) => {
    const ci = vis[j], f = n.inf, isL = j === 0 && ci === 0, last = j === cols.length - 1, mc = isL ? mcL : last ? mcR : mcM;
    const ix = ci === 1 && !n.in && n.inx > 0;                          // โหมดไล่เงิน: ไม่วาดเส้นเงินเข้า แต่บอกยอดเงินเข้าจริงตามตัวกรอง (เดิมขึ้น "เข้า 0" ; ผู้ใช้ถาม 7 ธ.ค. 69)
    const io = ioOf(n, ci);
    const kk_ = ci + ":" + n.id, cI = NCi.get(kk_) || 0, cO = NCo.get(kk_) || 0, cN = isL ? cO : Math.max(cI, cO), xN = (c) => (c ? ` (${fmt0(c)} ครั้ง)` : "");
    const amtI = io ? `เข้า ${ix ? M(n.inx) + xN(n.inxN) : M(n.in) + xN(cI)}` : "", amtO = io ? `ออก ${M(n.out)}${xN(cO)}` : "", amt = io ? `${amtI} · ${amtO}` : M(n.v) + xN(cN);
    const ndM = dn ? dn.nd : fb.nd, dd = ndM ? ndM.get(kk_) : null, ddS = dd && (dd.ov > 0.5 || dd.sh > 0.5 || dd.pr > 0.5 || dd.nw > 0.5) ? `<tspan fill="#B45309">${dd.ov > 0.5 ? ` · เกิน ${M(dd.ov)}` : ""}${dd.sh > 0.5 ? ` · ขาด ${M(dd.sh)}` : ""}${dd.pr > 0.5 ? ` · คงเหลือเดิม ${M(dd.pr)}` : ""}${dd.nw > 0.5 ? ` · ไม่ออกในช่วง ${M(dd.nw)}` : ""}</tspan>` : "",   // ยอดเต็มรายการ ไม่ตัด : หมายเหตุ เกิน / ขาด (ผู้ใช้สั่ง 7 ธ.ค. 69)
      ddT = dd ? `${dd.ov > 0.5 ? (dd.w ? ` · เงินออกในช่วงมากกว่ายอดที่รับ ${fmt(dd.ov)} บาท` : ` · รายการสุดท้ายของก้อนเกินยอดที่รับ ${fmt(dd.ov)} บาท`) : ""}${dd.sh > 0.5 ? ` · ขาด ${fmt(dd.sh)} บาท (ยอดที่เหลือปนในรายการที่ใหญ่กว่า ไม่ไล่ต่อ)` : ""}${dd.pr > 0.5 ? ` · รวมยอดคงเหลือเดิมของบัญชี ${fmt(dd.pr)} บาท` : ""}${dd.nw > 0.5 ? ` · ยอดที่รับแต่ไม่ออกภายในช่วง ${fmt(dd.nw)} บาท` : ""}` : "";
    const tip = `${f.lab}${f.sub ? " " + f.sub : ""} : ` + (io ? `เงินเข้า ${fmt(ix ? n.inx : n.in)}${ix ? " (ไม่วาดเส้นในโหมดไล่เงิน)" : ""} / เงินออก ${fmt(n.out)} บาท` : `${fmt(n.v)} บาท`) + ddT + (n.exp ? (dn ? (n.sel ? " · กดอีกครั้งเพื่อยุบ" : " · กดเพื่อไล่ทอดถัดไป") : n.sel ? " · ปุ่ม ▸ / ดับเบิลคลิก = ยุบทอด" : " · ปุ่ม ▾ / ดับเบิลคลิก = คลี่ทอดถัดไป") : "");
    let tw = n.tg ? 7 + n.tg.length * 6 : 0, tx = (isL ? n.x - 6 : n.x + bw + 6) + (tw ? (isL ? -(tw + 4) : tw + 4) : 0), an = isL ? "end" : "start", cy = n.y + n.h / 2, two = n.h >= 32;
    const by_ = n.ac3 && io && n.h >= 60 ? cy - 13 : two ? cy - 3 : cy + 4, tgx = isL ? n.x - 6 - tw : n.x + bw + 5;
    /* ปุ่มคลี่ทอดหน้าชื่อกล่อง : ยังไม่คลี่ = ▼ / คลี่แล้ว = ▶ (ผู้ใช้สั่ง 25 พ.ย. 69) — แยกจากตัวกล่อง เพราะกดกล่อง = เลือก (linkan.js ; ผู้ใช้เลือก 7 ธ.ค. 69) */
    /* ปุ่มแตกกล่อง (แบบ ข 10 ธ.ค. 69) : ประเภท ⊕ = แตกรายบุคคล ; บุคคลหลายบัญชี ⊕ = แตกรายบัญชี ; กล่องที่แตกออกมา ⊖ = ยุบกลับ */
    const PX = perOn() && !dn && !isL && F.flm !== "d" && n.id.length > 1 && !isNaN(+n.id.slice(1)) ? perIdx() : null, nt = n.id[0], nk_ = +n.id.slice(1);
    const spA = !PX ? "" : nt === "g" && PX.pg.get(nk_) > 1 ? "g" + nk_ : nt === "u" && perNa(nk_) > 1 ? "u" + nk_ : "";
    const fg = PX ? flFam(n.id) : null, spB = fg != null && n.f1 ? "-g" + fg : "", spC = PX && nt === "c" && n.s1 ? "-u" + perOf(nk_) : "";
    const spw = (spA ? 19 : 0) + (spB ? 19 : 0) + (spC ? 19 : 0), tx0 = tx; tx += spw;
    const spBtn = (x, k, plus, t) => `<g class="fsp" data-sp="${k}"><title>${t}</title><rect class="fxh" x="${(x - 3).toFixed(1)}" y="${(by_ - 16).toFixed(1)}" width="22" height="24" fill="transparent"/><rect class="fspr" x="${x.toFixed(1)}" y="${(by_ - 12).toFixed(1)}" width="16" height="16" rx="8" fill="#E3F2FD" stroke="#1565C0" stroke-width="1.3"/><path class="fspt" stroke="#0D47A1" stroke-width="2" fill="none" stroke-linecap="round" d="M${(x + 4).toFixed(1)},${(by_ - 4).toFixed(1)} h8${plus ? ` M${(x + 8).toFixed(1)},${(by_ - 8).toFixed(1)} v8` : ""}"/></g>`;
    const spH = (spB ? spBtn(tx0, spB, false, `ยุบกลับเป็นกล่อง ${DB.groups[fg][1].split(" (")[0]}`) : "") + (spC ? spBtn(tx0 + (spB ? 19 : 0), spC, false, `ยุบบัญชีของ ${PX.L[perOf(nk_)].name} กลับเป็นกล่องเดียว`) : "") + (spA ? spBtn(tx0 + (spB ? 19 : 0) + (spC ? 19 : 0), spA, true, nt === "g" ? "แตกเป็นรายบุคคล (รวมบัญชีชื่อเดียวกัน)" : `แตกเป็นรายบัญชี (${perNa(nk_)} บัญชี)`) : "");
    const sbT = f.sn && !last ? f.sub.split(" · ")[0] + ` +${fmt0(snAis(+n.id.slice(1)).length - 1)} บัญชี` : f.sub;   // ชื่อเดียวกันหลายบัญชี : บัญชีแรก + จำนวนที่เหลือ (ไม่ล้นไปทับคอลัมน์ถัดไป)
    const fxw = n.exp ? 19 : 0, fxy = by_ - 12, fx1 = tx + fxw;
    const fxb = n.exp ? `<g class="fxb" data-fx="1"><rect class="fxh" x="${(tx - 3).toFixed(1)}" y="${(fxy - 4).toFixed(1)}" width="22" height="24"/><rect class="fxr" x="${tx.toFixed(1)}" y="${fxy.toFixed(1)}" width="16" height="16" rx="4"/><path class="fxt" d="${n.sel ? `M${(tx + 5.5).toFixed(1)},${(fxy + 4).toFixed(1)} v8 l5.5,-4 z` : `M${(tx + 4).toFixed(1)},${(fxy + 5.5).toFixed(1)} h8 l-4,5.5 z`}"/></g>` : "";
    const tag = n.tg ? `<g class="ftg"><rect x="${tgx.toFixed(1)}" y="${(by_ - 10.5).toFixed(1)}" width="${tw}" height="14" rx="3"/><text x="${(tgx + tw / 2).toFixed(1)}" y="${(by_ + 0.5).toFixed(1)}" text-anchor="middle">${n.tg}</text><title>${n.ak[0] === "G" ? "กลุ่มนี้" : n.ak[0] === "S" ? "ชื่อนี้" : "บัญชีนี้"}ปรากฏ ${n.tg.split("/")[1]} กล่องในชาร์ต · กล่องนี้ลำดับที่ ${n.tg.split("/")[0]}</title></g>` : "";
    let card = "";                                                        // กล่องสีประจำตัว (percol.js)
    if (typeof pcOn === "function" && pcOn() && !(n.id.length === 1)) { const L4 = n.ac3 && io && n.h >= 60, L3 = n.ac3 && n.h >= 44, nb_ = L4 ? 4 : L3 ? 3 : two ? 2 : 1, w_ = (t, px, b) => (typeof susW === "function" ? susW(t, px, b) : t.length * px * 0.55);
      const nm_ = cut(f.lab, nb_ > 1 ? mc - (fxw ? 3 : 0) : Math.max(8, mc - 6 - (fxw ? 3 : 0) - (last ? 0 : Math.max(0, amt.length - 17)))), tW = nb_ === 1 ? w_(nm_, 12, 1) + 6 + w_(ci === 1 ? M(n.v) + xN(cN) : amt, 11) : Math.max(w_(nm_, 12, 1), L3 || L4 ? w_(sbT, 11) + 17 : 0, L4 ? Math.max(w_(amtI, 11), w_(amtO, 11)) : w_(amt, 11));
      const hh = Math.min(n.h, nb_ === 1 ? 20 : nb_ * 14 + 8), yy = cy - hh / 2, wR = Math.abs(fx1 - (isL ? n.x : n.x + bw)) + tW + 8;
      card = `<rect class="pcb" x="${(isL ? n.x - wR : n.x + bw).toFixed(1)}" y="${yy.toFixed(1)}" width="${wR.toFixed(1)}" height="${hh.toFixed(1)}" rx="5" fill="${pcTint(f.col, 0.8)}" stroke="${pcTint(f.col, 0.35)}" stroke-width="1"/>`; }
    svg += `<g class="fn${n.exp ? " fx" : ""}" data-n="${ci}:${n.id}"${n.tg ? ` data-ak="${n.ak}"` : ""} data-tip="${esc(tip)}${n.tg ? ` · ปรากฏ ${n.tg.split("/")[1]} กล่อง (กล่องที่ ${n.tg.split("/")[0]})` : ""}"><rect x="${n.x}" y="${n.y.toFixed(1)}" width="${bw}" height="${n.h.toFixed(1)}" rx="3" fill="${f.col}"${n.sel && !(dv && dv.auto) ? ' stroke="#FFD403" stroke-width="3"' : ""}/>${card}${tag}${spH}${fxb}` +
      (n.ac3 && io && n.h >= 60 ? `<text x="${fx1}" y="${(cy - 16).toFixed(1)}" text-anchor="${an}" class="fl1">${esc(cut(f.lab, mc - (fxw ? 3 : 0)))}</text><text x="${fx1}" y="${(cy - 2).toFixed(1)}" text-anchor="${an}" class="fl2 fla">${esc(sbT)}</text><text x="${fx1}" y="${(cy + 12).toFixed(1)}" text-anchor="${an}" class="fl2">${amtI}</text><text x="${fx1}" y="${(cy + 26).toFixed(1)}" text-anchor="${an}" class="fl2">${amtO}${ddS}</text>`
      : n.ac3 && n.h >= 44 ? `<text x="${fx1}" y="${(cy - 9).toFixed(1)}" text-anchor="${an}" class="fl1">${esc(cut(f.lab, mc - (fxw ? 3 : 0)))}</text><text x="${fx1}" y="${(cy + 5).toFixed(1)}" text-anchor="${an}" class="fl2 fla">${esc(sbT)}</text><text x="${fx1}" y="${(cy + 19).toFixed(1)}" text-anchor="${an}" class="fl2">${amt}${ddS}</text>`   // ชื่อ / ธนาคาร เลขบัญชีเต็ม (โลโก้ธนาคารติดโดย banklogo.js) / ยอด — ผู้ใช้สั่ง 10 ธ.ค. 69
      : two ? `<text x="${fx1}" y="${(cy - 3).toFixed(1)}" text-anchor="${an}" class="fl1">${esc(cut(f.lab, mc - (fxw ? 3 : 0)))}</text><text x="${fx1}" y="${(cy + 12).toFixed(1)}" text-anchor="${an}" class="fl2">${amt}${ddS}${wide && f.sub && (isL || last) ? " · " + esc(cut(f.sub, 22)) : ""}</text>`
        : `<text x="${fx1}" y="${(cy + 4).toFixed(1)}" text-anchor="${an}" class="fl1">${esc(cut(f.lab, Math.max(8, mc - 6 - (fxw ? 3 : 0) - (last ? 0 : Math.max(0, amt.length - 17)))))} <tspan class="fl2">${ci === 1 ? M(n.v) + xN(cN) : amt}${ddS}</tspan></text>`) + `</g>`;
  }));
  const hdT = (ci) => (dn ? (ci === 0 ? "ผู้บริจาค" : ci === 1 ? "บัญชีรับบริจาค" : `โอนต่อ ทอด ${ci - 1}`) : ci === 0 ? "เงินเข้าจาก" : ci === 1 ? "บัญชี (statement)" : ci === 2 ? "เงินออกไป (ทอด 1)" : `ทอด ${ci - 1}${F.flt !== false ? " · " + trName(trMode()) : ""}`);
  const hd = vis.map((ci, j) => `<text x="${j === 0 && ci === 0 ? LW + bw : LW + j * gap}" y="14" text-anchor="${j === 0 && ci === 0 ? "end" : "start"}" class="flh">${hdT(ci)}</text>`).join("");
  const ban = dn ? dnBanner(dn, dv) : "";
  const sk0 = C0[0] && C0[0].size ? 0 : 1;
  let hid = "";
  if (!dn && F.flt !== false && chain.length && C0[2]) { let all = 0; for (const [, v] of pair) all += v[1]; const shown = [...C0[2].values()].reduce((t, n) => t + n.in, 0), h = all - shown;
    const tr = fb.tr, dR = (x, y) => { const p = dTh(min2iso(x)), q = dTh(min2iso(y)); return p === q ? p : `${p} – ${q}`; };   // ช่วงวันที่ของเงินออกที่ไล่ / เงินเข้าที่ไม่ได้ไล่ (ชาร์ตไล่เงินไม่เรียงซ้าย-ขวาตามเวลาของเงินเข้า)
    const ts = fb.ts, inN = (ts ? trBtn(F.flt === "pro" ? "pro" : "fifo") + (ts.ov > 0.5 ? vPill("เกิน", M(ts.ov), "o", `รายการสุดท้ายของก้อนเกินยอดที่เหลือ รวม ${fmt(ts.ov)} บาท`) : "") + (ts.sh > 0.5 ? vPill("ขาด", M(ts.sh), "r", `ยอดที่เหลือของก้อนปนในรายการที่ใหญ่กว่า ไม่ไล่ต่อ ${fmt(ts.sh)} บาท`) : "") + (ts.pr > 0.5 ? vPill("ยอดคงเหลือเดิม", M(ts.pr), "bl", fmt(ts.pr) + " บาท") : "") + (ts.cut ? vPill("ตัดที่", `${fmt0(TL_CAP)} รายการ`, "r") : "") : "") +
      (tr && isFinite(tr.oa) ? vPill("ไล่เงินออก", dR(tr.oa, tr.ob)) + (tr.iv >= 1 ? vPill("เงินเข้าที่ไม่อยู่ในเส้น", `${M(tr.iv)} · ${fmt0(tr.inN)} ครั้ง`, "mu", `เงินเข้าตามตัวกรอง ${fmt(tr.iv)} บาท (${fmt0(tr.inN)} ครั้ง · ${dR(tr.ia, tr.ib)}) ไม่อยู่ในเส้นที่ไล่`) + `<button class="chip sm" data-sid="flT" data-sv="all" title="สลับเป็น ทุกรายการในช่วง (ไม่ไล่ตามเวลา) — ชาร์ตแสดงคอลัมน์เงินเข้าจาก + เงินออกไป ของทั้งช่วง">แสดงเงินเข้าด้วย</button>` : "") : "");
    if (h >= 1) hid = `<div class="flnote flv">${vPill("", "แสดงเฉพาะเส้นที่ไล่", "y", "แสดงเฉพาะเส้นที่ไล่จากกล่องที่คลี่ ▶︎")}${vPill("ไม่แสดง", M(h), "mu", `เงินออกอื่นตามตัวกรอง ${fmt(h)} บาท ไม่แสดง`)}<button class="ibx sm" data-flall="1" title="แสดงกล่องทอด 1 ทั้งหมด (คงที่คลี่ไว้ · ปุ่ม ▾ หน้าชื่อกล่อง / ดับเบิลคลิก เพื่อคลี่เพิ่ม)" aria-label="แสดงกล่องทอด 1 ทั้งหมด">${IC("more", 14)}</button>${inN}</div>`;
    else if (!F.chOnly) hid = `<div class="flnote flv">${vPill("แสดงกล่องทอด 1 ทั้งหมด · คลี่แล้ว", `${(chain[0] || []).length} กล่อง`, "y")}${infoI("ปุ่ม ▾ หน้าชื่อกล่อง หรือดับเบิลคลิกกล่อง = คลี่เพิ่ม · ปุ่ม ▸ / ดับเบิลคลิกอีกครั้ง = ยุบ · กดกล่อง = เลือก")}<button class="ibx sm" data-flonly="1" title="แสดงเฉพาะเส้นที่ไล่" aria-label="แสดงเฉพาะเส้นที่ไล่">${IC("less", 14)}</button>${inN}</div>`;
    else if (inN) hid = `<div class="flnote flv">${inN}</div>`; }
  let lpW = "";                                                         // ทุกรายการในช่วง : กล่องที่คลี่เป็นบัญชี / กลุ่มเดียวกับคอลัมน์ก่อนหน้า = ยอดชุดเดิมซ้ำ — ตั้งค่าแถว กล่องซ้ำ (PREF.flLoop) w เตือน (ค่าเริ่มต้น) / b ไม่ให้คลี่ / o ไม่เตือน (ผู้ใช้สั่ง 7 ธ.ค. 69)
  { const rp = [], lm = flLp();
    drawFlow._ak = akey; drawFlow._c1 = C0[1] ? [...C0[1].keys()].map(akey).filter(Boolean) : []; drawFlow._ch = chain;
    if (!dn && F.flt === false && chain.length) { const seen = new Set(drawFlow._c1);
      chain.forEach((ids) => { const cur = []; ids.forEach((id) => { const k = akey(id); if (!k) return; if (seen.has(k)) rp.push(id); cur.push(k); }); cur.forEach((k) => seen.add(k)); }); }
    const go3 = `<span class="flw3"><button class="chip sm" data-sid="flT" data-sv="fifo" title="ไล่เงินแบบเข้าก่อนออกก่อน : เงินที่เข้า 1 ครั้ง = 1 ก้อน รายการโอนออกถัดไปนับทั้งรายการจนพอดียอดก้อน (เกิน / ขาด มีหมายเหตุในกล่อง) จบเองเมื่อเงินหมด">ไล่เข้าก่อนออกก่อน</button><button class="chip sm" data-sid="flT" data-sv="pro" title="ไล่เงินตามสัดส่วน : เงินออกแต่ละครั้งแบ่งตามสัดส่วนเงินในบัญชี ณ เวลานั้น (ตรงกับ Timeline กรรมฟอกเงินในรายงาน)">ไล่ตามสัดส่วน</button><button class="chip sm" data-sid="flS" data-sv="seq" title="ดูรายการจริงเรียงตามเวลา 1 ลูกศร = 1 รายการ">ลำดับเหตุการณ์</button></span>`;
    const why = infoI("โหมด ทุกรายการในช่วง : กล่องที่คลี่แสดงเงินออกทั้งหมดของบัญชีนั้นในช่วงเวลาที่กรอง ไม่ผูกกับยอดที่รับมา · บัญชี / กลุ่มที่อยู่ในคอลัมน์ก่อนหน้าแล้ว เมื่อคลี่อีกจะได้ยอดชุดเดิมซ้ำ และคลี่วนต่อได้ไม่จบ · ต้องการตามเงินก้อนเดียวจนจบ ให้ใช้ ไล่เข้าก่อนออกก่อน / ไล่ตามสัดส่วน หรือดู ลำดับเหตุการณ์ (ปุ่ม ก่อน-หลังรายการนี้ ในตารางรายการ) · ตั้งค่าที่แถว กล่องซ้ำ : เตือน (ค่าเริ่มต้น) / ไม่ให้คลี่ / ไม่เตือน — จำไว้ในเครื่องนี้ · ระบบไม่คลี่กล่องซ้ำเองทุกแบบ");
    if (!dn && F.flt === false && drawFlow._blk) lpW = `<div class="flnote flw flv">${IC("warn", 15)} ไม่คลี่ <b>${esc(cut(drawFlow._blk, 30))}</b> — ซ้ำกับคอลัมน์ก่อนหน้า (กล่องซ้ำ = ไม่ให้คลี่) ${why} ${go3}</div>`;
    else if (rp.length && lm !== "o") lpW = `<div class="flnote flw flv">${IC("warn", 15)} <b>${rp.slice(0, 2).map((id) => esc(cut(flowInfo(id).lab, 26))).join(" · ")}${rp.length > 2 ? ` +${rp.length - 2}` : ""}</b> ซ้ำกับคอลัมน์ก่อนหน้า — ยอดที่คลี่ไม่ใช่เงินก้อนเดียวกัน ${why} ${go3}</div>`;
    drawFlow._blk = "";
    if (lm === "w" && rp.length > (drawFlow._lp || 0)) toast("กล่องที่คลี่ซ้ำกับคอลัมน์ก่อนหน้า — ยอดซ้ำ ไม่ใช่เงินก้อนเดียวกัน");
    drawFlow._lp = rp.length; }
  const pvb = !dn && F.pvx && typeof flowPairSides === "function" && flowPairSides() ? `<div class="flhid"><button class="chip sm" data-pvx="0" title="กลับไปภาพคู่บัญชี : ฝั่งซ้าย-ขวาคงที่ เส้นไป-กลับ ได้ภาพเดียวกันไม่ว่าเลือกฝั่งใดเป็นบัญชี">แบบคู่บัญชี (ไป-กลับ)</button></div>` : "";   // เลือกทั้งบัญชีและคู่โอน แล้วสลับมาดูแบบคอลัมน์ = มีปุ่มกลับ (seqview.js)
  const tw = !dn && F.tier && (F.tierW || []).length && [...F.accs].sort().join() === [...(F.tierA || [])].sort().join() && !F.cpa.size && !F.cpg.size && !F.q ? F.tierW.filter((id) => !(F.chain || []).some((c) => c.includes(id))) : [];
  if (tw.length) lpW += `<div class="flnote flv">${vPill("ไม่คลี่เอง", `${tw.length} บัญชี`, "mu", tw.map((id) => flowInfo(id).lab).join(" · "))}${infoI(`${tw.map((id) => flowInfo(id).lab).join(" · ")} — มี statement แล้ว แต่เงินหมุนเวียนทั้งบัญชีมากกว่ายอดที่รับในชาร์ตนี้เกิน ${TIER_IN} เท่า ถ้าคลี่เองเส้นอื่นจะเล็กจนมองไม่เห็น · ดูเงินออกของบัญชีนั้นได้ด้วยปุ่ม ▾ หน้าชื่อกล่อง หรือดับเบิลคลิกกล่อง`)}</div>`;
  box.innerHTML = ban + hid + lpW + pvb + (first > sk0 ? `<div class="flhid"><button class="chip sm" data-fcmore="${first - sk0}" title="แสดงคอลัมน์ที่ซ่อน ${first - sk0} คอลัมน์">◀︎ ${first - sk0} คอลัมน์</button></div>` : "") +
    ((W_) => `<svg width="${W_}" height="${Math.ceil(H + 8)}" viewBox="0 0 ${W_} ${Math.ceil(H + 8)}"${typeof pcOn === "function" && pcOn() ? ' class="pcx"' : ""}>${hd}${svg}</svg>`)(W + (typeof perOn === "function" && perOn() ? 26 : 0)) + (typeof pcCap === "function" ? pcCap() : "");
  { const nc_ = chain.length; if (nc_ > (drawFlow._nc || 0) && box.scrollWidth > box.clientWidth + 8) setTimeout(() => (box.scrollLeft = box.scrollWidth), 40); drawFlow._nc = nc_; }   // มีคอลัมน์ใหม่ = เลื่อนไปขวาสุด ; คลี่เพิ่มในคอลัมน์เดิมไม่เลื่อน
  const sv_ = box.querySelector("svg");                                  // ชี้กล่องที่มีป้ายเลข = ไฮไลต์กล่องอื่นของบัญชีเดียวกัน
  if (sv_) { sv_.addEventListener("pointerover", (e) => { const g = e.target.closest("[data-ak]"); sv_.querySelectorAll(".akon").forEach((x) => x.classList.remove("akon")); if (g) sv_.querySelectorAll(`[data-ak="${g.dataset.ak}"]`).forEach((x) => x.classList.add("akon")); });
    sv_.addEventListener("pointerleave", () => sv_.querySelectorAll(".akon").forEach((x) => x.classList.remove("akon"))); }
}

/* ---------- การสอบปากคำ / คำให้การ (ผู้ใช้สั่ง 5 ธ.ค. 69) ----------
   DB.wit = witness_data.py (หมายเรียกผู้ต้องหา / พยาน / ผู้เสียหายจากชีตชุดทำคดี + สรุปคำให้การจากโฟลเดอร์คำให้การ)
   ชีตดึงสด (TEAM().live) = อ่านสถานะการมาพบใหม่ด้วยตรรกะเดียวกับ witness_data.parse_team (witEvLive) */
const WIT_T = /^(ว่าที่|พล\.\s*[ตอท]\.\s*[ตอท]\.?|[พร]\.\s*[ตอท]\.\s*[ตอท]\.?|ร\.\s*[ตอท]\.|ร้อย(ตรี|โท|เอก)|หญิง|นางสาว|น\.ส\.|นาง|นาย|คุณ|ด\.ญ\.|ด\.ช\.)\s*/;
const WIT_NP = /^(ขอ\s|ขอ statement|สอบ|พยานเกี่ยวข้อง|จิตอาสา)/;     // แถวงานในแท็บหมายเรียกที่ยังไม่ระบุตัวบุคคล
const witFix = (s) => String(s || "").replace(/\s+/g, " ").trim().replace(/^(นาวสาว|นางสาง)/, "นางสาว").replace(/\s*อายุ\s*\d+\s*ปี.*$/, "");
const witCore = (s) => { let x = witFix(s).replace(/\(.*?\)/g, " ").trim().replace(/\s+ร\.น\.?\s*$/, ""), pv; do { pv = x; x = x.trim().replace(WIT_T, ""); } while (pv !== x); return x.replace(/\s+/g, " ").trim(); };
const witK = (s) => witCore(s).replace(/[่-๋็์\s.\-]/g, "").toLowerCase();   // ตรงกับ witness_data.key()
const lev1 = (a, b) => { if (a === b) return true; const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false; let i = 0; while (i < la && i < lb && a[i] === b[i]) i++; return la === lb ? a.slice(i + 1) === b.slice(i + 1) : la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1); };
const WROLE_O = ["sus", "acc", "vic", "wit"], WROLE = { sus: ["ผู้ต้องหา", "#C62828"], acc: ["ผู้กล่าวหา", "#8E24AA"], vic: ["ผู้เสียหาย", "#EF6C00"], wit: ["พยาน", "#1565C0"] };   // ผู้กล่าวหา = ทะเบียนฝ่ายสอบสวน (DB.inv ; 9 ธ.ค. 69) ; ผู้เสียหาย = เป็นพยานเท่านั้น
const WST_ORD = ["stmt", "file", "done", "reg", "nosh", "sent", "none", ""], WDONE = new Set(["stmt", "file", "done"]);
const WIS = { stmt: ["สอบแล้ว · มีสรุปคำให้การ", smc("grn", "#1B5E20"), "check"], file: ["สอบแล้ว · มีไฟล์ (รอสรุป)", "#2E7D32", "doc"], done: ["สอบแล้ว", smc("grn", "#43A047"), "check"], reg: ["อยู่ในทะเบียนฝ่ายสอบสวน", "#5E35B1", "list"],
  nosh: ["ยังไม่มาพบ", "#C62828", "warn"], sent: ["ออกหมายแล้ว รอมาพบ", "#E0A800", "cal"], none: ["ยังไม่ออกหมาย", smc("gry", "#757575"), "cal"], "": ["ยังไม่มีข้อมูลการสอบ", smc("gry", "#9E9E9E"), ""] };
(function () { const f = () => { if (typeof perOn === "function" && perOn()) { WIS.sent[1] = "#B7791F"; WIS.reg[1] = "#1565C0"; } else if (typeof DB === "undefined" || !DB) setTimeout(f, 500); }; setTimeout(f, 0); })();   // เว็บ per : สีสถานะชุดเดียว (แดง เลยกำหนด / เหลือง รอ / เขียว เสร็จ / น้ำเงิน ข้อมูล)
const witStat = (d, n) => (/มาพบแล้ว/.test(d) ? "done" : /ยั+ง\s*ไม่มาพบ/.test(n) ? "nosh" : /ยังไม่ออก/.test(d) ? "none" : /ออกแล้ว/.test(d) ? "sent" : "");
function witEvLive() {
  if (!TEAM().live) return null;
  const ev = [], D = (s) => /^\d+$/.test(s); let sec = "", land = false;
  for (const r of tsR("wit")) {
    if (r[0] === "ลำดับ") { land = /โฉนด/.test(r[1]); continue; }
    if (r.filter(Boolean).length === 1 && r[0] && !D(r[0])) { const t = r[0].replace(/^ข้อมูลหมายเรียก/, "").trim(); sec = /ขายที่ดิน/.test(t) ? "ผู้ขายที่ดิน" : t.startsWith("พยานที่เกี่ยวข้อง") ? "พยานที่เกี่ยวข้อง (หน่วยงาน / บุคคล)" : t; continue; }
    const nm = land ? r[2] : r[1]; if (!D(r[0]) || !nm || WIT_NP.test(witFix(nm))) continue;
    ev.push({ nm, r: "wit", sec, deed: land ? r[1] : "", det: land ? "" : r[2], d: pDate(r[3]), dx: r[3], t: r[4], stx: r[5], off: r[6], note: r[7], st: witStat(r[5], r[7]) });
  }
  for (const r of tsR("vic")) if (D(r[0]) && r[1]) ev.push({ nm: r[1], r: "vic", sec: "ผู้เสียหาย (ผู้บริจาค)", det: [r[2], r[4]].filter(Boolean).join(" "), iss: r[5], stn: r[3], d: pDate(r[6]), dx: r[6], t: r[7], stx: r[8], off: r[9], note: r[10], st: witStat(r[8], r[10]) });
  for (const r of tsR("sus")) if (D(r[0]) && r[1] && (r[2] || r[5])) ev.push({ nm: r[1], r: "sus", sec: "หมายเรียกผู้ต้องหา", iss: r[2].replace(/\s+/g, " ").trim(), d: pDate(r[3]), dx: r[3], t: r[4], stx: r[5], off: r[6], note: r[7], st: witStat(r[5], r[7]) });
  return ev.map((e) => { const o = { k: witK(e.nm) }; for (const [k, v] of Object.entries(e)) if (v !== "" && v != null) o[k] = v; return o; });
}
function witRecalc(w) {                                                 // สถานะ / วันที่สอบล่าสุด / วันนัด (ตรงกับ witness_data.build)
  w.roles.sort((a, b) => WROLE_O.indexOf(a) - WROLE_O.indexOf(b));
  const sts = w.ev.map((e) => e.st || ""), s = w.s || [];
  w.st = s.some((x) => x.kind === "doc") ? "stmt" : (w.f || []).length ? "file" : sts.includes("done") || s.length ? "done" : (sts.length ? sts : [""]).reduce((a, b) => (WST_ORD.indexOf(b) < WST_ORD.indexOf(a) ? b : a));
  if ((w.inv || []).length && /^(|none|sent|nosh)$/.test(w.st)) w.st = "reg";   // อยู่ในทะเบียนฝ่ายสอบสวน (ตรงกับ witness_data.build)
  if (w.roles.includes("acc")) w.roles = w.roles.filter((r) => r !== "vic");
  const dd = s.map((x) => x.date).concat(w.ev.filter((e) => e.st === "done").map((e) => e.d)).filter(Boolean).sort(), nx = w.ev.filter((e) => /^(sent|nosh|none)$/.test(e.st) && e.d).map((e) => e.d).sort();
  w.d = dd.length ? dd[dd.length - 1] : ""; w.dn = nx.length ? nx[nx.length - 1] : ""; return w;
}
function witMerge(a, b) { const u = (x, y) => [...(x || []), ...(y || []).filter((v) => !(x || []).includes(v))];
  return witRecalc({ ...a, roles: u(a.roles, b.roles), ev: [...a.ev, ...b.ev], s: [...(a.s || []), ...(b.s || [])], o: [...(a.o || []), ...(b.o || [])], inv: [...(a.inv || []), ...(b.inv || [])], f: u(a.f, b.f), x: u(a.x, b.x) }); }
let WITC = null;
function witData() {
  const W = DB.wit; if (!W || !W.P) return null;
  if (WITC && WITC.f === TEAM().fetched) return WITC.v;
  const P = W.P.map((w) => ({ ...w, k: witK(w.c || w.n), roles: (w.roles || []).slice(), ev: (w.ev || []).slice() })), ev = witEvLive();
  if (ev && ev.length) { const by = new Map(P.map((w) => [w.k, w])), got = new Set();
    for (const e of ev) { if (!e.k) continue; let w = by.get(e.k);
      if (!w) { const n = witFix(e.nm).replace(/\s*\((?!มหาชน)[^)]*\)\s*$/, "").trim(); w = { n, c: witCore(n), org: /บริษัท|บจก|บมจ|หจก|ห้างหุ้นส่วน|ธนาคาร|มูลนิธิ|สำนักงาน|กรม|limited/i.test(n), roles: [], ev: [], s: [], f: [], k: e.k }; by.set(e.k, w); P.push(w); }
      if (!got.has(e.k)) { got.add(e.k); w.ev = []; }
      const o = { ...e }; delete o.k; delete o.nm; w.ev.push(o); if (!w.roles.includes(e.r)) w.roles.push(e.r); }
    P.forEach((w) => got.has(w.k) && witRecalc(w)); }
  WITC = { f: TEAM().fetched, v: P }; return P;
}
const witRoleH = (w) => (w && w.roles.length ? w.roles.map((r) => `<span class="wrole" style="--c:${WROLE[r][1]}">${WROLE[r][0]}</span>`).join("") : "");
const witStH = (w, sm) => { if (!w) return ""; const s = WIS[w.st] || WIS[""]; return `<span class="wst${sm ? " sm" : ""}" style="--c:${s[1]}" title="${esc(s[0])}">${s[2] ? IC(s[2], 13) : ""}${sm ? "" : esc(s[0])}</span>`; };
const witOff = (w) => { if (!w) return ""; const s = (w.s || []).find((x) => x.officer); if (s) return s.officer; const e = w.ev.filter((x) => x.off).sort((a, b) => (b.st === "done") - (a.st === "done"))[0]; return e ? e.off : ""; };
const witSay = (w) => { if (!w) return ""; const s = (w.s || [])[0]; return s ? s.stance || s.sum || "" : WDONE.has(w.st) ? "สอบแล้ว — ยังไม่มีไฟล์บันทึกคำให้การ" : ""; };
const witDocL = (n) => { const d = window.docItems ? docItems().find((x) => x.cat === "wit" && x.name === n) : null; return d ? `<button class="lnk dopen" data-dopen="${d.id}" title="อ่านต้นฉบับคำให้การ (ข้อความจากไฟล์ — ตัดเลขบัตร / ที่อยู่ / เบอร์โทรแล้ว)">${IC("file", 13)} ${esc(n)}</button>` : esc(n); };
function witSec(p) {                                                    // ส่วน "การสอบปากคำ / คำให้การ" ในรายละเอียดบุคคล
  const w = p.w; if (!w) return "";
  const src = ((DB.wit || {}).folder || "") + "/1_ต้นฉบับคำให้การ";
  const tx = (t) => { const amt = t.cols.findIndex((c) => /ยอด/.test(c)), tot = amt < 0 ? 0 : t.rows.reduce((a, r) => a + (+r[amt] || 0), 0);
    return `<div class="tblwrap"><table class="xt"><thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((v, j) => `<td${j === amt ? ' class="n"' : ""}>${j === amt ? fmt(+v || 0) : esc(v)}</td>`).join("")}</tr>`).join("")}${amt > 0 ? `<tr class="tot"><td colspan="${amt}"><b>รวม ${fmt0(t.rows.length)} รายการ</b></td><td class="n"><b>${fmt(tot)}</b></td>${t.cols.length - amt - 1 > 0 ? `<td colspan="${t.cols.length - amt - 1}"></td>` : ""}</tr>` : ""}</tbody></table></div>`; };
  const stm = (w.s || []).map((s) => `<div class="card wstm">
      <div class="wsh">${s.kind === "doc" ? `<span class="badge g">${IC("doc", 13)} บันทึกคำให้การ</span>` : `<span class="badge g">${IC("scale", 13)} สรุปการสอบปากคำ</span>`} <b>สอบเมื่อ ${s.date ? dTh(s.date) : "-"}${s.time ? ` เวลา ${esc(s.time)} น.` : ""}</b>${s.officer ? ` <span class="muted">· ${esc(s.officer)}</span>` : ""}</div>
      ${s.stance ? `<div class="wsay"><span class="l">ให้การ</span>${esc(s.stance)}</div>` : ""}
      ${s.sum ? `<div class="wsum"><span class="l">พฤติการณ์โดยย่อ</span><p>${esc(s.sum)}</p></div>` : ""}
      ${(s.said || []).length ? `<div class="wsum"><span class="l">ให้การโดยสรุป</span><ol>${s.said.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>` : ""}
      ${s.docs ? `<div class="wsum"><span class="l">เอกสารที่ส่งมอบ</span>${esc([].concat(s.docs).join(" · "))}</div>` : ""}
      ${(s.chk || []).length ? accd(`${IC("warn", 15)} ข้อสังเกตผู้วิเคราะห์ (ต้องตรวจทาน)`, s.chk.length, `<ol>${s.chk.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`) : ""}
      ${s.tx && (s.tx.rows || []).length ? accd(`${IC("list", 15)} รายการเงินตามคำให้การ`, `${fmt0(s.tx.rows.length)} รายการ`, tx(s.tx)) : ""}
      <div class="muted wsrc">${esc(s.src || "")}${s.file ? ` · ไฟล์ ${witDocL(s.file)}` : ""}</div></div>`).join("");
  const unit = (DB.wit || {}).unit || "พนักงานสอบสวนของหน่วย", ox = (w.o || []).length ? " (มีข้อมูลจากแหล่งอื่นเป็นหมายเหตุด้านล่าง)" : "";
  const none = (w.s || []).length ? "" : `<div class="card wstm"><div class="muted">${WDONE.has(w.st) ? `สอบแล้วตามชีตชุดทำคดี${w.d ? ` (${dTh(w.d)})` : ""} — ยังไม่มีสรุปคำให้การ ${infoI(`วางไฟล์บันทึกคำให้การที่ ${src} แล้วให้ผู้วิเคราะห์สรุปลงไฟล์ "สรุปคำให้การ (ข้อมูลหลัก).json" จากนั้นสร้างข้อมูลเว็บใหม่`)}` : w.st === "reg" ? `อยู่ในทะเบียนของฝ่ายสอบสวน${(w.inv || []).map((e) => e.off).filter(Boolean).length ? ` (พงส. ${[...new Set(w.inv.map((e) => e.off).filter(Boolean))].join(", ")})` : ""} — ยังไม่มีบันทึกคำให้การในระบบ${ox}` : w.dn ? `นัดมาพบ ${dTh(w.dn)} — ยังไม่มีการสอบปากคำโดย${unit}${ox}` : `ยังไม่มีการสอบปากคำโดย${unit}${ox}`}</div>${(w.f || []).length ? `<div class="wsrc">ไฟล์คำให้การ (รอสรุป): ${w.f.map(witDocL).join(" · ")}</div>` : ""}</div>`;
  const ev = w.ev.length ? `<h3 class="wh3">${IC("cal", 16)} หมายเรียก / นัดหมาย <small>${w.ev.length}</small></h3><div class="tblwrap"><table class="xt"><thead><tr><th>ฐานะ</th><th>หมวด</th><th>ประเด็น / รายละเอียด</th><th>วันนัด</th><th>สถานะ</th><th>พงส.</th><th>หมายเหตุ</th></tr></thead><tbody>${w.ev.map((e) => `<tr><td>${witRoleH({ roles: [e.r] })}</td><td>${esc(e.sec || "")}</td><td>${esc([e.iss, e.deed ? "โฉนด " + e.deed : "", e.det, e.stn ? "โรงพัก " + e.stn : ""].filter(Boolean).join(" · "))}</td><td>${e.d ? dTh(e.d) : esc(e.dx || "")}${e.t ? ` ${esc(e.t)} น.` : ""}</td><td>${e.st ? witStH({ st: e.st }) : esc(e.stx || "")}</td><td>${esc(e.off || "")}</td><td>${esc(noteClean(e.note || ""))}</td></tr>`).join("")}</tbody></table></div>` : "";
  const oth = (w.o || []).length ? `<h3 class="wh3">${IC("book", 16)} ข้อมูลจากแหล่งอื่น — หมายเหตุ <small>${w.o.length}</small> ${infoI(`การสอบปากคำยึดคำให้การที่${unit}บันทึกเป็นหลัก ; ข้อมูลตามข่าว หรือการให้ถ้อยคำต่อหน่วยงานอื่น อยู่ในส่วนนี้เป็นหมายเหตุ ไม่นับเป็นการสอบปากคำ และไม่ใช้ตั้งคำถามว่า "ให้การต่อพนักงานสอบสวน" — ต้องตรวจทานกับบันทึกคำให้การจริง`)}</h3>` +
    w.o.map((s) => `<div class="card wstm woth"><div class="wsh"><span class="badge">${IC("book", 13)} ${esc(s.ot || "แหล่งอื่น")}</span> <b>${s.date ? dTh(s.date) : "ไม่ระบุวันที่"}</b>${s.officer ? ` <span class="muted">· ${esc(s.officer)}</span>` : ""}</div>
      ${s.sum ? `<p class="wosum">${esc(s.sum)}</p>` : ""}
      ${(s.said || []).length ? accd(`ข้อความตามแหล่งข้อมูล`, s.said.length, `<ol>${s.said.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`) : ""}
      ${(s.chk || []).length ? accd(`${IC("warn", 15)} ข้อสังเกตผู้วิเคราะห์ (ต้องตรวจทาน)`, s.chk.length, `<ol>${s.chk.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`) : ""}
      ${s.tx && (s.tx.rows || []).length ? accd(`${IC("list", 15)} รายการเงินตามแหล่งข้อมูล`, `${fmt0(s.tx.rows.length)} รายการ`, tx(s.tx)) : ""}
      <div class="muted wsrc">${esc(s.src || "")}${s.file ? ` · ไฟล์ ${witDocL(s.file)}` : ""}</div></div>`).join("") : "";
  const reg = window.invWitH ? invWitH(w) : "";
  return `<h2 class="wh2">${IC("scale")} การสอบปากคำ / คำให้การ ${witRoleH(w)} ${witStH(w)}</h2>${reg}${stm}${none}${oth}${(w.x || []).length ? `<div class="muted wsrc">หมายเหตุจากชีต: ${w.x.map(esc).join(" · ")}</div>` : ""}${ev}`;
}

/* ---------- บุคคล (ภาพ + บัญชี + เส้นเงิน) ---------- */
/* ยศทหาร / ตำรวจหน้าชื่อบัญชี (ส.อ. / ด.ต. / พ.ต.ท. …) : ชื่อ-นามสกุลเดียวกันต่างแค่ยศ = คนเดียวกัน (ผู้ใช้สั่ง 14 ธ.ค. 69 ; เฉพาะเว็บที่เปิด per) */
const NK_RK = /^\s*(?:ว่าที่\s*)?(?:พล\.?\s*[ตรอ]\.\s*[ตทอ]\.|พล\.\s*[ตทอ]\.|พ\.\s*ต\.\s*[ตทอ]\.|ร\.\s*ต\.\s*[ตทอ]\.|จ\.\s*ส\.\s*[ตทอ]\.|ส\.\s*ต\.\s*[ตทอ]\.|พ\.\s*[ตทอ]\.|ร\.\s*[ตทอ]\.|น\.\s*[ตทอ]\.|ส\.\s*[ตทอ]\.|จ\.\s*[ตทอ]\.|ด\.\s*ต\.|พลฯ|(?:ร้อย|พัน|สิบ|จ่าสิบ)(?:ตำรวจ)?(?:ตรี|โท|เอก)|ดาบตำรวจ)\s*(?:หญิง\s*)?/;
const nk = (s) => (perOn() ? String(s || "").replace(NK_RK, "") : String(s || "")).replace(/^\s*(นางสาว|นาย|นาง|น\.ส\.|ว่าที่\s*ร\.ต\.หญิง|ว่าที่ร้อยตรีหญิง|ด\.ญ\.|ด\.ช\.|mr\.?|mrs\.?|miss)\s*/i, "").replace(/\s+/g, "");
const nkL = (s) => nk(s).replace(/[่-๋]/g, "");   // คีย์หลวม: ไม่นับเว้นวรรค คำนำหน้า และวรรณยุกต์ (นาย อภิชาติ แซ่หลู = นายอภิชาติ แซ่หลู่)
/* ชื่อบัญชีเหมือน / คล้ายกัน = เรียงติดกัน (ผู้ใช้สั่ง 11 ธ.ค. 69 "กรณีชื่อบัญชีเหมือนหรือคล้ายกันให้จัดวางเรียงกันด้วยเป็นค่าเริ่มต้น")
   คงลำดับเดิมของแถวแรกในแต่ละชื่อ แล้วดึงแถวชื่อเดียวกันมาต่อท้ายทันที ; ชื่อเดียวกัน = ไม่นับคำนำหน้า เว้นวรรค จุด วรรณยุกต์ ตัวพิมพ์ (nkL)
   คล้ายกัน = ชื่อหนึ่งเป็นต้นของอีกชื่อ ≥ 6 ตัว (statement ตัดท้ายชื่อ) ; เป็นการช่วยจัดเรียง ไม่ใช่การยืนยันว่าเป็นคนเดียวกัน */
const NG_CO = /^(บจก\.?|บจ\.?|บริษัท|หจก\.?|ห้างหุ้นส่วนจำกัด|หสม\.?|ร้าน)\s*/;
function nameGroup(rows, nameOf) {
  const key = (r) => nkL(String(nameOf(r) || "").replace(NG_CO, "")).replace(/[.\-()]/g, "").replace(/(จำกัด|จก|coltd|ltd|company|limited)$/i, "");
  const K = rows.map(key), cid = new Array(rows.length).fill(-1), reps = [];
  K.forEach((k, i) => { if (!k) return; let c = reps.findIndex((x) => x === k || (Math.min(x.length, k.length) >= 6 && (x.startsWith(k) || k.startsWith(x))));
    if (c < 0) { c = reps.length; reps.push(k); } else if (k.length > reps[c].length) reps[c] = k; cid[i] = c; });
  const by = new Map(); rows.forEach((r, i) => { const c = cid[i] < 0 ? "u" + i : cid[i]; if (!by.has(c)) by.set(c, []); by.get(c).push(r); });
  return [...by.values()].flat();
}
window.nameGroup = nameGroup;
const noteClean = (s) => String(s || "").replace(/https?:\/\/\S+/g, "").replace(/0\d[\d-]{7,10}/g, "").replace(/[\s\/]+$/, "").replace(/\s{2,}/g, " ").trim();
const dg = (s) => String(s || "").replace(/\D/g, "").replace(/^0+/, "");
let PPL = null, PPV = -1, PPF = "", PPQ = "", PPG = true;
function people() {
  if (PPL && PPL.f === TEAM().fetched) return PPL.v;
  const ph = {}; imgBy((i) => i.cat === "บุคคล").forEach((i) => [i.key, ...(i.al || [])].forEach((k) => (ph[nkL(k)] = ph[nkL(k)] || i)));
  const out = [], seen = {}, SN = {}; DB.accounts.forEach((a) => (SN[nk(a.name)] = (SN[nk(a.name)] || 0) + 100)); DB.cps.forEach((c) => (SN[nk(c[1])] = (SN[nk(c[1])] || 0) + 1));
  const sc = (x) => (SN[nk(x)] || 0) * 1000 + nk(x).length;   // ตัวสะกดที่ตรงชื่อบัญชีที่มี statement > พบในคู่โอนบ่อยกว่า > ยาวกว่า (มีวรรณยุกต์ครบ)
  const merge = (p, nm) => { (p.al = p.al || [p.name]).includes(nm) || p.al.push(nm); if (nk(nm) !== nk(p.name) && sc(nm) > sc(p.name)) p.name = nm; };   // ชื่อเดียวกันต่างแค่เว้นวรรค/วรรณยุกต์ = การ์ดเดียว ใช้ตัวสะกดตาม statement (ผู้ใช้สั่ง 3 ธ.ค. 69)
  DB.accounts.forEach((a) => { const c = DB.groups[a.g][0]; if (c === "t1" || c === "pco") out.push({ name: a.name, eng: "", note: `${a.bank} ${a.acc}`, org: true, acct: true, cat: c, accs: [{ acc: a.acc, bank: a.bank, name: a.name }], img: null }); });
  for (const r of tsR("chart")) {
    if (!isNo(r[0]) || !r[1]) continue;
    const b = r[3].split("\n"), a = r[4].split("\n"), n = r[5].split("\n");
    const p = { name: r[1], eng: r[2], note: noteClean(r[6]), links: linksOf(r[6]), org: /บริษัท|บจก|บมจ|หจก|limited|s\.a\./i.test(r[1]),
      accs: a.map((x, i) => ({ acc: x.trim(), bank: (b[i] || b[0] || "").trim(), name: (n[i] || "").replace(/^[\s\/]+/, "").trim() })).filter((x) => dg(x.acc)), img: ph[nkL(r[1])] };
    const k = nkL(r[1]), o = seen[k];
    if (o) { merge(o, r[1]); if (p.note && !(o.note || "").includes(p.note)) o.note = o.note ? `${o.note} · ${p.note}` : p.note; o.links = [...new Set([...(o.links || []), ...p.links])]; const h = new Set(o.accs.map((x) => dg(x.acc))); p.accs.forEach((x) => h.has(dg(x.acc)) || o.accs.push(x)); o.img = o.img || p.img; continue; }
    seen[k] = p; merge(p, r[1]); out.push(p);
  }
  for (const q of tsPpl()) { const k = nkL(q.name); if (seen[k]) { merge(seen[k], q.name); if (q.note && !seen[k].note) seen[k].note = q.note; seen[k].links = [...new Set([...(seen[k].links || []), ...q.links])]; continue; } seen[k] = { name: q.name, eng: "", note: q.note, links: q.links, org: /บริษัท|บจก|บมจ|หจก|limited|s\.a\./i.test(q.name), accs: [], img: ph[k] }; merge(seen[k], q.name); out.push(seen[k]); }
  for (const q of tsSus()) { const k = nkL(q.name), t = noteClean(q.issue); if (!seen[k]) { seen[k] = { name: q.name, eng: "", note: t, org: false, accs: [], img: ph[k] }; out.push(seen[k]); } else if (t && !(seen[k].note || "").includes(t)) seen[k].note = seen[k].note ? `${seen[k].note} · ${t}` : t; merge(seen[k], q.name); }
  for (const q of DB.pnews || []) { const k = nkL(q.name); let p = seen[k];   // บุคคล / นิติบุคคลตามข่าว (ไฟล์ค่าตั้งของคดี -> DB.pnews ; คดีที่ไม่มีชีตชุดทำคดี ; 7 ธ.ค. 69) — บัญชีระบุเองในไฟล์ ไม่จับชื่อบัญชีอัตโนมัติ (p.pn)
    if (!p) { p = seen[k] = { name: q.name, eng: q.eng || "", note: q.note || "", links: q.links || [], org: !!q.org, accs: [], img: ph[k] }; out.push(p); } else if (q.note && !(p.note || "").includes(q.note)) p.note = p.note ? `${p.note} · ${q.note}` : q.note;
    const h = new Set(p.accs.map((x) => x.acc)); (q.accs || []).forEach((x) => h.has(x.acc) || p.accs.push(x)); p.pn = 1; if (q.cat) p.cat0 = q.cat; merge(p, q.name); }
  for (const p of out) if ((p.al || []).length > 1) { const a = DB.accounts.find((x) => nk(x.name) === nk(p.name)); if (a) p.name = a.name.replace(/\s+/g, " ").trim(); }   // การ์ดที่รวมจากหลายตัวสะกด แสดงชื่อตาม statement
  const W = witData();                                                  // ผู้ต้องหา / พยาน / ผู้เสียหายตามหมายเรียก + คำให้การ (DB.wit) -> ผูกกับการ์ดเดิม ไม่มี = เพิ่มบุคคลใหม่
  if (W) { const idx = new Map(); out.forEach((p) => { if (!p.acct) [p.name, ...(p.al || [])].forEach((x) => { const k = witK(x); if (k && !idx.has(k)) idx.set(k, p); }); });
    const one = (ks) => { const ps = [...new Set(ks.map((k) => idx.get(k)))]; return ps.length === 1 ? ps[0] : null; };
    for (const w of W) { const keys = [...idx.keys()]; let p = idx.get(w.k);
      if (!p && w.k.length >= 8) p = one(keys.filter((k) => k.length >= 8 && Math.min(k.length, w.k.length) / Math.max(k.length, w.k.length) >= 0.75 && (k.startsWith(w.k) || w.k.startsWith(k) || k.endsWith(w.k) || w.k.endsWith(k))));   // ชื่อต่อท้าย/ตัดท้าย (ยาวใกล้กัน — กันข้อความหมายเรียกหน่วยงานที่มีชื่อบุคคลอยู่ท้าย)
      if (!p && w.k.length >= 10) p = one(keys.filter((k) => k.length >= 10 && lev1(k, w.k)));   // สะกดต่าง 1 ตัว (เช่น ประภาพักต์ / ประภาพักตร์)
      if (!p) { p = { name: w.n, eng: "", note: "", links: [], org: !!w.org, accs: [], img: ph[nkL(w.n)] || ph[nkL(w.c)] || null }; out.push(p); idx.set(w.k, p); }
      p.w = p.w ? witMerge(p.w, w) : w; if (/^(นาวสาว|นางสาง)/.test(p.name)) p.name = witFix(p.name); } }   // คำนำหน้าพิมพ์ผิดในชีต
  const A = tsAcc();
  for (const p of out) {
    if (p.acct) continue;
    p.cat = [p.name, ...(p.al || [])].map((x) => (DB.pmap || {})[nk(x)]).find((x) => x && x !== "oth") || p.cat0 || "oth";
    const core = nk(p.name).replace(/จำกัด|\(มหาชน\)|บริษัท|บจก\.?|บมจ\.?/g, ""); if (p.pn || core.length < 6) continue;
    const has = new Set(p.accs.map((a) => dg(a.acc))), hit = (nm) => String(nm || "").replace(/\s+/g, "").includes(core);
    for (const r of A) if (hit(r.name) && !has.has(dg(r.acc))) { has.add(dg(r.acc)); p.accs.push({ acc: r.acc, bank: r.bank, name: r.name }); }
    for (const a of DB.accounts) if (hit(a.name) && !has.has(dg(a.acc))) { has.add(dg(a.acc)); p.accs.push({ acc: a.acc, bank: a.bank, name: a.name }); }
  }
  for (const p of out) if (p.w && !p.acct && (!p.cat || p.cat === "oth") && !p.w.roles.includes("sus")) p.cat = p.w.roles.includes("acc") ? "acc" : p.w.roles.length && p.w.roles.every((r) => r === "vic") ? "vic" : "wit";   // ผู้ถูกเรียกที่ไม่อยู่กลุ่มใด = หมวดพยาน / ผู้เสียหาย
  const og = imgBy((i) => i.cat === "นิติบุคคล").map((i) => [nk(i.key).toUpperCase(), i]);
  out.forEach((p) => { p.links = p.links || []; if (!p.img && p.org) { const n = nk(p.name).toUpperCase(), h = og.find(([k]) => k.length >= 4 && n.includes(k)); if (h) p.img = h[1]; } });
  PPL = { f: TEAM().fetched, v: out }; return out;
}
function pplFlow(p) { // เงินจาก/เข้า บัญชีที่มี statement กับบัญชีของบุคคลนี้ (ตามเลขบัญชี)
  const ak = (s) => (/x/i.test(s) ? "m" + String(s).trim() : dg(s));   // เลขไม่เต็มจาก statement (xxxxxx1234-k) เทียบตรงตัว ไม่ตัดเหลือแต่ตัวเลข
  const set = new Set(p.accs.map((a) => ak(a.acc))), cis = new Set();
  if (!set.size) return null;
  DB.cps.forEach((c, i) => { if (c[0] && set.has(ak(c[0]))) cis.add(i); });
  let rin = 0, rout = 0, n1 = 0, n2 = 0;
  for (const r of DB.tx) if (cis.has(r[4])) { if (IN_K.includes(r[2])) { rout += r[3]; n2 += r[5] || 1; } else { rin += r[3]; n1 += r[5] || 1; } }
  return { rin, rout, n1, n2 };
}
function pplDet(P, i, modal) {                                          // รายละเอียดบุคคล (ใช้ทั้งแบบการ์ด = แผงขวา และแบบตาราง = หน้าต่าง)
  const p = P[i]; if (!p) return ""; const f = pplFlow(p);
  const CAT = DB.pcats || [], cOf = (k) => CAT.find((c) => c[0] === k) || ["oth", "อื่นๆ", "#757575"];
  const A = tsAcc(), have = new Set(DB.accounts.map((a) => dg(a.acc))), stOf = (acc) => (A.find((r) => dg(r.acc) === dg(acc)) || {}).data || "";
  const vic = p.w && (p.w.roles.includes("vic") || p.w.roles.includes("acc"));
  return `${modal ? "" : backBtn()}<div class="card prof">${p.img ? `<button class="pf" data-img="${p.img.id}">${thumbEl(p.img)}</button>` : `<span class="pf ph">${IC(p.org ? "build" : "user", 44)}</span>`}
      <div><h3>${esc(p.name)}</h3>${p.eng ? `<div class="muted">${esc(p.eng)}</div>` : ""}<div style="margin-top:6px">${witRoleH(p.w)}<span class="badge"><span class="dot" style="background:${cOf(p.cat)[2]};width:9px;height:9px;margin-right:5px"></span>${esc(cOf(p.cat)[1])}</span> ${p.note ? `<span class="badge y">${esc(p.note)}</span>` : ""}</div>${p.links.length ? `<div class="pgm">${p.links.map(linkBtn).join("")}</div>` : ""}</div></div>
    ${witSec(p)}
    ${f ? `<div class="grid g2" style="margin-top:10px"><div class="card kpi r"><div class="l">รับเงินจากบัญชีที่มี statement</div><div class="v">${M(f.rin)}</div><div class="s">${fmt(f.rin)} บาท · ${fmt0(f.n1)} ครั้ง</div></div>
      <div class="card kpi"><div class="l">โอนเข้าบัญชีที่มี statement</div><div class="v">${M(f.rout)}</div><div class="s">${fmt(f.rout)} บาท · ${fmt0(f.n2)} ครั้ง</div></div></div>` : ""}
    <h2>${IC("bank")} บัญชี <small>${p.accs.length} บัญชี</small> ${p.accs.length ? `<button class="chip" data-flow="${i}">${IC("flow", 15)} ดูเส้นเงิน</button>` : ""}${vic ? `<button class="chip" data-dn="${i}">${IC("users", 15)} ค้นในรายชื่อผู้บริจาค</button>` : ""}</h2>
    <div class="card">${p.accs.map((a) => li(`${esc(a.bank)} ${esc(a.acc)}`, esc(a.name), `${have.has(dg(a.acc)) ? `<span class="badge g">${IC("check", 12)} มี statement</span>` : /x/i.test(a.acc) ? '<span class="badge" title="statement ของอีกฝั่งพิมพ์เฉพาะเลขท้าย — ต้องขอเลขบัญชีเต็ม">เลขไม่เต็ม</span>' : stBadge(stOf(a.acc)) || '<span class="badge">ยังไม่ขอ</span>'}`)).join("") || '<span class="muted">ชีตยังไม่ระบุบัญชี</span>'}</div>`;
}
function pplGo(p, dn) {                                                 // ดูเส้นเงิน (บัญชีแรก) / ค้นชื่อในรายชื่อผู้บริจาค (ผู้เสียหาย)
  resetF();
  if (dn) { go("ana"); const q = p.w ? p.w.c : p.name, x = $("#fQ"); if (x) x.value = q; donorSearch(q, true); return; }
  const a0 = p.accs[0]; if (/x/i.test(a0.acc)) F.cpa = new Set(["m" + a0.acc + "|" + (a0.name || "") + "|" + (a0.bank || "")]); else F.q = dg(a0.acc);   // เลขไม่เต็ม = ตัวกรองคู่โอนรายบัญชี (คีย์เดียวกับ cpK)
  F.flm = "d"; go("ana");
}
function pplModal(P, i) {
  if (!P[i]) return; if (window.ppOpen && ppOpen({ p: i })) return;   // เว็บที่มีหน้าบุคคลแบบหน้าเดียว = เปิดแผงของคนนั้น (ppone.js)
  openModal(`${pplDet(P, i, true)}<div class="modal-foot">${P[i].w && window.wtOpen && TAB !== "wit" ? `<button class="btn o" onclick="closeModal();wtOpen(${i})">${IC("doc", 15)} หน้าคำให้การ</button>` : ""}<button class="btn" onclick="closeModal()">ปิด</button></div>`, "wide");
  $("#modalBox").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.flow ?? b.dataset.dn; if (k == null) return; closeModal(); pplGo(P[+k], b.dataset.dn != null); };
}
let PPT = LS.get("cib_ppt") || "t";                                     // t = ตาราง (ค่าเริ่มต้น ; ผู้ใช้สั่ง 5 ธ.ค. 69) / c = การ์ด
function pPpl() { if (window.ppOn && ppOn()) return ppHub(); if (PPT === "c") pPplCards(); else pPplTable(); }   // ppHub = หน้าบุคคลรุ่นรวม (ผัง + ตาราง ; pphub.js 12 ธ.ค. 69)
function pplAccH(L) {                                                    // ธนาคาร + เลขบัญชีของบุคคล (ทุกตารางต้องเห็นเลขบัญชี ; ผู้ใช้สั่ง 11 ธ.ค. 69)
  if (!L || !L.length) return ""; const one = (a) => `<span class="nw">${esc(`${a.bank || ""} ${a.acc}`.trim())}</span>`;
  return L.length <= 3 ? L.map(one).join("<br>") : L.slice(0, 3).map(one).join("<br>") + `<br><small class="muted" title="${esc(L.slice(3).map((a) => `${a.bank || ""} ${a.acc}`).join("\n"))}">+ อีก ${fmt0(L.length - 3)} บัญชี</small>`;
}
function pPplTable() {                                                  // ตารางบุคคล: ผู้ต้องหา / พยาน / ผู้เสียหาย + สถานะการสอบปากคำ — กดแถว = รายละเอียด + คำให้การ
  const P = people(), m = $("#main");
  const CAT = DB.pcats || [], cOf = (k) => CAT.find((c) => c[0] === k) || ["oth", "อื่นๆ", "#757575"], ci = (k) => { const i = CAT.findIndex((c) => c[0] === k); return i < 0 ? 99 : i; };
  const r0 = (w) => (w && w.roles.length ? w.roles[0] : "-"), rk = (w) => (w && w.roles.length ? WROLE_O.indexOf(w.roles[0]) : 3), sk = (w) => (w ? (w.st || "u") : "-");
  const rows = P.map((p, i) => ({ p, i, w: p.w || null })).sort((a, b) => rk(a.w) - rk(b.w) || (a.w && b.w ? WST_ORD.indexOf(a.w.st) - WST_ORD.indexOf(b.w.st) : 0) || ci(a.p.cat) - ci(b.p.cat) || a.p.name.localeCompare(b.p.name, "th"));
  const nmH = (r) => `<span class="pnm">${r.p.img ? thumbEl(r.p.img, "pth") : `<span class="pth">${IC(r.p.acct ? "bank" : r.p.org ? "build" : "user", 16)}</span>`}<span><b>${esc(r.p.name)}</b>${r.p.note ? `<small>${esc(r.p.note.length > 90 ? r.p.note.slice(0, 88) + "…" : r.p.note)}</small>` : ""}</span></span>`;
  const cols = [["ชื่อ", (r) => r.p.name, "t", nmH],
    ["สถานะในคดี", (r) => (r.w ? r.w.roles.map((x) => WROLE[x][0]).join(" / ") : ""), "t", (r) => witRoleH(r.w)],
    /* P1 รอบมินิมอล 6 ธ.ค. 69 (ผู้ใช้อนุมัติ): ตัดคอลัมน์ วันที่สอบ / พงส. / ให้การโดยย่อ และการ์ด 5 ใบที่ซ้ำหน้า คำให้การ › ทะเบียน
       เหลือ ชื่อ · สถานะในคดี · สถานะสอบ (ชิปเดียว กดไปหน้าคำให้การ) · กลุ่ม · บัญชี — ห้ามนำคอลัมน์คำให้การกลับมาในตารางนี้ */
    ["สถานะสอบ", (r) => (r.w ? (WIS[r.w.st] || WIS[""])[0] : ""), "t", (r) => (!r.w ? "" : window.wtOpen ? `<button type="button" class="wstb" data-wto="${r.i}" title="เปิดหน้าคำให้การ">${witStH(r.w)}</button>` : witStH(r.w))],
    ["กลุ่ม", (r) => cOf(r.p.cat)[1], "t", (r) => gTag(cOf(r.p.cat)[2], cOf(r.p.cat)[1].split(" (")[0])],
    perOn() ? ["บัญชี", (r) => r.p.accs.map((a) => `${a.bank || ""} ${a.acc}`.trim()).join(" ; "), "t", (r) => pplAccH(r.p.accs)] : ["บัญชี", (r) => r.p.accs.length, "a", (r) => (r.p.accs.length ? fmt0(r.p.accs.length) : "")]];
  const has = (g, v) => rows.some((r) => g(r) === v);
  const facets = [["role", "ทุกสถานะในคดี", (r) => r0(r.w), [...WROLE_O.map((k) => [k, WROLE[k][0], WROLE[k][1]]), ["-", "ไม่อยู่ในหมายเรียก", "#9E9E9E"]].filter(([k]) => has((r) => r0(r.w), k))],
    ["st", "ทุกสถานะการสอบ", (r) => sk(r.w), [...WST_ORD.map((k) => [k || "u", WIS[k][0], WIS[k][1]]), ["-", "ไม่อยู่ในหมายเรียก", "#BDBDBD"]].filter(([k]) => has((r) => sk(r.w), k))],
    ["cat", "ทุกกลุ่ม", (r) => r.p.cat, CAT.filter((c) => has((r) => r.p.cat, c[0])).map((c) => [c[0], c[1].split(" (")[0], c[2]])],
    ["sec", "ทุกหมวดหมายเรียก", (r) => (r.w && r.w.ev.length ? r.w.ev[0].sec || "" : "")],
    ["kind", "บุคคล / นิติบุคคล", (r) => (r.p.acct ? "บัญชีรับบริจาค" : r.p.org ? "นิติบุคคล" : "บุคคล")]];
  const W = rows.filter((r) => r.w), K = (k) => { const v = W.filter((r) => r0(r.w) === k); return [v.length, v.filter((r) => WDONE.has(r.w.st)).length, v.filter((r) => (r.w.s || []).length).length]; };
  const kc = (pk, c, v, l, s) => `<button class="kc" data-pk="${pk}" style="--c:${c}"><span class="v">${v}</span><span class="l">${l}</span>${s ? `<span class="s">${s}</span>` : ""}</button>`;
  const nStm = W.filter((r) => (r.w.s || []).some((s) => s.kind === "doc")).length, nDone = W.filter((r) => WDONE.has(r.w.st)).length;
  m.innerHTML = `<div id="pplX"></div>`;
  const X = xtMount($("#pplX"), { id: "ppl", title: "บุคคล / นิติบุคคลที่เกี่ยวข้อง", ph: "ค้นหาชื่อ / บทบาท / พงส. / คำให้การ / เลขบัญชี", rows, cols, facets, sort0: [],
    search: (r) => [r.p.name, ...(r.p.al || []), r.p.eng, r.p.note, r.w ? r.w.n : "", witOff(r.w), witSay(r.w), ...(r.w ? r.w.ev.map((e) => [e.sec, e.det, e.iss, e.deed, e.note].join(" ")) : []), ...(r.w ? (r.w.s || []).map((s) => [s.sum, ...(s.said || [])].join(" ")) : []), ...r.p.accs.map((a) => a.acc)].join(" "),
    onRow: (r) => pplModal(P, r.i), xl: "บุคคล - สถานะการสอบปากคำ", post: ibx("grid", "แสดงแบบการ์ด", 'data-ppt="c"'),
    note: "ผู้ต้องหา / พยาน / ผู้เสียหาย ตามแท็บหมายเรียกของชีตชุดทำคดี (มาพบแล้ว = สอบแล้ว) + บุคคลจากแท็บข้อมูลทำผัง — กดแถวดูวันที่สอบ คำให้การโดยสรุป พฤติการณ์ และบัญชี ; คำให้การสรุปโดยผู้วิเคราะห์จากไฟล์บันทึกคำให้การ ต้องตรวจทานกับต้นฉบับ",
    rowAttr: () => 'class="click"' });
  m.onclick = (e) => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.wto != null) { e.stopPropagation(); return wtOpen(+b.dataset.wto); }
    if (b.dataset.ppt) { PPT = b.dataset.ppt; LS.set("cib_ppt", PPT); render(); return; }
    if (b.dataset.pk != null) { const [k, v] = b.dataset.pk.split(":"), S = xtS("ppl");
      if (k === "all") S.f = {};
      else if (k === "st") { const F = (S.f.st = S.f.st || new Set()), on = ["stmt", "file", "done"].filter((x) => has((r) => sk(r.w), x)), same = F.size === on.length && on.every((x) => F.has(x)); F.clear(); if (!same) on.forEach((x) => F.add(x)); S.f.role && S.f.role.clear(); }
      else { xtSet("ppl", k, v, true); S.f.st && S.f.st.clear(); }
      X.upd(); } };
}
function pPplCards() {
  const P = people(), q = PPQ.trim().toLowerCase();
  const show = P.map((p, i) => [p, i]).filter(([p]) => (PPF === "img" ? p.img : PPF === "lnk" ? p.links.length : PPF === "org" ? p.org : PPF === "per" ? !p.org : PPF === "wit" ? p.w : true) && (!q || (p.name + p.eng + p.note).toLowerCase().includes(q)));
  const CAT = DB.pcats || [], cOf = (k) => CAT.find((c) => c[0] === k) || ["oth", "อื่นๆ", "#757575"];
  const ord = PPG ? CAT.flatMap((c) => show.filter(([p]) => p.cat === c[0])).concat(show.filter(([p]) => !CAT.some((c) => c[0] === p.cat))) : show;
  const card = ([p, i]) => `<button class="pcard ${i === PPV ? "on" : ""}" data-p="${i}" style="--c:${cOf(p.cat)[2]}">${p.w ? witStH(p.w, true) : ""}${p.img ? thumbEl(p.img) : `<span class="ph">${IC(p.acct ? "bank" : p.org ? "build" : "user", 30)}</span>`}<b>${esc(p.name)}</b>${p.note ? `<small>${esc(p.note)}</small>` : ""}${p.accs.length && !p.acct ? `<span class="cnt">${IC("bank", 13)}${p.accs.length}</span>` : ""}${p.links.length ? `<span class="cnt lk">${IC("link", 13)}${p.links.length}</span>` : ""}</button>`;
  const list = `<h2 class="hasx">${IC("users")} บุคคล / นิติบุคคลที่เกี่ยวข้อง <small>${show.length} / ${P.length} ราย</small><span class="ibxs hx">${ibx("list", "แสดงแบบตาราง", 'data-ppt="t"')}</span></h2>
    <div class="fline" style="margin-bottom:8px">${fSearch("ppQ", PPQ, "ค้นหาชื่อ")}${fSel('id="ppF"', PPF, "ทั้งหมด", [["wit", "ตามหมายเรียก"], ["img", "มีภาพ"], ["lnk", "มีลิงก์"], ["per", "บุคคล"], ["org", "นิติบุคคล"]])}<button class="pill ${PPG ? "on" : ""}" data-pg="1" title="สลับ แยกประเภท / รวมทั้งหมด">แยกประเภท</button></div>
    <span hidden></span>
    ${PPG ? CAT.map((c) => { const v = show.filter(([p]) => p.cat === c[0]); return v.length ? `<h3 class="pch"><span class="dot" style="background:${c[2]}"></span>${esc(c[1])} <small>${v.length}</small></h3><div class="pgrid">${v.map(card).join("")}</div>` : ""; }).join("") : `<div class="pgrid">${show.map(card).join("")}</div>`}`;
  const wide = isWide(), v = wide ? (PPV >= 0 ? PPV : (ord[0] || [0, -1])[1]) : PPV, m = $("#main");
  m.innerHTML = wide ? `<div class="md"><div class="md-l wide">${list}</div><div class="md-r">${pplDet(P, v)}</div></div>` : (v >= 0 ? pplDet(P, v) : list);
  $$(".pcard", m).forEach((b) => b.classList.toggle("on", +b.dataset.p === v));
  m.onclick = (e) => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.ppt) { PPT = b.dataset.ppt; LS.set("cib_ppt", PPT); render(); }
    else if (b.dataset.p != null) { PPV = +b.dataset.p; render(); if (!wide) scrollTo(0, 0); }
    else if (b.dataset.v != null) { PPV = -1; render(); }
    else if (b.dataset.pf != null) { PPF = b.dataset.pf; render(); }
    else if (b.dataset.pg != null) { PPG = !PPG; render(); }
    else if (b.dataset.flow != null || b.dataset.dn != null) pplGo(P[+(b.dataset.flow ?? b.dataset.dn)], b.dataset.dn != null); };
  m.onchange = (e) => { if (e.target.id === "ppF") { PPF = e.target.value; render(); } };
  let tm; m.oninput = (e) => { if (e.target.id !== "ppQ") return; clearTimeout(tm); tm = setTimeout(() => { PPQ = e.target.value; render(); const x = $("#ppQ"); if (x) { x.focus(); x.setSelectionRange(PPQ.length, PPQ.length); } }, 300); };
}

/* ---------- ตารางขอข้อมูล STM (ตามแท็บคุมบัญชี) ---------- */
let SF = { st: "", bank: "", q: "", sys: "" };
/* ---------- บัญชี / บุคคล (รวม 4 เมนู: บัญชี · ขอ STM · บุคคล · ไล่เส้นเงิน ; ผู้สั่งงาน 18 พ.ย. 69) ---------- */
let ACS = "tbl", AXF = { g: "", st: "", fz: "", nd: "", q: "", sort: "" };
const ACS_T = [["tbl", "ตารางบัญชี", "bank"], ["ppl", "บุคคล", "users"]];   // หน้าย่อย ไล่เส้นเงิน เอาออก 3 ธ.ค. 69 (ซ้ำกับหน้า วิเคราะห์เส้นเงิน) — go("trace") = หน้าวิเคราะห์ ; pTrace ไม่ถูกเรียกแล้ว
function pAcct() {
  if (window.accHubTabs) accHubTabs();                                    // หน้าย่อย คุมบัญชี / เป้าหมาย (acchub.js ; เว็บที่มีชีตแผนสั่งการ)
  if (!ACS_T.some((x) => x[0] === ACS) && !(window.ppOn && ppOn() && (ACS === "ctl" || ACS === "tgt"))) ACS = "tbl";
  if (ACS === "ppl") pPpl(); else if (ACS === "ctl" || ACS === "tgt") accHubPage(ACS); else if (window.ppOn && ppOn()) accMain(); else pAccTable();
  const m = $("#main");
  m.insertAdjacentHTML("afterbegin", `<div class="frow subnav only-m" id="acSub" style="margin-bottom:10px">${ACS_T.map(([k, l, ic]) => `<button class="chip ${ACS === k ? "on" : ""}" data-acs="${k}">${IC(ic, 15)} ${l}</button>`).join("")}</div>`);
  $("#acSub").onclick = (e) => { const b = e.target.closest("button[data-acs]"); if (!b) return; e.stopPropagation(); ACS = b.dataset.acs; PV = ""; render(); window.scrollTo(0, 0); };
}
let ACC_ROWS = null;
/* ---------- สถานะขอ statement จากแท็บ "คุมบัญชี" ของชีตแผนสั่งการ (เว็บที่มี DB.plan.tabs ; ผู้ใช้สั่ง 10 ธ.ค. 69 "แยกสีบัญชีที่ขอ STM แล้ว") ----------
   stmSt(เลขบัญชี) -> "have" มี statement ในระบบ / "got" ได้ statement แล้ว รอนำเข้า / "req" ขอแล้ว รอผล / "" ยังไม่ได้ขอ (หรือไม่อยู่ในแท็บ) */
let STMQ = null;
function stmNf(k) { return !!(DB.stmnf && DB.stmnf[String(k).replace(/^0+/, "")]); }   /* ธนาคารตอบแล้วว่าไม่พบรายการเดินบัญชี (เว็บ per ; 21 ธ.ค. 69) */
function stmCtl() {
  const P = typeof DB !== "undefined" && DB && DB.plan; if (!P || !P.tabs) return { rows: [], gid: null };
  const t = ctlTabOf(P.tabs); if (!t) return { rows: [], gid: null };
  const R = typeof pshRows === "function" ? pshRows(t.gid) : t.rows || [], hi = R.findIndex((r) => r.some((x) => /^เลขบัญชี$/.test(String(x).trim())));
  if (hi < 0) return { rows: [], gid: t.gid };
  const H = R[hi].map((x) => String(x).trim()), c = (re) => H.findIndex((h) => re.test(h)), ca = c(/^เลขบัญชี$/), cn = c(/^ชื่อบัญชี/), cb = c(/^บัญชีธนาคาร|^ธนาคาร/), cd = c(/^DATA$/i), cs = c(/^Statement$/i), cl = c(/^เลขหนังสือ/), cdt = c(/^ลงวันที่/), cno = c(/^หมายเหตุ/);
  return { gid: t.gid, sig: R.length + "|" + R.map((r) => (r[cd] || "") + (r[cs] || "") + (r[r.length - 1] || "").length).join(""), rows: R.slice(hi + 1).filter((r) => dg(r[ca]).length >= 6).map((r) => { let d = String(r[ca]).replace(/\D/g, ""); if (d.length === 9 || d.length === 11) d = "0" + d;   /* เลขขึ้นต้น 0 ที่ชีตตัดทิ้ง (10 หลัก / ออมสิน-ธ.ก.ส. 12 หลัก) */
    return { acc: d, name: r[cn] || "", bank: ((r[cb] || "").match(/\(([A-Z]{2,6})\)/) || [0, r[cb] || ""])[1], data: cd >= 0 ? r[cd] || "" : "", stm: cs >= 0 ? r[cs] || "" : "", letter: cl >= 0 ? r[cl] || "" : "", date: cdt >= 0 ? r[cdt] || "" : "", note: cno >= 0 ? r[cno] || "" : "" }; }) };
}
function stmQ() {
  const C = stmCtl(); if (!C.gid) return (STMQ = { sig: "", m: new Map() });
  if (typeof SHC !== "undefined" && typeof pshLoad === "function" && !(SHC[C.gid] && SHC[C.gid].st)) pshLoad(C.gid);   // อ่านชีตสดครั้งแรก (ไม่รอ)
  if (STMQ && STMQ.sig === C.sig) return STMQ;
  const have = new Set(DB.accounts.map((a) => dg(a.acc).replace(/^0+/, ""))), m = new Map();
  for (const r of C.rows) { const k = r.acc.replace(/^0+/, ""); m.set(k, { st: have.has(k) ? "have" : stmNf(k) ? "req" : /ได้แล้ว/.test(r.stm) ? "got" : /ขอแล้ว|ส่งแล้ว|ออกหนังสือแล้ว/.test(r.data) || r.letter ? "req" : /เสนอ/.test(r.data) || /^เสนอขอ|ระบบเสนอ/.test(r.note || "") ? "prop" : "", r, lo: /^\[ลำดับรอง/.test(r.note || ""), sk: /^\[ไม่ต้องขอ/.test(r.note || "") }); }   /* lo = ลำดับรอง พักไว้ก่อน · sk = ไม่ต้องขอ statement (หมายเหตุขึ้นต้นด้วยป้าย ; ผู้ใช้สั่ง 17 ธ.ค. 69) */   // prop = เสนอขอจากเว็บแอพ (stmreq.js) ยังไม่ออกหนังสือ
  return (STMQ = { sig: C.sig, m, rows: C.rows });
}
function stmSt(acc) { const d = dg(acc).replace(/^0+/, ""); if (!d) return ""; const q = stmQ(), e = q.m.get(d); if (e) return e.st; return ""; }
const STMQ_L = { prop: ["เสนอขอ STM · รอออกหนังสือ", smc("blu", "#1E88E5")], req: ["ขอ STM แล้ว · รอข้อมูลจากธนาคาร", smc("yel", "#2E7D32")], got: ["ได้รับ STM แล้ว · รอนำเข้า", smc("grn", "#00695C")] };
function stmBadge(acc) { const s = stmSt(acc), L = STMQ_L[s]; if (!L) return ""; const e = stmQ().m.get(dg(acc).replace(/^0+/, "")), r = e && e.r, p2 = typeof perOn === "function" && perOn();
  const col = p2 ? ({ got: "#2E7D32", req: "#B7791F", prop: "#1565C0" }[s] || L[1]) : L[1];   /* เว็บ per : สีชุดเดียว เขียว = ได้แล้ว · เหลือง = รอ · น้ำเงิน = ข้อมูลทั่วไป */
  const txt = p2 ? (s === "got" ? "✓ ได้รับ STM" : s === "req" ? "🕒 รอข้อมูล STM" : "✉ เสนอขอ STM") : (s === "got" ? "ได้ STM" : "ขอ STM แล้ว");
  return ` <span class="stmq" style="--c:${col}" title="${esc(`${L[0]}${r && r.letter ? " · หนังสือเลขที่ " + r.letter : ""}${r && r.date ? " ลงวันที่ " + r.date : ""} (แท็บคุมบัญชี ชีตแผนสั่งการ)`)}">${txt}</span>`; }
function accRows() {                                                    // รวมบัญชีจาก แท็บคุมบัญชี + บัญชีที่มี statement + แท็บอายัด -> 1 แถวต่อเลขบัญชี
  const SQ = stmQ();
  if (ACC_ROWS && ACC_ROWS.f === TEAM().fetched && ACC_ROWS.sq === SQ.sig) return ACC_ROWS;
  const T1 = new Set(DB.accounts.map((a, i) => (DB.groups[a.g][0] === "t1" ? i : -1)).filter((i) => i >= 0));
  const S = DB.accounts.map(() => ({ inn: 0, out: 0, dep: 0, wd: 0, n: 0 }));
  const rx = new Map();                                                 // เลขบัญชี (ตัด 0 นำหน้า) -> {all, t1, n, by:{ai:amt}} เงินที่บัญชีที่มี statement โอนเข้า
  const cpAcc = DB.cps.map((c) => dg(c[0]));
  DB.tx.forEach((r, i) => { const s = S[r[0]]; s.n += r[5] || 1;
    if (IN_K.includes(r[2])) { s.inn += r[3]; if (r[2] === 1) s.dep += r[3]; return; }
    s.out += r[3]; if (r[2] === 3) s.wd += r[3];
    const k = cpAcc[r[4]]; if (!k) return; let e = rx.get(k); if (!e) rx.set(k, (e = { all: 0, t1: 0, n: 0, by: {} }));
    e.all += r[3]; e.n++; if (T1.has(r[0])) e.t1 += r[3]; e.by[r[0]] = (e.by[r[0]] || 0) + r[3]; });
  const cpG = new Map(); DB.cps.forEach((c) => { const k = dg(c[0]); if (k && !cpG.has(k)) cpG.set(k, c[3]); });
  const fz = tsFrz().secs.flatMap((s) => s.rows.map((r) => ({ ...r, sec: s.title }))), fzm = new Map(fz.map((r) => [dg(r.acc), r]));
  const sheet = tsR("acc").filter((r) => isNo(r[0]) && r[1]).map((r) => ({ no: r[0], acc: r[1], name: r[2], bank: r[3], ref: r[4], data: r[5], wd: r[6], br: r[8], note: r[9] }));
  const map = new Map();
  const cardK = (d) => (d.length === 16 && /^[45]/.test(d) ? d.slice(0, 6) + d.slice(-4) : d);   // เลขบัตรเครดิต 16 หลัก -> เลขบัญชีบัตร 10 หลักตาม statement ธนาคาร (ผู้ใช้ชี้ 18 พ.ย. 69)
  const put = (acc, o) => { const d0 = dg(acc), k = cardK(d0); if (!k) return; if (k !== d0) o = { ...o, card: d0.replace(/(\d{4})(?=\d)/g, "$1 ") }; const e = map.get(k) || { k, acc: String(acc), name: "", bank: "", ai: -1 }; for (const [kk, v] of Object.entries(o)) if (v != null && v !== "" && (e[kk] == null || e[kk] === "" || e[kk] === -1)) e[kk] = v; map.set(k, e); };
  DB.accounts.forEach((a, i) => put(a.acc, { acc: a.acc, name: a.name, bank: a.bank, ai: i, g: a.g }));
  sheet.forEach((r) => put(r.acc, { name: r.name, bank: r.bank, sheet: r }));
  (SQ.rows || []).forEach((r, j) => put(r.acc, { name: r.name, bank: r.bank, sheet: { no: j + 1, acc: r.acc, name: r.name, bank: r.bank, ref: r.letter, data: stmNf(r.acc) ? "ธนาคารตอบว่าไม่พบรายการ" : /ได้แล้ว/.test(r.stm) ? "ได้แล้ว (แท็บคุมบัญชี)" : typeof perOn === "function" && perOn() && r.stm && /ได้แล้ว/.test(r.data) ? `ขอแล้ว${r.letter ? ` (หนังสือ ${r.letter})` : ""} มีข้อมูลเปิดบัญชี ขาด statement` : r.data ? r.data + (r.letter ? ` (หนังสือ ${r.letter})` : "") : /^เสนอขอ|ระบบเสนอ/.test(r.note || "") ? "เสนอขอ (ยังไม่ออกหนังสือ)" : "", wd: "", br: "", note: r.note } }));   // แท็บคุมบัญชีของชีตแผนสั่งการ (เว็บคดีที่มี)
  fz.forEach((r) => put(r.acc, { name: r.name, bank: r.bank }));
  (DB.req || []).forEach((r, j) => put(r.acc, { name: r.name, bank: r.bank, sheet: { no: j + 1, acc: r.acc, name: r.name, bank: r.bank, ref: "", data: "", note: `ควรขอ statement : ${r.why} · ${r.det}` } }));   /* เว็บแยกหน่วย : บัญชีที่ควรขอต่อ (DB.req ; 17 ธ.ค. 69) */
  /* ชีตบัญชีผู้ต้องหา (ชีตแยก ; 6 ธ.ค. 69) : เลขหนังสือ / ลงวันที่ / ผู้ต้องหา / หนังสือตอบ / คำขอเปิดบัญชี / Statement (ได้แล้ว | ยังไม่ได้รับ) */
  tsR("sacc").filter((r) => dg(r[2]).length >= 6).forEach((r) => { const sa = { no: r[0], bank: r[1], acc: r[2], name: r[3], br: r[4], loc: r[5], letter: r[6], date: r[7], sus: r[8], ans: r[9], open: r[10], stm: r[11], lw: r[12], lf: r[13], note: r[14] };
    put(r[2], { name: r[3], bank: ((r[1] || "").match(/\(([A-Z]{2,6})\)/) || [0, r[1]])[1], sa }); });
  const CCI = (DB.cc && DB.cc.card_info) || [];                          // บัตรเครดิตที่มี statement บัตร (เมนูบัตรเครดิต)
  CCI.forEach((c) => put(c.acc, { name: DB.cc.holder || "", bank: "KBANK", card: c.full }));
  const ccAcc = new Map(CCI.map((c) => [c.acc, c])), ccG = CCI.map((c) => cpG.get(c.acc)).find((g) => g != null);
  map.forEach((e) => { if (e.card) { e.acc = e.k; if (e.g == null && !cpG.has(e.k) && ccG != null) e.g = ccG; } });
  const rows = [...map.values()].map((e) => { const s = e.ai >= 0 ? S[e.ai] : null, x = rx.get(e.k) || { all: 0, t1: 0, n: 0, by: {} }, a = e.ai >= 0 ? DB.accounts[e.ai] : null;
    const pc = { kpk: "kpk", lnd: "lnd", ctr: "ctr", con: "con", bld: "bld", sst: "sst", adm: "nom", trip: "trip", com: "com", pco: "pco", relp: "rel", rela: "rel" }[(DB.pmap || {})[nk(e.name || "")]];   // บัญชีในชีตที่ไม่ปรากฏใน statement: ใช้หมวดบุคคล (ชื่อ) จัดกลุ่ม
    const gp = pc ? DB.groups.findIndex((gg) => gg[0] === pc) : -1;
    const sg = (DB.shg || {})[String(e.k).replace(/^0+/, "")];   // กลุ่มจากตัวจัดกลุ่มกลาง (build) มาก่อนการเดาจากชื่อ
    const g = e.g != null ? e.g : sg != null ? sg : (cpG.has(e.k) ? cpG.get(e.k) : gp >= 0 ? gp : DB.groups.findIndex((gg) => gg[0] === "oth"));
    const st = e.sheet && e.sheet.data ? e.sheet.data : e.sa ? (e.sa.stm === "ได้แล้ว" ? "ได้แล้ว (ชีตบัญชีผู้ต้องหา)" : e.sa.letter ? `ขอแล้ว (หนังสือ ${e.sa.letter})` : "") : "";
    if (e.ai < 0 && ccAcc.has(e.k)) return { ...e, g, s, x, fz: fzm.get(e.k) || null, st: "มี statement บัตรเครดิต", stx: st, cc: ccAcc.get(e.k), bal: null, first: "", last: "" };
    return { ...e, g, s, x, fz: fzm.get(e.k) || null, st: e.ai >= 0 ? "ในระบบวิเคราะห์" : /ได้แล้ว/.test(st) ? "ได้แล้ว รอนำเข้า" : st || "ยังไม่ขอ",
      stx: st, bal: a ? a.bal : null, first: a ? a.first : "", last: a ? a.last : "" }; });
  ACC_ROWS = { rows, T1, f: TEAM().fetched, sq: SQ.sig };
  return ACC_ROWS;
}
/* ---------- ตารางบัญชีรวม (ผู้ใช้สั่ง 3 ธ.ค. 69) : ตารางบัญชี + คุมข้อมูล STM = ตารางเดียว แบบมินิมอล ----------
   แถว = stmRows() (ทุกบัญชีในตารางบัญชี : มี statement + แท็บคุมบัญชี + แท็บอายัด รวมกับบัญชีที่ควรขอ statement ที่ยังไม่มีแถว) 1 แถวต่อเลขบัญชี
   ตัวกรองของหน้า AXF : st สถานะข้อมูล ("" ทั้งหมด / has มีข้อมูลแล้ว / no ยังไม่มีข้อมูล / ขั้นใน STG) · g ประเภทบัญชี (กลุ่ม) · nd ควรขอ · fz อายัด · q ค้นหา
   ค้นหา / เรียง / กรองรายคอลัมน์ / Excel = xtMount("acct") ; อัปโหลด statement + ดูไฟล์ดิบ = stmup.js (ตัวช่วยบนเครื่องวิเคราะห์)
   ห้ามแยกกลับเป็น 2 ตาราง / การ์ดกลุ่มขนาดใหญ่ ; เมนู คุมข้อมูล STM และแท็บ ขอ statement ของหน้างาน ชี้มาที่หน้านี้ (go("stmreq")) */
function pAccTable() {
  const ALL0 = stmRows(), LV = window.stmupLive ? stmupLive() : new Map(), m = $("#main"), S = xtS("acct");
  const ALL = ALL0.concat([...LV.values()].filter((v) => v.isNew && !ALL0.some((r) => r.k === v.k)).map((v) => ({ k: v.k, bank: v.bank, acc: v.acc, name: v.name, gl: "นำเข้าใหม่", gc: "#1565C0", stg: "got", row: null, inSheet: false, added: null, stx: "", rank: 0, t1: 0, sus: 0, last: "", ref: "", det: "" })));
  const gix = (r) => (r.row ? r.row.g : r.gi >= 0 ? r.gi : -1), gk = (r) => (gix(r) >= 0 ? "g" + gix(r) : "e" + r.gl), gord = (r) => (gix(r) >= 0 ? gix(r) : 900);
  const inn = (r) => (r.row && r.row.s ? r.row.s.inn : 0), out = (r) => (r.row && r.row.s ? r.row.s.out : 0), fzA = (r) => (r.row && r.row.fz ? r.row.fz.amt : 0), isFz = (r) => !!(r.row && r.row.fz);
  const isNd = (r) => !!(r.rank && r.stg !== "done"), stL = (r) => STG.find((s) => s[0] === r.stg), stT = (r) => (r.stg === "done" ? "มีข้อมูลแล้ว" : stL(r)[1]);
  const okSt = (r) => !AXF.st || (AXF.st === "has" ? r.stg === "done" : AXF.st === "no" ? r.stg !== "done" : r.stg === AXF.st);
  const pass = (r, skip) => (skip === "st" || okSt(r)) && (skip === "g" || !AXF.g || gk(r) === AXF.g) && (skip === "nd" || !AXF.nd || isNd(r)) && (skip === "fz" || !AXF.fz || isFz(r));
  const cnt = (skip, f) => ALL.filter((r) => pass(r, skip) && f(r)).length;
  const G = new Map(); ALL.forEach((r) => { const k = gk(r); if (!G.has(k)) G.set(k, { k, l: r.gl, c: r.gc, o: gord(r), n: 0 }); if (pass(r, "g")) G.get(k).n++; });
  const rows = ALL.filter((r) => pass(r));
  const R = nameGroup((AXF.st && AXF.st !== "has") || AXF.nd ? rows       // มุมมองยังไม่มีข้อมูล / ควรขอ: เรียงตามขั้น -> ลำดับควรขอ -> ยอดรับ (ลำดับของ stmRows)
    : rows.slice().sort((a, b) => gord(a) - gord(b) || (a.stg === "done" ? 0 : 1) - (b.stg === "done" ? 0 : 1) || inn(b) - inn(a) || (b.t1 + b.sus) - (a.t1 + a.sus)), (r) => r.name);   // ปกติ: เรียงตามกลุ่ม เริ่มจากบัญชีรับบริจาค ; ชื่อเหมือน / คล้ายกันเรียงติดกัน (nameGroup)
  const noV = !!AXF.st && AXF.st !== "has", any = AXF.st || AXF.g || AXF.nd || AXF.fz;
  const seg = (v, l, c, on, n) => `<button type="button" class="${on ? "on" : ""}" data-axk="st" data-axv="${v}">${c ? `<i style="background:${c}"></i>` : ""}${l} <b>${fmt0(n)}</b></button>`;
  const tog = (k, ic, l, n, t) => (n || AXF[k] ? `<button type="button" class="chip${AXF[k] ? " on" : ""}" data-axk="${k}" data-axv="1" title="${esc(t)}">${IC(ic, 14)} ${l} <b>${fmt0(n)}</b></button>` : "");
  const PH = {}; imgBy((i) => i.cat === "บุคคล").forEach((i) => [i.key, ...(i.al || [])].forEach((k) => (PH[nk(k)] = PH[nk(k)] || i)));
  const gbar = () => { const g = AXF.g && G.get(AXF.g); if (!g) return "";
    const rs = ALL.filter((r) => gk(r) === AXF.g), gi = rs[0] && gix(rs[0]) >= 0 ? gix(rs[0]) : null, t1g = gi != null && DB.groups[gi] && DB.groups[gi][0] === "t1", sm = (f) => rs.reduce((t, r) => t + f(r), 0);
    const seen = new Set(), im = t1g ? imgBy((i) => i.cat === "นิติบุคคล" && /มูลนิธิ/.test(i.key || i.title)).slice(0, 1) : [];
    if (!t1g) for (const r of rs.slice().sort((a, b) => inn(b) - inn(a))) { const i = PH[nk(r.name)]; if (i && !seen.has(i.id) && im.length < 3) { seen.add(i.id); im.push(Object.assign({}, i, { pn: r.name, pa: r.acc })); } }
    const ais = rs.filter((r) => r.row && r.row.ai >= 0).map((r) => r.row.ai), fz = sm(fzA);
    return `<div class="agsum gx" style="--c:${g.c}">${im.length ? `<span class="gcov" style="--c:${g.c}">${im.map((i) => `<img alt="" loading="lazy" src="data:image/jpeg;base64,${i.th}"${i.pn ? ` data-pt="${esc(i.pn)}" data-pa="${esc(dg(i.pa || ""))}"` : ""}>`).join("")}</span>` : ""}
      <span class="gt"><b${gi != null ? ` data-ptg="${gi}"` : ""}>${esc(g.l)}</b><small>${fmt0(rs.length)} บัญชี · มีข้อมูล ${fmt0(rs.filter((r) => r.stg === "done").length)} · เข้า ${M(sm(inn))} · ออก ${M(sm(out))}${t1g ? "" : ` · รับจากบัญชีรับบริจาค ${M(sm((r) => r.t1 || 0))}`}${fz ? ` · อายัด ${M(fz)}` : ""}</small></span>
      <span class="ibxs">${ais.length ? ibx("flow", "วิเคราะห์เส้นเงินทั้งกลุ่ม", `data-axg="${ais.join(",")}"`) : ""}${ibx("fx", "ทุกประเภทบัญชี", 'data-axk="g" data-axv=""')}</span></div>`; };
  m.innerHTML = `<div class="ahd"><h2>${IC("bank")} ตารางบัญชี <small>${fmt0(ALL.length)} บัญชี</small> ${syncBtn()}</h2><span class="aup">${window.stmupChip ? stmupChip() : ""}${window.stmupOff ? `<button class="btn na" type="button" disabled aria-disabled="true" title="${esc(window.stmupOff)}">${IC("upload", 16)} อัปโหลด statement</button>` : `<button class="btn" type="button" data-up="">${IC("upload", 16)} อัปโหลด statement</button>`}</span></div>
  <div class="aflt"><label class="sbox axq">${IC("search", 16)}<input type="search" id="axQ" value="${esc(AXF.q || "")}" placeholder="ค้นหาเลขบัญชี / ชื่อ / ธนาคาร / หนังสือ" aria-label="ค้นหาบัญชี"></label><div class="aseg">${seg("", "ทั้งหมด", "", !AXF.st, cnt("st", () => true))}${seg("has", "มีข้อมูลแล้ว", smc("grn", "#1B7A4A"), AXF.st === "has", cnt("st", (r) => r.stg === "done"))}${seg("no", "ยังไม่มีข้อมูล", smc("gry", "#B3261E"), noV, cnt("st", (r) => r.stg !== "done"))}</div>
    ${(() => { const g = AXF.g && G.get(AXF.g), c = g ? g.c : "var(--mut)"; return `<button type="button" class="chip gchip axgb${g ? " on" : ""}" data-axgd="1" style="--c:${g ? g.c : "#90A4AE"}" aria-expanded="false" title="เลือกประเภทบัญชี"><span class="dot" style="background:${c}"></span>${g ? esc(g.l) : "ทุกประเภทบัญชี"} <small>${g ? fmt0(g.n) : fmt0([...G.values()].length) + " ประเภท"}</small> <span class="car">▾</span></button>`; })()}
    <span class="atog">${tog("nd", "star", "ควรขอ", cnt("nd", isNd), "บัญชีที่ยังไม่มี statement และรับเงินจากบัญชีรับบริจาคหรือบัญชีผู้ต้องหาตั้งแต่ 500,000 บาท")}${tog("fz", "lock", "อายัด", cnt("fz", isFz), "บัญชีที่อายัดแล้ว (แท็บข้อมูลอายัด)")}${any ? ibx("fx", "ล้างตัวกรอง", 'data-axk="clear"') : ""}</span></div>
  ${noV ? `<div class="frow stgs">${STG.filter((s) => s[0] !== "done" && (cnt("st", (r) => r.stg === s[0]) || AXF.st === s[0])).reverse().map((s) => `<button class="chip gchip${AXF.st === s[0] ? " on" : ""}" data-axk="st" data-axv="${s[0]}" data-axt="1" style="--c:${s[2]}"><span class="dot" style="background:${s[2]}"></span>${s[1]} <b>${fmt0(cnt("st", (r) => r.stg === s[0]))}</b></button>`).join("")}</div>` : ""}
  <div class="agch axgp" id="axGp" hidden><button class="chip gchip${!AXF.g ? " on" : ""}" data-axk="g" data-axv="" style="--c:#90A4AE"><span class="dot" style="background:#90A4AE"></span>ทุกประเภทบัญชี</button>${[...G.values()].filter((g) => g.n || AXF.g === g.k).sort((a, b) => a.o - b.o || String(a.l).localeCompare(String(b.l), "th")).map((g) => `<button class="chip gchip${AXF.g === g.k ? " on" : ""}" data-axk="g" data-axv="${esc(g.k)}" style="--c:${g.c}"><span class="dot" style="background:${g.c}"></span>${esc(g.l)} <small>${fmt0(g.n)}</small></button>`).join("")}</div>
  ${gbar()}<div id="acW"></div>`;
  const stH = (r) => { const s = stL(r), add = !r.inSheet && !r.added && r.k && r.stg === "todo", lv = LV.get(r.k);
    return `<span class="tadw"><span class="badge ${s[4]}"${s[4] ? "" : ` style="background:color-mix(in srgb,${s[2]} 16%,transparent);color:${s[2]}"`}>${IC(s[3], 12)} ${stT(r)}</span>${isNd(r) ? `<span class="gnum" style="--c:${r.gc};--ci:${inkOn(r.gc)}" title="ควรขอ statement ลำดับ ${r.rank} (รับเงินจากบัญชีรับบริจาค / บัญชีผู้ต้องหา ตั้งแต่ 500,000 บาท)">${r.rank}</span>` : ""}${add ? `<button class="ibx sm tadd" type="button" data-sadd="${esc(r.k)}" title="เพิ่มบัญชีนี้ในแท็บคุมบัญชี (Google Sheet)" aria-label="เพิ่มในแท็บคุมบัญชี">${IC("plus", 15)}</button>` : ""}</span>` +
      (lv ? `<br><small class="alv">${esc(lv.t)}</small>` : r.added ? `<br><small class="muted">${r.added.m === "copy" ? "คัดลอกไปวางในชีตแล้ว" : "เพิ่มในชีตแล้ว"} · รอชีตอัปเดต</small>` : r.stx && r.stx !== s[1] ? `<br><small class="muted">${esc(r.stx)}</small>` : ""); };
  const fzH = (r) => { const x = r.row; return x && x.fz ? `<span class="badge r">${IC("lock", 11)} ${fmt(x.fz.amt)}</span>` : x && x.cc && x.cc.bal < -0.005 ? `<span class="badge y" title="ยอดชำระเกินค้างในบัตร ณ รอบบิล ${dTh(x.cc.bal_date)} — ยังไม่อายัด">เสนออายัด ${fmt(-x.cc.bal)}</span>` : "–"; };
  const acH = (r) => { const x = r.row, mask = /x/i.test(r.acc) || !r.k;
    return `<span class="ibxs">${x && x.cc ? ibx("card", "รายการใช้จ่ายบัตรนี้", `data-axc="${r.k.slice(-4)}"`) : ""}${x && x.ai >= 0 ? ibx("flow", "วิเคราะห์เส้นเงินบัญชีนี้", `data-axa="${x.ai}"`) : r.t1 + r.sus > 0 || (x && x.x.all) ? ibx("route", "ดูรายการโอนเข้าบัญชีนี้", `data-axq="${esc(r.acc)}"`) : ""}${mask ? "" : ibx("folder", "ไฟล์ของบัญชีนี้ — ดาวน์โหลดไฟล์ดิบ / ไฟล์ EDIT / ไฟล์สรุปรวม", `data-raw="${esc(r.k)}"`)}${mask || (x && x.cc) ? "" : window.stmupOff ? ibx("upload", window.stmupOff, 'disabled aria-disabled="true"') : ibx("upload", "อัปโหลด statement ของบัญชีนี้", `data-up="${esc(r.k)}"`)}</span>`; };
  S.q = AXF.q || "";
  /* T1 รอบมินิมอล 6 ธ.ค. 69 (ผู้ใช้อนุมัติ): ชิปประเภทบัญชี 16 ชิป 2 แถว → ปุ่มเลือกประเภทบัญชีปุ่มเดียว (รายการมีจุดสีกลุ่ม) แถวเดียวกับช่องค้นหาและแถบสถานะ ;
     ช่องค้นหาของตารางย้ายขึ้นมาแถวนี้ (xtMount noBar + extQ) — ห้ามกลับไปวางชิปประเภทบัญชีเปิดค้าง */
  const XA = xtMount($("#acW"), { id: "acct", title: "รายบัญชี", noBar: true, extQ: true, ph: "ค้นหาเลขบัญชี / ชื่อ / ธนาคาร / เลขหนังสือ / หมายเหตุ", rows: R, xl: () => ["ตารางบัญชี", (G.get(AXF.g) || {}).l || "", AXF.st === "has" ? "มีข้อมูลแล้ว" : AXF.st ? (STG.find((s) => s[0] === AXF.st) || [0, "ยังไม่มีข้อมูล"])[1] : "", AXF.nd ? "ควรขอ statement" : "", AXF.fz ? "อายัด" : ""],
    search: (r) => `${r.bank} ${r.acc} ${dg(r.acc)} ${r.name} ${r.gl} ${stT(r)} ${r.stx} ${r.det} ${r.row && r.row.card ? r.row.card : ""}`,
    cols: [["#", () => 0, "n"],
      ["บัญชี", (r) => `${r.name} ${r.bank} ${r.acc}`, "t", (r) => `<span class="gacc" style="--c:${r.gc}">${labAcc(`${r.bank || "-"} ${r.acc} ${r.name || "ไม่ทราบชื่อบัญชี"}`)}${r.row && r.row.card ? `<br><small class="muted">บัตรเครดิต ${esc(r.row.card)}</small>` : ""}</span>${window.stmWhyBtn ? stmWhyBtn(r.acc) : ""}`],
      ["ประเภทบัญชี", (r) => r.gl, "t", (r) => gTag(r.gc, r.gl)],
      ["สถานะข้อมูล", (r) => stT(r) + (isNd(r) ? ` · ควรขอลำดับ ${String(r.rank).padStart(2, "0")}` : ""), "t", stH],
      ["ช่วงข้อมูล", (r) => (r.row && r.row.first ? `${r.row.first} ถึง ${r.row.last}` : ""), "t", (r) => (r.row && r.row.first ? `<span class="nw">${dTh(r.row.first)} – ${dTh(r.row.last)}</span>` : r.last ? `<small class="muted nw">รับเงินล่าสุด ${dTh(r.last)}</small>` : "")],
      ["เงินเข้า", inn, "a"], ["เงินออก", out, "a"], ["คงเหลือล่าสุด", (r) => (r.row && r.row.bal != null ? r.row.bal : 0), "a"],
      ["จากบัญชีรับบริจาค", (r) => r.t1 || 0, "a"], ["จากบัญชีผู้ต้องหา", (r) => r.sus || 0, "a"], ["อายัด", fzA, "a", fzH],
      ["หนังสือ / หมายเหตุ", (r) => r.det, "t", (r) => (r.det ? `<small class="muted" title="${esc(r.det)}">${esc(r.det.length > 90 ? r.det.slice(0, 89) + "…" : r.det)}</small>` : "")],
      ["", () => "", "x", acH]],
    sum: (rs) => { const t = (f) => rs.reduce((a, r) => a + f(r), 0), z = t(fzA); return `เข้า ${M(t(inn))} · ออก ${M(t(out))}${z ? ` · อายัด ${M(z)}` : ""}`; },
    rowAttr: (r) => (r.row ? 'class="click"' : ""), onRow: (r, e) => { if (r.row && !e.target.closest("button")) accDetail(r.k); },
    onUpdate: () => { AXF.q = S.q; const qi = $("#axQ"); if (qi && qi.value !== S.q && document.activeElement !== qi) qi.value = S.q; },
    note: "ตารางเดียว 1 แถวต่อเลขบัญชี: บัญชีที่มี statement ในระบบ + แท็บคุมบัญชี (สถานะขอ statement) + แท็บข้อมูลอายัด ของชีตชุดทำคดี + บัญชีที่ควรขอ statement (ยังไม่มี statement และรับเงินจากบัญชีรับบริจาคหรือบัญชีผู้ต้องหาตั้งแต่ 500,000 บาท — วงเลขหลังสถานะ = ลำดับที่ควรขอ) · เงินเข้า / เงินออก / คงเหลือล่าสุด มีเฉพาะบัญชีที่มีข้อมูลแล้ว · จากบัญชีรับบริจาค / จากบัญชีผู้ต้องหา ดูจาก statement ฝั่งผู้โอน จึงเห็นแม้บัญชีนี้ยังไม่มี statement (บัญชีที่ควรขอใช้ค่าจากข้อมูลสรุปทางการ) · ปุ่ม + = เพิ่มบัญชีในแท็บคุมบัญชี · ไอคอนลูกศรลง = ดาวน์โหลดไฟล์ดิบ / ลูกศรลง E = ดาวน์โหลดไฟล์ EDIT (หลายไฟล์รวมเป็น zip ; ดาวน์โหลดได้บนเครื่องวิเคราะห์ที่เปิดตัวช่วยนำเข้า) · ไอคอนแฟ้ม = รายชื่อไฟล์ input / output ของบัญชี · ไอคอนลูกศรขึ้น = อัปโหลด statement ของบัญชีนั้น (ต้องเปิดตัวช่วยนำเข้าบนเครื่องวิเคราะห์) · กดแถว = รายละเอียดบัญชี" });
  { const qi = $("#axQ"); let tq; if (qi) qi.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { S.q = qi.value; AXF.q = qi.value; XA.upd(); }, 250); }; }
  m.onclick = (e) => { const b = e.target.closest("button"); if (!b) { const gp = $("#axGp"); if (gp && !gp.hidden && !e.target.closest("#axGp")) { gp.hidden = true; const gb = $("[data-axgd]"); if (gb) gb.setAttribute("aria-expanded", "false"); } return; } if (tsClick(b)) return; const d = b.dataset;
    if (d.axgd != null) { const gp = $("#axGp"); gp.hidden = !gp.hidden; b.setAttribute("aria-expanded", String(!gp.hidden)); return; }
    if (d.axc != null) return ccOpen(d.axc);
    if (d.axa != null) { resetF(); F.accs.add(+d.axa); F.flm = "d"; return go("ana"); }
    if (d.axg != null) { resetF(); d.axg.split(",").forEach((i) => F.accs.add(+i)); F.flm = "d"; return go("ana"); }
    if (d.axq != null) { resetF(); F.q = d.axq; F.flm = "d"; return go("ana"); }
    if (d.sadd != null) { const r = ALL.find((x) => x.k === d.sadd); if (r) teamAdd({ bank: r.bank, acc: r.acc, name: r.name }); return; }
    if (d.dlr != null || d.dle != null) { const r = ALL.find((x) => x.k === (d.dlr != null ? d.dlr : d.dle));
      if (!window.stmupDl) return toast("โหลดส่วนดาวน์โหลดไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่");
      return r && stmupDl({ k: r.k, bank: r.bank, acc: r.acc, name: r.name }, d.dle != null ? "edit" : "raw"); }
    if (d.up != null || d.raw != null) { const k = d.up != null ? d.up : d.raw, r = k ? ALL.find((x) => x.k === k) : null, o = r ? { k: r.k, bank: r.bank, acc: r.acc, name: r.name } : null;
      if (!window.stmupOpen) return toast("โหลดส่วนอัปโหลดไม่สำเร็จ — ลองโหลดหน้าเว็บใหม่");
      return d.raw != null ? stmupFiles(o) : stmupOpen(o); }
    if (d.axk) { const k = d.axk, v = d.axv; if (k === "clear") AXF = { g: "", st: "", fz: "", nd: "", q: AXF.q, sort: "" }; else if (k === "st") AXF.st = d.axt && AXF.st === v ? "no" : v; else AXF[k] = AXF[k] === v ? "" : v; S.lim = 300; return render(); } };
}
function accDetail(k) {
  const { rows, T1 } = accRows(), r = rows.find((x) => x.k === k); if (!r) return;
  if (window.newSeen && r.acc) newSeen(r.acc);                            // เปิดดูแล้ว = ป้าย NEW ของบัญชีนี้หาย (newbadge.js)
  const top = (side) => { if (r.ai < 0) return []; const mm = new Map();
    DB.tx.forEach((t, i) => { if (t[0] !== r.ai || IN_K.includes(t[2]) !== (side === "in")) return; const ci = cpOf(i); const o = mm.get(ci) || [0, 0]; o[0] += t[3]; o[1] += t[5] || 1; mm.set(ci, o); });
    return [...mm.entries()].sort((a, b) => b[1][0] - a[1][0]).slice(0, 10); };
  const cpRow = ([ci, v]) => { const c = DB.cps[ci]; return `<tr><td>${esc(c[1] || c[0])} <small class="muted">${esc(c[2])} ${esc(c[0])}</small></td><td>${gTag(DB.groups[c[3]][2], cgL(c))}</td><td class="n">${fmt(v[0])}</td><td class="n">${fmt0(v[1])}</td></tr>`; };
  const s = r.s, by = Object.entries(r.x.by).sort((a, b) => b[1] - a[1]);
  const kp = (l, v, c) => `<div class="card kpi ${c || ""}"><div class="l">${l}</div><div class="v">${MK(v)}</div><div class="s">${fmt(v)} บาท</div></div>`;
  const gc = DB.groups[r.g] ? DB.groups[r.g][2] : "#999";
  openModal(`<div class="gx mhd" style="--c:${gc}"><h3>${esc(r.bank)} ${esc(r.acc)}<br><small>${esc(r.name)}</small></h3>${DB.groups[r.g] ? gTag(gc, DB.groups[r.g][1].split(" (")[0]) : ""}</div>
    <p><span class="badge ${r.ai >= 0 ? "g" : ""}">${esc(r.st)}</span>${r.stx && r.stx !== r.st ? ` <small class="muted">(${esc(r.stx)})</small>` : ""}${r.fz ? ` <span class="badge r">${IC("lock", 11)} อายัด ${fmt(r.fz.amt)} บาท · ${esc(r.fz.date)} · หนังสือ ${esc(r.fz.ref)}</span>` : ""}${r.first ? ` <small class="muted">statement ${dTh(r.first)} – ${dTh(r.last)}</small>` : ""}</p>
    ${r.sheet && !(window.accHub && DB.plan && DB.plan.tabs) ? `<p class="muted" style="font-size:.84rem">เลขที่หนังสือ ${esc(r.sheet.ref || "-")} · รายการถอนเงิน ${esc(r.sheet.wd || "-")}${r.sheet.note ? " · " + esc(r.sheet.note) : ""}</p>` : ""}
    <div class="grid g4">${s ? kp("เงินเข้า", s.inn) + kp("เงินออก", s.out, "r") + kp("ฝากเงินสด", s.dep, "g") + kp("ถอนเงินสด", s.wd, "x") : ""}${r.bal != null ? kp("คงเหลือล่าสุด", r.bal, "y") : ""}${kp("รับจากบัญชีมูลนิธิ", r.x.t1, "r")}${kp("รับจากบัญชีที่มี STM", r.x.all)}</div>
    ${by.length ? `<div class="lab">เงินที่บัญชีที่มี statement โอนเข้าบัญชีนี้</div><div class="tblwrap"><table><tr><th>บัญชีผู้โอน</th><th class="n">ยอด (บาท)</th></tr>${by.map(([ai, v]) => { const a = DB.accounts[ai]; return `<tr><td>${T1.has(+ai) ? "<b>" : ""}${esc(a.name)} <small class="muted">${a.bank} ${a.acc}</small>${T1.has(+ai) ? "</b> <span class='badge r'>บัญชีมูลนิธิ</span>" : ""}</td><td class="n">${fmt(v)}</td></tr>`; }).join("")}</table></div>` : ""}
    ${r.ai >= 0 ? `<div class="lab">เงินเข้าจาก 10 อันดับ</div><div class="tblwrap"><table><tr><th>คู่โอน</th><th>กลุ่ม</th><th class="n">ยอด</th><th class="n">ครั้ง</th></tr>${top("in").map(cpRow).join("")}</table></div>
      <div class="lab">เงินออกไป 10 อันดับ</div><div class="tblwrap"><table><tr><th>คู่โอน</th><th>กลุ่ม</th><th class="n">ยอด</th><th class="n">ครั้ง</th></tr>${top("out").map(cpRow).join("")}</table></div>` : ""}
    <p style="margin-top:12px">${r.cc ? `<button class="btn" onclick="closeModal();ccOpen('${r.k.slice(-4)}')">${IC("card", 15)} รายการใช้จ่ายบัตรนี้</button> ` : ""}${r.ai >= 0 ? `<button class="btn" onclick="closeModal();resetF();F.accs.add(${r.ai});F.flm='d';go('ana')">${IC("flow", 15)} เปิดในหน้าวิเคราะห์</button>` : ""}
      ${r.x.all ? `<button class="btn o" onclick="closeModal();resetF();F.q='${esc(r.acc)}';F.flm='d';go('ana')">${IC("search", 15)} ดูรายการที่โอนเข้าบัญชีนี้</button>` : ""} <button class="btn o" onclick="closeModal()">ปิด</button></p>`);
  if (SMP && (window.useOf || window.shAcc)) { const h = document.createElement("div"); h.innerHTML = (window.useTags && (useOf(r.acc) || roleOf(r.acc)) ? `<p>${useTags([r.acc], 1)}</p>` : "") + (window.shAcc ? shAcc(r.acc, r.name) : ""); const g = $("#modalBox .grid"); if (g) g.before(h); }
  if (window.accHub) accHub(r);
  hidAccBtn(r);                                           // ทะเบียนขอข้อมูล (แท็บคุมบัญชี) + เป้าหมาย / พยาน + งานที่เกี่ยวข้อง (acchub.js)
  enhance($("#modalBox"));
}

/* ---------- ผลการตรวจค้น / ของกลาง ---------- */
/* ตรวจค้น รุ่น 19 พ.ย. 69 (ผู้ใช้สั่ง "แสดงเป็นรายการ มีตัวกรอง เหมือนหน้าอื่น ๆ"): การ์ดชนิดของกลาง (กดกรอง) + ที่ตั้งจุดตรวจค้น/ภาพรวม + ตารางรายการกลาง XT + ภาพของกลาง */
const SRIC = (it) => (/กระเป๋า/.test(it) ? ["bag", "#C2185B"] : /ผ้าพันคอ/.test(it) ? ["scarf", "#7B3FB8"] : /เครื่องประดับ|นาฬิกา/.test(it) ? ["gem", "#D4407A"] : ["box", "#8D6E63"]);
function pSrch() {
  const S = DB.search || { rows: [], sites: {}, report: "" }, ims = imgBy((i) => i.cat === "ตรวจค้น"), m = $("#main");
  const sites = [...new Set([...Object.keys(S.sites || {}), ...S.rows.map((r) => String(r.site))])].sort(), kinds = [...new Set(S.rows.map((r) => r.item))];
  const sm = (rs, k) => rs.reduce((t, r) => t + (r[k] || 0) * (r.n || 1), 0), qty = (rs) => rs.reduce((t, r) => t + (r.n || 1), 0), pr = S.rows.filter((r) => r.used_lo != null);
  const brand = (r) => String(r.model || "").split(/\s+[—-]\s+/)[0] || r.item, mdl = (r) => String(r.model || "").split(/\s+[—-]\s+/).slice(1).join(" — ");
  const confC = (c) => (/สูง/.test(c || "") ? smc("grn", "#1B7A4A") : /ปานกลาง/.test(c || "") ? smc("yel", "#C98A00") : smc("red", "#B3261E"));
  m.innerHTML = `<div class="ahd"><h2>${IC("bag")} ผลการตรวจค้น / ของกลาง <small>ตรวจค้น ${esc(S.made || "")} · ${sites.length} จุด</small></h2></div>
  <div class="acards"><button class="acard tot" data-sri=""><span class="aic">${IC("bag", 24)}</span><span class="acv">${qty(S.rows)} รายการ</span><span class="acl">ของกลางที่ตรวจยึดทั้งหมด</span><span class="acs">ประเมินมือสอง ${M(sm(pr, "used_lo"))} – ${M(sm(pr, "used_hi"))}</span><span class="abar"><i style="width:100%"></i></span></button>
    ${kinds.map((k) => { const rs = S.rows.filter((r) => r.item === k), [ic, c] = SRIC(k); return `<button class="acard" data-sri="${esc(k)}" style="--c:${c}"><span class="aic">${IC(ic, 24)}</span><span class="acv">${qty(rs)}</span><span class="acl">${esc(k)}</span><span class="acs">${sm(rs, "used_hi") ? `มือสอง ${M(sm(rs, "used_lo"))} – ${M(sm(rs, "used_hi"))}` : "ยังไม่ประเมินราคา"}</span><span class="abar"><i style="width:${(qty(rs) / qty(S.rows) * 100).toFixed(1)}%"></i></span></button>`; }).join("")}</div>
  ${ims.some((i) => /ภาพรวม/.test(i.title)) ? accd(`${IC("img", 16)} ภาพรวมจุดตรวจค้น`, `${ims.filter((i) => /ภาพรวม/.test(i.title)).length} ภาพ`, `<div class="shots big">${ims.filter((i) => /ภาพรวม/.test(i.title)).map((i) => shot(i)).join("")}</div>`, true) : ""}
  <div id="srX"></div>
  ${ims.some((i) => !/ภาพรวม/.test(i.title)) ? accd(`${IC("img", 16)} ภาพของกลาง`, `${ims.filter((i) => !/ภาพรวม/.test(i.title)).length} ภาพ`, `<div class="shots">${ims.filter((i) => !/ภาพรวม/.test(i.title)).map((i) => shot(i, false)).join("")}</div>`) : ""}
  ${S.report ? accd(`${IC("doc", 16)} รายงานผลการตรวจค้น (ฉบับเต็ม)`, "", `<div class="pgd" style="white-space:pre-wrap">${esc(S.report)}</div>`) : ""}`;
  const XS = xtS("srch");
  const X = xtMount($("#srX"), { id: "srch", title: "รายการของกลาง", ph: "ค้นหายี่ห้อ / รุ่น / ลักษณะ / หมายเหตุ", rows: S.rows, xl: "รายการของกลาง (ตามตัวกรอง)",
    search: (r) => `${r.item} ${r.model} ${r.look} ${r.note} ${r.conf}`, sum: (R) => { const p = R.filter((r) => r.used_lo != null); return `${qty(R)} ชิ้น · มือสอง ${M(sm(p, "used_lo"))} – ${M(sm(p, "used_hi"))}`; },
    cols: [["#", () => 0, "n"], ["จุด", (r) => "จุดที่ " + r.site, "t"], ["ชนิด", (r) => r.item, "t", (r) => { const [ic, c] = SRIC(r.item); return `<span class="acat" style="--c:${c}">${IC(ic, 14)}</span> ${esc(r.item)}`; }],
      ["ยี่ห้อ", brand, "t", (r) => `<b>${esc(brand(r))}</b>`], ["รุ่น / ลักษณะ", (r) => `${mdl(r)} ${r.look || ""}`, "t", (r) => `${mdl(r) ? `<b style="font-weight:600">${esc(mdl(r))}</b><br>` : ""}<small class="muted">${esc(r.look || "")}</small>`],
      ["จำนวน", (r) => r.n || 1, "a"], ["มือสอง ต่ำสุด / ชิ้น", (r) => r.used_lo || 0, "a"], ["มือสอง สูงสุด / ชิ้น", (r) => r.used_hi || 0, "a"], ["ราคาใหม่ สูงสุด", (r) => r.new_hi || 0, "a"],
      ["ความมั่นใจ", (r) => r.conf || "", "t", (r) => (r.conf ? `<span class="srcf" style="--k:${confC(r.conf)}">${esc(r.conf)}</span>` : "")], ["หมายเหตุ", (r) => r.note || "", "t", (r) => `<small>${esc(r.note || "")}</small>`]],
    barX: `<span class="xtch">${sites.map((s) => `<button class="chip" data-srs="จุดที่ ${s}" title="${esc(`จุดที่ ${s}${(S.sites || {})[s] ? " — " + S.sites[s] : ""}`)}">${IC("pin", 14)} จุดที่ ${s} <small class="muted">${qty(S.rows.filter((r) => String(r.site) === s))}</small></button>`).join("")}</span>`,   // R1 รอบมินิมอล 6 ธ.ค. 69
    facets: [["site", "ทุกจุดตรวจค้น", (r) => "จุดที่ " + r.site, null, true], ["item", "ทุกชนิด", (r) => r.item, kinds.map((k) => [k, k, SRIC(k)[1]])], ["conf", "ทุกระดับความมั่นใจ", (r) => r.conf || "(ไม่ระบุ)"]],
    onUpdate: () => { $$("[data-sri]", m).forEach((b) => b.classList.toggle("on", b.dataset.sri ? !!(XS.f.item && XS.f.item.has(b.dataset.sri)) : !(XS.f.item && XS.f.item.size)));
      $$("[data-srs]", m).forEach((b) => b.classList.toggle("on", !!(XS.f.site && XS.f.site.has(b.dataset.srs)))); },
    note: "ราคาต่อชิ้น (บาท) เป็นช่วงราคามือสองโดยประมาณจากภาพถ่าย ไม่ใช่ราคาประเมินทางการ ต้องให้ผู้เชี่ยวชาญ / ตัวแทนเจ้าของเครื่องหมายการค้าตรวจยืนยัน" });
  m.onclick = (e) => { const a = e.target.closest("[data-sri]"); if (a) { xtSet("srch", "item", a.dataset.sri, true); X.upd(); }
    const p = e.target.closest("[data-srs]"); if (p) { xtSet("srch", "site", p.dataset.srs); X.upd(); } };
}
function overExtra(o) {
  /* O1 + O2 รอบมินิมอล 6 ธ.ค. 69 (ผู้ใช้อนุมัติ): เหลือการ์ด 3 ใบเรื่องเงินบริจาค (ตัวเลขทั้งคดี ผู้ต้องหา / statement / งานค้าง / ทรัพย์สิน / ของกลาง / บุคคล อยู่หน้าแรกและหน้าของเรื่องนั้นแล้ว)
     + ตัดการ์ดภาพ i2 (อยู่หน้าภาพ) — ห้ามนำการ์ดตัวเลขทั้งคดีกลับมาหน้านี้ */
  const k = (t, ic, v, l, s, cls) => `<button class="tile" data-go="${t}"><span class="ico ${cls || ""}">${IC(ic)}</span><span class="v">${v}</span><span class="l">${l}</span>${s ? `<span class="s">${s}</span>` : ""}<span class="go">${IC("next", 16)}</span></button>`, c = o.cash || {};
  return `<div class="tiles">
    ${k("ana", "coin", MK(o.donor_in), "เงินเข้าจากภายนอก 3 บัญชี", o.back_in != null ? `บริจาค ${M(o.donor_in - o.back_in)} · ตัวละครโอนคืน ${M(o.back_in)}` : `${fmt0(o.donor_n)} ครั้ง`, "y")}
    ${k("ana", "route", MK(o.t1_out), "เงินออกจากบัญชีรับบริจาค", "ตั้งแต่ 29 ม.ค. 2558", "r")}
    ${c.all ? k("ana", "coin", M(c.all), "ถอนเงินสดจากบัญชีรับบริจาค", `${fmt0(c.all_n)} ครั้ง${c.matched ? ` · จับคู่ฝากแล้ว ${M(c.matched)}` : ""}`, "x") : ""}
    </div>`;
}
const newsBlock = () => { const v = imgBy((i) => i.cat === "ภาพข่าว"); return v.length ? `<h2>${IC("img")} ภาพข่าว / ภาพประกอบ <small>${v.length} ภาพ</small></h2><div class="shots big">${v.map((i) => shot(i)).join("")}</div>` : ""; };
