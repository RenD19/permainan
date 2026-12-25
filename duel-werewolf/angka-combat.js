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
  raja: { nyawa: 350, nyawaFaseCakar: 200,                  // fase cakar mulai saat nyawa raja tinggal segini
    pulihSaatTumbang: false },                              // true: nyawa raja kembali ke awal fase setiap kali pendekar tumbang
  // Musuh biasa sebelum raja (kawanan.js). Nyawanya tidak pulih saat pendekar tumbang.
  kawanan: {
    direwolf:  { nama: 'Dire Wolf',  nyawa: 90 },
    moonguard: { nama: 'Moon Guard', nyawa: 90 },
  },
  hitungCepat: { tambah: [2, 12], kali: [2, 9] },           // rentang bilangan (tanda bisa negatif)

  // Kombo: jawaban benar/salah menaikkan atau menurunkan meteran (0 sampai maks). Tidak dipakai di Crimson Frenzy.
  kombo: { maks: 8, kawanan: 4,   // kawanan: isi kombo tertinggi melawan Dire Wolf dan Moon Guard, terbawa ke raja
     persamaanBenar: 2, persamaanSalah: -2, hitungBenar: 1, hitungSalah: -1,
    ultimateGagal: 4,     // isi kombo setelah ULTIMATE dengan persamaan salah
    ulang: 4 },           // isi kombo saat mulai lagi dari titik simpan
  // ULTIMATE saat Crescent Claw: damage = dasar + tambahan tiap soal charge yang benar (terjang, terjang balik, meteor)
  ultimate: { dasar: 50, charge: [15, 15, 20], waktu: 12 },

  serangan: {
    // --- Dire Wolf ---
    moonlitPounce: { nama: 'Moonlit Pounce', damage: 12 },                                 // persamaan salah: terserempet
    underSlash:    { nama: 'Under Slash',    damage: 20 },                                 // pendekar: persamaan benar
    pursuitSlash:  { nama: 'Pursuit Slash',  damage: 10, waktu: 9,  operasi: ['+', '−'] }, // pendekar: tebasan kedua
    // --- Moon Guard ---
    halfMoon:      { nama: 'Half-Moon Barrier', damage: 12 },                              // persamaan salah: terpental, atau mendarat terlalu jauh
    shieldBash:    { nama: 'Shield Bash',    damage: 8,  waktu: 9,  operasi: ['−'] },      // hindar, mulai giliran 2
    backSlash:     { nama: 'Back Slash',     damage: 20 },                                 // pendekar: persamaan benar
    twinSlash:     { nama: 'Twin Slash',     damage: 10, waktu: 9,  operasi: ['−', '×'] }, // pendekar: tebasan kedua
    // --- raja, fase crossbow ---
    huntersMark:   { nama: 'Hunter’s Mark',  damage: 8,  waktu: 9,  operasi: ['+', '−'] },
    crimsonVolley: { nama: 'Crimson Volley', damage: 6,  waktu: 8,  operasi: ['−', '×', ':'], jumlahBola: 3, bolaSaatSalah: 1 },   // bolaSaatSalah: jumlah bola bila persamaannya salah
    // --- raja, fase cakar (siklus: terjang → cakar + hantam → gelombang → terjang …) ---
    savageLunge:   { nama: 'Savage Lunge',   damage: 10 },                                 // persamaan salah: tidak tertangkis
    rendingClaw:   { nama: 'Rending Claw',   damage: 8,  waktu: 9,  operasi: ['−'] },      // hindar 1
    gemCrusher:    { nama: 'Gem Crusher',    damage: 12, waktu: 12, operasi: ['−'] },      // hindar 2
    crescentClaw:  { nama: 'Crescent Claw',  damage: 12 },                                 // lompatan terlalu rendah
    jatuh:         { nama: 'Jatuh',          damage: 6 },                                  // lompatan terlalu tinggi
    // --- raja, Crimson Frenzy ---
    frenzyLunge:   { nama: 'Crimson Frenzy', damage: 12, waktu: 9,  operasi: ['−', '−', '+'] },   // 3 terjangan, operasi berurutan
    lastSlam:      { nama: 'Final Slam',     damage: 10 },   // lintasan terakhir lewat di bawah crystal (di atas crystal = jatuh)
    // --- pendekar ---
    arcReturn:     { nama: 'Arc Return',     persamaan: 20, damage: 10 },   // persamaan: begitu persamaannya benar; damage: per bola yang kembali
    skyParry:      { nama: 'Sky Parry',      damage: 50 },   // Savage Lunge tertangkis
    risingSlash:   { nama: 'Rising Slash',   damage: [25, 25], waktu: 9, operasi: ['×', '×'] },   // satu tebasan per soal
    fallingSlash:  { nama: 'Falling Slash',  damage: 50 },   // melompati Crescent Claw lalu menebas
  },
  retakanKristal: 3,
  rekapKuat: 0.8,           // layar akhir: bagian soal yang langsung benar supaya sebuah kemampuan disebut kuat
  bantuanSetelahSalah: 2,   // setelah salah sebanyak ini pada jenis soal yang sama, satu pengecoh dihilangkan
};
