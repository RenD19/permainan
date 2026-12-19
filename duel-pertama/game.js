/* =====================================================================
   DUEL PERTAMA (WIP) · versi kecil Level 1, pertarungan pertama
   ---------------------------------------------------------------------
   Pendekar pedang melawan goblin petarung. Tiga serangan memakai titik
   yang sama dengan Goblin Pemanah di Level 1 (ide kunci: koefisien a):
     a = −0,25 (lebar), a = −2 (sempit), a = −0,5 (dari batu ke batu).
   Satu serangan:
     1. Siswa memilih fungsi lompatan dari 4 pilihan (bentuk puncak).
     2. Goblin melepas gelombang tebasan yang meluncur di tanah.
     3. Pendekar melompat mengikuti fungsi PILIHAN siswa (yang salah juga
        dijalankan). Benar: mendarat di kaki goblin, tebasan jatuh −10 → QTE tebas 4 soal
        (bilangan negatif, + − × :, perkalian sampai 5). Salah: kena,
        pilihan dicoret, ulangi serangan yang sama.
   Sprite: sprite/*.png (strip horizontal), versi rinci 2× native (k: 0.5 = piksel setengah ukuran).
   Pendekar 192×120, telapak (80, 114), menghadap kanan (digambar ulang ChatGPT, dibedah).
   Goblin 112×88, telapak (67, 87), menghadap kiri (desain baru, digambar ulang ChatGPT).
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
  // Goblin Shaman (boss): desain ChatGPT kiriman j, dibedah 1 px rinci ≈ 4 px gambar, 176×128, telapak (92, 123), menghadap kiri.
  // Baru siaga; animasi lain menunggu lembar ChatGPT (bos.js memetakan g_* ke s_* yang ada, sisanya siaga + efek kode).
  s_siaga:   { src: 'shaman-siaga',   w: 176, h: 128, ax: 92, ay: 123, k: 0.5, d: [260, 200, 260, 200], ulang: true },
};
const TELEGRAF_LEPAS = 830;   // ms: frame tebasan goblin (indeks 10) → gelombang lepas
const TEBAS_KENA = 400;       // ms: frame 4 serangan pendekar = saat bilah mengenai
const SERANGAN_PENDEKAR = ['tebas_naik', 'sapu_dari_kiri', 'sapu_dari_kanan', 'tebas_diagonal'];
for (const k in STRIP) { const s = STRIP[k]; s.img = new Image(); s.img.src = 'sprite/' + s.src + '.png'; s.total = s.d.reduce((a, b) => a + b, 0); }
function frameDari(s, ms) {
  let t = s.ulang ? ms % s.total : Math.min(ms, s.total - 1);
  for (let i = 0; i < s.d.length; i++) { if (t < s.d[i]) return i; t -= s.d[i]; }
  return s.d.length - 1;
}

/* ---------- Serangan (titik sama dengan Goblin Pemanah, Level 1) ---------- */
const SERANGAN = [
  { judul: 'Gelombang rendah, lompatan landai', ket: 'Ada batu di tengah jalan. Lompat jauh dan landai, mendarat di kaki goblin.',
    titik: [[1, 0, 'titik pijak'], [4, 2.25, 'puncak'], [7, 0, 'kaki goblin']], batu: [[3.2, 3.8, 1.5]], gx: 7 },   // a = −0,25
  { judul: 'Tebasan rapat, lompatan curam', ket: 'Goblin sudah dekat. Lompat tinggi dan sempit, tebas saat jatuh.',
    titik: [[0, 0, 'titik pijak'], [1.5, 4.5, 'puncak'], [3, 0, 'kaki goblin']], batu: [], gx: 3 },                    // a = −2
  { judul: 'Lompat ke batu tinggi!', ket: 'Berdiri di atas batu. Goblin di batu seberang: mendaratlah di kakinya.',
    titik: [[1, 2, 'titik pijak di atas batu'], [3, 4, 'puncak'], [5, 2, 'kaki goblin di batu']], batu: [[0.2, 1.7, 2], [4.4, 7.7, 2]], gx: 5 },   // a = −0,5
];
for (const S of SERANGAN) {
  const [[x0, y0], [h, k]] = S.titik;
  S.h = h; S.k = k; S.a = (y0 - k) / ((x0 - h) ** 2);
}

/* ---------- Format angka (koma desimal, minus asli) ---------- */
const fmt = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? '−' : '') + String(Math.abs(r)).replace('.', ','); };
/* Pecahan: v = ± n/d dengan penyebut kecil (≤ 16), atau null bila bukan pecahan sederhana. */
function pec(v) {
  for (let d = 1; d <= 16; d++) { const n = Math.round(Math.abs(v) * d); if (Math.abs(Math.abs(v) * d - n) < 1e-6) return { neg: v < 0 && n > 0, n, d }; }
  return null;
}
/* Angka sebagai HTML: bilangan bulat biasa, pecahan bertingkat (pembilang di atas penyebut), selain itu desimal koma. */
function angka(v) {
  const p = pec(v); if (!p) return fmt(v);
  return (p.neg ? '−' : '') + (p.d === 1 ? p.n : `<span class="pc" aria-label="${p.n} per ${p.d}"><span>${p.n}</span><span>${p.d}</span></span>`);
}
function rumus(a, h, k) {   // HTML
  const sa = Math.abs(a - 1) < 1e-9 ? '' : Math.abs(a + 1) < 1e-9 ? '−' : angka(a);
  const kurung = Math.abs(h) < 1e-9 ? 'x²' : `(x ${h > 0 ? '−' : '+'} ${angka(Math.abs(h))})²`;
  const ek = Math.abs(k) < 1e-9 ? '' : ` ${k > 0 ? '+' : '−'} ${angka(Math.abs(k))}`;
  return `<span class="rm">y = ${sa}${kurung}${ek}</span>`;
}
const titikTeks = ([x, y]) => `(${angka(x)}${Number.isInteger(x) && Number.isInteger(y) ? ',' : ';'} ${angka(y)})`;   // HTML; titik koma bila ada pecahan
/* Potongan teks titik untuk kanvas: string biasa atau {n, d} (pecahan bertingkat). */
function potongTitik([x, y]) {
  const bag = v => { const p = pec(v); if (!p || p.d === 1) return [fmt(v)]; return [...(p.neg ? ['−'] : []), { n: String(p.n), d: String(p.d) }]; };
  return ['(', ...bag(x), Number.isInteger(x) && Number.isInteger(y) ? ', ' : '; ', ...bag(y), ')'];
}

/* Potongan teks rumus untuk kanvas (label meteor ULTIMATE). */
function potongRumus(a, h, k) {
  const bag = v => { const p = pec(v); if (!p || p.d === 1) return [fmt(v)]; return [...(p.neg ? ['−'] : []), { n: String(p.n), d: String(p.d) }]; };
  const sa = Math.abs(a - 1) < 1e-9 ? [] : Math.abs(a + 1) < 1e-9 ? ['−'] : bag(a);
  const kurung = Math.abs(h) < 1e-9 ? ['x²'] : [`(x ${h > 0 ? '−' : '+'} `, ...bag(Math.abs(h)), ')²'];
  const ek = Math.abs(k) < 1e-9 ? [] : [` ${k > 0 ? '+' : '−'} `, ...bag(Math.abs(k))];
  return ['y = ', ...sa, ...kurung, ...ek];
}

