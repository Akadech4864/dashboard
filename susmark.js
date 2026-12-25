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
    info[k] = { k, no: s.no, name: s.name, role: (c && c.extra1) || s.role || "", st, stS: st.replace(/\s*\((ตามข่าว|ตามชีต)\)\s*$/, ""), heads, det };
    for (const a of s.accounts || []) { const raw = String((a && a.acc) || a || ""); if (/x/i.test(raw)) continue; const d = susDg(raw); if (d.length >= 9 && !byA.has(d)) byA.set(d, k); }
    const n = susNk(s.name); if (n.length >= 6) byN.set(n, k); }
  const byJ = new Map(), T1 = new Set((DB.accounts || []).filter((a) => DB.groups[a.g] && DB.groups[a.g][0] === "t1").map((a) => susDg(a.acc)));
  for (const o of (DB.formal && DB.formal.sus_x) || []) {             // ผู้ต้องหานิติบุคคลตามทะเบียนฝ่ายสอบสวน (9 ธ.ค. 69) + บุคคลที่ปรับสถานะตามชีต (14 ธ.ค. 69) (DB.formal.sus_x) — บัญชีรับบริจาคไม่ติดป้าย (มีสีกลุ่มของตัวเองอยู่แล้ว)
    const k = "jx" + o.no; info[k] = { k, no: o.no, name: o.name, role: typeof invSusPos === "function" ? invSusPos(o) : o.pos || "", st: o.st || "ผู้ต้องหา (ทะเบียนฝ่ายสอบสวน)", stS: "ผู้ต้องหา", heads: typeof CHG3 !== "undefined" ? CHG3.filter((x) => String(o.charges || "").includes(x[0])).map((x) => x[1]) : [], det: "", org: o.org ? 1 : 0 };
    if (!o.org) { const n = susNk(o.name); if (n.length >= 6 && !byN.has(n)) byN.set(n, k); info[k].st = o.charges ? info[k].st : "ยังไม่ระบุข้อหา"; info[k].tip = o.st || ""; }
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
    if (s && typeof photoOf === "function") { const i = photoOf(s.name); if (i && i.th) return i.th; }
    if (typeof perOn === "function" && perOn() && typeof photoOf === "function" && name) { const i = photoOf(name); if (i && i.th) return i.th; } } catch (e) {}   /* เว็บที่ใช้รูปจากชีตแผนงาน : ชื่อเต็มตรงกันเท่านั้น */
  return "";
}
const susTip = (s) => [`ผู้ต้องหาที่ ${s.no} — ${s.name}`, s.st ? `สถานะ: ${s.tip ? s.tip + " · " : ""}${s.st}` : "", s.heads.length ? `ข้อหา: ${s.heads.join(" · ")}` : s.det ? `ข้อหา: ${s.det}` : "", s.role ? `บทบาท: ${s.role}` : "", s.by === "name" ? "(จับคู่จากชื่อบัญชี — เลขบัญชีนี้ไม่อยู่ในรายการบัญชีของผู้ต้องหา)" : "", "ข้อมูลจากหน้า สรุปทางการ › ผู้ต้องหาและข้อหา"].filter(Boolean).join("\n");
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
function susIco(kind, cx, cy, r, ring) {                                      // ไอคอนแทนรูป : บุคคล / อาคาร / เงินสด / บัญชี
  if (String(kind).startsWith("u:") && window.useIcoSvg) return useIcoSvg(kind.slice(2), cx, cy, r);
  const k = r / 40, pc = ring && /^#[0-9a-f]{6}$/i.test(ring) && typeof pcOn === "function" && pcOn(), f = pc ? pcMix(ring, "#2B3A4A", 0.22) : "#6C7F92", bg = pc ? pcTint(ring, 0.74) : kind === "co" ? "#E9EDF2" : "#DFE5EC";   // สีรายคน : ทั้งพื้นและไอคอน
  const hw = r * 0.85;   /* กรอบสี่เหลี่ยมแนวตั้งขอบมน ชุดเดียวกับรูป (ผู้ใช้สั่ง 16 ธ.ค. 69 "รูปไอคอนคนที่ไม่มีรูปหรือส่วนอื่นๆก็ต้องเป็น 4 เหลี่ยม … ในแนวทางเดียวกัน") */
  let s = `<rect x="${cx - hw}" y="${cy - r}" width="${2 * hw}" height="${2 * r}" rx="${Math.max(4, r * 0.24)}" fill="${bg}"/>`;
  if (kind === "co") { s += `<rect x="${cx - 15 * k}" y="${cy - 19 * k}" width="${30 * k}" height="${36 * k}" rx="${2 * k}" fill="${f}"/>`; for (const [dx, dy] of [[-9, -13], [3, -13], [-9, -2], [3, -2], [-9, 9], [3, 9]]) s += `<rect x="${cx + dx * k}" y="${cy + dy * k}" width="${6 * k}" height="${5 * k}" fill="${bg}"/>`; }
  else if (kind === "cash") { s += `<rect x="${cx - 21 * k}" y="${cy - 12 * k}" width="${42 * k}" height="${24 * k}" rx="${3 * k}" fill="${f}"/><circle cx="${cx}" cy="${cy}" r="${7 * k}" fill="${bg}"/>`; }
  else if (kind === "bank") { s += `<path d="M${cx - 20 * k},${cy - 8 * k} L${cx},${cy - 20 * k} L${cx + 20 * k},${cy - 8 * k} Z" fill="${f}"/>`; for (const dx of [-15, -5, 5, 15]) s += `<rect x="${cx + (dx - 2.5) * k}" y="${cy - 6 * k}" width="${5 * k}" height="${18 * k}" fill="${f}"/>`; s += `<rect x="${cx - 21 * k}" y="${cy + 13 * k}" width="${42 * k}" height="${4 * k}" fill="${f}"/>`; }
  else if (kind === "more") { s += `<text x="${cx}" y="${cy + 6 * k}" text-anchor="middle" font-size="${18 * k}" font-weight="700" fill="${f}">•••</text>`; }
  else { s += `<circle cx="${cx}" cy="${cy - 9 * k}" r="${11 * k}" fill="${f}"/><path d="M${cx - 21 * k},${cy + 24 * k} C${cx - 21 * k},${cy + 4 * k} ${cx + 21 * k},${cy + 4 * k} ${cx + 21 * k},${cy + 24 * k} Z" fill="${f}"/>`; }
  return s;
}
function susAv(cx, cy, r, th, kind, ring, rw, bk) {                     // วงกลมรูปบุคคล (clipPath) หรือไอคอน + ขอบสี ; bk = "ธนาคาร เลขบัญชี" -> แท็กโลโก้ธนาคารมุมขวาล่าง (ผู้ใช้สั่ง 10 ธ.ค. 69)
  let s = "";
  /* รูปบุคคล = กรอบสี่เหลี่ยมขอบมน ชิดด้านบนของภาพ เห็นผมและศีรษะเต็ม (ผู้ใช้สั่ง 16 ธ.ค. 69 "วงกลมดูแล้วมองไม่เห็นผมบางคน") ; ไม่มีรูป = ไอคอนวงกลมเดิม */
  const rr = Math.max(4, r * 0.24), hw = r * 0.85;   /* กรอบแนวตั้ง กว้าง 1.7r สูง 2r (สูงเท่าวงกลมเดิม ป้ายชื่อไม่ขยับ) */
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="none" pointer-events="none" class="avc"/>`;   /* วงกลมล่องหน : โค้ดอื่นหาตำแหน่ง / ขนาดคนจาก circle (ไฮไลต์คนที่เลือก ฯลฯ) */
  if (th) { const id = "susc" + ++SUSU; s += `<clipPath id="${id}"><rect x="${cx - hw}" y="${cy - r}" width="${2 * hw}" height="${2 * r}" rx="${rr}"/></clipPath><rect x="${cx - hw}" y="${cy - r}" width="${2 * hw}" height="${2 * r}" rx="${rr}" fill="#DFE5EC"/><image href="data:image/jpeg;base64,${th}" x="${cx - hw}" y="${cy - r}" width="${2 * hw}" height="${2 * r}" preserveAspectRatio="xMidYMin slice" clip-path="url(#${id})"/>`; }
  else s += susIco(kind, cx, cy, r, ring);
  if (ring) { const h = (rw || 4) / 2; s += `<rect x="${cx - hw - h}" y="${cy - r - h}" width="${2 * (hw + h)}" height="${2 * (r + h)}" rx="${rr + h}" fill="none" stroke="${ring}" stroke-width="${rw || 4}"/>`; }
  if (th && String(kind).startsWith("u:") && window.useBdgSvg) s += useBdgSvg(kind.slice(2), cx, cy, r);   /* มีรูปหน้า = ไอคอนการใช้เงินเป็นป้ายเล็กมุมขวาล่าง */
  const u = bk && window.bankLogo ? bankLogo(String(bk).trim().split(/\s+/)[0]) : "";
  if (u) { const z = Math.max(14, Math.round(r * 0.62)), [bx, by] = avPos(cx, cy, r, "bl");
    s += `<g class="bkb"><circle cx="${bx}" cy="${by}" r="${z / 2 + 3}" fill="#fff" stroke="#CFD8DC" stroke-width="1.2"/><image href="${u}" x="${bx - z / 2}" y="${by - z / 2}" width="${z}" height="${z}"/></g>`; }
  return s;
}
function susPillSvg(x, y, s, maxW, anchor) {                            // ป้ายแดงในชาร์ต SVG (ย่อสถานะเมื่อยาวเกิน)
  let t = susLab(Object.assign({}, s, { st: s.stS }), false); const px = 11; if (susW(t, px, 1) + 14 > maxW) t = susCut(t, maxW - 14, px, 1);
  const w = Math.ceil(susW(t, px, 1) + 14), x0 = anchor === "middle" ? x - w / 2 : x;
  return `<g class="sussv"><title>${esc(susTip(s))}</title><rect x="${x0}" y="${y}" width="${w}" height="17" rx="8.5" fill="#FDECEA" stroke="#E57373"/><text x="${x0 + 7}" y="${y + 12.5}" font-size="${px}" font-weight="700" fill="#B71C1C">${esc(t)}</text></g>`;
}
var SUS_RING = "#D32F2F";   // var / function = เรียกผ่าน window.* จาก app.js / tlgraph.js ได้ (const ไม่อยู่ใน window)
function susKind(name, g, acc) { if (window.useKind) { const u = useKind(acc, name); if (u) return u; } const code = DB.groups[g] ? DB.groups[g][0] : ""; return code === "cash" || /ถอนเงินสด/.test(name || "") ? "cash" : SUS_ORG.test(name || "") || code === "t1" ? "co" : "per"; }
function susFa(n, x, mid, c) {                                          // ชาร์ตแยกรายบัญชี (faBlock ใน app.js) : รูป / ไอคอน + ป้ายแดงของกล่อง
  const e = n.e; if (!e || e.cash) return null;
  const su = n.su !== undefined ? n.su : susOf(e.acc, e.name), th = susImg(e.acc, e.name); if (!su && !th && !(window.useKind && useKind(e.acc, e.name))) return null;
  const r = 15, cx = x + 13 + r, cy = n.y + 27, ring = su ? SUS_RING : mid ? "#fff" : c;
  return { s: susAv(cx, cy, r, th, susKind(e.name, e.g, e.acc), ring, su ? 3.5 : 2.5), dx: 2 * r + 9, p: su ? susPillSvg(x + 12, n.y + 56, su, 276) : "" };
}

/* แบดจ์สถานะ statement บนวงกลมในผัง (ผู้ใช้สั่ง 10 ธ.ค. 69 ; อัปเกรดสัญลักษณ์แยกประเภท 16 ธ.ค. 69 เฉพาะ perOn)
   - perOn():
       have  = วงกลมเขียว ✓ (มี statement ในระบบแล้ว)
       got   = วงกลมเขียวอมฟ้า ✓ + จุดทอง (ได้รับ STM แล้ว · รอนำเข้า)
       req   = วงกลมส้ม รูปนาฬิกา (ขอ STM แล้ว · รอข้อมูลจากธนาคาร)
       prop  = สี่เหลี่ยมมุมมนน้ำเงิน รูปซองหนังสือ (เสนอขอแล้ว · รอออกหนังสือ)
       ""    = สี่เหลี่ยมมุมมนเหลืองทอง เอกสาร+ (ยังไม่ขอ STM · ควรขอ รวมบุคคลและบริษัทนอมินี)
       asset = หกเหลี่ยมม่วง กรอบสอบ/หลักฐานประกอบ (บัญชีห้างร้านใหญ่ / ร้านทอง / แปลงเป็นทรัพย์สิน — ไม่ควรขอ STM แนะนำขอข้อมูลประกอบหรือเรียกสอบปากคำแทน)
       ncov  = สามเหลี่ยมแดง ! (มี STM แต่ไม่ถึงช่วงที่เงินเข้า)
   - เว็บหลัก (ไม่ใช่ perOn): คงสามเหลี่ยมเดิมไม่เปลี่ยนแปลง */
var STMHAVE = null, STMCPG = null;
const STM_KEEP_G = new Set(["t1", "pan", "pco", "ath", "rel", "tre", "con", "bld", "ctr", "nom", "kpk", "sst", "sus", "trip", "com"]);
const STM_ASSET_G = new Set(["inv", "per", "pub"]);
const STM_NOM_RX = /นอมินี|ถือแทน|ตัวแทน|เครือข่าย|ผู้ต้องหา|บริษัทของบุคคลหลัก|บริษัทของกลุ่ม/;
const STM_ASSET_RX = /ห้างทอง|ร้านทอง|ทองคำ|โกลด์|\bGOLD\b|ฮั่วเซ่งเฮง|HUA\s*SENG\s*HENG|ออโรร่า|AURORA|เยาวราช|แม่ทองสุก|MTS\s*GOLD|\bYLG\b|วายแอลจี|ออสสิริส|AUSIRIS|จินฮั้วเฮง|โต๊ะกัง|ร้านเพชร|ห้างเพชร|จิวเวลรี่|JEWEL|DIAMOND|ROLEX|PATEK|LOUIS\s*VUITTON|HERM[EÈ]S|CHANEL|GUCCI|PRADA|CARTIER|\bDIOR\b|BVLGARI|แบรนด์เนม|ลีสซิ่ง|ลิสซิ่ง|LEASING|ไฟแนนซ์|FINANCE|โตโยต้า|TOYOTA|ฮอนด้า|HONDA|อีซูซุ|ISUZU|เบนซ์|BENZ|MERCEDES|\bBMW\b|PORSCHE|ปอร์เช่|มาสด้า|MAZDA|ฟอร์ด|FORD|มิตซูบิชิ|MITSUBISHI|นิสสัน|NISSAN|\bBYD\b|TESLA|โชว์รูม|คาร์เซ็นเตอร์|บมจ\.?|จำกัด\s*\(มหาชน\)|\bPCL\b|\bPLC\b|PUBLIC\s+CO|แสนสิริ|SANSIRI|แลนด์\s*แอนด์\s*เฮ้าส์|LAND\s*AND\s*HOUSES|ศุภาลัย|SUPALAI|พฤกษา|PRUKSA|สิงห์\s*เอสเตท|SINGHA\s*ESTATE|ออริจิ้น|ORIGIN|พร็อพเพอร์ตี้|PROPERTY|เอสเตท|ESTATE|นิติบุคคลอาคารชุด|นิติบุคคลหมู่บ้าน|เซ็นทรัล|CENTRAL|เดอะมอลล์|THE\s*MALL|สยามพิวรรธน์|ไอคอนสยาม|ICONSIAM|คิง\s*เพาเวอร์|KING\s*POWER|ซีพี\s*ออลล์|CP\s*ALL|ซีพี\s*แอ็กซ์ตร้า|CP\s*AXTRA|7-ELEVEN|7-11|แม็คโคร|MAKRO|บิ๊กซี|BIG\s*C|โลตัส|LOTUS|โฮมโปร|HOMEPRO|ไทวัสดุ|บุญถาวร|ดูโฮม|DOHOME|โกลบอลเฮ้าส์|GLOBAL\s*HOUSE|เมกาโฮม|MEGA\s*HOME|อิเกีย|IKEA|เพาเวอร์บาย|POWER\s*BUY|เจมาร์ท|JMART|คอมเซเว่น|COM7|ประกันชีวิต|ประกันภัย|INSURANCE|ASSURANCE|\bAIA\b|\bFWD\b|ALLIANZ|ไทยประกันชีวิต|เมืองไทยประกัน|กรุงเทพประกัน|บลจ\.|หลักทรัพย์|SECURITIES|ASSET\s*MANAGEMENT|กองทุนเปิด|กองทุนรวม|บัตรเครดิต|CARDX|\bKTC\b|AEON|SHOPEE|LAZADA|TRUE\s*MONEY|TRUEMONEY|GRAB|LINE\s*PAY|2C2P|PAYPAL|OMISE|ธนาคาร|BANK\b|โรงพยาบาล|HOSPITAL|มหาวิทยาลัย|UNIVERSITY|การบินไทย|AIRASIA|แอร์เอเชีย|NOK\s*AIR|นกแอร์|BANGKOK\s*AIRWAYS|VIETJET|AIRLINE|AIRWAYS|การไฟฟ้า|การประปา|ไปรษณีย์|กรมสรรพากร|กรมที่ดิน|กรมการขนส่ง|กระทรวง|เทศบาล|อบต\.|อบจ\.|แอดวานซ์|\bAIS\b|TRUE\s*MOVE|ทรู\s*มูฟ|\bDTAC\b|ปตท\.|\bPTT\b|บางจาก|BANGCHAK|\bSHELL\b|โรงแรม|\bHOTEL\b|RESORT/i;
function stmCpInfo(acc) {
  const d = String(acc || "").replace(/\D/g, "").replace(/^0+/, "");
  if (!d || typeof DB === "undefined" || !DB) return null;
  if (!STMCPG || STMCPG.db !== DB) {
    const m = new Map();
    (DB.cps || []).forEach((c) => {
      const k = String(c[0] || "").replace(/\D/g, "").replace(/^0+/, "");
      if (k && !m.has(k)) m.set(k, { name: c[1] || "", g: DB.groups && DB.groups[c[3]] ? DB.groups[c[3]][0] : "" });
    });
    STMCPG = { db: DB, m };
  }
  return STMCPG.m.get(d) || null;
}
function stmIsAssetMerchant(acc, name) {
  if (!(typeof perOn === "function" && perOn())) return false;
  const cp = stmCpInfo(acc);
  const nm = String(name || (cp && cp.name) || "").trim();
  const gc = (cp && cp.g) || "";
  if (typeof susOf === "function" && susOf(acc, nm)) return false;          // ผู้ต้องหา (รวมนิติบุคคลผู้ต้องหา) → ขอ STM เสมอ
  if (gc && STM_KEEP_G.has(gc)) return false;                                 // บริษัทของบุคคลหลัก / นอมินี / บัญชีเกี่ยวข้อง / ผู้รับเหมา → ขอ STM เสมอ
  try {
    const pt = typeof ptFind === "function" ? ptFind(nm, acc) : null;
    if (pt && STM_NOM_RX.test(`${pt.note || ""} ${pt.role || ""} ${pt.cat || ""}`)) return false;
  } catch (e) { }
  if (STM_NOM_RX.test(nm)) return false;
  if (gc && STM_ASSET_G.has(gc)) return true;                                 // กองทุน/ประกัน/ร้านค้าบริการ/หน่วยงานรัฐ-รพ.
  if (nm && STM_ASSET_RX.test(nm)) return true;                               // ห้างร้านใหญ่ / ร้านทอง / รถ / อสังหาฯ / บมจ. / ประกัน / ธนาคาร
  return false;
}
function stmNeed(acc, name) {
  const d = String(acc || "").replace(/\D/g, "").replace(/^0+/, ""); if (d.length < 4 || typeof DB === "undefined" || !DB) return null;
  if (!STMHAVE || STMHAVE.db !== DB) STMHAVE = { db: DB, s: new Set((DB.accounts || []).map((a) => String(a.acc).replace(/\D/g, "").replace(/^0+/, ""))) };
  if (STMHAVE.s.has(d)) return null;
  const s = typeof stmSt === "function" ? stmSt(acc) : "";
  if (s === "have") return null;
  if (s) return s;                                                            // "got" | "req" | "prop"
  return stmIsAssetMerchant(acc, name) ? "asset" : "";
}
const STM_BL = {
  "": [smc("gry", "#FBC02D"), "!", "ยังไม่ขอ statement — กด = เพิ่มเข้ารายการขอ statement"],
  prop: [smc("blu", "#1E88E5"), "+", "เสนอขอแล้ว (รอออกหนังสือ)"],
  req: [smc("yel", "#F57C00"), "!", "ขอ statement แล้ว · รอผล"],
  got: [smc("grn", "#00897B"), "✓", "ได้ statement แล้ว · รอนำเข้า"],
  asset: ["#7C3AED", "?", "ห้างร้านใหญ่ / ร้านทอง / แปลงเป็นทรัพย์สิน — แนะนำขอข้อมูลประกอบหรือเรียกสอบปากคำแทนการขอ STM (กดได้หากต้องการขอเป็นกรณีพิเศษ)"]
};
const STM_BL2 = {
  have: "มี statement ในระบบแล้ว",
  got: "ได้รับ STM แล้ว · รอนำเข้าวิเคราะห์",
  req: "ขอ STM แล้ว · รอข้อมูลจากธนาคาร",
  prop: "เสนอขอ STM แล้ว (รอออกหนังสือ)",
  "": "ยังไม่ขอ STM (ควรขอ — รวมบุคคลและบริษัทนอมินี) · กดเพื่อเพิ่มเข้ารายการขอ",
  asset: "ห้างร้านใหญ่ / ร้านทอง / แปลงทรัพย์สิน — ไม่ควรขอ STM แนะนำขอข้อมูลประกอบ (ใบเสร็จ/สัญญา) หรือเรียกสอบปากคำแทน · กดหากต้องการขอเป็นกรณีพิเศษ",
  ncov: "มี STM แต่ไม่ถึงช่วงที่เงินเข้า — ต้องขอช่วงที่ขาดเพิ่ม"
};
function stmSvgGlyph(s, x, y) {
  if (s === "have") {
    return `<circle cx="${x}" cy="${y}" r="9.5" fill="${smc("grn", "#1E9E55")}" stroke="#fff" stroke-width="2"/><path d="M${x - 4},${y + 0.3} l2.8,3 l5.2,-5.8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (s === "got") {
    return `<circle cx="${x}" cy="${y}" r="9.5" fill="${smc("grn", "#00897B")}" stroke="#fff" stroke-width="2"/><path d="M${x - 4},${y + 0.3} l2.8,3 l5.2,-5.8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x + 6.8}" cy="${y + 6.8}" r="3.1" fill="#FACC15" stroke="#fff" stroke-width="1.3"/>`;
  }
  if (s === "req") {
    return `<circle cx="${x}" cy="${y}" r="10" fill="${smc("yel", "#F57C00")}" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6.3" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M${x},${y - 3.6} V${y} L${x + 3},${y + 1.8}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (s === "prop") {
    return `<rect x="${x - 10}" y="${y - 8.5}" width="20" height="17" rx="4.5" fill="${smc("blu", "#1E88E5")}" stroke="#fff" stroke-width="2"/><rect x="${x - 5.8}" y="${y - 4.1}" width="11.6" height="8.2" rx="1.2" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M${x - 5.4},${y - 3.4} L${x},${y + 0.8} L${x + 5.4},${y - 3.4}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>`;
  }
  if (s === "asset") {
    return `<path d="M${x},${y - 10.8} L${x + 9.5},${y - 5.4} V${y + 5.4} L${x},${y + 10.8} L${x - 9.5},${y + 5.4} V${y - 5.4} Z" fill="#7C3AED" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M${x - 4.8},${y - 4.2} h9.6 a1.4,1.4 0 0 1 1.4,1.4 v4.6 a1.4,1.4 0 0 1 -1.4,1.4 h-4.6 l-2.8,2.4 v-2.4 h-2.2 a1.4,1.4 0 0 1 -1.4,-1.4 v-4.6 a1.4,1.4 0 0 1 1.4,-1.4 z" fill="none" stroke="#fff" stroke-width="1.35" stroke-linejoin="round"/><path d="M${x - 2.6},${y - 1.5} h5.2 M${x - 2.6},${y + 0.9} h3.4" stroke="#fff" stroke-width="1.25" stroke-linecap="round"/>`;
  }
  if (s === "ncov") {
    return `<path d="M${x},${y - 10.5} L${x + 11},${y + 8.5} L${x - 11},${y + 8.5} Z" fill="${smc("red", "#D32F2F")}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">!</text>`;
  }
  /* "" = ยังไม่ขอ STM (ควรขอ) : สี่เหลี่ยมมุมมนสีเหลืองทอง + ไอคอนเอกสารมีเครื่องหมาย + */
  return `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="5.5" fill="${smc("gry", "#FACC15")}" stroke="#fff" stroke-width="2"/><path d="M${x - 4.6},${y - 6} H${x + 1.4} L${x + 4.6},${y - 2.8} V${y + 6} H${x - 4.6} Z" fill="#fff" stroke="#1E293B" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x},${y - 1.4} V${y + 3.6} M${x - 2.5},${y + 1.1} H${x + 2.5}" stroke="#B45309" stroke-width="1.8" stroke-linecap="round"/>`;
}
function stmSvgIco(s, sz) {
  const n = sz || 18;
  return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" style="vertical-align:-3px;flex:none" aria-hidden="true">${stmSvgGlyph(s, 12, 12)}</svg>`;
}
function stmLegItems(incNcov) {
  const L = [
    ["have", "มี STM ในระบบแล้ว"],
    ["got", "ได้รับ STM แล้ว (รอนำเข้า)"],
    ["req", "ขอ STM แล้ว (รอข้อมูล)"],
    ["prop", "เสนอขอแล้ว (รอออกหนังสือ)"],
    ["", "ยังไม่ขอ STM (ควรขอ · รวมบริษัทนอมินี)"],
    ["asset", "ห้างร้านใหญ่ / ร้านทอง / แปลงทรัพย์สิน (ขอหลักฐานประกอบ / สอบปากคำ)"]
  ];
  if (incNcov) L.push(["ncov", "มี STM แต่ไม่ถึงช่วงที่เงินเข้า"]);
  return L;
}
/* ตำแหน่งป้ายบนกรอบรูปบุคคล (ผู้ใช้สั่ง 16 ธ.ค. 69 "ป้ายเตือนต่างๆ ให้ย้ายไปอยู่ที่ไม่บังรูปหน้าคน ในทุกชาร์ต") : มุมกรอบสี่เหลี่ยมแนวตั้ง (กว้าง 1.7r สูง 2r)
   ป้ายทับเฉพาะมุมภาพ ไม่ทับใบหน้า ; tr = สถานะ statement / ✓ · br = หัวใจ (เงินถึงผู้ดูแลผู้ป่วย) · tl = เอกสารสอบปากคำ · bl = โลโก้ธนาคาร */
