/* กรอบชาร์ตกลาง (ผู้ใช้สั่ง 14 ธ.ค. 69 "เมนูเครื่องมือต่างๆการดูเต็มจอให้เหมือนๆในหน้าอื่นๆ … ให้เป็นเหมือนกัน ในแนวทางเดียวกันต่างแค่เครื่องมือที่ใช้ในแต่ละชาร์ต")
   หน้าตาเดียวกับหน้าไล่เงินเรียงกรรม (bucket.js bqFrm) และผังเส้นเงิน (linkview.js) : แถบหัว + แถบตั้งค่าซ้ายแบบแยกเรื่อง (ซ่อนเหลือแถบไอคอน) + ค้นหาในผัง · ซูม · พอดีจอ · เต็มจอ · เมนู ⋯ (พอดีกว้าง / PNG / พิมพ์ใหญ่ / ตัวเลขย่อ)
   ใช้ : chf.mount(กล่อง, { id, title, info, mid(), secs() -> [[คีย์, ชื่อเรื่อง, สี, ค่าที่แสดงท้ายแถว, html, ไอคอน]], sec เรื่องที่เปิดครั้งแรก, head() แถบเหนือผัง, draw(กว้าง, จอแคบ) -> svg, foot(), click(q, e) -> true = จัดการแล้ว, file() ชื่อไฟล์, prAll() -> { n, svg() } ผังครบทุกแถวให้หน้าต่างพิมพ์เมื่อหน้าจอแบ่งหน้าแสดง, xls(), reset() คืนค่าตั้งของชาร์ตเมื่อกดปุ่ม กลับมุมมองเริ่มต้น (คืน true = วาดเองแล้ว), more() / expand(เปิด) ให้ช่องค้นหาคลี่ที่ซ่อน })
   วาดใหม่ : chf.redraw(id) ; ตัวช่วยเขียนแถบตั้งค่า : chf.row / chf.sw / chf.seg / chf.lg / chf.thumbs / chf.gp
   ชาร์ตใหม่ทุกชาร์ตให้ใช้กรอบนี้ ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
(() => {
  const LS = "cib_chf", REG = {}, X = (s) => esc(String(s == null ? "" : s)), nar = () => innerWidth < 860;
  let SV = {}, FS = "", TB = ""; try { SV = JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { SV = {}; }
  const keep = () => { try { const o = {}; Object.entries(SV).forEach(([k, v]) => (o[k] = { sec: v.sec, sb: v.sb })); localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { } };
  const st = (id) => SV[id] || (SV[id] = {}), fsb = (S) => !!FS && SV[FS] === S && typeof perOn === "function" && perOn(), open = (S) => (nar() ? !!S.m : fsb(S) ? !!S.sf : typeof perOn === "function" && perOn() ? S.sb === 1 : S.sb !== 0);   /* เว็บ per : แผงตั้งค่าหุบเป็นค่าเริ่มต้น เปิดเมื่อจะใช้ (ข้อ D5) */   /* เต็มจอ = แถบตั้งค่าหุบเอง ออกแล้วกลับเป็นเดิม */
  const cur = (el) => { const r = el && el.closest && el.closest(".chf"); return r ? REG[r.dataset.chf] : null; };
  const rootOf = (C) => C.host && C.host.querySelector(":scope > .chf"), main = (C) => { const r = rootOf(C); return r && r.querySelector(".chfm"); };
  const H = window.chf = {
    row: (ic, t, at, r) => `<button type="button" class="bqrw" ${at}>${ic ? `<i class="bqri">${BQ_ICP[ic] ? BQ_IC(ic, 17) : IC(ic, 17)}</i>` : ""}<span>${t}</span>${r || ""}</button>`,
    sw: (t, on, at) => `<button type="button" class="bqrw" role="switch" aria-checked="${!!on}" ${at}><span>${t}</span><i class="bqsw${on ? " on" : ""}"></i></button>`,
    seg: (L) => `<span class="bqsg">${L.map(([t, on, at]) => `<button type="button" class="${on ? "on" : ""}" ${at}>${t}</button>`).join("")}</span>`,
    sg: (t, L) => `<div class="bqrw st"><span>${t}</span>${H.seg(L)}</div>`,
    lg: (a, t) => `<div class="bqlg"><i>${a}</i><span>${t}</span></div>`,
    gp: (h, pd) => `<div class="bqgp${pd ? " pd" : ""}">${h}</div>`,
    ft: (t) => `<p class="bqft">${t}</p>`,
    thumbs: (L) => `<div class="bqth">${L.map(([on, at, svg, t, u]) => `<button type="button" class="${on ? "on" : ""}" ${at}>${svg}<b>${t}</b><small>${u}</small></button>`).join("")}</div>`,
  };
  /* ---------- ตัวช่วยวาด (วัดความกว้างตัวอักษรจริง ตัดข้อความไม่ให้ล้นกล่อง) ---------- */
  const cv = document.createElement("canvas").getContext("2d"), COMB = /[ัิ-ฺ็-๎]/, wd = (t, f, b) => { cv.font = `${b ? "700 " : ""}${f}px 'Leelawadee UI',Tahoma,sans-serif`; return cv.measureText(String(t)).width * 1.04; };
  const fitN = (t, w, f, b, x) => { let a = 0, z = t.length; while (a < z) { const m = (a + z + 1) >> 1; if (wd(t.slice(0, m) + x, f, b) <= w) a = m; else z = m - 1; } while (a > 0 && a < t.length && COMB.test(t[a])) a--; return a; };
  const cut = (t, w, f, b) => { t = String(t == null ? "" : t); return wd(t, f, b) <= w ? t : t.slice(0, fitN(t, w, f, b, "…")).trim() + "…"; };
  const two = (t, w, f, b) => { t = String(t == null ? "" : t); if (wd(t, f, b) <= w) return [t]; let a = fitN(t, w, f, b, ""); const sp = t.lastIndexOf(" ", a); if (sp > a * 0.45) a = sp; return [t.slice(0, a).trim(), cut(t.slice(a).trim(), w, f, b)]; };
  H.tx = { wd, cut, two,
    T: (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.f || 13}"${o.b ? ' font-weight="700"' : ""} fill="${o.c || "#1B2B3A"}"${o.a ? ` text-anchor="${o.a}"` : ""}>${X(t)}</text>`; },
    R: (x, y, w, h, f, c, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${(o && o.r) || 9}" fill="${f}"${c ? ` stroke="${c}" stroke-width="${(o && o.sw) || 1.5}"` : ""}${o && o.d ? ` stroke-dasharray="${o.d}"` : ""}/>`,
    soft: (c, p) => { const n = parseInt(String(c).replace("#", ""), 16); if (isNaN(n)) return "#F4F6F8"; const m = (v) => Math.round(255 - (255 - v) * (p || 0.14)); return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`; } };
  H.svg = (w, h, L) => `<svg width="${Math.round(w)}" height="${Math.round(h)}" viewBox="0 0 ${Math.round(w)} ${Math.round(h)}" xmlns="http://www.w3.org/2000/svg">${L.join("")}</svg>`;
  /* แกนเวลา : วินาทีนับจาก 1 ม.ค. 2558 → ตำแหน่ง + ป้ายเดือน-ปี (พ.ศ.) */
  const MO = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."], T0 = Date.UTC(2015, 0, 1);
  H.axis = (lo, hi, x0, x1, N) => { const sp = (hi - lo) / 86400, need = N ? 58 : 66, per = ((x1 - x0) / Math.max(1, sp)) * 30.4, st = [1, 2, 3, 6, 12, 24].find((k) => k * per >= need) || 24, a = new Date(T0 + lo * 1000), L = [], sc = (t) => x0 + ((t - lo) / Math.max(1, hi - lo)) * (x1 - x0); let d = new Date(Date.UTC(a.getUTCFullYear(), st >= 12 ? 0 : Math.floor(a.getUTCMonth() / st) * st, 1)); for (let i = 0; i < 200; i++) { const t = (d.getTime() - T0) / 1000; if (t > hi) break; if (t >= lo) L.push([sc(t), MO[d.getUTCMonth()] + String(d.getUTCFullYear() + 543).slice(2)]); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + st, 1)); } return { sc, L }; };
  H.axisSvg = (ax, top, Hh) => ax.L.map(([x, t]) => `<path d="M${x.toFixed(1)} ${top - 6}V${Hh - 6}" stroke="#E3E8EE"/>${H.tx.T(x.toFixed(1), 16, t, { f: 11, c: "#4A5A6A", a: "middle" })}`).join("");
  /* รวมจุดที่อยู่ใกล้กันเกินกว่าจะอ่านแยก (px) ; L เรียงตามเวลาแล้ว */
  H.bins = (L, at, px) => { const out = []; let c = null, x0 = 0; for (const z of L) { const x = at(z); if (c && x - x0 <= px) c.push(z); else { c = [z]; x0 = x; out.push(c); } } return out; };
  const ico = (k) => (BQ_ICP[k] ? BQ_IC(k, 16) : IC(k, 16));
  function side(C, S) {
    const L = C.secs().concat([["out", "พิมพ์และส่งออก", "#34C759", "", window.outMenu ? outMenu(H.row, C.xls ? H.row("xls", "Excel ทุกรายการ", "data-chxl") : "") : H.gp(H.row("out", "พิมพ์ / บันทึกเป็น PDF", "data-cpr")), "out"]]);
    if (S.sec == null) S.sec = C.sec || L[0][0];
    return `<div class="bqbk" data-chsb></div><nav class="bqrl" aria-label="ตั้งค่าผัง (แบบย่อ)"><button type="button" data-chsb title="แสดงแถบตั้งค่า" aria-label="แสดงแถบตั้งค่า">${BQ_IC("open", 19)}</button><hr>${L.map(([k, t, c, v, h, i]) => `<button type="button" data-chrl="${k}" title="${X(t)}${v ? " : " + X(v) : ""}" aria-label="${X(t)}"><i class="bqic2" style="background:${c}">${ico(i || k)}</i></button>`).join("")}</nav>
      <aside class="bqsd" aria-label="ตั้งค่าผัง"><div class="bqsh"><b>ตั้งค่าผัง</b><button type="button" class="bqti" data-chsb title="ซ่อนแถบตั้งค่า" aria-label="ซ่อนแถบตั้งค่า">✕</button></div>${L.map(([k, t, c, v, h, i]) => `<section class="bqsc${S.sec === k ? " op" : ""}"><button type="button" class="bqs1" data-chsec="${k}" aria-expanded="${S.sec === k}"><i class="bqic2" style="background:${c}">${ico(i || k)}</i><span>${X(t)}</span>${v ? `<em>${X(v)}</em>` : ""}<i class="bqcv">${BQ_IC("chev", 14)}</i></button>${S.sec === k ? `<div class="bqsb">${h}</div>` : ""}</section>`).join("")}</aside>`;
  }
  function paint(C) {
    const h = C.host; if (!h || !h.isConnected) return; const S = st(C.id), sb = open(S), on = FS === C.id, od = main(C), sc = od ? [od.scrollLeft, od.scrollTop] : C._sc, sd = h.querySelector(".bqsd"), sy = sd ? sd.scrollTop : 0; C._sc = null;
    h.innerHTML = `<div class="chf${on ? " fs" : ""}" data-chf="${C.id}"><div class="bqw bqapp${sb ? "" : " nosb"}"><div class="bqtt"><button type="button" class="bqti${sb ? " on" : ""}" data-chsb title="${sb ? "ซ่อนแถบตั้งค่า" : "แสดงแถบตั้งค่า"}" aria-label="แถบตั้งค่า">${BQ_IC("side", 19)}</button><b>${X(C.title)}</b>${C.info ? infoI(C.info) : ""}<span class="bqttm">${C.mid ? C.mid() : ""}</span>${czTools(C.Z, { fs: on, png: "data-chpng", more: C.xls ? `<button type="button" data-chxl>${IC("xls", 15)} Excel ทุกรายการ</button>` : "" })}</div>
      <div class="bqbod">${side(C, S)}<div class="bqmn"><div class="chfh">${C.head ? C.head() : ""}</div><div class="chfm"></div><div class="chff"></div></div></div></div></div>`;
    document.body.classList.toggle("flfsb", !!FS); const b = main(C), n = h.querySelector(".bqsd"); if (n) n.scrollTop = sy;
    b.innerHTML = C.draw(Math.max(300, b.clientWidth - (nar() ? 4 : 16)), nar()) || '<p class="muted" style="padding:24px">ไม่มีรายการตามที่เลือก</p>'; C._w = b.clientWidth;
    h.querySelector(".chff").innerHTML = C.foot ? C.foot() : "";
    if (b.querySelector("svg")) { const vw = +b.querySelector("svg").getAttribute("width"); if (C.Z.az != null && C.Z.z === C.Z.az) C.Z.z = 1; C.Z.az = null; if (C.Z.z === 1 && vw > b.clientWidth + 4) { const r = b.clientWidth / vw; C.Z.az = C.zmin && r < C.zmin ? C.zmin : "w"; C.Z.z = C.Z.az; } /* zmin = ผังกว้าง : ไม่ย่อจนอ่านไม่ออก ให้เลื่อนแทน */ czMount(b, C.Z, () => { const r = rootOf(C); return r && r.querySelector(".czt"); }); if (sc) { b.scrollLeft = sc[0]; b.scrollTop = sc[1]; } }
    if (C.after) C.after(b);
  }
  H.mount = (host, C) => { const o = REG[C.id]; C.Z = (o && o.Z) || { z: 1 }; C.host = host; if (o && o.host && o.host !== host && main(o)) C._sc = [main(o).scrollLeft, main(o).scrollTop]; else if (o && o._last) C._sc = o._last; REG[C.id] = C; TB = typeof TAB === "undefined" ? "" : TAB; paint(C); host.addEventListener("scroll", () => { const b = main(C); if (b) C._last = [b.scrollLeft, b.scrollTop]; }, true); return C; };
  H.redraw = (id) => { if (REG[id]) paint(REG[id]); };
  H.fsOn = () => !!FS;
  H.off = () => { if (!FS) return; const C = REG[FS]; FS = ""; document.body.classList.remove("flfsb"); if (C && rootOf(C)) paint(C); };
  H.host = () => { const r = document.querySelector(".chf.fs") || document.querySelector(".chf"); return r ? r.querySelector(".chfm") : null; };
  H.find = { more: (h) => { const C = cur(h); return !!(C && C.more && C.more()); }, expand: (h, on) => { const C = cur(h); if (C && C.expand) { C.expand(on); paint(C); } } };
  const pic = (C) => { const s = main(C) && main(C).querySelector("svg"); if (!s) return null; const c = s.cloneNode(true); c.removeAttribute("style"); return c; };
  document.addEventListener("click", (e) => {
    const C = cur(e.target); if (!C) return; const q = (s) => { const x = e.target.closest(s); return x && C.host.contains(x) ? x : null; }, S = st(C.id); let x; const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (q(".info,[data-cf],[data-czmo]") || q("summary")) return;
    if ((x = q("[data-chsec]"))) { stop(); S.sec = S.sec === x.dataset.chsec ? "" : x.dataset.chsec; keep(); return paint(C); }
    if ((x = q("[data-chrl]"))) { stop(); S.sec = x.dataset.chrl; if (nar()) S.m = 1; else if (fsb(S)) S.sf = 1; else S.sb = 1; keep(); return paint(C); }
    if (q("[data-chsb]")) { stop(); if (nar()) S.m = S.m ? 0 : 1; else if (fsb(S)) S.sf = S.sf ? 0 : 1; else S.sb = open(S) ? 0 : 1; keep(); return paint(C); }
    if ((x = q("[data-cz]"))) { stop(); C.Z.az = null; return czSet(main(C), C.Z, x.dataset.cz); }
    if (q("[data-czfs]")) { stop(); FS = FS ? "" : C.id; S.sf = 0; C.Z.z = 1; C.Z.az = null; return paint(C); }
    if (q("[data-cpr]")) { stop(); return cpOpen({ svg: () => pic(C), file: (x) => C.file(x), all: C.prAll ? C.prAll() : null }); }
    if (q("[data-chpng]")) { stop(); const c = pic(C); return c && svgPng(c, C.file("png")); }
    if (q("[data-chxl]")) { stop(); return C.xls(); }
    if (q("[data-chmo]")) { stop(); return window.monFlip && monFlip(); }
    if (C.click && C.click(q, e)) stop();
  }, false);
  document.addEventListener("czreset", (e) => { const el = e.detail && e.detail.el, C = cur(el); if (!C || !C.host || !C.host.isConnected) return; const S = st(C.id); S.sec = null; delete S.sb; S.m = 0; S.sf = 0; keep(); Object.assign(C.Z, { z: 1, az: null, u: 0 }); C._last = null; if (C.reset && C.reset() === true) return; paint(C); });
  document.addEventListener("keydown", (e) => { const m = document.getElementById("modal"); if (e.key === "Escape" && FS && !(m && !m.hidden && m.innerHTML)) { e.preventDefault(); H.off(); } });
  let t = 0; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => Object.values(REG).forEach((C) => { const b = C.host && C.host.isConnected && main(C); if (b && Math.abs(b.clientWidth - (C._w || 0)) > 24) paint(C); }), 160); });
  /* สลับหน้า = ออกจากเต็มจอ ; วาดหน้าเดิมใหม่ (สลับตัวเลขย่อ) = คงเต็มจอ */
  H.tab = () => { if (FS && TB !== (typeof TAB === "undefined" ? "" : TAB)) { FS = ""; document.body.classList.remove("flfsb"); } };

  /* ---------- แถบเครื่องมือชุดเดียวกันให้ชาร์ตเดิม (ผังบุคคล / เครือข่ายบัญชี / Timeline ไล่ก้อนเงิน / แผนที่) ----------
     หน้าเดิมวาดผังเองตามเดิม ; ที่นี่ครอบกรอบผังด้วย .chb แล้วใส่ ค้นหา · ซูม · พอดีจอ · เต็มจอ · เมนู ⋯ ; ผังวาดใหม่ = ใส่ให้ซ้ำเองและคงซูม / เต็มจอเดิม
     o = { sel ตัวเลือกกรอบผัง, t ชื่อ, ic ไอคอน, f ส่วนของชื่อไฟล์, pick ตัวเลือก (select) ของหน้าที่ต้องใช้ตอนเต็มจอ, map 1 = แผนที่ (มีแต่เต็มจอ) } ; เฉพาะเว็บที่เปิดสีประจำคน (perOn) */
  const AUTO = [
    { id: "fam", sel: "#fcBox", t: "ผังบุคคล + เส้นเงิน", ic: "users", f: () => ["ผังบุคคลและเส้นเงิน"], pick: "#fcC" },
    { id: "net", sel: "#nvCh .nvsv", t: "เครือข่ายบัญชี", ic: "net", f: () => ["เครือข่ายบัญชี"] },
    { id: "tl", sel: "#tlBox .tgw", t: "ไล่ก้อนเงิน", ic: "flow", f: () => ["Timeline ไล่ก้อนเงิน"] },
    { id: "map", sel: "#dvBody .dvmap", t: "แผนที่", ic: "dvpin", map: 1 },
  ], BZ = {}; let BF = "";
  const barH = (o, on) => { const sl = on && o.pick && document.querySelector(o.pick); return `<b>${IC(o.ic, 16)} ${X(o.t)}</b>${sl ? `<select class="chbs" aria-label="ตัวเลือกของผัง">${sl.innerHTML}</select>` : ""}${o.map ? `<span class="czt">${czRsB()}<button type="button" class="${on ? "chip sm bqfx" : "czi"}" data-czfs title="${on ? "ออกจากเต็มจอ (Esc)" : "ดูแผนที่เต็มจอ"}" aria-label="เต็มจอ">${on ? "✕ ออกจากเต็มจอ" : '<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'}</button></span>` : czTools(BZ[o.id], { fs: on, png: "data-chpng" })}`; };
  function dress() {
    if (!(typeof nuOn === "function" && nuOn())) return; let fs = 0;
    for (const o of AUTO) { const h = document.querySelector(o.sel); if (!h) continue; const Z = BZ[o.id] || (BZ[o.id] = { z: 1 }); let w = h.closest(".chb"); const sv = !o.map && h.querySelector("svg:not(.ic)"), on = BF === o.id; if (on) fs = 1;
      if (!w) { w = document.createElement("div"); w.className = "chb"; w.dataset.chb = o.id; h.before(w); w.innerHTML = '<div class="chbar"></div>'; w.appendChild(h); h.classList.add("chbh"); }
      if (w._on !== on || (!o.map && w._sv !== sv)) { const b = w.querySelector(".chbar"); b.hidden = !o.map && !sv; if (w._on !== on || !b.innerHTML) b.innerHTML = barH(o, on); w.classList.toggle("fs", on); const sl = b.querySelector(".chbs"), s0 = sl && document.querySelector(o.pick); if (s0) sl.value = s0.value; if (sv) czMount(h, Z, () => w.querySelector(".czt")); w._on = on; w._sv = sv; if (o.map) setTimeout(() => typeof DVS !== "undefined" && DVS.map && DVS.map.invalidateSize(), 60); } }
    if (BF && !fs) BF = ""; document.body.classList.toggle("flfsb", !!(FS || BF || document.querySelector(".flws.flfs,.flws.lvfs")));
  }
  let dq = 0; const dq_ = () => { if (dq) return; dq = 1; setTimeout(() => { dq = 0; try { dress(); } catch (e) { console.warn("chartframe", e); } }, 30); };
  new MutationObserver((L) => { if (L.some((m) => m.target.nodeType === 1 && !m.target.closest(".chbar,svg"))) dq_(); }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  const bO = (el) => { const w = el.closest && el.closest(".chb"); return w ? [w, AUTO.find((o) => o.id === w.dataset.chb)] : [null, null]; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".chb .chbar button"); if (!b || b.closest("[data-cf]") || b.hasAttribute("data-czmo")) return; const [w, o] = bO(b), h = w.querySelector(".chbh"), sv = h.querySelector("svg:not(.ic)"), d = b.dataset;
    const cl = () => { const c = sv.cloneNode(true); c.removeAttribute("style"); c.querySelectorAll(".p1mk").forEach((x) => x.remove()); return c; };
    if (d.cz != null) czSet(h, BZ[o.id], d.cz); else if (d.czfs != null) { BF = BF ? "" : o.id; dress(); } else if (d.cpr != null && sv) cpOpen({ svg: cl, file: (x) => fName(o.f(), x) }); else if (d.chpng != null && sv) svgPng(cl(), fName(o.f(), "png")); else return; e.preventDefault(); e.stopPropagation();
  }, true);
  /* แผนที่ : กลับไปเห็นทุกจุด (ในไทยก่อน แบบตอนเปิด) ; หน้าแผนที่คืนค่าเอง = e.preventDefault() */
  document.addEventListener("czreset", (e) => { const el = e.detail && e.detail.el; if (!el || !el.closest('.chb[data-chb="map"]')) return; setTimeout(() => { const m = typeof DVS !== "undefined" && DVS.map; if (e.defaultPrevented || !m || !window.L) return; const A = []; m.eachLayer((l) => { if (l.getRadius && l.getLatLng) A.push(l.getLatLng()); }); const T_ = A.filter((p) => p.lat > 5.5 && p.lat < 20.6 && p.lng > 97.2 && p.lng < 105.8), Q = T_.length ? T_ : A; m.invalidateSize(); m.closePopup(); if (Q.length) m.fitBounds(L.latLngBounds(Q).pad(0.15), { maxZoom: 15 }); }, 0); });
  document.addEventListener("change", (e) => { if (!e.target.matches || !e.target.matches(".chbs")) return; const [, o] = bO(e.target), s0 = o && document.querySelector(o.pick); if (s0) { s0.value = e.target.value; s0.dispatchEvent(new Event("change", { bubbles: true })); } });
  document.addEventListener("keydown", (e) => { const m = document.getElementById("modal"); if (e.key === "Escape" && BF && !(m && !m.hidden && m.innerHTML)) { BF = ""; dress(); } });
  const host0 = H.host; H.host = () => host0() || document.querySelector(".chb.fs .chbh:not(.dvmap)") || [...document.querySelectorAll(".chb .chbh:not(.dvmap)")].find((h) => h.offsetParent && h.querySelector("svg:not(.ic)")) || null;
  const tab0 = H.tab; H.tab = () => { tab0(); if (BF && TB !== (typeof TAB === "undefined" ? "" : TAB)) BF = ""; TB = typeof TAB === "undefined" ? "" : TAB; };
  const c = document.createElement("style"); c.textContent = `.chf{margin:0 0 14px}.chf .bqapp{border:1px solid var(--line,#E3E3E8);border-radius:14px;background:var(--card,#fff)}.chf .chfm{flex:1 1 auto;min-height:0;overflow:auto;border-radius:10px;background:#fff;touch-action:pan-x pan-y}.chf .chfm.czdrag{cursor:grabbing;user-select:none}.chf .chfm text{font-family:'Leelawadee UI',Tahoma,sans-serif}.chf .chfm [data-go]{cursor:pointer}.chf .chfm [data-go]:hover>rect:first-of-type{filter:brightness(.97)}.chf .chfh:empty,.chf .chff:empty{display:none}.chf .chfh{flex:none;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:0 2px 8px}.chf .chfh>*{flex:none}.chf .chff{flex:none;font-size:.78rem;color:var(--mt,#6E6E73);padding:6px 4px 0;line-height:1.5}
.chf .bqsb .chfac{display:flex;align-items:center;gap:8px}.chf .bqsb .chfac i{width:10px;height:10px;border-radius:3px;flex:none}.chf .chfac small{display:block;opacity:.65;font-size:.74rem}.chf .bqrw em{margin-left:auto;font-style:normal;font-size:.78rem;opacity:.7}.chf .bqrw[role=radio][aria-checked=true]{background:rgba(10,132,255,.1);box-shadow:inset 3px 0 0 #0A84FF}.chf .bqrw[role=radio][aria-checked=true] span{font-weight:700}
body:has(.chf.fs){overflow:hidden}.chf.fs{position:fixed;inset:0;z-index:48;margin:0;background:var(--card,#fff)}.chf.fs .bqapp{height:100%;border:0;border-radius:0;display:flex;flex-direction:column}.chf.fs .bqbod{flex:1 1 auto;height:auto;min-height:0}
@media (max-width:859px){.chf .bqmn{padding:6px 4px}.chf .chfm{overflow:auto;max-height:none}.chf.fs .bqbod{display:flex;flex-direction:column}.chf.fs .bqmn{min-height:0;flex:1 1 auto}.chf.fs .chfm{overflow:auto}}html.dark .chf .chfm,body.dark .chf .chfm{background:#fff}
.chbar{display:flex;align-items:center;gap:8px;padding:2px 2px 8px;min-height:40px;box-sizing:border-box}.chbar[hidden]{display:none}.chbar>b{display:none;align-items:center;gap:6px;font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.chbar>.czt{margin-left:auto}.chbs{max-width:260px;min-height:32px;border:1px solid var(--line,#cfd8dc);border-radius:8px;padding:3px 8px;font:inherit;font-size:.88rem;background:var(--card,#fff);color:inherit}
.chb .chbh.czdrag{cursor:grabbing;user-select:none}.chb>#fcBox{overflow:auto;max-height:none}.chb.fs{position:fixed;inset:0;z-index:48;background:var(--card,#fff);display:flex;flex-direction:column;padding:8px 10px;box-sizing:border-box}body:has(.chb.fs){overflow:hidden}.chb.fs .chbar{flex:none;border-bottom:1px solid var(--line,#E3E3E8);margin-bottom:6px}.chb.fs .chbar>b{display:inline-flex}.chb.fs>.chbh{flex:1 1 auto;min-height:0;max-height:none!important;margin:0;overflow:auto}.chb.fs #dvMapBox{height:100%!important;max-height:none}.chb.fs>.dvmap{overflow:hidden}
.fchd:has(~.chb .chbar:not([hidden])) [data-fpng]{display:none}body:has(.chb.fs) #ppPanel:not(:empty):not(.fs){position:fixed!important;z-index:49!important;right:0;top:0!important;bottom:0;left:auto;width:min(430px,100vw)!important;max-height:none!important;height:100vh!important;box-shadow:-8px 0 24px rgba(0,0,0,.2);background:var(--card,#fff)}
@media (max-width:640px){.chb.fs .chbar{flex-wrap:wrap}.chb.fs .chbar>b{flex:1 1 100%}.chbs{max-width:150px}}`; document.head.appendChild(c);
})();
