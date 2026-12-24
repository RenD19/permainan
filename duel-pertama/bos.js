/* =====================================================================
   GOBLIN SHAMAN · boss Level 1
   ---------------------------------------------------------------------
   Tiga fase (batas nyawa di angka-combat.js; fase sihir dan murka = titik simpan):
     Fase melee : sama dengan Goblin Petarung, gelombangnya ungu.
     Fase sihir : lintasan bola arwah TERGAMBAR, hanya puncaknya berlabel.
       Kedua akar dibaca dari lantai (label muncul setelah salah). Benar:
       bola ditangkis balik, lalu tebas. Salah: bola tiba lebih dulu dan
       pendekar terhempas; soal yang sama diulang. Setelah tebasan, shaman
       berteleport dan ledakan asapnya mendorong pendekar (tanpa damage).
     Fase murka : lengkung lebih ekstrem, bola lebih cepat, tanpa suara
       Nenek. Raungan mendorong pendekar kembali di antara giliran.
   Nyawa shaman berhenti di sisa terakhir: ia dihabisi crystal (crystal.js).
   Sprite: ChatGPT (dibedah di goblin-shaman-boss/), menghadap kiri, k 0,5.
   ===================================================================== */
'use strict';
const V_BOLA = 3.2, V_BOLA_MURKA = 4.2, FASE_MELEE = 'melee', FASE_SIHIR = 'sihir', FASE_MURKA = 'murka';

/* ---------- Sprite shaman (176×128 telapak 92,123 · 208×128 telapak 108,123) ---------- */
Object.assign(STRIP, {
  s_siaga:   { src: 'shaman-siaga',   w: 176, h: 128, ax: 92, ay: 123, k: 0.5, d: Array(12).fill(150), ulang: true },
  s_tebas:   { src: 'shaman-tebas',   w: 176, h: 128, ax: 92, ay: 123, k: 0.5, d: [220, 420, 110, 160, 160, 150, 150, 250] },   // frame 3 (hantam) mulai 750 ms, gelombang lepas 830
  s_tahan:   { src: 'shaman-tebas',   w: 176, h: 128, ax: 92, ay: 123, k: 0.5, d: [0, 400, 0, 0, 0, 0, 0, 0], ulang: true },   // golok terangkat selama siswa memilih
  s_rapal:   { src: 'shaman-rapal',   w: 176, h: 128, ax: 92, ay: 123, k: 0.5, d: [160, 160, 240, 240] },
  s_lepas:   { src: 'shaman-lepas',   w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [120, 110, 110, 320] },
  s_kena:    { src: 'shaman-kena',    w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [90, 160, 200, 300] },
  s_kena_m:  { src: 'shaman-kena-murka', w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [90, 160, 200, 300] },
  s_mundur:  { src: 'shaman-mundur',  w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [150, 260, 160, 330] },
  s_tumbang: { src: 'shaman-tumbang', w: 208, h: 140, ax: 108, ay: 123, k: 0.5, d: [260, 360, 260, 900] },
  // murka: 0–3 tancap golok (ancang, puncak, hantam, lepas), 4 raung, 5–8 transisi smear ke kuda-kuda
  s_murka:   { src: 'shaman-murka',   w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [160, 420, 180, 260, 1100, 140, 70, 120, 200] },
  s_raung:   { src: 'shaman-murka',   w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [0, 0, 0, 0, 900, 140, 70, 120, 200] },
  s_siaga_m: { src: 'shaman-siaga-murka', w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [220, 160, 200, 220, 160, 200], ulang: true },
  tangkis:   { src: 'tangkis',        w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [200, 160, 170, 260] },
});
const MURKA_RAUNG = 1020;   // ms: frame raung di s_murka
// efek (lembar terpisah, latar hijau): lebar, tinggi, jangkar
const EFEK = {
  auraB:  { src: 'efek-aura-belakang', w: 128, h: 171, ax: 72, ay: 157 },
  auraD:  { src: 'efek-aura-depan',    w: 128, h: 171, ax: 72, ay: 154 },
  bola:   { src: 'efek-bola-arwah',    w: 96,  h: 128, ax: 62, ay: 65 },
  tele:   { src: 'efek-teleport',      w: 128, h: 171, ax: 64, ay: 151 },
  kilat:  { src: 'efek-kilat-lepas',   w: 96,  h: 128, ax: 44, ay: 64 },
  cincin: { src: 'efek-rapal-cincin-16', w: 84, h: 59, ax: 42, ay: 29 },
  cincinB:{ src: 'efek-rapal-cincin-16-belakang', w: 84, h: 59, ax: 42, ay: 29 },
  percik: { src: 'efek-rapal-percik',  w: 96,  h: 128, ax: 46, ay: 85 },
};
muatStrip();
for (const k in EFEK) { const e = EFEK[k]; e.img = new Image(); e.img.src = 'sprite/' + e.src + '.png'; }

