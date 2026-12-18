/* =====================================================================
   GOBLIN SHAMAN · boss Duel Pertama (setelah Goblin Petarung)
   ---------------------------------------------------------------------
   HP 160, dua fase:
     Fase melee (160 → 80): golok tulang menghantam tanah, gelombang ungu
       meluncur. Sama dengan goblin: pilih fungsi lompatan (bentuk puncak),
       benar → QTE tebas 4 soal. Titik baru: a = −1, −⅓, −¾ (dari batu).
     Fase sihir (≤ 80, checkpoint): bola arwah melayang di ujung lintasan
       bukit yang TERGAMBAR. Hanya puncak yang berlabel; titik jatuh (kaki
       pendekar) dibaca dari grid (label muncul setelah salah). Siswa memilih
       rumus lintasan bola → benar: pendekar menebas tepat waktu, bola
       berbalik mengenai shaman (−20), lalu maju + QTE tebas. Salah: pendekar
       menebas saat bola masih jauh, kena −25, pilihan dicoret.
   Sprite: baru siaga (sprite/shaman-siaga.png). Animasi lain menunggu lembar
   ChatGPT; sementara siaga + efek kode (kilau golok, sabetan, cahaya kristal).
   Uji: ?bos=1 langsung lawan shaman, ?bos=magic langsung fase sihir.
   ===================================================================== */
'use strict';
const HP_BOS = 160, CEK_BOS = 80, KENA_TANGKIS = 20, V_BOLA = 3.2;
const FASE_MELEE = 'Fase melee', FASE_SIHIR = 'Fase sihir';

const SERANGAN_MELEE = [
  { judul: 'Golok tulang, lompatan sedang', ket: 'Golok menghantam tanah. Lompati gelombang ungunya.',
    titik: [[1, 0, 'titik pijak'], [3, 4, 'puncak'], [5, 0, 'titik mendarat']], batu: [], gx: 6.9, jarak: 1.5 },                 // a = −1
  { judul: 'Gelombang panjang, lompatan landai', ket: 'Ada batu di tengah. Lompat jauh dan landai.',
    titik: [[0, 0, 'titik pijak'], [3, 3, 'puncak'], [6, 0, 'titik mendarat']], batu: [[2.6, 3.4, 1.2]], gx: 7.9, jarak: 1.5 },   // a = −1/3
  { judul: 'Dari batu ke batu', ket: 'Berdiri di atas batu. Mendaratlah di batu tempat shaman berdiri.',
    titik: [[0, 2, 'titik pijak di atas batu'], [2, 5, 'puncak'], [4, 2, 'batu pendaratan']], batu: [[-0.8, 0.7, 2], [3.4, 8.6, 2]], gx: 6.9, jarak: 1.5 },   // a = −3/4
];
// Fase sihir: titik[0] = titik jatuh bola (kaki pendekar), titik[1] = puncak, titik[2] = pasangan simetris (tidak digambar).
const SERANGAN_MAGIC = [
  { magic: true, judul: 'Bola arwah melambung', ket: 'Bola arwah akan meluncur di lintasan ungu ke arahmu.',
    jatuh: 1, h: 5, k: 4, batu: [], gx: 8.3, jarak: 1.5 },     // a = −1/4
  { magic: true, judul: 'Bola arwah menukik', ket: 'Bola muncul dekat sekali dan menukik tajam.',
    jatuh: 1, h: 2, k: 4, batu: [], gx: 8.3, jarak: 1.5 },     // a = −4
  { magic: true, judul: 'Bola arwah rendah', ket: 'Lintasannya rendah dan lebar.',
    jatuh: 1, h: 3, k: 3, batu: [], gx: 8.3, jarak: 1.5 },     // a = −3/4
];
for (const Sx of SERANGAN_MAGIC) {
  Sx.titik = [[Sx.jatuh, 0, 'titik jatuh'], [Sx.h, Sx.k, 'puncak'], [2 * Sx.h - Sx.jatuh, 0, '']];
  Sx.lepas = Sx.h + 0.8 * (Sx.h - Sx.jatuh);   // portal bola di sisi shaman
}
for (const Sx of [...SERANGAN_MELEE, ...SERANGAN_MAGIC]) {
  const [[x0, y0], [h, k]] = Sx.titik;
  Sx.h = h; Sx.k = k; Sx.a = (y0 - k) / ((x0 - h) ** 2);
}

