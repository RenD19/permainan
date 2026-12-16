# Serangan Goblin

Pertarungan melawan **Goblin Pemanah**, **Goblin Dukun**, **Goblin Pemburu**, dan bos **Kepala Goblin**. Setiap serangan musuh hanya punya satu lintasan aman.

1. **Hitung lompatan.** Titik pijak, titik mendarat, dan titik aman ditandai di sumbu. Siswa menulis fungsi kuadrat yang melewati semua titik itu (bentuk puncak, bentuk akar, lalu bentuk umum).
2. **QTE lompat.** Tekan Spasi/Enter/tombol LOMPAT saat lingkaran emas menyentuh lingkaran putih. Lintasan salah = terkena proyektil di titik pertama lintasan menyimpang, disertai umpan balik spesifik. Lintasan benar tapi waktu meleset = terserempet (−10).
3. **QTE tebas.** Jawab 4 soal hitung cepat pilihan ganda (tombol 1–4 atau klik) sebelum waktu habis: bilangan bulat negatif dengan empat operasi dasar, yaitu tambah, kurang, kali, dan bagi (satu soal tiap operasi, urutannya acak). Besar angkanya naik per level (`SOAL_QTE` di mesin; Level 1 perkalian sampai 5, Level 2 sampai 9, Level 3 sampai 12). Pengecoh berasal dari kesalahan tanda yang umum. Jawaban salah menampilkan pembahasan singkat. Tiap jawaban benar = satu tebasan.

### Bos: Kepala Goblin

- **Bola api** (serangan biasa): dihindari dengan melompat, parabola terbuka ke bawah.
- **Badai Api** (serangan area): membakar seluruh permukaan sampai garis panas y = −1, jadi petualang harus **menggali terowongan** mengikuti parabola terbuka ke atas dari lubang masuk ke lubang keluar. Terowongan terlalu dangkal terbakar, terlalu dalam menabrak batu keras. Animasinya memakai aset gali petualang (masuk, merayap, keluar).
- **Ritual pemulihan (bertingkat)**: saat petualang menyerang, bos merapal ritual dengan 3 segel. Tiap jawaban benar mematahkan satu segel dan mengurangi pemulihan: Kepala Goblin (+12) 0 benar +12, 1 benar +8, 2 benar +4, 3 benar ritual patah. Bos +10 memulihkan +10/+7/+3. Segel menampilkan "pulih +N" yang berkurang tiap jawaban benar.
- **Checkpoint bos**: tiap bos level punya checkpoint (penanda emas di bar nyawa). Raja Kobold dan Griffin: di ambang amukan/mengudara (50%); tumbang setelahnya mengulang fase itu dari awal, bukan nyawa penuh. Kepala Goblin: di 50% nyawa (Inferno di 30% muncul lagi). Amukan Terakhir tetap punya checkpoint sendiri. Musuh biasa tidak punya checkpoint.
- **Inferno** (ultimate, sekali saat nyawa ≤ 30%): bos merapal selama 15 detik. Pemain memilih **lempar batu** (3 soal kilat, angka kecil, 2,5 detik per soal; benar 2 membatalkan Inferno dan memberi serangan bonus) atau **paksa menyerang** (tebasan ×2, lalu tetap terkena Inferno −45 kecuali bos sudah kalah). Kartu pilihan menampilkan sisa nyawa dan peringatan bila Inferno akan menumbangkan.

### Desakan cakar (serangan jarak dekat kobold)

Serangan dengan `desakan: { langkah, kerusakan }` (Prajurit Kobold serangan 2–3, Cakar Raja):

1. Kobold mendekat lalu **maju selangkah tiap soal QTE** hitung cepat (`langkah` soal, 2–3). Petualang mundur selangkah: benar = selamat, salah = tergores (`kerusakan`, bawaan 6) tetapi tetap mundur, jadi soal fungsinya sama.
2. Setelah terdesak di titik pijak, kobold berdiri **di sumbu simetri** (garis putus-putus). Titik dengan tanda `'sembunyi'` (`[4, 0, 'titik mendarat', 'sembunyi']`) tampil sebagai **(?, 0)**: siswa mencarinya sebagai cerminan titik pijak, q = 2·sumbu − p. Titik itu terungkap saat lintasan siswa melewatinya (tidak di Sulit).
3. Lompatan tepat mendarat di belakang kobold: **serangan punggung**, +1 detik tiap soal tebas. Hanya ada **cakar bawah** (sabetan pendek dari kobold) untuk lintasan yang terlalu rendah. Lintasan yang lebih tinggi dari celah di atas kepala kobold tidak dicakar: petualang melayang terlalu tinggi lalu kena **damage jatuh** saat mendarat (sebesar kerusakan serangan itu), dengan umpan balik "Jatuh keras!" yang menyebut tinggi lintasan di sumbu dan tinggi celah.
4. Kelas jauh: soal mundur menggantikan QTE hindar (goresan sama dengan pedang, `kerusakan`), lalu lompati kobold seperti pedang, berbalik, dan tembak punggungnya (4 soal QTE).

Titik pijak desakan boleh sampai x = −1,5 (arena menampilkan x ≥ −1,8). Petunjuk otomatis menjelaskan cerminan tanpa langsung memberi q di petunjuk 1.

