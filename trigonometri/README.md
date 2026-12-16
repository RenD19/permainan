# Ekspedisi Pengukur (trigonometri Fase E)

Game web berbahasa Indonesia untuk CP Fase E: **perbandingan sin, cos, tan sudut lancip pada segitiga siku-siku**. Tahap 1 berisi Pulau 1 dan Pulau 2. Pulau 3 (Terapan) dan Pulau 4 (Pemodelan) tampil sebagai "Segera".

Tidak perlu instalasi, akun, atau server. Game berjalan di Chrome dan Safari pada laptop, MacBook, iPad/tablet, dan smartboard Hisense Merah Putih (browser Chrome).

## Cara menjalankan (untuk guru)

**Pilihan 1: buka langsung dari berkas**
1. Unduh repo ini (tombol **Code → Download ZIP** di GitHub), lalu ekstrak.
2. Buka folder `trigonometri`, lalu buka `index.html` dengan Chrome atau Safari (klik dua kali, atau seret ke jendela browser).
3. Untuk smartboard: salin folder hasil ekstrak ke flashdisk, colokkan ke smartboard, lalu buka `trigonometri/index.html` dengan Chrome lewat pengelola berkas. Ikutkan folder `bersama`, karena berkas `bersama/papan-pintar.js` mengatur tampilan smartboard.

**Pilihan 2: lewat tautan web**
Bila repo diterbitkan dengan GitHub Pages, alamatnya `https://<akun>.github.io/permainan/trigonometri/`. Cara ini paling mudah untuk iPad siswa: bagikan tautannya, lalu siswa menambahkannya ke Layar Utama.

Game memuat huruf dari Google Fonts. Tanpa internet, game tetap jalan dengan huruf bawaan perangkat.

**Layar penuh:** ketuk **⛶ Layar penuh** di sebelah "◀ Beranda" pada peta pulau.

## Cuplikan tiap level (GIF)

Lingkaran putih menandai jari siswa. Beberapa cuplikan sengaja memuat satu jawaban salah agar umpan baliknya terlihat.

| Level | Cuplikan |
|---|---|
| 1.1 Tukang Tangga: jawaban salah memunculkan tangga bayangan merah (kependekan/kepanjangan), lalu soal bayangan sebangun | ![Tukang Tangga](gif/p1-tangga.gif) |
| 1.2 Tandai Sisinya: label diseret, depan dan samping tertukar dulu, lalu diperbaiki | ![Tandai Sisinya](gif/p1-tandai.gif) |
| 1.3 Uji Pulau 1: tanpa petunjuk | ![Uji Pulau 1](gif/p1-uji.gif) |
| 2.1 Lab Bayangan: seret ke sudut tertentu, kunci sudut, kalkulator (hanya di sini) | ![Lab Bayangan](gif/p2-lab.gif) |
| 2.2 Pabrik Rasio: ketuk sisi atas lalu bawah; rasio terbalik dibetulkan | ![Pabrik Rasio](gif/p2-pabrik.gif) |
| 2.3 Detektif Segitiga: bentuk segitiga di petak dari satu rasio, lalu cari rasio lain | ![Detektif Segitiga](gif/p2-detektif.gif) |
| 2.4 Belah Persegi, Belah Segitiga: potong dengan jari, lalu isi tabel sudut istimewa | ![Belah Persegi, Belah Segitiga](gif/p2-belah.gif) |
| 2.5 Uji Pulau 2: jawaban salah langsung diberi kunci dan pembahasan | ![Uji Pulau 2](gif/p2-uji.gif) |

## Alur satu sesi (15–30 menit)

| Pulau | Level | Isi (tugas kecil) | Jenis | Waktu |
|---|---|---|---|---|
| 1 Fondasi | 1.1 Tukang Tangga | TK 0: Pythagoras (panjang tangga) dan kesebangunan (bayangan) | Latihan | 4–6 mnt |
| | 1.2 Tandai Sisinya | TK 1: seret label Depan, Samping, Miring ke segitiga yang diputar | Latihan | 3–5 mnt |
| | 1.3 Uji Pulau 1 | Campuran TK 0 dan TK 1 | Ujian | 4–6 mnt |
| 2 Konsep | 2.1 Lab Bayangan | TK 2: seret segitiga, lihat rasio tetap saat diperbesar dan berubah saat sudut berubah | Perkenalan | 5–6 mnt |
| | 2.2 Pabrik Rasio | TK 3: ketuk sisi untuk membentuk sin, cos, tan, lalu tulis nilainya | Latihan | 4–6 mnt |
| | 2.3 Detektif Segitiga | TK 4: dari satu rasio, bentuk segitiga di petak lalu cari rasio lain | Latihan | 5–6 mnt |
| | 2.4 Belah Persegi, Belah Segitiga | TK 5: potong persegi dan segitiga sama sisi, lalu isi tabel sudut istimewa | Latihan | 5–6 mnt |
| | 2.5 Uji Pulau 2 | Campuran TK 2 sampai 5, termasuk satu soal kartu nilai | Ujian | 6–8 mnt |

