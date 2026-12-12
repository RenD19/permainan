/* =====================================================================
   DAFTAR MUSUH · Level 2: Sarang Kobold
   Dimuat oleh index.html?level=2. Formatnya sama dengan musuh.js (Level 1);
   panduan lengkap ada di README.md.

   Fitur yang dipakai di sini:
   - proyektil 'baut' / 'cakar' (dan versi raja 'baut-raja' / 'cakar-raja')
   - sprite.serang2 + serangan[].animasi: 'serang2' → animasi serangan kedua (Raja: busur silang)
   - serangan[].senjata → proyektil untuk serangan itu saja
   - gali: { nama, area, garis, gaya } → teks dan efek serangan gali ('api' | 'baut' | 'cakar' | 'bulan')
   ===================================================================== */
window.MUSUH = [];

/* Teks khusus Level 2 (judul, lokasi, panduan "Cara bertarung"). Yang tidak diisi memakai teks Level 1. */
window.TEKS_LEVEL = {
  judul: ['Sarang', 'Kobold'],
  warnaJudul: '#e0a060',
  lokasi: 'Gua Sarang Kobold',
  selesai: 'Sarang kobold takluk',
  // Ide kunci Level 2 (Root Stone): akar dan sumbu simetri. Semua lompatan ditulis dari dua akarnya,
  // dan game menempelkan sumbu simetri x = (p + q) : 2 ke petunjuk pertama tiap serangan.
  ideKunci: 'akar dan sumbu simetri. Titik pijak dan titik mendarat di tanah adalah <b>akar</b>, jadi y = a(x − p)(x − q). Puncak selalu di tengah dua akar: x = (p + q) : 2, termasuk saat akarnya negatif.',
  caraBertarung: [
    'Kobold bersiap menyerang. Cakar menyapu rendah, baut terbang setinggi kepala. Tulis fungsi kuadrat yang melewati semua titik aman. Saat kobold mendesak dengan cakarnya, jawab soal cepat untuk mundur, lalu lompati kepalanya: kobold berdiri di sumbu simetri, jadi titik mendarat (?) adalah cerminan titik pijakmu.',
    null,
    null,
  ],
};

MUSUH.push({
  id: 'kobold-prajurit',
  nama: 'Prajurit Kobold',
  deskripsi: 'Kobold berbulu karat dengan sarung cakar besi. Sabetannya melepaskan gelombang cakar yang menyapu dekat tanah, dan ia suka mendesak lawan sampai terpojok.',
  nyawa: 100,
  kerusakan: 25,
  waktuSoal: 8,
  proyektil: 'cakar',
  titikTembak: [-0.8, 0.9],
  warnaPercikan: '#cfefff',
  sprite: { gambar: 'sprite/kobold-prajurit.png', ukuran: 32, diam: [0, 2], serang: [1, 4], kena: [2, 1] },
  latar: { langit: ['#4a3a2c', '#c99a62'], pohon: '#5a3d26', tanah: '#6b4a2e' },
  // Ide kunci: sumbu simetri. Titik ketiga selalu puncak, tepat di tengah dua akar.
  serangan: [
    { judul: 'Sabetan menyapu tanah', bentuk: 'akar',
      titik: [[0, 0, 'titik pijak'], [2, 0, 'titik mendarat'], [1, 2, 'puncak di tengah akar']] },          // y = −2x(x − 2)
    // Desakan cakar (jarak dekat): Prajurit maju selangkah tiap soal QTE, petualang mundur ke titik pijak.
    // Lalu petualang melompati Prajurit yang berdiri di sumbu simetri (puncak). Titik mendarat 'sembunyi'
    // ditandai "?" dan dicari sebagai cerminan titik pijak: q = 2·sumbu − p.
    { judul: 'Desakan cakar', bentuk: 'akar', desakan: { langkah: 2 },
      titik: [[-1, 0, 'titik pijak'], [4, 0, 'titik mendarat', 'sembunyi'], [1.5, 2.5, 'celah di antara cakar']] },      // y = −0,4(x + 1)(x − 4)
    { judul: 'Terdesak ke dinding gua', bentuk: 'akar', desakan: { langkah: 3 },
      titik: [[-1.5, 0, 'titik pijak'], [2.5, 0, 'titik mendarat', 'sembunyi'], [0.5, 3, 'celah di antara cakar']] },   // y = −0,75(x + 1,5)(x − 2,5)
  ],
});

