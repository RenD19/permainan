/* Bantuan Nenek Parabela dan soal hitung cepat Level 4. Nenek hanya memandu cara membaca keadaan; persamaan balasan tetap dipilih siswa.
   susun(soal, acak) = seluruh langkah untuk serangan pertama 4-1.
   susunPuncak(soal, acak) = seluruh langkah untuk serangan pertama 4-3.
   vertexCharge(soal, acak) = dua soal hitung Staff of Vertex dari persamaan yang sedang dikerjakan.
   langkah(soal, acak) → [{ tanya, pilihan: [teks], benar: indeks, jawab }]   hitung(aturan, operasi, acak) → { tanya, pilihan, benar } */
'use strict';
const Panduan = (() => {
  const K = typeof module !== 'undefined' ? require('./skala.js') : Skala;
  const n = v => String(v).replace('-', '−'), aduk = (r, L) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  /* Satu jawaban benar dan paling banyak tiga pengecoh yang berbeda. */
  const soal = (r, tanya, benar, umpan, jawab = '') => { const L = aduk(r, [benar, ...[...new Set(umpan)].filter(u => u !== benar).slice(0, 3)]); return { tanya, pilihan: L, benar: L.indexOf(benar), jawab }; };
  const angka = (r, tanya, v, umpan, jawab) => soal(r, tanya, n(v), [...umpan, v + 1, v - 1, v + 2, v - 2].map(n), jawab);
  const puncak = ([a, b, c]) => { const x = -b / (2 * a); return [x, a * x * x + b * x + c]; };
  function akar(r, [a, b, c]) {
    const D = Math.sqrt(b * b - 4 * a * c), L = [(-b - D) / (2 * a), (-b + D) / (2 * a)].sort((p, q) => p - q), [p, q] = L, dua = (u, v) => `${n(Math.min(u, v))} dan ${n(Math.max(u, v))}`;
    return soal(r, `${a === 1 ? '' : `Bagi semua dengan ${n(a)} dulu. `}Dua bilangan apa yang jumlahnya ${n(p + q)} dan hasil kalinya ${n(p * q)}?`, dua(p, q), [dua(-p, -q), dua(-p, q), dua(p - 1, q + 1), dua(p + 1, q + 1)], `Serangan melewati sumbu x di ${dua(p, q)}.`);
  }
  /* (x − 3), atau (2 − 3) bila x sudah diisi. */
  const kurung = (akar, x = 'x') => `(${n(x)} ${akar < 0 ? '+' : '−'} ${Math.abs(akar)})`;
  const besarA = (r, o) => { const [a] = o.balasan, [[x0], , [px, py]] = o.wajib; return angka(r, `Balasanmu y = a${kurung(x0)}${kurung(o.wajib[1][0])} dengan puncak (${n(px)}, ${n(py)}). Berapa *nilai a*?`, a, [-a, 2 * a, a - 1], `a = ${n(a)}. Kalikan nilai a dengan hasil perkalian kedua kurung.`); };
  const tigaSuku = (s, t) => `x² ${s < 0 ? '−' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}x ${t < 0 ? '−' : '+'} ${Math.abs(t)}`.replace(' + 0x', '');
  /* Serangan pertama 4-1: seluruh cara menyusun balasan bentuk umum, dikerjakan bersama Nenek. Siswa sendiri yang mengalikan a di langkah terakhir. */
  function susun(o, r = Math.random) {
    const [a] = o.balasan, [[u], [v], [px, py]] = o.wajib, [p, q] = [Math.min(u, v), Math.max(u, v)], d = (px - p) * (px - q), S = -(p + q), P = p * q, tri = tigaSuku;
    return [akar(r, o.serangan),
      angka(r, `Balasanmu melewati akar yang sama: y = a${kurung(p)}${kurung(q)}. Puncaknya (${n(px)}, ${n(py)}). Berapa ${kurung(p, px)}${kurung(q, px)}?`, d, [-d, 0, 2 * d], `${kurung(p, px)}${kurung(q, px)} = ${n(d)}.`),
      angka(r, `Di puncak, y = ${n(py)}. Jadi ${n(py)} = a(${n(d)}). Berapa *nilai a*?`, a, [-a, a * d, d], `a = ${n(a)}.`),
      soal(r, `Jabarkan ${kurung(p)}${kurung(q)}.`, tri(S, P), [tri(-S, P), tri(S, -P), tri(P, S), tri(S - 1, P)], `Sekarang kalikan ${tri(S, P)} dengan ${n(a)}, lalu pilih balasanmu.`)];
  }
  /* Serangan pertama 4-3: membaca puncak serangan, lalu menyusun balasan dari bentuk puncak. */
  function susunPuncak(o, r = Math.random) {
    const [a] = o.balasan, [[x0, y0], [h, k]] = o.wajib, d = (x0 - h) ** 2, suku = v => `${v < 0 ? '−' : '+'} ${Math.abs(v)}`, tri = (s, t) => `x² ${s < 0 ? '−' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}x + ${t}`;
    return [...langkah(o, r),
      angka(r, `Balasanmu berpuncak di titik yang sama: y = a${kurung(h)}² ${suku(k)}. Masukkan pijakanmu (${n(x0)}, ${n(y0)}): ${n(y0)} = a(${d}) ${suku(k)}. Berapa *nilai a*?`, a, [-a, y0 - k, y0 + k], `a = ${n(a)}.`),
      soal(r, `Jabarkan ${kurung(h)}².`, tri(-2 * h, h * h), [`x² + ${h * h}`, tri(2 * h, h * h), tri(-h, h * h)], `Kalikan ${tri(-2 * h, h * h)} dengan ${n(a)}, tambahkan ${n(k)}, lalu pilih balasanmu.`)];
  }
  /* Vertex Charge: sumbu simetri, lalu titik cerminan pijakan. Bila puncaknya sudah disebut di soal, yang pertama diganti selisih x. */
  function vertexCharge(o, r = Math.random) {
    const [x0] = o.wajib[0], [h] = o.wajib[o.jenis === 'isi' ? 2 : 1], k = v => v < 0 ? `(${n(v)})` : n(v), c = 2 * h - x0, L = [];
    if (o.serangan) { const [a, b] = o.serangan; L.push({ nama: 'sumbu simetri', ...angka(r, `${n(-b)} : ${k(2 * a)} = ?`, h, [-h, 2 * h, -2 * h], `Sumbu simetri: x = −b dibagi 2a = ${n(h)}.`) }); }
    else L.push({ nama: 'selisih x', ...angka(r, `${n(h)} − ${k(x0)} = ?`, h - x0, [x0 - h, h + x0, -h - x0], `Jarak mendatar dari pijakan ke puncak: ${n(h - x0)}.`) });
    L.push({ nama: 'titik cerminan', ...angka(r, `2 · ${k(h)} − ${k(x0)} = ?`, c, [2 * h + x0, -c, h - x0], `Cerminan pijakanmu ada di x = ${n(c)}.`) }); return L;
  }
  function langkah(o, r = Math.random) {
    const a = o.gambar;
    if (['akar', 'selam', 'isi'].includes(o.jenis)) return [akar(r, o.serangan), besarA(r, o)];
    if (['jatuh', 'tembak', 'tolong', 'lontar'].includes(o.jenis)) return [akar(r, o.serangan)];
    if (['puncak', 'pantul', 'tukik', 'terjang'].includes(o.jenis)) { const [x, y] = puncak(o.serangan), [p, b, c] = o.serangan, nama = p > 0 ? 'terendah' : 'puncak';
      return [angka(r, `Titik ${nama} ada di x = −b dibagi 2a. Berapa *nilai x*?`, x, [-x, -b / p, 2 * x], `x = ${n(x)}.`), angka(r, `Masukkan x = ${n(x)} ke persamaan serangan. Berapa *nilai y*?`, y, [c, -y, y + o.sy, y - o.sy], `Titik ${nama}nya (${n(x)}, ${n(y)}).`)]; }
    /* Gema Werewolf: dua akar dan satu titik terlihat di arena; siswa menyusun persamaannya. */
    if (a.luas) { const [[u], [v], [x, y]] = o.wajib, [k] = o.balasan, p = Math.min(u, v), q = Math.max(u, v), d = (x - p) * (x - q), tri = tigaSuku;
      return [angka(r, `Akarnya ${n(p)} dan ${n(q)}: y = a${kurung(p)}${kurung(q)}. Masukkan titik (${n(x)}, ${n(y)}): ${n(y)} = a(${n(d)}). Berapa *nilai a*?`, k, [-k, 2 * k, d], `a = ${n(k)}.`),
        soal(r, `Jabarkan ${kurung(p)}${kurung(q)}.`, tri(-(p + q), p * q), [tri(p + q, p * q), tri(-(p + q), -p * q), tri(p * q, -(p + q)), tri(-(p + q) - 1, p * q)], `Kalikan ${tri(-(p + q), p * q)} dengan ${n(k)}, lalu pilih persamaannya.`)]; }
    if (o.jenis === 'naik') return [soal(r, `Semua tinggi berkurang ${o.naik * o.sy}, tetapi bentuk dan letak kiri-kanannya tetap. *Koefisien mana* yang berubah?`, 'c saja', ['a saja', 'b saja', 'a, b, dan c'], 'Hanya nilai c yang berubah.')];
    if (o.jenis === 'geser') { const k = a.pindah * o.sx, [x] = puncak(o.serangan); return [angka(r, `Puncak lompatan lama di x = ${n(x)}. Setelah titik asal bergeser ${Math.abs(k)} ke ${k > 0 ? 'kanan' : 'kiri'}, sekarang di x berapa?`, x - k, [x + k, x, -x], `Puncaknya sekarang di x = ${n(x - k)}.`)]; }
    /* Tiga titik diketahui: ajarkan memeriksa pilihan dengan memasukkan satu titik. */
    if (o.jenis === 'lompat') { const f = ([p, q, c], x) => p * x * x + q * x + c; for (const p of o.pilihan) for (const [x, y] of o.wajib) { const v = f(p.k, x); if (v !== y) return [angka(r, `Periksa satu pilihan: masukkan x = ${n(x)} ke ${K.tulis(p.k)}. Berapa hasilnya?`, v, [-v, y, v + 2 * p.k[0]], `Hasilnya ${n(v)}, padahal titiknya di y = ${n(y)}. Persamaan itu bukan jawabannya.`)]; } }
    if (o.jenis === 'retak') { const [[x0], [p]] = o.wajib; return [angka(r, `Berapa langkah mendatar dari pijakan di x = ${n(x0)} ke retakan di x = ${n(p)}?`, Math.abs(x0 - p), [Math.abs(x0 + p), Math.abs(x0)], `Jaraknya ${Math.abs(x0 - p)} langkah.`)]; }
    const x = o.wajib[0][0]; return [angka(r, `Lompatan ini berawal di y = 0 dan berakhir di (0, 0). Akarnya 0 dan *berapa*?`, x, [-x, x / 2, 2 * x], `Akarnya 0 dan ${n(x)}.`)];
  }
  function hitung({ tambah, kali }, op, r = Math.random) {
    const bil = ([a, b]) => (a + Math.floor(r() * (b - a + 1))) * (r() < .5 ? -1 : 1), k = v => v < 0 ? `(${n(v)})` : n(v);
    if (op === '×') { const p = bil(kali), q = bil(kali); return angka(r, `${n(p)} · ${k(q)} = ?`, p * q, [-p * q, p * q + p, p * q - q]); }
    const p = bil(tambah), q = bil(tambah); if (op === '−') return angka(r, `${n(p)} − ${k(q)} = ?`, p - q, [q - p, p + q, -p - q]); return angka(r, `${n(p)} + ${k(q)} = ?`, p + q, [-(p + q), p - q, q - p]);
  }
  return { langkah, susun, susunPuncak, vertexCharge, hitung };
})();
if (typeof module !== 'undefined') module.exports = Panduan;
