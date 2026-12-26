/* Pembuat soal Gema Ren. Gambar dibuat dalam kotak, lalu skala.js mencari nilai kotak yang membuat serangan dan balasan bulat.
   buat(aturan, acak, sebelum, x) → { jurus, jenis, sx, sy, naik, serangan (null bila tidak ada), balasan, pilihan[4], wajib, gambar }. Titik di wajib sudah berskala.
   rangkaian(checkpoint, acak, lewatiKebal) → { berikut(sisaNyawa, tepat, penutup, sisi, tempat) }: serangan berikutnya selalu dimulai dari tempat pendekar berdiri.
   tempat = tempat pendekar bila bukan di pijakan atau tempat mendaratnya (Gema Werewolf: lompatan keliru mendarat di tempat lain).
   sisi (1 = kanan, −1 = kiri) = tempat lawan berdiri; dipakai bila ada soal dari sisi itu. gambar.sisi = sisi datangnya serangan.
   Jenis 'tiga': satu serangan dengan tiga balasan. soal.tiga = { katana, crossbow, staff }, masing-masing { jenis, balasan, pilihan, wajib, gambar };
   pakai(soal, senjata) menyalin balasan senjata itu ke soalnya, jadi kode lain tidak perlu tahu.
   Pendekar hanya pindah karena melompat menyerang atau dibawa pijakannya; bila keliru ia terlempar kembali ke pijakannya. */
