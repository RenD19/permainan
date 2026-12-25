/* Pola soal kerja sama. Tiap pola menghasilkan satu soal untuk tiap pemain, dan jawabannya saling terkait.
   s = arah dari pendekar ke raja (1 kanan, −1 kiri). opsi: [a, p, q, alasan], yang pertama selalu benar.
   Lebar layar: 2 pemain ±13 satuan (ponsel), 3–4 pemain ±19 satuan. */
'use strict';
const NILAI_A = [1, 1 / 2, 1 / 3, 1 / 4, 2 / 3], sama = (a, b) => Math.abs(a - b) < 1e-6, puncakL = (a, L) => a * (L / 2) ** 2;
const acakDari = M => M[Math.floor(Math.random() * M.length)];

/* 1. Mirror Volley: raja tepat di tengah pemain kiri dan kanan. */
const VOLLEY_A = { 4: [-1, -1 / 2, 1 / 2], 5: [-1 / 2, -1 / 3], 6: [-1 / 2, -1 / 3, -1 / 4] };
function susunMirror(p, c, a, s) {
  const [u, v] = acak([1, -1]);
  return { p, r: c, s, opsi: tigaPengecoh([a, p, c], [[a, p, c + u, 'tengah'], [a, p, lawan(c), 'tanda'], [a, p, c + v, 'tengah'], [-a, p, c, 'arah'], [a, p, c + 2 * u, 'tengah'], [a, p, c + 2 * v, 'tengah']], o => o[0] === -a || (Math.abs(o[2] - p) > 1 && puncakL(Math.abs(a), Math.abs(o[2] - p)) <= 5.5)) };
}
/* 2. Shadow Twin: raja dan bayangannya melompat ke arah berlawanan melewati tiap pemain. D = jarak pemain (dalam, luar), L = jarak mendarat. */
const TWIN = {
  2: [{ D: [3], L: 4, a: -1 / 2 }, { D: [3], L: 5, a: -1 / 2 }, { D: [4], L: 5, a: -1 / 2 }, { D: [4], L: 5, a: -1 / 3 }, { D: [3], L: 4, a: -1 }],
  4: [{ D: [4, 6], L: 7, a: -1 / 3 }, { D: [3, 5], L: 6, a: -1 / 3 }, { D: [3, 5], L: 6, a: -1 / 2 }, { D: [3, 5], L: 7, a: -1 / 3 }],
};
/* Titik cahaya (Sulit): titik bulat di lintasan; untuk bayangan y-nya meleset 1. */
function titikCahaya(P, c, arah, asli) {
  const M = []; for (let t = 1; t < P.L; t++) { const y = -P.a * t * (P.L - t); if (sama(y, Math.round(y)) && y >= 2) M.push([c + arah * t, Math.round(y)]); }
  const [x, y] = acakDari(M); return [x, asli ? y : y - 1];
}
/* 3. Crescent Claw: dua pijakan (0 dan g), satu titik emas (t, y), mendarat bersama di r. */
const SABIT = []; for (const g_ of [2, 3]) for (let r = 5; r <= 8; r++) for (const y of [2, 3, 4]) for (let t = g_ + 1; t < r; t++) {
  const jauh = y / (t * (r - t)), dekat = y / ((t - g_) * (r - t)), ada = v => NILAI_A.find(n => sama(n, v));
  if (ada(jauh) && ada(dekat) && puncakL(jauh, r) <= 5.5 && puncakL(dekat, r - g_) <= 5.5) SABIT.push({ g: g_, r, t, y, jauh: -ada(jauh), dekat: -ada(dekat) });
}
/* 4. Crossed Finish: crystal (c, y); mulai u satuan sebelumnya, mendarat v satuan sesudahnya. */
const SILANG = []; for (const y of [3, 4]) for (let u = 3; u <= 6; u++) for (let v = 1; v < u; v++) { const a = NILAI_A.find(n => sama(n, y / (u * v))); if (a && puncakL(a, u + v) <= 5.5) SILANG.push({ y, u, v, a: -a }); }
/* Lompatan lewat satu titik. aLain = nilai a teman, pengecoh yang paling menggoda. */
function susunTitik(p, titik, r, a, aLain) {
  const s = r > p ? 1 : -1, tinggi = o => fungsi(o)((o[1] + o[2]) / 2);
  return { p, r, s, titik, opsi: tigaPengecoh([a, p, r], [...(aLain ? [[aLain, p, r]] : []), [a / 2, p, r], [a * 1.5, p, r], [a, p, r - s], [a, p, r + s], [a * 2, p, r]], o => tinggi(o) <= 8.5) };
}
const nilaiTitik = (V, o) => { const beda = fungsi(o)(V.titik[0]) - V.titik[1]; return Math.abs(beda) < 0.05 ? (o[2] === V.r ? 'tepat' : 'pendek') : beda < 0 ? 'rendah' : 'tinggi'; };
const masukkan = V => { const [x, y] = V.titik, [a, p, q] = V.opsi[0], v = n => n ? `(${T(x)} ${n > 0 ? '−' : '+'} ${Math.abs(n)})` : `(${T(x)})`; return `${y} = a${v(p)}${v(q)}, jadi a = ${angka(a)}`; };
const ALASAN_COOP = {
  tengah: (V, o) => `Pilihanmu menaruh raja di x = ${T(o[2])}. Raja ada di tengah kalian: jumlahkan kedua posisi lalu bagi dua, hasilnya x = ${T(V.r)}.`,
  tanda: (V, o) => `Tanda akarnya terbalik: ${faktor(o[2])} berakar x = ${T(o[2])}, sedangkan raja ada di x = ${T(V.r)}.`,
  arah: V => V.opsi[0][0] < 0 ? 'Bola melambung seperti bukit, jadi nilai a harus negatif.' : 'Bola menyelam seperti lembah, jadi nilai a harus positif.',
  jarak: (V, o) => `Akar x = ${T(o[1])} berjarak ${Math.abs(o[1] - V.h)} satuan darimu, sedangkan raja mendarat ${Math.abs(V.j - V.h)} satuan di belakangmu, di x = ${T(V.j)}.`,
  pemain: (V, o) => `Akar x = ${T(o[1])} adalah tempatmu berdiri. Raja mendarat di belakangmu, di x = ${T(V.j)}.`,
  'tanda-akar': (V, o) => `Tanda akarnya terbalik. Raja melompat dari x = ${T(V.r)} ke x = ${T(V.j)}.`,
};
function alasanTitik(V, o) { const y = Math.max(0, fungsi(o)(V.titik[0])); return o[2] !== V.r ? `Akar x = ${T(o[2])} bukan tempat mendarat. Kalian harus mendarat di x = ${T(V.r)}.` : `Di x = ${T(V.titik[0])}, tinggi lompatanmu ${angka(y)}, padahal harus ${V.titik[1]}. Hitung nilai a: ${masukkan(V)}.`; }
