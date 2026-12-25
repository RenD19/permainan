/* PERCAKAPAN sebelum dan sesudah pertarungan. Menimpa arena; tidak ada soal, waktu, atau damage selama percakapan.

   await Percakapan.putar(wadah, NASKAH.petarung.sebelum, {
     gaya: 'balon' | 'kotak' | 'dua' | 'film',
     lawan: 'petarung',                            // tokoh di sisi kanan
     titik: { pendekar: [x, y], petarung: [x, y], … },   // atas kepala, px CSS di dalam wadah; kosongkan nenek bila hanya suaranya
     layar: kanvas, kaki: y,                       // kamera mendekat ke kedua tokoh; kaki = garis tanah, px CSS (boleh kosong)
     gambar: 'potret/',                            // folder potret
     adegan: 'petarung.sebelum',                   // adegan cerita di balik kotak (bersama/adegan/adegan.js), boleh kosong
     dari: 0,                                      // nomor giliran pertama di baris, bila baris hanya sebagian percakapan
   });                                             // true = selesai dibaca, false = dilewati

   await Percakapan.adegan('petarung', 'sebelum', {    // dipakai di level: gaya kotak, layar penuh, sekali saja
     arena, layar: kanvas,
     letak: () => ({ titik: { pendekar: [x, y], lawan: [x, y] }, kaki: y }),   // dihitung ulang tiap ukuran layar berubah
   });                                             // true = baru saja tampil, false = tidak tampil (sudah pernah, atau ?uji=1)
   ?percakapan=1 menampilkannya juga di ?uji=1, ?percakapan=0 mematikannya.
   Bahasa: localStorage permainan.bahasa, 'id' (bawaan) atau 'en'.

   Ketuk / Enter / Spasi: teks langsung penuh, lalu giliran berikutnya. Tombol "Lewati" atau Esc: langsung selesai. */
