/* NERSIAGA: satu tim, satu pasien, tiga shift. Bagian inti: keadaan, skor, EMR, dan pembanding jawaban. Penyimpanan bersama ada di hubung.js. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const koma = n => String(n ?? "–").replace(".", ","), angka = x => { const n = parseFloat(String(x ?? "").replace(/\./g, m => m).replace(",", ".")); return isNaN(n) ? null : n; };
const ada = x => Array.isArray(x) ? x.length > 0 : x !== undefined && x !== null && String(x).trim() !== "";
const SH = [{ n: "Pagi", j: "07.00–14.00", jam: ["07", "08", "09", "10", "11", "12", "13"] }, { n: "Sore", j: "14.00–21.00", jam: ["14", "15", "16", "17", "18", "19", "20"] }, { n: "Malam", j: "21.00–07.00", jam: ["21", "22", "23", "00", "01", "02", "03", "04", "05", "06"] }];
const KLAS = { s: "Segera", d: "Dalam shift", t: "Tunda atau hindari" };
const KUNCI = "nersiaga-kelas-1";

/* ---------- lembar kerja tim ---------- */
const shKosong = () => ({ ttv: [], tg: {}, tgS: 0, alasan: "", pr: [], prS: 0, ev: -1, evA: "", evS: 0, mar: {}, marA: {}, prn: [], masuk: "", keluar: "", bal: "", ks: "", ko: "", cek: "", op: { S: "", B: "", A: "", R: "" }, selesai: 0 });
const kerjaBaru = (kelas, no, kasus, ang) => ({ v: 2, id: [kelas, no, kasus].map(x => String(x).replace(/[^A-Za-z0-9]/g, "") || "0").join("-"), kelas, no, kasus, ang, sh: 0, mulai: Date.now(), ubah: Date.now(), f: {}, tanya: [], tanda: [], tandaS: 0, klar: [], sht: [shKosong(), shKosong(), shKosong()], dx: [], renc: {}, impl: [], cppt: [], ref: {}, amat: {}, observer: "", kirim: 0, log: [] });
const kosong = () => ({ kerja: {}, aktif: "", akun: null, calon: null, sesi: "", sink: null, kel: null, ruang: "semua", denah: 0, latih: {}, lemr: { i: 0, s: 0, g: {}, c: {}, ob: {}, kel: "", al: "", sk: "" }, ui: { l: 0, vt: 0, em: "a1", src: "P", mode: "form", ms: 0, dt: "ring", bi: 0, bl: 0 } });
let S = kosong(), DOSEN = false, statusTeks = "";
const hariR = id => { const a = ADMIN[id]; return a.hr ? `Hari rawat ke-${a.hr}${a.icu ? `, hari ICU ke-${a.icu}` : ""}` : kasusId(id).hari; };
const konS = (id, s) => ADMIN[id].kon.filter(k => k[2] <= Math.min(2, s));
/* LIHAT: lembar yang sedang dibaca dosen di halaman pasien */
let LIHAT = null; const W = () => DOSEN ? LIHAT : S.kerja[S.aktif] || null, U = () => S.ui;
/* kerja semua kelompok milik dosen tidak disalin ke peramban, hanya dimuat dari server */
/* Seperti PELITA, tanda masuk hanya berlaku di tab ini: membuka tautan di tab baru selalu dimulai dari halaman login. Isian yang belum terkirim tetap tersimpan di perangkat. */
/* Identitas dan daftar kelompok disimpan per tab, dan dosen memakai laci sendiri, supaya akun dosen dan mahasiswa yang dibuka berdampingan di satu peramban tidak tercampur. */
const laci = () => DOSEN ? KUNCI + "-dosen" : KUNCI;
const lokal = () => { try { const { sesi, akun, calon, kel, ...isi } = S; sessionStorage.setItem(KUNCI, sesi ? JSON.stringify({ sesi, akun, calon, kel }) : ""); localStorage.setItem(laci(), JSON.stringify(DOSEN ? { ...isi, kerja: {}, sink: null } : isi)); } catch (e) { setStatus("Peramban tidak mengizinkan penyimpanan. Jangan tutup halaman sebelum tersimpan."); } };
const jamNyata = t => t ? new Date(t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "–";
const idBaru = () => Date.now().toString(36).slice(-6) + Math.random().toString(36).slice(2, 6).padEnd(4, "0");
function catat(w, x) { x = x.slice(0, 300); const a = w.log.at(-1); if (a && a.x === x) { if (Date.now() - a.t > 60000) a.t = Date.now(); return; } w.log.push({ id: idBaru(), t: Date.now(), sh: Math.min(2, w.sh), x }); }
function simpan(w) { if (w) w.ubah = Date.now(); lokal(); setStatus("Menyimpan…"); segeraKirim(); }
function setStatus(t) { if (t !== undefined) statusTeks = t; $$(".statusS").forEach(e => e.textContent = statusTeks); }

/* ---------- skor NEWS2 ---------- */
function bagianSkor(rr, sp, o2, sis, n, t, kes) {
  return [["napas", rr <= 8 ? 3 : rr <= 11 ? 1 : rr <= 20 ? 0 : rr <= 24 ? 2 : 3], ["saturasi", sp <= 91 ? 3 : sp <= 93 ? 2 : sp <= 95 ? 1 : 0], ["oksigen", o2 ? 2 : 0], ["sistolik", sis <= 90 ? 3 : sis <= 100 ? 2 : sis <= 110 ? 1 : sis <= 219 ? 0 : 3],
    ["nadi", n <= 40 ? 3 : n <= 50 ? 1 : n <= 90 ? 0 : n <= 110 ? 1 : n <= 130 ? 2 : 3], ["suhu", t <= 35 ? 3 : t <= 36 ? 1 : t <= 38 ? 0 : t <= 39 ? 1 : 2], ["kesadaran", kes ? 3 : 0]];
}
const rinciV = v => bagianSkor(v[1], v[2], v[3], v[4], v[6], v[7], v[8]), skorV = v => rinciV(v).reduce((a, b) => a + b[1], 0);
const lencana = n => `<span class="skor ${n >= 7 ? "s3" : n >= 5 ? "s2" : ""}">${n}</span>`;
function acak(n, kunci) {
  let s = 2166136261; for (const c of kunci) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0; const u = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; const j = s % (i + 1); [u[i], u[j]] = [u[j], u[i]]; } return u;
}
const urut = (l, kunci, f) => acak(l.length, kunci).map(i => f(l[i], i)).join("");

