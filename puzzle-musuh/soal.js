/* Data puzzle dan penilaiannya. Dipakai game.js di browser dan uji-soal.js di Node.
   Menambah puzzle: tambah satu objek di PUZZLE, lalu jalankan `node puzzle-musuh/uji-soal.js`.
   - hewan: 'hawk' atau 'griffin'. Titik yang mengikuti lintasan adalah cakarnya.
   - tenggeran: [x, y], semuanya sama tinggi; yang pertama tempat mulai. Tempat hinggap menjadi awal sambaran berikutnya.
   - jawaban: satu objek per sambaran untuk y = a(x − h)² + k. a = [pembilang, penyebut], pembilang boleh negatif.
   - petunjuk: 3 kalimat Nenek per sambaran. Petunjuk ke-1 juga menandai `pasangan`, ke-2 menggambar sumbu simetri x = h. */
(function (akar) {
  const ATURAN = { xMaks: 10, yMaks: 7 };   // di atas yMaks keluar layar, y = 0 tanah

  const PUZZLE = [
    { id: 'dive-1', nama: '1 sambaran', hewan: 'hawk', jatah: 1, tenggeran: [[0, 5], [8, 5], [10, 5]], sasaran: [[4, 1], [6, 2]],
      pesan: 'Kamu Mountain Hawk. Sambar semua sasaran, lalu hinggap di tenggeran lain.',
      jawaban: [{ a: [1, 4], h: 4, k: 1, pasangan: [[4, 1]], petunjuk: [
        'Kamu turun, menyambar, lalu naik lagi. Sasaran mana yang menjadi titik terendah?',
        'Titik terendah ada di sumbu simetri, tepat di tengah dua tenggeran yang sama tinggi.',
        'Pakai tenggeranmu (0, 5): 5 = a × (0 − 4)² + 1. Berapa a?'] }],
      penutup: 'a positif membuat lembah. k adalah tinggi titik terendahnya.' },

    { id: 'dive-2', nama: '2 sambaran', hewan: 'hawk', jatah: 2, tenggeran: [[0, 5], [4, 5], [8, 5]], sasaran: [[1, 2], [3, 2], [6, 3]],
      pesan: 'Tiga sasaran, dua sambaran. Sambaran kedua mulai dari tempat kamu hinggap.',
      jawaban: [
        { a: [1, 1], h: 2, k: 1, pasangan: [[1, 2], [3, 2]], petunjuk: [
          'Dua sasaran ini sama tinggi. Di mana sumbu simetrinya? Titik terendahnya tidak ditandai.',
          'Sumbu simetrinya x = 2. Dari sumbu, sasaran berjarak 1 dan tenggeranmu berjarak 2.',
          'Sasaran: a × 1² + k = 2. Tenggeran: a × 2² + k = 5. Kurangkan keduanya untuk mencari a.'] },
        { a: [1, 2], h: 6, k: 3, pasangan: [[6, 3]], petunjuk: [
          'Tinggal satu sasaran. Bandingkan letaknya dengan dua tenggeran di kiri dan kanannya.',
          'Sasaran ini tepat di tengah dua tenggeran, jadi ia titik terendahnya.',
          'Pakai tenggeranmu (4, 5): 5 = a × (4 − 6)² + 3. Berapa a?'] }],
      penutup: 'Jarak tenggerannya sama, tetapi a yang lebih besar menukik lebih dalam.' },

    { id: 'dive-3', nama: '3 sambaran', hewan: 'griffin', jatah: 3, tenggeran: [[0, 3], [4, 3], [8, 3], [10, 3]], sasaran: [[2, 1], [5, 6], [7, 6], [9, 1]],
      pesan: 'Sekarang kamu Griffin. Kamu bisa menukik atau menerkam ke atas. Kenai semuanya dalam tiga sambaran.',
      jawaban: [
        { a: [1, 2], h: 2, k: 1, pasangan: [[2, 1]], petunjuk: [
          'Sasaran ini lebih rendah daripada tenggeranmu. Lintasannya lembah atau bukit?',
          'Sumbu simetrinya x = 2, di tengah dua tenggeran.',
          'Pakai tenggeranmu (0, 3): 3 = a × (0 − 2)² + 1. Berapa a?'] },
        { a: [-1, 1], h: 6, k: 7, pasangan: [[5, 6], [7, 6]], petunjuk: [
          'Dua sasaran ini lebih tinggi daripada tenggeranmu. Apa artinya bagi tanda a?',
          'Sumbu simetrinya x = 6. Dari sumbu, sasaran berjarak 1 dan tenggeranmu berjarak 2.',
          'Sasaran: a × 1² + k = 6. Tenggeran: a × 2² + k = 3. Kurangkan keduanya untuk mencari a.'] },
        { a: [2, 1], h: 9, k: 1, pasangan: [[9, 1]], petunjuk: [
          'Sasaran terakhir di bawah lagi, tetapi dua tenggerannya berdekatan.',
          'Sumbu simetrinya x = 9. Jaraknya ke tenggeranmu hanya 1.',
          'Pakai tenggeranmu (8, 3): 3 = a × (8 − 9)² + 1. Berapa a?'] }],
      penutup: 'Sasaran di bawah tenggeran: a positif. Sasaran di atas tenggeran: a negatif.' }
  ];

  const sama = (u, v) => Math.abs(u - v) < 1e-9;
  const tinggi = (l, x) => l.a[0] / l.a[1] * (x - l.h) ** 2 + l.k;
  /* Jarak mendatar dari sumbu simetri ke titik setinggi y. */
  const lebar = (l, y) => Math.sqrt((y - l.k) * l.a[1] / l.a[0]);

  /* Menilai satu sambaran dari tenggeran `di` terhadap sasaran yang tersisa.
     hasil: 'kena', 'meleset' (hinggap tanpa sasaran), 'jatuh' (tanpa tenggeran di ujung), 'tanah', 'tinggi',
            'diam' (titik balik tepat di tenggeran), 'lepas' (lintasan tidak mulai dari tenggeran).
     ke: x tempat penerbangan berakhir; hinggap: tenggeran tujuan atau null; kena: sasaran baru yang dilewati. */
  function nilai(l, di, sisa, tenggeran) {
    const [x0, y0] = di, naik = l.a[0] > 0;
    if (!sama(tinggi(l, x0), y0)) return { hasil: 'lepas', ke: x0, hinggap: null, kena: [] };
    if (sama(l.h, x0)) return { hasil: 'diam', ke: x0, hinggap: null, kena: [] };
    const s = Math.sign(l.h - x0), lewat = ke => sisa.filter(([x, y]) => (x - x0) * s > 0 && (ke - x) * s > 0 && sama(tinggi(l, x), y));
    const akhir = (hasil, ke, hinggap = null) => ({ hasil, ke, hinggap, kena: lewat(ke) });
    if (naik && l.k <= 0) return akhir('tanah', l.h - s * lebar(l, 0));
    if (!naik && l.k > ATURAN.yMaks) return akhir('tinggi', l.h - s * lebar(l, ATURAN.yMaks + 0.6));
    const t = tenggeran.filter(([x, y]) => (x - x0) * s > 0 && sama(tinggi(l, x), y)).sort((u, v) => (u[0] - v[0]) * s)[0];
    if (!t) return akhir('jatuh', l.h + s * lebar(l, naik ? ATURAN.yMaks + 0.6 : 0));
    const n = akhir('kena', t[0], t); if (!n.kena.length) n.hasil = 'meleset'; return n;
  }

  /* Semua susunan sambaran yang mengenai semua sasaran, untuk a, h, k berapa pun:
     dua tenggeran sama tinggi dan satu sasaran sudah menentukan satu parabola. tanda = 1 hanya mencoba a > 0. */
  function semuaSolusi(P, jatah = P.jatah, tanda = 0) {
    const keluar = [];
    (function cari(di, sisa, urut) {
      if (!sisa.length) { keluar.push(urut); return; }
      if (urut.length === jatah) return;
      for (const t of P.tenggeran) {
        const pernah = [];
        for (const [x, y] of sisa) {
          if (t === di || (x - di[0]) * (x - t[0]) >= 0) continue;
          const h = (di[0] + t[0]) / 2, d = (di[0] - h) ** 2 - (x - h) ** 2, a = (di[1] - y) / d, l = { a: [a, 1], h, k: di[1] - a * (di[0] - h) ** 2 };
          if (a === 0 || a * tanda < 0 || pernah.some(v => sama(v, a))) continue; pernah.push(a);
          const n = nilai(l, di, sisa, P.tenggeran); if (n.hasil === 'kena') cari(n.hinggap, sisa.filter(s => !n.kena.includes(s)), [...urut, l]);
        }
      }
    })(P.tenggeran[0], P.sasaran, []);
    return keluar;
  }

  const SOAL = { ATURAN, PUZZLE, tinggi, nilai, semuaSolusi, sama };
  if (typeof module !== 'undefined') module.exports = SOAL; else akar.SOAL = SOAL;
})(this);
