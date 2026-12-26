# Permainan Matematika

Kumpulan game pendidikan matematika berbahasa Indonesia tentang fungsi kuadrat. Buka `index.html` di browser untuk masuk ke layar **pilihan level**.

Game fungsi kuadrat bisa dimainkan dalam bahasa Indonesia (bawaan) atau Inggris. Pilihannya ada di lobby, di bawah judul. Cara menambah terjemahan: `bersama/bahasa/README.md`.

Game trigonometri Fase E **Ekspedisi Pengukur** ada di folder terpisah: buka `trigonometri/index.html`. Cara memakainya di kelas ada di `trigonometri/README.md`.

| Level | Game | Topik | Berkas |
| --- | --- | --- | --- |
| Tutorial | Jejak Parabola | Fungsi kuadrat (bentuk puncak, akar, umum) | `jejak-parabola/index.html` |
| Level 1 | Hutan Perbatasan (Goblin Archer, Petarung, Shaman) | Koefisien a dan akar + bilangan negatif (QTE) | `duel-pertama/index.html?cerita=1` |
| Level 2 | Reruntuhan di Tebing (Dire Wolf, Moon Guard, Werewolf King) | Bentuk akar, sumbu simetri + bilangan negatif (QTE) | `duel-werewolf/index.html?cerita=1` |
| Level 3 | Vertex Mount (Mountain Hawk, Griffin, Mountain Wyvern) | Bentuk puncak + bilangan negatif (QTE) | `duel-gunung/index.html?cerita=1` |
| Level 4 | Kawah Mahkota (gema Shaman, Werewolf, Wyvern, lalu Ren) | Bentuk umum + kelipatan sumbu | `duel-kawah/index.html` |

Level 1, 2, dan 3 versi lama (`serangan-goblin/`) tidak lagi ditampilkan di lobby. Berkasnya masih ada dan bisa dibuka lewat alamatnya: `serangan-goblin/index.html`, `?level=2`, `?level=3`, dan `?pratinjau=1`.

Permainan bersama satu perangkat: `multiplayer-werewolf/co-op.html` (kerja sama) dan `multiplayer-werewolf/time-attack.html` (berlomba), keduanya melawan Werewolf King.

Mini game mandiri: `puzzle-parabola/index.html` (Parabola Puzzle, kenai semua sasaran dalam 1–3 lompatan). Dibuka dari menu Mini Games.
Mini game mandiri: `puzzle-musuh/index.html` (Dive Puzzle, terbang sebagai Mountain Hawk dan Griffin; latihan a > 0 dan tanda a). Dibuka dari menu Mini Games.

## Evaluasi belajar

Sebelum dan sesudah setiap perubahan game, ikuti `docs/evaluasi-belajar.md`: briefing prediksi efek terhadap siswa sebelum mulai, lalu catat apakah prediksinya terbukti.

## iPad dan Mac

Semua layar dirancang muat satu layar tanpa scroll di iPad (tegak dan mendatar, Safari) dan Mac. Semua kontrol bisa diketuk; tombol papan ketik (Enter, Spasi) hanya jalan pintas tambahan di Mac. Game baru sebaiknya mengikuti pola yang sama: `.app` setinggi `100dvh`, arena mengisi sisa ruang, panel aksi di kolom kanan saat mendatar.

## Smartboard kelas (panel interaktif Android)

`bersama/papan-pintar.js` dimuat di `<head>` setiap halaman (`../bersama/papan-pintar.js` dari folder game). Di panel sentuh Android yang besar, misalnya Smartboard Merah Putih Hisense 75" (4K, Android 13), mode papan pintar aktif otomatis:

- Lebar tata letak dipatok ke 1366 px CSS (pilihan: Normal 1600, Besar 1366, Sangat besar 1280), jadi tulisan dan tombol tidak mengecil di layar 4K. Cubit-zoom tak sengaja dimatikan.
- Deretan tombol rumus (`#keys`) mendapat angka 0–9, ⌫, dan ⌨. Kolom `#fx`/`#fx0` tidak memunculkan papan ketik Android yang menutupi setengah layar; ⌨ membukanya bila perlu.
- Menu tekan-tahan (salin/pilih teks) dimatikan di luar kolom isian.

Di semua layar sentuh, tombol berwaktu (`#jumpBtn` atau elemen ber-`data-tekan-cepat`) bereaksi saat jari menyentuh, bukan saat diangkat. Mode bisa diatur lewat **Pengaturan → Papan pintar** di lobby, atau URL `?papan=1`, `?papan=0`, `?papan=auto`, `?lebar=1280`. iPad dan Mac tidak terpengaruh. Game baru: muat skrip ini di `<head>` dan beri kolom rumus `data-papan-rumus` bila id-nya bukan `fx`.

**Layar penuh:** diatur di **Pengaturan → Layar penuh** (lobby dan Level 1 sampai 4), kodenya di `bersama/layar-penuh.js`, dimuat di `<head>` setiap halaman. Halaman tanpa menu Pengaturan (Mini Games, Co-op) mendapat tombol **⛶ Layar penuh** di sebelah tautan kembali (`header .back`). Bagian ini disembunyikan bila browser tidak mendukung (iPhone). Browser selalu keluar dari layar penuh saat pindah halaman, jadi pilihan disimpan di `localStorage` `permainan.layarPenuh` dan dipasang lagi pada ketukan pertama di halaman berikutnya; keluar sendiri (menu, gestur kembali, Esc) mengubah pilihan itu menjadi Nonaktif.

