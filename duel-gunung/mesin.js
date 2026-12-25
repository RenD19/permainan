/* Mesin Level 3: sprite, kamera, latar gunung, medan, efek, panel, soal hitung cepat. Alur pertarungan ada di pertarungan.js.
   Dasarnya sama dengan duel-werewolf/mesin.js; yang baru: pijakan bertingkat, bentuk puncak, dan dua senjata. */
'use strict';
const Q = new URLSearchParams(location.search), LAJU = Q.get('cepat') ? 3 : 1;
const U = 52;   // 1 satuan grid = 52 piksel gambar

/* ---------- Sprite: w/h = ukuran frame, ax = sumbu badan, ay = baris telapak ---------- */
const DP = '../duel-pertama/sprite/', DW = '../duel-werewolf/sprite/', SP = 'sprite/';
const pdk = src => ({ src: DP + src, w: 192, h: 120, ax: 80, ay: 114 });
const lepas = (src, w, h, ax, ay) => ({ src, w, h, ax, ay });
const ST = {
  diam: pdk('diam'), pkena: pdk('kena'), lompat: pdk('lompat'), jalan: pdk('jalan'), tebas0: pdk('tebas_naik'), tebas2: pdk('tebas_diagonal'),
  lolos: { ...pdk(''), src: DW + 'lompat-tanpa-serang', ayf: { 2: 108, 3: 85, 4: 67, 5: 89 } },
  terhempas: lepas(DW + 'terhempas', 192, 120, 80, 114),       // 0 terangkat, 1 terlempar, 2 mendarat, 3 terseret, 4 berlutut, 5 bangkit
  pxbow: lepas(DW + 'pendekar-crossbow', 128, 96, 64, 90),     // 0 siaga, 1 bidik, 2 hentakan
  efc: lepas(DW + 'efek-cakar', 96, 85, 48, 45), debu: lepas(DW + 'efek-cakar', 96, 85, 48, 65), efx: lepas(DW + 'efek-crossbow', 96, 85, 48, 40),
  bola: lepas(SP + 'bola-biru', 58, 77, 37, 39), panah: lepas(SP + 'panah-biru', 58, 51, 29, 24), kristal: lepas(SP + 'kristal', 32, 48, 16, 46),
  bulu: lepas(SP + 'efek-bulu', 96, 80, 48, 40), angin: lepas(SP + 'efek-angin', 96, 80, 48, 40), batu: lepas(SP + 'efek-batu', 96, 80, 48, 40),
  // Staff of Vertex tanpa crystal, karena crystal putih masih di dalam wyvern. pstaff: 0 siaga, 1 mencabut, 2 mengangkat, 3 merapal, 4 pukulan, 5 tongkat di gear
  tongkat: lepas(SP + 'tongkat', 48, 72, 24, 70), pstaff: lepas(SP + 'pendekar-staff', 128, 96, 64, 90),
  naik: lepas(SP + 'naik', 96, 72, 48, 71), runtuh: lepas(SP + 'runtuh', 96, 84, 48, 83),
};
for (const m in POSE) ST[m] = { src: SP + m, w: POSE[m].w, h: POSE[m].h, ax: 0, ay: 0, axf: {}, ayf: {} };
for (const m in POSE) for (const [i, x, y] of Object.values(POSE[m].pose)) { ST[m].axf[i] = x; ST[m].ayf[i] = y; }
const GUNUNG = {}, muat = [], perSrc = {};
const gambarBaru = src => { const i = new Image(); muat.push(new Promise(r => { i.onload = i.onerror = r; })); i.src = src + '.png'; return i; };
for (const k in ST) { const s = ST[k]; s.kunci = k; s.img = perSrc[s.src] || (perSrc[s.src] = gambarBaru(s.src)); }
for (const n of ['langit', 'jauh', 'lantai', 'tanah-dalam', 'awan-1', 'awan-2', 'awan-3', 'apung-1', 'apung-2', 'apung-3', 'dinding-tebing', 'batu-salju', 'gapura-batu', 'pinus', 'menara-batu', 'tumpukan-batu', 'sarang', 'puing-kecil', 'puing-besar', 'pecahan-1', 'pecahan-2', 'pecahan-3', 'pecahan-4', 'pecahan-5', ...Object.keys(UKURAN_MEDAN)]) GUNUNG[n] = gambarBaru(SP + n);

