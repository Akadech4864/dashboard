/* เส้นเหลือง + หัวใจ = เงินไปถึงการช่วยเหลือ (ผู้ใช้สั่ง 14 ธ.ค. 69 "ยอดใดที่น่าจะนำไปใช้ช่วยเหลือจริง … ให้มีสัญลักษณ์ หรือเส้นสีเหลือง ที่แสดงว่าเงินบริจาคได้วิ่งตรงเข้าสู่คนใกล้ชิด รพ หรือสถานที่พวกคอนโดที่เช่าให้อยู่")
   ข้อมูล = DB.recon.help {hub, via [บัญชีที่ส่งต่อ], a วันเริ่มเรื่อง, sum, accs [{acc, rx ชื่อ (บัญชีที่ใช้ร่วมหลายราย), st ok | may, k ประเภท, t เหตุผล, tx [[เวลา, บัญชีผู้จ่าย, ยอด]]}]} นับเฉพาะรายการใน tx ; ไม่มีข้อมูล = ไฟล์นี้ไม่ทำอะไร
   ok = เหลืองทึบ ยืนยันจาก statement ว่าถึงผู้ดูแล / may = เหลืองประ น่าจะเป็นการช่วยเหลือ ยังต้องพิสูจน์ / via = แกนเหลืองในเส้นสีเดิม มีเงินบางส่วนของเส้นนี้ไปถึงการช่วยเหลือ
   สีเหลืองบอก "ปลายทาง" ไม่ใช่การระบุว่าเป็นเงินก้อนเดียวกัน ; ปิด-เปิดที่ การแสดงผล (PREF.hpMk) ; ห้ามเขียนชื่อบุคคล / คดี ในไฟล์นี้ */
