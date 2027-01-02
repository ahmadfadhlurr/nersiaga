/* Gambar NERSIAGA. Berkas .webp ada di folder img/, namanya mengikuti dokumen "Prompt visual NERSIAGA".
   Lembar potret dan ikon sudah dipotong satu per satu. Ilustrasi dibuat Pak Afras dengan Google Gemini. */
const WARNA = { dewasa: "#1F6FB2", paliatif: "#7A5BA8", kritis: "#B3374A", igd: "#B9540F" };
const SHIFT_IMG = ["img/shift-pagi.webp", "img/shift-sore.webp", "img/shift-malam.webp"];
const HALAMAN = { refleksi: "img/refleksi.webp", dosen: "img/dosen.webp", kosong: "img/belum-ada-tim.webp", kelas: "img/bahas-di-kelas.webp" };
const gbrKejadian = (jenis, c = "") => foto(`img/kejadian-${jenis.toLowerCase()}.webp`, "", c);
const ikonRuang = (r, c = "ikR") => foto(`img/ikon-${r}.webp`, "", c), aksen = n => foto(`img/aksen-${n}.webp`, "", "aksen");
const foto = (src, alt = "", c = "") => `<img src="${src}" alt="${alt}" class="${c}" decoding="async">`;
const fotoRuang = (r, c = "") => foto(`img/ruang-${r}.webp`, `Ruang ${NAMA_RUANG[r].toLowerCase()}`, c);

/* potret pasien: urutan 1-4 pada tiap ruang sama dengan urutan lembar gambarnya. */
const HURUF = { d: "dewasa", p: "paliatif", k: "kritis", g: "igd" };
const potret = (id, c = "") => foto(`img/pasien-${HURUF[id[0]]}-${id[1] - 1}.webp`, "", c);
const rawat = (i, c = "") => foto(`img/tim-${i}.webp`, "", c), keluarga = (i, c = "") => foto(`img/keluarga-${i}.webp`, "", c);

/* wajah pendamping tiap pasien: 0 perempuan berhijab, 1 laki-laki paruh baya, 2 laki-laki muda, 3 perempuan lanjut usia,
   4 anak perempuan Tn. B (dewasa), 5 istri Tn. D, 6 istri Tn. J, 7 istri Tn. X, 8 anak pertama Tn. B (paliatif), 9 istrinya, 10 suami Ny. N, 11 anak Ny. N.
   Larik berarti pendampingnya berganti tiap shift. null: tidak ada keluarga, petugas pendaftaran diwakili ikon papan catatan. */
const KELUARGA = { d1: 0, d2: 1, d3: 0, d4: 4, p1: 1, p2: [2, 2, 3], p3: [8, 8, 9], p4: [3, 6, 6], k1: 0, k2: 2, k3: [1, 0, 1], k4: 5, g1: 5, g2: [10, 11, 10], g3: [2, 1, 0], g4: [null, 7, 7] };

