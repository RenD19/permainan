/* =====================================================================
   GELOMBANG SKALA · grid bergelombang, lalu nilai satu kotak berganti
   ---------------------------------------------------------------------
   Hanya menghitung: letak titik grid yang terdorong gelombang, garis mana
   yang tampak, dan angka sumbu mana yang ditulis pada saat u (0..1).
   u = 0 selalu tepat skala lama dan u = 1 tepat skala baru, keduanya
   dengan grid lurus. Tokoh dan titik (0, 0) tidak pernah ikut bergeser.
   Raungan, jam, dan kanvas milik level. Cara pakai: README.md.
   ===================================================================== */
'use strict';
const GelombangSkala = (() => {
  /* ---------- Angka yang boleh disetel (jarak dalam piksel gambar) ---------- */
  const ANGKA = {
    raung:   { tinggi: 13, panjang: 74, ekor: 120 },     // gelombang kejut menyebar dari lawan
    sedot:   { tinggi: 6, panjang: 90 },                 // grid ditarik ke titik (0, 0) atau mengembang dari sana
    hentak:  { tinggi: 15, panjang: 150, tunda: .5 },    // garis bergetar seperti senar, satu sumbu demi satu sumbu
    pusaran: { sudut: .55, jauh: 210 },                  // grid terpuntir di sekitar titik (0, 0)
    muncul: .16,                                         // lama satu angka berganti (bagian dari u)
  };
  const GAYA = ['raung', 'sedot', 'hentak', 'pusaran'];
  const jepit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), halus = u => u * u * (3 - 2 * u), bukit = u => Math.sin(Math.PI * jepit(u));

  /** dari, ke = [sx, sy]; satuan = piksel per kotak; nol dan pusat = letak titik (0, 0) dan mulut lawan [x, y] dalam piksel;
      jauh = jarak dari pusat ke sudut arena yang terjauh; tenang = tanpa gerakan, angkanya hanya memudar bergantian. */
  function buat({ gaya, dari, ke, satuan: U, nol, pusat, jauh, tenang = false }) {
    if (!GAYA.includes(gaya)) throw new Error(`gaya gelombang tidak dikenal: ${gaya}`);
    const A = ANGKA[gaya], berubah = [dari[0] !== ke[0], dari[1] !== ke[1]], dua = berubah[0] && berubah[1], geser = !tenang && (gaya === 'sedot' || gaya === 'pusaran');
    /* hentak: sumbu x dulu, lalu sumbu y. Bila hanya satu yang berubah, ia memakai seluruh waktunya. */
    const bagian = (s, u) => !berubah[s] ? 0 : gaya !== 'hentak' || !dua ? u : jepit(s ? (u - A.tunda) / (1 - A.tunda) : u / A.tunda);
    const muka = u => u * (jauh + ANGKA.raung.ekor);   // jarak muka gelombang kejut dari mulut lawan

    /** Letak titik (x, y) setelah terdorong gelombang. */
    function titik(x, y, u) {
      if (tenang || u <= 0 || u >= 1) return [x, y];
      if (gaya === 'raung') { const dx = x - pusat[0], dy = y - pusat[1], r = Math.hypot(dx, dy) || 1, d = muka(u) - r; if (d <= 0) return [x, y]; const k = A.tinggi * Math.sin(2 * Math.PI * d / A.panjang) * Math.exp(-d / A.ekor) * jepit((1 - u) * 5) * jepit(r / 60); return [x + dx / r * k, y + dy / r * k]; }
      const dx = x - nol[0], dy = y - nol[1], r = Math.hypot(dx, dy) || 1;
      if (gaya === 'sedot') { const k = A.tinggi * Math.sin(2 * Math.PI * (r / A.panjang + (ke[0] * ke[1] >= dari[0] * dari[1] ? 2.5 : -2.5) * u)) * bukit(u) * jepit(r / 60); return [x + dx / r * k, y + dy / r * k]; }
      if (gaya === 'pusaran') { const s = A.sudut * bukit(u) * Math.exp(-r / A.jauh) * Math.cos(2.5 * Math.PI * u), c = Math.cos(s), n = Math.sin(s); return [nol[0] + dx * c - dy * n, nol[1] + dx * n + dy * c]; }
      /* hentak: garis tegak (sumbu x) bergoyang ke samping, garis mendatar (sumbu y) naik turun. Dekat (0, 0) diam. */
      const ayun = (s, t) => { const v = bagian(s, u), j = Math.abs(s ? dy : dx); return A.tinggi * bukit(v) * Math.sin(2 * Math.PI * (t / A.panjang - 3 * v)) * jepit(j / U); };
      return [x + ayun(0, y), y + ayun(1, x)];
    }

    /** Garis satu sumbu (0 = x, 1 = y) dari kotak a sampai b: { k: letak dalam kotak, alfa }. */
    function garis(s, a, b, u) { return angka(s, a, b, u, true).map(({ k, alfa }) => ({ k, alfa })); }

    /** Angka satu sumbu dari kotak a sampai b: { k, nilai, alfa, baru }. Angka 0 tidak disertakan kecuali semua = true. */
    function angka(s, a, b, u, semua = false) {
      const L = [], p = dari[s], q = ke[s], v = bagian(s, u), tulis = (k, nilai, alfa, baru) => { if (alfa > .02 && (nilai || semua) && k >= a - .01 && k <= b + .01) L.push({ k, nilai, alfa, baru }); };
      if (!berubah[s] || v <= 0) { for (let n = Math.ceil(a); n <= b; n++) tulis(n, n * p, 1, false); return L; }
      if (v >= 1) { for (let n = Math.ceil(a); n <= b; n++) tulis(n, n * q, 1, true); return L; }
      if (geser) {   // tiap nilai berjalan ke tempatnya yang baru, jadi nilai yang ada di kedua skala tidak pernah hilang
        const t = p * (q / p) ** halus(v), lama = jepit(1.3 - 2 * v), baru = jepit(2 * v - .7);
        for (let n = Math.ceil(a * t / p); n <= b * t / p; n++) tulis(n * p / t, n * p, n * p % q ? lama : Math.max(lama, baru), !(n * p % q) && v > .5);
        for (let n = Math.ceil(a * t / q); n <= b * t / q; n++) if (n * q % p) tulis(n * q / t, n * q, baru, true);
        return L;
      }
      for (let n = Math.ceil(a); n <= b; n++) {   // garisnya tetap, angkanya berganti saat gelombang lewat
        const x = s ? nol[0] : nol[0] + n * U, y = s ? nol[1] - n * U : nol[1];
        const saat = tenang ? .5 : gaya === 'raung' ? (Math.hypot(x - pusat[0], y - pusat[1]) + 30) / (jauh + ANGKA.raung.ekor) : .3 + .4 * Math.min(1, Math.abs(n) / 6), w = (v - saat) / ANGKA.muncul;
        if (semua) tulis(n, n * p, 1, false); else if (w < 0) tulis(n, n * p, jepit(-2 * w), false); else tulis(n, n * q, jepit(2 * w), true);
      }
      return L;
    }
    return { titik, garis, angka, berubah, gaya, cincin: u => gaya === 'raung' && !tenang && u > 0 && u < 1 ? muka(u) : 0 };
  }
  return { ANGKA, GAYA, buat };
})();
if (typeof module !== 'undefined') module.exports = GelombangSkala;
