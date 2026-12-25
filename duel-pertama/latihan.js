/* =====================================================================
   HALAMAN NENEK PARABELA · latihan dengan boneka jerami + Goblin Archer
   ---------------------------------------------------------------------
   Satu hal baru per tahap:
     1 lantai angka + Origin Stone   2 lompatan = dua akar
     3 menggeser a, lalu menghitungnya dari satu titik
     4 katana + hitung cepat
   Lalu Nenek MENYARANKAN Goblin Archer (tidak pernah terkunci). Latihan
   bisa dilewati dari awal. Tidak ada damage saat latihan; panah archer
   kecil dan tidak bisa menumbangkan pendekar.
   ===================================================================== */
'use strict';
Object.assign(STRIP, {
  p_santai:  { src: 'pendekar-santai',  w: 128, h: 96, ax: 64, ay: 90, k: 0.5, d: [600, 300, 600, 300], ulang: true },
  p_belajar: { src: 'pendekar-belajar', w: 128, h: 96, ax: 64, ay: 90, k: 0.5, d: [500, 500, 500, 500], ulang: true },
  p_item:    { src: 'pendekar-item',    w: 128, h: 96, ax: 64, ay: 90, k: 0.5, d: [300, 300, 300, 300] },
  n_duduk:   { src: 'halaman-nenek-duduk', w: 66, h: 69, ax: 33, ay: 67, k: 0.5, d: Array(6).fill(300) },
  boneka:    { src: 'halaman-boneka', w: 76, h: 62, ax: 34, ay: 60, k: 0.5, d: [500, 0], ulang: true },
  boneka_k:  { src: 'halaman-boneka', w: 76, h: 62, ax: 34, ay: 60, k: 0.5, d: [0, 300] },
  a_siaga:   { src: 'archer-siaga',  w: 144, h: 88, ax: 72, ay: 87, k: 0.5, d: [260, 220, 260, 220], ulang: true },
  a_tarik:   { src: 'archer-tembak', w: 144, h: 88, ax: 72, ay: 87, k: 0.5, d: [260, 99999, 0, 0] },
  a_tembak:  { src: 'archer-tembak', w: 144, h: 88, ax: 72, ay: 87, k: 0.5, d: [0, 0, 180, 160] },
  a_kena:    { src: 'archer-kena',   w: 144, h: 88, ax: 72, ay: 87, k: 0.5, d: [220, 260] },
  a_masuk:   { src: 'archer-masuk',  w: 144, h: 88, ax: 72, ay: 87, k: 0.5, d: [120, 420, 240] },
  a_tumbang: { src: 'archer-tumbang', w: 144, h: 88, ax: 72, ay: 87, k: 0.5, d: [320, 160, 900] },
});
muatStrip();
KUNCI.boneka = a => a === 'g_kena' ? 'boneka_k' : 'boneka';
KUNCI.archer = a => ({ g_siaga: 'a_siaga', g_charge: 'a_tarik', g_telegraf: 'a_tembak', g_kena: 'a_kena', g_hindar: 'a_masuk', g_tumbang: 'a_tumbang' })[a] || 'a_siaga';