/* tanda pengenal web: lampu bel kuning di atas pintu yang terbuka */
const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="6" r="4.200" fill="#D9A21B"/><path d="M8 38V12.500h24V38h-3.200V15.700H11.200V38z" fill="#1F4E5F"/><path d="M17 20l10.300-2.700V38L17 35z" fill="#1F4E5F"/><circle cx="19.300" cy="28" r="1.100" fill="#F7F3EA"/></svg>`;
const gbrLangkah = ["1-operan", "2-kaji", "3-tindakan", "4-kejadian", "5-operkan"].map(n => c => foto(`img/langkah-${n}.webp`, "", c));

/* ikon tindakan berwarna: tombol besar, judul EMR, dan judul prosedur */
const ikonT = (n, c = "ikT") => foto(`img/tindakan-${n}.webp`, "", c);
const IKON_EMR = { dok: "balutan", op: "telepon", tg: "jam", pr: "balutan", ev: "tensi", ring: "ranjang", obs: "tensi", lab: "tabung", obat: "pil", cair: "infus", kaj: "papan", dx: "buku", renc: "jam", impl: "balutan", cppt: "tim", sbar: "telepon" };
const IKON_PR = [[/napas|sesak|dada|intubasi|lendir/i, "oksigen"], [/kateterisasi|pemantauan p|ekg/i, "tensi"], [/infus|transfusi|vena|balans|vasopresor/i, "infus"], [/luka|tusukan/i, "balutan"], [/obat|opioid|insulin/i, "pil"], [/wawancara|percakapan|pendampingan/i, "tim"], [/transfer|mobilisasi|memiringkan|jenazah/i, "ranjang"], [/cepat/i, "jam"]];
const ikonPr = t => ikonT((IKON_PR.find(([p]) => p.test(t)) || [0, "papan"])[1]);

/* ikon garis 24 px, tebal seragam, warna mengikuti teks */
const GARIS = {
  silang: `<path d="M6 6l12 12M18 6L6 18"/>`,
  rumah: `<path d="M3 11.500L12 4l9 7.500M5.500 9.800V20h13V9.800M10 20v-5.500h4V20M16 7.200V4h2.200v5"/>`, denah: `<path d="M12.500 7H4v13h16v-5.500M4 13h4.500M10.500 20v-4h4"/><path d="M18 2.800a3.300 3.300 0 0 1 3.300 3.300c0 2.500-3.300 5.600-3.300 5.600s-3.300-3.100-3.300-5.600A3.300 3.300 0 0 1 18 2.800z"/><path d="M18 6v.100"/>`, pasien: `<rect x="3.500" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16q.6-2.500 3-2.500t3 2.500M14.500 10h3.500M14.500 14h3.500"/>`,
  shift: `<path d="M20.500 12a8.500 8.500 0 1 1-2.700-6.200"/><path d="M18.500 2.600v3.600h-3.600M12 7.500V12l3 2"/>`, emr: `<path d="M3.500 8.500h6l2 2h9V20h-17z"/><path d="M6.500 8.500v-5h7.500l3.500 3.500v3.500M12 12.700v5M9.500 15.200h5"/>`, refleksi: `<path d="M12 4c5 0 8.500 3 8.500 6.900s-3.500 6.900-8.500 6.900q-1.500 0-2.800-.4L5 20l.9-3.900q-2.400-2-2.400-5.200C3.500 7 7 4 12 4z"/><path d="M9.700 13.300c-.6-3.500 1.800-5.300 5.600-5.300.2 3.700-1.800 6.200-5.600 5.300zM8.500 14.500l3.700-3.700"/>`, dosen: `<path d="M3.500 5.500h17M5 5.500v10.500h14V5.500M12 3v2.500M12 16v3"/><circle cx="12" cy="20" r="1"/>`,
  masuk: `<path d="M13 4h6v16h-6M4 12h10M10.500 8.500L14 12l-3.500 3.500"/>`, keluar: `<path d="M11 4H5v16h6M20 12H10M16.500 8.500L20 12l-3.500 3.500"/>`, mata: `<path d="M2.500 12Q7 5.500 12 5.500T21.500 12Q17 18.500 12 18.500T2.500 12z"/><circle cx="12" cy="12" r="2.800"/>`, tim: `<circle cx="9" cy="8.500" r="3"/><path d="M3.500 19q.5-5.500 5.500-5.500t5.500 5.500M15 5.800a3 3 0 0 1 0 5.400M17 14q3 .8 3.500 5"/>`,
  banding: `<path d="M5 20V10M10 20V5M15 20v-7M20 20V8"/>`, atur: `<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>`, cari: `<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>`, panah: `<path d="M5 12h14M13 6l6 6-6 6"/>`, cek: `<path d="M5 12.500l4.500 4.500L19 7.500"/>`, kunci: `<rect x="5.500" y="10.500" width="13" height="9.500" rx="2"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>`, bel: `<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10.500 20.500h3"/>`
};
const ig = (n, c = "") => `<svg class="ig ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round">${GARIS[n]}</svg>`;