const HP_Y = "#FFCF0D", HP_K = "#7A5600", HP_H = "M0,4.7 C-6.4,0.5 -4.8,-4.7 -1.7,-4.5 C-0.6,-4.4 0,-3.5 0,-3.1 C0,-3.5 0.6,-4.4 1.7,-4.5 C4.8,-4.7 6.4,0.5 0,4.7 Z";
const hpD = () => (typeof DB !== "undefined" && DB && DB.recon && DB.recon.help) || null;
const hpOn = () => !!hpD() && typeof perOn === "function" && perOn() && !(typeof PREF === "object" && PREF && PREF.hpMk === 0);
const hpDg = (s) => String(s == null ? "" : s).replace(/\D/g, "").replace(/^0+/, "");
let HP_X = null;
function hpIdx() {                                                       // คู่โอน → กติกา / บัญชีผู้จ่ายที่นับ
  if (HP_X && HP_X.db === DB) return HP_X; const H = hpD(), m = new Map(), A = new Map(); (H ? H.accs : []).forEach((a) => A.set(hpDg(a.acc), a));
  if (H) DB.cps.forEach((c, i) => { if (/x/i.test(c[0] || "")) return; const a = A.get(hpDg(c[0])); if (a && (!a.rx || new RegExp(a.rx, "i").test(c[1] || ""))) m.set(i, a); });
  const txm = new Map(); if (H) { const W = new Map(), ai = new Map(DB.accounts.map((q, i) => [hpDg(q.acc), i])); H.accs.forEach((a) => a.tx.forEach((z) => W.set(`${ai.get(hpDg(z[1]))}|${z[2]}|${z[0].slice(0, 16)}|${hpDg(a.acc)}`, a))); const V = new Set(H.accs.flatMap((a) => a.tx.map((z) => z[2]))); DB.tx.forEach((r, i) => { if (!V.has(r[3]) || IN_K.includes(r[2])) return; const a = W.get(`${r[0]}|${r[3]}|${tlIso(r[1], i).slice(0, 16).replace(" ", "T")}|${hpDg((DB.cps[r[4]] || [])[0])}`); if (a) txm.set(i, a); }); }
  const ix = (L) => new Set((L || []).map((x) => DB.accounts.findIndex((q) => hpDg(q.acc) === hpDg(x))).filter((x) => x >= 0));
  return (HP_X = { db: DB, m, A, via: H ? ix(H.via) : new Set(), hub: H ? ix([H.hub]) : new Set(), tx: txm });
}
const hpCi = (ci) => (ci != null && ci >= 0 && hpOn() ? hpIdx().m.get(ci) || null : null);
const hpAcc = (acc, nm) => { if (!hpOn()) return null; const a = hpIdx().A.get(hpDg(acc)); if (a && (!a.rx || new RegExp(a.rx, "i").test(nm || ""))) return a; return hpOth(acc, nm); };
/* ผู้รับที่อยู่ในทะเบียนการช่วยเหลือเรื่องอื่น (DB.use.help) : หัวใจบนกล่อง / ตารางเท่านั้น ไม่รวมในยอดของเรื่องที่กระทบยอด */
let HP_O = null; const hpOth = (acc, nm) => { if (!(typeof perOn === "function" && perOn()) || !DB.use || !DB.use.help) return null; if (!HP_O || HP_O.db !== DB) { const m = new Map(), LB = new Map((DB.use.help.cases || []).map((c) => [c.id, c.label])); (DB.use.help.items || []).forEach((x) => (x.accs || []).forEach((q) => { const k = hpDg(q); (m.get(k) || m.set(k, []).get(k)).push({ x, acc: q, st: x.st, t: `${LB.get(x.case) || "ช่วยเหลือ"} : ${x.note || ""}` }); })); HP_O = { db: DB, m }; } const L = (HP_O.m.get(hpDg(acc)) || []).filter((o) => !window.useHelpIt || useHelpIt(o.x, hpDg(acc), nm)); return L.length ? { acc: L[0].acc, t: L[0].t, st: L.every((o) => o.st === L[0].st) ? L[0].st : "may" } : null; };
const hpTx = (i) => (hpOn() ? hpIdx().tx.get(i) || null : null);
function hpSt(is) {                                                      // ยอดช่วยเหลือในชุดรายการ : {st, ok [ยอด, ครั้ง], may [ยอด, ครั้ง], t}
  const o = { st: "", ok: [0, 0], may: [0, 0], t: "" }; if (!is || !hpOn()) return o; for (const i of is) { const a = hpTx(i); if (!a) continue; const q = o[a.st]; q[0] += DB.tx[i][3]; q[1]++; if (!o.t || a.st === "ok") o.t = a.t; } o.st = o.ok[1] ? "ok" : o.may[1] ? "may" : ""; return o;
}
/* ---------- วาด ---------- */
function hpPath(d, st, c, w) {                                           // เส้นทับ : ok ทึบ / may ประ / via แกนเหลืองในเส้นสีผู้โอน
  const P = (col, ww, x) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${ww}" stroke-linejoin="round"${x || ""}/>`, k = w || 3.4;
  if (st === "via") return P(c || "#546E7A", Math.max(6, k + 2.6)) + P(HP_Y, 2.4);
  const ds = st === "may" ? ' stroke-dasharray="10 6"' : ""; return P(HP_K, k + 2.8, ds) + P(HP_Y, k, ds);
}
const hpArr = (x, y, st, c) => (st === "via" ? `<path d="M${x},${y} l-11,-6.5 v13 z" fill="${c || "#546E7A"}"/>` : `<path d="M${x},${y} l-12,-7 v14 z" fill="${HP_Y}" stroke="${HP_K}" stroke-width="1.5" stroke-linejoin="round"/>`);
/* หัวใจแบบเดียวทุกที่ : ทึบ = มีหลักฐาน / เส้นประ = ต้องพิสูจน์ก่อน (ผู้ใช้สั่ง 21 ธ.ค. 69 "ให้เป็นหัวใจเหมือนกัน แต่ถ้าต้องพิสูจน์ก่อนให้เป็นหัวใจเส้นประ") */
const hpBadge = (x, y, st, t) => `<g class="hpb" transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)})"><title>${esc(t || "")}</title><circle r="9.5" fill="#FFFFFF" stroke="#BE185D" stroke-width="1.5"/><path d="${HP_H}" transform="scale(${st === "ok" ? 1.12 : 1.22})" fill="${st === "ok" ? "#BE185D" : "#FFFFFF"}" stroke="#BE185D" stroke-width="${st === "ok" ? 0 : 1.15}"${st === "ok" ? "" : ' stroke-dasharray="1.9 1.15"'} stroke-linejoin="round"/></g>`;
const hpIc = (st, z) => `<svg class="ic hpi" width="${z || 17}" height="${z || 17}" viewBox="-11 -11 22 22">${hpBadge(0, 0, st, "")}</svg>`;
const hpLn = (st) => `<svg class="ic" width="26" height="14" viewBox="0 0 26 14">${hpPath("M1,7 H25", st, "#8E7CB5", 3)}</svg>`;
function hpRow(i) {                                                      // ชาร์ต 1 แถว = 1 รายการ : ok / may = จ่ายให้ปลายทางช่วยเหลือ · via = บัญชีที่วิเคราะห์ โอนให้คนที่ส่งต่อ ตั้งแต่วันเริ่มเรื่อง
  const a = hpTx(i); if (a) return a.st; if (!hpOn()) return ""; const H = hpD(), X = hpIdx(), r = DB.tx[i], c = hpDg((DB.cps[r[4]] || [])[0]); if (min2iso(r[1]).slice(0, 10) < H.a) return "";
  return IN_K.includes(r[2]) ? (X.via.has(r[0]) && c === hpDg(H.hub) ? "via" : "") : X.hub.has(r[0]) && H.via.some((v) => hpDg(v) === c) ? "via" : "";
}
const hpOf = (L) => (L && L.length ? hpSt(L) : null);                    // L = ดัชนีรายการช่วยเหลือของกล่องปลายทาง
function hpKids(T) {                                                     // ผังถังเงิน : บัญชีที่มีเงินไปถึงการช่วยเหลือ (เองหรือผ่านทอดถัดไป)
  const S = new Set(); if (!hpOn()) return S; for (let k = T.nodes.length * 2; k--; ) { const n = S.size; for (const R of T.nodes) if (!S.has(R.ai) && R.take.some((q) => hpTx(q.i) || (q.to != null && S.has(q.to)))) S.add(R.ai); if (S.size === n) break; } return S;
}
/* คลี่ผังให้เองเมื่อมีเส้นเงินไปถึงการดูแลผู้ป่วย (ผู้ใช้สั่ง 14 ธ.ค. 69 "กรณีในชาร์ตมีเส้นเงิน ที่น่าจะเกี่ยวข้องกับการดูแลผู้ป่วย ให้คลี่ชาร์ตออกมาเลย")
   ทุกผัง : บัญชีที่โอนต่อจนถึงปลายทางช่วยเหลือ = คลี่ไว้ตั้งแต่เปิด (ผู้ใช้กดยุบเองได้) / ปลายทางช่วยเหลือ = กล่องของตัวเอง อยู่บนสุดของกลุ่ม ไม่รวมใน อีก n ปลายทาง ; ปิดเส้นเหลือง = คลี่แบบเดิม */
