/* ผู้ช่วย AI : เพิ่ม / แก้ไข / ลบข้อมูลโดยตรง — ต้องกดยืนยันก่อนทุกครั้ง (ผู้ใช้สั่ง 11 ธ.ค. 69)
   เครื่องมือ get_editable_data (อ่าน งาน / ประเด็น / แท็บชีต / รายการขอ statement) + propose_changes (เสนอชุดการเปลี่ยนแปลง → การ์ดในแชต → ผู้ใช้ติ๊กแล้วกด ยืนยันบันทึก)
   บันทึกผ่านคำสั่งของสคริปต์ชีตแผนสั่งการ (hubCall : addTasks / updateTask / deleteTask / addIssue / updateIssue / deleteIssue / cellSet / rowAdd / rowDel) และตะกร้าขอ statement (stmreq.js)
   AI ไม่มีทางบันทึกเองโดยไม่ผ่านการกดของผู้ใช้ ; ทุกการเขียนลงชื่อผู้ทำรายการ + "(ผ่านผู้ช่วย AI)" ; ห้ามเขียนชื่อบุคคล / คดี / ลิงก์ในไฟล์นี้ */
(() => {
  const E = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hasDB = () => typeof DB !== "undefined" && DB;
  const hub = () => (typeof HUB !== "undefined" && HUB && HUB.tasks ? HUB : null);
  const wsOk = () => { try { const W = typeof pldWs === "function" ? pldWs() : {}; return !!(W.url && W.token); } catch (e) { return false; } };
  const tabs = () => (hasDB() && DB.plan && DB.plan.tabs) || [];
  const rowsOf = (t) => (typeof pshRows === "function" ? pshRows(t.gid) : (t.rows || []).map((r) => r.map((x) => String(x ?? "").trim())));
  const SYS = /^(งาน|ส่งงาน|ประเด็น|รายชื่อ)$/;
  const PRIV = /บัตรประ|ประจำตัว|13\s*หลัก|วันเกิด|สถานะผู้อาศัย|IMEI|ทะเบียนรถ|^อายุ$|มือถือ|โทรศัพท์|เบอร์|ที่อยู่(?!.*ธนาคาร)/i;

  function tabOf(name) { const n = String(name || "").trim(); return tabs().find((t) => t.name === n) || tabs().find((t) => t.name.includes(n) && n.length >= 3); }
  function headAt(R, row, head) {   // หาแถวหัวตารางที่อยู่เหนือ row และมีหัวคอลัมน์ head
    const h = String(head || "").trim();
    for (let i = Math.min(row - 2, R.length - 1); i >= 0; i--) { const c = R[i].findIndex((x) => x === h); if (c >= 0) return { hi: i, c }; }
    return null;
  }
  function tableOf(R, heads) {   // ตารางที่มีหัวคอลัมน์ตรงมากที่สุด -> { hi, H, last }
    let best = null;
    R.forEach((r, i) => { const sc = heads.filter((h) => r.includes(h)).length; if (sc && (!best || sc > best.sc)) best = { hi: i, sc }; });
    if (!best) return null;
    let last = best.hi + 1; for (let i = best.hi + 1; i < R.length; i++) { if (!R[i].some(Boolean)) break; last = i + 1; }
    return { hi: best.hi, H: R[best.hi], last };
  }

  /* ---------- อ่าน ---------- */
  function getData(a) {
    const what = a.what || "all", o = { sheet_connected: wsOk(), note: "" };
    const H = hub();
    if (what === "all" || what === "tasks") o.tasks = H ? H.tasks.map((t) => { const c = t.c || t; return { id: c.id, phase: c.phase, team: c.team, owner: c.owner, task: c.task, start: c.start, due: c.due, prio: c.prio, status: c.status, deliver: c.deliver, note: c.note }; })
      : ((hasDB() && DB.plan && DB.plan.tasks) || []).map((t) => ({ id: t.id || t[0], task: t.task || t[1] }));
    if (H) { o.task_columns = (H.heads || []).map((h) => h[1]); o.status_options = typeof pldStL === "function" ? pldStL(H.status) : H.status; o.prio_options = H.prio; o.issue_columns = (H.iheads || []).map((h) => h[0]); o.issue_status_options = typeof pldStL === "function" ? pldStL(H.iss_st) : H.iss_st; o.people = (H.people || []).slice(0, 120).map((p) => p.name || p); }
    if (what === "all" || what === "issues") o.issues = H ? (H.issues || []).map((x) => { const c = x.c || x; return { id: c.id, title: c.title, owner: c.owner, st: c.st, rel: c.rel }; }) : [];
    if (what === "all" || what === "tabs") o.tabs = tabs().filter((t) => !SYS.test(t.name)).map((t) => { const R = rowsOf(t), hi = R.findIndex((r) => r.filter(Boolean).length >= 3); return { name: t.name, rows: R.length, header_row: hi + 1, headers: hi >= 0 ? R[hi].filter((h) => h && !PRIV.test(h)) : [] }; });
    if (a.tab) { const t = tabOf(a.tab); if (!t) o.tab_error = "ไม่พบแท็บ " + a.tab; else { const R = rowsOf(t); let hcols = [];
      o.tab_rows = R.map((r, i) => ({ row: i + 1, cells: r })).filter((x) => x.cells.some(Boolean)).slice(0, 400).map((x) => { if (x.cells.filter(Boolean).length >= 3 && !hcols.length) hcols = x.cells.map((h) => PRIV.test(h)); return { row: x.row, cells: x.cells.map((v, j) => (hcols[j] ? "〔ไม่แสดง〕" : v)) }; }); } }
    if (window.stmReq) o.stm_request_basket = stmReq.list().map((x) => ({ acc: x.acc, bank: x.bank, name: x.name, why: x.why }));
    if (!wsOk()) o.note = "เว็บนี้ยังไม่ได้เชื่อมสคริปต์ของชีต — งาน / ประเด็น / แท็บชีต บันทึกไม่ได้ (ตะกร้าขอ statement ใช้ได้)";
    else if (!H) o.note = "ยังไม่ได้อ่านข้อมูลงานจากชีต — ให้ผู้ใช้เปิดหน้าแผนงานก่อนหนึ่งครั้ง หรือใช้ข้อมูลที่มี";
    return o;
  }

  /* ---------- ตรวจข้อเสนอ ---------- */
  const OPS = ["stm_request", "task", "issue", "sheet_cell", "sheet_row"];
  function check(op) {
    const t = op.target, o = op.op || "add";
    if (!OPS.includes(t)) return "ชนิดข้อมูลไม่ถูกต้อง";
    if (t === "stm_request") return /\d{4}/.test(op.acc || "") ? "" : "ต้องมีเลขบัญชี";
    if (t === "task" || t === "issue") { if (o !== "add" && !op.id) return "ต้องมีรหัส (T.. / P-...)"; if (o !== "delete" && !op.fields) return "ต้องมีข้อมูล fields"; return wsOk() ? "" : "ยังไม่ได้เชื่อมสคริปต์ของชีต"; }
    const tb = tabOf(op.tab); if (!tb) return "ไม่พบแท็บ " + (op.tab || ""); if (SYS.test(tb.name)) return "แท็บนี้แก้ด้วย task / issue";
    if (!wsOk()) return "ยังไม่ได้เชื่อมสคริปต์ของชีต";
    const R = rowsOf(tb);
    if (t === "sheet_cell") { if (!(op.row >= 2 && op.row <= R.length)) return "เลขแถวไม่ถูกต้อง"; const h = headAt(R, op.row, op.column); if (!h) return "ไม่พบคอลัมน์ " + (op.column || ""); if (PRIV.test(op.column)) return "คอลัมน์ข้อมูลส่วนบุคคล แก้จากผู้ช่วยไม่ได้"; return ""; }
    if (t === "sheet_row") { if (o === "delete") return op.row >= 2 && op.row <= R.length ? "" : "เลขแถวไม่ถูกต้อง"; if (!op.values || !Object.keys(op.values).length) return "ต้องมี values"; return tableOf(R, Object.keys(op.values)) ? "" : "ไม่พบตารางที่มีหัวคอลัมน์ตรง"; }
    return "";
  }
  const OPL = { add: "เพิ่ม", update: "แก้ไข", delete: "ลบ" }, TGL = { stm_request: "ขอ statement", task: "งาน", issue: "ประเด็น", sheet_cell: "ชีต", sheet_row: "ชีต" };
  function line(op) {
    const o = op.op || "add", f = op.fields || op.values || {};
    const kv = Object.keys(f).map((k) => `${k}: ${f[k]}`).join(" · ");
    if (op.target === "stm_request") return `${OPL[o]}บัญชีขอ statement — ${op.bank || ""} ${op.acc} ${op.name || ""}${op.why ? " · เหตุผล: " + op.why : ""}`;
    if (op.target === "task") return `${OPL[o]}งาน ${op.id || "(ใหม่)"}${kv ? " — " + kv : ""}`;
    if (op.target === "issue") return `${OPL[o]}ประเด็น ${op.id || "(ใหม่)"}${kv ? " — " + kv : ""}`;
    if (op.target === "sheet_cell") { const tb = tabOf(op.tab), R = tb ? rowsOf(tb) : [], h = tb ? headAt(R, op.row, op.column) : null, old = h ? (R[op.row - 1] || [])[h.c] : ""; return `แก้แท็บ ${op.tab} แถว ${op.row} คอลัมน์ ${op.column}: "${old || "(ว่าง)"}" → "${op.value ?? ""}"`; }
    if (op.target === "sheet_row") { if (o === "delete") { const tb = tabOf(op.tab), r = tb ? rowsOf(tb)[op.row - 1] || [] : []; return `ลบแถว ${op.row} แท็บ ${op.tab} (${r.filter(Boolean).slice(0, 3).join(" · ")})`; } return `เพิ่มแถวแท็บ ${op.tab} — ${kv}`; }
    return "";
  }

  const ST = {};   // สถานะรายการ์ด id -> { done, res: [], busy }
  function propose(a) {
    const ops = (a.ops || []).slice(0, 40); if (!ops.length) return { error: "ไม่มีรายการที่จะเปลี่ยน" };
    const bad = ops.map((x, i) => [i + 1, check(x)]).filter((x) => x[1]);
    return { ok: true, shown_to_user: ops.length, invalid: bad.map((x) => `รายการ ${x[0]}: ${x[1]}`), note: "แสดงการ์ดให้ผู้ใช้ตรวจแล้ว ยังไม่ได้บันทึก — บอกผู้ใช้สั้น ๆ ให้ตรวจแล้วกด ยืนยันบันทึก ในการ์ด ; ห้ามพูดว่าบันทึกแล้ว" };
  }

  /* ---------- การ์ดในแชต ---------- */
  function card(tu) {
    const a = tu.input || {}, ops = (a.ops || []).slice(0, 40), s = ST[tu.id] || {};
    const rows = ops.map((op, i) => { const er = check(op), r = (s.res || [])[i];
      return `<label class="aie-r${er ? " bad" : ""}${r ? (r.ok ? " ok" : " er") : ""}"><input type="checkbox" data-aiei="${i}" ${er || s.done ? "disabled" : "checked"}><span><b class="aie-t aie-${op.target === "sheet_cell" ? "update" : op.op || "add"}">${TGL[op.target] || ""}</b> ${E(line(op))}${op.reason ? `<small>${E(op.reason)}</small>` : ""}${er ? `<small class="aie-x">ใช้ไม่ได้: ${E(er)}</small>` : ""}${r ? `<small class="${r.ok ? "aie-ok" : "aie-x"}">${r.ok ? "✓ บันทึกแล้ว" : "✗ " + E(r.err)}</small>` : ""}</span></label>`; }).join("");
    return `<div class="aie" data-aiec="${E(tu.id)}"><div class="aie-h">${typeof IC === "function" ? IC("warn", 14) : ""} ${E(a.title || "ข้อเสนอเปลี่ยนแปลงข้อมูล")} <small>${ops.length} รายการ · ยังไม่บันทึกจนกว่าจะกดยืนยัน</small></div>${rows}
      <div class="aie-a">${s.cx ? `<small class="muted">ไม่ได้บันทึก</small>` : s.done ? `<small class="aie-ok">ดำเนินการแล้ว ${(s.res || []).filter((x) => x && x.ok).length}/${ops.length} รายการ</small>` : `<button type="button" class="btn sm" data-aiego="${E(tu.id)}"${s.busy ? " disabled" : ""}>${s.busy ? "กำลังบันทึก…" : "ยืนยันบันทึกที่เลือก"}</button><button type="button" class="btn o sm" data-aiecx="${E(tu.id)}">ไม่บันทึก</button>`}</div></div>`;
  }
  async function liveRows(gid) {   // อ่านแท็บสดจากชีตก่อนเขียนทุกครั้ง (ข้อมูลใน build ตัดคอลัมน์ข้อมูลส่วนบุคคลออก เลขคอลัมน์จึงไม่ตรงกับชีตจริง)
    if (typeof SHC === "undefined" || typeof pshLoad !== "function") return false;
    const c = SHC[gid] || (SHC[gid] = { st: 0 }); for (let i = 0; i < 40 && c.st === 1; i++) await new Promise((r) => setTimeout(r, 250));
    c.at = 0; if (c.st !== 1) c.st = 0; await pshLoad(gid); return !!(SHC[gid] && SHC[gid].st === 2);
  }
  async function run1(op) {
    const o = op.op || "add", by = "(ผ่านผู้ช่วย AI)";
    if (op.target === "stm_request") { if (!window.stmReq) throw new Error("ไม่มีตะกร้าขอ statement"); if (o === "delete") stmReq.del(op.acc); else stmReq.add([{ acc: op.acc, bank: op.bank, name: op.name, why: op.why || op.reason }], "เสนอโดยผู้ช่วย AI"); return; }
    if (op.target === "task") { if (o === "add") return hubCall("addTasks", { tasks: [{ cells: op.fields, src: op.reason || "" }], src: "ผู้ช่วย AI " + by }); if (o === "delete") return hubCall("deleteTask", { id: op.id }); return hubCall("updateTask", { id: op.id, cells: op.fields }); }
    if (op.target === "issue") { if (o === "add") return hubCall("addIssue", { cells: Object.assign({ "ที่มา": op.reason || "ผู้ช่วย AI" }, op.fields) }); if (o === "delete") return hubCall("deleteIssue", { id: op.id }); return hubCall("updateIssue", { id: op.id, cells: op.fields }); }
    const tb = tabOf(op.tab); if (!(await liveRows(tb.gid))) throw new Error("อ่านแท็บสดจากชีตไม่ได้ — ยังไม่บันทึก"); const R = rowsOf(tb);
    if (op.target === "sheet_cell") { const h = headAt(R, op.row, op.column), r = R[op.row - 1] || []; return hubCall("cellSet", { gid: +tb.gid, row: op.row, col: h.c + 1, value: String(op.value ?? ""), old: r[h.c] || "", key: r[0] || "" }); }
    if (o === "delete") { const r = R[op.row - 1] || []; return hubCall("rowDel", { gid: +tb.gid, row: op.row, key: r[0] || "" }); }
    const T = tableOf(R, Object.keys(op.values)), vals = T.H.map((h) => (h && op.values[h] != null ? String(op.values[h]) : ""));
    while (vals.length && !vals[vals.length - 1]) vals.pop();
    return hubCall("rowAdd", { gid: +tb.gid, after: T.last, key: (R[T.last - 1] || [])[0] || "", values: vals });
  }
  async function go(id, tu, box, redraw) {
    const a = tu.input || {}, ops = (a.ops || []).slice(0, 40), pick = [...box.querySelectorAll("[data-aiei]")].filter((c) => c.checked && !c.disabled).map((c) => +c.dataset.aiei);
    if (!pick.length) return toast("ยังไม่ได้เลือกรายการ");
    const sheetOps = pick.filter((i) => ops[i].target !== "stm_request");
    if (sheetOps.length && typeof hubBy === "function" && !hubBy()) return toast("เลือกชื่อผู้ทำรายการก่อน (หน้าแผนงาน › ชื่อผู้ทำรายการ) — ทุกการบันทึกลงชื่อผู้ทำ");
    if (!confirm(`ยืนยันบันทึก ${pick.length} รายการ ?\n\n${pick.map((i) => "• " + line(ops[i])).join("\n")}${sheetOps.length ? "\n\nรายการชีตจะบันทึกลงชีตแผนสั่งการทันที (ลบ = ย้ายไปแท็บ _ลบแล้ว กู้คืนได้)" : ""}`)) return;
    const s = (ST[id] = { busy: 1, res: [] }); redraw();
    const sorted = pick.slice().sort((x, y) => (ops[x].target === "sheet_row" && ops[x].op === "delete" && ops[y].target === "sheet_row" && ops[y].op === "delete" ? ops[y].row - ops[x].row : 0));   // ลบหลายแถว = ลบจากล่างขึ้นบน เลขแถวไม่เลื่อน
    for (const i of sorted) { try { await run1(ops[i]); s.res[i] = { ok: true }; } catch (e) { s.res[i] = { ok: false, err: e.message }; } }
    s.busy = 0; s.done = 1; redraw();
    const ok = s.res.filter((x) => x && x.ok).length; toast(`บันทึกแล้ว ${ok}/${pick.length} รายการ`);
    try { if (typeof HUB !== "undefined" && typeof hubLoad === "function" && sheetOps.length) hubLoad(); if (typeof SHC !== "undefined") Object.values(SHC).forEach((c) => { c.at = 0; }); if (typeof render === "function" && typeof TAB !== "undefined" && /plan|acct/.test(TAB)) setTimeout(render, 1600); } catch (e) { }
    return s;
  }

  const TOOLS = [
    { name: "get_editable_data", description: "อ่านข้อมูลที่แก้ไขได้ : งานในแผนสั่งการ (รหัส T..) ประเด็น (P-...) แท็บอื่นของชีต (รายชื่อแท็บ + หัวคอลัมน์ / ใส่ tab = ทุกแถวพร้อมเลขแถวในชีต) และตะกร้าบัญชีที่จะขอ statement — เรียกก่อน propose_changes ทุกครั้ง เพื่อใช้รหัส / เลขแถว / ชื่อคอลัมน์ที่มีจริง",
      input_schema: { type: "object", additionalProperties: false, properties: { what: { type: "string", enum: ["all", "tasks", "issues", "tabs"] }, tab: { type: "string", description: "ชื่อแท็บของชีตที่ต้องการดูทุกแถว เช่น คุมบัญชี / ทะเบียนเป้าหมายและพยาน" } } } },
    { name: "propose_changes", description: "เสนอการเพิ่ม / แก้ไข / ลบข้อมูล ให้ผู้ใช้กดยืนยันในการ์ด (ระบบไม่บันทึกจนกว่าผู้ใช้จะกด) ใช้เมื่อผู้ใช้ขอให้เพิ่ม แก้ ลบ งาน ประเด็น แถวในแท็บชีต หรือเพิ่มบัญชีที่ต้องขอ statement ; target : stm_request (ตะกร้าขอ statement — acc bank name why) / task (id fields = {หัวคอลัมน์งาน: ค่า}) / issue (id fields) / sheet_cell (tab row column value) / sheet_row (op add: tab values = {หัวคอลัมน์: ค่า} ; op delete: tab row) ; ใส่ reason สั้น ๆ ทุกรายการ ; ห้ามแก้คอลัมน์เลขบัตร / เบอร์โทร",
      input_schema: { type: "object", additionalProperties: false, properties: { title: { type: "string" }, ops: { type: "array", items: { type: "object", additionalProperties: false, properties: {
        target: { type: "string", enum: OPS }, op: { type: "string", enum: ["add", "update", "delete"] }, id: { type: "string" }, fields: { type: "object", additionalProperties: { type: "string" } },
        tab: { type: "string" }, row: { type: "integer" }, column: { type: "string" }, value: { type: "string" }, values: { type: "object", additionalProperties: { type: "string" } },
        acc: { type: "string" }, bank: { type: "string" }, name: { type: "string" }, why: { type: "string" }, reason: { type: "string" } }, required: ["target"] } } }, required: ["ops"] } },
  ];
  const PROMPT = `- เพิ่ม / แก้ไข / ลบข้อมูล: ผู้ใช้ขอให้เพิ่ม แก้ ลบ งาน ประเด็น แถวในแท็บชีต (คุมบัญชี ทะเบียนเป้าหมาย ฯลฯ) หรือบัญชีที่ต้องขอ statement = เรียก get_editable_data แล้ว propose_changes (ระบบแสดงการ์ดให้ผู้ใช้กดยืนยันเอง ห้ามบอกว่าบันทึกแล้ว) ; ห้ามเปลี่ยนข้อมูลที่ผู้ใช้ไม่ได้ขอ
- เลือกบัญชีที่จะขอ statement เพิ่ม (หาผู้รับประโยชน์คนสุดท้าย / เงินไปใช้ทำอะไร): (1) เปิดชาร์ตให้ผู้ใช้เลือกเองด้วย open_app_view — Timeline ไล่ก้อนเงิน / ไล่เงินเรียงกรรม (แท็กสามเหลี่ยมเหลืองบนวงกลม = ยังไม่ขอ statement กดแล้วเข้าตะกร้า) หรือผลวิเคราะห์ความเชื่อมโยง (ตารางใต้ชาร์ต ปุ่ม ＋ขอ STM) (2) ถ้าผู้ใช้ให้เสนอเอง = เสนอบัญชีปลายทางที่ยอดสูงและยังไม่มี statement พร้อมเหตุผลเชิงข้อเท็จจริง ผ่าน propose_changes target stm_request (เข้าตะกร้า) ; ตะกร้าส่งเข้าแท็บคุมบัญชีได้จากปุ่ม "ขอ statement" มุมซ้ายล่าง (ผู้ใช้กดยืนยันเอง) ; การเลือกบัญชีเป็นข้อเสนอให้ตรวจ ไม่ใช่การสรุปบทบาท
- สิ่งที่ได้จากธนาคารเมื่อขอข้อมูล: ธนาคารกสิกรไทย (KBANK) ส่ง statement + KYC + ข้อมูลเครื่อง / พิกัด / IP ของการโอนมาครบ ; ธนาคารอื่นส่งเฉพาะ statement + KYC — ข้อมูลเครื่อง / พิกัด / IP จึงมีเฉพาะบัญชีกสิกรไทย อย่าเสนอขอข้อมูลเหล่านี้จากธนาคารอื่น`;

  window.AIED = { TOOLS, PROMPT, fn: { get_editable_data: getData, propose_changes: propose }, card, go, ST };
  const css = `.aie{border:1px solid #F9A825;background:#FFFDE7;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:.9em}.aie-h{font-weight:700;color:#00264D;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.aie-h small{font-weight:400;color:#795548}
.aie-r{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-top:1px dashed #F0E0A0}.aie-r input{margin-top:3px}.aie-r small{display:block;color:#5f6b7a}.aie-r.bad{opacity:.6}.aie-t{color:#fff;background:#1565C0;border-radius:6px;padding:0 6px;font-size:.85em}.aie-t.aie-update{background:#EF6C00}.aie-t.aie-delete{background:#C62828}.aie-x{color:#C62828!important}.aie-ok{color:#2E7D32!important;font-weight:700}
.aie-a{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}[data-theme=dark] .aie{background:#2b2a1a;border-color:#8d7a1c}[data-theme=dark] .aie-h{color:#FFD403}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
