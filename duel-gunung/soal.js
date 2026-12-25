/* Medan dan soal Level 3. Tidak menyentuh kanvas atau panel, jadi bisa diperiksa sendiri dengan node uji-soal.js.
   Sasaran tiap giliran serang = satu titik puncak (p, q) pada musuh, sama untuk katana dan crossbow:
     katana   : lewat pijakan (x1, y1)  → a = (y1 − q) / (x1 − p)²
     crossbow : lewat crystal (r1, 0)   → a = −q / (r1 − p)², penanda di cerminannya r2 = 2p − r1
   Persamaan disimpan sebagai [a, p, q] untuk y = a(x − p)² + q. */
'use strict';
const puncakF = ([a, p, q]) => x => a * (x - p) ** 2 + q;
/* Lebar bagian atas (satuan) dan tebal platform; bukit dan tebing padat sampai tanah. */
const LEBAR = { 'bukit-S': 1.2, 'bukit-M': 1.85, 'bukit-L': 2.7, 'tebing-S': 1.3, 'tebing-M': 2.1, 'tebing-L': 3.25, 'platform-S': 1.3, 'platform-M': 2.05, 'platform-L': 3.2 };
const TEBAL = { S: 0.6, M: 0.8, L: 0.95 };
const jenis = n => n.split('-').slice(0, 2).join('-');
const kotakMedan = b => ({ kiri: b.x - LEBAR[jenis(b.n)] / 2, kanan: b.x + LEBAR[jenis(b.n)] / 2, atas: b.y, bawah: b.n.startsWith('platform') ? b.y - TEBAL[b.n.split('-')[1]] : 0 });
const didalam = (k, x, y, s = 0) => x > k.kiri - s && x < k.kanan + s && y < k.atas + s && y > k.bawah - s;

/* Susunan medan. c = tengah layar. Tiap musuh punya beberapa susunan; semuanya dicerminkan/digeser lewat pasangMedan. */
const MEDAN = {
  hawk: [
    { c: 1, mulai: [-3, 1], benda: [['platform-S-b', -3, 1], ['platform-M-a', 3, 4]] },
    { c: 1, mulai: [-2, 1], benda: [['platform-S-b', -2, 1], ['platform-M-b', 1, 4], ['platform-S-a', 4, 1]] },
  ],
  griffin: [
    { c: -2, mulai: [-6, 2], benda: [['platform-S-b', -6, 2], ['tebing-L', 2, 2], ['tebing-L', 10, 2]] },
    { c: -2, mulai: [-4, 2], benda: [['platform-S-b', -4, 2], ['tebing-L', 3, 2], ['tebing-L', 11, 2]] },
    { c: -2, mulai: [-4, 1], benda: [['platform-S-b', -4, 1], ['tebing-L', 3, 1], ['tebing-L', 11, 1]] },
    { c: -2, mulai: [-5, 1], benda: [['platform-S-b', -5, 1], ['tebing-L', 2, 1], ['tebing-L', 10, 1]] },
  ],
  wyvern: [
    { c: 2, mulai: [-1, 1], benda: [['bukit-S', -1, 1], ['bukit-L', 2, 4], ['bukit-S', 5, 1]] },
    { c: 2, mulai: [-2, 1], benda: [['bukit-S', -2, 1], ['bukit-L', 2, 4], ['bukit-S', 6, 1]] },
  ],
  wyvern2: [{ c: 2, mulai: [-1, 1], benda: [['platform-L-b', -2, 1], ['platform-L-a', 6, 1]] }],
};
const pasangMedan = (S, geser = 0, cermin = false) => { const f = x => (cermin ? 2 * S.c - x : x) + geser; return { c: S.c + geser, mulai: [f(S.mulai[0]), S.mulai[1]], benda: S.benda.map(([n, x, y]) => ({ n, x: f(x), y })) }; };
const kiriArena = M => M.c - 5, kananArena = M => M.c + 5;

