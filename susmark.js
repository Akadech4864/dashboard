/* ป้ายผู้ต้องหา + รูปบุคคล (ผู้ใช้เลือกภาพ 6 "ก. ลำดับ + ข้อหา" 8 ธ.ค. 69)
   ป้ายแดง "ผู้ต้องหาที่ n · สถานะ" ในตารางหน้าวิเคราะห์ / Timeline / ชาร์ตแยกรายบัญชี ; ชี้ที่ป้าย = ข้อหา + บทบาท
   ลำดับ / บัญชี / บทบาท = ข้อมูลสรุปทางการ (DB.formal.suspects) ; สถานะ / ข้อหา = หน้าผู้ต้องหาและข้อหา (แก้ได้ในเว็บ ; ข้อหาอ่านเฉพาะหัวข้อหาก่อน " — ")
   จับคู่ด้วยเลขบัญชีในรายการบัญชีของผู้ต้องหา (เลขไม่เต็มไม่ใช้) หรือชื่อบัญชีตรงชื่อ-นามสกุลผู้ต้องหาทั้งชื่อ ; บัญชีบริษัท / นิติบุคคลไม่ติดป้าย
   รูป = ภาพที่วางคอลัมน์ J แท็บข้อมูลทำผัง (ptFind / photoOf) เท่านั้น ; เว็บที่ไม่มีข้อมูลผู้ต้องหา = ไม่มีป้าย ; ห้ามเขียนชื่อบุคคลในไฟล์นี้ */
