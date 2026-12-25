/* Hitung cepat melayang di Level 3. Cara kerja dan arti tiap pilihan: bersama/layout/melayang.js. */
const letakMelayang = Layang.pasang({
  kanvas: cv, kotak: isi, wadah: isi.parentElement, induk: document.querySelector('.app'),
  soal: () => isi.querySelector('.waktu'),
  tengah: () => H.x + Math.max(-2.5, Math.min(2.5, (R.x - H.x) / 2)),   // lawan yang jauh tidak menarik kotak menjauhi pendekar
  X: x => SX(x) / KC, lantai: () => SY(0) / KC, kunci: () => [G.kam, G.y0, GUNUNG.lantai.naturalWidth, GUNUNG['tanah-dalam'].naturalWidth].join(),
  tanah(b, w, h) {
    const x = Math.round(G.kam * U) - Math.round(padL), y = Math.round(SY(0)) - 6 - HR, dalam = GUNUNG['tanah-dalam'];
    b.fillStyle = dalam.naturalWidth ? '#171e3a' : '#28324f'; b.fillRect(0, 0, w, h); b.scale(m, m);
    Layang.ubin(b, dalam, x, y + GUNUNG.lantai.naturalHeight, WR); Layang.ubin(b, GUNUNG.lantai, x, y, WR);
  }
});
