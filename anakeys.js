/* หน้าวิเคราะห์เส้นเงิน : ใช้งานแบบโปรแกรมทั่วไป (เว็บที่เปิด per ; ผู้ใช้สั่ง 15 ธ.ค. 69)
   กดกล่อง = เลือก + ไฮไลต์ (แผงข้อมูลบัญชี) · Ctrl / Shift + กด = เลือกหลายกล่อง · กดที่ว่างในผัง = ยกเลิก · Esc = ยกเลิก
   คีย์ลัด : Ctrl+F ค้นหา / เลือกบัญชี · Ctrl+Enter วิเคราะห์ความเชื่อมโยง · B เทียบ 2 ฝั่ง A ⇄ B · Ctrl+Z ย้อนกลับ · F เต็มจอ · + − 0 ซูม · ? รายการคีย์ลัด
   ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
(function () {
  "use strict";
  const ok = () => typeof perOn === "function" && perOn() && typeof TAB !== "undefined" && TAB === "ana";
  const modal = () => { const m = document.getElementById("modal"); return !!(m && !m.hidden && m.innerHTML); };
  const typing = (e) => { const t = e.target; return !!(t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)); };
  const vis = (s) => [...document.querySelectorAll(s)].find((b) => b.getClientRects().length && !b.disabled && !b.classList.contains("dis"));
  const KEYS = [["คลิกกล่อง", "เลือกกล่อง + เปิดข้อมูลบัญชี (ไฮไลต์ในผัง)"], ["Ctrl / Shift + คลิก", "เลือกหลายกล่อง (คลิกซ้ำ = เอาออก)"], ["คลิกที่ว่างในผัง", "ยกเลิกการเลือก"], ["Esc", "ยกเลิกการเลือก / ปิดแผง"],
    ["Ctrl + F", "ค้นหา / เลือกบัญชี (ค้นได้ทั้งชื่อไทย อังกฤษ เลขบัญชี)"], ["Ctrl + Enter", "วิเคราะห์ความเชื่อมโยงของกล่องที่เลือก"], ["B", "เทียบ 2 ฝั่ง A ⇄ B (ที่เลือก = ฝั่ง A)"], ["Ctrl + Z", "ย้อนกลับตัวกรองก่อนหน้า"],
    ["คลิกขวาที่กล่อง", "เมนูคำสั่ง : ข้อมูลบัญชี · ดูเฉพาะบัญชีนี้ · ความสัมพันธ์ · เทียบ 2 ฝั่ง · หน้าบุคคล · หน้าบัญชี · ขอ statement"], ["F", "เต็มจอ / ออกจากเต็มจอ"], ["+  −  0", "ซูมเข้า / ซูมออก / พอดีจอ"], ["?", "รายการคีย์ลัดนี้"]];
  function help() { openModal(`<div class="akh"><h3>คีย์ลัดหน้าวิเคราะห์เส้นเงิน</h3><table class="akt">${KEYS.map(([k, v]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(v)}</td></tr>`).join("")}</table><div class="akf"><button type="button" class="btn" data-akx="1">ปิด</button></div></div>`);
    const b = document.getElementById("modalBox"); b.onclick = (e) => { if (e.target.closest("[data-akx]")) closeModal(); }; }
  window.anaKeys = help;
  document.addEventListener("keydown", (e) => {
    if (!ok() || modal() || typing(e)) return; const k = e.key, c = e.ctrlKey || e.metaKey; let b;
    if (c && (k === "f" || k === "F")) { e.preventDefault(); return typeof laPick === "function" && laPick("acc"); }
    if (c && k === "Enter") { e.preventDefault(); if (typeof LA === "undefined" || LA.sel.size < 2) return toast("เลือกตั้งแต่ 2 กล่องก่อน (Ctrl + คลิก)"); return window.apKey && apKey.run("netw"); }
    if (c && (k === "z" || k === "Z")) { if (typeof FHIST === "undefined" || !FHIST.length) return; e.preventDefault(); b = vis("[data-fb]") || document.getElementById("flBack"); if (b) b.click(); return; }
    if (c || e.altKey) return;
    if (k === "?") { e.preventDefault(); return help(); }
    if (k === "b" || k === "B") { if (typeof LA === "undefined" || !LA.sel.size || !window.abFromSel) return toast("เลือกบัญชีฝั่ง A ก่อน (คลิกกล่อง หรือ Ctrl + F)"); e.preventDefault(); return abFromSel(); }
    if (k === "f" || k === "F") { b = vis("[data-czfs]"); if (b) { e.preventDefault(); b.click(); } return; }
    if (k === "+" || k === "=") { b = vis('[data-cz="in"]'); if (b) { e.preventDefault(); b.click(); } return; }
    if (k === "-" || k === "_") { b = vis('[data-cz="out"]'); if (b) { e.preventDefault(); b.click(); } return; }
    if (k === "0") { b = vis('[data-cz="f"]'); if (b) { e.preventDefault(); b.click(); } return; }
  });
  /* กดที่ว่างในผัง = ยกเลิกการเลือก (ไม่ใช่กล่อง เส้น ป้าย หรือปุ่ม) */
  document.addEventListener("click", (e) => {
    if (!ok() || e.button || e.ctrlKey || e.metaKey || e.shiftKey || modal()) return; const t = e.target; if (!t.closest) return;
    const sv = t.closest("#main svg"); if (!sv || sv.classList.contains("ic") || t.closest("#acPan,#apTray,#laPn,.lapn")) return;
    const bare = t === sv || (t.parentNode === sv && t.tagName.toLowerCase() === "rect" && ![...t.attributes].some((a) => /^data-/.test(a.name)));
    if (!bare || !window.apKey || !apKey.has()) return; apKey.clear();
  });
  /* คลิกขวาที่กล่องบัญชี = เมนูคำสั่ง (ผู้ใช้สั่ง 15 ธ.ค. 69 "ไม่ต้องมีปุ่มกดเยอะแยะ … คลิกขวาที่กล่องเพื่อกดวิเคราะห์ … ดูข้อมูล … สโคปเงินเข้าออกบัญชีเดียว … เลือกหลายบัญชีแล้วคลิกขวาดูความสัมพันธ์ … ขอบัญชีใหม่ … หน้าบุคคล … หน้าบัญชี") */
  const dg = (v) => String(v || "").replace(/\D/g, ""), REL = [["dir", "เชื่อมโยงโดยตรง (โอนถึงกันตรง)"], ["com", "คู่โอนร่วม (บัญชีที่ทำรายการกับทั้งสอง)"], ["path", "เส้นทางผ่านบัญชีอื่น"], ["netw", "เครือข่ายเชื่อมต่อ (ทุกบัญชีบนทางเชื่อม)"]];
  let CMR = null;
  const cmOff = () => { const m = document.getElementById("akCm"); if (m) m.remove(); CMR = null; };
  function cmOpen(r, x, y, el) {
    cmOff(); CMR = { r, el }; const A = r.L || [], st = A.filter((o) => o.ai >= 0), no = A.filter((o) => o.ai < 0 && dg(o.acc).length >= 9), inSel = window.apKey && apKey.sel(r), n = typeof LA !== "undefined" ? LA.sel.size : 0, n2 = inSel ? n : n + 1;
    const it = (k, ic, t, dis, sub) => `<button type="button" data-akc="${k}"${dis ? " disabled" : ""}>${ic ? `<i>${ic}</i>` : "<i></i>"}<span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`, sep = '<hr>';
    let h = `<div class="akch"><b>${esc(r.nm || "")}</b><small>${A.length > 1 ? `${A.length} บัญชี` : esc(A[0] ? `${A[0].bank || ""} ${A[0].acc || ""}` : "")}${st.length ? "" : " · ยังไม่มี statement"}</small></div>`;
    h += it("info", "ⓘ", "ข้อมูลบัญชี · เงินเข้า-ออก") + it("one", "◎", A.length > 1 ? "ดูเงินเข้า-ออกเฉพาะคนนี้ (ทุกบัญชี)" : "ดูเงินเข้า-ออกเฉพาะบัญชีนี้") + it("sel", inSel ? "−" : "+", inSel ? "เอาออกจากที่เลือก" : "เพิ่มเข้าที่เลือก", false, "Ctrl + คลิก");
    h += sep + `<div class="akcs">ความสัมพันธ์${n2 >= 2 ? ` · ที่เลือก ${n2} รายการ` : " — เลือกอีกอย่างน้อย 1 กล่อง (Ctrl + คลิก)"}</div>` + REL.map(([k, t]) => it("r:" + k, "⇢", t, n2 < 2)).join("") + it("ab", "⇄", "เทียบ 2 ฝั่ง A ⇄ B", false, "ที่เลือก + กล่องนี้ = ฝั่ง A แล้วเลือกฝั่ง B");
    h += sep + (window.ppOpen ? it("ppl", "👤︎", "หน้าบุคคล") : "") + it("acc", "▤", "หน้าบัญชี (ทะเบียน / สถานะขอ statement)") + (no.length && window.stmReq ? it("req", "＋", `ขอ statement ${no.length > 1 ? `${no.length} บัญชีที่ยังไม่มี` : "บัญชีนี้"}`) : "");
    const m = document.createElement("div"); m.id = "akCm"; m.setAttribute("role", "menu"); m.innerHTML = h; document.body.appendChild(m);
    const W = m.offsetWidth, H = m.offsetHeight; m.style.left = Math.max(6, Math.min(x, innerWidth - W - 6)) + "px"; m.style.top = Math.max(6, Math.min(y, innerHeight - H - 6)) + "px";
    m.addEventListener("click", cmDo); const f = m.querySelector("button:not([disabled])"); if (f) f.focus({ preventScroll: true });
  }
  function selAdd(r) { if (window.apKey && !apKey.sel(r)) apKey.tog(r); }
  function cmDo(e) {
    const b = e.target.closest("[data-akc]"); if (!b || b.disabled || !CMR) return; const k = b.dataset.akc, { r, el } = CMR; cmOff();
    if (k === "info") return apKey.open(r, el);
    if (k === "sel") return apKey.tog(r);
    if (k === "one") { if (typeof LA === "undefined" || typeof laView !== "function") return; LA.sel.clear(); apKey.tog(r); return laView("one"); }
    if (k.startsWith("r:")) { selAdd(r); return apKey.run(k.slice(2)); }
    if (k === "ab") { selAdd(r); return window.abFromSel && abFromSel(); }
    if (k === "ppl") return window.ppOpen && ppOpen({ nm: r.nm });
    if (k === "acc") { const A = (r.L || []).map((o) => dg(o.acc).replace(/^0+/, "")).filter(Boolean); let row = null; try { row = accRows().rows.find((x) => A.includes(dg(x.acc).replace(/^0+/, ""))); } catch (z) { }
      if (!row) return toast("บัญชีนี้ยังไม่อยู่ในตารางบัญชี"); go("acct"); return setTimeout(() => accDetail(row.k), 120); }
    if (k === "req") { (r.L || []).filter((o) => o.ai < 0 && dg(o.acc).length >= 9).forEach((o) => stmReq.toggle(`${o.acc}|${o.bank || ""}|${o.name || r.nm || ""}`, null)); }
  }
  document.addEventListener("contextmenu", (e) => {
    if (!ok() || modal() || !window.apKey) return; const t = e.target; if (!t.closest || !t.closest("#main svg") || t.closest(".ic")) return;
    const b = apKey.at(t, e.clientX, e.clientY); if (!b || !b.r) return; e.preventDefault(); e.stopPropagation(); cmOpen(b.r, e.clientX, e.clientY, b.el);
  }, true);
  ["mousedown", "wheel", "scroll", "resize"].forEach((ev) => addEventListener(ev, (e) => { const m = document.getElementById("akCm"); if (m && !(e.target && e.target.closest && e.target.closest("#akCm"))) cmOff(); }, true));
  document.addEventListener("keydown", (e) => { const m = document.getElementById("akCm"); if (!m) return; if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); cmOff(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const L = [...m.querySelectorAll("button:not([disabled])")], i = L.indexOf(document.activeElement); const n = L[(i + (e.key === "ArrowDown" ? 1 : -1) + L.length) % L.length]; if (n) n.focus(); } }, true);
  /* แถบตั้งค่าซ้ายที่หุบอยู่ : ชี้ที่แถบไอคอน = กางออกทับผังชั่วคราว (ผังไม่ขยับ) ; เมาส์ออก = หุบเอง ; กดปุ่มแถบตั้งค่า = ค้างไว้ (ผู้ใช้สั่ง 15 ธ.ค. 69) */
  const hov = () => !(window.matchMedia && matchMedia("(hover: none)").matches);
  let PK = 0, PT = 0;
  function pkApply() { const w = document.querySelector("#main .bqw.nosb"); document.querySelectorAll("#main .bqw.peek").forEach((x) => { if (x !== w || !PK) x.classList.remove("peek"); }); if (!w || !PK) return;
    const rl = w.querySelector(".bqrl"), sd = w.querySelector(".bqsd"); if (!rl || !sd || !rl.getClientRects().length) return; const W = w.getBoundingClientRect(), R = rl.getBoundingClientRect();
    w.classList.add("peek"); sd.style.left = R.right - W.left + "px"; sd.style.top = R.top - W.top + "px"; sd.style.height = Math.max(240, Math.min(R.height, innerHeight - Math.max(R.top, 60) - 12)) + "px"; }
  document.addEventListener("mouseover", (e) => { if (!hov() || !e.target.closest) return; const z = e.target.closest("#main .bqw.nosb .bqrl, #main .bqw.peek .bqsd"); if (z) { clearTimeout(PT); if (!PK) PT = setTimeout(() => { PK = 1; pkApply(); }, 140); return; }
    if (PK || PT) { clearTimeout(PT); PT = setTimeout(() => { PK = 0; PT = 0; pkApply(); }, 380); } });
  new MutationObserver(() => { if (PK) requestAnimationFrame(pkApply); }).observe(document.getElementById("main") || document.body, { childList: true, subtree: true });
  const s = document.createElement("style"); s.textContent = ".akh h3{margin:0 0 10px}.akt{width:100%;border-collapse:collapse}.akt td{padding:7px 8px;border-bottom:1px solid var(--line,#E3E8F0);font-size:14px}.akt td:first-child{white-space:nowrap;width:1%}.akt kbd{display:inline-block;border:1px solid var(--line,#CBD3E0);border-bottom-width:2px;border-radius:6px;padding:2px 8px;font:600 12.5px/1.4 inherit;background:var(--soft,#F5F7FB)}.akf{display:flex;justify-content:flex-end;margin-top:12px}#akCm{position:fixed;z-index:75;min-width:250px;max-width:330px;background:rgba(255,255,255,.96);backdrop-filter:saturate(1.6) blur(18px);-webkit-backdrop-filter:saturate(1.6) blur(18px);border:1px solid rgba(0,0,0,.12);border-radius:12px;box-shadow:0 14px 40px rgba(0,20,50,.22);padding:5px;font-size:13.5px}:root[data-theme=dark] #akCm{background:rgba(40,44,52,.96);color:#EEF}#akCm .akch{padding:6px 10px 7px;border-bottom:1px solid rgba(0,0,0,.08);margin-bottom:3px}#akCm .akch b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#akCm .akch small,#akCm .akcs{color:#6E6E73;font-size:11.5px}#akCm .akcs{padding:4px 10px 2px}#akCm hr{border:0;border-top:1px solid rgba(0,0,0,.08);margin:4px 2px}#akCm button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;text-align:left;padding:6px 10px;border-radius:7px;font:inherit;color:inherit;cursor:pointer}#akCm button i{width:16px;text-align:center;font-style:normal;color:#0A6CFF;flex:none}#akCm button span{display:flex;flex-direction:column;min-width:0}#akCm button small{color:#8A8A90;font-size:11px}#akCm button:hover:not(:disabled),#akCm button:focus:not(:disabled){background:#0A6CFF;color:#fff;outline:0}#akCm button:hover:not(:disabled) i,#akCm button:focus:not(:disabled) i,#akCm button:hover small,#akCm button:focus small{color:#fff}#akCm button:disabled{opacity:.42;cursor:default}.bqw.nosb.peek{position:relative}.bqw.nosb.peek .bqsd{display:block!important;position:absolute;z-index:40;width:292px;overflow-y:auto;border-radius:0 12px 12px 0;box-shadow:10px 8px 30px rgba(0,20,50,.2);animation:akpk .14s ease-out}@keyframes akpk{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}.lvtw{position:relative;height:32px;margin:2px 0 8px;z-index:26}.lvts{height:32px;display:flex;align-items:center;gap:8px;padding:0 12px;border:1px solid var(--ln,#E3E8F0);border-radius:10px;background:var(--sd,#F7F9FC);font-size:13px;white-space:nowrap;overflow:hidden;cursor:default}.lvts .lvtsi{display:flex;color:#0A6CFF}.lvts b{font-weight:700}.lvts .lvtse{color:var(--mut,#6E6E73);overflow:hidden;text-overflow:ellipsis;min-width:0}.lvts small{margin-left:auto;color:var(--mut,#8A8A90);font-size:11.5px;flex:none}.lvtw>.lvtl{position:absolute;left:0;right:0;top:0;background:var(--card,#fff);border:1px solid var(--ln,#E3E8F0);border-radius:12px;box-shadow:0 14px 34px rgba(0,20,50,.2);padding:8px 10px;opacity:0;visibility:hidden;transform:translateY(-4px);transition:opacity .15s .28s,transform .15s .28s,visibility 0s .43s}.lvtw:hover>.lvtl,.lvtw:focus-within>.lvtl,.lvtw.on>.lvtl{opacity:1;visibility:visible;transform:none;transition:opacity .15s .1s,transform .15s .1s,visibility 0s .1s}"; document.head.appendChild(s);
})();