### Satu ide kunci per level

Tiap level melatih satu ide kunci fungsi kuadrat, sesuai Path Stone di lore:

| Level | Ide kunci | Bentuk soal |
|---|---|---|
| 1 Hutan Perbatasan | koefisien a: tanda = arah buka (bukit lompat, lembah gali), besar = lebar | bentuk puncak; Dukun membalik tanda (lompat ↔ gali dengan titik yang sama) |
| 2 Sarang Kobold | akar dan sumbu simetri x = (p + q) : 2, termasuk akar negatif | bentuk akar |
| 3 Puncak Griffin | puncak (h, k) dan nilai maksimum; pijakan di lereng | bentuk puncak |
| Final (belum dibuat) | bentuk umum | bentuk umum |

Kalimat ide kunci ditulis di `TEKS_LEVEL.ideKunci` (tampil sebagai kartu "Ide kunci level ini" di panel Cara bertarung). Game juga menempelkan satu kalimat pengingat ide kunci ke petunjuk pertama tiap serangan (`catatanIde()` di mesin, memakai `window.LEVEL`). Tidak ada fungsi lintasan yang sama di dua serangan mana pun.

Ada 3 petunjuk bertingkat per serangan, mode santai (waktu QTE lebih panjang), dan catatan pertarungan yang bisa disalin di akhir.

Sprite (goblin, proyektil, aksi lompat/tebas petualang, karakter pemain) dibuat dari skrip Python di folder proyek `musuh-goblin/` dan disematkan sebagai atlas base64 di `index.html`.

## Karakter pemain & senjata

Di layar pembuka pemain memilih karakter (pilihan tersimpan di perangkat, `localStorage['permainan.karakter']`). Bisa juga lewat `?karakter=<id>`, misalnya `index.html?karakter=rimba`.

| Karakter | Senjata | Serangan balik saat QTE |
| --- | --- | --- |
| Petualang | Pedang (dekat) | menerjang lalu menebas: 6 per jawaban benar, kombo 4/4 +4 |
| Pemanah Rimba | Busur (jauh) | hindari serangan musuh dengan QTE hitung cepat (3 soal, +1 detik per soal), lalu tulis fungsi lintasan panah: kena = 30 |
| Penyihir Muda | Tongkat sihir (jauh) | hindari serangan musuh dengan QTE hitung cepat (3 soal), lalu tulis fungsi lintasan bola sihir: kena = 34 |

**Kelas jauh (busur & tongkat sihir): kebalikan kelas pedang.** Kelas pedang memakai fungsi kuadrat untuk menghindar (melompat/menggali) dan QTE untuk menyerang. Kelas jauh memakai QTE untuk menghindar dan fungsi kuadrat untuk menyerang. Kelas ini untuk pemain yang sudah menguasai kelas pedang, jadi baru terbuka setelah Griffin dikalahkan.

1. **QTE hindar.** Di awal tiap giliran musuh menyerang lebih dulu dan menembakkan proyektilnya satu per soal. Pemain menjawab soal hitung cepat yang sama dengan QTE tebas (bilangan bulat negatif, + − × :, batas angka per level dari `SOAL_QTE`). Benar = petualang melompat dan proyektil lewat di bawah kakinya. Salah atau waktu habis = terkena 34% kerusakan serangan itu (serangan 30 → −10). Semua benar = tembakan berikutnya +4.
2. **Bidik.** Musuh maju ke x = titik terakhir serangan itu, dan satu titik indikator menandai sasarannya. Pemain menulis fungsi kuadrat lintasan panah atau bola sihir.
    - **Titik tangan.** Proyektil lepas tepat dari tangan, satu satuan di atas kaki petualang: kaki di (x₀, y₀) → tangan di (x₀, y₀ + 1), misalnya kaki (0, 0) → tangan (0, 1). Lintasan harus melewati titik ini (konstanta `TANGAN` di mesin). Titik tangan tampil di arena dan di daftar titik panel.
    - **Musuh darat** berdiri di (x, 0): titik intinya ada di kakinya, jadi x itu sebaiknya menjadi akar fungsi.
    - **Musuh terbang** melayang dengan badan di titik indikator (x, k), k = ketinggian terbang dibulatkan ke 0,5 lalu +1 (Kelelawar dan Gargoyle 3,5, Griffin 2,5). Titik itu adalah intinya.
    - **Kotak musuh (hitbox).** Badan musuh berupa kotak selebar 0,8 dan setinggi 1,9 (dikali `skala` musuh) dari kakinya, digambar putus-putus saat membidik (`KOTAK_W`, `KOTAK_H`, `kotakMusuh`). Tidak ada batas tinggi: lob boleh keluar dari tepi atas layar, dan segitiga di tepi atas menunjukkan tinggi proyektil (`y = …`) serta tinggi puncaknya (`puncak y = …`).
    - **Tanpa grafik saat mengetik.** Di semua tingkat kesulitan, lintasan kelas jauh baru digambar setelah menembak (seperti Sulit), dan jejak tembakan terakhir tetap tergambar merah sampai fungsinya diubah. Slider Mudah tidak dipakai untuk kelas jauh.
    - Petunjuk khusus kelas jauh: bentuk akar y = a(x − x₁)(x − x₂) untuk musuh darat (pilih akar kedua sendiri, lalu cari a dari titik tangan), bentuk puncak y = a(x − h)² + k untuk musuh terbang (cari a dari titik tangan). Contoh di petunjuk memakai pecahan, misalnya y = (−1/6)(x − 7)x untuk tangan (1, 1) dan musuh di (7, 0).
