/* ===== Peta lobby: rumah Nenek Parabela + empat level bersambung =====
   Tiap level = satu gambar (lobby/gambar/level-N-mendatar|tegak.png), jadi bisa diganti sendiri-sendiri.
   Jalan = lapisan tersendiri di atas semua level, jadi tidak putus bila satu level diganti.
   1 satuan = 1 piksel gambar. Letak benda ada di TATA. Sisa ruang diisi: samping = cermin tepi gambar,
   atas = langit, bawah = rumput. */
(function () {
  const TATA = {
    mendatar: { w: 384, h: 256, halaman: 206, rumah: [118, 113], asap: [229, 119], mimbar: [258, 202], rak: [330, 186], gerbang: [45, 0],
      hero: 52, boneka: 92, nenek: 324, dasar: 252, asapGunung: [[192, 20], [355, 17]],
      level: { 1: { atas: 113, lambang: [55, 155], papan: [68, 144] }, 2: { atas: 48, lambang: [236, 104], papan: [252, 112] },
        3: { atas: 4, lambang: [136, 77], papan: [58, 79] }, 4: { atas: 3, lambang: [246, 44], papan: [212, 56] } } },
    tegak: { w: 180, h: 400, halaman: 330, rumah: [16, 232], asap: [126, 238], mimbar: [143, 306], rak: null, gerbang: [17, 1],
      hero: 26, boneka: 62, nenek: 150, dasar: 396, asapGunung: [[30, 30], [164, 31]],
      level: { 1: { atas: 190, lambang: [46, 233], papan: [2, 242] }, 2: { atas: 146, lambang: [140, 190], papan: [62, 196] },
        3: { atas: 95, lambang: [50, 132], papan: [4, 142] }, 4: { atas: 8, lambang: [110, 88], papan: [22, 78] } } }
  };
  const LEBAR_PAPAN = 72, G = "lobby/gambar/", D = "duel-pertama/sprite/";
  const gbr = {}, muat = (n, src) => new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = src; gbr[n] = i; });
  const umum = ["rumah", "boneka", "langit", "pagar", "halaman", "asap-kecil", "cincin", "awan", "asap", "nenek-duduk", "rak", "gerbang", "mimbar", "gembok", "lambang-1", "lambang-2", "lambang-3", "lambang-4"];
  const siapUmum = Promise.all([...umum.map(n => muat(n, G + n + ".png")), muat("crystal", "bersama/gear/crystal.png"), muat("diam", D + "diam.png"), muat("tebas", D + "tebas_diagonal.png")]);
  const siapBentuk = {};
  const muatBentuk = b => siapBentuk[b] || (siapBentuk[b] = Promise.all(["jalan", "level-1", "level-2", "level-3", "level-4"].map(n => muat(`${n}-${b}`, `${G}${n}-${b}.png`))));

  const kanvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; };

  window.buatPeta = function (cv, opsi) {
    const g = cv.getContext("2d"), tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let T, bentuk = "", W = 0, H = 0, ox = 0, oy = 0, s = 1, langit, tanah, depan, kena, bidang = {}, sorotan = {}, nomor = 0;
    let sorot = 0, t = 0, akhir = -1;
    const peta = { get skala() { return s; }, get bentuk() { return bentuk; } };

    /* ---------- Ukuran + lapisan diam ---------- */
    const cermin = (c, im, y) => {   // gambar selebar layout, tepi kiri dan kanannya dicerminkan sampai mengisi layar
      const w = T.w; c.drawImage(im, 0, 0, w, im.height, ox, y, w, im.height);
      for (const kiri of [1, 0]) { c.save(); c.translate(kiri ? ox : ox + 2 * w, 0); c.scale(-1, 1); c.drawImage(im, 0, 0, w, im.height, 0, y, w, im.height); c.restore(); }
    };
    function bangun() {
      let c, a; const yd = oy + T.halaman;
      [langit, c] = kanvas(W, H); const L = gbr.langit;
      c.drawImage(L, 0, 0, 1, 1, 0, 0, W, oy + 1); c.drawImage(L, 0, 63, 1, 1, 0, oy + 63, W, yd - oy - 63); cermin(c, L, oy);
      bidang = {}; sorotan = {};
      for (const n of [4, 3, 2, 1]) { [bidang[n], a] = kanvas(W, H); cermin(a, gbr[`level-${n}-${bentuk}`], oy + T.level[n].atas); }
      [tanah, c] = kanvas(W, H);
      for (const n of [4, 3, 2, 1]) c.drawImage(bidang[n], 0, 0);
      for (let x = ox - Math.ceil(ox / 378) * 378; x < W; x += 378) c.drawImage(gbr.pagar, x, yd - 23);
      // peta sentuh: level terdepan di tiap piksel. Dibuka tanpa server (file://) piksel tidak boleh dibaca, jadi memakai tinggi lambang.
      kena = new Uint8Array(W * H);
      try {
        for (const n of [4, 3, 2, 1]) {
          const p = bidang[n].getContext("2d").getImageData(0, 0, W, yd - 2).data;
          for (let i = 0; i < W * (yd - 2); i++) if (p[i * 4 + 3] > 127) kena[i] = n;
        }
      } catch (e) {
        for (const n of [4, 3, 2, 1]) kena.fill(n, W * Math.max(0, oy + T.level[n].lambang[1] - 22), W * (yd - 2));
      }
      const hl = gbr.halaman; cermin(c, hl, yd);
      for (let y = yd + 38; y < H; y += 32) for (let x = ox - Math.ceil(ox / 384) * 384; x < W; x += 384) c.drawImage(hl, 0, 6, 384, 32, x, y, 384, 32);
      // jalan + gerbang: di atas sorotan
      [depan, c] = kanvas(W, H); c.drawImage(gbr["jalan-" + bentuk], ox, oy);
      const gb = gbr.gerbang, [gx, tiang] = T.gerbang, gy = yd + 3 - gb.height;
      if (tiang) { c.drawImage(gb, 0, 0, 12, gb.height, ox, gy, 12, gb.height); c.drawImage(gb, gb.width - 12, 0, 12, gb.height, ox + 22, gy, 12, gb.height); }
      else c.drawImage(gb, ox + gx - (gb.width >> 1), gy);
    }
    function buatSorotan(n) {   // garis emas di tepi level + level lain diredupkan
      if (sorotan[n]) return sorotan[n];
      const [m, mc] = kanvas(W, H); mc.drawImage(bidang[n], 0, 0);   // bidang yang terlihat: dikurangi level di depannya
      mc.globalCompositeOperation = "destination-out"; for (let k = n - 1; k > 0; k--) mc.drawImage(bidang[k], 0, 0);
      mc.clearRect(0, oy + T.halaman - 2, W, H);
      mc.globalCompositeOperation = "source-in"; mc.fillStyle = "#ffd050"; mc.fillRect(0, 0, W, H);
      const [gr, gc] = kanvas(W, H);
      for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) if (Math.abs(dx) + Math.abs(dy) < 4) gc.drawImage(m, dx, dy);
      gc.globalCompositeOperation = "destination-out"; gc.drawImage(m, 0, 0);
      const [k, c] = kanvas(W, H), yd = oy + T.halaman;
      c.fillStyle = "rgba(12, 12, 32, .42)"; c.fillRect(0, 0, W, yd - 2);
      c.globalCompositeOperation = "destination-out"; c.drawImage(m, 0, 0); c.globalCompositeOperation = "source-over";
      c.drawImage(gr, 0, 0); c.clearRect(0, yd - 23, W, H);
      return sorotan[n] = k;
    }

    peta.ukur = async function () {
      const r = cv.parentElement.getBoundingClientRect(), cw = r.width, ch = r.height; if (!cw || !ch) return;
      const b = cw / ch < 0.72 ? "tegak" : "mendatar", saya = ++nomor;
      await Promise.all([siapUmum, muatBentuk(b)]); if (saya !== nomor) return;
      bentuk = b; T = TATA[b]; s = Math.min(cw / T.w, ch / T.h);
      W = Math.ceil(cw / s); H = Math.ceil(ch / s); ox = (W - T.w) >> 1; oy = Math.round((H - T.h) * 0.55);
      cv.width = W; cv.height = H; cv.style.width = W * s + "px"; cv.style.height = H * s + "px";
      bangun(); akhir = -1; opsi.setelahUkur && opsi.setelahUkur(peta); gambar(0);
    };
    /* Kotak papan nama, mimbar, dan kepala Nenek dalam px layar (untuk tombol HTML di atas kanvas). */
    peta.kotakPapan = n => { const [x, y] = T.level[n].papan; return { x: (ox + x) * s, y: (oy + y) * s, w: LEBAR_PAPAN * s, h: 20 * s }; };
    peta.kotakMimbar = () => { const [x, y] = T.mimbar; return { x: (ox + x) * s, y: (oy + y) * s, w: 36 * s, h: 40 * s }; };
    peta.kepalaNenek = () => ({ x: (ox + T.nenek) * s, y: (oy + T.dasar - 72) * s });

    /* Apa yang ada di titik layar (px terhadap kanvas): 'mimbar' | 'hero' | 'nenek' | nomor level | null */
    peta.di = function (px, py) {
      if (!T) return null; const x = px / s, y = py / s, u = x - ox, v = y - oy, dalam = (a, b, w, h) => u >= a && u < a + w && v >= b && v < b + h;
      if (dalam(T.mimbar[0] - 2, T.mimbar[1] - 4, 40, 46)) return "mimbar";
      if (dalam(T.nenek - 30, T.dasar - 70, 60, 72)) return "nenek";
      if (dalam(T.hero - 30, T.dasar - 66, 56, 68)) return "hero";
      for (const n of [1, 2, 3, 4]) { const [a, b] = T.level[n].lambang; if (Math.hypot(u - a, v - b) < 17) return n; }
      if (dalam(T.rumah[0], T.rumah[1] + 8, 148, 112)) return null;
      return kena[(y | 0) * W + (x | 0)] || null;
    };
    peta.sorot = n => { if (n !== sorot) { sorot = n || 0; akhir = -1; gambar(t); } };

    /* ---------- Gerak ---------- */
    const sel = (im, i, n, x, y) => { const w = im.width / n; g.drawImage(im, i * w, 0, w, im.height, Math.round(x), Math.round(y), w, im.height); };
    const PUTARAN = 6.4;   // detik per latihan: diam, tebas, tanggapan Nenek
    function latihan() {
      const k = Math.floor(t / PUTARAN), u = t % PUTARAN, salah = k % 3 === 1, v = u - 2.2;   // tebasan ke-2 dari tiap 3 terlalu jauh
      const mundur = salah && !tenang ? Math.max(0, Math.min(1, (u - 1.2) * 2, (PUTARAN - u) * 2)) * 14 : 0;
      const f = v >= 0 && v < 0.81 && !tenang ? Math.floor(v / 0.09) : -1, kenaBoneka = !salah && v >= 0.36 && v < 0.75 && !tenang;
      const tanggap = v > 0.9 && v < 3.4 && !tenang;
      const nenek = tanggap ? (salah ? 3 : 4) : u % 3.1 < 0.15 && !tenang ? 1 : u < 1 ? 5 : u < 2.2 ? 2 : 0;
      return { f, mundur, kenaBoneka, nenek, kata: tanggap ? (salah ? "salah" : "benar") : null, k };
    }
    function gambar(waktu) {
      if (!T) return; t = waktu; const L = latihan(), X = x => ox + x, Y = y => oy + y;
      g.imageSmoothingEnabled = false; g.drawImage(langit, 0, 0);
      for (let i = 0; i < 3; i++) sel(gbr.awan, i, 4, ((i * 0.37 * (W + 40) + t * (1.5 + i * 0.5)) % (W + 40)) - 38, Y(4 + i * 13) - (oy >> 1));
      T.asapGunung.forEach(([x, y], i) => { const q = tenang ? 2 : Math.floor(t * 1.6 + i * 2) % 6; if (q < 4) sel(gbr.asap, q, 4, X(x) - 14, Y(y) - 21 - q); });
      g.drawImage(tanah, 0, 0);
      if (sorot) g.drawImage(buatSorotan(sorot), 0, 0);
      g.drawImage(depan, 0, 0);
      if (!tenang) sel(gbr["asap-kecil"], Math.floor(t * 1.5) % 4, 4, X(T.asap[0]) - 17, Y(T.asap[1]) - 33);
      for (const n of [4, 3, 2, 1]) {
        const [x, y] = T.level[n].lambang, st = opsi.status(n);
        if (st === "berikut" || n === sorot) sel(gbr.cincin, tenang ? 1 : Math.floor(t * 4) % 4, 4, X(x) - 22, Y(y) + 2);
        if (st === "segera") { g.filter = "grayscale(.8) brightness(.6)"; } g.drawImage(gbr["lambang-" + n], X(x) - 12, Y(y) - 12); g.filter = "none";
        if (st === "segera") g.drawImage(gbr.gembok, X(x) - 7, Y(y) - 9);
        if (st === "selesai") { const c = DAFTAR.CRYSTAL[n - 1]; if (c) g.drawImage(gbr.crystal, GearParabola.CRYSTAL[c.gear].f * 16, 0, 16, 24, X(x) + 3, Y(y) - 27, 16, 24); }
      }
      sel(gbr.rumah, 0, 2, X(T.rumah[0]), Y(T.rumah[1]));
      g.drawImage(gbr.mimbar, X(T.mimbar[0]), Y(T.mimbar[1]));
      if (T.rak) g.drawImage(gbr.rak, X(T.rak[0]), Y(T.rak[1]));
      sel(gbr.boneka, L.kenaBoneka ? 1 : 0, 2, X(T.boneka) - 16, Y(T.dasar) - 61);
      sel(gbr["nenek-duduk"], L.nenek, 6, X(T.nenek) - 36, Y(T.dasar) - 68);
      sel(L.f < 0 ? gbr.diam : gbr.tebas, L.f < 0 ? (tenang ? 0 : Math.floor(t * 4) % 4) : L.f, L.f < 0 ? 4 : 9, X(T.hero) - 96 - L.mundur, Y(T.dasar) - 115);
      if (opsi.kata) opsi.kata(L.kata, L.k);
    }
    /* 12 gambar per detik cukup untuk piksel; berhenti sendiri saat tab tidak terlihat. */
    peta.jalankan = () => { const t0 = performance.now(); (function putar(now) { const q = Math.floor((now - t0) / 83); if (q !== akhir && !(tenang && akhir >= 0) && !(opsi.jeda && opsi.jeda())) { akhir = q; gambar((now - t0) / 1000); } requestAnimationFrame(putar); })(t0); };
    peta.gambar = gambar;
    return peta;
  };
})();
