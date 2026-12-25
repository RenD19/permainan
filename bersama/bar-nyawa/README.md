# Bar nyawa dan angka damage

Satu modul untuk semua pertarungan: `duel-pertama/`, `duel-werewolf/`, `duel-gunung/`, dan Co-op.

- **Pemain dan musuh biasa**: bar kecil di atas sprite. Kombo pemain (`×n` dan garis 8 ruas) menempel pada bar yang sama dan berkedip saat penuh. Bar yang bertabrakan disusun ke atas.
- **Boss** (Goblin Shaman, Werewolf King, Mountain Wyvern, Ren): bar selebar arena, tepat di atas arena dan di bawah baris atas, dengan garis kecil di tiap batas fase. Berlaku di semua layout dan ukuran layar. Bar ikut grid halaman (`.arena` turun setinggi `--bossH`); Level 4 dan Co-op mengatur letaknya di halamannya sendiri. `kebal` membuatnya abu-abu. `wajah` menampilkan wajah boss di kiri bar; potongannya ada di daftar `WAJAH` di `bar-nyawa.js` (berkas, x, y, sisi, dicerminkan).
- **Angka**: satu angka per sasaran, tanpa + atau −. Bonus kombo sudah termasuk di dalamnya. Kuning = musuh kena, merah muda = pemain kena, hijau = pemulihan.

Koordinat soal selalu digambar di atas bar. Cara memanggilnya ada di awal `bar-nyawa.js`. Time Attack tidak memakai nyawa, jadi barnya tidak tampil.
