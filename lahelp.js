/* คู่มือภาพของแท็บ วิเคราะห์ (ผู้ใช้สั่ง 7 ธ.ค. 69 "อธิบายเป็นภาพประกอบ สร้างคำอธิบายไว้แถบข้างขวา หรือเอาเม้าจี้แล้วขึ้นภาพตัวอย่างการใช้งาน")
   (1) ชี้เมาส์ที่ปุ่มในริบบอน วิเคราะห์ / แถบการเลือก / หน้าต่างเลือกบัญชี = ภาพตัวอย่าง + คำอธิบายสั้น (เฉพาะจอที่มีเมาส์ ; ปิดได้ในแถบคู่มือ)
   (2) ปุ่ม คู่มือภาพ (data-lh) = แถบคู่มือด้านขวา : อยากรู้อะไร → กดปุ่มไหน + การ์ดภาพทุกคำสั่ง + ปุ่มลองใช้
   ไฟล์นี้ไม่มีชื่อบุคคล / คดี (ภาพใช้ บัญชี A / B สมมติ) ; ถ้าโหลดไม่ได้ หน้าเดิมทำงานตามปกติ (linkan.js เรียกแบบกันพัง) */
(function () {
  "use strict";
  const C = { s: "#1565C0", f: "#E65100", n: "#90A4AE", t: "#263238", m: "#607D8B" };
  const E_ = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let SEQ = 0;
  /* ตัววาดแผนผังเล็ก : N = [[x, y, ป้าย, ชนิด]] ชนิด s เลือก / f พบ / n อื่น / g จาง ; L = [[จาก, ถึง, ชนิด, ป้าย, โค้ง]] ชนิด a ลูกศร / h ลูกศรส้ม / u เส้น / hu เส้นส้ม / d เส้นประ */
  function D(N, L, extra = "", h = 118) {
    const id = "lhm" + ++SEQ, R = 15;
    const mk = (k, col) => `<marker id="${id}${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${col}"/></marker>`;
    const ed = L.map(([a, b, k, lab, bend]) => {
      const A = N[a], B = N[b]; let x1 = A[0], y1 = A[1], x2 = B[0], y2 = B[1];
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      x1 += ux * R; y1 += uy * R; x2 -= ux * (R + 2); y2 -= uy * (R + 2);
      const hot = /h/.test(k), col = hot ? C.f : k === "g" ? "#CFD8DC" : C.m, arr = /a|h/.test(k) && k !== "hu";
      const bd = bend || 0, mx = (x1 + x2) / 2 - uy * bd, my = (y1 + y2) / 2 + ux * bd;
      const p = bd ? `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`;
      const ly = bd ? my + (my > (y1 + y2) / 2 ? 11 : -4) : (y1 + y2) / 2 - 4;   // เส้นโค้งลง = ป้ายใต้เส้น (ไม่ทับลูกศร)
      const tl = lab ? `<text x="${bd ? mx : (x1 + x2) / 2}" y="${ly}" text-anchor="middle" font-size="9.5" fill="${hot ? C.f : C.t}" font-weight="600">${E_(lab)}</text>` : "";
      return `<path d="${p}" fill="none" stroke="${col}" stroke-width="${hot ? 2.4 : 1.6}"${k === "d" ? ' stroke-dasharray="4 3"' : ""}${arr ? ` marker-end="url(#${id}${hot ? "h" : "a"})"` : ""}/>${tl}`;
    }).join("");
    const nd = N.map(([x, y, lab, k]) => {
      const col = k === "s" ? C.s : k === "f" ? C.f : k === "g" ? "#CFD8DC" : C.n;
      const fill = k === "s" ? "#E3F2FD" : k === "f" ? "#FFF3E0" : "#FFFFFF";
      return `<circle cx="${x}" cy="${y}" r="${R}" fill="${fill}" stroke="${col}" stroke-width="${k === "s" || k === "f" ? 2.4 : 1.6}"${k === "s" ? ' stroke-dasharray="4 2.5"' : ""}/>`
        + `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${k === "g" ? "#B0BEC5" : col === C.n ? C.t : col}">${E_(lab)}</text>`;
    }).join("");
    return `<svg class="lhsv" viewBox="0 0 300 ${h}" role="img" aria-hidden="true"><defs>${mk("a", C.m)}${mk("h", C.f)}</defs>${ed}${nd}${extra}</svg>`;
  }
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-size="${o.z || 9.5}" fill="${o.c || C.t}" font-weight="${o.w || 500}">${E_(s)}</text>`;
  const KEY = () => `<g transform="translate(6 ${108})"><circle cx="5" cy="0" r="4" fill="#E3F2FD" stroke="${C.s}" stroke-dasharray="2 1.5"/>${T(13, 3, "ที่เลือก", { a: "start", z: 8.5, c: C.m })}<circle cx="62" cy="0" r="4" fill="#FFF3E0" stroke="${C.f}"/>${T(70, 3, "ที่ระบบพบ", { a: "start", z: 8.5, c: C.m })}</g>`;

  /* เนื้อหา : t ชื่อ · g หมวด · w ทำอะไร · u ใช้เมื่อ · r อ่านผล / ข้อควรรู้ · v ภาพ · run คำสั่งลองใช้ */
  const H = {
    sel: { t: "เลือกกล่อง / บัญชี", g: "การเลือก", v: () => D([[50, 50, "A", "s"], [150, 50, "B", "s"], [250, 50, "C", "n"]], [[0, 1, "a"], [1, 2, "a"]], T(150, 92, "กดกล่อง = เลือก (กรอบเส้นประ) · กดซ้ำ = เอาออก", { c: C.m })),
      w: "กดกล่องในชาร์ต = เลือก (กรอบเส้นประสีน้ำเงิน) · กดซ้ำ = เอาออก · เลือกหลายกล่อง (หรือ Ctrl / Shift + กด) = เลือกเพิ่ม · เลือกทั้งหมด = ทุกกล่องที่แสดง · ล้างการเลือก = เริ่มใหม่",
      u: "ทุกคำสั่งวิเคราะห์ใช้สิ่งที่เลือกเป็นจุดตั้งต้น — ไม่ได้เลือก = ใช้บัญชีตามตัวกรองของหน้า", r: "คลี่ทอดถัดไป = ปุ่ม ▾ หน้าชื่อกล่อง หรือดับเบิลคลิกกล่อง (คลิกเดียว = เลือก)" },
    ab: { t: "ค้นหา A ⇄ B", g: "การเลือก",
      v: () => `<svg class="lhsv" viewBox="0 0 300 118" aria-hidden="true"><rect x="10" y="10" width="110" height="98" rx="10" fill="#fff" stroke="#1565C0" stroke-width="1.6"/>${T(65, 28, "ฝั่ง A", { w: 700, c: "#1565C0" })}${T(65, 52, "☑︎ บัญชี A1", { z: 9 })}${T(65, 70, "☑︎ ผู้บริจาค", { z: 9 })}<rect x="180" y="10" width="110" height="98" rx="10" fill="#fff" stroke="#C62828" stroke-width="1.6"/>${T(235, 28, "ฝั่ง B", { w: 700, c: "#C62828" })}${T(235, 52, "☑︎ บัญชี B1", { z: 9 })}${T(235, 70, "☑︎ ไม่มี statement", { z: 9 })}<path d="M124 50h52" stroke="${C.n}" stroke-width="1.6" marker-end="url(#lha)"/><path d="M176 74h-52" stroke="${C.m}" stroke-width="1.6" stroke-dasharray="4 3"/>${T(150, 44, "A→B", { z: 8.5 })}${T(150, 88, "B→A", { z: 8.5, c: C.m })}</svg>`,
      w: "ค้นหาความเชื่อมโยงระหว่าง 2 ฝั่ง แต่ละฝั่งเลือกได้หลายรายการ — บัญชีที่มี statement / บัญชีที่ยังไม่มี statement / ผู้บริจาค ; ผล = โอนตรง A → B และ B → A · เส้นทางผ่านบัญชีอื่นไม่เกินกี่ทอด · บัญชีที่ทำรายการกับทั้ง 2 ฝั่ง",
      u: "อยากรู้ว่ากลุ่มบัญชีหนึ่งเชื่อมกับอีกกลุ่มหรือไม่ ทั้ง 2 ทิศ หรืออยากดูว่าเงินของผู้บริจาคหลายคนไปต่อใคร (เว้นฝั่ง B ว่าง)", r: "กดแถวผล = รายการโอนครบทุกแถว + Excel · ยอดเป็นยอดรวมทั้งช่วงของคู่บัญชี ไม่ใช่การไล่ก้อนเงิน — ไล่เงินผู้บริจาคใช้ปุ่ม Timeline ก้อนเงิน" },
    find: { t: "ค้นหา / เลือกบัญชี", g: "การเลือก", run: "find",
      v: () => `<svg class="lhsv" viewBox="0 0 300 118" aria-hidden="true"><rect x="14" y="10" width="272" height="24" rx="12" fill="#fff" stroke="${C.n}"/><circle cx="30" cy="22" r="5" fill="none" stroke="${C.m}" stroke-width="1.6"/><path d="M34 26l4 4" stroke="${C.m}" stroke-width="1.6"/>${T(46, 26, "พิมพ์ชื่อ / เลขบัญชี / ธนาคาร", { a: "start", c: C.m })}`
        + `<rect x="14" y="42" width="86" height="64" rx="8" fill="#F5F7FA" stroke="#E0E6EE"/>${T(57, 58, "กลุ่ม", { w: 700 })}${T(57, 74, "มี statement", { z: 8.5, c: C.m })}${T(57, 88, "ยังไม่มี", { z: 8.5, c: C.m })}`
        + `<rect x="108" y="42" width="178" height="64" rx="8" fill="#fff" stroke="#E0E6EE"/>${[0, 1, 2].map((i) => `<rect x="118" y="${50 + i * 18}" width="10" height="10" rx="2" fill="${i < 2 ? C.s : "#fff"}" stroke="${C.s}"/>${T(134, 59 + i * 18, ["บัญชี A", "บัญชี B", "บัญชี C"][i], { a: "start" })}`).join("")}${T(282, 59, "เลือกแล้ว 2", { a: "end", c: C.s, w: 700, z: 9 })}</svg>`,
      w: "เลือกบัญชีใดก็ได้ในระบบ ทั้งที่มี statement และบัญชีคู่โอนที่ยังไม่มี statement (ปรากฏใน statement ของบัญชีอื่น) — พิมพ์ค้นหา หรือกดกลุ่มแล้วติ๊ก ; ค้นชื่อผู้บริจาคได้",
      u: "บัญชีที่สนใจไม่มีกล่องในชาร์ต หรืออยากเลือกข้ามกลุ่ม", r: "เลือก 1 = ดูบัญชีนี้ · 2 = คู่บัญชีไป-กลับ · ตั้งแต่ 3 รายการ = รายการระหว่างที่เลือก — ตัวเลข สะพานเชื่อม ขึ้นเองเมื่อเลือก 2–12 รายการ" },
    exp: { t: "ขยายการเลือก (ตามเงินออก / เงินเข้า / ทั้งสองทาง)", g: "การเลือก",
      v: () => D([[150, 55, "A", "s"], [255, 25, "B", "f"], [255, 85, "C", "f"], [45, 55, "D", "n"]], [[0, 1, "h", "เงินออก"], [0, 2, "h"], [3, 0, "a", "เงินเข้า"]], KEY()),
      w: "เพิ่มกล่องข้างเคียงของที่เลือกเข้าการเลือก ตามเส้นที่แสดงในชาร์ต : ตามเงินออก = ผู้รับ · ตามเงินเข้า = ผู้โอน · ทั้งสองทาง = ทั้งคู่",
      u: "เลือกวงรอบบัญชีหนึ่งอย่างรวดเร็ว ก่อนกดคำสั่งวิเคราะห์หรือกรองตามที่เลือก", r: "ภาพ: เลือก A แล้วกด ขยายตามเงินออก → B และ C ถูกเลือกเพิ่ม (D ไม่ถูกเลือก เพราะเป็นผู้โอนเข้า)" },
    bridge: { t: "สะพานเชื่อม (ชิปสีส้ม)", g: "ความเชื่อมโยง", run: "bridge",
      v: () => D([[38, 58, "A", "s"], [262, 58, "B", "s"], [150, 22, "C", "f"], [110, 92, "D", "f"], [190, 92, "E", "f"]], [[0, 2, "hu"], [2, 1, "hu"], [0, 3, "hu"], [3, 4, "hu"], [4, 1, "hu"]],
        T(150, 48, "2 ทอด", { c: C.f, w: 700 }) + T(150, 116, "3 ทอด", { c: C.f, w: 700 }), 122),
      w: "บัญชีที่อยู่ระหว่างที่เลือก : ทำรายการกับทั้งสองฝั่งโดยตรง (2 ทอด เช่น C) หรือผ่านอีก 1 บัญชี (3 ทอด เช่น D–E) — ไม่ดูว่าเงินไหลทางไหน ระบบนับให้เองเมื่อเลือก 2–12 รายการ",
      u: "สองบัญชีไม่ได้โอนถึงกันตรง ๆ แต่อยากรู้ว่ามีใครเป็นตัวกลาง", r: "กดชิป = ไฮไลต์ในชาร์ต + ตารางแยกตามทอด ดูกลุ่ม 2 ทอดก่อน · ตัวเลขหลักร้อย-พัน = เลือกบัญชีที่มีคู่โอนมาก (เช่น บัญชีรับบริจาคทั้งกลุ่ม) เกือบทุกบัญชีจึงอยู่ห่างไม่เกิน 3 ทอด → เลือกเฉพาะบัญชีที่สงสัย หรือลดเป็น 2 ทอดในแผงผล" },
    dir: { t: "เชื่อมโยงโดยตรง", g: "ความเชื่อมโยง", run: "dir",
      v: () => D([[60, 55, "A", "s"], [240, 55, "B", "s"]], [[0, 1, "h", "ไป 1.20 ล. · 5 ครั้ง", -16], [1, 0, "h", "กลับ 0.30 ล. · 1 ครั้ง", -16]], ""),
      w: "เงินที่โอนตรงระหว่างที่เลือกทุกคู่ ทั้งไปและกลับ : ยอดรวม จำนวนครั้ง ช่วงวันที่",
      u: "ตรวจว่าสองคนโอนเงินให้กันจริงหรือไม่ เท่าไร ทิศไหนมากกว่า", r: "ตาราง 1 แถว = 1 คู่ · กดแถว = รายการครบทุกรายการ + Excel" },
    com: { t: "คู่โอนร่วม", g: "ความเชื่อมโยง", run: "com",
      v: () => D([[40, 60, "A", "s"], [260, 60, "B", "s"], [150, 18, "X", "f"], [150, 60, "Y", "f"], [150, 102, "Z", "f"]],
        [[0, 2, "h"], [2, 1, "h"], [0, 3, "h"], [1, 3, "h"], [4, 0, "h"], [4, 1, "h"]],
        T(196, 14, "รับ-ส่ง", { a: "start", c: C.f, w: 700, z: 9 }) + T(178, 56, "ผู้รับร่วม", { a: "start", c: C.f, w: 700, z: 9 }) + T(178, 116, "ผู้โอนร่วม", { a: "start", c: C.f, w: 700, z: 9 }), 122),
      w: "บัญชีที่ทำรายการกับที่เลือกตั้งแต่ 2 บัญชีขึ้นไป แยกลักษณะ : รับ-ส่ง เรียงเวลา / เวลาไม่เรียง (รับจากบัญชีหนึ่งแล้วโอนให้อีกบัญชี) · ผู้รับร่วม (ทั้งคู่โอนให้) · ผู้โอนร่วม (โอนให้ทั้งคู่)",
      u: "หาคนกลาง / ผู้รับร่วม ของบัญชีที่สงสัย", r: "ลักษณะ รับ-ส่ง (เรียงเวลา) น่าตรวจที่สุด · ตัวเลือก ไม่นับร้านค้า ตัดห้าง ธนาคาร หน่วยงานรัฐ ออกจากผล (รายการเงินยังอยู่ครบ)" },
    path: { t: "เส้นทาง", g: "ความเชื่อมโยง", run: "path",
      v: () => D([[30, 55, "A", "s"], [110, 55, "C", "f"], [190, 55, "D", "f"], [270, 55, "B", "s"]], [[0, 1, "h", "1 มี.ค."], [1, 2, "h", "3 มี.ค."], [2, 3, "h", "8 มี.ค."]], T(150, 100, "เงินออกจาก A ไปถึง B ผ่าน C และ D (ทีละทอดตามเวลา)", { c: C.m })),
      w: "ทุกเส้นทางที่เงินออกจากบัญชีหนึ่งไปถึงอีกบัญชี ตามทิศเงิน ไม่เกิน 2–4 ทอด · ติ๊ก เรียงตามเวลา = ทอดถัดไปต้องเกิดหลังทอดก่อน",
      u: "อยากรู้ว่าเงินจาก A ไปถึง B ผ่านใครบ้าง", r: "1 แถว = 1 เส้นทาง · ยอดคอขวด = ยอดรวมทั้งช่วงของคู่ที่น้อยที่สุด ไม่ใช่ยอดที่ผ่านจริง · ไม่พบตามทิศเงิน ระบบบอกจำนวนที่พบเมื่อไม่ดูทิศ (กดแสดงเอง)" },
    netw: { t: "เครือข่ายเชื่อมต่อ", g: "ความเชื่อมโยง", run: "netw",
      v: () => D([[35, 60, "A", "s"], [265, 60, "B", "s"], [110, 25, "C", "f"], [190, 25, "D", "f"], [150, 95, "E", "f"], [60, 105, "", "g"], [240, 105, "", "g"], [150, 60, "", "g"]],
        [[0, 2, "h"], [2, 3, "h"], [3, 1, "h"], [0, 4, "h"], [4, 1, "h"], [0, 5, "g"], [1, 6, "g"], [4, 7, "g"]], KEY(), 118),
      w: "รวมทุกบัญชีที่อยู่บนทุกเส้นทางระหว่างที่เลือก = ภาพเครือข่ายย่อยทั้งหมด (บัญชีที่ไม่อยู่บนทางเชื่อมจะจางลง) · ชิป สะพานเชื่อม = คำสั่งนี้แบบไม่ดูทิศเงิน",
      u: "ดูภาพรวมว่ากลุ่มคนที่เลือกเชื่อมถึงกันผ่านใครบ้าง", r: "ตารางแยกตามทอด · ปุ่ม แสดงชุดนี้ในชาร์ต / แท็บใหม่ · เลือกได้ไม่เกิน 12 รายการ" },
    lac: { t: "ชาร์ตผลวิเคราะห์ (แซนด์วิช + ตารางเมทริกซ์)", g: "ความเชื่อมโยง",
      v: () => D([[40, 47, "A", "s"], [40, 92, "B", "s"], [150, 34, "C", "f"], [150, 70, "D", "f"], [150, 106, "E", "f"], [260, 47, "A", "s"], [260, 92, "B", "s"]],
        [[0, 2, "h"], [2, 6, "h"], [0, 3, "h"], [1, 3, "h"], [4, 5, "h"], [4, 6, "h"]],
        T(150, 12, "บัญชีในผล (จัดตามบทบาท)", { c: C.f, w: 700 }) + T(40, 126, "ที่เลือก · เงินออก", { c: C.s, w: 700, z: 8.5 }) + T(260, 126, "ที่เลือก · เงินเข้า", { c: C.s, w: 700, z: 8.5 }), 132),
      w: "ปุ่มท้ายแผงผลของ เชื่อมโยงโดยตรง / คู่โอนร่วม / เส้นทาง / เครือข่ายเชื่อมต่อ = เปิดแท็บชาร์ตใหม่ : แบบ A บัญชีที่เลือก (เงินออก) ซ้าย → บัญชีในผลจัดกล่องตามบทบาท กลาง → บัญชีที่เลือก (เงินเข้า) ขวา · แถบบนสุด = โอนตรงระหว่างบัญชีที่เลือก · เส้นประ = ระหว่างบัญชีในผล ; แบบ B ตารางเมทริกซ์ใต้ชาร์ต = รับจาก / โอนให้ รายบัญชีที่เลือก ครบทุกบัญชีในผล",
      u: "อยากเห็นผลวิเคราะห์เป็นภาพว่าใครรับจากใคร โอนให้ใคร โดยไม่ต้องไล่ตาราง", r: "บทบาท : รับ-ส่ง (เรียงเวลา) = โอนให้บัญชีที่เลือกหลังรับ · รับ-ส่ง (เวลาไม่เรียง) = โอนก่อนรับ · ผู้รับร่วม / ผู้โอนร่วม · รับเงินจาก / โอนเงินให้บัญชีที่เลือก · ทางผ่าน = เชื่อมผ่านบัญชีอื่นในผล ; ตัวเลือก ทุกบทบาท / 10 · 20 · 30 อันดับแรก / ยอดต่อเส้น — เป็นข้อเท็จจริงทางบัญชี ไม่ใช่การระบุบทบาทบุคคล" },
    hub: { t: "จุดรวมเงิน (จัดอันดับ)", g: "จัดอันดับ", run: "hub",
      v: () => D([[150, 60, "1", "f"], [40, 22, "", "n"], [40, 98, "", "n"], [260, 22, "", "n"], [260, 98, "", "n"], [150, 12, "", "n"]], [[1, 0, "h"], [2, 0, "h"], [3, 0, "h"], [4, 0, "h"], [5, 0, "h"]], T(150, 112, "รับเงินจากผู้โอนหลายราย = อันดับสูง", { c: C.m })),
      w: "จัดอันดับบัญชีที่รับเงินจากผู้โอนหลายรายมากที่สุด · ในแผงผลเปลี่ยนเป็น จุดกระจายเงิน (โอนออกให้หลายราย) หรือ เป็นทางผ่าน (อยู่กลางทางระหว่างบัญชีที่มี statement บ่อยที่สุด) ได้",
      u: "หาปลายทางที่เงินไหลไปรวม หรือบัญชีที่เป็นทางผ่าน", r: "20 อันดับแรกไฮไลต์ในชาร์ต · ขอบเขต = บัญชีที่เลือก / ทุกบัญชี" },
    deg: { t: "เชื่อมโยงมากสุด (จัดอันดับ)", g: "จัดอันดับ", run: "deg",
      v: () => D([[150, 58, "1", "f"], [45, 20, "", "n"], [45, 96, "", "n"], [255, 20, "", "n"], [255, 96, "", "n"], [150, 108, "", "n"]], [[0, 1, "h"], [2, 0, "h"], [0, 3, "h"], [4, 0, "h"], [0, 5, "hu"]], ""),
      w: "จัดอันดับบัญชีที่มีคู่โอนมากที่สุด (นับจำนวนคู่ ทั้งเงินเข้าและเงินออก)",
      u: "หาบัญชีศูนย์กลางของเครือข่าย", r: "ร้านค้า / ตัวกลางรับชำระเงินมักติดอันดับ — ติ๊ก ไม่นับร้านค้า เพื่อตัดออก" },
    act: { t: "ช่วงเวลาเคลื่อนไหว", g: "จัดอันดับ", run: "act",
      v: () => `<svg class="lhsv" viewBox="0 0 300 118" aria-hidden="true">${[8, 14, 6, 30, 62, 44, 12, 9, 22, 70, 18, 5].map((v, i) => `<rect x="${22 + i * 22}" y="${92 - v}" width="15" height="${v}" rx="2" fill="${i === 9 ? C.f : C.s}" opacity="${i === 9 ? 1 : 0.55}"/>`).join("")}<path d="M16 92H286" stroke="${C.n}"/>${T(150, 110, "ยอดรายเดือนของที่เลือก · กดช่อง = กรองช่วงนั้น", { c: C.m })}</svg>`,
      w: "ตารางยอดและจำนวนรายการของที่เลือก รายเดือน / ไตรมาส / ปี",
      u: "ดูว่าบัญชีเคลื่อนไหวช่วงไหน ตรงกับเหตุการณ์ในคดีหรือไม่", r: "กดช่อง = กรองหน้าวิเคราะห์ช่วงวันที่นั้น (ย้อนกลับได้)" },
    view: { t: "กรองตามที่เลือก / ดูรายการของที่เลือก", g: "ใช้การเลือก", run: "flt",
      v: () => D([[40, 50, "A", "s"], [125, 50, "A", "s"], [195, 50, "B", "s"], [245, 25, "A", "s"], [285, 75, "C", "s"], [215, 85, "B", "g"]], [[1, 2, "h", "", -10], [2, 1, "h", "", -10], [3, 4, "h"], [4, 5, "g"], [5, 3, "g"]],
        T(40, 98, "เลือก 1", { w: 700 }) + T(40, 112, "ทุกรายการของ A", { z: 8.5, c: C.m }) + T(160, 98, "เลือก 2", { w: 700 }) + T(160, 112, "ไป-กลับ A ⇄ B", { z: 8.5, c: C.m }) + T(255, 112, "ตั้งแต่ 3 = ระหว่างกัน", { z: 8.5, c: C.m })),
      w: "ให้ทั้งหน้า (ชาร์ต ตาราง ตัวเลข) แสดงเฉพาะที่เลือก : เลือก 1 = ทุกรายการของบัญชีนั้น · 2 = คู่บัญชีไป-กลับ · ตั้งแต่ 3 รายการ = เฉพาะรายการระหว่างที่เลือก · ดูทุกรายการของที่เลือก = รวมรายการกับทุกคน",
      u: "เลือกเสร็จแล้วอยากเห็นรายการจริงในตารางและชาร์ต", r: "ย้อนกลับได้ด้วยปุ่มย้อนกลับ · เฉพาะที่โอนกับ… = จำกัดเพิ่มเฉพาะรายการที่โอนกับกลุ่ม / บัญชีคู่โอนที่เลือก" },
    tab: { t: "เปิดแท็บใหม่", g: "ใช้การเลือก", run: "tab",
      v: () => `<svg class="lhsv" viewBox="0 0 300 118" aria-hidden="true"><rect x="14" y="14" width="80" height="22" rx="6" fill="#E3F2FD" stroke="${C.s}"/>${T(54, 29, "ชาร์ตหลัก", { c: C.s, w: 700 })}<rect x="100" y="14" width="96" height="22" rx="6" fill="#FFF3E0" stroke="${C.f}"/>${T(140, 29, "A ⇄ B  ✕", { c: C.f, w: 700 })}<rect x="14" y="36" width="272" height="70" rx="6" fill="#fff" stroke="#E0E6EE"/>${T(150, 76, "แต่ละแท็บเก็บตัวกรอง การเลือก และผลวิเคราะห์ของตัวเอง", { c: C.m })}</svg>`,
      w: "เปิดชาร์ตของที่เลือกเป็นแท็บใหม่เหนือชาร์ต — ชาร์ตหลักไม่เปลี่ยน สลับไปมาได้ ปิดด้วย ✕",
      u: "อยากเทียบหลายมุมมองโดยไม่เสียชาร์ตเดิม", r: "แท็บหายเมื่อโหลดหน้าใหม่ (สูงสุด 8 แท็บ)" },
    auto: { t: "วิเคราะห์เอง (อัตโนมัติ)", g: "ใช้การเลือก", v: () => D([[50, 50, "A", "s"], [150, 50, "X", "g"], [250, 50, "B", "s"]], [[0, 1, "g"], [1, 2, "g"]], T(150, 98, "เลือกแล้วระบบหาบัญชีที่เชื่อมให้เอง", { c: C.m })),
      w: "เปิดอยู่ (สีเหลือง) = เลือกกล่องหรือบัญชีแล้วระบบวิเคราะห์ให้ทันที ไม่ต้องกดคำสั่ง : เลือก 1 = บัญชีที่ทำรายการด้วยโดยตรง · เลือก 2 ขึ้นไป = โอนตรงระหว่างกัน + บัญชีที่เป็นตัวเชื่อม · ผลอยู่ในแผงข้างชาร์ต (จอแคบ = ใต้ชาร์ต) และชิปสีน้ำเงินในแถบการเลือก",
      u: "อยากเห็นความเชื่อมโยงของบัญชีที่เลือกทันที ทั้งบัญชีที่มีและยังไม่มี statement", r: "กดคำสั่งวิเคราะห์อื่นเอง = ระบบคงคำสั่งนั้นแล้วคำนวณใหม่ตามที่เลือก · ปิดได้ที่ปุ่มนี้ (จำในเครื่อง) · ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่บทบาท" },
    ctx: { t: "กลุ่มปุ่มของที่เลือก", g: "ใช้การเลือก", w: "เลือกกล่องหรือบัญชีแล้ว ริบบอนเปิดแท็บ วิเคราะห์ ให้เอง กลุ่มซ้ายสุด (พื้นเหลืองอ่อน) คือปุ่มของที่เลือก : ดูเฉพาะบัญชีนี้ / คู่บัญชี ไป-กลับ / ระหว่างที่เลือก · ทุกรายการของที่เลือก · ไล่ก้อนเงิน · เปิดแท็บใหม่ · หน้าอื่นของบัญชีนั้น · ขอ statement (บัญชีที่ยังไม่มี)",
      u: "เลือกแล้วอยากไปต่อทันทีโดยไม่ต้องหาปุ่ม", r: "ปุ่มเปลี่ยนตามจำนวนและชนิดของที่เลือก · ทุกปุ่มย้อนกลับได้" },
    cp: { t: "เฉพาะที่โอนกับ…", g: "ใช้การเลือก", w: "ตัวเลือกเสริม : จำกัดเฉพาะรายการที่โอนกับกลุ่มหรือบัญชีคู่โอนที่เลือก (แผงตัวกรองคู่โอน)", u: "อยากดูเฉพาะเงินที่ไปกลุ่มใดกลุ่มหนึ่ง เช่น เฉพาะที่โอนให้บริษัท", r: "" },
    net: { t: "หน้าเครือข่ายบัญชี", g: "ใช้การเลือก", w: "หน้าแยกเต็มจอ : ตัวเชื่อมร่วม · เส้นทางระหว่างบัญชี · บัญชีศูนย์กลาง พร้อมชาร์ตและตารางครบทุกแถว", u: "อยากวิเคราะห์เครือข่ายละเอียดกว่าแผงผลด้านข้าง", r: "" },
    trace: { t: "ไล่เงิน (วิธีคลี่ทอดถัดไป)", g: "ไล่เงิน",
      v: () => D([[40, 55, "A", "s"], [150, 25, "B", "n"], [150, 85, "C", "n"], [262, 25, "D", "n"], [262, 85, "E", "n"]], [[0, 1, "h", "60"], [0, 2, "h", "40"], [1, 3, "a", "60"], [2, 4, "a", "30"]],
        T(40, 92, "รับ 100", { c: C.s, w: 700 }) + T(150, 114, "คลี่ทอดถัดไป = ปุ่ม ▾ หน้าชื่อกล่อง", { c: C.m })),
      w: "เลือกวิธีคลี่ทอดถัดไป : เส้นเงินทั้งหมด = ทุกรายการของบัญชีในช่วง (ไม่ไล่) · เข้าก่อนออกก่อน = จับเงินเข้ากับรายการเงินออกถัดไปตามเวลา · ตามสัดส่วน = แบ่งเงินออกตามสัดส่วนเงินในบัญชี",
      u: "อยากรู้ว่าเงินที่เข้าบัญชีนี้ไหลต่อไปที่ใด", r: "เป็นการไล่ตามลำดับเวลา ไม่ใช่การระบุตัวเงิน · ตั้งค่าการไล่ = เกินยอดได้ / หยุดก่อนถึงยอด / ยอดคงเหลือเดิม" },
    loop: { t: "กล่องซ้ำ", g: "ไล่เงิน", w: "โหมดเส้นเงินทั้งหมด : กล่องที่คลี่แสดงเงินออกทั้งหมดของบัญชีนั้น จึงวนกลับบัญชีเดิมได้ — เลือก เตือน / ไม่ให้คลี่ / ไม่เตือน", u: "คลี่หลายทอดแล้วเจอบัญชีเดิมซ้ำ", r: "ยอดที่คลี่ซ้ำไม่ใช่เงินก้อนเดียวกัน — ถ้าต้องการเงินก้อนเดียวกันให้ใช้ เข้าก่อนออกก่อน / ตามสัดส่วน" },
    tl: { t: "Timeline เป็นทอด (ไล่ก้อนเงิน)", g: "ไล่เงิน", w: "ตารางไล่ก้อนเงินทีละทอดตามเวลา — ค่าเริ่มต้น = นับเฉพาะส่วนของก้อน (เลือก ตามวิธีที่ตั้งในชาร์ต ได้) ; ต้นสาย = กล่องที่คลี่ / แถวที่กด / ไล่ก้อนใหญ่ หรือ ตามช่วงรับบริจาค (แท็บหน้าหลัก) / ปุ่ม Timeline ในแถบผู้บริจาค ; มุมมอง ทีละทอด / รายการ / รวมก้อน / ตามทอด / ปลายสาย + Excel ทีละทอด + Word", u: "อยากรู้ว่าเงินก้อนนี้ไปถึงใครทีละทอด หรือต้องการตารางเส้นเงินสำหรับเอกสาร", r: "เป็นการไล่ตามลำดับเวลา ไม่ใช่การระบุตัวเงิน" },
    camp: { t: "ตามช่วงรับบริจาค (ไล่ก้อนเงินรายเรื่อง)", g: "ไล่เงิน", run: "camp",
      ok: () => typeof window.campOpen === "function" && typeof DB !== "undefined" && !!(DB && DB.camp && DB.camp.items && DB.camp.items.length),
      v: () => {
        const K = [["บุคคลที่เกี่ยวข้อง", "#2E7D32"], ["ผู้รับเหมา", "#C62828"], ["ถอนเงินสด", "#90A4AE"], ["คงอยู่ในบัญชี", "#CFD8DC"]];
        const bars = [4, 5, 3, 6, 28, 38, 22, 5, 4, 6, 3, 5, 34, 18, 4, 5].map((v, i) => `<rect x="${18 + i * 17}" y="${62 - v}" width="11" height="${v}" rx="2" fill="${v > 15 ? C.f : C.s}" opacity="${v > 15 ? 1 : 0.5}"/>`).join("");
        const rows = [["เรื่อง 1", 82, [0.42, 0.3, 0.18, 0.1]], ["เรื่อง 2", 98, [0.2, 0.45, 0.1, 0.25]]].map(([lab, y, f]) => {
          let x = 64; const W = 222;
          return T(14, y + 8, lab, { a: "start", w: 700, z: 9 }) + f.map((v, j) => { const r = `<rect x="${x}" y="${y}" width="${W * v}" height="10" fill="${K[j][1]}"/>`; x += W * v; return r; }).join("");
        }).join("");
        const leg = K.map(([l, c], j) => { const lx = [14, 96, 152, 212][j]; return `<rect x="${lx}" y="115" width="8" height="8" rx="2" fill="${c}"/>${T(lx + 11, 122, l, { a: "start", z: 8, c: C.m })}`; }).join("");
        return `<svg class="lhsv" viewBox="0 0 300 144" aria-hidden="true">`
          + `<rect x="60" y="3" width="58" height="61" rx="5" fill="#FFF3E0" stroke="${C.f}" stroke-dasharray="4 2.5"/><rect x="192" y="3" width="44" height="61" rx="5" fill="#FFF3E0" stroke="${C.f}" stroke-dasharray="4 2.5"/>`
          + bars + `<path d="M14 62H288" stroke="${C.n}"/>${T(89, 15, "เรื่อง 1", { c: C.f, w: 700, z: 9 })}${T(214, 15, "เรื่อง 2", { c: C.f, w: 700, z: 9 })}${T(150, 75, "เงินบริจาคเข้ารายวัน · ช่วงที่พุ่ง = 1 เรื่อง (1 ก้อน)", { c: C.m, z: 8.5 })}`
          + rows + leg + `${T(150, 139, "แต่ละเรื่องไปจบที่ใด (ไล่ก้อนเงิน · ทุกเรื่องคิวเดียวกัน)", { c: C.m, z: 8.5 })}</svg>`;
      },
      w: "Timeline ไล่ก้อนเงินแยกตามเรื่องที่เปิดรับบริจาค (เช่น น้ำท่วม / แผ่นดินไหว) : ระบบเสนอช่วงจากวันที่เงินบริจาคเข้าพุ่งสูง (เกิน 4 เท่าของระดับปกติ และเกิน 1.5 ล้านบาท) + จับคู่โพสต์บอกบุญเมื่อมีดัชนีโพสต์ ; เงินบริจาคเข้าทั้งหมดในช่วง = ก้อนของเรื่องนั้น ไล่ด้วยวิธีไล่ก้อนเงิน ทุกเรื่องใช้คิวเดียวกัน ; แสดง แถบเวลา · ตารางเทียบทุกเรื่อง · การ์ดเรื่อง · ผังก้อนเงินรายเรื่อง + Excel",
      u: "อยากรู้ว่าเงินที่รับบริจาคในแต่ละเรื่องไปจบที่ใด", r: "ปุ่มดินสอรายเรื่อง = ยืนยัน / แก้ชื่อ / ไม่นับ (เก็บในเครื่องนี้) · ปุ่มดาวน์โหลด = ไฟล์ค่าตั้ง ส่งให้ผู้ดูแลวางในโฟลเดอร์ค่าตั้งของคดีแล้วสร้างเว็บใหม่ · ช่วงที่ระบบเสนอและโพสต์ที่จับคู่ยังไม่ใช่การยืนยัน · เป็นการไล่ตามลำดับเวลา ไม่ใช่การระบุตัวเงิน · ปุ่มอยู่แท็บ หน้าหลัก กลุ่ม ไล่ก้อนเงิน แสดงเฉพาะคดีที่มีข้อมูลช่วงรับบริจาค" },
    trset: { t: "ตั้งค่าการไล่", g: "ไล่เงิน", w: "หน้าต่างแบบภาพประกอบ : 1 เลือกวิธี · 2 รายการถัดไปใหญ่กว่ายอดที่เหลือ (เกินยอดได้ / หยุดก่อนถึงยอด) หรือช่วงเวลาหลังเงินเข้า · 3 นับเงินเดิมในบัญชีหรือไม่ · 4 ปลายทาง (ไล่เงินผู้บริจาค)", u: "ผลไล่เงินมากหรือน้อยกว่าที่คาด", r: "เปิดจากปุ่มใหญ่ วิธีไล่ ▾ บนแถบเหลืองไล่เงินผู้บริจาค / ป้ายเหนือชาร์ต / Timeline ได้ด้วย" },
    clr: { t: "ยุบทอดที่คลี่", g: "ไล่เงิน", w: "ยุบทุกทอดที่คลี่ไว้ กลับเป็นชาร์ตเริ่มต้น", u: "", r: "" },
  };
  /* อยากรู้อะไร -> กดปุ่มไหน (ผู้ใช้ "งง จะดูอะไร") */
  const Q = [["สองบัญชีโอนเงินถึงกันตรง ๆ ไหม เท่าไร", "dir"], ["สองบัญชีมีคนกลางที่ทำรายการกับทั้งคู่ไหม", "com"], ["เงินจาก A ไปถึง B ผ่านใครบ้าง", "path"],
    ["บัญชีที่ไม่ได้โอนถึงกันตรง ๆ มีใครอยู่ระหว่างกลาง", "bridge"], ["ภาพรวมเครือข่ายของกลุ่มที่เลือก", "netw"], ["ใครรับเงินจากหลายคน / เงินไปรวมที่ใด", "hub"],
    ["ใครติดต่อกับคนมากที่สุด", "deg"], ["บัญชีเคลื่อนไหวช่วงเวลาไหน", "act"], ["ดูผลวิเคราะห์เป็นภาพ ใครรับจากใคร โอนให้ใคร", "lac"], ["เงินที่เข้าบัญชีนี้ไหลต่อไปไหน", "trace"], ["เงินที่รับบริจาคแต่ละเรื่อง (น้ำท่วม / แผ่นดินไหว) ไปจบที่ใด", "camp"], ["ดูรายการจริงของที่เลือกในตาราง", "view"]];
  const okK = (k) => !!H[k] && (!H[k].ok || H[k].ok());                  // การ์ดที่ต้องมีข้อมูลของคดีก่อน (ok)
  const GORD = ["การเลือก", "ความเชื่อมโยง", "จัดอันดับ", "ใช้การเลือก", "ไล่เงิน"];

  /* ปุ่ม -> คีย์เนื้อหา */
  function keyOf(el) {
    if (!el || !el.closest) return "";
    const d = el.dataset || {};
    if (d.la) return d.la === "exp" ? "exp" : d.la === "tabshow" ? "tab" : d.la === "flt" ? "view" : ({ multi: "sel", all: "sel", clear: "sel" })[d.la] || (H[d.la] ? d.la : "");
    if (d.lafr) return H[d.lafr] ? d.lafr : "";
    if (d.abo != null) return "ab";
    if (d.lpb) return "bridge";
    if (d.lpv) return "view";
    if (d.lpt) return "tab";
    if (d.lpcp) return "cp";
    if (d.neto) return "net";
    if (d.trset) return "trset";
    if (d.seg === "flT") return "trace";
    if (d.seg === "flL") return "loop";
    if (d.tlcamp != null) return "camp";
    if (d.tlch != null || d.tlmin != null) return "tl";
    if (el.id === "tlTg") return "tl";
    if (el.id === "flClr") return "clr";
    return "";
  }
  const HOT = '[data-la],[data-lafr],[data-lpb],[data-lpv],[data-lpt],[data-lpcp],[data-neto],[data-trset],[data-seg="flT"],[data-seg="flL"],[data-tlcamp],[data-tlch],[data-tlmin],#tlTg,#flClr';
  const SCOPE = "#rib,.lvrb,#laBar,#laPn,#laFdF,.lafm";

  /* สไตล์ (อยู่ในไฟล์นี้ทั้งหมด) */
  const css = `
#lhTip{position:fixed;z-index:9500;width:330px;max-width:calc(100vw - 16px);background:#fff;color:#263238;border:1px solid #CFD8DC;border-radius:12px;box-shadow:0 10px 30px rgba(0,30,60,.22);padding:10px 12px 10px;pointer-events:none;font-size:.86rem;line-height:1.5}
#lhTip b.lht{display:block;color:#00264D;font-size:.95rem;margin-bottom:4px}
#lhTip .lhsv,#lhPn .lhsv{display:block;width:100%;height:auto;background:#FAFBFD;border:1px solid #E6EBF1;border-radius:9px;margin:2px 0 6px}
#lhTip p{margin:3px 0}#lhTip p i,#lhPn .lhc p i{font-style:normal;font-weight:700;color:#00264D}
#lhTip .lhm{color:#78909C;font-size:.78rem;margin-top:5px}
#lhPn{position:fixed;z-index:9400;top:0;right:0;bottom:0;width:min(440px,100vw);background:var(--card,#fff);color:var(--ink,#263238);box-shadow:-10px 0 32px rgba(0,30,60,.25);display:flex;flex-direction:column;transform:translateX(102%);transition:transform .22s ease}
#lhPn.on{transform:none}
#lhPn .lhh{display:flex;align-items:center;gap:8px;padding:12px 14px;background:#00264D;color:#fff}
#lhPn .lhh b{flex:1;font-size:1rem}#lhPn .lhh button{background:transparent;border:0;color:#fff;font-size:1.1rem;cursor:pointer;padding:2px 6px;border-radius:6px}
#lhPn .lhh button:hover{background:rgba(255,255,255,.14)}
#lhPn .lhb{flex:1;overflow:auto;padding:12px 14px 30px}
#lhPn h4{margin:16px 0 8px;font-size:.92rem;color:var(--navy,#00264D);display:flex;align-items:center;gap:6px}
#lhPn h4:first-child{margin-top:2px}
#lhPn .lhq{display:grid;gap:5px}
#lhPn .lhq button{display:flex;justify-content:space-between;gap:10px;align-items:center;text-align:left;border:1px solid var(--line,#E0E6EE);background:var(--soft,#F5F7FA);color:inherit;border-radius:9px;padding:7px 10px;font:inherit;font-size:.86rem;cursor:pointer}
#lhPn .lhq button:hover{border-color:#1565C0}
#lhPn .lhq button em{font-style:normal;font-weight:700;color:#E65100;white-space:nowrap}
#lhPn .lhs{margin:0;padding-left:20px;font-size:.86rem}#lhPn .lhs li{margin:3px 0}
#lhPn .lhc{border:1px solid var(--line,#E0E6EE);border-radius:12px;padding:10px 12px;margin:8px 0;font-size:.86rem;line-height:1.55;scroll-margin-top:10px}
#lhPn .lhc.flash{box-shadow:0 0 0 3px #FFD403}
#lhPn .lhc b.lht{display:flex;justify-content:space-between;align-items:center;gap:8px;color:var(--navy,#00264D);font-size:.94rem;margin-bottom:4px}
#lhPn .lhc p{margin:3px 0}
#lhPn .lhc .lhr{border:1px solid #1565C0;background:#E3F2FD;color:#0D47A1;border-radius:999px;padding:2px 10px;font:inherit;font-size:.78rem;font-weight:700;cursor:pointer;white-space:nowrap}
#lhPn .lhopt{display:flex;align-items:center;gap:8px;font-size:.84rem;color:var(--mut,#607D8B);margin-top:16px}
#lhPn .lhwarn{background:#FFF8E1;border:1px solid #FFE082;color:#5D4037;border-radius:10px;padding:8px 10px;font-size:.84rem}
.ibx[data-lh] svg{color:#E65100}
.lhtb{display:inline-flex;align-items:center;gap:5px;flex:none;height:28px;padding:0 11px;border-radius:999px;border:1px solid rgba(255,212,3,.75);background:rgba(255,212,3,.12);color:#FFD403;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;white-space:nowrap}
.lhtb:hover{background:#FFD403;color:#00264D}
@media (max-width:760px){.lhtb span{display:none}.lhtb{padding:0 7px}}
@media (max-width:640px){#lhPn{width:100vw}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ===== ภาพเมื่อชี้ปุ่ม ===== */
  const LSK = "cib_lhtip";
  const tipOn = () => { try { return localStorage.getItem(LSK) !== "0"; } catch (e) { return true; } };
  const canHover = () => window.matchMedia && matchMedia("(hover:hover) and (pointer:fine)").matches;
  let tip = null, tmr = 0, cur = null;
  function cardHtml(k, mode) {
    const h = H[k]; if (!h) return "";
    const v = h.v ? h.v() : "";
    const P = (lab, s) => (s ? `<p><i>${lab}</i> ${E_(s)}</p>` : "");
    if (mode === "tip") return `<b class="lht">${E_(h.t)}</b>${v}${P("ทำอะไร:", h.w)}${P("ใช้เมื่อ:", h.u)}<div class="lhm">ดูคำสั่งทั้งหมดพร้อมภาพ = ปุ่ม คู่มือภาพ</div>`;
    const run = h.run && (h.run === "camp" ? okK(k) : document.getElementById("laBar") && typeof window.laCmd === "function") ? `<button type="button" class="lhr" data-lhrun="${k}">ลองใช้</button>` : "";
    return `<div class="lhc" id="lhc-${k}"><b class="lht"><span>${E_(h.t)}</span>${run}</b>${v}${P("ทำอะไร:", h.w)}${P("ใช้เมื่อ:", h.u)}${P("อ่านผล:", h.r)}</div>`;
  }
  function hideTip() { clearTimeout(tmr); if (tip) tip.hidden = true; if (cur && cur.dataset.lhT != null) { cur.title = cur.dataset.lhT; delete cur.dataset.lhT; } cur = null; }
  function showTip(el, k) {
    if (!tip) { tip = document.createElement("div"); tip.id = "lhTip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip); }
    tip.innerHTML = cardHtml(k, "tip"); tip.hidden = false;
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, hh = tip.offsetHeight, vw = innerWidth, vh = innerHeight;
    let x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8), y = r.bottom + 8;
    if (y + hh > vh - 8) y = Math.max(8, r.top - hh - 8);
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  document.addEventListener("mouseover", (e) => {
    if (!tipOn() || !canHover()) return;
    const el = e.target.closest && e.target.closest(HOT);
    if (el === cur) return;
    hideTip();
    if (!el || !el.closest(SCOPE) || el.closest("#lhPn")) return;
    const k = keyOf(el); if (!k || !okK(k)) return;
    cur = el;
    if (el.title) { el.dataset.lhT = el.title; el.title = ""; }      // ไม่ให้ป้ายของเบราว์เซอร์ซ้อนภาพ
    tmr = setTimeout(() => cur === el && showTip(el, k), 380);
  });
  document.addEventListener("mouseout", (e) => { if (cur && (!e.relatedTarget || !cur.contains(e.relatedTarget))) hideTip(); });
  document.addEventListener("mousedown", hideTip, true);
  addEventListener("scroll", hideTip, true);

  /* ===== แถบคู่มือด้านขวา ===== */
  let pn = null;
  function paint(focus) {
    const groups = GORD.map((g) => {
      const ks = Object.keys(H).filter((k) => H[k].g === g && okK(k));
      return `<h4>${E_(g)}</h4>${ks.map((k) => cardHtml(k, "panel")).join("")}`;
    }).join("");
    pn.querySelector(".lhb").innerHTML =
      `<h4>อยากรู้อะไร → กดปุ่มไหน</h4><div class="lhq">${Q.filter(([q, k]) => okK(k)).map(([q, k]) => `<button type="button" data-lhgo="${k}"><span>${E_(q)}</span><em>${E_(H[k].t.split(" (")[0])}</em></button>`).join("")}</div>`
      + `<h4>เริ่มใช้ 3 ขั้น</h4><ol class="lhs"><li><b>เลือก</b> — กดกล่องในชาร์ต หรือปุ่ม ค้นหา / เลือกบัญชี (เลือก 2 บัญชีขึ้นไปสำหรับคำสั่งความเชื่อมโยง)</li><li><b>กดคำสั่ง</b> — ในแท็บ วิเคราะห์ กลุ่ม ความเชื่อมโยง · จัดอันดับ</li><li><b>อ่านผล</b> — ชาร์ตไฮไลต์สีส้ม + แผงผลด้านขวาของชาร์ต · กดแถว = รายการครบทุกแถว + Excel</li></ol>`
      + `<div class="lhwarn" style="margin-top:10px">คำนวณจากทุกบัญชีในระบบตามช่วงวันที่และยอดขั้นต่ำของหน้า · บัญชีที่ยังไม่มี statement เห็นเฉพาะรายการกับบัญชีที่มี statement · ความเชื่อมโยงเป็นข้อเท็จจริงทางบัญชี ไม่ใช่การสรุปบทบาท</div>`
      + groups
      + `<label class="lhopt"><input type="checkbox" id="lhTipOn"${tipOn() ? " checked" : ""}> แสดงภาพตัวอย่างเมื่อชี้เมาส์ที่ปุ่ม (จอที่มีเมาส์)</label>`;
    if (focus) go(focus);
  }
  function go(k) {
    const c = pn && pn.querySelector("#lhc-" + k); if (!c) return;
    c.scrollIntoView({ block: "start", behavior: "smooth" });
    c.classList.add("flash"); setTimeout(() => c.classList.remove("flash"), 1400);
  }
  function open(focus) {
    hideTip();
    if (!pn) {
      pn = document.createElement("aside"); pn.id = "lhPn"; pn.setAttribute("aria-label", "คู่มือการวิเคราะห์");
      pn.innerHTML = `<div class="lhh"><b>คู่มือการวิเคราะห์ (ภาพประกอบ)</b><button type="button" data-lhx="1" aria-label="ปิด" title="ปิด">✕</button></div><div class="lhb"></div>`;
      document.body.appendChild(pn);
      pn.addEventListener("click", (e) => {
        const t = e.target;
        if (t.closest("[data-lhx]")) return close();
        const g = t.closest("[data-lhgo]"); if (g) return go(g.dataset.lhgo);
        const r = t.closest("[data-lhrun]");
        if (r && r.dataset.lhrun === "camp" && okK("camp")) { if (innerWidth < 900) close(); return window.campOpen(); }
        if (r && typeof window.laCmd === "function") {
          const k = r.dataset.lhrun;
          if (innerWidth < 900) close();
          if (k === "find" && typeof window.laFind === "function") return window.laFind();
          return window.laCmd(k, r);
        }
      });
      pn.addEventListener("change", (e) => { if (e.target.id === "lhTipOn") { try { localStorage.setItem(LSK, e.target.checked ? "1" : "0"); } catch (x) { } } });
    }
    paint(focus);
    requestAnimationFrame(() => pn.classList.add("on"));
    setTimeout(() => pn.classList.add("on"), 30);
  }
  function close() { if (pn) pn.classList.remove("on"); }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-lh]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const k = b.dataset.lh && b.dataset.lh !== "1" ? b.dataset.lh : "";
    if (pn && pn.classList.contains("on") && !k) return close();         // กดซ้ำ = ปิด
    open(k);
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && pn && pn.classList.contains("on")) { e.stopPropagation(); close(); } }, true);

  /* ส่งออกให้ linkan.js วางปุ่ม (เรียกแบบกันพัง) */
  window.lhOpen = open;
  window.lhBtn = (sm) => (sm === 2 ? `<button type="button" class="lhtb" data-lh="1" title="คู่มือภาพ: อยากรู้อะไร กดปุ่มไหน + ภาพตัวอย่างทุกคำสั่ง (ชี้เมาส์ที่ปุ่มในริบบอนก็มีภาพ)" aria-label="คู่มือภาพ">${typeof IC === "function" ? IC("book", 14) : ""}<span>คู่มือภาพ</span></button>`
    : sm ? `<button type="button" class="ibx sm" data-lh="1" title="คู่มือภาพ: แต่ละคำสั่งดูอะไร ใช้เมื่อไร" aria-label="คู่มือภาพ">${typeof IC === "function" ? IC("book", 15) : "?"}</button>`
    : `<button type="button" class="i2b" data-lh="1" title="คู่มือภาพ: อยากรู้อะไร กดปุ่มไหน + ภาพตัวอย่างทุกคำสั่ง" aria-label="คู่มือภาพ">${typeof IC === "function" ? IC("book", 22) : "?"}<span>คู่มือภาพ</span></button>`);
})();
