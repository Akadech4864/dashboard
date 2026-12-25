/* หน้า บุคคล › ผัง (Family Chart + เส้นเงิน) — ผู้ใช้เลือก "แบบ ก" จากภาพข้อเสนอ 12 ธ.ค. 69
   กรอบ 3 กลุ่ม : คนของมูลนิธิ / ทีมงาน (บน) · ผู้บริจาคแยกตามเคส (ซ้าย) · ผู้รับเงินต่อ (ขวา) ; กลาง = บัญชีที่วิเคราะห์ (DB.rel.hub)
   เส้นคู่สีชมพู = สามี-ภรรยา · เส้นประม่วง = บทบาท / รู้จักกัน · เส้นทึบ = เงิน (หนาตามยอด)
   ความสัมพันธ์ = DB.rel (ไฟล์ค่าตั้งของคดี ผังบุคคล (ความสัมพันธ์).json : ใส่เฉพาะที่มีที่มา) ; เส้นเงิน = คำนวณจาก statement + ข้อมูลไลน์ (DB.lineacts) ทุกครั้ง
   ยอดครบทุกบาท : กล่อง "รายอื่น" / "ไม่นับ" รวมส่วนที่ไม่ได้แสดงเป็นกล่อง ; บัญชีที่ซ่อน (hidSkip) ไม่ใช้ statement ของบัญชีนั้น
   เว็บที่ไม่มี DB.rel = ไม่มีมุมมองนี้ (famOn() = false) ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ ; เปลี่ยนการออกแบบต้องเสนอภาพให้ผู้ใช้เลือกก่อน */
