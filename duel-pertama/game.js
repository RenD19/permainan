/* =====================================================================
   DUEL PERTAMA · Level 1: mesin (sprite, keadaan, panel, gambar)
   ---------------------------------------------------------------------
   Berkas lain: angka-combat.js (semua angka), soal.js (persamaan dan
   petunjuk), pertarungan.js (lompatan, tebasan, balasan), bos.js (Goblin
   Shaman), ultimate.js (kombo + meteor), latihan.js (halaman Nenek,
   boneka jerami, Goblin Archer), crystal.js (crystal + tutorial kombo),
   alur.js (urutan cerita, alamat, kemajuan).
   Aturan gerak: soal mengikuti tempat pendekar berdiri. Pendekar hanya
   berpindah karena menyerang, menghindar, atau terhempas; berjalan hanya
   di luar pertarungan. Origin Stone (0, 0) tidak pindah selama bertarung.
   Sprite: sprite/*.png (strip mendatar), versi rinci (k: 0.5).
   Pendekar 192×120, telapak (80, 114), menghadap kanan.
   Goblin 112×88, telapak (67, 87), menghadap kiri.
   ===================================================================== */
'use strict';
const Q = new URLSearchParams(location.search);
const LAJU = Q.get('cepat') ? 3 : 1;   // ?cepat=1 untuk menguji

/* ---------- Sprite ---------- */
const STRIP = {
  diam:  { src: 'diam',  w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [260, 200, 260, 200], ulang: true },
  jalan: { src: 'jalan', w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: Array(8).fill(90), ulang: true },
  kena:  { src: 'kena',  w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [60, 60, 60, 90, 110, 110, 160] },
  // Terjang Lari (lompatan natural yang disetujui): 0–2 ancang-ancang, 3–8 di udara, 9–13 mendarat
  lompat: { src: 'lompat', w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [140, 70, 80, 70, 150, 120, 50, 60, 50, 110, 240, 130, 120, 220] },
  // Lompat + tebasan jatuh (ChatGPT, 2026-12-19): 0 diam, 1 jongkok, 2 tolak, 3 naik, 4 ancang di puncak, 5 tebasan, 6 mendarat tebas, 7 pulih.
  // Angkatan badan di dalam frame dibuang (dasar sosok di baris 114): tinggi di udara diatur lintasan fungsi siswa.
  lompat_tebas: { src: 'lompat-tebas', w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [100, 190, 80, 120, 200, 160, 360, 200] },
  tebas_naik:      { src: 'tebas_naik',      w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [160, 90, 150, 40, 60, 80, 110, 110, 200] },
  sapu_dari_kiri:  { src: 'sapu_dari_kiri',  w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [160, 90, 150, 40, 60, 80, 110, 110, 200] },
  sapu_dari_kanan: { src: 'sapu_dari_kanan', w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [160, 90, 150, 40, 60, 80, 110, 110, 200] },
  tebas_diagonal:  { src: 'tebas_diagonal',  w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [160, 90, 150, 40, 60, 80, 110, 110, 200] },
  // Goblin versi rinci (2× native, dari lembar asli j): frame 112×88, telapak (67, 87), digambar setengah ukuran piksel pendekar.
  g_siaga:   { src: 'goblin-siaga',   w: 112, h: 88, ax: 67, ay: 87, k: 0.5, d: Array(4).fill(180), ulang: true },
  g_telegraf:{ src: 'goblin-telegraf',w: 112, h: 88, ax: 67, ay: 87, k: 0.5, d: [150, 120, 80, 70, 70, 70, 70, 70, 60, 70, 60, 90, 110, 160, 300] },
  g_hindar:  { src: 'goblin-hindar',  w: 112, h: 88, ax: 67, ay: 87, k: 0.5, d: [200, 80, 70, 70, 70, 90, 90, 250, 110, 110, 110, 110] },
  g_kena:    { src: 'goblin-kena',    w: 112, h: 88, ax: 67, ay: 87, k: 0.5, d: [250, 60, 60, 60, 90, 110, 110, 140, 250] },
  g_tumbang: { src: 'goblin-tumbang', w: 112, h: 88, ax: 67, ay: 87, k: 0.5, d: [250, 60, 90, 80, 90, 60, 70, 80, 300, 80, 80, 80, 80, 80, 80, 80, 80, 500] },
  g_charge:  { src: 'goblin-charge', w: 144, h: 88, ax: 99, ay: 87, k: 0.5, d: [160, 160, 180, 180], ulang: true },   // menahan Charge Sweep selama siswa memilih
  g_bacok:   { src: 'goblin-bacok',  w: 144, h: 88, ax: 99, ay: 87, k: 0.5, d: [120, 200, 120, 400] },
  terhempas: { src: 'terhempas', w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [90, 90, 90, 90, 150, 130] },
  mundur:    { src: 'dash-mundur', w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [80, 60, 200, 170] },
  bangun:    { src: 'bangunkan-batu', w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [220, 240, 260, 700, 260, 220] },
  gkejut:    { src: 'shockwave', w: 96, h: 85, ax: 48, ay: 70, k: 0.5, d: Array(12).fill(70) },          // 0–1 lahir, 4–7 merambat, 8–9 pudar, 10–11 percikan pedang
};
const TELEGRAF_LEPAS = 830;   // ms: frame tebasan goblin (indeks 10) → gelombang lepas
const TEBAS_KENA = 400;       // ms: frame 4 serangan pendekar = saat bilah mengenai
const SERANGAN_PENDEKAR = ['tebas_naik', 'sapu_dari_kiri', 'sapu_dari_kanan', 'tebas_diagonal'];
function muatStrip() {   // dipanggil lagi oleh berkas yang menambah strip
  for (const k in STRIP) { const s = STRIP[k]; if (s.img) continue; s.img = new Image(); s.img.src = 'sprite/' + s.src + '.png'; s.total = s.d.reduce((a, b) => a + b, 0); }
}
muatStrip();
function frameDari(s, ms) {
  let t = s.ulang ? ms % s.total : Math.min(ms, s.total - 1);
  for (let i = 0; i < s.d.length; i++) { if (t < s.d[i]) return i; t -= s.d[i]; }
  return s.d.length - 1;
}

