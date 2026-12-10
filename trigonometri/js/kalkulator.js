/* Kalkulator bawaan bersyarat.
 * Hanya muncul di level berjenis "perkenalan". Game memanggil Kalkulator.izinkan(true/false) setiap kali
 * level dimulai; di latihan dan ujian tombolnya hilang dan panel yang terbuka langsung ditutup,
 * jadi guru tidak perlu mengawasi pemakaian kalkulator.
 * Sudut dalam derajat. Desimal memakai koma.
 */
(function () {
  'use strict';
  var panel, layar, tombol, nilai = '0', simpan = null, op = null, baru = true, diizinkan = false;

  function fmt(x) {
    if (!isFinite(x)) return 'Galat';
    var s = (Math.round(x * 10000) / 10000).toString();
    return s.replace('.', ',');
  }
  function angka() { return parseFloat(nilai.replace(',', '.')) || 0; }
  function tampil() { layar.textContent = nilai; }

  function hitung() {
    if (op === null || simpan === null) return;
    var x = angka(), h = op === '÷' ? simpan / x : op === '×' ? simpan * x : op === '+' ? simpan + x : simpan - x;
    nilai = fmt(h); simpan = null; op = null; baru = true;
  }

  function tekan(k) {
    if (/^\d$/.test(k)) { nilai = baru || nilai === '0' ? k : (nilai.length < 12 ? nilai + k : nilai); baru = false; }
    else if (k === ',') { if (baru) { nilai = '0,'; baru = false; } else if (nilai.indexOf(',') < 0) nilai += ','; }
    else if (k === 'C') { nilai = '0'; simpan = null; op = null; baru = true; }
    else if (k === 'sin' || k === 'cos' || k === 'tan') {
      var r = angka() * Math.PI / 180;
      var h = k === 'sin' ? Math.sin(r) : k === 'cos' ? Math.cos(r) : Math.tan(r);
      if (k === 'tan' && Math.abs(Math.cos(r)) < 1e-9) h = Infinity;
      riwayat(k + ' ' + nilai + '°'); nilai = fmt(h); baru = true; return tampil();
    }
    else if (k === '√') { riwayat('√' + nilai); nilai = fmt(Math.sqrt(angka())); baru = true; }
    else if (k === '=') { var r2 = simpan !== null ? fmt(simpan).concat(' ', op, ' ', nilai) : ''; hitung(); if (r2) riwayat(r2); }
    else { if (op !== null && !baru) hitung(); simpan = angka(); op = k; baru = true; riwayat(fmt(simpan) + ' ' + k); }
    tampil();
  }

  function riwayat(t) { var r = panel.querySelector('.kalk-riwayat'); r.textContent = t; }

  function buat() {
    tombol = document.getElementById('kalkBtn');
    panel = document.getElementById('kalkPanel');
    if (!panel || !tombol) return;
    panel.innerHTML = '<div class="kalk-kepala"><b>Kalkulator</b><span>hanya untuk level perkenalan</span><button type="button" class="kalk-tutup" aria-label="Tutup kalkulator">✕</button></div>' +
      '<div class="kalk-riwayat"></div><div class="kalk-layar">0</div><div class="kalk-tombol"></div>';
    layar = panel.querySelector('.kalk-layar');
    var tata = ['sin', 'cos', 'tan', '√', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', ',', 'C', '+', '='];
    var wadah = panel.querySelector('.kalk-tombol');
    tata.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = k;
      b.className = /^\d$|,/.test(k) ? 'angka' : k === '=' ? 'sama' : 'fungsi';
      b.addEventListener('click', function () { tekan(k === '−' ? '-' : k); });
      wadah.appendChild(b);
    });
    panel.querySelector('.kalk-tutup').addEventListener('click', function () { buka(false); });
    tombol.addEventListener('click', function () { buka(panel.hidden); });
  }

  function buka(ya) {
    if (!panel) return;
    panel.hidden = !(ya && diizinkan);
    tombol.setAttribute('aria-pressed', String(!panel.hidden));
  }

  window.Kalkulator = {
    izinkan: function (ya) {
      diizinkan = !!ya;
      if (!tombol) return;
      tombol.hidden = !diizinkan;
      if (!diizinkan) { buka(false); tekan('C'); riwayat(''); }
    },
    diizinkan: function () { return diizinkan; },
    buka: buka
  };
  // Skrip dimuat di akhir <body>, jadi elemennya sudah ada.
  buat();
})();
