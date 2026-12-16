/* =====================================================================
   Karakter pemain & senjata Serangan Goblin.
   Pemain memilih karakter di layar pembuka (tersimpan di perangkat), atau lewat ?karakter=<id>.

   SENJATA: aturan serangan tiap senjata.
     nama           teks di pemilih karakter
     jarak          'dekat' → petualang melompati serangan musuh dengan fungsi kuadrat, lalu menebas lewat
                    4 soal QTE; 'jauh' → menghindari serangan musuh lewat QTE hitung cepat (hindar), lalu
                    menyerang dengan menulis fungsi kuadrat lintasan proyektil (kena/meleset tergantung fungsi)
     kerusakan      nyawa musuh yang hilang tiap jawaban benar QTE serang (pedang 6). Senjata jauh hanya
                    memakai QTE serang untuk serangan bonus (musuh pusing) dan paksa menyerang (ultimate).
     kombo          kerusakan tambahan bila 4 dari 4 benar (pedang 4)
     tembak         (senjata jauh) kerusakan tembakan yang lintasannya tepat; QTE tembak sempurna +4,
                    terlalu cepat/telat ×0,6
     tambahanWaktu  detik tambahan per soal QTE (termasuk soal hindar)
     kataSerang     nama aksi di judul QTE (mis. 'Tebas', 'Panah')
     kataKena       teks setelah jawaban benar
     warnaPercikan  warna percikan saat musuh terkena
     kunci          (opsional) { level: 'level2', label, pesan } → senjata terkunci sampai level itu selesai
                    (localStorage 'permainan.selesai.<level>'; busur: level2, tongkat: level3). Kartu karakternya tampil abu-abu dengan gembok.
     proyektil      (senjata jauh) { tinggi: puncak lengkung parabola di atas garis lurus (satuan grafik),
                     lama: detik terbang, jeda: detik sebelum lepas, putar: ikut arah lintasan, jejak: warna jejak }
     hindar         (senjata jauh) di awal tiap giliran (dan setelah tembakan meleset) musuh menyerang dan
                    menembakkan proyektilnya satu per soal; jawab soal hitung cepat untuk menghindar.
                    { soal: jumlah soal, kerusakan: bagian dari kerusakan serangan musuh tiap soal salah/telat
                    (0,34 → serangan 30 memberi −10), bonus: kerusakan tambahan untuk tembakan berikutnya bila
                    semua soal hindar benar }. Saat musuh mengamuk, terjangannya (QTE HINDAR) menggantikan ini;
                    bila tembakan meleset saat amukan bercakar (Raja Kobold), musuh membalas dengan cakar jarak dekat
                    (soal mundur) sebagai ganti proyektil.

   KARAKTER: { id, nama, senjata, sprite?, deskripsi? }
     Gambar karakter dirakit di folder proyek karakter-petualang/ (karakter_data.py: gaya rambut,
     warna, ransel, senjata) lalu disematkan di atlas index.html sebagai baris '<sprite>_<animasi>'.
     sprite bawaan = id. Karakter yang sprite-nya tidak ada di atlas dilewati (muncul peringatan).
   ===================================================================== */
window.SENJATA = {
  pedang: {
    nama: 'Pedang', jarak: 'dekat', kerusakan: 6, kombo: 4, tambahanWaktu: 0,
    kataSerang: 'Tebas', kataKena: 'Tebasan masuk',
  },
  busur: {
    nama: 'Busur', jarak: 'jauh', kerusakan: 6, kombo: 4, tembak: 30, tambahanWaktu: 1,
    kunci: { level: 'level2', label: 'Kalahkan Raja Kobold', pesan: 'Selesaikan Sarang Kobold di Level 2: Busur Rimba tersimpan di gudang senjata kobold.' },
    kataSerang: 'Panah', kataKena: 'Panah tepat sasaran', warnaPercikan: '#e8d8a8',
    proyektil: { tinggi: 1.1, lama: 0.45, jeda: 0.1, putar: true, jejak: 'rgba(255,240,200,.5)' },
    hindar: { soal: 3, kerusakan: 0.34, bonus: 4 },
  },
  tongkat: {
    nama: 'Tongkat sihir', jarak: 'jauh', kerusakan: 5, kombo: 10, tembak: 34, tambahanWaktu: 0,
    kunci: { level: 'level3', label: 'Kalahkan Griffin', pesan: 'Selesaikan Puncak Griffin di Level 3: sihir dipelajari setelah menyaksikan peristiwa arcana di puncak.' },
    kataSerang: 'Sihir', kataKena: 'Bola sihir meledak', warnaPercikan: '#a8e8ff',
    proyektil: { tinggi: 2.4, lama: 0.6, jeda: 0.12, putar: false, jejak: 'rgba(120,210,255,.55)' },
    hindar: { soal: 3, kerusakan: 0.34, bonus: 4 },
  },
};

window.KARAKTER = [
  // baris pertama: laki-laki; baris kedua: perempuan (pemilih menampilkan 3 kolom)
  { id: 'petualang', nama: 'Petualang', senjata: 'pedang' },
  { id: 'rimba', nama: 'Pemanah Rimba', senjata: 'busur' },
  { id: 'penyihir', nama: 'Penyihir Muda', senjata: 'tongkat' },
  { id: 'putri_pedang', nama: 'Petualang Wanita', senjata: 'pedang' },
  { id: 'putri_busur', nama: 'Pemanah Wanita', senjata: 'busur' },
  { id: 'putri_sihir', nama: 'Penyihir Wanita', senjata: 'tongkat' },
];
