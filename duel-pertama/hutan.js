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
let alat = null;   // gambar jebakan, tali, tajuk, obor, dan Trapper yang sudah diskalakan ke layar
const HUTAN = {};
const PROP_HUTAN = ['jauh', 'tanah', 'pangkal', 'batang', 'pos', 'totem', 'panji', 'gubuk', 'pagar', 'peti', 'batu-jamur', 'tunggul'], ALAT_HUTAN = ['tajuk', 'jebakan', 'jebakan-kena', 'jaring', 'tali', 'roda', 'obor', 'lentera', 'trapper'];
for (const n of [...[...PROP_HUTAN, ...ALAT_HUTAN].map(n => 'hutan-' + n), 'latar-bawah-tanah', 'daun-gugur', 'kilat-benturan']) { HUTAN[n] = new Image(); HUTAN[n].onload = () => { latar = null; alat = null; }; HUTAN[n].src = 'sprite/' + n + '.png'; }
const ULANG_HUTAN = 12, X_POHON = 9.15, SATUAN_ART = 52;   // 1 satuan grid = 52 piksel seni di semua gambar hutan-*
const BARIS_DURI = 39, UJUNG_DAUN = 51;   // baris ujung duri di gambar jebakan, dan rata-rata tepi bawah daun di gambar tajuk
const BATAS_TAJUK = 6.4;   // sisi bawah tajuk (satuan): lompatan yang lebih tinggi tersangkut di daun, bukan keluar layar
/* Letak prop di antara angka bulat, supaya label akar dan angka lantai tidak berdiri tepat di depannya. */
const SUSUNAN = [['tunggul', -0.75], ['gubuk', 1.55], ['batu-jamur', 2.75], ['pagar', 4.1], ['totem', 5.55], ['peti', 6.5], ['panji', 7.45]];
const X_OBOR = [3.2, 10.45], X_LENTERA = 7.62;
const BESAR_JAUH = 1.5;    // hutan jauh diperbesar supaya cahaya senja mencapai tengah arena
const PERMUKAAN = 6;       // baris permukaan di gambar tanah

/* ---------- Latar: hutan jauh (paralaks 0,3), kampung + pohon besar, tanah (paralaks 1) ---------- */
const kanvasHutan = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const b = c.getContext('2d'); b.imageSmoothingEnabled = false; return [c, b]; };
/* Perbesar gambar ke skala pecahan: kelipatan bulat dulu, lalu diperkecil halus, supaya lebar piksel seni tetap rata. */
function skalaSeni(im, k) {
  const n = Math.ceil(k), [a, b] = kanvasHutan(im.naturalWidth * n, im.naturalHeight * n); b.drawImage(im, 0, 0, a.width, a.height);
  const [c, d] = kanvasHutan(im.naturalWidth * k, im.naturalHeight * k); d.imageSmoothingEnabled = true; d.imageSmoothingQuality = 'high'; d.drawImage(a, 0, 0, c.width, c.height); return c;
}
/* G.turun > 0 (fase murka): kamera turun, bagian bawah tanah terlihat. Selama kamera bergerak lapisan digeser ke bawah,
   jadi gambarnya dilebihkan "lebih" piksel di atas tepi kanvas supaya tidak ada celah. */
