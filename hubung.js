/* NERSIAGA: hubungan dengan server. Login Google, isian bersama, dan data Ruang dosen.
   Isian selalu masuk ke peramban dulu, lalu dikirim di belakang layar. Yang dikirim hanya jalur yang berubah, sehingga rekan satu kelompok tidak saling menimpa. */
const tidur = ms => new Promise(r => setTimeout(r, ms)), acakMs = ms => ms * (.8 + Math.random() * .4);
async function api(aksi, data = {}, ulang = 2) {
  for (let i = 0; ; i++) {
    let j; const k = new AbortController(), t = setTimeout(() => k.abort(), 45000);
    try { const r = await fetch(SERVER, { method: "POST", body: JSON.stringify({ aksi, sesi: S.sesi, data }), signal: k.signal }); j = await r.json(); } catch (e) { j = { error: "Server tidak terjangkau. Periksa internet.", kode: "jaringan" }; } finally { clearTimeout(t); }
    if (!j.error) return j.hasil; const e = Object.assign(new Error(j.error), { kode: j.kode });
    if (!["jaringan", "sibuk", "server"].includes(j.kode) || i >= ulang) throw e; await tidur(acakMs(1200 * 2 ** i));
  }
}

/* ---------- kasus dari server ---------- */
function pasangKasus(o) {
  const i = KASUS.findIndex(k => k.id === o.k.id); KASUS[i] = o.k; ISI[o.k.id] = o.i; ADMIN[o.k.id] = o.a; TAHAN[o.k.id] = Object.fromEntries((o.t || []).map((l, s) => [s, Object.fromEntries(l)]));
}
const pasangJawab = (id, j) => { const k = kasusId(id); Object.entries(j || {}).forEach(([i, t]) => { if (k?.klar?.[i]) k.klar[i][1] = t; }); };

/* ---------- lembar kerja menjadi daftar jalur, dan sebaliknya ---------- */
const DAFTAR = { dx: 1, impl: 1, cppt: 1, log: 1 };
function datar(w) {
  const o = {}, p = (j, v) => { if (v !== undefined && v !== null && v !== "" && v !== 0 && !(Array.isArray(v) && !v.length)) o[j] = v; };
  Object.entries(w.f).forEach(([k, v]) => p("f/" + k, v)); ["tanya", "tanda", "klar"].forEach(n => w[n].forEach(k => p(`${n}/${k}`, 1))); p("tandaS", w.tandaS ? 1 : 0); Object.entries(w.ref).forEach(([k, v]) => p("ref/" + k, v)); Object.entries(w.amat).forEach(([k, v]) => p("amat/" + k, v));
  w.sht.forEach((y, s) => { const a = `sht/${s}/`; ["tg", "mar", "marA", "op"].forEach(n => Object.entries(y[n]).forEach(([k, v]) => p(a + n + "/" + k, v))); ["tgS", "prS", "evS", "alasan", "evA", "pr", "masuk", "keluar", "bal", "ks", "ko", "cek"].forEach(k => p(a + k, y[k])); if (y.ev >= 0) o[a + "ev"] = y.ev; y.ttv.forEach(r => { const { i, ...x } = r; o[a + "ttv/" + i] = x; }); y.prn.forEach(({ id, ...x }) => { o[a + "prn/" + id] = x; }); });
  ["dx", "impl", "cppt", "log"].forEach(n => w[n].forEach(({ id, no, ...x }) => { o[n + "/" + id] = x; })); Object.entries(w.renc).forEach(([d, r]) => Object.entries(r).forEach(([k, v]) => p(`renc/${d}/${k}`, v))); return o;
}
function susun(dasar, st) {
  const w = kerjaBaru(st.kelas, st.no, st.kasus, st.ang); Object.assign(w, { sh: st.sh, kirim: st.kirim, observer: st.observer, mulai: st.mulai, ubah: 0 });
  Object.entries(dasar).forEach(([j, v]) => { const l = j.split("/"), [a, b, c, d] = l;
    if (a === "sht") { const y = w.sht[b]; if (c === "ttv") y.ttv.push({ ...v, i: +d }); else if (c === "prn") y.prn.push({ ...v, id: d }); else if (d !== undefined) y[c][d] = v; else y[c] = v; }
    else if (DAFTAR[a]) w[a].push({ ...v, id: b }); else if (a === "tandaS") w.tandaS = v; else if (a === "renc") (w.renc[b] ||= {})[c] = v; else if (a === "tanya") w.tanya.push(b); else if (a === "tanda" || a === "klar") w[a].push(+b); else w[a][l.slice(1).join("/")] = v; });
  const t = (x, y) => (x.t || 0) - (y.t || 0) || (x.id < y.id ? -1 : 1); Object.keys(DAFTAR).forEach(n => w[n].sort(t)); w.sht.forEach(y => { y.prn.sort(t); y.ttv.sort((x, z) => x.i - z.i); }); w.dx.forEach((d, i) => { d.no = i + 1; }); w.ubah = w.log.at(-1)?.t || w.mulai; return w;
}
const sama = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* "selesai" ditulis server saat serah terima, jadi tidak pernah dikirim dari sini */
function beda(kini, dasar) { const o = {}; Object.entries(kini).forEach(([j, v]) => { if (!sama(v, dasar[j])) o[j] = v; }); Object.keys(dasar).forEach(j => { if (!(j in kini) && !j.endsWith("/selesai")) o[j] = null; }); return o; }
const pakai = (dasar, isi) => { Object.entries(isi).forEach(([j, v]) => { if (v === null) delete dasar[j]; else dasar[j] = v; }); return dasar; };

