/* ประเด็นนำสืบ (ผู้ใช้สั่ง 4 ธ.ค. 69) — ตารางประเด็นรายหัวข้อ × ผู้ต้องหาที่เกี่ยวข้อง + กรองสถานะข้อมูล (ครบ / บางส่วน / ต้องขอเพิ่ม)
   + รายงานสืบสวนเพิ่มเติม (Word ครบทุกรายการ) + รายการข้อมูลที่ต้องขอเพิ่ม (Excel) ; รวมข้อเสนอแนะ (C.recs) เป็นหน้าย่อย / แถวในตาราง
   ข้อมูล DB.issues สร้างโดย webapp/issues_data.py ตอน build_data (เข้ารหัสพร้อมข้อมูลคดี) — ห้ามเขียนชื่อบุคคล / ชื่อคดีในไฟล์นี้ */
let ISV = "list", ISM = "items";
const ISS = { rec: true };                                              // ผู้ต้องหา / ข้อหา = ตัวกรองของตาราง (xtS iss / issn คีย์ sus, chg ; ชุดมินิมอล 4 ข้อ I1 6 ธ.ค. 69)
const ISV_T = [["list", "ประเด็นนำสืบ", "zoom"], ["qk", "แนวการสอบปากคำ", "users"], ["recs", "ข้อเสนอแนะ", "bulb"]];
const IST = { ok: ["ข้อมูลครบ", smc("grn", "#1B7A4A"), "check"], part: ["มีบางส่วน ต้องพิสูจน์ต่อ", smc("yel", "#E0A800"), "clock"], need: ["ต้องขอข้อมูลเพิ่ม", "#C62828", "warn"] };
const ISCH = { F: ["ฉ้อโกงประชาชน", "#8E1B1B"], C: ["พ.ร.บ.คอมพิวเตอร์", "#1565C0"], M: ["ฟอกเงิน", "#6A1B9A"] };
const ISNOTE = "การวิเคราะห์ข้อกฎหมายเป็นแนวทางเบื้องต้นจากข้อมูลรายการเดินบัญชี ให้พนักงานสอบสวนตรวจทานก่อนใช้ในสำนวน ; การจับคู่ตามเวลา / ยอดเงินเป็นข้อสันนิษฐาน ไม่ใช่การระบุตัวเงิน ; ข่าวเป็นข้อมูลประกอบ ไม่ใช่พยานหลักฐานโดยตรง";

const issD = () => DB.issues || null;
const issSus = () => (issD() ? issD().sus.filter((s) => DB.formal && DB.formal.suspects[s]) : []);
const issSL = (s) => { const x = DB.formal.suspects[s]; return `ผู้ต้องหาที่ ${x.no} ${shortName(x.name)}`; };
const issSF = (s) => { const x = DB.formal.suspects[s]; return `ผต.${x.no} ${shortName(x.name).replace(/^(น\.ส\.|นาย|นาง)\s*/, "").split(" ")[0]}`; };
const issCats = () => (issD() ? issD().cats.concat([["rec", "ข้อเสนอแนะ"]]) : []);
const issCatL = (c) => (issCats().find((x) => x[0] === c) || [c, c])[1];
function issRecRows() {
  return (C.recs || []).map((r) => { const s = r.status || "เสนอ", st = s === "เสร็จแล้ว" ? "ok" : s === "กำลังดำเนินการ" ? "part" : "need";
    return { id: "rec_" + r.id, cat: "rec", title: r.title, sum: r.detail || "", st, sus: {}, chg: [], amt: 0, rec: r.id,
      need: st === "ok" ? [] : [{ what: r.title, from: r.extra1 || "", why: r.detail || "", must: st === "need" }], src: `ข้อเสนอแนะ (สถานะ: ${s}${r.extra2 ? " · หมวด " + r.extra2 : ""}) — แก้ไขได้ที่หน้าย่อยข้อเสนอแนะ` }; });
}
function issAll() { const D = issD(); return D ? D.items.concat(ISS.rec ? issRecRows() : []) : []; }
const issXK = () => (ISM === "needs" ? "issn" : "iss");
function issRows(T) {                                                     // T = สถานะตาราง (ค่าเริ่มต้น = ตารางของโหมดปัจจุบัน) ; กรองเฉพาะผู้ต้องหา / ข้อหา
  const F = (T || xtS(issXK())).f, fs = F.sus && F.sus.size ? F.sus : null, fc = F.chg && F.chg.size ? F.chg : null;
  return issAll().filter((r) => (!fs || Object.keys(r.sus || {}).some((s) => fs.has(s))) && (!fc || (r.chg || []).some((c) => fc.has(c))));
}
const issSusOf = (r) => Object.keys(r.sus || {}).filter((s) => issSus().includes(s));
const issFac = () => [["sus", "ทุกผู้ต้องหา", null, issSus().map((s) => [s, issSF(s), SCOL[s] || "#607D8B"])], ["chg", "ทุกข้อหา", null, Object.entries(ISCH).map(([c, [l, col]]) => [c, l, col])]];
function issCards(R) {
  const cnt = (f) => R.filter(f).length;
  return `<button class="acard tot" data-ist=""><span class="aic">${IC("zoom", 24)}</span><span class="acv">${R.length}</span><span class="acl">ประเด็นทั้งหมด</span><span class="acs">${new Set(R.map((r) => r.cat)).size} หมวด · ${fmt0(R.reduce((a, r) => a + (r.need || []).length, 0))} ข้อมูลที่ต้องขอ</span>
      <span class="abar dfbar">${Object.keys(IST).map((s) => `<i style="width:${R.length ? (cnt((r) => r.st === s) / R.length * 100).toFixed(1) : 0}%;background:${IST[s][1]}"></i>`).join("")}</span></button>
    ${Object.entries(IST).map(([s, [l, c, ic]]) => { const n = cnt((r) => r.st === s); return `<button class="acard" data-ist="${s}" style="--c:${c}"><span class="aic">${IC(ic, 24)}</span><span class="acv">${n}</span><span class="acl">${l}</span><span class="acs">${R.length ? Math.round(n / R.length * 100) : 0}% ของประเด็น</span><span class="abar"><i style="width:${R.length ? (n / R.length * 100).toFixed(1) : 0}%"></i></span></button>`; }).join("")}`;
}
function issSync() {                                                      // หลังตารางกรอง: การ์ดสถานะนับตามผู้ต้องหา / ข้อหาที่เลือก + ไฮไลต์การ์ดที่กรองอยู่
  const T = xtS(issXK()), box = $("#issCards"); if (!box) return;
  box.innerHTML = issCards(issRows(T));
  $$("[data-ist]", box).forEach((b) => b.classList.toggle("on", b.dataset.ist ? !!(T.f.st && T.f.st.has(b.dataset.ist)) : !(T.f.st && T.f.st.size)));
  issW();
}
const issRecB = () => ibx("bulb", `รวมข้อเสนอแนะเป็นแถวในตาราง (${(C.recs || []).length} ข้อ)`, 'data-irec="1"').replace('class="ibx"', `class="ibx${ISS.rec ? " on" : ""}"`);
const issFmt = (v, h) => (typeof v === "number" ? (/บาท|ยอด|เบี้ย|ราคา|จำนวนเงิน/.test(h || "") || !Number.isInteger(v) ? v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : fmt0(v)) : String(v ?? ""));
const issBadge = (st) => `<span class="badge" style="background:${IST[st][1]};color:#fff">${IST[st][0]}</span>`;
const issChg = (L) => (L || []).map((c) => `<span class="ischg" style="--c:${ISCH[c][1]}" title="${ISCH[c][0]}">${c === "F" ? "ฉ้อโกง" : c === "C" ? "คอมฯ" : "ฟอกเงิน"}</span>`).join("");