/* ---------- Pijakan ---------- */
const TINGGI_PENDEKAR = 1.25;
/* Ketinggian pijakan di x yang tidak lebih tinggi dari y; null bila pendekar tidak muat di sana. */
function pijakanDi(M, x, y = 99) {
  let t = 0; for (const b of M.benda) { const k = kotakMedan(b); if (x > k.kiri + 0.2 && x < k.kanan - 0.2 && b.y <= y + 1e-6) t = Math.max(t, b.y); }
  for (const b of M.benda) { const k = kotakMedan(b); if (k.atas > t + 1e-6 && x > k.kiri - 0.3 && x < k.kanan + 0.3 && k.bawah < t + TINGGI_PENDEKAR) return null; }
  return t;
}
/* Titik pendaratan bila pendekar meluncur di lengkung f dari x1 ke arah s. */
function pendaratan(M, f, x1, s) {
  let ya = f(x1); for (let i = 1; i < 3000; i++) {
    const x = x1 + s * i * 0.005, y = f(x); if (y <= 0) return { x, y: 0 };
    for (const b of M.benda) { const k = kotakMedan(b); if (x > k.kiri && x < k.kanan && y <= k.atas && y > k.bawah - TINGGI_PENDEKAR) return ya >= k.atas - 1e-6 && y > k.bawah ? { x, y: b.y } : { x, y, bentur: true }; }
    ya = y;
  }
  return { x: x1, y: 0 };
}
const POLA_A = 9;   // penyebut terbesar yang bisa diisi siswa
function pecahan(v) { for (let d = 1; d <= POLA_A; d++) { const n = Math.abs(v) * d; if (Math.abs(n - Math.round(n)) < 1e-9) return [Math.round(n), d]; } return null; }
const rapi = v => { const f = pecahan(v); return !!f && f[0] >= 1 && f[0] <= 4; };

