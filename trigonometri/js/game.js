/* Alur game Ekspedisi Pengukur: peta pulau, level, penilaian, kemajuan, dan ringkasan sesi. */
(function () {
  'use strict';
  var J = window.Jawaban, S = window.Soal;
  var $ = function (id) { return document.getElementById(id); };

  /* ================= Kemajuan (per perangkat) dan sesi ================= */
  var K_KEMAJUAN = 'trigonometri.kemajuan', K_SESI = 'trigonometri.sesi';
  var GURU = /[?&]guru=1\b/.test(location.search);

  function baca(kunci, gudang) { try { return JSON.parse((gudang || localStorage).getItem(kunci)) || null; } catch (e) { return null; } }
  function tulis(kunci, v, gudang) { try { (gudang || localStorage).setItem(kunci, JSON.stringify(v)); } catch (e) { /* mode privat */ } }

  var kemajuan = baca(K_KEMAJUAN) || { level: {}, kartu: {} };
  kemajuan.level = kemajuan.level || {}; kemajuan.kartu = kemajuan.kartu || {};
  function simpanKemajuan() { tulis(K_KEMAJUAN, kemajuan); }

  // Sesi disimpan di sessionStorage: tutup tab = sesi baru. Sesi lebih dari 3 jam juga dianggap baru.
  var sesi = baca(K_SESI, sessionStorage);
  if (!sesi || Date.now() - sesi.mulai > 3 * 3600e3) sesi = { mulai: Date.now(), main: [] };
  function simpanSesi() { tulis(K_SESI, sesi, sessionStorage); }
  simpanSesi();

  function levelById(id) { for (var i = 0; i < S.LEVEL.length; i++) if (S.LEVEL[i].id === id) return S.LEVEL[i]; return null; }
  function levelPulau(n) { return S.LEVEL.filter(function (l) { return l.pulau === n; }); }
  function ujiPulau(n) { var l = levelPulau(n); return l[l.length - 1]; }
  function pulauTerbuka(n) {
    if (GURU || n === 1) return true;
    var p = S.PULAU[n - 1]; if (!p || p.segera) return false;
    var u = kemajuan.level[ujiPulau(n - 1).id];
    return !!(u && u.terbaik >= 0.8);
  }
  function levelTerbuka(lv) {
    if (GURU) return true;
    if (!pulauTerbuka(lv.pulau)) return false;
    var daftar = levelPulau(lv.pulau), i = daftar.indexOf(lv);
    return i === 0 || !!kemajuan.level[daftar[i - 1].id];
  }

  /* ================= Layar ================= */
  var LAYAR = ['layarPeta', 'layarMain', 'layarHasil', 'layarRingkasan'];
  function tampilLayar(id) { LAYAR.forEach(function (l) { $(l).hidden = l !== id; }); if (id !== 'layarMain') window.Kalkulator.izinkan(false); }

  function menitSesi() { return Math.floor((Date.now() - sesi.mulai) / 60000); }
  var pitaSudah = false;
  function perbaruiJam() {
    var m = menitSesi();
    ['jamPeta', 'jamMain', 'jamHasil', 'jamRingkasan'].forEach(function (id) { var e = $(id); e.textContent = '⏱ ' + m + ' mnt'; e.classList.toggle('lama', m >= 25); });
    if (m >= 25 && !pitaSudah && !$('layarMain').hidden) {
      pitaSudah = true;
      $('pitaSesi').hidden = false;
      $('pitaSesi').textContent = 'Sesi sudah ' + m + ' menit. Selesaikan level ini, lalu buka Ringkasan sesi di peta.';
    }
  }
  setInterval(perbaruiJam, 15000);

  /* ================= Peta ================= */
  function bintangTeks(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '★' : '☆'; return s; }

  function gambarPeta() {
    var ol = $('pulauDaftar'); ol.innerHTML = '';
    var sarankan = null;
    S.PULAU.forEach(function (p) {
      var buka = pulauTerbuka(p.n);
      var li = document.createElement('li');
      li.className = 'pulau' + (buka ? ' terbuka' : ' kunci');
      li.innerHTML = '<h2><small>Pulau ' + p.n + (p.menit ? ' · ' + p.menit : '') + '</small>' + p.nama + '</h2><p>' + p.ringkas + '</p>';
      if (p.segera) { li.insertAdjacentHTML('beforeend', '<div class="pulau-kunci">Segera (tahap berikutnya)</div>'); ol.appendChild(li); return; }
      if (!buka) li.insertAdjacentHTML('beforeend', '<div class="pulau-kunci">🔒 Buka dengan skor Uji Pulau ' + (p.n - 1) + ' ≥ 80%</div>');
      var ul = document.createElement('ul'); ul.className = 'level-daftar';
      levelPulau(p.n).forEach(function (lv) {
        var k = kemajuan.level[lv.id], bisa = levelTerbuka(lv);
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'level-btn' + (lv.jenis === 'ujian' ? ' ujian' : '') + (k ? ' selesai' : '');
        b.disabled = !bisa;
        var status = !bisa ? '🔒' : k ? (lv.jenis === 'ujian' ? Math.round(k.terbaik * 100) + '%' + (k.terbaik >= 0.8 ? ' ✓' : '') : bintangTeks(k.bintang)) : 'Mulai';
        var jenis = lv.jenis === 'perkenalan' ? 'Perkenalan · kalkulator boleh' : lv.jenis === 'ujian' ? 'Ujian · tanpa petunjuk' : 'Latihan';
        b.innerHTML = '<span class="kode">' + lv.kode + '</span><span class="nama">' + lv.judul + '</span><span class="status">' + status + '</span>' +
          '<span class="info">' + (lv.tk ? lv.tk + ' · ' : '') + jenis + ' · ' + lv.menit + ' mnt</span>';
        b.addEventListener('click', function () { mulaiLevel(lv); });
        if (bisa && !k && !sarankan) { sarankan = b; b.classList.add('berikut'); }
        var li2 = document.createElement('li'); li2.appendChild(b); ul.appendChild(li2);
      });
      li.appendChild(ul);
      ol.appendChild(li);
    });
    $('jumlahKartu').textContent = '(' + Object.keys(kemajuan.kartu).length + '/' + Object.keys(S.KARTU).length + ')';
    $('modeGuru').hidden = !GURU;
    perbaruiJam();
  }

  /* ================= Main ================= */
  var seg = new window.Segitiga($('svgSegitiga'));
  var M = null;   // keadaan level yang sedang dimainkan

  function mulaiLevel(lv) {
    M = { lv: lv, soal: lv.buat(), iS: 0, iL: 0, poin: 0, maks: 0, hasilSoal: [], kesalahan: {}, petunjuk: 0, mulai: Date.now(), kartuBaru: [], tkSalah: {} };
    M.soal.forEach(function (s) { M.maks += s.langkah.length; });
    tampilLayar('layarMain');
    $('pitaSesi').hidden = true;
    $('labelLevel').textContent = 'Pulau ' + lv.pulau + ' · ' + lv.kode + ' · ' + (lv.jenis === 'perkenalan' ? 'Perkenalan' : lv.jenis === 'ujian' ? 'Ujian' : 'Latihan');
    $('judulLevel').textContent = lv.judul;
    var lenc = $('jenisLencana');
    lenc.className = 'jenis-lencana ' + lv.jenis;
    lenc.textContent = lv.jenis === 'perkenalan' ? 'Perkenalan · kalkulator boleh' : lv.jenis === 'ujian' ? 'Ujian · tanpa kalkulator' : 'Latihan · tanpa kalkulator';
    // Kalkulator bersyarat: hanya perkenalan.
    window.Kalkulator.izinkan(lv.jenis === 'perkenalan');
    $('tabelBtn').hidden = !(kemajuan.kartu.tabel && lv.jenis !== 'ujian');
    $('petunjukBtn').hidden = lv.jenis === 'ujian';
    perbaruiJam();
    tampilLangkah();
  }

  function soalKini() { return M.soal[M.iS]; }
  function langkahKini() { return soalKini().langkah[M.iL]; }

  function gambarTitik() {
    var w = $('titikSoal'); w.innerHTML = '';
    M.soal.forEach(function (s, i) {
      var t = document.createElement('i');
      var h = M.hasilSoal[i];
      if (h != null) t.className = h >= 0.99 ? 'ok' : h > 0 ? 'setengah' : 'salah';
      else if (i === M.iS) t.className = 'kini';
      w.appendChild(t);
    });
  }

  function salin(o) { var h = {}; for (var k in o) h[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? salin(o[k]) : o[k]; return h; }

  function tampilLangkah() {
    var s = soalKini(), L = langkahKini();
    M.coba = 0; M.pakaiPetunjuk = 0; M.selesai = false;
    gambarTitik();
    // Kartu nilai
    var kn = $('kartuNilai');
    kn.hidden = !s.kartuNilai;
    kn.innerHTML = (s.kartuNilai || []).map(function (k) { return '<span>' + k + '</span>'; }).join('');
    $('soalTeks').innerHTML = (s.langkah.length > 1 ? '<small class="catatan">Langkah ' + (M.iL + 1) + ' dari ' + s.langkah.length + '</small><br>' : '') + J.rumus(L.teks);
    $('umpan').innerHTML = ''; $('umpan').className = 'umpan';
    $('petunjukIsi').innerHTML = '';
    $('petunjukBtn').disabled = !L.petunjuk || !L.petunjuk.length;
    $('petunjukBtn').textContent = '💡 Petunjuk (0/' + ((L.petunjuk || []).length) + ')';
    $('lanjutBtn').hidden = true;
    $('periksaBtn').hidden = false;
    $('periksaBtn').disabled = false;

    siapkanPanggung(L);
    var w = $('interaksi'); w.innerHTML = '';
    M.papan = null;
    if (L.mode === 'papan') { M.papan = new J.Papan(w, L.papan); }
    else if (L.mode === 'pilihan') siapkanPilihan(L, w);
    else if (L.mode === 'label') siapkanLabel(L, w);
    else if (L.mode === 'sisi') siapkanSisi(L, w);
    else if (L.mode === 'seret') { w.innerHTML = '<p class="bantu-kecil">Seret lingkaran kuning dengan jari. Ketuk <b>Periksa</b> bila sudah.</p>'; }
    else if (L.mode === 'potong') { $('periksaBtn').hidden = true; w.innerHTML = '<p class="bantu-kecil">Letakkan jari di titik sudut, lalu tarik garis potong tanpa mengangkat jari.</p>'; }
    if (L.mode === 'pilihan') $('periksaBtn').hidden = true;
    gambarLabInfo();
    gambarTabelBelah();
  }

  /* ---------- Panggung: segitiga, bentuk, atau tanpa gambar ---------- */
  function siapkanPanggung(L) {
    var pakaiBentuk = L.mode === 'potong' || (L.lanjutSegitiga && M.bentuk);
    // SVGElement tidak punya properti .hidden, jadi atributnya diatur langsung.
    $('svgBentuk').toggleAttribute('hidden', !pakaiBentuk);
    $('svgSegitiga').toggleAttribute('hidden', pakaiBentuk || !!L.tanpaSegitiga);
    $('tanpaGambar').hidden = !L.tanpaSegitiga;
    if (L.mode === 'potong') { M.bentuk = { jenis: L.bentuk, sisi: L.sisi, terpotong: false }; gambarBentuk(); return; }
    if (pakaiBentuk) { gambarBentuk(); return; }
    if (L.tanpaSegitiga) return;
    M.bentuk = null;
    seg.onSisi = null; seg.onLabel = null; seg.onUbah = null; seg.onLepas = null;
    if (!L.lanjutSegitiga || !seg.cfg.a) {
      var cfg = salin(L.segitiga);
      if (cfg.seret && (L.tanpaSeret || !M.lv || M.lv.jenis === 'ujian' && !L.lab)) delete cfg.seret;
      if (L.tanpaSeret) delete cfg.seret;
      M.labAwal = { a: cfg.a, b: cfg.b };
      seg.atur(cfg);
    } else {
      if (L.kunci && seg.cfg.seret) seg.cfg.seret.kunci = true;
      seg.cfg.hantu = null; seg.cfg.sorot = {};
      seg.gambar();
    }
    if (seg.cfg.seret) {
      seg.onUbah = function () { labelSeret(); gambarLabInfo(); };
      labelSeret();
    }
  }

  function labelSeret() {
    var c = seg.cfg, a = c.a, b = c.b, m = Math.sqrt(a * a + b * b);
    var f = function (x) { return c.seret && c.seret.snap >= 1 ? String(Math.round(x)) : S.angka(Math.round(x * 10) / 10); };
    c.label = { CA: f(b), CB: f(a), AB: c.sembunyiMiring ? '?' : (c.seret && c.seret.snap >= 1 ? S.akar(Math.round(a * a + b * b)) : S.angka(Math.round(m * 10) / 10)) };
    seg.gambar();
  }

  function gambarLabInfo() {
    var box = $('labInfo'), L = M && langkahKini();
    if (!L || !L.lab || !seg.cfg.a || L.tanpaSeret) { box.hidden = true; return; }
    var a = seg.cfg.a, b = seg.cfg.b, m = Math.sqrt(a * a + b * b), f2 = function (x) { return S.angka(Math.round(x * 100) / 100); };
    box.hidden = false;
    box.innerHTML = '<table><tr><th>α</th><th>depan</th><th>samping</th><th>miring</th></tr>' +
      '<tr><td class="alfa-sel">' + S.angka(Math.round(S.sudutDerajat(a, b) * 10) / 10) + '°</td><td>' + f2(b) + '</td><td>' + f2(a) + '</td><td>' + f2(m) + '</td></tr></table>' +
      '<table style="margin-top:6px"><tr><th>depan/miring</th><th>samping/miring</th><th>depan/samping</th></tr>' +
      '<tr><td>' + f2(b / m) + '</td><td>' + f2(a / m) + '</td><td>' + f2(b / a) + '</td></tr></table>' +
      (seg.cfg.seret && seg.cfg.seret.kunci ? '<div class="kunci-sudut">🔒 Kunci sudut menyala: α tidak berubah saat diseret.</div>' : '');
  }

  /* ---------- Bentuk yang dipotong (TK 5) ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var svgB = $('svgBentuk');
  svgB.setAttribute('viewBox', '0 0 600 450');
  function elB(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svgB).appendChild(e); return e; }
  function teksB(x, y, t, kelas, ukuran) { var e = elB('text', { x: x, y: y, 'class': kelas || '', 'text-anchor': 'middle', 'font-size': ukuran || 26, fill: '#f1e3c6', 'font-weight': 700 }); e.textContent = t; return e; }

  function titikBentuk(B) {
    if (B.jenis === 'persegi') return { P: [{ x: 160, y: 385 }, { x: 440, y: 385 }, { x: 440, y: 105 }, { x: 160, y: 105 }] };
    var tinggi = 330 * Math.sqrt(3) / 2;
    return { P: [{ x: 135, y: 395 }, { x: 465, y: 395 }, { x: 300, y: 395 - tinggi }], tengah: { x: 300, y: 395 } };
  }

  function gambarBentuk() {
    var B = M.bentuk, T = titikBentuk(B), P = T.P;
    while (svgB.firstChild) svgB.removeChild(svgB.firstChild);
    elB('polygon', { points: P.map(function (q) { return q.x + ',' + q.y; }).join(' '), 'class': 'bentuk-isi' });
    var s = B.sisi, setengah = String(s / 2).replace('.', ',');
    var tahu = function (key) { return B[key] || '?'; };
    if (B.jenis === 'persegi') {
      teksB(300, 425, String(s)); teksB(125, 255, String(s)); teksB(475, 255, String(s)); teksB(300, 90, String(s));
      if (B.terpotong) {
        elB('polygon', { points: [P[0], P[1], P[2]].map(function (q) { return q.x + ',' + q.y; }).join(' '), 'class': 'belahan' });
        elB('line', { x1: P[0].x, y1: P[0].y, x2: P[2].x, y2: P[2].y, 'class': 'potong-jadi' });
        teksB(262, 222, tahu('diagonal'), '', 30).setAttribute('fill', '#e8c040');
        teksB(222, 372, '45°', 'sudut-teks'); teksB(418, 160, '45°', 'sudut-teks');
        elB('path', { d: 'M440,360 L415,360 L415,385', fill: 'none', stroke: '#f1e3c6', 'stroke-width': 3 });
      }
    } else {
      teksB(215, 425, B.terpotong ? setengah : String(s)); if (B.terpotong) teksB(385, 425, setengah);
      teksB(190, 250, String(s)); teksB(410, 250, String(s));
      if (B.terpotong) {
        elB('polygon', { points: [T.tengah, P[1], P[2]].map(function (q) { return q.x + ',' + q.y; }).join(' '), 'class': 'belahan' });
        elB('line', { x1: P[2].x, y1: P[2].y, x2: T.tengah.x, y2: T.tengah.y, 'class': 'potong-jadi' });
        var tt = teksB(262, 290, tahu('tinggi'), '', 30); tt.setAttribute('fill', '#e8c040');
        teksB(318, 160, '30°', 'sudut-teks'); teksB(420, 382, '60°', 'sudut-teks');
        elB('path', { d: 'M300,370 L325,370 L325,395', fill: 'none', stroke: '#f1e3c6', 'stroke-width': 3 });
      } else {
        teksB(300, P[2].y + 70, '60°', 'sudut-teks'); teksB(180, 380, '60°', 'sudut-teks'); teksB(420, 380, '60°', 'sudut-teks');
      }
    }
    P.forEach(function (q) { elB('circle', { cx: q.x, cy: q.y, r: 12, 'class': 'bentuk-titik' }); });
    if (B.bantuTengah && !B.terpotong && T.tengah) elB('circle', { cx: T.tengah.x, cy: T.tengah.y, r: 20, 'class': 'bentuk-titik-bantu' });
    B.garis = elB('line', { x1: 0, y1: 0, x2: 0, y2: 0, 'class': 'potong-garis', visibility: 'hidden' });
  }

  (function pasangPotong() {
    var mulai = null, id = null;
    function titikSvg(e) { var p = svgB.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svgB.getScreenCTM().inverse()); }
    function dekat(p, q, r) { return Math.hypot(p.x - q.x, p.y - q.y) <= (r || 48); }
    svgB.addEventListener('pointerdown', function (e) {
      if (!M || !M.bentuk || M.bentuk.terpotong || langkahKini().mode !== 'potong' || M.selesai) return;
      var p = titikSvg(e), T = titikBentuk(M.bentuk);
      var awal = T.P.concat(T.tengah ? [T.tengah] : []).filter(function (q) { return dekat(p, q); })[0];
      if (!awal) { umpan('Mulai dari salah satu titik sudut (lingkaran kuning).', 'salah'); return; }
      e.preventDefault();
      mulai = awal; id = e.pointerId;
      try { svgB.setPointerCapture(id); } catch (er) { /* abaikan */ }
      var g = M.bentuk.garis; g.setAttribute('x1', awal.x); g.setAttribute('y1', awal.y); g.setAttribute('x2', p.x); g.setAttribute('y2', p.y); g.setAttribute('visibility', 'visible');
    });
    svgB.addEventListener('pointermove', function (e) {
      if (!mulai || e.pointerId !== id) return;
      var p = titikSvg(e), g = M.bentuk.garis; g.setAttribute('x2', p.x); g.setAttribute('y2', p.y);
    });
    function lepas(e) {
      if (!mulai || e.pointerId !== id) return;
      var p = titikSvg(e), T = titikBentuk(M.bentuk), P = T.P, a = mulai;
      mulai = null;
      M.bentuk.garis.setAttribute('visibility', 'hidden');
      var benar;
      if (M.bentuk.jenis === 'persegi') {
        var ia = -1; P.forEach(function (q, i) { if (dekat(a, q, 1)) ia = i; });
        benar = ia >= 0 && dekat(p, P[(ia + 2) % 4]);
      } else {
        benar = (dekat(a, P[2], 1) && dekat(p, T.tengah)) || (dekat(a, T.tengah, 1) && dekat(p, P[2]));
      }
      if (Math.hypot(p.x - a.x, p.y - a.y) < 30) return;   // hanya ketukan, bukan potongan
      if (benar) { M.bentuk.terpotong = true; gambarBentuk(); nilai({ benar: true, pesan: M.bentuk.jenis === 'persegi' ? 'Terbelah! Dua segitiga siku-siku sama kaki, sudutnya 45°.' : 'Terbelah! Dua segitiga 30-60-90.' }); }
      else {
        var pesan = M.bentuk.jenis === 'persegi' ? 'Garis itu tidak membagi persegi menjadi dua segitiga siku-siku. Tarik dari satu sudut ke sudut yang berseberangan.' : 'Tarik dari puncak tepat ke titik tengah alas.';
        if (M.bentuk.jenis !== 'persegi' && M.coba >= 0) { M.bentuk.bantuTengah = true; gambarBentuk(); }
        nilai({ benar: false, pesan: pesan, kategori: 'Garis potong belum tepat' });
      }
    }
    svgB.addEventListener('pointerup', lepas);
    svgB.addEventListener('pointercancel', function () { mulai = null; if (M && M.bentuk && M.bentuk.garis) M.bentuk.garis.setAttribute('visibility', 'hidden'); });
  })();

  function gambarTabelBelah() {
    var box = $('tabelBelah'), L = M && langkahKini();
    if (!L || !(L.tabel || (M.bentuk && M.lv.id === 'p2-belah'))) { box.hidden = true; return; }
    M.isiTabel = M.isiTabel || {};
    var buka = M.bentuk && M.bentuk.terpotong;
    box.hidden = false;
    var h = '<table><tr><th></th><th>sin</th><th>cos</th><th>tan</th></tr>';
    [30, 45, 60].forEach(function (sd) {
      var barisAktif = buka && ((M.bentuk.jenis === 'persegi' && sd === 45) || (M.bentuk.jenis === 'samasisi' && sd !== 45));
      h += '<tr><th>' + sd + '°</th>';
      ['sin', 'cos', 'tan'].forEach(function (f) {
        var isi = M.isiTabel[sd + f], kini = L.tabel && L.tabel.sudut === sd && L.tabel.f === f;
        h += '<td class="' + (kini ? 'kini' : '') + (!isi && !barisAktif ? ' terkunci' : '') + '">' + (isi ? J.tampilkan(isi) : kini ? '?' : barisAktif ? '' : '🔒') + '</td>';
      });
      h += '</tr>';
    });
    box.innerHTML = h + '</table>';
  }

  /* ---------- Mode pilihan ---------- */
  function siapkanPilihan(L, w) {
    var d = document.createElement('div'); d.className = 'pilihan';
    L.pilihan.forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.innerHTML = J.rumus(p.teks);
      b.addEventListener('click', function () {
        if (M.selesai) return;
        if (p.benar) { b.classList.add('benar'); nilai({ benar: true, pesan: 'Benar!' }); }
        else {
          b.classList.add('salah'); b.disabled = true;
          nilai({ benar: false, pesan: p.umpan || 'Belum tepat.', kategori: 'Konsep rasio (Lab Bayangan)' });
          if (M.selesai) Array.prototype.forEach.call(d.children, function (x, i) { if (L.pilihan[i].benar) x.classList.add('benar'); x.disabled = true; });
        }
      });
      d.appendChild(b);
    });
    w.appendChild(d);
  }

  /* ---------- Mode label (Tandai Sisinya): seret atau ketuk ---------- */
  var NAMA_LABEL = ['depan', 'samping', 'miring'];
  function siapkanLabel(L, w) {
    M.tempat = { depan: null, samping: null, miring: null };
    M.labelPilih = null;
    w.innerHTML = '<div class="chips"></div><p class="bantu-kecil">Seret label ke sisi segitiga, atau ketuk label lalu ketuk sisinya. Ketuk label di segitiga untuk melepasnya.</p>';
    var wadah = w.querySelector('.chips');
    NAMA_LABEL.forEach(function (n) {
      var c = document.createElement('button'); c.type = 'button';
      c.className = 'chip chip-' + n; c.dataset.n = n;
      c.textContent = n.charAt(0).toUpperCase() + n.slice(1);
      pasangSeretChip(c, n);
      wadah.appendChild(c);
    });
    seg.cfg.ketukSisi = true;
    seg.onSisi = function (sisi) { if (M.labelPilih) { taruhLabel(M.labelPilih, sisi); } };
    seg.onLabel = function (sisi) { for (var n in M.tempat) if (M.tempat[n] === sisi) M.tempat[n] = null; gambarLabel(); };
    gambarLabel();
  }

  function pasangSeretChip(c, n) {
    var awal = null, gerak = false, hantu = $('labelSeret');
    c.addEventListener('pointerdown', function (e) {
      if (M.selesai) return;
      awal = { x: e.clientX, y: e.clientY, id: e.pointerId }; gerak = false;
      try { c.setPointerCapture(e.pointerId); } catch (er) { /* abaikan */ }
    });
    c.addEventListener('pointermove', function (e) {
      if (!awal || e.pointerId !== awal.id) return;
      if (!gerak && Math.hypot(e.clientX - awal.x, e.clientY - awal.y) > 8) {
        gerak = true; hantu.hidden = false; hantu.innerHTML = ''; var k = c.cloneNode(true); k.classList.remove('pilih', 'terpasang'); hantu.appendChild(k);
      }
      if (gerak) { hantu.style.left = e.clientX + 'px'; hantu.style.top = e.clientY + 'px'; }
    });
    function selesai(e) {
      if (!awal || e.pointerId !== awal.id) return;
      awal = null; hantu.hidden = true;
      if (gerak) {
        var t = seg.sisiTerdekat(e.clientX, e.clientY);
        if (t && t.jarak < 110) taruhLabel(n, t.sisi);
      } else {
        M.labelPilih = M.labelPilih === n ? null : n;
        gambarLabel();
      }
    }
    c.addEventListener('pointerup', selesai);
    c.addEventListener('pointercancel', function () { awal = null; hantu.hidden = true; });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); M.labelPilih = n; gambarLabel(); } });
  }

  function taruhLabel(n, sisi) {
    if (M.selesai) return;
    for (var k in M.tempat) if (M.tempat[k] === sisi) M.tempat[k] = null;
    M.tempat[n] = sisi;
    M.labelPilih = null;
    seg.cfg.sorot = {}; seg.cfg.sorotSudut = false;
    gambarLabel();
  }

  function gambarLabel() {
    var lab = {};
    for (var n in M.tempat) if (M.tempat[n]) lab[M.tempat[n]] = { teks: n.charAt(0).toUpperCase() + n.slice(1), kelas: 'chip-' + n };
    seg.cfg.label = lab;
    seg.gambar();
    Array.prototype.forEach.call(document.querySelectorAll('#interaksi .chip'), function (c) {
      c.classList.toggle('terpasang', !!M.tempat[c.dataset.n]);
      c.classList.toggle('pilih', M.labelPilih === c.dataset.n);
    });
  }

  function cekLabel(L) {
    var kurang = NAMA_LABEL.filter(function (n) { return !M.tempat[n]; });
    if (kurang.length) return { belumLengkap: true, pesan: 'Masih ada label yang belum ditaruh: ' + kurang.join(', ') + '.' };
    var salah = NAMA_LABEL.filter(function (n) { return M.tempat[n] !== L.benar[n]; });
    if (!salah.length) return { benar: true, pesan: 'Tepat! Depan di seberang α, samping menempel pada α, miring di seberang siku-siku.' };
    var sorot = {};
    salah.forEach(function (n) { sorot[M.tempat[n]] = 'merah'; });
    seg.cfg.sorot = sorot; seg.cfg.sorotSudut = true; seg.gambar();
    var pesan, kat;
    if (salah.indexOf('miring') >= 0) { pesan = 'Sisi miring selalu di seberang tanda siku-siku dan paling panjang.'; kat = 'Salah menentukan sisi miring'; }
    else { pesan = 'Depan dan samping tertukar. Sisi depan tidak menyentuh sudut α; sisi samping menempel pada α.'; kat = 'Tertukar sisi depan dan samping'; }
    return { benar: false, pesan: pesan, kategori: kat, terapkan: function () { M.tempat = { depan: L.benar.depan, samping: L.benar.samping, miring: L.benar.miring }; seg.cfg.sorot = {}; gambarLabel(); } };
  }

  /* ---------- Mode ketuk sisi (Pabrik Rasio) ---------- */
  function siapkanSisi(L, w) {
    M.pilihSisi = [];
    seg.cfg.ketukSisi = true;
    seg.onSisi = function (sisi) {
      if (M.selesai) return;
      if (M.pilihSisi.length >= 2) M.pilihSisi = [];
      M.pilihSisi.push(sisi);
      gambarSisi(L);
    };
    w.innerHTML = '<div class="rasio-pratinjau"><span class="f">' + L.fungsi + ' α =</span><span class="kotak"><span id="rAtas">?</span><span id="rBawah">?</span></span></div>' +
      '<p class="bantu-kecil">Ketuk sisi pertama untuk bagian atas, sisi kedua untuk bagian bawah. Ketuk lagi untuk mengulang.</p>';
    gambarSisi(L);
  }
  function gambarSisi(L) {
    var p = M.pilihSisi, panjang = function (s) { return seg.cfg.label[s]; };
    $('rAtas').textContent = p[0] ? panjang(p[0]) : '?';
    $('rBawah').textContent = p[1] ? panjang(p[1]) : '?';
    var sorot = {}; if (p[0]) sorot[p[0]] = 'emas'; if (p[1]) sorot[p[1]] = 'teal';
    seg.cfg.sorot = sorot; seg.gambar();
  }
  function cekSisi(L) {
    var p = M.pilihSisi;
    if (p.length < 2) return { belumLengkap: true, pesan: 'Ketuk dua sisi: atas lalu bawah.' };
    if (p[0] === p[1]) return { belumLengkap: true, pesan: 'Pilih dua sisi yang berbeda.' };
    var nA = window.Segitiga.namaSisi(p[0], L.acuan), nB = window.Segitiga.namaSisi(p[1], L.acuan), F = S.FUNGSI[L.fungsi];
    if (nA === F.atas && nB === F.bawah) return { benar: true, pesan: 'Benar! ' + L.fungsi + ' α = ' + F.atas + '/' + F.bawah + ' = ' + J.tampilkan(seg.cfg.label[p[0]] + '/' + seg.cfg.label[p[1]]) + '.' };
    var pesan;
    if (nA === F.bawah && nB === F.atas) pesan = 'Terbalik. ' + L.fungsi + ' α = ' + F.atas + '/' + F.bawah + ': ' + F.atas + ' di atas.';
    else if (nA !== F.atas) pesan = 'Di atas kamu memakai sisi ' + nA + ', padahal ' + L.fungsi + ' butuh sisi ' + F.atas + '.';
    else pesan = 'Di bawah kamu memakai sisi ' + nB + ', padahal ' + L.fungsi + ' butuh sisi ' + F.bawah + '.';
    var sorot = {}; sorot[p[0]] = nA === F.atas ? 'hijau' : 'merah'; sorot[p[1]] = nB === F.bawah ? 'hijau' : 'merah';
    seg.cfg.sorot = sorot; seg.cfg.sorotSudut = true; seg.gambar(); seg.cfg.sorotSudut = false;
    return {
      benar: false, pesan: pesan, kategori: S.kategoriRasio(L.fungsi, nA + '/' + nB),
      terapkan: function () {
        var atas = F.atas === 'depan' ? window.Segitiga.sisiDepan(L.acuan) : window.Segitiga.sisiSamping(L.acuan);
        var bawah = F.bawah === 'miring' ? 'AB' : window.Segitiga.sisiSamping(L.acuan);
        M.pilihSisi = [atas, bawah]; gambarSisi(L);
      }
    };
  }

  /* ---------- Periksa dan penilaian ---------- */
  $('periksaBtn').addEventListener('click', function () {
    if (!M || M.selesai) return;
    var L = langkahKini(), h;
    if (L.mode === 'papan') {
      if (!M.papan.teks) { umpan('Susun dulu jawabanmu dengan kepingan.', 'salah'); return; }
      h = L.cek(M.papan.teks);
      if (!h.benar && !h.belumLengkap && L.hantu && h.nilaiSiswa != null) {
        var ht = L.hantu(h.nilaiSiswa);
        if (ht) { seg.cfg.hantu = ht; seg.gambar(); h.pesan += ' ' + L.pesanHantu(h.nilaiSiswa); }
      }
    } else if (L.mode === 'label') h = cekLabel(L);
    else if (L.mode === 'sisi') h = cekSisi(L);
    else if (L.mode === 'seret') {
      h = L.cek({ a: seg.cfg.a, b: seg.cfg.b });
      if (h.benar && h.miring) { seg.cfg.sembunyiMiring = false; labelSeret(); }
      if (!h.benar && L.solusi) { var sol = L.solusi; h.terapkan = function () { seg.cfg.a = sol.a; seg.cfg.b = sol.b; seg.cfg.sembunyiMiring = false; labelSeret(); gambarLabInfo(); }; }
    }
    if (h.belumLengkap) { umpan(h.pesan, 'salah'); return; }
    nilai(h);
  });

  function umpan(html, kelas) { var u = $('umpan'); u.innerHTML = html; u.className = 'umpan ' + (kelas || ''); }

  function nilai(h) {
    var L = langkahKini(), ujian = M.lv.jenis === 'ujian';
    if (h.benar) {
      var p = ujian ? (M.coba === 0 ? 1 : 0) : (M.coba === 0 && M.pakaiPetunjuk === 0 ? 1 : M.coba < 3 ? 0.5 : 0);
      selesaiLangkah(p, h.pesan, 'ok');
      if (L.mode === 'papan' && L.panjangDiagonal) { M.bentuk.diagonal = L.panjangDiagonal; gambarBentuk(); }
      if (L.mode === 'papan' && L.panjangTinggi) { M.bentuk.tinggi = L.panjangTinggi; gambarBentuk(); }
      if (L.tabel) { M.isiTabel[L.tabel.sudut + L.tabel.f] = L.kunci; gambarTabelBelah(); }
      return;
    }
    M.coba++;
    if (h.kategori) { M.kesalahan[h.kategori] = (M.kesalahan[h.kategori] || 0) + 1; }
    M.tkSalah[soalKini().tk] = true;
    var habis = ujian || M.coba >= 3 || (L.mode === 'pilihan' && L.pilihan.filter(function (x) { return !x.benar; }).length <= M.coba);
    if (habis) {
      if (h.terapkan) h.terapkan();
      if (L.mode === 'potong') { M.bentuk.terpotong = true; gambarBentuk(); }
      if (L.tabel) { M.isiTabel[L.tabel.sudut + L.tabel.f] = L.kunci; gambarTabelBelah(); }
      if (L.panjangDiagonal) { M.bentuk.diagonal = L.panjangDiagonal; gambarBentuk(); }
      if (L.panjangTinggi) { M.bentuk.tinggi = L.panjangTinggi; gambarBentuk(); }
      var bahas = (L.kunci ? 'Jawaban: ' + J.tampilkan(L.kunci) + '. ' : '') + (L.pembahasan || '');
      selesaiLangkah(0, h.pesan + (bahas ? '<span class="bahas">' + bahas + '</span>' : ''), 'salah');
      if (L.mode === 'pilihan') Array.prototype.forEach.call(document.querySelectorAll('#interaksi .pilihan button'), function (x, i) { x.disabled = true; if (L.pilihan[i].benar) x.classList.add('benar'); });
      return;
    }
    umpan(h.pesan + ' <span class="catatan">(kesempatan ' + (3 - M.coba) + ' lagi)</span>', 'salah');
  }

  function selesaiLangkah(p, pesan, kelas) {
    var L = langkahKini();
    M.selesai = true;
    M.poin += p;
    M.poinSoal = (M.poinSoal || 0) + p;
    umpan(pesan, kelas);
    if (p > 0 && L.kartu) dapatKartu(L.kartu);
    $('periksaBtn').hidden = true;
    $('lanjutBtn').hidden = false;
    $('petunjukBtn').disabled = true;
    $('lanjutBtn').focus({ preventScroll: true });
  }

  function dapatKartu(id) {
    if (!S.KARTU[id] || kemajuan.kartu[id]) return;
    kemajuan.kartu[id] = true; simpanKemajuan();
    M.kartuBaru.push(id);
    if (id === 'tabel' && M.lv.jenis !== 'ujian') $('tabelBtn').hidden = false;
    $('umpan').insertAdjacentHTML('beforeend', ' <span class="kartu-baru">🃏 Kartu baru: ' + S.KARTU[id].judul + '</span>');
  }

  $('lanjutBtn').addEventListener('click', function () {
    var s = soalKini();
    if (M.iL < s.langkah.length - 1) { M.iL++; tampilLangkah(); return; }
    M.hasilSoal[M.iS] = (M.poinSoal || 0) / s.langkah.length;
    M.poinSoal = 0;
    if (s.kartu && M.hasilSoal[M.iS] > 0) dapatKartu(s.kartu);
    if (M.iS < M.soal.length - 1) { M.iS++; M.iL = 0; tampilLangkah(); return; }
    selesaiLevel();
  });

  $('petunjukBtn').addEventListener('click', function () {
    var L = langkahKini();
    if (!L.petunjuk || M.pakaiPetunjuk >= L.petunjuk.length || M.selesai) return;
    var li = document.createElement('li'); li.innerHTML = J.rumus(L.petunjuk[M.pakaiPetunjuk]);
    $('petunjukIsi').appendChild(li);
    M.pakaiPetunjuk++; M.petunjuk++;
    if (M.pakaiPetunjuk === 1 && (L.mode === 'label' || L.mode === 'sisi')) { seg.cfg.sorotSudut = true; seg.gambar(); seg.cfg.sorotSudut = false; }
    if (L.mode === 'potong' && L.bentuk === 'samasisi' && M.pakaiPetunjuk >= 3) { M.bentuk.bantuTengah = true; gambarBentuk(); }
    $('petunjukBtn').textContent = '💡 Petunjuk (' + M.pakaiPetunjuk + '/' + L.petunjuk.length + ')';
    $('petunjukBtn').disabled = M.pakaiPetunjuk >= L.petunjuk.length;
  });

  $('keluarBtn').addEventListener('click', function (e) { e.preventDefault(); M = null; keHalamanPeta(); });

  /* ================= Hasil level ================= */
  function selesaiLevel() {
    var lv = M.lv, pct = M.maks ? M.poin / M.maks : 0;
    var bintang = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : 1;
    var durasi = Math.round((Date.now() - M.mulai) / 1000);
    var k = kemajuan.level[lv.id] || { bintang: 0, terbaik: 0, main: 0 };
    k.bintang = Math.max(k.bintang, bintang); k.terbaik = Math.max(k.terbaik, pct); k.main = (k.main || 0) + 1;
    kemajuan.level[lv.id] = k;
    if (lv.kartu && pct >= 0.5) dapatKartuDiam(lv.kartu);
    simpanKemajuan();
    sesi.main.push({ id: lv.id, judul: lv.kode + ' ' + lv.judul, jenis: lv.jenis, pct: pct, bintang: bintang, durasi: durasi, kesalahan: M.kesalahan, petunjuk: M.petunjuk });
    simpanSesi();

    var html = '';
    var ujian = lv.jenis === 'ujian', lulus = pct >= 0.8;
    $('hasilJudul').innerHTML = lv.judul + ' <span>selesai</span>';
    if (ujian) {
      html += '<h2>Skor ujian</h2><div class="angka-besar ' + (lulus ? 'lulus' : 'gagal') + '">' + Math.round(pct * 100) + '%</div>';
      var berikut = S.PULAU[lv.pulau];
      html += lulus
        ? '<p class="lulus">Lulus! ' + (berikut ? (berikut.segera ? berikut.nama + ' akan hadir di tahap berikutnya.' : berikut.nama + ' terbuka.') : '') + '</p>'
        : '<p class="gagal">Belum mencapai 80%. Ulangi level yang ditandai di bawah, lalu coba ujian lagi.</p>';
      var saran = Object.keys(M.tkSalah).map(function (tk) { return S.LEVEL.filter(function (l) { return l.pulau === lv.pulau && l.tk === 'TK ' + tk; })[0]; }).filter(Boolean);
      if (saran.length) html += '<p>Latih lagi: ' + saran.map(function (l) { return '<b>' + l.kode + ' ' + l.judul + '</b>'; }).join(', ') + '</p>';
    } else {
      html += '<div class="bintang">' + bintangTeks(bintang).replace(/☆/g, '<span class="mati">☆</span>') + '</div>';
      html += '<p>Skor ' + Math.round(pct * 100) + '% · ' + M.petunjuk + ' petunjuk dipakai · ' + Math.max(1, Math.round(durasi / 60)) + ' menit</p>';
      html += '<p class="catatan">Bintang 3: skor ≥ 90% (jawaban benar pada percobaan pertama tanpa petunjuk bernilai penuh).</p>';
    }
    var kes = urutKesalahan(M.kesalahan);
    if (kes.length) html += '<p><b>Kesalahan tersering:</b> ' + kes.slice(0, 3).map(function (x) { return x[0] + ' (' + x[1] + '×)'; }).join(', ') + '</p>';
    if (M.kartuBaru.length) html += '<p>Kartu baru: ' + M.kartuBaru.map(function (id) { return '<span class="kartu-baru">🃏 ' + S.KARTU[id].judul + '</span>'; }).join('') + '</p>';
    html += '<div class="tombol-baris">';
    var nextLv = berikutnya(lv);
    if (nextLv && levelTerbuka(nextLv)) html += '<button type="button" class="tombol utama" data-aksi="lanjut">' + nextLv.kode + ' ' + nextLv.judul + ' ▶</button>';
    html += '<button type="button" class="tombol" data-aksi="ulang">↻ Main lagi (soal baru)</button>';
    html += '<button type="button" class="tombol" data-aksi="peta">Peta</button>';
    if (ujian) html += '<button type="button" class="tombol" data-aksi="ringkasan">📋 Ringkasan sesi</button>';
    html += '</div>';
    var box = $('hasilIsi'); box.innerHTML = html;
    box.querySelectorAll('[data-aksi]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.aksi;
        if (a === 'lanjut') mulaiLevel(nextLv); else if (a === 'ulang') mulaiLevel(lv); else if (a === 'ringkasan') tampilRingkasan(); else keHalamanPeta();
      });
    });
    M = null;
    tampilLayar('layarHasil');
    perbaruiJam();
  }

  function dapatKartuDiam(id) { if (S.KARTU[id] && !kemajuan.kartu[id]) { kemajuan.kartu[id] = true; M.kartuBaru.push(id); } }
  function berikutnya(lv) { var i = S.LEVEL.indexOf(lv); return S.LEVEL[i + 1] && !S.PULAU[S.LEVEL[i + 1].pulau - 1].segera ? S.LEVEL[i + 1] : null; }
  function urutKesalahan(obj) { return Object.keys(obj).map(function (k) { return [k, obj[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }

  /* ================= Ringkasan sesi ================= */
  function tampilRingkasan() {
    var m = menitSesi(), h = '<h2>Sesi ini: ' + m + ' menit</h2>';
    if (!sesi.main.length) h += '<p>Belum ada level yang diselesaikan di sesi ini.</p>';
    else {
      h += '<table><tr><th>Level</th><th>Hasil</th><th>Waktu</th><th>Petunjuk</th></tr>';
      var semuaSalah = {};
      sesi.main.forEach(function (r) {
        h += '<tr><td>' + r.judul + '</td><td>' + (r.jenis === 'ujian' ? Math.round(r.pct * 100) + '%' + (r.pct >= 0.8 ? ' ✓' : '') : bintangTeks(r.bintang) + ' ' + Math.round(r.pct * 100) + '%') + '</td><td>' + Math.max(1, Math.round(r.durasi / 60)) + ' mnt</td><td>' + r.petunjuk + '</td></tr>';
        for (var k in r.kesalahan) semuaSalah[k] = (semuaSalah[k] || 0) + r.kesalahan[k];
      });
      h += '</table>';
      var kes = urutKesalahan(semuaSalah);
      h += kes.length ? '<p><b>Kesalahan tersering:</b> ' + kes.slice(0, 4).map(function (x) { return x[0] + ' (' + x[1] + '×)'; }).join(', ') + '</p>' : '<p>Tidak ada kesalahan yang tercatat. Mantap!</p>';
    }
    var lanjut = S.LEVEL.filter(function (l) { return levelTerbuka(l) && !kemajuan.level[l.id]; })[0];
    if (lanjut) h += '<p>Sesi berikutnya mulai dari <b>' + lanjut.kode + ' ' + lanjut.judul + '</b>. Kemajuan tersimpan di perangkat ini.</p>';
    h += '<div class="tombol-baris"><button type="button" class="tombol utama" id="sesiBaruBtn">Mulai sesi baru</button><button type="button" class="tombol" id="ringkasPetaBtn">Peta</button></div>';
    $('ringkasanIsi').innerHTML = h;
    $('sesiBaruBtn').addEventListener('click', function () { sesi = { mulai: Date.now(), main: [] }; simpanSesi(); pitaSudah = false; keHalamanPeta(); });
    $('ringkasPetaBtn').addEventListener('click', keHalamanPeta);
    tampilLayar('layarRingkasan');
    perbaruiJam();
  }

  /* ================= Modal: koleksi kartu dan tabel ================= */
  function tabelHtml() {
    var h = '<table class="tabel-modal"><tr><th></th><th>sin</th><th>cos</th><th>tan</th></tr>';
    [30, 45, 60].forEach(function (sd) { h += '<tr><th>' + sd + '°</th>' + ['sin', 'cos', 'tan'].map(function (f) { return '<td>' + J.tampilkan(S.TABEL[sd][f]) + '</td>'; }).join('') + '</tr>'; });
    return h + '</table><p class="catatan">Diturunkan dari persegi bersisi 1 (1, 1, √2) dan segitiga sama sisi bersisi 2 (1, √3, 2).</p>';
  }
  function bukaModal(judul, isi) { $('modalJudul').textContent = judul; $('modalIsi').innerHTML = isi; $('modal').hidden = false; $('modalTutup').focus(); }
  $('modalTutup').addEventListener('click', function () { $('modal').hidden = true; });
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal')) $('modal').hidden = true; });
  $('tabelBtn').addEventListener('click', function () { bukaModal('Tabel sudut istimewa', tabelHtml()); });
  $('koleksiBtn').addEventListener('click', function () {
    var h = '<div class="koleksi">';
    for (var id in S.KARTU) {
      var k = S.KARTU[id], punya = kemajuan.kartu[id];
      h += '<div class="kartu' + (punya ? '' : ' belum') + '"><h3>' + (punya ? k.judul : '???') + '</h3>' + (punya ? (k.isi === 'tabel' ? tabelHtml() : '<p>' + k.isi + '</p>') : '<p>Belum ditemukan.</p>') + '</div>';
    }
    bukaModal('Koleksi kartu', h + '</div>');
  });
  $('ringkasanBtn').addEventListener('click', tampilRingkasan);

  /* Hapus kemajuan: ketuk dua kali (tanpa dialog browser) agar aman dipakai bergantian di kelas. */
  var hapusArm = 0;
  $('hapusBtn').addEventListener('click', function () {
    var b = $('hapusBtn');
    if (!hapusArm) { hapusArm = setTimeout(function () { hapusArm = 0; b.textContent = 'Hapus kemajuan'; b.classList.remove('warn'); }, 3000); b.textContent = 'Ketuk lagi untuk menghapus'; b.classList.add('warn'); return; }
    clearTimeout(hapusArm); hapusArm = 0;
    kemajuan = { level: {}, kartu: {} }; simpanKemajuan();
    b.textContent = 'Kemajuan dihapus'; b.classList.remove('warn');
    gambarPeta();
  });

  function keHalamanPeta() { tampilLayar('layarPeta'); gambarPeta(); }
  ['hasilPetaBtn', 'ringkasanPetaBtn'].forEach(function (id) { $(id).addEventListener('click', function (e) { e.preventDefault(); keHalamanPeta(); }); });

  // Pintasan papan ketik untuk Mac/laptop (tambahan saja; semua bisa diketuk).
  document.addEventListener('keydown', function (e) {
    if ($('layarMain').hidden || !M) return;
    if (e.key === 'Enter') { e.preventDefault(); if (!$('lanjutBtn').hidden) $('lanjutBtn').click(); else if (!$('periksaBtn').hidden) $('periksaBtn').click(); return; }
    if (M.papan && !M.selesai) {
      var peta = { Backspace: '⌫', '/': '/', ',': ',', '.': ',', r: '√', R: '√', Escape: 'C' };
      var k = /^\d$/.test(e.key) ? e.key : peta[e.key];
      if (k) { e.preventDefault(); M.papan.tekan(k); }
    }
  });

  // Akses langsung untuk guru/uji: ?level=p2-belah
  var lvUrl = /[?&]level=([\w-]+)/.exec(location.search);
  gambarPeta();
  if (lvUrl && levelById(lvUrl[1]) && levelTerbuka(levelById(lvUrl[1]))) mulaiLevel(levelById(lvUrl[1]));

  window.__trig = { get M() { return M; }, seg: seg, kemajuan: function () { return kemajuan; } };
})();