/* ---------- Keadaan ---------- */
const G = { t: 0, tw: [], jam: null, kam: -4.4, kamT: -4.4, y0: -0.9, y0T: -0.9, gridA: 1, gridT: 1, gelap: 0, gelapT: 0, goyang: 0, kuat: 0, tenang: false,
  medan: { c: 1, benda: [] }, hero: { x: -2, y: 0, arah: 1 }, musuh: { x: 4, y: 3, arah: -1 }, kristal: [], bola: [], panah: null, batu: null, pecah: [], staff: null, fx: [], angka: [], bekas: [], titik: [], sasaran: null, kurva: [], judul: null };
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
const angkaTerbang = (x, y, n, jenis, id = jenis, besar = false) => BarNyawa.angka(G.angka, { id, x, y, n, jenis, besar, t: G.t });
function banner(teks, ms = 1500) { G.judul = { teks, sampai: G.t + ms, t0: G.t }; }

/* ---------- Kanvas ---------- */
const $ = id => document.getElementById(id), cv = $('cv'), g = cv.getContext('2d');
let VW = 10.8, VH = 7, WR = 562, HR = 364, m = 2, KC = 2, padL = 0, padB = 0;   // satuan terlihat, ukuran dalam piksel gambar, pembesaran, piksel gambar per px CSS
function ukur() {
  const r = cv.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;
  const a = r.width / r.height, dpr = Math.min(3, window.devicePixelRatio || 1);
  VW = Math.max(10.8, 7.5 * a); VH = Math.max(7.5, 10.8 / a); WR = Math.round(VW * U); HR = Math.round(VH * U);
  m = Math.min(3, Math.max(1, Math.ceil(r.width * dpr / WR - 0.2))); cv.width = WR * m; cv.height = HR * m;
  KC = WR / r.width; padL = (VW - 10.8) / 2 * U; padB = (VH - 7.5) * 0.3 * U;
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
  const ax = s.axf && s.axf[f] || s.ax, ay = s.ayf && s.ayf[f] || s.ay, z = (o.skala || 1) * (s.z || 1), im = o.warna ? siluet(s, o.warna) : s.img;
  g.save(); g.translate(Math.round(SX(x)), Math.round(SY(y))); if (o.arah < 0) g.scale(-1, 1); if (o.putar) g.rotate(o.putar); if (z !== 1) g.scale(z, z); if (o.alpha != null) g.globalAlpha *= Math.max(0, o.alpha);
  if (o.napas) { const b = Math.round(s.h * 0.62); g.drawImage(im, f * s.w, b, s.w, s.h - b, -ax, b - ay, s.w, s.h - b); g.drawImage(im, f * s.w, 0, s.w, b, -ax, 1 - ay, s.w, b); }
  else g.drawImage(im, f * s.w, 0, s.w, s.h, -ax, -ay, s.w, s.h);
  g.restore();
}

