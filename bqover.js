/* ภาพรวมตอนเต็มจอของผังเส้นเงินแบบถังเงิน (ผู้ใช้สั่ง 14 ธ.ค. 69 "เมื่อกดขยายเต็มจอเพื่อให้เห็นเส้นเงินได้ชัดเจน" แล้วเลือกภาพข้อเสนอ 1 "ทำพร้อมกัน 2 เรื่อง แต่พวกรูปถังน้ำจะหายหรือไม่เพราะรูปแบบเดิมดูง่ายอยู่แล้ว")
   เต็มจอ = เปิดมาเป็น ภาพรวม เห็นทั้งผังในจอเดียว : ผู้บริจาครวมเป็นกล่องละเหตุการณ์ · แสดงผู้รับรายใหญ่ก่อน ที่เหลือรวมเป็น อีก n ปลายทาง (ยอดครบทุกบาท กดขยายได้) · เส้นของยอดมากกว่าหนากว่าเล็กน้อย (2.4–7 px ; ผู้ใช้สั่ง 14 ธ.ค. 69 ค่ำ "เส้นเงินหนาเกินเอาใหญ่กว่ากันไม่มาก" ห้ามกลับไปหนาตามสัดส่วนยอด) และออกจากบัญชีเป็นเส้นเดียวแล้วแยกเข้าผู้รับ · รูปถังน้ำแบบเดิมอยู่ครบทุกบัญชี
   สลับเป็น ทุกรายการ (ผังเดิมทั้งผัง) ได้ · เดินทีละทอด = เน้นเฉพาะทอดนั้นแล้วขยายให้พอดีจอ ; วิธีไล่เงินและการนับกรรมใช้ผลชุดเดียวกับผังเดิม (bqRT) ไม่คำนวณใหม่
   + แผนที่ย่อมุมขวาล่าง ใช้กับทุกผังที่เต็มจอแล้วใหญ่กว่าจอ ; ห้ามเขียนชื่อบุคคล / คดีในไฟล์นี้ */
