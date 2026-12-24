# Bar nyawa dan angka damage

Satu modul untuk semua pertarungan: `duel-pertama/`, `duel-werewolf/`, `duel-gunung/`, dan Co-op.

- **Pemain dan musuh biasa**: bar kecil di atas sprite. Kombo pemain (`×n` dan garis 8 ruas) menempel pada bar yang sama dan berkedip saat penuh. Bar yang bertabrakan disusun ke atas.
- **Boss** (Goblin Shaman, Werewolf King, Mountain Wyvern): bar penuh di tepi atas layar, dengan garis kecil di tiap batas fase.
- **Angka**: satu angka per sasaran, tanpa + atau −. Bonus kombo sudah termasuk di dalamnya. Kuning = musuh kena, merah muda = pemain kena, hijau = pemulihan.

Koordinat soal selalu digambar di atas bar. Cara memanggilnya ada di awal `bar-nyawa.js`. Time Attack tidak memakai nyawa, jadi barnya tidak tampil.
