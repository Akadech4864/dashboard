/* ---------- โหมดนำเสนอ "สรุปรายปี 3 บัญชีรับบริจาค" (ผู้ใช้สั่ง 28 พ.ย. 69 ; รุ่น 3 ธ.ค. 69 = ผืนสไลด์ 16:9 ตายตัวแบบ PPT) ----------
   เนื้อหา / ลำดับ 12 แผ่น ชุดเดียวกับ build_yearly_deck.js ; ตัวเลข = DB.over.yearly / yearly_acc / yearly_meta (yearly_t1.json)
   ผืนสไลด์ 1333 x 750 px (= 13.33 x 7.5 นิ้วของ PPT ; 1 นิ้ว = 100 px) ย่อ-ขยายทั้งผืนด้วย transform ให้พอดีจอ → สัดส่วน / ขนาดตัวอักษรเหมือน PPT ทุกจอ
   กราฟ Chart.js มีแอนิเมชันตอนเข้าแผ่น + ป้ายตัวเลขบนแท่ง/จุด (ปลั๊กอิน ypLabels ในไฟล์นี้) ; ความคมชัด = devicePixelRatio x อัตราย่อ
   ชื่อบัญชีเต็มตาม statement มาจาก DB.accounts ; ห้ามเขียนชื่อบุคคล/คดี/หน่วยในไฟล์นี้ (ไฟล์สาธารณะ — ชื่อคดีมาจาก DB.case)
   เปิด: ปุ่ม ▶ หัวตารางสรุปรายปีหน้าภาพรวม ; เลื่อน: ลูกศร / Space / PageUp-Down / ปัดจอ / คลิกครึ่งขวา-ซ้าย ; G = รายการสไลด์ ; ปิด: Esc / ✕ */
