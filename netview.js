/* เครือข่ายบัญชี — ตัวเชื่อมร่วม / เส้นทางระหว่างบัญชี / บัญชีศูนย์กลาง (betweenness) ; ผู้ใช้เลือกแบบ C (ผสม) 7 ธ.ค. 69
   ไฟล์นี้อ่านข้อมูลอย่างเดียว (DB.tx) : ไม่แก้ตัวกรองหน้าวิเคราะห์ เว้นแต่ผู้ใช้กดชิป "ตัวเชื่อมร่วม" (netPick) หรือปุ่มไปหน้าวิเคราะห์
   - pNet()        หน้า "เครือข่ายบัญชี" (เมนู สืบสวนเส้นเงิน) 3 แท็บ ; กดกล่อง / แถว = หน้าต่างชาร์ตเฉพาะ (nvFocus) : ชาร์ต + ตารางรายการครบทุกแถว + Excel + ไปหน้าวิเคราะห์
   - netCpaRow()   แถว "ตัวเชื่อมร่วม" ในแผงตัวกรองคู่โอนของหน้าวิเคราะห์ (เรียกจาก cpaPaint) ; netPick() เลือก / เอาออกทั้งชุด ; netFromAna() เปิดหน้าเครือข่ายด้วยบัญชีที่เลือก
   กราฟ : โหนด = บัญชี (คีย์เดียวกับตัวกรองคู่โอน acK / cpK) ; เส้น = ทิศเงิน ผู้โอน → ผู้รับ ; คู่ที่เห็นจาก 2 statement ใช้ยอดฝั่งที่มากกว่า
   ไม่นับ ถอน-ฝากเงินสด / ไม่ระบุบัญชีคู่โอน / ยอดรวมรายเดือนผู้บริจาค (กลุ่ม cash noacc don ; ประเภทรายการ 4)
   ห้ามเขียนชื่อบุคคล / ชื่อคดีในไฟล์นี้ (ไฟล์สาธารณะ) — ป้ายทั้งหมดมาจากข้อมูลที่เข้ารหัส */
const NV_SKIPG = ["cash", "noacc", "don"], NV_MERG = ["per", "inv"], NV_MINS = [0, 10000, 50000, 100000, 500000, 1000000];
const NV_TOP = 40, NV_PTOP = 25, NV_PCAP = 3000, NV_STEP = 3e6, NV_SMAX = 8, NV_EGO = 12;
const NV_PAT = {
  r: ["รับ-ส่ง (เรียงเวลา)", "#C62828", "รับเงินจากบัญชีที่เลือกบัญชีหนึ่ง แล้วโอนให้อีกบัญชีที่เลือก โดยมีรายการโอนออกเกิดหลังรายการรับ (ส่งต่อตามลำดับเวลา)"],
  a: ["ผู้รับร่วม", "#1565C0", "รับเงินจากบัญชีที่เลือกตั้งแต่ 2 บัญชี"],
  b: ["ผู้โอนร่วม", "#2E7D32", "โอนเงินให้บัญชีที่เลือกตั้งแต่ 2 บัญชี"],
  m: ["รับ-ส่ง (เวลาไม่เรียง)", "#8D6E63", "รับจากบัญชีหนึ่งและโอนให้อีกบัญชี แต่รายการโอนออกเกิดก่อนรายการรับ"],
};
const NV_PF = {                                                          // ตัวกรองลักษณะตัวเชื่อมร่วม (ผู้ใช้ขอ 9 ธ.ค. 69 : เฉพาะรับ-ส่ง / รับ-ส่งเรียงเวลา)
  rs: ["รับ-ส่ง ทั้งหมด", ["r", "m"], "#AD1457", "รับเงินจากบัญชีที่เลือกบัญชีหนึ่ง และโอนให้อีกบัญชีที่เลือก (ทั้งเรียงเวลาและเวลาไม่เรียง)"],
  r: ["รับ-ส่ง (เรียงเวลา)", ["r"], NV_PAT.r[1], NV_PAT.r[2]],
  m: ["รับ-ส่ง (เวลาไม่เรียง)", ["m"], NV_PAT.m[1], NV_PAT.m[2]],
  a: ["ผู้รับร่วม", ["a"], NV_PAT.a[1], NV_PAT.a[2]],
  b: ["ผู้โอนร่วม", ["b"], NV_PAT.b[1], NV_PAT.b[2]],
};
let NV = null, NVG = null, NVX = null, NVA = null, NVF = null, NVT = 0;
const nvXl = (t) => ({ xl: () => ["เครือข่ายบัญชี - " + t, fList(NV.S.map((k) => { const x = NVG && nvKeyLab(NVG, k); return x ? x.lab || String(x) : k; }), 3)], xlr: () => fRange(NV.from, NV.to) });   // ชื่อไฟล์ Excel (8 ธ.ค. 69)
Object.assign(ICP, { net: '<circle cx="5" cy="12" r="2.4"/><circle cx="19" cy="5" r="2.4"/><circle cx="19" cy="19" r="2.4"/><circle cx="12.5" cy="12" r="1.7"/><path d="M7.4 12h3.4M14 11l3.1-4.2M14 13l3.1 4.2"/>' });
(() => {                                                                 // เมนู : ต่อจาก "วิเคราะห์เส้นเงิน" (ไฟล์นี้โหลดไม่ได้ = ไม่มีเมนู)
  if (!TABS.some((t) => t[0] === "net")) TABS.splice(TABS.findIndex((t) => t[0] === "ana") + 1, 0, ["net", "เครือข่ายบัญชี", "net"]);
  if (typeof GROUPS !== "undefined") { const g = GROUPS.find((x) => x[1].includes("ana")); if (g && !g[1].includes("net")) g[1].splice(g[1].indexOf("ana") + 1, 0, "net"); }
})();