3. **QTE tembak.** Ketuk TEMBAK saat lingkaran emas menyentuh lingkaran putih (sempurna +4, terlalu cepat/telat ×0,6). Proyektil terbang mengikuti fungsi pemain dari tangan dan ditelusuri titik demi titik (`lintasKontak`): **benda pertama yang disentuh** menentukan hasilnya. Kotak musuh = kena; tanah, tugu batu Gargoyle/Griffin, atau tebing penghalang (`tebing`) = proyektil berhenti di situ. Kena dinilai bertingkat: **inti** (nilai fungsi di x musuh paling jauh 0,25 dari sasaran, `INTI_TEMBAK`) = **kritikal ×1,5** (`KRITIKAL`); kena badan di luar inti = **pinggir**, kerusakan biasa, dan umpan balik menyebut nilai fungsi di x musuh dibanding inti. Lintasan yang tidak melewati titik tangan membuat proyektil **gagal lepas**: jatuh di depan kaki (panah tertancap, bola sihir pecah) dan umpan balik menyebut nilai fungsi di x tangan. Kena = busur 30, tongkat 34 (inti ×1,5). **Paling banyak 3 tembakan per soal** (`MAKS_TEMBAKAN`): setelah tembakan ketiga meleset (dan QTE hindar), panel menampilkan contoh lintasan yang tepat di inti sebagai garis hijau, kotak fungsi dikunci, dan tombol **Serangan berikutnya** membawa ke soal berikutnya tanpa QTE hindar tambahan. Musuh tidak terluka di soal yang habis. Proyektil yang meleset jatuh ke tanah: **anak panah tertancap** miring sesuai arah jatuhnya, bergoyang sebentar, lalu memudar dan hilang setelah sekitar 3 detik; **bola sihir hancur** saat menyentuh tanah (kilat, cincin, pecahan kristal, bekas hangus) dalam sekitar 1,6 detik. Umpan balik menyebut nilai fungsi di x sasaran (dan akar-akarnya untuk musuh darat), lalu musuh menyerang lagi (QTE hindar) sebelum pemain mencoba lagi. **Penilaian** (`cekTembakan`): kena bila lintasan melewati tangan dengan toleransi 0,05 (`TOL_TEMBAK`), a < 0 (parabola membuka ke bawah), dan menyentuh kotak musuh sebelum menyentuh tanah atau tebing. Umpan balik meleset menyebut sebabnya: membuka ke atas, jatuh ke tanah sebelum musuh, melesat di atas musuh, atau menabrak tebing (dengan tinggi lintasan di tebing itu). Catatan akhir menghitung tembakan, kena inti, kena pinggir, dan rata-rata tembakan per kena; `window.__tembak()` memberi daftar tiap tembakan (hasil dan jarak dari inti) untuk pengukuran di kelas. **Pembulatan:** bila lintasan sudah melewati sasaran dan hanya a yang meleset paling banyak 0,05 dari a yang tepat (misalnya −0,16 atau −0,2 untuk −5/32), proyektil gagal lepas dengan hukuman ringan: cukup 1 soal hindar (tanpa bonus hindaran sempurna; saat amukan Raja Kobold 1 langkah mundur), dan umpan balik menyebut a yang tepat sebagai pecahan. Baris "Terbaca sebagai" menampilkan koefisien yang bukan dua desimal tepat sebagai pecahan, misalnya y = (−5/32)x² + 1,25x + 1.

Saat musuh mengamuk, terjangannya (QTE HINDAR) menggantikan QTE hindar hitung cepat. Amukan bercakar (`amukan.cakar`, Raja Kobold) juga berlaku untuk kelas jauh: cakar jarak dekat (soal mundur) lalu terjangan sebelum membidik. Bila tembakan meleset saat amukan itu, Raja membalas dengan cakar jarak dekat saja (bukan proyektil, karena busur silangnya sudah dibuang), lalu melompat kembali ke tempatnya dan petualang kembali ke titik pijak untuk memperbaiki fungsi. Ritual pemulihan hanya berlaku untuk kelas pedang.

**Amukan Terakhir untuk kelas jauh.** Terjangan dan sapuan Bulan Sabit sama dengan pedang (soal bilangan negatif, lalu gali a > 0). Serangan kejutan terakhirnya berupa satu tembakan panah/bola sihir lurus ke leher Raja dengan Bulan Purnama dan Ledakan Bintang (bukan tebasan); petualang terdorong mundur dalam gerak lambat dan tetap menghadap Raja.

