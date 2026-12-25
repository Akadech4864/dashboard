/* แท็บ ตามเวลา : เงินปะปน + ยอดคงเหลือในบัญชีที่วิเคราะห์ เปิด-ปิดได้ ค่าเริ่มต้นเปิดทั้งคู่ (ผู้ใช้สั่ง 24 ธ.ค. 69 ; เฉพาะเว็บ per)
   - เงินปะปน = เงินเข้าบัญชีที่วิเคราะห์ที่ยังไม่พบสลิป / ข้อความในไลน์กลุ่ม (ไม่อยู่ในชุดรายการของผู้บริจาค) แทรกเป็นแถวตามเวลาจริง ; ช่วงก่อนรายการแรกย่อเป็นแถบ ยกมา กดแล้วแสดงครบทุกแถว
   - ยอดคงเหลือ = ยอดในบัญชีตาม statement (bqIdx().CUM = ยอดยกมา + ทุกรายการ) ; แถบ ก่อนเงินออก = ยกมา + รับรวม (แยกผู้บริจาค / ปะปน) ก่อนรายการจ่ายออกแต่ละช่วง ; ใต้แถว = ก่อนออก → เหลือ
   แสดงเฉพาะบัญชีที่วิเคราะห์ (ทอด 1) เพราะเทียบช่องยอดคงเหลือของธนาคารได้ครบทุกรายการ ; ไม่เปลี่ยนการนับ / การไล่ ; ปิดทั้งคู่ = ภาพเท่าเดิมทุกตัวอักษร */
