/* PERCAKAPAN sebelum dan sesudah pertarungan. Menimpa arena; tidak ada soal, waktu, atau damage selama percakapan.

   await Percakapan.putar(wadah, NASKAH.petarung.sebelum, {
     gaya: 'balon' | 'kotak' | 'dua' | 'film',
     lawan: 'petarung',                            // tokoh di sisi kanan
     titik: { pendekar: [x, y], petarung: [x, y], … },   // atas kepala, px CSS di dalam wadah; kosongkan nenek bila hanya suaranya
     layar: kanvas, kaki: y,                       // kamera mendekat ke kedua tokoh; kaki = garis tanah, px CSS (boleh kosong)
     gambar: 'potret/',                            // folder potret
   });                                             // true = selesai dibaca, false = dilewati

   Ketuk / Enter / Spasi: teks langsung penuh, lalu giliran berikutnya. Tombol "Lewati" atau Esc: langsung selesai. */
'use strict';
const Percakapan = (() => {
  const TOKOH = {
    pendekar: ['Pendekar', 'pendekar'], nenek: ['Nenek Parabela', 'nenek-tenang'],
    archer: ['Goblin Archer', 'goblin-archer'], petarung: ['Goblin Petarung', 'goblin-petarung'], shaman: ['Goblin Shaman', 'goblin-shaman'],
    direwolf: ['Dire Wolf', 'dire-wolf'], moonguard: ['Moon Guard', 'moon-guard'], raja: ['Werewolf King', 'werewolf-king'],
    hawk: ['Mountain Hawk', 'mountain-hawk'], griffin: ['Griffin', 'griffin'], wyvern: ['Mountain Wyvern', 'mountain-wyvern'], ren: ['Ren', 'ren'], renManusia: ['Ren', 'ren-manusia'],
  };
  const SEKUTU = ['pendekar', 'nenek'], GAYA = ['balon', 'kotak', 'dua', 'film'], HURUF_PER_DETIK = 55;
  const el = (tag, kelas, induk, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; if (induk) induk.append(e); return e; };

  function putar(wadah, baris, { gaya = 'kotak', lawan, titik = {}, layar, kaki, gambar = 'potret/' } = {}) {
    if (!GAYA.includes(gaya)) throw new Error('Gaya percakapan tidak dikenal: ' + gaya);
    const alamat = (siapa, wajah) => `${gambar}${siapa === 'nenek' && wajah ? 'nenek-' + wajah : TOKOH[siapa][1]}.png`;
    const cepat = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const [siapa, , wajah] of baris) new Image().src = alamat(siapa, wajah);
    return new Promise(selesai => {
      const lapis = el('div', 'pc-lapis pc-' + gaya, wadah), lewati = el('button', 'pc-lewati', lapis, 'Lewati'); lewati.type = 'button';
      lapis.setAttribute('role', 'dialog'); lapis.setAttribute('aria-label', 'Percakapan');
      const kiri = gaya === 'dua' ? el('img', 'pc-potret pc-ki', lapis) : null, kanan = gaya === 'dua' ? el('img', 'pc-potret pc-ka', lapis) : null;
      const isi = el('div', 'pc-isi', lapis), potret = gaya === 'dua' ? null : el('img', 'pc-potret', isi), kata = el('div', 'pc-kata', isi), nama = el('div', 'pc-nama', kata), teks = el('p', 'pc-teks', kata);
      if (gaya === 'kotak') isi.append(nama);
      el('span', 'pc-lanjut', isi); const ekor = gaya === 'balon' ? el('span', 'pc-ekor', isi) : null; teks.setAttribute('aria-live', 'polite');
      let i = -1, jam = 0, penuh = true;

      if (kiri) { kiri.alt = kanan.alt = ''; const b = baris.find(b => SEKUTU.includes(b[0])); if (b) kiri.src = alamat(b[0], b[2]); if (lawan) kanan.src = alamat(lawan); else kanan.hidden = true; }

      /* Kamera: kedua tokoh didekatkan sampai mengisi sekitar 60% lebar. Kaki diangkat ke atas kotak teks, dan celah di bawahnya tertutup kotak itu. */
      let kam = { z: 1, tx: 0, ty: 0 };
      function kamera() {
        const a = titik.pendekar, b = titik[lawan], W = lapis.clientWidth, H = lapis.clientHeight; if (!layar || !a || !b || kaki == null) return;
        const z = Math.max(1, Math.min(2, W * (H > W ? .66 : .6) / Math.max(1, Math.abs(a[0] - b[0])), H * .5 / Math.max(1, kaki - Math.min(a[1], b[1])))), tutup = ekor ? 0 : H - isi.offsetTop, jepit = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        const atas = Math.min(isi.offsetTop, H > W && !ekor ? Math.min(...[potret, kiri].filter(Boolean).map(e => e.offsetParent === isi ? isi.offsetTop + e.offsetTop : e.offsetTop)) : H), tx = jepit(W / 2 - z * (a[0] + b[0]) / 2, W - W * z, 0), ty = jepit((ekor ? H * (H > W ? .8 : .9) : atas - 14) - kaki * z, H - tutup - H * z, 0);
        kam = { z, tx, ty }; layar.style.transformOrigin = '0 0'; layar.style.transition = cepat ? '' : 'transform .35s'; layar.style.transform = `translate(${tx}px, ${ty}px) scale(${z})`;
      }
      /* Balon: di atas kepala pembicara. Bila tidak muat (tokoh tinggi di tebing), balon pindah ke sampingnya.
         Pembicara tanpa letak (suara Nenek lewat Origin Stone) memakai balon tanpa ekor di atas semua kepala. */
      function tempatkan(siapa) {
        if (!ekor) return; isi.style.width = ''; const W = lapis.clientWidth, H = lapis.clientHeight; let l = isi.offsetWidth, t = isi.offsetHeight; const sempit = kepala => kepala - 10 - t < 6 && titik.pendekar && W > H, atasSemua = Math.min(...Object.values(titik).map(q => q[1])) * kam.z + kam.ty, p = titik[siapa], suara = !p && sempit(atasSemua) ? titik.pendekar : null, kepala = suara ? suara[1] * kam.z + kam.ty : atasSemua, x = p || suara ? (p || suara)[0] * kam.z + kam.tx : W / 2, y = p ? p[1] * kam.z + kam.ty : Math.max(H * .3, kepala - 10), celah = ekor.offsetHeight + 4, batas = p || W < H ? lewati.offsetHeight + 14 : 6;
        const samping = p && y - celah - t < batas && W > H; if (samping) { isi.style.width = '16em'; l = isi.offsetWidth; t = isi.offsetHeight; }
        const kiriX = samping ? (x - l - 90 > 6 ? x - l - 90 : x + 130) : x - l / 2, kiriBalon = Math.max(6, Math.min(W - l - 6, kiriX)), bawah = samping ? Math.max(t + batas, y + t * .8) : Math.max(t + batas, y - celah);
        isi.style.left = kiriBalon + 'px'; isi.style.top = bawah + 'px'; ekor.hidden = !!samping || !p; ekor.style.left = Math.max(24, Math.min(l - 24, x - kiriBalon)) + 'px';
      }
      function tulis(n) { const s = baris[i][1]; teks.textContent = s.slice(0, n); if (n < s.length) el('i', '', teks, s.slice(n)); penuh = n >= s.length; lapis.classList.toggle('pc-ketik', !penuh); }   // sisa kalimat tetap memakan tempat, jadi kotak tidak bergeser
      function tampil() {
        const [siapa, s, wajah] = baris[i], musuh = !SEKUTU.includes(siapa); lapis.dataset.siapa = siapa; lapis.classList.toggle('pc-musuh', musuh); lapis.classList.toggle('pc-kanan', musuh);
        nama.textContent = TOKOH[siapa][0];
        if (potret) { potret.src = alamat(siapa, wajah); potret.alt = ''; }
        else { const p = musuh ? kanan : kiri; p.hidden = false; p.src = alamat(siapa, wajah); kiri.classList.toggle('pc-diam', musuh); kanan.classList.toggle('pc-diam', !musuh); }
        tulis(cepat ? s.length : 0); kamera(); tempatkan(siapa); clearInterval(jam);
        if (!cepat) { const t0 = performance.now(); jam = setInterval(() => { tulis(Math.min(s.length, Math.ceil((performance.now() - t0) / 1000 * HURUF_PER_DETIK))); if (penuh) clearInterval(jam); }, 30); }
      }
      function tutup(utuh) { clearInterval(jam); removeEventListener('keydown', tombol, true); removeEventListener('resize', ubah); lapis.remove(); if (layar) layar.style.transform = ''; selesai(utuh); }
      function maju() { if (!penuh) { clearInterval(jam); return tulis(baris[i][1].length); } if (++i >= baris.length) return tutup(true); tampil(); }
      const ubah = () => { kamera(); tempatkan(baris[i][0]); };
      function tombol(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutup(false); } else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement !== lewati) { e.preventDefault(); e.stopPropagation(); maju(); } }
      lapis.addEventListener('hapus', () => tutup(false));   // halaman pemanggil menghentikan percakapan
      lapis.onclick = maju; lewati.onclick = e => { e.stopPropagation(); tutup(false); };
      addEventListener('keydown', tombol, true); addEventListener('resize', ubah); maju();
    });
  }
  return { putar, TOKOH, GAYA };
})();
