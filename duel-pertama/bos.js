/* =====================================================================
   GOBLIN SHAMAN · boss Duel Pertama
   ---------------------------------------------------------------------
   HP 300, tiga fase (titik simpan di awal fase sihir dan murka):
     Fase melee (300 → 200): golok tulang menghantam tanah, gelombang ungu
       meluncur. Sama dengan goblin: pilih fungsi lompatan, benar = mendarat
       di kaki shaman (tebasan jatuh) lalu QTE tebas. Shaman melompat mundur.
     Fase sihir (≤ 200): bola arwah di ujung lintasan bukit yang TERGAMBAR.
       Hanya puncak yang berlabel; titik jatuh (kaki pendekar) dibaca dari
       grid (label muncul setelah salah). Benar: pendekar menangkis, bola
       berbalik mengenai shaman (−20), lalu maju + QTE. Salah: −25.
       Antar giliran shaman berteleport (asap ungu).
     Fase murka (≤ 80): menancap golok, meraung (riak dari mulut), aura api.
       Soal tangkis dengan lengkung lebih ekstrem dan bola lebih cepat.
       Antar giliran raungannya mendorong pendekar kembali ke titik jatuh.
   Sprite: lembar ChatGPT kiriman j (dibedah di goblin-shaman-boss/), 1 px
   rinci ≈ 4 px gambar, menghadap kiri, k 0,5 (sama dengan goblin rinci).
   Uji: ?bos=1 | ?bos=magic | ?bos=murka langsung ke fase itu.
   ===================================================================== */
'use strict';
const HP_BOS = 300, CEK_SIHIR = 200, CEK_MURKA = 80, KENA_TANGKIS = 20, V_BOLA = 3.2, V_BOLA_MURKA = 4.2;
const FASE_MELEE = 'Fase melee', FASE_SIHIR = 'Fase sihir', FASE_MURKA = 'Fase murka';

