/* node uji-combat.js : memeriksa angka-combat.js dan memperkirakan seberapa sering siswa tumbang.
   Peluang benar tiap kelompok siswa adalah ANDAIAN, bukan hasil pengamatan. */
'use strict';
const C = require('./angka-combat.js'), { CHECKPOINT } = require('./data-kawah.js'), N = 20000;
let t = 3; const acak = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
let salah = 0; const periksa = (ok, p) => { if (!ok) { salah++; console.log('SALAH', p); } };
for (const cp of CHECKPOINT) { const b = C.bagian[cp.id]; periksa(b && C.musuh[b.musuh], cp.id + ' tanpa angka'); const d = C.musuh[b.musuh].nyawa * (b.mulai - b.sampai) / cp.soal.length; periksa(Math.abs(d - Math.round(d)) < 1e-9, `${cp.id} damage per soal ${d}`); console.log(cp.nama.padEnd(14), 'damage per soal', Math.round(d)); for (const s of cp.soal) for (const j of [].concat(s.jenis)) periksa(C.senjata[j], j + ' tanpa senjata'); }
/* Satu percobaan: benar atau tumbang. Setelah salah, pilihan itu dicoret; setelah nenek.salahSoal kali salah, angka soal berganti dan langkah membaca dipandu. */
const PANDUAN = .2;   // andaian: panduan menaikkan peluang benar sebanyak ini
const main = (cp, m, p, h, panduan, coret, naik = PANDUAN) => { const b = C.bagian[cp.id]; let nyawa = C.pendekar.nyawa; for (const s of cp.soal) { let sisa = 4 - coret, salahSoal = 0, bantu = panduan; while (acak() > Math.max(Math.min(.95, p + bantu), 1 / sisa)) { nyawa -= Math.round(b.salah * m); sisa--; if (nyawa <= 0) return false; if (++salahSoal === C.nenek.salahSoal) { salahSoal = 0; sisa = 4 - coret; bantu = Math.max(bantu, naik); } } const j = [].concat(s.jenis)[0]; for (let i = 0; i < C.senjata[j].hitung; i++) if (acak() > h) { nyawa -= Math.round(b.balas * m); if (nyawa <= 0) return false; } } return true; };
const SISWA = { lemah: [.35, .6], sedang: [.6, .8], kuat: [.85, .95] };
for (const [k, tk] of Object.entries(C.tingkat)) for (const [n, [p, h]] of Object.entries(SISWA)) { const L = CHECKPOINT.map(cp => { let satu = 0, coba = 0, lima = 0; for (let i = 0; i < N; i++) { let c = 0, ok = false; while (!ok && c < 50) { ok = main(cp, tk.damageMusuh, p, h, c >= C.nenek.tumbang ? PANDUAN : 0, c >= C.nenek.tumbangLagi ? 1 : 0); c++; } if (c > 1) satu++; coba += c; if (c > 5) lima++; } return `${cp.id} ${(100 * satu / N).toFixed(0)}% ${(coba / N).toFixed(1)}x${lima ? ` >5:${(100 * lima / N).toFixed(1)}%` : ''}`; }); console.log(k.padEnd(6), n.padEnd(6), L.join(' | ')); }
/* Panduan Nenek dan hitung cepat: satu jawaban benar, pilihan berbeda, semua bulat. */
const P = require('./panduan.js'), S = require('./soal.js'); let tanya = 0; const cek = (q, n) => { tanya++; periksa(q.pilihan.length >= 3 && new Set(q.pilihan).size === q.pilihan.length && q.benar >= 0 && !/NaN|undefined|\d\.\d/.test(q.tanya + q.pilihan.join() + q.jawab), n + ' ' + JSON.stringify(q)); };
for (const cp of CHECKPOINT) for (let i = 0; i < 1500; i++) for (const o of S.buatCheckpoint(cp, acak)) for (const q of P.langkah(o, acak)) cek(q, o.jenis);
for (let i = 0; i < 5000; i++) for (const op of C.hitungCepat.operasi) { const q = P.hitung(C.hitungCepat, op, acak), [a, b] = q.tanya.replace(/−/g, '-').match(/-?\d+/g).map(Number); cek(q, op); periksa(+q.pilihan[q.benar].replace('−', '-') === (op === '×' ? a * b : a + b), q.tanya); }
console.log(tanya, 'pertanyaan panduan dan hitung cepat diperiksa');
/* Menebak terus: berapa persen lolos pada percobaan pertama? */
for (const [k, tk] of Object.entries(C.tingkat)) console.log(k.padEnd(6), 'menebak lolos', CHECKPOINT.map(cp => { let n = 0; for (let i = 0; i < N; i++) n += main(cp, tk.damageMusuh, .25, .25, 0, 0, 0); return `${cp.id} ${(100 * n / N).toFixed(0)}%`; }).join(' | '));
console.log(salah ? `${salah} salah` : 'angka lengkap, 0 salah'); process.exit(salah ? 1 : 0);
