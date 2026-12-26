# Evaluasi cara siswa belajar

Kerangka ini dipakai **sebelum dan sesudah setiap perubahan game**. Tujuannya: memprediksi efek perubahan terhadap pengalaman belajar siswa, lalu mencatat apakah prediksi itu terbukti, supaya kerangka ini makin tajam dari waktu ke waktu.

## Alur kerja (wajib untuk setiap perubahan)

1. **Baca** berkas ini, terutama dimensi dan log terbaru.
2. **Posting briefing** di thread sebelum mengubah kode, memakai [templat briefing](#templat-briefing). Singkat: 6–10 baris.
3. **Kerjakan** perubahan. Saat menguji, kumpulkan bukti yang disebut di "Cara mengukur".
4. **Catat hasil** di [log](#log-prediksi-vs-hasil): untuk tiap prediksi tulis ✅ terbukti, ⚠️ sebagian, ❌ meleset, atau ⏳ belum bisa diukur (misalnya butuh siswa sungguhan). Masukkan entri log dalam PR yang sama.
5. **Perbarui kerangka** bila ada pelajaran baru: risiko yang berulang, ukuran yang ternyata tidak berguna, atau dimensi yang terlewat. Tulis di bagian [Pelajaran](#pelajaran-yang-sudah-terkumpul).

Perubahan murni teknis (perbaikan bug tanpa efek terlihat, refaktor) cukup briefing satu baris: "Tidak mengubah pengalaman siswa karena …".

## Kondisi game sekarang (acuan)

Ringkasan per 2026-12-03 (setelah PR #28). Perbarui bila alur besar berubah.

- **Alur:** Tutorial Jejak Parabola → L1 Hutan Perbatasan (Goblin Pemanah, Dukun, Pemburu, Kepala Goblin) → L2 Sarang Kobold (Prajurit, Pemanah, Raja Kobold) → L3 Puncak Griffin (Kelelawar, Gargoyle, Griffin). Final (bentuk umum) = Level 4 di `duel-kawah/`.
- **Kelas pedang** (awal): fungsi kuadrat untuk **menghindar** (lompat parabola melewati titik-titik, atau gali terowongan untuk serangan area), lalu **QTE tebas** 4 soal hitung cepat untuk menyerang.
- **Kelas jauh** (busur terbuka setelah Level 2, tongkat setelah Level 3; sejak 2026-12-16, sebelumnya keduanya setelah Griffin): **QTE hindar** 3 soal → **tulis fungsi** lintasan proyektil dari tangan (x₀, y₀ + 1) ke sasaran (akar di kaki musuh darat, atau titik indikator musuh terbang) → QTE tembak. Sejak 2026-12-12 tembakan dinilai dengan **kotak musuh** (hitbox) dan benda padat (tanah, tugu batu, tebing penghalang di 9 serangan): kena inti (±0,25 dari sasaran) = kritikal ×1,5, kena badan = pinggir; paling banyak 3 tembakan per soal, lalu contoh lintasan dan soal berikutnya; lintasan baru tampil setelah menembak (tanpa slider), tanpa batas tinggi (penanda puncak di tepi atas). Saat bos memakai skill area, kelas jauh menggali seperti pedang lalu serangan kejutan (PR #28). Saat terdesak cakar kobold (desakan), kelas jauh melompati musuh ke titik cerminan seperti pedang, lalu berbalik dan menembak punggungnya lewat 4 soal QTE. Saat amukan Raja Kobold, tembakan meleset dibalas cakar jarak dekat (2 soal mundur), dan serangan kejutan terakhir berupa tembakan ke leher.
- **Parabola Puzzle** (2026-12-24, Mini Games → Mandiri): kenai semua sasaran diam dalam 1–3 lompatan katana; siswa mengisi titik mendarat dan a; tanpa waktu dan nyawa.
- **Dive Puzzle** (2026-12-24, Mini Games → Mandiri): bermain sebagai Hawk dan Griffin; siswa mengisi tanda a, a, h, dan k supaya terbang dari tenggeran ke tenggeran lewat sasaran. Puzzle 3 mencampur a > 0 dan a < 0.
- **QTE hitung cepat:** bilangan negatif, satu soal per operasi + − × :, angka naik per level (L1 × sampai 5, L2 sampai 9, L3 sampai 12). Sengaja bukan soal kuadrat.
- **Kesulitan** (PR #32): Mudah = slider per bentuk soal (L1 hanya a) dengan bantuan memudar ke mengetik; Normal = lintasan tergambar saat mengetik; Sulit = lintasan hanya tampil setelah melompat/menembak + jejak percobaan terakhir, petunjuk 1. Kunci guru `?kesulitan=`.
- **Bentuk soal Level 1** (2026-12-14): pilihan ganda. Siswa memilih fungsi lintasan dari 4 pilihan (Mudah 3, lintasan tergambar; Sulit diacak ulang setelah salah). Pengecoh dari kesalahan umum (tanda a selalu ada). Pilihan salah tetap dijalankan dan dicoret. `?soal=ketik` kembali mengetik. Level 2 dan 3 tetap mengetik.
- **Lobby** (2026-12-24, `index.html`): peta dengan rumah Nenek Parabela di depan dan empat level bersambung satu jalan. Ketuk level = ide kunci + tombol masuk. Pendekar berlatih, Nenek mengoreksi. Semua fitur selain cerita ada di Mini Games: Replay, Jejak Parabola, Parabola Puzzle, Dive Puzzle, Co-op, Time Attack. Level terbuka berurutan: Level N terkunci sampai Level N−1 selesai, termasuk di Replay. Guru membuka semuanya lewat `index.html?pratinjau=1`. Level 1, 2, dan 3 di peta hanya membuka versi baru (`duel-pertama/`, `duel-werewolf/`, `duel-gunung/`); butir lain di daftar ini menjelaskan versi lama `serangan-goblin/`, yang tidak lagi ditampilkan.
- **Dukungan:** 3 petunjuk bertahap per serangan (petunjuk 1 memuat kalimat ide kunci), kartu "Ide kunci level ini", umpan balik meleset (nilai fungsi di x sasaran, arah musuh menghindar), mode santai, pratinjau guru `?pratinjau=1`.
- **Hukuman:** ritual pemulihan bos (pedang) **bertingkat**: tiap jawaban benar mengurangi pemulihan (Kepala Goblin 0/1/2 benar = +12/+8/+4, 3 benar patah). **Checkpoint bos** tiap level di 50% (Raja Kobold dan Griffin: awal amukan/mengudara; Kepala Goblin: 50% nyawa); tumbang sebelum checkpoint tetap reset penuh, musuh biasa reset penuh.
- **Batas atas arena:** lompatan dengan puncak di atas y = 8 terbang keluar layar lalu kena damage jatuh (PR #30).
- **Penilaian tembakan kelas jauh** (2026-12-10): kena hanya bila lintasan melewati tangan dan sasaran (toleransi 0,05) **dan** a < 0, tidak menembus tanah, puncak ≤ 8. Gagal lepas karena pembulatan a = 1 soal hindar; koefisien ditampilkan sebagai pecahan.
- **Level 1 baru** (2026-12-24, `duel-pertama/`): latihan Nenek Parabela (4 boneka jerami, bisa dilewati) → Goblin Archer (akar, a diketahui) → Goblin Petarung (mencari a) → Goblin Shaman (a dari lereng, lalu membaca grafik dari dua arah, lalu a > 0 saat ia terbang) → crystal dan tutorial kombo. Pilihan ganda bentuk akar tanpa batas waktu, salah = soal yang sama diulang. Kombo +2/−2 persamaan, +1/−1 hitungan. Satu giliran = 25 damage dari persamaan + 25 dari tiga tebasan; tiap tumbang menaikkan bantuan Nenek satu tingkat. Semua angka di `duel-pertama/angka-combat.js`.
- **Dire Wolf dan Moon Guard** (2026-12-25, `duel-werewolf/kawanan.js`): dua musuh biasa Level 2 sebelum raja. Dire Wolf melatih tanda akar negatif, Moon Guard melatih sumbu simetri. Pilihan ganda bentuk akar, a selalu diberikan. Titik simpan per musuh, nyawa musuh tidak pulih saat tumbang.
- **Werewolf King** (2026-12-24, boss Level 2, `duel-werewolf/`): menggantikan Raja Kobold. Pilihan ganda bentuk akar tanpa batas waktu + hitung cepat. Jawaban salah tidak diulang, selalu lanjut ke serangan berikutnya. Kombo 0–8 (persamaan ±2, hitung cepat ±1); kombo 8 membuka ULTIMATE di Crescent Claw dengan 3 soal dari persamaan yang dipilih (jarak akar, jumlah akar, sumbu simetri). Sejak 2026-12-25: persamaan benar langsung 20 damage + 10 per bola, persamaan salah hanya 1 bola, nyawa raja tidak pulih saat tumbang, pengecoh tidak berpola.
- **Werewolf King bersama** (2026-12-24, `multiplayer-werewolf/`): Co-op 2 sampai 4 pemain dan Time Attack 1 sampai 4 pemain di satu perangkat, untuk review. Di Time Attack siswa menyusun persamaan dari faktor, dan jam berhenti selama ia berpikir (60 detik per persamaan di Normal).
- **Level 3 baru** (2026-12-24, `duel-gunung/`): latihan bentuk puncak (3 soal) sebelum Hawk dan satu soal terpandu mencari a sebelum Griffin, tanpa damage, sekali saja, bisa dilewati; lalu Mountain Hawk (memilih persamaan; dua soal pertama membaca puncak dan tanda, sesudahnya juga memeriksa besar a), Griffin (mengisi a; medannya digeser kekuatan wyvern tiap 2 siklus lewat Summit Tremor), Mountain Wyvern (a berubah bersama medan; bukitnya juga bisa naik turun sehingga puncaknya pindah). Melawan Griffin dan Wyvern, kira-kira tiap dua giliran puncaknya tidak diberikan dan siswa membacanya dari sumbu. Kombo 0–8 seperti Level 2 (melawan Hawk paling banyak 4) membuka ULTIMATE di serangan katana dengan 3 soal dari persamaan siswa. Cerita menanyakan tingkat sebelum mulai, dan layar menang berisi rekap belajar. Setiap damage didahului gerak musuh sampai menyentuh pendekar. Sasaran satu titik puncak untuk katana dan crossbow. Persamaan tanpa batas waktu; hitung cepat hanya di Feather Volley dan Talon Rush.

- **Origin Stone dan Busur Parabola** (2026-12-24, `bersama/`): ada di semua pertarungan baru. Batu tetap di (0, 0); setelah 2 kali salah langkah dihitung dari 0 (Werewolf King dan Level 3; Level 1 memakai bantuan Nenek). Gear selalu di belakang pendekar dan diam saat hitung cepat.

- **Cut-in skill boss** (2026-12-24, `bersama/cut-in/`): Soul Dive, Crimson Frenzy, Crumble, dan Origin Eclipse diputar sekali tepat sebelum aturan pertarungan berganti, bisa dilewati dengan ketukan. Co-op dan Time Attack tidak memakainya.

- **Level 4** (2026-12-24, `duel-kawah/`, dibuka dari papan Gunung Api di lobby): empat level kecil berurutan (gema Shaman, Werewolf, Wyvern, lalu Ren), semua jawaban bentuk umum. Serangan pertama 4-1 dan 4-3 dikerjakan bersama Nenek. Jawaban salah tidak diulang. Staff of Vertex memakai dua soal Charge dari persamaan yang sama (damage 24, 30, atau 36). Hitung cepat pada serangan sendiri hanya memengaruhi damage; nyawa hilang saat menghindar atau persamaannya keliru. Ren punya tiga fase, fase kebal, dan penutup Skyfall.

- **Skala berganti dengan raungan** (2026-12-26, `bersama/gelombang-skala/`): di semua pertarungan Level 4, skala bertahan 2 soal (1 siklus), lalu lawan meraung, grid bergelombang, dan angka sumbu berganti sebelum soal muncul. Sumbu yang berubah ditulis kuning sampai dijawab.

- **Bar nyawa dan angka damage** (2026-12-24, `bersama/bar-nyawa/`): nyawa dan kombo pemain di atas sprite, nyawa boss di bar selebar arena, tepat di atas arena dengan wajah boss di kirinya (sejak 2026-12-25, termasuk Ren di Level 4). Satu angka per pukulan tanpa simbol operasi; hijau = pemulihan.

- **Pilihan bahasa** (2026-12-25, `bersama/bahasa/`): Indonesia (bawaan) atau Inggris, dipilih di menu Pengaturan dan diingat di perangkat. Berlaku untuk lobby, Level 1–4, percakapan, dan Mini Games. Soal, angka, dan waktu sama di kedua bahasa.

- **Pengaturan dan layout** (2026-12-25, `bersama/setelan/`, `bersama/layout/`): menu roda gigi di lobby dan Level 1–4. Di layar lebar ada dua layout: Melayang (bawaan; soal di bawah arena, hitung cepat di bawah petarung) dan Panel samping. Jam berhenti dan soal tertutup selama menu terbuka.

- **Adegan cerita** (2026-12-25, `bersama/adegan/`): gambar bergerak di balik percakapan dan 11 perjalanan tanpa kata antar pertarungan, Level 1–4. Sekali tampil, bisa dilewati, dan bisa dinonaktifkan di menu Pengaturan.

- **Pintasan keyboard** (2026-12-25, `bersama/pintasan/`): di laptop, tombol 1–4 memilih pilihan jawaban di Level 1–4, dengan angka kecil di sudut kiri atas tiap pilihan. Perangkat sentuh tidak berubah.

- **Tanda jawaban benar** (2026-12-25, `bersama/kunci-jawaban.js`): hanya di mode pratinjau, pilihan "Jawaban benar" di menu Pengaturan memberi ✓ pada jawaban benar di semua level dan Mini Games. Siswa tidak pernah melihatnya.

## Dimensi yang dinilai

Setiap briefing menyentuh dimensi yang relevan saja. Dimensi yang tidak tersentuh boleh ditulis "tidak berubah".

### 1. Pemahaman ide kunci per level

| Level | Ide kunci | Bukti siswa memahaminya |
|---|---|---|
| Tutorial | Membaca bentuk puncak, akar, umum | Bintang tutorial, jumlah percobaan per soal |
| L1 | Koefisien **a**: tanda = arah buka, besar = lebar | Bisa membalik tanda a (Dukun: bukit ↔ lembah dengan titik sama), memilih a sesuai lebar |
| L2 | **Akar dan sumbu simetri** (termasuk akar negatif, kuadran II) | Menulis y = a(x − p)(x − q) langsung dari dua akar; puncak di tengah akar |
| L3 | **Puncak (h, k) dan nilai maksimum**; pijakan di lereng | Menulis y = a(x − h)² + k; mencari a dari satu titik lain |
| Final | Bentuk umum y = ax² + bx + c | (belum ada) |

Pertanyaan: apakah perubahan membuat siswa **lebih sering memakai ide kunci level itu**, atau justru bisa menang tanpa memikirkannya (tebak-tebakan, menyalin contoh, mengandalkan petunjuk 3)? Apakah ada fungsi lintasan kembar yang membuat soal terasa diulang?

### 2. Beban kognitif

- Berapa hal baru yang harus diingat sekaligus (aturan, istilah, tombol, titik di layar)?
- Apakah informasi yang dibutuhkan terlihat di layar saat dibutuhkan, atau harus diingat dari layar sebelumnya?
- Apakah aturan pedang dan kelas jauh mudah dibedakan (siapa pakai fungsi untuk apa)?
- Istilah: pakai istilah yang sudah disepakati (titik pijak/pijakan, bukan titik tolak; istilah lore dalam bahasa Inggris, nama tempat Indonesia).

### 3. QTE hitung cepat (bilangan negatif, + − × :)

- Waktu cukup untuk siswa lemah? (`tambahanWaktu`, mode santai)
- Aturan tanda kali/bagi dilatih, bukan hanya tambah/kurang?
- Pengecoh masuk akal (kesalahan tanda yang umum), pembahasan muncul saat salah?
- Berapa soal QTE per giliran, dan apakah porsinya masih seimbang dengan soal fungsi?

### 4. Motivasi dan alur

- Apakah ada umpan balik yang terasa adil dan langsung (kenapa meleset, arah perbaikan)?
- Seberapa mahal kesalahan: berapa langkah/soal yang harus diulang setelah salah?
- Apakah ada rasa kemajuan (buka kelas baru, bos baru, lore Path Stone)?
- Apakah perubahan memperpanjang waktu satu giliran? Target satu pertemuan kelas tetap realistis?

### 5. Siswa lemah vs kuat

| | Siswa lemah | Siswa kuat |
|---|---|---|
| Risiko umum | Tumbang berulang, reset bos, menyerah; bergantung petunjuk 3 | Bosan, tidak ada tantangan baru, menang dengan pola yang sama |
| Yang dicek | Jalan keluar saat buntu (petunjuk, mode santai, kerusakan kecil saat salah) | Ada variasi/kejutan yang memaksa berpikir (titik bergeser, kuadran II, pecahan) |

### 6. Perangkat

| Perangkat | Kondisi | Yang dicek |
|---|---|---|
| **vivo Y21** (ponsel siswa/guru) | 360×800 CSS (≈360×670 dengan bilah Chrome), Android 12, kelas bawah, sentuh | Tanpa gulir, tombol ≥40 px, teks terbaca, ±60 fps dengan CPU 6× lambat, label KETUK! |
| **Smartboard Hisense 75"** (kelas) | 4K, Android 13, mode papan pintar lebar 1366, multi-touch | Terbaca dari bangku belakang, tombol angka di `#keys`, papan ketik Android tidak menutupi, siswa maju bergantian |
| iPad / Mac | Safari, tanpa scroll | Tata letak di 1180×740, 1024×680, 820×1080, 768×940, 1440×790, 1280×700 |

## Templat briefing

Salin ke thread sebelum mulai bekerja:

```
Briefing evaluasi belajar: <nama perubahan>
Perubahan: <apa yang berubah bagi siswa, 1–2 kalimat>
Ide kunci: <level + efek ke ide kunci: menguatkan / netral / mengaburkan>
Prediksi efek:
- Beban kognitif: <naik/turun/sama + alasan>
- QTE: <…>
- Motivasi/alur: <…>
- Siswa lemah: <…> · Siswa kuat: <…>
- Perangkat (vivo Y21 / Smartboard): <…>
Risiko: <1–3 risiko paling mungkin>
Cara mengukur: <uji otomatis/tangkapan layar yang dibuat sekarang> + <yang perlu dicek bersama siswa: pengamatan kelas, jumlah percobaan, waktu per giliran>
```

Ukuran yang bisa dipakai tanpa siswa: playthrough otomatis (Playwright), hitung jumlah soal/langkah per giliran, waktu giliran sempurna vs satu kesalahan, tangkapan layar di 360×670 dan 1366×768, analisis koefisien (lintasan kembar, rentang a). Ukuran dengan siswa: pengamatan guru, jumlah percobaan per serangan, petunjuk yang dibuka, berapa siswa menyelesaikan level dalam satu pertemuan, komentar siswa.

## Log prediksi vs hasil

Entri terbaru di atas. Status: ✅ terbukti · ⚠️ sebagian · ❌ meleset · ⏳ belum bisa diukur.

### 2026-12-26 · Menu senjata di ikon gear, persamaan langsung tampil (4-4, Ren ksatria naga, versi coba)

Permintaan j: senjata hanya ada di menu ikon gear, giliran dimulai dengan senjata sebelumnya (pertama katana), persamaan langsung tampil, lalu Serang, ULTIMATE, dan Charge (khusus Staff). j memilih persamaan Charge sama dengan persamaan tembakan Staff bila serangan cukup tinggi. ULTIMATE siap setelah tiga senjata menyerang dengan tepat (usulan Claude). Senjata tidak lagi terkunci.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Beban kognitif | Turun: tidak ada lagi keputusan senjata sebelum tiap soal. | Satu ketukan lebih sedikit bila senjata tidak diganti. Belum diamati pada siswa. | ⏳ |
| Ide kunci | Latihan persamaan tetap satu per giliran. Risiko: siswa tidak menemukan menu dan hanya memakai katana. | Ditahan dengan ULTIMATE yang meminta tiga senjata. Ukur jumlah senjata berbeda per pertarungan. | ⏳ |
| Tebakan | Risiko: membandingkan pilihan tiga senjata membocorkan jawaban. | Membandingkan sekilas berhasil 18 sampai 33% (acak 25%). Dengan menghitung kedelapan pilihan 90 sampai 95%, tetapi itu lebih panjang daripada membaca serangannya. | ⚠️ |
| Siswa lemah vs kuat | Charge tidak menjadi jalan pintas atau jebakan. | Simulasi dengan peluang andaian: siswa sedang butuh 7,4 (bergilir) sampai 8,7 persamaan (charge dulu). Siswa lemah tumbang 63 sampai 72% di semua cara. | ✅ |
| Hitung cepat | Tetap. | Soal dan waktunya tidak diubah. | ✅ |
| Perangkat | Risiko menu menutupi persamaan serangan. | Menu hanya menutupi pilihan jawaban. Tanpa gulir di 360×670, 360×800, 800×360, 820×1080, dan 1366×768. vivo Y21 dan Smartboard asli belum. | ⚠️ |

Temuan saat menguji: sesudah tembakan crossbow yang tepat, skala kadang berganti di tengah siklus (sekitar 1 dari 10.000 soal). Sudah diperbaiki; 63.000 soal berikutnya tanpa galat.

### 2026-12-26 · Tukar tiga senjata dan giliran charge Staff (4-4, Ren ksatria naga, versi coba)

Permintaan j: semua giliran serangan bisa memakai senjata apa pun; j memilih mencobanya di wujud ksatria naga dulu. Staff hanya menembak bila puncak serangan cukup tinggi. Pada Ember Slash (serangan rendah) Staff mengisi tenaga sambil menghindar, dan damage berikutnya bertambah. Setiap giliran tetap memilih persamaan; j memilih persamaan lompatan pendekar untuk giliran charge. Senjata terkunci begitu pilihan jawaban dibuka.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Satu serangan dibaca tiga cara: dua akar, akar asal, dan titik puncak. | 18.900 soal acak tanpa galat, sekitar 500 soal berbeda di 4-4 awal. Pemahaman siswa belum diukur. | ⏳ |
| Tebakan | Risiko: titik, arah, dan tinggi membocorkan jawaban. | Tertebak tanpa menghitung: katana 72%, crossbow 73%, staff 45% (dulu 67%, 69%, 30%). Sedikit lebih mudah ditebak daripada sebelumnya. Memilih angka terkecil berhasil 18 sampai 31%. | ⚠️ |
| Beban kognitif | Naik: ada satu keputusan sebelum tiap soal. Dikurangi dengan senjata terakhir tetap terpilih. | Tanpa waktu. Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Tetap; giliran charge memakai dua soal Charge yang sama. | Salah di charge hanya mengurangi simpanan (24 sampai 40), bukan nyawa. | ✅ |
| Siswa lemah vs kuat | Charge tidak boleh menjadi jalan pintas atau jebakan. | Simulasi dengan peluang benar andaian: siswa sedang butuh 7,4 persamaan bila bergilir, 8,7 bila charge dulu, 8,2 bila katana saja. Siswa lemah tumbang 63 sampai 73% di semua cara, jadi cara memilih senjata tidak menghukum mereka. | ✅ |
| Perangkat | Risiko panel bertambah tinggi di ponsel. | Tanpa gulir di 360×670, 360×800, 800×360, 820×1080, dan 1366×768. vivo Y21 dan Smartboard asli belum. | ⚠️ |

### 2026-12-26 · Bola arwah muncul langsung di akar (4-1 dan boss Level 1)

Permintaan j: bola yang berangkat dari tangan shaman terlihat tidak natural; bola harus muncul di akar persamaan. j memilih efek Pusaran arwah dari tiga opsi, lalu meminta efek yang sama untuk boss Level 1. Di Level 1 bola dulu sudah melayang di ujung lintasan selama soal; sekarang bola baru ada setelah siswa memilih. Bola selam (a > 0) tetap dilempar dari udara.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Sedikit menguatkan: bola mulai di y = 0, tidak ada gerak mendatar di luar parabola. | Bola menempuh lintasan utuh dari akar ke akar. Pemahaman siswa belum diukur. | ⏳ |
| Beban kognitif | Tetap; efek tidak boleh membocorkan akar yang dicari. | Permainan otomatis 4-1 dan fase sihir Level 1: efek dan bola tidak pernah tampil selama soal. | ✅ |
| Hitung cepat | Tidak berubah. | Soal dan jam tidak disentuh. Jeda sebelum bola terbang ±1 detik, hampir sama dengan sebelumnya. | ✅ |
| Motivasi | Serangan lebih masuk akal. | Menunggu j mencoba. | ⏳ |
| Siswa lemah vs kuat | Sama. Risiko di Level 1: tanpa bola di ujung garis, siswa bisa mengira garisnya berakhir di sana. | Belum diamati. Ukur: berapa siswa memilih akar di ujung garis pada giliran 2 fase sihir? | ⏳ |
| Perangkat | Risiko tertutup label di layar kecil. | Terlihat jelas di 360×670; label akar menutup tengah bola sesaat di 4-1. vivo Y21 dan Smartboard asli belum. | ⚠️ |

### 2026-12-26 · Tebakan "angka terbesar" dan "angka terkecil" ditutup (Level 4)

Permintaan j: "Perbaiki juga". Hanya pilihan jawaban dan pemilihan soal yang berubah. Gema Werewolf (4-2) tidak dinilai karena pertarungannya sedang dirombak di thread lain. Peringkat = urutan besar angka jawaban benar di antara empat pilihan (|a| + |b| + |c|); tebakan acak = 25%. Diukur dengan simulasi 300–400 pertarungan per bagian.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan: menebak dari ukuran angka tidak lagi menguntungkan. | Lompatan ksatria: terkecil 37 → 31%, terbesar 15 → 21% (38% sebelum skala per siklus). Tembakan ke naga: terkecil 54% (simulasi terpisah) → 30%. | ✅ |
| Temuan baru | (Tidak diprediksi.) | "Pilih angka terkecil kedua" ternyata berhasil sampai 72% (bola selam shaman); kini 27%. Menebak dari titik, arah, dan tinggi tanpa membaca persamaan 63 → 53%. | ✅ |
| Risiko: tebakan lain | Bisa muncul. | Origin Drift: jawabannya hampir selalu di ujung, terbesar 61 → 42% tetapi terkecil 23 → 41%. Axis Lift: jawaban tidak pernah terbesar. Tembakan ke naga masih 92% bisa ditebak dari arah dan tinggi puncak. | ⚠️ |
| Risiko: ragam soal dan siklus | Bisa berkurang. | Ragam tetap atau naik (Skyfall 309 → 342, ksatria ±157 → 190; jumlah uji lebih banyak). 75.600 soal acak, 0 salah, siklus skala tidak terganggu. | ✅ |
| Beban kognitif, hitung cepat, perangkat | Tidak berubah. | Ketujuh bagian menang otomatis tanpa galat; membuat soal paling lama 71 ms di komputer uji. | ✅ |
| Siswa lemah vs kuat | Penebak lebih sering salah, panduan Nenek lebih cepat muncul. | Belum diamati. | ⏳ |

**Pelajaran:** ukur semua peringkat (terkecil, kedua, ketiga, terbesar), bukan hanya ujungnya.

### 2026-12-26 · Skala berganti tiap siklus, semua pertarungan Level 4

Permintaan j: "Buat perubahan skala setiap 1 cycle serangan untuk semua pertarungan"; j memilih semua pertarungan Level 4. Satu siklus = 2 soal pada skala yang sama. Level 1–3 tetap 1 kotak = 1. Angka diukur pada pembuat soal, sebelum → sesudah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan: soal pertama membaca skala baru, soal kedua memakainya lagi. | Dalam 195.300 soal acak skala selalu tetap di dalam siklus dan berganti di awal siklus. Pemahaman siswa belum diukur. | ⏳ |
| Beban kognitif | Turun di tiga gema dan ksatria, naik di wujud Ren lain. | Skala berganti di 77–93% pergantian soal → paling banyak separuhnya. Angka sumbu y terbesar: ksatria 1200 → 300, tetapi wujud naga 24 → 108 dan berserk 24 → 120. Batas a di tiga gema dan ksatria naik 5 → 8. | ⚠️ |
| Ragam soal | Berkurang karena skala ditahan. | Terbantah: soal berbeda shaman 58 → 92, werewolf 72 → ±90, wyvern 498 → ±690, ksatria 116 → ±157, naga 62 → 190, berserk 116 → ±434, Skyfall 74 → 309. Pada Gema Shaman ±4% soal masih sama persis dengan soal sebelumnya sesudah jawaban tepat. | ✅ |
| Tebakan | (Tidak diprediksi.) | Versi pertama membuat "pilih angka terkecil" berhasil 86–94% di soal jatuh ksatria; diperbaiki menjadi 25%. Rata-rata semua soal 20–21%, sama seperti sebelumnya. Yang masih tinggi: jatuh werewolf 42%, tembak naga 54%. | ⚠️ |
| Hitung cepat | Tidak berubah. | Tidak ada jam atau soal selama gelombang di ketujuh bagian; `uji-combat.js` 0 salah. | ✅ |
| Motivasi | Raungan lebih jarang tetapi selalu panjang, jadi lebih berkesan. | 1–4 raungan per bagian, 2,5–10 detik tambahan. Rasa bosan belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah punya soal kedua untuk memperbaiki salah baca. | Belum diamati. Ukur: apakah soal kedua lebih sering benar daripada soal pertama dalam siklus? | ⏳ |
| Perangkat | Animasi berkurang. | Membuat soal biasanya di bawah 45 ms di komputer uji, terlama 161 ms. vivo Y21 dan Smartboard asli belum. | ⚠️ |

**Pelajaran:** setiap kali cara memilih soal berubah, jalankan lagi uji jalan pintas tebakan, bukan hanya uji kebenaran.

### 2026-12-26 · Skala sumbu berganti dengan raungan (Level 4)

Permintaan j. Sebelumnya skala berganti diam-diam pada 77–93% pergantian soal (simulasi 150 pertarungan per lawan). Sekarang lawan meraung, grid bergelombang, dan angkanya berganti di depan mata. Empat gaya dibuat; j memilih satu gaya untuk tiap lawan.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan: gambar sama, a, b, c bisa berbeda. | Pada soal bergambar sama, persamaan lama dan baru ditulis berdampingan. Pemahaman siswa belum diukur. | ⏳ |
| Beban kognitif | Turun, karena pergantian selesai sebelum soal muncul. | Uji pertarungan penuh: semua pergantian didahului gelombang, tidak ada soal atau jam selama gelombang. Efek ke siswa belum diukur. | ⚠️ |
| Hitung cepat | Tidak berubah. | Jam tidak pernah berjalan selama gelombang; `uji-skala.js` dan `uji-combat.js` tetap 0 salah. | ✅ |
| Motivasi | Naik; bisa membosankan bila terlalu sering panjang. | Versi pendek 1,2 detik untuk pergantian biasa. Tambahan 4–12 detik per pertarungan. Rasa bosan belum diamati. | ⏳ |
| Siswa lemah vs kuat | Angka baru yang disorot membantu siswa lemah. | Belum diamati. Ukur: "1 kotak sekarang berapa?" setelah raungan. | ⏳ |
| Perangkat | Garis bergelombang lebih berat. | 360×670, CPU 6× lebih lambat: ±30 bingkai/detik selama gelombang (biasa ±60). vivo Y21 dan Smartboard asli belum. | ⚠️ |

### 2026-12-26 · Level 4: tidak ada lagi perpindahan tanpa alasan (cabang `claude/project-thread-m22llx`)

**Perubahan:** lawan menunggu di tempat tetap dan hanya berpindah lewat serangannya; kamera diam di layar lebar; Ren ksatria, naga, dan Skyfall punya gerakan menyerang; pijakan naik turun hanya karena Rising Peak; Ren berserk bergeser hanya saat Origin Drift dan saat terhuyung sebelum serangan terakhir.

| Prediksi | Hasil |
|---|---|
| Pemahaman naik: arah datang lawan sama dengan arah persamaannya | ✅ secara aturan: lawan tidak lagi menunggu di sisi yang salah (dulu 74% pada Savage Lunge). ⚠️ Pemahaman siswa belum diukur |
| Beban kognitif turun | ✅ kamera di layar lebar bergeser pada 0% pergantian soal (dulu 69–96%); di ponsel 24–50%, selalu bersama lawan yang berganti sisi. Pijakan naik turun tanpa sebab 0% (dulu 41–57%) |
| Hitung cepat dan kesulitan tetap | ✅ angka combat tidak berubah |
| Risiko: letak lawan membocorkan jawaban | ✅ menebak dari titik dan arah 38% (dulu 37%) |
| Tidak diprediksi: soal kurang beragam | ❌ aturan sisi memangkas soal: Gema Werewolf jenis jatuh 78 → 24 jawaban, ksatria jatuh 42 → 26. Memilih angka terbesar di soal itu kini berhasil 38–41% (dulu 9–18%). Jawaban berulang dalam satu bagian 8% (dulu 5%). Origin Drift dan retakan sudah diberi variasi baru |

Diuji: tamat di 360×670, 740×340, dan 1366×768 dengan 30% jawaban salah, bahasa Inggris, panduan Nenek, dan tanda jawaban benar. ⚠️ Belum: vivo Y21, Smartboard, siswa.

### 2026-12-25 · Pilihan Adegan cerita di menu Pengaturan

Permintaan j. Bagian baru dengan pilihan Aktif (bawaan) dan Nonaktif. Nonaktif menyembunyikan gambar di balik percakapan dan perjalanan antar pertarungan; percakapannya tetap tampil.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci dan hitung cepat | Tidak berubah. | Tidak ada soal atau waktu di adegan. Percakapan, termasuk petunjuk Nenek, tetap tampil saat nonaktif di keempat level. | ✅ |
| Beban kognitif | Turun bagi siswa yang mudah teralihkan gambar. | Belum diamati di siswa. | ⏳ |
| Motivasi | Bisa turun bila dimatikan, jadi bawaannya Aktif. | Belum diamati. Ukur: tanya "pendekar mau ke mana, dan kenapa?" dengan dan tanpa adegan. | ⏳ |
| Siswa lemah vs kuat | Siswa yang mengulang lebih cepat; siswa lemah tidak kehilangan petunjuk. | Perjalanan yang dilewati karena nonaktif tidak dicatat, jadi tampil bila diaktifkan lagi. | ⏳ |
| Perangkat | Jaringan lambat terbantu. | Saat nonaktif, gambar adegan ±1 MB tidak diunduh di Level 1–4. Muat tanpa gulir mendatar di 360×670 dan 1366×768, dua bahasa. Perangkat asli belum. | ⚠️ |

### 2026-12-25 · Tujuh lembar gambar baru untuk adegan cerita

Gambar pinjaman diganti dengan gambar dari ChatGPT (lembar 1 sampai 4: pendekar jalan, lompat, dan menunggang tanpa pedang terhunus; Werewolf King yang sudah tenang; lembar 5: dinding kawah dan lava; lembar 6: Ren muda dan temannya; lembar 7: reruntuhan, Vertex Mount, dan kawah dari kejauhan). Di adegan `sumpah`, teman Ren kini terlihat selamat. Soal, angka, dan urutan permainan tidak berubah.

- Prediksi: ide kunci dan QTE tetap; beban kognitif tetap karena tanpa teks; motivasi naik sedikit, karena akhir cerita (Nenek memeluk Ren) dan pintu masuk boss lebih jelas. Siswa lemah dan kuat sama. ⏳
- Risiko: atlas bertambah dari 706 KB ke 1069 KB (unduhan pertama lebih lama di jaringan lambat); adegan `pulang` lebih lama (8,6 detik), tetapi tetap bisa dilewati.
- Diperiksa: 360×670 dan 800×410 (gerbang juga 1366×768), sekali tampil lalu permainan lanjut, ±30 bingkai/detik pada CPU 6× lebih lambat. ✅
- Cara mengukur: tanya siswa apa yang terjadi pada Ren di akhir cerita; catat berapa yang menekan Lewati.
- Belum: vivo Y21 dan Smartboard asli.

### 2026-12-25 · 11 adegan penghubung antar pertarungan dan level

Permintaan j: evaluasi adegan sebelum dan setelah tiap pertarungan, supaya ada penghubung dari tiap level. Temuan: percakapan sudah ada di semua pertarungan, tetapi perjalanannya tidak pernah terlihat. Ditambahkan 11 perjalanan tanpa kata (daftar di `bersama/adegan/README.md`).

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Tidak berubah. | Tidak ada soal, petunjuk, atau angka di dalam adegan. | ✅ |
| Beban kognitif | Rendah: tanpa dialog, hanya nama tempat yang sudah ada. | Satu nama tempat di 7 dari 11 adegan. Belum diamati di siswa. | ⏳ |
| Hitung cepat | Tidak berubah. | Tidak ada waktu berjalan selama adegan. | ✅ |
| Motivasi | Tujuan level berikutnya terlihat sebelum levelnya dibuka. | Belum diamati. Ukur: tanya "sekarang pendekar mau ke mana, dan kenapa?" di akhir tiap level. | ⏳ |
| Siswa cepat | Risiko terasa lama. | Tambahan paling lama 12 detik di Level 1, 17 detik di Level 2, 23 detik di Level 3, 13 detik di Level 4. Hanya sekali dan bisa dilewati. Belum diamati. | ⏳ |
| Perangkat | Ringan. | 30 gambar per detik dengan CPU 6× lambat, paling berat 1,2 ms skrip per gambar. Berkas gambar naik dari 570 ke 710 KB. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Pelajaran:** letakkan perjalanan sebelum pertarungan berikutnya, bukan sesudah kartu hasil. Siswa yang berhenti lalu kembali esok hari tetap melihatnya.

### 2026-12-25 · Adegan cerita di balik percakapan (Level 1–4)

Permintaan j: adegan yang sesuai dengan lore dan percakapan. 19 adegan di 20 bagian percakapan; teksnya tidak berubah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral. Kalimat petunjuk Nenek tetap menampilkan arena. | Terpenuhi untuk semua kalimat petunjuk sebelum bertarung. Satu adegan menunjukkan a < 0 menjadi a > 0 karena tanda minus terlupa. Pengaruh ke siswa belum diamati. | ⏳ |
| Beban kognitif | Cerita lebih mudah diikuti. Risiko: siswa menonton gambar dan melewatkan teks. | Belum diamati. Ukur: tanya "siapa yang memberi crystal itu?" setelah Level 1. | ⏳ |
| Hitung cepat | Tidak berubah. | Tidak ada soal atau waktu selama adegan. | ✅ |
| Siswa lemah vs kuat | Pembaca lambat terbantu; siswa cepat tetap bisa melewati. | Ketuk dan Lewati bekerja seperti sebelumnya. Belum diamati di siswa. | ⏳ |
| Perangkat | Ringan di vivo Y21. | 30 gambar per detik dengan CPU 6× lambat di peramban uji, kurang dari 1 ms skrip per gambar. Satu berkas gambar ±570 KB. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Pelajaran:** uji lapisan baru di dalam tiap level, bukan hanya di halaman coba. Aturan CSS `canvas` milik Level 4 mengecilkan adegan, dan itu hanya terlihat di dalam level.

### 2026-12-25 · Level 4: hitung cepat katana dan crossbow seperti Charge (cabang `claude/project-thread-kljv2y`)

Permintaan j. Hitungan pada serangan sendiri (Tebasan, Isi crossbow, ULTIMATE) tidak lagi mengurangi nyawa bila keliru, karena lawan tidak sedang menyerang. Damage 32 bila benar, 28 bila keliru; crystal ULTIMATE terisi hanya bila benar. Hitungan menghindar tetap mengurangi nyawa. Angka tumbang di bawah = simulasi dengan andaian peluang benar, bukan data siswa.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Pemahaman konsep | Tetap, soal persamaan tidak berubah. | Kode soal persamaan tidak disentuh. | ✅ |
| Beban kognitif | Turun sedikit: satu aturan, nyawa hilang hanya saat diserang. | Main otomatis: hitungan serangan sendiri yang keliru tidak pernah mengurangi nyawa. Rasanya bagi siswa belum diketahui. | ⏳ |
| Siswa lemah | Lebih jarang tumbang, 1–2 persamaan lebih banyak. | Meleset pada angka pertama (30/24): Gema Shaman tingkat Normal naik 34% → 41%, Naga 28% → 39%. Dengan 32/28 turun menjadi 31% dan 25%; tingkat Sulit 64% → 58% dan 58% → 50%. | ❌ lalu diperbaiki |
| Siswa kuat | Hampir tidak berubah. | Tumbang tetap 0%, 4-1 tetap 5 persamaan bila hitungannya benar. | ✅ |
| Risiko: penebak | Lebih mudah lolos. | Tingkat Normal: 4-1 8% → 7%, Naga tetap 13%, berserk 15% → 18%. | ⚠️ |
| Perangkat | Tampilan tetap. | Main otomatis di 360×670 dan 1366×768 tanpa error. Perangkat asli belum. | ⚠️ |

**Pelajaran:** menghapus hukuman belum tentu meringankan. Damage yang kecil memperpanjang pertarungan, dan pertarungan yang lebih panjang berarti lebih banyak serangan yang harus dihadapi. Simulasikan jumlah persamaan, bukan hanya nyawa yang hilang.

### 2026-12-25 · Arena Level 4 selebar layar, gambar tanah dan lava (cabang `claude/project-thread-sjd80n`)

| Aspek | Prediksi | Hasil |
|---|---|---|
| Pemahaman konsep | Tidak berubah: hiasan saja, soal dan serangan tetap. | ✅ Kode soal tidak disentuh, tokoh dan jarak antarkotak sama besar. Sumbu x kini terlihat lebih panjang di kedua arah. |
| Beban kognitif | Risiko: latar ramai mengganggu kotak hitung cepat. | ⏳ Kotaknya berlatar gelap dan tetap terbaca di tangkapan layar. Belum dilihat siswa. |
| Perangkat | Celah kiri dan kanan hilang di laptop dan iPad mendatar. | ✅ Celah 249–444 px menjadi tepi biasa ±15 px, di kedua layout, 4-1 sampai 4-4. Ponsel dan iPad tegak tidak berubah lebarnya. ⏳ Kanvas lebih besar, jadi kelancaran di Smartboard asli perlu dicek. |

### 2026-12-25 · Level 4: Vertex Charge dan panduan mencari puncak (cabang `claude/project-thread-kljv2y`)

Pilihan j "Pasang inti dan panduan Nenek". Sebelumnya soal Charge acak, tidak mengubah damage, dan yang keliru mengurangi nyawa. Sekarang dua soal Charge diambil dari persamaan yang sedang dikerjakan, damage 24/30/36, Summit Dive ditangkis katana, dan serangan pertama 4-3 dipandu Nenek. "Simulasi" memakai andaian peluang benar, bukan data siswa.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Pemahaman konsep | Naik: x = −b dibagi 2a dan simetri dipakai di setiap serangan tongkat. | Jawaban Charge selalu sama dengan sumbu dan tempat mendarat balasan (uji-combat.js). Pemahaman siswa belum diukur. | ⏳ |
| Beban kognitif | Satu soal tambahan per giliran, masih tentang parabola yang sama. | Benar satu soal tambahan. Rasanya bagi siswa belum diketahui. | ⏳ |
| Hitung cepat | Lebih sulit karena ada pembagian, waktu 12 detik. | Belum ada data waktu habis. | ⏳ |
| Siswa lemah | Nyawa tidak hilang karena Charge, 4-3 bisa 1–2 persamaan lebih panjang. | Bila semua persamaan tepat: rata-rata 6,3 persamaan tanpa Charge benar, 5,3 dengan Charge 95% benar (dulu 5). Tumbang di 4-3 pada tingkat Sulit 64% menjadi 59% (simulasi). | ⚠️ |
| Penebak | Tidak diprediksi. | Lolos 4-3 pada tingkat Normal 8% menjadi 6% (simulasi). | ⚠️ |
| Perangkat | Letak soal tetap. | Main otomatis 4-3 sampai 4-4 di 360×670 dan 1366×768, dua bahasa: tidak ada teks keluar kotak. Perangkat asli belum. | ⚠️ |
| Risiko: jawaban terlihat di arena | Label puncak dan tempat mendarat membocorkan Charge. | Charge dipindah ke sebelum lompatan; label belum tampil saat soal muncul. | ✅ |

**Pelajaran:** soal hitung yang tidak mengubah apa pun terasa seperti hiasan. Periksa bahwa benar dan salah memberi akibat yang berbeda.

### 2026-12-25 · Level 4: Origin Stone di (0, 0) sejak 4-1

Diminta j. Sebelumnya titik (0, 0) hanya persilangan sumbu, dan di fase naga hanya permata kecil. Sekarang batu yang sama dengan Level 1–3 ada di (0, 0), dan di fase naga batu, sumbu x, serta angkanya terlihat naik bersama sebelum soal muncul.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Pemahaman konsep | Siswa melihat titik asal yang berpindah, bukan pendekar yang turun, jadi lebih paham mengapa hanya c yang berubah. | Belum diuji ke siswa. Tanya: "Apa yang bergerak, pendekar atau sumbunya?" | ⏳ |
| Beban kognitif | Satu benda tambahan di arena, tetapi sudah dikenal dari Level 1–3. | Tidak menutupi angka sumbu di 360×670 dan 1366×768. | ⚠️ |
| Hitung cepat, motivasi, lemah vs kuat | Tetap. | Belum diukur. | ⏳ |
| Perangkat | Tidak ada luapan, tambahan satu detik per pengangkatan. | Main penuh tanpa galat di uji otomatis. Perangkat asli belum. | ⚠️ |

### 2026-12-25 · Menu Pengaturan dan dua layout untuk Level 1–4 (cabang `claude/project-thread-sjd80n`)

| Aspek | Prediksi | Hasil |
|---|---|---|
| Pemahaman konsep | Tidak berubah: soal, angka, dan waktu sama. | ✅: Kode soal tidak disentuh. Mengganti layout di tengah soal menampilkan soal yang sama (diuji di Level 1–3). |
| Beban kognitif | Turun di Level 2–4: susunan semua level sama, mata tidak bolak-balik jauh. | ⏳: Susunannya sudah sama di empat level. Jarak pandang tidak diukur ulang setelah pemasangan, dan efeknya ke siswa belum diamati. |
| Hitung cepat | Siswa lemah paling terbantu. | ⏳ siswa: Belum ada data waktu habis. |
| Motivasi | Siswa dan guru memilih tampilan yang nyaman. | ⏳ siswa: Pilihan diingat setelah halaman dimuat ulang. Mana yang dipilih siswa belum diketahui. |
| Ponsel | Layout tetap, hanya mendapat tombol Pengaturan. | ⚠️ diperbaiki: Meleset di Level 1 tegak: tombol baru menimpa nama musuh. Diperbaiki, nama kini boleh dua baris. Selain itu tidak berubah. |
| Risiko: arena pendek, tombol sempit | Perlu dicek di tiap ukuran. | ⚠️ diperbaiki: Di 1024 px judul serangan menimpa daftar titik (Level 1 dan 2), diperbaiki. Lima ukuran layar lebar tidak lagi menunjukkan teks bertumpuk atau keluar layar. |
| Risiko: menu dipakai menghentikan waktu | Soal ditutup selama menu terbuka. | ✅: Soal tersembunyi di Level 1–3, dan jam hitung cepat Level 4 berhenti lalu berjalan lagi sesudah menu ditutup. |

**Belum diuji:** Smartboard, iPad, dan vivo Y21 asli.

**Pelajaran untuk kerangka:** tombol baru di kepala halaman harus dicek bersama judul terpanjang di 360 px, dalam dua bahasa.

### 2026-12-25 · Level 1: QTE melayang di bawah petarung (cabang `claude/project-thread-87dwot`)

**Perubahan:** j memilih "A. Sebaris" dari tiga preview. Hanya layar lebar: kotak hitung cepat berdiri di bawah kaki kedua petarung, panel berganti menjadi gambar tanah selama soal tampil. Letak kotak dikunci per soal. Soal, angka, dan waktu tidak berubah; ponsel tidak berubah. Kode: `duel-pertama/melayang.js`.

| Aspek | Prediksi | Hasil |
|---|---|---|
| Beban kognitif, hitung cepat | Turun, terutama siswa lemah | Jalur mata di Smartboard (petarung, soal, empat jawaban, kembali) 144 → 111 cm, dihitung dari letak benda di preview; siswa ⏳ |
| Motivasi | Adegan tidak terpotong panel | ⏳ |
| Risiko: tombol lebih sempit | Salah sentuh | 19 → 13 cm lebar di Smartboard, tinggi tetap; siswa ⏳ |
| Risiko: kotak menutupi petarung | Soal charge dan penjelasan panjang | ✅ paling dekat 17 px di bawah garis lantai pada 1000×581 sampai 1920×1080, Indonesia dan Inggris |

### 2026-12-25 · Hal yang dicari ditandai di teks soal

Lanjutan opsi C di percakapan: perintah soal di Level 1 sampai 4, Co-op, dan Time Attack menyebut yang dicari secara lengkap ("Isi nilai *a*", bukan "Isi a") dan menandainya tebal kuning dengan tanda `*…*` (`bersama/cari.js`). Satu tanda per perintah, tidak pernah pada angka jawaban.

| Dimensi | Prediksi | Hasil |
|---|---|---|
| Pemahaman | Siswa tahu dulu apa yang dicari sebelum memilih; salah karena mengisi besaran lain berkurang | ⚠️ perlu siswa. Bandingkan jawaban salah yang sebenarnya nilai besaran lain di soal yang sama |
| Beban kognitif | Mata langsung ke kata kunci; terlalu banyak tanda malah mengganggu | ✅ di layar uji satu tanda per perintah; umpan balik memakai "nilai a" tanpa tanda |
| Siswa lemah vs kuat | Lebih menolong siswa yang melewati teks; siswa kuat tidak terganggu | ⚠️ perlu siswa |
| Perangkat | Kalimat sedikit lebih panjang, tetap muat | ✅ headless: tidak ada teks meluber di 360×670, 800×360, 1366×768 dalam dua bahasa pada kombinasi yang diuji. ⚠️ belum di vivo Y21 dan Smartboard |

Risiko: tanda kuning sama dengan warna titik koordinat, jadi siswa bisa mengira keduanya sejenis. Pantau saat siswa mencoba.

### 2026-12-25 · Hal yang dicari ditandai di percakapan

Catatan j: nilai yang dicari kurang menonjol. j memilih opsi C: disebut lengkap ("nilai *a*" / "the value of *a*"), tebal kuning, variabel miring.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Siswa lebih cepat tahu apa yang harus dicari. | Tiap petunjuk sebelum bertarung (13) dan satu kalimat Pendekar menandai satu hal. Pengaruh ke siswa belum diamati. Ukur: tanya "apa yang harus kamu cari?" setelah percakapan ditutup. | ⏳ |
| Beban kognitif | Lebih ringan di bahasa Inggris, karena "a" sendirian terbaca sebagai kata sandang. | Tidak ada lagi "a" tanpa "value of" atau "sign of". Panjang giliran tetap paling banyak 15 kata. | ⚠️ |
| Hitung cepat | Tidak berubah. | Tidak ada soal atau waktu yang disentuh. | ✅ |
| Siswa lemah vs kuat | Risiko: siswa hanya membaca bagian kuning. | Hanya satu tanda per giliran dan tidak pernah angka jawaban. Belum diamati di siswa. | ⏳ |
| Perangkat | Teks tetap muat. | Muat di 360×670, 800×360, dan 1366×768 dalam dua bahasa. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Pelajaran:** nama variabel satu huruf jangan ditulis sendirian di tengah kalimat. Sebut jenisnya ("nilai *a*") dan bedakan hurufnya.

### 2026-12-25 · Level 1: panel soal di dekat arena (cabang `claude/project-thread-87dwot`)

**Perubahan:** pilihan j "Coba di Level 1 dulu". Layar lebar (Smartboard, laptop, iPad mendatar): panel pindah dari kanan ke bawah arena, empat jawaban sebaris, hitung cepat tepat di bawah kedua petarung. Ponsel tegak: judul soal ke baris atas, jawaban naik, empat angka hitung cepat sebaris. Ponsel mendatar tidak berubah. Soal, angka, dan waktu tidak berubah.

| Aspek | Prediksi | Hasil |
|---|---|---|
| Beban kognitif | Turun, titik di grafik dan jawaban berdekatan | Jarak bolak-balik per soal: Smartboard 261 → 105 cm, vivo Y21 13,1 → 10,4 cm (letak benda, bukan gerak mata); siswa ⏳ |
| Hitung cepat | Waktu habis berkurang di Smartboard | Jarak 127 → 48 cm; siswa ⏳ |
| Risiko: tokoh mengecil | Arena lebih pendek | ✅ sprite memakai 3 piksel di antara ukuran 2 dan 4, tidak lagi mengecil separuh |
| Risiko: jawaban sempit | Pecahan tidak muat sebaris | ✅ muat di 1366×768, 1180×740, 1024×680; cerita penuh tanpa panel meluber |

### 2026-12-25 · Level 1: tulisan perkalian tanpa tanda × (cabang `claude/project-thread-87dwot`)

**Perubahan:** keputusan j untuk semua level. Bilangan dengan bilangan memakai titik tengah, −5 · (−3), dan huruf dengan bilangan memakai kurung, a(−4). Tanda × tidak tampil lagi di latihan, hitung cepat, dan penjelasan jawaban salah. Variabel x dan y miring berkait seperti di Level 4. Hitungan tidak terpotong baris. Soal, angka, dan waktu tidak berubah.

| Aspek | Prediksi | Hasil |
|---|---|---|
| Pemahaman | Tanda kali tidak lagi mirip huruf x | ⏳ minta siswa membacakan satu soal |
| Hitung cepat | Siswa yang belum biasa dengan titik melambat di soal pertama | ⏳ bandingkan soal kali dengan soal bagi |
| Risiko | Titik terbaca sebagai titik desimal, terutama siswa lemah di ponsel | Titik berspasi dan terbaca di 360×670 dan 1366×768 (gambar); siswa ⏳ |
| Perangkat | Tidak ada baris yang terpotong atau panel yang meluber | ✅ 160 soal hitung (40 kali) di dua layar, Indonesia dan Inggris; cerita penuh tamat |

### 2026-12-25 · Pilihan bahasa Indonesia / Inggris di lobby

Diperiksa dengan memainkan Level 1–4, Co-op, Time Attack, dan Jejak Parabola secara otomatis dalam bahasa Inggris sampai selesai.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral: soal dan pengecoh tidak berubah. | Teks diterjemahkan saat tampil, pembuat soal tidak disentuh. Pemahaman istilah (roots, vertex, axis of symmetry) belum diamati. | ⏳ |
| Beban kognitif | Mode Indonesia sama; mode Inggris lebih berat bagi yang belum terbiasa. | Mode Indonesia tidak memuat kamus dan teksnya tetap. Beban mode Inggris belum diamati. | ⏳ |
| Hitung cepat | Waktu tetap; desimal 0.5 di mode Inggris. | Waktu tidak diubah. Desimal, pasangan titik, dan tanda bagi (÷) mengikuti penulisan Inggris. | ✅ |
| Siswa lemah vs kuat | Risiko bahasa terganti tanpa sengaja. | Kedua pilihan selalu tertulis dengan nama bahasanya sendiri, jadi bisa dikembalikan tanpa membaca bahasa lain. | ✅ |
| Perangkat | Risiko kalimat Inggris lebih panjang dan melebar. | Tidak ada panel melebar di 360×670 (Level 1–4), 800×360 dan 1366×768 (Co-op). Satu masalah ditemukan di Time Attack: tombol "Ready" mendorong baris persamaan 3–6 px, diganti "OK". Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Susulan (Level 3 tahap 4):** latihan, kombo, dan rekap diterjemahkan. Di 800×360 rekap berbahasa Inggris mendorong tombol kembali ke lobby keluar panel; kalimatnya dipendekkan dan diuji lagi, sekarang muat.

**Cara mengukur berikutnya:** di kelas bilingual, bandingkan jumlah percobaan per soal di kedua bahasa, dan tanya siswa arti roots dan vertex.
**Pelajaran:** teks yang disusun dari potongan kode hanya terlihat saat dimainkan. Setiap teks baru perlu entri di kamus, lalu dimainkan sekali dalam bahasa Inggris.

### 2026-12-25 · Percakapan dipasang di Level 1–4 (Kotak bawah), bahasa Indonesia dan Inggris

j memilih tata letak Kotak bawah, lalu meminta versi bahasa Inggris. Prediksinya sama dengan entri di bawah ini; di sini hasil setelah dipasang. Diperiksa dengan memainkan cerita tiap level secara otomatis dari awal sampai akhir.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Kalimat terakhir sebelum bertarung menunjuk ide kunci. | Tampil tepat sebelum soal pertama di 13 pertarungan. Pengaruh ke siswa belum diamati. | ⏳ |
| Beban kognitif | Tidak bersaing dengan hitungan. | Soal, waktu, dan damage baru mulai setelah percakapan ditutup. Bahasa Inggris menambah beban baca bagi sebagian siswa, jadi bawaannya bahasa Indonesia. | ⚠️ |
| Hitung cepat | Tidak berubah. | Tidak ada waktu yang berjalan selama percakapan, termasuk hindar pertama di Level 4. | ✅ |
| Siswa lemah vs kuat | Tidak perlu membaca ulang setelah tumbang. | Terbukti: saat tumbang di Level 1, percakapan tidak muncul lagi. Di Level 4, pertarungan yang diulang juga langsung mulai. Lewati menutup seluruh percakapan. | ✅ |
| Perangkat | Risiko teks menutupi musuh. | Teks muat di 360×670, 800×360, dan 1366×768 dalam bahasa yang diuji. Tiga masalah letak ditemukan dari tangkapan layar dan diperbaiki: Goblin Petarung lenyap sebelum bicara, Griffin di luar layar, dan kepala Mountain Wyvern terpotong di ponsel mendatar. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Pelajaran:** animasi tumbang bisa menghapus musuh yang masih harus bicara. Periksa gambar tiap percakapan sesudah bertarung, bukan hanya teksnya. Kanvas yang sedang dibesarkan dengan CSS tidak boleh diukur ulang; lepaskan pembesarannya dulu.

### 2026-12-25 · Percakapan sebelum dan sesudah pertarungan, 4 opsi tata letak (halaman coba)

Permintaan j: lore dirapikan, percakapan tiap musuh, dan beberapa opsi teks yang menimpa arena. Belum dipasang ke level; menunggu pilihan tata letak. Berkas: `bersama/percakapan/`.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Naik sedikit: kalimat terakhir sebelum bertarung menunjuk ide kunci (akar, puncak, tanda a, bentuk umum). | Semua 13 pertarungan punya kalimat itu dari Nenek. Tidak ada yang menyebut angka jawaban; satu contoh penulisan akar, (x + 1), ada di Dire Wolf. Pengaruh ke siswa belum diamati. | ⏳ |
| Beban kognitif | Tidak bersaing dengan hitungan karena selesai sebelum soal muncul. | Paling banyak 4 giliran dan 14 kata per giliran, sekitar 6–18 detik per percakapan (perkiraan kecepatan baca). | ⚠️ |
| Hitung cepat | Tidak berubah. | Tidak ada soal atau waktu di dalam percakapan. | ✅ |
| Siswa lemah vs kuat | Bisa bosan membaca ulang setelah tumbang. | Lewati selalu ada. Aturan "tampil sekali" baru bisa dibuktikan setelah dipasang ke level. | ⏳ |
| Perangkat | Risiko terbesar di ponsel 360 px: teks menutupi musuh. | Terbukti pada percobaan awal: balon menutup kepala musuh di tebing tinggi, juga di layar lebar. Setelah diperbaiki, teks tidak meluap dan tidak keluar layar di 360×670, 800×360, 1366×768, 1920×1080. Potret besar di atas kotak (tegak) juga menutupi musuh, jadi dipindah ke dalam kotak. Balon masih menyentuh tudung Goblin Archer. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

Luas arena yang tertutup (rata-rata): balon 8–13%, pita film 13–20%, kotak bawah 15–25%, dua potret 37–66% (dihitung dari kotak gambar, jadi terlalu besar).

**Pelajaran:** balon yang mengikuti kepala tokoh gagal saat musuh berdiri tinggi. Uji tata letak teks dengan musuh tertinggi dan terpendek, bukan hanya satu musuh.

### 2026-12-25 · Level 2 tahap 3: rekap, simpanan fase raja, dan huruf lebih besar

Soal dan angka combat tidak berubah. Diperiksa dengan main otomatis kode asli.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Naik sedikit: siswa tahu kemampuan mana yang perlu dilatih. | Rekap empat kemampuan cocok dengan jawaban (18 dari 21 soal) walau halaman ditutup lima kali. Pengaruhnya ke pemahaman belum diamati. | ⏳ |
| Beban kognitif | Turun sedikit saat membaca pecahan. | Pecahan di ponsel 9,4 → 12 px, rumus di papan pintar 17 → 25 px. Kecepatan membaca belum diamati. | ⏳ |
| Hitung cepat | Tidak berubah. | Aturan dan angkanya tidak disentuh. | ✅ |
| Motivasi | Naik: kemajuan tidak hilang saat waktu pelajaran habis. | Fase dan sisa nyawa raja kembali sama setelah halaman ditutup di keempat fase. Perasaan siswa belum diamati. | ⏳ |
| Siswa lemah vs kuat | Siswa lemah paling terbantu. | Siswa lemah butuh perkiraan 31 menit dan kini bisa membaginya ke dua pertemuan. Belum diamati. | ⏳ |
| Perangkat | Lebih mudah dibaca, tanpa meluber. | Semua soal, menu, dan layar akhir muat di 11 tampilan (360×670 sampai 1600×900). Belum di vivo Y21 dan Smartboard asli. | ⚠️ |
| Risiko: selesai lewat latihan | Level 2 tidak boleh tercatat selesai dari jalur latihan. | Terbukti aman. Bila tingkat diganti di tengah, bintang mengikuti tingkat termudah. | ✅ |

**Revisi 2026-12-25 (j):** aturan tulisan kali dari Level 4 dipakai juga di sini. Hitung cepat menulis 7 · (−3), bukan 7 × (−3), variabel x dan y miring berkait, dan hitungan tidak terpotong baris, termasuk di Co-op dan Time Attack karena soalnya dibuat di berkas yang sama. Bilangan dan pengecohnya tidak berubah.

**Pelajaran untuk kerangka:** layar akhir ikut diperiksa di layar terpendek. Rekap empat baris pada awalnya meluber sampai 68 px, lalu muat setelah dibuat dua kolom.

### 2026-12-25 · Level 2: fase crossbow lebih adil dan pengecoh raja tidak berpola

Hasil evaluasi Level 2, dipilih j: tahap 1 dan 2 bersama. Angka dari main otomatis kode asli, 6 profil siswa sebelum dan sesudah. "Lemah" = 40% persamaan dan 45% hitungan benar.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguat: jawaban raja harus dihitung. | Tebakan pola turun dari 100% menjadi 25% (Crimson Volley), 31% (Crescent Claw), dan 34% (Final Slam). Pemahaman belum diamati. | ⚠️ |
| Beban kognitif | Sedikit naik di soal raja, penjelasan lebih cepat setelah salah. | Penjelasan muncul setelah 1 hitungan, bukan 3. Beban belum diamati pada siswa. | ⏳ |
| Hitung cepat | Berkurang untuk yang salah persamaan, tetap untuk yang selalu benar. | Seluruh level: siswa sedang 60 → 42 hitungan, selalu benar tetap 30. | ✅ |
| Motivasi | Naik: kemajuan melawan raja tidak hilang. | Nyawa raja bertahan setelah tumbang di kedua fase. Perasaan siswa belum diamati. | ⏳ |
| Siswa lemah vs kuat | Siswa lemah jauh lebih jarang tumbang, siswa kuat hampir sama. | Di seluruh level: lemah 33 → 2,9 kali tumbang, dan semua permainan selesai (dulu 24 dari 30). Paham konsep tetapi lemah berhitung 5,2 → 0,5. Selalu benar tetap 14 persamaan. | ✅ |
| Perangkat | Tata letak tetap. | Tidak ada panel meluber di 360×670, 670×360, 768×940, dan 1366×768. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |
| Co-op dan Time Attack | Soal bersama ikut berubah. | Keduanya selesai tanpa error. Nilai a di Time Attack juga tidak lagi selalu yang tengah. Time Attack tetap memakai 2 bola walau salah, supaya salah tidak mengurangi jumlah soal. | ✅ |

**Pelajaran untuk kerangka:** hitung peluang siswa lemah menyelesaikan satu fase sebelum tumbang. Bila damage ke musuh hilang setiap kali tumbang, fase yang tampak "lama" sebenarnya tidak bisa selesai.

### 2026-12-25 · Dire Wolf dan Moon Guard sebelum Werewolf King

Permintaan j: dua musuh biasa bertema kawanan raja. Cerita Level 2 menjadi Dire Wolf → Moon Guard → Werewolf King.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguat: tanda akar dan sumbu simetri dilatih satu per satu sebelum raja mencampurnya. | Semua soal dari tiap tempat berdiri punya 4 pilihan berbeda dan satu jawaban benar. Menebak pilihan "paling mirip" hanya benar 25%. Di giliran 1 Dire Wolf, persamaan dengan jarak akar terkecil benar 61%, tetapi siswa harus membaca akarnya dulu untuk tahu itu. Pemahaman belum diamati. | ⚠️ |
| Beban kognitif | Awal level lebih ringan karena a selalu diberikan. | Satu hal baru per musuh. Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Bertambah sekitar 8 soal untuk siswa yang selalu benar. | Sesuai rancangan: 3 giliran per musuh, satu tebasan tiap giliran, dan 2 Shield Bash. | ✅ |
| Motivasi | Naik: ada perjalanan menuju raja. | Belum diamati. | ⏳ |
| Siswa lemah vs kuat | Siswa lemah bisa lelah (simulasi 18 persamaan). Titik simpan dan nyawa musuh yang tidak pulih menjadi jalan keluar. | Main otomatis dengan 75–80% jawaban salah tetap menang setelah tumbang dua kali per musuh, dengan 18 sampai 20 persamaan untuk satu musuh. Lebih panjang dari simulasi karena robotnya lebih sering salah. | ⚠️ |
| Perangkat | Dua musuh dengan bar kecil muat di ponsel tegak. | Tidak ada panel yang meluber di 360×670, 740×340, dan 1366×768. Belum di vivo Y21 dan Smartboard asli; warna badan kedua musuh dekat dengan latar dan mengandalkan garis tepi gelap. | ⚠️ |

**Cara mengukur berikutnya:** catat jumlah persamaan tiap siswa sebelum bertemu raja. Bila banyak yang lebih dari 15, turunkan nyawa kedua musuh dari 90 ke 60 di `angka-combat.js`.

### 2026-12-25 · Level 4: soal dan pilihan di bawah arena

Diminta j setelah pengukuran jarak pandang. Di layar lebar panel pindah ke bawah arena: yang diketahui, persamaan serangan, empat jawaban sebaris, lalu tombol. Di ponsel tegak ruang kosong di bawah arena dihapus dan empat pilihan hitung cepat sebaris. Ponsel mendatar tetap berdampingan karena tingginya tidak cukup.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Beban kognitif | Bolak-balik pandangan antara arena dan panel turun sekitar separuh di Smartboard. | Per soal 202 → 93 cm (4-1) dan 238 → 103 cm (4-4). Ponsel 15,3 → 11,4 dan 16,2 → 13,1 cm. Yang diukur letak benda, bukan gerak mata. | ✅ |
| Hitung cepat | Turun paling banyak karena soalnya berwaktu. | Smartboard 156 → 51 cm, ponsel 9,5 → 5,1 cm. Pengaruhnya pada jawaban siswa belum diukur. | ⏳ |
| Perangkat | Arena di Smartboard sedikit mengecil, tidak ada layar yang meluap. | Arena −5%. Main penuh di enam ukuran (360×560 sampai 1366×768) tanpa luapan. vivo Y21 dan Smartboard asli belum. | ⚠️ |
| Motivasi, lemah vs kuat | Tetap. | Belum diukur. | ⏳ |

**Risiko:** di Smartboard, siswa yang pendek menjangkau jawaban lebih mudah, tetapi yang duduk di belakang bisa terhalang teman di depan papan. Tanyakan saat uji coba.

### 2026-12-25 · Level 4: pengecoh baru dan soal terpandu di awal 4-1

Sebelumnya memasukkan titik pijak ke empat pilihan menjawab 98% soal tanpa membaca serangan. Sekarang semua pilihan melewati titik itu. Serangan pertama 4-1 dikerjakan bersama Nenek: akar, a, penjabaran, lalu siswa memilih sendiri.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk umum) | Menguat: akar atau puncak serangan harus dibaca. | Memasukkan titik pijak: 98% → 27%. Mencari kelipatan serangan di soal akar dan selam: 100% → 50%. Pemahaman belum diamati pada siswa. | ⚠️ |
| Beban kognitif | Naik di setiap soal, ditahan soal terpandu. | Soal terpandu menambah 4 langkah. Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Tetap. | Jumlah dan waktu tidak diubah. | ✅ |
| Siswa lemah vs kuat | Lemah bisa lebih sering tumbang. | Simulasi memakai peluang benar andaian, jadi tidak bisa menunjukkan perubahan ini. | ⏳ |
| Perangkat | Persamaan panjang dan langkah harus muat di 360 px. | Main penuh di 360×670, 740×340, dan 1366×768 tanpa luberan dan tanpa galat. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Revisi 2026-12-25 (j):** x dan tanda kali sulit dibedakan di petunjuk Nenek. Variabel x dan y sekarang miring dan berkait di seluruh teks soal, dan tanda × tidak dipakai lagi: huruf dengan bilangan ditulis berkurung, 8 = a(−4), bilangan dengan bilangan memakai titik tengah, 7 · (−3). Prediksi: beban membaca turun, hal lain tetap (⏳, tanya siswa).

**Jalan pintas yang tersisa:** siswa yang memasukkan titik pijak, memeriksa arah lawan, lalu menghitung puncak tiap pilihan masih benar 74–98% di soal akar dan selam. Cara itu lebih panjang daripada membaca akarnya. Di Axis Lift, Origin Drift, dan soal ULTIMATE, titik pijak masih menyisakan dua pilihan.
**Cara mengukur berikutnya:** minta 2–3 siswa menjelaskan dari mana mereka tahu tempat mendaratnya, dan catat tumbang per bagian.

### 2026-12-25 · Level 3 tahap 4: kombo, ULTIMATE, rekap, dan pilihan tingkat

Disetujui j ("Lanjut tahap 4"). Kombo memakai aturan Level 2. ULTIMATE hanya pada serangan katana, lalu 3 soal dari persamaan siswa sendiri: selisih x (penyebut a), selisih y (pembilang a), dan titik cerminan pijakan. Angka damage-nya usulan.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (nilai a dan simetri) | Menguat, karena soal charge adalah bagian rumus a. | Tiap soal menjelaskan perannya bila salah. Sumbu simetri digambar sesudah soal pertama. Pemahaman belum diamati pada siswa. | ⏳ |
| Beban kognitif | Naik sebentar saat ULTIMATE, tetapi tidak wajib. | Tombol "Lompat!" tetap ada di sebelahnya. Belum diamati. | ⏳ |
| Hitung cepat | Bertambah 3 soal tiap ULTIMATE. | Tepat 3, dengan 12 detik per soal di Normal. | ✅ |
| Motivasi | Naik, crossbow mengisi kombo dan katana memakainya. | Crossbow memberi sampai +3 per giliran (penanda dan persamaan), katana +2. Apakah siswa menyadarinya belum diamati. | ⏳ |
| Siswa lemah vs kuat | Kuat 1–2 ULTIMATE per musuh, lemah jarang. | Mulai dari kombo 4: selalu benar 1,0 (Griffin) dan 1,5 (Wyvern); 65% benar 0,8 dan 0,5; 40% benar 0,2 dan 0,2. | ✅ |
| Risiko: latihan persamaan berkurang | Dibatasi dengan damage setara dua tebasan katana (36–72). | Selalu benar: persamaan per pertarungan 10,6 → 8,8 (Griffin) dan sekitar 14 → 12,3 (Wyvern). Berkurang, dan 3 soal charge menggantikan sebagian. | ⚠️ |
| Perangkat | Tombol dan rekap harus muat. | Rekap awalnya meluber sampai 88 px di 360×670, lalu dirapatkan. Sekarang semua layar muat di tujuh ukuran. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Cara mengukur berikutnya:** lihat apakah siswa memakai ULTIMATE saat kombo pertama kali penuh, dan apakah rekapnya mendorong mereka menekan tombol latihan.

### 2026-12-25 · Level 3 tahap 3: variasi soal Griffin dan Wyvern

Disetujui j ("Lanjut tahap 3"). Sebelumnya h dan k selalu tertulis di isian, Wyvern babak 1 hanya punya tiga jawaban, Talon Rush hampir tidak pernah muncul, dan pilihan senjata jarang bebas.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk puncak) | Menguat: h dan k dibaca sendiri dari sumbu. | Membaca puncak sendiri muncul 1–2 kali melawan Griffin dan 3 kali melawan Wyvern. Pengecohnya tanda p terbalik dan q meleset satu. Pemahaman belum diamati pada siswa. | ⏳ |
| Variasi | Jawaban Wyvern babak 1 lebih beragam. | Nilai a dari Rising Peak: tiga menjadi enam (−1/9, −1/8, −2/9, −1/4, −1/3, −4/9). | ✅ |
| Beban kognitif | Naik satu langkah di giliran membaca. | Hanya muncul bila sumbu y terlihat dan p bukan 0, salah tidak memberi damage. Belum diamati. | ⏳ |
| Hitung cepat | Bertambah sekitar satu kali di Griffin. | Talon Rush 0 menjadi 1–1,5 kali per pertarungan (dua hitungan tiap kali). Versi pertama muncul 2–2,4 kali dan memangkas Sky Pounce dari 1,8 menjadi 0,8, jadi Talon Rush kini hanya dipakai bila Sky Pounce tidak mungkin. | ⚠️ |
| Motivasi | Pilihan katana atau crossbow lebih sering bebas. | Naik dari 0,5 ke 1,6–2,3 giliran, tetapi bukan karena aturan memilih sasaran (tetap 0,5). Yang menentukan letak batu dan tebingnya, jadi tiga medan awal Griffin diganti. | ⚠️ |
| Siswa lemah vs kuat | Siswa lemah lebih sering tumbang karena Talon Rush. | Meleset. Pemain otomatis dengan 40% persamaan benar tumbang 0,1 kali (sebelumnya 0,6), dan dengan 15% benar 2,0 kali pada 3 pertarungan (sebelumnya 5,9 pada 10). Wyvern dengan 20% benar sebanding: 5,4 dan 6,0. | ❌ |
| Risiko: Griffin terlalu panjang | Durasi naik. | Waktu gerak 0,8 menjadi 1,0 menit bila semua benar, belum termasuk waktu berpikir. | ✅ |
| Perangkat | Tetap muat. | Main penuh di tujuh ukuran layar tanpa luberan dan tanpa galat. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Cara mengukur berikutnya:** bandingkan pilihan pertama di "Baca puncaknya" pada giliran pertama dan terakhir (salah tanda p atau salah tinggi), dan tanya siswa mengapa memilih katana atau crossbow.

### 2026-12-25 · Level 3: tampilan kali tanpa tanda ×

Permintaan j untuk semua level: 7 · (−3) untuk angka dengan angka, a(−4) untuk huruf dengan angka.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Beban kognitif | Turun: tanda kali tidak tertukar dengan variabel x. Risiko: titik tengah dikira pemisah. | Semua tanda × di Feather Volley, Talon Rush, dan latihan diganti. Pemisah titik tengah di teks soal diganti koma supaya tidak dibaca sebagai kali. Variabel x dan y kini miring berkait, dan hitungan tidak terpotong baris. Belum diamati pada siswa. | ⏳ |
| QTE dan perangkat | Tidak berubah. | Isi soal hitung cepat sama; pemain otomatis menang di semua musuh. | ✅ |

### 2026-12-25 · Level 3 tahap 2: latihan bentuk puncak dan soal a terpandu

Disetujui j ("Lanjut tahap 2 setelah reset"). Sebelumnya bentuk puncak muncul tanpa perkenalan, dan soal hitung a pertama hanya punya satu kesempatan dengan 12 damage.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk puncak) | Salah tanda dalam kurung berkurang di soal awal Hawk. | Setiap pilihan salah digerakkan atau digambar, misalnya (x + 3)² terlihat bergeser ke kiri. Efek pada siswa belum diamati. | ⏳ |
| Beban kognitif | Turun di Sky Pounce pertama, karena cara hitung dan tombol isian sudah dikenal. | Langkah terakhir memakai isian yang sama dengan pertarungan. Setelah dua kali salah, isiannya disebutkan. Belum diamati. | ⏳ |
| QTE | Tidak berubah. | Kode hitung cepat tidak disentuh. | ✅ |
| Motivasi dan alur | Pertarungan mulai sekitar satu menit lebih lambat. | Waktu gerak bila semua pilihan salah dicoba dulu: 33 detik (Hawk) dan 18 detik (Griffin), belum termasuk waktu membaca dan berpikir. | ⏳ |
| Siswa lemah vs kuat | Lemah paling terbantu, kuat bisa bosan. | Tombol "Lewati latihan" ada di setiap langkah. Siapa yang memakainya belum diamati. | ⏳ |
| Perangkat | Risiko teks terlalu panjang di 360×670. | Semua langkah, termasuk umpan balik terpanjang, muat di tujuh ukuran layar. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Cara mengukur berikutnya:** bandingkan jawaban pertama yang benar pada soal ketiga Hawk dan Sky Pounce pertama, antara siswa yang menyelesaikan latihan dan yang melewatinya.

### 2026-12-25 · Level 3: angin searah, balasan musuh terlihat, dan Summit Tremor

Permintaan j setelah playthrough: arah lemparan harus searah angin Griffin, kekuatan wyvern terasa di pertarungan Griffin (medan berubah tiap 2 siklus), dan alasan pendekar terkena damage harus tampak.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk puncak) | Siswa lebih mudah menghubungkan persamaan keliru dengan akibatnya. Medan yang berubah membiasakan bahwa a ikut berubah. | Titik yang meleset ditandai merah di gambar dan musuh datang sampai menyentuh pendekar. Pada 124 kali kena damage oleh pemain otomatis, musuh atau batu selalu sampai di badan pendekar; Feather Volley (12 kali) lewat bulunya. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Risiko: kewalahan bila medan berubah bersamaan dengan Wing Gust. | Keduanya tidak pernah di siklus yang sama. Pijakan lama dan baru disebut di panel. Summit Tremor muncul rata-rata 1,9 kali dan Wing Gust 1,1 kali per pertarungan sempurna. | ⚠️ |
| QTE | Tidak berubah. | Soal hitung cepat tetap; hanya jeda sebelum damage yang dipersingkat. | ✅ |
| Motivasi dan alur | Tiap jawaban salah terasa lebih lama, dibatasi sekitar 1,5 detik. | Gerak balasan ±1,4 detik, sesudah 0,9 detik untuk membaca umpan balik. | ✅ |
| Siswa lemah vs kuat | Medan baru mengembalikan pilihan bebas senjata. | Hampir tidak: 0,7 → 0,9 giliran per pertarungan (10 pertarungan, bisa kebetulan). Pemain otomatis yang benar 45% tetap menang 10 dari 10, tumbang 0,2 kali. | ❌ |
| Perangkat | Tetap muat. | Tujuh ukuran layar tanpa menggulir. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Perbaikan yang ditemukan saat menguji:** Sky Pounce yang lengkungnya curam berhenti jauh di atas pendekar, tetapi damage tetap muncul. Sekarang Griffin terus sampai cakarnya menyentuh.
**Cara mengukur berikutnya:** tanyakan "kenapa pendekarmu kena?" setelah jawaban salah, dan catat apakah siswa menyebut persamaannya.
**Pelajaran untuk kerangka:** ukur jarak musuh ke pendekar setiap kali nyawa berkurang. Gambar satu serangan saja tidak menemukan kasus lengkung curam.

### 2026-12-25 · Level 3 tahap 1: soal tidak bisa lagi ditebak

Permintaan j (kartu "Tahap 1: soal"). Pengecoh Mountain Hawk dan Staff of Vertex menjadi 2 × 2, Boulder Toss bisa meleset, dan serangan sesudah Sky Pounce memakai puncak lain.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk puncak) | Menguat: siswa memakai titik awal untuk memeriksa a. | Mencocokkan puncak dan tanda turun dari 100% ke 50% pada soal yang menguji besar a. Memilih yang paling mirip turun dari 100% ke 25%. Boulder Toss semula 80 dari 80 jatuh di pendekar, sekarang ±40%. Pemahaman siswa belum diamati. | ⚠️ |
| Beban kognitif | Naik sedikit di Hawk. | Dua soal pertama tetap hanya membaca. Setelah dua kali salah, langkah memasukkan titik ditampilkan. | ⏳ |
| QTE | Tidak berubah. | Kode hitung cepat tidak disentuh. | ✅ |
| Motivasi | Naik: batu bisa meleset. Risiko: bingung kapan harus menangkis. | Teks soal menyebut bahwa batu bisa meleset, dan pembahasan menyebut di depan, tepat, atau di belakang. Belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah lebih sering salah di Hawk. | Pemain otomatis yang benar 40%: soal Hawk 16,8 → 19,7 dan tumbang 0 → 0,2; Griffin 0,6 → 0,4; Wyvern 0,7 → 0,6. Selisih sekecil ini bisa kebetulan (10 pertarungan per sel). | ⚠️ |
| Perangkat | Tetap muat. | Tujuh ukuran layar tanpa menggulir, dari 360×670 sampai 1920×1080. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Efek samping:** di Griffin, giliran yang membebaskan pilihan senjata turun dari 2,2 dari 4,5 menjadi 0,7 dari 4,8 pada permainan sempurna, karena letak awal yang baru dan puncak kembar dilarang. Perlu dilihat lagi di tahap variasi.
**Cara mengukur berikutnya:** catat jawaban pertama yang benar pada soal ketiga Hawk dan soal pertama Griffin.
**Pelajaran untuk kerangka:** hitung selalu persen soal yang benar dengan strategi tanpa menghitung (cocokkan yang tertulis di layar, pilih yang paling mirip, lihat letak pendekar). Uji "soal sah" saja tidak menemukan ketiganya.

### 2026-12-25 · Level terkunci berurutan + mode pratinjau

Permintaan j: Level 2 terkunci sebelum Level 1 selesai, dan seterusnya; mode pratinjau membuka semua level tanpa menu khusus. Mini Games selain Replay tidak dikunci.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguat: nilai a, akar, dan puncak dipelajari sebelum bentuk umum. | Peta dan Replay hanya membuka level yang gilirannya. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Turun sedikit: hanya satu level baru yang bisa dipilih. | Papan terkunci bergembok, dan kartunya menulis level mana yang harus diselesaikan dulu. Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Tetap. | Soal dan waktu tidak diubah. | ✅ |
| Motivasi | Naik karena ada yang dibuka. | Belum diamati. | ⏳ |
| Siswa lemah vs kuat | Risiko: siswa lemah tertahan di satu level, siswa kuat tidak bisa melompat. | Titik simpan dan bantuan tiap level tetap ada, Mini Games tetap terbuka, dan guru bisa memakai pratinjau. Lama tertahan belum diukur. | ⏳ |
| Perangkat | Risiko: kemajuan tersimpan per perangkat, jadi siswa yang berganti perangkat mulai lagi dari Level 1. | Benar, belum ada pemindahan kemajuan. Kunci dan pratinjau diuji di 360×670, 740×340, 820×1080, dan 1366×768. | ⚠️ |

**Cara mengukur berikutnya:** catat level terakhir yang terbuka per siswa dan berapa kali tumbang sebelum level berikutnya terbuka.

### 2026-12-25 · Level 4 dibuka dari lobby

Papan Gunung Api membuka menu Level 4, dan Skyfall yang tamat memberi tanda selesai di peta. Menu dan arena muat tanpa menggulir; "Buka semua" hanya di mode tinjau.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk umum) | Tetap, soal dan angka tidak berubah. | Tidak ada perubahan di `soal.js`, `data-kawah.js`, dan `angka-combat.js`. | ✅ |
| Beban kognitif | Turun sedikit di ponsel: arena, soal, dan pilihan terlihat bersamaan. | Sebelumnya di 360×670 arena menggulir sampai 139 piksel dan menu 551 piksel, sekarang 0. Pengaruhnya pada siswa belum diamati. | ⚠️ |
| Hitung cepat | Tetap. | Waktu tidak diubah. | ✅ |
| Motivasi | Naik: petualangan punya akhir. | Belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lobby tidak mengunci level, jadi siswa bisa masuk Level 4 sebelum siap. | Benar saat dipasang; diatasi oleh kunci level di entri di atas. | ✅ |
| Perangkat | Risiko arena mengecil. | Tinggi arena paling kecil 261 piksel di 360×670 dan 273 di 740×340. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Cara mengukur berikutnya:** catat berapa siswa yang tamat.

### 2026-12-24 · Penggabungan Level 1 tahap 1–4, cut-in boss, dan Level 4

Tiga pekerjaan disatukan untuk satu kali review, tanpa aturan baru. Rincian tiap prediksi ada di entri masing-masing di bawah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Sama seperti catatan tiap pekerjaan. | Cerita penuh Level 1 selesai dan angka rekap cocok dengan jawaban. Pemahaman belum diamati pada siswa. | ⏳ |
| Beban kognitif | Titik rawan: awal murka Goblin Shaman, karena perbaikan soal dan cut-in bekerja di saat yang sama. | Cut-in muncul sekali, tidak ada soal yang terbuka selama cut-in di ketiga boss. | ✅ |
| Hitung cepat | Tetap. | Tidak ada perubahan waktu atau jumlah selain yang dicatat di Level 1 tahap 2. | ✅ |
| Siswa lemah vs kuat | Titik simpan tetap jalan dan cut-in tidak terulang setelah tumbang. | Selalu salah di murka: tumbang dua kali, cut-in tetap satu kali. Werewolf King dengan 30% salah: tumbang sekali, menang, cut-in satu kali. | ✅ |
| Perangkat | Risiko panel meluber setelah semuanya bersatu. | Tidak ada panel Level 1 yang meluber di 360×670 dan 1366×768. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

### 2026-12-24 · Level 1 tahap 4: rekap belajar, tingkat di cerita, dan ponsel

Layar akhir menampilkan soal yang benar pada percobaan pertama untuk membaca akar, menghitung a, dan membaca lintasan, dengan satu saran latihan bila yang terendah di bawah 80%. Cerita menanyakan tingkat sekali setiap halaman dibuka, sebelum Goblin Petarung atau Goblin Shaman. Di ponsel tegak kalimat tugas satu baris tampil lagi, dan tombol ✎ menjadi "Ketik sendiri".

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Sedikit menguat: siswa tahu apa yang perlu dilatih. | Angka rekap cocok dengan jawaban di 4 cerita penuh. Pengaruhnya pada siswa belum diamati. | ⏳ |
| Beban kognitif | Tetap, satu pilihan baru di luar pertarungan. | Satu layar dan satu ketukan bila memakai Normal. | ✅ |
| Hitung cepat | Hanya berubah bila siswa memilih tingkat lain. | 13, 9, atau 7 detik (Mudah, Normal, Sulit). | ✅ |
| Siswa lemah vs kuat | Lemah terbantu tingkat Mudah. | Simulasi siswa lemah (40%/45%), 12 kali main: tumbang di Shaman 2,3 (Mudah), 4,0 (Normal), 6,1 (Sulit); di Petarung 0,4, 1,1, 1,5. | ✅ |
| Motivasi | Rekap dibaca sebagai kemajuan, risikonya angka rendah mengecilkan hati. | Belum diamati pada siswa. | ⏳ |
| Perangkat | Risiko panel ponsel meluber karena tambah satu baris. | Memang meluber di percobaan pertama (sampai 43 piksel), lalu tiga tombol dibuat satu baris dan layar akhir dipadatkan. Setelah itu tidak ada yang meluber di 360×670, 360×800, 740×340, 820×1080, 1366×768. | ✅ |

### 2026-12-24 · Level 1 tahap 3: siswa menghitung a sebelum bertarung

Latihan 3 ditutup satu soal terpandu tanpa damage dan tanpa waktu. Sasaran di (3, 2), akar 1 dan 5: masukkan titik → 2 = −4a → a = −1/2, lalu pendekar melompat mengenainya. Pilihan salah mewakili kesalahan umum (x dan y tertukar, memakai y = 0, tanda hasil kali, menjumlahkan kurung, pembagian terbalik) dan dijawab dengan alasannya. Sasaran geser sekarang hanya a = −3/4 dan −1, supaya −1/2 belum pernah jadi jawaban.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (titik menentukan a) | Menguat: caranya dikenal sebelum Goblin Petarung. | Urutannya sudah benar di game. Pemahaman belum diamati pada siswa. | ⏳ |
| Beban kognitif | Turun di Goblin Petarung, latihan bertambah tiga ketukan. | Bertambah 5 ketukan bila semua benar: 3 jawaban + 2 ucapan Nenek. Prediksi lupa menghitung ucapannya. | ⚠️ |
| Hitung cepat | Tetap. | Tidak ada batas waktu di soal ini. | ✅ |
| Motivasi | Latihan sedikit lebih panjang. | Bertambah ±9 detik animasi, di luar waktu berpikir. Belum diamati pada siswa. | ⏳ |
| Siswa lemah vs kuat | Lemah paling terbantu, kuat bisa melewati. | Setelah dua kali salah hanya jawaban benar yang tersisa, jadi siswa bisa lolos tanpa paham; yang membantu adalah penjelasannya. | ⚠️ |
| Perangkat | Persamaan satu baris di 360 piksel. | Semua jawaban muat tanpa menggulir di 360×670, 740×340, 820×1080, 1366×768. | ✅ |

### 2026-12-24 · Level 1 tahap 2: persamaan senilai hitung cepat, bantuan setelah tumbang

Satu giliran tetap 50 damage, tetapi 25 dari persamaan dan 25 dari tiga tebasan (sebelumnya 10 dan 40). Tangkisan fase sihir 35. Setiap kali tumbang, bantuan Nenek mulai satu tingkat lebih tinggi, dan Goblin Petarung punya titik simpan di 75 nyawa. Simulasi: 20 kali main per profil, dibandingkan dengan sebelum tahap 1.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (nilai a, akar) | Menguat: persamaan senilai dengan tiga hitung cepat. | Siswa yang selalu benar memilih persamaan tetapi 40% benar berhitung selesai lebih cepat: 5,7 → 4,5 persamaan (Petarung), 33,2 → 25,9 hitungan (Shaman). | ⚠️ |
| Beban kognitif | Tetap. | Tidak ada aturan atau tombol baru. | ✅ |
| Hitung cepat | Jumlah per giliran tetap. | Tetap 3 tebasan + 1 hindar. Main sempurna 25 hitungan, sebelumnya 26, karena goblin tumbang satu tebasan lebih awal. | ✅ |
| Siswa lemah vs kuat | Lemah lebih jarang tumbang, kuat hampir sama. | Lemah (40%/45%): 6,3 → 1,0 (Petarung), 9,0 → 5,2 (Shaman). Kuat: jumlah persamaan dan lama animasi sama. Pengaruh bantuan Nenek tidak ada dalam simulasi. | ⚠️ |
| Motivasi | Kalah tidak berarti mulai dari nol. | Layar tumbang menyebut sisa nyawa goblin. Belum diamati pada siswa. | ⏳ |

### 2026-12-24 · Level 1 tahap 1: pengecoh tidak bisa ditebak, kedua akar terlihat di fase sihir

Sebelumnya jawaban benar punya ciri tetap: selalu a yang di tengah (Goblin Petarung, shaman melee, lompatan setelah ia jatuh) atau pilihan yang paling mirip pilihan lain (sihir, murka). Sekarang urutan a diacak, dan soal membaca lintasan memakai dua nilai a × dua pasang akar.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (nilai a, akar) | Menguat: menebak pola tidak cukup lagi. | Lima cara menebak diuji di 30.200 soal: yang terbaik turun dari 100% ke 33–38% (setelah tanda a yang salah dibuang). Belum diamati pada siswa. | ⚠️ |
| Beban kognitif | Naik di sihir dan murka, ditahan garis penuh di giliran 1. | Garis dan lingkaran di kedua akar terbaca di 360×670 dan 1366×768. Giliran 2 memakai petunjuk simetri. | ⏳ |
| Hitung cepat | Tidak berubah. | Main sempurna tetap 10 persamaan dan 26 hitungan untuk kedua goblin. | ✅ |
| Siswa lemah vs kuat | Penebak lebih sering tumbang; siswa lemah sedikit lebih sering. | Penebak a tengah: tumbang 0 → 0,7 (Petarung) dan 0 → 3,6 (Shaman). Siswa lemah (40%/45%) tidak memburuk: 6,3 → 4,4 dan 9,0 → 7,0, tetapi peluang benarnya tetap di simulasi, jadi selisih ini sebagian besar kebetulan. | ⚠️ |
| Perangkat | Panel tetap muat di ponsel. | Cerita penuh tanpa layar yang meluber di 360×670 dan 1366×768. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

### 2026-12-24 · Cut-in skill besar boss (Level 1–3)

Permintaan j: skill besar boss tiap level punya cut-in. Soul Dive (Goblin Shaman), Crimson Frenzy (Werewolf King), dan Crumble (Mountain Wyvern) diputar 1,4 detik tepat sebelum aturan pertarungan berganti. Pita di belakang potret mengikuti ide kunci: lembah (a > 0), dua akar, puncak.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral. Bentuk pita hanya petunjuk visual, bukan pengajaran. | Belum diamati apakah siswa menghubungkan bentuk pita dengan persamaannya. | ⏳ |
| Beban kognitif | Hampir nol, karena tidak ada soal di layar. | Tidak ada soal persamaan atau hitung cepat yang terbuka selama cut-in di ketiga level. | ✅ |
| Hitung cepat | Waktu menjawab tidak berkurang. | Cut-in berjalan di antara giliran; jumlah soal tidak berubah. | ✅ |
| Motivasi | Naik: pergantian fase terasa penting. | Belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah: tidak bosan saat mengulang. Kuat: bisa melewati. | Hanya diputar sekali per pemuatan halaman, juga setelah tumbang. Ketukan memotongnya menjadi 0,2 detik. Ketukan dalam 0,25 detik pertama diabaikan. | ✅ |
| Perangkat | Risiko tersendat di vivo Y21 dan silau di Smartboard. | Tampil utuh di 360×670, 800×360, 1366×768, 1920×1080. Satu kilat lembut, mati di mode kurangi gerakan. Gambar yang gagal termuat tidak menghentikan pertarungan. Belum di perangkat asli. | ⚠️ |

**Ditemukan saat menguji:** letak tongkat dan cakar semula dihitung dari ukuran arena, sehingga terlepas dari badan di arena tinggi dan tepi potongnya terlihat di ponsel mendatar. Sekarang letaknya mengikuti potret.

**Yang perlu dicek bersama siswa:** berapa yang melewati cut-in, dan apakah mereka bisa menyebut apa yang berubah di fase berikutnya.

### 2026-12-24 · Level 4: Skyfall, death throes Ren

Keputusan j: Ren diselamatkan. Fase keempat level 4-4: rebut tiga crystal, lalu hitung tempat Ren jatuh dan lompat ke sana.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Naik: akar dipakai sebagai tempat jatuh, dan siswa memilih akar yang searah dengan gerak jatuhnya. | Mesin soal menjamin kedua lintasan bertemu di akar yang sama; pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Tinggi di soal terakhir (dua langkah), jadi tanpa waktu, hitung cepat, dan damage. | Soal, petunjuk, dan pilihan terlihat bersamaan di 360 px. | ⏳ |
| QTE / hitung cepat | Tidak ada di fase ini. | Sesuai rancangan. | ✅ |
| Motivasi | Naik: persamaan dipakai untuk menolong. | Belum diamati. Gambar Ren jatuh, Ren manusia, dan pendekar menolong sudah terpasang. | ⏳ |
| Siswa lemah vs kuat | Petunjuk Ren tiga tingkat menolong siswa lemah; tiga soal crystal mungkin singkat bagi siswa kuat. | Simulasi tingkat Normal: penebak lolos 62%, jauh di atas fase lain (8–32%), karena hanya perlu tiga balasan tepat. | ⚠️ |
| Perangkat | Muat di ponsel dan layar lebar. | Diuji headless 360 dan 1180 px, jawaban benar dan salah, tanpa galat. Belum di vivo Y21 dan Smartboard. | ⏳ |

**Cara mengukur:** jumlah pilihan salah di soal terakhir; minta siswa menjelaskan mengapa Ren jatuh di titik itu.

**Tambahan 2026-12-25: tiga gema memakai gerak boss aslinya.** Prediksi: pemahaman akar dan puncak naik sedikit karena serangan bergerak tepat di sepanjang persamaannya; beban saat menjawab tetap karena lawan menunggu di tepi; siswa lemah terbantu karena serangan yang benar diputar setelah jawaban salah. Risiko: serangan lebih lama dan ponsel bekerja lebih berat. Hasil: satu gema (5 serangan tepat + 2 salah) dijawab otomatis dalam 39–46 detik, sebagian besar animasi; 252.000 soal tetap 0 salah; dimainkan di 360 dan 1180 px tanpa galat. Belum pada siswa, vivo Y21, atau Smartboard (⏳). Cara mengukur: minta siswa menunjuk akar serangan setelah animasi, dan lihat apakah animasi terasa lama.

**Tambahan 2026-12-24: cut-in Origin Eclipse dan Quadratic Codex.** Prediksi: beban tetap karena tidak ada soal baru; sumbu yang masuk ke tubuh Ren membantu siswa menerima titik asal yang baru; crystal di dua kaki dan puncak lengkung mengingatkan pada akar dan titik puncak. Hasil: cut-in 1,7 detik, muncul sekali, bisa dilewati; adegan buku 4,2 detik di akhir Skyfall. Diuji di 360 dan 1000 px tanpa galat, belum pada siswa (⏳). Cara mengukur: tanya di mana titik (0, 0) setelah cut-in.

**Tambahan 2026-12-24: pose serangan Ren.** Prediksi: pemahaman tetap, siswa mengenali jenis serangan sebelum membaca persamaan, motivasi naik. Hasil: 14 pose terpasang tanpa mengubah soal; titik dan angka tetap terbaca di 360 dan 1000 px. Cakaran berserk bergantian dengan semburan api tanpa menambah hitung cepat; label titik tetap terbaca di 360 px. Pengaruhnya pada siswa belum diamati (⏳). Cara mengukur: tanya serangan apa yang akan datang sebelum siswa membaca soal.

### 2026-12-24 · Ren berserk di tengah layar + fase kebal di HP 30%, halaman coba

**Perubahan:** Ren selalu di titik asal, di tengah layar. Awal fase berserk: Ren kebal, tiga lompatan antar pijakan yang tingginya diubah Ren, lewat satu celah api. Salah = jatuh ke lava, −10, muncul di pijakan tujuan.

| Dimensi | Prediksi | Hasil | Nilai |
|---|---|---|---|
| Konsep | Siswa mengenal titik asal baru sebelum titik itu bergeser. | Butuh siswa. Tiga titik = bentuk umum yang sesungguhnya; jawaban dapat diperiksa dengan memasukkan titik. | ⏳ |
| Beban kognitif | Turun, karena tanpa hitung cepat. | Dibuat sebelum tinggi pijakan beragam. Dengan tinggi berbeda, puncak tidak lagi di tengah, jadi tiap soal lebih berat daripada soal Ren lain. | ❌ |
| Menebak | Siswa bisa lolos dengan menebak. | Pasti lolos: paling banyak −30 dari 100. Biayanya baru terasa di soal berikutnya. | ✅ |
| Pengulangan | Membosankan bila diulang setiap tumbang. | Dilewati saat mengulang setelah tumbang. | ✅ |
| Imbalan | (saran, disetujui j) Tiga lompatan tepat mengisi satu crystal ULTIMATE, supaya menebak terasa rugi. | Terpasang: soal ULTIMATE 3 → 2. Pengaruhnya pada tebakan butuh siswa. | ⏳ |

**Ukur nanti:** persamaan benar dari tiga lompatan, dan apakah soal pertama setelah Ren bergeser lebih sering benar.

### 2026-12-24 · Level 4: gema mengikuti boss aslinya, serangan berjalan terus, halaman coba

Permintaan j: tiap gema mirip pertarungan boss di level sebelumnya, serangan berjalan terus, dan setiap gerakan pendekar beralasan. Nyawa, damage, hitung cepat, dan bantuan Nenek ikut dipasang sebagai usulan.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk umum) | Menguat: siswa menang karena membaca, bukan mencoret pilihan. | Serangan baru setiap kali menurunkan peluang penebak lolos satu gema di Normal dari 53% (pilihan dicoret) menjadi sekitar 9% (simulasi). Belum diamati pada siswa. | ⚠️ |
| Beban kognitif | Jurus sudah dikenal dari Level 1–3; yang baru hanya bentuk umumnya. | Nama jurus sama. Gema memakai 2 jurus, bukan seluruh pertarungan boss. Belum diamati. | ⏳ |
| Hitung cepat | Dua soal per serangan tidak mendominasi. | 25 persamaan dan 46 hitungan untuk seluruh Level 4 bila selalu benar. | ⚠️ |
| Siswa lemah vs kuat | Siswa lemah lebih sering tumbang karena soal tidak diulang. | Simulasi dengan peluang benar andaian: lemah tumbang 12–35% per bagian di Normal, 0–2% di Mudah. Nenek memandu setelah 2 salah berturut-turut. | ⏳ |
| Perangkat | Halaman lebih panjang di ponsel. | Tanpa luapan mendatar; tinggi sampai 746 px di layar 360×670, jadi perlu menggulir sedikit. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Pelajaran:** mengulang soal yang sama sambil mencoret pilihan memberi jalan menang kepada penebak. Angka baru pada setiap serangan menutupnya.