const SUS_ORG = /บริษัท|บจก|บจ\.|บมจ|จำกัด|หจก|ห้างหุ้นส่วน|มูลนิธิ|สมาคม|ร้าน|สหกรณ์|ธนาคาร|\bCO\.?\s*,?\s*LTD|COMPANY|LIMITED|\bLTD\b|\bCORP|\bINC\b|PUBLIC/i;
let SUSX = null, SUSU = 0;
const susDg = (s) => String(s || "").replace(/\D/g, "");
const susNk = (s) => String(s || "").replace(/(นางสาว|นาวสาว|นาย|นาง|น\.ส\.|ว่าที่\s*ร\.[ตอ]\.(หญิง)?|mr\.?|mrs\.?|ms\.?|miss)\s*/gi, "").replace(/[\s.]+/g, "").replace(/[่-๋]/g, "").toLowerCase();
function susIdx() {
  const S = DB.formal && DB.formal.suspects; if (!S || typeof S !== "object") return null;
  const cv = (typeof C === "object" && C && C.charges) || [], sig = cv.map((c) => `${c.title}|${c.status}|${c.detail}|${c.extra1}`).join("#");
  if (SUSX && SUSX.src === S && SUSX.sig === sig) return SUSX;
  const byA = new Map(), byN = new Map(), info = {};
  for (const k of Object.keys(S)) { const s = S[k]; if (!s || !s.name) continue;
    const c = typeof chgOf === "function" ? chgOf(s.name) : null, det = c ? String(c.detail || "").split(" — ")[0] : "";
    const st = (c && String(c.status || "").trim()) || "", heads = typeof CHG3 !== "undefined" ? CHG3.filter((x) => x[2].test(det)).map((x) => x[1]) : [];
    info[k] = { k, no: s.no, name: s.name, role: (c && c.extra1) || s.role || "", st, stS: st.replace(/\s*\(ตามข่าว\)\s*$/, ""), heads, det };
    for (const a of s.accounts || []) { const raw = String((a && a.acc) || a || ""); if (/x/i.test(raw)) continue; const d = susDg(raw); if (d.length >= 9 && !byA.has(d)) byA.set(d, k); }
    const n = susNk(s.name); if (n.length >= 6) byN.set(n, k); }
  const byJ = new Map(), T1 = new Set((DB.accounts || []).filter((a) => DB.groups[a.g] && DB.groups[a.g][0] === "t1").map((a) => susDg(a.acc)));
  for (const o of (DB.formal && DB.formal.sus_x) || []) {             // ผู้ต้องหานิติบุคคลตามทะเบียนฝ่ายสอบสวน (DB.formal.sus_x ; 9 ธ.ค. 69) — บัญชีรับบริจาคไม่ติดป้าย (มีสีกลุ่มของตัวเองอยู่แล้ว)
    const k = "jx" + o.no; info[k] = { k, no: o.no, name: o.name, role: o.pos || "นิติบุคคล", st: "ผู้ต้องหา (ทะเบียนฝ่ายสอบสวน)", stS: "ผู้ต้องหา", heads: [], det: "", org: 1 };
    for (const a of o.accounts || []) { const d = susDg(a.acc); if (d.length >= 9 && !T1.has(d)) byJ.set(d, k); } }
  return (SUSX = { src: S, sig, byA, byN, byJ, info, C: new Map() });
}
function susOf(acc, name) {                                             // -> ข้อมูลผู้ต้องหา หรือ null (บัญชีบริษัท / ไม่พบ)
  const X = susIdx(); if (!X) return null; const nm = String(name || "");
  const dj = /x/i.test(String(acc || "")) ? "" : susDg(acc), kj = dj.length >= 9 ? (X.byJ.get(dj) || X.byJ.get(dj.replace(/^0+/, ""))) : null;
  if (kj) return Object.assign({ by: "acc" }, X.info[kj]);
  if (nm && SUS_ORG.test(nm)) return null;
  const ck = susDg(acc) + "|" + nm; if (X.C.has(ck)) return X.C.get(ck);
  let k = null, by = "";
  const d = /x/i.test(String(acc || "")) ? "" : susDg(acc);
  if (d.length >= 9) { k = X.byA.get(d) || (d.length > 10 ? X.byA.get(d.replace(/^0+/, "")) : null) || null; if (k) by = "acc"; }
  if (!k && nm) { const n = susNk(nm); if (n.length >= 6 && X.byN.has(n)) { k = X.byN.get(n); by = "name"; } }
  const r = k ? Object.assign({ by }, X.info[k]) : null; X.C.set(ck, r); return r;
}
function susImg(acc, name) {                                            // รูปบุคคล (base64) จากภาพคอลัมน์ J แท็บข้อมูลทำผัง
  try { const s = susOf(acc, name), p = typeof ptFind === "function" ? ptFind(s ? s.name : name, acc) : null; if (p && p.img && p.img.th) return p.img.th;
    if (s && typeof photoOf === "function") { const i = photoOf(s.name); if (i && i.th) return i.th; } } catch (e) {}
  return "";
}
const susTip = (s) => [`ผู้ต้องหาที่ ${s.no} — ${s.name}`, s.st ? `สถานะ: ${s.st}` : "", s.heads.length ? `ข้อหา: ${s.heads.join(" · ")}` : s.det ? `ข้อหา: ${s.det}` : "", s.role ? `บทบาท: ${s.role}` : "", s.by === "name" ? "(จับคู่จากชื่อบัญชี — เลขบัญชีนี้ไม่อยู่ในรายการบัญชีของผู้ต้องหา)" : "", "ข้อมูลจากหน้า สรุปทางการ › ผู้ต้องหาและข้อหา"].filter(Boolean).join("\n");
const susLab = (s, short) => `ผู้ต้องหาที่ ${s.no}${!short && s.st ? " · " + s.st : ""}`;
function susTag(acc, name, mode) {                                      // mode "s" = ป้ายสั้น (ไม่มีสถานะ ไม่มีรูป)
  const s = susOf(acc, name); if (!s) return "";
  const th = mode === "s" ? "" : susImg(acc, name);
  return `<span class="susp${mode === "s" ? " s" : ""}" title="${esc(susTip(s))}">${th ? `<img alt="" src="data:image/jpeg;base64,${th}">` : mode === "s" ? "" : `<i>${IC("user", 11)}</i>`}<b>${esc(susLab(s, mode === "s"))}</b></span>`;
}
function susA(ai, mode) { const a = DB.accounts[ai]; return a ? susTag(a.acc, a.name, mode) : ""; }
function susC(ci, mode) { const c = DB.cps[ci]; return c ? susTag(c[0], c[1], mode) : ""; }
function susRow(p, mode) { return !p || p.i < 0 ? "" : p.to >= 0 ? susA(p.to, mode) : p.ci >= 0 ? susC(p.ci, mode) : ""; }
function susTxt(t, mode) {                                              // ข้อความ "ชื่อ · ธนาคาร เลขบัญชี" / "ชื่อ ธนาคาร เลขบัญชี" -> ป้าย
  const s = String(t || ""), m = s.match(/(\d[\d-]{8,}\d)(?!.*\d[\d-]{8,}\d)/), nm = s.split(" · ")[0].replace(/\s+(KBANK|SCB|KTB|BBL|BAY|TTB|GSB|BAAC|GHB|UOB|CIMB|TISCO|KKP|LHB|ICBC|TCRB|CITI)\b.*$/i, "");
  return susTag(m ? m[1] : "", nm, mode);
}
/* SVG : รูปวงกลม / ไอคอน + ป้ายแดง (ชาร์ตแยกรายบัญชี + ผัง Timeline) */
let SUS_CV = null;
function susW(t, px, bold) { try { if (!SUS_CV) SUS_CV = document.createElement("canvas").getContext("2d"); SUS_CV.font = `${bold ? 700 : 400} ${px}px Sarabun, "Leelawadee UI", Tahoma, sans-serif`; return SUS_CV.measureText(String(t)).width; } catch (e) { return String(t).length * px * 0.55; } }
function susCut(t, w, px, bold) { t = String(t || ""); if (susW(t, px, bold) <= w) return t; let a = 0, b = t.length; while (a < b) { const m = (a + b + 1) >> 1; if (susW(t.slice(0, m) + "…", px, bold) <= w) a = m; else b = m - 1; } return t.slice(0, a) + "…"; }
function susIco(kind, cx, cy, r) {                                      // ไอคอนแทนรูป : บุคคล / อาคาร / เงินสด / บัญชี
  const k = r / 40, f = "#6C7F92", bg = kind === "co" ? "#E9EDF2" : "#DFE5EC";
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/>`;
  if (kind === "co") { s += `<rect x="${cx - 15 * k}" y="${cy - 19 * k}" width="${30 * k}" height="${36 * k}" rx="${2 * k}" fill="${f}"/>`; for (const [dx, dy] of [[-9, -13], [3, -13], [-9, -2], [3, -2], [-9, 9], [3, 9]]) s += `<rect x="${cx + dx * k}" y="${cy + dy * k}" width="${6 * k}" height="${5 * k}" fill="${bg}"/>`; }
  else if (kind === "cash") { s += `<rect x="${cx - 21 * k}" y="${cy - 12 * k}" width="${42 * k}" height="${24 * k}" rx="${3 * k}" fill="${f}"/><circle cx="${cx}" cy="${cy}" r="${7 * k}" fill="${bg}"/>`; }
  else if (kind === "bank") { s += `<path d="M${cx - 20 * k},${cy - 8 * k} L${cx},${cy - 20 * k} L${cx + 20 * k},${cy - 8 * k} Z" fill="${f}"/>`; for (const dx of [-15, -5, 5, 15]) s += `<rect x="${cx + (dx - 2.5) * k}" y="${cy - 6 * k}" width="${5 * k}" height="${18 * k}" fill="${f}"/>`; s += `<rect x="${cx - 21 * k}" y="${cy + 13 * k}" width="${42 * k}" height="${4 * k}" fill="${f}"/>`; }
  else if (kind === "more") { s += `<text x="${cx}" y="${cy + 6 * k}" text-anchor="middle" font-size="${18 * k}" font-weight="700" fill="${f}">•••</text>`; }
  else { s += `<circle cx="${cx}" cy="${cy - 9 * k}" r="${11 * k}" fill="${f}"/><path d="M${cx - 21 * k},${cy + 24 * k} C${cx - 21 * k},${cy + 4 * k} ${cx + 21 * k},${cy + 4 * k} ${cx + 21 * k},${cy + 24 * k} Z" fill="${f}"/>`; }
  return s;
}
function susAv(cx, cy, r, th, kind, ring, rw, bk) {                     // วงกลมรูปบุคคล (clipPath) หรือไอคอน + ขอบสี ; bk = "ธนาคาร เลขบัญชี" -> แท็กโลโก้ธนาคารมุมขวาล่าง (ผู้ใช้สั่ง 10 ธ.ค. 69)
  let s = "";
  if (th) { const id = "susc" + ++SUSU; s += `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r}" fill="#DFE5EC"/><image href="data:image/jpeg;base64,${th}" x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`; }
  else s += susIco(kind, cx, cy, r);
  if (ring) s += `<circle cx="${cx}" cy="${cy}" r="${r + (rw || 4) / 2}" fill="none" stroke="${ring}" stroke-width="${rw || 4}"/>`;
  const u = bk && window.bankLogo ? bankLogo(String(bk).trim().split(/\s+/)[0]) : "";
  if (u) { const z = Math.max(14, Math.round(r * 0.62)), bx = cx + r * 0.72, by = cy + r * 0.72;
    s += `<g class="bkb"><circle cx="${bx}" cy="${by}" r="${z / 2 + 3}" fill="#fff" stroke="#CFD8DC" stroke-width="1.2"/><image href="${u}" x="${bx - z / 2}" y="${by - z / 2}" width="${z}" height="${z}"/></g>`; }
  return s;
}
function susPillSvg(x, y, s, maxW, anchor) {                            // ป้ายแดงในชาร์ต SVG (ย่อสถานะเมื่อยาวเกิน)
  let t = susLab(Object.assign({}, s, { st: s.stS }), false); const px = 11; if (susW(t, px, 1) + 14 > maxW) t = susCut(t, maxW - 14, px, 1);
  const w = Math.ceil(susW(t, px, 1) + 14), x0 = anchor === "middle" ? x - w / 2 : x;
  return `<g class="sussv"><title>${esc(susTip(s))}</title><rect x="${x0}" y="${y}" width="${w}" height="17" rx="8.5" fill="#FDECEA" stroke="#E57373"/><text x="${x0 + 7}" y="${y + 12.5}" font-size="${px}" font-weight="700" fill="#B71C1C">${esc(t)}</text></g>`;
}
var SUS_RING = "#D32F2F";   // var / function = เรียกผ่าน window.* จาก app.js / tlgraph.js ได้ (const ไม่อยู่ใน window)
function susKind(name, g) { const code = DB.groups[g] ? DB.groups[g][0] : ""; return code === "cash" || /ถอนเงินสด/.test(name || "") ? "cash" : SUS_ORG.test(name || "") || code === "t1" ? "co" : "per"; }
function susFa(n, x, mid, c) {                                          // ชาร์ตแยกรายบัญชี (faBlock ใน app.js) : รูป / ไอคอน + ป้ายแดงของกล่อง
  const e = n.e; if (!e || e.cash) return null;
  const su = n.su !== undefined ? n.su : susOf(e.acc, e.name), th = susImg(e.acc, e.name); if (!su && !th) return null;
  const r = 15, cx = x + 13 + r, cy = n.y + 27, ring = su ? SUS_RING : mid ? "#fff" : c;
  return { s: susAv(cx, cy, r, th, susKind(e.name, e.g), ring, su ? 3.5 : 2.5), dx: 2 * r + 9, p: su ? susPillSvg(x + 12, n.y + 56, su, 276) : "" };
}