/* ---------- Animasi shaman: g_* → s_* ---------- */
KUNCI.shaman = anim => {
  const m = G.tahap === FASE_MURKA, sihir = G.tahap === FASE_SIHIR;
  const peta = {
    g_siaga: m ? 's_siaga_m' : 's_siaga', g_telegraf: 's_tebas', g_kena: m ? 's_kena_m' : 's_kena', g_tumbang: 's_tumbang',
    g_hindar: m ? 's_siaga_m' : sihir ? 's_siaga' : 's_mundur', g_rapal: 's_rapal', g_charge: G.tahap === 'melee' ? 's_tahan' : m ? 's_siaga_m' : 's_siaga',
  };
  const k = peta[anim] || anim;
  return STRIP[k] ? k : 's_siaga';
};
// titik piksel di kanvas sprite shaman → koordinat layar (ax = telapak x kanvas itu)
function titikShaman(cx, cy, ax = 92) {
  const go = G.gob, p = px * 0.5, hd = go.hadap || 1;
  return [Math.round(SX(go.x)) + (cx - ax) * p * hd, Math.round(SY(go.y)) + (cy - 123) * p];
}
function efek(k, f, x, y, balik, alfa = 1) {   // x, y = layar
  const e = EFEK[k]; if (!e.img.naturalWidth || alfa <= 0) return;
  const p = px * 0.5;
  g.save(); g.translate(Math.round(x), Math.round(y)); if (balik) g.scale(-1, 1); if (alfa < 1) g.globalAlpha = alfa;
  g.drawImage(e.img, f * e.w, 0, e.w, e.h, -e.ax * p, -e.ay * p, e.w * p, e.h * p); g.restore();
}

/* ---------- Perpindahan khas shaman ---------- */
async function teleport(keluar) {   // asap ungu: keluar = menghilang di tempat, selain itu muncul
  G.tele = { t: G.t, keluar };
  const m = G.t;
  while (G.t - m < 560) { const s = (G.t - m) / 560; G.gob.alpha = keluar ? Math.max(0, 1 - s * 2) : Math.min(1, Math.max(0, s * 2 - 0.6)); await tunggu(16); }
  G.gob.alpha = keluar ? 0 : 1; G.tele = null;
}
/* Raungan: riak dari mulut; pendekar terhempas saat riak pertama tiba. */
async function raung(keX) {
  const [mx, my] = titikShaman(98, 58, 108);
  G.riak = { t: G.t, mx, my }; G.goyang = G.t + 400;
  await tunggu(Math.max(120, Math.abs(SX(G.hero.x) - mx) / (sk * 6) * 1000));
  await hempas(keX);
}
/* Shaman menghilang; ledakan asapnya mendorong pendekar ke p, lalu ia muncul di tempat fase sihir. */
async function teleportDorong(p) {
  const go = G.gob, x = go.x, t = teleport(true); await tunggu(200); await kejut(x, p); await t;
  go.x = X_SHAMAN_SIHIR; go.y = 0; main(go, 'g_siaga'); await teleport(false); G.rune = { t: G.t, x: go.x, y: 0 };
}

