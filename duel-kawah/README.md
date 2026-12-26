# Level 4: Gema Ren (rancangan)

Dibuka dari papan Gunung Api di lobby (`lobby/daftar-level.js`, id `final`). Kemajuan per bagian disimpan di `permainan.duelKawah`; Skyfall tamat menulis `permainan.selesai.final`, yang dibaca lobby.

Di game setiap layar muat tanpa menggulir. `index.html?tinjau=1` membuka mode tinjau: halaman panjang, tabel kelipatan, dan tombol "Buka semua". Salinan di luar repo memakai `<html data-tinjau="1">`, yang juga menyembunyikan tautan ke lobby.

## Rumus

Gambar disusun dalam kotak: Y = AX² + BX + C. Bila 1 kotak = `sx` satuan mendatar dan `sy` satuan tegak:

- a = A · sy / sx²
- b = B · sy / sx
- c = C · sy

`sx` bebas. `Skala.syTerkecil` menghitung `sy` terkecil yang membuat ketiganya bulat, untuk serangan dan balasan sekaligus. Kelipatannya juga bulat. Bila sy = sx², a dan bentuknya tetap, b dikali sx, dan c dikali sx².

## Level kecil dan kunci

4-1 Gema Shaman, 4-2 Gema Werewolf, 4-3 Gema Wyvern, 4-4 Ren (tiga fase + Skyfall). Bagian terbuka setelah bagian sebelumnya tamat. Yang sudah tamat bisa diulang. Tombol "Buka semua" hanya ada di mode tinjau, dan tidak berlaku di luar mode itu. Mode pratinjau lobby (`../index.html?pratinjau=1`, `bersama/kemajuan.js`) juga membuka semua bagian dan tidak menulis kemajuan.

Tombol "Jawaban" di samping Lanjut (atau `?tinjau=1&kunci=1`) menandai jawaban benar dengan garis teal dan centang, juga di petunjuk Nenek dan hitung cepat. Hanya ada di mode tinjau; di game tandanya tidak ditulis ke halaman sama sekali.

## Tata letak

Soal selalu di bawah arena dengan urutan: tugas, persamaan serangan, pilihan, umpan balik, tombol. Persamaan tepat di atas pilihan supaya mudah dibandingkan. Hanya ponsel mendatar (tinggi sampai 500 px) yang berdampingan. Mode tinjau memakai tata letak yang sama, ditambah tabel kelipatan di bawah layar. `#main[data-mode]` = `G.mode`, dipakai CSS. Perkalian ditulis a(−4) dan 7 · (−3), tanpa ×.

## Serangan berjalan terus

Tiap gema mengikuti urutan jurus boss aslinya (`babak` dan `siklus` di `data-kawah.js`). Jawaban salah tidak diulang: serangan berikutnya datang dengan angka baru sampai salah satu nyawa habis.

Pendekar hanya berpindah karena serangannya sendiri, dan soal berikutnya dimulai dari tempat ia mendarat. Menembak dengan crossbow atau menjawab salah = tetap di pijakan. Pijakan hanya naik turun saat lawan terlihat menggerakkannya (Rising Peak Gema Wyvern). Pada fase berserk Ren hanya bergeser saat Origin Drift, dan sekali lagi saat terhuyung sebelum serangan terakhir; koordinat berubah walau pendekar diam.

Lawan juga hanya berpindah karena menyerang atau terpental. Ia menunggu di x = 5,5 atau −5,5 kotak (`RUMAH` di `soal.js`), tempat tetap supaya letaknya tidak membocorkan jawaban. `gambar.sisi` = sisi datangnya serangan (1 kanan, −1 kiri); lawan berganti sisi hanya bila serangan susulannya melewati pendekar. Karena itu soal berikutnya (`G.nanti`) sudah dibuat sebelum serangan susulan digambar.

