/* ผู้รับเงิน 7 ประเภทใหญ่ + ลำดับความสำคัญ + หมายเหตุ (ผู้ใช้สั่ง 15 ธ.ค. 69 : "เรียงลำดับสำคัญก่อนขึ้นก่อนเสมอในทุกประเภท พร้อมหมายเหตุด้วย"
   และประเภท บัญชีต้องสงสัย / บุคคล-บริษัทอื่น "ให้เลือกตามความสงสัย หรือยอดเงิน")
   ใช้ร่วม : หน้าไล่เงินเรียงกรรม › เลือกกรรม (mainacts.js) + เมนูร่างรายงานสอบสวน (rptq.js)
   ลำดับ : 0 ผู้ต้องหา → 1 ชุดสืบสวนระบุว่าต้องสงสัย / โอนเงินกลับเข้าบัญชีผู้ต้องหาหรือญาติ → 2 มีคำให้การ (สอบแล้ว) → 3 รับตั้งแต่ 1 ล้านบาท → 4 อื่น ๆ แล้วตามยอดเงิน
   ข้อมูลจาก DB เท่านั้น (ทะเบียนผู้ต้องหา DB.formal / กฎชื่อ DB.lacts.snr / คำให้การ DB.wit / เงินทอน หมวด ท ท2 ใน LAD) — ห้ามเขียนชื่อบุคคลในไฟล์นี้ */