/* ---------- Gambar halaman ---------- */
const HAL = {};
for (const n of ['langit', 'level-1-mendatar', 'pagar', 'rumput', 'rumah', 'rak', 'sasaran']) { HAL[n] = new Image(); HAL[n].onload = () => { latar = null; }; HAL[n].src = 'sprite/halaman-' + n + '.png'; }
const PANAH = new Image(); PANAH.src = 'sprite/archer-panah.png';
const DASAR = 10;   // piksel: benda di belakang berdiri sedikit di atas garis lantai
function buatLapisHalaman() {   // satu lapisan diam: langit senja, hutan, pagar, rumput, rumah
  const d = document.createElement('canvas'); d.width = W; d.height = H; const b = d.getContext('2d'); b.imageSmoothingEnabled = false;
  const p = px * 0.5, y0 = Math.round(SY(0)), taruh = (im, x, bawah, sx = 0, sw = im.naturalWidth) => { if (im.naturalWidth) b.drawImage(im, sx, 0, sw, im.naturalHeight, Math.round(x), Math.round(bawah - im.naturalHeight * p), Math.round(sw * p), Math.round(im.naturalHeight * p)); };
  const ubin = (im, bawah, geser = 0) => { const w = Math.round(im.naturalWidth * p); if (w) for (let x = -geser * p; x < W; x += w) taruh(im, x, bawah); };
  const hz = y0 - 60 * p, s = HAL.langit;   // langit diregang mendatar per ubin, dipasang sampai cakrawala
  b.fillStyle = '#27387c'; b.fillRect(0, 0, W, H);
  if (s.naturalWidth) { const k = Math.max(1, hz / s.naturalHeight), w = Math.round(s.naturalWidth * k); for (let x = 0; x < W; x += w) b.drawImage(s, x, 0, w, Math.round(s.naturalHeight * k) + 1); }
  ubin(HAL['level-1-mendatar'], y0 - 20 * p, 60); b.fillStyle = 'rgba(16,32,36,.16)'; b.fillRect(0, 0, W, y0);
  b.fillStyle = '#6b4128'; b.fillRect(0, y0, W, H); ubin(HAL.rumput, y0 + 33 * p); ubin(HAL.pagar, y0 - 12 * p);
  taruh(HAL.rumah, SX(XMIN) - 4 * p, y0 - DASAR * p, 0, 148);
  b.fillStyle = 'rgba(16,32,36,.12)'; b.fillRect(0, 0, W, H);
  return { W, H, d, lp: [] };
}
function halamanBelakang() {
  if (G.tempat !== 'halaman') return;
  const p = px * 0.5;
  if (G.rak != null) {   // rak kayu + katana (sebelum diambil)
    const im = HAL.rak, x = Math.round(SX(G.rakX)), y = Math.round(SY(0) - DASAR * p);
    if (im.naturalWidth) g.drawImage(im, x - 26 * p, y - 46 * p, 53 * p, 46 * p);
    if (G.rak) { g.fillStyle = '#e8edf2'; g.fillRect(x - 6 * p, y - 40 * p, 30 * p, 2 * p); g.fillStyle = '#9fb0bd'; g.fillRect(x - 6 * p, y - 38 * p, 28 * p, p); g.fillStyle = '#d8a63c'; g.fillRect(x - 8 * p, y - 42 * p, 2 * p, 6 * p); g.fillStyle = '#8c2430'; g.fillRect(x - 20 * p, y - 40 * p, 12 * p, 3 * p); }
  }
  if (G.nenekX != null) tempel('n_duduk', G.nenekPose || 0, G.nenekX, 0);
  if (G.sasaran) {   // sasaran gantung: bagian bulat gambar sasaran + tali
    const { x, y, kena } = G.sasaran, im = HAL.sasaran, a = kena ? Math.sin((G.t - kena) / 70) * 0.35 * Math.max(0, 1 - (G.t - kena) / 900) : 0;
    g.save(); g.translate(SX(x), 0); g.strokeStyle = '#8a5a34'; g.lineWidth = Math.max(2, p); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, SY(y)); g.stroke();
    g.translate(0, SY(y)); g.rotate(a); if (im.naturalWidth) g.drawImage(im, 0, 0, 39, 39, -19.5 * p, -19.5 * p, 39 * p, 39 * p); g.restore();
  }
}
function halamanDepan() {   // panah Goblin Archer (dan garis tarikannya)
  const p = px * 0.5;
  for (const a of G.panah) if (PANAH.naturalWidth) { g.save(); g.translate(Math.round(SX(a.x)), Math.round(SY(a.y))); if (a.v > 0) g.scale(-1, 1); if (a.sudut) g.rotate(a.sudut); g.drawImage(PANAH, 0, -3 * p, 34 * p, 7 * p); g.restore(); }
}
function siapkanHalaman(senjata = true) {
  siapkanLawan();
  Object.assign(G, { tempat: 'halaman', nenekX: 8.95, nenekPose: 0, rak: null, sasaran: null, gridA: 0, gridR: 99, batu: 0, tahap: null, komboAktif: false });
  pasangGear(senjata);   // saat latihan pendekar belum menerima Busur Parabola
  G.tangan = !senjata; G.animDiam = senjata ? 'diam' : 'p_santai'; siagaHero(); if (!senjata) main(G.hero, 'p_santai'); latar = null;
}
function pasangBoneka(x) { G.musuh = 'boneka'; Object.assign(G.gob, { x, y: 0, tampil: true, alpha: 1, hadap: 1, paksa: null, dorong: 0 }); main(G.gob, 'g_siaga'); }