function buatLapis() {
  const lebih = Math.ceil(G.turun * sk), y0 = Math.round(SY(0)) + lebih, k = sk / SATUAN_ART, siap = n => HUTAN['hutan-' + n].naturalWidth;
  const [d, b] = kanvasHutan(W, H); b.fillStyle = '#35566f'; b.fillRect(0, 0, W, y0 - lebih); b.fillStyle = '#423134'; b.fillRect(0, y0 - lebih, W, H - y0 + lebih);
  if (!PROP_HUTAN.every(siap)) return { W, H, d, lp: [] };
  const A = {}; for (const n of PROP_HUTAN) A[n] = skalaSeni(HUTAN['hutan-' + n], k);
  const redup = (c, x, warna) => { x.globalCompositeOperation = 'source-atop'; x.fillStyle = warna; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; };
  // hutan jauh: bagian atasnya (hanya batang lurus) dicerminkan bergantian ke atas sampai tepi layar
  const J = skalaSeni(HUTAN['hutan-jauh'], k * BESAR_JAUH), [cj, bj] = kanvasHutan(W + J.width, y0), hp = Math.round(40 * k * BESAR_JAUH), yj = y0 - J.height;
  for (let x = 0; x < cj.width; x += J.width) {
    bj.drawImage(J, x, yj);
    for (let i = 0, y = yj; y > 0; i++, y -= hp) { bj.save(); if (i % 2) bj.translate(x, y - hp); else { bj.translate(x, y); bj.scale(1, -1); } bj.drawImage(J, 0, 0, J.width, hp, 0, 0, J.width, hp + 1); bj.restore(); }
  }
  redup(cj, bj, 'rgba(24, 40, 52, 0.16)');
  const T = A.tanah, [ct, bt] = kanvasHutan(W + T.width, T.height); for (let x = 0; x < ct.width; x += T.width) bt.drawImage(T, x, 0);
  const yt = Math.round(y0 - lebih - PERMUKAAN * k), lp = [{ c: cj, dw: J.width, y: -lebih, paralaks: 0.3 }, lapisKampung(A, y0, lebih, redup), { c: ct, dw: T.width, y: yt, paralaks: 1 }];
  const im = HUTAN['latar-bawah-tanah'];
  if (G.turun && im.naturalWidth) {
    const B = skalaSeni(im, k), [cb, bb] = kanvasHutan(W + B.width, B.height); for (let x = 0; x < cb.width; x += B.width) bb.drawImage(B, x, 0);
    lp.push({ c: cb, dw: B.width, y: yt + T.height - 1, paralaks: 1 });
  }
  return { W, H, d, lp };
}
/* Kampung goblin dan pohon besar, berulang tiap 12 satuan. */
function lapisKampung(A, y0, lebih, redup) {
  const dw = Math.round(ULANG_HUTAN * sk), [c, b] = kanvasHutan(W + dw, y0 + 2), k = sk / SATUAN_ART, tiap = f => { for (let n = Math.floor(-ox / dw) - 2; n * dw + ox < c.width + dw; n++) f(x => ox + n * dw + x * sk); };
  tiap(X => { for (const [n, x] of SUSUNAN) b.drawImage(A[n], Math.round(X(x) - A[n].width / 2), y0 + 1 - A[n].height); });
  redup(c, b, 'rgba(52, 78, 92, 0.34)');   // prop agak mundur ke kabut supaya tokoh dan garis tetap menonjol
  const [cp, bp] = kanvasHutan(c.width, c.height);
  tiap(X => {
    const xt = Math.round(X(X_POHON)), tb = A.batang.height, xb = xt - Math.round(A.batang.width / 2);
    for (let y = y0 + 1 - A.pangkal.height - tb + 1; y > -tb; y -= tb - 1) bp.drawImage(A.batang, xb, y);
    bp.drawImage(A.pangkal, xt - Math.round(54.5 * k), y0 + 1 - A.pangkal.height);
    bp.drawImage(A.pos, xb + 2 - A.pos.width, Math.round(SY(POS.y) + lebih - 87 * k));
  });
  redup(cp, bp, 'rgba(24, 40, 52, 0.2)'); b.drawImage(cp, 0, 0);
  return { c, dw, y: -lebih, paralaks: 1 };
}

/* ---------- Jebakan ---------- */
const JEBAKAN = { panjang: 1.8, turun: 420, naik: 320 };
const TUBUH = { lebar: 0.2, tinggi: 1.3 };   // kotak sentuh pendekar (satuan): setengah lebar badan dan tinggi kepala
/* Letak jebakan untuk satu soal: sisi bawah duri tepat di atas kepala saat pendekar melewati celah. Bila lintasan
   yang benar masih naik setelah celah, jebakan digeser ke kiri (atau ke kanan bila celahnya setelah puncak) supaya
   jawaban benar tidak pernah menyentuhnya. */