### 2026-12-24 · Level 4 menjadi empat level kecil + sumbu yang pindah, halaman coba

Permintaan j: empat level kecil dengan menu sendiri dan urutan wajib (goblin, werewolf, wyvern, Ren). Ren punya tiga fase: skala berubah, sumbu x naik, lalu Ren menjadi titik asal.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk umum) | Menguat: siswa melihat koefisien mana yang berubah saat sumbu pindah. | Soal uji: naik hanya mengubah c, geser mengubah b dan/atau c, a tetap. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Sesi lebih pendek; skala dikunci saat sumbu pindah. | 4 soal per gema, 10 soal untuk Ren dalam tiga bagian. Belum diamati pada siswa. | ⏳ |
| Siswa lemah vs kuat | Kunci urutan memberi latihan bertahap, tetapi siswa lemah bisa tertahan di satu level. | Kunci berjalan sesuai urutan. Bantuan saat tertahan belum dibuat. | ⚠️ |
| Perangkat | Menu empat kartu muat sebagai daftar di ponsel. | Tidak ada luapan mendatar di 360×670 dan 1180×740. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Pelajaran:** serangan ke titik asal selalu punya c = 0, jadi hanya dipakai satu kali sebagai penutup dengan pengecoh pada a dan b.

### 2026-12-24 · Mesin skala Level 4 (Gema Ren), halaman coba

