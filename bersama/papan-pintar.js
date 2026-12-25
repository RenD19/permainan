/* Mode papan pintar (interactive flat panel kelas, misalnya Smartboard Merah Putih Hisense 75").
 *
 * Dimuat di <head> setiap halaman: <script src="bersama/papan-pintar.js"></script>
 * (atau ../bersama/... dari folder game). Berkas ini sengaja ditulis dengan JavaScript lama (ES5)
 * supaya tetap jalan di browser bawaan panel Android yang jarang diperbarui.
 *
 * Yang dilakukan saat mode papan aktif:
 *  1. Skala tampilan: di Android, lebar tata letak dipatok ke ±1366 px CSS (bisa diubah), jadi layar 4K
 *     tidak menampilkan tulisan dan tombol yang terlalu kecil. Cubit-zoom tak sengaja dimatikan.
 *  2. Papan rumus: tombol angka 0–9, hapus (⌫), dan "Papan ketik" ditambahkan ke deretan tombol simbol
 *     (#keys). Kolom fungsi (#fx, #fx0) tidak lagi memunculkan papan ketik Android yang menutupi
 *     setengah layar; papan ketik bawaan tetap bisa dibuka lewat tombol ⌨.
 *  3. Sentuhan lama (tekan-tahan) tidak memunculkan menu salin/pilih teks di luar kolom isian.
 * Selalu (semua perangkat sentuh): tombol berwaktu (QTE lompat, #jumpBtn atau [data-tekan-cepat])
 * bereaksi saat jari menyentuh layar, bukan saat jari diangkat, supaya penilaian waktu adil.
 *
 * Layar penuh ada di berkas sendiri: layar-penuh.js.
 *
 * Pengaturan: localStorage 'permainan.papan' = 'auto' | '1' | '0', 'permainan.papan.lebar' = angka.
 * URL juga bisa: ?papan=1 / ?papan=0 / ?papan=auto dan ?lebar=1280 (disimpan untuk halaman berikutnya).
 * Layar pilihan level menampilkan tombol pengaturan di elemen #papanSetelan bila ada.
 */