Kamera: `jendela` di `soal.js` memilih jendela selebar ponsel yang memuat seluruh soal, dan `kamera` di `index.html` hanya bergeser bila jendela itu keluar layar. Di layar lebar kamera diam; di ponsel ia bergeser hanya saat lawan berganti sisi. `uji-skala.js` memeriksa bahwa tidak ada perpindahan tanpa alasan.

## Pilihan jawaban

Semua pilihan melewati titik yang sudah tertulis di layar (pijakan atau crystal), jadi memasukkan titik itu tidak menjawab soal; tempat mendarat atau puncak harus dibaca dari persamaan serangan. Bila tugas menyebut tinggi puncak, dua pilihan setinggi itu. Pada `naik`, `geser`, dan `akhir` dua pilihan melewati pijakan, karena dua lainnya mewakili sumbu lama atau akar bertanda salah. `uji-skala.js` memeriksa ketiganya. `salah` pada tiap pilihan berisi akibatnya, sambungan dari "Lengkungmu …".

## Hitung cepat dan nyawa

Nyawa hanya hilang di hitungan menghindar (`menghindar`: Hindari terjangan dan susulan lawan) dan pada persamaan yang keliru. Hitungan pada serangan pendekar sendiri (`hitungCepat`: Tebasan, Isi crossbow, ULTIMATE) tidak mengurangi nyawa. Katana dan crossbow: damage `pukulan.dasar` 28, atau 32 bila hitungannya benar (`pukulan.tepat`). ULTIMATE: crystal terisi hanya bila benar, keliru diganti soal baru.

28 dipilih dari simulasi: dengan 24, satu hitungan keliru sudah menambah satu persamaan, sehingga siswa lemah justru lebih sering tumbang. Jalankan `uji-combat.js` setiap kali angkanya diubah.

## Staff of Vertex

Dipakai di Boulder Toss, retakan sayap, dan Ren ksatria bila staff dipilih: serangan yang titik puncaknya harus dicari. Setelah persamaan tepat, dua soal Vertex Charge muncul **sebelum** pendekar melompat, karena sesudahnya puncak dan tempat mendarat tertulis di arena: sumbu simetri (−b dibagi 2a dari persamaan serangan), lalu titik cerminan pijakan. Pada retakan sayap puncaknya sudah disebut, jadi soal pertama diganti selisih x. Damage = `staff.dasar` + `staff.charge` tiap jawaban benar (24, 30, 36; 36 = Apex Critical). Charge yang keliru tidak mengurangi nyawa. Summit Dive adalah terjangan, jadi ditangkis katana.

Karena damage-nya berubah-ubah, nyawa Ren berserk ditahan di `sisaPenutup` sampai serangan terakhir, supaya soal penutup selalu muncul.

## Tukar senjata (Ren ksatria, versi coba)

Setiap serangan ksatria bisa dibalas dengan katana, crossbow, atau staff (soal jenis `tiga`, `GAMBAR.tiga` di `soal.js`). Serangannya selalu jatuh di kaki pendekar:

- Katana (`akar`): lompat ke akar asal serangan.
- Crossbow (`lontar`): bola dari crystal ke akar asal serangan.
- Staff (`pantul`): bola dari ujung tongkat (`TONGKAT`, 1 kotak di atas kaki) ke titik puncak serangan. Dari kaki, balasannya sama persis dengan serangannya.
- Staff pada serangan rendah (`isi`, aturan `rendah`, Ember Slash): puncak serangan tidak melebihi ujung tongkat, jadi staff hanya bisa Charge dan persamaannya adalah lompatan untuk menghindar.

Alur tiap giliran (`tampilAksi`): senjata giliran sebelumnya tetap dipakai (pertama kali katana) dan keempat persamaannya langsung tampil. Siswa memilih persamaan, lalu menekan aksi:

