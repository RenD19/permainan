/* =====================================================================
   SOAL · Level 1, bentuk akar y = a(x − p)(x − q)
   ---------------------------------------------------------------------
   Semua soal di tanah datar: p = tempat pendekar berdiri, q = kaki musuh.
   Satu pola = jarak akar D, nilai a, dan titik yang dilewati [dari p, y].
   Pola dipasang di bilangan bulat tempat pendekar berdiri, jadi angka
   lantai tidak pernah berganti di tengah pertarungan.
   jenis 'akar' : a diketahui, siswa mencari kedua akar (Goblin Archer)
   jenis 'a'    : kedua akar sama, siswa mencari a lewat celah di antara
                  gelombang dan jebakan (Goblin Petarung, shaman fase melee)
   jenis 'baca' : lintasan bola tergambar, siswa membaca akar dan satu titik
                  sihir: titiknya puncak; bola datang dari kanan atau kiri (sisi)
                  murka (selam): titiknya tangan shaman yang terbang, a > 0,
                  bola masuk tanah di q lalu muncul di kaki pendekar p
   p selalu akar kiri dan q akar kanan. kaki = akar tempat pendekar berdiri.
   ===================================================================== */
'use strict';
const TAHAP = {
  latihan: { jenis: 'akar', giliran: [[{ D: 3, a: -1/2, t: [1.5, 1.125] }, { D: 4, a: -1/2, t: [2, 2] }, { D: 5, a: -1/2, t: [2.5, 3.125] }, { D: 6, a: -1/2, t: [3, 4.5] }]] },
  archer: { jenis: 'akar', giliran: [[{ D: 4, a: -1/2, t: [2, 2] }], [{ D: 6, a: -1/2, t: [3, 4.5] }], [{ D: 5, a: -1/2, t: [2.5, 3.125] }]] },
  petarung: { jenis: 'a', giliran: [
    [{ D: 6, a: -1/3, t: [3, 3] }, { D: 6, a: -1/4, t: [2, 2] }],     // landai
    [{ D: 4, a: -1, t: [2, 4] }, { D: 4, a: -3/4, t: [2, 3] }],       // sedang
    [{ D: 3, a: -2, t: [1, 4] }, { D: 3, a: -3/2, t: [1, 3] }],       // sempit
  ] },
  melee: { jenis: 'a', giliran: [[   // titik sering di lereng, bukan di puncak
    { D: 4, a: -1/2, t: [2, 2] }, { D: 5, a: -1/2, t: [1, 2] }, { D: 6, a: -1/2, t: [2, 4] },
    { D: 5, a: -3/4, t: [1, 3] }, { D: 5, a: -1/3, t: [2, 2] }, { D: 3, a: -1, t: [1, 2] },
  ]] },
  sihir: { jenis: 'baca', giliran: [[
    { D: 8, a: -1/4 }, { D: 6, a: -1/3 }, { D: 4, a: -3/4 }, { D: 4, a: -1/2 }, { D: 2, a: -4 }, { D: 2, a: -3 },
  ]] },
  murka: { jenis: 'baca', giliran: [[
    { D: 2, a: 1, t: [3, 3] }, { D: 2, a: 1/2, t: [4, 4] }, { D: 3, a: 2/5, t: [5, 4] },
    { D: 4, a: 1/4, t: [6, 3] }, { D: 4, a: 1/3, t: [6, 4] }, { D: 4, a: 1/6, t: [6, 2] }, { D: 3, a: 1/2, t: [4, 2] },
  ]] },
  jatuh: { jenis: 'a', giliran: [[   // shaman tergeletak: lompati api arwah dengan a < 0
    { D: 4, a: -1/2, t: [2, 2] }, { D: 4, a: -3/4, t: [2, 3] }, { D: 5, a: -1/2, t: [3, 3] }, { D: 5, a: -1/3, t: [2, 2] }, { D: 6, a: -1/2, t: [4, 4] }, { D: 6, a: -1/3, t: [3, 3] },
    { D: 7, a: -1/4, t: [3, 3] }, { D: 7, a: -1/4, t: [4, 3] },
  ]] },
};
const DORONG = [1.5, 6.5];     // jauh pendekar terdorong ke belakang di antara dua giliran (satuan)
const X_SAMBUT = { 1: [7, 8], '-1': [1, 2, 3] };   // tempat shaman berdiri di fase sihir: sisi kanan (1) atau kiri (−1)
const X_SHAMAN_SIHIR = 8.3;    // sisi kanan bila akarnya terlalu dekat; juga tempat ia mendarat sebelum murka
const TANGAN_TERBANG = [0.75, 1.45];   // telapak shaman terbang dari bola di cakarnya: [ke kanan, ke bawah]

