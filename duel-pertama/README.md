# Level 1: latihan Nenek Parabela sampai Goblin Shaman

Pendekar pedang berlatih di halaman Nenek Parabela, lalu melawan Goblin Archer, Goblin Petarung, dan Goblin Shaman. Setiap persamaan berbentuk akar `y = a(x − p)(x − q)`: `p` tempat pendekar berdiri, `q` kaki musuh.

## Alamat

| Alamat | Isi |
|---|---|
| `index.html?cerita=1` | Cerita, lanjut dari bagian yang belum selesai |
| `?lawan=latihan`, `archer`, `petarung`, `shaman`, `kombo` | Satu bagian saja (Mini Games). Tidak mengubah kemajuan |
| `&mulai=sihir`, `murka` | Shaman langsung dari fase itu (untuk guru) |
| `&tingkat=mudah`, `normal`, `sulit` | Pengali damage musuh dan waktu hitung cepat |
| `&soal=ketik` | Mulai di mode ketik sendiri |
| `&cepat=1`, `&uji=1` | Animasi 3 kali lebih cepat; uji = jam dimajukan lewat `__duel.langkah(ms)` |

Kemajuan di localStorage: `permainan.duel.<bagian>` = `1`, dan `permainan.selesai.level1` = `1` setelah shaman kalah di cerita. `permainan.duel.rekap` menyimpan jumlah soal yang benar pada percobaan pertama per jenis soal (ditampilkan di layar akhir), dan `permainan.duel.tingkat` tingkat yang terakhir dipilih. Di cerita, tingkat ditanyakan sekali setiap halaman dibuka, sebelum Goblin Petarung atau Goblin Shaman.

## Berkas

| Berkas | Isi |
|---|---|
| `angka-combat.js` | **Semua angka**: nyawa, damage, waktu, kombo, bantuan Nenek |
| `soal.js` | Pola persamaan tiap tahap, pengecoh, akibat jawaban, petunjuk |
| `game.js` | Mesin: sprite, panel, gambar, latar |
| `hutan.js` | Latar hutan (`sprite/hutan-*`, 1 satuan = 52 piksel, letak prop di `SUSUNAN`), pohon besar dan tajuk yang tetap, obor, Goblin Trapper di pos jaga (memindahkan jebakan), dan jebakan gantung = batas atas lompatan, termasuk kotak sentuhnya |
| `pertarungan.js` | Lompatan, tebasan, balasan, terhempas, Goblin Petarung |
| `bos.js` | Goblin Shaman (melee, sihir, murka) |
| `latihan.js` | Halaman Nenek, empat latihan boneka (latihan 3 ditutup soal terpandu menghitung a, langkahnya di `LANGKAH_A`), Goblin Archer |
| `ultimate.js`, `crystal.js` | ULTIMATE (dua terjangan + meteor); crystal lepas kendali dan tutorial kombo |
| `alur.js` | Urutan cerita, layar akhir, kemajuan |

## Aturan