/* ---------- mahasiswa: kirim dan terima ---------- */
let sibukS = 0, lagiS = 0, jedaS = 0, gagalS = 0, tersambung = false;
const mhs = () => !!S.sesi && !!S.akun && S.akun.p !== "d", kotor = () => { const w = W(), z = S.sink; return w && z && z.id === w.id ? beda(datar(w), z.dasar) : {}; };
const jadwal = ms => { clearTimeout(jedaS); jedaS = setTimeout(DOSEN ? tarikDosen : sinkron, acakMs(ms)); }, segeraKirim = (ms = 1800) => { if (mhs() && !gagalS) jadwal(ms); };
function sepotong(o) { const x = {}; let n = 0, c = 0; for (const [j, v] of Object.entries(o)) { c += j.length + JSON.stringify(v).length; if (n++ >= 300 || (c > 40000 && n > 1)) break; x[j] = v; } return x; }
async function sinkron() {
  if (!mhs()) return; if (sibukS) { lagiS = 1; return; } sibukS = 1; lagiS = 0; clearTimeout(jedaS); let tunggu = 14000;
  const z = S.sink, isi = sepotong(kotor());
  try { const r = await api("sinkron", { id: z?.id || "", sejak: z?.urut || 1, v: tersambung && z?.v || "", isi }, 0); if (!mhs()) return; gagalS = 0; terima(r, isi); tersambung = true; const sisa = Object.keys(kotor()).length; if (sisa || lagiS) tunggu = 1500; else if (W() && !giliran(W())) tunggu = 18000; setStatus(sisa ? "Menyimpan…" : "Tersimpan"); }
  catch (e) { if (keluarBila(e)) return; gagalS++; if (e.kode === "kosong") { setStatus(e.message); tunggu = 20000; } else { setStatus("Belum terkirim, tersimpan di perangkat ini"); tunggu = Math.min(30000, 3000 * 2 ** gagalS); } }
  finally { sibukS = 0; if (mhs() && (!document.hidden || Object.keys(kotor()).length)) jadwal(tunggu); }
}
function terima(r, dikirim) {
  let z = S.sink; const dulu = W(), pindah = !z || z.id !== r.st.id;
  if (pindah) { if (z?.id) toast("Dosen mengganti pasien kelompok Anda. Perawatan dimulai dari operan awal."); z = S.sink = { id: r.st.id, dasar: {}, urut: 1, v: "" }; S.kerja = {}; Object.assign(U(), { l: 0, vt: 0, em: "a1", src: "P", mode: "form", ms: Math.min(2, r.st.sh), yakin: 0, prn: undefined }); }
  const k = pindah ? {} : kotor(), tolak = new Set(r.tolak || []), isiBaru = !!r.isi; Object.keys(k).forEach(j => { if (j in dikirim && (tolak.has(j) || sama(k[j], dikirim[j]))) delete k[j]; });
  if (r.dari === 1) z.dasar = {}; r.baris.forEach(([, b]) => pakai(z.dasar, b)); z.urut = r.urut; z.v = r.v;
  if (r.isi) { z.isi = r.isi; z.jawab = {}; z.rubrik = r.rubrik; z.catatan = r.catatan || {}; pasangKasus(r.isi); } if (r.jawab) { Object.assign(z.jawab, r.jawab); pasangJawab(r.st.kasus, z.jawab); }
  const shLama = z.st?.sh; if (z.st && !pindah && r.st.buka && !z.buka) toast("Dosen membuka pembahasan. Jawaban kasus sekarang hanya dapat dibaca, refleksi masih dapat diisi."); z.buka = r.st.buka; z.st = r.st; const w = susun(pakai({ ...z.dasar }, k), r.st); S.kerja[w.id] = w; S.aktif = w.id;
  if (shLama !== undefined && shLama !== w.sh && !pindah) { Object.assign(U(), { l: 0, vt: 0, ms: Math.min(2, w.sh), yakin: 0, prn: undefined }); if (!U().serah && w.sh > shLama) toast(w.sh > 2 ? "Tiga shift selesai. Lanjutkan dengan refleksi." : `Shift ${SH[shLama].n.toLowerCase()} sudah diserahkan. ${P() === String(w.sh) ? "Sekarang giliran Anda." : `Sekarang shift ${SH[w.sh].n.toLowerCase()}.`}`); }
  if (tolak.size && !tolakT) { tolakT = setTimeout(() => { tolakT = 0; }, 20000); toast("Sebagian isian tidak tersimpan karena shift itu sudah diserahkan, pembahasan sudah dibuka, bukan giliran Anda, atau teksnya terlalu panjang."); }
  lokal(); const inti = x => x && JSON.stringify({ ...x, ubah: 0, log: 0 }); if (pindah || isiBaru || r.jawab || inti(dulu) !== inti(w)) gambarHalus();
}
let tolakT = 0;
/* memastikan semua isian sudah sampai sebelum serah terima atau kirim */
async function tuntas() { for (let i = 0; i < 12; i++) { while (sibukS) await tidur(120); if (!Object.keys(kotor()).length && tersambung) return; await sinkron(); if (gagalS) throw new Error("Isian terakhir belum terkirim. Periksa internet, lalu coba lagi."); } throw new Error("Isian terakhir belum terkirim. Coba lagi."); }

