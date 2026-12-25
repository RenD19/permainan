/* Hitung cepat melayang di Level 2. Cara kerja dan arti tiap pilihan: bersama/layout/melayang.js. */
const letakMelayang = Layang.pasang({
  kanvas: cv, kotak: isi, wadah: isi.parentElement, induk: document.querySelector('.app'),
  soal: () => isi.querySelector('.waktu'),
  tengah: () => H.x + Math.max(-2.5, Math.min(2.5, (R.x - H.x) / 2)),   // lawan yang jauh tidak menarik kotak menjauhi pendekar
  X: x => SX(x) / KC, lantai: () => SY(0) / KC, kunci: () => [G.kam, G.y0, LAIR.lantai.naturalWidth].join(),
  tanah(b, w, h) {
    const lantai = LAIR.lantai, y = Math.round(SY(0)) - 6 - HR;
    b.fillStyle = '#0f0e1c'; b.fillRect(0, 0, w, h); b.scale(m, m); Layang.ubin(b, lantai, Math.round(G.kam * U) - Math.round(padL), y, WR);
  }
});