Permintaan j: Ren mengubah skala Origin Stone, kelipatannya fleksibel, dan a, b, c selalu bulat. Mesin dan pembuat soal ada di `duel-kawah/`; belum menjadi pertarungan dan belum ditautkan dari lobby.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk umum) | Menguat: siswa bebas dari pecahan. | 44.000 soal acak: a, b, c, dan semua titik bulat, tepat satu pilihan benar, tiap nilai koefisien muncul sama sering. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Hitungan turun, tetapi dua skala harus dibaca. | \|a\| paling besar 5, \|c\| sampai 600 di soal terakhir. Belum diamati pada siswa. | ⏳ |
| Siswa lemah vs kuat | Lemah rawan memakai skala mendatar untuk sumbu y. | Pilihan salah menyebut jenis kesalahannya (tanda, lupa skala x, lupa dikali a). Kesalahan skala tegak belum punya pengecoh sendiri. | ⚠️ |
| Perangkat | Angka tiga digit sempit di 360 px. | Tidak ada teks terpotong di 360×670 dan 1180×740. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Pelajaran:** satu kelipatan untuk kedua sumbu hampir selalu menghasilkan a pecahan. Kelipatan tegak harus dihitung sendiri dari kelipatan mendatar.

### 2026-12-24 · Penggabungan semua revisi playthrough

