/* Titik dan persamaan pertarungan Werewolf King. Semua fungsi ditulis dalam bentuk akar y = a(x − p)(x − q).
   Soal MENGIKUTI PENDEKAR: di sini hanya ada pola (jarak, a, titik). Fungsi susun… memasang pola itu di tempat pendekar berdiri
   (bilangan bulat) dengan s = arah ke raja (1 kanan, −1 kiri), jadi akarnya selalu bulat dan bentuk lintasannya tetap.
   opsi: [a, p, q, alasan]; pilihan pertama selalu yang benar (urutan di layar diacak).
   alasan → kalimat umpan balik ALASAN di pertarungan.js. */
'use strict';
/* Fase crossbow. D = jarak penanda (kaki pendekar) ke crystal di kaki raja. */
const VOLLEY = [
  { nama: 'melambung', D: 6, a: -1/2, jeda: [300, 500, 500] },
  { nama: 'sedang', D: 6, a: -1/3, jeda: [300, 150, 900] },
  { nama: 'menyelam', D: 4, a: 1/2, jeda: [300, 700, 250], selam: true },
  { nama: 'landai', D: 6, a: -1/4, jeda: [300, 900, 150] },
  { nama: 'curam', D: 4, a: -1, jeda: [300, 300, 300] },
  { nama: 'rendah', D: 4, a: -1/2, jeda: [300, 150, 150] },
];
/* Fase cakar, Savage Lunge. D = jarak raja ke pendekar, jatuh = raja mendarat sekian satuan di belakang pendekar. */
const TERJANG = [
  { D: 4, jatuh: 1, a: -1/2 }, { D: 6, jatuh: 2, a: -1/4 }, { D: 4, jatuh: 2, a: -1/3 }, { D: 5, jatuh: 1, a: -1/2 },
];
/* Lompatan pendekar: D = jarak mendarat, titik = [maju, tinggi] dari pijakan,
   lain = nilai a pengecoh: dua yang terlalu landai, lalu dua yang terlalu curam (dua di antaranya dipakai),
   pendek = [a, jarak mendarat] pengecoh yang salah akar, a kosong = diambil dari ketiga pilihan lain. Akibatnya dihitung dari lintasan:
   di bawah titik = kena cakar, di atas titik = jatuh dari ketinggian, mendarat sebelum D = tebasan tidak sampai. */
const JARAK_TEBAS = 1.5;   // raja berdiri sejauh ini di belakang titik mendarat
const GELOMBANG = [
  { D: 6, titik: [2, 4], a: -1/2, lain: [-1/4, -1/3, -2/3, -3/4], pendek: [-1, 4] },
  { D: 4, titik: [1, 3], a: -1, lain: [-1/2, -3/4, -5/4, -3/2], pendek: [-3/2, 3] },
  { D: 7, titik: [3, 4], a: -1/3, lain: [-1/6, -1/4, -2/5, -1/2], pendek: [-2/3, 5] },   // jarak 8 terlalu lebar: badan raja terpotong di ponsel tegak
  { D: 5, titik: [2, 3], a: -1/2, lain: [-1/4, -1/3, -2/3, -3/4], pendek: [-3/2, 3] },
  { D: 6, titik: [3, 3], a: -1/3, lain: [-1/6, -1/4, -2/5, -1/2], pendek: [-1/2, 5] },
];
/* Crimson Frenzy, soal akhir: titik = crystal di tangan raja yang sedang melompat. */
const AKHIR = [
  { D: 8, titik: [6, 4], a: -1/3, lain: [-1/6, -1/4, -2/5, -1/2], pendek: [null, 6] },
  { D: 6, titik: [4, 4], a: -1/2, lain: [-1/4, -1/3, -2/3, -3/4], pendek: [null, 4] },
  { D: 8, titik: [6, 3], a: -1/4, lain: [-1/8, -1/6, -3/10, -1/3], pendek: [null, 6] },
  { D: 4, titik: [3, 3], a: -1, lain: [-1/2, -3/4, -5/4, -3/2], pendek: [null, 3] },
  { D: 5, titik: [3, 4], a: -2/3, lain: [-1/3, -1/2, -5/6, -1], pendek: [null, 3], sulit: true },
];
/* ---------- Memasang pola di posisi pendekar ---------- */
const lawan = v => v === 0 ? 0 : -v;
/* Tanda pengenal persamaan, supaya soal yang sama tidak muncul dua kali. */
const kunciSoal = ([a, p, q]) => `${a.toFixed(3)}|${Math.min(p, q)}|${Math.max(p, q)}`;
/* Tiga pengecoh pertama yang sah: tidak kembar, dan titik kelilingnya (sah) terpenuhi. */
function tigaPengecoh(benar, calon, sah = () => true) {
  const ada = new Set([kunciSoal(benar)]), L = [benar];
  for (const o of calon) { const k = kunciSoal(o); if (L.length < 4 && o[1] !== o[2] && !ada.has(k) && sah(o)) { ada.add(k); L.push(o); } }
  return L;
}
const satuDari = L => L[Math.floor(Math.random() * L.length)];
/* Dua tanda a × dua tempat akar, supaya jawaban benar tidak menjadi pilihan yang "paling mirip" dengan yang lain.
   Pengecoh selalu memuat akar p (bola terpental dari sana) dan tidak pernah memakai kedua akar benar dengan |a| lain. */
