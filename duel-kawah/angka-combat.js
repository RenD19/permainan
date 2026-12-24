/* =====================================================================
   ANGKA COMBAT · Level 4 (Gema Shaman, Gema Werewolf, Gema Wyvern, Ren)
   ---------------------------------------------------------------------
   USULAN, belum diputuskan dan belum dipakai halaman coba.
   Semua angka pertarungan ada di berkas ini. Ubah di sini, tidak perlu
   menyentuh kode lain. Urutan level, jumlah soal, dan skala ada di
   data-kawah.js.
     damage : nyawa yang hilang sebelum dikali pengali tingkat kesulitan
     waktu  : detik untuk menjawab satu soal hitung cepat
     operasi: jenis tiap soal hitung cepat, '+' '−' '×' ':'
   ===================================================================== */
'use strict';
const COMBAT = {
  // Sama dengan Level 1–3.
  tingkat: {
    mudah:  { nama: 'Mudah',  damageMusuh: 0.6, waktu: 1.5 },
    normal: { nama: 'Normal', damageMusuh: 1,   waktu: 1 },
    sulit:  { nama: 'Sulit',  damageMusuh: 1.3, waktu: 0.75 },
  },
  pendekar: { nyawa: 100 },   // penuh lagi di awal tiap bagian

  /* Musuh. sampai: bagian nyawa saat bagian itu selesai (0 = kalah).
     Damage pendekar per soal = nyawa bagian ÷ jumlah soal, jadi batas fase selalu jatuh tepat setelah satu soal. */
  musuh: {
    shaman:  { nama: 'Gema Shaman',   nyawa: 120 },
    raja:    { nama: 'Gema Werewolf', nyawa: 120 },
    wyvern:  { nama: 'Gema Wyvern',   nyawa: 120 },
    ren:     { nama: 'Ren', nyawa: 300, boss: true },
  },
  bagian: {
    // salah: persamaan balasan keliru. balas: satu soal hitung cepat keliru.
    shaman:  { musuh: 'shaman', mulai: 1,   sampai: 0,   salah: 12, balas: 4 },
    raja:    { musuh: 'raja',   mulai: 1,   sampai: 0,   salah: 12, balas: 4 },
    wyvern:  { musuh: 'wyvern', mulai: 1,   sampai: 0,   salah: 12, balas: 4 },
    ksatria: { musuh: 'ren',    mulai: 1,   sampai: 0.7, salah: 14, balas: 5 },
    naga:    { musuh: 'ren',    mulai: 0.7, sampai: 0.3, salah: 14, balas: 5 },
    berserk: { musuh: 'ren',    mulai: 0.3, sampai: 0,   salah: 16, balas: 5 },
  },

  /* Senjata menurut jenis soal. hitung: jumlah soal hitung cepat. Damage totalnya sama, jadi memilih senjata berarti memilih cara menghitung.
     Terjangan hanya bisa ditangkis katana; dengan crossbow pendekar menghindar dulu, lalu menembak. */
  senjata: {
    akar:    { pakai: 'katana',   hitung: 2, saat: 'tebas' },
    jatuh:   { pakai: 'crossbow', hitung: 2, saat: 'isi' },
    puncak:  { pakai: 'staff',    hitung: 2, saat: 'charge' },
    naik:    { pakai: 'katana',   hitung: 2, saat: 'tebas' },
    terjang: { pakai: 'katana',   hitung: 2, saat: 'tebas' },
    tembak:  { pakai: 'crossbow', hitung: 2, saat: 'hindar' },
    geser:   { pakai: 'katana',   hitung: 2, saat: 'tebas' },
    retak:   { pakai: 'staff',    hitung: 2, saat: 'charge' },
    akhir:   { pakai: 'ultimate', hitung: 3, saat: 'charge' },   // tiga crystal, satu soal per crystal
  },
  hitungCepat: { waktu: 9, tambah: [2, 12], kali: [2, 9], operasi: ['+', '×'] },   // menjumlah dan mengalikan dua akar

  /* Bantuan Nenek Parabela */
  nenek: {
    salahSoal: 2,     // salah sebanyak ini di satu soal: angka soal berganti dan langkah membaca dipandu, supaya menebak sampai habis tidak berhasil
    tumbang: 2,       // tumbang sebanyak ini di bagian yang sama: langkah membaca serangan dipandu
    tumbangLagi: 4,   // tumbang sebanyak ini: satu pengecoh juga dicoret sejak awal
    benarLepas: 2,    // benar pada pilihan pertama sebanyak ini berturut-turut: panduan dilepas
  },
};
if (typeof module !== 'undefined') module.exports = COMBAT;
