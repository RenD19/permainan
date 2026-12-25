/* =====================================================================
   CRYSTAL LEVEL 1 + TUTORIAL KOMBO
   ---------------------------------------------------------------------
   Akhir pertarungan shaman: crystal lepas dari tongkatnya, belum stabil,
   dan memaksa pendekar mengeluarkan ULTIMATE sebagai penutup: terjang,
   terjang balik, meteor parabola (tanpa soal, tidak bisa gagal). Nenek datang dan menstabilkannya.
   Lalu tutorial kombo di halaman Nenek (bisa dilewati dari awal).
   ===================================================================== */
'use strict';
Object.assign(STRIP, {
  // tangkap, terlalu kuat, katana tertarik, berlutut, terengah, lega
  p_crystal: { src: 'pendekar-crystal', w: 128, h: 96, ax: 64, ay: 90, k: 0.5, d: Array(6).fill(300) },
  n_lari:    { src: 'nenek-berlari',    w: 128, h: 96, ax: 64, ay: 90, k: 0.5, d: Array(6).fill(200) },   // lari 1–3, berhenti, merawat, lega
  n_murni:   { src: 'nenek-pemurnian',  w: 128, h: 96, ax: 64, ay: 90, k: 0.5, d: Array(4).fill(300) },
  murni:     { src: 'efek-pemurnian',   w: 40, h: 36, ax: 20, ay: 18, k: 0.5, d: Array(12).fill(110) },
  crystal:   { src: 'crystal-l1',       w: 11, h: 18, ax: 5, ay: 9, k: 0.5, d: [300, 300] },               // 0 liar, 1 tenang
});
muatStrip();
/* Tongkat shaman setelah crystal lepas: warna ungu di bagian tongkat digelapkan (sekali). */
const WADAH = ['s_hantam', 's_pusing', 's_tumbang'];   // pose shaman yang tampil setelah crystal lepas
function lepasCrystal() {
  for (const k of WADAH) {
    const s = STRIP[k]; if (!s.img.naturalWidth || s.kosong) continue;
    const c = document.createElement('canvas'), w = c.width = s.img.naturalWidth, h = c.height = s.img.naturalHeight, b = c.getContext('2d'); b.drawImage(s.img, 0, 0);
    const D = b.getImageData(0, 0, w, h), a = D.data;
    for (let i = 0; i < a.length; i += 4) if ((i / 4 % w) % s.w < 115 && a[i + 3] && a[i + 2] > 130 && a[i] > 90 && a[i + 2] - a[i + 1] > 70) { a[i] = 44; a[i + 1] = 38; a[i + 2] = 50; }
    b.putImageData(D, 0, 0); c.naturalWidth = w; c.complete = true; s.penuh = s.img; s.img = c; s.kosong = true;
  }
}
function pasangCrystal() { for (const k of WADAH) { const s = STRIP[k]; if (s.kosong) { s.img = s.penuh; s.kosong = false; } } }
/* Petir kecil di sekitar crystal yang belum stabil. */
function petir(x, y, r, n) {
  g.save(); g.lineWidth = Math.max(2, px * 0.5);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28; g.strokeStyle = i % 2 ? '#fff5ff' : '#e6aaff'; g.beginPath(); g.moveTo(SX(x), SY(y));
    for (let k = 1; k < 5; k++) g.lineTo(SX(x) + (Math.cos(a) * r * k / 4 + (Math.random() - 0.5) * 0.14) * sk, SY(y) + (Math.sin(a) * r * k / 4 + (Math.random() - 0.5) * 0.14) * sk);
    g.stroke();
  }
  g.restore();
}
function gambarCrystal() {   // dipanggil game.js di atas semua tokoh
  const C = G.crystal; if (!C) return;
  if (C.gelap) { g.save(); g.fillStyle = `rgba(24, 6, 44, ${C.gelap})`; g.globalCompositeOperation = 'source-over'; g.fillRect(-W, -H, W * 3, H * 3); g.restore(); }
  if (C.nenek) tempel(C.nenek.s, C.nenek.f, C.nenek.x, 0, -1);   // lembarnya menghadap kiri; ia datang dari kiri
  if (C.x == null) return;
  const y = C.y + (C.melayang ? Math.sin(G.t / 260) * 0.05 : 0);
  if (C.kuat) petir(C.x, y, C.kuat, 2 + Math.round(C.kuat * 4));
  tempel('crystal', C.tenang ? 1 : 0, C.x, y);
  if (C.murni != null) tempel('murni', C.murni, C.x, y, 1, C.murni > 7 ? 2 : 1);
}

