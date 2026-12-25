# Level 3 baru: Mountain Hawk, Griffin, Mountain Wyvern

Tiga pertarungan di puncak gunung untuk bentuk puncak y = a(x − p)² + q. Level 3 yang lama (`serangan-goblin/index.html?level=3`) tidak berubah.

| Lawan | Yang dilatih | Serangan |
| --- | --- | --- |
| Mountain Hawk | Membaca titik puncak dan tanda a, lalu memeriksa besar a (pilihan ganda) | Feather Volley, Dive Strike, Rock Shelter |
| Griffin | Menghitung a (mengisi tanda, pembilang, penyebut) | Sky Pounce, Talon Rush, Wing Gust, Cliff Retreat, Summit Tremor |
| Mountain Wyvern | Menghitung ulang a saat medan berubah | Boulder Toss, Rising Peak, Stone Barrier, Summit Dive, Crumble + Staff of Vertex |

## Aturan

- **Satu puncak untuk dua senjata.** Sasaran (p, q) sama. Katana memakai pijakan sebagai titik awal, crossbow memakai kristal di sumbu x, dan penandanya adalah cerminan kristal. Senjata yang tidak bisa dipakai ditampilkan mati beserta alasannya.
- **Pendekar hanya berpindah karena ada penyebab:** melompat untuk menyerang, terdorong, dibawa medan, atau melesat meraih tongkat. Soal berikutnya dimulai dari tempat ia berdiri.
- **Persamaan serangan yang salah:** lengkungnya digambar dan letaknya di x titik awal ditandai merah, pendekar gagal melompat, musuh sungguh-sungguh datang sampai menyentuh pendekar (`balasan`, 8 damage), lalu soal yang sama diulang dengan pilihan itu dicoret. Bila lengkung yang salah tetap sah dari pijakan, pendekar melompat dan mendarat di medan pertama yang kena, lalu mendapat soal baru.
- **Pilihan ganda 2 × 2:** dua puncak × dua nilai a. Dua soal pertama Hawk (`soalBaca`) memakai a dan −a; sesudahnya, juga di babak kedua dan penutup Staff of Vertex, kedua nilai a bertanda sama, sehingga siswa harus memeriksa titik awal.
- **Boulder Toss:** pertanyaannya selalu x batu di ketinggian pijakan. Batunya bisa tepat kena, lewat di atas kepala, atau jatuh di depan (`boulderKena`).
- **Griffin:** serangan sesudah Sky Pounce tidak memakai puncak yang sama. Soal pertamanya dipilih yang pecahannya paling sederhana.
- **Latihan sebelum bertarung** (`latihan.js`): tiga soal bentuk puncak sebelum Mountain Hawk (geser lengkung, baca puncak, tanda a), dan satu soal terpandu mencari a sebelum Griffin. Tanpa damage dan waktu, pilihan yang salah diperlihatkan akibatnya, bisa dilewati. Muncul sekali (`permainan.latihanPuncak.<lawan>`); "Tampilkan latihan lagi" di layar Pilih lawan mengulangnya. `?latihan=1` selalu menampilkan.
- **Damage selalu punya penyebab yang terlihat:** nyawa pendekar baru berkurang saat musuh, batu, pecahan, atau bulu sampai di badannya.
- **Dorongan searah:** `terdorong` tidak pernah berbalik arah. Wing Gust memilih arah lemparan yang sah dulu, lalu Griffin meniup dari sisi seberangnya, dari udara bila tidak ada tempat berdiri.
- **Summit Tremor:** tiap 2 siklus (1 siklus = serangan Griffin + serangan pendekar, `summitTremor.siklus`) kekuatan wyvern menggeser medan Griffin: tebing atau platform naik turun, batu melayang muncul atau runtuh. Tanpa damage, selalu di antara dua soal, dan tidak pada siklus yang sama dengan Wing Gust.
- **Tampilan kali** (keputusan j, sama di semua level): angka dengan angka memakai titik tengah berspasi, 7 · (−3); huruf dengan angka memakai kurung, a(−4). Karena itu titik tengah tidak dipakai sebagai pemisah di teks soal. Variabel x dan y ditulis miring berkait, dan hitungan tidak terpotong baris (`rapikanTulisan` di `mesin.js`).
- **Baca puncaknya** (`bacaSendiri`): melawan Griffin dan Wyvern, kira-kira tiap dua giliran serang, label puncaknya ditutup. Siswa membaca letaknya dari sumbu dan memilih y = a(x − p)² + q dari 2 × 2 pilihan (tanda p terbalik, q meleset satu), lalu baru menghitung a. Salah tidak memberi damage. Hanya bila sumbu y terlihat dan p bukan 0, supaya angkanya tidak tertutup musuh.
- **Rising Peak:** bukit sisi dan bukit wyvern bisa naik atau turun, dan jarak pijakannya 3 atau 4. `susunanBukit` hanya memilih ketinggian yang nilai a-nya rapi, dan diutamakan yang berbeda dari sebelumnya.
- **Talon Rush** bisa dari tanah atau dari udara bila pendekar berdiri di atas pijakan, dan tidak pernah dua siklus berturut-turut.
- **Pilihan senjata:** sasaran yang bisa diserang dengan kedua senjata didahulukan (`bebasSenjata`). Medan awal Griffin dipilih yang menyediakan sasaran seperti itu. Kamera babak keduanya berhenti di tengah kedua tebing (`tengahTebing`).
- **Kombo** (`COMBAT.kombo`): persamaan ±2, hitungan ±1 (hitung cepat, membaca puncak, penanda crossbow), penuh di 8. Melawan Hawk paling banyak 4. Terbawa ke lawan berikutnya selama halaman tidak ditutup, menjadi 4 setelah tumbang, dan tidak dipakai di penutup Staff of Vertex.
- **ULTIMATE** (`COMBAT.ultimate`): tombolnya muncul di soal katana saat kombo penuh. Persamaan benar → 3 soal charge (selisih x, selisih y, titik cerminan) → terjang, terjang balik, dan meteor di sepanjang lengkung persamaan itu. Damage 36 sampai 72. Persamaan salah → kombo turun ke 4.
- **Rekap** (`rekap.js`): soal yang benar pada percobaan pertama, per kemampuan. Di cerita disimpan di `permainan.duel.rekap.gunung` dan mulai lagi dari kosong saat melawan Hawk.
- **Tingkat di cerita:** ditanyakan sekali setiap cerita dibuka, kecuali alamatnya berisi `?kesulitan=`. Pilihan terakhir (`permainan.duel.tingkat`) dipakai bersama Level 1.
- **Bantuan isian:** setelah 2 kali salah, isian a diganti langkah hitung dan pilihan jawaban.
- Titik simpan di awal tiap babak. Penutup Wyvern tidak memberi damage.

