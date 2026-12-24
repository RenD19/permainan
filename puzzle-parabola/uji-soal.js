/* node puzzle-parabola/uji-soal.js : tiap puzzle punya tepat satu jawaban, sama dengan yang ditulis, dan tidak bisa selesai dengan serangan lebih sedikit. */
const { PUZZLE, semuaSolusi } = require('./soal.js');
let gagal = 0;
const cek = (ok, teks) => { console.log((ok ? 'ok    ' : 'GAGAL ') + teks); if (!ok) gagal++; };
for (const P of PUZZLE) {
  const S = semuaSolusi(P); let p = P.mulai;
  const tulis = P.jawaban.map(j => { const l = { p, q: j.q, a: j.a }; p = j.q; return l; });
  cek(S.length === 1 && JSON.stringify(S[0]) === JSON.stringify(tulis), `${P.id}: ${S.length} jawaban, sama dengan data`);
  cek(P.jatah < 2 || !semuaSolusi(P, P.jatah - 1).length, `${P.id}: tidak bisa dengan ${P.jatah - 1} serangan`);
  cek(P.jawaban.length === P.jatah && P.jawaban.every(j => j.petunjuk.length === 3), `${P.id}: petunjuk lengkap`);
}
process.exit(gagal ? 1 : 0);