/* ---------- Crystal lepas kendali ---------- */
async function adeganCrystal({ nenek = true } = {}) {
  const h = G.hero, go = G.gob, U1 = 1 / 52;
  G.mode = 'cerita'; Object.assign(G, { soal: null, jejak: null, jejakLama: null, bola: null, tebakan: null });
  panel('Crystal terlepas!', '<p class="umpan" id="umpan">Crystal di tongkat shaman retak dari dudukannya dan melesat ke arahmu.</p>');
  await hud({ tanpaKombo: true }); siagaHero(); lepasCrystal(); G.retak = 0; G.sisi = 1; go.paksa = { kunci: 's_pusing', f: 2 };
  if (h.x > 4) await kejut(go.x - 0.6, 3);   // crystal yang terlepas meledakkan tenaga: pendekar terdorong, tanpa damage
  const C = G.crystal = { x: go.x - 50 * U1, y: 76 * U1, kuat: 0.2 }, xa = C.x, ya = C.y; pose('p_crystal', 0);
  const xb = h.x + 21 * U1, yb = 48 * U1; await gerak(900, u => { C.x = lerp(xa, xb, u); C.y = lerp(ya, yb, u) + 4 * 1.6 * u * (1 - u); go.paksa.f = u < 0.4 ? 2 : 3; });
  C.x = h.x + 26 * U1; C.y = 43 * U1; pose('p_crystal', 1); ucap('Crystalnya belum stabil, dan energinya memaksa keluar!');
  await gerak(1500, u => { C.gelap = 0.1 + 0.35 * u; C.kuat = 0.3 + 0.5 * u; G.goyang = G.t + 40; });
  $('isi').querySelector('.judulS').textContent = 'ULTIMATE tak terkendali!'; pose('p_crystal', 2); C.x = h.x + 24 * U1; C.y = 96 * U1; await gerak(900, u => { C.kuat = 0.8 + 0.5 * u; });
  C.x = null; C.gelap = 0.3; ultBaru(); G.penutup = true; go.paksa = null; main(go, 'g_siaga');
  G.ult.aura = 3; h.paksa = null; main(h, 'charge'); G.goyang = G.t + 700; await tunggu(700);   // energi meledak keluar
  const D = COMBAT.ultimateLiar; await duaTerjang(D.slice(0, 2), Math.max(h.x, go.x - 4.6)); await meteor(null, D[2]);
  G.aura = null; await tunggu(1100); G.ult = null; C.gelap = 0; await dashMundur(Math.max(2, go.x - 3.4));
  Object.assign(C, { x: h.x + 8 * U1 + 0.35, y: 78 * U1, kuat: 0.25, melayang: true }); pose('p_crystal', 3); ucap('Goblin Shaman tumbang, tetapi crystalnya masih bergejolak.'); await tunggu(1300); pose('p_crystal', 4);
  if (!nenek) { C.kuat = 0; C.tenang = true; pose('p_crystal', 5); await tunggu(600); isiGear(C); C.x = null; await tunggu(900); G.crystal = null; pasangCrystal(); siagaHero(); return; }
  const N = C.nenek = { s: 'n_lari', f: 0, x: XMIN - 1 }, nx = h.x - 62 * U1, x0 = N.x; let langkah = 0;
  await gerak(Math.max(700, (nx - x0) * 260), u => { N.x = lerp(x0, nx, u); N.f = [0, 1, 2, 1][Math.floor(langkah++ / 5) % 4]; });
  N.f = 4; await dialog('Nenek Parabela', 'Kamu tidak apa-apa? Tahan sebentar, biar kutenangkan crystal ini.', { potret: 'khawatir', tombol: 'Tenangkan crystal' });
  panel('Nenek menstabilkan crystal', '<p class="umpan" id="umpan">Cahaya tongkat Nenek mengurung gejolak ungunya.</p>'); Object.assign(N, { s: 'n_murni', f: 1 });
  await gerak(1500, u => { C.murni = Math.floor(u * 11.9) % 4; C.kuat = 0.25 * (1 - u); C.gelap = 0.2 * (1 - u); });
  C.tenang = true; C.kuat = 0; C.gelap = 0; pose('p_crystal', 5); for (let i = 8; i < 12; i++) { C.murni = i; await tunggu(120); } C.murni = null; Object.assign(N, { s: 'n_lari', f: 5 });
  isiGear(C); C.x = null; await tunggu(900);
  await percakapan('shaman', 'sesudah');
  await dialog('Curve Crystal didapat!', 'Ia menyimpan energi kombomu. Namanya dari nilai a, pembentuk lengkung: makin jauh nilainya dari 0, makin sempit lengkungnya.', { potret: 'bangga', tombol: 'Pulang ke halaman' });
  G.crystal = null; pasangCrystal(); siagaHero();
}

