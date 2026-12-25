# Pilihan bahasa (Indonesia / Inggris)

Teks di kode game ditulis dalam bahasa Indonesia. Saat pemain memilih English di menu Pengaturan (`bersama/setelan/`), `bahasa.js` menerjemahkan teks ketika dipasang ke halaman atau digambar di canvas. Saat bahasa Indonesia, modul ini tidak mengubah apa pun.

- Pilihan disimpan di `localStorage` `permainan.bahasa`: `id` (bawaan) atau `en`. `?bahasa=en` di alamat mencoba tanpa menyimpan.
- Percakapan sebelum dan sesudah pertarungan punya naskah Inggris sendiri di `bersama/percakapan/naskah-en.js`.

## Menambah atau mengubah teks

Setiap teks Indonesia yang baru atau berubah perlu entri di kamus halamannya:

| Kamus | Dipakai di |
| --- | --- |
| `kamus-umum.js` | Semua halaman |
| `kamus-lobby.js` | `index.html` |
| `kamus-level1.js` … `kamus-level4.js` | `duel-pertama/`, `duel-werewolf/`, `duel-gunung/`, `duel-kawah/` |
| `kamus-bersama.js` | Co-op dan Time Attack (bersama `kamus-level2.js`) |
| `kamus-puzzle.js`, `kamus-jejak.js` | Kedua puzzle, Jejak Parabola |

```js
"Kamu mendarat di x = {n0}.": "You land at x = {n0}.",
"{0} tumbang!": "{0} defeated!",
```

- `{0}`, `{1}` = isi bebas (ikut diterjemahkan). `{n0}` = angka saja; pakai ini bila bisa, karena lebih ketat.
- Tulis satu entri per kalimat atau per potongan yang dipisah ` · `. Tag sebaris seperti `<b>` termasuk dalam kalimat.
- Desimal (0,5 → 0.5), pasangan titik (`;` → `,`), dan tanda bagi (`:` → `÷`) diubah otomatis.
- Hal yang dicari ditulis `*nilai a*` di asal dan `*the value of a*` di hasil, sama seperti di kode (`bersama/cari.js`).
- Beri `translate="no"` pada elemen yang tidak boleh diterjemahkan.

Halaman baru: pasang `<script src="../bersama/bahasa/bahasa.js" data-kamus="umum …"></script>` tepat setelah `<meta charset>`.

## Memeriksa

1. `node bersama/bahasa/cek.js` (butuh `acorn` dan `acorn-walk`) mencari teks di kode yang belum ada di kamus. Tiap isian diganti angka 7, jadi beberapa laporan berupa kalimat yang tidak pernah muncul.
2. Mainkan halamannya dengan `?bahasa=en`, lalu ketik `[...Bahasa.belum]` di konsol. Isinya teks yang tampil tetapi belum diterjemahkan.

## Istilah

| Indonesia | Inggris |
| --- | --- |
| akar, titik puncak, sumbu simetri | roots, vertex, axis of symmetry |
| bentuk umum, titik pijak, hitung cepat | standard form, foothold, quick math |
| Nenek Parabela, pendekar, Goblin Petarung | Grandma Parabela, Swordsman, Goblin Fighter |
| Gema Shaman, Busur Parabola | Echo of the Shaman, Parabola Arc |
| Hutan Perbatasan, Reruntuhan di Tebing, Kawah Mahkota | Border Forest, Cliffside Ruins, Crown Crater |
