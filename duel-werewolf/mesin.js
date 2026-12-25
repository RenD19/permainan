/* Mesin preview Werewolf King: sprite, kamera, latar, efek, panel, soal hitung cepat. Alur pertarungan ada di pertarungan.js. */
'use strict';
const Q = new URLSearchParams(location.search), LAJU = Q.get('cepat') ? 3 : 1;
const U = 52;   // 1 satuan grid = 52 piksel gambar

/* ---------- Sprite: w/h = ukuran frame, ax = sumbu badan, ay = baris telapak ---------- */
const DP = '../duel-pertama/sprite/', SP = 'sprite/';
const raja320 = src => ({ src: SP + src, w: 320, h: 190, ax: 150, ay: 186 });
const pdk = src => ({ src: DP + src, w: 192, h: 120, ax: 80, ay: 114 });
const lepas = (src, w, h, ax, ay) => ({ src: SP + src, w, h, ax, ay });
const ST = {
  // raja + crossbow: 0–1 siaga, 2–3 bidik, 4–8 hentakan, 9–10 siaga kosong, 11 jongkok, 12 melompat, 13 kena, 14 jongkok kosong, 15 ancang buang, 16/20 crossbow tanpa permata, 17 lempar, 18 angkat telapak, 19 permata tertancap
  xbow: lepas('raja-crossbow', 245, 153, 96, 150),
  siaga: raja320('cakar-siaga'), terjang: raja320('cakar-terjang'), darat: { ...raja320('cakar-mendarat'), axf: { 2: 164, 3: 164 } }, cakar1: raja320('cakar-1'), hantam: raja320('cakar-hantam'),
  kena: raja320('cakar-kena'), mundur: raja320('cakar-mundur'), tumbang: raja320('cakar-tumbang'), habis: raja320('tumbang-tanpa-permata'),
  termakan: raja320('frenzy-termakan'), amuk: { ...raja320('frenzy-mengamuk'), axf: { 2: 125 } }, fterjang: raja320('cakar-terjang-frenzy'), fdarat: { ...raja320('cakar-mendarat-frenzy'), axf: { 2: 164, 3: 164 } },
  diam: pdk('diam'), jalan: pdk('jalan'), pkena: pdk('kena'), tebasLompat: pdk('lompat-tebas'), tangkis: pdk('tangkis'),
  tebas0: pdk('tebas_naik'), tebas1: pdk('sapu_dari_kiri'), tebas2: pdk('tebas_diagonal'),
  lolos: { src: SP + 'lompat-tanpa-serang', w: 192, h: 120, ax: 80, ay: 114, ayf: { 2: 108, 3: 85, 4: 67, 5: 89 } }, mundurP: { src: SP + 'dash-mundur', w: 192, h: 120, ax: 80, ay: 113 },
  // terhempas: 0 terangkat, 1 terlempar, 2 mendarat, 3 terseret, 4 berlutut, 5 bangkit; dashMaju: tolakan, meluncur, kuda-kuda; dashTebas: meluncur, tebas, akhir
  terhempas: lepas('terhempas', 192, 120, 80, 114), dashMaju: lepas('dash-maju', 192, 120, 80, 114), dashTebas: lepas('dash-tebas', 192, 120, 80, 114), bangunkan: pdk('bangunkan-batu'),
  // 0–1 lahir dua arah, 4–7 gelombang ke kanan, 8–9 memudar, 10–11 percikan pedang
  gkejut: lepas('shockwave', 96, 85, 48, 70),
  bola: lepas('bola-crimson', 96, 128, 62, 65), efx: lepas('efek-crossbow', 96, 85, 48, 40), efc: lepas('efek-cakar', 96, 85, 48, 45), effz: lepas('frenzy-efek', 96, 85, 48, 41), efm: lepas('efek-pemurnian', 40, 36, 20, 18),
  besar: lepas('permata-besar', 29, 25, 14, 13), kecil: lepas('permata-kecil', 19, 18, 9, 9), padam: lepas('permata-kecil-padam', 19, 18, 9, 9),
  xkosong: lepas('crossbow-kosong', 92, 60, 40, 29), rebah: lepas('crossbow-tergeletak', 100, 80, 46, 77), murni: lepas('crossbow-murni', 92, 60, 40, 29), xbiru: lepas('crossbow-biru-ringkas', 56, 36, 26, 17),
  nenek: lepas('nenek-pemurnian', 128, 96, 64, 90), nenekDiam: lepas('nenek-diam', 128, 96, 64, 90), cerita: lepas('pendekar-cerita', 128, 96, 64, 90), pxbow: lepas('pendekar-crossbow', 128, 96, 64, 90),
};
const DEBU = 'debu'; ST.debu = { ...ST.efc, ay: 65 };
/* Letak mahkota per frame (kanvas 320×190): dua permata kecil melayang di atasnya. */
const MAHKOTA = { siaga: [[177,62]], terjang: [[225,110],[242,102],[240,81],[233,81]], darat: [[184,99],[122,71],[150,70],[140,73]], cakar1: [[141,50],[210,78],[226,95],[225,102]], hantam: [[153,60],[217,89],[232,92],[207,74]],
  kena: [[116,53],[88,51],[188,93],[178,69]], mundur: [[175,98],[118,70],[142,79],[175,91]], tumbang: [[121,55],[147,82],[147,107],[161,140]], termakan: [[168,93],[139,66],[188,84],[142,46]], amuk: [[190,93],[194,69],[73,55],[149,59]] };