## Pintasan keyboard

Di laptop, tombol 1–4 memilih pilihan jawaban di Level 1 sampai 4. Angkanya tertulis kecil di sudut tiap pilihan. Rincian: `bersama/pintasan/README.md`.

## Pengaturan dan layout

Tombol roda gigi di lobby dan di Level 1 sampai 4 membuka satu menu Pengaturan: bahasa, layout layar lebar, adegan cerita (aktif atau nonaktif), dan (hanya di lobby) papan pintar serta kemajuan. Isinya modular: lihat `bersama/setelan/README.md`. Dua layout layar lebar, Melayang dan Panel samping, dijelaskan di `bersama/layout/README.md`.

## Gear dan Weapon Swap

`bersama/gear/` berisi gear legendaris yang melayang di dekat pendekar (penyimpan crystal dan senjata) dan animasi ganti senjata katana ↔ crossbow, dipakai bersama semua level. Cara memasangnya ada di `bersama/gear/README.md`, dan `bersama/gear/index.html` adalah halaman cobanya.

## Nama batu dan crystal

"Stone" hanya dipakai untuk Origin Stone, titik (0, 0). Hadiah level adalah crystal, dan namanya menunjuk ide kunci level: **Curve Crystal** (Level 1, nilai a), **Root Crystal** (Level 2, dua akar), **Vertex Crystal** (Level 3, puncak). Namanya diumumkan lewat dialog saat didapat di pertarungan. Lobby tidak menampilkan pop up; koleksinya ada di **Koleksi** (`CRYSTAL` di `lobby/daftar-level.js`). Tulis "crystal", bukan "kristal", di semua teks game.

## Origin Stone

`bersama/gelombang-skala/` berisi pergantian skala sumbu di tengah pertarungan (lawan meraung, grid bergelombang, angka berganti), dipakai di Level 4. Aturan dan gayanya ada di README folder itu.

`bersama/origin-stone/` berisi batu titik (0, 0) yang dipakai semua pertarungan baru: grid menyebar darinya, batu berdenyut saat pendekar melewati 0, dan langkah dihitung dari sana sebagai bantuan. Cara memasangnya ada di `bersama/origin-stone/README.md`.

## Kemajuan

Saat level selesai, game menyimpan `localStorage['permainan.selesai.<id>']` (misalnya `tutorial`, `level1`). Lobby menandai level itu dengan crystal-nya dan ✓ Selesai. Kemajuan tersimpan per perangkat dan bisa dihapus lewat **Pengaturan → Kemajuan** (menghapus `permainan.selesai.*`, `permainan.duel*`, dan `permainan.bintang.*`).

Menu Replay membaca `permainan.duel.<musuh>` = `1` (sudah dikalahkan di cerita; replay tidak menulisnya) dan `permainan.bintang.<musuh>` = `1`–`3` (menang di Mudah, Normal, atau Sulit). Halaman pertarungan yang menulisnya, lobby hanya membaca.

## Menambah level baru

1. Taruh game di foldernya sendiri (misalnya `nama-game/index.html`), atau pakai mesin Serangan Goblin dengan berkas `serangan-goblin/musuh-levelN.js` (lihat README di folder itu).
2. Isi `lobby/daftar-level.js`: `LEVEL` (kartu dan papan di peta), `MUSUH` (menu Replay), atau `MODE` (menu Mini Games). Selama `tautan` masih `null`, isinya tampil sebagai "Segera". Beri `cek: true` bila halamannya menyusul: lobby memeriksa sendiri apakah berkasnya sudah ada.
3. Muat `bersama/kemajuan.js`, lalu panggil `Kemajuan.selesai('<id>')` saat level selesai. Level berikutnya di `LEVEL` terbuka setelah itu.
4. Beri tombol kembali ke `../index.html` di header game.

## Lobby

Peta di `lobby/peta.js`: rumah Nenek Parabela di depan, empat level bersambung di belakangnya. Tiap level adalah satu gambar tersendiri, `lobby/gambar/level-N-mendatar.png` (384 px) dan `level-N-tegak.png` (180 px, ponsel), jadi satu level bisa diganti tanpa menyentuh yang lain. Jalan digambar di lapisan sendiri (`jalan-*.png`) di atas semua level supaya selalu menyambung. Letak lambang, papan nama, dan tokoh ada di `TATA`. Bingkai dan ikon menu: `lobby/gambar/mg-*.png`. Potret musuh Replay: `lobby/gambar/musuh-<id>.png` (68 × 58).

Ketuk level sekali untuk menyorot dan melihat ide kuncinya, ketuk lagi (atau **Masuk**) untuk mulai. Pendekar atau Nenek = ide kunci berikutnya, mimbar = Mini Games. Uji tampilan: `?selesai=0..4`, `?menu=mini`, `?menu=replay`.

Level terbuka berurutan: Level N terkunci sampai Level N−1 selesai, dan tab Replay-nya ikut terkunci. Mini Games lain selalu terbuka. **Mode pratinjau** untuk guru: buka `index.html?pratinjau=1`, semua level dan semua lawan Level 4 terbuka sampai tab ditutup atau `?pratinjau=0` dibuka. Selama pratinjau, tanda selesai tidak ditulis. Di mode ini menu Pengaturan juga punya pilihan **Jawaban benar**: Tampil memberi tanda ✓ pada jawaban benar di semua level dan Mini Games (`bersama/kunci-jawaban.js`).
