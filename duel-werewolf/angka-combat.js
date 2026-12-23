/* =====================================================================
   ANGKA COMBAT · pertarungan Werewolf King
   ---------------------------------------------------------------------
   Semua angka pertarungan ada di berkas ini. Ubah di sini, tidak perlu
   menyentuh kode lain.
     damage : nyawa yang hilang sebelum dikali pengali tingkat kesulitan
     waktu  : detik untuk menjawab satu soal hitung cepat (QTE)
     operasi: jenis soal hitung cepat, '+' '−' '×' ':'
   Titik dan persamaan tiap serangan ada di soal.js.
   ===================================================================== */
'use strict';
const COMBAT = {
  // Pengali per tingkat: damage serangan raja dan waktu menjawab.
  tingkat: {
    mudah:  { nama: 'Mudah',  damageRaja: 0.6, waktu: 1.5 },
    normal: { nama: 'Normal', damageRaja: 1,   waktu: 1 },
    sulit:  { nama: 'Sulit',  damageRaja: 1.3, waktu: 0.75 },
  },
  pendekar: { nyawa: 100, nyawaUlangMin: 50 },              // nyawaUlangMin: nyawa minimal saat mulai lagi dari titik simpan
  raja: { nyawa: 300, batasFaseCakar: 0.5 },                // fase cakar mulai saat nyawa raja tinggal bagian ini
  hitungCepat: { tambah: [2, 12], kali: [2, 9] },           // rentang bilangan (tanda bisa negatif)

  serangan: {
    // --- raja, fase crossbow ---
    huntersMark:   { nama: 'Hunter’s Mark',  damage: 8,  waktu: 9,  operasi: ['+', '−'] },
    crimsonVolley: { nama: 'Crimson Volley', damage: 6,  waktu: 8,  operasi: ['−', '×', ':'], jumlahBola: 3 },
    // --- raja, fase cakar (siklus: terjang → cakar + hantam → gelombang → terjang …) ---
    savageLunge:   { nama: 'Savage Lunge',   damage: 10 },                                 // persamaan salah: tidak tertangkis
    rendingClaw:   { nama: 'Rending Claw',   damage: 8,  waktu: 9,  operasi: ['−'] },      // hindar 1
    gemCrusher:    { nama: 'Gem Crusher',    damage: 12, waktu: 12, operasi: ['−'] },      // hindar 2
    crescentClaw:  { nama: 'Crescent Claw',  damage: 12 },                                 // lompatan terlalu rendah
    jatuh:         { nama: 'Jatuh',          damage: 6 },                                  // lompatan terlalu tinggi
    // --- raja, Crimson Frenzy ---
    frenzyLunge:   { nama: 'Crimson Frenzy', damage: 12, waktu: 9,  operasi: ['−', '−', '+'] },   // 3 terjangan, operasi berurutan
    lastSlam:      { nama: 'Final Slam',     damage: 10 },   // lintasan terakhir lewat di bawah kristal (di atas kristal = jatuh)
    // --- pendekar ---
    arcReturn:     { nama: 'Arc Return',     damage: 15, bonusSemua: 5 },   // per bola; bonus bila semua bola kembali
    skyParry:      { nama: 'Sky Parry',      damage: 50 },   // Savage Lunge tertangkis
    risingSlash:   { nama: 'Rising Slash',   damage: [25, 25], waktu: 9, operasi: ['×', '×'] },   // satu tebasan per soal
    fallingSlash:  { nama: 'Falling Slash',  damage: 50 },   // melompati Crescent Claw lalu menebas
  },
  retakanKristal: 3,
  bantuanSetelahSalah: 2,   // setelah salah sebanyak ini pada jenis soal yang sama, satu pengecoh dihilangkan
};
