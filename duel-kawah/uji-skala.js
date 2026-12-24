/* node uji-skala.js [jumlah] : memeriksa mesin skala dan pembuat soal Level 4 dengan hitungan sendiri, tidak memakai fungsi mesin. */
'use strict';
const K = require('./skala.js'), S = require('./soal.js'), { CHECKPOINT, SKALA_Y } = require('./data-kawah.js'), N = +process.argv[2] || 4000;
let bibit = 7; const acak = () => { bibit = (bibit + 0x6D2B79F5) | 0; let t = Math.imul(bibit ^ bibit >>> 15, 1 | bibit); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };   // mulberry32: soal uji selalu sama
let salah = 0, soal = 0; const periksa = (ok, p) => { if (!ok && salah++ < 15) console.log('SALAH', p); };
/* 1. sy terkecil: benar bulat, dan tidak ada sy yang lebih kecil (dicoba satu per satu). */
let lengkung = 0; for (let i = 0; i < 20000; i++) { const n = () => Math.floor(acak() * 25) - 12, d = () => 1 + Math.floor(acak() * 6), k = [[n() || 1, d()], [n(), d()], [n(), d()]], sx = 1 + Math.floor(acak() * 10);
  const bulat = y => k.every(([p, q], j) => (p * y) % (q * [sx * sx, sx, 1][j]) === 0), m = K.syTerkecil([k], sx); let y = 1; while (!bulat(y)) y++; periksa(y === m, `sy ${JSON.stringify(k)} sx ${sx}: ${m} vs ${y}`); lengkung++; }
/* 2. Soal acak. */
const F = ([a, b, c], x) => a * x * x + b * x + c, rekap = {};
for (const cp of CHECKPOINT) { const h = rekap[cp.nama] = { beda: new Set(), skala: {}, a: 0, b: 0, c: 0, sumbu: 0 };
  for (let i = 0; i < N; i++) { const L = S.buatCheckpoint(cp, acak); L.forEach((o, j) => { soal++; const n = `${cp.id} ${j} ${o.serangan ? K.tulis(o.serangan) : '-'} → ${K.tulis(o.balasan)}`, at = cp.soal[j];
    for (const k of [...(o.serangan ? [o.serangan] : []), o.balasan, ...o.pilihan.map(p => p.k)]) periksa(k.every(Number.isInteger) && k[0], n + ' tidak bulat');
    periksa(o.wajib.flat().every(Number.isInteger), n + ' titik tidak bulat'); periksa(o.pilihan.filter(p => o.wajib.every(([x, y]) => F(p.k, x) === y)).length === 1, n + ' jawaban tidak tunggal'); periksa(new Set(o.pilihan.map(p => p.k.join())).size === 4, n + ' kembar');
    for (const q of [0, 1, 2]) { const f = {}; o.pilihan.forEach(p => f[p.k[q]] = (f[p.k[q]] || 0) + 1); periksa(new Set(Object.values(f)).size === 1, n + ' bocor'); }
    periksa(at.sx.includes(o.sx) && SKALA_Y.includes(o.sy), n + ' skala'); periksa([o.serangan, o.balasan].filter(Boolean).every(k => k.every((v, q) => Math.abs(v) <= at.maks[q])), n + ' batas');
    /* gambar di layar = persamaan berskala */ for (const [k, g] of [[o.serangan, o.gambar.q], [o.balasan, o.gambar.t]].filter(L => L[0])) for (const x of [-3, 0, 2]) periksa(Math.abs(F(g.map(([p, q]) => p / q), x) * o.sy - F(k, x * o.sx)) < 1e-6, n + ' gambar beda');
    const [a, b, c] = o.balasan, D = b * b - 4 * a * c, [sa, sb, sc] = o.serangan || o.balasan, Ds = sb * sb - 4 * sa * sc; if (o.jenis === 'akar') periksa(Math.abs(sb / sa - b / a) < 1e-9 && Math.abs(sc / sa - c / a) < 1e-9, n + ' akar beda'); if (o.jenis === 'jatuh' || o.jenis === 'tembak') { const ak = [1, -1].map(s => (-sb + s * Math.sqrt(Ds)) / (2 * sa)); periksa(ak.some(x => Math.abs(F(o.balasan, x)) < 1e-6), n + ' tidak kena tempat jatuh'); }
    if (o.jenis === 'puncak' || o.jenis === 'terjang') { const x = -sb / (2 * sa); periksa(Math.abs(F(o.serangan, x) - F(o.balasan, x)) < 1e-6 && Math.abs(-b / (2 * a) - x) < 1e-9 && (sa > 0) === (o.jenis === 'terjang'), n + ' puncak beda'); }
    /* sumbu yang pindah */ if (o.jenis === 'naik') periksa([-3, 0, 2].every(x => F(o.balasan, x) === F(o.serangan, x) - o.naik * o.sy) && a === sa && b === sb && c !== sc, n + ' bukan geser tegak'); if (o.jenis === 'geser') periksa([-3, 0, 2].every(x => F(o.balasan, x) === F(o.serangan, x + o.gambar.pindah * o.sx)) && a === sa && c > 0, n + ' bukan geser mendatar');
    if (o.naik) { periksa(o.gambar.pijak[1] >= -o.naik && o.wajib.every(([, y]) => y / o.sy + o.naik <= 6 && y / o.sy >= -o.naik), n + ' di luar layar tegak'); periksa((o.jenis === 'akhir') === (c === 0), n + ' c nol'); } if (o.gambar.lama) periksa(o.pilihan.some(p => p.salah.some(t => t.includes('sudah'))), n + ' tanpa pengecoh sumbu lama');
    periksa(o.kam <= 0 && o.kam + S.LEBAR >= 0 && o.wajib.every(([x]) => x / o.sx > o.kam && x / o.sx < o.kam + S.LEBAR), n + ' di luar layar');
    h.beda.add([j, o.jenis, o.serangan, o.balasan].join()); h.skala[`${o.sx}×${o.sy}`] = (h.skala[`${o.sx}×${o.sy}`] || 0) + 1; h.a = Math.max(h.a, Math.abs(a), Math.abs(sa)); h.b = Math.max(h.b, Math.abs(b), Math.abs(sb)); h.c = Math.max(h.c, Math.abs(c), Math.abs(sc)); h.sumbu = Math.max(h.sumbu, 6 * o.sy); }); } }
for (const [n, h] of Object.entries(rekap)) console.log(n.padEnd(20), 'soal berbeda', String(h.beda.size).padStart(4), '| terbesar a', h.a, 'b', h.b, 'c', h.c, '| angka sumbu y sampai', h.sumbu, '| skala', Object.entries(h.skala).sort((p, q) => q[1] - p[1]).map(([k, v]) => k).join(' '));
console.log(`${lengkung} lengkung acak, ${soal} soal, ${salah} salah`); process.exit(salah ? 1 : 0);