/* ---------- Gerak tanpa senjata ---------- */
async function loncat(x) {   // lompatan kecil kembali ke tempat latihan
  const h = G.hero, a = h.x, d = Math.abs(x - a); if (d < 0.05) return santai();
  h.hadap = x < a ? -1 : 1; pose('p_item', 0); await tunggu(110); pose('p_item', 2);
  await gerak(260 + d * 70, u => { h.x = lerp(a, x, u); h.y = (0.35 + d * 0.08) * Math.sin(Math.PI * u); });
  h.x = x; h.y = 0; debu(x, 0.7); pose('p_item', 0); await tunggu(110); santai();
}
function santai() { const h = G.hero; h.paksa = null; h.y = 0; h.hadap = 1; main(h, G.tangan ? 'p_santai' : 'diam'); }
/* Lompatan latihan: jalur digambar, pendekar mendarat di akar yang lain. Tidak ada damage. */
async function lompatLatihan(o, r, { lewat = null } = {}) {
  const h = G.hero, x0 = h.x, xa = Math.min(r, XMAKS - 0.4), d = xa - x0, f = x => nilai(o, x), benar = Math.abs(r - G.gob.x) < 0.01;
  G.jejak = { f, benar, pts: [[x0, 0]] }; pose('p_item', 0); await tunggu(200); pose('p_item', 2); debu(x0);
  let sudah = false;
  await gerak((0.7 + 0.09 * d) * 1000, u => {
    h.x = x0 + d * u; h.y = Math.max(0, f(h.x)); G.jejak.pts.push([h.x, h.y]);
    if (lewat && !sudah && h.x >= lewat[0]) { sudah = true; if (Math.abs(f(lewat[0]) - lewat[1]) < 0.05) { G.sasaran.kena = G.t; G.efek.push({ x: lewat[0], y: lewat[1], t: G.t, warna: '#ffe9a0' }); } }
  });
  h.x = xa; h.y = 0; debu(xa); pose('p_item', 0); if (benar) { main(G.gob, 'g_kena'); G.goyang = G.t + 80; }
  await tunggu(320); h.paksa = null; main(h, 'p_belajar');
}
async function aksiLatihan(o, benar) {   // dipakai selesaikan() di latihan 2
  const s = S(), A = akibat(o, s);
  if (A.jenis === 'diam') { G.jejak = { f: x => nilai(o, x), benar: false, pts: [], bayang: [XMIN, XMAKS] }; pose('p_item', 0); await tunggu(700); santai(); }
  else await lompatLatihan(o, A.r);
  await tunggu(benar ? 700 : 500); if (benar) return;
  G.jejakBaru = G.jejak; G.jejak = null; await loncat(s.p);
}