function letakJebakan(s) {
  if (s.jebakan) return s.jebakan;
  const [tx, ty] = s.titik, bawah = ty + TINGGI_BADAN; let kanan = tx + JEBAKAN.panjang / 2;
  for (let x = tx; x < kanan + TUBUH.lebar; x += 0.02) if (nilai(s, x) + TUBUH.tinggi > bawah - 0.02) { kanan = Math.min(kanan, x - TUBUH.lebar); break; }
  // celah setelah puncak (soal setelah shaman jatuh): lintasan benar lebih tinggi di sebelah kiri, jadi digeser ke kanan
  if (tx > (s.p + s.q) / 2) for (let x = tx; x > kanan - JEBAKAN.panjang - TUBUH.lebar; x -= 0.02) if (nilai(s, x) + TUBUH.tinggi > bawah - 0.02) { kanan = x + TUBUH.lebar + JEBAKAN.panjang; break; }
  return (s.jebakan = { kiri: kanan - JEBAKAN.panjang, kanan, bawah });
}
/* Kayu dan jaring di atasnya sampai ke tajuk: tubuh menyentuh bila berada di lebarnya dan kepala mencapai sisi bawahnya. */
function kenaJebakan(s, x, y) {
  const J = letakJebakan(s);
  return x + TUBUH.lebar >= J.kiri && x - TUBUH.lebar <= J.kanan && y + TUBUH.tinggi >= J.bawah || y + TUBUH.tinggi >= BATAS_TAJUK;
}
const gantung = { s: null, tuju: null, x: 0, y: 9, u: 0, t: 0, putar: 0, jalur: [], dari: [0, 9] };
/* Semua alat yang bergerak, diskalakan sekali per ukuran layar. */
function siapkanAlat() {
  if (alat && alat.sk === sk && alat.oy === oyDasar && alat.W === W) return alat;
  if (!ALAT_HUTAN.every(n => HUTAN['hutan-' + n].naturalWidth)) return null;
  const k = sk / SATUAN_ART, I = n => HUTAN['hutan-' + n], A = { sk, k, oy: oyDasar, W };
  // jebakan: kayu selebar kotak sentuh (kolom 1–96), ujung duri di baris BARIS_DURI; di atasnya jaring dan dua tali
  const kj = k * JEBAKAN.panjang * SATUAN_ART / 96, lebar = Math.round(98 * kj), tinggi = Math.round(8 * sk), [x0, x1] = [13.9 * kj, 84.3 * kj];
  const N = skalaSeni(I('jaring'), (x1 - x0) / 64), L = skalaSeni(I('tali'), kj);
  const susun = (w, daftar) => { const [c, b] = kanvasHutan(w, tinggi); for (const [im, x] of daftar) for (let y = tinggi - im.height; y > -im.height; y -= im.height) b.drawImage(im, Math.round(x), y); return c; };
  A.gantungan = susun(lebar, [[N, (x0 + x1 - N.width) / 2], [L, x0 - L.width / 2], [L, x1 - L.width / 2]]);
  A.kayu = skalaSeni(I('jebakan'), kj); A.kayuKena = skalaSeni(I('jebakan-kena'), kj); A.duri = BARIS_DURI * kj; A.geserKayu = kj;
  A.tali = skalaSeni(I('tali'), k * 0.7); A.roda = skalaSeni(I('roda'), k * 0.8);
  // tajuk: baris atas ditumpuk ke atas supaya layar tinggi tetap penuh daun
  const T = skalaSeni(I('tajuk'), k), yTajuk = Math.round(oyDasar - BATAS_TAJUK * sk - UJUNG_DAUN * k), atas = Math.max(0, yTajuk), langkah = Math.round(40 * k), [c, b] = kanvasHutan(W + T.width, atas + T.height), baris = Math.ceil(atas / langkah);
  for (let i = baris; i >= 0; i--) for (let x = -Math.round((i * 0.37 % 1) * T.width); x < c.width; x += T.width) b.drawImage(T, x, yTajuk - i * langkah);
  b.globalCompositeOperation = 'source-atop'; b.fillStyle = 'rgba(24, 40, 52, 0.28)'; b.fillRect(0, 0, c.width, c.height);
  A.tajuk = c; A.dwTajuk = T.width;
  const kabut = (n, kali, alfa) => { const c = skalaSeni(I(n), k * kali), b = c.getContext('2d'); b.globalCompositeOperation = 'source-atop'; b.fillStyle = `rgba(52, 78, 92, ${alfa})`; b.fillRect(0, 0, c.width, c.height); return c; };
  A.obor = kabut('obor', 0.85, 0.26); A.lentera = kabut('lentera', 0.7, 0.16);
  A.trapper = SKALA_TRAPPER.map((s, f) => { const [a, b] = kanvasHutan(110, 92); b.drawImage(I('trapper'), f * 110, 0, 110, 92, 0, 0, 110, 92); a.naturalWidth = 110; a.naturalHeight = 92; const c = skalaSeni(a, k * POS.skala * s), d = c.getContext('2d'); d.globalCompositeOperation = 'source-atop'; d.fillStyle = 'rgba(38, 52, 74, .12)'; d.fillRect(0, 0, c.width, c.height); return c; });
  return (alat = A);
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
  const A = siapkanAlat(); if (!A) return;
  const kt = G.jebakanT == null ? 9e9 : G.t - G.jebakanT, ayun = kt < 900 ? Math.sin(kt / 75) * 0.05 * (1 - kt / 900) : jebakanSiap() ? 0 : Math.sin(o.putar / 90) * 0.012;
  const im = kt < 900 ? A.kayuKena : A.kayu, w = A.gantungan.width;
  g.save(); g.translate(Math.round(SX(o.x) - A.geserKayu) + w / 2, Math.round(SY(o.y) - A.duri) - 6 * sk); g.rotate(ayun); g.translate(-w / 2, 6 * sk);
  g.drawImage(A.gantungan, 0, Math.round(4 * A.k) - A.gantungan.height); g.drawImage(im, 0, 0);
  g.restore();
}
/* ---------- Pos jaga dan Goblin Trapper ---------- */
/* Hanya penjaga kerekan, tidak bisa diserang. Pos jaganya ada di latar (y = lantai pos, atap = tinggi langit-langit dan
   puncak atap dari lantai). Frame lembar: 0–1 diam, 2–5 memutar kerekan, 6 tertawa, 7 kaget; kerekan ikut tergambar di
   tiap frame (jangkar = tengah kerekan). SKALA_TRAPPER menyamakan besar kerekan antar frame. */
