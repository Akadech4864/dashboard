(() => {
  const KEY = "cib_stmreq", dgt = (s) => String(s || "").replace(/\D/g, "");
  const BANK_TH = { KBANK: "ธนาคารกสิกรไทย", SCB: "ธนาคารไทยพาณิชย์", KTB: "ธนาคารกรุงไทย", BBL: "ธนาคารกรุงเทพ", BAY: "ธนาคารกรุงศรีอยุธยา", TTB: "ธนาคารทหารไทยธนชาต", GSB: "ธนาคารออมสิน", BAAC: "ธนาคารเพื่อการเกษตรและสหกรณ์การเกษตร", GHB: "ธนาคารอาคารสงเคราะห์", CIMB: "ธนาคารซีไอเอ็มบี ไทย", UOB: "ธนาคารยูโอบี", TCRB: "ธนาคารไทยเครดิต", LHB: "ธนาคารแลนด์ แอนด์ เฮ้าส์", KKP: "ธนาคารเกียรตินาคินภัทร", TISCO: "ธนาคารทิสโก้", HSBC: "ธนาคารเอชเอสบีซี", CITI: "ธนาคารซิตี้แบงก์", ICBC: "ธนาคารไอซีบีซี (ไทย)", IBANK: "ธนาคารอิสลามแห่งประเทศไทย" };
  const ld = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const P2 = () => typeof perOn === "function" && perOn(), XQ = () => (P2() && window.stmReqX) || null, ev = (n, d) => { if (P2()) dispatchEvent(new CustomEvent(n, { detail: d })); };
  const toastU = (t, undo) => { toast(t); const e = document.getElementById("toast"); if (!e) return; const b = document.createElement("button"); b.type = "button"; b.className = "stmqu"; b.textContent = "เลิกทำ"; b.onclick = () => { e.hidden = true; undo(); }; e.appendChild(b); clearTimeout(toast.t); toast.t = setTimeout(() => (e.hidden = true), 8000); };
  const age = (at, top) => { const d = new Date(at); if (isNaN(d)) return ""; const t = d.toLocaleString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); return `${Math.abs(new Date(top) - d) < 2000 ? '<span class="stmqs new">ล่าสุด</span> ' : ""}<small class="muted stmqat">เพิ่มเมื่อ ${t}</small>`; };
  const sv = (L) => { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) { } paintFab(); };
  const full = (a) => { const d = dgt(a); return d.length >= 10 && !/x/i.test(String(a)); };
  const has = (acc) => { const d = dgt(acc).replace(/^0+/, ""); return !!d && ld().some((x) => x.k === d); };
  function parse(v) {
    if (typeof v === "string") { const [acc, bank, name] = v.split("|"); return { acc, bank, name }; }
    return v || {};
  }
  function add(items, src) {
    const L = ld(); let n = 0;
    for (const it0 of [].concat(items)) { const it = parse(it0), d = dgt(it.acc).replace(/^0+/, ""); if (d.length < 4 || L.some((x) => x.k === d)) continue;
      L.push({ k: d, acc: String(it.acc || "").trim(), bank: String(it.bank || "").trim().toUpperCase(), name: String(it.name || "").trim(), why: String(it.why || "").trim(), src: String(it.src || src || pgLab()), at: new Date().toISOString() }); n++; }
    sv(L); return n;
  }
  const del = (acc) => { const d = dgt(acc).replace(/^0+/, ""); sv(ld().filter((x) => x.k !== d)); };
  function toggle(it, el) {
    it = parse(it); const st0 = typeof stmNeed === "function" ? stmNeed(it.acc, it.name) : "";
    if (!has(it.acc) && (st0 === "req" || st0 === "got" || st0 === "prop")) return toast(st0 === "req" ? "🕒 บัญชีนี้ขอ statement แล้ว · รอข้อมูลจากธนาคาร (แท็บคุมบัญชี)" : st0 === "got" ? "✓ ได้รับ statement บัญชีนี้แล้ว · รอนำเข้าวิเคราะห์" : "✉ บัญชีนี้เสนอขอไว้แล้ว (รอออกหนังสือ)");
    if (!has(it.acc) && st0 === "asset") {
      if (!confirm(`บัญชีนี้จัดอยู่ในกลุ่มห้างร้านใหญ่ / ร้านทอง / แปลงเป็นทรัพย์สิน\n(${it.name || it.acc})\n\nปกติไม่จำเป็นต้องขอ STM ธนาคาร — แนะนำขอเอกสารประกอบ (ใบเสร็จ / สัญญาซื้อขาย / รายละเอียดทรัพย์สิน) หรือเรียกสอบปากคำแทน\n\nต้องการเพิ่มเข้ารายการขอ STM เป็นกรณีพิเศษ (เช่น สงสัยเป็นบริษัทนอมินี) หรือไม่?`)) return;
    }
    if (P2()) { const x0 = ld(), rs = () => { sv(x0); syncMarks(); syncTx(); }; if (has(it.acc)) { del(it.acc); toastU(`ลบ ${it.name || ""} ${it.bank || ""} ${it.acc} ออกจากรายการรอยืนยันแล้ว`, rs); } else { add(it); toastU(`ขอ statement ${it.name || ""} ${it.bank || ""} ${it.acc} : อยู่ในรายการรอยืนยัน ยังไม่ส่ง${full(it.acc) ? "" : " (เลขบัญชีไม่เต็ม ต้องตรวจเลขเต็มก่อนออกหนังสือ)"}`, rs); } }
    else if (has(it.acc)) { del(it.acc); toast("เอาออกจากรายการขอ statement แล้ว"); } else { add(it); toast(`เพิ่ม ${it.bank || ""} ${it.acc} เข้ารายการขอ statement แล้ว${full(it.acc) ? "" : " (เลขบัญชีไม่เต็ม — ต้องตรวจเลขเต็มก่อนออกหนังสือ)"}`); }
    syncMarks();
  }
  const pgLab = () => { try { const t = (typeof TABS !== "undefined" ? TABS : []).find((x) => x[0] === TAB); return "เลือกจากหน้า " + (t ? t[1] : TAB); } catch (e) { return "เลือกจากเว็บแอพ"; } };
  function syncMarks() { const S = new Set(ld().map((x) => x.k)); document.querySelectorAll("[data-stmq]").forEach((el) => { const d = dgt(el.dataset.stmq.split("|")[0]).replace(/^0+/, ""); el.classList.toggle("inb", S.has(d)); }); document.querySelectorAll("[data-stmqn]").forEach((b) => { b.textContent = S.size || ""; }); }
  const syncTx = () => document.querySelectorAll(".stmqb[data-stmq]").forEach((el) => { el.textContent = btnTxt(el.dataset.stmst || "", el.classList.contains("inb")); });
  const btnTxt = (st, on) => {
    const p2 = typeof perOn === "function" && perOn();
    if (on) return "✓ เลือกแล้ว";
    if (!p2) return st === "req" ? "ขอแล้ว" : st === "prop" ? "เสนอแล้ว" : "＋ขอ STM";
    return st === "req" ? "🕒 รอข้อมูล STM" : st === "got" ? "✓ ได้รับ STM" : st === "prop" ? "✉ เสนอขอแล้ว" : st === "asset" ? "💬 ขอหลักฐาน/สอบปากคำ" : "📄+ ควรขอ STM";
  };
  window.stmReqBtn = (sub, name) => {
    const m = String(sub || "").trim().match(/^([A-Z]{2,6})\s+([\dxX\-]{4,}[\dxX\-]*)/); if (!m) return "";
    const st = typeof stmNeed === "function" ? stmNeed(m[2], name) : "";
    if (st == null) return "";
    const on = has(m[2]), p2 = typeof perOn === "function" && perOn();
    const cls = p2 && st ? " " + st : "";
    const tip = st === "req" ? "ขอ statement แล้ว · รอข้อมูลจากธนาคาร" : st === "got" ? "ได้รับ statement แล้ว · รอนำเข้าวิเคราะห์" : st === "prop" ? "เสนอขอแล้ว (รอออกหนังสือ)" : st === "asset" ? "ห้างร้านใหญ่ / ร้านทอง / แปลงเป็นทรัพย์สิน — แนะนำขอข้อมูลประกอบหรือเรียกสอบปากคำแทน (กดหากต้องการขอ STM เป็นกรณีพิเศษ)" : "ยังไม่ขอ statement (ควรขอ — รวมบุคคลและบริษัทนอมินี) · กดเพิ่มเข้ารายการขอ";
    return ` <button type="button" class="stmqb${cls}${on ? " inb" : ""}" data-stmq="${esc(m[2] + "|" + m[1] + "|" + String(name || ""))}" data-stmst="${esc(st)}" title="${tip}">${btnTxt(st, on)}</button>`;
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-stmq]"); if (!el) return;
    e.preventDefault(); e.stopPropagation(); toggle(el.dataset.stmq, el);
    if (el.classList.contains("stmqb")) { const on = el.classList.contains("inb"); el.textContent = btnTxt(el.dataset.stmst || "", on); }
  }, true);


  function stmWhy(acc) {
    if (typeof DB === "undefined" || !DB) return;
    const d = dgt(acc).replace(/^0+/, ""), C = DB.cps || [], hit = [];
    C.forEach((c, i) => { if (dgt(c[0]).replace(/^0+/, "") === d && !/x/i.test(c[0])) hit.push(c); });
    const st = (DB.accounts || []).find((a) => dgt(a.acc).replace(/^0+/, "") === d);
    if (typeof window.ssOpen !== "function") return toast("ยังโหลดตัวเปิดชาร์ตไม่ได้");
    if (st) return window.ssOpen({ page: "ana", accs: [st.acc], view: "st", title: `${st.bank} ${st.acc} ${st.name} — มี statement แล้ว` }, "ดูเส้นเงิน");
    if (hit.length) { const c = hit[0]; return window.ssOpen({ page: "ana", cpaccs: [c[0]], view: "sum", title: `ทำไมควรขอ statement — ${c[2]} ${c[0]} ${c[1]} : เงินที่โอนกับบัญชีที่มี statement` }, "ดูเส้นเงิน"); }
    if (typeof go === "function") { try { AXF.q = d; } catch (e) { } go("acct"); }
    toast("บัญชีนี้ไม่ปรากฏเป็นคู่โอนในรายการ statement — ดูเหตุผลในหมายเหตุของแท็บคุมบัญชี");
  }
  window.stmWhy = stmWhy;
  const whyIc = () => '<svg class="whyi" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5.5" cy="18.5" r="2.6" fill="currentColor" stroke="none"/><path d="M8.6 15.4 18.5 5.5"/><path d="M11 5.5h7.5V13"/></svg>';
  window.stmWhyBtn = (acc, tx) => { const d = dgt(acc); if (d.length < 6 || /x/i.test(String(acc))) return ""; if (typeof stmNeed === "function" && stmNeed(acc) == null) return "";
    return ` <button type="button" class="stmqb why${tx ? " tx" : ""}" data-stmwhy="${esc(String(acc))}" title="ดูเส้นเงิน — เปิดชาร์ตระหว่างบัญชีนี้กับบัญชีที่มี statement (เหตุผลที่ควรขอ)" aria-label="ดูเส้นเงิน">${whyIc()}${tx ? "<span>ดูเส้นเงิน</span>" : ""}</button>`; };
  window.stmWhyTx = (acc) => ` <button type="button" class="stmqb why tx" data-stmwhy="${esc(String(acc))}" title="เปิดชาร์ตเส้นเงินของบัญชีนี้" aria-label="ดูเส้นเงิน">${whyIc()}<span>ดูเส้นเงิน</span></button>`;
  document.addEventListener("click", (e) => { const el = e.target.closest && e.target.closest("[data-stmwhy]"); if (!el) return; e.preventDefault(); e.stopPropagation(); if (typeof closeModal === "function" && el.closest("#modal")) closeModal(); stmWhy(el.dataset.stmwhy); }, true);
  function paintFab() {
    let b = document.getElementById("stmqFab"); const xq = XQ(), n = ld().length + (xq ? xq.n() : 0);
    if (!n) { if (b) b.hidden = true; return; }
    if (!b) { b = document.createElement("button"); b.id = "stmqFab"; b.type = "button"; b.onclick = () => open(); document.body.appendChild(b); }
    b.hidden = !(typeof DB !== "undefined" && DB); b.innerHTML = `${typeof IC === "function" ? IC("acct", 16) : ""}<span>${P2() ? "รอยืนยัน" : "ขอ statement"}</span><b>${n}</b>`; b.title = P2() ? `รายการรอยืนยัน ${n} รายการ กดเพื่อตรวจ ลบ หรือยืนยันส่ง` : `บัญชีที่เลือกไว้เพื่อขอ statement ${n} บัญชี — กดเพื่อตรวจและส่งเข้าแท็บคุมบัญชี`;
  }
  setInterval(paintFab, 2500);

  function ctl() {
    const P = typeof DB !== "undefined" && DB && DB.plan; if (!P || !P.tabs) return null;
    const t = ctlTabOf(P.tabs); if (!t) return null;
    const R = typeof pshRows === "function" ? pshRows(t.gid) : t.rows || [], hi = R.findIndex((r) => r.some((x) => /^เลขบัญชี$/.test(String(x).trim()))); if (hi < 0) return null;
    const H = R[hi].map((x) => String(x).trim()), c = (re) => H.findIndex((h) => re.test(h));
    let last = hi + 1; for (let i = hi + 1; i < R.length; i++) if (R[i].some(Boolean)) last = i + 1;
    const nos = R.slice(hi + 1).map((r) => +r[c(/^ลำดับ/)] || 0);
    return { gid: t.gid, name: t.name, H, c, last, key: (R[last - 1] || [])[0] || "", no: Math.max(0, ...nos), have: new Set(R.slice(hi + 1).map((r) => dgt(r[c(/^เลขบัญชี$/)]).replace(/^0+/, "")).filter(Boolean)) };
  }
  const wsOk = () => { try { const W = typeof pldWs === "function" ? pldWs() : {}; return !!(W.url && W.token); } catch (e) { return false; } };
  const stmAsk = (bank) => (String(bank || "").toUpperCase() === "KBANK" ? "ขอ statement + KYC + ข้อมูลเครื่อง / พิกัด / IP ของการโอน (ธนาคารกสิกรไทยส่งมาครบ)" : "ขอ statement + KYC (ธนาคารนี้ไม่ส่งข้อมูลเครื่อง / พิกัด)");
  const stmAskS = (bank) => (String(bank || "").toUpperCase() === "KBANK" ? "statement · KYC · เครื่อง / พิกัด / IP" : "statement · KYC");
  window.stmAsk = stmAsk; window.stmAskS = stmAskS;
  function rowOf(T, x, no, by) {
    const v = Array(T.H.length).fill(""), put = (re, s) => { const i = T.c(re); if (i >= 0) v[i] = s; };
    put(/^ลำดับ/, String(no)); put(/^บัญชีธนาคาร|^ธนาคาร/, x.bank ? `${BANK_TH[x.bank] || x.bank} (${x.bank})` : ""); put(/^เลขบัญชี$/, (/^0/.test(x.acc) ? "'" : "") + x.acc); put(/^ชื่อบัญชี/, x.name);
    put(/^หมายเหตุ/, ["เสนอขอ (ยังไม่ออกหนังสือ)", stmAsk(x.bank), x.why, x.src, full(x.acc) ? "" : "เลขบัญชีไม่เต็ม — ต้องตรวจเลขเต็มก่อนออกหนังสือ", full(x.acc) ? "ดูเส้นเงิน: " + location.origin + location.pathname + "#why=" + dgt(x.acc) : "", `เสนอโดย ${by} ${typeof pldNow === "function" ? pldNow() : new Date().toLocaleString("th-TH")}`].filter(Boolean).join(" · "));
    return v;
  }
  async function liveRows(gid) {
    if (typeof SHC === "undefined" || typeof pshLoad !== "function") return false;
    const c = SHC[gid] || (SHC[gid] = { st: 0 }); for (let i = 0; i < 40 && c.st === 1; i++) await new Promise((r) => setTimeout(r, 250));
    c.at = 0; if (c.st !== 1) c.st = 0; await pshLoad(gid); return !!(SHC[gid] && SHC[gid].st === 2);
  }
  async function send(sel) {
    { const P = typeof DB !== "undefined" && DB.plan && DB.plan.tabs, t0 = P && ctlTabOf(P); if (t0 && !(await liveRows(t0.gid))) return toast("อ่านแท็บคุมบัญชีสดจากชีตไม่ได้ — ยังไม่ส่ง (ลองใหม่ / ใช้ปุ่มคัดลอก)"); }
    const T = ctl(); if (!T) return toast("ไม่พบแท็บคุมบัญชีในชีตแผนสั่งการ");
    if (!wsOk()) return toast("ยังไม่ได้เชื่อมสคริปต์ของชีต — ใช้ปุ่มคัดลอกแล้ววางในชีตแทน");
    const L = ld().filter((x) => sel.has(x.k)), dup = L.filter((x) => T.have.has(x.k));
    const by = (typeof hubBy === "function" && hubBy()) || ""; if (!by) { if (P2() && window.pvWho) { closeModal(); if (pvWho(() => open())) return; } toast("เลือกชื่อผู้ทำรายการก่อน (หน้าแผนงาน › ชื่อผู้ทำรายการ)"); return; }
    const go = L.filter((x) => !T.have.has(x.k)); if (!go.length) return toast("ทุกบัญชีที่เลือกมีในแท็บคุมบัญชีอยู่แล้ว");
    if (!confirm(`ยืนยันเพิ่ม ${go.length} บัญชีลงแท็บ "${T.name}" ของชีตแผนสั่งการ ?\n\n${go.map((x) => `• ${x.bank} ${x.acc} ${x.name}${x.why ? " — " + x.why : ""}`).join("\n")}\n\nหมายเหตุในชีตขึ้นต้น "เสนอขอ (ยังไม่ออกหนังสือ)"${dup.length ? `\nข้าม ${dup.length} บัญชีที่มีในแท็บแล้ว` : ""}`)) return;
    let after = T.last, key = T.key, no = T.no, ok = 0; const err = [], okA = [];
    for (const x of go) {
      try { no++; const vals = rowOf(T, x, no, by); await hubCall("rowAdd", { gid: +T.gid, after, key, values: vals }); after++; key = vals[0]; ok++; okA.push(x.acc); del(x.acc); }
      catch (e) { err.push(`${x.acc}: ${e.message}`); break; }
    }
    if (typeof SHC !== "undefined" && SHC[T.gid]) { SHC[T.gid].at = 0; if (SHC[T.gid].st === 1) SHC[T.gid].st = 2; } if (typeof pshLoad === "function") setTimeout(() => pshLoad(T.gid), 1500);
    if (okA.length) ev("stmq:sent", okA);
    toast(ok ? `เพิ่มลงแท็บคุมบัญชีแล้ว ${ok} บัญชี${err.length ? " — หยุดที่ " + err[0] : ""}` : "ส่งไม่สำเร็จ: " + (err[0] || ""));
    open();
  }
  function tsv(L) { const T = ctl(); return L.map((x) => [x.bank ? `${BANK_TH[x.bank] || x.bank} (${x.bank})` : "", x.acc, x.name, "เสนอขอ (จากเว็บแอพ)", [stmAsk(x.bank), x.why, x.src].filter(Boolean).join(" · ")].join("\t")).join("\n"); }
  function open() {
    const p2 = P2(), X = XQ(), L = p2 ? ld().sort((a, b) => (a.at < b.at ? 1 : -1)) : ld(), xh = X ? X.html(age) : "", T = ctl(), sel = new Set(L.map((x) => x.k)), st = (x) => (typeof stmNeed === "function" ? stmNeed(x.acc) : "");
    const stL = (x) => { const s = st(x); return T && T.have.has(x.k) ? `<span class="stmqs on">มีในแท็บคุมบัญชีแล้ว</span>` : s === "req" ? `<span class="stmqs">ขอแล้ว · รอผล</span>` : s === "got" ? `<span class="stmqs">ได้แล้ว · รอนำเข้า</span>` : s == null ? `<span class="stmqs on">มี statement แล้ว</span>` : ""; };
    openModal(`<div class="stmqm"><h2>${typeof IC === "function" ? IC("acct", 18) : ""} ${p2 ? "รายการรอยืนยัน" : "บัญชีที่จะขอ statement เพิ่ม"} <small class="muted">${p2 ? "ยังไม่ส่งเข้าชีตจนกว่าจะกดยืนยัน" : L.length + " บัญชี"}</small><button class="ibx" type="button" data-close title="ปิด">✕</button></h2>
      ${p2 && L.length ? `<h3 class="stmqh">ขอ statement <small class="muted">${L.length} บัญชี</small></h3>` : ""}${L.length ? `<div class="stmqw"><table class="stmqt"><thead><tr><th><input type="checkbox" id="stmqAll" checked aria-label="เลือกทั้งหมด"></th><th>บัญชี</th><th>เหตุผลที่ขอ (ใส่หมายเหตุในชีต)</th><th></th></tr></thead><tbody>${L.map((x) => `<tr><td><input type="checkbox" data-stmqs="${x.k}" checked></td><td><b>${esc(x.name || "-")}</b>${p2 ? " " + age(x.at, L[0].at) : ""}<br><small>${esc(x.bank)} ${esc(x.acc)}${full(x.acc) ? "" : ` <span class="stmqs warn">เลขไม่เต็ม</span>`}</small> <span class="stmqs ask" title="${esc(stmAsk(x.bank))}">ขอ ${esc(stmAskS(x.bank))}</span> ${stL(x)}${window.stmWhyBtn ? stmWhyBtn(x.acc, 1) : ""}<br><small class="muted">${esc(x.src || "")}</small></td><td><input type="text" data-stmqw="${x.k}" value="${esc(x.why || "")}" placeholder="เช่น ผู้รับรายใหญ่ปลายสาย / ตรวจผู้ได้ประโยชน์สุดท้าย"></td><td><button class="ibx sm" type="button" data-stmqd="${x.k}" title="เอาออก">✕</button></td></tr>`).join("")}</tbody></table></div>` : p2 ? (xh ? "" : `<p class="muted">ยังไม่มีรายการ กดปุ่มขอ statement หรือพิสูจน์ทราบที่คนหรือบัญชีใดก็ได้ รายการจะมารออยู่ที่นี่</p>`) : `<p class="muted">ยังไม่มีบัญชี — กดแท็กสามเหลี่ยมบนวงกลมในผัง Timeline / ไล่เงินเรียงกรรม หรือปุ่ม ＋ขอ STM ในตารางผลวิเคราะห์ความเชื่อมโยง</p>`}
      <div class="stmqa">${L.length ? `${T ? `<button class="btn" type="button" id="stmqSend"${wsOk() ? "" : " disabled title=\"ยังไม่ได้เชื่อมสคริปต์ของชีต\""}>${p2 ? "ยืนยันส่งขอ statement" : "ส่งเข้าแท็บคุมบัญชี (ยืนยันก่อน)"}</button>` : ""}<button class="btn o" type="button" id="stmqCp">คัดลอก (วางในชีต)</button><button class="btn o" type="button" id="stmqXl">Excel</button><button class="btn o" type="button" id="stmqClr">ล้างรายการ</button>` : ""}</div>${xh}
      <p class="muted" style="font-size:.85em;margin-top:10px">${typeof infoI === "function" ? infoI("ส่งเข้าแท็บคุมบัญชี = เพิ่มแถวต่อท้ายตาราง หมายเหตุ = เสนอขอ (ยังไม่ออกหนังสือ) · เหตุผล · ที่มา · ลิงก์ดูเส้นเงิน · ผู้เสนอ · วันเวลา (คอลัมน์ DATA เว้นว่าง) ; ไม่ใช่การออกหนังสือ — ผู้รับผิดชอบออกหนังสือแล้วแก้สถานะในชีตเอง ; บัญชีที่เห็นแค่เลขท้ายต้องตรวจเลขเต็มก่อน") : ""} การเลือกบัญชีเป็นข้อเสนอให้ตรวจ ไม่ใช่การสรุปบทบาท</p></div>`, "wide");
    const box = document.getElementById("modalBox");
    box.oninput = (e) => { const w = e.target.closest("[data-stmqw]"); if (w) { const A = ld(), x = A.find((y) => y.k === w.dataset.stmqw); if (x) { x.why = w.value; sv(A); } } };
    box.onchange = (e) => { if (e.target.id === "stmqAll") box.querySelectorAll("[data-stmqs]").forEach((c) => (c.checked = e.target.checked)); };
    box.onclick = (e) => {
      if (e.target.closest("[data-close]")) return closeModal();
      if (X && X.click(e, open)) return paintFab();
      const d = e.target.closest("[data-stmqd]"); if (d) { const A = ld().filter((y) => y.k !== d.dataset.stmqd); sv(A); syncMarks(); if (p2) syncTx(); ev("stmq:chg"); return open(); }
      const pick = () => new Set([...box.querySelectorAll("[data-stmqs]")].filter((c) => c.checked).map((c) => c.dataset.stmqs));
      if (e.target.id === "stmqSend") return send(pick());
      if (e.target.id === "stmqCp") { const P = pick(); navigator.clipboard.writeText(tsv(ld().filter((x) => P.has(x.k)))).then(() => toast("คัดลอกแล้ว — วางในแท็บคุมบัญชี (ธนาคาร / เลขบัญชี / ชื่อ / DATA / หมายเหตุ)"), () => toast("คัดลอกไม่ได้")); return; }
      if (e.target.id === "stmqXl" && typeof xlsxBook === "function") { const P = pick(), R = ld().filter((x) => P.has(x.k)); xlsxBook([{ name: "ขอ statement", rows: [["ธนาคาร", "เลขบัญชี", "ชื่อบัญชี", "สิ่งที่ขอ", "เหตุผล", "ที่มา", "เลขเต็ม"], ...R.map((x) => [x.bank, x.acc, x.name, stmAskS(x.bank), x.why, x.src, full(x.acc) ? "ใช่" : "ไม่เต็ม"])] }], typeof fName === "function" ? fName(["บัญชีที่จะขอ statement เพิ่ม"], ".xlsx") : "ขอ statement.xlsx"); return; }
      if (e.target.id === "stmqClr") { if (confirm("ล้างรายการบัญชีที่จะขอ statement ทั้งหมดในเครื่องนี้ ?")) { sv([]); syncMarks(); if (p2) syncTx(); ev("stmq:chg"); closeModal(); } }
    };
  }
  window.stmReq = { add: (items, src) => { const n = add(items, src); syncMarks(); return n; }, del, has, list: ld, open, toggle, ctl };
  new MutationObserver(() => { clearTimeout(syncMarks.t); syncMarks.t = setTimeout(syncMarks, 200); }).observe(document.documentElement, { childList: true, subtree: true });
  const css = `#stmqFab{position:fixed;left:16px;bottom:16px;z-index:58;display:flex;align-items:center;gap:6px;border:0;border-radius:999px;background:#1565C0;color:#fff;padding:9px 14px;font:inherit;font-weight:700;box-shadow:0 6px 18px rgba(0,30,80,.3);cursor:pointer}#stmqFab b{background:#FFD403;color:#00264D;border-radius:999px;padding:0 8px}
@media(max-width:760px){#stmqFab{bottom:96px;left:12px}}
.stmqb{border:1px solid #1565C0;background:#fff;color:#1565C0;border-radius:999px;padding:1px 8px;font:inherit;font-size:.78em;font-weight:700;cursor:pointer;white-space:nowrap}.stmqb.inb{background:#1565C0;color:#fff}.stmqb.req{border-color:#F57C00;color:#C2410C;background:#FFF7ED}.stmqb.got{border-color:#00897B;color:#00695C;background:#E0F2F1}.stmqb.prop{border-color:#1E88E5;color:#1565C0;background:#EFF6FF}.stmqb.asset{border-color:#7C3AED;color:#6D28D9;background:#F5F3FF}.stmqb.why{position:relative;display:inline-block!important;-webkit-appearance:none;appearance:none;box-sizing:border-box;width:24px;min-width:24px;height:20px;padding:0!important;margin:0 0 0 7px;border:0;border-radius:6px;background:#00796B;color:#fff;vertical-align:-4px;line-height:0;font-size:0;flex:none;box-shadow:0 1px 2px rgba(0,40,30,.25);cursor:pointer;transition:background .15s,transform .1s}.stmqb.why:hover{background:#004D40}.stmqb.why:active{transform:scale(.94)}.stmqb.why:focus-visible{outline:2px solid #FFD403;outline-offset:1px}.stmqb.why svg.whyi{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;display:block;pointer-events:none}.stmqb.why.tx{width:auto;min-width:0;height:22px;padding:0 10px 0 26px!important;border-radius:999px;font-size:.8rem;line-height:22px;font-weight:700;white-space:nowrap}.stmqb.why.tx svg.whyi{left:9px;margin:-7px 0 0 0}.stmqb.why.tx span{white-space:nowrap;vertical-align:top}
.stmb{cursor:pointer}.stmb .bin{display:none}.stmb.inb .bin{display:inline}.stmb:not(.stmb2).inb path{stroke:#1565C0;stroke-width:3}
.stmqm h2{display:flex;align-items:center;gap:8px}.stmqm h2 .ibx{margin-left:auto}.stmqt{width:100%;border-collapse:collapse}.stmqt td,.stmqt th{padding:6px;border-bottom:1px solid var(--line,#e3e8ef);vertical-align:top;text-align:left}.stmqt input[type=text]{width:100%;min-width:180px}
.stmqs{display:inline-block;font-size:.75em;border-radius:6px;padding:0 6px;background:#FFF3E0;color:#E65100}.stmqs.on{background:#E8F5E9;color:#2E7D32}.stmqs.warn{background:#FFEBEE;color:#C62828}.stmqs.ask{background:#E3F2FD;color:#0D47A1;border-color:#90CAF9;white-space:nowrap}.stmqs.new{background:#FFD403;color:#00264D;font-weight:700}.stmqat{white-space:nowrap}.stmqh{margin:18px 0 4px;font-size:1.05rem}.stmqw{overflow-x:auto}.stmqu{margin-left:12px;border:1px solid currentColor;background:none;color:inherit;border-radius:999px;padding:4px 14px;font:inherit;font-weight:700;cursor:pointer}.stmqa{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:12px}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
