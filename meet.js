/* ---------- ประชุมและคำสั่งการ — เฟส 1 (ผู้ใช้สั่ง 2 ธ.ค. 69) ----------
   ข้อมูล M = { meetings: [...], actions: [...] } เก็บในเครื่อง (LS cib_meet) + Google Sheet ของหน่วยผ่าน Apps Script (MEET_GS ด้านล่าง ; URL / โทเคน = DB.meet_ws จาก config หรือ LS cib_meetws)
   ทุกระเบียนมี u = เวลาที่แก้ล่าสุด (ms) — รุ่นใหม่กว่าชนะทั้งฝั่งเครื่องและฝั่งชีต ; ลบ = del: 1 (ไม่ลบแถว กันข้อมูลจากเครื่องอื่นเด้งกลับ)
   meetings: { id, no, kind: "" (ประชุมปกติ) | "sub" (ประชุมย่อย ไม่เป็นทางการ — เลขครั้งแยกชุด), date, time, chair, place, attendees, status: draft|held|closed, summary, u }
   ข้อมูลตั้งต้นจากข้อมูลคดี DB.meet_seed = { meetings, actions } (build_data อ่าน _plain/meet_seed.json ; ผู้ใช้สั่ง 3 ธ.ค. 69) — รวมแบบ u ใหม่กว่าชนะ เหมือนชีต ; ลบในเครื่องแล้ว (del) ไม่เด้งกลับ
   actions : { id, meeting_id, seq, text, assignee, due, category, status: pending|doing|answered|done, result, issues, links: [{ page, q, label, filter }], history: [{ at, f, o, n }], u }
   หมายเหตุอัตโนมัติคำนวณตอนแสดง (ไม่เก็บ) ; วันที่ในหน้านี้แสดง วว/ดด/ปปปป พ.ศ.
   ส่งออก: pMeet (หน้า) / meetWork (แถวสำหรับหน้างาน) / meetDue (ใกล้-เกินกำหนด สำหรับกระดิ่ง) / meetFocus(id) / meetGo(link) ; meetBind (ปุ่มผูกตัวกรองในหน้าวิเคราะห์ — เฟส 2) ; เฟสถัดไป: นำเข้าไฟล์-อัดเสียง / AI / โหมดนำเสนอ */