const POS = { y: 3.75, kerekan: 7.32, atap: [1.05, 1.6], skala: 0.7 };
const SKALA_TRAPPER = [1, 0.99, 1, 1.111, 1.099, 1.099, 1.075, 1.111];
const tawa = 900;   // ms, sengaja singkat: menandai jebakan kena tanpa terasa mengejek
function frameTrapper() {
  if (!jebakanSiap()) return 2 + Math.floor(gantung.putar / 90) % 4;
  if (G.jebakanT != null && G.t - G.jebakanT < tawa) return 6;
  if (G.gob.anim === 'g_tumbang' && G.t - G.gob.t0 < 1600) return 7;
  return Math.floor(G.t / 700) % 2;
}
/* Pos jaga, obor, dan lentera berada di lapisan kampung, jadi ikut berulang dan bergeser bersamanya. */
function posJaga() {
  if (G.tempat !== 'hutan') return;
  const A = siapkanAlat(); if (!A) return;
  const geserX = ((G.latarX % ULANG_HUTAN) + ULANG_HUTAN) % ULANG_HUTAN;
  for (const dx of [-ULANG_HUTAN - geserX, -geserX, ULANG_HUTAN - geserX]) satuPos(A, dx);
}
function satuPos(A, dx) {
  const X = x => Math.round(SX(x + dx)), y0 = Math.round(SY(POS.y));
  if (X(0) > W || X(12) < 0) return;
  const wo = A.obor.width / 5; X_OBOR.forEach((x, i) => { const f = 1 + Math.floor(G.t / 160 + i * 2) % 4; g.drawImage(A.obor, Math.round(f * wo), 0, Math.floor(wo), A.obor.height, Math.round(X(x) - wo / 2), Math.round(SY(0)) + 1 - A.obor.height, Math.floor(wo), A.obor.height); });
  g.drawImage(A.lentera, X(X_LENTERA) - Math.round(A.lentera.width / 2), y0 + Math.round(3 * A.k));
  const xk = X(POS.kerekan), L = A.tali, gulir = Math.round(gantung.putar / 6 % L.height);
  for (const [ya, yb] of [[y0 - 0.5 * sk, y0 - POS.atap[0] * sk], [y0 - POS.atap[1] * sk, SY(BATAS_TAJUK) - sk]]) {   // tali kerekan, tertutup atap di tengahnya
    if (ya <= yb || ya < 0) continue; g.save(); g.beginPath(); g.rect(xk - L.width, yb, L.width * 2, ya - yb); g.clip();
    for (let y = ya + gulir; y > yb - L.height; y -= L.height) g.drawImage(L, xk - Math.round(L.width / 2), Math.round(y)); g.restore();
  }
  g.save(); g.translate(xk + A.roda.width / 2, SY(BATAS_TAJUK - 0.15)); g.rotate(gantung.putar / 150); g.drawImage(A.roda, -A.roda.width / 2, -A.roda.height / 2); g.restore();
  const f = frameTrapper(), im = A.trapper[f], q = A.k * POS.skala * SKALA_TRAPPER[f]; g.drawImage(im, xk - Math.round(28 * q), y0 + 1 - Math.round(91 * q));
}
/* Tajuk di depan tali dan jaring, supaya jebakan tampak digantung dari dalam daun. */
function tajuk() {
  const A = G.tempat === 'hutan' && siapkanAlat(); if (!A) return;
  g.drawImage(A.tajuk, -Math.round(((G.latarX * sk) % A.dwTajuk + A.dwTajuk) % A.dwTajuk), oy - oyDasar);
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