'use strict';
const Percakapan = (() => {
  const TOKOH = {
    pendekar: ['Pendekar', 'pendekar'], nenek: ['Nenek Parabela', 'nenek-tenang'],
    archer: ['Goblin Archer', 'goblin-archer'], petarung: ['Goblin Petarung', 'goblin-petarung'], shaman: ['Goblin Shaman', 'goblin-shaman'],
    direwolf: ['Dire Wolf', 'dire-wolf'], moonguard: ['Moon Guard', 'moon-guard'], raja: ['Werewolf King', 'werewolf-king'],
    hawk: ['Mountain Hawk', 'mountain-hawk'], griffin: ['Griffin', 'griffin'], wyvern: ['Mountain Wyvern', 'mountain-wyvern'], ren: ['Ren', 'ren'], renManusia: ['Ren', 'ren-manusia'],
  };
  const NAMA_EN = { pendekar: 'Swordsman', nenek: 'Grandma Parabela', petarung: 'Goblin Fighter' };   // tokoh lain memakai nama yang sama di kedua bahasa
  const SUMBER = document.currentScript ? new URL('.', document.currentScript.src).href : '', KUNCI = 'permainan.duel.percakapan';
  const SEKUTU = ['pendekar', 'nenek'], GAYA = ['balon', 'kotak', 'dua', 'film'], HURUF_PER_DETIK = 55;
  const el = (tag, kelas, induk, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; if (induk) induk.append(e); return e; };

  function inggris() { try { return (window.Bahasa ? Bahasa.kode : localStorage.getItem('permainan.bahasa')) === 'en'; } catch { return false; } }
  const namaTokoh = siapa => inggris() && NAMA_EN[siapa] || TOKOH[siapa][0];
  /* Baris naskah dalam bahasa yang dipilih. Siapa dan wajah selalu dari naskah.js, jadi keduanya tidak bisa berbeda. */
  const naskah = (id, saat) => NASKAH[id][saat].map(([siapa, teks, wajah], i) => [siapa, inggris() ? NASKAH_EN[id][saat][i] : teks, wajah]);

  /* Tanda di naskah: *yang dicari* dan _variabel_ (boleh di dalam yang dicari). Hasil: [teks, dicari, variabel]. */
  const urai = s => s.split('*').flatMap((bagian, j) => bagian.split('_').map((t, k) => [t, j % 2 === 1, k % 2 === 1])).filter(p => p[0]);

  function putar(wadah, baris, { gaya = 'kotak', lawan, titik = {}, layar, kaki, letak, adegan, dari = 0, gambar = SUMBER + 'potret/' } = {}) {
    if (letak) ({ titik, kaki } = letak());
    if (!GAYA.includes(gaya)) throw new Error('Gaya percakapan tidak dikenal: ' + gaya);
    const alamat = (siapa, wajah) => `${gambar}${siapa === 'nenek' && wajah ? 'nenek-' + wajah : TOKOH[siapa][1]}.png`;
    const cepat = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const [siapa, , wajah] of baris) new Image().src = alamat(siapa, wajah);
    return new Promise(selesai => {
      const lapis = el('div', 'pc-lapis pc-' + gaya, wadah), lewati = el('button', 'pc-lewati', lapis, inggris() ? 'Skip' : 'Lewati'); lewati.type = 'button';
      lapis.translate = false; lapis.lang = inggris() ? 'en' : 'id';   // sudah dalam bahasa yang dipilih: modul bahasa dan peramban tidak menerjemahkannya lagi
      lapis.setAttribute('role', 'dialog'); lapis.setAttribute('aria-label', inggris() ? 'Conversation' : 'Percakapan');
      const kiri = gaya === 'dua' ? el('img', 'pc-potret pc-ki', lapis) : null, kanan = gaya === 'dua' ? el('img', 'pc-potret pc-ka', lapis) : null;
      const isi = el('div', 'pc-isi', lapis), potret = gaya === 'dua' ? null : el('img', 'pc-potret', isi), kata = el('div', 'pc-kata', isi), nama = el('div', 'pc-nama', kata), teks = el('p', 'pc-teks', kata);
      if (gaya === 'kotak') isi.append(nama);
      el('span', 'pc-lanjut', isi); const ekor = gaya === 'balon' ? el('span', 'pc-ekor', isi) : null; teks.setAttribute('aria-live', 'polite');
      let i = -1, jam = 0, penuh = true, potongan = [], panjang = 0;

      if (kiri) { kiri.alt = kanan.alt = ''; const b = baris.find(b => SEKUTU.includes(b[0])); if (b) kiri.src = alamat(b[0], b[2]); if (lawan) kanan.src = alamat(lawan); else kanan.hidden = true; }

      /* Adegan cerita (bersama/adegan/): gambar di balik kotak untuk giliran tertentu. Tanahnya tepat di atas kotak dan potret. */
      const cerita = adegan && gaya === 'kotak' && typeof AdeganCerita !== 'undefined' && AdeganCerita.aktif() ? AdeganCerita.buat(lapis, adegan, { tenang: cepat, alas: () => isi.offsetTop + (lapis.clientHeight > lapis.clientWidth ? Math.min(0, potret.offsetTop) : 0) - 4 }) : null;

      /* Kamera: kedua tokoh didekatkan sampai mengisi sekitar 60% lebar. Kaki diangkat ke atas kotak teks, dan celah di bawahnya tertutup kotak itu. */
      let kam = { z: 1, tx: 0, ty: 0 };
      function kamera() {
        const a = titik.pendekar, b = titik[lawan], W = lapis.clientWidth, H = lapis.clientHeight; if (!layar || !a || !b || kaki == null) return;
        const z = Math.max(1, Math.min(2, W * (H > W ? .66 : .6) / Math.max(1, Math.abs(a[0] - b[0])), H * .5 / Math.max(1, kaki - Math.min(a[1], b[1])))), tutup = ekor ? 0 : H - isi.offsetTop, jepit = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        const atas = Math.min(isi.offsetTop, H > W && !ekor ? Math.min(...[potret, kiri].filter(Boolean).map(e => e.offsetParent === isi ? isi.offsetTop + e.offsetTop : e.offsetTop)) : H), tx = jepit(W / 2 - z * (a[0] + b[0]) / 2, W - W * z, 0), alas = (ekor ? H * (H > W ? .8 : .9) : atas - 14) - kaki * z, ty = jepit(Math.max(alas, Math.min(alas + 24, 8 - Math.min(a[1], b[1]) * z)), H - tutup - H * z, 0);   // kepala yang terpotong diutamakan, paling banyak 24 px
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
      function tulis(n) {
        teks.textContent = ''; let mulai = 0;
        for (const [s, cari, variabel] of potongan) { const k = Math.max(0, n - mulai), kelas = [cari && 'pc-cari', variabel && 'pc-var'].filter(Boolean).join(' '), induk = kelas ? el('span', kelas, teks) : teks; induk.append(s.slice(0, k)); if (k < s.length) el('i', '', induk, s.slice(k)); mulai += s.length; }
        penuh = n >= panjang; lapis.classList.toggle('pc-ketik', !penuh);
      }   // sisa kalimat tetap memakan tempat, jadi kotak tidak bergeser
      function tampil() {
        const [siapa, s, wajah] = baris[i], musuh = !SEKUTU.includes(siapa); lapis.dataset.siapa = siapa; lapis.classList.toggle('pc-musuh', musuh); lapis.classList.toggle('pc-kanan', musuh);
        nama.textContent = namaTokoh(siapa); potongan = urai(s); panjang = potongan.reduce((j, p) => j + p[0].length, 0);
        if (potret) { potret.src = alamat(siapa, wajah); potret.alt = ''; }
        else { const p = musuh ? kanan : kiri; p.hidden = false; p.src = alamat(siapa, wajah); kiri.classList.toggle('pc-diam', musuh); kanan.classList.toggle('pc-diam', !musuh); }
        tulis(cepat ? panjang : 0); kamera(); tempatkan(siapa); if (cerita) cerita.tampil(i + dari); clearInterval(jam);
        if (!cepat) { const t0 = performance.now(); jam = setInterval(() => { tulis(Math.min(panjang, Math.ceil((performance.now() - t0) / 1000 * HURUF_PER_DETIK))); if (penuh) clearInterval(jam); }, 30); }
      }
      function tutup(utuh) { clearInterval(jam); if (cerita) cerita.tutup(); removeEventListener('keydown', tombol, true); removeEventListener('resize', ubah); removeEventListener('resize', lurus, true); lapis.remove(); lurus(); selesai(utuh); }
      function maju() { if (!penuh) { clearInterval(jam); return tulis(panjang); } if (++i >= baris.length) return tutup(true); tampil(); }
      const lurus = () => { if (layar) layar.style.transition = layar.style.transform = ''; };   // game mengukur kanvasnya dari kotak yang tampak, jadi pembesaran dilepas dulu
      const ubah = () => { if (letak) ({ titik, kaki } = letak()); kamera(); tempatkan(baris[i][0]); if (cerita) cerita.ukur(); };
      function tombol(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutup(false); } else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement !== lewati) { e.preventDefault(); e.stopPropagation(); maju(); } }
      lapis.addEventListener('hapus', () => tutup(false));   // halaman pemanggil menghentikan percakapan
      lapis.onclick = maju; lewati.onclick = e => { e.stopPropagation(); tutup(false); };
      addEventListener('keydown', tombol, true); addEventListener('resize', lurus, true); addEventListener('resize', ubah); maju();
    });
  }

  const SUDAH = new Set(), Q = new URLSearchParams(location.search);   // SUDAH: juga berlaku saat kemajuan tidak ditulis (mode pratinjau)
  const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } };
  const tulis = isi => { try { localStorage.setItem(KUNCI, JSON.stringify(isi)); } catch { /* penyimpanan dimatikan */ } };
  const pratinjau = () => typeof Kemajuan !== 'undefined' && Kemajuan.pratinjau;
  function boleh(id, saat) {
    const kunci = `${id}.${saat}`, minta = Q.get('percakapan'); if (minta === '0' || Q.has('uji') && minta !== '1') return false;
    return !SUDAH.has(kunci) && (pratinjau() || !baca()[kunci]);
  }
  async function adegan(id, saat, { arena, layar, letak } = {}) {
    if (!boleh(id, saat)) return false; const kunci = `${id}.${saat}`;
    const segar = () => dispatchEvent(new Event('resize'));   // game mengukur ulang kanvasnya
    arena.classList.add('pc-penuh'); segar();
    try { await putar(arena, naskah(id, saat), { lawan: 'lawan', layar, letak, adegan: kunci }); } finally { arena.classList.remove('pc-penuh'); segar(); }
    tandai(id, saat); return true;
  }
  function tandai(id, saat) { const kunci = `${id}.${saat}`; SUDAH.add(kunci); if (!pratinjau()) tulis({ ...baca(), [kunci]: 1 }); }   // juga dipakai adegan penghubung: 'jalan.<nama>'
  /* Cerita satu level diulang dari awal: percakapannya boleh tampil lagi. */
  function lupakan(level) { const isi = baca(); for (const id in NASKAH) if (NASKAH[id].level === level) for (const saat of ['sebelum', 'sesudah']) { delete isi[`${id}.${saat}`]; SUDAH.delete(`${id}.${saat}`); }
    if (typeof PENGHUBUNG !== 'undefined') for (const n in PENGHUBUNG) if (PENGHUBUNG[n].level === level) { delete isi['jalan.' + n]; SUDAH.delete('jalan.' + n); } tulis(isi); }
  return { putar, adegan, boleh, tandai, naskah, lupakan, inggris, TOKOH, GAYA };
})();
