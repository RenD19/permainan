/* =====================================================================
   ANGKA MULTIPLAYER · Co-op dan Time Attack Werewolf King
   ---------------------------------------------------------------------
   Angka yang hanya berlaku saat bermain bersama. Damage dan waktu lain
   tetap dibaca dari ../duel-werewolf/angka-combat.js.
   Waktu dalam detik.
   ===================================================================== */
'use strict';
const MULTI = {
  pemain: [   // warna dan tanda tiap pemain
    { warna: '#f2b63c', tanda: '●' }, { warna: '#5ec4e8', tanda: '▲' }, { warna: '#e88bd0', tanda: '■' }, { warna: '#a6e06a', tanda: '◆' },
  ],
  lomba: {
    pikirGratis: { mudah: 90, normal: 60, sulit: 45 },   // jam berhenti selama ini di tiap persamaan
    batasHitung: 20,          // hitung cepat dianggap salah setelah ini
    tambahanSalah: 30,        // tiap jawaban salah
    setelahDiperbaiki: 15,    // tambahan untuk persamaan yang diperbaiki di akhir (menggantikan 30)
    bolaPerVolley: 2,
    jumlahVolley: 2,
    lajuAdegan: 2.5,          // adegan pergantian fase diputar secepat ini
    simpanRekor: 5,           // rekor terbaik yang disimpan per nama dan tingkat
  },
  coop: {
    // nyawa raja = nyawa solo × pengali; urutan: 2, 3, 4 pemain
    nyawaSolo: { crossbow: 150, cakar: 200 },
    pengaliNyawa: { 2: 1.6, 3: 2.2, 4: 2.8 },
    nyawaBangkit: 50,         // nyawa pendekar setelah bangkit dari berlutut
    bolaPerPemain: 2,
    serangan: {               // damage ke raja, per pemain
      arcReturn: { damage: 20, bonusSemua: 10 },
      shadowTwin: { damage: 50 },
      risingSlash: { damage: 25 },
      crescentClaw: { damage: 50 },
    },
    salahMenunjukAsli: 0.5,   // Shadow Twin di Sulit: damage tangkisan bila pemain salah menentukan raja asli
    gantiPilihan: 1,          // kesempatan mengganti pilihan di langkah Cocokkan
    bantuanSetelahSalah: 2,   // semua pemain salah sebanyak ini berturut-turut: satu pengecoh hilang di semua panel
    bantuanCrossedFinish: 2,  // Crossed Finish: tiap salah, satu pengecoh pemain itu hilang, paling banyak sekian
  },
};
