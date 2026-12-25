/* ระบบแจ้งเตือน (ผู้ใช้สั่ง 29 พ.ย. 69 ; ปรับ 2 ธ.ค. 69 "กดเข้าไปแล้วยังไม่รู้ว่าจุดไหนอัปเดต ต้องไล่หาเอง")
   (1) ข้อมูลอัปเดตที่เครื่องนี้ยังไม่ได้เปิดดู = DB.feed (เทียบ build ต่อ build ; webapp/feed.py) + แถวที่เปลี่ยนในชีตหลัง build (ดึงสดตอนเปิดเว็บ / ทุก 5 นาที / กลับมาที่แท็บ)
   (2) บัญชีที่ได้แล้วแต่ยังไม่อยู่ในระบบวิเคราะห์ = สถานะ "ได้แล้ว" ในแท็บคุมบัญชี + ไฟล์ในโฟลเดอร์ดิบที่ยังไม่ประมวลผล (DB.rawp) — ค้างจนกว่าจะนำเข้า กดอ่านแล้วไม่หาย
   กดรายการ = ไปหน้าที่อยู่ + กรองให้เหลือแถวนั้น + ไฮไลต์กรอบเหลือง + การ์ดลอย (#nspot) บอกว่าอยู่หน้าไหน เปลี่ยนอะไร เดิม → ใหม่ + ปุ่มรายการถัดไป
   รายการ "ปรับกลุ่มบัญชี" = เปิดรายละเอียดในแผงแจ้งเตือน: แต่ละบัญชีอยู่กลุ่มใด อยู่ในตารางบัญชี (ขอข้อมูล) หรือเป็นคู่โอนใน statement + ปุ่มไปตารางบัญชี / ดูรายการโอน / ขอข้อมูล
   จำว่าเปิดดูแล้วเป็นรหัสแฮชในเครื่อง (cib_ntf) ไม่เก็บเนื้อหา ; ห้ามใส่ชื่อบุคคลในไฟล์นี้ (deploy_site.sh) */
