/* NERSIAGA: halaman Isi kasus. Dosen memperbaiki data dan kasus, disimpan per bagian, dan dapat dikembalikan ke isi awal. */
let IS = null, isMuat = ""; /* IS: {kasus, dipakai, bagian}, draf: {kode: isi} */ let isD = {};
const tipeK = c => typeof c[2] === "string" ? [c[1], c[2], c[3]] : [c[0], c[1], c[2]], kosongK = t => t === "nk" || t === "n" ? null : t === "c" ? 0 : t === "jam" ? [] : "";
const ubahIs = () => Object.keys(isD).length;
async function muatIsi(id) { if (isMuat === id) return; isMuat = id; try { const r = await api("isiBaca", { kasus: id }); if (isMuat === id) { IS = r; isD = {}; } } catch (e) { if (!keluarBila(e)) { IS = { kasus: id, galat: e.message, bagian: [] }; } } isMuat = ""; gambarHalus(); }
function halIsi(id) {
  const kp = `<div class="sapa"><div><h1>Isi kasus</h1><p class="mute">Perbaiki data pasien, kunci jawaban, dan alur tiap kasus.</p></div></div>`;
  const pil = `<div class="fi isP"><label for="isP">Pasien</label><select id="isP" data-pk><option value="">Pilih pasien</option>${Object.entries(NAMA_RUANG).map(([r, n]) => `<optgroup label="${n}">${KASUS.filter(x => x.ruang === r).map(x => `<option value="${x.id}" ${x.id === id ? "selected" : ""}>${x.nama}, ${x.dx}</option>`).join("")}</optgroup>`).join("")}</select></div>`, rangka = x => `<div class="wrap stack kepala" style="gap:22px;--w:var(--petrol)">${kp}${pil}${x}</div>`;
  if (!kasusId(id)) return rangka(`<section class="kd"><h2>Yang dapat diperbaiki</h2><ul class="rp"><li>Identitas, operan awal, jawaban pasien dan keluarga</li><li>Obat, hasil penunjang, tanda vital, dan instruksi tiap shift</li><li>Prioritas tindakan, prosedur, kejadian, kunci, dan alasannya</li></ul><p class="small mute">Isi awal tidak pernah terhapus. Setiap bagian dapat dikembalikan kapan saja.</p></section>`);
  if (!IS || IS.kasus !== id) { muatIsi(id); return rangka(`<p role="status">Memuat isi kasus…</p>`); }
  if (IS.galat) return rangka(`<section class="kd"><h2>Isi kasus belum dapat dimuat</h2><p>${esc(IS.galat)}</p><div class="row"><button class="btn gar" data-a="isLagi">Coba lagi</button></div></section>`);
  const g = [...new Set(IS.bagian.map(b => b.g))], kini = g.includes(U().isG) ? U().isG : g[0];
  return rangka(`${IS.dipakai ? `<div class="umpan kurang"><b>Pasien ini sedang dirawat ${IS.dipakai} kelompok.</b> Mengubah kata, angka, atau kunci aman. Menambah atau menghapus baris dapat menggeser jawaban yang sudah mereka pilih, jadi lakukan saat pasien belum dibagikan.</div>` : ""}<div class="pilihR" role="group" aria-label="Kelompok isi">${g.map(x => { const n = IS.bagian.filter(b => b.g === x && b.waktu).length; return `<button data-a="isG" data-k="${x}" aria-pressed="${x === kini}">${x}${n ? ` (${n} diubah)` : ""}</button>`; }).join("")}</div>${IS.bagian.filter(b => b.g === kini).map(bagianH).join("")}`);
}
function bagianH(b) {
  const v = b.kode in isD ? isD[b.kode] : b.isi, ub = b.kode in isD, sb = U().isS === b.kode, s = b.kode.replace(/\W/g, "_");
  const mas = (c, x, r, q) => { const [lb, t, op] = tipeK(c), i = `i${s}_${r}_${q}`, a = `id="${i}" data-isi="${b.kode}" data-r="${r}" data-q="${q}" data-t="${t}"`, l = `<label for="${i}">${lb}</label>`;
    if (t === "c") return `<label class="ceklis"><input type="checkbox" ${a} ${x ? "checked" : ""}><span>${lb}</span></label>`;
    if (t === "o" || t === "on") return `<div class="fi">${l}<select ${a}>${op.map(o => `<option value="${esc(o[0])}" ${String(x) === String(o[0]) ? "selected" : ""}>${o[1]}</option>`).join("")}</select></div>`;
    if (t === "p") return `<div class="fi lb2">${l}<textarea ${a}>${esc(x)}</textarea></div>`;
    return `<div class="fi ${t[0] === "n" ? "pdk" : ""}">${l}<input type="text" ${a} ${t[0] === "n" ? 'inputmode="decimal"' : ""} value="${esc(Array.isArray(x) ? x.join(", ") : x)}"></div>`; };
  const alat = (r, n, hapus = 1) => hapus ? `<button class="mini" data-a="isHapus" data-k="${b.kode}" data-n="${r}" aria-label="Hapus baris ${r + 1}">Hapus</button>` : "";
  let isi;
  if (b.b === "objek") isi = `<div class="isO">${b.kolom.map(c => mas(c, v[c[0]], 0, c[0])).join("")}</div>`;
  else if (b.b === "tabel") isi = v.map((r, n) => `<fieldset class="isB"><legend>${b.kode.endsWith(".v") ? "Waktu" : "Baris"} ${n + 1}</legend><div class="isO">${b.kolom.map((c, q) => mas(c, r[q], n, q)).join("")}</div>${alat(n, v.length, !b.kode.endsWith(".v"))}</fieldset>`).join("") || `<p class="mute">Belum ada baris.</p>`;
  else isi = v.map((x, n) => { const kunci = b.b === "kalimat" && x[0] === "*"; return `<fieldset class="isB"><legend>${b.b === "kalimat" ? "Kalimat" : "Baris"} ${n + 1}</legend><div class="fi"><label class="sr" for="i${s}_${n}">Isi ${n + 1}</label><textarea id="i${s}_${n}" data-isi="${b.kode}" data-r="${n}" data-t="${b.b === "kalimat" ? "kal" : "p"}">${esc(kunci ? x.slice(1) : x)}</textarea></div><div class="row">${b.b === "kalimat" ? `<label class="ceklis"><input type="checkbox" id="k${s}_${n}" data-isi="${b.kode}" data-r="${n}" data-t="kunci" ${kunci ? "checked" : ""}><span>Data kunci</span></label>` : ""}<span class="sp"></span>${alat(n)}</div></fieldset>`; }).join("");
  const tetap = b.b === "objek" || b.kode.endsWith(".v");
  return `<section class="kd isK" data-bag="${b.kode}"><div class="row"><h2 class="sp">${b.j}</h2>${b.waktu ? `<span class="cap c1">Diubah ${new Date(b.waktu).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</span>` : ""}</div>${isi}<div class="row">${tetap ? "" : `<button class="btn gar" data-a="isTambah" data-k="${b.kode}">Tambah baris</button>`}<span class="sp"></span>${b.waktu && !ub ? `<button class="mini" data-a="isAsal" data-k="${b.kode}">${U().isY === b.kode ? "Tekan lagi untuk mengembalikan" : "Kembalikan ke isi awal"}</button>` : ""}<button class="mini" data-a="isBatal" data-k="${b.kode}" ${ub ? "" : "hidden"}>Batalkan</button><button class="btn" data-a="isSimpan" data-k="${b.kode}" ${ub && !sb ? "" : "disabled"}>${sb ? "Menyimpan…" : "Simpan"}</button></div></section>`;
}
const bagI = k => IS.bagian.find(b => b.kode === k), draf = k => k in isD ? isD[k] : (isD[k] = structuredClone(bagI(k).isi));
function masukIsi(e) {
  const d = e.dataset, k = d.isi, b = bagI(k); if (!b) return; const v = draf(k), t = d.t, n = +d.r;
  if (t === "kal") v[n] = (v[n][0] === "*" ? "*" : "") + e.value.replace(/^\*+/, ""); else if (t === "kunci") v[n] = (e.checked ? "*" : "") + v[n].replace(/^\*/, ""); else { const x = t === "c" ? +e.checked : t === "jam" ? e.value.split(/[,;\s]+/).filter(Boolean).map(j => j.replace(/[.:]00$/, "").padStart(2, "0")) : t[0] === "n" && !e.value.trim() ? null : e.value; if (b.b === "objek") v[d.q] = x; else if (b.b === "tabel") v[n][+d.q] = x; else v[n] = x; }
  const s = e.closest("[data-bag]"); $("[data-a=isSimpan]", s).disabled = false; $("[data-a=isBatal]", s).hidden = false; const a = $("[data-a=isAsal]", s); if (a) a.hidden = true;
}
async function kirimIsi(k, asal) {
  const id = IS.kasus; U().isS = k; U().isY = ""; gambar(); try { const r = await api("isiSimpan", { kasus: id, bagian: k, ...(asal ? { asal: true } : { isi: isD[k] }) }); delete isD[k]; pasangKasus(r.kasus); DS.isi = r.isi; if (IS.kasus === id) IS = r.baca; toast(asal ? "Bagian ini kembali ke isi awal." : "Tersimpan. Kelompok menerima isi terbaru otomatis."); } catch (e) { if (keluarBila(e)) return; toast(e.message); } U().isS = ""; gambar();
}
const AKSI_ISI = {
  isG: d => { U().isG = d.k; U().isY = ""; }, isLagi: () => { IS = null; },
  isTambah: d => { const b = bagI(d.k); draf(d.k).push(b.b === "tabel" ? b.kolom.map(c => { const [, t, op] = tipeK(c); return t === "o" || t === "on" ? op[0][0] : kosongK(t); }) : ""); gambar(); const s = $$(`[data-bag="${d.k}"] fieldset`).at(-1); s?.querySelector("input,textarea")?.focus(); return 1; },
  isHapus: d => { draf(d.k).splice(+d.n, 1); }, isBatal: d => { delete isD[d.k]; }, isSimpan: d => { kirimIsi(d.k); return 1; },
  isAsal: d => { if (U().isY !== d.k) { U().isY = d.k; return; } kirimIsi(d.k, 1); return 1; }
};
addEventListener("beforeunload", e => { if (ubahIs()) e.preventDefault(); });
