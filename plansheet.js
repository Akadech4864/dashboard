/* แผนงานแบบแท็บชีต (ผู้ใช้สั่ง 10 ธ.ค. 69 : "ตารางงานในเว็บแอพ กับตารางงานใน google sheet แผนงานไม่สอดคล้องกัน … ลดเมนูหลัก ไปรวมกันแบบใน gg sheet
   แล้วเหมือนกดแท็บเอา … ทำเป็นแบบตาราง กรองตารางได้ทุกแบบทุกคอลัมน์ ค้นหาได้ แบบใน google sheet")
   ใช้เฉพาะเว็บที่มีชีตแผนสั่งการ (DB.plan.tabs จาก webapp/plan_daily.py sheet_tabs) :
   - เมนูหลักเหลือ "แผนงาน" เมนูเดียว ; งาน / ความคืบหน้า · ประเด็นนำสืบ · ประชุม / คำสั่งการ · ข้อต่อสู้ (ผู้ใช้สั่ง 10 ธ.ค. 69 "เพื่อจะได้รู้ต้องทำการบ้านอะไร") ไม่อยู่เมนูหลัก (navHide) แต่เปิดเป็นแท็บในหน้าแผนงาน
   - แถบแท็บ = ภาพรวม + ทุกแท็บของชีต (ตามชื่อ / ลำดับในชีต) + กระดานข่าว + หน้าของระบบที่รวมเข้ามา
   - แท็บชีต = อ่านชีตสด (CSV) ทุกครั้งที่เปิด ; ไม่ได้ = ข้อมูลรอบ build ; ตาราง : ค้นหาทั้งแท็บ + ปุ่มกรองทุกหัวคอลัมน์แบบ Google Sheet
     (เลือกค่า / ค้นค่า / เงื่อนไข / เรียง) + ล้างตัวกรอง + Excel ตามตัวกรอง + เปิดแท็บนั้นในชีต
   - คอลัมน์ข้อมูลส่วนบุคคล (เลขบัตร / IMEI / เบอร์มือถือ) ไม่แสดง — ตรรกะเดียวกับ plan_daily.py PRIV_COL
   ห้ามเขียนชื่อบุคคล / คดี / ลิงก์ชีต ในไฟล์นี้ */
const PSH_HIDE = ["work", "iss", "meet", "defences"];                                 // ไม่อยู่เมนูหลักเมื่อมีชีตแผนสั่งการ
const PSH_HUB = ["plan", "iss", "meet", "defences"];                                  // หน้าที่แสดงแถบแท็บของแผนงาน
const SH_PRIV = /เลขบัตร|ประจำตัว|13\s*หลัก|IMEI|ทะเบียนรถ|^อายุ$|มือถือ|วันเกิด|สถานะผู้อาศัย|ที่อยู่(?!.*(?:ธนาคาร|บริษัท))|เบอร์โทร(?!.*ธนาคาร)/;
const SH_MULTI = /ชุด|ผู้รับผิดชอบ|รหัสงาน|งานที่เกี่ยวข้อง|งานก่อนหน้า/;
const SHC = {}, SHS = {}, SHQ = {};                                       // SHC แคชชีตสด {gid: {rows, at, st}} ; SHS สถานะตัวกรองรายตาราง ; SHQ คำค้นรายแท็บ
function pshOn() { return typeof DB !== "undefined" && !!(DB.plan && DB.plan.plan && Array.isArray(DB.plan.tabs) && DB.plan.tabs.length); }
window.pshOn = pshOn;
window.navHide = (k) => pshOn() && PSH_HIDE.includes(k) && !(k === "iss" && typeof PERN === "function" && PERN());   // เว็บ per : ประเด็นนำสืบเป็นเมนูของงานสอบสวน
(() => { const t = TABS.find((x) => x[0] === "plan"); if (t) t[1] = "แผนงาน"; })();

