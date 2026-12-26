/* Semua angka Level 4 yang mudah diganti: urutan checkpoint, jenis soal, dan kelipatan skala. Urutan skala masih usulan. */
'use strict';
/* Nilai satu kotak yang enak dibaca di sumbu y. Mesin hanya memilih dari daftar ini. */
const SKALA_Y = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 25, 30, 40, 50, 100, 200];
/* Level 4 = empat level kecil yang bisa dimainkan sendiri-sendiri. Urutannya wajib: level terbuka setelah level sebelumnya tamat, dan fase Ren terbuka satu per satu. */
const LEVEL_KECIL = [
  { id: 'shaman', kode: '4-1', nama: 'Gema Shaman', belajar: 'Membaca dua akar', bagian: ['shaman'] },
  { id: 'raja', kode: '4-2', nama: 'Gema Werewolf', belajar: 'Membaca tempat jatuh', bagian: ['raja'] },
  { id: 'wyvern', kode: '4-3', nama: 'Gema Wyvern', belajar: 'Membaca titik puncak', bagian: ['wyvern'] },
  { id: 'ren', kode: '4-4', nama: 'Ren', belajar: 'Titik asal yang berubah', bagian: ['ksatria', 'naga', 'berserk', 'skyfall'] },
];
/* CHECKPOINT: satu entri per bagian. Serangan berjalan terus sampai nyawa lawan habis; jawaban salah tidak diulang.
   pembuka: serangan yang dimainkan sekali, berurutan. babak: siklus serangan yang berputar selama nyawa lawan di atas `sampai` (bagian dari nyawa penuh).
   penutup: serangan terakhir, diulang dengan angka baru sampai benar.
   jurus = nama serangan. jenis = jenis soal di soal.js (boleh daftar, dipilih acak). sx = kelipatan mendatar yang boleh.
   sama: gambar serangan sebelumnya dipakai lagi. sy = kelipatan tegak yang boleh (kosong = semua SKALA_Y). maks = batas |a|, |b|, |c|.
   kebal: Ren tidak bisa diserang dan pendekar hanya berpindah pijakan; dilewati saat mengulang setelah tumbang.
   datar: pijakan pendekar tetap di y = 0; tanpa itu tingginya berubah karena Rising Peak.
   naik = tinggi sumbu x di atas pijakan, dalam kotak. susulan = serangan balik lawan yang dihindari dengan hitung cepat; daftar = bergantian. */