/* ---------- dosen ---------- */
const DS = { tim: {}, atur: null, isi: -1, catatan: {}, rubrik: {}, siap: false };
let sibukD = 0;
async function tarikDosen() {
  if (!DOSEN || sibukD) return; sibukD = 1; clearTimeout(jedaS); let tunggu = 20000;
  try { const awal = DS.isi === -1 ? api("dsKasus", {}, 1) : null; awal?.catch(() => {}); const r = await api("dsKelas", { kelas: "", urut: Object.fromEntries(Object.entries(DS.tim).map(([i, t]) => [i, t.urut])) }, 1); if (!DOSEN) return; if (r.isi !== DS.isi) { let k = awal && await awal; if (!k || k.isi !== r.isi) k = await api("dsKasus"); Object.values(k.kasus).forEach(pasangKasus); DS.isi = k.isi; } terimaDosen(r); gagalS = 0; setStatus("Diperbarui " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })); }
  catch (e) { if (keluarBila(e)) return; gagalS++; setStatus(e.message); tunggu = 30000; if (!DS.siap) gambarHalus(); }
  finally { sibukD = 0; if (DOSEN && !document.hidden) jadwal(tunggu); }
}
function terimaDosen(r) {
  const lama = JSON.stringify([Object.values(S.kerja).map(w => [w.id, w.sh, w.kirim, w.ang, w.observer]), DS.atur, DS.catatan, DS.rubrik, DS.siap]); let ada = 0; const baru = {};
  r.tim.forEach(t => { const d = DS.tim[t.st.id] || { dasar: {} }; if (t.dari === 1) d.dasar = {}; if (t.baris.length) ada = 1; t.baris.forEach(([, b]) => pakai(d.dasar, b)); d.urut = t.urut; d.kini = t.kini; d.st = t.st; baru[t.st.id] = d; });
  DS.tim = baru; S.kerja = Object.fromEntries(Object.entries(baru).map(([i, d]) => [i, susun(d.dasar, d.st)])); if (!jalanP || !DS.atur) DS.atur = r.atur; if (!catatT) DS.catatan = r.catatan; DS.rubrik = r.rubrik; DS.siap = true;
  if (ada || lama !== JSON.stringify([Object.values(S.kerja).map(w => [w.id, w.sh, w.kirim, w.ang, w.observer]), DS.atur, DS.catatan, DS.rubrik, DS.siap])) gambarHalus();
}
let catatT = 0; const simpanCatatan = id => { clearTimeout(catatT); setStatus("Menyimpan…"); catatT = setTimeout(async () => { try { await api("dsCatat", { id, isi: DS.catatan[id] }); setStatus("Tersimpan"); } catch (e) { if (!keluarBila(e)) { setStatus("Catatan belum terkirim"); toast(e.message); } } catatT = 0; }, 1200); };
/* Satu perintah dosen. Pengaturan langsung tampak berubah, lalu dipastikan oleh jawaban server; bila gagal, keadaan sebenarnya dimuat kembali. */
const TEBAK = { dsBagi: (a, d) => d.daftar.forEach(([g, k]) => { a.bagi[g] = k; }), dsJumlah: (a, d) => { a.jumlah = +d.n; }, dsDaftar: (a, d) => { a.daftar = !!d.on; }, dsBahas: (a, d) => { a.buka[d.kelas] = !!d.on; } };
let jalanP = 0;
async function perintah(aksi, data, pesan) {
  setStatus("Menyimpan…"); jalanP++; if (TEBAK[aksi] && DS.atur) { DS.atur = structuredClone(DS.atur); TEBAK[aksi](DS.atur, data); const f = document.activeElement?.id; gambar(); if (f) document.getElementById(f)?.focus({ preventScroll: true }); } let r, salah;
  try { r = await api(aksi, data); } catch (e) { salah = e; } jalanP--;
  if (salah) { if (keluarBila(salah)) return; toast(salah.message); } else { if (r?.bagi && !jalanP) { DS.atur = r; gambarHalus(); } if (pesan) toast(pesan); }
  while (sibukD) await tidur(100); await tarikDosen(); if (salah) { setStatus(salah.message); gambar(); return; } if (!TEBAK[aksi]) gambar(); return r;
}

