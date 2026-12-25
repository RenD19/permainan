/* BAR NYAWA + ANGKA DAMAGE, dipakai semua pertarungan (duel-pertama, duel-werewolf, duel-gunung, Co-op).
   - Pemain dan musuh biasa: bar kecil di atas sprite, digambar di kanvas. Kombo pemain (×n dan garis 8 ruas) menempel pada bar yang sama.
   - Boss: bar di antara baris atas dan arena, selebar arena, dengan garis di tiap batas fase.
   - Angka: satu angka per sasaran, tanpa simbol + atau −. Pukulan baru menggantikan angka sebelumnya. Hijau = pemulihan.

   const bar = BarNyawa.buat();
   bar.gambar(g, { t, K, W }, [{ id, X, Y, lebar, nyawa, maks, warna, kombo, komboMaks, tanda, alpha }]);
     K = piksel kanvas per piksel CSS; X = tengah, Y = tepi bawah bar; kombo/tanda boleh kosong
   BarNyawa.angka(daftar, { id, x, y, n, jenis: 'musuh' | 'pemain' | 'pulih', besar, t });
   BarNyawa.gambarAngka(g, daftar, { t, K, W, SX, SY, atas });   // atas = tepi bawah judul serangan, supaya angka tidak tertutup judul
   BarNyawa.boss({ nama, nyawa, maks, batas: [nyawa di batas fase], catatan, kebal, wajah }) atau BarNyawa.boss(null)
     Bar dipasang tepat sebelum elemen .arena di dalam grid yang sama; arena turun setinggi --bossH selama bar tampil.
     Halaman tanpa .arena (Level 4) mengisi BarNyawa.pasangBoss = el => { … } dan mengatur letaknya sendiri. */