/* ---------- Busur Parabola (bersama/gear): selalu melayang di belakang pendekar ----------
   Diberikan Nenek setelah latihan, masih kusam. Menyala setelah crystal ungu masuk. */
let gear = GearParabola.buat(), gearTampil = false;
function pasangGear(tampil, crystal = []) {   // awal tiap pertarungan; crystal dari permainan sebelumnya dilepas
  if (gear.crystal.join() !== crystal.join()) gear = GearParabola.buat({ crystal });
  gearTampil = tampil;
}
function isiGear(dari) { gear.isi('ungu', G.t, { x: dari.x, y: dari.y }); }
async function terimaGear() {   // Busur Parabola terbang dari Nenek ke belakang pendekar
  pasangGear(true); G.hero.hadap = 1; await tunggu(gear.datang({ x: G.nenekX, y: 1 }, G.t) + 200);
  await dialog('Busur Parabola', 'Bawalah Busur Parabola milikku. Cahayanya sudah lama padam, tetapi ia akan selalu mengikutimu.', { potret: 'tenang', tombol: 'Terima kasih, Nek' });
}
function gambarGear() {   // sebelum grid, supaya angka lantai tidak tertutup; diam selama hitung cepat
  if (gearTampil) gear.gambar(g, { x: G.hero.x, y: G.hero.y, arah: G.hero.hadap }, { t: G.t, SX, SY, skala: px * 0.5, tenang: G.tenang, batas: [0, W] });
}