/* ---------- login ---------- */
function masukkanSesi(r) {
  if (r.sesi) S.sesi = r.sesi; S.calon = { email: r.email, nama: r.nama || "" }; const p = r.profil; if (S.sink && (!p || p.p === "d" || S.sink.email !== r.email)) { S.sink = null; S.kerja = {}; S.aktif = ""; }
  S.akun = p ? { ...p, nama: p.nama || r.nama } : null; DOSEN = S.akun?.p === "d"; gagalS = 0; tersambung = false; lokal();
}
async function masukGoogle(token) { U().tunggu = "masuk"; gambar(); try { masukkanSesi(await api("login", { idToken: token })); U().tunggu = ""; if (DOSEN) { tarikDosen(); keBeranda(); } else if (S.akun) { await mulaiMahasiswa(); } else gambar(1); } catch (e) { U().tunggu = ""; gambar(); toast(e.message); } }
async function mulaiMahasiswa() { await sinkron(); if (S.sink) { S.sink.email = S.calon.email; lokal(); } keBeranda(); }
function keluarBila(e) {
  if (e.kode === "sesi") { S.sesi = ""; S.akun = null; DOSEN = false; lokal(); setStatus(""); pergi("masuk"); toast("Sesi berakhir. Masuk kembali, isian Anda tetap tersimpan."); return true; }
  if (e.kode === "peran") { S.akun = null; S.sink = null; S.kerja = {}; S.aktif = ""; S.kel = null; U().m = null; lokal(); setStatus(""); pergi("masuk"); toast(e.message); return true; } return false;
}
async function keluar() { const n = mhs() ? Object.keys(kotor()).length : 0; if (n) { try { await tuntas(); } catch (e) { toast("Masih ada isian yang belum terkirim. Periksa internet sebelum keluar."); return; } } const s = S.sesi; if (s) api("keluar", {}, 0).catch(() => {}); clearTimeout(jedaS); try { localStorage.removeItem(laci()); } catch (e) { /* penyimpanan ditolak */ } S = kosong(); DOSEN = false; Object.assign(DS, { tim: {}, atur: null, catatan: {}, rubrik: {}, siap: false }); setStatus(""); try { google.accounts.id.disableAutoSelect(); } catch (e) { /* belum dimuat */ } lokal(); pergi("masuk"); }
let gsiSiap = false;
async function tombolGoogle() {
  const e = $("#gsi"); if (!e || e.dataset.ada) return; for (let i = 0; i < 80 && !window.google?.accounts?.id; i++) await tidur(125); if (!e.isConnected) return;
  if (!window.google?.accounts?.id) { e.textContent = "Tombol Google tidak dapat dimuat. Periksa internet, lalu muat ulang halaman."; return; }
  if (!gsiSiap) { google.accounts.id.initialize({ client_id: CLIENT_ID, callback: r => masukGoogle(r.credential) }); gsiSiap = true; } e.dataset.ada = 1; google.accounts.id.renderButton(e, { theme: "outline", size: "large", shape: "pill", text: "signin_with", locale: "id", width: 260 });
}