**Skill area (serangan `jenis: 'gali'`) untuk kelas jauh.** Saat bos memakai skill area, pemanah dan penyihir menggali terowongan persis seperti kelas pedang: fungsi lintasan terowongan, QTE gali, dan batas tembus yang sama (tanpa QTE hindar dan tanpa titik tangan). Terowongan yang tepat membuat mereka muncul dari tanah dengan serangan kejutan (`galiMenyerang`), lalu langsung menembak dengan 4 soal QTE serang dari tempat muncul. Di mesin, `jauhTembak()` (= kelas jauh dan serangan bukan gali) menentukan kapan giliran tembak berlaku.

Saat musuh pusing atau pemain memaksa menyerang (ultimate), kelas jauh tetap memakai 4 soal QTE serang (`kerusakan`, `kombo`). Angka diatur di `karakter.js`: `tembak`, `tambahanWaktu`, `hindar: { soal, kerusakan, bonus }`. Catatan akhir menampilkan jumlah serangan yang terhindar.

**Serangan meleset.** Jika soal QTE salah atau waktunya habis, petualang tetap menebas (atau panah/bola sihir tetap terbang), tetapi musuh menghindar: sprite-nya bergeser sedikit menjauh lalu kembali, dan muncul tulisan "Meleset"/"Waktu habis".

**Menghadap kiri.** Semua animasi protagonis (termasuk terowongan) dicerminkan saat `S.pl.face = -1`, dan proyektil busur/tongkat diarahkan ke posisi musuh yang sebenarnya, kiri maupun kanan. Berkas sprite cermin ada di folder proyek `karakter-petualang/karakter/<id>/frame_32px_kiri` dan `lembar_karakter_kiri.png`.

Tiap kelas punya versi perempuan dengan senjata yang sama: **Petualang Wanita** (pedang, rambut panjang berpita), **Pemanah Wanita** (busur, rambut kepang), dan **Penyihir Wanita** (tongkat, rambut panjang bertopi).

**Busur dan tongkat sihir terkunci** sampai Griffin Raja Langit dikalahkan (Level 3 selesai, `localStorage['permainan.selesai.level3']`). Sebelum itu kartu karakternya tampil abu-abu dengan gembok, dan hanya karakter pedang yang bisa dipilih. Saat Level 3 selesai pertama kali, muncul pemberitahuan senjata baru terbuka. Kunci diatur per senjata lewat `kunci: { level, label, pesan }` di `karakter.js`. Mode pratinjau guru (`?pratinjau=1`) membuka semua karakter.

Aturan senjata dan daftar karakter ada di `karakter.js` (seperti `musuh.js`): `kerusakan`, `kombo`, `tambahanWaktu`, `jarak` (`dekat`/`jauh`), dan untuk senjata jauh `proyektil: { tinggi, lama, jeda, putar, jejak }`. Lintasan proyektil: x bergerak rata, y = y₀ + (y₁ − y₀)u + 4h·u(1 − u), jadi y adalah fungsi kuadrat dari x dengan lengkung setinggi `tinggi`.

**Gambar karakter** dirakit dari bagian-bagian di folder proyek `karakter-petualang/`:
- `karakter_data.py`: satu blok per karakter: `rambut` (jambul, rapi, kuncir, topi_penyihir, tudung, panjang_pita, kepang, topi_penyihir_panjang), `ransel` (kulit, tanpa), `senjata` (pedang, busur, tongkat), dan `warna` per kelompok (rambut, kulit, mata, syal, baju, celana, sepatu, sabuk, topi, sihir, logam).
- `karakter.py`: pustaka bagian (gaya rambut, palet warna, animasi serang tiap senjata, proyektil). Gaya rambut atau senjata baru ditambahkan di sini.
- `export_karakter.py`: frame dan GIF pratinjau tiap karakter + `karakter/lembar_karakter.png`.

Tiap karakter menjadi baris atlas `<id>_<animasi>` (idle, jalan, lompat, serang, kena, gali, masuk, keluar, terowongan, proyektil). Langkah menambah karakter: isi blok di `karakter_data.py`, jalankan `musuh-goblin/export.py` lalu `musuh-goblin/game/build.py`, lalu tambahkan `{ id, nama, senjata }` di `karakter.js`. Id tidak boleh sama dengan nama sprite musuh (ekspor menolak jika bentrok).

## Tingkat kesulitan

Pilihan **Kesulitan** di kepala layar (tersimpan di perangkat, `localStorage 'permainan.kesulitan'`). Waktu QTE tetap diatur **Mode santai**, terpisah dari kesulitan.

| Tingkat | Cara menulis fungsi | Lintasan di arena |
|---|---|---|
| **Mudah** | Tanpa mengetik: slider untuk parameter bentuk soal (bentuk puncak a, h, k; bentuk akar a, x₁, x₂; bentuk umum a, b, c), dengan tombol −/+ dan rumus yang tampil hidup. Di **Level 1 hanya a** yang bisa digeser (letak sudah tetap), sesuai ide kunci level itu. | Tergambar langsung |
| **Normal** | Mengetik seperti biasa | Tergambar langsung |
| **Sulit** | Mengetik, petunjuk hanya 1 | Tidak digambar saat merencanakan dan saat QTE; tampil saat melompat/menembak, lalu jejak percobaan terakhir (merah) tetap terlihat sampai fungsinya diubah |