- Level di dalam satu pulau terbuka berurutan. **Pulau berikutnya terbuka bila skor Uji Pulau minimal 80%.**
- Jam sesi tampil di kanan atas. Pada menit ke-25 muncul pengingat untuk menyelesaikan level lalu membuka **Ringkasan sesi**.
- **Ringkasan sesi** (tombol 📋 di peta) menampilkan level yang dimainkan, skor, waktu, jumlah petunjuk, dan kesalahan tersering. Sesi baru dimulai otomatis saat tab ditutup, atau lewat tombol **Mulai sesi baru**.

## Aturan kalkulator

- Tombol **🧮 Kalkulator** hanya muncul di level **Perkenalan** (2.1 Lab Bayangan).
- Di Latihan dan Ujian tombolnya hilang dengan sendirinya, dan kalkulator yang terbuka langsung tertutup. Guru tidak perlu mengawasi.
- Latihan dan ujian hanya memakai sudut istimewa (30°, 45°, 60°) atau **kartu nilai** yang diberikan, misalnya "sin 37° ≈ 0,6".

## Cara siswa menjawab

- **Papan kepingan:** jawaban disusun dari kepingan angka, koma, √, dan pecahan (a/b), tanpa papan ketik layar. Bentuk setara sama-sama benar: 1/√2 dan √2/2, atau 6/10 dan 3/5. Bila belum sederhana, game menunjukkan bentuk sederhananya. Desimal pembulatan (0,71) untuk soal eksak ditandai "hampir".
- **Segitiga sentuh:** lingkaran kuning diseret dengan jari, mouse, atau pena. Di Mac, tombol panah juga bisa menggeser titik yang sedang difokus.
- **Label dan sisi:** seret label ke sisi, atau ketuk label lalu ketuk sisinya.
- Di laptop, papan ketik bisa dipakai sebagai jalan pintas: angka, `/`, `,`, `r` untuk √, Backspace, dan Enter untuk Periksa/Lanjut.

## Penilaian

- Latihan dan perkenalan: 3 kesempatan per langkah dan 3 petunjuk bertahap. Benar pada percobaan pertama tanpa petunjuk bernilai 1; benar setelah salah atau setelah memakai petunjuk bernilai ½. Setelah 3 kali salah, game menampilkan pembahasan.
- Bintang: ★★★ skor ≥ 90%, ★★ ≥ 70%, ★ selesai.
- Ujian: tanpa petunjuk dan tanpa kalkulator, satu kesempatan per langkah. Jawaban salah langsung diberi kunci dan pembahasan. Di akhir ujian, game menyarankan level yang perlu diulang.
- Umpan balik menunjuk letak kesalahan, misalnya "Di atas kamu memakai sisi samping, padahal sin butuh sisi depan" atau "Kamu menjumlahkan kedua sisi. Pythagoras menjumlahkan kuadratnya".
- Soal dibuat acak setiap kali level dimulai, jadi siswa yang bersebelahan mendapat angka berbeda.

## Kemajuan dan pengaturan guru

- Kemajuan (bintang, skor terbaik, kartu koleksi) tersimpan di perangkat dalam `localStorage['trigonometri.kemajuan']`. Hapus lewat tautan **Hapus kemajuan** di peta (ketuk dua kali).
- **Mode guru:** tambahkan `?guru=1` di alamat, misalnya `trigonometri/index.html?guru=1`, untuk membuka semua level tanpa syarat 80%. Cocok untuk pratinjau atau demo di smartboard.
- **Langsung ke satu level:** `?guru=1&level=p2-belah` (id level: `p1-tangga`, `p1-tandai`, `p1-uji`, `p2-lab`, `p2-pabrik`, `p2-detektif`, `p2-belah`, `p2-uji`).
- Smartboard: mode papan pintar aktif otomatis di panel Android besar (lebar tata letak 1366 px). Lihat README di root repo untuk pengaturannya (`?papan=1`, `?lebar=1280`).

## Struktur berkas

| Berkas | Isi |
|---|---|
| `index.html`, `gaya.css` | Layar peta, main, hasil, ringkasan; tata letak responsif |
| `js/jawaban.js` | Papan jawaban kepingan dan pengurai bentuk akar/pecahan |
| `js/segitiga.js` | Segitiga sentuh (SVG): putar, cermin, seret titik, ketuk sisi, tangga |
| `js/kalkulator.js` | Kalkulator bersyarat (hanya level perkenalan) |
| `js/soal.js` | Generator soal acak, daftar pulau dan level, kartu koleksi |
| `js/game.js` | Alur level, penilaian, kemajuan, ringkasan sesi |

Semua skrip adalah JavaScript biasa (bukan modul), jadi game tetap jalan saat dibuka langsung dari berkas.

## Menambah level (tahap berikutnya)

Tambahkan objek ke `LEVEL` di `js/soal.js` dengan `id`, `pulau`, `kode`, `judul`, `tk`, `jenis` (`perkenalan`, `latihan`, atau `ujian`), `menit`, `tujuan`, dan `buat()` yang mengembalikan daftar soal. Setiap soal berisi `langkah` dengan `mode` salah satu dari `papan`, `pilihan`, `label`, `sisi`, `seret`, atau `potong`. Level terakhir sebuah pulau dianggap Uji Pulau. Untuk membuka Pulau 3, hapus `segera: true` di `PULAU`.
