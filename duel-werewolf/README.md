# Werewolf King (WIP)

Preview pertarungan melawan **Werewolf King**, calon boss Level 2 (bentuk akar y = a(x − x₁)(x − x₂)). Dibuka dari kartu WIP di lobby. Tidak memberi rune, tidak menyimpan kemajuan, dan tidak mengubah Level 2 yang sekarang.

## Alur

1. **Fase crossbow:** Hunter’s Mark (1 soal hindar) → pilih persamaan → 3 bola Crimson Volley (3 soal tangkis). Persamaan dan tangkisan benar = bola kembali mengenai raja (Arc Return).
2. **Pergantian fase** saat nyawa raja 50%: crossbow dibuang ke x = 8, permata besar menancap di tangan.
3. **Fase cakar**, siklus tetap sampai nyawa raja habis: Savage Lunge (pilih persamaan lompatan raja) → Rending Claw + Gem Crusher (hindar 2×) dan Rising Slash (serang 2×) → Crescent Claw (lompati gelombang lewat satu titik).
4. **Crimson Frenzy:** 3 terjangan, raja menabrak pilar, lalu satu soal akhir yang mengenai kristal.
5. **Permata kembali ke crossbow** dan **pemurnian** bersama Nenek Parabela (2 soal akar).

Jawaban salah tidak diulang: pendekar tetap menjalankan pilihannya, lintasan yang benar ditampilkan, lalu serangan berikutnya dimulai dengan persamaan lain. Pengecualian: soal akhir Crimson Frenzy diganti soal akhir lain sampai kristal terkena. Titik simpan ada di awal tiap fase.

## Perpindahan pendekar

Soal mengikuti pendekar: `soal.js` hanya menyimpan pola, lalu dipasang di bilangan bulat tempat pendekar berdiri. Di dalam pertarungan pendekar tidak pernah berjalan. Ia terhempas (`hempas`, `kejut`), menghindar (`dashMundur`, `lolosHero`), atau menyerang (`dashHero`). Shockwave tidak memberi damage. Posenya ada di `sprite/terhempas.png`, `dash-maju.png`, `dash-tebas.png`, `dash-mundur.png`, dan gelombangnya di `sprite/shockwave.png`.

## Berkas

- `angka-combat.js`: **semua angka combat**, satu baris per serangan, dengan pengali Mudah/Normal/Sulit.
- `soal.js`: pola titik dan persamaan tiap serangan, dan cara memasangnya di posisi pendekar. Opsi pertama selalu yang benar.
- `mesin.js`: sprite, kamera, latar, panel, soal hitung cepat.
- `pertarungan.js`: alur pertarungan. Semua fase memakai satu dunia (x −12..14) dan kamera yang bergeser halus.
- `sprite/`: strip mendatar. Pendekar memakai `../duel-pertama/sprite/`.

## Uji

`?fase=crossbow|cakar|frenzy|pemurnian`, `?kesulitan=mudah|normal|sulit`, `?variasi=0..4` (mengutamakan satu pola), `?cepat=1` (3× lebih cepat), `?uji=1` (jam dimajukan lewat `__w.langkah(ms)`).