/* ---------- Format angka (koma desimal, minus asli, pecahan bertingkat) ---------- */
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
/* Tulisan matematika (sama di semua level): bilangan · bilangan memakai titik tengah, huruf dengan bilangan memakai kurung, tidak ada tanda ×.
   rapat: spasi di sekitar tanda hitung tidak boleh menjadi ganti baris. mat: rapat + variabel x dan y miring berkait (di luar tag HTML), dan *hal yang dicari* ditandai. */
const rapat = t => String(t).replace(/(?<=[\d)xy]|<\/span>) ([·:+−=]) (?=[(\d−?]|<span class="pc")/g, '\u00a0$1\u00a0').replace(/−(?=<span class="pc")/g, '−\u2060');
const mat = t => tandaiCari(rapat(t).replace(/<i class="v">.<\/i>|<[^>]*>|&\w+;|(?<![A-Za-z])[xy](?![A-Za-z])/g, m => m.length > 1 ? m : `<i class="v">${m}</i>`));
const faktor = r => Math.abs(r) < 1e-9 ? 'x' : `(x ${r > 0 ? '−' : '+'} ${angka(Math.abs(r))})`;
const kaliA = a => Math.abs(a - 1) < 1e-9 ? '' : Math.abs(a + 1) < 1e-9 ? '−' : angka(a);
function rumus({ a, p, q }) {   // HTML; akar nol ditulis lebih dulu: −½x(x − 4)
  const [f, s] = Math.abs(q) < 1e-9 && Math.abs(p) > 1e-9 ? [q, p] : [p, q];
  const kali = Math.abs(f) < 1e-9 && Math.abs(s) < 1e-9 ? 'x²' : faktor(f) + faktor(s);
  return `<span class="rm">y = ${kaliA(a)}${kali}</span>`;
}
const titikTeks = ([x, y]) => `(${angka(x)}${Number.isInteger(x) && Number.isInteger(y) ? ',' : ';'} ${angka(y)})`;   // titik koma bila ada pecahan
/* Potongan teks untuk kanvas: string biasa atau {n, d} (pecahan bertingkat). */
const potongAngka = v => { const p = pec(v); if (!p || p.d === 1) return [fmt(v)]; return [...(p.neg ? ['−'] : []), { n: String(p.n), d: String(p.d) }]; };
const potongTitik = ([x, y]) => ['(', ...potongAngka(x), Number.isInteger(x) && Number.isInteger(y) ? ', ' : '; ', ...potongAngka(y), ')'];
function potongRumus({ a, p, q }) {
  const f = r => Math.abs(r) < 1e-9 ? ['x'] : [`(x ${r > 0 ? '−' : '+'} `, ...potongAngka(Math.abs(r)), ')'];
  return ['y = ', ...(Math.abs(a + 1) < 1e-9 ? ['−'] : Math.abs(a - 1) < 1e-9 ? [] : potongAngka(a)), ...f(p), ...f(q)];
}

/* ---------- Menyusun soal ---------- */
const acak = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const kunciSoal = o => `${o.a.toFixed(3)}|${Math.min(o.p, o.q)}|${Math.max(o.p, o.q)}`;
const nilai = (o, x) => o.a * (x - o.p) * (x - o.q);
const TERPAKAI = new Set();    // persamaan yang sudah muncul dalam permainan ini

function pasangPola(tahap, P, p, sisi = 1) {
  const T = TAHAP[tahap], q = p + P.D, h = (p + q) / 2, k = -P.a * (P.D / 2) ** 2;
  const s = { tahap, jenis: T.jenis, a: P.a, p, q, h, k, magic: T.jenis === 'baca' };
  s.selam = s.magic && P.a > 0; s.api = tahap === 'jatuh';
  s.titik = P.t ? [p + P.t[0], P.t[1]] : [h, k];
  s.sisi = sisi; s.kaki = sisi > 0 ? p : q; s.gx = q;
  if (s.selam) { s.lepas = s.titik[0]; s.gx = s.titik[0] + TANGAN_TERBANG[0]; s.gy = s.titik[1] - TANGAN_TERBANG[1]; }
  else if (s.magic) {
    s.lepas = h + sisi * 0.4 * P.D;   // ujung lintasan yang digambar selama soal
    const L = X_SAMBUT[sisi].filter(x => sisi > 0 ? x >= q + 1 : x <= p - 1); s.gx = L.length ? acak(L)[0] : X_SHAMAN_SIHIR;
  }
  s.opsi = susunOpsi(s);
  return s;
}
/* Soal berikutnya. x = tempat pendekar sekarang (null = giliran pertama, bebas memilih tempat awal).
   Persamaan yang belum muncul selalu didahulukan; pendekar selalu terdorong ke belakang sejauh DORONG. */
