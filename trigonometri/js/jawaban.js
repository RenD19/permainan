/* Papan jawaban kepingan: siswa menyusun jawaban dari kepingan angka, koma, √, dan garis pecahan.
 * Tidak ada kolom isian, jadi papan ketik layar (Android/iPad) tidak pernah muncul dan tidak menutupi soal.
 *
 * Bentuk yang bisa disusun:  12   0,8   √13   5√2   3/5   1/√2   √3/2   2√3/3
 * Nilai dihitung sebagai (n·√m) / (p·√q), jadi bentuk setara (1/√2 dan √2/2) sama-sama benar.
 */
(function () {
  'use strict';

  // "5√3" -> { n: 5, m: 3 }   "√2" -> { n: 1, m: 2 }   "0,8" -> { n: 0.8, m: 1 }
  function bacaSuku(s) {
    if (!s) return null;
    var cocok = /^(\d+(?:,\d+)?)?(?:√(\d+(?:,\d+)?))?$/.exec(s);
    if (!cocok || (!cocok[1] && !cocok[2])) return null;
    var n = cocok[1] ? parseFloat(cocok[1].replace(',', '.')) : 1;
    var m = cocok[2] ? parseFloat(cocok[2].replace(',', '.')) : 1;
    return { n: n, m: m, akar: !!cocok[2], nilai: n * Math.sqrt(m) };
  }

  /** Mengurai teks papan. Hasil: { nilai, akar, pecahan, koma } atau null bila belum lengkap/tidak sah. */
  function urai(teks) {
    if (!teks) return null;
    var bagian = teks.split('/');
    if (bagian.length > 2) return null;
    var atas = bacaSuku(bagian[0]);
    if (!atas) return null;
    if (bagian.length === 1) return { nilai: atas.nilai, akar: atas.akar, pecahan: false, koma: teks.indexOf(',') >= 0 };
    var bawah = bacaSuku(bagian[1]);
    if (!bawah || bawah.nilai === 0) return null;
    return { nilai: atas.nilai / bawah.nilai, akar: atas.akar || bawah.akar, pecahan: true, koma: teks.indexOf(',') >= 0 };
  }

  function escHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Satu suku ke HTML: angka di depan √ tetap biasa, angka di bawah akar diberi garis atas.
  function sukuHtml(s) {
    var i = s.indexOf('√');
    if (i < 0) return escHtml(s);
    var depan = s.slice(0, i), dalam = s.slice(i + 1);
    return escHtml(depan) + '<span class="akar">√<span class="akar-isi">' + (dalam ? escHtml(dalam) : '&nbsp;') + '</span></span>';
  }

  /** Teks papan ("2√3/3") ke HTML bertingkat (pecahan atas-bawah). Dipakai juga untuk menulis kunci jawaban. */
  function tampilkan(teks) {
    if (!teks) return '';
    var bagian = teks.split('/');
    if (bagian.length === 1) return '<span class="mat">' + sukuHtml(teks) + '</span>';
    return '<span class="mat"><span class="pecahan"><span class="atas">' + (bagian[0] ? sukuHtml(bagian[0]) : '&nbsp;') +
      '</span><span class="bawah">' + (bagian[1] ? sukuHtml(bagian[1]) : '&nbsp;') + '</span></span></span>';
  }

  /** Mengganti teks bebas yang memuat bentuk a/b atau √ di dalam soal menjadi HTML matematika. Pola: {{3/5}} */
  function rumus(teks) {
    return String(teks).replace(/\{\{([^}]+)\}\}/g, function (_, isi) { return tampilkan(isi); });
  }

  /** Membuat papan kepingan di dalam elemen `wadah`. opsi: { akar, pecahan, koma, onUbah } */
  function Papan(wadah, opsi) {
    this.opsi = opsi || {};
    this.teks = '';
    this.wadah = wadah;
    wadah.innerHTML = '';
    wadah.classList.add('papan-jawab');

    this.layar = document.createElement('div');
    this.layar.className = 'layar-jawab';
    this.layar.setAttribute('aria-live', 'polite');
    wadah.appendChild(this.layar);

    var tata = [
      ['7', '8', '9', '√', '⌫'],
      ['4', '5', '6', '/', 'C'],
      ['1', '2', '3', '0', ',']
    ];
    var grid = document.createElement('div');
    grid.className = 'kepingan';
    var self = this;
    tata.forEach(function (baris) {
      baris.forEach(function (k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'keping' + (/\d/.test(k) ? ' angka' : ' simbol');
        b.dataset.k = k;
        if (k === '/') { b.innerHTML = '<span class="ikon-pecahan"><i>a</i><i>b</i></span>'; b.setAttribute('aria-label', 'pecahan'); }
        else if (k === '⌫') { b.textContent = '⌫'; b.setAttribute('aria-label', 'hapus satu'); }
        else if (k === 'C') { b.textContent = 'Hapus'; b.setAttribute('aria-label', 'hapus semua'); }
        else b.textContent = k;
        b.addEventListener('click', function () { self.tekan(k); });
        grid.appendChild(b);
      });
    });
    wadah.appendChild(grid);
    this.grid = grid;
    this.aturOpsi(this.opsi);
    this.gambar();
  }

  Papan.prototype.aturOpsi = function (opsi) {
    this.opsi = opsi || {};
    var o = this.opsi;
    Array.prototype.forEach.call(this.grid.querySelectorAll('.keping'), function (b) {
      var k = b.dataset.k;
      var mati = (k === '√' && o.akar === false) || (k === '/' && o.pecahan === false) || (k === ',' && o.koma === false);
      b.disabled = mati;
      b.classList.toggle('mati', mati);
    });
  };

  Papan.prototype.tekan = function (k) {
    var t = this.teks;
    if (k === '⌫') t = t.slice(0, -1);
    else if (k === 'C') t = '';
    else if (t.length >= 12) return;
    else {
      var akhir = t.slice(-1);
      var sukuNow = t.split('/').pop();
      if (k === '/') { if (!t || t.indexOf('/') >= 0 || akhir === '√' || akhir === ',') return; }
      else if (k === ',') { if (!/\d/.test(akhir) || sukuNow.split('√').pop().indexOf(',') >= 0) return; }
      else if (k === '√') { if (sukuNow.indexOf('√') >= 0 || akhir === ',') return; }
      t += k;
    }
    this.teks = t;
    this.gambar();
    if (this.opsi.onUbah) this.opsi.onUbah(t);
  };

  Papan.prototype.gambar = function () {
    this.layar.innerHTML = this.teks ? tampilkan(this.teks) : '<span class="kosong">Susun jawaban dengan kepingan</span>';
    this.layar.classList.toggle('isi', !!this.teks);
  };

  Papan.prototype.kosongkan = function () { this.teks = ''; this.gambar(); };
  Papan.prototype.nilai = function () { return urai(this.teks); };

  window.Jawaban = { urai: urai, tampilkan: tampilkan, rumus: rumus, Papan: Papan };
})();
