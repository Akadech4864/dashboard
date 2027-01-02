const PC_YEL = "#EFC94C", PC_YELD = "#D9AE3C", PC_FDN = "#6C93BF", PC_CASH = "#A3ABB3";
const PC_ST = ["#9A84BE", "#D98F6C", "#7FA986", "#CF8FA8", "#6FAAB0", "#A58D78", "#8C9BB5", "#B5A06A", "#7C8F6B", "#B77F7F"];
const PC_PAL0 = ["#4DB24D", "#AC4DB2", "#4D4DB2", "#B24D5A", "#AEBF69", "#B24D83", "#4D68B2", "#69BF80", "#C7CFA5", "#99666D", "#8259A6", "#9FD6C3", "#CB86C6", "#4DB29E", "#99668F", "#C6ACC8", "#D6A69F", "#A66E59", "#78A659", "#A6D69F", "#666D99", "#B2834D", "#8F9966", "#668899", "#C8BBAC", "#CBAB86", "#9FB5D6", "#A659A1", "#BF6980", "#834DB2", "#CB8686", "#B25A4D", "#9C97BA", "#75B24D", "#9FD2D6", "#D69FCB", "#59A678", "#BA97A0", "#6980BF", "#69A2BF", "#A97E95", "#669988", "#9FB474", "#7469BF", "#816699", "#97BAAE", "#9F9FD6", "#BF69A2"];
const PC_ORG = /โกลบอล|2C2P|สรรพากร|กยศ|กองทุนเงินให้กู้ยืม/i;
const PC_GEN = /โอนเงิน|เงินโอน|พร้อมเพย์|ฝากเงิน|ถอนเงิน|ชำระ|หักบัญชี|ไม่ระบุ|รับโอน|จ่ายค่า|^K ?PLUS/i;
const PC_HOS = /โรงพยาบาล|รพ\.|HOSPITAL|พยาบาล|เมดิค|สมิติเวช|รวมแพทย์|แพทยศาสตร์/i, PC_NHOS = /สัตว์|DENTAL|เดนทัล|เวชกรรม/i;
const pcNoH = (a) => { const L = typeof DB !== "undefined" && DB && DB.recon && DB.recon.help && DB.recon.help.no; return !!L && L.includes(String(a || "").replace(/\D/g, "")); };
const PC_NPUB = /เทศบาล|SAO|MARYVIT|มารีวิทย์|กองคลัง|นักธุรกิจ/i;
const PCR = new Map(); let PC_X = null, PC_G0 = null;
const pcOn = () => typeof perOn === "function" && perOn() && PREF.flPc !== 0;
const pcN = (s) => nkL(String(s || "").replace(NG_CO, "").replace(/\s*\(.*$/, "").replace(/\s*(\+\+|…)\s*$/, "").replace(/\s*เค\s*พาร์ค\s*$/, "")).toLowerCase();
function pcHex(h, s, l) { h = (h + 360) % 360; const f = (n) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }; return "#" + f(0) + f(8) + f(4); }
const pcRgb = (c) => [1, 3, 5].map((i) => parseInt(String(c).slice(i, i + 2), 16) || 0);
function pcHsl(c) { const [r, g, b] = pcRgb(c).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; return [d ? 60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, s, l]; }
const pcMix = (a, b, k) => { const x = pcRgb(a), y = pcRgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const pcTint = (c, k) => pcMix(c, "#FFFFFF", k == null ? 0.84 : k), pcDeep = (c) => pcMix(c, "#2B3A4A", 0.16);
const pcInk = (c) => { if (!pcOn() || !/^#[0-9a-f]{6}$/i.test(String(c))) return c; const [h, s, l] = pcHsl(c); return l < 0.4 ? c : pcHex(h, Math.min(0.6, s * 1.15), 0.34); };
const pcSoft = (c) => { const [h, s, l] = pcHsl(c); return pcHex(h, Math.min(0.36, s * 0.5), Math.max(0.52, Math.min(0.68, l + 0.08))); };
function pcD(a, b) { const x = pcRgb(a), y = pcRgb(b), r = (x[0] + y[0]) / 2, d = x.map((v, i) => v - y[i]); return Math.sqrt((2 + r / 256) * d[0] * d[0] + 4 * d[1] * d[1] + (2 + (255 - r) / 256) * d[2] * d[2]); }
const PC_PAL = PC_PAL0.map((c) => { const [h, x, l] = pcHsl(c); return pcHex(h, Math.min(x, 0.34), Math.max(l, 0.57)); });
function pcInit() {
  if (PC_G0 || typeof perOn !== "function" || !perOn() || !DB || !DB.groups) return; PC_G0 = DB.groups.map((g) => g[2]);
  const FX = { t1: PC_FDN, don: PC_YEL, pub: PC_YEL, cash: PC_CASH, per: "#7D8894", inv: "#8E97A3", noacc: "#C3CAD3", oth: "#9AA3AD" };
  DB.groups.forEach((g) => { g[2] = FX[g[0]] || pcSoft(g[2]); });
  document.body.classList.add("perc");
  if (typeof BQ_C !== "undefined") Object.assign(BQ_C, { bal: "#7488A0", don: PC_YEL, prv: "#DDA06F", mix: "#A9C7DF" });
  if (typeof BQ_LN !== "undefined") BQ_LN.splice(0, BQ_LN.length, ...PC_ST);
  if (typeof AV_IN !== "undefined") { AV_IN = PC_YELD; AV_INT = "#80651C"; }
}
function pcX() {
  if (PC_X) return PC_X;
  const S = snIdx(), t1 = DB.groups.findIndex((g) => g[0] === "t1"), st = typeof startAi === "function" ? startAi() : -1, k0 = st >= 0 ? S.of[st] : -1;
  const ord = S.L.map((_, k) => k).filter((k) => S.L[k].g !== t1).sort((a, b) => (b === k0) - (a === k0) || S.L[b].ais.length - S.L[a].ais.length || a - b);
  const RG = DB.pcol || {}, free = PC_ST.filter((c) => !S.L.some((p) => (RG["n" + pcN(p.name)] || "").toLowerCase() === c.toLowerCase()));
  const base = new Map(ord.map((k, i) => [k, RG["n" + pcN(S.L[k].name)] || free.shift() || pcHex(i * 137.508, 0.32, 0.6)])), nm = new Map(S.L.map((p, k) => [pcN(p.name), k])), ac = new Map(), don = new Set();
  DB.cps.forEach((c, i) => { const d = dg(c[0]); if (d.length >= 6 && !/x/i.test(c[0] || "") && !ac.has(d)) ac.set(d, i); });
  const own = new Set(((DB.rel && DB.rel.people) || []).map((x) => pcN(x.name)));
  (DB.lineacts || []).forEach((z) => { const ai = DB.accounts.findIndex((a) => dg(a.acc) === dg(z.acc)); if (ai < 0) return; const q = new Set((z.acts || []).filter((a) => a[7]).map((a) => a[0] + "|" + (+a[1]).toFixed(2)));
    txOfAcc(ai).forEach((i) => { const r = DB.tx[i]; if (!IN_K.includes(r[2]) || !q.has(r[1] + "|" + (+r[3]).toFixed(2)) || r[4] == null) return; const n = pcN(perIdx().L[perOf(r[4])].name || DB.cps[r[4]][1]); if (n.length >= 3 && !nm.has(n) && !own.has(n)) don.add(n); }); });
  return (PC_X = { S, t1, base, nm, ac, don });
}
function pcKeyN(name, acc, ci) {
  const X = pcX(), d = dg(acc), full = d.length >= 6 && !/x/i.test(String(acc || ""));
  if (ci == null && full && X.ac.has(d)) ci = X.ac.get(d);
  const ai = ci != null && ci >= 0 ? accOfCp(ci) : full ? DB.accounts.findIndex((a) => dg(a.acc) === d) : -1; if (ai >= 0) return pcKeyA(ai);
  if (ci != null && ci >= 0) { const c = DB.cps[ci], g = DB.groups[c[3]][0], rn = c[1] || ""; if (g === "t1" || /^(cash|noacc)$/.test(g)) return ""; if (g === "don" || (g === "pub" && !PC_NPUB.test(rn)) || (PC_HOS.test(rn) && !PC_NHOS.test(rn) && !pcNoH(c[0]))) return "y"; name = perIdx().L[perOf(ci)].name || name; }
  else if (PC_HOS.test(name || "") && !PC_NHOS.test(name)) return "y";
  if (PC_GEN.test(name || "") && !(typeof perOn === "function" && perOn() && PC_ORG.test(name || ""))) return "";
  let n = pcN(name); { const e = perIdx().enN; if (e && e.has(n)) n = pcN(e.get(n)); } if (n.length >= 3 && X.nm.has(n)) { const k = X.nm.get(n); return X.S.L[k].g === X.t1 ? "" : "s" + k; }
  return n.length >= 3 ? (X.don.has(n) ? "y" : "n" + n) : full ? "a" + d : "";
}
function pcKeyA(ai) { const X = pcX(), k = X.S.of[ai]; return X.S.L[k].g === X.t1 ? "" : "s" + k; }
function pcKey(id) {
  const t = id[0], k = +id.slice(1); if (id.length < 2 || isNaN(k)) return "";
  if (t === "a") return pcKeyA(k); if (t === "c") return pcKeyN(DB.cps[k][1], DB.cps[k][0], k);
  if (t === "s") { const X = pcX(); return !X.S.L[k] || X.S.L[k].g === X.t1 ? "" : "s" + k; }
  return t === "u" ? pcKeyN("", "", perIdx().L[k].cis[0]) : "";
}
const PC_MIN = 46;
function pcPick(used, own) {
  const far = (p, m) => !own || own.every((u) => pcD(u, p) >= m);
  return PC_PAL.find((p) => far(p, 80) && used.every((u) => pcD(u, p) >= PC_MIN)) || PC_PAL.find((p) => far(p, 60) && used.every((u) => pcD(u, p) >= 30)) || PC_PAL.find((p) => !used.includes(p)) || pcHex(used.length * 137.508, 0.3, 0.6);
}
function pcSet(keys) {
  if (!pcOn() || DB.pcol) return; const K = [...new Set(keys.filter((k) => k && k !== "y"))], own = [PC_YEL, PC_FDN, ...K.filter((k) => k[0] === "s").map((k) => pcX().base.get(+k.slice(1)))], used = own.concat(PC_CASH);
  for (const k of K) { if (k[0] === "s") continue; let c = PCR.get(k); if (!c || !used.every((u) => pcD(u, c) >= 30)) { c = pcPick(used, own); PCR.set(k, c); } used.push(c); }
}
function pcColK(k) { if (!k) return ""; if (k === "y") return PC_YEL; if (k[0] === "s") return pcX().base.get(+k.slice(1)) || "";
  if (DB.pcol) { if (DB.pcol[k]) return DB.pcol[k]; let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return PC_PAL[h % PC_PAL.length]; }
  let b = PCR.get(k); if (!b) { b = PC_PAL[PCR.size % PC_PAL.length]; PCR.set(k, b); } return b; }
const pcCol = (id) => (pcOn() ? pcColK(pcKey(id)) : "");
const pcColN = (name, acc) => (pcOn() ? pcColK(pcKeyN(name, acc)) : "");
const PC_SV = { "#FB8C00": PC_YELD, "#F9A825": PC_YELD, "#EF6C00": "#CDA544", "#FFE0B2": "#FBF3DA", "#FFF3E0": "#FCF6E4", "#C2185B": "#BE7A97", "#7E57C2": "#9A8BBE", "#5E35B1": "#7161A0", "#FFEBEE": "#F6EFF0", "#B3261E": "#A2544D", "#5D4037": "#6E5E57", "#E3F2FD": "#EFF5FB", "#EAF4FD": "#F2F7FC", "#0D47A1": "#3F5F86" };
const pcSvg = (s) => (pcOn() ? s.replace(/#[0-9A-Fa-f]{6}/g, (c) => PC_SV[c.toUpperCase()] || PC_SV[c] || c) : s);
function pcCap() {
  if (typeof perOn !== "function" || !perOn()) return "";
  return `<div class="pccap">${pcOn() ? `<span><i style="background:${PC_ST[0]}"></i><i style="background:${PC_ST[1]}"></i><i style="background:${PC_ST[2]}"></i>1 ชื่อ = 1 สี</span><span><i style="background:${PC_YEL}"></i>ผู้บริจาค · สาธารณกุศล · โรงพยาบาล</span><span><i style="background:${PC_FDN}"></i>บัญชีมูลนิธิ</span><span><i style="background:${PC_CASH}"></i>ถอนเงินสด</span><span>เส้น = สีของคนที่โอนออก</span>` : "<span>สีตามประเภทบัญชี · เส้น = สีของบัญชีที่โอนออก</span>"}<button class="chip sm" data-flpc="${pcOn() ? 0 : 1}">${pcOn() ? "สีตามประเภทบัญชี" : "สีรายคน"}</button></div>`;
}
