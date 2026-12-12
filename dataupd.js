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
      ${lk ? `<div class="du-sec"><b>การเชื่อมโยงแต่ละแหล่ง</b>${lk}</div>` : ""}
      <p class="du-note">${infoI("กดอัปเดตตอนนี้ = ตรวจว่ามีข้อมูลรุ่นใหม่ที่เครื่องวิเคราะห์เผยแพร่แล้วหรือไม่ · ดึงชีตงาน / แผนงานล่าสุด · ถ้าเปิดตัวช่วยบนเครื่องวิเคราะห์อยู่ จะสั่งตรวจทุกแหล่งและสร้างข้อมูลเว็บใหม่ — statement / คำให้การที่เพิ่งใส่เข้าไปต้องผ่านการประมวลผลบนเครื่องวิเคราะห์ก่อน จึงขึ้นเว็บในรอบอัปเดตอัตโนมัติถัดไป (ทุกเช้า) หรือเมื่อสั่งสร้างข้อมูลใหม่")} ข้อมูลใหม่จากเครื่องวิเคราะห์ขึ้นเว็บทุกเช้าเอง</p>`;
  }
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
    openModal(body(), "dupm");
    const b = document.getElementById("modalBox");
    b.onclick = (e) => { const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.dux) closeModal(); else if (t.dataset.dugo) run(); else if (t.dataset.dunv && S.nv) S.nv.go(); };
  };
  const css = `.dupm{max-width:560px}.du-h{display:flex;align-items:center;justify-content:space-between;gap:8px}.du-h h2{margin:0;display:flex;gap:8px;align-items:center}
.du-cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.du-c{background:var(--soft,#F2F5F9);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}.du-c small{color:var(--muted,#607D8B)}.du-c b{font-size:1.05rem}.du-c em{font-style:normal;font-size:.8rem;color:var(--muted,#607D8B)}
.du-go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:52px;border:0;border-radius:14px;background:#FFD403;color:#00264D;font:inherit;font-size:1.08rem;font-weight:700;cursor:pointer}.du-go:disabled{opacity:.6;cursor:wait}.du-go:disabled svg{animation:duspin 1s linear infinite}.du-nv{background:#00264D;color:#fff;margin-top:10px}
@keyframes duspin{to{transform:rotate(360deg)}}.du-log{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}.du-log li{display:grid;grid-template-columns:22px 1fr;gap:2px 8px;align-items:start;font-size:.92rem}.du-log li>span{grid-row:span 2;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:.8rem}.du-ok>span{background:#E3F4E8;color:#1B7A3E}.du-no>span{background:#FDE7E7;color:#C62828}.du-wait>span{background:#EEF1F5}.du-log em{font-style:normal;font-size:.8rem;color:var(--muted,#607D8B);grid-column:2}
.du-sec{margin-top:16px}.du-sec>b{display:block;margin-bottom:6px}.du-note{margin:14px 0 0;font-size:.86rem;color:var(--muted,#607D8B)}@media(max-width:520px){.du-cards{grid-template-columns:1fr}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