/* ---------- Animasi shaman: g_* → s_* bila stripnya ada, selain itu siaga ---------- */
const PETA_SHAMAN = { g_siaga: 's_siaga', g_telegraf: 's_tebas', g_kena: 's_kena', g_tumbang: 's_tumbang', g_hindar: 's_hindar', g_rapal: 's_rapal' };
function kunciMusuh(anim) {
  if (G.musuh !== 'shaman') return anim;
  const k = PETA_SHAMAN[anim] || anim;
  return STRIP[k] ? k : 's_siaga';
}
const adaStrip = k => !!STRIP[k];
// posisi piksel di kanvas sprite shaman (176×128) → koordinat layar
function titikShaman(cx, cy) {
  const go = G.gob, s = STRIP.s_siaga, p = px * s.k;
  return [Math.round(SX(go.x)) + (cx - s.ax) * p, Math.round(SY(go.y)) + (cy - s.ay) * p];
}

/* ---------- Mulai, menang, kalah ---------- */
function namaHp() { const n = $('namaG'); if (n) n.textContent = G.musuh === 'shaman' ? 'Shaman' : 'Goblin'; }
function mulaiBos(fase) {
  const sihir = fase === 'magic';
  Object.assign(G, {
    musuh: 'shaman', daftar: sihir ? SERANGAN_MAGIC : SERANGAN_MELEE, fase: sihir ? FASE_SIHIR : FASE_MELEE,
    hpMaks: HP_BOS, hpG: sihir ? CEK_BOS : HP_BOS, hpP: HP_P, idx: 0, opsi: null, salah: [], pilih: -1,
    efek: [], angka: [], jejakLama: null, jejakSalah: null, ult: null, impact: null, labelMagic: false, bola: null, tebakan: null, tebakanLama: null,
  });
  G.hero.paksa = null; G.hero.alpha = 1;
  namaHp(); perbaruiHp(); if (typeof perbaruiKombo === 'function') perbaruiKombo();
  tempatkan();
  tampilRencana(sihir ? PESAN_SIHIR : 'Goblin Shaman menghunus golok tulang. Pilih fungsi lompatanmu seperti tadi.');
}
const PESAN_SIHIR = 'Fase sihir! Bola arwah meluncur di lintasan ungu. Baca puncaknya dan titik jatuh di kakimu dari grid, pilih rumusnya, lalu tangkis.';
function menangBos() {
  if (G.musuh === 'shaman') {
    layarAkhir('Goblin Shaman tumbang!', 'Golok dan sihirnya kalah oleh tanda dan besar <b>a</b>: kamu membaca lompatan dari titik dan lintasan bola dari grafik. Ini versi uji coba, kemajuan belum disimpan.');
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
  const cek = G.fase === FASE_SIHIR;
  G.mode = 'akhir';
  isi.innerHTML = `<div class="selesai"><h2>Pendekar tumbang</h2>
    <p class="ket">${cek ? 'Bola arwah: lintasan bukit punya a negatif, dan makin sempit lengkungnya makin besar nilai mutlak a. Kamu mulai lagi dari fase sihir.' : 'Ingat: a negatif = bukit (lompat). Makin besar nilai mutlak a, makin sempit lengkungnya.'}</p>
    <button class="play" id="ulangBos" type="button">${cek ? 'Ulangi dari fase sihir' : 'Lawan Goblin Shaman lagi'}</button>
    <button class="ganti" id="ulang" type="button">Mulai dari awal</button></div>`;
  $('ulangBos').onclick = () => { G.kombo = 0; mulaiBos(cek ? 'magic' : 'melee'); };
  $('ulang').onclick = mulaiBaru;
  return true;
}
async function cekFaseBos() {
  if (G.musuh !== 'shaman' || G.fase !== FASE_MELEE || G.hpG > CEK_BOS) return false;
  isi.innerHTML = `<p class="judulS">Goblin Shaman murka!</p><p class="umpan">Ia menancapkan goloknya dan mengangkat tongkat kristal. Fase sihir dimulai (titik simpan: kalau tumbang, kamu mulai lagi dari sini).</p>`;
  main(G.gob, 'g_murka'); G.murka = G.t; G.goyang = G.t + 500;
  await tunggu(1800);
  G.gelap = 1; await tunggu(300);
  Object.assign(G, { daftar: SERANGAN_MAGIC, fase: FASE_SIHIR, idx: 0, opsi: null, labelMagic: false, jejakLama: null, tebakanLama: null });
  G.murka = null; tempatkan(); G.gelap = 0;
  tampilRencana(PESAN_SIHIR);
  return true;
}

/* tempatkan(): reset juga keadaan sihir */
const _tempatkan = tempatkan;
tempatkan = function () {
  _tempatkan();
  G.gob.alpha = 1; G.bola = null; G.tebakan = null;
  if (S().magic) G.bola = { x: S().lepas, y: fBola(S())(S().lepas), t0: G.t, diam: true };
};
const fBola = Sx => x => Sx.a * (x - Sx.h) ** 2 + Sx.k;

/* ---------- Fase sihir: tangkis bola arwah ---------- */
async function tangkis() {
  const Sx = S(), o = G.ketik ? opsiKetik() : G.opsi[G.pilih];
  if (!o) return;
  G.mode = 'aksi';
  isi.querySelectorAll('button').forEach(b => b.disabled = true);
  $('umpan').className = 'umpan'; $('umpan').innerHTML = `Pendekar membaca bola dengan ${rumus(o.a, o.h, o.k)}…`;
  const f = fBola(Sx), fo = x => o.a * (x - o.h) ** 2 + o.k, h = G.hero;
  G.tebakan = { f: fo, benar: !!o.benar };
  main(G.gob, 'g_rapal'); G.rapal = G.t;
  await tunggu(600);
  const B = G.bola; B.diam = false;
  const t0 = G.t, xT = h.x + 0.5;
  // benar: tebasan mengenai tepat saat bola tiba (frame kena = TEBAS_KENA ms setelah mulai). Salah: menebas terlalu cepat.
  const jarakMulai = V_BOLA * (o.benar ? TEBAS_KENA : 1150) / 1000;
  let tebas = false;
  for (;;) {
    B.x = Sx.lepas - V_BOLA * (G.t - t0) / 1000; B.y = f(B.x);
    if (!tebas && B.x - xT <= jarakMulai) { tebas = true; main(h, 'tebas_naik'); }
    if (B.x <= xT) break;
    await tunggu(16);
  }
  B.x = xT; B.y = f(xT);
  if (!o.benar) {   // bola mengenai pendekar
    B.pecah = G.t; G.rapal = null;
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
  $('umpan').className = 'umpan benar'; $('umpan').textContent = 'Tangkis! Bola arwah berbalik ke Goblin Shaman.';
  B.balik = true; G.rapal = null;
  const t1 = G.t, V2 = V_BOLA * 1.6;
  while (B.x < Sx.h) { B.x = xT + V2 * (G.t - t1) / 1000; B.y = f(Math.min(B.x, Sx.h)); await tunggu(16); }
  const [ax, ay] = [Sx.h, Sx.k], bx = G.gob.x - 0.3, by = G.gob.y + 1.0, d = Math.hypot(bx - ax, by - ay), t2 = G.t;
  for (;;) { const s = Math.min(1, V2 * 1.3 * (G.t - t2) / 1000 / d); B.x = ax + (bx - ax) * s; B.y = ay + (by - ay) * s; if (s >= 1) break; await tunggu(16); }
  B.pecah = G.t;
  kenaBos(KENA_TANGKIS);
  G.tebakan = null;
  await tunggu(900);
  if (G.hpG <= 0) { await tunggu(600); return menang(); }
  main(G.hero, 'diam');
  main(G.gob, 'g_siaga');
  await majuKe(Sx.gx - Sx.jarak, tanah(Sx.gx));
  G.bola = null;
  if (G.kombo >= KOMBO_MAKS) return pilihSerangan();
  qte();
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
function magicBelakang() {
  if (G.musuh !== 'shaman') return;
  const Sx = S(), go = G.gob;
  // aura murka / rapal: lingkaran rune di belakang shaman
  const kuat = G.murka ? Math.min(1, (G.t - G.murka) / 600) : G.rapal ? 0.6 : (Sx.magic && G.mode === 'rencana' ? 0.25 : 0);
  if (kuat > 0) {
    const [cx, cy] = titikShaman(80, 70), r = sk * (1.1 + 0.08 * Math.sin(G.t / 180));
    g.save(); g.globalAlpha = 0.35 * kuat; g.strokeStyle = '#c070ff'; g.lineWidth = Math.max(2, sk * 0.05);
    g.setLineDash([sk * 0.14, sk * 0.1]); g.lineDashOffset = -G.t / 40;
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
    g.beginPath(); g.arc(cx, cy, r * 0.72, 0, 7); g.stroke(); g.restore();
  }
  if (!Sx.magic) return;
  const f = fBola(Sx);
  // lintasan bola (grafik yang dibaca siswa) dari portal ke titik jatuh
  lintasanPutus(f, Sx.lepas, Sx.jatuh, 'rgba(214,150,255,0.95)', Math.max(2, sk * 0.06), [sk * 0.16, sk * 0.1]);
  if (G.tebakanLama) lintasanPutus(G.tebakanLama.f, Sx.lepas, Sx.jatuh, 'rgba(255,110,90,0.8)', Math.max(2, sk * 0.045), [sk * 0.08, sk * 0.1]);
  if (G.tebakan) lintasanPutus(G.tebakan.f, Sx.lepas, Sx.jatuh, G.tebakan.benar ? 'rgba(255,228,92,0.9)' : 'rgba(255,110,90,0.9)', Math.max(2, sk * 0.045), [sk * 0.08, sk * 0.1]);
}
function piksel(cx, cy, pola, warna, u) {   // gambar pola piksel kecil (array string) berpusat di (cx, cy)
  const h = pola.length, w = pola[0].length;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = pola[j][i]; if (c === '.') continue; g.fillStyle = warna[c]; g.fillRect(Math.round(cx + (i - w / 2) * u), Math.round(cy + (j - h / 2) * u), Math.ceil(u), Math.ceil(u)); }
}
const POLA_BOLA = [
  '...oooo...',
  '..oppppo..',
  '.opllpppo.',
  'oplwlppppo',
  'opllppdppo',
  'oppdppdppo',
  'opppddpppo',
  '.oppppppo.',
  '..oppppo..',
  '...oooo...',
];
const WARNA_BOLA = { o: '#2a1238', p: '#9a4ce0', l: '#cf9bff', w: '#ffffff', d: '#4a1f70' };
function magicDepan() {
  if (G.musuh !== 'shaman') return;
  const go = G.gob, el = G.t - go.t0, u = Math.max(1, px * 0.5);
  // placeholder telegraf golok (sampai lembar tebas ChatGPT datang): kilau di bilah lalu sabetan ungu
  if (go.anim === 'g_telegraf' && !adaStrip('s_tebas')) {
    const [kx, ky] = titikShaman(146, 98);
    if (el > 380 && el < TELEGRAF_LEPAS) { const s = (el - 380) / (TELEGRAF_LEPAS - 380); piksel(kx, ky - sk * 0.5 * s, ['..w..', '..w..', 'wwwww', '..w..', '..w..'], { w: '#fff8e0' }, u * 1.4); }
    if (el >= TELEGRAF_LEPAS - 60 && el < TELEGRAF_LEPAS + 220) {
      const s = (el - TELEGRAF_LEPAS + 60) / 280, [cx, cy] = titikShaman(70, 80);
      g.save(); g.globalAlpha = 1 - s; g.strokeStyle = '#e8d2ff'; g.lineWidth = sk * 0.12 * (1 - s * 0.5);
      g.beginPath(); g.arc(cx, cy, sk * 0.9, -1.2 + s * 0.6, 1.4 + s * 0.6); g.stroke();
      g.strokeStyle = '#a050e0'; g.lineWidth = sk * 0.05; g.beginPath(); g.arc(cx, cy, sk * 0.78, -1.0 + s * 0.6, 1.3 + s * 0.6); g.stroke(); g.restore();
    }
  }
  // kristal tongkat menyala saat sihir
  if ((S().magic && G.mode !== 'akhir') || G.murka) {
    const [kx, ky] = titikShaman(34, 34), r = sk * (0.18 + 0.05 * Math.sin(G.t / 120)) * (G.rapal || G.murka ? 1.6 : 1);
    g.save(); g.globalAlpha = 0.45; g.fillStyle = '#c070ff'; g.beginPath(); g.arc(kx, ky, r, 0, 7); g.fill(); g.restore();
  }
  // tumbang (placeholder): memudar dan tenggelam
  if (go.anim === 'g_tumbang' && !adaStrip('s_tumbang')) go.alpha = Math.max(0, 1 - Math.max(0, el - 700) / 900);
  // bola arwah
  const B = G.bola; if (!B || !S().magic) return;
  const [bx, by] = [SX(B.x), SY(B.y)];
  if (B.pecah != null) {
    const s = (G.t - B.pecah) / 300; if (s > 1) return;
    g.save(); g.globalAlpha = 1 - s; g.fillStyle = '#cf9bff';
    for (let i = 0; i < 8; i++) { const a = i / 8 * 7 + 0.4, r = sk * (0.1 + s * 0.6); g.fillRect(bx + Math.cos(a) * r - u, by + Math.sin(a) * r - u, u * 2.5, u * 2.5); }
    g.restore(); return;
  }
  if (B.diam) {   // portal rune
    g.save(); g.strokeStyle = '#d696ff'; g.globalAlpha = 0.7; g.lineWidth = Math.max(2, sk * 0.04); g.setLineDash([sk * 0.08, sk * 0.06]); g.lineDashOffset = G.t / 30;
    g.beginPath(); g.ellipse(bx, by, sk * 0.32, sk * 0.42, 0, 0, 7); g.stroke(); g.restore();
  }
  const ekor = B.balik ? -1 : 1;   // ekor di belakang arah terbang
  g.save(); g.globalAlpha = 0.55;
  for (let i = 1; i <= 3; i++) piksel(bx + ekor * i * sk * 0.13, by - Math.sin(G.t / 90 + i) * u * 2, ['pp', 'pp'], { p: i < 3 ? '#9a4ce0' : '#6a2ca0' }, u * (2.2 - i * 0.4));
  g.restore();
  piksel(bx, by + Math.sin(G.t / 160) * u * (B.diam ? 2 : 0), POLA_BOLA, WARNA_BOLA, u * 1.7);
}

Object.assign(window.__duel, { mulaiBos, tangkis, SERANGAN_MELEE, SERANGAN_MAGIC });
// ?bos=1 langsung lawan Goblin Shaman, ?bos=magic langsung fase sihir (untuk menguji)
if (Q.get('bos')) mulaiBos(Q.get('bos') === 'magic' ? 'magic' : 'melee');
