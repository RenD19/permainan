/* =====================================================================
   HUTAN GOBLIN · pohon besar yang tetap dan jebakan kayu gantung
   ---------------------------------------------------------------------
   Pohon besar dan tajuk = bagian latar: ada sejak pertarungan dibuka,
   berulang tiap 12 satuan (sama dengan jarak berjalan antar pertarungan),
   jadi tidak pernah muncul atau berpindah di tengah pertarungan.
   Jebakan = batas atas lompatan: batang kayu berduri dengan jaring yang
   digantung goblin. Goblin Trapper di pos jaga pohon besar memutar kerekan
   untuk mengangkat, menggeser, dan memasangnya lagi tiap soal berganti.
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
const JEBAKAN = { panjang: 1.8, tebal: 0.42, duri: 0.2, turun: 420, naik: 320 };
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
const gantung = { s: null, tuju: null, x: 0, y: 9, u: 0, t: 0, putar: 0, jalur: [], dari: [0, 9] };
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
/* Goblin Trapper di pos jaga pohon besar memutar kerekan: jebakan diangkat, digeser, lalu dipasang di letak soal baru. */
function jalurJebakan(s) {
  const o = gantung, J = s && letakJebakan(s), puncak = YMAKS + (oy - YMAKS * sk) / sk + 0.2;   // sisi bawah tepat di atas tepi kanvas
  if (!J) return [{ x: o.x, y: puncak, d: JEBAKAN.naik }];
  if (!o.s) { o.x = J.kiri; o.y = puncak; return [{ x: J.kiri, y: J.bawah, d: JEBAKAN.turun }]; }
  if (Math.abs(o.x - J.kiri) < 0.01 && Math.abs(o.y - J.bawah) < 0.01) return [];
  const atas = Math.max(o.y, J.bawah) + 0.35;
  return [{ x: o.x, y: atas, d: JEBAKAN.naik }, { x: J.kiri, y: atas, d: 120 + 90 * Math.abs(J.kiri - o.x) }, { x: J.kiri, y: J.bawah, d: JEBAKAN.turun }];
}
function majuJebakan() {
  const o = gantung, S_ = G.soal, perlu = G.tempat === 'hutan' && S_ && S_.jenis === 'a' && !S_.polos && G.batu === 3 && G.gob.tampil !== false ? S_ : null;
  let dt = Math.max(0, G.t - o.t); o.t = G.t;
  if (perlu !== o.tuju) { o.tuju = perlu; o.jalur = o.s || perlu ? jalurJebakan(perlu) : []; if (perlu) o.s = perlu; o.u = 0; o.dari = [o.x, o.y]; }
  while (o.jalur.length && dt > 0) {
    const k = o.jalur[0], sisa = (1 - o.u) * k.d, pakai = Math.min(dt, sisa); o.u += pakai / k.d; dt -= pakai; o.putar += pakai;
    const e = o.u * o.u * (3 - 2 * o.u); o.x = o.dari[0] + (k.x - o.dari[0]) * e; o.y = o.dari[1] + (k.y - o.dari[1]) * e;
    if (o.u >= 1 - 1e-9) { o.x = k.x; o.y = k.y; o.dari = [k.x, k.y]; o.u = 0; o.jalur.shift(); }
  }
  if (!o.tuju && !o.jalur.length) o.s = null;
}
const jebakanSiap = () => !gantung.jalur.length;
function jebakan() {
  majuJebakan();
  const o = gantung; if (!o.s) return;
  const im = gambarKayu(); if (!im) return;
  const p = Math.max(1, Math.round(px / 2)), x = Math.round(SX(o.x)), y = Math.round(SY(o.y) - im.height);
  const kt = G.jebakanT == null ? 9e9 : G.t - G.jebakanT, ayun = kt < 900 ? Math.sin(kt / 75) * 0.05 * (1 - kt / 900) : jebakanSiap() ? 0 : Math.sin(o.putar / 90) * 0.012;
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
/* ---------- Pos jaga dan Goblin Trapper ---------- */
/* Hanya penjaga kerekan, tidak bisa diserang. Gambar sementara: strip goblin petarung yang digelapkan. */
const POS = { x: 8.68, y: 3.75, kiri: 7.8, kanan: 9.1, skala: 0.88 };
const trapperC = {};
function gambarTrapper(kunci, f) {
  const s = STRIP[kunci]; if (!s.img.naturalWidth) return null; const k = kunci + f; if (trapperC[k]) return trapperC[k];
  const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const b = c.getContext('2d'); b.drawImage(s.img, f * s.w, 0, s.w, s.h, 0, 0, s.w, s.h);
  b.globalCompositeOperation = 'source-atop'; b.fillStyle = 'rgba(38,52,74,.22)'; b.fillRect(0, 0, s.w, s.h);
  return (trapperC[k] = c);
}
function posJaga() {
  if (G.tempat !== 'hutan') return;
  const geserX = ((G.latarX % ULANG_HUTAN) + ULANG_HUTAN) % ULANG_HUTAN;
  for (const dx of [-geserX, ULANG_HUTAN - geserX]) if (dx < 3) satuPos(dx);
}
function satuPos(dx) {
  const p = Math.max(1, Math.round(px / 2)), X = x => Math.round(SX(x + dx)), y0 = Math.round(SY(POS.y)), kerja = !jebakanSiap(), sudut = gantung.putar / 110, B = HUTAN['batang-tengah'];
  const kotak = (x, y, w, h, isi) => { g.fillStyle = '#1b1620'; g.fillRect(x, y, w, h); g.fillStyle = isi; g.fillRect(x + p, y + p, w - 2 * p, h - 2 * p); };
  const garis = (x1, y1, x2, y2, l, warna) => { g.strokeStyle = warna; g.lineWidth = l; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const xl = X(POS.kiri), xr = X(POS.kanan), t = Math.round(0.16 * sk);
  for (const [l, w] of [[7 * p, '#1b1620'], [4.6 * p, '#6e4a30']]) garis(xl + 0.2 * sk, y0 + t, xr, y0 + 0.75 * sk, l, w);   // penyangga miring
  const xk = X(POS.kiri + 0.22), yk = y0 - 0.42 * sk, r = 0.2 * sk;
  garis(xk, yk, xk, 0, 5 * p, '#1b1620'); garis(xk, yk, xk, 0, 3 * p, '#c9a868');   // tali kerekan ke tajuk
  g.fillStyle = '#8a6a3c'; for (let y = -(sudut * 14 % 8) * p; y < yk; y += 8 * p) g.fillRect(Math.round(xk - 1.5 * p), Math.round(y), 3 * p, 2 * p);
  const kunci = kerja ? 'g_bacok' : 'g_siaga', f = kerja ? Math.floor(gantung.putar / 110) % 2 : Math.floor(G.t / 220) % 4, im = gambarTrapper(kunci, f), s = STRIP[kunci], q = px * s.k * POS.skala;
  if (im) g.drawImage(im, X(POS.x) - Math.round(s.ax * q), y0 - Math.round((s.ay + (kerja && f ? -2 : 0)) * q), Math.round(s.w * q), Math.round(s.h * q));
  for (const m of [-0.13, 0.13]) for (const [l, w] of [[5 * p, '#1b1620'], [2.6 * p, '#6e4a30']]) garis(xk + m * sk, y0, xk, yk, l, w);   // kaki kerekan
  g.save(); g.translate(xk, yk); g.rotate(sudut);
  g.fillStyle = '#1b1620'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#9a6a42'; g.beginPath(); g.arc(0, 0, r - p, 0, 7); g.fill(); g.fillStyle = '#c9a868'; g.beginPath(); g.arc(0, 0, r * 0.62, 0, 7); g.fill();
  g.fillStyle = '#1b1620'; g.fillRect(-1.5 * p, -r * 1.35, 3 * p, r * 2.7); g.fillRect(-r * 1.35, -1.5 * p, r * 2.7, 3 * p); g.restore();
  kotak(xl, y0, xr - xl, t, '#8a5c3a'); g.fillStyle = '#6e4a30'; for (let x = xl + 0.22 * sk; x < xr - p; x += 0.27 * sk) g.fillRect(Math.round(x), y0 + p, p, t - 2 * p);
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
