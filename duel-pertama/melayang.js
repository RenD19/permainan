/* Hitung cepat melayang di Level 1. Cara kerja dan arti tiap pilihan: bersama/layout/melayang.js. */
const letakMelayang = Layang.pasang({
  kanvas: cv, kotak: isi, wadah: isi.parentElement, induk: document.querySelector('.app'),
  soal: () => W ? isi.querySelector('.waktu') : null,
  tengah: () => G.ult ? G.hero.x : (G.hero.x + G.gob.x) / 2,   // ULTIMATE: di bawah pendekar
  X: x => SX(x) / DPR, lantai: () => SY(0) / DPR,
  kunci: () => [G.latarX, oy, sk, G.tempat, !!latar].join(), redup: () => G.bt ? 'brightness(.45)' : '',
  tanah(b, w, h) {
    if (G.tempat === 'halaman') { const p = latar && latar.getContext('2d').getImageData(0, H - 1, 1, 1).data; b.fillStyle = p ? `rgb(${p[0]}, ${p[1]}, ${p[2]})` : '#603d28'; b.fillRect(0, 0, w, h); return; }
    /* hutan: sambungan gambar tanah, lalu bagian bawah tanah (sama dengan buatLapis di hutan.js) */
    const s = sk / SATUAN_ART, atas = HUTAN['hutan-tanah'], dalam = HUTAN['latar-bawah-tanah'], y0 = Math.round(SY(0) - PERMUKAAN * s) - H + Math.round(DPR), x = Math.round(G.latarX * sk);
    b.fillStyle = '#423134'; b.fillRect(0, 0, w, h);
    for (let y = y0 + Math.round(atas.naturalHeight * s) - 1; y < h;) { const t = Layang.ubin(b, dalam, x, y, w, s); if (!t) break; y += t; }
    Layang.ubin(b, atas, x, y0, w, s);
  }
});
