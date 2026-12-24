/* node puzzle-musuh/uji-soal.js : tiap puzzle punya tepat satu jawaban, sama dengan yang ditulis, dan tidak bisa selesai dengan sambaran lebih sedikit. */
const { PUZZLE, semuaSolusi, nilai, sama } = require('./soal.js');
let gagal = 0;
const cek = (ok, teks) => { console.log((ok ? 'ok    ' : 'GAGAL ') + teks); if (!ok) gagal++; };
for (const P of PUZZLE) {
  const S = semuaSolusi(P);
  cek(P.tenggeran.every(t => t[1] === P.tenggeran[0][1]), `${P.id}: tenggeran sama tinggi (syarat pencarian lengkap)`);
  cek(S.length === 1 && S[0].length === P.jatah && S[0].every((l, i) => { const j = P.jawaban[i]; return sama(l.a[0], j.a[0] / j.a[1]) && l.h === j.h && sama(l.k, j.k); }), `${P.id}: ${S.length} jawaban, sama dengan data`);
  cek(P.jatah < 2 || !semuaSolusi(P, P.jatah - 1).length, `${P.id}: tidak bisa dengan ${P.jatah - 1} sambaran`);
  cek(P.jawaban.length === P.jatah && P.jawaban.every(j => j.petunjuk.length === 3 && j.pasangan.every(p => P.sasaran.some(s => s.join() === p.join()))), `${P.id}: petunjuk lengkap`);
}
cek(!semuaSolusi(PUZZLE[2], 3, 1).length, 'dive-3: tidak bisa selesai dengan a > 0 saja');
const T = [[0, 3], [4, 3]], h = (a, b, k) => nilai({ a, h: b, k }, T[0], [[2, 1]], T).hasil;
for (const [n, d] of [['kena', h([1, 2], 2, 1)], ['lepas', h([-1, 2], 2, 1)], ['tanah', h([1, 1], 2, -1)], ['tinggi', h([-2, 1], 2, 11)], ['meleset', h([1, 4], 2, 2)], ['diam', h([1, 1], 0, 3)], ['jatuh', h([2, 9], 3, 1)]]) cek(n === d, `penilaian ${n}: ${d}`);
process.exit(gagal ? 1 : 0);
