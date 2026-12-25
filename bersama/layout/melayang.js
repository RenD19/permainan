/* HITUNG CEPAT MELAYANG (layout "melayang", layar lebar): kotaknya berdiri di bawah kaki petarung, bukan di panel.
   Selama soal tampil, panel disembunyikan dan gambar tanah diteruskan sampai tepi bawah layar. Kode soal tidak perlu tahu letaknya.
   Tiap level memasangnya di duel-…/melayang.js:
     const letakMelayang = Layang.pasang({ ... });   // lalu dipanggil tiap gambar(); hanya bekerja bila ada yang berubah
   Pilihan:
     kotak      elemen yang melayang; wadah = elemen yang tepi bawahnya diisi tanah
     soal()     penanda soal hitung cepat yang sedang tampil (objek baru tiap soal), atau null
     tengah()   x dunia di tengah petarung, dibaca sekali per soal supaya tombol tidak lari saat disentuh
     X(x), lantai()  x dunia dan garis lantai → px CSS dari sudut kiri atas arena
     tanah(b, w, h, skala)  menggambar terusan tanah; (0, 0) = tepi bawah arena, satuan piksel kanvas arena
     kunci()    teks yang berubah bila tanah perlu digambar ulang; redup() = filter CSS (boleh kosong)
     arena()    kotak arena {left, right, top, bottom} dalam px CSS; bawaannya seluruh kanvas */
const Layang = (() => {
  'use strict';
  const LEBAR = matchMedia('(orientation: landscape) and (min-height: 581px) and (min-width: 1000px)');   // sama dengan @media di layar-lebar.css
  const JARAK = 40;   // px di bawah garis lantai: angka sumbu x tetap terbaca
  function pasang({ kanvas, kotak, wadah, induk, soal, tengah, X, lantai, tanah, kunci, redup = () => '', arena = () => kanvas.getBoundingClientRect() }) {
    const T = document.createElement('canvas'); T.id = 'tanahBawah'; T.setAttribute('aria-hidden', 'true'); induk.append(T); kotak.classList.add('kotak-layang');
    let kini = null, x0 = 0, lama = '';
    function letak() {
      const s = LEBAR.matches && Setelan.nilai('layout') === 'melayang' ? soal() : null;
      document.body.classList.toggle('layang', !!s);
      if (!s || !kanvas.width) { kini = null; lama = ''; return; }
      if (s !== kini) { kini = s; x0 = tengah(); lama = ''; }
      const c = arena(), tinggi = kotak.offsetHeight, L = kotak.offsetWidth / 2 + 14, bawah = wadah.getBoundingClientRect().bottom, k = [x0, X(x0), lantai(), tinggi, c.left, c.right, c.bottom, bawah, innerHeight, kanvas.width, kunci()].join();
      T.style.filter = redup(); if (k === lama) return; lama = k;
      const x = Math.max(c.left + L, Math.min(c.right - L, c.left + X(x0))), y = Math.min(c.top + lantai() + JARAK, innerHeight - 14 - tinggi);
      kotak.style.setProperty('--lx', Math.round(x) + 'px'); kotak.style.setProperty('--ly', Math.round(y) + 'px');
      const a = induk.getBoundingClientRect(), g = getComputedStyle(T), tepi = parseFloat(g.borderLeftWidth), atas = c.bottom - 1, skala = kanvas.width / (c.right - c.left), w = Math.round((c.right - c.left) * skala), h = Math.max(1, Math.round((bawah - atas - tepi) * skala));
      Object.assign(T.style, { left: c.left - tepi - a.left + 'px', top: atas - a.top + 'px', width: c.right - c.left + 2 * tepi + 'px', height: bawah - atas + 'px' });
      T.width = w; T.height = h; const b = T.getContext('2d'); b.imageSmoothingEnabled = false; tanah(b, w, h, skala);
      const kabut = b.createLinearGradient(0, 0, 0, h); kabut.addColorStop(0, 'rgba(12, 16, 20, 0)'); kabut.addColorStop(1, 'rgba(12, 16, 20, 0.55)'); b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = kabut; b.fillRect(0, 0, w, h);
    }
    new MutationObserver(letak).observe(kotak, { childList: true, subtree: true }); addEventListener('resize', () => { lama = ''; letak(); });
    return letak;
  }
  /* Mengulang gambar im mendatar mulai dari x (piksel gambar), dengan tepi atas di y. */
  function ubin(b, im, x, y, w, skala = 1) { const l = Math.round(im.naturalWidth * skala), t = Math.round(im.naturalHeight * skala); if (l && t) for (let p = -(((Math.round(x) % l) + l) % l); p < w; p += l) b.drawImage(im, p, y, l, t); return t; }
  return { pasang, ubin };
})();
