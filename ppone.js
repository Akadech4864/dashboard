/* หน้า บุคคล แบบหน้าเดียว (ผู้ใช้สั่ง 12 ธ.ค. 69 "ดูในหน้าเดียวได้เลยทั้งแผนผัง family chart กดเข้าไปเพื่อดูรายละเอียดแต่ละบุคคล ว่ามีกำหนดนัดหมายหรือไม่
   ข้อมูลในข่าวเป็นอย่างไร มีเส้นเงินอย่างไร มีไฟล์ให้ดาวน์โหลดคำให้การ และเอกสารประกอบ … มีการลิงก์ไปมาระหว่างกัน")
   โครง : ซ้าย = ผัง (famchart.js) หรือตาราง (pphub.js) · ขวา = แผงรายละเอียดของคนที่เลือก (จอแคบ = เต็มจอ) ; คนที่เลือก = window.PPSEL (อยู่ในประวัติการเปิดหน้า ย้อนกลับได้)
   แผง : นัดหมาย · เอกสารสอบปากคำ (ลิงก์สดจากชีต ดาวน์โหลด Word / PDF) · เส้นเงิน · ข่าว · ความสัมพันธ์ · งาน / ประเด็น · ทะเบียนในชีต · คำให้การ
   ลิงก์เข้าหน้านี้จากที่อื่น : ppOpen({rel|p|nm}) หรือปุ่ม data-p1="<คีย์>" / data-p1n="<ชื่อ>" ; ppChips(ข้อความ) = ปุ่มบุคคลที่กล่าวถึงในข้อความ
   การจับคู่ชื่อ (เอกสาร / ข่าว / งาน) เป็นตัวช่วยค้น ไม่ใช่การยืนยันตัวบุคคล ; ห้ามเขียนชื่อบุคคล / คดี / ลิงก์ในไฟล์นี้ */