MUSUH.push({
  id: 'kobold-pemanah',
  nama: 'Pemanah Kobold',
  deskripsi: 'Kobold berbulu kelabu dengan busur silang. Bautnya terbang lurus setinggi kepala, jadi lompatan terlalu tinggi justru berbahaya.',
  nyawa: 100,
  kerusakan: 25,
  waktuSoal: 7.5,
  proyektil: 'baut',
  titikTembak: [-0.9, 0.8],
  warnaPercikan: '#d9f6ff',
  sprite: { gambar: 'sprite/kobold-pemanah.png', ukuran: 32, diam: [0, 2], serang: [1, 4], kena: [2, 1] },
  latar: { langit: ['#2c3a4a', '#8fa6b8'], pohon: '#344656', tanah: '#4e5a4a' },
  // Ide kunci: dari dua akar ke tinggi puncak. Titik ketiga BUKAN puncak; puncaknya (di tengah akar)
  // selalu rendah, di bawah baut.
  serangan: [
    { judul: 'Baut setinggi kepala', tebing: [2.5, 1.5], bentuk: 'akar',
      titik: [[0, 0, 'titik pijak'], [6, 0, 'titik mendarat'], [1, 1.25, 'celah di bawah baut']],
      proyektil: [['baut', 1.5, 'atas'], ['baut', 3, 'atas'], ['baut', 4.5, 'atas']] },                     // y = −0,25x(x − 6), puncak (3; 2,25)
    { judul: 'Baut beruntun', bentuk: 'akar',
      titik: [[-1, 0, 'titik pijak'], [5, 0, 'titik mendarat'], [0, 1.25, 'celah di bawah baut']] },        // y = −0,25(x + 1)(x − 5), puncak (2; 2,25)
    { judul: 'Tembakan dari menara', bentuk: 'akar',
      titik: [[2, 0, 'titik pijak'], [6, 0, 'titik mendarat'], [3, 1.5, 'celah di bawah baut']] },          // y = −0,5(x − 2)(x − 6), puncak (4, 2)
  ],
});