## Sementara, mudah diganti

- Staff of Vertex memakai bentuk Puncak yang dipilih (`sprite/tongkat.png`, `sprite/pendekar-staff.png`). Urutan geraknya di `penutup` (`pertarungan.js`) masih usulan, dan belum ada pose lari dengan tongkat.
- Tempat mendarat setelah lompatan salah, dan Boulder Toss yang menanyakan titik jatuh (termasuk akibat salah saat batunya meleset), masih usulan.

## Berkas

- `angka-combat.js`: semua angka combat, satu baris per serangan, dengan pengali Mudah/Normal/Sulit.
- `soal.js`: medan, pijakan, dan pembuat soal. Tidak menyentuh kanvas.
- `kombo.js`: meteran kombo, soal charge, dan gerak ULTIMATE. `rekap.js`: rekap belajar dan pilihan tingkat.
- `latihan.js`: latihan bentuk puncak dan menghitung a. Dengan `?uji=1` tidak muncul, kecuali ditambah `?latihan=1`.
- `uji-soal.js`: `node uji-soal.js` menelusuri semua tempat yang bisa dicapai pendekar dan memeriksa tiap soalnya, termasuk persen soal yang tertebak tanpa menghitung. Jalankan setiap kali medan diubah. Semuanya ±3 menit; lebih cepat bila bagian `0`, `1`, `2`, dan `getar` dijalankan bersamaan (`node uji-soal.js 0`, dan seterusnya, ±1 menit).
- `pose.js`: letak jangkar tiap pose musuh (dibuat skrip).
- `mesin.js`: sprite, kamera, latar, panel. `pertarungan.js`: alur.
- Memakai `../bersama/gear/`, `../bersama/origin-stone/` (tetap di dasar gunung; langkah dihitung ke x puncak setelah `bantuanLangkah` kali salah), dan sprite pendekar dari `../duel-pertama/sprite/` dan `../duel-werewolf/sprite/`.

## Alamat

`?musuh=hawk|griffin|wyvern` (atau `?lawan=`), `?fase=2` (Wyvern juga 3), `?cerita=1` (lanjut ke lawan yang belum dikalahkan), `?kesulitan=mudah|normal|sulit`. Tanpa parameter: menu tiga lawan. Untuk uji: `?kombo=8` (mulai dengan kombo terisi), `?variasi=0..7`, `?cepat=1`, `?uji=1`.

Kemajuan di localStorage: `permainan.duelGunung` (JSON), `permainan.duel.<lawan>` = '1', dan `permainan.selesai.level3` = '1' setelah Wyvern.