/* ---------- Empat latihan ---------- */
const judulLatihan = n => `Latihan ${n} dari 4`;
/* Ketuk angka di lantai atau tombol angka. */
async function tanyaLantai(judul, teks, jawab, sesudah) {
  let pesan = teks, potret = 'menjelaskan', salah = 0;
  for (;;) {
    const j = await pilihan(judul, '', Array.from({ length: 9 }, (_, i) => String(i)), 'jawab angka', pesan, potret, jawab);
    if (j === jawab) { ucap(sesudah, 'bangga', 'benar'); G.efek.push({ x: jawab, y: 0, t: G.t, warna: '#ffe9a0' }); await tunggu(1300); return salah; }
    salah++; potret = 'petunjuk'; pesan = `Bukan ${j}. Ikuti garis tegak dari kakinya ke lantai, lalu baca angkanya${salah > 1 ? (j < jawab ? ', lebih ke kanan' : ', lebih ke kiri') : ''}.`;
  }
}
async function latihan1() {
  const h = G.hero, a = rnd(1, 3), b = a + rnd(3, 5);
  h.x = XMIN - 0.6; pasangBoneka(b);
  await dialog(judulLatihan(1), 'Berlututlah di dekat batu itu, lalu bangunkan Origin Stone.', { potret: 'menjelaskan', tombol: 'Bangunkan!' });
  G.batu = 1; await loncat(-0.56); h.hadap = 1; pose('p_item', 0); await tunggu(350); G.batu = 2; G.gridR = 0; G.angkaBesar = true; panel(judulLatihan(1), nenekHtml('Titik (0, 0) ada tepat di batu ini, dan semua angka lantai dihitung darinya.', 'menjelaskan'));
  await sebarGrid(); G.batu = 3; await tunggu(1900); await loncat(a); G.labelKaki = true;
  await tanyaLantai(judulLatihan(1), 'Pendekar berdiri di angka berapa?', a, `Betul, kakimu di x = ${a}, jadi titiknya (${a}, 0).`);
  await tanyaLantai(judulLatihan(1), 'Sekarang, boneka jerami berdiri di angka berapa?', b, `Betul, kaki boneka di (${b}, 0).`);
  G.labelKaki = false;
}
async function latihan2() {
  const h = G.hero, a = -1/2, contoh = { a, p: 1, q: 5 };
  Object.assign(G, { tahap: 'latihan', bantu: { ekstra: 0, salah: 0, benar: 0 } });
  await loncat(contoh.p); pasangBoneka(contoh.q);
  await dialog(judulLatihan(2), `Kakimu di 1 dan boneka di 5, jadi lompatannya ${rumus(contoh)}.`, { potret: 'menjelaskan', tombol: 'Coba lompat' });
  await lompatLatihan(contoh, contoh.q); G.labelLantai = [1, 5];
  await dialog(judulLatihan(2), 'Lompatan menyentuh lantai di 1 dan 5. Kedua angka itu disebut akar.', { potret: 'bangga' });
  G.labelLantai = null; G.jejak = null; await loncat(2); pasangBoneka(5);
  for (let L = [5, -5, 3, 7], salah = '';;) {   // melengkapi satu akar
    const opsi = acak(L), j = await pilihan(judulLatihan(2), `<p class="soal kecil">y = ${angka(a)}(x − 2)(x − <span class="kosongAkar">?</span>)</p>`, opsi.map(neg), 'jawab', salah || 'Akar pertama sudah ada. Isi *akar kedua* supaya kamu mendarat di kaki boneka.', salah ? 'petunjuk' : 'menjelaskan', opsi.indexOf(5)), q = opsi[j];
    if (q > 2) { await lompatLatihan({ a, p: 2, q }, q); await tunggu(500); }
    if (q === 5) { ucap('Tepat! (x − 5) karena boneka berdiri di 5.', 'bangga', 'benar'); await tunggu(1300); break; }
    G.jejakLama = G.jejak; G.jejak = null; await loncat(2); L = L.filter(v => v !== q);
    salah = q < 0 ? '(x − (−5)) sama dengan (x + 5), akarnya di −5, di kiri batu.' : `Kamu mendarat di ${q}, padahal boneka di 5.`;
  }
  G.jejak = G.jejakLama = null;
  for (let n = 0, beruntun = 0; n < 4 && beruntun < COMBAT.nenek.mahir; n++) {   // mahir = dua benar berturut tanpa bantuan
    const s = soalBaru('latihan', 0, null, 2); G.giliran = n; await loncat(s.p); pasangBoneka(s.q); G.ditanya = false;
    await selesaikan(s, aksiLatihan); beruntun = G.salah.length || G.ditanya ? 0 : beruntun + 1;
    ucap(beruntun >= 2 ? 'Dua kali tepat tanpa bantuan, kamu sudah mahir!' : 'Tepat di kaki boneka!', 'bangga', 'benar'); await tunggu(1200); G.jejak = G.jejakLama = null;
  }
  G.soal = null; G.mode = 'cerita';
}
async function latihan3() {
  const L = [-1/4, -1/2, -3/4, -1, -5/4, -3/2], p = 1, q = 5, x = 3, sasaran = acak([-3/4, -1]);   // a = −1/2 disimpan untuk hitungA()
 
  G.tahap = null; await loncat(p); pasangBoneka(q); let i = 0, teks = 'Kedua akar tetap 1 dan 5. Ubah *nilai a* supaya lompatanmu mengenai sasaran gantung.', potret = 'menjelaskan';
  for (const [n, target] of sasaran.entries()) {
    G.sasaran = { x, y: nilai({ a: target, p, q }, x) }; if (n) i = L.indexOf(target) > 2 ? 0 : 5;
    for (;;) {
      await new Promise(r => {
        const isiA = () => { $('rumusA').innerHTML = mat(rumus({ a: L[i], p, q })); $('kurang').disabled = i === L.length - 1; $('tambah').disabled = i === 0; };
        G.mode = 'pilihan';
        panel(`${judulLatihan(3)} · sasaran ${n + 1}`, `<p class="soal kecil" id="rumusA"></p><div class="geserA"><button type="button" id="tambah">nilai a dekat 0</button><button type="button" id="kurang">nilai a jauh dari 0</button>${Kunci.teks(`a = ${angka(target)}`)}</div><div class="aksi"><button class="play" id="lompat" type="button">Lompat!</button></div>` + nenekHtml(teks, potret));
        isiA(); $('tambah').onclick = () => { i--; isiA(); }; $('kurang').onclick = () => { i++; isiA(); };
        $('lompat').onclick = () => { isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); r(); };
      });
      await lompatLatihan({ a: L[i], p, q }, q, { lewat: [x, G.sasaran.y] });
      const y = nilai({ a: L[i], p, q }, x), beda = y - G.sasaran.y; await tunggu(400);
      if (Math.abs(beda) < 0.05) { ucap(`Kena! a = ${angka(L[i])} setinggi ${angka(y)}.`, 'bangga', 'benar'); await tunggu(1500); G.jejak = G.jejakLama = null; await loncat(p); break; }
      teks = `Dengan a = ${angka(L[i])} puncakmu ${angka(y)}, sasarannya ${angka(G.sasaran.y)}. ${beda > 0 ? 'Terlalu tinggi.' : 'Terlalu rendah.'}`; potret = 'petunjuk';
      G.jejakLama = G.jejak; G.jejak = null; await loncat(p);
    }
    teks = 'Sasarannya pindah. Kamu perlu lebih tinggi atau lebih rendah?'; potret = 'petunjuk';
  }
  G.sasaran = null; G.jejakLama = null;
  await dialog(judulLatihan(3), 'Makin jauh nilai a dari 0, makin tinggi dan sempit lompatanmu. Akarnya tidak berubah.', { potret: 'bangga' });
  await hitungA();
}
/* Soal terpandu sebelum Goblin Petarung: a dihitung dari satu titik, langkah demi langkah, tanpa damage dan tanpa waktu.
   Tiap langkah: persamaan yang sudah jadi, pertanyaan, lalu pilihan [teks, penjelasan bila salah] (yang benar tanpa penjelasan). */
