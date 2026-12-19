/* เต็มจอ = เห็นแต่ผัง (ผู้ใช้สั่ง 14 ธ.ค. 69 "โหมดเต็มจอให้ด้านบนซ่อนให้หมดพวกแดชบอร์ด หรือเลือกคดี ต่างๆ … ห้วงเวลาซ่อน แต่สามารถกดลงมาได้
   แต่ให้คงตัวขยาย fit to screen หรือยกเลิกเต็มจอไว้คงเดิม") : ใช้กับทุกผังที่มีเต็มจอ ทั้ง 2 เว็บ
   - เปิดเต็มจอ = ซ่อนแถบด้านบนทั้งหมด (ชื่อผัง เหตุการณ์ การ์ดตัวเลข แถบหัวใจ ช่วงเวลา คำอธิบายสี) เหลือแถวบาง ๆ ที่มี ค้นหา · ซูม · พอดีจอ · ออกจากเต็มจอ ที่เดิม
   - ปุ่มเดียว "แสดงแถบบน" ⇄ "ซ่อนแถบบน" กลางขอบบน ตำแหน่ง ขนาด และหน้าตาเดิมทั้ง 2 สถานะ (ผู้ใช้สั่ง 14 ธ.ค. 69 ค่ำ "ตอนจะซ่อนอยากให้อยู่ตำแหน่งเดิม กล่องให้เหมือนเดิม")
     ห้ามย้ายปุ่มซ่อนไปไว้ในแถบเครื่องมืออีก ; แถบที่เปิดลงมาเว้นที่ให้ปุ่มด้านบน (--fst) จึงไม่ทับกัน ; ออกจากเต็มจอแล้วเปิดใหม่ = ซ่อนไว้ก่อนเสมอ
   - ผังใหม่ที่มีเต็มจอ : เพิ่มตัวเลือกใน ROOT และส่วนที่ต้องซ่อนใน CSS ด้านล่าง */
