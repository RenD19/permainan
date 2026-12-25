# Origin Stone

Batu titik (0, 0) yang tertanam di lantai semua pertarungan baru. Hanya pendekar yang bisa membangunkannya; saat itu grid menyebar dari batunya. Modul ini hanya menggambar: jam, kanvas, dan kamera tetap milik level.

## Memasang di level

```html
<script src="../bersama/origin-stone/origin-stone.js"></script>
```

```js
const batuAsal = OriginStone.buat();
const oBatu = () => ({ t: G.t, SX, SY, skala: 1, K: KC, m, huruf, alpha: 1 });   // duel-pertama memakai skala: px * 0.5

// di fungsi gambar level, berurutan:
gear.gambar(...); batuAsal.gambar(g, oBatu());                 // sebelum grid
grid();                                                        // batasGrid() dan garis() dipakai di dalamnya
/* tokoh */ batuAsal.gambarDepan(g, oBatu());
batuAsal.panah(g, { ...oBatu(), alpha: G.gridA }, WR);         // panah "0" bila batu di luar layar
```

| Fungsi | Kegunaan |
| --- | --- |
| `tidur()`, `menyala()` | Langsung redup, atau langsung menyala (titik simpan, mengulang). |
| `bangunkan(t)`, `sebarkan(t)` | Pembuka: rune menyala, lalu grid menyebar. Mengembalikan lamanya (ms). |
| `lewati(x, t, siapa)` | Panggil tiap langkah: batu berdenyut saat pendekar itu melewati x = 0. |
| `goyahkan(t, ms, kuat)` | Rune memerah dan garis grid bergetar (permata menancap, Crimson Frenzy). |
| `hitung(x, t)` | Bantuan: menghitung langkah dari 0 ke bilangan bulat x. `null` = hapus. |
| `alirkan(x, y, t, ms)` | Cahaya mengalir di lantai dari 0 ke titik itu (pemurnian crossbow). |
| `padamkan(t)` | Meredup di akhir pertarungan. |
| `batasGrid(g, o)`, `garis(g, x0, y0, x1, y1, t)` | Dipakai fungsi `grid()` level supaya grid ikut menyebar dan bergetar. |

`o`: `skala` piksel kanvas per piksel gambar, `K` piksel gambar per piksel CSS, `m` pembesaran kanvas, `huruf(css)` font kanvas, `alpha` tembus pandang batu.

## Aturan yang perlu dijaga

- Batu tidak pindah selama bertarung, bukan penghalang, dan tidak memberi damage. Kecuali Level 4: Ren mengangkatnya (`duel-kawah/README.md`), dan perpindahan itu selesai sebelum soal muncul.
- Pembuka hanya diputar saat pertarungan dimulai dari awal, tidak saat mengulang dari titik simpan dan tidak di Time Attack.
- Angka 0 ditulis di dalam batu, dan angka lantai selalu di atas batu.
- Getaran harus selesai sebelum soal muncul.
- `hitung()` hanya untuk titik yang sudah terlihat, tidak pernah untuk titik "?".
- Bila angka lantai disembunyikan (Mirror Volley di Co-op), sembunyikan juga batunya. Letaknya membocorkan jawaban.

Semua ukuran dan waktu ada di `ANGKA`, di awal `origin-stone.js`.

| Berkas | Isi |
| --- | --- |
| `batu-lantai.png` | 8 sel 64×64, titik (0, 0) di (32, 24): redup, tenang ×2, denyut, bangun ×2, goyah ×2 |
| `lingkaran-rune.png` | 104×28, lingkaran cahaya di lantai |
