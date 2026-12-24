/* CUT-IN SKILL BESAR BOSS, dipakai Level 1–4. Diputar sekali per pemuatan halaman, tepat sebelum aturan pertarungan berganti.
   Tidak ada soal yang berjalan selama cut-in, jadi waktu hitung cepat tidak berkurang. Ketuk layar, Enter, atau Spasi = lewati.

   const cutIn = CutIn.buat('goblin-shaman', { cv, g, jam: () => G.t, tunggu });   // jam dan tunggu milik pertarungan
   cutIn.gambar();        // paling akhir di gambar(); tidak melakukan apa-apa bila tidak sedang diputar
   await cutIn.putar();   // selesai saat arena terlihat lagi; langsung kembali bila sudah pernah diputar

   Ren berbeda: tiga potret (siap, menelan, gerhana). Sumbu x dan y berpotongan di Origin Stone dan ikut masuk ke mulutnya.

   Potret, cakar, dan efek menghadap kanan di berkas PNG; di layar dicerminkan supaya boss menghadap pendekar. */
'use strict';
const CutIn = (() => {
  const ALAMAT = document.currentScript.src.replace(/[^/]*$/, '');
  const WAKTU = { masuk: 60, ubah: 560, nama: 620, keluar: 1220, selesai: 1400 }, ABAIKAN_KETUK = 250, TUNGGU_GAMBAR = 800;   // ms; ketukan pertama diabaikan supaya jawaban terakhir tidak ikut melewati
  const FONT = '"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif';
  /* pita: lembah = a > 0, akar = dua akar di lantai, puncak = titik tertinggi. warna: [tua, muda, garis].
     depan, kilat, sabetan = letak dalam pecahan lebar arena dan tinggi bidang potret; masuk = arah datangnya bagian depan. */
  const BOSS = {
    'goblin-shaman': { nama: 'Soul Dive', pita: 'lembah', warna: ['#3a165c', '#7836b0', '#d696ff'], depan: [0, 0.42], masuk: [0.9, 0.1], kilat: [0.045, 0.6], sabetan: [0.3, 0.2] },
    'werewolf-king': { nama: 'Crimson Frenzy', pita: 'akar', warna: ['#5c0a16', '#96161e', '#ff9646'], depan: [0, 0.3], masuk: [0.9, 0], kilat: [0.33, 0.36], sabetan: [0.2, 0.17] },
    'mountain-wyvern': { nama: 'Crumble', pita: 'puncak', warna: ['#3a3e22', '#805c22', '#ffc850'], pijakan: '../../duel-gunung/sprite/', kilat: [0.17, 0.46], sabetan: [0, 0.44] },
    'ren': { nama: 'Origin Eclipse', gambar: ['siap', 'telan', 'aktif', 'batu', 'kilat', 'cincin'], warna: ['#0e1f4a', '#2c82d6', '#96f0ff'], waktu: { telan: 400, ubah: 760, nama: 820, keluar: 1500, selesai: 1700 }, batu: [0.17, 0.6], mulut: [31, 66], pusat: [62, 56] },   // mulut dan pusat gerhana = piksel potret dari sudut kiri atas setelah dicerminkan
  };
  const halus = t => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;
  const muat = src => { const i = new Image(); i.src = src; return i; };

  /* Gambar tampil sebesar z piksel layar per piksel asli, sudut kiri atas di (x, y). */
  function taruh(g, im, x, y, z, { alfa = 1, cermin = true } = {}) {
    if (alfa <= 0) return; const w = Math.round((im.naturalWidth || im.width) * z), h = Math.round((im.naturalHeight || im.height) * z);
    g.save(); g.globalAlpha *= Math.min(1, alfa); g.translate(Math.round(x) + (cermin ? w : 0), Math.round(y)); if (cermin) g.scale(-1, 1); g.drawImage(im, 0, 0, w, h); g.restore();
  }
  /* Pijakan dibelah tiga lewat garis patah, baris demi baris supaya tepinya tetap piksel. */
  function belah(im) {
    const w = im.naturalWidth, h = im.naturalHeight, gigi = y => { const u = y / h * 5, i = Math.floor(u), s = i % 2 ? 1 : -1; return s * 3 * (1 - 2 * (u - i)); };
    return [0, 1, 2].map(n => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d');
      for (let y = 0; y < h; y++) { const a = Math.round(w * 0.36 + gigi(y)), b = Math.round(w * 0.66 - gigi(y)), [x0, x1] = [[0, a], [a, b], [b, w]][n]; k.drawImage(im, x0, y, x1 - x0, 1, x0, y, x1 - x0, 1); }
      return c;
    });
  }

  function buat(boss, { cv, g, jam, tunggu }) {
    const B = BOSS[boss], WK = { ...WAKTU, ...B.waktu }, A = {}, P = [], tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const k of B.gambar || ['siap', 'aktif', 'efek-1', 'efek-2', 'efek-3', ...(B.depan ? ['depan'] : [])]) A[k] = muat(`${ALAMAT}${boss}-${k}.png`);
    if (B.pijakan) for (const n of ['platform-M-a', 'pecahan-1', 'pecahan-2', 'pecahan-3', 'pecahan-4']) P.push(muat(`${ALAMAT}${B.pijakan}${n}.png`));
    let mulai = null, sudah = false, pecah = null;
    const umur = () => jam() - mulai, siap = () => [...Object.values(A), ...P].every(i => i.complete && i.naturalWidth);

    function lewati() { const ms = umur(); if (ms > ABAIKAN_KETUK && ms < WK.keluar) mulai = jam() - WK.keluar; }
    const ketuk = e => { if (!e.target.closest('a, button')) lewati(); }, tombol = e => { if (!e.repeat && ['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); lewati(); } };
    async function putar() {
      if (sudah) return; sudah = true;
      for (const t0 = jam(); !siap(); await tunggu(50)) if (jam() - t0 > TUNGGU_GAMBAR) return;   // jaringan lambat atau berkas hilang: pertarungan jalan terus tanpa cut-in
      mulai = jam();
      document.addEventListener('pointerdown', ketuk); document.addEventListener('keydown', tombol);
      try { while (umur() < WK.selesai) await tunggu(16); } finally { mulai = null; document.removeEventListener('pointerdown', ketuk); document.removeEventListener('keydown', tombol); }
    }

    function pita(W, H, buka, ms) {
      const [tua, muda, garis] = B.warna, tebal = Math.max(2, Math.round(H / 110)), alur = f => { for (let i = 0; i <= 80; i++) f(W * i / 80, i); };
      g.lineJoin = 'round'; g.lineWidth = tebal;
      if (B.pita === 'akar') {
        [[0.96, tua], [0.68, null], [0.4, muda]].forEach(([q, w], i) => {
          q = Math.max(0.02, q * buka + (i && !tenang ? 0.02 * Math.sin(ms / 90 + i) : 0)); g.beginPath();
          for (let k = 0; k <= 80; k++) { const u = k / 40 - 1; g.lineTo(W / 2 + W * 0.5 * q * u, H * 0.95 - H * 0.9 * q * (1 - u * u)); }
          g.globalAlpha = 0.93; for (const [isi, a] of w ? [[w, 0.93]] : [[tua, 0.93], [muda, 0.5]]) { g.globalAlpha = a; g.fillStyle = isi; g.fill(); } g.globalAlpha = 1; g.strokeStyle = garis; g.stroke();
        });
        return;
      }
      const cx = W * 0.6, T = H * 0.56, f = B.pita === 'lembah' ? x => H * 0.36 - 1.7 * H * ((x - cx) / W) ** 2 : x => H * 0.1 + 1.5 * H * ((x - cx) / W) ** 2, a = T / 2 * (1 - buka), z = T / 2 * (1 + buka);
      g.beginPath(); alur(x => g.lineTo(x, f(x) + a)); for (let i = 80; i >= 0; i--) g.lineTo(W * i / 80, f(W * i / 80) + z); g.closePath(); g.globalAlpha = 0.93; g.fillStyle = tua; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = muda;
      for (let i = 0; i < 5; i++) {   // garis laju mengikuti lengkung
        const y = a + (z - a) * (i + 0.7) / 5.4, x0 = W * (1.25 - (((tenang ? 0 : ms) / 420 + i * 0.37) % 1) * 1.6); g.lineWidth = tebal * (1 + i % 2); g.beginPath(); for (let k = 0; k <= 16; k++) { const x = x0 + W * 0.4 * k / 16; g.lineTo(x, f(x) + y); } g.stroke();
      }
      g.lineWidth = tebal; g.strokeStyle = garis; for (const y of [a, z]) { g.beginPath(); alur(x => g.lineTo(x, f(x) + y)); g.stroke(); }
    }
    function runtuh(W, H, ms, z, y0) {   // pijakan level ini retak karena raungan, pecah tiga, lalu jatuh
      const im = P[0], w = im.naturalWidth * z, x = -(1 - halus((ms - 40) / 240)) * W * 0.5, y = y0 + Math.sin(ms / 160) * z, t = ms - WK.ubah - 90;
      if (t < 0) return taruh(g, im, x + (ms > WK.ubah && !tenang ? z * (Math.floor(ms / 40) % 2 ? 1 : -1) : 0), y, z, { cermin: false });
      pecah ||= belah(im);
      [[-0.1, -0.1, 60], [0, -0.22, 0], [0.07, -0.04, 110]].forEach(([vx, vy, t0], i) => { const u = Math.max(0, t - t0), celah = Math.sign(vx) * z * Math.min(u, 160) * 0.02; taruh(g, pecah[i], x + W * vx * u / 500 + celah, y + H * (vy * u / 500 + 3.8 * (Math.max(0, u - 60) / 1000) ** 2), z, { cermin: false }); });
      [[0.2, -0.25, -0.5], [0.45, 0.1, -0.75], [0.75, 0.3, -0.45], [0.35, -0.1, -0.95], [0.6, 0.2, -1], [0.1, -0.35, -0.8]].forEach(([px, vx, vy], i) => { const u = t / 1000; taruh(g, P[1 + i % 4], x + w * px + W * vx * u, y + im.naturalHeight * z * 0.3 + H * (vy * u + 2.2 * u * u), z, { cermin: false }); });
    }

    function kilat(W, H, t) { if (t >= 0 && t < 120 && !tenang) { g.fillStyle = `rgba(255,255,255,${0.16 * (1 - t / 120)})`; g.fillRect(0, 0, W, H); } }   // satu kilat lembut
    function judul(W, H, ms, kel) {
      g.font = `700 ${Math.round(Math.min(H * 0.115, W * 0.085))}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(6, H / 45); g.strokeStyle = '#18080e'; g.fillStyle = '#ffe878';
      const x = W * 0.04 - W * 0.8 * (1 - halus((ms - WK.nama) / 140)) - W * kel; g.strokeText(B.nama, x, H * 0.94); g.fillText(B.nama, x, H * 0.94);
    }
    /* Origin Eclipse: sumbu berpotongan di batu, batu masuk ke mulut Ren, lalu gerhana membesar di titik asal yang baru. */
    function gerhana(W, H, ms, { s, w, h, kel, buka, getar }) {
      const [tua, muda, garis] = B.warna, t = ms - WK.ubah, aktif = t >= 0, geser = (1 - halus((ms - WK.masuk) / 240)) * w + kel * w, px = W - w, py = H - h, masuk = v => Math.max(0, Math.min(1, v));
      const u = masuk((ms - WK.telan - 60) / (WK.ubah - WK.telan - 60)) ** 2, v = halus(t / 200), awal = [W * B.batu[0], H * B.batu[1] + (tenang ? 0 : Math.sin(ms / 160) * s)], mulut = [px + B.mulut[0] * s, py + B.mulut[1] * s], pusat = [px + B.pusat[0] * s, py + B.pusat[1] * s];
      const batu = awal.map((a, i) => a + (mulut[i] - a) * u), [cx, cy] = aktif ? mulut.map((a, i) => a + (pusat[i] - a) * v) : batu, tebal = Math.max(2, Math.round(H / 110)), lebar = H * 0.09 * buka;
      g.globalAlpha = 0.93; g.fillStyle = tua; g.fillRect(0, cy - lebar, W, 2 * lebar); g.fillRect(cx - lebar, 0, 2 * lebar, H); g.globalAlpha = 1;
      g.fillStyle = muda; for (const d of [-1, 1]) { const q = d * lebar - tebal / 2; g.fillRect(0, cy + q, W, tebal); g.fillRect(cx + q, 0, tebal, H); }
      g.fillStyle = garis; const c = tebal * 1.5 * buka; g.fillRect(0, cy - c / 2, W, c); g.fillRect(cx - c / 2, 0, c, H);
      if (aktif) { const e = A.cincin, q = s * (0.6 + 2 * halus(t / 260)) * (1 - kel); if (q > 0) taruh(g, e, cx - e.naturalWidth * q / 2, cy - e.naturalHeight * q / 2, q, { cermin: false }); }
      if (ms >= WK.masuk) taruh(g, A[aktif ? 'aktif' : ms >= WK.telan ? 'telan' : 'siap'], px + geser + getar, py, s);
      if (!aktif) { const b = A.batu, q = s * (0.85 - 0.45 * u) * halus(ms / 200); if (q > 0) taruh(g, b, batu[0] - b.naturalWidth * q / 2, batu[1] - b.naturalHeight * q / 2, q, { cermin: false }); }
      if (aktif && t < 420) { const b = A.kilat, q = s * (0.6 + 1.2 * Math.sin(Math.PI * t / 420)); taruh(g, b, mulut[0] - b.naturalWidth * q / 2, mulut[1] - b.naturalHeight * q / 2, q, { cermin: false }); }
      if (aktif) judul(W, H, ms, kel);
      kilat(W, H, t);
    }

    function gambar() {
      if (mulai == null) return; const ms = umur(), W = cv.width, H = cv.height; if (ms < 0 || ms >= WK.selesai) return;
      const im = A[ms >= WK.ubah ? 'aktif' : 'siap'], w0 = im.naturalWidth, h0 = im.naturalHeight, pas = Math.min(H * 0.87 / h0, W * 0.8 / w0), s = pas < 3 ? Math.max(1, Math.floor(pas * 2) / 2) : Math.floor(pas), z = Math.max(1, Math.round(s * 0.75));   // s = piksel layar per piksel potret
      const kel = ms > WK.keluar ? halus((ms - WK.keluar) / (WK.selesai - WK.keluar)) : 0, buka = halus(ms / 160) * (1 - kel), t = ms - WK.ubah, aktif = t >= 0, w = w0 * s, h = h0 * s;
      const T = Math.min(H, h / 0.77), Y0 = H - T, X0 = B.depan ? Math.max(0, W - w * 0.62 - A.depan.naturalWidth * z) : 0;   // bagian depan mengikuti potret di arena yang tinggi atau lebar, supaya lengan tetap menyambung ke badan
      const getar = aktif && t < 200 && !tenang ? Math.round(s * 2 * Math.sin(t / 18) * (1 - t / 200)) : 0;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
      g.fillStyle = `rgba(6,4,14,${0.59 * buka})`; g.fillRect(0, 0, W, H);
      if (boss === 'ren') { gerhana(W, H, ms, { s, w, h, kel, buka, getar }); return g.restore(); }
      pita(W, H, buka, ms);
      if (aktif && t < 320) { const c = A['efek-3'], q = s * (1.4 + 1.3 * halus(t / 320)); taruh(g, c, W - w * 0.62 - c.naturalWidth * q / 2, H - h * 0.62 - c.naturalHeight * q / 2, q, { alfa: 1 - (t / 320) ** 2, cermin: false }); }
      if (P.length) runtuh(W, H, ms, z, Y0 + T * 0.52);
      if (aktif && B.depan) { const d = A.depan, k = 1 - halus((t - 20) / 170); taruh(g, d, X0 + W * B.depan[0] + kel * w + B.masuk[0] * d.naturalWidth * z * k, Y0 + T * B.depan[1] + B.masuk[1] * d.naturalHeight * z * k, z); }   // muncul dari balik potret, jadi tepi potongnya tidak terlihat
      if (ms >= WK.masuk) taruh(g, im, W - w + (1 - halus((ms - WK.masuk) / 240)) * w + kel * w + getar, H - h, s);
      if (aktif) {
        const t2 = t - (B.depan ? 190 : 0);
        if (t2 >= 0 && t2 < 300) taruh(g, A['efek-2'], X0 + W * B.sabetan[0] - (B.depan ? t2 / 300 * W * 0.08 : 0), Y0 + T * B.sabetan[1], s, { alfa: 1 - (t2 / 300) ** 3 });
        if (t2 >= 0 && t2 < 420) { const c = A['efek-1'], q = s * (0.6 + 0.8 * Math.sin(Math.PI * t2 / 420)); taruh(g, c, X0 + W * B.kilat[0] - c.naturalWidth * q / 2, Y0 + T * B.kilat[1] - c.naturalHeight * q / 2, q); }
        judul(W, H, ms, kel); kilat(W, H, t);
      }
      g.restore();
    }
    return { putar, gambar, get aktif() { return mulai != null; } };
  }
  return { buat };
})();