/* ---------- data kasus per shift ---------- */
const K = w => kasusId(w.kasus), FM = w => FORMAT[K(w).ruang], sf = (w, s) => ISI[w.kasus].sf[s];
const tugas = (w, s) => s === 0 ? K(w).rencana : sf(w, s).tg;
const RUTE = { IV: "Intravena (IV)", PO: "Per oral (PO)", SC: "Subkutan (SC)", IM: "Intramuskular (IM)" };
const obatSh = (w, s) => ISI[w.kasus].obat.map((o, i) => ({ i, n: o[0], d: [o[1], o[6]].filter(x => x && x !== "–").join(String(o[1]).includes(",") ? ", " : " "), ds: o[1], r: RUTE[o[6]] || o[6] || "–", wp: o[7] || "", fg: o[8] || o[3] || "–", jam: o[2].filter(j => SH[s].jam.includes(j)), semua: o[2], k: o[3], a: o[4], b: o[5] })).filter(o => o.a <= s && o.b >= s);
const kalimat = k => ["S", "B", "A", "R"].flatMap(h => k.operan[h].map(t => ({ h, t: t.replace(/^\*/, ""), kunci: t[0] === "*" })));
const SBAR = { S: "Situasi", B: "Latar belakang", A: "Penilaian", R: "Rekomendasi" };
const topik = (w, k) => FM(w).topik.find(t => t[0] === k);
const jumlah = a => a.reduce((x, y) => x + y[1], 0);
const pasangan = (w, s) => [w.ang[s * 2], w.ang[s * 2 + 1]].filter(ada).join(" dan ") || "Belum diisi";

