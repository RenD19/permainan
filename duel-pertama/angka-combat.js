/* =====================================================================
   ANGKA COMBAT · Level 1 (latihan, Goblin Archer, Goblin Petarung, Goblin Shaman)
   ---------------------------------------------------------------------
   Semua angka pertarungan ada di berkas ini. Ubah di sini, tidak perlu
   menyentuh kode lain. Titik dan persamaan tiap serangan ada di soal.js.
     damage : nyawa yang hilang
     waktu  : detik untuk menjawab satu soal hitung cepat
   ===================================================================== */
'use strict';
const COMBAT = {
  // Pengali per tingkat: damage serangan musuh dan waktu menjawab (sama dengan Werewolf King). ?tingkat=mudah|normal|sulit
  tingkat: {
    mudah:  { nama: 'Mudah',  damageMusuh: 0.6, waktu: 1.5 },
    normal: { nama: 'Normal', damageMusuh: 1,   waktu: 1 },
    sulit:  { nama: 'Sulit',  damageMusuh: 1.3, waktu: 0.75 },
  },
  pendekar: { nyawa: 100, nyawaMinArcher: 1 },   // latihan: Goblin Archer tidak bisa menumbangkan pendekar

  /* Musuh */
  archer:   { lompatan: 3, panah: 5 },
  petarung: { nyawa: 150, titikSimpan: 75, gelombang: 25, balasan: 8 },   // titikSimpan: nyawa goblin saat "Coba lagi", bila sudah serendah itu
  shaman:   { nyawa: 300, faseSihir: 200, faseMurka: 80, sisaTerakhir: 10,   // sisaTerakhir: dihabisi ULTIMATE tak terkendali
              // Fase murka: shaman jatuh setelah menerima damage tangkisan sebanyak ini (bonus kombo tidak dihitung).
              jatuhSetelah: 40,     // 40 = dua tangkisan
              jatuhLagi: 20,        // bila ia sempat terbang lagi
              gelombang: 25, bolaArwah: 25, apiArwah: 25, balasan: 10, sambutan: 10 },   // sambutan: tebasan setelah teleport (fase sihir)

  /* Pendekar */
  // Persamaan (25) sama berharganya dengan tiga hitung cepat (8 + 8 + 9)
  tebasanJatuh: 25,          // persamaan benar: mendarat di kaki musuh
  tebas: [8, 8, 9],          // tiga soal hitung cepat
  tangkis: { sihir: 35, murka: 20 },   // persamaan benar: bola arwah berbalik. murka × 2 = jatuhSetelah
  ultimate: { dasar: 50, charge: [15, 15, 20] },   // meteor = dasar + charge 3; charge 1 dan 2 = terjang dan terjang balik
  ultimateLiar: [30, 30, 40],   // crystal lepas kendali: terjang, terjang balik, meteor (selalu menghabisi shaman)

  /* Kombo (sama di Level 1 dan Level 2) */
  kombo: {
    maks: 8, persamaanBenar: 2, persamaanSalah: -2, hitungBenar: 1, hitungSalah: -1,
    // Sebelum crystal didapat: tambahan damage tiap serangan yang kena. SEMENTARA, belum diputuskan.
    bonus: [{ mulai: 8, damage: 4 }, { mulai: 4, damage: 2 }],
  },

  waktu: { tebas: 8.8, hindar: 8.8, sambutan: 8.8, archer: 8.8, charge: 12 },
  bulletTime: 0.1,   // laju adegan saat shaman menyambut (waktu menjawab tidak ikut melambat)
  hitungCepat: { tambah: [2, 12], kali: [2, 5] },   // rentang bilangan (tanda bisa negatif)

  /* Bantuan Nenek Parabela */
  rekapKuat: 0.8,   // layar akhir: bagian benar pada percobaan pertama supaya sebuah kemampuan disebut kuat
  nenek: { tumbangNaik: 1, salahNaik: 2, benarTurun: 2, mahir: 2, contohBaruSetelah: 3 },
};