function soalBaru(tahap, giliran, x = null, pMaks = null) {
  const T = TAHAP[tahap], magic = T.jenis === 'baca', L = [], sisi = tahap === 'sihir' && giliran % 2 ? -1 : 1;   // fase sihir: posisi bertukar tiap giliran
  for (const P of T.giliran[giliran % T.giliran.length]) {
    const batas = pMaks != null ? pMaks : sisi < 0 ? 8 - P.D : magic ? Math.min(2, P.t ? 7 - P.t[0] : 8 - P.D) : 8 - P.D;
    for (let p = sisi < 0 ? Math.max(2, 6 - P.D) : 0; p <= batas; p++) {
      if (x == null && !magic && p > 3) continue;
      if (x != null && !magic && (x - p < DORONG[0] || x - p > DORONG[1])) continue;
      L.push([P, p]);
    }
  }
  const baru = L.filter(([P, p]) => !TERPAKAI.has(kunciSoal({ a: P.a, p, q: p + P.D })));
  const terakhir = G.soal ? kunciSoal(G.soal) : '', cadang = L.filter(([P, p]) => kunciSoal({ a: P.a, p, q: p + P.D }) !== terakhir);
  const [P, p] = acak(baru.length ? baru : cadang.length ? cadang : L)[0];
  const s = pasangPola(tahap, P, p, sisi); TERPAKAI.add(kunciSoal(s));
  return s;
}
/* Lompatan ke shaman yang jatuh: pendekar tetap di p, akar kedua = bilangan bulat terdekat dari tempat jatuhnya. */
function soalJatuh(p, xJatuh) {
  const L = TAHAP.jatuh.giliran[0].filter(P => p + P.D <= 7), jarak = P => Math.abs(p + P.D - xJatuh), dekat = Math.min(...L.map(jarak));
  return pasangPola('jatuh', acak(L.filter(P => jarak(P) < dekat + 0.01))[0], p);
}

/* Empat pilihan: satu benar + pengecoh dari kesalahan umum. Jawaban benar tidak boleh punya ciri tetap (paling
   tengah, paling besar, paling mirip pilihan lain), supaya tidak bisa dipilih tanpa menghitung.
   'akar' : a sama, pasangan akar berbeda.
   'a'    : tiga nilai a bertanda benar (yang benar bisa terkecil, tengah, atau terbesar) + satu bertanda salah.
   'baca' : dua nilai a × dua pasang akar, jadi akar DAN a harus benar. */
function susunOpsi(s) {
  const { a, p, q, h } = s, benar = { a, p, q, benar: true };
  if (s.jenis === 'akar') {
    const L = [benar], tambah = o => { if (L.length < 4 && Math.abs(o.p - o.q) > 1e-9 && !L.some(b => kunciSoal(b) === kunciSoal(o))) L.push(o); };
    tambah({ a, p: -p || 0, q: -q, alasan: 'tanda-akar' });
    tambah({ a, p, q: h, alasan: 'puncak' });
    tambah({ a, p, q: Math.random() < 0.5 && q < 8 ? q + 1 : q - 1, alasan: 'meleset' });
    tambah({ a, p, q: q - 1, alasan: 'meleset' });
    return acak(L);
  }
  const { rendah, tinggi } = pengecohA(s), t = Math.sign(a);
  if (s.jenis === 'a') {
    const urut = Math.min(Math.floor(Math.random() * 3), rendah.length);   // banyaknya pilihan yang lebih landai daripada jawaban
    const L = [...rendah.slice(0, urut), ...tinggi.slice(0, 2 - urut)], m = acak([Math.abs(a), ...L.map(c => c.m)])[0];
    return acak([benar, ...L.map(c => ({ a: t * c.m, p, q, alasan: c.alasan })), { a: -t * m, p, q, alasan: 'tanda-a' }]);
  }
  const c = acak([rendah[0], tinggi[0]].filter(Boolean))[0], tanda = Math.random() < (s.selam ? 0.5 : 0.35);
  const a2 = tanda ? -a : t * c.m, geser = acak([[p, q + 1], [p, q - 1], [p + 1, q]].filter(([x, y]) => x !== y))[0];
  const [p2, q2] = p > 0 && Math.random() < 0.5 ? [-p, -q] : geser;
  return acak([benar, { a: a2, p, q, alasan: tanda ? 'tanda-a' : c.alasan }, { a, p: p2, q: q2, alasan: p2 < 0 ? 'tanda-akar' : 'meleset' }, { a: a2, p: p2, q: q2, alasan: 'akar-dan-a' }]);
}
/* Besar a yang keliru, dibagi: lebih landai dan lebih curam daripada jawaban. Kesalahan umum didahulukan (hanya satu
   kurung, terbalik, lupa membagi dua); kelipatan sederhana hanya mengisi bila kurang. */