/* Pilihan ganda: jawaban benar + pengecoh dari kesalahan umum (sama dengan Level 1). */
function buatOpsi(S) {
  const [[x0, y0]] = S.titik, d = x0 - S.h, t = y0 - S.k;
  const calon = [
    { a: -S.a, h: S.h, alasan: 'tanda-a' },
    { a: t / Math.abs(d), h: S.h, alasan: 'lupa-kuadrat' },
    { a: S.a, h: -S.h, alasan: 'tanda-h' },
    { a: d * d / t, h: S.h, alasan: 'a-terbalik' },
    { a: 2 * S.a, h: S.h, alasan: 'a-ganda' },
    { a: S.a / 2, h: S.h, alasan: 'a-separuh' },
  ];
  const opsi = [{ a: S.a, h: S.h, k: S.k, benar: true }];
  for (const c of calon) {
    if (opsi.length >= 4) break;
    if (Math.abs(c.h) < 1e-9 && c.alasan === 'tanda-h') continue;
    if (opsi.some(o => Math.abs(o.a - c.a) < 1e-6 && Math.abs(o.h - c.h) < 1e-6)) continue;
    opsi.push({ a: c.a, h: c.h, k: S.k, alasan: c.alasan });
  }
  for (let i = opsi.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opsi[i], opsi[j]] = [opsi[j], opsi[i]]; }
  return opsi;
}
function alasanSalah(o, S) {
  const [[x0, y0], , [x1, y1]] = S.titik, f = x => o.a * (x - o.h) ** 2 + o.k;
  const nm = S.titik[0][2];
  const sub = `Substitusi ${nm} x = ${angka(x0)}: pilihanmu memberi y = ${angka(f(x0))}, padahal ${nm} y = ${angka(y0)}.`;
  if (o.alasan === 'tanda-a') return S.magic ? `a positif membuat lengkung terbuka ke atas (lembah), padahal bola arwah melengkung seperti bukit. Lintasan bukit punya a negatif.` : `a positif membuat lengkung terbuka ke atas (lembah), jadi kaki pendekar tidak bisa lepas dari tanah. Untuk lompatan, a harus negatif.`;
  if (o.alasan === 'tanda-h') return `Tanda h terbalik: ${o.h < 0 ? `(x + ${angka(-o.h)})²` : `(x − ${angka(o.h)})²`} berpuncak di x = ${angka(o.h)}, bukan di x = ${angka(S.h)}.`;
  if (o.alasan === 'puncak') return `Puncak fungsimu (${angka(o.h)}; ${angka(o.k)}), padahal puncak lompatan (${angka(S.h)}; ${angka(S.k)}). Pada y = a(x − h)² + k, puncaknya (h, k).`;
  const lebar = Math.abs(o.a) < Math.abs(S.a);
  return `${sub} Lengkungnya terlalu ${lebar ? 'lebar (nilai mutlak a terlalu kecil)' : 'sempit (nilai mutlak a terlalu besar)'}.`;
}

/* ---------- QTE hitung cepat Level 1 (salinan aturan Serangan Goblin) ---------- */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sgn = () => Math.random() < 0.5 ? -1 : 1;
const neg = v => v < 0 ? '−' + Math.abs(v) : String(v);
const par = v => v < 0 ? `(−${Math.abs(v)})` : String(v);
const R1 = { tambah: [2, 12], kali: [2, 5] };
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
const HP_P = 100, HP_G = 150, KENA_GELOMBANG = 25, KENA_TEBAS = 10, KENA_JATUH = 10, WAKTU_SOAL = 8.8;
const G = {
  t: 0, idx: 0, hpP: HP_P, hpG: HP_G, opsi: null, salah: [], pilih: -1, mode: 'rencana',
  ketik: Q.get('soal') === 'ketik', kotak: { a: '', h: '', k: '' }, aktif: 'a',
  hero: { x: 0, y: 0, anim: 'diam', t0: 0, hadap: 1, putih: 0 },
  gob: { x: 0, y: 0, anim: 'g_siaga', t0: 0, putih: 0, dorong: 0 },
  gerak: null, gelombang: [], jejak: null, efek: [], angka: [], gelap: 0, goyang: 0, tunggu: [],
  kombo: 0, ult: null, impact: null,   // kombo + ultimate: ultimate.js
  kam: 0, latarX: 0, pan: null, gridA: 1, rune: null,   // kamera geser antar serangan (geser())
};
const daftar = () => G.daftar || SERANGAN;   // daftar serangan lawan sekarang (bos.js menggantinya untuk Goblin Shaman)
const S = () => daftar()[G.idx % daftar().length];
const main = (e, anim) => { e.anim = anim; e.t0 = G.t; };
const tunggu = ms => new Promise(r => G.tunggu.push({ akhir: G.t + ms, r }));
function tanah(x, Sx = S()) { let y = 0; for (const [a, b, h] of Sx.batu) if (x >= a && x <= b) y = Math.max(y, h); return y; }

