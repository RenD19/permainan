/* QTE MELAYANG (layar lebar): kotak hitung cepat berdiri di bawah kaki kedua petarung, bukan di panel.
   Selama soal tampil, panel disembunyikan dan gambar tanah diteruskan sampai tepi bawah layar.
   Gaya kotak: body.layang di index.html. tanyaHitung (pertarungan.js) tidak perlu tahu letaknya. */
const LAYAR_LEBAR = matchMedia('(orientation: landscape) and (min-height: 581px) and (min-width: 1000px)');   // sama dengan @media di index.html
const LY = { kanvas: document.createElement('canvas'), waktu: null, x: 0, kunci: '' };
LY.kanvas.id = 'tanahBawah'; LY.kanvas.setAttribute('aria-hidden', 'true'); document.querySelector('.app').append(LY.kanvas);
function letakMelayang() {   // dipanggil saat isi panel berubah dan tiap gambar(); hanya bekerja bila ada yang berubah
  const w = LAYAR_LEBAR.matches && isi.querySelector('.waktu');
  document.body.classList.toggle('layang', !!w);
  if (!w || !W) { LY.waktu = null; LY.kunci = ''; return; }
  const c = cv.getBoundingClientRect(), H2 = isi.offsetHeight, L2 = isi.offsetWidth / 2 + 14;
  if (w !== LY.waktu) { LY.waktu = w; LY.x = G.ult ? G.hero.x : (G.hero.x + G.gob.x) / 2; LY.kunci = ''; }   // dikunci per soal: tombol tidak lari saat disentuh. ULTIMATE: di bawah pendekar
  const k = [LY.x, H2, G.latarX, W, H, oy, sk, c.top, innerHeight, G.tempat, !!latar].join(); LY.kanvas.style.filter = G.bt ? 'brightness(.45)' : '';
  if (k === LY.kunci) return; LY.kunci = k;
  const x = Math.max(c.left + L2, Math.min(c.right - L2, c.left + SX(LY.x) / DPR)), y = Math.min(c.top + SY(0) / DPR + 40, innerHeight - 14 - H2);
  isi.style.setProperty('--lx', Math.round(x) + 'px'); isi.style.setProperty('--ly', Math.round(y) + 'px');
  tanahBawah(c);
}
function tanahBawah(c) {
  const T = LY.kanvas, a = T.parentElement.getBoundingClientRect(), bawah = isi.parentElement.getBoundingClientRect().bottom, atas = c.bottom - 1;
  Object.assign(T.style, { left: c.left - 3 - a.left + 'px', top: atas - a.top + 'px', width: c.width + 6 + 'px', height: bawah - atas + 'px' });
  T.width = W; T.height = Math.max(1, Math.round((bawah - atas - 3) * DPR)); const b = T.getContext('2d'), kabut = b.createLinearGradient(0, 0, 0, T.height); b.imageSmoothingEnabled = false;
  if (G.tempat === 'halaman') { const w = latar && latar.getContext('2d').getImageData(0, H - 1, 1, 1).data; b.fillStyle = w ? `rgb(${w[0]}, ${w[1]}, ${w[2]})` : '#603d28'; b.fillRect(0, 0, W, T.height); }
  else {   // hutan: sambungan gambar tanah, lalu bagian bawah tanah (sama dengan buatLapis di hutan.js)
    const s = sk / SATUAN_ART, tanah = HUTAN['hutan-tanah'], dalam = HUTAN['latar-bawah-tanah'], t = Math.round(tanah.naturalHeight * s), y0 = Math.round(SY(0) - PERMUKAAN * s) - H + Math.round(DPR);
    const ubin = (im, y) => { const w = Math.round(im.naturalWidth * s), h = Math.round(im.naturalHeight * s); if (w && h) for (let x = -Math.round(((G.latarX * sk) % w + w) % w); x < W; x += w) b.drawImage(im, x, y, w, h); return h; };
    b.fillStyle = '#423134'; b.fillRect(0, 0, W, T.height);
    for (let y = y0 + t - 1; y < T.height;) { const h = ubin(dalam, y); if (!h) break; y += h; }
    ubin(tanah, y0);
  }
  kabut.addColorStop(0, 'rgba(12, 16, 20, 0)'); kabut.addColorStop(1, 'rgba(12, 16, 20, 0.55)'); b.fillStyle = kabut; b.fillRect(0, 0, W, T.height);
}
new MutationObserver(letakMelayang).observe(isi, { childList: true, subtree: true });
