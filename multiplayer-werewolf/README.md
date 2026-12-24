# Werewolf King bersama: Co-op dan Time Attack

Dua permainan untuk **review**, dibuka dari menu Mini Games. Semua pemain memakai satu perangkat. Pertarungan solo di `../duel-werewolf/` tidak diubah, hanya dipakai mesin, sprite, dan angkanya.

| Halaman | Pemain | Isi |
| --- | --- | --- |
| `co-op.html` | 2 sampai 4 | Bekerja sama melawan satu raja di satu arena |
| `time-attack.html` | 1 sampai 4 | Berlomba, tiap pemain punya arena dan raja sendiri |

Tiga dan empat pemain butuh layar minimal 1000 × 600. Ponsel dipakai rebahan untuk 2 pemain. `?kembali=` menentukan tujuan tombol kembali (hanya alamat di situs yang sama).

## Co-op

Tiap persamaan melewati empat langkah: **pilih** (tanpa batas waktu) → **Cocokkan** (semua lintasan digambar bersama, tiap pemain boleh mengganti sekali) → **Jalankan** → **Lihat lintasannya** (bila salah).

1. **Mirror Volley:** raja berdiri tepat di tengah dua pemain dan angka sumbu di dekatnya ditutup. Pemain bertukar posisi untuk menemukan akarnya. Setelah itu bola ditangkis.
2. **Shadow Twin:** raja dan bayangannya melompat ke dua sisi. Pemain memilih persamaan lompatan yang melewatinya. Di Sulit, pemain juga menentukan mana raja yang asli.
3. **Rending Claw:** satu sisi menghindar, sisi lain menebas, lalu bertukar.
4. **Crescent Claw:** dua pemain melompati satu titik emas dari pijakan berbeda. ULTIMATE muncul saat kombo 8, satu pemain per giliran.
5. **Crimson Frenzy** dan **Crossed Finish:** semua lompatan harus bertemu di kristal. Pemain yang salah mendapat soal baru.
6. **Pemurnian** dibagi antar pemain.

Nyawa habis berarti berlutut, dan satu persamaan benar membangkitkan lagi. Bila semua berlutut, tim mengulang fase itu. Tombol **Main satu fase** untuk waktu kelas yang pendek.

## Time Attack

16 soal: 5 persamaan dan 11 hitung cepat. Pola soal sama untuk semua pemain, angkanya digeser. Siswa **menyusun** persamaan dari 6 faktor, bukan memilih A sampai D.

- Jam berhenti selama 60 detik pertama tiap persamaan (Mudah 90, Sulit 45), dan berjalan saat hitung cepat.
- Tiap jawaban salah menambah 30 detik.
- Di akhir ada babak perbaikan tanpa jam: persamaan yang diperbaiki hanya menambah 15 detik.
- Rekor 5 terbaik per nama dan tingkat disimpan di `localStorage` `permainan.timeAttack.werewolf`. Pemain tanpa nama tidak disimpan.

## Berkas

- `angka-multiplayer.js`: semua angka khusus bermain bersama. Damage dan waktu lain tetap dari `../duel-werewolf/angka-combat.js`.
- `co-op.js`, `soal-co-op.js`: alur dan pola soal Co-op.
- `time-attack.js`: menu, lomba, dan hasil. `lomba.html` + `lomba.js`: arena satu pemain, dipasang sebagai iframe.
- `sentuh.js`: tombol bereaksi saat jari menyentuh. Browser tidak mengirim `click` bila dua jari menekan bersamaan.
- `lomba.js` mengganti beberapa fungsi `mesin.js` dan `pertarungan.js`, dan `co-op.js` mengganti fungsi `mesin.js`. Bila fungsi di sana berganti nama, periksa folder ini juga.

`?robot=1` membuka pegangan uji (`__c`, `__l`) dan mematikan jam sendiri. Contoh: `co-op.html?robot=1&jumlah=4&fase=cakar&tingkat=sulit`.

## Origin Stone dan Busur Parabola

Keduanya dari `../bersama/`. Di Co-op tiap pendekar punya gear sendiri yang diam selama pemiliknya menghitung cepat, dan batu ikut disembunyikan di Mirror Volley bila (0, 0) ada di antara kedua sisi. Di Time Attack tidak ada pembuka dan hitungan langkah, supaya waktunya adil.