- **Perpindahan beralasan.** Selama bertarung pendekar hanya berpindah karena menyerang, menghindar, atau terhempas. Tempat ia berhenti = titik awal soal berikutnya. Berjalan hanya di luar pertarungan. Origin Stone (0, 0) dan angka lantai tidak berganti selama satu pertarungan. Level 1 tidak memakai pijakan.
- **Salah = ulangi soal yang sama.** Akibat pilihan terlihat (tersapu gelombang, menabrak jebakan, tidak terangkat, mendarat pendek/jauh), lalu pilihan itu dicoret.
- **Damage:** persamaan benar (mendarat 25) senilai dengan tiga tebasan (8 + 8 + 9). Tangkisan 35 di fase sihir dan 20 di fase murka; dua tangkisan murka harus sama dengan `jatuhSetelah`.
- **Setelah tumbang:** bantuan Nenek mulai satu tingkat lebih tinggi tiap kali (`tumbangNaik`). Goblin Petarung mulai dari `titikSimpan` bila nyawanya sudah serendah itu; shaman mulai dari fase terakhir.
- **Kombo:** persamaan benar +2, salah −2; hitungan benar +1, salah −1; maks 8. Sebelum crystal didapat, kombo menambah damage. ULTIMATE belum ada saat melawan goblin dan shaman.
- **Akar di fase sihir:** giliran pertama lintasan tersambung sampai lantai di kedua akar. Sesudahnya garis berhenti di bola, dan akar kedua dicari dengan simetri dari puncak.
- **Fase sihir:** setelah siswa memilih, bola arwah muncul langsung di akar sisi shaman (`bersama/pusaran-arwah.js`), lalu ditangkis, tiga tebasan, lalu tebasan shaman hanya tipuan: ia teleport ke belakang pendekar (x = 1, 2, atau 3 di sisi kiri) dan menebas dalam bullet time, satu hitung cepat. Benar = terdorong tanpa damage, salah = kena; keduanya berhenti di tempat yang sama. Posisi bertukar tiap giliran (`G.sisi`: 1 = shaman di kanan). Bullet time memperlambat jam adegan (`G.lambat`), sedangkan waktu menjawab memakai jam pemain (`G.nyata`).
- **Fase murka:** shaman terbang dan melempar bola dengan a > 0. Bola masuk tanah di akar q dan muncul di kaki pendekar p. Setelah menerima damage tangkisan `jatuhSetelah` ia jatuh, pendekar melompati api arwah (a < 0), lalu tiga tebasan. Jawaban salah tidak mengurangi hitungan tangkisan. Bila nyawanya masih di atas sisa terakhir, ia terbang lagi.
- **Akhir shaman:** nyawanya berhenti di 10, crystal lepas dari tongkat dan memaksa ULTIMATE sebagai penutup. Nenek menstabilkannya, lalu tutorial kombo.
- **ULTIMATE = tiga pukulan:** terjang, terjang balik, meteor parabola, masing-masing dengan impact frame dan jeda saat kena. Saat crystal lepas kendali ketiganya selalu keluar. Di tutorial, charge 1 dan 2 membuka terjangan dan charge 3 memperkuat meteor (sama dengan Level 2). Tempo diatur di awal `ultimate.js` (`DDUR`, `UD`, `HENTI`, `KILAT`, `JEDA_TERJANG`); jaga layar berkilat kurang dari tiga kali per detik.
- **Bantuan Nenek** turun tiap tahap, naik setelah 2 kali salah, dan tidak pernah memuat jawaban. Ia diam selama hitung cepat dan di fase murka ia hanya memberi petunjuk pada bola pertama, lewat tombol "Tanya Nenek", atau setelah jawaban salah.

## Mengubah soal

Satu pola di `TAHAP` = jarak akar `D`, nilai `a`, dan titik `t: [jarak dari p, y]`. Permainan memilih sendiri `p`, pengecoh, dan urutan. Pengecoh disusun `susunOpsi` supaya jawaban benar tidak punya ciri tetap: di soal mencari a, jawaban bisa menjadi a terkecil, tengah, atau terbesar; di soal membaca lintasan, pilihannya dua nilai a × dua pasang akar. Pola fase murka perlu a > 0 dengan titik di kanan q (tempat tangan shaman, x paling besar 7 setelah p dan y antara 2 dan 4). Persamaan yang sudah muncul dihindari selama masih ada yang baru.

## Sprite

Strip mendatar di `sprite/`, menghadap kanan untuk pendekar dan kiri untuk musuh serta Nenek; ukuran, jangkar, dan durasi ada di tabel `STRIP` tiap berkas (`k: 0.5` = piksel rinci). Busur Parabola dimuat dari `../bersama/gear/`: diberikan Nenek setelah latihan dalam keadaan kusam, selalu di belakang pendekar, dan menyala setelah crystal didapat (`pasangGear`, `terimaGear` di `crystal.js`). Origin Stone dimuat dari `../bersama/origin-stone/`.