(() => {
  window.PPSEL = ""; const E = (s) => esc(String(s ?? "")), X = () => window.ppX, on = () => !!(window.ppOn && ppOn() && window.ppX), ST = [];   // ST = คนที่เปิดก่อนหน้า (ปุ่ม ‹ ในแผง)
  const TD = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), MO = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const keyOf = (o) => (o.rel ? "r:" + o.rel.id : o.dk ? "d:" + o.dk : "n:" + o.nm), find = (k) => X().rows().find((o) => keyOf(o) === k) || null;
  const short = (o) => (o.rel ? o.rel.s : String(o.nm).replace(/\s*\(.*$/, "")), open_ = (u) => window.open(u, "_blank", "noopener");
  window.ppName = (k) => { const o = on() && k && find(k); return o ? short(o) : ""; };

  /* ---------- นัดหมาย ---------- */
  const dDiff = (d) => Math.round((Date.parse(d) - Date.parse(TD())) / 864e5);
  function appts(o) {
    const w = X().wOf(o), L = ((w && w.ev) || []).map((e) => ({ d: e.d || "", dx: e.dx || "", t: e.t || "", st: e.stx || (typeof WIS !== "undefined" && WIS[e.st] ? WIS[e.st][0] : ""), sec: e.sec || "", off: e.off || "", det: e.det || "", note: e.note || "" }));
    o.sh.forEach((s) => s.r.forEach((v, j) => { const m = String(v || "").match(/นัด[^0-9\n]{0,24}(\d{1,2})\s*(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s*(\d{4}|\d{2})?/); if (!m) return;   // วันนัดที่พิมพ์ในชีต เช่น "นัด 15 ธ.ค. 69"
      let y = m[3] ? +m[3] : new Date().getFullYear() + 543; if (y < 100) y += 2500; const d = `${y - 543}-${String(MO.indexOf(m[2]) + 1).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}`; if (!L.some((x) => x.d === d)) L.push({ d, dx: "", t: "", st: "", sec: "นัดหมายในชีตแผนงาน", off: "", det: "", note: String(v).slice(0, 160) }); }));
    return L.sort((a, b) => { const x = a.d && dDiff(a.d) >= 0, y = b.d && dDiff(b.d) >= 0; return y - x || (x ? a.d.localeCompare(b.d) : String(b.d).localeCompare(String(a.d))); });
  }
  const nextOf = (o) => appts(o).find((a) => a.d && dDiff(a.d) >= 0) || null;
  const dChip = (d) => { if (!d) return ""; const n = dDiff(d); return `<span class="p1d" style="--c:${n === 0 ? "#C62828" : n > 0 ? "#1565C0" : "#78909C"}">${n === 0 ? "วันนี้" : n > 0 ? `อีก ${n} วัน` : `ผ่านแล้ว ${-n} วัน`}</span>`; };

  /* ---------- เอกสารสอบปากคำ (ลิงก์จากชีตแผนงาน) ---------- */
  const KN = [["ร่างคำให้การ", "พิมพ์คำตอบลงไฟล์ได้"], ["ประเด็นคำถาม", "เฉพาะพนักงานสอบสวน"], ["เอกสารแนบท้าย", "ให้ผู้ให้ถ้อยคำตรวจดูและลงชื่อ"]];
  const hub = () => (typeof HUB !== "undefined" && HUB && HUB.tasks ? HUB : null), gid = (u) => (String(u).match(/\/d\/([\w-]{20,})/) || [])[1] || "";
  function docL() {                                                      // เอกสารชุดสอบปากคำทุกฉบับในชีต -> {n ชื่อในป้าย, k ชนิด, u, t, task}
    const H = hub(); if (!H) return null; if (docL.H === H) return docL.L; const L = [];
    H.tasks.forEach((h) => ((h.links && h.links.doc) || []).forEach((x) => { const t = String(x.t).trim(), a = t.match(/^ร่างคำให้การ\s+(.+?)\s+[—–-]\s+(ประเด็นคำถาม|เอกสารแนบท้าย)/), b = a ? null : t.match(/^ร่างคำให้การ\s+(.+?)\s*\(ส\s*[๐-๙\d].*\)$/); if ((a || b) && x.u) L.push({ n: (a || b)[1], k: !a ? 0 : a[2] === "ประเด็นคำถาม" ? 1 : 2, u: x.u, t, task: (h.c && h.c.id) || "" }); }));
    docL.H = H; return (docL.L = L);
  }
  const keysO = (o) => X().keys(o), hitN = (o, K, s) => X().hit(K, o, s);
  /* ชุดที่ชื่อในป้ายไม่ตรงกับบุคคลใดในหน้านี้ (เช่น แพทย์เจ้าของไข้ / ผู้บริจาครายย่อย) = จับจากแถวทะเบียนพยานในชีตที่มีป้ายเอกสารนั้น (12 ธ.ค. 69 : เดิมไม่ขึ้นในหน้าบุคคล) */
  function docLeft() { const L = docL(); if (!L) return []; if (docLeft.H === docL.H) return docLeft.L; const R = X().rows().map((o) => [o, keysO(o)]), ok = new Map(); L.forEach((x) => { if (!ok.has(x.n)) ok.set(x.n, R.some(([o, K]) => hitN(o, K, x.n))); }); docLeft.H = docL.H; return (docLeft.L = L.filter((x) => !ok.get(x.n))); }
  const docsOf = (o) => { const L = docL(); if (!L) return null; const K = keysO(o), A = L.filter((x) => hitN(o, K, x.n)).sort((a, b) => a.k - b.k);
    const T = new Set(); (o.sh || []).forEach((z) => z.r.forEach((c) => String(c || "").split(/\n/).forEach((v) => T.add(v.trim())))); const B = docLeft().filter((x) => T.has(x.t)).map((x) => Object.assign({ ex: 1 }, x)).sort((a, b) => a.n.localeCompare(b.n, "th") || a.k - b.k);
    return A.concat(B); };
  const recOf = (o) => { const K = keysO(o); return window.docItems ? docItems().filter((x) => x.cat === "wit" && hitN(o, K, String(x.name).replace(/\.\w+$/, "").replace(/^คำให้การ(เพิ่มเติม)?\s*/, ""))) : []; };   // บันทึกคำให้การที่ได้รับ (อ่านในเว็บ)
  function docH(o) {
    const D = docsOf(o), R = recOf(o); let h = "";
    if (D === null) h = `<p class="muted">${typeof HUBST !== "undefined" && HUBST > 2 ? "อ่านลิงก์จากชีตไม่ได้ในขณะนี้" : "กำลังอ่านลิงก์จากชีต…"}</p>`;
    else if (D.length) h = D.map((x, j) => { const i = gid(x.u), hd = x.ex && (!j || D[j - 1].n !== x.n || !D[j - 1].ex) ? `<p class="p1dx">ชุดของ <b>${E(x.n)}</b> <small>(แถวเดียวกันในทะเบียนพยาน)</small></p>` : ""; return hd + `<div class="p1doc k${x.k}"><span class="i">${IC("doc", 20)}</span><span class="t"><b>${KN[x.k][0]}</b><small>${KN[x.k][1]}</small></span><span class="b">${i ? `<a class="btn sm" href="https://drive.google.com/uc?export=download&id=${i}" title="ดาวน์โหลดไฟล์ Word">${IC("down", 14)} Word</a><a class="btn sm o" href="https://docs.google.com/document/d/${i}/export?format=pdf" title="ดาวน์โหลดเป็น PDF พร้อมพิมพ์">${IC("down", 14)} PDF</a>` : ""}<a class="ibx" href="${E(x.u)}" target="_blank" rel="noopener" title="เปิดใน Google Drive">${IC("ext", 15)}</a></span></div>`; }).join("");
    else h = '<p class="muted">ยังไม่มีชุดสอบปากคำของบุคคลนี้ในชีตแผนงาน</p>';
    return h + R.map((x) => `<div class="p1doc k3"><span class="i">${IC("book", 20)}</span><span class="t"><b>${E(x.name)}</b><small>เอกสารคำให้การที่ได้รับ</small></span><span class="b"><button type="button" class="btn sm o" data-dopen="${E(x.id)}">อ่าน</button></span></div>`).join("");
  }

  /* ---------- เส้นเงิน ---------- */
  function flows(o) {                                                    // บัญชีของบุคคล ↔ บัญชีที่มี statement ; รายการที่เห็น 2 statement นับแถวโอนออกแถวเดียว
    const S = new Set(o.accs.filter((a) => !/x/i.test(a.acc)).map((a) => dg(a.acc))); if (!S.size) return []; if (typeof mirInit === "function") mirInit();
    const I = famIds(), G = new Map(), lab = (a, id, nm) => (id && id !== "fdn" ? famLab(id) : id === "fdn" ? "บัญชีรับบริจาค (มูลนิธิ)" : nm || a);
    const inS = DB.accounts.map((a) => S.has(dg(a.acc))), cpS = DB.cps.map((c) => S.has(dg(c[0])));
    DB.tx.forEach((r, i) => { const me = inS[r[0]], cp = cpS[r[4]]; if (me === cp) return; const inn = IN_K.includes(r[2]); if (inn && MIRO && MIRO[i] >= 0) return;   // แผงบุคคลแสดงครบทุกบัญชีที่มี statement รวมบัญชีที่ซ่อนจากการวิเคราะห์ (มีป้ายกำกับ)
      const out = me ? !inn : inn; let id, nm; if (me) { id = I.cpo[r[4]]; nm = DB.cps[r[4]][1] || DB.cps[r[4]][0]; } else { const a = DB.accounts[r[0]]; id = I.own.get(dg(a.acc)) || ""; nm = a.name; }
      if (me && !id) return; const k = (out ? "o" : "i") + "|" + (id || nm), g = G.get(k) || { out, id: id || "", l: lab("", id, nm), v: 0, n: 0, is: [], a: -1, b: -1, hid: 0 }; G.set(k, g); g.v += r[3]; g.n += r[5] || 1; g.is.push(i); if (g.a < 0 || r[1] < DB.tx[g.a][1]) g.a = i; if (g.b < 0 || r[1] > DB.tx[g.b][1]) g.b = i; if (!me && typeof hidSkip === "function" && hidSkip(r[0])) g.hid = 1; });
    return [...G.values()].sort((a, b) => b.v - a.v);
  }
  const span = (g) => { const a = dtD(tlIso(DB.tx[g.a][1])), b = dtD(tlIso(DB.tx[g.b][1])); return a === b ? a : `${a} – ${b}`; };
  function moneyH(o, F) {
    const p = o.p >= 0, tb = (L, t, c) => (L.length ? `<div class="p1mt" style="--c:${c}">${t} <b>${M(L.reduce((s, g) => s + g.v, 0))}</b></div>${L.map((g) => `<div class="p1m"><span class="w">${g.id && g.id !== "fdn" ? `<button type="button" class="lnk" data-p1="r:${E(g.id)}" title="ดูรายละเอียดบุคคลนี้">${E(g.l)}</button>` : E(g.l)}<small>${span(g)}${g.hid ? " · บัญชีนี้ซ่อนจากหน้าวิเคราะห์" : ""}</small></span><button type="button" class="v" data-p1tx="${F.indexOf(g)}" title="ดูรายการโอนครบทุกรายการ"><b>${fmt(g.v)}</b><small>${fmt0(g.n)} ครั้ง ›</small></button></div>`).join("")}` : "");
    const h = tb(F.filter((g) => !g.out), "รับจาก", "#1565C0") + tb(F.filter((g) => g.out), "โอนให้", "#C62828");
    const cs = o.cases.size ? `<div class="p1mt" style="--c:#BF5B00">เงินที่โอนช่วยเหลือตามเคสในไลน์กลุ่ม <b>${M(o.dv)}</b></div>${[...o.cases].map(([c, d]) => `<div class="p1m"><span class="w"><button type="button" class="lnk" data-p1cs="${E(c)}" title="เปิดหน้าไล่เงินเรียงกรรมของเคสนี้">เคส ${E(c)} ${E((DB.rel.cases || {})[c] || "")}</button><small>${E(d.nm)}</small></span><button type="button" class="v" data-ppcs="${E(c)}|${E(d.k)}"><b>${fmt(d.v)}</b><small>${fmt0(d.n)} ครั้ง ›</small></button></div>`).join("")}` : "";
    return (h || (o.accs.length ? '<p class="muted">ไม่พบรายการกับบัญชีที่มี statement</p>' : '<p class="muted">ยังไม่ทราบบัญชีของบุคคลนี้</p>')) + cs + X().acc(o) + (p && o.accs.length ? `<div class="p1bt"><button type="button" class="btn o sm" data-ppgo="1">${IC("flow", 15)} เปิดในหน้าวิเคราะห์เส้นเงิน</button></div>` : "");
  }

  /* ---------- ข่าว ---------- */
  const RX = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), GEN = /^(ผู้|นาย|นางสาว|บริษัท|ชื่อ|ยังไม่|โรงพยาบาล|มูลนิธิ)/;
  function nameRx(o) {                                                   // ชื่อต้น / ชื่อเล่น / ฉายา -> regex (ชื่อสั้นกว่า 4 ตัวต้องไม่ติดกับคำไทยอื่น)
    const L = new Set(), add = (s) => { s = String(s || "").trim(); if (s.length >= 2 && !GEN.test(s)) L.add(s); }, part = (n) => { const t = X().strip(String(n).replace(/\([^)]*\)/g, " ")); t.split("/").forEach((x) => { const y = X().strip(x); add(y); if (!o.org) add(y.split(/\s+/)[0]); }); (String(n).match(/\(([^)]+)\)/g) || []).forEach((q) => q.slice(1, -1).split(/[,/]/).forEach((x) => { if (x.length <= 26 && !/ภรรยา|สามี|ยืนยัน/.test(x)) { add(x); add(x.split(/\s+(?=[ก-๙])/)[0]); } })); };
    part(o.nm); if (o.rel) { part(o.rel.s); (o.rel.nw || []).forEach(add); }
    const A = [...L].filter((s) => !/^(น\.ส|นพ)/.test(s)).map((s) => { const b = RX(s).replace(/\\?\s+/g, "\\s*"); return s.replace(/\s/g, "").length < 4 ? `(?:^|[^ก-๙])${b}(?:[^ก-๙]|$)` : b; }); return A.length ? new RegExp(A.join("|"), "i") : null;
  }
  const newsAll = () => ((DB.plan && DB.plan.news) || {}).items || [];
  const newsOf = (o) => { const rx = nameRx(o); return rx ? newsAll().filter((x) => rx.test(`${x.title} ${x.sum || ""}`)).sort((a, b) => String(b.date || b.found).localeCompare(String(a.date || a.found)) || !!b.sum - !!a.sum) : []; };
  function newsH(o, N) {
    const p = o.p >= 0 ? people()[o.p] : null, nt = p && p.note ? String(p.note).split(/\s+—\s+(?=statement)/i) : [], B = (nt[0] || "").split(/ ; /).map((s) => s.trim()).filter(Boolean), st = nt.slice(1).join(" — ");
    const one = (x) => `<div class="p1nw"><button type="button" class="lnk" data-p1u="${E(x.url || "")}" title="เปิดข่าวต้นทาง">${E(x.title)} ${IC("ext", 12)}</button><small>${E(dTh(x.date || x.found))} · ${E(x.outlet || "")}${x.sum ? ` · <button type="button" class="lnk" data-p1nw="${E(x.id)}">อ่านสรุปและประเด็น</button>` : ""}</small>${x.sum ? `<p>${E(x.sum)}</p>` : ""}</div>`;
    return (B.length ? `<ul class="p1ul">${B.map((s) => `<li>${E(s)}</li>`).join("")}</ul>` : "") + (N.length ? N.slice(0, 4).map(one).join("") + (N.length > 4 ? `<details class="p1more"><summary>ข่าวอื่นที่กล่าวถึงอีก ${fmt0(N.length - 4)} ข่าว</summary>${N.slice(4).map(one).join("")}</details>` : "") : B.length ? "" : '<p class="muted">ยังไม่พบข่าวที่กล่าวถึงบุคคลนี้ในกระดานข่าว</p>')
      + (st ? `<details class="p1more"><summary>ผลเทียบกับ statement (บันทึกผู้วิเคราะห์)</summary><p style="white-space:pre-wrap">${E(st.replace(/ \/ /g, "\n· "))}</p></details>` : "");
  }

  /* ---------- งาน / ประเด็น ---------- */
  const tasksOf = (o) => { const rx = nameRx(o), P = (typeof PLD !== "undefined" && PLD && PLD.plan) || (DB.plan && DB.plan.plan); return rx && P ? P.tasks.filter((t) => rx.test(`${t.task} ${t.purpose} ${t.detail} ${t.note}`)) : []; };
  const issOf = (o) => { const rx = nameRx(o); return rx ? ((DB.issues && DB.issues.items) || []).filter((r) => rx.test(`${r.title} ${r.sum || ""}`)) : []; };
  function workH(T, I) {
    const row = (t) => `<button type="button" class="p1wk" data-p1t="${E(t.id)}"><b>${E(t.id)}</b><span>${E(t.task)}<small>${t.due ? `กำหนดส่ง ${dTh(t.due)} · ` : ""}${E(t.status || "")}</small></span></button>`, ir = (r) => `<button type="button" class="p1wk i" data-p1i="${E(r.id)}"><b>${IC("zoom", 15)}</b><span>${E(r.title)}</span></button>`;
    const more = (L, f, n, u) => L.slice(0, n).map(f).join("") + (L.length > n ? `<details class="p1more"><summary>อีก ${fmt0(L.length - n)} ${u}</summary>${L.slice(n).map(f).join("")}</details>` : "");
    return more(T, row, 4, "งาน") + more(I, ir, 3, "ประเด็น") || '<p class="muted">ไม่มีงาน / ประเด็นที่กล่าวถึงบุคคลนี้</p>';
  }

  /* ---------- แผงรายละเอียด ---------- */
  let FC = [], OP = {};                                                  // FC = เส้นเงินของคนที่แสดง · OP = กล่องที่ผู้ใช้เปิดไว้
  function paint(keep) {
    const box = document.getElementById("ppPanel"), wr = document.getElementById("pp1"); if (!box || !wr) return; const o = PPSEL ? find(PPSEL) : null, y = keep ? box.scrollTop : 0;
    wr.classList.toggle("op", !!o); document.body.classList.toggle("pp1on", !!o); if (!o) { box.innerHTML = ""; return mark(); } X().setCur(o);
    const p = o.p >= 0 ? people()[o.p] : null, w = X().wOf(o), AP = appts(o), nx = AP.find((a) => a.d && dDiff(a.d) >= 0), D = docsOf(o), R = recOf(o), F = (FC = flows(o)), N = newsOf(o), T = tasksOf(o), I = issOf(o), RL = X().rel(o), SH = X().sheet(o), wp = p && p.w ? p : o.p2 >= 0 ? people()[o.p2] : null;
    const inn = F.filter((g) => !g.out).reduce((s, g) => s + g.v, 0), out = F.filter((g) => g.out).reduce((s, g) => s + g.v, 0), nd = (D || []).length + R.length;
    const tile = (id, ic, l, v, s, c) => `<button type="button" class="p1tl" data-p1j="${id}" style="--c:${c}">${IC(ic, 16)}<b>${v}</b><small>${l}${s ? ` · ${s}` : ""}</small></button>`;
    const sec = (id, ic, t, n, h, b) => (h ? `<section id="p1-${id}"><h4>${IC(ic, 17)} ${t}${n ? ` <em>${n}</em>` : ""}${b ? `<span class="hx">${b}</span>` : ""}</h4>${h}</section>` : ""), fold = (id, t, n, h, op) => (h ? `<details class="p1fd" data-p1fd="${id}"${(OP[id] ?? op) ? " open" : ""}><summary>${t}${n ? ` <em>${n}</em>` : ""}</summary>${h}</details>` : "");
    const apH = AP.length ? AP.map((a) => `<div class="p1ap${a.d && dDiff(a.d) >= 0 ? " on" : ""}"><div class="dt"><b>${a.d ? dTh(a.d) : E(a.dx || "ไม่ระบุวัน")}</b>${a.t ? ` ${E(a.t)} น.` : ""}${dChip(a.d)}</div><div><b>${E(a.sec || "นัดหมาย")}</b>${a.off && !String(a.sec).includes(a.off) ? ` <span class="muted">${E(a.off)}</span>` : ""}${a.st ? `<div>${E(a.st)}</div>` : ""}${a.note ? `<small class="muted">${E(a.note.length > 170 ? a.note.slice(0, 168) + "…" : a.note)}</small>` : ""}</div></div>`).join("") : '<p class="muted">ยังไม่มีกำหนดนัดหมายในระบบ</p>';
    const stS = X().st(o), prev = ST[ST.length - 1];
    box.innerHTML = `<div class="p1h"><div class="r1">${prev ? `<button type="button" class="p1bk" data-p1back title="กลับไปคนก่อนหน้า">‹ ${E(ppName(prev) || "ก่อนหน้า")}</button>` : `<button type="button" class="p1bk m" data-p1x title="กลับไปที่ผัง">‹ ผัง</button>`}<span class="sp"></span><button type="button" class="p1ic" data-p1ln title="คัดลอกลิงก์มาที่บุคคลนี้">${IC("link", 16)}</button><button type="button" class="p1ic w" data-p1w title="ขยาย / ย่อแผงนี้">${IC("more", 16)}</button><button type="button" class="p1ic" data-p1x title="ปิดแผง">✕</button></div>
      <div class="r2"><span class="av">${p && p.img ? thumbEl(p.img, "pth") : o.rel && o.rel.img ? `<img alt="" src="data:image/jpeg;base64,${o.rel.img}">` : IC(o.acct ? "bank" : o.org ? "build" : "user", 28)}</span><div><h3>${E(o.nm)}</h3>${o.txt ? `<p>${E(o.txt.length > 120 ? o.txt.slice(0, 118) + "…" : o.txt)}</p>` : ""}<div class="pprl">${X().tags(o)} ${stS}</div></div></div>
      <div class="r3">${tile("ap", "cal", "นัดหมาย", nx ? dTh(nx.d).replace(/ \d+$/, "") : AP.length ? "ผ่านแล้ว" : "ไม่มี", nx ? (dDiff(nx.d) ? `อีก ${dDiff(nx.d)} วัน` : "วันนี้") : "", nx && !dDiff(nx.d) ? "#FF8A80" : "#90CAF9")}${tile("dc", "doc", "เอกสาร", D === null ? "…" : fmt0(nd), "", "#FFD403")}${tile("mn", "flow", inn || out ? "เข้า / ออก (บาท)" : "เส้นเงิน", inn || out ? `${fmt0(Math.round(inn))}<br>${fmt0(Math.round(out))}` : "ไม่พบ", "", "#A5D6A7")}${tile("nw", "news", "ข่าว", fmt0(N.length), "", "#CE93D8")}</div></div>
      <div class="p1b">${sec("ap", "cal", "นัดหมาย / การสอบปากคำ", AP.length || "", apH, wp && window.wtOpen ? `<button type="button" class="chip sm" data-ppwt="${people().indexOf(wp)}">${IC("doc", 13)} หน้าคำให้การ</button>` : "")}
      ${sec("dc", "doc", "เอกสารสอบปากคำ", nd || "", docH(o), D && D.length && D[0].task ? `<button type="button" class="chip sm" data-p1t="${E(D[0].task)}">งาน ${E(D[0].task)}</button>` : "")}
      ${sec("mn", "flow", "เส้นเงิน", "", moneyH(o, F))}${sec("nw", "news", "ข้อมูลในข่าว", N.length || "", newsH(o, N), N.length ? `<button type="button" class="chip sm" data-p1nw="">${IC("news", 13)} กระดานข่าว</button>` : "")}
      ${RL ? sec("rl", "users", "ความสัมพันธ์", "", RL) : ""}${sec("wk", "check", "งานและประเด็นที่เกี่ยวข้อง", T.length + I.length || "", workH(T, I))}
      ${fold("sh", "ทะเบียนในชีตแผนงาน", o.sh.map((s) => s.r[0]).join(" · "), SH, false)}${fold("wt", "คำให้การ / ข้อมูลจากแหล่งอื่น", "", wp && typeof witSec === "function" ? witSec(wp) : "", !!(w && (w.s || []).length))}
      <p class="muted p1ft">จับคู่เอกสาร ข่าว และงานจากชื่อ ต้องตรวจทาน · ข้อมูลตามข่าวไม่ใช่ข้อยุติทางคดี · เงินเป็นข้อเท็จจริงจาก statement ที่มี</p></div>`;
    box.scrollTop = y; mark(); if (D === null) wait();
  }
  let WT = 0; function wait() { if (WT) return; let n = 0; WT = setInterval(() => { if (hub() || ++n > 45) { clearInterval(WT); WT = 0; if (document.getElementById("ppPanel")) { paint(true); bar(); } } }, 1000); }
  window.ppRepaint = () => paint(true);

  /* ---------- ผัง : วงเน้นคนที่เลือก + ป้ายวันนัด + จุดมีเอกสาร ---------- */
  function mark(go_) {
    const sv = document.querySelector("#fcBox svg"); if (!sv) return; sv.querySelectorAll(".p1mk").forEach((x) => x.remove()); sv.querySelectorAll("[data-p1f]").forEach((r) => { r.setAttribute("fill", "transparent"); r.removeAttribute("data-p1f"); });
    const NS = "http://www.w3.org/2000/svg", mk = (g, h, back) => { const n = document.createElementNS(NS, "g"); n.setAttribute("class", "p1mk"); n.setAttribute("pointer-events", "none"); n.innerHTML = h; if (back) g.insertBefore(n, g.firstChild); else g.appendChild(n); return n; }, R = X().rows(), DL = docL();
    let sel = null; R.forEach((o) => { if (!o.rel) return; const g = sv.querySelector(`[data-fp="${o.rel.id}"]`), c = g && g.querySelector("circle"); if (!c) return; const x = +c.getAttribute("cx"), y = +c.getAttribute("cy"), r = +c.getAttribute("r");
      if (PPSEL === "r:" + o.rel.id) { sel = g; let bb = null; try { bb = g.getBBox(); } catch (e) { }   // ไฮไลต์คนที่เลือก = พื้นเหลืองอ่อน "หลัง" รูปและข้อความ (ผู้ใช้แจ้ง 12 ธ.ค. 69 ว่าวงไฮไลต์ทับชื่อ)
        const hl = r >= 60 || !bb ? `<circle cx="${x}" cy="${y}" r="${r + 7}" fill="none" stroke="#FFD403" stroke-width="7"/>` : `<rect x="${bb.x - 7}" y="${bb.y - 6}" width="${bb.width + 14}" height="${bb.height + 12}" rx="12" fill="#FFF3B0" stroke="#F5B800" stroke-width="2.2"/>`; mk(g, hl, 1); }
      const a = nextOf(o); if (a) { const n = dDiff(a.d), t = n ? "นัด " + dTh(a.d).replace(/ \d+$/, "") : "นัดวันนี้", w = t.length * 5.6 + 14, py = r >= 60 ? y - r - 9 : y - r - 7; mk(g, `<rect x="${x - w / 2}" y="${py}" width="${w}" height="17" rx="8.5" fill="${n ? "#1565C0" : "#C62828"}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${py + 12}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">${t}</text>`); }
      if (DL && r < 60) { const K = keysO(o); if (DL.some((d) => hitN(o, K, d.n))) mk(g, `<circle cx="${x + r * 0.72}" cy="${y + r * 0.72}" r="8.5" fill="#FFD403" stroke="#00264D" stroke-width="1.4"/><path d="M${x + r * 0.72 - 3},${y + r * 0.72 - 4.5} h4 l2.4,2.4 v6.6 h-6.4 z" fill="#00264D"/>`); }
 });
    if (/^d:/.test(PPSEL)) sv.querySelectorAll("[data-fd]").forEach((g) => { if (g.dataset.fd.split("|")[1] !== PPSEL.slice(2)) return; const r = g.querySelector("rect"); if (r) { r.setAttribute("fill", "#FFF176"); r.setAttribute("data-p1f", "1"); } sel = sel || g; });
    if (sel && go_) { const b = document.getElementById("fcBox"), a = sel.getBoundingClientRect(), q = b.getBoundingClientRect(); b.scrollLeft += a.left + a.width / 2 - q.left - q.width / 2; if (innerWidth > 1000 && (a.top < 80 || a.bottom > innerHeight - 20)) scrollBy({ top: a.top - innerHeight * 0.4, behavior: "smooth" }); }
  }
  window.ppMark = () => on() && mark();

  /* ---------- แถบบนของหน้า : ค้นชื่อ + นัดหมาย ---------- */
  window.ppBar = () => '<div id="p1bar" class="p1bar"></div>';
  function bar() {
    const b = document.getElementById("p1bar"); if (!b) return; const R = X().rows(), A = R.map((o) => [o, nextOf(o)]).filter((x) => x[1]).sort((x, y) => x[1].d.localeCompare(y[1].d)), DL = docL(), nd = DL ? new Set(DL.map((d) => d.n)).size : 0;
    b.innerHTML = `<label class="p1q">${IC("search", 15)}<input id="p1q" list="p1dl" placeholder="ค้นหาบุคคล" autocomplete="off"></label><datalist id="p1dl">${R.filter((o) => !o.acct).map((o) => `<option value="${E(o.nm)}">`).join("")}</datalist><span class="l">${IC("cal", 14)} นัดหมาย</span>${A.length ? A.map(([o, a]) => `<button type="button" class="chip" data-p1="${E(keyOf(o))}" title="${E(a.st || a.sec)}"><b class="${dDiff(a.d) ? "" : "td"}">${dDiff(a.d) ? dTh(a.d).replace(/ \d+$/, "") : "วันนี้"}</b> ${E(short(o))}</button>`).join("") : '<span class="muted">ไม่มีนัดตั้งแต่วันนี้</span>'}${nd ? `<span class="l r"><i></i> มีชุดสอบปากคำ ${fmt0(nd)} คน</span>` : ""}`;
    const q = document.getElementById("p1q"); q.onchange = () => { const v = q.value.trim(); if (v && !ppOpen({ nm: v })) toast("ไม่พบชื่อนี้ในหน้าบุคคล"); else q.value = ""; };
  }
  window.ppAfter = () => { paint(); bar(); if (!docL()) wait(); mark(true); };   // เรียกหลังวาดหน้า บุคคล ทุกครั้ง

  /* ---------- เปิด / ปิด / ลิงก์ ---------- */
  function set(k) { const here = TAB === "acct" && ACS === "ppl" && document.getElementById("pp1"); if (here) { PPSEL = k; VMENU = true; paint(); mark(true); vNav(); } else { PPSEL = k; ACS = "ppl"; go("acct"); } }
  window.ppOpen = (q) => {                                               // q = {rel รหัสในผัง | p ลำดับบุคคล | nm ชื่อ | k คีย์}
    if (!on()) return false; const R = X().rows(); let o = null;
    if (q.k) o = find(q.k); else if (q.rel) o = R.find((x) => x.rel && x.rel.id === q.rel); else if (q.p != null) o = R.find((x) => x.p === q.p || x.p2 === q.p);
    else if (q.nm) { const k = X().nz(String(q.nm).replace(/\([^)]*\)/g, "")); o = R.find((x) => x.nm === q.nm) || R.find((x) => X().nz(String(x.nm).replace(/\([^)]*\)/g, "")) === k) || R.find((x) => !x.acct && hitN(x, keysO(x), q.nm)); }
    if (!o) return false; const k = keyOf(o); if (typeof closeModal === "function" && document.querySelector("#modal:not([hidden])")) closeModal();
    if (PPSEL && PPSEL !== k && document.getElementById("pp1") && TAB === "acct") ST.push(PPSEL); else if (TAB !== "acct") ST.length = 0; OP = {}; set(k); return true;
  };
  window.ppClose = () => { ST.length = 0; set(""); };
  window.ppPop = () => { while (ST.length && ST[ST.length - 1] === PPSEL) ST.pop(); };   // ย้อนกลับด้วยปุ่มของเบราว์เซอร์
  window.ppNews = (id) => { PLDV = "news"; if (typeof PLDNF !== "undefined") PLDNF = "all"; go("plan"); if (!id) return; let n = 0; const t = setInterval(() => { const e = TAB === "plan" && [...document.querySelectorAll(".pldnid")].find((x) => x.textContent.trim() === id), c = e && e.closest(".pldn"); if (c && !c.classList.contains("nhit")) { c.classList.add("nhit"); c.scrollIntoView({ block: "center" }); } if (++n > 28 || TAB !== "plan") clearInterval(t); }, 250); };   // หน้าแผนงานวาดซ้ำเมื่ออ่านชีตสดเสร็จ จึงใส่ไฮไลต์ซ้ำได้ ~7 วินาที
  const task = (id) => { if (typeof PLD !== "undefined" && !PLD && DB.plan) PLD = pldCalc(JSON.parse(JSON.stringify(DB.plan))); pldOpen(id); };
  /* ปุ่มบุคคลที่กล่าวถึงในข้อความ (ใช้ในข่าว / งาน / ประเด็น / รายการโอน) */
  let CH = null; window.ppChips = (txt, l) => { if (!on() || !txt) return ""; const P = people(); if (!CH || CH.P !== P) CH = { P, L: X().rows().filter((o) => !o.acct && (o.rel || o.p >= 0)).map((o) => ({ k: keyOf(o), s: short(o), rx: nameRx(o), r: o.rel ? 0 : 1 })) };
    const H = CH.L.filter((x) => x.rx && x.rx.test(txt)).sort((a, b) => a.r - b.r); return H.length ? `<div class="p1ch">${l === "" ? "" : `<span>${IC("users", 13)} ${l || "บุคคล"}</span>`}${H.map((x) => `<button type="button" class="chip sm" data-p1="${E(x.k)}" title="ดูรายละเอียดบุคคล">${E(x.s)}</button>`).join("")}</div>` : ""; };

  window.ppBtn = (L, acc) => { if (!on() || typeof ptFind !== "function") return ""; const S = new Map(), R = X().rows(); L.forEach((t) => { const d = (String(t).match(/\d[\d-]{8,}\d/g) || [])[0] || acc || "", p = ptFind(String(t).replace(/\s*[A-Z]{2,6}\s[\d-]+.*$/, ""), d); if (!p || p.acct) return; const i = people().indexOf(p), o = R.find((x) => x.p === i || x.p2 === i); if (o) S.set(keyOf(o), short(o)); });
    return S.size ? `<div class="p1ch"><span>${IC("users", 13)} บุคคล</span>${[...S].map(([k, s]) => `<button type="button" class="chip sm" data-p1="${E(k)}" title="ดูรายละเอียดบุคคล">${E(s)}</button>`).join("")}</div>` : ""; };   // ปุ่มบุคคลจากชื่อบัญชี / เลขบัญชี

  document.addEventListener("click", (e) => {
    if (!e.target.closest) return; const q = (a) => e.target.closest(`[${a}]`), stop = () => { e.preventDefault(); e.stopPropagation(); }; let b;
    if ((b = q("data-p1"))) { if (!on()) return; stop(); return ppOpen({ k: b.dataset.p1 }); } if ((b = q("data-p1n"))) { if (!on()) return; stop(); if (!ppOpen({ nm: b.dataset.p1n })) toast("ไม่พบบุคคลนี้ในหน้าบุคคล"); return; }
    if (!e.target.closest("#ppPanel")) return;
    if (q("data-p1x")) { stop(); return ppClose(); } if (q("data-p1back")) { stop(); const k = ST.pop(); return k ? set(k) : ppClose(); }
    if (q("data-p1w")) { stop(); const w = document.getElementById("pp1"); w.classList.toggle("wide"); LS.set("cib_p1w", w.classList.contains("wide") ? "1" : ""); return; }
    if (q("data-p1ln")) { stop(); const u = location.href.split("#")[0] + "#who=" + encodeURIComponent(PPSEL); navigator.clipboard.writeText(u).then(() => toast("คัดลอกลิงก์แล้ว"), () => toast(u)); return; }
    if ((b = q("data-p1j"))) { stop(); const s = document.getElementById("p1-" + b.dataset.p1j), x = document.getElementById("ppPanel"); if (s) x.scrollTo({ top: s.offsetTop - x.querySelector(".p1h").offsetHeight - 6, behavior: "smooth" }); return; }
    if ((b = q("data-p1tx"))) { stop(); const g = FC[+b.dataset.p1tx], n = ppName(PPSEL); return g && famTx(g.out ? `${n} → ${g.l}` : `${g.l} → ${n}`, g.is); }
    if ((b = q("data-p1u"))) { stop(); return b.dataset.p1u ? open_(b.dataset.p1u) : 0; } if ((b = q("data-p1nw"))) { stop(); return ppNews(b.dataset.p1nw); }
    if ((b = q("data-p1t"))) { stop(); return task(b.dataset.p1t); } if ((b = q("data-p1i"))) { stop(); return issOpen(b.dataset.p1i); }
    if ((b = q("data-p1cs"))) { stop(); AKV.cps = new Set([String(b.dataset.p1cs)]); AKV.sel = []; AKV.ex = new Set(); AKV.all = new Set(); AKV.init1 = 1; const a = DB.accounts.findIndex((x) => dg(x.acc) === dg(DB.rel.hub)); if (a >= 0) AKV.ai = a; if (!AKV.tab && typeof avBqH === "function") AKV.tab = "bk"; return go("acts"); }
  }, true);
  document.addEventListener("toggle", (e) => { const d = e.target; if (d.dataset && d.dataset.p1fd) OP[d.dataset.p1fd] = d.open; }, true);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && PPSEL && TAB === "acct" && ACS === "ppl" && !document.querySelector("#modal:not([hidden])") && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) ppClose(); });

  const css = `.pp1{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;align-items:start}.pp1l{min-width:0}.pp1r{display:none}.pp1.op .pp1r{display:block}
@media(min-width:1001px){.pp1.op{grid-template-columns:minmax(0,1fr) 430px}.pp1.op.wide{grid-template-columns:minmax(0,1fr) min(700px,56vw)}.pp1r{position:sticky;top:64px;height:calc(100vh - 78px)}}@media(min-width:1600px){.pp1.op{grid-template-columns:minmax(0,1fr) 500px}}
@media(max-width:1000px){.pp1.op .pp1r{position:fixed;inset:0;z-index:95;border-radius:0!important;border:0!important}body.pp1on[data-tab="acct"]{overflow:hidden}body.pp1on[data-tab="acct"] #bnav,body.pp1on[data-tab="acct"] .ai-fab,body.pp1on[data-tab="acct"] #vback{display:none!important}.p1ic.w{display:none}}
.pp1r{background:var(--card,#fff);border:1px solid var(--line,#dfe5ec);border-radius:14px;overflow:auto;-webkit-overflow-scrolling:touch;box-shadow:0 6px 22px rgba(0,38,77,.10)}.pp1r .ptb{display:none!important}
.p1h{position:sticky;top:0;z-index:3;background:#00264D;color:#fff;padding:8px 12px 10px}.p1h .r1{display:flex;align-items:center;gap:6px;min-height:34px}.p1h .sp{flex:1}.p1bk,.p1ic{border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:8px;font:inherit;font-size:.86rem;font-weight:700;min-height:34px;padding:4px 11px;cursor:pointer}.p1ic{min-width:34px;padding:4px 8px;display:inline-flex;align-items:center;justify-content:center}.p1bk:hover,.p1ic:hover{background:rgba(255,255,255,.24)}@media(min-width:1001px){.p1bk.m{display:none}}
.p1h .r2{display:flex;gap:11px;align-items:center;margin-top:6px}.p1h .av{width:56px;height:56px;border-radius:50%;overflow:hidden;background:#E8EEF5;color:#00264D;flex:none;display:inline-flex;align-items:center;justify-content:center;border:2px solid #FFD403}.p1h .av img{width:100%;height:100%;object-fit:cover}.p1h h3{margin:0;font-size:1.08rem;line-height:1.3;color:#fff}.p1h p{margin:2px 0 4px;font-size:.84rem;line-height:1.4;color:#D6E2EE}.p1h .pprl{gap:4px;align-items:center}.p1h .wrole{border:1px solid rgba(255,255,255,.55)}.p1h .ppst,.p1h .wst{background:#fff!important;border-color:#fff!important}
.p1h .r3{display:grid;grid-template-columns:1fr .8fr 1.25fr .7fr;gap:6px;margin-top:9px}.p1tl{border:0;border-top:3px solid var(--c);background:rgba(255,255,255,.10);color:#fff;border-radius:0 0 8px 8px;font:inherit;padding:5px 4px 6px;cursor:pointer;text-align:center;line-height:1.3;min-width:0}.p1tl:hover{background:rgba(255,255,255,.2)}.p1tl svg{display:none}.p1tl b{display:block;font-size:.86rem;line-height:1.25;white-space:nowrap}.p1tl small{display:block;font-size:.72rem;color:#CFDCE9}
.p1b{padding:4px 14px 76px}.p1b section{padding:12px 0 10px;border-bottom:1px solid var(--line,#e7ecf2)}.p1b h4{margin:0 0 8px;font-size:.98rem;display:flex;align-items:center;gap:7px;color:var(--ink,#00264D)}.p1b h4 em,.p1fd summary em{font-style:normal;font-size:.78rem;font-weight:700;background:color-mix(in srgb,#00264D 9%,transparent);border-radius:9px;padding:0 8px}.p1b h4 .hx{margin-left:auto}.p1b p{margin:4px 0}
.p1ap{display:grid;grid-template-columns:118px minmax(0,1fr);gap:10px;padding:7px 9px;border-radius:9px;margin-bottom:5px;background:color-mix(in srgb,#607D8B 7%,transparent);font-size:.88rem;line-height:1.45}.p1ap.on{background:color-mix(in srgb,#1565C0 10%,transparent);box-shadow:inset 4px 0 0 #1565C0}.p1ap small{display:block;font-size:.78rem}.p1d{display:inline-block;border-radius:8px;padding:0 7px;font-size:.74rem;font-weight:700;color:#fff;background:var(--c)}
.p1doc{display:flex;align-items:center;gap:9px;padding:7px 9px;border:1px solid var(--line,#dfe5ec);border-left:5px solid #1565C0;border-radius:9px;margin-bottom:6px}.p1doc.k1{border-left-color:#E65100}.p1doc.k2{border-left-color:#00796B}.p1doc.k3{border-left-color:#7E57C2}.p1doc .i{flex:none;color:#546E7A}.p1doc .t{flex:1;min-width:0;line-height:1.3}.p1doc .t b{display:block;font-size:.9rem}.p1doc .t small{color:#5f6b7a;font-size:.76rem}.p1doc .b{display:flex;gap:5px;align-items:center;flex:none}.p1doc .b a{text-decoration:none;white-space:nowrap}@media(max-width:480px){.p1doc .i{display:none}.p1doc .b .btn{padding:6px 10px}}
.p1mt{font-size:.84rem;font-weight:700;color:var(--c);margin:8px 0 3px;display:flex;justify-content:space-between}.p1m{display:flex;align-items:stretch;gap:8px;border-bottom:1px dashed var(--line,#e3e8ef);padding:4px 0}.p1m .w{flex:1;min-width:0;font-size:.88rem;line-height:1.35}.p1m .w small{display:block;color:#5f6b7a;font-size:.75rem}.p1m .v{border:0;background:none;color:inherit;font:inherit;text-align:right;cursor:pointer;border-radius:7px;padding:2px 6px;white-space:nowrap;line-height:1.3}.p1m .v:hover{background:color-mix(in srgb,#1565C0 10%,transparent)}.p1m .v b{display:block;font-size:.92rem}.p1m .v small{color:#1565C0;font-size:.75rem}.p1b .lnk{border:0;background:none;padding:0;font:inherit;color:#1565C0;cursor:pointer;text-align:left}.p1b .lnk:hover{text-decoration:underline}.p1bt{margin-top:9px}
.p1ul{margin:2px 0 8px;padding-left:19px;font-size:.88rem;line-height:1.5}.p1nw{padding:6px 0;border-top:1px solid var(--line,#eef1f5);font-size:.88rem;line-height:1.45}.p1nw .lnk{font-weight:700}.p1nw small{display:block;color:#5f6b7a;font-size:.77rem}.p1nw small .lnk{font-weight:600}.p1nw p{font-size:.84rem;margin:3px 0 0}.p1more summary{cursor:pointer;color:#1565C0;font-size:.85rem;font-weight:700;padding:6px 0}.p1more p{font-size:.82rem;line-height:1.5}
.p1wk{display:flex;gap:9px;width:100%;text-align:left;border:1px solid var(--line,#dfe5ec);background:var(--card,#fff);color:inherit;border-radius:9px;font:inherit;font-size:.87rem;line-height:1.4;padding:6px 10px;margin-bottom:5px;cursor:pointer}.p1wk:hover{border-color:#1565C0}.p1wk>b{flex:none;color:#00264D;background:#FFD403;border-radius:7px;padding:0 7px;height:fit-content;font-size:.8rem}.p1wk.i>b{background:color-mix(in srgb,#1565C0 14%,transparent)}.p1wk small{display:block;color:#5f6b7a;font-size:.76rem}
.p1fd{border-bottom:1px solid var(--line,#e7ecf2);padding:4px 0}.p1fd>summary{cursor:pointer;font-weight:700;padding:8px 0;font-size:.94rem}.p1fd .lab{margin-top:8px}.p1ft{font-size:.74rem;margin-top:10px!important}.p1b .pprel{gap:6px}.p1b .pprb{min-width:0;flex:1 1 170px}.p1b .tblwrap{max-height:none}.p1b table{font-size:.83rem}
.p1bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:0 0 8px;font-size:.88rem}.p1bar .l{display:inline-flex;align-items:center;gap:5px;font-weight:700;color:#546E7A}.p1bar .l.r{margin-left:auto;font-weight:400}.p1bar .l.r i{width:11px;height:11px;border-radius:50%;background:#FFD403;border:1.5px solid #00264D}.p1bar .chip b{color:#1565C0}.p1bar .chip b.td{color:#C62828}.p1q{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line,#cfd8dc);border-radius:9px;padding:0 9px;background:var(--card,#fff);min-height:36px}.p1q input{border:0;background:none;font:inherit;color:inherit;outline:0;width:170px;padding:6px 0}
.p1ch{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:6px 0 2px;font-size:.82rem}.p1ch>span{display:inline-flex;align-items:center;gap:4px;color:#5f6b7a;font-weight:700}.p1ch .chip{min-height:26px;padding:1px 10px}#fcBox [data-fp]{cursor:pointer}@media(hover:none){#ptip{pointer-events:auto}}#ptip .p1go{display:block;width:100%;margin-top:8px;border:0;border-radius:8px;background:#00264D;color:#fff;font:inherit;font-weight:700;padding:8px}@media(hover:hover){#ptip .p1go{display:none}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
