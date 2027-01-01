/* Daftar pasien rekaan untuk halaman umum. Isi kasus dan pembahasannya dikirim server setelah masuk. */
const NAMA_RUANG = {"dewasa":"Dewasa","paliatif":"Paliatif","kritis":"Kritis","igd":"Gawat Darurat"};
const KASUS = [
 { "id": "d1", "ruang": "dewasa", "nama": "Tn. R", "umur": 58, "jk": "L", "bed": "301", "dx": "Pneumonia komunitas, diabetes tipe 2", "hari": "Hari rawat ke-2" },
 { "id": "d2", "ruang": "dewasa", "nama": "Ny. S", "umur": 46, "jk": "P", "bed": "302", "dx": "Hari pertama pascalaparotomi, perforasi apendiks", "hari": "Hari rawat ke-2" },
 { "id": "d3", "ruang": "dewasa", "nama": "Nn. A", "umur": 22, "jk": "P", "bed": "303", "dx": "Demam berdarah dengue", "hari": "Hari rawat ke-3, hari demam ke-4" },
 { "id": "d4", "ruang": "dewasa", "nama": "Tn. B", "umur": 67, "jk": "L", "bed": "304", "dx": "Gagal jantung, fibrilasi atrium", "hari": "Hari rawat ke-5" },
 { "id": "p1", "ruang": "paliatif", "nama": "Ny. M", "umur": 52, "jk": "P", "bed": "P1", "dx": "Kanker payudara, metastasis tulang belakang", "hari": "Hari rawat ke-3" },
 { "id": "p2", "ruang": "paliatif", "nama": "Tn. H", "umur": 63, "jk": "L", "bed": "P2", "dx": "Kanker hati stadium lanjut", "hari": "Hari rawat ke-4" },
 { "id": "p3", "ruang": "paliatif", "nama": "Tn. B", "umur": 69, "jk": "L", "bed": "P3", "dx": "Gagal jantung stadium akhir", "hari": "Hari rawat ke-2" },
 { "id": "p4", "ruang": "paliatif", "nama": "Tn. J", "umur": 45, "jk": "L", "bed": "P4", "dx": "Kanker nasofaring, fase menjelang ajal", "hari": "Hari rawat ke-9" },
 { "id": "k1", "ruang": "kritis", "nama": "Tn. R", "umur": 58, "jk": "L", "bed": "ICU 1", "dx": "Syok sepsis akibat pneumonia", "hari": "Jam ke-6 di ICU" },
 { "id": "k2", "ruang": "kritis", "nama": "Ny. T", "umur": 55, "jk": "P", "bed": "ICU 2", "dx": "Gagal napas, ventilator hari ke-3", "hari": "Hari ke-3 di ICU" },
 { "id": "k3", "ruang": "kritis", "nama": "Tn. F", "umur": 24, "jk": "L", "bed": "ICU 3", "dx": "Cedera kepala berat, pascaevakuasi hematoma", "hari": "Hari ke-1 di ICU" },
 { "id": "k4", "ruang": "kritis", "nama": "Tn. D", "umur": 54, "jk": "L", "bed": "ICU 4", "dx": "Pascaintervensi koroner, infark miokard", "hari": "Jam ke-20 di ICU" },
 { "id": "g1", "ruang": "igd", "nama": "Tn. D", "umur": 54, "jk": "L", "bed": "Triase", "dx": "Nyeri dada, belum terdiagnosis", "hari": "Baru tiba 07.02" },
 { "id": "g2", "ruang": "igd", "nama": "Ny. N", "umur": 68, "jk": "P", "bed": "Resusitasi 1", "dx": "Dugaan stroke", "hari": "Baru tiba 07.10" },
 { "id": "g3", "ruang": "igd", "nama": "Tn. F", "umur": 24, "jk": "L", "bed": "Resusitasi 2", "dx": "Cedera multipel, kecelakaan motor", "hari": "Baru tiba 07.20" },
 { "id": "g4", "ruang": "igd", "nama": "Tn. X", "umur": 40, "jk": "L", "bed": "Resusitasi 3", "dx": "Penurunan kesadaran, tanpa identitas", "hari": "Baru tiba 07.30" }
];
const ADMIN = {"d1":{"hr":2},"d2":{"hr":2},"d3":{"hr":3},"d4":{"hr":5},"p1":{"hr":3},"p2":{"hr":4},"p3":{"hr":2},"p4":{"hr":9},"k1":{"hr":3,"icu":1},"k2":{"hr":3,"icu":3},"k3":{"hr":2,"icu":2},"k4":{"hr":2,"icu":2},"g1":{},"g2":{},"g3":{},"g4":{}}, ISI = {}, TAHAN = {};
const kasusId = id => KASUS.find(k => k.id === id);
