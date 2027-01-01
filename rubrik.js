/* NERSIAGA: rubrik penilaian. Empat rubrik berbobot sama, tiap kriteria bernilai 1 sampai 4. Disetujui dosen 1 Januari 2027. */
const TINGKAT = ["Mulai", "Berkembang", "Cakap", "Unggul"];
const RUBRIK = [
  ["o", "Operan", "Dinilai dari empat kolom SBAR pada akhir tiap shift.", [
    ["Situasi", "Masalah utama tidak disebut", "Masalah disebut tanpa data", "Identitas, masalah, dan data terakhir disebut", "Ditambah perubahan selama shift dan tingkat urgensinya"],
    ["Latar belakang", "Kosong atau tidak relevan", "Hanya diagnosis medis", "Riwayat, alergi, dan terapi yang relevan", "Hanya fakta yang memengaruhi shift berikutnya"],
    ["Penilaian", "Data tanpa kesimpulan", "Kesimpulan tidak didukung data", "Masalah utama didukung data", "Ditambah arah perubahan dan risiko berikutnya"],
    ["Rekomendasi", "Tidak ada", "Umum, misalnya “lanjutkan intervensi”", "Tindakan dan waktunya jelas", "Ditambah batas kondisi yang harus dilaporkan"]]],
  ["p", "Penentuan prioritas", "Kriteria pertama dihitung web dari pilihan kelompok.", [
    ["Ketepatan prioritas", "Di bawah 50%", "50–69%", "70–84%", "85% atau lebih"],
    ["Alasan klinis", "Kosong atau tanpa data", "Menyebut satu data", "Menghubungkan beberapa data dengan masalah", "Menjelaskan akibat bila tindakan ditunda"],
    ["Keputusan pada kejadian", "Kurang aman", "Sebagian tepat", "Tepat, alasannya singkat", "Tepat, alasannya menimbang pilihan lain"],
    ["Penyesuaian rencana", "Rencana tidak berubah", "Berubah tanpa alasan", "Berubah sesuai data baru", "Mengantisipasi perburukan berikutnya"]]],
  ["d", "Dokumentasi", "Dinilai dari EMR yang diisi kelompok.", [
    ["Pengkajian", "Banyak bagian kosong", "Terisi, data penting terlewat", "Lengkap dan sesuai sumber data", "Lengkap, data yang bertentangan ditelusuri"],
    ["Diagnosis keperawatan", "Tidak sesuai data", "Masalah sesuai, penyebab belum tepat", "Masalah, penyebab, dan data selaras", "Ditambah urutan prioritas yang beralasan"],
    ["Rencana", "Tujuan tidak terukur", "Tujuan terukur, tindakan umum", "Tujuan dan tindakan sesuai diagnosis", "Disesuaikan dengan kondisi dan pilihan pasien"],
    ["Implementasi dan obat", "Tindakan tidak tercatat", "Tercatat tanpa respons pasien", "Jam, tindakan, dan respons tercatat", "Ditambah alasan saat obat ditunda"],
    ["Evaluasi pada CPPT", "Tidak ada", "Menyalin data tanpa analisis", "Menyatakan masalah teratasi atau belum", "Menilai tujuan dan mengubah rencana"]]],
  ["r", "Refleksi", "Setiap baris menilai satu pertanyaan refleksi. Pertanyaan untuk dosen tidak diberi skor.", [
    ["Prosedur tersulit", "Hanya menyebut prosedur", "Menceritakan kesulitannya", "Menjelaskan penyebab kesulitan", "Ditambah cara memperbaikinya"],
    ["Titik balik pasien", "Tidak ditemukan", "Waktu disebut tanpa data", "Waktu dan data penanda disebut", "Ditambah tanda awal yang terlewat"],
    ["Mutu operan tim", "Hanya “sudah baik”", "Menyebut kekurangan", "Menghubungkan informasi yang hilang dengan akibatnya", "Mengubah cara pandang dan membuat kesepakatan baru"]]]];
