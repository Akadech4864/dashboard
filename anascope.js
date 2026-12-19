/* หน้าวิเคราะห์ : ตัวเลข ตาราง และกราฟใต้ผัง = บัญชีที่กดในผัง (ผู้ใช้สั่ง 14 ธ.ค. 69 "กดดูบัญชีในหน้าวิเคราะห์ แบบสโคปแต่ละบัญชี ให้แสดงรายละเอียดเป็นตารางด้านล่าง และตัวเลขในแดชบอร์ดก็เปลี่ยนด้วย")
   กดกล่องในผัง = เปลี่ยนเฉพาะส่วนใต้ผัง ผังไม่วาดใหม่ ไม่ขยับ ; ไม่แตะตัวกรองของหน้า (กดที่ว่าง / ✕ = กลับเป็นทั้งหน้า)
   ยอดในการ์ด = ยอดในกล่องที่กด : ใช้รายการชุดเดียวกับที่ผังรวมยอด (linkview.js lvScope / stview.js stScope) ; ไฟล์นี้อ่านข้อมูลอย่างเดียว ไม่มีการไล่เงิน */
(() => {
  const E = (s) => esc(String(s == null ? "" : s)), MODE = { lk: "a", st: "f" }; let ROOT = 0, KS = null, KSK = "", CUR = null, KEY = "", PLUS = null, tm = 0, pill = 0;
  const bare = () => !F.accs.size && !(F.gx && F.gx.size) && !F.cpa.size && !F.cpg.size, xOnly = () => (F.accs.size || (F.gx && F.gx.size)) && !F.cpa.size && !F.cpg.size && !(F.q || "").trim() && !F.dn && F.cpm === "raw" && !F.ak;
  const lk = () => F.fls === "lk" && !!window.lvOn && window.lvOn(), stA = () => F.fls === "st" && typeof stOn === "function" && stOn(), kd = () => (lk() ? "lk" : stA() ? "st" : "");
  const roots = () => (lk() ? window.lvRoots() : stA() ? stRoot() : []);
  /* รายการที่เห็นจาก statement ของอีกฝั่งเท่านั้น (statement ของบัญชีในชุด A ไม่มีแถวคู่) — กติกาเดียวกับ stAgg */
  function one(A) {
    mirInit(); const a = day2min(F.from), b = day2min(F.to) + 1440, mn = F.min || 0, o = []; for (let i = 0; i < DB.tx.length; i++) {
      const r = DB.tx[i]; if (A.has(r[0]) || r[1] < a || r[1] >= b || r[3] < mn || hidSkip(r[0]) || (F.kinds.size && !F.kinds.has(KFLIP[r[2]]))) continue; const x = CPAI.get(cpOf(i)); if (x == null || !A.has(x)) continue;
      const j = IN_K.includes(r[2]) ? MIRO[i] : MIRI[i]; if (j >= 0 && A.has(DB.tx[j][0])) { const q = DB.tx[j]; if (q[1] >= a && q[1] < b && q[3] >= mn) continue; } o.push(i); } return o; }
  const swap = (s, f) => { const o = { accs: F.accs, gx: F.gx, cpa: F.cpa, cpg: F.cpg, kinds: F.kinds }; Object.assign(F, { accs: s.FA || new Set(), gx: new Set(), cpa: s.FC || new Set(), cpg: s.FG || new Set() }); if (s.FK) F.kinds = s.FK; try { return f(); } finally { Object.assign(F, o); } };
  const all = (A) => swap({ FA: A }, () => filterTx().concat(perOn() ? [] : one(A)));
  const sig = () => { const k = kd(); return [k, k === "lk" ? window.lvSel() : k === "st" ? window.stSel() : "", k ? MODE[k] : "", ROOT && k && bare() ? "r" : ""].join("|"); };
  /* ขอบเขตที่กดอยู่ : {nm ชื่อ, sub, rows รายการ, FA / FC / FG / FK ตัวกรองที่เทียบเท่า, flip มุมมองของคนที่ไม่มี statement, modes} ; ไม่มี = null */
  window.ascGet = () => {
    if (!F || TAB !== "ana" || (F.dn && DNQ)) return null; const k = kd(); if (!k) return null; let s = k === "lk" ? window.lvScope(MODE.lk) : window.stScope(MODE.st, { swap, all });
    if (!s && ROOT && bare()) { const R = new Set(roots()); if (R.size) s = { root: 1, nm: R.size === 1 ? DB.accounts[[...R][0]].name : `${fmt0(R.size)} บัญชีในผัง`, FA: R, inn: 1, rows: all(R) }; }
    if (s) { const id = k + "|" + (k === "lk" ? window.lvSel() : window.stSel()) + (s.root ? "r" : ""); if (KSK !== id) { KSK = id; KS = null; } s.ks = KS; } else KS = null;
    return s; };
  window.ascKind = (t) => { if (!CUR) return false; const a = t ? t.split(",").map(Number) : [], same = KS && a.length === KS.size && a.every((z) => KS.has(z)); KS = same || !a.length ? null : new Set(a); if (ANA_SC) ANA_SC(); return true; };
  window.ascKey = () => { KEY = sig(); };
  window.ascSwap = (s) => { const o = { accs: F.accs, gx: F.gx, cpa: F.cpa, cpg: F.cpg }; Object.assign(F, { accs: s.FA || new Set(), gx: new Set(), cpa: s.FC || new Set(), cpg: s.FG || new Set() }); return () => Object.assign(F, o); };
  /* เลือกบัญชีเป็นตัวกรองของหน้า : เติมรายการที่เห็นจาก statement ของอีกฝั่งเท่านั้น ให้การ์ดและตารางเท่ากับยอดในผัง (เว็บคดีต้นแบบ ; เฉพาะเมื่อแสดงผังที่นับรวมรายการเหล่านี้) */
  window.ascPlus = (I) => { PLUS = null; if (perOn() || TAB !== "ana" || !xOnly() || !(F.fls === "lk" || stA())) return I; const A = new Set(F.accs); if (F.gx && F.gx.size) DB.accounts.forEach((a, i) => { if (F.gx.has(a.g)) A.add(i); }); const P = one(A); if (!P.length) return I; PLUS = P; return I.concat(P); };
  window.ascSync = () => { if (TAB !== "ana" || sig() === KEY) return; clearTimeout(tm); tm = setTimeout(() => { if (TAB === "ana" && ANA_SC && sig() !== KEY) { pill = 1; ANA_SC(); } }, 30); };
  window.ascCur = () => CUR; window.ascName = () => (CUR ? (CUR.file || CUR.nm) + (CUR.ks && CUR.ks.size ? " " + [...CUR.ks].map((z) => DB.kinds[z].split(" (")[0]).join(" ") : "") : "");
  window.ascApply = () => { const s = CUR; if (!s || s.fix) return false; const o = fSnap(); o._y = scrollY; FHIST.push(o); F.accs = new Set(s.FA || []); F.gx = new Set(); F.cpa = new Set(s.FC || []); F.cpg = new Set(s.FG || []); if (s.ks && s.ks.size) F.kinds = new Set(s.ks); else if (s.FK) F.kinds = new Set(s.FK); ROOT = 0; if (window.stSelOff) stSelOff(); if (ANA_UPD) ANA_UPD(); return true; };
  /* แถบบอกขอบเขต เหนือการ์ดยอดรวม */
  window.ascPaint = (s) => {
    CUR = s; if (s) PLUS = null; const h = document.getElementById("aScp"); if (!h) return; const k = kd(); let t = "";
    if (s && !s.root) t = `<b class="ascn" style="--c:${s.c || "#0A66C2"}">${E(s.nm)}</b>${s.sub ? `<small>${E(s.sub)}</small>` : ""}${(s.modes || []).map(([m, l, ti]) => `<button type="button" class="chip sm${s.m === m ? " on" : ""}" data-asc="m:${m}" title="${E(ti || "")}">${E(l)}</button>`).join("")}<button type="button" class="ibx sm" data-asc="x" title="กลับเป็นทั้งหน้า" aria-label="กลับเป็นทั้งหน้า">✕</button>`;
    else if (k && bare()) { const n = roots().length, N = DB.accounts.filter((_, i) => !hidSkip(i)).length; if (n && n < N) t = `<button type="button" class="chip sm${s ? "" : " on"}" data-asc="r:0">ทุกบัญชีที่มี statement (${fmt0(N)})</button><button type="button" class="chip sm${s ? " on" : ""}" data-asc="r:1">เฉพาะ ${fmt0(n)} บัญชีที่เริ่มในผัง</button>`; }
    const nt = s && s.self && s.self[1] ? `ไม่นับเงินโอนระหว่างบัญชีของชื่อเดียวกัน ${M(s.self[0])} (${fmt0(s.self[1])} ครั้ง) <button type="button" class="chip sm" data-asc="self">ดูรายการ</button>` : PLUS ? `รวม ${fmt0(PLUS.length)} รายการ ${M(PLUS.reduce((a, i) => a + DB.tx[i][3], 0))} ที่เห็นจาก statement ของอีกฝั่งเท่านั้น จึงเท่ากับยอดในผัง` : "";
    h.hidden = !t && !nt; h.classList.toggle("sel", !!(s && !s.root)); h.innerHTML = (t ? `<span class="ascl">ตัวเลขและตารางด้านล่าง</span>${t}` : "") + (nt ? `<span class="ascs">${nt}</span>` : "");
    flo(s && !s.root && pill ? s : null); pill = 0; };
  /* ปุ่มลอย : ส่วนใต้ผังอยู่นอกจอ ให้กดลงไปดูได้ทันที */
  let PB = null, IO = null; const flo = (s) => {
    if (!PB) { PB = document.createElement("button"); PB.type = "button"; PB.id = "ascF"; PB.hidden = true; PB.onclick = () => { const h = document.getElementById("aScp"); PB.hidden = true; if (h) scrollTo({ top: scrollY + h.getBoundingClientRect().top - 76, behavior: "smooth" }); }; document.body.appendChild(PB); }
    if (IO) { IO.disconnect(); IO = null; } const h = document.getElementById("aScp"), r = h && h.getBoundingClientRect(), fs = document.querySelector(".lvfs,.flfs"); if (!s || !h || fs || (r.top > 60 && r.bottom < innerHeight - 120)) { PB.hidden = true; return; }
    PB.innerHTML = `${IC("list", 15)}<span>ดูตัวเลขและตาราง: <b>${E(s.nm)}</b></span><i>↓</i>`; PB.hidden = false; if (window.IntersectionObserver) { IO = new IntersectionObserver((L) => { if (L.some((x) => x.isIntersecting)) { PB.hidden = true; IO.disconnect(); IO = null; } }); IO.observe(h); } };
  window.ascOff = () => { if (PB) PB.hidden = true; };
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-asc]"); if (!b) return; e.stopPropagation(); const [a, v] = b.dataset.asc.split(":");
    if (a === "self") return famTx(`${CUR.nm} — โอนระหว่างบัญชีของชื่อเดียวกัน`, CUR.self[2], ""); if (a === "m") { const k = kd(); if (k) MODE[k] = v; } if (a === "r") ROOT = +v; if (a === "x") { if (lk()) return window.lvPick(""); if (window.stSelOff) stSelOff(1); }
    if (ANA_SC) ANA_SC(); }, true);
  const st = document.createElement("style"); st.textContent = `.ascb{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin:10px 0 8px;font-size:.86rem}.ascb[hidden]{display:none}.ascb.sel{border-left:4px solid #FFD403;background:var(--card,#fff);border-radius:8px;padding:8px 10px}.ascl{color:var(--mut,#5B6770)}.ascn{border-left:4px solid var(--c);padding-left:7px}.ascb small{color:var(--mut,#5B6770)}.ascs{flex:1 1 100%;color:var(--mut,#5B6770);font-size:.8rem}#ascF{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:45;display:inline-flex;align-items:center;gap:7px;max-width:min(88vw,460px);padding:10px 16px;border:0;border-radius:22px;background:#00264D;color:#fff;font:inherit;font-size:.88rem;box-shadow:0 4px 16px rgba(0,0,0,.28);cursor:pointer}#ascF[hidden]{display:none}#ascF span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ascF i{font-style:normal;color:#FFD403;font-weight:700}@media(max-width:760px){#ascF{bottom:92px;max-width:76vw;left:16px;transform:none}}`; document.head.appendChild(st);
})();
