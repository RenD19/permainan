/* ===== Rune hadiah level (pixel art prosedural, tanpa gambar luar) =====
   Satu rune per level, sesuai lore Negeri Lengkara:
     tutorial → Pathfinder Seal (segel di sampul Jurnal Petualang dari Nenek Parabela)
     level1   → Direction Stone (tanda a)          · Kepala Goblin Grakka
     level2   → Root Stone (akar + sumbu simetri)   · Raja Kobold Garrak
     level3   → Vertex Stone (puncak (h, k))        · Griffin Sang Bayu Emas
     final    → Quadratic Codex (ketiga batu menyatu, bentuk umum)
   Tiap rune menggambar ide kunci levelnya sebagai glyph, jadi koleksi rune = ringkasan materi.

   Tiga gaya:
     "a" Prasasti : lempeng batu, glyph terpahat lalu menyala warna rune.
     "b" Kristal  : permata dengan potongan berbeda per rune, glyph cahaya putih.
     "c" Keping   : keping-keping cakram Codex; tiap rune satu keping, final = cakram utuh.

   Pakai: RuneArt.render(id, gaya, opsi) → <canvas> berukuran RuneArt.ukuran(gaya).
   opsi: { terkunci, jejak (0..1, glyph tergambar sebagian), cahaya (0..1), kilau (detik, atau null), tanpaBayangan, ukuran (piksel, bawaan 32 / 48) } */
