/* node uji-soal.js : menelusuri semua tempat yang bisa dicapai pendekar di semua susunan medan, lalu memeriksa tiap soalnya. */
'use strict';
const S = require('./soal.js'), dekat = (a, b) => Math.abs(a - b) < 1e-9; let soal = 0, tempat = 0, salah = 0; const hitung = {};
const periksa = (ok, pesan) => { if (!ok) { salah++; if (salah < 20) console.log('SALAH', pesan); } };
function periksaPilihan(o, titik, nama) {
  const L = S.pilihanPuncak(o, titik), A = S.pilihanA(o, titik); soal++;
  periksa(dekat(S.puncakF(o)(titik[0]), titik[1]), nama + ' tidak melewati titik awal'); periksa(L.length === 4, `${nama} pilihan ${L.length} ${o}`); periksa(A.length >= 2 && dekat(A[0], o[0]), nama + ' pilihan a');
  periksa(new Set(L.map(k => k.soal.join())).size === L.length, nama + ' kembar'); periksa(L.slice(1).every(k => !(k.lewat && dekat(k.soal[1], o[1]) && dekat(k.soal[2], o[2]))), nama + ' pengecoh juga benar'); periksa(S.rapi(o[0]), nama + ' a tidak bisa diisi');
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
    if (musuh === 'wyvern' && opsi) { const B = S.soalBatu(M, M.benda[1].x, T); periksa(B.length, n + ' tanpa batu'); for (const V of B) periksa(dekat(S.puncakF(V.soal)(V.jatuh), V.t), n + ' batu'); }
  }
}
for (const cermin of [false, true]) for (const geser of [-3, -1, 0, 1, 3, 4]) {
  const N = `geser ${geser} ${cermin ? 'cermin' : ''}`, P = D => S.pasangMedan(D, geser, cermin);
  for (const D of S.MEDAN.hawk) { const M = P(D); telusuri(M, 'hawk', M.mulai, undefined, 'hawk ' + N); }
  { const M = P(S.MEDAN.griffin[0]); telusuri(M, 'griffin', M.mulai, undefined, 'griffin 1 ' + N); const M2 = { ...M, c: M.c + (cermin ? -8 : 8) }; for (const d of [-1, 0, 1]) telusuri(M2, 'griffin', [M.benda[1].x + d, 2], undefined, 'griffin 2 ' + N); }
  for (const y of [1, 2, 3]) { const M = P(S.MEDAN.wyvern[0]); M.benda[0].y = M.benda[2].y = y; telusuri(M, 'wyvern', [M.mulai[0], y], { p: [M.benda[1].x], q: [5] }, `wyvern y=${y} ${N}`); }
  { const M = P(S.MEDAN.wyvern2[0]); for (const b of [M.benda[0], M.benda[1]]) telusuri(M, 'wyvern', [b.x + Math.sign(M.c - b.x), 1], undefined, 'wyvern 2 ' + N); }
}
console.log(`${tempat} tempat, ${soal} soal, ${salah} salah`, hitung); process.exit(salah ? 1 : 0);