/* ---------- UI panel ---------- */
const $ = id => document.getElementById(id);
const isi = $('isi');
function perbaruiHp() { $('hpP').style.width = Math.max(0, G.hpP) / HP_P * 100 + '%'; $('hpG').style.width = Math.max(0, G.hpG) / (G.hpMaks || HP_G) * 100 + '%'; }
function tampilRencana(umpan, kelas) {
  const Sx = S();
  if (!G.opsi) { G.opsi = buatOpsi(Sx); G.salah = []; G.pilih = -1; G.kotak = { a: '', h: '', k: '' }; G.aktif = 'a'; }
  G.mode = 'rencana';
  const n = daftar().length, sasaran = Sx.magic ? 'bola arwah' : 'lompatanmu';
  const titikDitulis = Sx.magic && !G.labelMagic ? [Sx.titik[1]] : Sx.titik.slice(0, Sx.magic ? 2 : 3);
  const kepala = `<p class="judulS">${G.fase ? G.fase + ' · ' : ''}Serangan ${G.idx % n + 1}/${n} · ${Sx.judul}</p>
    <p class="ket">${Sx.ket} ${G.ketik ? 'Tulis' : 'Pilih'} fungsi lintasan ${sasaran}.</p>
    <p class="titik">${titikDitulis.map(t => `${t[2]} <b>${titikTeks(t)}</b>`).join(' · ')}${Sx.magic && !G.labelMagic ? ' · titik lain baca dari grid' : ''}</p>`;
  const tombol = Sx.magic ? 'Tangkis!' : 'Lompat!';
  const pendek = !!tombolUlt(false);   // tombol ULTIMATE ikut tampil: tombol ganti cukup ikonnya
  const ganti = `<button class="ganti" id="ganti" type="button" aria-label="${G.ketik ? 'Pilihan ganda' : 'Ketik sendiri'}">${G.ketik ? (pendek ? '☰' : '☰ Pilihan ganda') : (pendek ? '✎' : '✎ Ketik sendiri')}</button>`;
  if (G.ketik) {
    isi.innerHTML = kepala + `<div class="cetak" role="group" aria-label="Isi a, h, k">y = ${kotakHtml('a')}(x − ${kotakHtml('h')})² + ${kotakHtml('k')}</div>
    <p class="pratinjau" id="pratinjau"></p>
    <div class="papan" id="papan">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '−', ',', '/', '⌫', '▶'].map(t =>
      `<button type="button" data-k="${t}" aria-label="${{ '/': 'pecahan', '⌫': 'hapus', '▶': 'kotak berikutnya', '−': 'minus', ',': 'koma' }[t] || t}">${t === '/' ? '<span class="ikon-pc"><i></i><i></i></span>' : t}</button>`).join('')}</div>
    <div class="aksi"><button class="play" id="lompat" type="button" disabled>${tombol}</button>${tombolUlt(true)}${ganti}</div>
    <p class="umpan ${kelas || ''}" id="umpan">${umpan || 'Ketuk kotak a, h, atau k, lalu isi dengan papan tombol. Tombol ▭/▭ membuat pecahan.'}</p>`;
    isi.querySelector('.cetak').onclick = e => { const b = e.target.closest('[data-kotak]'); if (b) { G.aktif = b.dataset.kotak; segarKetik(); } };
    $('papan').onclick = e => { const b = e.target.closest('button'); if (b) tekanTombol(b.dataset.k); };
    segarKetik();
  } else {
    isi.innerHTML = kepala + `<div class="opsi" role="radiogroup">${G.opsi.map((o, i) => `<button type="button" role="radio" data-i="${i}" aria-checked="${i === G.pilih}" class="${G.salah.includes(i) ? 'salah' : ''}"${G.salah.includes(i) ? ' disabled' : ''}><span class="h">${'ABCD'[i]}</span>${rumus(o.a, o.h, o.k)}</button>`).join('')}</div>
    <div class="aksi"><button class="play" id="lompat" type="button" ${G.pilih < 0 ? 'disabled' : ''}>${tombol}</button>${tombolUlt(G.pilih < 0)}${ganti}</div>
    <p class="umpan ${kelas || ''}" id="umpan">${umpan || 'Substitusi titik-titiknya ke tiap pilihan.'}</p>`;
    isi.querySelector('.opsi').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) pilih(+b.dataset.i); };
  }
  $('ganti').onclick = () => { G.ketik = !G.ketik; tampilRencana(); };
  $('lompat').onclick = () => { if (G.ketik ? opsiKetik() : G.pilih >= 0) lompat(); };
  if ($('bUlt')) $('bUlt').onclick = () => { if (G.ketik ? opsiKetik() : G.pilih >= 0) ultimateRencana(); };   // ultimate.js
}
// Kombo penuh: tombol ULTIMATE di samping Lompat/Tangkis, aktif setelah persamaan dipilih (ultimate.js)
const tombolUlt = mati => typeof KOMBO_MAKS !== 'undefined' && G.kombo >= KOMBO_MAKS ? `<button class="ult" id="bUlt" type="button" ${mati ? 'disabled' : ''}>ULTIMATE</button>` : '';
/* ---------- Mode ketik: kotak a, h, k + papan tombol (angka, minus, koma, pecahan) ---------- */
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
  else if (k === '▶') { G.aktif = { a: 'h', h: 'k', k: 'a' }[n]; segarKetik(); return; }
  else if (k === '−') t = t[0] === '−' ? t.slice(1) : '−' + t;
  else if (k === '/') { if (!t.includes('/') && /\d$/.test(t)) t += '/'; }
  else if (k === ',') { if (/\d$/.test(t) && !bagAkhir.includes(',')) t += ','; }
  else if (/\d/.test(k) && bagAkhir.replace(',', '').length < 4) t += k;
  G.kotak[n] = t; segarKetik();
}
function opsiKetik() {
  const Sx = S(), a = bacaKotak(G.kotak.a), h = bacaKotak(G.kotak.h), k = bacaKotak(G.kotak.k);
  if (a === null || h === null || k === null || Math.abs(a) < 1e-9) return null;
  const dekat = (p, q) => Math.abs(p - q) < 1e-6;
  const o = { a, h, k };
  if (dekat(a, Sx.a) && dekat(h, Sx.h) && dekat(k, Sx.k)) o.benar = true;
  else if (dekat(h, Sx.h) && dekat(k, Sx.k)) o.alasan = a > 0 ? 'tanda-a' : 'a';
  else if (dekat(h, -Sx.h) && dekat(k, Sx.k)) o.alasan = 'tanda-h';
  else o.alasan = 'puncak';
  return o;
}
function segarKetik() {
  for (const b of isi.querySelectorAll('.kotak')) {
    const n = b.dataset.kotak; b.innerHTML = isiKotakHtml(G.kotak[n]) || `<i>${n}</i>`;
    b.classList.toggle('aktif', n === G.aktif); b.classList.toggle('kosong', !G.kotak[n]);
  }
  const o = opsiKetik(); $('lompat').disabled = !o; if ($('bUlt')) $('bUlt').disabled = !o;
  $('pratinjau').innerHTML = o ? `Lintasanmu: ${rumus(o.a, o.h, o.k)}` : '&nbsp;';
}
function pilih(i) {
  if (G.mode !== 'rencana' || G.salah.includes(i)) return;
  G.pilih = i;
  for (const b of isi.querySelectorAll('.opsi button')) b.setAttribute('aria-checked', String(+b.dataset.i === i));
  $('lompat').disabled = false; if ($('bUlt')) $('bUlt').disabled = false;
  $('umpan').className = 'umpan'; $('umpan').textContent = `Pilihan ${'ABCD'[i]}. Tekan ${S().magic ? 'Tangkis!' : 'Lompat!'}${$('bUlt') ? ' atau ULTIMATE' : ''} saat siap.`;
}
document.addEventListener('keydown', e => {
  if (G.mode === 'rencana' && G.ketik) {
    const peta = { '-': '−', '.': ',', ',': ',', '/': '/', Backspace: '⌫', Tab: '▶' };
    if (/^\d$/.test(e.key) || peta[e.key]) { e.preventDefault(); tekanTombol(/^\d$/.test(e.key) ? e.key : peta[e.key]); }
    else if (e.key === 'Enter' && opsiKetik()) lompat();
  } else if (G.mode === 'rencana') {
    const k = e.key.toUpperCase(), i = '1234'.includes(k) ? +k - 1 : 'ABCD'.indexOf(k);
    if (k.length === 1 && i >= 0 && G.opsi && i < G.opsi.length) pilih(i);
    else if (e.key === 'Enter' && G.pilih >= 0) lompat();
  } else if (G.mode === 'qte' && G.jawabQte) {
    const i = '1234'.indexOf(e.key); if (i >= 0) G.jawabQte(i);
  }
});

/* ---------- Penempatan awal tiap serangan ---------- */
function tempatkan() {
  const Sx = S(), [x0, y0] = Sx.titik[0];
  Object.assign(G.hero, { x: x0, y: y0, hadap: 1, putih: 0 }); main(G.hero, 'diam');
  Object.assign(G.gob, { x: Sx.gx, y: tanah(Sx.gx), putih: 0, dorong: 0, hadap: 1 }); main(G.gob, 'g_siaga');
  G.gelombang = []; G.jejak = null;
}