/* ---------- กราฟ ---------- */
const nvGc = (g) => DB.groups[g][0];
const nvAcc = (s) => String(s || "").replace(/^(x+\d+)-\d+$/i, "$1");    // เลข "-k" ท้ายเลขท้ายคู่โอน = เลขแยกชื่อของทะเบียน ไม่ใช่เลขบัญชี
const nvCut = (s, n) => { s = String(s || ""); return s.length > n ? s.slice(0, Math.max(1, n - 1)) + "…" : s; };
const nvLoose = (s) => { const t = nkL(String(s || "").replace(/\+\+.*$/, "")).replace(/[.\-()'"]/g, "").toLowerCase(); return t.length >= 6 && !/^\d+$/.test(t) ? t : ""; };
function nvGraph(o) {                                                    // o = {from, to, min, mg} ; แคชตามช่วงวันที่ / ยอดขั้นต่ำ / รวมชื่อ
  const key = [o.from, o.to, o.min || 0, o.mg ? 1 : 0, typeof hidKey === "function" ? hidKey() : ""].join("|");   // + บัญชีที่ซ่อน
  if (NVG && NVG.key === key) return NVG;
  cpaiInit();
  const a = day2min(o.from), b = day2min(o.to) + 1440, id = new Map(), K = [], AI = [], CI = [], GG = [], MEM = [], MK = new Map();
  const add = (k, ai, ci, g, nm) => { let x = id.get(k); if (x != null) { if (ai >= 0 && AI[x] < 0) AI[x] = ai; return x; }
    const l = o.mg ? nvLoose(nm) : ""; if (l && MK.has(l)) { x = MK.get(l); id.set(k, x); MEM[x].push(k); if (ai >= 0 && AI[x] < 0) AI[x] = ai; return x; }
    x = K.length; K.push(k); AI.push(ai); CI.push(ci); GG.push(g); MEM.push([k]); id.set(k, x); if (l) MK.set(l, x); return x; };
  DB.accounts.forEach((ac, ai) => add(acK(ai), ai, -1, ac.g, ac.name));   // บัญชีที่มี statement ก่อน (เป็นตัวแทนเมื่อรวมชื่อ)
  const EM = new Map(), eU = [], eV = [], eS = [], eSn = [], eR = [], eRn = [], eT = [];
  for (let i = 0; i < DB.tx.length; i++) {
    const r = DB.tx[i]; if (r[2] === 4 || r[1] < a || r[1] >= b || r[3] < (o.min || 0) || (typeof hidSkip === "function" && hidSkip(r[0]))) continue;
    const ci = DB.txq && DB.txq[i] ? DB.txo[i] : r[4], c = DB.cps[ci]; if (!c || NV_SKIPG.includes(nvGc(c[3])) || (!c[0] && !c[1])) continue;
    const ca = CPAI.get(ci), y = add(cpK(ci), ca != null ? ca : -1, ci, c[3], c[1]), x = id.get(acK(r[0])); if (y === x) continue;
    const inn = IN_K.includes(r[2]), u = inn ? y : x, v = inn ? x : y, ek = u * 2097152 + v;
    let e = EM.get(ek); if (e == null) { e = eU.length; EM.set(ek, e); eU.push(u); eV.push(v); eS.push(0); eSn.push(0); eR.push(0); eRn.push(0); eT.push([]); }
    const n = r[5] || 1; if (inn) { eR[e] += r[3]; eRn[e] += n; } else { eS[e] += r[3]; eSn[e] += n; } eT[e].push(i);
  }
  const n = K.length, out = Array.from({ length: n }, () => []), inn = Array.from({ length: n }, () => []), sIn = new Float64Array(n), sOut = new Float64Array(n);
  const W = eU.map((_, e) => Math.max(eS[e], eR[e])), C = eU.map((_, e) => Math.max(eSn[e], eRn[e]));
  for (let e = 0; e < eU.length; e++) { out[eU[e]].push(e); inn[eV[e]].push(e); sOut[eU[e]] += W[e]; sIn[eV[e]] += W[e]; }
  const stm = [...new Set(AI.map((v, x) => (v >= 0 ? x : -1)).filter((x) => x >= 0))];
  NVG = { key, o, n, K, id, AI, CI, GG, MEM, eU, eV, W, C, eT, out, inn, sIn, sOut, stm, ET: [], INF: [], U: null, SX: null };
  return NVG;
}
function nvTimes(G, e) { let t = G.ET[e]; if (!t) t = G.ET[e] = Float64Array.from(G.eT[e].map((i) => DB.tx[i][1] + Math.max(0, txSec(i)) / 60)).sort(); return t; }
function nvUnd(G) {                                                      // เพื่อนบ้านไม่ซ้ำ (ไม่ดูทิศ) : [โหนด, เส้นที่ยอดมากสุด, ทิศ]
  if (G.U) return G.U; const U = Array.from({ length: G.n }, () => new Map());
  for (let e = 0; e < G.eU.length; e++) { const u = G.eU[e], v = G.eV[e];
    for (const [p, q, d] of [[u, v, 1], [v, u, -1]]) { const o = U[p].get(q); if (!o || G.W[e] > G.W[o[1]]) U[p].set(q, [q, e, d]); } }
  return (G.U = U.map((m) => [...m.values()]));
}
function nvInf(G, x) {
  let I = G.INF[x]; if (I) return I; const ai = G.AI[x], n = G.MEM[x].length;
  if (ai >= 0) { const a = DB.accounts[ai]; I = { lab: a.name || `${a.bank} ${a.acc}`, sub: `${a.bank} ${a.acc}`, col: accCol(ai), g: a.g, stm: true, n }; }
  else { const c = DB.cps[G.CI[x]], ac = nvAcc(c[0]); I = { lab: c[1] || (ac ? `${c[2] || ""} ${ac}`.trim() : DB.groups[c[3]][1].split(" (")[0]), sub: `${c[2] || ""} ${ac}`.trim(), col: cpCol(G.CI[x]), g: c[3], stm: false, n, uk: window.useKind ? useKind(c[0], c[1]).slice(2) : "" }; }
  return (G.INF[x] = I);
}
/* เลขท้ายบัญชีบนป้าย (เว็บ per) : ยอดเป็นของคู่บัญชี ไม่ใช่ยอดรวมของคน ต้องบอกเลขกำกับ */
const nvAc = (G, x) => { if (!(typeof perOn === "function" && perOn())) return ""; const I = nvInf(G, x), m = String(I.sub || "").match(/^(\S+)\s+(\S+)$/); return I.n > 1 ? ` (${I.n} บัญชี)` : m && m[2].length >= 9 ? ` ${esc(m[1])} …${esc(m[2].slice(-4))}` : ""; };
const nvGl = (g) => DB.groups[g][1].split(" (")[0];
const nvKeys = (G, xs) => xs.flatMap((x) => G.MEM[x]);
/* ร้านค้า / บัญชีกลาง ที่ไม่นับเป็นตัวเชื่อม (ผู้ใช้สั่ง 7 ธ.ค. 69 แบบ ก + ค) : เดิมตัดได้เฉพาะกลุ่ม per / inv
   (ก) DB.hub จาก spend_types.hub_index (build_data) = ร้านค้าเครือ / ตัวกลางรับชำระเงิน / หน่วยงานรัฐ / ธนาคาร / มูลนิธิ ฯลฯ ในกลุ่มที่ยังไม่ระบุตัว
   (ค) ผู้ตรวจกด ไม่นับ / นับกลับ รายบัญชี -> เก็บในเครื่อง (cib_nvov : คีย์ = cpK ; 1 = ไม่นับ / 0 = นับกลับ) ; บัญชีที่มี statement นับเสมอ */
const NV_AUTOG = ["oth", "opr", "oco", "per", "inv", "pub"];
let NVOV = null, NVOV_V = 0, NVHUB = null;
function nvOv() { if (!NVOV) { NVOV = new Map(); try { const o = JSON.parse(localStorage.getItem("cib_nvov") || "{}"); for (const k in o) NVOV.set(k, o[k] ? 1 : 0); } catch (e) { } } return NVOV; }
function nvOvSave() { NVOV_V++; try { localStorage.setItem("cib_nvov", JSON.stringify(Object.fromEntries(nvOv()))); } catch (e) { } }
function nvOvSet(k, val) { const M = nvOv(); if (val == null) M.delete(k); else M.set(k, val ? 1 : 0); nvOvSave(); }
function nvOvReset() { nvOv().clear(); nvOvSave(); }
const nvOvN = (val) => { let n = 0; for (const x of nvOv().values()) if (x === val) n++; return n; };
function nvHub(ci) { if (!NVHUB) { NVHUB = new Map(); const H = DB.hub; if (H && H.c) for (const [c, k] of H.c) NVHUB.set(c, H.k[k] || ""); } return NVHUB.get(ci) || ""; }
function nvWhy(G, x) {                                                   // "" = นับเป็นตัวเชื่อม ; ข้อความ = เหตุที่ไม่นับ
  if (G.AI[x] >= 0) return "";
  const M = nvOv(); let o; for (const k of G.MEM[x]) { const v = M.get(k); if (v != null) { o = v; break; } }
  if (o === 1) return "ผู้ตรวจเลือกไม่นับ"; if (o === 0) return "";
  const g = nvGc(G.GG[x]); if (!NV_AUTOG.includes(g)) return "";
  return nvHub(G.CI[x]) || (NV_MERG.includes(g) ? nvGl(G.GG[x]) : "");
}
function nvMx(G) { if (!G.MX || G.MXv !== NVOV_V) { const a = new Uint8Array(G.n); for (let x = 0; x < G.n; x++) a[x] = nvWhy(G, x) ? 1 : 0; G.MX = a; G.MXv = NVOV_V; } return G.MX; }
const nvMerch = (G, x) => nvMx(G)[x] === 1;

/* ---------- ตัวเชื่อมร่วม : บัญชีที่ทำรายการกับบัญชีที่เลือกตั้งแต่ 2 บัญชี ---------- */
function nvCommon(G, S, o) {                                             // o = {tm, skip}
  const SS = new Set(S), C = new Map(), get = (x) => { let c = C.get(x); if (!c) C.set(x, (c = { x, fromS: new Map(), toS: new Map() })); return c; };
  for (const s of S) {
    for (const e of G.out[s]) { const x = G.eV[e]; if (!SS.has(x) && !o.skip(x)) get(x).fromS.set(s, e); }   // s → x
    for (const e of G.inn[s]) { const x = G.eU[e]; if (!SS.has(x) && !o.skip(x)) get(x).toS.set(s, e); }    // x → s
  }
  const rows = [];
  for (const c of C.values()) {
    const ss = new Set([...c.fromS.keys(), ...c.toS.keys()]); if (ss.size < 2) continue;
    let rl = 0, rx = 0; for (const [s1, e1] of c.fromS) for (const [s2, e2] of c.toS) if (s1 !== s2) { rx++; if (nvTimes(G, e2).at(-1) >= nvTimes(G, e1)[0]) rl++; }   // รับ-ส่ง : เรียงเวลา = มีรายการโอนออกหลังรายการรับ (9 ธ.ค. 69)
    const es = [...c.fromS.values(), ...c.toS.values()]; let t0 = Infinity, t1 = -Infinity, n = 0;
    for (const e of es) { const t = nvTimes(G, e); t0 = Math.min(t0, t[0]); t1 = Math.max(t1, t.at(-1)); n += G.C[e]; }
    const vIn = [...c.fromS.values()].reduce((t, e) => t + G.W[e], 0), vOut = [...c.toS.values()].reduce((t, e) => t + G.W[e], 0);
    rows.push({ ...c, ss: ss.size, rl, rx, pat: rl ? "r" : rx ? "m" : c.fromS.size >= 2 ? "a" : c.toS.size >= 2 ? "b" : "m", vIn, vOut, v: vIn + vOut, n, t0, t1, es });
  }
  rows.sort((p, q) => q.v - p.v);
  const direct = []; for (const s of S) for (const e of G.out[s]) if (SS.has(G.eV[e])) direct.push(e);
  return { S, rows, direct };
}

/* ---------- เส้นทางระหว่างบัญชี : ไม่เกิน K ทอด ; เรียงตามเวลา = แต่ละทอดต้องมีรายการที่เกิดหลังรายการของทอดก่อน (ใช้รายการแรกที่ทันเวลา) ---------- */
const nvLb = (ts, t) => { let l = 0, h = ts.length; while (l < h) { const m = (l + h) >> 1; if (ts[m] < t) l = m + 1; else h = m; } return l; };
function nvPaths(G, A, B, o) {                                           // o = {K, tm, und, skip}
  const K = o.K, U = o.und ? nvUnd(G) : null, dist = new Int32Array(G.n).fill(99); dist[B] = 0; let fr = [B];
  for (let d = 1; d <= K && fr.length; d++) { const nx = [];
    for (const v of fr) { const nb = o.und ? U[v].map((z) => z[0]) : G.inn[v].map((e) => G.eU[e]);
      for (const u of nb) { if (dist[u] <= d || (u !== A && o.skip(u))) continue; dist[u] = d; nx.push(u); } }
    fr = nx; }
  const res = []; let steps = 0, cut = false; if (dist[A] > K) return { res, cut };
  const onP = new Uint8Array(G.n), P = [A], E = [], D = [], T = []; onP[A] = 1;
  const walk = (u, t) => {
    const left = K - E.length, nb = o.und ? U[u] : G.out[u].map((e) => [G.eV[e], e, 1]);
    for (const [v, e, dir] of nb) {
      if (cut) return; if (res.length >= NV_PCAP || ++steps > NV_STEP) { cut = true; return; }
      if (onP[v] || dist[v] > left - 1) continue;
      let tu = t; if (o.tm) { const ts = nvTimes(G, e), j = nvLb(ts, t); if (j >= ts.length) continue; tu = ts[j]; }
      P.push(v); E.push(e); D.push(dir); T.push(tu);
      if (v === B) { let bt = Infinity; for (const x of E) bt = Math.min(bt, G.W[x]); res.push({ A, B, p: P.slice(), e: E.slice(), d: D.slice(), t: T.slice(), hops: E.length, bott: bt }); }
      else { onP[v] = 1; walk(v, tu); onP[v] = 0; }
      P.pop(); E.pop(); D.pop(); T.pop();
    }
  };
  walk(A, -Infinity);
  return { res, cut };
}
function nvPathsAll(G, S, o) {
  const rows = []; let cut = false;
  for (let i = 0; i < S.length; i++) for (let j = 0; j < S.length; j++) { if (i === j || (o.und && j < i)) continue;
    const R = nvPaths(G, S[i], S[j], o); if (R.cut) cut = true; for (const r of R.res) rows.push(r); }
  rows.forEach((r) => { r.pk = r.A + "|" + r.B; r.pl = `${nvCut(nvInf(G, r.A).lab, 28)} ${o.und ? "⇄" : "→"} ${nvCut(nvInf(G, r.B).lab, 28)}`; });
  rows.sort((p, q) => q.bott - p.bott || p.hops - q.hops);
  return { rows, cut };
}

/* ---------- บัญชีศูนย์กลาง : betweenness (Brandes ; นับทอด ไม่ถ่วงยอดเงิน) ระหว่างบัญชีที่เลือก หรือบัญชีที่มี statement ทุกบัญชี ---------- */
function nvBetw(G, S, o) {                                               // o = {und, skip}
  const src = S.length >= 2 ? S : G.stm, n = G.n, T = new Uint8Array(n); src.forEach((s) => (T[s] = 1));
  const U = nvUnd(G), sig = new Float64Array(n), dist = new Int32Array(n).fill(-1), dl = new Float64Array(n), Bc = new Float64Array(n); let reach = 0;
  for (const s of src) {
    const ord = [s]; dist[s] = 0; sig[s] = 1;
    for (let h = 0; h < ord.length; h++) { const v = ord[h]; if (v !== s && o.skip(v)) continue;
      const nb = o.und ? U[v].map((z) => z[0]) : G.out[v].map((e) => G.eV[e]);
      for (const w of nb) { if (dist[w] < 0) { if (o.skip(w) && !T[w]) continue; dist[w] = dist[v] + 1; ord.push(w); } if (dist[w] === dist[v] + 1) sig[w] += sig[v]; } }
    for (let h = ord.length - 1; h > 0; h--) { const w = ord[h]; if (T[w]) reach++;
      const pr = o.und ? U[w].map((z) => z[0]) : G.inn[w].map((e) => G.eU[e]);
      for (const v of pr) if (dist[v] >= 0 && dist[v] === dist[w] - 1 && (v === s || !o.skip(v))) dl[v] += (sig[v] / sig[w]) * (T[w] + dl[w]);
      Bc[w] += dl[w]; }
    for (const v of ord) { dist[v] = -1; sig[v] = 0; dl[v] = 0; }
  }
  const pairs = src.length * (src.length - 1), rows = [];
  for (let x = 0; x < n; x++) if (Bc[x] > 1e-9) { const nb = U[x]; rows.push({ x, b: Bc[x], pct: pairs ? (Bc[x] / pairs) * 100 : 0, deg: nb.length, sdeg: nb.filter((z) => G.AI[z[0]] >= 0).length, vIn: G.sIn[x], vOut: G.sOut[x], src: !!T[x] }); }
  rows.sort((p, q) => q.b - p.b);
  return { rows, src, pairs, reach };
}

/* ---------- ชาร์ต (SVG) ---------- */
const nvSw = (w, mx) => (1.2 + 4.2 * Math.sqrt(Math.max(0, w) / Math.max(1, mx))).toFixed(2);
function nvArrow(x1, y1, x2, y2, col, sw, tip) {                         // เส้นโค้งแนวนอน หัวลูกศรที่ (x2, y2)
  const s = x2 >= x1 ? 1 : -1, ex = x2 - s * 7, dx = Math.max(18, Math.abs(ex - x1) * 0.45);
  return `<g><title>${esc(tip)}</title><path class="ed" d="M${x1.toFixed(1)},${y1.toFixed(1)} C${(x1 + s * dx).toFixed(1)},${y1.toFixed(1)} ${(ex - s * dx).toFixed(1)},${y2.toFixed(1)} ${ex.toFixed(1)},${y2.toFixed(1)}" stroke="${col}" stroke-width="${sw}"/><path d="M${x2.toFixed(1)},${y2.toFixed(1)} L${ex.toFixed(1)},${(y2 - 4.5).toFixed(1)} L${ex.toFixed(1)},${(y2 + 4.5).toFixed(1)} Z" fill="${col}"/></g>`;
}
function nvBox(x, y, w, h, I, L2, L3, attr) {                            // I = nvInf ; L2 = ข้อความ ; L3 = HTML (escape แล้ว)
  const mc = Math.max(6, Math.floor((w - (I.uk ? 38 : 16)) / 6.9)), lab = I.lab + (I.n > 1 ? ` (+${I.n - 1})` : "");
  return `<g class="nvb${I.stm ? " st" : ""}" style="--c:${I.col}" ${attr || ""}><title>${esc(`${I.lab}${I.sub ? " · " + I.sub : ""}${I.n > 1 ? ` · รวม ${I.n} บัญชีชื่อเดียวกัน` : ""}${I.stm ? " · มี statement" : ""}`)}</title>`
    + `<rect class="bg" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="8"/>${I.stm ? `<rect class="bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="5" height="${h.toFixed(1)}" rx="2"/>` : ""}`
    + `<text x="${(x + 10).toFixed(1)}" y="${(y + 17).toFixed(1)}" font-size="12.5" font-weight="700">${esc(nvCut(lab, mc))}</text>`
    + (L2 ? `<text class="mu" x="${(x + 10).toFixed(1)}" y="${(y + 32).toFixed(1)}" font-size="11">${esc(nvCut(L2, mc + 4))}</text>` : "")
    + (L3 ? `<text x="${(x + 10).toFixed(1)}" y="${(y + 46).toFixed(1)}" font-size="11">${L3}</text>` : "") + (I.uk && window.useMk ? useMk(x + w - 14, y + 14, 9, { k: I.uk, lab: useLab(I.uk) }) : "") + "</g>";
}
const nvSvg = (w, h, body) => `<svg width="${Math.ceil(w)}" height="${Math.ceil(h)}" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const nvHead = (x, y, t, anc) => `<text class="mu" x="${x.toFixed(1)}" y="${y}" font-size="11.5" font-weight="700"${anc ? ` text-anchor="${anc}"` : ""}>${esc(t)}</text>`;
function nvComSvg(G, X, show, W) {                                       // บัญชีที่เลือก ซ้าย / ขวา — ตัวเชื่อมร่วมตรงกลาง
  const S = X.S, Lc = S.filter((_, j) => j % 2 === 0), Rc = S.filter((_, j) => j % 2 === 1), nar = W < 700;
  const sw_ = nar ? 128 : Math.min(230, W * 0.24), cw = nar ? 178 : Math.min(320, W * 0.34), RH = 58, GP = 8, TOP = 30;
  W = Math.max(W, 2 * sw_ + cw + 140);                                    // จอแคบ = เลื่อนข้างในกรอบชาร์ต (กล่องไม่ทับกัน)
  const H = Math.max(170, TOP + show.length * (RH + GP) + 12, TOP + Math.max(Lc.length, Rc.length) * 76 + 12), xL = 6, xR = W - 6 - sw_, xC = (W - cw) / 2, pos = new Map();
  const lay = (col, x) => { const h = (H - TOP - 12 - (col.length - 1) * 12) / col.length; col.forEach((s, j) => pos.set(s, { x, y: TOP + j * (h + 12), h, left: x === xL, k: 0, n: 0 })); };
  lay(Lc, xL); lay(Rc, xR);
  for (const r of show) for (const s of S) if (r.fromS.has(s) || r.toS.has(s)) pos.get(s).n++;
  const mx = Math.max(1, ...show.flatMap((r) => r.es.map((e) => G.W[e])));
  let ed = "", bx = "";
  show.forEach((r, j) => { const y = TOP + j * (RH + GP), mid = y + RH / 2, I = nvInf(G, r.x), pt = NV_PAT[r.pat];
    for (const s of S) { const p = pos.get(s), e1 = r.fromS.get(s), e2 = r.toS.get(s); if (e1 == null && e2 == null) continue;
      const sy = p.y + 10 + ((p.h - 20) * (p.k++ + 0.5)) / Math.max(1, p.n), sx = p.left ? p.x + sw_ : p.x, cx = p.left ? xC : xC + cw, both = e1 != null && e2 != null, sI = nvInf(G, s);
      if (e1 != null) ed += nvArrow(sx, sy - (both ? 3 : 0), cx, mid - (both ? 5 : 0), sI.col, nvSw(G.W[e1], mx), `${sI.lab} → ${I.lab} : ${fmt(G.W[e1])} บาท (${fmt0(G.C[e1])} ครั้ง)`);
      if (e2 != null) ed += nvArrow(cx, mid + (both ? 5 : 0), sx, sy + (both ? 3 : 0), I.col, nvSw(G.W[e2], mx), `${I.lab} → ${sI.lab} : ${fmt(G.W[e2])} บาท (${fmt0(G.C[e2])} ครั้ง)`); }
    const L3 = `<tspan font-weight="700" fill="${pt[1]}">${esc(pt[0])}</tspan>${nar ? "" : esc(` · รับ ${M(r.vIn)} · โอน ${M(r.vOut)}`)}`;
    bx += nvBox(xC, y, cw, RH, I, I.sub, L3, `data-nvf="c:${j}"`); });
  for (const s of S) { const p = pos.get(s), I = nvInf(G, s); bx += nvBox(p.x, p.y, sw_, Math.max(52, p.h), I, I.sub, esc(I.stm ? "มี statement" : "ไม่มี statement"), `data-nvf="s:${s}"`); }
  return nvSvg(W, H, nvHead(xL, 18, "บัญชีที่เลือก") + nvHead(xC + cw / 2, 18, `ตัวเชื่อมร่วม (${fmt0(show.length)} ราย)`, "middle") + (Rc.length ? nvHead(xR + sw_, 18, "บัญชีที่เลือก", "end") : "") + ed + bx);
}
function nvChainSvg(G, rows, K, W, o) {                                  // 1 แถว = 1 เส้นทาง ; ปลายทางอยู่คอลัมน์ขวาสุดเสมอ
  const nar = W < 760, bw = nar ? 118 : 152, gap = nar ? 70 : 96, RH = 46, RG = o.tm ? 32 : 22, pad = 30;
  const Wd = Math.max(W, pad + (K + 1) * bw + K * gap + 8), H = 10 + rows.length * (RH + RG), cx = (c) => pad + c * (bw + gap);
  const mx = Math.max(1, ...rows.flatMap((r) => r.e.map((e) => G.W[e])));
  const body = rows.map((r, j) => { const y = 10 + j * (RH + RG), ym = y + RH / 2, cols = r.p.map((_, q) => (q === r.p.length - 1 ? K : q)); let s = `<g data-nvf="${o.at || "p"}:${o.base != null ? o.base + j : j}" class="nvrow">`;
    if (rows.length > 1) s += `<text class="mu" x="2" y="${(ym + 4).toFixed(1)}" font-size="11">${o.base != null ? o.base + j + 1 : j + 1}</text>`;
    for (let q = 0; q < r.e.length; q++) { const e = r.e[q], x1 = cx(cols[q]) + bw, x2 = cx(cols[q + 1]), fw = r.d[q] === 1, fI = nvInf(G, r.p[fw ? q : q + 1]), tI = nvInf(G, r.p[fw ? q + 1 : q]), xm = (x1 + x2) / 2;
      s += fw ? nvArrow(x1, ym, x2, ym, fI.col, nvSw(G.W[e], mx), `${fI.lab} → ${tI.lab} : ${fmt(G.W[e])} บาท (${fmt0(G.C[e])} ครั้ง)`) : nvArrow(x2, ym, x1, ym, fI.col, nvSw(G.W[e], mx), `${fI.lab} → ${tI.lab} : ${fmt(G.W[e])} บาท (${fmt0(G.C[e])} ครั้ง)`);
      s += `<text x="${xm.toFixed(1)}" y="${(ym - 7).toFixed(1)}" font-size="11" font-weight="700" text-anchor="middle">${esc(M(G.W[e]))}</text>`;
      if (o.tm && isFinite(r.t[q])) s += `<text class="mu" x="${xm.toFixed(1)}" y="${(ym + 16).toFixed(1)}" font-size="10.5" text-anchor="middle">${esc(dTh(min2iso(Math.floor(r.t[q]))))}</text>`; }
    r.p.forEach((x, q) => { const I = nvInf(G, x); s += nvBox(cx(cols[q]), y, bw, RH, I, I.sub); });
    return s + "</g>"; }).join("");
  return nvSvg(Wd, H, body);
}
function nvBetSvg(G, rows, W) {                                          // แท่ง = ร้อยละของเส้นทางที่สั้นที่สุดที่ผ่านบัญชีนี้
  const LW = Math.min(360, Math.max(150, W * 0.4)), BW = Math.max(80, W - LW - 70), RH = 28, mx = rows.length ? rows[0].pct : 1, mc = Math.floor((LW - 14) / 6.9);
  return nvSvg(W, 8 + rows.length * RH + 6, rows.map((r, j) => { const I = nvInf(G, r.x), y = 8 + j * RH, w = Math.max(2, (BW * r.pct) / mx);
    return `<g class="nvb${I.stm ? " st" : ""}" style="--c:${I.col}" data-nvf="b:${j}"><title>${esc(`${I.lab} · ${I.sub} · ${r.pct.toFixed(2)}% · คู่โอน ${fmt0(r.deg)} บัญชี`)}</title>`
      + `<text x="${(LW - 8).toFixed(1)}" y="${y + 18}" font-size="12"${I.stm ? ' font-weight="700"' : ""} text-anchor="end">${esc(nvCut(I.lab, mc))}</text>`
      + `<rect class="bar" x="${LW.toFixed(1)}" y="${y + 6}" width="${w.toFixed(1)}" height="${RH - 12}" rx="4"/><text x="${(LW + w + 6).toFixed(1)}" y="${y + 18}" font-size="11.5" font-weight="700">${r.pct.toFixed(r.pct < 10 ? 2 : 1)}%</text></g>`; }).join(""));
}
function nvEgoSvg(G, x, Lf, Rt, W) {                                     // ผู้โอนให้ (ซ้าย) → บัญชี → ผู้รับ (ขวา) ; Lf / Rt = [{y | null, w, n, lab?}]
  const nar = W < 700, bw = nar ? 132 : Math.min(250, W * 0.3), cw = nar ? 140 : 220, RH = 46, GP = 8, TOP = 28, rows = Math.max(Lf.length, Rt.length, 1);
  W = Math.max(W, 2 * bw + cw + 120);
  const H = TOP + rows * (RH + GP) + 8, xl = 6, xr = W - 6 - bw, xc = (W - cw) / 2, ch = Math.max(64, Math.min(H - TOP - 8, rows * (RH + GP) * 0.6)), cy = TOP + (H - TOP - 8 - ch) / 2, I = nvInf(G, x);
  const mx = Math.max(1, ...Lf.map((z) => z.w), ...Rt.map((z) => z.w)), oth = (z) => ({ lab: z.lab, sub: "", col: "#9E9E9E", stm: false, n: 1 });
  const side = (L, lft) => { const yy = (j) => TOP + j * (RH + GP) + ((rows - L.length) * (RH + GP)) / 2; let s = "";
    L.forEach((z, j) => { const y = yy(j), sI = z.y == null ? oth(z) : nvInf(G, z.y), ay = cy + 8 + ((ch - 16) * (j + 0.5)) / L.length, tip = `${lft ? sI.lab : I.lab} → ${lft ? I.lab : sI.lab} : ${fmt(z.w)} บาท (${fmt0(z.n)} ครั้ง)`;
      s += lft ? nvArrow(xl + bw, y + RH / 2, xc, ay, sI.col, nvSw(z.w, mx), tip) : nvArrow(xc + cw, ay, xr, y + RH / 2, I.col, nvSw(z.w, mx), tip); });
    L.forEach((z, j) => { const sI = z.y == null ? oth(z) : nvInf(G, z.y); s += nvBox(lft ? xl : xr, yy(j), bw, RH, sI, `${lft ? "โอนให้" : "รับ"} ${M(z.w)} · ${fmt0(z.n)} ครั้ง`, "", z.y == null ? "" : `data-nvf="n:${z.y}"`); });
    return s; };
  return nvSvg(W, H, nvHead(xl, 17, "ผู้โอนให้") + nvHead(xr + bw, 17, "ผู้รับ", "end") + side(Lf, true) + side(Rt, false) + nvBox(xc, cy, cw, ch, I, I.sub, esc(`เข้า ${M(Lf.reduce((t, z) => t + z.w, 0))} · ออก ${M(Rt.reduce((t, z) => t + z.w, 0))}`)));
}

/* ---------- หน้าเครือข่ายบัญชี ---------- */
function nvInit() {
  if (NV) return;
  NV = { S: [], lab: new Map(), tab: "com", from: DB.lo, to: DB.hi, min: 0, hop: 3, tm: true, xm: true, mg: false, dir: "d", bs: "all", all: false, pair: "", pick: false, pf: "" };
  const all = DB.accounts.map((_, i) => i); let s0 = DB.accounts.length <= 4 ? all : all.filter((i) => nvGc(DB.accounts[i].g) === "t1");
  if (s0.length < 2 || s0.length > NV_SMAX) s0 = [];
  if (!s0.length && typeof perOn === "function" && perOn() && DB.rel && DB.rel.hub) {   /* เว็บ per (ข้อ D6 20 ธ.ค. 69) : เปิดมามีผลให้ดูทันที ผู้ใช้เปลี่ยนบัญชีได้ */
    try { const hi = DB.accounts.findIndex((a) => dg(a.acc) === dg(DB.rel.hub)), ix = new Map(DB.accounts.map((a, i) => [dg(a.acc), i])), v = new Map();
      if (hi >= 0) { DB.tx.forEach((r) => { const j = ix.get(dg((DB.cps[r[4]] || [])[0] || "")); if (j == null) return; if (r[0] === hi && j !== hi) v.set(j, (v.get(j) || 0) + r[3]); else if (j === hi && r[0] !== hi) v.set(r[0], (v.get(r[0]) || 0) + r[3]); });
        const top = [...v].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]); if (top.length) s0 = [hi, ...top]; } } catch (e) { s0 = []; } }
  NV.S = s0.map(acK);
}
const nvSids = (G) => [...new Set(NV.S.map((k) => G.id.get(k)).filter((x) => x != null))];
const nvSkipF = (G, S, xm) => { const SS = new Set(S); return xm ? (x) => !SS.has(x) && nvMerch(G, x) : () => false; };
const nvKeyLab = (G, k) => { const x = G.id.get(k); if (x != null) return nvInf(G, x); const l = NV.lab.get(k); if (l) return l;
  const ai = DB.accounts.findIndex((a, i) => acK(i) === k); if (ai >= 0) { const a = DB.accounts[ai]; return { lab: a.name, sub: `${a.bank} ${a.acc}`, col: accCol(ai), g: a.g, stm: true, n: 1 }; }
  return { lab: k.slice(1).replace(/\|/g, " ").trim(), sub: "", col: "#9E9E9E", g: Math.max(0, DB.groups.findIndex((g) => g[0] === "oth")), stm: false, n: 1 }; };
function pNet() {
  nvInit();
  const m = $("#main");
  m.innerHTML = `<div class="card netv"><div class="nvsel" id="nvSel"></div><div class="nvpick" id="nvPick"></div><div class="nvopt" id="nvOpt"></div>
    <div class="nvtabs"><span class="seg" id="nvTabs"></span></div><div class="nvsum" id="nvSum"></div><div id="nvCh"></div></div><div class="card" id="nvTb"></div>`;
  m.onclick = nvClick; m.onchange = nvChange; m.oninput = nvInput;
  nvRun();
}
function nvRun() {
  if (!$("#nvSel")) return;
  const G = nvGraph({ from: NV.from, to: NV.to, min: NV.min, mg: NV.mg }), ids = nvSids(G), key = [G.key, ids.join(","), NV.tm, NV.xm, NV.hop, NV.dir, NV.bs, NVOV_V].join("|");
  if (!NVX || NVX.key !== key) NVX = { key, G, ids, skip: nvSkipF(G, ids, NV.xm) };
  nvSelPaint(G, ids); nvOptPaint(); nvTabsPaint();
  const need = (NV.tab === "com" && !NVX.com) || (NV.tab === "pth" && !NVX.pth) || (NV.tab === "bet" && !NVX.bet);
  if (!need) return nvBody();
  $("#nvSum").innerHTML = ""; $("#nvCh").innerHTML = `<p class="muted nvwait">${IC("sync", 16)} กำลังคำนวณ…</p>`; $("#nvTb").innerHTML = "";
  const tk = ++NVT;
  setTimeout(() => { if (tk !== NVT || !$("#nvSel")) return; const X = NVX, und = NV.dir === "u";
    if (NV.tab === "com" && !X.com && X.ids.length >= 2) X.com = nvCommon(X.G, X.ids, { tm: NV.tm, skip: X.skip });
    if (NV.tab === "pth" && !X.pth && X.ids.length >= 2) X.pth = nvPathsAll(X.G, X.ids, { K: NV.hop, tm: NV.tm && !und, und, skip: X.skip });
    if (NV.tab === "bet" && !X.bet) X.bet = nvBetw(X.G, NV.bs === "sel" ? X.ids : [], { und, skip: X.skip });
    nvTabsPaint(); nvBody(); }, 30);
}
function nvSelPaint(G, ids) {
  const chips = NV.S.map((k) => { const I = nvKeyLab(G, k), x = G.id.get(k); return `<span class="chip gchip on nvs" style="--c:${I.col}" title="${esc(`${I.lab} ${I.sub}`)}"><span class="dot" style="background:${I.col}"></span><b>${esc(I.lab)}</b><small>${esc(I.sub)}${x == null ? " · ไม่มีรายการในช่วงนี้" : ""}</small><button type="button" class="nvx" data-nvdel="${esc(k)}" title="เอาออก" aria-label="เอาออก">✕</button></span>`; }).join("");
  $("#nvSel").innerHTML = `<span class="nvlab">${IC("net", 16)} บัญชีที่เลือก</span>${chips || `<small class="muted">ยังไม่ได้เลือก</small>`}
    <span class="nvqw"><label class="sbox">${IC("search", 15)}<input id="nvQ" type="search" placeholder="เพิ่มบัญชี: ชื่อ / เลขบัญชี" autocomplete="off"></label><div class="nvsug" id="nvSug" hidden></div></span>
    ${ibx("flow", "ใช้บัญชีที่เลือกในหน้าวิเคราะห์เส้นเงิน", 'data-nvana="1"')}${NV.S.length ? ibx("reset", "ล้างบัญชีที่เลือก", 'data-nvclr="1"') : ""}
    <button type="button" class="chip sm${NV.pick ? " on" : ""}" data-nvpick="1" title="เลือกจากบัญชีที่มี statement">บัญชีที่มี statement ${fmt0(DB.accounts.length)} ${NV.pick ? "▴" : "▾"}</button>`;
  const P = $("#nvPick"); P.hidden = !NV.pick;
  if (NV.pick) { const L = DB.accounts.map((a, i) => ({ a, i, k: acK(i) })).sort((p, q) => p.a.g - q.a.g || String(p.a.name).localeCompare(String(q.a.name), "th"));
    P.innerHTML = L.map(({ a, k }) => { const c = DB.groups[a.g][2], on = NV.S.includes(k); return `<button type="button" class="chip sm gchip${on ? " on" : ""}" style="--c:${c}" data-nvadd="${esc(k)}" title="${esc(`${a.name} ${a.bank} ${a.acc} · ${nvGl(a.g)}`)}"><span class="dot" style="background:${c}"></span>${esc(nvCut(a.name, 26))} <small>${esc(a.bank)} ${esc(a.acc)}</small></button>`; }).join(""); }
}
function nvOptPaint() {
  const t = NV.tab, und = NV.dir === "u", sg = (attr, L, v) => `<span class="seg">${L.map(([k, l]) => `<button type="button" data-${attr}="${k}" class="${String(v) === String(k) ? "on" : ""}">${l}</button>`).join("")}</span>`;
  const tg = (k, l, tip, dis) => `<button type="button" class="chip sm${NV[k] && !dis ? " on" : ""}" data-nvtg="${k}" title="${esc(tip)}"${dis ? " disabled" : ""}>${l}</button>`;
  $("#nvOpt").innerHTML = `<span class="nvo"><label>ช่วงวันที่</label><input type="date" id="nvFrom" value="${NV.from}" min="${DB.lo}" max="${DB.hi}"> – <input type="date" id="nvTo" value="${NV.to}" min="${DB.lo}" max="${DB.hi}"></span>
    <span class="nvo"><label>ยอดต่อรายการ ≥</label><select id="nvMin">${NV_MINS.map((v) => `<option value="${v}"${v === NV.min ? " selected" : ""}>${v ? fmt0(v) : "ทุกยอด"}</option>`).join("")}</select></span>
    ${t === "pth" ? `<span class="nvo"><label>ทอดสูงสุด</label>${sg("nvhop", [[2, "2"], [3, "3"], [4, "4"]], NV.hop)}</span>` : ""}
    ${t === "bet" ? `<span class="nvo"><label>ต้นทาง-ปลายทาง</label>${sg("nvbs", [["all", "บัญชีที่มี statement ทุกบัญชี"], ["sel", "บัญชีที่เลือก"]], NV.bs)}</span>` : ""}
    ${t !== "com" ? `<span class="nvo"><label>ทิศทาง</label>${sg("nvdir", [["d", "ตามทิศเงิน"], ["u", "ไม่ดูทิศ"]], NV.dir)}</span>` : ""}
    ${t === "pth" ? tg("tm", "เรียงตามเวลา", "แต่ละทอดต้องมีรายการที่เกิดหลังรายการของทอดก่อน (ไล่ตามลำดับเวลา ไม่ใช่การระบุตัวเงิน)", t === "pth" && und) : ""}
    ${tg("xm", "ไม่นับร้านค้า / ตัวกลางชำระเงิน", "ไม่ให้ร้านค้าเครือ / ตัวกลางรับชำระเงิน / หน่วยงานรัฐ / ธนาคาร / มูลนิธิ / กลุ่มใช้จ่ายส่วนตัว / กองทุน-ประกัน-สลาก ที่ยังไม่มี statement + บัญชีที่กดไม่นับเองในหน้าวิเคราะห์ เป็นตัวเชื่อม (ร้านค้าและตัวกลางชำระเงินเชื่อมบัญชีจำนวนมากโดยไม่เกี่ยวข้องกัน)")}
    ${tg("mg", "รวมบัญชีชื่อเดียวกัน", "รวมบัญชีที่ชื่อตรงกันเป็นกล่องเดียว (ไม่นับเว้นวรรค คำนำหน้า วรรณยุกต์) — อาจเป็นคนละคนที่ชื่อซ้ำ ต้องตรวจทาน")}
    ${infoI(nvHelp(t))}`;
}
function nvHelp(t) {
  const base = " · ข้อมูลจาก statement ที่มีในระบบ : บัญชีที่ไม่มี statement เห็นเฉพาะรายการกับบัญชีที่มี statement · ไม่นับถอน-ฝากเงินสด / รายการไม่ระบุบัญชีคู่โอน / ยอดรวมรายเดือนผู้บริจาค · คู่บัญชีที่เห็นจาก statement ทั้ง 2 ฝั่งใช้ยอดฝั่งที่มากกว่า · ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่ข้อสรุปบทบาท ต้องตรวจทานก่อนอ้างอิง · กดกล่อง / แถว = หน้าต่างชาร์ตเฉพาะพร้อมตารางรายการครบทุกแถว";
  if (t === "pth") return "เส้นทางระหว่างบัญชี = ลำดับบัญชีที่เงินผ่านจากบัญชีที่เลือกบัญชีหนึ่งไปถึงอีกบัญชี ไม่เกินจำนวนทอดที่ตั้ง · เรียงตามเวลา = แต่ละทอดต้องมีรายการที่เกิดหลังรายการของทอดก่อน (วันที่ใต้ลูกศร = รายการแรกที่ทันเวลา) · ยอดคอขวด = ยอดรวมทั้งช่วงของคู่บัญชีที่น้อยที่สุดในเส้นทาง ไม่ใช่ยอดที่ผ่านจริง" + base;
  if (t === "bet") return "บัญชีศูนย์กลาง (betweenness) = ร้อยละของเส้นทางที่สั้นที่สุดระหว่างบัญชีต้นทาง-ปลายทาง (บัญชีที่มี statement ทุกบัญชี หรือเฉพาะบัญชีที่เลือก — ต้องเลือกตั้งแต่ 2 บัญชี) ที่ผ่านบัญชีนี้ · บัญชีที่เลือกโอนถึงกันโดยตรง = ไม่มีบัญชีตัวกลางบนเส้นทางที่สั้นที่สุด (ดูแท็บเส้นทางระหว่างบัญชี) · ค่าสูง = เป็นทางผ่าน / ตัวกลางของเครือข่าย · นับจำนวนทอด ไม่ถ่วงยอดเงิน" + base;
  return "ตัวเชื่อมร่วม = บัญชีที่ทำรายการกับบัญชีที่เลือกตั้งแต่ 2 บัญชีขึ้นไป · รับ-ส่ง = รับจากบัญชีที่เลือกบัญชีหนึ่งแล้วโอนให้อีกบัญชีที่เลือก : เรียงเวลา = มีรายการโอนออกเกิดหลังรายการรับ (ส่งต่อตามลำดับเวลา) / เวลาไม่เรียง = รายการโอนออกทุกรายการเกิดก่อนรายการรับ (รับ-ส่ง มาก่อน ผู้รับร่วม / ผู้โอนร่วม) · กดชิปลักษณะ = แสดงเฉพาะลักษณะนั้นในชาร์ตและตาราง · ผู้รับร่วม = รับจากบัญชีที่เลือกตั้งแต่ 2 บัญชี · ผู้โอนร่วม = โอนให้บัญชีที่เลือกตั้งแต่ 2 บัญชี" + base;
}
function nvTabsPaint() {
  const X = NVX, n = (o) => (o ? ` <b>${fmt0(o.rows.length)}${o.cut ? "+" : ""}</b>` : "");
  $("#nvTabs").innerHTML = [["com", "ตัวเชื่อมร่วม", X.com], ["pth", "เส้นทางระหว่างบัญชี", X.pth], ["bet", "บัญชีศูนย์กลาง", X.bet]].map(([k, l, o]) => `<button type="button" data-nvtab="${k}" class="${NV.tab === k ? "on" : ""}">${l}${n(o)}</button>`).join("");
}
function nvEmpty(msg) { $("#nvSum").innerHTML = ""; $("#nvCh").innerHTML = `<div class="nvempty">${IC("net", 30)}<p class="muted">${esc(msg)}</p></div>`; $("#nvTb").innerHTML = ""; }
const nvShowAll = (n, top) => (n > top ? `<button type="button" class="chip sm" data-nvall="1">${NV.all ? `แสดง ${fmt0(top)} อันดับแรก` : `แสดงทั้งหมด ${fmt0(n)}`}</button>` : "");
const nvNode = (G, x) => { const I = nvInf(G, x); return `<span class="gbar" style="--c:${I.col}">${esc(I.lab)}${I.n > 1 ? ` <small>(+${I.n - 1})</small>` : ""} <small class="muted">${esc(I.sub)}</small></span>`; };
const nvNodeT = (G, x) => { const I = nvInf(G, x); return `${I.lab} ${I.sub}`.trim(); };
const nvRange = (a, b) => (isFinite(a) ? (Math.floor(a / 1440) === Math.floor(b / 1440) ? dTh(min2iso(a)) : `${dTh(min2iso(a))} – ${dTh(min2iso(b))}`) : "");
function nvBody() {
  const X = NVX, G = X.G, Wc = Math.max(360, ($("#nvCh").clientWidth || innerWidth - 40) - 40);   // เผื่อขอบ + แถบเลื่อนแนวตั้งของกรอบชาร์ต
  if (NV.tab !== "bet" && X.ids.length < 2) return nvEmpty("เลือกบัญชีอย่างน้อย 2 บัญชี — พิมพ์ชื่อ / เลขบัญชีในช่องเพิ่มบัญชี หรือกด \"บัญชีที่มี statement\" เพื่อเลือก (แท็บบัญชีศูนย์กลางใช้ได้โดยไม่ต้องเลือก)");
  if (NV.tab === "com") {
    const C = X.com, R0 = C.rows, R = NV_PF[NV.pf] ? R0.filter((r) => NV_PF[NV.pf][1].includes(r.pat)) : R0, show = NV.all ? R : R.slice(0, NV_TOP), cnt = (k) => R0.filter((r) => NV_PF[k][1].includes(r.pat)).length;
    X.comF = show;
    const dl = C.direct.map((e, j) => `<button type="button" class="chip sm" data-nvf="e:${j}" title="${esc(`${fmt(G.W[e])} บาท ${fmt0(G.C[e])} ครั้ง`)}">${esc(nvCut(nvInf(G, G.eU[e]).lab, 22))}${nvAc(G, G.eU[e])} → ${esc(nvCut(nvInf(G, G.eV[e]).lab, 22))}${nvAc(G, G.eV[e])} ${M(G.W[e])}</button>`).join("");
    $("#nvSum").innerHTML = `<span>ตัวเชื่อมร่วม <b>${fmt0(R0.length)}</b> ราย${R.length !== R0.length ? ` · แสดง <b>${fmt0(R.length)}</b>` : ""}</span><span class="nvpf"><button type="button" class="chip sm${NV.pf ? "" : " on"}" data-nvpf="">ทุกลักษณะ</button>${Object.keys(NV_PF).map((k) => { const n = cnt(k), c = NV_PF[k][2]; return n || NV.pf === k || "rsrm".includes(k) ? `<button type="button" class="chip sm gchip${NV.pf === k ? " on" : ""}" data-nvpf="${k}" style="--c:${c}" title="${esc(NV_PF[k][3])}${n ? " — กด = แสดงเฉพาะลักษณะนี้ในชาร์ตและตาราง" : " — ไม่พบในบัญชีที่เลือก ช่วงวันที่ / ยอดที่ตั้ง"}"${n || NV.pf === k ? "" : " disabled"}><span class="dot" style="background:${c}"></span>${NV_PF[k][0]} <small>${fmt0(n)}</small></button>` : ""; }).join("")}</span>
      <span class="muted">· โอนตรงระหว่างบัญชีที่เลือก:</span>${dl || `<span class="muted">ไม่มี</span>`}${nvShowAll(R.length, NV_TOP)}`;
    $("#nvCh").innerHTML = R.length ? `<div class="nvsv">${nvComSvg(G, C, show, Wc)}</div>` : R0.length ? `<div class="nvempty">${IC("net", 30)}<p class="muted">ไม่มีตัวเชื่อมลักษณะ "${esc(NV_PF[NV.pf][0])}" — กด ทุกลักษณะ เพื่อแสดงทั้งหมด</p></div>` : `<div class="nvempty">${IC("net", 30)}<p class="muted">ไม่พบบัญชีที่ทำรายการกับบัญชีที่เลือกตั้งแต่ 2 บัญชี ในช่วงวันที่ / ยอดที่ตั้ง${NV.xm ? " (ไม่นับร้านค้า / ตัวกลางชำระเงิน)" : ""} — ลองแท็บ "เส้นทางระหว่างบัญชี" เพื่อดูการเชื่อมผ่านหลายทอด</p></div>`;
    const sN = X.ids.map((s) => nvInf(G, s)), per = X.ids.length <= 6 ? X.ids.flatMap((s, j) => [[`${nvCut(sN[j].lab, 16)} → ตัวเชื่อม (บาท)`, (r) => (r.fromS.has(s) ? G.W[r.fromS.get(s)] : 0), "a", (r) => (r.fromS.has(s) ? fmt(G.W[r.fromS.get(s)]) : "–")], [`ตัวเชื่อม → ${nvCut(sN[j].lab, 16)} (บาท)`, (r) => (r.toS.has(s) ? G.W[r.toS.get(s)] : 0), "a", (r) => (r.toS.has(s) ? fmt(G.W[r.toS.get(s)]) : "–")]]) : [];
    const gl = (r) => nvGl(nvInf(G, r.x).g);
    xtMount($("#nvTb"), { id: "nvCom", title: "ตัวเชื่อมร่วม", ph: "ค้นหาชื่อ / เลขบัญชี", rows: R, ...nvXl(NV_PF[NV.pf] ? `ตัวเชื่อมร่วม ${NV_PF[NV.pf][0]}` : "ตัวเชื่อมร่วม"), sort0: [[6, -1]], note: nvHelp("com"),
      facets: [["pat", "ทุกลักษณะ", (r) => NV_PAT[r.pat][0]], ["grp", "ทุกกลุ่ม", gl]],
      cols: [["#", () => 0, "n"], ["ตัวเชื่อม", (r) => nvNodeT(G, r.x), "t", (r) => nvNode(G, r.x)], ["กลุ่ม", gl, "t", (r) => gTag(nvInf(G, r.x).col, gl(r))], ["ลักษณะ", (r) => NV_PAT[r.pat][0], "t", (r) => gTag(NV_PAT[r.pat][1], NV_PAT[r.pat][0])],
        ["เชื่อมกับ (บัญชี)", (r) => r.ss, "a", (r) => fmt0(r.ss)], ["รับจากบัญชีที่เลือก (บาท)", (r) => r.vIn, "a", (r) => (r.vIn ? fmt(r.vIn) : "–")], ["รวม (บาท)", (r) => r.v, "a", (r) => `<b>${fmt(r.v)}</b>`], ["โอนให้บัญชีที่เลือก (บาท)", (r) => r.vOut, "a", (r) => (r.vOut ? fmt(r.vOut) : "–")],
        ["ครั้ง", (r) => r.n, "a", (r) => fmt0(r.n)], ["ช่วงวันที่", (r) => min2iso(r.t0).slice(0, 10), "d", (r) => nvRange(r.t0, r.t1)], ...per, ["", () => "", "x", () => `<span class="gchev">${IC("net", 15)}</span>`]],
      rowAttr: () => 'class="click" title="เปิดชาร์ตตัวเชื่อมนี้"', onRow: (r) => nvFocus("c", r) });
    return;
  }
  if (NV.tab === "pth") {
    const P = X.pth, R = P.rows, und = NV.dir === "u", prs = [...new Map(R.map((r) => [r.pk, r])).values()];
    if (!prs.some((r) => r.pk === NV.pair)) NV.pair = prs.length ? prs[0].pk : "";
    const RP = R.filter((r) => r.pk === NV.pair), show = NV.all ? RP : RP.slice(0, NV_PTOP), hc = (h) => R.filter((r) => r.hops === h).length;
    $("#nvSum").innerHTML = `<span>เส้นทาง <b>${fmt0(R.length)}${P.cut ? "+" : ""}</b> เส้น</span>${[1, 2, 3, 4].filter((h) => hc(h)).map((h) => `<span class="muted">${h} ทอด ${fmt0(hc(h))}</span>`).join("")}${P.cut ? `<span class="gtag" style="--c:#C62828"><i></i>แสดง ${fmt0(NV_PCAP)} เส้นทางแรก — ลดจำนวนทอด หรือตั้งยอดขั้นต่ำ</span>` : ""}
      <span class="nvprs">${prs.map((r) => `<button type="button" class="chip sm${r.pk === NV.pair ? " on" : ""}" data-nvpair="${r.pk}">${esc(r.pl)} <small>${fmt0(R.filter((z) => z.pk === r.pk).length)}</small></button>`).join("")}</span>${nvShowAll(RP.length, NV_PTOP)}`;
    $("#nvCh").innerHTML = R.length ? `<div class="nvsv">${nvChainSvg(G, show, NV.hop, Wc, { tm: NV.tm && !und, at: "q" })}</div>` : `<div class="nvempty">${IC("route", 30)}<p class="muted">ไม่พบเส้นทางระหว่างบัญชีที่เลือกภายใน ${NV.hop} ทอด${NV.tm && !und ? " ที่เรียงตามเวลา (ลองปิด \"เรียงตามเวลา\")" : ""}${NV.xm ? " · ไม่นับร้านค้า / ตัวกลางชำระเงิน" : ""}</p></div>`;
    const chainH = (r) => r.p.map((x, q) => (q ? (r.d[q - 1] === 1 ? " → " : " ← ") : "") + gTag(nvInf(G, x).col, nvCut(nvInf(G, x).lab, 26))).join("");
    const chainT = (r) => r.p.map((x, q) => (q ? (r.d[q - 1] === 1 ? " → " : " ← ") : "") + nvNodeT(G, x)).join("");
    xtMount($("#nvTb"), { id: "nvPth", title: "เส้นทางระหว่างบัญชี", ph: "ค้นหาชื่อ / เลขบัญชีในเส้นทาง", rows: R, ...nvXl("เส้นทางระหว่างบัญชี"), sort0: [[4, -1]], note: nvHelp("pth"),
      facets: [["pr", "ทุกคู่", (r) => r.pl], ["hp", "ทุกจำนวนทอด", (r) => r.hops + " ทอด"]],
      cols: [["#", () => 0, "n"], ["จาก → ถึง", (r) => r.pl, "t"], ["เส้นทาง", chainT, "t", chainH], ["ทอด", (r) => r.hops, "a", (r) => fmt0(r.hops)], ["ยอดคอขวด (บาท)", (r) => r.bott, "a", (r) => `<b>${fmt(r.bott)}</b>`],
        ...(NV.tm && !und ? [["รายการแรกที่ใช้", (r) => min2iso(Math.floor(r.t[0])).slice(0, 10), "d", (r) => dTh(min2iso(Math.floor(r.t[0])))], ["ถึงปลายทาง", (r) => min2iso(Math.floor(r.t.at(-1))).slice(0, 10), "d", (r) => dTh(min2iso(Math.floor(r.t.at(-1))))]] : []),
        ["", () => "", "x", () => `<span class="gchev">${IC("route", 15)}</span>`]],
      rowAttr: () => 'class="click" title="เปิดชาร์ตเส้นทางนี้"', onRow: (r) => nvFocus("p", r) });
    return;
  }
  const B = X.bet, R = B.rows, show = NV.all ? R : R.slice(0, NV_PTOP);
  $("#nvSum").innerHTML = `<span>ต้นทาง-ปลายทาง: ${NV.bs === "sel" && X.ids.length >= 2 ? "บัญชีที่เลือก" : "บัญชีที่มี statement ทุกบัญชี"}${NV.bs === "sel" && X.ids.length < 2 ? " (เลือกบัญชีไม่ถึง 2 บัญชี)" : ""} <b>${fmt0(B.src.length)}</b> บัญชี</span><span class="muted">· ${fmt0(B.pairs)} คู่ เชื่อมถึงกัน ${fmt0(B.reach)} คู่ · ${NV.dir === "u" ? "ไม่ดูทิศ" : "ตามทิศเงิน"}</span>${nvShowAll(R.length, NV_PTOP)}`;
  $("#nvCh").innerHTML = R.length ? `<div class="nvsv">${nvBetSvg(G, show, Wc)}</div>` : `<div class="nvempty">${IC("net", 30)}<p class="muted">ไม่พบบัญชีที่เป็นทางผ่านบนเส้นทางที่สั้นที่สุดระหว่างบัญชีต้นทาง-ปลายทาง${NV.bs === "sel" ? " (บัญชีที่เลือกอาจโอนถึงกันโดยตรง — ดูแท็บเส้นทางระหว่างบัญชี หรือเลือก \"บัญชีที่มี statement ทุกบัญชี\")" : ""}</p></div>`;
  const gl = (r) => nvGl(nvInf(G, r.x).g);
  xtMount($("#nvTb"), { id: "nvBet", title: "บัญชีศูนย์กลาง (betweenness)", ph: "ค้นหาชื่อ / เลขบัญชี", rows: R, ...nvXl("บัญชีศูนย์กลาง"), sort0: [[4, -1]], note: nvHelp("bet"),
    facets: [["grp", "ทุกกลุ่ม", gl], ["st", "ทุกบัญชี", (r) => (G.AI[r.x] >= 0 ? "มี statement" : "ไม่มี statement")]],
    cols: [["#", () => 0, "n"], ["บัญชี", (r) => nvNodeT(G, r.x), "t", (r) => nvNode(G, r.x)], ["กลุ่ม", gl, "t", (r) => gTag(nvInf(G, r.x).col, gl(r))], ["statement", (r) => (G.AI[r.x] >= 0 ? "มี" : "–"), "t"],
      ["ความเป็นตัวกลาง (%)", (r) => r.pct, "a", (r) => `<b>${r.pct.toFixed(r.pct < 10 ? 2 : 1)}</b>`], ["คู่ต้นทาง-ปลายทางที่ผ่าน", (r) => r.b, "a", (r) => r.b.toFixed(r.b < 100 ? 2 : 0)], ["คู่โอน (บัญชี)", (r) => r.deg, "a", (r) => fmt0(r.deg)],
      ["เชื่อมบัญชีที่มี statement", (r) => r.sdeg, "a", (r) => fmt0(r.sdeg)], ["เงินเข้า (บาท)", (r) => r.vIn, "a", (r) => fmt(r.vIn)], ["เงินออก (บาท)", (r) => r.vOut, "a", (r) => fmt(r.vOut)], ["", () => "", "x", () => `<span class="gchev">${IC("net", 15)}</span>`]],
    rowAttr: () => 'class="click" title="เปิดชาร์ตบัญชีนี้"', onRow: (r) => nvFocus("n", r.x) });
}

/* ---------- หน้าต่างชาร์ตเฉพาะ : ชาร์ต + ตารางรายการครบทุกแถว + Excel + ไปหน้าวิเคราะห์ ---------- */
function nvTxRows(G, L) {                                                // L = [{e, hop?, used?}] -> แถวรายการ (ตัดแถวซ้ำที่เห็นจาก statement 2 ฝั่ง เก็บแถวโอนออก)
  mirInit(); const S = new Set(); for (const o of L) for (const i of G.eT[o.e]) S.add(i);
  const rows = []; for (const o of L) for (const i of G.eT[o.e]) { if (IN_K.includes(DB.tx[i][2]) && MIRO[i] >= 0 && S.has(MIRO[i])) continue; rows.push({ i, hop: o.hop, star: o.used === i }); }
  return rows;
}
function nvSides(i) {
  const r = DB.tx[i], a = DB.accounts[r[0]], c = DB.cps[DB.txq && DB.txq[i] ? DB.txo[i] : r[4]];
  const me = [a.name, `${a.bank} ${a.acc}`, accCol(r[0])], cp = [c[1] || "ไม่ระบุชื่อ", `${c[2] || ""} ${nvAcc(c[0])}`.trim(), cpCol(DB.txq && DB.txq[i] ? DB.txo[i] : r[4])];
  return IN_K.includes(r[2]) ? [cp, me] : [me, cp];
}
function nvFocus(kind, p, keep) {
  if (!keep) NVF = null;
  const G = NVX.G, S = NVX.ids; let title = "", sub = "", svg = "", L = [], X = [], Y = [], hop = false;
  const Wm = Math.min(980, innerWidth - 60);
  if (kind === "c" || kind === "n") {
    const x = kind === "c" ? p.x : p, I = nvInf(G, x), r = kind === "c" ? p : null, full = kind === "n" || (NVF && NVF.x === x && NVF.full);
    NVF = { kind, p, x, full };
    let Lf, Rt;
    if (!full) { Lf = [...r.fromS].map(([s, e]) => ({ y: s, w: G.W[e], n: G.C[e], e })); Rt = [...r.toS].map(([s, e]) => ({ y: s, w: G.W[e], n: G.C[e], e })); }
    else { const pick = (es, end) => { const A = es.map((e) => ({ y: end(e), w: G.W[e], n: G.C[e], e })).sort((a, b) => b.w - a.w); if (A.length <= NV_EGO + 1) return A;
        const rest = A.slice(NV_EGO); return A.slice(0, NV_EGO).concat([{ y: null, lab: `อื่น ๆ ${fmt0(rest.length)} บัญชี`, w: rest.reduce((t, z) => t + z.w, 0), n: rest.reduce((t, z) => t + z.n, 0) }]); };
      Lf = pick(G.inn[x], (e) => G.eU[e]); Rt = pick(G.out[x], (e) => G.eV[e]); }
    L = (full ? [...G.inn[x], ...G.out[x]] : r.es).map((e) => ({ e }));
    title = (kind === "c" ? "ตัวเชื่อม: " : "บัญชี: ") + I.lab; sub = `${I.sub} · ${nvGl(I.g)}${kind === "c" ? ` · ${NV_PAT[r.pat][0]} · เชื่อมกับบัญชีที่เลือก ${r.ss} บัญชี` : ""}`;
    svg = nvEgoSvg(G, x, Lf, Rt, Wm);
    const nb = full ? [...new Set([...G.inn[x].map((e) => G.eU[e]), ...G.out[x].map((e) => G.eV[e])])] : [...new Set([...r.fromS.keys(), ...r.toS.keys()])];
    if (G.AI[x] >= 0) { X = [x]; Y = full ? [] : nvKeys(G, nb); } else { X = nb.filter((y) => G.AI[y] >= 0); Y = nvKeys(G, [x]); }
    if (kind === "c") sub += ` · <button type="button" class="chip sm${full ? " on" : ""}" data-nvfull="1">${full ? "เฉพาะบัญชีที่เลือก" : "แสดงคู่โอนทั้งหมดของบัญชีนี้"}</button>`;
  } else if (kind === "p" || kind === "e") {
    const r = kind === "p" ? p : { p: [G.eU[p], G.eV[p]], e: [p], d: [1], t: [nvTimes(G, p)[0]], hops: 1, bott: G.W[p] };
    NVF = { kind, p }; hop = kind === "p";
    const tm = kind === "p" && NV.tm && NV.dir !== "u";
    L = r.e.map((e, q) => { let used = -1; if (tm) { const ii = G.eT[e].find((i) => Math.abs(DB.tx[i][1] + Math.max(0, txSec(i)) / 60 - r.t[q]) < 1e-6); if (ii != null) used = ii; } return { e, hop: q + 1, used }; });
    title = (kind === "p" ? "เส้นทาง: " : "โอนตรง: ") + r.p.map((x) => nvCut(nvInf(G, x).lab, 24)).join(kind === "p" && r.d.includes(-1) ? " – " : " → ");
    sub = kind === "p" ? `${r.hops} ทอด · ยอดคอขวด ${fmt(r.bott)} บาท${tm ? " · ★ = รายการแรกที่ทันเวลาในแต่ละทอด" : ""}` : `${fmt(G.W[p])} บาท · ${fmt0(G.C[p])} ครั้ง`;
    svg = nvChainSvg(G, [r], r.hops, Wm, { tm, at: "x" });
    X = r.p.filter((x) => G.AI[x] >= 0); Y = nvKeys(G, r.p);
  }
  const rows = nvTxRows(G, L);
  NVF.go = { X: X.map((x) => G.AI[x]).filter((ai) => ai >= 0), Y };
  openModal(`<div class="nvfh"><h3>${IC(kind === "p" ? "route" : "net", 18)} ${esc(title)}</h3><span class="hx">${ibx("flow", "ไปหน้าวิเคราะห์เส้นเงิน (บัญชีชุดนี้)", 'data-nvgo="1"')}${kind === "c" && window.czRsB ? czRsB("ibx") : ""}${ibx("x", "ปิด", 'data-nvcl="1"')}</span></div>
    <p class="muted nvfs">${sub}</p><div class="nvsv nvsvm">${svg}</div><div id="nvFt"></div>`, "wide");
  const box = $("#modalBox");
  box.onclick = (e) => { const b = e.target.closest("[data-nvgo],[data-nvcl],[data-nvfull],[data-nvf]"); if (!b) return;
    if (b.dataset.nvcl) return closeModal();
    if (b.dataset.nvgo) { closeModal(); return nvAna(NVF.go.X, NVF.go.Y); }
    if (b.dataset.nvfull) { NVF.full = !NVF.full; return nvFocus(NVF.kind, NVF.p, true); }
    const [k, v] = b.dataset.nvf.split(":"); if (k === "n" && +v !== NVF.x) return nvFocus("n", +v); };
  if (typeof XTS !== "undefined") delete XTS.nvTx;
  xtMount($("#nvFt"), { id: "nvTx", title: "รายการ", ph: "ค้นหาชื่อ / เลขบัญชี", rows, xl: () => ["เครือข่ายบัญชี - รายการ - " + title], xlr: () => fRange(NV.from, NV.to), sort0: hop ? [[2, 1], [1, 1]] : [[1, 1]], lims: [100, 0],
    note: "รายการตาม statement ของคู่บัญชีในชาร์ต ครบทุกแถว · รายการเดียวกันที่เห็นจาก statement ทั้ง 2 ฝั่งแสดงแถวเดียว (แถวโอนออก) · ยอดในชาร์ตใช้ยอดฝั่งที่มากกว่าของคู่บัญชี",
    cols: [["#", () => 0, "n"], ["วันเวลา", (r) => tlIso(DB.tx[r.i][1], r.i), "t", (r) => `<span class="nw">${esc(dtTi(r.i))}</span>`],
      ...(hop ? [["ทอด", (r) => r.hop, "a", (r) => `${r.hop}${r.star ? " ★" : ""}`]] : []),
      ["ผู้โอน", (r) => nvSides(r.i)[0].slice(0, 2).join(" "), "t", (r) => { const s = nvSides(r.i)[0]; return `<span class="gbar" style="--c:${s[2]}">${esc(s[0])} <small class="muted">${esc(s[1])}</small></span>`; }],
      ["ผู้รับ", (r) => nvSides(r.i)[1].slice(0, 2).join(" "), "t", (r) => { const s = nvSides(r.i)[1]; return `<span class="gbar" style="--c:${s[2]}">${esc(s[0])} <small class="muted">${esc(s[1])}</small></span>`; }],
      ["ยอดเงิน (บาท)", (r) => DB.tx[r.i][3], "a", (r) => `<b>${fmt(DB.tx[r.i][3])}</b>${(DB.tx[r.i][5] || 1) > 1 ? ` <small class="muted">(${fmt0(DB.tx[r.i][5])} ครั้ง)</small>` : ""}`],
      ["ช่องทาง", (r) => txCh(r.i), "t"], ["statement ของ", (r) => { const a = DB.accounts[DB.tx[r.i][0]]; return `${a.bank} ${a.acc}`; }, "t"]],
    sum: (R) => `รวม ${M(R.reduce((t, r) => t + DB.tx[r.i][3], 0))}` });
}
function nvAna(X, Y) {                                                   // หน้าวิเคราะห์ : บัญชีที่มี statement ของชุด = ฝั่งบัญชี ; คีย์บัญชีของชุด = ฝั่งคู่โอน
  resetF(); F.from = NV.from; F.to = NV.to; F.min = NV.min || 0; X.forEach((ai) => F.accs.add(ai)); Y.forEach((k) => F.cpa.add(k));
  go("ana");
}

/* ---------- ตัวจัดการเหตุการณ์ของหน้า ---------- */
function nvAdd(k) {
  if (NV.S.includes(k)) return; if (NV.S.length >= NV_SMAX) return toast(`เลือกได้ไม่เกิน ${NV_SMAX} บัญชี`);
  const G = NVX && NVX.G, x = G ? G.id.get(k) : null; if (x != null) NV.lab.set(k, nvInf(G, x));
  NV.S.push(k); NV.all = false;
}
/* ปุ่ม กลับมุมมองเริ่มต้น (chartprint.js) : คงแท็บ บัญชีที่เลือก และช่วงวันที่ */
document.addEventListener("czreset", (e) => { const el = e.detail && e.detail.el; if (!el || !NV) return;
  if (NVF && el.closest(".nvfh")) return nvFocus(NVF.kind, NVF.p); if (!el.closest("#nvCh")) return;
  Object.assign(NV, { min: 0, hop: 3, tm: true, xm: true, mg: false, dir: "d", bs: "all", all: false, pair: "", pf: "" }); nvRun(); });
function nvClick(e) {
  if (e.target.closest("[data-info]")) return;
  const sg = $("#nvSug"), b = e.target.closest("[data-nvdel],[data-nvadd],[data-nvclr],[data-nvana],[data-nvtab],[data-nvtg],[data-nvhop],[data-nvdir],[data-nvbs],[data-nvpair],[data-nvall],[data-nvf],[data-nvpick],[data-nvpf]");
  if (sg && !e.target.closest(".nvqw")) sg.hidden = true;
  if (!b) return; const d = b.dataset;
  if (d.nvdel) { NV.S = NV.S.filter((k) => k !== d.nvdel); NV.all = false; return nvRun(); }
  if (d.nvadd) { if (NV.S.includes(d.nvadd)) NV.S = NV.S.filter((k) => k !== d.nvadd); else nvAdd(d.nvadd); return nvRun(); }
  if (d.nvclr) { NV.S = []; return nvRun(); }
  if (d.nvpick) { NV.pick = !NV.pick; return nvRun(); }
  if (d.nvana) { const G = NVX.G, ids = NVX.ids; return nvAna(ids.map((x) => G.AI[x]).filter((ai) => ai >= 0), []); }
  if (d.nvtab) { NV.tab = d.nvtab; NV.all = false; return nvRun(); }
  if (d.nvtg) { NV[d.nvtg] = !NV[d.nvtg]; return nvRun(); }
  if (d.nvhop) { NV.hop = +d.nvhop; return nvRun(); }
  if (d.nvdir) { NV.dir = d.nvdir; return nvRun(); }
  if (d.nvbs) { NV.bs = d.nvbs; NV.all = false; return nvRun(); }
  if (d.nvpair) { NV.pair = d.nvpair; NV.all = false; return nvBody(); }
  if (d.nvall) { NV.all = !NV.all; return nvBody(); }
  if (d.nvpf != null) { NV.pf = NV.pf === d.nvpf ? "" : d.nvpf; NV.all = false; return nvBody(); }
  if (d.nvf) { const [k, v] = d.nvf.split(":"), X = NVX;
    if (k === "c") return nvFocus("c", (X.comF || X.com.rows)[+v]);
    if (k === "e") return nvFocus("e", X.com.direct[+v]);
    if (k === "q") { const RP = X.pth.rows.filter((r) => r.pk === NV.pair); return nvFocus("p", RP[+v]); }
    if (k === "b") return nvFocus("n", X.bet.rows[+v].x);
    if (k === "s") return nvFocus("n", +v); }
}
function nvChange(e) {
  const t = e.target;
  if (t.id === "nvFrom" || t.id === "nvTo") { const v = t.value; if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return; if (t.id === "nvFrom") NV.from = v < DB.lo ? DB.lo : v; else NV.to = v > DB.hi ? DB.hi : v; if (NV.from > NV.to) [NV.from, NV.to] = [NV.to, NV.from]; return nvRun(); }
  if (t.id === "nvMin") { NV.min = +t.value || 0; return nvRun(); }
}
let NVQT = 0;
function nvInput(e) {
  if (e.target.id !== "nvQ") return; clearTimeout(NVQT); const q = e.target.value.trim().toLowerCase();
  NVQT = setTimeout(() => { const sg = $("#nvSug"), G = NVX && NVX.G; if (!sg || !G) return; if (q.length < 2) { sg.hidden = true; return; }
    if (!G.SX) G.SX = G.K.map((_, x) => { const I = nvInf(G, x); return `${I.lab} ${I.sub} ${dg(I.sub)}`.toLowerCase(); });
    const qd = dg(q), hit = []; for (let x = 0; x < G.n; x++) if (G.SX[x].includes(q) || (qd.length >= 4 && G.SX[x].includes(qd))) hit.push(x);
    hit.sort((a, b) => (G.AI[b] >= 0) - (G.AI[a] >= 0) || G.sIn[b] + G.sOut[b] - (G.sIn[a] + G.sOut[a]));
    sg.innerHTML = hit.slice(0, 14).map((x) => { const I = nvInf(G, x), k = G.K[x], on = NV.S.includes(k); return `<button type="button" data-nvadd="${esc(k)}"${on ? ' class="on"' : ""}><span class="dot" style="background:${I.col}"></span><span>${esc(nvCut(I.lab, 40))}${I.stm ? " ●" : ""}<br><small class="muted">${esc(I.sub)} · ${esc(nvGl(I.g))}</small></span><small>${M(G.sIn[x] + G.sOut[x])}</small></button>`; }).join("")
      || `<p class="muted" style="padding:8px">ไม่พบบัญชีในช่วงวันที่ / ยอดที่ตั้ง</p>`;
    sg.hidden = false; }, 160);
}

/* ---------- หน้าวิเคราะห์ : แถว "ตัวเชื่อมร่วม" ในแผงตัวกรองคู่โอน ---------- */
function nvAnaS() { const S = new Set(F.accs); if (F.gx && F.gx.size) DB.accounts.forEach((a, i) => { if (F.gx.has(a.g)) S.add(i); }); return [...S]; }
function netCpaRow() {
  const row = $("#netRow"); if (!row) return; row.hidden = false;
  const S = nvAnaS(), help = infoI("รายชื่อคู่โอนด้านล่าง = บัญชีที่ทำรายการโดยตรงกับบัญชีที่เลือก · ตัวเชื่อมร่วม = บัญชีที่ทำรายการกับบัญชีที่เลือกตั้งแต่ 2 บัญชีขึ้นไป (เช่น รับเงินจากบัญชีหนึ่งแล้วโอนให้อีกบัญชี) — กดชิปเพื่อเลือกตัวเชื่อมร่วมทั้งหมดเป็นคู่โอน (กดซ้ำ = เอาออก) · บัญชีที่เชื่อมกันผ่านหลายทอด ดูที่หน้าเครือข่ายบัญชี › เส้นทางระหว่างบัญชี · ไม่นับร้านค้า / ตัวกลางชำระเงิน / ถอน-ฝากเงินสด");
  const net = `<button type="button" class="chip sm" data-neto="1" title="เปิดหน้าเครือข่ายบัญชี (ตัวเชื่อมร่วม · เส้นทางระหว่างบัญชี · บัญชีศูนย์กลาง)">${IC("route", 14)} หน้าเครือข่าย</button>`;
  if (S.length < 2) { NVA = null; row.innerHTML = `<span class="muted nvh">${IC("net", 15)} ตัวเชื่อมร่วม: เลือกบัญชีตั้งแต่ 2 บัญชี (หรือทั้งกลุ่ม)</span>${net}${help}`; return; }
  const G = nvGraph({ from: F.from, to: F.to, min: F.min || 0, mg: false }), ids = [...new Set(S.map((ai) => G.id.get(acK(ai))))].filter((x) => x != null);
  const R = ids.length >= 2 ? nvCommon(G, ids, { tm: true, skip: nvSkipF(G, ids, true) }).rows : [], ks = nvKeys(G, R.map((r) => r.x)), on = ks.length > 0 && ks.every((k) => F.cpa.has(k)), nr = R.filter((r) => r.pat === "r").length;
  NVA = { G, R, ks };
  row.innerHTML = (R.length ? `<button type="button" class="chip${on ? " on" : ""}" data-netc="1" title="${on ? "เอาตัวเชื่อมร่วมออกจากคู่โอนที่เลือก" : "เลือกตัวเชื่อมร่วมทั้งหมดเป็นคู่โอน"}">${IC("net", 15)} ตัวเชื่อมร่วม <b>${fmt0(R.length)}</b> ราย${nr ? ` · รับ-ส่ง (เรียงเวลา) ${fmt0(nr)}` : ""}</button>`
    : `<span class="muted nvh">${IC("net", 15)} ไม่พบตัวเชื่อมร่วมของบัญชีที่เลือก (ทำรายการกับบัญชีที่เลือกตั้งแต่ 2 บัญชี)</span>`) + net + help;
}
function netPick() {
  if (!NVA || !NVA.ks.length) return;
  const on = NVA.ks.every((k) => F.cpa.has(k));
  if (on) NVA.ks.forEach((k) => F.cpa.delete(k));
  else NVA.ks.forEach((k) => F.cpa.add(k));                             // ป้ายชิปคู่โอนใช้ cpaLab (หาจากข้อมูลเอง)
}
function netFromAna() {
  nvInit(); const S = nvAnaS().map(acK);
  if (S.length > NV_SMAX) toast(`เลือกได้ไม่เกิน ${NV_SMAX} บัญชี — ใช้ ${NV_SMAX} บัญชีแรก`);
  NV.S = S.slice(0, NV_SMAX); NV.from = F.from; NV.to = F.to; NV.min = F.min || 0; NV.tab = NV.S.length >= 2 ? "com" : "bet"; NV.all = false;
  go("net");
}
window.pNet = pNet; window.netCpaRow = netCpaRow; window.netPick = netPick; window.netFromAna = netFromAna;
