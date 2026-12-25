/* ===== Isi menu Pengaturan =====
   Satu blok = satu bagian menu, urutan di sini = urutan di layar. Hapus bloknya untuk menghapus bagiannya.
   Dua jenis: pilihan (pilihan + awal) dan elemen yang sudah ada di halaman (elemen: hanya tampil bila elemennya ada).
   Teks baru perlu entri di bersama/bahasa/kamus-umum.js. Semua kunci: README.md. */
{
  const diLevel = !document.querySelector('meta[name="permainan-lobby"]');

  Setelan.tambah({
    id: 'bahasa', nama: 'Bahasa', tanpaTerjemah: true, awal: 'id',
    pilihan: [{ nilai: 'id', nama: 'Indonesia' }, { nilai: 'en', nama: 'English' }],
    baca: () => Bahasa.kode, tulis: k => Bahasa.pilih(k),   // disimpan dan dimuat ulang oleh bersama/bahasa/bahasa.js
    yakinkan: () => diLevel && 'Level dimuat ulang dan pertarungan ini diulang. Ketuk sekali lagi untuk mengganti bahasa.'
  });

  /* Tata letak layar lebar. Gaya yang bergantung pilihan ini ditulis di <style data-layout="…"> atau <link data-layout="…">. */
  const layar = (panel, qte) => `<svg viewBox="0 0 96 60" aria-hidden="true"><rect width="96" height="60" fill="#16281f"/>${panel}<path d="M0 34H${qte ? 96 : 66}" stroke="#7a5a3a" stroke-width="3"/><path d="M24 32v-9M44 32v-9" stroke="#f1e3c6" stroke-width="5"/>${qte || ''}</svg>`;
  const kotak = (x, y, w, h, warna) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${warna}"/>`;
  Setelan.tambah({
    id: 'layout', nama: 'Layout', ket: 'Berlaku di layar lebar: laptop, iPad mendatar, dan papan pintar.', awal: 'melayang',
    tampil: () => Math.max(screen.width, screen.height, innerWidth) >= 1000,   // ponsel hanya punya satu layout
    pilihan: [
      { nilai: 'melayang', nama: 'Melayang', ket: 'Soal di bawah arena, hitung cepat di bawah petarung', gambar: layar('', kotak(15, 40, 38, 15, '#e8c040') + [18, 27, 36, 45].map(x => kotak(x, 46, 6, 6, '#17292e')).join('')) },
      { nilai: 'samping', nama: 'Panel samping', ket: 'Semua soal di kolom kanan, arena lebih tinggi', gambar: layar(kotak(66, 0, 30, 60, '#2f4c53') + [12, 23, 34, 45].map(y => kotak(70, y, 22, 7, '#e8c040')).join('')) }
    ],
    terapkan: v => {
      document.documentElement.dataset.layout = v;
      for (const g of document.querySelectorAll('style[data-layout], link[data-layout]')) g.media = g.dataset.layout === v ? 'all' : 'not all';
      dispatchEvent(new Event('resize'));   // arena mengukur ulang dirinya
    }
  });

  /* Layar penuh (bersama/layar-penuh.js). Nilainya keadaan layar yang sebenarnya, jadi keluar lewat Esc atau gestur kembali ikut mengubah pilihan ini. */
  Setelan.tambah({
    id: 'penuh', nama: 'Layar penuh', ket: 'Menyembunyikan bilah browser supaya game mendapat ruang lebih. Setelah pindah halaman, layar penuh kembali pada ketukan pertama.', awal: 'nonaktif',
    tampil: () => !!window.LayarPenuh && LayarPenuh.bisa,
    pilihan: [{ nilai: 'aktif', nama: 'Aktif' }, { nilai: 'nonaktif', nama: 'Nonaktif' }],
    baca: () => window.LayarPenuh && LayarPenuh.aktif() ? 'aktif' : 'nonaktif',
    tulis: v => v === 'aktif' ? LayarPenuh.masuk().then(jadi => jadi ? '' : 'Browser ini menolak layar penuh.') : LayarPenuh.keluar()
  });
  addEventListener('layarpenuh', () => Setelan.segarkan());

  /* Adegan cerita (bersama/adegan/). Dibaca saat percakapan atau perjalanan dimulai, jadi berlaku mulai adegan berikutnya. */
  Setelan.tambah({
    id: 'adegan', nama: 'Adegan cerita', ket: 'Gambar cerita di balik percakapan dan perjalanan antar pertarungan. Percakapannya selalu tampil.', awal: 'aktif',
    pilihan: [{ nilai: 'aktif', nama: 'Aktif' }, { nilai: 'nonaktif', nama: 'Nonaktif' }]
  });

  /* Untuk review: hanya muncul di mode pratinjau (index.html?pratinjau=1). Tandanya dibuat bersama/kunci-jawaban.js, juga di Mini Games. */
  Setelan.tambah({
    id: 'jawaban', nama: 'Jawaban benar', ket: 'Hanya di mode pratinjau. Jawaban benar diberi tanda ✓ di semua level dan Mini Games.', awal: 'sembunyi',
    tampil: () => !!window.Kemajuan && Kemajuan.pratinjau,
    pilihan: [{ nilai: 'sembunyi', nama: 'Sembunyi' }, { nilai: 'tampil', nama: 'Tampil' }]
  });

  /* Hanya di lobby, karena elemennya hanya ada di sana. */
  Setelan.tambah({ id: 'papan', nama: 'Papan pintar', elemen: '#papanSetelan', tampil: () => !!document.querySelector('#papanSetelan') });
  Setelan.tambah({ id: 'kemajuan', nama: 'Kemajuan', elemen: '#reset', tampil: () => !!document.querySelector('#reset') });
}
