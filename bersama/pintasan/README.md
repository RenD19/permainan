# Pintasan keyboard untuk pilihan

Di laptop, tombol **1–4** memilih pilihan jawaban, dan angkanya tertulis kecil di sudut kiri atas tiap pilihan (`pintasan.css`). Angka hanya tampil bila penunjuk utamanya mouse atau trackpad.

| Tempat | Tombol 1–4 | Enter |
|---|---|---|
| Pilihan persamaan Level 1–3 | menandai pilihan (A–D juga bisa) | menjalankan |
| Pilihan persamaan Level 4 | langsung menjawab, sama seperti diklik | |
| Hitung cepat Level 1–4 | langsung menjawab | |
| Pilih senjata Level 3 | 1 katana, 2 crossbow | |
| Angka lantai (latihan 1) | tombol **0–8** = angka itu sendiri, tanpa angka kecil | |
| Dialog dan tombol Lanjut | | melanjutkan |

- Kelas yang diberi angka: `.opsi`, `.jawab` (kecuali `.jawab.angka`), `.pilih`, `.senjata`. Tombolnya harus anak langsung.
- Penangan tombol: `duel-pertama/game.js`, `G.tekan` di `mesin.js` Level 2 dan 3, dan akhir `duel-kawah/index.html`. Semuanya mengabaikan tombol yang ditahan dan gabungan Ctrl/Alt/Cmd.
- Level 4 mengabaikan angka selama 0,3 detik sejak soal baru muncul, supaya jawaban hitung cepat yang terlambat tidak menjawab soal berikutnya.
- Co-op dan Time Attack tidak memakainya: satu keyboard dipakai beberapa pemain.
