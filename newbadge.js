/* ป้าย NEW ที่บัญชีซึ่งเพิ่งนำเข้า statement (ผู้ใช้สั่ง 13 ธ.ค. 69 "กรณีบัญชีนำเข้าใหม่ ให้ขึ้น สัญลักษณ์ New เป็นแบดจ์ติดบัญชีในกล่อง บช นั้นๆ และกำหนดตั้งค่าให้มันหายไป")
   วันที่นำเข้า = DB.newacc {เลขบัญชี: "ปปปป-ดด-วว"} (build_data ; ข้อมูลเข้ารหัส) ; หายเอง = ครบ PREF.newDays วัน (ค่าเริ่มต้น 7) หรือเปิดดูบัญชีนั้นแล้ว (PREF.newSeen ; จำในเครื่อง LS cib_newseen)
   ติดให้อัตโนมัติ : ชาร์ต SVG ทุกชาร์ต (มุมขวาบนของกล่อง / วงกลมของบัญชี) + ตารางที่มี "ธนาคาร เลขบัญชี" ; ภาพ PNG / พิมพ์ / เอกสาร ไม่มีป้ายนี้ */
(() => {
  const NS = "http://www.w3.org/2000/svg", K = "cib_newseen", LSG = () => { try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { return {}; } };
  const dg = (s) => String(s || "").replace(/\D/g, "").replace(/^0+/, ""), P = () => (typeof PREF !== "undefined" ? PREF : {}), D = () => (typeof DB !== "undefined" && DB && DB.newacc) || {};
  let MAP = null, SRC = null, SEEN = null;
  const days = () => { const d = P().newDays; return d == null || d === "" ? 7 : +d; };
  function list() {                                                      // บัญชีที่ยังต้องติดป้าย : Map เลขบัญชีล้วน -> วันที่นำเข้า
    const s = D(); if (MAP && SRC === s && MAP.d === days() && MAP.m === (P().newSeen !== false)) return MAP;
    SRC = s; SEEN = SEEN || LSG(); MAP = new Map(); MAP.d = days(); MAP.m = P().newSeen !== false; const now = Date.now();
    Object.entries(s).forEach(([a, d]) => { if (!d) return; const t = Date.parse(d + "T00:00:00"); if (isNaN(t) || !MAP.d || now - t >= MAP.d * 864e5) return; if (MAP.m && SEEN[dg(a)] === d) return; MAP.set(dg(a), d); });
    return MAP;
  }
  window.newIs = (acc) => list().has(dg(acc));
  window.newSeen = (acc) => { const a = dg(acc), d = list().get(a); if (!d || P().newSeen === false) return; SEEN = LSG(); SEEN[a] = d; try { localStorage.setItem(K, JSON.stringify(SEEN)); } catch (e) { } MAP = null; wipe(); };
  window.newClear = () => { SEEN = LSG(); Object.entries(D()).forEach(([a, d]) => { if (d) SEEN[dg(a)] = d; }); try { localStorage.setItem(K, JSON.stringify(SEEN)); } catch (e) { } MAP = null; wipe(); };
  window.newReset = () => { SEEN = {}; try { localStorage.removeItem(K); } catch (e) { } MAP = null; wipe(); };
  window.newCount = () => list().size;
  function wipe() { document.querySelectorAll(".nwb").forEach((e) => e.remove()); document.querySelectorAll("[data-nw]").forEach((e) => e.removeAttribute("data-nw")); kick(); }
  const RX = () => new RegExp("^(?:" + (window.BANK_CODES || ["KBANK"]).join("|") + ")\\s+([\\d\\-]{9,16})(?!\\d)");
  const tip = (a) => { const d = list().get(a); return `นำเข้า statement เมื่อ ${typeof dTh === "function" ? dTh(d) : d} — ป้ายหายเองเมื่อครบ ${days()} วัน${P().newSeen !== false ? " หรือเปิดดูบัญชีนี้แล้ว" : ""} (ปรับที่ ตั้งค่า)`; };
  function badge(x, y, a) { const g = document.createElementNS(NS, "g"); g.setAttribute("class", "nwb"); g.setAttribute("pointer-events", "none"); g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    g.innerHTML = `<title>${tip(a)}</title><rect width="33" height="15" rx="7.5" style="fill:#D50000;stroke:#fff;stroke-width:1.6"/><text x="16.5" y="11.1" text-anchor="middle" style="font:800 9.5px Sarabun,Tahoma,sans-serif;fill:#fff;stroke:none;letter-spacing:.4px" data-bl="1" data-nw="1">NEW</text>`; return g; }
  function svgDo(svg, rx) {
    let n = 0;
    for (const t of svg.querySelectorAll("text:not([data-nw])")) {
      if (++n > 3000) break; const m = rx.exec((t.textContent || "").trim()); if (!m || !list().has(dg(m[1]))) { t.setAttribute("data-nw", "1"); continue; }
      let b; try { b = t.getBBox(); } catch (e) { continue; } if (!b || !b.width) continue; t.setAttribute("data-nw", "1");
      const a = dg(m[1]), g = t.parentNode, cx = b.x + b.width / 2, cy = b.y + b.height / 2; let q = null, A = Infinity, c = null, R = Infinity;
      for (const s of g.children) {                                      // กล่องที่ครอบข้อความนี้ (เล็กที่สุด) ; ไม่มี = วงกลมรูปของบัญชี ; ไม่มีทั้งคู่ = ท้ายข้อความ
        if (s.tagName === "rect") { const x = +s.getAttribute("x") || 0, y = +s.getAttribute("y") || 0, w = +s.getAttribute("width") || 0, h = +s.getAttribute("height") || 0; if (w > 70 && h > 24 && x <= b.x + 2 && x + w >= b.x + b.width - 8 && y <= cy && y + h >= cy && w * h < A) { A = w * h; q = [x, y, w]; } }
        else if (s.tagName === "circle") { const x = +s.getAttribute("cx"), y = +s.getAttribute("cy"), r = +s.getAttribute("r"), d = Math.hypot(x - cx, y - cy); if (r >= 14 && d < 150 && d < R) { R = d; c = [x, y, r]; } }
      }
      if (q && g.querySelector(":scope > .nwb")) continue;
      if (g.dataset.nwp) { const z = g.dataset.nwp.split(" "); g.appendChild(badge(+z[0], +z[1], a)); continue; }   // ผังแคบ (มือถือ) กำหนดที่วางเอง : ไม่ล้ำไปทับแถวบน
      if (g.hasAttribute("data-nwt")) { g.appendChild(badge(b.x + b.width + 5, b.y + (b.height - 15) / 2, a)); continue; }   // มุมมองดั้งเดิมแบบกระชับ : ป้ายอยู่ท้ายเลขบัญชี ไม่ทับชื่อ
      if (q) {                                                           // ป้ายห้ามทับชื่อ (ผู้ใช้แจ้ง 14 ธ.ค. 69) : ชื่อยาวถึงมุมขวา = ย้ายป้ายไปท้ายเลขบัญชี ; ไม่มีที่ = ยกขึ้นพ้นกล่อง
        const bx = q[0] + q[2] - 41, hit = [...g.querySelectorAll("text")].some((z) => { if (z === t) return false; try { const r = z.getBBox(); return r.width && r.x < bx + 37 && r.x + r.width > bx && r.y < q[1] + 9 && r.y + r.height > q[1] - 9; } catch (e) { return false; } });
        if (hit) { const ex = b.x + b.width + 5; const mk = g.querySelector(".usm") ? (g.querySelector(".usro") ? 46 : 27) : 0; g.appendChild(ex + 33 <= q[0] + q[2] - 4 - mk ? badge(ex, b.y + (b.height - 15) / 2, a) : badge(q[0] + q[2] - 39, q[1] - 13.5, a)); continue; }
      }
      if (q || c) { g.appendChild(q ? badge(q[0] + q[2] - 39, q[1] - (g.querySelector(".usm") ? 13.5 : 8), a) : badge(c[0] - 16.5, c[1] - c[2] - 9, a)); continue; }
      let x = b.x + b.width + 5, y = b.y + (b.height - 15) / 2, host = g;   // ชาร์ตเส้นเงิน (ชื่ออยู่ข้างแท่ง) : วางท้ายเลขบัญชี ชั้นบนสุดของภาพ ไม่ให้แท่งคอลัมน์ถัดไปทับ
      try { const m = svg.getScreenCTM().inverse().multiply(g.getScreenCTM()), p = svg.createSVGPoint(); p.x = x; p.y = y; const r = p.matrixTransform(m); x = r.x; y = r.y; host = svg; } catch (e) { }
      host.appendChild(badge(x, y, a));
    }
  }
  function tdDo(td, rx) { td.setAttribute("data-nw", "1"); if (td.querySelector(".nwb, input, select, textarea")) return; const w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT); let x;
    while ((x = w.nextNode())) { const m = rx.exec(x.data.trim()); if (!m || !list().has(dg(m[1]))) continue; const s = document.createElement("span"); s.className = "nwb nwt"; s.textContent = "NEW"; s.title = tip(dg(m[1])); (x.nextSibling ? x.parentNode.insertBefore(s, x.nextSibling) : x.parentNode.appendChild(s)); return; } }
  let tm = 0; const kick = () => { if (!tm) tm = setTimeout(run, 320); };
  function run() { tm = 0; if (!list().size) return; if (window.bankDecorate) try { bankDecorate(); } catch (e) { }   /* โลโก้ธนาคารเลื่อนเลขบัญชีไปทางขวา : ติดโลโก้ก่อนแล้วค่อยวางป้าย ไม่ให้ทับเลขบัญชี */
    const rx = RX();
    document.querySelectorAll("#main svg:not(.ic), #modalBox svg:not(.ic), #ppPanel svg:not(.ic)").forEach((s) => { if (s.querySelector("text:not([data-nw])")) try { svgDo(s, rx); } catch (e) { } });
    let k = 0; for (const td of document.querySelectorAll("#main td:not([data-nw]), #modalBox td:not([data-nw]), #modalBox label.lpr:not([data-nw]), #modalBox .lafc:not([data-nw])")) { if (++k > 5000) break; try { tdDo(td, rx); } catch (e) { } } }
  const st = document.createElement("style"); st.textContent = ".nwt{display:inline-block;margin-left:5px;padding:0 6px;border-radius:8px;background:#D50000;color:#fff;font-size:.66rem;font-weight:800;line-height:1.55;letter-spacing:.03em;vertical-align:1px}@media print{.nwb{display:none!important}}"; document.head.appendChild(st);
  new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true });
})();