/* ---------- QTE hitung cepat Level 1 (salinan aturan Serangan Goblin) ---------- */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sgn = () => Math.random() < 0.5 ? -1 : 1;
const neg = v => v < 0 ? '−' + Math.abs(v) : String(v);
const par = v => v < 0 ? `(−${Math.abs(v)})` : String(v);
const R1 = COMBAT.hitungCepat;
function pairNeg(lo, hi) { let x, y; do { x = sgn() * rnd(lo, hi); y = sgn() * rnd(lo, hi); } while (x > 0 && y > 0); return [x, y]; }
function soalQte(op) {
  let x, y, ans;
  if (op === '+' || op === '−') { do { [x, y] = pairNeg(...R1.tambah); ans = op === '+' ? x + y : x - y; } while (ans === 0 || Math.abs(x) === Math.abs(y)); }
  else if (op === '×') { [x, y] = pairNeg(...R1.kali); ans = x * y; }
  else { let q; [q, y] = pairNeg(...R1.kali); x = q * y; ans = q; }
  const ax = Math.abs(x), ay = Math.abs(y);
  let cand;
  if (op === '+' || op === '−') { const w = op === '+' ? x - y : x + y; cand = [-ans, w, -w, ax + ay, -(ax + ay), ax - ay, ans + 2, ans - 2]; }
  else if (op === '×') cand = [-ans, ans + (ans < 0 ? -ay : ay), x + y, ans + 1];
  else cand = [-ans, ans + 1, ans - 1, y];
  const opts = [ans];
  for (const c of cand) if (c !== 0 && !opts.includes(c) && opts.length < 4) opts.push(c);
  for (let d = 2; opts.length < 4; d++) if (!opts.includes(ans + d)) opts.push(ans + d);
  opts.sort(() => Math.random() - 0.5);
  let why;
  if (op === '×' || op === ':') { const same = (x < 0) === (y < 0); why = `${op === '×' ? 'Perkalian' : 'Pembagian'} dua bilangan bertanda ${same ? 'sama hasilnya positif' : 'berbeda hasilnya negatif'}: ${neg(x)} ${op} ${par(y)} = ${neg(ans)}.`; }
  else if (op === '+' && y < 0) why = `Menambah bilangan negatif sama dengan mengurangi: ${neg(x)} + ${par(y)} = ${neg(x)} − ${ay} = ${neg(ans)}.`;
  else if (op === '−' && y < 0) why = `Mengurangi bilangan negatif sama dengan menambah: ${neg(x)} − ${par(y)} = ${neg(x)} + ${ay} = ${neg(ans)}.`;
  else why = `${neg(x)} ${op} ${y} = ${neg(ans)}.`;
  return { teks: `${neg(x)} ${op} ${op === '+' && y > 0 ? y : par(y)} = ?`, ans, opts, why };
}
const buatSoalQte = () => ['+', '−', '×', ':'].sort(() => Math.random() - 0.5).map(soalQte);

/* ---------- Keadaan ---------- */
const TINGKAT = COMBAT.tingkat[Q.get('tingkat')] || COMBAT.tingkat.normal;
const G = {
  t: 0, nyata: 0, lambat: 1, bt: null, sisi: 1, turun: 0, bentuk: null, golok: null, yUdara: null, kamera: null, sisa: 0, retak: 0, hpP: COMBAT.pendekar.nyawa, hpG: 0, hpMaks: 1, musuh: 'goblin', tahap: null, giliran: 0, soal: null, fase: '', tempat: 'hutan',
  salah: [], pilih: -1, mode: 'cerita', ketik: Q.get('soal') === 'ketik', kotak: { a: '', p: '', q: '' }, aktif: 'a',
  bantu: { ekstra: 0, salah: 0, benar: 0 }, tanya: 0,
  hero: { x: 0, y: 0, anim: 'diam', t0: 0, hadap: 1, putih: 0 },
  gob: { x: 7, y: 0, anim: 'g_siaga', t0: 0, putih: 0, dorong: 0, tampil: true },
  gelombang: [], panah: [], fx: [], jejak: null, jejakLama: null, efek: [], angka: [], goyang: 0, tunggu: [], tungguNyata: [],
  kombo: 0, komboAktif: true, ult: null, impact: null, crystal: null, tenang: false,
  latarX: 0, batuX: 0, gridA: 0, gridR: 99, batu: 0, rune: null, celahT: 0, dahanT: null,
};
const S = () => G.soal;
const main = (e, anim) => { e.anim = anim; e.t0 = G.t; };
const tunggu = ms => new Promise(r => G.tunggu.push({ akhir: G.t + ms, r }));
const tungguNyata = ms => new Promise(r => G.tungguNyata.push({ akhir: G.nyata + ms, r }));   // tidak ikut melambat
/* Gerak halus: fn(u) dipanggil tiap langkah dengan u dari 0 sampai 1. */
async function gerak(ms, fn) { const m = G.t; for (;;) { const u = ms <= 0 ? 1 : Math.min(1, (G.t - m) / ms); fn(u); if (u >= 1) return; await tunggu(16); } }
const keluar = u => 1 - (1 - u) ** 2;

/* Animasi g_* dipetakan ke strip musuh yang sedang dilawan. */
const KUNCI = {};
const kunciMusuh = anim => KUNCI[G.musuh] ? KUNCI[G.musuh](anim) : anim;

/* ---------- UI panel ---------- */
const $ = id => document.getElementById(id);
const isi = $('isi');
/* Nyawa: pendekar dan musuh biasa di atas sprite (gambarBar), Goblin Shaman di tepi atas layar. */
function perbaruiHp() { const C = COMBAT.shaman; BarNyawa.boss(G.hud && G.hud.musuh && G.musuh === 'shaman' ? { nama: 'Goblin Shaman', nyawa: G.hpG, maks: C.nyawa, batas: [C.faseSihir, C.faseMurka] } : null); }
function hud(o = {}) {   // bagian HUD yang tampil: nyawa musuh dan kombo disembunyikan selama latihan
  G.hud = o.sembunyi ? null : { musuh: !o.tanpaMusuh, kombo: !o.tanpaKombo }; perbaruiHp();
}
/* Ucapan Nenek Parabela: paling banyak satu kalimat dan satu contoh. Potret: 0 tenang, 1 menjelaskan, 2 petunjuk, 3 bangga, 4 khawatir, 5 ayo. */
const NENEK = { tenang: 0, menjelaskan: 1, petunjuk: 2, bangga: 3, khawatir: 4, ayo: 5 };
const POSE_DUDUK = [0, 3, 2, 4, 5, 3];   // potret → pose Nenek yang duduk di halaman
const nenekHtml = (teks, potret = 'tenang', kelas = '') => (G.nenekPose = POSE_DUDUK[NENEK[potret]], `<div class="nenek"><i class="potret" id="potret" style="--p:${NENEK[potret]}" role="img" aria-label="Nenek Parabela"></i><p class="umpan ${kelas}" id="umpan">${teks}</p></div>`);
function ucap(teks, potret = 'tenang', kelas = '') { const u = $('umpan'); if (!u) return; u.innerHTML = teks; u.className = 'umpan ' + kelas; if ($('potret')) $('potret').style.setProperty('--p', NENEK[potret]); G.nenekPose = POSE_DUDUK[NENEK[potret]]; }
const panel = (judul, badan = '') => { isi.innerHTML = `<p class="judulS">${judul}</p>${badan}`; };
/* Dialog satu tombol; selesai saat tombol ditekan. Tombol kedua (opsional) mengembalikan false. */
function dialog(judul, teks, { potret = 'tenang', tombol = 'Lanjut', tombol2 = '' } = {}) {
  G.mode = 'cerita';
  panel(judul, nenekHtml(teks, potret) + `<div class="aksi"><button class="play" id="lanjut" type="button">${tombol}</button>${tombol2 ? `<button class="ganti" id="lanjut2" type="button">${tombol2}</button>` : ''}</div>`);
  return new Promise(r => { $('lanjut').onclick = () => r(true); if (tombol2) $('lanjut2').onclick = () => r(false); });
}
/* Pilihan bebas (angka lantai, akar, dan lain-lain): mengembalikan indeks yang ditekan. */
function pilihan(judul, badan, tombol, kelas = 'jawab', teks = '', potret = 'petunjuk') {
  G.mode = 'pilihan';
  panel(judul, badan + `<div class="${kelas}">${tombol.map((t, i) => `<button type="button" data-j="${i}">${t}</button>`).join('')}</div>` + nenekHtml(teks, potret));
  return new Promise(r => {
    G.jawabPilihan = i => { G.jawabPilihan = null; isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); r(i); };
    isi.querySelector('.' + kelas.split(' ')[0]).onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled && G.jawabPilihan) G.jawabPilihan(+b.dataset.j); };
  });
}

