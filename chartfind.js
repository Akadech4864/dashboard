/* ค้นหาในผัง หน้าไล่เงินเรียงกรรม (ผู้ใช้สั่ง 13 ธ.ค. 69 "ให้มีปุ่มค้นหาด้วย ทั้งเลข บช ชื่อบัญชี หรืออื่นๆ ในชาร์ท")
   ปุ่มแว่นในแถบเครื่องมือผัง (chartprint.js czTools → cfBtn) : พิมพ์ ชื่อบัญชี / เลขบัญชี (มีขีดหรือไม่ก็ได้ บางส่วนก็ได้) / ยอดเงิน / วันที่ / กรรม 45 → กล่องที่ตรงขึ้นกรอบส้ม เลื่อนไปหา Enter หรือ › = ถัดไป
   ชื่อที่ถูกตัดท้ายในกล่อง = จับจากเลขบัญชีของชื่อนั้นในข้อมูล (DB.cps / DB.accounts) ; กล่องที่รวมไว้ใน "อีก n ปลายทาง" / บัญชีที่ยังไม่คลี่ : ไม่พบในที่แสดง = คลี่ให้เองแล้วค้นซ้ำ / พบแล้ว = มีปุ่มค้นในที่ซ่อนด้วย ; ปิดค้นหา = คืนการคลี่เดิม
   คำค้นใช้ร่วมทุกแท็บของหน้า ; กรอบไฮไลต์ (.czqg) ไม่ติดในภาพ PNG / พิมพ์ ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
(() => {
  const CF = { o: 0, q: "", i: 0, L: [], ex: 0, tried: "", busy: 0, fc: 0 }, NS = "http://www.w3.org/2000/svg"; let sv0 = null, tm = 0;
  const IC_ = (d) => `<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I_S = '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>', I_P = '<path d="m15 6-6 6 6 6"/>', I_N = '<path d="m9 6 6 6-6 6"/>', I_X = '<path d="M6 6l12 12M18 6 6 18"/>';
  const at = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  window.cfBtn = () => !CF.o ? `<button type="button" class="czi" data-cf="o" title="ค้นหาในผัง — ชื่อบัญชี / เลขบัญชี / ยอดเงิน / วันที่" aria-label="ค้นหาในผัง">${IC_(I_S)}</button>`
    : `<span class="czq">${IC_(I_S)}<input type="text" data-cfq inputmode="search" enterkeyhint="next" autocomplete="off" placeholder="ชื่อ · เลขบัญชี · ยอดเงิน · วันที่" aria-label="ค้นหาในผัง" value="${at(CF.q)}"><b class="cfn"></b><button type="button" class="cfh" data-cf="all" hidden>＋ ที่ซ่อนอยู่</button><button type="button" data-cf="p" title="ก่อนหน้า (Shift + Enter)" aria-label="ก่อนหน้า">${IC_(I_P)}</button><button type="button" data-cf="n" title="ถัดไป (Enter)" aria-label="ถัดไป">${IC_(I_N)}</button><button type="button" data-cf="x" title="ปิดค้นหา (Esc)" aria-label="ปิดค้นหา">${IC_(I_X)}</button></span>`;
  const SVQ = (h) => (h.id === "flow" && typeof flSvg === "function" ? flSvg() : h.querySelector("svg"));
  const lvq = () => document.querySelector("#lvBox:not([hidden]) .lvmn");   // ผังเส้นเงิน 5 แบบ (linkview.js)
  const cfh = () => window.chf && chf.host();   // กรอบชาร์ตกลาง (chartframe.js)
  const host = () => cfh() || lvq() || document.querySelector("#avR .bqfl") || document.querySelector("#avR .avkch1") || (document.querySelector("#flTb") && document.querySelector("#flow")), ana = () => !document.querySelector("#avR") && !!document.querySelector("#flTb"), RT = (q) => document.querySelector(".chf.fs " + q) || document.querySelector(".chf " + q) || document.querySelector(".chb.fs " + q) || document.querySelector(".chb " + q) || document.querySelector("#avR " + q) || document.querySelector("#lvBox:not([hidden]) " + q) || document.querySelector("#flTb " + q);   // หน้าไล่เงินเรียงกรรม / หน้าวิเคราะห์เส้นเงิน
  const loose = (s) => (typeof nkL === "function" ? nkL(s) : String(s || "").replace(/\s+/g, "")).toLowerCase(), digs = (s) => String(s || "").replace(/\D/g, "").replace(/^0+/, "");
  const inSeq = (t, n) => (t.match(/\(([^()]*)\)/g) || []).some((g) => g.slice(1, -1).split(/[,\s]+/).some((p) => { const m = p.match(/^(\d+)(?:[-–](\d+))?$/); return m && (m[2] ? n >= +m[1] && n <= +m[2] : n === +m[1]); }));
  function matcher(q) {                                                  // คืนตัวตรวจข้อความ 1 บรรทัดในผัง
    const raw = q.trim(), flat = raw.toLowerCase().replace(/\s+/g, ""), ac = raw.match(/^(?:กรรม(?:ที่)?|ฉ\.?|ฟ\.?)\s*(\d+)$/);
    if (ac) return (t) => inSeq(t, +ac[1]);
    if (/^[\d\s,.\-]+$/.test(raw)) { const d = raw.replace(/[\s,\-]/g, ""); if (d.length < 2) return () => false;
      const N = new Set(); if (d.length >= 4 && !d.includes(".")) { const z = d.replace(/^0+/, ""); DB.cps.forEach((c) => { if (N.size < 40 && c[0] && !/x/i.test(c[0]) && digs(c[0]).includes(z)) { const k = loose(c[1]); if (k.length >= 6) N.add(k); } }); DB.accounts.forEach((a) => { if (digs(a.acc).includes(z)) N.add(loose(a.name)); }); }   // ผังที่เขียนแค่ชื่อ (ตามเวลา) = จับจากชื่อของเลขบัญชีนั้น
      const has = (t) => t.replace(/[\s,\-]/g, "").includes(d); return (t) => has(t) || (N.size > 0 && !/[A-Z]{2,6}\s+\d[\d-]{7,}/.test(t) && [...N].some((k) => loose(t).includes(k))); }
    const k = loose(raw), A = new Set(); if (flat.length < 2) return () => false;
    if (k.length >= 2) { DB.cps.forEach((c) => { if (c[0] && !/x/i.test(c[0]) && loose(c[1]).includes(k)) A.add(digs(c[0])); }); DB.accounts.forEach((a) => { if (loose(a.name).includes(k)) A.add(digs(a.acc)); }); }
    return (t) => { if (t.toLowerCase().replace(/\s+/g, "").includes(flat) || (k.length >= 2 && loose(t).includes(k))) return true; const m = t.match(/[A-Z]{2,6}\s+(\d[\d-]{7,15}\d)/); return !!(m && A.has(digs(m[1]))); };
  }
  function boxOf(svg, t) {                                              // กรอบของกล่องที่ข้อความนี้อยู่ (พิกัดของ svg) : สี่เหลี่ยมที่ครอบข้อความ → กลุ่มวงกลม + ชื่อ → ตัวข้อความเอง
    let b; try { b = t.getBBox(); } catch (e) { return null; } if (!b || !b.width) return null;
    const g = t.parentNode, cx = b.x + b.width / 2, cy = b.y + b.height / 2; let R = null, A = Infinity;
    for (const s of g.children) if (s.tagName === "rect" && !s.classList.contains("bqfr")) { const x = +s.getAttribute("x") || 0, y = +s.getAttribute("y") || 0, w = +s.getAttribute("width") || 0, h = +s.getAttribute("height") || 0; if (w > 70 && h > 24 && cx >= x && cx <= x + w && cy >= y && cy <= y + h && w * h < A) { A = w * h; R = [x, y, w, h]; } }
    if (!R && g !== svg) { try { const z = g.getBBox(); if (z.width < 420 && z.height < 300) R = [z.x, z.y, z.width, z.height]; } catch (e) { } }
    if (!R) R = [b.x, b.y, b.width, b.height];
    const m = svg.getScreenCTM().inverse().multiply(g.getScreenCTM()), p = svg.createSVGPoint(), tr = (x, y) => { p.x = x; p.y = y; return p.matrixTransform(m); }, a = tr(R[0], R[1]), c = tr(R[0] + R[2], R[1] + R[3]);
    return { x: a.x, y: a.y, w: c.x - a.x, h: c.y - a.y };
  }
  function collect(svg) {
    const f = matcher(CF.q), S = new Map();
    for (const t of svg.querySelectorAll("text")) { if (t.closest(".nwb,.czqg,.bqdy")) continue; const s = (t.textContent || "").trim(); if (!s || !f(s)) continue; const r = boxOf(svg, t); if (r) S.set(`${Math.round(r.x)},${Math.round(r.y)}`, r); }
    return [...S.values()].sort((a, b) => Math.round(a.x / 60) - Math.round(b.x / 60) || a.y - b.y);
  }
  const tree = () => !document.querySelector("#avR .bqfl") && !(typeof avPotOn === "function" && avPotOn() && AKV.pv === "pot" && AKV.tab === "");   // ผังขมวดก้อน : คลี่เฉพาะ "อีก n ราย" (บัญชีที่คลี่ต่อ = เงินออกทั้งหมดของบัญชีนั้น มากเกินไป)
  const more = (svg) => cfh() ? chf.find.more(cfh()) : lvq() ? lvMore() : ana() ? (F.fln || 0) < 32 && [...svg.querySelectorAll("text")].some((t) => /^อื่นๆ \(รวม\)/.test((t.textContent || "").trim())) : !!svg.querySelector('[data-avlo="0"]') || (tree() && !!svg.querySelector("[data-avx]")) || [...svg.querySelectorAll("text")].some((t) => /^อีก [\d,]+ (ปลายทาง|ราย)/.test((t.textContent || "").trim()));
  let keep = null;
  function expand(on) {                                                  // คลี่ / คืนกล่องที่รวมไว้ใน "อีก n ปลายทาง"
    if (cfh()) { CF.busy = 1; try { CF.ex = on ? 1 : 0; chf.find.expand(cfh(), on); } finally { CF.busy = 0; } return; }
    if (lvq()) { CF.busy = 1; try { CF.ex = on ? 1 : 0; lvExpand(on); } finally { CF.busy = 0; } return; }
    if (ana()) { CF.busy = 1; try { if (on) { keep = { fln: F.fln }; F.fln = 32; } else if (keep) { F.fln = keep.fln; keep = null; } CF.ex = on ? 1 : 0; if (typeof ONRS === "function") ONRS(); } finally { CF.busy = 0; } return; }
    if (typeof avShow !== "function") return; CF.busy = 1;
    try { if (document.querySelector("#avR .bqfl") && typeof BQS !== "undefined") { const X_ = typeof bqX === "function" ? bqX() : BQS; if (on) { keep = { X: X_, dall: X_.dall, dn: X_.dn }; X_.dall = 1; X_.dn = {}; } else if (keep) { keep.X.dall = keep.dall; keep.X.dn = keep.dn; keep = null; } } else if (on) { keep = { ex: new Set(AKV.ex) }; AKV.fall = 1; AKV.lnall = 1; CF.ex = 1; if (tree() && typeof avExAll === "function") return avExAll(); return avShow(); } else { AKV.fall = 0; AKV.lnall = 0; if (keep && keep.ex) AKV.ex = keep.ex; keep = null; } CF.ex = on ? 1 : 0; avShow(); } finally { CF.busy = 0; }
  }
  function paint(jump) {
    const bar = RT(".czq"), h = host(), svg = h && SVQ(h); if (!svg) return; svg.querySelectorAll(".czqg").forEach((z) => z.remove());
    const n = CF.L.length, q = CF.q.trim(); if (CF.i >= n) CF.i = 0; if (CF.i < 0) CF.i = n - 1;
    if (bar) { bar.querySelector(".cfn").textContent = !q ? "" : n ? `${CF.i + 1}/${n}` : "ไม่พบ"; bar.classList.toggle("no", !!q && !n); const a = bar.querySelector(".cfh"); if (a) a.hidden = !(q && n && !CF.ex && more(svg)); }
    if (!n) return; const g = document.createElementNS(NS, "g"); g.setAttribute("class", "czqg"); g.setAttribute("pointer-events", "none"); let cur = null;
    CF.L.forEach((r, i) => { const e = document.createElementNS(NS, "rect"), o = i === CF.i; e.setAttribute("x", r.x - 4); e.setAttribute("y", r.y - 4); e.setAttribute("width", r.w + 8); e.setAttribute("height", r.h + 8); e.setAttribute("rx", 11); e.style.cssText = o ? "fill:rgba(255,145,0,.20);stroke:#E65100;stroke-width:4.5" : "fill:rgba(255,193,7,.16);stroke:#FF9100;stroke-width:2.5"; g.appendChild(e); if (o) cur = e; });
    svg.appendChild(g); setTimeout(flt, 60); if (jump && cur) cur.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" });
  }
  function run(jump) {
    const h = host(); let svg = h && SVQ(h); sv0 = svg; if (!svg) return; const q = CF.q.trim(); CF.L = q ? collect(svg) : [];
    if (q && !CF.L.length && !CF.ex && CF.tried !== q && more(svg)) { CF.tried = q; expand(1); svg = SVQ(host()); CF.L = collect(svg); if (!CF.L.length) expand(0); refocus(); }
    paint(jump);
  }
  function refocus() { const i = RT("[data-cfq]"); if (i && CF.fc && document.activeElement !== i) { i.focus({ preventScroll: true }); i.setSelectionRange(i.value.length, i.value.length); } }
  const flt = () => { const q = CF.o && RT(".czq"), t = q && q.closest(".czt"); if (!t) return; const h = document.querySelector(".top, header"), hb = h ? Math.max(0, h.getBoundingClientRect().bottom) : 0, r = t.getBoundingClientRect(), o = !document.querySelector("#avR.bqfs,.chf.fs,.chb.fs") && (r.bottom < hb + 12 || r.top > innerHeight - 30);   // แถบเครื่องมือเลื่อนพ้นจอ = แถบค้นหาลอยใต้แถบหัว
    q.classList.toggle("flt", o); q.style.top = o ? hb + 8 + "px" : ""; };
  addEventListener("scroll", flt, { passive: true }); addEventListener("resize", flt);
  window.cfMount = () => { if (!CF.o || CF.busy) return; setTimeout(() => { if (CF.busy) return; refocus(); run(0); }, 90); };   // ผังวาดใหม่ (เปลี่ยนแท็บ / ตัวเลือก) = ค้นคำเดิมซ้ำ
  const swap = () => { const o = (RT(".czq") || RT("[data-cf='o']")); if (o) o.outerHTML = window.cfBtn(); };
  function close() { CF.o = 0; CF.q = ""; CF.L = []; CF.i = 0; CF.tried = ""; CF.fc = 0; if (CF.ex) expand(0); else { paint(0); swap(); } }
  document.addEventListener("input", (e) => { if (!e.target.matches || !e.target.matches("[data-cfq]")) return; CF.q = e.target.value; CF.i = 0; CF.fc = 1; clearTimeout(tm); tm = setTimeout(() => run(1), 260); });
  document.addEventListener("focusout", (e) => { if (e.target.matches && e.target.matches("[data-cfq]") && e.target.isConnected) CF.fc = 0; });
  document.addEventListener("keydown", (e) => { if (!e.target.matches || !e.target.matches("[data-cfq]")) return; if (e.key === "Enter") { e.preventDefault(); clearTimeout(tm); if (sv0 !== (host() && SVQ(host())) || !CF.L.length) run(1); else { CF.i += e.shiftKey ? -1 : 1; paint(1); } } else if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-cf]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const c = b.dataset.cf;
    if (c === "o") { CF.o = 1; CF.fc = 1; swap(); refocus(); } else if (c === "x") close(); else if (c === "all") { const r = CF.L[CF.i]; expand(1); run(0); if (r) paint(1); } else if (CF.L.length) { CF.i += c === "p" ? -1 : 1; paint(1); } }, true);
  const st = document.createElement("style"); st.textContent = `.czq{display:inline-flex;align-items:center;gap:2px;height:32px;padding:0 3px 0 9px;border:1.5px solid #00264D;border-radius:9px;background:var(--card,#fff);color:var(--ink,#1f2937);box-sizing:border-box}.czq.no{border-color:#C62828}.czq input{all:unset;width:196px;min-width:60px;flex:1 1 auto;font-size:.88rem;padding:0 6px;color:inherit}.czq .cfn{font-size:.78rem;min-width:30px;text-align:center;white-space:nowrap;color:#E65100}.czq.no .cfn{color:#C62828}.czq button{all:unset;cursor:pointer;width:27px;height:27px;display:inline-flex;align-items:center;justify-content:center;border-radius:7px;color:var(--navy,#00264D)}.czq button:hover{background:color-mix(in srgb,#00264D 9%,transparent)}.czq button.cfh{width:auto;padding:0 8px;font-size:.76rem;font-weight:700;background:#FFF3C4;color:#00264D;white-space:nowrap}.czq button[hidden]{display:none}.czq svg{flex:none;display:block}:root[data-theme=dark] .czq{border-color:#FFD403}:root[data-theme=dark] .czq button:not(.cfh){color:#E6EDF6}.czq.flt{position:fixed;right:28px;z-index:60;height:38px;box-shadow:0 10px 26px rgba(0,38,77,.28)}@media(max-width:760px){.czt{flex-wrap:wrap;row-gap:5px;justify-content:flex-end}.czt .czq{order:9;flex:1 1 100%;height:38px}.czq input{font-size:16px}.czq button{width:34px;height:34px}}@media(max-width:760px){.czq.flt{left:10px;right:10px}}@media print{.czqg{display:none!important}}`; document.head.appendChild(st);
})();