(() => {
  const ROOT = "#avR.bqfs,.chf.fs,.chb.fs,.flws.flfs,.flws.lvfs", C = document.body.classList; let was = false;
  const tab = document.createElement("button"); tab.type = "button"; tab.id = "fsTab"; tab.hidden = true; document.body.appendChild(tab);
  const on = () => !!document.querySelector(ROOT);
  function paint() {
    const f = on(); if (f !== was) { C.remove("fsopen"); was = f; } C.toggle("fsx", f); tab.hidden = !f; const o = C.contains("fsopen"), t = o ? "ซ่อนแถบบน" : "แสดงแถบบน";
    if (tab.dataset.o !== String(o)) { tab.dataset.o = String(o); tab.setAttribute("aria-expanded", String(o)); tab.setAttribute("aria-label", t); tab.title = t + (o ? " : เห็นผังเต็มจอ" : " : เหตุการณ์ ช่วงเวลา ตัวเลขสรุป คำอธิบายสี"); } }
  const CH = (d) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  tab.innerHTML = CH("M6 9l6 6 6-6") + '<span class="fstl"><i class="a">แสดงแถบบน</i><i class="b">ซ่อนแถบบน</i></span>'; /* 2 ข้อความซ้อนช่องเดียวกัน กล่องจึงกว้างเท่าเดิมเสมอ */
  /* ความสูงของกรอบผังเปลี่ยน → ผังแผนที่ต้องคำนวณขนาดใหม่ ; ผัง SVG คำนวณเองจาก ResizeObserver (chartprint.js) */
  const after = () => { window.dispatchEvent(new Event("scroll")); setTimeout(() => { if (typeof DVS !== "undefined" && DVS.map && DVS.map.invalidateSize) try { DVS.map.invalidateSize(); } catch (e) { } }, 60); };
  tab.onclick = (e) => { e.stopPropagation(); C.toggle("fsopen"); paint(); after(); };
  const soon = () => { paint(); setTimeout(paint, 0); setTimeout(paint, 120); };
  document.addEventListener("click", soon, true); document.addEventListener("keydown", (e) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") soon(); }, true); addEventListener("popstate", soon);
  if (window.MutationObserver) new MutationObserver(() => { if (C.contains("flfsb") !== was || on() !== was) paint(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  window.fsBar = { open: () => { C.add("fsopen"); paint(); after(); }, close: () => { C.remove("fsopen"); paint(); after(); }, on };
  const H = "body.fsx:not(.fsopen) ", c = document.createElement("style"), all = (a) => a.split("|").map((x) => H + x).join(",");
  c.textContent = `#fsTab{position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:49;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 14px 1px;border:1px solid #CFD8DC;border-top:0;border-radius:0 0 12px 12px;background:#FFD403;color:#00264D;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.18);white-space:nowrap}#fsTab[hidden]{display:none!important}#fsTab:hover{background:#FFE14D}#fsTab:focus-visible{outline:2px solid #0A84FF;outline-offset:1px}
#fsTab svg{flex:none;transition:transform .16s}#fsTab[data-o="true"] svg{transform:rotate(180deg)}#fsTab .fstl{display:inline-grid}#fsTab .fstl i{grid-area:1/1;font-style:normal;text-align:center}#fsTab[data-o="false"] .b,#fsTab[data-o="true"] .a{visibility:hidden}
body.fsx.fsopen{--fst:34px}${ROOT.split(",").map((x) => "body.fsx.fsopen " + x).join(",")}{padding-top:var(--fst)!important}@media (prefers-reduced-motion:reduce){#fsTab svg{transition:none}}
${all(".bqtt>*:not(.czt):not(.bqti):not(.ovb):not(.hasp)|.hasp>*:not(.bqsqp)|.bqapp.nosb .bqtt>.bqti|.bqmn>#bqDs|.bqmn>.hpst|.bqmn>.chfh|.bqmn>.chff|.bqmn>.lvtl|.bqmn>.lvtw|.bqmn>.lvpk|.bqmn>.lvvs|.lvtop:not(.sel)|.lvtop .lvhp|#avLh>*:not(.lnw):not(.avpw):not(:has(svg:not(.ic)))|#avL>*:not(.lnw):not(.avpw)|.avfsc>.avlxb|.avfsc>.avleg|.avfsc>.bqhow|.avfsc>.hpst|.avfsc .avnst>*:not(.avnsr)|.avfsc .avnsr>*:not(.czt)|.flws.flfs>:not(.flowcard)|.flws.flfs #flTb>*:not(.avnsr)|.flws.flfs .flnote|.flws.flfs .hpst|.flws.flfs .flsxh|.chb.fs .chbar>b|.chb.fs .chbar>.chbs")}{display:none!important}
${all(".bqtt|.chb.fs .chbar|.flws.flfs #flTb|.avfsc .avnst")}{justify-content:flex-end;min-height:40px;height:40px;padding:3px 10px;margin:0;border-bottom:0;background:transparent;flex-wrap:nowrap;box-sizing:border-box}
${all(".bqtt .czt|.chbar .czt|#flTb .czt|.avnsr .czt")}{margin-left:auto}${all(".bqtt>.bqti")}{margin-right:auto}body.fsx #avR .bqfx{position:static}body.fsx #avR.bqfs .avnsr{padding-right:0!important}${all(".avfsc .avnsr|.flws.flfs #flTb .avnsr")}{margin-left:auto;padding-right:0!important}
${all(".bqmn")}{padding-top:0}${all(".lvtop.sel")}{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:3;width:max-content;height:auto;min-height:0;max-width:calc(100vw - 24px);box-sizing:border-box;overflow-x:auto;background:var(--card,#fff);border:1px solid #CFD8DC;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.2);padding:6px 10px}
@media (max-width:859px){${all(".nosb .bqrl")}{display:none!important}}
@media (max-width:700px){#fsTab{left:8px;transform:none;padding:0 10px 1px}#fsTab .fstl{display:none}${all(".bqtt|.chb.fs .chbar|.flws.flfs #flTb|.avfsc .avnst")}{padding:3px 6px 3px 48px}${all(".bqapp:not(.nosb) .bqtt>.bqti|.bqtt>.hasp")}{display:none!important}body.fsx .czt:has(.czmn) .bqfxl,body.fsx.fsopen .bqfxl{display:none}}`;
  document.head.appendChild(c); paint();
})();