/* ---------- Panel pilih persamaan ---------- */
const NAMA_TAHAP = { latihan: 'Latihan 2 dari 4', kombo: 'ULTIMATE', archer: 'Goblin Archer', petarung: 'Goblin Petarung', melee: 'Shaman · fase melee', sihir: 'Shaman · fase sihir', murka: 'Shaman · fase murka' };
/* Tingkat bantuan 0–3: dasar tahap ini, lalu naik setelah 2 kali salah dan turun setelah 2 kali benar. */
function tingkatBantuan() {
  const dasar = { latihan: [1], archer: [1, 0, 0], petarung: [3, 0, 0], melee: [0], sihir: [1, 0], murka: [1, 0] }[G.tahap] || [0];
  const paling = G.tahap === 'murka' && G.giliran === 0 ? 1 : 0;   // bola a > 0 pertama selalu diberi petunjuk, sebaik apa pun jawaban sebelumnya
  return Math.max(paling, Math.min(3, (dasar[G.giliran] || 0) + G.bantu.ekstra));
}
function catatJawaban(benar) {
  const b = G.bantu, N = COMBAT.nenek;
  if (benar) { b.salah = 0; if (++b.benar % N.benarTurun === 0) b.ekstra = Math.max(-1, b.ekstra - 1); } else { b.benar = 0; if (++b.salah % N.salahNaik === 0) b.ekstra = Math.min(3, b.ekstra + 1); }
}
const AJAKAN = ['Kamu pasti bisa membacanya sendiri.', 'Tenang, hitung pelan-pelan.', 'Lihat angkanya di lantai dulu.'];
function tampilRencana(teks, kelas, potret) {
  const s = S(); G.mode = 'rencana'; G.tenang = false;
  const tb = tingkatBantuan();
  if (!teks) {
    G.tanya = tb;
    teks = tb > 0 ? petunjuk(s, tb) : G.tahap === 'murka' ? AJAKAN[1] : AJAKAN[G.giliran % AJAKAN.length]; potret = tb > 0 ? 'menjelaskan' : 'tenang';
  }
  const musuh = { latihan: 'boneka', kombo: 'boneka', archer: 'archer', petarung: 'goblin' }[G.tahap] || 'shaman';
  const ket = G.tahap === 'latihan' ? `Lompat dari kakimu ke kaki boneka. Nilai a = ${angka(s.a)}.` : s.polos ? 'Pilih persamaan yang melewati titiknya. Meteormu mengikuti lengkung itu.'
    : s.jenis === 'akar' ? `Panah datang! Lompat dari kakimu dan mendaratlah di kaki archer. Nilai a = ${angka(s.a)}.`
    : s.api ? 'Shaman tergeletak! Lewati celah di antara api arwah dan dahan, lalu mendarat di kakinya.'
    : s.selam ? 'Bola menukik menembus tanah, lalu muncul di kakimu. Pilih persamaan lintasannya, lalu tangkis.'
    : s.jenis === 'a' ? `Lewati celah di antara gelombang dan dahan, lalu mendarat di kaki ${musuh}.`
    : 'Bola arwah meluncur di lintasan ungu. Pilih persamaan lintasannya, lalu tangkis.';
  const titikDitulis = s.jenis === 'a' ? `kakimu <b>${titikTeks([s.p, 0])}</b> · ${s.polos ? 'titik' : 'celah'} <b>${titikTeks(s.titik)}</b> · ${musuh} <b>${titikTeks([s.q, 0])}</b>`
    : s.jenis === 'baca' ? `${s.selam ? 'tangan shaman' : 'puncak'} <b>${titikTeks(s.titik)}</b> · kedua akar baca di lantai` : G.giliran === 0 && G.tahap === 'archer' ? `kakimu <b>${titikTeks([s.p, 0])}</b> · archer <b>${titikTeks([s.q, 0])}</b>` : 'kedua akar baca di lantai';
  const kepala = `<p class="judulS">${NAMA_TAHAP[G.tahap]}${s.polos ? '' : ` · ${G.tahap === 'latihan' ? 'lompatan' : 'giliran'} ${G.giliran + 1}`}</p><p class="ket">${ket}</p><p class="titik">${titikDitulis}</p>`;
  const tombol = s.polos ? 'ULTIMATE!' : s.magic ? 'Tangkis!' : 'Lompat!';
  const aksi = mati => `<div class="aksi"><button class="play" id="lompat" type="button" ${mati ? 'disabled' : ''}>${tombol}</button><button class="ganti" id="tanya" type="button">Tanya Nenek</button><button class="ganti" id="ganti" type="button" aria-label="${G.ketik ? 'Pilihan ganda' : 'Ketik sendiri'}" title="${G.ketik ? 'Pilihan ganda' : 'Ketik sendiri'}">${G.ketik ? '☰' : '✎'}</button></div>`;
  if (G.ketik) {
    isi.innerHTML = kepala + `<div class="cetak" role="group" aria-label="Isi a, p, q">y = ${kotakHtml('a')}(x − ${kotakHtml('p')})(x − ${kotakHtml('q')})</div>
    <p class="pratinjau" id="pratinjau"></p>
    <div class="papan" id="papan">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '−', ',', '/', '⌫', '▶'].map(t =>
      `<button type="button" data-k="${t}" aria-label="${{ '/': 'pecahan', '⌫': 'hapus', '▶': 'kotak berikutnya', '−': 'minus', ',': 'koma' }[t] || t}">${t === '/' ? '<span class="ikon-pc"><i></i><i></i></span>' : t}</button>`).join('')}</div>${aksi(true)}${nenekHtml(teks, potret, kelas)}`;
    isi.querySelector('.cetak').onclick = e => { const b = e.target.closest('[data-kotak]'); if (b) { G.aktif = b.dataset.kotak; segarKetik(); } };
    $('papan').onclick = e => { const b = e.target.closest('button'); if (b) tekanTombol(b.dataset.k); };
    segarKetik();
  } else {
    isi.innerHTML = kepala + `<div class="opsi" role="radiogroup">${s.opsi.map((o, i) => `<button type="button" role="radio" data-i="${i}" aria-checked="${i === G.pilih}" class="${G.salah.includes(i) ? 'salah' : ''}"${G.salah.includes(i) ? ' disabled' : ''}><span class="h">${'ABCD'[i]}</span>${rumus(o)}</button>`).join('')}</div>${aksi(G.pilih < 0)}${nenekHtml(teks, potret, kelas)}`;
    isi.querySelector('.opsi').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) pilih(+b.dataset.i); };
  }
  $('ganti').onclick = () => { G.ketik = !G.ketik; tampilRencana(); };
  $('tanya').onclick = () => { G.ditanya = true; G.tanya = Math.min(3, G.tanya + 1); ucap(petunjuk(S(), G.tanya), 'petunjuk'); };
  $('lompat').onclick = () => { if (jawabanSiswa()) lompat(); };
}
const jawabanSiswa = () => G.ketik ? opsiKetik() : S().opsi[G.pilih];