MAHKOTA.fterjang = MAHKOTA.terjang; MAHKOTA.fdarat = MAHKOTA.darat;
const LAIR = {}, PROP = ['langit', 'jauh', 'pilar', 'pilar-patah', 'dinding-jendela', 'panji', 'takhta', 'tembok-rendah', 'puing', 'pilar-rebah', 'awan-1', 'awan-2', 'awan-3', 'wadah-api', 'bulan', 'bulan-merah', 'lantai'];
const muat = [];
const gambarBaru = src => { const i = new Image(); muat.push(new Promise(r => { i.onload = i.onerror = r; })); i.src = src + '.png'; return i; };
const perSrc = {};
for (const k in ST) { const s = ST[k]; s.kunci = k; s.img = perSrc[s.src] || (perSrc[s.src] = gambarBaru(s.src)); }
for (const n of PROP) LAIR[n] = gambarBaru(SP + 'lair-' + n);

/* ---------- Keadaan ---------- */
const G = { t: 0, tw: [], jam: null, kam: -4.3, kamT: -4.3, y0: -0.9, y0T: -0.9, gridA: 1, gridT: 1, merah: 0, merahT: 0, bulan: 0.1, bulanT: 0.1, api: false, pilarPatah: false, pilarGoyang: 0, gelap: 0, gelapT: 0, goyang: 0, kuat: 0,
  hero: { x: -2, y: 0, arah: 1 }, raja: { x: 4, y: 0, arah: -1, api: 0 }, kristal: null, kecil: [], xbow: null, nenek: null, bola: [], baut: null, fx: [], angka: [], bekas: [], titik: [], rune: null, kurva: [], lorong: [], judul: null, retak: null };
const halus = t => t * t * (3 - 2 * t), keluar = t => 1 - (1 - t) ** 2, lurus = t => t, lerp = (a, b, t) => a + (b - a) * t;
/* Semua waktu memakai jam permainan, jadi ?uji=1 dan ?cepat=1 bisa mengaturnya. */
const gerak = (ms, fn, e = lurus) => new Promise(r => { G.tw.push({ t0: G.t, ms, fn, e, r }); });
const tunggu = ms => gerak(ms, null);
const pose = (o, s, f, d = 120, ulang = false, napas = false) => { o.s = s; o.f = [].concat(f); o.d = d; o.ulang = ulang; o.napas = napas; o.t0 = G.t; };
function frame(o) { const i = Math.floor((G.t - o.t0) / o.d); return o.f[o.ulang ? i % o.f.length : Math.min(i, o.f.length - 1)]; }
const goyang = (ms = 220, kuat = 3) => { G.goyang = G.t + ms; G.kuat = kuat; };
const fx = (s, f, d, x, y, o = {}) => G.fx.push({ s, f, d, x, y, t0: G.t, ...o });
const debu = (x, o) => fx('debu', [8, 9, 10, 11], 90, x, 0, o);
const kilau = (x, y, z = 1) => fx('efx', [4, 5, 4], 90, x, y, { skala: z });
/* Satu angka per sasaran (id), tanpa simbol. jenis: 'musuh' | 'pemain' | 'pulih' (bersama/bar-nyawa). */
const angkaTerbang = (x, y, n, jenis, id = jenis, besar = false) => BarNyawa.angka(G.angka, { id, x, y, n, jenis, besar, t: G.t });
function banner(teks, ms = 1500) { G.judul = { teks, sampai: G.t + ms, t0: G.t }; }

/* ---------- Kanvas ---------- */
const $ = id => document.getElementById(id), cv = $('cv'), g = cv.getContext('2d');
let VW = 10.8, VH = 7, WR = 562, HR = 364, m = 2, KC = 2, padL = 0, padB = 0;   // satuan terlihat, ukuran dalam piksel gambar, pembesaran, piksel gambar per px CSS
function ukur() {
  const r = cv.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;
  const a = r.width / r.height, dpr = Math.min(3, window.devicePixelRatio || 1);
  VW = Math.max(10.8, 7 * a); VH = Math.max(7, 10.8 / a); WR = Math.round(VW * U); HR = Math.round(VH * U);
  m = Math.min(3, Math.max(1, Math.ceil(r.width * dpr / WR - 0.2))); cv.width = WR * m; cv.height = HR * m;
  KC = WR / r.width; padL = (VW - 10.8) / 2 * U; padB = (VH - 7) * 0.3 * U;
}
addEventListener('resize', ukur);
const SX = x => (x - G.kam) * U + padL, SY = y => HR - padB - (y - G.y0) * U;