/* ---------- Lompatan ---------- */
const PRA = 290;   // ms ancang-ancang (frame 0–2 Terjang Lari)
async function lompat() {
  if (G.mode !== 'rencana') return;
  if (S().magic) return tangkis();   // fase magic Goblin Shaman (bos.js)
  G.mode = 'aksi';
  const Sx = S(), o = G.ketik ? opsiKetik() : G.opsi[G.pilih];
  if (!o) { G.mode = 'rencana'; return; }
  const f = x => o.a * (x - o.h) ** 2 + o.k;
  const [[x0, y0], , [x1]] = Sx.titik;
  isi.querySelectorAll('button').forEach(b => b.disabled = true);
  $('lompat').disabled = true;
  $('umpan').className = 'umpan'; $('umpan').innerHTML = `Pendekar melompat mengikuti ${rumus(o.a, o.h, o.k)}…`;
  // Lintasan nyata pilihan siswa: y = maks(tanah, f(x)); berhenti saat menyentuh tanah lagi setelah puncak.
  const D = 0.7 + 0.09 * (x1 - x0), vx = (x1 - x0) / D;   // detik terbang dan laju mendatar (sama untuk semua pilihan)
  const xMaks = XMAKS - 0.4;   // lintasan boleh melewati goblin (lewat di atas); benar = mendarat di kaki goblin
  // a > 0 = lembah (terbuka ke atas): bukan lompatan. Pendekar tidak terbang menyusuri lembah;
  // kakinya tetap di tanah dan lengkung pilihannya hanya digambar sebagai bayangan.
  const lembah = o.a > 0;
  let xAkhir = xMaks, naik = false;
  for (let x = x0; !lembah && x <= xMaks; x += 0.01) {
    if (f(x) > tanah(x) + 0.05) naik = true;
    else if (naik && x > Math.max(x0, o.h)) { xAkhir = x; break; }
  }
  if (!naik) xAkhir = x0 + 0.6;   // lintasan di bawah tanah: hanya selangkah
  // Waktu: gelombang lepas pada TELEGRAF_LEPAS, meluncur 5 satuan/detik, melintas x = h tepat saat pendekar (jawaban benar) di puncak.
  const VG = 5, xLepas = Sx.gx - (Sx.jarak ? Sx.jarak - 0.5 : 0.7);
  const tLintas = TELEGRAF_LEPAS + 240 * 0.7 + (xLepas - Sx.h) / VG * 1000;   // 240 ms pertama gelombang meluncur 0,3× (muncul)
  const tPuncak = PRA + (Sx.h - x0) / vx * 1000;
  let tHero = tLintas - tPuncak, tGob = 0;
  if (tHero < 0) { tGob = -tHero; tHero = 0; }
  G.jejak = { f, x0, y0, xAkhir, benar: !!o.benar, pts: [], bayang: lembah ? [x0, xMaks] : null };
  const mulai = G.t;
  G.lepasPada = mulai + tGob + TELEGRAF_LEPAS; G.vGel = VG; G.xLepas = xLepas;
  setTimeout0(() => main(G.gob, 'g_telegraf'), tGob);
  await tunggu(tHero);
  main(G.hero, 'lompat_tebas');
  G.gerak = { mulai: G.t, f, x0, y0, xAkhir, vx, benar: !!o.benar, kena: false, lembah, gx: Sx.gx, tebas: false, tabrak: false };
  // tunggu sampai gerak selesai (atau terkena gelombang)
  while (G.gerak && !G.gerak.selesai) await tunggu(16);
  const g = G.gerak; G.gerak = null;
  if (g.kena) return salahLompat(o, true);
  if (!o.benar) return salahLompat(o, false, g.tabrak);
  // Benar: tebasan jatuh sudah mengenai goblin (perbaruiGerak), pendekar mendarat di kaki goblin
  $('umpan').className = 'umpan benar'; $('umpan').textContent = `Tepat! Mendarat di kaki ${G.musuh === 'shaman' ? 'shaman' : 'goblin'}: tebasan jatuh −${KENA_JATUH}. Lanjutkan dengan QTE tebas.`;
  await tunggu(620);
  if (G.hpG <= 0) { await tunggu(900); return menang(); }
  qte();   // soal pertama = dash tebas yang menutup jarak
}
function setTimeout0(fn, ms) { tunggu(ms).then(fn); }
async function majuKe(x, y) {
  const h = G.hero, xa = h.x, ya = h.y, d = Math.abs(x - xa);
  if (d < 0.05 && Math.abs(y - ya) < 0.05) return;
  main(h, 'jalan'); h.hadap = x >= xa ? 1 : -1;
  const ms = 250 + d * 160, m = G.t;
  while (G.t - m < ms) { const s = (G.t - m) / ms; h.x = xa + (x - xa) * s; h.y = ya + (y - ya) * s + (ya !== y ? Math.sin(s * Math.PI) * 0.5 : 0); await tunggu(16); }
  h.x = x; h.y = y; h.hadap = 1; main(h, 'diam');
}
function perbaruiGerak() {
  const g = G.gerak; if (!g || g.selesai) return;
  const h = G.hero, el = G.t - g.mulai;
  const LT = STRIP.lompat_tebas;
  if (el < PRA) return;   // ancang-ancang (frame 0–1)
  const x = Math.min(g.xAkhir, g.x0 + g.vx * (el - PRA) / 1000);
  const ad = Math.min(1, (x - g.x0) / 0.35);   // awal halus dari kaki ke lintasan
  let y = g.lembah ? tanah(x) : Math.max(tanah(x), g.f(x));
  y = Math.min(y, 6.4);
  if (ad < 1) y = g.y0 + (y - g.y0) * ad;
  h.x = x; h.y = y;
  G.jejak.pts.push([x, y]);
  // animasi: tolak (2) → naik (3) → ancang di puncak (4, 300 ms sebelum tebas) → tebasan (5) sampai mendarat; di tanah memakai jalan
  const diUdara = y - tanah(x) > 0.12;
  const p = (x - g.x0) / Math.max(0.01, g.xAkhir - g.x0);
  const xTebas = g.benar ? g.gx - 0.5 : g.xAkhir - 0.3;            // tebasan dimulai sedikit sebelum mengenai / mendarat
  const sisa = (xTebas - x) / g.vx * 1000;                          // ms sampai tebasan
  h.frame = diUdara ? (sisa <= 120 ? 5 : sisa <= 420 ? 4 : p < 0.12 ? 2 : 3) : null;
  h.lariTanah = !diUdara;
  // tebasan jatuh mengenai goblin (hanya lintasan benar: titik mendarat = kaki goblin)
  if (g.benar && !g.tebas && x >= g.gx - 0.5) { g.tebas = true; tebasanJatuh(); }
  // pilihan salah yang menabrak badan goblin: tertahan dan jatuh di depannya
  if (!g.benar && !g.lembah && Math.abs(x - g.gx) < 0.45 && y - tanah(g.gx) < 1.15) g.tabrak = true;
  // tabrakan dengan gelombang
  for (const w of G.gelombang) if (!w.lewat && w.pecah == null && Math.abs(w.x - x) < 0.3 && y - w.y < 1.05) { g.kena = true; w.lewat = true; w.pecah = G.t; break; }
  if (g.kena || g.tabrak || x >= g.xAkhir - 1e-6) {
    g.selesai = true; h.frame = null; h.lariTanah = false;
    if (g.benar && !g.kena) { h.y = tanah(x); main(h, 'lompat_tebas'); h.t0 = G.t - LT.d.slice(0, 6).reduce((a, b) => a + b, 0); }   // mendarat sambil menebas (6 → 7)
    else if (!g.kena && !g.tabrak) { h.y = tanah(x); main(h, 'diam'); }
  }
}
/* Tebasan jatuh: −KENA_JATUH, kombo +1, musuh terpental 2 satuan (tidak keluar dari batu tempatnya berdiri),
   jadi pendekar yang mendarat di titik lama tetap menghadap ke depan dan menutup jarak dengan dash di soal QTE pertama. */
