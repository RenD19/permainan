/* =====================================================================
   GOBLIN SHAMAN · boss Level 1
   ---------------------------------------------------------------------
   Tiga fase (batas nyawa di angka-combat.js; fase sihir dan murka = titik simpan):
     Fase melee : sama dengan Goblin Petarung, gelombangnya ungu.
     Fase sihir : lintasan bola arwah TERGAMBAR, hanya puncaknya berlabel. Giliran pertama
       garisnya sampai ke lantai; sesudahnya berhenti sebelum lantai (akar dicari dengan simetri).
       Setelah siswa memilih, bola muncul langsung di akar sisi shaman (bersama/pusaran-arwah.js).
       Kedua akar dibaca dari lantai (label muncul setelah salah). Benar:
       bola ditangkis balik, lalu tebas. Salah: bola tiba lebih dulu dan
       pendekar terhempas; soal yang sama diulang. Setelah tebasan, shaman
       menipu, muncul di belakang pendekar, dan menebas dalam bullet time
       (sambut). Posisi keduanya bertukar tiap giliran (G.sisi).
     Fase murka : ia terbang dan melempar bola selam (a > 0) dari atas; bola
       masuk tanah di q dan muncul di kaki pendekar. Setelah cukup tangkisan
       ia jatuh, pendekar melompati api arwah (a < 0), lalu menebas.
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
  // terbang: 0–1 melayang, 2 ancang (bola di cakar), 3 lempar. jatuh: 0 kena, 1 terjun, 2 terhantam, 3 pusing. Goloknya tertinggal di tanah (G.golok).
  s_terbang: { src: 'shaman-terbang', w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [300, 300, 0, 0], ulang: true },
  s_ancang:  { src: 'shaman-terbang', w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [0, 0, 300, 0], ulang: true },
  s_lempar:  { src: 'shaman-terbang', w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [0, 0, 0, 300], ulang: true },
  s_kena_u:  { src: 'shaman-jatuh',   w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [300, 0, 0, 0], ulang: true },
  s_terjun:  { src: 'shaman-jatuh',   w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [0, 300, 0, 0], ulang: true },
  s_hantam:  { src: 'shaman-jatuh',   w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [0, 0, 420, 300] },
  s_pusing:  { src: 'shaman-jatuh',   w: 208, h: 128, ax: 108, ay: 123, k: 0.5, d: [0, 0, 0, 300], ulang: true },
  golok:     { src: 'shaman-golok',   w: 24, h: 40, ax: 12, ay: 39, k: 0.5, d: [300] },
  selam:     { src: 'efek-bola-menyelam', w: 96, h: 128, ax: 47, ay: 88, k: 0.5, d: Array(8).fill(110) },   // 0–3 masuk tanah, 4 retakan, 7 memudar
  tangkis:   { src: 'tangkis',        w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [200, 160, 170, 260] },
});
// efek (lembar terpisah, latar hijau): lebar, tinggi, jangkar
const EFEK = {
  auraB:  { src: 'efek-aura-belakang', w: 128, h: 171, ax: 72, ay: 157 },
  auraD:  { src: 'efek-aura-depan',    w: 128, h: 171, ax: 72, ay: 154 },
  bola:   { src: 'efek-bola-arwah',    w: 96,  h: 128, ax: 62, ay: 65 },
  tele:   { src: 'efek-teleport',      w: 128, h: 171, ax: 64, ay: 151 },
  cincin: { src: 'efek-rapal-cincin-16', w: 84, h: 59, ax: 42, ay: 29 },
  cincinB:{ src: 'efek-rapal-cincin-16-belakang', w: 84, h: 59, ax: 42, ay: 29 },
  percik: { src: 'efek-rapal-percik',  w: 96,  h: 128, ax: 46, ay: 85 },
};
muatStrip();
for (const k in EFEK) { const e = EFEK[k]; e.img = new Image(); e.img.src = 'sprite/' + e.src + '.png'; }

/* ---------- Animasi shaman: g_* → s_* ---------- */
KUNCI.shaman = anim => {
  if (G.bentuk && anim !== 'g_tumbang' && anim.startsWith('g_')) return G.bentuk === 'terbang' ? (anim === 'g_kena' ? 's_kena_u' : 's_terbang') : anim === 'g_kena' ? 's_hantam' : 's_pusing';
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
async function teleportDorong(s) {
  const go = G.gob, x = go.x, t = teleport(true); await tunggu(200); await kejut(x, s.kaki); await t;
  await munculDi(s.gx);
}
async function munculDi(x, y = 0) {
  const go = G.gob; go.x = x; G.yUdara = y || null; go.y = y; go.hadap = G.sisi; go.paksa = null; main(go, 'g_siaga');
  await teleport(false); if (!y) G.rune = { t: G.t, x, y: 0 };
}

/* ---------- Fase sihir dan murka: menangkis bola arwah ---------- */
const fBola = s => x => nilai(s, x);
/* Bola selam menunggu di tangan shaman. Bola biasa belum ada selama siswa memilih: ia muncul di akar, dan akar itu yang dicari. */
function siapkanBola() { const s = S(); G.bola = !s.selam ? null : { x: s.lepas, y: fBola(s)(s.lepas), t0: G.t, diam: true, balik: G.sisi < 0 }; main(G.gob, s.selam ? 's_ancang' : 'g_siaga'); }
/* Bola biasa muncul langsung di akar sisi shaman, sesudah jawaban dipilih. */
async function munculkanBola(s) {
  const B = G.bola = { x: akarMusuh(s), y: 0, t0: G.t, u: 0, balik: G.sisi < 0 };
  await gerak(PusaranArwah.LAMA, u => { B.u = u; if (u > 0.7 && G.rapal) { main(G.gob, 's_lepas'); G.rapal = null; } });
  B.u = null; G.sisaPusaran = { x: B.x, t: G.t };
}
/* Bola menempuh lintasan soal dari akar (bola selam: dari tangan shaman) sampai pendekar. siap(sisa ms) dipanggil sekali saat pendekar harus mulai mengayun.
   Bola biasa ditepis setinggi badan di depan pendekar; bola selam masuk tanah di q dan ditepis saat muncul di p. */
async function terbangkanBola(s, V, jarakMulai, siap) {
  const f = fBola(s), d = G.sisi, B = G.bola, awal = s.selam ? s.lepas : akarMusuh(s), t0 = G.t; let mulai = false, masuk = false, retak = false;
  let xT = s.kaki; if (!s.selam) { xT = s.kaki + d * 0.5; while (f(xT) > 0.9) xT -= d * 0.01; }
  B.diam = false;
  for (;;) {
    const sisa = Math.abs(awal - xT) - V * (G.t - t0) / 1000;
    B.x = xT + d * Math.max(0, sisa); B.y = f(B.x);
    if (!mulai && sisa <= jarakMulai) { mulai = true; siap(); }
    if (s.selam && !masuk && B.x <= s.q) { masuk = true; G.goyang = G.t + 160; G.fx.push({ s: 'selam', f: [0, 1, 2, 3, 3, 3], d: 110, x: s.q, t0: G.t }); }
    if (s.selam && !retak && B.x <= s.p + 0.62) { retak = true; G.fx.push({ s: 'selam', f: [4, 4, 4, 7, 7, 7], d: 110, x: s.p, t0: G.t }); }
    if (sisa <= 0) break; await tunggu(16);
  }
  if (s.selam) await gerak(140, u => { B.y = 0.42 * u; });
}
async function aksiTangkis(o, benar) {
  const s = S(), f = fBola(s), h = G.hero, go = G.gob, d = G.sisi, V = s.selam ? V_BOLA_MURKA : V_BOLA;
  G.tebakanLama = null; G.tebakan = { f: fBola(o), benar };
  if (s.selam) { main(go, 's_lempar'); const x = h.x; gerak(350, u => { h.x = lerp(x, s.p - 0.47, u); }); await tunggu(120); }   // mundur selangkah: bola muncul di p
  else { main(go, 'g_rapal'); G.rapal = G.t; await tunggu(200); await munculkanBola(s); }
  await terbangkanBola(s, V, V * (benar ? (s.selam ? 190 : STRIP.tangkis.d[0]) : 1150) / 1000, () => main(h, benar && !s.selam ? 'tangkis' : 'tebas_naik'));
  main(go, 'g_siaga'); const B = G.bola;
  if (!benar) {   // menebas menurut lintasan yang salah: bola tiba saat bilah sudah lewat
    B.pecah = G.t; kenaPendekar(COMBAT.shaman.bolaArwah); await hempas(s.kaki); await tunggu(500);
    G.tebakanLama = G.tebakan; G.tebakan = null; siapkanBola(); return;
  }
  G.efek.push({ x: B.x, y: B.y, t: G.t, warna: '#e9c8ff' }); G.goyang = G.t + 90; B.balik = !B.balik;
  await tunggu(110);
  const V2 = V * 1.6, dada = () => [go.x - d * 0.3, go.y + 1]; let xa = B.x;
  if (!s.selam) { const x0 = B.x; await gerak(Math.abs(s.h - x0) / V2 * 1000, u => { B.x = lerp(x0, s.h, u); B.y = f(B.x); }); xa = s.h; }
  const ya = B.y; await gerak(Math.hypot(dada()[0] - xa, dada()[1] - ya) / (V2 * 1.3) * 1000, u => { const [bx, by] = dada(); B.x = lerp(xa, bx, u); B.y = lerp(ya, by, u); });
  B.pecah = G.t; if (s.selam) G.sisa = COMBAT.tebas.length + 1;   // sisakan nyawa untuk lompatan dan tiga tebasan
  kenaMusuh(COMBAT.tangkis[G.tahap], { dorong: 0.3, dy: 1 }); G.sisa = 0; G.tebakan = null;
  await tunggu(900); h.x = s.kaki; siagaHero(); main(go, 'g_siaga'); G.bola = null;
}

/* ---------- Fase sihir: sambutan dengan bullet time, lalu posisi bertukar ---------- */
/* Tebasan pertama hanya tipuan: pendekar mundur sendiri, shaman muncul di belakangnya dan menebas saat waktu melambat.
   Satu hitung cepat (q). Benar: ditahan, terdorong tanpa damage. Salah: kena. Keduanya berhenti di kaki soal berikutnya (s2). */
async function sambut(q, s2) {
  const h = G.hero, go = G.gob, d = G.sisi;
  panel('Goblin Shaman menebas!', '<p class="umpan" id="umpan">Kamu mundur, tetapi tebasannya hanya tipuan.</p>'); G.mode = 'cerita';
  main(go, 'g_telegraf'); await tunggu(640);
  const lari = dashMundur(s2.gx + d * 2.1); await tunggu(170); await Promise.all([teleport(true), lari]);
  G.sisi = -d; G.soal = s2; G.efek.push({ x: s2.gx, y: 0.8, t: G.t, warna: '#c98cff' });
  const muncul = munculDi(s2.gx); await tunggu(330); siagaHero(); await muncul;
  go.paksa = { kunci: 's_tebas', f: 0 }; await tunggu(120); go.paksa.f = 1; pose('mundur', 3);
  G.bt = { t: G.nyata, x: (h.x + go.x) / 2 }; G.lambat = COMBAT.bulletTime;
  const { benar } = await tanyaHitung(q, { judul: 'Bullet time! Tahan tebasannya!', ket: 'Shaman muncul di belakangmu. Benar = tebasannya tertahan.', detik: COMBAT.waktu.sambutan });
  ubahKombo(benar ? COMBAT.kombo.hitungBenar : COMBAT.kombo.hitungSalah); if (benar) $('umpan').textContent = 'Tertahan!';
  if (!benar) await tungguNyata(900);   // sempat membaca pembahasannya
  G.lambat = 1; G.bt.akhir = G.nyata;
  if (benar) { h.paksa = null; main(h, 'tangkis'); await tunggu(90); }
  go.paksa.f = 2; await tunggu(100); go.paksa.f = 3; G.goyang = G.t + 200; debu(go.x - G.sisi * 1.1);
  if (benar) {
    G.efek.push({ x: (h.x + go.x) / 2, y: 0.8, t: G.t, warna: '#fff5c0' }); await tunggu(150);
    const a = h.x; let td = 0; pose('mundur', 2);
    await gerak(620, u => { h.x = lerp(a, s2.kaki, keluar(u)); h.y = 0.25 * Math.sin(Math.PI * u); if (G.t - td > 90) { td = G.t; debu(h.x, 0.5); } });
    h.x = s2.kaki; h.y = 0; pose('mundur', 3); await tunggu(150); siagaHero();
  } else { kenaPendekar(COMBAT.shaman.sambutan); await hempas(s2.kaki); await tunggu(700); }
  go.paksa = null; main(go, 'g_siaga'); G.bt = null;
  if (G.hpP <= 0) { pose('terhempas', 4); await tunggu(700); throw KALAH; }
  await tunggu(250);
}
async function faseSihir() {
  const C = COMBAT.shaman; Object.assign(G, { tahap: FASE_SIHIR, giliran: 0 });
  for (;;) {
    siapkanBola(); await selesaikan(S(), aksiTangkis); G.tebakanLama = null;
    ucap('Ditangkis! Bola arwah berbalik mengenai shaman.', 'bangga', 'benar'); await tunggu(400);
    if (G.hpG <= C.faseMurka) return;
    const q = await tebas(); if (!q || G.hpG <= C.faseMurka) return;
    G.giliran++; await sambut(q, soalBaru(FASE_SIHIR, G.giliran));
  }
}

/* ---------- Fase murka: shaman terbang, jatuh, dilompati ---------- */
const X_MURKA = 8, TURUN = 0.7;   // tempat ia menancapkan golok; kamera turun (satuan) selama ia terbang
async function kamera(ke) {   // latar disusun sekali di letak terendah (oy terkecil), lalu hanya digeser G.kamera piksel
  const naik = ke > G.turun, awal = oy, geser = Math.round(Math.abs(ke - G.turun) * sk);
  if (naik) { G.turun = ke; ukur(); latar = buatLatar(); }
  const dasar = naik ? oy : awal, o1 = naik ? dasar : awal + geser;
  await gerak(900, u => { oy = Math.round(lerp(awal, o1, keluar(u))); G.kamera = oy - dasar; });
  G.turun = ke; G.kamera = null; ukur();
}
async function terbangKe(x, y) {
  const go = G.gob, [a, c] = [go.x, go.y]; G.yUdara = null;
  await gerak(900, u => { const v = u * u * (3 - 2 * u); go.x = lerp(a, x, v); go.y = lerp(c, y, v); }); G.yUdara = y;
}
/* Satu kali terbang: bola selam sampai damage tangkisan mencapai batas, lalu shaman jatuh di akar kedua soal lompatan. */
async function terbangSampaiJatuh(batas) {
  const go = G.gob, h = G.hero; let terkena = 0, s = G.soal;
  G.mode = 'cerita'; panel('Goblin Shaman terbang!', '<p class="umpan" id="umpan">Crystalnya mengangkat tubuhnya. Bola arwah kini datang dari atas.</p>');
  if (G.golok == null) G.golok = go.x + 32 / 52;
  if (G.aura == null) G.aura = G.t;
  G.bentuk = 'terbang'; main(go, 'g_siaga'); await Promise.all([terbangKe(s.gx, s.gy), kamera(TURUN)]);
  for (;;) {
    siapkanBola(); await selesaikan(s, aksiTangkis); G.tebakanLama = null; terkena += COMBAT.tangkis.murka; G.retak = Math.min(3, G.retak + 1);
    if (terkena >= batas) break;
    ucap('Ditangkis! Crystalnya mulai retak.', 'bangga', 'benar'); G.mode = 'cerita'; await tunggu(500);
    s = soalBaru(FASE_MURKA, ++G.giliran); G.yUdara = null; await teleport(true); await munculDi(s.gx, s.gy); await raung(s.p); G.soal = s;
  }
  G.giliran++; const j = soalJatuh(h.x, go.x);
  panel('Goblin Shaman jatuh!', '<p class="umpan benar" id="umpan">Crystalnya retak dan ia kehilangan tenaga terbang.</p>'); G.mode = 'cerita';
  G.yUdara = null; main(go, 's_terjun'); const [xa, ya] = [go.x, go.y]; await gerak(520, u => { go.y = lerp(ya, 0, u * u); go.x = lerp(xa, j.q, u); });
  G.bentuk = 'jatuh'; G.aura = null; go.y = 0; go.x = j.q; main(go, 'g_kena'); G.goyang = G.t + 350; for (const dx of [0, -0.6, 0.7]) debu(go.x + dx, dx ? 1 : 1.6);
  await tunggu(700); await kamera(0);
  G.soal = j; G.gelombang = [{ x: j.titik[0], tinggi: j.titik[1], v: 0, t0: G.t, api: true }]; await tunggu(500);   // sisa bola arwah menyala jadi api di jalur lompatan
}
/* Lompatan a < 0 melewati api arwah yang diam. Salah: api menyambar, soal sama diulang. */
async function aksiLompatApi(o, benar) {
  while (!jebakanSiap()) await tunggu(16);   // tunggu jebakan selesai dipasang
  const s = S(), A = akibat(o, s), w = G.gelombang[0]; let sebab = null;
  if (A.jenis === 'diam') {
    G.jejak = { f: x => nilai(o, x), benar: false, pts: [], bayang: [s.p, XMAKS - 0.4] }; pose('lompat_tebas', 1);
    const j = { x: w.x, tinggi: 2, api: true, v: LAJU_GELOMBANG, t0: G.t }; G.gelombang.push(j); while (j.x - G.hero.x > 0.45) await tunggu(16);
    j.pecah = G.t; return jatuhSalah(COMBAT.shaman.apiArwah);
  }
  G.sisa = COMBAT.tebas.length;
  await terbang(o, Math.min(A.r, XMAKS - 0.4), lajuLompat(s), { benar, henti: (x, y) => {
    if (benar) return false;
    if (A.jenis === 'jebakan' && (kenaJebakan(s, x, y) || x >= s.titik[0])) return (sebab = 'jebakan');
    if (A.jenis === 'gelombang' && w.x - x < 0.4) return (sebab = 'gelombang');
    return false;
  } });
  if (benar) { w.pecah = G.t; await tunggu(620); G.sisa = 0; siagaHero(); G.jejak = null; return; }
  G.sisa = 0;
  if (sebab === 'jebakan') { const h = G.hero, ya = h.y; G.jebakanT = G.t; efekJebakan(h.x + 0.1, h.y + TUBUH.tinggi); G.goyang = G.t + 120; pose('terhempas', 0); await gerak(260, u => { h.y = lerp(ya, 0.2, u * u); }); }
  else if (!sebab) await tunggu(260);
  await jatuhSalah(COMBAT.shaman.apiArwah);
}
async function faseMurka() {
  const C = COMBAT.shaman; Object.assign(G, { tahap: FASE_MURKA, giliran: 0 });
  for (let batas = C.jatuhSetelah;; batas = C.jatuhLagi) {
    await terbangSampaiJatuh(batas);
    await selesaikan(S(), aksiLompatApi); ucap('Tepat! Mendarat di kaki shaman.', 'bangga', 'benar'); await tunggu(400);
    if (!musuhHabis()) await tebas();
    if (musuhHabis()) return;
    G.mode = 'cerita'; G.jejak = G.jejakLama = null; G.soal = soalBaru(FASE_MURKA, ++G.giliran);
    panel('Goblin Shaman bangkit!', '<p class="umpan" id="umpan">Nyawanya masih tersisa, dan ia terbang lagi.</p>'); await raung(G.soal.p);
  }
}

/* ---------- Pertarungan ---------- */
const cutIn = CutIn.buat('goblin-shaman', { cv, g, jam: () => G.t, tunggu });   // Soul Dive, sekali saat masuk murka
const UCAPAN_FASE = {
  melee: ['Goblin Shaman', 'Titiknya kini bisa ada di lereng, bukan di puncak, tetapi cara menghitung *nilai a* tetap sama.', 'menjelaskan'],
  sihir: ['Fase sihir', 'Sekarang lintasannya sudah terlihat, jadi baca *di mana bola menyentuh lantai*.', 'petunjuk'],
  murka: ['Fase murka', 'Ia akan melempar dari atas, dan bolanya bisa menembus tanah. Terus tangkis sampai ia jatuh.', 'khawatir'],
};
/* mulai = fase titik simpan; geser = berjalan dari pertarungan sebelumnya. Selesai saat nyawa shaman tinggal sisa terakhir. */
async function lawanShaman({ mulai = FASE_MELEE, geser = false } = {}) {
  const C = COMBAT.shaman, go = G.gob, ucapan = f => { const [j, t, p] = UCAPAN_FASE[f]; return dialog(j, t, { potret: p, tombol: 'Hadapi!' }); };
  Object.assign(G, { musuh: 'shaman', tahap: mulai, giliran: 0, tempat: 'hutan', hpMaks: C.nyawa, hpG: { melee: C.nyawa, sihir: C.faseSihir, murka: C.faseMurka }[mulai], hpP: COMBAT.pendekar.nyawa });
  siapkanLawan(); G.simpan = mulai; G.soal = soalBaru(mulai, 0);
  panel('Goblin Shaman', '<p class="umpan" id="umpan">Kabut ungu merayap di antara pohon.</p>');
  await bukaArena(G.soal.p, { geser }); await musuhMasuk();
  if (mulai !== FASE_MURKA && !(mulai === FASE_MELEE && await percakapan('shaman', 'sebelum'))) await ucapan(mulai);
  if (mulai === FASE_MELEE) {
    while (!await giliranLompat(G.soal, () => G.hpG <= C.faseSihir));
    G.mode = 'cerita'; G.simpan = FASE_SIHIR; G.tahap = FASE_SIHIR; G.giliran = 0; G.soal = soalBaru(FASE_SIHIR, 0); G.jejak = null;
    panel('Goblin Shaman menghilang!', '<p class="umpan" id="umpan">Asap ungunya meledak. Titik simpan: kalau tumbang, kamu mulai lagi dari sini.</p>');
    await teleportDorong(G.soal); await ucapan(FASE_SIHIR);
  }
  if (G.tahap === FASE_SIHIR) {
    await faseSihir();
    G.mode = 'cerita'; G.simpan = FASE_MURKA; G.soal = soalBaru(FASE_MURKA, 0);
    if (G.sisi < 0 || go.x !== X_MURKA) {   // murka selalu dari kanan: ia berpindah, dan pendekar didorong bila berdiri terlalu dekat
      await teleport(true); G.sisi = 1; const m = munculDi(X_MURKA); if (G.hero.x > 5) await kejut(X_MURKA + 0.6, 4); await m;
    }
    siagaHero();
  }
  panel('Goblin Shaman murka!', '<p class="umpan" id="umpan">Ia menancapkan goloknya dan meraung. Titik simpan: kalau tumbang, kamu mulai lagi dari sini.</p>');
  main(go, 's_murka'); await tunggu(1020); G.aura = G.t; G.tahap = FASE_MURKA; G.giliran = 0; await raung(G.soal.p); main(go, 'g_siaga'); await cutIn.putar(); await ucapan(FASE_MURKA);
  await faseMurka();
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
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = f(x); (i ? g.lineTo : g.moveTo).call(g, SX(x), SY(Math.max(G.turun ? -9 : 0, Math.min(y, 7.5)))); }
  g.stroke(); g.restore();
}
function alfaAura() {   // aura murka menyala 600 ms, padam saat tumbang
  if (G.aura == null || G.musuh !== 'shaman') return 0;
  let a = Math.min(1, (G.t - G.aura) / 600);
  if (G.gob.anim === 'g_tumbang') a *= Math.max(0, 1 - (G.t - G.gob.t0) / 1000);
  return a * (G.gob.alpha == null ? 1 : G.gob.alpha);
}
const pusatAura = () => [Math.round(SX(G.gob.x)), Math.round(SY(G.gob.y))];
const akarMusuh = s => s.kaki === s.p ? s.q : s.p;   // akar di sisi shaman
const sampaiLantai = s => s.tahap === FASE_SIHIR && (G.giliran === 0 || G.mode === 'aksi');   // lintasan tersambung sampai lantai: giliran pertama fase sihir, dan sesudah jawaban dipilih
function magicBelakang() {
  if (G.musuh !== 'shaman') return;
  const Sx = S(); if (G.bt) bulletTime();
  if (G.golok != null) tempel('golok', 0, G.golok, 0);
  const aa = alfaAura(); if (aa > 0) { const [x, y] = pusatAura(); efek('auraB', Math.floor(G.t / 100) % 4, x, y, false, aa); }
  if (G.rapal) { const [cx, cy] = titikShaman(49, 13); efek('cincinB', Math.floor((G.t - G.rapal) / 70) % 16, cx, cy, false); efek('percik', Math.floor((G.t - G.rapal) / 140) % 4, cx, cy - px * 3, false); }
  if (G.retak && G.gob.alpha > 0.5) petirCrystal();
  if (!Sx || !Sx.magic || !['rencana', 'aksi'].includes(G.mode)) return;   // lintasan hanya tampil selama soal
  const f = fBola(Sx);
  lintasanPutus(f, Sx.lepas, Sx.kaki, 'rgba(214,150,255,0.95)', Math.max(2, sk * 0.06), [sk * 0.16, sk * 0.1]);
  if (sampaiLantai(Sx)) lintasanPutus(f, Sx.lepas, akarMusuh(Sx), 'rgba(214,150,255,0.95)', Math.max(2, sk * 0.05), [sk * 0.1, sk * 0.07]);
  if (G.tebakanLama) lintasanPutus(G.tebakanLama.f, Sx.lepas, Sx.kaki, 'rgba(255,110,90,0.8)', Math.max(2, sk * 0.045), [sk * 0.08, sk * 0.1]);
  if (G.tebakan) lintasanPutus(G.tebakan.f, Sx.lepas, Sx.kaki, G.tebakan.benar ? 'rgba(255,228,92,0.9)' : 'rgba(255,110,90,0.9)', Math.max(2, sk * 0.045), [sk * 0.08, sk * 0.1]);
}
function pusaran(x, y, u, v, balik) {
  const p = px * 0.5, e = EFEK.bola; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(p, p);
  PusaranArwah.gambar(g, 0, 0, u, v, (k, f) => { g.save(); g.scale(balik ? k : -k, k); g.beginPath(); g.arc(0, 0, 20 + 60 * PusaranArwah.ekor(u), 0, 7); g.clip(); g.drawImage(e.img, f * e.w, 0, e.w, e.h, -e.ax, -e.ay, e.w, e.h); g.restore(); });
  g.restore();
}
function magicDepan() {
  if (G.musuh !== 'shaman') return;
  const Sx = S();
  if (Sx && Sx.magic && G.mode === 'rencana' && sampaiLantai(Sx)) for (const x of [Sx.p, Sx.q]) {   // tempat lintasan menyentuh lantai, tanpa angka
    g.save(); g.lineWidth = Math.max(2, sk * 0.05); g.fillStyle = 'rgba(18,14,24,.75)'; g.strokeStyle = '#e3b4ff'; g.beginPath(); g.arc(SX(x), SY(0), sk * 0.12, 0, 7); g.fill(); g.stroke(); g.restore();
  }
  const aa = G.gob.y > 0.3 ? 0 : alfaAura(); if (aa > 0) { const [x, y] = pusatAura(); efek('auraD', Math.floor(G.t / 100) % 4, x, y, false, aa); }
  if (G.rapal) { const [cx, cy] = titikShaman(49, 13); efek('cincin', Math.floor((G.t - G.rapal) / 70) % 16, cx, cy, false); }
  if (G.tele) {   // asap teleport di badan shaman
    const fk = Math.min(3, Math.floor((G.t - G.tele.t) / 140)) + (G.tele.keluar ? 0 : 4);
    efek('tele', fk, Math.round(SX(G.gob.x)) - px * 0.5 * 4, Math.round(SY(G.gob.y)), false);
  }
  if (G.riak) riak();
  const P = G.sisaPusaran; if (P) { const v = (G.t - P.t) / PusaranArwah.SISA; if (v < 1) pusaran(SX(P.x), SY(0), 1, v); else G.sisaPusaran = null; }
  const B = G.bola; if (!B) return;
  const [bx, by] = [SX(B.x), SY(B.y)];
  if (B.pecah != null) { const fk = 4 + Math.floor((G.t - B.pecah) / 90); if (fk < 8) efek('bola', fk, bx, by, !B.balik); return; }
  if (B.u != null) return pusaran(bx, by, B.u, null, B.balik);
  efek('bola', Math.floor(G.t / 80) % 4, bx, by + (B.diam ? Math.sin(G.t / 160) * px : 0), !B.balik, B.y < -0.1 ? 0.75 : 1);   // lembar menghadap kanan: dibalik saat terbang ke kiri
}
/* Api arwah: api ungu yang diam, puncaknya tepat di bawah celah (tinggi = y celah). */
const API_TINGGI = 130;   // piksel dari telapak ke ujung lidah api di lembar aura (rata-rata 4 frame)
function apiArwah(w) {
  const e = EFEK.auraB; if (!e.img.naturalWidth) return;
  const tumbuh = Math.min(1, (G.t - w.t0) / 350), alfa = w.pecah != null ? Math.max(0, 1 - (G.t - w.pecah) / 320) : 1, f = Math.floor(G.t / 100) % 4;
  const t = (w.tinggi - JARAK_CELAH) * sk * tumbuh / API_TINGGI, l = Math.min(t, sk * 1.7 / e.w);
  g.save(); g.globalAlpha = alfa; g.translate(SX(w.x), SY(0));
  for (const k of ['auraB', 'auraD']) { const a = EFEK[k]; g.drawImage(a.img, f * a.w, 0, a.w, a.h, -a.w / 2 * l, -a.ay * t, a.w * l, a.h * t); }
  g.restore();
}
/* Bullet time: arena menggelap kebiruan di belakang kedua tokoh, cincin melebar menurut jam pemain. */
function bulletTime() {
  const B = G.bt, u = Math.min(1, (G.nyata - B.t) / 240) * (B.akhir == null ? 1 : Math.max(0, 1 - (G.nyata - B.akhir) / 240)); if (u <= 0) return;
  g.save(); g.fillStyle = `rgba(14, 10, 52, ${0.62 * u})`; g.fillRect(-W, -H, W * 3, H * 3);
  g.strokeStyle = `rgba(160, 220, 255, ${0.45 * u})`; g.lineWidth = Math.max(1.5, DPR * 1.5);
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(SX(B.x), SY(1), sk * (1 + ((G.nyata - B.t) / 700 + i * 2) % 6), 0, 7); g.stroke(); }
  g.restore();
}
/* Retakan crystal: petir kecil di ujung tongkat, makin besar tiap tangkisan. Titik crystal per frame (kanvas 208, telapak x 108). */
const UJUNG = { s_terbang: [[56, 60], [57, 60], [180, 90], [186, 76]], s_jatuh: [[72, 46], [61, 26], [35, 116], [58, 47]] };
function petirCrystal() {
  const go = G.gob, k = go.paksa ? go.paksa.kunci : kunciMusuh(go.anim), t = UJUNG[STRIP[k].src === 'shaman-terbang' ? 's_terbang' : STRIP[k].src === 'shaman-jatuh' ? 's_jatuh' : '']; if (!t || G.crystal) return;
  const [cx, cy] = titikShaman(...t[go.paksa ? go.paksa.f : frameDari(STRIP[k], G.t - go.t0)], 108);
  petir((cx - ox) / sk, (oy - cy) / sk, 0.2 + G.retak * 0.13, 1 + G.retak);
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
