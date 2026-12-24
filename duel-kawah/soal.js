/* Pembuat soal Gema Ren. Gambar dibuat dalam kotak, lalu skala.js mencari nilai kotak yang membuat serangan dan balasan bulat.
   buat(aturan, acak, sebelum) → { jenis, sx, sy, naik, serangan (null bila tidak ada), balasan, pilihan[4], wajib, gambar }. Titik di wajib sudah berskala. */
'use strict';
const SoalKawah = (() => {
  const K = typeof module !== 'undefined' ? require('./skala.js') : Skala, { SKALA_Y } = typeof module !== 'undefined' ? require('./data-kawah.js') : window.DATA_KAWAH;
  const LEBAR = 10.8, TINGGI = 6;
  const antara = (r, a, b) => a + Math.floor(r() * (b - a + 1)), ambil = (r, L) => L[Math.floor(r() * L.length)], aduk = (r, L) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  /* Tinggi yang tidak dilihat siswa boleh setengah kotak supaya soalnya beragam; titik yang dilihat siswa selalu di garis kotak.
     Tiap gambar: q serangan, t balasan (lengkung kotak), titik wajib balasan, petunjuk yang boleh dilihat siswa, dan letak tokoh. */
  const GAMBAR = {
    /* Serangan dan lompatan punya akar yang sama. Siswa tahu tempat berdiri dan tinggi puncaknya. */
    akar(r) { const s = ambil(r, [1, -1]), x0 = antara(r, -4, 4), d = antara(r, 1, 3), x1 = x0 + s * 2 * d, p = x0 + s * d, q = antara(r, 3, 5), h = [antara(r, 2, 2 * q - 3), 2];
      return { p, q: K.dariPuncak(p, h, x0, 0), t: K.dariPuncak(p, q, x0, 0), wajib: [[x0, 0], [x1, 0], [p, q]], pijak: [x0, 0], darat: [x1, 0], tinggi: q, lawan: [x1 + s * 1.7, 2], jangka: [x0, x1, x1 + s * 2.5], rs: [x0, x1], rt: [x0, x1] }; },
    /* Lawan melompat melewati pendekar. Bola dari crystal harus jatuh di tempat ia mendarat. */
    jatuh(r) { const s = ambil(r, [1, -1]), l = antara(r, -5, 5), d = antara(r, 2, 3), asal = l + s * 2 * d, h = [antara(r, 6, 10), 2], e = antara(r, 1, 2), k = l - s * 2 * e, q = antara(r, 2, 4);
      return { q: K.dariPuncak(l + s * d, h, l, 0), t: K.dariPuncak(l - s * e, q, l, 0), wajib: [[k, 0], [l, 0], [l - s * e, q]], crystal: [k, 0], darat: [l, 0], pijak: [l + s * 2, 0], tinggi: q, lawan: [l + s * d, h[0] / 2], jangka: [k, l, asal], rs: [l, asal], rt: [k, l] }; },
    /* Lawan berada di puncak serangannya sendiri. */
    puncak(r) { const s = ambil(r, [1, -1]), x0 = antara(r, -4, 4), d = antara(r, 1, 3), p = x0 + s * d, y0 = antara(r, 1, 2), q = antara(r, Math.max(4, y0 + 2), 5), e = antara(r, 1, 3), y1 = [antara(r, 0, 2 * q - 2), 2];
      return { q: K.dariPuncak(p, q, p + e, y1), t: K.dariPuncak(p, q, x0, y0), wajib: [[x0, y0], [p, q], [p + s * d, y0]], pijak: [x0, y0], darat: [p + s * d, y0], lawan: [p, q], jangka: [x0, p + s * d], rs: [p - e, p + e], rt: [x0, p + s * d] }; },
    /* Soal di bawah memakai sumbu yang sudah pindah: semua koordinat dihitung dari Origin Stone yang baru, dan pijakan berada di y negatif. */
    /* Origin Stone naik n kotak. Lompatannya sama, hanya c yang berubah. q = persamaan sebelum batu naik. */
    naik(r, n) { const s = ambil(r, [1, -1]), x0 = antara(r, -4, 4), d = ambil(r, [2, 2, 4]), p = x0 + s * d, q = antara(r, 3, 5), x1 = p + s * d;
      return { q: K.dariPuncak(p, q, x0, 0), t: K.dariPuncak(p, q - n, x0, -n), wajib: [[x0, -n], [p, q - n], [x1, -n]], pijak: [x0, -n], darat: [x1, -n], lama: [2], jangka: [x0, x1], rt: [x0, x1] }; },
    /* Terjangan (a > 0) ditebas di titik terendahnya, yang berada di bawah sumbu x. */
    terjang(r, n) { const s = ambil(r, [1, -1]), x0 = antara(r, -4, 4), d = antara(r, 1, 2), p = x0 + s * d, m = antara(r, 1, n - 1), e = antara(r, 1, 2), x1 = p + s * d;
      return { q: K.dariPuncak(p, -m, p + e, 0), t: K.dariPuncak(p, -m, x0, -n), wajib: [[x0, -n], [p, -m], [x1, -n]], pijak: [x0, -n], darat: [x1, -n], lawan: [p + s * (e + .6), 1.6], jangka: [x0, x1, p - e, p + s * (e + 1)], rs: [p - e * 1.3, p + e * 1.3], rt: [x0, x1] }; },
    /* Terjangan ditembak saat naga naik melewati sumbu x. Crystal melayang di sumbu x. */
    tembak(r, n) { const s = ambil(r, [1, -1]), l = antara(r, -5, 5), e = antara(r, 1, 2), m = antara(r, 1, n - 1), k = antara(r, 1, 2), c = l + s * 2 * k, h = antara(r, 1, 5 - n);
      return { q: K.dariPuncak(l - s * e, -m, l, 0), t: K.dariPuncak(l + s * k, h, l, 0), wajib: [[c, 0], [l, 0], [l + s * k, h]], crystal: [c, 0], melayang: true, tinggi: h, arah: s, pijak: [c + s, -n], lawan: [l, 0], jangka: [l - s * 2 * e, c + s], rs: [l - 2 * s * e, l], rt: [c, l] }; },
    /* Ren (titik asal) bergeser k kotak. Lompatannya sama dan selalu lewat di atas Ren; b dan c berubah. q = persamaan sebelum Ren bergeser. */
    geser(r, n) { const d = 4, q = 3, P = ambil(r, [-2, -1, 1, 2]), k = ambil(r, [-3, -2, -1, 1, 2, 3]), p = P + k, s = ambil(r, [1, -1]), x0 = P - s * d, x1 = P + s * d;
      return { q: K.dariPuncak(p, q, p - s * d, -n), t: K.dariPuncak(P, q, x0, -n), wajib: [[x0, -n], [P, q], [x1, -n]], pijak: [x0, -n], darat: [x1, -n], lama: [1, 2], pindah: k, jangka: [x0, x1], rt: [x0, x1] }; },
    /* Retakan di sayap: pijakan dan puncak lompatan diketahui. */
    retak(r, n) { const s = ambil(r, [1, -1]), d = antara(r, 1, 2), p = s * antara(r, 1, 2), y0 = antara(r, -n, 1), q = antara(r, y0 + 2, 4), x0 = p + s * d;
      return { t: K.dariPuncak(p, q, x0, y0), wajib: [[x0, y0], [p, q], [p - s * d, y0]], pijak: [x0, y0], sasaran: [p, q], jangka: [x0, p - s * d], rt: [x0, p] }; },
    /* Serangan terakhir mengenai titik asal, jadi c = 0 di semua pilihan. */
    akhir(r) { const s = ambil(r, [1, -1]), d = ambil(r, [2, 2, 4]), q = antara(r, 2, 4);
      return { t: K.dariPuncak(s * d, q, 0, 0), wajib: [[2 * s * d, 0], [s * d, q], [0, 0]], pijak: [2 * s * d, 0], tinggi: q, nol: true, jangka: [2 * s * d, -s], rt: [2 * s * d, 0] }; },
  };
  /* Jendela selebar layar yang memuat semua letak dan sumbu y (c dibaca di x = 0). */
  function jendela(g) { const a = Math.min(0, ...g.jangka) - 0.9, b = Math.max(0, ...g.jangka) + 0.9; return b - a > LEBAR ? null : (a + b - LEBAR) / 2; }
  const cocok = (k, wajib) => wajib.every(([x, y]) => K.nilai(k, x) === y);
  /* Empat pilihan = dua koefisien × dua nilai, supaya tiap nilai muncul sama sering. Nilai kedua berasal dari kesalahan yang umum. */
  function pilihan([a, b, c], sx, wajib, r, lama = []) {
    const beda = [];   // [indeks, nilai keliru, nama kesalahan]
    beda.push([1, -b, 'tanda b'], [2, -c, 'tanda c']); if (sx > 1 && sx <= 5) beda.push([1, b * sx, 'lupa skala x']); if (sx === 2 || sx === 3) beda.push([0, a * sx * sx, 'lupa skala x']);   // pada sx besar, angka yang keliru terlalu besar dan mudah dicoret
    if (Math.abs(a) > 1) { if (b % a === 0) beda.push([1, Math.sign(b) * Math.abs(b / a), 'b lupa dikali a']); if (c % a === 0) beda.push([2, Math.sign(c) * Math.abs(c / a), 'c lupa dikali a']); }
    if (b % 2 === 0) beda.push([1, b / 2, 'b setengah']);
    if (!c) beda.push([0, -a, 'tanda a'], [0, 2 * a, 'besar a']);
    beda.push(...lama);
    let pasang = []; for (const p of beda) for (const q of beda) if (p[0] < q[0] && p[1] && q[1]) pasang.push([p, q]);
    if (lama.length) pasang = pasang.filter(L => L.some(p => lama.includes(p)));   // siswa yang masih memakai sumbu lama harus menemukan jawabannya di antara pilihan
    for (const [p, q] of aduk(r, pasang)) { const L = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const k = [a, b, c]; if (i) k[p[0]] = p[1]; if (j) k[q[0]] = q[1]; return { k, salah: [...new Set([i && p[2], j && q[2]].filter(Boolean))] }; });
      if (new Set(L.map(o => o.k.join())).size === 4 && L.filter(o => cocok(o.k, wajib)).length === 1) return aduk(r, L); }
    return null;
  }
  function buat(aturan, r = Math.random, sebelum = null) {
    for (let n = 0; n < 5000; n++) {
      const jenis = Array.isArray(aturan.jenis) ? ambil(r, aturan.jenis) : aturan.jenis, naik = aturan.naik || 0, g = aturan.sama && sebelum ? sebelum.gambar : GAMBAR[jenis](r, naik), kam = jendela(g), dua = g.q ? [g.q, g.t] : [g.t];
      if (kam === null || g.q && g.q.join() === g.t.join() || dua.some(k => !k[1][0] || !g.nol && !k[2][0])) continue;   // b dan c tidak boleh 0, kecuali serangan terakhir
      const S = K.cari(dua, { sx: aturan.sx, sy: aturan.sy ?? SKALA_Y, maks: aturan.maks }); if (!S.length) { if (aturan.sama && sebelum) return null; continue; }
      const per = aturan.sx.map(x => S.filter(s => s.sx === x)).filter(L => L.length), s = ambil(r, ambil(r, per).slice(0, 2)), wajib = g.wajib.map(([x, y]) => [x * s.sx, y * s.sy]), balasan = s.persamaan[dua.length - 1], serangan = g.q ? s.persamaan[0] : null;
      const lama = (g.lama || []).filter(i => serangan[i] !== balasan[i]).map(i => [i, serangan[i], naik && jenis === 'naik' ? 'sumbu x sudah naik' : 'titik asal sudah bergeser']), P = pilihan(balasan, s.sx, wajib, r, lama); if (!P) continue;
      return { jenis, sx: s.sx, sy: s.sy, naik, serangan, balasan, pilihan: P, wajib, gambar: g, kam };
    }
    return null;
  }
  /* Semua soal satu checkpoint. Soal kedua Gema Shaman memakai gambar soal pertama, jadi keduanya dicari bersama. */
  function buatCheckpoint(cp, r = Math.random) { for (;;) { const L = []; for (const a of cp.soal) { const s = buat(a, r, L[L.length - 1]); if (!s) break; L.push(s); } if (L.length === cp.soal.length) return L; } }
  return { buat, buatCheckpoint, cocok, LEBAR, TINGGI };
})();
if (typeof module !== 'undefined') module.exports = SoalKawah;
