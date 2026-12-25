# Percakapan sebelum dan sesudah pertarungan

Terpasang di cerita Level 1 sampai 4 dengan tata letak **Kotak bawah**, dalam bahasa Indonesia dan Inggris.

| Berkas | Isi |
|---|---|
| `naskah.js` | Naskah bahasa Indonesia: 13 pertarungan, sebelum dan sesudah, dengan pembicara dan wajahnya |
| `naskah-en.js` | Naskah bahasa Inggris: hanya teksnya, urutannya sama dengan `naskah.js` |
| `uji-naskah.js` | `node bersama/percakapan/uji-naskah.js`: jumlah giliran kedua bahasa sama dan tiap giliran pendek |
| `percakapan.js`, `percakapan.css` | Penampil: `Percakapan.adegan(id, saat, pilihan)` untuk level, `Percakapan.putar(…)` untuk halaman coba |
| `potret/` | Potret menghadap kanan; tokoh di sisi kanan dicerminkan |
| `index.html`, `coba/` | Halaman coba semua percakapan dalam dua bahasa (tata letak lain: `?gaya=balon`, `dua`, `film`). Latarnya foto, bukan pertarungan yang berjalan |

## Di mana dipasang

| Level | Berkas |
|---|---|
| 1 | `duel-pertama/`: `latihan.js`, `pertarungan.js`, `bos.js`, `crystal.js`, `alur.js` (fungsi `percakapan`) |
| 2 | `duel-werewolf/`: `kawanan.js`, `pertarungan.js` (`percakapan`, `rajaSiuman`) |
| 3 | `duel-gunung/pertarungan.js` (`percakapan`) |
| 4 | `duel-kawah/`: `index.html` (`percakapan`), `percakapan-kawah.js` (kanvas berukuran tetap disalin ke layar penuh) |

Percakapan sesudah Ren sudah ada sebagai adegan Skyfall, jadi `ren.sesudah` tidak ditampilkan. Naskahnya disimpan supaya cerita terbaca utuh.

Beberapa giliran menampilkan adegan cerita di balik kotak: lihat `bersama/adegan/README.md`.

## Aturan

- Tidak ada soal, waktu, atau damage selama percakapan.
- Hal yang dicari disebut lengkap dan ditandai di naskah: `*nilai _a_*`. `*…*` = tebal kuning, `_x_` = variabel miring. Satu tanda per giliran, tidak pernah angka jawaban. `uji-naskah.js` memeriksa tanda kedua bahasa.
- Ketuk, Enter, atau Spasi: teks langsung penuh, lalu giliran berikutnya. Tombol Lewati atau Esc: langsung selesai.
- Tampil sekali saja (`localStorage` `permainan.duel.percakapan`). Tidak diulang setelah tumbang, dan tidak ada di Replay. "Ulangi cerita Level 1" menampilkannya lagi.
- Bila percakapan sudah pernah tampil, pengantar pendek yang lama dipakai.
- Bahasa dibaca dari `localStorage` `permainan.bahasa`: `id` (bawaan) atau `en`.
- `?uji=1` melewati percakapan supaya uji otomatis tidak berhenti; tambahkan `&percakapan=1` untuk mengujinya. `?percakapan=0` mematikannya, untuk Level 4 yang tidak punya `?uji=1`.
- Mengubah kalimat: ubah kedua naskah, lalu jalankan `uji-naskah.js`.