function pengecohA(s) {
  const m = Math.abs(s.a), [tx, ty] = s.titik, sah = d => ([b]) => b <= 8 && pec(b) && pec(b).d <= d;
  const umum = acak([[ty / Math.abs(tx - s.p), 'satu-kurung'], [ty / Math.abs(s.q - tx), 'satu-kurung'], [1 / m, 'terbalik'], [2 * m, 'ganda'], [m / 2, 'separuh']]);
  const isi = acak([1.5, 3, 4, 2 / 3, 1 / 3, 1 / 4].map(k => [k * m, 'kelipatan'])), L = [];
  for (const [b, alasan] of [...umum.filter(sah(8)), ...isi.filter(sah(8)), ...umum.filter(sah(12)), ...isi.filter(sah(12))]) if (!L.some(c => Math.abs(c.m - b) < 1e-6)) L.push({ m: b, alasan });
  return { rendah: L.filter(c => c.m / m < 0.85), tinggi: L.filter(c => c.m / m > 1.2) };
}

/* ---------- Akibat sebuah persamaan (dipakai pilihan ganda maupun ketik sendiri) ---------- */
function akibat(o, s) {
  const sama = (x, y) => Math.abs(x - y) < 1e-6;
  if (o.benar || (sama(o.a, s.a) && ((sama(o.p, s.p) && sama(o.q, s.q)) || (sama(o.p, s.q) && sama(o.q, s.p))))) return { jenis: 'benar', r: s.q };
  const r = sama(o.p, s.p) ? o.q : sama(o.q, s.p) ? o.p : null;   // akar yang lain
  if (r === null) return { jenis: 'diam', sebab: 'akar' };        // lintasan tidak berangkat dari kaki pendekar
  if (o.a > 0) return { jenis: 'diam', sebab: 'lembah' };
  if (r <= s.p) return { jenis: 'diam', sebab: 'akar' };
  if (s.jenis === 'a') {
    const [tx, ty] = s.titik, y = tx < r ? nilai(o, tx) : 0;
    if (y < ty - 0.05) return { jenis: 'gelombang', r };
    if (y > ty + 0.05) return { jenis: 'jebakan', r };
  }
  if (s.magic) return { jenis: 'salah', r };
  return { jenis: r < s.q ? 'pendek' : r > s.q ? 'jauh' : 'benar', r };
}
/* Penjelasan setelah salah: akibat yang terlihat, lalu substitusinya. */
function alasanSalah(o, s) {
  const A = akibat(o, s), [tx, ty] = s.titik, y = nilai(o, tx), y0 = nilai(o, s.p);
  if (s.magic) {
    if (s.selam && o.a < 0) return 'Nilai a negatif membuat bukit, padahal lintasan bola ini turun ke dalam tanah lalu naik lagi.';
    if (!s.selam && o.a > 0) return 'Nilai a positif membuat lembah, padahal bola arwah melengkung seperti bukit.';
    if (Math.abs(nilai(o, s.p)) > 0.05 || Math.abs(nilai(o, s.q)) > 0.05) return `Pilihanmu memotong lantai di x = ${angka(o.p)} dan x = ${angka(o.q)}. Lihat lagi di mana bola menyentuh lantai.`;
    return `Di x = ${angka(tx)} pilihanmu setinggi ${angka(y)}, padahal ${s.selam ? 'bola dilempar dari ketinggian' : 'puncak bola setinggi'} ${angka(ty)}.`;
  }
  if (A.sebab === 'lembah') return 'Nilai a positif membuat lembah, jadi kakimu tidak bisa lepas dari tanah.';
  if (A.sebab === 'akar') return `Di x = ${angka(s.p)} pilihanmu bernilai y = ${angka(y0)}, bukan 0, jadi lompatanmu tidak berangkat dari kakimu.`;
  if (A.jenis === 'gelombang') return `Di x = ${angka(tx)} lompatanmu hanya setinggi ${angka(y)}, padahal celahnya di y = ${angka(ty)}. Kamu ${s.api ? 'tersambar api arwah' : 'tersapu gelombang'}.`;
  if (A.jenis === 'jebakan') return `Di x = ${angka(tx)} lompatanmu setinggi ${angka(y)}, padahal celahnya di y = ${angka(ty)}. Kamu terlalu tinggi dan terbentur.`;
  return `Lompatanmu mendarat di x = ${angka(A.r)}, padahal musuh berdiri di x = ${angka(s.q)}.`;
}

