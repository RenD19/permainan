/* =====================================================================
   ANGKA COMBAT · Level 4 (Gema Shaman, Gema Werewolf, Gema Wyvern, Ren)
   ---------------------------------------------------------------------
   USULAN, belum diputuskan. Dipakai halaman coba.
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

  /* Katana dan crossbow: damage = dasar, ditambah bila hitung cepatnya (tebas atau isi) benar. Keliru tidak mengurangi nyawa karena lawan tidak
     sedang menyerang. Nyawa hanya hilang di hitungan menghindar: 'hindar' dan susulan lawan. */
  pukulan: { dasar: 28, tepat: 4 },
  /* Staff of Vertex: damage = dasar, ditambah tiap soal Vertex Charge yang benar. Soalnya diambil dari persamaan yang sedang dikerjakan
     (vertexCharge di panduan.js). Keliru tidak mengurangi nyawa karena lawan tidak sedang menyerang. */
  staff: { dasar: 24, charge: [6, 6], waktu: 12 },

  sisaPenutup: 12,   // nyawa yang tersisa bila pukulan biasa cukup untuk mengalahkan lawan yang masih punya serangan penutup (Ren berserk)

  /* Musuh. Serangan berjalan terus sampai nyawanya habis; batas babak tiap gema ada di data-kawah.js (sampai). */
  musuh: {
    shaman:  { nama: 'Gema Shaman',   nyawa: 150 },
    raja:    { nama: 'Gema Werewolf', nyawa: 240, nyawaFaseCakar: 160 },   // fase cakar mulai saat nyawanya tinggal segini (= sampai di data-kawah.js)
    wyvern:  { nama: 'Gema Wyvern',   nyawa: 150 },
    ren:     { nama: 'Ren', nyawa: 360, boss: true },
  },
  bagian: {
    // mulai, sampai: bagian nyawa musuh di awal dan akhir bagian. salah: persamaan balasan keliru. balas: satu soal menghindar keliru.
    shaman:  { musuh: 'shaman', mulai: 1,   sampai: 0,   salah: 12, balas: 4 },
    raja:    { musuh: 'raja',   mulai: 1,   sampai: 0,   salah: 8 },    // lebih kecil karena persamaan keliru selalu diikuti hitungan lagi. Serangan lainnya: werewolf di bawah
    wyvern:  { musuh: 'wyvern', mulai: 1,   sampai: 0,   salah: 12, balas: 4 },
    ksatria: { musuh: 'ren',    mulai: 1,         sampai: 210 / 360, salah: 14, balas: 5 },   // 150 nyawa: cukup panjang untuk mencoba ketiga senjata dan bonusnya
    naga:    { musuh: 'ren',    mulai: 210 / 360, sampai: 90 / 360,  salah: 14, balas: 5 },
    berserk: { musuh: 'ren',    mulai: 90 / 360,  sampai: 0,         salah: 14, balas: 5, lava: 10 },   // lava: jatuh ke lava saat Ren kebal
    skyfall: { musuh: 'ren',    mulai: 0,   sampai: 0,   salah: 10, balas: 0, crystal: 3 },   // crystal: jumlah yang direbut; soal terakhir tanpa damage
  },

  /* Serangan Gema Werewolf, nama dan urutannya sama dengan Werewolf King Level 2 (werewolf.js). damage = nyawa pendekar, kecuali yang ditandai. */
  werewolf: {
    // fase crossbow
    huntersMark:   { nama: 'Hunter’s Mark',  damage: 4, waktu: 9, operasi: ['+', '−'] },
    crimsonVolley: { nama: 'Crimson Volley', damage: 3, waktu: 9, operasi: ['×', '−', '+'], jumlahBola: 3, bolaSaatSalah: 1,   // bolaSaatSalah: jumlah bola bila persamaannya keliru
      persamaan: 22, damageBalik: 6 },          // nyawa Werewolf: persamaan tepat, lalu tiap bola yang ditangkis
    // fase cakar
    skyParry:      { damage: 40 },              // nyawa Werewolf: Savage Lunge tertangkis
    rendingClaw:   { nama: 'Rending Claw',   damage: 4, waktu: 9,  operasi: ['−'] },
    gemCrusher:    { nama: 'Gem Crusher',    damage: 6, waktu: 11, operasi: ['+', '−'] },
    risingSlash:   { nama: 'Rising Slash',   damage: [20, 20], waktu: 9, operasi: ['×'] },   // nyawa Werewolf, satu tebasan per soal; keliru = ditepis tanpa kehilangan nyawa
    fallingSlash:  { damage: 40 },              // nyawa Werewolf: Crescent Claw dilompati
    jatuh:         { damage: 6 },               // lompatan Crescent Claw terlalu tinggi
  },

  /* Senjata menurut jenis soal. saat: hitung cepat milik pendekar: sebelum memilih (hindar), sebelum melompat (charge), atau sesudah persamaannya tepat. Sesudah itu lawan
     membalas satu kali (susulan di data-kawah.js). Terjangan hanya bisa ditangkis katana; dengan crossbow pendekar menghindar dulu. */
  senjata: {
    akar:    { pakai: 'katana',   saat: 'tebas' },
    selam:   { pakai: 'katana',   saat: 'tebas' },
    jatuh:   { pakai: 'crossbow', saat: 'isi' },
    lontar:  { pakai: 'crossbow', saat: 'isi' },      // tukar senjata: bola dari crystal ke akar asal serangan
    pantul:  { pakai: 'staff',    saat: 'charge' },   // tukar senjata: bola dari ujung tongkat ke puncak serangan
    isi:     { pakai: 'staff',    saat: 'simpan' },   // tukar senjata: serangan rendah, staff mengisi tenaga sambil melompati serangan
    bola:    { pakai: 'katana' },   // Gema Werewolf: hitungannya diatur werewolf
    terkam:  { pakai: 'katana' },
    sabit:   { pakai: 'katana' },
    puncak:  { pakai: 'staff',    saat: 'charge' },
    tukik:   { pakai: 'katana',   saat: 'tebas' },    // terjangan: hanya katana
    naik:    { pakai: 'katana',   saat: 'tebas' },
    terjang: { pakai: 'katana',   saat: 'tebas' },
    tembak:  { pakai: 'crossbow', saat: 'hindar' },
    lompat:  { pakai: 'katana' },   // fase kebal: hanya melompat, tanpa hitung cepat dan tanpa damage ke Ren
    geser:   { pakai: 'katana',   saat: 'tebas' },
    retak:   { pakai: 'staff',    saat: 'charge' },
    tolong:  { pakai: 'katana' },   // soal terakhir Skyfall
    akhir:   { pakai: 'ultimate', saat: 'ultimate', hitung: 3 },   // tiga crystal; crystal terisi bila hitungannya benar, keliru diganti soal baru tanpa kehilangan nyawa
  },
  /* Tukar senjata (soal jenis 'tiga'). Serangan tepat mengisi crystal senjata yang dipakai. Setelah ketiganya terisi, tombol ULTIMATE siap:
     serangan itu mendapat tambahan damage ini, lalu ketiganya kosong lagi. ULTIMATE yang keliru tidak mengosongkan crystal. */
  tukar: { ultimate: 30,
    simpan: { dasar: 24, charge: [8, 8] } },   // Charge dengan staff, di serangan mana pun: persamaan tepat menyimpan damage dasar, ditambah tiap hitungan charge yang benar, untuk serangan tepat berikutnya. Tidak menumpuk.
  imbalanKebal: 1,   // crystal ULTIMATE yang langsung terisi bila semua lompatan saat Ren kebal tepat; tiap crystal terisi = satu soal ULTIMATE berkurang
  hitungCepat: { waktu: 9, tambah: [2, 12], kali: [2, 9], operasi: ['+', '×'] },   // menjumlah dan mengalikan dua akar

  /* Bantuan Nenek Parabela */
  nenek: {
    salahBerturut: 2, // persamaan keliru sebanyak ini berturut-turut: langkah membaca serangan dipandu
    tumbang: 2,       // tumbang sebanyak ini di bagian yang sama: dipandu sejak serangan pertama
    tumbangLagi: 4,   // tumbang sebanyak ini: satu pengecoh juga dicoret sejak awal
    benarLepas: 2,    // tepat sebanyak ini berturut-turut: panduan dilepas
  },
};
if (typeof module !== 'undefined') module.exports = COMBAT;
