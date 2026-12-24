# Parabola Puzzle

Mini game mandiri: kenai semua sasaran diam dalam jatah 1, 2, atau 3 serangan. Tanpa musuh, nyawa, hitung cepat, atau batas waktu. Dibuka dari **Mini Games → Mandiri** (`lobby/daftar-level.js`).

- Siswa mengisi titik mendarat dan besar a pada y = −a(x − p)(x − q). Pijakan p sudah terisi, dan titik mendarat menjadi pijakan lompatan berikutnya.
- Lompatan harus tepat melewati sasaran, puncaknya paling tinggi y = 7, dan arena x = 0 sampai 10. Lompatan yang tidak mengenai sasaran baru tidak memakai jatah, tetapi jejaknya tertinggal.
- Lintasan baru tampil setelah menyerang, supaya a tidak dicari dengan menggeser grafik.
- Serangan boleh dibatalkan. ★★★ = tanpa meleset, batal, dan petunjuk; ★★ = tanpa petunjuk; ★ = selesai.
- **Tanya Nenek**: tiga petunjuk bertahap (pasangan sasaran, sumbu simetri, cara mencari a). Bila susunan sebelumnya sudah keliru, Nenek menyarankan membatalkan. Tombolnya disorot setelah tiga kali gagal.
- Kemajuan: `localStorage['permainan.bintang.puzzle.<id>']` (1–3).

| Berkas | Isi |
| --- | --- |
| `soal.js` | Data puzzle, petunjuk, aturan arena, penilaian (pecahan tepat, bukan pembulatan) |
| `game.js` | Panel, kanvas, lompatan |
| `uji-soal.js` | `node puzzle-parabola/uji-soal.js`: tepat satu jawaban dan tidak bisa dengan serangan lebih sedikit |

**Menambah puzzle:** tambah satu objek di `PUZZLE` (`soal.js`), lalu jalankan `uji-soal.js`. Dua sasaran per serangan paling mudah dibuat berjawaban tunggal.

Alamat: `?puzzle=1..3`, `?cepat=1` (animasi cepat untuk uji). Sprite dan latar dipinjam dari `duel-pertama/sprite/`. Crossbow (akar negatif) dan bentuk puncak belum dibuat.