const TERPENTAL = 2;
async function tebasanJatuh() {
  const go = G.gob, Sx = S();
  G.hpG -= KENA_JATUH; perbaruiHp(); tambahKombo(true);
  main(go, G.hpG <= 0 ? 'g_tumbang' : 'g_kena'); go.putih = G.t + 120; G.goyang = G.t + 160;
  G.efek.push({ x: go.x - 0.1, y: go.y + 0.7, t: G.t, warna: '#ffe9a0' });
  G.angka.push({ x: go.x, y: go.y + 1.5, t: G.t, teks: '−' + KENA_JATUH, warna: '#ffe45c' });
  const bt = Sx.batu.find(([a, b]) => go.x >= a && go.x <= b);
  const xa = go.x, xb = Math.min(xa + TERPENTAL, XMAKS - 0.5, bt ? bt[1] - 0.2 : 99), m = G.t;
  while (G.t - m < 380) { const u = (G.t - m) / 380; go.y = tanah(go.x) + Math.sin(u * Math.PI) * 0.35; go.x = xa + (xb - xa) * (1 - (1 - u) ** 2); await tunggu(16); }
  go.x = xb; go.y = tanah(xb);
  await tunggu(400);
  if (go.anim === 'g_kena') main(go, 'g_siaga');
}
async function salahLompat(o, kenaGelombang, tabrak = false) {
  const Sx = S(), h = G.hero, go = G.gob;
  if (tabrak) {   // menabrak badan goblin: terpental ke depannya
    const xa = h.x, ya = h.y, xb = go.x - 1.1, m = G.t;
    main(h, 'kena');
    while (G.t - m < 280) { const u = (G.t - m) / 280; h.x = xa + (xb - xa) * u; h.y = ya + (tanah(xb) - ya) * u * u + Math.sin(u * Math.PI) * 0.4; await tunggu(16); }
    h.x = xb; h.y = tanah(xb);
  }
  // jatuh ke tanah bila perlu
  const yt = tanah(h.x);
  if (h.y > yt + 0.05) { const ya = h.y, m = G.t; while (G.t - m < 260) { h.y = ya + (yt - ya) * ((G.t - m) / 260) ** 2; await tunggu(16); } h.y = yt; }
  if (!kenaGelombang && h.x > go.x) {
    // lewat di atas goblin: goblin berbalik dan menebas dari dekat
    main(h, 'diam'); h.hadap = -1;
    await tunggu(250);
    go.hadap = -1; main(go, 'g_telegraf');
    await tunggu(TELEGRAF_LEPAS);
  } else if (!kenaGelombang) {
    // mendarat di tempat yang salah: goblin melepas gelombang kedua
    main(h, 'diam');
    await tunggu(200);
    // gelombang kedua melayang setinggi kaki pendekar (tidak pecah di batu)
    main(G.gob, 'g_telegraf'); G.lepasPada = G.t + TELEGRAF_LEPAS; G.vGel = 6; G.xLepas = G.gob.x - 0.7; G.yTerbang = h.y;
    while (!G.gelombang.some(w => w.terbang && w.x - h.x < 0.3)) await tunggu(16);
    G.gelombang.forEach(w => { if (w.terbang && w.x - h.x < 0.3) { w.lewat = true; w.pecah = G.t; } });
  }
  kenaPendekar(KENA_GELOMBANG);
  if (!G.ketik) G.salah.push(G.pilih); G.pilih = -1;
  await tunggu(900);
  if (G.hpP <= 0) return kalah();
  // kembali ke titik pijak
  G.gelap = 1; await tunggu(250); tempatkan(); G.jejakLama = G.jejakSalah; G.gelap = 0;
  tampilRencana(alasanSalah(o, Sx), 'salah');
}
function kenaPendekar(n) {
  G.hpP -= n; perbaruiHp();
  main(G.hero, 'kena'); G.hero.putih = G.t + 130; G.goyang = G.t + 220;
  G.angka.push({ x: G.hero.x, y: G.hero.y + 1.4, t: G.t, teks: '−' + n, warna: '#ff8a7a' });
  G.efek.push({ x: G.hero.x + 0.1, y: G.hero.y + 0.6, t: G.t, warna: '#f4f0d8' });
  G.jejakSalah = G.jejak;
}

/* ---------- Dash tebas: pembuka QTE yang menutup jarak (frame dash ultimate, native 96×60) ---------- */
const DASH_F = [2, 3, 4, 5, 6, 7, 8, 9, 10], DASH_W = [8, 26, 30, 28, 24, 14, 9, 6, 3];
async function dashTebas(xb) {
  const h = G.hero, xa = h.x, d = xb - xa, tot = DASH_W.reduce((a, b) => a + b, 0), ms = 260 + d * 55, m = G.t;
  h.hadap = 1;
  for (;;) {
    const u = Math.min(1, (G.t - m) / ms); let c = 0, k = 0;
    while (k < DASH_F.length - 1 && (c + DASH_W[k]) / tot < u) c += DASH_W[k++];
    h.paksa = { kunci: 'u_dash', f: DASH_F[k] }; h.x = xa + d * (1 - (1 - u) ** 2);
    if (u >= 1) break;
    await tunggu(16);
  }
  h.x = xb; h.paksa = null; main(h, 'tebas_diagonal'); h.t0 = G.t - 120;
}