/* ---------- Fase sihir dan murka: menangkis bola arwah ---------- */
const fBola = s => x => nilai(s, x);
function siapkanBola() { const s = S(); G.bola = { x: s.lepas, y: fBola(s)(s.lepas), t0: G.t, diam: true }; }
async function aksiTangkis(o, benar) {
  const s = S(), f = fBola(s), h = G.hero, go = G.gob, murka = G.tahap === FASE_MURKA, V = murka ? V_BOLA_MURKA : V_BOLA;
  G.tebakanLama = null; G.tebakan = { f: fBola(o), benar };
  if (!murka) { main(go, 'g_rapal'); G.rapal = G.t; await tunggu(900); main(go, 's_lepas'); G.rapal = null; }
  else { main(go, 's_raung'); go.t0 = G.t - 600; await tunggu(300); main(go, 'g_siaga'); }
  G.kilat = { t: G.t, murka }; await tunggu(120);
  const B = G.bola, t0 = G.t; B.diam = false;
  // bola ditepis setinggi badan: titik di lintasan yang tingginya ≤ 0,9 (paling jauh setengah satuan di depan pendekar)
  let xT = s.p + 0.5; while (f(xT) > 0.9) xT -= 0.01;
  const jarakMulai = V * (benar ? STRIP.tangkis.d[0] : 1150) / 1000; let mulai = false;
  for (;;) {
    B.x = Math.max(xT, s.lepas - V * (G.t - t0) / 1000); B.y = f(B.x);
    if (!mulai && B.x - xT <= jarakMulai) { mulai = true; main(h, benar ? 'tangkis' : 'tebas_naik'); }
    if (B.x <= xT) break; await tunggu(16);
  }
  if (go.anim === 's_lepas') main(go, 'g_siaga');
  if (!benar) {   // menebas menurut lintasan yang salah: bola tiba saat bilah sudah lewat
    B.pecah = G.t; kenaPendekar(COMBAT.shaman.bolaArwah); await hempas(s.p); await tunggu(500);
    G.tebakanLama = G.tebakan; G.tebakan = null; siapkanBola(); return;
  }
  G.efek.push({ x: B.x, y: B.y, t: G.t, warna: '#e9c8ff' }); G.goyang = G.t + 90; B.balik = true;
  await tunggu(110);
  const t1 = G.t, V2 = V * 1.6;
  while (B.x < s.h) { B.x = Math.min(s.h, xT + V2 * (G.t - t1) / 1000); B.y = f(B.x); await tunggu(16); }
  const bx = go.x - 0.3, by = go.y + 1; await gerak(Math.hypot(bx - s.h, by - s.k) / (V2 * 1.3) * 1000, u => { B.x = lerp(s.h, bx, u); B.y = lerp(s.k, by, u); });
  B.pecah = G.t; kenaMusuh(COMBAT.tangkis, { dorong: 0.3, dy: 1 }); G.tebakan = null;
  await tunggu(900); main(h, 'diam'); main(go, 'g_siaga'); G.bola = null;
}

