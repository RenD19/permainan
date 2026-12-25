/* ===== Menu Pengaturan (modular) =====
   Isi menu ada di daftar-setelan.js. Berkas ini hanya tahu cara menampilkan dan menyimpannya, jadi menambah atau
   menghapus pengaturan cukup dengan menambah atau menghapus satu blok Setelan.tambah({...}) di sana. Rincian: README.md.
   - Tombol pembuka: elemen apa pun dengan atribut data-setelan.
   - Setelan.nilai('layout') membaca pilihan; peristiwa 'setelan' di window memberi tahu perubahan: e.detail = { id, nilai }.
   - Setelan.terbuka = true selama menu terbuka. Permainan menghentikan jamnya, dan soal ditutup (html.setelan-buka). */
(function () {
  'use strict';
  const DAFTAR = [], SEGAR = [], AKAR = document.documentElement, awalan = 'permainan.setelan.', ingatan = {};
  const baca = k => { try { return localStorage.getItem(awalan + k); } catch (e) { return ingatan[k] ?? null; } };
  const tulis = (k, v) => { ingatan[k] = v; try { localStorage.setItem(awalan + k, v); } catch (e) { /* penyimpanan ditolak: berlaku sampai halaman ditutup */ } };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const ada = s => !s.tampil || s.tampil(), cari = id => DAFTAR.find(s => s.id === id), sah = (s, v) => s.pilihan.some(p => p.nilai === v);
  let lapis = null, badan = null, asal = null;

  const nilai = id => { const s = cari(id); if (!s || !s.pilihan) return null; const v = s.baca ? s.baca() : baca(id); return sah(s, v) ? v : s.awal; };
  function atur(id, v) {
    const s = cari(id); if (!s || !sah(s, v) || v === nilai(id)) return;
    const hasil = s.tulis ? s.tulis(v) : tulis(id, v);
    if (s.terapkan) s.terapkan(v);
    dispatchEvent(new CustomEvent('setelan', { detail: { id, nilai: v } })); return hasil;
  }

  /* ---------- Satu pengaturan → satu bagian menu ---------- */
  function bagian(s) {
    const b = el('section', 'st-bagian'); b.dataset.id = s.id; b.append(el('h3', null, s.nama));
    if (s.ket) b.append(el('p', 'st-ket', s.ket));
    if (s.elemen) { b.append(document.querySelector(s.elemen)); return b; }
    const kotak = el('div', 'st-pilihan'), umpan = el('p', 'st-ket st-umpan'); kotak.setAttribute('role', 'radiogroup'); kotak.setAttribute('aria-label', s.nama); umpan.setAttribute('aria-live', 'polite');
    let yakin = null;
    const segar = () => { for (const t of kotak.children) t.setAttribute('aria-checked', t.dataset.nilai === nilai(s.id)); };
    for (const p of s.pilihan) {
      const t = el('button'); t.type = 'button'; t.dataset.nilai = p.nilai; t.setAttribute('role', 'radio');
      if (s.tanpaTerjemah) t.setAttribute('translate', 'no');
      if (p.gambar) t.insertAdjacentHTML('beforeend', p.gambar);
      t.append(el('b', null, p.nama)); if (p.ket) t.append(el('small', null, p.ket));
      t.onclick = () => {
        const tanya = p.nilai !== nilai(s.id) && s.yakinkan && s.yakinkan();
        if (tanya && yakin !== p.nilai) { yakin = p.nilai; umpan.textContent = tanya; return; }
        yakin = null; umpan.textContent = ''; const hasil = atur(s.id, p.nilai); segar();
        if (hasil && hasil.then) hasil.then(pesan => { umpan.textContent = pesan || ''; segar(); });   // pilihan yang masih bisa ditolak browser
      };
      kotak.append(t);
    }
    segar(); SEGAR.push(segar); b.append(kotak, umpan); return b;
  }

  /* ---------- Jendela ---------- */
  function bangun() {
    lapis = el('div', 'st-lapis'); lapis.hidden = true; lapis.setAttribute('role', 'dialog'); lapis.setAttribute('aria-modal', 'true'); lapis.setAttribute('aria-labelledby', 'stJudul');
    const k = el('div', 'st-kotak'), kepala = el('header', 'st-kepala'), h = el('h2', null, 'Pengaturan'), x = el('button', 'st-tutup', 'Tutup');
    h.id = 'stJudul'; x.type = 'button'; x.onclick = tutup; badan = el('div', 'st-isi'); kepala.append(h, x); k.append(kepala, badan); lapis.append(k); document.body.append(lapis);
    for (const s of DAFTAR) if (ada(s)) badan.append(bagian(s));
    lapis.addEventListener('click', e => { if (e.target === lapis) tutup(); });
  }
  function buka() {
    if (!lapis) bangun(); if (!lapis.hidden) return;
    asal = document.activeElement; lapis.hidden = false; Setelan.terbuka = true; AKAR.classList.add('setelan-buka'); lapis.querySelector('.st-tutup').focus({ preventScroll: true });
  }
  function tutup() {
    if (!lapis || lapis.hidden) return;
    lapis.hidden = true; Setelan.terbuka = false; AKAR.classList.remove('setelan-buka'); lapis.querySelectorAll('.st-umpan').forEach(u => { u.textContent = ''; }); if (asal && asal.isConnected) asal.focus({ preventScroll: true });
  }
  /* Dipasang di window lebih dulu daripada kode permainan: selama menu terbuka, tombol angka tidak menjawab soal di belakangnya. */
  addEventListener('keydown', e => {
    if (!Setelan.terbuka) return; e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); tutup(); }
    if (e.key === 'Tab') {
      const f = [...lapis.querySelectorAll('button:not([disabled]), a[href]')].filter(b => b.offsetParent), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
    }
  }, true);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-setelan]')) buka(); });

  window.Setelan = { tambah(s) { DAFTAR.push(s); if (s.terapkan) s.terapkan(nilai(s.id)); }, nilai, atur, segarkan() { SEGAR.forEach(f => f()); }, buka, tutup, terbuka: false };
})();