(() => {
  const MST = { pending: ["รอดำเนินการ", smk("", "r"), smc("gry", "#B3261E")], doing: ["กำลังทำ", smk("b", ""), "#1565C0"], answered: ["ตอบได้แล้ว", smk("g", "y"), smc("grn", "#E0A800")], done: ["เสร็จสิ้น", "g", smc("grn", "#1B7A4A")] };
  const MWS = { pending: "todo", doing: "doing", answered: "wait", done: "done" };   // สถานะในหน้างาน
  const MTS = { draft: "ยังไม่ประชุม", held: "ประชุมแล้ว", closed: "ปิดการประชุมแล้ว" };
  const MKD = { "": "ประชุมปกติ", sub: "ประชุมย่อย (ไม่เป็นทางการ)" };
  const MCAT = ["วิเคราะห์เส้นเงิน", "สอบปากคำ", "ประสานธนาคาร", "เอกสาร", "อื่น ๆ"];
  const DUEL = { over: "เกินกำหนด", soon: "ใกล้ครบกำหนด", ok: "ยังไม่ถึงกำหนด", none: "ไม่ได้กำหนดวัน", fin: "ตอบได้แล้ว / เสร็จสิ้น" };
  const SOON = 3, HKEYS = [["text", "คำสั่งการ"], ["assignee", "ผู้รับผิดชอบ"], ["due", "กำหนดส่ง"], ["status", "สถานะ"], ["result", "ผลดำเนินการ"], ["issues", "ปัญหา / ข้อเสนอแนะ"]];
  let M = null, BUSY = false, ERR = "", LAST = 0, FOCUS = "";
  const p2 = (n) => String(n).padStart(2, "0");
  const dBE = (iso) => { const [y, mo, d] = String(iso || "").slice(0, 10).split("-").map(Number); return y && mo && d ? `${p2(d)}/${p2(mo)}/${y + 543}` : ""; };
  const today = () => isoNow().slice(0, 10);
  const dDiff = (iso) => Math.round((Date.parse(iso + "T00:00:00Z") - Date.parse(today() + "T00:00:00Z")) / 864e5);
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const cfg = () => { const o = LS.get("cib_meetws") || {}, d = (typeof DB !== "undefined" && DB && DB.meet_ws) || {}; return { url: o.url || d.url || "", token: o.token || d.token || "" }; };
  const keep = () => LS.set("cib_meet", M);
  function init() {
    if (M) return M;
    const s = LS.get("cib_meet") || {}; M = { meetings: s.meetings || [], actions: s.actions || [] };
    const sd = (typeof DB !== "undefined" && DB && DB.meet_seed) || {}; let ch = 0;
    ["meetings", "actions"].forEach((k) => (sd[k] || []).forEach((r) => { const i = M[k].findIndex((x) => x.id === r.id); if (i < 0) { M[k].push(JSON.parse(JSON.stringify(r))); ch++; } else if ((r.u || 0) > (M[k][i].u || 0) && !M[k][i].del) { M[k][i] = JSON.parse(JSON.stringify(r)); ch++; } }));
    if (ch) LS.set("cib_meet", M);
    M.actions.forEach((a) => { if (!MST[a.status]) a.status = "pending"; });
    if (cfg().url) setTimeout(() => sync(true), 600);
    return M;
  }
  const live = (k) => init()[k].filter((x) => !x.del);
  const mOf = (a) => M.meetings.find((x) => x.id === a.meeting_id) || { id: "", no: "?", date: "" };
  const code = (a) => `${mOf(a).kind === "sub" ? "ย" : ""}${mOf(a).no}-${p2(a.seq || 0)}`;
  const mLab = (x) => `${x.kind === "sub" ? "ประชุมย่อย " : ""}ครั้งที่ ${x.no}`;
  const dueK = (a) => (!a.due || a.status === "done" || a.status === "answered" ? "" : dDiff(a.due) < 0 ? "over" : dDiff(a.due) <= SOON ? "soon" : "");
  const dueG = (a) => (a.status === "done" || a.status === "answered" ? "fin" : !a.due ? "none" : dueK(a) || "ok");
  const note = (a) => { const x = mOf(a); return `ผู้บังคับบัญชาสั่งการตอน${x.kind === "sub" ? "ประชุมย่อย (ไม่เป็นทางการ) " : "ประชุม"}ครั้งที่ ${x.no}${x.date ? " เมื่อวันที่ " + dBE(x.date) : ""} กำหนดส่งงาน ${a.due ? dBE(a.due) : "ยังไม่กำหนด"}`; };
  const view = (k, r) => (k === "actions" ? { meeting_no: (mOf(r).kind === "sub" ? "ย่อย " : "") + mOf(r).no, code: code(r), status: r.del ? "ลบ" : MST[r.status][0], due: r.due ? dBE(r.due) : "" } : { status: r.del ? "ลบ" : MTS[r.status] || r.status || "", date: r.date ? dBE(r.date) : "", no: (r.kind === "sub" ? "ย่อย " : "") + r.no });

  /* ----- เชื่อม Google Sheet ----- */
  async function call(body) {
    const c = cfg(); if (!c.url) return null;
    const r = await fetch(c.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ token: c.token }, body)), redirect: "follow" });
    const j = await r.json(); if (!j.ok) throw new Error(j.error || "ชีตตอบกลับผิดพลาด"); return j;
  }
  const stamp = () => { const el = document.getElementById("mtStamp"); if (el) el.textContent = BUSY ? "กำลังเชื่อม Google Sheet…" : !cfg().url ? "เก็บในเครื่องนี้ (ยังไม่เชื่อม Google Sheet)" : ERR || (LAST ? `Google Sheet · ${new Date(LAST).toTimeString().slice(0, 5)}` : "Google Sheet"); };
  const refresh = () => { if (window.ntfBadge) ntfBadge(); const md = document.getElementById("modal"); if ((TAB === "meet" || TAB === "work") && (!md || md.hidden)) render(); };
  async function sync(quiet) {
    init(); if (BUSY) return;
    if (!cfg().url) { if (!quiet) toast("ยังไม่ได้เชื่อม Google Sheet — ข้อมูลเก็บในเครื่องนี้"); return; }
    BUSY = true; stamp(); let ch = 0;
    try {
      const j = await call({ action: "list" }), up = {};
      ["meetings", "actions"].forEach((k) => {
        const loc = new Map(M[k].map((x) => [x.id, x])), rem = new Map((j[k] || []).map((x) => [x.id, x]));
        rem.forEach((r, id) => { const l = loc.get(id); if (!l || (r.u || 0) > (l.u || 0)) { loc.set(id, r); ch++; } });
        M[k] = [...loc.values()]; up[k] = M[k].filter((x) => { const r = rem.get(x.id); return !r || (x.u || 0) > (r.u || 0); });
      });
      M.actions.forEach((a) => { if (!MST[a.status]) a.status = "pending"; });
      keep();
      const B = { meetings: up.meetings.map((x) => ({ rec: x, view: view("meetings", x) })), actions: up.actions.map((x) => ({ rec: x, view: view("actions", x) })) };
      if (B.meetings.length || B.actions.length) await call(Object.assign({ action: "bulk" }, B));
      ERR = ""; LAST = Date.now(); if (!quiet) toast(`ข้อมูลตรงกับ Google Sheet แล้ว${ch ? ` (รับใหม่ ${ch} รายการ)` : ""}`);
    } catch (e) { ERR = "เชื่อม Google Sheet ไม่ได้ — ใช้ข้อมูลในเครื่อง"; if (!quiet) toast(`${ERR}: ${e.message}`); }
    BUSY = false; stamp(); if (ch) refresh();
  }
  function put(k, rec, del) {
    init(); rec.u = Date.now(); if (del) rec.del = 1;
    const a = M[k], i = a.findIndex((x) => x.id === rec.id); if (i >= 0) a[i] = rec; else a.push(rec);
    keep(); render(); if (window.ntfBadge) ntfBadge();
    call({ action: "upsert", kind: k, rec, view: view(k, rec) }).then((r) => { if (r) LAST = Date.now(); toast(r ? "บันทึกลง Google Sheet แล้ว" : "บันทึกในเครื่องนี้แล้ว (ยังไม่ได้เชื่อม Google Sheet)"); stamp(); },
      () => toast("บันทึกในเครื่องแล้ว แต่ส่งขึ้น Google Sheet ไม่ได้ — กดปุ่มอัปเดตเพื่อส่งใหม่"));
  }

  /* ----- ลิงก์ไปหน้าที่เกี่ยวข้อง (เฟส 2 เพิ่มตัวกรองเส้นเงินใน link.filter : เก็บเลขบัญชี / รหัสกลุ่ม แล้วแปลงเป็นลำดับตอนกด) ----- */
  function mgo(l) {
    if (!l || !l.page) return; const f = l.filter, q = l.q || (f && f.q) || "";
    if (l.page === "ana") { const gi = (a) => (a || []).map((c) => DB.groups.findIndex((g) => g[0] === c)).filter((i) => i >= 0), ff = {};
      if (f) { ff.from = f.from; ff.to = f.to; ff.accs = (f.accs || []).map((n) => DB.accounts.findIndex((a) => dg(a.acc) === dg(n))).filter((i) => i >= 0); ff.gx = gi(f.gx); ff.cpg = gi(f.cpg); ff.cpa = f.cpa || []; ff.kinds = f.kinds || []; }
      anaGo(ff, q || null); if (f && (f.min || f.cpm)) { if (f.min) F.min = f.min; if (f.cpm) F.cpm = f.cpm; render(); } return; }
    if (l.page === "acct") { ACS = "tbl"; AXF = { g: "", st: "", fz: "", q, sort: "" }; return go("acct"); }
    if (l.page === "work" && q) { const S = xtS("work"); S.q = q; S.f = {}; S.cf = {}; if (typeof WKV !== "undefined") WKV = "all"; }
    go(l.page);
  }
  window.meetGo = mgo;
  const lkLab = (l) => l.label || tabOf(l.page)[1] + (l.q ? " · " + l.q : "");
  /* เฟส 2: ผูกตัวกรองของหน้าวิเคราะห์เส้นเงินกับคำสั่งการ — เก็บเลขบัญชี / รหัสกลุ่ม (ไม่เก็บลำดับ เพราะลำดับเปลี่ยนเมื่อสร้างข้อมูลใหม่) */
  const fSnap = () => { const gc = (S) => [...(S || [])].map((i) => (DB.groups[i] || [])[0]).filter(Boolean), o = { accs: [...F.accs].map((i) => (DB.accounts[i] || {}).acc).filter(Boolean), gx: gc(F.gx), cpg: gc(F.cpg), cpa: [...(F.cpa || [])], kinds: [...F.kinds] };
    if (F.from && F.from !== DB.lo) o.from = F.from; if (F.to && F.to !== DB.hi) o.to = F.to; if (F.min) o.min = F.min; if (F.q) o.q = F.q; if (F.cpm && F.cpm !== "raw") o.cpm = F.cpm; return o; };
  const fLab = (o) => { const nm = (c) => { const g = DB.groups.find((x) => x[0] === c); return g ? String(g[1]).split(" (")[0] : c; }, P = [];
    if (o.q) P.push(`"${o.q}"`); if (o.accs.length) P.push(o.accs.length === 1 ? ((DB.accounts.find((a) => a.acc === o.accs[0]) || {}).name || "") + " " + o.accs[0] : `${o.accs.length} บัญชี`);
    if (o.gx.length) P.push("ทั้งกลุ่ม " + o.gx.map(nm).join(", ")); if (o.cpg.length) P.push("คู่โอน " + o.cpg.map(nm).join(", ")); if (o.cpa && o.cpa.length) P.push("คู่โอน " + o.cpa.length + " บัญชี");
    if (o.from || o.to) P.push(`${dBE(o.from || DB.lo)} – ${dBE(o.to || DB.hi)}`); if (o.min) P.push(`ตั้งแต่ ${fmt0(o.min)} บาท`);
    return "เส้นเงิน: " + (P.join(" · ") || "ทุกรายการ"); };
  window.meetBind = function () {
    init(); if (typeof F === "undefined" || !F) return;
    const A = live("actions").filter((a) => a.status !== "done").sort((a, b) => (+mOf(b).no || 0) - (+mOf(a).no || 0) || (a.seq || 0) - (b.seq || 0));
    if (!A.length) return toast("ยังไม่มีคำสั่งการที่ยังไม่เสร็จ — เพิ่มคำสั่งการในหน้า ประชุม / คำสั่งการ ก่อน");
    const f = fSnap();
    openModal(`<h3>ผูกตัวกรองนี้กับคำสั่งการ</h3><p class="muted mnote">เก็บตัวกรองของหน้าวิเคราะห์ตอนนี้เป็นลิงก์ของคำสั่งการ — กดลิงก์ในตารางคำสั่งการแล้วหน้านี้จะเปิดพร้อมตัวกรองชุดเดิม</p>
      <label>คำสั่งการ</label><select id="mbA">${A.map((a) => `<option value="${a.id}">${esc(code(a))} · ${cut(a.text, 80)}</option>`).join("")}</select>
      <label>ชื่อลิงก์</label><input id="mbL" value="${esc(fLab(f))}">
      <div class="modal-foot"><button class="btn o" id="mCancel">ยกเลิก</button><button class="btn" id="mSave">ผูกลิงก์</button></div>`);
    $("#mCancel").onclick = closeModal;
    $("#mSave").onclick = () => { const old = M.actions.find((a) => a.id === $("#mbA").value); if (!old) return; const it = JSON.parse(JSON.stringify(old));
      it.links = (it.links || []).filter((l) => l && l.page).concat([{ page: "ana", label: $("#mbL").value.trim() || fLab(f), q: f.q || "", filter: f }]);
      it.history = (it.history || []).slice(-39).concat([{ at: isoNow(), f: "ลิงก์", o: "", n: it.links[it.links.length - 1].label }]); closeModal(); put("actions", it); };
  };

  /* ----- แบบฟอร์ม ----- */
  const fIn = (k, l, v, t, ex) => `<label>${l}</label><input data-k="${k}" type="${t || "text"}" value="${esc(v == null ? "" : v)}" ${ex || ""}>`;
  const fTa = (k, l, v) => `<label>${l}</label><textarea data-k="${k}">${esc(v || "")}</textarea>`;
  const fSel = (k, l, v, opts) => `<label>${l}</label><select data-k="${k}">${opts.map(([o, t]) => `<option value="${esc(o)}"${String(v) === String(o) ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  const grab = (o) => { $$("[data-k]", $("#modalBox")).forEach((e) => (o[e.dataset.k] = e.value.trim())); return o; };
  function mtEdit(id) {
    init(); const old = id ? M.meetings.find((x) => x.id === id) : null, MS = live("meetings");
    const nxt = (kd) => MS.filter((x) => (x.kind || "") === kd).reduce((s, x) => Math.max(s, +x.no || 0), 0) + 1;
    const it = old ? Object.assign({ kind: "" }, old) : { id: uid("m"), no: nxt(""), kind: "", date: today(), time: "", chair: (MS.slice().sort((a, b) => b.no - a.no)[0] || {}).chair || "", place: "", attendees: "", status: "held", summary: "" };
    openModal(`<h3>${old ? "แก้ไข" : "เพิ่ม"} — การประชุม</h3>${fSel("kind", "ประเภทการประชุม", it.kind || "", Object.entries(MKD))}<div class="mgrid">${fIn("no", "ครั้งที่", it.no, "number", 'min="1"')}${fIn("date", `วันที่ประชุม <small class="muted" id="mBE1">${dBE(it.date)}</small>`, it.date, "date")}${fIn("time", "เวลา", it.time, "time")}</div>
      ${fIn("chair", "ประธานที่ประชุม", it.chair)}${fIn("place", "สถานที่", it.place)}${fTa("attendees", "ผู้เข้าประชุม", it.attendees)}${fSel("status", "สถานะ", it.status, Object.entries(MTS))}${fTa("summary", "สรุป / บันทึกการประชุม", it.summary)}
      <div class="modal-foot">${old ? '<button class="btn o" id="mDel">ลบ</button>' : ""}<button class="btn o" id="mCancel">ยกเลิก</button><button class="btn" id="mSave">บันทึก</button></div>`);
    $('#modalBox [data-k="date"]').oninput = (e) => ($("#mBE1").textContent = dBE(e.target.value));
    if (!old) $('#modalBox [data-k="kind"]').onchange = (e) => ($('#modalBox [data-k="no"]').value = nxt(e.target.value));   // ประชุมย่อยนับเลขครั้งแยกชุด
    $("#mCancel").onclick = closeModal;
    $("#mSave").onclick = () => { grab(it); it.no = +it.no || 0; if (!it.no || !it.date) return toast("ใส่ครั้งที่และวันที่ประชุมก่อน");
      if (MS.some((x) => x.id !== it.id && +x.no === it.no && (x.kind || "") === (it.kind || "")) && !confirm(`มี${mLab(it)} อยู่แล้ว บันทึกซ้ำเลขเดิมหรือไม่?`)) return; closeModal(); if (!old) xtS("meetA").f.mt = new Set([mLab(it)]); put("meetings", it); };
    if (old) $("#mDel").onclick = () => { const n = live("actions").filter((a) => a.meeting_id === it.id).length;
      if (n) return toast(`ลบไม่ได้ — การประชุมนี้มีคำสั่งการ ${n} รายการ (ลบหรือย้ายคำสั่งการก่อน)`); if (confirm("ลบการประชุมนี้?")) { closeModal(); put("meetings", it, true); } };
  }
  function acEdit(id, mid) {
    init(); const MS = live("meetings").sort((a, b) => b.no - a.no);
    if (!MS.length) { toast("สร้างการประชุมก่อน แล้วจึงเพิ่มคำสั่งการ"); return mtEdit(); }
    const old = id ? M.actions.find((x) => x.id === id) : null, it = old ? JSON.parse(JSON.stringify(old)) : { id: uid("a"), meeting_id: mid || MS[0].id, seq: 0, text: "", assignee: "", due: "", category: "", status: "pending", result: "", issues: "", links: [], history: [] };
    const own = [...new Set(live("actions").map((a) => a.assignee).filter(Boolean))], cats = [...new Set(MCAT.concat(live("actions").map((a) => a.category).filter(Boolean)))];
    const pages = [["", "+ เพิ่มลิงก์ไปหน้า…"]].concat(TABS.filter((t) => !["home", "charges", "meet"].includes(t[0])).map((t) => [t[0], t[1]]));
    const nt = () => note(Object.assign({}, it, { meeting_id: $('#modalBox [data-k="meeting_id"]').value, due: $('#modalBox [data-k="due"]').value }));
    openModal(`<h3>${old ? `แก้ไข — คำสั่งการ ${esc(code(old))}` : "เพิ่ม — คำสั่งการ"}</h3>
      ${fSel("meeting_id", "การประชุม", it.meeting_id, MS.map((x) => [x.id, `${mLab(x)} · ${dBE(x.date)}${x.chair ? " · " + x.chair : ""}`]))}
      ${fTa("text", "คำสั่งการ / สิ่งที่ต้องทำ / ประเด็นคำถาม", it.text)}
      <div class="mgrid">${fIn("assignee", "ผู้รับผิดชอบ", it.assignee, "text", 'list="dl_mas"')}${fIn("due", `กำหนดส่งงาน <small class="muted" id="mBE2">${dBE(it.due)}</small>`, it.due, "date")}${fIn("category", "หมวดงาน", it.category, "text", 'list="dl_mcat" placeholder="เลือกหรือพิมพ์เอง"')}</div>
      <datalist id="dl_mas">${own.map((o) => `<option value="${esc(o)}">`).join("")}</datalist><datalist id="dl_mcat">${cats.map((o) => `<option value="${esc(o)}">`).join("")}</datalist>
      ${fSel("status", "สถานะการดำเนินการ", it.status, Object.entries(MST).map(([k, v]) => [k, v[0]]))}
      ${fTa("result", "ผลดำเนินการ / คำตอบ", it.result)}${fTa("issues", "ปัญหา อุปสรรค และข้อเสนอแนะ", it.issues)}
      <label>ลิงก์ไปหน้าที่เกี่ยวข้อง</label><div class="mlks" id="mLks"></div>
      <div class="mgrid two"><div><select id="mLkP" aria-label="เพิ่มลิงก์ไปหน้า">${pages.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select></div>
        <div><input id="mLkQ" placeholder="คำค้นที่ใส่ให้เมื่อกดลิงก์ (ชื่อ / เลขบัญชี)" aria-label="คำค้นของลิงก์"></div></div>
      <p class="muted mnote" id="mNote"></p>
      ${old && (old.history || []).length ? `<details class="mhist"><summary>ประวัติการแก้ไข ${old.history.length} ครั้ง</summary>${old.history.slice().reverse().map((h) => `<div><small class="muted">${esc(h.at)}</small> ${esc(h.f)}: <s>${esc(h.o || "(ว่าง)")}</s> → ${esc(h.n || "(ว่าง)")}</div>`).join("")}</details>` : ""}
      <div class="modal-foot">${old ? '<button class="btn o" id="mDel">ลบ</button>' : ""}${window.meetAnswer ? `<button class="btn o" id="mAi" title="ให้ผู้ช่วย AI ค้นข้อมูลคดีแล้วเติมช่อง ผลดำเนินการ / ปัญหา — ตรวจก่อนกดบันทึก">${IC("bulb", 16)} ให้ AI ตอบจากฐานข้อมูล</button>` : ""}<button class="btn o" id="mCancel">ยกเลิก</button><button class="btn" id="mSave">บันทึก</button></div>`);
    if ($("#mAi")) $("#mAi").onclick = () => meetAnswer($("#modalBox"));
    const un = () => ($("#mNote").textContent = "หมายเหตุ: " + nt()); un();
    it.links = (it.links || []).filter((l) => l && l.page);
    const drawL = () => ($("#mLks").innerHTML = it.links.map((l, i) => `<span class="chip">${IC(tabOf(l.page)[2], 14)} ${esc(lkLab(l))}<button type="button" class="lkx" data-lkdel="${i}" title="เอาลิงก์นี้ออก" aria-label="เอาลิงก์นี้ออก">✕</button></span>`).join("") || '<span class="muted mnote">ยังไม่มีลิงก์ — เลือกหน้าด้านล่าง หรือกดปุ่มผูกตัวกรองในหน้าวิเคราะห์เส้นเงิน</span>'); drawL();
    $("#mLks").onclick = (e) => { const b = e.target.closest("[data-lkdel]"); if (b) { it.links.splice(+b.dataset.lkdel, 1); drawL(); } };
    $('#modalBox [data-k="due"]').oninput = (e) => { $("#mBE2").textContent = dBE(e.target.value); un(); };
    $('#modalBox [data-k="meeting_id"]').onchange = un;
    $("#mCancel").onclick = closeModal;
    $("#mSave").onclick = () => { grab(it); if (!it.text) return toast("ใส่คำสั่งการ / สิ่งที่ต้องทำก่อน");
      if (!old || old.meeting_id !== it.meeting_id) it.seq = M.actions.filter((a) => a.meeting_id === it.meeting_id && a.id !== it.id).reduce((s, a) => Math.max(s, a.seq || 0), 0) + 1;
      const pg = $("#mLkP").value, lq = $("#mLkQ").value.trim(); if (pg) it.links = it.links.concat([{ page: pg, q: lq }]);
      hist(old, it); closeModal(); put("actions", it); };
    if (old) $("#mDel").onclick = () => { if (confirm("ลบคำสั่งการนี้?")) { closeModal(); put("actions", it, true); } };
  }
  function hist(old, it) { if (!old) return; it.history = (it.history || []).slice(-39); const lab = (f, v) => (f === "status" && MST[v] ? MST[v][0] : f === "due" ? dBE(v) : String(v || "").slice(0, 160));
    HKEYS.forEach(([f, l]) => { if ((old[f] || "") !== (it[f] || "")) it.history.push({ at: isoNow(), f: l, o: lab(f, old[f]), n: lab(f, it[f]) }); }); }
  function mSet() {
    const c = cfg(), o = LS.get("cib_meetws") || {};
    openModal(`<h3>เชื่อม Google Sheet การประชุม</h3>
      <ol class="msteps"><li>สร้าง Google Sheet ใหม่ › ส่วนขยาย › Apps Script › วางโค้ด (ปุ่มคัดลอกด้านล่าง)</li><li>การตั้งค่าโปรเจ็กต์ › คุณสมบัติของสคริปต์ › เพิ่ม TOKEN = ข้อความลับยาว ๆ ที่ตั้งเอง</li><li>ทำให้ใช้งานได้ › เว็บแอป › เรียกใช้ในฐานะ: ฉัน / ผู้มีสิทธิ์เข้าถึง: ทุกคน › คัดลอก URL ที่ลงท้าย /exec</li><li>วาง URL และโทเคนในช่องด้านล่าง แล้วกดบันทึก</li></ol>
      <label>URL Web App</label><input id="mwU" value="${esc(o.url || c.url)}" placeholder="https://script.google.com/macros/s/…/exec">
      <label>โทเคน</label><input id="mwT" value="${esc(o.token || c.token)}" autocomplete="off">
      <p class="muted mnote">ค่านี้เก็บในเครื่องนี้ — ถ้าต้องการให้ทุกเครื่องในทีมเชื่อมอัตโนมัติ แจ้งผู้ดูแลใส่ค่าในไฟล์ตั้งค่าของเว็บแอพแล้วสร้างข้อมูลใหม่ · ยังไม่เชื่อม = ข้อมูลประชุมอยู่ในเครื่องนี้เครื่องเดียว</p>
      <div class="modal-foot"><button class="btn o" id="mwC">คัดลอกโค้ด Apps Script</button><button class="btn o" id="mCancel">ยกเลิก</button><button class="btn" id="mSave">บันทึกและเชื่อม</button></div>`);
    $("#mCancel").onclick = closeModal;
    $("#mwC").onclick = () => { const ok = () => toast("คัดลอกโค้ด Apps Script แล้ว"), dl = () => download("Apps Script ประชุมและคำสั่งการ.gs", MEET_GS, "text/plain"); if (navigator.clipboard) navigator.clipboard.writeText(MEET_GS).then(ok, dl); else dl(); };
    $("#mSave").onclick = () => { LS.set("cib_meetws", { url: $("#mwU").value.trim(), token: $("#mwT").value.trim() }); closeModal(); stamp(); sync(false); };
  }

  /* ----- หน้า ----- */
  const cut = (s, n) => { s = String(s || ""); return esc(s.length > n ? s.slice(0, n - 1) + "…" : s); };
  window.pMeet = function () {
    init(); const m = $("#main"), MS = live("meetings").sort((a, b) => b.no - a.no || String(b.date).localeCompare(String(a.date))), S = xtS("meetA"), so = { over: 0, soon: 1, ok: 2, none: 3, fin: 4 };
    const A = live("actions").sort((a, b) => so[dueG(a)] - so[dueG(b)] || (a.status === "done") - (b.status === "done") || String(a.due || "9").localeCompare(String(b.due || "9")) || (+mOf(b).no || 0) - (+mOf(a).no || 0) || (a.seq || 0) - (b.seq || 0));
    const n = (k) => A.filter((a) => a.status === k).length, nd = (k) => A.filter((a) => dueG(a) === k).length, pct = A.length ? Math.round(n("done") / A.length * 100) : 0;
    if (Date.now() - LAST > 120000 && cfg().url && !BUSY) setTimeout(() => sync(true), 50);
    m.innerHTML = `<div class="ahd"><h2>${IC("users")} ประชุมและคำสั่งการ <small id="mtStamp"></small> ${ibx("sync", "ดึงข้อมูลล่าสุดจาก Google Sheet", 'data-msync="1"')}${ibx("gear", "เชื่อม Google Sheet การประชุม", 'data-mset="1"')}${infoI("บันทึกการประชุมและคำสั่งการของผู้บังคับบัญชา ติดตามเป็นงานค้างจนเสร็จ · เชื่อม Google Sheet แล้วทุกเครื่องในทีมเห็นข้อมูลชุดเดียวกัน (แก้พร้อมกัน 2 เครื่อง รายการที่บันทึกหลังสุดเป็นค่าที่ใช้) · ยังไม่เชื่อม = เก็บในเครื่องนี้ · คำสั่งการขึ้นในหน้างานและกระดิ่งแจ้งเตือนเมื่อใกล้หรือเกินกำหนด")}</h2>
      <span class="frow"><button class="btn o" data-mnew="1">+ ประชุม</button><button class="btn" data-anew="1">+ คำสั่งการ</button></span></div>
    <div class="wksum mtlg" title="เสร็จสิ้น ${pct}% ของคำสั่งการทั้งหมด"><span class="lg">${Object.entries(MST).filter(([k]) => n(k)).map(([k, v]) => `<button class="chip gchip" data-mst="${k}" style="--c:${v[2]}"><span class="dot" style="background:${v[2]}"></span>${v[0]} <b>${fmt0(n(k))}</b></button>`).join("")}${[["over", smc("red", "#B3261E")], ["soon", smc("yel", "#E0A800")]].filter(([k]) => nd(k)).map(([k, c]) => `<button class="chip gchip" data-mdue="${k}" style="--c:${c}">${IC(k === "over" ? "warn" : "clock", 14)} ${DUEL[k]} <b>${fmt0(nd(k))}</b></button>`).join("")}</span></div>
    <div class="acards mtc">${MS.map((x) => { const v = A.filter((a) => a.meeting_id === x.id), d = v.filter((a) => a.status === "done").length;
      return `<button class="acard" data-mmt="${esc(mLab(x))}" style="--c:#00264D"><span class="aic">${IC("cal", 24)}</span><span class="acv">${esc(mLab(x))}</span><span class="acl">${dBE(x.date)}${x.chair ? " · " + esc(x.chair) : ""}${x.kind === "sub" ? " · ไม่เป็นทางการ" : ""}</span><span class="acs">คำสั่งการ ${v.length} · เสร็จ ${d}</span><span class="abar"><i style="width:${v.length ? d / v.length * 100 : 0}%"></i></span></button>`; }).join("") || '<p class="muted">ยังไม่มีการประชุม</p>'}</div>
    <div id="mtSel"></div><div id="mtX"></div>`;
    stamp();
    const dueH = (a) => { if (!a.due) return '<span class="muted">–</span>'; const k = dueK(a), d = dDiff(a.due);
      return `<b>${dBE(a.due)}</b>${k === "over" ? `<br><span class="badge r">เกิน ${-d} วัน</span>` : k === "soon" ? `<br><span class="badge y">${d === 0 ? "ครบกำหนดวันนี้" : `อีก ${d} วัน`}</span>` : ""}`; };
    const lkH = (a) => (a.links || []).filter((l) => l.page).map((l, i) => `<button class="chip" data-mgo="${a.id}|${i}" title="เปิดหน้าที่เกี่ยวข้อง">${IC(tabOf(l.page)[2], 14)} ${esc(lkLab(l))}</button>`).join(" ");
    const sel = () => { const F_ = S.f.mt, x = F_ && F_.size === 1 ? MS.find((q) => mLab(q) === [...F_][0]) : null, el = $("#mtSel"); if (!el) return;
      el.innerHTML = x ? `<div class="card msel"><div class="mselh"><b>การ${x.kind === "sub" ? "" : "ประชุม"}${esc(mLab(x))}</b>${x.kind === "sub" ? '<span class="badge y">ไม่เป็นทางการ</span>' : ""}<span class="badge">${MTS[x.status] || ""}</span><span class="frow"><button class="chip" data-medit="${x.id}">${IC("edit", 14)} แก้ไข</button><button class="chip" data-aadd="${x.id}">${IC("plus", 14)} คำสั่งการ</button>${window.meetPres ? `<button class="chip mhot" data-mpres="${x.id}" title="นำเสนอตามระเบียบวาระ 1–5 (งานค้างจากครั้งก่อนขึ้นวาระ 3 เอง)">${IC("play", 14)} นำเสนอ</button>` : ""}${window.meetSrc ? `<button class="chip mhot" data-msrc="${x.id}" title="วางบันทึกการประชุม แนบไฟล์ อัดเสียง แล้วให้ AI สกัดคำสั่งการ">${IC("doc", 14)} บันทึก / อัดเสียง / AI</button>` : ""}</span></div>
        <div class="muted">${[dBE(x.date) + (x.time ? " เวลา " + esc(x.time) + " น." : ""), x.chair ? "ประธาน " + esc(x.chair) : "", x.place ? esc(x.place) : ""].filter(Boolean).join(" · ")}</div>${x.attendees ? `<div class="mnote">ผู้เข้าประชุม: ${esc(x.attendees)}</div>` : ""}${x.summary ? `<div class="msum">${esc(x.summary)}</div>` : ""}${x.text || (x.sources || []).length ? `<div class="mnote">${IC("doc", 13)} บันทึกการประชุม ${fmt0((x.text || "").length)} ตัวอักษร${(x.sources || []).length ? ` · ไฟล์แนบ ${x.sources.length}` : ""}</div>` : ""}</div>` : ""; };
    const X = xtMount($("#mtX"), { id: "meetA", title: "ตารางคำสั่งการและงานค้าง", ph: "ค้นหาคำสั่งการ / รหัสงาน / ผู้รับผิดชอบ / ผลดำเนินการ", rows: A, xl: "ตารางคำสั่งการและงานค้าง (ตามตัวกรอง)",
      search: (a) => `${code(a)} ${a.text} ${a.assignee} ${a.category} ${a.result} ${a.issues} ${MST[a.status][0]} ${note(a)}`,
      cols: [["รหัสงาน / ครั้งที่", (a) => code(a), "t", (a) => `<b>${esc(code(a))}</b><br><small class="muted">${esc(mLab(mOf(a)))}${mOf(a).date ? " · " + dBE(mOf(a).date) : ""}</small>`],
        ["คำสั่งการ / สิ่งที่ต้องทำ", (a) => a.text, "t", (a) => `<div class="mtx mtw"><b>${cut(a.text, 260)}</b>${a.category ? `<br><span class="badge">${esc(a.category)}</span>` : ""}</div>`],
        ["ผู้รับผิดชอบ", (a) => a.assignee || "", "t"], ["กำหนดส่งงาน", (a) => a.due || "", "d", dueH],
        ["สถานะ", (a) => MST[a.status][0], "t", (a) => `<select class="pill fsel mstsel" data-mst2="${a.id}" style="--c:${MST[a.status][2]}" aria-label="สถานะการดำเนินการ">${Object.entries(MST).map(([k, v]) => `<option value="${k}"${a.status === k ? " selected" : ""}>${v[0]}</option>`).join("")}</select>`],
        ["ผลดำเนินการ / คำตอบจาก AI", (a) => a.result || "", "t", (a) => `<div class="mtx">${cut(a.result, 260)}</div>`],
        ["ปัญหา อุปสรรค และข้อเสนอแนะ", (a) => a.issues || "", "t", (a) => `<div class="mtx">${cut(a.issues, 200)}</div>`],
        ["หมายเหตุ", (a) => note(a), "t", (a) => `<div class="mtx mnote">${esc(note(a))}</div>`],
        ["ลิงก์", () => "", "x", lkH]].filter((c, i) => i < 2 || c[0] === "สถานะ" || (c[0] === "ลิงก์" ? A.some((a) => (a.links || []).some((l) => l.page)) : A.some((a) => String(c[1](a) || "").trim()))),   // M1 รอบมินิมอล 6 ธ.ค. 69: ซ่อนคอลัมน์ที่ว่างทุกแถว
      facets: [["mt", "ทุกครั้งที่ประชุม", (a) => mLab(mOf(a)), [...new Map(MS.map((x) => [mLab(x), [mLab(x), `${mLab(x)} · ${dBE(x.date)}`]])).values()]],
        ["st", "ทุกสถานะ", (a) => a.status, Object.entries(MST).filter(([k]) => n(k)).map(([k, v]) => [k, v[0], v[2]])],
        ["due", "ทุกกำหนดส่ง", dueG, Object.entries(DUEL).filter(([k]) => nd(k)).map(([k, l]) => [k, l])],
        ["own", "ทุกผู้รับผิดชอบ", (a) => a.assignee || "(ยังไม่ระบุ)"], ["cat", "ทุกหมวดงาน", (a) => a.category || "(ไม่ระบุ)"]],
      rowAttr: (a) => `class="click${dueK(a) ? " mdue-" + dueK(a) : ""}" data-mid="${a.id}"`,
      onRow: (a, e) => { if (!e.target.closest("button,select,a")) acEdit(a.id); },
      onUpdate: () => { $$("[data-mst]", m).forEach((b) => b.classList.toggle("on", !!(S.f.st && S.f.st.has(b.dataset.mst)))); $$("[data-mdue]", m).forEach((b) => b.classList.toggle("on", !!(S.f.due && S.f.due.has(b.dataset.mdue))));
        $$("[data-mmt]", m).forEach((b) => b.classList.toggle("on", !!(S.f.mt && S.f.mt.has(b.dataset.mmt)))); sel(); },
      note: "1 แถว = 1 คำสั่งการ · เรียง เกินกำหนด → ใกล้ครบกำหนด → ยังไม่ถึงกำหนด → ไม่ได้กำหนดวัน → ตอบได้แล้ว / เสร็จสิ้น · แถวสีแดง = เกินกำหนด สีเหลือง = เหลือไม่เกิน 3 วัน · กดแถว = แก้ไขทุกช่อง (ผลดำเนินการ ปัญหา ลิงก์) · หมายเหตุสร้างอัตโนมัติจากครั้งที่ประชุมและกำหนดส่ง" });
    if (FOCUS) { const tr = m.querySelector(`tr[data-mid="${FOCUS}"]`); FOCUS = ""; if (tr) { tr.classList.add("nhit"); tr.scrollIntoView({ block: "center" }); } }
    m.onchange = (e) => { const s = e.target.closest("[data-mst2]"); if (!s) return; const old = M.actions.find((a) => a.id === s.dataset.mst2); if (!old) return; setSt(old.id, s.value); };
    m.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.msync) return sync(false); if (d.mset) return mSet(); if (d.mnew) return mtEdit(); if (d.medit) return mtEdit(d.medit); if (d.aadd) return acEdit("", d.aadd); if (d.msrc && window.meetSrc) return meetSrc(d.msrc); if (d.mpres && window.meetPres) return meetPres(d.mpres);
      if (d.anew) { const F_ = S.f.mt, x = F_ && F_.size === 1 ? MS.find((q) => mLab(q) === [...F_][0]) : null; return acEdit("", x ? x.id : ""); }
      if (d.mgo) { const [id, i] = d.mgo.split("|"), a = M.actions.find((q) => q.id === id); return mgo(a && (a.links || []).filter((l) => l.page)[+i]); }
      if (d.mst != null && b.matches("[data-mst]")) { xtSet("meetA", "st", d.mst, true); return X.upd(); }
      if (d.mdue) { xtSet("meetA", "due", d.mdue, true); return X.upd(); }
      if (d.mmt) { xtSet("meetA", "mt", d.mmt, true); return X.upd(); } };
  };

  /* ----- ใช้จากหน้าอื่น ----- */
  window.meetWork = () => live("actions").sort((a, b) => String(a.due || "9").localeCompare(String(b.due || "9"))).map((a) => ({ type: "คำสั่งการผู้บังคับบัญชา", ic: "users", title: `${code(a)} ${a.text}`, detail: [a.result ? "ผล: " + a.result : "", a.issues ? "ปัญหา: " + a.issues : "", note(a)].filter(Boolean).join(" · "),
    own: a.assignee || "", date: a.due || "", stx: MST[a.status][0] + (dueK(a) === "over" ? " · เกินกำหนด" : ""), st: MWS[a.status], mid: a.id, late: dueK(a) === "over" }));
  window.meetDue = () => live("actions").filter((a) => dueK(a)).map((a) => ({ id: a.id, code: code(a), text: a.text, own: a.assignee || "", due: a.due, days: dDiff(a.due), over: dueK(a) === "over", dueBE: dBE(a.due) }))
    .sort((a, b) => a.days - b.days);
  window.meetFocus = (id) => { init(); const S = xtS("meetA"); S.q = ""; S.f = {}; S.cf = {}; FOCUS = id; go("meet"); };
  window.meetSync = sync;
  function putMany(k, recs) {                                              // บันทึกหลายระเบียนรอบเดียว (รายการที่ AI สกัด)
    init(); const now = Date.now(); recs.forEach((rec, i) => { rec.u = now + i; const j = M[k].findIndex((x) => x.id === rec.id); if (j >= 0) M[k][j] = rec; else M[k].push(rec); });
    keep(); render(); if (window.ntfBadge) ntfBadge();
    call({ action: "bulk", [k]: recs.map((rec) => ({ rec, view: view(k, rec) })) }).then((r) => { if (r) LAST = Date.now(); stamp(); }, () => toast("บันทึกในเครื่องแล้ว แต่ส่งขึ้น Google Sheet ไม่ได้ — กดปุ่มอัปเดตเพื่อส่งใหม่"));
  }
  const setSt = (id, st) => { const old = M.actions.find((a) => a.id === id); if (!old || !MST[st] || old.status === st) return; const it = JSON.parse(JSON.stringify(old)); it.status = st; hist(old, it); put("actions", it); };
  window.meetCore = { get M() { return init(); }, live, put, putMany, mOf, code, mLab, dBE, today, uid, MST, MCAT, note, lkLab, setSt };   // สำหรับ meetx.js (นำเข้า / AI) และโหมดนำเสนอ

  /* โค้ด Apps Script ของชีตการประชุม (สำเนาอยู่ที่ webapp/apps_script/meet.gs) — แท็บ meetings / actions : คอลัมน์อ่านง่าย + คอลัมน์ json (แบ่งท่อนละ 45,000 ตัวอักษรต่อช่อง) */
  const MEET_GS = `/* ฐานข้อมูลการประชุมและคำสั่งการ (Google Sheet ใหม่ของหน่วย)
   1) สร้าง Google Sheet ใหม่ > ส่วนขยาย > Apps Script > วางโค้ดนี้แทนของเดิม
   2) การตั้งค่าโปรเจ็กต์ > คุณสมบัติของสคริปต์ > เพิ่ม TOKEN = ข้อความลับยาว ๆ ที่ตั้งเอง
   3) ทำให้ใช้งานได้ > การทำให้ใช้งานได้รายการใหม่ > เว็บแอป > เรียกใช้ในฐานะ: ฉัน / ผู้มีสิทธิ์เข้าถึง: ทุกคน > คัดลอก URL (ลงท้าย /exec)
   4) ในเว็บแอพ หน้า ประชุม > ปุ่มรูปเฟือง วาง URL + โทเคน
   แท็บ meetings / actions สร้างเองเมื่อมีข้อมูลครั้งแรก ; คอลัมน์ json (และคอลัมน์ถัดไป) คือข้อมูลจริง ห้ามแก้มือ — คอลัมน์ก่อนหน้าไว้อ่านเท่านั้น */
var T = { meetings: ['id', 'no', 'date', 'chair', 'place', 'status', 'summary', 'updated', 'json'],
  actions: ['id', 'meeting_no', 'code', 'text', 'assignee', 'due', 'category', 'status', 'result', 'issues', 'updated', 'json'] };
var CH = 45000;
function sh_(k) { var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(k) || ss.insertSheet(k); if (s.getLastRow() === 0) { s.appendRow(T[k]); s.setFrozenRows(1); } return s; }
function join_(r) { return r.map(function (x) { x = String(x); return x.charAt(0) === '~' ? x.slice(1) : ''; }).join(''); }
function all_(k) { var s = sh_(k), n = s.getLastRow(), c = T[k].length; if (n < 2) return [];
  return s.getRange(2, c, n - 1, Math.max(1, s.getLastColumn() - c + 1)).getValues().map(function (r) { try { return JSON.parse(join_(r)); } catch (e) { return null; } }).filter(function (x) { return x && x.id; }); }
function safe_(x) { x = x == null ? '' : String(x).slice(0, 4000); return /^[=+\\-@]/.test(x) ? ' ' + x : x; }
function put_(k, it, now) { var rec = it.rec, v = it.view || {}, s = sh_(k), C = T[k], c = C.length, n = s.getLastRow();
  var ids = n > 1 ? s.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [], i = ids.indexOf(String(rec.id)), row = i >= 0 ? i + 2 : n + 1;
  var w = Math.max(1, s.getLastColumn() - c + 1);
  if (i >= 0) { try { var old = JSON.parse(join_(s.getRange(row, c, 1, w).getValues()[0])); if ((old.u || 0) > (rec.u || 0)) return 0; } catch (e) { } s.getRange(row, c, 1, w).clearContent(); }
  var js = JSON.stringify(rec), line = C.slice(0, c - 1).map(function (f) { return safe_(f === 'updated' ? now : v[f] != null ? v[f] : rec[f]); });
  for (var p = 0; p < js.length; p += CH) line.push('~' + js.substr(p, CH));
  if (row > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 50);
  if (line.length > s.getMaxColumns()) s.insertColumnsAfter(s.getMaxColumns(), line.length - s.getMaxColumns());
  s.getRange(row, 1, 1, line.length).setNumberFormat('@').setValues([line]); return 1; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var b = JSON.parse(e.postData.contents || '{}'), tok = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!tok || b.token !== tok) return out_({ ok: false, error: 'โทเคนไม่ถูกต้อง' });
    lock.waitLock(20000);
    var now = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
    if (b.action === 'list') return out_({ ok: true, meetings: all_('meetings'), actions: all_('actions') });
    if (b.action === 'upsert') { if (!T[b.kind] || !b.rec || !b.rec.id) return out_({ ok: false, error: 'ข้อมูลไม่ครบ' }); return out_({ ok: true, n: put_(b.kind, { rec: b.rec, view: b.view }, now) }); }
    if (b.action === 'bulk') { var n = 0; ['meetings', 'actions'].forEach(function (k) { (b[k] || []).forEach(function (it) { if (it && it.rec && it.rec.id) n += put_(k, it, now); }); }); return out_({ ok: true, n: n }); }
    return out_({ ok: false, error: 'ไม่รู้จักคำสั่ง' });
  } catch (err) { return out_({ ok: false, error: String(err) }); } finally { try { lock.releaseLock(); } catch (e2) { } }
}
function doGet() { return out_({ ok: false, error: 'ใช้ POST เท่านั้น' }); }
`;
  window.MEET_GS = MEET_GS;
})();