(function () {
  'use strict';
  var K_MODE = 'permainan.papan', K_LEBAR = 'permainan.papan.lebar';
  var LEBAR_PILIHAN = [
    { v: 1600, label: 'Normal' },
    { v: 1366, label: 'Besar' },
    { v: 1280, label: 'Sangat besar' }
  ];
  var LEBAR_BAWAAN = 1366;

  function baca(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function tulis(k, v) { try { if (v === null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, v); } catch (e) { /* mode privat */ } }

  // Parameter URL mengubah dan menyimpan pengaturan.
  var qs = window.location.search || '';
  var mUrl = /[?&]papan=(1|0|auto)\b/.exec(qs);
  if (mUrl) tulis(K_MODE, mUrl[1] === 'auto' ? null : mUrl[1]);
  var lUrl = /[?&]lebar=(\d{3,4})\b/.exec(qs);
  if (lUrl) tulis(K_LEBAR, lUrl[1]);

  var ua = navigator.userAgent || '';
  var android = /Android/i.test(ua);
  var titikSentuh = navigator.maxTouchPoints || navigator.msMaxTouchPoints || 0;
  var sentuh = titikSentuh > 0 || ('ontouchstart' in window);
  var lebarLayar = window.screen ? window.screen.width : 0;
  var tinggiLayar = window.screen ? window.screen.height : 0;
  var sisiPanjang = Math.max(lebarLayar, tinggiLayar);
  // Panel kelas: Android besar (≥1200 px CSS), atau layar sentuh apa pun yang sangat lebar (≥1600 px CSS).
  // iPad (paling lebar 1376 px) tidak ikut, jadi tata letak iPad yang sudah disetel tetap sama.
  var deteksi = sentuh && (android ? sisiPanjang >= 1200 : sisiPanjang >= 1600);
  var pref = baca(K_MODE) || 'auto';
  var aktif = pref === '1' || (pref === 'auto' && deteksi);
  var lebarTarget = parseInt(baca(K_LEBAR), 10) || LEBAR_BAWAAN;
  if (lebarTarget < 1024 || lebarTarget > 2560) lebarTarget = LEBAR_BAWAAN;

  var root = document.documentElement;
  if (aktif) root.className += (root.className ? ' ' : '') + 'papan';

  // 1. Skala tampilan lewat meta viewport (dihormati browser Android; diabaikan browser desktop).
  var skala = 1;
  if (aktif && android && lebarLayar > lebarTarget + 40) skala = lebarLayar / lebarTarget;
  if (aktif) {
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'viewport'; document.head.appendChild(meta); }
    var s = skala.toFixed(4);
    // Lebar tata letak harus disebut eksplisit; initial-scale saja hanya memperbesar halaman selebar layar.
    meta.setAttribute('content', 'width=' + (skala > 1 ? lebarTarget : 'device-width') + ', initial-scale=' + s + ', minimum-scale=' + s +
      ', maximum-scale=' + s + ', user-scalable=no, viewport-fit=cover');
  }

  window.PAPAN = { aktif: aktif, deteksi: deteksi, pref: pref, lebar: lebarTarget, skala: skala, android: android };

  // Gaya mode papan. Disisipkan di <head> agar berlaku sebelum halaman tergambar.
  var css =
    '.papan body { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }' +
    '.papan input, .papan textarea, .papan [contenteditable] { -webkit-user-select: text; user-select: text; }' +
    '.papan .keys { display: grid !important; grid-template-columns: repeat(10, minmax(0, 1fr)) !important; gap: 5px; }' +
    '.papan .keys .key { min-width: 0 !important; padding-left: 0; padding-right: 0; }' +
    '.papan .keys .key.pp-angka { background: #12232a; }' +
    '.papan .keys .key.pp-aksi { font-family: inherit; font-size: 15px; }' +
    '.papan .keys .key.pp-aksi[aria-pressed="true"] { border-color: #e8c040; color: #e8c040; }' +
    '.pp-setelan { position: relative; display: inline-block; }' +
    '.pp-panel { position: absolute; right: 0; bottom: calc(100% + 8px); z-index: 50; width: 300px; max-width: calc(100vw - 32px);' +
      ' background: #17292e; color: #f1e3c6; border: 3px solid #000; box-shadow: 0 0 0 3px #2f4c53, 6px 6px 0 3px rgba(0,0,0,.35); padding: 12px 14px; font-size: 14px; text-align: left; }' +
    '.pp-panel h4 { margin: 0 0 4px; font-size: 15px; }' +
    '.pp-panel p { margin: 0 0 10px; color: #a9bcb6; font-size: 13px; }' +
    '.pp-pilih { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }' +
    '.pp-pilih button { font: inherit; min-height: 44px; padding: 4px 12px; background: #1f363c; color: #f1e3c6; border: 2px solid #2f4c53; cursor: pointer; }' +
    '.pp-pilih button[aria-pressed="true"] { border-color: #e8c040; color: #e8c040; }' +
    '.pp-pilih button:disabled { opacity: .45; cursor: default; }';
  var st = document.createElement('style');
  st.id = 'papan-pintar-css';
  st.appendChild(document.createTextNode(css));
  (document.head || root).appendChild(st);

  // ---- Tombol berwaktu: reaksi saat jari menyentuh (berlaku di semua layar sentuh) ----
  var SEL_CEPAT = '#jumpBtn, [data-tekan-cepat]';
  var cepat = null, cepatT = 0;
  function terdekat(el, sel) {
    while (el && el.nodeType === 1) {
      if ((el.matches || el.webkitMatchesSelector || el.msMatchesSelector).call(el, sel)) return el;
      el = el.parentNode;
    }
    return null;
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' || e.isPrimary === false) return;
    var b = terdekat(e.target, SEL_CEPAT);
    if (!b || b.disabled) return;
    cepat = b; cepatT = Date.now();
    b.click();                       // klik sintetis langsung, tanpa menunggu jari diangkat
  }, true);
  document.addEventListener('click', function (e) {
    if (!cepat || !e.isTrusted) return;
    if (Date.now() - cepatT < 1500 && terdekat(e.target, SEL_CEPAT) === cepat) {
      e.stopImmediatePropagation(); e.preventDefault();   // klik asli setelah jari diangkat: abaikan
    }
    cepat = null;
  }, true);

  if (aktif) {
    // Menu tekan-tahan Android (salin/pilih) hanya mengganggu di luar kolom isian.
    document.addEventListener('contextmenu', function (e) {
      if (!terdekat(e.target, 'input, textarea, [contenteditable]')) e.preventDefault();
    }, true);
  }

  // ---- Papan rumus ----
  var SEL_RUMUS = '#fx, #fx0, [data-papan-rumus]';
  var kolomTerakhir = null, papanKetik = false;
  function semuaKolom() { return document.querySelectorAll(SEL_RUMUS); }
  function terlihat(el) { return el && !terdekat(el, '[hidden]') && el.offsetParent !== null; }
  function kolomAktif(keys) {
    if (terlihat(kolomTerakhir)) return kolomTerakhir;
    var wadah = keys.parentNode, el = wadah && wadah.querySelector(SEL_RUMUS);
    return terlihat(el) ? el : null;
  }
  function aturModeKetik(nyala) {
    papanKetik = nyala;
    var k = semuaKolom();
    for (var i = 0; i < k.length; i++) k[i].setAttribute('inputmode', nyala ? 'text' : 'none');
    var t = document.querySelectorAll('.pp-ketik');
    for (var j = 0; j < t.length; j++) t[j].setAttribute('aria-pressed', nyala ? 'true' : 'false');
  }
  function tombol(teks, kelas, attr) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'key ' + kelas; b.textContent = teks;
    for (var a in attr) if (Object.prototype.hasOwnProperty.call(attr, a)) b.setAttribute(a, attr[a]);
    return b;
  }
  function pasangPapanRumus() {
    var k = semuaKolom();
    if (!k.length) return;
    for (var i = 0; i < k.length; i++) {
      k[i].addEventListener('focus', function () { kolomTerakhir = this; });
    }
    aturModeKetik(false);
    var daftar = document.querySelectorAll('.keys');
    for (var d = 0; d < daftar.length; d++) {
      var keys = daftar[d];
      if (keys.getAttribute('data-pp')) continue;
      keys.setAttribute('data-pp', '1');
      // Baris 1: angka. Baris 2: simbol bawaan game + ⌫ + papan ketik.
      var pertama = keys.firstChild;
      var angka = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
      for (var n = 0; n < angka.length; n++) {
        keys.insertBefore(tombol(angka[n], 'pp-angka', { 'data-k': angka[n] }), pertama);
      }
      keys.appendChild(tombol('⌫', 'pp-aksi pp-hapus', { 'data-pp-aksi': 'hapus', 'aria-label': 'Hapus satu karakter' }));
      keys.appendChild(tombol('⌨', 'pp-aksi pp-ketik', { 'data-pp-aksi': 'ketik', 'aria-label': 'Papan ketik layar', 'aria-pressed': 'false', title: 'Papan ketik layar' }));
      // Fase tangkap: tombol aksi ditangani di sini dan tidak diteruskan ke penangan game.
      keys.addEventListener('click', function (e) {
        var b = terdekat(e.target, '[data-pp-aksi]');
        if (!b) return;
        e.stopPropagation();
        var el = kolomAktif(this);
        if (b.getAttribute('data-pp-aksi') === 'ketik') {
          aturModeKetik(!papanKetik);
          if (el) { el.blur(); el.focus(); }
          return;
        }
        if (!el) return;
        var s = el.selectionStart, en = el.selectionEnd, v = el.value;
        if (s === null || s === undefined) { s = en = v.length; }
        if (s === en && s > 0) s = s - 1;
        el.value = v.slice(0, s) + v.slice(en);
        try { el.setSelectionRange(s, s); } catch (err) { /* abaikan */ }
        el.focus();
        var ev;
        try { ev = new Event('input', { bubbles: true }); } catch (err) { ev = document.createEvent('Event'); ev.initEvent('input', true, true); }
        el.dispatchEvent(ev);
      }, true);
    }
  }

  // ---- Pengaturan di layar pilihan level ----
  function pasangSetelan() {
    var wadah = document.getElementById('papanSetelan');
    if (!wadah) return;
    var namaMode = { auto: 'Otomatis', '1': 'Aktif', '0': 'Mati' };
    wadah.className += ' pp-setelan';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'linkbtn'; btn.setAttribute('aria-expanded', 'false');
    btn.textContent = 'Papan pintar: ' + (aktif ? 'aktif' : 'mati') + (pref === 'auto' ? ' (otomatis)' : '');
    var panel = document.createElement('div');
    panel.className = 'pp-panel'; panel.hidden = true;
    var html = '<h4>Mode papan pintar</h4><p>Untuk layar sentuh kelas (misalnya Smartboard 75"): tampilan diperbesar, ' +
      'tombol angka di layar, dan tanpa zoom tak sengaja.</p><div class="pp-pilih" data-grup="mode">';
    ['auto', '1', '0'].forEach(function (m) {
      html += '<button type="button" data-v="' + m + '" aria-pressed="' + (pref === m) + '">' + namaMode[m] + '</button>';
    });
    html += '</div><h4>Ukuran tampilan</h4><p>Berlaku di panel Android. ' +
      (skala > 1 ? 'Sekarang ' + lebarTarget + ' px.' : 'Tidak dipakai di layar ini.') + '</p><div class="pp-pilih" data-grup="lebar">';
    LEBAR_PILIHAN.forEach(function (o) {
      html += '<button type="button" data-v="' + o.v + '" aria-pressed="' + (lebarTarget === o.v) + '"' +
        (aktif ? '' : ' disabled') + '>' + o.label + '</button>';
    });
    html += '</div>';
    panel.innerHTML = html;
    wadah.appendChild(btn); wadah.appendChild(panel);
    btn.addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      btn.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
    });
    panel.addEventListener('click', function (e) {
      var b = terdekat(e.target, '[data-v]');
      if (!b || b.disabled) return;
      var grup = terdekat(b, '[data-grup]').getAttribute('data-grup');
      if (grup === 'mode') tulis(K_MODE, b.getAttribute('data-v') === 'auto' ? null : b.getAttribute('data-v'));
      else tulis(K_LEBAR, b.getAttribute('data-v'));
      window.location.replace(window.location.pathname);   // muat ulang tanpa parameter
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !terdekat(e.target, '.pp-setelan')) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  function siap() {
    if (aktif) pasangPapanRumus();
    pasangSetelan();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', siap);
  else siap();
})();