/* ---------- hasil penunjang dan obat ---------- */
const GRUP_LAB = [
  ["Urine", /^urine|^berat jenis urine|^kultur urine/i], ["Cairan perut dan feses", /cairan perut|feses|difficile/i], ["Mikrobiologi dan serologi", /kultur|gram|ns1|antidengue|hbsag/i],
  ["Analisis gas darah dan laktat", /^ph\b|^paco|^pao|^hco|^bikarbonat|basa|rasio pa|^laktat(?! dehid)/i], ["Pembekuan dan golongan darah", /^inr|^aptt|^fibrinogen|golongan darah|uji silang|coombs/i],
  ["Darah lengkap", /^hemoglobin|^hematokrit|^leukosit|^trombosit|^neutrofil|^limfosit/i], ["Jantung", /^troponin|^ck-mb|^nt-pro/i], ["Peradangan dan infeksi", /^crp|^prokalsitonin/i],
  ["Kimia darah", /^gula|^hba1c|^natrium|^kalium|^kalsium|^klorida|^magnesium|^fosfat|^ureum|^kreatin|^osmolalitas|^selisih anion|^albumin|^bilirubin|^ast\b|^alt\b|^alkali|^amonia|^laktat dehid|^kolesterol|^trigliserida|^keton|^tsh|^ca 15|^alfa-feto|^alkohol/i], ["Catatan", /^pemeriksaan/i]
];
const grupLab = n => GRUP_LAB.find(g => g[1].test(n))?.[0] || "Lainnya";

/* ---------- isian formulir ---------- */
const instr = (w, f) => { const b = BUTIR[f.i], v = b.map((_, j) => w.f[f.id + "." + j]), n = v.filter(ada).length, tot = v.reduce((a, x, j) => a + (ada(x) ? b[j][1][+x]?.[0] || 0 : 0), 0), t = n === b.length ? TAFSIR[f.i].find(x => tot >= x[0]) : null; return { n, m: b.length, tot, t }; };
const terisi = (w, f) => f.t === "I" ? instr(w, f).n === BUTIR[f.i].length : ada(w.f[f.id]);
const maju = (w, b) => { const l = b.isi.filter(f => f.id); return [l.filter(f => terisi(w, f)).length, l.length]; };
const majuSemua = w => FM(w).bagian.reduce((a, b) => { const [x, y] = maju(w, b); return [a[0] + x, a[1] + y]; }, [0, 0]);
const HITUNG = {
  imt: w => { const b = angka(w.f.f_bb), t = angka(w.f.f_tb); if (!b || !t) return "Indeks massa tubuh dihitung setelah tinggi dan berat terisi."; const i = b / (t / 100) ** 2; return `Indeks massa tubuh <b>${koma(i.toFixed(1))}</b>, ${i < 18.5 ? "kurang" : i < 23 ? "normal" : i < 25 ? "berisiko" : "obesitas"} (Asia-Pasifik).`; },
  urin: w => { const b = angka(w.f.b4_bb), u = angka(w.f.b4_ur); return b && u ? `Urine <b>${koma((u / b).toFixed(2))} mL/kg/jam</b>, ${u / b < .5 ? "di bawah 0,5" : "cukup"}.` : "Urine per kg per jam dihitung setelah berat dan urine rata-rata terisi."; },
  pps: w => w.f.e_pps ? `PPS ${esc(w.f.e_pps)}%: ${PPS_D[w.f.e_pps] || ""}.` : "Pilih nilai PPS dari pengamatan kemampuan sehari-hari.",
  esas: w => { const l = ["nyeri", "lelah", "kantuk", "mual", "nafsu", "sesak", "sedih", "cemas", "sejahtera"].map(i => w.f["es_" + i]), n = l.filter(ada).length; return n === 9 ? `Beban gejala total <b>${l.reduce((a, b) => a + +b, 0)}</b> dari 90.` : `${n} dari 9 gejala dinilai.`; }
};
function isian(w, f) {
  const v = w.f[f.id], id = "f-" + f.id;
  if (f.t === "H") return `<h3 class="fh">${f.l}</h3>`; if (f.t === "K") return `<p class="fk" data-kal="${f.k}">${HITUNG[f.k](w)}</p>`;
  if (f.t === "A") return `<div class="fi"><label for="${id}">${f.l}</label><textarea id="${id}" data-f="${f.id}" placeholder="${f.ph}">${esc(v)}</textarea></div>`;
  if (f.t === "T") return `<div class="fi"><label for="${id}">${f.l}</label><input type="text" id="${id}" data-f="${f.id}" value="${esc(v)}" placeholder="${f.ph}" autocomplete="off"></div>`;
  if (f.t === "N") return `<div class="fi"><label for="${id}">${f.l}</label><span class="fu"><input type="text" inputmode="decimal" id="${id}" data-f="${f.id}" value="${esc(v)}" autocomplete="off">${f.u ? `<span>${f.u}</span>` : ""}</span></div>`;
  if (f.t === "G") return `<div class="fi"><span class="lb" id="${id}">${f.l}</span><div class="pil kecil" role="radiogroup" aria-labelledby="${id}">${[...Array(11).keys()].map(x => `<label><input type="radio" name="${id}" data-f="${f.id}" value="${x}" ${String(v) === String(x) ? "checked" : ""}><span>${x}</span></label>`).join("")}</div></div>`;
  if (f.t === "R") return `<div class="fi"><span class="lb" id="${id}">${f.l}</span><div class="pil" role="radiogroup" aria-labelledby="${id}">${f.o.map(x => `<label><input type="radio" name="${id}" data-f="${f.id}" value="${esc(x)}" ${v === x ? "checked" : ""}><span>${x}</span></label>`).join("")}</div></div>`;
  if (f.t === "C") return `<div class="fi"><span class="lb" id="${id}">${f.l}</span><div class="pil" role="group" aria-labelledby="${id}">${f.o.map(x => `<label><input type="checkbox" data-fc="${f.id}" value="${esc(x)}" ${(v || []).includes(x) ? "checked" : ""}><span>${x}</span></label>`).join("")}</div></div>`;
  return `<fieldset class="ins"><legend>${f.l}</legend>${BUTIR[f.i].map(([n, o], j) => `<div class="insB"><label for="${id}-${j}">${n}</label><select id="${id}-${j}" data-f="${f.id}.${j}"><option value="">Pilih</option>${o.map((x, m) => `<option value="${m}" ${String(w.f[f.id + "." + j]) === String(m) ? "selected" : ""}>${x[0]} · ${x[1]}</option>`).join("")}</select></div>`).join("")}<p class="fk" data-ins="${f.id}">${teksIns(w, f)}</p></fieldset>`;
}
const teksIns = (w, f) => { const s = instr(w, f); return s.t ? `Skor <b>${s.tot}</b>. ${s.t[1]}.` : s.n ? `${s.n} dari ${s.m} butir, skor sementara ${s.tot}.` : "Pilih semua butir untuk melihat skor."; };
const nilaiTeks = (w, f) => { const v = w.f[f.id]; if (f.t === "I") { const s = instr(w, f); return s.n ? `Skor ${s.tot}${s.t ? ", " + s.t[1].toLowerCase() : ` (${s.n} dari ${s.m} butir)`}` : ""; } if (!ada(v)) return ""; return f.t === "C" ? (Array.isArray(v) ? v.join(", ") : "") : f.t === "G" ? v + " dari 10" : f.t === "N" ? v + (f.u ? " " + f.u : "") : v; };