Hutan goblin dan jebakan, bar nyawa, nama crystal, ULTIMATE tiga pukulan, dan boss Goblin Shaman baru dikerjakan terpisah lalu disatukan. Yang dinilai di sini hanya akibat penyatuannya; tiap revisi punya entri sendiri di bawah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (nilai a, tanda a) | Menguat, asal jebakan adil juga di lompatan setelah shaman jatuh. | Awalnya tidak: pada satu pola (celah setelah puncak) lompatan yang benar menembus jebakan. Letak jebakan diperbaiki; 1.640 soal, tidak ada jawaban benar yang menyentuhnya. | ⚠️ |
| Beban kognitif | Naik di murka: shaman terbang, lintasan bawah tanah, dan bar boss bersamaan. | Jebakan tidak tampil selama ia terbang. Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Tidak berubah. | Main sempurna melawan shaman tetap 7 persamaan dan 17 hitungan. | ✅ |
| Siswa lemah vs kuat | Petunjuk Nenek di bola a > 0 pertama harus tetap muncul. | Tetap muncul. | ✅ |
| Perangkat | Risiko terbesar: hutan bergeser atau menutupi lintasan saat kamera turun. | Lapisan hutan, tajuk, dan pos jaga ikut kamera tanpa celah. Diperiksa di 360×670, 800×360, 1366×768, 1920×1080. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Ditemukan saat menguji:** ketika posisi bertukar di fase sihir, lintasan ungu hanya tergambar beberapa piksel karena masih dihitung ke akar kiri, padahal siswa diminta membacanya. Sekarang digambar sampai kaki pendekar.

**Pelajaran:** uji otomatis yang memilih jawaban dari data tidak tahu apakah siswa bisa melihat soalnya. Setiap jenis soal perlu dilihat di tangkapan layar pada kedua arah.

### 2026-12-24 · Boss Level 1: sihir bertukar posisi, murka terbang (a > 0)

Catatan playthrough j: perlawanan boss terlalu hambar dan teleportnya tidak termanfaatkan. Rancangan disetujui j: fase melee tetap, fase sihir bertukar posisi dengan satu hitung cepat dalam bullet time, lalu shaman terbang dan melempar bola yang menembus tanah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (akar dan tanda a) | Menguat: persamaan sama dibaca dari dua arah, dan a > 0 pertama kali menjadi jawaban di Level 1. | Main sempurna memuat 2 soal a > 0 dan 5 soal a < 0. 18.000 soal acak: tiap soal punya 4 pilihan berbeda dan tepat satu benar. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Naik di murka: a positif, lintasan di bawah tanah, titik di tangan shaman. | Persamaan 6 → 7. Petunjuk bola pertama sempat tidak muncul bagi pemain yang selalu benar, lalu dibuat selalu tampil. Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Paling banyak tetap 4 per giliran; bullet time tidak mengurangi waktu. | 16 → 17 hitungan untuk main sempurna. Waktu menjawab memakai jam terpisah, tetap 8,8 detik. | ✅ |
| Motivasi | Naik: boss menyergap, terbang, dan jatuh karena tangkisan siswa. | Belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah berisiko di bola a > 0 pertama. Kuat tetap harus memilih tanda a karena lompatan terakhir a < 0. | Pemain otomatis yang salah 30–35 % menang dengan 0–1 kali tumbang. Yang selalu salah tumbang setelah 4 jawaban salah dan mulai lagi dari titik simpan fase itu. | ⚠️ |
| Perangkat | Arena turun sedikit di murka, berisiko sempit di ponsel mendatar. | Tanpa gulir dan tanpa error di 360×670, 800×360, 1366×768, 1920×1080. Kedua akar, titik, dan shaman terlihat utuh. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Risiko yang perlu dipantau:** siswa menebak "murka = a positif" tanpa membaca lintasan; lintasan yang sangat dalam terpotong tepi bawah; label akar baru muncul setelah salah.

**Pelajaran:** bantuan yang menyesuaikan kemampuan bisa menghilangkan petunjuk untuk hal yang benar-benar baru. Konsep yang muncul pertama kali perlu petunjuk minimum yang tidak bisa turun.

### 2026-12-24 · ULTIMATE Level 1 kembali tiga pukulan

Catatan playthrough j: ULTIMATE di akhir Level 1 terlalu cepat, bukan dua terjangan + satu meteor, dan impact frame tidak terasa. Penyebabnya: penulisan ulang Level 1 menyisakan satu meteor (kena 0,8 detik setelah mulai) dengan impact frame 0,07–0,08 detik.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (akar dan a) | Netral sampai menguatkan: meteor tutorial mengikuti persamaan siswa dan lengkungnya lebih lama terlihat. | Meteor menggantung 0,42 detik di puncak, rumusnya tampil di dalam lengkung, dan bilah kini benar-benar sampai ke sasaran (sebelumnya berhenti di atasnya). Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif dan hitung cepat | Sama: jumlah soal dan total damage 50–100 tidak berubah. | Tiga charge, damage 15 + 15 + 70. | ✅ |
| Motivasi | Naik: penutup Level 1 terasa sebagai hadiah. | Belum diamati pada siswa. | ⏳ |
| Siswa lemah vs kuat | Adegan crystal sama untuk semua; di tutorial charge salah melewatkan satu terjangan. | Diuji otomatis dengan charge benar semua, salah satu, dan salah dua. | ✅ |
| Perangkat | Risiko: kilatan menyilaukan di Smartboard, adegan lebih panjang. | Dari 1,6 menjadi sekitar 6 detik. Paling banyak dua kilatan dalam satu detik. Tanpa gulir di 360×670, 800×360, 1366×768. Belum di perangkat asli. | ⚠️ |

**Pelajaran:** perubahan yang menghapus sesuatu yang sudah disetujui harus ditulis sebagai pilihan tersendiri di kartu persetujuan, bukan hanya di dokumen.

### 2026-12-24 · Bar nyawa di atas sprite, bar boss penuh, satu angka damage

Catatan j setelah playthrough penuh: angka damage cukup satu tanpa simbol operasi, hijau untuk pemulihan, tanpa damage kombo terpisah, HP di atas sprite bersama kombo, HP boss dari ujung kiri ke ujung kanan.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral, soal tidak berubah. | Soal tidak disentuh. Di Level 1 tulisan kombo sempat menutupi koordinat celah, lalu koordinat digambar di atas bar. | ✅ |
| Beban kognitif | Turun: "−50 +4" tidak lagi muncul di tengah soal bilangan negatif. | Tanda + dan − kini hanya ada di soal dan aturan kombo. Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Sama. | Soal dan waktu tidak berubah. | ✅ |
| Motivasi | Naik: tiap pukulan ke boss terlihat di bar yang panjang. | Belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah lebih melihat pemulihan; kuat kehilangan rincian bonus kombo. | Belum diamati. | ⏳ |
| Perangkat | Rawan di ponsel 360 px. | Playwright: semua pertarungan selesai tanpa galat dan tanpa panel terpotong di 360×670, 800×360, 820×1080, 1366×768. Di 1366 bar terlalu tipis, lalu dibuat ikut membesar. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Perbandingan letak (permintaan j, 2026-12-24):** bar di bawah kaki membuat area lintasan bersih, tetapi menutup angka sumbu x tepat di posisi tokoh, padahal akar dibaca di sana. j memilih tetap di atas sprite. Bar Griffin yang terlalu jauh dari badan saat terbang didekatkan.

**Cara mengukur berikutnya:** tanyakan "nyawamu berapa, kombomu berapa?" tanpa menunjuk layar, dan lihat apakah siswa memakai ULTIMATE saat kombo pertama kali penuh.

### 2026-12-24 · Level 1: pohon tetap, jebakan gantung, dan kotak sentuh yang sesuai gambar

Catatan j setelah satu playthrough: pohon tiba-tiba muncul, dan pendekar terpental sebelum menyentuhnya. Penyebab: pohon hanya digambar selama soal dan letaknya mengikuti celah; benturan dihitung dari ketinggian saja. Sekarang pohon besar bagian dari latar, dan batas atas lompatan = kayu berduri dengan jaring yang digantung goblin.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (nilai a) | Menguat: akibat a terlalu besar terlihat di tempat sentuhan. | Semua pola × semua tempat berdiri (1.080 soal): jawaban benar tidak pernah menyentuh jebakan, dan semua pengecoh terlalu tinggi menyentuh jebakan atau tajuk. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Turun sedikit: latar tidak berganti. | Pohon ada sejak pertarungan dibuka; hanya jebakan yang bergerak. Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Tidak berubah. | Jebakan diam selama hitung cepat dan tidak menutupi tebasan. | ✅ |
| Motivasi | Naik: benturan terasa adil. | Belum diamati pada siswa. | ⏳ |
| Perangkat | Risiko jaring atau pohon menutupi grid dan label. | Tangkapan layar 360×670, 800×360, 1180×740, 1366×768: label titik dan angka lantai terbaca. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Tambahan permintaan j:** Goblin Trapper di pos jaga pohon besar memutar kerekan untuk mengangkat, menggeser, dan memasang jebakan tiap soal berganti. Prediksi: siswa melihat bahwa celahnya berubah, tanpa menambah waktu tunggu. Hasil uji otomatis: pemasangan pertama 0,4 detik dan perpindahan terpanjang yang terukur 1,1 detik, dimulai saat musuh berpindah dan selesai setelah soal tampil, jadi panel soal tidak tertunda ✅. Pertanyaan untuk kelas: apakah siswa mengira Goblin Trapper bisa diserang ⏳.

**Latar baru (hutan jauh, kampung goblin, tanah):** prediksi: suasana lebih hidup tanpa mengurangi keterbacaan. Kontras latar terhadap warna garis di area grid (median): lintasan benar 5,3, angka 6,8, tetapi lintasan salah hanya 2,5, jadi semua lintasan diberi tepi gelap ⚠️. Prop diletakkan di antara angka bulat dan diredupkan. Belum dicek di vivo Y21 dan Smartboard asli ⏳.

**Tajuk, jebakan berduri, obor, dan gambar Goblin Trapper:** prediksi: batas tinggi lompatan lebih mudah dikenali tanpa mengubah aturan sentuhnya. Hasil uji otomatis: 1.080 pola soal, tidak ada jawaban benar yang menyentuh jebakan ✅; pertarungan petarung, shaman, kombo, dan archer selesai tanpa galat ✅. Trapper tertawa 0,9 detik saat jebakan kena dan kaget saat goblin tumbang. Risiko: siswa yang sering salah merasa diejek ⏳ (tanyakan setelah playthrough; bila ya, hapus frame tertawa di `frameTrapper`).

**Batas:** di mode ketik, jawaban yang hanya sedikit terlalu tinggi (selisih sekitar 0,15 satuan) dihentikan tepat di celah walau kepala belum benar-benar menyentuh duri.

### 2026-12-24 · Nama crystal menggantikan rune, pop up lobby dihapus

Catatan playthrough j: pop up Direction Stone (desain lama) muncul setelah Level 1. Rune lama dan crystal baru adalah dua hadiah untuk level yang sama, dengan nama dan warna berbeda. Sekarang hanya ada Curve Crystal (a), Root Crystal (akar), dan Vertex Crystal (puncak); "Stone" hanya untuk Origin Stone.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Nama crystal mengingatkan materi levelnya. | Kalimat materi tampil saat crystal didapat di Level 1 (cerita), 2, dan 3, dan tetap ada di koleksi lobby. Pemahaman siswa belum diukur. | ⏳ |
| Beban kognitif | Turun: satu koleksi, bukan dua. | Lima rune hilang dari lobby dan ejaan disamakan menjadi "crystal". Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Tidak berubah. | Soal, waktu, dan damage tidak diubah. | ✅ |
| Motivasi | Naik sedikit: hadiah diumumkan saat didapat. | Level 2 dan 3 bertambah satu dialog. Belum diamati. | ⏳ |
| Perangkat | Koleksi bisa terlalu tinggi di ponsel rebah. | Terbukti di 800×360 (tinggi 516 px), lalu dibuat dua kolom (316 px). Muat di 360×670, 800×360, dan 1920×1080. vivo Y21 dan Smartboard asli belum diuji. | ⚠️ |

**Cara mengukur berikutnya:** setelah Level 1, tanya siswa apa yang diatur oleh Curve Crystal.
**Pelajaran untuk kerangka:** saat hadiah atau istilah baru masuk, cari hadiah lama untuk level yang sama dan hapus di perubahan yang sama.

### 2026-12-24 · Mini game Dive Puzzle (bermain sebagai musuh, a > 0)

Permintaan j: belajar a > 0 sangat terbatas, jadi buat puzzle yang dimainkan sebagai musuh yang menyambar dari atas. Hitungan awal: jawaban dengan a > 0 ada 0 dari 31 pola di Level 1, 1 dari 20 di Level 2, dan 0 dari 6 serangan di Parabola Puzzle.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (tanda a, titik minimum, sumbu simetri) | Menguatkan: siswa menulis sendiri tanda a, h, dan k. | Tiap puzzle punya tepat satu jawaban, dan puzzle 3 terbukti tidak bisa selesai dengan a > 0 saja (`uji-soal.js`). Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Naik: empat isian. Di puzzle 1 titik terendahnya salah satu sasaran. | Belum diamati pada siswa. | ⏳ |
| Hitung cepat | Tidak ada. | Sesuai rancangan. | ✅ |
| Motivasi | Naik karena bermain sebagai musuh. | Belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah bisa buntu mencari a; kuat mencari titik terendah yang tidak ditandai. | Tiga petunjuk per sambaran; umpan balik menyebut akibat persamaan, termasuk salah tanda. Belum diamati pada siswa. | ⏳ |
| Perangkat | Tanpa gulir di vivo Y21 dan Smartboard; risiko rumus terlalu sempit. | Playwright di 11 ukuran layar: rumus muat walau semua isian dua angka dan a pecahan. Panel sempat terpotong di 5 ukuran, lalu susunannya dirapikan. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Cara mengukur berikutnya:** jumlah percobaan sampai tanda a di sambaran kedua puzzle 3 benar, dan apakah siswa lebih jarang salah tanda di Dive Strike (Level 3) sesudahnya.

### 2026-12-24 · Level lama tidak lagi ditampilkan, Level 2 = Werewolf King

**Perubahan:** permintaan j: lobby baru saja, tanpa Level 1, 2, dan 3 yang lama. Masuk Level 2 membuka Werewolf King dan kemenangannya menyelesaikan Level 2. Tombol versi lama, tombol Senjata, dan Pratinjau musuh dihapus dari lobby karena hanya berlaku untuk `serangan-goblin/`. Berkas lamanya tetap ada.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Pemahaman | Level 2 langsung berlatih bentuk akar, tetapi tanpa musuh pemanasan. | Belum diamati pada siswa. | ⏳ |
| Beban kognitif | Turun: satu tombol masuk per level. | Playwright di 360×670 dan 1366×768: tiap kartu level punya tepat satu tautan, dan tidak ada tautan ke `serangan-goblin/` di lobby. | ✅ |
| QTE | Tidak berubah di dalam pertarungan. | Hanya penyimpanan kemajuan yang ditambah. | ✅ |
| Motivasi | Naik: menang melawan raja memberi rune Level 2. | Rune hanya diberikan bila pertarungan dimulai dari awal di cerita; Replay tidak mengubahnya. Belum diamati pada siswa. | ⏳ |
| Siswa lemah vs kuat | Risiko: siswa lemah tertahan di fase crossbow. Titik simpan dan tingkat Mudah menolong. | Belum diamati pada siswa. | ⏳ |
| Perangkat | Tidak berubah. | 9 ukuran layar tanpa gulir; menu ponsel kini dua tombol, jadi lebih lebar. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Cara mengukur berikutnya:** jumlah tumbang per fase dan berapa siswa yang menyelesaikan Level 2 dalam satu pertemuan. Kemajuan Level 2 dari Sarang Kobold tetap dihitung selesai.

### 2026-12-24 · Mini game Parabola Puzzle (katana, 1–3 serangan)

Permintaan j: mini game puzzle berisi 1 sampai 3 serangan yang mengenai target saja; versi pertama katana dulu. Siswa mengisi titik mendarat dan a, tanpa musuh, nyawa, hitung cepat, atau waktu.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (sumbu simetri, akar, a) | Menguatkan: siswa harus memasangkan sasaran, bukan memilih dari empat pilihan. | Tiap puzzle terbukti punya tepat satu jawaban untuk a berapa pun dan tidak bisa selesai dengan serangan lebih sedikit (`uji-soal.js`). Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Ringan di 1 serangan, berat di 3 serangan. | Persamaan yang sudah dipakai dan pijakan tetap tertulis di layar. Efek ke siswa belum diamati. | ⏳ |
| Hitung cepat | Tidak ada. | Sesuai rancangan. | ✅ |
| Motivasi | Naik karena bebas mencoba; risiko kurang seru tanpa musuh. | Belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah bisa buntu mencari a, jadi ada petunjuk bertahap. | Tiga petunjuk per serangan; susunan yang sudah keliru dikenali dan disarankan batal. Keduanya diuji otomatis. | ⚠️ |
| Perangkat | Muat tanpa gulir di vivo Y21, terbaca di Smartboard. | Panel tidak menggulir di 8 ukuran (360×670 sampai 1920×1080). Awalnya meluap di 820×1080 dan sudah diperbaiki. Belum di perangkat asli. | ⚠️ |

**Risiko yang perlu dipantau:** umpan balik meleset menyebut tinggi lompatan di sasaran, jadi a bisa dikoreksi dengan perbandingan tanpa substitusi. Itu penalaran yang sah, tetapi bintang ketiga hilang agar siswa terdorong menghitung dulu.
**Cara mengukur berikutnya:** catat baris di layar akhir (meleset, dibatalkan, petunjuk, waktu), lalu minta siswa menjelaskan mengapa dua sasaran itu dipasangkan.
**Pelajaran untuk kerangka:** untuk soal dengan isian bebas, periksa keunikan jawaban untuk a berapa pun, bukan dari daftar a yang disiapkan.

### 2026-12-24 · Origin Stone dan Busur Parabola di semua pertarungan baru

Batu titik (0, 0) dipasang di Werewolf King, Co-op, Time Attack, dan Level 3 (Level 1 memakai modul yang sama). Busur Parabola mengikuti di belakang pendekar di setiap pertempuran, dan di Level 1 diberikan Nenek sebelum Goblin Archer.

| Dimensi | Prediksi | Hasil | Status |
| --- | --- | --- | --- |
| Pemahaman konsep | Tanda akar lebih jelas: −3 terlihat sebagai 3 langkah ke kiri dari batu | Hitungan langkah muncul setelah 2 kali salah, hanya ke titik yang sudah terlihat. Efek ke siswa belum diukur | ⏳ |
| Beban kognitif | Turun, asal angka lantai tidak tertutup | Angka 0 di dalam batu dan angka lantai lain terbaca di tangkapan layar 360 px. Gear kusam semula tenggelam di latar hutan, lalu dicerahkan | ✅ |
| Hitung cepat | Waktu dan soal tidak berubah | Soal, waktu, dan damage tidak diubah; gear diam selama soal berwaktu | ✅ |
| Motivasi | Naik sedikit, pembuka sekitar 5 detik | Pembuka 3,4 detik di Werewolf King, sekitar 2 detik di Co-op dan Level 3, tidak diputar saat mengulang. Motivasi belum diukur | ⏳ |
| Siswa lemah dan kuat | Lemah terbantu hitungan langkah, kuat jarang melihatnya | Pemain otomatis yang selalu benar tidak pernah melihatnya. Siswa asli belum diuji | ⏳ |
| Perangkat | Ponsel paling berisiko | Main otomatis 360×670, 360×800, 800×360, 1180×740, 1366×768 (tidak semua pertempuran di semua ukuran): selesai tanpa error dan tanpa gulir. Letak gear diperiksa di setiap frame, tidak pernah di depan pendekar di luar saat berbalik. vivo Y21 dan Smartboard asli belum | ⚠️ |

**Risiko yang perlu dipantau:** hitungan langkah membuat siswa menghitung dari 0 tanpa membaca angka; pembuka terasa lama bila pertarungan sering dimulai dari awal; batu yang hilang di Mirror Volley membingungkan.
**Cara mengukur berikutnya:** bandingkan salah jenis "tanda akar" sebelum dan sesudah hitungan langkah muncul; tanya siswa "di mana x = −3?" tanpa melihat lantai.
**Pelajaran untuk kerangka:** patokan baru di layar diperiksa seperti petunjuk: batu di (0, 0) bisa membocorkan jawaban soal yang sengaja menyembunyikan angka lantai.

### 2026-12-24 · Penggabungan PR #62–#66 (Werewolf King, Co-op, Level 1, lobby, Level 3)

**Perubahan:** lima PR digabung berurutan: #62, #64, #65, #63, #66. Konflik hanya di README dan berkas ini; kode permainan sama persis dengan yang ada di tiap PR.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Pengalaman siswa | Tidak berubah di dalam pertarungan; tombol Masuk Level 1 dan Level 3 kini membuka versi baru. | Playwright di 360×670 dan 1366×768: semua kartu level, 9 musuh Replay, dan 3 mode Mini Games terbuka dari lobby tanpa galat. | ✅ |
| Siswa lemah vs kuat | Risiko: loncatan gaya antar level, karena Level 2 di cerita masih versi Kobold. | Belum diamati pada siswa. | ⏳ |
| Perangkat | Tidak berubah. | Halaman baru tidak bergulir di kedua ukuran. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Cara mengukur berikutnya:** amati apakah siswa bingung saat pindah dari Level 1 baru ke Level 2 lama.

### 2026-12-24 · Level 3 baru: Mountain Hawk, Griffin, Mountain Wyvern

Permintaan j: PR untuk semua perubahan yang disetujui. Halaman baru `duel-gunung/`; Level 3 lama tidak diubah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (bentuk puncak) | Menguat: Hawk membaca puncak, Griffin menghitung a, Wyvern menghitung ulang a. | Semua giliran serang memakai titik puncak musuh. `uji-soal.js`: 960 tempat dan 9.804 soal, semuanya melewati titik awal dan punya minimal satu senjata yang bisa dipakai. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Naik: pijakan bertingkat dan pilihan senjata. | Senjata yang tidak bisa dipakai diberi alasan. Crossbow tetap dua langkah (penanda, lalu persamaan). | ⏳ |
| QTE | Lebih sedikit daripada Werewolf King. | Hawk ±2 soal per pertarungan, Griffin 0–2, Wyvern 0. Bilangan negatif kini dilatih lewat (x₁ − p)² dan y₁ − q. | ✅ |
| Siswa lemah | Bisa tertahan saat mengisi a; bantuan setelah 2 kali salah. | Pemain otomatis yang 70% salah selalu tamat, tumbang 0–7 kali. Yang selalu salah tumbang berulang kali; setelah 3 kali tumbang, uji dilanjutkan dengan jawaban benar. | ⚠️ |
| Siswa kuat | Memilih senjata sesuai medan. | Dari semua giliran yang mungkin, hanya ±13% membebaskan pilihan; sisanya ditentukan medan. Pilihan bebas lebih jarang daripada yang diharapkan. | ⚠️ |
| Perangkat | Muat tanpa menggulir. | Isian a semula kelebihan 84 px di 360×670 dan 61 px di 800×360; dirapatkan sampai muat. Diuji juga di 360×800, 820×1080, 1024×680, 1180×740, 1366×768, 1920×1080 di browser, belum di perangkat asli. | ⚠️ |

**Cara mengukur berikutnya:** catat jawaban tepat pertama per jenis soal (memilih, mengisi a, titik jatuh batu) dan senjata yang dipilih saat keduanya bisa dipakai (layar akhir menampilkan jumlahnya).
**Pelajaran untuk kerangka:** (1) buat soal dari medan lewat kode lalu telusuri semua tempat yang bisa dicapai, supaya tidak ada tempat tanpa soal. (2) Pengecoh yang tidak melewati titik awal tidak bisa dijalankan sebagai lompatan; jelaskan lewat nilai y di titik awal.

### 2026-12-24 · Lobby peta level + menu Mini Games

