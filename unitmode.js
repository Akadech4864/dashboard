/* โหมดหน่วยงาน (ส่วนวิเคราะห์ของหน่วยงานอื่นในคดีเดียวกัน ; ผู้ใช้สั่ง 15 ธ.ค. 69) — ทำงานเมื่อมี DB.units เท่านั้น
   ข้อมูลแยกรายหน่วยตั้งแต่ตอนสร้างเว็บ : data.enc (หน่วยเริ่มต้น) / data_<id>.enc ; app.js unlock() เลือกไฟล์ตาม cib_unit
   สลับโหมด = เก็บ cib_unit แล้วโหลดหน้าใหม่ (กุญแจใน sessionStorage จึงไม่ต้องใส่รหัสใหม่) ; ค่าที่จำในเครื่องแยกรายหน่วยที่ตัวแยกคีย์ของเว็บ (site_sync SHIM)
   ป้าย / โลโก้ / เมนูของหน่วยมาจาก DB.units (ข้อมูลเข้ารหัส) — ห้ามเขียนชื่อหน่วย / คดี / บุคคลในไฟล์นี้ */
(() => {
  const U = () => (typeof DB !== "undefined" && DB && DB.units) || null;
  const cur = () => (U() ? U().cur : "");
  const def = () => { const u = U(); return u ? (u.list.find((x) => x.def) || u.list[0]).id : ""; };
  const lab = (id) => { const u = U(), x = u && u.list.find((y) => y.id === id); return x ? x.label : id; };
  const isDef = () => !U() || cur() === def();
  window.unitNow = () => cur();
  window.unitLab = () => (isDef() ? "" : lab(cur()));
  window.unitAcc = (acc) => { const u = U(); if (!u) return ""; const d = String(acc || "").replace(/\D/g, ""); return u.acc[d] || u.acc[d.replace(/^0+/, "")] || ""; };
  window.unitSet = (id, page) => {
    try { if (id === def()) localStorage.removeItem("cib_unit"); else localStorage.setItem("cib_unit", id); } catch (e) { }
    location.hash = "#" + (page || "ana");
    location.reload();
  };
  const COL = { 0: "#00264D", 1: "#E65100", 2: "#6A1B9A" };
  const colOf = (id) => { const u = U(); const i = u ? u.list.findIndex((x) => x.id === id) : 0; return COL[i] || COL[0]; };
  const logo = (id, s) => { const u = U(), x = u && u.list.find((y) => y.id === id); return x && x.logo ? `<img src="data:image/jpeg;base64,${x.logo}" alt="" width="${s}" height="${s}" style="object-fit:contain;border-radius:4px;background:#fff">` : ""; };

  /* โลโก้ของโหมด : โหมดรวม = โลโก้หน่วยเริ่มต้น × โลโก้หน่วยอื่น (หน่วยเริ่มต้นอยู่หน้า ; ผู้ใช้สั่ง 15 ธ.ค. 69) */
  const mark = (id, s) => { const u = U(), x = u && u.list.find((y) => y.id === id); if (!x) return "";
    if (!x.all) return logo(id, s); const L = [def(), ...u.list.filter((y) => !y.def && !y.all).map((y) => y.id)].map((k) => logo(k, s)).filter(Boolean);
    return L.length ? L.join(`<i class="unitx">×</i>`) : ""; };
  /* ปุ่มบนแถบหัว (ข้างปุ่มตัวเลขเงิน) */
  function btnSync() {
    const pb = document.getElementById("monBtn") || document.getElementById("prefBtn");
    let b = document.getElementById("unitBtn");
    if (!U() || U().list.length < 2) { if (b) b.remove(); const sr0 = document.getElementById("unitSide"); if (sr0) sr0.remove(); return; }   /* เว็บแยกของหน่วยเดียว = ไม่มีปุ่มสลับ */
    if (!pb) return;
    if (!b) { b = document.createElement("button"); b.id = "unitBtn"; b.type = "button"; b.className = "ib unitb"; b.onclick = (e) => { e.stopPropagation(); menu(b); }; pb.before(b); }
    b.style.setProperty("--uc", colOf(cur()));
    b.innerHTML = `<em class="unitlg">${mark(cur(), 22)}</em><span>${esc(lab(cur()))}</span>`; b.classList.toggle("haslg", !!mark(cur(), 22));
    b.title = `ข้อมูลที่แสดง : ${lab(cur())} — กด = เปลี่ยน`; b.setAttribute("aria-label", b.title);
    b.classList.toggle("on", !isDef());
    /* เมนูข้าง (มือถือ) : แถวเลือกหน่วยใต้หัวเมนู เห็นทันทีที่เปิดเมนู (ผู้ใช้แจ้ง 15 ธ.ค. 69 ปุ่มบนแถบหัวมือถือหาไม่เจอ) */
    const hd = document.querySelector("#tabs .side-hd"); if (hd) { let sr = document.getElementById("unitSide"); if (!sr) { sr = document.createElement("div"); sr.id = "unitSide"; hd.after(sr); }
      sr.innerHTML = `<div class="unitsh">ข้อมูลที่แสดง</div><div class="unitsr">` + U().list.map((x) => `<button type="button" data-units="${esc(x.id)}" class="${x.id === cur() ? "on" : ""}" style="--uc:${colOf(x.id)}"><em class="unitlg">${mark(x.id, 24) || `<span class="unitdot"></span>`}</em><span>${esc(x.label)}</span></button>`).join("") + `</div>`; }
  }
  function menu(b) {
    let m = document.getElementById("unitMenu"); if (m) { m.remove(); return; }
    m = document.createElement("div"); m.id = "unitMenu"; m.className = "unitm";
    m.innerHTML = `<div class="unitmh">ข้อมูลที่แสดง</div>` + U().list.map((x) => `<button type="button" data-unit="${esc(x.id)}" class="${x.id === cur() ? "on" : ""}" style="--uc:${colOf(x.id)}"><em class="unitlg">${mark(x.id, 26) || `<span class="unitdot"></span>`}</em><span>${esc(x.label)}</span>${x.id === cur() ? "<b>✓</b>" : ""}</button>`).join("")
      + `<div class="unitmn">เปลี่ยนแล้วหน้าเว็บโหลดใหม่ ตัวกรองที่เลือกไว้แยกตามโหมด</div>`;
    document.body.appendChild(m);
    const r = b.getBoundingClientRect(), w = m.offsetWidth; m.style.top = (r.bottom + 6) + "px";
    m.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + "px";   /* ไม่ล้นขอบจอ (มือถือ ปุ่มอยู่กลางแถบหัว) */
    m.onclick = (e) => { const x = e.target.closest("[data-unit]"); if (!x) return; m.remove(); if (x.dataset.unit !== cur()) unitSet(x.dataset.unit, typeof TAB !== "undefined" && TAB !== "home" ? TAB : "ana"); };
    setTimeout(() => document.addEventListener("click", function f(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener("click", f); } }), 0);
  }
  if (typeof monBtnSync === "function") { const m0 = monBtnSync; monBtnSync = function () { m0.apply(this, arguments); btnSync(); }; }

  /* ปุ่มในริบบอน กลุ่มบัญชี (หน้าวิเคราะห์) : หน่วยเริ่มต้น ⇄ ทุกหน่วย */
  window.unitRibBtn = () => {
    const u = U(); if (!u || typeof i2b !== "function") return "";
    const all = u.list.find((x) => x.all), oth = u.list.find((x) => !x.def && !x.all); if (!all || !oth) return "";
    if (cur() === def()) return i2b("eye", `แสดงข้อมูล ${esc(oth.label)}`, `data-unitt="${esc(all.id)}"`, `แสดงข้อมูลรวมทุกหน่วย (${all.label}) — หน้าเว็บโหลดใหม่`);
    if (cur() === all.id) return i2b("eyeoff", `ซ่อนข้อมูล ${esc(oth.label)}`, `data-unitt="${esc(def())}"`, `กลับไปดูข้อมูล ${lab(def())} อย่างเดียว — หน้าเว็บโหลดใหม่`);
    return "";
  };
  document.addEventListener("click", (e) => { const s = e.target.closest("[data-units]"); if (!s) return; e.preventDefault(); e.stopPropagation(); if (typeof drawer === "function") drawer(false); if (s.dataset.units !== cur()) unitSet(s.dataset.units, typeof TAB !== "undefined" && TAB !== "home" ? TAB : "ana"); }, true);
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-unitt]"); if (!t) return; e.preventDefault(); e.stopPropagation(); unitSet(t.dataset.unitt, typeof TAB !== "undefined" ? TAB : "ana"); }, true);

  /* เมนูของหน่วย : โหมดที่มีรายการ menu = แสดงเฉพาะหน้าในรายการ ; เปิดหน้าอื่น = ไปหน้าวิเคราะห์ */
  const allow = (k) => { const u = U(); return !u || !u.menu || !u.menu.length || u.menu.includes(k); };
  const nh0 = window.navHide;
  window.navHide = (k) => !allow(k) || (nh0 ? nh0(k) : false);
  let warned = 0;
  const home = () => (U().menu.includes("ana") ? "ana" : U().menu[0]);
  const warn = (t) => { if (t !== "home" && !warned++) toast(`หน้านี้ไม่มีในโหมด ${lab(cur())} — เปิดหน้าวิเคราะห์แทน`); };
  if (typeof go === "function") { const g0 = go; go = function (t, n) {
    if (U() && !allow(t) && TABS.some((x) => x[0] === t)) { warn(t); t = home(); }
    const r = g0.call(this, t, n);
    /* ชื่อเรียกอื่นของหน้า (go แปลงภายใน) : ตรวจหน้าที่เปิดจริงอีกครั้ง */
    if (U() && typeof TAB !== "undefined" && !allow(TAB) && TABS.some((x) => x[0] === TAB)) { warn(TAB); return g0.call(this, home(), n); }
    return r; }; }

  /* ชื่อไฟล์ส่งออกบอกโหมด (ไม่ใช่หน่วยเริ่มต้น) */
  if (typeof fName === "function") { const f0 = fName; fName = function (p, e, r) { const L = unitLab(); return f0.call(this, L ? [].concat(p || [], `(${L})`) : p, e, r); }; }

  /* โหมดรวม : ป้ายหน่วยท้ายบรรทัด "ธนาคาร เลขบัญชี" ของบัญชีหน่วยอื่น (ไม่ติดในภาพส่งออก / พิมพ์) */
  let tm = 0; const kick = () => { if (!tm) tm = setTimeout(run, 360); };
  const RX = () => new RegExp("^(?:" + (window.BANK_CODES || ["KBANK", "SCB", "KTB", "BBL", "BAY", "TTB", "GSB"]).join("|") + ")\\s+([\\d\\-]{9,16})(?!\\d)");
  function run() {
    tm = 0; const u = U(); if (!u || isDef() || !Object.keys(u.acc || {}).length) return;
    const me = u.list.find((x) => x.id === cur()); if (!me || !me.all) return;   /* ป้ายเฉพาะโหมดรวม (โหมดหน่วยเดียว ทุกบัญชีเป็นของหน่วยนั้นอยู่แล้ว) */
    const rx = RX(); let k = 0;
    for (const td of document.querySelectorAll("#main td:not([data-un]), #modalBox td:not([data-un])")) {
      if (++k > 5000) break; td.setAttribute("data-un", "1"); if (td.querySelector(".untg, input, select, textarea")) continue;
      const w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT); let x;
      while ((x = w.nextNode())) { const m = rx.exec(x.data.trim()); const id = m && unitAcc(m[1]); if (!id) continue; const s = document.createElement("span"); s.className = "untg"; s.style.setProperty("--uc", colOf(id)); s.textContent = lab(id); x.parentNode.insertBefore(s, x.nextSibling); break; }
    }
    document.querySelectorAll("#main svg:not(.ic), #modalBox svg:not(.ic)").forEach((svg) => {
      let n = 0; for (const t of svg.querySelectorAll("text:not([data-un])")) {
        if (++n > 3000) break; t.setAttribute("data-un", "1"); const m = rx.exec((t.textContent || "").trim()); const id = m && unitAcc(m[1]); if (!id) continue;
        let b; try { b = t.getBBox(); } catch (e) { continue; } if (!b || !b.width) continue;
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "untg"); g.setAttribute("pointer-events", "none");
        const w = 8 + lab(id).length * 6.2; g.setAttribute("transform", `translate(${(b.x + b.width + 4).toFixed(1)} ${(b.y + (b.height - 13) / 2).toFixed(1)})`);
        g.innerHTML = `<rect width="${w.toFixed(1)}" height="13" rx="6.5" style="fill:${colOf(id)}"/><text x="${(w / 2).toFixed(1)}" y="9.6" text-anchor="middle" style="font:800 8.5px Sarabun,Tahoma,sans-serif;fill:#fff">${esc(lab(id))}</text>`;
        t.parentNode.insertBefore(g, t.nextSibling);
      }
    });
  }
  new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true });

  /* ข้อมูลของหน่วยที่เลือกไม่มีบนเว็บ (app.js ตั้ง window.UNIT_FAIL) */
  const chk = setInterval(() => {
    if (typeof DB === "undefined" || !DB) return; clearInterval(chk); btnSync();
    let f = window.UNIT_FAIL || ""; try { f = f || sessionStorage.getItem("cib_ufail") || ""; sessionStorage.removeItem("cib_ufail"); } catch (e) { }
    if (f) toast(`ยังไม่มีข้อมูลโหมด ${lab(f)} บนเว็บ — แสดงข้อมูลเริ่มต้นแทน`);
  }, 400);

  const st = document.createElement("style");
  st.textContent = "#unitBtn.unitb{width:auto;min-width:0;display:inline-flex;align-items:center;gap:5px;padding:0 7px;border-radius:9px;font:700 .74rem/1 Sarabun,'Leelawadee UI',sans-serif;color:inherit;white-space:nowrap}"
    + "#unitBtn.unitb span{border:1.5px solid currentColor;border-radius:6px;padding:3px 6px}"
    + "#unitBtn.unitb.on span{background:var(--uc);border-color:var(--uc);color:#fff}"
    + ".unitm{position:fixed;z-index:46;min-width:210px;background:var(--card,#fff);color:var(--ink,#1a2433);border:1px solid rgba(0,38,77,.18);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:6px}"
    + ".unitm .unitmh{font-size:.72rem;opacity:.7;padding:4px 8px}.unitm .unitmn{font-size:.68rem;opacity:.65;padding:6px 8px 2px;max-width:230px}"
    + ".unitm button{display:flex;align-items:center;gap:9px;width:100%;border:0;background:none;color:inherit;padding:7px 8px;border-radius:9px;font:700 .86rem Sarabun,sans-serif;cursor:pointer;text-align:left}"
    + ".unitm button:hover{background:rgba(0,38,77,.06)}.unitm button.on{box-shadow:inset 3px 0 0 var(--uc)}.unitm button b{margin-left:auto;color:var(--uc)}"
    + ".unitm .unitdot{width:26px;height:26px;border-radius:50%;background:var(--uc);display:inline-block}"
    + ".untg{display:inline-block;margin-left:5px;padding:0 6px;border-radius:8px;background:var(--uc);color:#fff;font-size:.64rem;font-weight:800;line-height:1.55;vertical-align:1px}"
    + ".unitlg{display:inline-flex;align-items:center;gap:2px;font-style:normal;flex:none}.unitlg img{display:block}.unitx{font-style:normal;font-weight:800;font-size:.8em;opacity:.75;padding:0 1px}"
    + "#unitBtn.unitb.on{box-shadow:0 0 0 2px var(--uc);border-radius:9px}"
    + "#unitSide{display:none;padding:2px 12px 10px}#unitSide .unitsh{font-size:.72rem;opacity:.7;margin:0 2px 5px;color:#fff}#unitSide .unitsr{display:flex;gap:6px;flex-wrap:wrap}"
    + "#unitSide button{display:inline-flex;align-items:center;gap:6px;border:1.5px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);color:#fff;border-radius:10px;padding:5px 9px;font:700 .84rem Sarabun,sans-serif;cursor:pointer}"
    + "#unitSide button.on{background:#FFD403;border-color:#FFD403;color:#00264D}"
    + "@media (max-width:1099px){#unitSide{display:block}}"
    + "@media (max-width:620px){#unitBtn.unitb{padding:0 3px;font-size:.66rem;flex:none}#unitBtn.unitb span{padding:2px 4px}#unitBtn.unitb.haslg span{display:none}}"
    + "@media print{.untg{display:none!important}}";
  document.head.appendChild(st);
})();