- **Serang**: seperti serangan lain di Level 4, termasuk hitung cepat dan serangan susulan.
- **ULTIMATE**: siap setelah ketiga senjata masing-masing pernah menyerang dengan tepat (Charge tidak dihitung). Damage bertambah `COMBAT.tukar.ultimate`, lalu crystal kosong lagi. Bila persamaannya keliru, crystal tidak hilang. Tidak berhubungan dengan ULTIMATE Ren berserk.
- **Charge** (hanya staff, di serangan mana pun): memakai persamaan yang sama dengan Serang, lalu dua hitungan charge menambah damage yang disimpan untuk serangan tepat berikutnya (`COMBAT.tukar.simpan`, tidak menumpuk). Ren tidak kehilangan nyawa dan tidak menyusul.

Senjata diganti lewat menu di ikon gear, kapan saja sebelum aksi ditekan. Membandingkan pilihan dua senjata bisa membocorkan jawaban, tetapi hanya bila kedelapan pilihannya dihitung: peluang katana dan crossbow naik dari 72% menjadi 90 sampai 95%, sedangkan mencocokkan angkanya dengan mata hanya berhasil 18 sampai 33% (menebak acak 25%). Karena cara itu lebih panjang daripada membaca serangannya, senjata tidak dikunci.

Serangan dan ketiga balasannya harus bulat pada satu skala, jadi skala ksatria memakai `TIGA` (sx boleh 1, |a| sampai 12). `TOLAK` di `soal.js` menjaga supaya jawaban crossbow dan staff tidak selalu berangka terkecil. Gerakannya ada di `serangTiga` (`gema.js`), dan Weapon Swap memakai `bersama/gear/`.

## Serangan pertama 4-1 dan 4-3

Serangan pertama 4-3 (`Panduan.susunPuncak`, disimpan sebagai `belajarPuncak`): x puncak dari −b dibagi 2a, y puncak, nilai a dari pijakan, lalu penjabaran bentuk puncak. Aturannya sama dengan 4-1.

Serangan pertama 4-1 dikerjakan bersama Nenek (`Panduan.susun`): akar serangan, nilai kurung di puncak, a, lalu penjabaran; siswa mengalikan a dan memilih sendiri. Tanpa kehilangan nyawa, dan jawaban salah boleh diulang. Muncul sekali (`belajar` di `permainan.duelKawah`), tetapi selalu muncul di mode tinjau.

## Sumbu yang pindah

Origin Stone (`bersama/origin-stone/`) ada di (0, 0) sejak 4-1. Di fase naga batu, sumbu x, dan angkanya naik bersama selama satu detik (`G.batu` = kotak yang belum ditempuh) sebelum soal muncul. Di fase berserk batunya ada di dada Ren.

Pada fase 2 dan 3 Ren, koordinat dihitung dari Origin Stone yang baru. `naik` = tinggi sumbu x di atas pijakan (kotak). Fase 2: hanya c berubah. Fase 3: Ren adalah titik asal, jadi b dan c berubah saat ia bergeser. Ia selalu di tengah layar; pijakan, pendekar, dan latar yang bergeser. Batu di dadanya digambar tepat di (0, 0) (`BATU` di `index.html`), dan sasaran di sayapnya ada di `RETAKAN` (`soal.js`). Ubah keduanya bila gambarnya diganti.

## Pulau yang bergerak

Berlaku untuk 4-1, 4-3, fase naga, fase berserk sesudah kebal, dan Skyfall (`berpulau`). 4-2 dan fase ksatria memakai satu platform besar (`lantaiUtuh` di `index.html`). Saat fase naga dimulai, Ren memecah platform itu menjadi pulau (`G.belah`, `platformPecah`); adegan ini dilewati saat mengulang setelah tumbang.