(function (global) {
  const RUNES = [
    { id: "tutorial", nama: "Pathfinder Seal", sebutan: "Segel Pathfinder", dari: "Nenek Parabela · Desa Lembah Lengkung",
      ide: "Path dibaca dari tiga titik: pijakan, puncak, dan titik mendarat.", rumus: "pijak → puncak → darat",
      w: { d: "#1d5a53", m: "#3fa595", l: "#9fe8dc" } },
    { id: "level1", nama: "Direction Stone", sebutan: "Batu Arah", dari: "Kepala Goblin Grakka · Hutan Perbatasan",
      ide: "Tanda a menentukan arah buka: a < 0 bukit (lompat), a > 0 lembah (gali).", rumus: "a < 0 ∩   ·   a > 0 ∪",
      w: { d: "#7a2418", m: "#d9503b", l: "#ffb29e" } },
    { id: "level2", nama: "Root Stone", sebutan: "Batu Akar", dari: "Raja Kobold Garrak · Sarang Kobold",
      ide: "Dua akar p dan q; puncak ada di sumbu simetri x = (p + q) : 2.", rumus: "y = a(x − p)(x − q)",
      w: { d: "#6b3d16", m: "#cc8434", l: "#ffd690" } },
    { id: "level3", nama: "Vertex Stone", sebutan: "Batu Puncak", dari: "Griffin Sang Bayu Emas · Puncak Griffin",
      ide: "Puncak (h, k): k adalah ketinggian maksimum, pijakan boleh di lereng.", rumus: "y = a(x − h)² + k",
      w: { d: "#22457a", m: "#5b9fe8", l: "#d4eaff" } },
    { id: "final", nama: "Quadratic Codex", sebutan: "Codex Kuadrat", dari: "Kawah Mahkota · Ren",
      ide: "Tiga batu menyatu: tiga titik menentukan a, b, dan c.", rumus: "y = ax² + bx + c",
      w: { d: "#6e520c", m: "#e0b632", l: "#fff3a8" } }
  ];
  const IDX = Object.fromEntries(RUNES.map((r, i) => [r.id, i]));

  /* ---------- Glyph (koordinat satuan, y ke atas, kira-kira dalam [-1, 1]) ---------- */
  const curve = (f, x0, x1, dash) => ({ k: "curve", f, x0, x1, dash });
  const line = (x0, y0, x1, y1, dash) => ({ k: "line", x0, y0, x1, y1, dash });
  const dot = (x, y, big, warna) => ({ k: "dot", x, y, big, warna });
  const star = (x, y) => ({ k: "star", x, y });
  const GLYPH = {
    // pijakan → puncak → mendarat (tutorial: membaca Path)
    tutorial: [dot(-0.85, -0.55, 1), curve(x => 0.55 - 1.1 * x * x * 1.0 + 0.0, -0.85, 0.85, 2), star(0, 0.72), dot(0.85, -0.55, 1)],
    // bukit dan lembah dengan titik yang sama: tanda a dibalik
    level1: [line(-1, 0, 1, 0, 1), curve(x => 0.75 * (1 - (x + 0.48) ** 2 / 0.2304), -0.96, 0), curve(x => -0.75 * (1 - (x - 0.48) ** 2 / 0.2304), 0, 0.96)],
    // sumbu x, dua akar, lengkung lewat akar, sumbu simetri putus-putus
    // (lembah di bawah tanah, seperti terowongan kobold)
    level2: [line(-1, 0.4, 1, 0.4), curve(x => 0.4 - 1.25 * (1 - x * x / 0.4225), -0.65, 0.65), line(0, 0.55, 0, 0.95), dot(-0.65, 0.4, 1), dot(0.65, 0.4, 1)],
    // puncak bintang, garis ketinggian maksimum, pijakan di lereng (tidak di y = 0)
    level3: [line(-1, 0.55, 1, 0.55, 2), curve(x => 0.55 - 1.5 * (x - 0.1) * (x - 0.1), -0.75, 0.85), dot(-0.75, -0.6, 1), star(0.1, 0.55)],
    // tiga titik menentukan satu Path (a, b, c)
    final: [curve(x => 0.6 - 1.15 * (x + 0.15) * (x + 0.15), -0.95, 0.85), dot(-0.75, 0.6 - 1.15 * 0.36, 1, "level1"), dot(-0.15, 0.6, 1, "level3"), dot(0.55, 0.6 - 1.15 * 0.49, 1, "level2")]
  };

  // Ubah glyph menjadi daftar piksel berurutan (urutan = urutan tergambar saat animasi jejak).
  function glyphPixels(id, cx, cy, r) {
    const out = [], seen = new Map();
    const P = (u, v) => [Math.round(cx + u * r - 0.5), Math.round(cy - v * r - 0.5)];
    const add = (x, y, kind) => { const key = x + "," + y; if (!seen.has(key)) { seen.set(key, out.length); out.push([x, y, kind]); } else if (kind !== "l") out[seen.get(key)][2] = kind; };
    for (const g of GLYPH[id]) {
      if (g.k === "curve" || g.k === "line") {
        const n = Math.max(24, Math.ceil(r * 8));
        let step = 0, last = null;
        for (let i = 0; i <= n; i++) {
          const s = i / n;
          const u = g.k === "curve" ? g.x0 + (g.x1 - g.x0) * s : g.x0 + (g.x1 - g.x0) * s;
          const v = g.k === "curve" ? g.f(u) : g.y0 + (g.y1 - g.y0) * s;
          const [x, y] = P(u, v);
          const key = x + "," + y;
          if (key === last) continue;
          last = key; step++;
          if (g.dash && (step % (g.dash * 2)) >= g.dash) continue;
          add(x, y, "l");
        }
      } else if (g.k === "dot") {
        const [x, y] = P(g.x, g.y);
        const pts = g.big && r >= 7 ? [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [2, 0], [0, 2], [1, -1], [-1, 1], [2, 1], [1, 2]].filter(([a, b]) => !((a === -1 || a === 2) && (b === -1 || b === 2))) : [[0, 0], [1, 0], [0, 1], [1, 1]];
        pts.forEach(([a, b]) => add(x + a, y + b, g.warna ? "dot:" + g.warna : "dot"));
      } else if (g.k === "star") {
        const [x, y] = P(g.x, g.y);
        [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0, -2], [2, 0], [-2, 0], [0, 2]].slice(0, r >= 7 ? 9 : 5).forEach(([a, b]) => add(x + a, y + b, "star"));
      }
    }
    return out;
  }

  /* ---------- Bentuk per gaya: fungsi (nx, ny) → nada "l" | "m" | "d" | null (ny ke bawah) ---------- */
  function poly(pts) {
    return (x, y) => {
      let r = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    };
  }
  const reg = (n, rad, rot, sx) => Array.from({ length: n }, (_, i) => { const a = rot + i * 2 * Math.PI / n; return [Math.cos(a) * rad * (sx || 1), Math.sin(a) * rad]; });
  const scale = (pts, k) => pts.map(([x, y]) => [x * k, y * k]);
  const KRISTAL = {
    tutorial: reg(8, 0.86, Math.PI / 8),
    level1: [[0, -0.98], [0.66, 0], [0, 0.98], [-0.66, 0]],
    level2: reg(6, 0.92, 0, 0.98),
    level3: [[0, -0.98], [0.86, -0.22], [0.58, 0.9], [-0.58, 0.9], [-0.86, -0.22]],
    final: reg(12, 0.96, Math.PI / 12)
  };
  // sektor keping (sudut matematika, y ke atas)
  const KEPING = { level1: [90, 210], level2: [210, 330], level3: [330, 450] };
  const HUB = 0.34;

  function bentuk(gaya, id) {
    if (gaya === "a") {
      return (nx, ny) => {
        if (Math.abs(nx) > 0.66 || ny > 0.86 || ny < -0.98) return null;
        if (ny < -0.32 && (nx * nx) / (0.66 * 0.66) + ((ny + 0.32) ** 2) / (0.66 * 0.66) > 1) return null;
        if (ny > 0.74 && Math.abs(nx) > 0.58) return null;   // sudut bawah membulat
        const tepiKiri = nx < -0.5 || (ny < -0.32 && nx < 0 && (nx * nx) / 0.3 + ((ny + 0.32) ** 2) / 0.3 > 0.82 * 1.45);
        if (nx > 0.5 || ny > 0.66) return "d";
        if (tepiKiri || ny < -0.86) return "l";
        return "m";
      };
    }
    if (gaya === "b") {
      const luar = poly(KRISTAL[id]), dalam = poly(scale(KRISTAL[id], 0.56));
      return (nx, ny) => {
        if (!luar(nx, ny)) return null;
        if (dalam(nx, ny)) return "t";          // bidang tengah (table)
        const a = Math.atan2(ny, nx);           // arah faset
        if (a < -Math.PI / 2 - 0.3 || a > Math.PI - 0.6 || (a < -0.9 && a > -Math.PI / 2 - 0.3 && nx < 0.1)) return "l";
        if (a > 0.25 && a < Math.PI - 0.6) return "d";
        return "m";
      };
    }
    // gaya c: keping cakram
    return (nx, ny) => {
      const rr = Math.hypot(nx, ny);
      if (rr > 0.96) return null;
      const ang = ((Math.atan2(-ny, nx) * 180 / Math.PI) + 360) % 360;
      const sec = rr < HUB ? "tutorial" : Object.keys(KEPING).find(k => { const [a0, a1] = KEPING[k]; const A = ang < a0 ? ang + 360 : ang; return A >= a0 && A < a1; });
      if (id !== "final" && sec !== id) return rr > 0.9 || Math.abs(rr - HUB) < 0.04 ? "g" : "x"; // bayangan cakram
      // celah antar keping
      const nearSeam = rr >= HUB && Object.values(KEPING).some(([a0]) => { const d = Math.abs(((ang - a0 + 540) % 360) - 180); return d * Math.PI / 180 * rr < 0.05; });
      if (Math.abs(rr - HUB) < 0.045 || nearSeam) return id === "final" ? "seam" : null;
      if (rr > 0.84 || (rr < HUB && rr > HUB - 0.08)) return ny < 0 ? "l" : "d";
      return "m:" + sec;
    };
  }

  const STONE = { l: "#a9ada8", m: "#7c807d", d: "#4d514e", groove: "#2c2f2e" };
  const ukuran = gaya => gaya === "c" ? 48 : 32;
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")"; };

  function render(id, gaya, opsi, kanvas) {
    opsi = opsi || {};
    const S = opsi.ukuran || ukuran(gaya), R = RUNES[IDX[id]];
    const c = kanvas || document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d");
    g.clearRect(0, 0, S, S);
    const terkunci = !!opsi.terkunci, cahaya = opsi.cahaya == null ? (terkunci ? 0 : 0.6) : opsi.cahaya;
    const jejak = terkunci ? 0 : (opsi.jejak == null ? 1 : opsi.jejak);
    const half = S / 2, span = S / 2 - 2;
    const f = bentuk(gaya, id);
    const tone = new Array(S * S).fill(null);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) tone[y * S + x] = f((x + 0.5 - half) / span, (y + 0.5 - half) / span);
    const isIn = (x, y) => x >= 0 && y >= 0 && x < S && y < S && tone[y * S + x] && tone[y * S + x] !== "x" && tone[y * S + x] !== "g";
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };

    // pendar di luar bentuk
    if (cahaya > 0) {
      g.globalAlpha = 0.55 * cahaya;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (isIn(x, y)) continue;
        let near = false;
        for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 2 && isIn(x + dx, y + dy)) { near = true; break; }
        if (near) px(x, y, R.w.m);
      }
      g.globalAlpha = 1;
    }
    // bayangan cakram (gaya c); opsi.tanpaBayangan untuk menumpuk keping di satu kanvas
    if (!opsi.tanpaBayangan) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const t = tone[y * S + x];
      if (t === "g") px(x, y, "#2f4c53");
      else if (t === "x") px(x, y, "#1a2c31");
    }
    // garis luar
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (isIn(x, y)) continue;
      if (isIn(x - 1, y) || isIn(x + 1, y) || isIn(x, y - 1) || isIn(x, y + 1)) px(x, y, terkunci ? "#2f4c53" : (cahaya > 0.3 && gaya !== "a" ? R.w.d : "#000"));
    }
    // isi
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let t = tone[y * S + x];
      if (!t || t === "x" || t === "g") continue;
      let col;
      if (terkunci) col = t === "l" ? "#2a454b" : t === "d" ? "#162629" : "#1f363c";
      else if (gaya === "a") col = STONE[t] || STONE.m;
      else if (gaya === "b") col = t === "t" ? mix(R.w.m, R.w.l, 0.25) : R.w[t];
      else {
        if (t === "seam") col = R.w.d;
        else if (t.startsWith("m:")) { const W = RUNES[IDX[t.slice(2)]].w; col = id === "final" ? mix(W.m, "#e0b632", 0.15) : W.m; }
        else { const sec = id; col = id === "final" ? (t === "l" ? "#fff3a8" : "#b38a1a") : RUNES[IDX[sec]].w[t]; }
      }
      px(x, y, col);
    }
    // retakan & lumut batu (gaya a)
    if (gaya === "a") {
      const k = S / 32;  // retakan dan lumut mengikuti ukuran
      [[8, 24], [9, 25], [9, 26], [23, 9], [22, 10], [22, 11], [21, 11]].forEach(([x, y]) => { x = Math.round(x * k); y = Math.round(y * k); if (isIn(x, y)) px(x, y, terkunci ? "#162629" : STONE.d); });
      if (!terkunci) [[7, 27], [8, 27], [9, 28], [24, 27], [25, 26]].forEach(([x, y]) => isIn(x, y) && px(x, y, "#5d7d47"));
    }
    // glyph
    if (!terkunci || gaya === "a") {
      const glyphs = [];
      if (gaya === "c" && id !== "final") {
        let cx = half, cy = half, r = span * 0.2;
        if (id !== "tutorial") { const [a0, a1] = KEPING[id]; const am = (a0 + a1) / 2 * Math.PI / 180; cx = half + Math.cos(am) * span * 0.62; cy = half - Math.sin(am) * span * 0.62; r = span * 0.24; }
        glyphs.push([id, cx, cy, r]);
      } else if (gaya === "c") {
        glyphs.push(["tutorial", half, half, span * 0.2]);
        for (const k of Object.keys(KEPING)) { const [a0, a1] = KEPING[k]; const am = (a0 + a1) / 2 * Math.PI / 180; glyphs.push([k, half + Math.cos(am) * span * 0.62, half - Math.sin(am) * span * 0.62, span * 0.24]); }
      } else glyphs.push([id, half, half + (gaya === "a" ? span * 0.08 : 0), span * (gaya === "a" ? 0.46 : 0.5)]);
      for (const [gid, cx, cy, r] of glyphs) {
        const pts = glyphPixels(gid, cx, cy, r);
        const W = RUNES[IDX[gid]].w;
        const nShow = terkunci ? pts.length : Math.round(pts.length * jejak);
        // alur pahatan di batu terlihat lebih dulu (gaya a), lalu menyala mengikuti jejak
        if (gaya === "a") pts.forEach(([x, y]) => isIn(x, y) && px(x, y, terkunci ? "#13201f" : STONE.groove));
        if (terkunci) continue;
        const dark = gaya === "a" ? STONE.groove : W.d;
        for (let i = 0; i < nShow; i++) {
          const [x, y] = pts[i];
          if (gaya !== "a") [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const X = x + a, Y = y + b; if (isIn(X, Y) && !pts.some(p => p[0] === X && p[1] === Y)) px(X, Y, dark); });
        }
        for (let i = 0; i < nShow; i++) {
          const [x, y, kind] = pts[i];
          const col = kind.startsWith("dot:") ? RUNES[IDX[kind.slice(4)]].w.m : gaya === "b" ? (kind === "l" ? "#fffdf2" : W.l) : (kind === "star" ? "#fff6c8" : kind === "dot" ? "#ffffff" : W.l);
          px(x, y, col);
        }
        // ujung jejak bercahaya
        if (nShow > 0 && nShow < pts.length) { const [x, y] = pts[nShow - 1]; g.fillStyle = "#fff"; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
      }
    }
    // kilau diagonal yang lewat
    if (!terkunci && opsi.kilau != null) {
      const pos = ((opsi.kilau % 2.4) / 1.0) * (S * 2.4) - S * 0.6;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (!isIn(x, y)) continue;
        const d = x + y - pos;
        if (d >= 0 && d < 3) { g.globalAlpha = d < 1.5 ? 0.6 : 0.3; px(x, y, "#ffffff"); }
      }
      g.globalAlpha = 1;
    }
    return c;
  }

  global.RuneArt = { RUNES, IDX, render, ukuran, GAYA: { a: "Prasasti", b: "Kristal", c: "Keping Codex" } };
})(typeof window !== "undefined" ? window : globalThis);