/* ---------- Mode ketik: kotak a, p, q + papan tombol (angka, minus, koma, pecahan) ---------- */
const kotakHtml = n => `<button type="button" class="kotak" data-kotak="${n}" aria-label="kotak ${n}"></button>`;
function isiKotakHtml(t) {   // teks kotak ("−1/4", "2,5") ke HTML; pecahan bertingkat
  if (!t) return '';
  const neg = t[0] === '−', badan = neg ? t.slice(1) : t, [atas, bawah] = badan.split('/');
  if (bawah === undefined) return (neg ? '−' : '') + atas;
  return (neg ? '−' : '') + `<span class="pc"><span>${atas || '&nbsp;'}</span><span>${bawah || '&nbsp;'}</span></span>`;
}
function bacaKotak(t) {   // teks kotak → bilangan, atau null bila belum lengkap/tidak sah
  if (!t) return null;
  const neg = t[0] === '−', badan = neg ? t.slice(1) : t, bag = badan.split('/');
  const num = x => /^\d+(,\d+)?$/.test(x) ? parseFloat(x.replace(',', '.')) : null;
  const a = num(bag[0]); if (a === null) return null;
  let v = a; if (bag.length === 2) { const b = num(bag[1]); if (!b) return null; v = a / b; }
  return neg ? -v : v;
}
function tekanTombol(k) {
  if (G.mode !== 'rencana' || !G.ketik) return;
  const n = G.aktif; let t = G.kotak[n];
  const bagAkhir = t.split('/').pop().replace('−', '');
  if (k === '⌫') t = t.slice(0, -1);
  else if (k === '▶') { G.aktif = { a: 'p', p: 'q', q: 'a' }[n]; segarKetik(); return; }
  else if (k === '−') t = t[0] === '−' ? t.slice(1) : '−' + t;
  else if (k === '/') { if (!t.includes('/') && /\d$/.test(t)) t += '/'; }
  else if (k === ',') { if (/\d$/.test(t) && !bagAkhir.includes(',')) t += ','; }
  else if (/\d/.test(k) && bagAkhir.replace(',', '').length < 4) t += k;
  G.kotak[n] = t; segarKetik();
}
function opsiKetik() {
  const a = bacaKotak(G.kotak.a), p = bacaKotak(G.kotak.p), q = bacaKotak(G.kotak.q);
  if (a === null || p === null || q === null || Math.abs(a) < 1e-9) return null;
  const o = { a, p, q }; o.benar = akibat(o, S()).jenis === 'benar'; return o;
}
function segarKetik() {
  for (const b of isi.querySelectorAll('.kotak')) {
    const n = b.dataset.kotak; b.innerHTML = isiKotakHtml(G.kotak[n]) || `<i>${n}</i>`;
    b.classList.toggle('aktif', n === G.aktif); b.classList.toggle('kosong', !G.kotak[n]);
  }
  const o = opsiKetik(); $('lompat').disabled = !o;
  $('pratinjau').innerHTML = o ? `Lintasanmu: ${rumus(o)}` : '&nbsp;';
}
function pilih(i) {
  if (G.mode !== 'rencana' || G.salah.includes(i)) return;
  G.pilih = i;
  for (const b of isi.querySelectorAll('.opsi button')) b.setAttribute('aria-checked', String(+b.dataset.i === i));
  $('lompat').disabled = false;
}
document.addEventListener('keydown', e => {
  if (G.mode === 'rencana' && G.ketik) {
    const peta = { '-': '−', '.': ',', ',': ',', '/': '/', Backspace: '⌫', Tab: '▶' };
    if (/^\d$/.test(e.key) || peta[e.key]) { e.preventDefault(); tekanTombol(/^\d$/.test(e.key) ? e.key : peta[e.key]); }
    else if (e.key === 'Enter' && opsiKetik()) lompat();
  } else if (G.mode === 'rencana') {
    const k = e.key.toUpperCase(), i = '1234'.includes(k) ? +k - 1 : 'ABCD'.indexOf(k);
    if (k.length === 1 && i >= 0 && i < S().opsi.length) pilih(i);
    else if (e.key === 'Enter' && G.pilih >= 0 && e.target.tagName !== 'BUTTON') lompat();
  } else if (G.mode === 'qte' && G.jawabQte) {
    const i = '1234'.indexOf(e.key); if (i >= 0) G.jawabQte(i);
  }
});

/* ---------- Gambar ---------- */
function rune() {   // lingkaran rune di kaki musuh setelah berpindah (1,6 d)
  const r = G.rune; if (!r) return;
  const s = (G.t - r.t) / 1600; if (s > 1) { G.rune = null; return; }
  const x = SX(r.x), y = SY(r.y), rx = sk * (0.55 + 0.15 * Math.min(1, s * 4)), ry = rx * 0.28;
  g.save(); g.globalAlpha = s < 0.15 ? s / 0.15 : 1 - Math.max(0, s - 0.6) / 0.4;
  g.strokeStyle = G.musuh === 'shaman' ? '#c98cff' : '#ffe14a'; g.lineWidth = Math.max(2, sk * 0.05);
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke();
  g.lineWidth = Math.max(1, sk * 0.025); g.beginPath(); g.ellipse(x, y, rx * 0.72, ry * 0.72, 0, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + G.t / 900; g.beginPath(); g.moveTo(x + Math.cos(a) * rx * 0.76, y + Math.sin(a) * ry * 0.76); g.lineTo(x + Math.cos(a) * rx * 0.96, y + Math.sin(a) * ry * 0.96); g.stroke(); }
  g.restore();
}
const cv = $('cv'), g = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, latar = null;
const XMIN = -1.3, XMAKS = 9.5, YMIN = -0.9, YMAKS = 6.1;
let sk = 40, ox = 0, oy = 0, px = 2;   // skala satuan → piksel, titik asal, ukuran piksel sprite
function ukur() {
  const r = cv.getBoundingClientRect(); DPR = Math.min(2, window.devicePixelRatio || 1);
  W = Math.max(1, Math.round(r.width * DPR)); H = Math.max(1, Math.round(r.height * DPR)); cv.width = W; cv.height = H;
  sk = Math.min(W / (XMAKS - XMIN), H / (YMAKS - YMIN));
  ox = (W - sk * (XMAKS - XMIN)) / 2 - XMIN * sk; oy = H - ((H - sk * (YMAKS - YMIN)) / 2) + YMIN * sk;
  oy -= Math.round(G.turun * sk);   // kamera turun: tanah naik, bagian bawah tanah terlihat (fase murka)
  // tinggi pendekar ≈ 1,3 satuan. Piksel rinci (goblin) = px/2, jadi px dibulatkan ke bilangan genap agar keduanya tetap tajam.
  const pr = sk * 1.3 / 68; px = pr >= 1 ? 2 * Math.round(pr) : 2 * pr;
  latar = null;
}
const SX = x => ox + x * sk, SY = y => oy - y * sk;
addEventListener('resize', ukur);
/* Latar hutan perbatasan (ChatGPT, dibedah jadi 4 lapisan, skala 1/2 dari gambar asli: 1 piksel seni ≈ 2,25 px).
   Permukaan tanah lapisan "tanah" ada di baris 17 → disejajarkan dengan y = 0. */
