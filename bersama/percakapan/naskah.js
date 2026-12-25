/* NASKAH PERCAKAPAN: sebelum dan sesudah tiap pertarungan. Hanya data; cara menampilkannya ada di percakapan.js.
   Aturan menulis:
   - Satu giliran paling banyak 14 kata, satu percakapan paling banyak 4 giliran.
   - Baris terakhir sebelum bertarung menunjuk ide kunci, tanpa menyebut angka jawaban.
   - Hal yang dicari disebut lengkap dan ditandai: *nilai _a_*, bukan "a". Satu tanda per giliran, tidak pernah angka jawaban.
     *…* = tebal berwarna, _x_ = variabel (huruf miring).
   - Dire Wolf, Mountain Hawk, dan Mountain Wyvern hanya bersuara, tidak berbicara.
   - Istilah di game: "crystal", "Origin Stone", "akar", "titik puncak", "a".
   Satu baris = [siapa, teks, wajah]. wajah hanya untuk Nenek: tenang, menjelaskan, petunjuk, bangga, khawatir, ayo. */
'use strict';
const NASKAH = {
  archer: {
    level: 1, nama: 'Goblin Archer', tempat: 'Halaman Nenek Parabela',
    sebelum: [
      ['archer', 'Ssst… cahaya batu itu terlihat sampai ke hutan.'],
      ['pendekar', 'Kenapa kamu mengintai halaman Nenek?'],
      ['archer', 'Perintah Shaman! Siapa pun yang membangunkan Origin Stone harus dihentikan.'],
      ['nenek', 'Tenang, sama seperti boneka jerami. Cari *kedua akar*: kakimu dan kakinya.', 'ayo'],
    ],
    sesudah: [
      ['archer', 'Aduh! Lompatanmu lebih tepat daripada panahku.'],
      ['pendekar', 'Siapa Shaman itu?'],
      ['archer', 'Pemimpin kami. Sejak ada batu ungu di tongkatnya, tidak ada yang berani membantah.'],
      ['nenek', 'Batu ungu… Pergilah ke hutan. Suaraku ikut lewat Origin Stone.', 'khawatir'],
    ],
  },
  petarung: {
    level: 1, nama: 'Goblin Petarung', tempat: 'Hutan Perbatasan',
    sebelum: [
      ['petarung', 'Berhenti! Jalan ini milik goblin!'],
      ['pendekar', 'Aku hanya mau bertemu Shaman.'],
      ['petarung', 'Lompat saja kalau berani. Golokku di bawah, jebakan di atas!'],
      ['nenek', 'Lewati celahnya. Dua akar dan satu titik cukup untuk mencari *nilai _a_*.', 'menjelaskan'],
    ],
    sesudah: [
      ['petarung', 'Kau lewat tepat di celahnya. Itu bukan kebetulan.'],
      ['pendekar', 'Bukan. Aku menghitung *nilai _a_* dari titik yang harus kulewati.'],
      ['petarung', 'Kalau begitu, hentikan Shaman. Batu itu membuatnya lupa pada kami.'],
    ],
  },
  shaman: {
    level: 1, nama: 'Goblin Shaman', tempat: 'Hutan Perbatasan', boss: true,
    sebelum: [
      ['shaman', 'Jadi kau yang membangunkan batu tua itu.'],
      ['pendekar', 'Crystal di tongkatmu bukan milikmu!'],
      ['shaman', 'Ksatria merah memberikannya padaku. Sekarang semua lengkungan tunduk padaku!'],
      ['nenek', 'Titiknya kini bisa ada di lereng, bukan di puncak. Cara mencari *nilai _a_* tetap sama.', 'petunjuk'],
    ],
    sesudah: [
      ['shaman', 'Kepalaku ringan… Batu itu terus berbisik, meminta lebih.'],
      ['pendekar', 'Siapa ksatria merah yang memberikannya?'],
      ['shaman', 'Ia tidak menyebut nama. Katanya, ia benci melihat sesuatu jatuh.'],
      ['nenek', 'Benci jatuh… Semoga dugaanku salah.', 'khawatir'],
    ],
  },
  direwolf: {
    level: 2, nama: 'Dire Wolf', tempat: 'Reruntuhan di Tebing',
    sebelum: [
      ['direwolf', 'Auuuuu!'],
      ['pendekar', 'Matanya merah, dan kalungnya berlambang mahkota.'],
      ['nenek', 'Ia bisa mendarat di kiri nol. Perhatikan *tanda akarnya*: −1 ditulis (_x_ + 1).', 'petunjuk'],
    ],
    sesudah: [
      ['direwolf', 'Hng…'],
      ['pendekar', 'Cahaya merah di matanya padam. Kamu lelah, ya?'],
      ['nenek', 'Cahaya itu berasal dari dalam kastil. Ikuti jejaknya.', 'tenang'],
    ],
  },
  moonguard: {
    level: 2, nama: 'Moon Guard', tempat: 'Reruntuhan di Tebing',
    sebelum: [
      ['moonguard', 'Berhenti. Raja sedang sakit dan tidak menerima tamu.'],
      ['pendekar', 'Biarkan aku menolongnya.'],
      ['moonguard', 'Tamu terakhir juga berkata begitu, lalu ia meninggalkan crossbow terkutuk itu.'],
      ['nenek', 'Kedua ujung perisainya sama jauh dari penjaga. Cari *ujung yang tertutup kabut*.', 'petunjuk'],
    ],
    sesudah: [
      ['moonguard', 'Punggungku terbuka, tetapi kau menahan pedangmu.'],
      ['pendekar', 'Aku datang untuk menolong rajamu, bukan melukai siapa pun.'],
      ['moonguard', 'Kalau begitu, masuklah. Kadang beliau masih mendengar suara kami.'],
    ],
  },
  raja: {
    level: 2, nama: 'Werewolf King', tempat: 'Reruntuhan di Tebing', boss: true,
    sebelum: [
      ['raja', 'Bulan ini milikku… atau milik crystal itu?'],
      ['pendekar', 'Yang Mulia, lepaskan crossbow itu!'],
      ['raja', 'Tidak bisa. Lari… sebelum ia menyuruhku menembak!'],
      ['nenek', 'Ia masih melawan dari dalam. Baca *kedua akar* bolanya, lalu tangkis.', 'khawatir'],
    ],
    sesudah: [
      ['raja', 'Sunyi sekali. Suara di kepalaku hilang.'],
      ['pendekar', 'Siapa yang memberi Yang Mulia crossbow itu?'],
      ['raja', 'Ren, ksatria merah. Ia menyebutnya hadiah persahabatan.'],
      ['nenek', 'Ren… Dulu ia muridku yang paling berbakat.', 'khawatir'],
    ],
  },
  hawk: {
    level: 3, nama: 'Mountain Hawk', tempat: 'Vertex Mount',
    sebelum: [
      ['hawk', 'Kiiik!'],
      ['pendekar', 'Ia menjaga sarangnya. Batu-batu di sini bergerak sendiri!'],
      ['nenek', 'Sambarannya turun lalu naik lagi. Cari titik terendahnya, lalu tentukan *tanda nilai _a_*.', 'petunjuk'],
    ],
    sesudah: [
      ['hawk', 'Kik.'],
      ['pendekar', 'Sarangmu aman. Aku hanya lewat.'],
      ['nenek', 'Batunya menjadi liar karena Vertex Crystal ada di puncak. Teruslah naik.', 'tenang'],
    ],
  },
  griffin: {
    level: 3, nama: 'Griffin', tempat: 'Vertex Mount',
    sebelum: [
      ['griffin', 'Pathfinder. Ren bilang kalian datang untuk merampas langitku.'],
      ['pendekar', 'Ren juga bilang crossbow terkutuk itu hadiah persahabatan.'],
      ['griffin', 'Kata-kata mudah dibuat. Buktikan dengan lompatanmu!'],
      ['nenek', 'Pijakannya berganti-ganti. Puncak dan satu pijakan cukup untuk menghitung *nilai _a_*.', 'menjelaskan'],
    ],
    sesudah: [
      ['griffin', 'Setiap lompatanmu jujur. Berarti Ren yang menipuku.'],
      ['pendekar', 'Kamu bukan satu-satunya.'],
      ['griffin', 'Naiklah. Penjaga gunung di puncak sedang kesakitan.'],
    ],
  },
  wyvern: {
    level: 3, nama: 'Mountain Wyvern', tempat: 'Vertex Mount', boss: true,
    sebelum: [
      ['wyvern', 'GRAAAAR!'],
      ['pendekar', 'Retakan di tubuhnya menyala. Ia menelan crystalnya!'],
      ['nenek', 'Dulu ia menggendong murid-muridku ke puncak ini. Tolong tenangkan dia.', 'khawatir'],
      ['nenek', 'Medannya akan berubah-ubah. Setiap kali berubah, hitung lagi *nilai _a_*.', 'petunjuk'],
    ],
    sesudah: [
      ['pendekar', 'Retakannya padam. Nek, tongkat tua ini milik siapa?'],
      ['nenek', 'Milikku. Kutancapkan di sini pada hari Ren gagal ujian.', 'khawatir'],
      ['nenek', 'Satu tanda minus terlupa, dan temannya cedera. Sejak itu ia membenci jatuh.', 'khawatir'],
      ['pendekar', 'Kalau begitu, kita jemput dia, Nek.'],
    ],
  },
  gemaShaman: {
    level: 4, nama: 'Gema Goblin Shaman', tempat: 'Kawah Mahkota',
    sebelum: [
      ['ren', 'Kau membawa ketiga crystal kepadaku. Terima kasih.'],
      ['pendekar', 'Goblin Shaman? Bukankah ia sudah pulih?'],
      ['nenek', 'Itu hanya gema, ingatan di dalam Curve Crystal. Shaman yang asli aman.', 'tenang'],
      ['nenek', 'Ren mengubah skala Origin Stone. Baca *skala barunya* dulu sebelum menghitung.', 'petunjuk'],
    ],
    sesudah: [
      ['ren', 'Satu gema padam. Crystalmu masih mengingat yang lain.'],
      ['pendekar', 'Aku juga masih ingat cara menghadapinya.'],
    ],
  },
  gemaRaja: {
    level: 4, nama: 'Gema Werewolf King', tempat: 'Kawah Mahkota',
    sebelum: [
      ['ren', 'Raja itu memanggilku sahabat. Lucu, bukan?'],
      ['pendekar', 'Ia sungguh mempercayaimu, Ren.'],
      ['nenek', 'Baca kedua akarnya, lalu kalikan faktornya sampai menjadi *bentuk umum*.', 'petunjuk'],
    ],
    sesudah: [
      ['ren', 'Satu salah hitung saja, dan kau akan jatuh. Kenapa tidak berhenti?'],
      ['pendekar', 'Kalau aku jatuh, aku hitung lagi.'],
    ],
  },
  gemaWyvern: {
    level: 4, nama: 'Gema Mountain Wyvern', tempat: 'Kawah Mahkota',
    sebelum: [
      ['ren', 'Di gunung itu aku belajar bahwa semua yang naik pasti jatuh.'],
      ['pendekar', 'Bukan jatuh yang salah, Ren.'],
      ['nenek', 'Baca titik puncaknya, lalu jabarkan kuadratnya menjadi *bentuk umum*.', 'petunjuk'],
    ],
    sesudah: [
      ['ren', 'Cukup dengan gema. Datanglah ke dalam kawah.'],
      ['nenek', 'Aku ikut bersamamu sampai akhir. Bawa dia pulang.', 'tenang'],
    ],
  },
  ren: {
    level: 4, nama: 'Ren', tempat: 'Kawah Mahkota', boss: true,
    sebelum: [
      ['ren', 'Curve, Root, Vertex. Bisakah kau menyatukan ketiganya?'],
      ['pendekar', 'Nenek menunggumu pulang, Ren.'],
      ['ren', 'Pulang? Aku sedang membuat langit tempat tidak ada yang jatuh!'],
      ['nenek', 'Cari *nilai _a_, _b_, dan _c_*. Kamu sudah mengenal semuanya. Aku percaya padamu.', 'ayo'],
    ],
    /* Sudah ada di game sebagai adegan Skyfall (duel-kawah/index.html). Disalin supaya cerita terbaca utuh. */
    sesudah: [
      ['pendekar', 'Kau memang jatuh, Ren. Tapi kali ini aku sudah menghitung tempat mendaratmu.'],
      ['renManusia', 'Dulu satu tanda minus membuat temanku cedera. Sejak itu aku berhenti menghitung.'],
      ['nenek', 'Kesalahan hitung bukan alasan berhenti menghitung. Pulanglah, Ren.', 'bangga'],
      ['renManusia', 'Codex utuh lagi. Izinkan aku mengajar, supaya tidak ada yang berhenti menghitung.'],
    ],
  },
};
if (typeof module !== 'undefined') module.exports = NASKAH;
