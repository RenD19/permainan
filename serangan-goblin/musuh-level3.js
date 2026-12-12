/* =====================================================================
   DAFTAR MUSUH · Level 3: Puncak Griffin (pendakian gunung)
   Dimuat oleh index.html?level=3. Formatnya sama dengan musuh.js (Level 1);
   panduan lengkap ada di README.md.

   Fitur yang dipakai di sini:
   - terbang: { tinggi, ayun }      → musuh melayang; proyektilnya datang miring dari atas
   - terbang: { tinggi, tebing }    → musuh berjaga di tugu batu di tepi tebing
   - amukan.terbang                 → ketinggian lain di fase amukan (Griffin mengudara)
   - amukan.kataTerjang: 'menukik'  → terjangan menjadi tukikan dari udara
   - amukan.lemparSenjata: false    → tidak ada senjata yang dibuang saat amukan dimulai
   - proyektil 'sonar' | 'batu' | 'bulu' | 'bulu-emas' | 'angin' (angin merayap di tanah seperti gelombang)
   - gali.gaya 'longsor' (longsoran batu) | 'angin' (topan menyapu permukaan)
   - latar.gunung: true             → latar pegunungan bersalju
   - titik pijak / mendarat di atas lereng (y > 0) → medan miring saat mendaki
   ===================================================================== */
window.MUSUH = [];

window.TEKS_LEVEL = {
  judul: ['Puncak', 'Griffin'],
  warnaJudul: '#f2c75c',
  lokasi: 'Jalur Pendakian Gunung Awan',
  selesai: 'Puncak gunung tertaklukkan',
  // Ide kunci Level 3 (Vertex Stone): puncak dan nilai maksimum. Semua serangan ditulis dalam bentuk puncak,
  // dan game menempelkan "puncak (h, k) = nilai maksimum" ke petunjuk pertama tiap serangan.
  ideKunci: 'puncak dan nilai maksimum. Dalam y = a(x − h)² + k, puncak <b>(h, k)</b> adalah titik tertinggi: k adalah nilai maksimum, jadi lompatanmu tidak pernah lebih tinggi dari y = k. Pijakan tidak selalu di tanah.',
  caraBertarung: [
    'Musuh menyerang dari udara, jadi proyektilnya datang miring dari atas. Lompatan yang terlalu tinggi justru tersambar. Tulis fungsi kuadrat yang melewati semua titik aman.',
    null,
    null,
  ],
};

/* --- Kaki gunung: Kelelawar Gua ---------------------------------------------------------- */
MUSUH.push({
  id: 'kelelawar',
  nama: 'Kelelawar Gua',
  deskripsi: 'Kelelawar besar penghuni gua di kaki gunung. Ia terbang rendah dan memekikkan gelombang sonar yang menyambar dari atas. Saat terdesak, ia menukik.',
  nyawa: 80,
  kerusakan: 22,
  waktuSoal: 7.5,
  proyektil: 'sonar',
  titikTembak: [-0.6, 0.6],
  terbang: { tinggi: 2.6, ayun: 0.25 },
  warnaPercikan: '#c8fff4',
  sprite: { gambar: 'sprite/kelelawar.png', ukuran: 32, diam: [0, 4], serang: [1, 4], kena: [2, 1] },
  latar: { langit: ['#2a3550', '#8fa8c8'], pohon: '#3c4a64', tanah: '#5a5048', gunung: true },
  // Ide kunci: puncak bergeser. Serangan 2 = serangan 1 naik 1 satuan, serangan 3 = serangan 1 geser 1 ke kanan.
  serangan: [
    { judul: 'Sonar menyapu', bentuk: 'puncak',
      titik: [[0, 0, 'titik pijak'], [2, 2, 'puncak di bawah sonar'], [4, 0, 'titik mendarat']] },          // y = −0,5(x − 2)² + 2
    { judul: 'Sonar dari lereng', tebing: [2, 2.5], bentuk: 'puncak',
      titik: [[0, 1, 'pijakan di lereng'], [2, 3, 'puncak di bawah sonar'], [4, 1, 'pijakan di lereng']] }, // y = −0,5(x − 2)² + 3
    { judul: 'Sonar bergeser', bentuk: 'puncak',
      titik: [[1, 0, 'titik pijak'], [3, 2, 'puncak di bawah sonar'], [5, 0, 'titik mendarat']] },          // y = −0,5(x − 3)² + 2
  ],
  // Saat nyawa <= 40%: kelelawar menukik ke arah petualang sebelum tiap serangan.
  amukan: {
    nama: 'Tukikan',
    ambangNyawa: 0.4,
    kerusakan: 12,
    waktuHindar: 1.1,
    kurangiWaktuSoal: 0.5,
    lemparSenjata: false,
    kataTerjang: 'menukik',
    proyektil: 'sonar',
    pesan: 'Kelelawar Gua memekik dan mulai menukik!',
    sprite: { diam: [0, 4], serang: [1, 4], kena: [2, 1], terjang: [3, 2], buang: [1, 4] },
    serangan: [
      { judul: 'Tukikan kembali', bentuk: 'puncak',
        titik: [[0, 0, 'titik pijak baru'], [1.5, 2.25, 'puncak di bawah sonar'], [3, 0, 'titik mendarat']] },   // y = −(x − 1,5)² + 2,25
      { judul: 'Pekikan rendah', bentuk: 'puncak',
        titik: [[0, 0.5, 'pijakan baru di lereng'], [2, 2.5, 'puncak di bawah sonar'], [4, 0.5, 'pijakan di lereng']] }, // y = −0,5(x − 2)² + 2,5
    ],
  },
});