/* ---------- Pertarungan ---------- */
const UCAPAN_FASE = {
  melee: ['Goblin Shaman', 'Titiknya kini bisa ada di lereng, bukan di puncak, tetapi cara menghitung a tetap sama.', 'menjelaskan'],
  sihir: ['Fase sihir', 'Sekarang lintasannya sudah terlihat, jadi baca di mana bola menyentuh lantai.', 'petunjuk'],
  murka: ['Fase murka', 'Suara Nenek menghilang. Kamu sudah tahu caranya.', 'tenang'],
};
async function faseBola(tahap, batas) {
  Object.assign(G, { tahap, giliran: 0 });
  for (;;) {
    siapkanBola(); await selesaikan(S(), aksiTangkis); G.tebakanLama = null;
    ucap('Ditangkis! Bola arwah berbalik mengenai shaman.', 'bangga', 'benar'); await tunggu(400);
    if (G.hpG <= batas) return;
    await tebas(); if (G.hpG <= batas) return;
    G.giliran++; G.soal = soalBaru(tahap, G.giliran); G.mode = 'cerita';
    if (tahap === FASE_SIHIR) await teleportDorong(G.soal.p);
    else { main(G.gob, 's_raung'); await tunggu(120); await raung(G.soal.p); main(G.gob, 'g_siaga'); }
  }
}
/* mulai = fase titik simpan; geser = berjalan dari pertarungan sebelumnya. Selesai saat nyawa shaman tinggal sisa terakhir. */
async function lawanShaman({ mulai = FASE_MELEE, geser = false } = {}) {
  const C = COMBAT.shaman, go = G.gob, ucapan = f => { const [j, t, p] = UCAPAN_FASE[f]; return dialog(j, t, { potret: p, tombol: 'Hadapi!' }); };
  Object.assign(G, { musuh: 'shaman', tahap: mulai, giliran: 0, tempat: 'hutan', hpMaks: C.nyawa, hpG: { melee: C.nyawa, sihir: C.faseSihir, murka: C.faseMurka }[mulai], hpP: COMBAT.pendekar.nyawa });
  siapkanLawan(); G.simpan = mulai; G.soal = soalBaru(mulai, 0);
  panel('Goblin Shaman', '<p class="umpan" id="umpan">Kabut ungu merayap di antara pohon.</p>');
  await bukaArena(G.soal.p, { geser }); await musuhMasuk();
  if (mulai === FASE_MURKA) G.aura = G.t;
  await ucapan(mulai);
  if (mulai === FASE_MELEE) {
    while (!await giliranLompat(G.soal, () => G.hpG <= C.faseSihir));
    G.mode = 'cerita'; G.simpan = FASE_SIHIR; G.tahap = FASE_SIHIR; G.giliran = 0; G.soal = soalBaru(FASE_SIHIR, 0); G.jejak = null;
    panel('Goblin Shaman menghilang!', '<p class="umpan" id="umpan">Asap ungunya meledak. Titik simpan: kalau tumbang, kamu mulai lagi dari sini.</p>');
    await teleportDorong(G.soal.p); await ucapan(FASE_SIHIR);
  }
  if (G.tahap === FASE_SIHIR) {
    await faseBola(FASE_SIHIR, C.faseMurka);
    G.mode = 'cerita'; G.simpan = FASE_MURKA; G.soal = soalBaru(FASE_MURKA, 0); main(G.hero, 'diam');
    panel('Goblin Shaman murka!', '<p class="umpan" id="umpan">Ia menancapkan goloknya dan meraung. Titik simpan: kalau tumbang, kamu mulai lagi dari sini.</p>');
    if (go.x !== X_SHAMAN_SIHIR) { await musuhKe(X_SHAMAN_SIHIR); }
    main(go, 's_murka'); await tunggu(1020); G.aura = G.t; G.tahap = FASE_MURKA; await raung(G.soal.p); main(go, 'g_siaga'); await ucapan(FASE_MURKA);
  }
  await faseBola(FASE_MURKA, C.sisaTerakhir);
  G.mode = 'cerita'; G.soal = null; await tunggu(600);
}

