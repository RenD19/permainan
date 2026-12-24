/* =====================================================================
   HUTAN GOBLIN · pohon besar yang tetap dan jebakan kayu gantung
   ---------------------------------------------------------------------
   Pohon besar dan tajuk = bagian latar: ada sejak pertarungan dibuka,
   berulang tiap 12 satuan (sama dengan jarak berjalan antar pertarungan),
   jadi tidak pernah muncul atau berpindah di tengah pertarungan.
   Jebakan = batas atas lompatan: batang kayu berduri dengan jaring yang
   digantung goblin. Turun saat soal muncul, terangkat setelah selesai.
   Pendekar menabrak hanya bila tubuhnya menyentuh gambar jebakan.
   ===================================================================== */
'use strict';
const HUTAN = {};
for (const n of ['pohon-tajuk', 'batang-tengah', 'batang-bawah', 'daun-gugur', 'kilat-benturan']) { HUTAN[n] = new Image(); HUTAN[n].onload = () => { latar = null; }; HUTAN[n].src = 'sprite/' + n + '.png'; }
const ULANG_HUTAN = 12, X_POHON = 9.15;
const BATAS_TAJUK = 6.4;   // sisi bawah tajuk (satuan): lompatan yang lebih tinggi tersangkut di daun, bukan keluar layar

/* ---------- Pohon besar (lapisan latar, dipanggil buatLapis) ---------- */
function lapisHutan(gelap) {
  const T = HUTAN['pohon-tajuk'], B = HUTAN['batang-tengah'], A = HUTAN['batang-bawah'];
  if (!T.naturalWidth || !B.naturalWidth || !A.naturalWidth) return null;
  const k = Math.max(1, px), dw = Math.round(ULANG_HUTAN * sk), y0 = Math.round(SY(0) + 2 * k), kb = k * 1.4;
  const c = document.createElement('canvas'); c.width = W + dw; c.height = y0; const b = c.getContext('2d'); b.imageSmoothingEnabled = false;
  const yTajuk = SY(BATAS_TAJUK);
  const daun = (x, y, s, balik) => {   // sepertiga kiri tajuk, tanpa pangkal batang
    const sw = 84, w = Math.round(sw * k * s), h = Math.round(T.naturalHeight * k * s);
    b.save(); b.translate(Math.round(x), Math.round(y - h)); if (balik) b.scale(-1, 1); b.drawImage(T, 0, 0, sw, T.naturalHeight, 0, 0, w, h); b.restore();
  };
  const mulai = Math.floor(-ox / dw) - 2;
  for (let n = mulai; n * dw + ox < c.width + dw; n++) {
    const X = x => ox + n * dw + x * sk, xt = Math.round(X(X_POHON)), lb = Math.round(B.naturalWidth * kb), tb = Math.round(B.naturalHeight * kb), ha = Math.round(A.naturalHeight * kb), wa = Math.round(A.naturalWidth * kb);
    for (let y = y0 - ha - tb + 2; y > -tb; y -= tb - 1) b.drawImage(B, 0, 3, B.naturalWidth, B.naturalHeight - 6, xt - (lb >> 1), y, lb, tb);   // tepi atas dan bawah potongan bergaris luar: dibuang
    b.drawImage(A, 0, 3, A.naturalWidth, A.naturalHeight - 3, xt - (wa >> 1), y0 - ha, wa, ha);
    b.fillStyle = '#1d2f36'; b.fillRect(Math.round(X(-2)), 0, dw + 1, Math.max(0, Math.round(yTajuk - T.naturalHeight * k * 0.5)));   // rimbun gelap di atas tajuk (layar tinggi)
    for (const [x, dy, s, balik] of [[-2.8, 0.1, 1.1, 0], [1.2, 0.3, 1.1, 1], [0.4, 0.05, 1.2, 0], [4.4, 0.25, 1.1, 1], [3.4, 0, 1.1, 0], [7.4, 0.2, 1.2, 1], [6.2, 0.1, 1.1, 0]]) daun(X(x), yTajuk - dy * sk, s, balik);
    const wt = Math.round(T.naturalWidth * k * 1.15), ht = Math.round(T.naturalHeight * k * 1.15);
    b.drawImage(T, xt - Math.round(wt * 0.44), Math.round(yTajuk) - ht, wt, ht);
  }
  b.globalCompositeOperation = 'source-atop'; b.fillStyle = gelap; b.fillRect(0, 0, c.width, c.height);
  return { c, dw, y: 0, paralaks: 1 };
}