- **Bantuan memudar (Mudah):** setelah 2 serangan berhasil dengan slider, serangan berikutnya harus diketik sendiri (lintasan tetap tergambar). Dua kali meleset saat mengetik → slider kembali.
- **Daftar nilai a** berisi kelipatan 0,25 ditambah satu nilai yang membuat lintasan melewati titik jangkar (titik pijak, atau tanganmu untuk kelas jauh) pada letak yang sedang dipilih, sehingga a seperti −2/5 tetap bisa dicapai.
- **Kelas jauh:** tanpa slider; fungsi selalu diketik dan lintasan baru tampil setelah menembak (lihat bagian kelas jauh).
- **Naik tingkat:** musuh yang kalah di Mudah tanpa petunjuk memunculkan tombol "Naik ke Normal".
- **Kunci guru:** buka `serangan-goblin/index.html?level=1&kesulitan=mudah` (atau `normal`/`sulit`). Kunci tersimpan di perangkat itu dan pilihan di kepala layar terkunci 🔒; `?kesulitan=bebas` membukanya.
- **Catatan pertarungan** menyebut kesulitan dan berapa lintasan diselesaikan dengan slider, diketik sendiri, atau tanpa grafik.

## Bentuk soal: pilihan ganda (Level 1)

`TEKS_LEVEL.bentukSoal = 'pilihan'` (di `musuh.js`) membuat siswa **memilih** fungsi lintasan dari 4 pilihan, bukan mengetik atau menggeser slider. Level lain tetap mengetik. Guru bisa menimpanya lewat URL: `?soal=ketik` (kembali mengetik) atau `?soal=pilihan` (pilihan ganda di level mana pun). Pratinjau guru selalu memakai kolom ketik.

- **Pilihan dibuat otomatis** dari titik-titik serangan, dalam bentuk soal serangan itu (puncak, akar, umum), juga untuk tembakan kelas jauh. Pengecoh berasal dari kesalahan yang umum: tanda a terbalik (bukit ↔ lembah, selalu ada), a dibagi jarak alih-alih jarak kuadrat, pembagian a terbalik, tanda h/akar terbalik, tanda b/c terbalik (bentuk umum). Tiap pengecoh diperiksa benar-benar meleset; jawaban benar selalu tepat satu. Urutan diacak.
- **Pilihan salah tetap dijalankan:** petualang melompat/menggali/menembak mengikuti pilihan itu. Pedang: kerusakan otomatis diganti serangan balik musuh yang dihindari lewat QTE hindar (keputusan j 2026-12-14): 2 soal untuk pilihan salah pertama di serangan itu, lalu 3, lalu 4, −8 tiap soal salah, tanpa bonus hindaran sempurna. Kelas jauh memakai QTE hindar bawaannya. Setelah itu pilihan dicoret dan jejak merahnya tertinggal di arena bersama umpan balik biasa.
- **Kesulitan:** Mudah = 3 pilihan, lintasan pilihan langsung tergambar. Normal = 4 pilihan, lintasan baru terlihat setelah bergerak. Sulit = seperti Normal, petunjuk 1, dan setelah salah pilihan diacak ulang tanpa coretan (tidak bisa menang dengan eliminasi).
- Di Mac: tombol 1–4 atau A–D memilih, Enter melompat.
- **Catatan pertarungan** mencatat jumlah pilihan salah dan jenis kesalahannya (mis. "tanda a terbalik 2×"), juga per serangan di teks yang disalin.

## Mode pratinjau (untuk guru)

Buka `index.html?pratinjau=1` (atau tautan kecil **Pratinjau musuh** di bawah layar pilihan level) untuk memeriksa aksi tiap musuh tanpa bermain dari awal. Gabungkan dengan level: `?level=2&pratinjau=1`, dan pilih musuh langsung dengan `&musuh=<id>` (misalnya `&musuh=kobold-raja`).

- **Pilih musuh** di daftar atas; pilihan "Level N ›" memuat level lain.
- **Tab Serangan**: tiap serangan (termasuk serangan amukan) punya tombol **Benar** (jawaban diisi otomatis, petualang melompat/menggali tepat) dan dua lintasan salah: **Tinggi/Rendah** untuk lompatan, **Dangkal/Dalam** untuk terowongan. Untuk kelas jauh, **Tinggi/Rendah** dicari sampai benar-benar meleset dari kotak musuh, dan tombol **Pinggir** memperlihatkan tembakan yang mengenai badan di luar inti (kerusakan biasa). Kartu serangan dibangun ulang saat karakter diganti. Lintasan salah memakai titik pijak dan mendarat yang sama, jadi umpan balik yang tampil sama dengan yang dilihat siswa. Serangan desakan (Desakan Cakar) memutar soal mundur, lompatan ke cerminan titik pijak, lalu serangan/tembakan punggung; **Rendah: sambar** memperlihatkan Sambar Melompat. Bos dengan sapuan terakhir (Raja Kobold) punya dua kartu tambahan: sapuan cakar terakhir versi biasa dan versi **cermin** (Raja di kiri, akar negatif). Jawaban benar memutar Tebasan Bulan Purnama; jawaban salah berhenti di checkpoint panel rencana.
- **Tab Fase & animasi**: kartu pengenalan, ritual pemulihan (dipatahkan atau musuh pulih), ultimate, amukan (buang senjata + cakar melee + terjangan), Amukan Terakhir lengkap (soal bilangan negatif dengan gerak lambat, lalu sapuan terakhir yang dijawab benar), cakar + terjangan saja, serta setiap baris animasi sprite (diulang terus).
- **Tab Protagonis**: pilih salah satu dari 6 karakter (semua terbuka di pratinjau; label menandai yang masih terkunci di game), putar tiap animasinya berulang (diam, jalan, lompat, serang, kena, gali, masuk/keluar tanah, terowongan), centang **Cermin (hadap kiri)** untuk melihat versi menghadap kiri, dan picu serangan: untuk pedang 4 soal QTE (**Semua benar** mengenai musuh, **Semua salah** musuh menghindar); untuk busur/tongkat satu giliran penuh (QTE hindar lalu tembakan dengan fungsi benar, atau semua soal salah dan fungsi salah sehingga meleset).
- **Pilihan**: *QTE otomatis* (tekan tepat waktu; matikan untuk mencoba telat/terlalu cepat sendiri), *Lanjut tebas* (setelah lompatan benar lanjut ke QTE tebas), *Kebal* (nyawa petualang tidak habis), dan *Soal* (soal tebas/lempar batu dijawab benar, salah, atau manual).

