/* =====================================================================
   ANGKA COMBAT · Level 3: Mountain Hawk, Griffin, Mountain Wyvern
   ---------------------------------------------------------------------
   Semua angka pertarungan ada di berkas ini. Ubah di sini, tidak perlu
   menyentuh kode lain.
     damage : nyawa yang hilang sebelum dikali pengali tingkat kesulitan
     waktu  : detik untuk menjawab satu soal hitung cepat (QTE)
     operasi: jenis tiap soal hitung cepat, '+' '−' '×' ':'
   Medan, titik, dan persamaan ada di soal.js.
   ===================================================================== */
'use strict';
const COMBAT = {
  // Pengali per tingkat: damage serangan musuh dan waktu menjawab.
  tingkat: {
    mudah:  { nama: 'Mudah',  damageMusuh: 0.6, waktu: 1.5 },
    normal: { nama: 'Normal', damageMusuh: 1,   waktu: 1 },
    sulit:  { nama: 'Sulit',  damageMusuh: 1.3, waktu: 0.75 },
  },
  pendekar: { nyawa: 100, nyawaUlangMin: 60 },              // nyawaUlangMin: nyawa minimal saat mulai lagi dari titik simpan
  musuh: {                                                  // batas: bagian nyawa saat babak kedua dimulai
    hawk:    { nama: 'Mountain Hawk',   nyawa: 120, batas: 0.4, kombo: 4 },               // kombo: isi kombo tertinggi melawan musuh ini, terbawa ke musuh berikutnya
    griffin: { nama: 'Griffin',         nyawa: 180, batas: 0.5 },
    wyvern:  { nama: 'Mountain Wyvern', nyawa: 240, batas: 0.5, sisaPenutup: 12, boss: true },   // boss: nyawanya di bar di atas arena; sisaPenutup: nyawa terkunci untuk soal staff
  },
  hitungCepat: { tambah: [2, 12], kali: [2, 9] },           // rentang bilangan (tanda bisa negatif)

  serangan: {
    // --- Mountain Hawk ---
    featherVolley: { nama: 'Feather Volley', damage: 7,  waktu: 9, operasi: ['−', '×'] },
    diveStrike:    { nama: 'Dive Strike',    damage: 12, balas: 12 },            // balas: damage ke musuh bila tertangkis
    // --- Griffin ---
    talonRush:     { nama: 'Talon Rush',     damage: 8,  waktu: 9, operasi: ['+', ':'], balas: 14 },            // dari tanah, atau dari udara bila pendekar di atas pijakan
    wingGust:      { nama: 'Wing Gust' },                                        // hanya mendorong
    skyPounce:     { nama: 'Sky Pounce',     damage: 12, balas: 14 },
    summitTremor:  { nama: 'Summit Tremor', siklus: 2 },                         // kekuatan wyvern dari puncak: medan berubah tiap sekian siklus (1 siklus = serangan Griffin + serangan pendekar)
    // --- Mountain Wyvern ---
    risingPeak:    { nama: 'Rising Peak' },                                      // hanya mengubah medan
    boulderToss:   { nama: 'Boulder Toss',   damage: 12, balas: 12 },
    stoneBarrier:  { nama: 'Stone Barrier' },                                    // hanya mengubah medan
    summitDive:    { nama: 'Summit Dive',    damage: 14, balas: 16 },
    // --- balasan musuh saat persamaan serangan pendekar keliru ---
    balasan:       { nama: 'Balasan',        damage: 8 },
    // --- pendekar ---
    katana:        { nama: 'Vertex Slash',   damage: 36 },
    crossbow:      { nama: 'Lunar Volley',   damage: [10, 10, 10], penanda: 6 }, // penanda: bonus bila titik penanda langsung benar
  },
  // Kombo: jawaban benar/salah menaikkan atau menurunkan meteran (0 sampai maks). Tidak dipakai di penutup Staff of Vertex.
  kombo: { maks: 8, persamaanBenar: 2, persamaanSalah: -2, hitungBenar: 1, hitungSalah: -1,   // hitungan: hitung cepat, membaca puncak, dan penanda crossbow
    ultimateGagal: 4,     // isi kombo setelah ULTIMATE dengan persamaan salah
    ulang: 4 },           // isi kombo saat mulai lagi dari titik simpan
  // ULTIMATE dengan katana: damage meteor = dasar, ditambah tiap soal charge yang benar (terjang, terjang balik, meteor). Paling besar dua Vertex Slash.
  ultimate: { dasar: 36, charge: [10, 10, 16], waktu: 12 },
  rekapKuat: 0.8,     // layar menang: bagian benar pada percobaan pertama supaya sebuah kemampuan disebut kuat
  soalBaca: 2,        // Hawk: banyaknya soal yang cukup membaca puncak dan tanda a, sebelum besar a ikut diuji
  bacaSendiri: 2,     // Griffin dan Wyvern: tiap sekian giliran serang, puncaknya tidak diberikan dan siswa membacanya dari sumbu
  bebasSenjata: 0.8,  // peluang mendahulukan sasaran yang bisa diserang dengan katana maupun crossbow
  boulderKena: 0.4,   // bagian lemparan Boulder Toss yang tepat mengarah ke pendekar
  bantuanLangkah: 2,  // setelah salah sebanyak ini, langkah dari Origin Stone ke x puncak dihitungkan di lantai
  bantuanIsian: 2,   // setelah salah sebanyak ini, isian nilai a diganti langkah hitung + pilihan
};