/* ---------- Giliran serang ---------- */
const BADAN_MUSUH = { hawk: [0.8, 0.45], griffin: [1, 0.6], wyvern: [1.4, 0.8] };
const bebasBadan = (M, m, p, q) => { const [w, h] = BADAN_MUSUH[m]; return q - h > 0.4 && M.benda.every(b => { const k = kotakMedan(b); return p + w < k.kiri || p - w > k.kanan || q - h > k.atas || q + h < k.bawah; }); };
function jalanBebas(M, f, a, b, s) { for (let i = 1; i < 200; i++) { const x = a + (b - a) * i / 200, y = f(x); if (M.benda.some(o => didalam(kotakMedan(o), x, y, Math.min(s, Math.abs(x - a), Math.abs(b - x))))) return false; } return true; }
/* Semua cara menyerang puncak (p, q) dari pijakan (x1, y1). */
function caraSerang(M, [x1, y1], p, q) {
  const h = { p, q, katana: null, crossbow: null, tolakK: 'rendah', tolakX: 'jarak' };   // tolak = alasan senjata itu tidak bisa dipakai
  if (q > y1 && p !== x1) {
    const a = (y1 - q) / (x1 - p) ** 2, f = puncakF([a, p, q]), s = Math.sign(p - x1), t = pendaratan(M, f, x1, s), x = Math.round(t.x);
    let kepala = true; for (let u = 0; u <= 1; u += 0.01) { const X = x1 + (t.x - x1) * u; if (M.benda.some(b => didalam(kotakMedan(b), X, f(X) + 1.1))) kepala = false; }
    h.tolakK = rapi(a) ? 'mendarat' : 'jarak';
    if (rapi(a) && kepala && !t.bentur && (t.x - p) * s > 0 && Math.abs(t.x - x) < 0.02 && pijakanDi(M, x, t.y) === t.y && x >= kiriArena(M) && x <= kananArena(M)) h.katana = { soal: [a, p, q], ke: [x, t.y] };
  }
  const L = []; for (let r = Math.ceil(kiriArena(M)); r <= kananArena(M); r++) {
    const d = Math.abs(r - p), r2 = 2 * p - r, a = -q / d ** 2; if (d < 2 || r2 < kiriArena(M) || r2 > kananArena(M) || !rapi(a) || r === x1 && y1 === 0 || r2 === x1 && y1 === 0) continue;
    h.tolakX = 'batu'; if ([r, r2].some(x => M.benda.some(b => didalam(kotakMedan(b), x, 0.3, 0.15)))) continue;
    if (!jalanBebas(M, puncakF([a, p, q]), r, r2, 0.22)) continue;
    const y0 = y1 + 0.75; let panah = true; for (let i = 6; i < 60; i++) { const u = i / 60; if (M.benda.some(b => didalam(kotakMedan(b), x1 + (r2 - x1) * u, y0 * (1 - u * u)))) { panah = false; break; } }
    if (panah) L.push({ soal: [a, p, q], r1: r, r2 });
  }
  if (L.length) h.crossbow = L; return h;
}
const terlindung = (M, p, q) => M.benda.some(b => { const k = kotakMedan(b); return b.n.startsWith('platform') && p > k.kiri && p < k.kanan && k.bawah > q && k.bawah - q < 2; });
/* Semua giliran serang dari satu pijakan. Tiap hasil dijamin punya minimal satu senjata yang bisa dipakai. */
function giliranSerang(M, m, F, { q: Q = [2, 3, 4, 5], p: P = null } = {}) {
  const L = []; for (let p = Math.ceil(kiriArena(M)) + 1; p <= kananArena(M) - 1; p++) for (const q of Q) {
    if (P && !P.includes(p) || Math.abs(p - F[0]) > 5 || Math.abs(p - F[0]) < 2 && q - F[1] > -2 || !P && !bebasBadan(M, m, p, q)) continue;
    const c = caraSerang(M, F, p, q); if (c.katana || c.crossbow) L.push({ ...c, lindung: terlindung(M, p, q) });
  }
  return L;
}
/* Tempat pendekar mendarat setelah terdorong ke arah s. Tidak pernah berbalik arah: bila sisi itu tidak punya soal berikutnya, ia bertahan di tempat. */
function terdorong(M, m, [x, y], s, opsi) {
  for (const d of [1, 2, 3]) { const X = x + s * d, Y = pijakanDi(M, X, y); if (Y == null || X < kiriArena(M) || X > kananArena(M)) continue; if (giliranSerang(M, m, [X, Y], opsi).length) return [X, Y]; }
  return [x, y];
}
/* Tengah arena babak kedua Griffin: di antara kedua tebing, jadi susunannya selalu sama berapa pun letak tebing pertama. */
const tengahTebing = M => (M.benda[1].x + M.benda[2].x) / 2;
/* Medan Griffin setelah gunung bergetar (Summit Tremor): platform dan tebing yang terlihat berganti ketinggian, atau batu melayang di tengah muncul/runtuh.
   → daftar susunan benda; urutan benda lama tidak berubah, batu tengah selalu yang terakhir. */
