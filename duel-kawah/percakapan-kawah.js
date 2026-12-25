/* Panggung percakapan Level 4. Kanvas arena di sini berukuran tetap (562×432 di tengah kanvas), jadi saat percakapan isinya disalin ke kanvas
   selebar layar: kedua tokoh muat, latar gunung diteruskan ke kiri dan kanan, langit ke atas, lava ke bawah.
   await PercakapanKawah.putar(id, saat, { cv, latar, M, luar, letak: () => ({ hero, lawan, kaki, geser }) })
     luar() = piksel gambar tambahan di kiri arena yang dilebarkan.
     letak dalam piksel gambar: x pendekar, x lawan, y telapak pendekar, geseran latar. true = baru saja tampil. */
'use strict';
const PercakapanKawah = {
  async putar(id, saat, { cv, latar, M, luar = () => 0, letak }) {
    if (!Percakapan.boleh(id, saat)) return false;
    const panggung = document.createElement('div'), k = document.createElement('canvas'), g = k.getContext('2d'), W = 562, H = 432; let jam = 0;
    k.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;max-height:none;border:0;outline:0'; panggung.append(k); document.body.append(panggung);
    const gambar = () => {
      jam = requestAnimationFrame(gambar); const w = panggung.clientWidth, h = panggung.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
      if (k.width !== Math.round(w * dpr) || k.height !== Math.round(h * dpr)) { k.width = Math.round(w * dpr); k.height = Math.round(h * dpr); }
      const { hero, lawan, kaki, geser } = letak(), tegak = h > w, s = Math.min(h * (tegak ? .62 : .66) / kaki, w * .96 / (Math.abs(hero - lawan) + 130)), tengah = (hero + lawan) / 2;
      const x0 = Math.round(w / 2 - tengah * s), y0 = Math.round(h * (tegak ? .64 : .66) - kaki * s), l = W * s, t = H * s;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false;
      const d = ((Math.round(geser) % (2 * W)) + 2 * W) % (2 * W) - 2 * W, dari = Math.floor((-x0 / s - d) / W), sampai = Math.ceil(((w - x0) / s - d) / W);
      for (let i = dari; i < sampai; i++) {   // latar bergantian dicerminkan, sama seperti latar() di index.html
        const x = x0 + (d + i * W) * s, ubin = (sy, st, y, tt) => { g.save(); if (i & 1) { g.translate(x + l, 0); g.scale(-1, 1); } else g.translate(x, 0); g.drawImage(latar, 0, sy, W, st, 0, y, l + 1, tt); g.restore(); };
        if (y0 > 0) ubin(0, 1, 0, y0 + 1); ubin(0, H, y0, t); if (y0 + t < h) ubin(H - 1, 1, y0 + t - 1, h - y0 - t + 1);
      }
      g.drawImage(cv, luar() * M, 0, W * M, H * M, x0, y0, l, t);
    };
    gambar(); try { return await Percakapan.adegan(id, saat, { arena: panggung }); } finally { cancelAnimationFrame(jam); panggung.remove(); }
  },
};