/* ---------- Gambar ---------- */
const _ungu = {};
function ungu(t) {   // gelombang yang sama, diwarnai ungu-tulang (sekali)
  if (_ungu[t.src]) return _ungu[t.src];
  const c = document.createElement('canvas'); c.width = t.img.naturalWidth; c.height = t.img.naturalHeight;
  const b = c.getContext('2d'); b.drawImage(t.img, 0, 0);
  const d = b.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const l = (a[i] * 0.3 + a[i + 1] * 0.55 + a[i + 2] * 0.15) / 255; a[i] = 70 + 175 * l; a[i + 1] = 30 + 200 * l * l; a[i + 2] = 120 + 135 * l; }
  b.putImageData(d, 0, 0);
  return (_ungu[t.src] = c);
}
function lintasanPutus(f, x0, x1, warna, lebar, putus) {
  g.save(); g.strokeStyle = warna; g.lineWidth = lebar; g.setLineDash(putus);
  g.beginPath();
  const n = Math.max(8, Math.ceil(Math.abs(x1 - x0) / 0.04));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = f(x); (i ? g.lineTo : g.moveTo).call(g, SX(x), SY(Math.max(0, Math.min(y, 7.5)))); }
  g.stroke(); g.restore();
}
function alfaAura() {   // aura murka menyala 600 ms, padam saat tumbang
  if (G.aura == null || G.musuh !== 'shaman') return 0;
  let a = Math.min(1, (G.t - G.aura) / 600);
  if (G.gob.anim === 'g_tumbang') a *= Math.max(0, 1 - (G.t - G.gob.t0) / 1000);
  return a * (G.gob.alpha == null ? 1 : G.gob.alpha);
}
const pusatAura = () => [Math.round(SX(G.gob.x)), Math.round(SY(G.gob.y))];
function magicBelakang() {
  if (G.musuh !== 'shaman') return;
  const Sx = S();
  const aa = alfaAura(); if (aa > 0) { const [x, y] = pusatAura(); efek('auraB', Math.floor(G.t / 100) % 4, x, y, false, aa); }
  if (G.rapal) { const [cx, cy] = titikShaman(49, 13); efek('cincinB', Math.floor((G.t - G.rapal) / 70) % 16, cx, cy, false); efek('percik', Math.floor((G.t - G.rapal) / 140) % 4, cx, cy - px * 3, false); }
  if (!Sx || !Sx.magic || !['rencana', 'aksi'].includes(G.mode)) return;   // lintasan hanya tampil selama soal
  const f = fBola(Sx);
  lintasanPutus(f, Sx.lepas, Sx.p, 'rgba(214,150,255,0.95)', Math.max(2, sk * 0.06), [sk * 0.16, sk * 0.1]);
  if (G.tebakanLama) lintasanPutus(G.tebakanLama.f, Sx.lepas, Sx.p, 'rgba(255,110,90,0.8)', Math.max(2, sk * 0.045), [sk * 0.08, sk * 0.1]);
  if (G.tebakan) lintasanPutus(G.tebakan.f, Sx.lepas, Sx.p, G.tebakan.benar ? 'rgba(255,228,92,0.9)' : 'rgba(255,110,90,0.9)', Math.max(2, sk * 0.045), [sk * 0.08, sk * 0.1]);
}
function magicDepan() {
  if (G.musuh !== 'shaman') return;
  const aa = alfaAura(); if (aa > 0) { const [x, y] = pusatAura(); efek('auraD', Math.floor(G.t / 100) % 4, x, y, false, aa); }
  if (G.rapal) { const [cx, cy] = titikShaman(49, 13); efek('cincin', Math.floor((G.t - G.rapal) / 70) % 16, cx, cy, false); }
  if (G.kilat) {   // kilatan di ujung kristal saat melepas
    const fk = Math.floor((G.t - G.kilat.t) / 90);
    if (fk < 4) { const [cx, cy] = G.kilat.murka ? titikShaman(22, 102, 108) : titikShaman(17, 68, 108); efek('kilat', fk, cx, cy, true); }
    else G.kilat = null;
  }
  if (G.tele) {   // asap teleport di badan shaman
    const fk = Math.min(3, Math.floor((G.t - G.tele.t) / 140)) + (G.tele.keluar ? 0 : 4);
    efek('tele', fk, Math.round(SX(G.gob.x)) - px * 0.5 * 4, Math.round(SY(G.gob.y)), false);
  }
  if (G.riak) riak();
  const B = G.bola; if (!B) return;
  const [bx, by] = [SX(B.x), SY(B.y)];
  if (B.pecah != null) { const fk = 4 + Math.floor((G.t - B.pecah) / 90); if (fk < 8) efek('bola', fk, bx, by, !B.balik); return; }
  if (B.diam) {   // portal rune
    g.save(); g.strokeStyle = '#d696ff'; g.globalAlpha = 0.7; g.lineWidth = Math.max(2, sk * 0.04); g.setLineDash([sk * 0.08, sk * 0.06]); g.lineDashOffset = G.t / 30;
    g.beginPath(); g.ellipse(bx, by, sk * 0.32, sk * 0.42, 0, 0, 7); g.stroke(); g.restore();
  }
  efek('bola', Math.floor(G.t / 80) % 4, bx, by + (B.diam ? Math.sin(G.t / 160) * px : 0), !B.balik);   // lembar menghadap kanan: dibalik saat terbang ke kiri
}
// Riak raungan: 3 cincin elips dari mulut, garis lilac terang + ungu gelap di dalamnya, memudar saat membesar.
function riak() {
  const R = G.riak, el = G.t - R.t; if (el > 2200) { G.riak = null; return; }
  const u = Math.max(1, Math.round(px * 0.5));
  g.save();
  for (let j = 0; j < 3; j++) {
    const t = el - j * 210; if (t <= 0) continue;
    const r = sk * 6 * t / 1000, kuat = Math.max(0, 1 - r / (sk * 9)); if (kuat <= 0) continue;
    g.globalAlpha = kuat; g.lineWidth = u * 2; g.strokeStyle = '#ecc8ff';
    g.beginPath(); g.ellipse(R.mx, R.my, r, r * 0.87, 0, 0, 7); g.stroke();
    g.lineWidth = u; g.strokeStyle = '#602884'; g.globalAlpha = kuat * 0.7;
    g.beginPath(); g.ellipse(R.mx, R.my, Math.max(1, r - u * 2), Math.max(1, (r - u * 2) * 0.87), 0, 0, 7); g.stroke();
  }
  g.restore();
}