(() => {
  const NL = () => !(typeof DB !== "undefined" && DB && (DB.lineacts || []).length);   /* ไม่มีข้อมูลไลน์ (โหมดหน่วยอื่น) = ป้ายเงินเข้าแบบ statement */
  const E = (s) => esc(String(s ?? "")), FS = (window.FCS = { cs: "", open: new Set(), all: false, more: 0, ug: new Set() });
  const C = { in: "#F9A825", inT: "#BF5B00", out: "#C62828", wed: "#C2185B", rel: "#7E57C2", relT: "#5E35B1", nav: "#00264D", mut: "#546E7A", tx: "#1f2937", rcv: "#1565C0" };
  const RELN = { wed: "สามี-ภรรยา", lov: "แฟน / คู่รัก", team: "บทบาท / ทีมงาน", know: "รู้จัก / ติดต่อ", help: "ช่วยเหลือ", org: "ตำแหน่งในนิติบุคคล", deny: "ให้การว่าไม่รู้จัก" };
  /* ต้องมีบัญชีกองกลาง (DB.rel.hub) ในข้อมูลด้วย — โหมดหน่วยที่ไม่มีบัญชีนี้ (unitmode.js) ใช้หน้าบุคคลแบบเดิม */
  window.famOn = () => !!(typeof DB !== "undefined" && DB && DB.rel && (DB.rel.people || []).length && DB.accounts.some((a) => String(a.acc || "").replace(/\D/g, "").replace(/^0+/, "") === String(DB.rel.hub || "").replace(/\D/g, "").replace(/^0+/, "")));
  const full = (a) => /^\d{9,15}$/.test(String(a || "").replace(/[\s-]/g, ""));
  const wT = (t, px, b) => (window.susW ? susW(t, px, b) : String(t).length * px * 0.55), cut = (t, w, px, b) => (window.susCut ? susCut(String(t || ""), w, px, b) : String(t || ""));
  const nick = (n) => { const m = String(n || "").match(/\(([^)]{2,26})\)/); return m ? m[1].split(/\s+(?=[A-Za-z])/)[0].trim() : ""; };
  const noT = (n) => String(n || "").replace(/\s*\(.*$/, "").replace(/^(นาย|นางสาว|นาง|น\.ส\.|นพ\.)\s*/, "").trim();

  /* ---------- ข้อมูล ---------- */
  let IDX = null, DC = {};                                              // DC = ผลคำนวณรายเคส (คีย์ เคส|บัญชีที่ซ่อน)
  function idx() {                                                       // บุคคลในผัง ↔ การ์ดบุคคล ↔ เลขบัญชี
    const P = people(); if (IDX && IDX.P === P) return IDX;
    const R = DB.rel, key = (s) => nkL(s), by = new Map(); P.forEach((p, i) => [p.name, ...(p.al || [])].forEach((n) => by.has(key(n)) || by.set(key(n), i)));
    /* จับคู่การ์ดบุคคล / ภาพด้วยชื่อ + ชื่ออื่น (al) + ชื่อย่อ (s) ของคนในผัง (ผู้ใช้แจ้ง 20 ธ.ค. 69 "กดแล้วไม่ปรากฏหน้าโปรไฟล์ ภาพบางคนไม่ขึ้น") — เว็บอื่นใช้ชื่อเต็มอย่างเดียวเหมือนเดิม */
    const PO = typeof perOn === "function" && perOn(), nms = (x) => (PO ? [x.name, ...(x.al || []), x.s, nick(x.name)].filter(Boolean) : [x.name]);
    const L = R.people.map((x) => Object.assign({}, x, { pi: (() => { for (const n of nms(x)) { const k = key(n); if (k && by.has(k)) return by.get(k); } return -1; })() }, PO ? fullS(x) : null)), ID = new Map(L.map((x) => [x.id, x]));
    const phOf = (x) => { if (typeof photoOf !== "function") return null; for (const n of nms(x)) { const q = photoOf(n); if (q) return q; } return null; };
    const own = new Map(), pOf = new Map();                              // เลขบัญชี -> รหัสในผัง / ลำดับการ์ดบุคคล
    P.forEach((p, i) => { if (!p.acct) p.accs.forEach((a) => full(a.acc) && pOf.set(dg(a.acc), i)); });
    L.forEach((x) => { const p = P[x.pi]; x.accs = p ? (PO ? [...new Set([x.pi, ...nms(x).map((n) => key(n)).filter((k) => k && by.has(k)).map((k) => by.get(k))])].flatMap((i) => P[i].accs || []).filter((a, i, A) => A.findIndex((b) => dg(b.acc) === dg(a.acc)) === i) : p.accs).filter((a) => full(a.acc)) : PO && x.f !== "hub" ? DB.accounts.filter((a) => nms(x).some((n) => key(n) === key(a.name))).map((a) => ({ acc: a.acc, bank: a.bank, name: a.name })) : [];   /* ไม่มีการ์ดบุคคล = บัญชีที่มี statement ชื่อตรงกับคนในผัง */ x.img = p && p.img ? p.img.th : phOf(x) ? phOf(x).th : x.brand && typeof DB !== "undefined" && DB.brand ? DB.brand.th : null; x.accs.forEach((a) => own.set(dg(a.acc), x.id)); });
    const hi = DB.accounts.findIndex((a) => dg(a.acc) === dg(R.hub)); own.set(dg(R.hub), (L.find((x) => x.f === "hub") || {}).id);
    const t1 = DB.accounts.map((a) => DB.groups[a.g][0] === "t1"); DB.accounts.forEach((a, i) => { if (t1[i] && i !== hi) own.set(dg(a.acc), "fdn"); });   /* บัญชีที่วิเคราะห์เป็นบัญชีรับบริจาคเอง (โหมดหน่วยอื่น) = คงเป็นศูนย์กลาง */
    /* บัญชีชื่อเดียวกันทุกเลขที่พบในคู่โอน (เว็บ per ; ผู้ตรวจพบ 22 ธ.ค. 69 : ยอดระหว่างบุคคลขาดบัญชีที่ไม่มีการ์ด) : ใช้ชื่อเต็ม 2 คำขึ้นไป รวมชื่อที่ธนาคารตัดท้าย / ชื่ออังกฤษผ่าน perIdx */
    if (PO && typeof perIdx === "function") { const PX = perIdx(), nk2 = new Map(); L.forEach((x) => { if (x.f === "hub" && !x.name) return; [x.name, ...(x.al || [])].forEach((n) => { const c = noT(n); if (c.split(/\s+/).length > 1 || /บจก|บริษัท|หจก/.test(n)) { const k = key(n); if (k && !nk2.has(k)) nk2.set(k, x); } }); });
      const pm = PX.L.map((p) => nk2.get(key(p.name)) || null); DB.cps.forEach((c, i) => { if (!full(c[0])) return; const a = dg(c[0]), x = pm[PX.of[i]] || nk2.get(key(c[1])); if (!x || own.has(a)) return; own.set(a, x.id); if (!x.accs.some((b) => dg(b.acc) === a)) x.accs = x.accs.concat([{ acc: c[0], bank: c[2], name: c[1] }]); }); }
    const cpo = DB.cps.map((c) => (full(c[0]) ? own.get(dg(c[0])) || "" : "")), cpp = DB.cps.map((c) => (full(c[0]) && pOf.has(dg(c[0])) ? pOf.get(dg(c[0])) : -1));
    return (IDX = { P, L, ID, own, cpo, cpp, hi });
  }
  /* ชื่อ-นามสกุลเต็มในผัง (เว็บ per ; ผู้ใช้สั่ง 21 ธ.ค. 69 "ชื่อที่ยังขึ้นไม่เต็มบางคนในชาร์ตบุคคล") : s = ชื่อ นามสกุล (ชื่อเรียก) · s1 / s2 = 2 บรรทัดใต้รูป ; ไม่มีนามสกุล / บริษัท = ชื่อย่อเดิม */
  function fullS(x) {
    const nm = noT(String(x.name || "").replace(/\s*\([^)]*\)\s*$/, "")).trim(), W_ = nm.split(/\s+/); if (W_.length < 2 || /บจก|บริษัท|หจก|มูลนิธิ/.test(x.name)) return null;
    const a = W_[0], b = W_.slice(1).join(" "), nk_ = String(x.s || "").split(/[()]/).map((t) => noT(t.trim())).find((t) => t && t !== a && !t.startsWith(a) && t !== nm && t !== b) || "";
    return { s: `${a} ${b}${nk_ ? ` (${nk_})` : ""}`, s1: a + (nk_ ? ` (${nk_})` : ""), s2: b };
  }
  const labOf = (id) => (id === "fdn" ? "บัญชีรับบริจาค (มูลนิธิ)" : (idx().ID.get(id) || { s: id }).s);
  window.famIds = idx;
  function wins() { try { return akWith([], [], () => avScopes().filter((x) => x.cp).map((x) => ({ no: x.cp, t0: x.t0, t1: x.t1 }))); } catch (e) { return []; } }
  function data(all) {                                                   // all = ทุกเคส (หน้าตาราง / การ์ดบุคคล) ไม่ตามเคสที่เลือกในผัง
    const cs0 = all ? "" : FS.cs, X = idx(), k = cs0 + "|" + (typeof hidKey === "function" ? hidKey() : ""); if (DC[k] && DC[k].X === X) return DC[k];
    if (typeof mirInit === "function") mirInit();
    const L = (DB.lineacts || []).find((x) => dg(x.acc) === dg(DB.rel.hub)) || { acts: [], camps: [] }, CT = new Map((L.camps || []).map((c) => [String(c.no), c]));
    const W = cs0 ? wins().find((w) => String(w.no) === cs0) : null, inW = (t) => !W || (t >= W.t0 && t <= W.t1);
    const lm = new Map(); L.acts.forEach((a) => { if (!a[7]) return; const q = a[0] + "|" + (+a[1]).toFixed(2); (lm.get(q) || lm.set(q, []).get(q)).push(a); });
    const cs = new Map(), oth = [], rc = new Map(), non = new Map(), PX = perIdx();
    DB.tx.forEach((r, i) => { if (r[0] !== X.hi) return;
      if (IN_K.includes(r[2])) { const q = lm.get(r[1] + "|" + (+r[3]).toFixed(2)), a = q && q.length ? q.shift() : null;
        if (!a) { if (inW(r[1])) oth.push(i); return; } const no = String(a[2]); if (cs0 && no !== cs0) return;
        const c = cs.get(no) || { no, t: (DB.rel.cases || {})[no] || (CT.get(no) || {}).title || "", title: (CT.get(no) || {}).title || "", v: 0, is: [], D: new Map(), ln: new Map() }; cs.set(no, c);
        c.v += r[3]; c.is.push(i); c.ln.set(i, a); const pi = X.cpp[r[4]], dk = pi >= 0 ? "p" + pi : "u" + PX.of[r[4]], d = c.D.get(dk) || { k: dk, pi, n: 0, v: 0, is: [], nm: DB.cps[r[4]][1] || DB.cps[r[4]][0] }; c.D.set(dk, d); d.n++; d.v += r[3]; d.is.push(i);
        const id = X.cpo[r[4]]; d.s = id && X.ID.get(id) ? X.ID.get(id).s : pi >= 0 ? nick(X.P[pi].name) || noT(X.P[pi].name) : noT(d.nm); return; }
      if (!inW(r[1])) return; const kd = typeof avLK === "function" ? avLK(i) : "L";
      if (kd !== "L") { const o = non.get(kd) || { v: 0, is: [] }; o.v += r[3]; o.is.push(i); non.set(kd, o); return; }
      const id = X.cpo[r[4]], key = id && id !== "fdn" ? "i" + id : "u" + PX.of[r[4]], g = rc.get(key) || { key, id: id || "", v: 0, is: [], cis: new Set() }; rc.set(key, g); g.v += r[3]; g.is.push(i); g.cis.add(r[4]); });
    const FL = new Map(), hs = (ai) => (typeof hidSkip === "function" ? hidSkip(ai) : false);
    DB.tx.forEach((r, i) => { if (hs(r[0]) || !inW(r[1])) return; const me = X.own.get(dg(DB.accounts[r[0]].acc)), cp = X.cpo[r[4]]; if (!me || !cp || me === cp) return; const inn = IN_K.includes(r[2]);
      if (inn && MIRO && MIRO[i] >= 0 && !hs(DB.tx[MIRO[i]][0])) return;   // เห็นจาก statement ทั้ง 2 ฝั่ง = นับแถวโอนออกแถวเดียว
      const fk = inn ? cp + ">" + me : me + ">" + cp, f = FL.get(fk) || { v: 0, n: 0, is: [] }; f.v += r[3]; f.n += r[5] || 1; f.is.push(i); FL.set(fk, f); });
    const sv = (a) => a.reduce((t, i) => t + DB.tx[i][3], 0), CS = [...cs.values()].sort((a, b) => b.v - a.v); CS.forEach((c) => (c.DL = [...c.D.values()].sort((a, b) => b.v - a.v)));
    return (DC[k] = { k, X, W, CS, CT, oth, othV: sv(oth), RC: [...rc.values()].sort((a, b) => b.v - a.v), non, FL, actN: CS.reduce((t, c) => t + c.is.length, 0), actV: CS.reduce((t, c) => t + c.v, 0) });
  }
  window.famData = data; window.famCase = (v) => { if (v == null) return FS.cs || ""; FS.cs = String(v); FS.more = 0; return FS.cs; };   // เคสที่เลือกในผังบุคคล (pglink.js)
  function theme() { if (typeof pcOn !== "function" || !pcOn()) return; const c = accCol(idx().hi); Object.assign(C, { in: PC_YELD, inT: "#80651C", out: pcDeep(c), hubF: pcTint(c, 0.82), wed: "#B9708F", rel: "#9A8BBE", relT: "#6A5C97" }); }

  /* ---------- ชิ้นส่วน SVG ---------- */
  const T = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}"${o.a ? ` text-anchor="${o.a}"` : ""} font-size="${o.s || 12}"${o.b ? ' font-weight="700"' : ""} fill="${o.c || C.tx}"${o.h ? ' stroke="#fff" stroke-width="3.5" paint-order="stroke"' : ""}>${E(t)}</text>`; };
  const frame = (x, y, w, h, t, sub, fill, st, tc) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${st}" stroke-width="1.4" stroke-dasharray="6 4"/>${T(x + 14, y + 22, t, { s: 13.5, b: 1, c: tc })}${sub ? T(x + 14 + wT(t, 13.5, 1) + 10, y + 22, sub, { s: 11, c: C.mut }) : ""}`;
  const dbl = (x1, y1, x2, y2) => { const v = Math.abs(x1 - x2) < 1, d = 3; return `<path d="M${x1 + (v ? -d : 0)},${y1 + (v ? 0 : -d)} L${x2 + (v ? -d : 0)},${y2 + (v ? 0 : -d)} M${x1 + (v ? d : 0)},${y1 + (v ? 0 : d)} L${x2 + (v ? d : 0)},${y2 + (v ? 0 : d)}" stroke="${C.wed}" stroke-width="2" fill="none"/>`; };
  const dash = (d) => `<path d="${d}" stroke="${C.rel}" stroke-width="1.8" stroke-dasharray="6 4" fill="none"/>`;
  const lw = (v, mx) => Math.max(1.6, Math.min(9, 1.6 + 7.4 * Math.sqrt(v / Math.max(1, mx))));
  const curve = (x1, y1, x2, y2, w, c) => { const m = (x1 + x2) / 2, e = x2 - 9; return `<path d="M${x1},${y1} C${m},${y1} ${m},${y2} ${e},${y2}" stroke="${c}" stroke-width="${w.toFixed(1)}" fill="none" opacity=".8"/><path d="M${x2},${y2} l-11,-6 v12 z" fill="${c}"/>`; };
  /* เส้นเหลือง = เงินไปถึงการช่วยเหลือ (helpmk.js) : hpF = จ่ายให้ผู้ดูแล / โรงพยาบาล ฯลฯ · hpV = บัญชีที่วิเคราะห์ → คนที่ส่งต่อ */
  const HPJ = typeof hpTx === "function", hpF = (f) => (HPJ && f ? hpSt(f.is) : { st: "" }), hpV = (p) => HPJ && hpOn() && p.accs.some((a) => DB.recon.help.via.some((v) => dg(v) === dg(a.acc))), hpC = (x1, y1, x2, y2) => { const m = (x1 + x2) / 2; return `<path d="M${x1},${y1} C${m},${y1} ${m},${y2} ${x2 - 12},${y2}" stroke="${HP_Y}" stroke-width="2.6" fill="none" pointer-events="none"/>`; };
  const pill = (x, y, t, c, o) => { o = o || {}; const w = wT(t, 11, 1) + 16, x0 = o.a === "m" ? x - w / 2 : x; return `<g${o.at ? ` ${o.at} class="fck"` : ""}><rect x="${x0}" y="${y}" width="${w}" height="18" rx="9" fill="${o.f || "#fff"}" stroke="${c}" stroke-width="1.2"/><text x="${x0 + w / 2}" y="${y + 13}" text-anchor="middle" font-size="11" font-weight="700" fill="${o.t || c}">${E(t)}</text></g>`; };
  const pcP = (x) => (typeof pcColN === "function" && pcColN(x.name || x.s, "")) || "";      // สีประจำตัว (percol.js)
  const av = (x, cx, cy, r, ring, rw) => ((ring = pcP(x) || ring), (rw = pcP(x) ? Math.max(3.5, rw || 0) : rw), window.susAv ? susAv(cx, cy, r, x.img, "pe", ring, rw || 2) : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#DFE5EC" stroke="${ring}" stroke-width="2"/>`);
  const acLab = (a) => `${a.bank || ""} ${typeof fa === "function" ? fa(a.acc) : a.acc}`.trim(), cpLab = (ci) => { const c = DB.cps[ci]; return `${c[2] || ""} ${/x/i.test(c[0]) ? String(c[0]).replace(/-\d+$/, "") : typeof fa === "function" ? fa(c[0]) : c[0]}`.trim(); };
  const nC = (v, n) => `${M(v)} · ${fmt0(n)} ครั้ง`;
  const has = (S, id) => S.get(id);
  function person(x, cx, cy, r, w, D, o) {                               // วงกลม + ชื่อ + บทบาท + ป้ายเงินกับบัญชีที่วิเคราะห์ (ใต้ชื่อ)
    o = o || {}; const hub = DB.rel && idx().L.find((y) => y.f === "hub").id, fi = D.FL.get(x.id + ">" + hub), fo = D.FL.get(hub + ">" + x.id); let y = cy + r + 18, s = `<g class="fck" data-fp="${x.id}">${av(x, cx, cy, r, o.ring || C.nav, o.rw)}${T(cx, y, cut(x.s1 || x.s, w, 12.5, 1), { a: "middle", s: 12.5, b: 1 })}${x.s2 ? T(cx, (y += 15), cut(x.s2, w, 12.5, 1), { a: "middle", s: 12.5, b: 1 }) : ""}`;
    y += 15; s += T(cx, y, cut(x.r, w, 11), { a: "middle", s: 11, c: C.mut }) + "</g>"; y += 6;
    if (fi && !o.nop) { s += pill(cx, y, "→ " + nC(fi.v, fi.n), C.inT, { a: "m", f: "#FFF8E1", at: `data-ff="${x.id}>${hub}"` }); y += 21; }
    if (fo && !o.nop) { s += pill(cx, y, "← " + nC(fo.v, fo.n), C.out, { a: "m", f: "#FFEBEE", at: `data-ff="${hub}>${x.id}"` }); y += 21; }
    return { s, y };
  }
  function caseBox(c, x, y, w, D) {                                      // กล่องเคส : หัว + ผู้บริจาค 3 อันดับแรก / ครบทุกราย
    const op = FS.open.has(c.no) || !!FS.cs, n = op ? c.DL.length : Math.min(typeof perOn === "function" && perOn() ? 0 : 3, c.DL.length), rest = c.DL.length - n, h = 42 + n * 17 + (rest > 0 || (op && !FS.cs && c.DL.length > 3) ? 19 : 4);
    let s = `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#fff" stroke="${C.in}" stroke-width="1.7" class="fck" data-fcase="${E(c.no)}"><title>${E(`ครั้งที่ ${c.no} ${c.title}`)}</title></rect><g pointer-events="none">${T(x + 11, y + 18, cut(`เคส ${c.no} ${c.t}`, w - 78, 12.5, 1), { s: 12.5, b: 1 })}${T(x + 11, y + 34, `${fmt0(c.is.length)} กรรม · ${M(c.v)}`, { s: 11.5, b: 1, c: C.inT })}</g>${pill(x + w - 60, y + 7, "รายการ", C.mut, { at: `data-fcl="${E(c.no)}"`, f: "#F7F9FB" })}`;
    c.DL.slice(0, n).forEach((d, i) => { const yy = y + 52 + i * 17, v = M(d.v) + (d.n > 1 ? ` ×${d.n}` : ""), vw = wT(v, 11.5, 1); s += `<g class="fck" data-fd="${E(c.no)}|${d.k}"><title>${E(d.nm + " — " + cpLab(DB.tx[d.is[0]][4]))}</title><rect x="${x + 6}" y="${yy - 12}" width="${w - 12}" height="16" fill="transparent"/>${T(x + 13, yy, "• " + cut(d.s, w - 34 - vw, 11.5), { s: 11.5, c: "#37474F" })}${T(x + w - 11, yy, v, { s: 11.5, b: 1, a: "end", c: "#37474F" })}</g>`; });
    if (rest > 0 || (op && !FS.cs && c.DL.length > 3)) s += `<g class="fck" data-fcase="${E(c.no)}"><rect x="${x + 6}" y="${y + h - 20}" width="${w - 12}" height="16" fill="transparent"/>${T(x + 13, y + h - 7, rest > 0 ? `▾ ${n ? "อีก" : "ผู้บริจาค"} ${fmt0(rest)} ราย` : "▴ ย่อ", { s: 11, b: 1, c: C.rcv })}</g>`;
    return { s: s + "</g>", h };
  }
  const row2 = (x, y, w, h, t1, t2, v, st, at, o) => { o = o || {}; const vw = v ? wT(v, 12, 1) + 10 : 0, x0 = x, w0 = w, av_ = o.img && window.susAv ? susAv(x + 25, y + h / 2, 16, o.img, "pe", st, 2) : ""; if (av_) { x += 36; w -= 36; } return `<g class="${at ? "fck" : ""}" ${at || ""}><rect x="${x0}" y="${y}" width="${w0}" height="${h}" rx="9" fill="${o.f || "#fff"}" stroke="${st}" stroke-width="1.6"/>${av_}${T(x + 11, y + (t2 ? 18 : h / 2 + 4), cut(t1, w - 22 - (t2 ? 0 : vw), 12.5, 1), { s: 12.5, b: 1 })}${t2 ? T(x + 11, y + 35, cut(t2, w - 22 - vw, 11), { s: 11, c: C.mut }) : ""}${v ? T(x + w - 11, y + (t2 ? 35 : h / 2 + 4), v, { a: "end", s: 12, b: 1, c: o.c || C.out }) : ""}</g>`; };
  const nonL = { pub: "บริจาค / สาธารณกุศล", fee: "ค่าธรรมเนียม / ดอกเบี้ย", cash: "ถอนเงินสด", nc: typeof SMP !== "undefined" && SMP ? "รายการไม่มีเลขบัญชี (บัตร / QR ฯลฯ)" : "ไม่ระบุคู่โอน" };
  function left(D, x, y0, w) {                                           // กล่องเคส + เงินเข้าอื่น -> {s, y, L: [[y กลาง, ยอด, ชนิด]]}
    let y = y0, s = "", L = []; const top = FS.all || FS.cs ? D.CS : D.CS.slice(0, 4), ot = D.CS.slice(top.length);
    top.forEach((c) => { const b = caseBox(c, x, y, w, D); s += b.s; L.push([y + Math.min(b.h / 2, 30), c.v, "c"]); y += b.h + 9; });
    if (ot.length) { const v = ot.reduce((t, c) => t + c.v, 0), n = ot.reduce((t, c) => t + c.is.length, 0); s += row2(x, y, w, 44, `เคสอื่น ${fmt0(ot.length)} เรื่อง · ${fmt0(n)} กรรม`, "กดเพื่อดูทุกเคส", M(v), C.in, 'data-fall="1"', { c: C.inT }); L.push([y + 22, v, "c"]); y += 53; }
    else if (FS.all && !FS.cs && D.CS.length > 4) { s += `<g class="fck" data-fall="0">${T(x + 11, y + 12, "▴ ย่อเหลือ 4 เคสแรก", { s: 11.5, b: 1, c: C.rcv })}</g>`; y += 22; }
    if (D.oth.length) { s += row2(x, y, w, 44, NL() ? "เงินเข้าตาม statement" : "เงินเข้าอื่น (ไม่พบในข้อมูลไลน์)", NL() ? `${fmt0(D.oth.length)} รายการ · เงินบริจาครวมเป็นยอดรายเดือน` : `${fmt0(D.oth.length)} ครั้ง · แยกที่มาไม่ได้`, M(D.othV), "#90A4AE", 'data-foth="1"', { c: "#455A64", f: "#F7F9FB" }); L.push([y + 22, D.othV, "o"]); y += 53; }
    return { s, y, L };
  }
  /* ---------- ผู้รับเงินแยกเป็นกลุ่มย่อยตามการใช้เงิน (ผู้ใช้สั่ง 21 ธ.ค. 69 "ปรับในหน้าชาร์ตผังบุคคลด้วย ให้แสดงเป็นประเภทย่อย ๆ เช่น กลุ่มซื้อขายเหรียญคริปโต") ; ประเภทมาจาก usekind.js useTx ----------
     1 กล่อง = 1 ประเภท : สัญลักษณ์ + จำนวนราย + ยอดรวม + ผู้รับยอดมากสุด 3 ราย ; กดบรรทัดชื่อ = รายการของรายนั้น · กดยอด = ทุกรายการของกลุ่ม · อีก n ราย = ขยาย */
  /* กล่องช่วยเหลือในผังนี้ไม่รวมที่จ่ายเข้าบัญชีของคนที่มีรูปในผังแล้ว : บอกยอดทุกผู้รับกำกับให้ตรงกับผังแยกตามการใช้เงิน */
  const hpAll = (v, k) => { try { const d = caseRpt.useD(idx().hi, 1), a = d.amt(d.own.filter((x) => x.k === (k || "help"))); return a - v > 0.005 ? ` · ทุกผู้รับ ${M(Math.round(a * 100) / 100)}` : ""; } catch (e) { return ""; } };
  const ugOn = () => typeof perOn === "function" && perOn() && !!window.useMix && !!(DB.use && DB.use.cpk);
  const UGF = ["grp", "per", "co", "qr", "unk"];                                  // กลุ่มที่ไม่บอกประเภทเฉพาะ = เรียงท้าย
  function ugMake(is, own) {                                             // รายการ -> [{k, lab, v, is, L: [{key, nm, v, is, ci}], P: ผู้จ่าย}]
    const PX = perIdx(), G = new Map();
    is.forEach((i) => { const u = useTx(i); if (!u) return; const r = DB.tx[i]; let g = G.get(u.k); if (!g) G.set(u.k, (g = { k: u.k, lab: useLab(u.k), v: 0, is: [], M: new Map(), P: new Map() })); g.v += r[3]; g.is.push(i);
      const nm = r[4] == null ? "" : DB.cps[r[4]][1] || DB.cps[r[4]][0], q = r[4] == null ? "-" : u.k === "unk" || u.k === "cash" ? "n" + nm : PX.of[r[4]] >= 0 ? "u" + PX.of[r[4]] : "c" + r[4], z = g.M.get(q) || { key: q, nm, v: 0, is: [], ci: r[4] }; g.M.set(q, z); z.v += r[3]; z.is.push(i);
      if (own) { const id = own(i); if (id) g.P.set(id, (g.P.get(id) || 0) + r[3]); } });
    const A = [...G.values()]; A.forEach((g) => (g.L = [...g.M.values()].sort((a, b) => b.v - a.v))); return A.sort((a, b) => UGF.includes(a.k) - UGF.includes(b.k) || b.v - a.v);
  }
  function ugBox(g, x, y, w, sc) {                                       // sc = h ผู้รับจากบัญชีที่วิเคราะห์ / a ทุกคนในผัง
    const one = g.L.length === 1, id = sc + ":" + g.k, op = FS.ug.has(id), n = one ? 0 : op ? g.L.length : g.L.length <= 4 ? g.L.length : 3, rest = one ? 0 : g.L.length - n, col = useCol0(g.k), py = g.P.size ? 18 : 0, foot = rest > 0 || (op && g.L.length > 4) ? 20 : 0, h = 44 + (n ? n * 21 + 4 : 0) + py + foot, v = M(g.v);
    let s = `<g data-ug="${E(g.k)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="${col}" stroke-width="1.7"/><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="40" rx="9" fill="${typeof pcTint === "function" ? pcTint(col, 0.86) : "#F4F6F8"}"/>${useIcoSvg(g.k, x + 23, y + 21, 16)}${T(x + 43, y + 18, cut(g.lab, w - 60 - wT(v, 13, 1), 13, 1), { s: 13, b: 1 })}${T(x + 43, y + 34, one ? cut(`${g.L[0].nm === g.lab ? "" : (noT(g.L[0].nm) || g.L[0].nm) + " · "}${fmt0(g.is.length)} ครั้ง`, w - 56, 11) : cut(`${fmt0(g.L.length)} ราย · ${fmt0(g.is.length)} ครั้ง${/^(help|coin)$/.test(g.k) && sc === "h" && !FS.cs ? hpAll(g.v, g.k) : ""}`, w - 56, 11), { s: 11, c: C.mut })}<g class="fck" data-fug="${E(id)}|"><title>ดูทุกรายการของกลุ่มนี้</title><rect x="${x + w - 18 - wT(v, 13, 1)}" y="${y + 3}" width="${wT(v, 13, 1) + 14}" height="24" fill="transparent"/>${T(x + w - 11, y + 18, v, { a: "end", s: 13, b: 1, c: typeof pcInk === "function" ? pcInk(col) : col })}</g>`;
    g.L.slice(0, n).forEach((z, i) => { const yy = y + 58 + i * 21, a = `${M(z.v)}${z.is.length > 1 ? ` ×${fmt0(z.is.length)}` : ""}`, aw = wT(a, 11.5, 1), th = z.ci != null && window.susImg && !["qr", "unk"].includes(g.k) ? susImg(DB.cps[z.ci][0], z.nm) : ""; s += `<g class="fck" data-fug="${E(id)}|${E(z.key)}"><title>${E(`${z.nm} — ${z.ci != null ? cpLab(z.ci) : ""}`)}</title><rect x="${x + 5}" y="${yy - 15}" width="${w - 10}" height="20" fill="transparent"/>${th && window.susAv ? susAv(x + 20, yy - 4, 9.5, th, "per", col, 1.2) : `<circle cx="${x + 20}" cy="${yy - 4}" r="2.6" fill="${col}"/>`}${T(x + 34, yy, cut(noT(z.nm) || z.nm || "ไม่ระบุผู้รับ", w - 52 - aw, 11.5), { s: 11.5, c: "#37474F" })}${T(x + w - 11, yy, a, { s: 11.5, b: 1, a: "end", c: "#37474F" })}</g>`; });
    let yy = y + 44 + (n ? n * 21 + 2 : 0);
    if (py) { const t = [...g.P].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([i, q]) => `${labOf(i).split(" ")[0]} ${M(q)}`).join(" · "); s += T(x + 13, yy + 12, cut("จ่ายจาก " + t, w - 24, 10.5), { s: 10.5, c: C.mut }); yy += py; }
    if (foot) s += `<g class="fck" data-fugo="${E(id)}"><rect x="${x + 6}" y="${yy}" width="${w - 12}" height="18" fill="transparent"/>${T(x + 13, yy + 13, rest > 0 ? `▾ อีก ${fmt0(rest)} ราย` : "▴ ย่อ", { s: 11, b: 1, c: C.rcv })}</g>`;
    return { s: s + "</g>", h };
  }
  const useCol0 = (k) => (window.useColr ? useColr(k) : "#546E7A");
  /* รายการของทุกคนในผัง (บัญชีกลาง ทีมงาน ผู้รับ) ที่จ่ายออกนอกกลุ่ม : ไม่รวมโอนกันเองระหว่างคนในผัง */
  function ugAll(D) {
    if (D._ug) return D._ug; const X = D.X, ok = new Map(X.L.filter((p) => ["hub", "top", "team", "mid", "rcv", "rcv2"].includes(p.f)).map((p) => [p.id, p])), is = [], who = DB.accounts.map((a) => X.own.get(dg(a.acc)) || ""), hs = (ai) => (typeof hidSkip === "function" ? hidSkip(ai) : false), W = D.W;
    DB.tx.forEach((r, i) => { if (IN_K.includes(r[2]) || !ok.has(who[r[0]]) || hs(r[0]) || (W && (r[1] < W.t0 || r[1] > W.t1)) || ok.has(X.cpo[r[4]])) return; is.push(i); });
    const A = ugMake(is, (i) => who[DB.tx[i][0]]).filter((g) => g.k !== "swap"), pr = (g) => (["help", ...((DB.use.items || []).map((z) => z.k))].includes(g.k) ? 1 : 0);   /* กลุ่มที่ตรวจในคดี (ช่วยเหลือ เหรียญคริปโต รถ ทำบุญ ฯลฯ) ขึ้นก่อน */ A.sort((a, b) => pr(b) - pr(a) || UGF.includes(a.k) - UGF.includes(b.k) || b.v - a.v); return (D._ug = A);
  }
  function ugStrip(D, x, y0, w) {                                        // แถวล่าง : เงินของคนในผังทุกคนไปที่ใด แยกตามประเภท
    const A = ugAll(D); if (!A.length) return { s: "", y: y0 }; const op = FS.ugs, B = op ? A : A.slice(0, w < 700 ? 4 : 8), nc = Math.max(1, Math.floor((w - 12) / 300)), gw = (w - 20 - (nc - 1) * 10) / nc, Y = Array(nc).fill(y0 + 34); let g = "";
    B.forEach((u) => { const c = Y.indexOf(Math.min(...Y)), b = ugBox(u, x + 10 + c * (gw + 10), Y[c], gw, "a"); g += b.s; Y[c] += b.h + 10; }); let y = Math.max(...Y);
    if (A.length > B.length || op) { g += `<g class="fck" data-fugs="${op ? 0 : 1}"><rect x="${x + 8}" y="${y - 4}" width="${w - 16}" height="22" fill="transparent"/>${T(x + 14, y + 10, op ? "▴ ย่อเหลือประเภทหลัก" : `▾ แสดงอีก ${fmt0(A.length - B.length)} ประเภท : ${cut(A.slice(B.length).map((u) => u.lab).join(" · "), w - 210, 12, 1)}`, { s: 12, b: 1, c: C.rcv })}</g>`; y += 24; }
    return { s: frame(x, y0, w, y - y0, "นำเงินไปใช้ประเภทใด", w < 700 ? "" : "รวมทุกบัญชีของคนในผัง ไม่รวมโอนกันเอง · จัดจากชื่อผู้รับและทะเบียน ต้องยืนยันด้วยเอกสาร", "#F8FAFC", "#90A4AE", "#00264D") + g, y: y + 8 };
  }
  function rcvBoxes(D, x, y0, w) {                                       // ผู้รับเป็นกล่อง (บุคคลที่มีวงกลมในกรอบนี้ไม่ซ้ำ)
    const X = D.X, circ = new Set(X.L.filter((p) => p.f === "rcv" || (typeof perOn === "function" && perOn() && ["rcv2", "sus", "vic", "wit", "sst"].includes(p.f))).map((p) => "i" + p.id)),   /* เว็บที่เปิด perOn : คนที่มีวงกลมในคอลัมน์ขวา / กรอบล่างแล้ว ไม่ซ้ำเป็นกล่อง — ยอดกับบัญชีที่วิเคราะห์แสดงเป็นป้ายใต้วงกลม (20 ธ.ค. 69) */ R = D.RC.filter((g) => !circ.has(g.key)), N = 6 + FS.more, hz = (g) => typeof hpSt === "function" && hpSt(g.is).st, show = R.filter((g, i) => i < N || hz(g)), ot = R.filter((g, i) => i >= N && !hz(g)); let y = y0, s = "", L = [];
    if (ugOn()) {                                                          // แยกกลุ่มย่อยตามการใช้เงิน : ยอดรวมทุกกลุ่ม = ยอดผู้รับทุกรายของแบบเดิม
      ugMake(R.flatMap((g) => g.is)).forEach((g) => { const b = ugBox(g, x, y, w, "h"); s += b.s; L.push([y + 21, g.v, "L"]); y += b.h + 9; });
      if (D.non.size) { const nis = [...D.non.values()].flatMap((o) => o.is), v = nis.reduce((t, i) => t + DB.tx[i][3], 0), A = useMix(nis), h = 30 + A.length * 21; s += `<g class="fck" data-fnon="1"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#FAFAFA" stroke="#B0BEC5" stroke-width="1.5"/>${T(x + 11, y + 18, "ไม่นับเป็นเงินเข้าบัญชีบุคคล", { s: 12, b: 1, c: "#455A64" })}${T(x + w - 11, y + 18, M(v), { a: "end", s: 12, b: 1, c: "#455A64" })}${A.map((u, i) => useMk(x + 20, y + 35 + i * 21, 8.5, u) + T(x + 34, y + 39 + i * 21, cut(useLab(u.k), w - 160, 11.5), { s: 11.5, c: "#37474F" }) + T(x + w - 11, y + 39 + i * 21, `${M(u.v)} ×${fmt0(u.n)}`, { a: "end", s: 11.5, b: 1, c: "#37474F" })).join("")}</g>`; L.push([y + 18, v, "n"]); y += h + 8; }
      return { s, y, L };
    }
    show.forEach((g) => { const p = g.id && X.ID.get(g.id), cis = [...g.cis], nm = DB.cps[cis[0]][1] || DB.cps[cis[0]][0]; s += row2(x, y, w, 46, p && cut(nm, 999) ? `${noT(nm) === noT(p.name) ? p.s + " (บัญชีของตนเอง)" : nm + " · " + p.s}` : nm, cis.length > 1 ? `${fmt0(cis.length)} บัญชี` : cpLab(cis[0]), nC(g.v, g.is.length), (typeof pcOn === "function" && pcOn() && cpCol(cis[0])) || (p ? C.rel : "#5C6BC0"), `data-fr="${E(g.key)}"`, typeof pcOn === "function" && pcOn() ? { f: pcTint(cpCol(cis[0]), 0.84), c: pcInk(cpCol(cis[0])), img: (typeof photoOf === "function" && (photoOf(nm) || {}).th) || "" } : null); L.push([y + 23, g.v, "L"]); y += 54; });
    if (ot.length) { const v = ot.reduce((t, g) => t + g.v, 0), n = ot.reduce((t, g) => t + g.is.length, 0); s += row2(x, y, w, 46, `ผู้รับรายอื่น ${fmt0(ot.length)} ราย`, "▾ แสดงเพิ่ม 10", nC(v, n), "#78909C", 'data-fmore="10"', { f: "#F7F9FB" }); L.push([y + 23, v, "L"]); y += 54; }
    if (FS.more) { s += `<g class="fck" data-fmore="0">${T(x + 11, y + 10, "▴ ย่อเหลือ 6 รายแรก", { s: 11.5, b: 1, c: C.rcv })}</g>`; y += 20; }
    if (D.non.size) { const v = [...D.non.values()].reduce((t, o) => t + o.v, 0), n = [...D.non.values()].reduce((t, o) => t + o.is.length, 0); s += row2(x, y, w, 46, [...D.non.keys()].map((k) => nonL[k] || k).join(" · "), "ไม่นับเป็นเงินเข้าบัญชีบุคคล", nC(v, n), "#B0BEC5", 'data-fnon="1"', { c: "#455A64", f: "#FAFAFA" }); L.push([y + 23, v, "n"]); y += 54; }
    return { s, y, L };
  }
  const relOf = (a, b) => (DB.rel.rel || []).findIndex((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a));
  const hitL = (x, y, w, h, i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" class="fck" data-frel="${i}"><title>${E(relT(i))}</title></rect>`;
  const relT = (i) => { const r = DB.rel.rel[i]; return r ? `${labOf(r.a)} – ${labOf(r.b)} : ${r.l} (ที่มา: ${r.src || "-"})` : ""; };

  /* บุคคลในบัญชีพยานที่ยังไม่มีตำแหน่งในเส้นเงิน (f = vic ผู้เสียหาย / ผู้บริจาค · wit พยานอื่น) : แถวล่างของผัง กดดูการ์ดได้ (ผู้ใช้สั่ง 20 ธ.ค. 69) */
  function witStrip(X, x, y0, w, D) {
    const G = [["sus", "บุคคลต้องสงสัย", "#FDECEA", "#C62828", "#B71C1C"], ["vic", "ผู้เสียหาย / ผู้บริจาค (บัญชีพยาน)", "#FFF8E1", C.in, C.inT], ["wit", "พยานอื่น (บัญชีพยาน)", "#F1F5F9", "#90A4AE", "#455A64"], ["sst", "มี statement / อยู่ในชีต — ยังไม่ระบุบทบาท", "#F7F9FB", "#B0BEC5", "#546E7A"]].map((k) => [k, X.L.filter((p) => p.f === k[0])]).filter(([, a]) => a.length);
    let s = "", g = "", y = y0; const cw = w < 700 ? (w - 16) / 2 : 168, n = Math.max(1, Math.floor((w - 16) / cw));
    const fold = typeof perOn === "function" && perOn() && !FS.ws ? G.filter(([k]) => k[0] !== "sus") : [];   /* ข้อ E3 : กลุ่มพยาน / ผู้เสียหาย / ยังไม่ระบุบทบาท พับไว้ กดเพื่อดู */
    if (fold.length) G.splice(0, G.length, ...G.filter(([k]) => k[0] === "sus"));
    G.forEach(([[, t, fl, st, tc], a]) => { let yy = y + 40, mb = yy; a.forEach((p, i) => { const c = i % n, px = x + 8 + cw * c + cw / 2; if (i && !c) yy = mb + 10; if (c) { const ri = relOf(a[i - 1].id, p.id); if (ri >= 0) { const q0 = DB.rel.rel[ri], x0 = px - cw + 20, x1 = px - 20; g += dash(`M${x0},${yy + 18} H${x1}`) + T((x0 + x1) / 2, yy + 12, (typeof perOn === "function" && perOn() ? cut(q0.l, x1 - x0 - 4, 10, 1) : String(q0.l).slice(0, 20)), { a: "middle", s: 10, b: 1, c: C.relT, h: 1 }) + hitL(x0, yy + 4, x1 - x0, 22, ri); } } const q = person(p, px, yy + 18, 17, cw - 10, D, { nop: typeof perOn === "function" && perOn() ? 0 : p.f !== "sus", ring: p.f === "sus" ? "#C62828" : null }); g += q.s; mb = Math.max(mb, q.y); }); s += frame(x, y, w, mb - y + 10, t, "บทบาทต้องยืนยันจากการสอบสวน", fl, st, tc); y = mb + 18; });
    if (fold.length) { s += row2(x, y, w, 40, fold.map(([k, a]) => `${k[1].split(" (")[0].split(" — ")[0]} ${fmt0(a.length)} คน`).join(" · "), "", "▾ แสดง", "#90A4AE", 'data-fws="1"', { f: "#F7F9FB" }); y += 50; }
    else if (typeof perOn === "function" && perOn() && FS.ws) { g += `<g class="fck" data-fws="0">${T(x + 11, y + 4, "▴ พับกลุ่มพยาน / ผู้เสียหาย", { s: 11.5, b: 1, c: C.rcv })}</g>`; y += 18; }
    return { s: s + g, y };
  }

  function desk(D) {                                                     // จอกว้าง : กรอบทีมงานบน · เคสซ้าย · ผู้รับขวา
    const X = D.X, W = 1280, HX = 540, RX = 990, R2 = 1190, team0 = X.L.filter((p) => p.f === "team"), top = X.L.find((p) => p.f === "top"), mid = X.L.filter((p) => p.f === "mid"), rcv = X.L.filter((p) => p.f === "rcv"), r2 = X.L.filter((p) => p.f === "rcv2"), hub = X.L.find((p) => p.f === "hub");
    /* คนที่ผูกกับช่องผู้รับต้องอยู่ขวาสุดคนเดียว คนที่ต่อท้ายย้ายไปต้นแถว : เดิมวางซ้อนจุดเดียวกัน ช่องชื่อกว้าง 0 ทุกชื่อจึงกลายเป็น … (ผู้ใช้แจ้ง 22 ธ.ค. 69) */
    const jr = team0.findIndex((p) => !mid.some((m) => relOf(p.id, m.id) >= 0) && rcv.some((m) => relOf(p.id, m.id) >= 0)), team = jr >= 0 && jr < team0.length - 1 ? team0.slice(jr + 1).concat(team0.slice(0, jr + 1)) : team0;
    const anc = new Map(); team.forEach((p, i) => { if (mid.some((m) => relOf(p.id, m.id) >= 0)) anc.set(i, HX); else if (i === team.length - 1 && rcv.some((m) => relOf(p.id, m.id) >= 0)) anc.set(i, RX); });
    const xs = []; { const A = [...anc.keys()].sort((a, b) => a - b); let pi = -1, px = 0; [...A, team.length].forEach((k) => { const ex = k < team.length ? anc.get(k) : RX, n = k - pi; for (let i = pi + 1; i < k; i++) xs[i] = pi < 0 ? 84 + ((ex - 84) / Math.max(1, k)) * i : px + ((ex - px) / n) * (i - pi); if (k < team.length) xs[k] = ex; pi = k; px = ex; }); }
    let g = "", ln = "", yB = 0; const cy = 146, bus = typeof perOn === "function" && perOn() ? 98 : 108, tw = Math.max(64, Math.min(138, ...xs.slice(1).map((x, i) => x - xs[i] - 6)));   // ทีมงานหลายคน = ช่องชื่อแคบลง ไม่ทับกัน
    team.forEach((p, i) => { const q = person(p, xs[i], cy, 23, tw, D); g += q.s; p._y = q.y; yB = Math.max(yB, q.y); const ri = top ? relOf(top.id, p.id) : -1; if (ri >= 0) { ln += dash(`M${xs[i]},${bus} V${cy - 25}`) + hitL(xs[i] - 8, bus, 16, cy - 25 - bus, ri); } });
    for (let i = 1; i < team.length; i++) { const ri = relOf(team[i - 1].id, team[i].id); if (ri < 0) continue; const wd = DB.rel.rel[ri].t === "wed"; ln += wd ? dbl(xs[i - 1] + 26, cy, xs[i] - 26, cy) : dash(`M${xs[i - 1] + 26},${cy} H${xs[i] - 26}`); { const p_ = typeof perOn === "function" && perOn(); ln += T((xs[i - 1] + xs[i]) / 2, p_ ? cy - 27 : cy - 8, p_ ? cut(DB.rel.rel[ri].l, xs[i] - xs[i - 1] - 4, 11, 1) : DB.rel.rel[ri].l, { a: "middle", s: 11, b: 1, c: wd ? C.wed : C.relT, h: 1 }) + hitL(xs[i - 1] + 26, cy - 18, xs[i] - xs[i - 1] - 52, 26, ri); } }
    const FT = yB + 12; let s = frame(10, 8, W - 20, FT - 8, "คนของมูลนิธิ / ทีมงาน", "ตามข่าว · คำให้การ — บทบาทต้องยืนยันจากการสอบสวน", "#F6F0FA", "#9575CD", C.relT);
    if (top) { const f = D.FL.get(top.id + ">" + hub.id); ln += dash(`M${HX},88 V${bus} M${Math.min(...xs)},${bus} H${Math.max(...xs)}`); g += `<g class="fck" data-fp="${top.id}">${av(top, HX, 60, 27, C.nav, 3)}${T(HX + 38, 56, top.s, { s: 15, b: 1 })}${T(HX + 38, 73, top.r, { s: 11.5, c: C.mut })}</g>`; if (f) g += pill(HX + 38 + Math.max(wT(top.s, 15, 1), wT(top.r, 11.5)) + 14, 48, `→ บัญชีกลาง ${nC(f.v, f.n)}`, C.inT, { f: "#FFF8E1", at: `data-ff="${top.id}>${hub.id}"` }); }
    { const lx = 1076, ly = 118, li = (i, sh, t) => `<g transform="translate(${lx},${ly + i * 19})">${sh}${T(44, 4, t, { s: 11, c: C.mut })}</g>`;
      g += li(0, `<path d="M0,0 H34" stroke="${C.in}" stroke-width="5"/>`, "เงินผู้บริจาคเข้า") + li(1, `<path d="M0,0 H34" stroke="${C.out}" stroke-width="5"/>`, "เงินออกต่อ (หนาตามยอด)") + li(2, dbl(0, 0, 34, 0), "สามี-ภรรยา") + li(3, dash("M0,0 H34"), "บทบาท / รู้จักกัน") + li(4, `<circle cx="17" cy="0" r="7" fill="#fff" stroke="${C.out}" stroke-width="3"/>`, "มี statement") + (HPJ && hpOn() ? li(5, hpDraw([["M0,0 H34", "ok", C.out]], []) + hpBadge(17, 0, "ok", ""), "เงินถึงผู้ดูแลผู้ป่วย") : ""); }
    /* กลาง : คนกลาง → บัญชีที่วิเคราะห์ */
    let y = FT + 12; const m0 = mid[0], ji = m0 ? team.findIndex((p) => relOf(p.id, m0.id) >= 0) : -1, my = m0 ? FT + 72 : 0, hR = 72, hy = (m0 ? my + 24 + 46 : FT + 30) + hR;
    if (m0) { const ri = relOf(team[ji] ? team[ji].id : "", m0.id), rh = relOf(m0.id, hub.id); if (ri >= 0) { const r = DB.rel.rel[ri]; ln += dash(`M${HX},${(team[ji]._y || FT) + 2} V${my - 24}`) + T(HX + 12, FT + 20, r.l, { s: 11.5, b: 1, c: C.relT, h: 1 }) + T(HX + 12, FT + 35, "(" + String(r.src).split(" (")[0].replace(/^ข่าว/, "ตามข่าว") + ")", { s: 11, c: C.mut, h: 1 }) + hitL(HX - 8, FT, 200, 40, ri); }
      g += `<g class="fck" data-fp="${m0.id}">${av(m0, HX, my, 22, C.nav)}${T(HX + 32, my - 2, m0.s, { s: 12.5, b: 1 })}${T(HX + 32, my + 14, m0.r, { s: 11, c: C.mut })}</g>`; if (rh >= 0) ln += dbl(HX, my + 24, HX, hy - hR - 2) + T(HX + 12, my + 52, DB.rel.rel[rh].l, { s: 11, b: 1, c: C.wed, h: 1 }) + hitL(HX - 8, my + 24, 90, hy - hR - my - 26, rh); }
    const ha = DB.accounts[X.hi], bl = window.bankLogo ? bankLogo(ha.bank) : "";
    g += `<g class="fck" data-fp="${hub.id}" data-nobl="1"><circle cx="${HX}" cy="${hy}" r="${hR}" fill="${C.hubF || "#FFF8E1"}" stroke="${C.out}" stroke-width="4.5"/>${bl ? `<image href="${bl}" x="${HX - 13}" y="${hy - 60}" width="26" height="26"/>` : ""}${T(HX, hy - 14, DB.rel.hub_s || "บัญชีที่วิเคราะห์", { a: "middle", s: 14, b: 1 })}${T(HX, hy + 5, hub.s, { a: "middle", s: 13, b: 1, c: C.out })}${T(HX, hy + 23, acLab(ha), { a: "middle", s: 11.5, c: C.mut })}</g>`;
    let py = hy + hR + 12; const Lt = D.RC.reduce((t, r) => t + r.v, 0), Ln = D.RC.reduce((t, r) => t + r.is.length, 0);
    if (DB.rel.hub_n) { g += T(HX, py + 4, DB.rel.hub_n, { a: "middle", s: 11.5, b: 1, c: C.relT }); py += 14; }
    if (!NL()) { g += pill(HX, py, `เข้า · ผู้บริจาค ${M(D.actV)} · ${fmt0(D.actN)} กรรม`, C.inT, { a: "m", f: "#FFF8E1", at: 'data-fact="1"' }); py += 23; } if (D.oth.length) { g += pill(HX, py, `${NL() ? "เข้า" : "เข้า · อื่น ๆ"} ${nC(D.othV, D.oth.length)}`, "#607D8B", { a: "m", at: 'data-foth="1"' }); py += 23; } g += pill(HX, py, `ออก · บุคคล / บริษัท ${nC(Lt, Ln)}`, C.out, { a: "m", f: "#FFEBEE", at: 'data-flout="1"' }); py += 26;
    /* ซ้าย / ขวา */
    const A = left(D, 22, y + 34, 278), mxI = Math.max(1, ...A.L.map((l) => l[1]));
    A.L.forEach((l, i) => { const ty = hy - 34 + (A.L.length > 1 ? (68 / (A.L.length - 1)) * i : 34); ln += curve(300, l[0], HX - hR - 2, ty, lw(l[1], mxI), l[2] === "o" ? "#B0BEC5" : C.in); });
    let z = "", ry = y + 66, kY = ry; const RS = 156;   /* ผู้รับหลายราย : ป้ายยอดของรายบนต้องไม่ถูกรูปรายล่างทับ และเส้นเงินต้องชี้รายของตน */
    rcv.forEach((p, i) => { const g0 = D.RC.find((r) => r.key === "i" + p.id), cx = RX, c0 = ry + i * RS, accs = g0 ? [...new Set([...g0.cis].map((ci) => DB.cps[ci][2]))] : []; kY = c0;
      const tw_ = team.findIndex((q) => { const k = relOf(q.id, p.id); return k >= 0 && DB.rel.rel[k].t === "wed"; }), t = tw_ >= 0 ? tw_ : team.findIndex((q) => relOf(q.id, p.id) >= 0); if (t >= 0) { /* คู่สมรสก่อน (เส้นคู่) ; ความสัมพันธ์อื่นดูในตาราง */ const ri = relOf(team[t].id, p.id), sy = (team[t]._y || FT) + 2; ln += dbl(RX, sy, RX, c0 - 32) + T(RX + 12, FT + 22, DB.rel.rel[ri].l, { s: 11, b: 1, c: C.wed, h: 1 }) + hitL(RX - 8, sy, 90, c0 - 32 - sy, ri); }
      g += `<g class="fck" data-fp="${p.id}">${av(p, cx, c0, 30, p.accs.some((a) => DB.accounts.some((b) => dg(b.acc) === dg(a.acc))) ? C.out : C.nav, 4)}${T(cx, c0 + 48, p.s, { a: "middle", s: 14, b: 1 })}${T(cx, c0 + 64, p.r, { a: "middle", s: 11, c: C.mut })}</g>`;
      if (g0) { g += pill(cx, c0 + 71, `รับ ${nC(g0.v, g0.is.length)}`, C.out, { a: "m", f: "#FFEBEE", at: `data-fr="${g0.key}"` }) + T(cx, c0 + 104, `เข้า ${fmt0(g0.cis.size)} บัญชี ${accs.join(" · ")}`, { a: "middle", s: 11, c: C.mut }); } });
    let y2 = ry, prev = null; r2.forEach((p) => { const r = 21; if (prev) { const ri = relOf(prev.id, p.id); y2 = prev._b + 34 + r; if (ri >= 0) { const q = DB.rel.rel[ri], wd = q.t === "wed"; ln += (wd ? dbl(R2, prev._b, R2, y2 - r - 2) : dash(`M${R2},${prev._b} V${y2 - r - 2}`)) + T(R2 + 10, prev._b + 20, typeof perOn === "function" && perOn() ? cut(q.l, 84, 10.5, 1) : q.l, { s: 10.5, b: 1, c: wd ? C.wed : C.relT, h: 1 }) + hitL(R2 - 8, prev._b, 84, 32, ri); } }
      const q = person(p, R2, y2, r, 146, D, { nop: typeof perOn === "function" && perOn() ? 0 : 1 }); g += q.s; prev = p; p._b = q.y; const f = rcv.length && D.FL.get(rcv[0].id + ">" + p.id); if (f && Math.abs(y2 - ry) < 2) { ln += `<path d="M${RX + 34},${y2} H${R2 - r - 12}" stroke="${C.out}" stroke-width="${lw(f.v, 1.4e6).toFixed(1)}" opacity=".8"/><path d="M${R2 - r - 2},${y2} l-11,-6 v12 z" fill="${C.out}"/>`; { const z = hpF(f); if (z.st) { ln += hpDraw([[`M${RX + 34},${y2} H${R2 - r - 14}`, z.st, C.out]], [[R2 - r - 2, y2, z.st, C.out]]); g += hpBadge(R2 + r * 0.72, y2 + r * 0.74, z.st, z.t); } } g += T((RX + 34 + R2 - r) / 2, y2 - 9, M(f.v), { a: "middle", s: 11, b: 1, c: C.out, h: 1 }) + T((RX + 34 + R2 - r) / 2, y2 + 17, fmt0(f.n) + " ครั้ง", { a: "middle", s: 10.5, c: C.mut, h: 1 }) + `<rect x="${RX + 34}" y="${y2 - 22}" width="${R2 - r - RX - 36}" height="44" fill="transparent" class="fck" data-ff="${rcv[0].id}>${p.id}"/>`; } });
    const B = rcvBoxes(D, 814, kY + 122, 290), K = rcv.map((p) => D.RC.find((r) => r.key === "i" + p.id)).filter(Boolean), OL = [...K.map((k) => [ry + RS * rcv.findIndex((p) => "i" + p.id === k.key), k.v, "L", RX - 33]), ...B.L.map((l) => [...l, 814])], mxO = Math.max(1, ...OL.map((l) => l[1]));
    OL.forEach((l, i) => { const sy = hy - 34 + (OL.length > 1 ? (68 / (OL.length - 1)) * i : 34); ln += curve(HX + hR + 2, sy, l[3], l[0], lw(l[1], mxO), l[2] === "n" ? "#B0BEC5" : C.out) + (i < K.length && hpV(rcv.find((p) => "i" + p.id === K[i].key) || rcv[0]) ? hpC(HX + hR + 2, sy, l[3], l[0]) : ""); });
    const H0 = Math.max(A.y, B.y, prev ? prev._b + 8 : 0, py) + 8, US = ugOn() ? ugStrip(D, 10, H0 + 8, W - 20) : { s: "", y: H0 + 8 }, WS = witStrip(X, 10, US.y, W - 20, D), H = Math.max(WS.y > H0 + 8 ? WS.y : H0, US.s ? US.y : 0); z += US.s + WS.s;
    s += frame(10, y, 302, H0 - y, (NL() ? "เงินเข้าบัญชี" : "ผู้เสียหาย / ผู้บริจาค แยกตามเคส"), FS.cs ? "เฉพาะเคสที่เลือก" : "", "#FFFDE7", C.in, C.inT) + frame(802, y, W - 812, H0 - y, "ผู้รับเงินต่อ", "", "#EAF4FD", typeof pcOn === "function" && pcOn() ? "#8FB3D6" : "#1E88E5", "#0D47A1");
    return `<svg width="${W}" height="${H + 8}" viewBox="0 0 ${W} ${H + 8}" class="fcsvg" style="font-family:Sarabun,'Leelawadee UI',Tahoma,sans-serif">${typeof pcSvg === "function" ? pcSvg(s + ln + A.s + B.s + g + z) : s + ln + A.s + B.s + g + z}</svg>`;
  }

  function mob(D, W) {                                                   // จอแคบ : เรียงบนลงล่าง ทีมงาน → เคส → บัญชีที่วิเคราะห์ → ผู้รับ
    const X = D.X, team = X.L.filter((p) => p.f === "team"), top = X.L.find((p) => p.f === "top"), m0 = X.L.find((p) => p.f === "mid"), rcv = X.L.filter((p) => p.f === "rcv"), r2 = X.L.filter((p) => p.f === "rcv2"), hub = X.L.find((p) => p.f === "hub"), n = W < 340 ? 2 : 3, cw = (W - 12) / n;
    let g = "", ln = "", s = "", y = 8; const other = (p) => (DB.rel.rel || []).filter((r) => (r.a === p.id || r.b === p.id) && r.t !== "team" && r.t !== "deny").map((r) => [r, r.a === p.id ? r.b : r.a]).filter(([, o]) => { const q = X.ID.get(o); return q && q.f !== p.f; });
    if (top) { const f = D.FL.get(top.id + ">" + hub.id); g += `<g class="fck" data-fp="${top.id}">${av(top, W / 2 - 60, y + 52, 23, C.nav, 3)}${top.s2 ? T(W / 2 - 28, y + 40, top.s1, { s: 14, b: 1 }) + T(W / 2 - 28, y + 56, top.s2, { s: 14, b: 1 }) : T(W / 2 - 28, y + 48, top.s, { s: 14, b: 1 })}${T(W / 2 - 28, y + (top.s2 ? 71 : 64), top.r, { s: 11, c: C.mut })}</g>`; if (f) g += pill(W / 2, y + 82, `→ บัญชีกลาง ${nC(f.v, f.n)}`, C.inT, { a: "m", f: "#FFF8E1", at: `data-ff="${top.id}>${hub.id}"` }); }
    let yy = y + 112; for (let i = 0; i < team.length; i += n) { const rw = team.slice(i, i + n); let mb = yy; rw.forEach((p, j) => { const cx = 6 + cw * j + cw / 2, q = person(p, cx, yy + 24, 20, cw - 6, D, { nop: 1 }), hb = hub.id, fi = D.FL.get(p.id + ">" + hb), fo = D.FL.get(hb + ">" + p.id); g += q.s; let b = q.y; [[fi, "→ ", C.inT, "#FFF8E1", p.id + ">" + hb], [fo, "← ", C.out, "#FFEBEE", hb + ">" + p.id]].forEach(([f, a, c, fl, k]) => { if (f) { g += pill(cx, b, a + M(f.v), c, { a: "m", f: fl, at: `data-ff="${k}"` }); b += 21; } });
        other(p).slice(0, 2).forEach(([r, o]) => { const wd = r.t === "wed"; g += T(cx, b + 10, cut((wd ? "คู่สมรส " : "รู้จัก ") + labOf(o), cw - 6, 10.5, 1), { a: "middle", s: 10.5, b: 1, c: wd ? C.wed : C.relT }); b += 14; }); mb = Math.max(mb, b);
        if (j) { const ri = relOf(rw[j - 1].id, p.id); if (ri >= 0 && DB.rel.rel[ri].t === "wed") ln += dbl(cx - cw + 22, yy + 24, cx - 22, yy + 24); } }); yy = mb + 8; }
    s += frame(4, y, W - 8, yy - y, "คนของมูลนิธิ / ทีมงาน", "", "#F6F0FA", "#9575CD", C.relT); y = yy + 10;
    const A = left(D, 14, y + 32, W - 28); s += frame(4, y, W - 8, A.y - y, (NL() ? "เงินเข้าบัญชี" : "ผู้เสียหาย / ผู้บริจาค แยกตามเคส"), "", "#FFFDE7", C.in, C.inT); y = A.y;
    const dn = (c, h) => { ln += `<path d="M${W / 2},${y + 2} V${y + h - 8}" stroke="${c}" stroke-width="6" opacity=".85"/><path d="M${W / 2},${y + h} l-9,-11 h18 z" fill="${c}"/>`; y += h; };
    dn(C.in, 34); const hR = 64, hx = m0 ? W * 0.64 : W / 2, hy = y + hR + 2, ha = DB.accounts[X.hi], bl = window.bankLogo ? bankLogo(ha.bank) : "";
    if (m0) { const mx = W * 0.2, rh = relOf(m0.id, hub.id); g += person(m0, mx, hy - 14, 21, W * 0.36, D, { nop: 1 }).s; if (rh >= 0) ln += dbl(mx + 24, hy - 14, hx - hR - 2, hy - 14) + T((mx + 24 + hx - hR) / 2, hy - 24, "คู่สมรส", { a: "middle", s: 10.5, b: 1, c: C.wed, h: 1 }); }
    g += `<g class="fck" data-fp="${hub.id}" data-nobl="1"><circle cx="${hx}" cy="${hy}" r="${hR}" fill="${C.hubF || "#FFF8E1"}" stroke="${C.out}" stroke-width="4"/>${bl ? `<image href="${bl}" x="${hx - 12}" y="${hy - 54}" width="24" height="24"/>` : ""}${T(hx, hy - 12, DB.rel.hub_s || "", { a: "middle", s: 13, b: 1 })}${T(hx, hy + 5, hub.s, { a: "middle", s: 12.5, b: 1, c: C.out })}${T(hx, hy + 22, acLab(ha), { a: "middle", s: 10.5, c: C.mut })}</g>`;
    const Lt = D.RC.reduce((t, r) => t + r.v, 0), Ln = D.RC.reduce((t, r) => t + r.is.length, 0); y = hy + hR + 10;
    if (!NL()) { g += pill(W / 2, y, `เข้า · ผู้บริจาค ${M(D.actV)} · ${fmt0(D.actN)} กรรม`, C.inT, { a: "m", f: "#FFF8E1", at: 'data-fact="1"' }); y += 23; } if (D.oth.length) { g += pill(W / 2, y, `${NL() ? "เข้า" : "เข้า · อื่น ๆ"} ${nC(D.othV, D.oth.length)}`, "#607D8B", { a: "m", at: 'data-foth="1"' }); y += 23; } g += pill(W / 2, y, `ออก · บุคคล / บริษัท ${nC(Lt, Ln)}`, C.out, { a: "m", f: "#FFEBEE", at: 'data-flout="1"' }); y += 22;
    dn(C.out, 34); const y0 = y; y += 34; let ym = y;
    const mg = rcv.length > 1;                                             /* หลายคน (โหมดหน่วยอื่น) = เรียง 2 คอลัมน์ ไม่ซ้อนกัน ; คนเดียว = ตำแหน่งเดิม */
    rcv.forEach((p, i) => { const g0 = D.RC.find((r) => r.key === "i" + p.id), mw = (W - 12) / 2, cx = mg ? 6 + mw * (i % 2) + mw / 2 : W * 0.27, yy = mg ? y + Math.floor(i / 2) * 124 : y; g += `<g class="fck" data-fp="${p.id}">${av(p, cx, yy + 28, 26, C.out, 4)}${T(cx, yy + 72, p.s, { a: "middle", s: 13.5, b: 1 })}${T(cx, yy + 87, p.r, { a: "middle", s: 11, c: C.mut })}</g>`; if (g0) g += pill(cx, yy + 94, `รับ ${nC(g0.v, g0.is.length)}`, C.out, { a: "m", f: "#FFEBEE", at: `data-fr="${g0.key}"` }); ym = yy + 118; });
    if (mg) y = ym + 4;
    let y2 = y + 24, prev = null; const rx = W * 0.76; r2.forEach((p) => { if (prev) { const ri = relOf(prev.id, p.id); y2 = prev._b + 24 + 20; if (ri >= 0) { const wd = DB.rel.rel[ri].t === "wed"; ln += wd ? dbl(rx, prev._b, rx, y2 - 21) : dash(`M${rx},${prev._b} V${y2 - 21}`); } } const q = person(p, rx, y2, 19, W * 0.44, D, { nop: 1 }); g += q.s; p._b = q.y; const f = rcv.length && D.FL.get(rcv[0].id + ">" + p.id); if (f && !prev) { ln += `<path d="M${W * 0.27 + 30},${y2} H${rx - 30}" stroke="${C.out}" stroke-width="4" opacity=".8"/><path d="M${rx - 21},${y2} l-11,-6 v12 z" fill="${C.out}"/>`; { const z = hpF(f); if (z.st) { ln += hpDraw([[`M${W * 0.27 + 30},${y2} H${rx - 33}`, z.st, C.out]], [[rx - 21, y2, z.st, C.out]]); g += hpBadge(rx + 14, y2 + 14, z.st, z.t); } } g += T((W * 0.27 + rx) / 2, y2 - 8, M(f.v), { a: "middle", s: 10.5, b: 1, c: C.out, h: 1 }); } prev = p; });
    const B = rcvBoxes(D, 14, Math.max(ym, prev ? prev._b : 0) + 12, W - 28); s += frame(4, y0, W - 8, B.y - y0, "ผู้รับเงินต่อ", "", "#EAF4FD", typeof pcOn === "function" && pcOn() ? "#8FB3D6" : "#1E88E5", "#0D47A1"); y = B.y + 6;
    if (ugOn()) { const US = ugStrip(D, 4, y + 4, W - 8); g += US.s; y = US.y; }
    { const WS = witStrip(X, 4, y + 4, W - 8, D); if (WS.s) { g += WS.s; y = WS.y + 4; } }
    return `<svg width="${W}" height="${y}" viewBox="0 0 ${W} ${y}" class="fcsvg" style="font-family:Sarabun,'Leelawadee UI',Tahoma,sans-serif">${typeof pcSvg === "function" ? pcSvg(s + ln + A.s + B.s + g) : s + ln + A.s + B.s + g}</svg>`;
  }

  /* ---------- ตารางใต้ผัง : ความสัมพันธ์ + เส้นเงินระหว่างบุคคล ---------- */
  function relRows(D) {
    const M_ = new Map(), key = (a, b) => [a, b].sort().join("|"), add = (a, b) => { const k = key(a, b); if (!M_.has(k)) M_.set(k, { a, b, rel: [], ab: null, ba: null }); return M_.get(k); };
    (DB.rel.rel || []).forEach((r, i) => add(r.a, r.b).rel.push(i)); for (const [k, f] of D.FL) { const [a, b] = k.split(">"), o = add(a, b); if (o.a === a) o.ab = f; else o.ba = f; }
    return [...M_.values()].map((o) => ((o.ba ? o.ba.v : 0) > (o.ab ? o.ab.v : 0) ? { a: o.b, b: o.a, rel: o.rel, ab: o.ba, ba: o.ab } : o)).sort((x, y) => (y.ab ? y.ab.v : 0) + (y.ba ? y.ba.v : 0) - (x.ab ? x.ab.v : 0) - (x.ba ? x.ba.v : 0));
  }
  function table(D, host) {
    const R = relRows(D), rl = (r) => r.rel.map((i) => DB.rel.rel[i]), pb = (id) => `<button type="button" class="fclk" data-fp="${id}">${E(labOf(id))}</button>`, mv = (f, k) => (f ? `<button type="button" class="fclk n" data-ff="${k}"><b>${fmt(f.v)}</b> <small class="muted">${fmt0(f.n)} ครั้ง</small></button>` : "–");
    xtMount(host, { id: "fcrel", title: "ความสัมพันธ์และเงินระหว่างบุคคล", ph: "ค้นหาชื่อ / ความสัมพันธ์", rows: R, xl: () => ["ความสัมพันธ์และเงินระหว่างบุคคล", FS.cs ? "เคส " + FS.cs : ""], sort0: [],
      cols: [["บุคคล (ก)", (r) => labOf(r.a), "t", (r) => pb(r.a)], ["ความสัมพันธ์", (r) => rl(r).map((x) => x.l).join(" ; "), "t", (r) => rl(r).map((x) => `<span class="fcr" style="--c:${x.t === "wed" ? C.wed : x.t === "deny" ? "#78909C" : C.rel}">${E(x.l)}</span>`).join(" ") || '<small class="muted">เงินโอนระหว่างกัน</small>'], ["บุคคล (ข)", (r) => labOf(r.b), "t", (r) => pb(r.b)],
        ["ก → ข (บาท)", (r) => (r.ab ? r.ab.v : 0), "a", (r) => mv(r.ab, r.a + ">" + r.b)], ["ข → ก (บาท)", (r) => (r.ba ? r.ba.v : 0), "a", (r) => mv(r.ba, r.b + ">" + r.a)], ["ที่มาของความสัมพันธ์", (r) => [...new Set(rl(r).map((x) => x.src))].join(" ; "), "t", (r) => `<small class="muted">${E([...new Set(rl(r).map((x) => x.src))].join(" ; "))}</small>`]],
      note: "ความสัมพันธ์ = ตามข่าว / คำให้การ / ข้อมูลที่ได้รับแจ้ง (ดูช่องที่มา) ยังไม่ใช่ข้อยุติทางคดี · เงิน = ทุกรายการใน statement ระหว่างบัญชีของบุคคลทั้งสอง (รายการที่เห็น 2 statement นับครั้งเดียว) กดยอด = ดูรายการ" });
  }

  /* ---------- หน้าต่างรายการ ---------- */
  function txList(title, is, sub, ex) {
    if (typeof XTS !== "undefined") delete XTS.fctx; const side = (q) => [(i) => nvSides(i)[q].slice(0, 2).join(" "), "t", (i) => { const v = nvSides(i)[q]; return `<span class="gbar${PPGO() ? " fcpp" : ""}" style="--c:${v[2]}"${PPGO() ? ` data-fcpp="${E(v[0])}" data-fcac="${E(v[1])}" title="กด = เปิดหน้าโปรไฟล์"` : ""}>${E(v[0])} <small class="muted">${E(v[1])}</small></span>`; }];
    openModal(`<div class="nvfh"><h3>${IC("list", 18)} ${E(title)}</h3><span class="hx">${ibx("x", "ปิด", 'onclick="closeModal()"')}</span></div>${sub ? `<p class="muted nvfs">${sub}</p>` : ""}<div id="fcTx"></div>`, "wide xw");
    xtMount(document.getElementById("fcTx"), { id: "fctx", title: "รายการ", ph: "ค้นหาชื่อ / เลขบัญชี", rows: is, xl: () => ["รายการโอน - " + title], sort0: [[1, 1]], lims: [100, 0],
      cols: [["#", () => 0, "n"], ["วันเวลา", (i) => tlIso(DB.tx[i][1], i), "t", (i) => `<span class="nw">${E(dtTi(i))}</span>`], ["ผู้โอน", ...side(0)], ["ผู้รับ", ...side(1)], ...(window.useCol ? useCol((i) => i) : []), ["ยอดเงิน (บาท)", (i) => DB.tx[i][3], "a", (i) => `<b>${fmt(DB.tx[i][3])}</b>`], ...(ex ? [ex] : []), ["ช่องทาง", (i) => txCh(i), "t"]], sum: (R) => `รวม ${M(R.reduce((t, i) => t + DB.tx[i][3], 0))}` });
  }
  function donors(no, dk) {
    const D = data(), L = no ? D.CS.filter((c) => c.no === no) : D.CS, ln = new Map(); let is = []; L.forEach((c) => { c.ln.forEach((v, k) => ln.set(k, [c, v])); is = is.concat(dk ? (c.D.get(dk) || { is: [] }).is : c.is); });
    txList(dk ? `${L[0].D.get(dk).s} — เคส ${L[0].no} ${L[0].t}` : no ? `เคส ${L[0].no} ${L[0].t}` : "ผู้บริจาคตามข้อมูลไลน์ทุกเคส", is, no ? E(L[0].title) : "", ["เคส / ชื่อในไลน์", (i) => { const x = ln.get(i); return x ? `เคส ${x[0].no} ${x[1][4] || ""} ${x[1][5] || ""}` : ""; }, "t", (i) => { const x = ln.get(i); return x ? `<small>เคส ${E(x[0].no)} · ${E(x[1][4] || "")}${x[1][5] ? `<br><span class="muted">${E(x[1][5])}</span>` : ""}</small>` : ""; }]);
  }
  const flowM = (k, all) => { const f = data(all).FL.get(k), [a, b] = k.split(">"); if (f) txList(`${labOf(a)} → ${labOf(b)}`, f.is, (DB.rel.rel || []).map((r, i) => [r, i]).filter(([r]) => (r.a === a && r.b === b) || (r.a === b && r.b === a)).map(([, i]) => E(relT(i))).join("<br>")); };
  /* ตารางรายการ : กดชื่อบัญชี = เปิดหน้าโปรไฟล์ของเจ้าของบัญชี (ผู้ใช้สั่ง 20 ธ.ค. 69 ; เว็บที่เปิด perOn) — หาด้วยเลขบัญชีก่อน แล้วชื่อ */
  const PPGO = () => !!(window.ppOpen && typeof perOn === "function" && perOn());
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-fcpp]"); if (!b || !PPGO()) return; e.preventDefault(); e.stopPropagation();
    const d = dg(b.dataset.fcac || ""), R = window.ppX ? ppX.rows() : [], z = (t) => (window.ppX ? ppX.nz(String(t || "").replace(/\([^)]*\)/g, "")) : t), q = z(b.dataset.fcpp), A = d.length >= 9 ? R.filter((x) => (x.accs || []).some((a) => dg(a.acc) === d)) : [], o = A.find((x) => z(x.nm) === q || (x.rel && [x.rel.name, x.rel.s, ...(x.rel.al || [])].some((n) => z(n) === q))) || R.find((x) => z(x.nm) === q) || A[0], nm = o ? o.nm : b.dataset.fcpp;
    if (typeof closeModal === "function") closeModal(); if (!ppOpen({ nm })) toast("ยังไม่มีหน้าโปรไฟล์ของบัญชีนี้ในระบบ"); }, true);
  window.famTx = txList; window.famFlow = flowM; window.famLab = labOf; window.famRelT = relT;
  window.famCard = (id) => { const x = idx().ID.get(id); if (!x) return; if (window.ppOpen && ppOpen({ rel: id })) return; if (window.ppCard) return ppCard(x.pi); if (x.pi >= 0) pplModal(idx().P, x.pi); };

  /* ---------- หน้า ---------- */
  function paint() {
    const box = document.getElementById("fcBox"); if (!box) return; theme(); const D = data(), w = box.clientWidth || 900, y = scrollY;
    const nar = window.ppAfter && innerWidth > 1000 ? false : w < 760; box.innerHTML = nar ? mob(D, Math.max(320, Math.floor(w))) : desk(D); const sv = box.querySelector("svg"); if (!nar) { const z = Math.min(1.12, Math.max(0.78, w / 1280)); sv.setAttribute("width", Math.round(1280 * z)); sv.setAttribute("height", Math.round(+sv.getAttribute("height") * z)); }
    const t = document.getElementById("fcT"); if (t) table(D, t); if (Math.abs(scrollY - y) > 2) scrollTo(0, y); if (window.ppMark) ppMark();
  }
  window.famPage = (m, seg, bar) => {                                         // m = #main ; seg = ปุ่มสลับ ผัง / ตาราง (จากหน้า บุคคล)
    const D = data(), hid = typeof hidA === "function" ? hidA().size : 0;
    const opt = data(true).CS.slice().sort((a, b) => evOrd(a.no) - evOrd(b.no));
    m.innerHTML = `<div class="card fcard"><div class="fchd"><h2>${IC("users")} ผังบุคคล + เส้นเงิน</h2>${infoI("กดบุคคล / ชื่อผู้บริจาค = รายละเอียดทางขวา (นัดหมาย เอกสารดาวน์โหลด เส้นเงิน ข่าว ความสัมพันธ์ งาน) · ป้ายสีบนรูป = มีนัด · จุดเหลือง = มีชุดสอบปากคำ · กดเคส = ดูผู้บริจาคทุกราย · กดยอดเงิน / กล่องผู้รับ = รายการโอนครบทุกรายการ · กดเส้นความสัมพันธ์ = ที่มา ; ความสัมพันธ์มาจากข่าว / คำให้การ / ข้อมูลที่ได้รับแจ้ง ยังไม่ใช่ข้อยุติ ; ชื่อเล่นของผู้บริจาคจับคู่จากชื่อบัญชี ต้องตรวจทาน ; เงินเป็นข้อเท็จจริงจาก statement")}${seg || ""}
      <label class="fcs">เคส <select id="fcC"><option value="">ทุกเคส</option>${opt.map((c) => `<option value="${E(c.no)}"${FS.cs === c.no ? " selected" : ""}>${E(`เคส ${c.no} ${c.t}`)}</option>`).join("")}</select></label>
      <span class="ibxs hx">${hid ? `<button type="button" class="chip" data-hida="1" title="บัญชีที่ซ่อนไม่นำ statement มาคำนวณในผัง">${IC("eyeoff", 14)} ซ่อน ${fmt0(hid)} บัญชี</button>` : ""}<button type="button" class="chip" data-fpng="1" title="ส่งออกผัง">${IC("down", 14)} ${typeof perOn === "function" && perOn() ? "บันทึก PDF" : "ภาพ PNG"}</button></span></div>${bar || ""}<div id="fcBox" class="fcbox"></div></div><div id="fcT"></div>`;
    paint();
    m.onchange = (e) => { if (e.target.id === "fcC") { FS.cs = e.target.value; FS.more = 0; paint(); } };
  };
  function act(e) {
    const q = (a) => e.target.closest(`[${a}]`); let b;
    if ((b = q("data-ff"))) return flowM(b.dataset.ff); if ((b = q("data-fcl"))) return donors(b.dataset.fcl); if ((b = q("data-fd"))) { const [n, k] = b.dataset.fd.split("|"); if (window.ppOpen && (ppOpen({ k: "d:" + k }) || (k[0] === "p" && ppOpen({ p: +k.slice(1) })))) return; return donors(n, k); }
    if ((b = q("data-fcase"))) { const n = b.dataset.fcase; FS.open.has(n) ? FS.open.delete(n) : FS.open.add(n); return paint(); } if ((b = q("data-fall"))) { FS.all = b.dataset.fall === "1"; return paint(); } if ((b = q("data-fugo"))) { const k = b.dataset.fugo; FS.ug.has(k) ? FS.ug.delete(k) : FS.ug.add(k); return paint(); } if ((b = q("data-fugs"))) { FS.ugs = b.dataset.fugs === "1"; return paint(); }
    if ((b = q("data-fug"))) { const [k, z] = b.dataset.fug.split("|"), [sc, u] = k.split(":"), D = data(), ns = new Set(D.X.L.filter((p) => ["rcv", "rcv2", "sus", "vic", "wit", "sst"].includes(p.f)).map((p) => "i" + p.id)), g = (sc === "a" ? ugAll(D) : ugMake(D.RC.filter((r) => !ns.has(r.key)).flatMap((r) => r.is))).find((x) => x.k === u), l = g && z ? g.L.find((x) => x.key === z) : g; return l && txList(z ? `${g.lab} : ${l.nm}` : g.lab, l.is); }
    if ((b = q("data-fws"))) { FS.ws = b.dataset.fws === "1"; return paint(); }
    if ((b = q("data-fmore"))) { FS.more = +b.dataset.fmore ? FS.more + 10 : 0; return paint(); } if (q("data-foth")) return txList(NL() ? "เงินเข้าตาม statement" : "เงินเข้าอื่นที่ไม่พบในข้อมูลไลน์", data().oth, "แยกที่มาไม่ได้ — ไม่ระบุว่าเป็นเงินบริจาคหรือเงินอื่น"); if (q("data-fact")) return donors("");
    if (q("data-fnon")) return txList("เงินออกที่ไม่นับเป็นเงินเข้าบัญชีบุคคล / บริษัท", [...data().non.values()].flatMap((o) => o.is)); if (q("data-flout")) return txList("เงินออกเข้าบัญชีบุคคล / บริษัท", data().RC.flatMap((g) => g.is));
    if ((b = q("data-fr"))) { const g = data().RC.find((x) => x.key === b.dataset.fr), p = g && g.id && idx().ID.get(g.id); return g && txList(`${DB.rel.hub_s || ""} → ${p ? p.s : DB.cps[[...g.cis][0]][1] || ""}`, g.is); }
    if ((b = q("data-frel"))) return toast(relT(+b.dataset.frel)); if ((b = q("data-fp"))) return famCard(b.dataset.fp);
    if (q("data-fpng")) { const s = document.querySelector("#fcBox svg"); if (s && typeof perOn === "function" && perOn() && window.chartPdf) return chartPdf({ svg: () => s.cloneNode(true), file: (x) => fName(["ผังบุคคลและเส้นเงิน", FS.cs ? "เคส " + FS.cs : ""], x) }); if (s) svgPng(s, typeof fName === "function" ? fName(["ผังบุคคลและเส้นเงิน", FS.cs ? "เคส " + FS.cs : ""], "png").replace(/\.png$/i, "") : "ผังบุคคล"); }
  }
  document.addEventListener("click", (e) => { if (!e.target.closest || !e.target.closest("#fcBox, #fcT, .fchd, .ppc")) return; if (e.target.closest("[data-ff],[data-fcl],[data-fd],[data-fcase],[data-fall],[data-fug],[data-fugo],[data-fugs],[data-fws],[data-fmore],[data-foth],[data-fact],[data-fnon],[data-flout],[data-fr],[data-frel],[data-fp],[data-fpng]")) { e.stopPropagation(); act(e); } }, true);
  document.addEventListener("czreset", (e) => { const el = e.detail && e.detail.el; if (!el || !el.closest('.chb[data-chb="fam"]')) return; Object.assign(FS, { open: new Set(), all: false, more: 0, ug: new Set(), ugs: false, ws: false }); paint(); });   // ปุ่ม กลับมุมมองเริ่มต้น : ยุบที่ขยายไว้ คงเคสที่เลือก
  let rt = 0, lw_ = 0; addEventListener("resize", () => { const b = document.getElementById("fcBox"); if (!b || b.clientWidth === lw_) return; lw_ = b.clientWidth; clearTimeout(rt); rt = setTimeout(paint, 200); });
  const css = `.fcard{padding:12px 14px}.fchd{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px}.fchd h2{margin:0}.fchd .hx{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}.fcs{display:inline-flex;align-items:center;gap:6px;font-size:.9rem}.fcs select{max-width:230px;border:1px solid var(--line,#cfd8dc);border-radius:8px;padding:5px 8px;font:inherit;background:var(--card,#fff);color:inherit}
.fcpp{cursor:pointer}.fcpp:hover{text-decoration:underline}.fcbox{background:#fff;border-radius:10px;overflow-x:auto;-webkit-overflow-scrolling:touch}.fcbox svg{display:block;margin:0 auto}.fck{cursor:pointer}.fck:hover{filter:brightness(.97)}.fcbox rect.fck:hover{filter:none}.fclk{border:0;background:none;padding:0;font:inherit;color:#1565C0;cursor:pointer;text-align:left}.fclk.n{text-align:right;color:inherit}.fclk:hover{text-decoration:underline}.fcr{display:inline-block;border-left:4px solid var(--c);background:color-mix(in srgb,var(--c) 10%,transparent);border-radius:5px;padding:1px 8px;font-size:.86rem}
.ppseg{display:inline-flex;border:1px solid #00264D;border-radius:9px;overflow:hidden}.ppseg button{border:0;background:var(--card,#fff);color:inherit;font:inherit;font-weight:700;padding:7px 16px;min-height:38px;cursor:pointer}.ppseg button.on{background:#FFD403;color:#00264D}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
