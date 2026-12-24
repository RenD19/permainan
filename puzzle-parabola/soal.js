/* Data puzzle dan penilaiannya. Dipakai game.js di browser dan uji-soal.js di Node.
   Menambah puzzle: tambah satu objek di PUZZLE, lalu jalankan `node puzzle-parabola/uji-soal.js`.
   - mulai: x pijakan pertama (y = 0). Titik mendarat menjadi pijakan serangan berikutnya.
   - sasaran: [x, y] bilangan bulat. jatah: jumlah serangan.
   - jawaban: satu objek per serangan. a ditulis sebagai [pembilang, penyebut] dari besar a (tandanya selalu −).
   - petunjuk: 3 kalimat Nenek per serangan. Petunjuk ke-1 juga menandai `pasangan`, ke-2 menggambar sumbu simetri bila `sumbu` diisi. */
(function (akar) {
  const ATURAN = { xMin: 0, xMaks: 10, yMaks: 7 };   // lompatan dengan puncak di atas yMaks keluar layar

  const PUZZLE = [
    { id: 'katana-1', nama: '1 serangan', jatah: 1, mulai: 0, sasaran: [[2, 4], [4, 4]],
      pesan: 'Kenai semua sasaran dengan satu lompatan.',
      jawaban: [{ q: 6, a: [1, 2], pasangan: [2, 4], sumbu: 3, petunjuk: [
        'Kedua sasaran sama tinggi. Apa artinya bagi sumbu simetri?',
        'Sumbu simetri tepat di tengah kedua sasaran, x = 3. Titik mendarat sejauh pijakan dari sumbu itu.',
        'Pakai titik (2, 4): 4 = −a × 2 × (2 − 6). Berapa a?'] }],
      penutup: 'Dua sasaran yang sama tinggi berjarak sama dari sumbu simetri.' },

    { id: 'katana-2', nama: '2 serangan', jatah: 2, mulai: 0, sasaran: [[1, 2], [2, 2], [4, 2], [7, 2]],
      pesan: 'Empat sasaran, dua lompatan. Lompatan kedua mulai dari titik mendarat lompatan pertama.',
      jawaban: [
        { q: 3, a: [1, 1], pasangan: [1, 2], sumbu: 1.5, petunjuk: [
          'Coba pasangkan dua sasaran yang bertanda dulu.',
          'Sumbu simetrinya x = 1,5. Pijakan 0, jadi titik mendarat ada di seberangnya.',
          'Pakai titik (1, 2): 2 = −a × 1 × (1 − 3). Berapa a?'] },
        { q: 8, a: [1, 2], pasangan: [4, 7], sumbu: 5.5, petunjuk: [
          'Sisa dua sasaran sama tinggi dan ada di sisi yang sama.',
          'Sumbu simetrinya x = 5,5. Pijakanmu di x = 3.',
          'Pakai titik (4, 2): 2 = −a × (4 − 3) × (4 − 8). Berapa a?'] }],
      penutup: 'Lompatan pertama menentukan dari mana lompatan kedua dimulai.' },

    { id: 'katana-3', nama: '3 serangan', jatah: 3, mulai: 0, sasaran: [[1, 2], [2, 2], [4, 2], [5, 2], [7, 3], [8, 4]],
      pesan: 'Enam sasaran, tiga lompatan. Rencanakan pasangannya sebelum melompat.',
      jawaban: [
        { q: 3, a: [1, 1], pasangan: [1, 2], sumbu: 1.5, petunjuk: [
          'Enam sasaran dan tiga lompatan: dua sasaran tiap lompatan. Mulai dari yang bertanda.',
          'Sumbu simetrinya x = 1,5.',
          'Pakai titik (1, 2): 2 = −a × 1 × (1 − 3). Berapa a?'] },
        { q: 6, a: [1, 1], pasangan: [4, 5], sumbu: 4.5, petunjuk: [
          'Lihat dua sasaran sama tinggi yang paling dekat.',
          'Sumbu simetrinya x = 4,5. Pijakanmu di x = 3.',
          'Pakai titik (4, 2): 2 = −a × (4 − 3) × (4 − 6). Berapa a?'] },
        { q: 10, a: [1, 1], pasangan: [7, 8], petunjuk: [
          'Kedua sasaran ini tidak sama tinggi. Bagi tinggi tiap sasaran dengan jaraknya dari pijakan.',
          'Hasilnya 3 ÷ 1 = 3 di x = 7 dan 4 ÷ 2 = 2 di x = 8. Bila terus turun 1, di x berapa hasilnya 0? Di situlah titik mendarat.',
          'Pakai titik (8, 4): 4 = −a × (8 − 6) × (8 − 10). Berapa a?'] }],
      penutup: 'Nilai a ketiganya sama. Lompatan yang lebih lebar menjadi lebih tinggi.' }
  ];

  /* Tinggi lompatan y = −(n/d)(x − p)(x − q) sebagai pecahan [pembilang, penyebut]. */
  const tinggi = (l, x) => [-l.a[0] * (x - l.p) * (x - l.q), l.a[1]];
  const kena = (l, s) => s[0] > Math.min(l.p, l.q) && s[0] < Math.max(l.p, l.q) && tinggi(l, s[0])[0] === s[1] * l.a[1];
  const puncak = l => l.a[0] * (l.q - l.p) ** 2 / (4 * l.a[1]);

  /* Menilai satu serangan terhadap sasaran yang masih tersisa.
     hasil: 'kena' (daftar sasaran baru), 'tinggi' (keluar layar), 'meleset'. */
  function nilai(l, sisa) {
    if (puncak(l) > ATURAN.yMaks) return { hasil: 'tinggi', kena: [] };
    const k = sisa.filter(s => kena(l, s));
    return { hasil: k.length ? 'kena' : 'meleset', kena: k };
  }

  /* Semua susunan serangan yang mengenai semua sasaran. a dihitung dari sasaran, jadi berlaku untuk a berapa pun. */
  function semuaSolusi(P, jatah = P.jatah) {
    const fpb = (a, b) => b ? fpb(b, a % b) : a, keluar = [];
    (function cari(p, sisa, urut) {
      if (!sisa.length) { keluar.push(urut); return; }
      if (urut.length === jatah) return;
      for (let q = ATURAN.xMin; q <= ATURAN.xMaks; q++) {
        const pernah = new Set();
        for (const [x, y] of P.sasaran) {
          if (x <= Math.min(p, q) || x >= Math.max(p, q)) continue;
          const d = -(x - p) * (x - q), g = fpb(y, d), l = { p, q, a: [y / g, d / g] }, k = l.a.join('/');
          if (pernah.has(k)) continue; pernah.add(k);
          const n = nilai(l, sisa); if (n.hasil === 'kena') cari(q, sisa.filter(s => !n.kena.includes(s)), [...urut, l]);
        }
      }
    })(P.mulai, P.sasaran, []);
    return keluar;
  }

  const SOAL = { ATURAN, PUZZLE, tinggi, puncak, nilai, semuaSolusi };
  if (typeof module !== 'undefined') module.exports = SOAL; else akar.SOAL = SOAL;
})(this);
