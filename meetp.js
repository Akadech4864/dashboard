/* ---------- ประชุมและคำสั่งการ — เฟส 6 โหมดนำเสนอตามระเบียบวาระ (ต่อจาก meet.js ; ผู้ใช้สั่ง 2 ธ.ค. 69) ----------
   วาระ 1 เรื่องที่ประธานแจ้ง (ข้อความ) / 2 รับรองรายงานครั้งที่แล้ว (สรุปครั้งก่อน + ข้อความ) / 3 เรื่องสืบเนื่อง = คำสั่งการจากการประชุมครั้งก่อนทุกครั้งที่ยังไม่เสร็จ + ที่เพิ่งเสร็จหลังการประชุมครั้งก่อน
   (ยกยอดงานค้างคำนวณตอนแสดง ไม่คัดลอกระเบียน — งานที่ยังไม่เสร็จจึงขึ้นวาระ 3 ของการประชุมครั้งถัดไปเองทุกครั้ง) / 4 คำสั่งการของการประชุมครั้งนี้ / 5 เรื่องอื่น ๆ (ข้อความ)
   ข้อความวาระ 1, 2, 5 เก็บใน meeting.agenda { a1, a2, a5 } ; กดลิงก์ของคำสั่งการ = ไปหน้าที่เกี่ยวข้อง + ปุ่มลอย "กลับสู่การนำเสนอ" (กลับมาแผ่นเดิม) ; ปุ่ม ← → / PageUp PageDown / 1–5 / Esc */
