/* ซูมชาร์ต SVG + พิมพ์ชาร์ตขนาดใหญ่ (ผู้ใช้สั่ง 12 ธ.ค. 69 "ให้กดซูมเข้า ออก ขยายพอดีหน้าจอ … ต้องการปริ้นชาร์ทขนาดใหญ่ … ตั้งค่าว่ามีขนาดกระดาษหน้ากว้างเท่าไหร่ ยาวเท่าไหร่ หรือยาวไม่จำกัด … ปรับขนาดให้เข้ากับกระดาษอัตโนมัติ")
   czBar() / czMount(host, S, svgOf) = ปุ่มซูม + ล้อเมาส์ (Ctrl) + ลากเลื่อน + สองนิ้ว ; cpOpen({svg, title, file}) = หน้าต่างพิมพ์ (กระดาษมาตรฐาน / ม้วน / กำหนดเอง)
   พิมพ์ = เวกเตอร์ 1 แผ่นตามขนาดกระดาษที่ตั้ง (ไม่หั่นแผ่น) ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
(function () {
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nat = (sv) => { const vb = (sv.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number); return [+sv.getAttribute("width") || vb[2] || 800, +sv.getAttribute("height") || vb[3] || 600]; };
  const Z0 = 0.1, Z1 = 4, cl = (z) => Math.max(Z0, Math.min(Z1, z));

  /* ---------- ซูม : S.z = ตัวเลข (1 = ขนาดจริง) / "w" พอดีความกว้าง / "f" พอดีหน้าจอ ---------- */
  window.czBar = (S) => { const z = S.z || 1, on = (v) => (z === v ? " on" : "");
    return `<span class="seg czb" title="ซูมผัง (กด Ctrl แล้วหมุนล้อเมาส์ = ซูมตรงจุดที่ชี้ · ลากพื้นที่ว่าง = เลื่อน · มือถือใช้ 2 นิ้ว)"><button type="button" class="chip sm" data-cz="out" title="ซูมออก" aria-label="ซูมออก">−</button><button type="button" class="chip sm czl${on(1)}" data-cz="1" title="ขนาดจริง 100%">100%</button><button type="button" class="chip sm" data-cz="in" title="ซูมเข้า" aria-label="ซูมเข้า">+</button><button type="button" class="chip sm${on("w")}" data-cz="w" title="ขยาย / ย่อให้พอดีความกว้าง">พอดีกว้าง</button><button type="button" class="chip sm${on("f")}" data-cz="f" title="เห็นทั้งผังในหน้าจอเดียว">พอดีจอ</button></span><button type="button" class="chip sm" data-cpr title="พิมพ์ชาร์ตขนาดใหญ่ — ตั้งขนาดกระดาษ / ม้วนยาวไม่จำกัด">พิมพ์ใหญ่</button>`; };
  /* แถบเครื่องมือผังแบบย่อ (ผู้ใช้สั่ง 12 ธ.ค. 69 "ให้ดูมินิมอลขึ้น พวกเครื่องมือต่างๆ ให้ไม่รก … ดูเต็มจอ ขยายย่อ fit screen ได้") : − % + · พอดีจอ · เต็มจอ · ⋯ (รายการเสริมของหน้า + พอดีกว้าง / PNG / พิมพ์ใหญ่)
     o = { fs อยู่ในโหมดเต็มจอ, more รายการเสริม (ปุ่มใน html), png แอตทริบิวต์ของปุ่ม PNG } ; ปุ่มใช้ data-cz / data-czfs / data-cpr ให้หน้าที่เรียกจัดการเอง */
  const SV = (d) => `<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I_FIT = '<rect x="5" y="7" width="14" height="10" rx="1.5"/><path d="M1.5 12H5M19 12h3.5M12 3v4M12 17v4"/>', I_FS = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', I_MORE = '<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>';
  window.czTools = (S, o) => { o = o || {}; const z = S.z || 1, on = (v) => (z === v ? " on" : "");
    return `<span class="czt"><span class="czb czm" title="ซูมผัง (กด Ctrl แล้วหมุนล้อเมาส์ = ซูมตรงจุดที่ชี้ · ลากพื้นที่ว่าง = เลื่อน · มือถือใช้ 2 นิ้ว)"><button type="button" data-cz="out" title="ซูมออก" aria-label="ซูมออก">−</button><button type="button" class="czl${on(1)}" data-cz="1" title="ขนาดจริง 100%">100%</button><button type="button" data-cz="in" title="ซูมเข้า" aria-label="ซูมเข้า">+</button></span><button type="button" class="czi${on("f")}" data-cz="f" title="พอดีจอ — เห็นทั้งผังในหน้าจอเดียว" aria-label="พอดีจอ">${SV(I_FIT)}</button>${o.fs ? `<button type="button" class="chip sm bqfx" data-czfs title="ออกจากเต็มจอ (Esc)">✕ ออกจากเต็มจอ</button>` : `<button type="button" class="czi" data-czfs title="ดูผังเต็มจอ" aria-label="เต็มจอ">${SV(I_FS)}</button>`}<details class="czmn"><summary class="czi" title="เครื่องมืออื่น" aria-label="เครื่องมืออื่น">${SV(I_MORE)}</summary><div class="czmp">${o.more || ""}<button type="button" class="${on("w").trim()}" data-cz="w">พอดีความกว้าง</button><button type="button" ${o.png || ""}>ภาพ PNG</button><button type="button" data-cpr>พิมพ์ขนาดใหญ่</button></div></details></span>`; };
  document.addEventListener("click", (e) => { document.querySelectorAll("details.czmn[open]").forEach((d) => { if (!d.contains(e.target) || (e.target.closest && e.target.closest(".czmp button"))) d.removeAttribute("open"); }); });
  const scaleOf = (host, sv, z) => { const [W, H] = nat(sv), cw = host.clientWidth - 2, ch = host.clientHeight - 2; return z === "w" ? cl(cw / W) : z === "f" ? cl(Math.min(cw / W, ch / H)) : cl(+z || 1); };
  function apply(host, S, ax, ay) {                                       // ax, ay = จุดยึดในกรอบ (px) ; ไม่ระบุ = กลางกรอบ
    const sv = host && host.querySelector("svg"); if (!sv) return; const [W, H] = nat(sv), was = host._cz || 1, z = scaleOf(host, sv, S.z || 1);
    ax = ax == null ? host.clientWidth / 2 : ax; ay = ay == null ? host.clientHeight / 2 : ay;
    const px = (host.scrollLeft + ax) / was, py = (host.scrollTop + ay) / was;
    sv.style.width = W * z + "px"; sv.style.height = H * z + "px"; sv.style.maxWidth = "none"; sv.style.display = "block";
    if (z !== was) { host.scrollLeft = px * z - ax; host.scrollTop = py * z - ay; }
    host._cz = z; const bar = host._bar && host._bar(); if (bar) { const l = bar.querySelector(".czl"); if (l) l.textContent = Math.round(z * 100) + "%"; bar.querySelectorAll("[data-cz]").forEach((b) => b.classList.toggle("on", String(S.z || 1) === b.dataset.cz)); }
  }
  window.czSet = (host, S, cmd, ax, ay) => { const z = host._cz || 1; S.z = cmd === "in" ? cl(z * 1.25) : cmd === "out" ? cl(z / 1.25) : cmd === "1" ? 1 : cmd; if (typeof S.z === "number" && Math.abs(S.z - 1) < 0.02) S.z = 1; apply(host, S, ax, ay); };
  window.czMount = (host, S, bar) => {
    if (!host) return; host._bar = bar; host._cz = 1; apply(host, S);
    if (host._czOn) return; host._czOn = 1;
    const at = (e) => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    host.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const [x, y] = at(e); S.z = cl((host._cz || 1) * Math.exp(-e.deltaY * 0.0016)); apply(host, S, x, y); }, { passive: false });
    let d = null;                                                          // ลากเลื่อน (เมาส์) : ขยับเกิน 5 px = ลาก ไม่นับเป็นการกดกล่อง
    host.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; const r = host.getBoundingClientRect(); if (e.clientX - r.left > host.clientWidth || e.clientY - r.top > host.clientHeight) return; d = { x: e.clientX, y: e.clientY, l: host.scrollLeft, t: host.scrollTop, m: 0 }; });
    addEventListener("pointermove", (e) => { if (!d || !host.isConnected) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.m && Math.hypot(dx, dy) < 5) return; d.m = 1; host.classList.add("czdrag"); host.scrollLeft = d.l - dx; host.scrollTop = d.t - dy; });
    addEventListener("pointerup", () => { if (d && d.m) { host._skip = Date.now(); host.classList.remove("czdrag"); } d = null; });
    host.addEventListener("click", (e) => { if (host._skip && Date.now() - host._skip < 250) { e.stopPropagation(); e.preventDefault(); } host._skip = 0; }, true);
    let p = null; const pd = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), pm = (t) => { const r = host.getBoundingClientRect(); return [(t[0].clientX + t[1].clientX) / 2 - r.left, (t[0].clientY + t[1].clientY) / 2 - r.top]; };
    host.addEventListener("touchstart", (e) => { if (e.touches.length === 2) p = { d: pd(e.touches), z: host._cz || 1 }; }, { passive: true });
    host.addEventListener("touchmove", (e) => { if (!p || e.touches.length !== 2) return; e.preventDefault(); const [x, y] = pm(e.touches); S.z = cl(p.z * pd(e.touches) / p.d); apply(host, S, x, y); }, { passive: false });
    host.addEventListener("touchend", () => { p = null; }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(() => { if ((S.z === "w" || S.z === "f") && host.isConnected) apply(host, S); }).observe(host);
  };

  /* ---------- พิมพ์ชาร์ตขนาดใหญ่ ---------- */
  const PP = [["a4", "A4", 21, 29.7], ["a3", "A3", 29.7, 42], ["a2", "A2", 42, 59.4], ["a1", "A1", 59.4, 84.1], ["a0", "A0", 84.1, 118.9], ["r24", "ม้วน 61 ซม. (24 นิ้ว)", 61, 0], ["r36", "ม้วน 91.4 ซม. (36 นิ้ว)", 91.4, 0], ["r42", "ม้วน 106.7 ซม. (42 นิ้ว)", 106.7, 0], ["c", "กำหนดเอง", 0, 0]];
  const LS_ = "cib_cprint", MAXCM = 500, MINPT = 7;                        // เบราว์เซอร์สร้างหน้า PDF ยาวได้ไม่เกินราว 508 ซม.
  const r1 = (v) => Math.round(v * 10) / 10;
  function load() { let o = {}; try { o = JSON.parse(localStorage.getItem(LS_) || "{}"); } catch (e) { } return { p: "a3", w: 29.7, h: 42, inf: 0, m: 1, o: "auto", dpi: 200, ...o }; }
  const minPx = (sv) => { let m = 99; sv.querySelectorAll("text").forEach((t) => { const f = parseFloat(t.getAttribute("font-size")) || 99; if (f < m) m = f; }); return m === 99 ? 11 : m; };
  function fit(S, W, H, mp) {                                             // คำนวณหน้ากระดาษจริง : แนวตั้ง p (กว้างกระดาษ = กว้างผัง) / แนวนอน l (กว้างกระดาษ = สูงผัง) ; อัตโนมัติ = แบบที่ตัวอักษรใหญ่สุด
    const one = (o) => { const a = S.w - 2 * S.m, b = (S.inf ? MAXCM : S.h) - 2 * S.m, s = Math.max(0.0001, o === "p" ? Math.min(a / W, b / H) : Math.min(a / H, b / W)), L = S.inf ? (o === "p" ? H : W) * s + 2 * S.m : S.h;
      return { o, s, L, pw: o === "p" ? S.w : L, ph: o === "p" ? L : S.w, cw: W * s, ch: H * s, pt: mp * s * 72 / 2.54 }; };
    const P = one("p"), Q = one("l"); return S.o === "p" ? P : S.o === "l" ? Q : Q.s > P.s * 1.001 ? Q : P;
  }
  window.cpOpen = (o) => {
    const sv = o.svg(); if (!sv) return; const [W, H] = nat(sv), mp = minPx(sv), S = load();
    sv.setAttribute("xmlns", "http://www.w3.org/2000/svg"); sv.setAttribute("viewBox", sv.getAttribute("viewBox") || `0 0 ${W} ${H}`); sv.removeAttribute("style");
    const save = () => { try { localStorage.setItem(LS_, JSON.stringify(S)); } catch (e) { } };
    openModal(`<div class="modal-h"><h3>พิมพ์ชาร์ตขนาดใหญ่</h3><button class="ibx" data-cpc="x" title="ปิด">✕</button></div><div class="cpw"><div class="cpf" id="cpF"></div><div class="cpv"><div id="cpP"></div><div id="cpR" class="cpr"></div></div></div>
      <div class="cpa"><button type="button" class="cta" data-cpc="print">พิมพ์ / บันทึกเป็น PDF</button><button type="button" class="chip" data-cpc="svg" title="ไฟล์เวกเตอร์ขนาดจริงตามกระดาษ">SVG</button><button type="button" class="chip" data-cpc="png">PNG</button></div>`, "wide cpm");
    const F = document.getElementById("cpF"), box = document.getElementById("modalBox");
    const form = () => { F.innerHTML = `<label>กระดาษ<select data-k="p">${PP.map((p) => `<option value="${p[0]}"${p[0] === S.p ? " selected" : ""}>${p[1]}</option>`).join("")}</select></label>
        <div class="cp2"><label>หน้ากว้าง (ซม.)<input type="number" inputmode="decimal" min="5" max="300" step="0.1" data-k="w" value="${S.w}"></label><label>ยาว (ซม.)<input type="number" inputmode="decimal" min="5" max="${MAXCM}" step="0.1" data-k="h" value="${S.inf ? "" : S.h}" placeholder="${S.inf ? "ไม่จำกัด" : ""}"${S.inf ? " disabled" : ""}></label></div>
        <label class="cpk"><input type="checkbox" data-k="inf"${S.inf ? " checked" : ""}> ยาวไม่จำกัด (กระดาษม้วน)</label>
        <div class="cp2"><label>เว้นขอบ (ซม.)<input type="number" inputmode="decimal" min="0" max="10" step="0.1" data-k="m" value="${S.m}"></label><label>แนวพิมพ์<select data-k="o"><option value="auto"${S.o === "auto" ? " selected" : ""}>อัตโนมัติ (ตัวใหญ่สุด)</option><option value="p"${S.o === "p" ? " selected" : ""}>แนวตั้ง</option><option value="l"${S.o === "l" ? " selected" : ""}>แนวนอน</option></select></label></div>
        <button type="button" class="chip cpx" data-cpc="read">ปรับกระดาษให้ตัวอักษรอ่านได้</button>`; };
    const paint = () => { const f = fit(S, W, H, mp), ok = f.pt >= MINPT, k = Math.min(380 / f.pw, 330 / f.ph), over = S.inf && f.L > MAXCM - 0.5;
      const pv = document.getElementById("cpP"); pv.innerHTML = `<div class="cps" style="width:${f.pw * k}px;height:${f.ph * k}px"></div>`; const c = sv.cloneNode(true); c.setAttribute("width", f.cw * k); c.setAttribute("height", f.ch * k); c.style.marginTop = S.m * k + "px"; pv.firstChild.appendChild(c);
      const need = r1((MINPT / (f.pt / f.s)) * Math.min(W, H) + 2 * S.m);
      document.getElementById("cpR").innerHTML = `<b>${r1(f.pw)} × ${r1(f.ph)} ซม.</b> ${f.o === "p" ? "แนวตั้ง" : "แนวนอน"}${S.inf ? ` · ใช้กระดาษยาว ${r1(f.L)} ซม.` : ""}<br>ตัวอักษรเล็กสุด <b class="${ok ? "cpok" : "cpno"}">${f.pt.toFixed(1)} pt</b> ${ok ? "อ่านได้" : `เล็กไป — หน้ากว้างอย่างน้อย ${need} ซม. (ยาวไม่จำกัด)`}${over ? `<br><b class="cpno">เบราว์เซอร์พิมพ์ได้ยาวสุด ${MAXCM} ซม. — ย่อผังให้พอดีความยาวนี้แล้ว</b>` : ""}`; };
    form(); paint();
    box.oninput = box.onchange = (e) => { const t = e.target.closest("[data-k]"); if (!t) return; const k = t.dataset.k;
      if (k === "p") { S.p = t.value; const p = PP.find((x) => x[0] === S.p); if (p && p[2]) { S.w = p[2]; S.inf = p[3] ? 0 : 1; if (p[3]) S.h = p[3]; } form(); }
      else if (k === "inf") { S.inf = t.checked ? 1 : 0; S.p = "c"; form(); }
      else if (k === "o") S.o = t.value;
      else { const v = parseFloat(t.value); if (!(v >= (k === "m" ? 0 : 5))) return; S[k] = Math.min(v, k === "m" ? Math.max(0, S.w / 2 - 1) : k === "w" ? 300 : MAXCM); if (k !== "m" && S.p !== "c") { S.p = "c"; F.querySelector('[data-k="p"]').value = "c"; } }
      save(); paint(); };
    const sized = (f) => { const c = sv.cloneNode(true), g = document.createElementNS("http://www.w3.org/2000/svg", "svg");   // กรอบเท่ากระดาษ ผังอยู่กลางด้านกว้าง ชิดขอบบน
      g.setAttribute("xmlns", "http://www.w3.org/2000/svg"); g.setAttribute("viewBox", `0 0 ${f.pw / f.s} ${f.ph / f.s}`); g.setAttribute("width", f.pw + "cm"); g.setAttribute("height", f.ph + "cm"); if (sv.getAttribute("font-family")) g.setAttribute("font-family", sv.getAttribute("font-family"));
      c.setAttribute("x", (f.pw - f.cw) / 2 / f.s); c.setAttribute("y", S.m / f.s); c.setAttribute("width", W); c.setAttribute("height", H); g.appendChild(c); return g; };
    box.onclick = (e) => { const b = e.target.closest("[data-cpc]"); if (!b) return; const k = b.dataset.cpc, f = fit(S, W, H, mp);
      if (k === "x") { document.getElementById("modal").hidden = true; return; }
      if (k === "read") { const need = Math.ceil(((MINPT + 0.5) / (f.pt / f.s)) * Math.min(W, H) + 2 * S.m); S.w = need; S.inf = 1; S.o = "auto"; S.p = "c"; save(); form(); paint(); return; }
      if (k === "svg") { const x = new XMLSerializer().serializeToString(sized(f)); download2(o.file("svg"), new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + x], { type: "image/svg+xml" })); return; }
      if (k === "png") { let dpi = S.dpi; const lim = Math.min(16000 / (f.pw / 2.54), 16000 / (f.ph / 2.54), Math.sqrt(2e8 / ((f.pw / 2.54) * (f.ph / 2.54)))); dpi = Math.floor(Math.min(dpi, lim)); const g = sized(f), cw = Math.round(f.pw / 2.54 * dpi), ch = Math.round(f.ph / 2.54 * dpi); g.setAttribute("width", cw); g.setAttribute("height", ch);
        g.insertAdjacentHTML("afterbegin", `<style>text{font-family:Tahoma,'Leelawadee UI',sans-serif}</style><rect width="100%" height="100%" fill="#fff"/>`); const im = new Image(); im.onload = () => { const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch; cv.getContext("2d").drawImage(im, 0, 0, cw, ch); cv.toBlob((bl) => { if (bl) { download2(o.file("png"), bl); if (typeof toast === "function") toast(`บันทึกภาพ ${dpi} dpi แล้ว`); } }); };
        im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(g)); return; }
      if (k === "print") { document.querySelectorAll("#cpPrint,#cpPage").forEach((x) => x.remove()); const st = document.createElement("style"), d = document.createElement("div"); st.id = "cpPage"; d.id = "cpPrint";
        st.textContent = `@page{size:${f.pw.toFixed(2)}cm ${f.ph.toFixed(2)}cm;margin:0}@media print{html,body{margin:0!important;padding:0!important;background:#fff!important;width:auto!important;height:auto!important;min-height:0!important;overflow:visible!important}body.cpp>*:not(#cpPrint){display:none!important}body.cpp>#cpPrint{display:block!important;width:${f.pw.toFixed(2)}cm;height:${(f.ph - 0.05).toFixed(2)}cm;overflow:hidden}#cpPrint *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
        const g = sized(f); g.style.display = "block"; d.appendChild(g); document.head.appendChild(st); document.body.appendChild(d); document.body.classList.add("cpp"); const tt = document.title; document.title = o.file("").replace(/\.$/, "");
        const end = () => { document.body.classList.remove("cpp"); document.title = tt; removeEventListener("afterprint", end); setTimeout(() => { st.remove(); d.remove(); }, 400); }; addEventListener("afterprint", end); setTimeout(() => window.print(), 60); } };
  };
  window.cpFit = fit;
})();