/* ---------- QTE tebas ---------- */
async function qte() {
  G.mode = 'qte';
  const soal = buatSoalQte(), hasil = [];
  for (let i = 0; i < soal.length; i++) {
    const q = soal[i];
    isi.innerHTML = `<p class="judulS">Tebas! Soal ${i + 1}/4</p>
      <div class="pips">${soal.map((_, j) => `<span class="${hasil[j] == null ? '' : hasil[j] ? 'ok' : 'no'}"></span>`).join('')}</div>
      <div class="soal">${q.teks}</div>
      <div class="waktu"><i id="waktu"></i></div>
      <div class="jawab">${q.opts.map((v, j) => `<button type="button" data-j="${j}">${neg(v)}</button>`).join('')}</div>
      <p class="umpan" id="umpan">Benar = tebasan mengenai goblin.</p>`;
    const mulai = G.t, batas = WAKTU_SOAL * 1000;
    const j = await new Promise(res => {
      let sudah = false;
      G.jawabQte = k => { if (!sudah) { sudah = true; res(k); } };
      isi.querySelector('.jawab').onclick = e => { const b = e.target.closest('button'); if (b) G.jawabQte(+b.dataset.j); };
      (async () => { while (!sudah) { const s = 1 - (G.t - mulai) / batas; const w = $('waktu'); if (w) w.style.width = Math.max(0, s) * 100 + '%'; if (s <= 0) { G.jawabQte(-1); break; } await tunggu(30); } })();
    });
    G.jawabQte = null;
    const benar = j >= 0 && q.opts[j] === q.ans; hasil.push(benar);
    tambahKombo(benar);   // benar +1 (maks 8), salah → 0
    isi.querySelectorAll('.jawab button').forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.ans) b.classList.add('ok'); else if (k === j) b.classList.add('no'); });
    $('umpan').className = 'umpan ' + (benar ? 'benar' : 'salah');
    $('umpan').textContent = benar ? (G.kombo >= KOMBO_MAKS ? `Kena! Kombo penuh ×${KOMBO_MAKS}: ULTIMATE siap setelah lompatan benar berikutnya.` : `Kena! Kombo ${G.kombo}.`) : (j < 0 ? 'Waktu habis. ' : 'Goblin menghindar. ') + q.why + ' Kombo kembali ke 0.';
    const xDekat = G.gob.x - (S().jarak || 1.15);
    if (xDekat - G.hero.x > 0.3) await dashTebas(xDekat);   // jarak masih jauh: dash tebas menutup celah (kena = akhir dash)
    else { main(G.hero, SERANGAN_PENDEKAR[i % 4]); await tunggu(benar ? TEBAS_KENA : 250); }
    if (benar) {
      G.hpG -= KENA_TEBAS; perbaruiHp();
      main(G.gob, G.hpG <= 0 ? 'g_tumbang' : 'g_kena'); G.gob.putih = G.t + 90; G.gob.dorong = 0.25;
      G.efek.push({ x: G.gob.x - 0.15, y: G.gob.y + 0.6, t: G.t, warna: '#ffe9a0' });
      G.angka.push({ x: G.gob.x, y: G.gob.y + 1.4, t: G.t, teks: '−' + KENA_TEBAS, warna: '#ffe45c' });
      G.goyang = G.t + 110;
      if (G.hpG <= 0) { await tunggu(1500); return menang(); }
    } else main(G.gob, 'g_hindar');
    await tunggu(benar ? 900 : 1500 + (j < 0 ? 300 : 0));
    main(G.hero, 'diam'); if (G.gob.anim !== 'g_tumbang') main(G.gob, 'g_siaga');
    G.gob.dorong = 0;
  }
  // goblin mundur, serangan berikutnya
  isi.innerHTML = `<p class="judulS">${hasil.filter(Boolean).length}/4 tebasan kena</p><p class="umpan">${namaMusuh()} melompat mundur dan bersiap lagi…</p>`;
  main(G.gob, 'g_hindar');
  await tunggu(900);
  serangBerikutnya();
}
async function serangBerikutnya() {
  if (typeof cekFaseBos === 'function' && await cekFaseBos()) return;   // Goblin Shaman: pindah ke fase magic di 50%
  await geser(daftar()[(G.idx + 1) % daftar().length], { gerak: lompatMundur });
  tampilRencana();
}
/* Perpindahan bersambung antar serangan (tanpa layar hitam): musuh berpindah dengan caranya sendiri (o.gerak),
   sementara kamera (latar, grid, batu) bergeser sampai pendekar berdiri di titik pijak serangan berikutnya nx.
   Setelah itu koordinat dijangkar ulang (titik pijak kembali ke angka di soal) dan posisi baru musuh ditandai lingkaran rune. */
async function geser(nx, o = {}) {
  G.mode = 'pindah'; G.jejak = null; G.jejakLama = null; G.gelombang = [];
  const h = G.hero, [x0, y0] = nx.titik[0];
  main(h, 'diam'); h.hadap = 1;
  const dx = h.x - x0, ms = Math.abs(dx) < 0.05 ? 0 : 450 + Math.abs(dx) * 90;
  G.pan = { dx, nx };
  const tugas = o.gerak ? o.gerak(dx + nx.gx, Math.max(ms, 500), nx) : null;
  const m = G.t;
  while (G.t - m < ms) {
    const u = (G.t - m) / ms, e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
    G.kam = dx * e; G.gridA = Math.abs(1 - 2 * u) ** 0.7;
    await tunggu(16);
  }
  if (tugas) await tugas;
  // jangkar ulang ke koordinat serangan berikutnya
  G.latarX += dx; G.kam = 0; G.pan = null; G.gridA = 1; latar = null;
  const hy = h.y;
  if (o.ganti) o.ganti(); else G.idx++;
  G.opsi = null; G.labelMagic = false;
  tempatkan();
  if (o.sesudah) await o.sesudah();
  G.rune = { t: G.t, x: G.gob.x, y: G.gob.y };
  if (Math.abs(hy - y0) > 0.05) { h.y = hy; await majuKe(x0, y0); }   // naik/turun batu di titik pijak baru
}
/* Cara pindah bawaan: musuh melompat mundur (g_hindar) ke posisi barunya. */
async function lompatMundur(xb, ms, nx) {
  const go = G.gob, xa = go.x, ya = go.y, yb = (() => { let y = 0; for (const [a, b, t] of nx.batu) if (nx.gx >= a && nx.gx <= b) y = Math.max(y, t); return y; })(), m = G.t;
  main(go, 'g_hindar');
  while (G.t - m < ms) { const u = (G.t - m) / ms, e = 1 - (1 - u) ** 2; go.x = xa + (xb - xa) * e; go.y = ya + (yb - ya) * e + Math.sin(u * Math.PI) * 0.4; await tunggu(16); }
  go.x = xb; go.y = yb;
}
const namaMusuh = () => G.musuh === 'shaman' ? 'Goblin Shaman' : 'Goblin';