Permintaan j: lobby modular dengan rumah Nenek Parabela dan empat level yang tersambung jalan, serta satu menu Mini Games untuk semua fitur selain cerita.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Efek langsung kecil: ide kunci tampil di kartu level sebelum masuk, dan bila Nenek diketuk. | Tampil di kartu keempat level. Apakah siswa membacanya belum diamati. | ⏳ |
| Beban kognitif | Turun: empat tempat dan satu jalan, bukan tujuh kartu. Perlu satu ketukan tambahan. | Ponsel: 2 ketukan sampai masuk level (dulu 1). Layar lebar: level berikutnya sudah terbuka di kartu samping, jadi tetap 1. | ⚠️ |
| QTE | Tidak berubah. | Kode pertarungan tidak disentuh. | ✅ |
| Motivasi | Naik: jalan menunjukkan tujuan berikutnya. | Cincin emas menandai level berikutnya, kristal menandai yang selesai. Belum diamati pada siswa. | ⏳ |
| Siswa lemah vs kuat | Lemah bisa mengulang satu musuh, kuat bisa langsung ke boss. | Replay: 4 ketukan dari lobby ke pertarungan. Semua musuh Level 1, Werewolf King, Co-op, dan Time Attack terbuka dari menu; Level 3 menyusul. Apakah siswa memakainya belum diamati. | ⚠️ |
| Perangkat | Risiko: nama level kecil di ponsel, animasi berat. | 9 ukuran layar tanpa gulir. Papan nama terkecil 97×26 px, bidang sentuhnya 44 px. Gambar ulang ≤1,3 ms (p95, CPU 6× lambat, tanpa GPU). Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Risiko yang perlu dipantau:** siswa terus bermain Mini Games dan tidak maju di cerita; siswa tidak tahu bahwa level bisa diketuk.
**Cara mengukur berikutnya:** amati apakah siswa menemukan level pertama tanpa diarahkan, dan mode apa yang dibuka pertama kali.
**Pelajaran untuk kerangka:** uji juga dengan membuka berkas langsung (file://). Membaca piksel gambar ditolak browser di sana, dan peta sempat tidak bisa diketuk sebelum diberi cadangan.

### 2026-12-24 · Level 1: gerak beralasan, latihan Nenek, Goblin Archer, crystal + tutorial kombo

Rancangan disetujui j. Pendekar hanya berpindah karena menyerang, menghindar, atau terhempas; soal bervariasi tiap permainan; Nenek melatih dulu dengan boneka jerami dan bantuannya dilepas perlahan; crystal didapat di akhir shaman.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (akar) | Menguat: akar selalu terbaca di lantai, a dilatih setelah akar. | Urutan soal: akar (latihan, archer), a dari titik (petarung, shaman melee), akar dan a dari grafik (sihir, murka). 2.000 soal per uji diperiksa: tepat satu jawaban benar, akar selalu bulat dan sama dengan tempat berdiri. Pemahaman siswa belum diamati. | ⚠️ |
| Beban kognitif | Turun: angka lantai tidak berganti di tengah pertarungan. | Origin Stone tetap di x = 0 selama satu pertarungan dan tidak ada langkah berjalan di antara giliran. | ⚠️ |
| Hitung cepat | Tetap 4 per giliran (3 tebasan + 1 hindar). | Paling banyak 4. Giliran pertama petarung dan fase bola hanya 3, karena pendekar didorong tanpa soal. Main sempurna: petarung 3 persamaan + 9 hitungan, shaman 6 + 16. | ⚠️ |
| Siswa lemah | Lebih ringan: salah hitung −1 kombo, bantuan muncul setelah 2 kali salah. | Pemain otomatis yang separuh jawabannya salah selesai dengan 0–2 kali tumbang di petarung dan 1–3 di shaman. Tiap fase shaman punya titik simpan, dan soal pasti selesai setelah 3 pilihan dicoret. Angka tumbangnya masih tinggi. | ⚠️ |
| Siswa kuat | Latihan dan tutorial bisa dilewati, soal berganti. | Tombol Lewati tampil dari awal; persamaan yang sudah muncul dihindari. | ✅ |
| Motivasi | Naik, tetapi risiko awal terasa panjang. | Jam permainan tanpa waktu berpikir: latihan 81–121 detik, seluruh cerita sekitar 3,5 menit. Lama sebenarnya di kelas belum diketahui. | ⏳ |
| Perangkat | Risiko panel ponsel terlalu penuh. | Terbukti: di 360×670 dan 800×360 panel sempat terpotong. Pilihan dibuat 2 × 2 dan keterangan disembunyikan. Setelah itu lolos di 360×670, 360×800, 800×360, 1180×740. Belum di vivo Y21 dan Smartboard asli. | ✅ |

**Angka sementara (belum diputuskan):** bonus damage kombo +2 dan +4, balasan 8 dan 10, panah 5, paling sedikit dua bola di fase murka.
**Risiko yang perlu dipantau:** latihan terasa panjang; siswa menebak sampai tiga pilihan dicoret; jumlah tumbang siswa lemah di shaman.
**Cara mengukur berikutnya:** catat lama latihan, berapa siswa menekan Lewati, berapa kali "Tanya Nenek", dan jumlah tumbang per fase.
**Pelajaran untuk kerangka:** bonus damage bisa menghabiskan satu fase dalam satu giliran, sehingga soal fase itu hampir tidak terlihat. Tetapkan jumlah soal minimal per fase, bukan hanya nyawanya.

### 2026-12-24 · Werewolf King bersama: Co-op dan Time Attack

Dua halaman baru untuk review di `multiplayer-werewolf/`. Co-op untuk 2 sampai 4 pemain, Time Attack untuk 1 sampai 4 pemain, satu perangkat. Aturan lomba yang disetujui j: jam berhenti saat memilih persamaan (60 detik), salah menambah 30 detik, ada babak perbaikan di akhir.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (akar) | Menguat: siswa menyusun faktor dari akar (Time Attack) dan mencari titik tengah dua akar (Co-op). | Time Attack: 2 faktor dari 6, jadi tebakan acak benar 1 dari 15. Co-op: angka sumbu di dekat raja ditutup sejak ia melompat. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Time Attack hampir sama dengan solo. Co-op naik sedikit karena beberapa lintasan tampil sekaligus. | Tiap lintasan berwarna sama dengan panel pemainnya. Dengan 4 pemain, titik mendarat saling menutupi, jadi di arena hanya titik awal yang ditandai. | ⚠️ |
| QTE | Porsinya besar di Time Attack (11 dari 16 soal). | Sesuai: 11 hitung cepat dan 5 persamaan di semua permainan uji. | ✅ |
| Siswa lemah vs kuat | Lemah terbantu babak perbaikan dan teman. Kuat hampir selalu menang lomba. | Tim uji dengan 65% jawaban salah menyelesaikan semua fase. Tim yang selalu salah tidak pernah menyelesaikan fase crossbow. Layar akhir lomba menampilkan peningkatan terbesar, bukan hanya yang tercepat. | ⚠️ |
| Motivasi | Naik karena bermain bersama. | Belum diamati. | ⏳ |
| Perangkat | Papan pintar nyaman, ponsel sempit dan harus direbahkan. | Panel sempat meluber di 1366×768 dan ponsel, sudah diperbaiki. Dua sentuhan bersamaan di layar 800×360 diterima. 4 arena sekaligus sekitar 55 fps di komputer uji. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Risiko yang perlu dipantau:** siswa kuat mengerjakan bagian temannya, tim yang semuanya lemah bermain terlalu lama di fase crossbow, dan siswa lemah tetap menebak saat lomba.
**Cara mengukur berikutnya:** bandingkan jumlah persamaan tepat di layar akhir antar permainan, dan catat berapa pergantian di langkah Cocokkan yang menjadi benar.
**Pelajaran untuk kerangka:** bila beberapa siswa mengerjakan soal di satu layar, periksa apakah gambar milik satu pemain membocorkan jawaban pemain lain.

### 2026-12-24 · Preview Werewolf King: kombo dan ULTIMATE

Rancangan disetujui j: persamaan benar +2, salah −2, hitung cepat benar +1, salah −1, maks 8. ULTIMATE hanya di Crescent Claw, damage 50 sampai 100. Nyawa raja 300 → 350 (fase cakar 150 → 200).

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (akar, sumbu simetri) | Menguatkan: charge memakai akar dari persamaan yang dipilih sendiri, dan sumbu simetri akhirnya ditanyakan. | Tiap ULTIMATE berisi 3 soal dari kedua akar. Lintasan digambar setelah charge dan pola yang membocorkan sumbu tidak dipakai. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Naik sedikit: satu meteran baru dan satu tombol baru. | Satu baris di panel. Tombol hanya muncul saat kombo penuh. | ⚠️ |
| QTE | Tetap seimbang; charge menggantikan sebagian hitung cepat acak. | Main sempurna 22 hitung cepat, 3 di antaranya charge, untuk 8 persamaan (sebelumnya 19). | ⚠️ |
| Motivasi | Naik: jawaban benar beruntun terasa menuju sesuatu. | ULTIMATE sempat muncul di 71 dari 76 permainan otomatis; 5 permainan dengan banyak jawaban salah selesai tanpa ULTIMATE. Rasa "seru" belum diamati. | ⏳ |
| Siswa lemah vs kuat | Kuat selesai lebih cepat; lemah tetap bisa mencapai ULTIMATE dan tidak kehilangan semuanya saat gagal. | ULTIMATE dengan persamaan salah menyisakan kombo 4, charge salah hanya mengurangi damage, tumbang mulai lagi dengan kombo 4. Dalam simulasi, siswa lemah bisa butuh sekitar 28 serangan di fase crossbow. | ⚠️ |
| Perangkat | Risiko panel terlalu tinggi di ponsel. | Terjadi: panel bergulir 8 piksel di 360×670. Nyawa dan kombo dirapatkan, lalu tidak ada gulir di 8 ukuran layar. Belum di vivo Y21 dan Smartboard asli. | ✅ |

**Risiko yang perlu dipantau:** siswa lemah tertahan lama di fase crossbow, dan siswa menekan ULTIMATE sebelum memeriksa persamaannya.
**Cara mengukur berikutnya:** catat berapa ULTIMATE yang gagal karena persamaan salah, dan soal charge mana yang paling sering salah.
**Pelajaran untuk kerangka:** soal turunan dari gambar perlu diperiksa apakah jawabannya sudah terlihat di layar. Di sini sumbu simetri bisa terbaca dari titik emas atau lintasan yang sudah tergambar.

### 2026-12-24 · Modul gear Busur parabola + Weapon Swap (belum dipasang di level)

Permintaan j: gear legendaris yang melayang, menyimpan crystal dan senjata, serta ganti senjata katana ↔ crossbow. Modul bersama ini baru dipakai di halaman coba, jadi pengalaman siswa di level belum berubah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (akar, puncak) | Menguatkan sedikit: crystal di dua ujung dan di puncak busur mengingatkan pada dua akar dan titik puncak. | Letak crystal selalu sama, juga saat pendekar menghadap kiri. Efek ke siswa belum diamati. | ⏳ |
| Beban kognitif | Risiko: gear yang bergerak mengalihkan perhatian atau menutupi angka. | Pada uji tempel di Duel Pertama 360 px, gear menutupi angka 1 di sumbu y saat pendekar di x = 1. Aturan pemasangan: gear digambar sebelum grid. | ⚠️ |
| QTE | Tidak berubah bila gear diam dan senjata tidak ditukar saat soal berwaktu. | Disediakan `tenang: true`; pemasangan tiap level harus memakainya. | ⏳ |
| Motivasi | Naik: gear kusam menyala dan terisi satu per satu. | Belum diamati pada siswa. | ⏳ |
| Siswa lemah vs kuat | Risiko: siswa lemah tidak sadar jenis soal ikut berganti bersama senjata. | Belum bisa diukur sebelum dipasang. | ⏳ |
| Perangkat | Tidak memberatkan ponsel. | ±0,02 ms per gambar di browser uji; 4 berkas sprite, total ±39 KB. Diuji di 360×640, 800×360, 1366×768, belum di perangkat asli. | ⚠️ |

**Cara mengukur berikutnya:** bandingkan kesalahan pada soal pertama setelah ganti senjata dengan soal berikutnya.
**Pelajaran untuk kerangka:** hiasan yang mengikuti pemain perlu dicek di dekat sumbu y, bukan hanya di tengah arena.

### 2026-12-23 · Preview Werewolf King: soal mengikuti pendekar, perpindahan karena akibat

Permintaan j setelah mencoba: pendekar sering berjalan tanpa alasan ke titik awal soal. Sekarang pendekar hanya berpindah karena terhempas shockwave (tanpa damage), menghindar, atau menyerang, dan soal dipasang di tempat ia berdiri.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (akar) | Menguatkan: akar dibaca dari posisi saat itu, persamaan lebih bervariasi. | Pola lintasan tetap, akar berubah tiap permainan dan selalu bulat; persamaan yang sudah muncul dihindari. | ⚠️ |
| Beban kognitif | Turun sedikit: tidak ada perpindahan tanpa arti. | Jalan di dalam pertarungan 11 → 0 dalam satu permainan sempurna otomatis. Efek ke siswa belum diamati. | ⏳ |
| QTE | Tidak berubah. | Tetap 19 soal untuk permainan sempurna. | ✅ |
| Motivasi | Naik: serangan raja terasa lebih berat. | Belum diamati pada siswa. | ⏳ |
| Siswa lemah vs kuat | Lemah tidak dirugikan; kuat tidak bisa menghafal soal. | Shockwave tidak mengurangi nyawa. Persamaan berbeda di tiap permainan. | ✅ |
| Perangkat | Risiko soal yang digeser keluar layar. | Terjadi di ponsel tegak: badan raja terpotong. Pola jarak 8 di Crescent Claw diganti jarak 7, dan kamera Savage Lunge digeser. Diuji di 8 ukuran layar, belum di perangkat asli. | ✅ |

**Risiko yang perlu dipantau:** siswa kehilangan jejak posisi karena arena lebih sering bergeser.
**Cara mengukur berikutnya:** tanyakan ke siswa "di x berapa kamu berdiri?" sebelum memilih persamaan.
**Pelajaran untuk kerangka:** soal yang dibuat dari posisi pemain perlu diuji untuk semua posisi yang mungkin. Satu dari belasan permainan otomatis berhenti karena tepi arena tidak punya soal, lalu diperiksa untuk semua posisi.

### 2026-12-23 · Preview pertarungan Werewolf King (WIP, calon boss Level 2)

Permintaan j: preview pertarungan penuh dengan semua aset dan rancangan yang disetujui, transisi antarfase mulus. Fase crossbow → fase cakar → Crimson Frenzy → pemurnian. Jawaban salah tidak diulang, selalu lanjut ke serangan berikutnya.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (akar) | Menguatkan: akar dibaca dari lantai, titik ketiga membuat nilai a ikut dihitung. | Main sempurna = 8 persamaan: 3 lintasan bola dan 1 lompatan raja (akar), 1 lompatan dan 1 soal akhir (a dari titik), 2 pemurnian. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Naik di fase crossbow (penanda, kristal, persamaan). Diimbangi pilihan tanpa batas waktu. | Persamaan dan penjelasan tanpa batas waktu; hitung cepat tidak pernah bersamaan dengan persamaan. | ⚠️ |
| QTE | Banyak: 4 soal per serangan crossbow. | 19 soal untuk main sempurna (12 di fase crossbow), 87 untuk siswa yang ±75% persamaannya salah. Risiko menenggelamkan soal akar terbukti pada siswa lemah. | ⚠️ |
| Motivasi | Naik: bola tertangkis kembali ke raja, pendekar selalu melompat sesuai pilihannya. | Akibat rendah/tinggi/pendek terlihat berbeda di layar. Rasa "seru" belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah bisa lelah, jadi ada titik simpan tiap fase. Kuat mendapat variasi akar negatif. | Tumbang di tiap fase diuji, mulai lagi dari fase itu. Setelah 2× salah jenis yang sama satu pengecoh hilang. Fase crossbow hanya selesai lewat persamaan benar, jadi siswa yang terus salah tertahan di sana; di fase cakar ia tetap maju lewat QTE serang. | ⚠️ |
| Perangkat | Raja besar, keterbacaan di ponsel perlu dicek. | Diuji otomatis di 360×670, 390×844, 800×360, 820×1080, 1024×680, 1180×740, 1366×768, 1920×1080: panel tidak menggulir, tanpa error. Belum di vivo Y21 dan Smartboard asli. | ⚠️ |

**Risiko yang perlu dipantau:** jumlah hitung cepat di fase crossbow bagi siswa lemah; siswa memilih dari tanda a saja; pertarungan penuh terlalu panjang untuk satu sesi.
**Cara mengukur berikutnya:** di kelas, catat angka di layar akhir (persamaan tepat/keliru, hitung cepat benar), jumlah tumbang per fase, dan lama bermain.
**Pelajaran untuk kerangka:** saat jawaban salah tidak diulang, cek tiap fase masih punya jalan maju bagi siswa yang selalu salah.

### 2026-12-19 · Duel Pertama: HP Goblin Petarung 120 → 150

Permintaan j: tambah 30 HP maksimal goblin petarung.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci / QTE | Tidak berubah; duel ±1 giliran lebih panjang bagi siswa yang tidak sempurna. | Main sempurna tetap 3 giliran (50 + 50 + ULTIMATE 60). | ✅ |
| Siswa lemah | Risiko lelah dan peluang kalah sedikit naik (HP pendekar tetap 100). | Selalu salah 3× per serangan: pendekar kalah di giliran 5, sama seperti sebelumnya. | ⏳ |

**Cara mengukur berikutnya:** jumlah giliran per duel di kelas.

### 2026-12-19 · Duel Pertama: ULTIMATE dari panel pilih persamaan (tanpa lompat)

Permintaan j: ultimate tidak perlu melompat; opsi ULTIMATE muncul saat memilih persamaan, pendekar menerjang dari posisi awal; di fase bola arwah bolanya gagal diluncurkan/pecah. Keputusan j (kartu): ULTIMATE dengan persamaan salah → kombo turun jadi 4. Tombol ULTIMATE setelah lompatan benar dihapus. Fase melee: meteor mengikuti persamaan pilihan siswa (lengkung emas + rumus di atas puncak). Fase bola arwah: bola pecah di portal, meteor memakai lengkung bawaan karena titik mendarat lintasan bola bukan kaki shaman (asumsi Claude).

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (a) | Terjaga: memilih persamaan tetap syarat; meteor yang mengikuti rumus siswa menambah satu momen melihat parabola utuh. | Meteor melee digambar dari titik pijak ke kaki musuh dengan rumus pilihan (pecahan bertingkat), diuji di serangan dari batu ke batu. | ✅ |
| Beban kognitif | Naik sedikit: dua tombol sekaligus. | Tombol ULTIMATE baru muncul saat kombo 8, aktif setelah persamaan dipilih; tombol ganti mode jadi ikon saat itu. | ✅ |
| QTE / hitung cepat | Satu giliran tanpa QTE tebas 4 soal (charge tetap 3 soal). | Sesuai rancangan. | ✅ |
| Motivasi | Naik: ultimate jadi jalan pintas yang didapat. | GIF dari game. Belum diamati di kelas. | ⏳ |
| Siswa lemah vs kuat | Risiko menekan ULTIMATE tanpa yakin; hukuman −25 + kombo 4. | Uji salah di fase sihir: kombo 8 → 4, tangkisan salah −25, lalu kombo terkumpul lagi dan ULTIMATE berikutnya berhasil. | ✅ |
| Perangkat | Terjang 4–8 satuan harus tetap terbaca; tiga tombol harus muat. | Panel tanpa gulir di 360×800, 800×360, 1180×740. Belum di perangkat asli. | ⏳ |

**Risiko yang perlu dipantau:** siswa memakai ULTIMATE sebagai tebakan; frame dash/meteor native lebih kasar.
**Cara mengukur berikutnya:** catat persentase ULTIMATE yang ditekan dengan persamaan salah dibanding lompatan biasa.
**Pelajaran untuk kerangka:** hadiah yang memotong alur (ultimate) tetap harus melewati gerbang konsep (pilih persamaan), dan animasinya sebaiknya memakai jawaban siswa sendiri hanya bila geometrinya cocok (meteor melee ya, bola arwah tidak).

### 2026-12-19 · Duel Pertama: terpental 2 satuan, dash tebas pembuka QTE, latar bergeser antar serangan

Permintaan j: pendekar tidak boleh berbalik setelah mendarat (musuh terpental 2 grid), QTE dibuka dengan dash attack untuk menutup jarak, dan latar bergeser supaya perpindahan antar serangan/fase bersambung sesuai saran (melee dash mundur, sihir teleport, murka raungan mendorong pendekar, posisi baru ditandai lingkaran rune). Layar hitam antar serangan dihapus (kecuali ulang serangan yang sama setelah salah). Sprite dash = frame dash ultimate yang sudah ada (native), asumsi Claude.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (a) | Sedikit menguat: jarak ke musuh terlihat berubah, jadi lintasan berubah. Risiko: angka grid berganti setelah bergeser. | Grid memudar selama geser lalu muncul dengan titik pijak di angka soal. Pengaruh ke siswa belum diamati. | ⏳ |
| Beban kognitif | Turun (tanpa potongan), +±1 d animasi per giliran. | Geser 0,5–1,2 d; transisi fase sihir = teleport keluar → geser → teleport masuk; lintasan/bola baru baru tampil setelah musuh tiba. | ✅ |
| QTE / hitung cepat | Tetap 4 soal; dash hanya mengganti animasi soal 1. | Uji main penuh (goblin, shaman 3 fase, ULTIMATE) tanpa error; pendekar tidak pernah menghadap ke belakang saat QTE tebas biasa (hanya saat terjang ULTIMATE, memang begitu). | ✅ |
| Motivasi | Naik: duel terasa bersambung. | GIF dari game. Rasa "seru" belum diamati. | ⏳ |
| Siswa lemah vs kuat | Tidak berubah (soal sama). | Kalah di fase melee masih melanjutkan dari titik simpan. | ✅ |
| Perangkat | Latar digambar ulang tiap frame saat geser: risiko patah di vivo Y21/Smartboard. | Latar dipecah jadi lapisan yang sudah diskalakan; saat geser hanya 4 tempelan. Headless (tanpa GPU) CPU 6×: gambar() saat geser ≤1 ms, saat diam 5–7 ms. Belum di perangkat asli. | ⏳ |

**Risiko yang perlu dipantau:** siswa bingung karena angka grid "pindah"; frame dash native tampak lebih kasar dari pendekar rinci.
**Cara mengukur berikutnya:** tanya siswa di mana titik 0 setelah layar bergeser; amati kelancaran geser di vivo Y21 dan Smartboard.
**Pelajaran untuk kerangka:** kamera bergeser mengubah arti angka sumbu; jangkar ulang koordinat harus jelas (grid memudar, titik pijak selalu di angka soal).

### 2026-12-19 · Duel Pertama: boss Goblin Shaman 3 fase + pilihan lawan di awal

Permintaan j: pasang semua sprite combat Goblin Shaman ke game, dan untuk sementara beri pilihan musuh di awal level agar pratinjau mudah. Boss HP 300. Fase melee (300 → 200): lompat ke kaki shaman (tebasan jatuh) lalu QTE, shaman mundur. Fase sihir (≤ 200, titik simpan): tangkis bola arwah, shaman berteleport antar giliran. Fase murka (≤ 80, titik simpan): tancap golok, raung dengan riak (kode), aura, lalu soal tangkis dengan a ekstrem (−1/8, −2, −4/5) dan bola lebih cepat. Opsi A dari saran combat dipakai dalam bentuk sederhana (dua bola sekaligus belum dibuat, asumsi Claude). Layar awal: Goblin Petarung / Shaman · melee / sihir / murka.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (a) | Menguat: fase sihir dan murka meminta siswa membaca lintasan dari grafik ke rumus; murka memakai a ekstrem. | Ketiga fase berjalan di uji main penuh; soal murka menampilkan pecahan 1/8 dan 4/5 dengan benar. Pemahaman siswa belum diamati. | ⏳ |
| Beban kognitif | Melee sama seperti goblin petarung; murka tidak menambah aturan, hanya lebih cepat/sulit. | Sesuai: aturan tangkis sama di sihir dan murka. Adegan murka ±2,7 d, teleport ±1 d per giliran. | ✅ |
| QTE / hitung cepat | Tetap 4 soal setelah jawaban benar, kombo/ULTIMATE ikut bekerja. | ULTIMATE terpakai di fase sihir dan murka tanpa error. | ✅ |
| Motivasi | Naik (boss 3 fase, adegan murka). Risiko: duel lebih panjang. | Main sempurna 62 d (5 giliran); selalu salah 3× per serangan → pendekar kalah di giliran 5 (±25 d), lalu bisa lanjut dari titik simpan. | ⏳ |
| Siswa lemah vs kuat | Lemah terbantu titik simpan 200 dan 80; kuat mendapat a ekstrem. | Tombol "Lawan Goblin Shaman lagi" melanjutkan dari fase terakhir; diuji kalah di ketiga fase. | ✅ |
| Perangkat | Sprite shaman lebih besar; harus muat di ponsel. | Layar pilih lawan dan fase murka tanpa gulir di 360×800, 800×360, 1180×740 (headless). Belum di vivo Y21 / Smartboard asli. | ⏳ |

**Risiko yang perlu dipantau:** layar pilih lawan tampil untuk siswa (hanya untuk pratinjau, perlu dihapus sebelum dipakai di kelas); aura murka dekat titik lepas bola; durasi duel bagi siswa yang sering salah.
**Cara mengukur berikutnya:** catat jenis pilihan salah per fase (tanda a, nilai |a|, posisi puncak) dan lama satu duel per siswa.
**Pelajaran untuk kerangka:** saat boss punya beberapa fase, uji kalah di setiap fase, bukan hanya menang, karena titik simpan per fase adalah jalan keluar siswa lemah.

### 2026-12-19 · Duel Pertama: lompatan berakhir di kaki goblin + tebasan jatuh

**Perubahan:** goblin kini berdiri tepat di titik mendarat (sebelumnya 1,3 satuan di belakangnya). Lompatan memakai sprite baru lompat-tebas (ancang di puncak, tebasan saat jatuh). Lintasan benar = tebasan jatuh −10 dan kombo +1, goblin terdorong 1 satuan, lalu QTE tebas 4 soal seperti biasa. Pilihan salah bisa jatuh di depan goblin (gelombang kedua), menabrak badan goblin (tinggi < 1,15 di x goblin: terpental, −25), atau lewat di atas lalu goblin berbalik menebas (−25). Label titik "titik mendarat" menjadi "kaki goblin". Rancangan GIF dan briefing di thread "Rancang lompatan yang mendarat di musuh".

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan: titik mendarat = akar kedua terlihat sebagai posisi musuh. | Label "kaki goblin (7, 0)" dan lintasan berakhir di sprite goblin; meleset terlihat sebagai jatuh di depan, menabrak, atau lewat di atas. | ✅ mekanik / ⏳ siswa |
| Beban kognitif | Sama untuk musuh di tanah (titiknya sama, hanya diberi makna). | Tidak ada titik atau aturan baru di panel; hanya label dan satu kalimat umpan balik berubah. Musuh terbang belum dipasang (Duel Pertama tidak punya musuh terbang). | ✅ |
| QTE | Tetap 4 soal; tebasan jatuh kecil (−10) agar QTE tetap penting. | 4 soal tetap; satu lompatan benar memberi 10 dari 120 nyawa, QTE penuh 40. | ✅ |
| Motivasi | Naik: lompatan langsung memberi hasil. Risiko: menebak dari posisi goblin. | Ada umpan balik "Tepat! Mendarat di kaki goblin: tebasan jatuh −10" + kombo naik. Risiko menebak belum bisa diukur. | ⏳ siswa |
| Lemah vs kuat | Siswa lemah terbantu karena sasaran konkret. | Tidak berubah per kesulitan. | ⏳ |
| Perangkat | Tidak berubah. | Rekaman 1280×720 lolos; tata letak panel tidak diubah. | ✅ |

**Cara mengukur dengan siswa:** persen lompatan pertama yang kena, dan apakah siswa lemah lebih sering jatuh di depan atau lewat di atas goblin. **Asumsi:** tebasan jatuh menambah kombo +1 (seperti rancangan "KOMBO 1"); bisa dihapus bila membuat ULTIMATE terlalu cepat.

### 2026-12-17 · Duel Pertama (WIP): Level 1 versi kecil dengan aset pendekar pedang + goblin petarung

**Perubahan:** folder baru `duel-pertama/` dan kartu "WIP" di lobby (tidak memberi rune, tidak menyimpan kemajuan). Satu pertarungan: 3 serangan dengan titik Goblin Pemanah (a = −0,25, −2, −0,5), soal pilihan ganda bentuk puncak (pengecoh tanda a, a dibagi jarak, tanda h, a terbalik), gelombang tebasan goblin meluncur di tanah, pendekar melompat (Terjang Lari) mengikuti fungsi **pilihan siswa**; benar = mendarat di depan goblin lalu QTE tebas 4 soal (L1, × sampai 5), salah = kena 25 dan pilihan dicoret. Latar hutan 4 lapis dan gelombang tebasan dari ChatGPT.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Pendekar mendarat tepat di depan goblin, jadi "lebar lengkung = jarak lompatan" lebih terlihat. Risiko: pengecoh tanda a (lembah) tanpa animasi gali. | Lintasan salah tetap dijalankan dan jejak merahnya tertinggal: tanda a terbalik terbang membentuk lembah dengan puncak yang sama (4; 2,25), a terlalu besar berlari di tanah lalu melompat sempit dan jatuh sebelum titik mendarat. Lembah ternyata justru terlihat jelas tanpa animasi gali. Umpan balik menyebut nilai f(x pijak) dan "terlalu lebar/sempit". | ✅ mekanik / ⏳ siswa |
| Beban kognitif | Lebih ringan dari L1 penuh (tanpa petunjuk bertingkat, tanpa ritual). Risiko: siswa lemah kehilangan petunjuk. | Hanya satu baris umpan balik setelah salah; tidak ada petunjuk bertingkat atau kartu ide kunci. Risiko tetap. | ⚠️ |
| QTE | Tetap 4 soal, satu per operasi; tebasan berganti tiap soal. | 4 soal (+ − × :) dengan aturan pengecoh L1; tebas naik, sapu dari kiri, sapu dari kanan, tebas diagonal; salah = goblin menghindar + pembahasan. 9 tebasan benar (−10) mengalahkan goblin, jadi satu giliran dengan beberapa salah tidak menghentikan kemajuan. | ✅ |
| Motivasi | Sprite besar dan ekspresif menarik. Risiko: animasi memperpanjang giliran, target < 60 detik. | Animasi per giliran benar ±10 detik (lompat ±3 d, 4 tebasan ±1,3 d, pindah serangan ±1,2 d); sisanya waktu berpikir. | ✅ animasi / ⏳ siswa |
| Lemah vs kuat | (tidak diprediksi) | Tidak ada tingkat kesulitan; semua siswa mendapat 4 pilihan tanpa pratinjau lintasan (setara Normal). | ⏳ |
| Perangkat | Tanpa gulir di 360×800 dan 1440×790. | Tanpa gulir di 360×800, 800×360, 1180×740, 1280×720, 1440×790. Potret: arena dibuat rasio tetap 1,45 karena dunia dibatasi lebar (awalnya arena tinggi dengan dunia kecil di tengah). | ✅ |

**Tambahan (versi tajam, pilihan j: keduanya rinci):** goblin diganti versi 2× lebih rinci dari lembar asli (wajah, mata, pedang terbaca jelas di ponsel). Prediksi: musuh lebih mudah dibaca sebagai "goblin bersenjata" tanpa mengubah beban soal. Risiko: kepadatan piksel campur sampai pendekar rinci datang. Ukuran piksel pendekar dibulatkan ke genap, jadi di papan karakter sedikit lebih besar (±1,5 satuan). ⏳ siswa.

**Tambahan 2026-12-18 (pendekar rinci terpasang):** semua animasi pendekar (diam, jalan, kena, lompat, 4 tebasan) diganti versi 2× yang digambar ulang ChatGPT dari lembar acuan, dicocokkan per frame ke gerak lama (IoU 0,75–0,88), warna disamakan ke palet diam. Jalan memakai gerak lama (v2 dan v3 dari ChatGPT ditolak). Prediksi: pendekar dan goblin kini sama tajam, jadi tidak ada lagi kesan dua gaya; beban soal dan waktu giliran tidak berubah karena jumlah frame dan durasi tetap. Hasil: main penuh 1180×740 tanpa galat, durasi animasi sama. ✅ mekanik / ⏳ siswa.

**Tambahan 2026-12-18 (a > 0 tidak terbang, permintaan j):** sebelumnya lintasan = maks(tanah, f), jadi pilihan tanda a (lembah) membuat pendekar terbang menyusuri lembah sampai ke goblin. Sekarang a > 0 = kaki tetap di tanah: ancang-ancang, maju selangkah, terkena gelombang; lengkung lembah pilihan siswa digambar sebagai garis putus-putus merah (bayangan) dan tetap terlihat saat memilih ulang. Prediksi: "a > 0 bukan lompatan" lebih tegas, tanpa kesan bahwa lembah bisa dilalui; pilihan salah ±1 detik lebih singkat. Risiko: siswa yang penasaran kehilangan adegan terbang. Hasil: main penuh 1180×740 tanpa galat, pendekar tetap di tanah dan bayangan lembah terbaca. ✅ mekanik / ⏳ siswa (ukur: apakah pengecoh tanda a dipilih lagi di serangan berikutnya).

**Tambahan 2026-12-18 (label koordinat, permintaan j):** sebelumnya label titik di bawah y = 3 (termasuk puncak) melayang 1,45 satuan di atas titik, di semua perangkat. Sekarang puncak berlabel tepat di atas titik, titik pijak/mendarat di bawah titik (di tanah: di bawah angka sumbu; di batu: menempel sisi batu); label dalam kotak gelap bergaris emas, teks kuning terang; angka sumbu diperkecil (0,21 satuan) dan sedikit redup. Prediksi: koordinat lebih cepat dicocokkan ke titiknya dan tidak tertukar dengan angka sumbu. Hasil: dicek di 360×800, 800×360, 1180×740, 1920×1080, serangan 3 (batu); main penuh tanpa galat. ✅ mekanik / ⏳ siswa.

**Tambahan 2026-12-18 (font angka + pecahan, permintaan j):** angka, rumus, koordinat, dan QTE memakai Atkinson Hyperlegible (Pixelify Sans tinggal untuk judul/label); sebelumnya "(4; 2,25)" terbaca "(4; 2,2S)". a, h, k, dan titik tampil sebagai pecahan bertingkat (−¼, 9/4) di pilihan, umpan balik, dan label arena. Mode **Ketik sendiri** (tombol di panel atau `?soal=ketik`): kotak a, h, k di cetakan y = ▢(x − ▢)² + ▢ dengan papan tombol (angka, −, koma, pecahan, hapus, kotak berikutnya; keyboard juga bisa), pratinjau rumus langsung, pecahan dan desimal setara (−0,25 = −1/4). Salah karena puncak punya umpan balik baru: "Puncak fungsimu (h; k), padahal …". Prediksi: hitungan a = (y − k)/(x − h)² di kertas langsung cocok dengan tampilan, salah baca 5/S hilang; mode ketik menambah beban, jadi opsional. Risiko: tombol pecahan membingungkan, panel padat di ponsel lanskap. Hasil: tanpa gulir di 1180×740, 360×800, 800×360, 1280×720, 1440×790 (kedua mode; ponsel lanskap: papan 8 kolom, pratinjau disembunyikan); main penuh mode pilihan dan mode ketik (salah lalu benar tiap serangan, termasuk −0,25 ketik koma) tanpa galat. ✅ mekanik / ⏳ siswa (ukur: berapa siswa menulis pecahan vs desimal, waktu isi tiga kotak).

**Tambahan 2026-12-18 (goblin desain baru):** goblin digambar ulang ChatGPT dengan desain baru (wajah terbaca: mata kuning, taring; bantalan bahu, rompi, selempang merah; tepi bersih tanpa lingkaran terang), gaya serasi dengan pendekar rinci. Ukuran, posisi kaki, jumlah frame, dan durasi tetap. Prediksi: musuh lebih mudah dikenali di ponsel, tanpa mengubah beban soal atau waktu giliran. Hasil: main penuh 1180×740 tanpa galat. ✅ mekanik / ⏳ siswa.

**Temuan saat uji:** lompatan benar sempat terkena gelombang karena gelombang ikut naik ke atas batu di bawah puncak. Sekarang gelombang pecah saat menabrak batu dan tabrakan dihitung dari ketinggian gelombang, bukan tanah di bawah pendekar. Pelajaran: **uji jawaban benar di tiap serangan sampai selesai** setiap kali ada fisika baru (proyektil, medan), karena jawaban benar yang dihukum paling merusak kepercayaan siswa.

**Cara mengukur:** catat urutan pilihan salah tiap serangan (jenis kesalahan) dan waktu satu giliran; tanya siswa setelah lembah tanda a: "kenapa pendekar terbang ke atas?".

### 2026-12-16 · Lobby perkemahan: rune per level + pilih senjata dari ransel

**Perubahan:** `index.html` diganti lobby tampak atas (aset di `lobby/`). Rune gaya Kristal untuk Tutorial (Pathfinder Seal), L1 Direction Stone, L2 Root Stone, L3 Vertex Stone, final Quadratic Codex. Glif rune = ide kunci level (bukit/lembah, dua akar + sumbu, puncak). Upacara 4,2 d saat rune baru (bisa dilewati), kunci `permainan.runeDilihat`. Ransel membuka pilihan senjata (disimpan ke `permainan.karakter`). Busur kini terbuka setelah Level 2 (`karakter.js`), tongkat tetap setelah Level 3.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Glif + rumus di upacara dan popup rune mengulang ide kunci tiap level (pengingat singkat sebelum level berikutnya). | Upacara menampilkan nama rune, kalimat ide, dan rumus (mis. Root Stone: y = a(x − p)(x − q)); ketuk rune membuka popup yang sama. Apakah siswa membacanya belum diamati. | ⏳ siswa |
| Beban kognitif | Lobby menambah satu layar bermain sebelum level; tidak ada soal di sini, jadi beban rendah. Risiko: siswa lemah bingung cara memulai level. | Strip level tetap di bawah dengan "▶ Mulai di sini"; 5 ukuran layar (1366×768, 1024×680, 768×940, 360×670, 800×360) tanpa gulir. | ✅ tata letak / ⏳ siswa |
| QTE | Tidak berubah. | Tidak ada kode QTE yang disentuh. | ✅ |
| Motivasi | Rune terkumpul + upacara menyatu memberi tanda kemajuan; busur lebih awal (setelah L2) memberi variasi lebih cepat. Risiko: siswa kuat melewati upacara tanpa membaca. | Upacara muncul satu kali per rune baru (diuji: selesai tutorial → muat ulang → upacara Pathfinder Seal, kunci naik 0 → 1); siswa baru tanpa kemajuan tidak memicu upacara. | ✅ mekanik / ⏳ siswa |
| Siswa lemah vs kuat | Busur di L3 menambah tantangan menulis fungsi lintasan bagi siswa yang memilihnya; pedang tetap tersedia. | Pilihan senjata bebas, pedang selalu terbuka. | ⏳ siswa |
| Perangkat | Kanvas kecil (tinggi logis 180/220) diskalakan, gambar ±30 fps: ringan untuk vivo Y21. Papan: ketuk tanah/ransel cukup besar. | Playwright headless tanpa galat konsol; tombol Layar penuh dan setelan papan pintar tampil. Belum diukur di perangkat asli. | ⏳ vivo Y21 + Smartboard |

**Cara mengukur:** amati apakah siswa mengetuk rune atau ransel tanpa diarahkan; tanya siswa setelah L2 "apa arti Root Stone?" untuk melihat apakah rumus di upacara terbaca.

### 2026-12-16 · Penggabungan PR #43–#47 (interaksi antar fitur)

**Perubahan:** lima PR digabung sekaligus. Titik temu yang perlu diputuskan: kelas jauh di Level 1 pilihan ganda (#44 × #45). Aturan #44 dipakai: lintasan kelas jauh tidak digambar sebelum menembak, juga di Mudah pilihan ganda (teks Mudah kelas jauh jadi "Substitusi titik-titiknya…"), batas 3 tembakan dan kritikal tetap tampil di catatan. Pengecoh tetap dinilai dengan `cekTembakan` baru (hitbox), jadi pengecoh yang kebetulan kena pinggir tidak dipakai. Jejak Piksel (#46) digambar bersama tebing dan kotak musuh (#44).

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Tetap: tiap PR sudah dievaluasi sendiri. | Playwright: pemanah Normal 3 pilihan salah → panel contoh hijau → serangan 2 pilihan benar kena inti; penyihir Mudah benar kena inti; pedang Sulit salah lalu benar. | ✅ |
| Beban kognitif | Kelas jauh Mudah sedikit lebih berat (tanpa gambar lintasan). | Sesuai aturan #44; belum diamati pada siswa. | ⏳ siswa |
| Lainnya | Risiko macet di titik temu. | Ditemukan dan diperbaiki: setelah tembakan ke-3 meleset di pilihan ganda, tombol "Serangan berikutnya" terkunci (pengatur pilihan ganda menonaktifkannya). | ✅ diperbaiki |

**Pelajaran untuk kerangka:** saat beberapa PR menyentuh alur giliran yang sama, uji kombinasi kelas × bentuk soal × kesulitan setelah digabung, bukan hanya tiap PR sendiri.

### 2026-12-16 · Refaktor ringan: batas piksel kanvas, latar disimpan, gambar 30 fps saat tenang

Perubahan teknis tanpa perubahan soal, waktu QTE, atau kerusakan. Kanvas dibatasi ±1,2 juta piksel (`MAKS_PIKSEL`), latar langit dan medan disimpan di kanvas cadangan (`lapisLatar`), dan saat mode tenang (`intro`, `plan`, `done`, `defeat`) arena digambar 30 kali per detik sementara `update()` tetap jalan tiap frame.

| Prediksi | Hasil | Status |
|---|---|---|
| Beban kognitif, ide kunci, siswa lemah/kuat: tidak berubah | Tangkapan layar sebelum/sesudah identik selain fase animasi (L1–L3, 360×670 dan 1366×768, termasuk kamera bawah tanah dan geser arena Desakan Cakar) | ✅ |
| QTE: jendela waktu tetap; di papan jeda frame terburuk turun 34 → 17 ms | Papan 1366×768 kerapatan 2,81, CPU 4× lambat: 41 → 60 fps, jeda terburuk 33 → 17 ms | ✅ (headless) |
| vivo Y21: prosesor lebih santai saat siswa mengetik | 360×670, CPU 6× lambat, mode plan: sibuk 56% → 23%; saat bertarung (gambar penuh) 56% → 47% | ✅ (headless) |
| Papan pintar 60 fps, gambar sedikit kurang tajam | Kanvas 1796×1114 → 1391×863, piksel sprite tetap kotak | ✅ / ⏳ ketajaman teks dari bangku belakang |
| Risiko latar tertinggal saat kamera bergeser | Kunci lapis memuat posisi kamera, camY, ukuran, musuh; gali Dukun dan geser arena cocok dengan versi lama | ✅ |
| Hasil di perangkat asli | Headless memakai raster perangkat lunak, bukan GPU | ⏳ coba di Smartboard dan vivo Y21 |

### 2026-12-15 · Jejak Piksel + tebasan dari atas, samping, bawah

**Perubahan:** garis lurus tebasan diganti Jejak Piksel (jejak berpiksel kasar 3 warna, tanpa transparansi). Tebasan pedang di QTE serang kini bergiliran atas → samping → bawah dengan pose ayunan baru (baris atlas `<sprite>_ayun_atas|samping|bawah` untuk petualang dan putri pedang). Cakar kobold saat Desakan Cakar mendapat jejak merah 3 jalur yang juga bergiliran arah. Garis leher serangan kejutan terakhir memakai jejak piksel lurus. Titik garis lurus bawaan di sprite tebas dan cakar kobold dihapus. Soal, waktu, dan kerusakan tidak berubah.

| Dimensi | Prediksi (briefing sebelum kode) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral: hanya visual. | Tidak ada kode soal/lintasan yang disentuh. | ✅ |
| Beban kognitif | Naik sedikit sekali; jejak tidak menutupi tombol atau panel. | Jejak hanya di arena dekat petualang, hilang ±0,34 dtk; angka −6 di atas musuh tidak tertutup (1366×768 dan 360×670). | ✅ |
| QTE | Waktu tidak berubah; animasi tetap di dalam jeda 0,9 dtk. | Ayunan 5 frame × 18 fps ≈ 0,28 dtk, jejak selesai ≈ 0,39 dtk setelah jawaban, jauh di bawah jeda 0,9 dtk. | ✅ |
| Motivasi/alur | Naik: 4 tebasan beruntun tidak terlihat sama. | Playthrough otomatis: 4 tebasan = atas, samping, bawah, atas. Rasa "beragam" belum ditanyakan ke siswa. | ⏳ |
| Siswa lemah vs kuat | Sama; tebasan meleset juga memakai ayunan. | Meleset memakai `ayunkan()` yang sama, musuh menghindar seperti sebelumnya. | ✅ |
| Perangkat | Ringan untuk vivo Y21; ukuran piksel ikut satuan arena. | Kotak piksel = max(2, U/12) px; di 360×670 jejak tipis (2 px) tetapi terbaca. FPS di vivo Y21 asli belum diukur. | ⚠️ |

**Risiko yang perlu dipantau:** jejak cakar merah menimpa petualang saat mundur (bisa terbaca "kena" padahal jawaban benar); karakter pedang baru tanpa baris ayunan jatuh ke tebasan lama.
**Cara mengukur berikutnya:** uji di vivo Y21 dan Smartboard asli (FPS, keterbacaan); saat uji kelas tanya apakah siswa membedakan cakar "kena" dan "luput".
**Pelajaran untuk kerangka:** efek visual yang berulang (4 tebasan per giliran) perlu variasi terjadwal; ukur durasi animasi terhadap jeda soal QTE sebelum menambah frame.

### 2026-12-14 · Ekspedisi Pengukur: GIF tiap level dan perbaikan dari rekaman

**Perubahan:** GIF tiap level di `trigonometri/gif/` (direkam lewat kontrol sungguhan). Dari rekaman ditemukan dan diperbaiki: (1) di Belah Persegi pada layar 1180×720, tabel + papan kepingan mendorong tombol Periksa/Lanjut ke luar layar; kini baris tombol menempel di dasar panel dan sel tabel lebih pendek di layar lanskap rendah. (2) Tangga bayangan untuk jawaban salah tertutup rel tangga; kini digeser sejajar sehingga terlihat. (3) Faktor skala soal bayangan dibatasi ≤ 3 agar label segitiga kecil tidak bertumpuk.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Perangkat | Tombol utama selalu terlihat tanpa menggulir panel. | Rekaman Belah selesai sampai akhir di 1180×720; uji ulang 8 level di 4 ukuran tanpa galat. | ✅ |
| Motivasi/alur | Umpan balik tangga lebih jelas. | Garis merah putus-putus terlihat di samping tangga, dengan teks "kependekan/kepanjangan". Reaksi siswa belum diamati. | ⏳ siswa |

**Pelajaran untuk kerangka:** merekam GIF dengan klik sungguhan menemukan masalah tata letak yang tidak terlihat oleh uji yang mengisi jawaban langsung; untuk layar dengan banyak isi (tabel + papan), uji di tinggi layar 720.

### 2026-12-14 · Pilihan salah → serangan balik dengan QTE hindar (pedang, L1 pilihan ganda)

**Perubahan (keputusan j, opsi A dari 3 GIF):** lompatan/terowongan dari pilihan salah tetap diputar dan tampak terkena, tetapi kerusakan otomatis (−25 sampai −30) diganti serangan balik musuh: QTE hindar 2 soal untuk pilihan salah pertama di serangan itu, lalu 3, lalu 4; −8 tiap soal salah; tanpa bonus hindaran sempurna. Pedang kini seragam dengan kelas jauh.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral bila lintasan salah tetap terlihat. | Lompatan salah diputar, jejak merah dan umpan balik tanda a tetap muncul setelah QTE (diuji: lompat dan rune pembalik). | ✅ |
| Beban kognitif | Naik sedikit (pindah ke hitung lalu kembali). | Umpan balik meleset tampil di panel setelah QTE, tidak hilang. Pengamatan siswa belum ada. | ⏳ siswa |
| QTE | Porsi naik, ±3 soal tiap salah. | Terukur: soal hindar 2, 3, 4 untuk pilihan salah ke-1, 2, 3. Satu pilihan salah menambah ±8–12 dtk. | ✅ |
| Motivasi/alur | Naik: ada kesempatan menyelamatkan diri. | Nyawa setelah 1 pilihan salah: 100 (semua benar), 92 (1 salah), dulu 75. Reaksi siswa belum ada. | ⏳ siswa |
| Siswa lemah vs kuat | Lemah: kerusakan kecil per soal. Kuat: menebak jadi murah. | Menebak semua 3 pengecoh dengan hitung sempurna: 9 soal hindar, 0 kerusakan. Biayanya waktu, bukan nyawa. | ⚠️ risiko menebak |
| Perangkat | Panel QTE hindar sudah teruji. | Papan 1366×768 dan ponsel 360×670 tanpa galat; GIF di `pilihan-ganda-level1/opsi-salah-pilih/`. | ✅ |

**Risiko yang perlu dipantau:** siswa kuat menebak lalu menghindar sempurna; bandingkan jumlah pilihan salah per serangan di jurnal sebelum dan sesudah. Bila naik, pertimbangkan kerusakan kecil yang tidak bisa dihindari atau bonus tebasan hilang setelah salah pilih.
**Pelajaran untuk kerangka:** hukuman yang bisa dihindari lewat keterampilan lain (hitung cepat) memindahkan biaya salah konsep menjadi biaya waktu; ukur keduanya.

### 2026-12-14 · Level 1 pilihan ganda (cabang `claude/project-thread-7680f7`)

**Perubahan:** di Level 1, panel rencana menampilkan pilihan fungsi lintasan sebagai tombol, menggantikan kolom ketik dan slider. Pilihan dibuat otomatis dari titik serangan dalam bentuk soal serangan itu (juga tembakan kelas jauh). Pengecohnya: tanda a terbalik (selalu ada), a dibagi jarak alih-alih jarak kuadrat, pembagian a terbalik, tanda h/akar terbalik, tanda b/c terbalik. Pilihan salah tetap dijalankan (melompat, menggali, menembak), lalu dicoret dan meninggalkan jejak merah. Mudah: 3 pilihan, lintasan pilihan tergambar. Normal: 4 pilihan, lintasan baru terlihat setelah bergerak. Sulit: seperti Normal, petunjuk 1, diacak ulang setelah salah. Catatan pertarungan mencatat jenis kesalahan tiap pilihan salah.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan L1 bila pengecohnya tepat (tanda dan besar a). | Uji Playwright: 13 serangan × 3 kesulitan × 3 kelas (pedang, busur, tongkat) = 117 soal, semuanya tepat satu jawaban benar, setiap pengecoh dinilai meleset oleh penilaian mesin yang sama (lompatan: koefisien; tembakan: `cekTembakan`, bukan sekadar pembulatan). Pengecoh tanda a ada di 117 dari 117 soal; memilihnya memberi umpan balik "Grafikmu terbuka ke atas karena a positif…" (lompat) atau "…terbuka ke bawah… terowongan" (rune pembalik). Apakah siswa memakai ide kunci atau hanya mengeliminasi: belum diamati. | ⏳ siswa |
| Beban kognitif | Turun: tanpa sintaks ketikan. | Satu giliran kini 2 ketukan (pilihan, siap) dibanding ±15–25 ketukan tombol untuk `-0,25(x-4)^2+2,25`. Tidak ada pesan galat sintaks lagi di L1. Pemahaman siswa belum diamati. | ✅ / ⏳ siswa |
| QTE | Tidak berubah. | QTE lompat/tembak/tebas/hindar memakai jalur yang sama (`startJumpQte`); playthrough salah → benar berakhir di QTE tebas (pedang) dan hindar (busur). | ✅ |
| Motivasi/alur | Naik, giliran lebih cepat; salah tetap mahal (terkena). | Pilihan salah tetap kena 25–30 nyawa seperti dulu. Waktu giliran siswa belum diukur. | ⏳ siswa |
| Siswa lemah vs kuat | Lemah: lolos tanpa macet sintaks. Kuat: risiko bosan/eliminasi; Sulit diacak ulang. | Sulit: setelah salah, coretan hilang dan pilihan diacak (diuji). Normal masih bisa dieliminasi sampai 3 kali salah (−75 nyawa, jadi tumbang sebelum mencoba semua di musuh kedua). | ⚠️ |
| Perangkat | 4 tombol muat di vivo 360×670 tanpa gulir, besar di papan 1366. | Papan 1366×768 (`papan=1`), 1180×740, 1024×680, 820×1080, 768×940: tanpa gulir, tombol 44–50 px, rumus tidak terpotong. vivo 360×670: halaman memang sudah bergulir di mode ketik (1069 px Normal, 1177 Mudah); pilihan ganda 1173 (Normal, +104) dan 1123 (Mudah, −54). Tombol 40 px. GIF di `pilihan-ganda-level1/`. | ⚠️ |

**Risiko yang perlu dipantau:** (1) eliminasi di Normal: hitung di kelas berapa siswa yang menang di percobaan ke-3 atau ke-4; (2) siswa tidak lagi berlatih menulis rumus di L1, jadi perhatikan apakah lompatan ke L2 (mengetik bentuk akar) terasa terlalu jauh. Bila ya, pertimbangkan pilihan ganda di serangan awal tiap musuh lalu mengetik di serangan terakhir; (3) di Mudah, lintasan pilihan yang tergambar membuat soal bisa dijawab hanya dengan melihat grafik.
**Pelajaran untuk kerangka:** pengecoh pilihan ganda harus dinilai dengan penilaian mesin yang sama dengan jawaban siswa, karena kesalahan umum kadang kebetulan menghasilkan jawaban benar (mis. "a dibagi jarak" sama dengan a benar bila jarak titik ke puncak 1) atau lolos sebagai pembulatan di kelas jauh.

### 2026-12-12 · Kelas jauh: kotak musuh, tebing penghalang, skor inti/pinggir, 3 tembakan

**Perubahan:** tembakan ditelusuri titik demi titik; benda pertama yang disentuh menentukan hasil (kotak badan musuh 0,8 × 1,9 dikali skala = kena; tanah, tugu batu, tebing = berhenti). Kena inti (nilai fungsi di x musuh ±0,25 dari sasaran) = kritikal ×1,5, kena badan di luar inti = kerusakan biasa. Paling banyak 3 tembakan per soal; tembakan ketiga meleset → contoh lintasan hijau → soal berikutnya tanpa QTE hindar tambahan. Lintasan kelas jauh baru digambar setelah menembak di semua tingkat (slider Mudah tidak dipakai). Tidak ada batas tinggi; penanda puncak di tepi atas. Tebing penghalang di 1 serangan per musuh (pilihan yang direkomendasikan; Prajurit Kobold tidak, jaraknya hanya 2 satuan). Syarat tangan (0,05), a < 0, dan "Hampir tepat" dari PR #42 tetap.

| Dimensi | Prediksi (briefing 2026-12-10) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan L2 (akar = tempat jatuh) dan L3 (puncak di atas tebing) **bila ada rintangan**; tanpa rintangan hitbox mengaburkan ketepatan. | Contoh petunjuk kena inti di 31/31 tembakan. Lintasan landai (akar kedua 4 satuan di belakang) menabrak tebing di 6/6 serangan darat bertebing, jadi siswa harus memilih akar kedua yang membuat lintasan cukup tinggi. Tapi jendela bidik kotak 3,6–12× lebih lebar daripada inti (lihat `indeks-tebakan.md`), dan tebing hampir tidak mengubah peluang penebak yang memakai akar kedua dari petunjuk (Kelelawar 2: 4 → 3 dari 11 bidikan). | ⚠️ |
| Beban kognitif | Naik per soal (tangan, kotak, tebing, tanah). | Kotak putus-putus, label "tebing y = …", dan baris "Kelas jauh · … Tembakan n dari 3" di panel. Belum diamati pada siswa. | ⏳ siswa |
| QTE | Hindar tetap 3 soal tiap meleset; batas tembakan bisa menambah porsi QTE. | Satu soal paling banyak 3 tembakan = 9 soal hindar; setelah habis tidak ada hindar tambahan. Diuji di Level 1 (3 meleset → panel contoh → serangan 2 langsung membidik). | ✅ |
| Motivasi/alur | Naik: lob bebas, kritikal jadi target siswa kuat. | GIF: lob y = (−5/3)(x − 7)(x − 0,9) keluar layar sampai y ≈ 15,5 lalu jatuh tepat di inti (KRITIKAL −51). Reaksi siswa belum ada. | ⏳ siswa |
| Siswa lemah vs kuat | Kuat tertantang; lemah menebak sampai kena. | Penebak yang menghitung a dari tangan dengan benar tapi membidik asal (bilangan bulat/setengah): kena 27–91% dalam 3 tembakan, inti hanya 13–37%. Siswa lemah di Mudah kehilangan slider dan grafik di kelas jauh; jalan keluarnya petunjuk 3 dan contoh hijau setelah 3 tembakan. | ⚠️ |
| Perangkat | Kotak tipis di ponsel; lob keluar layar tak terlihat. | Penanda segitiga mengikuti proyektil (`y = …`) lalu menampilkan `puncak y = …` di 360×670 dan 1366×768. Kotak musuh di ponsel sekitar 20 px lebarnya, masih terlihat dengan garis gelap. Tanpa galat di semua rekaman. Belum dicek di Smartboard asli. | ⚠️ |

**Risiko yang perlu dipantau:** kena pinggir terlalu mudah bagi penebak (ukur persentase pinggir vs inti dari catatan akhir atau `window.__tembak()`); siswa Mudah yang memilih kelas jauh tanpa slider; giliran panjang bila 3 tembakan meleset (±9 soal hindar).
**Cara mengukur berikutnya:** di kelas, catat rata-rata tembakan per kena dan rasio inti : pinggir per siswa; bandingkan tembakan pertama vs ketiga. Bila pinggir dominan setelah banyak percobaan, perkecil kotak atau kurangi kerusakan pinggir.
**Pelajaran untuk kerangka:** saat aturan kena dilonggarkan, ukur "indeks tebakan" pada keluarga jawaban yang sudah benar di titik wajib (tangan), bukan seluruh ruang fungsi. Rintangan hanya menekan tebakan bila keluarga jawaban dari petunjuk juga harus disesuaikan.

### 2026-12-10 · Ekspedisi Pengukur tahap 1 (game trigonometri baru, Pulau 1 dan 2)

**Perubahan:** game baru di `trigonometri/` untuk CP Fase E (sin, cos, tan sudut lancip). Pulau 1: Tukang Tangga (TK 0), Tandai Sisinya (TK 1), Uji Pulau 1. Pulau 2: Lab Bayangan (TK 2, perkenalan dengan kalkulator), Pabrik Rasio (TK 3), Detektif Segitiga (TK 4), Belah Persegi/Segitiga (TK 5), Uji Pulau 2. Gerbang 80% antarpulau. Game fungsi kuadrat tidak tersentuh.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan TK 0–5: rasio dibangun dengan menyeret/mengetuk sisi, bukan pilihan ganda. | Playwright menyelesaikan 8 level lewat kontrol sungguhan (seret titik, ketuk sisi, label, potong, kepingan). Jawaban salah memunculkan diagnosis spesifik: rasio terbalik, depan/samping tertukar, menjumlahkan sisi tanpa kuadrat, desimal untuk nilai eksak. | ✅ |
| Beban kognitif | Sedang: satu cara menjawab per langkah. | Setiap langkah hanya punya satu kontrol aktif. Belum diamati pada siswa. | ⏳ siswa |
| Motivasi/alur | Level 3–6 menit, bintang, kartu, ringkasan sesi. | Jumlah langkah: Tangga 6, Tandai 6, Uji 1 6, Lab 7, Pabrik 6, Detektif 8, Belah 13, Uji 2 8. Durasi nyata per level belum diukur. Belah (13 langkah) paling berisiko melewati 6 menit. | ⏳ siswa |
| Siswa lemah vs kuat | Lemah: 3 petunjuk, 3 kesempatan, pembahasan. Kuat: soal acak, segitiga diputar, bentuk akar. | Sesuai. Ujian memberi saran level yang perlu diulang berdasarkan TK yang salah. | ✅ |
| Perangkat | Sentuh di iPad, laptop, smartboard 1366 tanpa papan ketik. | Tanpa galat di 1366×768, 1180×820, 820×1180, 360×670. Emulasi smartboard (Android, layar 1920, sentuh): lebar tata letak 1366, seret label, seret titik, dan potong dengan sentuhan berhasil; kalkulator hilang di latihan. | ⚠️ perlu dicoba di smartboard asli |

**Risiko yang perlu dipantau:** di emulasi Chrome, ketukan pertama sesudah menyeret di area `touch-action: none` kadang tidak menjadi klik (juga terjadi di halaman kosong tanpa skrip game, jadi kemungkinan artefak emulasi). Bila di smartboard asli tombol Periksa terasa perlu diketuk dua kali setelah menyeret, ini penyebabnya.
**Pelajaran untuk kerangka:** untuk game berbasis seret, uji juga ketukan tombol sesudah menyeret di perangkat sentuh asli, bukan hanya seretnya.

### 2026-12-10 · Validasi tembakan kelas jauh (Tahap 1 dari evaluasi 2026-12-06)

**Perubahan:** (1) `cekTembakan`: tembakan kena hanya bila lintasan juga masuk akal secara fisik: a < 0, tidak turun di bawah tanah sebelum sasaran, puncak ≤ `BATAS_ATAS`. Pelanggaran disebut di umpan balik dan toast ("Parabolamu membuka ke atas…", "menancap di tanah…", "melesat keluar layar dan hilang di langit"). Proyektil yang terlalu tinggi kini hilang di tepi atas layar, bukan turun ke musuh. (2) Toleransi titik tangan dan sasaran 0,02 → 0,05 (`TOL_TEMBAK`). Bila lintasan sudah melewati sasaran dan a hanya meleset ≤ 0,05 dari a yang tepat, tembakan "Hampir tepat!": gagal lepas dengan 1 soal hindar (bukan 3, tanpa bonus sempurna; saat amukan Raja Kobold 1 langkah cakar, bukan 2), dan umpan balik menyebut a yang tepat sebagai pecahan. (3) Baris "Terbaca sebagai" memakai pecahan untuk koefisien yang bukan dua desimal tepat: y = (−5/32)x² + 1,25x + 1.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan L1 (tanda a): lintasan lembah tidak lagi lolos. Netral L2/L3. | Playwright: lembah (1/12)(x − 7)(x − 3) di Goblin Pemanah dan 0,5(x − 4)² + 3,5 di Kelelawar kini meleset dengan pesan "membuka ke atas". Puncak 25–30 (−2(x − 5)(x + 0,1), Raja Kobold) meleset "hilang di langit". Semua 23 jawaban contoh (L1–L3) dan 8 jawaban amukan/mengudara (termasuk sisi cermin Raja) tetap kena. | ✅ |
| Beban kognitif | Sedikit naik (3 syarat baru), tertolong pesan yang menyebut syarat yang dilanggar. | Tiap pelanggaran punya kalimat sendiri; syarat fisik baru dibahas setelah kedua titik sudah benar, jadi siswa tidak menerima dua koreksi sekaligus (kecuali a > 0 yang juga salah titik: satu kalimat tambahan). Pemahaman siswa belum diamati. | ⏳ siswa |
| QTE | Pembulatan 1 soal, salah konsep tetap 3. | Terukur: −0,16(x − 4)² + 3,5 → "Jawab 1 soal cepat"; lembah dan puncak tinggi → 3 soal. | ✅ |
| Motivasi | Naik bagi siswa yang menghitung benar tapi membulatkan. | Umpan balik "Hampir tepat! … Tulis a sebagai pecahan, a = −5/32." −0,17 untuk −1/6 (Goblin Pemanah) kini langsung kena (dulu gagal lepas + 3 soal). Reaksi siswa belum ada. | ⏳ siswa |
| Siswa lemah vs kuat | Lemah: tebak a > 0 tidak lolos, alasan jelas. Kuat: tidak terpengaruh. | Sesuai uji. Catatan: untuk a kecil (−1/24, −1/32 di Griffin), pembulatan dua desimal (−0,04, −0,03) masih di luar 0,05 di titik tangan, jadi masuk jalur "Hampir tepat" (1 soal), bukan kena. | ⚠️ |
| Perangkat | Pesan lebih panjang; cek 360×670 dan 1366×768. | GIF di `validasi-tembakan-jauh/` (4 kasus × papan/ponsel), tanpa galat. Toast memuat satu kalimat; umpan balik panjang tampil di panel rencana seperti sebelumnya. Halaman ponsel 763 px untuk layar 670 juga terjadi pada tembakan kena (kondisi lama, bukan dari perubahan ini). | ✅ |

**Risiko yang perlu dipantau:** siswa menerima "Hampir tepat" berulang lalu menebak a sedikit demi sedikit (hukuman 1 soal murah); hitung percobaan per serangan di kelas. Untuk a sangat kecil, pertimbangkan toleransi relatif.
**Pelajaran untuk kerangka:** penilaian yang hanya memeriksa titik (substitusi) meloloskan lintasan yang mustahil; setiap mekanik yang menilai fungsi perlu syarat bentuk (arah buka, batas arena, tanah), dan setiap hukuman perlu membedakan salah konsep dari salah pembulatan.

### 2026-12-05 · Kelas jauh diselaraskan dengan mekanik kobold Level 2

**Perubahan:** (1) Tembakan kelas jauh yang meleset saat amukan Raja Kobold tidak lagi dibalas 3 proyektil cakar (busur silangnya sudah dibuang). Raja kini membalas dengan cakar jarak dekat Sabetan Tiga Garis: 2 soal mundur (−6 tiap salah), lalu ia melompat kembali ke tempatnya, petualang kembali ke titik pijak, dan panel fungsi terbuka lagi dengan umpan balik meleset. (2) Serangan kejutan terakhir Amukan Terakhir untuk busur/tongkat berupa satu tembakan panah/bola sihir lurus ke leher (Bulan Purnama + Ledakan Bintang), bukan tebasan pedang. Petualang terdorong mundur 0,9 satuan dalam gerak lambat dan tetap menghadap Raja. (3) Goresan Desakan Cakar kelas jauh sama dengan pedang (`desakan.kerusakan`, bawaan −6; sebelumnya 0,34 × kerusakan musuh: Prajurit −9, Raja −10). Soal hindar tetap soal hitung cepat.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral: soal fungsi sama, sesudah meleset siswa memperbaiki fungsi yang sama. | Playthrough: tembakan salah ke x = −3 (sasaran −4) → cakar balasan → panel yang sama dengan umpan balik "Saat x = −4 nilai fungsimu −1,5, bukan 0" dan fungsi lama masih di kotak; jawaban perbaikan kena. | ✅ |
| Beban kognitif | Turun sedikit: saat amukan Raja hanya memakai cakar. | Toast menjelaskan "membalas dengan cakarnya… lalu perbaiki tembakanmu". Panel "Cara bertarung" kelas jauh menyebut musuh bercakar = mundur tiap soal. Apakah siswa lebih paham: belum diamati. | ⏳ siswa |
| QTE | Satu kali meleset saat amukan: 2 soal, bukan 3. | Sesuai (`amukan.cakar.langkah` 2). Waktu dari tembakan meleset sampai panel lagi ±8,5 dtk. | ✅ |
| Motivasi/alur | Naik: tembakan penutup sesuai senjata. | GIF: panah/bola sihir melesat lurus ke leher, Ledakan Bintang, Raja roboh. Reaksi siswa belum ada. | ⏳ siswa |
| Siswa lemah vs kuat | Lemah: goresan desakan lebih ringan. Kuat: tidak berubah. | Desakan Cakar: Prajurit −9 → −6, Raja −10 → −6 per salah. Cakar balasan amukan −6 (sebelumnya proyektil −10). | ✅ |
| Perangkat | Petualang yang terdorong mundur harus tetap di layar 360×670. | Berakhir di x ≈ 7,8 (versi cermin x ≈ −7,8), masih di dalam arena di 360×670 dan 1366×768. Tanpa galat di keempat rekaman (busur/tongkat, papan/ponsel, sapuan biasa dan cermin). | ✅ |

**Risiko yang perlu dipantau:** saat cakar balasan, petualang di titik pijak −1 harus maju dulu 2 langkah sebelum mundur (perilaku cakar amukan yang sudah ada), jadi terlihat seperti mendekati Raja.
**Pelajaran untuk kerangka:** setiap kali mekanik musuh berubah (senjata dibuang, serangan diganti melee), telusuri juga cabang kelas jauh: QTE hindar dan serangan kejutan punya jalur kode sendiri yang tidak ikut berubah.

### 2026-12-05 · Mode pratinjau guru mengikuti mekanik terbaru

**Perubahan:** hanya `?pratinjau=1`. Arena tidak lagi berubah ukuran saat panel soal/HINDAR muncul (lanskap: panel game pindah ke kolom kanan di atas panel pratinjau; potret: arena 4:3). Tombol baru: sapuan terakhir Raja versi biasa dan cermin (Benar/Dangkal/Dalam), Amukan Terakhir lengkap sampai Tebasan Bulan Purnama, desakan lanjut ke serangan/tembakan punggung, "Rendah: sambar". Aksi baru membatalkan timer aksi lama; panel terkunci selama aksi berjalan (termasuk jeda antarterjangan).

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci, QTE, beban kognitif siswa | Tidak berubah (game biasa tidak tersentuh). | Semua perubahan di blok `if (PRATINJAU)` dan CSS `body.pratinjau`. | ✅ |
| Alat guru | Semua mekanik baru bisa dipratinjau dan kembali ke panel. | Uji Playwright menekan 249 tombol (L1–L3, pedang + busur + tongkat): semua selesai di panel (idle, atau panel rencana untuk jawaban salah), 0 galat. Sebelumnya: menekan tombol saat jeda antarterjangan Amukan Terakhir memicu galat `S.throes` null; sapuan terakhir berhenti di panel rencana tanpa jawaban; kelas jauh di amukan mendapat QTE hindar yang di game sudah diganti terjangan. | ✅ |
| Perangkat | Arena stabil di papan dan ponsel. | Ukuran kanvas per frame selama "Cakar + terjangan": 1366×768 tetap 858×658 (dulu 596 ↔ 374 ↔ 442), 1280×700 tetap, 820×1080 tetap 662×497, 360×670 tetap 338×254, 800×360 tetap. GIF di `pratinjau-mekanik/`. | ✅ |

**Pelajaran untuk kerangka:** setiap mekanik baru perlu tombol pratinjau sendiri dan masuk uji otomatis tombol pratinjau; alur yang memakai `setTimeout` perlu dibatalkan saat guru memilih aksi lain, jadi pratinjau mencatat timer-nya sendiri.

### 2026-12-05 · Sapuan cermin, wind up ditahan, cakar melee di amukan Raja Kobold

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Sapuan cermin (Raja di kiri petualang) melatih akar negatif L2: y = 0,5(x + 1)(x + 6). Risiko: siswa menulis (x − 1)(x − 6) karena kebiasaan. | Jawaban (x + 1)(x + 6) berhasil; (x − 1)(x − 6) gagal, checkpoint kembali ke panel dan umpan balik menyebut lubang masuk x = −1 (bukan x = 6 versi mesin). Dengan 4 terjangan Raja selalu berakhir di KANAN, jadi di game sekarang yang muncul versi biasa; cermin muncul bila Raja di kiri (diuji dengan 3 terjangan). | ⚠️ |
| Beban kognitif | Wind up yang terus berjalan menambah gerakan saat mengetik; dibuat lebih redup dan pelan. | Saat ditahan: layar redup 0,14 (bukan 0,3), zona berkedip pelan, bola berdenyut. Lintasan dan titik tetap terbaca di 1366×768 dan 360×670. Gangguan konsentrasi belum diamati pada siswa. | ⏳ |
| QTE | Giliran amukan bertambah 2 soal (mundur dari cakar) sebelum HINDAR. | Sesuai: 2 soal mundur, lompat mundur, terjangan, lalu fungsi. Kerusakan bersih cakar: 0 benar −12, 1 benar −6, 2 benar 0 (lalu terjangan −15 bila gagal hindar). | ✅ |
| Motivasi/alur | Naik: pola Raja bervariasi (cakar lalu terjangan). | Alur jalan tanpa error di papan dan ponsel; satu giliran amukan ±9 dtk sebelum panel fungsi. Rasa seru belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah lebih sering tergores −6; sapuan cermin rawan salah tanda tapi ada checkpoint. | Goresan −6 tercatat pada jawaban salah; checkpoint sapuan tetap berlaku di versi cermin. | ⚠️ |
| Perangkat | Sisi cermin perlu dicek di 360×670 dan 1366×768. | GIF sapuan-cermin-* dan amukan-cakar-terjangan-* di kedua ukuran, tanpa error. Di ponsel petualang mundur sampai dekat sumbu y; masih terlihat. | ✅ |

**Risiko yang perlu dipantau:** giliran amukan makin panjang (7 soal hitung + 1 fungsi); siswa menyalin tanda dari sapuan biasa ke versi cermin.
**Cara mengukur berikutnya:** catat lama satu giliran amukan di kelas; hitung siswa yang menulis (x − 1)(x − 6) pada sapuan cermin.

### 2026-12-05 · Tebasan di leher Raja: Ledakan Bintang

**Perubahan:** opsi B pilihan j, dengan revisi "lompat rendah, tebasan garis lurus". Petualang melompat rendah sampai tangannya setinggi leher Raja (y ≈ 1,26). Saat layar membeku, garis bidik putus-putus lurus ke leher berkedip. Tebasannya satu garis lurus mendatar setinggi leher. Saat menembus leher, sebuah bintang besar meletup dan bintang kecil memancar. Setelah itu bintang pusing berputar di atas kepala Raja sampai ia menghilang. Tanpa darah dan kepala tidak lepas. Efek ke belajar: netral (animasi penutup). Pratinjau 1366×768 dan 360×670 tanpa galat. ✅

### 2026-12-05 · Tebasan Bulan Purnama (serangan kejutan terakhir)

**Perubahan:** opsi A pilihan j, dengan revisi. Setelah terowongan yang benar, petualang melesat dari lubang keluar ke atas kepala Raja. Layar lalu membeku sejenak dengan bulan purnama di belakang petualang, disusul satu tebasan besar yang menembus Raja. Setelah itu gerak lambat 0,3× saat petualang mendarat dan tergelincir ±1,4 satuan. Petualang tetap di tempat tergelincirnya (tidak kembali), lalu berbalik menatap Raja yang roboh. Animasi ±3 dtk nyata. Kamera tidak lagi turun ke bawah tanah setelah sapuan selesai.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Motivasi | Hadiah visual untuk jawaban fungsi yang benar. | Terlihat jelas di 1366×768 dan 360×670. | ⏳ siswa |
| Ide kunci / beban kognitif | Tidak berubah (diputar setelah soal). | Sesuai. | ✅ |
| Perangkat | Kilatan dan gelap tidak berlebihan. | Kilatan putih 0,55 selama ±0,2 dtk. Tanpa galat. Belum dicek di Smartboard asli. | ⚠️ |

### 2026-12-05 · Transisi ke sapuan cakar terakhir

**Perubahan:** setelah terjangan ke-4, Raja melompat melengkung (tinggi 2,4, 0,95 dtk) ke posisi sapuan di antara kedua lubang. Pada saat yang sama, petualang otomatis melompat mundur ke lubang masuk. Raja mendarat dengan debu dan guncangan. Setelah itu wind up Tarik Ayun diputar (kamera turun, zona −1 < y < 5 berkedip), dan baru kemudian panel fungsi (a > 0) muncul, tanpa wind up kedua. Efek ke belajar: netral sampai sedikit membantu, karena siswa melihat zona bahaya sebelum mulai menulis fungsi. Fase ini bertambah ±2,5 dtk. Pratinjau 1366×768 dan 360×670 tanpa galat. ✅

### 2026-12-05 · Petualang selalu menghadap Raja (terjangan Amukan Terakhir)

**Perubahan:** selama terjangan Amukan Terakhir, arah hadap petualang dihitung dari posisi Raja di setiap frame. Sebelumnya arah hadap ikut arah lompatan, sehingga petualang kadang membelakangi Raja. Efek ke belajar: netral, karena tidak ada soal yang berubah. Hasil uji pratinjau 1366×768: dari 785 frame dengan Raja berjarak > 0,3 satuan, 785 frame menghadap Raja dan 0 membelakangi. Tanpa galat. ✅

### 2026-12-05 · Sapuan cakar terakhir: gali ke belakang Raja (penutup Amukan Terakhir)

**Perubahan:** `sekarat.akhir` adalah serangan gali yang menggantikan terjangan ke-5. Jadi Amukan Terakhir berisi 4 terjangan dengan soal bilangan negatif, lalu sapuan Bulan Sabit Bayangan. Siswa menulis fungsi terowongan dengan a > 0 dari (1, 0) ke (6, 0) melewati (2, −2), yaitu y = 0,5(x − 1)(x − 6) dengan titik terdalam −3,125. Lubang keluar ada di belakang Raja. Kalau tepat, muncul "Serangan kejutan terakhir!" dan Raja roboh. Atas permintaan j, kegagalan memakai **checkpoint di sapuan terakhir**: siswa kembali merencanakan dan menulis ulang fungsi. Tumbang di sapuan ini juga hanya mengulang sapuan, bukan terjangan.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan: bos ditutup dengan soal akar/a > 0. | Bentuk akar, lubang = akar, titik "celah" menentukan a. Bukan kembaran soal gali Raja lain (0,5(x − 1)(x − 5) dan 0,5x(x − 4)). | ✅ |
| Beban kognitif | Naik di akhir bos. | Peralihan dari panel soal hitung ke panel rencana gali, disertai toast "Gali ke belakangnya". | ⏳ siswa |
| QTE | 4 soal hitung + QTE GALI. | Sesuai. | ✅ |
| Motivasi | Penutup memuaskan, checkpoint jauh bisa membuat frustrasi. | Checkpoint dipindah ke sapuan terakhir (permintaan j), jadi risiko frustrasi turun. Uji: lintasan dangkal 0,25(x − 1)(x − 6) kena −30, "Terlalu dangkal!", kembali ke rencana. Setelah diperbaiki, Raja roboh. | ✅ (pratinjau) |
| Siswa lemah vs kuat | Lemah paling berisiko. | Umpan balik dan petunjuk gali biasa tersedia di checkpoint. Percobaan dihitung. | ⏳ siswa |
| Perangkat | Panel rencana dan kamera gali sudah teruji. | 1366×768 dan 360×670 tanpa galat. | ✅ |

**Pelajaran untuk kerangka:** checkpoint sebaiknya berada di soal yang gagal, bukan di awal rangkaian. Mengulang soal yang sudah benar tidak menambah latihan, hanya waktu.

### 2026-12-05 · Lompat sebelum bersentuhan (jawaban benar)

**Perubahan:** atas permintaan j, kalau jawabannya benar petualang mulai melompat saat Raja masih ±3,7 satuan jauhnya, bukan saat Raja sudah menempel. Lompatan dibuat lebih tinggi (3,6 satuan, 0,7 dtk), dan Raja menembus dengan kecepatan tetap 10,4 satuan/dtk, sehingga melewati petualang tepat di puncak lompatan. Jawaban salah atau terlambat tidak berubah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Umpan balik | Jawaban benar harus terlihat benar-benar menghindar. | Diukur di pratinjau: selama Raja berjarak < 1,5 satuan dari petualang, kaki petualang selalu ≥ 2,82 satuan, di atas kepala Raja (±2,6). Ini berlaku untuk kelima terjangan. Sebelumnya kakinya hanya 1,9. | ✅ |
| QTE / waktu | Tidak berubah. | Fase dengan semua jawaban benar: ±22 dtk. | ✅ |
| Perangkat | Lompatan tinggi harus muat di layar. | Puncak y ≈ 3,6 + tinggi sprite 2 = 5,6, masih di bawah tepi atas 7,9 di 1366×768 dan 360×670. | ✅ |

**Pelajaran untuk kerangka:** "tidak tumpang tindih" sebaiknya diukur dengan koordinat (jarak dan tinggi), bukan hanya dari tangkapan layar.

### 2026-12-05 · Amukan Terakhir tanpa cakaran raksasa

**Perubahan:** atas permintaan j, gaya `tembus` tidak lagi meluncurkan cakaran raksasa. Kini Raja sendiri yang menerjang menembus petualang. Pesan kena diubah menjadi "Terjangan Raja Kobold mengenaimu". Pilihan proyektil tajam A/B/C dibatalkan.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Beban kognitif / perangkat | Layar lebih bersih, terutama di ponsel. | Di GIF 1366×768 dan 360×670 hanya ada Raja, petualang, dan kotak soal. Tanpa galat. | ✅ |
| QTE | Tidak berubah. | Waktu soal dan kerusakan sama. Saat terlambat, Raja menabrak menembus petualang (−12). | ✅ |
| Motivasi | Ancaman mungkin terasa kurang tajam. | Belum diamati pada siswa. | ⏳ siswa |

### 2026-12-05 · Soal bilangan negatif di Amukan Terakhir

**Perubahan:** `sekarat.soal: { waktu: 8 }` (Raja Kobold). Tombol HINDAR diganti soal pilihan ganda yang sama dengan soal tebas Level 2. Lima terjangan memuat keempat operasi. Selama soal tampil, waktu melambat sehingga terjangan berlangsung ±8 dtk nyata (×1,75 di mode santai). Atas masukan j, Raja terus melaju tanpa berhenti dan tanpa ancang-ancang diam. Garis waktu soal sama dengan jarak cakar ke petualang. Jawaban benar membuat waktu kembali cepat, lalu petualang menghindar dalam gerak lambat saat cakar tiba. Jawaban salah, atau cakar tiba sebelum dijawab, berarti terkena −12, diikuti pembahasan dan jeda 2,6 dtk. Jawaban benar dalam setengah waktu dihitung "Sempurna". Kotak soal pindah ke atas arena supaya petualang dan Raja tetap terlihat.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | QTE kembali melatih bilangan negatif. | Pratinjau menampilkan −5 × 8, 18 : (−2), 15 − (−4), 6 + (−12), −54 : 9, dengan pengecoh tanda. | ✅ |
| Beban kognitif | Naik dibanding tombol timing, tapi soalnya sudah dikenal. | Panel soal sama dengan giliran tebas. Garis waktu diganti Raja yang mendekat. | ⏳ siswa |
| QTE | Bertambah 5 soal per bos. | Fase 5 soal, semua benar: ±24 dtk (dulu 21 dtk dengan tombol). Terlambat: ±10,6 dtk per terjangan. | ✅ |
| Motivasi/alur | Dramatis, tapi berisiko lambat. | Kalau dijawab cepat, Raja langsung menerjang. Belum diamati pada siswa. | ⏳ siswa |
| Siswa lemah vs kuat | Lemah bisa kena beruntun, kuat dapat "Sempurna". | Terlambat dan salah diuji dengan mode kebal: kena −12 dan pembahasan tampil. Tumbang tetap hanya mengulang fase ini. | ⚠️ |
| Perangkat | Panel sudah teruji. | 360×670 dan 1366×768 tanpa galat. Kotak soal di atas tidak menutupi aksi. | ✅ |

**Risiko yang perlu dipantau:** 8 dtk mungkin terlalu lama untuk siswa kuat dan terlalu singkat untuk siswa lemah. Bisa diatur lewat `soal.waktu`, atau pakai mode santai.
**Pelajaran untuk kerangka:** kotak soal di tengah bawah arena menutupi petualang pada fase aksi, jadi cek posisi overlay setiap kali soal dipakai di fase baru.

### 2026-12-04 · Gerak lambat untuk serangan kunci bos

**Perubahan:** opsi data baru `lambat: { mulai, skala, lama, pada }` untuk `sekarat` dan `amukan`. Dipasang di Amukan Terakhir Raja Kobold: `mulai 0,6`, `skala 0,4`, `lama 0,45`, `pada 'semua'`. Saat QTE mencapai 60% waktunya, waktu permainan melambat ke 0,4×. Layar diberi tepi gelap dan garis sinema tipis. Gerak lambat berlanjut 0,45 dtk waktu-permainan setelah menekan HINDAR (lompatan dan Raja yang menembus), lalu kembali normal dengan halus. Cakaran raksasa yang terhindar langsung lenyap, supaya Raja yang menembus terlihat jelas. QTE dinilai dalam waktu permainan.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral (tanpa soal). | Tidak ada soal yang berubah. | ✅ |
| Beban kognitif | Turun sedikit. | Lingkaran bergerak 2,5× lebih pelan di 40% akhir QTE. | ⏳ siswa |
| QTE | Lebih longgar dalam waktu nyata, ketepatan visual sama. | Jendela "bagus" ±0,2 dtk waktu-permainan = ±0,5 dtk nyata (dulu ±0,2). "Sempurna" ±0,09 → ±0,225 dtk nyata. Fase lebih panjang: 15,1 → 20,9 dtk untuk 5 terjangan (pratinjau). | ✅ (terukur) |
| Motivasi/alur | Naik, menghindar terlihat jelas. | Di GIF lompatan melewati Raja terlihat jelas. Belum ada reaksi siswa. | ⏳ siswa |
| Siswa lemah vs kuat | Lemah terbantu, kuat kurang tertantang. | Sesuai hitungan jendela di atas. Bisa disetel lewat `skala` atau `pada: [1, 5]`. | ⚠️ |
| Perangkat | Tidak menambah beban gambar, frame rate ponsel belum terukur. | 360×670 dan 1366×768 tanpa galat. Di arena pratinjau yang membesar/mengecil, tepi gelap kurang terlihat. | ⏳ perangkat |

**Risiko yang perlu dipantau:** Amukan Terakhir terlalu mudah (persentase "Sempurna" melonjak), dan 5 kali gerak lambat terasa bertele-tele. Bandingkan dengan `pada: [1, 5]`.
**Pelajaran untuk kerangka:** untuk perubahan waktu, nyatakan jendela QTE dalam detik nyata sebelum dan sesudah. "Waktu QTE tidak berubah" bisa menyesatkan kalau waktu permainan sendiri melambat.

### 2026-12-04 · Amukan Terakhir Raja Kobold: Tembus & Berbalik

**Perubahan:** `sekarat.gaya: 'tembus'` (hanya Raja Kobold). Petualang berdiri di tengah arena (x ≈ 4,4). Tiap terjangan Raja melesat lurus menembus petualang yang melompat, tergelincir di sisi lain, lalu berbalik dengan efek gepeng dan cincin debu, sehingga sprite-nya dicerminkan. Terjangan berikutnya datang dari arah sebaliknya, dan cakaran raksasa ikut dari sisi Raja. Petualang menoleh ke arah Raja. Sumbu dan grid tidak ikut dibalik. Jumlah terjangan (5), waktu QTE (1,0 → 0,72 dtk) dan kerusakan (−12) tidak berubah. Musuh lain yang punya `sekarat` (Level 3) tetap memakai gaya lama.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral: fase ini tanpa soal fungsi kuadrat. | Tidak ada soal baru, sumbu tetap (tidak ikut dicerminkan), jadi koordinat tidak membingungkan. | ✅ |
| Beban kognitif | Naik sedikit: arah datang berganti kiri/kanan. Tertolong karena QTE tetap di tengah petualang. | Lingkaran QTE tetap berpusat di petualang. Tanda "!" muncul di sisi Raja sebelum melesat. | ✅ |
| QTE | Tidak berubah. | Waktu QTE sama. Fase tembus 0,55 dtk berjalan bersamaan dengan lompatan mundur yang sudah ada. | ✅ |
| Motivasi/alur | Naik: Raja terasa lebih berbahaya dan dramatis menjelang roboh. | 5 terjangan bolak-balik, roboh menjauhi petualang (pratinjau). | ⏳ siswa |
| Siswa lemah vs kuat | Tidak berubah: hukuman dan waktu sama. | Sama. | ✅ |
| Perangkat | Raja di kiri harus tetap terlihat di 360×670. | Raja berhenti di x ≈ 0,1, di dalam arena di 360×670 dan 1366×768. Tanpa galat. Arena pratinjau masih membesar/mengecil tiap terjangan (masalah tata letak pratinjau yang sudah ada). | ⚠️ |

**Risiko yang perlu dipantau:** siswa yang menekan tombol karena melihat Raja (bukan lingkaran) bisa bingung saat Raja datang dari kiri.
**Pelajaran untuk kerangka:** untuk mengganti arah hadap musuh, cerminkan sprite saja. Mencerminkan dunia membuat sumbu dan grid melompat tiap kali. Ini sempat dicoba lalu diganti.

### 2026-12-04 · Bulan Sabit Bayangan Raja Kobold (serangan gali)

**Perubahan:** serangan gali Raja Kobold (Hentakan cakar bumi, Cengkeraman bumi) memakai `gali.gaya: 'bulan'`. Saat serangan diumumkan, Raja maju ke antara kedua lubang (x = lubang keluar − 1,3), sehingga lubang keluar berada di belakangnya. Wind up 1,2 dtk (pilihan j "Tarik Ayun + Bayangan Peringatan"): cakar ditarik ke atas, energi ungu mengumpul, layar meredup, siluet bulan sabit dan garis batas y = 5 dan y = −1 berkedip, lalu siluet tetap tergambar samar selama merencanakan. Saat menggali, setengah bulan sabit ungu (dengan 2 bayangan) menyapu dari Raja ke kiri, lalu bayangan ungu menetap di atas y = −1 selama jendela bahaya. Koefisien soal, batas y = −1, dan waktu QTE tidak berubah.

| Dimensi | Prediksi (briefing) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan: akar kedua di belakang Raja, titik terendah harus < −1. | Soal sama (0,5(x − 1)(x − 5) dan 0,5x(x − 4)), label kini "lubang keluar di belakang Raja". Raja berdiri di x = 3,7 dan 2,7, di antara akar. | ✅ |
| Beban kognitif | Naik sedikit (batas y = −1 harus jelas). | Garis y = −1 sudah ada ("batas tembus bulan sabit y = −1"), kini dipertegas garis ungu saat wind up. | ✅ |
| QTE | Tidak berubah. | Wind up diputar di fase rencana, bukan di QTE. | ✅ |
| Motivasi/alur | Muncul di belakang Raja memuaskan. | Serangan kejutan −10 terjadi tepat di belakang Raja (pratinjau). | ⏳ siswa |
| Siswa lemah vs kuat | Lemah berisiko terlalu dangkal. | Pesan "Terlalu dangkal!" lama tetap dipakai. | ⏳ |
| Perangkat | Bulan sabit 6 satuan harus muat di 360×670. | Kamera gali menampilkan y ≈ −4,5 sampai 1,5 di ponsel, jadi bulan sabit terpotong di atas. Bagian bawahnya (y = −1 sampai 0) dan garis batas tetap terlihat. Bola energi wind up tertutup toast selama ±1 dtk di ponsel. Di 1366×768 semua terlihat. Tanpa galat. | ⚠️ |

**Risiko yang perlu dipantau:** siswa di ponsel tidak melihat wind up (toast menutupinya). Pertimbangkan menunda toast untuk serangan ini bila guru melaporkannya.
**Pelajaran untuk kerangka:** efek setinggi arena (y sampai 5) pada serangan gali harus dicek dengan kamera gali, yang turun ke bawah tanah, bukan dengan kamera lompat.

### 2026-12-04 · Kelas jauh melompati kobold saat terdesak + arah proyektil musuh

**Perubahan:** pada serangan Desakan Cakar (Prajurit serangan 2–3, Cakar Raja), pemanah/penyihir tidak lagi menembak ke kaki kobold setelah mundur. Melompati musuh jadi prioritas: siswa menulis fungsi lompatan dari titik pijak melewati kobold di sumbu simetri ke titik cerminan "?" (alur, petunjuk, hukuman sama dengan pedang). Setelah mendarat, petualang berbalik (sprite dicerminkan) dan menembak punggung kobold lewat 4 soal QTE (+1 dtk per soal); panah/bola sihir terbang ke kiri dengan sprite dicerminkan, bukan diputar terbalik. Proyektil musuh yang bergerak ke kanan kini juga dicerminkan (sebelumnya selalu menghadap kiri; panah/baut/bulu terbalik atas-bawah). Permintaan pengguna.

| Dimensi | Prediksi (briefing sebelum kode) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan L2: kelas jauh ikut berlatih sumbu simetri dan cerminan titik pijak. | Soal lompatan sama persis dengan pedang (−0,4(x + 1)(x − 4), −0,75(x + 1,5)(x − 2,5), −0,25(x + 1)(x − 7)); titik "?" tetap tersembunyi. Lompatan "Rendah" kelas jauh tersambar di atas kepala kobold, sama seperti pedang. | ✅ kode; siswa ⏳ |
| Beban kognitif | Naik sedikit: aturan berganti dari fungsi = menembak ke fungsi = melompat. | Panel otomatis memakai label lompatan ("Fungsi lintasan lompatanmu", "Siap melompat!"), tanpa titik tangan. Panel "Cara bertarung" kelas jauh menyebut aturan ini. Apakah siswa bingung: belum diamati. | ⏳ |
| QTE | Porsi naik: 2–3 mundur + 4 tembak. | Sesuai: desakan 2–3 soal, lalu QTE lompat, lalu 4 soal tembak punggung (+1 dtk). | ✅ |
| Motivasi/alur | Naik: lolos dari pojok lalu tembakan punggung. | Rekaman: Pemanah Rimba vs Prajurit (1366×768) dan Penyihir vs Raja (360×670, termasuk ritual pemulihan) berjalan tanpa galat. | ⏳ |
| Siswa lemah vs kuat | Lemah: lompatan salah hanya kena cakar, desakan tidak diulang. | Diuji "Rendah": tersambar, lalu kembali merencanakan dari titik pijak. | ✅ |
| Perangkat | Proyektil berbalik terbaca di ponsel dan papan. | Panah ke kiri menghadap kiri dan berputar mengikuti lengkungan (diperbesar dari tangkapan 1366×768). 360×670 tanpa galat. Uji semua 12 jenis proyektil musuh ke kiri vs ke kanan: semua menghadap arah gerak. | ✅ |

**Risiko yang perlu dipantau:** siswa kelas jauh mengira titik tangan masih berlaku; tembakan punggung mendorong kobold ke tepi kiri arena (x ≈ −1) sehingga sprite terpotong di ponsel.
**Cara mengukur berikutnya:** saat uji kelas, catat berapa siswa kelas jauh yang memasukkan y = 1 (titik tangan) ke soal lompat desakan, dan jumlah percobaan dibanding siswa pedang.
**Pelajaran untuk kerangka:** sprite yang hanya diputar mengikuti kecepatan akan terbalik atas-bawah saat bergerak ke arah sebaliknya; cerminkan dulu, baru putar. Uji arah setiap proyektil di kedua arah setiap kali ada alur yang membalik posisi.

### 2026-12-04 · Terjangan Kilat Raja Kobold (animasi amukan)

**Perubahan:** terjangan amukan dan Amukan Terakhir Raja Kobold memakai gaya `amukan.gaya: 'kilat'` (pilihan pengguna dari 3 GIF). Sepertiga awal waktu QTE (35%) dipakai untuk ancang-ancang: Raja merunduk, bergetar, dan tanda "!" merah berkedip di atas kepala. Setelah itu Raja melesat lurus dengan kecepatan tetap, diikuti 3 bayangan merah dan garis kecepatan. Saat petualang menghindar atau terkena, debu tergelincir muncul di kaki Raja. Waktu QTE (1,0 dtk, Amukan Terakhir 1,0 → 0,72 dtk) dan saat cakar tiba tidak berubah. Musuh terbang (tukikan) tidak memakai gaya ini.

| Dimensi | Prediksi (briefing sebelum kode) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral (hanya tampilan). | Soal, titik pijak baru, dan lompatan balik kuadran II tidak disentuh. | ✅ |
| Beban kognitif | Sama, asal ada ancang-ancang yang jelas. | Ancang-ancang 0,35 dtk + "!" terlihat di 1366×768 dan 360×670 (tangkapan layar pratinjau). Efek tidak menutupi lingkaran QTE. | ✅ (tampilan); ⏳ siswa |
| QTE | Waktu tetap; ancang-ancang membantu siswa lemah bersiap. | Waktu QTE dan saat tiba sama persis (gerak tetap berakhir di u = 1). Apakah siswa lebih sering tepat waktu: belum diukur. | ⏳ |
| Motivasi/alur | Bos terasa lebih berbahaya. | Panjang giliran tidak bertambah. | ⏳ |
| Siswa lemah vs kuat | Lemah: risiko kaget. Kuat: tidak berubah. | Tanda "!" muncul sebelum Raja bergerak, jadi ada aba-aba yang jelas. | ⏳ |
| Perangkat | Bayangan perlu ringan di vivo Y21. | Siluet merah dibuat sekali per frame dan disimpan (tanpa `ctx.filter`). Tidak ada galat di 360×670 dan 1366×768. fps di vivo Y21 asli belum dicek. | ⚠️ |

**Risiko yang perlu dipantau:** siswa menekan HINDAR saat "!" muncul (terlalu cepat), karena kini ada aba-aba visual sebelum gerak. Catat berapa "Terlalu cepat" dibanding sebelum perubahan.
**Pelajaran untuk kerangka:** animasi baru yang menyentuh QTE sebaiknya mengubah *gerak* di dalam waktu QTE yang sama, bukan menambah waktu, supaya tingkat kesulitan tidak ikut berubah.

**Tambahan 2026-12-04 · Sabetan Tiga Garis (Desakan Cakar):** tiap soal mundur kini memunculkan tiga jejak cakar miring di depan Prajurit (putih → biru es) atau Raja (`warnaCakar`, emas → jingga), tumbuh 0,1 dtk lalu pudar (total 0,35 dtk), menggantikan percikan biru. Prediksi briefing: netral untuk ide kunci, durasi ≤ 0,6 dtk, efek tidak menutupi titik "?". Hasil: 0,35 dtk ✅. Jejak muncul di celah antara petualang dan kobold, jauh dari titik mendarat "?" ✅. Tidak ada galat di 1366×768 dan 360×670 ✅. Di 360×670, jejaknya kecil (sekitar 30 px) tetapi terbaca ⚠️. Apakah siswa menangkap arti "tergores" vs "mundur": ⏳.

**Tambahan 2026-12-04 · Sambar Melompat (cakar ke atas, Desakan Cakar):** saat lompatan desakan tersambar cakar, kobold meloncat kecil dengan cakar terangkat (sprite serang frame 0, `gb.hopK` 0,6), tiga garis gerak muncul di bawahnya, dan bintang benturan tampil di titik petualang terkena (0,4 dtk, warna `warnaCakar`). Lompatan yang benar tidak memicunya. Prediksi briefing: menguatkan umpan balik "kenapa kena", durasi ≤ 0,4 dtk, label sumbu tidak tertutup. Hasil: 0,4 dtk ✅. Label "sumbu x = …" dan titik (h, k) tidak tertutup di 1366×768 dan 360×670 ✅. Tanpa galat ✅. Temuan: dengan pratinjau "Rendah", petualang tersambar di dekat titik pijak (sabetan mendatar menyapu ke kiri), bukan tepat di atas kepala kobold. Bintang muncul di depan kobold, belum di atas kepalanya ⚠️. Apakah siswa mengaitkannya dengan "puncak terlalu rendah": ⏳.

**Tambahan 2026-12-04 · Sambaran tepat di atas kepala (disetujui j):** bila nilai lintasan di sumbu simetri < k − 0,22 (dan > 0), proyektil sabetan dan susulan tidak diluncurkan untuk lompatan itu. Kobold menyambar saat petualang melintas di x = sumbu, dengan pesan "di atas kepala … (x = h) lintasanmu hanya setinggi y = …, padahal celahnya y = k". Prediksi: menguatkan ide kunci (letak kena = sumbu = puncak), beban kognitif turun, kena ±0,3 dtk lebih lambat. Hasil: rekaman pratinjau "Rendah" Prajurit (360×670) dan Raja (1366×768) kena tepat di x = sumbu, tanpa galat ✅. Dari kode, lompatan benar tidak memicunya (syarat `!ok`) ✅. Setelah kena, petualang jatuh mundur dan sempat bertumpuk dengan sprite kobold ⚠️ (kosmetik). Apakah siswa lebih cepat memperbaiki a: ⏳.
**Revisi (permintaan j):** setelah tersambar, petualang terlempar melanjutkan lintasannya sendiri sampai tempat mendaratnya (akar lintasan siswa di kanan sumbu, bukan titik mendarat tersembunyi, jadi "?" tidak bocor), lalu giliran diulang dari titik pijak seperti biasa. Bertumpuk dengan kobold teratasi ✅. Damage hanya sekali ✅ (pengaman waktu habis dilewati saat terlempar).

### 2026-12-03 · Desakan Cakar: serangan jarak dekat kobold

**Perubahan:** Prajurit Kobold (serangan 2 dan 3) dan Raja Kobold (Cakar Raja, menggantikan Baut dari singgasana) mendapat serangan jarak dekat `desakan`. Kobold maju selangkah tiap soal QTE hitung cepat dan petualang mundur (2–3 langkah; salah = tergores −6, tetap mundur). Setelah terdesak, siswa menulis lompatan melangkahi kobold yang berdiri di sumbu simetri; titik mendarat ditandai "(?, 0)" dan dicari sebagai cerminan titik pijak (q = 2·sumbu − p). Lompatan tepat = serangan punggung (+1 detik per soal tebas). Kelas jauh: soal mundur menggantikan QTE hindar, sasaran = kaki kobold di sumbu. Ide mundur-maju dari pengguna; lompatan penutup dan titik tersembunyi usulan saya, disetujui pengguna lewat kartu keputusan. Rancangan + briefing: dok "Rancangan Serangan Cakar Kobold".

| Dimensi | Prediksi (briefing sebelum kode) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan L2: sumbu simetri dipakai terbalik (dari p dan sumbu ke q); akar negatif muncul dari langkah mundur. | Fungsi: −0,4(x + 1)(x − 4), −0,75(x + 1,5)(x − 2,5), −0,25(x + 1)(x − 7); skrip koefisien: tidak ada lintasan kembar di L1–L3. Petunjuk 1 tidak lagi memberi sumbu dari dua akar (akan membocorkan q), tetapi menyebut kobold = sumbu. Titik "?" terungkap hanya bila lintasan siswa melewati q (tidak di Sulit). | ⚠️ (kode ✅, siswa ⏳) |
| Beban kognitif | Naik sedikit: satu aturan baru (cerminan). | Panel memuat baris "x = sumbu · kobold di sumbu simetri" dan "(?, 0) mendarat (cari dengan simetri)"; garis sumbu putus-putus + label di arena. | ⏳ |
| QTE | Porsi naik (2–3 soal mundur + 4 tebas). | Giliran Desakan cakar ≈ 23 dtk dengan satu jawaban salah (GIF), soal tetap hitung cepat bilangan negatif. | ✅ |
| Motivasi/alur | Naik: tekanan lalu pelepasan (melompati kepala, serangan punggung). | Serangan punggung + toast tampil; kobold terdorong ke depan saat ditebas dari belakang. | ⏳ |
| Siswa lemah vs kuat | Lemah: salah mundur hanya −6, tidak reset. Kuat: akar pecahan −1,5. | Desakan tidak diulang saat lompatan meleset (hanya fungsi dicoba lagi). Serangan ke-3 sengaja memakai akar −1,5 (rencana awal sumbu negatif ditunda: arena hanya menampilkan x ≥ −1,8). | ⚠️ |
| Perangkat | Titik "?" harus terbaca di vivo Y21. | 360×670: legenda arena menutupi titik di tanah, jadi legenda disembunyikan di ponsel potret saat merencanakan (keterangan ada di panel). 1366×768: semua label terbaca. Smartboard asli belum dicoba. | ⚠️ |

**Revisi (permintaan pengguna, 2026-12-04):** cakar atas dihapus; lompatan lebih tinggi dari celah di sumbu kini kena damage jatuh (sama dengan aturan batas arena PR #30, tetapi ambangnya celah di atas kepala kobold). Prediksi: beban kognitif turun (satu aturan "terlalu tinggi = jatuh" untuk semua lompatan), ide kunci tetap (celah di sumbu = puncak). Hasil: pratinjau Tinggi pada Desakan cakar dan Cakar Raja memberi "Jatuh keras!" −25/−28 dengan umpan balik y di sumbu vs celah; Rendah tetap terkena cakar bawah. ✅ kode, efek ke siswa ⏳.

**Risiko yang perlu dipantau:** di Normal siswa bisa menggeser q sampai "?" terungkap tanpa menghitung cerminan; serangan punggung mendorong kobold ke kiri dekat tepi arena; giliran desakan lebih panjang daripada gelombang.
**Cara mengukur berikutnya:** saat uji kelas, catat berapa siswa yang menulis q benar pada percobaan pertama, berapa yang membuka petunjuk 2 (yang memberi q), dan waktu per giliran desakan vs serangan biasa.
**Pelajaran untuk kerangka:** fitur yang menyembunyikan informasi harus dicek terhadap semua tempat informasi itu bisa bocor (petunjuk otomatis, umpan balik, pratinjau, lintasan yang tergambar).

### 2026-12-03 · PR #34 · Tombol layar penuh

**Perubahan:** tombol "⛶ Layar penuh" di semua halaman (sebelah "◀ Level" di game, pojok kanan bawah gambar judul di layar pilihan level), dipasang oleh `bersama/papan-pintar.js`. Pilihan diingat antarhalaman dan dipasang lagi pada sentuhan pertama; keluar sendiri menghapusnya. Lebih besar (56 px) di mode papan pintar, ikon saja di ≤640 px, tersembunyi bila browser tidak mendukung.

| Dimensi | Prediksi (briefing sebelum kode) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral. | Tidak ada kode soal yang disentuh. | ✅ |
| Beban kognitif | Turun sedikit: bilah browser hilang, arena lebih tinggi. | Tidak bisa diukur di headless (tidak ada bilah browser). Tinggi kepala game tidak bertambah: 149/153 px (360×670), 64 px (1366×768), 50 px (1180×740), sama dengan sebelum. | ⏳ |
| QTE | Tidak berubah; risiko sentuhan pertama di halaman baru menggeser tata letak. | Sentuhan pertama di halaman baru biasanya kartu pembuka/menu, bukan QTE. Kode QTE tidak disentuh. | ⚠️ |
| Motivasi/alur | Terasa seperti aplikasi; guru tidak perlu menekan lagi tiap pindah level. | Playwright: menu → klik tombol → layar penuh; pindah ke Serangan Goblin → ketukan/sentuhan pertama memasang lagi; keluar lewat tombol → halaman berikutnya tidak masuk layar penuh. | ✅ |
| Siswa lemah vs kuat | Sama. | Tidak ada perbedaan. | ✅ |
| Perangkat | Smartboard paling diuntungkan; vivo Y21 ±130 px tambahan; iPhone tanpa tombol. | 360×670: ikon 42×44 px di samping "◀ Level", tanpa gulir samping. 1366×768 papan: tombol 56 px, tidak menutupi judul. Fallback webkit dan "tanpa dukungan → tanpa tombol" diuji dengan API tiruan. Browser bawaan Smartboard asli dan Chrome vivo Y21 belum dicoba. | ⚠️ |

**Risiko yang perlu dipantau:** browser bawaan panel Hisense menolak layar penuh (tombol tidak berefek); siswa menekan tombol secara tidak sengaja di ponsel lalu bingung kehilangan bilah alamat (keluar lewat gestur kembali).
**Cara mengukur berikutnya:** di Smartboard asli, tekan tombol lalu pindah level: apakah layar penuh kembali pada sentuhan pertama, dan berapa tambahan tinggi arena (bandingkan tangkapan layar); di vivo Y21, cek gestur kembali keluar dari layar penuh tanpa meninggalkan game.
**Pelajaran untuk kerangka:** fitur tampilan yang bergantung pada izin browser (layar penuh, getaran, suara) tidak bisa dibuktikan di headless; selalu catat sebagai ⚠️ sampai dicoba di perangkat asli.

### 2026-12-03 · PR #32 · Tingkat kesulitan Mudah / Normal / Sulit

**Perubahan:** pilihan Kesulitan di kepala layar Serangan Goblin.
- **Mudah:** tanpa mengetik. Slider untuk parameter bentuk soal (puncak a, h, k; akar a, x₁, x₂; umum a, b, c), tombol −/+, rumus tampil hidup. Level 1 hanya a. Bantuan memudar: setelah 2 serangan berhasil dengan slider, serangan berikutnya diketik sendiri (2 kali meleset → slider kembali). Musuh kalah tanpa petunjuk → tombol "Naik ke Normal".
- **Normal:** tidak berubah.
- **Sulit:** lintasan tidak digambar saat merencanakan dan saat QTE; tampil saat melompat/menembak, lalu jejak percobaan terakhir (merah) tetap terlihat sampai fungsinya diubah. Petunjuk hanya 1.
- Kunci guru `?kesulitan=mudah|normal|sulit` (tersimpan di perangkat, `?kesulitan=bebas` membuka). Waktu QTE tetap lewat Mode santai.

Briefing (desain) diposting di thread sebelum mengode; desain slider a, b, c dari pengguna diganti menjadi slider per bentuk ide kunci atas persetujuan pengguna.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Mudah: menguatkan bila slider mengikuti bentuk ide kunci (L1 a; L2 akar; L3 puncak), bukan a, b, c. Sulit: menguatkan, siswa wajib menghitung dari titik. | Slider mengikuti `Kc.kind`; L1 hanya a (letak tetap). Diuji: nilai benar tiap parameter selalu ada di daftar slider dan menghasilkan koefisien yang sama persis dengan soal (L1, L2, L3, kelas jauh terbang dan darat). Apakah siswa memakai ide kunci atau sekadar menggeser: belum diamati. | ⚠️ |
| Beban kognitif | Mudah turun (tanpa sintaks). Sulit naik (membayangkan grafik). | Mudah: 3 slider + rumus hidup di satu panel. Sulit: catatan mode di atas kolom fungsi menjelaskan kenapa lintasan tidak tampil. | ⏳ |
| QTE | Tidak berubah; waktu tetap lewat Mode santai. | Kode QTE tidak disentuh. | ✅ |
| Motivasi/alur | Mudah memberi rasa berhasil cepat; Sulit berisiko frustrasi, dikurangi oleh lintasan setelah melompat dan jejak percobaan terakhir. | Jejak merah tampil setelah meleset dan hilang saat fungsi diubah (tangkapan layar 1366×768). Rasa adil: belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah: Mudah sebagai pintu masuk, risiko bersembunyi dikurangi bantuan memudar. Kuat: Sulit memberi tantangan. | Playthrough otomatis L1 Mudah: serangan 1–2 slider, serangan 3 wajib mengetik, serangan 4 slider kembali. | ⚠️ |
| Perangkat | Slider di vivo Y21 sulit tepat tanpa −/+; Smartboard cocok untuk demo slider. | Tangkapan layar 360×670: slider + tombol −/+ 40 px muat; pilihan kesulitan satu baris dengan Mode santai (keterangan santai disembunyikan di ≤640 px). 1366×768 (lebar mode papan pintar): panel kanan muat tanpa gulir. Smartboard sungguhan belum dicoba. | ⚠️ |

**Risiko yang perlu dipantau:** semua siswa memilih Mudah (guru bisa mengunci); slider a kelas jauh memuat pecahan seperti −5/32 yang mungkin membingungkan; Sulit membuat bos lebih lama karena lebih sering meleset (ritual/reset).
**Cara mengukur berikutnya:** saat uji kelas, catat kesulitan yang dipilih tiap siswa, jumlah percobaan per serangan per kesulitan, berapa siswa menekan "Naik ke Normal", dan berapa giliran mengetik di Mudah yang berhasil pada percobaan pertama (catatan pertarungan kini menyebut jumlah lintasan slider/diketik/tanpa grafik).
**Pelajaran untuk kerangka:** untuk fitur yang mengganti cara menjawab, uji bahwa jawaban benar *bisa dicapai* lewat kontrol baru di semua bentuk soal (pecahan, cermin kiri, kelas jauh), bukan hanya bahwa UI-nya tampil.

### 2026-12-03 · PR #30 · Damage jatuh untuk lompatan terlalu tinggi

**Perubahan:** lompatan (kelas pedang, bukan gali, bukan tembakan kelas jauh) yang puncaknya di atas **y = 8** tidak lagi dihentikan panah susulan. Petualang terbang keluar layar mengikuti fungsinya (panah merah di tepi atas menunjukkan tingginya), jatuh bebas setelah melewati titik mendarat, lalu terkena damage jatuh sebesar damage serangan musuh itu. Kolom rumus memberi peringatan "puncaknya lebih tinggi dari batas arena y = 8" saat siswa mengetik. Umpan balik: "Jatuh keras!" + puncak lintasan siswa + puncak yang seharusnya. Batas y = 8 sengaja tetap (bukan tepi layar) supaya adil antarperangkat; garis "batas langit" hanya tergambar bila layar cukup tinggi untuk memperlihatkannya.

| Dimensi | Prediksi (briefing sebelum kode) | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan: L1 \|a\| terlalu besar = terlalu tinggi; L3 puncak (h, k) punya akibat langsung. Lintasan benar tidak pernah kena aturan. | Puncak lintasan aman semua musuh: L1 maks 5,5, L2 4,5, L3 4,5 (termasuk serangan amukan), jauh di bawah 8. Umpan balik menyebut puncak siswa dan puncak yang benar, misalnya (4, 27) vs y = 2,25. | ✅ (bagian kode); efek ke siswa ⏳ |
| Beban kognitif | Naik sedikit: satu aturan baru, tetapi terlihat langsung. | Ditambah peringatan saat mengetik, jadi siswa tahu sebelum melompat. Angka 8 tidak terlihat di grid (grid sampai 7) di ponsel dan papan pintar; hanya disebut di teks. | ⚠️ |
| QTE | Tidak berubah. | QTE lompat sama; nilai SEMPURNA tetap muncul walau lompatannya terlalu tinggi. | ✅ |
| Motivasi/alur | Umpan balik lebih jelas, hukuman tidak bertambah. | Damage jatuh = damage serangan musuh (−25 Goblin Pemanah, −22 Kelelawar Gua), tidak dobel. Giliran salah lebih lama ≈0,5–1,5 dtk karena animasi jatuh (makin tinggi makin lama). | ✅ |
| Siswa lemah vs kuat | Lemah terbantu karena penyebab disebut; kuat tidak berubah. | Belum ada data siswa. | ⏳ |
| Perangkat | Tepi atas sudah diukur; panah penanda harus terbaca di ponsel. | Tepi atas: y ≈ 7,9 di 360×670, 740×300, 1366×768 (papan), 1280×700. Panah + label "y = 10,7" terbaca di 1366×768; di 360×670 label menempel ke bilah nyawa (masih terbaca, sempit). | ⚠️ |

**Risiko yang perlu dipantau:** siswa sengaja melompat tinggi demi animasi terbang (hitung berapa yang mengulang lompatan tinggi > 1 kali); peringatan saat mengetik bisa membuat siswa mengoreksi tanpa menghitung puncak.
**Cara mengukur berikutnya:** saat uji kelas, catat berapa siswa yang memperbaiki \|a\| atau k pada percobaan berikutnya setelah "Jatuh keras!"; uji label panah di vivo Y21 asli.
**Pelajaran untuk kerangka:** ukur dulu batas tampilan di tiap perangkat sebelum membuat aturan "di luar layar"; aturan berbasis layar harus memakai angka dunia yang tetap supaya adil di ponsel dan papan pintar.

### 2026-12-03 · PR #28 · Kelas jauh menggali saat skill area bos (retrospektif)

**Perubahan:** saat bos memakai serangan area (`jenis: 'gali'`: Dukun, Kepala Goblin, Raja Kobold, Gargoyle, Griffin), pemanah/penyihir tidak lagi membidik, tetapi menggali terowongan seperti pedang (fungsi terowongan + QTE gali), lalu muncul dengan serangan kejutan dan menembak dengan 4 soal QTE serang.

*Prediksi ditulis setelah perubahan selesai, jadi entri ini contoh format, bukan prediksi yang diuji secara adil.*

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Menguatkan: soal gali bos tetap melatih ide kunci level (L1 tanda a lembah vs bukit, L2 bentuk akar, L3 bentuk puncak). Kelas jauh kini juga berlatih "tetap di bawah batas", bukan hanya "melewati sasaran". | Soal terowongan sama persis dengan kelas pedang; diuji di Raja Kobold dan Gargoyle. Belum ada data siswa. | ⚠️ |
| Beban kognitif | Naik sedikit: siswa kelas jauh harus berganti aturan di tengah pertarungan (bidik dari tangan ↔ gali tanpa titik tangan). Tertolong karena aturan gali sudah dikenal dari kelas pedang (kelas jauh baru terbuka setelah Griffin). | Panel "Cara bertarung" dan label panel berganti otomatis (`jauhTembak()`). Apakah siswa bingung titik tangan hilang: belum diamati. | ⏳ |
| QTE | Porsi QTE giliran gali naik: 4 soal serang (bukan 3 hindar). Seimbang dengan pedang. | Sesuai rancangan: gali → kejutan → 4 soal tembak. | ✅ |
| Motivasi/alur | Naik: serangan kejutan dari bawah tanah terasa sebagai hadiah, variasi giliran mengurangi kebosanan kelas jauh. | Kejutan −8/−10 tampil, alur penuh L2 berjalan tanpa error. Rasa "seru" belum diamati. | ⏳ |
| Siswa lemah vs kuat | Lemah: tidak lebih sulit karena gali sudah dikuasai di pedang; terowongan salah = terkena lalu kembali ke rencana (tidak reset). Kuat: variasi kecil saja, tantangan matematika tidak naik. | Terowongan salah → terkena dan kembali ke rencana (diuji). | ⚠️ |
| Perangkat | Tidak berubah: memakai UI gali yang sudah ada. | Tidak diuji ulang di 360×670 / 1366×768 untuk PR ini. | ⏳ |

**Risiko yang perlu dipantau:** siswa kelas jauh lupa bahwa titik tangan tidak berlaku saat menggali; 4 soal QTE setelah gali membuat giliran bos lebih panjang daripada giliran tembak biasa.
**Cara mengukur berikutnya:** playthrough Raja Kobold kelas jauh di 360×670 dan 1366×768 (tangkapan layar panel saat berganti aturan); saat uji kelas, hitung berapa siswa yang memasukkan titik tangan pada soal gali.
**Pelajaran untuk kerangka:** uji perangkat sering terlewat untuk perubahan "hanya alur"; masukkan cek 360×670 dan 1366×768 ke setiap perubahan yang mengganti isi panel.

### 2026-12-18 · Duel Pertama: kombo maks 8 + ULTIMATE (charge 3 soal)

Permintaan j: kombo maksimal 8×; saat penuh ada opsi serangan "ultimate". Charge = 3 soal QTE, tiap soal benar menaikkan aura satu tingkat dan membuka satu aksi (terjang kiri → kanan, terjang kanan → kiri, meteor parabola). Aturan dari kartu keputusan j: QTE tebasan benar +1 kombo, **QTE salah → kombo kembali ke 0**. Damage 15/15/30 (usulan Claude). HP goblin dinaikkan 90 → 120 (asumsi Claude) supaya ultimate sempat dipakai: tanpa ultimate perlu 12 tebasan (3 serangan sempurna), dengan 8 tebasan beruntun + ultimate penuh goblin kalah di serangan ke-3.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci (a) | Tidak berubah: tombol ULTIMATE hanya muncul setelah lompatan benar, jadi pilihan fungsi tetap gerbangnya. Meteor menampilkan lintasan parabola putus-putus + label y = a(x − h)² + k sebagai pengingat bentuk. | Sesuai rancangan, diuji di 3 serangan (termasuk batu). Apakah siswa memperhatikan label: belum diamati. | ⏳ |
| Beban kognitif | Naik sedikit saat memilih Tebas/ULTIMATE (satu keputusan tambahan); soal charge sama jenisnya dengan QTE tebas. Impact frame (layar dua warna 70–80 ms) bisa mengagetkan. | Panel pilihan dan charge muat tanpa gulir di 360×800, 800×360, 1180×740; mode ketik tetap 0 gulir di 5 ukuran. | ⚠️ |
| QTE / hitung cepat | Naik: aturan "salah → 0" membuat ketelitian tiap soal penting; 8 benar beruntun = latihan bilangan negatif yang lebih panjang. | Kombo naik/turun sesuai aturan (uji main penuh: kombo 8 tercapai setelah 2 serangan sempurna). | ✅ |
| Motivasi | Naik untuk siswa kuat: ultimate terasa sebagai hadiah dengan aura dan 3 aksi. | Animasi lengkap berjalan, GIF dari game. Rasa "seru" belum diamati. | ⏳ |
| Siswa lemah vs kuat | Risiko: dengan "salah → 0", siswa lemah jarang mencapai 8 sehingga ultimate menjadi milik siswa kuat; HP goblin yang lebih tinggi membuat duel lebih panjang (siswa yang salah lompat sekali tiap serangan tetap selamat setelah 3 serangan, 75 kerusakan). Charge yang salah hanya melewati aksinya, tidak menghukum. | Semua pola charge (111, 011, 001, 010, 101, 000) diuji tanpa error; aksi yang dilewati diganti langkah kilat ke sisi yang benar. | ⚠️ |
| Perangkat | Angka kombo: penjumlahan bersusun (15 + 15 + 30 = 60) bila kanvas ≥ 700 px (papan pintar, laptop), TOTAL di atas goblin di ponsel, sesuai keputusan j 2026-12-15. Frame dash/pose meteor native (piksel 2× lebih kasar dari pendekar rinci). | Diuji headless di 360×800, 800×360, 1180×740. Belum di vivo Y21 dan Smartboard asli. | ⏳ |

**Risiko yang perlu dipantau:** berapa siswa yang pernah mencapai kombo 8 (jika hampir tidak ada, longgarkan jadi "salah −2"); siswa memilih Tebas biasa karena takut soal charge; impact frame berkedip di papan pintar besar.
**Cara mengukur berikutnya:** saat uji kelas catat kombo tertinggi tiap siswa dan pilihan Tebas/ULTIMATE; tanya 2–3 siswa apa arti label parabola saat meteor.
**Revisi 2026-12-18 (j):** setelah charge pendekar langsung menerjang dari pose charge (aura padam saat terjangan dimulai), tanpa kembali ke pose diam. Efek ke belajar: tidak ada; hanya kesinambungan gerak. Diuji pola 111, 011, 001 tanpa error.
**Revisi 2 (j):** jeda charge → dash dipersingkat lagi: soal charge terakhir benar 350 ms (sebelumnya 900 + 250), frame dash 0–1 (kuda-kuda) dilewati karena pose charge sudah menjadi ancang-ancang. Diuji pola 111, 100, 011 tanpa error.
**Pelajaran untuk kerangka:** aturan hadiah beruntun ("salah → 0") perlu dihitung dari sisi peluang siswa lemah mencapainya, dan HP musuh harus disetel ulang setiap kali sumber kerusakan baru ditambahkan.

### 2026-12-25 · Judul serangan tidak menutup label koordinat (Level 3)

Perbaikan kecil. Di ponsel tegak, judul seperti "Boulder Toss" menutup label "puncak (x, y)" yang dibutuhkan untuk menjawab. Sekarang judul bergeser ke tempat kosong terdekat (`gambarJudul()` di `duel-gunung/mesin.js`).

| Prediksi | Hasil |
|---|---|
| Siswa selalu bisa membaca puncak tanpa menunggu judul hilang. Risiko: judul melompat-lompat atau turun terlalu jauh. | Diperiksa dengan permainan otomatis sampai menang di 360x670: 8 judul menutup label sebelum perbaikan, 0 sesudahnya. Juga 0 di 740x360, 1366x768, dan 820x1080. Level 2 dan Co-op sudah 0 tanpa perubahan. Judul panjang ("ULTIMATE siap: katana") kadang turun ke bawah label dan menyentuh bar nyawa pendekar sebentar. Belum dicoba di perangkat asli atau bersama siswa. |

### 2026-12-25 · Bar boss tepat di atas arena

Permintaan j: di semua tampilan, bar boss berada tepat di atas arena dan di bawah baris atas. Sebelumnya bar ada di ujung atas layar; bar Ren digambar di dalam arena. Wajah boss di kiri bar dikaji dulu (24, 40, dan 52 px), lalu dipasang: lihat revisi di bawah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral | Soal dan angka combat tidak diubah | ✅ |
| Beban kognitif | Turun sedikit: nyawa boss menempel pada tempat bertarung | Jarak bar ke arena dari 40–45 px menjadi 3 px di Level 1–3. Apakah siswa lebih cepat membacanya: belum diamati | ⏳ |
| Hitung cepat | Sama | Waktu dan tombol tidak berubah | ✅ |
| Motivasi | Naik sedikit | Belum diamati | ⏳ |
| Perangkat | Arena tidak mengecil | Meleset sedikit: Level 1–3 berkurang 3–5 px di layar mendatar dan tetap di layar tegak. Level 4 berkurang 21–27 px di layar mendatar karena bar Ren dulu menimpa arena. Tidak ada guliran di 7 ukuran × 4 level dan 4 ukuran Co-op | ⚠️ |

**Diuji:** pertarungan sampai menang melawan Goblin Shaman, Werewolf King, dan Mountain Wyvern; bar Ren di fase ksatria, naga, dan berserk (kebal), serta Skyfall (tanpa bar). Belum diuji di vivo Y21, iPad, dan Smartboard asli.
**Revisi (j, 14.04 WITA): wajah boss 40 px di kiri bar, nama tetap di dalam bar merah.** Wajah dipotong dari potret dan sprite yang ada; wajah Ren mengikuti wujudnya. Tinggi bar 40 px (ponsel tegak 36, ponsel mendatar 30). Arena berkurang lagi 12–16 px di layar mendatar dan tetap di layar tegak; tetap tanpa guliran di semua ukuran. Wajah 52 px yang menonjol tidak dipakai karena menutup angka sumbu y di ponsel. Tanda batas fase dipendekkan supaya tidak menyentuh nama.
**Cara mengukur berikutnya:** di tengah pertarungan, minta siswa menyebut sisa nyawa boss dan catat apakah mereka mencarinya lebih dulu.

### 2026-12-25 · Angka 1–4 di pilihan jawaban (keyboard laptop)

Permintaan j: shortcut keyboard untuk pilihan di laptop, dengan angka kecil di tepi kiri atas. Level 1–3 sudah punya sebagian tombolnya tetapi tidak tertulis di layar; Level 4 dan latihan Level 1 belum.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral | Soal dan pilihan tidak diubah | ✅ |
| Beban kognitif | Turun sedikit; risiko angka terbaca sebagai bagian jawaban | Angka tidak menimpa isi tombol di 4 ukuran laptop × 2 layout × 4 level (jarak terkecil 1,6 px di 900x560, lainnya 7,6 px atau lebih). Apakah siswa salah baca: belum diamati | ⏳ |
| Hitung cepat | Lebih cepat dengan keyboard | Belum diukur bersama siswa | ⏳ |
| Siswa lemah | Salah tekan bisa diperbaiki | Level 1–3 ya (Enter menjalankan). Level 4 tidak: angka langsung menjawab, sama seperti klik | ⚠️ |
| Perangkat | Ponsel, iPad, Smartboard tidak berubah | Angka tidak tampil di simulasi layar sentuh 360x670, 740x360, dan 1180x820; ukuran tombol sama dengan dan tanpa angka | ✅ |

**Diuji:** Level 1, 2, dan 3 sampai menang serta empat bagian Level 4, dengan semua pilihan jawaban ditekan lewat tombol angka. Belum dicoba di laptop dan Smartboard asli.
**Cara mengukur berikutnya:** di kelas, bandingkan jumlah "waktu habis" siswa yang memakai keyboard dan trackpad, dan tanya apakah ada yang mengira angka kecil itu bagian dari jawaban.

### 2026-12-25: tanda jawaban benar di mode pratinjau

Untuk mempercepat review (permintaan j). Pilihannya di menu Pengaturan, bawaan Sembunyi, dan hanya ada di mode pratinjau.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Pengalaman siswa | Tidak berubah | Tanpa mode pratinjau, pilihan yang sengaja disimpan "Tampil" tidak memunculkan menu maupun tanda di Level 1–4, dua puzzle, dan Jejak Parabola | ✅ |
| Review lebih cepat | Tidak perlu menghitung tiap soal | Program menang di 15 pertarungan hanya dengan menekan jawaban bertanda. Waktu yang dihemat j: belum diukur | ⏳ |
| Tanda menunjuk jawaban yang salah | Risiko | 200 dari 200 soal bertanda diterima di Level 1–4; puzzle, Jejak Parabola, Co-op, dan Time Attack juga tanpa salah | ✅ |
| Perangkat | Tombol dan arena tetap | Letak dan ukuran sama di 360×670 dan 1366×768 (Level 4). Label untuk soal yang diketik sempat menutup judul soal di 800×360, lalu digeser ke atas arena | ⚠️ |

**Cara mengukur berikutnya:** tanyakan apakah tanda ✓ membantu saat guru membahas soal di papan pintar. Belum diuji di vivo Y21 dan Smartboard asli.

### 2026-12-25 · Layar penuh di menu Pengaturan

Permintaan j: mode layar penuh yang diatur lewat menu Pengaturan. Bagian "Layar penuh" (Aktif/Nonaktif, bawaan Nonaktif) menggantikan tombol ⛶ di lobby dan Level 1–3; Level 4 sebelumnya belum punya layar penuh. Mini Games dan Co-op belum punya menu Pengaturan, jadi tombolnya tetap.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Netral | Soal tidak disentuh | ✅ |
| Beban kognitif | Turun sedikit: arena lebih tinggi, satu tombol berkurang | Baris atas berkurang satu tombol. Arena bertambah hanya di layar mendatar | ⚠️ |
| Hitung cepat | Sama: ukuran layar berubah saat menu terbuka | Kode hitung cepat tidak disentuh. Ketukan pertama sesudah pindah halaman jatuh di percakapan atau layar mulai | ✅ |
| Motivasi | Naik sedikit | Belum diamati | ⏳ |
| Perangkat | Smartboard dan vivo Y21 paling diuntungkan | Tinggi arena Level 1–3 di simulasi: laptop 371 → 499 px, Smartboard 381 → 499 px. Meleset untuk vivo Y21 tegak: tetap 231 px karena dibatasi lebar; 130 px tambahannya masuk ke panel soal | ⚠️ |

**Diuji:** tiga ukuran layar, lobby ke Level 1–4 dan Parabola Puzzle, keluar sendiri, ditolak browser, tanpa dukungan. Belum diuji di perangkat asli.
**Bug lama yang ditemukan:** layar penuh kadang tidak kembali setelah pindah halaman, karena halaman baru masih membaca `display-mode: fullscreen` dari halaman sebelumnya dan mengira dirinya aplikasi terpasang.
**Cara mengukur berikutnya:** di Smartboard dan vivo Y21, aktifkan di lobby, masuk ke tiap level, dan catat apakah layar penuh kembali pada ketukan pertama.

### 2026-12-25 · Pintasan keyboard, tanda jawaban benar, dan layar penuh digabung

Ketiganya dibuat terpisah, lalu digabung dalam satu PR (permintaan j). Entri ini hanya mencatat efek gabungannya.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci, hitung cepat | Tetap | Soal, waktu, dan damage tidak diubah. 15 pertarungan Level 1–4 menang dengan menekan jawaban bertanda ✓, pilihannya lewat tombol angka | ✅ |
| Beban kognitif | Risiko angka 1–4 dan ✓ berebut tempat | Angka di kiri atas, ✓ di kanan atas. Di 900×560 Level 1, kotak ✓ menyentuh ujung rumus 1 px tetapi rumusnya tetap terbaca; hanya di mode pratinjau | ⚠️ |
| Perangkat | Tidak diprediksi: menu Pengaturan jadi lebih panjang | Isi menu tidak bisa digulir, sehingga pilihan terbawah keluar layar di 1366×768, 1180×820, dan ukuran lebih kecil. Diperbaiki, semua pilihan terjangkau di enam ukuran | ❌ |

**Belum diuji:** tombol Esc di layar penuh pada browser sungguhan, dan perangkat asli.
**Cara mengukur berikutnya:** di laptop, tekan Esc saat menu Pengaturan terbuka dalam layar penuh, lalu catat apakah menu dan layar penuh tertutup bersamaan.

## Percobaan: 4-2 di satu platform besar (Level 4)

Permintaan guru (2026-12-26): alur pertarungan 4-2 tidak natural; pakai satu platform besar supaya mekanisme boss Level 2 tidak banyak berubah. Gema Werewolf kini memakai urutan Werewolf King: Hunter's Mark, Crimson Volley, lalu fase cakar (Savage Lunge, Rending Claw, Gem Crusher, Rising Slash, Crescent Claw). Persamaan tetap dalam bentuk umum.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Alur | Setiap perpindahan punya sebab | Main otomatis di 360×670, 740×340, dan 1366×768: tokoh hanya berpindah lewat dorongan, hindaran, tebasan, dan lompatan. Pendapat siswa belum diamati | ⏳ |
| Ide kunci | Bergeser dari membaca tempat jatuh ke menyusun persamaan dari dua akar dan satu titik | Dua akar saja atau satu titik saja menyisakan dua pilihan di semua soal uji (`uji-skala.js`, 94.500 soal, 0 salah) | ✅ |
| Menebak tanpa menghitung | Mendekati acak | Memilih a terkecil benar 32–48% (sebelum diperbaiki 55–62%), masih di atas 25% | ⚠️ |
| Hitung cepat | Lebih banyak daripada versi lama | 12 hitungan untuk 5 persamaan bila semua tepat | ⚠️ |
| Siswa lemah | Risiko lebih sering tumbang | Simulasi: 63% tumbang di percobaan pertama, jauh di atas gema lain (±30%). Damage persamaan keliru diturunkan 12 → 8, menjadi 33%. Tumbang di fase cakar mengulang dari fase cakar | ⚠️ |
| Perangkat | Platform muat di ponsel dengan kamera bergeser | Tidak ada kesalahan di tiga ukuran. vivo Y21 dan Smartboard asli belum dicoba | ⏳ |

### 2026-12-26 · Level 4: pulau bergerak tiap giliran

Permintaan j: "Platform melayang dapat bergerak tiap giliran" (4-1, 4-3, 4-4 fase 2 dan 3), dengan arah "Menyamping + naik-turun". Pulau tempat pendekar berdiri hanya naik turun.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Tempat mendarat terlihat, tetapi pulau saja tidak menjawab soal | Setiap tempat mendarat yang ditawarkan punya pulau (16.200 soal, 0 salah). Tanpa aturan ini penebak benar sekitar 45% | ✅ |
| Menebak tanpa menghitung | Tidak naik | Arah + tinggi: Spirit Orb 72 → 67%, Skyfall akar 82 → 67%. Naik di terjangan naga (29 → 40%). Memilih \|a\| terbesar di Diving Orb naik 34 → 48% | ⚠️ |
| Ragam soal | Turun karena pengecoh harus muat di pulau | Jawaban berbeda: Spirit Orb 22 → 14, Diving Orb 16 → 8, Skyfall pertama 22 → 8. Batas a pengecoh dinaikkan 12 → 20 untuk mengembalikan sebagian | ⚠️ |
| Beban kognitif | Bertambah sedikit; gerakan selesai sebelum soal dijawab | Pulau diam selama soal di semua permainan otomatis. Pendapat siswa belum diamati | ⏳ |
| Hitung cepat | Tidak berubah | Tidak diubah | ✅ |
| Perangkat | Semua pulau terlihat di ponsel | Main otomatis di 360×670, 740×340, dan 1366×768 tanpa kesalahan. Pulau di x = ±5 pada fase berserk dan x = ±4 pada fase naga terpotong sebagian di ponsel. vivo Y21 dan Smartboard asli belum dicoba | ⚠️ |

### 2026-12-26 · Level 4-4 fase 1: satu platform utuh

Permintaan j: "1 platform utuh: 4-2, 4-4 fase 1". Ren memecah platform itu menjadi pulau saat berubah menjadi naga. Soal, damage, dan menu senjata tidak diubah.

| Dimensi | Prediksi | Hasil | Status |
|---|---|---|---|
| Ide kunci | Sama atau sedikit lebih kuat, karena pulau tidak menunjuk tempat mendarat | Prediksi ini terlalu optimistis: di versi sebelumnya pulau mendarat baru muncul sesudah dijawab, jadi tidak pernah memberi petunjuk. Soalnya sama, peluang menebak tidak berubah | ⚠️ |
| Beban kognitif | Turun, karena medannya lebih sederhana | Pendekar, Ren, dan crystal berdiri di lantai yang sama. Pendapat siswa belum diamati | ⏳ |
| Siswa lemah | Kehilangan patokan tempat mendarat | Angka sumbu x terbaca di atas platform di tiga ukuran layar | ⏳ |
| Perangkat | Risiko angka sumbu tertutup | Main otomatis di 360×670, 740×340, dan 1366×768 dengan ketiga senjata tanpa galat. vivo Y21 dan Smartboard asli belum dicoba | ⏳ |

## Pelajaran yang sudah terkumpul

- Menu yang bertambah panjang diuji sampai pilihan terakhir di layar pendek. Fitur yang lolos sendiri-sendiri bisa gagal sesudah digabung. *(gabungan tiga fitur)*
- Tombol keyboard bisa terlambat dan jatuh ke soal berikutnya. Bila satu tekanan langsung menjawab, beri jeda singkat sesudah soal baru muncul dan abaikan tombol yang ditahan. *(pintasan keyboard)*
- Ruang tambahan tidak selalu membesarkan arena: di ponsel tegak arena dibatasi lebar layar. Ukur per orientasi. *(layar penuh)*
- Elemen yang tadinya menimpa arena memakan tinggi arena bila dipindah ke luar. Ukur arena di tiap level, karena cara menggambarnya bisa berbeda. *(bar boss Level 4)*
- Layar menang diuji dengan isi terpanjang (semua kemampuan, saran, dan tombol latihan), bukan hanya hasil permainan sempurna. *(Level 3 tahap 4)*
- Pilihan yang jarang terbuka lebih sering disebabkan oleh medan daripada aturan pemilihan. Hitung dulu berapa tempat yang menyediakannya, baru ubah peluangnya. Serangan baru juga bisa menggusur serangan lama yang berisi soal kuadrat, jadi hitung keduanya. *(Level 3 tahap 3)*
- Teks yang menimpa arena diuji dengan musuh tertinggi (Mountain Wyvern di tebing) dan terpendek, di layar tegak dan mendatar. *(percakapan musuh)*
- Titik yang sudah tertulis di layar adalah petunjuk: bila hanya jawaban benar yang melewatinya, siswa cukup memasukkan titik itu. Buat semua pengecoh melewatinya. *(pilihan ganda Level 4)*
- Pengecoh yang disusun dengan rumus tetap membuat jawaban benar punya ciri tetap. Uji selalu cara menebak tanpa menghitung (a tengah, terkecil, terbesar, paling mirip pilihan lain, besar a kembar); hasilnya harus mendekati tebakan acak. *(pilihan ganda Level 1)*
- Bila teks menyuruh membaca sesuatu di gambar, periksa tangkapan layar bahwa hal itu benar-benar tergambar. *(akar di fase sihir)*
- Benda patokan (batu titik asal, bayangan, tokoh) juga informasi: bila angka lantai disembunyikan, sembunyikan patokannya. *(Origin Stone di Mirror Volley)*
- Bila beberapa siswa mengerjakan soal di satu layar, periksa apakah gambar milik satu pemain membocorkan jawaban pemain lain, dan apakah dua sentuhan bersamaan diterima. *(Co-op Werewolf King)*
- Bila jawaban salah tidak diulang tetapi langsung lanjut, hitung jumlah soal untuk siswa yang sering salah: fase yang hanya bisa dimajukan lewat persamaan benar menumpuk hitung cepat. *(Werewolf King)*
- Untuk kinerja, ukur dulu di mana waktunya habis: di game ini JavaScript hanya 5–6% waktu frame, sisanya menggambar piksel, jadi yang menolong adalah jumlah piksel dan frekuensi gambar, bukan memecah kode. Ukur dengan CPU diperlambat (vivo 6×, papan 4×) dan catat bahwa headless tidak memakai GPU. *(refaktor ringan)*
- Fitur yang bergantung pada posisi (sisi kiri/kanan) harus dicek terhadap alur nyata: dengan jumlah terjangan genap Raja selalu kembali ke kanan, jadi versi cermin tidak muncul tanpa mengubah jumlah terjangan. *(sapuan cermin)*
- Perubahan kecepatan waktu (gerak lambat) mengubah jendela QTE dalam detik nyata walaupun angka di data sama; selalu hitung ulang dalam detik nyata. *(gerak lambat)*
- Aturan yang bergantung pada "tepi layar" harus memakai koordinat dunia tetap (misalnya batas y = 8), karena tepi atas arena berbeda per perangkat (≈7,9 di ponsel dan papan pintar). *(PR #30)*
- Perubahan alur yang mengganti isi panel tetap perlu cek perangkat (vivo Y21 dan Smartboard). *(PR #28)*
- Fitur yang bergantung pada izin browser (layar penuh, getaran, suara) tidak terbukti di headless; tandai ⚠️ sampai dicoba di perangkat asli. *(PR #34)*
- Evaluasi monster (2026-12-02): lintasan kembar dan a ≈ −0,5 di semua musuh membuat matematika tidak naik level; selalu cek koefisien saat menambah soal.
- Kesalahan yang mahal (reset bos penuh, ritual) paling berisiko bagi siswa lemah; setiap perubahan yang menambah hukuman perlu jalan keluar. Ritual bertingkat dan checkpoint bos sudah diterapkan (2026-12-03).
- Untuk perubahan hukuman/nyawa: hitung kerusakan bersih per giliran untuk 0–4 jawaban benar sebelum dan sesudah. *(ritual bertingkat)*
- Fitur yang menyembunyikan informasi (titik "?") harus dicek di semua tempat yang bisa membocorkannya: petunjuk otomatis, umpan balik, lintasan yang tergambar, legenda yang menutupi titik. *(Desakan Cakar)*
- Sprite proyektil harus dicerminkan (bukan hanya diputar) saat bergerak ke arah sebaliknya; uji kedua arah setiap kali alur membalik posisi pemain atau musuh. *(lompatan kelas jauh)*
- Penilaian titik saja (f(x₁) = y₁, f(x₂) = y₂) tidak cukup: tambahkan syarat bentuk/fisik dan tampilkan nilai tepat (pecahan), lalu bedakan hukuman salah pembulatan dari salah konsep. *(validasi tembakan jauh)*
- Pengecoh pilihan ganda dinilai dengan penilaian mesin yang sama dengan jawaban siswa, dan diuji untuk semua serangan, kesulitan, dan kelas; kesalahan umum bisa kebetulan menghasilkan jawaban benar. *(pilihan ganda L1)*
- Aturan kena yang dilonggarkan (hitbox) perlu indeks tebakan: lebar jendela kena ÷ jendela inti, dan peluang penebak dalam batas percobaan, dihitung pada jawaban yang sudah memenuhi titik wajib. *(hitbox kelas jauh)*
- Kamera yang bergeser mengubah arti angka sumbu: jangkar ulang koordinat harus terlihat (grid memudar lalu titik pijak kembali di angka soal). *(latar bergeser Duel Pertama)*
- Boss bertingkat: uji kalah di setiap fase, karena titik simpan per fase adalah jalan keluar siswa lemah. *(Goblin Shaman Duel Pertama)*
- Hadiah beruntun (kombo) dihitung dari peluang siswa lemah mencapainya, dan HP musuh disetel ulang tiap kali ada sumber kerusakan baru. *(ultimate Duel Pertama)*
- Untuk fitur yang mengganti cara menjawab (slider, pilihan): uji bahwa jawaban benar bisa dicapai lewat kontrol baru di semua bentuk soal (pecahan, cermin kiri, kelas jauh), bukan hanya bahwa UI-nya tampil. *(PR #32)*
- Aturan gerak yang membatasi letak soal juga memangkas ragam soal. Hitung jumlah jawaban berbeda per jenis soal sebelum dan sesudah, bukan hanya gerakannya. *(gerak Level 4)*
- **Tampilan pertarungan mengalah pada koordinat soal.** Bar, angka damage, dan kombo digambar di bawah label titik; periksa soal yang titiknya rendah dan dekat kepala pendekar.
- Nilai soal yang dihitung dari properti opsional bisa menjadi NaN dan membuat soal level lain hilang tanpa pesan. Setelah menambah jenis soal, jalankan uji soal untuk semua lawan, bukan hanya lawan yang diubah. *(4-2 satu platform)*
- Benda yang menunjukkan tempat jawaban (pulau mendarat) harus ada untuk semua pengecoh, bukan hanya jawaban benar. Aturan itu memangkas ragam soal, jadi hitung jawaban berbeda per jenis sebelum dan sesudah. *(pulau bergerak Level 4)*
