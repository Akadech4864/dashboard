/* pglink.js — สิ่งที่เลือกไว้ใช้ต่อกันทุกหน้า (ผู้ใช้สั่ง 13 ธ.ค. 69 "ทุกแบบทุกฟังชั่นต้องลิงก์กัน") ; เฉพาะเว็บที่เปิด per
   ใช้ต่อกัน 2 อย่าง : ช่วงเวลา / ครั้งที่เปิดรับ (R) และ บัญชี-บุคคล (A) ระหว่าง วิเคราะห์เส้นเงิน · ไล่เงินเรียงกรรม · ผู้ถือบัญชี · เครือข่ายบัญชี · บุคคล
   หลัก : ออกจากหน้าใด เทียบกับตอนเข้า — ผู้ใช้เปลี่ยนอะไร หน้าถัดไปที่เปิดใช้ค่านั้น (ไม่เปลี่ยน = ไม่แตะหน้าอื่น) ; เปิดหน้าด้วยปุ่มที่กำหนดตัวกรองมาให้ = ใช้ค่าของปุ่ม ;
   ปุ่มย้อนกลับของเบราว์เซอร์ หลังเปิดด้วยปุ่มแบบนั้น = หน้าเดิมคงเดิม ; ปิดได้ที่ ตั้งค่า › ใช้สิ่งที่เลือกต่อกันทุกหน้า (PREF.pgLink)
   ห้ามเขียนชื่อบุคคล / คดี ในไฟล์นี้ */
