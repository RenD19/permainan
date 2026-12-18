# Duel Pertama (WIP)

Versi kecil Level 1 (pertarungan pertama) untuk mencoba aset baru: **pendekar pedang** (lompatan Terjang Lari, 4 tebasan) melawan **goblin petarung** (siaga, tebasan + telegraf, hindar, kena, tumbang). Latar hutan perbatasan dan gelombang tebasan dibuat dengan ChatGPT lalu dibedah (skrip di folder proyek `duel-pertama/aset-chatgpt/skrip/`).

Alur satu serangan: pilih fungsi lompatan (4 pilihan, bentuk puncak) → goblin melepas gelombang tebasan → pendekar melompat mengikuti pilihan itu → benar: mendarat di depan goblin, QTE tebas 4 soal; salah: kena, pilihan dicoret, ulangi.

- Titik serangan sama dengan Goblin Pemanah (`serangan-goblin/musuh.js`). Ubah di `SERANGAN` pada `game.js`.
- Tidak memberi rune dan tidak menyimpan kemajuan.
- Uji: `?uji=1` menghentikan putaran animasi (jam dimajukan lewat `__duel.langkah(ms)`), `?cepat=1` animasi 3× lebih cepat.

Sprite (`sprite/`): strip mendatar. Pendekar **versi rinci** 192×120, telapak (80, 114), menghadap kanan, `k: 0.5` (digambar ulang ChatGPT dari lembar acuan gerak lama, dibedah dengan registrasi per frame; skrip di folder proyek `duel-pertama/versi-tajam/pendekar-rinci/skrip/`). Goblin **desain baru** (digambar ulang ChatGPT dari lembar acuan; siaga, tebas, kena dibedah dengan skrip di folder proyek `duel-pertama/versi-tajam/goblin-desain-baru/skrip/`, telegraf/hindar/tumbang diturunkan dengan `duel-pertama/versi-tajam/goblin-rinci/skrip/turunan_rinci.py`) 112×88, telapak (67, 87), menghadap kiri, digambar dengan piksel setengah ukuran (`k: 0.5`); ukuran piksel pendekar dibulatkan ke bilangan genap supaya keduanya tetap tajam. Gelombang 62×38, jangkar dasar depan (7, 38). Latar 4 lapis skala ½ dari gambar asli, permukaan tanah di baris 17 lapisan `latar-tanah.png`.

Angka & pecahan: angka/rumus memakai Atkinson Hyperlegible (`--f-angka`), pecahan berpenyebut ≤ 16 tampil bertingkat (`angka()`, `rumus()` mengembalikan HTML; label titik di kanvas lewat `tulisPotong()`). Mode **Ketik sendiri** (tombol di panel atau `?soal=ketik`): kotak a, h, k + papan tombol angka, −, koma, pecahan; `opsiKetik()` membaca isian dan menggolongkan kesalahan (tanda-a, a, tanda-h, puncak).

Kombo + ULTIMATE (`ultimate.js`): tebasan QTE benar +1 kombo (maks 8), salah → 0. Kombo penuh: setelah lompatan benar siswa memilih **Tebas biasa** atau **ULTIMATE** (charge 3 soal; tiap benar = aura naik + 1 aksi: terjang kiri → kanan 15, terjang kanan → kiri 15, meteor parabola 30). Aset: `charge.png`, `aura-1..3.png` (rinci 256×200, telapak 128,186), `ult-dash.png` (13 frame) dan `ult-meteor.png` (9 frame: 3 pose angkat, smear + ayun ×3) native 96×60 telapak (40,57), `ult.json` pucuk/genggaman bilah per frame; dibuat dengan `duel-pertama/ultimate/skrip/buat_sprite_ultimate.py` di folder proyek. VFX (jejak emas, pita emas, impact frame, tinta, sayatan) digambar oleh kode. Uji: `__duel.G.kombo = 8` lalu `__duel.pilihSerangan()`.