/* ---------- Petunjuk Nenek (tidak pernah memuat jawaban) ----------
   1 = arah berpikir, 2 = substitusi sudah dipasang, 3 = contoh lengkap dengan angka lain. */
function petunjuk(s, tingkat) {
  const [tx, ty] = s.titik, kr = (x, r) => `(${angka(x)} − ${angka(r)})`;
  const lain = L => L.find(c => Math.abs(c.a - s.a) > 1e-6 && !(c.p === s.p && c.q === s.q)) || L[0];
  if (s.jenis === 'akar') {
    if (tingkat === 1) return 'Di angka berapa kakimu sekarang? Itu akar pertamamu.';
    if (tingkat === 2) return 'Akar pertama = tempatmu berdiri, akar kedua = kaki musuh. Akar 3 ditulis (x − 3).';
    const c = [{ p: 1, q: 4 }, { p: 2, q: 5 }].find(c => c.p !== s.p);
    return `Contoh: melompat dari ${c.p} ke ${c.q} ditulis ${rumus({ a: s.a, ...c })}.`;
  }
  if (s.jenis === 'a') {
    if (tingkat === 1) return `Lompatanmu harus melewati celah ${titikTeks(s.titik)}. Masukkan angka itu ke x dan y.`;
    if (tingkat === 2) return `Coba hitung: <span class="rm">${angka(ty)} = a${kr(tx, s.p)}${kr(tx, s.q)}</span>. Berapa *nilai a*?`;
    const c = lain([{ p: 1, q: 5, x: 3, y: 4, n: -4, a: -1 }, { p: 0, q: 4, x: 2, y: 2, n: -4, a: -1/2 }, { p: 2, q: 5, x: 3, y: 4, n: -2, a: -2 }]);
    return `Contoh: dari ${c.p} ke ${c.q} lewat (${c.x}, ${c.y}). <span class="rm">${c.y} = a(${c.x} − ${c.p})(${c.x} − ${c.q}) = ${fmt(c.n)}a</span>, jadi <span class="rm">a = ${angka(c.a)}</span>.`;
  }
  if (s.selam) {
    if (tingkat === 1) return 'Bola masuk tanah di satu angka dan muncul di kakimu. Lengkungnya terbuka ke atas atau ke bawah?';
    if (tingkat === 2) return `Setelah akarnya ketemu, pakai titik di tangan shaman: <span class="rm">${angka(ty)} = a(${angka(tx)} − p)(${angka(tx)} − q)</span>.`;
    const c = lain([{ p: 1, q: 3, x: 4, y: 3, n: 3, a: 1 }, { p: 0, q: 2, x: 4, y: 4, n: 8, a: 1/2 }]);
    return `Contoh: akar ${c.p} dan ${c.q}, lewat (${c.x}, ${c.y}). <span class="rm">${c.y} = a(${c.x} − ${c.p})(${c.x} − ${c.q}) = ${fmt(c.n)}a</span>, jadi <span class="rm">a = ${angka(c.a)}</span>.`;
  }
  if (tingkat === 1) return G.giliran === 0 ? 'Lintasan bola menyentuh lantai di dua angka. Itulah kedua akarnya.' : 'Satu akar ada di kakimu, dan puncak ada tepat di tengah kedua akar.';
  if (tingkat === 2) return `Setelah akarnya ketemu, pakai puncaknya: <span class="rm">${angka(ty)} = a(${angka(tx)} − p)(${angka(tx)} − q)</span>.`;
  const c = lain([{ p: 1, q: 5, x: 3, y: 4, n: -4, a: -1 }, { p: 0, q: 6, x: 3, y: 3, n: -9, a: -1/3 }]);
  return `Contoh: akar ${c.p} dan ${c.q}, puncak (${c.x}, ${c.y}). <span class="rm">${c.y} = a(${c.x} − ${c.p})(${c.x} − ${c.q}) = ${fmt(c.n)}a</span>, jadi <span class="rm">a = ${angka(c.a)}</span>.`;
}