'use strict';
const SoalKawah = (() => {
  const K = typeof module !== 'undefined' ? require('./skala.js') : Skala, { SKALA_Y, SIKLUS_SKALA } = typeof module !== 'undefined' ? require('./data-kawah.js') : window.DATA_KAWAH;
  const LEBAR = 10.8, TINGGI = 6, RUMAH = 5.5, JAUH = 4, TONGKAT = 1;   // RUMAH: lawan menunggu di x = 5,5 atau −5,5 (kotak), selalu di luar tempat mendarat. JAUH: batas sisi seberangnya, supaya semuanya muat di ponsel.
  const antara = (r, a, b) => a + Math.floor(r() * (b - a + 1)), ambil = (r, L) => L[Math.floor(r() * L.length)], aduk = (r, L) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  /* Tinggi yang tidak dilihat siswa boleh setengah kotak supaya soalnya beragam; titik yang dilihat siswa selalu di garis kotak.
     Tiap gambar: q serangan, t balasan (lengkung kotak), titik wajib balasan, petunjuk yang boleh dilihat siswa, dan letak tokoh. */
  const TEBAS = 1.5;   // jarak lawan dari tempat pendekar mendarat di Crescent Claw
  const RETAKAN = [[2, 1], [2, 2], [3, 1]];   // dicerminkan ke sayap kiri
  const arah = (r, q) => q.sisi || ambil(r, [1, -1]);   // sisi lawan: bebas, atau ditentukan karena lawan sudah berdiri di sana
  const GANJIL = [-3, -1, 1, 3];   // pendekar selalu di x ganjil: dari x genap sebagian besar soal punya b = 0 atau c = 0
  const GAMBAR = {
    /* Pendekar melompati serangan yang datang dari kaki lawan dan mendarat di depan lawan itu. */
    akar(r, n, x, aturan) { const s = arah(r, aturan), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 3), x1 = x0 + s * 2 * d, p = x0 + s * d, q = antara(r, 3, 5), h = [antara(r, 2, 2 * q - 3), 2];
      return { sisi: s, p, q: K.dariPuncak(p, h, x0, 0), t: K.dariPuncak(p, q, x0, 0), wajib: [[x0, 0], [x1, 0], [p, q]], pijak: [x0, 0], darat: [x1, 0], tinggi: q, lawan: [x1 + s * 1.7, 2], jangka: [x0, x1, x1 + s * 2.5], rs: [x1, x0], rt: [x0, x1] }; },
    /* Bola selam (a > 0) masuk tanah di depan lawan dan muncul di kaki pendekar. Pendekar melompat dari akar yang satu ke akar yang lain. */
    selam(r, n, x, aturan) { const s = arah(r, aturan), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 2), x1 = x0 + s * 2 * d, p = x0 + s * d, q = antara(r, 3, 5), h = [antara(r, 1, 3), 2];
      return { sisi: s, p, q: K.dariPuncak(p, [-h[0], 2], x0, 0), t: K.dariPuncak(p, q, x0, 0), wajib: [[x0, 0], [x1, 0], [p, q]], pijak: [x0, 0], darat: [x1, 0], tinggi: q, lawan: [x1 + s * 1.7, 2.6], jangka: [x0, x1, x1 + s * 2.5], rs: [x1 + s * 1.7, x0], rt: [x0, x1] }; },
    /* Lawan melompati pendekar. Pendekar tetap di pijakannya; bola dari crystal harus jatuh di tempat lawan mendarat. */
    jatuh(r, n, x, aturan) { const s = arah(r, aturan), o = antara(r, 2, 4), l = (x ?? ambil(r, [-3, 3])) - s * o, d = antara(r, o === 4 ? 3 : 2, 4), asal = l + s * 2 * d, h = [antara(r, 6, 10), 2], e = antara(r, 1, 2), k = l - s * 2 * e, q = antara(r, 2, 4);
      return { sisi: s, p: l + s * d, q: K.dariPuncak(l + s * d, h, l, 0), t: K.dariPuncak(l - s * e, q, l, 0), wajib: [[k, 0], [l, 0], [l - s * e, q]], crystal: [k, 0], darat: [l, 0], pijak: [l + s * o, 0], tinggi: q, lawan: [l, 1.3], jangka: [k, l, asal], rs: [asal, l], rt: [k, l] }; },
    /* Tukar senjata: serangan naik dari tanah di x1 dan jatuh di kaki pendekar, puncaknya (p, h/2). Katana = kedua akar, crossbow = akar asal, staff = titik puncak.
       Bola staff berangkat dari ujung tongkat (TONGKAT kotak di atas kaki): dari kaki, balasannya sama persis dengan serangannya. */
    tiga(r, n, x, aturan) { const s = arah(r, aturan), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 3), x1 = x0 + s * 2 * d, p = x0 + s * d, lompat = antara(r, 3, 5), h = aturan.rendah ? antara(r, 1, 2 * TONGKAT) : antara(r, 2 * TONGKAT + 1, 2 * lompat - 2), k = x1 + ambil(r, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), bola = antara(r, 2, 5), elak = antara(r, 3, 5), c = (k + x1) / 2;
      if (k === x0 || !k || k * s > 3 || k * s < -JAUH) return null; const umum = { sisi: s, p, q: K.dariPuncak(p, [h, 2], x0, 0), pijak: [x0, 0], rs: [x1, x0] };
      return { ...umum, tiga: {
        katana: { jenis: 'akar', ...umum, t: K.dariPuncak(p, lompat, x0, 0), wajib: [[x0, 0], [x1, 0], [p, lompat]], darat: [x1, 0], tinggi: lompat, rt: [x0, x1] },
        crossbow: { jenis: 'lontar', ...umum, t: K.dariPuncak([k + x1, 2], bola, k, 0), wajib: [[k, 0], [x1, 0], [c, bola]], crystal: [k, 0], darat: [x1, 0], tinggi: bola, rt: [k, x1] },
        /* Serangan rendah: bola dari ujung tongkat tidak mungkin berpuncak di puncak serangan. Staff mengisi tenaga sambil melompati serangan; persamaan lompatannya tetap dicari. */
        staff: aturan.rendah ? { jenis: 'isi', ...umum, t: K.dariPuncak(p, elak, x0, 0), wajib: [[x0, 0], [x1, 0], [p, elak]], darat: [x1, 0], tinggi: elak, rt: [x0, x1] } : { jenis: 'pantul', ...umum, t: K.dariPuncak(p, [h, 2], x0, TONGKAT), wajib: [[x0, TONGKAT], [p, h / 2], [2 * p - x0, TONGKAT]], ujung: [x0, TONGKAT], darat: [x0, 0], rt: [x0, p] } } }; },
    /* Batu yang dilempar lawan ditebas di puncak lintasannya. y0 berubah hanya karena Rising Peak; datar = pijakan tetap di y = 0. */
    puncak(r, n, x, aturan) { const s = arah(r, aturan), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 3), p = x0 + s * d, y0 = aturan.datar ? 0 : antara(r, 1, 2), q = antara(r, Math.max(4, y0 + 2), 5), e = antara(r, 1, 3), y1 = [antara(r, 0, 2 * q - 2), 2];
      return { sisi: s, p, q: K.dariPuncak(p, q, p + e, y1), t: K.dariPuncak(p, q, x0, y0), wajib: [[x0, y0], [p, q], [p + s * d, y0]], pijak: [x0, y0], darat: [p + s * d, y0], lawan: [p + s * Math.max(e + 1.6, d + 2), Math.max(1.4, y1[0] / 2)], batu: true, jangka: [x0, p + s * d, p + s * Math.max(e + 2, d + 2.4)], rs: [p + s * e, p - s * e], rt: [x0, p + s * d] }; },
    /* Lawan menukik (a > 0) dan ditebas di titik terendahnya, di atas sumbu x. */
    tukik(r, n, x, aturan) { const s = arah(r, aturan), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 3), p = x0 + s * d, y0 = antara(r, 1, 2), q = y0 + antara(r, 1, 2), e = antara(r, 1, 3), y1 = [antara(r, 2 * q + 1, 11), 2];
      return { sisi: s, tukik: true, p, q: K.dariPuncak(p, q, p + e, y1), t: K.dariPuncak(p, q, x0, y0), wajib: [[x0, y0], [p, q], [p + s * d, y0]], pijak: [x0, y0], darat: [p + s * d, y0], lawan: [p + s * e, y1[0] / 2], jangka: [x0, p + s * d, p - e, p + e], rs: [p + s * e, p - s * e], rt: [x0, p + s * d] }; },
    /* Gema Werewolf bertarung di satu platform besar (luas), jadi pendekar dan lawan boleh berdiri di bilangan bulat mana pun. wajib[0] = akar yang tertulis di layar,
       wajib[1] = akar yang lain, wajib[2] = puncak atau titik yang harus dilewati. kelak = sisi lawan sesudahnya. geser: pendekar terdorong shockwave menjauhi lawan sebelum soal.
       Crimson Volley: bola dari crystal di kaki lawan ke penanda di kaki pendekar. a > 0 = bola menyelam. */
    bola(r, n, x, aturan) { const s = arah(r, aturan), p = x === null ? ambil(r, GANJIL) : x - s * antara(r, 0, 3), d = ambil(r, [2, 3, 3]), l = p + s * 2 * d, q = r() < .25 ? -1 : antara(r, 2, 5); if (Math.abs(p) > 4 || Math.abs(l) > 7) return null;
      return { luas: true, sisi: s, t: K.dariPuncak(p + s * d, q, p, 0), wajib: [[p, 0], [l, 0], [p + s * d, q]], tinggi: q, pijak: [p, 0], darat: [p, 0], lawan: [l, 0], kelak: 0, titik: [[l, 0]], jangka: [p - s * 1.6, l + s * .7], rt: [l, p] }; },
    /* Savage Lunge: lompatan lawan dari tempatnya berdiri ke belakang pendekar. Lengkungnya terlihat, persamaannya yang ditanyakan.
       Dekat tepi platform pendekar boleh terdorong ke tengah dulu saat lawan melompat pergi. */
    terkam(r, n, x, aturan) { const s = arah(r, aturan), h = x === null ? ambil(r, GANJIL) : Math.abs(x) > 3 ? x - Math.sign(x) * antara(r, Math.abs(x) > 5 ? 1 : 0, 3) : x, [d, j] = ambil(r, [[4, 2], [5, 1], [6, 2], [3, 1]]), u = h + s * d, v = h - s * j, m = (d + j) / 2, q = antara(r, 3, 5); if (Math.abs(u) > 7 || Math.abs(v) > 6) return null; const t = K.dariPuncak((u + v) / 2, q, u, 0); if (q * (1 - ((h - (u + v) / 2) / m) ** 2) < 1.8) return null;   // lewat di atas kepala pendekar
      return { luas: true, sisi: s, t, wajib: [[u, 0], [v, 0], [(u + v) / 2, q]], tinggi: q, pijak: [h, 0], darat: [h, 0], lawan: [u, 0], kelak: -s, titik: [[u, 0]], tampak: true, jangka: [u, v - s * .6], rt: [u, v] }; },
    /* Crescent Claw: pendekar melompati gelombang cakar lewat satu titik, lalu mendarat di depan lawan yang berdiri TEBAS kotak di belakang titik mendarat. */
    sabit(r, n, x, aturan) { const s = arah(r, aturan), p = x === null ? ambil(r, GANJIL) : x - s * antara(r, 0, 3), d = antara(r, 4, 7), m = antara(r, 1, d - 1), h = antara(r, 2, 4), l = p + s * d, k = m * (d - m); if (Math.abs(p) > 5 || Math.abs(l) > 6 || h * d * d > 20 * k) return null;   // puncaknya paling tinggi 5
      return { luas: true, sisi: s, t: [[-h, k], [h * (p + l), k], [-h * p * l, k]].map(K.pecah), wajib: [[p, 0], [l, 0], [p + s * m, h]], pijak: [p, 0], darat: [l, 0], lawan: [l + s * TEBAS, 0], kelak: 0, titik: [[l, 0], [p + s * m, h]], jangka: [p, l + s * (TEBAS + .6)], rt: [p, l] }; },
    /* Soal di bawah memakai sumbu yang sudah pindah: semua koordinat dihitung dari Origin Stone yang baru, dan pijakan berada di y negatif. */
    /* Origin Stone naik n kotak. Lompatannya sama, hanya c yang berubah. q = persamaan sebelum batu naik. */
    naik(r, n, x, aturan) { const s = arah(r, aturan), x0 = x ?? ambil(r, GANJIL), d = ambil(r, [2, 2, 4]), p = x0 + s * d, q = antara(r, 3, 5), x1 = p + s * d;
      return { sisi: s, q: K.dariPuncak(p, q, x0, 0), t: K.dariPuncak(p, q - n, x0, -n), wajib: [[x0, -n], [p, q - n], [x1, -n]], pijak: [x0, -n], darat: [x1, -n], lama: [2], jangka: [x0, x1], rt: [x0, x1] }; },
    /* Terjangan (a > 0) ditebas di titik terendahnya, yang berada di bawah sumbu x. */
    terjang(r, n, x, aturan) { const s = arah(r, aturan), x0 = x ?? ambil(r, GANJIL), d = antara(r, 1, 2), p = x0 + s * d, m = antara(r, 1, n - 1), e = antara(r, 1, 2), x1 = p + s * d;
      return { sisi: s, q: K.dariPuncak(p, -m, p + e, 0), t: K.dariPuncak(p, -m, x0, -n), wajib: [[x0, -n], [p, -m], [x1, -n]], pijak: [x0, -n], darat: [x1, -n], lawan: [p + s * (e + .6), 1.6], jangka: [x0, x1, p - e, p + s * (e + 1)], rs: [p - e * 1.3, p + e * 1.3], rt: [x0, x1] }; },
    /* Terjangan ditembak saat naga naik melewati sumbu x. Crystal melayang di sumbu x. */
    tembak(r, n, x, aturan) { const s = -arah(r, aturan), k = antara(r, 1, 3), j = antara(r, 1, 2), l = (x ?? ambil(r, GANJIL)) - s * (2 * k + j), e = antara(r, 1, 2), m = antara(r, 1, n - 1), c = l + s * 2 * k, h = antara(r, 1, 5 - n);
      return { sisi: -s, q: K.dariPuncak(l - s * e, -m, l, 0), t: K.dariPuncak(l + s * k, h, l, 0), wajib: [[c, 0], [l, 0], [l + s * k, h]], crystal: [c, 0], melayang: true, tinggi: h, arah: s, pijak: [c + s * j, -n], lawan: [l, 0], jangka: [l - s * 2 * e, c + s], rs: [l - 2 * s * e, l], rt: [c, l] }; },
    /* Di bawah ini Ren adalah titik asal dan selalu di tengah layar. Ia bergerak bebas, jadi koordinat pendekar berubah walau pendekar diam. */
    /* Fase kebal: sebelum tiap lompatan Ren menaik-turunkan pijakan yang masih utuh, lalu menghancurkan pijakan pendekar. Tiga titik diketahui:
       pijakan asal, celah api yang harus dilewati, dan pijakan tujuan. Tingginya berbeda, jadi puncaknya tidak di tengah kedua pijakan. */
    lompat(r, n, x, { hancur, sx: SX, sy: SY = SKALA_Y, beda, maks }) {
      for (let coba = 0; coba < 4000; coba++) { const sx = ambil(r, SX), sy = ambil(r, SY); if (beda && beda[0] === sx && beda[1] === sy) continue; const x0 = x ?? ambil(r, GANJIL), utuh = GANJIL.filter(v => !hancur.includes(v)), pijakan = Object.fromEntries(utuh.map(v => [v, antara(r, -n, 2)])), x1 = ambil(r, utuh), m = antara(r, Math.min(x0, x1) + 1, Math.max(x0, x1) - 1), h = antara(r, 1, 4), y0 = pijakan[x0], y1 = pijakan[x1];
        if (hancur.length === 2 && y1 !== -n) continue;   // lompatan terakhir: setinggi pijakan fase berikutnya
        if (![2, 4].includes(Math.abs(x1 - x0)) || !m || y0 === y1 || h <= Math.max(y0, y1)) continue;   // celah di x = 0 langsung memberi c
        const k1 = (h - y0) / (m - x0), k2 = (y1 - h) / (x1 - m), a = (k2 - k1) / (x1 - x0), b = k1 - a * (x0 + m), c = y0 - a * x0 * x0 - b * x0, p = -b / (2 * a), f = v => a * v * v + b * v + c, P = [a * sy / sx ** 2, b * sy / sx, c * sy].map(v => Math.round(v * 1e6) / 1e6);
        if (a >= 0 || !P.every((v, i) => Number.isInteger(v) && Math.abs(v) <= maks[i]) || (p - x0) * (p - x1) >= 0 || f(p) > 5) continue;   // naik dulu, turun di pijakan tujuan, tetap di layar
        if (utuh.some(v => (v - x0) * (v - x1) < 0 && [v - .7, v + .7].some(u => f(u) < pijakan[v] + .3))) continue;   // tidak menabrak pijakan di antaranya
        return { skala: [sx, sy], t: [[P[0] * sx ** 2, sy], [P[1] * sx, sy], [P[2], sy]], wajib: [[x0, y0], [m, h], [x1, y1]], pijak: [x0, y0], darat: [x1, y1], celah: [m, h], pijakan, tengah: true, jangka: [x0, x1], rt: [x0, x1] }; }
      return null; },
    /* Ren (titik asal) bergeser k kotak. x = letak pendekar sebelum Ren bergeser. Lompatannya sama; b dan c berubah. q = persamaan sebelum Ren bergeser. */
    geser(r, n, x) { const d = ambil(r, [1, 2, 2, 4]), q = d === 1 ? 1 : d === 4 ? 3 : antara(r, 2, 4), s = ambil(r, [1, -1]), k = ambil(r, [-3, -2, -1, 1, 2, 3]), x0 = (x ?? ambil(r, [-3, -2, 2, 3])) - k, P = x0 + s * d, p = P + k, x1 = P + s * d; if (!x0 || !x1) return null;   // dari x = 0 tidak ada retakan sayap yang bisa dicapai tanpa Ren bergeser lagi
      return { q: K.dariPuncak(p, q, p - s * d, -n), t: K.dariPuncak(P, q, x0, -n), wajib: [[x0, -n], [P, q], [x1, -n]], pijak: [x0, -n], darat: [x1, -n], lama: [1, 2], pindah: k, tengah: true, jangka: [x0, x1], rt: [x0, x1] }; },
    /* Retakan di sayap: pijakan dan puncak lompatan diketahui. Letaknya harus berada di sayap sprite/berserk.png (RETAKAN, diukur dari batu di dada). */
    retak(r, n, x) { const [px, q] = ambil(r, RETAKAN), p = px * ambil(r, [1, -1]), y0 = -n, x0 = x ?? p + ambil(r, [-2, 2]), s = Math.sign(x0 - p), d = Math.abs(x0 - p); if (d < 1 || d > 2) return null;
      return { t: K.dariPuncak(p, q, x0, y0), wajib: [[x0, y0], [p, q], [p - s * d, y0]], pijak: [x0, y0], darat: [p - s * d, y0], sasaran: [p, q], tengah: true, jangka: [x0, p - s * d], rt: [x0, p - s * d] }; },
    /* Serangan terakhir mengenai titik asal, jadi c = 0 di semua pilihan. Ren terhuyung menjauh sampai 4 kotak dari pendekar dan turun setinggi pijakannya. */
    akhir(r, n, x) { const s = Math.sign(x) || ambil(r, [1, -1]), d = 2, q = antara(r, 2, 5);
      return { t: K.dariPuncak(s * d, q, 0, 0), wajib: [[2 * s * d, 0], [s * d, q], [0, 0]], pijak: [2 * s * d, 0], tinggi: q, nol: true, tengah: true, pindah: (x ?? 4 * s) - 4 * s, jangka: [2 * s * d, -s], rt: [2 * s * d, 0] }; },
    /* Ren jatuh dari puncak p ke l. Siswa mencari akar yang searah dengan jatuhnya, lalu melompat ke sana. l tidak disebut di soal. */
    tolong(r, n, x) { const s = ambil(r, [1, -1]), x0 = x ?? ambil(r, GANJIL), l = x0 + s * 2 * antara(r, 1, 2), e = ambil(r, [2, 4]), p = l + (l > 0 ? -e : e), h = antara(r, 4, 5), q = antara(r, 2, 4);
      return { q: K.dariPuncak(p, h, l, 0), t: K.dariPuncak((x0 + l) / 2, q, x0, 0), wajib: [[x0, 0], [l, 0], [(x0 + l) / 2, q]], pijak: [x0, 0], darat: [l, 0], tinggi: q, lawan: [p, h], arah: Math.sign(l - p), jangka: [x0, l, p], rs: [p, l], rt: [x0, l] }; },
  };
  /* Gambar yang sama dari sisi seberang: dipakai bila pendekar sudah mendarat di ujung yang lain. */
  const seberang = g => { if (g.crystal) return g; const m = ([x, y]) => [2 * g.p - x, y]; return { ...g, sisi: -g.sisi, wajib: g.wajib.map(m), pijak: g.darat, darat: g.pijak, lawan: m(g.lawan), jangka: g.jangka.map(x => 2 * g.p - x), rs: g.rs.map(x => 2 * g.p - x), rt: [...g.rt].reverse() }; };
  /* Letak kiri jendela selebar layar ponsel; null = soalnya tidak muat. Lawan yang menunggu di RUMAH menentukan jendelanya, jadi jendela hanya berpindah bila lawan berganti sisi. */
  function jendela(g) {
    if (g.tiga) { const L = Object.values(g.tiga).map(jendela); return L.includes(null) ? null : L[0]; }
    if (g.tengah) { const a = Math.min(...g.jangka) - .8, b = Math.max(...g.jangka) + .8; return g.pijak[0] && g.jangka.every(x => Math.abs(x) <= 5) ? Math.max(b - LEBAR, Math.min(a, -LEBAR / 2)) : null; }
    if (g.sisi && !g.luas) return [...g.wajib.map(p => p[0]), ...(g.crystal && !g.melayang || g.lawan && g.tukik ? [g.rs[0]] : [])].every(x => x * g.sisi <= (g.melayang ? 4 : RUMAH) && x * g.sisi >= -JAUH) ? (g.sisi > 0 ? -.2 - JAUH : JAUH + .2 - LEBAR) : null;
    const a = Math.min(0, ...g.jangka) - 0.9, b = Math.max(0, ...g.jangka) + 0.9; return b - a > LEBAR ? null : (a + b - LEBAR) / 2; }
  const cocok = (k, wajib) => wajib.every(([x, y]) => K.nilai(k, x) === y);
  /* Empat pilihan = dua letak × dua nilai a (2×2), supaya tidak ada pilihan yang tampak paling mirip dengan yang lain.
     Semua pilihan melewati titik yang sudah tertulis di layar (pijakan, atau crystal), jadi memasukkan titik itu saja tidak menjawab soal:
     letak akar atau puncak serangan harus dibaca. Bila tinggi puncak disebut, dua pilihan setinggi itu.
     salah = akibat pilihan itu, ditulis sebagai sambungan "Lengkungmu …". */
  /* ---------- Pulau: pijakan melayang yang terlihat sejak awal giliran ---------- */
  const JARAK_PULAU = 2, TEPI_PULAU = 3;   // jarak antarpulau paling dekat, dan |x| terjauh supaya tidak menempel di pulau lawan (RUMAH)
  /* Pertarungan yang memakai pulau. Gema Werewolf dan ksatria tidak; fase kebal punya pijakannya sendiri (g.pijakan). */
  const berpulau = (id, g) => ['shaman', 'wyvern', 'naga', 'berserk', 'skyfall'].includes(id) && !g.luas && !g.pijakan;
  const PULAU_LAWAN = ['shaman', 'wyvern'];
  const batasPulau = g => g.tengah || g.melayang ? 5 : g.pijak[1] < 0 || g.arah && g.lawan ? 4 : TEPI_PULAU;
  /* Tempat mendarat yang ditawarkan keempat pilihan (kotak), setinggi pijakan. Yang benar selalu pertama. */
  function mendarat(o) { const g = o.gambar; if (!g.darat || g.crystal || g.nol) return []; const [x0, y0] = g.pijak, L = [g.darat[0]];
    for (const { k: [a, b, c] } of o.pilihan) if (Math.abs(K.nilai([a, b, c], x0 * o.sx) - y0 * o.sy) < 1e-9) { const x = (-b / a / o.sx) - x0; if (Number.isInteger(x) && Math.abs(x - x0) >= JARAK_PULAU && Math.abs(x) <= 5 && L.every(v => Math.abs(v - x) >= JARAK_PULAU)) L.push(x); } return L; }
  /* Susunan pulau untuk soal o. lama = pulau giliran sebelumnya dalam koordinat soal ini; yang pertama selalu pulau pendekar.
     Semua tempat mendarat yang ditawarkan diberi pulau, supaya letak pulau tidak mencoret pilihan apa pun; satu pulau lain mengisi ruang yang tersisa.
     dari = letak sebelumnya untuk digerakkan (null = muncul dari lava). Pulau tidak pernah menyeberangi pulau pendekar. hilang = pulau lama yang tenggelam. */
  function pulau(o, lama = [], r = Math.random) {
    const g = o.gambar, [x0, y0] = g.pijak, tepi = g.tengah ? 4 : TEPI_PULAU, P = [[x0, y0]], sisi = g.tengah || !g.sisi ? 0 : g.sisi, lega = x => !(sisi && x * sisi < -TEPI_PULAU) && P.every(p => Math.abs(p[0] - x) >= JARAK_PULAU), F = [g.q, g.t].filter(Boolean).map(q => q.map(([n, d]) => n / d));
    for (const x of mendarat(o)) if (!(PULAU_LAWAN.includes(o.cp) && Math.abs(x) === 5)) P.push([x, g.darat[1]]);   // di x = ±5 pulau lawan sudah ada
    const kosong = aduk(r, Array.from({ length: 2 * tepi + 1 }, (_, i) => i - tepi)), pernah = (x, y) => lama.some(p => p[0] === x && p[1] === y);
    /* Pulau tambahan bukan tempat mendarat, jadi tingginya boleh berbeda; tempat dan tingginya berganti tiap giliran. Ia tidak boleh menghalangi lintasan. */
    const bebas = (x, y) => F.every(([a, b, c]) => [-.7, 0, .7].every(e => { const v = a * (x + e) ** 2 + b * (x + e) + c; return v < y0 - 1.2 || v > y + .6; }));
    const tinggi = y0 > 0 ? [0, 1, 2, 3] : [y0, y0 + 1, y0 + 2], L = aduk(r, kosong.flatMap(x => tinggi.map(y => [x, y])));
    for (const [x, y] of [...L.filter(p => !pernah(...p)), ...L]) { if (P.length >= 4) break; if (lega(x) && !(g.nol && Math.abs(x) < 2) && bebas(x, y)) P.push([x, y]); }
    const hasil = P.map(ke => ({ ke, dari: null })), hilang = []; if (lama.length) hasil[0].dari = lama[0];
    for (const s of [-1, 1]) { const A = lama.slice(1).filter(p => (p[0] - lama[0][0]) * s > 0).sort((p, q) => (p[0] - q[0]) * s), B = hasil.slice(1).filter(p => (p.ke[0] - x0) * s > 0).sort((p, q) => (p.ke[0] - q.ke[0]) * s);
      /* Urutan kiri-kanan dijaga. Kelebihan di salah satu pihak dipilih supaya jumlah geserannya paling kecil. */
      const jodoh = (i, j) => { if (i === A.length || j === B.length) return { n: 0, L: [] }; const q = jodoh(i + 1, j + 1), C = [{ n: q.n + Math.abs(A[i][0] - B[j].ke[0]), L: [[i, j], ...q.L] }]; if (A.length - i > B.length - j) C.push(jodoh(i + 1, j)); if (B.length - j > A.length - i) C.push(jodoh(i, j + 1)); return C.sort((p, q) => p.n - q.n)[0]; };
      const { L } = jodoh(0, 0); for (const [i, j] of L) B[j].dari = A[i]; A.forEach((p, i) => { if (!L.some(q => q[0] === i)) hilang.push(p); }); }
    return { semua: hasil, hilang };
  }
  const tulisN = v => String(v).replace('-', '−'), desimal = v => tulisN(Math.round(v * 100) / 100).replace('.', ','), bukan0 = k => k.every(v => Number.isInteger(v) && v);
  const susun = (B, r, kunci) => { const L = B.map(k => ({ k, salah: kunci(k) })); return new Set(B.map(k => k.join())).size === 4 && L.filter(o => !o.salah.length).length === 1 ? aduk(r, L) : null; };
  function pilihan(jenis, g, balasan, serangan, { sx, sy }, maks, r, peringkat = null, utuh = false) {
    const [a, b, c] = balasan, [x0, y0] = [g.wajib[0][0] * sx, g.wajib[0][1] * sy], lewat = (a, b) => [a, b, y0 - a * x0 * x0 - b * x0], p = -b / (2 * a), puncak = ([a, b, c]) => [-b / (2 * a), c - b * b / (4 * a)], y = puncak(balasan)[1];
    const batas = k => Math.abs(k[0]) <= Math.max(utuh ? 12 : 20, maks[0]) && Math.abs(k[1]) <= 2 * maks[1] && Math.abs(k[2]) <= 2 * maks[2] && puncak(k)[1] <= (jenis === 'geser' ? 30 : 12) * sy;
    const aLain = aduk(r, [2 * a, 3 * a, a / 2, a / 3, a + 1, a - 1, a + 2, a - 2, a * 4, a / 4]).filter(v => Number.isInteger(v) && v < 0 && v !== a);
    const calon = (A, buat4, kunci) => A.map(buat4).filter(B => B.every(k => batas(k) && k[0] && k.every(Number.isInteger) && (g.nol || bukan0(k)))).map(B => susun(B, r, kunci)).filter(Boolean);
    /* Urutan besar angka jawaban benar (0 = terkecil, 3 = terbesar) diundi, supaya "pilih angka terkecil", "terbesar", atau "tengah" tidak menguntungkan.
       peringkat = urutan yang diminta; null dikembalikan bila gambar ini tidak bisa memenuhinya, lalu gambar lain dicoba. Tanpa permintaan, diundi dari yang ada. */
    const besarAngka = k => k.reduce((n, v) => n + Math.abs(v), 0), undi = L => { if (!L.length) return null; const per = [[], [], [], []]; for (const q of L) { const n = besarAngka(balasan); per[q.filter(o => besarAngka(o.k) < n).length].push(q); } const rata = L => { const A = {}; for (const q of L) (A[q.filter(o => Math.abs(o.k[0]) < Math.abs(a)).length + '/' + q.filter(o => o.k[0] === a).length] ??= []).push(q); return ambil(r, ambil(r, Object.values(A))); };   // urutan besar a juga diratakan
      if (peringkat !== null) return per[peringkat].length ? rata(per[peringkat]) : null; return rata(ambil(r, per.filter(q => q.length))); }, cari = (...v) => undi(calon(...v));
    /* Sumbu naik: bentuk lompatan tetap dan hanya c yang berubah. Pengecoh: c lama, atau lompatan lain dari pijakan yang sama. */
    if (jenis === 'naik') return cari(aLain, v => { const b2 = b + (a - v) * x0; return [balasan, [a, b, serangan[2]], [v, b2, c], [v, b2, serangan[2]]]; }, k => [k[2] !== c && `masih memakai nilai c yang lama (${tulisN(k[2])})`, k[0] !== a && 'bentuknya berbeda'].filter(Boolean));
    /* Titik asal bergeser: a tetap. Pengecoh: b lama atau b yang bergeser ke arah berlawanan (sama sering, supaya jawaban tidak selalu berangka terbesar), dan c yang tidak cocok dengan pijakan. */
    if (jenis === 'geser') return cari([serangan[1], 2 * b - serangan[1]], v => { const c2 = lewat(a, v)[2]; return [balasan, [a, v, c2], [a, b, c2], [a, v, c]]; }, k => [k[1] !== b && (k[1] === serangan[1] ? 'masih memakai nilai b yang lama' : 'bergeser ke arah yang berlawanan'), K.nilai(k, x0) !== y0 && 'tidak melewati pijakanmu'].filter(Boolean));
    /* Tiga titik: satu pengecoh juga melewati titik kedua atau ketiga. */
    if (jenis === 'lompat') { const T = g.wajib.map(([x, y]) => [x * sx, y * sy]), [m] = T[1 + Math.floor(r() * 2)]; return cari(aduk(r, [a - 1, a + 1, a - 2, a + 2, a - 3, a + 3]).filter(v => v < 0), v => { const b2 = b + (a - v) * (m + x0); return [balasan, lewat(v, b2), lewat(a, b2), lewat(v, b)]; }, k => T.filter(([x, y]) => K.nilai(k, x) !== y).slice(0, 1).map(([x, y]) => `tidak melewati (${tulisN(x)}, ${tulisN(y)})`)); }
    if (jenis === 'akhir') return cari(aLain, v => [balasan, [v, b / a * v, 0], [a, -b, 0], [v, -b / a * v, 0]], k => [-k[1] / k[0] !== x0 && 'tidak melewati pijakanmu', puncak(k)[1] !== y && `memuncak setinggi y = ${desimal(puncak(k)[1])}`].filter(Boolean));
    /* Dua akar dan satu titik. Dua pilihan punya akar kedua yang benar, dua pilihan memenuhi titik ketiga (tinggi puncak, atau titik yang harus dilewati), dan hanya satu yang memenuhi keduanya. */
    if (g.luas) { const [v] = [g.wajib[1][0] * sx], [tx, ty] = [g.wajib[2][0] * sx, g.wajib[2][1] * sy], sabit = jenis === 'sabit', dari = (a, w) => [a, -a * (x0 + w), a * x0 * w], kena = w => sabit ? ty / ((tx - x0) * (tx - w)) : a * ((v - x0) / (w - x0)) ** 2;
      const lain = aduk(r, [...(jenis === 'bola' ? [-a, -a] : []), 2 * a, 3 * a, a / 2, a / 3, a + 1, a - 1, a + 2, a - 2, a * 4, a / 4]).filter(k => Number.isInteger(k) && k && k !== a && (k * a > 0 || jenis === 'bola' && k === -a));
      const akar = [-v, ...[-4, -3, -2, -1, 1, 2, 3, 4].map(n => v + n * sx), ...(jenis === 'terkam' ? [g.pijak[0] * sx] : [])].filter(w => w !== v && w !== x0 && Math.abs(w - x0) <= 9 * sx && (sabit ? (w - tx) * (v - tx) > 0 && (w - v) * (v - x0) < 0 : (w - x0) * (v - x0) > 0 && Math.abs(w - x0) > sx));
      const L = aduk(r, [...new Set(akar)]).flatMap(w => { const A = kena(w); return Number.isInteger(A) && A ? lain.map(k => [w, A, k, ambil(r, [...lain, a].filter(q => q !== A))]) : []; });
      return cari(L, ([w, A, k, q]) => [balasan, dari(k, v), dari(A, w), dari(q, w)], k => { const w = -k[1] / k[0] - x0, e = puncak(k)[1], t = K.nilai(k, tx); return [w !== v && `${jenis === 'bola' ? 'berawal' : 'mendarat'} di x = ${tulisN(w)}`, sabit ? Math.abs(t - ty) > 1e-9 && `setinggi y = ${desimal(t)} di x = ${tulisN(tx)}` : Math.abs(e - ty) > 1e-9 && `${k[0] < 0 ? 'memuncak' : 'menyelam'} sampai y = ${desimal(e)}`].filter(Boolean); }); }
    /* Soal lain: letak puncak (atau tempat mendarat) lain yang masih di garis kotak. */
    const d = p - x0, bolehPulau = v => { if (utuh || g.crystal) return true; const x = (x0 + 2 * v) / sx, x1 = (x0 + 2 * d) / sx, b = batasPulau(g); return Math.abs(2 * v / sx) >= JARAK_PULAU && Math.abs(x - x1) >= JARAK_PULAU && (Math.abs(x) <= b || b === TEPI_PULAU && x * g.sisi === 5); }, letak = aduk(r, [-3, -2.5, -2, -1.5, -1, -.5, .5, 1, 1.5, 2, 2.5, 3].map(v => v * sx)).filter(v => v !== d && Math.abs(x0 + 2 * v) <= 9 * sx && bolehPulau(v)), searah = letak.filter(v => v * d > 0);
    const kunci = k => { const [u, v] = puncak(k), geser = u !== p, beda = Math.abs(v - y) > 1e-9; return g.tinggi ? [geser && `${g.crystal ? 'jatuh' : 'mendarat'} di x = ${tulisN(2 * u - x0)}`, beda && `memuncak setinggi y = ${desimal(v)}`].filter(Boolean) : geser || beda ? [`memuncak di x = ${desimal(u)}, y = ${desimal(v)}`] : []; }, titikA = L => L.map(([a, d]) => lewat(a, -2 * a * (x0 + d))), empat = (e, v) => titikA([[a, d], [v, d], [a, e], [v, e]]);
    const coba = (E, A) => E.flatMap(e => calon(A(e), v => empat(e, v), kunci));
    if (!g.tinggi) return undi(coba([...searah.slice(0, 4), ...letak.filter(v => v * d < 0).slice(0, 1)], () => aLain.slice(0, 4)));
    /* Dua pilihan setinggi puncak yang disebut dan dua pilihan di tempat yang benar: tempat lain e di sisi yang sama, atau cerminannya di sisi seberang.
       Yang sesisi didahulukan: arah lompatan dan tinggi puncak saja tidak cukup untuk menjawabnya. Nilai a kedua pengecoh lain bebas, supaya urutan besar angkanya beragam. */
    const dua = E => E.flatMap(e => { const u = a * d * d / (e * e); return Number.isInteger(u) ? aLain.flatMap(v => calon(aduk(r, [...aLain, a]).filter(w => w !== u).slice(0, 3), w => titikA([[a, d], [v, d], [u, e], [w, e]]), kunci)) : []; });
    return undi(dua(searah)) || undi(dua([-d].filter(bolehPulau))) || undi(dua(letak.filter(v => v * d < 0)));
  }
  /* Pendekar tetap di sekitar titik asal supaya serangan berikutnya selalu punya soal; b dan c tidak boleh 0, kecuali serangan terakhir. */
  const kurva = g => g.tiga ? [g.q, ...Object.values(g.tiga).map(v => v.t)] : g.q ? [g.q, g.t] : [g.t];
  const layak = (g, kam) => g.tiga ? kam !== null && Object.values(g.tiga).every(v => Math.abs(v.darat[0]) <= 3 && layak(v, kam)) : (g.tengah || g.crystal || g.luas || Math.abs(g.darat[0]) <= 3) && kam !== null && !(g.q && g.q.join() === g.t.join()) && (g.q ? [g.q, g.t] : [g.t]).every(k => k[1][0] && (g.nol || k[2][0]));
  /* Senjata yang dipakai untuk soal bertiga balasan. */
  const pakai = (o, senjata) => Object.assign(o, o.tiga[senjata], { senjata });
  /* Gambar g pada skala s = { sx, sy, persamaan } menjadi soal, atau null bila pengecohnya tidak ada. */
  function jadikan(aturan, jenis, g, kam, s, r) {
    const TOLAK = .85;   // peluang gambar dilewati bila peringkat undiannya tidak ada atau a = −1; tanpa ini jawaban crossbow 87% berangka terkecil
    const titik = L => L.map(([x, y]) => [x * s.sx, y * s.sy]);
    if (g.tiga) { const tiga = {}, serangan = s.persamaan[0]; let i = 1;
      for (const [w, v] of Object.entries(g.tiga)) { const wajib = titik(v.wajib), balasan = s.persamaan[i++]; if (!wajib.flat().every(Number.isInteger)) return null;
        /* Peringkat yang diminta berlaku untuk katana; dua senjata lain mengundi peringkatnya sendiri. */
        let P = null; for (const n of w === 'katana' ? [aturan.peringkat ?? null] : aduk(r, [0, 1, 2, 3])) if ((P = pilihan(v.jenis, v, balasan, serangan, s, aturan.maks, r, n, !!aturan.utuh)) || r() < TOLAK) break; if (!P || w !== 'katana' && balasan[0] === -1 && r() < TOLAK || P.filter(o => cocok(o.k, wajib)).length !== 1) return null; tiga[w] = { jenis: v.jenis, balasan, pilihan: P, wajib, gambar: v }; }
      return pakai({ jurus: aturan.jurus, gerak: aturan.gerak, sama: false, sx: s.sx, sy: s.sy, naik: 0, serangan, kam, tiga }, 'katana'); }
    const wajib = titik(g.wajib), balasan = s.persamaan[g.q ? 1 : 0], serangan = g.q ? s.persamaan[0] : null;
    const P = pilihan(jenis, g, balasan, serangan, s, aturan.maks, r, aturan.peringkat ?? null, !!aturan.utuh); if (!P || P.filter(o => cocok(o.k, wajib)).length !== 1) return null;
    return { jurus: aturan.jurus, sama: !!aturan.sama, jenis, sx: s.sx, sy: s.sy, naik: aturan.naik || 0, serangan, balasan, pilihan: P, wajib, gambar: g, kam, ...(aturan.kebal && { kebal: true, hancur: aturan.hancur }) };
  }
  function buat(aturan, r = Math.random, sebelum = null, x = null, batas = 5000) {
    for (let n = 0; n < batas; n++) {
      const jenis = Array.isArray(aturan.jenis) ? ambil(r, aturan.jenis) : aturan.jenis, naik = aturan.naik || 0, g = aturan.sama && sebelum ? (x === null || sebelum.gambar.pijak[0] === x ? sebelum.gambar : seberang(sebelum.gambar)) : GAMBAR[jenis](r, naik, x, aturan); if (!g || aturan.sisi && g.sisi && g.sisi !== aturan.sisi) continue; const kam = jendela(g), dua = kurva(g);
      if (!layak(g, kam)) continue;
      const S = K.cari(dua, { sx: aturan.sx, sy: aturan.sy ?? SKALA_Y, maks: aturan.maks }).filter(q => !(aturan.beda && aturan.beda[0] === q.sx && aturan.beda[1] === q.sy) && (!g.skala || g.skala[0] === q.sx && g.skala[1] === q.sy)); if (!S.length) { if (aturan.sama && sebelum) return null; continue; }
      const per = aturan.sx.map(x => S.filter(s => s.sx === x)).filter(L => L.length), hasil = jadikan(aturan, jenis, g, kam, ambil(r, ambil(r, per).slice(0, 2)), r); if (hasil) return hasil;
    }
    return null;
  }
  /* Skala bertahan SIKLUS_SKALA soal, lalu berganti. Skala siklus baru dipilih supaya soal sesudahnya juga ada, dari mana pun pendekar mulai.
     lewatiKebal: siklusnya diteruskan dari soal yang dilewati, supaya Origin Drift tetap soal kedua. */
  const rupa = s => s.tiga ? s.serangan.join() : [s.jenis, s.gambar.q, s.gambar.t].join(), KOLAM = new Map(), ADA = new Map(), acak = (r, L) => { for (let i = L.length; i > 1;) { const j = Math.floor(r() * i--); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  /* Semua gambar satu jenis serangan dari satu tempat berdiri, dikumpulkan sekali lalu disimpan. Mencari soal pada skala tertentu cukup menyaring daftar ini. */
  const CUKUP = 2.85;   // nilai soal yang langsung diterima: siklusnya bisa dilanjutkan, tidak kembar, peringkat angka mana pun
  const TANPA_KOLAM = ['lompat', 'retak', 'geser', 'akhir'], diundi = aturan => [].concat(aturan.jenis).some(j => TANPA_KOLAM.includes(j));
  function kolam(jenis, aturan, x, r) {
    const k = [jenis, aturan.naik || 0, !!aturan.datar, !!aturan.rendah, x].join(); if (KOLAM.has(k)) return KOLAM.get(k); const L = new Map();
    for (let i = 0; i < (jenis === 'tiga' ? 6000 : 600); i++) { const g = GAMBAR[jenis](r, aturan.naik || 0, x, { datar: aturan.datar, rendah: aturan.rendah }); if (!g) continue; const n = [kurva(g), g.wajib].join('|'); if (L.has(n)) continue; const kam = jendela(g); L.set(n, layak(g, kam) ? { jenis, g, kam, dua: kurva(g), terkecil: {} } : null); }
    const hasil = [...L.values()].filter(Boolean); KOLAM.set(k, hasil); return hasil;
  }
  /* Semua pasangan gambar dan skala yang memenuhi aturan, acak. Dua sy terkecil tiap gambar didahulukan supaya angkanya kecil. */
  function pasangan(aturan, x, r) {
    const depan = [], belakang = [];
    for (const jenis of [].concat(aturan.jenis)) for (const e of kolam(jenis, aturan, x, r)) { if (aturan.sisi && e.g.sisi && e.g.sisi !== aturan.sisi) continue;
      for (const sx of aturan.sx) { const m = e.terkecil[sx] ??= K.syTerkecil(e.dua, sx); let n = 0;
        for (const sy of aturan.sy ?? SKALA_Y) { if (sy % m || aturan.beda && aturan.beda[0] === sx && aturan.beda[1] === sy) continue; const persamaan = e.dua.map(k => K.terapkan(k, sx, sy)); if (persamaan.every(k => k.every((v, i) => Math.abs(v) <= aturan.maks[i]))) (n++ < 2 ? depan : belakang).push({ e, s: { sx, sy, persamaan } }); } } }
    /* Tiap sx dan jenis mendapat giliran yang sama, walaupun jumlah gambarnya berbeda. */
    const gilir = L => { const G = new Map(); for (const p of acak(r, L)) { const k = p.e.jenis + p.s.sx; if (!G.has(k)) G.set(k, []); G.get(k).push(p); } const D = acak(r, [...G.values()]), H = []; for (let i = 0; H.length < L.length; i++) for (const d of D) if (d[i]) H.push(d[i]); return H; };
    return [...gilir(depan), ...gilir(belakang)];
  }
  const kunciAda = (a, x) => JSON.stringify([a.jenis, a.naik, a.datar, a.rendah, a.sx, a.sy, a.maks, a.sisi, a.hancur, a.utuh, x]);
  /* Peringkat ukuran angka jawaban benar di antara keempat pilihan: 0 = terkecil, 3 = terbesar. */
  const peringkat = c => { const n = k => k.reduce((n, v) => n + Math.abs(v), 0), m = n(c.balasan); return c.pilihan.filter(p => n(p.k) < m).length; };
  const aTerkecil = c => c.pilihan.every(p => Math.abs(p.k[0]) >= Math.abs(c.balasan[0]));
  /* Calon soal satu per satu. */
  function* calon(aturan, sebelum, x, r) {
    if (x !== null && !aturan.sama && !diundi(aturan)) {
      /* aturan.urutan = peringkat yang diminta, dari yang paling diinginkan. Semua gambar dicoba untuk tiap peringkat, lalu tanpa permintaan. Pengecoh diundi, jadi gambar yang gagal dicoba lagi paling akhir. */
      const L = pasangan(aturan, x, r), bebas = { ...aturan, peringkat: null }; for (const [atur, kali] of [...(aturan.urutan || []).map(peringkat => [{ ...aturan, peringkat }, 2]), [bebas, 1], [bebas, 60]]) for (const q of L) { if (kali > 2 && q.ada) continue; let c = null; for (let i = 0; i < kali && !c; i++) c = jadikan(atur, q.e.jenis, q.e.g, q.e.kam, q.s, r); if (c) { q.ada = true; yield c; } } return; }
    for (const peringkat of aturan.urutan || []) for (let i = 0; i < 3; i++) { const c = buat({ ...aturan, peringkat }, r, sebelum, x, 150); if (!c) break; yield c; }
    for (let i = 0; i < 40; i++) { const c = buat({ ...aturan, peringkat: null }, r, sebelum, x, 1500); if (!c) return; yield c; }
  }
  function rangkaian(cp, r = Math.random, lewatiKebal = false) {
    let kini = null, x = null, n = 0, babak = -1, urut = lewatiKebal ? cp.pembuka.filter(q => q.kebal).length : 0; const antre = cp.pembuka.filter(q => !lewatiKebal || !q.kebal), hancur = [];
    const GANTI_SISI = ['wyvern', 'raja'].includes(cp.id) ? 1 : 1.6;   // nilai soal yang sesudah jawaban keliru hanya ada bila lawan pindah sisi: Wyvern dan Werewolf tidak boleh, yang lain boleh bila perlu
    const pada = (aturan, [sx, sy]) => ({ ...aturan, sx: [sx], sy: [sy], beda: null }), pilihBabak = sisa => { const b = cp.babak.findIndex(q => sisa > q.sampai + 1e-9); return b < 0 ? cp.babak.length - 1 : b; };
    /* Semua serangan yang mungkin datang sesudah ini: lanjutan babak sekarang, awal babak berikutnya, atau penutup. */
    const sesudah = sisa => { if (antre.length) return [antre[0], ...(cp.penutup && antre.length < SIKLUS_SKALA ? [cp.penutup] : [])]; const b = pilihBabak(sisa), L = cp.babak[b].siklus, i = b === babak ? n : 0; return [L[i % L.length], ...cp.babak.slice(b + 1, b + 2).map(q => q.siklus[0]), ...(cp.penutup ? [cp.penutup] : [])]; };
    /* [tempat berdiri, sisi lawan] untuk soal sesudah s: mendarat bila tepat; tetap di pijakan semula dengan lawan di sisi semula bila keliru (babaknya belum bisa berganti). */
    const tempat = s => { const g = s.gambar; if (s.tiga) return [[s.tiga.katana.gambar.darat[0]], [g.pijak[0], g.sisi]];  if (s.jenis === 'terkam') return [0, 1, 2, 3].map(n => [Math.max(-5, Math.min(5, g.pijak[0] - g.kelak * n)), g.kelak]);   // sesudah menghindar dan membalas, pendekar berada 0 sampai 3 kotak lebih jauh dari lawan
      return g.luas ? [[g.darat[0], g.kelak], [g.pijak[0], g.kelak]] : s.kebal ? [[g.darat[0]]] : [[g.crystal || !g.darat ? g.pijak[0] : g.darat[0]], [g.pijak[0], g.sisi]]; };
    /* Jawabannya bergantung pada aturan, skala, dan tempat berdiri saja, jadi cukup dihitung sekali. */
    const bisa = (a, x, s) => { const k = kunciAda(a, x); if (!ADA.has(k)) { const L = new Map(); let i = 0; L.adil = diundi(a); const P = new Set(); for (const c of calon(a, null, x, r)) { L.set(rupa(c), c); P.add(peringkat(c)); L.adil ||= P.size > 1; if (L.size > 1 && L.adil || i++ > 40) break; } ADA.set(k, L); } const L = ADA.get(k); return L.adil && [...L.keys()].some(q => q !== rupa(s)) ? 2 : Math.min(1, L.size); };   // 2 = ada soal lain dan peringkat angka jawabannya beragam, 1 = ada soal, 0 = tidak ada
    const lanjut = (s, sisa) => { const ganti = (urut + 1) % SIKLUS_SKALA === 0; return Math.min(...tempat(s).flatMap(([x, sisi]) => sesudah(sisa).slice(0, sisi ? 1 : 9).map(q => { const a = { ...q, ...(q.kebal && { hancur: [...hancur, s.gambar.pijak[0]] }) };
      if (!ganti || q === cp.penutup) { const p = pada({ ...a, sama: false }, [s.sx, s.sy]); return sisi && bisa({ ...p, sisi }, x, s) ? 2 : Math.min(sisi ? GANTI_SISI : 2, bisa(p, x, s)); } return !q.sama || buat({ ...a, beda: [s.sx, s.sy] }, r, s, x, 40) ? 2 : 1; }))); };
    function berikut(sisa = 1, tepat = false, penutup = false, sisi = 0, tempatKini = null) {
      if (kini) { const g = kini.gambar; x = ((tepat || kini.kebal) && !g.crystal && g.darat || g.pijak)[0]; if (kini.kebal) hancur.push(g.pijak[0]); if (tempatKini !== null) x = tempatKini; }   // fase kebal: yang jatuh ke lava pun muncul di pijakan tujuan
      let aturan, bebas; const akhir = penutup && cp.penutup; if (akhir) aturan = cp.penutup; else if (antre.length) aturan = antre.shift();
      else { const b = pilihBabak(sisa); if (b !== babak) { babak = b; n = 0; } const L = cp.babak[b].siklus; aturan = L[n++ % L.length]; }
      if (aturan.kebal) aturan = { ...aturan, hancur: [...hancur] };
      bebas = { ...aturan, sama: false }; if (kini) aturan = akhir || urut % SIKLUS_SKALA ? pada(aturan, [kini.sx, kini.sy]) : { ...aturan, beda: [kini.sx, kini.sy] };
      /* Berurutan: lawan di sisi semula, sisi bebas, tanpa syarat gambar sama, lalu contoh yang disimpan bisa() (lawan di sisi semula didahulukan: sesudah crossbow tepat pendekar tidak berpindah), dan paling akhir skala bebas (cadangan; lawan tetap meraung bila skalanya berganti). Soal yang persis sama dengan sebelumnya dihindari. */
      let s = null, nilai = -9; const urutan = acak(r, [0, 1, 2, 3]), hindariA = r() < .5, kembar = c => kini && !aturan.sama && rupa(c) === rupa(kini);
      for (const q of [...(sisi ? [{ ...aturan, sisi }] : []), aturan, ...(aturan.sama ? [{ ...aturan, sama: false }] : []), bebas]) { let i = 0; if (q === bebas && !s) { const L = [{ ...aturan, sisi: sisi || kini?.gambar.sisi }, aturan].flatMap(q => [...(ADA.get(kunciAda(q, x))?.values() || [])]), c = L.find(c => !kembar(c)) || L[0]; if (c) s = { ...c, jurus: aturan.jurus, gerak: aturan.gerak }; } if (q === bebas ? !s : nilai <= CUKUP) for (const c of calon(aturan.jenis === 'lompat' ? q : { ...q, urutan }, kini, x, r)) { if (i++ > 200 && nilai > 0) break; const v = (akhir ? 2 : lanjut(c, sisa)) * 2 - kembar(c) * 1.5 - urutan.indexOf(peringkat(c)) * .1 - (hindariA && c.gambar.luas && aTerkecil(c) ? 1.2 : 0); if (v > nilai) { s = c; nilai = v; } if (nilai > CUKUP) break; } if (nilai > 0) break; }
      if (!s) throw new Error(`tidak ada soal ${cp.id} ${aturan.jenis} dari x = ${x}, skala ${aturan.sx}:${aturan.sy}`);
      urut++; s.cp = cp.id; s.babak = cp.babak[babak]?.nama || ''; return kini = s;
    }
    return { berikut };
  }
  return { buat, rangkaian, pakai, cocok, LEBAR, TINGGI, PIJAKAN: GANJIL, RUMAH, TEBAS, berpulau, pulau, mendarat, JARAK_PULAU };
})();
if (typeof module !== 'undefined') module.exports = SoalKawah;