const LATAR = {};
for (const n of ['langit', 'pohon-jauh', 'pohon-dekat', 'tanah', 'bawah-tanah']) { LATAR[n] = new Image(); LATAR[n].src = 'sprite/latar-' + n + '.png'; LATAR[n].onload = () => { latar = null; }; }
const PERMUKAAN = 17;
/* Latar dipecah jadi lapisan yang sudah diskalakan (sekali per ukuran layar): dasar (langit + tanah gelap) dan
   tiga lapisan ubin selebar W + 1 ubin. Saat kamera bergeser, lapisan cukup ditempel dengan geser paralaks
   (pohon jauh 0,3, pohon dekat 0,6, tanah 1 = sama dengan grid). Peredupan 18 % dipanggang ke tiap lapisan (hasilnya sama). */
let lapis = null, latarC = null;
function buatLapis() {
  const y0 = Math.round(SY(0)), bs = Math.max(1, px) / 2.25, L = LATAR, gelap = 'rgba(16, 32, 36, 0.18)';
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const b = c.getContext('2d'); b.imageSmoothingEnabled = false; return [c, b]; };
  const [d, db] = kanvas(W, H);
  db.fillStyle = '#4a7cc0'; db.fillRect(0, 0, W, H);
  if (L.langit.naturalWidth) {   // langit menutup sampai garis tanah
    const s = Math.max(W / L.langit.naturalWidth, (y0 + 4) / L.langit.naturalHeight);
    db.drawImage(L.langit, 0, 0, L.langit.naturalWidth, L.langit.naturalHeight, 0, 0, Math.ceil(L.langit.naturalWidth * s), Math.ceil(L.langit.naturalHeight * s));
  }
  db.fillStyle = '#4a3a33'; db.fillRect(0, y0, W, H - y0);
  db.fillStyle = gelap; db.fillRect(0, 0, W, H);
  const ubin = (im, atas, paralaks) => {   // ulang mendatar; 2 kolom tepi dibuang (sisa halo kotak-kotak)
    if (!im.complete || !im.naturalWidth) return null;
    const sw = im.naturalWidth - 4, dw = Math.round(sw * bs), dh = Math.round(im.naturalHeight * bs);
    const [c, b] = kanvas(W + dw, dh);
    for (let x = 0; x < W + dw; x += dw) b.drawImage(im, 2, 0, sw, im.naturalHeight, x, 0, dw, dh);
    b.globalCompositeOperation = 'source-atop'; b.fillStyle = gelap; b.fillRect(0, 0, c.width, dh);
    return { c, dw, y: Math.round(atas), paralaks };
  };
  const lp = [
    ubin(L['pohon-jauh'], y0 - L['pohon-dekat'].naturalHeight * bs * 0.72 - L['pohon-jauh'].naturalHeight * bs * 0.55, 0.3),
    ubin(L['pohon-dekat'], y0 - (L['pohon-dekat'].naturalHeight - 4) * bs, 0.6),
    G.turun ? ubin(L['bawah-tanah'], y0 + (L.tanah.naturalHeight - PERMUKAAN) * bs - 1, 1) : null,
    ubin(L.tanah, y0 - PERMUKAAN * bs, 1),
  ].filter(Boolean);
  return { W, H, d, lp };
}
function tempelLatar(b, turun = 0) {   // turun: geser ke bawah selama kamera bergerak; langit diregangkan supaya tepi atas tetap tertutup
  const geserPx = G.latarX * sk;
  b.drawImage(lapis.d, 0, 0, W, H + turun);
  for (const l of lapis.lp) b.drawImage(l.c, -Math.round(((geserPx * l.paralaks) % l.dw + l.dw) % l.dw), l.y + turun);
}
function buatLatar() {   // komposit tetap (dipakai saat latar diam)
  lapis = G.tempat === 'halaman' && typeof buatLapisHalaman === 'function' ? buatLapisHalaman() : buatLapis();
  if (!latarC || latarC.width !== W || latarC.height !== H) { latarC = document.createElement('canvas'); latarC.width = W; latarC.height = H; }
  tempelLatar(latarC.getContext('2d'));
  return latarC;
}
/* Grid menyebar dari Origin Stone: garis dan angka tampil sejauh G.gridR satuan dari (0, 0). */
function grid() {
  if (G.gridA <= 0.02) return;
  const Rg = G.gridR;
  g.save(); g.globalAlpha = G.gridA;
  g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = Math.max(1, DPR);
  g.beginPath();
  const x0 = Math.max(XMIN, -Rg), x1 = Math.min(XMAKS, Rg), y1 = Math.min(YMAKS, Rg);
  for (let x = Math.ceil(x0); x <= x1; x++) { g.moveTo(SX(x), SY(0)); g.lineTo(SX(x), SY(y1)); }
  for (let y = G.turun ? -1 : 0; y <= y1; y++) { g.moveTo(SX(x0), SY(y)); g.lineTo(SX(x1), SY(y)); }
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.moveTo(SX(0), SY(0)); g.lineTo(SX(0), SY(y1)); g.stroke();
  // angka sumbu kecil dan redup, supaya label koordinat titik yang menonjol
  const besar = G.angkaBesar ? 1.5 : 1;   // latihan membaca lantai: angka diperbesar
  g.fillStyle = 'rgba(255,255,255,.88)'; g.font = `700 ${Math.round(Math.max(9 * DPR, sk * 0.21) * besar)}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top';
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2.5 * DPR; g.lineJoin = 'round';
  const tulis = (t, x, y) => { g.strokeText(t, x, y); g.fillText(t, x, y); };
  for (let x = Math.ceil(x0); x <= x1; x++) tulis(neg(x), SX(x), SY(0) + sk * 0.08);
  g.textAlign = 'right'; g.textBaseline = 'middle';
  if (G.turun) tulis('−1', SX(0) - sk * 0.3, SY(-1));
  for (let y = 1; y <= y1; y++) tulis(String(y), SX(0) - sk * 0.08, SY(y));
  g.restore();
}
/* Origin Stone (bersama/origin-stone). G.batu: 0 belum ada, 1 redup, 2 bangun, 3 menyala. */
const batuAsal = OriginStone.buat(); let batuLalu = 0;
function gambarBatu() {
  if (G.batu !== batuLalu) {
    if (G.batu === 2) { batuAsal.bangunkan(G.t); batuAsal.denyut(G.t); } else if (G.batu === 3) { if (batuLalu !== 2) batuAsal.menyala(); } else batuAsal.tidur();
    batuLalu = G.batu;
  }
  if (!G.batu) return;
  if (G.batu === 3 && !G.geser) batuAsal.lewati(G.hero.x, G.t);
  batuAsal.gambar(g, { t: G.t, SX, SY, skala: px * 0.5, x: G.batuX });
}
function titik(s) {
  g.save(); g.font = `700 ${Math.round(Math.max(12 * DPR, sk * 0.3))}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textBaseline = 'bottom';
  const bulat = (x, y) => { g.fillStyle = '#e8c040'; g.strokeStyle = '#000'; g.lineWidth = Math.max(2, DPR * 1.5); g.beginPath(); g.arc(SX(x), SY(y), sk * 0.11, 0, 7); g.fill(); g.stroke(); };
  const berlabel = s.jenis === 'a' || (s.jenis === 'akar' && G.tahap === 'archer' && G.giliran === 0) || G.labelAkar;
  if (berlabel) for (const x of [s.p, s.q]) { bulat(x, 0); tulisPotong(potongTitik([x, 0]), SX(x), SY(0) + sk * 0.34, false); }
  if (s.jenis !== 'akar') { bulat(...s.titik); tulisPotong(potongTitik(s.titik), SX(s.titik[0]), SY(s.titik[1]) - sk * 0.21, true); }
  g.restore();
}
/* Label koordinat: potongan teks (string atau pecahan {n, d} bertingkat) rata tengah di dalam kotak gelap bergaris emas.
   atas = true: y = tepi bawah kotak (label di atas titik); false: y = tepi atas kotak (label di bawah titik). Font g sudah diatur. */
