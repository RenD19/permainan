# Layout layar lebar

Berlaku bila layar mendatar, lebar ≥ 1000 px, dan tinggi ≥ 581 px: laptop, iPad mendatar, dan papan pintar. Ponsel dan iPad tegak tidak berubah. Pilihannya ada di menu Pengaturan.

| Pilihan | Soal persamaan | Hitung cepat |
|---|---|---|
| `melayang` (bawaan) | Panel di bawah arena, empat jawaban sebaris | Kotak di bawah kaki petarung |
| `samping` | Kolom kanan | Kolom kanan |

| File | Isi |
|---|---|
| `layar-lebar.css` | Panel di bawah arena untuk Level 1 sampai 3 |
| `melayang.css`, `melayang.js` | Kotak hitung cepat yang melayang, untuk Level 1 sampai 4 |

Gaya yang hanya berlaku untuk satu pilihan ditulis di `<style data-layout="…">` atau `<link data-layout="…">`; menu menyalakan dan mematikannya. Layout baru = satu pilihan lagi di `bersama/setelan/daftar-setelan.js` dan blok gaya ber-`data-layout` di tiap level.

Yang khas tiap level: `duel-pertama/melayang.js`, `duel-werewolf/melayang.js`, `duel-gunung/melayang.js`, dan panggilan `Layang.pasang` di `duel-kawah/index.html`. Fungsi `tanah()` di sana menggambar isi di bawah arena: `duel-gunung/sprite/tanah-dalam.png` untuk Level 3 dan `duel-kawah/sprite/lava-dalam.png` untuk Level 4.

Arena Level 4 diteruskan sampai tepi layar lebar di kedua layout. Pertarungannya tetap memakai bidang selebar `W` di tengah; `luar` di `duel-kawah/index.html` adalah lebar tambahan di tiap sisi. Gambar yang selebar layar dimulai dari `-luar`, bukan 0.
