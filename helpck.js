/* รายการที่ลงเป็นเงินช่วยเหลือไว้ก่อน ต้องตรวจสอบจากคำให้การ (ผู้ใช้สั่ง 21 ธ.ค. 69) : ทะเบียน DB.use.help → ยอด / เหตุที่ลงไว้ / ต้องถามใคร (กดชื่อ = ร่างคำให้การของคนนั้น คำถามเรื่องนี้ใส่ให้แล้วจาก qaset.js) / งานในแผน (รหัสหลักฐาน HP-)
   ชื่อบุคคลและเรื่องมาจากข้อมูลเท่านั้น ; hcBtn() ปุ่มในแถบหัวผัง ; hcOpen() หน้าต่าง */
(function () {
  "use strict";
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), H = () => (DB.use && DB.use.help) || null;
  const CO = /^(บจ|บมจ|บริษัท|หจก|หสม|ห้าง|มูลนิธิ|โรง|ระดม|ถอนเงินสด|ผู้รับที่ไม่|[A-Z0-9 .,&'()-]+$)/;
  function groups() {
    if (!H() || !window.qaSet || !qaSet.hlpRows) return []; const M = new Map();
    qaSet.hlpRows(DB).forEach((r) => { if (r.h.st !== "may") return; let g = M.get(r.h); if (!g) M.set(r.h, (g = { h: r.h, c: qaSet.hlpCase(DB, r.h).label, v: 0, n: 0, a: r.iso, b: r.iso, to: new Set(), who: new Map() })); g.v += r.v; g.n++; g.b = r.iso; g.to.add(r.t.nm); [r.f.nm, r.t.nm, ...(r.h.ask || []).map((x) => x[0])].forEach((n) => { if (n && !CO.test(n)) { const k = qaSet.core(n); if (k && !g.who.has(k)) g.who.set(k, n); } }); });
    const o = (H().cases || []).map((c) => c.label); return [...M.values()].sort((x, y) => o.indexOf(x.c) - o.indexOf(y.c) || y.v - x.v);
  }
  const tasks = () => ((DB.plan && DB.plan.plan && DB.plan.plan.tasks) || []).filter((t) => /(^|\W)HP-\d/.test(t.ev || ""));
  window.hcBtn = () => { const n = groups().length; return n ? `<button type="button" class="chip sm hcb" data-hco title="ลงเป็นเงินช่วยเหลือไว้ก่อน ต้องตรวจสอบจากคำให้การ">${IC("flag", 14)} ต้องตรวจสอบ ${fmt0(n)}</button>` : ""; };
  window.hcOpen = () => {
    const G = groups(), T = tasks(), sum = G.reduce((s, g) => s + g.v, 0), d = (g) => { const a = qaSet.dTh(g.a.slice(0, 10)), b = qaSet.dTh(g.b.slice(0, 10)); return a === b ? a : `${a} – ${b}`; }; let last = "";
    openModal(`<div class="hck"><div class="nvfh"><h3 style="flex:1;margin:0">เงินช่วยเหลือที่ต้องตรวจสอบ</h3><button class="ibx" data-close title="ปิด">✕</button></div>
      <p class="hckn"><b>${E(H().chk || "ต้องตรวจสอบ")}</b> · ${fmt0(G.length)} รายการ รวมทุกทอด ${fmt(sum)} บาท · กดชื่อ = ร่างคำให้การที่ใส่คำถามเรื่องนี้แล้ว</p>
      ${T.length ? `<p class="hckt">งานพิสูจน์ ${T.map((t) => `<button type="button" class="chip sm" data-hct="${E(t.id)}" title="${E(t.task)}">${E(t.id)} · ${E(t.status)}</button>`).join(" ")}</p>` : ""}
      <div class="hckl">${G.map((g) => { const hd = g.c !== last ? `<h4>${E(g.c)} <b>${fmt(G.filter((x) => x.c === g.c).reduce((s, x) => s + x.v, 0))}</b></h4>` : ""; last = g.c; const to = [...g.to]; return `${hd}<div class="hckr"><div class="m"><b>${E(g.h.sub)}</b><span>${E(to.slice(0, 2).join(" · "))}${to.length > 2 ? ` และอีก ${to.length - 2} ราย` : ""}</span><small>${E(g.h.note)}</small></div><div class="v"><b>${fmt(g.v)}</b><small>${fmt0(g.n)} ครั้ง · ${E(d(g))}</small></div><div class="w"><small>ต้องถาม</small>${[...g.who.values()].map((n) => `<button type="button" class="chip sm" data-hcq="${E(n)}">${E(n.replace(/\s*\(.*$/, ""))}</button>`).join("")}</div></div>`; }).join("")}</div></div>`, "wide");
    $("#modalBox").onclick = (e) => { const b = (s) => e.target.closest(s); let x; if (b("[data-close]")) return closeModal(); if ((x = b("[data-hct]"))) { const id = x.dataset.hct; closeModal(); return pldOpen(id); } if ((x = b("[data-hcq]"))) { const n = x.dataset.hcq, k = qaSet.core(n), p = ((DB.rel && DB.rel.people) || []).find((q) => qaSet.core(q.name) === k); closeModal(); if (window.dxNew) dxNew({ n: p ? p.name : n }); } };
  };
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-hco]")) { e.preventDefault(); hcOpen(); } });
})();
