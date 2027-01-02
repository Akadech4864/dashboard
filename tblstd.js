(() => {
  const on = () => (window.SITE_FEAT || []).includes("per"), E = (s) => esc(String(s ?? "")), HK = "cib_tblhid", MAXV = 80;
  const plain = (h) => String(h ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
  const hidAll = () => { try { return JSON.parse(localStorage.getItem(HK) || "{}") || {}; } catch (e) { return {}; } };
  const hidGet = (A) => { const N = new Set(hidAll()[A.id] || []), S = new Set(); if (N.size) for (let c = 1; c < A.n; c++) if (N.has(A.lab(c))) S.add(c); return S; };
  const hidSet = (A, S) => { const o = hidAll(); if (S.size) o[A.id] = [...S].map((c) => A.lab(c)); else delete o[A.id]; try { localStorage.setItem(HK, JSON.stringify(o)); } catch (e) { } };
  let P = null, tm = 0;
  const close = () => { if (P) { P.el.remove(); if (P.th) P.th.removeAttribute("aria-expanded"); P = null; } };

  function xtA(host) {
    const x = host._xt, C = x.C, S = x.S, id = x.cfg.id;
    const val = (r, c) => { const g = C[c][1](r), t = C[c][2]; return t === "a" || t === "n" ? (+g || 0) : t === "d" ? (g ? dTh(String(g).slice(0, 10)) : "") : String(g ?? ""); };
    return { id, n: C.length, tbl: host.querySelector("table.xt"), more: (c) => x.cfg.rows.length > 300 && x.cfg.rows.some((r) => { const v = C[c][1](r); return v !== 0 && !/^[\s–-]*$/.test(String(v ?? "")); }), lab: (c) => plain(C[c][0]), act: (c) => C[c][2] === "x", num: (c) => C[c][2] === "a" || (C[c][2] === "n" && !!C[c][3]), dat: (c) => C[c][2] === "d", seq: (c) => C[c][2] === "n" && !C[c][3],
      sort: (c) => { const i = S.sort.findIndex((z) => z[0] === c); return i < 0 ? 0 : S.sort[i][1]; }, setSort: (c, d) => { S.sort = [[c, d]]; x.draw(); },
      q: (c) => S.cf[c] || "", setQ: (c, v) => { S.cf[c] = v; const f = host.querySelector(`[data-xcf="${c}"]`); if (f) f.value = v; x.upd(); },
      vals: (c) => { const M = new Map(); for (const r of x.cfg.rows) { const v = val(r, c); M.set(v, (M.get(v) || 0) + 1); if (M.size > MAXV) return null; } return M; },
      vs: (c) => (S.vs || {})[c], setVs: (c, F) => { S.vs = S.vs || {}; if (F) S.vs[c] = F; else delete S.vs[c]; x.upd(); }, xl: (c) => C[c][4] === "xl" };
  }
  const rowsOf = (t, n) => [...t.rows].filter((r) => r.closest("table") === t && !r.classList.contains("cfr") && r.cells.length === n && !r.hasAttribute("data-sub") && !r.querySelector(":scope>th"));
  const headOf_ = (t) => [...t.rows].find((r) => r.querySelector(":scope>th") && !r.classList.contains("cfr"));
  const ctext = (r, c) => { const e = r.cells[c]; if (!e) return ""; const i = e.querySelector("select,input"); return i && !e.textContent.trim() ? (i.tagName === "SELECT" ? (i.selectedOptions[0] || {}).text || "" : i.type === "checkbox" ? "" : i.value) : e.innerText !== undefined && e.offsetParent ? e.innerText.replace(/\s*\n\s*/g, " ").trim() : e.textContent.replace(/\s+/g, " ").trim(); };
  function domA(t) {
    const hr = headOf_(t), n = hr.cells.length, F = (t._cf = t._cf || {}), id = `dom:${typeof TAB === "undefined" ? "" : TAB}:${[...hr.cells].map((h) => h.textContent.trim().slice(0, 12)).join("|").slice(0, 90)}`;
    const body = () => rowsOf(t, n).filter((r) => !isTotalRow(r)), isN = (c) => { let k = 0, m = 0; for (const r of body().slice(0, 40)) { const v = ctext(r, c); if (!v || v === "–" || v === "-") continue; k++; if (typeof cellKey(v) === "number" && !/[ก-ฮ]\.?[ก-ฮ]*\.\s*\d{2}/.test(v)) m++; } return k > 0 && m >= k * 0.8; };
    const ap = () => { const L = Object.entries(F); let k = 0, all = 0, last = true; const ok = (r) => L.every(([c, f]) => { const v = ctext(r, +c); return (!f.q || cfMatch(v, +cellKey(v) || 0, f.q, f.n)) && (!f.in || f.in.has(v)); });
      if (L.length) lock(t); else unlock(t);
      for (const r of [...t.rows]) { if (r.closest("table") !== t || r.querySelector(":scope>th") || r.classList.contains("cfr")) continue;
        if (r.cells.length === n && !r.hasAttribute("data-sub") && !isTotalRow(r)) { all++; last = ok(r); if (last) k++; r.classList.toggle("tsx", !last); } else r.classList.toggle("tsx", isTotalRow(r) ? L.length > 0 : !last); }
      let s = t._tsn; if (L.length) { if (!s) { s = t._tsn = document.createElement("div"); s.className = "tsnote"; const h = t.closest(".tblwrap") || t; h.parentNode.insertBefore(s, h); } s.innerHTML = `${k ? `<b>${fmt0(k)}</b> จาก ${fmt0(all)} แถว` : `<b>ไม่พบรายการตามตัวกรอง</b> จาก ${fmt0(all)} แถว`} · ${L.map(([c, f]) => `${E(plain(hr.cells[c].textContent).replace(/ [▲▼]\d*$/, ""))} : ${E([f.q, f.in && (f.in.size <= 2 ? [...f.in].map((v) => v || "ว่าง").join(", ") : `${f.in.size} ค่า`)].filter(Boolean).join(" · "))}`).join(" , ")} <button type="button" data-tsclr="1">ล้าง ✕</button>`; s._t = t; } else if (s) { s.remove(); t._tsn = null; } mark(A); };
    const A = { id, n, tbl: t, dom: 1, lab: (c) => plain(hr.cells[c].innerHTML.replace(/<small class="sx">.*?<\/small>/, "")), act: (c) => hr.cells[c].hasAttribute("data-nos") || !hr.cells[c].textContent.trim(), num: isN, dat: (c) => /วัน|เวลา/.test(hr.cells[c].textContent) && !isN(c), seq: () => false,
      sort: (c) => { const i = (t._sort || []).findIndex((z) => z[0] === c); return i < 0 ? 0 : t._sort[i][1]; }, setSort: (c, d) => { t._sort = [[c, d]]; sortTable(t); mark(A); },
      q: (c) => (F[c] || {}).q || "", setQ: (c, v) => { const f = (F[c] = F[c] || {}); f.q = v; f.n = isN(c); if (!f.q && !f.in) delete F[c]; ap(); },
      vals: (c) => { const M = new Map(); for (const r of body()) { const v = ctext(r, c); M.set(v, (M.get(v) || 0) + 1); if (M.size > MAXV) return null; } return M; },
      vs: (c) => (F[c] || {}).in, setVs: (c, S) => { const f = (F[c] = F[c] || {}); f.in = S || undefined; if (!f.q && !f.in) delete F[c]; ap(); }, xl: () => false, ap, clr: () => { Object.keys(F).forEach((c) => delete F[c]); ap(); } };
    return A;
  }
  const TS = { cf: {}, vs: {} }, TSK = ["t", "s", "d", "h", "v", "g"];
  const tsV = (i, k) => { const r = DB.tx[i]; if (k === "v") return typeof TXV !== "undefined" && TXV ? TXV.get(i) : r[3]; if (k === "t") return dTh(min2iso(r[1]).slice(0, 10)); if (k === "h") return txCh(i); if (k === "g") return ((DB.groups[(DB.cps[cpOf(i)] || [])[3]] || [])[1] || "").split(" (")[0]; const z = txSides(i); return z[k === "s" ? 0 : 1]; };
  const tsOn = () => Object.values(TS.cf).some(Boolean) || Object.keys(TS.vs).length > 0;
  function tsA(t) {
    const go_ = () => { const w = document.getElementById("tTx"); if (tsOn() && !TS.lw && w) TS.lw = [widths(t.isConnected ? t : w.querySelector("table")), Math.min(w.offsetHeight, innerHeight * 0.7)]; if (window.ANA_TBL) ANA_TBL(); };
    return { id: "tx", n: 6, tbl: t, lab: (c) => ["วันเวลา", "ผู้โอน", "ผู้รับ", "ช่องทาง", "ยอดเงิน (บาท)", "กลุ่มคู่โอน"][c], act: () => false, num: (c) => c === 4, dat: (c) => c === 0, seq: () => false,
      sort: (c) => { const z = TXS.find((x) => x[0] === TSK[c]); return z ? z[1] : 0; }, setSort: (c, d) => { TXS.splice(0, TXS.length, [TSK[c], d]); go_(); },
      q: (c) => TS.cf[c] || "", setQ: (c, v) => { TS.cf[c] = v; go_(); }, vals: (c) => { const M = new Map(); for (const i of TS.all || []) { const v = tsV(i, TSK[c]); M.set(v, (M.get(v) || 0) + 1); if (M.size > MAXV) return null; } return M; },
      vs: (c) => TS.vs[c], setVs: (c, S) => { if (S) TS.vs[c] = S; else delete TS.vs[c]; go_(); }, xl: () => false };
  }
  const tx = (L) => { TS.all = L; if (!on() || !tsOn()) return L; const q = Object.entries(TS.cf).filter((x) => x[1]), v = Object.entries(TS.vs); return L.filter((i) => q.every(([c, s]) => { const x = tsV(i, TSK[c]); return cfMatch(x, +x || 0, s, +c === 4); }) && v.every(([c, S]) => S.has(tsV(i, TSK[c])))); };
  const txClr = () => { TS.cf = {}; TS.vs = {}; };

  const widths = (t) => { const h = t && headOf_(t); return h ? [...h.cells].map((c) => c.offsetWidth) : []; };
  const setW = (t, W, H) => { const h = headOf_(t); if (!h) return; [...h.cells].forEach((c, i) => { c.style.boxSizing = "border-box"; c.style.width = W && W[i] ? W[i] + "px" : ""; }); t.style.tableLayout = W ? "fixed" : ""; t.style.width = W ? W.reduce((a, x) => a + x, 0) + "px" : ""; if (W) t.dataset.lk = "1"; else delete t.dataset.lk; const w = t.closest(".tblwrap"); if (w) w.style.minHeight = H ? Math.round(H) + "px" : ""; };
  function lock(t) { if (!t || t._lk || !rowsOf(t, (headOf_(t) || { cells: [] }).cells.length).length) return; const w = t.closest(".tblwrap"); t._lk = 1; t.dataset.lk = "1"; setW(t, widths(t), w ? Math.min(w.offsetHeight, innerHeight * 0.7) : 0); }
  const unl = (A) => { TS.lw = null; if (A.tbl) { A.tbl._lk = 1; unlock(A.tbl); } };
  function unlock(t) { if (!t || !t._lk) return; t._lk = 0; delete t.dataset.lk; setW(t, null, 0); }
  addEventListener("resize", () => document.querySelectorAll("table[data-lk]").forEach(unlock));

  const hOf = (A) => (A.tbl ? headOf_(A.tbl) : null);
  function mark(A) { const h = hOf(A); if (!h) return; for (let c = 0; c < A.n; c++) { const th = h.cells[c]; if (!th || A.act(c)) continue; const f = !!(A.q(c) || A.vs(c)); th.classList.add("tsh"); th.classList.toggle("tsf", f); th.dataset.tsd = A.sort(c) > 0 ? "1" : A.sort(c) < 0 ? "-1" : ""; if (!th.hasAttribute("tabindex")) th.tabIndex = 0; th.title = "กดเพื่อเรียง ค้นหา หรือซ่อนคอลัมน์นี้"; } }
  const empties = (A) => { const S = new Set(), h = hOf(A); if (!h) return S; const R = rowsOf(A.tbl, A.n).slice(0, 300); if (R.length < 2) return S; for (let c = 1; c < A.n; c++) { if (h.cells[c].querySelector("input:not([data-xcf]),select") || (A.more && A.more(c))) continue; if (R.every((r) => { const e = r.cells[c]; return !e.querySelector("img,svg,button,input,select,a,canvas,i") && ![...e.attributes].some((z) => /^data-|contenteditable/.test(z.name)) && /^[\s–-]*$/.test(e.textContent); })) S.add(c); } return S; };
  function cols(A, S, em) { const h = hOf(A); if (!h) return; const t = A.tbl; let any = false; for (let c = 0; c < A.n; c++) if (S.has(c) || (em && em.has(c))) any = true; if (!any && !t._tsh) return; t._tsh = any;
    for (const r of t.rows) { if (r.closest("table") !== t || r.cells.length !== A.n) continue; for (let c = 0; c < A.n; c++) if (!A.xl(c)) r.cells[c].classList.toggle("tsx", S.has(c) || !!(em && em.has(c))); } }
  function pin(A) { const t = A.tbl, w = t.closest(".tblwrap"), h = hOf(A); if (!w || !h || t.closest("[data-nopin]")) return; const W = w.clientWidth, sc = w.scrollWidth > W + 2, sm = h.cells[0].offsetWidth < 72 && A.n > 3; if (innerWidth < 700 && sc && typeof perOn === "function" && perOn() && (sm ? h.cells[0].offsetWidth + h.cells[1].offsetWidth >= W * 0.62 : h.cells[0].offsetWidth >= W * 0.5)) t.classList.add("tspc", sm ? "tspc2" : "tspc1"); else if (innerWidth >= 700) t.classList.remove("tspc", "tspc1", "tspc2");
    const w0 = h.cells[0].offsetWidth, w1 = sm ? h.cells[1].offsetWidth : 0, two = sc && sm && w0 + w1 < W * 0.62; t.classList.toggle("tsp", sc && (sm ? two : w0 < W * 0.55)); t.classList.toggle("tsp2", two); if (two) t.style.setProperty("--ts0", w0 + "px"); }
  function after(A) { mark(A); if (A.em === undefined || !A.flt) A.em = empties(A); cols(A, hidGet(A), A.em); pin(A); }

  const place = (el, r) => { const w = el.offsetWidth, h = el.offsetHeight, ph = innerWidth < 700; if (ph) { el.classList.add("ph"); return; } el.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + "px"; el.style.top = (r.bottom + h + 8 > innerHeight && r.top > h + 12 ? r.top - h - 4 : Math.min(r.bottom + 4, Math.max(8, innerHeight - h - 8))) + "px"; };
  const rng = (q) => { let m = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/.exec(q); if (m) return [m[1], m[2]]; m = /^>=(\d+(?:\.\d+)?)$/.exec(q); if (m) return [m[1], ""]; m = /^<=(\d+(?:\.\d+)?)$/.exec(q); return m ? ["", m[1]] : [/^\d/.test(q) ? q : "", ""]; };
  function open(A, c, th) {
    close(); const el = document.createElement("div"); el.id = "tsPop"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "คอลัมน์ " + A.lab(c)); document.body.appendChild(el); P = { el, th, A, c }; if (th) th.setAttribute("aria-expanded", "true");
    const num = A.num(c), dat = A.dat(c), M = num || A.seq(c) ? null : A.vals(c), cur = A.vs(c), many = M && [...M.values()].some((n) => n > 1) && M.size > 1, [a, z] = num ? rng(A.q(c)) : ["", ""], sd = A.sort(c);
    el.innerHTML = `<div class="tsh1"><b>${E(A.lab(c))}</b><button type="button" class="tsq" data-ts1="x" aria-label="ปิด">✕</button></div>
     ${A.seq(c) ? "" : `<div class="ts2"><button type="button" data-ts1="s1" aria-pressed="${sd > 0}">${num ? "น้อยไปมาก" : dat ? "เก่าไปใหม่" : "ก ไป ฮ"}</button><button type="button" data-ts1="s-1" aria-pressed="${sd < 0}">${num ? "มากไปน้อย" : dat ? "ใหม่ไปเก่า" : "ฮ ไป ก"}</button></div>`}
     ${A.seq(c) ? "" : num ? `<div class="ts2"><label>ตั้งแต่<input type="number" inputmode="decimal" data-tsa value="${E(a)}"></label><label>ถึง<input type="number" inputmode="decimal" data-tsz value="${E(z)}"></label></div>` : `<label>ค้นหาในคอลัมน์นี้<input type="search" data-tsq value="${E(A.q(c))}"></label>`}
     ${many ? `<div class="tsl"><label class="tsc"><input type="checkbox" data-tsall${cur ? "" : " checked"}> เลือกทั้งหมด</label>${[...M].sort((p, q) => q[1] - p[1] || String(p[0]).localeCompare(String(q[0]), "th")).map(([v, n]) => `<label class="tsc"><input type="checkbox" data-tsv="${E(v)}"${!cur || cur.has(v) ? " checked" : ""}><span>${E(v === "" ? "ว่าง" : v)}</span><small>${fmt0(n)}</small></label>`).join("")}</div>` : ""}
     <div class="ts3">${A.q(c) || cur ? '<button type="button" data-ts1="clr">เอาตัวกรองออก</button>' : ""}${c > 0 ? '<button type="button" data-ts1="hid">ซ่อนคอลัมน์นี้</button>' : ""}<button type="button" data-ts1="cols">เลือกคอลัมน์ที่แสดง</button></div>`;
    place(el, (th || A.tbl).getBoundingClientRect()); if (innerWidth >= 1000) { const f = el.querySelector("[data-tsq],[data-tsa]"); if (f) f.focus({ preventScroll: true }); }
  }
  function openCols(A, an) {
    close(); const el = document.createElement("div"); el.id = "tsPop"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "คอลัมน์ที่แสดง"); document.body.appendChild(el); P = { el, th: null, A, c: -1 };
    const S = hidGet(A), em = A.em || empties(A);
    el.innerHTML = `<div class="tsh1"><b>คอลัมน์ที่แสดง</b><button type="button" class="tsq" data-ts1="x" aria-label="ปิด">✕</button></div><div class="tsl">${Array.from({ length: A.n }, (_, c) => (A.xl(c) || !A.lab(c) ? "" : `<label class="tsc"><input type="checkbox" data-tsh="${c}"${S.has(c) ? "" : " checked"}${c === 0 ? " disabled" : ""}><span>${E(A.lab(c))}</span>${em.has(c) ? "<small>ว่างทุกแถว</small>" : A.q(c) || A.vs(c) ? "<small>กรองอยู่</small>" : ""}</label>`)).join("")}</div><div class="ts3"><button type="button" data-ts1="all">แสดงทุกคอลัมน์</button></div>`;
    place(el, an);
  }
  const adp = (t) => { if (t.querySelector("th[data-xs]")) { let h = t.parentElement; while (h && !h._xt) h = h.parentElement; if (h) { const A = xtA(h); A.em = h._xt.em; return A; } return null; } if (t.querySelector("th[data-ts]") && t.closest("#tTx")) return tsA(t); return t._std ? domA(t) : null; };

  document.addEventListener("click", (e) => {
    if (!on()) return; const T = e.target; if (!T.closest) return;
    if (P && T.closest("#tsPop")) { const b = T.closest("[data-ts1]"); if (!b) return; e.stopPropagation(); const { A, c, th } = P, k = b.dataset.ts1;
      if (k === "x") return close(); if (k === "s1" || k === "s-1") { const d = k === "s1" ? 1 : -1; A.setSort(c, d); return close(); }
      if (k === "clr") { A.setVs(c, null); A.setQ(c, ""); return close(); }
      if (k === "hid") { const S = hidGet(A); S.add(c); hidSet(A, S); unl(A); cols(A, S, A.em || empties(A)); pin(A); toast(`ซ่อนคอลัมน์ ${A.lab(c)} แล้ว เปิดคืนได้ที่ปุ่มคอลัมน์`); return close(); }
      if (k === "cols") return openCols(A, (th && th.isConnected ? th : A.tbl).getBoundingClientRect()); if (k === "all") { unl(A); hidSet(A, new Set()); cols(A, new Set(), A.em || empties(A)); pin(A); return close(); } return; }
    if (T.closest("[data-tstx]")) { e.stopPropagation(); txClr(); if (window.ANA_TBL) ANA_TBL(); return; }
    { const z = T.closest("[data-tsclr]"); if (z) { const s = z.closest(".tsnote"); if (s && s._t) domA(s._t).clr(); return; } }
    { const z = T.closest("[data-tscol]"); if (z) { e.stopPropagation(); e.preventDefault(); if (P && P.c < 0) return close(); let t = null; const w = z._tst || (z.closest("#txH") && document.querySelector("#tTx table")); t = w && w.isConnected ? w : null; if (!t) { let q = z.parentElement; while (q && !q._xt) q = q.parentElement; if (q) t = q.querySelector("table.xt"); } const A = t && adp(t); if (A) openCols(A, z.getBoundingClientRect()); return; } }
    const th = T.closest("th"); if (th && !e.shiftKey && !T.closest("button:not(.cfb),input,select,a,.cfp,label")) { const t = th.closest("table"), A = th.classList.contains("tsh") && adp(t); if (A) { const c = th.cellIndex; if (!A.act(c)) { e.stopPropagation(); e.preventDefault(); if (P && P.th === th) return close(); return open(A, c, th); } } }
    if (P) close();
  }, true);
  document.addEventListener("keydown", (e) => { if (P && e.key === "Escape") { e.stopPropagation(); const t = P.th; close(); if (t && t.isConnected) t.focus(); return; } if (on() && (e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("th.tsh")) { e.preventDefault(); e.target.click(); } }, true);
  document.addEventListener("input", (e) => { if (!P || !P.el.contains(e.target)) return; const t = e.target, { A, c, el } = P; if (t.dataset.tsq == null && t.dataset.tsa == null && t.dataset.tsz == null) return;
    clearTimeout(tm); tm = setTimeout(() => { if (!P || P.el !== el) return; if (t.dataset.tsq != null) { A.setQ(c, t.value); const s = t.value.trim().toLowerCase(); el.querySelectorAll("[data-tsv]").forEach((x) => (x.closest("label").hidden = !!s && !x.dataset.tsv.toLowerCase().includes(s))); } else { const a = el.querySelector("[data-tsa]").value, z = el.querySelector("[data-tsz]").value; A.setQ(c, a && z ? `${a}-${z}` : a ? ">=" + a : z ? "<=" + z : ""); } rebind(); }, 260); }, true);
  document.addEventListener("change", (e) => { if (!P || !P.el.contains(e.target)) return; const t = e.target, { A, c, el } = P;
    if (t.dataset.tsh != null) { const S = hidGet(A), k = +t.dataset.tsh; if (t.checked) S.delete(k); else S.add(k); hidSet(A, S); unl(A); cols(A, S, t.checked && (A.em || new Set()).has(k) ? new Set([...A.em].filter((x) => x !== k)) : A.em || empties(A)); return pin(A); }
    const L = [...el.querySelectorAll("[data-tsv]")]; if (t.dataset.tsall != null) L.forEach((x) => (x.checked = t.checked)); else if (t.dataset.tsv == null) return;
    const y = L.filter((x) => x.checked), all = el.querySelector("[data-tsall]"); all.checked = y.length === L.length; const num = A.vals(c); if (!num) return; const K = new Map([...num.keys()].map((v) => [String(v), v])); A.setVs(c, y.length === L.length ? null : new Set(y.map((x) => K.get(x.dataset.tsv)))); rebind(); }, true);
  const rebind = () => { if (P && P.th && !P.th.isConnected && P.A.tbl) { const t = P.A.tbl.isConnected ? P.A.tbl : document.querySelector("#tTx table"); if (t) { P.A.tbl = t; const h = headOf_(t); P.th = h && h.cells[P.c]; } } };
  addEventListener("resize", () => { if (innerWidth >= 700) close(); }); addEventListener("scroll", (e) => { if (P && innerWidth >= 700 && !(e.target.closest && e.target.closest("#tsPop")) && P.th && P.th.isConnected) { const r = P.th.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) close(); else place(P.el, r); } }, true);

  const colBtn = () => `<button class="ibx" type="button" data-tscol="1" title="เลือกคอลัมน์ที่แสดง" aria-label="เลือกคอลัมน์ที่แสดง"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/></svg></button>`;
  const DS = new Map();
  function std(t) {
    if (!on() || t._std || t.closest("#pvHost,[data-nostd]")) return; const hr = headOf_(t); if (!hr || hr.cells.length < 2 || [...hr.cells].some((h) => h.colSpan > 1 || h.rowSpan > 1)) return; if (hr.querySelector("[data-xs],[data-cs],[data-ts]") || t.matches(".kv,.lmx,.pldkv")) return; const n = hr.cells.length, R = rowsOf(t, n); if (R.length < 3) return; if (R.some((r) => [...r.cells].some((c) => c.rowSpan > 1))) return;
    t._std = 1; t.dataset.enh = t.dataset.enh || "1";
    const id = domA(t).id, k = id + "#" + [...document.querySelectorAll("#main table,#modalBox table")].filter((x) => x !== t && x._tsid === id && x.compareDocumentPosition(t) & 4).length, o = DS.get(k); t._tsid = id; if (o && o !== t) { t._cf = o._cf; t._sort = o._sort; } DS.set(k, t);
    const A = domA(t); if (t._sort && t._sort.length) sortTable(t); if (Object.keys(t._cf || {}).length) A.ap(); after(A);
  }
  const txt = (cfg, r, c, s) => { const C = cfg.cols[c], t = C[2]; if (!C[3] || t === "a" || t === "n" || cfg.rows.length > 6000) return s; try { return s + " " + plain(C[3](r, 0)); } catch (e) { return s; } };
  window.TSTD = { txt, lock, unlock, after: (host) => { const A = xtA(host); A.em = host._xt.em; A.flt = host._xt.act(); after(A); host._xt.em = A.em; }, tx, txClr, txOn: tsOn, txAfter: () => { const t = document.querySelector("#tTx table"); if (!t || !on()) return; const A = tsA(t); A.flt = tsOn(); A.em = TS.em; if (A.flt && TS.lw) setW(t, TS.lw[0], TS.lw[1]); else if (TS.lw) { TS.lw = null; setW(t, null, 0); } after(A); TS.em = A.em; const h = document.querySelector("#txH .ibxs"); if (h && !h.querySelector("[data-tscol]")) h.insertAdjacentHTML("afterbegin", colBtn()); const l = document.getElementById("txLab"); if (l && tsOn()) l.insertAdjacentHTML("beforeend", ' <button type="button" class="tsclr" data-tstx="1">ล้างตัวกรองคอลัมน์ ✕</button>'); }, std, colBtn, on,
    xok: (S, r, C) => Object.entries(S.vs || {}).every(([c, F]) => { const g = C[c][1](r), t = C[c][2]; return F.has(t === "a" ? +g || 0 : t === "d" ? (g ? dTh(String(g).slice(0, 10)) : "") : String(g ?? "")); }) };
})();