/* ---------- menggambar ulang tanpa menghapus yang sedang diketik ---------- */
let halusT = 0, komposisi = false; addEventListener("compositionstart", () => { komposisi = true; }); addEventListener("compositionend", () => { komposisi = false; });
function gambarHalus() {
  clearTimeout(halusT); const a = document.activeElement, main = $("#utama"); if (komposisi || $("#dlgA").open || (a?.tagName === "SELECT" && main.contains(a))) { halusT = setTimeout(gambarHalus, 2500); return; }
  const isi = $$("form[data-form] [id],[data-tahan]", main).filter(e => e.id && "value" in e && e.type !== "checkbox" && e.type !== "radio").map(e => [e.id, e.value, e.tagName === "SELECT" ? ![...e.options].every(o => o.selected === o.defaultSelected) && e.selectedIndex > 0 : e.value !== e.defaultValue]).filter(x => x[2]), f = a && a.id && main.contains(a) ? [a.id, a.selectionStart, a.selectionEnd, a.scrollTop] : null, y = scrollY;
  gambar(); isi.forEach(([i, v]) => { const e = document.getElementById(i); if (e && !e.disabled) e.value = v; });
  if (f) { const e = document.getElementById(f[0]); if (e && !e.disabled) { e.focus({ preventScroll: true }); try { if (f[1] !== null) e.setSelectionRange(f[1], f[2]); } catch (x) { /* jenis isian tanpa kursor */ } e.scrollTop = f[3]; } } scrollTo(0, y);
}
document.addEventListener("visibilitychange", () => { if (S.sesi && S.akun) jadwal(document.hidden ? 200 : 300); else if (!document.hidden) segarKelas(); }); addEventListener("online", () => { gagalS = 0; if (S.akun) jadwal(300); });
