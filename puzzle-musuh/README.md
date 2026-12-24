# Dive Puzzle

Mini game mandiri untuk melatih a > 0. Siswa bermain sebagai Mountain Hawk (puzzle 1 dan 2) dan Griffin (puzzle 3): terbang dari tenggeran, mengenai sasaran, lalu hinggap di tenggeran lain. Tanpa nyawa, hitung cepat, atau batas waktu. Dibuka dari **Mini Games → Mandiri** (`lobby/daftar-level.js`).

- Siswa mengisi tanda a, besar a, h, dan k pada y = a(x − h)² + k. Titik yang mengikuti lintasan adalah cakarnya.
- Lintasan harus mulai dari tenggeran yang sedang dipijak dan berakhir di tenggeran lain, yang menjadi awal sambaran berikutnya. Tanah di y = 0, batas atas y = 7.
- Sambaran yang salah tetap diterbangkan, tidak memakai jatah, dan meninggalkan jejak merah. Persamaan yang tidak mulai dari tenggeran tidak bisa berangkat.
- Puzzle 3 tidak bisa selesai dengan a > 0 saja, supaya tanda a selalu harus dipikirkan.
- Bintang dan **Tanya Nenek** sama dengan Parabola Puzzle: ★★★ tanpa meleset, batal, dan petunjuk; ★★ tanpa petunjuk; ★ selesai.
- Kemajuan: `localStorage['permainan.bintang.dive.<id>']` (1–3).

| Berkas | Isi |
| --- | --- |
| `soal.js` | Data puzzle, petunjuk, penilaian |
| `game.js` | Panel, kanvas, penerbangan |
| `uji-soal.js` | `node puzzle-musuh/uji-soal.js`: tepat satu jawaban, jatah tidak bisa dikurangi, tiap jenis penilaian |

**Menambah puzzle:** tambah satu objek di `PUZZLE` (`soal.js`), lalu jalankan `uji-soal.js`. Semua tenggeran dalam satu puzzle harus sama tinggi. Tenggeran pengecoh mudah membuat jawaban ganda, jadi selalu periksa.

Alamat: `?puzzle=1..3`, `?cepat=1` (animasi cepat untuk uji). Sprite dipinjam dari `duel-gunung/sprite/`, potret Nenek dari `duel-pertama/sprite/`. Tata letak: `bersama/puzzle.css`, dipakai bersama Parabola Puzzle. Puzzle menyelam ke air (bentuk akar) belum dibuat.