/* ---------- Akhir ---------- */
function layarAkhir(judul, teks) {
  G.mode = 'akhir';
  isi.innerHTML = `<div class="selesai"><h2>${judul}</h2><p class="ket">${teks}</p>
    <button class="play" id="ulang" type="button">Main lagi</button><a class="linkbtn" href="../index.html">Kembali ke perkemahan</a></div>`;
  $('ulang').onclick = mulaiBaru;
}
function menang() { main(G.hero, 'diam'); if (typeof menangBos === 'function' && menangBos()) return; layarAkhir('Goblin Petarung tumbang!', 'Kamu memakai tanda dan besar <b>a</b> untuk mengatur lompatan. Ini versi uji coba, kemajuan belum disimpan.'); }
function kalah() { if (typeof kalahBos === 'function' && kalahBos()) return; layarAkhir('Pendekar tumbang', 'Ingat: a negatif = bukit (lompat). Makin besar nilai mutlak a, makin sempit lengkungnya. Coba lagi!'); }
function mulaiBaru() {
  Object.assign(G, { musuh: 'goblin', daftar: null, fase: '', hpMaks: HP_G, labelMagic: false, idx: 0, hpP: HP_P, hpG: HP_G, opsi: null, salah: [], pilih: -1, efek: [], angka: [], jejakLama: null, jejakSalah: null, kombo: 0, ult: null, impact: null, kam: 0, pan: null, gridA: 1, rune: null });
  G.hero.paksa = null; G.hero.alpha = 1;
  if (typeof perbaruiKombo === 'function') perbaruiKombo();
  if (typeof namaHp === 'function') namaHp();
  perbaruiHp(); tempatkan(); tampilRencana();
}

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
  // tinggi pendekar ≈ 1,3 satuan. Piksel rinci (goblin) = px/2, jadi px dibulatkan ke bilangan genap agar keduanya tetap tajam.
  const pr = sk * 1.3 / 68; px = pr >= 1 ? 2 * Math.round(pr) : 2 * pr;
  latar = null;
}
const SX = x => ox + (x - G.kam) * sk, SY = y => oy - y * sk;
addEventListener('resize', ukur);
/* Latar hutan perbatasan (ChatGPT, dibedah jadi 4 lapisan, skala 1/2 dari gambar asli: 1 piksel seni ≈ 2,25 px).
   Permukaan tanah lapisan "tanah" ada di baris 17 → disejajarkan dengan y = 0. */
