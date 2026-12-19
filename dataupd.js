/* เมนู "อัปเดตข้อมูล" (ผู้ใช้สั่ง 10 ธ.ค. 69 "ข้อมูลทุกอย่างเชื่อมโยงกันตลอดเวลากับฐานข้อมูลที่ใส่เพิ่มเข้าไป สามารถกดอัปเดตในแต่ละครั้งแบบแมนนวลได้ในเมนู และมีการอัปเดตออโต้ทุกเช้า")
   window.dataUpd() = หน้าต่าง : ข้อมูลในเว็บสร้างเมื่อใด · อัปเดตอัตโนมัติรอบล่าสุด (DB.autoup จากงานตั้งเวลาเครื่องวิเคราะห์ morning_build.py) · สถานะการเชื่อมโยงแต่ละแหล่ง (linkStrip)
   ปุ่ม อัปเดตตอนนี้ = (1) ตรวจเว็บรุ่นใหม่ (verCheck ใน app.js) (2) ดึงชีตสด + สั่งเครื่องวิเคราะห์ตรวจทุกแหล่ง/สร้างข้อมูลใหม่เมื่อเปิดตัวช่วย (linkUpdate ใน sources.js) (3) แผนงานจากชีต (pxPull ใน planx.js) (4) วาดหน้าใหม่
   ห้ามเขียนชื่อบุคคล / คดี / ลิงก์ ในไฟล์นี้ */