(() => {
  /* เฉพาะบัญชีที่มีข้อมูลเทียบไลน์กลุ่ม (แยกผู้บริจาค / ปะปนได้ และเทียบยอดคงเหลือกับธนาคารครบทุกรายการแล้ว) */
  const LN = () => (AKC.acts || []).filter((a) => a.ln && a.ln[7]), ON = () => typeof perOn === "function" && perOn() && typeof PREF === "object" && PREF && typeof AKC === "object" && LN().length > 0, BL = () => !!(ON() && PREF.bqBl1 !== 0), MX = () => !!(ON() && PREF.bqMi1 !== 0);
  const cMix = "#4FA3E0", cDon = "#E0B62F", NV = "#00264D", amt = (i) => DB.tx[i][3], add = (L) => L.reduce((t, i) => t + amt(i), 0), n0 = (v) => (Math.abs(v) < 0.005 ? 0 : v), tm = (i) => (typeof dtD === "function" ? dtD(tlIso(DB.tx[i][1], i).slice(0, 10)) : "");
  let C = null;
  /* แยกทุกรายการของบัญชีในช่วงตำแหน่ง [a, b) */
  function part(X, L, a, b, don, shown) { const r = { d: [], m: [], x: [] }; for (let p = a; p < b; p++) { const i = L[p]; if (bqIn(DB.tx[i][2])) (don.has(i) ? r.d : r.m).push(i); else if (!shown.has(i)) r.x.push(i); } return r; }
  function rows(R, D, T, m) {
    C = null; if (!ON() || (!BL() && !MX()) || !(m === "a" || m === "d" || m === "1")) return R;
    const X = bqIdx(), R0 = T.nodes[0], ai = R0.ai, L = X.BY[ai], cum = X.CUM[ai], full = bqSeqRows(D, T, "a").filter((r) => r.h <= 1); if (!full.length) return R;
    const don = new Set(LN().map((a) => a.i)), sel = new Set(D.acts.map((a) => a.i)), all = [...don].every((i) => sel.has(i)), P = full.map((r) => X.POS[r.i]), lo = Math.min(...P), hi = all ? L.length - 1 : Math.max(...P), shown = new Set(full.map((r) => r.i)), open = !!(all && AKV.sqpre && MX()), out = MX() ? R.map((r) => (r.h === 0 && !don.has(r.i) ? Object.assign({}, r, { mx: 1, mc: cMix, lab: "เงินปะปน ยังไม่พบสลิปในไลน์" }) : r)) : R.slice();   // โหมดนับทุกเงินเข้า : ปะปนใช้สีฟ้าเหมือนกัน
    const ins = (i) => { const d = don.has(i); out.push({ i, h: 0, ext: 1, mx: d ? 2 : 1, mc: d ? "#7B8FA3" : cMix, lab: d ? "ผู้บริจาคที่ไม่ได้เลือก" : "เงินปะปน ยังไม่พบสลิปในไลน์", v: amt(i), amt: amt(i), a: { N: [bqCpN(DB.tx[i][4]), bqCpA(DB.tx[i][4])] } }); };
    if (MX()) for (let p = open ? 0 : lo; p <= hi; p++) { const i = L[p], q = bqIn(DB.tx[i][2]); if (q && m !== "1" && !sel.has(i)) ins(i); else if (!q && p < lo && m !== "d") { shown.add(i); out.push({ i, h: 1, R: R0, tk: { i, ci: DB.tx[i][4], end: DB.tx[i][2] === 3 ? "cash" : "nost" }, amt: amt(i), pre: 1 }); } }
    const g = (r) => (r.h <= 1 ? 0 : r.h); out.sort((a, b) => bqKey(a.i) - bqKey(b.i) || g(a) - g(b) || a.i - b.i);
    const bar = new Map(), bal = new Map();
    if (BL()) { let pv = open ? -1 : lo - 1; out.forEach((r) => { if (r.h > 1) return; const p = X.POS[r.i]; bal.set(r.h + ":" + r.i, [n0(cum[p]), n0(cum[p + 1])]); if (r.h !== 1) return;
      const s = part(X, L, pv + 1, p, don, new Set()); if (s.d.length || s.m.length || s.x.length) bar.set("1:" + r.i, { b0: n0(cum[pv + 1]), b1: n0(cum[p]), d: s.d.length, dv: add(s.d), m: s.m.length, mv: add(s.m), x: s.x.length, xv: add(s.x) }); pv = p; }); }
    const q = lo > 0 ? part(X, L, 0, lo, don, new Set()) : null, z = q && { n: m === "d" ? q.d.length + q.m.length : m === "1" ? q.x.length : lo, b9: n0(cum[0]), b: n0(cum[lo]), d: q.d.length, dv: add(q.d), m: q.m.length, mv: add(q.m), x: q.x.length, xv: add(q.x), f: L[0], l: L[lo - 1], open, can: all && MX() };
    const w = part(X, L, 0, L.length, don, new Set()), tot = all ? { d: w.d.length, dv: add(w.d), m: w.m.length, mv: add(w.m), x: w.x.length, xv: add(w.x), b9: n0(cum[0]), e: n0(cum[L.length]) } : null;
    C = { bl: BL(), bar, bal, pre: z, tot, a: 0, n: out.length, rev: 0 }; return out;
  }
  const cur = (a, rev) => { if (C) { C.a = a; C.rev = rev ? 1 : 0; } return C; };
  /* ข้อความหลายชิ้น ตัดขึ้นบรรทัดใหม่เมื่อเกินความกว้าง (ไม่ตัดคำทิ้ง) */
  function flow(P, x, y, w, s) { let cx = x, cy = y, o = ""; P.forEach(([t, c, b]) => { const l = bqTw(t, s, b) + 1; if (cx > x && cx + l > x + w) { cx = x; cy += s + 5; } o += avTx(cx, cy, t, { s, b: b ? 1 : 0, c: c || "#37474F" }); cx += l + 6; }); return { s: o, y: cy }; }
  const pcs = (z, t0) => [[t0], z.d || z.m ? [`+ รับรวม ${bqMx(z.dv + z.mv)}`, NV, 1] : null, z.d ? [`= ผู้บริจาค ${fmt0(z.d)} ครั้ง ${bqMx(z.dv)}`, "#8A6A00", 1] : null, z.m ? [`${z.d ? "+ " : "= "}ปะปน ${fmt0(z.m)} ครั้ง ${bqMx(z.mv)}`, "#1565C0", 1] : null, z.x ? [`− จ่ายออกอื่น ${fmt0(z.x)} ครั้ง ${bqMx(z.xv)}`, "#B3261E", 1] : null].filter(Boolean);
  function card(x, y, w, t, v, P, c, at) {                                 // หัว + ยอดชิดขวา + ที่มาของยอด
    const f = flow(P, x + 12, y + 35, w - 24, 10.5), h = f.y - y + 9;
    return { h: h + 6, s: `<g class="sqbc"${at || ""}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${pcTint(c, 0.9)}" stroke="${c}" stroke-width="1.4" stroke-dasharray="5 3"/>${avTx(x + 12, y + 18, t, { s: 12, b: 1, c })}${avTx(x + w - 12, y + 18, v, { a: "end", s: 13, b: 1, c })}${f.s}</g>` };
  }
  const barS = (S, r, x, y, w) => { const z = S && S.bar.get(r.h + ":" + r.i); return z ? card(x, y, w, "ก่อนเงินออก มีเงินในบัญชี", bqMx(z.b1), pcs(z, `ยกมา ${bqMx(z.b0)}`), NV) : null; };
  function preS(S, x, y, w) { const z = S && S.pre; if (!z) return null; return card(x, y, w, `${z.open ? "รายการก่อนหน้า" : "ยกมา"} ${tm(z.f)} – ${tm(z.l)}`, bqMx(z.b), pcs(z, `ยอดตั้งต้น ${bqMx(z.b9)}`).slice(z.b9 ? 0 : 1).concat(z.can ? [[z.open ? `▾ ซ่อน ${fmt0(z.n)} รายการนี้` : `▸ กดแสดง ${fmt0(z.n)} รายการนี้`, "#0A66C2", 1]] : []), "#546E7A", z.can ? ' data-sqb="pre" style="cursor:pointer"' : ""); }
  const at = (S, k, len) => !!(S && S.pre && (S.rev ? S.a + k === S.n && k === len : k === 0 && S.a === 0));
  const txt = (S, r) => { const v = S && S.bal.get(r.h + ":" + r.i); return v ? { b: v[0], a: v[1], t: r.h ? `ก่อนออก ${bqMx(v[0])}` : "เงินในบัญชีหลังเข้า", t2: r.h ? `เหลือ ${bqMx(v[1])}` : bqMx(v[1]), s: r.h ? `เหลือ ${bqMx(v[1])}` : `มีเงิน ${bqMx(v[1])}`, c: r.h && v[1] < 0.01 ? "#B3261E" : NV } : null; };
  /* ปุ่มเปิด-ปิดเหนือผัง + สรุปทั้งบัญชี */
  function head() {
    if (!ON()) return ""; const b = (k, on, c, t) => `<button type="button" class="chip sm sqbt${on ? " on" : ""}" aria-pressed="${on}" data-sqb="${k}"><i style="background:${c}"></i>${t}</button>`, t = C && C.tot;
    return `<div class="sqbh">${b("bqMi1", MX(), cMix, "เงินปะปน")}${b("bqBl1", BL(), NV, "ยอดคงเหลือ")}${t ? `<div class="sqbt2">${t.b9 ? `<span class="nw">ยอดตั้งต้น <b>${avB(t.b9)}</b></span>` : ""}<span class="nw">รับรวมทั้งบัญชี <b>${avB(t.dv + t.mv)}</b></span><span class="nw">ผู้บริจาค ${fmt0(t.d)} ครั้ง <b>${avB(t.dv)}</b></span><span class="nw">ปะปน ${fmt0(t.m)} ครั้ง <b>${avB(t.mv)}</b></span><span class="nw">จ่ายออก ${fmt0(t.x)} ครั้ง <b>${avB(t.xv)}</b></span><span class="nw">เหลือ <b>${avB(t.e)}</b></span></div>` : ""}</div>`;
  }
  const side = (sw) => (ON() ? sw("เงินปะปน (ยังไม่พบสลิปในไลน์)", MX(), 'data-sqb="bqMi1"') + sw("ยอดคงเหลือในบัญชี", BL(), 'data-sqb="bqBl1"') : "");
  document.addEventListener("click", (e) => { const x = e.target.closest && e.target.closest("[data-sqb]"); if (!x || !ON()) return; e.stopPropagation(); e.preventDefault(); const k = x.dataset.sqb; if (k === "pre") AKV.sqpre = AKV.sqpre ? 0 : 1; else { PREF[k] = PREF[k] === 0 ? 1 : 0; if (typeof savePref === "function") savePref(); } if (typeof bqTipOff === "function") bqTipOff(1); avShow(); }, true);
  const st = document.createElement("style"); st.textContent = `.sqbh{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:0 0 8px}.sqbt{display:inline-flex;align-items:center;gap:7px;min-height:36px;font-weight:600}.sqbt i{width:11px;height:11px;border-radius:3px;flex:none;box-shadow:0 0 0 1.5px #fff}.sqbt2{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:13px;color:var(--mt)}.sqbt2 b{color:var(--tx)}`; document.head.appendChild(st);
  /* บรรทัดล่างของการ์ดจอแคบ : ก่อนออก ชิดซ้าย · เหลือ ชิดขวา ; ที่ไม่พอ = ย่อตัวอักษร ไม่ตัดยอดเงิน */
  function foot(b, x, y, w) { let z = 10.5; while (z > 8 && bqTw(b.t, z, 1) + bqTw(b.t2, z, 1) + 8 > w) z -= 0.5; return avTx(x, y, b.t, { s: z, b: 1, c: b.c === NV ? "#455A64" : NV }) + avTx(x + w, y, b.t2, { a: "end", s: z, b: 1, c: b.c }); }
  window.sqb = { rows, cur, barS, preS, at, txt, foot, head, side, rs: () => { AKV.sqpre = 0; if (typeof PREF === "object" && PREF) { delete PREF.bqBl1; delete PREF.bqMi1; } } };
})();
