# Gear Busur parabola dan Weapon Swap

Gear legendaris bekas Nenek Parabela. Gear melayang di belakang pendekar, memuat crystal, dan menyimpan senjata. Modul ini hanya menggambar: jam, kanvas, kamera, dan aturan pertarungan tetap milik level.

Buka `bersama/gear/index.html` untuk mencoba semua gerakannya.

## Memasang di level

```html
<script src="../bersama/gear/gear.js"></script>
```

```js
const gear = GearParabola.buat({ senjata: 'katana', crystal: ['ungu', 'biru'] });

// di fungsi gambar level, setiap frame:
const o = { t: G.t, SX, SY, skala: 1 };           // duel-pertama memakai skala: px * 0.5
gear.gambar(g, G.hero, o);                         // sebelum grid() dan sebelum pendekar
if (!gear.gambarPendekar(g, G.hero, o)) { /* gambar pendekar seperti biasa */ }

// ganti senjata:
const ms = gear.tukar('crossbow', G.t);            // 560, atau 0 bila tidak boleh
if (ms) await tunggu(ms);
```

| Fungsi | Kegunaan |
| --- | --- |
| `gear.gambar(g, p, o)` | Gear, crystal, dan cahayanya. `p` = `{x, y, arah}` di satuan grid, `arah` 1 = kanan, −1 = kiri. |
| `gear.gambarPendekar(g, p, o)` | Pendekar selama Weapon Swap. `false` = tidak sedang menukar, level menggambar sendiri. |
| `gear.tukar(nama, t)` | Mulai Weapon Swap. `0` bila senjata sama, sedang menukar, atau `bisa()` bernilai `false`. |
| `gear.bisa(nama)` | Gear harus punya energi, dan crystal senjata itu sudah didapat. |
| `gear.isi(nama, t, dari)` | Memasang crystal. Dengan `dari` = `{x, y}`, crystal terbang ke gear lalu gear menyala; tanpa `dari`, langsung terpasang. Mengembalikan lamanya dalam ms. |
| `gear.datang(dari, t)` | Gear terbang dari pemberinya (`{x, y}`) ke belakang pendekar. Mengembalikan lamanya dalam ms. |
| `gear.menukar(t)`, `gear.senjata`, `gear.crystal` | Keadaan sekarang. |

`o`: `t` jam permainan (ms), `SX`/`SY` pengubah satuan grid ke piksel kanvas, `skala` piksel kanvas per piksel gambar, `tenang: true` menghentikan ayunan gear, `batas: [kiri, kanan]` menjaga gear tetap di dalam kanvas.

## Aturan yang perlu dijaga

- **Gambar gear sebelum grid dan angkanya.** Di layar 360 px, gear bisa berada di atas angka sumbu y bila pendekar berdiri di dekat x = 1.
- **Gear selalu di belakang pendekar** (keputusan j 2026-12-24), di setiap pertempuran. Jedanya dibatasi `ANGKA.depan` dan `ANGKA.tertinggal`, jadi saat pendekar mundur cepat atau terhempas gear tidak menyusul lewat depan. Selalu isi `batas`: di tepi layar gear merapat dan naik ke atas bahu.
- Bila ada beberapa pendekar, buat satu gear untuk tiap pendekar.
- **Pakai `tenang: true` selama hitung cepat**, dan jangan memulai Weapon Swap saat soal berwaktu berjalan.
- Letak crystal selalu sama (ungu kiri, biru kanan, putih puncak), juga saat pendekar menghadap kiri. Tanpa warna, ungu dan biru terutama dibedakan dari letaknya.
- Selama crossbow dipakai, crystal biru tidak tampak di gear karena sedang memberi tenaga pada crossbow.
- Tanpa crystal, gear berwarna kusam dan Weapon Swap tidak bisa dipakai.

Semua ukuran dan waktu ada di `ANGKA`, dan daftar senjata ada di `SENJATA`, di awal `gear.js`. Staff of Vertex belum ada karena bentuknya belum dipilih; nanti cukup menambah satu baris `SENJATA` dan posenya.

## Sprite

| Berkas | Isi |
| --- | --- |
| `gear.png` | 8 sel 48×48: kusam, emas, cahaya 1–4, cakar depan kusam, cakar depan emas |
| `crystal.png` | 3 sel 16×24: ungu (Curve Crystal), biru (Root Crystal), putih (Vertex Crystal) |
| `swap.png` | 6 sel 128×96, telapak (64, 90): katana ke gear, tangan kosong ke gear, crossbow ke gear, crossbow diayun, katana diayun, siaga tanpa senjata |
| `larut.png` | 4 sel 128×96: katana larut 60% dan 100%, crossbow larut 60% dan 100% |