function susunanGetar(M) {
  const lihat = b => Math.abs(b.x - M.c) < 5.5, tengah = M.benda.find(b => b.tengah), dasar = M.benda.filter(b => !b.tengah); let L = [[]];
  for (const b of dasar) { const Y = !lihat(b) ? [b.y] : b.n.startsWith('platform') ? [1, 2, 3, 4] : [1, 2, 3]; L = L.flatMap(k => Y.map(y => [...k, { ...b, y }])); }
  if (!dasar.some(b => lihat(b) && b.n.startsWith('platform'))) L = L.flatMap(k => [k, ...[1, 2, 3, 4].map(y => [...k, { n: 'platform-S-a', x: M.c, y, tengah: true }])]);
  const kunci = B => B.map(b => b.y).join() + (B.some(b => b.tengah) ? 't' : ''), kini = kunci([...dasar, ...(tengah ? [tengah] : [])]); return L.filter(B => kunci(B) !== kini);
}
/* Rising Peak: ketinggian bukit sisi (y) dan bukit wyvern (t) yang memberi soal rapi dari bukit sisi. → [{ y, t, a }] */
function susunanBukit(M) {
  const L = [], [A, B] = M.benda; for (const t of [3, 4]) for (const y of [1, 2, 3]) { const N = { ...M, benda: M.benda.map((b, i) => ({ ...b, y: i === 1 ? t : y })) }, V = giliranSerang(N, 'wyvern', [A.x, y], { p: [B.x], q: [t + 1] })[0]; if (V && V.katana) L.push({ y, t, a: V.katana.soal[0] }); }
  return L;
}
/* Membaca puncak sendiri: 2 × 2 pilihan (x dan y puncak), pengecohnya tanda terbalik di dalam kurung dan tinggi yang meleset satu. */
function pilihanBaca([a, p, q]) { const P = p ? -p : 1, K = q > 3 ? q - 1 : q + 1; return [[p, q], [P, q], [p, K], [P, K]].map(([x, y]) => [a, x, y]); }
/* Tempat pendekar sesudah medannya menjadi B: ikut naik atau turun bersama pijakannya. null bila ia tidak muat di sana. */
function ikutMedan(M, B, [x, y]) {
  const i = y ? M.benda.findIndex(b => { const k = kotakMedan(b); return b.y === y && x > k.kiri && x < k.kanan; }) : -1; if (y && (i < 0 || M.benda[i].tengah && !B.some(b => b.tengah))) return null;
  const Y = i < 0 ? 0 : M.benda[i].tengah ? B.find(b => b.tengah).y : B[i].y; return pijakanDi({ ...M, benda: B }, x, Y) === Y ? [x, Y] : null;
}
/* ---------- Soal bertahan ---------- */
/* Tukikan: lembah dengan titik terendah di badan pendekar (x1, y1 + 1), dimulai dari (x0, y0). */
function soalTukik(M, [x1, y1]) {
  const L = [], q = y1 + 1; for (const s of [-1, 1]) for (const d of [3, 4]) for (const k of [1, 2, 3, 4]) { const x0 = x1 + s * d, y0 = q + k, a = k / d ** 2; if (y0 > 5.5 && y0 > 6 || y0 < 3 || x0 < kiriArena(M) + 0.5 || x0 > kananArena(M) - 0.5 || !rapi(a) || !jalanBebas(M, puncakF([a, x1, q]), x0, x1, 0.45)) continue; L.push({ soal: [a, x1, q], dari: [x0, y0] }); }
  return L;
}
/* Terkaman Griffin dari pijakannya (x0, y0) lewat puncak ke pijakan pendekar. */
function soalTerkam(M, [x0, y0], [x1, y1]) {
  const L = []; for (let p = Math.min(x0, x1) + 1; p < Math.max(x0, x1); p++) for (const q of [3, 4, 5, 6]) { if (q <= Math.max(y0, y1)) continue; const a = (y1 - q) / (x1 - p) ** 2; if (Math.abs(puncakF([a, p, q])(x0) - y0) > 1e-9 || !rapi(a) || !jalanBebas(M, puncakF([a, p, q]), x0, x1, 0)) continue; L.push({ soal: [a, p, q], dari: [x0, y0] }); }
  return L;
}
/* Lemparan batu wyvern dari puncak bukitnya (cx). Persamaan diberi, siswa mencari x batu di ketinggian pijakannya (t = y1).
   lintas: 'kena' = tepat di pendekar, 'lewat' = melayang di atas kepalanya, 'pendek' = jatuh di depannya. akhir = tempat batu pecah.
   Ketinggian yang ditanyakan selalu sama, jadi jawabannya tidak terlihat dari letak pendekar. */