/* ---------- แถบแท็บ ---------- */
const pshCur = () => (TAB === "plan" ? (PLDV === "hub" ? pshGidOf(/ส่งงาน/) : PLDV) : TAB);
const pshGidOf = (rx) => { const t = (DB.plan.tabs || []).find((x) => rx.test(x.name)); return t ? "sh:" + t.gid : "plan"; };
function pshTabs() {
  const P = DB.plan, L = [["plan", "ภาพรวม", "chart"]];
  (P.tabs || []).forEach((t) => L.push(["sh:" + t.gid, t.name, "list"]));
  if (P.news && (P.news.items || []).length) L.push(["news", "กระดานข่าว", "bell"]);
  const np = typeof pldPend === "function" ? pldPend().length : 0; if (np) L.push(["pend", `รอส่งเข้าชีต ${np}`, "send"]);
  const sys = [["defences", "ข้อต่อสู้", "shield"], ["iss", "ประเด็นนำสืบ (ระบบ)", "zoom"], ["meet", "ประชุม / คำสั่งการ", "cal"]].filter(([k]) => !(window.navNA && navNA(k)));
  return { L, sys };
}
function pshBarH() {
  const { L, sys } = pshTabs(), cur = pshCur(), P = DB.plan;
  const b = ([k, l, ic]) => `<button type="button" class="psht${cur === k ? " on" : ""}" data-psht="${esc(k)}">${IC(ic, 14)}<span>${esc(l)}</span></button>`;
  const subs = TAB === "iss" && typeof SUBS !== "undefined" && SUBS.iss ? SUBS.iss() : [];
  return `<div id="pshBar" class="pshbar"><div class="pshrow"><div class="pshtabs">${L.map(b).join("")}${sys.length ? `<i class="pshsep"></i>${sys.map(b).join("")}` : ""}</div>
    <span class="pshact"><button class="btn sm" type="button" data-pshx="add" title="สั่งงานพิสูจน์ใหม่ (AI ช่วยร่าง / แบ่งงาน) แล้วส่งเข้าชีต">＋ สั่งงาน</button><button class="ibx" type="button" data-pshx="up" title="ส่งงาน / อัปโหลดไฟล์ / ลิงก์ เข้าโฟลเดอร์งาน">${IC("send", 16)}</button><button class="ibx" type="button" data-pshx="rl" title="อ่านชีตใหม่">${IC("reset", 16)}</button>${P.sheet && P.sheet.url ? `<button class="ibx" type="button" data-pshx="op" title="เปิดชีตแผนสั่งการ (แท็บที่เลือก)">${IC("ext", 16)}</button>` : ""}</span></div>
    ${subs.length ? `<div class="pshsub">${subs.map((x) => `<button type="button" class="chip${x.on ? " on" : ""}" data-pshs="${esc(x.go)}">${IC(x.ic, 14)} ${esc(x.l)}</button>`).join("")}</div>` : ""}</div>`;
}
function pshBarClick(e) {
  const t = e.target.closest("[data-psht],[data-pshx],[data-pshs]"); if (!t) return; e.stopPropagation(); e.preventDefault();
  const d = t.dataset, P = DB.plan;
  if (d.psht) { const k = d.psht; if (k === "iss" || k === "meet" || k === "defences") return go(k); PLDV = k; if (TAB !== "plan") return go("plan"); render(); return window.scrollTo(0, 0); }
  if (d.pshs) { const [, , s] = d.pshs.split("|"); if (s && typeof ISV !== "undefined") ISV = s; return render(); }
  if (d.pshx === "add") return typeof pldAdd === "function" && pldAdd({ kind: "manual" });
  if (d.pshx === "up") { PLDV = "hub"; if (TAB !== "plan") return go("plan"); return render(); }
  if (d.pshx === "rl") { Object.keys(SHC).forEach((k) => delete SHC[k]); if (typeof PLDLIVE !== "undefined") { PLDLIVE = 0; pldLive(); } if (typeof pldWs === "function" && pldWs().url) { HUBST = 0; hubLoad(true); } return render(); }
  if (d.pshx === "op") { const c = pshCur(), g = /^sh:/.test(c) ? c.slice(3) : ""; return window.open(P.sheet.url.replace(/[?#].*$/, "") + (g ? "#gid=" + g : ""), "_blank", "noopener"); }
}
/* แถบแท็บอยู่บนสุดของ #main ทุกหน้าที่รวมเข้ามา (หน้าเดิมวาด #main ใหม่ทั้งหน้า = ใส่แถบคืนเอง) */
function pshMount() {
  const m = $("#main"); if (!m || !pshOn() || !PSH_HUB.includes(TAB)) return;
  const per = typeof PERN === "function" && PERN(); if (per && (TAB === "iss" || TAB === "defences")) return;   // เว็บ per : สองหน้านี้อยู่เมนู ประเด็นนำสืบ ไม่ใช้แถบของแผนงาน
  if (!m.firstElementChild || m.firstElementChild.id !== "pshBar") { const w = document.createElement("div"); w.innerHTML = pshBarH(); const bar = w.firstElementChild; bar.addEventListener("click", pshBarClick); m.prepend(bar); }
  if (!per) $$("#tabs button[data-t]").forEach((b) => { if (b.dataset.t === "plan") b.classList.add("on"); });
}
(() => { const go_ = () => { const m = $("#main"); if (!m) return setTimeout(go_, 300); new MutationObserver(() => pshMount()).observe(m, { childList: true }); }; go_(); })();

/* ---------- แท็บชีต ---------- */
async function pshLoad(gid) {
  const sh = DB.plan.sheet || {}; if (!sh.id) return;
  const c = SHC[gid] || (SHC[gid] = { st: 0 }); if (c.st === 1 || (c.st === 2 && Date.now() - c.at < 120000)) return;
  c.st = 1;
  try { const r = await fetch(`https://docs.google.com/spreadsheets/d/${sh.id}/export?format=csv&gid=${gid}`, { credentials: "omit", cache: "no-store" }); if (!r.ok) throw new Error(r.status);
    c.rows = pldCsv(await r.text()); c.at = Date.now(); c.st = 2; } catch (e) { c.st = 3; }
  if (TAB === "plan" && PLDV === "sh:" + gid) pPlan(true); else if (window.pxEmbedLive) pxEmbedLive(gid);
}
function pshRows(gid) {
  const t = DB.plan.tabs.find((x) => String(x.gid) === String(gid)), c = SHC[gid];
  let R = (c && c.st === 2 && c.rows) || (t && t.rows) || [];
  R = R.map((r) => r.map((x) => String(x == null ? "" : x).trim())); while (R.length && !R[R.length - 1].some(Boolean)) R.pop();
  return R;
}
/* แบ่งแท็บเป็นตาราง : แถวที่มีข้อความช่องเดียว = หัวเรื่อง ; แถวแรกหลังหัวเรื่อง = หัวคอลัมน์ ; แถวว่าง / หัวเรื่องถัดไป = จบตาราง */
/* แถวหมายเหตุยาวใต้หัวเรื่อง (อาจมีช่องยอดรวมอยู่ด้วย) = หัวเรื่อง ไม่ใช่หัวคอลัมน์ : เดิมอ่านเป็นหัวคอลัมน์ คอลัมน์ข้อมูลส่วนบุคคลจึงไม่ถูกซ่อน (22 ธ.ค. 69) */
const pshTit = (r, ne) => !!r[0] && (ne === 1 || /^หมายเหตุ\s*\d*\s*[:：]/.test(r[0]) || (ne <= 2 && r[0].length > 60));
const pshId13 = (x) => /^\d[\d\s-]*$/.test(x) && x.replace(/\D/g, "").length === 13;   // เลข 13 หลัก = ไม่แสดงบนเว็บ ไม่ว่าหัวคอลัมน์จะเขียนอย่างไร
function pshBlocks(R) {
  const B = []; let T = [], cur = null, LH = null;   /* LH = หัวคอลัมน์ล่าสุดที่ขึ้นต้นด้วย ลำดับ : ตารางย่อยถัดไปที่เริ่มด้วยเลขลำดับเลย (ไม่มีแถวหัว) ใช้หัวเดิม */
  const close = () => { if (cur) B.push(cur); cur = null; };
  R.forEach((r) => { const ne = r.filter(Boolean).length;
    if (!ne) return close();
    if (pshTit(r, ne) && (!cur || cur.rows.length)) { close(); return T.push(r.filter(Boolean).join(" · ")); }
    if (!cur && LH && /^\d{1,3}$/.test(r[0])) { cur = { titles: T, head: LH, rows: [r] }; T = []; } else if (!cur) { cur = { titles: T, head: r, rows: [] }; T = []; if (/^ลำดับ/.test(r[0])) LH = r; } else cur.rows.push(r); });
  close(); if (T.length) B.push({ titles: T, head: [], rows: [] });
  return B.map((b) => { const W = Math.max(b.head.length, ...b.rows.map((r) => r.length), 0);
    const cols = []; for (let c = 0; c < W; c++) { const h = (b.head[c] || "").replace(/\s*\n\s*/g, " "); if (!h && !b.rows.some((r) => r[c])) continue; if (h && SH_PRIV.test(h) && h.length < 40) continue; { const v = b.rows.map((r) => r[c] || "").filter(Boolean); if (v.length && v.filter(pshId13).length / v.length >= 0.3) continue; } cols.push({ c, h: h || pshLetter(c) }); }
    cols.forEach((o) => { const v = b.rows.map((r) => r[o.c] || "").filter(Boolean); const num = v.filter((x) => pshNum(x) != null).length; o.num = v.length > 0 && num / v.length >= 0.7 && v.filter((x) => /^\d{9,}$/.test(x)).length / v.length < 0.3 && !/เลขบัญชี|เลขที่|เลขหนังสือ|รหัส|เลขบัตร|โทร/.test(o.h);   /* เลขบัญชี / เลขหนังสือ ไม่ใช่จำนวน (เดิมแสดงมีจุลภาค 2,048,389,662) */
      o.date = !o.num && v.length > 0 && v.filter((x) => /^\d{1,2}\/\d{1,2}\/\d{4}/.test(x)).length / v.length >= 0.7;
      o.long = v.length > 0 && v.reduce((a, x) => a + x.length, 0) / v.length > 40;
      o.multi = SH_MULTI.test(o.h) || (v.length > 2 && v.filter((x) => /,\s/.test(x) && x.length < 120).length / v.length >= 0.3); });
    return { titles: b.titles, cols, rows: b.rows.map((r) => cols.map((o) => r[o.c] || "")) }; }).filter((b) => b.titles.length || b.rows.length || b.cols.length);
}
const pshLetter = (n) => { let s = ""; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
const pshNum = (s) => { const t = String(s).replace(/[฿,\s%]/g, ""); return /^-?\d+(\.\d+)?$/.test(t) ? +t : null; };
const pshVals = (o, x) => { const a = o.multi ? String(x).split(/\s*,\s*/).filter(Boolean) : [x]; return a.length ? a.map((v) => v || "(ว่าง)") : ["(ว่าง)"]; };
const pshKey = (o, x) => (o.date ? pldIso(x) || x : o.num ? pshNum(x) ?? -Infinity : String(x));
function pshPass(b, st, r, skip) {
  return b.cols.every((o, i) => { if (i === skip) return true; const F = st.f[i], C = st.cf[i], x = r[i];
    if (F && !pshVals(o, x).some((v) => F.has(v))) return false;
    if (C && C.trim() && !cfMatch(x, pshNum(x) || 0, C, o.num)) return false; return true; });
}
function pshFilter(gid, bi, b) {
  const st = SHS[gid + ":" + bi] || (SHS[gid + ":" + bi] = { f: {}, cf: {}, sort: null }), q = (SHQ[gid] || "").trim().toLowerCase();
  let R = b.rows.filter((r) => pshPass(b, st, r, -1) && (!q || r.join(" ").toLowerCase().includes(q)));
  if (st.sort) { const [i, d] = st.sort, o = b.cols[i]; R = R.slice().sort((a, c) => { const x = pshKey(o, a[i]), y = pshKey(o, c[i]); return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "th", { numeric: true })) * d; }); }
  return { R, st };
}
const pshAct = (st) => !!(st && (Object.keys(st.f).length || Object.values(st.cf).some((v) => v && v.trim()) || st.sort));
function pshCell(o, x, gid) {
  if (!x || /^#(REF|N\/A|VALUE|NAME|ERROR)/.test(x)) return "";
  let h = esc(x).split(/(https?:\/\/[^\s<"']+)/).map((z, j) => (j % 2 ? z : z.replace(/(^|\D)(\d{13}|\d-\d{4}-\d{5}-\d{2}-\d)(?!\d)/g, "$1(เลขบัตร ไม่แสดง)"))).join("").replace(/\n/g, "<br>");   /* เลข 13 หลักในลิงก์ข่าว = เลขบทความ ไม่ใช่เลขบัตร */
  if (/https?:\/\//.test(x)) h = h.replace(/(https?:\/\/[^\s<"']+)/g, (u) => `<a href="${u}" target="_blank" rel="noopener" class="pshln">${IC("ext", 12)} ลิงก์</a>`);
  if (PLD && /\bT\d{2,3}\b/.test(x)) h = h.replace(/\bT\d{2,3}\b/g, (id) => (PLD.plan.tasks.some((t) => t.id === id) ? `<a href="#" data-pldt="${id}" class="pldlk">${id}</a>` : id));
  if (o.num && !/[฿%]/.test(x)) { const n = pshNum(x); if (n != null && Math.abs(n) >= 1000) h = esc(n % 1 ? fmt(n) : fmt0(n)); }
  if (/^(สถานะ|เร่งด่วน)/.test(o.h) && typeof pldStB === "function") h = /เร่งด่วน/.test(o.h) ? `<span class="pshpr" style="--c:${(PLD_PRIO || {})[x] || "#78909C"}">${esc(x)}</span>` : pldStB(x);
  return h;
}
function pshView(gid) {
  const t = DB.plan.tabs.find((x) => String(x.gid) === String(gid)); if (!t) return `<div class="card"><p class="muted">ไม่พบแท็บนี้ในชีต</p></div>`;
  setTimeout(() => pshLoad(gid), 10);
  const c = SHC[gid], B = pshBlocks(pshRows(gid)), q = SHQ[gid] || "";
  const any = q || B.some((b, i) => pshAct(SHS[gid + ":" + i]));
  const src = c && c.st === 2 ? `ข้อมูลสดจากชีต ${new Date(c.at).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} น.` : c && c.st === 1 ? "กำลังอ่านชีตล่าสุด…" : c && c.st === 3 ? "อ่านชีตสดไม่ได้ — แสดงข้อมูลรอบสร้างเว็บ" : "กำลังอ่านชีต…";
  const upB = /งาน|ส่งงาน/.test(t.name) ? `<button class="btn sm o" type="button" data-pshv="up">${IC("send", 14)} ส่งงาน / อัปโหลดไฟล์</button>` : "";
  let tot = 0, shown = 0;
  const tabs = B.map((b, i) => { const { R, st } = pshFilter(gid, i, b); tot += b.rows.length; shown += R.length;
    const hd = b.cols.map((o, j) => { const on = st.f[j] || (st.cf[j] && st.cf[j].trim()) || (st.sort && st.sort[0] === j);
      return `<th class="${o.num ? "n" : ""}${o.long ? " pshlg" : ""}"><span class="pshh">${esc(o.h)}</span><button type="button" class="pshfb${on ? " on" : ""}" data-pshf="${i}:${j}" title="กรอง / เรียง คอลัมน์นี้">${st.sort && st.sort[0] === j ? (st.sort[1] > 0 ? "▲" : "▼") : ""}<svg viewBox="0 0 24 24" width="13" height="13"><path d="M3 5h18l-7 8v6l-4 2v-8z" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button></th>`; }).join("");
    const body = R.map((r) => `<tr${r.some((x) => /^T\d{2,3}$/.test(x)) ? ` class="pshtr" data-pldt="${esc(r.find((x) => /^T\d{2,3}$/.test(x)))}"` : ""}>${b.cols.map((o, j) => `<td class="${o.num ? "n" : ""}${o.long ? " pshlg" : ""}">${pshCell(o, r[j], gid)}</td>`).join("")}</tr>`).join("");
    return `<div class="card pshcard">${b.titles.length ? `<div class="pshti">${b.titles.map((x, k) => (k ? `<p class="muted">${esc(x)}</p>` : `<h3>${esc(x)}</h3>`)).join("")}</div>` : ""}
      ${b.cols.length ? `<div class="pshcnt muted">${R.length === b.rows.length ? `${fmt0(b.rows.length)} แถว` : `${fmt0(R.length)} / ${fmt0(b.rows.length)} แถว`}${pshAct(st) ? ` <button class="chip" type="button" data-pshc="${i}">${IC("x", 12)} ล้างตัวกรองตารางนี้</button>` : ""}</div>
      <div class="tblwrap pshwrap" data-noxbar="1"><table class="psht2" data-enh="1"><thead><tr>${hd}</tr></thead><tbody>${body || `<tr><td colspan="${b.cols.length}" class="muted" style="text-align:center">${b.rows.length ? "ไม่พบแถวตามตัวกรอง" : "ยังไม่มีข้อมูลในตารางนี้"}</td></tr>`}</tbody></table></div>` : ""}</div>`; }).join("");
  return `<div class="pshv" data-gid="${esc(gid)}"><div class="card pshtool"><label class="sbox pshq">${IC("search", 16)}<input type="search" data-pshq value="${esc(q)}" placeholder="ค้นหาในแท็บ ${esc(t.name)}" autocomplete="off"></label>
      <span class="pshn">${any ? `${fmt0(shown)} / ${fmt0(tot)}` : fmt0(tot)} แถว</span>${any ? `<button class="chip" type="button" data-pshc="all">${IC("reset", 13)} ล้างตัวกรองทั้งหมด</button>` : ""}
      <span class="pshr">${upB}<button class="ibx" type="button" data-pshv="xl" title="Excel ตามตัวกรอง">${IC("xls", 16)}</button>${infoI("ตารางเดียวกับแท็บ " + t.name + " ในชีตแผนสั่งการ (อ่านสดทุกครั้งที่เปิด) ; ปุ่มกรวยที่หัวคอลัมน์ = กรองแบบ Google Sheet : เลือกค่า / ค้นค่า / เงื่อนไข (มีคำว่า ; หลายคำคั่น , = หรือ ; ! นำหน้า = ไม่เอา ; ตัวเลข ≥ 1000 หรือ 100-500) / เรียง ; ช่องค้นหา = ค้นทุกคอลัมน์ทุกตารางในแท็บ ; แก้ข้อมูลในชีต แล้วกดอ่านชีตใหม่ ; " + src)}</span>
      <span class="muted pshsrc">${esc(src)}</span></div>${tabs || `<div class="card"><p class="muted">แท็บนี้ยังไม่มีข้อมูล</p></div>`}</div>`;
}
function pshWire(gid) {
  const v = $(".pshv"); if (!v) return;
  const qi = v.querySelector("[data-pshq]"); let tm;
  if (qi) qi.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { SHQ[gid] = qi.value; const p = qi.selectionStart; pPlan(true); const n = $(".pshv [data-pshq]"); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250); };
  v.addEventListener("click", (e) => {
    const f = e.target.closest("[data-pshf]"); if (f) { e.stopPropagation(); const [bi, j] = f.dataset.pshf.split(":").map(Number); return pshPop(f, gid, bi, j); }
    const c = e.target.closest("[data-pshc]"); if (c) { e.stopPropagation(); if (c.dataset.pshc === "all") { SHQ[gid] = ""; Object.keys(SHS).forEach((k) => k.startsWith(gid + ":") && delete SHS[k]); } else delete SHS[gid + ":" + c.dataset.pshc]; return pPlan(true); }
    const x = e.target.closest("[data-pshv]"); if (x) { e.stopPropagation(); if (x.dataset.pshv === "up") { PLDV = "hub"; return render(); } if (x.dataset.pshv === "xl") return pshXl(gid); }
  }, true);
}
function pshPop(btn, gid, bi, j) {
  $$(".pshpop").forEach((x) => x.remove());
  const B = pshBlocks(pshRows(gid)), b = B[bi], o = b.cols[j], key = gid + ":" + bi, st = SHS[key] || (SHS[key] = { f: {}, cf: {}, sort: null });
  const all = new Map(); b.rows.forEach((r) => pshVals(o, r[j]).forEach((v) => all.set(v, 0)));
  b.rows.filter((r) => pshPass(b, st, r, j)).forEach((r) => pshVals(o, r[j]).forEach((v) => all.set(v, (all.get(v) || 0) + 1)));
  const vals = [...all.keys()].sort((a, c) => { const x = pshKey(o, a === "(ว่าง)" ? "" : a), y = pshKey(o, c === "(ว่าง)" ? "" : c); return typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "th", { numeric: true }); });
  const sel = st.f[j] ? new Set(st.f[j]) : new Set(vals);
  const p = document.createElement("div"); p.className = "pshpop";
  p.innerHTML = `<div class="pshph"><b>${esc(o.h)}</b><button class="ibx" type="button" data-pp="x" title="ปิด">${IC("x", 14)}</button></div>
    <div class="pshps"><button class="chip" type="button" data-pp="a">เรียง ${o.num ? "น้อย → มาก" : o.date ? "เก่า → ใหม่" : "ก → ฮ"}</button><button class="chip" type="button" data-pp="d">เรียง ${o.num ? "มาก → น้อย" : o.date ? "ใหม่ → เก่า" : "ฮ → ก"}</button></div>
    <div class="pshpl">กรองตามค่า <span><a href="#" data-pp="all">เลือกทั้งหมด</a> · <a href="#" data-pp="none">ล้าง</a></span></div>
    <label class="sbox">${IC("search", 14)}<input type="search" data-pp="q" placeholder="ค้นหาค่า" autocomplete="off"></label>
    <div class="pshpv">${vals.map((v, k) => `<label data-v="${esc(v.toLowerCase())}"><input type="checkbox" data-k="${k}"${sel.has(v) ? " checked" : ""}><span>${esc(v)}</span><small>${fmt0(all.get(v))}</small></label>`).join("") || '<p class="muted">ไม่มีค่า</p>'}</div>
    <div class="pshpl">กรองตามเงื่อนไข</div><input class="pshpc" type="text" data-pp="c" value="${esc(st.cf[j] || "")}" placeholder="${o.num ? "≥ 1000 / 100-500 / <50000" : "มีคำว่า … (คั่น , = หรือ ; ! = ไม่เอา)"}">
    <div class="pshpb"><button class="btn sm o" type="button" data-pp="clr">ล้างคอลัมน์นี้</button><button class="btn sm" type="button" data-pp="ok">ตกลง</button></div>`;
  document.body.appendChild(p);
  const r = btn.getBoundingClientRect(), w = Math.min(300, innerWidth - 16); p.style.width = w + "px";
  p.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + "px"; p.style.top = Math.min(r.bottom + 4, innerHeight - 40) + "px";
  const apply = () => { const ch = [...p.querySelectorAll(".pshpv input")]; const S = new Set(ch.filter((x) => x.checked).map((x) => vals[+x.dataset.k]));
    if (S.size === vals.length) delete st.f[j]; else st.f[j] = S; const cv = p.querySelector('[data-pp="c"]').value; if (cv.trim()) st.cf[j] = cv; else delete st.cf[j]; p.remove(); pPlan(true); };
  p.querySelector('[data-pp="q"]').oninput = (e) => { const q = e.target.value.trim().toLowerCase(); p.querySelectorAll(".pshpv label").forEach((l) => (l.hidden = !!q && !l.dataset.v.includes(q))); };
  p.querySelector('[data-pp="c"]').onkeydown = (e) => { if (e.key === "Enter") apply(); };
  p.onclick = (e) => { const a = e.target.closest("[data-pp]"); if (!a || a.tagName === "INPUT") return; e.preventDefault(); const k = a.dataset.pp;
    if (k === "x") return p.remove();
    if (k === "a" || k === "d") { st.sort = [j, k === "a" ? 1 : -1]; p.remove(); return pPlan(true); }
    if (k === "all" || k === "none") return p.querySelectorAll(".pshpv label:not([hidden]) input").forEach((x) => (x.checked = k === "all"));
    if (k === "clr") { delete st.f[j]; delete st.cf[j]; if (st.sort && st.sort[0] === j) st.sort = null; p.remove(); return pPlan(true); }
    if (k === "ok") return apply(); };
  setTimeout(() => { const off = (e) => { if (!p.isConnected) return document.removeEventListener("mousedown", off, true); if (!p.contains(e.target)) { p.remove(); document.removeEventListener("mousedown", off, true); } }; document.addEventListener("mousedown", off, true); }, 0);
}
function pshXl(gid) {
  const t = DB.plan.tabs.find((x) => String(x.gid) === String(gid)), B = pshBlocks(pshRows(gid)), q = (SHQ[gid] || "").trim();
  const sh = B.filter((b) => b.cols.length).map((b, i) => { const { R } = pshFilter(gid, B.indexOf(b), b);
    return { name: (b.titles[0] || t.name).slice(0, 31), rows: [b.cols.map((o) => o.h), ...R.map((r) => r.map((x, j) => (b.cols[j].num && !/[฿%]/.test(x) && pshNum(x) != null ? pshNum(x) : x)))], widths: b.cols.map((o) => (o.num ? 14 : 24)) }; });
  if (!sh.length) return toast("แท็บนี้ไม่มีตาราง");
  const any = q || B.some((b, i) => pshAct(SHS[gid + ":" + i]));
  download2(fName(["แผนงาน", "แท็บ " + t.name, any ? "ตามตัวกรอง" + (q ? " คำค้น " + q : "") : "ทั้งแท็บ"], "xlsx"), xlsxBook(sh));
}
window.pshView = pshView; window.pshWire = pshWire;
window.pshGoStatus = (s) => { const g = pshGidOf(/^งาน$/); if (g === "plan") return false; const gid = g.slice(3), B = pshBlocks(pshRows(gid)), bi = B.findIndex((b) => b.cols.some((o) => /^สถานะ/.test(o.h))); if (bi < 0) return false;
  const j = B[bi].cols.findIndex((o) => /^สถานะ/.test(o.h)); SHS[gid + ":" + bi] = { f: { [j]: new Set([s]) }, cf: {}, sort: null }; PLDV = g; render(); return true; };

(() => { const st = document.createElement("style"); st.textContent = `
.pshbar{position:sticky;top:var(--toph,0px);z-index:6;background:var(--bg,#f4f6f9);margin:-4px 0 12px;padding:6px 0 4px;border-bottom:2px solid #00264D}
.pshrow{display:flex;align-items:flex-end;gap:8px}
.pshtabs{display:flex;gap:2px;overflow-x:auto;flex:1 1 auto;scrollbar-width:thin;align-items:flex-end}
.psht{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;border:1px solid var(--line,#d5dbe3);border-bottom:none;border-radius:8px 8px 0 0;background:var(--card,#fff);color:inherit;padding:6px 11px;font:inherit;font-size:13.5px;cursor:pointer;opacity:.85}
.psht:hover{opacity:1;background:#eef3fa}
.psht.on{background:#FFD403;color:#00264D;border-color:#FFD403;font-weight:700;opacity:1}
.pshsep{flex:none;width:1px;align-self:stretch;margin:4px 6px;background:var(--line,#c9d1dc)}
.pshact{display:flex;gap:4px;align-items:center;flex:none;padding-bottom:3px}
.pshsub{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.pshv{min-width:0;max-width:100%}.pshcard,.pshwrap{max-width:100%;min-width:0}
.pshtool{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px}
.pshq{flex:1 1 260px;max-width:460px}
.pshn{font-weight:700}
.pshr{margin-left:auto;display:flex;gap:6px;align-items:center}
.pshsrc{flex-basis:100%;font-size:12px}
.pshcard{padding:10px 12px}
.pshti h3{margin:0 0 2px;font-size:15px}.pshti p{margin:0 0 4px;font-size:12.5px}
.pshcnt{font-size:12.5px;margin:4px 0 6px;display:flex;gap:8px;align-items:center}
.pshwrap{max-height:72vh}
table.psht2{border-collapse:collapse;width:max-content;min-width:100%;font-size:13px}
table.psht2 td,table.psht2 th{min-width:80px}table.psht2 td.pshlg,table.psht2 th.pshlg{min-width:260px;max-width:380px}table.psht2 td{white-space:normal}
table.psht2 th{position:sticky;top:0;z-index:2;background:#00264D;color:#fff;text-align:left;font-weight:600;padding:6px 6px 6px 8px;white-space:nowrap;vertical-align:bottom}
table.psht2 th .pshh{white-space:normal;display:inline-block;max-width:220px;vertical-align:middle}
table.psht2 td{border-bottom:1px solid var(--line,#e3e8ef);padding:6px 8px;vertical-align:top;max-width:360px;line-height:1.45}
table.psht2 td.n,table.psht2 th.n{text-align:right;white-space:nowrap}
table.psht2 tbody tr:nth-child(even){background:rgba(0,38,77,.03)}
table.psht2 tr.pshtr{cursor:pointer}table.psht2 tr.pshtr:hover{background:#fff8d6}
.pshfb{margin-left:4px;border:none;background:rgba(255,255,255,.14);color:#fff;border-radius:4px;padding:2px 4px;cursor:pointer;vertical-align:middle;display:inline-flex;align-items:center;gap:2px;font-size:10px}
.pshfb.on{background:#FFD403;color:#00264D}
.pshln{white-space:nowrap}
.pshpr{display:inline-block;padding:1px 8px;border-radius:10px;background:var(--c);color:#fff;font-size:12px;white-space:nowrap}
.pshpop{position:fixed;z-index:9999;background:var(--card,#fff);color:var(--ink,#1b2733);border:1px solid #00264D;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:10px;font-size:13px;max-height:70vh;display:flex;flex-direction:column;gap:6px}
.pshph{display:flex;justify-content:space-between;align-items:center}
.pshps{display:flex;gap:6px;flex-wrap:wrap}
.pshpl{font-weight:700;font-size:12px;display:flex;justify-content:space-between;margin-top:2px}.pshpl a{font-weight:400}
.pshpop .sbox input{width:100%}
.pshpv{overflow:auto;max-height:240px;border:1px solid var(--line,#e3e8ef);border-radius:6px;padding:4px}
.pshpv label{display:flex;align-items:center;gap:6px;padding:3px 4px;cursor:pointer}.pshpv label[hidden]{display:none}
.pshpv label span{flex:1;word-break:break-word}.pshpv small{color:#78909C}
.pshpv input{width:auto;margin:0}
.pshpc{width:100%;box-sizing:border-box;padding:5px 8px;border:1px solid var(--line,#c9d1dc);border-radius:6px;font:inherit}
.pshpb{display:flex;justify-content:flex-end;gap:6px}
@media (max-width:760px){.pshact .btn{display:none}.psht{padding:6px 9px;font-size:13px}.pshwrap{max-height:none}}
body.dark .pshbar{background:var(--bg)} body.dark .psht:hover{background:#1d2a3a}
`; document.head.appendChild(st); })();
