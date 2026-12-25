/* planx.js — หน้าแผนงานรุ่นมินิมอล (ผู้ใช้สั่ง 10 ธ.ค. 69 "จัดหน้านี้ใหม่ทั้งหมด … มินิมอล ทันสมัย … ตารางธีมเดียวกับตารางเส้นเงิน … ใส่ชื่อผู้รับผิดชอบได้โดยตรงและบันทึกไป google sheet อัตโนมัติ")
   ทำงานเฉพาะเว็บที่มีชีตแผนสั่งการ (pshOn) ; โหลดหลัง plan.js + plansheet.js ; ไฟล์นี้โหลดไม่ได้ = หน้าแผนงานรุ่นแท็บชีตเดิม
   แท็บ : ภาพรวม / งาน / ประเด็น / พยาน-เป้าหมาย / ข่าว + เมนู เพิ่มเติม (แท็บชีตที่เหลือ ยกเว้นรายชื่อกำลังพล ; ส่งงาน-อัปโหลดอยู่ในหน้ารายละเอียดงาน)
   ตาราง = xtMount (ค้นหา / ตัวกรอง / เรียง / กรองรายคอลัมน์ / Excel) ; แก้ในตาราง = สถานะ เร่งด่วน กำหนดส่ง ผู้รับผิดชอบ หมายเหตุ → updateTask / updateIssue ของสคริปต์ชีต
   ซิงก์ : อ่านชีต (action list) ทุก 45 วินาทีขณะเปิดหน้า — มีการแก้ในชีต = หน้าอัปเดตเอง + แจ้งสั้น ๆ ; ลิงก์เอกสารตัวอย่างมาจาก rich text ของชีต (list) จึงกดเปิดได้
   ห้ามเขียนชื่อบุคคล / คดี / ลิงก์ชีต ในไฟล์นี้ */