/* --- Tebing: Gargoyle Penjaga Tebing ----------------------------------------------------- */
MUSUH.push({
  id: 'gargoyle',
  nama: 'Gargoyle Penjaga Tebing',
  deskripsi: 'Patung batu bersayap yang hidup dan menjaga jalur tebing. Ia melempar bongkah batu dari atas tugunya dan bisa meruntuhkan lereng. Saat diserang, ia membatu untuk memulihkan retakannya.',
  nyawa: 130,
  kerusakan: 28,
  waktuSoal: 7,
  proyektil: 'batu',
  titikTembak: [-0.7, 1.0],
  terbang: { tinggi: 2.5, tebing: true },
  warnaPercikan: '#dfe4ea',
  // baris: 0 diam, 1 lempar batu, 2 kena, 3 membatu (ritual), 4 terjun
  sprite: { gambar: 'sprite/gargoyle.png', ukuran: 32, diam: [0, 2], serang: [1, 4], kena: [2, 1], merapal: [3, 2] },
  skala: 1.15,
  latar: { langit: ['#3a4058', '#b0b8c8'], pohon: '#4a5064', tanah: '#625a52', gunung: true },
  gali: { nama: 'longsoran tebing', area: 'menghujani lereng dengan longsoran batu', garis: 'batas runtuhan', gaya: 'longsor' },
  regenerasi: { jumlah: 10, batasBenar: 3 },     // membatu: kulit batunya menutup retakan
  // Ide kunci: puncak dan pendaratan di lereng (titik mendarat tidak setinggi titik pijak).
  serangan: [
    { judul: 'Lemparan bongkah', tebing: [2, 2], bentuk: 'puncak',
      titik: [[0, 0, 'titik pijak'], [2.5, 2.5, 'puncak lompatan'], [4, 1.6, 'batu di lereng']] },                 // y = −0,4(x − 2,5)² + 2,5
    { judul: 'Longsoran tebing', jenis: 'gali', kerusakan: 30, bentuk: 'puncak', galiMenyerang: 8,
      titik: [[2, 0, 'lubang masuk'], [4, -2, 'titik terdalam'], [6, 0, 'lubang keluar di kaki tugu']] },           // y = 0,5(x − 4)² − 2
    { judul: 'Pijakan di lereng', bentuk: 'puncak',
      titik: [[0, 1.5, 'titik pijak di atas batu'], [2, 3.5, 'puncak lompatan'], [4, 1.5, 'batu pendaratan']] },   // y = −0,5(x − 2)² + 3,5
    { judul: 'Runtuhan beruntun', jenis: 'gali', kerusakan: 30, bentuk: 'puncak', galiMenyerang: 8,
      titik: [[1, 0, 'lubang masuk'], [3.5, -2.5, 'titik terdalam'], [6, 0, 'lubang keluar']] },                  // y = 0,4(x − 3,5)² − 2,5
  ],
});