**Di ponsel** (lebar ≤640 px, atau lanskap dengan tinggi ≤500 px, misalnya vivo Y21 di Chrome Android) pratinjau memakai tata letak satu layar tanpa gulir halaman: potret = arena 4:3 di atas, panel game, lalu panel pratinjau yang menggulir sendiri; lanskap = arena setinggi layar di kiri, kepala ringkas + panel game + panel pratinjau di kanan. Tombol pratinjau setinggi ≥40 px. Aturan ini tidak berlaku di iPad, Mac, atau mode papan pintar.

Arena berukuran tetap selama aksi: di layar lanskap panel game (rencana, soal QTE, HINDAR) berada di kolom kanan di atas panel pratinjau; di layar potret arena berukuran 4:3. Memilih aksi baru membatalkan sisa aksi sebelumnya, dan tombol pratinjau terkunci sampai aksi selesai atau berhenti di panel rencana.

Mode pratinjau tidak menyimpan kemajuan level. Daftar level yang bisa dipilih ada di `PV_LEVELS` dalam `index.html`.

## Level lain dengan mesin yang sama

`index.html` memilih berkas musuh dari parameter URL: tanpa parameter (atau `?level=1`) memuat `musuh.js`, `?level=2` memuat `musuh-level2.js`, dan seterusnya. Formatnya sama persis dengan `musuh.js`. Saat musuh terakhir kalah, game menyimpan `permainan.selesai.level<N>` di localStorage agar layar pilihan level menandainya selesai. Daftarkan levelnya di `LEVELS` pada `index.html` root dengan tautan `serangan-goblin/index.html?level=N`.

## Menambah musuh baru

Semua musuh ada di **`musuh.js`**. Untuk menambah musuh, salin satu blok `MUSUH.push({...})`, ubah isinya, lalu buka `index.html`. Berkas lain tidak perlu disentuh.

```js
MUSUH.push({
  id: 'pemburu',                  // wajib, unik
  nama: 'Goblin Pemburu',         // wajib
  deskripsi: 'Kalimat pengenalan musuh.',
  nyawa: 100,                     // nyawa musuh (bawaan 90)
  kerusakan: 30,                  // nyawa petualang yang hilang saat terkena (bawaan 25)
  waktuSoal: 6.5,                 // detik per soal QTE hitung cepat (bawaan 8)
  proyektil: 'panah',             // 'panah' | 'bola' | 'gelombang' | 'api' | 'baut' | 'baut-raja' | 'cakar' | 'cakar-raja' | 'sonar' | 'batu' | 'bulu' | 'bulu-emas' | 'angin'
  titikTembak: [-0.7, 1.05],      // asal proyektil relatif ke kaki musuh
  warnaPercikan: '#ffd0c0',
  sprite: 'pemanah',              // sprite bawaan 'pemanah' / 'dukun' / 'kepala', atau gambar sendiri:
  // sprite: { gambar: 'sprite/goblin-pemburu.png', ukuran: 32, diam: [0, 2], serang: [1, 4], kena: [2, 1] },
  latar: { langit: ['#5a3b3b', '#d6a77a'], pohon: '#5b3a2a', tanah: '#5e5434', bulan: false, bintang: false },
  serangan: [                     // wajib, minimal satu
    { judul: 'Panah fajar', bentuk: 'akar',          // 'puncak' | 'akar' | 'umum'
      titik: [[0, 0, 'titik pijak'], [4, 0, 'titik mendarat'], [1, 3, 'celah aman']] },
  ],
});
```