(() => {
  const S = new Map(), F0 = (v) => Math.round(v).toLocaleString("en-US"), E_ = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const reg = (o) => { o.step = o.step || 10; o.u = o.u || "ราย"; S.set(o.key, o); return o; }, need = (o) => o.t > o.base || o.n > o.base;
  const mx = (o) => Math.min(o.t, o.max || o.t);
  const al = (o) => (o.big && o.n < o.big && mx(o) > o.big ? o.big : mx(o));
  window.stpRk = (v, b, H) => { let r = v; while (r > b && r + H.filter((i) => i >= r).length > v) r--; return r; };
  const B = (o) => [["-", "−" + F0(o.step), o.n > o.base, `แสดงน้อยลง ${F0(o.step)} ${o.u}`], ["+", "+" + F0(o.step), o.n < mx(o), `แสดงเพิ่ม ${F0(o.step)} ${o.u}`], ["a", al(o) < o.t ? `ถึง ${F0(al(o))}` : "ทั้งหมด", o.n < mx(o), al(o) < mx(o) ? `แสดงถึง ${F0(al(o))} ${o.u} กดอีกครั้ง = ทั้งหมด` : mx(o) < o.t ? `แสดง ${F0(mx(o))} ${o.u} ที่เหลือรวมในช่อง รายอื่น` : `แสดงทั้งหมด ${F0(o.t)} ${o.u}`], ["0", "หุบ", o.n > o.base, `หุบเหลือ ${F0(o.base)} ${o.u}แรก`]];
  const lab = (o) => `แสดง ${F0(o.n)} จาก ${F0(o.t)} ${o.u}${o.x ? " • " + o.x : ""}`;
  window.stpSvg = (o, x, y, w, ln) => { reg(o); const y1 = y + (ln ? 22 : 0), g = 5, wd = [0.21, 0.21, 0.35, 0.23], W = w - g * 3; let X = x, s = ln ? `<text x="${x + 4}" y="${y + 14}" font-size="12.5" fill="#33445A">${E_(o.cut ? o.cut(lab(o), w - 6) : lab(o))}</text>` : "";
    B(o).forEach(([k, t, on, tt], i) => { const bw = W * wd[i]; s += `<g class="stpb${on ? "" : " off"}" data-stp="${E_(o.key)}|${k}" role="button" tabindex="${on ? 0 : -1}" aria-disabled="${!on}" aria-label="${E_(tt)}" style="cursor:${on ? "pointer" : "default"}"><title>${E_(on ? tt : k === "-" || k === "0" ? "อยู่ที่จำนวนตั้งต้นแล้ว" : "แสดงครบแล้ว")}</title><rect x="${X.toFixed(1)}" y="${y1}" width="${bw.toFixed(1)}" height="32" rx="8" fill="${on ? "#fff" : "#F3F5F8"}" stroke="${on ? "#185FA5" : "#D5DCE5"}" stroke-width="1.3"/><text x="${(X + bw / 2).toFixed(1)}" y="${y1 + 21}" text-anchor="middle" font-size="13" font-weight="700" fill="${on ? "#0B4A8C" : "#93A0B0"}">${t}</text></g>`; X += bw + g; });
    return `<g class="stp">${s}</g>`; };
  window.stpHtml = (o) => { reg(o); if (!need(o)) return ""; return `<div class="stph" role="group" aria-label="จำนวนที่แสดง"><span>${E_(lab(o))}</span>${B(o).map(([k, t, on, tt]) => `<button type="button" data-stp="${E_(o.key)}|${k}" aria-disabled="${!on}" class="${on ? "" : "off"}" title="${E_(tt)}">${t}</button>`).join("")}</div>`; };
  window.lnNear = (x, e, sel) => {
    const t = e && e.composedPath ? e.composedPath()[0] : null; if (!t || !t.getRootNode || (x ? !x.matches(sel) : !(t.closest && t.closest("path,line")))) return x;
    const R = t.getRootNode(), L = (R.elementsFromPoint ? R : document).elementsFromPoint(e.clientX, e.clientY).filter((p) => p.matches && p.matches(sel) && p.getTotalLength); if (L.length < 2) return L[0] || x;
    let b = L[0], bd = 1e9; for (const p of L) { const m = p.getScreenCTM(), n = p.getTotalLength(); if (!m) continue; const d = (s) => { const q = p.getPointAtLength(s); return Math.hypot(q.x * m.a + q.y * m.c + m.e - e.clientX, q.x * m.b + q.y * m.d + m.f - e.clientY); };
      let s0 = 0, d0 = 1e9; for (let s = 0; s <= n; s += 6) { const z = d(s); if (z < d0) { d0 = z; s0 = s; } } for (let s = Math.max(0, s0 - 6); s <= Math.min(n, s0 + 6); s += 1) d0 = Math.min(d0, d(s)); if (d0 < bd - 0.6) { bd = d0; b = p; } }
    return b;
  };
  window.stpNeed = need;
  const sig = (e) => [...e.attributes].filter((a) => /^data-/.test(a.name)).map((a) => a.name + "=" + a.value).join("&"), scr = (e, d, ax) => { let p = e; while (Math.abs(d) > 1 && (p = p.parentElement || (p.getRootNode().host || null))) { if (p === document.body || p === document.documentElement) break; const st = getComputedStyle(p); if (/(auto|scroll)/.test(ax ? st.overflowX : st.overflowY) && (ax ? p.scrollWidth > p.clientWidth + 2 : p.scrollHeight > p.clientHeight + 2)) { const a = ax ? p.scrollLeft : p.scrollTop; if (ax) p.scrollLeft += d; else p.scrollTop += d; d -= (ax ? p.scrollLeft : p.scrollTop) - a; } } if (!ax && Math.abs(d) > 1) scrollBy({ top: d, behavior: "instant" }); };
  const keep = (root, b, k, fn) => { const R = () => (root.isConnected === false ? document : root), id = b.dataset.stp, r = b.getBoundingClientRect(); let g = id, p = r;
    if (k === "+" || k === "a") { let m = null; root.querySelectorAll("[data-lvn],[data-w],[data-gp],[data-bqd],[data-id],[data-avn],[data-ln]").forEach((e) => { const q = e.getBoundingClientRect(); if (q.height > 18 && q.height < 280 && q.bottom <= r.top + 6 && q.right > r.left + 10 && q.left < r.right - 10 && (!m || q.bottom > m[1].bottom)) m = [e, q]; }); if (m) { g = sig(m[0]); p = m[1]; } }
    const find = () => { const L = R().querySelectorAll(g === id ? "[data-stp]" : "[data-lvn],[data-w],[data-gp],[data-bqd],[data-id],[data-avn],[data-ln]"); for (const e of L) if (g === id ? e.dataset.stp === id : sig(e) === g) return e; return null; }, fix = () => { const e = find(); if (!e) return; const q = e.getBoundingClientRect(); scr(e, q.left - p.left, 1); scr(e, q.top - p.top, 0); };
    fn(); fix(); requestAnimationFrame(fix); };
  const act = (e) => { const t = (e.composedPath ? e.composedPath()[0] : e.target), b = t && t.closest && t.closest("[data-stp]"); if (!b) return; if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); e.stopImmediatePropagation(); if (b.getAttribute("aria-disabled") === "true") return;
    const id = b.dataset.stp, i = id.lastIndexOf("|"), o = S.get(id.slice(0, i)), k = id.slice(i + 1); if (!o) return; const n = k === "0" ? o.base : k === "a" ? al(o) : k === "+" ? Math.min(mx(o), Math.max(o.n, o.base) + o.step) : Math.max(o.base, o.n - o.step);
    keep(b.getRootNode(), b, k, () => o.set(n, k)); };
  addEventListener("click", act, true); addEventListener("keydown", act, true);
  let P = null, tk = 0; const all = () => { const h = document.getElementById("pvHost"), L = [...document.querySelectorAll("[data-fa]")]; if (h && h.shadowRoot) L.push(...h.shadowRoot.querySelectorAll("[data-fa]")); return L.filter((e) => e !== P && !e.closest(".fapl") && e.getClientRects().length); };
  const upd = () => { tk = 0; if (!(typeof perOn === "function" && perOn())) return; const L = all(); let s = null; for (const e of L) { if (e.dataset.fa !== "0") continue; const r = e.getBoundingClientRect(), bx = e.closest("[data-fabox]") || e.closest(".card,.w0,#lvBox,section") || e.parentElement, q = bx.getBoundingClientRect(); if (r.bottom < 62 && q.bottom > innerHeight * 0.45 && !e.disabled && e.getAttribute("aria-disabled") !== "true") { s = e; break; } }
    if (!s || document.querySelector("dialog[open]")) { if (P) P.hidden = true; return; }
    if (!P) { P = document.createElement("div"); P.className = "fapl"; P.innerHTML = '<button type="button" data-fp="0">หุบทั้งหมด</button><button type="button" data-fp="t">ขึ้นหัวผัง ↑</button>'; document.body.appendChild(P); P.addEventListener("click", (e) => { const b = e.target.closest("[data-fp]"); if (!b || !P._s) return; const z = P._s; if (b.dataset.fp === "0") z.click(); const y = () => { const q = all().find((x) => x.dataset.fa === "0"); if (q) scrollBy({ top: q.getBoundingClientRect().top - 130, behavior: "smooth" }); }; setTimeout(y, 60); }); }
    P._s = s; P.hidden = false; };
  const q_ = () => { if (!tk) tk = requestAnimationFrame(upd); }; addEventListener("scroll", q_, { passive: true, capture: true }); addEventListener("click", () => setTimeout(q_, 250), true);
})();
