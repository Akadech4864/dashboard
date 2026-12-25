/* หน้าแรกแบบสรุปหน้าเดียว (ผู้ใช้สั่ง 20 ธ.ค. 69) — ใช้กับเว็บที่ไม่มีชุดทางการ (DB.formal) และเปิด perOn()
   กล่องแจ้งเตือน (กดอ่านแล้ว = ซ่อน เก็บในเครื่อง) · ความคืบหน้างาน + ไทม์ไลน์งาน · ลำดับเรื่องย่อ · ผังบุคคลย่อ · ทางลัดเมนู
   ไม่มีกราฟตัวเลขการเงิน ; ทุกกล่องกดไปเมนูที่เกี่ยวข้อง */
(function () {
  const E = (s) => esc(String(s == null ? "" : s)), KR = "cib_h1read";
  const rd = () => { try { return new Set(JSON.parse(localStorage.getItem(KR) || "[]")); } catch (e) { return new Set(); } };
  const sv = (S) => { try { localStorage.setItem(KR, JSON.stringify([...S].slice(-400))); } catch (e) { } };
  const D10 = (s) => String(s || "").slice(0, 10), dd = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const dS = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ""); return m ? `${+m[3]} ${["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."][+m[2] - 1]}` : ""; };
  const DONE = /เสร็จ/, SKIP = /ไม่ต้อง/;
  try {   // ไอคอนที่หน้านี้ใช้แต่ชุดหลักไม่มี (เติมเฉพาะที่ขาด)
    const X = { zoom: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>', news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', tline: '<path d="M4 12h16"/><circle cx="7" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="17" cy="12" r="2"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', play: '<path d="M7 5l12 7-12 7z"/>' };
    Object.keys(X).forEach((k) => { if (!ICP[k]) ICP[k] = X[k]; });
  } catch (e) { }
  window.h1pOn = () => typeof DB !== "undefined" && DB && !DB.formal && typeof perOn === "function" && perOn() && !!(DB.plan && DB.plan.plan && (DB.plan.plan.tasks || []).length);

  function today() { return D10((DB.plan && DB.plan.today) || DB.made) || new Date().toISOString().slice(0, 10); }
  function tasks() { return (DB.plan.plan.tasks || []).filter((t) => t.id && !SKIP.test(t.status || "")); }

  /* ---------- กล่องแจ้งเตือน : คัดเฉพาะเรื่องที่ทีมต้องรู้ ---------- */
  function alerts() {
    const T = today(), A = [], near = (d) => d && dd(d, T) <= 2 && dd(d, T) >= 0;
    // 1) สอบปากคำใหม่ (ภายใน 3 วัน)
    const iv = [];
    ((DB.wit && DB.wit.P) || []).forEach((p) => (p.ev || []).forEach((e) => { if (/สอบปากคำแล้ว/.test(e.stx || "") && near(D10(e.d))) iv.push([D10(e.d), p.c || p.n]); }));
    iv.sort((a, b) => b[0].localeCompare(a[0]));
    if (iv.length) A.push({ id: "iv:" + iv.map((x) => x[0] + x[1]).join(","), c: smc("grn", "#1E7D53"), ic: "doc", g: "wit", h: `สอบปากคำใหม่ ${iv.length} ปาก`, s: iv.slice(0, 4).map((x) => `${x[1]} (${dS(x[0])})`).join(" · "), lv: "ข่าวกรอง" });
    // 2) นัดสอบปากคำวันนี้ / พรุ่งนี้
    const ap = [];
    ((DB.wit && DB.wit.P) || []).forEach((p) => (p.ev || []).forEach((e) => { const d = D10(e.d); if (d && !/สอบปากคำแล้ว/.test(e.stx || "") && dd(T, d) >= 0 && dd(T, d) <= 1) ap.push([d, p.c || p.n]); }));
    if (ap.length) A.push({ id: "ap:" + T + ap.length, c: smc("yel", "#C77700"), ic: "cal", g: "wit", h: `มีนัดสอบปากคำ ${ap.length} ราย (วันนี้–พรุ่งนี้)`, s: ap.slice(0, 4).map((x) => `${x[1]} (${dS(x[0])})`).join(" · ") });
    // 3) statement ใหม่เข้าระบบ (ภายใน 3 วัน)
    const st = (DB.feed || []).filter((f) => f.tab === "stm" && f.kind === "add" && near(D10(f.d)));
    if (st.length) A.push({ id: "st:" + st.map((f) => f.id).join(","), c: "#1565C0", ic: "bank", g: "acct", h: `statement ใหม่ ${st.length} บัญชี`, s: st.slice(0, 3).map((f) => f.s || f.t).join(" · "), lv: "ข่าวกรอง" });
    // 4) งานเลยกำหนด
    const od = tasks().filter((t) => !DONE.test(t.status || "") && t.due && D10(t.due) < T);
    if (od.length) A.push({ id: "od:" + T + ":" + od.map((t) => t.id).join(","), c: smc("red", "#B3261E"), ic: "clock", g: "plan", h: `งานเลยกำหนด ${od.length} งาน`, s: od.slice(0, 4).map((t) => `${t.id} ${t.task.slice(0, 38)}`).join(" · ") });
    // 5) ข่าวใหม่ (ข่าวทั่วไป — ใช้ตั้งประเด็นเท่านั้น)
    const nw = (((DB.plan.news || {}).items) || []).filter((n) => near(D10(n.found || n.date)));
    if (nw.length) A.push({ id: "nw:" + nw.map((n) => n.id).slice(0, 30).join(","), c: "#00838F", ic: "news", g: "plan", h: `ข่าวใหม่ ${nw.length} ข่าว`, s: nw.slice(0, 2).map((n) => `${n.outlet || ""} : ${n.title}`).join(" · "), lv: nw.some((n) => n.grade === "intel") ? "มีข่าวกรอง" : "ข่าวทั่วไป" });
    // 6) แหล่งข้อมูลภายนอกเปลี่ยน (ชีต / ไฟล์ทีม)
    const sc = (DB.feed || []).filter((f) => f.tab === "src" && f.kind === "chg" && near(D10(f.d)));
    if (sc.length) A.push({ id: "sc:" + sc.map((f) => f.id).join(","), c: "#5E35B1", ic: "link", g: "db", h: `ข้อมูลจากทีมเปลี่ยน ${sc.length} ครั้ง`, s: [...new Set(sc.map((f) => f.t.replace(/ มีการเปลี่ยนแปลง$/, "")))].slice(0, 2).join(" · ") });
    const R = rd(); return A.filter((a) => !R.has(a.id));
  }
  function alertH() {
    const A = alerts(), au = DB.autoup || {};
    return `<section class="h1sec"><div class="h1hd"><b>${IC("bell", 18)} แจ้งเตือนทีม</b><span class="muted">อัปเดตรอบเช้า ${E(au.at || "07:00")} · ล่าสุด ${E(dTh(au.last || DB.made))}</span>${A.length ? `<button class="btn o sm" data-h1all="1">อ่านทั้งหมดแล้ว</button>` : ""}</div>
      ${A.length ? `<div class="h1al">${A.map((a) => `<div class="h1a" style="--c:${a.c}" data-h1g="${a.g}"><span class="h1ai">${IC(a.ic, 18)}</span><div class="h1at"><b>${E(a.h)}</b>${a.lv ? `<span class="h1lv">${E(a.lv)}</span>` : ""}<small>${E(a.s)}</small></div><button class="h1x" data-h1r="${E(a.id)}" title="อ่านแล้ว ซ่อนกล่องนี้">✓ อ่านแล้ว</button></div>`).join("")}</div>` : `<div class="card muted h1none">ไม่มีเรื่องใหม่ที่ต้องแจ้ง</div>`}</section>`;
  }

  /* ---------- ความคืบหน้างาน + ไทม์ไลน์ ---------- */
  function progH() {
    const T = today(), L = tasks(), dn = L.filter((t) => DONE.test(t.status || "")), op = L.filter((t) => !DONE.test(t.status || ""));
    const od = op.filter((t) => t.due && D10(t.due) < T), go_ = op.filter((t) => /กำลัง/.test(t.status || ""));
    const nx = op.slice().sort((a, b) => D10(a.due).localeCompare(D10(b.due))).slice(0, 9);
    const t0 = [T, ...nx.map((t) => D10(t.start))].filter(Boolean).sort()[0], t1 = [...nx.map((t) => D10(t.due)), T].sort().pop();
    const span = Math.max(1, dd(t0, t1) + 1), X = (d) => (Math.max(0, Math.min(span, dd(t0, d))) / span) * 100;
    const bar = (t) => { const s = D10(t.start) || T, e = D10(t.due) || s, late = e < T; return `<div class="h1gr" data-h1g="plan"><span class="h1gn"><b>${E(t.id)}</b> ${E(t.task.slice(0, 46))}</span><span class="h1gt"><i style="left:${X(s)}%;width:${Math.max(2, X(e) + 100 / span - X(s))}%;background:${late ? smc("red", "#B3261E") : /กำลัง/.test(t.status) ? "#1565C0" : "#90A4AE"}"></i></span><small class="${late ? "h1late" : ""}">${dS(e)}</small></div>`; };
    const pct = Math.round((dn.length / Math.max(1, L.length)) * 100);
    return `<section class="h1sec"><div class="h1hd"><b>${IC("list", 18)} ความคืบหน้างาน</b><button class="btn o sm" data-go="plan">แผนงานทั้งหมด ${IC("next", 14)}</button></div>
      <div class="h1two">
        <div class="card h1k" data-h1g="plan"><div class="h1pb"><i style="width:${pct}%"></i></div><b class="h1big">${pct}%</b><span class="muted">เสร็จ ${dn.length} จาก ${L.length} งาน</span>
          <div class="h1cnt"><span style="--c:${smc("grn", "#1E7D53")}">เสร็จ <b>${dn.length}</b></span><span style="--c:#1565C0">กำลังทำ <b>${go_.length}</b></span><span style="--c:${smc("red", "#B3261E")}">เลยกำหนด <b>${od.length}</b></span><span style="--c:#78909C">รอ <b>${op.length - go_.length - od.length}</b></span></div>
          <div class="h1done"><small class="muted">เสร็จแล้วล่าสุด</small>${dn.slice(-4).reverse().map((t) => `<div>✓ <b>${E(t.id)}</b> ${E(t.task.slice(0, 40))}</div>`).join("")}</div></div>
        <div class="card h1g"><div class="h1gh"><span>ต้องทำต่อ (เรียงตามกำหนดส่ง)</span><span class="h1today" style="left:calc(var(--gl) + (100% - var(--gl) - 54px) * ${X(T) / 100})">วันนี้</span></div>${nx.map(bar).join("")}</div>
      </div></section>`;
  }

  /* ---------- ต้องได้ / ยังขาด (ประเมินแผนรายวันจากข้อมูลรอบเช้า ไม่ใช้ AI ; ไม่เกิน 7 ข้อ เรียงตามกำหนดส่ง) ---------- */
  function tabRows(name, key) {
    const t = ((DB.plan && DB.plan.tabs) || []).find((x) => x.name === name); if (!t) return [];
    let hd = null; const R = [];
    (t.rows || []).forEach((r) => { if (r.includes(key) && r.length > 3) { hd = r; return; } if (hd) { const o = {}; hd.forEach((h, j) => (o[h] = String(r[j] || ""))); R.push(o); } });
    return R;
  }
  function needH() {
    const T = today(), L = tasks(), byId = Object.fromEntries(L.map((t) => [t.id, t]));
    const op = L.filter((t) => !DONE.test(t.status || ""));
    if (!op.length) return "";
    const dg = (s) => String(s || "").replace(/\D/g, "");
    const ctl = tabRows("คุมบัญชี", "DATA").filter((r) => dg(r["เลขบัญชี"]).length >= 6), have = new Set((DB.accounts || []).map((a) => dg(a.acc)));
    const got = (r) => /ได้แล้ว/.test(typeof perOn === "function" && perOn() && r.Statement ? r.Statement : r.DATA) || (typeof stmNf === "function" && stmNf(dg(r["เลขบัญชี"])));
    const nGot = ctl.filter((r) => !got(r)).length, nImp = ctl.filter((r) => got(r) && !(typeof stmNf === "function" && stmNf(dg(r["เลขบัญชี"]))) && !have.has(dg(r["เลขบัญชี"]))).length;
    const gap = (t) => {
      const g = [], d = D10(t.due);
      if (d && d < T) g.push(["late", `เลยกำหนด ${dd(d, T)} วัน`]);
      const dep = String(t.dep || "").match(/T\d+/g) || [], wait = dep.filter((x) => byId[x] && !DONE.test(byId[x].status || ""));
      if (wait.length) g.push(["", `รองาน ${wait.join(", ")}`]);
      if (/statement/i.test(t.deliver || "") && ctl.length) { if (nGot) g.push(["", `statement ยังไม่ได้ ${nGot} บัญชี`]); if (nImp) g.push(["", `ได้แล้วยังไม่นำเข้าเว็บ ${nImp} บัญชี`]); }
      if (/^รอ/.test(t.status || "")) g.push(["", "ยังไม่เริ่ม"]);
      if (!t.link) g.push(["", "ยังไม่มีไฟล์ผลงานในชีต"]);
      return g;
    };
    const pick = op.slice().sort((a, b) => (D10(a.due) || "9").localeCompare(D10(b.due) || "9")).slice(0, 7);
    const fin = L.filter((t) => /สำนวน/.test(t.task || "") && t.due).map((t) => D10(t.due)).sort().pop();
    return `<section class="h1sec"><div class="h1hd"><b>${IC("check", 18)} วันนี้ต้องได้ / ยังขาด</b><span class="muted">ประเมินจากแผนงาน + ข้อมูลรอบเช้า · ${pick.length} ข้อที่ใกล้กำหนดที่สุด${fin ? ` · เหลือ <b>${Math.max(0, dd(T, fin))}</b> วันถึงกำหนดสำนวน (${dS(fin)})` : ""}</span><button class="btn o sm" data-go="plan">แผนงาน ${IC("next", 14)}</button></div>
      <div class="card h1nd">${pick.map((t) => `<div class="h1ndr" data-h1g="plan"><span class="h1ndi"><b>${E(t.id)}</b><small class="${D10(t.due) < T ? "h1late" : "muted"}">${dS(D10(t.due))}</small></span><div><b>${E(String(t.task).slice(0, 70))}</b><small><span class="h1tg ok">ต้องได้</span> ${E(String(t.deliver || "–").slice(0, 110))}</small><small><span class="h1tg ng">ยังขาด</span> ${gap(t).map(([c, s]) => `<span class="${c === "late" ? "h1late" : ""}">${E(s)}</span>`).join(" · ") || "–"}</small></div></div>`).join("")}</div></section>`;
  }

  /* ---------- ข้อเสนอรอบเช้า : เพิ่มคนในผัง / ข่าวที่ควรตรวจยกระดับ (เสนอเท่านั้น ไม่แก้ข้อมูล) ---------- */
  const PF = /^(นาย|นางสาว|นาง|น\.ส\.|ด\.ญ\.|ด\.ช\.|บจก\.|บริษัท)\s*/;
  const toks = (s) => String(s || "").replace(/[()“”"]/g, " ").split(/[\s\/,]+/).map((x) => x.replace(PF, "").trim()).filter((x) => x.length >= 3 && !/^(จำกัด|ภรรยา|มหาชน)$/.test(x));
  function props() {
    const RP = (DB.rel && DB.rel.people) || [], hay = RP.map((p) => `${p.name || ""} ${p.s || ""}`).join(" | ");
    const inRel = (n) => { const k = toks(n)[0]; return !k || hay.includes(k); };
    const P = new Map(), add = (n, why) => { const k = toks(n)[0]; if (!k || inRel(n)) return; const o = P.get(k) || { n: String(n).trim(), w: new Set() }; o.w.add(why); P.set(k, o); };
    tabRows("ข้อมูลบุคคลทำผัง", "ชื่อ-สกุล (ไทย)").forEach((r) => r["ชื่อ-สกุล (ไทย)"] && add(r["ชื่อ-สกุล (ไทย)"], "อยู่ในชีตข้อมูลบุคคลทำผัง"));
    ((DB.wit && DB.wit.P) || []).forEach((p) => { const iv = (p.ev || []).some((e) => /สอบปากคำแล้ว/.test(e.stx || "")); if (iv) add(p.n || p.c, "ให้ถ้อยคำแล้ว"); else if ((p.roles || []).includes("acc")) add(p.n || p.c, "มีบัญชีในคดี"); });
    (DB.accounts || []).forEach((a) => { if (a.name && !/มูลนิธิ/.test(a.name) && (a.n || 0) >= 20) add(a.name, `มี statement (${a.bank || ""} ${a.n || 0} รายการ)`); });
    const FL = { sus: "บุคคลต้องสงสัย", vic: "ผู้เสียหาย / ผู้บริจาค", wit: "พยาน", sst: "ยังไม่ระบุบทบาท", team: "ทีมงาน" };
    const ppl = [...RP.filter((p) => p.auto || p.new).map((p) => ({ id: "ca:" + p.id, n: p.name, w: `เพิ่มอัตโนมัติ → กลุ่ม${FL[p.f] || p.f} · ที่มา ${p.src || "-"}`, a: 1 })), ...[...P.values()].map((o) => ({ id: "cp:" + o.n, n: o.n, w: "ยังไม่อยู่ในผัง · " + [...o.w].join(" · ") }))];
    // ข่าวที่เอ่ยถึงบุคคลในผัง และบุคคลนั้นมีหลักฐานในระบบ (statement / ให้ถ้อยคำแล้ว) -> เสนอตรวจเทียบเพื่อยกระดับ
    const accN = (DB.accounts || []).map((a) => a.name || "").join(" | "), ivN = ((DB.wit && DB.wit.P) || []).filter((p) => (p.ev || []).some((e) => /สอบปากคำแล้ว/.test(e.stx || ""))).map((p) => p.n + " " + p.c).join(" | ");
    const T = today(), nws = [], CT = new Set(toks(DB.case)), tk = (p) => toks(`${p.name} ${p.s}`).filter((x) => !CT.has(x));   // คำในชื่อคดีอยู่ในทุกข่าว ไม่นับ
    ((DB.plan.news || {}).items || []).filter((n) => n.grade !== "intel" && dd(D10(n.found || n.date), T) <= 14).forEach((n) => {
      const hit = RP.filter((p) => tk(p).some((k) => String(n.title || "").includes(k)));
      const ev = hit.map((p) => { const k = tk(p); const s = k.some((x) => accN.includes(x)), v = k.some((x) => ivN.includes(x)); return s || v ? `${p.s || p.name} (${[s ? "statement" : "", v ? "คำให้การ" : ""].filter(Boolean).join(" + ")})` : ""; }).filter(Boolean);
      if (ev.length) nws.push({ id: "ng:" + n.id, t: n.title, o: n.outlet || "", ev: ev.join(" · ") });
    });
    const R = rd();
    return { ppl: ppl.filter((x) => !R.has(x.id)), nws: nws.filter((x) => !R.has(x.id)).slice(0, 6) };
  }
  function propH() {
    const { ppl, nws } = props();
    if (!ppl.length && !nws.length) return "";
    const it = (x, h, s, g) => `<div class="h1pr" data-h1g="${g}"><div><b>${E(h)}</b><small>${E(s)}</small></div><button class="h1x" data-h1r="${E(x.id)}" title="รับทราบ ซ่อนข้อเสนอนี้">✓ รับทราบ</button></div>`;
    return `<section class="h1sec"><div class="h1hd"><b>${IC("zoom", 18)} ข้อเสนอรอบเช้า</b><span class="muted">คนใหม่เข้าผังอัตโนมัติ · ระดับข่าวทีมเป็นผู้ยกระดับเอง</span></div><div class="h1two2">
      ${ppl.length ? `<div class="card h1pc"><div class="h1pch">ผังบุคคล : คนใหม่ <small class="muted">${ppl.filter((x) => x.a).length} รายเพิ่มเข้าผังอัตโนมัติตอนสร้างเว็บ (ชีตประวัติบุคคล / บัญชีพยาน / statement)${ppl.some((x) => !x.a) ? ` · ${ppl.filter((x) => !x.a).length} รายยังไม่อยู่ในผัง` : ""} — ตรวจบทบาทแล้วกดรับทราบ</small></div>${ppl.slice(0, 8).map((x) => it(x, x.n, x.w, "acct")).join("")}</div>` : ""}
      ${nws.length ? `<div class="card h1pc"><div class="h1pch">ข่าวที่ควรตรวจเทียบเพื่อยกระดับเป็นข่าวกรอง <small class="muted">ตอนนี้ = ข่าวทั่วไป ใช้ตั้งประเด็นเท่านั้น</small></div>${nws.map((x) => it(x, `${x.o} : ${x.t}`, "มีหลักฐานในระบบของ " + x.ev, "plan")).join("")}</div>` : ""}
    </div></section>`;
  }

  /* ---------- ลำดับเรื่องย่อ ---------- */
  function storyH() {
    const S = ((DB.content || {}).story || []).slice(0, 7);
    if (!S.length) return "";
    return `<section class="h1sec"><div class="h1hd"><b>${IC("cal", 18)} คดีโดยย่อ</b><button class="btn o sm" data-go="case">ลำดับเหตุการณ์ ${IC("next", 14)}</button></div>
      <div class="h1tl">${S.map((s, i) => `<a class="h1ts" href="#case" data-go="case"><span class="h1tn">${i + 1}</span><b>${E(s.title)}</b><small>${E(String(s.detail || "").slice(0, 110))}${String(s.detail || "").length > 110 ? "…" : ""}</small></a>`).join("")}</div></section>`;
  }

  /* ---------- ผังบุคคลย่อ ---------- */
  function orgH() {
    const R = DB.rel || {}, P = R.people || [];
    if (!P.length) return "";
    const ORD = [["top", "ผู้ก่อตั้ง / ศูนย์กลาง"], ["mid", "ผู้ดูแลบัญชี"], ["hub", "บัญชีกองกลาง"], ["team", "ทีมงาน / ผู้ใกล้ชิด"], ["rcv", "ผู้รับเงินหลัก"], ["rcv2", "ผู้รับเงินรายอื่น"]];
    const rows = ORD.map(([f, l]) => [l, P.filter((p) => (p.f || "") === f)]).filter(([, a]) => a.length);
    const rest = P.filter((p) => !ORD.some(([f]) => f === p.f)); if (rest.length) rows.push(["อื่น ๆ", rest]);
    return `<section class="h1sec"><div class="h1hd"><b>${IC("users", 18)} ผังบุคคล</b><span class="muted">${P.length} คน · ${(R.rel || []).length} ความสัมพันธ์</span><button class="btn o sm" data-h1ppl="1">ผังเต็ม ${IC("next", 14)}</button></div>
      <div class="card h1org">${rows.map(([l, a]) => `<div class="h1or"><span class="h1ol">${E(l)}</span><div class="h1ob">${a.map((p) => `<button class="h1p" data-h1p="${E(p.id)}" title="${E(p.r || "")}"><b>${E(p.s || p.name)}</b><small>${E(String(p.r || "").slice(0, 34))}</small></button>`).join("")}</div></div>`).join("")}</div></section>`;
  }

  /* ---------- ทางลัดเมนู ---------- */
  function navH() {
    const has = (k) => typeof TABS !== "undefined" && TABS.some((t) => t[0] === k);
    const L = [["plan", "plan", "ติดตามแผนรายวัน"], ["wit", "doc", "คำให้การ"], ["acct", "bank", "บัญชี / บุคคล"], ["acts", "tline", "ไล่เงินเรียงกรรม"], ["rptq", "edit", "ร่างรายงานสอบสวน"], ["iss", "zoom", "ประเด็นนำสืบ"], ["slides", "slide", (DB.decks || []).some((d) => d.group) ? "สไลด์แถลงข่าว · ชี้แจง" : "สไลด์ชี้แจง"], ["docs", "file", "เอกสาร"]].filter(([k]) => has(k));
    return `<div class="h1nav">${L.map(([k, ic, l]) => `<button class="h1n" data-go="${k}">${IC(ic, 20)}<span>${l}</span></button>`).join("")}${DB.slides_url && !(DB.decks || []).some((d) => d.group) ? `<a class="h1n" href="${E(DB.slides_url)}" target="_blank" rel="noopener">${IC("play", 20)}<span>สไลด์ Canva</span></a>` : ""}</div>`;
  }

  /* ---------- หน้าแรกแบบย่อ (ผู้ใช้เลือกจากรายงานทบทวนการใช้งาน 20 ธ.ค. 69 ข้อ C1 C2 C3 B2 B4) ----------
     วันนี้ต้องทำไม่เกิน 3 เรื่อง (มีปุ่มไปทำ) · ตัวเลขความคืบหน้า 4 ตัว · งานใกล้กำหนด 5 แถวบรรทัดเดียว · ความเคลื่อนไหวล่าสุด
     รายละเอียดเดิม (ไทม์ไลน์งาน · ข้อเสนอรอบเช้า · คดีโดยย่อ · ผังบุคคลย่อ) พับไว้ด้านล่าง กดเปิดได้ ; ไม่มีพาดหัวข่าวในหน้าแรก */
  function todo() {
    const T = today(), op = tasks().filter((t) => !DONE.test(t.status || "")), C = [];
    const iv = (window.ivDayList ? ivDayList() : []).filter((a) => !a.ok);
    if (iv.length) C.push({ c: smc("yel", "#E0A800"), h: `สอบปากคำวันนี้ ${iv.length} ราย`, s: iv.slice(0, 3).map((a) => (a.t ? a.t + " น. " : "") + a.nm).join(" · "), b: iv.length === 1 ? "เปิดหน้าของคนนี้" : "เปิดหน้าคำให้การ", go: iv.length === 1 ? "nm:" + iv[0].nm : "wit" });
    const od = op.filter((t) => t.due && D10(t.due) < T).sort((a, b) => D10(a.due).localeCompare(D10(b.due)));
    if (od.length) C.push({ c: "#C62828", h: `งานเลยกำหนด ${od.length} งาน`, s: `เก่าสุด ${od[0].id} เลยมา ${dd(D10(od[0].due), T)} วัน`, b: "ดูงานที่เลยกำหนด", go: "plan:tk" });
    const near = (d) => d && dd(d, T) <= 2 && dd(d, T) >= 0, st = (DB.feed || []).filter((f) => f.tab === "stm" && f.kind === "add" && near(D10(f.d)));
    if (st.length) C.push({ c: "#1565C0", h: `statement ใหม่ ${st.length} บัญชี`, s: "นำเข้าแล้ว รอตรวจชื่อและบทบาทของเจ้าของบัญชี", b: "ตรวจบัญชีใหม่", go: "acct:tbl" });
    const soon = op.filter((t) => t.due && D10(t.due) >= T && dd(T, D10(t.due)) <= 3);
    if (soon.length) C.push({ c: smc("yel", "#6E4CE6"), h: `งานครบกำหนดใน 3 วัน ${soon.length} งาน`, s: soon.slice(0, 3).map((t) => t.id).join(" · "), b: "ดูงาน", go: "plan:tk" });
    const np = ((DB.rel && DB.rel.people) || []).filter((x) => x.auto || x.new).length;
    if (np) C.push({ c: "#00838F", h: `คนใหม่ในผังบุคคล ${np} คน`, s: "ระบบเพิ่มให้อัตโนมัติ รอตรวจบทบาท", b: "ตรวจผังบุคคล", go: "ppl" });
    return C.slice(0, 3);
  }
  function kpis() {
    const T = today(), L = tasks(), dn = L.filter((t) => DONE.test(t.status || "")).length; let wd = 0, wn = 0;
    try { if (window.whX) { const W = whX.list(); wn = W.length; wd = W.filter((u) => whX.nSess(u) > 0).length; } else { const P = (DB.wit && DB.wit.P) || []; wn = P.length; wd = P.filter((x) => /stmt|file|done/.test(x.st || "")).length; } } catch (e) { }
    const dgt = (x) => String(x || "").replace(/\D/g, ""), ctl = tabRows("คุมบัญชี", "DATA").filter((r) => dgt(r["เลขบัญชี"]).length >= 6), sh = (DB.accounts || []).length, sn = Math.max(ctl.length, sh);
    const fin = L.filter((t) => /สำนวน/.test(t.task || "") && t.due).map((t) => D10(t.due)).sort().pop(), st0 = L.map((t) => D10(t.start)).filter(Boolean).sort()[0] || T, left = fin ? dd(T, fin) : null;
    const K = [["plan:tk", "#2E7D32", `${dn} / ${L.length}`, "งานตามแผนเสร็จแล้ว", dn / Math.max(1, L.length)], ["wit", "#1565C0", `${wd} / ${wn}`, "สอบปากคำแล้ว (หน่วยเรา)", wd / Math.max(1, wn)], ["acct:tbl", "#6E4CE6", `${sh} / ${sn}`, "ได้ statement แล้ว", sh / Math.max(1, sn)]];
    if (left != null) K.push(["plan", "#C62828", left >= 0 ? `${left} วัน` : `เลย ${-left} วัน`, `ถึงกำหนดส่งสำนวน (${dS(fin)})`, Math.max(0, Math.min(1, dd(st0, T) / Math.max(1, dd(st0, fin))))]);
    return K;
  }
  function homeH() {
    const T = today(), op = tasks().filter((t) => !DONE.test(t.status || "")), C = todo(), K = kpis();
    const nx = op.filter((t) => t.due).sort((a, b) => D10(a.due).localeCompare(D10(b.due))).slice(0, 5);
    const tag = (t) => { const d = dd(T, D10(t.due)); return d < 0 ? ["เลย " + -d + " วัน", "r"] : d === 0 ? ["ครบกำหนดวันนี้", "y"] : ["อีก " + d + " วัน", "b"]; };
    const near = (d) => d && dd(d, T) <= 2 && dd(d, T) >= 0, A = [];
    const nw = (((DB.plan.news || {}).items) || []).filter((n) => near(D10(n.found || n.date))); if (nw.length) A.push(["plan:news", `ข่าวใหม่ ${nw.length} ข่าว`, "ข่าวทั่วไป", ""]);
    const iv = []; ((DB.wit && DB.wit.P) || []).forEach((x) => (x.ev || []).forEach((e) => { if (/สอบปากคำแล้ว/.test(e.stx || "") && near(D10(e.d))) iv.push(x.c || x.n); })); if (iv.length) A.push(["wit", `สอบปากคำใหม่ ${iv.length} ปาก`, "ข่าวกรอง", "g"]);
    const vw = (DB.vault && DB.vault.rows && DB.vault.rows.wdrv) || {}; if ((vw.ppl || []).length && near(D10(DB.vault.at))) A.push(["wit", `คำให้การเข้าถังใหม่ ${vw.ppl.length} คน`, vw.ppl.slice(0, 2).join(" · "), "g"]);
    const sc = (DB.feed || []).filter((f) => f.tab === "src" && f.kind === "chg" && near(D10(f.d))); if (sc.length) A.push(["db", `ข้อมูลจากทีมเปลี่ยน ${sc.length} ครั้ง`, "ชีต / ไฟล์ทีม", ""]);
    const pr = props(); if (pr.nws.length) A.push(["#h2prop", `ข่าวที่ควรตรวจเทียบกับหลักฐาน ${pr.nws.length} ข่าว`, "ข้อเสนอ", "p"]); if (pr.ppl.length) A.push(["#h2prop", `คนใหม่ในผังบุคคล ${pr.ppl.length} คน รอตรวจบทบาท`, "ข้อเสนอ", "p"]);
    const acc = (id, t, n, h) => (h ? `<details class="h2acc" id="${id}"><summary>${t}${n ? ` <small>${n}</small>` : ""}</summary>${h}</details>` : "");
    return `${C.length ? `<div class="h2h">วันนี้ต้องทำ ${C.length} เรื่อง</div><div class="h2todo n${C.length}">${C.map((c) => `<div class="card h2t" style="--c:${c.c}"><b>${E(c.h)}</b><small>${E(c.s)}</small><button type="button" class="h2go" data-h2go="${E(c.go)}">${E(c.b)} ›</button></div>`).join("")}</div>` : `<div class="card h2none">${IC("check", 18)} วันนี้ไม่มีเรื่องเร่งด่วน</div>`}
      <div class="h2h">ความคืบหน้าคดี</div><div class="h2kpi">${K.map(([g, c, v, l, f]) => `<button type="button" class="card h2k" style="--c:${c}" data-h2go="${g}"><b>${E(v)}</b><small>${E(l)}</small><span class="h2bar"><i style="width:${Math.round(f * 100)}%"></i></span></button>`).join("")}</div>
      <div class="h2two"><div class="card h2c"><div class="h2ch"><b>งานใกล้กำหนด</b><button type="button" class="h2lk" data-h2go="plan:tk">ดูทั้งหมด ${op.length} งาน ›</button></div>${nx.length ? nx.map((t) => { const [l, k] = tag(t); return `<div class="h2li" data-h2go="plan:tk"><span class="h2id">${E(t.id)}</span><span class="h2tx" title="${E(t.task)}">${E(t.task)}</span><span class="h2tg ${k}">${l}</span></div>`; }).join("") : '<p class="muted">ไม่มีงานค้าง</p>'}</div>
        <div class="card h2c"><div class="h2ch"><b>ความเคลื่อนไหวล่าสุด</b><button type="button" class="h2lk" data-h2go="plan">ดูแผนงาน ›</button></div>${A.length ? A.slice(0, 5).map(([g, l, t, k]) => `<div class="h2li" data-h2go="${g}"><span class="h2tx">${E(l)}</span><span class="h2tg ${k}">${E(t)}</span></div>`).join("") : '<p class="muted">3 วันนี้ยังไม่มีความเคลื่อนไหวใหม่</p>'}</div></div>
      ${acc("h2gantt", "ไทม์ไลน์งานและความคืบหน้าตามชุด", "", progH())}${acc("h2prop", "ข้อเสนอรอบเช้า", pr.ppl.length + pr.nws.length ? `${pr.ppl.length + pr.nws.length} ข้อ` : "", propH())}${acc("h2story", "คดีโดยย่อ", "", storyH())}${acc("h2org", "ผังบุคคลย่อ", "", orgH())}`;
  }
  window.h1Today = () => { try { if (typeof TAB !== "undefined" && TAB === "home" && document.querySelector(".h2kpi")) h1pHome(); } catch (e) { } };   // นัดสอบปากคำวันนี้โหลดมาทีหลัง = วาดการ์ดใหม่

  const CSS = `.h1sec{margin:0 0 18px}.h1hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 8px}.h1hd>b{display:flex;align-items:center;gap:6px;font-size:1.05rem}.h1hd .btn{margin-left:auto}
.h1al{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}.h1a{display:flex;gap:10px;align-items:flex-start;background:var(--card,#fff);border:1px solid #e3e7ee;border-left:5px solid var(--c);border-radius:10px;padding:10px 10px 10px 12px;cursor:pointer}
.h1ai{color:var(--c);margin-top:2px}.h1at{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.h1at small{color:#5f6b7a;line-height:1.35}.h1lv{align-self:flex-start;font-size:.72rem;padding:0 6px;border-radius:8px;background:#eef3f8;color:#37474f}
.h1x{border:1px solid #cfd8dc;background:#fff;border-radius:8px;padding:3px 8px;font-size:.78rem;cursor:pointer;white-space:nowrap}.h1x:hover{background:#e8f5e9;border-color:#1E7D53;color:#1E7D53}.h1none{padding:12px}
.h1two{display:grid;grid-template-columns:minmax(230px,300px) 1fr;gap:10px}@media(max-width:760px){.h1two{grid-template-columns:1fr}}
.h1k{cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:14px}.h1pb{height:10px;border-radius:6px;background:#eceff1;overflow:hidden}.h1pb i{display:block;height:100%;background:#1E7D53}.h1big{font-size:2rem;line-height:1}
.h1cnt{display:grid;grid-template-columns:1fr 1fr;gap:4px}.h1cnt span{border-left:4px solid var(--c);padding-left:6px;font-size:.85rem}.h1done{display:flex;flex-direction:column;gap:2px;font-size:.82rem;margin-top:4px}
.h1g{--gl:46%;padding:10px 12px;position:relative}.h1gh{position:relative;height:20px;font-size:.8rem;color:#5f6b7a}.h1today{position:absolute;top:0;color:#B3261E;font-weight:700;transform:translateX(-50%)}
.h1gr{display:grid;grid-template-columns:var(--gl) 1fr 54px;gap:6px;align-items:center;font-size:.82rem;padding:3px 0;border-top:1px solid #f0f2f5;cursor:pointer}.h1gn{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.h1gt{position:relative;height:12px;background:#f5f7fa;border-radius:6px}.h1gt i{position:absolute;top:0;height:100%;border-radius:6px}.h1gr small{text-align:right}.h1late{color:#B3261E;font-weight:700}
.h1tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.h1ts{display:flex;flex-direction:column;gap:4px;background:var(--card,#fff);border:1px solid #e3e7ee;border-top:4px solid #00264D;border-radius:10px;padding:10px;color:inherit;text-decoration:none}
.h1tn{width:22px;height:22px;border-radius:50%;background:#00264D;color:#fff;display:grid;place-items:center;font-size:.75rem}.h1ts small{color:#5f6b7a;line-height:1.35}
.h1org{padding:10px 12px;display:flex;flex-direction:column;gap:8px}.h1or{display:grid;grid-template-columns:140px 1fr;gap:8px;align-items:start}@media(max-width:620px){.h1or{grid-template-columns:1fr}}.h1ol{font-size:.8rem;color:#5f6b7a;padding-top:6px}
.h1ob{display:flex;flex-wrap:wrap;gap:6px}.h1p{display:flex;flex-direction:column;align-items:flex-start;border:1px solid #d5dde6;background:#f8fafc;border-radius:8px;padding:5px 9px;cursor:pointer;max-width:230px;text-align:left}.h1p small{color:#5f6b7a;font-size:.74rem}
.h1nav{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px;margin:0 0 16px}.h1n{display:flex;align-items:center;gap:8px;border:1px solid #d5dde6;background:var(--card,#fff);border-radius:10px;padding:10px;cursor:pointer;color:inherit;text-decoration:none;font-size:.9rem}
.h1nd{padding:4px 12px}.h1ndr{display:grid;grid-template-columns:62px 1fr;gap:10px;padding:8px 0;border-top:1px solid #f0f2f5;cursor:pointer}.h1ndr:first-child{border-top:0}.h1ndr>div{display:flex;flex-direction:column;gap:2px;min-width:0}.h1ndr small{line-height:1.4;color:#455a64}.h1ndi{display:flex;flex-direction:column}
.h1tg{display:inline-block;font-size:.7rem;padding:0 6px;border-radius:8px;margin-right:4px}.h1tg.ok{background:#e8f5e9;color:#1E7D53}.h1tg.ng{background:#fdecea;color:#B3261E}
.h1two2{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:10px}.h1pc{padding:8px 12px}.h1pch{font-weight:700;margin:2px 0 4px;display:flex;flex-direction:column}.h1pr{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-top:1px solid #f0f2f5;cursor:pointer}.h1pr>div{flex:1;min-width:0;display:flex;flex-direction:column}.h1pr small{color:#5f6b7a}
.h1top{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;margin:0 0 12px}.h1top h1{margin:0;font-size:1.5rem}
.h2h{font-weight:700;font-size:1rem;margin:0 0 8px}.h2todo{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 18px}.h2todo.n1{grid-template-columns:1fr}.h2todo.n2{grid-template-columns:1fr 1fr}
.h2t{border-left:6px solid var(--c)!important;padding:14px 16px;display:flex;flex-direction:column;gap:3px}.h2t b{font-size:1.1rem}.h2t small{color:var(--mut,#5B6B7D);font-size:.86rem;min-height:1.3em}
.h2go{align-self:flex-start;margin-top:8px;border:0;border-radius:9px;background:#0B2A4A;color:#fff;font:inherit;font-size:.86rem;font-weight:700;padding:7px 14px;cursor:pointer}.h2go:hover{filter:brightness(1.25)}
.h2none{display:flex;align-items:center;gap:8px;padding:14px 16px;margin:0 0 18px;color:#1B5E20;font-weight:700}
.h2kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin:0 0 18px}.h2k{text-align:left;font:inherit;color:inherit;cursor:pointer;padding:14px 16px;display:flex;flex-direction:column;gap:2px}.h2k:hover{border-color:var(--c)}
.h2k b{font-size:1.55rem;line-height:1.15}.h2k small{color:var(--mut,#5B6B7D);font-size:.86rem}.h2bar{display:block;height:6px;border-radius:6px;background:#E8EDF3;margin-top:8px;overflow:hidden}.h2bar i{display:block;height:100%;background:var(--c)}
.h2two{display:grid;grid-template-columns:1.4fr 1fr;gap:12px;margin:0 0 18px}.h2c{padding:12px 16px}.h2ch{display:flex;align-items:center;gap:8px;margin:0 0 4px}.h2lk{margin-left:auto;border:0;background:none;color:#0A66C2;font:inherit;font-size:.84rem;font-weight:600;cursor:pointer}
.h2li{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #EEF2F6;font-size:.92rem;cursor:pointer}.h2li:hover .h2tx{color:#0A66C2}.h2id{font-weight:700;color:#0B2A4A;min-width:36px}.h2tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.h2tg{font-size:.76rem;font-weight:700;border-radius:999px;padding:2px 9px;white-space:nowrap;background:#EEF2F6;color:#4A5B6E}.h2tg.r{background:#FDECEA;color:#B3261E}.h2tg.y{background:#FFF4D6;color:#8A6100}.h2tg.b{background:#E3F0FF;color:#0A4EA3}.h2tg.g{background:#E6F4EA;color:#1B5E20}.h2tg.p{background:#F1EBFF;color:#4B2FB8}
.h2acc{background:var(--card,#fff);border:1px solid var(--line,#E1E7EF);border-radius:12px;margin:0 0 8px;padding:0 14px}.h2acc>summary{cursor:pointer;font-weight:700;padding:11px 0;list-style-position:inside}.h2acc>summary small{font-weight:600;color:var(--mut,#5B6B7D);margin-left:6px}.h2acc[open]{padding-bottom:10px}.h2acc .h1sec{margin:6px 0 4px}.h2acc .h1hd>b{display:none}
@media(max-width:760px){.h2todo,.h2todo.n2{grid-template-columns:1fr;gap:8px}.h2two{grid-template-columns:1fr}.h2kpi{grid-template-columns:1fr 1fr;gap:8px}.h2k b{font-size:1.3rem}.h2t{padding:11px 13px}}
:root[data-theme=dark] .h2go{background:#FFD403;color:#00264D}:root[data-theme=dark] .h2li{border-top-color:rgba(255,255,255,.08)}:root[data-theme=dark] .h2bar{background:rgba(255,255,255,.12)}`;

  window.h1pHome = function () {
    if (!document.getElementById("h1css")) { const s = document.createElement("style"); s.id = "h1css"; s.textContent = CSS; document.head.appendChild(s); }
    const m = $("#main");
    m.innerHTML = homeH();   /* ชื่อคดีอยู่บนแถบหัวที่เดียว (ข้อ B4) */
    wireGo();
    const pv = m.onclick;
    m.onclick = (e) => {
      const hg = e.target.closest("[data-h2go]"); if (hg && !e.target.closest("[data-h1r]")) { const v = hg.dataset.h2go;
        if (v[0] === "#") { const d = document.querySelector(v); if (d) { d.open = true; d.scrollIntoView({ behavior: "smooth", block: "start" }); } return; }
        if (v.slice(0, 3) === "nm:") { if (window.ppOpen && ppOpen({ nm: v.slice(3) })) return; return go("wit"); }
        const [t, sb] = v.split(":"); if (t === "plan" && sb && typeof PLDV !== "undefined") PLDV = sb; if (t === "acct") { try { ACS = sb || "tbl"; } catch (x) { } } if (t === "ppl") { try { ACS = "ppl"; } catch (x) { } return go("acct"); } return go(t); }
      const r = e.target.closest("[data-h1r]"); if (r) { e.stopPropagation(); const S = rd(); S.add(r.dataset.h1r); sv(S); return h1pHome(); }
      if (e.target.closest("[data-h1all]")) { const S = rd(); alerts().forEach((a) => S.add(a.id)); sv(S); return h1pHome(); }
      if (e.target.closest("[data-h1ppl]")) { try { ACS = "ppl"; } catch (x) { } return go("acct"); }
      const p = e.target.closest("[data-h1p]"); if (p) { if (window.famCard) return famCard(p.dataset.h1p); return go("acct"); }
      if (!e.target.closest("[data-go],a")) { const g = e.target.closest("[data-h1g]"); if (g) return go(g.dataset.h1g); }
      pv && pv(e);
    };
  };
})();
