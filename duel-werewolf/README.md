# Werewolf King (Level 2)

Pertarungan melawan **Werewolf King**, isi Level 2 (bentuk akar y = a(x − x₁)(x − x₂)). Dibuka dari **Masuk** di Level 2 (`?cerita=1`, menang menulis `permainan.selesai.level2`) dan dari Replay (hanya bintang). Bintang: `localStorage` `permainan.bintang.werewolf` = 1, 2, atau 3 (menang di Mudah, Normal, atau Sulit), keduanya hanya bila pertarungan dimulai dari fase crossbow.

## Alur

1. **Fase crossbow:** Hunter’s Mark (1 soal hindar) → pilih persamaan → 3 bola Crimson Volley (3 soal tangkis). Persamaan dan tangkisan benar = bola kembali mengenai raja (Arc Return).
2. **Pergantian fase** saat nyawa raja tinggal 200 dari 350: crossbow dibuang ke x = 8, permata besar menancap di tangan.
3. **Fase cakar**, siklus tetap sampai nyawa raja habis: Savage Lunge (pilih persamaan lompatan raja) → Rending Claw + Gem Crusher (hindar 2×) dan Rising Slash (serang 2×) → Crescent Claw (lompati gelombang lewat satu titik, atau ULTIMATE bila kombo penuh).
4. **Crimson Frenzy:** 3 terjangan, raja menabrak pilar, lalu satu soal akhir yang mengenai kristal.
5. **Permata kembali ke crossbow** dan **pemurnian** bersama Nenek Parabela (2 soal akar).

Jawaban salah tidak diulang: pendekar tetap menjalankan pilihannya, lintasan yang benar ditampilkan, lalu serangan berikutnya dimulai dengan persamaan lain. Pengecualian: soal akhir Crimson Frenzy diganti soal akhir lain sampai kristal terkena. Titik simpan ada di awal tiap fase.

## Kombo dan ULTIMATE

Kombo 0 sampai 8: persamaan benar +2, persamaan salah −2, hitung cepat benar +1, salah −1. Kombo terbawa antarfase, disembunyikan di Crimson Frenzy dan pemurnian, dan mulai lagi dari 4 setelah tumbang.

Saat kombo 8, panel Crescent Claw mendapat tombol **ULTIMATE** di samping Lompat. Siswa tetap memilih persamaan lebih dulu:

- **Persamaan benar:** kombo habis, lalu 3 soal charge dari persamaan itu: jarak akar, jumlah akar, sumbu simetri. Dua yang pertama menjadi terjangan, yang ketiga menguatkan meteor yang jatuh menyusuri lintasan siswa. Damage 50 + 15 + 15 + 20 = 50 sampai 100. Charge yang salah tidak membatalkan ULTIMATE.
- **Persamaan salah:** ULTIMATE gagal, kombo menjadi 4, dan lompatan biasa tetap dijalankan.

Lintasan baru digambar setelah charge, dan pola yang titik emasnya tepat di sumbu simetri tidak dipakai saat kombo penuh, supaya sumbu simetri dihitung, bukan dibaca dari gambar.

## Perpindahan pendekar

Soal mengikuti pendekar: `soal.js` hanya menyimpan pola, lalu dipasang di bilangan bulat tempat pendekar berdiri. Di dalam pertarungan pendekar tidak pernah berjalan. Ia terhempas (`hempas`, `kejut`), menghindar (`dashMundur`, `lolosHero`), atau menyerang (`dashHero`). Shockwave tidak memberi damage. Posenya ada di `sprite/terhempas.png`, `dash-maju.png`, `dash-tebas.png`, `dash-mundur.png`, dan gelombangnya di `sprite/shockwave.png`.

## Berkas

- `angka-combat.js`: **semua angka combat**, satu baris per serangan, dengan pengali Mudah/Normal/Sulit.
- `soal.js`: pola titik dan persamaan tiap serangan, dan cara memasangnya di posisi pendekar. Opsi pertama selalu yang benar.
- `mesin.js`: sprite, kamera, latar, panel, soal hitung cepat.
- `kombo.js`: aturan kombo (digambar di atas kepala pendekar, lihat `bersama/bar-nyawa`), soal charge, dan animasi ULTIMATE.
- `pertarungan.js`: alur pertarungan. Semua fase memakai satu dunia (x −12..14) dan kamera yang bergeser halus.
- `sprite/`: strip mendatar. Pendekar memakai `../duel-pertama/sprite/`.

## Tombol

1–4 atau A–D memilih, Enter menjalankan, U menjalankan ULTIMATE.

## Uji

`?fase=crossbow|cakar|frenzy|pemurnian`, `?kesulitan=mudah|normal|sulit`, `?variasi=0..4` (mengutamakan satu pola), `?cepat=1` (3× lebih cepat), `?uji=1` (jam dimajukan lewat `__w.langkah(ms)`).

## Origin Stone dan Busur Parabola

Keduanya dari `../bersama/`. Pembuka `bangunkanBatu()` hanya diputar saat bertarung dari awal. Setelah `bantuanSetelahSalah` kali salah pada jenis soal yang sama, langkah dihitung dari batu ke titik raja. Batu goyah saat permata menancap dan saat Crimson Frenzy dimulai, dan cahayanya mengalir ke kristal di pemurnian. Grid sekarang tampil lagi selama Crimson Frenzy.
