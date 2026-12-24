# Level 4: Gema Ren (rancangan)

Baru mesin skala, pembuat soal, dan halaman coba (`index.html`). Belum menjadi pertarungan dan belum ditautkan dari lobby.

## Rumus

Gambar disusun dalam kotak: Y = AX² + BX + C. Bila 1 kotak = `sx` satuan mendatar dan `sy` satuan tegak:

- a = A · sy / sx²
- b = B · sy / sx
- c = C · sy

`sx` bebas. `Skala.syTerkecil` menghitung `sy` terkecil yang membuat ketiganya bulat, untuk serangan dan balasan sekaligus. Kelipatannya juga bulat. Bila sy = sx², a dan bentuknya tetap, b dikali sx, dan c dikali sx².

## Berkas

- `skala.js`: mesin skala dengan pecahan eksak (`cari`, `syTerkecil`, `terapkan`, `dariPuncak`, `tulis`).
- `data-kawah.js`: urutan checkpoint, jenis soal, kelipatan yang boleh, dan batas besar angka. Ganti di sini. Urutannya masih usulan.
- `soal.js`: menyusun gambar, skala, dan empat pilihan (dua koefisien × dua nilai).
- `uji-skala.js`: `node uji-skala.js [jumlah]`. Jalankan setiap kali data atau soal diubah.
- `sprite/`: gambar pengganti, diwarnai ulang dari Level 1–3.
