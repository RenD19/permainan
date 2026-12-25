# Adegan cerita

Gambar bergerak di balik kotak percakapan saat tokoh menceritakan sesuatu. Teks percakapan tidak ditambah dan tidak diubah.

| Berkas | Isi |
|---|---|
| `adegan.js` | `ADEGAN`: giliran mana menampilkan adegan apa. `ISI`: 19 adegan, `LATAR`: latarnya |
| `atlas.webp`, `atlas.js` | Semua gambar dalam satu berkas (±570 KB), dibuat oleh `panggang.py` dari `sprite/` tiap level |
| `panggang.py` | `python3 bersama/adegan/panggang.py .` membuat ulang atlas (butuh Pillow) |
| `index.html` | Halaman coba semua adegan, `?adegan=minus` langsung ke satu adegan |

Dipanggil oleh `bersama/percakapan/percakapan.js`; tiap level hanya memuat `atlas.js` dan `adegan.js` sebelum `percakapan.js`.

## Aturan

- Kalimat petunjuk Nenek sebelum bertarung tidak memakai adegan, supaya siswa membacanya sambil melihat arena.
- Masa lalu (`lalu: true`) berwarna pudar kecokelatan dan bertepi gelap. Kejadian sekarang berwarna penuh.
- Tidak ada soal, angka jawaban, atau waktu di dalam adegan. Mengetuk dan Lewati bekerja seperti biasa.
- "Kurangi gerakan" di perangkat menampilkan satu gambar diam (`diam` = detik yang dipilih).
- Bila atlas belum termuat, percakapan tetap berjalan dengan arena di belakangnya.

Menambah adegan: gambar baru di `DAFTAR` (`panggang.py`), fungsi baru di `ISI`, lalu satu baris di `ADEGAN`. Periksa di 360×670, 800×360, dan 1366×768, juga di dalam levelnya, karena tiap level punya CSS `canvas` sendiri.