'use strict';
const BarNyawa = (() => {
  const WARNA = { pemain: '#5fd07a', musuh: '#e0533f' }, WARNA_ANGKA = { musuh: '#ffe45c', pemain: '#ff8a7a', pulih: '#6fe08a' };
  const FONT = '"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif', LAMA_ANGKA = 1000;

  const besarnya = css => Math.min(1.7, Math.max(1, css / 52));   // layar besar: tebal bar dan huruf ikut membesar bersama arena (css = lebar satu satuan)

  /* ---------- Bar di atas sprite ---------- */
  function buat() {
    const ingat = new Map();   // per id: nyawa yang tampak (jejak pucat menyusul), kombo terakhir, geseran ke atas
    function gambar(g, { t, K: Kd, W }, daftar) {
      const K = Kd * besarnya(Math.max(0, ...daftar.map(b => b.lebar || 0)) / Kd);
      const kotak = [], tinggi = 7 * K, ruas = 4 * K, huruf = 14 * K;
      for (const b of daftar) {
        let s = ingat.get(b.id); if (!s || t < s.t) ingat.set(b.id, s = { t, tampak: b.nyawa, kombo: b.kombo, tKombo: -1e9, naik: 0 });
        const dt = t - s.t; s.t = t; if (b.nyawa >= s.tampak) s.tampak = b.nyawa; else { if (s.lalu !== b.nyawa) s.tKena = t; if (t - s.tKena > 260) s.tampak = Math.max(b.nyawa, s.tampak - b.maks * dt / 900); } s.lalu = b.nyawa;
        if (b.kombo != null && b.kombo !== s.kombo) { s.turun = b.kombo < s.kombo; s.kombo = b.kombo; s.tKombo = t; }
        const lebar = Math.max(b.lebar || 0, 46 * Kd), punyaKombo = b.kombo != null, atas = tinggi + (punyaKombo || b.tanda ? huruf + 2 * K : 0), bawah = punyaKombo ? ruas : 0;
        const x = Math.min(W - lebar / 2 - 3 * K, Math.max(lebar / 2 + 3 * K, b.X)); let y = Math.max(atas + bawah + 3 * K, b.Y), geser = 0;
        for (let ulang = true; ulang;) { ulang = false; for (const k of kotak) if (Math.abs(k.x - x) < (k.lebar + lebar) / 2 + 2 * K && y - geser > k.y - k.t && y - geser - atas - bawah < k.y) { geser = y - (k.y - k.t) + 2 * K; ulang = true; } }
        kotak.push({ x, y: y - geser, lebar, t: atas + bawah }); s.naik += (geser - s.naik) * Math.min(1, dt / 90); if (y - s.naik - atas - bawah < 0) s.naik = Math.max(0, y - atas - bawah); y -= s.naik;
        if (b.alpha === 0 || b.X < 0 || b.X > W) continue; g.save(); if (b.alpha != null) g.globalAlpha *= b.alpha;
        const x0 = Math.round(x - lebar / 2), y1 = Math.round(y - bawah), y0 = y1 - tinggi, e = Math.max(1, Math.round(1.5 * K)), isi = v => Math.max(0, Math.min(1, v / b.maks)) * (lebar - 2 * e);
        g.fillStyle = '#000'; g.fillRect(x0 - e * 0.5, y0 - e * 0.5, lebar + e, tinggi + bawah + e);
        g.fillStyle = '#3a2020'; g.fillRect(x0 + e, y0 + e, lebar - 2 * e, tinggi - 2 * e);
        g.fillStyle = '#ffe9c4'; g.fillRect(x0 + e, y0 + e, isi(s.tampak), tinggi - 2 * e);
        g.fillStyle = b.warna || WARNA.pemain; g.fillRect(x0 + e, y0 + e, isi(b.nyawa), tinggi - 2 * e);
        const teks = (isi_, X, rata, warna, z = 1) => { g.save(); g.translate(X, y0 - 3 * K); g.scale(z, z); g.font = `700 ${huruf.toFixed(1)}px ${FONT}`; g.textAlign = rata; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 3.5 * K; g.strokeStyle = '#000'; g.strokeText(isi_, 0, 0); g.fillStyle = warna; g.fillText(isi_, 0, 0); g.restore(); };
        if (punyaKombo) {
          const penuh = b.kombo >= b.komboMaks, w = (lebar - 2 * e) / b.komboMaks, denyut = penuh ? 0.5 + 0.5 * Math.sin(t / 160) : 0;
          for (let i = 0; i < b.komboMaks; i++) { g.fillStyle = i >= b.kombo ? '#4a4438' : penuh ? (denyut > 0.5 ? '#fff6c0' : '#ffe14a') : '#f0b83c'; g.fillRect(x0 + e + i * w, y1, w - (i < b.komboMaks - 1 ? Math.max(1, K * 0.8) : 0), ruas - e); }
          const u = Math.min(1, (t - s.tKombo) / 420), z = 1 + (s.turun ? 0 : 0.45 * (1 - u)) + 0.08 * denyut;
          if (b.kombo > 0 || u < 1) teks('×' + b.kombo, x0 + lebar, 'right', s.turun && u < 1 ? '#ffb09e' : penuh ? '#fff6c0' : '#ffd34a', z);
        }
        if (b.tanda) teks(b.tanda, x0, 'left', b.warnaTanda || '#fff');
        g.restore();
      }
      for (const id of ingat.keys()) if (!daftar.some(b => b.id === id)) ingat.delete(id);
    }
    return { gambar };
  }

  /* ---------- Angka damage dan pemulihan ---------- */
  function angka(daftar, a) { for (let i = daftar.length - 1; i >= 0; i--) if (daftar[i].id === a.id) daftar.splice(i, 1); daftar.push(a); }
  function gambarAngka(g, daftar, { t, K: Kd, W, SX, SY, atas = 0 }) {
    const K = Kd * besarnya(Math.abs(SX(1) - SX(0)) / Kd);
    for (let i = daftar.length - 1; i >= 0; i--) if (t - daftar[i].t > LAMA_ANGKA * (daftar[i].besar ? 1.6 : 1)) daftar.splice(i, 1);
    for (const a of daftar) {
      const u = (t - a.t) / (LAMA_ANGKA * (a.besar ? 1.6 : 1)), z = 1 + 0.35 * Math.max(0, 1 - (t - a.t) / 120), css = a.besar ? 36 : 24; if (u < 0) continue;
      g.save(); g.globalAlpha = 1 - Math.max(0, u - 0.6) / 0.4; g.font = `700 ${(css * K).toFixed(1)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
      const teks = String(a.n), lb = g.measureText(teks).width / 2 + 5 * K;
      g.translate(Math.min(W - lb, Math.max(lb, SX(a.x))), Math.max(atas + css * K * (atas ? 0.85 : 1.25), SY(a.y) - 26 * K * u)); g.scale(z, z);
      g.lineWidth = 5 * K; g.strokeStyle = '#000'; g.strokeText(teks, 0, 0); g.fillStyle = WARNA_ANGKA[a.jenis] || a.jenis; g.fillText(teks, 0, 0); g.restore();
    }
  }

  /* ---------- Bar boss: di bawah baris atas, menempel di atas arena dan selebar arena ---------- */
  const CSS = `:root{--bossH:43px}
.bossHp{position:relative;z-index:1;grid-row:2;grid-column:1;align-self:start;height:calc(var(--bossH) - 3px);box-sizing:border-box;border:2px solid #000;outline:3px solid var(--line,var(--garis));background:#000;pointer-events:none;display:grid;grid-template-columns:auto minmax(0,1fr);font:700 15px/1 ${FONT};color:#fff}
.bossHp[hidden]{display:none}
.bossHp .wajah{display:block;width:auto;height:calc(var(--bossH) - 7px);aspect-ratio:1;margin:0;border:0;border-right:2px solid #000;outline:0;box-sizing:content-box;background:#3b2a3c}.bossHp .wajah[hidden]{display:none}
.bossHp .rel{position:relative;grid-column:2;background:#33130f;overflow:hidden}
.bossHp .rel i{position:absolute;inset:0 auto 0 0;width:100%}
.bossHp .jejak{background:#ffe9c4;transition:width .7s ease-out .3s}.bossHp .isi{background:linear-gradient(#ee6a50,#b92f27);transition:width .15s}.bossHp.kebal .isi{background:linear-gradient(#a9b4c6,#6d7890)}
.bossHp .fase{position:absolute;top:76%;bottom:0;width:3px;margin-left:-1.5px;background:#000;box-shadow:0 0 0 1px #ffd66e}
.bossHp .tulis{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 10px;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 2px #000;font-variant-numeric:tabular-nums}
.adaBoss .app>.arena:not(.pc-penuh){grid-row:2;grid-column:1;margin-top:var(--bossH)}
@media (max-width:560px){:root{--bossH:39px}}@media (max-height:500px){:root{--bossH:33px}.bossHp{font-size:13px}}`;
  const pasangBoss = e => document.querySelector('.arena').before(e);
  /* Wajah boss: potongan persegi dari gambar yang sudah ada. [berkas, x, y, sisi, dicerminkan], piksel gambar. */
  const SUMBER = document.currentScript ? new URL('..', document.currentScript.src).href : '', POTRET = 'percakapan/potret/', KAWAH = '../duel-kawah/sprite/';
  const WAJAH = { shaman: [POTRET + 'goblin-shaman.png', 70, 28, 70], raja: [POTRET + 'werewolf-king.png', 82, 34, 68], wyvern: [POTRET + 'mountain-wyvern.png', 88, 26, 68],
    ksatria: [KAWAH + 'ksatria.png', 10, 0, 50, true], naga: [POTRET + 'ren.png', 72, 14, 60], berserk: [KAWAH + 'berserk.png', 142, 6, 90] };
  function gambarWajah(k, id) {
    k.hidden = !id; if (!id) return; const [f, x, y, s, balik] = WAJAH[id], im = new Image();
    im.onload = () => { if (k.dataset.id !== id) return; const n = k.width = k.height = s * 2, g = k.getContext('2d'); g.imageSmoothingEnabled = false; if (balik) { g.translate(n, 0); g.scale(-1, 1); } g.drawImage(im, x, y, s, s, 0, 0, n, n); }; k.dataset.id = id; im.src = new URL(f, SUMBER).href;
  }
  let el = null, namaLalu = '', lalu = '';
  function boss(o) {
    if (!o && !el) return; const kini = JSON.stringify(o); if (kini === lalu) return; lalu = kini;
    if (!el) {
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      el = document.createElement('div'); el.className = 'bossHp'; el.hidden = true; el.setAttribute('role', 'img');
      el.innerHTML = '<canvas class="wajah" hidden></canvas><div class="rel"><i class="jejak"></i><i class="isi"></i><span class="garis"></span><div class="tulis"><span></span><span></span></div></div>'; modul.pasangBoss(el);
    }
    const tampil = !!o; if (el.hidden === tampil) { el.hidden = !tampil; document.body.classList.toggle('adaBoss', tampil); dispatchEvent(new Event('resize')); }   // arena ikut diukur ulang
    if (!o) { namaLalu = ''; return; }
    const n = Math.max(0, Math.round(o.nyawa)), persen = n / o.maks * 100 + '%', baru = namaLalu !== o.nama + o.maks, [nama, angka_] = el.querySelectorAll('.tulis span');
    if (baru) { namaLalu = o.nama + o.maks; el.querySelector('.garis').innerHTML = (o.batas || []).map(b => `<b class="fase" style="left:${b / o.maks * 100}%"></b>`).join(''); }
    for (const c of ['jejak', 'isi']) { const i = el.querySelector('.' + c); i.style.transition = baru ? 'none' : ''; i.style.width = persen; }
    const k = el.querySelector('.wajah'); if ((o.wajah || '') !== (k.dataset.id || '')) gambarWajah(k, o.wajah);
    el.classList.toggle('kebal', !!o.kebal); nama.textContent = o.nama; angka_.textContent = o.catatan || n; el.setAttribute('aria-label', `Nyawa ${o.nama}: ${o.catatan || `${n} dari ${o.maks}`}`);
  }
  const modul = { buat, angka, gambarAngka, boss, pasangBoss, WARNA };
  return modul;
})();