/* ---------- Latar gunung (susunan sama dengan rancangan, benda berpusat di n + 0,5) ---------- */
const SUSUN = [['dinding-tebing', -9.5], ['batu-salju', -7.5], ['gapura-batu', -5.5], ['pinus', -3.5], ['menara-batu', -2.5], ['tumpukan-batu', -0.5], ['pinus', 1.5, 1], ['batu-salju', 3.5, 1], ['dinding-tebing', 5.5, 1], ['menara-batu', 7.5, 1], ['sarang', 9.5], ['gapura-batu', 11.5], ['pinus', 13.5]];
function ubin(n, y, p) { const a = GUNUNG[n], w = a.naturalWidth; if (!w) return; for (let x = -((((Math.round(G.kam * U * p) - (p === 1 ? Math.round(padL) : 0)) % w) + w) % w); x < WR; x += w) g.drawImage(a, x, y); }
function latar() {
  const gy = Math.round(SY(0)), L = GUNUNG; g.fillStyle = '#2a365c'; g.fillRect(0, 0, WR, HR);
  const s = L.langit; if (s.naturalWidth) { const k = Math.max(WR / s.naturalWidth, 1); g.drawImage(s, 0, 0, Math.ceil(s.naturalWidth * k), gy + 2); }
  g.globalAlpha = 0.59;
  for (const [n, fx_, fy, v] of [['awan-1', 0.42, 0.08, 1.2], ['awan-3', 0.02, 0.24, 0.7], ['awan-2', 0.8, 0.36, 1]]) { const a = L[n], w = a.naturalWidth, p = WR + w; g.drawImage(a, Math.round((((WR * fx_ - G.kam * 4 - G.t * v * 0.002) % p) + p) % p - w), Math.round(gy * fy)); }
  g.globalAlpha = 1; ubin('jauh', gy - L.jauh.naturalHeight, 0.3);
  // batu melayang dipudarkan dan ikut kamera lebih lambat, supaya tidak dikira pijakan
  g.globalAlpha = 0.55; [['apung-1', -4.2, 3.9], ['apung-2', 4.9, 4.6], ['apung-3', 0.2, 3.1], ['apung-3', 8.3, 3.6]].forEach(([n, x, y], i) => g.drawImage(L[n], Math.round((x - G.kam * 0.6) * U + padL), Math.round(gy - y * U + 3 * Math.sin(G.t / 700 + i * 2)))); g.globalAlpha = 1;
  for (const [n, x, balik] of SUSUN) { const a = L[n], w = a.naturalWidth, X = Math.round(SX(x)); if (!w || X < -w || X > WR + w) continue; g.save(); g.translate(X, gy - a.naturalHeight + 1); if (balik) g.scale(-1, 1); g.drawImage(a, -Math.round(w / 2), 0); g.restore(); }
  g.fillStyle = 'rgba(38,60,112,.16)'; g.fillRect(0, 0, WR, gy);
}
function medan() {   // baris teratas gambar = garis pijak; bukit dan tebing terbenam di balik tanah
  const gy = Math.round(SY(0));
  for (const b of G.medan.benda) { const a = GUNUNG[b.n], x = SX(b.x + (b.getar ? Math.sin(G.t / 16) * 0.03 : 0)); if (a.naturalWidth) { g.globalAlpha = b.alpha ?? 1; g.drawImage(a, Math.round(x - UKURAN_MEDAN[b.n].px), Math.round(SY(b.y))); g.globalAlpha = 1; } }
}
function tanah() { const gy = Math.round(SY(0)), h = GUNUNG.lantai.naturalHeight - 7; g.fillStyle = '#28324f'; if (HR > gy + h) g.fillRect(0, gy + h, WR, HR - gy - h); ubin('lantai', gy - 6, 1); }
const huruf = css => `700 ${Math.max(css * KC, 9).toFixed(1)}px "Atkinson Hyperlegible", system-ui, sans-serif`;
const T = (v => (v < 0 ? '−' : '') + Math.abs(v));
/* Origin Stone: batu titik (0, 0), digambar sebelum grid supaya angka lantai tidak tertutup (bersama/origin-stone). */
const batuAsal = OriginStone.buat(), oBatu = () => ({ t: G.t, SX, SY, skala: 1, K: KC, m, huruf, alpha: 1 });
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
const kotakLabel = [];   // letak label dan sasaran di gambar yang sedang dibuat: [kiri, atas, kanan, bawah]
function label(teks, x, y, garis = '#e8c040', css = 14) {   // kotak gelap, x/y = tengah, dijaga tetap di dalam layar
  g.font = huruf(css); const w = g.measureText(teks).width + 10, h = css * KC + 7; x = Math.min(WR - w / 2 - 3, Math.max(w / 2 + 3, x)); y = Math.min(HR - h / 2 - 2, Math.max(h / 2 + 2, y)); kotakLabel.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2]);
  g.fillStyle = 'rgba(14,22,26,.92)'; g.strokeStyle = garis; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - h / 2, w, h, 4) : g.rect(x - w / 2, y - h / 2, w, h); g.fill(); g.stroke();
  g.fillStyle = '#ffe14a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, x, y + 0.5);
}
/* Judul serangan di tengah atas arena. Bila di sana ada label koordinat atau sasaran, judul bergeser ke kiri atau kanan, lalu ke bawah.
   Letaknya diingat selama judul tampil, supaya tidak melompat-lompat. */