const LABEL_TEKS = '#ffe14a', LABEL_KOTAK = 'rgba(14,22,26,0.9)', LABEL_GARIS = '#e8c040';
function tulisPotong(pot, cx, y, atas = true) {
  const fs = parseFloat(g.font.match(/(\d+(\.\d+)?)px/)[1]), kecil = g.font.replace(/\d+(\.\d+)?px/, Math.round(fs * 0.72) + 'px'), besar = g.font;
  const lebar = p => typeof p === 'string' ? (g.font = besar, g.measureText(p).width) : (g.font = kecil, Math.max(g.measureText(p.n).width, g.measureText(p.d).width) + fs * 0.12);
  const ws = pot.map(lebar), total = ws.reduce((a, b) => a + b, 0); let x = cx - total / 2;
  const adaPc = pot.some(p => typeof p !== 'string'), tinggi = adaPc ? fs * 1.62 : fs * 1.08, pad = fs * 0.28;
  const bawahKotak = atas ? y : y + tinggi + pad * 0.8;
  const kx = x - pad, ky = bawahKotak - tinggi - pad * 0.8, kw = total + pad * 2, kh = tinggi + pad * 0.8;
  g.fillStyle = LABEL_KOTAK; g.strokeStyle = LABEL_GARIS; g.lineWidth = Math.max(1.5, DPR * 1.5);
  g.beginPath(); g.roundRect ? g.roundRect(kx, ky, kw, kh, fs * 0.22) : g.rect(kx, ky, kw, kh); g.fill(); g.stroke();
  y = bawahKotak - pad * 0.35;
  const dasar = adaPc ? y - fs * 0.32 : y;
  g.lineWidth = 2 * DPR; g.strokeStyle = 'rgba(0,0,0,.6)'; g.fillStyle = LABEL_TEKS; g.textAlign = 'left'; g.textBaseline = 'bottom';
  pot.forEach((p, i) => {
    if (typeof p === 'string') { g.font = besar; g.strokeText(p, x, dasar); g.fillText(p, x, dasar); }
    else {
      g.font = kecil; const m = x + ws[i] / 2, garis = dasar - fs * 0.36;
      g.textAlign = 'center';
      g.strokeText(p.n, m, garis - fs * 0.04); g.fillText(p.n, m, garis - fs * 0.04);
      g.textBaseline = 'top'; g.strokeText(p.d, m, garis + fs * 0.06); g.fillText(p.d, m, garis + fs * 0.06); g.textBaseline = 'bottom';
      g.textAlign = 'left';
      const lw = Math.max(1.5, fs * 0.08); g.fillStyle = LABEL_TEKS; g.fillRect(x + fs * 0.06, garis - lw / 2, ws[i] - fs * 0.12, lw);
    }
    x += ws[i];
  });
  g.font = besar;
}
function gambarJejak(j, warna) {
  if (j && j.bayang) {   // lengkung lembah pilihan siswa (tidak dilalui pendekar)
    g.save(); g.strokeStyle = warna; g.globalAlpha = 0.75; g.lineWidth = Math.max(2, sk * 0.05); g.setLineDash([sk * 0.12, sk * 0.1]);
    g.beginPath();
    for (let x = j.bayang[0], i = 0; x <= j.bayang[1] + 1e-9; x += 0.05, i++) (i ? g.lineTo : g.moveTo).call(g, SX(x), SY(Math.min(j.f(x), 7.5)));
    g.stroke(); g.restore();
  }
  if (!j || j.pts.length < 2) return;
  g.save(); g.strokeStyle = warna; g.lineWidth = Math.max(2, sk * 0.06); g.setLineDash([sk * 0.18, sk * 0.12]);
  g.beginPath(); j.pts.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, SX(x), SY(y))); g.stroke(); g.restore();
}
function sprite(e, sKey, frame, hadap) {
  const s = STRIP[sKey]; if (!s.img.complete || !s.img.naturalWidth) return;
  const x = Math.round(SX(e.x)), y = Math.round(SY(e.y));
  g.save(); g.translate(x, y); if (hadap < 0) g.scale(-1, 1);
  const p = px * (s.k || 1);
  g.drawImage(s.img, frame * s.w, 0, s.w, s.h, -s.ax * p, -s.ay * p, s.w * p, s.h * p);
  if (e.putih > G.t) { g.globalCompositeOperation = 'source-atop'; }
  g.restore();
  if (e.putih > G.t) {   // kedip putih saat kena: gambar ulang siluet putih
    const o = kedip(s, frame);
    const p = px * (s.k || 1);
    g.save(); g.translate(x, y); if (hadap < 0) g.scale(-1, 1); g.drawImage(o, -s.ax * p, -s.ay * p, s.w * p, s.h * p); g.restore();
  }
}
const _kedip = {};
function kedip(s, f, warna = '#fff') {
  const k = s.src + f + warna; if (_kedip[k]) return _kedip[k];
  const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const b = c.getContext('2d');
  b.drawImage(s.img, f * s.w, 0, s.w, s.h, 0, 0, s.w, s.h); b.globalCompositeOperation = 'source-in'; b.fillStyle = warna; b.fillRect(0, 0, s.w, s.h);
  return (_kedip[k] = c);
}
/* Gelombang Charge Sweep: tiga tinggi, puncaknya tepat di bawah celah. 4 frame: muncul, meluncur ×2, pecah. */
const GEL = { 2: { src: 'gelombang-sedang', w: 104, h: 53, px: 40, py: 51 }, 3: { src: 'gelombang-tinggi', w: 108, h: 71, px: 48, py: 71 }, 4: { src: 'gelombang-sangat-tinggi', w: 118, h: 97, px: 57, py: 97 } };
for (const k in GEL) { GEL[k].img = new Image(); GEL[k].img.src = 'sprite/' + GEL[k].src + '.png'; }
const DAHAN = { img: new Image(), batang: new Image(), bawah: new Image(), w: 159, h: 84 };
DAHAN.img.src = 'sprite/dahan.png'; DAHAN.batang.src = 'sprite/batang-tengah.png'; DAHAN.bawah.src = 'sprite/batang-bawah.png';
const JARAK_CELAH = 0.3, TINGGI_BADAN = 1.45;   // puncak gelombang di bawah telapak, sisi bawah daun di atas kepala
function gelombang(w) {   // w.x = letak puncaknya
  if (w.api) return apiArwah(w);
  const t = GEL[Math.max(2, Math.min(4, Math.round(w.tinggi)))]; if (!t.img.naturalWidth) return;
  const u = G.t - w.t0, f = w.pecah != null ? 3 : u < 160 ? 0 : 1 + Math.floor(u / 90) % 2, k = (w.tinggi - JARAK_CELAH) * sk / t.py;
  if (w.pecah != null) g.globalAlpha = Math.max(0, 1 - (G.t - w.pecah) / 320); else if (w.bayangan) g.globalAlpha = 0.34;
  g.drawImage(G.musuh === 'shaman' && typeof ungu === 'function' ? ungu(t) : t.img, f * t.w, 0, t.w, t.h, SX(w.x) - t.px * k, SY(0) - (t.h - 1) * k, t.w * k, t.h * k);
  g.globalAlpha = 1;
}
/* Pohon di belakang musuh dengan satu dahan sebagai batas atas lompatan. Daunnya tepat di atas celah. */
function pohon(s, alfa = 1) {
  const D = DAHAN; if (!D.img.naturalWidth) return;
  const [tx, ty] = s.titik, k = px, a = Math.min(1, (G.t - G.celahT) / 350), kena = G.dahanT == null ? 9 : Math.floor((G.t - G.dahanT) / 110), f = kena < 3 ? 1 + kena : 0;
  const xb = Math.round(SX(tx) + 128 * k), y = Math.round(SY(ty + TINGGI_BADAN) - 45 * k);   // xb = sisi kanan batang (gambar dicerminkan)
  g.save(); g.globalAlpha = a * alfa; g.translate(xb, 0); g.scale(-1, 1);
  const lb = 25 * k, tb = Math.round(D.batang.naturalHeight * lb / D.batang.naturalWidth) || 1, yDasar = Math.round(SY(0) + 2 * k), hb = 52 * k;
  for (let yy = y + Math.round(16 * k) - tb; yy > -tb; yy -= tb) g.drawImage(D.batang, 0, yy, lb, tb + 1);
  g.save(); g.beginPath(); g.rect(-60 * k, y + 57 * k, 200 * k, Math.max(0, yDasar - hb - y - 57 * k) + 1); g.clip(); for (let yy = y + 57 * k; yy < yDasar - hb; yy += tb) g.drawImage(D.batang, 0, yy, lb, tb + 1); g.restore();
  g.drawImage(D.bawah, (25 - 64) / 2 * k, yDasar - hb, 64 * k, hb);
  g.drawImage(D.img, f * D.w, 0, D.w, D.h, 0, y, D.w * k, D.h * k);
  g.restore();
}
/* Efek sekali jalan dari strip: { s, f: [frame], d, x, y, arah, skala } atau { gambar(u), d } */
function gambarFx(e) {
  const i = Math.floor((G.t - e.t0) / e.d); if (e.gambar) { const u = (G.t - e.t0) / e.d; if (u >= 0 && u <= 1) e.gambar(u); return; }
  if (i >= 0 && i < e.f.length) tempel(e.s, e.f[i], e.x, e.y || 0, e.arah, e.skala, e.alfa);
}
function tempel(sKey, f, x, y, arah = 1, skala = 1, alfa = 1) {
  const s = STRIP[sKey]; if (!s.img.naturalWidth || alfa <= 0) return; const p = px * (s.k || 1) * skala;
  g.save(); g.globalAlpha = alfa; g.translate(Math.round(SX(x)), Math.round(SY(y))); if (arah < 0) g.scale(-1, 1);
  g.drawImage(s.img, f * s.w, 0, s.w, s.h, -s.ax * p, -s.ay * p, s.w * p, s.h * p); g.restore();
}
const barNyawa = BarNyawa.buat(), TINGGI_BAR = { archer: 1.45, goblin: 1.45 };   // satuan di atas kaki musuh
function gambarBar() {
  const o = G.hud, h = G.hero, go = G.gob; if (!o) return;
  const L = [{ id: 'pemain', X: SX(h.x), Y: SY(h.y + 1.5), lebar: sk, nyawa: G.hpP, maks: COMBAT.pendekar.nyawa, kombo: o.kombo ? G.kombo : null, komboMaks: COMBAT.kombo.maks, alpha: h.alpha }];
  if (o.musuh && TINGGI_BAR[G.musuh] && go.tampil !== false && !(G.hpG <= 0 && G.t - go.t0 > 900)) L.push({ id: G.musuh, X: SX(go.x), Y: SY(go.y + TINGGI_BAR[G.musuh]), lebar: sk, nyawa: G.hpG, maks: G.hpMaks, warna: BarNyawa.WARNA.musuh, alpha: go.alpha });
  barNyawa.gambar(g, { t: G.t, K: DPR, W }, L);
}
function gambar() {
  if (!W) ukur();
  if (!latar) latar = buatLatar();
  g.imageSmoothingEnabled = false;
  g.save();
  if (G.goyang > G.t) g.translate((Math.random() - 0.5) * sk * 0.08, (Math.random() - 0.5) * sk * 0.08);
  if (G.geser) tempelLatar(g); else if (G.kamera) tempelLatar(g, G.kamera); else g.drawImage(latar, 0, 0);   // berjalan antar pertarungan: tempel lapisan langsung
  const Sx = S(), soalTampil = Sx && (G.mode === 'rencana' || G.mode === 'aksi');
  if (soalTampil && Sx.jenis === 'a' && !Sx.polos) { G.pohonAkhir = { s: Sx, t: G.t }; pohon(Sx); }
  else if (G.pohonAkhir) { const u = (G.t - G.pohonAkhir.t) / 400; if (u >= 1) G.pohonAkhir = null; else pohon(G.pohonAkhir.s, 1 - u); }   // memudar setelah soal selesai
  if (typeof halamanBelakang === 'function') halamanBelakang();
  gambarBatu();
  if (typeof gambarGear === 'function') gambarGear();
  grid();
  rune();
  for (const e of G.fx) if (e.belakang) gambarFx(e);
  if (G.mode === 'rencana' && Sx.jenis === 'a' && !Sx.polos && !Sx.api) gelombang({ x: Sx.titik[0], tinggi: Sx.titik[1], t0: -1e6, bayangan: true });
  if (soalTampil) titik(Sx);
  if (G.labelLantai) { g.save(); g.font = `700 ${Math.round(Math.max(12 * DPR, sk * 0.3))}px "Atkinson Hyperlegible", system-ui, sans-serif`; for (const x of G.labelLantai) tulisPotong(potongTitik([x, 0]), SX(x), SY(0) + sk * 0.34, false); g.restore(); }
  if (G.jejakLama) gambarJejak(G.jejakLama, 'rgba(255,110,90,0.8)');
  if (G.jejak) gambarJejak(G.jejak, G.jejak.benar ? 'rgba(255,228,92,0.9)' : 'rgba(255,110,90,0.9)');
  // goblin
  const go = G.gob; let kg = kunciMusuh(go.anim), fg = frameDari(STRIP[kg], G.t - go.t0);
  if (go.paksa) { kg = go.paksa.kunci; fg = go.paksa.f; }
  if (typeof magicBelakang === 'function') magicBelakang();
  const gx = go.x; go.x = gx + go.dorong * Math.max(0, 1 - (G.t - go.t0) / 300);
  if (go.tampil === false) ; else if (go.alpha != null && go.alpha < 1) { g.save(); g.globalAlpha = Math.max(0, go.alpha); sprite(go, kg, fg, go.hadap || 1); g.restore(); } else sprite(go, kg, fg, go.hadap || 1);
  go.x = gx;
  // pendekar
  if (typeof ultBelakang === 'function') ultBelakang();
  const he = G.hero;
  let kunci = he.anim, fh;
  fh = frameDari(STRIP[kunci], G.t - he.t0);
  if ((kunci === 'lompat' || kunci === 'lompat_tebas') && G.t - he.t0 >= STRIP[kunci].total) { kunci = 'diam'; fh = frameDari(STRIP.diam, G.t); }
  if (he.paksa) { kunci = he.paksa.kunci; fh = he.paksa.f; }   // frame ultimate diatur langsung
  if (he.alpha != null && he.alpha < 1) { g.save(); g.globalAlpha = Math.max(0, he.alpha); sprite(he, kunci, fh, he.hadap); g.restore(); }
  else sprite(he, kunci, fh, he.hadap);
  if (typeof ultDepan === 'function') ultDepan();
  for (const w of G.gelombang) gelombang(w);
  for (const e of G.fx) if (!e.belakang) gambarFx(e);
  if (typeof halamanDepan === 'function') halamanDepan();
  if (typeof magicDepan === 'function') magicDepan();
  if (typeof gambarCrystal === 'function') gambarCrystal();
  gambarBar(); if (soalTampil && G.mode === 'rencana') titik(Sx);   // koordinat soal tidak boleh tertutup bar
  // percikan
  for (const e of G.efek) {
    const s = (G.t - e.t) / 260; if (s > 1) continue;
    g.save(); g.strokeStyle = e.warna; g.lineWidth = Math.max(2, sk * 0.06); g.globalAlpha = 1 - s;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, r0 = sk * (0.1 + s * 0.3), r1 = sk * (0.25 + s * 0.55); g.beginPath(); g.moveTo(SX(e.x) + Math.cos(a) * r0, SY(e.y) + Math.sin(a) * r0); g.lineTo(SX(e.x) + Math.cos(a) * r1, SY(e.y) + Math.sin(a) * r1); g.stroke(); }
    g.restore();
  }
  BarNyawa.gambarAngka(g, G.angka, { t: G.t, K: DPR, W, SX, SY });
  if (G.impact && G.t < G.impact.sampai && typeof ultImpact === 'function') ultImpact(w => {   // impact frame: siluet dua warna
    const s1 = (e, k, f, hd) => { const s = STRIP[k], p = px * (s.k || 1); g.save(); g.translate(Math.round(SX(e.x)), Math.round(SY(e.y))); if (hd < 0) g.scale(-1, 1); g.drawImage(kedip(s, f, w), -s.ax * p, -s.ay * p, s.w * p, s.h * p); g.restore(); };
    s1(go, kg, fg, go.hadap || 1); s1(he, kunci, fh, he.hadap);
  });
  g.restore();
}

