/* ข้อมูลจาก Google Sheet ของคดีในโปรไฟล์บุคคล / หน้าต่างบัญชี (เว็บ per) : อ่านสดจากชีตตอนเปิดดู เก็บในหน่วยความจำของหน้าเท่านั้น
   ไม่เก็บลงไฟล์เว็บ / ไฟล์ข้อมูล / ที่เก็บของเบราว์เซอร์ และไม่อยู่ในไฟล์ส่งออก ; เลข 13 หลักและแถวของเด็กไม่แสดง */
(() => {
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ON = () => typeof perOn === "function" && perOn() && DB.plan && DB.plan.sheet && DB.plan.sheet.id && Array.isArray(DB.plan.tabs) && typeof pldCsv === "function";
  const TB = /ประวัติบุคคล|ข้อมูลบุคคล|พยานที่เกี่ยวข้อง|^ผู้บริจาค|^คุมบัญชี$/, IDN = /เลขบัตร|ประจำตัว|13\s*หลัก|IMEI/, PV = /^อายุ|วันเกิด|โทร|มือถือ|ที่อยู่(?!ธนาคาร)|สถานะผู้อาศัย|ทะเบียนรถ/, SKIP = /^(ลำดับ|รูป|ภาพ|ลิงก์ภาพ.*|ที่มาของภาพ|สถานะภาพ)$/, CH = /^\s*(ด\.\s*[ชญ]\.|เด็กชาย|เด็กหญิง)/;
  const dg = (s) => String(s || "").replace(/\D/g, "").replace(/^0+/, ""), nz = (s) => String(s || "").replace(/\([^)]*\)/g, "").replace(/^\s*(นางสาว|น\.\s*ส\.|นาย|นาง|บจก\.?|บริษัท|หจก\.?|MR\.?|MS\.?)\s*/i, "").replace(/จำกัด|[\s.\-]/g, "").toLowerCase();
  const clean = (s) => String(s || "").replace(/(?<!\d)\d[ -]?\d{4}[ -]?\d{5}[ -]?\d{2}[ -]?\d(?!\d)/g, "(เลข 13 หลัก ไม่แสดง)");
  let ST = 0, AT = 0, ROWS = [], ERR = 0, HIDE = false; const WAIT = new Set();
  function parse(t, R) { let H = null; const out = []; R.forEach((r, i) => { const n = r.filter(Boolean).length; if (n >= 4 && r.some((c) => /^(ชื่อ|รหัส)/.test(c)) && r.some((c) => /^(ลำดับ|บัญชี|เลข)/.test(c))) { H = r.map((c) => c.replace(/\s*\n\s*/g, " ")); return; } if (!H || n < 3) return;
    const nm = H.map((h, j) => (/^ชื่อ(?!เรียก|ธนาคาร)/.test(h) ? r[j] : "")).filter(Boolean); if (!nm.length || nm.some((x) => CH.test(x))) return;
    const ac = H.flatMap((h, j) => (/เลขบัญชี|เลขที่บัญชี|บัญชีที่เกี่ยวข้อง/.test(h) ? String(r[j] || "").split(/[\n,;]+/).map((x) => dg((x.match(/[\d][\d -]{7,}\d/) || [""])[0])) : [])).filter((x) => x.length >= 7); out.push({ t: t.name, gid: t.gid, row: i + 1, H, r, nm, ac }); }); return out; }
  async function load() {
    if (ST === 1 || (ST === 2 && Date.now() - AT < 600000)) return; ST = 1;
    const T = DB.plan.tabs.filter((t) => TB.test(t.name)), id = DB.plan.sheet.id;
    const L = await Promise.all(T.map(async (t) => { try { const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${t.gid}`, { credentials: "omit", cache: "no-store" }); if (!r.ok) throw 0; return parse(t, pldCsv(await r.text())); } catch (e) { return null; } }));
    ERR = L.filter((x) => !x).length; const od = (x) => (/แถว 2/.test(x.t) ? 0 : /ทำผัง/.test(x.t) ? 1 : /ประวัติ/.test(x.t) ? 2 : /^คุมบัญชี/.test(x.t) ? 9 : 5); ROWS = L.filter(Boolean).flat().sort((x, y) => od(x) - od(y) || x.row - y.row); ST = ERR === T.length ? 3 : 2; AT = Date.now(); WAIT.forEach((f) => { try { f(); } catch (e) { } }); WAIT.clear();
  }
  const find = (names, accs, hit) => { const N = names.map(nz).filter((x) => x.length >= 4), A = new Set(accs.map(dg).filter((x) => x.length >= 7)); return ROWS.filter((x) => x.ac.some((a) => A.has(a)) || x.nm.some((n) => String(n).split(/\n/).some((z) => { const k = nz(z.replace(/^\s*กรรมการ(ผู้จัดการ)?\s*/, "")); return k.length >= 4 && N.includes(k); }) || (hit && hit(n)))); };
  const VAL = (h, v) => { const t = E(clean(v)).replace(/\n/g, "<br>"); return /^https?:\/\/\S+$/.test(v) ? `<a href="${E(v)}" target="_blank" rel="noopener">เปิดลิงก์</a>` : t; };
  /* o = {names:[..], accs:[เลข..], hit?} ; again = เรียกเมื่ออ่านชีตเสร็จ -> HTML ("" = ไม่มีข้อมูล) */
  window.shInfo = (o, again) => {
    if (!ON()) return ""; if (ST !== 2 || Date.now() - AT >= 600000) { if (again) WAIT.add(again); load(); if (ST !== 2 && !ROWS.length) return ST === 3 ? '<p class="muted">อ่าน Google Sheet ไม่ได้ในขณะนี้</p>' : '<p class="muted">กำลังอ่าน Google Sheet…</p>'; }
    const L = find(o.names || [], o.accs || [], o.hit); if (!L.length) return '<p class="muted">ไม่พบบุคคล / บัญชีนี้ในแท็บข้อมูลบุคคลของชีต</p>';
    const P = new Map(); let id = 0, pn = 0;                              // ข้อมูลส่วนบุคคล : รวมจากทุกแท็บไว้บนสุด
    const T = L.map((x) => { const K = x.H.map((h, j) => [h, String(x.r[j] || "").trim()]).filter(([h, v]) => h && v && v !== "-" && !SKIP.test(h)); K.filter(([h]) => IDN.test(h)).forEach(() => id++);
      K.filter(([h]) => !IDN.test(h) && PV.test(h)).forEach(([h, v]) => { const m = P.get(h) || P.set(h, []).get(h); if (!m.includes(v)) { m.push(v); pn++; } });
      const B = K.filter(([h]) => !IDN.test(h) && !PV.test(h)); return `<details class="shtb"${L.length < 3 || L[0] === x ? " open" : ""}><summary>${E(x.t)} <small>แถว ${x.row}</small></summary><table class="kv shkv" data-noxbar="1">${B.map(([h, v]) => `<tr><th>${E(h)}</th><td>${VAL(h, v)}</td></tr>`).join("")}</table></details>`; });
    const pv = pn ? `<div class="shpv"><div class="hd"><b>ข้อมูลส่วนบุคคล</b><button type="button" class="chip sm" data-shhide="1">${HIDE ? "แสดง" : "ซ่อน"}</button></div>${HIDE ? '<p class="muted">ซ่อนไว้ กด แสดง เพื่อดู</p>' : `<table class="kv shkv" data-noxbar="1">${[...P].map(([h, v]) => `<tr><th>${E(h)}</th><td>${v.map((z) => VAL(h, z)).join("<hr>")}</td></tr>`).join("")}</table>`}</div>` : '<p class="muted">ชีตยังไม่มีอายุ เบอร์โทร ที่อยู่ ของรายนี้</p>';
    return `<div class="shinf">${pv}${T.join("")}<p class="muted shft">อ่านสดจาก Google Sheet · เลขบัตรประชาชนไม่แสดงบนเว็บ${id ? " (มีในชีต)" : ""} · <a href="https://docs.google.com/spreadsheets/d/${E(DB.plan.sheet.id)}/edit#gid=${L[0].gid}" target="_blank" rel="noopener">เปิดชีต</a></p></div>`;
  };
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-shhide]"); if (!b) return; e.preventDefault(); e.stopPropagation(); HIDE = !HIDE; if (window.ppRepaint && b.closest("#ppPanel")) ppRepaint(); if (window.shAccPaint) shAccPaint(); }, true);
  /* หน้าต่างบัญชี */
  let CUR = null; window.shAccPaint = () => { const d = document.getElementById("shAcc"); if (d && CUR) d.innerHTML = shInfo(CUR, shAccPaint); };
  window.shAcc = (acc, name) => { if (!ON()) return ""; CUR = { names: [name], accs: [acc] }; setTimeout(shAccPaint, 0); return `<div class="lab">ข้อมูลจาก Google Sheet</div><div id="shAcc"></div>`; };
})();