function hpLots(TR, lots) {                                              // Timeline ก้อนเงิน : ก้อนในทอดถัดไปมีเงินถึงการช่วยเหลือหรือไม่ → "ok" / "may" / ""
  if (!hpOn() || !TR || !lots || !lots.length) return ""; const m = TR._hp || (TR._hp = new Map()); let best = "";
  const go = (k) => { if (m.has(k)) return m.get(k); m.set(k, ""); let z = ""; for (const p of TR.kids.get(k) || []) { const a = p.i >= 0 && hpTx(p.i), s = a ? a.st : p.nl != null && !p.end ? go(p.nl) : ""; if (s === "ok") { z = "ok"; break; } if (s) z = s; } m.set(k, z); return z; };
  for (const k of lots) { const z = go(k); if (z === "ok") return "ok"; if (z) best = z; } return best;
}
const hpGrp = (TR, g) => { const z = hpOn() && g && g.rows ? hpSt(g.rows.filter((p) => p.i >= 0).map((p) => p.i)).st : ""; return z || (g && g.lots && g.lots.length ? hpLots(TR, g.lots) : ""); };
function hpOpenTG(TR, key, lots, d) {                                    // เปิดก้อนใหม่ : คลี่ทุกกล่องบนสายที่ไปถึงการช่วยเหลือ (TG.ex)
  if (!hpLots(TR, lots)) return; for (const g of tgGroups(TR, lots).G) if (g.lots.length && (d || 1) < TL_MAX && hpLots(TR, g.lots)) { const k = key + ">" + g.dk; TG.ex.add(k); hpOpenTG(TR, k, g.lots, (d || 1) + 1); }
}
const hpBest = (L) => (L.includes("ok") ? "ok" : L.includes("via") ? "via" : L.length ? "may" : "");
function hpDraw(P, A) {                                                  // หลายเส้นที่มีช่วงร่วมกัน : ขอบเข้มทุกเส้นก่อน แล้วแกนเหลืองทับ จึงไม่มีขอบตัดกลางเส้น ; P = [[d, st, สี, คีย์เส้น "a>b" (ผัง 5 แบบ), ความหนาเดิม]] , A = [[x, y, st, สี, คีย์, "d" ลง / "u" ขึ้น / "l" ซ้าย]]
  const K = (k, h) => (k ? `<g class="lve" data-k="${esc(k)}">${h}</g>` : h), ln = (p, c, w, x) => K(p[3], `<path d="${p[0]}" fill="none" stroke="${c}" stroke-width="${w.toFixed(1)}" stroke-linejoin="round"${x || ""}/>`), ds = (t) => (t === "may" ? ' stroke-dasharray="10 6"' : ""), w = (p) => Math.max(3.4, Math.min(8, p[4] || 0)), rot = { d: 90, u: -90, l: 180 };
  const ord = P.slice().sort((a, b) => (b[1] === "may") - (a[1] === "may"));   // ช่วงร่วมกัน : ทึบอยู่บนเส้นประ
  return `<g pointer-events="none">` + P.filter((p) => p[1] === "via").map((p) => ln(p, p[2], Math.max(6, (p[4] || 0) + 1.5))).join("") + ord.filter((p) => p[1] !== "via").map((p) => ln(p, HP_K, w(p) + 2.8, ds(p[1]))).join("") + ord.map((p) => ln(p, HP_Y, p[1] === "via" ? 2.4 : w(p), ds(p[1]))).join("") + A.map((a) => K(a[4], a[5] && rot[a[5]] ? `<g transform="rotate(${rot[a[5]]} ${a[0]} ${a[1]})">${hpArr(a[0], a[1], a[2], a[3])}</g>` : hpArr(a[0], a[1], a[2], a[3]))).join("") + `</g>`;
}
/* ---------- แถบตั้งค่า : สวิตช์ + คำอธิบายสี + ยอดรวม ---------- */
const hpLeg = (lg) => (hpOn() ? lg(hpIc("ok"), "หัวใจทึบ = ช่วยเหลือ มีหลักฐานรองรับ") + lg(hpIc("may"), "หัวใจเส้นประ = น่าจะเป็นการช่วยเหลือ รอพิสูจน์") + lg(hpLn("via"), "แกนเหลือง = มีเงินบางส่วนของเส้นนี้ไปถึงการช่วยเหลือ") : "");
const hpSw = (sw) => (hpD() && typeof perOn === "function" && perOn() ? sw("เส้นเหลือง : เงินที่ไปถึงการช่วยเหลือ", hpOn(), "data-hpsw") : "");
const HP_I = "นับเฉพาะรายการที่แสดงอยู่ในผังนี้ (รายการที่โอนหลังเงินในถังหมด หรือนอกช่วงเวลา ไม่อยู่ในผัง ดูได้ที่ ทั้งเรื่อง) · เหลืองทึบ = โอนให้ผู้ดูแลผู้ป่วย ยืนยันจาก statement และวิดีโอของผู้รับ · เหลืองประ = ผู้รับน่าจะเกี่ยวกับการช่วยเหลือ (โรงพยาบาล ค่าเช่าที่พัก บัญชีที่อาจรับแทนผู้ป่วย) ยังต้องมีหลักฐาน · สีเหลืองบอกปลายทาง ไม่ได้ระบุว่าเป็นเงินก้อนเดียวกับที่บริจาค";
function hpStrip(S) {                                                    // S = hpSt(...) ; แถบสรุปเหนือผัง
  if (!hpOn() || !S || !S.st) return ""; const p = (st, q, t) => (q[1] ? `<button type="button" data-hpgo="${st}" title="กด = ไปดูปลายทางในผัง (กดซ้ำ = รายถัดไป)">${hpIc(st, 18)}${t} <b>${M(Math.round(q[0] * 100) / 100)}</b> · ${fmt0(q[1])} ครั้ง${P2 && A[st][1] > q[1] ? ` <small>(${st === "ok" ? "ยืนยันแล้ว" : "รอตรวจสอบ"}ทั้งเรื่อง ${M(Math.round(A[st][0] * 100) / 100)} · ${fmt0(A[st][1])} ครั้ง)</small>` : ""}</button>` : "");
  const P2 = typeof perOn === "function" && perOn(), A = { ok: [0, 0], may: [0, 0] }; hpD().accs.forEach((a) => a.tx.forEach((z) => { A[a.st][0] += z[2]; A[a.st][1]++; })); const n = A.ok[1] + A.may[1], k = S.ok[1] + S.may[1];   // รวมทั้งเรื่อง (ผังแสดงเฉพาะรายการที่ไล่ถึง / อยู่ในช่วงเวลา)
  const cs_ = P2 && DB.use && DB.use.help ? ((DB.use.help.cases || []).find((c) => c.id === "ket") || {}).label : ""; return `<div class="hpst">${cs_ ? `<b>${esc(cs_)}</b>` : ""}${p("ok", S.ok, P2 ? "ในผังนี้ไล่ถึงผู้ดูแลผู้ป่วย" : "ถึงผู้ดูแลผู้ป่วย")}${p("may", S.may, P2 ? "ในผังนี้ไล่ถึงผู้รับที่น่าจะช่วยเหลือ รอพิสูจน์" : "น่าจะช่วยเหลือ รอพิสูจน์")}${n > k ? `<button type="button" class="hpal" data-hpall="1" title="เปิดหน้ากระทบยอดเงินช่วยเหลือ : ครบทุกครั้ง">ทั้งเรื่อง ${M(Math.round((A.ok[0] + A.may[0]) * 100) / 100)} · ${fmt0(n)} ครั้ง ›</button>` : ""}${infoI(HP_I)}</div>`;
}
let HP_GO = 0;
function hpGo(b, st) {                                                   // เลื่อนผังไปที่หัวใจ (กดซ้ำ = รายถัดไป) + วงกะพริบ
  let w = b.closest(".hpst"), L = []; while (w && (w = w.parentElement) && !L.length) L = [...w.querySelectorAll("svg:not(.ic) .hpb")].filter((g) => !g.closest(".hpst, .bqsb, .bqleg") && g.getBoundingClientRect().width); if (!L.length) return;
  const ok = (g) => !/dasharray/.test(g.innerHTML), Q = L.filter((g) => ok(g) === (st === "ok")), A = Q.length ? Q : L, g = A[HP_GO++ % A.length]; g.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" });
  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("r", "18"); c.setAttribute("class", "hpfl"); g.appendChild(c); setTimeout(() => c.remove(), 2600);
}
document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-hpgo],[data-hpall]"); if (!b) return; e.stopPropagation(); if (b.dataset.hpall) { if (typeof go === "function") go("recon"); return; } hpGo(b, b.dataset.hpgo); }, true);
document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-hpsw]"); if (!b) return; e.stopPropagation(); PREF.hpMk = hpOn() ? 0 : 1; if (typeof savePref === "function") savePref(); HP_X = null; const y = scrollY; render(); requestAnimationFrame(() => scrollTo(0, y)); }, true);
/* ---------- ติดหัวใจให้เองทุกชาร์ต / ทุกตาราง ที่มี "ธนาคาร เลขบัญชี" ของบัญชีในรายการ (วิธีเดียวกับโลโก้ธนาคาร / ป้าย NEW) ---------- */
(() => {
  const NS = "http://www.w3.org/2000/svg", RX = () => new RegExp("^(?:" + (window.BANK_CODES || ["KBANK"]).join("|") + ")\\s+([\\d\\-]{9,16})(?!\\d)"); let tm = 0, RE = null;
  const mk = (x, y, a) => { const g = document.createElementNS(NS, "g"); g.innerHTML = hpBadge(x, y, a.st, a.t); return g.firstChild; };
  function svgDo(sv, rx) { let n = 0;
    for (const t of sv.querySelectorAll("text:not([data-hp])")) { if (++n > 3000) break; t.setAttribute("data-hp", "1"); const m = rx.exec((t.textContent || "").trim()); if (!m || t.closest("[data-hpn]")) continue; const g = t.parentNode, a = hpAcc(m[1], g.textContent); if (!a || g.querySelector(":scope > .hpb, :scope > .hpw")) continue;
      let b; try { b = t.getBBox(); } catch (e) { continue; } if (!b || !b.width) { t.removeAttribute("data-hp"); continue; } const cx = b.x + b.width / 2, cy = b.y + b.height / 2; let q = null, QR = null, A = Infinity, c = null, R = Infinity;
      for (const s of g.children) { if (s.tagName === "rect") { const x = +s.getAttribute("x") || 0, y = +s.getAttribute("y") || 0, w = +s.getAttribute("width") || 0, h = +s.getAttribute("height") || 0; if (w > 70 && h > 24 && x <= b.x + 2 && x + w >= b.x + b.width - 8 && y <= cy && y + h >= cy && w * h < A) { A = w * h; q = [x + w - 3, y + h - 3]; QR = [x, y, w, h]; } } else if (s.tagName === "circle") { const x = +s.getAttribute("cx"), y = +s.getAttribute("cy"), r = +s.getAttribute("r"), d = Math.hypot(x - cx, y - cy); if (r >= 14 && d < 150 && d < R) { R = d; c = typeof avPos === "function" ? avPos(x, y, r, "br") : [x + r * 0.72, y + r * 0.72]; } } }
      if (q && !c && QR) { /* มุมล่างขวาทับตัวอักษรในกล่อง (เลขบัญชียาวถึงขอบ) = ย้ายไปมุมที่ว่าง : บนขวา / นอกขอบขวา */ const TB = [...g.children].filter((s) => s.tagName === "text").map((s) => { try { return s.getBBox(); } catch (e) { return null; } }).filter((z) => z && z.width), hit = (px, py) => TB.some((z) => px + 8.5 > z.x && px - 8.5 < z.x + z.width && py + 7 > z.y + 2 && py - 7 < z.y + z.height - 2), [rx, ry, rw, rh] = QR, C = [q, [rx + rw - 3, ry + 3], [rx + rw + 9, ry + rh / 2], [rx + rw + 9, ry + rh - 3]]; q = C.find((z) => !hit(z[0], z[1])) || q; }
      const p = q || c || [b.x + b.width + 13, cy]; g.appendChild(mk(p[0], p[1], a)); } }
  function tdDo(td, rx) { td.setAttribute("data-hp", "1"); if (td.querySelector(".hpt, input, select, textarea") || (td.parentNode && td.parentNode.querySelector(".ustg.hh"))) return; const w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT); let x;
    while ((x = w.nextNode())) { const m = rx.exec(x.data.trim()), a = m && hpAcc(m[1], td.textContent); if (!a) continue; const s = document.createElement("span"); s.className = "hpt"; s.title = a.t; s.innerHTML = hpIc(a.st, 16); x.nextSibling ? x.parentNode.insertBefore(s, x.nextSibling) : x.parentNode.appendChild(s); return; } }
  function run() { tm = 0; if (!hpOn()) return; RE = RE || RX(); document.querySelectorAll("#main svg:not(.ic), #modalBox svg:not(.ic), #ppPanel svg:not(.ic), #acPan svg:not(.ic)").forEach((s) => { if (s.querySelector("text:not([data-hp])")) try { svgDo(s, RE); } catch (e) { } }); let k = 0; for (const td of document.querySelectorAll("#main td:not([data-hp]), #modalBox td:not([data-hp]), #acPan td:not([data-hp]), .chdet td:not([data-hp])")) { if (++k > 5000) break; try { tdDo(td, RE); } catch (e) { } } }
  const st = document.createElement("style"); st.textContent = ".hpt{display:inline-flex;vertical-align:-3px;margin-left:5px}.hpst{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin:6px 10px;padding:6px 12px;border:1.5px solid #D9A900;border-radius:10px;background:#FFF8DB;color:#3B2B00;font-size:14px}.hpst button{display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:inherit;font:inherit;padding:3px 8px;margin:-3px 0 -3px -8px;border-radius:8px;cursor:pointer}.hpst button:hover{background:#FFE98A}.hpst b{font-size:15.5px}.hpst .hpal{color:#5D4600;text-decoration:underline;text-underline-offset:3px}.hpfl{fill:none;stroke:#C2271E;stroke-width:3;animation:hpfl .65s ease-in-out 4}@keyframes hpfl{50%{r:11px;opacity:.25}}"; document.head.appendChild(st);
  window.hpDecorate = run;
  new MutationObserver(() => { if (!tm) tm = setTimeout(run, 340); }).observe(document.documentElement, { childList: true, subtree: true });
})();
