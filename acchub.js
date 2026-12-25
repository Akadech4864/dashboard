/* หน้า บัญชี / บุคคล = ที่เดียวของเรื่องบัญชี (ผู้ใช้สั่ง 10 ธ.ค. 69 "ผนวกรวมเรื่องบัญชีมารวมในหน้า บัญชี/บุคคล … กดดูรายละเอียดแต่ละบัญชี ตามหมายเหตุ ตามตารางพยานในหน้าแผนงาน … ลดความซ้ำซ้อน")
   หน้าต่างรายละเอียดบัญชี (accDetail ใน app.js) ต่อท้ายด้วย accHub(r) :
     1) ทะเบียนขอข้อมูล = แถวของบัญชีนี้ในแท็บ "คุมบัญชี" ของชีตแผนสั่งการ (ทุกคอลัมน์ที่ไม่ใช่ข้อมูลส่วนบุคคล) แก้ไขได้รายช่อง -> บันทึกลงชีต (cellSet ; อ่านแท็บสดก่อนเขียน)
        หมายเหตุที่มีลิงก์ #why = ปุ่ม ดูเส้นเงิน ; บัญชีที่ยังไม่อยู่ในแท็บ = ปุ่ม เพิ่มเข้ารายการขอ statement
     2) เป้าหมาย / พยานที่เกี่ยวข้อง = แถวในแท็บ เป้าหมาย-พยาน ที่กล่าวถึงเลขบัญชี / ชื่อบัญชีนี้
     3) งานที่เกี่ยวข้อง = งานในแผนสั่งการที่กล่าวถึงเลขบัญชี / ชื่อบัญชีนี้ (กด = รายละเอียดงาน)
   แท็บ คุมบัญชี จึงไม่อยู่ในเมนูของหน้าแผนงานแล้ว (planx.js ชี้มาหน้านี้) ; การจับคู่ด้วยชื่อเป็นการช่วยค้น ไม่ใช่การยืนยันตัวบุคคล ; ห้ามเขียนชื่อบุคคล / คดี / ลิงก์ในไฟล์นี้ */
