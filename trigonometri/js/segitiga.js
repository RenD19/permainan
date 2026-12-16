/* Segitiga sentuh: segitiga siku-siku dalam SVG.
 *
 * Model: C = titik sudut siku-siku, B di ujung kaki mendatar (CB = a), A di ujung kaki tegak (CA = b), AB = miring.
 * Sisi diberi nama 'CA', 'CB', 'AB'. Sudut acuan α ada di 'A' atau 'B'.
 *   acuan B: depan = CA, samping = CB.   acuan A: depan = CB, samping = CA.
 *
 * Mode tampil: segitiga diputar (rot 0–3 × 90°) dan/atau dicerminkan, lalu diskalakan agar pas di layar.
 * Mode seret : orientasi tetap di atas petak (grid). Titik A dan B bisa diseret dengan jari, mouse, atau
 *              pena. Dengan `kunci`, perbandingan b/a tetap (sudut tetap) sehingga segitiga hanya membesar/mengecil.
 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var W = 600, H = 450;

  function el(nama, atr, induk) {
    var e = document.createElementNS(NS, nama);
    if (atr) for (var k in atr) if (atr[k] !== undefined && atr[k] !== null) e.setAttribute(k, atr[k]);
    if (induk) induk.appendChild(e);
    return e;
  }

  function sisiDepan(acuan) { return acuan === 'A' ? 'CB' : 'CA'; }
  function sisiSamping(acuan) { return acuan === 'A' ? 'CA' : 'CB'; }
  /** Nama sisi relatif terhadap sudut acuan: 'depan' | 'samping' | 'miring'. */
  function namaSisi(sisi, acuan) { return sisi === 'AB' ? 'miring' : sisi === sisiDepan(acuan) ? 'depan' : 'samping'; }

  function Segitiga(svg) {
    this.svg = svg;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.classList.add('segitiga');
    this.g = el('g', null, svg);
    this.cfg = {};
    this.onSisi = null;   // fungsi(sisi) saat sisi diketuk
    this.onUbah = null;   // fungsi(a, b) saat titik diseret
    this.seret = null;
    var self = this;
    svg.addEventListener('pointermove', function (e) { self._gerak(e); });
    svg.addEventListener('pointerup', function (e) { self._lepas(e); });
    svg.addEventListener('pointercancel', function (e) { self._lepas(e); });
  }

  Segitiga.prototype.atur = function (cfg) { this.cfg = cfg || {}; this.gambar(); };
  Segitiga.prototype.perbarui = function (sebagian) { for (var k in sebagian) this.cfg[k] = sebagian[k]; this.gambar(); };

  /* Koordinat layar (unit viewBox) ketiga titik sudut. */
  Segitiga.prototype._titik = function () {
    var c = this.cfg, a = c.a, b = c.b;
    if (c.seret) {
      var s = c.seret, pad = 46;
      var u = Math.min((W - 2 * pad - 20) / s.maxA, (H - 2 * pad) / s.maxB);
      var ox = pad + 10, oy = H - pad;
      this._unit = u; this._asal = { x: ox, y: oy };
      return { C: { x: ox, y: oy }, B: { x: ox + a * u, y: oy }, A: { x: ox, y: oy - b * u }, u: u };
    }
    var lokal = { C: [0, 0], B: [a, 0], A: [0, b] };
    var rot = (c.rot || 0) * Math.PI / 2, cs = Math.cos(rot), sn = Math.sin(rot);
    var p = {}, minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    ['A', 'B', 'C'].forEach(function (k) {
      var x = lokal[k][0] * (c.flip ? -1 : 1), y = lokal[k][1];
      var X = x * cs - y * sn, Y = x * sn + y * cs;
      p[k] = { x: X, y: -Y };   // sumbu y layar ke bawah
      minX = Math.min(minX, p[k].x); maxX = Math.max(maxX, p[k].x);
      minY = Math.min(minY, p[k].y); maxY = Math.max(maxY, p[k].y);
    });
    var padX = c.gaya === 'tangga' ? 110 : 90, padY = c.gaya === 'tangga' ? 60 : 70;
    var bw = maxX - minX || 1, bh = maxY - minY || 1;
    var u2 = Math.min((W - 2 * padX) / bw, (H - 2 * padY) / bh);
    var dx = (W - bw * u2) / 2 - minX * u2, dy = (H - bh * u2) / 2 - minY * u2;
    ['A', 'B', 'C'].forEach(function (k) { p[k] = { x: p[k].x * u2 + dx, y: p[k].y * u2 + dy }; });
    p.u = u2;
    this._unit = u2;
    return p;
  };

  Segitiga.prototype.gambar = function () {
    var c = this.cfg, g = this.g, self = this;
    while (g.firstChild) g.removeChild(g.firstChild);
    if (!c.a || !c.b) return;
    var P = this._titik();
    this._P = P;
    var A = P.A, B = P.B, C = P.C;
    var pusat = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
    var ujung = { CA: [C, A], CB: [C, B], AB: [A, B] };

    // Petak untuk mode seret
    if (c.seret) {
      var s = c.seret, u = P.u, gg = el('g', { 'class': 'petak' }, g);
      for (var i = 0; i <= s.maxA; i++) el('line', { x1: C.x + i * u, y1: C.y, x2: C.x + i * u, y2: C.y - s.maxB * u, 'class': i % 5 === 0 ? 'tebal' : '' }, gg);
      for (var j = 0; j <= s.maxB; j++) el('line', { x1: C.x, y1: C.y - j * u, x2: C.x + s.maxA * u, y2: C.y - j * u, 'class': j % 5 === 0 ? 'tebal' : '' }, gg);
    }

    // Tembok, tanah, dan tangga (Tukang Tangga)
    if (c.gaya === 'tangga') this._gambarTangga(P);

    // Segitiga sebangun di dalam (berbagi sudut siku-siku C)
    if (c.dalam) {
      var k = c.dalam.k;
      var Ad = { x: C.x + (A.x - C.x) * k, y: C.y + (A.y - C.y) * k }, Bd = { x: C.x + (B.x - C.x) * k, y: C.y + (B.y - C.y) * k };
      el('polygon', { points: [Ad, Bd, C].map(function (q) { return q.x + ',' + q.y; }).join(' '), 'class': 'dalam' }, g);
      var pd = { x: (Ad.x + Bd.x + C.x) / 3, y: (Ad.y + Bd.y + C.y) / 3 };
      var ud = { CA: [C, Ad], CB: [C, Bd], AB: [Ad, Bd] };
      for (var sd in (c.dalam.label || {})) this._label(ud[sd][0], ud[sd][1], pd, c.dalam.label[sd], 'lbl-dalam', true);
    }

    if (c.gaya !== 'tangga') el('polygon', { points: [A, B, C].map(function (q) { return q.x + ',' + q.y; }).join(' '), 'class': 'isi' }, g);

    // Sisi: garis yang terlihat + area ketuk yang tebal dan transparan
    ['CA', 'CB', 'AB'].forEach(function (sisi) {
      var p1 = ujung[sisi][0], p2 = ujung[sisi][1];
      var kelas = 'sisi' + (c.sorot && c.sorot[sisi] ? ' sorot-' + c.sorot[sisi] : '');
      if (c.gaya === 'tangga' && sisi === 'AB') kelas += ' sisi-tangga';
      el('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, 'class': kelas, 'data-sisi': sisi }, g);
    });

    // Tanda siku-siku
    var ua = satuan(C, A), ub = satuan(C, B), r = 20;
    el('path', { d: 'M' + (C.x + ua.x * r) + ',' + (C.y + ua.y * r) + ' L' + (C.x + (ua.x + ub.x) * r) + ',' + (C.y + (ua.y + ub.y) * r) + ' L' + (C.x + ub.x * r) + ',' + (C.y + ub.y * r), 'class': 'siku' }, g);

    // Busur sudut acuan
    if (c.acuan) {
      var V = P[c.acuan], X1 = c.acuan === 'A' ? C : C, X2 = c.acuan === 'A' ? B : A;
      var panjangMin = Math.min(jarak(V, X1), jarak(V, X2));
      var rr = Math.max(22, Math.min(48, panjangMin * 0.32));
      var d1 = satuan(V, X1), d2 = satuan(V, X2);
      var p1 = { x: V.x + d1.x * rr, y: V.y + d1.y * rr }, p2 = { x: V.x + d2.x * rr, y: V.y + d2.y * rr };
      var silang = d1.x * d2.y - d1.y * d2.x;
      el('path', { d: 'M' + V.x + ',' + V.y + ' L' + p1.x + ',' + p1.y + ' A' + rr + ',' + rr + ' 0 0 ' + (silang > 0 ? 1 : 0) + ' ' + p2.x + ',' + p2.y + ' Z', 'class': 'busur' + (c.sorotSudut ? ' kedip' : '') }, g);
      var bis = satuan({ x: 0, y: 0 }, { x: d1.x + d2.x, y: d1.y + d2.y });
      var t = el('text', { x: V.x + bis.x * (rr + 20), y: V.y + bis.y * (rr + 20) + 8, 'class': 'alfa' }, g);
      t.textContent = c.alfaTeks || 'α';
    }

    // Label sisi (panjang, nama, atau label yang ditaruh siswa)
    var label = c.label || {};
    ['CA', 'CB', 'AB'].forEach(function (sisi) {
      if (label[sisi] == null || label[sisi] === '') return;
      var L = label[sisi];
      var teks = typeof L === 'object' ? L.teks : L, kelas = typeof L === 'object' ? L.kelas : '';
      self._label(ujung[sisi][0], ujung[sisi][1], pusat, teks, 'lbl ' + (kelas || ''), false, sisi);
    });

    // Bayangan jawaban salah (tangga kependekan/kepanjangan)
    if (c.hantu) {
      var h = c.hantu, awal = h.sisi === 'AB' ? B : C, arah = satuan(awal, h.sisi === 'CA' ? A : h.sisi === 'CB' ? B : A);
      var pj = h.panjang * P.u;
      // Digeser sejajar ke luar segitiga agar tidak tertutup sisi aslinya (mis. rel tangga).
      var nrm = { x: -arah.y, y: arah.x };
      if ((awal.x + arah.x * pj / 2 - pusat.x) * nrm.x + (awal.y + arah.y * pj / 2 - pusat.y) * nrm.y < 0) nrm = { x: -nrm.x, y: -nrm.y };
      var geser = c.gaya === 'tangga' && h.sisi === 'CA' ? -22 : 26;
      awal = { x: awal.x + nrm.x * geser, y: awal.y + nrm.y * geser };
      var ujungH = { x: awal.x + arah.x * pj, y: awal.y + arah.y * pj };
      el('line', { x1: awal.x, y1: awal.y, x2: ujungH.x, y2: ujungH.y, 'class': 'hantu' }, g);
      el('circle', { cx: ujungH.x, cy: ujungH.y, r: 8, 'class': 'hantu-titik' }, g);
    }

    // Area ketuk sisi (paling atas agar mudah dikenai jari)
    if (this.onSisi && c.ketukSisi) {
      ['CA', 'CB', 'AB'].forEach(function (sisi) {
        var p1 = ujung[sisi][0], p2 = ujung[sisi][1];
        var hit = el('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, 'class': 'ketuk', 'data-sisi': sisi }, g);
        hit.addEventListener('click', function () { self.onSisi(sisi); });
      });
    }

    // Pegangan seret. Lapisannya tidak dibuat ulang saat menyeret: bila elemen yang disentuh jari dihapus
    // dari DOM, Chrome Android menelan ketukan berikutnya (tombol Periksa tidak bereaksi).
    this._gambarPegangan(P);
  };

  Segitiga.prototype._gambarPegangan = function (P) {
    var c = this.cfg, self = this;
    if (!this.gH) { this.gH = el('g', { 'class': 'lapisan-pegangan' }, this.svg); this.pegangan = {}; }
    this.svg.appendChild(this.gH);
    this.gH.style.display = c.seret ? '' : 'none';
    if (!c.seret) return;
    ['A', 'B'].forEach(function (titik) {
      var h = self.pegangan[titik];
      if (!h) {
        var gp = el('g', { 'class': 'pegangan', tabindex: 0, role: 'slider', 'aria-label': titik === 'A' ? 'Seret ke atas/bawah' : 'Seret ke kiri/kanan' }, self.gH);
        h = self.pegangan[titik] = { g: gp, hit: el('circle', { r: 38, 'class': 'pegangan-hit' }, gp), titik: el('circle', { r: 15, 'class': 'pegangan-titik' }, gp), panah: el('text', { 'class': 'pegangan-panah' }, gp) };
        h.panah.textContent = titik === 'A' ? '↕' : '↔';
        gp.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          self.seret = { titik: titik, id: e.pointerId };
          try { self.svg.setPointerCapture(e.pointerId); } catch (er) { /* abaikan */ }
          gp.classList.add('aktif');
        });
        gp.addEventListener('keydown', function (e) {
          var langkah = self.cfg.seret.snap || 0.5;
          var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
          if (!d) return;
          e.preventDefault();
          if (titik === 'A') self._ubah(null, self.cfg.b + d * langkah); else self._ubah(self.cfg.a + d * langkah, null);
        });
      }
      var q = P[titik];
      h.hit.setAttribute('cx', q.x); h.hit.setAttribute('cy', q.y);
      h.titik.setAttribute('cx', q.x); h.titik.setAttribute('cy', q.y);
      h.panah.setAttribute('x', q.x + (titik === 'A' ? 30 : 0)); h.panah.setAttribute('y', q.y + (titik === 'A' ? 8 : 42));
      if (!self.seret || self.seret.titik !== titik) h.g.classList.remove('aktif');
    });
  };

  Segitiga.prototype._gambarTangga = function (P) {
    var g = this.g, A = P.A, B = P.B, C = P.C;
    var luar = satuan(B, C);          // arah dari kaki tangga menuju tembok, lalu terus ke balik tembok
    var atas = satuan(C, A);
    var tebal = 34, lebih = 50;
    // Tembok bata
    var t1 = { x: C.x, y: C.y }, t2 = { x: C.x + atas.x * (jarak(C, A) + lebih), y: C.y + atas.y * (jarak(C, A) + lebih) };
    var t3 = { x: t2.x + luar.x * tebal, y: t2.y + luar.y * tebal }, t4 = { x: t1.x + luar.x * tebal, y: t1.y + luar.y * tebal };
    el('polygon', { points: [t1, t2, t3, t4].map(function (q) { return q.x + ',' + q.y; }).join(' '), 'class': 'tembok' }, g);
    for (var y = 24; y < jarak(C, A) + lebih; y += 24) {
      el('line', { x1: C.x + atas.x * y, y1: C.y + atas.y * y, x2: C.x + atas.x * y + luar.x * tebal, y2: C.y + atas.y * y + luar.y * tebal, 'class': 'bata' }, g);
    }
    // Tanah
    var kiri = { x: B.x - luar.x * 60, y: B.y - luar.y * 60 }, kanan = { x: C.x + luar.x * (tebal + 30), y: C.y + luar.y * (tebal + 30) };
    el('line', { x1: kiri.x, y1: kiri.y, x2: kanan.x, y2: kanan.y, 'class': 'tanah' }, g);
    // Tangga: dua rel dan anak tangga
    var d = satuan(B, A), n = { x: -d.y, y: d.x }, w = 9, L = jarak(B, A);
    [-1, 1].forEach(function (s) {
      el('line', { x1: B.x + n.x * w * s, y1: B.y + n.y * w * s, x2: A.x + n.x * w * s, y2: A.y + n.y * w * s, 'class': 'rel' }, g);
    });
    for (var t = 18; t < L - 6; t += 22) {
      var q = { x: B.x + d.x * t, y: B.y + d.y * t };
      el('line', { x1: q.x - n.x * w, y1: q.y - n.y * w, x2: q.x + n.x * w, y2: q.y + n.y * w, 'class': 'anak' }, g);
    }
  };

  Segitiga.prototype._label = function (p1, p2, pusat, teks, kelas, kedalam, sisi) {
    var m = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
    var d = satuan(p1, p2), n = { x: -d.y, y: d.x };
    var keluar = (m.x - pusat.x) * n.x + (m.y - pusat.y) * n.y > 0 ? 1 : -1;
    if (kedalam) keluar = -keluar;
    var jauh = kedalam ? 24 : 30;
    var x = m.x + n.x * jauh * keluar, y = m.y + n.y * jauh * keluar;
    var gl = el('g', { 'class': kelas, 'data-sisi': sisi || null }, this.g);
    var fs = kedalam ? 22 : 26;
    var lebar = Math.max(30, String(teks).length * fs * 0.58 + 18);
    el('rect', { x: x - lebar / 2, y: y - fs * 0.78, width: lebar, height: fs * 1.45, rx: 8 }, gl);
    var t = el('text', { x: x, y: y + fs * 0.32, 'font-size': fs }, gl);
    t.textContent = teks;
    if (sisi && this.onLabel) { var self = this; gl.addEventListener('click', function () { self.onLabel(sisi); }); }
  };

  /** Titik tengah sisi dalam koordinat layar (clientX/Y), untuk menjatuhkan label yang diseret. */
  Segitiga.prototype.titikTengahLayar = function (sisi) {
    var P = this._P; if (!P) return null;
    var u = { CA: [P.C, P.A], CB: [P.C, P.B], AB: [P.A, P.B] }[sisi];
    var pt = this.svg.createSVGPoint();
    pt.x = (u[0].x + u[1].x) / 2; pt.y = (u[0].y + u[1].y) / 2;
    var m = this.svg.getScreenCTM();
    var hasil = pt.matrixTransform(m);
    return { x: hasil.x, y: hasil.y };
  };

  /** Jarak (piksel layar) dari titik client ke sisi, untuk menjatuhkan label. */
  Segitiga.prototype.sisiTerdekat = function (cx, cy) {
    var P = this._P; if (!P) return null;
    var m = this.svg.getScreenCTM(), terbaik = null, dMin = Infinity;
    var pt = this.svg.createSVGPoint();
    function layar(q) { pt.x = q.x; pt.y = q.y; return pt.matrixTransform(m); }
    var u = { CA: [P.C, P.A], CB: [P.C, P.B], AB: [P.A, P.B] };
    for (var s in u) {
      var a = layar(u[s][0]), b = layar(u[s][1]);
      var dd = jarakKeRuas({ x: cx, y: cy }, a, b);
      if (dd < dMin) { dMin = dd; terbaik = s; }
    }
    return { sisi: terbaik, jarak: dMin };
  };

  Segitiga.prototype._gerak = function (e) {
    if (!this.seret || e.pointerId !== this.seret.id) return;
    var pt = this.svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    var q = pt.matrixTransform(this.svg.getScreenCTM().inverse());
    var u = this._unit, o = this._asal;
    if (this.seret.titik === 'A') this._ubah(null, (o.y - q.y) / u);
    else this._ubah((q.x - o.x) / u, null);
  };

  Segitiga.prototype._ubah = function (aBaru, bBaru) {
    var c = this.cfg, s = c.seret, snap = s.snap || 0, min = s.min || 1;
    function bulat(v) { return snap ? Math.round(v / snap) * snap : v; }
    var a = c.a, b = c.b;
    if (s.kunci) {
      var r = c.b / c.a;
      if (aBaru !== null) { a = bulat(aBaru); a = Math.max(min, Math.min(a, s.maxA, s.maxB / r)); b = a * r; }
      else { b = bulat(bBaru); b = Math.max(min, Math.min(b, s.maxB, s.maxA * r)); a = b / r; }
      if (Math.min(a, b) < 0.4) return;
    } else {
      if (aBaru !== null) a = Math.max(min, Math.min(s.maxA, bulat(aBaru)));
      if (bBaru !== null) b = Math.max(min, Math.min(s.maxB, bulat(bBaru)));
    }
    if (a === c.a && b === c.b) return;
    c.a = a; c.b = b;
    if (this.onUbah) this.onUbah(a, b);
    this.gambar();
  };

  Segitiga.prototype._lepas = function (e) {
    if (!this.seret || e.pointerId !== this.seret.id) return;
    this.seret = null;
    this.gambar();
    if (this.onLepas) this.onLepas(this.cfg.a, this.cfg.b);
  };

  function satuan(p, q) { var dx = q.x - p.x, dy = q.y - p.y, l = Math.sqrt(dx * dx + dy * dy) || 1; return { x: dx / l, y: dy / l }; }
  function jarak(p, q) { return Math.sqrt((q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y)); }
  function jarakKeRuas(p, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
    var t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
    return jarak(p, { x: a.x + t * dx, y: a.y + t * dy });
  }

  Segitiga.sisiDepan = sisiDepan;
  Segitiga.sisiSamping = sisiSamping;
  Segitiga.namaSisi = namaSisi;
  Segitiga.el = el;
  window.Segitiga = Segitiga;
})();
