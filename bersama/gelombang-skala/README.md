# Gelombang skala

Pergantian nilai satu kotak di tengah pertarungan: lawan meraung, grid bergelombang, lalu angka sumbu berganti. Modul ini hanya menghitung letak titik grid dan angka yang tampak. Raungan, jam, kanvas, dan soal milik level. Dipakai di `duel-kawah/`.

## Aturan

- Skala hanya berganti di antara dua soal. Selama gelombang tidak ada soal, pilihan, atau jam yang berjalan, dan persamaan baru belum ditampilkan.
- Tokoh, pijakan, dan titik (0, 0) tidak bergeser. Hanya grid dan angkanya yang bergerak.
- Awal gelombang selalu tepat skala lama, akhirnya tepat skala baru, keduanya dengan grid lurus.
- Sumbu yang berubah ditulis kuning sampai soalnya dijawab.
- Dengan `prefers-reduced-motion` grid tidak bergerak, hanya angkanya yang berganti.

## Gaya

| Gaya | Gerakan |
| --- | --- |
| `raung` | Gelombang kejut menyebar dari mulut lawan. Angka berganti saat dilewati. |
| `sedot` | Grid menyusut ke Origin Stone (skala membesar) atau mengembang darinya (skala mengecil). Tiap angka berjalan ke tempat barunya. |
| `hentak` | Garis bergetar seperti senar, sumbu x dulu lalu sumbu y. Sumbu yang tidak berubah diam. |
| `pusaran` | Seperti `sedot`, sambil grid terpuntir di sekitar Origin Stone. |

Gaya dan lamanya per lawan ada di `GELOMBANG` (`duel-kawah/data-kawah.js`). `duel-kawah/index.html?gelombang=raung` mencoba satu gaya di semua lawan.

## Memakai

```js
const S = GelombangSkala.buat({ gaya, dari: [1, 2], ke: [2, 8], satuan: 52, nol: [x0, y0], pusat: [mx, my], jauh, tenang });
S.titik(x, y, u);          // letak titik setelah terdorong, piksel
S.garis(sumbu, a, b, u);   // [{ k, alfa }], sumbu 0 = x, 1 = y, a dan b dalam kotak
S.angka(sumbu, a, b, u);   // [{ k, nilai, alfa, baru }]
S.cincin(u);               // jari-jari muka gelombang kejut, 0 bila tidak ada
```
