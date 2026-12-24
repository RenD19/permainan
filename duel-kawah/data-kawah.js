/* Semua angka Level 4 yang mudah diganti: urutan checkpoint, jenis soal, dan kelipatan skala. Urutan skala masih usulan. */
'use strict';
/* Nilai satu kotak yang enak dibaca di sumbu y. Mesin hanya memilih dari daftar ini. */
const SKALA_Y = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 25, 30, 40, 50, 100, 200];
/* soal: satu entri per persamaan. jenis = yang dibaca dari serangan. sx = kelipatan mendatar yang boleh. sama: gambar soal sebelumnya dipakai lagi.
   sy = kelipatan tegak yang boleh (kosong = semua SKALA_Y). maks = batas |a|, |b|, |c|. */
const CHECKPOINT = [
  { id: 'shaman', nama: 'Gema Shaman', soal: [{ jenis: 'akar', sx: [1], sy: [1, 2, 3, 4], maks: [5, 24, 45] }, { jenis: 'akar', sx: [2], sama: true, maks: [5, 48, 180] }] },
  { id: 'raja', nama: 'Gema Raja', soal: [{ jenis: 'jatuh', sx: [2], maks: [5, 40, 150] }, { jenis: 'jatuh', sx: [2, 3], maks: [5, 40, 200] }] },
  { id: 'wyvern', nama: 'Gema Wyvern', soal: [{ jenis: 'puncak', sx: [5], maks: [5, 60, 250] }, { jenis: 'puncak', sx: [2, 3, 5], maks: [5, 60, 250] }] },
  { id: 'ksatria', nama: 'Ren, wujud ksatria', soal: [{ jenis: 'akar', sx: [2, 3, 5], maks: [5, 60, 250] }, { jenis: 'jatuh', sx: [2, 3, 5], maks: [5, 60, 300] }, { jenis: 'puncak', sx: [5, 10], maks: [3, 80, 500] }] },
  { id: 'naga', nama: 'Ren, wujud naga', soal: [{ jenis: 'terendah', sx: [2, 5], maks: [5, 60, 300] }, { jenis: 'terendah', sx: [10], maks: [5, 100, 600] }] },
];
if (typeof module !== 'undefined') module.exports = { SKALA_Y, CHECKPOINT }; else window.DATA_KAWAH = { SKALA_Y, CHECKPOINT };