const KUNCI = { sx: [1], sy: [4], maks: [8, 80, 200] };   // skala Ren wujud naga tidak berubah
const KEBAL = 3;   // jumlah lompatan saat Ren kebal; paling banyak 3 karena pijakannya empat dan tiap lompatan menghancurkan satu
const LANGIT = { sx: [1], sy: [4], maks: [8, 48, 100] };
const AWAL = { sx: [1], sy: [1, 2, 3, 4], maks: [5, 40, 100] };
const CHECKPOINT = [
  /* Boss Level 1: bola arwah dan teleport, lalu terbang dan melempar bola selam (a > 0). */
  { id: 'shaman', nama: 'Gema Shaman', susulan: 'Hindari tebasan dari belakang', pembuka: [{ jurus: 'Spirit Orb', jenis: 'akar', ...AWAL }, { jurus: 'Spirit Orb', jenis: 'akar', sx: [2], sama: true, maks: [5, 80, 400] }],
    babak: [{ sampai: 0.4, siklus: [{ jurus: 'Spirit Orb', jenis: 'akar', sx: [2, 3], maks: [5, 60, 250] }, { jurus: 'Spirit Orb', jenis: 'akar', sx: [3, 5], maks: [5, 60, 300] }] },
      { sampai: 0, nama: 'Shaman terbang', siklus: [{ jurus: 'Diving Orb', jenis: 'selam', sx: [2, 3], maks: [5, 60, 250] }, { jurus: 'Diving Orb', jenis: 'selam', sx: [3, 5], maks: [5, 60, 300] }] }] },
  /* Boss Level 2: fase crossbow, lalu fase cakar. */
  { id: 'raja', nama: 'Gema Werewolf', susulan: 'Hindari Rending Claw', pembuka: [{ jurus: 'Savage Lunge', jenis: 'jatuh', ...AWAL }, { jurus: 'Savage Lunge', jenis: 'jatuh', sx: [2], sama: true, maks: [5, 80, 400] }],
    babak: [{ sampai: 0.4, siklus: [{ jurus: 'Savage Lunge', jenis: 'jatuh', sx: [2, 3], maks: [5, 60, 250] }] },
      { sampai: 0, nama: 'Fase cakar', siklus: [{ jurus: 'Crescent Claw', jenis: 'akar', sx: [2, 3, 5], maks: [5, 60, 300] }, { jurus: 'Savage Lunge', jenis: 'jatuh', sx: [3, 5], maks: [5, 60, 400] }] }] },
  /* Boss Level 3: melempar batu dari bukitnya, lalu terbang dan menukik. Rising Peak mengubah tinggi pijakan. */
  { id: 'wyvern', nama: 'Gema Wyvern', susulan: 'Hindari kibasan ekor', pembuka: [{ jurus: 'Boulder Toss', jenis: 'puncak', ...AWAL }, { jurus: 'Boulder Toss', jenis: 'puncak', sx: [5], sama: true, maks: [5, 120, 900] }],
    babak: [{ sampai: 0.4, siklus: [{ jurus: 'Boulder Toss', jenis: 'puncak', sx: [2, 3, 5], maks: [5, 80, 400] }] },
      { sampai: 0, nama: 'Wyvern mengudara', siklus: [{ jurus: 'Summit Dive', jenis: 'tukik', sx: [2, 3, 5], maks: [5, 80, 400] }, { jurus: 'Boulder Toss', jenis: 'puncak', sx: [5, 10], maks: [5, 80, 800] }] }] },
  { id: 'ksatria', nama: 'Ksatria naga', susulan: 'Hindari tebasan Ren', pembuka: [],
    babak: [{ sampai: 0, siklus: [{ jurus: 'Ember Slash', jenis: 'akar', sx: [2, 3, 5], maks: [5, 60, 300] }, { jurus: 'Crater Leap', jenis: 'jatuh', sx: [2, 3, 5], maks: [5, 60, 400] }, { jurus: 'Flame Burst', jenis: 'puncak', datar: true, sx: [5, 10], maks: [5, 80, 800] }] }] },
  { id: 'naga', nama: 'Naga', susulan: 'Hindari kibasan ekor', pembuka: [{ jurus: 'Axis Lift', jenis: 'naik', naik: 2, ...KUNCI }],
    babak: [{ sampai: 0, siklus: [{ jurus: 'Dragon Rush', jenis: 'terjang', naik: 3, ...KUNCI }, { jurus: 'Dragon Rush', jenis: 'tembak', naik: 3, ...KUNCI }, { jurus: 'Dragon Rush', jenis: ['terjang', 'tembak'], naik: 3, ...KUNCI }] }] },
  { id: 'berserk', nama: 'Naga berserk', susulan: ['Hindari semburan api', 'Hindari sapuan cakar'], pembuka: [...Array(KEBAL).fill({ jurus: 'Dragon Breath', jenis: 'lompat', kebal: true, naik: 1, ...KUNCI }), { jurus: 'Origin Drift', jenis: 'geser', naik: 1, ...KUNCI }],
    babak: [{ sampai: 0, siklus: [{ jurus: 'Retakan di sayap', jenis: 'retak', naik: 1, ...KUNCI }, { jurus: 'Origin Drift', jenis: 'geser', naik: 1, ...KUNCI }] }], penutup: { jurus: 'Serangan terakhir', jenis: 'akhir', naik: 0, ...KUNCI } },
  /* Death throes. Tiap babak merebut satu crystal (sampai = bagian crystal yang belum direbut); penutup = menghitung tempat Ren jatuh. */
  { id: 'skyfall', nama: 'Skyfall', pembuka: [], babak: [{ sampai: 2 / 3, siklus: [{ jurus: 'Rebut Curve Crystal', jenis: 'selam', ...LANGIT }] }, { sampai: 1 / 3, siklus: [{ jurus: 'Rebut Root Crystal', jenis: 'akar', ...LANGIT }] }, { sampai: 0, siklus: [{ jurus: 'Rebut Vertex Crystal', jenis: 'puncak', datar: true, ...LANGIT }] }],
    penutup: { jurus: 'Ren jatuh', jenis: 'tolong', ...LANGIT } },
];
/* Pergantian skala di tengah pertarungan: lawan meraung, grid bergelombang, angka sumbu berganti. gaya: 'raung', 'sedot', 'hentak', atau 'pusaran' (bersama/gelombang-skala).
   lama = ms untuk raungan dan gelombangnya. Gaya per lawan DIPILIH j (2026-12-26); ?gelombang=<gaya> mencoba satu gaya di semua lawan. */
const GELOMBANG = { gaya: { shaman: 'sedot', raja: 'raung', wyvern: 'hentak', ksatria: 'pusaran', naga: 'pusaran', skyfall: 'sedot' }, lama: { panjang: { raung: 600, gelombang: 1900 }, pendek: { raung: 250, gelombang: 950 } } };
if (typeof module !== 'undefined') module.exports = { SKALA_Y, LEVEL_KECIL, CHECKPOINT, GELOMBANG }; else window.DATA_KAWAH = { SKALA_Y, LEVEL_KECIL, CHECKPOINT, GELOMBANG };