function gambarJudul() {
  const J = G.judul, z = Math.max(1, KC), css = 19; g.font = huruf(css); const w = g.measureText(J.teks).width + 10, h = css * KC + 7, sela = 3;
  const bebas = ([x, y]) => x >= w / 2 + 3 && x <= WR - w / 2 - 3 && !kotakLabel.some(k => k[0] < x + w / 2 + sela && k[2] > x - w / 2 - sela && k[1] < y + h / 2 + sela && k[3] > y - h / 2 - sela);
  if (!J.letak || !bebas(J.letak)) {
    J.letak = [WR / 2, 18 * z];
    cari: for (let y = 18 * z; y < HR * 0.6; y += 6) for (const x of [WR / 2, ...kotakLabel.flatMap(k => [k[0] - w / 2 - sela, k[2] + w / 2 + sela]).sort((a, b) => Math.abs(a - WR / 2) - Math.abs(b - WR / 2))]) if (bebas([x, y])) { J.letak = [x, y]; break cari; }
  }
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, (G.t - J.t0) / 160, (J.sampai - G.t) / 200)); label(J.teks, ...J.letak, '#b8742c', css); g.restore();
}
function kurva() {
  for (const k of G.kurva) for (const [w, c] of [[4, 'rgba(20,16,30,.75)'], [2, k.warna]]) {
    g.strokeStyle = c; g.lineWidth = w; g.setLineDash(k.putus === false ? [] : [7, 5]); g.beginPath();
    for (let i = 0; i <= 60; i++) { const x = lerp(k.dari, k.ke, i / 60 * (k.u ?? 1)); (i ? g.lineTo : g.moveTo).call(g, SX(x), SY(k.fn(x))); } g.stroke(); g.setLineDash([]);
  }
}
/* Titik: {x, y, warna, teks?}. Sasaran: titik puncak pada musuh. */
function gambarTitik() {
  const z = Math.max(1, KC * 0.8);
  for (const t of G.titik) { const y = t.y || 0; g.fillStyle = t.warna; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(SX(t.x), SY(y), 4.5 * z, 0, 7); g.fill(); g.stroke(); label(t.teks || `(${T(t.x)}, ${T(y)})`, SX(t.x), SY(y) + (t.atas ? -20 * z : 14 + 18 * z), t.warna); }
  if (G.sasaran) { const [x, y] = G.sasaran.titik, r = (11 + Math.sin(G.t / 200) * 1.5) * Math.min(1.5, z), X = SX(x), Y = SY(y); kotakLabel.push([X - r * 1.4, Y - r * 1.4, X + r * 1.4, Y + r * 1.4]); g.save(); g.translate(X, Y); g.rotate(G.t / 1500); for (const [w, c] of [[5, 'rgba(20,10,30,.8)'], [2, '#ffe14a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-r * 1.4, 0); g.lineTo(r * 1.4, 0); g.moveTo(0, -r * 1.4); g.lineTo(0, r * 1.4); g.stroke(); } g.restore(); label(G.sasaran.teks || (G.sasaran.tutup ? 'puncak (?, ?)' : `puncak (${T(x)}, ${T(y)})`), X, Y - 26 * z); }
}
function gambarMusuh() {
  const r = G.musuh; if (!r.s || r.hilang) return; const f = frame(r), o = { arah: r.arah, putar: r.putar };
  for (const b of G.bekas) tempel(b.s, b.f, b.x, b.y, { arah: b.arah, warna: b.warna, alpha: 0.45 * (1 - (G.t - b.t0) / 190) });
  const x = r.x + (r.getar ? Math.sin(G.t / 14) * 0.03 : 0), y = r.y + (r.melayang ? Math.sin(G.t / 230) * 0.05 : 0); tempel(r.s, f, x, y, o); if (r.putih > G.t) tempel(r.s, f, x, y, { ...o, warna: '#fff4e8' });
}
/* Bar nyawa di atas pendekar dan musuh biasa. Nyawa boss (boss: true di angka-combat.js) ada di bar di atas arena. */
const barNyawa = BarNyawa.buat(), TINGGI_BAR = { hawk: { udara: 1.4, darat: 1.4 }, griffin: { udara: 1.55, darat: 2.4 } };   // satuan di atas titik acuan musuh
const POSE_UDARA = new Set(['terbang-naik', 'terbang-turun', 'terbang-datar', 'kena-udara', 'lari-2', 'terkam-naik', 'terkam-turun'].map(n => POSE.griffin.pose[n][0]));   // titik acuannya di badan, bukan di telapak
function tinggiBar(r) {   // bergeser halus saat Griffin hinggap atau terbang, supaya bar tidak melompat
  const T = TINGGI_BAR[G.lawan], tuju = r.s === 'griffin' && POSE_UDARA.has(frame(r)) ? T.udara : T.darat, b = r.bar && r.bar.lawan === G.lawan && G.t >= r.bar.t ? r.bar : (r.bar = { lawan: G.lawan, t: G.t, v: tuju });
  b.v += (tuju - b.v) * Math.min(1, (G.t - b.t) / 120); b.t = G.t; return b.v;
}
function gambarBar() {
  const h = G.hero, r = G.musuh, I = COMBAT.musuh[G.lawan]; if (!G.bar || !h.s) return;
  const L = [{ id: 'pemain', X: SX(h.x), Y: SY(h.y + 1.5), lebar: U, nyawa: h.hp, maks: COMBAT.pendekar.nyawa, kombo: komboAktif() ? G.kombo : null, komboMaks: COMBAT.kombo.maks }];
  if (I.boss) r.bar = null; else if (!r.hilang) L.push({ id: 'musuh', X: SX(r.x), Y: SY(r.y + tinggiBar(r)), lebar: U * 1.2, nyawa: r.hp, maks: I.nyawa, warna: BarNyawa.WARNA.musuh });
  barNyawa.gambar(g, { t: G.t, K: KC, W: WR }, L);
}
function gambar() {
  kotakLabel.length = 0;
  g.setTransform(m, 0, 0, m, 0, 0); g.imageSmoothingEnabled = false; g.save();
  if (G.goyang > G.t) g.translate(Math.round((Math.random() - 0.5) * 2 * G.kuat), Math.round((Math.random() - 0.5) * G.kuat));
  latar(); medan(); const h = G.hero, og = { t: G.t, SX, SY, skala: 1, tenang: G.tenang, batas: [0, WR] }; gear.gambar(g, h, og); tanah(); batuAsal.gambar(g, oBatu()); grid();
  for (const e of G.fx) if (e.belakang) gambarFx(e);
  gambarMusuh();
  if (G.staff) tempel('tongkat', 0, G.staff.x, G.staff.y, { putar: G.staff.putar });   // tertancap, sebelum diraih
  if (h.s && !gear.gambarPendekar(g, h, og)) { const f = frame(h); tempel(h.s, f, h.x + (h.getar ? Math.sin(G.t / 14) * 0.03 : 0), h.y, { arah: h.arah, putar: h.putar }); if (h.putih > G.t) tempel(h.s, f, h.x, h.y, { arah: h.arah, warna: '#fff' }); }
  kurva();
  for (const k of G.kristal) { const z = Math.max(1, Math.min(1.5, KC * 0.75)); tempel('kristal', k.f || 0, k.x, (k.y || 0) + 0.06 + Math.sin(G.t / 260) * 0.03, { skala: z }); }
  if (G.panah) tempel('panah', Math.floor(G.t / 90) % 4, G.panah.x, G.panah.y, { putar: G.panah.putar });
  for (const b of G.bola) { const e = 0.02 * b.arah; tempel('bola', Math.floor(G.t / 90) % 4, b.x, b.fn(b.x), { putar: Math.atan2(-(b.fn(b.x + e) - b.fn(b.x)), e) }); }
  if (G.batu) tempel('batu', Math.floor(G.t / 90) % 4, G.batu.x, G.batu.y);
  for (const p of G.pecah) { const a = GUNUNG[p.n]; g.save(); g.translate(Math.round(SX(p.x)), Math.round(SY(p.y))); g.rotate(p.putar); g.drawImage(a, -a.naturalWidth / 2, -a.naturalHeight / 2); g.restore(); }
  for (const e of G.fx) if (!e.belakang) gambarFx(e);
  gambarKilat(); gambarBar(); batuAsal.gambarDepan(g, oBatu()); gambarTitik(); batuAsal.panah(g, { ...oBatu(), alpha: G.gridA }, WR);
  BarNyawa.gambarAngka(g, G.angka, { t: G.t, K: KC, W: WR, SX, SY, atas: G.judul ? 33 * Math.max(1, KC) : 0 });
  if (G.judul) gambarJudul();
  g.restore();
  cutIn.gambar();
  if (G.gelap > 0.01) { g.fillStyle = `rgba(12,8,20,${G.gelap})`; g.fillRect(0, 0, WR, HR); }
}
function gambarFx(e) { const i = Math.floor((G.t - e.t0) / e.d); if (e.gambar) return e.gambar((G.t - e.t0) / e.d); if (i < e.f.length) tempel(e.s, e.f[i], e.x + (e.vx || 0) * (G.t - e.t0) / 1000, e.y, e); }

const cutIn = CutIn.buat('mountain-wyvern', { cv, g, jam: () => G.t, tunggu });   // Crumble

/* ---------- Jam ---------- */
const dekati = (a, b, dt, tau) => b + (a - b) * Math.exp(-dt / tau);
function langkah(dt) {
  G.t += dt; G.kam = dekati(G.kam, G.kamT, dt, 330); G.y0 = dekati(G.y0, G.y0T, dt, 330); G.gridA = dekati(G.gridA, G.gridT, dt, 220); G.gelap = dekati(G.gelap, G.gelapT, dt, 120);
  batuAsal.lewati(G.hero.x, G.t);
  const siap = [];
  for (const w of G.tw) { const u = Math.min(1, w.ms ? (G.t - w.t0) / w.ms : 1); if (w.fn) w.fn(w.e(u)); if (u >= 1) { w.habis = true; siap.push(w); } }
  G.tw = G.tw.filter(w => !w.habis);
  if (G.jam) G.jam();
  for (const [o, warna] of [[G.musuh, '#c8823c'], [G.hero, '#dfe8ff']]) if (o.jejak && G.t - (o.jejakT || 0) > 45) { o.jejakT = G.t; G.bekas.push({ s: o.s, f: frame(o), x: o.x, y: o.y, arah: o.arah, t0: G.t, warna }); }
  G.bekas = G.bekas.filter(b => G.t - b.t0 < 190);
  for (const p of G.pecah) { p.x += p.vx * dt / 1000; p.vy -= 10 * dt / 1000; p.y += p.vy * dt / 1000; p.putar += dt / 120; } G.pecah = G.pecah.filter(p => p.y > 0);
  G.fx = G.fx.filter(e => G.t - e.t0 < e.d * (e.f ? e.f.length : 1)); if (G.judul && G.t > G.judul.sampai) G.judul = null;
  siap.forEach(w => w.r());
}

/* ---------- Panel ---------- */
const isi = $('isi');
/* Tulisan matematika di panel: x dan y miring berkait (.v) supaya tidak tertukar dengan tanda kali, dan hitungan tidak terpotong baris. */
function rapikanTulisan() {
  const J = document.createTreeWalker(isi, NodeFilter.SHOW_TEXT), L = []; while (J.nextNode()) if (!J.currentNode.parentNode.closest('.v')) L.push(J.currentNode);
  for (const [i, n] of L.entries()) if (n.data.includes('*')) { const w = document.createElement('template'); w.innerHTML = tandaiCari(n.data); L[i] = null; n.replaceWith(w.content); }   // *yang dicari*; perubahan ini memanggil fungsi ini lagi untuk x dan y
  for (const n of L.filter(Boolean)) {
    const t = n.data.replace(/ ([=·+−:]) /g, '\u00a0$1\u00a0').replace(/(\(−?[\d/]+,) (?=−?\d)/g, '$1\u00a0'), B = t.split(/(?<![A-Za-z])([xy])(?![A-Za-z])/); if (B.length < 2) { if (t !== n.data) n.data = t; continue; }
    n.replaceWith(...B.map((b, i) => { if (i % 2 === 0) return b; const v = document.createElement('i'); v.className = 'v'; v.textContent = b; return v; }).filter(b => b !== ''));
  }
}
new MutationObserver(rapikanTulisan).observe(isi, { childList: true, subtree: true });
const fmt = v => (v < 0 ? '−' : '') + String(Math.abs(Math.round(v * 100) / 100)).replace('.', ',');
function angka(v) { for (let d = 1; d <= 16; d++) { const n = Math.round(Math.abs(v) * d); if (Math.abs(Math.abs(v) * d - n) < 1e-6) return (v < 0 ? '−' : '') + (d === 1 ? n : `<span class="pc" aria-label="${n} per ${d}"><span>${n}</span><span>${d}</span></span>`); } return fmt(v); }
const kurung = p => p === 0 ? 'x' : `(x ${p > 0 ? '−' : '+'} ${Math.abs(p)})`;
const ekor = q => q ? ` ${q < 0 ? '−' : '+'} ${Math.abs(q)}` : '';
const rumus = ([a, p, q]) => `<span class="rm">y = ${a === 1 ? '' : a === -1 ? '−' : angka(a)}${kurung(p)}²${ekor(q)}</span>`;
const rumusA = ([, p, q]) => `<span class="rm">y = a${kurung(p)}²${ekor(q)}</span>`;
const acak = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const DATA = { pilihSalah: 0, pilihBenar: 0, qteBenar: 0, qteSalah: 0, ulang: 0, katana: 0, crossbow: 0, ultimate: 0, charge: 0 };
/* Baris tombol di bawah soal. ultimate: dipanggil bila tombol ULTIMATE yang ditekan; tombolnya hanya ada bila diisi. */
const tombolAksi = (tombol, ultimate) => `<div class="aksi"><button class="play" id="ok" type="button" disabled>${tombol}</button>${ultimate ? '<button class="play ult" id="ult" type="button" disabled>ULTIMATE</button>' : ''}</div>`;
/* Pilihan ganda tanpa batas waktu. daftar: [{html, benar, mati}] → indeks yang dipilih. */
function pilihan({ judul, ket, titik = '', daftar, tombol, ultimate, umpan = '', kelas = '' }) {
  return new Promise(res => {
    let p = -1;
    isi.innerHTML = `<p class="judulS">${judul}</p><p class="ket">${ket}</p>${titik ? `<p class="titik">${titik}</p>` : ''}<div class="opsi" role="radiogroup">${daftar.map((o, i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}" class="${o.mati ? 'salah' : ''}" ${o.mati ? 'disabled' : ''}${Kunci.tanda(o.benar)}><span class="h">${'ABCD'[i]}</span>${o.html}</button>`).join('')}</div>${tombolAksi(tombol, ultimate)}<p class="umpan ${kelas}" id="umpan">${umpan}</p>`;
    const pilih = i => { if (daftar[i] && !daftar[i].mati) { p = i; isi.querySelectorAll('.opsi button').forEach((b, k) => b.setAttribute('aria-checked', k === i)); $('ok').disabled = false; if (ultimate) $('ult').disabled = false; } };
    const ok = () => { if (p < 0) return; G.tekan = null; isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); res(p); };
    isi.querySelector('.opsi').onclick = e => { const b = e.target.closest('button'); if (b) pilih(+b.dataset.i); }; $('ok').onclick = ok; if (ultimate) $('ult').onclick = () => { if (p >= 0) { ultimate(); ok(); } };
    G.tekan = k => { const i = '1234'.includes(k) ? +k - 1 : 'abcd'.indexOf(k.toLowerCase()); if (k === 'Enter') ok(); else if (k.length === 1 && i >= 0) pilih(i); };
  });
}
/* Isian nilai a: ketuk tanda, pembilang, penyebut. Tanpa papan ketik dan tanpa batas waktu. → nilai a */
function isiA({ judul, ket, titik, soal, tombol, ultimate, umpan = '', kelas = '', benar }) {
  return new Promise(res => {
    const v = { t: -1, n: 0, d: 1 }, baris = (k, L, nama, tepat) => `<div class="chip" data-k="${k}" role="radiogroup" aria-label="${nama}">${L.map(([x, h]) => `<button type="button" role="radio" data-v="${x}"${Kunci.tanda(x === tepat)}>${h}</button>`).join('')}</div>`, [bn, bd] = pecahan(benar);
    isi.innerHTML = `<p class="judulS">${judul}</p><p class="ket">${ket}</p><p class="titik">${titik}</p><p class="bentuk"><span>${rumusA(soal)}</span><span>a = <b id="nilaiA"></b></span></p><div class="isian"${Q.get('uji') ? ` data-isi="${Math.sign(benar)},${bn},${bd}"` : ''}><div><span class="cap">tanda</span>${baris('t', [[-1, '−'], [1, '+']], 'Tanda', Math.sign(benar))}</div><div><span class="cap">pembilang</span>${baris('n', [1, 2, 3, 4].map(x => [x, x]), 'Pembilang', bn)}</div><div class="lebar"><span class="cap">penyebut</span>${baris('d', [1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => [x, x]), 'Penyebut', bd)}</div></div>${tombolAksi(tombol, ultimate)}<p class="umpan ${kelas}" id="umpan">${umpan}</p>`;
    const segar = () => { isi.querySelectorAll('.chip button').forEach(b => b.setAttribute('aria-checked', String(v[b.parentNode.dataset.k]) === b.dataset.v)); $('nilaiA').innerHTML = (v.t < 0 ? '−' : '') + (v.n ? v.d === 1 ? v.n : `<span class="pc"><span>${v.n}</span><span>${v.d}</span></span>` : '?'); $('ok').disabled = !v.n; if (ultimate) $('ult').disabled = !v.n; };
    const ok = () => { if (!v.n) return; G.tekan = null; isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); res(v.t * v.n / v.d); };
    isi.querySelector('.isian').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { v[b.parentNode.dataset.k] = +b.dataset.v; segar(); } }; $('ok').onclick = ok; if (ultimate) $('ult').onclick = () => { if (v.n) { ultimate(); ok(); } }; G.tekan = k => { if (k === 'Enter') ok(); }; segar();
  });
}
const teksPanel = (judul, ket, kelas = '') => { isi.innerHTML = `<p class="judulS">${judul}</p><p class="umpan ${kelas}" id="umpan">${ket}</p>`; };
const setUmpan = (html, kelas) => { const u = $('umpan'); if (u) { u.className = 'umpan ' + (kelas || ''); u.innerHTML = html; } };
function dialog(nama, teks, tombol = 'Lanjut') {
  return new Promise(res => { isi.innerHTML = `<p class="judulS">${nama}</p><p class="cerita">${teks}</p><button class="play" id="ok" type="button">${tombol}</button>`; const ok = () => { G.tekan = null; $('ok').disabled = true; res(); }; $('ok').onclick = ok; G.tekan = k => { if (k === 'Enter' || k === ' ') ok(); }; });
}
/* ---------- Hitung cepat (bilangan negatif, satu operasi) ----------
   Tampilan kali di semua soal: angka dengan angka memakai titik tengah, 7 · (−3); huruf dengan angka memakai kurung, a(−4). '×' hanya nama operasi di kode. */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), sgn = () => Math.random() < 0.5 ? -1 : 1, par = v => v < 0 ? `(−${-v})` : String(v);
function pasang([lo, hi]) { let x, y; do { x = sgn() * rnd(lo, hi); y = sgn() * rnd(lo, hi); } while (x > 0 && y > 0); return [x, y]; }
function soalQte(op) {
  const R = COMBAT.hitungCepat; let x, y, ans;
  if (op === '+' || op === '−') do { [x, y] = pasang(R.tambah); ans = op === '+' ? x + y : x - y; } while (ans === 0 || Math.abs(x) === Math.abs(y));
  else if (op === '×') { [x, y] = pasang(R.kali); ans = x * y; } else { [ans, y] = pasang(R.kali); x = ans * y; }
  const ax = Math.abs(x), ay = Math.abs(y), w = op === '+' ? x - y : x + y;
  const cand = op === '+' || op === '−' ? [-ans, w, -w, ans + 2, ans - 2] : op === '×' ? [-ans, ans + (ans < 0 ? -ay : ay), x + y, ans + 1] : [-ans, ans + 1, ans - 1, y];
  const opts = [ans]; for (const c of cand) if (c !== 0 && !opts.includes(c) && opts.length < 4) opts.push(c); for (let d = 2; opts.length < 4; d++) if (!opts.includes(ans + d)) opts.push(ans + d);
  const sama = (x < 0) === (y < 0);
  const o = op === '×' ? '·' : op, why = op === '×' || op === ':' ? `Tanda ${sama ? 'sama hasilnya positif' : 'berbeda hasilnya negatif'}: ${T(x)} ${o} ${par(y)} = ${T(ans)}.` : y < 0 ? `${T(x)} ${op} ${par(y)} = ${T(x)} ${op === '+' ? '−' : '+'} ${ay} = ${T(ans)}.` : `${T(x)} ${op} ${ay} = ${T(ans)}.`;
  return { teks: `${T(x)} ${o} ${par(y)} = ?`, ans, opts: acak(opts), why };
}
/* o: judul, ket, op (atau soal yang sudah jadi), waktu (detik), atas (html di atas soal), tanpaKombo, tiap(u) dipanggil tiap langkah dengan u = bagian waktu yang terpakai */
function qte(o) {
  return new Promise(res => {
    G.tenang = true; const q = o.soal || soalQte(o.op), t0 = G.t, batas = o.waktu * G.tingkat.waktu * 1000;
    isi.innerHTML = `<p class="judulS">${o.judul}</p>${o.atas || ''}<div class="soal">${q.teks}</div><div class="waktu"><i id="waktu"></i></div><div class="jawab">${q.opts.map((v, j) => `<button type="button" data-tekan-cepat data-j="${j}"${Kunci.tanda(v === q.ans)}>${T(v)}</button>`).join('')}</div><p class="umpan" id="umpan">${o.ket || ''}</p>`;
    const jawab = j => {
      G.jam = null; G.tekan = null; G.tenang = false; const benar = j >= 0 && q.opts[j] === q.ans; DATA[benar ? 'qteBenar' : 'qteSalah']++; if (!o.tanpaKombo) komboHitungan(benar);
      isi.querySelectorAll('.jawab button').forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.ans) b.classList.add('ok'); else if (k === j) b.classList.add('no'); });
      setUmpan(benar ? '✓ Benar!' : (j < 0 ? 'Waktu habis. ' : '') + q.why, benar ? 'benar' : 'salah'); res({ benar, q });
    };
    isi.querySelector('.jawab').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) jawab(+b.dataset.j); };
    G.tekan = k => { const i = '1234'.indexOf(k); if (k.length === 1 && i >= 0) jawab(i); };
    G.jam = () => { const u = Math.min(1, (G.t - t0) / batas), w = $('waktu'); if (w) w.style.width = (1 - u) * 100 + '%'; if (o.tiap) o.tiap(u); if (u >= 1) jawab(-1); };
  });
}
document.addEventListener('keydown', e => { if (G.tekan && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { G.tekan(e.key); if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); } });
