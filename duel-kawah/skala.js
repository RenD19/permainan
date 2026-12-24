/* Mesin skala Origin Stone (Level 4). Mencari nilai satu kotak supaya a, b, dan c semua bilangan bulat.
   Lengkung disimpan dalam KOTAK: [A, B, C] untuk y = Ax² + Bx + C, tiap angka pecahan [pembilang, penyebut] atau bilangan bulat.
   Bila 1 kotak = sx satuan mendatar dan sy satuan tegak, persamaannya menjadi
     a = A·sy / sx²     b = B·sy / sx     c = C·sy
   Jadi untuk sx berapa pun selalu ada sy terkecil yang membuat ketiganya bulat; semua kelipatan sy itu juga bulat. */
'use strict';
const Skala = (() => {
  const fpb = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const kpk = (a, b) => a / fpb(a, b) * b;
  const pecah = v => { const [n, d] = Array.isArray(v) ? v : [v, 1], f = fpb(n, d) * Math.sign(d); return [n / f, d / f]; };
  const kali = (p, q) => { const [a, b] = pecah(p), [c, d] = pecah(q); return pecah([a * c, b * d]); };
  const jumlah = (p, q) => { const [a, b] = pecah(p), [c, d] = pecah(q); return pecah([a * d + c * b, b * d]); };
  /* Lengkung kotak dari puncak (p, q) dan satu titik lain (x, y). */
  const dariPuncak = (p, q, x, y) => { const t = jumlah(x, kali(-1, p)), d = kali(t, t), A = kali(jumlah(y, kali(-1, q)), [d[1], d[0]]); return [A, kali(kali(-2, A), p), jumlah(q, kali(A, kali(p, p)))]; };
  /* sy terkecil yang membuat semua lengkung bulat pada sx ini. */
  const syTerkecil = (lengkung, sx) => lengkung.reduce((m, [A, B, C]) => [[A, sx * sx], [B, sx], [C, 1]].reduce((k, [v, s]) => { const [n, d] = pecah(v); return n ? kpk(k, d * s / fpb(n, d * s)) : k; }, m), 1);
  const terapkan = ([A, B, C], sx, sy) => [kali(A, [sy, sx * sx]), kali(B, [sy, sx]), kali(C, sy)].map(([n, d]) => n / d);
  /* Semua pasangan skala yang bulat dan masih dalam batas, dari angka paling kecil.
     o.sx, o.sy: daftar kelipatan yang boleh dipakai (sy kosong = semua kelipatan). o.maks: batas |a|, |b|, |c|. */
  function cari(lengkung, { sx = [1, 2, 3, 4, 5, 10], sy = null, maks = [10, 40, 400], syMaks = 200 } = {}) {
    const L = []; for (const x of sx) { const m = syTerkecil(lengkung, x);
      for (let y = m; y <= syMaks; y += m) { if (sy && !sy.includes(y)) continue; const P = lengkung.map(k => terapkan(k, x, y)); if (P.every(k => k.every((v, i) => Math.abs(v) <= maks[i]))) L.push({ sx: x, sy: y, persamaan: P }); } }
    const berat = s => Math.max(...s.persamaan.map(k => Math.abs(k[0]) * 4 + Math.abs(k[1]) + Math.abs(k[2]) / 4)); return L.sort((p, q) => berat(p) - berat(q));
  }
  const nilai = ([a, b, c], x) => a * x * x + b * x + c;
  function tulis([a, b, c]) { const n = v => String(Math.abs(v)); let s = 'y = ' + (a < 0 ? '−' : '') + (Math.abs(a) === 1 ? '' : n(a)) + 'x²'; if (b) s += (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : n(b)) + 'x'; if (c) s += (c < 0 ? ' − ' : ' + ') + n(c); return s; }
  return { pecah, kali, jumlah, dariPuncak, syTerkecil, terapkan, cari, nilai, tulis };
})();
if (typeof module !== 'undefined') module.exports = Skala;
