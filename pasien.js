/* NERSIAGA: pasien dan EMR untuk dosen, hanya dibaca. #pasien-d1 = data kasus dan pembahasannya; #pasien-A-1-d1 = EMR yang diisi kelompok itu. */
let SEMUA = ""; /* id kasus bila yang dibuka data kasus, kosong bila EMR kelompok */
function lihat(a) {
  SEMUA = ""; if (!DOSEN || !DS.siap) return null; const w = AKTIF.includes(a) ? Object.assign(kerjaBaru("", "", a, ["", "", "", "", "", ""]), { sh: 3 }) : cariTim(a); if (!w) return null;
  if (AKTIF.includes(a)) { SEMUA = a; w.tanya = FM(w).topik.map(t => t[0]); w.tanda = kalimat(K(w)).map((_, i) => i); w.klar = K(w).klar.map((_, i) => i); }
  if (U().psn !== a) Object.assign(U(), { psn: a, em: "ring", ms: 0, vt: 0, src: "P", mode: "form" }); if (!menuEmr(w).some(([, l]) => l.some(x => x[0] === U().em))) U().em = "ring"; return w;
}
const ALUR = [["op", "Terima operan"], ["tg", "Prioritas tindakan"], ["pr", "Prosedur perawatan"], ["ev", "Kejadian tak terduga"]];
/* bagian EMR dan blok pembahasan yang sesuai */
const kunciP = (w, e) => FM(w).bagian.some(b => b.id === e) ? "a-" + e : e === "renc" ? "x-renc" : { obs: "ttv", obat: "ob", cair: "io", dx: "dx", dok: "dok", impl: "dok", cppt: "dok", sbar: "sbar", op: "op", tg: "tg", pr: "pr", ev: "ev" }[e] ? `s${shE(w)}-${{ obs: "ttv", obat: "ob", cair: "io", impl: "dok", cppt: "dok" }[e] || e}` : "";
const tabelDok = k => `<h3>Tim dokter</h3><div class="scroll"><table><thead><tr><th>Peran</th><th>Nama</th><th>Untuk</th><th>Sejak</th></tr></thead><tbody><tr><td>DPJP</td><td><b>${ADMIN[k.id].dpjp[0]}</b></td><td>${ADMIN[k.id].dpjp[1]}</td><td>Awal</td></tr>${konS(k.id, 2).map(q => `<tr><td>Konsulen</td><td><b>${q[0]}</b></td><td>${q[1]}</td><td>${q[2] ? "Shift " + SH[q[2]].n.toLowerCase() : "Awal"}</td></tr>`).join("")}</tbody></table></div>`;
const operanAwal = k => `<h3>Operan awal dari ${esc(k.dari.toLowerCase())}</h3>${["S", "B", "A", "R"].map(h => `<p><b>${SBAR[h]}.</b> ${k.operan[h].map(t => esc(t.replace(/^\*/, ""))).join(" ")}</p>`).join("")}`;
/* data kasus: yang tampil adalah data dan pembahasannya, bukan lembar kosong */
function isiKasus(w, e) {
  const k = K(w), s = shE(w), x = sf(w, s), b = FM(w).bagian.find(q => q.id === e), ka = () => blok(w, kunciP(w, e)).ka, jd = (j, tab = 1) => `<div class="kpE"><h2>${j}</h2>${tab ? tabSh(w) : ""}</div>`;
  if (e === "ring") { const l = semuaTim().filter(q => q.kasus === k.id); return `<h2>Ringkasan</h2><p><b>Diagnosis medis.</b> ${k.dx}</p>${operanAwal(k)}${tabelDok(k)}<h3>Inti pembelajaran</h3><p>${esc(k.inti)}</p><h3>EMR yang diisi kelompok</h3>${l.length ? `<div class="row">${l.map(q => link("pasien-" + q.id, `Kelas ${esc(q.kelas)}, kelompok ${esc(q.no)}`, "gar")).join("")}</div>` : `<p class="mute">Belum ada kelompok yang merawat pasien ini. EMR kelompok muncul di sini setelah mahasiswanya masuk.</p>`}`; }
  if (b) return `${jd(b.j, 0)}<h3>Data dan pembahasan</h3>${ka()}<details class="frm"><summary>Lihat formulir yang diisi mahasiswa</summary><div class="fm">${b.isi.map(f => isian(w, f)).join("")}</div></details>`;
  if (e === "obs") return `${jd("Observasi")}${k.nyaman ? `<p class="umpan">Pasien ini dalam rencana kenyamanan. Skor NEWS2 tidak dipakai.</p>` : ""}<div class="layar layarD">${pilihJam(w, s)}</div><h3>Semua pengukuran shift ini</h3>${ka()}${TABEL2}`;
  if (e === "lab") return `${jd("Hasil penunjang")}<div class="scroll"><table class="labT"><thead><tr><th>Waktu</th><th>Pemeriksaan</th><th class="a">Hasil</th><th>Rujukan</th></tr></thead><tbody>${labS(w, s).map(([t, l]) => `<tr><td class="small">${t}</td><td>${l[0]}</td><td class="a ${l[4] === "H" ? "tinggi" : l[4] === "L" ? "rendah" : ""}">${koma(l[1])} ${l[2]}</td><td class="small">${l[3]}</td></tr>`).join("")}</tbody></table></div>`;
  if (e === "kaj") return `${jd("Kaji ulang per shift")}${[["Keluhan", x.k], ["Keluarga", x.g], ["Temuan", x.f]].map(([a, t]) => `<div class="sb"><p class="small"><b>${a}</b></p><p>${esc(t)}</p></div>`).join("")}`;
  if (e === "renc") return `${jd("Rencana keperawatan", 0)}${ka()}`;
  if (e === "sbar") return `${jd("Operan SBAR")}${s ? "" : operanAwal(k)}<h3>Operan akhir shift ${SH[s].n.toLowerCase()}</h3>${ka()}`;
  const c = blok(w, kunciP(w, e)); return `${jd({ obat: "Obat", cair: "Balans cairan", dx: "Diagnosis keperawatan", dok: "Implementasi dan CPPT", tg: "Prioritas tindakan", op: "Terima operan" }[e] || esc(c.j))}${c.sub ? `<p class="mute">${esc(c.sub)}</p>` : ""}${c.ka}`;
}
function isiTim(w, e) {
  const q = kunciP(w, e); if (ALUR.some(a => a[0] === e)) return `<div class="kpE"><h2>${ALUR.find(a => a[0] === e)[1]}</h2>${tabSh(w)}</div>${blokH(w, q, 0)}`;
  const tab = ["dx", "impl", "cppt", "sbar"].includes(e) ? `<p class="small mute">Pembahasan shift:</p>${tabSh(w)}` : ""; return isiEmr(w, e) + (q ? `<details class="frm"><summary>Bandingkan dengan pembahasan</summary>${tab}${blok(w, q).ka}</details>` : "");
}
function pasien(a) {
  if (!DOSEN) return tolak(); if (!DS.siap) return memuat(); const w = W(); if (!w) return `<div class="wrap stack kepala" style="justify-items:start"><h1>Pasien tidak ditemukan</h1>${link("kasus", "Lihat semua pasien")}</div>`;
  const k = K(w), e = U().em, l = semuaTim().filter(q => q.kasus === k.id).sort((x, y) => x.id.localeCompare(y.id));
  const pil = l.length ? `<div class="psP"><label for="psP">Tampilkan</label><select id="psP" data-ps><option value="${k.id}" ${SEMUA ? "selected" : ""}>Data kasus dan pembahasan</option>${l.map(q => `<option value="${q.id}" ${q.id === w.id && !SEMUA ? "selected" : ""}>EMR kelas ${esc(q.kelas)}, kelompok ${esc(q.no)}</option>`).join("")}</select></div>` : "";
  return `<div class="wrap stack kepala" style="gap:16px;--w:${M_RUANG(k)}"><div class="emrT"><b>${SEMUA ? namaP(k) : `EMR ${esc(k.nama)}`}</b><span>${hariR(k.id)}</span><span>${k.dx}</span><span class="sp"></span>${SEMUA ? link("dosen-isi-" + k.id, "Perbaiki isi kasus", "bel") : link("periksa-" + w.id, "Hasil kelompok", "bel")}<span class="dok">${SEMUA ? "Data kasus dan pembahasan, khusus dosen." : `Diisi kelas ${esc(w.kelas)}, kelompok ${esc(w.no)}. ${w.sh > 2 ? "Tiga shift selesai." : `Shift ${SH[w.sh].n.toLowerCase()} berjalan.`} Dosen hanya membaca.`} <b>DPJP</b> ${ADMIN[k.id].dpjp[0]}</span></div>${pil}
  <div class="ganti" role="group" aria-label="Tampilan"><button class="blk1" data-a="balik" aria-label="Kembali ke tampilan sebelumnya">${ig("panah")}</button>${[["form", SEMUA ? "Kasus" : "Formulir"], ["data", "Data pasien"]].map(([q, n]) => `<button data-a="mode" data-k="${q}" aria-pressed="${U().mode === q}">${n}</button>`).join("")}</div>${tubuhEmr(w, e, SEMUA ? isiKasus(w, e) : isiTim(w, e))}</div>`;
}
