/* Titik dan persamaan pertarungan Werewolf King. Semua fungsi ditulis dalam bentuk akar y = a(x − p)(x − q).
   opsi: [a, p, q, alasan]; pilihan pertama selalu yang benar (urutan di layar diacak).
   alasan → kalimat umpan balik ALASAN di pertarungan.js. */
'use strict';
/* Fase crossbow. p = penanda (tempat menangkis), r = kristal di kaki raja. kam/y0 = tepi kiri dan bawah kamera.
   Aturan pengecoh: harus memuat akar p (bola terpental dari sana) dan tidak boleh memakai kedua akar yang benar dengan |a| lain. */
const VOLLEY = [
  { nama: 'melewati titik asal', p: -2, r: 4, kam: -4.3, y0: -0.9, jeda: [300, 500, 500],
    opsi: [[-1/2, -2, 4], [1/2, -2, 4, 'tanda-a'], [-1/2, -2, -4, 'tanda-akar'], [-1/2, -2, 2, 'akar']] },
  { nama: 'dari belakang', p: 0, r: -6, kam: -8.4, y0: -0.9, jeda: [300, 150, 900],
    opsi: [[-1/3, 0, -6], [1/3, 0, -6, 'tanda-a'], [-1/3, 0, 6, 'tanda-akar'], [-1/3, 0, -4, 'akar']] },
  { nama: 'menyelam', p: -1, r: 3, kam: -4.0, y0: -2.65, jeda: [300, 700, 250], selam: true,
    opsi: [[1/2, -1, 3], [-1/2, -1, 3, 'tanda-a'], [1/2, -1, -3, 'tanda-akar'], [1/2, -1, 1, 'akar']] },
  { nama: 'dua akar negatif', p: -1, r: -7, kam: -9.3, y0: -0.9, jeda: [300, 900, 150],
    opsi: [[-1/4, -1, -7], [1/4, -1, -7, 'tanda-a'], [-1/4, -1, 7, 'tanda-akar'], [-1/4, -1, -5, 'akar']] },
  { nama: 'curam', p: 1, r: 5, kam: -2.0, y0: -0.9, jeda: [300, 300, 300],
    opsi: [[-1, 1, 5], [1, 1, 5, 'tanda-a'], [-1, 1, -3, 'akar'], [-1, 1, 3, 'akar']] },
  { nama: 'rendah', p: 2, r: 6, kam: -0.9, y0: -0.9, jeda: [300, 150, 150],
    opsi: [[-1/2, 2, 6], [1/2, 2, 6, 'tanda-a'], [-1/2, 2, -2, 'tanda-akar'], [-1/2, 2, 4, 'akar']] },
];
/* Fase cakar, Savage Lunge. r = raja, h = pendekar, j = tempat raja mendarat (1 atau 2 satuan di belakang pendekar). */
const TERJANG = [
  { r: 4, h: 0, j: -1, kam: -4.8, opsi: [[-1/2, -1, 4], [-1/2, -2, 4, 'jarak'], [-1/2, 1, -4, 'tanda-akar'], [-1/2, 0, 4, 'pemain']] },
  { r: -6, h: 0, j: 2, kam: -7.7, opsi: [[-1/4, 2, -6], [-1/4, 1, -6, 'jarak'], [-1/4, -2, 6, 'tanda-akar'], [-1/4, 0, -6, 'pemain']] },
  { r: 5, h: 1, j: -1, kam: -3.8, opsi: [[-1/3, -1, 5], [-1/3, 0, 5, 'jarak'], [-1/3, 1, -5, 'tanda-akar'], [-1/3, 1, 5, 'pemain']] },
  { r: -5, h: 0, j: 1, kam: -6.7, opsi: [[-1/2, 1, -5], [-1/2, 2, -5, 'jarak'], [-1/2, -1, 5, 'tanda-akar'], [-1/2, 0, -5, 'pemain']] },
  { r: -1, h: -5, j: -7, kam: -9.2, opsi: [[-1/3, -7, -1], [-1/3, -6, -1, 'jarak'], [-1/3, 7, 1, 'tanda-akar'], [-1/3, -5, -1, 'pemain']] },
];
/* Fase cakar, Crescent Claw. p = pijakan, r = tempat mendarat, titik = yang harus dilewati lompatan. Raja berdiri JARAK_TEBAS di belakang r.
   Semua opsi memuat akar p karena pendekar selalu melompat sesuai pilihannya. Akibatnya dihitung dari lintasan:
   di bawah titik = kena cakar, di atas titik = jatuh dari ketinggian, mendarat sebelum r = tebasan tidak sampai. */
const JARAK_TEBAS = 1.5;
const GELOMBANG = [
  { p: -1, r: 5, titik: [1, 4], kam: -2.2, opsi: [[-1/2, -1, 5], [-1/4, -1, 5], [-3/4, -1, 5], [-1, -1, 3]] },
  { p: -1, r: -5, titik: [-2, 3], kam: -8.4, opsi: [[-1, -1, -5], [-1/2, -1, -5], [-3/2, -1, -5], [-3/2, -1, -4]] },
  { p: -3, r: 5, titik: [-1, 3], kam: -3.8, opsi: [[-1/4, -3, 5], [-1/6, -3, 5], [-1/3, -3, 5], [-1/2, -3, 2]] },
  { p: 2, r: -4, titik: [0, 4], kam: -7.5, opsi: [[-1/2, 2, -4], [-1/4, 2, -4], [-3/4, 2, -4], [-1, 2, -2]] },
];
/* Crimson Frenzy, soal akhir. p = pijakan, r = tempat mendarat, titik = kristal di tangan raja yang sedang melompat. */
const AKHIR = [
  { p: -3, r: 5, titik: [3, 4], kam: -4.0, opsi: [[-1/3, -3, 5], [-1/4, -3, 5], [-1/2, -3, 5], [-1/3, -3, 3]] },
  { p: -6, r: 0, titik: [-2, 4], kam: -7.6, opsi: [[-1/2, -6, 0], [-1/4, -6, 0], [-3/4, -6, 0], [-1/2, -6, -2]] },
  { p: -2, r: 6, titik: [4, 3], kam: -3.2, opsi: [[-1/4, -2, 6], [-1/6, -2, 6], [-1/3, -2, 6], [-1/4, -2, 4]] },
  { p: -6, r: -2, titik: [-3, 3], kam: -8.4, opsi: [[-1, -6, -2], [-1/2, -6, -2], [-3/2, -6, -2], [-1, -6, -3]] },
  { p: -1, r: 4, titik: [2, 4], kam: -3.4, sulit: true, opsi: [[-2/3, -1, 4], [-1/3, -1, 4], [-1, -1, 4], [-2/3, -1, 2]] },
];
/* Crimson Frenzy: letak tiga terjangan. */
const FRENZY = { hero: 0.6, kanan: 4.4, kiri: -2.9, pilar: -6.0, xPilar: -7.5, kam: -4.3 };
/* Pemurnian: dua kristal, satu soal akar untuk masing-masing. */
const MURNI = [
  { akar: [-3, 2], opsi: [[-3, 2], [3, -2], [3, 2], [-3, -2]] },
  { akar: [-1, 4], opsi: [[-1, 4], [1, -4], [-1, -4], [1, 4]] },
];
const X_CROSSBOW = 8;   // tempat tetap crossbow setelah dibuang