function avPos(cx, cy, r, k) { const hw = r * 0.85 + 2, h = r + 2; return k === "tl" ? [cx - hw, cy - h] : k === "bl" ? [cx - hw, cy + h] : k === "br" ? [cx + hw, cy + h] : [cx + hw, cy - h]; }
function stmBdg(cx, cy, r, acc, bank, name) {   // bank / name = ใช้เมื่อกดเพิ่มเข้าตะกร้าขอ statement (stmreq.js)
  const s = stmNeed(acc, name); if (s == null) return ""; const [x, y] = avPos(cx, cy, r, "tr");
  const q = String(acc || "") + "|" + String(bank || "").split(/\s+/)[0] + "|" + String(name || "").replace(/[|"<>]/g, " ");
  if (typeof perOn === "function" && perOn()) {
    const tip = STM_BL2[s] || STM_BL2[""];
    return `<g class="stmb stmb2 stmb-${s || "todo"}" data-stmq="${q.replace(/&/g, "&amp;")}"><title>${tip}</title><circle class="bin" cx="${x}" cy="${y}" r="15" fill="none" stroke="#1565C0" stroke-width="3"/><circle cx="${x}" cy="${y}" r="17" fill="transparent"/>${stmSvgGlyph(s, x, y)}</g>`;
  }
  const L = STM_BL[s] || STM_BL[""];
  return `<g class="stmb" data-stmq="${q.replace(/&/g, "&amp;")}"><title>${L[2]}</title><circle class="bin" cx="${x}" cy="${y + 1}" r="16" fill="none" stroke="#1565C0" stroke-width="3"/><circle cx="${x}" cy="${y + 1}" r="18" fill="transparent"/><path d="M${x},${y - 11} L${x + 11.5},${y + 8.5} L${x - 11.5},${y + 8.5} Z" fill="${L[0]}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="12" font-weight="800" fill="${s === "" ? "#3E2723" : "#fff"}">${L[1]}</text></g>`;
}