/* --- Puncak: bos Griffin Raja Langit ----------------------------------------------------- */
MUSUH.push({
  id: 'griffin',
  nama: 'Griffin Raja Langit',
  deskripsi: 'Penguasa puncak gunung: berkepala elang dan bertubuh singa. Dari batu puncak ia menembakkan bulu setajam pisau dan mengepakkan angin kencang. Saat terdesak, ia mengudara dan menukik dari langit.',
  nyawa: 180,
  kerusakan: 28,
  waktuSoal: 7,
  proyektil: 'bulu',
  titikTembak: [-1.0, 1.4],
  terbang: { tinggi: 1.4, tebing: true },        // bertengger di batu puncak
  warnaPercikan: '#ffe9a0',
  // baris: 0 diam, 1 hujan bulu, 2 kena, 3 pekikan (ritual), 4 hembusan sayap, 5-9 mengudara
  sprite: { gambar: 'sprite/griffin.png', ukuran: 32, diam: [0, 2], serang: [1, 4], kena: [2, 1], merapal: [3, 2], serang2: [4, 4] },
  skala: 1.4,
  latar: { langit: ['#1c2a4a', '#e8a868'], pohon: '#3a4260', tanah: '#6a6270', gunung: true, salju: '#fff4e8' },
  gali: { nama: 'topan puncak', area: 'menyapu seluruh puncak dengan pusaran angin', garis: 'batas tiupan', gaya: 'angin' },
  regenerasi: { jumlah: 10, batasBenar: 3 },     // merapikan bulu (mati saat mengudara)

  // Fase bertengger: bulu = proyektil (lompat), hembusan sayap = angin rendah + bulu tinggi, topan = gali.
  // Ide kunci: nilai maksimum. "Tak ada Path yang lebih tinggi dari puncakku": tiap puncak adalah batas tertinggi lompatan.
  serangan: [
    { judul: 'Hujan bulu', tebing: [2.5, 1.5], bentuk: 'puncak',
      titik: [[0, 0, 'titik pijak'], [3, 4.5, 'puncak lompatan'], [6, 0, 'titik mendarat']] },                  // y = −0,5(x − 3)² + 4,5
    { judul: 'Hembusan sayap', bentuk: 'puncak', animasi: 'serang2',
      titik: [[0, 0.5, 'titik pijak di atas batu'], [2, 4.5, 'puncak di atas angin'], [4, 0.5, 'batu pendaratan']],
      proyektil: [['angin', 2], ['bulu', 3.5, 'atas']] },                                                     // y = −(x − 2)² + 4,5
    { judul: 'Topan puncak', jenis: 'gali', kerusakan: 30, bentuk: 'puncak', animasi: 'serang2', galiMenyerang: 10,
      titik: [[1, 0, 'lubang masuk'], [4, -2.25, 'titik terdalam'], [7, 0, 'lubang keluar di kaki puncak']] },   // y = 0,25(x − 4)² − 2,25
    { judul: 'Bulu dari batu puncak', bentuk: 'puncak',
      titik: [[0, 1, 'titik pijak di atas batu'], [2, 4, 'puncak lompatan'], [4, 1, 'batu pendaratan']] },        // y = −0,75(x − 2)² + 4
  ],

  // Fase Mengudara (nyawa <= 50%): Griffin lepas landas, terbang tinggi, dan menukik sebelum tiap serangan.
  // Petualang menghindar dengan QTE lalu mendarat di titik pijak baru, kadang di lereng (y > 0).
  amukan: {
    nama: 'Mengudara',
    ambangNyawa: 0.5,
    kerusakan: 16,
    waktuHindar: 1.0,
    kurangiWaktuSoal: 1,
    lemparSenjata: false,
    kataTerjang: 'menukik',
    terbang: { tinggi: 3.4, ayun: 0.25 },
    proyektil: 'bulu-emas',
    pesan: 'Griffin Raja Langit memekik dan mengudara!',
    sprite: { diam: [5, 2], serang: [6, 4], kena: [7, 1], terjang: [8, 2], buang: [9, 3] },
    serangan: [
      { judul: 'Tukikan pertama', bentuk: 'puncak',
        titik: [[1, 1, 'titik pijak baru di lereng'], [3, 3, 'puncak di bawah bulu emas'], [5, 1, 'pijakan di lereng']] }, // y = -0,5(x-3)^2 + 3
      { judul: 'Sayap membelah angin', bentuk: 'puncak',
        titik: [[0, 2, 'titik pijak baru di tebing'], [1, 2.5, 'puncak lompatan'], [3, 0.5, 'pijakan di lereng']] },  // y = -0,5(x-1)^2 + 2,5
      { judul: 'Lereng terjal', bentuk: 'puncak',
        titik: [[1, 3, 'titik pijak baru di tebing'], [2, 4, 'puncak lompatan'], [4, 0, 'titik mendarat']] },        // y = -(x-2)^2 + 4
    ],
  },

  // Tukikan Terakhir: saat nyawa habis, Griffin menukik beruntun sambil melepaskan bulu emas raksasa.
  sekarat: {
    nama: 'Tukikan Terakhir',
    terjangan: 5,
    waktuHindar: 1.0,
    percepat: 0.07,
    kerusakan: 12,
    proyektil: 'bulu-emas',
    pesan: 'Griffin Raja Langit terluka parah, tapi ia menukik untuk terakhir kalinya!',
  },
});