MUSUH.push({
  id: 'kobold-raja',
  nama: 'Raja Kobold',
  warnaCakar: ['#ffec96', '#ff7846'],   // jejak Sabetan Tiga Garis: emas lalu jingga (Prajurit: putih lalu biru es)
  deskripsi: 'Penguasa sarang kobold. Menembakkan baut dari busur silangnya dan menghantam tanah dengan cakar besi. Saat terdesak, ia membuang busur silangnya dan mengamuk.',
  nyawa: 160,
  kerusakan: 28,
  waktuSoal: 7,
  proyektil: 'baut-raja',
  titikTembak: [-0.9, 1.2],
  warnaPercikan: '#ffc070',
  // baris: 0 diam, 1 cakar, 2 kena, 3 melolong (ritual), 4 busur silang, 5-9 mode amukan
  sprite: { gambar: 'sprite/kobold-raja.png', ukuran: 32, diam: [0, 2], serang: [1, 4], kena: [2, 1], merapal: [3, 2], serang2: [4, 4] },
  skala: 1.3,
  latar: { langit: ['#1e1a2c', '#5a4a7a'], pohon: '#2e2640', tanah: '#3e3448', bulan: true, bintang: true },
  // gaya 'bulan': Bulan Sabit Bayangan. Wind up (cakar ditarik + siluet zona −1 < y < 5), lalu setengah bulan sabit
  // menyapu dari Raja ke kiri. Raja maju ke antara kedua lubang, jadi lubang keluar berada di belakangnya.
  gali: { nama: 'bulan sabit bayangan', area: 'menyapu dari y = 5 sampai menembus tanah dengan setengah bulan sabit bayangan', garis: 'batas tembus bulan sabit', gaya: 'bulan' },
  regenerasi: { jumlah: 10, batasBenar: 3 },    // "kawanan menjilat luka raja" (mati saat amukan)

  // Fase normal: baut = proyektil (lompat), cakar = serangan area (gali).
  // galiMenyerang: terowongan yang tepat membuat petualang muncul dari tanah dan langsung menyerang.
  // Ide kunci: akar, termasuk lubang terowongan (gali) yang juga akar.
  serangan: [
    { judul: 'Baut raja', tebing: [2.5, 1], bentuk: 'akar', animasi: 'serang2',
      titik: [[0, 0, 'titik pijak'], [5, 0, 'titik mendarat'], [1, 2, 'celah aman']] },                      // y = −0,5x(x − 5)
    { judul: 'Hentakan cakar bumi', jenis: 'gali', kerusakan: 30, bentuk: 'akar', animasi: 'serang', galiMenyerang: 10,
      titik: [[1, 0, 'lubang masuk'], [5, 0, 'lubang keluar di belakang Raja'], [2, -1.5, 'celah di antara batu']] }, // y = 0,5(x − 1)(x − 5)
    // Cakar Raja (desakan, jarak dekat): Raja maju 2 langkah, lalu petualang melompati Raja di sumbu simetri x = 3.
    { judul: 'Cakar Raja', bentuk: 'akar', animasi: 'serang', senjata: 'cakar-raja', desakan: { langkah: 2 },
      titik: [[-1, 0, 'titik pijak'], [7, 0, 'titik mendarat', 'sembunyi'], [3, 4, 'celah di antara cakar']] },           // y = −0,25(x + 1)(x − 7)
    { judul: 'Cengkeraman bumi', jenis: 'gali', kerusakan: 30, bentuk: 'akar', animasi: 'serang', galiMenyerang: 10,
      titik: [[0, 0, 'lubang masuk'], [4, 0, 'lubang keluar di belakang Raja'], [1, -1.5, 'celah di antara batu']] }, // y = 0,5x(x − 4)
  ],

  // Fase amukan (nyawa <= 50%): busur silang dibuang dan Raja HANYA menerjang.
  // Terjangan bergantian sisi: kiri, kanan, kiri (arah: 'kiri' pada serangan).
  // Petualang menghindar dengan QTE, mendarat di titik pijak baru (titik pertama tiap serangan),
  // lalu melompat balik menyerang. Tidak ada gelombang cakar (proyektil: []); lintasan yang salah
  // ditangkis cakar Raja.
  amukan: {
    nama: 'Amukan',
    gaya: 'kilat',              // Terjangan Kilat: ancang-ancang "!" lalu melesat lurus dengan bayangan merah
    // tiap serangan amukan diawali cakar melee: Raja mendesak, petualang mundur 1 langkah per soal hitung
    // (salah = tergores), lalu Raja melompat mundur dan menerjang
    cakar: { langkah: 2, kerusakan: 6 },
    ambangNyawa: 0.5,
    kerusakan: 15,              // terjangan yang tidak terhindar
    waktuHindar: 1.0,           // detik sampai cakar tiba (mode santai x1,5)
    kurangiWaktuSoal: 1,        // QTE tebas 1 detik lebih singkat; ritual pemulihan mati
    proyektil: 'cakar-raja',
    pesan: 'Raja Kobold membuang busur silangnya dan mengamuk!',
    sprite: { diam: [5, 2], serang: [6, 4], kena: [7, 1], terjang: [8, 2], buang: [9, 3] },
    serangan: [
      // arah: 'kiri' = Raja melompati petualang dan mendarat di belakangnya (kiri layar).
      // Lompatan balik menuju x negatif, jadi siswa menggambar grafik di kuadran II.
      { judul: 'Raja di belakangmu!', bentuk: 'akar', arah: 'kiri',
        titik: [[1, 0, 'titik pijak baru'], [-4, 0, 'titik mendarat di depan Raja'], [0, 2, 'titik di atas cakar']], proyektil: [] },   // y = -0,5(x-1)(x+4)
      { judul: 'Terlempar ke belakang', bentuk: 'akar',
        titik: [[-1, 0, 'titik pijak baru'], [3, 0, 'titik mendarat'], [0, 1.5, 'titik di atas cakar']], proyektil: [] },      // y = -0,5(x+1)(x-3)
      { judul: 'Cakar membabi buta', bentuk: 'akar', arah: 'kiri',
        titik: [[1, 0, 'titik pijak baru'], [0, 2.5, 'titik di sumbu y'], [-5, 0, 'titik mendarat di depan Raja']], proyektil: [] },   // y = -0,5x^2 - 2x + 2,5
    ],
  },

  // Amukan Terakhir: saat nyawa habis, Raja menerjang beruntun sambil meluncurkan cakaran raksasa.
  // Hindari dengan QTE; setelah terjangan terakhir ia roboh. Tumbang di fase ini = hanya fase ini yang diulang.
  sekarat: {
    nama: 'Amukan Terakhir',
    terjangan: 5,               // termasuk serangan terakhir (akhir), jadi 4 terjangan + 1 sapuan
    waktuHindar: 1.0,           // terjangan pertama; tiap terjangan berikutnya lebih cepat
    percepat: 0.07,             // 1,0 → 0,72 detik (mode santai x1,5)
    kerusakan: 12,
    pesan: 'Raja Kobold sekarat, tapi ia mengamuk untuk terakhir kalinya!',
    gaya: 'tembus',             // Tembus & Berbalik: menembus ke belakang petualang, lalu berbalik (sprite dicerminkan)
    // gerak lambat: mulai = bagian waktu QTE saat waktu melambat, skala = kecepatan waktu (0,4 = 2,5× lebih lambat),
    // lama = detik (waktu permainan) setelah menghindar, pada = 'semua' atau nomor terjangan, mis. [1, 5]
    lambat: { mulai: 0.6, skala: 0.4, lama: 0.45, pada: 'semua' },
    // QTE berupa soal hitung bilangan negatif (seperti soal tebas). waktu = detik nyata sampai cakar tiba
    // (santai ×1,75); Raja terus melaju dalam gerak lambat, terlambat menjawab = terkena
    soal: { waktu: 8 },
    // Serangan terakhir menggantikan terjangan ke-5: Raja menyapu tanah dengan cakar (Bulan Sabit Bayangan).
    // Gali ke belakang Raja: tepat = serangan kejutan terakhir, Raja roboh. Gagal = checkpoint di sapuan ini (tulis ulang fungsi).
    // Versi cermin dibuat otomatis (x → −x): dipakai bila Raja berada di KIRI petualang saat sapuan dimulai,
    // sapuan bergerak ke kanan dan terowongan menuju x negatif: y = 0,5(x + 1)(x + 6).
    akhir: { judul: 'Sapuan cakar terakhir', jenis: 'gali', kerusakan: 30, bentuk: 'akar', animasi: 'serang', galiMenyerang: 10,
      titik: [[1, 0, 'lubang masuk'], [6, 0, 'lubang keluar di belakang Raja'], [2, -2, 'celah di antara batu']] },   // y = 0,5(x − 1)(x − 6)
  },
});
