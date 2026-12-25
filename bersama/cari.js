/* Menandai hal yang dicari di teks soal: 'Isi *nilai a* supaya …' → "nilai a" tebal kuning (.cari), variabelnya miring (.v).
   - Sebut lengkap: "nilai a", bukan "a" saja. Dalam bahasa Inggris "a" sendirian terbaca sebagai kata sandang.
   - Satu tanda per perintah, tidak pernah angka jawaban. Umpan balik setelah salah memakai "nilai a" tanpa tanda bintang.
   - Kamus Inggris (bersama/bahasa/) memakai tanda bintang yang sama, di asal dan hasilnya.
   Percakapan punya aturan yang sama dengan penampilnya sendiri: bersama/percakapan/README.md. */
'use strict';
function tandaiCari(html) {
  return String(html).replace(/\*([^*\n]+)\*/g, (_, t) => `<b class="cari">${t.replace(/<i class="v">.<\/i>|<[^>]*>|(?<![A-Za-z])[abcxy](?![A-Za-z])/g, m => m.length > 1 ? m : `<i class="v">${m}</i>`)}</b>`);
}
document.head.append(Object.assign(document.createElement('style'), { textContent: '.cari { font-weight: 700; color: #ffd84a; }' }));