(function () {
  const W0 = 2.4, W1 = 7, TOP = 3, Y0 = 34, VG = 12;                     // W0–W1 = ความหนาเส้น น้อยสุด–มากสุด (px) · TOP = จำนวนปลายทางที่แสดงต่อบัญชี
  const Z = (window.bqOZ = { dn: {}, dall: 0, z: "f", x: {}, ev: 0, st: 0, pz: null });   // สถานะของภาพรวม แยกจากผังเดิม : จำนวนปลายทาง / ซูม / บัญชีที่คลี่ / ขั้นที่เดินอยู่ (ใช้ร่วมกับทุกรายการ) / pz = ซูมของทุกรายการก่อนเริ่มเดิน
  const pf = () => typeof PREF === "object" && PREF, per = () => typeof perOn === "function" && perOn();
  window.bqOvOk = () => per() && typeof bqFS === "function" && bqFS() && !avVOn() && (typeof avTab !== "function" || avTab() === "bk");
  window.bqOvOn = () => !!window.bqOvF || bqOvOk() && !(pf() && PREF.bqOv === 0);
  window.bqOvIn = () => { Z.z = "f"; Z.st = 0; Z.ini = 1; };             // เข้าเต็มจอ : เริ่มที่เห็นทั้งผัง
  let ST = [];                                                           // ขั้นของการเดินทีละทอด : [{t ข้อความ, b กรอบในผัง}]

  const nmS = (ai) => String(DB.accounts[ai].name || "").replace(/^(น\.ส\.|นางสาว|นาง|นาย|บจก\.|บริษัท)\s*/, "");
  const tx1 = (R, D, o) => `เงินเข้า ${nmS(R.ai)} ${bqMx(R.pool)} จาก ${fmt0(D.acts.length)} กรรม${o.bal && R.B0 ? " + คงเหลือเดิม" : ""}${o.mix && R.mixAll ? " + ปะปน" : ""}`, txH = (L, h) => `${L.length === 1 ? nmS(L[0].ai) : `${fmt0(L.length)} บัญชีในทอดที่ ${h}`} โอนออก ${bqMx(L.reduce((t, R) => t + R.tout, 0))} · ${fmt0(L.reduce((t, R) => t + R.take.length, 0))} ครั้ง`;
  /* ขั้นของผัง ทุกรายการ : ใช้ขอบเขตคอลัมน์ที่ตัววาดเดิมบอกไว้ (bqGeo.c) ไม่แตะตัววาด ; x = ช่วงที่ให้เห็นชัด นอกช่วง = ม่านจาง */
  function stepsF() { const C = bqGeo.c || [], D = bqData(), o = bqCur(), T = bqRT(D, o); ST = []; if (C.length < 2) return; const e1 = (c) => c.x + c.w + 10;
    ST.push({ t: tx1(T.nodes[0], D, o), x: [0, e1(C[1])], b: [0, Math.min(C[0].y, C[1].y), e1(C[1]), Math.max(C[0].b, C[1].b)] });
    for (let h = 1; C[h + 1] && C[h].p.length; h++) ST.push({ t: txH(C[h].p.map((p) => p.R), h), x: [C[h].x - 3, e1(C[h + 1])], b: [C[h].x - 3, Math.min(...C[h].p.map((p) => p.y), C[h + 1].y), e1(C[h + 1]), C[h + 1].b] }); }
  function veil(h) { const sv = h && h.querySelector("svg:not(.ic)"); if (!sv) return; sv.querySelectorAll(".ovveil").forEach((g) => g.remove()); const s = Z.st && ST[Z.st - 1]; if (!s || !s.x || bqOvOn()) return;
    const W = +sv.getAttribute("width"), H = +sv.getAttribute("height"), g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "ovveil"); g.setAttribute("pointer-events", "none");
    for (const [a, b] of [[0, s.x[0]], [s.x[1], W]]) if (b - a > 1) { const r = document.createElementNS("http://www.w3.org/2000/svg", "rect"); r.setAttribute("x", a); r.setAttribute("y", 0); r.setAttribute("width", b - a); r.setAttribute("height", H); g.appendChild(r); } sv.appendChild(g); }

  window.bqFlowO = function (T, D) {
    const o = bqCur(), HV = HPJ ? hpKids(T) : new Set(); bqDests.V = HPJ ? HV : null;
    const R0 = T.nodes[0], NW = Math.max(300, bqNodeW(T, o)), EW = 250, CE = 262, X0 = 14, nodeOf = new Map(T.nodes.map((n) => [n.hop + ":" + n.ai, n])), placed = new Set([R0.id]);
    const tot = Math.max(R0.tout, R0.pool, 1), wd = (v) => W0 + (W1 - W0) * Math.sqrt(Math.min(1, Math.max(0, v) / tot)), fit = (t, w, px, b) => avCut(String(t || ""), w, px, b), tx = (x, y, t, z) => avTx(x, y, t, z);
    const cols = [[], [{ kind: "node", R: R0, op: 1 }]];
    /* คลี่ไว้ให้ : ทอดแรก + บัญชีที่รับเงินมากที่สุดของทอดแรก + บัญชีที่เงินไปถึงการช่วยเหลือ ; บัญชีอื่นหุบไว้ (กด ＋ ดูต่อ) */
    for (let h = 1; cols[h] && cols[h].length; h++) {
      const nx = [];
      for (const b of cols[h]) { if (b.kind !== "node" || !b.op) continue; b.ch = []; const L = bqDests(b.R), big = L.filter((d) => d.kind === "kid").sort((p, q) => q.amt - p.amt)[0];
        for (const d of L) { let c;
          if (d.kind === "kid") { const ch = nodeOf.get(b.R.hop + 1 + ":" + d.ai); if (!ch) continue;
            if (placed.has(ch.id)) c = { kind: "ref", R: ch, d, P: b.R }; else { placed.add(ch.id); const k = bqSK(ch), can = ch.take.length > 0; c = { kind: "node", R: ch, d, can, op: can && (Z.x[k] != null ? Z.x[k] : Z.dall ? +(Z.dall > 0) : (h === 1 && d === big) || HV.has(ch.ai) ? 1 : 0) }; } }
          else c = { kind: "end", d, R: b.R };
          b.ch.push(c); nx.push(c); } }
      if (nx.length) cols[h + 1] = nx;
    }
    cols.forEach((C, h) => h && C.forEach((b) => { b.w = b.kind === "node" ? NW : CE; b.h = b.kind === "node" ? (b.op ? bqNodeHt(T, b.R) : 104) : b.d.end === "less" ? 50 : b.d.end === "more" ? 70 : 64; }));
    /* คอลัมน์ซ้าย : เหตุการณ์ (ยอดน้อยรวมเป็นกล่องเดียว) + คงเหลือเดิม + ปะปน */
    let EV = bqEvents(D).slice(), rest = null;
    if (EV.length > 8 && !Z.ev && !(Z.dall > 0)) { const S = new Set(EV.slice().sort((a, b) => b.v - a.v).slice(0, 7)); const R = EV.filter((e) => !S.has(e)); EV = EV.filter((e) => S.has(e)); rest = { rest: R.length, n: R.reduce((t, e) => t + e.n, 0), v: R.reduce((t, e) => t + e.v, 0) }; }
    cols[0] = EV.map((e) => ({ kind: "ev", e, v: e.v, on: 1, col: AV_IN, h: 70 })).concat(rest ? [{ kind: "evr", e: rest, v: rest.v, on: 1, col: AV_IN, h: 48 }] : []);
    cols[0].push({ kind: "src", lab: "ยอดคงเหลือเดิม", v: R0.B0, on: o.bal, col: BQ_C.bal, h: 46 }, { kind: "src", lab: "เงินปะปน", cn: ` · ${fmt0(R0.mixAllN)} ครั้ง`, v: R0.mixAll, on: o.mix, col: BQ_C.mix, h: 46 });
    /* แนวตั้ง : ผู้รับของบัญชีเดียวกันอยู่ติดกัน กึ่งกลางตรงกับบัญชีที่โอน ไม่ล้ำกลุ่มก่อนหน้า */
    const span = (C) => C.reduce((s, b) => s + b.h + VG, -VG), put = (C, y) => { C.forEach((b) => { b.y = y; y += b.h + VG; }); return y; }, root = cols[1][0];
    let bot = 0; if (cols[2]) put(cols[2], Y0);
    const c2 = cols[2] ? span(cols[2]) : root.h, mid0 = Y0 + Math.max(c2, root.h, Math.min(span(cols[0]), 900)) / 2; if (cols[2] && c2 < mid0 * 2 - Y0 * 2) put(cols[2], Math.max(Y0, mid0 - c2 / 2));
    root.y = Math.max(Y0, mid0 - root.h / 2); put(cols[0], Math.max(Y0, mid0 - span(cols[0]) / 2));
    for (let h = 2; cols[h]; h++) { let fr = Y0; cols[h].forEach((b) => { if (!b.ch || !b.ch.length) return; const s = span(b.ch), y = Math.max(fr, b.y + b.h / 2 - s / 2); fr = put(b.ch, y) + 16; }); }
    /* เส้น : 1 บัญชีที่โอนออก = 1 เส้นหลักของตัวเอง แล้วแยกเข้าผู้รับทีละราย (มุมฉากแบบรวมเส้น) ; จุดต่อที่ขอบกล่อง = ระดับเดียวกับผู้รับที่ใกล้กึ่งกลางที่สุด จึงมีเส้นตรงเมื่อทำได้ ; ต่างระดับเพียงเล็กน้อย = ดึงให้ตรง */
    const cy = (b) => b.y + b.h / 2, port = (L, b, at) => { const m = cy(b), q = L.map((c) => cy(c[at])).filter((y) => y >= b.y + 16 && y <= b.y + b.h - 16).sort((s, t) => Math.abs(s - m) - Math.abs(t - m)); return q.length ? q[0] : m; };
    const ends = (L, at, p) => L.forEach((c) => { const a = c[at], m = cy(a); c.p = p; c.e = Math.abs(m - p) < 26 && p >= a.y + 10 && p <= a.y + a.h - 10 ? p : m; }), ports = (L, b, at) => { const w = Math.max(...L.map((c) => c.q)); ends(L, at, port(L, b, at)); L.forEach((c) => { c.lx = w / 2; }); return w; };
    const inn = cols[0].filter((b) => b.on && b.v > 0).map((b) => ({ a: b, q: wd(b.v) })), PA = [];
    /* ที่มาของเงิน : บริจาค (ทุกเหตุการณ์รวมเป็นเส้นเดียว) / คงเหลือเดิม / ปะปน คนละเส้นคนละสี ห่างกันพอให้เห็นแยก ; ลำดับเส้นตั้งเลือกให้ตัดกันน้อยที่สุด */
    const SG = [inn.filter((l) => l.a.kind !== "src")].concat(inn.filter((l) => l.a.kind === "src").map((l) => [l])).filter((L) => L.length), sp = SG.map((L) => Math.max(root.y + 18, Math.min(root.y + root.h - 18, L.map((l) => cy(l.a)).sort((s, t) => Math.abs(s - cy(root)) - Math.abs(t - cy(root)))[0])));
    for (let i = 1; i < sp.length; i++) sp[i] = Math.max(sp[i], sp[i - 1] + 24); for (let i = sp.length - 1, hi = root.y + root.h - 18; i >= 0; i--, hi -= 24) sp[i] = Math.min(sp[i], hi); SG.forEach((L, i) => ends(L, "a", sp[i]));
    const sx = (O) => { const X = []; O.forEach((i, k) => { X[i] = -13 * k; }); let n = 0; SG.forEach((A, i) => SG.forEach((B, j) => { if (i === j) return; const q = B.flatMap((l) => [l.e, l.p]), a = Math.min(...q), b = Math.max(...q); if (b - a < 1) return; const hit = (y) => y > a - 1 && y < b + 1; A.forEach((l) => { if (hit(l.e) && X[j] < X[i]) n++; }); if (hit(sp[i]) && X[j] > X[i]) n++; })); return [n, X]; };
    for (let h = 1; cols[h]; h++) PA[h] = cols[h].filter((b) => b.ch && b.ch.length).map((b) => { const L = b.ch.filter((c) => !(c.d.end === "less")).map((c) => ({ c, q: wd(c.d.amt) })); return { b, L, w: ports(L, b, "c"), lc: bqP() ? pcDeep(accCol(b.R.ai)) : "#00264D" }; });
    /* แนวเส้นตั้งของแต่ละบัญชีไม่ใช้ร่วมกัน : ลองทุกลำดับแล้วใช้ลำดับที่เส้นตัดกันน้อยที่สุด */
    const seg = (p, x) => p.L.map((l) => [l.p, l.e, x + (l.lx || 0)]), cross = (A, B) => { let n = 0; const H = (P, Q) => P.forEach(([p, e, x]) => Q.forEach(([p2, e2, x2]) => { const a = Math.min(p2, e2), b = Math.max(p2, e2); if (a === b) return; if (p > a && p < b && x2 < x) n++; if (e > a && e < b && x2 > x) n++; })); H(A, B); H(B, A); return n; };
    const perms = (L) => (L.length < 2 ? [L] : L.flatMap((x, i) => perms(L.filter((_, j) => j !== i)).map((r) => [x, ...r])));
    const sX = perms(SG.map((_, i) => i)).map(sx).sort((a, b) => a[0] - b[0])[0] || [0, []]; SG.forEach((L, i) => L.forEach((l) => { l.lx = -sX[1][i]; })); const gap = [84];
    for (let h = 1; PA[h]; h++) { const L = PA[h]; let best = null; for (const O of L.length <= 5 ? perms(L.map((_, i) => i)) : [L.map((_, i) => i)]) { let x = 22; const X = []; O.forEach((i) => { X[i] = x; x += L[i].w + 14; }); let n = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) n += cross(seg(L[i], X[i]), seg(L[j], X[j])); if (!best || n < best.n) best = { n, X, x }; if (!n) break; } L.forEach((p, i) => { p.x = best.X[i]; }); gap[h] = Math.max(84, best.x + 22); }
    const cw = cols.map((C, h) => (h ? Math.max(...C.map((b) => b.w)) : EW)), cx = [X0]; for (let h = 1; h < cols.length; h++) cx[h] = cx[h - 1] + cw[h - 1] + gap[h - 1];
    cols.forEach((C, h) => C.forEach((b) => { b.x = cx[h]; if (!h) b.w = EW; bot = Math.max(bot, b.y + b.h); }));
    const W = cx[cols.length - 1] + cw[cols.length - 1] + X0 + 6, H = bot + 16;
    { const all = cols.slice(1).flat(), tg = bqDupTags(all.map((b) => (b.kind === "node" || b.kind === "ref" ? bqKa(b.R.ai) : bqEndKey(b.d)))); all.forEach((b, i) => { b.tag = tg[i]; }); }
    const G = (st, h) => `<g data-ovh="${st}">${h}</g>`;
    const path = (x0, p, lx, e, x1) => (p === e ? `M${x0},${p.toFixed(1)} H${x1}` : `M${x0},${p.toFixed(1)} H${lx.toFixed(1)} V${e.toFixed(1)} H${x1}`);
    const line = (d, c, q, at, tt, hit) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${q.toFixed(1)}"/><g class="bqll" ${at} style="cursor:pointer"><title>${esc(tt)}</title><path d="${hit}" fill="none" stroke="transparent" stroke-width="15"/></g>`;   // กดได้เฉพาะช่วงที่เป็นของผู้รับรายนั้น ไม่รวมช่วงเส้นหลักที่ใช้ร่วมกัน
    const tip = (x, y, q, c) => { const a = q / 2 + 4.2, l = 8 + q * 0.5; return `<path d="M${x},${y.toFixed(1)} l${-l},${-a} v${2 * a} z" fill="${c}"/>`; }, tl = (q) => 7 + q * 0.5;
    let L_ = "", B_ = "", HD = ""; ST = [];
    /* ขั้นที่ 1 : ที่มาของเงิน → บัญชีแรก */
    for (const L of SG) { const q = Math.max(...L.map((l) => l.q)), c = L[0].a.kind === "src" ? L[0].a.col : "#F2A33A";
      for (const l of L) { const b = l.a, x0 = b.x + b.w, lx = root.x - 28 - l.lx, x1 = root.x - tl(q); L_ += G("1", line(path(x0, l.e, lx, l.p, x1), c, l.q, b.kind === "ev" && b.e.no ? `data-bqev="${b.e.no}"` : "data-ovx", `${b.kind === "src" ? b.lab : b.e.t || "เหตุการณ์อื่น"} → ${DB.accounts[R0.ai].name} : ${avB(b.v)} บาท`, `M${x0},${l.e.toFixed(1)} H${lx.toFixed(1)}`)); }
      L_ += G("1", tip(root.x - 1, L[0].p, q, c)); }
    for (let h = 1; PA[h]; h++) { const hp = [], ha = [];
      for (const p of PA[h]) { const b = p.b, x0 = b.x + b.w, nm = DB.accounts[b.R.ai].name || "", lx = x0 + p.x + p.w / 2;
        for (const l of p.L) { const c = l.c, d = c.d, x1 = c.x - tl(l.q), br = `M${(lx - p.w / 2).toFixed(1)},${l.e.toFixed(1)} H${x1}`, dd = path(x0, l.p, lx, l.e, x1), N = bqEndL(d);
          L_ += G(h + 1, line(dd, p.lc, l.q, d.kind === "kid" ? `data-bqn="${d.ai}"` : `data-bqd="${d.rid}|${d.k}"`, `${nm} → ${N.lab} : ${avB(d.amt)} บาท · ${fmt0(d.n)} ครั้ง · ${bqWhen(d)}`, br) + tip(c.x - 1, l.e, l.q, p.lc));
          const z = !HPJ || !hpOn() ? "" : d.kind === "kid" ? (HV.has(d.ai) ? "via" : "") : d.hp ? (hpOf(d.hp) || {}).st : ""; if (z) { const tk = p.L.length > 1 && z !== "via" ? `M${x0},${l.p.toFixed(1)} H${lx.toFixed(1)}${l.p === l.e ? "" : ` V${l.e.toFixed(1)}`}` : ""; if (tk) hp.push([tk, "via", p.lc, "", l.q]); hp.push([tk ? br : dd, z, p.lc, "", Math.min(l.q, 6)]); ha.push([c.x - 1, l.e, z, p.lc]); } } }   // ช่วงเส้นหลักที่ใช้ร่วมกับผู้รับรายอื่น = แกนเหลือง ; เหลืองเต็มเส้นเฉพาะช่วงของปลายทางช่วยเหลือ
      if (hp.length) L_ += G(h + 1, hpDraw(hp, ha)); }
    /* กล่อง */
    const fr = (b, col, on, at) => `<g${at || ""}><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="${on ? bqTn(col) : "#F5F7F9"}" stroke="${on ? col : BQ_C.off}" stroke-width="${on ? 2 : 1}"${on ? "" : ' stroke-dasharray="5 3"'}/><rect x="${b.x}" y="${b.y}" width="8" height="${b.h}" rx="3" fill="${on ? col : BQ_C.off}"/>`;
    HD += G("1", `<text x="${X0}" y="16" font-size="13" font-weight="700" fill="#00264D">ที่มาของเงิน</text>`);
    cols.forEach((C, h) => { if (h) HD += G(h === 1 ? "1 2" : `${h} ${h + 1}`, bqHh(h, cx[h], 2, h === 1 ? "ทอดที่ 1 · บัญชีที่รับเงิน" : `ทอดที่ ${h} · ผู้รับเงินจากทอดที่ ${h - 1}`)); });
    for (const b of cols[0]) { const e = b.e;
      if (b.kind === "ev") B_ += G("1", `<g${bqEvA(e)}><title>${esc(e.title)} — กดดูผู้บริจาคทุกราย</title><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="#FFE0B2" stroke="#EF6C00" stroke-width="2"/>` + tx(b.x + 13, b.y + 20, fit((e.no ? `ครั้งที่ ${e.no} ` : "") + e.t, EW - 22, 13.5, 1), { s: 13.5, b: 1 }) + tx(b.x + 13, b.y + 37, fit(e.d ? `เปิดรับ ${e.d}` : "", EW - 22, 11.5), { s: 11.5, c: "#5D4037" }) + tx(b.x + 13, b.y + 58, fit(`${bqMx(e.v)} · ${fmt0(e.n)} กรรม`, EW - 22, 14, 1), { s: 14, b: 1, c: "#BF360C" }) + `</g>`);
      else if (b.kind === "evr") B_ += G("1", `<g data-bqov="ev" style="cursor:pointer"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="#FFF3E0" stroke="#EF6C00" stroke-width="1.6" stroke-dasharray="6 4"/>` + tx(b.x + 13, b.y + 19, `อีก ${fmt0(e.rest)} เหตุการณ์ (กดแสดง)`, { s: 12.5, b: 1 }) + tx(b.x + 13, b.y + 38, fit(`${bqMx(e.v)} · ${fmt0(e.n)} กรรม`, EW - 22, 13, 1), { s: 13, b: 1, c: "#BF360C" }) + `</g>`);
      else B_ += G("1", fr(b, b.col, b.on) + tx(b.x + 17, b.y + 18, b.lab + (b.on ? "" : " · ไม่นับ"), { s: 12, b: 1, c: b.on ? "#1f2937" : "#9aa3ad" }) + tx(b.x + 17, b.y + 37, fit(`${bqMx(b.v)}${b.cn || ""}`, EW - 26, 13, 1), { s: 13, b: 1, c: b.on ? "#00264D" : "#9aa3ad" }) + `</g>`); }
    for (let h = 1; cols[h]; h++) for (const b of cols[h]) {
      const sg = h === 1 ? "1 2" : b.op ? `${h} ${h + 1}` : `${h}`; let s;
      if (b.kind === "node" && b.op) { s = bqNodeSvg(T, b.R, o, b.x, b.y, b.w, b.tag); if (h > 1) s += pill(b.x + b.w - 8, b.y + 8, "−", `data-bqov="x:${bqSK(b.R)}:0"`, "หุบบัญชีนี้"); }
      else if (b.kind === "node") s = mini(T, b, o);
      else if (b.kind === "ref") { const L = bqEndL(b.d); s = end(b, L, b.d, `class="bqnd" data-bqn="${b.R.ai}"`, "↑ ดูถังด้านบน", "#E65100"); }
      else if (b.d.end === "less") s = bqMoreSvg(b.x, b.y, b.w, 46, b.d, b.R);
      else if (b.d.end === "more") s = more(b);
      else { const L = bqEndL(b.d); s = end(b, L, b.d, `class="bqd" data-bqd="${b.d.rid}|${b.d.k}"${bqHpN(b.d)}`, L.tag, L.tc) + bqBadge(b.x + b.w - 17, b.y + 17, b.d) + bqHpB(b.x + b.w - 3, b.y + b.h - 3, b.d); }
      B_ += G(sg, s); }
    function end(b, L, d, at, note, nc) { const p = `${bqPct(d.amt, (d.kind === "kid" ? b.P : b.R).tout)}%`;
      return `<g ${at} style="cursor:pointer"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="${bqTn(L.col)}" stroke="${L.col}" stroke-width="2"/><rect x="${b.x}" y="${b.y}" width="8" height="${b.h}" rx="3" fill="${L.col}"/>` + bqNmT(b.x + 17, b.y + 19, L.lab, b.tag, b.w - 50, 13) +
        tx(b.x + 17, b.y + 35, fit(L.sub || bqWhen(d), b.w - 46, 11), { s: 11, c: "#546E7A" }) + (note ? tx(b.x + b.w - 12, b.y + 35, note, { s: 10.5, b: 1, c: nc, a: "end" }) : "") + tx(b.x + 17, b.y + 54, fit(`${bqMx(d.amt)} · ${fmt0(d.n)} ครั้ง · ${p}`, b.w - 34, 13, 1), { s: 13, b: 1, c: "#00264D" }) + `</g>`; }
    function more(b) { const d = b.d, k = bqSK(b.R); let px = b.x + 17, s = `<g data-bqm="${k}|10|${d.sn}" style="cursor:pointer"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="#fff" stroke="#78909C" stroke-width="1.8" stroke-dasharray="6 4"/>` + tx(b.x + 17, b.y + 19, `อีก ${fmt0(d.c)} ปลายทาง`, { s: 13, b: 1 }) + tx(b.x + 17, b.y + 37, fit(`${bqMx(d.amt)} · ${fmt0(d.n)} ครั้ง · ${bqPct(d.amt, b.R.tout)}%`, b.w - 30, 12.5, 1), { s: 12.5, b: 1, c: "#00264D" });
      for (const [t, a, on] of [[`＋${fmt0(Math.min(10, d.c))}`, `data-bqm="${k}|10|${d.sn}"`, 1], ["ทั้งหมด", `data-bqm="${k}|all"`], ["รายชื่อ", `class="bqd" data-bqd="${d.rid}|more"`]].concat(d.sn > TOP ? [["− หุบ", `data-bqm="${k}|less"`]] : [])) { const [g, pw] = bqPill(px, b.y + 58, t, a, on); s += g; px += pw; } return s + `</g>`; }
    /* ขั้นของการเดินทีละทอด */
    const bx = (A) => [Math.min(...A.map((b) => b.x)), Math.min(...A.map((b) => b.y)), Math.max(...A.map((b) => b.x + b.w)), Math.max(...A.map((b) => b.y + b.h))];
    ST.push({ t: tx1(R0, D, o), b: bx([...cols[0], root]) });
    for (let h = 1; PA[h] && PA[h].length; h++) ST.push({ t: txH(PA[h].map((p) => p.b.R), h), b: bx(PA[h].flatMap((p) => [p.b, ...p.b.ch])) });
    if (Z.st > ST.length) Z.st = 0;
    bqGeo(cols, (h) => cx[h], (h) => cw[h], H);
    return `<svg class="ovsvg" data-ovs="${Z.st}" width="${Math.ceil(W)}" height="${Math.ceil(H)}" viewBox="0 0 ${Math.ceil(W)} ${Math.ceil(H)}" font-family="${AV_FONT}">${pcSvgS(HD + L_ + B_)}</svg>`;
  };
  const pill = (xr, y, t, at, tt) => { const w = bqTw(t, 11.5, 1) + 18; return `<g ${at} style="cursor:pointer"><title>${esc(tt || t)}</title><rect x="${(xr - w).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="20" rx="10" fill="#00264D"/><text x="${(xr - w / 2).toFixed(1)}" y="${y + 14}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFD403">${esc(t)}</text></g>`; };
  /* ถังย่อของบัญชีที่ยังไม่คลี่ : รูปถังน้ำแบบเดียวกับถังเต็ม (ชั้นสีชุดเดียวกัน) + เข้า / ออก / สถานะ */
  function mini(T, b, oo) {
    const R = b.R, o = bqO(oo, R.hop), c = bqP() ? accCol(R.ai) : "#00264D", x = b.x, y = b.y, w = b.w, lx = x + 72, n = b.can ? new Set(R.take.map((t) => (t.to != null ? "k" + t.to : t.end + t.ci))).size : 0, fit = (t, ww, px, bb) => avCut(String(t || ""), ww, px, bb);
    const emp = R.done && R.stopT != null && !R.stop, st = R.stop ? `หยุดก่อน ${avDay(DB.tx[R.stop.i][1])}` : emp ? `เงินหมด ${avD(DB.tx[R.stopT][1], R.stopT)}` : R.done ? "ไม่มีเงินออก" : `ยังเหลือ ${bqMx(R.rem)}`;
    return `<g class="bqnd" data-bqn="${R.ai}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${b.h}" rx="10" fill="${bqP() ? bqTn(c) : "#fff"}" stroke="${c}" stroke-width="2"/>` + bqTank(R.id, x + 14, y + 15, 44, b.h - 28, [[o.bal ? R.B0 : 0, BQ_C.bal], [o.mix ? R.mix : 0, BQ_C.mix], [R.tin, R.hop === 1 ? BQ_C.don : BQ_C.prv]]) +
      bqNmT(lx, y + 20, DB.accounts[R.ai].name, b.tag, w - 84, 13) + avTx(lx, y + 36, fit(bqAccL(R.ai), w - 84, 11), { s: 11, c: "#374151" }) + avTx(lx, y + 55, fit(`เข้า ${bqMx(b.d.amt)} · ${fmt0(b.d.n)} ครั้ง`, w - 84, 12.5, 1), { s: 12.5, b: 1, c: "#00264D" }) +
      avTx(lx, y + 73, fit(`ออก ${bqMx(R.tout)} · ${fmt0(R.take.length)} ครั้ง`, w - 84, 12.5, 1), { s: 12.5, b: 1, c: "#00264D" }) + avTx(lx, y + 92, fit(st, w - 84 - (b.can ? 86 : 0), 11, 1), { s: 11, b: 1, c: emp ? "#B3261E" : R.stop ? "#1565C0" : "#B45309" }) + `</g>` + (b.can ? pill(x + w - 10, y + 77, `＋ ดูต่อ ${fmt0(n)}`, `data-bqov="x:${bqSK(R)}:1"`, "คลี่ผู้รับเงินต่อจากบัญชีนี้") : "");
  }

  /* ---------- ปุ่มบนแถบเต็มจอ ---------- */
  const I = (d) => `<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  window.bqOvBar = () => { if (!bqOvOk()) return ""; const on = bqOvOn(), X = bqX(), th = Object.keys(X.dn).length || (X.x && Object.keys(X.x).length), eb = (v, t, d, tt) => { const a = X.dall === v && !th; return `<button type="button" class="${a ? "on" : ""}" data-bqov="e:${v}" aria-pressed="${a}" aria-label="${t}" title="${a ? "กดซ้ำ = กลับเป็นค่าเริ่มต้น" : tt}">${I(d)}<i>${t}</i></button>`; };
    return `<span class="ovb"><span class="bqsg" role="group" aria-label="มุมมองเต็มจอ"><button type="button" class="${on ? "on" : ""}" data-bqov="v:1" title="เห็นทั้งผังในจอเดียว เส้นหนากว่า = ยอดมากกว่า">ภาพรวม</button><button type="button" class="${on ? "" : "on"}" data-bqov="v:0" title="ผังเดิม แสดงผู้บริจาคและปลายทางทุกกล่อง">ทุกรายการ</button></span><span class="ovst" id="ovSt"></span><span class="bqsg ovex" role="group" aria-label="คลี่ / หุบ">${eb(1, "คลี่ทุกแถว", "M12 3v6M9 6l3-3 3 3M12 21v-6M9 18l3 3 3-3M4 12h16", "แสดงทุกบัญชีและทุกปลายทาง")}${eb(-1, "หุบทุกแถว", "M12 3v6M9 6l3 3 3-3M12 21v-6M9 18l3-3 3 3M4 12h16", "เหลือเฉพาะบัญชีที่ไล่ต่อได้ ที่เหลือรวมเป็นกล่องเดียว ยอดครบ")}</span></span>`; };
  function stepH() { const b = document.getElementById("ovSt"); if (!b) return; const n = ST.length, s = Z.st, m = document.querySelector("#avR.bqfs .bqmn"), c0 = document.getElementById("ovCap"); if (c0) c0.remove(); b.closest(".ovb").classList.toggle("wk", !!s);
    if (s && m) { const c = document.createElement("div"); c.id = "ovCap"; c.setAttribute("role", "status"); c.innerHTML = `<b>ขั้น ${s}/${n}</b>${esc(ST[s - 1].t)}`; m.appendChild(c); }   // ข้อความของขั้น อยู่กลางล่างจอ (เดิมอยู่บนแถบ ถูกปุ่มแสดงแถบบนบัง)
    b.innerHTML = s ? `<button type="button" class="ovi" data-bqov="s:${s - 1}" title="ขั้นก่อนหน้า (ลูกศรซ้าย)" aria-label="ขั้นก่อนหน้า">${I("m15 6-6 6 6 6")}</button><b>ขั้น ${s}/${n}</b><button type="button" class="ovi" data-bqov="s:${s < n ? s + 1 : 0}" title="${s < n ? "ขั้นถัดไป (ลูกศรขวา)" : "กลับไปเห็นทั้งผัง"}" aria-label="ขั้นถัดไป">${I("m9 6 6 6-6 6")}</button><button type="button" class="ovi x" data-bqov="s:0" title="กลับไปเห็นทั้งผัง" aria-label="เลิกเดินทีละทอด">✕</button>`
      : n > 1 ? `<button type="button" class="ovgo" data-bqov="s:1" title="เน้นทีละทอด ขยายให้พอดีจอ">${I("M5 12h13M13 6l6 6-6 6")} เดินทีละทอด</button>` : ""; }
  const host = () => document.querySelector("#avR.bqfs .bqfl");
  function focus() {                                                     // ขยายผังไปที่ขั้นที่เลือก (0 = ทั้งผัง)
    const h = host(), on = bqOvOn(), sv = h && h.querySelector(on ? ".ovsvg" : "svg:not(.ic)"); if (!sv) return; if (on) sv.setAttribute("data-ovs", Z.st); else veil(h); stepH();
    if (!Z.st) { if (on) { Z.z = "f"; czSet(h, Z, "f"); return low(h); } czSet(h, BQS, Z.pz || 1); Z.pz = null; h.scrollTo(0, 0); return; } if (!on && Z.pz == null) Z.pz = BQS.z || 1;
    const b = ST[Z.st - 1].b, w = b[2] - b[0] + 60, t = b[3] - b[1] + 70, zw = h.clientWidth / w, zh = h.clientHeight / t, z = zh < 0.62 ? Math.max(0.6, Math.min(0.8, zw)) : Math.max(0.55, Math.min(1.5, zw, zh)); czSet(h, bqX(), z);   // ขั้นที่สูงมาก (คลี่ทุกแถว / ทุกรายการ) = พอดีความกว้าง แล้วเลื่อนลงดู ไม่ย่อจนอ่านไม่ออก
    h.scrollTo({ left: Math.max(0, (b[0] + b[2]) / 2 * z - h.clientWidth / 2), top: Math.max(0, t * z > h.clientHeight ? (b[1] - 34) * z : (b[1] + b[3]) / 2 * z - h.clientHeight / 2 - 10), behavior: "smooth" });
  }
  function low(h) { if (Z.z === "f" && (h._cz || 1) < 0.62) { czSet(h, Z, 0.62); const r = h.querySelector(".ovsvg"), b = ST[0] && ST[0].b; if (r && b) { h.scrollLeft = 0; h.scrollTop = Math.max(0, (b[1] + b[3]) / 2 * 0.62 - h.clientHeight / 2); } } }   // ผังใหญ่มาก (เลือกหลายเหตุการณ์) : ไม่ย่อจนอ่านไม่ออก ใช้แผนที่ย่อช่วย
  window.bqOvMount = () => { if (!bqOvOk()) { Z.st = 0; if (Z.pz != null) { const q = document.querySelector("#avR .bqfl"); if (q) czSet(q, BQS, Z.pz); Z.pz = null; } return; } if (!bqOvOn()) { stepsF(); if (Z.st > ST.length) Z.st = 0; stepH(); veil(host()); return; } stepH(); const h = host(); if (!h) return; if (Z.ini) { Z.ini = 0; Z.z = "f"; czSet(h, Z, "f"); } if (!Z.st) low(h); };
  window.bqOvClick = (k) => { const [c, a, v, w] = k.split(":");
    if (c === "v") { if (pf()) { PREF.bqOv = +a; if (typeof savePref === "function") savePref(); } Z.st = 0; Z.ini = 1; BQS.pk = ""; if (Z.pz != null) { BQS.z = Z.pz; Z.pz = null; } avShow(); const h = host(); if (h) h.scrollTo(0, 0); }
    else if (c === "x") { Z.x[a + ":" + v] = +w; Z.st = 0; avShow(); } else if (c === "e") { const k0 = Z.st; bqAll(+a); if (k0 && Z.st) focus(); } else if (c === "ev") { Z.ev = 1; avShow(); } else if (c === "s") { Z.st = +a; focus(); } return true; };
  window.bqOvRs = () => { Object.assign(Z, { dn: {}, dall: 0, z: "f", x: {}, ev: 0, st: 0, pz: null, ini: 1 }); if (pf()) delete PREF.bqOv; };   // ปุ่ม กลับมุมมองเริ่มต้น (actview.js เรียก)
  document.addEventListener("czreset", () => { try { localStorage.removeItem("cib_ovmin"); } catch (x) { } if (MP && MP.classList.contains("min")) { MP.classList.remove("min"); MP.title = "แผนที่ย่อ — กดหรือลากเพื่อเลื่อนผัง"; } soon(1); });
  document.addEventListener("keydown", (e) => { if ((e.key !== "ArrowRight" && e.key !== "ArrowLeft") || !Z.st || !bqOvOk() || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "")) return; const m = document.getElementById("modal"); if (m && !m.hidden && m.innerHTML) return; const n = Z.st + (e.key === "ArrowRight" ? 1 : -1); e.preventDefault(); Z.st = n < 0 ? 0 : n > ST.length ? ST.length : n; focus(); });

  /* ---------- แผนที่ย่อ : ทุกผังที่เต็มจอแล้วใหญ่กว่าจอ ; ลาก / กด = เลื่อนผังไปจุดนั้น ---------- */
  const MW = 208, MH = 150; let MP = null, MC = null, MV = null, HO = null, SV = null, RAF = 0;
  const scale = () => { const s = SV && SV.getBoundingClientRect(); return s && s.width ? [s.width, s.height] : [1, 1]; };
  function dims() { const [w, h] = scale(), k = Math.min(MW / w, MH / h); return [w * k, h * k, k]; }
  function drawMap() {
    const [w, h] = dims(), r0 = SV.getBoundingClientRect(), dp = window.devicePixelRatio || 1, g = MC.getContext("2d"), k = w / r0.width; MC.width = w * dp; MC.height = h * dp; MC.style.width = w + "px"; MC.style.height = h + "px"; g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, w, h);
    SV.querySelectorAll("rect").forEach((e) => { const f = e.getAttribute("fill"); if (!f || f === "none" || f === "transparent" || e.closest("clipPath,defs")) return; const op = e.getAttribute("fill-opacity"); const r = e.getBoundingClientRect(), W = r.width * k, H = r.height * k; if (W < 3 || H < 1.2 || W > w * 0.96) return; g.globalAlpha = op ? Math.max(0.15, +op) : 1; g.fillStyle = f; g.fillRect((r.left - r0.left) * k, (r.top - r0.top) * k, W, Math.max(1.4, H)); const st = e.getAttribute("stroke"); if (st && st !== "none" && W > 8) { g.globalAlpha = 0.8; g.strokeStyle = st; g.lineWidth = 0.8; g.strokeRect((r.left - r0.left) * k, (r.top - r0.top) * k, W, Math.max(1.4, H)); } }); g.globalAlpha = 1;
  }
  function view() { if (!HO || !SV || !SV.isConnected) return; const [w, h, k] = dims(), s = SV.getBoundingClientRect(), b = HO.getBoundingClientRect(), l = Math.max(0, (b.left - s.left) * k), t = Math.max(0, (b.top - s.top) * k); MV.style.left = l + "px"; MV.style.top = t + "px"; MV.style.width = Math.min(w - l, HO.clientWidth * k) + "px"; MV.style.height = Math.min(h - t, HO.clientHeight * k) + "px"; }
  function pick() {                                                      // กรอบผังที่กำลังเต็มจอ และใหญ่กว่าจอ
    if (!per() || innerWidth < 760 || !window.fsBar || !fsBar.on()) return null; const L = [...(window.czHosts || [])].filter((h) => h.isConnected && h.clientWidth > 200 && h.clientHeight > 120 && h.closest("#avR.bqfs,.chf.fs,.chb.fs,.flws.flfs,.flws.lvfs"));
    for (const h of L) { const s = h.id === "flow" && typeof flSvg === "function" ? flSvg() : h.querySelector("svg:not(.ic)"); if (s && s.getBoundingClientRect().width > 100 && (h.scrollWidth > h.clientWidth + 30 || h.scrollHeight > h.clientHeight + 30)) return [h, s]; } return null; }
  const lift = () => { const on = MP && !MP.hidden, b = document.body.style; if (on) b.setProperty("--ovb", Math.ceil(innerHeight - MP.getBoundingClientRect().top + 18) + "px"); else b.removeProperty("--ovb"); };   // ปุ่มผู้ช่วยอยู่เหนือแผนที่ย่อ (ai.js)
  function sync(force) { try { sync0(force); } finally { lift(); } }
  function sync0(force) { RAF = 0; const p = pick(), m = document.getElementById("modal"), cov = m && !m.hidden && m.innerHTML; if (!p || cov) { if (MP) MP.hidden = true; return; }
    if (!MP) { MP = document.createElement("div"); MP.id = "ovMap"; MP.title = "แผนที่ย่อ — กดหรือลากเพื่อเลื่อนผัง"; MP.innerHTML = "<canvas></canvas><i></i><b class=\"ovx\" title=\"หุบ / แสดงแผนที่ย่อ\"></b>"; document.body.appendChild(MP); MC = MP.firstChild; MV = MP.querySelector("i"); let dn = 0; const mn = () => { let v = 0; try { v = localStorage.getItem("cib_ovmin") === "1"; } catch (x) { } MP.classList.toggle("min", !!v); MP.title = v ? "แสดงแผนที่ย่อ" : "แผนที่ย่อ — กดหรือลากเพื่อเลื่อนผัง"; }; mn();   /* หุบได้ จอเล็กบังผัง (ผู้ใช้สั่ง 17 ธ.ค. 69) */
      const go = (e) => { const r = MC.getBoundingClientRect(), k = dims()[2]; HO.scrollLeft = (e.clientX - r.left) / k - HO.clientWidth / 2; HO.scrollTop = (e.clientY - r.top) / k - HO.clientHeight / 2; };
      MP.addEventListener("pointerdown", (e) => { if (e.target.closest(".ovx") || MP.classList.contains("min")) { e.preventDefault(); e.stopPropagation(); const v = !MP.classList.contains("min"); try { localStorage.setItem("cib_ovmin", v ? "1" : "0"); } catch (x) { } mn(); if (!v) { drawMap(); view(); } lift(); return; } dn = 1; try { MP.setPointerCapture(e.pointerId); } catch (x) { } go(e); e.preventDefault(); }); MP.addEventListener("pointermove", (e) => dn && go(e)); MP.addEventListener("pointerup", () => { dn = 0; }); ["click", "pointerup"].forEach((t) => MP.addEventListener(t, (e) => e.stopPropagation())); }
    const ch = HO !== p[0] || SV !== p[1], [w0] = ch ? [0] : [SV.getBoundingClientRect().width]; HO = p[0]; SV = p[1]; if (!HO._ovm) { HO._ovm = 1; HO.addEventListener("scroll", () => { if (HO === p[0]) view(); }, { passive: true }); }
    MP.hidden = false; if (MP.classList.contains("min")) { const b = HO.getBoundingClientRect(); MP.style.right = Math.max(10, innerWidth - b.right + 20) + "px"; MP.style.bottom = Math.max(10, innerHeight - b.bottom + 20) + "px"; return; } if (ch || force || sync.w !== w0) { drawMap(); sync.w = SV.getBoundingClientRect().width; } const b = HO.getBoundingClientRect(); MP.style.right = Math.max(10, innerWidth - b.right + 20) + "px"; MP.style.bottom = Math.max(10, innerHeight - b.bottom + 20) + "px"; view(); }
  const soon = (f) => { clearTimeout(soon.t); soon.t = setTimeout(() => sync(f), 140); };
  window.ovMapSync = soon; document.addEventListener("click", () => soon(1)); addEventListener("resize", () => soon(1)); document.addEventListener("wheel", (e) => { if (e.ctrlKey || e.metaKey) soon(); }, { passive: true }); document.addEventListener("keydown", (e) => { if (e.key === "Escape") soon(1); });

  const css = document.createElement("style");
  css.textContent = `.ovb{display:inline-flex;align-items:center;gap:10px;min-width:0;margin-left:4px}.ovb .bqsg button{min-height:26px;font-weight:600;white-space:nowrap}.ovb .bqsg button.on{background:#FFD403;color:#00264D}.ovst{display:inline-flex;align-items:center;gap:6px;min-width:0;font-size:.84rem}.ovst b{white-space:nowrap}.ovb{flex:none}.ovex button{gap:5px}.ovex i{font-style:normal}.ovb.wk .ovex i{display:none}@media (max-width:1279px){.ovex i{display:none}}
#ovCap{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:3;max-width:calc(100vw - 500px);box-sizing:border-box;background:#00264D;color:#fff;border-radius:12px;padding:8px 16px;font-size:1rem;font-weight:600;line-height:1.35;box-shadow:0 8px 24px rgba(0,0,0,.28);pointer-events:none}#ovCap b{color:#FFD403;margin-right:10px;white-space:nowrap}body.aptr #ovCap{bottom:76px}.ovveil rect{fill:var(--card,#fff);fill-opacity:.88}@media print{#ovCap{display:none}}
.ovi,.ovgo{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:30px;min-width:30px;border-radius:8px;background:#00264D;color:#fff;font-weight:700;white-space:nowrap}.ovgo{padding:0 12px;font-size:.82rem}.ovi.x{background:#E9E9ED;color:#37474F}.ovi:focus-visible,.ovgo:focus-visible{outline:2px solid #0A84FF;outline-offset:2px}
body.fsx:not(.fsopen) .bqtt>.ovb{margin-right:auto}body.fsx:not(.fsopen) .bqtt:has(.ovb)>.bqti{margin-right:0}
.ovsvg [data-ovh]{transition:opacity .25s}${[1, 2, 3, 4, 5, 6, 7].map((n) => `.ovsvg[data-ovs="${n}"] [data-ovh]:not([data-ovh~="${n}"])`).join(",")}{opacity:.12}
#ovMap{position:fixed;z-index:49;background:rgba(255,255,255,.94);border:1px solid #B0BEC5;border-radius:10px;padding:6px;box-shadow:0 6px 18px rgba(0,0,0,.2);cursor:grab;touch-action:none;line-height:0}#ovMap[hidden]{display:none}#ovMap canvas{display:block}#ovMap .ovx{position:absolute;top:-10px;right:-10px;width:22px;height:22px;border-radius:50%;background:#00264D;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font:700 15px/1 sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.25)}#ovMap .ovx::before{content:"−"}#ovMap.min{padding:0;width:40px;height:40px;border-radius:50%;cursor:pointer;background:#00264D;border-color:#00264D}#ovMap.min canvas,#ovMap.min i{display:none}#ovMap.min .ovx{position:static;width:40px;height:40px;background:none;box-shadow:none}#ovMap.min .ovx::before{content:"";width:18px;height:14px;border:2px solid #FFD403;border-radius:3px;box-sizing:border-box}#ovMap i{position:absolute;margin:6px;border:2px solid #C62828;background:rgba(198,40,40,.1);border-radius:3px;box-sizing:border-box;pointer-events:none}
body.fsx #vback{display:none!important}@media print{#ovMap{display:none}}@media (prefers-reduced-motion:reduce){.ovsvg [data-ovh]{transition:none}}`;
  document.head.appendChild(css);
})();
