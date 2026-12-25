/* node uji-soal.js : menelusuri semua tempat yang bisa dicapai pendekar di semua susunan medan, lalu memeriksa tiap soalnya.
   Lebih cepat bila bagiannya dijalankan bersamaan: node uji-soal.js 0, 1, 2 (tiap bagian dua geseran medan) dan node uji-soal.js getar (Summit Tremor). */
'use strict';
const S = require('./soal.js'), dekat = (a, b) => Math.abs(a - b) < 1e-9; let soal = 0, tempat = 0, salah = 0; const hitung = {};
const BAGIAN = process.argv[2], GESER = [-3, -1, 0, 1, -2, 5, 6];   // tanpa bagian: semuanya
const periksa = (ok, pesan) => { if (!ok) { salah++; if (salah < 20) console.log('SALAH', pesan); } };
function periksaPilihan(o, titik, nama) {
  const A = S.pilihanA(o, titik), B = S.pilihanBaca(o).map(k => k.join()); soal++; periksa(new Set(B).size === 4 && B[0] === o.join(), nama + ' pilihan baca'); for (const hitung of [false, true]) for (let i = 0; i < 6; i++) periksaOpsi(o, titik, S.pilihanPuncak(o, titik, hitung), hitung, nama);
  periksa(dekat(S.puncakF(o)(titik[0]), titik[1]), nama + ' tidak melewati titik awal'); periksa(A.length >= 2 && dekat(A[0], o[0]), nama + ' pilihan a'); periksa(S.rapi(o[0]), nama + ' a tidak bisa diisi');
}
const tebak = { baca: [0, 0, 0], hitung: [0, 0, 0] };   // [soal, mencocokkan puncak dan tanda, memilih yang paling mirip dengan pilihan lain]
function periksaOpsi(o, titik, L, hitung, nama) {
  const cocok = L.filter(k => k.soal[1] === o[1] && k.soal[2] === o[2] && k.soal[0] * o[0] > 0).length, mirip = L.map(x => L.reduce((n, y) => n + (dekat(x.soal[0], y.soal[0])) + (x.soal[1] === y.soal[1] && x.soal[2] === y.soal[2]), 0)), m = Math.max(...mirip), h = tebak[hitung ? 'hitung' : 'baca']; h[0]++; h[1] += 1 / cocok; if (mirip[0] === m) h[2] += 1 / mirip.filter(v => v === m).length;
  periksa(cocok === (hitung ? 2 : 1), `${nama} cocok ${cocok}`); periksa(L.length === 4 && L.every(k => k.soal.every(Number.isFinite) && S.rapi(k.soal[0])), `${nama} pilihan ${o}`);
  periksa(new Set(L.map(k => k.soal.join())).size === L.length, nama + ' kembar'); periksa(L.slice(1).every(k => !(k.lewat && dekat(k.soal[1], o[1]) && dekat(k.soal[2], o[2]))), nama + ' pengecoh juga benar');
}
function telusuri(M, musuh, mulai, opsi, nama) {
  const ada = new Set(), antre = [mulai];
  while (antre.length) {
    const T = antre.pop(), k = T.join(); if (ada.has(k)) continue; ada.add(k); tempat++; const L = S.giliranSerang(M, musuh, T, opsi), n = `${nama} dari (${k})`; periksa(L.length, n + ' tidak punya giliran serang');
    const h = hitung[musuh] ??= { katana: 0, crossbow: 0, keduanya: 0, lindung: 0 };
    for (const V of L) {
      h[V.katana && V.crossbow ? 'keduanya' : V.katana ? 'katana' : 'crossbow']++; if (V.lindung) h.lindung++;
      if (V.katana) { periksaPilihan(V.katana.soal, T, n + ' katana'); periksa(S.pijakanDi(M, ...V.katana.ke) === V.katana.ke[1], n + ' mendarat di udara'); antre.push(V.katana.ke); }
      for (const c of V.crossbow || []) { periksaPilihan(c.soal, [c.r1, 0], n + ' crossbow'); periksa(c.r2 - V.p === V.p - c.r1 && c.r1 !== c.r2, n + ' penanda'); }
    }
    if (!opsi) for (const s of [-1, 1]) antre.push(S.terdorong(M, musuh, T, s, opsi));
    for (const V of S.soalTukik(M, T)) periksaPilihan(V.soal, V.dari, n + ' tukikan');
    if (musuh === 'wyvern' && opsi) { const B = S.soalBatu(M, M.benda[1].x, T); periksa(B.length, n + ' tanpa batu'); periksa(B.some(v => v.lintas === 'kena') && B.some(v => v.lintas !== 'kena'), n + ' batu selalu sama'); for (const V of B) periksa(dekat(S.puncakF(V.soal)(V.jatuh), V.t) && V.t === T[1] && (V.lintas === 'kena') === (V.jatuh === T[0]) && Number.isFinite(V.akhir), n + ' batu'); }
  }
}
for (const cermin of [false, true]) for (const geser of GESER.filter((g, i) => BAGIAN === undefined || i % 3 === +BAGIAN)) {
  const N = `geser ${geser} ${cermin ? 'cermin' : ''}`, P = D => S.pasangMedan(D, geser, cermin);
  for (const D of S.MEDAN.hawk) { const M = P(D); telusuri(M, 'hawk', M.mulai, undefined, 'hawk ' + N); }
  for (const D of S.MEDAN.griffin) { const M = P(D); telusuri(M, 'griffin', M.mulai, undefined, 'griffin 1 ' + N); const M2 = { ...M, c: S.tengahTebing(M) }; for (const d of [-1, 0, 1]) telusuri(M2, 'griffin', [M.benda[1].x + d, M.benda[1].y], undefined, 'griffin 2 ' + N); }
  for (const D of S.MEDAN.wyvern) { const S1 = S.susunanBukit(P(D)); periksa(S1.some(k => k.y === 1 && k.t === 4) && new Set(S1.map(k => k.a)).size > 1, 'Rising Peak ' + N); for (const { y, t } of S1) { const M = P(D); M.benda[0].y = M.benda[2].y = y; M.benda[1].y = t; telusuri(M, 'wyvern', [M.mulai[0], y], { p: [M.benda[1].x], q: [t + 1] }, `wyvern y=${y} t=${t} ${N}`); } }
  { const M = P(S.MEDAN.wyvern2[0]); for (const b of [M.benda[0], M.benda[1]]) telusuri(M, 'wyvern', [b.x + Math.sign(M.c - b.x), 1], undefined, 'wyvern 2 ' + N); }
}
// Summit Tremor: di semua susunan medan, setiap pendaratan tetap punya soal berikutnya. Dorongan tidak pernah berbalik arah.
let getar = 0; if (BAGIAN === undefined || BAGIAN === 'getar') for (const D of S.MEDAN.griffin) for (const babak of [1, 2]) {
  const M = S.pasangMedan(D); if (babak === 2) { if (D !== S.MEDAN.griffin[0]) continue; M.c = S.tengahTebing(M); }
  for (const B of [M.benda, ...S.susunanGetar(M)]) { const N = { ...M, benda: B }, simpan = {}, giliran = T => simpan[T] ??= S.giliranSerang(N, 'griffin', T); getar++; for (let x = M.c - 5; x <= M.c + 5; x++) for (const y of new Set([S.pijakanDi(N, x), S.pijakanDi(N, x, 0)])) {
    if (y == null) continue; for (const V of giliran([x, y])) if (V.katana) periksa(giliran(V.katana.ke).length, `getar ${B.map(b => b.y)} dari ${x},${y} buntu`);
    if (giliran([x, y]).length) for (const s of [-1, 1]) periksa((S.terdorong(N, 'griffin', [x, y], s)[0] - x) * s >= 0, 'dorongan berbalik arah');
  } }
}
if (getar) console.log(getar + ' susunan medan Summit Tremor diperiksa');
console.log(`${tempat} tempat, ${soal} soal, ${salah} salah`, hitung); for (const k in tebak) if (tebak[k][0]) console.log(`tertebak tanpa menghitung, soal ${k}: puncak dan tanda ${Math.round(100 * tebak[k][1] / tebak[k][0])}%, paling mirip ${Math.round(100 * tebak[k][2] / tebak[k][0])}%`); process.exit(salah ? 1 : 0);