function susunVolley(P, p, s) {
  const { a, D } = P, r = p + s * D, sah = q => q !== r && Math.abs(q - p) > 1 && Math.abs(q - p) <= 8 && Math.abs(a) * ((q - p) / 2) ** 2 <= 5.5;
  const terbalik = r !== 0 && sah(lawan(r)) && Math.random() < 0.6, q = terbalik ? lawan(r) : satuDari([r - s * 2, r - s, r + s, p - s * 2].filter(sah));
  return { ...P, p, r, kam: (p + r) / 2 - 5.4, y0: P.selam ? -2.65 : -0.9,
    opsi: [[a, p, r], [-a, p, r, 'tanda-a'], [a, p, q, q === lawan(r) ? 'tanda-akar' : 'akar'], [-a, p, q, 'keduanya']] };
}
function susunTerjang(P, h, s) {
  const { a, D, jatuh } = P, r = h + s * D, j = h - s * jatuh, dekat = o => Math.abs(o[1] - h) <= 9 && Math.abs(o[2] - h) <= 9;
  return { ...P, h, r, j, kam: (r + j) / 2 + s * 0.4 - 5.4,
    opsi: tigaPengecoh([a, j, r], [[a, h - s * (3 - jatuh), r, 'jarak'], [a, lawan(j), lawan(r), 'tanda-akar'], [a, h, r, 'pemain'], [a, lawan(j), r, 'tanda-akar'], [a, h - s * 3, r, 'jarak']], dekat) };
}
/* Urutan a yang benar diacak: bisa yang paling landai, tengah, atau paling curam di antara tiga pilihan yang akarnya sama. */
function susunLompat(P, p, s) {
  const r = p + s * P.D, landai = satuDari([0, 1, 2]), [l1, l2, c1, c2] = P.lain;
  const lain = landai === 0 ? [c1, c2] : landai === 2 ? [l1, l2] : [satuDari([l1, l2]), satuDari([c1, c2])];
  return { ...P, p, r, s, lain, titik: [p + s * P.titik[0], P.titik[1]], kam: (p + r + s * 1.5) / 2 - 5.4,
    opsi: [[P.a, p, r], ...lain.map(a => [a, p, r]), [P.pendek[0] ?? satuDari([P.a, ...lain]), p, p + s * P.pendek[1]]] };
}
/* ---------- Musuh biasa sebelum raja. Nilai a sama di semua pilihan, jadi yang dilatih hanya akarnya. ---------- */
/* Dire Wolf. D = jarak serigala ke pendekar, jatuh = ia mendarat sekian satuan di belakang pendekar. */
const SERIGALA = [{ D: 3, jatuh: 2, a: -1/3 }, { D: 3, jatuh: 1, a: -1 }, { D: 4, jatuh: 2, a: -1/4 }, { D: 5, jatuh: 2, a: -1/4 }, { D: 4, jatuh: 1, a: -1/2 }];
/* Moon Guard. D = lebar perisai (genap), penjaga tepat di tengahnya. */
const PENJAGA = [{ D: 4, a: -3/4 }, { D: 4, a: -1 }, { D: 6, a: -1/3 }, { D: 6, a: -1/2 }];
const TINGGI_PERISAI = 0.7;   // tinggi kubah dibanding puncak lompatan yang benar
/* tahap 1: pilihan berbeda di tanda kedua akar. tahap 2: berbeda di tanda dan di jarak mendarat. */
function susunSerigala(P, h, s, tahap) {
  const { a, D, jatuh } = P, r = h + s * D, j = h - s * jatuh, l = tahap === 1 ? lawan(j) : h - s * (3 - jatuh);
  return { ...P, h, r, j, tahap, kam: (r + j) / 2 - 5.4, opsi: tigaPengecoh([a, j, r], [[a, l, r], [a, j, lawan(r)], [a, l, lawan(r)]]) };
}
/* tahap 1: hanya tempat mendarat yang berbeda. tahap 2: salah hitung atau salah tanda. tahap 3: akar pendekar juga bisa salah tanda.
   r = sumbu simetri (tempat penjaga). geser diacak, supaya jawaban benar tidak selalu di urutan yang sama. */
function susunPenjaga(P, p, s, tahap, geser = Math.random()) {
  const { a, D } = P, r = p + s * D / 2, q = p + s * D, g = s * (geser < 0.5 ? 1 : -1), [e, f] = [[-1, -2], [-1, 1], [1, 2]][Math.min(2, Math.floor(geser * 3))];
  const lain = tahap === 1 ? [[a, p, q + s * e], [a, p, q + s * f], [a, p, r], [a, p, p + s]] : tahap === 2 ? [[a, p, lawan(q)], [a, p, q + g], [a, p, lawan(q + g)]] : [[a, lawan(p), q], [a, p, q + g], [a, lawan(p), q + g]];
  return { ...P, p, r, q, tahap, kam: r - 5.4, opsi: tigaPengecoh([a, p, q], lain) };
}
/* Batas arena: tempat pendekar dan raja boleh berdiri. */
const ARENA = { hero: [-7, 6], raja: [-10, 8.5] };
/* Crimson Frenzy: pendekar berdiri di antara kiri..kanan, tiga terjangan mengapitnya, yang terakhir menabrak pilar. */
const FRENZY = { hero: [-2, 3], jarakKanan: 3.8, jarakKiri: 3.5, pilar: -6.0, xPilar: -7.5 };
/* Pemurnian: dua crystal, satu soal akar untuk masing-masing. */
const MURNI = [
  { akar: [-3, 2], opsi: [[-3, 2], [3, -2], [3, 2], [-3, -2]] },
  { akar: [-1, 4], opsi: [[-1, 4], [1, -4], [-1, -4], [1, 4]] },
];
const X_CROSSBOW = 8;   // tempat tetap crossbow setelah dibuang
