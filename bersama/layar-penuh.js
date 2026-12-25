/* Layar penuh (Fullscreen API, dengan awalan webkit untuk Safari iPad dan browser Android lama).
 *
 * Dimuat di <head> setiap halaman. Diatur dari menu Pengaturan (bersama/setelan/daftar-setelan.js). Halaman yang belum
 * punya menu itu (Mini Games, Co-op) mendapat tombol ⛶ di sebelah tautan kembali (header .back).
 *
 * Browser selalu keluar dari layar penuh saat pindah halaman, dan hanya mengizinkannya lagi dari gerakan pengguna. Karena itu
 * pilihan disimpan (localStorage 'permainan.layarPenuh' = '1') dan dipasang lagi pada ketukan pertama di halaman berikutnya.
 * Keluar sendiri (menu, Esc, gestur kembali) menghapus pilihan itu.
 *
 * window.LayarPenuh: bisa, aktif(), masuk(ingat) → Promise<boolean>, keluar(). Peristiwa 'layarpenuh' di window = keadaan berubah.
 * Ditulis dengan JavaScript lama (ES5) seperti papan-pintar.js, supaya jalan di browser bawaan panel Android. */
(function () {
  'use strict';
  var KUNCI = 'permainan.layarPenuh', dok = document, root = dok.documentElement;
  var pergi = false, ingatBerikut = true;
  function baca() { try { return window.localStorage.getItem(KUNCI) === '1'; } catch (e) { return false; } }
  function simpan(v) { try { if (v) window.localStorage.setItem(KUNCI, '1'); else window.localStorage.removeItem(KUNCI); } catch (e) { /* mode privat */ } }
  function aktif() { return !!(dok.fullscreenElement || dok.webkitFullscreenElement); }

  var bisa = !!(dok.fullscreenEnabled || dok.webkitFullscreenEnabled) && !!(root.requestFullscreen || root.webkitRequestFullscreen);
  // Jangan memeriksa display-mode: fullscreen di sini: saat datang dari halaman layar penuh, nilainya masih benar sesaat.

  /* Browser lama tidak memberi Promise, jadi hasilnya dilihat dari keadaan layar. */
  function tunggu(r, mau) {
    var akhir = function () { return aktif() === mau; };
    if (r && r.then) return r.then(akhir, akhir);
    return new Promise(function (selesai) { setTimeout(function () { selesai(akhir()); }, 600); });
  }
  function masuk(ingat) {
    if (!bisa) return Promise.resolve(false);
    if (aktif()) return Promise.resolve(true);
    ingatBerikut = ingat !== false;
    try { return tunggu(root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen(), true); }
    catch (e) { return Promise.resolve(false); }
  }
  function keluar() {
    if (!aktif()) return Promise.resolve();
    try { return tunggu(dok.exitFullscreen ? dok.exitFullscreen() : dok.webkitExitFullscreen(), false).then(function () {}); }
    catch (e) { return Promise.resolve(); }
  }

  function berubah() {
    if (!aktif() && pergi) return;      // keluar karena pindah halaman: pilihan tetap diingat
    if (!aktif()) simpan(false); else if (ingatBerikut) simpan(true);
    perbaruiTombol();
    var ev; try { ev = new Event('layarpenuh'); } catch (e) { ev = dok.createEvent('Event'); ev.initEvent('layarpenuh', false, false); }
    window.dispatchEvent(ev);
  }

  /* ---- Dipasang lagi pada ketukan pertama. Bila ditolak, dicoba lagi paling banyak dua kali. ---- */
  var sisa = 0, SEBAB = ['pointerdown', 'pointerup', 'keydown'];
  function lepas() { for (var i = 0; i < SEBAB.length; i++) dok.removeEventListener(SEBAB[i], coba, true); }
  function coba(e) {
    if (aktif() || sisa <= 0) { lepas(); return; }
    // Peristiwa yang memberi izin: pointerdown dari tetikus, pointerup dari jari atau pena, tombol keyboard.
    if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return;
    if (e.type === 'pointerup' && e.pointerType === 'mouse') return;
    if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Esc')) return;
    if (e.target.closest && e.target.closest('.pp-penuh')) { lepas(); return; }   // tombolnya sendiri yang menangani
    if (e.target.closest && e.target.closest('a[href]')) return;                   // halaman segera berganti
    sisa--; masuk();
  }
  function pasangLagi() {
    lepas(); if (!bisa || !baca() || aktif()) return;
    sisa = 3; for (var i = 0; i < SEBAB.length; i++) dok.addEventListener(SEBAB[i], coba, true);
  }

  /* ---- Tombol untuk halaman tanpa menu Pengaturan ---- */
  function perbaruiTombol() {
    var b = dok.querySelector('.pp-penuh'); if (!b) return;
    var on = aktif();
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'Keluar dari layar penuh' : 'Layar penuh');
    b.title = on ? 'Keluar dari layar penuh' : 'Layar penuh (sembunyikan bilah browser)';
    b.querySelector('.pp-ikon').textContent = on ? '✕' : '⛶';
    b.querySelector('.pp-teks').textContent = on ? 'Keluar layar penuh' : 'Layar penuh';
  }
  function pasangTombol() {
    var back = dok.querySelector('header .back');
    if (!bisa || !back || dok.querySelector('[data-setelan]')) return;
    var st = dok.createElement('style');
    st.appendChild(dok.createTextNode(
      '.pp-penuh { font: inherit; cursor: pointer; gap: 6px; white-space: nowrap; }' +
      '.pp-penuh .pp-ikon { font-size: 1.15em; line-height: 1; }' +
      '.pp-penuh[aria-pressed="true"] { border-color: #e8c040; color: #e8c040; }' +
      '.papan .pp-penuh { min-height: 56px !important; padding-left: 16px !important; padding-right: 16px !important; font-size: 18px !important; }' +
      '@media (max-width: 640px) { .pp-penuh .pp-teks { display: none; } .pp-penuh { padding-left: 12px !important; padding-right: 12px !important; } }'));
    dok.head.insertBefore(st, dok.head.querySelector('style, link[rel="stylesheet"]'));
    var b = dok.createElement('button');
    b.type = 'button'; b.className = 'back pp-penuh';
    b.innerHTML = '<span class="pp-ikon" aria-hidden="true"></span><span class="pp-teks"></span>';
    back.parentNode.insertBefore(b, back.nextSibling);
    b.addEventListener('click', function () { if (aktif()) keluar(); else masuk(); });
    perbaruiTombol();
  }

  window.LayarPenuh = { bisa: bisa, aktif: aktif, masuk: masuk, keluar: keluar };
  if (!bisa) return;
  dok.addEventListener('fullscreenchange', berubah);
  dok.addEventListener('webkitfullscreenchange', berubah);
  window.addEventListener('pagehide', function () { pergi = true; });
  window.addEventListener('pageshow', function (e) { pergi = false; if (e.persisted) pasangLagi(); });
  pasangLagi();
  if (dok.readyState === 'loading') dok.addEventListener('DOMContentLoaded', pasangTombol); else pasangTombol();
})();