const koma1 = n => n.toFixed(1).replace(".", ","), saranP = r => r.tindakan === null ? 0 : r.tindakan >= 85 ? 4 : r.tindakan >= 70 ? 3 : r.tindakan >= 50 ? 2 : 1;
function hitungRubrik(skor) {
  const per = RUBRIK.map(([a, , , kr]) => { const v = kr.map((_, i) => skor[a + (i + 1)]).filter(Boolean); return { n: v.length, dari: kr.length, rata: v.length ? v.reduce((x, y) => x + y, 0) / v.length : null }; }), lengkap = per.every(x => x.n === x.dari);
  return { per, lengkap, terisi: per.reduce((a, x) => a + x.n, 0), dari: per.reduce((a, x) => a + x.dari, 0), total: lengkap ? per.reduce((a, x) => a + x.rata, 0) / per.length : null };
}
/* disimpan di sini sampai server menerima, agar muat ulang otomatis tidak menimpa penilaian yang sedang dikerjakan */
let rubT = 0; const rubD = {};
const rubKini = id => rubD[id] || (rubD[id] = { skor: {}, catatan: "", tampil: false, ...structuredClone(DS.rubrik[id] || {}) });
function simpanRubrik(id, pesan) { clearTimeout(rubT); setStatus("Menyimpan…"); const d = rubKini(id); rubT = setTimeout(async () => { const kirim = JSON.stringify(d); try { await api("dsRubrik", { id, skor: d.skor, catatan: d.catatan, tampil: d.tampil }); DS.rubrik[id] = JSON.parse(kirim); if (JSON.stringify(rubD[id]) === kirim) delete rubD[id]; setStatus("Penilaian tersimpan"); if (pesan) toast(pesan); } catch (e) { if (!keluarBila(e)) { setStatus("Penilaian belum terkirim"); toast(e.message); } } }, pesan ? 50 : 900); }
function halRubrik(w, r) {
  const d = rubD[w.id] || { skor: {}, catatan: "", tampil: false, ...DS.rubrik[w.id] }, h = hitungRubrik(d.skor), s = saranP(r);
  return `<div class="rubA"><section class="kd"><h2>Hasil sementara</h2><p class="rubN">${h.total ? `<b>${koma1(h.total)}</b> dari 4` : `<b>${h.terisi}</b> dari ${h.dari} kriteria dinilai`}</p><ul class="rubR">${RUBRIK.map(([, n], i) => `<li><span>${n}</span><b>${h.per[i].rata === null ? "–" : koma1(h.per[i].rata)}</b></li>`).join("")}</ul><p class="small mute">Keempat rubrik berbobot sama. Rata-rata akhir muncul setelah semua kriteria dinilai. Hasil ini untuk latihan.</p>
  <label class="ceklis"><input type="checkbox" data-rubt="${w.id}" ${d.tampil ? "checked" : ""}><span>Tampilkan kepada kelompok</span></label><p class="small mute">Kelompok melihatnya di halaman Refleksi setelah pembahasan kelasnya dibuka${DS.atur.buka[w.kelas] ? "" : ". Saat ini masih tertutup"}.</p><p class="small mute statusS" role="status">${statusTeks}</p></section></div>
  ${RUBRIK.map(([a, n, ket, kr], i) => `<section class="kd"><div class="row"><h2 class="sp">${n}</h2><span class="cap">${h.per[i].n} dari ${h.per[i].dari}</span></div><p class="small mute">${ket}</p>${kr.map(([nm, ...t], j) => { const k = a + (j + 1); return `<div class="rubK" role="group" aria-label="${nm}"><h3>${nm}</h3>${k === "p1" && s ? `<p class="small mute">Hitungan web ${r.tindakan}%, setara ${s} ${TINGKAT[s - 1]}.</p>` : ""}<div>${t.map((x, q) => `<button data-a="rub" data-i="${w.id}" data-k="${k}" data-n="${q + 1}" aria-pressed="${d.skor[k] === q + 1}"><b>${q + 1} ${TINGKAT[q]}</b><span>${x}</span></button>`).join("")}</div></div>`; }).join("")}</section>`).join("")}
  <section class="kd"><div class="fi"><label for="rubC">Catatan untuk kelompok</label><textarea id="rubC" data-rub-c="${w.id}" maxlength="3000">${esc(d.catatan)}</textarea></div></section>`;
}
const AKSI_RUBRIK = { rub: d => { const x = rubKini(d.i), n = +d.n; if (x.skor[d.k] === n) delete x.skor[d.k]; else x.skor[d.k] = n; simpanRubrik(d.i); } };
function rubrikMhs() {
  const r = S.sink?.rubrik; if (!r) return ""; const h = hitungRubrik(r.skor);
  return `<section class="stack"><h2>Penilaian dosen</h2><p class="mute">Skala 1 sampai 4. Hasil ini untuk latihan dan belum menjadi nilai resmi.</p><div class="kotak stack">${h.total ? `<p class="rubN"><b>${koma1(h.total)}</b> dari 4</p>` : ""}${RUBRIK.map(([a, n, , kr], i) => h.per[i].n ? `<div><div class="row"><h3 class="sp">${n}</h3><b>${koma1(h.per[i].rata)}</b></div><ul class="rubM">${kr.map(([nm, ...t], j) => { const v = r.skor[a + (j + 1)]; return v ? `<li><b>${nm}: ${v} ${TINGKAT[v - 1]}</b><br>${t[v - 1]}${v < 4 ? `<br><span class="small mute">Tingkat berikutnya: ${t[v].charAt(0).toLowerCase() + t[v].slice(1)}</span>` : ""}</li>` : ""; }).join("")}</ul></div>` : "").join("")}${ada(r.catatan) ? `<p class="umpan"><b>Catatan dosen.</b> ${esc(r.catatan)}</p>` : ""}</div></section>`;
}