- Pulau hanya bergerak di awal giliran, sebelum soal bisa dijawab, lalu diam. Lawan yang menggerakkannya: Shaman merapal, Wyvern memakai Rising Peak, Ren mengangkat cakarnya.
- Pulau tempat pendekar berdiri hanya naik turun (4-3), tidak pernah bergeser ke samping. Pulau lain bergeser ke segala arah, tetapi tidak melewati pendekar.
- `pulau(o, lama)` di `soal.js` memberi tiga sampai empat pulau per soal (fase berserk kadang dua): pulau pendekar, satu pulau untuk **setiap** tempat mendarat yang ditawarkan keempat pilihan, dan pulau tambahan yang tingginya boleh berbeda. Jarak antarpulau paling sedikit `JARAK_PULAU` = 2 kotak. Tempat mendarat di pulau lawan (x = ±5) tidak diberi pulau baru.
- Pengecoh hanya boleh mendarat di tempat yang bisa diberi pulau, jadi melihat pulau saja menyisakan paling sedikit dua tempat. `utuh: true` di `data-kawah.js` membebaskan serangan dari aturan ini.
- `uji-skala.js` memeriksa semuanya.

## Skala yang berganti

Di semua bagian, skala bertahan satu siklus lalu berganti. Satu siklus = 2 soal (`SIKLUS_SKALA` di `data-kawah.js`), benar atau salah sama-sama dihitung. Sebelum soal pertama siklus baru, lawan meraung dan grid bergelombang 2,5 detik (`ubahSkala` di `index.html`, modul `../bersama/gelombang-skala/`). Gaya dan lamanya ada di `GELOMBANG`.

- Serangan penutup (`akhir`, `tolong`) tidak pernah mengganti skala.
- Origin Drift selalu soal kedua dalam siklusnya, supaya titik asal dan skala tidak berubah bersamaan. Saat mengulang tanpa fase kebal, hitungan siklus diteruskan dari soal yang dilewati.
- Soal ketiga tiap gema memakai gambar yang sama dengan soal kedua, dengan skala baru. Umpan balik menulis persamaan lama dan barunya.
- `rangkaian()` di `soal.js` memilih skala baru yang juga punya soal berikutnya, dari tempat mendarat maupun dari pijakan semula. Bila sangat jarang tidak ada, skala dibebaskan dan lawan tetap meraung.
- `uji-skala.js` memeriksa semua aturan ini.

## Fase kebal

Awal fase berserk. Ren tidak kehilangan nyawa dan pendekar hanya berpindah pijakan, tiga kali (`KEBAL` di `data-kawah.js`, paling banyak 3 karena pijakannya empat). Sebelum tiap lompatan Ren menaik-turunkan pijakan yang masih utuh, lalu Dragon Breath menghancurkan pijakan yang ditinggalkan. Lompatan ditentukan tiga titik: pijakan asal, celah api, dan pijakan tujuan. Jawaban salah = jatuh ke lava, kehilangan `lava` nyawa (`angka-combat.js`), lalu muncul di pijakan tujuan. Fase ini dilewati saat mengulang setelah tumbang. Bila semua lompatan tepat, `imbalanKebal` crystal ULTIMATE langsung terisi, jadi soal ULTIMATE berkurang sebanyak itu; isinya tetap ada setelah tumbang.

## Skyfall

Death throes Ren, fase keempat level 4-4, dibuka setelah fase berserk. Ren diselamatkan, bukan dibunuh. Tiga serangan (`selam`, `akar`, `puncak`) masing-masing mengembalikan satu crystal; soal terakhir (`tolong`) meminta siswa mencari tempat Ren jatuh lalu melompat ke sana, tanpa damage dan tanpa waktu, dengan petunjuk dari Ren. Tumbang = mengulang tanpa pembuka, crystal yang sudah direbut tetap ada. Pose tiap kalimat dialog ditulis di sebelah kalimatnya (`menolong` di `index.html`).

Cut-in Origin Eclipse memakai modul `bersama/cut-in`. Halaman coba memuat semua `../` dari foldernya sendiri.

## Gerak lawan

