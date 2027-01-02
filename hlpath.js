(() => {
  const E = (s) => esc(String(s ?? "")), on = () => typeof perOn === "function" && perOn() && !!window.lp; let H = null;
  const svgs = () => [...document.querySelectorAll("#avR .avsq svg, #avR .bqfl svg")].filter((s) => s.querySelector("[data-hk],[data-avti]"));
  const keys = (s) => (s ? s.split(",") : []);
  function make(is, t) {
    const K = new Set(), Z = new Set(), up = new Set(), dn = new Set(), all = new Set(), R = new Map(); let v = 0; const SR = new Map(); let sn = 0;
    for (const i of is) { const P = lp.calc(i); if (!P) continue; v += DB.tx[i][3]; P.K.forEach((k) => K.add(k)); P.Z.forEach((k) => Z.add(k)); const N = lp.ends(P); N.up.forEach((x) => up.add(x)); N.dn.forEach((x) => dn.add(x)); N.src.forEach(([t, x]) => { SR.set(t, (SR.get(t) || 0) + x); sn++; }); N.xi.forEach((j) => all.add(j)); P.rows.forEach((q) => { all.add(q.i); if (!R.has(q.h + ":" + q.i)) R.set(q.h + ":" + q.i, q.i); }); }
    return K.size ? { is, t, K, Z, up, dn, all: [...all], R: [...R].sort((a, b) => DB.tx[a[1]][1] - DB.tx[b[1]][1] || a[0].localeCompare(b[0])).map((x) => x[0]), v, SR, sn } : null;
  }
  function unpaint(s) { s.classList.remove("hlon"); s.querySelectorAll(".hl").forEach((g) => g.classList.remove("hl", "hlme")); s.querySelectorAll(".hlov").forEach((g) => g.remove()); }
  function paint() {
    const S = svgs(); S.forEach(unpaint); const old = document.querySelector(".hlbar"); if (!H || !S.length) { if (old) old.remove(); return; }
    let seen = 0; const me = new Set(H.is);
    S.forEach((s) => {
      s.classList.add("hlon"); let ov = "";
      s.querySelectorAll("g[data-avti]").forEach((g) => { const i = +g.dataset.avti, h = g.dataset.hh; if (!H.K.has(h + ":" + i)) return; seen++; g.classList.add("hl"); if (me.has(i)) g.classList.add("hlme"); });
      s.querySelectorAll(".bqlk[data-lk]").forEach((g) => H.Z.has(g.dataset.lk) && g.classList.add("hl"));
      s.querySelectorAll("[data-hk]").forEach((g) => { if (!keys(g.dataset.hk).some((k) => H.K.has(k))) return; if (g.dataset.hd) { const c = g.dataset.hc || "#0B2A4A"; ov += `<path d="${g.dataset.hd}" stroke="#fff" stroke-width="10" stroke-opacity=".9"/><path d="${g.dataset.hd}" stroke="${c}" stroke-width="5"/>${g.dataset.ha ? `<path d="M${g.dataset.ha} l-14,-8 v16 z" fill="${c}" stroke="#fff" stroke-width="1.4"/>` : ""}`; } else if (!g.classList.contains("bqhit")) { g.classList.add("hl"); seen++; } });
      if (ov) { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "hlov"); g.setAttribute("fill", "none"); g.setAttribute("stroke-linejoin", "round"); g.setAttribute("pointer-events", "none"); g.innerHTML = ov; const b = s.querySelector("[data-hk]:not(.bqhit):not(.bqll)"), p = b && b.parentNode; p ? p.insertBefore(g, b) : s.appendChild(g); s.querySelectorAll(".bqll.hl").forEach((x) => p && p.appendChild(x)); }
    });
    bar(old, seen);
  }
  const srcT = () => { const A = [...H.SR].sort((a, b) => b[1] - a[1]); if (!A.length) return H.up.size ? "" : " ผู้บริจาค"; return `${H.up.size ? " + " : " "}<span title="${E(A.map(([t, x]) => `${t} ${M(Math.round(x * 100) / 100)}`).join("\n"))}">${A.slice(0, 2).map(([t, x]) => `<b>${E(t)}</b> ${M(Math.round(x * 100) / 100)}`).join(" , ")}${A.length > 2 ? ` และอีก ${fmt0(A.length - 2)}` : ""}</span>`; };
  function bar(b, seen) {
    if (!b) { b = document.createElement("div"); b.className = "lvebar hlbar"; } const host = document.fullscreenElement || (document.querySelector("#avR.bqfs") || document.body); if (b.parentNode !== host) host.appendChild(b);
    const L = (S) => [...S].join(" , "), one = H.is.length === 1;
    b.innerHTML = `<span class="lvebt">${IC("flow", 16)}<b>${E(H.t)}</b><em>${M(H.v)}${one ? "" : ` · ${fmt0(H.is.length)} ครั้ง`}</em></span><span class="hlnt"><span title="${E(L(H.up))}">${H.up.size ? `มาจาก <b>${fmt0(H.up.size)}</b> บัญชี` : "มาจาก"}</span>${srcT()} · <span title="${E(L(H.dn))}">${H.dn.size ? `ไปต่อ <b>${fmt0(H.dn.size)}</b> บัญชี` : "สุดสายที่ผู้รับ"}</span></span>${document.querySelector("#avR .avsq svg") && H.R.length > 1 ? `<span class="hlst"><button type="button" class="ibx" data-hlb="p" title="รายการก่อนหน้าในเส้นทาง" aria-label="รายการก่อนหน้า">‹</button><em>${H.at == null ? "ไล่ดู" : fmt0(H.at + 1)} / ${fmt0(H.R.length)}</em><button type="button" class="ibx" data-hlb="n" title="รายการถัดไปในเส้นทาง" aria-label="รายการถัดไป">›</button></span>` : ""}<button type="button" class="btn sm" data-hlb="tx">${IC("list", 15)} ดูรายการ ${fmt0(H.all.length)}</button>${one ? `<button type="button" class="btn sm" data-hlb="only">${IC("route", 15)} เฉพาะเส้นทางนี้</button>` : ""}<button type="button" class="ibx" data-hlb="x" title="เลิกไฮไลต์" aria-label="เลิกไฮไลต์">✕</button>`;
  }
  const table = (h) => { if (window.famTx) famTx(`เส้นทางของเงิน ${h.t}`, h.all.slice().sort((p, q) => DB.tx[p][1] - DB.tx[q][1]), "ครบทั้งต้นทางและปลายทาง ไล่ตามลำดับเวลา เงินที่เข้าก่อนใช้ก่อน ไม่ใช่การระบุตัวเงิน"); };
  function step(d) {
    if (!H) return; const n = H.R.length, me = H.R.findIndex((k) => +k.split(":")[1] === H.is[0]); H.at = H.at == null ? me : H.at; H.at = Math.max(0, Math.min(n - 1, H.at + d)); const [h, i] = H.R[H.at].split(":"), f = () => document.querySelector(`#avR .avsq g[data-avti="${i}"][data-hh="${h}"]`), at = H.at;
    const go_ = (g) => { g.scrollIntoView({ block: "center", inline: "nearest" }); const b = [...g.querySelectorAll("rect[rx='7']")].pop(), q = g.closest(".avsq"); if (b && q) { const r = b.getBoundingClientRect(), c = q.getBoundingClientRect(); if (r.right > c.right - 10) q.scrollLeft += r.right - c.right + 30; else if (r.left - 380 < c.left) q.scrollLeft -= c.left - r.left + 380; } g.classList.remove("hlgo"); void g.getBoundingClientRect(); g.classList.add("hlgo"); };
    let g = f(); if (g) { go_(g); bar(document.querySelector(".hlbar"), 1); return; } if (typeof bqSqaSet === "function" && !bqSqa()) { bqSqaSet(1); setTimeout(() => { if (!H) return; H.at = at; bar(document.querySelector(".hlbar"), 1); if ((g = f())) go_(g); }, 700); } else toast("รายการนี้อยู่นอกทอดที่กำลังแสดง — กด ทั้งหมด เหนือผัง");
  }
  const clear = () => { if (!H) return; H = null; paint(); };
  const show = (is, t) => { const n = make(is, t); if (!n) return false; if (H && H.is.join() === n.is.join()) { if (n.is.length === 1) { const i = n.is[0]; clear(); lp.scope(i); } else table(n); return true; } H = n; paint(); return true; };
  window.hlp = { on, clear, cur: () => H, seq: (i) => { const P = lp.calc(i); return !!P && show([i], lp.name(P)); } };
  const re = () => { if (!H) return; if (typeof TAB !== "undefined" && TAB !== "acts") { H = null; return paint(); } const n = lp.is() ? null : make(H.is, H.t); H = n; paint(); };
  if (typeof avShow === "function") { const f = avShow; window.avShow = function () { const r = f.apply(this, arguments); if (H) setTimeout(re, 0); return r; }; }
  addEventListener("hashchange", () => H && setTimeout(re, 50));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && H && !document.querySelector("#modal:not([hidden])")) clear(); });
  addEventListener("click", (e) => {
    const t = e.target; if (!t.closest || e.button) return; const b = t.closest("[data-hlb]");
    if (b) { e.preventDefault(); e.stopImmediatePropagation(); const k = b.dataset.hlb, h = H; if (k === "x") return clear(); if (k === "p" || k === "n") return step(k === "p" ? -1 : 1); if (k === "only") { const i = h.is[0]; clear(); return lp.scope(i); } table(h); return; }
    if (t.closest(".hlbar")) return e.stopPropagation();
    if (!on() || t.closest("#modal")) return; const f = t.closest("#avR .bqfl"); if (f && f._skip && Date.now() - f._skip < 250) return;
    const x = f && t.closest(".bqhit[data-hk], .bqll[data-hk]"); if (x) { const is = [...new Set(keys(x.dataset.hk).map((k) => +k.split(":")[1]))]; if (show(is, x.dataset.hn || "เส้นเงิน")) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    if (H && t.closest("#avR svg") && !t.closest("[data-avti],[data-hk],[data-bqn],[data-bqd],[data-bqs],[data-bqhh]")) { clear(); e.stopImmediatePropagation(); }
  }, true);
  const st = document.createElement("style"); st.textContent = `.bqhit{fill:none;stroke:transparent;cursor:pointer}.bqfl svg.hlon>*:not(.hl):not(.hlov):not(.bqhh):not(.bqhit),.bqfl svg.hlon>g:not([class]):not([data-hk])>*:not(.hl):not(.hlov):not(.bqhh):not(.bqhit){opacity:.13}.bqfl svg.hlon>g:not([class]):not([data-hk]){opacity:1}.avsq svg.hlon g[data-avti]:not(.hl){opacity:.12}.avsq svg.hlon .bqlk:not(.hl){opacity:.06}.avsq svg.hlon .bqlk.hl path{stroke-width:3.2}.avsq svg.hlon g.hl rect[rx="7"]{stroke-width:2.8}.avsq svg.hlon g.hl>path[stroke-width="2.2"],.avsq svg.hlon g.hl>path[stroke-width="2.4"]{stroke-width:4.6}.avsq svg.hlon g.hlme>rect:first-of-type{fill:#FFD403;fill-opacity:.32}.bqfl svg.hlon .hl{filter:drop-shadow(0 1px 3px rgba(11,42,74,.35))}.hlbar{flex-wrap:wrap;justify-content:center;max-width:min(1180px,94vw)}.hlbar .lvebt b{max-width:46vw}.hlst{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}.hlst em{font-style:normal;font-size:.86rem}.hlst .ibx,.hlbar>.ibx{color:#fff;background:rgba(255,255,255,.14);border-color:transparent}@keyframes hlgo{50%{fill:#FFD403;fill-opacity:.75}}.hlgo>rect:first-of-type{animation:hlgo .6s ease-in-out 3}.hlbar .hlnt{font-size:.86rem;opacity:.95}.hlbar .btn.sm{white-space:nowrap}@media (max-width:760px){.hlbar{bottom:86px;width:94vw;gap:6px 8px}.hlbar .lvebt{flex:1 1 100%}}@media print{.hlbar{display:none}}`; document.head.appendChild(st);
})();