(() => {
  const SW = 1333, SH = 750;
  const PAL = ["#1A237E", "#1565C0", "#00ACC1"], PALT = ["#1A237E", "#1565C0", "#00838F"], NAVY = "#00264D", YEL = "#FFD403", RED = "#C62828", AMB = "#F9A825", GRY = "#9CA3AF", INK = "#1F2937", MUT = "#6B7280";
  const FONT = '"Sarabun", "Leelawadee UI", Tahoma, sans-serif';
  const TMN = ["", "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const dFull = (iso) => { const [y, m, d] = String(iso || "").slice(0, 10).split("-").map(Number); return y ? `${d} ${TMN[m]} ${y + 543}` : ""; };
  const m2 = (v) => ((v || 0) / 1e6).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const n0 = (v) => Math.round(v || 0).toLocaleString("en-US");
  const b2 = (v) => (v || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const kfmt = (acc) => { const d = String(acc).replace(/\D/g, ""); return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 4)}-${d.slice(4, 9)}-${d.slice(9)}` : String(acc); };
  const RM = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // แถว yearly = [พ.ศ., ช่วง, เข้า, ครั้งเข้า, ออก, ครั้งออก, คงเหลือ]
  const isY = (r) => !!r[0], kOf = (r) => `${r[0]}|${r[1] || ""}`, catOf = (r) => (r[1] && r[0] ? `${r[0]} (${/ก่อน/.test(r[1]) ? "ก่อน" : "หลัง"})` : String(r[0]));
  const totOf = (rows, re) => rows.find((r) => !r[0] && re.test(r[1] || "")) || [0, "", 0, 0, 0, 0, 0];
  let S = null, CHS = [], IDX = 0, x0 = null, SC = 1, hideT = 0;

  function model() {
    const o = DB.over || {}, meta = o.yearly_meta || {}, YA = o.yearly_acc || {};
    const ord = meta.order || [], keys = Object.keys(YA).sort((a, b) => (ord.indexOf(a) < 0 ? 99 : ord.indexOf(a)) - (ord.indexOf(b) < 0 ? 99 : ord.indexOf(b)));
    const accs = keys.map((k, i) => {
      const a = DB.accounts.find((x) => String(x.acc).replace(/\D/g, "") === k) || {};
      return { k, name: a.name || k, bank: a.bank || "KBANK", no: kfmt(a.acc || k), c: PAL[i % 3], ct: PALT[i % 3], rows: YA[k] || [], rng: (meta.range || {})[k] };
    });
    const all = o.yearly || [], yrs = all.filter(isY), KEYS = yrs.map(kOf), CATS = yrs.map(catOf);
    const ser = (rows, f) => { const m = new Map(rows.filter(isY).map((r) => [kOf(r), r])); return KEYS.map((k) => (m.has(k) ? f(m.get(k)) : 0)); };
    const rngAll = (meta.range || {}).all || [DB.lo, DB.hi];
    const nsrc = meta.n_src || {};
    const srcTot = (key, re) => { const r = (nsrc[key] || []).find((x) => !x[0] && re.test(x[1] || "")); return r ? r[2] : null; };
    const srcSer = (key) => { const m = new Map((nsrc[key] || []).filter((x) => x[0]).map((x) => [kOf(x), x[2]])); return KEYS.map((k) => m.get(k) || 0); };
    return { accs, all, yrs, CATS, ser, rngAll, meta, srcTot, srcSer };
  }

  // ---------- ชิ้นส่วนสไลด์ (หน่วย px บนผืน 1333 x 750) ----------
  const head = (t, sub) => `<div class="yp-h"><div class="yp-ht"><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div><img src="logo.jpg" alt="CIB" class="yp-logo"></div>`;
  const accL = (a, cls) => `<div class="yp-acc ${cls || ""}" style="--c:${a.c}"><b style="color:${a.ct}">${esc(a.name)}</b><small>${esc(a.bank)} ${esc(a.no)}</small></div>`;
  const cv = (id) => `<div class="yp-cb"><canvas id="${id}"></canvas></div>`;
  const ink = (v, n) => v;

  // ปลั๊กอินป้ายตัวเลข: dataset.dl = true ; dataset.dlf = ฟังก์ชันจัดรูป ; dataset.dlMin = สัดส่วนต่ำสุดของค่าสูงสุดที่จะแสดง
  const ypLabels = {
    id: "ypLabels",
    afterDatasetsDraw(ch) {
      const g = ch.ctx;
      ch.data.datasets.forEach((ds, di) => {
        if (!ds.dl || !ch.isDatasetVisible(di)) return;
        const meta = ch.getDatasetMeta(di), vals = ds.data.map((v) => +v || 0), mx = Math.max(...vals.map(Math.abs), 0) || 1, f = ds.dlf || ((v) => v.toLocaleString("en-US", { maximumFractionDigits: 2 }));
        g.save(); g.font = `700 ${ds.dlSize || 13}px ${FONT}`; g.textAlign = "center";
        meta.data.forEach((el, j) => {
          const v = vals[j]; if (!v || Math.abs(v) < mx * (ds.dlMin == null ? 0.04 : ds.dlMin)) return;
          if (ds.dlPick === "pl") { let last = vals.length - 1; while (last > 0 && !vals[last]) last--; if (j !== last && v !== mx) return; }
          const p = el.getProps(["x", "y", "base", "startAngle", "endAngle", "innerRadius", "outerRadius"], true);
          let x = p.x, y = p.y;
          if (meta.type === "doughnut" || meta.type === "pie") {
            const a = (p.startAngle + p.endAngle) / 2, r = (p.innerRadius + p.outerRadius) / 2;
            if (p.endAngle - p.startAngle < 0.22) return;
            x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r; g.fillStyle = "#fff"; g.textBaseline = "middle";
          } else if (meta.type === "line") { y -= 12; g.fillStyle = ds.dlColor || ds.borderColor || INK; g.textBaseline = "bottom"; }
          else { y -= 5; g.fillStyle = ds.dlColor || INK; g.textBaseline = "bottom"; }
          g.lineWidth = 4; g.strokeStyle = meta.type === "doughnut" ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.92)"; g.lineJoin = "round";
          const t = f(v, j); g.strokeText(t, x, y); g.fillText(t, x, y);
        });
        g.restore();
      });
    },
  };
  const fM = (v) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2));
  const fN = (v) => (v >= 1e6 ? (v / 1e6).toFixed(2) + " ล." : v >= 1e4 ? Math.round(v / 1e3).toLocaleString("en-US") + "k" : n0(v));
  const CF = (o = {}) => ({
    responsive: true, maintainAspectRatio: false, devicePixelRatio: (window.devicePixelRatio || 1) * Math.max(SC, 0.5),
    animation: RM() ? false : { duration: 900, easing: "easeOutQuart" }, layout: { padding: { top: 10, right: 34 } },
    plugins: {
      legend: { position: "top", labels: { font: { family: FONT, size: 16 }, color: "#374151", boxWidth: 18, boxHeight: 12, padding: 16, usePointStyle: false, sort: (a, b) => a.datasetIndex - b.datasetIndex } },
      title: o.title ? { display: true, text: o.title, font: { family: FONT, size: 19, weight: "700" }, color: INK, padding: { bottom: 6 } } : { display: false },
      tooltip: { titleFont: { family: FONT, size: 15 }, bodyFont: { family: FONT, size: 15 }, padding: 10, callbacks: { label: (c) => ` ${c.dataset.label}: ${typeof c.raw === "number" ? c.raw.toLocaleString("en-US", { maximumFractionDigits: 2 }) : c.raw}` } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { family: FONT, size: 15 }, color: "#4B5563", maxRotation: 45, minRotation: 0, autoSkip: false } },
      y: { beginAtZero: true, grace: "12%", grid: { color: "#E5E7EB" }, border: { display: false }, ticks: { font: { family: FONT, size: 14 }, color: "#4B5563", callback: (v) => v.toLocaleString("en-US") },
        title: { display: !!o.y, text: o.y || "", font: { family: FONT, size: 15 }, color: "#4B5563" } },
    },
  });
  const y2 = (t) => ({ position: "right", beginAtZero: true, grace: "8%", grid: { drawOnChartArea: false }, border: { display: false }, ticks: { font: { family: FONT, size: 14 }, color: "#B7791F", callback: (v) => v.toLocaleString("en-US") }, title: { display: true, text: t, font: { family: FONT, size: 15 }, color: "#B7791F" } });
  const mk = (id, cfg) => { const el = document.getElementById(id); if (!el || !window.Chart) return; cfg.plugins = (cfg.plugins || []).concat(ypLabels); CHS.push(new Chart(el, cfg)); };
  const comboDs = (labels, inn, out, bal, cIn, labIn) => [
    { label: labIn || "เงินเข้า (ล้านบาท)", data: inn, backgroundColor: cIn, borderRadius: 4, order: 2, dl: true, dlf: fM, dlMin: 0.08 },
    { label: "เงินออก (ล้านบาท)", data: out, backgroundColor: RED, borderRadius: 4, order: 2 },
    { type: "line", label: "คงเหลือสิ้นงวด (ล้านบาท)", data: bal, borderColor: AMB, backgroundColor: AMB, borderWidth: 4, pointRadius: 5, pointHoverRadius: 7, tension: 0.2, yAxisID: "y2", order: 1 },
  ];

  function slides() {
    const D = model(), { accs, all, yrs, CATS, ser, rngAll, meta } = D, out = [], add = (t, h, d, cls) => out.push({ t, html: h, draw: d || null, cls: cls || "" });
    const tAll = totOf(all, /ทุก/), bef = totOf(all, /ก่อน/), aft = totOf(all, /หลัง/);
    const tA = (a, re) => totOf(a.rows, re || /ทุก/);
    const main = accs.reduce((p, a) => (tA(a)[2] > tA(p)[2] ? a : p), accs[0]);
    const LAST = dFull(rngAll[1]), FIRST = dFull(rngAll[0]);
    // 1 ชื่อเรื่อง
    add("ชื่อเรื่อง", () => `<div class="yp-title"><img src="logo.jpg" alt="CIB" class="yp-tlogo"><i class="yp-ybar"></i><h1>สรุปเงินเข้า – ออก 3 บัญชีรับบริจาค รายปี</h1>
      <ul>${accs.map((a) => `<li><b>${esc(a.name)}</b> <span>(${esc(a.bank)} ${esc(a.no)})</span></li>`).join("")}</ul>
      <p>ข้อมูลตั้งแต่ ${FIRST} – ${LAST} ; ปี 2565 แยกก่อน / หลังตั้งมูลนิธิ (25 มิ.ย. 2565)</p></div>`, null, "dark");
    // 2 ภาพรวม
    add("ภาพรวม", () => `${head("ภาพรวม: เงินเข้าเกือบหนึ่งพันล้าน แต่ออกไปเกือบหมด")}<div class="yp-b"><div class="yp-cards3">${accs.map((a) => { const t = tA(a), ys = a.rows.filter(isY), ns = D.srcTot(a.k, /ทุก/);
      return `<div class="yp-card">${accL(a)}<div class="yp-l">เงินเข้า</div><div class="yp-big" style="color:${a.ct}">${m2(t[2])} ล้าน</div>
        <div>${n0(t[3])} ครั้ง${ns != null ? ` · ${n0(ns)} บัญชีผู้โอน` : ""}</div><div class="yp-out">เงินออก ${m2(t[4])} ล้าน</div><div class="yp-outn">(${n0(t[5])} ครั้ง)</div>
        <div class="yp-bal">คงเหลือ ${m2(t[6])} ล้าน</div><div class="yp-mut">ข้อมูล พ.ศ. ${ys.length ? `${ys[0][0]} – ${ys[ys.length - 1][0]}` : "-"}</div></div>`; }).join("")}</div>
      <div class="yp-strip">${[["เงินเข้ารวม 3 บัญชี", m2(tAll[2]) + " ล้าน"], ["เงินออกรวม", m2(tAll[4]) + " ล้าน"], ["คงเหลือรวม", m2(tAll[6]) + " ล้าน"], ["จำนวนครั้งเข้า", n0(tAll[3]) + " ครั้ง"]].map(([l, v]) => `<div><small>${l}</small><b>${v}</b></div>`).join("")}</div></div>`);
    // 3 เงินเข้ารายปี
    add("เงินเข้ารายปี", () => { const ys = main.rows.filter(isY), pk = ys.reduce((p, r) => (r[2] > p[2] ? r : p), ys[0] || [0, "", 0]), r2 = accs[2] && accs[2].rng;
      return `${head("เงินเข้ารายปีพุ่งขึ้นหลังตั้งมูลนิธิ")}<div class="yp-b yp-g2">${cv("ypC3")}<div class="yp-side"><b class="yp-st">ข้อสังเกต</b><ul>
        <li>บัญชี <b>${esc(main.name)}</b> รับสูงสุดปี ${catOf(pk)}: <b>${m2(pk[2])} ล้าน</b></li>
        <li>ก่อนตั้งมูลนิธิ (7 ปีเศษ) รับรวมเพียง <b>${m2(bef[2])} ล้าน</b></li><li>หลังตั้งมูลนิธิ (4 ปีเศษ) รับ <b>${m2(aft[2])} ล้าน</b></li>
        ${accs[0] ? `<li>บัญชี <b>${esc(accs[0].name)}</b> เริ่มมีรายการหลังตั้งมูลนิธิ</li>` : ""}${accs[2] && r2 ? `<li>บัญชี <b>${esc(accs[2].name)}</b> มี statement ตั้งแต่ ${dFull(r2[0])}</li>` : ""}</ul></div></div>`; },
      () => mk("ypC3", { type: "line", data: { labels: CATS, datasets: accs.map((a) => ({ label: a.name, data: ser(a.rows, (r) => r[2] / 1e6), borderColor: a.c, backgroundColor: a.c, borderWidth: 4, pointRadius: 5, pointHoverRadius: 7, tension: 0.2, dl: true, dlPick: "pl", dlf: fM, dlMin: 0 })) }, options: CF({ y: "ล้านบาท" }) }));
    // 4 จำนวนครั้ง / บัญชีผู้โอน
    add("จำนวนครั้ง / บัญชีผู้โอน", () => `${head("จำนวนครั้งที่รับโอนและจำนวนบัญชีผู้โอนรายปี")}<div class="yp-b yp-g11 fnp">${cv("ypC4a")}${cv("ypC4b")}</div><div class="yp-fn">จำนวนบัญชีผู้โอน = เลขบัญชีต้นทางไม่ซ้ำ ไม่นับฝากเงินสด / รายการที่ไม่ระบุบัญชี</div>`,
      () => { mk("ypC4a", { type: "line", data: { labels: CATS, datasets: accs.map((a) => ({ label: a.name, data: ser(a.rows, (r) => r[3]), borderColor: a.c, backgroundColor: a.c, borderWidth: 4, pointRadius: 4, tension: 0.2, dl: true, dlPick: "pl", dlf: fN, dlMin: 0, dlSize: 13 })) }, options: CF({ title: "จำนวนครั้งเงินเข้า (ครั้ง)" }) });
        const o = CF({ title: "จำนวนบัญชีผู้โอนไม่ซ้ำ รวม 3 บัญชี (บัญชี)" }); o.plugins.legend.display = false;
        mk("ypC4b", { type: "bar", data: { labels: CATS, datasets: [{ label: "บัญชีผู้โอน", data: D.srcSer("all"), backgroundColor: AMB, borderRadius: 4, dl: true, dlf: fN, dlMin: 0.05, dlSize: 12 }] }, options: o }); });
    // 5 รวม 3 บัญชี เข้า / ออก / คงเหลือ
    add("รวม 3 บัญชี เข้า-ออก-คงเหลือ", () => `${head("รวม 3 บัญชี: เงินเข้าเกือบเท่าเงินออกทุกปี คงเหลือไม่มาก")}<div class="yp-b fnp">${cv("ypC5")}</div><div class="yp-fn">ยอดเข้ารวมนับเงินโอนระหว่าง 3 บัญชีด้วย ${b2(meta.intra)} บาท ; คงเหลือรวม = ผลรวมยอดคงเหลือของบัญชีที่มีรายการแล้ว</div>`,
      () => { const o = CF({ y: "เงินเข้า / ออก (ล้านบาท)" }); o.scales.y2 = y2("คงเหลือ (ล้านบาท)");
        mk("ypC5", { type: "bar", data: { labels: CATS, datasets: comboDs(CATS, yrs.map((r) => r[2] / 1e6), yrs.map((r) => r[4] / 1e6), yrs.map((r) => r[6] / 1e6), PAL[1]) }, options: o }); });
    // 6 ก่อน vs หลัง
    add("ก่อน vs หลังตั้งมูลนิธิ", () => { const dt = (s) => Date.parse(String(s).slice(0, 10) + "T00:00:00Z"), yb = (dt("2022-06-25") - dt(rngAll[0])) / (365.25 * 864e5), ya = (dt(rngAll[1]) - dt("2022-06-25")) / (365.25 * 864e5);
      const avb = bef[2] / yb, ava = aft[2] / ya, card = (t, lab, rng, yrs_, av, col, key) => { const ns = D.srcTot("all", key); return `<div class="yp-card"><b class="yp-ph" style="color:${col}">${lab}</b><div class="yp-mut">${rng}<br>(${yrs_.toFixed(1)} ปี)</div>
        <div class="yp-l">เงินเข้า</div><div class="yp-big" style="color:${col}">${m2(t[2])} ล้าน</div><div>${n0(t[3])} ครั้ง</div>${ns != null ? `<div>${n0(ns)} บัญชีผู้โอน</div>` : ""}<div class="yp-out">เงินออก ${m2(t[4])} ล้าน</div><div class="yp-bal">เฉลี่ยรับปีละ ${m2(av)} ล้าน</div></div>`; };
      return `${head("ก่อน vs หลังตั้งมูลนิธิ: เงินเข้าเพิ่มขึ้นหลายสิบเท่า")}<div class="yp-b yp-g6"><div class="yp-col"><div class="yp-cards2">${card(bef, "ก่อนตั้งมูลนิธิ", `${FIRST} – 24 มิ.ย. 2565`, yb, avb, MUT, /ก่อน/)}${card(aft, "หลังตั้งมูลนิธิ", `25 มิ.ย. 2565 – ${LAST}`, ya, ava, NAVY, /หลัง/)}</div>
        <div class="yp-strip one"><b class="yp-x">${(ava / avb).toFixed(0)} เท่า</b><span>เงินเข้าเฉลี่ยต่อปี หลังตั้งมูลนิธิ เทียบกับก่อนตั้ง</span></div></div>${cv("ypC6")}</div>`; },
      () => mk("ypC6", { type: "bar", data: { labels: ["เงินเข้า", "เงินออก"], datasets: [{ label: "ก่อนตั้งมูลนิธิ", data: [bef[2] / 1e6, bef[4] / 1e6], backgroundColor: GRY, borderRadius: 6, dl: true, dlf: (v) => v.toFixed(2), dlMin: 0, dlSize: 16 }, { label: "หลังตั้งมูลนิธิ", data: [aft[2] / 1e6, aft[4] / 1e6], backgroundColor: NAVY, borderRadius: 6, dl: true, dlf: (v) => v.toFixed(2), dlMin: 0, dlSize: 16 }] }, options: CF({ title: "รวม 3 บัญชี (ล้านบาท)" }) }));
    // 7 สัดส่วนรายบัญชี
    add("สัดส่วนรายบัญชี", () => { const sIn = accs.reduce((s, a) => s + tA(a)[2], 0) || 1, sOut = accs.reduce((s, a) => s + tA(a)[4], 0) || 1;
      return `${head(`บัญชี ${main.name} เป็นช่องทางหลักรับเงินบริจาค`)}<div class="yp-b yp-g7"><div class="yp-dn">${cv("ypC7a")}<div class="yp-dc"><small>เงินเข้ารวม</small><b>${m2(sIn)}</b><small>ล้านบาท</small></div></div>
        <div class="yp-dn">${cv("ypC7b")}<div class="yp-dc"><small>เงินออกรวม</small><b>${m2(sOut)}</b><small>ล้านบาท</small></div></div>
        <div class="yp-side">${accs.map((a) => { const t = tA(a); return `${accL(a, "sm")}<div>เข้า <b>${m2(t[2])} ล้าน</b> (${(t[2] / sIn * 100).toFixed(1)}%)</div><div>ออก <b>${m2(t[4])} ล้าน</b> (${(t[4] / sOut * 100).toFixed(1)}%)</div><div class="yp-gap"></div>`; }).join("")}</div></div>`; },
      () => { const sIn = accs.reduce((s, a) => s + tA(a)[2], 0) || 1, sOut = accs.reduce((s, a) => s + tA(a)[4], 0) || 1;
        [["ypC7a", 2, "สัดส่วนเงินเข้า", sIn], ["ypC7b", 4, "สัดส่วนเงินออก", sOut]].forEach(([id, f, lab, s]) => { const o = CF({ title: lab }); delete o.scales; o.cutout = "58%"; o.layout = { padding: 6 };
          o.plugins.legend = { display: false }; o.plugins.tooltip.callbacks = { label: (c) => ` ${c.label}: ${c.raw.toLocaleString("en-US", { maximumFractionDigits: 2 })} ล้าน` };
          mk(id, { type: "doughnut", data: { labels: accs.map((a) => a.name), datasets: [{ data: accs.map((a) => tA(a)[f] / 1e6), backgroundColor: accs.map((a) => a.c), borderColor: "#fff", borderWidth: 3, dl: true, dlMin: 0, dlSize: 17, dlf: (v) => (v * 1e6 / s * 100).toFixed(1) + "%" }] }, options: o }); }); });
    // 8-10 รายบัญชี
    accs.forEach((a, i) => {
      const id = "ypCa" + i;
      add(`บัญชี ${a.name}`, () => { const ys = a.rows.filter(isY), t = tA(a), pk = ys.reduce((p, r) => (r[2] > p[2] ? r : p), ys[0] || [0, "", 0]), ns = D.srcTot(a.k, /ทุก/);
        const extra = i === 2 && meta.opening_197 ? `<div class="yp-warn">statement เริ่ม ${a.rng ? dFull(a.rng[0]) : ""} ยอดยกมา ${m2(meta.opening_197)} ล้าน (ต้องขอข้อมูลช่วงก่อนหน้า)</div>` : `<div class="yp-mut">ข้อมูล ${a.rng ? `${dFull(a.rng[0])} – ${dFull(a.rng[1])}` : ""}</div>`;
        return `${head(`บัญชี ${a.name}`, `${a.bank} ${a.no} · รายปี`)}<div class="yp-b yp-g2">${cv(id)}<div class="yp-side">${accL(a, "sm")}
          <div class="yp-l">เงินเข้ารวม</div><div class="yp-big" style="color:${a.ct}">${m2(t[2])} ล้าน</div><div>${n0(t[3])} ครั้ง</div>${ns != null ? `<div>${n0(ns)} บัญชีผู้โอน</div>` : ""}
          <div class="yp-out">เงินออก ${m2(t[4])} ล้าน</div><div class="yp-outn">(${n0(t[5])} ครั้ง)</div><div class="yp-bal">คงเหลือ ${m2(t[6])} ล้าน</div><div>รับสูงสุดปี ${catOf(pk)}: ${m2(pk[2])} ล้าน</div>${extra}</div></div>`; },
        () => { const ys = a.rows.filter(isY), o = CF({ y: "เข้า / ออก (ล้านบาท)" }); o.scales.y2 = y2("คงเหลือ (ล้านบาท)");
          mk(id, { type: "bar", data: { labels: ys.map(catOf), datasets: comboDs(null, ys.map((r) => r[2] / 1e6), ys.map((r) => r[4] / 1e6), ys.map((r) => r[6] / 1e6), a.c, "เงินเข้า (ล้านบาท)") }, options: o }); });
    });
    // 11 ตารางรวม
    add("ตารางสรุปรายปี", () => { const tr = (r, cls) => `<tr class="${cls || ""}"><td>${r[0] ? catOf(r) : esc(/ก่อน/.test(r[1]) ? "รวมก่อนตั้งมูลนิธิ" : /หลัง/.test(r[1]) ? "รวมหลังตั้งมูลนิธิ" : "รวมทุกช่วง")}</td><td>${n0(r[3])}</td><td>${b2(r[2])}</td><td>${n0(r[5])}</td><td>${b2(r[4])}</td><td class="${r[2] - r[4] < 0 ? "neg" : ""}">${b2(r[2] - r[4])}</td><td>${b2(r[6])}</td></tr>`;
      return `${head("ตารางสรุปรายปี รวม 3 บัญชี")}<div class="yp-b"><table class="yp-t"><thead><tr><th>ปี (พ.ศ.)</th><th>ครั้งเข้า</th><th>ยอดเงินเข้า</th><th>ครั้งออก</th><th>ยอดเงินออก</th><th>สุทธิ (เข้า-ออก)</th><th>คงเหลือสิ้นงวด</th></tr></thead>
        <tbody>${yrs.map((r) => tr(r, r[1] ? "p65" : "")).join("")}${tr(tAll, "tot")}${tr(bef, "sub")}${tr(aft, "sub")}</tbody></table></div><div class="yp-fn">หน่วย: บาท ; แถวสีส้ม = ปี 2565 แยกก่อน / หลังตั้งมูลนิธิ</div>`; });
    // 12 หมายเหตุข้อมูล
    add("ข้อควรทราบ", () => `${head("ข้อควรทราบเกี่ยวกับข้อมูล")}<div class="yp-b"><ol class="yp-notes">
      <li><i>1</i><div><b>แบ่งช่วงที่ 25 มิ.ย. 2565</b><span>ตัดตามเส้นเงิน (ข่าวระบุจดทะเบียน 30 มี.ค. 2565 / ราชกิจจาฯ 2 มิ.ย. 2565) ; ปี 2565 จึงแสดง 2 แถว</span></div></li>
      <li><i>2</i><div><b>ยอดรวม 3 บัญชีนับเงินโอนระหว่างกัน</b><span>รวมอยู่ในยอดเข้า ${m2(meta.intra)} ล้านบาท ถ้าต้องการเฉพาะเงินจากภายนอกให้หักออก</span></div></li>
      ${accs[2] ? `<li class="w"><i>3</i><div><b>บัญชี ${esc(accs[2].name)} ข้อมูลยังไม่ครบ</b><span>statement เริ่ม ${accs[2].rng ? dFull(accs[2].rng[0]) : ""} มียอดยกมา ${m2(meta.opening_197)} ล้านบาท ต้องขอ statement ช่วงก่อนหน้า</span></div></li>` : ""}
      <li><i>${accs[2] ? 4 : 3}</i><div><b>จำนวนบัญชีผู้โอน</b><span>นับเลขบัญชีต้นทางไม่ซ้ำ ไม่นับฝากเงินสดและรายการที่ไม่ระบุบัญชี</span></div></li></ol></div>`);
    return out;
  }

  // ---------- การแสดงผล ----------
  function fit() {
    const st = document.getElementById("ypStage"); if (!st) return;
    const W = innerWidth, H = innerHeight; SC = Math.min(W / SW, H / SH);
    st.style.transform = `translate(${(W - SW * SC) / 2}px, ${(H - SH * SC) / 2}px) scale(${SC})`;
  }
  function foot() {
    const cs = esc(DB.case || "");
    return `<div class="yp-foot"><span>${cs ? cs + "  |  " : ""}ข้อมูลจาก statement 3 บัญชีรับบริจาค</span><span>${IDX + 1}</span></div>`;
  }
  function show(i, dir) {
    CHS.forEach((c) => c.destroy()); CHS = [];
    const prev = IDX; IDX = Math.max(0, Math.min(S.length - 1, i));
    const host = document.getElementById("ypStage"); if (!host) return;
    const sl = S[IDX];
    host.innerHTML = `<div class="yp-slide ${sl.cls} ${RM() ? "" : IDX >= prev ? "in-r" : "in-l"}">${sl.html()}${foot()}</div><i class="yp-prog" style="width:${((IDX + 1) / S.length) * 100}%"></i>`;
    if (sl.draw) sl.draw();
    const g = document.getElementById("ypGrid"); if (g) g.remove();
  }
  function grid() {
    const o = document.getElementById("yrp"); if (!o) return;
    let g = document.getElementById("ypGrid"); if (g) { g.remove(); return; }
    g = document.createElement("div"); g.id = "ypGrid";
    g.innerHTML = `<div class="yp-gw"><div class="yp-gh"><b>รายการสไลด์</b><button data-ypg="x" aria-label="ปิดรายการสไลด์">${IC("x", 18)}</button></div><div class="yp-gl">${S.map((s, i) => `<button data-ypg="${i}" class="${i === IDX ? "on" : ""}"><i>${i + 1}</i><span>${esc(s.t)}</span></button>`).join("")}</div></div>`;
    o.appendChild(g);
    g.addEventListener("click", (e) => { e.stopPropagation(); const b = e.target.closest("[data-ypg]"); if (!b) { if (e.target === g) g.remove(); return; } if (b.dataset.ypg === "x") g.remove(); else show(+b.dataset.ypg); });
  }
  function wake() {
    const o = document.getElementById("yrp"); if (!o) return;
    o.classList.add("ui"); clearTimeout(hideT); hideT = setTimeout(() => o.classList.remove("ui"), 2600);
  }
  function close() {
    CHS.forEach((c) => c.destroy()); CHS = [];
    const o = document.getElementById("yrp"); if (o) o.remove();
    document.removeEventListener("keydown", key, true); removeEventListener("resize", onRs); document.body.classList.remove("yp-on");
    try { document.fullscreenElement && document.exitFullscreen(); } catch (e) { }
  }
  let rsT = 0;
  function onRs() { fit(); clearTimeout(rsT); rsT = setTimeout(() => { const s0 = SC; if (CHS.length) show(IDX); SC = s0; }, 250); }
  function key(e) {
    if (!document.getElementById("yrp")) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (document.getElementById("ypGrid")) document.getElementById("ypGrid").remove(); else close(); }
    else if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); show(IDX + 1); }
    else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); show(IDX - 1); }
    else if (e.key === "Home") { e.preventDefault(); show(0); } else if (e.key === "End") { e.preventDefault(); show(S.length - 1); }
    else if (e.key === "g" || e.key === "G") { e.preventDefault(); grid(); }
    else if (e.key === "f" || e.key === "F") { e.preventDefault(); try { document.fullscreenElement ? document.exitFullscreen() : document.getElementById("yrp").requestFullscreen(); } catch (er) { } }
  }
  window.yrPresent = function (start) {
    if (!DB || !DB.over || !(DB.over.yearly || []).length) return;
    S = slides();
    const o = document.createElement("div"); o.id = "yrp"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "นำเสนอสรุปรายปี 3 บัญชีรับบริจาค");
    o.innerHTML = `<div id="ypStage"></div><div class="yp-nav"><button data-yp="g" aria-label="รายการสไลด์" title="รายการสไลด์ (G)">${IC("list", 20)}</button><button data-yp="-1" aria-label="ก่อนหน้า" title="ก่อนหน้า (←)">${IC("back", 22)}</button><button data-yp="1" aria-label="ถัดไป" title="ถัดไป (→)">${IC("next", 22)}</button><button data-yp="x" aria-label="ปิดโหมดนำเสนอ" title="ปิด (Esc)">${IC("x", 20)}</button></div>`;
    document.body.appendChild(o); document.body.classList.add("yp-on");
    o.addEventListener("click", (e) => {
      const b = e.target.closest("[data-yp]");
      if (b) { e.stopPropagation(); if (b.dataset.yp === "x") close(); else if (b.dataset.yp === "g") grid(); else show(IDX + +b.dataset.yp); return; }
      if (e.target.closest("canvas, table, #ypGrid")) return;                 // คลิกบนกราฟ = ดูค่า (tooltip) ไม่เปลี่ยนแผ่น
      show(IDX + (e.clientX > innerWidth * 0.35 ? 1 : -1));
    });
    o.addEventListener("mousemove", wake);
    o.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; wake(); }, { passive: true });
    o.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) show(IDX + (dx < 0 ? 1 : -1)); });
    document.addEventListener("keydown", key, true); addEventListener("resize", onRs);
    try { o.requestFullscreen && o.requestFullscreen().catch(() => { }); } catch (e) { }
    document.addEventListener("fullscreenchange", function fc() { setTimeout(fit, 60); if (!document.fullscreenElement && !document.getElementById("yrp")) document.removeEventListener("fullscreenchange", fc); });
    fit(); show(start || 0); wake();
  };
})();
