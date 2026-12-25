/* หน้าไล่เงินเรียงกรรม › แท็บ เลือกรายกรรม — ผังเลน ซ้าย → ขวา (ผู้ใช้สั่ง 12 ธ.ค. 69 "นำแบบ ข ไปใส่หน้าที่เลือกกรรม เพื่อจะได้กดเลือกกรรมได้ง่าย โดยแสดงทุกเหตุการณ์ และขึ้นชื่อคนบริจาคที่มีชื่อในผู้เสียหายที่จะมาแจ้งความก่อนพร้อมไฮไลท์")
   เหตุการณ์ที่เปิดรับ → ผู้บริจาค → บัญชีที่รับ → ผู้รับเงินต่อ ; เหตุการณ์อยู่ซ้ายสุด เรียงตามเลขครั้ง 1 – สุดท้าย (ผู้ใช้สั่ง 12 ธ.ค. 69 ; เดิมผู้บริจาคอยู่ซ้ายและเหตุการณ์ที่มีผู้เสียหายขึ้นก่อน) ผู้เสียหายอยู่บนสุดของแต่ละเหตุการณ์ ; กดกล่องผู้บริจาค = เลือก / เอาออกทุกกรรมของคนนั้นในเหตุการณ์นั้น · กดกล่องเหตุการณ์ = ทั้งเหตุการณ์ · ไม่ได้เลือก = ทุกเหตุการณ์
   ผู้เสียหาย = บุคคลที่ฐานะเป็นผู้เสียหายในหน้าคำให้การ (people().w.roles มี vic) จับกับเงินเข้าด้วย "เลขบัญชีเต็ม" เท่านั้น ไม่จับจากชื่อ ; รายการของผู้เสียหายที่ไม่อยู่ในข้อมูลไลน์แสดงแยก (ไม่นับเป็นกรรม เลือกไม่ได้)
   การเลือกใช้ตัวแปรชุดเดียวกับตารางเดิม (AKV.sel / AKV.cps) : ครบทั้งเหตุการณ์ทุกเหตุการณ์ที่เลือก = เก็บเป็นเหตุการณ์ ไม่ครบ = เก็บเป็นรายกรรม → ช่วงเงินออกและผังทุกแท็บจึงเป็นผลชุดเดียวกัน
   โหลดไม่ได้ = ตารางเลือกรายกรรมเดิม ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ ; เปลี่ยนการออกแบบต้องเสนอภาพให้ผู้ใช้เลือกก่อน */