/* ---------- pembanding: jawaban tim dan pembahasan. Dipakai ruang dosen, mode kelas, dan mahasiswa setelah dibuka ---------- */
const tg2 = (t, l) => `<span class="cap c${l}">${t}</span>`;
const daftar = a => a.length ? `<ul class="rp">${a.map(x => `<li>${x}</li>`).join("")}</ul>` : "";
const hampa = `<p class="mute">Tim belum mengisi bagian ini.</p>`;
const NB = { op: "Terima operan", ttv: "Tanda vital dan skor", tg: "Prioritas tindakan", pr: "Prosedur perawatan", ob: "Pemberian obat", ev: "Kejadian tak terduga", dx: "Diagnosis keperawatan", dok: "Implementasi dan CPPT", io: "Balans cairan", sbar: "Operan ke shift berikutnya" };
const TTV = [["rr", 1, "Napas"], ["sp", 2, "Saturasi"], ["sis", 4, "Sistolik"], ["dia", 5, "Diastolik"], ["n", 6, "Nadi"], ["t", 7, "Suhu"], ["ny", 9, "Nyeri"]];
const semuaBlok = w => [...FM(w).bagian.map(b => "a-" + b.id), ...[0, 1, 2].flatMap(s => Object.keys(NB).map(k => `s${s}-${k}`)), "x-renc", "x-ref"];
function blok(w, key) {
  const [p, q] = key.split("-"), k = K(w);
  if (p === "a") {
    const b = FM(w).bagian.find(x => x.id === q); if (!b) return null; const [n, t] = maju(w, b), belum = b.dari.filter(d => !w.tanya.includes(d));
    return { j: b.j, st: [`${n} dari ${t} terisi`, n === t ? 2 : n ? 1 : -1], ki: `<table class="isiT"><tbody>${b.isi.map(f => f.t === "H" ? `<tr><th colspan="2">${f.l}</th></tr>` : f.id ? `<tr><td>${f.l}</td><td>${ada(nilaiTeks(w, f)) ? esc(nilaiTeks(w, f)) : `<span class="mute">Kosong</span>`}</td></tr>` : "").join("")}</tbody></table>`,
      ka: b.dari.length ? b.dari.map(d => { const x = topik(w, d); return `<div class="sb"><p class="small"><b>${SUMBER[x[1]]}.</b> ${x[2]} ${belum.includes(d) ? tg2("Tidak ditanyakan", 0) : ""}</p><p>${esc(ISI[w.kasus].kaji[d])}</p></div>`; }).join("") : `<p>Bagian ini disimpulkan tim dari perjalanan 24 jam. Bandingkan dengan operan shift malam.</p>${daftar(sf(w, 2).op.map(esc))}` };
  }
  if (key === "x-renc") return { j: "Rencana keperawatan", st: [`${Object.keys(w.renc).length} rencana`, Object.keys(w.renc).length ? 3 : -1], ki: w.dx.map(d => { const r = w.renc[d.id] || {}; return `<h3>${esc(d.no)}. ${esc(d.ms)}</h3>${[["t", "Tujuan"], ["o", "Observasi"], ["r", "Terapeutik"], ["e", "Edukasi"], ["k", "Kolaborasi"]].map(([a, n]) => ada(r[a]) ? `<p><b>${n}.</b> ${esc(r[a])}</p>` : "").join("") || `<p class="mute">Belum ada rencana.</p>`}`; }).join("") || hampa, ka: [0, 1, 2].map(s => `<h3>Tindakan kunci shift ${SH[s].n.toLowerCase()}</h3>${daftar(tugas(w, s).filter(t => t[1] !== "t").map(t => `${esc(t[0])}. <span class="mute">${esc(t[2])}</span>`))}`).join("") };
  if (key === "x-ref") return { j: "Refleksi tim", st: [Object.values(w.ref).filter(ada).length + " dari 4 terisi", Object.values(w.ref).some(ada) ? 3 : -1], ki: PERTANYAAN(w).map(([i, t]) => `<p class="small"><b>${t}</b></p><p>${esc(w.ref[i]) || `<span class="mute">Kosong</span>`}</p>`).join(""), ka: `<p>${esc(k.inti)}</p>` };
  const s = +p[1], x = sf(w, s), y = w.sht[s];
  if (q === "op") {
    if (s) return { j: NB.op, st: [ada(y.cek) ? "Terisi" : "Kosong", ada(y.cek) ? 3 : -1], ki: ada(y.cek) ? `<p><b>Yang dicek ulang oleh tim.</b> ${esc(y.cek)}</p>` : hampa, ka: `<p>Data yang seharusnya diterima dari shift ${SH[s - 1].n.toLowerCase()}:</p>${daftar(sf(w, s - 1).op.map(esc))}` };
    const kal = kalimat(k), kn = kal.filter(a => a.kunci).length, dapat = w.tanda.filter(i => kal[i]?.kunci).length, pen = k.klar.filter(a => a[2]).length, kp = w.klar.filter(i => k.klar[i]?.[2]).length;
    return { j: NB.op, st: w.tandaS ? [`${dapat} dari ${kn} data kunci, ${kp} dari ${pen} pertanyaan penting`, dapat === kn && kp === pen ? 2 : dapat >= kn / 2 ? 1 : 0] : ["Belum", -1], ki: w.tanda.length ? `<p class="small"><b>Kalimat yang ditandai</b></p>${daftar(w.tanda.map(i => kal[i] ? `${esc(kal[i].t)} ${kal[i].kunci ? tg2("Kunci", 2) : ""}` : ""))}<p class="small"><b>Pertanyaan yang diajukan</b></p>${daftar(w.klar.map(i => esc(k.klar[i]?.[0])))}` : hampa,
      ka: `<p class="small"><b>Data kunci</b></p>${daftar(kal.map((a, i) => a.kunci ? `${esc(a.t)} ${w.tanda.includes(i) ? "" : tg2("Terlewat", 0)}` : "").filter(Boolean))}<p class="small"><b>Pertanyaan yang menentukan</b></p>${daftar(k.klar.map((a, i) => a[2] ? `${esc(a[0])} <span class="mute">${esc(a[1])}</span> ${w.klar.includes(i) ? "" : tg2("Tidak ditanyakan", 0)}` : "").filter(Boolean))}` };
  }
  if (q === "ttv") {
    const c = cocokTtv(w, s), kep = `<tr><th>Jam</th>${TTV.map(t => `<th class="a">${t[2]}</th>`).join("")}<th class="a">NEWS2</th></tr>`;
    return { j: NB.ttv, st: y.ttv.length ? [`${c.ukur} dari ${x.v.length} waktu, ${k.nyaman ? "skor tidak dipakai" : `${c.skor} skor tepat`}`, c.salah === 0 && c.ukur === x.v.length && (k.nyaman || c.skor === c.ukur) ? 2 : c.ukur ? 1 : 0] : ["Belum", -1],
      ki: y.ttv.length ? `<div class="scroll"><table>${kep}${x.v.map((v, i) => { const r = y.ttv.find(a => a.i === i); return `<tr><td>${v[0]}</td>${r ? TTV.map(([a, b]) => { const beda = v[b] !== null && angka(r[a]) !== v[b]; return `<td class="a ${beda ? "tinggi" : ""}">${esc(r[a]) || "–"}</td>`; }).join("") + `<td class="a ${!k.nyaman && angka(r.sk) !== skorV(v) ? "tinggi" : ""}">${esc(r.sk) || "–"}</td>` : `<td colspan="${TTV.length + 1}" class="mute">Tidak dicatat</td>`}</tr>`; }).join("")}</table></div><p class="small mute">Angka merah berbeda dari monitor atau skor yang tepat.</p>` : hampa,
      ka: `<div class="scroll"><table>${kep}${x.v.map(v => `<tr><td>${v[0]}</td>${TTV.map(([, b]) => `<td class="a">${koma(v[b])}</td>`).join("")}<td class="a">${k.nyaman ? "–" : lencana(skorV(v))}</td></tr>`).join("")}</table></div>${k.nyaman ? "<p>Pada fase menjelang ajal skor peringatan tidak dipakai. Ukurannya adalah kenyamanan.</p>" : daftar(x.v.map(v => `${v[0]}: ${rinciV(v).filter(a => a[1]).map(a => a[0] + " " + a[1]).join(", ") || "semua 0"}`))}` };
  }
  if (q === "tg") {
    const t = tugas(w, s), b = t.filter((a, i) => y.tg[i] === a[1]).length;
    return { j: NB.tg, st: y.tgS ? [`${b} dari ${t.length} tepat`, b === t.length ? 2 : b >= t.length / 2 ? 1 : 0] : ["Belum", -1], ki: Object.keys(y.tg).length ? `${daftar(t.map((a, i) => `${esc(a[0])} ${y.tg[i] ? tg2(KLAS[y.tg[i]] || "–", y.tg[i] === a[1] ? 2 : 0) : tg2("Kosong", -1)}`))}<p><b>Alasan tim.</b> ${esc(y.alasan) || `<span class="mute">Kosong</span>`}</p>` : hampa, ka: daftar(t.map(a => `<b>${KLAS[a[1]]}.</b> ${esc(a[0])}. <span class="mute">${esc(a[2])}</span>`)) };
  }
  if (q === "pr") { const l = x.pr[1], u = x.pr[2], b = y.pr.filter((a, i) => a === u[i]).length; return { j: `Prosedur: ${x.pr[0]}`, st: y.prS ? [`${b} dari ${l.length} langkah pada tempatnya`, b === l.length ? 2 : b > 1 ? 1 : 0] : ["Belum", -1], ki: y.pr.length ? `<ol class="rp">${y.pr.map((a, i) => `<li>${esc(l[a])} ${a === u[i] ? "" : tg2("Tertukar", 0)}</li>`).join("")}</ol>` : hampa, ka: `<ol class="rp">${u.map(a => `<li>${esc(l[a])}</li>`).join("")}</ol>` }; }
  if (q === "ob") {
    const o = obatSh(w, s), dosis = o.flatMap(a => a.jam.map(j => ({ a, j, v: y.mar[a.i + "-" + j], x: y.marA[a.i + "-" + j] }))), th = TAHAN[w.kasus]?.[s] || {}, isi = dosis.filter(d => d.v).length, salah = dosis.filter(d => th[d.a.n] && d.v === "b").length;
    return { j: NB.ob, st: isi || y.prn.length ? [salah ? "Ada obat yang seharusnya ditahan" : `${isi} dari ${dosis.length} dosis tercatat`, salah ? 0 : isi === dosis.length ? 2 : 1] : [dosis.length ? "Belum" : "Tidak ada dosis terjadwal", -1], ki: isi || y.prn.length ? daftar([...dosis.map(d => `${d.j}.00 ${esc(d.a.n)} ${tg2(d.v === "b" ? "Diberikan" : d.v === "t" ? "Ditunda" : "Kosong", d.v ? th[d.a.n] ? d.v === "t" ? 2 : 0 : 3 : -1)} ${ada(d.x) ? `<span class="mute">${esc(d.x)}</span>` : ""}`), ...y.prn.map(r => `${esc(r.j)} ${esc(r.n)}, bila perlu. <span class="mute">${esc(r.a)}</span>`)]) : hampa,
      ka: `${Object.entries(th).map(([n, a]) => `<p class="umpan kurang"><b>${esc(n)} perlu ditahan.</b> ${esc(a)}</p>`).join("")}${daftar(o.map(a => `<b>${esc(a.n)}</b>, ${esc(a.d)}. <span class="mute">${esc(a.k)}${a.jam.length ? ". Pukul " + a.jam.map(j => j + ".00").join(", ") : ". Bila perlu atau berjalan terus"}</span>`))}` };
  }
  if (q === "ev") { const e = x.ev, c = e[4][y.ev]; return { j: e[0], sub: `${e[2]}, pukul ${e[1]}. ${e[3]}`, st: y.evS && c ? [["Kurang aman", "Sebagian tepat", "Tepat"][c[1]], c[1]] : ["Belum", -1], ki: c ? `<p style="font-weight:700">${esc(c[0])}</p><p><b>Alasan tim.</b> ${esc(y.evA) || `<span class="mute">Kosong</span>`}</p>` : hampa, ka: daftar(e[4].slice().sort((a, b) => b[1] - a[1]).map(a => `${tg2(["Kurang aman", "Sebagian", "Tepat"][a[1]], a[1])} <b>${esc(a[0])}</b> <span class="mute">${esc(a[2])}</span>`)) }; }
  if (q === "dx") { const d = w.dx.filter(a => a.sh === s); return { j: NB.dx, st: d.length ? [`${d.length} diagnosis`, 3] : ["Belum", -1], ki: d.length ? d.map(a => `<div class="sb"><p><b>${esc(a.no)}. ${esc(a.ms)}</b>${ada(a.et) ? " berhubungan dengan " + esc(a.et) : ""}</p><p class="small">DS: ${esc(a.ds) || "–"}<br>DO: ${esc(a.do) || "–"}</p></div>`).join("") : hampa, ka: `<p>Prioritas yang disarankan:</p><ol class="rp">${x.dx.map(a => `<li><b>${esc(a[0])}</b>. ${esc(a[1])}</li>`).join("")}</ol>` }; }
  if (q === "dok") { const im = w.impl.filter(a => a.sh === s), c = w.cppt.filter(a => a.sh === s); return { j: NB.dok, st: im.length || c.length ? [`${im.length} implementasi, ${c.length} CPPT`, 3] : ["Belum", -1], ki: (ada(y.ks) || ada(y.ko) ? `<p><b>Kaji ulang.</b> ${esc(y.ks)} ${esc(y.ko)}</p>` : "") + daftar(im.map(a => `<b>${esc(a.jam)}</b> ${esc(a.tin)} <span class="mute">Respons: ${esc(a.res) || "–"}</span>`)) + c.map(a => `<div class="sb"><p class="small"><b>CPPT ${esc(a.jam)}</b></p>${["S", "O", "A", "P"].map(h => `<p><b>${h}.</b> ${esc(a[h]) || "–"}</p>`).join("")}</div>`).join("") || hampa, ka: `<p class="small"><b>Data yang patut tercatat</b></p><p>${esc(x.k)}</p><p>${esc(x.g)}</p><p>${esc(x.f)}</p><p class="small"><b>Instruksi dokter</b></p>${daftar(x.dr.map(esc))}` }; }
  if (q === "io") { const m = jumlah(x.io[0]), l = jumlah(x.io[1]), ok = angka(y.masuk) === m && angka(y.keluar) === l && angka(y.bal) === m - l; return { j: NB.io, st: ada(y.masuk) || ada(y.keluar) ? [ok ? "Tepat" : "Perlu dihitung ulang", ok ? 2 : 0] : ["Belum", -1], ki: ada(y.masuk) || ada(y.keluar) ? `<p>Masuk ${esc(y.masuk) || "–"} mL, keluar ${esc(y.keluar) || "–"} mL, balans <b>${esc(y.bal) || "–"}</b> mL</p>` : hampa, ka: `<p>Masuk ${m} mL (${x.io[0].map(a => a[0] + " " + a[1]).join(", ")}).</p><p>Keluar ${l} mL (${x.io[1].map(a => a[0] + " " + a[1]).join(", ")}).</p><p>Balans <b>${m - l > 0 ? "+" : ""}${m - l} mL</b>. Kehilangan tak terlihat tidak dihitung di sini.</p>` }; }
  if (q === "sbar") { const n = Object.values(y.op).filter(ada).length; return { j: s === 2 ? "Operan akhir" : NB.sbar, st: n ? [`${n} dari 4 unsur`, 3] : ["Belum", -1], ki: n ? ["S", "B", "A", "R"].map(h => `<p><b>${SBAR[h]}.</b> ${esc(y.op[h]) || `<span class="mute">Kosong</span>`}</p>`).join("") : hampa, ka: `<p>Data yang wajib dioper:</p>${daftar(x.op.map(esc))}` }; }
  return null;
}
function cocokTtv(w, s) { const x = sf(w, s).v, y = w.sht[s].ttv; let ukur = 0, salah = 0, skor = 0; x.forEach((v, i) => { const r = y.find(a => a.i === i); if (!r) return; ukur++; TTV.forEach(([a, b]) => { if (v[b] !== null && angka(r[a]) !== v[b]) salah++; }); if (angka(r.sk) === skorV(v)) skor++; }); return { ukur, salah, skor, dari: x.length }; }
const PERTANYAAN = w => [["r1", "Prosedur mana yang paling sulit dilakukan dengan urutan yang benar, dan mengapa?"], ["r2", `Apa titik balik kondisi ${K(w).nama} selama 24 jam, dan data apa yang menandainya?`], ["r3", "Nilai operan antarshift tim Anda. Informasi apa yang hilang, dan apa akibatnya?"], ["r4", "Apa yang ingin ditanyakan kepada dosen di kelas?"]];
/* angka ringkas untuk pemantauan */
function ringkas(w) {
  const [a, b] = majuSemua(w), tm = [0, 1, 2].filter(s => w.sht[s].tgS), t = tm.reduce((x, s) => { const l = tugas(w, s); return [x[0] + l.filter((q, i) => w.sht[s].tg[i] === q[1]).length, x[1] + l.length]; }, [0, 0]), ev = [0, 1, 2].filter(s => w.sht[s].evS), e = ev.reduce((x, s) => x + (sf(w, s).ev[4][w.sht[s].ev]?.[1] || 0), 0), v = [0, 1, 2].map(s => cocokTtv(w, s));
  const u = v.reduce((x, c) => x + c.ukur, 0), sk = v.reduce((x, c) => x + c.skor, 0), dr = v.reduce((x, c) => x + c.dari, 0), P = (x, y) => y ? Math.round(x / y * 100) : null;
  return { kaji: P(a, b), tanya: P(w.tanya.length, FM(w).topik.length), tindakan: P(t[0], t[1]), kejadian: P(e, ev.length * 2), skor: K(w).nyaman ? null : P(sk, u), ukur: P(u, dr), selesai: w.sht.filter(s => s.selesai).length };
}
