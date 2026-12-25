# Adegan cerita

Dua jenis adegan, keduanya memakai mesin gambar yang sama:

1. **Di balik percakapan:** gambar bergerak saat tokoh menceritakan sesuatu. Teks percakapan tidak ditambah dan tidak diubah.
2. **Penghubung:** perjalanan tanpa kata di antara dua pertarungan atau dua level, 5–6 detik, sekali saja.

| Berkas | Isi |
|---|---|
| `adegan.js` | `ADEGAN`: giliran mana menampilkan adegan apa. `PENGHUBUNG`: 11 perjalanan, lamanya, dan nama tempatnya. `ISI`: gambar 30 adegan, `LATAR`: latarnya |
| `atlas.webp`, `atlas.js` | Semua gambar dalam satu berkas (±1069 KB), dibuat oleh `panggang.py` dari `sprite/` tiap level dan `bersama/adegan/sprite/` (gambar khusus adegan) |
| `panggang.py` | `python3 bersama/adegan/panggang.py .` membuat ulang atlas (butuh Pillow) |
| `index.html` | Halaman coba semua adegan, `?adegan=minus` langsung ke satu adegan |

Dipanggil oleh `bersama/percakapan/percakapan.js`; tiap level memuat `atlas.js` dan `adegan.js` sebelum `percakapan.js`.

## Penghubung

`await AdeganCerita.penghubung('masukRuin')` di kode level. Selesai sendiri, atau dengan ketuk, Enter, Spasi, Esc, atau Lewati.

| Adegan | Saat tampil |
|---|---|
| `masukHutan` | Level 1, sebelum pilihan tingkat Goblin Petarung |
| `keRuin` | akhir Level 1, sebelum kartu hasil |
| `masukRuin` | Level 2, sesudah tombol Mulai, sebelum Dire Wolf |
| `gerbangRaja` | sesudah Moon Guard, sebelum Werewolf King melompat masuk |
| `lihatVertex` | akhir Level 2, sebelum kartu hasil (tidak saat latihan) |
| `kakiGunung`, `mendaki`, `kePuncak` | Level 3, sebelum Mountain Hawk, Griffin, Mountain Wyvern |
| `lihatKawah` | akhir Level 3, sesudah kemajuan disimpan |
| `masukKawah` | Level 4, sebelum Ren |
| `pulang` | akhir Level 4, sesudah Quadratic Codex utuh dan kemajuan disimpan |

- Pilihan **Adegan cerita** di menu Pengaturan (`Setelan.nilai('adegan')`) mematikan kedua jenis adegan; percakapan tetap tampil dan atlas tidak diunduh. Adegan yang terlewat karena nonaktif tidak dicatat sebagai sudah tampil.
- Tidak tampil di Replay, `?uji=1`, `?percakapan=0`, dan tinjau Level 4. "Ulangi cerita Level 1" menampilkannya lagi.
- Yang sudah tampil dicatat bersama percakapan (`permainan.duel.percakapan`, kunci `jalan.<nama>`).
- Banyak crystal di gear pendekar mengikuti cerita: `isi` 0 di awal Level 1 sampai 3 di Level 4.

## Aturan

- Kalimat petunjuk Nenek sebelum bertarung tidak memakai adegan, supaya siswa membacanya sambil melihat arena.
- Masa lalu (`lalu: true`) berwarna pudar kecokelatan dan bertepi gelap. Kejadian sekarang berwarna penuh.
- Tidak ada soal, angka jawaban, atau waktu di dalam adegan. Mengetuk dan Lewati bekerja seperti biasa.
- "Kurangi gerakan" di perangkat menampilkan satu gambar diam (`diam` = detik yang dipilih).
- Bila atlas belum termuat, percakapan tetap berjalan dengan arena di belakangnya.

Menambah adegan: gambar baru di `DAFTAR` (`panggang.py`), fungsi baru di `ISI`, lalu satu baris di `ADEGAN`. Periksa di 360×670, 800×360, dan 1366×768, juga di dalam levelnya, karena tiap level punya CSS `canvas` sendiri.
