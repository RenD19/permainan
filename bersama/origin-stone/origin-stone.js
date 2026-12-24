/* =====================================================================
   ORIGIN STONE · batu titik (0, 0), dipakai bersama semua level
   ---------------------------------------------------------------------
   Satu batu tertanam di lantai dan tidak pindah selama bertarung. Hanya
   pendekar yang bisa membangunkannya; saat itu grid menyebar dari batu.
   Batu bukan penghalang dan tidak memberi damage.
   Modul ini hanya menggambar. Jam, kanvas, dan kamera milik level, jadi
   ?uji=1 dan ?cepat=1 tetap bekerja. Cara pakai: README.md di folder ini.
   ===================================================================== */
'use strict';
const OriginStone = (() => {
  /* ---------- Angka yang boleh disetel (jarak dalam piksel gambar, waktu dalam ms) ---------- */
  const ANGKA = {
    bangunMs: 900,                   // rune menyala dari redup
    sebarMs: 1000, sebarJauh: 15,    // grid menyebar sejauh ini (satuan grid)
    denyutMs: 620, kilatMs: 260,
    langkahMs: 260, busur: 24,       // satu lompatan kecil saat menghitung langkah
    nol: 21,                         // tengah angka 0 di bawah garis lantai, di dalam batu
    telapak: 29,                     // telapak tangan pendekar di depan sumbu badannya (pose bangunkan)
  };
  const CAHAYA = '#96f0ff', W = 64, AX = 32, AY = 24;   // sel batu-lantai.png: 0 redup, 1–2 tenang, 3 denyut, 4–5 bangun, 6–7 goyah
  const FOLDER = typeof document !== 'undefined' && document.currentScript ? new URL('.', document.currentScript.src).href : '';
  const gbr = n => { const i = new Image(); i.src = FOLDER + n + '.png'; return i; };
  let B = null;
  const batasi = u => Math.max(0, Math.min(1, u)), tanda = v => (v < 0 ? '−' : '') + Math.abs(v);

  function buat() {
    B = B || { batu: gbr('batu-lantai'), rune: gbr('lingkaran-rune') };
    let t0 = -1e9, tidur = false, padam = null, sebar = -1e9, goyah = null, hitung = null, alir = [], denyut = [], kilat = -1e9; const sisi = {};
    /* Tinggi nyala 0..1 */
    const nyala = t => (tidur ? 0 : batasi((t - t0) / ANGKA.bangunMs)) * (padam == null ? 1 : 1 - batasi((t - padam) / 900));
    const kuatGoyah = t => goyah && t < goyah.t0 + goyah.ms ? goyah.kuat * Math.sin(Math.PI * batasi((t - goyah.t0) / goyah.ms)) : 0;
    const jari = t => { const u = (t - sebar) / ANGKA.sebarMs; return u >= 1 ? null : Math.max(0, u) * ANGKA.sebarJauh; };

    return {
      ANGKA,
      /* ---------- Keadaan ---------- */
      tidur() { tidur = true; padam = null; hitung = goyah = null; alir = []; denyut = []; sebar = -1e9; },
      menyala() { tidur = false; t0 = sebar = -1e9; padam = null; hitung = goyah = null; alir = []; denyut = []; },
      /** Rune mulai menyala. Mengembalikan lamanya (ms). */
      bangunkan(t) { tidur = false; padam = null; t0 = t; return ANGKA.bangunMs; },
      /** Grid menyebar dari (0, 0). Mengembalikan lamanya (ms). */
      sebarkan(t) { sebar = t; this.denyut(t); return ANGKA.sebarMs; },
      padamkan(t) { if (padam == null) padam = t; },
      denyut(t) { if (tidur) return; denyut.push(t); kilat = t + ANGKA.kilatMs; },
      /** Terganggu: rune memerah dan garis grid bergetar. kuat 0..1. */
      goyahkan(t, ms, kuat = 1) { if (!tidur) goyah = { t0: t, ms, kuat }; },
      /** Dipanggil tiap langkah dengan letak pendekar: batu berdenyut saat ia melewati x = 0. */
      lewati(x, t, siapa = 0) { if (sisi[siapa] * x < 0) this.denyut(t); if (x) sisi[siapa] = x; },
      /** Menghitung langkah dari 0 ke bilangan bulat x (bantuan). null = hapus. */
      hitung(x, t) { hitung = x == null || !Number.isInteger(x) || !x ? null : { x, t0: t }; },
      /** Cahaya mengalir menyusuri lantai dari 0 ke titik (x, y). Mengembalikan lamanya (ms). */
      alirkan(x, y, t, ms = 1100) { this.denyut(t); alir.push({ x, y, t0: t, ms }); return ms; },

      /* ---------- Gambar. o = {t, SX, SY, skala, K, huruf, alpha, x} ----------
         skala = piksel kanvas per piksel gambar, K = piksel kanvas per piksel CSS, huruf(css) = font kanvas, x = geseran batu (hanya saat berjalan masuk) */
      /** Batu dan cahayanya. Panggil SEBELUM grid, supaya angka lantai selalu di atasnya. */
      gambar(g, o) {
        const { t } = o, z = o.skala || 1, A = o.alpha ?? 1; if (A < 0.01 || !B.batu.naturalWidth) return;
        const X = Math.round(o.SX(o.x || 0)), Y = Math.round(o.SY(0)), n = nyala(t), gy = kuatGoyah(t), awal = g.globalAlpha;
        const sel = (f, a) => { if (a > 0.01) { g.globalAlpha = awal * A * Math.min(1, a); g.drawImage(B.batu, f * W, 0, W, W, X - AX * z, Y - AY * z, W * z, W * z); } };
        const rune = (k, a) => { g.globalAlpha = awal * A * batasi(a); g.drawImage(B.rune, Math.round(X - 52 * k * z), Math.round(Y - 14 * k * z), Math.round(104 * k * z), Math.round(28 * k * z)); };
        g.save(); g.imageSmoothingEnabled = false; sel(0, 1);
        if (n > 0 && n < 1 && padam == null) { if (n > 0.12) sel(n < 0.72 ? 4 : 5, 1); }
        else if (gy > 0.05) sel(6 + Math.floor(t / 110) % 2, 1);
        else if (kilat > t) sel(3, n);
        else sel(1 + Math.floor(t / 640) % 2, n);
        if (n > 0) rune(1, n * (0.62 + 0.18 * Math.sin(t / 420)));
        denyut = denyut.filter(d => t - d < ANGKA.denyutMs);
        for (const d of denyut) { const u = batasi((t - d) / ANGKA.denyutMs); rune(1 + 1.5 * (1 - (1 - u) ** 2), (1 - u) * n); }
        const r = jari(t);
        if (r) { const sat = o.SX(1) - o.SX(0); g.globalAlpha = awal * A * 0.9 * (1 - r / ANGKA.sebarJauh); g.strokeStyle = CAHAYA; g.lineWidth = 3 * z; g.beginPath(); g.arc(X, Y, r * sat, 0, 7); g.stroke(); }
        g.restore();
      },
      /** Batasi gambar berikutnya pada bagian grid yang sudah menyebar. Panggil di antara g.save() dan g.restore(). */
      batasGrid(g, o) { const r = jari(o.t); if (r == null) return; g.beginPath(); g.arc(o.SX(0), o.SY(0), Math.max(0, r * (o.SX(1) - o.SX(0))), 0, 7); g.clip(); },
      /** Satu garis grid di path yang sedang dibuka: lurus, atau bergelombang selama batu goyah. */
      garis(g, x0, y0, x1, y1, t) {
        const k = kuatGoyah(t); if (k < 0.02) { g.moveTo(x0, y0); g.lineTo(x1, y1); return; }
        const tegak = x0 === x1; for (let i = 0; i <= 32; i++) { const x = x0 + (x1 - x0) * i / 32, y = y0 + (y1 - y0) * i / 32; (i ? g.lineTo : g.moveTo).call(g, tegak ? x + k * 5 * Math.sin(y / 23 + t / 45) : x, tegak ? y : y + k * 4 * Math.sin(x / 27 + t / 52)); }
      },
      /** Langkah hitungan dan aliran cahaya. Panggil sesudah tokoh. */
      gambarDepan(g, o) {
        const { t, SX, SY } = o, z = o.skala || 1, K = o.K || 1;
        if (hitung) {
          const n = Math.abs(hitung.x), s = Math.sign(hitung.x), u = (t - hitung.t0) / ANGKA.langkahMs, h = ANGKA.busur * z;
          g.save(); g.lineCap = 'round';
          for (const [w, c] of [[5, 'rgba(10,14,30,.85)'], [2.5, CAHAYA]]) {
            g.lineWidth = w * z; g.strokeStyle = c; g.beginPath();
            for (let i = 0; i < n; i++) { const v = batasi(u - i); if (v <= 0) break; for (let k = 0; k <= 12 * v + 1e-9; k++) (k ? g.lineTo : g.moveTo).call(g, SX(s * (i + k / 12)), SY(0) - h * Math.sin(Math.PI * k / 12)); }
            g.stroke();
          }
          if (u >= n) {
            const teks = `${tanda(hitung.x)} = ${n} langkah ke ${s < 0 ? 'kiri' : 'kanan'}`, lebar = g.canvas.width / (o.m || 1); g.font = o.huruf(13); g.textAlign = 'center'; g.textBaseline = 'middle';
            const w = g.measureText(teks).width + 12 * K, tg = 21 * K, x = Math.max(w / 2 + 3, Math.min(lebar - w / 2 - 3, SX(hitung.x / 2))), y = SY(0) - h - tg / 2 - 5 * z;
            g.fillStyle = 'rgba(14,22,26,.92)'; g.strokeStyle = CAHAYA; g.lineWidth = 1.5 * z; g.fillRect(x - w / 2, y - tg / 2, w, tg); g.strokeRect(x - w / 2, y - tg / 2, w, tg); g.fillStyle = '#fff'; g.fillText(teks, x, y + 0.5);
          }
          g.restore();
        }
        alir = alir.filter(a => t - a.t0 < a.ms);
        for (const a of alir) {
          const u = (t - a.t0) / a.ms, datar = Math.abs(a.x), total = datar + a.y;
          const S = total * u * u * (3 - 2 * u), letak = s => s <= datar ? [Math.sign(a.x) * s, 0.03] : [a.x, 0.03 + (s - datar)];
          g.save(); for (let i = 26; i >= 0; i--) { const s = S - i * 0.09; if (s < 0) continue; const [x, y] = letak(s), b = (i < 3 ? 10 : i < 10 ? 7 : i < 18 ? 4 : 2) * z; g.globalAlpha = 1 - i / 28; g.fillStyle = i < 3 ? '#fff' : i < 12 ? CAHAYA : '#2c82d6'; g.fillRect(Math.round(SX(x) - b / 2), Math.round(SY(y) - b / 2 + (i > 6 ? Math.sin(i * 1.7 + t / 60) * 2 * z : 0)), b, b); } g.restore();
        }
      },
      /** Panah kecil "0" di tepi layar bila batu berada di luar layar. lebar = lebar kanvas dalam satuan yang sama dengan SX. */
      panah(g, o, lebar) {
        const A = o.alpha ?? 1, X = o.SX(0); if (tidur || A < 0.3 || (X > -6 && X < lebar + 6)) return;
        const s = X < 0 ? 1 : -1, z = (o.K || 1) * 0.9; g.save(); g.translate((s > 0 ? 4 : lebar - 4) + s * (Math.sin(o.t / 220) * 2 + 2), o.SY(0) - 26 * z); g.globalAlpha = A;
        g.fillStyle = 'rgba(14,22,26,.92)'; g.strokeStyle = CAHAYA; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); for (const [x, y] of [[13, -13], [40, -13], [40, 13], [13, 13]]) g.lineTo(s * x * z, y * z); g.closePath(); g.fill(); g.stroke();
        g.font = o.huruf(15); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('0', s * 25 * z, 1); g.restore();
      },
    };
  }
  return { buat, ANGKA };
})();
if (typeof window !== 'undefined') window.OriginStone = OriginStone;