/* ---------- Jebakan ---------- */
const JEBAKAN = { panjang: 1.8, tebal: 0.42, duri: 0.2, turun: 520, naik: 380 };
const TUBUH = { lebar: 0.2, tinggi: 1.3 };   // kotak sentuh pendekar (satuan): setengah lebar badan dan tinggi kepala
/* Letak jebakan untuk satu soal: sisi bawah duri tepat di atas kepala saat pendekar melewati celah. Bila lintasan
   yang benar masih naik setelah celah, jebakan digeser ke kiri supaya jawaban benar tidak pernah menyentuhnya. */
function letakJebakan(s) {
  if (s.jebakan) return s.jebakan;
  const [tx, ty] = s.titik, bawah = ty + TINGGI_BADAN; let kanan = tx + JEBAKAN.panjang / 2;
  for (let x = tx; x < kanan + TUBUH.lebar; x += 0.02) if (nilai(s, x) + TUBUH.tinggi > bawah - 0.02) { kanan = Math.min(kanan, x - TUBUH.lebar); break; }
  return (s.jebakan = { kiri: kanan - JEBAKAN.panjang, kanan, bawah });
}
/* Kayu dan jaring di atasnya sampai ke tajuk: tubuh menyentuh bila berada di lebarnya dan kepala mencapai sisi bawahnya. */
function kenaJebakan(s, x, y) {
  const J = letakJebakan(s);
  return x + TUBUH.lebar >= J.kiri && x - TUBUH.lebar <= J.kanan && y + TUBUH.tinggi >= J.bawah || y + TUBUH.tinggi >= BATAS_TAJUK;
}
const gantung = { s: null, u: 0, t: 0 };
let kayuC = null, kayuSk = 0;
function gambarKayu() {   // batang tidur + duri, dibuat sekali per ukuran layar
  if (kayuC && kayuSk === sk) return kayuC;
  const B = HUTAN['batang-tengah']; if (!B.naturalWidth) return null;
  const w = Math.round(JEBAKAN.panjang * sk), h = Math.round(JEBAKAN.tebal * sk), d = Math.round(JEBAKAN.duri * sk), n = 5, p = Math.max(1, Math.round(px / 2));
  kayuC = document.createElement('canvas'); kayuC.width = w; kayuC.height = h + d; kayuSk = sk; const b = kayuC.getContext('2d'); b.imageSmoothingEnabled = false;
  for (let i = 0; i < n; i++) {
    const x = w * (i + 0.5) / n, l = d * 0.55;
    for (const [warna, m] of [['#1b1620', 0], ['#d9c8a0', p]]) { b.fillStyle = warna; b.beginPath(); b.moveTo(x - l + m, h - 2 * p); b.lineTo(x + l - m, h - 2 * p); b.lineTo(x, h + d - m * 2.2); b.fill(); }
  }
  const lt = h * B.naturalHeight / B.naturalWidth;
  b.save(); b.beginPath(); b.rect(0, 0, w, h); b.clip(); b.translate(0, h); b.rotate(-Math.PI / 2);
  for (let x = 0; x < w; x += lt - 1) b.drawImage(B, 0, 3, B.naturalWidth, B.naturalHeight - 6, 0, Math.round(x), h, Math.ceil(lt));
  b.restore();
  b.fillStyle = '#1b1620'; b.fillRect(0, 0, p * 2, h); b.fillRect(w - p * 2, 0, p * 2, h);
  for (const x of [w * 0.12, w * 0.88]) { b.fillStyle = '#1b1620'; b.fillRect(Math.round(x - 4 * p), 0, 8 * p, h); b.fillStyle = '#c9a868'; b.fillRect(Math.round(x - 3 * p), 0, 6 * p, h); b.fillStyle = '#8a6a3c'; for (let y = p; y < h; y += 3 * p) b.fillRect(Math.round(x - 3 * p), y, 6 * p, p); }
  return kayuC;
}
function jebakan(s) {   // s = soal yang jebakannya harus terpasang, atau null
  const o = gantung, dt = Math.max(0, G.t - o.t); o.t = G.t;
  if (s && o.u <= 0) o.s = s;
  if (s && o.s === s) o.u = Math.min(1, o.u + dt / JEBAKAN.turun); else o.u = Math.max(0, o.u - dt / JEBAKAN.naik);
  if (!o.s || o.u <= 0) return;
  const im = gambarKayu(); if (!im) return;
  const J = letakJebakan(o.s), p = Math.max(1, Math.round(px / 2)), e = keluar(o.u), x = Math.round(SX(J.kiri)), y = Math.round(SY(J.bawah) - im.height - (1 - e) * SY(J.bawah));
  const kt = G.jebakanT == null ? 9e9 : G.t - G.jebakanT, ayun = kt < 900 ? Math.sin(kt / 75) * 0.05 * (1 - kt / 900) : 0;
  g.save(); g.translate(x + im.width / 2, y - 6 * sk); g.rotate(ayun); g.translate(-im.width / 2, 6 * sk);
  const garis = (warna, lebar, f) => { g.strokeStyle = warna; g.lineWidth = lebar; g.beginPath(); f(); g.stroke(); };
  const atas = -7 * sk, c = im.width * 0.19, l0 = im.width * 0.12, l1 = im.width * 0.88;   // jaring belah ketupat di antara dua tali
  const jaring = () => { g.save(); g.beginPath(); g.rect(l0, atas, l1 - l0, -atas); g.clip(); g.beginPath(); for (let i = Math.floor(atas / c / 2) * 2 - 6; i < 8; i++) { const yy = i * c; g.moveTo(l0, yy); g.lineTo(l1, yy + (l1 - l0)); g.moveTo(l0, yy); g.lineTo(l1, yy - (l1 - l0)); } g.stroke(); g.restore(); };
  g.strokeStyle = 'rgba(27,22,32,.55)'; g.lineWidth = 3 * p; jaring(); g.strokeStyle = '#b8955a'; g.lineWidth = p * 1.4; jaring();
  const tali = () => { for (const q of [l0, l1]) { g.moveTo(q, atas); g.lineTo(q, 2); } };
  garis('#1b1620', 6 * p, tali); garis('#c9a868', 3.4 * p, tali);
  g.drawImage(im, 0, 0);
  g.restore();
}
/* Benturan: kilat di titik sentuh dan daun berguguran. */
function efekJebakan(x, y) {
  const K = HUTAN['kilat-benturan'], D = HUTAN['daun-gugur'], w = D.naturalWidth / 6, k = px;
  G.fx.push({ t0: G.t, d: 220, gambar: u => { const s = k * (0.5 + u * 0.5); g.save(); g.globalAlpha = 1 - u * u; g.drawImage(K, SX(x) - K.naturalWidth * s / 2, SY(y) - K.naturalHeight * s / 2, K.naturalWidth * s, K.naturalHeight * s); g.restore(); } });
  G.fx.push({ t0: G.t, d: 1100, gambar: u => {
    g.save(); g.globalAlpha = Math.min(1, (1 - u) * 2.5);
    for (let i = 0; i < 8; i++) { const a = (i * 37 % 10) / 10 - 0.5, lx = x + a * 1.8 + Math.sin(u * 7 + i) * 0.12, ly = y + 0.3 + (i % 3) * 0.2 - u * (1.4 + (i % 4) * 0.35); g.drawImage(D, ((i + Math.floor(u * 8)) % 6) * w, 0, w, D.naturalHeight, Math.round(SX(lx)), Math.round(SY(ly)), w * k * 0.7, D.naturalHeight * k * 0.7); }
    g.restore();
  } });
}