/* ---------- Tutorial kombo ---------- */
const KARTU_KOMBO = () => { const K = COMBAT.kombo; return `<ul class="ringkas"><li><b>+${K.persamaanBenar}</b> persamaan benar</li><li><b>+${K.hitungBenar}</b> hitungan benar</li><li><b>${neg(K.hitungSalah)}</b> hitungan salah</li><li><b>${neg(K.persamaanSalah)}</b> persamaan salah</li></ul>`; };
const setKombo = n => { G.kombo = n; };
async function tutorialKombo() {
  const K = COMBAT.kombo, h = G.hero;
  siapkanHalaman(true); pasangBoneka(6); hud({ tanpaMusuh: true }); Object.assign(G, { komboAktif: true, batu: 3, gridA: 1, tahap: 'kombo', crystal: null }); h.x = 2; pasangGear(true, ['ungu']); setKombo(0);
  G.tombolLewati = 'kombo'; segarLewati();
  await dialog('Kombo dan ULTIMATE', 'Crystal itu terisi setiap kali kamu benar. Lihat garis kuning di atas kepalamu.', { potret: 'menjelaskan', tombol: 'Tunjukkan' });
  panel('Kombo mengisi crystal', KARTU_KOMBO() + nenekHtml('', 'menjelaskan')); setKombo(3);
  for (const [n, t] of [[K.persamaanBenar, 'Persamaan benar'], [K.hitungBenar, 'Hitungan benar'], [K.hitungSalah, 'Hitungan salah'], [K.persamaanSalah, 'Persamaan salah']]) { ubahKombo(n); ucap(`${t}: ${n > 0 ? '+' + n : neg(n)}.`, n > 0 ? 'bangga' : 'khawatir', n > 0 ? 'benar' : 'salah'); await tunggu(1700); }
  await dialog('Kombo mengisi crystal', 'Salah hanya mengurangi sedikit, tidak mengosongkan crystal.', { potret: 'tenang' });
  for (;;) {   // crystal 7 dari 8: satu hitungan benar memenuhkannya
    setKombo(K.maks - 1); await jalan(G.gob.x - 1.15);
    const { benar } = await tanyaHitung(buatSoalQte()[0], { judul: `Crystal ${K.maks - 1} dari ${K.maks}`, detik: Infinity, ket: 'Satu hitungan benar akan memenuhkannya.' });
    if (benar) { ubahKombo(K.hitungBenar); $('umpan').textContent = 'Crystal penuh!'; main(h, SERANGAN_PENDEKAR[0]); await tunggu(TEBAS_KENA); main(G.gob, 'g_kena'); G.goyang = G.t + 90; await tunggu(1100); main(h, 'diam'); break; }
    await tunggu(2600);
  }
  G.mode = 'cerita'; const s = pasangPola('petarung', acak([{ D: 4, a: -1/2, t: [2, 2] }, { D: 4, a: -1, t: [2, 4] }, { D: 4, a: -3/4, t: [2, 3] }])[0], 2); s.polos = true;
  await jalan(s.p); await dialog('ULTIMATE', 'Crystal penuh berarti ULTIMATE siap. Pilih persamaannya, lalu isi tiga charge.', { potret: 'ayo', tombol: 'Coba ULTIMATE' });
  await selesaikan(s, async (o, benar) => { if (!benar) { setKombo(K.maks); G.jejak = { f: x => nilai(o, x), benar: false, pts: [], bayang: [s.p, s.q] }; await tunggu(900); G.jejakBaru = G.jejak; G.jejak = null; return; } setKombo(K.maks); await ultimate(o); });
  G.soal = null; G.mode = 'cerita'; G.jejak = null; G.tombolLewati = null; segarLewati();
}
const AKSI_CHARGE = ['terjang', 'terjang balik', 'meteor lebih kuat'];
/* Tiga soal charge dari persamaan yang dipilih: jarak akar, jumlah akar, sumbu simetri. */
function soalCharge({ p, q }) {
  const buat = (teks, ans, salah, why) => { const o = [ans]; for (const c of [...salah, ans + 1, ans - 1, ans + 2, ans + 3]) if (o.length < 4 && !o.includes(c)) o.push(c); return { teks, ans, opts: acak(o), why }; };
  return [
    buat(`Jarak kedua akar?`, q - p, [p + q, p - q, (q - p) / 2], `Jarak akar = ${q} − ${p} = ${q - p}.`),
    buat(`Jumlah kedua akar?`, p + q, [q - p, p * q, -(p + q)], `Jumlah akar = ${p} + ${q} = ${p + q}.`),
    buat(`Sumbu simetri x = ?`, (p + q) / 2, [p + q, (q - p) / 2, q], `Sumbu simetri tepat di tengah: (${p} + ${q}) : 2 = ${fmt((p + q) / 2)}.`),
  ].map(s => ({ ...s, opts: s.opts.map(v => Number.isInteger(v) ? v : fmt(v)), ans: Number.isInteger(s.ans) ? s.ans : fmt(s.ans) }));
}
async function ultimate(o) {
  const h = G.hero, C = COMBAT.ultimate, e = { a: o.a, p: Math.min(o.p, o.q), q: Math.max(o.p, o.q) }, hasil = []; ultBaru(); h.paksa = null; main(h, 'charge');
  for (const [i, q] of soalCharge(e).entries()) {
    const { benar } = await tanyaHitung(q, { judul: `ULTIMATE · charge ${i + 1}/3`, atas: `<p class="rumusCharge">${rumus(e)}</p>${pips(3, hasil)}`, ket: `Benar = ${AKSI_CHARGE[i]}.`, detik: COMBAT.waktu.charge });
    hasil.push(benar); if (benar) { G.ult.aura++; $('umpan').textContent = `Aura naik ke tingkat ${G.ult.aura}!`; G.goyang = G.t + 90; G.efek.push({ x: h.x, y: 0.7, t: G.t, warna: '#ffe9a0' }); }
    await tunggu(benar ? 800 : 2400);
  }
  const d = C.charge.map((n, i) => hasil[i] ? n : 0);
  panel('ULTIMATE!', '<p class="umpan" id="umpan">Meteormu mengikuti persamaan pilihanmu.</p>'); setKombo(0);
  await tunggu(60); await duaTerjang(d, e.p); await meteor(e, C.dasar + d[2]); await tunggu(1500); G.ult = null; siagaHero();
}
