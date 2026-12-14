/* Generator soal acak dan daftar level Pulau 1 dan Pulau 2.
 *
 * Setiap level punya fungsi buat() yang menghasilkan daftar soal baru setiap kali level dimulai,
 * jadi siswa yang duduk bersebelahan hampir selalu mendapat angka berbeda.
 * Satu soal berisi satu atau beberapa langkah. Setiap langkah dinilai sendiri.
 *
 * Jenis level:
 *   perkenalan  kalkulator boleh dipakai, petunjuk ada
 *   latihan     tanpa kalkulator, hanya sudut istimewa atau nilai yang diberikan (kartu nilai), petunjuk ada
 *   ujian       tanpa kalkulator, tanpa petunjuk, satu kali kesempatan per langkah
 */
(function () {
  'use strict';
  var J = window.Jawaban;

  /* ---------- Bantuan angka ---------- */
  function acak(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function acakInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function kocok(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fpb(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function angka(x) { var r = Math.round(x * 100) / 100; return String(r).replace('.', ','); }
  /** √n dalam bentuk paling sederhana, mis. 12 -> "2√3", 25 -> "5". */
  function akar(n) {
    var k = 1, m = n;
    for (var f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; }
    return m === 1 ? String(k) : (k > 1 ? k : '') + '√' + m;
  }
  function pecahan(p, q) { var g = fpb(p, q); p /= g; q /= g; return q === 1 ? String(p) : p + '/' + q; }
  function nilaiDari(teks) { var u = J.urai(teks); return u ? u.nilai : NaN; }
  function sama(a, b, tol) { return Math.abs(a - b) <= (tol || 1e-6); }
  /** Apakah bentuk akar masih bisa disederhanakan (mis. √8, √12). */
  function akarBelumSederhana(teks) {
    var m = /√(\d+)/g, h, ada = false;
    while ((h = m.exec(teks))) { var n = parseInt(h[1], 10); for (var f = 2; f * f <= n; f++) if (n % (f * f) === 0) ada = true; }
    return ada;
  }
  function pecahanBelumSederhana(teks) {
    var h = /^(\d+)\/(\d+)$/.exec(teks);
    return !!h && fpb(+h[1], +h[2]) > 1;
  }

  /** Pemeriksa umum untuk jawaban papan. kunci: teks bentuk sederhana. opsi.tol: toleransi jawaban pendekatan. */
  function cekNilai(kunci, opsi) {
    opsi = opsi || {};
    var target = opsi.nilai != null ? opsi.nilai : nilaiDari(kunci);
    return function (teks) {
      var u = J.urai(teks);
      if (!u) return { benar: false, pesan: 'Jawaban belum lengkap. Periksa susunan kepingannya.', kategori: null, belumLengkap: true };
      if (sama(u.nilai, target, opsi.tol)) {
        var catatan = '';
        if (teks !== kunci && (opsi.bentuk || []).indexOf(teks) < 0) {
          if (akarBelumSederhana(teks) || pecahanBelumSederhana(teks)) catatan = ' Bentuk sederhananya ' + J.tampilkan(kunci) + '.';
          else if (!opsi.tol) catatan = ' Bisa juga ditulis ' + J.tampilkan(kunci) + '.';
        }
        return { benar: true, pesan: 'Benar!' + catatan };
      }
      if (!opsi.tol && sama(u.nilai, target, 0.012) && u.koma) {
        return { benar: false, pesan: 'Hampir, tetapi itu pembulatan. Soal ini meminta nilai eksak: tulis dengan √ atau pecahan.', kategori: 'Menulis desimal, bukan nilai eksak' };
      }
      if (opsi.diagnosa) { var d = opsi.diagnosa(u.nilai, teks); if (d) return d; }
      return { benar: false, pesan: opsi.pesanSalah || 'Belum tepat. Coba periksa lagi langkahmu.', kategori: opsi.kategori || null, nilaiSiswa: u.nilai };
    };
  }

  var FUNGSI = {
    sin: { atas: 'depan', bawah: 'miring' },
    cos: { atas: 'samping', bawah: 'miring' },
    tan: { atas: 'depan', bawah: 'samping' }
  };
  var TABEL = {
    30: { sin: '1/2', cos: '√3/2', tan: '√3/3' },
    45: { sin: '√2/2', cos: '√2/2', tan: '1' },
    60: { sin: '√3/2', cos: '1/2', tan: '√3' }
  };
  var BENTUK_LAIN = { '√3/3': ['1/√3'], '√2/2': ['1/√2'] };

  var TRIPEL = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [7, 24, 25], [12, 16, 20]];

  /** Diagnosa jawaban rasio: nilai siswa dibandingkan dengan rasio lain dari sisi yang sama. */
  function diagnosaRasio(f, d, s, m) {
    var calon = [
      { v: d / m, nama: 'depan/miring', f: 'sin' }, { v: s / m, nama: 'samping/miring', f: 'cos' }, { v: d / s, nama: 'depan/samping', f: 'tan' },
      { v: m / d, nama: 'miring/depan' }, { v: m / s, nama: 'miring/samping' }, { v: s / d, nama: 'samping/depan' }
    ];
    var benarNama = FUNGSI[f].atas + '/' + FUNGSI[f].bawah;
    return function (nilai) {
      for (var i = 0; i < calon.length; i++) {
        if (calon[i].nama !== benarNama && sama(nilai, calon[i].v, 1e-6)) {
          var c = calon[i];
          var kat = kategoriRasio(f, c.nama);
          return { benar: false, pesan: 'Nilaimu sama dengan ' + c.nama + (c.f ? ' (itu ' + c.f + ' α)' : '') + '. ' + f + ' α butuh ' + benarNama + '.', kategori: kat };
        }
      }
      return null;
    };
  }
  function kategoriRasio(f, nama) {
    var x = nama.split('/'), benar = [FUNGSI[f].atas, FUNGSI[f].bawah];
    if (x[0] === benar[1] && x[1] === benar[0]) return 'Rasio terbalik (atas/bawah)';
    if ((x[0] === 'depan' && benar[0] === 'samping') || (x[0] === 'samping' && benar[0] === 'depan') ||
        (x[1] === 'depan' && benar[1] === 'samping') || (x[1] === 'samping' && benar[1] === 'depan')) return 'Tertukar sisi depan dan samping';
    return 'Salah memilih sisi rasio';
  }

  /* ---------- Bentuk segitiga acak untuk tampilan ---------- */
  function orientasiAcak() { return { rot: acakInt(0, 3), flip: Math.random() < 0.5 }; }

  /* =================================================================
   * TK 0 · Tukang Tangga (Pythagoras dan kesebangunan)
   * ================================================================= */
  function soalTangga(ujian) {
    var tipe = acak(['miring', 'miring', 'tinggi']);
    var a, b, kunci, teks, sisiCari, label, petunjuk;
    var flip = Math.random() < 0.5;
    if (tipe === 'miring') {
      if (Math.random() < 0.55) { var t = acak(TRIPEL.slice(0, 5)); var tukar = Math.random() < 0.5; a = tukar ? t[1] : t[0]; b = tukar ? t[0] : t[1]; }
      else { a = acakInt(1, 6); b = acakInt(2, 7); if (a === b && Math.random() < 0.5) b++; }
      kunci = akar(a * a + b * b);
      sisiCari = 'AB';
      teks = 'Kaki tangga berjarak <b>' + a + ' m</b> dari tembok. Ujung atasnya harus menyentuh tembok setinggi <b>' + b + ' m</b>. Berapa panjang tangga yang pas?';
      label = { CA: b + ' m', CB: a + ' m', AB: '? m' };
      petunjuk = [
        'Tangga adalah sisi miring: sisi di seberang sudut siku-siku antara tembok dan tanah.',
        'Pythagoras: miring² = ' + a + '² + ' + b + '².',
        'miring = √(' + (a * a) + ' + ' + (b * b) + ') = √' + (a * a + b * b) + '. Sederhanakan bila bisa.'
      ];
    } else {
      var L, pilih;
      if (Math.random() < 0.55) { var t2 = acak(TRIPEL.slice(0, 5)); var tk = Math.random() < 0.5; a = tk ? t2[1] : t2[0]; b = tk ? t2[0] : t2[1]; L = t2[2]; }
      else { L = acakInt(3, 8); a = acakInt(1, L - 1); b = Math.sqrt(L * L - a * a); }
      kunci = akar(L * L - a * a);
      pilih = L;
      sisiCari = 'CA';
      teks = 'Tangga sepanjang <b>' + pilih + ' m</b> disandarkan ke tembok. Kakinya berjarak <b>' + a + ' m</b> dari tembok. Setinggi apa ujung atas tangga di tembok?';
      label = { CA: '? m', CB: a + ' m', AB: pilih + ' m' };
      petunjuk = [
        'Yang dicari kaki tegak (tinggi di tembok), bukan sisi miring.',
        'Pythagoras: tinggi² = ' + pilih + '² − ' + a + '².',
        'tinggi = √(' + (pilih * pilih) + ' − ' + (a * a) + ') = √' + (pilih * pilih - a * a) + '. Sederhanakan bila bisa.'
      ];
      b = Math.sqrt(pilih * pilih - a * a);
    }
    var target = nilaiDari(kunci);
    var aa = a, bb = b;
    var langkah = {
      mode: 'papan', papan: { koma: true },
      teks: teks,
      segitiga: { a: a, b: b, gaya: 'tangga', flip: flip, rot: 0, label: label, sorot: (function () { var s = {}; s[sisiCari] = 'emas'; return s; })() },
      petunjuk: petunjuk,
      kunci: kunci,
      pembahasan: tipe === 'miring'
        ? 'miring = √(' + aa + '² + ' + bb + '²) = √' + (aa * aa + bb * bb) + ' = ' + J.tampilkan(kunci) + ' m'
        : 'tinggi = √(' + pilih + '² − ' + aa + '²) = √' + (pilih * pilih - aa * aa) + ' = ' + J.tampilkan(kunci) + ' m',
      cek: cekNilai(kunci, {
        pesanSalah: 'Belum pas.',
        diagnosa: function (v) {
          if (tipe === 'miring' && sama(v, aa + bb)) return { benar: false, pesan: 'Kamu menjumlahkan kedua sisi. Pythagoras menjumlahkan kuadratnya: ' + aa + '² + ' + bb + '², lalu diakarkan.', kategori: 'Menjumlahkan sisi tanpa kuadrat', nilaiSiswa: v };
          if (tipe === 'miring' && sama(v, aa * aa + bb * bb)) return { benar: false, pesan: 'Itu miring², belum diakarkan.', kategori: 'Lupa mengakarkan', nilaiSiswa: v };
          if (tipe === 'tinggi' && sama(v, Math.sqrt(pilih * pilih + aa * aa))) return { benar: false, pesan: 'Kamu menjumlahkan kuadrat. Tangga sudah sisi miring, jadi tinggi² = ' + pilih + '² − ' + aa + '².', kategori: 'Menjumlah, padahal harus mengurangi', nilaiSiswa: v };
          if (tipe === 'tinggi' && sama(v, pilih * pilih - aa * aa)) return { benar: false, pesan: 'Itu tinggi², belum diakarkan.', kategori: 'Lupa mengakarkan', nilaiSiswa: v };
          return null;
        }
      }),
      hantu: function (v) { return v > 0 ? { sisi: sisiCari, panjang: Math.min(v, target * 1.5) } : null; },
      pesanHantu: function (v) { return v < target ? 'Tangga kependekan: ' + angka(v) + ' < ' + angka(target) + '.' : 'Tangga kepanjangan: ' + angka(v) + ' > ' + angka(target) + '.'; }
    };
    return { tk: 0, langkah: [langkah] };
  }

  function soalBayangan() {
    var dasar = acak([[3, 4], [4, 3], [2, 3], [3, 2], [1, 2], [2, 5], [4, 5]]);
    var k = acak([2, 3, 1.5, 2.5]);   // faktor ≤ 3 agar segitiga kecil dan labelnya tetap terbaca
    var tinggiKecil = dasar[0], bayKecil = dasar[1];
    var bayBesar = bayKecil * k, tinggiBesar = tinggiKecil * k;
    var benda = acak([['tiang bendera', 'pohon'], ['tongkat', 'menara'], ['anak', 'gedung'], ['tiang lampu', 'pohon kelapa']]);
    var kunci = angka(tinggiBesar);
    return {
      tk: 0,
      langkah: [{
        mode: 'papan', papan: { koma: true, akar: false },
        teks: 'Pada saat yang sama, ' + benda[0] + ' setinggi <b>' + angka(tinggiKecil) + ' m</b> punya bayangan <b>' + angka(bayKecil) + ' m</b>, sedangkan bayangan ' + benda[1] + ' <b>' + angka(bayBesar) + ' m</b>. Berapa tinggi ' + benda[1] + '?',
        segitiga: { a: bayBesar, b: tinggiBesar, rot: 0, flip: Math.random() < 0.5, acuan: 'B', alfaTeks: '', dalam: { k: 1 / k, label: { CA: angka(tinggiKecil), CB: angka(bayKecil) } }, label: { CA: '?', CB: angka(bayBesar) }, sorot: { CA: 'emas' } },
        petunjuk: [
          'Sinar matahari sejajar, jadi kedua segitiga sebangun: sudut di ujung bayangan sama besar.',
          'Bayangan ' + benda[1] + ' ' + angka(bayBesar) + ' : ' + angka(bayKecil) + ' = ' + angka(k) + ' kali bayangan ' + benda[0] + '.',
          'Tinggi ' + benda[1] + ' = ' + angka(k) + ' × ' + angka(tinggiKecil) + '.'
        ],
        kunci: kunci,
        pembahasan: 'Faktor skala = ' + angka(bayBesar) + ' : ' + angka(bayKecil) + ' = ' + angka(k) + ', jadi tinggi = ' + angka(k) + ' × ' + angka(tinggiKecil) + ' = ' + kunci + ' m',
        cek: cekNilai(kunci, {
          nilai: tinggiBesar, bentuk: [String(tinggiBesar).replace('.', ',')],
          diagnosa: function (v) {
            if (sama(v, bayBesar * bayKecil / tinggiKecil)) return { benar: false, pesan: 'Perbandingannya terbalik. Tinggi : bayangan harus sama pada kedua benda: ' + angka(tinggiKecil) + ' : ' + angka(bayKecil) + '.', kategori: 'Perbandingan sebangun terbalik', nilaiSiswa: v };
            if (sama(v, tinggiKecil + (bayBesar - bayKecil))) return { benar: false, pesan: 'Kamu menambahkan selisih. Benda sebangun diperbesar dengan dikali, bukan ditambah.', kategori: 'Menambah, bukan mengalikan skala', nilaiSiswa: v };
            return null;
          }
        })
      }]
    };
  }

  /* =================================================================
   * TK 1 · Tandai Sisinya
   * ================================================================= */
  function soalTandai() {
    var o = orientasiAcak();
    var a = acakInt(3, 8), b = acakInt(2, 7);
    if (Math.abs(a - b) < 1) a += 2;
    var acuan = Math.random() < 0.5 ? 'A' : 'B';
    var benar = { depan: Segitiga.sisiDepan(acuan), samping: Segitiga.sisiSamping(acuan), miring: 'AB' };
    return {
      tk: 1,
      langkah: [{
        mode: 'label',
        teks: 'Seret label <b>Depan</b>, <b>Samping</b>, dan <b>Miring</b> ke sisi yang tepat terhadap sudut <b class="alfa-teks">α</b>.',
        segitiga: { a: a, b: b, rot: o.rot, flip: o.flip, acuan: acuan },
        benar: benar,
        petunjuk: [
          'Mulai dari sisi miring: selalu sisi terpanjang, di seberang tanda siku-siku.',
          'Sisi depan tidak menyentuh sudut α sama sekali. Ia ada di seberang α.',
          'Sisi samping menyentuh α dan juga sudut siku-siku.'
        ],
        pembahasan: 'Miring di seberang siku-siku, depan di seberang α, samping menempel pada α dan siku-siku.'
      }]
    };
  }

  /* =================================================================
   * TK 2 · Lab Bayangan (perkenalan, kalkulator boleh)
   * ================================================================= */
  function labAwal() { return { a: acakInt(5, 8), b: acakInt(2, 4) }; }
  var SERET_LAB = { maxA: 12, maxB: 9, snap: 0.1, min: 1 };

  function sudutDerajat(a, b) { return Math.atan2(b, a) * 180 / Math.PI; }

  function soalLabSudut() {
    var target = acak([25, 35, 40, 50, 55, 65]);
    var awal = labAwal();
    return {
      tk: 2,
      langkah: [{
        mode: 'seret', lab: true,
        teks: 'Seret titik <b>A</b> (atas) atau <b>B</b> (kanan) sampai sudut α sekitar <b>' + target + '°</b> (boleh selisih 1°).',
        segitiga: { a: awal.a, b: awal.b, acuan: 'B', seret: SERET_LAB },
        solusi: { a: 8 * Math.cos(target * Math.PI / 180), b: 8 * Math.sin(target * Math.PI / 180) },
        petunjuk: ['Sudut α ada di titik B. Menaikkan titik A membuat α lebih besar.', 'Lihat angka α di tabel sambil menyeret.', 'Geser pelan-pelan: satu kotak petak bisa mengubah α beberapa derajat.'],
        cek: function (st) {
          var al = sudutDerajat(st.a, st.b);
          if (Math.abs(al - target) <= 1) return { benar: true, pesan: 'Pas! α = ' + angka(al) + '°.' };
          return { benar: false, pesan: 'α sekarang ' + angka(al) + '°. ' + (al < target ? 'Perbesar sudutnya: naikkan A atau geser B ke kiri.' : 'Perkecil sudutnya: turunkan A atau geser B ke kanan.') };
        },
        pembahasan: 'Sudut α ditentukan oleh perbandingan tinggi dan alas segitiga.'
      }]
    };
  }

  function soalLabSkala() {
    var awal = { a: acakInt(3, 4), b: acakInt(2, 3) };
    var miring0 = Math.sqrt(awal.a * awal.a + awal.b * awal.b);
    var r0 = awal.b / miring0;
    return {
      tk: 2,
      langkah: [{
        mode: 'seret', lab: true, kunci: true,
        teks: '<b>Kunci sudut</b> menyala: segitiga hanya bisa diperbesar tanpa mengubah α. Seret titik B sampai sisi miring paling sedikit <b>dua kali</b> semula (' + angka(miring0) + ').',
        segitiga: { a: awal.a, b: awal.b, acuan: 'B', seret: { maxA: 12, maxB: 9, snap: 0.1, min: 1, kunci: true } },
        solusi: { a: awal.a * 2, b: awal.b * 2 },
        petunjuk: ['Seret titik B ke kanan.', 'Lihat kolom "miring" di tabel.', 'Sisi miring perlu ≥ ' + angka(2 * miring0) + '.'],
        cek: function (st) {
          var m = Math.sqrt(st.a * st.a + st.b * st.b);
          if (m >= 2 * miring0 - 0.05) return { benar: true, pesan: 'Segitiga sudah membesar ' + angka(m / miring0) + ' kali.' };
          return { benar: false, pesan: 'Sisi miring baru ' + angka(m) + '. Perbesar lagi sampai ≥ ' + angka(2 * miring0) + '.' };
        },
        pembahasan: ''
      }, {
        mode: 'pilihan', lab: true, kunci: true, lanjutSegitiga: true,
        teks: 'Segitigamu membesar, tetapi α tetap. Lihat kolom <b>depan/miring</b>. Apa yang terjadi?',
        pilihan: kocok([
          { teks: 'Tetap ' + angka(r0), benar: true },
          { teks: 'Ikut membesar', umpan: 'Lihat tabel: depan dan miring sama-sama membesar dengan faktor yang sama, jadi hasil baginya tetap.' },
          { teks: 'Mengecil', umpan: 'Lihat tabel lagi: nilainya tidak turun. Depan dan miring dikali faktor yang sama.' }
        ]),
        petunjuk: ['Bandingkan angka depan/miring sebelum dan sesudah diperbesar.', 'Depan dan miring sama-sama dikali faktor yang sama.', 'k·depan / k·miring = depan/miring.'],
        pembahasan: 'Saat segitiga diperbesar k kali, depan dan miring sama-sama dikali k, jadi depan/miring tidak berubah.',
        kartu: 'rasio'
      }]
    };
  }

  function soalLabUbahSudut() {
    var awal = { a: 8, b: acakInt(2, 3) };
    var al0 = sudutDerajat(awal.a, awal.b);
    var r0 = awal.b / Math.sqrt(awal.a * awal.a + awal.b * awal.b);
    return {
      tk: 2,
      langkah: [{
        mode: 'seret', lab: true,
        teks: 'Kunci sudut dimatikan. Seret titik <b>A</b> ke atas sampai α bertambah paling sedikit <b>15°</b> (sekarang ' + angka(al0) + '°).',
        segitiga: { a: awal.a, b: awal.b, acuan: 'B', seret: SERET_LAB },
        solusi: { a: 8, b: 8 * Math.tan((al0 + 20) * Math.PI / 180) },
        petunjuk: ['Titik A ada di puncak sisi tegak.', 'Seret A ke atas.', 'α perlu ≥ ' + angka(al0 + 15) + '°.'],
        cek: function (st) {
          var al = sudutDerajat(st.a, st.b);
          if (al >= al0 + 15 - 0.05) return { benar: true, pesan: 'α sekarang ' + angka(al) + '°.' };
          return { benar: false, pesan: 'α baru ' + angka(al) + '°. Naikkan lagi titik A.' };
        },
        pembahasan: ''
      }, {
        mode: 'pilihan', lab: true, lanjutSegitiga: true,
        teks: 'Sudut α membesar. Apa yang terjadi pada <b>depan/miring</b> (semula ' + angka(r0) + ')?',
        pilihan: kocok([
          { teks: 'Bertambah', benar: true },
          { teks: 'Tetap', umpan: 'Lihat tabel: angkanya berubah. Rasio hanya tetap bila sudutnya tetap.' },
          { teks: 'Berkurang', umpan: 'Lihat tabel lagi: sisi depan makin panjang dibanding miring.' }
        ]),
        petunjuk: ['Bandingkan dengan angka semula ' + angka(r0) + '.', 'Sisi depan bertambah lebih cepat daripada sisi miring.', 'Rasio berubah ketika sudutnya berubah.'],
        pembahasan: 'Rasio berubah bila sudut berubah. Jadi setiap sudut punya nilai depan/miring sendiri: itulah sin α.'
      }]
    };
  }

  function soalLabKalkulator() {
    var f = acak(['sin', 'cos', 'tan']);
    var sudut = acak([20, 35, 40, 50, 70]);
    var r = sudut * Math.PI / 180;
    var a = 8 * Math.cos(r), b = 8 * Math.sin(r);
    if (b > 8.5) { a *= 0.9; b *= 0.9; }
    var kolom = { sin: 'depan/miring', cos: 'samping/miring', tan: 'depan/samping' };
    return {
      tk: 2,
      langkah: [{
        mode: 'pilihan', lab: true, kunciTampil: true,
        teks: 'Segitiga ini punya α = <b>' + sudut + '°</b>. Buka <b>Kalkulator</b>, tekan ' + sudut + ' lalu <b>' + f + '</b>. Hasilnya sama dengan kolom mana di tabel?',
        segitiga: { a: a, b: b, acuan: 'B', seret: { maxA: 12, maxB: 9, snap: 0.1, min: 1, kunci: true } },
        pilihan: kocok(['depan/miring', 'samping/miring', 'depan/samping'].map(function (k) {
          return k === kolom[f] ? { teks: k, benar: true } : { teks: k, umpan: f + ' ' + sudut + '° di kalkulator tidak sama dengan ' + k + '. Bandingkan lagi angkanya.' };
        })),
        petunjuk: ['Ketuk tombol Kalkulator di kanan atas.', 'Ketik ' + sudut + ', lalu tekan ' + f + '.', 'Cari kolom tabel yang angkanya paling dekat dengan hasil kalkulator.'],
        pembahasan: f + ' α = ' + kolom[f] + '. Kalkulator menyimpan rasio ini untuk setiap sudut.',
        kartu: f
      }]
    };
  }

  function soalLabKonsep() {
    var s = acak([25, 40, 55]);
    var m1 = acak([4, 5, 6]), k = acak([10, 20, 100]);
    return {
      tk: 2,
      langkah: [{
        mode: 'pilihan', lab: true, tanpaSeret: true,
        teks: 'Segitiga siku-siku P dan Q sama-sama punya sudut <b>' + s + '°</b>. Sisi miring P = <b>' + m1 + ' cm</b>, sisi miring Q = <b>' + (m1 * k) + ' cm</b>. Pernyataan mana yang benar?',
        segitiga: { a: 7 * Math.cos(s * Math.PI / 180), b: 7 * Math.sin(s * Math.PI / 180), acuan: 'B', seret: SERET_LAB, alfaTeks: s + '°' },
        pilihan: kocok([
          { teks: 'sin ' + s + '° pada P dan Q sama', benar: true },
          { teks: 'sin ' + s + '° pada Q ' + k + ' kali lebih besar', umpan: 'Sisi depan Q memang ' + k + ' kali, tetapi sisi miringnya juga ' + k + ' kali. Rasionya sama.' },
          { teks: 'Tidak bisa dibandingkan karena ukurannya beda', umpan: 'Bisa: segitiga dengan sudut sama itu sebangun, jadi rasio sisinya sama.' }
        ]),
        petunjuk: ['Ingat percobaan kunci sudut tadi.', 'Segitiga dengan sudut sama itu sebangun.', 'Rasio sisi hanya bergantung pada sudut, bukan ukuran.'],
        pembahasan: 'Rasio trigonometri milik sudut, bukan milik ukuran segitiga.'
      }]
    };
  }

  /* =================================================================
   * TK 3 · Pabrik Rasio
   * ================================================================= */
  function sisiSegitiga(t) {
    // t = [kaki1, kaki2, miring]; kaki diacak ke posisi mendatar/tegak.
    var tukar = Math.random() < 0.5;
    return { a: tukar ? t[1] : t[0], b: tukar ? t[0] : t[1], c: t[2] };
  }
  function panjangSisi(seg, sisi) { return sisi === 'CA' ? seg.b : sisi === 'CB' ? seg.a : seg.c; }

  function soalPabrik(modePapan, ujian) {
    var s = sisiSegitiga(acak(TRIPEL.slice(0, 6)));
    var o = orientasiAcak();
    var acuan = Math.random() < 0.5 ? 'A' : 'B';
    var f = acak(['sin', 'cos', 'tan']);
    var depan = panjangSisi(s, Segitiga.sisiDepan(acuan)), samping = panjangSisi(s, Segitiga.sisiSamping(acuan)), miring = s.c;
    var atas = FUNGSI[f].atas === 'depan' ? depan : samping;
    var bawah = FUNGSI[f].bawah === 'miring' ? miring : samping;
    var kunci = pecahan(atas, bawah);
    var seg = { a: s.a, b: s.b, rot: o.rot, flip: o.flip, acuan: acuan, label: { CA: String(s.b), CB: String(s.a), AB: String(s.c) } };
    var petunjuk = [
      'Tentukan dulu nama tiap sisi terhadap α: depan, samping, miring.',
      'SOH-CAH-TOA: sin = depan/miring, cos = samping/miring, tan = depan/samping.',
      'Contoh: bila depan 3, samping 4, miring 5, maka ' + f + ' α = ' + { sin: '3/5', cos: '4/5', tan: '3/4' }[f] + '.'
    ];
    var pembahasan = f + ' α = ' + FUNGSI[f].atas + '/' + FUNGSI[f].bawah + ' = ' + J.tampilkan(atas + '/' + bawah) + (kunci !== atas + '/' + bawah ? ' = ' + J.tampilkan(kunci) : '');
    if (!modePapan) {
      return {
        tk: 3,
        langkah: [{
          mode: 'sisi', fungsi: f,
          teks: 'Bentuk <b>' + f + ' α</b>: ketuk sisi untuk <b>pembilang</b> (atas), lalu sisi untuk <b>penyebut</b> (bawah).',
          segitiga: seg,
          acuan: acuan,
          petunjuk: petunjuk, pembahasan: pembahasan, kunci: atas + '/' + bawah,
          kartu: f
        }]
      };
    }
    return {
      tk: 3,
      langkah: [{
        mode: 'papan', papan: { koma: false },
        teks: 'Tentukan nilai <b>' + f + ' α</b>. Tulis sebagai pecahan.',
        segitiga: seg,
        petunjuk: petunjuk, pembahasan: pembahasan, kunci: kunci,
        cek: cekNilai(kunci, { bentuk: [atas + '/' + bawah], diagnosa: diagnosaRasio(f, depan, samping, miring) }),
        kartu: f
      }]
    };
  }

  /* =================================================================
   * TK 4 · Detektif Segitiga
   * ================================================================= */
  var TRIPEL_PETAK = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [6, 8, 10], [8, 6, 10]];

  function soalDetektif(kartuNilai) {
    // t = [depan, samping, miring] untuk α di titik B (depan = sisi tegak, samping = sisi mendatar)
    var t, fDiberi, teksDiberi, kartu = null, sudutKartu = null;
    if (kartuNilai) {
      sudutKartu = acak([37, 53]);
      t = sudutKartu === 37 ? [3, 4, 5] : [4, 3, 5];
      fDiberi = acak(['sin', 'cos']);
      var nilaiKartu = fDiberi === 'sin' ? t[0] / t[2] : t[1] / t[2];
      kartu = [fDiberi + ' ' + sudutKartu + '° ≈ ' + angka(nilaiKartu)];
      teksDiberi = fDiberi + ' α = ' + angka(nilaiKartu) + ' = ' + J.tampilkan(pecahan(Math.round(nilaiKartu * 10), 10));
    } else {
      t = acak(TRIPEL_PETAK);
      fDiberi = acak(['sin', 'cos', 'tan']);
    }
    var nilai = { sin: [t[0], t[2]], cos: [t[1], t[2]], tan: [t[0], t[1]] };
    if (!kartuNilai) teksDiberi = fDiberi + ' α = ' + J.tampilkan(nilai[fDiberi][0] + '/' + nilai[fDiberi][1]);
    var target = nilai[fDiberi][0] / nilai[fDiberi][1];
    var fTanya = acak(['sin', 'cos', 'tan'].filter(function (x) { return x !== fDiberi; }));
    var kunci = pecahan(nilai[fTanya][0], nilai[fTanya][1]);
    var maxA = 16, maxB = 15;
    var awal = { a: acakInt(2, 6), b: acakInt(2, 6) };
    function rasioDari(a, b, f) { var m = Math.sqrt(a * a + b * b); return f === 'sin' ? b / m : f === 'cos' ? a / m : b / a; }
    if (Math.abs(rasioDari(awal.a, awal.b, fDiberi) - target) < 1e-6) awal.a++;
    var judulKartu = kartuNilai ? 'Pakai kartu nilai. Anggap α = ' + sudutKartu + '°, jadi ' : 'Diketahui ';
    var langkah1 = {
      mode: 'seret', detektif: true,
      teks: judulKartu + '<b>' + teksDiberi + '</b>. Seret titik A dan B sampai segitiga di petak cocok dengan petunjuk itu.',
      segitiga: { a: awal.a, b: awal.b, acuan: 'B', seret: { maxA: maxA, maxB: maxB, snap: 1, min: 1 }, sembunyiMiring: true },
      solusi: { a: t[1], b: t[0] },
      petunjuk: [
        FUNGSI[fDiberi].atas + '/' + FUNGSI[fDiberi].bawah + ' = ' + nilai[fDiberi][0] + '/' + nilai[fDiberi][1] + '. Sisi depan tegak, sisi samping mendatar.',
        fDiberi === 'tan' ? 'Atur sisi tegak ' + t[0] + ' dan sisi mendatar ' + t[1] + ' (atau kelipatannya).'
          : 'Sisi miring tidak bisa diseret langsung. Pakai Pythagoras: sisi kaki yang lain = √(' + t[2] + '² − ' + nilai[fDiberi][0] + '²).',
        'Atur sisi tegak ' + t[0] + ' dan sisi mendatar ' + t[1] + '.'
      ],
      cek: function (st) {
        var m = Math.sqrt(st.a * st.a + st.b * st.b);
        var r = rasioDari(st.a, st.b, fDiberi);
        if (Math.abs(r - target) < 1e-9) return { benar: true, pesan: 'Cocok! Kanvas memeriksa sisi miring: √(' + st.a + '² + ' + st.b + '²) = ' + akar(st.a * st.a + st.b * st.b) + '.', miring: akar(st.a * st.a + st.b * st.b) };
        return { benar: false, pesan: 'Dengan segitigamu, miring = √(' + st.a + '² + ' + st.b + '²) ≈ ' + angka(m) + ', jadi ' + fDiberi + ' α ≈ ' + angka(r) + ', bukan ' + angka(target) + '.', kategori: 'Sketsa tidak sesuai rasio yang diketahui' };
      },
      pembahasan: 'Sisi tegak ' + t[0] + ', sisi mendatar ' + t[1] + ', miring ' + t[2] + ' (atau kelipatannya).'
    };
    var langkah2 = {
      mode: 'papan', papan: { koma: !!kartuNilai },
      teks: (kartuNilai ? 'Dari segitigamu, tentukan <b>' + fTanya + ' ' + sudutKartu + '°</b>.' : 'Dari segitigamu, tentukan <b>' + fTanya + ' α</b>.'),
      lanjutSegitiga: true,
      petunjuk: ['Lihat panjang tiap sisi segitigamu.', fTanya + ' = ' + FUNGSI[fTanya].atas + '/' + FUNGSI[fTanya].bawah + '.', fTanya + ' α = ' + nilai[fTanya][0] + '/' + nilai[fTanya][1] + '.'],
      kunci: kunci,
      pembahasan: fTanya + ' α = ' + FUNGSI[fTanya].atas + '/' + FUNGSI[fTanya].bawah + ' = ' + J.tampilkan(nilai[fTanya][0] + '/' + nilai[fTanya][1]) + (kartuNilai ? ' = ' + angka(nilai[fTanya][0] / nilai[fTanya][1]) : ''),
      cek: cekNilai(kunci, { tol: kartuNilai ? 0.011 : 0, bentuk: kartuNilai ? [angka(nilai[fTanya][0] / nilai[fTanya][1])] : [], diagnosa: diagnosaRasio(fTanya, t[0], t[1], t[2]) })
    };
    return { tk: 4, kartuNilai: kartu, langkah: [langkah1, langkah2], kartu: 'detektif' };
  }

  /* =================================================================
   * TK 5 · Belah Persegi, Belah Segitiga
   * ================================================================= */
  function langkahTabel(sudut, f, kartuAkhir) {
    var kunci = TABEL[sudut][f];
    var bantuan = sudut === 45
      ? ['Pakai segitiga hasil potongan persegi: sudut 45°.', f + ' = ' + FUNGSI[f].atas + '/' + FUNGSI[f].bawah + '. Untuk 45°, depan = samping = sisi persegi, miring = diagonal.', 'Hasilnya ' + J.tampilkan(kunci) + '.']
      : ['Pakai segitiga hasil potongan: sudut 30° di puncak, 60° di alas.', 'Untuk ' + sudut + '°: depan = ' + (sudut === 30 ? 'setengah alas' : 'tinggi') + ', samping = ' + (sudut === 30 ? 'tinggi' : 'setengah alas') + ', miring = sisi segitiga.', 'Hasilnya ' + J.tampilkan(kunci) + '.'];
    return {
      mode: 'papan', papan: { koma: false }, lanjutSegitiga: true, tabel: { sudut: sudut, f: f },
      teks: 'Isi tabel: <b>' + f + ' ' + sudut + '°</b> = ?',
      petunjuk: bantuan, kunci: kunci,
      pembahasan: f + ' ' + sudut + '° = ' + J.tampilkan(kunci),
      cek: cekNilai(kunci, { bentuk: BENTUK_LAIN[kunci] || [] }),
      kartu: kartuAkhir || null
    };
  }

  function soalBelahPersegi() {
    var s = acak([1, 2, 3]);
    var diag = s === 1 ? '√2' : s + '√2';
    var langkah = [{
      mode: 'potong', bentuk: 'persegi', sisi: s,
      teks: 'Potong persegi bersisi <b>' + s + '</b> menjadi dua segitiga siku-siku: seret jarimu dari satu sudut ke sudut seberangnya.',
      petunjuk: ['Garis potongnya diagonal persegi.', 'Mulai dari salah satu titik sudut persegi.', 'Tarik garis ke titik sudut yang berseberangan (bukan yang bersebelahan).'],
      pembahasan: 'Diagonal membagi persegi menjadi dua segitiga siku-siku sama kaki dengan sudut 45°.'
    }, {
      mode: 'papan', papan: { koma: false }, lanjutSegitiga: true,
      teks: 'Berapa panjang <b>diagonal</b> persegi bersisi ' + s + '?',
      petunjuk: ['Diagonal adalah sisi miring segitiga 45-45-90.', 'Pythagoras: diagonal² = ' + s + '² + ' + s + '².', 'diagonal = √' + (2 * s * s) + ' = ' + diag + '.'],
      kunci: diag, pembahasan: 'diagonal = √(' + s + '² + ' + s + '²) = ' + J.tampilkan(diag),
      cek: cekNilai(diag, {}), panjangDiagonal: diag
    }];
    langkah.push(langkahTabel(45, 'sin'), langkahTabel(45, 'cos'), langkahTabel(45, 'tan'));
    return { tk: 5, langkah: langkah };
  }

  function soalBelahSegitiga() {
    var s = acak([2, 4]);
    var tinggi = s === 2 ? '√3' : '2√3';
    var langkah = [{
      mode: 'potong', bentuk: 'samasisi', sisi: s,
      teks: 'Segitiga sama sisi bersisi <b>' + s + '</b>, semua sudutnya 60°. Potong menjadi dua segitiga siku-siku: seret dari <b>puncak</b> lurus ke <b>tengah alas</b>.',
      petunjuk: ['Garis potongnya adalah garis tinggi.', 'Mulai dari titik puncak (atas).', 'Akhiri tepat di titik tengah alas, sehingga alas terbagi dua sama panjang.'],
      pembahasan: 'Garis tinggi membagi segitiga sama sisi menjadi dua segitiga 30-60-90.'
    }, {
      mode: 'papan', papan: { koma: false }, lanjutSegitiga: true,
      teks: 'Setengah alas = ' + (s / 2) + '. Berapa <b>tinggi</b> segitiga?',
      petunjuk: ['Tinggi adalah kaki tegak segitiga 30-60-90 dengan miring ' + s + ' dan alas ' + (s / 2) + '.', 'tinggi² = ' + s + '² − ' + (s / 2) + '².', 'tinggi = √' + (s * s - s * s / 4) + ' = ' + tinggi + '.'],
      kunci: tinggi, pembahasan: 'tinggi = √(' + s + '² − ' + (s / 2) + '²) = ' + J.tampilkan(tinggi),
      cek: cekNilai(tinggi, {}), panjangTinggi: tinggi
    }];
    ['sin', 'cos', 'tan'].forEach(function (f) { langkah.push(langkahTabel(30, f)); });
    ['sin', 'cos', 'tan'].forEach(function (f, i) { langkah.push(langkahTabel(60, f, i === 2 ? 'tabel' : null)); });
    return { tk: 5, langkah: langkah };
  }

  function soalNilaiIstimewa(ujian) {
    var sudut = acak([30, 45, 60]), f = acak(['sin', 'cos', 'tan']);
    var kunci = TABEL[sudut][f];
    return {
      tk: 5,
      langkah: [{
        mode: 'papan', papan: { koma: false }, tanpaSegitiga: true,
        teks: (ujian ? '' : 'Tanpa melihat tabel: ') + 'berapa <b>' + f + ' ' + sudut + '°</b>?',
        petunjuk: ['Bayangkan segitiga ' + (sudut === 45 ? '45-45-90 dari persegi bersisi 1' : '30-60-90 dari segitiga sama sisi bersisi 2') + '.',
          sudut === 45 ? 'Sisi 1, 1, dan diagonal √2.' : 'Sisi 1 (setengah alas), √3 (tinggi), 2 (miring).',
          f + ' = ' + FUNGSI[f].atas + '/' + FUNGSI[f].bawah + '.'],
        kunci: kunci,
        pembahasan: f + ' ' + sudut + '° = ' + J.tampilkan(kunci) + ' (dari segitiga ' + (sudut === 45 ? '1, 1, √2' : '1, √3, 2') + ')',
        cek: cekNilai(kunci, { bentuk: BENTUK_LAIN[kunci] || [] })
      }]
    };
  }

  /* =================================================================
   * Soal ujian Pulau 2: rasio dari satu rasio diketahui (tanpa seret)
   * ================================================================= */
  function soalRasioLain() {
    var t = acak([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]);
    var nilai = { sin: [t[0], t[2]], cos: [t[1], t[2]], tan: [t[0], t[1]] };
    var fDiberi = acak(['sin', 'cos', 'tan']);
    var fTanya = acak(['sin', 'cos', 'tan'].filter(function (x) { return x !== fDiberi; }));
    var kunci = pecahan(nilai[fTanya][0], nilai[fTanya][1]);
    return {
      tk: 4,
      langkah: [{
        mode: 'papan', papan: { koma: false },
        teks: 'α sudut lancip dan <b>' + fDiberi + ' α = ' + J.tampilkan(nilai[fDiberi][0] + '/' + nilai[fDiberi][1]) + '</b>. Tentukan <b>' + fTanya + ' α</b>.',
        segitiga: { a: t[1], b: t[0], acuan: 'B', rot: 0, flip: false, label: {} },
        petunjuk: ['Buat sketsa: ' + fDiberi + ' = ' + FUNGSI[fDiberi].atas + '/' + FUNGSI[fDiberi].bawah + '.', 'Cari sisi ketiga dengan Pythagoras.', fTanya + ' = ' + FUNGSI[fTanya].atas + '/' + FUNGSI[fTanya].bawah + '.'],
        kunci: kunci,
        pembahasan: 'Sisi depan ' + t[0] + ', samping ' + t[1] + ', miring ' + t[2] + ', jadi ' + fTanya + ' α = ' + J.tampilkan(kunci),
        cek: cekNilai(kunci, { diagnosa: diagnosaRasio(fTanya, t[0], t[1], t[2]) })
      }]
    };
  }

  function soalKartuNilaiUjian() {
    var sudut = acak([37, 53]);
    var t = sudut === 37 ? [3, 4, 5] : [4, 3, 5];
    var sinv = angka(t[0] / 5), cosv = angka(t[1] / 5);
    var kunci = pecahan(t[0], t[1]);
    return {
      tk: 4, kartuNilai: ['sin ' + sudut + '° ≈ ' + sinv, 'cos ' + sudut + '° ≈ ' + cosv],
      langkah: [{
        mode: 'papan', papan: { koma: true },
        teks: 'Pakai kartu nilai. Tentukan <b>tan ' + sudut + '°</b>.',
        segitiga: { a: t[1], b: t[0], acuan: 'B', rot: 0, flip: Math.random() < 0.5, alfaTeks: sudut + '°', label: {} },
        petunjuk: ['tan = depan/samping.', 'Dari sin dan cos: depan : miring = ' + sinv + ' dan samping : miring = ' + cosv + '.', 'tan ' + sudut + '° = ' + sinv + ' / ' + cosv + '.'],
        kunci: kunci,
        pembahasan: 'tan ' + sudut + '° = sin/cos = ' + sinv + ' / ' + cosv + ' = ' + J.tampilkan(kunci) + ' ≈ ' + angka(t[0] / t[1]),
        cek: cekNilai(kunci, { tol: 0.011, bentuk: [angka(t[0] / t[1])] })
      }]
    };
  }

  /* =================================================================
   * Daftar pulau dan level
   * ================================================================= */
  function ulang(n, f) { var h = []; for (var i = 0; i < n; i++) h.push(f(i)); return h; }

  var PULAU = [
    { n: 1, nama: 'Pulau Fondasi', ringkas: 'Pythagoras, kesebangunan, nama sisi', menit: '15–20 menit' },
    { n: 2, nama: 'Pulau Konsep', ringkas: 'Rasio sin, cos, tan dan sudut istimewa', menit: '25–30 menit' },
    { n: 3, nama: 'Pulau Terapan', ringkas: 'Pengukur Menara, Juru Mudi', segera: true },
    { n: 4, nama: 'Pulau Pemodelan', ringkas: 'Sketsa Dulu, Misi Ekspedisi', segera: true }
  ];

  var LEVEL = [
    {
      id: 'p1-tangga', pulau: 1, kode: '1.1', judul: 'Tukang Tangga', tk: 'TK 0', jenis: 'latihan', menit: '4–6',
      tujuan: 'Memakai Pythagoras dan kesebangunan segitiga siku-siku.',
      buat: function () { return ulang(4, function () { return soalTangga(); }).concat([soalBayangan(), soalBayangan()]); },
      kartu: 'pythagoras'
    },
    {
      id: 'p1-tandai', pulau: 1, kode: '1.2', judul: 'Tandai Sisinya', tk: 'TK 1', jenis: 'latihan', menit: '3–5',
      tujuan: 'Menamai sisi depan, samping, dan miring terhadap sudut α.',
      buat: function () { return ulang(6, function () { return soalTandai(); }); },
      kartu: 'sisi'
    },
    {
      id: 'p1-uji', pulau: 1, kode: '1.3', judul: 'Uji Pulau 1', jenis: 'ujian', menit: '4–6',
      tujuan: 'Skor minimal 80% membuka Pulau Konsep.',
      buat: function () { return kocok([soalTangga(true), soalTangga(true), soalBayangan(), soalTandai(), soalTandai(), soalTandai()]); }
    },
    {
      id: 'p2-lab', pulau: 2, kode: '2.1', judul: 'Lab Bayangan', tk: 'TK 2', jenis: 'perkenalan', menit: '5–6',
      tujuan: 'Menemukan bahwa rasio dua sisi tetap untuk sudut yang sama.',
      buat: function () { return [soalLabSudut(), soalLabSkala(), soalLabUbahSudut(), soalLabKalkulator(), soalLabKonsep()]; }
    },
    {
      id: 'p2-pabrik', pulau: 2, kode: '2.2', judul: 'Pabrik Rasio', tk: 'TK 3', jenis: 'latihan', menit: '4–6',
      tujuan: 'Menghitung sin, cos, tan dari panjang sisi.',
      buat: function () { return [soalPabrik(false), soalPabrik(false), soalPabrik(false), soalPabrik(true), soalPabrik(true), soalPabrik(true)]; }
    },
    {
      id: 'p2-detektif', pulau: 2, kode: '2.3', judul: 'Detektif Segitiga', tk: 'TK 4', jenis: 'latihan', menit: '5–6',
      tujuan: 'Menentukan dua rasio lain bila satu rasio diketahui.',
      buat: function () { return kocok([soalDetektif(false), soalDetektif(false), soalDetektif(false), soalDetektif(true)]); }
    },
    {
      id: 'p2-belah', pulau: 2, kode: '2.4', judul: 'Belah Persegi, Belah Segitiga', tk: 'TK 5', jenis: 'latihan', menit: '5–6',
      tujuan: 'Menurunkan nilai sin, cos, tan 30°, 45°, 60° tanpa hafalan.',
      buat: function () { return [soalBelahPersegi(), soalBelahSegitiga()]; }
    },
    {
      id: 'p2-uji', pulau: 2, kode: '2.5', judul: 'Uji Pulau 2', jenis: 'ujian', menit: '6–8',
      tujuan: 'Skor minimal 80% membuka Pulau Terapan.',
      buat: function () {
        return [soalPabrik(true, true), soalPabrik(true, true), soalRasioLain(), soalRasioLain(), soalNilaiIstimewa(true), soalNilaiIstimewa(true), soalKartuNilaiUjian(), soalLabKonsep()]
          .map(function (s) { s.langkah.forEach(function (l) { if (l.lab) { l.lab = false; } }); return s; });
      }
    }
  ];

  var KARTU = {
    pythagoras: { judul: 'Lencana Pythagoras', isi: 'miring² = kaki₁² + kaki₂². Sisi miring selalu di seberang sudut siku-siku.' },
    sisi: { judul: 'Nama sisi', isi: 'Depan: di seberang α. Samping: menempel pada α dan siku-siku. Miring: di seberang siku-siku, paling panjang.' },
    rasio: { judul: 'Rasio milik sudut', isi: 'Segitiga diperbesar dengan sudut tetap, perbandingan sisinya tetap. Rasio hanya bergantung pada sudut.' },
    sin: { judul: 'sin α', isi: 'sin α = depan / miring' },
    cos: { judul: 'cos α', isi: 'cos α = samping / miring' },
    tan: { judul: 'tan α', isi: 'tan α = depan / samping' },
    detektif: { judul: 'Lencana Detektif', isi: 'Satu rasio cukup untuk membuat sketsa. Sisi ketiga dicari dengan Pythagoras, lalu rasio lain dibaca dari sketsa.' },
    tabel: { judul: 'Tabel sudut istimewa', isi: 'tabel' }
  };

  window.Soal = {
    PULAU: PULAU, LEVEL: LEVEL, KARTU: KARTU, TABEL: TABEL, FUNGSI: FUNGSI,
    angka: angka, akar: akar, pecahan: pecahan, kategoriRasio: kategoriRasio, sudutDerajat: sudutDerajat,
    // untuk uji otomatis
    _uji: { soalTangga: soalTangga, soalBayangan: soalBayangan, soalPabrik: soalPabrik, soalDetektif: soalDetektif, cekNilai: cekNilai }
  };
})();