(() => {
  if (typeof pshOn !== "function" || typeof pPlan !== "function" || typeof xtMount !== "function") return;
  const PX = { busy: 0, pull: 0, sig: "", at: 0, err: "", pop: null, sheet: null, gtOpen: false, homeInit: false };
  const isP2 = () => typeof perOn === "function" && perOn();
  const E = (s) => esc(String(s == null ? "" : s)), ic = (k, s) => IC(typeof ICP !== "undefined" && ICP[k] ? k : "list", s || 14);
  const own = (s) => String(s || "").split(/\s*,\s*/).map((x) => x.trim()).filter(Boolean), short = (n) => String(n).split(" ")[0];
  const rw = () => !!(HUB && HUB.tasks && HUBST === 2), hm = (d) => new Date(d).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
  const be = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${+m[1] + 543}` : ""; };
  const hT = (id) => (rw() ? HUB.tasks.find((x) => String(x.c.id).trim() === id) : null), hI = (id) => (HUB && HUB.issues ? HUB.issues.find((x) => String(x.c.id).trim() === id) : null);
  const tabOf = (rx) => ((DB.plan && DB.plan.tabs) || []).find((x) => rx.test(x.name));
  const cut = (s, n) => (String(s || "").length > n ? String(s).slice(0, n - 1) + "…" : String(s || ""));

  /* ---------- สไตล์ ---------- */
  const css = document.createElement("style"); css.id = "pxCss"; css.textContent = `
.pxbar .pxn{margin-left:5px;min-width:18px;padding:0 5px;border-radius:9px;background:#00264D;color:#fff;font-size:.68rem;line-height:17px;text-align:center}
.pxbar .psht.on .pxn{color:#FFD403}
.pxmenu{position:fixed;z-index:60;display:flex;flex-direction:column;gap:2px;padding:6px;border-radius:12px;background:var(--card,#fff);border:1px solid var(--line,#E3E8EF);box-shadow:0 10px 30px rgba(0,38,77,.18);min-width:210px}
.pxmenu[hidden]{display:none}.pxmenu .psht{justify-content:flex-start;width:100%;border-radius:8px}
.pxsync{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:999px;border:1px solid var(--line,#E3E8EF);background:var(--card,#fff);color:var(--ink,#263238);font:inherit;font-size:.74rem;cursor:pointer;white-space:nowrap}
.pxsync i{width:8px;height:8px;border-radius:50%;background:var(--c,#90A4AE)}.pxsync.spin i{animation:pxp 1s infinite}@keyframes pxp{50%{opacity:.25}}
.pxk{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:12px}
.pxk button{all:unset;box-sizing:border-box;cursor:pointer;padding:12px 14px;border-radius:14px;background:var(--card,#fff);border:1px solid var(--line,#E3E8EF);border-left:4px solid var(--c,#00264D);display:flex;flex-direction:column;gap:2px;min-width:0}
.pxk button:hover{box-shadow:0 4px 14px rgba(0,38,77,.1)}.pxk b{font-size:1.6rem;line-height:1.1;color:var(--c,#00264D)}.pxk span{font-size:.8rem;color:var(--ink,#263238);font-weight:600}.pxk small{font-size:.7rem;color:#78909C}
.pxprog{display:flex;height:6px;border-radius:4px;overflow:hidden;background:#E8EDF3;margin:2px 0 14px}.pxprog i{display:block}
.pxg{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:12px;align-items:start}.pxg>*{min-width:0}
.pxc{padding:14px 16px !important}.pxc h3{margin:0 0 8px;font-size:.92rem;color:var(--navy,#00264D);display:flex;align-items:center;gap:6px}.pxc h3 .r{margin-left:auto;font-weight:400}
.pxf{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:4px 10px;align-items:center;padding:8px 0;border-top:1px solid var(--line,#EEF1F5);cursor:pointer}
.pxf:first-of-type{border-top:0}.pxf .t{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600;font-size:.86rem}.pxf .o{font-size:.72rem;color:#78909C}
.pxdue{display:inline-block;padding:1px 8px;border-radius:9px;font-size:.7rem;font-weight:700;background:color-mix(in srgb,var(--c,#78909C) 14%,transparent);color:var(--c,#546E7A);white-space:nowrap}
.pxtm{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;padding:7px 0;cursor:pointer;border-top:1px solid var(--line,#EEF1F5);font-size:.82rem}.pxtm:first-of-type{border-top:0}
.pxtm .bar{grid-column:1/-1;display:flex;height:5px;border-radius:3px;overflow:hidden;background:#E8EDF3}.pxtm small{color:#78909C}
.pxhl{margin:0 0 12px;padding:10px 14px;border-radius:12px;background:color-mix(in srgb,#FFD403 16%,transparent);font-size:.86rem;display:flex;gap:8px;align-items:flex-start}.pxhl svg{flex:none;margin-top:2px}
.pxsel{appearance:none;-webkit-appearance:none;border:0;border-radius:999px;padding:3px 20px 3px 10px;font:inherit;font-size:.74rem;font-weight:700;color:#fff;cursor:pointer;max-width:150px;
  background:var(--c,#78909C) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23fff' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 7px center/8px}
.pxsel option{color:#263238;background:#fff;font-weight:400}
.pxsel.lt{color:var(--c,#546E7A);background-color:color-mix(in srgb,var(--c,#78909C) 14%,transparent);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23607D8B' stroke-width='1.6'/%3E%3C/svg%3E")}
.pxsel:disabled{opacity:1;cursor:default;background-image:none;padding-right:10px}
.pxo{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;flex-wrap:wrap;gap:3px;align-items:center;max-width:190px;min-height:24px;padding:1px 4px;border-radius:8px}
.pxo:hover,.pxnote:hover,.pxdt:hover{background:color-mix(in srgb,#00264D 7%,transparent)}
.pxo span{padding:1px 7px;border-radius:9px;background:color-mix(in srgb,#00264D 9%,transparent);font-size:.74rem;white-space:nowrap}
.pxo em{font-style:normal;color:#1565C0;font-size:.74rem;white-space:nowrap}.pxo[disabled]{cursor:default}
.pxdt{all:unset;cursor:pointer;display:inline-flex;flex-direction:column;gap:2px;padding:1px 4px;border-radius:8px;position:relative;font-size:.8rem;white-space:nowrap}
.pxdt input{position:absolute;inset:0;opacity:0;pointer-events:none;width:100%}
.pxnote{min-width:120px;max-width:260px;font-size:.78rem;border-radius:8px;padding:2px 4px;cursor:text;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal}
.pxce{cursor:text;border-radius:6px;padding:2px 4px;min-height:20px;min-width:40px}.pxce:hover{background:color-mix(in srgb,#1565C0 9%,transparent);box-shadow:inset 0 0 0 1px #90CAF9}.pxce0{color:#B0BEC5}.pxph{display:flex;align-items:center;gap:8px;justify-content:space-between;margin-bottom:6px}#pxCe{width:min(420px,80vw);font:inherit;border:1px solid #1565C0;border-radius:8px;padding:6px 8px}.pxpf{display:flex;align-items:center;gap:8px;justify-content:space-between;margin-top:6px}.pxaf{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.pxaf label{display:flex;flex-direction:column;gap:3px;font-size:.84rem}.pxaf label span{font-weight:600;color:#455A64}.pxaf input,.pxaf textarea{font:inherit;border:1px solid var(--line);border-radius:8px;padding:6px 8px}.pxdel{opacity:.55}.pxdel:hover{opacity:1;color:#B3261E}
.pxnote.e{color:#90A4AE}.pxnote textarea{width:240px;max-width:60vw;font:inherit;border:1px solid #1565C0;border-radius:8px;padding:4px 6px}
.pxdoc{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:9px;background:color-mix(in srgb,#1565C0 10%,transparent);color:#1565C0;font-size:.74rem;font-weight:600;white-space:nowrap;max-width:230px;overflow:hidden;text-overflow:ellipsis;vertical-align:middle}
a.pxdoc{text-decoration:none}a.pxdoc.w{white-space:normal;max-width:300px;line-height:1.45}.pxdoc.q{background:color-mix(in srgb,#EF6C00 12%,transparent);color:#C2410C}.pxdoc.x{background:color-mix(in srgb,#00796B 12%,transparent);color:#00695C}
.pxdg{display:block;margin:0 0 7px;white-space:normal;min-width:352px}.pxdg:last-child{margin-bottom:0}@media(max-width:760px){.pxdg{min-width:250px}}.pxdn{all:unset;cursor:pointer;color:inherit}.pxdn:hover{text-decoration:underline}.pxdg>b{display:block;font-size:.8rem;font-weight:700;margin-bottom:3px;color:inherit}.pxdg .pxdoc{margin:0 4px 3px 0}
.pxpop:has(.pxdl){width:min(410px,94vw)}.pxpop .l.pxdl{padding:9px 12px}.pxpop .pxdl .pxdg{min-width:0}.pxpop .pxdl .pxdoc{display:inline-flex;gap:4px;padding:3px 9px;font-size:.76rem;color:#1565C0;max-width:100%}.pxpop .pxdl .pxdoc.q{color:#C2410C}.pxpop .pxdl .pxdoc.x{color:#00695C}
.pxdoc.f{background:color-mix(in srgb,#EF6C00 12%,transparent);color:#E65100}
.pxtt b{font-size:.86rem}.pxtt small{display:block;color:#78909C;font-size:.72rem;white-space:normal;max-width:340px}
.pxpop{position:fixed;z-index:70;width:min(330px,94vw);max-height:min(430px,78vh);display:flex;flex-direction:column;border-radius:14px;background:var(--card,#fff);border:1px solid var(--line,#E3E8EF);box-shadow:0 14px 40px rgba(0,38,77,.24);overflow:hidden}
.pxpop header{display:flex;align-items:center;gap:8px;padding:9px 12px;background:#00264D;color:#fff;font-weight:700;font-size:.84rem}.pxpop header button{all:unset;cursor:pointer;margin-left:auto;padding:0 6px}
.pxpop input[type=search]{margin:8px 10px 4px;padding:6px 10px;border:1px solid var(--line,#CFD8DC);border-radius:9px;font:inherit;font-size:.82rem}
.pxpop .l{overflow:auto;padding:2px 6px 6px;flex:1}
.pxpop .l label,.pxpop .l a{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;font-size:.82rem;cursor:pointer;color:inherit;text-decoration:none}
.pxpop .l label[hidden],.pxpop .l a[hidden]{display:none}
.pxpop .l label:hover,.pxpop .l a:hover{background:color-mix(in srgb,#00264D 7%,transparent)}.pxpop footer{display:flex;gap:8px;padding:8px 10px;border-top:1px solid var(--line,#EEF1F5)}
.pxq{display:inline-flex;gap:4px;flex-wrap:wrap}.pxempty{padding:26px 10px;text-align:center;color:#78909C}
.pxcard{padding:10px 12px !important}.pxsub{margin:0 0 6px;font-size:.76rem;color:#78909C}
@media(max-width:900px){.pxk{grid-template-columns:repeat(3,minmax(0,1fr))}.pxg{grid-template-columns:minmax(0,1fr)}.pxf{grid-template-columns:auto minmax(0,1fr) auto}.pxf .o{display:none}}
@media(max-width:760px){.pxtt{display:block;max-width:200px;white-space:normal}.pxtt small{display:none}.pxbar .pshrow{flex-wrap:wrap;gap:6px}.pxbar .pshtabs{flex:1 1 100%;order:2;min-width:0}.pxbar .pshact{order:1;margin-left:auto;flex-wrap:wrap;justify-content:flex-end;max-width:100%;gap:6px}.pxbar .pshact .btn{display:inline-flex;padding:6px 10px;font-size:13px}}
@media(max-width:520px){.pxk{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.pxk b{font-size:1.3rem}.pxk button{padding:9px 11px}}
/* รุ่นแผนงาน v2 (เฉพาะ perOn): ไทม์ไลน์ขึ้นบนสุด + ตารางงานที่เหลือแก้สถานะทันที + AI นำเข้าไฟล์/ลิงก์อัปเดตสถานะ */
.pxhero{background:linear-gradient(135deg,#fff 0%,#f5f8ff 100%);border:1px solid #dbe4f2;border-radius:16px;padding:12px 16px 10px;margin-bottom:12px;box-shadow:0 4px 16px rgba(0,38,77,.05)}
.pxhtop{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.pxhtitle{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.pxhtitle h2{margin:0;font-size:1.05rem;color:#00264D;display:inline-flex;align-items:center;gap:6px}
.pxbadge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;font-size:.76rem;font-weight:700;background:color-mix(in srgb,var(--c,#00264D) 12%,transparent);color:var(--c,#00264D)}
.pxhact{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.pxbtnai{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:10px;border:0;background:linear-gradient(135deg,#1d4ed8 0%,#4f46e5 100%);color:#fff;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;box-shadow:0 3px 10px rgba(37,99,235,.28);transition:transform .12s,box-shadow .12s}
.pxbtnai:hover{transform:translateY(-1px);box-shadow:0 5px 14px rgba(37,99,235,.36)}
.pxbtndb{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font:inherit;font-size:.8rem;font-weight:600;cursor:pointer;transition:background .12s,border-color .12s}
.pxbtndb:hover{background:#f1f5f9;border-color:#94a3b8}
.pxkstrip{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.pxkp{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;border:1px solid color-mix(in srgb,var(--c,#64748b) 25%,#e2e8f0);background:#fff;color:#1e293b;font-size:.78rem;font-weight:600;cursor:pointer;transition:all .12s}
.pxkp:hover{border-color:var(--c,#00264D);background:color-mix(in srgb,var(--c,#00264D) 6%,#fff)}
.pxkp.on{background:var(--c,#00264D);color:#fff;border-color:var(--c,#00264D)}
.pxkp b{font-size:.82rem;color:var(--c,#00264D)}.pxkp.on b{color:#fff}
.pxghd{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.pxghd h3{margin:0 !important}
.pxgleg{display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:.74rem;color:#64748b}
.pxgleg span{display:inline-flex;align-items:center;gap:4px}.pxgleg i{width:9px;height:9px;border-radius:3px;display:inline-block}
.pxgtog{display:inline-flex;background:#f1f5f9;border-radius:9px;padding:2px;gap:2px}
.pxgtog button{all:unset;cursor:pointer;padding:3px 10px;border-radius:7px;font-size:.76rem;font-weight:600;color:#475569}
.pxgtog button.on{background:#fff;color:#00264D;box-shadow:0 1px 3px rgba(0,0,0,.1)}
.pxupcell{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.pxupbtn{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:8px;background:linear-gradient(135deg,#eef2ff,#e0e7ff);color:#3730a3;border:1px solid #c7d2fe;font-size:.73rem;font-weight:700;white-space:nowrap;transition:all .12s}
.pxupbtn:hover{background:linear-gradient(135deg,#4f46e5,#2563eb);color:#fff;border-color:transparent}
/* หน้าต่าง AI วิเคราะห์ไฟล์/ลิงก์ & อัปเดตสถานะ */
.pxaim{display:flex;flex-direction:column;gap:12px}
.pxaim-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:10px;border-bottom:1px solid #e2e8f0}
.pxaim-hd h2{margin:0;font-size:1.05rem;color:#0f172a;display:flex;align-items:center;gap:8px}
.pxaim-dots{display:inline-flex;gap:5px;margin-right:4px}.pxaim-dots i{width:10px;height:10px;border-radius:50%;display:inline-block}
.pxaidz{border:2px dashed #93c5fd;border-radius:14px;background:#f8fbff;padding:16px 14px;text-align:center;cursor:pointer;transition:all .15s}
.pxaidz.on,.pxaidz:hover{border-color:#2563eb;background:#eff6ff}
.pxaidz b{display:block;font-size:.88rem;color:#1e3a8a;margin-top:4px}.pxaidz small{color:#64748b;font-size:.75rem}
.pxaifl{display:flex;flex-direction:column;gap:5px;margin-top:6px}
.pxaifi{display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid #e2e8f0;border-radius:9px;background:#fff;font-size:.8rem}
.pxaifi .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
.pxaigrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.pxaif{display:flex;flex-direction:column;gap:4px;font-size:.8rem}
.pxaif>span{font-weight:700;color:#334155}
.pxaif input,.pxaif select,.pxaif textarea{width:100%;box-sizing:border-box;font:inherit;font-size:.84rem;padding:7px 10px;border:1px solid #cbd5e1;border-radius:9px;background:#fff}
.pxaif textarea{resize:vertical}
.pxaif.full{grid-column:1/-1}
.pxaires{border:1px solid #c7d2fe;background:linear-gradient(135deg,#f5f3ff 0%,#eff6ff 100%);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px}
.pxaires-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.pxaires-hd b{color:#3730a3;font-size:.9rem;display:inline-flex;align-items:center;gap:6px}
.pxaisum{background:#fff;border:1px solid #e0e7ff;border-radius:10px;padding:10px 12px;font-size:.84rem;line-height:1.5;color:#1e293b}
.pxaichk{display:flex;align-items:center;gap:8px;font-size:.83rem;font-weight:700;color:#1e3a8a;cursor:pointer;padding:6px 10px;border-radius:9px;background:rgba(255,255,255,.8);border:1px solid #c7d2fe}
.pxaichk input{width:auto !important;margin:0}
.pxaift{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #e2e8f0}
.pxaist{font-size:.8rem;color:#475569;min-height:18px}
@media(max-width:700px){.pxaigrid{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  /* ---------- ข้อมูล : ชีต (list) เป็นหลัก ---------- */
  function applyHub() {
    if (!PLD || !HUB || !HUB.tasks) return;
    const old = Object.fromEntries(PLD.plan.tasks.map((t) => [t.id, t]));
    PLD.plan.tasks = HUB.tasks.map((h) => { const c = h.c, id = String(c.id).trim(), t = Object.assign({ x: [], link: "" }, old[id] || {});
      ["phase", "type", "team", "owner", "task", "purpose", "detail", "law", "deliver", "status", "ev", "prio", "note", "upd"].forEach((k) => (t[k] = String(c[k] == null ? "" : c[k]).trim()));
      t.id = id; t.start = pldIso(c.start); t.due = pldIso(c.due); t.dep = String(c.deps || ""); t.L = h.links || {};
      if (t.L.files && t.L.files[0] && t.L.files[0].u) t.link = t.L.files[0].u;
      t.x = [["เอกสารตัวอย่าง", c.doc], ["ที่มาของงาน", c.src]].filter((x) => x[1] && String(x[1]).trim());
      t.deps = pldT(t.detail + " " + t.note + " " + t.dep, t.id); return t; });
    pldCalc(PLD);
  }
  const sigOf = (H) => JSON.stringify([(H.tasks || []).map((x) => [x.c, ((x.links && x.links.doc) || []).length]), (H.issues || []).map((x) => x.c), (H.subs || []).length]);
  window.hubMerge = function () { applyHub(); if (HUB && HUB.tasks) { PX.sig = sigOf(HUB); PX.at = Date.now(); PX.err = ""; } chip(); };
  function diff(A, B) {
    const out = [], a = Object.fromEntries(((A && A.tasks) || []).map((x) => [String(x.c.id).trim(), x.c])), L = { status: "สถานะ", owner: "ผู้รับผิดชอบ", due: "กำหนดส่ง", prio: "เร่งด่วน", team: "ชุด", note: "หมายเหตุ", task: "งาน" };
    for (const x of B.tasks || []) { const id = String(x.c.id).trim(), o = a[id]; if (!o) { out.push("เพิ่ม " + id); continue; } delete a[id];
      for (const k in L) if (String(o[k] || "") !== String(x.c[k] || "")) { out.push(`${id} ${L[k]}${k === "status" || k === "due" || k === "prio" ? " → " + (x.c[k] || "ว่าง") : ""}`); break; } }
    Object.keys(a).forEach((id) => out.push("ลบ " + id));
    const ni = (B.issues || []).length - ((A && A.issues) || []).length; if (ni > 0) out.push(`ประเด็นใหม่ ${ni}`);
    const ns = (B.subs || []).length - ((A && A.subs) || []).length; if (ns > 0) out.push(`ส่งงานใหม่ ${ns}`);
    return out;
  }
  const editing = () => { if (PX.pop || PX.busy) return true; const md = $("#modal"); if (md && !md.hidden) return true; const a = document.activeElement; return !!(a && a.closest && a.closest("#main") && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) && a.type !== "search"); };
  async function pull(manual) {
    const W = pldWs(); if (PX.pull || PX.busy || !W.url || !W.token) { if (manual && !W.url) toast("ยังไม่ได้เชื่อมสคริปต์ของชีต — หน้านี้อ่านอย่างเดียว"); return; }
    if (!manual && (document.hidden || TAB !== "plan" || editing())) return;
    PX.pull = 1; chip();
    try { const H = await hubCall("list");
      if (!PX.busy) { const sg = sigOf(H), ch = PX.sig && sg !== PX.sig ? diff(HUB, H) : [], first = !PX.sig, same = sg === PX.sig; HUB = H; HUBST = 2; PX.sig = sg; PX.at = Date.now(); PX.err = ""; applyHub();
        if ((first || !same || manual) && TAB === "plan" && !editing()) redraw();
        if (ch.length) toast("อัปเดตจากชีต: " + ch.slice(0, 2).join(" · ") + (ch.length > 2 ? ` +${ch.length - 2}` : "")); else if (manual) toast("ข้อมูลตรงกับชีตแล้ว"); } }
    catch (e) { PX.err = e.message; if (manual) toast("อ่านชีตไม่ได้: " + e.message); }
    PX.pull = 0; chip();
    if (manual) { Object.keys(SHC).forEach((k) => delete SHC[k]); if (TAB === "plan" && /^sh:/.test(PLDV)) redraw(); }
  }
  setInterval(() => pull(false), 45000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - PX.at > 30000) pull(false); });
  function chipH() {
    const W = pldWs(), no = !W.url || !W.token;
    const [c, t, tip] = PX.busy ? [pldY("#EF6C00"), "กำลังบันทึก…", "กำลังบันทึกลงชีต"] : PX.pull ? ["#1565C0", "กำลังอ่านชีต…", ""] : no ? ["#90A4AE", "อ่านอย่างเดียว", "ยังไม่ได้เชื่อมสคริปต์ของชีต จึงแก้ในหน้านี้ไม่ได้ (แก้ในชีตโดยตรง)"] : PX.err ? ["#C62828", "เชื่อมชีตไม่ได้", PX.err] : PX.at ? ["#2E7D32", "ตรงกับชีต " + hm(PX.at), "อ่านชีตล่าสุด " + hm(PX.at) + " น. · ตรวจใหม่ทุก 45 วินาที · กด = อ่านเดี๋ยวนี้"] : ["#90A4AE", "กำลังเชื่อมชีต…", ""];
    return `<button type="button" id="pxSync" class="pxsync${PX.busy || PX.pull ? " spin" : ""}" data-pxx="sync" style="--c:${c}" title="${E(tip)}"><i></i><span>${E(t)}</span></button>`;
  }
  function chip() { const x = $("#pxSync"); if (x) x.outerHTML = chipH(); }
  function redraw() { const y = window.scrollY; if (PX.emb && document.body.contains(PX.emb.host)) pxEmbed(PX.emb.host, PX.emb.gid, PX.emb.only); else pPlan(true); window.scrollTo(0, y); }
  /* ตารางแท็บชีตแบบแก้ไขได้ วางในหน้าอื่น (หน้า บัญชี / บุคคล › คุมบัญชี · เป้าหมาย ; หน้า คำให้การ › ทะเบียนพยาน) — only(b, i) = ตารางในแท็บที่จะแสดง (ผู้ใช้สั่ง 11 ธ.ค. 69 : แผนงานแสดงหัวข้อใหญ่ หัวข้อย่อยอยู่ในเมนูของเรื่องนั้น) */
  function pxEmbed(host, gid, only) {
    if (!host) return; popClose(); PX.emb = { host, gid, only };
    host.innerHTML = `<div class="pld px pxemb">${sheet(gid)}</div>`;
    if (only && PX.sheet) PX.sheet.B.forEach((b, i) => { if (!only(b, i)) { const h = host.querySelector("#pxS" + i); const c = h ? h.closest(".pxcard") : null; if (c) c.remove(); } });
    host.onclick = onClick; sheetWire();
  }
  window.pxEmbed = pxEmbed;
  window.pxEmbedLive = (gid) => { if (PX.emb && String(PX.emb.gid) === String(gid) && document.body.contains(PX.emb.host) && !PX.busy && !document.querySelector(".pxpop, #modal:not([hidden]) .pldm")) pxEmbed(PX.emb.host, PX.emb.gid, PX.emb.only); };

  /* ---------- ผู้ทำรายการ (ลงชื่อในคอลัมน์ อัปเดตล่าสุด ของชีต) ---------- */
  function who(force) {
    return new Promise((res) => {
      if (hubBy() && !force) return res(true);
      const P = (HUB && HUB.people) || []; if (!P.length) return res(true);
      openModal(`<div class="pldm"><h2>ผู้ทำรายการ <button class="ibx" type="button" data-wx="1" title="ปิด">✕</button></h2><p class="muted">เลือกชื่อครั้งเดียว — ใช้ลงชื่อผู้แก้ไขในชีต</p>
        <label class="sbox">${ic("search", 16)}<input type="search" id="pxWq" placeholder="ค้นชื่อ / ยศ" autocomplete="off"></label><div id="pxWl" style="max-height:52vh;overflow:auto;margin-top:8px">${P.map((n) => `<button type="button" class="chip" style="margin:3px" data-wn="${E(n)}">${E(n)}</button>`).join("")}</div></div>`);
      const b = $("#modalBox"); $("#pxWq").oninput = (e) => { const q = e.target.value.trim(); b.querySelectorAll("[data-wn]").forEach((x) => (x.hidden = !!q && !x.dataset.wn.includes(q))); };
      b.onclick = (e) => { const n = e.target.closest("[data-wn]"), x = e.target.closest("[data-wx]"); if (n) { pldLS("cib_pldby", n.dataset.wn); closeModal(); res(true); if (force) redraw(); } else if (x) { closeModal(); res(false); } };
    });
  }

  /* ---------- บันทึกลงชีต ---------- */
  async function save(kind, id, cells) {
    if (!rw()) { toast("หน้านี้อ่านอย่างเดียว (ยังไม่ได้เชื่อมสคริปต์ของชีต)"); return redraw(); }
    if (!(await who())) return redraw();
    const h = kind === "iss" ? hI(id) : hT(id); if (!h) { toast("ไม่พบ " + id + " ในชีต (กดอ่านชีตใหม่)"); return redraw(); }
    const old = {}; Object.keys(cells).forEach((k) => { old[k] = h.c[k]; h.c[k] = /^(start|due|d)$/.test(k) ? be(cells[k]) || cells[k] : cells[k]; });
    applyHub(); PX.busy++; chip(); redraw();
    try { await hubCall(kind === "iss" ? "updateIssue" : "updateTask", { id, cells }); h.c.upd = "เมื่อสักครู่ · " + (hubBy() || "เว็บแอพ"); PX.sig = sigOf(HUB); PX.at = Date.now(); toast(`บันทึก ${id} ลงชีตแล้ว`); }
    catch (e) { Object.assign(h.c, old); applyHub(); toast("บันทึกไม่สำเร็จ: " + e.message); }
    PX.busy--; chip(); if (TAB === "plan" && !PX.pop) redraw();
  }

  /* ---------- หน้าต่างเล็ก (ผู้รับผิดชอบ / เอกสาร) ---------- */
  function popOut(e) { if (PX.pop && !PX.pop.contains(e.target)) popClose(); }
  function popClose() { if (PX.pop) { PX.pop.remove(); PX.pop = null; document.removeEventListener("mousedown", popOut, true); } }
  function pop(btn, html) {
    popClose(); const d = document.createElement("div"); d.className = "pxpop"; d.innerHTML = html; document.body.appendChild(d); PX.pop = d;
    const r = btn.getBoundingClientRect(), w = d.offsetWidth, hh = d.offsetHeight;
    d.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left)) + "px"; d.style.top = (r.bottom + hh + 8 > innerHeight ? Math.max(6, r.top - hh - 6) : r.bottom + 6) + "px";
    setTimeout(() => document.addEventListener("mousedown", popOut, true), 0);
    const q = d.querySelector("input[type=search]"); if (q) { q.oninput = () => { const v = q.value.trim().toLowerCase(); d.querySelectorAll(".l > *").forEach((x) => (x.hidden = !!v && !x.textContent.toLowerCase().includes(v))); }; if (innerWidth > 760) q.focus(); }
    d.querySelector("[data-px]").onclick = popClose; return d;
  }
  function ownPop(btn, kind, id) {
    const h = kind === "iss" ? hI(id) : hT(id); if (!h) return; const cu = own(h.c.owner), P = (HUB.people || []).slice(), one = kind === "iss";
    cu.forEach((x) => { if (!P.includes(x)) P.unshift(x); }); P.sort((a, b) => cu.includes(b) - cu.includes(a));
    const d = pop(btn, `<header>${E(id)} · ผู้รับผิดชอบ <button type="button" data-px="1">✕</button></header><input type="search" placeholder="ค้นชื่อ / ยศ" autocomplete="off">
      <div class="l">${P.map((n) => `<label><input type="${one ? "radio" : "checkbox"}" name="pxo" value="${E(n)}"${cu.includes(n) ? " checked" : ""}> ${E(n)}</label>`).join("")}</div>
      <footer><button type="button" class="btn sm" data-ok="1">บันทึกลงชีต</button><button type="button" class="btn o sm" data-clr="1">ล้าง</button></footer>`);
    d.querySelector("[data-clr]").onclick = () => d.querySelectorAll("input[name=pxo]").forEach((x) => (x.checked = false));
    d.querySelector("[data-ok]").onclick = () => { const v = [...d.querySelectorAll("input[name=pxo]:checked")].map((x) => x.value).join(", "); popClose(); if (v !== cu.join(", ")) save(kind, id, { owner: v }); };
  }
  /* เอกสารชุดสอบปากคำ : จัดกลุ่มตามชื่อบุคคล แล้วแยกป้ายตามชนิด (ร่างคำให้การ / ประเด็นคำถาม / แนบท้าย) ; เอกสารอื่นแสดงชื่อเต็ม ไม่ตัดท้าย */
  const DOCK = [["ร่างคำให้การ", ""], ["ประเด็นคำถาม", " q"], ["แนบท้าย", " x"], ["บันทึกชี้แจง", " x"], ["คำให้การเพิ่มเติม", ""], ["ประเด็นคำถามเพิ่มเติม", " q"], ["แนบท้ายเพิ่มเติม", " x"]], DKX = { "ประเด็นคำถาม": 1, "เอกสารแนบท้าย": 2, "บันทึกชี้แจง": 3, "คำให้การเพิ่มเติม": 4, "ประเด็นคำถามเพิ่มเติม": 5, "เอกสารแนบท้ายเพิ่มเติม": 6 };
  function docGrp(D) {                                                    // D = [{t ชื่อ, u ลิงก์}]
    const G = new Map(), O = [];
    D.forEach((x) => { const a = x.t.match(/^ร่างคำให้การ\s+(.+?)\s+[—–-]\s+(คำให้การเพิ่มเติม|ประเด็นคำถามเพิ่มเติม|เอกสารแนบท้ายเพิ่มเติม|ประเด็นคำถาม|เอกสารแนบท้าย|บันทึกชี้แจง)\s*(.*)$/), b = a ? null : x.t.match(/^ร่างคำให้การ\s+(.+?)\s*\(ส\s*[๐-๙\d].*\)$/);
      if (!a && !b) return O.push(x); const n = (a || b)[1]; if (!G.has(n)) G.set(n, []);
      G.get(n).push({ u: x.u, t: x.t, k: !a ? 0 : DKX[a[2]], s: a ? a[3] : "" }); });
    const A = (x, l, c) => (x.u ? `<a class="pxdoc${c}" href="${E(x.u)}" target="_blank" rel="noopener" title="${E(x.t)}">${ic("doc", 13)} ${E(l)}</a>` : `<span class="muted">${E(x.t)}</span>`);
    return [...G].map(([n, R]) => `<div class="pxdg">${window.ppOpen ? `<b><button type="button" class="pxdn" data-p1n="${E(n)}" title="ดูรายละเอียดบุคคล">${E(n)} ›</button></b>` : `<b>${E(n)}</b>`}${R.sort((x, y) => x.k - y.k).map((x) => A(x, DOCK[x.k][0] + ((x.k === 2 || x.k === 6) && x.s ? " " + x.s : ""), DOCK[x.k][1])).join("")}</div>`).join("")
      + O.map((x) => `<div class="pxdg">${A(x, x.t, " w")}</div>`).join("");
  }
  function docPop(btn, id) {
    const t = PLD.plan.tasks.find((x) => x.id === id); if (!t) return; const D = (t.L && t.L.doc) || [], F = (t.L && t.L.files) || [];
    pop(btn, `<header>${E(id)} · เอกสาร ${D.length} ฉบับ <button type="button" data-px="1">✕</button></header>${D.length > 7 ? `<input type="search" placeholder="ค้นชื่อเอกสาร" autocomplete="off">` : ""}
      <div class="l pxdl">${docGrp(D)}${F.filter((x) => x.u).map((x) => `<a href="${E(x.u)}" target="_blank" rel="noopener">${ic("ext", 15)} โฟลเดอร์ไฟล์งาน</a>`).join("")}</div>`);
  }

  /* ---------- ชิ้นส่วนในตาราง ---------- */
  const selH = (f, kind, id, L, v, colF, lite) => `<select class="pxsel${lite ? " lt" : ""}" data-pxf="${f}" data-pxk="${kind}" data-id="${E(id)}" style="--c:${colF(v)}"${rw() ? "" : " disabled"}>${(L.includes(v) || !v ? [] : [v]).concat(f === "prio" || !v ? [""] : []).concat(L).map((x) => `<option value="${E(x)}"${x === v ? " selected" : ""}>${E(x || "—")}</option>`).join("")}</select>`;
  const stSel = (t) => selH("status", "task", t.id, pldStL(HUB && HUB.status), t.status, pldStC);
  const prSel = (t) => selH("prio", "task", t.id, (HUB && HUB.prio) || ["ด่วนมาก", "ด่วน", "ปกติ"], t.prio, (v) => PLD_PRIO[v] || "#78909C", 1);
  const dueC = (t) => (t.status === PLD_NA ? "#90A4AE" : t.status === "เสร็จสิ้น" ? "#2E7D32" : t.over ? "#C62828" : t.today ? pldY("#D84315") : t.soon ? pldY("#EF6C00") : "#607D8B");
  const dueP = (t) => { const s = pldLeft(t); return s ? `<span class="pxdue" style="--c:${dueC(t)}">${E(s)}</span>` : ""; };
  const ownH = (kind, id, s) => { const o = own(s); return `<button type="button" class="pxo" data-pxe="owner" data-pxk="${kind}" data-id="${E(id)}" title="${E(o.join(", ") || "ระบุผู้รับผิดชอบ")}"${rw() ? "" : " disabled"}>${o.length ? `<span>${E(short(o[0]))}</span>${o.length > 1 ? `<span>+${o.length - 1}</span>` : ""}` : rw() ? "<em>＋ ระบุ</em>" : '<span class="muted">—</span>'}</button>`; };
  const docH = (t) => { const D = (t.L && t.L.doc) || [], f = t.link, x = t.x.find(([h]) => /^เอกสารตัวอย่าง/.test(h));
    return (D.length === 1 ? `<a class="pxdoc" href="${E(D[0].u)}" target="_blank" rel="noopener" title="${E(D[0].t)}">${ic("doc", 13)} เปิด</a>` : D.length ? `<button type="button" class="pxdoc" data-pxe="docs" data-id="${E(t.id)}">${ic("doc", 13)} ${D.length} ฉบับ</button>` : x ? `<span class="muted" title="${E(x[1])} — ลิงก์เปิดได้เมื่อเชื่อมชีต">${ic("doc", 13)}</span>` : "")
      + (f ? ` <a class="pxdoc f" href="${E(f)}" target="_blank" rel="noopener" title="โฟลเดอร์ไฟล์งานใน Drive">${ic("ext", 13)}</a>` : ""); };

  /* ---------- ไทม์ไลน์ (กรองเฉพาะงานที่เหลือ หรือทุกงาน) ---------- */
  function ganttH(S, onlyOpen) {
    if (!onlyOpen) return pldGantt(S);
    const sub = Object.assign({}, S, { plan: Object.assign({}, S.plan, { tasks: S.plan.tasks.filter((t) => !pldEnd(t)) }) });
    return sub.plan.tasks.length ? pldGantt(sub) : '<p class="pxempty">ไม่มีงานค้างในไทม์ไลน์ — ทุกงานดำเนินการเสร็จสิ้นแล้ว</p>';
  }

  /* ---------- ภาพรวม ---------- */
  function home() {
    const S = PLD, P = DB.plan, T = S.plan.tasks, n = S.cnt, done = n["เสร็จสิ้น"] || 0, na = n[PLD_NA] || 0, nT = n.total - na, pct = nT ? Math.round((done / nT) * 100) : 0;
    const open = T.filter((t) => !pldEnd(t)), over = open.filter((t) => t.over), soon = open.filter((t) => t.today || t.soon), no = open.filter((t) => !own(t.owner).length), doing = T.filter((t) => t.status === "กำลังดำเนินการ");
    const K = [["", "งานทั้งหมด", nT, `เสร็จ ${done} · ${pct}%${na ? ` · ไม่ต้องทำ ${na}` : ""}`, "#00264D"], ["doing", "กำลังทำ", doing.length, "", "#1565C0"], ["over", "เลยกำหนด", over.length, "", over.length ? "#C62828" : "#90A4AE"], ["soon", "ส่งใน 3 วัน", soon.length, "", soon.length ? pldY("#EF6C00") : "#90A4AE"], ["noown", "ยังไม่มีผู้รับผิดชอบ", no.length, "", no.length ? pldY("#6A1B9A") : "#90A4AE"]];
    const rank = (t) => (t.over ? 0 : t.today ? 1 : t.soon ? 2 : t.status === "กำลังดำเนินการ" ? 3 : 4), pr = (t) => (t.prio === "ด่วนมาก" ? 0 : t.prio === "ด่วน" ? 1 : 2);
    const F = open.slice().sort((a, b) => rank(a) - rank(b) || String(a.due || "9").localeCompare(String(b.due || "9")) || pr(a) - pr(b)).slice(0, 7);
    const TM = new Map(); T.filter((t) => t.status !== PLD_NA).forEach((t) => (own(t.team).length ? own(t.team) : ["(ยังไม่ระบุชุด)"]).forEach((k) => { const v = TM.get(k) || { n: 0, d: 0, g: 0, o: 0 }; v.n++; if (t.status === "เสร็จสิ้น") v.d++; else if (t.over) v.o++; else if (t.status === "กำลังดำเนินการ") v.g++; TM.set(k, v); }));
    const B = P.brief, NW = (P.news && P.news.items) || [], nNew = NW.filter((x) => x.found === S.td).length, ol = (a) => (a && a.length ? `<ol>${a.map((x) => `<li>${pldLink(x)}</li>`).join("")}</ol>` : "");
    const brief = B ? `${(B.focus || []).length ? `<div class="pldf">${B.focus.map((f) => `<div class="pldfi"><div class="pldfh">${f.t ? pldChipId(f.t) : ""}<b>${E(f.title)}</b></div>${f.why ? `<p class="muted">${pldLink(f.why)}</p>` : ""}${ol(f.steps)}</div>`).join("")}</div>` : ""}
      ${(B.next || []).length ? `<h3>ขั้นต่อไป</h3>${ol(B.next)}` : ""}${(B.risks || []).length ? `<h3>ข้อควรระวัง</h3><ul>${B.risks.map((x) => `<li>${pldLink(x)}</li>`).join("")}</ul>` : ""}${(B.progress || []).length ? `<h3>ความคืบหน้า</h3><ul>${B.progress.map((x) => `<li>${pldLink(x)}</li>`).join("")}</ul>` : ""}
      <p class="pldsrc muted">เขียนโดย AI ${E(B.made || "")} — ข้อเสนอให้ทีมพิจารณา ต้องตรวจทาน</p>` : "";

    /* รุ่นพิเศษ (เฉพาะ perOn): เอาไทม์ไลน์ขึ้นบนสุด + ตารางงานที่เหลือแก้สถานะได้ทันที + ปุ่มส่งไฟล์/ลิงก์ให้ AI เรียนรู้และอัปเดตสถานะอัตโนมัติ */
    if (isP2()) {
      const Sth = xtS("pxth"), actK = Sth.f.k ? [...Sth.f.k][0] || "" : "";
      const KP = [
        ["open", "เหลืองานต้องทำ", open.length, typeof perOn === "function" && perOn() ? "#0B3A66" : "#D97706"],
        ["over", "เลยกำหนด", over.length, over.length ? "#C62828" : "#94A3B8"],
        ["soon", "ส่งใน 3 วัน", soon.length, soon.length ? "#EA580C" : "#94A3B8"],
        ["doing", "กำลังดำเนินการ", doing.length, "#1565C0"],
        ["noown", "ยังไม่ระบุผู้รับผิดชอบ", no.length, no.length ? "#6A1B9A" : "#94A3B8"],
        ["done", `เสร็จสิ้น (${pct}%)`, done, "#2E7D32"],
        ["", "ทุกงาน", nT, "#00264D"]
      ];
      return `<div class="pxhero">
          <div class="pxhtop">
            <div class="pxhtitle">
              <h2>${ic("plan", 18)} แผนการดำเนินงาน</h2>
              <span class="pxbadge" style="--c:${open.length ? smc("blu", "#D97706") : "#2E7D32"}">${open.length ? `เหลือต้องทำ ${fmt0(open.length)} งาน` : "ครบทุกงานแล้ว"}</span>
              ${over.length ? `<span class="pxbadge" style="--c:#C62828">เลยกำหนด ${fmt0(over.length)}</span>` : ""}
              <span class="pxbadge" style="--c:#2E7D32">เสร็จ ${fmt0(done)}/${fmt0(nT)} (${pct}%)</span>
            </div>
            <div class="pxhact">
              <button type="button" class="pxbtnai" data-pxaiup="" title="อัปโหลดไฟล์หรือวางลิงก์ ให้ AI วิเคราะห์ว่าเกี่ยวกับงานใดและอัปเดตสถานะในชีตให้อัตโนมัติ">✨ ส่งไฟล์ / ใส่ลิงก์ (AI อัปเดตสถานะ)</button>
              <button type="button" class="pxbtndb" data-pxgodb="intk" title="ไปหน้าอัปโหลดไฟล์ทั้งโฟลเดอร์และจัดการแหล่งข้อมูล">${ic("upload", 14)} หน้าอัปโหลดแหล่งข้อมูล</button>
            </div>
          </div>
          <div class="pxprog" style="margin:8px 0 6px" title="${PLD_ORD.map((k) => `${k} ${n[k] || 0}`).join(" · ")}">${PLD_ORD.map((k) => (n[k] ? `<i style="flex:${n[k]};background:${pldStC(k)}"></i>` : "")).join("")}</div>
          <div class="pxkstrip">${KP.map(([k, l, v, c]) => `<button type="button" class="pxkp${actK === k && !(Sth.f.tm && Sth.f.tm.size) ? " on" : ""}" data-pxkpi="${k}" style="--c:${c}"><span>${l}</span><b>${fmt0(v)}</b></button>`).join("")}</div>
        </div>
        <div class="card pxc" style="margin-bottom:12px">
          <div class="pxghd">
            <h3>${ic("cal", 16)} ไทม์ไลน์งาน <small class="muted" style="font-weight:400">กดแถบเพื่อดูรายละเอียดงาน</small></h3>
            <div class="pxgleg">
              <span><i style="background:#2E7D32"></i>เสร็จสิ้น</span>
              <span><i style="background:#1565C0"></i>กำลังทำ</span>
              <span><i style="background:#C62828"></i>เลยกำหนด</span>
              <span><i style="background:#90A4AE"></i>รอดำเนินการ</span>
              <span style="color:#C62828;font-weight:700">│ วันนี้</span>
            </div>
            <div class="pxgtog">
              <button type="button" class="${!PX.gtOpen ? "on" : ""}" data-pxgt="all">ทุกงาน (${fmt0(nT)})</button>
              <button type="button" class="${PX.gtOpen ? "on" : ""}" data-pxgt="open">เฉพาะงานที่เหลือ (${fmt0(open.length)})</button>
            </div>
          </div>
          ${ganttH(S, PX.gtOpen)}
        </div>
        <div class="card pxcard" style="margin-bottom:12px"><div id="pxHomeT"></div></div>
        ${B && B.headline ? `<p class="pxhl">${ic("bulb", 16)}<span>${pldLink(B.headline)}</span></p>` : ""}
        <div class="pxg">
          <div class="card pxc"><h3>${ic("user", 16)} ความคืบหน้าตามชุด</h3>${[...TM].map(([k, v]) => `<div class="pxtm" data-pxteam="${E(k)}"><b>${E(k)}</b><small>${v.d}/${v.n}${v.o ? ` · <span style="color:#C62828">เลย ${v.o}</span>` : ""}</small><span class="bar">${v.d ? `<i style="flex:${v.d};background:#2E7D32"></i>` : ""}${v.g ? `<i style="flex:${v.g};background:#1565C0"></i>` : ""}${v.o ? `<i style="flex:${v.o};background:#C62828"></i>` : ""}<i style="flex:${v.n - v.d - v.g - v.o}"></i></span></div>`).join("")}</div>
          <div class="card pxc"><h3>${ic("bell", 16)} ความเคลื่อนไหว</h3><div class="pxq">${NW.length ? `<button type="button" class="chip" data-psgo="news">ข่าว ${NW.length}${nNew ? ` · ใหม่ ${nNew}` : ""}</button>` : ""}${HUB && HUB.issues ? `<button type="button" class="chip" data-psgo="is">ประเด็น ${HUB.issues.length}</button>` : ""}${HUB && HUB.subs ? `<button type="button" class="chip" data-psgo="hub">ส่งงานแล้ว ${HUB.subs.length}</button>` : ""}<button type="button" class="chip" data-pxgodb="db">${ic("db", 13)} แหล่งข้อมูล & เอกสาร</button></div></div>
        </div>
        ${linksH()}
        ${brief ? accd(`${ic("bulb", 16)} สรุปประจำวัน (AI)`, E(dTh(B.date)), brief) : ""}
        ${(P.chg || []).length ? accd(`${ic("clock", 16)} เปลี่ยนแปลงจากรอบก่อน`, `${P.chg.length} รายการ`, `<ul class="pldchg">${P.chg.map((c) => `<li>${pldLink(c.s)}</li>`).join("")}</ul>`) : ""}`;
    }

    return `<div class="pxk">${K.map(([k, l, v, s, c]) => `<button type="button" data-pxkpi="${k}" style="--c:${c}"><b>${fmt0(v)}</b><span>${l}</span>${s ? `<small>${s}</small>` : ""}</button>`).join("")}</div>
      <div class="pxprog" title="${PLD_ORD.map((k) => `${k} ${n[k] || 0}`).join(" · ")}">${PLD_ORD.map((k) => (n[k] ? `<i style="flex:${n[k]};background:${pldStC(k)}"></i>` : "")).join("")}</div>
      ${B && B.headline ? `<p class="pxhl">${ic("bulb", 16)}<span>${pldLink(B.headline)}</span></p>` : ""}
      <div class="pxg"><div class="card pxc"><h3>${ic("plan", 16)} ต้องทำก่อน <button type="button" class="chip r" data-pxkpi="">ดูทุกงาน</button></h3>
          ${F.length ? F.map((t) => `<div class="pxf" data-pldt="${E(t.id)}">${pldChip(t)}<span class="t" title="${E(t.task)}">${E(t.task)}</span><span class="o">${E(own(t.owner).map(short).slice(0, 2).join(", ") || "ยังไม่ระบุ")}</span><span>${dueP(t) || `<span class="pxdue">${E(t.due ? dTh(t.due) : "ไม่กำหนดวัน")}</span>`}</span></div>`).join("") : '<p class="pxempty">ไม่มีงานค้าง</p>'}</div>
        <div><div class="card pxc"><h3>${ic("user", 16)} ตามชุด</h3>${[...TM].map(([k, v]) => `<div class="pxtm" data-pxteam="${E(k)}"><b>${E(k)}</b><small>${v.d}/${v.n}${v.o ? ` · <span style="color:#C62828">เลย ${v.o}</span>` : ""}</small><span class="bar">${v.d ? `<i style="flex:${v.d};background:#2E7D32"></i>` : ""}${v.g ? `<i style="flex:${v.g};background:#1565C0"></i>` : ""}${v.o ? `<i style="flex:${v.o};background:#C62828"></i>` : ""}<i style="flex:${v.n - v.d - v.g - v.o}"></i></span></div>`).join("")}</div>
          ${NW.length || (HUB && HUB.issues) ? `<div class="card pxc" style="margin-top:12px"><h3>${ic("bell", 16)} ความเคลื่อนไหว</h3><div class="pxq">${NW.length ? `<button type="button" class="chip" data-psgo="news">ข่าว ${NW.length}${nNew ? ` · ใหม่ ${nNew}` : ""}</button>` : ""}${HUB && HUB.issues ? `<button type="button" class="chip" data-psgo="is">ประเด็น ${HUB.issues.length}</button>` : ""}${HUB && HUB.subs ? `<button type="button" class="chip" data-psgo="hub">ส่งงานแล้ว ${HUB.subs.length}</button>` : ""}</div></div>` : ""}</div></div>
      ${linksH()}
      <div class="card pxc" style="margin-top:12px"><h3>${ic("cal", 16)} ไทม์ไลน์</h3>${pldGantt(S)}</div>
      ${brief ? accd(`${ic("bulb", 16)} สรุปประจำวัน (AI)`, E(dTh(B.date)), brief) : ""}
      ${(P.chg || []).length ? accd(`${ic("clock", 16)} เปลี่ยนแปลงจากรอบก่อน`, `${P.chg.length} รายการ`, `<ul class="pldchg">${P.chg.map((c) => `<li>${pldLink(c.s)}</li>`).join("")}</ul>`) : ""}`;
  }

  /* หัวข้อที่เกี่ยวข้อง : แผนงานแสดงเฉพาะหัวข้อใหญ่ (งาน / ประเด็น / ข่าว) — เรื่องย่อยเป็นการ์ดสรุป 1 บรรทัด กด = ไปเมนูของเรื่องนั้น (ผู้ใช้สั่ง 11 ธ.ค. 69 ; ห้ามตัดฟังก์ชัน — ทุกเรื่องยังเปิดได้จากการ์ด / เมนู เพิ่มเติม) */
  /* เว็บที่เปิด perOn : หัวข้อที่เกี่ยวข้องแบบย่อ (ผู้ใช้สั่ง 20 ธ.ค. 69 "หัวข้อที่เกี่ยวข้องซ้ำซ้อนเกินไป") — กล่องเดียว แยกแถวตามหน้าที่ใช้ข้อมูลนั้น
     ปุ่มเล็กชื่อ + จำนวน (กด = ที่เดิมทุกปุ่ม data-psht) ; ข้อความสรุปยาวอยู่ใน title ; หัวข้อใดไม่เข้ากลุ่ม = แถว อื่น ๆ (ไม่ตัดหัวข้อใดทิ้ง) */
  function linksC(T, sum) {
    const cnt = (k) => String(sum[k] || (/^sh:/.test(k) ? (() => { const t = DB.plan.tabs.find((x) => "sh:" + x.gid === k), n = t ? pshBlocks(pshRows(t.gid)).reduce((a, b) => a + b.rows.length, 0) : 0; return n ? `${fmt0(n)} แถว` : ""; })() : ""));
    const G = [["บัญชี / บุคคล", "acct", /บัญชี|เป้าหมาย|บุคคล|ผู้บริจาค|ผู้ต้องหา/], ["คำให้การ / พยาน", "wit", /พยาน|คำให้การ/], ["สำนวน / ประเด็น", "iss", /กระทบยอด|องค์ประกอบ|ประเด็น|ข้อต่อสู้|สถานที่|ประชุม|คำสั่งการ/], ["งานทีม", "", /ส่งงาน|รอส่ง/]], R = G.map(() => []), O = [];
    T.forEach((x) => { const l0 = x[1].split(" → ")[0], i = x[0] === "hub" || x[0] === "pend" ? 3 : G.findIndex((g) => g[2].test(l0)); (i >= 0 ? R[i] : O).push([x[0], l0, cnt(x[0])]); });
    const chip = ([k, l, s]) => { const n = (s.match(/^[\d,]+\s*\S*/) || [""])[0]; return `<button type="button" class="pxlk pxlc" data-psht="${E(k)}" title="${E(l + (s ? " — " + s : ""))}"><b>${E(l)}</b>${n ? `<small>${E(n)}</small>` : ""}</button>`; };
    const rows = [...G.map((g, i) => [g, R[i]]), [["อื่น ๆ", ""], O]].filter(([, L]) => L.length);
    return `<div class="card pxc" style="margin-top:12px"><h3>${ic("link", 16)} ข้อมูลในชีตแผนงาน ${typeof infoI === "function" ? infoI("กดชื่อ = เปิดข้อมูลนั้น · กดหัวแถว = ไปหน้าที่ใช้ข้อมูล") : ""}</h3>
      <div class="pxlg">${rows.map(([[l, go], L]) => `<div class="pxlr">${go && !(window.navNA && navNA(go)) ? `<button type="button" class="pxlh" data-go="${go}">${E(l)} ›</button>` : `<span class="pxlh">${E(l)}</span>`}<div>${L.map(chip).join("")}</div></div>`).join("")}</div></div>`;
  }
  if (!document.getElementById("pxlcCss")) { const st_ = document.createElement("style"); st_.id = "pxlcCss"; st_.textContent = `.pxlg{display:flex;flex-direction:column;gap:6px}.pxlr{display:grid;grid-template-columns:150px 1fr;gap:8px;align-items:start;padding:6px 0;border-top:1px solid var(--line,#e6ebf1)}.pxlr:first-child{border-top:0}.pxlh{all:unset;cursor:pointer;font-weight:700;font-size:.86rem;color:var(--ink,#1D2B3A);padding-top:5px}span.pxlh{cursor:default}.pxlh:hover{color:#0A6CFF}.pxlr>div{display:flex;flex-wrap:wrap;gap:6px}.pxlk.pxlc{display:inline-flex;align-items:baseline;gap:6px;padding:3px 11px;border-radius:999px;width:auto;min-width:0;min-height:0;line-height:1.35}.pxlk.pxlc b{font-size:.82rem;font-weight:600}.pxlk.pxlc small{font-size:.74rem;color:var(--mut,#607D8B)}@media(max-width:640px){.pxlr{grid-template-columns:1fr}}`; document.head.appendChild(st_); }
  function linksH() {
    const T = tabsX().more, sum = window.accHubSum ? accHubSum() : {}, na = (k) => window.navNA && navNA(k);
    if (typeof perOn === "function" && perOn()) return T.length ? linksC(T, sum) : "";
    const C = T.map(([k, l, i]) => { const l0 = l.split(" → ")[0], s = sum[k] || (/^sh:/.test(k) ? (() => { const t = DB.plan.tabs.find((x) => "sh:" + x.gid === k), n = t ? pshBlocks(pshRows(t.gid)).reduce((a, b) => a + b.rows.length, 0) : 0; return n ? `${fmt0(n)} แถว` : ""; })() : "");
      const where = /^go:(ctl|tgt)/.test(k) ? "หน้า บัญชี / บุคคล" : k === "go:wit" ? "หน้า คำให้การ" : /^sh:|^hub$|^pend$/.test(k) ? "" : "เมนู " + l0;
      return `<button type="button" class="pxlk" data-psht="${E(k)}">${ic(i, 18)}<span><b>${E(l0)}</b>${s ? `<small>${E(s)}</small>` : ""}</span>${where ? `<em>${E(where)} ›</em>` : "<em>›</em>"}</button>`; });
    return C.length ? `<div class="card pxc" style="margin-top:12px"><h3>${ic("link", 16)} หัวข้อที่เกี่ยวข้อง <small class="muted" style="font-weight:400">กด = ไปหน้าของเรื่องนั้น</small></h3><div class="pxlks">${C.join("")}</div></div>` : "";
  }

  /* ---------- ตารางงาน ---------- */
  function tasks(hostSel, tblId) {
    const id = tblId || "pxt", host = $(hostSel || "#pxT"); if (!host) return;
    const T = PLD.plan.tasks, me = hubBy(), p2 = isP2();
    if (id === "pxth" && !PX.homeInit) { PX.homeInit = true; xtSet("pxth", "k", "open", true); }
    const S = xtS(id), K = S.f.k || new Set();
    const flags = (t) => { const a = []; if (!pldEnd(t)) { a.push("open"); if (t.over) a.push("over"); if (t.today || t.soon) a.push("soon"); if (!own(t.owner).length) a.push("noown"); } if (t.status === "กำลังดำเนินการ") a.push("doing"); if (t.status === "เสร็จสิ้น") a.push("done"); if (me && own(t.owner).includes(me)) a.push("mine"); return a; };
    const Q = p2
      ? [["open", "งานที่เหลือต้องทำ"], ["over", "เลยกำหนด"], ["soon", "ส่งใน 3 วัน"], ["doing", "กำลังทำ"], ["mine", "งานของฉัน"], ["done", "เสร็จสิ้น"]].filter(([k]) => k !== "mine" || me)
      : [["over", "เลยกำหนด"], ["soon", "ส่งใน 3 วัน"], ["noown", "ยังไม่มีผู้รับผิดชอบ"], ["mine", "งานของฉัน"]].filter(([k]) => k !== "mine" || me);
    const barBtns = Q.map(([k, l]) => `<button type="button" class="chip xtch${K.has(k) ? " on" : ""}" data-pxq="${k}" data-pxtid="${id}">${l} ${T.filter((t) => flags(t).includes(k)).length}</button>`).join("")
      + (p2 ? `<button type="button" class="chip xtch${!K.size ? " on" : ""}" data-pxq="" data-pxtid="${id}">ทั้งหมด ${T.length}</button>` : "");
    const cols = p2
      ? [
          ["รหัส", (t) => t.id, "t", (t) => pldChip(t)],
          ["สิ่งที่ต้องดำเนินการ", (t) => t.task, "t", (t) => `<span class="pxtt"><b>${E(t.task)}</b><small>${E([t.phase, own(t.team).join(", ")].filter(Boolean).join(" · "))}</small></span>`],
          ["สถานะ (กดเปลี่ยนได้)", (t) => t.status, "t", stSel],
          ["กำหนดส่ง", (t) => t.due, "d", (t) => `<button type="button" class="pxdt" data-pxe="due" data-id="${E(t.id)}"${rw() ? "" : " disabled"}><span>${E(t.due ? dTh(t.due) : "—")}</span>${dueP(t)}<input type="date" data-pxf="due" data-pxk="task" data-id="${E(t.id)}" value="${E(t.due)}" tabindex="-1"></button>`],
          ["ผู้รับผิดชอบ", (t) => t.owner, "t", (t) => ownH("task", t.id, t.owner)],
          ["เร่งด่วน", (t) => t.prio, "t", prSel],
          ["ส่งไฟล์ / ลิงก์ (AI)", (t) => ((t.L && t.L.doc) || []).map((x) => x.t).join(" ; "), "t", (t) => `<div class="pxupcell"><button type="button" class="pxupbtn" data-pxaiup="${E(t.id)}" title="แนบไฟล์หรือวางลิงก์สำหรับงาน ${E(t.id)} ให้ AI วิเคราะห์และอัปเดตสถานะอัตโนมัติ">✨ ส่งไฟล์/ลิงก์</button>${docH(t)}</div>`],
          ["หมายเหตุ", (t) => t.note, "t", (t) => `<div class="pxnote${t.note ? "" : " e"}" data-pxe="note" data-id="${E(t.id)}" title="${E(t.note || "")}">${E(t.note || (rw() ? "＋ หมายเหตุ" : ""))}</div>`],
          ["ระยะ", (t) => t.phase, "t", null, "xl"], ["หมวด", (t) => t.type, "t", null, "xl"], ["ชุด", (t) => t.team, "t", null, "xl"], ["เป้าหมาย", (t) => t.purpose, "t", null, "xl"], ["วิธีทำ", (t) => t.detail, "t", null, "xl"],
          ["เริ่ม", (t) => t.start, "d", null, "xl"], ["ผลงานที่ต้องส่ง", (t) => t.deliver, "t", null, "xl"], ["ฐานกฎหมาย", (t) => t.law, "t", null, "xl"], ["อัปเดตล่าสุด", (t) => t.upd, "t", null, "xl"]
        ]
      : [
          ["รหัส", (t) => t.id, "t", (t) => pldChip(t)],
          ["งาน", (t) => t.task, "t", (t) => `<span class="pxtt"><b>${E(t.task)}</b><small>${E([t.phase, own(t.team).join(", ")].filter(Boolean).join(" · "))}</small></span>`],
          ["ผู้รับผิดชอบ", (t) => t.owner, "t", (t) => ownH("task", t.id, t.owner)],
          ["กำหนดส่ง", (t) => t.due, "d", (t) => `<button type="button" class="pxdt" data-pxe="due" data-id="${E(t.id)}"${rw() ? "" : " disabled"}><span>${E(t.due ? dTh(t.due) : "—")}</span>${dueP(t)}<input type="date" data-pxf="due" data-pxk="task" data-id="${E(t.id)}" value="${E(t.due)}" tabindex="-1"></button>`],
          ["เร่งด่วน", (t) => t.prio, "t", prSel], ["สถานะ", (t) => t.status, "t", stSel],
          ["เอกสาร", (t) => ((t.L && t.L.doc) || []).map((x) => x.t).join(" ; ") || (t.x.find(([h]) => /^เอกสารตัวอย่าง/.test(h)) || ["", ""])[1], "t", docH],
          ["หมายเหตุ", (t) => t.note, "t", (t) => `<div class="pxnote${t.note ? "" : " e"}" data-pxe="note" data-id="${E(t.id)}" title="${E(t.note || "")}">${E(t.note || (rw() ? "＋ หมายเหตุ" : ""))}</div>`],
          ["ระยะ", (t) => t.phase, "t", null, "xl"], ["หมวด", (t) => t.type, "t", null, "xl"], ["ชุด", (t) => t.team, "t", null, "xl"], ["เป้าหมาย", (t) => t.purpose, "t", null, "xl"], ["วิธีทำ", (t) => t.detail, "t", null, "xl"],
          ["เริ่ม", (t) => t.start, "d", null, "xl"], ["ผลงานที่ต้องส่ง", (t) => t.deliver, "t", null, "xl"], ["ฐานกฎหมาย", (t) => t.law, "t", null, "xl"], ["อัปเดตล่าสุด", (t) => t.upd, "t", null, "xl"]
        ];
    xtMount(host, { id, title: id === "pxth" ? "ตารางงาน (กดแก้สถานะได้ทันที)" : "งาน", ph: "ค้นหางาน / ผู้รับผิดชอบ / รหัส", rows: T, xl: ["แผนงาน - ตารางงาน"], sort0: id === "pxth" ? [[3, 1], [0, 1]] : [[0, 1]],
      search: (t) => [t.id, t.task, t.purpose, t.detail, t.owner, t.team, t.note, t.phase, t.type].join(" "),
      barX: barBtns, cols,
      facets: [["st", "ทุกสถานะ", (t) => t.status, PLD_ORD.map((k) => [k, k, pldStC(k)])], ["tm", "ทุกชุด", (t) => (own(t.team).length ? own(t.team) : ["(ยังไม่ระบุ)"])], ["ow", "ทุกผู้รับผิดชอบ", (t) => (own(t.owner).length ? own(t.owner) : ["(ยังไม่ระบุ)"])], ["ph", "ทุกระยะ", (t) => t.phase || "(ไม่ระบุ)"], ["k", "", flags, null, true]],
      rowAttr: (t) => `class="click${t && t.status === PLD_NA ? " pxna" : ""}"`, onRow: (t, e) => { if (e.target.closest("select,input,button,a,textarea,[data-pxe],[data-pxaiup]")) return; pldOpen(t.id); },
      note: "กดเปลี่ยนสถานะ / กำหนดส่ง / ผู้รับผิดชอบ / หมายเหตุ ในตารางแล้วบันทึกลง Google Sheet ทันที · กด 'ส่งไฟล์/ลิงก์' เพื่อแนบหลักฐานให้ AI เรียนรู้และอัปเดตสถานะอัตโนมัติ" });
  }

  /* ---------- ประเด็น ---------- */
  function issues() {
    const host = $("#pxI"); if (!host) return; const R = (HUB.issues || []).map((x) => x.c), ST = pldStL(HUB.iss_st), col = (v) => (v === PLD_NA ? "#B0BEC5" : /ยุติ/.test(v) ? "#2E7D32" : /ไม่ใช้/.test(v) ? "#90A4AE" : /สั่งงาน/.test(v) ? "#1565C0" : /ตรวจ/.test(v) ? pldY("#EF6C00") : smc("gry", "#6A1B9A"));
    if (!R.length) { host.innerHTML = `<p class="pxempty">ยังไม่มีประเด็นในชีต — กด ＋ ประเด็น บนแถบแท็บเพื่อเพิ่ม</p>`; return; }
    xtMount(host, { id: "pxi", title: "ประเด็น", ph: "ค้นหาประเด็น", rows: R, xl: ["แผนงาน - ประเด็น"], search: (r) => Object.values(r).join(" "),
      cols: [["รหัส", (r) => r.id, "t"], ["วันที่", (r) => pldIso(r.d), "d"],
        ["ประเด็น", (r) => r.title, "t", (r) => `<span class="pxtt"><b>${E(r.title)}</b><small>${E(cut(r.detail, 160))}</small></span>`], ["ที่มา", (r) => r.src, "t", (r) => `<small>${E(cut(r.src, 90))}</small>`],
        ["งาน", (r) => r.rel, "t", (r) => pldLink(r.rel)], ["ผู้รับผิดชอบ", (r) => r.owner, "t", (r) => ownH("iss", r.id, r.owner)], ["สถานะ", (r) => r.st, "t", (r) => selH("st", "iss", r.id, ST, r.st, col)],
        ["รายละเอียด", (r) => r.detail, "t", null, "xl"], ["ผู้เสนอ", (r) => r.by, "t", null, "xl"], ["อัปเดตล่าสุด", (r) => r.upd, "t", null, "xl"]],
      facets: [["st", "ทุกสถานะ", (r) => r.st || "(ไม่ระบุ)"], ["ow", "ทุกผู้รับผิดชอบ", (r) => r.owner || "(ยังไม่ระบุ)"]],
      rowAttr: (r) => `class="click${r && r.st === PLD_NA ? " pxna" : ""}"`, onRow: (r, e) => { if (e.target.closest("select,input,button,a,[data-pxe]")) return; hubIss(r.id); } });
  }

  /* ---------- แท็บชีตอื่น : ตารางธีมเดียวกัน + แก้ไข / เพิ่ม / ลบแถว ลงชีต (ผู้ใช้สั่ง 10 ธ.ค. 69 ; คำสั่ง cellSet / rowAdd / rowDel ของสคริปต์ชีตรุ่น 3) ---------- */
  function blocksRN(R) {                                                // ทางเดินเดียวกับ pshBlocks แต่เก็บเลขแถวในชีต (แถวหัวตาราง / แถวข้อมูล)
    const B = []; let T = [], cur = null, LH = 0; const close = () => { if (cur) B.push(cur); cur = null; };
    R.forEach((r, i) => { const ne = r.filter(Boolean).length; if (!ne) return close();
      if (pshTit(r, ne) && (!cur || cur.rows.length)) { close(); return T.push(r[0]); }
      if (!cur && LH && /^\d{1,3}$/.test(r[0])) { cur = { hrow: LH, rows: [i + 1] }; T = []; } else if (!cur) { cur = { hrow: i + 1, rows: [] }; T = []; if (/^ลำดับ/.test(r[0])) LH = i + 1; } else cur.rows.push(i + 1); });
    close(); if (T.length) B.push({ hrow: 0, rows: [] }); return B;
  }
  const shEd = () => rw() && PX.sheet && PX.sheet.RN && !/รายชื่อ|^ส่งงาน$|^งาน$|^ประเด็น$/.test(PX.sheet.t.name);
  function shCellRef(i, k) { const X = PX.sheet, row = X.RN[i].rows[k], R = pshRows(X.gid), r = R[row - 1] || []; return { X, row, r, key: r[0] || "" }; }
  function shSetLocal(gid, row, c, v) { const C = SHC[gid], t = DB.plan.tabs.find((x) => String(x.gid) === String(gid)), R = (C && C.st === 2 && C.rows) || (t && t.rows); if (R && R[row - 1]) R[row - 1][c] = v; }
  function shReload(gid) { const C = SHC[gid]; if (C) { C.at = 0; if (C.st === 1) C.st = 2; } setTimeout(() => pshLoad(gid), 1500); }
  async function shCall(act, o, ok) {
    if (!(await who())) return false; PX.busy++; chip();
    try { await hubCall(act, Object.assign({ gid: +PX.sheet.gid }, o)); toast(ok); return true; }
    catch (e) { toast("บันทึกไม่สำเร็จ: " + (/ไม่รู้จักคำสั่ง/.test(e.message) ? "สคริปต์ของชีตยังเป็นรุ่นเดิม — ต้องทำให้ใช้งานได้เวอร์ชันใหม่ก่อน" : e.message)); return false; }
    finally { PX.busy--; chip(); }
  }
  function shEdit(el) {                                                 // กดช่อง = แก้ค่า (Enter บันทึก / Esc ยกเลิก)
    const [i, k, j] = el.dataset.pxc.split(":").map(Number), X = PX.sheet, o = X.B[i].cols[j], ref = shCellRef(i, k), v0 = ref.r[o.c] || "";
    const d = pop(el, `<div class="pxph"><b>${E(cut(o.h, 40))}</b><button type="button" class="ibx sm" data-px="x" title="ปิด">✕</button></div><textarea id="pxCe" rows="${o.long ? 6 : 2}">${E(v0)}</textarea><div class="pxpf"><small class="muted">${E(X.t.name)} · แถว ${ref.row}</small><button type="button" class="btn sm" id="pxCs">บันทึกลงชีต</button></div>`);
    const ta = d.querySelector("#pxCe"); ta.focus(); ta.setSelectionRange(v0.length, v0.length);
    const go = async () => { const v = ta.value.trim(); popClose(); if (v === v0.trim()) return;
      shSetLocal(X.gid, ref.row, o.c, v); redraw();
      if (await shCall("cellSet", { row: ref.row, col: o.c + 1, value: v, old: v0, key: ref.key }, "บันทึกลงชีตแล้ว")) shReload(X.gid); else { shSetLocal(X.gid, ref.row, o.c, v0); redraw(); } };
    d.querySelector("#pxCs").onclick = go; ta.onkeydown = (ev) => { if (ev.key === "Escape") popClose(); else if (ev.key === "Enter" && !ev.shiftKey && !o.long) { ev.preventDefault(); go(); } };
  }
  async function shDel(i, k) {
    const ref = shCellRef(i, k), lab = ref.r.filter(Boolean).slice(0, 2).join(" · ");
    if (!confirm(`ลบแถว ${ref.row} (${cut(lab, 80)}) ออกจากแท็บ ${ref.X.t.name} ?\nแถวที่ลบจะย้ายไปแท็บซ่อน _ลบแล้ว ในชีต (กู้คืนได้)`)) return;
    if (await shCall("rowDel", { row: ref.row, key: ref.key }, "ลบแถวแล้ว (ย้ายไปแท็บ _ลบแล้ว)")) { const C = SHC[ref.X.gid]; if (C && C.rows) C.rows.splice(ref.row - 1, 1); else { const t = ref.X.t; if (t.rows) t.rows.splice(ref.row - 1, 1); } redraw(); shReload(ref.X.gid); }
  }
  function shAdd(i) {                                                   // เพิ่มแถวท้ายตาราง : ฟอร์มครบทุกคอลัมน์ของตาราง
    const X = PX.sheet, b = X.B[i], rn = X.RN[i], after = rn.rows.length ? rn.rows[rn.rows.length - 1] : rn.hrow, R = pshRows(X.gid), key = (R[after - 1] || [])[0] || "";
    openModal(`<div class="pldm"><h2>เพิ่มแถว — ${E(cut(b.titles[0] || X.t.name, 60))} <button class="ibx" type="button" data-close title="ปิด">✕</button></h2>
      <div class="pxaf">${b.cols.map((o, j) => `<label><span>${E(o.h)}</span>${o.long ? `<textarea data-pxa="${j}" rows="3"></textarea>` : `<input data-pxa="${j}" type="text" autocomplete="off">`}</label>`).join("")}</div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button class="btn o" type="button" data-close>ยกเลิก</button><button class="btn" type="button" id="pxAs">บันทึกลงชีต</button></div></div>`, "wide");
    const box = $("#modalBox"); box.onclick = (e) => { if (e.target.closest("[data-close]")) closeModal(); };
    $("#pxAs").onclick = async () => { const W = Math.max(...b.cols.map((o) => o.c)) + 1, vals = Array(W).fill("");
      box.querySelectorAll("[data-pxa]").forEach((x) => { vals[b.cols[+x.dataset.pxa].c] = x.value.trim(); });
      if (!vals.some(Boolean)) return toast("ยังไม่ได้กรอกข้อมูล");
      closeModal(); if (await shCall("rowAdd", { after, key, values: vals }, "เพิ่มแถวลงชีตแล้ว")) { const C = SHC[X.gid]; const RR = (C && C.st === 2 && C.rows) || X.t.rows; if (RR) RR.splice(after, 0, vals); redraw(); shReload(X.gid); } };
  }

  function docMap() { const M = new Map(), nk = (s) => String(s).replace(/[\s–—-]+/g, "").toLowerCase(); if (HUB && HUB.tasks) HUB.tasks.forEach((h) => ((h.links && h.links.doc) || []).forEach((x) => { if (x.u) M.set(nk(x.t), x.u); })); return { M, nk }; }
  function sheet(gid) {
    const t = DB.plan.tabs.find((x) => String(x.gid) === String(gid)); if (!t) return '<div class="card"><p class="muted">ไม่พบแท็บนี้ในชีต</p></div>';
    setTimeout(() => pshLoad(gid), 10);
    const R0 = pshRows(gid), B = pshBlocks(R0), RN = blocksRN(R0), c = SHC[gid]; PX.sheet = { gid, t, B, RN: RN.length === B.length && RN.every((x, i) => x.rows.length === B[i].rows.length) ? RN : null };
    return (c && c.st === 3 ? `<p class="pxsub">อ่านชีตสดไม่ได้ — แสดงข้อมูลรอบสร้างเว็บ</p>` : "") + (B.map((b, i) => `<div class="card pxcard">${b.titles.slice(1).map((x) => `<p class="pxsub">${E(x)}</p>`).join("")}${b.cols.length ? `<div id="pxS${i}"></div>` : `<h3 style="margin:4px">${E(b.titles[0] || "")}</h3>`}</div>`).join("") || `<div class="card"><p class="pxempty">แท็บนี้ยังไม่มีข้อมูล</p></div>`);
  }
  function pxFullAcc(s) {                                                 // "บัญชี น.ส.… (กสิกรไทย เลขท้าย 696)" → ธนาคาร + เลขบัญชีเต็ม (ชื่อ + เลขท้ายตรงรายเดียวในระบบ ; ผู้ใช้สั่ง 11 ธ.ค. 69)
    const m = s.match(/เลขท้าย\s*(\d{3,4})/); if (!m || /\d{3}-\d-\d{5}-\d|\d{10}/.test(s)) return "";
    const tail = m[1], nm = (s.replace(/\(.*?\)/g, " ").match(/(?:น\.ส\.|นางสาว|นาง|นาย|บจก\.|บริษัท|มูลนิธิ)\s*([ก-๙]{2,})/) || [])[1]; if (!nm) return "";
    const hit = new Map(), add = (acc, bank, name) => { const d = String(acc || "").replace(/\D/g, ""); if (d.length >= 9 && d.endsWith(tail) && String(name || "").includes(nm)) hit.set(d, `${bank || ""} ${d.replace(/^(\d{3})(\d)(\d{5})(\d)$/, "$1-$2-$3-$4")} ${name}`.trim()); };
    (DB.accounts || []).forEach((a) => add(a.acc, a.bank, a.name)); if (!hit.size) (DB.cps || []).forEach((c) => add(c[0], c[2], c[1]));
    return hit.size === 1 ? [...hit.values()][0] : "";
  }
  function sheetWire() {
    const X = PX.sheet; if (!X) return; const { gid, t, B } = X, DM = docMap();
    const cell = (o, x) => { if (!x) return "";
      if (DM.M.size && /ตัวอย่าง|เอกสาร|ร่าง/.test(o.h)) { const L = String(x).split(/\n+/).map((s) => s.trim()).filter(Boolean); if (L.some((s) => DM.M.has(DM.nk(s)))) return docGrp(L.map((s) => ({ t: s, u: DM.M.get(DM.nk(s)) || "" }))); }
      const wm = String(x).match(/#why=([\dxX-]{6,})/);   // หมายเหตุที่ระบบเสนอขอ statement มีลิงก์ "<เว็บ>#why=<เลขบัญชี>" = ปุ่มดูเส้นเงินในหน้านี้
      const ft = pxFullAcc(String(x)), fh = ft ? `<br><small class="pxfa" title="เทียบเลขท้าย + ชื่อกับรายการเดินบัญชีในระบบ — ตรวจทานก่อนใช้อ้างอิง">${E(ft)} (เทียบจาก statement)</small>` : "";
      const h = (wm ? pshCell(o, String(x).replace(/\s*(·\s*)?(ดูเส้นเงิน\s*:?\s*)?https?:\/\/\S*#why=[\dxX-]+/g, ""), gid) + (window.stmWhyTx ? stmWhyTx(wm[1]) : "") : pshCell(o, x, gid)) + fh; return o.long ? `<div style="min-width:200px;max-width:380px;white-space:normal;font-size:.8rem${/^ประวัติบุคคล/.test(t.name) ? ";max-height:92px;overflow:auto" : ""}">${h}</div>` : /^ประวัติบุคคล/.test(t.name) && String(x).split("\n").length > 4 ? `<div style="max-height:92px;overflow:auto;padding-right:8px">${h}</div>` : h; };
    const picOf = (r, i) => { const n = B[i].cols.findIndex((o) => /^ชื่อ-?\s*(นาม)?สกุล/.test(o.h)), k = n >= 0 ? B[i].rows[r._k][n] : "", ph = k && typeof photoOf === "function" ? photoOf(k) : null; return ph ? `<button type="button" class="pxph" data-img="${ph.id}" title="ดูภาพ">${thumbEl(ph)}</button>` : ""; };   // คอลัมน์ ภาพ ของชีตเป็นสูตร IMAGE (อ่านเป็นข้อความไม่ได้) = ใช้ภาพบุคคลที่อยู่ในข้อมูลเว็บ
    const mapOf = (r, i) => { const v = (h) => { const n = B[i].cols.findIndex((o) => o.h === h); return n >= 0 ? String(r[n] || "").trim() : ""; }, y = v("ละติจูด"), x = v("ลองจิจูด"); return /^\d+(\.\d+)?$/.test(y) && /^\d+(\.\d+)?$/.test(x) ? `<a class="pshln" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps?q=${y},${x}">${ic("ext", 12)} เปิดแผนที่</a>` : ""; };
    const ed = shEd(), cellE = (o, r, i, j) => (/^ภาพ$/.test(o.h) ? picOf(r, i) : /^แผนที่$/.test(o.h) ? mapOf(r, i) : ed ? `<div class="pxce" data-pxc="${i}:${r._k}:${j}" title="กดเพื่อแก้ไข">${cell(o, r[j]) || '<span class="pxce0">＋</span>'}</div>` : cell(o, r[j]));
    B.forEach((b, i) => { const host = $("#pxS" + i); if (!host || !b.cols.length) return; b.rows.forEach((r, k) => { r._k = k; });
      const nc = b.cols.find((o) => /^ชื่อบัญชี|^ชื่อ.*นิติบุคคล/.test(o.h)), RW = nc && window.nameGroup ? nameGroup(b.rows, (r) => r[nc.c]) : b.rows;   // ชื่อบัญชีเหมือน / คล้ายกันเรียงติดกัน (ค่าเริ่มต้น ; ผู้ใช้สั่ง 11 ธ.ค. 69)
      const fac = b.cols.map((o, j) => [o, j]).filter(([o, j]) => !o.num && !o.long && /สถานะ|ชุด|ประเภท|ธนาคาร|ฐานความผิด|หมวด|ผู้รับผิดชอบ|DATA|Statement/i.test(o.h) && new Set(b.rows.map((r) => r[j])).size <= 12).slice(0, 3);
      xtMount(host, { id: `pxs${gid}_${i}`, title: b.titles[0] || t.name, ph: "ค้นหาในตารางนี้", rows: RW, xl: ["แผนงาน - " + t.name, b.titles[0] && b.titles[0] !== t.name ? cut(b.titles[0], 50) : ""].filter(Boolean),
        barX: ed ? `<button type="button" class="chip xtch" data-pxadd="${i}" title="เพิ่มแถวท้ายตารางนี้ในชีต">${ic("plus", 13)} เพิ่มแถว</button>` : "",
        search: (r) => r.join(" "), cols: b.cols.map((o, j) => [o.h, (r) => (o.num ? (pshNum(r[j]) == null ? r[j] : pshNum(r[j])) : o.date ? pldIso(r[j]) || r[j] : r[j]), o.num ? "a" : "t", (r) => cellE(o, r, i, j)])
          .concat(ed ? [["", () => "", "t", (r) => `<button type="button" class="ibx sm pxdel" data-pxdel="${i}:${r._k}" title="ลบแถวนี้ (ย้ายไปแท็บ _ลบแล้ว ในชีต)">${ic("trash", 14)}</button>`]] : []),
        facets: fac.map(([o, j]) => ["f" + j, "ทุก" + cut(o.h, 16), (r) => (o.multi ? (own(r[j]).length ? own(r[j]) : ["(ว่าง)"]) : r[j] || "(ว่าง)")]),
        rowAttr: (r) => (r.some((x) => /^T\d{2,3}$/.test(x)) ? 'class="click"' : ""), onRow: (r, e) => { if (e.target.closest("a,button,.pxce")) return; const id = r.find((x) => /^T\d{2,3}$/.test(x)); if (id) pldOpen(id); } }); });
  }

  /* ---------- แถบแท็บ ---------- */
  const cur = () => (TAB === "plan" ? PLDV : TAB);
  function tabsX() {
    const P = DB.plan, S = PLD, wt = tabOf(/เป้าหมาย|พยาน/), NW = (P.news && P.news.items) || [], nNew = S ? NW.filter((x) => x.found === S.td).length : 0;
    const nOpen = S ? S.plan.tasks.filter((t) => !pldEnd(t)).length : 0, nIss = HUB && HUB.issues ? HUB.issues.filter((x) => !/ยุติ|ไม่ใช้|ไม่ต้องดำเนินการ/.test(x.c.st || "")).length : 0;
    const main = [["plan", "ภาพรวม", "chart"], ["tk", "งาน", "plan", nOpen], ["is", "ประเด็น", "zoom", nIss]];
    if (NW.length) main.push(["news", "ข่าว", "bell", nNew]);
    const more = (P.tabs || []).filter((t) => t !== wt && !/^งาน$|^ประเด็น$|รายชื่อ|^ข้อมูล พงส|^ตั้งค่าเว็บ|^ส่งงาน$|คุมบัญชี/.test(t.name)).map((t) => ["sh:" + t.gid, t.name, "list"]);
    /* หัวข้อย่อย = ลิงก์ไปเมนูของเรื่องนั้น (ผู้ใช้สั่ง 11 ธ.ค. 69) : คุมบัญชี / เป้าหมาย -> หน้า บัญชี / บุคคล ; ทะเบียนพยาน -> หน้า คำให้การ */
    if (wt && window.accHubGo) { more.unshift(["go:wit", "ทะเบียนพยาน → หน้า คำให้การ", "user"]); more.unshift(["go:tgt", "เป้าหมาย → หน้า บัญชี / บุคคล", "zoom"]); }
    else if (wt) more.unshift(["sh:" + wt.gid, "พยาน / เป้าหมาย", "user"]);
    if ((P.tabs || []).some((t) => /คุมบัญชี/.test(t.name)) && window.accHubGo) more.unshift(["go:ctl", "คุมบัญชี → หน้า บัญชี / บุคคล", "acct"]);
    more.push(["hub", "ส่งงาน / ประวัติการส่ง", "send"]);
    const np = typeof pldPend === "function" ? pldPend().length : 0; if (np) more.push(["pend", `รอส่งเข้าชีต ${np}`, "send"]);
    [["defences", "ข้อต่อสู้", "shield"], ["iss", "ประเด็นนำสืบ (จากข้อมูลในระบบ)", "zoom"], ["meet", "ประชุม / คำสั่งการ", "cal"]].forEach((x) => { if (!(window.navNA && navNA(x[0]))) more.push(x); });
    /* เว็บ per : ไม่มีเมนู เพิ่มเติม — ตารางของชีตไปเป็นแท็บย่อยของเมนูที่ใช้ (shell.js SHT_FAM) ; ที่เหลือในแผนงาน = ส่งงาน / รอส่ง / ประชุม + แท็บที่ไม่เข้าเมนูใด */
    if (isP2() && typeof shtTabs === "function") return { main: main.concat(more.filter((x) => x[0] === "hub" || x[0] === "pend" || x[0] === "meet"), shtTabs("plan").map((t) => ["sh:" + t.gid, t.name, "list"])), more: [] };
    return { main, more };
  }
  window.pshBarH = function () {
    const T = tabsX(), c = cur(), P = DB.plan, me = hubBy();
    const b = ([k, l, i, n]) => `<button type="button" class="psht${c === k ? " on" : ""}" data-psht="${E(k)}">${ic(i, 14)}<span>${E(l)}</span>${n ? `<b class="pxn">${n}</b>` : ""}</button>`;
    const inM = T.more.find((x) => x[0] === c), subs = TAB === "iss" && typeof SUBS !== "undefined" && SUBS.iss ? SUBS.iss() : [];
    const fam = typeof shtFamCur === "function" ? shtFamCur() : "";       // ตารางของชีตที่ย้ายไปอยู่เมนูอื่น = แถบหัวแบบสั้น (กลับเมนูนั้น + ชื่อตาราง)
    if (fam) { const t0 = (P.tabs || []).find((x) => "sh:" + x.gid === PLDV);
      return `<div id="pshBar" class="pshbar pxbar pxmv"><div class="pshrow"><div class="pshtabs"><button type="button" class="chip" data-pxbk="${E(fam)}" title="กลับหน้าหลักของเมนูนี้">‹ ${E(typeof navTab === "function" ? navTab(fam)[1] : "กลับ")}</button><b class="pxmvt">${ic("list", 15)} ${E(shtLab(t0 ? t0.name : ""))}</b></div>
      <span class="pshact">${chipH()}${rw() && (HUB.people || []).length ? `<button type="button" class="chip" data-pxx="who" title="ผู้ทำรายการ (ลงชื่อในชีต) — กดเพื่อเปลี่ยน">${ic("user", 13)} ${E(me ? short(me) : "ระบุชื่อ")}</button>` : ""}${P.sheet && P.sheet.url ? `<button class="ibx" type="button" data-pshx="op" title="เปิดตารางนี้ในชีต">${ic("ext", 16)}</button>` : ""}</span></div></div>`; }
    return `<div id="pshBar" class="pshbar pxbar"><div class="pshrow"><div class="pshtabs">${T.main.map(b).join("")}${T.more.length ? `<button type="button" class="psht${inM ? " on" : ""}" data-pxm="1">${ic("more", 14)}<span>${E(inM ? inM[1] : "เพิ่มเติม")}</span> ▾</button>` : ""}</div>
      <span class="pshact">${chipH()}${rw() && (HUB.people || []).length ? `<button type="button" class="chip" data-pxx="who" title="ผู้ทำรายการ (ลงชื่อในชีต) — กดเพื่อเปลี่ยน">${ic("user", 13)} ${E(me ? short(me) : "ระบุชื่อ")}</button>` : ""}<button class="btn sm" type="button" data-pshx="add" title="สั่งงานใหม่ (AI ช่วยร่าง / แบ่งงาน) แล้วส่งเข้าชีต">＋ งาน</button>${c === "is" && rw() ? `<button class="btn sm o" type="button" data-pxx="iss">＋ ประเด็น</button>` : ""}${P.sheet && P.sheet.url ? `<button class="ibx" type="button" data-pshx="op" title="เปิดชีตแผนสั่งการ">${ic("ext", 16)}</button>` : ""}</span></div>
      <div class="pxmenu" id="pxMenu" hidden>${T.more.map(b).join("")}</div>
      ${subs.length ? `<div class="pshsub">${subs.map((x) => `<button type="button" class="chip${x.on ? " on" : ""}" data-pshs="${E(x.go)}">${ic(x.ic, 14)} ${E(x.l)}</button>`).join("")}</div>` : ""}</div>`;
  };
  const click0 = window.pshBarClick;
  window.pshBarClick = function (e) {
    const m = e.target.closest("[data-pxm]"), x = e.target.closest("[data-pxx]"), mn = $("#pxMenu");
    const bk = e.target.closest("[data-pxbk]"); if (bk) { e.stopPropagation(); const f = bk.dataset.pxbk; if (window.navSub && f === "ppl") return navSub("ppl|" + (window.ppViewCur ? ppViewCur() : "f")); if (window.navSub && f === "wit") return navSub("wit|" + (window.whViewCur ? whViewCur() : "t")); return go(f); }
    if (m) { e.stopPropagation(); if (!mn) return; const r = m.getBoundingClientRect(); mn.hidden = !mn.hidden; mn.style.top = r.bottom + 6 + "px"; mn.style.left = Math.max(6, Math.min(innerWidth - 240, r.left)) + "px";
      if (!mn.hidden) setTimeout(() => document.addEventListener("click", function h(ev) { document.removeEventListener("click", h); if (!ev.target.closest("[data-pxm]")) { const z = $("#pxMenu"); if (z) z.hidden = true; } }), 0); return; }
    if (x) { e.stopPropagation(); const k = x.dataset.pxx; if (k === "sync") return pull(true); if (k === "who") return who(true); if (k === "iss") return hubIss(); }
    if (mn) mn.hidden = true;
    const g = e.target.closest('[data-psht^="go:"]'); if (g) { e.stopPropagation(); e.preventDefault(); return accHubGo(g.dataset.psht.slice(3)); }
    return click0(e);
  };

  /* ---------- AI วิเคราะห์ไฟล์ / ลิงก์ และอัปเดตสถานะงานอัตโนมัติ (เฉพาะ perOn) ---------- */
  const AI_CATS = ["รายงานสืบสวน", "บันทึกคำให้การ", "statement ธนาคาร", "หมายเรียก / KYC / เอกสารธนาคาร", "ภาพถ่าย / ภาพหน้าจอ", "ตาราง Excel / CSV", "Google Sheet", "ลิงก์ข่าว/โซเชียล", "เอกสารอื่น"];
  function guessCat(s) {
    return /สืบสวน/.test(s) ? AI_CATS[0]
      : /คำให้การ|ส\s*๕๖|ส\.?\s*56|ปากคำ/i.test(s) ? AI_CATS[1]
      : /statement|\bstm\b|เดินบัญชี|เคลื่อนไหว|บัญชีธนาคาร/i.test(s) ? AI_CATS[2]
      : /kyc|หมายเรียก|ตช\.|เปิดบัญชี|หนังสือขอ/i.test(s) ? AI_CATS[3]
      : /\.(jpe?g|png|heic|gif|webp|tiff?|bmp)$/i.test(s) ? AI_CATS[4]
      : /\.(xlsx?|csv)$/i.test(s) ? AI_CATS[5]
      : /docs\.google\.com\/spreadsheets/i.test(s) ? AI_CATS[6]
      : /facebook\.com|fb\.watch|youtu\.?be|tiktok\.com|x\.com|twitter\.com|news|ข่าว/i.test(s) ? AI_CATS[7]
      : AI_CATS[8];
  }
  function heurAnalyze(files, urls, note, presetId) {
    const T = (PLD && PLD.plan && PLD.plan.tasks) ? PLD.plan.tasks.filter((t) => t.status !== PLD_NA) : [];
    const blob = [files.map((f) => f.name).join(" "), urls.join(" "), note].join(" ").trim();
    const cat = guessCat(blob);
    let tid = presetId && presetId !== "__auto__" ? presetId : "";
    let conf = tid ? "สูง" : "ปานกลาง", reason = tid ? "เลือกงานเป้าหมายไว้ล่วงหน้า" : "";
    if (!tid) {
      const mId = blob.match(/\b(T\d{2,3})\b/i);
      if (mId && T.some((t) => t.id.toUpperCase() === mId[1].toUpperCase())) {
        tid = mId[1].toUpperCase(); conf = "สูง"; reason = `พบรหัสงาน ${tid} ในชื่อไฟล์หรือข้อความ`;
      } else {
        const toks = blob.toLowerCase().replace(/[^\u0E00-\u0E7Fa-z0-9]+/gi, " ").split(/\s+/).filter((w) => w.length >= 3);
        let best = null, bestSc = 0;
        T.forEach((t) => {
          const hay = `${t.id} ${t.phase} ${t.team} ${t.task} ${t.deliver} ${t.purpose} ${t.note}`.toLowerCase();
          let sc = 0;
          toks.forEach((w) => { if (hay.includes(w)) sc += w.length >= 5 ? 3 : 1; });
          if (!pldEnd(t)) sc += 0.5;
          if (sc > bestSc) { bestSc = sc; best = t; }
        });
        if (best && bestSc >= 2) { tid = best.id; conf = bestSc >= 6 ? "สูง" : "ปานกลาง"; reason = `คำสำคัญตรงกับงาน ${best.id}`; }
        else { conf = "ต่ำ"; reason = "ยังไม่พบคำสำคัญที่ระบุงานชัดเจน — กรุณาเลือกงานที่ต้องการเชื่อมโยง"; }
      }
    }
    const tk = T.find((t) => t.id === tid);
    const sts = pldStL(HUB && HUB.status);
    const doneRx = /เสร็จ|ครบแล้ว|เรียบร้อย|ได้แล้ว|สอบแล้ว|ผลตรวจ|ส่งมอบครบ|ปิดงาน/;
    const waitRx = /รอตอบกลับ|ส่งหนังสือแล้ว|ออกหมายแล้ว|ยื่นคำขอ|รอเอกสาร|รอผล/;
    let sugSt = tk ? tk.status : (sts[1] || "กำลังดำเนินการ");
    let stReason = "อัปเดตความคืบหน้าจากการนำเข้าไฟล์/ลิงก์";
    if (doneRx.test(blob) && sts.includes("เสร็จสิ้น")) { sugSt = "เสร็จสิ้น"; stReason = "ข้อความระบุว่าดำเนินการครบถ้วน/ได้รับเอกสารแล้ว"; }
    else if (waitRx.test(blob) && sts.some((x) => /รอเอกสาร|รอตอบ/.test(x))) { sugSt = sts.find((x) => /รอเอกสาร|รอตอบ/.test(x)); stReason = "ข้อความระบุว่าอยู่ระหว่างรอเอกสารตอบกลับ"; }
    else if ((!tk || tk.status === "รอดำเนินการ") && sts.includes("กำลังดำเนินการ")) { sugSt = "กำลังดำเนินการ"; stReason = "เริ่มมีไฟล์/ข้อมูลนำเข้าในงานนี้แล้ว"; }
    const fNames = files.map((f) => f.name).slice(0, 3).join(", ");
    const summary = [cat, fNames ? `ไฟล์: ${fNames}${files.length > 3 ? ` (+${files.length - 3})` : ""}` : "", urls.length ? `ลิงก์ ${urls.length} รายการ` : "", note ? `— ${cut(note, 120)}` : ""].filter(Boolean).join(" · ");
    return {
      mode: "heuristic",
      summary: summary || "นำเข้าข้อมูลใหม่",
      category: cat,
      matched_task_id: tid,
      match_confidence: conf,
      match_reason: reason,
      suggested_status: sugSt,
      status_reason: stReason,
      note_append: cut(note || fNames || urls[0] || cat, 130)
    };
  }

  async function aiAnalyzeIngest(files, urls, note, presetId, onStep) {
    if (!window.aiCore || !aiCore.ready()) return heurAnalyze(files, urls, note, presetId);
    const T = (PLD && PLD.plan && PLD.plan.tasks) ? PLD.plan.tasks.filter((t) => t.status !== PLD_NA) : [];
    const sts = pldStL(HUB && HUB.status);
    const snippets = [], imgBlocks = [];
    let chars = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (onStep) onStep(`กำลังอ่านไฟล์ ${i + 1}/${files.length}: ${f.name}…`);
      if (window.docRead && /\.(docx|txt|md|csv|tsv|json|log)$/i.test(f.name)) {
        try {
          const r = await docRead(f);
          let txt = String(r.text || "");
          const cap = Math.min(5500, Math.max(0, 15000 - chars));
          if (cap > 0 && txt) { txt = txt.slice(0, cap); chars += txt.length; snippets.push(`### ไฟล์: ${f.name}\n${txt}`); }
          else snippets.push(`### ไฟล์: ${f.name} (ขนาด ${(f.size / 1024).toFixed(0)} KB)`);
        } catch (e) { snippets.push(`### ไฟล์: ${f.name} (อ่านข้อความในเบราว์เซอร์ไม่ได้)`); }
      } else if (/^image\/(jpeg|png|webp|gif)$/i.test(f.type) && f.size <= 1500000 && imgBlocks.length < 2) {
        try {
          const b64 = await hubB64(f);
          imgBlocks.push({ type: "image", source: { type: "base64", media_type: f.type, data: b64 } });
          snippets.push(`### ภาพแนบ: ${f.name}`);
        } catch (e) { snippets.push(`### ภาพแนบ: ${f.name}`); }
      } else {
        snippets.push(`### ไฟล์: ${f.name} (${f.type || "ไม่ระบุชนิด"}, ${(f.size / 1048576).toFixed(2)} MB)`);
      }
    }
    const taskList = T.map((t) => ({ id: t.id, phase: t.phase, team: t.team, task: t.task, deliver: t.deliver, status: t.status, due: t.due, note: cut(t.note, 90) }));
    const sys = `คุณคือผู้ช่วยวิเคราะห์แผนงานสืบสวนสอบสวน ให้วิเคราะห์ไฟล์/ลิงก์/ข้อความที่ผู้ใช้งานส่งเข้ามา แล้วจับคู่กับรายการงานในแผนงานและแนะนำการอัปเดตสถานะงานอย่างแม่นยำ
ตอบเป็น JSON Object เท่านั้น (ห้ามใส่ข้อความอื่นนอก JSON) ตามโครงสร้างนี้:
{
  "summary": "สรุปสั้นกระชับ 1-2 ประโยคภาษาไทย ว่าไฟล์หรือลิงก์ที่ส่งมาคือเอกสาร/หลักฐานเรื่องอะไร มีสาระสำคัญอะไร",
  "category": "เลือก 1 ค่าจาก: ${AI_CATS.join(" | ")}",
  "matched_task_id": "รหัสงานที่ตรงที่สุดจากรายการ เช่น T03 (หรือค่าว่างถ้าไม่ตรงงานใดเลย)",
  "match_confidence": "สูง | ปานกลาง | ต่ำ",
  "match_reason": "เหตุผลสั้นๆ ที่จับคู่กับงานนี้",
  "suggested_status": "เลือก 1 ค่าจากสถานะที่อนุญาตเท่านั้น: ${sts.join(" | ")}",
  "status_reason": "เหตุผลที่แนะนำสถานะนี้ (ถ้าไฟล์/ข้อมูลครบตามผลลัพธ์ที่ต้องส่งของงาน ให้แนะนำ 'เสร็จสิ้น'; ถ้าเป็นหนังสือขอ/รอผล ให้แนะนำสถานะรอเอกสารตอบกลับ; ถ้าเป็นความคืบหน้าบางส่วนให้แนะนำ 'กำลังดำเนินการ')",
  "note_append": "ข้อความสรุปสั้นๆ ไม่เกิน 130 ตัวอักษร สำหรับบันทึกต่อท้ายหมายเหตุของงานในชีต"
}`;
    const userTxt = [
      presetId && presetId !== "__auto__" ? `งานที่ผู้ใช้ระบุเบื้องต้น: ${presetId}` : "งานที่ผู้ใช้ระบุ: ให้ AI วิเคราะห์จับคู่ให้อัตโนมัติ",
      urls.length ? `ลิงก์ที่ส่งมา:\n${urls.join("\n")}` : "",
      note ? `ข้อความ/หมายเหตุจากผู้ส่ง:\n${note}` : "",
      snippets.length ? `รายการไฟล์และเนื้อหาที่อ่านได้:\n${snippets.join("\n\n")}` : "",
      `รายการงานทั้งหมดในแผนงาน:\n${JSON.stringify(taskList)}`
    ].filter(Boolean).join("\n\n");
    const content = imgBlocks.concat([{ type: "text", text: userTxt }]);
    if (onStep) onStep("กำลังให้ AI วิเคราะห์เนื้อหาและจับคู่งานในแผนงาน…");
    try {
      const resp = await aiCore.post({ max_tokens: 1600, system: sys, messages: [{ role: "user", content }] });
      const raw = (resp && resp.content || []).filter((x) => x.type === "text").map((x) => x.text).join("\n").trim();
      const s0 = raw.indexOf("{"), s1 = raw.lastIndexOf("}");
      if (s0 < 0 || s1 <= s0) throw new Error("AI ไม่ได้คืนค่า JSON");
      const j = JSON.parse(raw.slice(s0, s1 + 1));
      const validId = T.some((t) => t.id === j.matched_task_id) ? j.matched_task_id : (presetId && presetId !== "__auto__" ? presetId : "");
      const validSt = sts.includes(j.suggested_status) ? j.suggested_status : (sts.includes("กำลังดำเนินการ") ? "กำลังดำเนินการ" : sts[0] || "");
      return {
        mode: "ai",
        summary: String(j.summary || "").trim() || "วิเคราะห์ข้อมูลสำเร็จ",
        category: AI_CATS.includes(j.category) ? j.category : guessCat(userTxt),
        matched_task_id: validId,
        match_confidence: j.match_confidence || "ปานกลาง",
        match_reason: String(j.match_reason || "").trim(),
        suggested_status: validSt,
        status_reason: String(j.status_reason || "").trim(),
        note_append: cut(String(j.note_append || j.summary || "").trim(), 140)
      };
    } catch (e) {
      const fb = heurAnalyze(files, urls, note, presetId);
      fb.aiErr = e.message || String(e);
      return fb;
    }
  }

  function pxAiOpen(presetTaskId, prefill) {
    if (!PLD && DB.plan) PLD = pldCalc(JSON.parse(JSON.stringify(DB.plan)));
    const T = (PLD && PLD.plan && PLD.plan.tasks) ? PLD.plan.tasks.filter((t) => t.status !== PLD_NA) : [];
    const P = (HUB && HUB.people) || [], me = hubBy(), sts = pldStL(HUB && HUB.status);
    const hasAi = !!(window.aiCore && aiCore.ready());
    const st = { files: (prefill && prefill.files ? prefill.files.slice() : []), res: null, busy: false };
    const tSel = presetTaskId || "__auto__";
    const tOpts = `<option value="__auto__"${tSel === "__auto__" ? " selected" : ""}>✨ ให้ AI วิเคราะห์จับคู่งานให้อัตโนมัติ</option><option value="">— ไม่ระบุงาน (ไฟล์ทั่วไป) —</option>`
      + T.map((t) => `<option value="${E(t.id)}"${t.id === tSel ? " selected" : ""}>${E(t.id)} · ${E(cut(t.task, 68))} [${E(t.status)}]</option>`).join("");
    const byOpts = `<option value="">— เลือกชื่อผู้ส่ง —</option>${P.map((p) => `<option${p === me ? " selected" : ""}>${E(p)}</option>`).join("")}${me && !P.includes(me) ? `<option selected>${E(me)}</option>` : ""}<option value="*">อื่น ๆ (พิมพ์ชื่อ)</option>`;
    openModal(`<div class="pxaim">
      <div class="pxaim-hd">
        <h2><span class="pxaim-dots"><i style="background:#FF5F56"></i><i style="background:#FFBD2E"></i><i style="background:#27C93F"></i></span>✨ นำเข้าไฟล์ / ลิงก์ ให้ AI วิเคราะห์และอัปเดตสถานะ</h2>
        <button class="ibx" type="button" id="pxAiX" title="ปิด">✕</button>
      </div>
      <div class="pxaidz" id="pxAiDz">
        ${ic("upload", 24)}
        <b>ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์</b>
        <small>รองรับ Word (.docx), PDF, Excel, รูปภาพ, ข้อความ, ZIP (ไม่เกิน 20 MB/ไฟล์) · ${hasAi ? "AI พร้อมอ่านเนื้อหาเอกสารและภาพอัตโนมัติ" : "จับคู่เบื้องต้นอัตโนมัติ (ตั้งค่า AI API Key เพื่ออ่านเนื้อหาเชิงลึก)"}</small>
        <input type="file" id="pxAiF" multiple hidden accept=".doc,.docx,.pdf,.xls,.xlsx,.csv,.txt,.md,.zip,.ppt,.pptx,image/*,audio/*,video/*">
      </div>
      <div class="pxaifl" id="pxAiFL"></div>
      <div class="pxaigrid">
        <label class="pxaif full"><span>ลิงก์เอกสาร / Google Drive / Google Sheet / ข่าว (บรรทัดละ 1 ลิงก์)</span><textarea id="pxAiUrl" rows="2" placeholder="https://drive.google.com/... หรือ https://docs.google.com/...">${E((prefill && prefill.urls) || "")}</textarea></label>
        <label class="pxaif full"><span>รายละเอียดเพิ่มเติม / สิ่งที่ดำเนินการแล้ว (ถ้ามี)</span><input id="pxAiNote" type="text" value="${E((prefill && prefill.note) || "")}" placeholder="เช่น ได้รับ statement ครบแล้ว / สอบปากคำพยานเสร็จแล้ว / ส่งหนังสือขอข้อมูลแล้ว"></label>
        <label class="pxaif"><span>ผู้ส่ง / ผู้บันทึก</span><select id="pxAiBy">${byOpts}</select></label>
        <label class="pxaif"><span>งานในแผนงาน</span><select id="pxAiTask">${tOpts}</select></label>
      </div>
      <div id="pxAiResBox"></div>
      <div class="pxaift">
        <button type="button" class="pxbtndb" id="pxAiGoDb">${ic("upload", 14)} ไปหน้าอัปโหลดแหล่งข้อมูล (เต็มหน้า)</button>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="pxaist" id="pxAiSt"></span>
          <button type="button" class="pxbtndb" id="pxAiDirect" title="ส่งไฟล์/ลิงก์ทันทีโดยไม่รอ AI">ส่งทันที</button>
          <button type="button" class="pxbtnai" id="pxAiRun">✨ ให้ AI วิเคราะห์ & เตรียมอัปเดตสถานะ</button>
        </div>
      </div>
    </div>`, "wide");

    const box = $("#modalBox"), dz = $("#pxAiDz"), fi = $("#pxAiF"), fl = $("#pxAiFL"), resBox = $("#pxAiResBox"), stEl = $("#pxAiSt");
    const setMsg = (s, err) => { if (stEl) { stEl.textContent = s; stEl.style.color = err ? "#C62828" : "#475569"; } };
    const mb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
    const paintF = () => {
      fl.innerHTML = st.files.map((f, i) => {
        const big = f.size > HUB_MAXB, bad = HUB_BAD.test(f.name);
        return `<div class="pxaifi">${ic("file", 14)}<span class="nm" title="${E(f.name)}">${E(f.name)}</span><small class="muted">${mb(f.size)}</small>${big ? '<b style="color:#C62828">เกิน 20 MB</b>' : bad ? '<b style="color:#C62828">ไม่รับไฟล์โปรแกรม</b>' : ""}<button type="button" class="ibx sm" data-airm="${i}">✕</button></div>`;
      }).join("");
    };
    const addFiles = (L) => {
      L.forEach((f) => { if (!st.files.some((x) => x.name === f.name && x.size === f.size)) st.files.push(f); });
      paintF();
    };
    paintF();
    dz.onclick = () => fi.click();
    fi.onchange = () => { addFiles([...fi.files]); fi.value = ""; };
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("on"); };
    dz.ondragleave = () => dz.classList.remove("on");
    dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove("on"); addFiles([...(e.dataTransfer.files || [])]); };
    fl.onclick = (e) => { const b = e.target.closest("[data-airm]"); if (b) { st.files.splice(+b.dataset.airm, 1); paintF(); } };
    $("#pxAiX").onclick = closeModal;
    $("#pxAiGoDb").onclick = () => { closeModal(); if (typeof go === "function") go("intk"); };
    $("#pxAiBy").onchange = (e) => {
      let v = e.target.value;
      if (v === "*") { v = (prompt("ชื่อผู้ส่ง (ยศ ชื่อ นามสกุล)") || "").trim(); if (v) { const o = document.createElement("option"); o.value = o.textContent = v; o.selected = true; e.target.insertBefore(o, e.target.lastElementChild); } else e.target.value = ""; }
      pldLS("cib_pldby", v || null);
    };

    const parseInputs = () => {
      const urls = $("#pxAiUrl").value.split(/[\s\n]+/).map((x) => x.trim()).filter(Boolean);
      const note = $("#pxAiNote").value.trim();
      const preset = $("#pxAiTask").value;
      return { urls, note, preset };
    };

    const paintRes = (r) => {
      st.res = r;
      const curTk = T.find((t) => t.id === r.matched_task_id);
      const tOptsRes = `<option value="">— ไม่ผูกกับงานใด (ส่งเข้าคลังไฟล์ทั่วไปเท่านั้น) —</option>`
        + T.map((t) => `<option value="${E(t.id)}"${t.id === r.matched_task_id ? " selected" : ""}>${E(t.id)} · ${E(cut(t.task, 65))} [${E(t.status)}]</option>`).join("");
      const stOpts = sts.map((s) => `<option value="${E(s)}"${s === r.suggested_status ? " selected" : ""}>${E(s)}</option>`).join("");
      const catOpts = AI_CATS.map((c) => `<option value="${E(c)}"${c === r.category ? " selected" : ""}>${E(c)}</option>`).join("");
      const confC = r.match_confidence === "สูง" ? "#15803d" : r.match_confidence === "ปานกลาง" ? "#b45309" : "#64748b";
      resBox.innerHTML = `<div class="pxaires">
        <div class="pxaires-hd">
          <b>${r.mode === "ai" ? "🧠 ผลการวิเคราะห์โดย AI" : "⚡ ผลการจับคู่เบื้องต้นอัตโนมัติ"}</b>
          <span class="pxbadge" style="--c:${confC}">ความมั่นใจ: ${E(r.match_confidence)}</span>
        </div>
        ${r.aiErr ? `<div style="font-size:.76rem;color:#b45309">เรียก AI ไม่สำเร็จ (${E(r.aiErr)}) — ใช้ระบบจับคู่เบื้องต้นแทน</div>` : ""}
        <div class="pxaisum"><b>เรื่องที่ตรวจพบ:</b> ${E(r.summary)}${r.match_reason ? `<div class="muted" style="font-size:.76rem;margin-top:3px">เหตุผลจับคู่: ${E(r.match_reason)}</div>` : ""}</div>
        <div class="pxaigrid">
          <label class="pxaif"><span>ประเภทข้อมูล</span><select id="pxAiResCat">${catOpts}</select></label>
          <label class="pxaif"><span>งานในแผนงานที่จะผูกข้อมูล</span><select id="pxAiResTask">${tOptsRes}</select></label>
          <label class="pxaif"><span>สถานะใหม่ที่จะอัปเดตลงชีต ${curTk ? `(เดิม: ${E(curTk.status)})` : ""}</span><select id="pxAiResSt">${stOpts}</select></label>
          <label class="pxaif"><span>เหตุผลสถานะ</span><input type="text" readonly value="${E(r.status_reason || "อัปเดตตามเอกสาร/ลิงก์ใหม่")}" style="background:#f8fafc;color:#475569"></label>
          <label class="pxaif full"><span>สรุปที่จะบันทึกต่อท้ายหมายเหตุของงานในชีต</span><textarea id="pxAiResNote" rows="2">${E(r.note_append || "")}</textarea></label>
        </div>
        <label class="pxaichk"><input type="checkbox" id="pxAiDoUpd"${r.matched_task_id ? " checked" : ""}> อัปเดตสถานะและหมายเหตุของงานนี้ใน Google Sheet อัตโนมัติหลังอัปโหลดเสร็จ</label>
        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="pxbtnai" id="pxAiCommit" style="background:linear-gradient(135deg,#15803d 0%,#059669 100%)">✅ ยืนยันนำเข้าไฟล์/ลิงก์ & อัปเดตสถานะลงชีต</button>
        </div>
      </div>`;
      $("#pxAiCommit").onclick = () => commitIngest(true);
    };

    const runAnalyze = async () => {
      if (st.busy) return;
      const { urls, note, preset } = parseInputs();
      if (!st.files.length && !urls.length && !note) return setMsg("กรุณาแนบไฟล์ วางลิงก์ หรือกรอกรายละเอียดอย่างน้อย 1 อย่าง", true);
      const badU = urls.find((u) => !/^https?:\/\//i.test(u));
      if (badU) return setMsg("ลิงก์ต้องขึ้นต้นด้วย https:// หรือ http://", true);
      st.busy = true; $("#pxAiRun").disabled = true; $("#pxAiDirect").disabled = true;
      setMsg("กำลังวิเคราะห์ข้อมูล…");
      try {
        const r = await aiAnalyzeIngest(st.files, urls, note, preset, (s) => setMsg(s));
        paintRes(r);
        setMsg("วิเคราะห์เสร็จแล้ว — ตรวจสอบแล้วกดยืนยันด้านบน");
      } finally {
        st.busy = false;
        if ($("#pxAiRun")) $("#pxAiRun").disabled = false;
        if ($("#pxAiDirect")) $("#pxAiDirect").disabled = false;
      }
    };

    const commitIngest = async (fromAi) => {
      if (st.busy) return;
      const byVal = $("#pxAiBy").value || hubBy();
      if (!byVal || byVal === "*") { $("#pxAiBy").focus(); return setMsg("กรุณาเลือกชื่อผู้ส่งก่อนบันทึก", true); }
      pldLS("cib_pldby", byVal);
      const { urls, note, preset } = parseInputs();
      const validFiles = st.files.filter((f) => f.size <= HUB_MAXB && !HUB_BAD.test(f.name));
      if (!validFiles.length && !urls.length && !note) return setMsg("ยังไม่มีไฟล์ ลิงก์ หรือข้อความที่จะส่ง", true);
      const badU = urls.find((u) => !/^https?:\/\//i.test(u));
      if (badU) return setMsg("ลิงก์ต้องขึ้นต้นด้วย https:// หรือ http://", true);

      const tid = fromAi && $("#pxAiResTask") ? $("#pxAiResTask").value : (preset === "__auto__" ? "" : preset);
      const cat = fromAi && $("#pxAiResCat") ? $("#pxAiResCat").value : guessCat([validFiles.map((f) => f.name).join(" "), urls.join(" "), note].join(" "));
      const sumTxt = fromAi && $("#pxAiResNote") ? $("#pxAiResNote").value.trim() : note;
      const doUpd = fromAi && $("#pxAiDoUpd") ? $("#pxAiDoUpd").checked : false;
      const newSt = fromAi && $("#pxAiResSt") ? $("#pxAiResSt").value : "";

      st.busy = true;
      const btns = box.querySelectorAll("button"); btns.forEach((b) => { if (b.id !== "pxAiX") b.disabled = true; });
      let n = 0, stUpdated = "";
      try {
        const tagNote = `[${cat}] ${sumTxt || note}`.trim();
        for (let i = 0; i < urls.length; i++) {
          setMsg(`กำลังบันทึกลิงก์ ${i + 1}/${urls.length}…`);
          await hubCall("post", { task: tid, url: urls[i], label: `${cat}${sumTxt ? " — " + cut(sumTxt, 75) : ""}`, text: tagNote });
          n++;
        }
        for (let i = 0; i < validFiles.length; i++) {
          const f = validFiles[i];
          setMsg(`กำลังอัปโหลดไฟล์ ${i + 1}/${validFiles.length}: ${f.name}…`);
          await hubCall("upload", { task: tid, name: f.name, mime: f.type || "application/octet-stream", note: tagNote, b64: await hubB64(f) });
          n++;
        }
        if (!urls.length && !validFiles.length && (note || sumTxt)) {
          setMsg("กำลังบันทึกข้อความลงชีต…");
          await hubCall("post", { task: tid, text: tagNote });
          n++;
        }
        if (doUpd && tid) {
          setMsg(`กำลังอัปเดตสถานะงาน ${tid} ลง Google Sheet…`);
          const h = hT(tid);
          const tk = PLD && PLD.plan && PLD.plan.tasks.find((x) => x.id === tid);
          const curSt = (h && h.c.status) || (tk && tk.status) || "";
          const curNote = String((h && h.c.note) || (tk && tk.note) || "").trim();
          const cells = {};
          if (newSt && newSt !== curSt) cells.status = newSt;
          if (sumTxt && !curNote.includes(sumTxt)) {
            const dNow = new Date();
            const stamp = `${dNow.getDate()}/${dNow.getMonth() + 1}/${String(dNow.getFullYear() + 543).slice(-2)}`;
            cells.note = curNote ? `${curNote} | [${stamp}] ${sumTxt}` : `[${stamp}] ${sumTxt}`;
          }
          if (Object.keys(cells).length) {
            await hubCall("updateTask", { id: tid, cells });
            if (h) { Object.assign(h.c, cells); h.c.upd = "เมื่อสักครู่ · " + byVal; }
            applyHub();
            stUpdated = cells.status ? `${tid} → ${cells.status}` : `${tid} (อัปเดตหมายเหตุ)`;
          }
        }
        closeModal();
        toast(stUpdated ? `นำเข้า ${n} รายการ และอัปเดต ${stUpdated} ลงชีตแล้ว` : `นำเข้า ${n} รายการลงระบบแล้ว`);
        HUBST = 0; hubLoad(true);
        if (prefill && typeof prefill.onDone === "function") prefill.onDone();
        if (TAB === "plan") redraw();
      } catch (e) {
        setMsg(`ไม่สำเร็จ (ส่งแล้ว ${n} รายการ): ${e.message || e}`, true);
        btns.forEach((b) => (b.disabled = false));
      } finally { st.busy = false; }
    };

    $("#pxAiRun").onclick = runAnalyze;
    $("#pxAiDirect").onclick = () => commitIngest(false);
    if (prefill && prefill.autoRun) setTimeout(runAnalyze, 60);
  }
  window.pxAiOpen = pxAiOpen;

  /* ---------- หน้า ---------- */
  function onClick(e) {
    const P = DB.plan, t = e.target;
    const hb = t.closest("[data-hub]"); if (hb) { e.preventDefault(); return hubAct(hb.dataset.hub, hb.dataset); }
    const aiup = t.closest("[data-pxaiup]"); if (aiup) { e.stopPropagation(); e.preventDefault(); return pxAiOpen(aiup.dataset.pxaiup || ""); }
    const godb = t.closest("[data-pxgodb]"); if (godb) { e.stopPropagation(); e.preventDefault(); return typeof go === "function" ? go(godb.dataset.pxgodb) : null; }
    const gt = t.closest("[data-pxgt]"); if (gt) { e.stopPropagation(); PX.gtOpen = gt.dataset.pxgt === "open"; return redraw(); }
    const ce = t.closest("[data-pxc]"); if (ce && !t.closest("a")) { e.stopPropagation(); return shEdit(ce); }
    const dl = t.closest("[data-pxdel]"); if (dl) { e.stopPropagation(); const [i, k] = dl.dataset.pxdel.split(":").map(Number); return shDel(i, k); }
    const ad = t.closest("[data-pxadd]"); if (ad) { e.stopPropagation(); return shAdd(+ad.dataset.pxadd); }
    const ed = t.closest("[data-pxe]");
    if (ed) { const d = ed.dataset; e.stopPropagation(); if (ed.disabled) return;
      if (d.pxe === "owner") return rw() ? ownPop(ed, d.pxk, d.id) : null;
      if (d.pxe === "docs") return docPop(ed, d.id);
      if (d.pxe === "due") { if (!rw()) return; const i = ed.querySelector("input"); try { i.showPicker(); } catch (x) { i.style.cssText = "position:static;opacity:1;pointer-events:auto"; i.focus(); } return; }
      if (d.pxe === "note") { if (!rw() || ed.querySelector("textarea")) return; const tk = PLD.plan.tasks.find((x) => x.id === d.id), v0 = tk ? tk.note : "";
        ed.style.cssText = "display:block;overflow:visible"; ed.innerHTML = `<textarea rows="3">${E(v0)}</textarea>`; const ta = ed.querySelector("textarea"); ta.focus(); ta.setSelectionRange(v0.length, v0.length);
        let dn = 0; const fin = (ok) => { if (dn) return; dn = 1; const v = ta.value.trim(); if (ok && v !== v0) save("task", d.id, { note: v }); else redraw(); };
        ta.onblur = () => fin(true); ta.onkeydown = (ev) => { if (ev.key === "Escape") fin(false); else if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); fin(true); } }; return; } }
    const q = t.closest("[data-pxq]"); if (q) { const tid = q.dataset.pxtid || "pxt"; xtSet(tid, "k", q.dataset.pxq, true); return redraw(); }
    const k = t.closest("[data-pxkpi]");
    if (k) {
      if (isP2() && PLDV === "plan") {
        const S = xtS("pxth"); S.f = {}; S.q = ""; if (k.dataset.pxkpi) xtSet("pxth", "k", k.dataset.pxkpi, true);
        redraw(); const el = $("#pxHomeT"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); return;
      }
      const S = xtS("pxt"); S.f = {}; S.q = ""; if (k.dataset.pxkpi) xtSet("pxt", "k", k.dataset.pxkpi, true); PLDV = "tk"; pPlan(true); return window.scrollTo(0, 0);
    }
    const tm = t.closest("[data-pxteam]");
    if (tm) {
      if (isP2() && PLDV === "plan") {
        const S = xtS("pxth"); S.f = {}; S.q = ""; xtSet("pxth", "tm", tm.dataset.pxteam === "(ยังไม่ระบุชุด)" ? "(ยังไม่ระบุ)" : tm.dataset.pxteam, true);
        redraw(); const el = $("#pxHomeT"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); return;
      }
      const S = xtS("pxt"); S.f = {}; S.q = ""; xtSet("pxt", "tm", tm.dataset.pxteam === "(ยังไม่ระบุชุด)" ? "(ยังไม่ระบุ)" : tm.dataset.pxteam, true); PLDV = "tk"; pPlan(true); return window.scrollTo(0, 0);
    }
    const g = t.closest("[data-psgo]"); if (g) { PLDV = g.dataset.psgo; pPlan(true); return window.scrollTo(0, 0); }
    const lh = t.closest(".pxlh[data-go]"); if (lh) return go(lh.dataset.go);
    const lk = t.closest(".pxlk[data-psht]"); if (lk) return window.pshBarClick(e);
    if (t.closest("select,input,textarea,a[href^='http']")) return;
    return pldClick(e, P);
  }
  function onChange(e) {
    const x = e.target.closest("[data-pxf]"); if (!x) return; const d = x.dataset;
    if (d.pxf === "due" && !x.value) return;
    save(d.pxk === "iss" ? "iss" : "task", d.id, { [d.pxf]: x.value });
  }
  const pPlan0 = window.pPlan;
  window.pPlan = function (keep) {
    if (window.navSubSync) setTimeout(navSubSync, 0);                      // แท็บย่อยใต้เมนูซ้ายตรงกับแท็บในหน้า
    if (!pshOn()) return pPlan0(keep);
    const m = $("#main"), P = DB.plan; popClose();
    if (!PLD) PLD = pldCalc(JSON.parse(JSON.stringify(P)));
    if (!keep && PLDLIVE !== 1) setTimeout(pldLive, 30);
    if (HUBST === 0 && pldWs().url) setTimeout(() => hubLoad(), 60);
    const tg = tabOf(/^งาน$/), ti = tabOf(/^ประเด็น$/); let v = PLDV;
    if (v === "sh:0" || (tg && v === "sh:" + tg.gid)) v = PLDV = "tk";
    if (ti && v === "sh:" + ti.gid && HUB && HUB.issues) v = PLDV = "is";
    if (v === "is" && !(HUB && HUB.issues) && (HUBST === 3 || !pldWs().url)) v = ti ? "sh:" + ti.gid : "plan";
    if (v === "news" || v === "hub" || v === "pend") { m.onchange = null; return pPlan0(true); }
    PX.sheet = null; PX.emb = null;
    const body = v === "tk" ? '<div class="card pxcard"><div id="pxT"></div></div>'
      : v === "is" ? (HUB && HUB.issues ? `<div class="card pxcard"><div id="pxI"></div></div>${!(window.navNA && navNA("iss")) ? `<p style="margin:10px 2px"><button type="button" class="chip" onclick="go('iss')">${ic("zoom", 13)} ประเด็นนำสืบจากข้อมูลในระบบ ›</button></p>` : ""}` : '<div class="card"><p class="pxempty">กำลังอ่านประเด็นจากชีต…</p></div>')
      : /^sh:/.test(v) ? sheet(v.slice(3)) : home();
    m.innerHTML = `<div class="pld px">${body}</div>`; m.onclick = onClick; m.onchange = onChange;
    if (v === "tk") tasks("#pxT", "pxt"); else if (v === "is" && HUB && HUB.issues) issues(); else if (/^sh:/.test(v)) sheetWire(); else if (isP2()) tasks("#pxHomeT", "pxth");
  };
  window.pxPull = pull;
})();
