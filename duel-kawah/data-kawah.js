/* Semua angka Level 4 yang mudah diganti: urutan checkpoint, jenis soal, dan kelipatan skala. Urutan skala masih usulan. */
'use strict';
/* Nilai satu kotak yang enak dibaca di sumbu y. Mesin hanya memilih dari daftar ini. */
const SKALA_Y = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 25, 30, 40, 50, 100, 200];
/* Level 4 = empat level kecil yang bisa dimainkan sendiri-sendiri. Urutannya wajib: level terbuka setelah level sebelumnya tamat, dan fase Ren terbuka satu per satu. */
const LEVEL_KECIL = [
  { id: 'shaman', kode: '4-1', nama: 'Gema Shaman', belajar: 'Membaca dua akar', bagian: ['shaman'] },
  { id: 'raja', kode: '4-2', nama: 'Gema Werewolf', belajar: 'Membaca tempat jatuh', bagian: ['raja'] },
  { id: 'wyvern', kode: '4-3', nama: 'Gema Wyvern', belajar: 'Membaca titik puncak', bagian: ['wyvern'] },
  { id: 'ren', kode: '4-4', nama: 'Ren', belajar: 'Titik asal yang berubah', bagian: ['ksatria', 'naga', 'berserk'] },
];
/* CHECKPOINT: satu entri per bagian. soal: satu entri per persamaan. jenis = jenis soal di soal.js (boleh daftar, dipilih acak).
   sx = kelipatan mendatar yang boleh. sama: gambar soal sebelumnya dipakai lagi. sy = kelipatan tegak yang boleh (kosong = semua SKALA_Y).
   maks = batas |a|, |b|, |c|. naik = tinggi sumbu x di atas pijakan, dalam kotak. Tiap gema mulai dari skala 1 supaya perubahan skalanya terlihat. */
const KUNCI = { sx: [1], sy: [4], maks: [8, 80, 200] };   // skala Ren wujud naga tidak berubah
const CHECKPOINT = [
  { id: 'shaman', nama: 'Gema Shaman', soal: [{ jenis: 'akar', sx: [1], sy: [1, 2, 3, 4], maks: [5, 24, 45] }, { jenis: 'akar', sx: [2], sama: true, maks: [5, 48, 180] }, { jenis: 'akar', sx: [2, 3], maks: [5, 60, 250] }, { jenis: 'akar', sx: [3, 5], maks: [5, 60, 300] }] },
  { id: 'raja', nama: 'Gema Werewolf', soal: [{ jenis: 'jatuh', sx: [1], sy: [1, 2, 3, 4], maks: [5, 24, 60] }, { jenis: 'jatuh', sx: [2], sama: true, maks: [5, 48, 240] }, { jenis: 'jatuh', sx: [2, 3], maks: [5, 40, 200] }, { jenis: 'jatuh', sx: [3, 5], maks: [5, 60, 300] }] },
  { id: 'wyvern', nama: 'Gema Wyvern', soal: [{ jenis: 'puncak', sx: [1], sy: [1, 2, 3, 4], maks: [5, 24, 60] }, { jenis: 'puncak', sx: [5], sama: true, maks: [5, 80, 400] }, { jenis: 'puncak', sx: [2, 3, 5], maks: [5, 60, 250] }, { jenis: 'puncak', sx: [5, 10], maks: [5, 80, 500] }] },
  { id: 'ksatria', nama: 'Ksatria naga', nyawa: '100–70%', soal: [{ jenis: 'akar', sx: [2, 3, 5], maks: [5, 60, 250] }, { jenis: 'jatuh', sx: [2, 3, 5], maks: [5, 60, 300] }, { jenis: 'puncak', sx: [5, 10], maks: [3, 80, 500] }] },
  { id: 'naga', nama: 'Naga', nyawa: '70–30%', soal: [{ jenis: 'naik', naik: 2, ...KUNCI }, { jenis: 'terjang', naik: 3, ...KUNCI }, { jenis: 'tembak', naik: 3, ...KUNCI }, { jenis: ['terjang', 'tembak'], naik: 3, ...KUNCI }] },
  { id: 'berserk', nama: 'Naga berserk', nyawa: '30–0%', soal: [{ jenis: 'geser', naik: 1, ...KUNCI }, { jenis: 'retak', naik: 1, ...KUNCI }, { jenis: 'akhir', naik: 1, ...KUNCI }] },
];
if (typeof module !== 'undefined') module.exports = { SKALA_Y, LEVEL_KECIL, CHECKPOINT }; else window.DATA_KAWAH = { SKALA_Y, LEVEL_KECIL, CHECKPOINT };