(() => {
  const on = () => typeof perOn === "function" && perOn(); let K = "", N = "";
  window.hltSk = (key, d, c, ar, snd) => (on() ? `<g class="hlsk" data-hk2="${esc(key)}"${snd ? ' data-snd="1"' : ""} display="none"><path d="${d}" stroke="${c}" stroke-width="5" fill="none"/>${ar}</g>` : "");
  const S_ = () => [...document.querySelectorAll("#avR svg, #tlBox svg.tgx")].filter((s) => s.querySelector(".hlsk")), key = (e) => e.dataset.avn || e.dataset.ave || e.dataset.k || e.dataset.tlge || "";
  const pill = () => { let p = document.querySelector(".hltp"); if (!K) { if (p) p.remove(); return; } if (!p) { p = document.createElement("div"); p.className = "hltp"; document.body.appendChild(p); } p.innerHTML = `<span>เน้นเส้นทางของ <b>${esc(N)}</b></span><button type="button" data-hltx aria-label="เลิกเน้น">✕</button>`; };
  function paint() {
    const L = S_(); let hit = 0;
    L.forEach((s) => { const A = [...s.querySelectorAll("[data-avn],[data-ave],.tgn[data-k],[data-tlge]")], SK = [...s.querySelectorAll(".hlsk")], has = K && (A.some((e) => key(e) === K) || SK.some((e) => e.dataset.hk2 === K)), snd = new Set(SK.filter((e) => e.dataset.snd).map((e) => e.dataset.hk2)), mS = snd.has(K), rt = SK.filter((e) => !e.dataset.snd).map((e) => e.dataset.hk2.split(">")[0])[0] || "";
      const ok = (k) => !k ? 0 : k === K || (mS ? k === rt || k === "m" : snd.has(k) || k === "seed" || k === "hold" || K.startsWith(k + ">") || k.startsWith(K + ">"));
      s.classList.toggle("hltr", !!has); if (has) hit = 1; A.forEach((e) => e.classList.toggle("hl", !!has && !!ok(key(e)))); SK.forEach((e) => { const y = has && ok(e.dataset.hk2); e.classList.toggle("hl", !!y); if (y) e.removeAttribute("display"); else e.setAttribute("display", "none"); }); });
    if (!hit && K && L.length) K = ""; pill();
  }
  window.hltP = () => { if (K || document.querySelector(".hltr")) paint(); }; window.hltX = () => { K = ""; paint(); };
  addEventListener("click", (e) => { const t = e.target; if (!on() || !t.closest) return; if (t.closest("[data-hltx]")) { e.preventDefault(); return hltX(); }
    const s = t.closest("#avR svg, #tlBox svg.tgx"); if (!s || !s.querySelector(".hlsk")) return; if (t.closest("[data-stp],[data-avm],[data-avx],[data-tlgm],[data-tlgx],[data-avlnp]")) return;
    const g = t.closest("[data-ave],[data-avn],[data-tlge],.tgn[data-k]"); if (!g) { if (K) hltX(); return; } const k = key(g); if (!k || k === K || !/>/.test(k) && (k === "m" || k === "r" || k === "hold" || k === "seed")) { if (K) hltX(); return; }
    K = k; const z = [...s.querySelectorAll("[data-avn],.tgn[data-k]")].find((e2) => key(e2) === k); N = z ? ([...z.querySelectorAll("text")].map((x) => x.textContent.trim()).filter((x) => /[ก-๙A-Za-z]{3}/.test(x) && !/^\(|^[A-Z]{2,6}\s?\d/.test(x))[0] || "กล่องนี้") : "เส้นนี้"; setTimeout(paint, 0); setTimeout(paint, 350); }, true);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && K && !document.querySelector("dialog[open]") && !(document.getElementById("modal") && !document.getElementById("modal").hidden)) hltX(); });
})();
