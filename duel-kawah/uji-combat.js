/* node uji-combat.js : memeriksa angka-combat.js dan memperkirakan seberapa sering siswa tumbang.
   Peluang benar tiap kelompok siswa adalah ANDAIAN, bukan hasil pengamatan. */
'use strict';
const C = require('./angka-combat.js'), { CHECKPOINT } = require('./data-kawah.js'), N = 20000;
let t = 3; const acak = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
let salah = 0; const periksa = (ok, p) => { if (!ok) { salah++; console.log('SALAH', p); } };
for (const cp of CHECKPOINT) { const b = C.bagian[cp.id]; periksa(b && C.musuh[b.musuh], cp.id + ' tanpa angka'); const d = b.crystal || C.musuh[b.musuh].nyawa * (b.mulai - b.sampai) / C.pukulan; periksa(Math.abs(d - Math.round(d)) < 1e-9, `${cp.id} pukulan ${d}`); console.log(cp.nama.padEnd(14), 'balasan tepat yang dibutuhkan', Math.round(d)); for (const s of [...cp.pembuka, ...cp.babak.flatMap(q => q.siklus), cp.penutup].filter(Boolean)) for (const j of [].concat(s.jenis)) periksa(C.senjata[j], j + ' tanpa senjata'); }
/* Satu percobaan. Serangan berjalan terus: jawaban keliru tidak diulang, serangan berikutnya memakai angka baru. */
const PANDUAN = .2;   // andaian: panduan menaikkan peluang benar sebanyak ini
const main = (cp, m, p, h, tumbang, naik = PANDUAN) => { const b = C.bagian[cp.id], N = C.nenek, salah = Math.round(b.salah * m), balas = Math.round(b.balas * m); let nyawa = C.pendekar.nyawa, sisa = b.crystal || Math.round(C.musuh[b.musuh].nyawa * (b.mulai - b.sampai) / C.pukulan), pandu = tumbang >= N.tumbang, runtun = 0, keliru = 0, n = 0;
  if (!tumbang) for (const q of cp.pembuka) if (q.kebal && acak() >= p) nyawa -= Math.round(b.lava * m);   // fase kebal hanya di percobaan pertama
  while (sisa) { n++; if (acak() < Math.max(Math.min(.95, p + (pandu ? naik : 0)), tumbang >= N.tumbangLagi ? 1 / 3 : 0)) { sisa--; keliru = 0; if (++runtun >= N.benarLepas) pandu = false; for (let i = 0; i < 2; i++) if (acak() > h) nyawa -= balas; } else { nyawa -= salah; runtun = 0; if (++keliru >= N.salahBerturut) pandu = true; } if (nyawa <= 0) return 0; } return n; };
const SISWA = { lemah: [.35, .6], sedang: [.6, .8], kuat: [.85, .95] };
for (const [k, tk] of Object.entries(C.tingkat)) for (const [n, [p, h]] of Object.entries(SISWA)) { const L = CHECKPOINT.map(cp => { let satu = 0, coba = 0, lima = 0; for (let i = 0; i < N; i++) { let c = 0; while (c < 50 && !main(cp, tk.damageMusuh, p, h, c++)); if (c > 1) satu++; coba += c; if (c > 5) lima++; } return `${cp.id} ${(100 * satu / N).toFixed(0)}% ${(coba / N).toFixed(1)}x${lima ? ` >5:${(100 * lima / N).toFixed(1)}%` : ''}`; }); console.log(k.padEnd(6), n.padEnd(6), L.join(' | ')); }
/* Panduan Nenek dan hitung cepat: satu jawaban benar, pilihan berbeda, semua bulat. */
const P = require('./panduan.js'), S = require('./soal.js'); let tanya = 0; const cek = (q, n) => { tanya++; periksa(q.pilihan.length >= 3 && new Set(q.pilihan).size === q.pilihan.length && q.benar >= 0 && !/NaN|undefined|\d\.\d/.test(q.tanya + q.pilihan.join() + q.jawab), n + ' ' + JSON.stringify(q)); };
for (const cp of CHECKPOINT) for (let i = 0; i < 600; i++) { const R = S.rangkaian(cp, acak); for (let j = 0; j < 7; j++) { const o = R.berikut(1 - j * .14, acak() < .6, j > 5); for (const q of [...P.langkah(o, acak), ...(cp.id === 'shaman' && !j ? P.susun(o, acak) : [])]) cek(q, o.jenis); } }
for (let i = 0; i < 5000; i++) for (const op of C.hitungCepat.operasi) { const q = P.hitung(C.hitungCepat, op, acak), [a, b] = q.tanya.replace(/−/g, '-').match(/-?\d+/g).map(Number); cek(q, op); periksa(+q.pilihan[q.benar].replace('−', '-') === (op === '×' ? a * b : a + b), q.tanya); }
console.log(tanya, 'pertanyaan panduan dan hitung cepat diperiksa');
/* Menebak terus: berapa persen lolos pada percobaan pertama? */
for (const [k, tk] of Object.entries(C.tingkat)) console.log(k.padEnd(6), 'menebak lolos', CHECKPOINT.map(cp => { let n = 0; for (let i = 0; i < N; i++) if (main(cp, tk.damageMusuh, .25, .25, 0, 0)) n++; return `${cp.id} ${(100 * n / N).toFixed(0)}%`; }).join(' | '));
console.log(salah ? `${salah} salah` : 'angka lengkap, 0 salah'); process.exit(salah ? 1 : 0);