**Cukup tulis titiknya.** Game menghitung sendiri:
- koefisien parabola dari tiga titik pertama (titik dengan x terkecil = titik pijak, x terbesar = titik mendarat);
- tiga petunjuk bertingkat sesuai bentuknya (boleh ditimpa dengan `petunjuk: ['...', '...', '...']`);
- label chip di kotak info serangan: label titik tampil ringkas, `'titik pijak …'` menjadi **pijakan …** dan awalan `'titik '` lainnya dibuang (label lengkap muncul saat kursor diarahkan). Tulis label pendek, misalnya `'celah aman'`, agar ketiga chip muat dalam satu baris;
- proyektil yang lewat di atas kepala dan di bawah kaki lintasan benar (boleh ditulis sendiri: `proyektil: [['panah', 1.5, 'bawah'], ['bola', 3, 'atas'], ['gelombang', 3]]`).

**Pemeriksa otomatis.** Kalau datanya bermasalah, kotak merah "Periksa musuh.js" muncul di bawah arena dan serangan itu dilewati. Yang diperiksa: bentuk dikenal, minimal 3 titik dengan x berbeda, semua titik pada satu parabola, parabola terbuka ke bawah, lintasan muat di arena (x dari −1 sampai 7, puncak ≤ 6,5, titik pijak/mendarat tidak di bawah tanah), dan setiap proyektil disimulasikan agar tidak mungkin mengenai petualang yang lintasannya benar.

**Fitur bos (opsional).** Lihat blok Kepala Goblin di `musuh.js`.
- `jenis: 'gali'` pada serangan: dihindari dengan menggali. Parabola harus terbuka ke atas, lubang masuk dan keluar di y = 0, titik terdalam antara −1,4 dan −4,2, dan cukup lama berada di bawah garis panas. Batu keras di bawah lintasan dibuat otomatis. `kerusakan` per serangan boleh ditulis.
- `regenerasi: { jumlah: 12, batasBenar: 3 }`: ritual pemulihan saat petualang menyerang. Pulih = `jumlah × (batasBenar − benar) / batasBenar` (dibulatkan), 0 bila benar ≥ batasBenar.
- Checkpoint otomatis: musuh dengan `amukan` → `amukan.ambangNyawa`; musuh dengan `ultimate` tanpa amukan → 50% nyawa (`ckptFrac()` di index.html).
- `ultimate: { nama, ambangNyawa, kerusakan, waktuMemilih, soalBatu, batasBatu, waktuBatu, kaliSerang }`: rapalan besar saat nyawa turun ke ambang.
- `skala: 1.3`: sprite musuh digambar lebih besar.
- `gali: { nama, area, garis, gaya }`: teks dan efek serangan gali. Bawaannya badai api (`gaya: 'api'`); pilihan lain `'baut'` (hujan baut) dan `'cakar'` (gelombang cakar). Boleh ditulis per musuh atau per serangan.

- `galiMenyerang: 10` pada serangan gali: terowongan yang tepat membuat petualang muncul dari tanah dan langsung memberi kerusakan sebesar itu.
- `tebing: [x, tinggi]` (opsional `[x, tinggi, lebar]`, bawaan lebar 0,8): tebing penghalang untuk **kelas jauh** saja, di antara titik pijak dan musuh (x asli). Proyektil tidak bisa menembusnya, jadi lintasan harus lebih tinggi dari tebing. Kelas pedang tidak melihat tebing ini. Satu serangan per musuh memakainya (Goblin Pemanah 1, Goblin Dukun 3, Goblin Pemburu 3, Kepala Goblin 1, Pemanah Kobold 1, Raja Kobold 1, Kelelawar Gua 2, Gargoyle 1, Griffin 1); tingginya dipilih supaya contoh di petunjuk (akar kedua 1 satuan di belakang petualang) lewat di atasnya, sedangkan lintasan landai (akar kedua jauh di belakang) menabraknya.
- `amukan: { nama, ambangNyawa, kerusakan, waktuHindar, kurangiWaktuSoal, proyektil, pesan, sprite, serangan }`: fase kedua bos. Saat nyawa turun ke `ambangNyawa`, musuh membuang senjata jarak jauhnya, ritual pemulihan mati, dan setiap serangan diawali **terjangan** yang dihindari dengan QTE. Petualang lalu mendarat di titik pijak baru, yaitu titik pertama (x terkecil) serangan amukan itu. `sprite` berisi baris `diam`, `serang`, `kena`, `terjang`, `buang` pada gambar sprite yang sama. Contohnya Raja Kobold di `musuh-level2.js`. Serangan amukan boleh ditulis dengan `proyektil: []` supaya musuh hanya menerjang; lompatan petualang menjadi lompatan balasan, dan lintasan yang salah tetap terkena tangkisan.
- `arah: 'kiri'` pada serangan lompat (biasanya serangan amukan): musuh melompati petualang saat menerjang dan mendarat di belakangnya, di kiri layar. Kamera bergeser, sumbu x menampilkan bilangan negatif, dan lompatan balasan menuju x negatif (grafik di kuadran II). Tulis titik dengan x asli dari −7 sampai 1; titik pijak adalah titik dengan x **terbesar** (kanan), titik mendarat x terkecil. Contoh: `{ bentuk: 'akar', arah: 'kiri', titik: [[1, 0, 'titik pijak baru'], [-4, 0, 'titik mendarat'], [0, 2, 'titik di atas cakar']] }`. Kalau serangan berikutnya tanpa `arah`, musuh melompat balik ke kanan. Raja Kobold bergantian kiri, kanan, kiri.
- `sekarat: { nama, terjangan, waktuHindar, percepat, kerusakan, pesan }`: saat nyawa musuh habis, ia melancarkan rangkaian terjangan terakhir dengan cakaran raksasa (QTE hindar, makin cepat). Musuh kalah setelah terjangan terakhir. Kalau petualang tumbang di fase ini, Coba lagi hanya mengulang fase ini.