`gema.js` memindahkan pose dan urutan serangan boss Level 1–3 ke arena ini; soal, nyawa, dan damage tetap di `index.html` dan `angka-combat.js`. Ren ksatria, naga, dan Skyfall memakai cara yang sama dengan posenya sendiri (`POSE`); hanya fase berserk yang digambar di `index.html`. Lawan menunggu di `RUMAH` sampai soal dijawab, lalu bola, gelombang, batu, atau tubuhnya bergerak tepat di sepanjang persamaan soal (`SERANG`, satu fungsi per jenis soal). Jawaban salah memutar serangan yang sama sampai mengenai pendekar. Strip boss yang sudah diwarnai ada di `sprite/gema/`; strip pendekar dan efek dibaca dari `../duel-pertama/`, `../duel-werewolf/`, dan `../duel-gunung/`. Bila strip boss asli berubah, warnai ulang.

## 4-2 Gema Werewolf: satu platform besar

Alurnya mengikuti boss Level 2 (`werewolf.js`). Lantai datar di y = 0, jadi tidak ada pijakan yang berpindah.

- Fase crossbow (nyawa 240 → 160): Hunter's Mark dihindari, pilih persamaan Crimson Volley (`bola`), lalu tangkis tiga bola. Bila persamaannya keliru, hanya satu bola datang.
- Fase cakar: Savage Lunge (`terkam`) → Rending Claw dan Gem Crusher dihindari → Rising Slash dua tebasan → Crescent Claw (`sabit`), lalu berulang. Tumbang di fase ini mengulang dari fase cakar.
- Jenis soalnya memakai `luas: true` di `soal.js`: siswa mendapat dua akar dan satu titik (atau tinggi puncak). Dua pilihan memenuhi akar, dua memenuhi titik, satu memenuhi keduanya.
- Pendekar berpindah hanya karena shockwave, menghindar, atau menyerang; `tempatSerigala` memberi tahu `soal.js` di mana ia berhenti. Semua angkanya ada di `COMBAT.werewolf`.
- Crimson Frenzy dan pemurnian crossbow tetap hanya di Level 2.

## Berkas

- `skala.js`: mesin skala dengan pecahan eksak (`cari`, `syTerkecil`, `terapkan`, `dariPuncak`, `tulis`).
- `data-kawah.js`: empat level kecil dan urutan wajibnya (`LEVEL_KECIL`), bagian, babak, dan siklus jurus (`CHECKPOINT`), kelipatan yang boleh, dan batas besar angka. Ganti di sini.
- `soal.js`: menyusun rangkaian serangan (`rangkaian(cp).berikut(...)`): gambar, skala, dan empat pilihan (dua letak × dua nilai a).
- `uji-skala.js`: `node uji-skala.js [jumlah]`. Jalankan setiap kali data atau soal diubah.
- `angka-combat.js`: nyawa, damage, senjata, waktu, dan bantuan Nenek. USULAN, dipakai halaman coba.
- `panduan.js`: pertanyaan panduan Nenek dan soal hitung cepat.
- `uji-combat.js`: `node uji-combat.js` memeriksa angka itu dan memperkirakan seberapa sering siswa tumbang (peluang benarnya andaian).
- `gema.js`: gerak Gema Shaman dan Wyvern, serta gambar bersama ketiga gema. Spirit Orb muncul langsung di akar (`bersama/pusaran-arwah.js`, sama dengan boss Level 1), hanya setelah jawaban dipilih.
- `werewolf.js`: gerak dan urutan serangan Gema Werewolf (4-2).
- `sprite/`: pijakan memakai gambar Level 3, dan `shaman`, `raja`, `wyvern` hanya untuk kartu menu. `ksatria`, `naga`, `naga-terjang`, dan `berserk` sudah memakai desain Ren yang baru. Pose serangan (`ksatria-tebas-*`, `naga-angkat-*`, `berserk-raung`) dipilih `POSE` di `index.html`.
