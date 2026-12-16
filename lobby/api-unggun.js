/* ===== Tiga rancangan api unggun tampak atas (2.5D, pandangan 3/4) =====
   ApiUnggun.gambar(g, x, y, t, jenis, opsi)  → menggambar api berpusat di (x, y) = titik tengah lingkar di tanah.
   jenis: "batu"     Lingkar Batu   — batu melingkar, kayu bersilang, api jingga.
          "rune"     Tungku Rune    — enam tugu batu berpahat glyph; tugu menyala warna rune yang sudah dimiliki
                                      (opsi.rune = daftar id rune), api berubah dari biru-hijau ke emas saat Codex utuh.
          "parabola" Anglo Parabola — mangkuk besi berkaki tiga; percikan terbang melengkung (parabola) lalu jatuh.
   opsi.cahaya (bawaan true) menggambar pendar di tanah. Pemakaian kanvas kecil (±320×200) lalu diperbesar CSS. */
(function (global) {
  const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const WARNA_RUNE = { tutorial: "#9fe8dc", level1: "#ffb29e", level2: "#ffd690", level3: "#d4eaff", final: "#fff3a8" };

  function px(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function pendar(g, x, y, t, warna, skala) {
    const f = 1 + Math.sin(t * 9) * 0.04 + Math.sin(t * 23) * 0.03;
    [[84, .07], [60, .08], [38, .1], [20, .13]].forEach(([r, a]) => { g.globalAlpha = a; g.fillStyle = warna; g.beginPath(); g.ellipse(x, y, r * f * skala, r * 0.5 * f * skala, 0, 0, 7); g.fill(); });
    g.globalAlpha = 1;
  }
  // lidah api: kolom-kolom piksel bergelombang, warna dari luar ke inti
  function lidah(g, x, y, t, lebar, tinggi, warna) {
    for (let c = -lebar; c <= lebar; c++) {
      const base = tinggi * (1 - Math.abs(c) / (lebar + 1.5)), n = Math.sin(t * 11 + c * 1.7) * 2.2 + Math.sin(t * 17 + c) * 1.4;
      const h = Math.max(2, base + n);
      for (let k = 0; k < warna.length; k++) {
        const batas = lebar - k * (lebar / warna.length) * 0.9;
        if (Math.abs(c) > batas) continue;
        const hh = h * (1 - k * 0.18); if (hh > 0) px(g, x + c, y - hh, 1, hh, warna[k]);
      }
    }
  }
  function percikNaik(g, x, y, t, n, warna) {
    for (let i = 0; i < n; i++) {
      const p = ((t * 0.6 + rnd(i)) % 1), sx = x + Math.sin(i * 3 + t * 2) * (3 + p * 9), sy = y - 10 - p * 60;
      g.globalAlpha = 1 - p; px(g, sx, sy, 1, 1, p < .5 ? warna[0] : warna[1]); g.globalAlpha = 1;
    }
  }

  function batu(g, x, y, t, o) {
    if (o.cahaya !== false) pendar(g, x, y, t, "#ffb347", 1);
    // batu bagian belakang (di atas layar) digambar dulu, lalu kayu + api, lalu batu depan
    const batuKe = (depan) => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, bx = x + Math.cos(a) * 13, by = y + Math.sin(a) * 6.5; if ((Math.sin(a) > 0) !== depan) continue; px(g, bx - 3, by - 3, 6, 5, "#1a1626"); px(g, bx - 2, by - 3, 4, 4, i % 2 ? "#767d8a" : "#8b92a0"); px(g, bx - 2, by - 3, 4, 1, "#aab0bc"); } };
    batuKe(false);
    px(g, x - 9, y - 2, 18, 4, "#1a1626"); px(g, x - 8, y - 2, 16, 3, "#6b4428"); px(g, x - 3, y - 5, 6, 9, "#1a1626"); px(g, x - 2, y - 5, 4, 8, "#8a5a36");
    px(g, x - 8, y - 2, 2, 3, "#c89a5a"); px(g, x + 6, y - 2, 2, 3, "#c89a5a");
    px(g, x - 6, y - 1, 12, 3, "#ff9a3c"); px(g, x - 4, y, 8, 1, "#ffe08a");     // bara
    lidah(g, x, y - 1, t, 6, 20, ["#b8321e", "#e0533f", "#f08a2c", "#ffc53d", "#fff2b0"]);
    batuKe(true);
    percikNaik(g, x, y, t, 8, ["#ffe08a", "#ff9a3c"]);
  }

  function rune(g, x, y, t, o) {
    const ada = o.rune || [], utuh = ada.includes("final");
    if (o.cahaya !== false) pendar(g, x, y, t, utuh ? "#ffd65c" : "#7fe0d0", 1);
    const ID = ["tutorial", "level1", "level2", "level3", "final", null];
    const tugu = (depan) => {
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + Math.PI / 6, bx = x + Math.cos(a) * 15, by = y + Math.sin(a) * 7.5;
        if ((Math.sin(a) > 0) !== depan) continue;
        const id = ID[i], nyala = id && ada.includes(id);
        px(g, bx - 3, by - 11, 7, 13, "#1a1626"); px(g, bx - 2, by - 10, 5, 11, "#6f7480"); px(g, bx - 2, by - 10, 5, 2, "#9aa0ac"); px(g, bx + 2, by - 8, 1, 9, "#565b66");
        // glyph pahatan: 3 piksel lengkung, menyala bila rune dimiliki
        const c = nyala ? WARNA_RUNE[id] : "#3e434c";
        px(g, bx - 1, by - 5, 1, 1, c); px(g, bx, by - 6, 1, 1, c); px(g, bx + 1, by - 5, 1, 1, c); px(g, bx - 1, by - 4, 1, 1, c); px(g, bx + 1, by - 4, 1, 1, c);
        if (nyala) { g.globalAlpha = 0.35 + 0.25 * Math.sin(t * 3 + i); px(g, bx - 3, by - 8, 7, 7, c); g.globalAlpha = 1; }
      }
    };
    tugu(false);
    px(g, x - 9, y - 3, 18, 6, "#1a1626"); px(g, x - 8, y - 3, 16, 5, "#3a3f48");                  // alas batu tungku
    px(g, x - 6, y - 2, 12, 3, utuh ? "#ffb03c" : "#3fd0c0");
    const w = utuh ? ["#b8321e", "#f08a2c", "#ffc53d", "#fff2b0", "#ffffff"] : ["#1d5a73", "#2f8fb0", "#4fd0d6", "#a8f0e8", "#ffffff"];
    lidah(g, x, y - 1, t, 5, 22, w);
    tugu(true);
    percikNaik(g, x, y, t, 8, utuh ? ["#fff3a8", "#ffb03c"] : ["#c8fff6", "#4fd0d6"]);
  }

  function parabola(g, x, y, t, o) {
    if (o.cahaya !== false) pendar(g, x, y, t, "#ffb347", 1);
    // kaki anglo + bayangan
    g.globalAlpha = .35; g.fillStyle = "#000"; g.beginPath(); g.ellipse(x, y + 3, 14, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    [[-9, 1], [9, 1], [0, 4]].forEach(([dx, dy]) => { px(g, x + dx - 1, y - 6 + dy, 3, 9, "#1a1626"); px(g, x + dx, y - 6 + dy, 1, 8, "#5d6470"); });
    // mangkuk berpenampang parabola: y = a(x)^2 di sisi, dari atas tampak elips bibir
    const by = y - 6;
    for (let c = -12; c <= 12; c++) { const d = Math.round(7 * (1 - (c * c) / 144)); px(g, x + c, by, 1, d + 2, "#1a1626"); px(g, x + c, by, 1, d + 1, Math.abs(c) < 4 ? "#6b7080" : c < 0 ? "#80869a" : "#525767"); }
    px(g, x - 12, by - 2, 25, 3, "#1a1626"); px(g, x - 11, by - 2, 23, 2, "#9aa0ac");                     // bibir mangkuk
    px(g, x - 10, by - 1, 21, 1, "#ff9a3c"); px(g, x - 7, by - 1, 15, 1, "#ffe08a");
    lidah(g, x, by - 1, t, 8, 20, ["#b8321e", "#e0533f", "#f08a2c", "#ffc53d", "#fff2b0"]);
    // percikan berlintasan parabola: keluar dari api, melengkung, jatuh ke tanah lalu padam
    for (let i = 0; i < 7; i++) {
      const per = 1.4 + rnd(i) * 0.8, p = ((t + rnd(i + 5) * per) % per) / per;
      const arah = rnd(i + 11) < .5 ? -1 : 1, jarak = 18 + rnd(i + 3) * 22, tinggi = 20 + rnd(i + 7) * 18;
      const sx = x + arah * jarak * p, ty0 = by - 8, ty1 = y + 2 + rnd(i) * 5;
      const sy = ty0 + (ty1 - ty0) * p - tinggi * 4 * p * (1 - p);
      if (p < 0.92) {
        // jejak titik-titik di belakang percikan
        for (let k = 1; k <= 3; k++) { const q = p - k * 0.04; if (q < 0) break; const qx = x + arah * jarak * q, qy = ty0 + (ty1 - ty0) * q - tinggi * 4 * q * (1 - q); g.globalAlpha = 0.5 - k * 0.12; px(g, qx, qy, 1, 1, "#ffb03c"); }
        g.globalAlpha = 1; px(g, sx, sy, 2, 2, "#ffe08a"); px(g, sx, sy, 1, 1, "#ffffff");
      } else { g.globalAlpha = (1 - p) / 0.08; px(g, sx - 1, ty1, 3, 1, "#ff9a3c"); g.globalAlpha = 1; }
    }
  }

  const JENIS = { batu, rune, parabola };
  global.ApiUnggun = {
    gambar(g, x, y, t, jenis, opsi) { (JENIS[jenis] || batu)(g, x, y, t, opsi || {}); },
    NAMA: { batu: "Lingkar Batu", rune: "Tungku Rune", parabola: "Anglo Parabola" },
    WARNA_PENDAR: { batu: "#ffb347", rune: "#7fe0d0", parabola: "#ffb347" }
  };
})(typeof window !== "undefined" ? window : globalThis);