(() => {
  if (!window.meetCore) return;
  const K = window.meetCore, PER = 3;
  const AG = ["เรื่องที่ประธานแจ้งให้ที่ประชุมทราบ", "รับรองรายงานการประชุมครั้งที่แล้ว", "เรื่องสืบเนื่อง — ติดตามผลคำสั่งการจากการประชุมครั้งก่อน", "เรื่องเพื่อพิจารณา — คำสั่งการในการประชุมครั้งนี้", "เรื่องอื่น ๆ"];
  let P = null;                                                            // { mid, i, fs, edit }
  const cutT = (s, n) => { s = String(s || ""); return esc(s.length > n ? s.slice(0, n - 1) + "…" : s).replace(/\n/g, "<br>"); };
  const dd = (iso) => Math.round((Date.parse(iso + "T00:00:00Z") - Date.parse(K.today() + "T00:00:00Z")) / 864e5);
  const late = (a) => (a.due && (a.status === "pending" || a.status === "doing") ? (dd(a.due) < 0 ? "over" : dd(a.due) <= 3 ? "soon" : "") : "");
  const chunk = (L) => { const o = []; for (let i = 0; i < L.length; i += PER) o.push(L.slice(i, i + PER)); return o.length ? o : [[]]; };
  function build(m) {
    const MS = K.live("meetings"), A = K.live("actions"), mk = (x) => `${x.date || ""} ${x.time || ""} ${String(x.no).padStart(4, "0")}`, ear = MS.filter((x) => x.id !== m.id && mk(x) < mk(m)), prev = ear.slice().sort((a, b) => mk(b).localeCompare(mk(a)))[0] || null, eid = new Set(ear.map((x) => x.id));
    const doneAt = (a) => { const h = (a.history || []).filter((q) => q.f === "สถานะ" && q.n === K.MST.done[0]).pop(); return h ? String(h.at).slice(0, 10) : ""; };
    const ord = (a, b) => (+K.mOf(a).no || 0) - (+K.mOf(b).no || 0) || (a.seq || 0) - (b.seq || 0);
    const carry = A.filter((a) => eid.has(a.meeting_id) && (a.status !== "done" || (prev && doneAt(a) >= prev.date))).sort(ord), cur = A.filter((a) => a.meeting_id === m.id).sort(ord);
    const S = [{ k: "title" }, { k: "text", ag: 1, f: "a1" }, { k: "prev", ag: 2, f: "a2" }];
    chunk(carry).forEach((c, i, r) => S.push({ k: "acts", ag: 3, items: c, pg: [i + 1, r.length], all: carry }));
    chunk(cur).forEach((c, i, r) => S.push({ k: "acts", ag: 4, items: c, pg: [i + 1, r.length], all: cur }));
    S.push({ k: "text", ag: 5, f: "a5" });
    return { S, carry, cur, prev };
  }
  const stat = (L) => Object.entries(K.MST).map(([k, v]) => { const n = L.filter((a) => a.status === k).length; return n ? `<span class="mpst" style="--c:${v[2]}"><i></i>${v[0]} <b>${n}</b></span>` : ""; }).join("");
  const item = (a) => { const l = late(a), d = a.due ? dd(a.due) : 0, lk = (a.links || []).filter((x) => x && x.page);
    return `<div class="mpi ${l ? "mpi-" + l : ""}"><div class="mpc"><b>${esc(K.code(a))}</b><small>${esc(K.mLab ? K.mLab(K.mOf(a)) : "ครั้งที่ " + K.mOf(a).no)}</small></div>
      <div class="mpx"><div class="mpt">${cutT(a.text, 320)}</div><div class="mpm">${a.assignee ? `${IC("user", 15)} ${esc(a.assignee)}` : ""}${a.due ? ` <span class="${l ? "mpl-" + l : ""}">${IC("cal", 15)} กำหนดส่ง ${K.dBE(a.due)}${l === "over" ? ` · เกิน ${-d} วัน` : l === "soon" ? (d === 0 ? " · วันนี้" : ` · อีก ${d} วัน`) : ""}</span>` : ""}</div>
        ${a.result ? `<div class="mpr"><b>ผลดำเนินการ</b> ${cutT(a.result, 420)}</div>` : ""}${a.issues ? `<div class="mpr mpq"><b>ปัญหา / ข้อเสนอแนะ</b> ${cutT(a.issues, 260)}</div>` : ""}
        ${lk.length ? `<div class="mplk">${lk.map((x, i) => `<button class="mpb" data-plk="${a.id}|${i}">${IC(tabOf(x.page)[2], 15)} ${esc(K.lkLab(x))}</button>`).join("")}</div>` : ""}</div>
      <select class="mpsel" data-pst="${a.id}" style="--c:${K.MST[a.status][2]}" aria-label="สถานะการดำเนินการ">${Object.entries(K.MST).map(([k, v]) => `<option value="${k}"${a.status === k ? " selected" : ""}>${v[0]}</option>`).join("")}</select></div>`; };
  const textBox = (m, f, ph) => { const v = (m.agenda || {})[f] || "";
    return P.edit === f ? `<textarea id="mpTa" class="mpta" placeholder="${ph}">${esc(v)}</textarea><div class="mpeb"><button class="mpb" data-psave="${f}">${IC("check", 15)} บันทึก</button><button class="mpb" data-pcancel="1">ยกเลิก</button></div>`
      : `<div class="mptx${v ? "" : " mpe"}">${v ? esc(v).replace(/\n/g, "<br>") : ph}</div><div class="mpeb"><button class="mpb" data-pedit="${f}">${IC("edit", 15)} ${v ? "แก้ไข" : "เพิ่มข้อความ"}</button></div>`; };
  function draw() {
    const el = document.getElementById("mpres"), m = K.M.meetings.find((x) => x.id === P.mid); if (!m || m.del) return close();
    const B = build(m), S = B.S; P.i = Math.max(0, Math.min(S.length - 1, P.i)); const s = S[P.i]; let h = "";
    if (s.k === "title") h = `<div class="mpti"><small>ระเบียบวาระการประชุม</small><h1>การ${m.kind === "sub" ? "" : "ประชุม"}${esc(K.mLab ? K.mLab(m) : "ครั้งที่ " + m.no)}</h1><p>${K.dBE(m.date)}${m.time ? ` เวลา ${esc(m.time)} น.` : ""}${m.place ? ` · ${esc(m.place)}` : ""}</p>${m.chair ? `<p>ประธานที่ประชุม ${esc(m.chair)}</p>` : ""}
        <ol class="mpol">${AG.map((t, i) => `<li><button data-pag="${i + 1}"><b>วาระที่ ${i + 1}</b> ${t.split(" — ")[0]}${i === 2 ? ` <em>${B.carry.length} เรื่อง</em>` : i === 3 ? ` <em>${B.cur.length} เรื่อง</em>` : ""}</button></li>`).join("")}</ol></div>`;
    else { const hd = `<div class="mpah"><span>วาระที่ ${s.ag}</span><h2>${AG[s.ag - 1]}</h2>${s.k === "acts" ? `<div class="mpss">${stat(s.all)}${s.pg[1] > 1 ? `<span class="mppg">หน้า ${s.pg[0]} / ${s.pg[1]}</span>` : ""}</div>` : ""}</div>`;
      if (s.k === "text") h = hd + textBox(m, s.f, s.ag === 1 ? "ยังไม่มีข้อความ — เรื่องที่ประธานแจ้งให้ที่ประชุมทราบ" : "ยังไม่มีข้อความ");
      else if (s.k === "prev") h = hd + (B.prev ? `<div class="mppv"><b>การ${B.prev.kind === "sub" ? "" : "ประชุม"}${esc(K.mLab ? K.mLab(B.prev) : "ครั้งที่ " + B.prev.no)} · ${K.dBE(B.prev.date)}</b>${B.prev.summary ? `<div class="mptx">${cutT(B.prev.summary, 900)}</div>` : '<div class="mptx mpe">ยังไม่ได้บันทึกสรุปการประชุมครั้งที่แล้ว</div>'}<div class="mpss">${stat(K.live("actions").filter((a) => a.meeting_id === B.prev.id)) || "ไม่มีคำสั่งการ"}</div></div>` : '<div class="mptx mpe">ไม่มีการประชุมครั้งก่อนในระบบ</div>') + textBox(m, "a2", "หมายเหตุ / มติที่ประชุม (ถ้ามี)");
      else h = hd + (s.items.length ? `<div class="mpl">${s.items.map(item).join("")}</div>` : `<div class="mptx mpe">${s.ag === 3 ? "ไม่มีงานค้างจากการประชุมครั้งก่อน" : "ยังไม่มีคำสั่งการในการประชุมครั้งนี้"}</div>`); }
    el.querySelector(".mph").textContent = `การ${m.kind === "sub" ? "" : "ประชุม"}${K.mLab ? K.mLab(m) : "ครั้งที่ " + m.no} · ${K.dBE(m.date)}`;
    el.querySelector(".mpag").innerHTML = AG.map((t, i) => `<button data-pag="${i + 1}" class="${s.ag === i + 1 ? "on" : ""}" title="วาระที่ ${i + 1} ${t.split(" — ")[0]}">${i + 1}</button>`).join("");
    el.querySelector("#mpS").innerHTML = h; el.querySelector("#mpN").textContent = `${P.i + 1} / ${S.length}`; el.querySelector("#mpS").scrollTop = 0;
    const ta = document.getElementById("mpTa"); if (ta) ta.focus();
  }
  const jump = (ag) => { const S = build(K.M.meetings.find((x) => x.id === P.mid)).S, i = S.findIndex((s) => s.ag === ag); if (i >= 0) { P.i = i; P.edit = ""; draw(); } };
  const key = (e) => { const el = document.getElementById("mpres"); if (!P || !el || el.hidden) return; if (/^(TEXTAREA|INPUT|SELECT)$/.test((e.target || {}).tagName || "")) { if (e.key === "Escape" && P.edit) { P.edit = ""; draw(); } return; }
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); P.i++; draw(); } else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); P.i--; draw(); }
    else if (/^[1-5]$/.test(e.key)) jump(+e.key); else if (e.key === "Escape") close(); else if (e.key === "Home") { P.i = 0; draw(); } };
  function close() { const el = document.getElementById("mpres"); if (document.fullscreenElement) try { document.exitFullscreen(); } catch (e) { } if (el) el.hidden = true; document.body.classList.remove("mpres-on"); const b = document.getElementById("mpback"); if (b) b.remove(); P = null; }
  function mount() {
    let el = document.getElementById("mpres"); if (el) return el;
    el = document.createElement("div"); el.id = "mpres"; el.className = "mpres"; el.hidden = true; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "โหมดนำเสนอการประชุม");
    el.innerHTML = `<header><b class="mph"></b><nav class="mpag" aria-label="ระเบียบวาระ"></nav><span class="mpbt"><button data-pfs="1" title="เต็มจอ" aria-label="เต็มจอ">${IC("zoom", 18)}</button><button data-pclose="1" title="ออกจากโหมดนำเสนอ (Esc)" aria-label="ออกจากโหมดนำเสนอ">${IC("x", 18)}</button></span></header>
      <main id="mpS"></main><footer><button data-pnav="-1" aria-label="แผ่นก่อนหน้า">${IC("back", 20)}</button><span id="mpN"></span><button data-pnav="1" aria-label="แผ่นถัดไป">${IC("next", 20)}</button></footer>`;
    document.body.appendChild(el); document.addEventListener("keydown", key);
    el.onchange = (e) => { const s = e.target.closest("[data-pst]"); if (s) { K.setSt(s.dataset.pst, s.value); draw(); } };
    el.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.pclose) return close(); if (d.pnav) { P.i += +d.pnav; P.edit = ""; return draw(); } if (d.pag) return jump(+d.pag);
      if (d.pfs) { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => { }); return; }
      if (d.pedit) { P.edit = d.pedit; return draw(); } if (d.pcancel) { P.edit = ""; return draw(); }
      if (d.psave) { const m = K.M.meetings.find((x) => x.id === P.mid), it = JSON.parse(JSON.stringify(m)); it.agenda = Object.assign({}, it.agenda, { [d.psave]: document.getElementById("mpTa").value.trim() }); P.edit = ""; K.put("meetings", it); return draw(); }
      if (d.plk) { const [id, i] = d.plk.split("|"), a = K.M.actions.find((q) => q.id === id), l = a && (a.links || []).filter((x) => x && x.page)[+i]; if (!l) return;
        P.fs = !!document.fullscreenElement; if (P.fs) try { document.exitFullscreen(); } catch (er) { } el.hidden = true; document.body.classList.remove("mpres-on"); back(); meetGo(l); } };
    return el;
  }
  function back() {                                                         // ปุ่มลอยกลับสู่การนำเสนอ (แผ่นเดิม)
    let b = document.getElementById("mpback"); if (b) return;
    b = document.createElement("div"); b.id = "mpback"; b.className = "mpback"; b.innerHTML = `<button data-pret="1">${IC("play", 16)} กลับสู่การนำเสนอ</button><button data-pend="1" title="จบการนำเสนอ" aria-label="จบการนำเสนอ">${IC("x", 14)}</button>`;
    b.onclick = (e) => { const t = e.target.closest("button"); if (!t) return; if (t.dataset.pend) return close(); b.remove(); if (!P) return; const el = mount(); if (TAB !== "meet") go("meet"); el.hidden = false; document.body.classList.add("mpres-on"); if (P.fs && el.requestFullscreen) el.requestFullscreen().catch(() => { }); draw(); };
    document.body.appendChild(b);
  }
  window.meetPres = function (mid) { const el = mount(); P = { mid, i: 0, fs: false, edit: "" }; el.hidden = false; document.body.classList.add("mpres-on"); draw(); };
})();