/* ---------- Sprite shaman (176×128 telapak 92,123 · 208×128 telapak 108,123) ---------- */
Object.assign(STRIP, {
  s_siaga:   { src: 'shaman-siaga',   w: 176, h: 128, ax: 92, ay: 123, k: 0.5, d: Array(12).fill(150), ulang: true },
  s_tebas:   { src: 'shaman-tebas',   w: 176, h: 128, ax: 92, ay: 123, k: 0.5, d: [220, 420, 110, 160, 160, 150, 150, 250] },   // frame 3 (hantam) mulai 750 ms, gelombang lepas 830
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
for (const k in STRIP) if (!STRIP[k].img) { const s = STRIP[k]; s.img = new Image(); s.img.src = 'sprite/' + s.src + '.png'; s.total = s.d.reduce((a, b) => a + b, 0); }
for (const k in EFEK) { const e = EFEK[k]; e.img = new Image(); e.img.src = 'sprite/' + e.src + '.png'; }

/* ---------- Soal ---------- */
const SERANGAN_MELEE = [
  { judul: 'Golok tulang, lompatan sedang', ket: 'Golok menghantam tanah. Lompati gelombang ungunya dan mendaratlah di kaki shaman.',
    titik: [[1, 0, 'titik pijak'], [3, 4, 'puncak'], [5, 0, 'kaki shaman']], batu: [], gx: 5, jarak: 1.5 },                       // a = −1
  { judul: 'Gelombang panjang, lompatan landai', ket: 'Ada batu di tengah. Lompat jauh dan landai sampai ke kaki shaman.',
    titik: [[0, 0, 'titik pijak'], [3, 3, 'puncak'], [6, 0, 'kaki shaman']], batu: [[2.6, 3.4, 1.2]], gx: 6, jarak: 1.5 },        // a = −1/3
  { judul: 'Dari batu ke batu', ket: 'Berdiri di atas batu. Mendaratlah di kaki shaman di batu seberang.',
    titik: [[0, 2, 'titik pijak di atas batu'], [2, 5, 'puncak'], [4, 2, 'kaki shaman di batu']], batu: [[-0.8, 0.7, 2], [3.4, 8.6, 2]], gx: 4, jarak: 1.5 },   // a = −3/4
];
// Fase sihir/murka: titik[0] = titik jatuh bola (kaki pendekar), titik[1] = puncak, titik[2] = pasangan simetris (tidak digambar).
const SERANGAN_MAGIC = [
  { magic: true, judul: 'Bola arwah melambung', ket: 'Bola arwah akan meluncur di lintasan ungu ke arahmu.', jatuh: 1, h: 5, k: 4, batu: [], gx: 8.3, jarak: 1.5 },   // a = −1/4
  { magic: true, judul: 'Bola arwah menukik', ket: 'Bola muncul dekat sekali dan menukik tajam.', jatuh: 1, h: 2, k: 4, batu: [], gx: 8.3, jarak: 1.5 },               // a = −4
  { magic: true, judul: 'Bola arwah rendah', ket: 'Lintasannya rendah dan lebar.', jatuh: 1, h: 3, k: 3, batu: [], gx: 8.3, jarak: 1.5 },                            // a = −3/4
];
const SERANGAN_MURKA = [
  { magic: true, murka: true, judul: 'Bola arwah murka, sangat landai', ket: 'Bola melayang rendah dari jauh dan cepat.', jatuh: 1, h: 5, k: 2, batu: [], gx: 8.3, jarak: 1.5 },   // a = −1/8
  { magic: true, murka: true, judul: 'Bola arwah murka, tajam', ket: 'Bola melesat tinggi dan menukik tajam.', jatuh: 1, h: 2.5, k: 4.5, batu: [], gx: 8.3, jarak: 1.5 },          // a = −2
  { magic: true, murka: true, judul: 'Bola arwah murka, tinggi', ket: 'Bola naik tinggi sebelum jatuh.', jatuh: 1, h: 3.5, k: 5, batu: [], gx: 8.3, jarak: 1.5 },                   // a = −4/5
];
for (const Sx of [...SERANGAN_MAGIC, ...SERANGAN_MURKA]) {
  Sx.titik = [[Sx.jatuh, 0, 'titik jatuh'], [Sx.h, Sx.k, 'puncak'], [2 * Sx.h - Sx.jatuh, 0, '']];
  Sx.lepas = Sx.h + 0.8 * (Sx.h - Sx.jatuh);   // portal bola di sisi shaman
}
for (const Sx of [...SERANGAN_MELEE, ...SERANGAN_MAGIC, ...SERANGAN_MURKA]) {
  const [[x0, y0], [h, k]] = Sx.titik;
  Sx.h = h; Sx.k = k; Sx.a = (y0 - k) / ((x0 - h) ** 2);
}

/* ---------- Animasi shaman: g_* (alur game.js) → s_* ---------- */
function kunciMusuh(anim) {
  if (G.musuh !== 'shaman') return anim;
  const m = G.fase === FASE_MURKA, sihir = G.fase === FASE_SIHIR;
  const peta = {
    g_siaga: m ? 's_siaga_m' : 's_siaga', g_telegraf: 's_tebas', g_kena: m ? 's_kena_m' : 's_kena', g_tumbang: 's_tumbang',
    g_hindar: m ? 's_siaga_m' : sihir ? 's_siaga' : 's_mundur', g_rapal: 's_rapal',
  };
  const k = peta[anim] || anim;
  return STRIP[k] ? k : 's_siaga';
}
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

/* ---------- Mulai, menang, kalah ---------- */
function namaHp() { const n = $('namaG'); if (n) n.textContent = G.musuh === 'shaman' ? 'Shaman' : 'Goblin'; }
const PESAN = {
  melee: 'Goblin Shaman menghunus golok tulang. Pilih fungsi lompatanmu dan mendaratlah di kakinya.',
  magic: 'Fase sihir! Bola arwah meluncur di lintasan ungu. Baca puncaknya dan titik jatuh di kakimu dari grid, pilih rumusnya, lalu tangkis.',
  murka: 'Fase murka! Bola arwah lebih cepat dan lengkungnya lebih ekstrem. Baca grafiknya dengan teliti, lalu tangkis.',
};
const FASE = { melee: [FASE_MELEE, () => SERANGAN_MELEE, HP_BOS], magic: [FASE_SIHIR, () => SERANGAN_MAGIC, CEK_SIHIR], murka: [FASE_MURKA, () => SERANGAN_MURKA, CEK_MURKA] };
function mulaiBos(fase = 'melee') {
  const [nama, dft, hp] = FASE[fase];
  Object.assign(G, {
    musuh: 'shaman', daftar: dft(), fase: nama, hpMaks: HP_BOS, hpG: hp, hpP: HP_P, idx: 0, opsi: null, salah: [], pilih: -1,
    efek: [], angka: [], jejakLama: null, jejakSalah: null, ult: null, impact: null, labelMagic: false, bola: null,
    tebakan: null, tebakanLama: null, aura: fase === 'murka' ? G.t - 2000 : null, riak: null, tele: null, rapal: null, kilat: null,
  });
  G.hero.paksa = null; G.hero.alpha = 1;
  namaHp(); perbaruiHp(); if (typeof perbaruiKombo === 'function') perbaruiKombo();
  tempatkan();
  tampilRencana(PESAN[fase]);
}
function menangBos() {
  if (G.musuh === 'shaman') {
    layarAkhir('Goblin Shaman tumbang!', 'Golok, sihir, dan murkanya kalah oleh tanda dan besar <b>a</b>: kamu membaca lompatan dari titik dan lintasan bola dari grafik. Ini versi uji coba, kemajuan belum disimpan.');
    return true;
  }
  G.mode = 'akhir';
  isi.innerHTML = `<div class="selesai"><h2>Goblin Petarung tumbang!</h2>
    <p class="ket">Tanah bergetar… <b>Goblin Shaman</b> keluar dari balik pepohonan dengan golok tulang dan tongkat kristal. Nyawa pendekar dipulihkan.</p>
    <button class="play" id="bos" type="button">Lawan Goblin Shaman</button><a class="linkbtn" href="../index.html">Kembali ke perkemahan</a></div>`;
  $('bos').onclick = () => mulaiBos('melee');
  return true;
}
function kalahBos() {
  if (G.musuh !== 'shaman') return false;
  const cek = G.fase === FASE_MURKA ? 'murka' : G.fase === FASE_SIHIR ? 'magic' : null;
  G.mode = 'akhir';
  const teks = cek === 'murka' ? 'Saat murka, lengkung bola makin ekstrem: a yang sangat kecil = sangat landai, a yang besar = sangat sempit. Kamu mulai lagi dari fase murka.'
    : cek ? 'Bola arwah: lintasan bukit punya a negatif, dan makin sempit lengkungnya makin besar nilai mutlak a. Kamu mulai lagi dari fase sihir.'
    : 'Ingat: a negatif = bukit (lompat). Makin besar nilai mutlak a, makin sempit lengkungnya.';
  isi.innerHTML = `<div class="selesai"><h2>Pendekar tumbang</h2><p class="ket">${teks}</p>
    <button class="play" id="ulangBos" type="button">${cek ? 'Ulangi dari ' + (cek === 'murka' ? 'fase murka' : 'fase sihir') : 'Lawan Goblin Shaman lagi'}</button>
    <button class="ganti" id="ulang" type="button">Pilih lawan</button></div>`;
  $('ulangBos').onclick = () => { G.kombo = 0; mulaiBos(cek || 'melee'); };
  $('ulang').onclick = layarPilihMusuh;
  return true;
}

/* ---------- Perpindahan fase dan antar giliran ---------- */
async function teleport(keluar) {   // asap ungu: keluar = menghilang di tempat, selain itu muncul
  G.tele = { t: G.t, keluar };
  const m = G.t;
  while (G.t - m < 560) { const s = (G.t - m) / 560; G.gob.alpha = keluar ? Math.max(0, 1 - s * 2) : Math.min(1, Math.max(0, s * 2 - 0.6)); await tunggu(16); }
  G.gob.alpha = keluar ? 0 : 1; G.tele = null;
}
async function cekFaseBos() {
  if (G.musuh !== 'shaman') return false;
  if (G.fase === FASE_MELEE && G.hpG <= CEK_SIHIR) {
    isi.innerHTML = `<p class="judulS">Goblin Shaman menghilang!</p><p class="umpan">Ia lenyap dalam asap ungu dan muncul jauh di belakang. Fase sihir dimulai (titik simpan: kalau tumbang, kamu mulai lagi dari sini).</p>`;
    await geser(SERANGAN_MAGIC[0], {
      gerak: () => teleport(true),
      ganti: () => Object.assign(G, { daftar: SERANGAN_MAGIC, fase: FASE_SIHIR, idx: 0, jejakLama: null, tebakanLama: null }),
      sesudah: () => { G.gob.alpha = 0; return teleport(false); },
    });
    tampilRencana(PESAN.magic);
    return true;
  }
  if (G.fase === FASE_SIHIR && G.hpG <= CEK_MURKA) {
    isi.innerHTML = `<p class="judulS">Goblin Shaman murka!</p><p class="umpan">Ia menancapkan goloknya dan meraung. Fase murka dimulai (titik simpan: kalau tumbang, kamu mulai lagi dari sini).</p>`;
    main(G.hero, 'diam');
    main(G.gob, 's_murka');
    await tunggu(MURKA_RAUNG);
    G.aura = G.t; await raung(keTitik(SERANGAN_MURKA[0]));
    await tunggu(STRIP.s_murka.total - MURKA_RAUNG - 900);
    main(G.gob, 'g_siaga');
    await geser(SERANGAN_MURKA[0], { ganti: () => Object.assign(G, { daftar: SERANGAN_MURKA, fase: FASE_MURKA, idx: 0, jejakLama: null, tebakanLama: null }) });
    tampilRencana(PESAN.murka);
    return true;
  }
  return false;
}
// x tempat pendekar harus berdiri agar jaraknya ke shaman sama dengan jarak di serangan nx (kamera tidak perlu bergeser)
const keTitik = nx => G.gob.x - nx.gx + nx.titik[0][0];
// Raungan: riak dari mulut; pendekar yang terkena riak terdorong ke titik jatuh serangan berikutnya.
async function raung(keX) {
  const [mx, my] = titikShaman(98, 58, 108);
  G.riak = { t: G.t, mx, my };
  G.goyang = G.t + 400;
  const h = G.hero, jarak = Math.abs(SX(h.x) - mx), tiba = jarak / (sk * 6) * 1000;   // cincin pertama: 6 satuan/detik
  await tunggu(Math.max(120, tiba));
  main(h, 'kena'); h.putih = G.t + 100;
  const xa = h.x, xb = keX != null ? keX : Math.max(XMIN + 0.6, h.x - 1.2), m = G.t;
  while (G.t - m < 420) { const u = (G.t - m) / 420; h.x = xa + (xb - xa) * (1 - (1 - u) ** 2); h.y = tanah(h.x); await tunggu(16); }
  h.x = xb; main(h, 'diam');
  await tunggu(300);
}
// game.js memanggil serangBerikutnya() setelah QTE; untuk shaman: perpindahan khas tiap fase
const _serangBerikutnya = serangBerikutnya;
serangBerikutnya = async function () {
  if (G.musuh !== 'shaman') return _serangBerikutnya();
  if (await cekFaseBos()) return;
  const nx = daftar()[(G.idx + 1) % daftar().length];
  if (G.fase === FASE_SIHIR) {   // teleport: menghilang, kamera bergeser, muncul di tempat baru
    await geser(nx, { gerak: () => teleport(true), sesudah: () => { G.gob.alpha = 0; return teleport(false); } });
    return tampilRencana();
  }
  if (G.fase === FASE_MURKA) {   // shaman diam menjaga golok; raungan mendorong pendekar ke titik barunya
    main(G.gob, 's_raung'); await tunggu(120);
    await raung(keTitik(nx));
    await geser(nx);
    return tampilRencana();
  }
  return _serangBerikutnya();   // fase melee: shaman sudah melompat mundur (g_hindar → s_mundur)
};

/* tempatkan(): reset juga keadaan sihir */
const _tempatkan = tempatkan;
tempatkan = function () {
  _tempatkan();
  G.gob.alpha = 1; G.bola = null; G.tebakan = null; G.rapal = null; G.kilat = null;
  if (S().magic) G.bola = { x: S().lepas, y: fBola(S())(S().lepas), t0: G.t, diam: true };
};
const fBola = Sx => x => Sx.a * (x - Sx.h) ** 2 + Sx.k;

/* ---------- Fase sihir / murka: tangkis bola arwah ---------- */
async function tangkis() {
  const Sx = S(), o = G.ketik ? opsiKetik() : G.opsi[G.pilih];
  if (!o) return;
  G.mode = 'aksi';
  isi.querySelectorAll('button').forEach(b => b.disabled = true);
  $('umpan').className = 'umpan'; $('umpan').innerHTML = `Pendekar membaca bola dengan ${rumus(o.a, o.h, o.k)}…`;
  const f = fBola(Sx), fo = x => o.a * (x - o.h) ** 2 + o.k, h = G.hero, murka = !!Sx.murka, V = murka ? V_BOLA_MURKA : V_BOLA;
  G.tebakan = { f: fo, benar: !!o.benar };
  if (!murka) { main(G.gob, 'g_rapal'); G.rapal = G.t; await tunggu(900); main(G.gob, 's_lepas'); G.rapal = null; }
  else { main(G.gob, 's_raung'); G.gob.t0 = G.t - 600; await tunggu(300); main(G.gob, 'g_siaga'); }
  G.kilat = { t: G.t, murka };
  await tunggu(120);
  const B = G.bola; B.diam = false;
  const t0 = G.t, xT = h.x + 0.5;
  // benar: frame benturan tangkis (frame 1) tepat saat bola tiba. Salah: menebas terlalu cepat.
  const jarakMulai = V * (o.benar ? STRIP.tangkis.d[0] : 1150) / 1000;
  let gerak = false;
  for (;;) {
    B.x = Sx.lepas - V * (G.t - t0) / 1000; B.y = f(B.x);
    if (!gerak && B.x - xT <= jarakMulai) { gerak = true; main(h, o.benar ? 'tangkis' : 'tebas_naik'); }
    if (B.x <= xT) break;
    await tunggu(16);
  }
  B.x = xT; B.y = f(xT);
  if (G.gob.anim === 's_lepas') main(G.gob, 'g_siaga');
  if (!o.benar) {   // bola mengenai pendekar
    B.pecah = G.t;
    kenaPendekar(KENA_GELOMBANG);
    if (!G.ketik) G.salah.push(G.pilih); G.pilih = -1;
    G.labelMagic = true;
    $('umpan').className = 'umpan salah'; $('umpan').textContent = 'Tebasanmu terlalu cepat: bola tidak mengikuti lintasan pilihanmu.';
    await tunggu(1100);
    if (G.hpP <= 0) return kalah();
    G.gelap = 1; await tunggu(250);
    G.tebakanLama = G.tebakan; tempatkan(); G.gelap = 0;
    return tampilRencana(alasanSalah(o, Sx) + ' Titik jatuh sekarang berlabel.', 'salah');
  }
  // benar: bola berbalik mengikuti lintasan sampai puncak, lalu lurus ke dada shaman
  G.efek.push({ x: B.x, y: B.y, t: G.t, warna: '#e9c8ff' }); G.goyang = G.t + 90;
  h.x -= 0.08;   // terdorong sedikit oleh benturan
  $('umpan').className = 'umpan benar'; $('umpan').textContent = 'Tangkis! Bola arwah berbalik ke Goblin Shaman.';
  B.balik = true;
  await tunggu(110);
  const t1 = G.t, V2 = V * 1.6;
  while (B.x < Sx.h) { B.x = xT + V2 * (G.t - t1) / 1000; B.y = f(Math.min(B.x, Sx.h)); await tunggu(16); }
  const [ax, ay] = [Sx.h, Sx.k], bx = G.gob.x - 0.3, by = G.gob.y + 1.0, d = Math.hypot(bx - ax, by - ay), t2 = G.t;
  for (;;) { const s = Math.min(1, V2 * 1.3 * (G.t - t2) / 1000 / d); B.x = ax + (bx - ax) * s; B.y = ay + (by - ay) * s; if (s >= 1) break; await tunggu(16); }
  B.pecah = G.t;
  kenaBos(KENA_TANGKIS);
  G.tebakan = null;
  await tunggu(900);
  if (G.hpG <= 0) { await tunggu(900); return menang(); }
  main(G.hero, 'diam');
  main(G.gob, 'g_siaga');
  G.bola = null;
  if (G.kombo >= KOMBO_MAKS) { await majuKe(Sx.gx - Sx.jarak, tanah(Sx.gx)); return pilihSerangan(); }
  qte();   // soal pertama = dash tebas menutup jarak ke shaman
}
function kenaBos(n) {
  const go = G.gob;
  G.hpG -= n; perbaruiHp();
  main(go, G.hpG <= 0 ? 'g_tumbang' : 'g_kena'); go.putih = G.t + 120; go.dorong = 0.3;
  G.efek.push({ x: go.x - 0.3, y: go.y + 1.0, t: G.t, warna: '#e9c8ff' });
  G.angka.push({ x: go.x, y: go.y + 2.2, t: G.t, teks: '−' + n, warna: '#ffe45c' });
  G.goyang = G.t + 160;
}

/* ---------- Gambar ---------- */
let _gelUngu = null;
function gelombangUngu() {   // gelombang tebasan yang sama, diwarnai ungu-tulang (sekali)
  if (_gelUngu) return _gelUngu;
  if (!GEL.img.naturalWidth) return GEL.img;
  const c = document.createElement('canvas'); c.width = GEL.img.naturalWidth; c.height = GEL.img.naturalHeight;
  const b = c.getContext('2d'); b.drawImage(GEL.img, 0, 0);
  const d = b.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const l = (a[i] * 0.3 + a[i + 1] * 0.55 + a[i + 2] * 0.15) / 255; a[i] = 70 + 175 * l; a[i + 1] = 30 + 200 * l * l; a[i + 2] = 120 + 135 * l; }
  b.putImageData(d, 0, 0);
  return (_gelUngu = c);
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
  if (!Sx.magic || G.mode === 'pindah') return;   // saat berpindah: lintasan baru belum tampil
  const f = fBola(Sx);
  lintasanPutus(f, Sx.lepas, Sx.jatuh, 'rgba(214,150,255,0.95)', Math.max(2, sk * 0.06), [sk * 0.16, sk * 0.1]);
  if (G.tebakanLama) lintasanPutus(G.tebakanLama.f, Sx.lepas, Sx.jatuh, 'rgba(255,110,90,0.8)', Math.max(2, sk * 0.045), [sk * 0.08, sk * 0.1]);
  if (G.tebakan) lintasanPutus(G.tebakan.f, Sx.lepas, Sx.jatuh, G.tebakan.benar ? 'rgba(255,228,92,0.9)' : 'rgba(255,110,90,0.9)', Math.max(2, sk * 0.045), [sk * 0.08, sk * 0.1]);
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
  const B = G.bola; if (!B || !S().magic || G.mode === 'pindah') return;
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

/* layar akhir: "Main lagi" kembali ke pilihan lawan */
const _layarAkhir = layarAkhir;
layarAkhir = function (judul, teks) { _layarAkhir(judul, teks); const b = $('ulang'); if (b) { b.textContent = 'Pilih lawan'; b.onclick = layarPilihMusuh; } };

/* ---------- Pilihan lawan di awal (pratinjau) ---------- */
function layarPilihMusuh() {
  G.mode = 'akhir';
  isi.innerHTML = `<div class="selesai"><h2>Pilih lawan</h2>
    <p class="ket">Versi uji coba: pilih lawan untuk pratinjau. Goblin Shaman bisa dimulai dari fase mana pun.</p>
    <div class="pilihMusuh">
      <button class="play" type="button" data-m="goblin">Goblin Petarung</button>
      <button class="ganti" type="button" data-m="melee">Shaman · melee</button>
      <button class="ganti" type="button" data-m="magic">Shaman · sihir</button>
      <button class="ganti" type="button" data-m="murka">Shaman · murka</button>
    </div></div>`;
  isi.querySelector('.pilihMusuh').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    G.kombo = 0;
    if (b.dataset.m === 'goblin') mulaiBaru(); else mulaiBos(b.dataset.m);
  };
  // pratinjau lawan di arena
  const shaman = G.musuh === 'shaman';
  if (!shaman) main(G.gob, 'g_siaga');
}

Object.assign(window.__duel, { mulaiBos, tangkis, layarPilihMusuh, SERANGAN_MELEE, SERANGAN_MAGIC, SERANGAN_MURKA });
// ?bos=1 melee, ?bos=magic, ?bos=murka langsung ke fase itu; tanpa parameter: layar pilih lawan
{ const b = Q.get('bos'); if (b) mulaiBos(b === 'magic' ? 'magic' : b === 'murka' ? 'murka' : 'melee'); else if (!Q.get('uji')) layarPilihMusuh(); }