(function () {
  const CG = [
    ["s", "ผู้ต้องหาหลัก / กรรมการมูลนิธิ", ["pan", "pco", "ath", "tre", "com"], "ผู้ต้องหาที่รับเงินจากบัญชีรับบริจาคโดยตรง — ผู้ต้องหาที่แจ้งข้อหาฟอกเงินนับทุกรายการ"],
    ["n", "ผู้รับเหมา / ผู้ทำบัญชี (ผู้ต้องหาร่วม)", ["con", "bld", "kpk", "ctr"], "ผู้ต้องหาร่วมขึ้นก่อน · ผู้รับเหมาที่ไม่ใช่ผู้ต้องหาต้องพิสูจน์ว่าเป็นค่างานจริงหรือมีเงินทอนกลับ"],
    ["l", "ผู้ขายที่ดิน", ["lnd"], "ซื้อที่ดินด้วยเงินจากบัญชีรับบริจาค (แปลงเป็นทรัพย์สิน) — ป้ายมีคำให้การ = ผู้ขายให้การแล้ว"],
    ["r", "ญาติ / ผู้เกี่ยวข้องกับมูลนิธิ", ["rel", "nom", "trip"], "ญาติของผู้ต้องหา แอดมิน แม่ครัว และกลุ่มทริปต่างประเทศ — ยังไม่รู้แน่ชัดว่านำเงินไปใช้อะไร เว้นมีคำให้การ"],
    ["p", "ใช้จ่ายส่วนตัว / ทรัพย์สิน", ["per", "inv"], "ร้านค้า บริการ ค่าบ้าน บัตรเครดิต กองทุน ประกัน — รู้ว่านำไปใช้ส่วนตัวจากประเภทผู้รับ"],
    ["c", "ถอนเงินสด", ["cash"], "ถอนเงินสดที่ไม่พบรายการฝากต่อ — ไม่รู้ว่านำไปใช้อะไร ต้องขอใบถอน / ภาพกล้องจากธนาคาร"],
    ["o", "บัญชีต้องสงสัย / บุคคล-บริษัทอื่น", ["sst", "sus", "oth", "opr", "oco", "noacc"], "เลือกตามความสงสัย (ชุดสืบสวนระบุตัว / โอนเงินกลับเข้าผู้ต้องหา / มีคำให้การ / ยอดสูง) หรือเรียงตามยอดเงิน"]];
  const KSO = "cib_rcvso", dig = (s) => String(s || "").replace(/\D/g, "");
  const nk = (s) => String(s || "").replace(/^(นาย|นางสาว|นาง|น\.ส\.|ด\.ญ\.|ด\.ช\.|ว่าที่\s*ร(?:้อย)?\.?\s*ต(?:รี)?\.?\s*หญิง|พ\.ต\.[ทอต]\.|ร\.ต\.[ทอต]\.|บริษัท|บจก\.|บจ\.)\s*/g, "").replace(/[\s.]/g, "");
  let C = null;
  function base() {
    if (C && C.db === DB) return C;
    const A = new Map(), F = (typeof DB !== "undefined" && DB && DB.formal) || {};
    [...(F.sus_x || []), ...Object.values(F.suspects || {})].forEach((v) => (v.accounts || []).forEach((a) => { if (a.acc && a.acc[0] !== "x" && !A.has(dig(a.acc))) A.set(dig(a.acc), v.no); }));
    const W = []; (((DB && DB.wit) || {}).P || []).forEach((p) => { if (!(p.st === "done" || p.st === "stmt" || (p.s || []).length)) return; const k = nk(p.n); if (k.length >= 6) W.push([k.slice(0, 12), p.n, (p.s || []).length ? "มีสรุปคำให้การ" : "สอบแล้ว"]); });
    C = { db: DB, A, W, snr: (DB.lacts && DB.lacts.snr) || [], K: null, KL: null, I: new Map() };
    return C;
  }
  const clean = (lab) => String(lab || "").replace("ถอนสด → ฝากเข้า ", "");
  function susOf(acc, lab) { const c = base(); return c.A.get(dig(acc)) || (c.snr.find(([, t]) => clean(lab).includes(t)) || [null])[0]; }
  function kick() {   /* เงินทอน หมวด ท / ท2 : บัญชีผู้โอน → [ครั้ง, ยอด] */
    const c = base(), acts = typeof LAD !== "undefined" && LAD ? LAD.acts : null; if (!acts) return new Map(); if (c.KL === acts && c.K) return c.K;
    const K = new Map(); acts.forEach((a) => { if (a.cat !== "K" && a.cat !== "K2") return; const k = a.src || ""; const z = K.get(k) || [0, 0]; z[0]++; z[1] += a.amt; K.set(k, z); });
    c.K = K; c.KL = acts; return K;
  }
  function wit(lab) { const t = nk(clean(lab).replace(/^\S+\s+\S+\s+/, "")); return base().W.filter(([k]) => t.includes(k)); }
  /* r = { acc, lab, g, v } → { t: ระดับ 0–4, why: [หมายเหตุ] } */
  function info(r) {
    const c = base(), key = (r.acc || "") + "|" + (r.lab || "") + "|" + Math.round(r.v || 0); if (c.I.has(key)) return c.I.get(key);
    const why = [], s = susOf(r.acc, r.lab), k = kick().get(r.acc || "") || null, w = wit(r.lab); let t = 4;
    if (s) { why.push("ผู้ต้องหาที่ " + s); t = 0; }
    if (r.g === "sst") { why.push("ชุดสืบสวนระบุว่าต้องสงสัย"); t = Math.min(t, 1); }
    if (k) { why.push(`โอนเงินกลับเข้าผู้ต้องหา / ญาติ ${fmt0(k[0])} ครั้ง ${M(k[1])}`); t = Math.min(t, 1); }
    if (w.length) { why.push(w[0][2] === "มีสรุปคำให้การ" ? "มีคำให้การ (สรุปแล้ว)" : "มีคำให้การ (สอบแล้ว)"); t = Math.min(t, 2); }
    if ((r.v || 0) >= 1e6) { why.push("รับตั้งแต่ 1 ล้านบาท"); t = Math.min(t, 3); }
    const o = { t, why, wit: w }; c.I.set(key, o); return o;
  }
  const mode = () => (localStorage.getItem(KSO) === "amt" ? "amt" : "sus");
  const setMode = (m) => localStorage.setItem(KSO, m === "amt" ? "amt" : "sus");
  /* ตัวเรียงของประเภท k : get(x) → { acc, lab, g, v } */
  const cmp = (k, get) => (a, b) => { const A = get(a), B = get(b); if (!(k === "o" && mode() === "amt")) { const d = info(A).t - info(B).t; if (d) return d; } return (B.v || 0) - (A.v || 0); };
  const catOf = (g) => (CG.find((c) => c[2].includes(g)) || ["x"])[0];
  const note = (k) => (CG.find((c) => c[0] === k) || [0, 0, 0, ""])[3];
  const TC = ["#B3261E", "#C2410C", "#1B5E20", "#455A64", ""];   /* สีป้ายตามระดับ */
  window.rcvRank = { CG, info, cmp, mode, setMode, catOf, note, susOf, TC, why: (r) => info(r).why.join(" · ") };
})();