function pIss() {
  if (ISV === "recs") { pRecs(); return issNav(true); }
  if (ISV === "qk") return pIssQ();
  const m = $("#main"), D = issD();
  if (!D) { m.innerHTML = `${issNavH()}<div class="card"><h2>${IC("zoom")} ประเด็นนำสืบ</h2><p class="muted">ยังไม่มีข้อมูลประเด็นนำสืบในชุดข้อมูลนี้ — สร้างข้อมูลเว็บใหม่ (build_web.ps1) แล้วโหลดหน้าเว็บอีกครั้ง</p></div>`; return issNav(); }
  const A = issAll();
  m.innerHTML = `${issNavH()}<div class="br-hd"><div><span class="eyebrow">ข้อเท็จจริงจากรายการเดินบัญชี · ข่าว · ทรัพย์สิน — เชื่อมกับผู้ต้องหาแต่ละราย</span><h1>${IC("zoom", 24)} ประเด็นนำสืบ</h1></div>
    <div class="br-act"><div class="seg isseg">${[["items", "ประเด็น"], ["needs", "ข้อมูลที่ต้องขอเพิ่ม"]].map(([k, l]) => `<button data-ism="${k}" class="${ISM === k ? "on" : ""}">${l}</button>`).join("")}</div>
      ${ibx("doc", "รายงานสืบสวนเพิ่มเติม (Word) — ประเด็นตามตัวกรอง ครบทุกรายการ", 'data-iact="word"')}${ibx("xls", "รายการข้อมูลที่ต้องขอเพิ่ม + ตารางประเด็น (Excel)", 'data-iact="xls"')}${infoI(ISNOTE + " ; ข้อมูล ณ " + (D.made || ""))}</div></div>
  <div class="acards" id="issCards"></div>
  <div id="issX"></div>`;
  $("#issX").dataset.m = ISM;
  ISM === "needs" ? issNeeds(A) : issTable(A);
  m.onclick = issClick;
  issNav();
}
function issNavH() { return `<div class="frow subnav only-m" style="margin-bottom:10px">${ISV_T.map(([k, l, ic]) => `<button class="chip ${ISV === k ? "on" : ""}" data-isv="${k}">${IC(ic, 15)} ${l}</button>`).join("")}</div>`; }
function issNav(recs) {                                                   // หน้าย่อยข้อเสนอแนะ: แถบหน้าย่อยบนมือถือ + ปุ่มสลับ
  const m = $("#main"); if (recs) { m.insertAdjacentHTML("afterbegin", issNavH()); const p = m.onclick; m.onclick = (e) => { const b = e.target.closest("[data-isv]"); if (b) { ISV = b.dataset.isv; return render(); } if (p) p(e); }; }
}
function issTable(R) {
  const S = issSus();
  const cols = [["#", () => 0, "n"], ["หมวด", (r) => issCatL(r.cat), "t"],
    ["ประเด็น", (r) => `${r.title} ${r.sum || ""}`, "t", (r) => `<b>${esc(r.title)}</b>${r.sum ? `<br><small class="muted">${esc(r.sum.length > 220 ? r.sum.slice(0, 220) + "…" : r.sum)}</small>` : ""}`],
    ["ยอดเงิน (บาท)", (r) => r.amt || 0, "a"], ["ข้อหาที่สนับสนุน", (r) => (r.chg || []).map((c) => ISCH[c][0]).join(" / "), "t", (r) => issChg(r.chg)]]
    .concat(S.map((s) => [issSF(s), (r) => (r.sus && r.sus[s]) || "", "t", (r) => (r.sus && r.sus[s] ? `<span class="ismk" style="--c:${SCOL[s] || "#607D8B"}" title="${esc(issSL(s))}: ${esc(r.sus[s])}">●</span>` : "")]))
    .concat([["สถานะข้อมูล", (r) => IST[r.st][0], "t", (r) => issBadge(r.st)], ["ต้องขอเพิ่ม", (r) => (r.need || []).length, "a", (r) => ((r.need || []).length ? `<b style="color:${IST.need[1]}">${(r.need || []).length}</b>` : "–")]]);
  const X = xtMount($("#issX"), { id: "iss", title: "ประเด็นนำสืบ × ผู้ต้องหา", ph: "ค้นหาประเด็น / ชื่อ / เลขบัญชี / ข่าว", rows: R, xl: "ประเด็นนำสืบ (ตามตัวกรอง)",
    search: (r) => [r.title, r.sum, r.news, r.cmp, r.detail, ...Object.values(r.sus || {})].join(" "),
    cols, detail: issDet, key: (r) => r.id, sum: (L) => `${fmt0(L.reduce((a, r) => a + (r.need || []).length, 0))} ข้อมูลที่ต้องขอ`,
    facets: [...issFac().map(([k, l, , o]) => [k, l, k === "sus" ? issSusOf : (r) => r.chg || [], o]), ["cat", "ทุกหมวด", (r) => r.cat, issCats().filter(([k]) => R.some((r) => r.cat === k))], ["st", "ทุกสถานะข้อมูล", (r) => r.st, Object.entries(IST).map(([k, [l, c]]) => [k, l, c])]],
    post: issRecB(), onUpdate: issSync,
    note: "กดแถว = รายละเอียดประเด็น: ข้อเท็จจริงจากรายการเดินบัญชีครบทุกรายการ · ข่าวเทียบ statement · บทบาทผู้ต้องหา · ข้อกฎหมาย · ข้อมูลที่ต้องขอเพิ่ม · ปุ่มรายงาน Word รายประเด็น ; จุดสีในคอลัมน์ผู้ต้องหา = เกี่ยวข้องกับประเด็นนั้น (ชี้ดูบทบาท)" });
  ISX = X;
}
let ISX = null;
function issW() { const w = $("#issX .tblwrap"); if (!w) return; const px = w.clientWidth; $$("#issX .issd").forEach((d) => (d.style.width = px + "px")); }   // กล่องรายละเอียด = กว้างเท่ากรอบตารางที่มองเห็น
addEventListener("resize", () => { if (TAB === "iss") issW(); });
function issNeedRows(R) { const L = []; R.forEach((r) => (r.need || []).forEach((n) => L.push({ r, ...n }))); return L; }
function issNeeds(R) {
  const S = issSus(), L = issNeedRows(R);
  ISX = xtMount($("#issX"), { id: "issn", title: "ข้อมูล / พยานหลักฐานที่ต้องขอเพิ่ม", ph: "ค้นหาข้อมูลที่ต้องขอ / หน่วยงาน / ประเด็น", rows: L, xl: "ข้อมูลที่ต้องขอเพิ่ม (ตามตัวกรอง)",
    search: (n) => `${n.what} ${n.from} ${n.why} ${n.r.title}`,
    cols: [["#", () => 0, "n"], ["ข้อมูลที่ต้องขอ / ต้องทำ", (n) => n.what, "t", (n) => `<b>${esc(n.what)}</b>`], ["ขอจาก / ผู้ดำเนินการ", (n) => n.from || "", "t"], ["เหตุผล", (n) => n.why || "", "t"],
      ["ความจำเป็น", (n) => (n.must ? "จำเป็น" : "ควรมี"), "t", (n) => (n.must ? `<span class="badge" style="background:${IST.need[1]};color:#fff">จำเป็น</span>` : `<span class="badge">ควรมี</span>`)],
      ["ประเด็น", (n) => n.r.title, "t", (n) => `<small>${esc(n.r.title)}</small>`], ["สถานะประเด็น", (n) => IST[n.r.st][0], "t", (n) => issBadge(n.r.st)],
      ["ผู้ต้องหาที่เกี่ยวข้อง", (n) => Object.keys(n.r.sus || {}).filter((s) => S.includes(s)).map(issSF).join(" / "), "t", (n) => Object.keys(n.r.sus || {}).filter((s) => S.includes(s)).map((s) => `<span class="ismk" style="--c:${SCOL[s] || "#607D8B"}" title="${esc(issSL(s))}">●</span>`).join("")]],
    facets: [...issFac().map(([k, l, , o]) => [k, l, k === "sus" ? (n) => issSusOf(n.r) : (n) => n.r.chg || [], o]), ["from", "ทุกหน่วยงาน", (n) => n.from || "(ไม่ระบุ)"], ["must", "ทุกระดับ", (n) => (n.must ? "จำเป็น" : "ควรมี")], ["st", "ทุกสถานะประเด็น", (n) => n.r.st, Object.entries(IST).map(([k, [l, c]]) => [k, l, c])], ["cat", "ทุกหมวด", (n) => n.r.cat, issCats()]],
    post: issRecB(), onUpdate: issSync,
    note: "รายการข้อมูลที่ต้องขอ / งานที่ต้องทำเพื่อปิดประเด็นที่ยังไม่ครบ — ส่งออก Excel แล้วแจกจ่ายให้ชุดสืบสวน / พนักงานสอบสวนได้" });
}
function issFactsT(f, title) {
  if (!f || !f.rows || !f.rows.length) return "";
  const am = f.cols.findIndex((h) => /จำนวนเงิน|ยอด/.test(h)), tot = am >= 0 ? f.rows.reduce((a, r) => a + (typeof r[am] === "number" ? r[am] : 0), 0) : 0;
  return `<h4>${esc(title)} <small class="muted">${fmt0(f.rows.length)} รายการ${am >= 0 ? ` · รวม ${issFmt(tot, "บาท")} บาท` : ""}</small></h4>
    <div class="tblwrap xdetb" data-noxbar="1"><table class="xt issft"><thead><tr>${f.cols.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${f.rows.map((r) => `<tr>${r.map((v, j) => `<td${typeof v === "number" ? ' class="n"' : ""}>${esc(issFmt(v, f.cols[j]))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function issDet(r) {
  const D = issD(), S = issSus(), sus = Object.entries(r.sus || {}).filter(([s]) => S.includes(s));
  return `<div class="issd"><div class="issd-hd">${issBadge(r.st)} ${issChg(r.chg)} <span class="muted">${esc(issCatL(r.cat))}</span><span class="issd-act">
      ${ibx("doc", "รายงานสืบสวนเพิ่มเติมเฉพาะประเด็นนี้ (Word)", `data-iw="${r.id}"`)}${r.facts && r.facts.rows.length ? ibx("xls", "ตารางรายการของประเด็นนี้ (Excel)", `data-ix="${r.id}"`) : ""}
      ${r.go ? `<button class="chip" data-igo="${r.id}">${IC("flow", 14)} เปิดหน้า${r.go.page === "cc" ? "บัตรเครดิต" : r.go.page === "acct" ? "บัญชี" : r.go.page && r.go.page !== "ana" && typeof TABS !== "undefined" && TABS.find((t) => t[0] === r.go.page) ? TABS.find((t) => t[0] === r.go.page)[1] : "วิเคราะห์เส้นเงิน"}</button>` : ""}${r.rec ? `<button class="chip" data-isv="recs">${IC("edit", 14)} แก้ไขในหน้าข้อเสนอแนะ</button>` : ""}</span></div>
    ${r.sum ? `<p class="issd-sum">${esc(r.sum)}</p>` : ""}${window.ppChips ? ppChips(`${r.title} ${r.sum || ""}`, "บุคคลที่กล่าวถึง") : ""}
    ${r.news || r.cmp ? `<div class="isnews">${r.news ? `<div><b>${IC("doc", 14)} ตามข่าว / รายงานชุดสืบสวน</b><p>${esc(r.news)}</p></div>` : ""}${r.cmp ? `<div><b>${IC("bank", 14)} เทียบรายการเดินบัญชี</b><p>${esc(r.cmp)}</p></div>` : ""}</div>` : ""}
    ${sus.length ? `<h4>ผู้ต้องหาที่เกี่ยวข้องกับประเด็นนี้</h4><table class="xt issrole"><thead><tr><th>ผู้ต้องหา</th><th>บทบาทในประเด็นนี้ (ตามข้อมูล)</th></tr></thead><tbody>${sus.map(([s, role]) => `<tr><td><span class="ismk" style="--c:${SCOL[s] || "#607D8B"}">●</span> ${esc(issSL(s))}</td><td>${esc(role)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${(r.chg || []).length ? `<h4>ข้อหาที่ประเด็นนี้สนับสนุน</h4><ul class="islaw">${r.chg.map((c) => `<li><b style="color:${ISCH[c][1]}">${ISCH[c][0]}</b> — ${esc((D.law || {})[c] || "")}</li>`).join("")}${r.law_x ? `<li><b>ข้อสังเกต</b> — ${esc(r.law_x)}</li>` : ""}</ul>` : r.law_x ? `<p><b>ข้อสังเกต</b> — ${esc(r.law_x)}</p>` : ""}
    ${r.detail ? `<p class="muted">${esc(r.detail)}</p>` : ""}
    ${issFactsT(r.facts, "ข้อเท็จจริงจากรายการเดินบัญชี / เอกสาร")}${r.facts2 ? issFactsT(r.facts2, r.facts2.title) : ""}
    ${(r.q || []).length ? `<h4>ประเด็นคำถามที่ควรสอบ <small class="muted">— แนวการสอบปากคำ</small></h4><ol class="isneed">${r.q.map(([ro, q]) => `<li><b>${esc(ro === "S" ? (sus.length ? sus.map(([s]) => issSF(s)).join(" / ") : "ผู้ต้องหาที่เกี่ยวข้อง") : issRoleL(ro))}</b> — ${esc(q)}</li>`).join("")}</ol>` : ""}
    ${(r.need || []).length ? `<h4>ข้อมูล / พยานหลักฐานที่ต้องขอเพิ่ม</h4><ol class="isneed">${r.need.map((n) => `<li>${n.must ? `<span class="badge" style="background:${IST.need[1]};color:#fff">จำเป็น</span> ` : ""}<b>${esc(n.what)}</b>${n.from ? ` <span class="muted">— ขอจาก ${esc(n.from)}</span>` : ""}${n.why ? `<br><small class="muted">${esc(n.why)}</small>` : ""}</li>`).join("")}</ol>` : `<p class="muted">${IC("check", 14)} ไม่มีข้อมูลที่ต้องขอเพิ่มสำหรับประเด็นนี้</p>`}
    <p class="muted issd-src">แหล่งข้อมูล: ${esc(r.src || "-")}${(r.chg || []).length ? ` · ${esc(ISNOTE.split(" ; ")[0])}` : ""}</p></div>`;
}
function issGo(r) {
  const g = r.go || {};
  if (g.page === "ana") { resetF(); const gi = g.group ? DB.groups.findIndex((x) => x[0] === g.group) : -1; if (gi >= 0) F.gx.add(gi); (g.kinds || []).forEach((k) => F.kinds.add(k)); if (g.cpm) F.cpm = g.cpm; return go("ana"); }
  go(g.page || "ana");
}
function issOpen(id) { ISV = "list"; ISM = "items"; const S = xtS("iss"); S.q = ""; S.f = {}; S.cf = {}; S.open = new Set([id]); go("iss");
  setTimeout(() => { const tr = $("#issX tr[data-op]"); if (tr) tr.scrollIntoView({ block: "start", behavior: "smooth" }); }, 120); }
function issClick(e) {
  const b = e.target.closest("button,[data-isv]"); if (!b) return;
  const d = b.dataset, byId = (id) => issAll().find((r) => r.id === id);
  if (d.isv) { ISV = d.isv; return render(); }
  if (d.ism) { const a = xtS(issXK()), t = xtS(d.ism === "needs" ? "issn" : "iss"); ["sus", "chg"].forEach((k) => (t.f[k] = new Set(a.f[k] || []))); ISM = d.ism; return pIss(); }   // ผู้ต้องหา / ข้อหาที่เลือกตามไปอีกโหมด
  if (d.ist != null) { xtSet(issXK(), "st", d.ist, true); return ISX && ISX.upd(); }
  if (d.irec) { ISS.rec = !ISS.rec; return pIss(); }
  if (d.igo) { const r = byId(d.igo); if (r) issGo(r); return; }
  if (d.iw) { const r = byId(d.iw); if (r) issWord([r], r.title); return; }
  if (d.ix) { const r = byId(d.ix); if (r) issXlsOne(r); return; }
  if (d.iact === "word") { const L = issFiltered(); if (!L.length) return toast("ไม่มีประเด็นตามตัวกรอง"); return issWord(L, "ประเด็นนำสืบตามตัวกรอง"); }
  if (d.iact === "xls") return issXls(issFiltered());
}
function issFiltered() {                                                  // ประเด็นตามตัวกรองทั้งหมดของตาราง (ค้นหา / หมวด / สถานะ / ผู้ต้องหา / ข้อหา)
  const S = xtS("iss"), q = (S.q || "").trim().toLowerCase();
  return issRows(xtS(issXK())).filter((r) => (!(S.f.cat && S.f.cat.size) || S.f.cat.has(r.cat)) && (!(S.f.st && S.f.st.size) || S.f.st.has(r.st))
    && (!q || [r.title, r.sum, r.news, r.cmp, r.detail, ...Object.values(r.sus || {})].join(" ").toLowerCase().includes(q)));
}

/* ---------- ส่งออก ---------- */
const issSusTxt = (r) => Object.entries(r.sus || {}).filter(([s]) => issSus().includes(s)).map(([s, role]) => `${issSL(s)} (${role})`).join("\n");
function issXlsOne(r) {
  const sh = [{ name: "รายการ", rows: [r.facts.cols].concat(r.facts.rows), widths: r.facts.cols.map((h) => (/ผู้โอน|ผู้รับ|หมายเหตุ|บัญชี|ผู้|ร้าน/.test(h) ? 40 : 18)) }];
  if (r.facts2) sh.push({ name: "รายการ 2", rows: [r.facts2.cols].concat(r.facts2.rows), widths: r.facts2.cols.map(() => 24) });
  download2(fName([`ประเด็นนำสืบ ${r.id}`, r.title], "xlsx"), xlsxBook(sh));
}
function issXls(L) {
  const S = issSus(), N = issNeedRows(L);
  const s1 = [["ลำดับ", "หมวด", "ประเด็น", "สรุปข้อเท็จจริง", "ยอดเงิน (บาท)", "ข้อหาที่สนับสนุน", ...S.map(issSL), "สถานะข้อมูล", "ข้อมูลที่ต้องขอ (รายการ)", "ข่าว / รายงานชุดสืบสวน", "เทียบรายการเดินบัญชี", "แหล่งข้อมูล"]]
    .concat(L.map((r, i) => [i + 1, issCatL(r.cat), r.title, r.sum || "", r.amt || 0, (r.chg || []).map((c) => ISCH[c][0]).join(" / "), ...S.map((s) => (r.sus && r.sus[s]) || ""), IST[r.st][0], (r.need || []).length, r.news || "", r.cmp || "", r.src || ""]));
  const s2 = [["ลำดับ", "ข้อมูลที่ต้องขอ / ต้องทำ", "ขอจาก / ผู้ดำเนินการ", "เหตุผล", "ความจำเป็น", "ประเด็น", "สถานะประเด็น", "ผู้ต้องหาที่เกี่ยวข้อง"]]
    .concat(N.map((n, i) => [i + 1, n.what, n.from || "", n.why || "", n.must ? "จำเป็น" : "ควรมี", n.r.title, IST[n.r.st][0], Object.keys(n.r.sus || {}).filter((s) => S.includes(s)).map(issSL).join(" / ")]));
  const s3 = [["ประเด็น", "วันเวลา / คอลัมน์ 1", "คอลัมน์ 2", "คอลัมน์ 3", "คอลัมน์ 4", "คอลัมน์ 5", "คอลัมน์ 6", "คอลัมน์ 7"]];
  L.forEach((r) => [r.facts, r.facts2].filter((f) => f && f.rows.length).forEach((f) => { s3.push([r.title + " — หัวตาราง", ...f.cols]); f.rows.forEach((x) => s3.push([r.id, ...x])); }));
  download2(fName(["ประเด็นนำสืบ และข้อมูลที่ต้องขอเพิ่ม", L.length + " ประเด็น"], "xlsx"), xlsxBook([{ name: "ประเด็นนำสืบ", rows: s1, widths: [7, 18, 50, 70, 16, 22, ...S.map(() => 26), 18, 12, 50, 50, 30] },
    { name: "ข้อมูลที่ต้องขอเพิ่ม", rows: s2, widths: [7, 60, 26, 50, 10, 50, 18, 40] }, { name: "รายการประกอบทุกประเด็น", rows: s3, widths: [30, 22, 40, 40, 18, 22, 40, 20] }]));
}
function issWord(L, ttl) {
  const D = issD(), S = issSus(), W = 14838, N = issNeedRows(L), M2 = (v) => issFmt(+v || 0, "บาท");
  toast("กำลังสร้างรายงาน…");
  const h1 = (t) => wP(t, { style: "Heading1" }), h2 = (t) => wP(wR(t, { b: 1, sz: 32, color: "00264D" }), { style: "Heading2", keep: 1 }), p = (t, o) => wP(wR(t, o || {}), { after: 80 });
  const kv = (rows) => wT([3000, W - 3000], rows.filter((x) => x[1]).map(([k, v]) => ({ cells: [{ t: k, b: 1, fill: "EEF3F8" }, { t: v }] })));
  let b = wP(wR("รายงานการสืบสวนเพิ่มเติม — ประเด็นนำสืบ", { b: 1, sz: 44, color: "00264D" }), { align: "center", after: 40 })
    + wP(wR(`${DB.case || ""}`, { b: 1, sz: 34 }), { align: "center", after: 40 }) + wP(wR(`${ttl} · ${L.length} ประเด็น · ข้อมูล ณ ${D.made || ""}`, { sz: 28, color: "607D8B" }), { align: "center", after: 200, line: "FFD403" });
  b += p("รายงานนี้รวบรวมข้อสังเกตจากการวิเคราะห์รายการเดินบัญชี statement บัตรเครดิต รายการถอน-ฝากเงินสด ทรัพย์สิน และข่าว / รายงานของชุดสืบสวน เพื่อประกอบการสืบสวนเพิ่มเติมในประเด็นที่สนับสนุนข้อหาฉ้อโกงประชาชน ความผิดตาม พ.ร.บ.คอมพิวเตอร์ และฟอกเงิน แต่ละประเด็นระบุผู้ต้องหาที่เกี่ยวข้อง ข้อเท็จจริงจากรายการเดินบัญชีครบทุกรายการ และข้อมูล / พยานหลักฐานที่ต้องขอเพิ่มเพื่อให้สำนวนรัดกุม");
  b += p("หมายเหตุ: " + ISNOTE, { sz: 26, i: 1, color: "7A5C00" });
  // 1. สรุปประเด็น
  b += h1("1. สรุปประเด็นนำสืบ");
  b += wT([700, 1900, 5038, 2900, 1700, 1300, 1300], [{ h: 1, cells: ["ลำดับ", "หมวด", "ประเด็น", "ผู้ต้องหาที่เกี่ยวข้อง", "ข้อหาที่สนับสนุน", "สถานะข้อมูล", "ยอดเงิน (บาท)"].map((t) => ({ t })) }]
    .concat(L.map((r, i) => ({ cells: [{ t: String(i + 1), align: "center" }, { t: issCatL(r.cat) }, { t: r.title }, { t: Object.keys(r.sus || {}).filter((s) => S.includes(s)).map(issSL).join("\n\n") || "-" },
      { t: (r.chg || []).map((c) => ISCH[c][0]).join("\n\n") || "-" }, { t: IST[r.st][0], fill: { ok: "E3F2E9", part: "FFF6D6", need: "FDE7E7" }[r.st] }, { t: r.amt ? M2(r.amt) : "-", align: "right" }] }))), { sz: 24 });
  // 2. ความเกี่ยวข้องรายผู้ต้องหา
  b += h1("2. ความเกี่ยวข้องของผู้ต้องหาแต่ละราย");
  const cw = Math.floor((W - 5200) / Math.max(S.length, 1));
  b += wT([700, 4500].concat(S.map(() => cw)), [{ h: 1, cells: [{ t: "ลำดับ" }, { t: "ประเด็น" }].concat(S.map((s) => ({ t: issSF(s) }))) }]
    .concat(L.map((r, i) => ({ cells: [{ t: String(i + 1), align: "center" }, { t: r.title }].concat(S.map((s) => (r.sus && r.sus[s] ? { t: "●", align: "center", fill: (SCOL[s] || "#607D8B").slice(1), color: "FFFFFF" } : { t: "" }))) })))
    .concat([{ b: 1, cells: [{ t: "" }, { t: "จำนวนประเด็น", b: 1 }].concat(S.map((s) => ({ t: String(L.filter((r) => r.sus && r.sus[s]).length), align: "center", b: 1 }))) }]), { sz: 22 });
  S.filter((s) => L.some((r) => r.sus && r.sus[s])).forEach((s) => {
    const I = L.filter((r) => r.sus && r.sus[s]), ch = [...new Set(I.flatMap((r) => r.chg || []))];
    b += p(`${issSL(s)} — ${I.length} ประเด็น (ข้อมูลครบ ${I.filter((r) => r.st === "ok").length} / บางส่วน ${I.filter((r) => r.st === "part").length} / ต้องขอเพิ่ม ${I.filter((r) => r.st === "need").length}) ; ข้อหาที่ประเด็นสนับสนุน: ${ch.map((c) => ISCH[c][0]).join(" / ") || "-"}`, { b: 1 });
  });
  // 3. รายละเอียดรายประเด็น
  b += h1("3. รายละเอียดรายประเด็น");
  L.forEach((r, i) => {
    b += h2(`3.${i + 1} ${r.title}`);
    b += kv([["หมวด", issCatL(r.cat)], ["สถานะข้อมูล", IST[r.st][0]], ["ยอดเงินที่เกี่ยวข้อง", r.amt ? M2(r.amt) + " บาท" : ""], ["ข้อหาที่สนับสนุน", (r.chg || []).map((c) => ISCH[c][0]).join(" / ")], ["แหล่งข้อมูล", r.src || ""]]);
    if (r.sum) b += p(r.sum);
    if (r.news || r.cmp) b += kv([["ตามข่าว / รายงานชุดสืบสวน", r.news || ""], ["เทียบรายการเดินบัญชี", r.cmp || ""]]);
    const sus = Object.entries(r.sus || {}).filter(([s]) => S.includes(s));
    if (sus.length) b += wT([4000, W - 4000], [{ h: 1, cells: [{ t: "ผู้ต้องหา" }, { t: "บทบาทในประเด็นนี้ (ตามข้อมูล)" }] }].concat(sus.map(([s, role]) => ({ cells: [{ t: issSL(s), b: 1 }, { t: role }] }))));
    if ((r.chg || []).length || r.law_x) b += wT([3000, W - 3000], (r.chg || []).map((c) => ({ cells: [{ t: ISCH[c][0], b: 1, fill: "F4ECF7" }, { t: (D.law || {})[c] || "" }] })).concat(r.law_x ? [{ cells: [{ t: "ข้อสังเกต", b: 1, fill: "F4ECF7" }, { t: r.law_x }] }] : []));
    if (r.detail) b += p(r.detail, { sz: 26, color: "455A64" });
    [r.facts, r.facts2].filter((f) => f && f.rows.length).forEach((f, k) => {
      b += p(`${k ? f.title || "ตารางประกอบ" : "ข้อเท็จจริงจากรายการเดินบัญชี / เอกสาร"} (${fmt0(f.rows.length)} รายการ)`, { b: 1 });
      b += issFactsW(f, W);
    });
    if ((r.q || []).length) b += wT([700, 3200, W - 3900], [{ h: 1, cells: ["ลำดับ", "ผู้ให้ถ้อยคำ", "ประเด็นคำถามที่ควรสอบ (แนวการสอบปากคำ)"].map((t) => ({ t })) }]
      .concat(r.q.map(([ro, q], j) => ({ cells: [{ t: String(j + 1), align: "center" }, { t: ro === "S" ? (sus.map(([s]) => issSL(s)).join(" / ") || "ผู้ต้องหาที่เกี่ยวข้อง") : issRoleL(ro) }, { t: q }] }))), { sz: 24 });
    if ((r.need || []).length) b += wT([700, 5638, 3200, 4300, 1000], [{ h: 1, cells: ["ลำดับ", "ข้อมูล / พยานหลักฐานที่ต้องขอเพิ่ม", "ขอจาก / ผู้ดำเนินการ", "เหตุผล", "ความจำเป็น"].map((t) => ({ t })) }]
      .concat(r.need.map((n, j) => ({ cells: [{ t: String(j + 1), align: "center" }, { t: n.what }, { t: n.from || "" }, { t: n.why || "" }, { t: n.must ? "จำเป็น" : "ควรมี", fill: n.must ? "FDE7E7" : undefined }] }))), { sz: 24 });
  });
  // 4. แนวการสอบปากคำรายผู้ต้องหา (ชุดความรู้ DB.issues.kb)
  const K = issKB(), SQ = S.filter((s) => L.some((r) => r.sus && r.sus[s]));
  if (K && SQ.length) {
    b += h1("4. แนวการสอบปากคำรายผู้ต้องหา (องค์ประกอบความผิด / เหตุฉกรรจ์ / ประเด็นคำถาม)");
    b += p("ปรับจากแนวทางการสอบสวน (ประเด็นถาม-ตอบ เม.ย. 2569) — ข้อเท็จจริงรายหมวดอ้างอิงรายละเอียดในส่วนที่ 3 ของรายงานนี้ ; ถามภาพรวมรายประเภท ไม่สอบยันทีละรายการ ; " + K.note, { sz: 26, i: 1, color: "455A64" });
    SQ.forEach((s, j) => {
      b += h2(`4.${j + 1} ${issSL(s)} — ${DB.formal.suspects[s].role || ""}`);
      b += issElW(issSChg(s), W);
      b += issQTabW(issQRows("s:" + s, { items: L, pre: "ส่วนที่ 3 ข้อ ", np: "3.", no: (r) => L.indexOf(r) + 1 }), W, "s:" + s);
    });
  }
  // 5. ข้อมูลที่ต้องขอเพิ่มรวม
  b += h1(`${K && SQ.length ? 5 : 4}. รายการข้อมูล / พยานหลักฐานที่ต้องขอเพิ่ม (รวมทุกประเด็น)`);
  b += N.length ? wT([700, 4700, 2700, 3338, 1000, 2400], [{ h: 1, cells: ["ลำดับ", "ข้อมูล / พยานหลักฐาน", "ขอจาก / ผู้ดำเนินการ", "ประเด็น", "ความจำเป็น", "ผู้ต้องหาที่เกี่ยวข้อง"].map((t) => ({ t })) }]
    .concat(N.map((n, i) => ({ cells: [{ t: String(i + 1), align: "center" }, { t: n.what }, { t: n.from || "" }, { t: n.r.title }, { t: n.must ? "จำเป็น" : "ควรมี", fill: n.must ? "FDE7E7" : undefined }, { t: Object.keys(n.r.sus || {}).filter((s) => S.includes(s)).map(issSF).join(" / ") }] }))), { sz: 22 }) : p("ไม่มีรายการที่ต้องขอเพิ่ม");
  if (K) { b += h1(`${SQ.length ? 6 : 5}. ข้อเสนอแนะด้านกระบวนการสอบสวน (ปรับจากแนวทางการสอบสวน)`); b += issProcW(W); }
  b += window.sigDocx ? sigDocx([sigMaker("ผู้วิเคราะห์ / ผู้รายงาน")], W, 28) : p("ลงชื่อ ........................................ ผู้วิเคราะห์ / ผู้รายงาน      วันที่ ............................", { sz: 28 });
  download2(`รายงานสืบสวนเพิ่มเติม - ${ttl.slice(0, 60).replace(/[\\/:*?"<>|]/g, " ")}.docx`, wpDocx(b, [], "รายงานการสืบสวนเพิ่มเติม — ประเด็นนำสืบ"));
}

/* ---------- แนวการสอบปากคำ (ผู้ใช้สั่ง 4 ธ.ค. 69 "ให้เรียนรู้ประเด็นการตั้งคำถามคำให้การ … ถึงเหตุฉกรรจ์ตามฎีกา … ปรับใช้กับไฟล์ตั้งประเด็นการสอบสวน และข้อเสนอแนะ")
   ชุดความรู้ DB.issues.kb จาก webapp/qkb.py (องค์ประกอบความผิด / เหตุฉกรรจ์ / แนวฎีกา / คำถามรายบทบาท / ข้อเสนอแนะกระบวนการ) + คำถามรายหมวดประเด็น (item.q ; "S" = ผู้ต้องหาที่เกี่ยวข้อง)
   ผู้ต้องหา: ถามภาพรวมรายหมวด "จากการตรวจสอบ … รายละเอียดตามเอกสารแนบท้ายที่ k ท่านจะให้การอย่างไร" + เอกสารแนบท้ายครบทุกรายการ (กติกาคดี) ---------- */
let IQT = "";                                                              // "" = ทุกบทบาท / "s:<รหัสผู้ต้องหา>" / "r:<บทบาท>"
let IQC = "";                                                              // แท็บหมวดผู้ให้ถ้อยคำ s ผู้ต้องหา / w พยาน / v ผู้เสียหาย (แถบแบบริบบอน ; ผู้ใช้สั่ง 6 ธ.ค. 69 "แบบโปรแกรม word … มินิมอล")
const issKB = () => (issD() && issD().kb) || null;
const issRoleL = (k) => { const K = issKB(); return ((K && K.roles.find((r) => r[0] === k)) || [k, k])[1]; };
const ISEC = { F: "#8E1B1B", C: "#1565C0", M: "#6A1B9A", E: "#5D4037", R: "#455A64", P: "#607D8B" };
const issElC = (code) => ISEC[String(code)[0]] || "#607D8B";
function issElL(code) {
  if (code === "P") return "กระบวนการสอบสวน / สิทธิ";
  const K = issKB(); for (const c of (K ? K.chg : [])) for (const e of c.el) if (e[0] === code) return `${c.name}: ${e[1]}`;
  return code;
}
const issChgEl = (c) => ({ F: "F3", C: "C2", M: "M2" })[c] || c;
function issSChg(s) {                                                     // ข้อหาของผู้ต้องหา + ยักยอกเป็นข้อหาที่ควรพิจารณาสำหรับประธาน / เหรัญญิก / กรรมการ
  const K = issKB(), L = String((DB.formal.suspects[s] || {}).charges || "").split("").filter((c) => ISEC[c]);
  if (K && /^s_(pres|tre|com)$/.test(K.srole[s] || "")) L.push("E");
  return K.chg.map((c) => c.k).filter((k) => L.includes(k));
}
function issRoleChg(ro) { const K = issKB(), U = new Set(K.qb.filter((x) => x[0] === ro).flatMap((x) => x[3]).map((x) => x[0]).filter((x) => x !== "P")); return K.chg.map((c) => c.k).filter((k) => U.has(k)); }
function issRng(nums, p = "") {                                                   // [5,6,7,9] -> "5–7, 9"
  const n = [...new Set(nums)].sort((a, b) => a - b), out = [];
  for (let i = 0; i < n.length; i++) { let j = i; while (j + 1 < n.length && n[j + 1] === n[j] + 1) j++; out.push(j > i ? `${p}${n[i]}–${p}${n[j]}` : `${p}${n[i]}`); i = j; }
  return out.join(", ");
}
const issMine = (s, items) => { const O = issD().cats.map((c) => c[0]); return items.filter((r) => r.sus && r.sus[s]).map((r, i) => [r, i]).sort((a, b) => O.indexOf(a[0].cat) - O.indexOf(b[0].cat) || a[1] - b[1]).map((x) => x[0]); };
function issQRows(t, opt = {}) {                                          // -> [{who, g, f, q, p:[รหัส], ref}]
  const K = issKB(); if (!K) return [];
  const D = issD(), items = opt.items || D.items, mk = (x, who) => ({ who: who || issRoleL(x[0]), g: x[1], q: x[2], p: x[3], ref: x[4] || "", f: "" });
  if (!t) return K.qb.map((x) => mk(x));
  if (t.startsWith("r:")) {
    const ro = t.slice(2), R = K.qb.filter((x) => x[0] === ro).map((x) => mk(x)), seen = new Set(R.map((x) => x.q));
    D.cats.forEach(([c, cl]) => {
      const its = items.filter((r) => r.cat === c && (r.q || []).some(([r2]) => r2 === ro)); if (!its.length) return;
      its.flatMap((r) => r.q.filter(([r2]) => r2 === ro).map(([, q]) => q)).forEach((q) => { if (seen.has(q)) return; seen.add(q);
        R.push({ who: issRoleL(ro), g: `ประเด็น: ${cl}`, f: its.map((r) => "• " + r.title).join("\n"), q, p: [...new Set(its.flatMap((r) => r.chg || []))].map(issChgEl), ref: `ประเด็นนำสืบ ${its.length} ประเด็น` }); });
    });
    return R;
  }
  const s = t.slice(2), ro = K.srole[s] || "s_rel", who = issSF(s), A = K.qb.filter((x) => x[0] === "s_all");
  const open = A.filter((x) => /สิทธิ|ประวัติ/.test(x[1])), close = A.filter((x) => x[1] === "ปิดการสอบ"), mid = A.filter((x) => !open.includes(x) && !close.includes(x));
  const mine = issMine(s, items), pre = opt.pre || "เอกสารแนบท้ายที่ ", no = opt.no || ((r) => mine.indexOf(r) + 1);
  const R = open.map((x) => mk(x, who)).concat(K.qb.filter((x) => x[0] === ro).map((x) => mk(x, who)));
  D.cats.forEach(([c, cl]) => {
    const its = mine.filter((r) => r.cat === c); if (!its.length) return;
    const amt = its.reduce((a, r) => a + (r.amt || 0), 0), p = [...new Set(its.flatMap((r) => r.chg || []))].map(issChgEl), ref = pre + issRng(its.map(no), opt.np || "");
    R.push({ who, g: `ข้อเท็จจริง: ${cl}`, f: its.map((r) => `• ${r.title} (ตามข้อมูล: ${r.sus[s]})`).join("\n") + (amt ? `\nยอดเงินที่เกี่ยวข้องรวม ${issFmt(amt, "บาท")} บาท` : ""),
      q: `จากการตรวจสอบพบข้อเท็จจริงหมวด "${cl}" ${its.length > 1 ? `จำนวน ${its.length} ประเด็น ` : ""}ตามที่ระบุ รายละเอียดตาม${ref} ท่านจะให้การอย่างไร`, p, ref });
    const seen = new Set();
    its.forEach((r) => (r.q || []).filter(([r2]) => r2 === "S").forEach(([, q]) => { if (seen.has(q)) return; seen.add(q); R.push({ who, g: `ประเด็น: ${cl}`, f: "", q, p, ref: "" }); }));
  });
  return R.concat(mid.map((x) => mk(x, who)), close.map((x) => mk(x, who)));
}
function issFactsW(f, W) {                                                // ตารางข้อเท็จจริงใน Word ครบทุกแถว
  const n = f.cols.length, base = Math.floor(W / n), ws = f.cols.map((h) => (/ผู้โอน|ผู้รับ|บัญชี|หมายเหตุ|ร้าน|ประเด็น|รายการ/.test(h) ? base * 1.45 : /วันเวลา|วัน|จำนวน|ยอด|ครั้ง|นาที/.test(h) ? base * 0.8 : base));
  const k2 = W / ws.reduce((a, x) => a + x, 0), W2 = ws.map((x) => Math.floor(x * k2)); W2[W2.length - 1] += W - W2.reduce((a, x) => a + x, 0);
  return wT(W2, [{ h: 1, cells: f.cols.map((t) => ({ t })) }].concat(f.rows.map((x) => ({ cells: x.map((v, j) => ({ t: issFmt(v, f.cols[j]), align: typeof v === "number" ? "right" : undefined })) }))), { sz: 22 });
}
function issElW(codes, W) {                                               // องค์ประกอบความผิด / เหตุฉกรรจ์ / ข้อควรระวัง ตามรหัสข้อหา
  const K = issKB(); let b = "";
  K.chg.filter((c) => codes.includes(c.k)).forEach((c) => {
    b += wP(wR(`${c.name}`, { b: 1, sz: 30, color: issElC(c.k).slice(1) }), { after: 40, keep: 1 }) + wP(wR(`${c.law} — ${c.comp}`, { sz: 24, color: "455A64" }), { after: 60 });
    b += wT([900, 3500, 5838, 4600], [{ h: 1, cells: ["รหัส", "องค์ประกอบ", "สอบ / พิสูจน์อย่างไร (ข้อเท็จจริงในคดี)", "แนวคำพิพากษาศาลฎีกา / หลักกฎหมาย"].map((t) => ({ t })) }]
      .concat(c.el.map((e) => ({ cells: [{ t: e[0], align: "center", b: 1 }, { t: e[1], b: 1 }, { t: e[2] }, { t: e[3] || "-" }] }))), { sz: 22 });
    [["เหตุฉกรรจ์ / ประเด็นเพิ่มโทษ", c.agg], ["ข้อควรระวัง", c.warn]].filter(([, L]) => L.length).forEach(([h, L]) => {
      b += wP(wR(h, { b: 1, sz: 26 }), { after: 20 }); L.forEach((x) => (b += wP(wR("• " + x, { sz: 24 }), { after: 20 })));
    });
  });
  return b;
}
function issQTabW(R, W, pk) {                                            // pk = ผู้ให้ถ้อยคำ -> ช่องบันทึกคำตอบใส่แนวคำตอบตั้งต้น (ผู้ใช้สั่ง 6 ธ.ค. 69)
  const ga = (r) => (r.a != null ? r.a : typeof tdGuideAns === "function" ? tdGuideAns(r, pk) : "");
  return wT([700, 4300, 4900, 2338, 2600], [{ h: 1, cells: ["ข้อ", "ข้อเท็จจริงจากการตรวจสอบ / หัวข้อ", "ประเด็นคำถาม", "เพื่อพิสูจน์", "บันทึกคำตอบ"].map((t) => ({ t })) }]
    .concat(R.map((r, i) => ({ split: 1, cells: [{ t: String(i + 1), align: "center", b: 1 }, { t: r.f ? `${r.g}\n\n${r.f}` : r.g, sz: 22 }, { t: r.q, b: 1 },
      { t: r.p.map((c) => `${c} ${issElL(c)}`).join("\n") + (r.ref ? `\n\nอ้างอิง: ${r.ref}` : ""), sz: 20 }, ga(r) ? { t: `(แนวคำตอบ)\n\n${ga(r)}`, sz: 20, color: "455A64" } : { t: "\n\n\n" }] }))), { sz: 24 });
}
function issProcW(W) {
  const K = issKB();
  return wT([700, 1900, 3300, 6438, 2500], [{ h: 1, cells: ["ลำดับ", "หมวด", "ข้อเสนอ", "รายละเอียด", "อ้างอิง"].map((t) => ({ t })) }]
    .concat(K.proc.map((x, i) => ({ cells: [{ t: String(i + 1), align: "center" }, { t: x[1] }, { t: x[2], b: 1 }, { t: x[3] }, { t: x[4] || "-", sz: 20 }] }))), { sz: 22 });
}
function pIssQ() {
  const m = $("#main"), K = issKB();
  if (!K) { m.innerHTML = `${issNavH()}<div class="card"><h2>${IC("users")} แนวการสอบปากคำ</h2><p class="muted">ยังไม่มีชุดความรู้ในข้อมูลชุดนี้ — สร้างข้อมูลเว็บใหม่ (build_web.ps1) แล้วโหลดหน้าเว็บอีกครั้ง</p></div>`; m.onclick = issQClick; return; }
  const S = issSus(), D = issD(), isS = IQT.startsWith("s:"), s = isS ? IQT.slice(2) : "", TDX = IQT && typeof tdRows === "function", RA = TDX ? tdRows(IQT, true) : issQRows(IQT), R = RA.filter((r) => !r.off), nOff = RA.length - R.length;
  const codes = isS ? issSChg(s) : IQT ? issRoleChg(IQT.slice(2)) : K.chg.map((c) => c.k);
  /* แถบเลือกผู้ให้ถ้อยคำแบบริบบอน : แท็บหมวด ผู้ต้องหา / พยาน / ผู้เสียหาย -> รายการของหมวดนั้นแถวเดียว -> บรรทัดสรุปผู้ที่เลือก */
  const VR = K.roles.find((r) => !r[0].startsWith("s_") && /ผู้เสียหาย/.test(r[1])), WR = K.roles.filter((r) => !r[0].startsWith("s_") && r !== VR);
  if (!IQC || (IQC === "v" && !VR)) IQC = isS ? "s" : VR && IQT === "r:" + VR[0] ? "v" : IQT ? "w" : S.length ? "s" : "w";   // ยังไม่มีผู้ต้องหา (เว็บคดีอื่น) = เปิดแท็บพยาน
  const shortR = (l) => l.replace(/^พยาน — /, "").split(" (")[0];
  const tile = (v, l, c, n, full) => `<button class="qki${IQT === v ? " on" : ""}${c ? " gchip" : ""}" data-iqt="${v}"${c ? ` style="--c:${c}"` : ""} title="${esc(full || l)}">${c ? `<span class="dot" style="background:${c}"></span>` : ""}<span>${esc(l)}</span><em>${n}</em></button>`;
  const LIST = IQC === "s" ? S.map((x) => tile("s:" + x, issSF(x), SCOL[x] || "#607D8B", issQRows("s:" + x).length, `${issSL(x)} — ${DB.formal.suspects[x].role || ""}`))
    : (IQC === "v" ? [VR] : WR).map((r) => tile("r:" + r[0], shortR(r[1]), "", issQRows("r:" + r[0]).length, r[1]));
  const selL = isS ? `<b>${esc(issSL(s))}</b><span>${esc(issRoleL(K.srole[s]))}</span><span>${codes.map((c) => K.chg.find((x) => x.k === c).name).join(" / ")}</span><span>ประเด็นนำสืบ ${D.items.filter((r) => r.sus && r.sus[s]).length}</span>${R.some((r) => r.x) ? `<span>คำให้การผู้อื่นที่กล่าวถึง ${R.filter((r) => r.x).length} ปาก</span>` : ""}`
    : IQT ? `<b>${esc(issRoleL(IQT.slice(2)))}</b><span>${esc((K.roles.find((r) => r[0] === IQT.slice(2)) || [])[2] || "")}</span>` : "";
  const RIB = `<div class="card qkrib"><div class="qkt" role="tablist">${[["s", "ผู้ต้องหา", "scale", S.length], ["w", "พยาน", "users", WR.length], ...(VR ? [["v", "ผู้เสียหาย", "user", 1]] : [])].map(([k, l, ic, n]) => `<button role="tab" aria-selected="${IQC === k}" class="${IQC === k ? "on" : ""}" data-iqc="${k}">${IC(ic, 15)}<span>${l}</span><em>${n}</em></button>`).join("")}</div>
    <div class="qkrow">${LIST.join("")}</div>
    ${IQT ? `<div class="qksel">${IC("check", 14)}${selL}<span class="qksp"></span>${ibx("x", "ล้างการเลือก — แสดงคำถามทุกบทบาท", 'data-iqt=""')}</div>` : ""}</div>`;
  m.innerHTML = `${issNavH()}<div class="br-hd"><div><span class="eyebrow">องค์ประกอบความผิด · เหตุฉกรรจ์ · แนวฎีกา · คำถามรายบทบาท — ปรับจากแนวทางการสอบสวน</span><h1>${IC("users", 24)} แนวการสอบปากคำ</h1></div>
    <div class="br-act">${IQT && TDX ? ibx("edit", "ร่างคำให้การ (แบบพิมพ์ตำรวจ) + เอกสารแนบท้าย", 'data-tdo="open"') : ""}${ibx("doc", `ชุดประเด็นสอบปากคำ (Word) — ${isS ? issSL(s) : IQT ? issRoleL(IQT.slice(2)) : "ทุกบทบาท"}`, 'data-iqw="1"')}${ibx("xls", "คำถาม + องค์ประกอบความผิด + ข้อเสนอแนะ (Excel)", 'data-iqx="1"')}${infoI("เลือกผู้ให้ถ้อยคำจากแถบด้านล่างเพื่อดูคำถามเฉพาะบทบาทและร่างคำให้การ (ไม่เลือก = คำถามทุกบทบาท) ; " + K.note + " ; ที่มา: " + K.src)}</div></div>
  ${RIB}
  ${window.linkStrip ? linkStrip("qk") : ""}
  ${IQT && TDX ? `<div class="card tdcard"><h2 class="hasx">${IC("edit")} ร่างคำให้การ / เอกสารแนบท้าย <small class="muted">${R.length} คำถาม${nOff ? ` · ตัดออก ${nOff}` : ""}${isS ? ` · เอกสารแนบท้าย ${issMine(s, tdItems(IQT)).length} ฉบับ` : ""}</small></h2>
    ${tdExHTML(IQT)}
    <div class="tdbtns"><button class="chip" data-tdo="st">${IC("doc", 14)} ร่างคำให้การ (แบบพิมพ์ตำรวจ)</button>${isS ? `<button class="chip" data-tdo="pv">${IC("print", 14)} เอกสารแนบท้าย — ดูตัวอย่าง / พิมพ์</button>` : ""}<button class="chip" data-tdo="open">${IC("edit", 14)} ข้อมูลคดี / ผู้ลงชื่อ / ส่งออกทั้งชุด</button><button class="chip" data-tdo="ana">${IC("route", 14)} ชุดข้อมูลสอบปากคำ (เส้นเงิน${isS ? "ของผู้ต้องหา" : ""})</button></div></div>` : ""}
  <div class="card"><h2>${IC("shield")} องค์ประกอบความผิด เหตุฉกรรจ์ และแนวฎีกา ${infoI("กดหัวข้อเพื่อดูองค์ประกอบ วิธีพิสูจน์จากข้อเท็จจริงในคดี และแนวคำพิพากษา ; ข้อหาที่ควรพิจารณา (ยักยอก / รับของโจร) เป็นข้อสังเกตให้พนักงานสอบสวนพิจารณา")}</h2>
    ${K.chg.filter((c) => codes.includes(c.k) || !isS).map((c) => accd(`${c.name}`, `${c.el.length} องค์ประกอบ${ISCH[c.k] ? ` · ${D.items.filter((r) => (r.chg || []).includes(c.k)).length} ประเด็นนำสืบ` : ""}`,
      `<p class="muted" style="margin:4px 0 8px">${esc(c.law)} — ${esc(c.comp)}</p>
       <div class="tblwrap" data-noxbar="1"><table class="xt"><thead><tr><th>รหัส</th><th>องค์ประกอบ</th><th>สอบ / พิสูจน์อย่างไร (ข้อเท็จจริงในคดี)</th><th>แนวฎีกา / หลัก</th></tr></thead><tbody>${c.el.map((e) => `<tr${TDX && tdOff(IQT, e[0]) ? ' class="tdoff" title="ตัดออกจากคำให้การ"' : ""}><td><b>${e[0]}</b></td><td><b>${esc(e[1])}</b></td><td>${esc(e[2])}</td><td><small>${esc(e[3] || "-")}</small></td></tr>`).join("")}</tbody></table></div>
       ${[["เหตุฉกรรจ์ / ประเด็นเพิ่มโทษ", c.agg], ["ข้อควรระวัง", c.warn]].filter(([, L]) => L.length).map(([h, L]) => `<h4>${h}</h4><ul class="islaw">${L.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`).join("")}`,
      false, "", issElC(c.k))).join("")}</div>
  <div id="iqX"></div>
  <div class="iqrec"><button class="chip" data-isv="recs" title="รายการเดียวกันอยู่ในหน้าข้อเสนอแนะ (แก้สถานะ / ผู้รับผิดชอบได้ที่นั่น) และอยู่ในไฟล์ Word / Excel ของหน้านี้">${IC("bulb", 14)} ข้อเสนอแนะด้านกระบวนการสอบสวน <b>${K.proc.length}</b> ข้อ ›</button></div>`;
  xtMount($("#iqX"), { id: "issq", title: (isS ? `ประเด็นคำถาม — ${issSL(s)}` : IQT ? `ประเด็นคำถาม — ${issRoleL(IQT.slice(2))}` : "ประเด็นคำถามทุกบทบาท") + (nOff ? ` (ตัดประเด็นข้อกฎหมายออก ${nOff} ข้อ)` : ""), ph: "ค้นหาคำถาม / หัวข้อ / ฎีกา", rows: R, xl: "ประเด็นคำถาม",
    search: (r) => `${r.who} ${r.g} ${r.q} ${r.f} ${r.ref} ${r.p.map(issElL).join(" ")}`,
    cols: [["#", () => 0, "n"], ["ผู้ให้ถ้อยคำ", (r) => r.who, "t"], ["หัวข้อ", (r) => r.g, "t"],
      ["ประเด็นคำถาม", (r) => `${r.q} ${r.f}`, "t", (r) => `${r.f ? `<small class="muted" style="white-space:pre-line">${esc(r.f.length > 420 ? r.f.slice(0, 420) + "…" : r.f)}</small><br>` : ""}<b>${esc(r.q)}</b>`],
      ["เพื่อพิสูจน์", (r) => r.p.map(issElL).join(" / "), "t", (r) => r.p.map((c) => `<span class="ischg" style="--c:${issElC(c)}" title="${esc(issElL(c))}">${c}</span>`).join("")],
      ["อ้างอิง", (r) => r.ref, "t", (r) => `<small>${esc(r.ref)}</small>`]],
    facets: [["who", "ทุกผู้ให้ถ้อยคำ", (r) => r.who], ["g", "ทุกหัวข้อ", (r) => r.g]],
    note: "ลำดับคำถามสำหรับผู้ต้องหา: สิทธิ / ประวัติ → คำถามตามบทบาท → ข้อเท็จจริงรายหมวด (อ้างเอกสารแนบท้าย) → คำถามรายหมวด → บัญชี / ความสัมพันธ์ / ทรัพย์สิน → ปิดการสอบ ; รหัสในคอลัมน์เพื่อพิสูจน์ = องค์ประกอบความผิด (ชี้ดูชื่อ)" });
  m.onclick = issQClick;
}
function issQClick(e) {
  if (IQT && typeof tdExClick === "function" && e.target.closest(".tdex") && tdExClick(e, IQT)) return pIssQ();
  const b = e.target.closest("button,[data-isv]"); if (!b) return;
  const d = b.dataset;
  if (d.tdo && typeof tdOpen === "function") {
    if (d.tdo === "open") return tdOpen(IQT, { fromGuide: 1, onEx: pIssQ });
    if (d.tdo === "ana") return tdToAna(IQT);
    TD.cur = IQT; tdSave(); const c = tdCtx(IQT, null);
    return d.tdo === "st" ? tdStatement(c) : tdPreview(c);
  }
  if (d.isv) { ISV = d.isv; return render(); }
  if (d.iqc) { IQC = d.iqc; if (IQC === "v") { const K = issKB(), VR = K && K.roles.find((r) => !r[0].startsWith("s_") && /ผู้เสียหาย/.test(r[1])); if (VR) IQT = "r:" + VR[0]; } return pIssQ(); }
  if (d.iqt != null) { IQT = IQT === d.iqt ? "" : d.iqt; const X = xtS("issq"); X.f = {}; X.q = ""; X.cf = {}; return pIssQ(); }
  if (d.iqw) return issQWord(IQT);
  if (d.iqx) return issQXls(IQT);
}
function issQWord(t) {
  const K = issKB(); if (!K) return;
  const D = issD(), W = 14838, isS = t.startsWith("s:"), s = isS ? t.slice(2) : "", ttl = !t ? "ทุกบทบาท" : isS ? issSL(s) : issRoleL(t.slice(2));
  toast("กำลังสร้างชุดประเด็นสอบปากคำ…");
  const h1 = (x) => wP(x, { style: "Heading1" }), h2 = (x) => wP(wR(x, { b: 1, sz: 30, color: "00264D" }), { style: "Heading2", keep: 1 }), p = (x, o) => wP(wR(x, o || {}), { after: 80 });
  const TX = t && typeof tdRows === "function", codes = isS ? issSChg(s) : t ? issRoleChg(t.slice(2)) : K.chg.map((c) => c.k), mine = isS ? issMine(s, TX ? tdItems(t) : D.items) : [];
  let b = wP(wR("ประเด็นการสอบปากคำ", { b: 1, sz: 44, color: "00264D" }), { align: "center", after: 40 }) + wP(wR(`${DB.case || ""}`, { b: 1, sz: 34 }), { align: "center", after: 40 })
    + wP(wR(`${ttl} · ข้อมูล ณ ${D.made || ""}`, { sz: 28, color: "607D8B" }), { align: "center", after: 200, line: "FFD403" });
  b += p("หมายเหตุ: " + K.note + " ; " + ISNOTE, { sz: 26, i: 1, color: "7A5C00" });
  if (isS) b += wT([3000, W - 3000], [["ผู้ต้องหา", issSL(s)], ["บทบาทตามข้อมูล", DB.formal.suspects[s].role || ""], ["ข้อหาที่พิจารณา", codes.map((c) => K.chg.find((x) => x.k === c).name).join(" / ")],
    ["ประเด็นนำสืบที่เกี่ยวข้อง", `${mine.length} ประเด็น (ถามรวมรายหมวด รายละเอียดตามเอกสารแนบท้ายครบทุกรายการ)`]].map(([k, v]) => ({ cells: [{ t: k, b: 1, fill: "EEF3F8" }, { t: v }] })));
  b += h1("1. องค์ประกอบความผิดที่ต้องพิสูจน์ เหตุฉกรรจ์ และแนวคำพิพากษา") + (TX ? tdElW(t, W) : issElW(codes, W));
  if (!t) { b += h1("2. ประเด็นคำถามรายบทบาท"); K.roles.forEach(([k, l, d]) => { b += h2(l) + p(d, { sz: 24, color: "455A64" }) + issQTabW(issQRows("r:" + k), W, "r:" + k); }); }
  else b += h1("2. ประเด็นคำถาม") + issQTabW(TX ? tdRows(t) : issQRows(t), W, t);
  if (isS && mine.length) {
    b += h1("3. เอกสารแนบท้าย — ข้อเท็จจริงรายประเด็น (ครบทุกรายการ)");
    mine.forEach((r, k) => {
      b += h2(`เอกสารแนบท้ายที่ ${k + 1} ${r.title}`);
      b += p(`หมวด ${issCatL(r.cat)} · บทบาทตามข้อมูล: ${r.sus[s]}${r.amt ? ` · ยอดเงินที่เกี่ยวข้อง ${issFmt(r.amt, "บาท")} บาท` : ""}`, { sz: 24, color: "455A64" });
      if (r.sum) b += p(r.sum);
      [r.facts, r.facts2].filter((f) => f && f.rows.length).forEach((f, j) => { b += p(`${j ? f.title || "ตารางประกอบ" : "ข้อเท็จจริงจากรายการเดินบัญชี / เอกสาร"} (${fmt0(f.rows.length)} รายการ)`, { b: 1 }) + issFactsW(f, W); });
    });
  }
  b += h1(`${isS && mine.length ? 4 : 3}. ข้อเสนอแนะด้านกระบวนการสอบสวน`) + issProcW(W);
  b += window.sigDocx ? sigDocx([sigMaker("ผู้จัดทำ")], W, 28) : p("ลงชื่อ ........................................ ผู้จัดทำ      วันที่ ............................", { sz: 28 });
  download2(`ประเด็นสอบปากคำ - ${ttl.slice(0, 60).replace(/[\\/:*?"<>|]/g, " ")}.docx`, wpDocx(b, [], "ประเด็นการสอบปากคำ"));
}
function issQXls(t) {
  const K = issKB(); if (!K) return;
  const sh = [];
  if (t) { const R = typeof tdRows === "function" ? tdRows(t) : issQRows(t); sh.push({ name: "ชุดคำถามที่เลือก", rows: [["ข้อ", "ผู้ให้ถ้อยคำ", "หัวข้อ", "ข้อเท็จจริงจากการตรวจสอบ", "ประเด็นคำถาม", "เพื่อพิสูจน์", "อ้างอิง", "บันทึกคำตอบ"]].concat(R.map((r, i) => [i + 1, r.who, r.g, r.f, r.q, r.p.map((c) => `${c} ${issElL(c)}`).join("\n"), r.ref, ""])), widths: [6, 22, 26, 60, 70, 40, 24, 40] }); }
  sh.push({ name: "คำถามรายบทบาท", rows: [["บทบาท", "หัวข้อ", "คำถาม", "เพื่อพิสูจน์", "อ้างอิง"]].concat(K.qb.map((x) => [issRoleL(x[0]), x[1], x[2], x[3].map((c) => `${c} ${issElL(c)}`).join("\n"), x[4] || ""])), widths: [34, 20, 80, 44, 34] });
  sh.push({ name: "องค์ประกอบ-ฎีกา", rows: [["ข้อหา", "บทกฎหมาย", "การยอมความ", "รหัส", "องค์ประกอบ", "สอบ / พิสูจน์อย่างไร", "แนวฎีกา / หลัก"]].concat(K.chg.flatMap((c) => c.el.map((e) => [c.name, c.law, c.comp, e[0], e[1], e[2], e[3] || ""]))), widths: [24, 40, 40, 8, 44, 70, 60] });
  sh.push({ name: "เหตุฉกรรจ์-ข้อควรระวัง", rows: [["ข้อหา", "ประเภท", "รายละเอียด"]].concat(K.chg.flatMap((c) => c.agg.map((x) => [c.name, "เหตุฉกรรจ์ / ประเด็นเพิ่มโทษ", x]).concat(c.warn.map((x) => [c.name, "ข้อควรระวัง", x])))), widths: [24, 26, 110] });
  sh.push({ name: "คำถามรายหมวดประเด็น", rows: [["หมวดประเด็นนำสืบ", "ผู้ให้ถ้อยคำ", "คำถาม"]].concat(issD().cats.flatMap(([c, cl]) => { const it = issD().items.find((r) => r.cat === c); return it ? (it.q || []).map(([ro, q]) => [cl, ro === "S" ? "ผู้ต้องหาที่เกี่ยวข้อง" : issRoleL(ro), q]) : []; })), widths: [34, 34, 100] });
  sh.push({ name: "ข้อเสนอแนะกระบวนการ", rows: [["ลำดับ", "หมวด", "ข้อเสนอ", "รายละเอียด", "อ้างอิง"]].concat(K.proc.map((x, i) => [i + 1, x[1], x[2], x[3], x[4] || ""])), widths: [6, 20, 44, 100, 40] });
  download2(`แนวการสอบปากคำ${t ? " - " + (t.startsWith("s:") ? issSL(t.slice(2)) : issRoleL(t.slice(2))).slice(0, 50).replace(/[\\/:*?"<>|]/g, " ") : ""}.xlsx`, xlsxBook(sh));
}
