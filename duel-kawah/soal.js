/* Pembuat soal Gema Ren. Gambar dibuat dalam kotak, lalu skala.js mencari nilai kotak yang membuat serangan dan balasan bulat.
   buat(aturan, acak, sebelum, x) → { jurus, jenis, sx, sy, naik, serangan (null bila tidak ada), balasan, pilihan[4], wajib, gambar }. Titik di wajib sudah berskala.
   rangkaian(checkpoint, acak, lewatiKebal) → { berikut(sisaNyawa, tepat, penutup) }: serangan berikutnya selalu dimulai dari tempat pendekar berdiri.
   Pendekar hanya pindah karena melompat menyerang atau dibawa pijakannya; bila keliru ia terlempar kembali ke pijakannya. */
'use strict';
const SoalKawah = (() => {
  const K = typeof module !== 'undefined' ? require('./skala.js') : Skala, { SKALA_Y } = typeof module !== 'undefined' ? require('./data-kawah.js') : window.DATA_KAWAH;
  const LEBAR = 10.8, TINGGI = 6;
  const antara = (r, a, b) => a + Math.floor(r() * (b - a + 1)), ambil = (r, L) => L[Math.floor(r() * L.length)], aduk = (r, L) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  /* Tinggi yang tidak dilihat siswa boleh setengah kotak supaya soalnya beragam; titik yang dilihat siswa selalu di garis kotak.
     Tiap gambar: q serangan, t balasan (lengkung kotak), titik wajib balasan, petunjuk yang boleh dilihat siswa, dan letak tokoh. */
  const RETAKAN = [[2, 1], [2, 2], [3, 1]];   // dicerminkan ke sayap kiri
  const GANJIL = [-3, -1, 1, 3];   // pendekar selalu di x ganjil: dari x genap sebagian besar soal punya b = 0 atau c = 0
  const GAMBAR = {
    /* Pendekar melompati serangan yang datang dari kaki lawan dan mendarat di depan lawan itu. */
    akar(r, n, x) { const s = ambil(r, [1, -1]), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 3), x1 = x0 + s * 2 * d, p = x0 + s * d, q = antara(r, 3, 5), h = [antara(r, 2, 2 * q - 3), 2];
      return { p, q: K.dariPuncak(p, h, x0, 0), t: K.dariPuncak(p, q, x0, 0), wajib: [[x0, 0], [x1, 0], [p, q]], pijak: [x0, 0], darat: [x1, 0], tinggi: q, lawan: [x1 + s * 1.7, 2], jangka: [x0, x1, x1 + s * 2.5], rs: [x1, x0], rt: [x0, x1] }; },
    /* Bola selam (a > 0) masuk tanah di depan lawan dan muncul di kaki pendekar. Pendekar melompat dari akar yang satu ke akar yang lain. */
    selam(r, n, x) { const s = ambil(r, [1, -1]), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 2), x1 = x0 + s * 2 * d, p = x0 + s * d, q = antara(r, 3, 5), h = [antara(r, 1, 3), 2];
      return { p, q: K.dariPuncak(p, [-h[0], 2], x0, 0), t: K.dariPuncak(p, q, x0, 0), wajib: [[x0, 0], [x1, 0], [p, q]], pijak: [x0, 0], darat: [x1, 0], tinggi: q, lawan: [x1 + s * 1.7, 2.6], jangka: [x0, x1, x1 + s * 2.5], rs: [x1 + s * 1.7, x0], rt: [x0, x1] }; },
    /* Lawan melompati pendekar. Pendekar tetap di pijakannya; bola dari crystal harus jatuh di tempat lawan mendarat. */
    jatuh(r, n, x) { const s = ambil(r, [1, -1]), o = antara(r, 2, 3), l = (x ?? ambil(r, GANJIL)) - s * o, d = antara(r, o, 3), asal = l + s * 2 * d, h = [antara(r, 6, 10), 2], e = antara(r, 1, 2), k = l - s * 2 * e, q = antara(r, 2, 4);
      return { p: l + s * d, q: K.dariPuncak(l + s * d, h, l, 0), t: K.dariPuncak(l - s * e, q, l, 0), wajib: [[k, 0], [l, 0], [l - s * e, q]], crystal: [k, 0], darat: [l, 0], pijak: [l + s * o, 0], tinggi: q, lawan: [l, 1.3], jangka: [k, l, asal], rs: [asal, l], rt: [k, l] }; },
    /* Batu yang dilempar lawan ditebas di puncak lintasannya. y0 berubah bila pijakan terangkat atau turun. */
    puncak(r, n, x) { const s = ambil(r, [1, -1]), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 3), p = x0 + s * d, y0 = antara(r, 1, 2), q = antara(r, Math.max(4, y0 + 2), 5), e = antara(r, 1, 3), y1 = [antara(r, 0, 2 * q - 2), 2];
      return { p, q: K.dariPuncak(p, q, p + e, y1), t: K.dariPuncak(p, q, x0, y0), wajib: [[x0, y0], [p, q], [p + s * d, y0]], pijak: [x0, y0], darat: [p + s * d, y0], lawan: [p + s * Math.max(e + 1.6, d + 2), Math.max(1.4, y1[0] / 2)], batu: true, jangka: [x0, p + s * d, p + s * Math.max(e + 2, d + 2.4)], rs: [p + s * e, p - s * e], rt: [x0, p + s * d] }; },
    /* Lawan menukik (a > 0) dan ditebas di titik terendahnya, di atas sumbu x. */
    tukik(r, n, x) { const s = ambil(r, [1, -1]), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 3), p = x0 + s * d, y0 = antara(r, 1, 2), q = y0 + antara(r, 1, 2), e = antara(r, 1, 3), y1 = [antara(r, 2 * q + 1, 11), 2];
      return { p, q: K.dariPuncak(p, q, p + e, y1), t: K.dariPuncak(p, q, x0, y0), wajib: [[x0, y0], [p, q], [p + s * d, y0]], pijak: [x0, y0], darat: [p + s * d, y0], lawan: [p + s * e, y1[0] / 2], jangka: [x0, p + s * d, p - e, p + e], rs: [p + s * e, p - s * e], rt: [x0, p + s * d] }; },
    /* Soal di bawah memakai sumbu yang sudah pindah: semua koordinat dihitung dari Origin Stone yang baru, dan pijakan berada di y negatif. */
    /* Origin Stone naik n kotak. Lompatannya sama, hanya c yang berubah. q = persamaan sebelum batu naik. */
    naik(r, n, x) { const s = ambil(r, [1, -1]), x0 = x ?? ambil(r, GANJIL), d = ambil(r, [2, 2, 4]), p = x0 + s * d, q = antara(r, 3, 5), x1 = p + s * d;
      return { q: K.dariPuncak(p, q, x0, 0), t: K.dariPuncak(p, q - n, x0, -n), wajib: [[x0, -n], [p, q - n], [x1, -n]], pijak: [x0, -n], darat: [x1, -n], lama: [2], jangka: [x0, x1], rt: [x0, x1] }; },
    /* Terjangan (a > 0) ditebas di titik terendahnya, yang berada di bawah sumbu x. */
    terjang(r, n, x) { const s = ambil(r, [1, -1]), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 2), p = x0 + s * d, m = antara(r, 1, n - 1), e = antara(r, 1, 2), x1 = p + s * d;
      return { q: K.dariPuncak(p, -m, p + e, 0), t: K.dariPuncak(p, -m, x0, -n), wajib: [[x0, -n], [p, -m], [x1, -n]], pijak: [x0, -n], darat: [x1, -n], lawan: [p + s * (e + .6), 1.6], jangka: [x0, x1, p - e, p + s * (e + 1)], rs: [p - e * 1.3, p + e * 1.3], rt: [x0, x1] }; },
    /* Terjangan ditembak saat naga naik melewati sumbu x. Crystal melayang di sumbu x. */
    tembak(r, n, x) { const s = ambil(r, [1, -1]), k = antara(r, 1, 2), l = (x ?? ambil(r, GANJIL)) - s * (2 * k + 1), e = antara(r, 1, 2), m = antara(r, 1, n - 1), c = l + s * 2 * k, h = antara(r, 1, 5 - n);
      return { q: K.dariPuncak(l - s * e, -m, l, 0), t: K.dariPuncak(l + s * k, h, l, 0), wajib: [[c, 0], [l, 0], [l + s * k, h]], crystal: [c, 0], melayang: true, tinggi: h, arah: s, pijak: [c + s, -n], lawan: [l, 0], jangka: [l - s * 2 * e, c + s], rs: [l - 2 * s * e, l], rt: [c, l] }; },
    /* Di bawah ini Ren adalah titik asal dan selalu di tengah layar. Ia bergerak bebas, jadi koordinat pendekar berubah walau pendekar diam. */
    /* Fase kebal: sebelum tiap lompatan Ren menaik-turunkan pijakan yang masih utuh, lalu menghancurkan pijakan pendekar. Tiga titik diketahui:
       pijakan asal, celah api yang harus dilewati, dan pijakan tujuan. Tingginya berbeda, jadi puncaknya tidak di tengah kedua pijakan. */
    lompat(r, n, x, { hancur, sy: [sy] }) {
      for (;;) { const x0 = x ?? ambil(r, GANJIL), utuh = GANJIL.filter(v => !hancur.includes(v)), pijakan = Object.fromEntries(utuh.map(v => [v, antara(r, -n, 2)])), x1 = ambil(r, utuh), m = antara(r, Math.min(x0, x1) + 1, Math.max(x0, x1) - 1), h = antara(r, 1, 4), y0 = pijakan[x0], y1 = pijakan[x1];
        if (![2, 4].includes(Math.abs(x1 - x0)) || !m || y0 === y1 || h <= Math.max(y0, y1)) continue;   // celah di x = 0 langsung memberi c
        const L = [[x0, y0 * sy], [m, h * sy], [x1, y1 * sy]], k1 = (L[1][1] - L[0][1]) / (m - x0), k2 = (L[2][1] - L[1][1]) / (x1 - m), a = (k2 - k1) / (x1 - x0), b = k1 - a * (x0 + m), c = L[0][1] - a * x0 * x0 - b * x0, p = -b / (2 * a), f = v => (a * v * v + b * v + c) / sy;
        if (a >= 0 || ![a, b, c].every(Number.isInteger) || (p - x0) * (p - x1) >= 0 || f(p) > 5) continue;   // naik dulu, turun di pijakan tujuan, tetap di layar
        if (utuh.some(v => (v - x0) * (v - x1) < 0 && [v - .7, v + .7].some(u => f(u) < pijakan[v] + .3))) continue;   // tidak menabrak pijakan di antaranya
        return { t: [a, b, c].map(v => [v, sy]), wajib: [[x0, y0], [m, h], [x1, y1]], pijak: [x0, y0], darat: [x1, y1], celah: [m, h], pijakan, tengah: true, jangka: [x0, x1], rt: [x0, x1] }; } },
    /* Ren (titik asal) bergeser k kotak. x = letak pendekar sebelum Ren bergeser. Lompatannya sama; b dan c berubah. q = persamaan sebelum Ren bergeser. */
    geser(r, n, x) { const q = 3, d = ambil(r, [2, 4]), s = ambil(r, [1, -1]), k = ambil(r, [-3, -2, -1, 1, 2, 3]), x0 = (x ?? ambil(r, [-3, -2, 2, 3])) - k, P = x0 + s * d, p = P + k, x1 = P + s * d;
      return { q: K.dariPuncak(p, q, p - s * d, -n), t: K.dariPuncak(P, q, x0, -n), wajib: [[x0, -n], [P, q], [x1, -n]], pijak: [x0, -n], darat: [x1, -n], lama: [1, 2], pindah: k, tengah: true, jangka: [x0, x1], rt: [x0, x1] }; },
    /* Retakan di sayap: pijakan dan puncak lompatan diketahui. Letaknya harus berada di sayap sprite/berserk.png (RETAKAN, diukur dari batu di dada). */
    retak(r, n) { const s = ambil(r, [1, -1]), d = ambil(r, [1, 2, 2]), [px, q] = ambil(r, RETAKAN), p = px * ambil(r, [1, -1]), y0 = -n, x0 = p + s * d;
      return { t: K.dariPuncak(p, q, x0, y0), wajib: [[x0, y0], [p, q], [p - s * d, y0]], pijak: [x0, y0], darat: [p - s * d, y0], sasaran: [p, q], tengah: true, jangka: [x0, p - s * d], rt: [x0, p - s * d] }; },
    /* Serangan terakhir mengenai titik asal, jadi c = 0 di semua pilihan. */
    akhir(r) { const s = ambil(r, [1, -1]), d = 2, q = antara(r, 2, 5);
      return { t: K.dariPuncak(s * d, q, 0, 0), wajib: [[2 * s * d, 0], [s * d, q], [0, 0]], pijak: [2 * s * d, 0], tinggi: q, nol: true, tengah: true, jangka: [2 * s * d, -s], rt: [2 * s * d, 0] }; },
    /* Ren jatuh dari puncak p ke l. Siswa mencari akar yang searah dengan jatuhnya, lalu melompat ke sana. l tidak disebut di soal. */
    tolong(r, n, x) { const s = ambil(r, [1, -1]), x0 = x ?? ambil(r, GANJIL), l = x0 + s * 2 * antara(r, 1, 2), e = ambil(r, [2, 4]), p = l + (l > 0 ? -e : e), h = antara(r, 4, 5), q = antara(r, 2, 4);
      return { q: K.dariPuncak(p, h, l, 0), t: K.dariPuncak((x0 + l) / 2, q, x0, 0), wajib: [[x0, 0], [l, 0], [(x0 + l) / 2, q]], pijak: [x0, 0], darat: [l, 0], tinggi: q, lawan: [p, h], arah: Math.sign(l - p), jangka: [x0, l, p], rs: [p, l], rt: [x0, l] }; },
  };
  /* Gambar yang sama dari sisi seberang: dipakai bila pendekar sudah mendarat di ujung yang lain. */
  const seberang = g => { if (g.crystal) return g; const m = ([x, y]) => [2 * g.p - x, y]; return { ...g, wajib: g.wajib.map(m), pijak: g.darat, darat: g.pijak, lawan: m(g.lawan), jangka: g.jangka.map(x => 2 * g.p - x), rs: g.rs.map(x => 2 * g.p - x), rt: [...g.rt].reverse() }; };
  /* Jendela selebar layar yang memuat semua letak dan sumbu y (c dibaca di x = 0). */
  function jendela(g) { if (g.tengah) return g.pijak[0] && Math.abs(g.pijak[0]) <= 4 && g.jangka.every(x => Math.abs(x) <= 5) ? -LEBAR / 2 : null; const a = Math.min(0, ...g.jangka) - 0.9, b = Math.max(0, ...g.jangka) + 0.9; return b - a > LEBAR ? null : (a + b - LEBAR) / 2; }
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
  function buat(aturan, r = Math.random, sebelum = null, x = null) {
    for (let n = 0; n < 5000; n++) {
      const jenis = Array.isArray(aturan.jenis) ? ambil(r, aturan.jenis) : aturan.jenis, naik = aturan.naik || 0, g = aturan.sama && sebelum ? (x === null || sebelum.gambar.pijak[0] === x ? sebelum.gambar : seberang(sebelum.gambar)) : GAMBAR[jenis](r, naik, x, aturan), kam = jendela(g), dua = g.q ? [g.q, g.t] : [g.t];
      if (naik !== 1 && !g.crystal && Math.abs(g.darat[0]) > 3) continue;   // tetap di sekitar titik asal supaya serangan berikutnya selalu punya soal
      if (kam === null || g.q && g.q.join() === g.t.join() || dua.some(k => !k[1][0] || !g.nol && !k[2][0])) continue;   // b dan c tidak boleh 0, kecuali serangan terakhir
      const S = K.cari(dua, { sx: aturan.sx, sy: aturan.sy ?? SKALA_Y, maks: aturan.maks }); if (!S.length) { if (aturan.sama && sebelum) return null; continue; }
      const per = aturan.sx.map(x => S.filter(s => s.sx === x)).filter(L => L.length), s = ambil(r, ambil(r, per).slice(0, 2)), wajib = g.wajib.map(([x, y]) => [x * s.sx, y * s.sy]), balasan = s.persamaan[dua.length - 1], serangan = g.q ? s.persamaan[0] : null;
      const lama = (g.lama || []).filter(i => serangan[i] !== balasan[i]).map(i => [i, serangan[i], naik && jenis === 'naik' ? 'sumbu x sudah naik' : 'titik asal sudah bergeser']), P = pilihan(balasan, s.sx, wajib, r, lama); if (!P) continue;
      return { jurus: aturan.jurus, sama: !!aturan.sama, jenis, sx: s.sx, sy: s.sy, naik, serangan, balasan, pilihan: P, wajib, gambar: g, kam, ...(aturan.kebal && { kebal: true, hancur: aturan.hancur }) };
    }
    return null;
  }
  function rangkaian(cp, r = Math.random, lewatiKebal = false) {
    let kini = null, x = null, n = 0, babak = -1; const antre = cp.pembuka.filter(q => !lewatiKebal || !q.kebal), hancur = [];
    function berikut(sisa = 1, tepat = false, penutup = false) {
      if (kini) { const g = kini.gambar; x = ((tepat || kini.kebal) && !g.crystal && g.darat || g.pijak)[0]; if (kini.kebal) hancur.push(g.pijak[0]); }   // fase kebal: yang jatuh ke lava pun muncul di pijakan tujuan
      let aturan; if (penutup && cp.penutup) aturan = cp.penutup; else if (antre.length) aturan = antre.shift();
      else { let b = cp.babak.findIndex(q => sisa > q.sampai + 1e-9); if (b < 0) b = cp.babak.length - 1; if (b !== babak) { babak = b; n = 0; } const L = cp.babak[b].siklus; aturan = L[n++ % L.length]; }
      if (aturan.kebal) aturan = { ...aturan, hancur: [...hancur] };
      let s = buat(aturan, r, kini, x); if (!s && aturan.sama) s = buat({ ...aturan, sama: false }, r, null, x); if (!s) throw new Error(`tidak ada soal ${cp.id} ${aturan.jenis} dari x = ${x}`);
      s.babak = cp.babak[babak]?.nama || ''; return kini = s;
    }
    /* Serangan pertama harus punya pasangan berskala bila serangan kedua memakai gambar yang sama. */
    if (antre[1]?.sama) { const [A, B] = antre; for (;;) { const a = buat(A, r); if (a && [a.gambar.pijak[0], (a.gambar.crystal ? a.gambar.pijak : a.gambar.darat)[0]].every(q => buat(B, r, a, q))) { antre.shift(); return { berikut(...v) { this.berikut = berikut; kini = a; a.babak = ''; return a; } }; } } }
    return { berikut };
  }
  return { buat, rangkaian, cocok, LEBAR, TINGGI, PIJAKAN: GANJIL };
})();
if (typeof module !== 'undefined') module.exports = SoalKawah;