const LATAR = {};
for (const n of ['langit', 'pohon-jauh', 'pohon-dekat', 'tanah']) { LATAR[n] = new Image(); LATAR[n].src = 'sprite/latar-' + n + '.png'; LATAR[n].onload = () => { latar = null; }; }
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
    ubin(L.tanah, y0 - PERMUKAAN * bs, 1),
  ].filter(Boolean);
  return { W, H, d, lp };
}
function tempelLatar(b) {
  const geserPx = (G.latarX + G.kam) * sk;
  b.drawImage(lapis.d, 0, 0);
  for (const l of lapis.lp) b.drawImage(l.c, -Math.round(((geserPx * l.paralaks) % l.dw + l.dw) % l.dw), l.y);
}
function buatLatar() {   // komposit tetap (dipakai saat kamera diam)
  lapis = buatLapis();
  if (!latarC || latarC.width !== W || latarC.height !== H) { latarC = document.createElement('canvas'); latarC.width = W; latarC.height = H; }
  tempelLatar(latarC.getContext('2d'));
  return latarC;
}
function grid() {
  if (G.gridA <= 0.02) return;
  g.save(); g.globalAlpha = G.gridA;
  const K = Math.floor(G.kam);
  g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = Math.max(1, DPR);
  g.beginPath();
  for (let x = Math.ceil(XMIN) + K; x <= XMAKS + K + 1; x++) { g.moveTo(SX(x), SY(YMIN)); g.lineTo(SX(x), SY(YMAKS)); }
  for (let y = Math.ceil(YMIN); y <= YMAKS; y++) { g.moveTo(SX(XMIN + G.kam), SY(y)); g.lineTo(SX(XMAKS + G.kam), SY(y)); }
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.moveTo(SX(0), SY(YMIN)); g.lineTo(SX(0), SY(YMAKS)); g.stroke();
  // angka sumbu kecil dan redup, supaya label koordinat titik yang menonjol
  g.fillStyle = 'rgba(255,255,255,.82)'; g.font = `500 ${Math.round(Math.max(9 * DPR, sk * 0.21))}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top';
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2.5 * DPR; g.lineJoin = 'round';
  const tulis = (t, x, y) => { g.strokeText(t, x, y); g.fillText(t, x, y); };
  for (let x = Math.ceil(XMIN) + K; x <= XMAKS + K + 1; x++) tulis(x < 0 ? '−' + -x : String(x), SX(x), SY(0) + sk * 0.08);
  g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let y = 1; y <= YMAKS; y++) tulis(String(y), SX(0) - sk * 0.08, SY(y));
  g.restore();
}
function batu(Sx) {
  for (const [a, b, h] of Sx.batu) {
    const x = SX(a), y = SY(h), w = SX(b) - x, hh = SY(0) - y, p = Math.max(2, Math.round(px));
    g.fillStyle = '#6d6a72'; g.fillRect(x, y, w, hh);
    g.fillStyle = '#8d8a94'; g.fillRect(x, y, w, p * 2);
    g.fillStyle = '#4b4851'; g.fillRect(x, y, p, hh); g.fillRect(x + w - p, y, p, hh);
    g.fillStyle = '#5b8a3c'; g.fillRect(x, y - p, w, p);
  }
}
function titik(Sx) {
  g.save(); g.font = `700 ${Math.round(Math.max(12 * DPR, sk * 0.3))}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textBaseline = 'bottom';
  for (const [i, [x, y, nama]] of Sx.titik.entries()) {
    if (Sx.magic && i === 2) continue;
    const r = sk * 0.11;
    g.fillStyle = '#e8c040'; g.strokeStyle = '#000'; g.lineWidth = Math.max(2, DPR * 1.5);
    g.beginPath(); g.arc(SX(x), SY(y), r, 0, 7); g.fill(); g.stroke();
    // puncak: tepat di atas titik; titik lain: di bawah titik (di tanah: di bawah angka sumbu; di batu: menempel sisi batu)
    if (nama === 'puncak') tulisPotong(potongTitik([x, y]), SX(x), SY(y) - r * 1.9, true);
    else if (!Sx.magic || G.labelMagic) tulisPotong(potongTitik([x, y]), SX(x), y === 0 ? SY(0) + sk * 0.34 : SY(y) + r * 1.7, false);
  }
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
/* Gelombang tebasan (ChatGPT): 13 frame 62×38, jangkar dasar depan (7, 38), menghadap kiri.
   0–3 muncul (60 ms), 4–8 meluncur (dipakai 4–6 berulang, 80 ms), 9–12 pecah (70 ms). */
const GEL = { img: new Image(), w: 62, h: 38, ax: 7, ay: 38 };
GEL.img.src = 'sprite/gelombang.png';
function frameGelombang(w) {
  const u = G.t - w.t0;
  if (w.pecah != null) return Math.min(12, 9 + Math.floor((G.t - w.pecah) / 70));
  if (u < 240) return Math.floor(u / 60);
  return 4 + Math.floor((u - 240) / 80) % 3;
}
function gelombang(w) {
  if (!GEL.img.naturalWidth) return;
  const f = frameGelombang(w), x = Math.round(SX(w.x)), y = Math.round(SY(w.y));
  g.drawImage(G.musuh === 'shaman' && typeof gelombangUngu === 'function' ? gelombangUngu() : GEL.img, f * GEL.w, 0, GEL.w, GEL.h, x - GEL.ax * px, y - GEL.ay * px, GEL.w * px, GEL.h * px);
}
function gambar() {
  if (!W) ukur();
  if (!latar) latar = buatLatar();
  g.imageSmoothingEnabled = false;
  g.save();
  if (G.goyang > G.t) g.translate((Math.random() - 0.5) * sk * 0.08, (Math.random() - 0.5) * sk * 0.08);
  if (G.kam) tempelLatar(g); else g.drawImage(latar, 0, 0);   // kamera bergeser: tempel lapisan langsung
  const Sx = S();
  batu(Sx);
  if (G.pan) { const k = G.kam; G.kam = k - G.pan.dx; batu(G.pan.nx); G.kam = k; }   // batu serangan berikutnya masuk dari kanan
  grid();
  rune();
  if (G.mode === 'rencana' || G.mode === 'aksi') titik(Sx);
  if (G.jejakLama) gambarJejak(G.jejakLama, 'rgba(255,110,90,0.8)');
  if (G.jejak) gambarJejak(G.jejak, G.jejak.benar ? 'rgba(255,228,92,0.9)' : 'rgba(255,110,90,0.9)');
  // goblin
  const go = G.gob, kg = typeof kunciMusuh === 'function' ? kunciMusuh(go.anim) : go.anim, sg = STRIP[kg], fg = frameDari(sg, G.t - go.t0);
  if (typeof magicBelakang === 'function') magicBelakang();
  const gx = go.x; go.x = gx + go.dorong * Math.max(0, 1 - (G.t - go.t0) / 300);
  if (go.alpha != null && go.alpha < 1) { g.save(); g.globalAlpha = Math.max(0, go.alpha); sprite(go, kg, fg, go.hadap || 1); g.restore(); } else sprite(go, kg, fg, go.hadap || 1);
  go.x = gx;
  // pendekar
  if (typeof ultBelakang === 'function') ultBelakang();
  const he = G.hero;
  let kunci = he.anim, fh;
  if (G.gerak && (he.anim === 'lompat' || he.anim === 'lompat_tebas')) { if (he.lariTanah) { kunci = 'jalan'; fh = frameDari(STRIP.jalan, G.t); } else fh = he.frame != null ? he.frame : frameDari(STRIP[kunci], G.t - he.t0); }
  else fh = frameDari(STRIP[kunci], G.t - he.t0);
  if ((kunci === 'lompat' || kunci === 'lompat_tebas') && !G.gerak && G.t - he.t0 >= STRIP[kunci].total) { kunci = 'diam'; fh = frameDari(STRIP.diam, G.t); }
  if (he.paksa) { kunci = he.paksa.kunci; fh = he.paksa.f; }   // frame ultimate diatur langsung
  if (he.alpha != null && he.alpha < 1) { g.save(); g.globalAlpha = Math.max(0, he.alpha); sprite(he, kunci, fh, he.hadap); g.restore(); }
  else sprite(he, kunci, fh, he.hadap);
  if (typeof ultDepan === 'function') ultDepan();
  for (const w of G.gelombang) gelombang(w);
  if (typeof magicDepan === 'function') magicDepan();
  // percikan
  for (const e of G.efek) {
    const s = (G.t - e.t) / 260; if (s > 1) continue;
    g.save(); g.strokeStyle = e.warna; g.lineWidth = Math.max(2, sk * 0.06); g.globalAlpha = 1 - s;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, r0 = sk * (0.1 + s * 0.3), r1 = sk * (0.25 + s * 0.55); g.beginPath(); g.moveTo(SX(e.x) + Math.cos(a) * r0, SY(e.y) + Math.sin(a) * r0); g.lineTo(SX(e.x) + Math.cos(a) * r1, SY(e.y) + Math.sin(a) * r1); g.stroke(); }
    g.restore();
  }
  for (const a of G.angka) {
    const s = (G.t - a.t) / 900; if (s > 1) continue;
    g.save(); g.globalAlpha = 1 - Math.max(0, s - 0.6) / 0.4; g.font = `700 ${Math.round(sk * 0.42)}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textAlign = 'center';
    const y = SY(a.y + s * 0.6); g.lineWidth = 4 * DPR; g.strokeStyle = '#000'; g.strokeText(a.teks, SX(a.x), y); g.fillStyle = a.warna; g.fillText(a.teks, SX(a.x), y); g.restore();
  }
  if (G.impact && G.t < G.impact.sampai && typeof ultImpact === 'function') ultImpact(w => {   // impact frame: siluet dua warna
    const s1 = (e, k, f, hd) => { const s = STRIP[k], p = px * (s.k || 1); g.save(); g.translate(Math.round(SX(e.x)), Math.round(SY(e.y))); if (hd < 0) g.scale(-1, 1); g.drawImage(kedip(s, f, w), -s.ax * p, -s.ay * p, s.w * p, s.h * p); g.restore(); };
    s1(go, kg, fg, go.hadap || 1); s1(he, kunci, fh, he.hadap);
  });
  g.restore();
  if (G.gelap) { g.fillStyle = 'rgba(15,29,33,0.85)'; g.fillRect(0, 0, W, H); }
}

/* ---------- Putaran ---------- */
let lalu = null;
function langkah(dt) {
  G.t += dt;
  // gelombang lepas tepat pada frame tebasan goblin
  if (G.lepasPada != null && G.t >= G.lepasPada) { G.gelombang.push({ x: G.xLepas, y: G.yTerbang != null ? G.yTerbang : tanah(G.xLepas), terbang: G.yTerbang != null, v: G.vGel, t0: G.t, pecah: null }); G.lepasPada = null; G.yTerbang = null; }
  for (const w of G.gelombang) {
    if (w.pecah != null) continue;
    const xb = w.x - w.v * dt / 1000 * (G.t - w.t0 < 240 ? 0.3 : 1);   // pelan saat muncul
    if (w.terbang) { w.x = xb; if (w.x < XMIN + 0.3) w.pecah = G.t; continue; }
    if (tanah(xb - 0.1) > w.y + 0.3) { w.pecah = G.t; continue; }      // menabrak batu → pecah
    w.x = xb; w.y = tanah(xb);                                         // turun dari tepi batu
    if (w.x < XMIN + 0.3) w.pecah = G.t;
  }
  G.gelombang = G.gelombang.filter(w => w.pecah == null || G.t - w.pecah < 290);
  perbaruiGerak();
  G.efek = G.efek.filter(e => G.t - e.t < 300); G.angka = G.angka.filter(a => G.t - a.t < 1000);
  const siap = G.tunggu.filter(w => G.t >= w.akhir); G.tunggu = G.tunggu.filter(w => G.t < w.akhir); siap.forEach(w => w.r());
}
function putar(now) {
  if (lalu != null) langkah(Math.min(50, now - lalu) * LAJU);
  lalu = now;
  gambar();
  requestAnimationFrame(putar);
}
// Untuk uji otomatis: majukan jam permainan tanpa menunggu waktu nyata.
window.__duel = { G, langkah, gambar, lompat, pilih, SERANGAN, S, tunggu };
ukur(); mulaiBaru();   // bos.js (dimuat terakhir) bisa langsung memulai Goblin Shaman lewat ?bos=1 / ?bos=magic
if (!Q.get('uji')) requestAnimationFrame(putar);   // ?uji=1: jam dimajukan dari luar lewat __duel.langkah