**Dua senjata dalam satu musuh.** Tiap serangan boleh menulis `senjata: 'baut'` (proyektil khusus serangan itu) dan `animasi: 'serang2'` (baris animasi kedua, ditulis di `sprite: { ..., serang2: [4, 4] }`). Contohnya Raja Kobold di `musuh-level2.js`: sabetan cakar memakai animasi `serang`, tembakan busur silang memakai `serang2`.

## Level 2: Sarang Kobold

`musuh-level2.js` berisi Prajurit Kobold (cakar), Pemanah Kobold (busur silang), dan bos Raja Kobold (baut, hentakan cakar bumi, Amukan ke kuadran II, Amukan Terakhir). Semua lompatan ditulis dalam bentuk akar. Sprite: `sprite/kobold-*.png`, dibuat dari skrip di folder proyek `musuh-kobold/`.

## Level 3: Puncak Griffin (musuh terbang)

`musuh-level3.js` berisi **Kelelawar Gua**, **Gargoyle Penjaga Tebing**, dan bos **Griffin Raja Langit** dengan latar pendakian gunung. Sprite: `sprite/kelelawar.png`, `sprite/gargoyle.png`, `sprite/griffin.png`, dibuat dari skrip di folder proyek `musuh-terbang/` (`terbang.py` + `export.py`).

Ide utamanya: musuh berada **di atas**, jadi proyektilnya datang miring dari atas. Lompatan yang terlalu tinggi tersambar, sehingga siswa harus memperhatikan puncak (h, k) sebagai nilai maksimum lompatan. Semua serangan Level 3 ditulis dalam bentuk puncak.

- **Kelelawar Gua** (`terbang: { tinggi: 2.6, ayun: 0.25 }`): sonar dari atas memaksa lompatan rendah; serangannya adalah satu lintasan yang digeser naik dan ke kanan (pergeseran puncak). Nyawa ≤ 40%: **Tukikan** (QTE hindar sebelum tiap serangan).
- **Gargoyle Penjaga Tebing** (`terbang: { tinggi: 2.5, tebing: true }`): berjaga di tugu batu, melempar bongkah batu. **Longsoran tebing** (`gali.gaya: 'longsor'`) dihindari dengan menggali. Saat diserang ia **membatu** (ritual pemulihan +10).
- **Griffin Raja Langit** (bos): fase 1 bertengger di batu puncak (hujan bulu, hembusan sayap = angin rendah di tanah + bulu tinggi, topan puncak = gali, merapikan bulu = pemulihan). Nyawa ≤ 50%: **Mengudara** (`amukan.terbang: { tinggi: 3.4 }`), menukik sebelum tiap serangan dan petualang mendarat di titik pijak baru, kadang di lereng (1, 1) atau tebing (0, 2). Nyawa habis: **Tukikan Terakhir** (5 tukikan beruntun + bulu emas raksasa).

**Kolom baru (bisa dipakai di level mana pun):**
- `terbang: { tinggi, ayun, tebing }`: musuh melayang setinggi `tinggi` (titik tembaknya ikut naik) dengan bayangan di tanah, atau berdiri di tugu batu bila `tebing: true`. Saat ditebas senjata jarak dekat, musuh turun ke tanah lalu naik lagi; panah dan sihir melengkung ke ketinggiannya.
- `amukan.terbang`, `amukan.kataTerjang: 'menukik'` (terjangan menjadi tukikan dari udara), `amukan.lemparSenjata: false`, `sekarat.proyektil` (gambar serangan raksasa terakhir).
- Proyektil `'sonar'`, `'batu'`, `'bulu'`, `'bulu-emas'`, dan `'angin'` (merayap di tanah seperti `'gelombang'`, dilompati).
- `gali.gaya: 'longsor'` (longsoran batu) dan `'angin'` (topan), `latar.gunung: true` dan `latar.salju` (warna salju puncak).

**Teks per level.** Berkas `musuh-levelN.js` boleh mengisi `window.TEKS_LEVEL = { judul: ['Sarang', 'Kobold'], warnaJudul, lokasi, selesai, ideKunci, caraBertarung: ['...', null, null], soalQte: { tambah: [min, maks], kali: [min, maks] } }`. Yang tidak diisi (atau `null`) memakai teks Level 1.

**Sprite sendiri.** Gambar PNG, satu baris per animasi (diam, serang, kena, dan opsional `merapal`), kotak 32×32, menghadap **kiri**. Contohnya `sprite/goblin-pemburu.png`. Musuh contoh "Goblin Pemburu" sudah ada di akhir `musuh.js` dengan `aktif: false`; ganti menjadi `true` untuk mencobanya. Catatan: kalau `index.html` dibuka langsung dari berkas lokal, sebagian browser menolak gambar potret di kartu pengenalan, tetapi sprite di arena tetap tampil.