const LANGKAH_A = [
  { soal: 'y = a(x − 1)(x − 5)', tanya: 'Sasarannya di (3, 2). Masukkan x = 3 dan y = 2 ke persamaan.', benar: 'Betul, x diganti 3 dan y diganti 2.', opsi: [
    ['2 = a(3 − 1)(3 − 5)'], ['3 = a(2 − 1)(2 − 5)', 'Itu tertukar. Di titik (3, 2), angka pertama x dan angka kedua y.'], ['0 = a(3 − 1)(3 − 5)', 'y = 0 hanya di lantai, padahal sasarannya setinggi 2.']] },
  { soal: '2 = a(3 − 1)(3 − 5)', tanya: 'Hitung isi tiap kurung, lalu kalikan.', benar: 'Betul, 2 · (−2) = −4.', opsi: [
    ['2 = −4a'], ['2 = 4a', '3 − 5 = −2, jadi hasil kalinya negatif.'], ['2 = 0a', 'Kedua kurung dikalikan, bukan dijumlahkan.']] },
  { soal: '2 = −4a', tanya: 'Berapa *nilai a*? Bagi kedua ruas dengan −4.', benar: `Betul, a = ${angka(-1/2)}. Sekarang buktikan!`, opsi: [
    [angka(-1/2)], [angka(-2), 'Coba periksa: −4 · (−2) = 8, bukan 2.'], [angka(1/2), `Coba periksa: −4 · ${angka(1/2)} = −2, bukan 2.`]] },
];
async function hitungA() {
  const o = { a: -1/2, p: 1, q: 5 }, x = 3, y = nilai(o, x), judul = 'Latihan 3 · menghitung nilai a';
  G.sasaran = { x, y }; G.labelTitik = [x, y]; G.labelLantai = [o.p, o.q]; await loncat(o.p);
  await dialog(judul, 'Tidak perlu menebak *nilai a*. Satu titik yang kamu lewati sudah cukup untuk menghitungnya.', { potret: 'menjelaskan', tombol: 'Tunjukkan' });
  for (const [n, k] of LANGKAH_A.entries()) {
    let L = acak(k.opsi), teks = k.tanya, potret = 'menjelaskan';
    for (;;) {
      const j = await pilihan(`${judul} ${n + 1}/${LANGKAH_A.length}`, `<p class="soal kecil">${k.soal}</p>`, L.map(c => c[0]), 'jawab langkah', teks, potret, L.findIndex(c => !c[1])), alasan = L[j][1];
      if (!alasan) { ucap(k.benar, 'bangga', 'benar'); await tunggu(1400); break; }
      teks = alasan; potret = 'petunjuk'; L = L.filter((_, i) => i !== j);
    }
  }
  await lompatLatihan(o, o.q, { lewat: [x, y] });
  await dialog(judul, `Kena! Akar dan satu titik memberimu ${rumus(o)}.`, { potret: 'bangga' });
  G.sasaran = G.labelTitik = G.labelLantai = G.jejak = null;
}
async function latihan4() {
  G.rakX = 3.4; G.rak = 1; const h = G.hero; pasangBoneka(5.2);
  await dialog(judulLatihan(4), 'Sekarang ambil katanamu di rak. Setiap tebasan butuh satu hitungan.', { potret: 'ayo', tombol: 'Ambil katana' });
  await loncat(G.rakX); pose('p_item', 1); await tunggu(400); G.rak = 0; G.tangan = false; G.animDiam = 'diam'; siagaHero(); G.efek.push({ x: h.x + 0.4, y: 0.8, t: G.t, warna: '#ffe9a0' }); await tunggu(500);
  await jalan(G.gob.x - 1.15);
  const soal = buatSoalQte();
  for (let i = 0; i < 3; i++) {
    const { benar } = await tanyaHitung(soal[i], { judul: `${judulLatihan(4)} · tebasan ${i + 1}/3`, detik: Infinity, ket: 'Tidak ada batas waktu di latihan.' });
    if (benar) { $('umpan').textContent = 'Kena!'; main(h, SERANGAN_PENDEKAR[i]); await tunggu(TEBAS_KENA); main(G.gob, 'g_kena'); G.goyang = G.t + 90; G.efek.push({ x: G.gob.x - 0.15, y: 0.8, t: G.t, warna: '#ffe9a0' }); }
    await tunggu(benar ? 900 : 2600); main(h, 'diam');
  }
  G.mode = 'cerita';
}
async function mainLatihan() {
  siapkanHalaman(false); hud({ sembunyi: true }); G.gob.tampil = false; G.hero.x = XMIN - 0.6;
  G.tombolLewati = 'latihan'; segarLewati();
  await dialog('Halaman Nenek Parabela', 'Sebelum berangkat, berlatihlah sebentar dengan boneka jerami di halamanku.', { potret: 'tenang', tombol: 'Mulai latihan' });
  await latihan1(); await latihan2(); G.angkaBesar = false; await latihan3(); await latihan4();
  G.tombolLewati = null; segarLewati();
}