(() => {
  const S = { busy: false, log: [], nv: null };
  const t2 = (iso) => { if (!iso) return "–"; const s = String(iso).replace("T", " "); return `${dTh(s.slice(0, 10))} ${s.slice(11, 16)} น.`; };
  const st = (ok, l, d) => `<li class="du-${ok === 1 ? "ok" : ok === 0 ? "no" : "wait"}"><span>${ok === 1 ? "✓" : ok === 0 ? "!" : "…"}</span><b>${esc(l)}</b>${d ? `<em>${esc(d)}</em>` : ""}</li>`;
  function body() {
    const A = DB.autoup || {}, at = A.at || "07:00", B = (A.bad || []).filter((x) => x[0] === (window.SITE_KEY || "main")), WB = B.some((x) => x[2]);   // ขั้นที่ไม่สำเร็จของเว็บนี้ ; WB = ขั้นสร้างเว็บ
    const rs = !A.bad ? (A.ok === false ? " · ไม่สำเร็จ" : "") : WB ? " · สร้างเว็บไม่สำเร็จ" : B.length ? ` · เว็บอัปเดตแล้ว แต่ ${B.map((x) => x[1]).join(" / ")} ไม่สำเร็จ` : " · สำเร็จ";
    const lk = typeof linkStrip === "function" ? linkStrip("du-lks") : "";
    return `<div class="du-h"><h2>${IC("sync")} อัปเดตข้อมูล</h2><button class="ibx" data-dux="1" title="ปิด" aria-label="ปิด">✕</button></div>
      <div class="du-cards">
        <div class="du-c"><small>ข้อมูลในเว็บสร้างเมื่อ</small><b>${t2(DB.made)}</b></div>
        <div class="du-c"><small>อัปเดตอัตโนมัติ</small><b>ทุกวัน ${esc(at)} น.</b><em>${A.last ? `รอบล่าสุด ${t2(A.last)}${esc(rs)}` : "รอบแรกพรุ่งนี้เช้า"}</em></div>
      </div>
      <button class="du-go" data-dugo="1"${S.busy ? " disabled" : ""}>${IC("sync", 22)}<span>${S.busy ? "กำลังอัปเดต…" : "อัปเดตตอนนี้"}</span></button>
      ${S.log.length ? `<ul class="du-log">${S.log.join("")}</ul>` : ""}
      ${S.nv ? `<button class="du-go du-nv" data-dunv="1">${IC("sync", 20)}<span>โหลดข้อมูลรุ่นใหม่${S.nv.v.at ? ` (เผยแพร่ ${esc(S.nv.v.at)})` : ""}</span></button>` : ""}
      ${cfH()}
      ${lk ? `<div class="du-sec"><b>การเชื่อมโยงแต่ละแหล่ง</b>${lk}</div>` : ""}
      <p class="du-note">${infoI("กดอัปเดตตอนนี้ = ตรวจว่ามีข้อมูลรุ่นใหม่ที่เครื่องวิเคราะห์เผยแพร่แล้วหรือไม่ · ดึงชีตงาน / แผนงานล่าสุด · ถ้าเปิดตัวช่วยบนเครื่องวิเคราะห์อยู่ จะสั่งตรวจทุกแหล่งและสร้างข้อมูลเว็บใหม่ — statement / คำให้การที่เพิ่งใส่เข้าไปต้องผ่านการประมวลผลบนเครื่องวิเคราะห์ก่อน จึงขึ้นเว็บในรอบอัปเดตอัตโนมัติถัดไป (ทุกเช้า) หรือเมื่อสั่งสร้างข้อมูลใหม่")} ข้อมูลใหม่จากเครื่องวิเคราะห์ขึ้นเว็บทุกเช้าเอง</p>`;
  }
  /* รอบอัปเดตรูป / ผังจากชีตแผนงาน (ผู้ใช้สั่ง 14 ธ.ค. 69 "ให้มีการอัพเดทอัตโนมัติ … หรือตั้งเวลาในแอพได้เลย") : ค่าที่เลือกเก็บในแท็บ "ตั้งค่าเว็บ (แก้จากเว็บ)" ของชีต (แถวล่างสุดของแต่ละเรื่อง = ค่าปัจจุบัน)
     เครื่องวิเคราะห์อ่านทุก 30 นาที (sources_sync.plan_tick) แล้วสร้างเว็บใหม่เมื่อรูป / ผังในชีตเปลี่ยน ; ข้อความในชีต (งาน นัดหมาย สถานะ) หน้าเว็บอ่านสดอยู่แล้ว */
  const RB = [["30", "ทุก 30 นาที"], ["60", "ทุก 1 ชั่วโมง"], ["180", "ทุก 3 ชั่วโมง"], ["am", "เฉพาะทุกเช้า"], ["0", "ปิด"]], CF = { st: 0, v: "30", by: "", at: "", last: 1, key: "", req: "", msg: "" };
  const cfTab = () => (DB.plan && (DB.plan.tabs || []).find((t) => /^ตั้งค่าเว็บ/.test(t.name))) || null;
  async function cfPull() { const t = cfTab(); if (!t || typeof pshLoad !== "function") return; if (SHC[t.gid]) SHC[t.gid].at = 0; await pshLoad(t.gid); const R = pshRows(t.gid); R.slice(1).forEach((r) => { if (r[0] === "รอบอัปเดตเว็บ") { CF.v = r[1]; CF.by = r[2]; CF.at = r[3]; } if (r[0] === "ขออัปเดต") CF.req = r[3]; }); CF.last = R.length; CF.key = (R[R.length - 1] || [""])[0]; CF.st = 1; paint(); }
  async function cfPut(k, v) { const t = cfTab(); if (!t) return; if (typeof hubBy === "function" && !hubBy()) { CF.msg = "เลือกชื่อผู้ทำรายการที่หน้าแผนงานก่อน"; return paint(); } CF.msg = "กำลังบันทึก…"; paint(); await cfPull(); const d = new Date(), p2 = (n) => String(n).padStart(2, "0"), iso = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    try { await hubCall("rowAdd", { gid: +t.gid, after: CF.last, key: CF.key, values: [k, v, (typeof hubBy === "function" && hubBy()) || "", `${dtD(iso)} ${p2(d.getHours())}:${p2(d.getMinutes())}`, d.toISOString()] }); CF.msg = k === "ขออัปเดต" ? "ส่งคำขอแล้ว เครื่องวิเคราะห์จะสร้างเว็บใหม่ในรอบถัดไป (ไม่เกิน 30 นาที)" : "บันทึกแล้ว"; await cfPull(); } catch (e) { CF.msg = "บันทึกไม่ได้: " + e.message; } paint(); }
  const cfH = () => (cfTab() ? `<div class="du-sec"><b>รูปบุคคลและผังจากชีตแผนงาน</b><div class="du-rb" role="radiogroup" aria-label="รอบอัปเดต">${RB.map(([v, l]) => `<button type="button" role="radio" aria-checked="${CF.v === v}" class="${CF.v === v ? "on" : ""}" data-durb="${v}">${l}</button>`).join("")}</div><p class="du-note" style="margin-top:8px">${CF.v === "0" ? "ปิดการอัปเดตอัตโนมัติจากชีต" : `ชีตเปลี่ยน = เว็บสร้างใหม่เอง ${(RB.find((x) => x[0] === CF.v) || RB[0])[1]}`} · นัดหมาย สถานะ และงานในชีตขึ้นเว็บทันทีที่เปิดหน้า ${infoI("เครื่องวิเคราะห์ต้องเปิดและเข้าระบบ Windows อยู่ · ตรวจชีตตามรอบที่เลือก สร้างเว็บใหม่เฉพาะเมื่อรูปหรือแท็บข้อมูลทำผังเปลี่ยน · วางรูปในแถวของบุคคลนั้น ระบบจับคู่จากแถวที่วาง · เว็บที่เปิดค้างไว้จะมีปุ่มอัปเดตสีเหลืองขึ้นเอง")}</p><button type="button" class="chip" data-durq="1">${IC("sync", 15)} ขอสร้างเว็บใหม่รอบถัดไป</button>${CF.msg ? `<p class="du-note" role="status">${esc(CF.msg)}</p>` : CF.by ? `<p class="du-note">ตั้งโดย ${esc(CF.by)} ${esc(CF.at)}</p>` : ""}</div>` : DB.plan && DB.plan.sheet && DB.plan.sheet.id ? `<div class="du-sec"><b>รูปบุคคลและผังจากชีตแผนงาน</b><p class="du-note" style="margin-top:4px">ตรวจชีตทุก 30 นาที รูปหรือแท็บข้อมูลทำผังเปลี่ยน = เว็บสร้างใหม่เอง · นัดหมาย สถานะ และงานในชีตขึ้นเว็บทันทีที่เปิดหน้า ${infoI("เครื่องวิเคราะห์ต้องเปิดและเข้าระบบ Windows อยู่ · วางรูปในแถวของบุคคลนั้น ระบบจับคู่จากแถวที่วาง · เว็บที่เปิดค้างไว้จะมีปุ่มอัปเดตสีเหลืองขึ้นเอง")}</p></div>` : "");
  const paint = () => { const b = document.getElementById("modalBox"); if (b && b.classList.contains("dupm")) { b.innerHTML = body(); } };
  async function run() {
    if (S.busy) return; S.busy = true; S.log = []; S.nv = null; paint();
    const add = (ok, l, d) => { S.log.push(st(ok, l, d)); paint(); };
    try { const r = window.verCheck ? await verCheck() : null; if (r) { S.nv = r; add(1, "มีข้อมูลรุ่นใหม่", "กดปุ่มด้านล่างเพื่อโหลด"); } else add(1, "ข้อมูลในเว็บเป็นรุ่นล่าสุดแล้ว"); } catch (e) { add(0, "ตรวจรุ่นใหม่ไม่ได้", e.message); }
    try { if (typeof linkUpdate === "function") { const L = (await linkUpdate() || []).filter((x) => !/ยังไม่ได้ตั้งค่าชีต/.test(x)).map((x) => window.SITE_KEY ? x.replace(/ตรวจรอบถัดไป \(ทุก 30 นาที\)/, "สร้างข้อมูลรอบถัดไป (ทุกเช้า)") : x);
        const bad = L.some((x) => /ไม่ได้:|ผิดพลาด/.test(x)); add(bad ? 0 : 1, bad ? "ดึงบางแหล่งไม่ได้" : "ดึงชีตและแหล่งข้อมูลล่าสุด", L.join(" · ")); } } catch (e) { add(0, "ดึงชีตไม่ได้", e.message); }
    try { if (window.pxPull && DB.plan) { await pxPull(true); add(1, "ดึงแผนงานจากชีตแล้ว"); } } catch (e) { add(0, "ดึงแผนงานไม่ได้", e.message); }
    S.busy = false; try { if (typeof render === "function") render(); } catch (e) { }
    if (!document.getElementById("modal").hidden) paint(); else dataUpd();
  }
  window.dataUpd = () => {
    CF.msg = ""; openModal(body(), "dupm"); if (cfTab()) cfPull().catch(() => {});
    const b = document.getElementById("modalBox");
    b.onclick = (e) => { const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.dux) closeModal(); else if (t.dataset.durb != null) { if (t.dataset.durb !== CF.v) cfPut("รอบอัปเดตเว็บ", t.dataset.durb); } else if (t.dataset.durq) cfPut("ขออัปเดต", "1"); else if (t.dataset.dugo) run(); else if (t.dataset.dunv && S.nv) S.nv.go(); };
  };
  const css = `.du-rb{display:flex;flex-wrap:wrap;gap:6px}.du-rb button{min-height:40px;padding:8px 14px;border-radius:10px;border:1.5px solid var(--line,#D5DCE4);background:var(--card,#fff);color:inherit;font:inherit;font-size:.92rem;cursor:pointer}.du-rb button.on{background:#00264D;color:#fff;border-color:#00264D;font-weight:700}.dupm{max-width:560px}.du-h{display:flex;align-items:center;justify-content:space-between;gap:8px}.du-h h2{margin:0;display:flex;gap:8px;align-items:center}
.du-cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.du-c{background:var(--soft,#F2F5F9);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}.du-c small{color:var(--muted,#607D8B)}.du-c b{font-size:1.05rem}.du-c em{font-style:normal;font-size:.8rem;color:var(--muted,#607D8B)}
.du-go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:52px;border:0;border-radius:14px;background:#FFD403;color:#00264D;font:inherit;font-size:1.08rem;font-weight:700;cursor:pointer}.du-go:disabled{opacity:.6;cursor:wait}.du-go:disabled svg{animation:duspin 1s linear infinite}.du-nv{background:#00264D;color:#fff;margin-top:10px}
@keyframes duspin{to{transform:rotate(360deg)}}.du-log{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}.du-log li{display:grid;grid-template-columns:22px 1fr;gap:2px 8px;align-items:start;font-size:.92rem}.du-log li>span{grid-row:span 2;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:.8rem}.du-ok>span{background:#E3F4E8;color:#1B7A3E}.du-no>span{background:#FDE7E7;color:#C62828}.du-wait>span{background:#EEF1F5}.du-log em{font-style:normal;font-size:.8rem;color:var(--muted,#607D8B);grid-column:2}
.du-sec{margin-top:16px}.du-sec>b{display:block;margin-bottom:6px}.du-note{margin:14px 0 0;font-size:.86rem;color:var(--muted,#607D8B)}@media(max-width:520px){.du-cards{grid-template-columns:1fr}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

  /* หน้าแรก : บอกข้อมูลปัจจุบัน และตรวจข้อมูลรุ่นใหม่ให้เองทุกครั้งที่เปิดหน้า (ผู้ใช้สั่ง 15 ธ.ค. 69 "ในหน้าแรก ให้โหลดข้อมูลและในหน้าเว็บแอพขึ้นอัพเดทข้อมูลปัจจุบันทุกครั้ง") ; เพิ่งเปิดเว็บ = โหลดรุ่นใหม่ให้เลย ใช้งานอยู่ = ขึ้นปุ่มให้กด */
  const HN = { at: 0, st: 0, t: "", nv: null, e: "" }, onH = () => typeof perOn === "function" && perOn() && typeof TAB !== "undefined" && TAB === "home";
  const lastN = () => (window.qaSet ? qaSet.dTh(qaSet.lastNews(DB)) : "");
  const stripH = () => (HN.st === 1 ? '<span class="hn-sp"></span> กำลังโหลดข้อมูลปัจจุบัน…' : `<b>ข้อมูลปัจจุบัน</b> ณ ${esc(dTh(DB.made) + " " + String(DB.made).slice(11))} น.${lastN() ? ` · ข่าวถึง ${esc(lastN())}` : ""}${HN.t ? ` · อ่านชีตแผนงาน ${HN.t} น.` : ""}${HN.e ? ` · ${esc(HN.e)}` : ""}`) + (HN.nv ? ` <button type="button" class="btn sm" data-hnv="1">${IC("sync", 14)} มีข้อมูลใหม่ กดโหลด</button>` : HN.st === 1 ? "" : ` <button type="button" class="ibx" data-hnr="1" title="โหลดข้อมูลปัจจุบันอีกครั้ง" aria-label="โหลดข้อมูลปัจจุบันอีกครั้ง">${IC("sync", 15)}</button>`);
  function strip() { if (!onH()) return; const m = document.getElementById("main"); if (!m) return; let s = document.getElementById("hnow"); if (!s) { s = document.createElement("div"); s.id = "hnow"; s.setAttribute("role", "status"); m.prepend(s); s.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.hnv && HN.nv) HN.nv.go(); else if (b.dataset.hnr) pull(true); }; } s.className = "hnow" + (HN.st === 1 ? " s1" : HN.nv ? " s3" : ""); s.innerHTML = stripH(); }
  async function pull(force) {
    if (HN.st === 1 || (!force && Date.now() - HN.at < 60000)) return; HN.st = 1; HN.at = Date.now(); HN.e = ""; strip();
    try { HN.nv = window.verCheck ? await verCheck() : null; if (HN.nv && HN.nv.v && performance.now() < 120000 && document.getElementById("modal").hidden && onH() && sessionStorage.getItem("cib_hnv") !== HN.nv.v.v) { sessionStorage.setItem("cib_hnv", HN.nv.v.v); return HN.nv.go(); } } catch (e) { }
    try { if (window.pxPull && DB.plan) { await pxPull(true); HN.t = new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }); } } catch (e) { HN.e = "อ่านชีตสดไม่ได้"; }
    HN.st = 2; HN.at = Date.now(); strip();
  }
  const r0 = window.render; if (typeof r0 === "function") window.render = function () { const r = r0.apply(this, arguments); try { if (onH()) { strip(); pull(); } } catch (e) { } return r; };
  const cs2 = document.createElement("style"); cs2.textContent = `.hnow{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 12px;padding:7px 14px;border-radius:10px;background:#E8F3EC;color:#14532D;font-size:.95rem}.hnow.s1,.hnow.s3{background:#FFF6D0;color:#5D4300}.hn-sp{width:14px;height:14px;border-radius:50%;border:2px solid #C9A400;border-right-color:transparent;animation:duspin .8s linear infinite}`; document.head.appendChild(cs2);
})();
