/* ===== Tanda jawaban benar untuk review =====
   Hanya berlaku di mode pratinjau (index.html?pratinjau=1, lihat kemajuan.js) dan hanya bila pilihan "Jawaban benar"
   di menu Pengaturan = Tampil. Tanpa mode pratinjau tidak ada tanda yang ditulis ke halaman, walau pilihannya tersimpan.
   Muat sesudah kemajuan.js dan sebelum kode permainan.
   - Kunci.tanda(benar): atribut untuk tombol pilihan. Tombol yang benar diberi bingkai hijau dan ✓.
   - Kunci.teks(html): label jawaban untuk soal yang diketik atau digeser. Taruh di dalam elemen soalnya, supaya hilang bersama soalnya.
   ?uji=1 juga menulis atributnya (dipakai uji otomatis), tetapi tidak menampilkannya. */
(function () {
  const pratinjau = Kemajuan.pratinjau, uji = !!new URLSearchParams(location.search).get('uji'), AKAR = document.documentElement;
  const segar = () => { let v = null; try { v = localStorage.getItem('permainan.setelan.jawaban'); } catch (e) { /* penyimpanan ditolak */ } if (window.Setelan) v = Setelan.nilai('jawaban'); AKAR.classList.toggle('kunci-jawaban', pratinjau && v === 'tampil'); };
  window.Kunci = {
    tanda: benar => benar && (pratinjau || uji) ? ' data-benar="1"' : '',
    teks: html => pratinjau ? `<span class="kunci-teks">✓ ${html}</span>` : ''
  };
  if (!pratinjau) return;
  const gaya = document.createElement('style');
  gaya.textContent = `
.kunci-teks { display: none; }
.kunci-jawaban [data-benar]:not(.salah):not(.bukan) { position: relative; outline: 3px solid #7be495; outline-offset: -3px; }
.kunci-jawaban [data-benar]:not(.salah):not(.bukan)::after { content: '✓'; position: absolute; z-index: 1; top: -8px; right: 0; width: 17px; height: 17px; font: 700 12px/17px system-ui, sans-serif; text-align: center; color: #06240f; background: #7be495; }
.kunci-jawaban .kunci-teks { display: block; position: fixed; z-index: 5; left: 50%; top: 56px; transform: translateX(-50%); padding: 4px 10px; font: 700 16px/1.3 system-ui, sans-serif; color: #fff; background: #1f5a34; border: 2px solid #7be495; white-space: nowrap; pointer-events: none; }
@media (orientation: landscape) { .kunci-jawaban .kunci-teks { left: 30%; } }`;   // mendatar: panel soal di kanan
  document.head.append(gaya); segar(); addEventListener('setelan', segar);
})();
