/* =====================================================================
   DAFTAR MUSUH · Serangan Goblin
   ---------------------------------------------------------------------
   Untuk menambah musuh baru, salin salah satu blok MUSUH.push({...})
   di bawah, ubah isinya, lalu buka index.html. Hanya berkas ini yang
   perlu diubah. Panduan lengkap: README.md di folder ini.

   Yang WAJIB diisi untuk tiap musuh: id, nama, serangan.
   Yang WAJIB untuk tiap serangan: bentuk dan titik (minimal 3 titik).
   Sisanya punya nilai bawaan dan boleh dihapus.

   Koefisien parabola, petunjuk, dan proyektil dihitung otomatis dari
   titik-titiknya. Kalau ada yang tidak cocok (misalnya titik tidak
   segaris parabola, atau parabola terbuka ke atas), game menampilkan
   kotak peringatan di bawah arena dan melewati serangan itu.
   ===================================================================== */
window.MUSUH = [];

/* Ide kunci Level 1 (Direction Stone): koefisien a. Tiap serangan melatih tanda a (bukit atau lembah)
   dan besarnya (lebar atau sempit). Kalimat ini tampil di layar pembuka, dan game menempelkan
   pengingat tanda a ke petunjuk pertama tiap serangan. */
window.TEKS_LEVEL = {
  ideKunci: 'koefisien <b>a</b>. Tanda a menentukan arah buka: a negatif = bukit (lompat), a positif = lembah (gali). Makin besar nilai mutlak a, makin sempit lengkungnya.',
  // Bentuk soal lintasan: 'pilihan' = pilihan ganda (empat persamaan, pilih satu; Mudah tiga),
  // 'ketik' = menulis fungsi sendiri (Mudah memakai slider). Guru bisa menimpanya lewat ?soal=ketik atau ?soal=pilihan.
  bentukSoal: 'pilihan',
};

MUSUH.push({
  id: 'pemanah',
  nama: 'Goblin Pemanah',
  deskripsi: 'Bersembunyi di balik semak dan menembakkan hujan panah. Panahnya lurus dan cepat.',
  nyawa: 90,                 // nyawa musuh
  kerusakan: 25,             // nyawa petualang yang hilang saat terkena
  waktuSoal: 8.8,            // detik per soal QTE hitung cepat
  proyektil: 'panah',        // 'panah' | 'bola' | 'gelombang' | 'api'
  titikTembak: [-0.7, 1.05], // asal proyektil, relatif terhadap kaki musuh (satuan sumbu)
  warnaPercikan: '#f1e3c6',
  sprite: 'pemanah',         // sprite bawaan: 'pemanah', 'dukun', atau 'kepala' (atau gambar sendiri, lihat contoh di bawah)
  latar: { langit: ['#3b5f6b', '#9cc7b8'], pohon: '#2f5547', tanah: '#4b6b3a' },
  // Ide kunci: besar a. Tiga lompatan dengan a = −0,25 (lebar), −2 (sempit), dan −0,5.
  serangan: [
    { judul: 'Panah rendah, lompatan landai', tebing: [3.5, 1.5], bentuk: 'puncak',
      titik: [[1, 0, 'titik pijak (kaki petualang)'], [4, 2.25, 'puncak lompatan'], [7, 0, 'titik mendarat']] }, // y = −0,25(x − 4)² + 2,25
    { judul: 'Panah rapat, lompatan curam', bentuk: 'puncak',
      titik: [[0, 0, 'titik pijak'], [1.5, 4.5, 'puncak lompatan'], [3, 0, 'titik mendarat']] },                     // y = −2(x − 1,5)² + 4,5
    { judul: 'Lompat ke batu tinggi!', bentuk: 'puncak',
      titik: [[1, 2, 'titik pijak di atas batu'], [3, 4, 'puncak lompatan'], [5, 2, 'batu pendaratan']] },           // y = −0,5(x − 3)² + 4
  ],
});

MUSUH.push({
  id: 'dukun',
  nama: 'Goblin Dukun',
  deskripsi: 'Merapal bola arwah yang melayang. Rune pembaliknya membalik tanda: langit terbakar dan lompatan harus berubah menjadi terowongan.',
  nyawa: 90,
  kerusakan: 30,
  waktuSoal: 7.2,
  proyektil: 'bola',
  titikTembak: [-0.5, 2.0],
  warnaPercikan: '#ecaaff',
  sprite: 'dukun',
  latar: { langit: ['#2a2342', '#6a5a8c'], pohon: '#3a2f58', tanah: '#3f4a3a', bulan: true, bintang: true },
  // Ide kunci: tanda a. Serangan 1 dan 2 memakai titik yang sama, tetapi rune membalik tandanya:
  // bukit a = −0,75 menjadi lembah a = 0,75.
  gali: { nama: 'rune pembalik', area: 'membalik langit dan membakar seluruh permukaan dengan api rune', garis: 'garis api rune', gaya: 'api' },
  serangan: [
    { judul: 'Bola arwah melayang', bentuk: 'puncak',
      titik: [[1, 0, 'titik pijak'], [3, 3, 'puncak lompatan'], [5, 0, 'titik mendarat']] },                       // y = −0,75(x − 3)² + 3
    { judul: 'Rune pembalik!', jenis: 'gali', kerusakan: 25, bentuk: 'puncak',
      titik: [[1, 0, 'lubang masuk'], [3, -3, 'titik terdalam'], [5, 0, 'lubang keluar']] },                     // y = 0,75(x − 3)² − 3
    { judul: 'Gelombang rune merayap', tebing: [1.5, 1.5], bentuk: 'akar',
      titik: [[-1, 0, 'titik pijak'], [5, 0, 'titik mendarat'], [1, 4, 'celah aman']],
      proyektil: [['gelombang', 2], ['bola', 0.5, 'atas'], ['bola', 3.5, 'bawah']] },                             // y = −0,5(x + 1)(x − 5)
  ],
});