/* แบดจ์สถานะ statement บนวงกลมในผัง (ผู้ใช้สั่ง 10 ธ.ค. 69 "บัญชีไหนยังไม่ได้ขอ statement ให้แสดงแบดจ์เตือน คล้ายคดี Luxury scam") — มุมขวาบนของวงกลม
   สามเหลี่ยมเหลือง ! = ยังไม่ขอ statement / ส้ม ! = ขอแล้ว รอผล / เขียว ✓ = ได้แล้ว รอนำเข้า ; บัญชีที่มี statement ในระบบ = ไม่มีแท็ก ; สถานะขอจากแท็บคุมบัญชี (stmSt ใน app.js) */
var STMHAVE = null;
function stmNeed(acc) {
  const d = String(acc || "").replace(/\D/g, "").replace(/^0+/, ""); if (d.length < 4 || typeof DB === "undefined" || !DB) return null;
  if (!STMHAVE || STMHAVE.db !== DB) STMHAVE = { db: DB, s: new Set((DB.accounts || []).map((a) => String(a.acc).replace(/\D/g, "").replace(/^0+/, ""))) };
  if (STMHAVE.s.has(d)) return null;
  const s = typeof stmSt === "function" ? stmSt(acc) : ""; return s === "have" ? null : s || "";
}
const STM_BL = { "": ["#FBC02D", "!", "ยังไม่ขอ statement — กด = เพิ่มเข้ารายการขอ statement"], prop: ["#1E88E5", "+", "เสนอขอแล้ว (รอออกหนังสือ)"], req: ["#F57C00", "!", "ขอ statement แล้ว · รอผล"], got: ["#00897B", "✓", "ได้ statement แล้ว · รอนำเข้า"] };
function stmBdg(cx, cy, r, acc, bank, name) {   // bank / name = ใช้เมื่อกดเพิ่มเข้าตะกร้าขอ statement (stmreq.js)
  const s = stmNeed(acc); if (s == null) return ""; const L = STM_BL[s] || STM_BL[""], x = cx + r * 0.74, y = cy - r * 0.74;
  const q = String(acc || "") + "|" + String(bank || "").split(/\s+/)[0] + "|" + String(name || "").replace(/[|"<>]/g, " ");
  return `<g class="stmb" data-stmq="${q.replace(/&/g, "&amp;")}"><title>${L[2]}</title><circle class="bin" cx="${x}" cy="${y + 1}" r="16" fill="none" stroke="#1565C0" stroke-width="3"/><circle cx="${x}" cy="${y + 1}" r="18" fill="transparent"/><path d="M${x},${y - 11} L${x + 11.5},${y + 8.5} L${x - 11.5},${y + 8.5} Z" fill="${L[0]}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="12" font-weight="800" fill="${s === "" ? "#3E2723" : "#fff"}">${L[1]}</text></g>`;
}