(function () {
  const on = () => typeof nuOn === "function" && nuOn() && typeof PREF !== "undefined" && PREF.pgLink !== false && DB && DB.tx;
  const FC = { r: { v: 0 }, a: { v: 0 } }, LAST = {}, SEEN = {}, NM = { ana: "วิเคราะห์เส้นเงิน", acts: "ไล่เงินเรียงกรรม", dev: "ผู้ถือบัญชี", net: "เครือข่ายบัญชี", acct: "บุคคล" }; let PREV = "", FOBJ = null;
  const full = (a, b) => !a || !b || (a <= DB.lo && b >= DB.hi), rk = (a, b) => (full(a, b) ? "all" : a + "|" + b), clamp = (d) => (d < DB.lo ? DB.lo : d > DB.hi ? DB.hi : d);
  const evs = () => { const L = []; for (const x of DB.lineacts || []) for (const c of x.camps || []) if (c.no && c.a) L.push({ no: +c.no, t: (DB.rel && DB.rel.cases && DB.rel.cases[c.no]) || (c.alias || [])[0] || c.title || "", a: c.a, b: c.until ? avDayB(c.until) : c.b || c.a }); return L.sort((x, y) => evOrd(x.no) - evOrd(y.no)); };
  const rLab = (r) => { if (r === "all") return "ทุกช่วงเวลา"; const [a, b] = r.split("|"), e = evs().find((x) => x.a === a && x.b === b); return (e ? `ครั้งที่ ${e.no} ${e.t} · ` : "") + `${dtD(a)} – ${dtD(b)}`; };
  const aLab = (L) => { const S = pcX().S, P = [...new Set(L.map((i) => S.of[i]))]; return P.length === 1 ? S.L[P[0]].name + (L.length > 1 ? ` ${L.length} บัญชี` : " " + DB.accounts[L[0]].bank + " " + DB.accounts[L[0]].acc) : `${P.length} คน ${L.length} บัญชี`; };
  const ak = (L) => [...new Set(L)].sort((x, y) => x - y).join(",");
  const avReady = () => { if (AKV.ai < 0 || !DB.accounts[AKV.ai]) AKV.ai = avDefAi(); const h = (DB.lineacts || []).some((x) => dg(x.acc) === dg(DB.accounts[AKV.ai].acc)); if (!AKV.m || (AKV.m === "ln" && !h)) AKV.m = h ? "ln" : "all"; avActs(AKV.ai); return avNL() && avPotOn() ? avScopes().filter((x) => x.cp) : []; };
  const MA = () => window.maPg && maPg.on();                            // เว็บคดีต้นแบบ : หน้าไล่เงินเรียงกรรมของ mainacts.js
  const PG = {                                                            // หน้า -> อ่านค่า / ใส่ค่า
    ana: {
      get: () => { if (typeof F === "undefined" || !F) return null; const one = !(F.gx && F.gx.size) && !(F.cpa && F.cpa.size) && !(F.cpg && F.cpg.size) && !F.q && !F.dn; return { r: rk(F.from, F.to), a: one && F.accs.size ? ak(F.accs) : "", s: F.ak && F.ak.length ? "ak:" + F.ak.join(",") : "" }; },
      r: (r) => { if (!F) return false;
        if (FC.r.from === "acts" && (AKV.sel || []).length && typeof akUse === "function" && AKV.ai === akAi() && !(AKV.cps && AKV.cps.size)) { const L = AKV.sel.slice().sort((x, y) => x - y).map((n) => "f" + n); if (F.ak && F.ak.join() === L.join()) return false; FHIST.push(fSnap()); akUse(L); return true; }   // เลือกรายกรรมไว้ = หน้าวิเคราะห์แสดงกรรมเดียวกัน
        const [a, b] = r === "all" ? [DB.lo, DB.hi] : r.split("|").map(clamp); if (F.from === a && F.to === b) return false; FHIST.push(fSnap()); F.from = a; F.to = b; return true; },
      a: (L) => { if (!F) return false; if (ak(F.accs) === ak(L) && !F.cpa.size) return false; FHIST.push(fSnap()); F.accs = new Set(L); F.gx = new Set(); F.cpa = new Set(); F.cpg = new Set(); F.q = ""; F.dn = false; return true; } },
    acts: {
      get: () => { if (MA()) return maPg.get(); if (!AKV.init1 || AKV.ai < 0 || !avNL()) return null; const S = avReady(), no = new Set(AKV.cps || []); (AKV.sel || []).forEach((n) => { const a = AKC.acts[n - 1]; if (a && a.cp) no.add(a.cp.no); }); const W = S.filter((x) => no.has(x.cp)); return { r: W.length ? rk(W.reduce((m, x) => (x.a < m ? x.a : m), W[0].a), W.reduce((m, x) => (x.b > m ? x.b : m), W[0].b)) : "all", a: String(typeof BQS !== "undefined" && BQS.sel >= 0 ? BQS.sel : AKV.ai), s: [...no].sort().join(",") + "/" + (AKV.sel || []).join(",") }; },
      r: (r) => { if (MA()) return maPg.r(r); const S = avReady(); if (!S.length) return false; let W = [];
        if (FC.r.from === "ana" && /^ak:.*[cf]\d/.test(FC.r.s || "") && AKV.ai === akAi()) { const L = FC.r.s.slice(3).split(","), no = (k) => L.filter((x) => x[0] === k).map((x) => +x.slice(1)), C = no("c"), Z = no("f"); if ([...(AKV.cps || [])].join() === C.join() && (AKV.sel || []).join() === Z.join()) return false; AKV.cps = new Set(C); AKV.sel = Z; AKV.ex = new Set(); AKV.all = new Set(); AKV.init1 = 1; if (!AKV.tab) AKV.tab = typeof avBqH === "function" ? "bk" : "lx"; return true; }   // เลือกกรรมไว้ในหน้าวิเคราะห์ = กรรมเดียวกัน
        if (r !== "all") { const [a, b] = r.split("|"); W = S.filter((x) => x.a === a && x.b === b); if (!W.length) W = S.filter((x) => x.a <= b && x.b >= a); if (!W.length) { toast(`${rLab(r)} — ไม่มีการเปิดรับผ่านบัญชีนี้ หน้านี้คงครั้งที่เลือกไว้เดิม`); return false; } }
        AKV.cps = new Set(W.length === S.length ? [] : W.map((x) => x.cp)); AKV.sel = []; AKV.ex = new Set(); AKV.all = new Set(); AKV.init1 = 1; if (!AKV.tab) AKV.tab = typeof avBqH === "function" ? "bk" : "lx"; return true; },
      a: (L) => {                                                          // บัญชีที่มีเงินบริจาคตามไลน์ = บัญชีที่วิเคราะห์ ; บัญชีอื่น = เลือกถังของบัญชีนั้นในผัง (มีเงินของกรรมที่เลือกไปถึง)
        if (MA()) return maPg.a(L); const i = L.find((ai) => (DB.lineacts || []).some((x) => dg(x.acc) === dg(DB.accounts[ai].acc)));
        if (i == null) { if (typeof bqRT !== "function" || !avReady().length) return false; if (!AKV.init1) { AKV.init1 = 1; AKV.tab = AKV.tab || "bk"; if (!avSelLoad()) { const d = avDefCamp(); if (d) AKV.cps = new Set([d]); } } const T = bqRT(bqData(), bqCur()), n = T && T.nodes.find((z) => L.includes(z.ai)); if (!n) return { no: "ยังไม่พบเงินของกรรมที่เลือกไปถึงบัญชีนี้" }; if (BQS.sel === n.ai) return false; BQS.sel = n.ai; BQS.pk = n.ai === AKV.ai ? "" : "n:" + n.ai; return true; }
        if (typeof BQS !== "undefined" && BQS.sel >= 0 && BQS.sel !== i) { BQS.sel = i; BQS.pk = ""; if (i === AKV.ai) return true; }
        if (i === AKV.ai) return false; AKV.ai = i; AKV.m = ""; AKV.sc = ""; AKV.sel = []; AKV.cps = new Set(); AKV.ex = new Set(); AKV.all = new Set(); return true; } },
    dev: {
      get: () => { if (!DB.dg || DVS.a < 0) return null; const x = DB.accounts.findIndex((z) => dg(z.acc) === dg(DB.dg.accs[DVS.a].acc)); return { r: rk(DVS.from, DVS.to), a: x >= 0 ? String(x) : "" }; },
      r: (r) => { if (!DB.dg) return false; const [a, b] = r === "all" ? ["", ""] : r.split("|"); if (DVS.from === a && DVS.to === b) return false; DVS.from = a; DVS.to = b; return true; },
      a: (L) => { if (!DB.dg) return false; const K = L.map((i) => DB.dg.accs.findIndex((z) => dg(z.acc) === dg(DB.accounts[i].acc))).filter((i) => i >= 0); if (!K.length || K.includes(DVS.a)) return false; const n = new Map(); DB.dg.ev.forEach((e) => n.set(e[0], (n.get(e[0]) || 0) + (e[2] ? 1 : 0))); DVS.a = K.sort((x, y) => (n.get(y) || 0) - (n.get(x) || 0))[0]; DVS.day = -1; return true; } },
    net: {
      get: () => { if (!NV) return null; const L = NV.S.map((k) => DB.accounts.findIndex((_, i) => acK(i) === k)); return { r: rk(NV.from, NV.to), a: L.length && L.every((i) => i >= 0) ? ak(L) : "" }; },
      r: (r) => { nvInit(); const [a, b] = r === "all" ? [DB.lo, DB.hi] : r.split("|").map(clamp); if (NV.from === a && NV.to === b) return false; NV.from = a; NV.to = b; return true; },
      a: (L) => { nvInit(); const K = L.slice(0, NV_SMAX).map(acK); if (K.every((k) => NV.S.includes(k))) return false; const h = typeof startAi === "function" ? startAi() : -1; NV.S = K.length > 1 ? K : [...new Set([...(h >= 0 ? [acK(h)] : []), ...K, ...(h >= 0 ? [] : NV.S)])].slice(0, NV_SMAX); return true; } },   // บัญชีเดียว = คู่กับบัญชีเริ่มต้นของคดี
    acct: {
      get: () => { if (!window.ppAis) return null; const c = window.famCase && DB.rel ? famCase() : "", e = c && evs().find((x) => String(x.no) === c); return { r: window.famCase && DB.rel ? (e ? rk(e.a, e.b) : "all") : null, a: window.PPSEL ? ak(ppAis(PPSEL)) : "", s: window.PPSEL || "" }; },
      r: (r) => { if (ACS !== "ppl" || !window.famCase || !DB.rel) return false; const e = r === "all" ? { no: "" } : evs().find((x) => rk(x.a, x.b) === r); if (!e || famCase() === String(e.no)) return false; famCase(e.no); return true; },
      a: (L, back) => { if (back || ACS !== "ppl" || !window.ppKeyOf || innerWidth <= 1000) return false; const k = ppKeyOf(L); if (!k || k === window.PPSEL) return false; window.PPSEL = k; return true; } } };
  const put = (d, val, from, jump, s) => { if (val == null || val === "") return; FC[d] = { v: FC[d].v + 1, val, from, jump: !!jump, s: s || "" }; };
  function leave(p) { const g = PG[p] && PG[p].get(); if (!g) return; const l = LAST[p] || {}; if (g.r != null && (g.r !== l.r || (g.s || "") !== (l.s || ""))) put("r", g.r, p, 0, g.s); if (g.a !== l.a) put("a", g.a, p); LAST[p] = g; SEEN[p] = { r: FC.r.v, a: FC.a.v }; }
  function enter(p, back) {
    const P = PG[p]; if (!P) return ""; const s = SEEN[p] || { r: 0, a: 0 }, g = P.get(), l = LAST[p], T = [];
    const fresh = p === "ana" && FOBJ && F !== FOBJ, jmp = g && l && (g.r !== l.r || (g.s || "") !== (l.s || "") || g.a !== l.a), first = g && !l && p !== "ana" && (p !== "acct" || g.s);   // ตัวกรองถูกกำหนดมาจากปุ่มของหน้าอื่น
    if (fresh || jmp || first) { if (g.r != null && g.r !== "all" && (!l || g.r !== l.r)) put("r", g.r, p, 1, g.s); if (g.a && (!l || g.a !== l.a)) put("a", g.a, p, 1); SEEN[p] = { r: FC.r.v, a: FC.a.v }; return ""; }
    try {
      if (P.r && FC.r.v > s.r && FC.r.from !== p && !(back && FC.r.jump) && P.r(FC.r.val)) T.push([FC.r.from, rLab(FC.r.val)]);
      if (FC.a.v > s.a && FC.a.from !== p && !(back && FC.a.jump)) { const L = FC.a.val.split(",").map(Number), x = P.a(L, back); if (x) T.push([FC.a.from, aLab(L) + (x.no ? " — " + x.no : "")]); }
    } catch (e) { console.warn("pglink", e); }
    SEEN[p] = { r: FC.r.v, a: FC.a.v }; return T.length ? `ใช้ต่อจากหน้า ${NM[T[0][0]] || ""} : ${T.map((x) => x[1]).join(" · ")}` : "";
  }
  if (typeof render === "function") { const r0 = render; render = function () {
    let msg = ""; const t = TAB === "acct" && ACS !== "ppl" ? "acct-" : TAB, ch = on() && t !== PREV;   // หน้าย่อย บุคคล นับเป็นหน้าของตัวเอง (สลับจากตารางบัญชีแล้วต้องได้สิ่งที่เลือกไว้)
     if (ch) { try { if (PREV) leave(PREV); msg = enter(t, typeof VPOP !== "undefined" && VPOP); } catch (e) { console.warn("pglink", e); } }
    const x = r0.apply(this, arguments);
    if (ch) { PREV = t; FOBJ = typeof F !== "undefined" ? F : null; try { const g = PG[t] && PG[t].get(); if (g) LAST[t] = g; } catch (e) { } if (msg) setTimeout(() => toast(msg), 60); }
    return x; }; }
  window.pgLinkTest = () => ({ FC, LAST, SEEN, PREV });
})();