(() => {
  const E = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dgt = (s) => String(s || "").replace(/\D/g, ""), k0 = (s) => dgt(s).replace(/^0+/, "");
  const PRIV = /บัตรประ|ประจำตัว|13\s*หลัก|วันเกิด|IMEI|ทะเบียนรถ|^อายุ$|มือถือ|โทรศัพท์|เบอร์|ที่อยู่/i, LOCK = /^ลำดับ|^เลขบัญชี$|^บัญชีธนาคาร|^ธนาคาร$|^ชื่อบัญชี/;
  const TT = /^(นาย|นางสาว|นาง|น\.ส\.|ด\.ช\.|ด\.ญ\.|MR\.?|MRS\.?|MISS|MS\.?|บจก\.?|บริษัท|หจก\.?|บจ\.?|ห้างหุ้นส่วนจำกัด)\s*/i;
  const tabs = () => (typeof DB !== "undefined" && DB && DB.plan && DB.plan.tabs) || [];
  const rowsOf = (t) => (typeof pshRows === "function" ? pshRows(t.gid) : (t.rows || []).map((r) => r.map((x) => String(x ?? "").trim())));
  const wsOk = () => { try { const W = typeof pldWs === "function" ? pldWs() : {}; return !!(W.url && W.token); } catch (e) { return false; } };
  const ctlTab = () => ctlTabOf(tabs());
  function ctlRow(acc) {   // { t, R, hi, H, row (เลขแถวในชีต), r }
    const t = ctlTab(); if (!t) return null; const R = rowsOf(t), hi = R.findIndex((r) => r.some((x) => /^เลขบัญชี$/.test(x))); if (hi < 0) return null;
    const H = R[hi], ca = H.findIndex((h) => /^เลขบัญชี$/.test(h)), d = k0(acc); let row = -1;
    for (let i = hi + 1; i < R.length; i++) if (k0(R[i][ca]) === d && d) { row = i + 1; break; }
    return { t, R, hi, H, ca, row, r: row > 0 ? R[row - 1] : null };
  }
  const core = (name) => { const p = String(name || "").trim().replace(TT, "").split(/\s+/).filter(Boolean); if (!p.length) return ""; const a = p[0].length >= 4 ? p[0] : p.slice(0, 2).join(""); return a.length >= 4 ? a.replace(/[.\s]/g, "") : ""; };
  function hit(text, r) {   // ข้อความกล่าวถึงบัญชีนี้หรือไม่ : เลขบัญชีเต็ม / ชื่อ (คำแรกหลังคำนำหน้า ≥ 4 ตัว)
    const s = String(text || ""), flat = s.replace(/[\s\-.]/g, ""), d = dgt(r.acc), c = core(r.name);
    if (d.length >= 10 && (flat.includes(d) || flat.includes(d.replace(/^0+/, "")))) return "acc";
    if (c && flat.includes(c)) return "name";
    return "";
  }
  const noteH = (x) => { const m = String(x).match(/#why=([\dxX-]{6,})/); return m ? E(String(x).replace(/\s*(·\s*)?(ดูเส้นเงิน\s*:?\s*)?https?:\/\/\S*#why=[\dxX-]+/g, "")) + (window.stmWhyTx ? stmWhyTx(m[1]) : "") : E(x); };

  function html(r) {
    if (!tabs().length) return "";
    const C = ctlRow(r.acc), out = [], ed = wsOk(), PB = window.ppBtn ? ppBtn([r.name], r.acc) : ""; if (PB) out.push(PB);
    if (C && C.r) {
      const rows = C.H.map((h, j) => [h, C.r[j] || "", j]).filter(([h, v]) => h && !PRIV.test(h) && !LOCK.test(h) && (v || /เลขหนังสือ|ลงวันที่|DATA|หนังสือตอบ|คำขอเปิดบัญชี|Statement|หมายเหตุ/i.test(h)));
      out.push(`<div class="lab">ทะเบียนขอข้อมูล <small class="muted">แท็บคุมบัญชี · แถว ${C.row}</small></div><table class="kv achk">${rows.map(([h, v, j]) => `<tr><th>${E(h)}</th><td>${/^https?:\/\//.test(v) ? `<a href="${E(v)}" target="_blank" rel="noopener">เปิดลิงก์</a>` : v ? noteH(v) : '<span class="muted">–</span>'}${ed ? ` <button type="button" class="ibx sm" data-ache="${j}" title="แก้ไขช่องนี้ (บันทึกลงชีต)">${typeof IC === "function" ? IC("edit", 12) : "✎"}</button>` : ""}</td></tr>`).join("")}</table>`);
    } else if (C && r.ai < 0) {
      const inb = window.stmReq && stmReq.has(r.acc);
      out.push(`<div class="lab">ทะเบียนขอข้อมูล</div><p class="muted" style="font-size:.88rem">บัญชีนี้ยังไม่อยู่ในแท็บคุมบัญชี ${window.stmReq && dgt(r.acc).length >= 6 ? `<button type="button" class="stmqb${inb ? " inb" : ""}" data-stmq="${E(r.acc + "|" + (r.bank || "") + "|" + (r.name || ""))}">${inb ? "✓ เลือกแล้ว" : "＋ขอ STM"}</button>` : ""}${window.stmWhyBtn ? stmWhyBtn(r.acc, 1) : ""}</p>`);
    }
    const wt = tabs().find((t) => /เป้าหมาย|พยาน/.test(t.name)), W = [];
    if (wt) { const R = rowsOf(wt); let H = null;
      R.forEach((x) => { const ne = x.filter(Boolean).length; if (ne >= 3 && /^รหัส/.test(x[0] || "")) { H = x; return; } if (!H || ne < 3) return; const h = hit(x.join(" "), r); if (h) W.push({ x, H, h }); }); }
    { const c = core(r.name); W.sort((a, b) => (c && String(b.x[1]).replace(/[\s.]/g, "").includes(c) ? 1 : 0) - (c && String(a.x[1]).replace(/[\s.]/g, "").includes(c) ? 1 : 0)); }
    if (W.length) out.push(`<div class="lab">เป้าหมาย / พยานที่เกี่ยวข้อง <small class="muted">ทะเบียนในแผนงาน · ${W.length} รายการ</small></div><div class="tblwrap"><table class="achw"><tr><th>รหัส</th><th>ชื่อ</th><th>สถานะ</th><th>หมายเหตุ</th></tr>${W.map(({ x, H, h }) => { const st = H.findIndex((c) => /^สถานะ(ขอ|การ)/.test(c)), nt = H.findIndex((c) => /^หมายเหตุ/.test(c));
      return `<tr class="click" data-achw="${E(wt.gid)}"><td>${E(x[0])}</td><td>${E(x[1])}${h === "name" ? ' <small class="muted" title="จับคู่จากชื่อ — ยังไม่ยืนยันว่าเป็นบัญชีเดียวกัน">(จากชื่อ)</small>' : ""}</td><td>${E(st >= 0 ? x[st] : "")}</td><td style="white-space:normal;min-width:180px">${E(nt >= 0 ? x[nt] : "")}</td></tr>`; }).join("")}</table></div>`);
    const TK = ((typeof PLD !== "undefined" && PLD && PLD.plan && PLD.plan.tasks) || (DB.plan && DB.plan.tasks) || []).filter((t) => t.status !== "ไม่ต้องดำเนินการ").filter((t) => hit([t.task, t.purpose, t.detail, t.note, t.deliver, t.ev].join(" "), r) || (C && C.r && /แท็บคุมบัญชี/.test(String(t.task) + " " + String(t.detail))));   // งานหัวข้อใหญ่ที่ครอบคลุมทุกบัญชีในแท็บคุมบัญชี (ผู้ใช้สั่ง 11 ธ.ค. 69 ไม่แยกงานรายบัญชี)
    if (TK.length) out.push(`<div class="lab">งานที่เกี่ยวข้อง <small class="muted">แผนสั่งการ · ${TK.length} งาน</small></div><div class="tblwrap"><table class="achw"><tr><th>รหัส</th><th>งาน</th><th>ผู้รับผิดชอบ</th><th>กำหนดส่ง</th><th>สถานะ</th></tr>${TK.map((t) => `<tr class="click" data-acht="${E(t.id)}"><td>${E(t.id)}</td><td style="white-space:normal;min-width:200px">${E(t.task)}</td><td>${E(t.owner || "-")}</td><td>${E(t.due || "")}</td><td>${E(t.status || "")}</td></tr>`).join("")}</table></div>`);
    return out.length ? `<div class="achub" data-achk="${E(r.k)}" data-acha="${E(r.acc)}">${out.join("")}</div>` : "";
  }

  async function liveRows(gid) { if (typeof SHC === "undefined" || typeof pshLoad !== "function") return false; const c = SHC[gid] || (SHC[gid] = { st: 0 }); for (let i = 0; i < 40 && c.st === 1; i++) await new Promise((r) => setTimeout(r, 250)); c.at = 0; if (c.st !== 1) c.st = 0; await pshLoad(gid); return !!(SHC[gid] && SHC[gid].st === 2); }
  async function edit(box, j) {
    const acc = box.dataset.acha, k = box.dataset.achk, C0 = ctlRow(acc); if (!C0 || !C0.r) return;
    if (window.shInline) { const h = C0.H[j], b = box.querySelector(`[data-ache="${j}"]`), op = /หมายเหตุ|เลขหนังสือ|ลงวันที่|ลิงก์/.test(h) ? [] : [...new Set(C0.R.slice(C0.hi + 1).map((x) => (x[j] || "").trim()).filter(Boolean))];
      return shInline(b.closest("td"), { h, old: C0.r[j] || "", opts: op.length <= 8 ? op : [], find: async () => { if (!(await liveRows(C0.t.gid))) return null; const C = ctlRow(acc), c = C && C.r ? C.H.findIndex((x) => x === h) : -1; return c < 0 ? null : { gid: C.t.gid, row: C.row, col: c, old: C.r[c] || "", key: C.r[0] || "" }; }, done: () => { if (typeof render === "function") render(); if (typeof accDetail === "function") accDetail(k); } }); }   // แก้ในช่อง (pphub.js) แทนกล่อง prompt
    const h = C0.H[j], old0 = C0.r[j] || "", opts = [...new Set(C0.R.slice(C0.hi + 1).map((x) => (x[j] || "").trim()).filter(Boolean))];
    const hint = !/หมายเหตุ|เลขหนังสือ|ลงวันที่|ลิงก์/.test(h) && opts.length && opts.length <= 8 ? `\n\nค่าที่ใช้อยู่ในคอลัมน์นี้: ${opts.join(" / ")}` : "";
    const v = prompt(`${h} — ${acc}${hint}`, old0); if (v == null || v.trim() === old0.trim()) return;
    if (typeof hubBy === "function" && !hubBy()) return toast("เลือกชื่อผู้ทำรายการก่อน (หน้าแผนงาน › ชื่อผู้ทำรายการ)");
    if (!(await liveRows(C0.t.gid))) return toast("อ่านแท็บคุมบัญชีสดจากชีตไม่ได้ — ยังไม่บันทึก");
    const C = ctlRow(acc), jj = C && C.H.findIndex((x) => x === h); if (!C || !C.r || jj < 0) return toast("ไม่พบแถวของบัญชีนี้ในชีตแล้ว");
    try { await hubCall("cellSet", { gid: +C.t.gid, row: C.row, col: jj + 1, value: v.trim(), old: C.r[jj] || "", key: C.r[0] || "" });
      const S = SHC[C.t.gid]; if (S && S.rows && S.rows[C.row - 1]) S.rows[C.row - 1][jj] = v.trim();
      toast("บันทึกลงชีตแล้ว"); if (typeof render === "function") render(); if (typeof accDetail === "function") accDetail(k);
    } catch (e) { toast("บันทึกไม่สำเร็จ: " + e.message); }
  }
  window.accHub = function (r) {
    const box = document.getElementById("modalBox"); if (!box) return; const h = html(r); if (!h) return;
    const p = box.querySelector("p"), d = document.createElement("div"); d.innerHTML = h; const el = d.firstElementChild;   // ต่อจากบรรทัดสถานะ (ก่อนการ์ดยอดเงิน) — เหตุผลที่ขอ / สถานะหนังสือ เห็นก่อน
    if (p) p.after(el); else box.appendChild(el);
  };
  document.addEventListener("click", (e) => {   // จับที่ document (capture) — ตัวจับของหน้าต่างหยุดเหตุการณ์ก่อนถึงกล่องนี้
    const el = e.target.closest && e.target.closest(".achub"); if (!el) return;
    const b = e.target.closest("[data-ache]"); if (b) { e.preventDefault(); e.stopPropagation(); return edit(el, +b.dataset.ache); }
    if (e.target.closest("button,a")) return;
    const t = e.target.closest("[data-acht]"); if (t && typeof pldOpen === "function") { e.stopPropagation(); closeModal(); return pldOpen(t.dataset.acht); }
    const w = e.target.closest("[data-achw]"); if (w) { e.stopPropagation(); closeModal(); accHubGo(/^WIT/i.test(w.cells[0].textContent) ? "wit" : "tgt"); }
  }, true);
  /* ---------- หน้าย่อยที่ย้ายมาจากแผนงาน (ผู้ใช้สั่ง 11 ธ.ค. 69 "คุมบัญชีได้ในหน้าบัญชี/บุคคลเลย … แผนงานแสดงหัวข้อใหญ่ หัวข้อย่อยให้ลิงก์ไปเมนูนั้น") ----------
     บัญชี / บุคคล › คุมบัญชี (ctl) = ตารางแท็บคุมบัญชีแบบแก้ไขได้ (เพิ่มแถว / แก้ช่อง / ลบแถว ลงชีต — ตัวตารางของ planx.js pxEmbed)
     บัญชี / บุคคล › เป้าหมาย (tgt) = ตารางทะเบียนเป้าหมายของแท็บ เป้าหมาย-พยาน ; คำให้การ › ทะเบียนพยาน (WTV plan) = ตารางพยานของแท็บเดียวกัน */
  const wtTab = () => tabs().find((t) => /เป้าหมาย|พยาน/.test(t.name));
  const h0 = (b) => String(((b.cols || [])[0] || {}).h || (b.head || [])[0] || "");   // หัวคอลัมน์แรกของตาราง (รหัสเป้าหมาย / รหัสพยาน)
  const isWit = (b) => /พยาน/.test(h0(b));
  const isTgt = (b) => !isWit(b) && (/เป้าหมาย/.test(h0(b)) || /เป้าหมาย/.test((b.titles || []).join(" ")));
  window.accHubTabs = function () {
    if (!window.pxEmbed || !tabs().length) return;
    const add = (A, x, before) => { if (A.some((y) => y[0] === x[0])) return; const i = before ? A.findIndex((y) => y[0] === before) : -1; if (i >= 0) A.splice(i, 0, x); else A.push(x); };
    try { if (window.ppOn && ppOn()) { const x = ACS_T.find((y) => y[0] === "tbl"); if (x) x[1] = "บัญชี"; } else { if (ctlTab()) add(ACS_T, ["ctl", "คุมบัญชี", "list"], "ppl"); if (wtTab()) add(ACS_T, ["tgt", "เป้าหมาย", "zoom"], "ppl"); } } catch (e) { }   // รุ่นรวม 2 หน้า บัญชี · บุคคล (12 ธ.ค. 69) : คุมบัญชี / เป้าหมาย อยู่ในหน้าเดียวกัน
    try { if (wtTab() && typeof WTV_T !== "undefined") add(WTV_T, ["plan", "ทะเบียนพยาน (แผนงาน)", "users"]); } catch (e) { }
  };
  function sumCtl() {   // สรุป 1 บรรทัด : สถานะ + ประเภทบัญชีที่ขอ
    const t = ctlTab(); if (!t || typeof accRows !== "function") return ""; let R = []; try { R = accRows().rows.filter((r) => r.sheet); } catch (e) { }
    if (!R.length) return ""; const st = { have: 0, got: 0, req: 0, prop: 0, "": 0 }, G = new Map();
    R.forEach((r) => { const s = r.ai >= 0 ? "have" : typeof stmSt === "function" ? stmSt(r.acc) || "" : ""; st[s] = (st[s] || 0) + 1; const g = DB.groups[r.g] ? DB.groups[r.g][1].split(" (")[0] : "อื่น ๆ"; G.set(g, (G.get(g) || 0) + 1); });
    return { n: R.length, st, line: [st.have ? `มีข้อมูลแล้ว ${st.have}` : "", st.got ? `ได้แล้ว รอนำเข้า ${st.got}` : "", st.req ? `ขอแล้ว รอผล ${st.req}` : "", st.prop ? `เสนอขอ ${st.prop}` : "", st[""] ? `ยังไม่ขอ ${st[""]}` : ""].filter(Boolean).join(" · "), types: [...G].sort((a, b) => b[1] - a[1]).map(([g, n]) => `${g} ${n}`).join(" · ") };
  }
  const blkN = (f) => { const t = wtTab(); if (!t || typeof pshBlocks !== "function") return 0; return pshBlocks(rowsOf(t)).filter(f).reduce((a, b) => a + b.rows.length, 0); };
  window.accHubSum = function () {   // ข้อความสรุปบนการ์ดลิงก์ของหน้าแผนงาน (คีย์ = รายการเมนู)
    const o = {}, c = sumCtl(); if (c) o["go:ctl"] = `${c.n} บัญชี — ${c.types} | ${c.line}`;
    const a = blkN(isTgt), w = blkN(isWit); if (a) o["go:tgt"] = `${a} เป้าหมาย`; if (w) o["go:wit"] = `${w} ปาก`;
    return o;
  };
  window.accHubGo = function (k) {
    accHubTabs();
    if (k === "wit") { if (!(window.navNA && navNA("wit")) && typeof WTV !== "undefined") { WTV = "plan"; return go("wit"); } const t = wtTab(); if (t) { PLDV = "sh:" + t.gid; return go("plan"); } return; }
    try { if (window.ppOn && ppOn()) { ACS = k === "tgt" ? "ppl" : "tbl"; if (k === "tgt") ppGo("tgt"); } else ACS = k === "tgt" ? "tgt" : k === "ctl" ? "ctl" : "tbl"; if (ACS === "tbl") AXF = { g: "", st: "", fz: "", nd: "", q: "", sort: "" }; } catch (e) { }
    go("acct");
  };
  window.accHubNav = () => accHubGo("ctl");
  window.accHubPage = function (k) {
    const m = document.getElementById("main"), ico = (n, z) => (typeof IC === "function" ? IC(n, z || 16) : "");
    const t = k === "ctl" ? ctlTab() : wtTab(); if (!t || !window.pxEmbed) { m.innerHTML = '<div class="card"><p class="muted">ไม่พบตารางนี้ในชีตแผนสั่งการ</p></div>'; return; }
    const sheetU = DB.plan && DB.plan.sheet && DB.plan.sheet.url ? `${String(DB.plan.sheet.url).split("#")[0]}#gid=${t.gid}` : "";
    const bk = k !== "wit" && window.ppOn && ppOn() ? ppBack(k) : "";
    const open = bk + (sheetU ? `<a class="chip" href="${E(sheetU)}" target="_blank" rel="noopener" title="เปิดแท็บนี้ในชีต">${ico("link", 13)} เปิดในชีต</a>` : "");
    let head = "";
    if (k === "ctl") { const c = sumCtl(), nb = window.stmReq ? stmReq.list().length : 0;
      head = `<div class="card achd"><h2>${ico("list", 18)} คุมบัญชี <small class="muted">ทะเบียนขอข้อมูลบัญชี</small>${typeof infoI === "function" ? infoI("ตารางเดียวกับแท็บคุมบัญชีของชีตแผนสั่งการ : กดช่องในตาราง = แก้ไขแล้วบันทึกลงชีต · ปุ่ม เพิ่มแถว · ถังขยะ = ลบแถว (ย้ายไปแท็บ _ลบแล้ว กู้คืนได้) · หมายเหตุที่มีปุ่ม ดูเส้นเงิน = เปิดชาร์ตเหตุผลที่ควรขอ · ต้องเลือกชื่อผู้ทำรายการก่อนบันทึก") : ""}<span class="ibxs hx">${window.stmReq ? `<button type="button" class="chip" onclick="stmReq.open()">${ico("acct", 13)} รายการที่เลือกไว้${nb ? ` <b>${nb}</b>` : ""}</button>` : ""}${open}</span></h2>
        ${c ? `<p class="achs">${[["have", "มีข้อมูลแล้ว", "#2E7D32"], ["got", "ได้แล้ว รอนำเข้า", smc("grn", "#00897B")], ["req", "ขอแล้ว รอผล", typeof perOn === "function" && perOn() ? "#B7791F" : "#EF6C00"], ["prop", "เสนอขอ (ยังไม่ออกหนังสือ)", smc("blu", "#1E88E5")], ["", "ยังไม่ขอ", smc("gry", "#90A4AE")]].filter(([s]) => c.st[s]).map(([s, l, col]) => `<span class="achc" style="--c:${col}"><b>${c.st[s]}</b> ${l}</span>`).join("")}</p><p class="muted" style="font-size:.86rem;margin:4px 0 0">ประเภทบัญชี: ${E(c.types)}</p>` : ""}</div>`; }
    else head = `<div class="card achd"><h2>${ico(k === "tgt" ? "zoom" : "users", 18)} ${k === "tgt" ? "เป้าหมาย" : "ทะเบียนพยาน"} <small class="muted">ทะเบียนในชีตแผนสั่งการ (แก้ไขได้)</small><span class="ibxs hx">${open}</span></h2></div>`;
    m.innerHTML = `${head}<div id="achE"></div>`;
    if (window.navSubSync) setTimeout(navSubSync, 0);                      // แท็บย่อยใต้เมนูซ้ายตรงกับตารางที่เปิด
    const only = k === "ctl" ? null : k === "tgt" ? isTgt : isWit;
    pxEmbed(document.getElementById("achE"), t.gid, only);
    /* แก้ไขได้เมื่ออ่านข้อมูลจากสคริปต์ของชีตแล้ว (HUBST 2) — เปิดหน้านี้ตรง ๆ โดยยังไม่เคยเข้าหน้าแผนงาน ให้โหลดแล้ววาดตารางใหม่ */
    try { if (typeof HUBST !== "undefined" && HUBST === 0 && typeof hubLoad === "function" && wsOk()) hubLoad().then(() => { const h = document.getElementById("achE"); if (h && HUBST === 2) pxEmbed(h, t.gid, only); }); } catch (e) { }
  };
  (function wait(n) { if (typeof DB !== "undefined" && DB && typeof ACS_T !== "undefined") { try { accHubTabs(); } catch (e) { } if (window.pxEmbed || n > 60) return; } setTimeout(() => wait(n + 1), 1000); })(0);
  const css = `.achd h2{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0}.achd .hx{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}.achs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}.achc{border-left:4px solid var(--c);background:color-mix(in srgb,var(--c) 10%,transparent);border-radius:6px;padding:2px 9px;font-size:.9rem}.achc b{font-size:1.05rem}.pxemb{margin-top:10px}
.pxlks{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}.pxlk{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid var(--line,#dfe5ec);border-radius:10px;background:var(--card,#fff);padding:9px 11px;font:inherit;color:inherit;cursor:pointer;min-height:54px}.pxlk:hover{border-color:#1565C0}.pxlk span{flex:1;min-width:0;display:flex;flex-direction:column}.pxlk small{color:#5f6b7a;font-size:.8rem;white-space:normal}.pxlk em{font-style:normal;font-size:.76rem;color:#1565C0;white-space:nowrap}
.achub{margin-top:10px}.achub table.achk th{width:34%;white-space:normal}.achub table.achk td{white-space:normal;word-break:break-word}.achub table.achw td,.achub table.achw th{font-size:.86rem}.achub .ibx.sm{vertical-align:middle;opacity:.7}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