/* ---------- Goblin Archer ---------- */
const TINGGI_PANAH = 35 / 52;
function lepasPanah() {
  const go = G.gob, arah = go.hadap < 0 ? 1 : -1; main(go, 'g_telegraf'); const p = { x: go.x + arah * 0.8, y: TINGGI_PANAH, v: arah * 8 };
  G.panah.push(p); return p;
}
async function aksiArcher(o, benar) {
  const s = S(), h = G.hero, go = G.gob, A = akibat(o, s), vx = lajuLompat(s), kena = async p => { while (p.x - h.x > 0.35 * Math.sign(p.x - h.x || 1) && Math.abs(p.x - h.x) > 0.35) await tunggu(16); p.hilang = true; await jatuhSalah(COMBAT.archer.panah); };
  if (A.jenis === 'diam') { G.jejak = { f: x => nilai(o, x), benar: false, pts: [], bayang: [s.p, XMAKS - 0.4] }; pose('lompat_tebas', 1); await tunggu(250); return kena(lepasPanah()); }
  (async () => { await tunggu(PRA + 140); lepasPanah(); await tunggu(400); if (go.anim === 'g_telegraf') main(go, 'g_siaga'); })();   // panah lewat di bawah pendekar
  await terbang(o, Math.min(A.r, XMAKS - 0.4), vx, { benar });
  if (benar) { main(go, 'g_kena'); go.putih = G.t + 100; G.goyang = G.t + 120; G.efek.push({ x: go.x, y: 0.7, t: G.t, warna: '#ffe9a0' }); await musuhGeser(Math.min(go.x + 1.2, XMAKS - 0.5)); h.paksa = null; main(h, 'diam'); G.jejak = null; return; }
  await tunggu(350); siagaHero(); go.hadap = h.x > go.x ? -1 : 1; h.hadap = h.x > go.x ? -1 : 1; main(go, 'g_charge'); await tunggu(420);
  if (Math.abs(h.x - go.x) < 1.2) { main(go, 'g_telegraf'); await tunggu(60); await jatuhSalah(COMBAT.archer.panah); } else await kena(lepasPanah());
  go.hadap = 1;
}
async function musuhGeser(x) { const go = G.gob, a = go.x; await gerak(320, u => { go.x = lerp(a, x, keluar(u)); go.y = 0.3 * Math.sin(Math.PI * u); }); go.y = 0; await tunggu(250); }
async function lawanArcher({ lanjut = false } = {}) {
  const C = COMBAT.archer, h = G.hero, go = G.gob, x = h.x;
  siapkanHalaman(true); Object.assign(G, { musuh: 'archer', tahap: 'archer', giliran: 0, hpMaks: C.lompatan, hpG: C.lompatan, hpP: COMBAT.pendekar.nyawa }); hud({ tanpaKombo: true }); perbaruiHp();
  G.gob.tampil = false; G.soal = soalBaru('archer', 0);
  panel('Goblin Archer', nenekHtml('Ada yang mengintai dari balik pagar!', 'khawatir'));
  if (lanjut) { h.x = x; G.batu = 3; G.gridA = 1; await jalan(G.soal.p); } else await bukaArena(G.soal.p);
  const gx = S().gx, xa = Math.min(gx + 1.6, XMAKS - 0.4); Object.assign(go, { x: xa, y: 0.4, tampil: true, alpha: 1, hadap: 1, paksa: null }); main(go, 'g_hindar');
  await gerak(620, u => { go.x = lerp(xa, gx, u); go.y = 0.4 * (1 - u) + 1.3 * Math.sin(Math.PI * u); }); go.y = 0; debu(gx); await tunggu(200); main(go, 'g_siaga'); G.rune = { t: G.t, x: gx, y: 0 };
  if (!await percakapan('archer', 'sebelum')) await dialog('Goblin Archer', 'Lompati panahnya dan mendaratlah di kakinya, sama seperti melawan boneka.', { potret: 'ayo', tombol: 'Hadapi!' });
  for (let i = 0; i < C.lompatan; i++) {
    G.giliran = i; main(go, 'g_charge'); await selesaikan(G.soal, aksiArcher);
    ucap('Mendarat tepat di kakinya!', 'bangga', 'benar'); await tunggu(500);
    const { benar } = await tanyaHitung(buatSoalQte()[0], { judul: 'Tebas!', detik: COMBAT.waktu.archer }); if (benar) $('umpan').textContent = 'Kena!';
    const xd = go.x - 1.15; if (xd - h.x > 0.3) await dashTebas(xd); else { main(h, SERANGAN_PENDEKAR[i % 4]); await tunggu(TEBAS_KENA); }
    const akhir = i === C.lompatan - 1; G.hpG = C.lompatan - 1 - i; perbaruiHp();
    main(go, akhir ? 'g_tumbang' : benar ? 'g_kena' : 'g_hindar'); if (benar) { go.putih = G.t + 90; G.efek.push({ x: go.x, y: 0.7, t: G.t, warna: '#ffe9a0' }); }
    await tunggu(benar ? 900 : 1700); main(h, 'diam'); if (akhir) break;
    const s2 = soalBaru('archer', i + 1, h.x); G.mode = 'cerita'; panel('Goblin Archer', '<p class="umpan" id="umpan">Panahnya menghantam tanah dan mendorongmu mundur.</p>');
    main(go, 'g_charge'); await tunggu(420); main(go, 'g_telegraf'); await kejut(go.x - 0.6, s2.p); G.soal = s2; await musuhKe(s2.gx); main(go, 'g_siaga');
  }
  await tunggu(900); G.mode = 'cerita'; G.soal = null;
}
/* Ketuk lantai = memilih angka itu (latihan 1). */
cv.addEventListener('pointerdown', e => {
  if (G.mode !== 'pilihan' || !isi.querySelector('.angka') || !G.jawabPilihan) return;
  const r = cv.getBoundingClientRect(), x = Math.round(((e.clientX - r.left) * DPR - ox) / sk); if (x >= 0 && x <= 8) G.jawabPilihan(x);
});