/* ---------- Putaran ---------- */
let lalu = null;
function langkah(dt) {   // G.nyata = jam pemain, G.t = jam adegan (melambat saat bullet time)
  G.nyata += dt; dt *= G.lambat; G.t += dt;
  if (G.yUdara != null) G.gob.y = G.yUdara + 0.05 * Math.sin(G.t / 260);   // shaman melayang di tempat
  for (const w of G.gelombang) if (w.pecah == null) { w.x -= w.v * dt / 1000; if (w.x < XMIN - 1) w.pecah = G.t; }
  G.gelombang = G.gelombang.filter(w => w.pecah == null || G.t - w.pecah < 320);
  for (const p of G.panah) p.x += p.v * dt / 1000;
  G.panah = G.panah.filter(p => p.x > XMIN - 2 && p.x < XMAKS + 2 && !p.hilang);
  G.fx = G.fx.filter(e => G.t - e.t0 < e.d * (e.f ? e.f.length : 1));
  G.efek = G.efek.filter(e => G.t - e.t < 300);
  const siap = G.tunggu.filter(w => G.t >= w.akhir); G.tunggu = G.tunggu.filter(w => G.t < w.akhir); siap.forEach(w => w.r());
  const siapN = G.tungguNyata.filter(w => G.nyata >= w.akhir); G.tungguNyata = G.tungguNyata.filter(w => G.nyata < w.akhir); siapN.forEach(w => w.r());
}
function putar(now) {
  if (lalu != null) langkah(Math.min(50, now - lalu) * LAJU);
  lalu = now;
  gambar();
  requestAnimationFrame(putar);
}
// Untuk uji otomatis: majukan jam permainan tanpa menunggu waktu nyata.
window.__duel = { G, langkah, gambar, pilih, S, tunggu, COMBAT };
ukur();   // alur.js (dimuat terakhir) memulai permainan
