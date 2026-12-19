/* จับชื่อบุคคลเดียวกันที่สะกดไทย / อังกฤษ (ใช้ช่วยค้นหาเท่านั้น ไม่เปลี่ยนกลุ่ม ยอด หรือผลการไล่เงิน)
   หลัก : ตัดคำนำหน้า → แยกชื่อต้น / นามสกุล → แปลงเป็นโครงเสียงพยัญชนะ (ไม่นับสระ วรรณยุกต์ ตัวการันต์)
   แล้วเทียบแบบยอมให้ต่างเล็กน้อย (ร ล น ท้ายพยางค์ / ว ย ร ห ที่ออกเสียงหรือไม่ออก) ; นามสกุลภาษาอังกฤษที่ธนาคารตัดท้าย = เทียบส่วนต้น
   ผลเป็นการ "อาจเป็นคนเดียวกัน" ต้องกำกับว่ายังไม่ยืนยันทุกครั้ง ; ห้ามเขียนชื่อบุคคลในไฟล์นี้ */
(function () {
  "use strict";
  const TT = /^(?:นางสาว|นาย|นาง|น\.ส\.|ด\.ช\.|ด\.ญ\.|เด็กชาย|เด็กหญิง|ว่าที่\s*[ก-๙.]+|(?:[ก-ฮ]{1,3}\.){1,4}(?:[ก-ฮ]{1,3})?)\s*/;
  const TE = /^(?:MR|MRS|MISS|MS|MSTR|DR|MASTER)\b\.?\s*/i;
  const ORG = /บจก|บริษัท|หจก|ห้าง|ร้าน|มูลนิธิ|สมาคม|โรงเรียน|โรงพยาบาล|ธนาคาร|จำกัด|\b(CO|LTD|LIMITED|COMPANY|SHOP|STORE|PCL|PLC|BANK|GROUP|SERVICE|SERVICES|FOUNDATION)\b/i;
  const TC = {}; [["กขฃคฅฆ", "k"], ["ง", "N"], ["จฉชฌ", "c"], ["ซศษส", "s"], ["ญย", "y"], ["ฎดฏตฐฑฒถทธ", "t"], ["ณน", "n"], ["บปผพภ", "p"], ["ฝฟ", "f"], ["ม", "m"], ["รฤ", "r"], ["ลฬ", "l"], ["ว", "w"], ["หฮอ", ""]]
    .forEach(([s, c]) => { for (const ch of s) TC[ch] = c; });
  const dedup = (s) => s.replace(/(.)\1+/g, "$1");
  function skTh(w) {                                                     // คำไทย -> โครงเสียง
    w = w.replace(/[ก-ฮ][ิุ]?์/g, "").replace(/[่-๋็ํ]/g, ""); let o = "";
    for (const ch of w) { if (ch === "ำ") { o += "m"; continue; } const c = TC[ch]; if (c !== undefined) o += c; }
    return dedup(o);
  }
  function skEn(w) {                                                     // คำอังกฤษ -> โครงเสียง
    w = w.toLowerCase().replace(/[^a-z]/g, "").replace(/ng/g, "N").replace(/kh/g, "k").replace(/ph/g, "p").replace(/th/g, "t").replace(/ch/g, "C").replace(/sh/g, "s");
    const M = { k: "k", g: "k", c: "k", q: "k", x: "s", j: "c", z: "s", v: "w", w: "w", f: "f", b: "p", p: "p", d: "t", t: "t", s: "s", n: "n", m: "m", r: "r", l: "l", y: "y", N: "N", C: "c" };
    let o = ""; for (const ch of w) { const c = M[ch]; if (c) o += c; }
    return dedup(o);
  }
  function parts(name) {                                                 // -> {f, s, th} ; null = ไม่ใช่ชื่อบุคคลที่แยกชื่อ-นามสกุลได้
    let n = String(name || "").replace(/\+\+|…/g, " ").replace(/\s+/g, " ").trim(); if (!n || ORG.test(n)) return null;
    const th = /[ก-๙]/.test(n); n = th ? n.replace(TT, "") : n.replace(TE, "").replace(/^(MR|MRS|MS|MISS)\.(?=[A-Z])/i, "");
    const T = n.split(" ").filter((t) => t && !/^\(|\)$/.test(t)); if (T.length < 2) return null;
    const sk = th ? skTh : skEn, f = sk(T[0]), s = sk(T[T.length - 1]); if (f.length < 2 || s.length < 2) return null;
    return { f, s, th };
  }
  const SOFT = new Set(["w", "y", "r", "h", "N"]), NEAR = (a, b) => (a === b ? 0 : ("rln".includes(a) && "rln".includes(b)) || (a + b === "Nn" || a + b === "nN") ? 0.4 : 1);
  function dist(a, b) {                                                  // ระยะแบบถ่วงน้ำหนัก
    const m = a.length, n = b.length, D = Array.from({ length: m + 1 }, () => new Float32Array(n + 1));
    for (let i = 1; i <= m; i++) D[i][0] = D[i - 1][0] + (SOFT.has(a[i - 1]) ? 0.4 : 1);
    for (let j = 1; j <= n; j++) D[0][j] = D[0][j - 1] + (SOFT.has(b[j - 1]) ? 0.4 : 1);
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) D[i][j] = Math.min(D[i - 1][j] + (SOFT.has(a[i - 1]) ? 0.4 : 1), D[i][j - 1] + (SOFT.has(b[j - 1]) ? 0.4 : 1), D[i - 1][j - 1] + NEAR(a[i - 1], b[j - 1]));
    return D[m][n];
  }
  const near = (a, b) => { const L = Math.max(a.length, b.length); return dist(a, b) <= Math.max(0.8, L * 0.2); };
  const nearSur = (a, b, cut) => { if (near(a, b)) return true; if (!cut) return false; const [x, y] = a.length <= b.length ? [a, b] : [b, a]; return x.length >= 3 && near(x, y.slice(0, x.length)); };   // นามสกุลอังกฤษที่ธนาคารตัดท้าย
  function same(p, q) {                                                  // ภาษาเดียวกัน = โครงเสียงตรงกัน (นามสกุลที่ถูกตัดท้ายเทียบส่วนต้น) ; ข้ามภาษา = ใกล้กันทั้งชื่อต้นและนามสกุล
    if (!p || !q) return false;
    if (p.th === q.th) { if (p.f !== q.f) return false; if (p.s === q.s) return true; const [x, y] = p.s.length <= q.s.length ? [p.s, q.s] : [q.s, p.s]; return x.length >= 3 && y.startsWith(x); }
    return near(p.f, q.f) && nearSur(p.s, q.s, true);
  }
  /* ผลค้นหา + บัญชีชื่อภาษาอื่นที่อาจเป็นคนเดียวกัน : hits / all = แถวใด ๆ , nameOf(แถว) = ชื่อบัญชี ; คืนแถวที่เพิ่ม (ไม่ซ้ำกับ hits) */
  const PC = new WeakMap(), pOf = (r, nameOf) => { let v = PC.get(r); if (v === undefined) { v = parts(nameOf(r)) || null; PC.set(r, v); } return v; };
  const BK = new WeakMap();
  function expand(hits, all, nameOf, max) {
    if (!hits.length || hits.length > (max || 300)) return [];
    let B = BK.get(all); if (!B) { B = new Map(); for (const r of all) { const p = pOf(r, nameOf); if (!p) continue; const k = p.f[0]; let a = B.get(k); if (!a) B.set(k, (a = [])); a.push(r); } BK.set(all, B); }
    const H = new Set(hits), out = []; const seen = new Set();
    for (const h of hits) { const p = pOf(h, nameOf); if (!p) continue; const key = p.f + "|" + p.s + "|" + p.th; if (seen.has(key)) continue; seen.add(key);
      for (const r of B.get(p.f[0]) || []) { if (H.has(r)) continue; if (same(p, pOf(r, nameOf))) { H.add(r); out.push(r); } } }
    return out;
  }
  /* จัดแถวเป็นกลุ่มคนเดียวกัน (อาจเป็น) : คืน [[แถว…], …] กลุ่มใหญ่ก่อน ; แถวที่ไม่ใช่ชื่อบุคคล = กลุ่มละ 1 แถว */
  function cluster(rows, nameOf) {
    const n = rows.length, P = rows.map((r) => pOf(r, nameOf)), up = Array.from({ length: n }, (_, i) => i), f = (i) => (up[i] === i ? i : (up[i] = f(up[i])));
    for (let i = 0; i < n; i++) { if (!P[i]) continue; for (let j = i + 1; j < n; j++) if (P[j] && f(i) !== f(j) && same(P[i], P[j])) up[f(j)] = f(i); }
    const M = new Map(); rows.forEach((r, i) => { const k = f(i); let a = M.get(k); if (!a) M.set(k, (a = [])); a.push(r); });
    return [...M.values()].sort((a, b) => b.length - a.length);
  }
  window.nmExpand = expand; window.nmCluster = cluster; window.nmTh = (r, nameOf) => { const p = pOf(r, nameOf); return p ? p.th : /[ก-๙]/.test(nameOf(r)); };
  window.nmParts = parts; window.nmSame = same;
  window.nmSameName = (a, b) => same(parts(a), parts(b));
})();