/* ---------------------------------------------------------------------
   Goblin Pemburu: musuh ketiga, sebelum bos. Contoh musuh dengan gambar
   sprite sendiri; proyektil dan petunjuknya dibuat otomatis.
   --------------------------------------------------------------------- */
MUSUH.push({
  id: 'pemburu',
  nama: 'Goblin Pemburu',
  deskripsi: 'Kepala pemburu goblin bertudung merah. Panahnya lebih cepat dan lebih menyakitkan.',
  nyawa: 100,
  kerusakan: 30,
  waktuSoal: 7.5,
  proyektil: 'panah',
  titikTembak: [-0.7, 1.05],
  warnaPercikan: '#ffd0c0',
  // Gambar sendiri: satu baris per animasi, tiap kotak berukuran 'ukuran' piksel, menghadap KIRI.
  // [baris, jumlahFrame], baris dihitung dari 0.
  sprite: { gambar: 'sprite/goblin-pemburu.png', ukuran: 32, diam: [0, 2], serang: [1, 4], kena: [2, 1] },
  latar: { langit: ['#5a3b3b', '#d6a77a'], pohon: '#5b3a2a', tanah: '#5e5434' },
  // Ide kunci: besar a dari titik pijak yang tinggi. a = −0,25 (landai), −3 (curam), −0,5.
  serangan: [
    { judul: 'Lompatan dari tebing', bentuk: 'puncak',
      titik: [[0, 3, 'titik pijak di atas batu'], [2, 4, 'puncak lompatan'], [5, 1.75, 'batu pendaratan']] },   // y = −0,25(x − 2)² + 4
    { judul: 'Panah kilat', bentuk: 'puncak',
      titik: [[0, 0, 'titik pijak'], [1, 3, 'puncak lompatan'], [2, 0, 'titik mendarat']] },                     // y = −3(x − 1)² + 3
    { judul: 'Hujan panah pemburu', tebing: [2.5, 3.5], bentuk: 'puncak',
      titik: [[0, 1, 'titik pijak di atas batu'], [3, 5.5, 'puncak lompatan'], [6, 1, 'batu pendaratan']] },      // y = −0,5(x − 3)² + 5,5
  ],
});

/* ---------------------------------------------------------------------
   BOS: Kepala Goblin. Contoh fitur lanjutan:
   - jenis: 'gali'  → serangan area yang dihindari dengan menggali terowongan.
     Parabolanya terbuka ke atas (a positif), masuk dan keluar di y = 0.
   - regenerasi     → ritual pemulihan bertingkat saat petualang menyerang (tiap jawaban benar mengurangi pemulihan).
   - ultimate       → rapalan besar saat nyawanya tinggal sedikit.
   --------------------------------------------------------------------- */
MUSUH.push({
  id: 'kepala',
  nama: 'Kepala Goblin',
  deskripsi: 'Pemimpin para goblin. Melempar bola api, memanggil badai api yang membakar seluruh permukaan tanah, dan memulihkan diri dengan ritual.',
  nyawa: 150,
  kerusakan: 25,             // kerusakan bola api (serangan lompat)
  waktuSoal: 7.5,
  proyektil: 'api',
  titikTembak: [-0.9, 2.6],
  warnaPercikan: '#ffb347',
  sprite: 'kepala',
  skala: 1.3,                // sprite digambar 1,3 kali lebih besar
  latar: { langit: ['#3a1e22', '#c0623a'], pohon: '#4a2626', tanah: '#5a4030' },
  regenerasi: { jumlah: 12, batasBenar: 3 },   // pulih 12 nyawa kecuali kamu menjawab benar minimal 3 soal
  ultimate: {
    nama: 'Inferno',
    ambangNyawa: 0.3,        // dirapal sekali saat nyawa ≤ 30%
    kerusakan: 45,           // tidak bisa dihindari
    waktuMemilih: 15,        // lama rapalan (detik) sebelum Inferno meledak
    soalBatu: 3, batasBatu: 2, waktuBatu: 2.5,   // lempar batu: 3 soal kilat, benar 2 membatalkan
    kaliSerang: 2,           // paksa menyerang: kerusakan tebasan ×2, lalu tetap terkena Inferno
  },
  // Ide kunci: tanda a. Bola api (lompat, a < 0) dan Badai Api (gali, a > 0) bergantian.
  serangan: [
    { judul: 'Bola api beruntun', tebing: [2, 1], bentuk: 'puncak',
      titik: [[0, 0, 'titik pijak'], [2, 3, 'puncak lompatan'], [4, 0, 'titik mendarat']] },           // y = −0,75(x − 2)² + 3
    { judul: 'Badai Api!', jenis: 'gali', kerusakan: 30, bentuk: 'akar',
      titik: [[0, 0, 'lubang masuk'], [6, 0, 'lubang keluar'], [2, -2, 'celah di antara batu']] },
    { judul: 'Bola api dari tebing', bentuk: 'umum',
      titik: [[0, 2, 'titik pijak di atas batu'], [1, 3.5, 'celah aman'], [4, 2, 'batu pendaratan']] },
    { judul: 'Badai Api membara', jenis: 'gali', kerusakan: 30, bentuk: 'puncak',
      titik: [[0, 0, 'lubang masuk'], [2, -3, 'titik terdalam'], [4, 0, 'lubang keluar']] },          // y = 0,75(x − 2)² − 3
  ],
});