(() => {
  const KEYC = { prog: [1, 2], sum: [0], frz: [2, 3], land: [2, 4], ins: [1], slak: [1], acc: [1], sus: [1], wit: [1, 2], vic: [1], anu: [0], co: [0], ppl: [1], chart: [1], ssum: [1], sacc: [2], bwit: [4, 2] };   // ตรงกับ feed.py
  const NEED = { prog: [2, 1], sum: [0], frz: [2, 3], land: [2, 4], ins: [1], slak: [1], acc: [1], sus: [1], wit: [1, 2], vic: [1], anu: [0], co: [0], ppl: [1], chart: [1], ssum: [1], sacc: [2, 3], bwit: [4, 5] };   // ค่าที่ใช้ค้นหาแถวในหน้า (เรียงตามความเฉพาะ)
  const TAB_L = { prog: ["สิ่งที่ดำเนินการ", "work", "list"], sum: ["รวมทรัพย์สิน", "asset", "coin"], frz: ["อายัดบัญชี", "acct", "lock"], land: ["ที่ดิน", "asset", "home"], ins: ["ประกัน", "asset", "shield"], slak: ["สลาก", "asset", "coin"],
    acc: ["คุมบัญชี", "acct", "bank"], sus: ["หมายเรียกผู้ต้องหา", "work", "users"], wit: ["หมายเรียกพยาน", "work", "users"], vic: ["หมายเรียกผู้เสียหาย", "acct", "users"], anu: ["หมายเรียกอนุโมทนาบัตร", "work", "doc"], co: ["นิติบุคคล", "work", "doc"],
    ppl: ["บุคคล", "acct", "user"], chart: ["ข้อมูลทำผัง", "acct", "user"], stm: ["statement ในระบบ", "acct", "flow"], grp: ["ปรับกลุ่มบัญชี", "acct", "users"], tform: ["แบบพิมพ์คำให้การ", "iss", "doc"],
    ssum: ["สรุปผู้ต้องหา-บัญชี (ชีตบัญชีผู้ต้องหา)", "acct", "users"], sacc: ["บัญชีผู้ต้องหา (ชีตบัญชีผู้ต้องหา)", "acct", "bank"], bwit: ["แบ่งสายสอบพยานธนาคาร", "wit", "users"], src: ["ลิงก์และแหล่งข้อมูล", "db", "link"] };
  const PG = { work: "งานและความคืบหน้า", asset: "ทรัพย์สิน", acct: "บัญชี/บุคคล", ana: "วิเคราะห์", iss: "ประเด็นนำสืบ", wit: "คำให้การ", db: "ฐานข้อมูล" };
  const ACCT = new Set(["acc", "frz", "stm", "sacc", "ssum"]);
  const KIND = { add: ["เพิ่ม", "g"], chg: ["แก้ไข", "y"], del: ["ลบออก", "r"], err: ["ผิดพลาด", "r"], build: ["อัปเดตเว็บ", "g"] };
  const BELL = '<svg class="ic" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/></svg>';
  let SEEN = new Set(), BASE = null, LIVE = [], TIMER = 0, LAST = 0, ERR = "", SIG = "", ROWS = new Map(), DET = null;
  const norm = (r) => r.map((x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim());
  const rkey = (t, r) => (KEYC[t] || [0]).filter((i) => i < r.length).map((i) => r[i]).join("|");
  const rsig = (r) => (r.length && /^\d*$/.test(r[0]) ? r.slice(1) : r).join("\x1f");
  const rid = (...p) => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(p.join("\x1e"))) h = Math.imul(h ^ b, 0x01000193) >>> 0; return h.toString(16).padStart(8, "0"); };
  const isRow = (t, r) => r.filter(Boolean).length >= 2 && rkey(t, r).replace(/^\|+|\|+$/g, "") !== "" && !["ลำดับ", "ข้อ", "ลำดับที่"].includes(r[0]);
  function diffRows(t, old, now) {
    const O = old.map(norm).filter((r) => isRow(t, r)), N = now.map(norm).filter((r) => isRow(t, r)), so = new Set(O.map(rsig)), sn = new Set(N.map(rsig)), gone = new Map(), out = [];
    O.forEach((r) => { if (!sn.has(rsig(r))) { const k = rkey(t, r); gone.set(k, [...(gone.get(k) || []), r]); } });
    N.forEach((r) => { if (so.has(rsig(r))) return; const k = rkey(t, r), g = gone.get(k); out.push(g && g.length ? ["chg", k, g.shift(), r] : ["add", k, null, r]); });
    gone.forEach((L, k) => L.forEach((r) => out.push(["del", k, r, null])));
    return out;
  }
  const load = () => { const s = LS.get("cib_ntf"); SEEN = new Set((s && s.seen) || []); };
  const save = () => { const keep = new Set([...(DB.feed || []), ...LIVE, ...(window.srcLive || [])].map((x) => x.id)); LS.set("cib_ntf", { seen: [...SEEN].filter((i) => keep.has(i)).slice(-2000) }); };
  /* เนื้อความ 1 รายการ: แถวชีต = ค่าที่เปลี่ยน เดิม → ใหม่ ; อื่น ๆ ใช้ t / s จาก build */
  function text(x) {
    if (x.t != null) return [x.t, x.s || ""];
    const r = x.b || x.a || [], head = (KEYC[x.tab] || [0]).map((i) => r[i]).filter(Boolean).join(" · "), NAME = { acc: 2, frz: 3, ins: 2, land: 4, prog: 3 }[x.tab], nm = NAME && r[NAME] && !head.includes(r[NAME]) ? r[NAME] : "";
    const sub = x.kind === "chg" && x.a && x.b ? chgs(x).map(([o, n]) => `${o || "(ว่าง)"} → ${n || "(ว่าง)"}`).join(" ; ")
      : r.filter((v, i) => i && v && !head.includes(v) && v !== nm).join(" · ");
    return [[nm, head].filter(Boolean).join(" · "), sub];
  }
  const chgs = (x) => (x.a && x.b ? x.b.map((v, i) => (i && v !== (x.a[i] || "") ? [x.a[i] || "", v || ""] : null)).filter(Boolean) : []);
  /* วันเวลาทุกรายการ (ผู้ใช้สั่ง 6 ธ.ค. 69 "แจ้งวันเวลาการเปลี่ยนแปลง หรือเพิ่มเข้ามาด้วยทุกรายการ ทุกประเภท") : d = เวลาที่ระบบพบ ; at = เวลาที่แก้ในต้นทาง (แบบพิมพ์คำให้การ) */
  const hm = (v) => (String(v || "").length > 10 ? ` ${String(v).slice(11, 16)} น.` : "");
  const when = (x) => (x.live ? "พบในชีตเมื่อเปิดหน้านี้ (สด)" : x.tab === "tform" ? `${x.at ? `แก้ในโปรแกรมต้นทาง ${dTh(x.at)}${hm(x.at)} · ` : ""}ตรวจพบ ${dTh(x.d)}${hm(x.d)}` : x.d ? `พบเมื่อ ${dTh(x.d)}${hm(x.d)}` : "");
  const loc = (x) => { const T = TAB_L[x.tab] || [x.tab, "home"]; return x.tab === "tform" ? "ประเด็นนำสืบ › แนวการสอบปากคำ (ปุ่ม ร่างคำให้การ)" : x.tab === "grp" ? "บัญชี/บุคคล › กลุ่มบัญชี" : ACCT.has(x.tab) ? "บัญชี/บุคคล › ตารางบัญชี (ขอข้อมูล)" : `${PG[T[1]] || ""} › ${T[0]}`; };
  const needles = (x) => { if (x.tab === "stm") return [x.key]; if (x.tab === "src") return [String(x.t || "").replace(/ มีการเปลี่ยนแปลง$/, "").replace(/^ตรวจไม่ได้: /, "")].filter(Boolean); const r = x.b || x.a || []; return (NEED[x.tab] || [0]).map((i) => r[i]).filter((v) => v && v.trim().length >= 3); };
  const unread = () => { const seen = new Set(), out = []; [...LIVE, ...(window.srcLive || []), ...(DB.feed || [])].forEach((x) => { if (!SEEN.has(x.id) && !seen.has(x.id)) { seen.add(x.id); out.push(x); } }); return out; };
  function pending() {
    const m = new Map();
    try { accRows().rows.forEach((r) => { if (r.st === "ได้แล้ว รอนำเข้า") m.set(dg(r.acc), { acc: r.acc, name: r.name, bank: r.bank, g: r.g, k: r.k, ref: r.sheet ? r.sheet.ref : "", src: "sheet" }); }); } catch (e) { }
    (DB.rawp || []).forEach((r) => { const k = dg(r.acc), e = m.get(k); if (e) e.src = "both"; else m.set(k, { acc: r.acc, name: r.name, bank: r.bank, g: null, k: "", ref: "", src: "raw", f: r.f }); });
    return [...m.values()];
  }
  const upj = () => { try { return window.stmupNote ? stmupNote() : []; } catch (e) { return []; } };   // งานนำเข้า statement จากตัวช่วยบนเครื่องวิเคราะห์ (stmup.js)
  const mdue = () => { try { return window.meetDue ? meetDue() : []; } catch (e) { return []; } };   // คำสั่งการจากที่ประชุมที่ใกล้ / เกินกำหนด (meet.js)
  const ink = () => { try { return window.intakeNote ? intakeNote() : []; } catch (e) { return []; } };   // ไฟล์ใหม่จากภายนอกที่เครื่องนี้ยังไม่เปิดดู (intake.js)
  const num99 = (n) => (n > 99 ? "99+" : String(n));
  const gc = (g) => (g != null && DB.groups[g] ? DB.groups[g] : ["oth", "ไม่ทราบกลุ่ม", "#757575"]);
  const gnm = (g) => gc(g)[1].split(" (")[0];
  /* เว็บ per : อัปเดตเรื่องเดียวกัน (แท็บ + ชนิด) ในวันเดียวกัน = 1 เรื่อง (ผู้ใช้เลือกข้อ B3 20 ธ.ค. 69 : statement ใหม่แจ้งทีละบัญชีจนเลขบนกระดิ่งไม่มีความหมาย) */
  const PERG = () => typeof perOn === "function" && perOn(), gkey = (x) => (x.live ? "สด" : String(x.d || "").slice(0, 10)) + "|" + x.tab + "|" + x.kind;
  const nGrp = (U) => (PERG() ? new Set(U.map(gkey)).size : U.length);
  function badge() {
    const U = unread(), P = pending(), MD = mdue(), UJ = upj(), IK = ink(), n = nGrp(U) + P.length + MD.length + UJ.length + IK.length, b = document.getElementById("ntfBtn");
    if (!b) return;
    b.innerHTML = BELL + (n ? `<span class="nb">${num99(n)}</span>` : ""); b.title = n ? `แจ้งเตือน ${n} รายการ: อัปเดตยังไม่เปิดดู ${nGrp(U)} · ได้บัญชีแล้วยังไม่นำเข้า ${P.length}${MD.length ? ` · คำสั่งการใกล้/เกินกำหนด ${MD.length}` : ""}${IK.length ? ` · ไฟล์ใหม่จากภายนอก ${IK.length}` : ""}` : "ไม่มีรายการแจ้งเตือน"; b.setAttribute("aria-label", b.title);
    const by = {}; U.forEach((x) => { const t = (TAB_L[x.tab] || [])[1]; if (t) by[t] = (by[t] || 0) + 1; }); if (P.length) by.acct = (by.acct || 0) + P.length; if (MD.length) by.meet = MD.length; if (IK.length) by.intk = IK.length;
    document.querySelectorAll("#tabs button[data-t], #bnav button[data-t]").forEach((x) => { let s = x.querySelector(".nb"); const c = by[x.dataset.t] || 0; if (!c) { if (s) s.remove(); return; } if (!s) { s = document.createElement("span"); s.className = "nb"; x.appendChild(s); } s.textContent = num99(c); });
    const base = document.title.replace(/^\(\d+\+?\) /, ""); document.title = (n ? `(${num99(n)}) ` : "") + base;
    try { if (navigator.setAppBadge) n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (e) { }
    const sig = U.map((x) => x.id).join() + "|" + P.map((x) => x.acc).join() + "|" + MD.map((x) => x.id + x.days).join() + "|" + UJ.map((x) => x.id + x.st + x.s).join() + "|" + IK.map((x) => x.id + x.st).join(), el = document.getElementById("ntf"); if (sig !== SIG) { SIG = sig; if (el && !el.hidden && !DET) draw(); }
  }
  function draw() {
    DET = null;
    const U = unread(), P = pending(), MD = mdue(), UJ = upj(), IK = ink(), el = document.getElementById("ntf");
    ROWS = new Map(U.map((x) => [x.id, x]));
    const day = new Map(); U.forEach((x) => { const d = x.live ? "วันนี้ (สด)" : dTh(x.d); day.set(d, [...(day.get(d) || []), x]); });
    el.querySelector(".sheet-hd b").textContent = `แจ้งเตือน ${nGrp(U) + P.length + MD.length + UJ.length + IK.length} รายการ`;
    const one = (x) => { const [t, s] = text(x), T = TAB_L[x.tab] || [x.tab, "home", "doc"], K = KIND[x.kind] || ["", ""]; return `<button class="nrow" data-nid="${x.id}">${IC(T[2], 18)}<span class="nt"><b>${esc(t)}</b><small>${esc(s)}</small><span class="nloc">${IC("route", 12)} ${esc(loc(x))}</span><span class="nloc">${IC("cal", 12)} ${esc(when(x))}</span></span><span class="nk"><span class="badge ${K[1]}">${K[0]}</span>${IC("next", 16)}</span></button>`; };
    const grp = (L) => { if (!PERG()) return L.map(one).join(""); const M = new Map(); L.forEach((x) => { const k = gkey(x); M.set(k, [...(M.get(k) || []), x]); });
      return [...M.values()].map((A) => { if (A.length < 3) return A.map(one).join(""); const x = A[0], T = TAB_L[x.tab] || [x.tab, "home", "doc"], K = KIND[x.kind] || ["", ""], nm = new Map(); A.forEach((y) => { const t = String(text(y)[0] || "").split(" · ")[0]; nm.set(t, (nm.get(t) || 0) + 1); });
        const who = [...nm].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, c]) => `${t}${c > 1 ? ` (${c})` : ""}`).join(" · ") + (nm.size > 3 ? ` · อีก ${nm.size - 3}` : "");
        return `<details class="ngrp"><summary class="nrow">${IC(T[2], 18)}<span class="nt"><b>${esc(T[0])} · ${K[0]} ${A.length} รายการ</b><small>${esc(who)}</small><span class="nloc">กดเพื่อดูทีละรายการ</span></span><span class="nk"><span class="badge ${K[1]}">${A.length}</span></span></summary>${A.map(one).join("")}</details>`; }).join(""); };
    el.querySelector(".sheet-body").innerHTML =
      (IK.length ? `<div class="nsec"><b>${IC("upload", 18)} ไฟล์ใหม่จากภายนอก</b><span class="nb">${IK.length}</span>${infoI("ไฟล์ / ลิงก์ที่ผู้ร่วมงานส่งผ่านหน้า รับ-ส่งไฟล์ ที่เครื่องนี้ยังไม่เปิดดู · กดรายการ = เปิดรายละเอียดการส่ง · เปิดหน้า รับ-ส่งไฟล์ = นับว่าดูแล้ว")}</div><div class="nlist">${IK.map((k) => `<button class="nrow" data-nintk="${esc(k.id)}">${IC("upload", 18)}<span class="nt"><b>${esc(k.t)}</b><small>${esc(k.s)}</small><span class="nloc">${IC("route", 12)} ฐานข้อมูล › รับ-ส่งไฟล์</span></span><span class="nk"><span class="badge y">${esc(k.st)}</span>${IC("next", 16)}</span></button>`).join("")}</div>` : "") +
      (UJ.length ? `<div class="nsec"><b>${IC("upload", 18)} งานนำเข้า statement</b><span class="nb">${UJ.length}</span>${infoI("งานอัปโหลด statement ที่ตัวช่วยบนเครื่องนี้กำลังทำ รอเลือก หยุด หรือเพิ่งเสร็จ · กดรายการ = เปิดหน้าต่างงาน")}</div><div class="nlist">${UJ.map((j) => `<button class="nrow" data-nup="${esc(j.id)}">${IC("upload", 18)}<span class="nt"><b>${esc(j.t)}</b><small>${esc(j.s)}</small></span><span class="nk"><span class="badge ${j.cls}">${j.st === "done" ? "เสร็จ" : j.st === "run" ? "กำลังทำ" : "ต้องดู"}</span>${IC("next", 16)}</span></button>`).join("")}</div>` : "") +
      `<div class="nsec"><b>${IC("warn", 18)} ได้บัญชีแล้ว ยังไม่ได้นำเข้า</b><span class="nb ${P.length ? "" : "z"}">${P.length}</span>${infoI("บัญชีที่แท็บคุมบัญชีระบุว่าได้แล้ว หรือมีไฟล์ในโฟลเดอร์คดีแล้ว แต่ยังไม่ได้ประมวลผลเข้าระบบวิเคราะห์ ตัวเลขจะลดเมื่อนำเข้าแล้วเท่านั้น ; กดรายการ = ไปที่แถวในตารางบัญชี")}</div>` +
      (P.length ? `<div class="nlist">${P.map((p) => { const g = gc(p.g); return `<button class="nrow" data-nacc="${esc(p.acc)}"><span class="gbar" style="background:${g[2]}"></span><span class="nt"><b>${esc(p.name || "ไม่ทราบชื่อบัญชี")}</b><small>${esc(p.bank)} ${esc(fa(p.acc))}${p.ref ? " · หนังสือ " + esc(p.ref) : ""}</small><span class="nloc">${IC("route", 12)} ${p.src === "raw" && !p.k ? "ไฟล์ในโฟลเดอร์คดี (ยังไม่มีแถวในตารางบัญชี)" : "บัญชี/บุคคล › ตารางบัญชี · " + esc(gnm(p.g))}</span></span><span class="badge ${p.src === "sheet" ? "y" : "r"}">${p.src === "sheet" ? "ได้แล้ว รอไฟล์เข้าเครื่อง" : "มีไฟล์แล้ว ยังไม่ประมวลผล"}</span></button>`; }).join("")}</div>` : `<p class="muted">ไม่มีบัญชีค้างนำเข้า</p>`) +
      (MD.length ? `<div class="nsec"><b>${IC("users", 18)} คำสั่งการใกล้ / เกินกำหนด</b><span class="nb">${MD.length}</span>${infoI("คำสั่งการจากที่ประชุมที่ยังไม่เสร็จและเกินกำหนดส่ง หรือเหลือไม่เกิน 3 วัน · หายจากรายการเมื่อเปลี่ยนสถานะเป็น ตอบได้แล้ว / เสร็จสิ้น")}</div><div class="nlist">${MD.map((d) => `<button class="nrow" data-nmeet="${esc(d.id)}"><span class="gbar" style="background:${d.over ? smc("red", "#B3261E") : smc("yel", "#E0A800")}"></span><span class="nt"><b>${esc(d.code)} ${esc(d.text.length > 90 ? d.text.slice(0, 89) + "…" : d.text)}</b><small>${d.own ? esc(d.own) + " · " : ""}กำหนดส่ง ${d.dueBE}</small><span class="nloc">${IC("route", 12)} ประชุม / คำสั่งการ</span></span><span class="nk"><span class="badge ${d.over ? "r" : "y"}">${d.over ? `เกิน ${-d.days} วัน` : d.days === 0 ? "วันนี้" : `อีก ${d.days} วัน`}</span>${IC("next", 16)}</span></button>`).join("")}</div>` : "") +
      `<div class="nsec"><b>${IC("sync", 18)} อัปเดตที่ยังไม่ได้เปิดดู</b><span class="nb ${U.length ? "" : "z"}">${nGrp(U)}</span>${U.length ? ibx("check", "ทำเครื่องหมายว่าอ่านแล้วทั้งหมด", 'data-nall="1"') : ""}</div>` +
      (U.length ? [...day].map(([d, L]) => `<div class="nday">${esc(d)}</div><div class="nlist">${grp(L)}</div>`).join("") : `<p class="muted">เปิดดูครบแล้ว</p>`) +
      (ERR ? `<p class="muted">${IC("warn", 14)} ${esc(ERR)}</p>` : "");
  }
  /* รายการปรับกลุ่มบัญชี: บัญชีที่ย้ายกลุ่ม (feed.py เก็บ accs ; รุ่นเก่ามีแค่ข้อความ s) */
  function grpAccs(x) {
    if (x.accs) return x.accs;
    const s = (x.s || "").replace(/^[\d,]+ บัญชี: /, "").replace(/ …$/, "");
    return s ? s.split(" / ").map((e) => { const i = e.lastIndexOf(" "); return i < 0 ? [e, ""] : [e.slice(i + 1), e.slice(0, i)]; }) : [];
  }
  const accRow = (acc) => { const d = dg(acc); if (!d || /x/i.test(acc)) return null; try { return accRows().rows.find((r) => dg(r.acc) === d || r.k === d) || null; } catch (e) { return null; } };
  function detail(x) {
    DET = x;
    const el = document.getElementById("ntf"), [t, s] = text(x), L = grpAccs(x), PD = new Map(((DB.formal && DB.formal.pending) || []).map((p, i) => [dg(String(p.acc).split(" ")[1] || ""), i + 1]));
    const items = L.map(([acc, name]) => {
      const c = DB.cps.find((q) => q[0] === acc) || (!/x/i.test(acc) && dg(acc) ? DB.cps.find((q) => dg(q[0]) === dg(acc)) : null), ar = accRow(acc), g = ar ? ar.g : c ? c[3] : null, col = gc(g)[2], bank = (ar && ar.bank) || (c && c[2]) || "";
      const pd = !/x/i.test(acc) && PD.get(dg(acc)), where = (ar ? `อยู่ในตารางบัญชี (ขอข้อมูล) · สถานะ ${esc(ar.st)}` : "คู่โอนใน statement · ยังไม่อยู่ในตารางขอข้อมูล") + (pd ? ` · อยู่ในบัญชีที่ควรขอ statement ลำดับ ${pd}` : "");
      return `<div class="ngi"><span class="gbar" style="background:${col}"></span><span class="nt"><b>${esc(name || (c && c[1]) || "ไม่ทราบชื่อบัญชี")}</b><small>${esc(bank)} ${esc(fa(acc))}</small>
        <span class="ngw">${gTag(col, "กลุ่มปัจจุบัน: " + gnm(g))}</span><span class="nloc">${IC("route", 12)} ${where}</span>
        <span class="nga">${pd && !ar ? `<button class="chip" data-nstm="${esc(acc)}">${IC("bank", 13)} ไปที่แถวในตารางบัญชี</button>` : ""}${ar ? `<button class="chip" data-ngacc="${esc(acc)}">${IC("bank", 13)} ไปที่แถวในตารางบัญชี</button>` : /x/i.test(acc) ? "" : `<button class="chip" data-nadd="${esc(acc)}" data-nnm="${esc(name || (c && c[1]) || "")}" data-nbk="${esc(bank)}">${IC("doc", 13)} เพิ่มเข้าแท็บคุมบัญชี (ขอข้อมูล)</button>`}<button class="chip" data-nana="${esc(acc)}">${IC("flow", 13)} ดูรายการโอน</button></span></span></div>`;
    }).join("");
    el.querySelector(".sheet-hd b").textContent = "รายละเอียดการปรับกลุ่มบัญชี";
    el.querySelector(".sheet-body").innerHTML = `<button class="chip" data-nback="1">${IC("back", 14)} กลับไปรายการแจ้งเตือน</button>
      <div class="ndh"><span class="badge y">ปรับกลุ่ม</span><b>${esc(t)}</b><small>${esc(L.length + " บัญชี")} · ${x.d ? esc(dTh(x.d)) : "วันนี้"}</small></div>
      <p class="muted">ตัวจัดกลุ่มกลางย้ายบัญชีด้านล่างไปกลุ่มใหม่ ทุกหน้า (ชาร์ต i2 · ตารางบัญชี · หน้าวิเคราะห์ · สรุปทางการ) ใช้กลุ่มเดียวกัน</p>
      <div class="nlist">${items || '<p class="muted" style="padding:10px">ไม่มีรายชื่อบัญชีในรายการนี้</p>'}</div>`;
  }
  /* หาแถว/การ์ดในหน้าที่มีค่าที่ค้นหา แล้วไฮไลต์ */
  function hilite(nd) {
    const m = document.getElementById("main"); if (!m || !nd.length) return null;
    document.body.classList.add("nspot-on");                             // เผื่อพื้นที่ล่างให้เลื่อนแถวขึ้นพ้นการ์ดลอย
    const nn = nd.map((v) => { const t = String(v).replace(/\s+/g, " ").trim(); return { d: /^[\d\s\-xX]+$/.test(t) && dg(t).length >= 6 ? dg(t) : "", t: t.toLowerCase() }; });
    let best = null, bl = 1e9;
    m.querySelectorAll("tr, .acard, .pcard, .prof, .gcard, li, .tl4c, .xtc, .card").forEach((el) => {
      const s = el.textContent.replace(/\s+/g, " ").toLowerCase(), s2 = s.replace(/[\s\-]/g, "");
      if (nn.some((n) => (n.d ? s2.includes(n.d) : s.includes(n.t))) && s.length < bl) { best = el; bl = s.length; }
    });
    if (!best) return null;
    m.querySelectorAll(".nhit").forEach((e) => e.classList.remove("nhit"));
    best.classList.add("nhit"); best.scrollIntoView({ block: "start" }); clearTimeout(best._nh); best._nh = setTimeout(() => best.classList.remove("nhit"), 8000);
    return best;
  }
  const after = (fn) => setTimeout(() => requestAnimationFrame(fn), 160);
  function clearFlt(flt) {
    if (flt === "acct") AXF = { g: "", st: "", fz: "", q: "", sort: "" };
    else if (flt === "asset") { ASF.q = ""; ASF.cats = new Set(); ASF.st = new Set(); ASF.own = new Set(); ASF.cf = {}; }
    else if (flt === "work") { const S = xtS("work"); S.q = ""; S.f = {}; S.cf = {}; WF.q = ""; }
    else if (flt === "ppl") PPQ = "";
    render();
  }
  /* ไปที่บัญชีในตารางบัญชี (กรองให้เหลือบัญชีนั้น) */
  function toAcc(acc) {
    const r = accRow(acc); ACS = "tbl"; AXF = { g: "", st: "", fz: "", q: r ? r.acc : "", sort: "" }; go("acct");
    return r;
  }
  function goItem(x) {
    const T = TAB_L[x.tab] || [x.tab, "home", "doc"], pg = T[1]; let nd = needles(x), flt = "", ar = null;
    if (x.tab === "grp") return detail(x);
    close();
    if (x.tab === "tform") { if (typeof ISV !== "undefined") ISV = "qk"; go("iss"); after(() => spot(x, null, "", null)); return; }
    if (ACCT.has(x.tab)) { const a = nd.find((v) => dg(v).length >= 6) || ""; ar = a ? toAcc(a) : null; flt = ar ? "acct" : ""; if (!ar) go("acct"); nd = a ? [a] : nd; }
    else if (pg === "asset") { ASF.q = nd[0] || ""; ASF.cats = new Set(); ASF.st = new Set(); ASF.own = new Set(); ASF.cf = {}; flt = ASF.q ? "asset" : ""; go("asset"); }
    else if (pg === "work") { const S = xtS("work"); S.q = nd[0] || ""; S.f = {}; S.cf = {}; WF.q = S.q; flt = S.q ? "work" : ""; if (typeof WKV !== "undefined") WKV = "all"; go("work"); }
    else if (x.tab === "ppl" || x.tab === "chart") { ACS = "ppl"; PPQ = nd[0] || ""; flt = PPQ ? "ppl" : ""; go("acct"); }
    else if (x.tab === "src") { if (typeof DBV !== "undefined") DBV = "src"; go("db"); }
    else go(pg);
    after(() => {
      let hit = hilite(nd);
      if (!hit && flt) { clearFlt(flt); flt = ""; hit = hilite(nd); }
      spot(x, hit, flt, ar);
    });
  }
  function goAcc(p) {
    close(); const r = toAcc(p.acc);
    after(() => { const hit = r ? hilite([p.acc]) : null; spot({ id: "", tab: "acc", kind: "pend", t: p.name || "ไม่ทราบชื่อบัญชี", s: `${p.bank} ${fa(p.acc)}`, p }, hit, r ? "acct" : "", r); });
  }
  /* การ์ดลอยบอกจุดที่อัปเดต */
  function spot(x, hit, flt, ar) {
    let el = document.getElementById("nspot"); if (!el) { el = document.createElement("div"); el.id = "nspot"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    const [t, s] = text(x), K = x.kind === "pend" ? ["ได้บัญชีแล้ว ยังไม่นำเข้า", "r"] : KIND[x.kind] || ["", ""], C = x.kind === "chg" ? chgs(x) : [];
    const rest = unread().filter((u) => u.id !== x.id), nx = rest[0];
    const st = x.tab === "tform" ? `${IC(x.kind === "err" ? "warn" : "check", 14)} ${esc(when(x))}${x.cs ? " · " + esc(x.cs) : ""}${x.kind === "err" ? "" : " — ร่างคำให้การที่สร้างจากนี้ไปใช้แบบพิมพ์รุ่นนี้"}` :
      hit && x.kind === "del" ? `${IC("check", 14)} แถวนี้ถูกลบออกจากชีตแล้ว แต่บัญชียังแสดงในตาราง (มี statement ในระบบ / อยู่แท็บอื่น) — ไฮไลต์ให้แล้ว` : hit ? `${IC("check", 14)} ไฮไลต์ให้แล้ว (กรอบเหลือง)${flt ? " · กรองให้เหลือรายการนี้" : ""}` :
      x.kind === "del" ? `${IC("warn", 14)} แถวนี้ถูกลบออกจากชีตแล้ว จึงไม่มีในหน้า (ค่าเดิมด้านบน)` :
      x.kind === "pend" && !ar ? `${IC("warn", 14)} มีไฟล์ในโฟลเดอร์คดีแล้ว แต่ยังไม่มีแถวในตารางบัญชี / แท็บคุมบัญชี (ไฟล์ด้านบน) — ต้องประมวลผลเข้าระบบ` : `${IC("warn", 14)} ไม่พบแถวนี้ในหน้า`;
    const body = x.kind === "pend" && x.p && x.p.f && x.p.f.length ? `<p class="nss">${esc(s)}</p><ul class="nsc">${x.p.f.map((q) => `<li>${IC("doc", 12)} ${esc(q)}</li>`).join("")}</ul>` : x.kind === "chg" && C.length && x.tab !== "tform" ? `<ul class="nsc">${C.map(([o, n]) => `<li><s>${esc(o || "(ว่าง)")}</s> → <b>${esc(n || "(ว่าง)")}</b></li>`).join("")}</ul>` : s ? `<p class="nss${x.kind === "del" ? " del" : ""}">${esc(s)}</p>` : "";
    el.innerHTML = `<div class="nsh"><span class="badge ${K[1]}">${K[0]}</span><span class="nloc">${IC("route", 13)} ${esc(x.loc || (x.kind === "pend" ? "บัญชี/บุคคล › ตารางบัญชี (ขอข้อมูล)" : loc(x)))}</span><button class="ib" data-nsx="1" aria-label="ปิด">✕</button></div>
      <b class="nsT">${esc(t)}</b>${body}<div class="nst">${st}</div>
      <div class="nsa">${hit ? `<button class="chip" data-nsgo="1">${IC("route", 13)} ไปที่แถว</button>` : ""}${ar ? `<button class="chip" data-nsd="${esc(ar.k)}">${IC("bank", 13)} รายละเอียดบัญชี</button>` : ""}${x.kind === "pend" && !ar && !x.p.k ? `<button class="chip" data-nsadd="1">${IC("doc", 13)} เพิ่มเข้าแท็บคุมบัญชี</button>` : ""}${flt ? `<button class="chip" data-nsc="${flt}">${IC("list", 13)} ดูทั้งหน้า</button>` : ""}${nx ? `<button class="chip on" data-nsn="${nx.id}">ถัดไป (${rest.length}) ${IC("next", 13)}</button>` : ""}</div>`;
    el._tab = TAB; el.hidden = false; document.body.classList.add("nspot-on"); el.classList.remove("in"); void el.offsetWidth; el.classList.add("in");
    el.onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.nsx) { el.hidden = true; document.body.classList.remove("nspot-on"); return; }
      if (b.dataset.nsgo && hit && hit.isConnected) { hit.classList.add("nhit"); hit.scrollIntoView({ block: "start" }); return; }
      if (b.dataset.nsd) return accDetail(b.dataset.nsd);
      if (b.dataset.nsadd) return teamAdd({ acc: x.p.acc, name: x.p.name, bank: x.p.bank });
      if (b.dataset.nsc) { clearFlt(b.dataset.nsc); after(() => { const h = hilite(x.kind === "pend" ? [x.p.acc] : ACCT.has(x.tab) && ar ? [ar.acc] : needles(x)); spot(x, h, "", ar); }); return; }
      if (b.dataset.nsn) { const n = unread().find((u) => u.id === b.dataset.nsn); if (!n) return; mark([n.id]); if (n.tab === "grp") { el.hidden = true; document.body.classList.remove("nspot-on"); open(); detail(n); } else goItem(n); }
    };
  }
  function mark(ids) { ids.forEach((i) => SEEN.add(i)); save(); SIG = ""; badge(); }
  function open() {
    const el = document.getElementById("ntf"); if (el.hidden) { draw(); el.hidden = false; requestAnimationFrame(() => el.classList.add("open")); }
    el.onclick = (e) => {
      if (e.target === el || e.target.closest("[data-close]")) return close();
      if (e.target.closest("[data-nall]")) { mark([...ROWS.keys()]); draw(); return; }
      if (e.target.closest("[data-nback]")) return draw();
      const ga = e.target.closest("[data-ngacc]"); if (ga) { const acc = ga.dataset.ngacc, x = DET; close(); const r = toAcc(acc); after(() => { const h = hilite([r ? r.acc : acc]); spot(Object.assign({}, x, { t: (r && r.name) || x.t, s: `${x.t} · ${r ? r.bank + " " + fa(r.acc) : fa(acc)}`, loc: "บัญชี/บุคคล › ตารางบัญชี (ขอข้อมูล)" }), h, r ? "acct" : "", r); }); return; }
      const ns = e.target.closest("[data-nstm]"); if (ns) { const acc = ns.dataset.nstm, x = DET; close(); AXF = { g: "", st: "", fz: "", nd: "", q: "", sort: "" }; go("stmreq"); after(() => { const h = hilite([acc]); spot(Object.assign({}, x, { s: `${x.t} · ${fa(acc)}`, loc: "บัญชี/บุคคล › ตารางบัญชี" }), h, "", accRow(acc)); }); return; }
      if (e.target.closest("[data-nup]")) { close(); if (window.stmupOpen) stmupOpen(null); return; }
      const ik = e.target.closest("[data-nintk]"); if (ik) { close(); if (window.intakeOpen) intakeOpen(ik.dataset.nintk); return; }
      const nm = e.target.closest("[data-nmeet]"); if (nm) { close(); if (window.meetFocus) meetFocus(nm.dataset.nmeet); return; }
      const na = e.target.closest("[data-nana]"); if (na) { close(); resetF(); F.q = na.dataset.nana; return go("ana"); }
      const nd = e.target.closest("[data-nadd]"); if (nd) { teamAdd({ acc: nd.dataset.nadd, name: nd.dataset.nnm, bank: nd.dataset.nbk }); return; }
      const a = e.target.closest("[data-nacc]"); if (a) { const p = pending().find((q) => q.acc === a.dataset.nacc); if (p) goAcc(p); return; }
      const r = e.target.closest("[data-nid]"); if (!r) return;
      const x = ROWS.get(r.dataset.nid); mark([r.dataset.nid]); if (x) goItem(x);
    };
  }
  function close() { const el = document.getElementById("ntf"); if (!el) return; el.classList.remove("open"); DET = null; setTimeout(() => (el.hidden = true), 200); }
  function liveDiff() {
    LIVE = []; if (!BASE) return;
    for (const [t, v] of Object.entries(TEAM().tabs)) { const b = BASE[t]; if (!b || b === v.rows) continue; diffRows(t, b, v.rows).forEach(([kind, key, a, c]) => LIVE.push({ id: rid(t, kind, key, rsig(c || a)), tab: t, kind, key, a, b: c, live: 1 })); }
  }
  async function poll() {
    if (Date.now() - LAST < 240000 || !TEAM().id) return; LAST = Date.now();
    try { await teamLive(); ERR = ""; } catch (e) { ERR = "ดึงชีตล่าสุดไม่ได้ ตัวเลขอาจไม่ล่าสุด"; }
    liveDiff(); badge();
  }
  window.ntfStart = () => {
    load(); BASE = Object.fromEntries(Object.entries(TEAM().tabs || {}).map(([k, v]) => [k, v.rows]));
    const pb = document.getElementById("prefBtn"); if (!document.getElementById("ntfBtn")) { const b = document.createElement("button"); b.id = "ntfBtn"; b.className = "ib"; b.type = "button"; b.onclick = open; pb.before(b); }
    if (!document.getElementById("ntf")) { const d = document.createElement("div"); d.id = "ntf"; d.className = "sheet"; d.hidden = true; d.innerHTML = '<div class="sheet-box"><div class="sheet-hd"><b></b><button class="ib" data-close="1" aria-label="ปิด">✕</button></div><div class="sheet-body"></div></div>'; document.body.appendChild(d); }
    document.addEventListener("keydown", (e) => { const d = document.getElementById("ntf"); if (e.key === "Escape" && d && !d.hidden) close(); });
    if (!window._ntfR) { window._ntfR = render; render = function () { window._ntfR.apply(this, arguments); const s = document.getElementById("nspot"); if (s && !s.hidden && s._tab !== TAB) { s.hidden = true; document.body.classList.remove("nspot-on"); } }; }   // การ์ดลอยหายเมื่อไปหน้าอื่น
    badge(); clearInterval(TIMER); TIMER = setInterval(() => { if (document.visibilityState === "visible") poll(); }, 300000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") poll(); });
    setTimeout(poll, 1500);
  };
  window.ntfBadge = () => { if (BASE) { liveDiff(); badge(); } };         // เรียกหลังกดปุ่ม "อัปเดต" ดึงชีตเอง
  window.ntfTest = { rid, rsig, rkey, diffRows, norm, unread, pending, goItem, detail, hilite, grpAccs };
})();