const _warna = {};
function siluet(s, warna) {   // seluruh strip dalam satu warna (kedip putih, bayangan gerak)
  const k = s.src + warna; if (_warna[k]) return _warna[k];
  const c = document.createElement('canvas'); c.width = s.img.naturalWidth; c.height = s.img.naturalHeight; const b = c.getContext('2d');
  b.drawImage(s.img, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = warna; b.fillRect(0, 0, c.width, c.height); return (_warna[k] = c);
}
function tempel(sk, f, x, y, o = {}) {
  const s = ST[sk]; if (!s.img.naturalWidth) return;
  const ax = s.axf && s.axf[f] || s.ax, ay = s.ayf && s.ayf[f] || s.ay, z = o.skala || s.z || 1, im = o.warna ? siluet(s, o.warna) : s.img;
  g.save(); g.translate(Math.round(SX(x)), Math.round(SY(y))); if (o.arah < 0) g.scale(-1, 1); if (o.putar) g.rotate(o.putar); if (z !== 1) g.scale(z, z); if (o.alpha != null) g.globalAlpha *= Math.max(0, o.alpha);
  if (o.napas) { const b = Math.round(s.h * 0.62); g.drawImage(im, f * s.w, b, s.w, s.h - b, -ax, b - ay, s.w, s.h - b); g.drawImage(im, f * s.w, 0, s.w, b, -ax, 1 - ay, s.w, b); }
  else g.drawImage(im, f * s.w, 0, s.w, s.h, -ax, -ay, s.w, s.h);
  g.restore();
}

/* ---------- Latar Werewolf Lair (susunan sama dengan rancangan, benda berpusat di n + 0,5) ---------- */
const SUSUN = [['dinding-jendela', -9.5], ['pilar', -7.5], ['panji', -6.45], ['tembok-rendah', -4.5, 1], ['pilar-patah', -2.5], ['puing', -1.5], ['api', -0.5], ['dinding-jendela', 1.5], ['pilar', 3.5], ['puing', 4.5, 1], ['takhta', 6.5], ['panji', 8.45], ['pilar', 9.5], ['pilar-rebah', 11.5], ['tembok-rendah', 13.5], ['pilar-patah', -12.5]];
function latar() {
  const gy = Math.round(SY(0)), L = LAIR; g.fillStyle = '#2e3557'; g.fillRect(0, 0, WR, HR);
  const s = L.langit; if (s.naturalWidth) { const k = Math.max(WR / s.naturalWidth, (gy + 2) / s.naturalHeight); g.drawImage(s, 0, 0, Math.ceil(s.naturalWidth * k), gy + 2); }
  const bx = Math.round(WR * G.bulan), by = Math.round(Math.max(4, gy * 0.1));
  if (L.bulan.naturalWidth) { g.drawImage(L.bulan, bx, by); if (G.merah > 0.01) { g.globalAlpha = G.merah; g.drawImage(L['bulan-merah'], bx, by); g.globalAlpha = 1; } }
  g.globalAlpha = 0.59;
  for (const [n, fx_, fy, v] of [['awan-1', 0.42, 0.1, 1.2], ['awan-3', 0.02, 0.4, 0.7], ['awan-2', 0.74, 0.3, 1]]) { const a = L[n], w = a.naturalWidth, p = WR + w; g.drawImage(a, Math.round((((WR * fx_ - G.kam * 4 - G.t * v * 0.002) % p) + p) % p - w), Math.round(gy * fy)); }
  g.globalAlpha = 1;
  const ubin = (n, y, p) => { const a = L[n], w = a.naturalWidth; if (!w) return; for (let x = -((((Math.round(G.kam * U * p) - (p === 1 ? Math.round(padL) : 0)) % w) + w) % w); x < WR; x += w) g.drawImage(a, x, y); };
  ubin('jauh', gy - L.jauh.naturalHeight, 0.3);
  for (const [n, x, balik] of SUSUN) {
    const api = n === 'api', rusak = n === 'pilar' && x === FRENZY.xPilar && G.pilarPatah, a = L[api ? 'wadah-api' : rusak ? 'pilar-patah' : n], w = api ? 48 : a.naturalWidth, h = a.naturalHeight; if (!w) continue;
    const X = Math.round(SX(x) + (n === 'pilar' && x === FRENZY.xPilar && G.pilarGoyang > G.t ? Math.sin(G.t / 18) * 3 : 0)); if (X < -w || X > WR + w) continue;
    g.save(); g.translate(X, gy - h + 1); if (balik) g.scale(-1, 1); g.drawImage(a, api ? (G.api ? 48 * (1 + Math.floor(G.t / 130) % 4) : 0) : 0, 0, w, h, -Math.round(w / 2), 0, w, h); g.restore();
  }
  if (G.pilarPatah && L.puing.naturalWidth) g.drawImage(L.puing, Math.round(SX(FRENZY.xPilar + 0.9)), gy - L.puing.naturalHeight + 1);
  g.fillStyle = 'rgba(30,38,84,.2)'; g.fillRect(0, 0, WR, gy); if (G.merah > 0.01) { g.fillStyle = `rgba(90,14,30,${0.13 * G.merah})`; g.fillRect(0, 0, WR, gy); }
  if (HR > gy + 190) { g.fillStyle = '#0f0e1c'; g.fillRect(0, gy + 190, WR, HR - gy - 190); }
  ubin('lantai', gy - 6, 1);
}
const huruf = css => `700 ${Math.max(css * KC, 9).toFixed(1)}px "Atkinson Hyperlegible", system-ui, sans-serif`;
const T = (v => (v < 0 ? '−' : '') + Math.abs(v));
/* Origin Stone: batu titik (0, 0), digambar sebelum grid supaya angka lantai tidak tertutup (bersama/origin-stone). */
const batuAsal = OriginStone.buat(); let oBatu = () => ({ t: G.t, SX, SY, skala: 1, K: KC, m, huruf, alpha: 1 });
function grid() {
  if (G.gridA < 0.02) return; g.save(); g.globalAlpha = G.gridA; batuAsal.batasGrid(g, oBatu());
  const xa = Math.ceil(G.kam - padL / U), xb = Math.floor(G.kam + 10.8 + padL / U), ya = Math.ceil(G.y0 - padB / U), yb = Math.floor(G.y0 - padB / U + VH);
  g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath();
  for (let x = xa; x <= xb; x++) if (x) { const X = Math.round(SX(x)) + 0.5; batuAsal.garis(g, X, 0, X, HR, G.t); }
  for (let y = ya; y <= yb; y++) if (y) { const Y = Math.round(SY(y)) + 0.5; batuAsal.garis(g, 0, Y, WR, Y, G.t); } g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(SX(0), 0); g.lineTo(SX(0), HR); g.moveTo(0, SY(0)); g.lineTo(WR, SY(0)); g.stroke();
  g.font = huruf(11); g.fillStyle = '#dde3f2'; g.strokeStyle = 'rgba(10,14,30,.8)'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'top';
  const tulis = (t, x, y) => { g.strokeText(t, x, y); g.fillText(t, x, y); };
  for (let x = xa; x <= xb; x++) if (x) tulis(T(x), SX(x), SY(0) + 4);
  g.textBaseline = 'middle'; tulis('0', SX(0), SY(0) + batuAsal.ANGKA.nol);   // di dalam Origin Stone
  g.textAlign = 'right'; for (let y = ya; y <= yb; y++) if (y) tulis(T(y), SX(0) - 5, SY(y)); g.restore();
}
function label(teks, x, y, garis = '#e8c040', css = 14) {   // kotak gelap, x/y = tengah, dijaga tetap di dalam layar
  g.font = huruf(css); const w = g.measureText(teks).width + 10, h = css * KC + 7; x = Math.min(WR - w / 2 - 3, Math.max(w / 2 + 3, x)); y = Math.min(HR - h / 2 - 2, Math.max(h / 2 + 2, y));
  g.fillStyle = 'rgba(14,22,26,.92)'; g.strokeStyle = garis; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - h / 2, w, h, 4) : g.rect(x - w / 2, y - h / 2, w, h); g.fill(); g.stroke();
  g.fillStyle = '#ffe14a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, x, y + 0.5);
}
function kurva() {
  for (const k of G.kurva) for (const [w, c] of [[4, 'rgba(20,16,30,.75)'], [2, k.warna]]) {
    g.strokeStyle = c; g.lineWidth = w; g.setLineDash(k.putus === false ? [] : [7, 5]); g.beginPath();
    for (let i = 0; i <= 60; i++) { const x = lerp(k.dari, k.ke, i / 60 * (k.u ?? 1)); (i ? g.lineTo : g.moveTo).call(g, SX(x), SY(k.fn(x))); } g.stroke(); g.setLineDash([]);
  }
}
function gambarTitik() {
  for (const t of G.titik) { g.fillStyle = t.warna; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(SX(t.x), SY(0), 4.5, 0, 7); g.fill(); g.stroke(); label(t.tanya ? '?' : `(${T(t.x)}, 0)`, SX(t.x), SY(0) + 14 + 18 * Math.max(1, KC * 0.8), t.warna); }
  if (G.rune) { const [x, y] = G.rune.titik, r = 11 + Math.sin(G.t / 200) * 1.5, X = SX(x), Y = SY(y);
    if (!G.rune.polos) { g.save(); g.translate(X, Y); g.rotate(G.t / 1500); for (const [w, c] of [[5, 'rgba(20,10,30,.8)'], [2, '#ffe14a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.strokeRect(-r * 0.62, -r * 0.62, r * 1.24, r * 1.24); } g.restore(); }
    else for (const [w, c] of [[5, 'rgba(20,10,30,.8)'], [2, '#ffe14a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(X, Y, 28 + Math.sin(G.t / 160) * 2, 0, 7); g.stroke(); }
    label(`(${T(x)}, ${T(y)})`, X + (G.rune.polos ? 62 * (G.rune.sisi || 1) : 0), Y - (G.rune.polos ? 20 : 26)); }
}
function gambarRaja() {
  const r = G.raja; if (!r.s) return; const f = frame(r);
  for (const b of G.bekas) tempel(b.s, b.f, b.x, b.y, { arah: b.arah, warna: b.warna, alpha: 0.5 * (1 - (G.t - b.t0) / 190) });
  for (let k = 0; k < r.api; k++) tempel('effz', (Math.floor(G.t / 110) + k) % 4, r.x + [-1.35, 1.3, -0.6, 0.65, 0][k], r.y + [0, 0, 0.5, 0.5, 0.9][k] + 0.69, {});
  const o = { arah: r.arah, napas: r.napas && Math.floor(G.t / 420) % 2 === 1 }; const x = r.x + (r.getar ? Math.sin(G.t / 14) * 0.025 : 0);
  tempel(r.s, f, x, r.y, o); if (r.putih > G.t) tempel(r.s, f, x, r.y, { ...o, warna: '#fff4e8' }); else if (r.merah) tempel(r.s, f, x, r.y, { ...o, warna: '#e21e2c', alpha: r.merah });
}
function gambarBola(b) {
  const e = 0.02, dx = b.arah * e, sud = Math.atan2(-(b.fn(b.x + dx) - b.fn(b.x)), dx);
  tempel('bola', Math.floor(G.t / 90) % 4, b.x, b.fn(b.x), { putar: sud });
}
function gambarLorong() {   // galian bola yang menyelam
  if (!G.lorong.length) return; g.save(); g.beginPath(); g.rect(0, SY(0) + 1, WR, HR); g.clip(); g.fillStyle = '#161020';
  for (const [x, y] of G.lorong) { g.beginPath(); g.ellipse(SX(x), SY(y), 17, 15, 0, 0, 7); g.fill(); } g.restore();
}
/* Busur Parabola: selalu melayang di belakang pendekar, diam selama hitung cepat (bersama/gear). */
const gear = GearParabola.buat({ crystal: ['ungu'] });
function gambarGear() { gear.gambar(g, G.hero, { t: G.t, SX, SY, tenang: !!G.jam, batas: [0, WR] }); }
/* Bar nyawa pendekar + kombo di atas kepalanya. Nyawa raja ada di bar di atas arena, nyawa Dire Wolf dan Moon Guard di atas badannya. */
const barNyawa = BarNyawa.buat();
function gambarBar() {
  const h = G.hero; if (!G.bar || !h.s) return;
  const M = COMBAT.kawanan[G.fase], R_ = G.raja, musuh = M && R_.hp > 0 && R_.s ? [{ id: G.fase, X: SX(R_.x), Y: SY(R_.y + R_.tinggi), lebar: U * 1.3, nyawa: R_.hp, maks: M.nyawa, warna: BarNyawa.WARNA.musuh }] : [];
  barNyawa.gambar(g, { t: G.t, K: KC, W: WR }, [...musuh, { id: 'pemain', X: SX(h.x), Y: SY(h.y + 1.5), lebar: U, nyawa: h.hp, maks: COMBAT.pendekar.nyawa, kombo: komboAktif() ? G.kombo : null, komboMaks: COMBAT.kombo.maks }]);
}
function gambar() {
  g.setTransform(m, 0, 0, m, 0, 0); g.imageSmoothingEnabled = false; g.save();
  if (G.goyang > G.t) g.translate(Math.round((Math.random() - 0.5) * 2 * G.kuat), Math.round((Math.random() - 0.5) * G.kuat));
  latar(); gambarLorong(); gambarGear(); batuAsal.gambar(g, oBatu()); grid(); kurva();
  const x = G.xbow; if (x) { if (x.putar != null) tempel(x.s, x.f, x.x, x.y, { putar: x.putar, skala: x.skala }); else tempel(x.s, x.f, x.x, x.y); }
  for (const e of G.fx) if (e.belakang) gambarFx(e);
  gambarRaja();
  if (G.nenek) tempel(G.nenek.s, G.nenek.f, G.nenek.x, G.nenek.y || 0);
  const h = G.hero; if (h.s) { const f = frame(h); tempel(h.s, f, h.x, h.y, { arah: h.arah }); if (h.putih > G.t) tempel(h.s, f, h.x, h.y, { arah: h.arah, warna: '#fff' }); }
  if (x && x.depan) tempel(x.s, x.f, x.x, x.y);
  if (G.baut) tempel('efx', Math.floor(G.t / 90) % 4, G.baut.x, G.baut.y, { putar: G.baut.putar });
  if (G.kristal) { const k = G.kristal; if (k.bara) for (let i = 0; i < 3; i++) { const q = (G.t / 30 + i * 5) % 14; g.fillStyle = ['#ffaa5a', '#e22832', '#781222'][Math.floor(q / 5)]; g.fillRect(Math.round(SX(k.x) + (i * 7) % 9 - 4), Math.round(SY(k.y) + 8 + q), 2, 2); } tempel('besar', 0, k.x, k.y + Math.sin(G.t / 260) * 0.04, { skala: k.skala }); }
  for (const p of G.kecil) tempel(p.padam ? 'padam' : 'kecil', 0, p.x, p.y);
  for (const b of G.bola) gambarBola(b);
  for (const e of G.fx) if (!e.belakang) gambarFx(e);
  gambarBar(); batuAsal.gambarDepan(g, oBatu()); gambarTitik(); batuAsal.panah(g, { ...oBatu(), alpha: G.gridA }, WR);
  BarNyawa.gambarAngka(g, G.angka, { t: G.t, K: KC, W: WR, SX, SY });
  if (G.retak != null) { const z = Math.max(1, KC * 0.7); g.save(); g.translate(WR - 40 * z - 6, 40 * z + 6); g.scale(z, z); g.fillStyle = 'rgba(14,22,26,.92)'; g.strokeStyle = '#96283a'; g.lineWidth = 2; g.fillRect(-38, -38, 76, 78); g.strokeRect(-38, -38, 76, 78); g.drawImage(ST.effz.img, (4 + G.retak) * 96, 0, 96, 85, -48, -56, 96, 85); g.font = '700 15px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe14a'; g.fillText(`${G.retak}/${COMBAT.retakanKristal}`, 0, 29); g.restore(); }
  if (G.judul) { const u = Math.min(1, (G.t - G.judul.t0) / 160, (G.judul.sampai - G.t) / 200); g.save(); g.globalAlpha = Math.max(0, u); label(G.judul.teks, WR / 2, 18 * Math.max(1, KC), '#96283a', 19); g.restore(); }
  gambarKilat(); g.restore();
  if (cutIn) cutIn.gambar();
  if (G.gelap > 0.01) { g.fillStyle = `rgba(12,8,20,${G.gelap})`; g.fillRect(0, 0, WR, HR); }
}
function gambarFx(e) { const i = Math.floor((G.t - e.t0) / e.d); if (e.gambar) return e.gambar((G.t - e.t0) / e.d); if (i < e.f.length) tempel(e.s, e.f[i], e.x + (e.vx || 0) * (G.t - e.t0) / 1000, e.y, e); }

const cutIn = typeof CutIn === 'undefined' ? null : CutIn.buat('werewolf-king', { cv, g, jam: () => G.t, tunggu });   // Crimson Frenzy; Co-op dan Time Attack tidak memuatnya

/* ---------- Jam ---------- */
const dekati = (a, b, dt, tau) => b + (a - b) * Math.exp(-dt / tau);
function langkah(dt) {
  G.t += dt;
  G.kam = dekati(G.kam, G.kamT, dt, 330); G.y0 = dekati(G.y0, G.y0T, dt, 330); G.gridA = dekati(G.gridA, G.gridT, dt, 220); G.merah = dekati(G.merah, G.merahT, dt, 700); G.bulan = dekati(G.bulan, G.bulanT, dt, 900); G.gelap = dekati(G.gelap, G.gelapT, dt, 120);
  const sb = SX(0) / WR, lb = 96 / WR; if (G.gridT && sb > G.bulanT - 0.02 && sb < G.bulanT + lb + 0.02) G.bulanT = G.bulanT < 0.4 ? 0.72 : 0.1;   // bulan tidak menimpa sumbu y
  const siap = [];
  for (const w of G.tw) { const u = Math.min(1, w.ms ? (G.t - w.t0) / w.ms : 1); if (w.fn) w.fn(w.e(u)); if (u >= 1) { w.habis = true; siap.push(w); } }
  G.tw = G.tw.filter(w => !w.habis);
  if (G.jam) G.jam();
  batuAsal.lewati(G.hero.x, G.t);
  const r = G.raja, k = G.kristal;
  for (const [o, warna] of [[r, '#ce1e34'], [G.hero, '#dfe8ff']]) if (o.jejak && G.t - (o.jejakT || 0) > 45) { o.jejakT = G.t; G.bekas.push({ s: o.s, f: frame(o), x: o.x, y: o.y, arah: o.arah, t0: G.t, warna }); }
  G.bekas = G.bekas.filter(b => G.t - b.t0 < 190);
  if (k && k.ikut) { const [x, y] = k.ikut(); k.x = dekati(k.x, x, dt, k.tau || 130); k.y = dekati(k.y, y, dt, k.tau || 130); }
  G.kecil.forEach((p, i) => { if (!p.ikut) return; const [x, y] = letakKecil(i); p.x = dekati(p.x, x, dt, 84); p.y = dekati(p.y, y, dt, 84); });
  for (const b of G.bola) if (b.fn(b.x) < 0) G.lorong.push([b.x, b.fn(b.x)]);
  G.fx = G.fx.filter(e => G.t - e.t0 < e.d * (e.f ? e.f.length : 1)); if (G.judul && G.t > G.judul.sampai) G.judul = null;
  siap.forEach(w => w.r());
}
/* Dua permata kecil melayang di atas mahkota raja. */
function letakKecil(i) {
  const r = G.raja, tabel = MAHKOTA[r.s], f = frame(r); if (!tabel) return [r.x + r.arah * [0.07, 0.73][i], r.y + 3.05 + Math.sin(G.t / 250 + i * 2.2) * 0.05];
  const [mx, my] = tabel[f] || tabel[0], b = r.s.endsWith('darat') && f > 1 ? -1 : 1, ax = ST[r.s].axf && ST[r.s].axf[f] || 150;
  return [r.x + r.arah * (mx - ax + b * [-22, 13][i]) / U, r.y + (186 - my + [24, 21][i] + Math.sin(G.t / 250 + i * 2.2) * 2.5) / U];
}

/* ---------- Panel ---------- */
const isi = $('isi');
const fmt = v => (v < 0 ? '−' : '') + String(Math.abs(Math.round(v * 100) / 100)).replace('.', ',');
function angka(v) { for (let d = 1; d <= 16; d++) { const n = Math.round(Math.abs(v) * d); if (Math.abs(Math.abs(v) * d - n) < 1e-6) return (v < 0 ? '−' : '') + (d === 1 ? n : `<span class="pc" aria-label="${n} per ${d}"><span>${n}</span><span>${d}</span></span>`); } return fmt(v); }
const faktor = p => p === 0 ? 'x' : `(x ${p > 0 ? '−' : '+'} ${Math.abs(p)})`;
const rumus = (a, p, q) => `<span class="rm">y = ${a === 1 ? '' : a === -1 ? '−' : angka(a)}${p !== 0 && q === 0 ? faktor(q) + faktor(p) : faktor(p) + faktor(q)}</span>`;
const fungsi = ([a, p, q]) => x => a * (x - p) * (x - q);
const acak = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const DATA = { pilihSalah: 0, pilihBenar: 0, qteBenar: 0, qteSalah: 0, ulang: 0, ultimate: 0, charge: 0 };
/* Tulisan matematika di panel: variabel x dan y miring berkait (kelas .v) supaya tidak tertukar dengan tanda kali, dan hitungan tidak
   terpotong baris. Bagian di dalam tag HTML tidak disentuh. */
const mat = html => tandaiCari(String(html).split(/(<[^>]*>)/).map((s, i) => i % 2 ? s : s.replace(/ ([=+−:]) /g, '\u00a0$1\u00a0').replace(/([\d)]) · (?=[\d(−])/g, '$1\u00a0·\u00a0').replace(/\b[xy]\b/g, '<i class="v">$&</i>')).join(''));
/* Pilihan ganda tanpa batas waktu. daftar: [{html, benar, mati}] → indeks yang dipilih. ultimate: dipanggil bila tombol ULTIMATE yang ditekan (tombolnya hanya ada bila diisi). */
function pilihan({ judul, ket, titik = '', daftar, tombol, ultimate, umpan = '', kelas = '' }) {
  return new Promise(res => {
    let p = -1;
    isi.innerHTML = mat(`<p class="judulS">${judul}</p><p class="ket">${ket}</p>${titik ? `<p class="titik">${titik}</p>` : ''}<div class="opsi" role="radiogroup">${daftar.map((o, i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}" class="${o.mati ? 'salah' : ''}" ${o.mati ? 'disabled' : ''}${Q.get('uji') && o.benar ? ' data-benar="1"' : ''}><span class="h">${'ABCD'[i]}</span>${o.html}</button>`).join('')}</div><div class="aksi"><button class="play" id="ok" type="button" disabled>${tombol}</button>${ultimate ? '<button class="play ult" id="ult" type="button" disabled>ULTIMATE</button>' : ''}</div><p class="umpan ${kelas}" id="umpan">${umpan}</p>`);
    const pilih = i => { if (daftar[i] && !daftar[i].mati) { p = i; isi.querySelectorAll('.opsi button').forEach((b, k) => b.setAttribute('aria-checked', k === i)); $('ok').disabled = false; if (ultimate) $('ult').disabled = false; } };
    const ok = () => { if (p < 0) return; G.tekan = null; isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); res(p); };
    isi.querySelector('.opsi').onclick = e => { const b = e.target.closest('button'); if (b) pilih(+b.dataset.i); }; $('ok').onclick = ok; const ult = () => { if (p >= 0 && ultimate) { ultimate(); ok(); } }; if (ultimate) $('ult').onclick = ult;
    G.tekan = k => { const i = '1234'.includes(k) ? +k - 1 : 'abcd'.indexOf(k.toLowerCase()); if (k === 'Enter') ok(); else if (k.toLowerCase() === 'u') ult(); else if (k.length === 1 && i >= 0) pilih(i); };
  });
}
const teksPanel = (judul, ket, kelas = '') => { isi.innerHTML = mat(`<p class="judulS">${judul}</p><p class="umpan ${kelas}" id="umpan">${ket}</p>`); };
const setUmpan = (html, kelas) => { const u = $('umpan'); if (u) { u.className = 'umpan ' + (kelas || ''); u.innerHTML = mat(html); } };
function dialog(nama, teks, tombol = 'Lanjut') {
  return new Promise(res => { isi.innerHTML = mat(`<p class="judulS">${nama}</p><p class="cerita">${teks}</p><button class="play" id="ok" type="button">${tombol}</button>`); const ok = () => { G.tekan = null; $('ok').disabled = true; res(); }; $('ok').onclick = ok; G.tekan = k => { if (k === 'Enter' || k === ' ') ok(); }; });
}
/* ---------- Hitung cepat (bilangan negatif, satu operasi) ---------- */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), sgn = () => Math.random() < 0.5 ? -1 : 1, par = v => v < 0 ? `(−${-v})` : String(v);
function pasang([lo, hi]) { let x, y; do { x = sgn() * rnd(lo, hi); y = sgn() * rnd(lo, hi); } while (x > 0 && y > 0); return [x, y]; }
function soalQte(op) {
  const R = COMBAT.hitungCepat; let x, y, ans;
  if (op === '+' || op === '−') do { [x, y] = pasang(R.tambah); ans = op === '+' ? x + y : x - y; } while (ans === 0 || Math.abs(x) === Math.abs(y));
  else if (op === '×') { [x, y] = pasang(R.kali); ans = x * y; } else { [ans, y] = pasang(R.kali); x = ans * y; }
  const ax = Math.abs(x), ay = Math.abs(y), w = op === '+' ? x - y : x + y;
  const cand = op === '+' || op === '−' ? [-ans, w, -w, ans + 2, ans - 2] : op === '×' ? [-ans, ans + (ans < 0 ? -ay : ay), x + y, ans + 1] : [-ans, ans + 1, ans - 1, y];
  const opts = [ans]; for (const c of cand) if (c !== 0 && !opts.includes(c) && opts.length < 4) opts.push(c); for (let d = 2; opts.length < 4; d++) if (!opts.includes(ans + d)) opts.push(ans + d);
  const sama = (x < 0) === (y < 0), tanda = op === '×' ? '·' : op;   // kali ditulis 7 · (−3), supaya tidak tertukar dengan variabel x
  const why = op === '×' || op === ':' ? `Tanda ${sama ? 'sama hasilnya positif' : 'berbeda hasilnya negatif'}: ${T(x)} ${tanda} ${par(y)} = ${T(ans)}.` : y < 0 ? `${T(x)} ${op} ${par(y)} = ${T(x)} ${op === '+' ? '−' : '+'} ${ay} = ${T(ans)}.` : `${T(x)} ${op} ${ay} = ${T(ans)}.`;
  return { teks: `${T(x)} ${tanda} ${par(y)} = ?`, ans, opts: acak(opts), why };
}
/* o: judul, ket, op (atau soal yang sudah jadi), waktu (detik), tanpaKombo, tiap(u) dipanggil tiap langkah dengan u = bagian waktu yang terpakai */
function qte(o) {
  return new Promise(res => {
    const q = o.soal || soalQte(o.op), t0 = G.t, batas = o.waktu * G.tingkat.waktu * 1000;
    isi.innerHTML = mat(`<p class="judulS">${o.judul}</p>${o.atas || ''}<div class="soal">${q.teks}</div><div class="waktu"><i id="waktu"></i></div><div class="jawab">${q.opts.map((v, j) => `<button type="button" data-tekan-cepat data-j="${j}"${Q.get('uji') && v === q.ans ? ' data-benar="1"' : ''}>${angka(v)}</button>`).join('')}</div><p class="umpan" id="umpan">${o.ket || ''}</p>`);
    const jawab = j => {
      G.jam = null; G.tekan = null; const benar = j >= 0 && q.opts[j] === q.ans; DATA[benar ? 'qteBenar' : 'qteSalah']++; if (!o.tanpaKombo) tambahKombo(benar ? KB.hitungBenar : KB.hitungSalah);
      isi.querySelectorAll('.jawab button').forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.ans) b.classList.add('ok'); else if (k === j) b.classList.add('no'); });
      setUmpan(benar ? '✓ Benar!' : (j < 0 ? 'Waktu habis. ' : '') + q.why, benar ? 'benar' : 'salah'); res({ benar, q });
    };
    isi.querySelector('.jawab').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) jawab(+b.dataset.j); };
    G.tekan = k => { const i = '1234'.indexOf(k); if (k.length === 1 && i >= 0) jawab(i); };
    G.jam = () => { const u = Math.min(1, (G.t - t0) / batas), w = $('waktu'); if (w) w.style.width = (1 - u) * 100 + '%'; if (o.tiap) o.tiap(u); if (u >= 1) jawab(-1); };
  });
}
document.addEventListener('keydown', e => { if (G.tekan && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { G.tekan(e.key); if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); } });
