/* Semua angka Level 4 yang mudah diganti: urutan checkpoint, jenis soal, dan kelipatan skala. Urutan skala masih usulan. */
'use strict';
/* Nilai satu kotak yang enak dibaca di sumbu y. Mesin hanya memilih dari daftar ini. */
const SKALA_Y = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 25, 30, 40, 50, 100, 200];
/* Level 4 = empat level kecil yang bisa dimainkan sendiri-sendiri. Urutannya wajib: level terbuka setelah level sebelumnya tamat, dan fase Ren terbuka satu per satu. */
const LEVEL_KECIL = [
  { id: 'shaman', kode: '4-1', nama: 'Gema Shaman', belajar: 'Membaca dua akar', bagian: ['shaman'] },
  { id: 'raja', kode: '4-2', nama: 'Gema Werewolf', belajar: 'Menyusun persamaan lintasan', bagian: ['raja'] },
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
const SIKLUS_SKALA = 2;   // KEPUTUSAN j 2026-12-26: skala berganti tiap 1 siklus = sekian soal, di semua pertarungan. Serangan penutup tidak mengganti skala.
const KUNCI = { sx: [1], sy: [4], maks: [8, 80, 200] };   // skala awal Ren wujud naga dan berserk
const REN = { sx: [1, 2, 3], maks: [8, 80, 200] };        // skala Ren sesudahnya
const KEBAL = 3;   // jumlah lompatan saat Ren kebal; paling banyak 3 karena pijakannya empat dan tiap lompatan menghancurkan satu
const LANGIT = { sx: [1, 2, 3], maks: [8, 60, 150] };
const GEMA = { sx: [2, 3, 5], maks: [8, 80, 400] };       // skala tiga gema
const TIGA = { utuh: true, sx: [1, 2, 3, 5], maks: [12, 120, 400] };   // skala ksatria: lebih longgar karena serangan dan ketiga balasannya harus bulat bersama
const AWAL = { sx: [1], sy: [1, 2, 3, 4], maks: [5, 40, 100] };       // siklus pertama tiga gema
const SY_SERIGALA = [1, 2, 3, 4, 6, 9];   // lintasan selebar 6 kotak baru bulat bila tegaknya kelipatan 3 atau 9
const CHECKPOINT = [
  /* Boss Level 1: bola arwah dan teleport, lalu terbang dan melempar bola selam (a > 0). */
  { id: 'shaman', nama: 'Gema Shaman', susulan: 'Hindari tebasan dari belakang', pembuka: [{ jurus: 'Spirit Orb', jenis: 'akar', ...AWAL }, { jurus: 'Spirit Orb', jenis: 'akar', ...AWAL }, { jurus: 'Spirit Orb', jenis: 'akar', sx: [2], sama: true, maks: [8, 80, 400] }],
    babak: [{ sampai: 0.4, siklus: [{ jurus: 'Spirit Orb', jenis: 'akar', ...GEMA }] },
      { sampai: 0, nama: 'Shaman terbang', siklus: [{ jurus: 'Diving Orb', jenis: 'selam', ...GEMA }] }] },
  /* Boss Level 2 di satu platform besar (KEPUTUSAN j 2026-12-26): fase crossbow, lalu fase cakar, dengan alur Level 2 (werewolf.js). sampai 2/3 = nyawaFaseCakar di angka-combat.js.
     Rending Claw, Gem Crusher, dan Rising Slash tidak punya persamaan, jadi tidak ada di daftar ini; ketiganya selalu datang sesudah Savage Lunge. */
  { id: 'raja', nama: 'Gema Werewolf', pembuka: [{ jurus: 'Crimson Volley', jenis: 'bola', ...AWAL, sy: SY_SERIGALA }, { jurus: 'Crimson Volley', jenis: 'bola', ...AWAL, sy: SY_SERIGALA }],
    babak: [{ sampai: 2 / 3, siklus: [{ jurus: 'Crimson Volley', jenis: 'bola', ...GEMA }] },
      { sampai: 0, nama: 'Fase cakar', siklus: [{ jurus: 'Savage Lunge', jenis: 'terkam', ...GEMA }, { jurus: 'Crescent Claw', jenis: 'sabit', ...GEMA }] }] },
  /* Boss Level 3: melempar batu dari bukitnya, lalu terbang dan menukik. Rising Peak mengubah tinggi pijakan. */
  { id: 'wyvern', nama: 'Gema Wyvern', susulan: 'Hindari kibasan ekor', pembuka: [{ jurus: 'Boulder Toss', jenis: 'puncak', ...AWAL }, { jurus: 'Boulder Toss', jenis: 'puncak', ...AWAL }, { jurus: 'Boulder Toss', jenis: 'puncak', sx: [5], sama: true, maks: [8, 120, 900] }],
    babak: [{ sampai: 0.4, siklus: [{ jurus: 'Boulder Toss', jenis: 'puncak', ...GEMA, maks: [8, 120, 900] }] },
      { sampai: 0, nama: 'Wyvern mengudara', siklus: [{ jurus: 'Summit Dive', jenis: 'tukik', ...GEMA, maks: [8, 120, 900] }, { jurus: 'Boulder Toss', jenis: 'puncak', ...GEMA, maks: [8, 120, 900] }] }] },
  /* Tukar senjata: tiap serangan bisa dibalas katana, crossbow, atau staff (jenis 'tiga' di soal.js). Ketiga jurus memakai jenis soal yang sama; gerak = cara Ren melakukannya (gema.js).
     rendah: puncak serangan tidak melebihi ujung tongkat, jadi staff tidak bisa menembak: ia mengisi tenaga sambil melompati serangan (ide j 2026-12-26). */
  /* Urutannya membuat staff mengisi tenaga di satu dari tiga giliran. */
  { id: 'ksatria', nama: 'Ksatria naga', susulan: 'Hindari tebasan Ren', pembuka: [],
    babak: [{ sampai: 0, siklus: [['Ember Slash', 'tebas', true], ['Crater Leap', 'lompat'], ['Flame Burst', 'api']].map(([jurus, gerak, rendah]) => ({ jurus, gerak, rendah, jenis: 'tiga', ...TIGA })) }] },
  { id: 'naga', nama: 'Naga', susulan: 'Hindari kibasan ekor', pembuka: [{ jurus: 'Axis Lift', jenis: 'naik', naik: 2, ...KUNCI }],
    babak: [{ sampai: 0, siklus: [{ jurus: 'Dragon Rush', jenis: 'terjang', naik: 3, ...REN }, { jurus: 'Dragon Rush', jenis: 'tembak', naik: 3, ...REN }, { jurus: 'Dragon Rush', jenis: ['terjang', 'tembak'], naik: 3, ...REN }] }] },
  /* Origin Drift selalu soal kedua di siklusnya, supaya titik asal dan skala tidak berubah bersamaan. */
  { id: 'berserk', nama: 'Naga berserk', susulan: ['Hindari semburan api', 'Hindari sapuan cakar'], pembuka: [...Array(KEBAL).fill(0).map((_, i) => ({ jurus: 'Dragon Breath', jenis: 'lompat', kebal: true, naik: 1, ...(i < SIKLUS_SKALA ? KUNCI : REN) })), { jurus: 'Origin Drift', jenis: 'geser', naik: 1, ...REN }],
    babak: [{ sampai: 0, siklus: [{ jurus: 'Retakan di sayap', jenis: 'retak', naik: 1, ...REN }, { jurus: 'Origin Drift', jenis: 'geser', naik: 1, ...REN }] }], penutup: { jurus: 'Serangan terakhir', jenis: 'akhir', naik: 0, ...REN } },
  /* Death throes. Tiap babak merebut satu crystal (sampai = bagian crystal yang belum direbut); penutup = menghitung tempat Ren jatuh. */
  { id: 'skyfall', nama: 'Skyfall', pembuka: [], babak: [{ sampai: 2 / 3, siklus: [{ jurus: 'Rebut Curve Crystal', jenis: 'selam', ...LANGIT }] }, { sampai: 1 / 3, siklus: [{ jurus: 'Rebut Root Crystal', jenis: 'akar', ...LANGIT }] }, { sampai: 0, siklus: [{ jurus: 'Rebut Vertex Crystal', jenis: 'puncak', datar: true, ...LANGIT }] }],
    penutup: { jurus: 'Ren jatuh', jenis: 'tolong', ...LANGIT } },
];
/* Pergantian skala di tengah pertarungan: lawan meraung, grid bergelombang, angka sumbu berganti. gaya: 'raung', 'sedot', 'hentak', atau 'pusaran' (bersama/gelombang-skala).
   lama = ms untuk raungan dan gelombangnya. Gaya per lawan (kecuali wujud naga dan berserk, usulan) DIPILIH j (2026-12-26); ?gelombang=<gaya> mencoba satu gaya di semua lawan. */
const GELOMBANG = { gaya: { shaman: 'sedot', raja: 'raung', wyvern: 'hentak', ksatria: 'pusaran', naga: 'pusaran', berserk: 'pusaran', skyfall: 'sedot' }, lama: { raung: 600, gelombang: 1900 } };
if (typeof module !== 'undefined') module.exports = { SKALA_Y, LEVEL_KECIL, CHECKPOINT, GELOMBANG, SIKLUS_SKALA }; else window.DATA_KAWAH = { SKALA_Y, LEVEL_KECIL, CHECKPOINT, GELOMBANG, SIKLUS_SKALA };