function soalBatu(M, cx, [x1, y1]) {
  const L = [], s = Math.sign(x1 - cx); for (let d = 1; d <= 2; d++) for (const q of [5, 6]) for (const [lintas, x] of [['kena', x1], ['lewat', x1 + s], ['lewat', x1 + 2 * s], ['pendek', x1 - s]]) {
    const p = cx + s * d, b = (x - p) * s; if (b < 1) continue; const a = (y1 - q) / b ** 2, f = puncakF([a, p, q]), n = pecahan(a); if (!n || n[0] > 4) continue;
    if (!jalanBebas(M, f, cx + s * 0.2, lintas === 'lewat' ? x1 : x, 0.15) || lintas === 'lewat' && f(x1) < y1 + 1.5) continue;
    let u = x; if (lintas !== 'kena') while (f(u) > 0 && Math.abs(u - M.c) < 6.5 && !M.benda.some(o => didalam(kotakMedan(o), u, f(u)))) u += s * 0.02;
    L.push({ soal: [a, p, q], jatuh: x, t: y1, lintas, akhir: u });
  }
  return L;
}

/* ---------- Pengecoh. Pilihan pertama selalu yang benar; lewat = lengkungnya melewati titik awal. ---------- */
const samaS = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
/* Empat pilihan = 2 puncak × 2 nilai a, supaya tidak ada pilihan yang menonjol karena paling mirip dengan yang lain.
     hitung = false: a dan −a. Cukup membaca puncak dan tanda a.
     hitung = true : dua nilai a bertanda sama. Puncak saja tidak cukup, siswa harus memeriksa titik awal. */
function pilihanPuncak([a, p, q], [x1, y1], hitung = false) {
  const satu = L => L[Math.floor(Math.random() * L.length)], sisi = Math.random() < 0.5 ? 1 : -1; let P = p ? [-p, q] : hitung ? [sisi, q] : [q, 0], A = -a;
  if (hitung) {
    // puncak tetangga dengan a yang juga melewati titik awal: melewati titik awal saja juga tidak cukup
    const dekat = [p - 1, p + 1].filter(v => (v - x1) * (p - x1) > 0).map(v => [v, (y1 - q) / (x1 - v) ** 2]).filter(v => rapi(v[1]));
    if (dekat.length && Math.random() < 0.5) { const v = satu(dekat); P = [v[0], q]; A = v[1]; }
    else {   // a terlalu lebar atau terlalu sempit (termasuk lupa mengkuadratkan), sama seringnya
      const calon = [(y1 - q) / Math.abs(x1 - p), a * 2, a / 2, a * 3, a / 3].filter(v => rapi(v) && Math.abs(v - a) > 1e-9), besar = calon.filter(v => Math.abs(v) > Math.abs(a)), kecil = calon.filter(v => Math.abs(v) < Math.abs(a));
      A = besar.length && kecil.length ? (sisi > 0 ? besar[0] : kecil[0]) : calon[0];
    }
  }
  return [[a, p, q], [A, p, q], [a, ...P], [A, ...P]].map(o => ({ soal: o, lewat: Math.abs(puncakF(o)(x1) - y1) < 1e-9 }));
}
/* Tiga nilai a untuk bantuan: benar, tanda terbalik, lupa mengkuadratkan. */
function pilihanA([a, p, q], [x1, y1]) { const L = [a, -a]; for (const v of [(y1 - q) / Math.abs(x1 - p), 1 / a, a * 2, a / 2]) if (rapi(v) && L.length < 3 && !L.some(k => Math.abs(k - v) < 1e-9)) L.push(v); return L; }
if (typeof module !== 'undefined') module.exports = { MEDAN, pasangMedan, giliranSerang, terdorong, susunanGetar, ikutMedan, tengahTebing, susunanBukit, pilihanBaca, soalTukik, soalTerkam, soalBatu, pilihanPuncak, pilihanA, pijakanDi, pendaratan, puncakF, caraSerang, terlindung, kotakMedan, rapi };