(() => {
  const E = (s) => esc(String(s ?? "")), LS_ = (window.LNS = { open: new Set(), rmore: 0 });
  const C = { nav: "#00264D", in: "#F9A825", ev: "#EF6C00", out: "#C62828", mut: "#546E7A", tx: "#1f2937", vic: "#FFE9A8", vst: "#E65100", sel: "#1565C0", rcv: "#1E88E5" };
  const RN = 8, OTHN = 2;
  const full = (a) => /^\d{9,15}$/.test(String(a || "").replace(/[\s-]/g, ""));
  const W_ = (t, px, b) => (window.susW ? susW(t, px, b) : String(t).length * px * 0.55), cut = (t, w, px, b) => (window.susCut ? susCut(String(t || ""), Math.max(20, w), px, b) : String(t || ""));
  const noT = (n) => String(n || "").replace(/\s*\(.*$/, "").replace(/^(นาย|นางสาว|นาง|น\.ส\.|นพ\.)\s*/, "").trim();
  const nick = (n) => { const m = String(n || "").match(/\(([^)]{2,26})\)/); return m ? m[1].split(/\s+(?=[A-Za-z])/)[0].trim() : ""; };

  /* ---------- ผู้เสียหาย ---------- */
  let VC = null;
  function vics() {                                                      // เลขบัญชีเต็ม -> { nm ชื่อเรียก, full ชื่อเต็ม, pi }
    const P = people(); if (VC && VC.P === P) return VC.m; const m = new Map();
    P.forEach((p, pi) => { if (!p.w || !(p.w.roles || []).includes("vic")) return; for (const a of p.accs || []) if (full(a.acc)) m.set(dg(a.acc), { nm: nick(p.name) || noT(p.name), full: p.name, pi }); });
    VC = { P, m }; return m;
  }
  const accOf = (i) => { const r = DB.tx[i], c = r && r[4] != null ? DB.cps[r[4]] : null; return c && full(c[0]) ? dg(c[0]) : ""; };

  /* ---------- จัดกลุ่มกรรมตามที่กรอง ---------- */
  function model(F_) {
    const V = vics(), PX = typeof perIdx === "function" ? perIdx() : null, fi = window.famOn && famOn() ? famIds() : null, EVM = new Map(), vn = new Map();
    const nameOf = (a, v) => { if (v) return v.nm; if (fi) { const id = fi.cpo[a.ci], pi = fi.cpp[a.ci]; if (id && fi.ID.get(id)) return fi.ID.get(id).s; if (pi >= 0) return nick(fi.P[pi].name) || noT(fi.P[pi].name); } return noT(a.N[0]) || a.N[0]; };
    for (const a of F_) {
      const no = a.cp ? a.cp.no : 0, v = V.get(accOf(a.i)) || null; let e = EVM.get(no);
      if (!e) EVM.set(no, (e = { no, t: no ? (DB.rel && DB.rel.cases && DB.rel.cases[no]) || a.cp.title : avAllM() && AKC.L ? AV_NOLN : avAllM() ? "เงินเข้าบัญชีนี้" : "ไม่อยู่ในครั้งเปิดรับ", title: a.cp ? a.cp.title : "", cp: a.cp || null, t0: a.t, t1: a.t, v: 0, as: [], D: new Map(), vv: 0 }));
      e.t0 = Math.min(e.t0, a.t); e.t1 = Math.max(e.t1, a.t); e.v += a.amt; e.as.push(a);
      const k = v ? "v" + v.pi : "u" + (PX ? PX.of[a.ci] : a.ci); let d = e.D.get(k); if (!d) e.D.set(k, (d = { k, v, nm: nameOf(a, v), st: noT(a.N[0]), amt: 0, as: [] })); d.amt += a.amt; d.as.push(a);
      if (v) { e.vv += a.amt; const q = vn.get(v.pi) || { nm: v.nm, n: 0, v: 0 }; q.n++; q.v += a.amt; vn.set(v.pi, q); }
    }
    const L = [...EVM.values()];
    L.forEach((e) => { e.DL = [...e.D.values()].sort((x, y) => (y.v ? 1 : 0) - (x.v ? 1 : 0) || y.amt - x.amt); e.full = (AKC.acts || []).filter((a) => (a.cp ? a.cp.no : 0) === e.no).length; });
    L.sort((x, y) => evOrd(x.no) - evOrd(y.no));
    const inA = new Set((AKC.acts || []).map((a) => a.i)), sc = avScope(), X = new Map();   // รายการของผู้เสียหายที่ไม่อยู่ในข้อมูลไลน์
    for (const a of AKC.all || []) { const v = V.get(accOf(a.i)); if (!v || inA.has(a.i)) continue; const q = X.get(v.pi) || { k: v.pi, v, nm: v.nm, st: noT(a.N[0]), amt: 0, is: [], t0: a.t, t1: a.t }; q.amt += a.amt; q.is.push(a.i); q.t1 = a.t; X.set(v.pi, q); }
    const LA = (DB.lineacts || []).find((z) => dg(z.acc) === dg((DB.accounts[AKV.ai] || {}).acc)), has = new Set((AKC.acts || []).map((a) => (a.cp ? a.cp.no : 0)));   // ครั้งที่เปิดรับผ่านบัญชีอื่น (ผู้ใช้ถาม 13 ธ.ค. 69 "ทำไมครั้งที่ 12-16 หายไปไหน") : แสดงเป็นกล่องเทา ไม่มีกรรมในบัญชีนี้
    const O = AKV.q || AKV.g || AKV.big || !LA ? [] : (LA.camps || []).filter((c) => c.oth && !has.has(c.no));
    return { L, O, vn, X: AKV.q || AKV.g ? [] : [...X.values()], sc };
  }
  function rcvs(P) {                                                     // ผู้รับเงินต่อ รายบุคคล (รวมจากชื่อ / เลขบัญชีชุดเดียวกับหน้าวิเคราะห์)
    const PX = typeof perIdx === "function" ? perIdx() : null, fi = window.famOn && famOn() ? famIds() : null, M_ = new Map();
    for (const i of P.LO) { const r = DB.tx[i], ci = r[4], id = fi ? fi.cpo[ci] : "", k = id && id !== "fdn" ? "i" + id : "u" + (PX ? PX.of[ci] : ci); let o = M_.get(k); if (!o) M_.set(k, (o = { k, nm: id && fi.ID.get(id) ? fi.ID.get(id).s : noT(cpN(ci)) || DB.cps[ci][0], g: DB.cps[ci][3], acs: new Map(), v: 0, is: [] })); o.v += r[3]; o.is.push(i); o.acs.set(DB.cps[ci][0] + DB.cps[ci][2], ci); }
    return [...M_.values()].sort((a, b) => b.v - a.v);
  }

  /* ---------- การเลือก ---------- */
  const cur = () => avSelN() || new Set();
  function put(S) {
    const by = new Map(); for (const a of AKC.acts || []) { const k = a.cp ? a.cp.no : 0, q = by.get(k) || [0, 0]; q[0]++; if (S.has(a.n)) q[1]++; by.set(k, q); }
    const on = [...by].filter(([, q]) => q[1]), whole = on.length && on.every(([k, q]) => k && q[0] === q[1]);
    AKV.cps = new Set(whole ? on.map(([k]) => k) : []); AKV.ex = new Set(); AKV.all = new Set(); avSet(whole ? [] : [...S]);
  }
  const flip = (as) => { const S = new Set(cur()), all = as.every((a) => S.has(a.n)); as.forEach((a) => (all ? S.delete(a.n) : S.add(a.n))); put(S); };

  /* ---------- วาด ---------- */
  const T = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}"${o.a ? ` text-anchor="${o.a}"` : ""} font-size="${o.s || 12}"${o.b ? ' font-weight="700"' : ""} fill="${o.c || C.tx}">${E(t)}</text>`; };
  const cbx = (x, y, st) => `<rect x="${x}" y="${y}" width="16" height="16" rx="4" fill="${st ? C.sel : "#fff"}" stroke="${st ? C.sel : "#90A4AE"}" stroke-width="1.5"/>${st === 2 ? `<path d="M${x + 3.6},${y + 8.4} l3,3.2 l6,-6.8" stroke="#fff" stroke-width="2.2" fill="none"/>` : st === 1 ? `<path d="M${x + 4},${y + 8} h8" stroke="#fff" stroke-width="2.4"/>` : ""}`;
  // เส้นหักมุมฉากแบบรวมเส้น : กล่องหลายกล่อง ⇄ เส้นตั้งกลาง ⇄ จุดเดียว (ห้ามกลับไปใช้เส้นโค้ง) ; L = [{y, w, c, dim}] ; m = รวมเข้า (มีหัวลูกศรที่ปลายรวม) / ไม่งั้น = แตกออก (หัวลูกศรทุกกล่อง)
  const hl = (x1, x2, y, w, c) => `<path d="M${x1.toFixed(1)},${y.toFixed(1)} H${x2.toFixed(1)}" stroke="${c}" stroke-width="${w.toFixed(1)}"/>`, ah = (x, y, w, c) => { const k = 8 + w * 0.9, n = k * 0.58; return `<path d="M${x.toFixed(1)},${y.toFixed(1)} l${-k.toFixed(1)},${-n.toFixed(1)} v${(2 * n).toFixed(1)} z" fill="${c}"/>`; };
  const bus = (L, x, bx, ex, ey, m, bw) => [1, 0].map((dm) => { const Q = L.filter((q) => !!q.dim === !!dm); if (!Q.length) return ""; const G_ = "#B0BEC5", cs = [...new Set(Q.map((q) => q.c))].sort((a, b) => (b === G_) - (a === G_)), c = cs[cs.length - 1], one = L.length === 1 && Math.abs(Q[0].y - ey) < 3, tw = Math.max(bw, Math.min(7, Math.max(...Q.map((q) => q.w)))); let g = "";
    if (one) g = m ? hl(x, ex - 7, ey, tw, c) + ah(ex, ey, tw, c) : hl(ex, x - 7, ey, tw, c) + ah(x, ey, tw, c);
    else { for (const k of cs) { const P_ = Q.filter((q) => q.c === k), y0 = Math.min(ey - tw / 2, ...P_.map((q) => q.y - q.w / 2)), y1 = Math.max(ey + tw / 2, ...P_.map((q) => q.y + q.w / 2)); g += `<path d="M${bx.toFixed(1)},${y0.toFixed(1)} V${y1.toFixed(1)}" stroke="${k}" stroke-width="${(k === G_ ? 2 : bw).toFixed(1)}"/>` + P_.map((q) => m ? hl(x, bx + bw / 2, q.y, q.w, k) : hl(bx - bw / 2, x - 7, q.y, q.w, k) + ah(x, q.y, q.w, k)).join(""); }
      g += m ? hl(bx - bw / 2, ex - 7, ey, tw, c) + ah(ex, ey, tw, c) : hl(ex, bx + bw / 2, ey, tw, c); }
    return `<g fill="none" opacity="${dm ? 0.2 : 0.92}">${g}</g>`; }).join("");
  const near = (L, y) => { const Q = L.filter((q) => !q.dim && Math.abs(q.y - y) <= 22).sort((p, q) => Math.abs(p.y - y) - Math.abs(q.y - y)); return Q.length ? Q[0].y : y; };   // จุดต่อเส้นตรงกับกล่องที่ใกล้ที่สุด = เส้นตรง ไม่หักมุม
  const acts_ = (as) => `${avDW("ฉ.", "")}${avSeq(as.map((a) => a.n).sort((x, y) => x - y))}`;
  function donBox(x, y, w, h, d, st, attr) {
    const v = !!d.v, am = avB(d.amt), aw = W_(am, 13, 1), tg = v ? W_("ผู้เสียหาย", 9.5, 1) + 12 : 0, tx = x + 30, nw = w - 30 - aw - 14 - (v ? tg + 6 : 0), nm = cut(d.nm, nw, 12.5, 1);
    const s2 = (d.as ? acts_(d.as) + " · " + (d.as.length > 1 ? `${d.as.length} กรรม` : avD(d.as[0].t, d.as[0].i)) : d.s2) + (v && d.st && d.st !== d.nm ? " · " + d.st : "");
    return `<g class="lnb" ${attr}><title>${E(`${d.st || d.nm}${v ? " (ผู้เสียหาย : " + d.v.full + ")" : ""} · ${am} บาท`)}</title><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${v ? C.vic : "#FFFDF6"}" stroke="${st ? C.sel : v ? C.vst : "#F3CF86"}" stroke-width="${st ? 2.4 : v ? 2 : 1.1}"${d.as ? "" : ' stroke-dasharray="5 4"'}/>${d.as ? cbx(x + 8, y + h / 2 - 8, st ? 2 : 0) : T(x + 16, y + h / 2 + 5, "–", { a: "middle", c: C.mut })}${T(tx, y + 16, nm, { s: 12.5, b: 1 })}${v ? `<rect x="${tx + W_(nm, 12.5, 1) + 6}" y="${y + 5}" width="${tg}" height="14" rx="7" fill="${C.out}"/>${T(tx + W_(nm, 12.5, 1) + 6 + tg / 2, y + 15.4, "ผู้เสียหาย", { s: 9.5, b: 1, c: "#fff", a: "middle" })}` : ""}${T(x + w - 9, y + 17, am, { s: 13, b: 1, a: "end", c: v ? C.out : "#8A5A00" })}${T(tx, y + 31, cut(s2, w - 42, 10.5), { s: 10.5, c: v ? "#6D4C41" : C.mut })}</g>`;
  }
  function evBox(x, y, w, h, e, st, sn) {
    const l2 = `${fmt0(e.as.length)} กรรม · ${avB(e.v)}`, d0 = tlIso(e.t0).slice(0, 10), d1 = tlIso(e.t1).slice(0, 10), l3 = e.cp && e.cp.a && typeof bqDr === "function" ? "เปิดรับ " + bqDr(e.cp.a, e.cp.b) : dTh(d0) + (d1 !== d0 ? " – " + dTh(d1) : "");   // วันเปิดรับชุดเดียวกับหน้าถังเงิน
    return `<g class="lnb" data-ln="e:${e.no}"><title>${E(`${e.no ? "ครั้งที่ " + e.no + " " : ""}${e.title || e.t}`)}</title><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${e.vv ? "#FFE0B2" : "#FFF3E0"}" stroke="${st ? C.sel : C.ev}" stroke-width="${st ? 2.6 : 1.6}"/>${cbx(x + 9, y + h / 2 - 8, st)}${T(x + 33, y + 18, cut(e.no ? `ครั้งที่ ${e.no} ${e.t}` : e.t, w - 42, 13, 1), { s: 13, b: 1 })}${T(x + 33, y + 35, l2, { s: 12, b: 1, c: C.hubT || "#BF360C" })}${T(x + 33, y + 50, cut(l3 + (st === 1 ? ` · เลือก ${sn}` : ""), w - 42, 10.5), { s: 10.5, c: C.mut })}</g>`;
  }
  function othBox(x, y, w, c) {                                          // ครั้งที่เปิดรับผ่านบัญชีอื่น
    const t = `ครั้งที่ ${c.no} ${(DB.rel && DB.rel.cases && DB.rel.cases[c.no]) || c.title || ""}`, a = `${c.name || ""} ${typeof fa === "function" && full(c.acc) ? fa(c.acc) : c.acc || ""}`.trim();
    return `<g><title>${E(`${c.title || ""} — เปิดรับผ่านบัญชี ${a} ไม่ใช่บัญชีที่วิเคราะห์ จึงไม่มีกรรมในบัญชีนี้`)}</title><rect x="${x}" y="${y}" width="${w}" height="44" rx="9" fill="#F5F7F9" stroke="#B0BEC5" stroke-width="1.3" stroke-dasharray="6 4"/>${T(x + 14, y + 18, cut(t, w - 28, 12.5, 1), { s: 12.5, b: 1, c: "#546E7A" })}${T(x + 14, y + 35, cut(`${c.a && typeof bqDr === "function" ? "เปิดรับ " + bqDr(c.a, c.b) + " · " : ""}เข้าบัญชี ${a}${c.line_n ? ` · ตามไลน์ ${fmt0(c.line_n)} ครั้ง ${avB(c.line_v)}` : ""}`, w - 28, 11), { s: 11, c: "#546E7A" })}</g>`;
  }
  const moreBox = (x, y, w, no, n, v, op) => `<g class="lnb" data-ln="m:${no}"><rect x="${x}" y="${y}" width="${w}" height="24" rx="8" fill="#fff" stroke="#CFD8DC" stroke-dasharray="4 3"/>${T(x + 30, y + 16, op ? "▴ ย่อรายชื่อ" : `▾ อีก ${fmt0(n)} ราย`, { s: 11.5, b: 1, c: C.sel })}${op ? "" : T(x + w - 9, y + 16, avB(v), { s: 11.5, a: "end", c: C.mut })}</g>`;
  function rcvBox(x, y, w, h, o) { const pc = typeof pcOn === "function" && pcOn() && !o.gray && o.acs && o.acs.size ? cpCol([...o.acs.values()][0]) : "";
    const am = avB(o.v), ac = o.acs ? (o.acs.size === 1 ? (() => { const c = DB.cps[[...o.acs.values()][0]]; return `${c[2] || ""} ${full(c[0]) && typeof fa === "function" ? fa(c[0]) : avAcc(c[0])}`.trim(); })() : `${o.acs.size} บัญชี`) : o.s2 || "", nn = `${fmt0(o.n || o.is.length)} ครั้ง`;
    return `<g class="lnb" data-ln="${o.ln || "r:" + E(o.k)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${o.gray ? "#F5F7F9" : pc ? pcTint(pc, 0.8) : "#E3F2FD"}" stroke="${o.gray ? "#B0BEC5" : pc || C.rcv}" stroke-width="${pc ? 1.8 : 1.3}"/>${T(x + 11, y + 17, cut(o.nm, w - 22 - W_(am, 13, 1) - 8, 12.5, 1), { s: 12.5, b: 1 })}${T(x + w - 10, y + 17, am, { s: 13, b: 1, a: "end", c: o.gray ? C.mut : C.out })}${T(x + 11, y + 33, ac, { s: 10.5, c: C.mut })}${T(x + w - 10, y + 33, nn, { s: 10.5, a: "end", c: C.mut })}${window.useMks && o.is ? useMks(x + w - 16 - W_(nn, 10.5), y + 30, 8, o.is, 2)[0] : ""}</g>`;
  }
  function draw(F_, W) { if (typeof pcOn === "function" && pcOn() && AKV.ai >= 0) { const c = accCol(AKV.ai); Object.assign(C, { in: PC_YELD, ev: "#CDA544", out: pcDeep(c), hubF: pcTint(c, 0.82), hubT: pcInk(c) }); }
    const M_ = model(F_), S = cur(), any = S.size > 0, P = avPot(), R = P ? rcvs(P) : [], mob = W < 760, A = DB.accounts[AKV.ai], openAll = !!(AKV.q || AKV.g || AKV.big) && F_.length <= 60;
    const st = (as) => { const n = as.filter((a) => S.has(a.n)).length; return n === 0 ? 0 : n === as.length ? 2 : 1; };
    const rows = M_.L.map((e) => { const vs = e.DL.filter((d) => d.v), ot = e.DL.filter((d) => !d.v), op = openAll || LS_.open.has(String(e.no)), k = op ? ot.length : ot.length <= OTHN + 1 ? ot.length : OTHN; return { e, show: vs.concat(ot.slice(0, k)), rest: ot.slice(k), op: op && !openAll && ot.length > OTHN + 1 }; });
    const RW_ = [...rows, ...M_.O.map((c) => ({ oth: c, e: { no: c.no } }))].sort((a, b) => evOrd(a.e.no) - evOrd(b.e.no));
    const mxD = Math.max(1, ...M_.L.flatMap((e) => e.DL.map((d) => d.amt))), lw = (v, m, a, b) => a + (b - a) * Math.sqrt(v / m);
    const DH = 38, G = 5, EH = 58, BG = 16; let s = "", ln = "", y = mob ? 8 : 34;
    const RS = LS_.rmore >= 1e6 ? R.length : RN + LS_.rmore, rs = R.slice(0, RS), rr = R.slice(RS), EX = P ? Object.values(P.EX).flat() : [], RL = rs.slice();
    if (rr.length) RL.push({ ln: "rm", nm: `ผู้รับรายอื่น ${fmt0(rr.length)} ราย`, s2: "▾ แสดงเพิ่ม 10", v: rr.reduce((t, o) => t + o.v, 0), n: rr.reduce((t, o) => t + o.is.length, 0), is: [], gray: 1 }); else if (LS_.rmore) RL.push({ ln: "rl", nm: "▴ ย่อรายชื่อผู้รับ", s2: "", v: R.reduce((t, o) => t + o.v, 0), n: P.LO.length, is: [], gray: 1 });
    if (EX.length) RL.push({ ln: "rx", nm: "ไม่นับเป็นกรรมฟอกเงิน", s2: "ค่าธรรมเนียม · บริจาค", v: EX.reduce((t, i) => t + DB.tx[i][3], 0), is: EX, gray: 1 });
    const hubT = [A.name || "", `${A.bank} ${typeof fa === "function" ? fa(A.acc) : A.acc}`], inV = P ? P.D : 0;
    if (mob) {
      for (const r of RW_) { if (r.oth) { s += othBox(2, y, W - 4, r.oth); y += 44 + BG - 4; continue; } const e = r.e, q = st(e.as), y0 = y; s += evBox(2, y, W - 4, EH, e, q, e.as.filter((a) => S.has(a.n)).length); y += EH + G; let yl = y;
        for (const d of r.show) { s += donBox(20, y, W - 22, DH, d, st(d.as), `data-ln="d:${e.no}|${d.k}"`); ln += `<path d="M10,${y + DH / 2} h10" stroke="${C.in}" stroke-width="${lw(d.amt, mxD, 1.4, 4).toFixed(1)}"/>`; yl = y + DH / 2; y += DH + G; }
        if (r.rest.length || r.op) { s += moreBox(20, y, W - 22, e.no, r.rest.length, r.rest.reduce((t, d) => t + d.amt, 0), r.op); yl = y + 12; ln += `<path d="M10,${y + 12} h10" stroke="#CFD8DC" stroke-width="1.4"/>`; y += 24 + G; }
        ln += `<path d="M10,${y0 + EH} V${yl}" stroke="${C.in}" stroke-width="1.8"/>`; y += BG - 4; }
      if (M_.X.length) { s += T(4, y + 12, "ผู้เสียหาย — รายการที่ไม่อยู่ในข้อมูลไลน์ (ไม่นับเป็นกรรม)", { s: 11.5, b: 1, c: C.mut }); y += 20; for (const d of M_.X) { s += donBox(2, y, W - 4, DH, Object.assign({ s2: xs2(d) }, d, { as: null }), 0, `data-ln="x:${d.k}"`); y += DH + G; } y += 8; }
      s += `<path d="M${W / 2},${y - 4} v16" stroke="${C.ev}" stroke-width="5"/><path d="M${W / 2},${y + 22} l-9,-11 h18 z" fill="${C.ev}"/>`; y += 24;
      s += `<g class="lnb" data-ln="h"><rect x="2" y="${y}" width="${W - 4}" height="66" rx="14" fill="${C.hubF || "#FFF8E1"}" stroke="${C.out}" stroke-width="3"/>${T(W / 2, y + 22, hubT[0], { a: "middle", s: 14, b: 1 })}${T(W / 2, y + 39, hubT[1], { a: "middle", s: 12, c: C.mut })}${T(W / 2, y + 56, `${any ? "ที่เลือก" : "ทุกเหตุการณ์"} ${fmt0(P ? P.acts.length : 0)} กรรม · ${avB(inV)}`, { a: "middle", s: 12, b: 1, c: C.hubT || "#BF360C" })}</g>`; y += 70;
      s += `<path d="M${W / 2},${y} v14" stroke="${C.out}" stroke-width="5"/><path d="M${W / 2},${y + 26} l-9,-11 h18 z" fill="${C.out}"/>`; y += 32; s += T(4, y + 8, `เงินออกในช่วงเดียวกัน ${P ? avB(P.OUT) : 0} บาท`, { s: 12, b: 1, c: C.out }); y += 16;
      for (const o of RL) { s += rcvBox(2, y, W - 4, 42, o); y += 46; }
      return { svg: ln + s, H: y + 6, W, M_ };
    }
    const w2 = Math.min(260, Math.max(206, W * 0.19)), x2 = 2, x1 = x2 + w2 + Math.max(44, W * 0.04), w1 = Math.min(330, Math.max(262, W * 0.265)), w4 = Math.min(300, Math.max(226, W * 0.225)), x4 = W - w4 - 2, r = 74, hx = (x1 + w1 + x4) / 2 + 6;   // x2 = เหตุการณ์ (ซ้ายสุด) · x1 = ผู้บริจาค
    const DL_ = []; for (const q of RW_) { if (q.oth) { s += othBox(x2, y, x1 + w1 - x2, q.oth); y += (RW_[RW_.indexOf(q) + 1] || {}).oth ? 51 : 44 + BG; continue; } const n = q.show.length, dh = n * (DH + G) - G + (q.rest.length || q.op ? 24 + G : 0), bh = Math.max(dh, EH); let yy = y + (bh - dh) / 2; const ey = y + (bh - EH) / 2, e = q.e, es = st(e.as), dim = any && !es, BL = [];
      for (const d of q.show) { const ds = st(d.as); s += donBox(x1, yy, w1, DH, d, ds, `data-ln="d:${e.no}|${d.k}"`); BL.push({ y: yy + DH / 2, w: 1.8, c: C.ev, dim: any && !ds }); DL_.push({ y: yy + DH / 2, w: lw(d.amt, mxD, 1.3, 8), c: C.in, dim: any && !ds }); yy += DH + G; }
      if (q.rest.length || q.op) { s += moreBox(x1, yy, w1, e.no, q.rest.length, q.rest.reduce((t, d) => t + d.amt, 0), q.op); if (q.rest.length) { BL.push({ y: yy + 12, w: 1.4, c: "#B0BEC5", dim }); DL_.push({ y: yy + 12, w: 1.6, c: "#B0BEC5", dim }); } }
      ln += bus(BL, x1 - 1, (x2 + w2 + x1) / 2, x2 + w2 + 2, near(BL, ey + EH / 2), 0, 1.8);   // เหตุการณ์ → ผู้บริจาคของเหตุการณ์นั้น (เส้นบาง = การจัดกลุ่ม ไม่ใช่เงิน)
      s += evBox(x2, ey, w2, EH, e, es, e.as.filter((a) => S.has(a.n)).length); y += bh + BG; }
    if (M_.X.length) { y += 2; s += T(x1 + 2, y + 10, "ผู้เสียหาย — รายการที่ไม่อยู่ในข้อมูลไลน์ (ไม่นับเป็นกรรม)", { s: 11.5, b: 1, c: C.mut }); y += 18; for (const d of M_.X) { s += donBox(x1, y, w1, DH, Object.assign({ s2: xs2(d) }, d, { as: null }), 0, `data-ln="x:${d.k}"`); y += DH + G; } }
    const hL = y, rh = 42, rT = RL.length * (rh + 6), hy = Math.min(Math.max(150, rT / 2 + 34), Math.max(150, hL / 2)), ry0 = Math.max(34, hy - rT / 2);
    const hi = near(DL_, hy), ci = Math.sqrt(r * r - (hi - hy) * (hi - hy)); ln += bus(DL_, x1 + w1 + 2, x1 + w1 + (hx - r - x1 - w1) * 0.45, hx - ci - 4, hi, 1, 4.5);
    const mxR = Math.max(1, ...RL.map((o) => o.v)); RL.forEach((o, k) => { s += rcvBox(x4, ry0 + k * (rh + 6), w4, rh, o); });
    if (RL.length) { const RY = RL.map((o, k) => ({ y: ry0 + k * (rh + 6) + rh / 2, w: lw(o.v, mxR, 1.5, 7), c: o.gray ? "#B0BEC5" : C.out })), ho = near(RY, hy), co = Math.sqrt(r * r - (ho - hy) * (ho - hy)); ln += bus(RY, x4 - 1, hx + r + (x4 - hx - r) * 0.5, hx + co + 2, ho, 0, 4.5); }
    s += `<g class="lnb" data-ln="h"><circle cx="${hx}" cy="${hy}" r="${r}" fill="${C.hubF || "#FFF8E1"}" stroke="${C.out}" stroke-width="4"/>${T(hx, hy - 24, cut(hubT[0], 2 * r - 26, 13, 1), { a: "middle", s: 13, b: 1 })}${T(hx, hy - 7, hubT[1], { a: "middle", s: 11, c: C.mut })}${T(hx, hy + 16, avB(inV), { a: "middle", s: 15, b: 1, c: C.hubT || "#BF360C" })}${T(hx, hy + 33, `${any ? "เลือก" : "ทั้งหมด"} ${fmt0(P ? P.acts.length : 0)} กรรม`, { a: "middle", s: 11, c: C.mut })}</g>`;
    s += T(hx, hy + r + 20, `ออกในช่วงเดียวกัน ${P ? avB(P.OUT) : 0}`, { a: "middle", s: 11.5, b: 1, c: C.out });
    const hd = (x, w, t) => T(x + w / 2, 16, t, { a: "middle", s: 13, b: 1, c: C.nav });
    return { svg: hd(x2, w2, "เหตุการณ์ที่เปิดรับ") + hd(x1, w1, avDW("ผู้บริจาค", "ผู้โอนเข้า")) + hd(hx - r, 2 * r, "บัญชีที่รับ") + hd(x4, w4, "ผู้รับเงินต่อ") + ln + s, H: Math.max(hL, ry0 + rT, hy + r + 34) + 6, W, M_ };
  }
  const xs2 = (d) => `${fmt0(d.is.length)} รายการ · ${avDay(d.t0)}${d.is.length > 1 ? " – " + avDay(d.t1) : ""}`;

  window.avLaneOn = () => typeof avNL === "function" && avNL() && avPotOn() && avScopes().length > 0 && AKV.pkv !== "t";
  window.avLaneSw = () => (avPotOn() && avScopes().length ? `<span class="seg lnsw"><button class="chip${AKV.pkv !== "t" ? " on" : ""}" data-ln="sw:">ผัง</button><button class="chip${AKV.pkv === "t" ? " on" : ""}" data-ln="sw:t">ตาราง</button></span>` : "");
  window.avLaneH = (F_) => {
    if (avTab() !== "pick") return "";                                   // แท็บอื่นเปิดอยู่ = ยังไม่วาด (avLaneFit วาดเมื่อเปิดแท็บ)
    const bx = document.getElementById("avL"), FR = !!document.getElementById("avLh"), W = Math.max(300, (bx && bx.clientWidth ? bx.clientWidth : (document.getElementById("main") || document.body).clientWidth - 30) - (FR ? 20 : 22), FR && window.innerWidth >= 760 ? 1080 : 0), D = draw(F_, W), S = cur(), vs = [...D.M_.vn.values()], va = vicActs(F_), vOn = va.length && va.every((a) => S.has(a.n)), sv = (AKC.acts || []).filter((a) => S.has(a.n)).reduce((t, a) => t + a.amt, 0);
    LS_.w = window.innerWidth;
    if (FR) return `<div class="lnw avkch1"><svg class="lnsvg" viewBox="0 0 ${D.W} ${Math.ceil(D.H)}" width="${D.W}" height="${Math.ceil(D.H)}" xmlns="http://www.w3.org/2000/svg" font-family="Sarabun, 'Leelawadee UI', Tahoma, sans-serif">${D.svg}</svg></div>`;   // หน้าต่างแบบเดียวกับผังเส้นเงิน (bucket.js bqFrm) : ปุ่มเลือก / ส่งออก อยู่แถบตั้งค่าซ้าย
    return `<div class="lnbar">${va.length ? `<button class="chip lnv${vOn ? " on" : ""}" data-ln="v" title="เลือก / เอาออกทุกกรรมของผู้เสียหาย">${IC("user", 14)} ผู้เสียหาย ${fmt0(vs.length)} ราย · ${fmt0(va.length)} กรรม · ${avB(va.reduce((t, a) => t + a.amt, 0))}</button>` : ""}<span class="lnsel">${S.size ? `เลือก <b>${fmt0(S.size)}</b> กรรม · <b>${avB(sv)}</b>` : "ยังไม่ได้เลือก = ทุกเหตุการณ์"}</span><span class="lngo">${S.size ? `<button class="ibx sm" data-avsc title="ล้างที่เลือก">${IC("reset", 15)}</button>` : ""}<button class="chip on" data-avtab="bk">ถังเงิน ›</button><button class="chip" data-avtab="lx">เรียงเส้นเงิน ›</button><button class="ibx sm" data-ln="png" title="ภาพ PNG">${IC("img", 15)}</button>${infoI("กดกล่องผู้บริจาค = เลือก / เอาออกทุกกรรมของคนนั้นในเหตุการณ์นั้น · กดกล่องเหตุการณ์ = ทั้งเหตุการณ์ · แล้วกด ถังเงิน / เรียงเส้นเงิน เพื่อไล่เงินของกรรมที่เลือก\nพื้นเหลืองขอบส้ม = ผู้เสียหาย (จับคู่ด้วยเลขบัญชีเต็มของบุคคลที่อยู่ในฐานะผู้เสียหาย หน้าคำให้การ) อยู่บนสุดของแต่ละเหตุการณ์ · เหตุการณ์เรียงตามเลขครั้งที่เปิดรับ (เลขเป็นลำดับที่พบในเอกสาร จึงอาจไม่ตรงลำดับวันที่ — ดูวันเปิดรับในกล่อง) · ฉ. = เลขกรรมฉ้อโกง\nผู้รับเงินต่อ = รายการโอนออกเข้าบัญชีบุคคล / นิติบุคคล และถอนเงินสด ในช่วงของเหตุการณ์ที่เลือก (ตาม statement) ไม่ใช่การระบุว่าเป็นเงินของผู้บริจาครายใด")}</span></div>
    <div class="lnw"><svg class="lnsvg" viewBox="0 0 ${D.W} ${Math.ceil(D.H)}" width="${D.W}" height="${Math.ceil(D.H)}" xmlns="http://www.w3.org/2000/svg" font-family="Sarabun, 'Leelawadee UI', Tahoma, sans-serif">${D.svg}</svg></div>`;
  };
  window.avLaneFit = () => { if (!avLaneOn()) return; const bx = document.getElementById("avL"), s = bx && bx.querySelector(".lnsvg"); if (!bx || !bx.clientWidth) return; if (!s || Math.abs(+s.getAttribute("width") - Math.max(bx.clientWidth - (document.getElementById("avLh") ? 20 : 22), document.getElementById("avLh") && window.innerWidth >= 760 ? 1080 : 0)) > 14) avList(); };
  /* ตัวเลือกกรรมกลาง ใช้ร่วมทุกแท็บของหน้า (ผู้ใช้สั่ง 13 ธ.ค. 69 "ติ๊กเลือกแล้วให้ระบบจำได้ … เลือกทั้งหมด / ยกเลิกทั้งหมด … เลือกตามเหตุการณ์ที่ ผสห. เข้าแจ้งความ") — แถบตั้งค่าซ้าย bucket.js bqSelH */
  const noOf = (a) => (a.cp ? a.cp.no : 0);
  window.avPick = { cur, put, flip, vic: () => vicActs(AKC.acts || []), vicEv: () => { const A = AKC.acts || [], N = new Set(vicActs(A).map(noOf)); return A.filter((a) => a.cp && N.has(a.cp.no)); }, name: (no, t) => (DB.rel && DB.rel.cases && DB.rel.cases[no]) || t || "",
    open: (on) => { if (on == null) return LS_.open.size > 0; LS_.open = new Set(on ? [...new Set((AKC.acts || []).map((a) => String(noOf(a))))] : []); LS_.rmore = on ? 1e6 : 0; avList(); } };
  function vicActs(F_) { const V = vics(); return F_.filter((a) => V.has(accOf(a.i))); }
  window.avLaneClick = (e) => {
    const b = e.target.closest("[data-ln]"); if (!b) return false; const [k, ...r] = b.dataset.ln.split(":"), v = r.join(":"), A = avFilt();
    if (k === "sw") { AKV.pkv = v; avList(); return true; }
    if (k === "d") { const [no, dk] = v.split("|"), ev = model(A).L.find((x) => String(x.no) === no), d = ev && ev.D.get(dk); if (d) flip(d.as); return true; }
    if (k === "e") { const ev = model(A).L.find((x) => String(x.no) === v); if (ev) flip(ev.as); return true; }
    if (k === "v") { const as = vicActs(A); if (as.length) flip(as); return true; }
    if (k === "m") { if (LS_.open.has(v)) LS_.open.delete(v); else LS_.open.add(v); avList(); return true; }
    if (k === "rm") { LS_.rmore += 10; avList(); return true; } if (k === "rl") { LS_.rmore = 0; avList(); return true; }
    if (k === "png") { const s = document.querySelector("#avL .lnsvg"); if (s) svgPng(s, fName(["ผังเลือกกรรม ผู้บริจาค-เหตุการณ์-ผู้รับเงินต่อ", avName()], "png", "")); return true; }
    if (k === "h") { const r0 = typeof accRows === "function" ? accRows().rows.find((x) => dg(x.acc) === dg(DB.accounts[AKV.ai].acc)) : null; if (r0 && typeof accDetail === "function") accDetail(r0.k); return true; }
    const P = avPot(), tx = (t, is, sub) => { if (is && is.length && window.famTx) famTx(t, is, sub); };
    if (k === "x") { const d = model(A).X.find((x) => String(x.k) === v); if (d) tx(`${d.nm} — รายการที่ไม่อยู่ในข้อมูลไลน์`, d.is, "เงินเข้าบัญชีนี้ที่ยังไม่พบในข้อมูลไลน์ / เอกสารผู้แจ้งความ จึงไม่นับเป็นกรรม"); return true; }
    if (k === "rx" && P) { tx("เงินออกที่ไม่นับเป็นกรรมฟอกเงิน", Object.values(P.EX).flat()); return true; }
    if (k === "r" && P) { const o = rcvs(P).find((x) => x.k === v); if (o) tx(`โอนออกให้ ${o.nm}`, o.is); return true; }
    return true;
  };
  window.avLaneRs = () => { LS_.open = new Set(); LS_.rmore = 0; };         // ปุ่ม กลับมุมมองเริ่มต้น (actview.js เรียก) : ย่อรายชื่อที่ขยายไว้
  window.addEventListener("resize", () => { clearTimeout(LS_.t); LS_.t = setTimeout(() => { const s = document.querySelector("#avL .lnsvg"); if (s && s.getClientRects().length && Math.abs(window.innerWidth - (LS_.w || 0)) > 12) avList(); }, 160); });
  const css = document.createElement("style"); css.textContent = `.lnbar{position:sticky;top:0;z-index:6;display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:var(--card,#fff);padding:8px 2px;border-bottom:1px solid var(--line,#E3E8EF)}.lnv{background:#FFE9A8!important;border:2px solid #E65100!important;color:#7A2E00!important;font-weight:700}.lnv.on{background:#E65100!important;color:#fff!important}.lnsel{font-size:.95rem}.lngo{margin-left:auto;display:flex;align-items:center;gap:6px}.lnw{overflow-x:auto;margin-top:8px;background:#fff;border-radius:10px}.lnsvg{display:block;max-width:none}.lnb{cursor:pointer}.lnb:hover>rect:first-of-type,.lnb:hover>circle{filter:brightness(.97)}.avkbar{flex-wrap:wrap;gap:6px}.lnsw{margin-right:6px;display:inline-flex}.lnsw .chip{white-space:nowrap;padding:4px 12px!important;min-height:32px!important}@media(max-width:760px){.lngo{margin-left:0;width:100%}.lngo .chip{flex:1;justify-content:center}.lnbar{top:54px}}`;
  document.head.appendChild(css);
})();
