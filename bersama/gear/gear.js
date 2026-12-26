/* =====================================================================
   GEAR BUSUR PARABOLA + WEAPON SWAP (dipakai bersama semua level)
   ---------------------------------------------------------------------
   Gear legendaris bekas Nenek Parabela: melayang di belakang pendekar,
   memuat crystal (sumber energinya), dan menyimpan senjata.
   Modul ini hanya menggambar. Jam, kanvas, dan kamera milik level, jadi
   ?uji=1 dan ?cepat=1 di tiap level tetap bekerja.
   Cara pakai: README.md di folder ini. Contoh hidup: index.html.
   ===================================================================== */
'use strict';
const GearParabola = (() => {
  /* ---------- Angka yang boleh disetel (jarak dalam piksel gambar, waktu dalam ms) ---------- */
  const ANGKA = {
    belakang: 50, atas: 80,          // sumbu gear di belakang telapak, dan tepi atas sel gear di atas telapak
    turun: 12,                       // gear mendekati tangan saat senjata ditukar
    ayun: 1.5, ayunMs: 2600,         // naik-turun pelan saat melayang
    lambat: 130, lompatJauh: 4,      // jeda mengikuti pendekar; lebih jauh dari ini (satuan grid) langsung ikut
    depan: 0.2, tertinggal: 1.1,     // batas jeda: gear tidak pernah mendahului pendekar dan tidak tertinggal lebih jauh dari ini (satuan grid)
    terangKusam: 0.7,                // tambahan terang saat belum ada crystal (0..1)
    datangMs: 900,                   // gear terbang dari pemberinya ke belakang pendekar
    crystalMs: 640, busurCrystal: 40, kilatMs: 260,
    // Weapon Swap, total 560 ms. asal/tujuan = senjata mana yang digambar.
    swap: [
      { ms: 80,  pose: 'asal',   turun: 0.6, cahaya: 2 },
      { ms: 40,  pose: 'kosong', turun: 1,   cahaya: 4, larut: ['asal', 6, 0] },
      { ms: 40,  pose: 'kosong', turun: 1,   cahaya: 4, larut: ['asal', 18, 1] },
      { ms: 80,  pose: 'kosong', turun: 1,   cahaya: 4 },
      { ms: 40,  pose: 'kosong', turun: 1,   cahaya: 4, larut: ['tujuan', 18, 1] },
      { ms: 40,  pose: 'kosong', turun: 1,   cahaya: 4, larut: ['tujuan', 6, 0] },
      { ms: 100, pose: 'tujuan', turun: 1,   cahaya: 3 },
      { ms: 140, pose: 'maju',   turun: 0.5, cahaya: 1 },
    ],
  };
  /* Senjata baru = satu baris di sini (pose di swap.png, sel di larut.png, crystal sumber tenaganya). */
  const SENJATA = {
    katana:   { pose: 0, maju: 4, larut: 0, crystal: null },
    crossbow: { pose: 2, maju: 3, larut: 2, crystal: 'biru' },   // crystal pindah dari gear ke crossbow selama dipakai
    staff:     { pose: 6, maju: 7, larut: null, crystal: 'putih' },   // larut null: tongkat muncul di balik cahaya gear tanpa sel larut
  };
  /* Letak dasar crystal di sel gear. Selalu sama, juga saat pendekar menghadap kiri: ungu kiri, biru kanan, putih puncak. */
  const CRYSTAL = { ungu: { f: 0, x: 10, y: 36 }, biru: { f: 1, x: 38, y: 36 }, putih: { f: 2, x: 24, y: 9 } };
  const KOSONG = 1;                                              // pose tangan kosong di swap.png
  const total = ANGKA.swap.reduce((a, l) => a + l.ms, 0);
  const diamSaja = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FOLDER = typeof document !== 'undefined' && document.currentScript ? new URL('.', document.currentScript.src).href : '';   // sprite di folder yang sama

  const gambarFile = {};
  function muat(dasar) {
    if (gambarFile[dasar]) return gambarFile[dasar];
    const o = { janji: [] };
    for (const n of ['gear', 'crystal', 'swap', 'larut']) { const i = o[n] = new Image(); o.janji.push(new Promise(r => { i.onload = i.onerror = r; })); i.src = dasar + n + '.png'; }
    return (gambarFile[dasar] = o);
  }

  /** opsi: senjata = senjata awal, crystal = daftar crystal yang sudah dimiliki. */
  function buat(opsi = {}) {
    const B = muat(FOLDER);
    const punya = new Set(opsi.crystal || []);
    let senjata = opsi.senjata || 'katana', swap = null, terbang = null, kilat = -1e9, ikut = null, datang = null;
    if (!SENJATA[senjata]) throw new Error('Senjata tidak dikenal: ' + senjata);

    const sel = (g, im, f, w, h, x, y) => { if (im.naturalWidth) g.drawImage(im, f * w, 0, w, h, x, y, w, h); };
    function langkahSwap(t) {
      if (!swap) return null;
      let u = t - swap.t0; if (u >= total) { swap = null; return null; }
      u = Math.max(0, u);
      for (const l of ANGKA.swap) { if (u < l.ms) return l; u -= l.ms; }
      return null;
    }
    /* Crystal yang sedang memberi tenaga pada senjata tidak tampak di gear. Bertukar di tengah gerakan. */
    function dipakai(t) { const l = langkahSwap(t); return SENJATA[l && t - swap.t0 < 240 ? swap.asal : senjata].crystal; }
    const hidup = t => punya.size > (terbang && t < terbang.t0 + ANGKA.crystalMs ? 1 : 0);

    /* Letak gear di kanvas (sudut kiri atas sel). Menyimpan posisi yang tertinggal sedikit di belakang pendekar. */
    function letak(p, o) {
      const arah = p.arah < 0 ? -1 : 1, l = langkahSwap(o.t), k = l ? l.turun : 0, z = o.skala || 1;
      if (!ikut || Math.hypot(p.x - ikut.x, p.y - ikut.y) > ANGKA.lompatJauh || diamSaja) ikut = { x: p.x, y: p.y, sisi: arah, t: o.t };
      const e = Math.exp(-Math.max(0, o.t - ikut.t) / ANGKA.lambat); ikut.t = o.t;
      ikut.x = p.x + (ikut.x - p.x) * e; ikut.y = p.y + (ikut.y - p.y) * e; ikut.sisi = arah + (ikut.sisi - arah) * e;
      const jeda = (v, a, b) => Math.max(a, Math.min(b, v)), T = ANGKA.tertinggal;   // mundur cepat atau terhempas: gear tetap di belakang, bukan menyusul lewat depan
      ikut.x = p.x + arah * jeda((ikut.x - p.x) * arah, -T, ANGKA.depan); ikut.y = p.y + jeda(ikut.y - p.y, -T, T);
      const x = ikut.x + (p.x - ikut.x) * k, y = ikut.y + (p.y - ikut.y) * k, sisi = ikut.sisi + (arah - ikut.sisi) * k;
      const ayun = k || o.tenang || diamSaja ? 0 : Math.sin(o.t / ANGKA.ayunMs * 2 * Math.PI) * ANGKA.ayun;
      let X = o.SX(x) - sisi * ANGKA.belakang * z, naik = 0;
      if (o.batas && !k) {                                     // di tepi layar gear merapat dan naik ke atas bahu, tetapi tidak melewati pendekar
        const P = o.SX(p.x), [a, b] = o.batas, kurang = Math.min(Math.max(0, a + 24 * z - X), Math.max(0, P - a)), lebih = Math.min(Math.max(0, X - b + 24 * z), Math.max(0, b - P));
        X += kurang - lebih; naik = Math.min(24 * z, (kurang + lebih) * 0.6);
      }
      let Y = o.SY(y) + (-ANGKA.atas + ANGKA.turun * k + ayun) * z - naik;
      if (datang) { const u = (o.t - datang.t0) / ANGKA.datangMs; if (u >= 1) datang = null; else { const v = u * u * (3 - 2 * u); X = o.SX(datang.dari.x) * (1 - v) + X * v; Y = (o.SY(datang.dari.y) - 24 * z) * (1 - v) + Y * v - 30 * z * Math.sin(Math.PI * v); } }
      return { X: Math.round(X - 24 * z), Y: Math.round(Y), z, l };
    }

    return {
      ANGKA, siap: Promise.all(B.janji),
      get senjata() { return senjata; },
      get crystal() { return [...punya]; },
      menukar: t => !!langkahSwap(t),
      /** Boleh menukar: gear harus punya energi, dan crystal senjata itu sudah didapat. */
      bisa(nama) { const s = SENJATA[nama]; return !!s && punya.size > 0 && (!s.crystal || punya.has(s.crystal)); },
      /** Mulai Weapon Swap pada jam t. Mengembalikan lamanya (ms), atau 0 bila tidak jadi. */
      tukar(nama, t) {
        if (nama === senjata || langkahSwap(t) || !this.bisa(nama)) return 0;
        swap = { t0: t, asal: senjata }; senjata = nama; return total;
      },
      /** Crystal masuk ke gear. dari = titik asal di grid {x, y}; tanpa dari, langsung terpasang. Mengembalikan lamanya (ms). */
      isi(nama, t, dari) {
        if (!CRYSTAL[nama]) throw new Error('Crystal tidak dikenal: ' + nama);
        if (punya.has(nama)) return 0;
        punya.add(nama); if (!dari) return 0;
        terbang = { nama, t0: t, dari }; kilat = t + ANGKA.crystalMs; return ANGKA.crystalMs + ANGKA.kilatMs;
      },
      /** Gear terbang dari pemberinya ke belakang pendekar. dari = {x, y} di grid. Mengembalikan lamanya (ms). */
      datang(dari, t) { datang = { dari, t0: t }; return ANGKA.datangMs; },
      /** Gambar gear. Panggil SEBELUM menggambar pendekar. p = {x, y, arah}; o = {t, SX, SY, skala, tenang, batas}. */
      gambar(g, p, o) {
        const { X, Y, z, l } = letak(p, o), nyala = hidup(o.t), pakai = dipakai(o.t);
        const udara = terbang && o.t < terbang.t0 + ANGKA.crystalMs ? terbang : null;
        g.save(); g.imageSmoothingEnabled = false; g.translate(X, Y); g.scale(z, z);
        if (l) sel(g, B.gear, 1 + l.cahaya, 48, 48, 0, 0);
        sel(g, B.gear, nyala ? 1 : 0, 48, 48, 0, 0);
        if (!nyala) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= ANGKA.terangKusam; sel(g, B.gear, 0, 48, 48, 0, 0); g.globalAlpha /= ANGKA.terangKusam; g.globalCompositeOperation = 'source-over'; }   // versi kusam tetap terbaca di latar gelap
        for (const n of punya) if (n !== pakai && !(udara && udara.nama === n)) { const c = CRYSTAL[n]; sel(g, B.crystal, c.f, 16, 24, c.x - 8, c.y - 23); }
        sel(g, B.gear, nyala ? 7 : 6, 48, 48, 0, 0);             // cakar menutupi dasar crystal
        const k = 1 - (o.t - kilat) / ANGKA.kilatMs;
        if (k > 0 && k <= 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= k; sel(g, B.gear, 1, 48, 48, 0, 0); g.globalAlpha /= k; g.globalCompositeOperation = 'source-over'; }
        if (udara) {                                             // crystal terbang mengikuti parabola ke mangkuknya
          const c = CRYSTAL[udara.nama], u = Math.max(0, (o.t - udara.t0) / ANGKA.crystalMs), ax = (o.SX(udara.dari.x) - X) / z, ay = (o.SY(udara.dari.y) - Y) / z, bx = c.x, by = c.y - 11;
          sel(g, B.crystal, c.f, 16, 24, Math.round(ax + (bx - ax) * u - 8), Math.round(ay + (by - ay) * u - 4 * ANGKA.busurCrystal * u * (1 - u) - 12));
        }
        g.restore();
      },
      /** Gambar pendekar selama Weapon Swap. true = sudah digambar, false = level menggambar pendekar seperti biasa. */
      gambarPendekar(g, p, o) {
        const l = langkahSwap(o.t); if (!l) return false;
        const z = o.skala || 1, s = { asal: SENJATA[swap.asal], tujuan: SENJATA[senjata] };
        const pose = l.pose === 'kosong' ? KOSONG : l.pose === 'maju' ? s.tujuan.maju : s[l.pose].pose;
        g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(o.SX(p.x)), Math.round(o.SY(p.y))); g.scale((p.arah < 0 ? -1 : 1) * z, z);
        sel(g, B.swap, pose, 128, 96, -64, -90);
        if (l.larut && s[l.larut[0]].larut !== null) {                                           // senjata larut: hanya tampak di depan bidang cahaya gear
          const [siapa, geser, tahap] = l.larut;
          g.beginPath(); g.rect(-ANGKA.belakang - 3, -96, 200, 120); g.clip();
          sel(g, B.larut, s[siapa].larut + tahap, 128, 96, -64 - geser, -90 - Math.round(geser * 0.4));
        }
        g.restore(); return true;
      },
    };
  }
  return { buat, ANGKA, SENJATA, CRYSTAL, lamaSwap: total };
})();
if (typeof window !== 'undefined') window.GearParabola = GearParabola;
