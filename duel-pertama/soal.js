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
   jenis 'baca' : lintasan bola tergambar, siswa membaca akar dan puncak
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
    { D: 8, a: -1/8 }, { D: 6, a: -1/2 }, { D: 5, a: -4/5 }, { D: 5, a: -2/5 }, { D: 3, a: -2 }, { D: 3, a: -1 },
  ]] },
};
const DORONG = [1.5, 6.5];     // jauh pendekar terdorong ke belakang di antara dua giliran (satuan)
const X_SHAMAN_SIHIR = 8.3;    // tempat shaman berdiri di fase sihir dan murka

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

function pasangPola(tahap, P, p) {
  const T = TAHAP[tahap], q = p + P.D, h = (p + q) / 2, k = -P.a * (P.D / 2) ** 2;
  const s = { tahap, jenis: T.jenis, a: P.a, p, q, h, k, magic: T.jenis === 'baca' };
  s.titik = s.magic ? [h, k] : [p + P.t[0], P.t[1]];
  s.gx = s.magic ? X_SHAMAN_SIHIR : q;
  if (s.magic) s.lepas = h + 0.8 * (h - p);   // tempat bola arwah muncul
  s.opsi = susunOpsi(s);
  return s;
}
/* Soal berikutnya. x = tempat pendekar sekarang (null = giliran pertama, bebas memilih tempat awal).
   Persamaan yang belum muncul selalu didahulukan; pendekar selalu terdorong ke belakang sejauh DORONG. */
function soalBaru(tahap, giliran, x = null, pMaks = null) {
  const T = TAHAP[tahap], magic = T.jenis === 'baca', L = [];
  for (const P of T.giliran[giliran % T.giliran.length]) {
    const batas = pMaks != null ? pMaks : magic ? Math.min(2, 9 - P.D) : 8 - P.D;
    for (let p = 0; p <= batas; p++) {
      if (x == null && !magic && p > 3) continue;
      if (x != null && !magic && (x - p < DORONG[0] || x - p > DORONG[1])) continue;
      L.push([P, p]);
    }
  }
  const baru = L.filter(([P, p]) => !TERPAKAI.has(kunciSoal({ a: P.a, p, q: p + P.D })));
  const terakhir = G.soal ? kunciSoal(G.soal) : '', cadang = L.filter(([P, p]) => kunciSoal({ a: P.a, p, q: p + P.D }) !== terakhir);
  const [P, p] = acak(baru.length ? baru : cadang.length ? cadang : L)[0];
  const s = pasangPola(tahap, P, p); TERPAKAI.add(kunciSoal(s));
  return s;
}

/* Empat pilihan: satu benar + pengecoh dari kesalahan umum. */
function susunOpsi(s) {
  const { a, p, q, h } = s, benar = { a, p, q, benar: true }, L = [benar];
  const tambah = o => { if (L.length < 4 && Math.abs(o.p - o.q) > 1e-9 && !L.some(b => kunciSoal(b) === kunciSoal(o))) L.push(o); };
  if (s.jenis === 'akar') {
    tambah({ a, p: -p || 0, q: -q, alasan: 'tanda-akar' });
    tambah({ a, p, q: h, alasan: 'puncak' });
    tambah({ a, p, q: Math.random() < 0.5 && q < 8 ? q + 1 : q - 1, alasan: 'meleset' });
    tambah({ a, p, q: q - 1, alasan: 'meleset' });
  } else {
    const [tx, ty] = s.titik, u = tx - p, v = q - tx;   // kesalahan umum: hanya satu kurung, terbalik, lupa membagi dua
    const calon = [[-ty / u, 'satu-kurung'], [-ty / v, 'satu-kurung'], [1 / a, 'terbalik'], [2 * a, 'ganda'], [a / 2, 'separuh']]
      .filter(([b]) => Math.abs(b) <= 8 && pec(b) && pec(b).d <= 8 + (s.tahap === 'murka' ? 8 : 0));
    const tinggi = calon.filter(([b]) => b / a > 1.2), rendah = calon.filter(([b]) => b / a < 0.85);
    tambah({ a: -a, p, q, alasan: 'tanda-a' });
    if (s.jenis === 'baca') tambah({ a, p: -p || 0, q: -q, alasan: 'tanda-akar' });
    // tepat satu pilihan terlalu tinggi (menabrak jebakan), sisanya terlalu rendah (tersapu gelombang)
    const [b, al] = s.jenis === 'baca' ? acak([tinggi[0], rendah[0]].filter(Boolean))[0] : tinggi[0];
    tambah({ a: b, p, q, alasan: al });
    for (const [c, al2] of rendah) tambah({ a: c, p, q, alasan: al2 });
  }
  return acak(L);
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
    if (o.a > 0) return 'a positif membuat lembah, padahal bola arwah melengkung seperti bukit.';
    if (Math.abs(nilai(o, s.p)) > 0.05 || Math.abs(nilai(o, s.q)) > 0.05) return `Pilihanmu memotong lantai di x = ${angka(o.p)} dan x = ${angka(o.q)}. Lihat lagi di mana bola menyentuh lantai.`;
    return `Di x = ${angka(tx)} pilihanmu setinggi ${angka(y)}, padahal puncak bola setinggi ${angka(ty)}.`;
  }
  if (A.sebab === 'lembah') return 'a positif membuat lembah, jadi kakimu tidak bisa lepas dari tanah.';
  if (A.sebab === 'akar') return `Di x = ${angka(s.p)} pilihanmu bernilai y = ${angka(y0)}, bukan 0, jadi lompatanmu tidak berangkat dari kakimu.`;
  if (A.jenis === 'gelombang') return `Di x = ${angka(tx)} lompatanmu hanya setinggi ${angka(y)}, padahal celahnya di y = ${angka(ty)}. Kamu tersapu gelombang.`;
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
    if (tingkat === 2) return `Coba hitung: <span class="rm">${angka(ty)} = a${kr(tx, s.p)}${kr(tx, s.q)}</span>. Berapa a?`;
    const c = lain([{ p: 1, q: 5, x: 3, y: 4, n: -4, a: -1 }, { p: 0, q: 4, x: 2, y: 2, n: -4, a: -1/2 }, { p: 2, q: 5, x: 3, y: 4, n: -2, a: -2 }]);
    return `Contoh: dari ${c.p} ke ${c.q} lewat (${c.x}, ${c.y}). <span class="rm">${c.y} = a(${c.x} − ${c.p})(${c.x} − ${c.q}) = ${fmt(c.n)}a</span>, jadi <span class="rm">a = ${angka(c.a)}</span>.`;
  }
  if (tingkat === 1) return 'Lintasan bola menyentuh lantai di dua angka. Itulah kedua akarnya.';
  if (tingkat === 2) return `Setelah akarnya ketemu, pakai puncaknya: <span class="rm">${angka(ty)} = a(${angka(tx)} − p)(${angka(tx)} − q)</span>.`;
  const c = lain([{ p: 1, q: 5, x: 3, y: 4, n: -4, a: -1 }, { p: 0, q: 6, x: 3, y: 3, n: -9, a: -1/3 }]);
  return `Contoh: akar ${c.p} dan ${c.q}, puncak (${c.x}, ${c.y}). <span class="rm">${c.y} = a(${c.x} − ${c.p})(${c.x} − ${c.q}) = ${fmt(c.n)}a</span>, jadi <span class="rm">a = ${angka(c.a)}</span>.`;
}
