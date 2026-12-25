/* Alur pertarungan Werewolf King: fase crossbow → pergantian fase → fase cakar → Crimson Frenzy → permata kembali → pemurnian.
   Semua tokoh memakai satu dunia yang sama (x −12..14) dan kamera selalu bergeser halus, jadi tidak ada layar hitam antarfase. */
'use strict';
const H = G.hero, R = G.raja, SR = COMBAT.serangan;
class Tumbang extends Error {}
const arahKe = (a, b) => b > a ? 1 : -1;
const fokus = (a, b) => { G.kamT = (a + b) / 2 - 5.4; };

/* ---------- Nyawa ---------- */
function perbaruiHp(catatan) { BarNyawa.boss(G.bar && !melawanKawanan() ? { nama: 'Werewolf King', wajah: 'raja', nyawa: R.hp, maks: COMBAT.raja.nyawa, batas: [COMBAT.raja.nyawaFaseCakar], catatan } : null); }
function pulihkanHero(n) { if (n <= H.hp) return; angkaTerbang(H.x, H.y + 2.1, n - H.hp, 'pulih', 'pemain'); H.hp = n; }
async function kenaHero(dasar, dorong = 0) {
  const n = Math.max(1, Math.round(dasar * G.tingkat.damageRaja)); H.hp -= n; perbaruiHp(); pose(H, 'pkena', [0, 1, 2, 3, 4, 5, 6], 75); H.putih = G.t + 120; goyang(240, 4); angkaTerbang(H.x, H.y + 2.1, n, 'pemain');
  const x = H.x, y = H.y; await gerak(y > 0.1 ? 620 : 420, u => { H.x = x + dorong * u; if (y > 0.1) H.y = y * (1 - u * u) + 0.5 * Math.sin(Math.PI * u); }, keluar); if (y > 0.1) { H.y = 0; debu(H.x); }
  if (H.hp <= 0) { await tunggu(700); throw new Tumbang(); }
  await tunggu(180); siagaHero();
}
function kenaRaja(n, batas = 0, besar = false) {   // batas = nyawa terendah di fase ini
  n = Math.min(n, R.hp - batas); if (n > 0) { R.hp -= n; angkaTerbang(R.x, melawanKawanan() ? R.y + R.tinggi : 2.9, n, 'musuh', 'musuh', besar); perbaruiHp(); if (G.lanjutan && RAJA_BERTAHAN.includes(G.simpan) && !COMBAT.raja.pulihSaatTumbang) simpanRaja(); } R.putih = G.t + 90; goyang(160, 4);
}
/* ---------- Gerak dasar ---------- */
const siagaHero = () => pose(H, 'diam', [0, 1, 2, 3], 230, true);
async function jalanHero(x, arahAkhir) {
  const a = H.x, d = Math.abs(x - a); if (d > 0.05) { H.arah = arahKe(a, x); pose(H, 'jalan', [0, 1, 2, 3, 4, 5, 6, 7], 70, true); await gerak(160 + d * 190, u => { H.x = lerp(a, x, u); }); }
  if (arahAkhir) H.arah = arahAkhir; siagaHero();
}
/* Pendekar hanya berpindah karena terhempas, menghindar, atau menyerang. */
/* Bilangan bulat terdekat ke arah itu, paling sedikit min satuan jauhnya dan tetap di dalam arena. */
function pijakan(arah, min = 0.6, dari = H.x) { const t = arah > 0 ? Math.ceil(dari + min - 1e-6) : Math.floor(dari - min + 1e-6), [a, b] = ARENA.hero, c = Math.min(b, Math.max(a, t)); return (c - dari) * arah > 0 ? c : Math.round(dari); }
/* Terhempas ke x: terangkat, terlempar, terseret, berlutut, bangkit. Tanpa damage. Bila x = tempatnya berdiri, pendekar hanya menahan. */
async function hempas(x) {
  const a = H.x, d = Math.abs(x - a), pendek = d < 1.5; if (d < 0.05) { pose(H, 'terhempas', [3, 5], 170); debu(a); await tunggu(340); siagaHero(); return; }
  H.arah = -arahKe(a, x); pose(H, 'terhempas', pendek ? 0 : [0, 1], 90); let seret = false, td = 0;
  await gerak(420 + d * 95, u => {
    H.x = lerp(a, x, u); H.y = u < 0.6 ? (0.45 + d * 0.12) * Math.sin(Math.PI * u / 0.6) : 0;
    if (u >= 0.6) {
      if (!seret) { seret = true; pose(H, 'terhempas', pendek ? 3 : [2, 3], 70); }
      if (G.t - td > 70) { td = G.t; debu(H.x - arahKe(a, x) * 0.3, { skala: 0.6 }); if (frame(H) === 3) fx('gkejut', [10, 11], 45, H.x + H.arah * 46 / U, 0, { arah: H.arah }); }   // ujung pedang menggores lantai
    }
  }, keluar);
  H.x = x; H.y = 0; if (!pendek) { pose(H, 'terhempas', 4); await tunggu(150); } pose(H, 'terhempas', 5); await tunggu(130); siagaHero();
}
/* Gelombang kejut merambat di lantai ke kiri dan kanan. Digambar di belakang tokoh supaya pendekar tidak tertutup. */
function shockwave(x, kuat = 1) {
  goyang(300, 4 + 2 * kuat); debu(x, { skala: 1.2 + 0.3 * kuat }); fx('gkejut', [0, 1], 60, x, 0, { skala: kuat });
  G.fx.push({ t0: G.t + 100, d: 700, belakang: true, gambar: u => {
    if (u < 0) return; const v = 1 - (1 - u) ** 1.7, f = u > 0.86 ? 9 : u > 0.72 ? 8 : 4 + Math.floor((G.t / 70) % 4);
    for (const s of [-1, 1]) tempel('gkejut', f, x + s * (0.7 + 5 * v), 0, { arah: s, skala: kuat * (1 - 0.35 * u), alpha: Math.min(1, (1 - u) * 5) });
  } });
}
/* Shockwave dari titik x, pendekar terhempas saat gelombangnya sampai. */
async function kejut(x, ke, kuat = 1) { shockwave(x, kuat); await tunggu(Math.min(260, Math.abs(H.x - x) * 45)); await hempas(ke); }
async function dashHero(x, arah, jenis = 'dashMaju') {   // melesat rendah ke depan
  const a = H.x, d = Math.abs(x - a); if (d < 0.05) return; H.arah = arah || arahKe(a, x); if (jenis === 'dashMaju') { pose(H, jenis, 0); await tunggu(70); }
  pose(H, jenis, jenis === 'dashMaju' ? 1 : 0); debu(a, { skala: 0.8 }); H.jejak = true; await gerak(110 + d * 45, u => { H.x = lerp(a, x, u); }, keluar); H.jejak = false;
}
async function dashMundur(x) {   // menghindar ke belakang, tetap menghadap lawan
  const a = H.x, d = Math.abs(x - a); if (d < 0.05) { pose(H, 'mundurP', 3); await tunggu(260); siagaHero(); return; }
  pose(H, 'mundurP', 1); await tunggu(50); pose(H, 'mundurP', 2); debu(a, { skala: 0.8 }); H.jejak = true;
  await gerak(230 + d * 55, u => { H.x = lerp(a, x, u); H.y = 0.3 * Math.sin(Math.PI * u); }, keluar); H.y = 0; H.jejak = false; pose(H, 'mundurP', 3); debu(x, { skala: 0.7 }); await tunggu(170); siagaHero();
}
async function lolosHero(dx, tinggi = 0.9, ms = 520) {   // melompat menghindar
  const x = H.x; pose(H, 'lolos', [1, 2, 3, 4, 5, 6], ms / 6); await gerak(ms, u => { H.x = x + dx * u; H.y = tinggi * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (u < 0.87 ? 1 : 0); }); H.y = 0; pose(H, 'lolos', [6, 7], 90); await tunggu(150); siagaHero();
}
function siagaRaja() {
  if (melawanKawanan()) return Kawanan.siaga();
  if (G.fase === 'crossbow') pose(R, 'xbow', G.terisi ? 0 : 9, 200, false, false), R.f = G.terisi ? [0, 1] : [9, 10], R.d = 420, R.ulang = true;
  else if (G.fase === 'cakar') pose(R, 'siaga', 0, 200, false, true);
  else pose(R, 'amuk', 0, 200, false, true);
}
/* Raja melompat ke x (melewati pendekar bila perlu), selalu mendarat menghadap pendekar. */
const LOMPAT = { crossbow: () => ['xbow', G.terisi ? 11 : 14, 12, 11, 'xbow'], cakar: () => ['terjang', 0, 2, 0, 'darat'], frenzy: () => ['fterjang', 0, 3, 0, 'fdarat'] };
async function lompatRaja(ke, heroNanti = H.x, kait = {}) {   // kait: tolak / darat = akibat pada pendekar saat raja menolak tanah / mendarat
  const a = R.x, d = Math.abs(ke - a); if (d < 0.05) return;
  const lewat = (a - H.x) * (ke - H.x) < 0, [s, siap, udara, darat, sd] = LOMPAT[G.fase](), s0 = arahKe(a, ke);
  const mundur = !lewat && s0 !== R.arah;   // menjauh: tetap menghadap pendekar
  if (!mundur) R.arah = s0; if (mundur && G.fase !== 'crossbow') pose(R, 'mundur', 0); else pose(R, s, siap); await tunggu(lewat ? 420 : 220);
  if (mundur && G.fase !== 'crossbow') pose(R, 'mundur', 2); else if (G.fase === 'frenzy') pose(R, 'amuk', 3); else pose(R, s, udara);
  debu(a); R.jejak = true; if (lewat) pose(H, 'lolos', 1); const akibat = kait.tolak ? [kait.tolak()] : [];
  await gerak(lewat ? 420 + d * 42 : 260 + d * 60, u => { R.x = lerp(a, ke, u); R.y = (lewat ? 2.7 : Math.min(0.9, 0.35 + d * 0.12)) * Math.sin(Math.PI * u); if (lewat && u > 0.55) H.arah = s0; });
  R.y = 0; R.jejak = false; goyang(140, lewat ? 4 : 2); debu(ke); if (lewat) siagaHero(); if (kait.darat) akibat.push(kait.darat());
  if (G.fase === 'crossbow') { pose(R, 'xbow', darat); await tunggu(170); }
  else if (mundur) { pose(R, 'mundur', 3); await tunggu(170); } else { pose(R, sd, [0, 1], 110); await tunggu(220); if (lewat) { pose(R, sd, [2, 3], 120); await tunggu(230); } }
  R.arah = arahKe(ke, heroNanti); siagaRaja(); await Promise.all(akibat);
}
/* ---------- Crystal besar melayang (fase crossbow) ---------- */
const diAtasRaja = () => [R.x, 3.55 + (R.y || 0) * 0.45];

/* =====================================================================  FASE CROSSBOW  ===================================================================== */
const titikTeks = V => `penanda <b>(${T(V.p)}, 0)</b> · crystal <b>(${T(V.r)}, 0)</b>`;
async function huntersMark(V) {
  const C = SR.huntersMark, s = arahKe(V.p, V.r); banner(C.nama); pose(R, 'xbow', [2, 3], 260);
  let cincin = 0; const lingkar = () => { const r = lerp(30, 9, cincin); for (const [w, c] of [[4, 'rgba(20,8,20,.8)'], [2, Math.floor(G.t / 160) % 4 ? '#ff463c' : '#ffdca0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(SX(V.p), SY(0), r, r * 0.4, 0, 0, 7); g.stroke(); } };
  const f = { gambar: lingkar, d: 1e9, t0: G.t, belakang: true }; G.fx.push(f);
  const { benar } = await qte({ judul: `${C.nama}: hindari panah!`, op: acak(C.operasi)[0], waktu: C.waktu, ket: 'Raja membidik titik di kakimu.', tiap: u => { cincin = u; } });
  G.fx.splice(G.fx.indexOf(f), 1); G.terisi = false; pose(R, 'xbow', [4, 5, 6, 7, 8], 55); const ux = V.r - s * 2.35, uy = 1.72, sud = Math.atan2(uy, V.p - ux); fx('efx', [5, 6, 7], 60, ux, uy, { arah: -s });
  G.baut = { x: ux, y: uy, putar: sud }; const terbang = gerak(230, u => { G.baut.x = lerp(ux, V.p, u); G.baut.y = uy * (1 - u); });
  const hindar = benar ? lolosHero(-s * 1.5) : null; await terbang; debu(V.p); goyang(90, 2); siagaRaja();
  if (benar) await hindar; else await kenaHero(C.damage, -s);
  await tunggu(benar ? 350 : 1300);
}
/* Persamaan benar: cahaya menyusuri lintasan dari penanda ke raja dan langsung melukainya. Hasil: true bila fase ini selesai. */
async function cahayaLintasan(V, f, s, xk, xh, batas) {
  teksPanel(SR.arcReturn.nama, '✓ Persamaan tepat! Cahaya menyusuri lintasanmu sampai ke raja.', 'benar'); banner(SR.arcReturn.nama, 900); let n = 0;
  await gerak(260 + 50 * Math.abs(V.r - V.p), u => { if (u * 9 >= n) { n++; const x = lerp(xk, xh, u); kilau(x, f(x), 0.8); } });
  pose(R, 'xbow', 13); kenaRaja(SR.arcReturn.persamaan, batas); await tunggu(450); siagaRaja(); return R.hp <= batas;
}
async function crimsonVolley(V, pilih) {
  const C = SR.crimsonVolley, A = SR.arcReturn, s = arahKe(V.p, V.r), f = fungsi(V.opsi[0]), o = V.opsi[pilih], tepat = pilih === 0, gn = fungsi(o), batas = COMBAT.raja.nyawaFaseCakar;
  let xk = V.p; while (Math.abs(f(xk)) < 0.5) xk += s * 0.01;   // titik tangkis: dekat penanda, setinggi bilah
  let xh = V.r - s * 0.05; if (f(V.r - s * 0.5) > 0) { xh = xk; while (!(Math.abs(xh - V.r) < 1.3 && f(xh) < 2.3)) xh += s * 0.02; }
  const akar2 = o[1] === V.p ? o[2] : o[1], jumlah = tepat ? C.jumlahBola : C.bolaSaatSalah; let kembali = 0;
  if (tepat && await cahayaLintasan(V, f, s, xk, xh, batas)) return kembali;
  for (let i = 0; i < jumlah; i++) {
    await tunggu(V.jeda[i % V.jeda.length]); fx('efx', [4], 160, V.r, 0.05); await tunggu(160); fx('efx', [5, 6], 80, V.r, 0.1); if (G.kristal) G.kristal.y += 0.12;
    const b = { fn: f, x: V.r, arah: -s }; G.bola.push(b); const jalan = p => { b.x = lerp(V.r, xk, p); };
    let p = 0;   // bola melesat dulu, lalu melambat selama siswa berhitung
    const { benar } = await qte({ judul: `${C.nama} ${i + 1}/${jumlah}: tangkis!`, op: C.operasi[i % C.operasi.length], waktu: C.waktu, ket: 'Tangkis bola di titik penanda.', tiap: u => { p = 0.86 * (1 - (1 - u) ** 2.6); jalan(p); } });
    const p0 = p; await gerak(120 + 360 * (1 - p0), u => jalan(lerp(p0, 1, u))); G.bola.length = 0;
    if (!benar) { fx('efx', [8, 9, 10, 11], 70, H.x, 0.7); await kenaHero(C.damage); await tunggu(1150); pose(H, 'tangkis', 0); continue; }
    pose(H, 'tangkis', [1, 2, 3], 110); fx('efx', [8, 9, 10, 11], 55, xk, f(xk)); goyang(110, 3);
    if (tepat) {
      banner(A.nama, 900); const c = { fn: f, x: xk, arah: s }; G.bola.push(c); await gerak(300 + 70 * Math.abs(V.r - V.p), u => { c.x = lerp(xk, xh, u); }); G.bola.length = 0; kembali++;
      fx('bola', [5, 6, 7], 90, xh, f(xh)); pose(R, 'xbow', 13); const x = R.x; kenaRaja(A.damage, batas); await gerak(200, u => { R.x = x + s * 0.2 * Math.sin(Math.PI * u); }); R.x = x; await tunggu(200); siagaRaja(); if (R.hp <= batas) break;   // fase selesai: sisa bola tidak perlu ditangkis
    } else {
      setUmpan('✓ Tertangkis, tetapi bola mengikuti persamaan pilihanmu.', 'benar'); const xa = V.p + (akar2 > V.p ? 0.12 : -0.12), c = { fn: gn, x: xa, arah: arahKe(xa, akar2) }; G.bola.push(c);
      const naik = o[0] > 0, y0 = G.y0T, kam = G.kamT; if (naik) G.y0T = -2.65; if (akar2 < G.kamT + 0.6 || akar2 > G.kamT + 10.2) G.kamT = (V.p + akar2) / 2 - 5.4; await gerak(420 + 80 * Math.abs(akar2 - V.p), u => { c.x = lerp(xa, akar2, u); }); G.bola.length = 0; fx('bola', [5, 6, 7], 90, akar2, 0); debu(akar2); await tunggu(260); G.y0T = y0; G.kamT = kam;
    }
    pose(H, 'tangkis', 0);
  }
  return kembali;
}
const ALASAN = {
  'tanda-a': (V, o) => V.opsi[0][0] < 0 ? 'Nilai a positif membuat lengkung terbuka ke atas, padahal bola melambung seperti bukit. Nilai a harus negatif.' : 'Nilai a negatif membuat bukit, padahal bola menyelam seperti lembah. Nilai a harus positif.',
  'tanda-akar': (V, o) => `Tanda akar terbalik: faktor ${faktor(o[2])} bernilai nol di x = ${T(o[2])}, sedangkan crystal ada di x = ${T(V.r)}.`,
  keduanya: (V, o) => `${ALASAN['tanda-a'](V, o)} ${ALASAN[o[2] === lawan(V.r) ? 'tanda-akar' : 'akar'](V, o)}`,
  akar: (V, o) => `Faktor ${faktor(o[2])} memberi akar x = ${T(o[2])}, sedangkan crystal ada di x = ${T(V.r)}.`,
};
/* Soal pilihan persamaan. Setelah beberapa kali salah pada jenis yang sama, satu pengecoh dihilangkan. Hasil: indeks opsi (0 = tepat). */
const salahJenis = {};
async function tanya(jenis, V, o) {
  let urut = acak(V.opsi.map((_, i) => i)); if ((salahJenis[jenis] || 0) >= COMBAT.bantuanSetelahSalah) { const buang = urut.find(i => i); urut = urut.filter(i => i !== buang); }
  if ((salahJenis[jenis] || 0) >= COMBAT.bantuanSetelahSalah) batuAsal.hitung(V.r, G.t);   // langkah dari 0 ke titik yang memang sudah terlihat
  const i = urut[await pilihan({ ...o, daftar: urut.map(i => ({ html: rumus(...V.opsi[i]), benar: i === 0 })) })]; batuAsal.hitung(null);
  if (o.dipakai && o.dipakai.ult) { if (i) aturKombo(KB.ultimateGagal); } else tambahKombo(i ? KB.persamaanSalah : KB.persamaanBenar);
  DATA[i ? 'pilihSalah' : 'pilihBenar']++; catatRekap(jenis, !i); salahJenis[jenis] = i ? (salahJenis[jenis] || 0) + 1 : 0; return i;
}
async function lukisKurva(o, dari, ke, warna = '#ffe296') { const k = { fn: fungsi(o), dari, ke, warna, u: 0 }; G.kurva.push(k); await gerak(450, u => { k.u = u; }, halus); return k; }
/* Jawaban salah tidak diulang: jalur yang benar ditampilkan sampai siswa menekan Lanjut, lalu serangan berikutnya. */
const penjelasan = (html, benar) => dialog('Lihat lintasannya', `${html}<br>Jawaban tepat: ${rumus(...benar)}`);
/* Soal mengikuti pendekar: kandidat {P, V} yang pas dengan posisinya. Dipilih yang persamaannya belum pernah muncul dan polanya paling jarang dipakai. */
const terpakai = new Map(), soalTerpakai = new Set();
function pilihSoal(kandidat) {
  const paksa = Q.get('variasi'), n = P => terpakai.get(P) || 0; let L = kandidat; const saring = f => { const M = L.filter(f); if (M.length) L = M; };
  if (paksa != null) saring(k => k.daftar[paksa] === k.P);
  saring(k => k.V.opsi.length === 4); saring(k => !soalTerpakai.has(kunciSoal(k.V.opsi[0]))); const min = Math.min(...L.map(k => n(k.P))); saring(k => n(k.P) === min);
  const k = L[Math.floor(Math.random() * L.length)]; terpakai.set(k.P, n(k.P) + 1); soalTerpakai.add(kunciSoal(k.V.opsi[0])); return k.V;
}
const dalam = (x, [a, b]) => x >= a && x <= b;
/* Tempat berikutnya di fase crossbow: raja mendarat di V.r dan shockwave-nya menghempas pendekar ke V.p. */
function volleyBerikut(pertama) {
  const x = H.x, kini = arahKe(x, R.x), L = [];
  if (pertama) return pilihSoal([{ P: VOLLEY[0], daftar: VOLLEY, V: susunVolley(VOLLEY[0], Math.round(x), kini) }]);
  for (const maks of [P => P.D - 2.4, () => 3.5]) if (!L.length) for (const sisi of [kini, -kini]) for (const P of VOLLEY)   // dorongan lebih jauh hanya di tepi arena
    for (let p = Math.ceil(x - 3.2); p <= x + 3.2; p++) {
    const dorong = (p - x) * -sisi, r_ = p + sisi * P.D; if (dorong < 0.5 || dorong > maks(P) || !dalam(p, [-5, 4]) || !dalam(r_, [-9, 6]) || Math.abs(r_ - R.x) < 1.4) continue;
    const k = { P, daftar: VOLLEY, V: susunVolley(P, p, sisi) }; L.push(k); if (sisi !== kini) L.push(k, k);   // lebih sering pindah ke belakang pendekar
  }
  return pilihSoal(L);
}
async function seranganCrossbow(V, pertama) {
  const s = arahKe(V.p, V.r); siagaHero(); G.titik = []; G.kurva = []; G.lorong = [];
  if (!G.terisi) { G.terisi = true; siagaRaja(); kilau(R.x + R.arah * 1.6, 1.8); await tunggu(350); }
  const sisi = arahKe(H.x, R.x); G.kamT = sisi === s ? V.kam : (V.kam + G.kamT) / 2;
  if (!pertama) { if (sisi !== s) banner('Raja pindah ke belakang'); await lompatRaja(V.r, V.p, { tolak: async () => { G.kamT = V.kam; }, darat: () => kejut(V.r, V.p) }); }
  H.arah = s; siagaHero();
  G.y0T = V.y0; await tunggu(250); await huntersMark(V);
  await dashHero(V.p - s * 0.8, s); pose(H, 'dashMaju', 2);   // melesat kembali ke penanda sambil bersiap menangkis
  teksPanel(SR.crimsonVolley.nama, 'Crystal turun ke kaki raja…'); banner(SR.crimsonVolley.nama); G.kristal.ikut = () => [V.r, 0.04]; await tunggu(650); fx('effz', [8], 180, V.r, 0.2);
  G.titik = [{ x: V.p, warna: '#e8c040' }, { x: V.r, warna: '#ff5a50' }];
  const i = await tanya('volley', V, { judul: `Lintasan ${V.nama}`, ket: V.selam ? '3 bola menyelam ke bawah tanah, lalu muncul di penanda. Pilih *persamaannya*.' : '3 bola melambung dari crystal ke penanda. Pilih *persamaannya*.', titik: titikTeks(V), tombol: 'Siap menangkis!', umpan: 'Kedua titik itu adalah akar fungsinya.' }), o = V.opsi[i];
  const k = await lukisKurva(o, V.p, o[2]); await crimsonVolley(V, i);
  if (i) { k.warna = '#ff786e'; G.kurva.push({ fn: fungsi(V.opsi[0]), dari: V.r, ke: V.p, warna: '#78e678' }); await penjelasan(ALASAN[o[3]](V, o) + ' Garis hijau adalah jalur bola yang sebenarnya.', V.opsi[0]); }
  G.kurva = []; G.titik = []; G.baut = null; G.lorong = []; G.y0T = -0.9; G.kristal.ikut = diAtasRaja; siagaHero(); await tunggu(500);
}
async function faseCrossbow() {
  const batas = COMBAT.raja.nyawaFaseCakar;
  for (let i = 0; R.hp > batas; i++) { teksPanel('Fase crossbow', 'Raja bersiap menembak…'); await seranganCrossbow(volleyBerikut(!i), !i); }
}

/* =====================================================================  PERGANTIAN FASE: crossbow dibuang, permata menancap  ===================================================================== */
const tangan = (dx, dy) => () => [R.x + R.arah * dx / U, dy / U];   // titik pada badan raja (piksel dari sumbu badan, dari tanah)
async function pergantianFase() {
  G.gridT = 0; teksPanel('Raja murka', `Nyawanya tinggal ${R.hp}. Ia membuang crossbow-nya…`); G.kristal.ikut = diAtasRaja; G.kristal.bara = true;
  if (R.x < H.x) { const t = Math.min(1, pijakan(-1)); G.kamT = (t + 5.4) / 2 - 5; await lompatRaja(5.4, t, { darat: () => kejut(5.4, t, 1.3) }); }   // selalu berakhir di sisi kanan, dekat tempat crossbow akan jatuh
  fokus(H.x, R.x + 1.5); pose(R, 'xbow', 13); goyang(300, 3); await tunggu(500); pose(R, 'xbow', [16, 20], 420, true); await tunggu(250);
  // dua permata kecil lepas dari crossbow dan mulai melayang di atas mahkota
  const px = R.x + R.arah * 123 / U; for (let i = 0; i < 2; i++) { G.kecil.push({ x: px, y: 2.05, ikut: true }); kilau(px, 2.05); await tunggu(260); }
  await tunggu(320);   // permata besar tetap di atas kepala saat raja berbalik, jadi tidak melintasi wajahnya
  // berbalik, ancang-ancang, lempar ke belakang ke tempat tetap
  pose(R, 'xbow', 15); await tunggu(160); G.kamT = Math.max(G.kamT, X_CROSSBOW - 8.6); R.arah = 1; await tunggu(330); pose(R, 'xbow', 17); goyang(120, 3);
  const x0 = R.x + 1.7, y0 = 2.2, X = G.xbow = { s: 'xkosong', f: 0, x: x0, y: y0, putar: 0 }, akhir = 23 * Math.PI / 180;
  await gerak(820, u => { X.x = lerp(x0, X_CROSSBOW, u); X.y = lerp(y0, 0.55, u) + 2.1 * Math.sin(Math.PI * u) * (1 - u * 0.3); X.putar = u * (Math.PI * 4 + akhir); });
  Object.assign(X, { s: 'rebah', f: 0, x: X_CROSSBOW, y: 0, putar: null }); debu(X_CROSSBOW); goyang(120, 3); await tunggu(420);
  // telapak terangkat, permata membesar lalu menancap di tangan dominan
  R.arah = -1; pose(R, 'xbow', 18); fokus(H.x, R.x + 0.5); G.kristal.tau = 170; G.kristal.ikut = tangan(-57, 112); await gerak(760, u => { G.kristal.skala = 1 + 0.35 * Math.sin(u * Math.PI / 2); }); R.getar = true; await tunggu(320);
  const k = G.kristal; k.ikut = null; const a = [k.x, k.y], b = tangan(-56, 61)(); await gerak(110, u => { k.x = lerp(a[0], b[0], u); k.y = lerp(a[1], b[1], u); }, u => u * u);
  G.kristal = null; R.getar = false; G.fase = 'cakar'; siagaRaja(); R.putih = G.t + 90; R.merah = 0.85; fx('efx', [8, 9, 10, 11], 80, b[0], b[1], { skala: 1.4 }); goyang(420, 6); batuAsal.goyahkan(G.t, 1500, 0.6); await gerak(520, u => { R.merah = 0.85 * (1 - u); }); R.merah = 0;
  G.gridT = 1; await raung();
}
/* Raungan: riak dari mulut, bulan memerah, pendekar terdorong mundur. */
async function raung(tinggi = 1.75, ke = pijakan(-arahKe(H.x, R.x))) {
  G.merahT = 1; const t0 = G.t, xm = R.x + R.arah * 0.6;
  G.fx.push({ t0, d: 1100, gambar: u => { for (let c = 0; c < 3; c++) { const r = (u * 3 - c * 0.7) * 90; if (r > 4 && r < 170) { g.globalAlpha = 1 - r / 170; g.strokeStyle = r < 60 ? '#ffaa78' : '#e23238'; g.lineWidth = 2; g.beginPath(); g.ellipse(SX(xm), SY(tinggi), r, r * 0.7, 0, 0, 7); g.stroke(); g.globalAlpha = 1; } } } });
  goyang(700, 3); await tunggu(160); await hempas(ke); await tunggu(500);
}

/* =====================================================================  FASE CAKAR: menunggu rancangan akhir  ===================================================================== */
const cekLuka = e => { if (e instanceof Error) throw e; };
const ancang = (dx, y) => fx('effz', [8], 320, R.x + R.arah * dx, y);
/* Pendekar terbang mengikuti lintasan pilihannya. sampai = bagian lintasan yang ditempuh, tebasX = tempat mulai menebas. */
async function terbangHero(o, ke, { ms, sampai = 1, tebasX = null, tiap }) {
  const f = fungsi(o), a = H.x, s = arahKe(a, ke), puncak = f((o[1] + o[2]) / 2); H.arah = s; debu(a); if (puncak > 5) G.y0T = puncak - 5.3;
  let fase = 0; await gerak(ms * sampai, u => {
    u *= sampai; H.x = lerp(a, ke, u); H.y = Math.max(0, f(H.x)); const g_ = u < 0.12 ? 1 : u < 0.4 ? 2 : 3;
    if (tebasX != null && (H.x - tebasX) * s >= 0) { if (fase < 9) { fase = 9; pose(H, 'tebasLompat', 5); } } else if (fase < g_) { fase = g_; pose(H, 'tebasLompat', 1 + g_); }
    if (u > 0.55) G.y0T = -0.9;   // kamera turun lebih dulu supaya pendaratan terlihat
    if (tiap) tiap(u);
  });
  if (sampai === 1) { H.y = 0; debu(ke); } G.y0T = -0.9;
}
/* --- 1. Savage Lunge: raja melompat ke belakang pendekar --- */
async function savageLunge(V) {
  const C = SR.savageLunge, d = arahKe(V.r, V.h), f = fungsi(V.opsi[0]), jarak = Math.abs(V.h - V.j); teksPanel(C.nama, 'Raja mengambil ancang-ancang…');
  G.kamT = V.kam; await lompatRaja(V.r, V.h); H.arah = -d; siagaHero(); pose(R, 'terjang', 0); ancang(-1.1, 2); banner(C.nama); await tunggu(420);
  const kr = { fn: f, dari: V.r, ke: V.j, warna: '#ff6a5a', u: 0 }; G.kurva = [kr]; G.titik = [{ x: V.r, warna: '#ff5a50' }, { x: V.h, warna: '#7fd0ff' }]; await gerak(700, u => { kr.u = u; }, halus);
  G.titik.push({ x: V.j, warna: '#e8c040', tanya: true });
  const i = await tanya('terjang', V, { judul: `${C.nama}: baca lompatannya`, ket: 'Garis merah adalah lompatan raja. Pilih *persamaannya* untuk menangkis.', titik: `raja <b>(${T(V.r)}, 0)</b> · kamu <b>(${T(V.h)}, 0)</b> · mendarat <b>${jarak} satuan</b> di belakangmu`, tombol: 'Tangkis!', umpan: 'Akarnya: tempat raja berdiri dan tempat ia mendarat.' });
  const o = V.opsi[i], tepat = !i; let kp; if (!tepat) kp = await lukisKurva(o, o[1], o[2]); G.titik = [];
  pose(H, 'tangkis', 0); R.getar = true; await tunggu(260); R.getar = false; pose(R, 'terjang', [1, 2], 90); debu(V.r); R.jejak = true;
  const D = Math.abs(V.j - V.r), ms = 520 + D * 75, uc = (Math.abs(V.h - V.r) - 1) / D, lompat = u => { R.x = lerp(V.r, V.j, u); R.y = Math.max(0, f(R.x)); };
  await gerak(ms * uc, u => { lompat(u * uc); if (u > 0.6 && R.f.length > 1) pose(R, 'terjang', 3); if (tepat && u > 0.62) { if (H.y === 0) pose(H, 'tangkis', [1, 2], 120); H.y = 1.15 * Math.sin(Math.PI / 2 * (u - 0.62) / 0.38); } });
  if (tepat) {   // tertangkis di udara: raja terpental lebih jauh dari tempat mendaratnya
    const A = SR.skyParry, x0 = R.x, y0 = R.y, x1 = V.h + d * 4.2, hy = H.y; banner(A.nama); fx('efx', [8, 9, 10, 11], 70, V.h - d * 0.5, hy + 1.2, { skala: 1.5 }); pose(R, 'kena', 0); kenaRaja(A.damage); kr.warna = '#78e678'; await tunggu(110);
    fokus(V.h, x1); pose(R, 'kena', 1); let balik = false;
    await gerak(720, u => { R.x = lerp(x0, x1, u); R.y = Math.max(0, lerp(y0, 0, u * u) + 0.7 * Math.sin(Math.PI * u)); H.y = Math.max(0, hy * (1 - (u * 2) ** 2)); if (!balik && u > 0.5) { balik = true; H.arah = d; pose(H, 'tangkis', 3); } });
    R.y = 0; R.jejak = false; H.y = 0; R.arah = -d; pose(R, 'kena', 2); debu(x1, { skala: 1.3 }); goyang(260, 5); siagaHero(); await tunggu(620); G.kurva = []; if (R.hp > 0) siagaRaja(); await tunggu(200); return;
  }
  fx('efc', [0, 1, 2, 3], 60, V.h, 1); const luka = kenaHero(C.damage, Math.min(ARENA.hero[1], Math.max(ARENA.hero[0], V.j - d * 3)) - V.h).catch(e => e); await gerak(ms * (1 - uc), u => lompat(lerp(uc, 1, u))); R.y = 0; R.jejak = false; shockwave(V.j);
  pose(R, 'darat', [0, 1, 2, 3], 130); await tunggu(540); R.arah = -d; siagaRaja(); cekLuka(await luka); H.arah = d;
  kr.warna = '#78e678'; kp.warna = '#ff786e'; await penjelasan(ALASAN[o[3]](V, o), V.opsi[0]); G.kurva = [];
}
Object.assign(ALASAN, {
  jarak: (V, o) => `Akar x = ${T(o[1])} berjarak ${Math.abs(o[1] - V.h)} satuan di belakangmu, sedangkan raja mendarat ${Math.abs(V.j - V.h)} satuan di belakangmu, di x = ${T(V.j)}.`,
  pemain: (V, o) => `Akar x = ${T(o[1])} adalah tempatmu berdiri. Raja mendarat di belakangmu, di x = ${T(V.j)}.`,
});
const tandaAkarBola = ALASAN['tanda-akar'];
ALASAN['tanda-akar'] = (V, o) => V.j == null ? tandaAkarBola(V, o) : `Tanda akar terbalik: ${faktor(o[1])}${faktor(o[2])} berakar x = ${T(o[1])} dan x = ${T(o[2])}, padahal raja melompat dari x = ${T(V.r)} ke x = ${T(V.j)}.`;
/* --- 2. Rending Claw + Gem Crusher: hindar dua kali, lalu tebas dua kali --- */
function retakTanah(x) {
  G.fx.push({ belakang: true, t0: G.t, d: 1500, gambar: u => { g.save(); g.globalAlpha = 1 - Math.max(0, u - 0.6) / 0.4; g.strokeStyle = u < 0.25 ? '#e23c32' : '#16182a'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { const s = k % 2 ? -1 : 1, r = Math.min(1, u * 9) * (24 + k * 9), X = SX(x), Y = SY(0); g.beginPath(); g.moveTo(X + s * k * 3, Y + 1); g.lineTo(X + s * (k * 3 + r / 2), Y + 5); g.lineTo(X + s * (k * 3 + r), Y + 2 + k % 3 * 3); g.stroke(); } g.restore(); } });
}
async function cakarHantam() {
  const d = arahKe(H.x, R.x), dekat = async () => { fokus(H.x, R.x); await lompatRaja(H.x + d * 2.5); fokus(H.x - d * 1.2, R.x); };
  teksPanel(SR.rendingClaw.nama, 'Raja mendekat…'); H.arah = d; await dekat();
  for (const [n, C, s] of [[1, SR.rendingClaw, 'cakar1'], [2, SR.gemCrusher, 'hantam']]) {
    if (n === 2) await dekat(); banner(C.nama); pose(R, s, 0); ancang(n === 1 ? 0.75 : -1.4, 2.7);
    const { benar } = await qte({ judul: `Hindar ${n}/2: ${C.nama}`, op: acak(C.operasi)[0], waktu: C.waktu, ket: n === 1 ? 'Ayunan cakar datang dari depan.' : 'Hantaman ini lebih berat, tetapi waktunya lebih panjang.', tiap: u => { R.getar = u > 0.6; } }); R.getar = false;
    pose(R, s, n === 1 ? [1, 2, 3] : [1, 2], 100); const maju = R.x; gerak(200, u => { R.x = maju - d * 0.45 * u; });
    const aksi = benar ? tunggu(40).then(() => n === 1 ? dashMundur(pijakan(-d, 1.6)) : lolosHero(pijakan(-d, 1.6) - H.x, 1.3, 560)) : tunggu(130).then(() => kenaHero(C.damage, pijakan(-d) - H.x)).catch(e => e);
    if (n === 1) { await tunggu(110); fx('efc', [0, 1, 2, 3], 60, maju - d * 2.1, 1, { arah: -d }); }
    else { await tunggu(150); const x = maju - d * 2.3; shockwave(x, 1.3); fx('efx', [8, 9, 10, 11], 70, x, 0.4, { skala: 1.3 }); retakTanah(x); }
    cekLuka(await aksi); await tunggu(benar ? 250 : 1000);
  }
  // cakar permata tersangkut di lantai: kesempatan menebas, juga saat hindaran gagal
  const C = SR.risingSlash; banner(C.nama); teksPanel(C.nama, 'Cakar raja tersangkut di lantai. Serang!'); siagaHero(); await tunggu(300);
  for (let i = 0; i < C.damage.length && R.hp > 0; i++) {
    const { benar } = await qte({ judul: `Serang ${i + 1}/${C.damage.length}: ${C.nama}`, op: C.operasi[i], waktu: C.waktu, ket: 'Jawaban benar = tebasan masuk.' });
    await dashHero(R.x - d * (i ? 1.9 : 2.4), d, 'dashTebas');   // dash menutup jarak, sekaligus awal tebasan
    i ? pose(H, 'tebas2', [2, 3, 4, 5, 6, 7], 62) : pose(H, 'dashTebas', [1, 2], 150); const x = H.x; await gerak(130, u => { H.x = x + d * 0.35 * u; });
    if (benar) { fx('efx', [8, 9, 10, 11], 55, R.x - d * 0.8, 1.3, { skala: 1.2 }); pose(R, 'kena', [0, 1], 90); kenaRaja(C.damage[i]); const rx = R.x; await gerak(240, u => { R.x = rx + d * 0.3 * u; H.x = x + d * (0.35 + 0.3 * u); }, keluar); await tunggu(200); pose(R, 'kena', 2); }
    else { fx('efx', [4, 5, 4], 60, R.x - d * 1, 1.1, { skala: 1.2 }); pose(R, 'siaga', 0); goyang(90, 2); H.x = x + d * 0.35; await hempas(H.x - d * 1.2); await tunggu(900); }   // ditepis raja
    siagaHero(); await tunggu(260);
  }
  if (R.hp > 0) { siagaRaja(); await tunggu(150); }
}
/* --- 3. Crescent Claw: lompati gelombang lewat satu titik, mendarat di dekat raja, tebas --- */
const hitungA = V => { const [x, y] = V.titik, [a, p, q] = V.opsi[0], v = q => q ? `(${T(x)} ${q > 0 ? '−' : '+'} ${Math.abs(q)})` : `(${T(x)})`; return `${T(y)} = a${v(p)}${v(q)}, jadi a = ${angka(a)}`; };
function nilaiLompatan(V, o) { const y = fungsi(o)(V.titik[0]), beda = y - V.titik[1]; return Math.abs(beda) < 0.05 ? (o[2] === V.r ? 'tepat' : 'pendek') : beda < 0 ? 'rendah' : 'tinggi'; }
const ALASAN_LOMPAT = {
  rendah: (V, o) => `Di x = ${T(V.titik[0])}, tinggi lompatanmu hanya ${angka(Math.max(0, fungsi(o)(V.titik[0])))}, padahal harus ${V.titik[1]}. Hitung nilai a: ${hitungA(V)}.`,
  tinggi: (V, o) => `Di x = ${T(V.titik[0])}, tinggi lompatanmu ${angka(fungsi(o)(V.titik[0]))}, padahal cukup ${V.titik[1]}. Hitung nilai a: ${hitungA(V)}.`,
  pendek: (V, o) => `Lompatanmu melewati titik itu, tetapi akarnya x = ${T(o[2])}, bukan x = ${T(V.r)}. Kamu mendarat terlalu jauh dari raja.`,
};
async function crescentClaw(V) {
  const C = SR.crescentClaw, s = arahKe(V.p, V.r), [tx, ty] = V.titik, rx = V.r + s * JARAK_TEBAS; teksPanel(C.nama, 'Raja mengumpulkan tenaga di cakarnya…');
  G.kamT = V.kam; { const x = R.x; await lompatRaja(rx, V.p, { tolak: () => kejut(x, V.p) }); } H.arah = s; siagaHero(); pose(R, 'cakar1', 0); ancang(0.75, 2.7); banner(C.nama); await tunggu(350);
  G.titik = [{ x: V.p, warna: '#7fd0ff' }, { x: V.r, warna: '#e8c040' }]; G.rune = { titik: V.titik };
  const dipakai = { ult: false }, i = await tanya('gelombang', V, { dipakai, ultimate: komboPenuh() ? () => { dipakai.ult = true; } : null, judul: `${C.nama}: lompati!`, ket: 'Lompati gelombang cakar lewat titik emas, lalu mendarat di dekat raja.', titik: `dari <b>(${T(V.p)}, 0)</b> · lewat <b>(${T(tx)}, ${T(ty)})</b> · mendarat <b>(${T(V.r)}, 0)</b>`, tombol: 'Lompat!', umpan: 'Masukkan titik emas ke y = a(x − p)(x − q) untuk mencari *nilai a*.' });
  const o = V.opsi[i], ult = dipakai.ult && !i; let hapusSumbu = () => {}, meteorKuat = false;
  if (dipakai.ult && i) banner(`ULTIMATE gagal: kombo ${KB.ultimateGagal}`, 1800);
  if (ult) {   // lintasan baru digambar sesudah charge, supaya sumbu simetrinya dihitung, bukan dibaca dari gambar
    aturKombo(0); const c = await charge(o); hapusSumbu = c.hapusSumbu; meteorKuat = c.hasil[2]; teksPanel('ULTIMATE', c.hasil.map((b, n) => `${b ? '✓' : '✗'} ${AKSI_CHARGE[n]}`).join('<br>'));
    await terjangUltimate(c.hasil, V.p, s); pose(R, 'cakar1', 0); ancang(0.75, 2.7); await tunggu(260);
  }
  const nilai = nilaiLompatan(V, o), ke = o[2], k = await lukisKurva(o, V.p, ke), D = Math.abs(ke - V.p), ms = 760 + 85 * D, ut = Math.abs(tx - V.p) / D;
  // gelombang tiba di titik emas bersamaan dengan pendekar, ujungnya tepat di bawah titik itu
  const w = { x: rx - s * 1.3, z: 0.9 }, x0 = w.x, z1 = (ty - 0.9) / 1.6, lama = Math.max(620, ms * ut), v = (tx - x0) / lama, gel = { d: 1e9, t0: G.t, gambar: () => { for (const [q, al] of [[2, 0.25], [1, 0.45], [0, 1]]) tempel('efc', 4 + Math.floor(G.t / 80) % 4, w.x + s * q * 0.35, 0.8 * w.z, { arah: -s, skala: w.z, alpha: al * (w.pudar ?? 1), warna: q ? '#ce1e34' : null }); } };
  pose(R, 'cakar1', [1, 2, 3], 80); fx('efc', [0, 1, 2, 3], 60, x0, 1.2, { arah: -s }); goyang(140, 3); G.fx.push(gel); if (ult) pose(H, 'meteor', 0); else pose(H, 'tebasLompat', 1);
  const jarak = Math.abs(tx - x0) + Math.abs(tx - V.p) + 3, laju = gerak(jarak / Math.abs(v), u => { w.x = x0 - s * jarak * u; const q = Math.min(1, Math.abs(w.x - x0) / Math.abs(tx - x0)); w.z = lerp(0.9, z1, q); w.pudar = Math.min(1, (1 - u) * 4); }).then(() => { const n = G.fx.indexOf(gel); if (n >= 0) G.fx.splice(n, 1); });
  await tunggu(Math.max(0, lama - ms * ut));
  if (nilai === 'rendah') { await terbangHero(o, ke, { ms, sampai: ut }); fx('efc', [0, 1, 2, 3], 70, H.x, H.y + 0.8, { arah: -s, skala: 1.4 }); G.rune = null; await kenaHero(C.damage, pijakan(-s, 1, V.p) - H.x); }
  else if (ult) {
    const A = COMBAT.ultimate, n = A.dasar + (meteorKuat ? A.charge[2] : 0); await terbangMeteor(o, ke, { ms, tiap: u => { if (u > ut) G.rune = null; } }); hapusSumbu();
    kilat('#fff6d6', '#281810', 90); pose(H, 'meteor', [6, 7, 8], 110); sayatan(R.x - s * 0.2, 1.3, s * 0.5); fx('efx', [8, 9, 10, 11], 80, R.x - s * 0.6, 1.2, { skala: 2 }); pose(R, 'kena', [0, 1], 110); kenaRaja(n, 0, true); goyang(320, 6);
    G.kamT += s * 0.9; const x = R.x; await gerak(480, u => { R.x = x + s * 0.8 * u; }, keluar); pose(R, 'kena', 2); await tunggu(620);
  }
  else {
    await terbangHero(o, ke, { ms, tebasX: nilai === 'tinggi' ? null : ke - s * 0.6, tiap: u => { if (u > ut) G.rune = null; } });
    if (nilai === 'tepat') { const A = SR.fallingSlash; pose(H, 'tebasLompat', 6); banner(A.nama); fx('efx', [8, 9, 10, 11], 70, R.x - s * 0.7, 1.1, { skala: 1.5 }); pose(R, 'kena', [0, 1], 110); kenaRaja(A.damage); const x = R.x; await gerak(420, u => { R.x = x + s * 0.8 * u; }, keluar); pose(R, 'kena', 2); await tunggu(320); }
    else if (nilai === 'tinggi') { pose(H, 'lolos', 6); goyang(200, 5); debu(ke, { skala: 1.4 }); await kenaHero(SR.jatuh.damage, -s); }
    else { pose(H, 'tebasLompat', [6, 7], 260); await tunggu(520); }
  }
  G.titik = []; G.rune = null; await laju; siagaHero(); if (R.hp > 0) siagaRaja();
  if (nilai !== 'tepat') { k.warna = '#ff786e'; G.rune = { titik: V.titik }; await lukisKurva(V.opsi[0], V.p, V.r, '#78e678'); await penjelasan(ALASAN_LOMPAT[nilai](V, o), V.opsi[0]); } else await tunggu(250);
  G.kurva = []; G.rune = null;
}
function terjangBerikut() {   // pendekar tetap di tempatnya, raja yang mengambil jarak
  const h = Math.round(H.x), kini = arahKe(H.x, R.x), buat = s => TERJANG.map(P => ({ P, daftar: TERJANG, V: susunTerjang(P, h, s) })).filter(k => dalam(k.V.r, ARENA.raja)), L = buat(kini); return pilihSoal(L.length ? L : buat(-kini));
}
function lompatBerikut(daftar, dorong, sisi = arahKe(H.x, R.x)) {   // pijakan = tempat pendekar terdorong menjauhi raja
  const buat = s => { const L = []; for (const P of daftar) for (const p of new Set(dorong.map(n => n ? pijakan(-s, n) : Math.round(H.x)))) { const V = susunLompat(P, p, s); if (dalam(V.r, ARENA.hero)) L.push({ P, daftar, V }); } return L; };
  let L = buat(sisi); if (!L.length && dorong[0]) { dorong = dorong.map(n => n + 3); L = buat(sisi); }   // di tepi arena: terdorong lebih jauh
  return pilihSoal(L.length ? L : buat(-sisi));
}
/* Siklus tetap. Jawaban salah tidak pernah diulang, selalu lanjut ke serangan berikutnya. */
async function faseCakar() {   // saat kombo penuh, pola yang titik emasnya tepat di sumbu simetri tidak dipakai (jawaban charge ketiga akan terlihat)
  const siklus = [() => savageLunge(terjangBerikut()), cakarHantam, () => crescentClaw(lompatBerikut(komboPenuh() ? GELOMBANG.filter(P => P.titik[0] * 2 !== P.D) : GELOMBANG, [0.6, 1.6, 2.6]))];
  for (let i = 0; R.hp > 0; i++) { await siklus[i % 3](); await tunggu(300); }
}

/* =====================================================================  CRIMSON FRENZY  ===================================================================== */
async function termakanKristal() {
  G.gridT = 0; G.fase = 'frenzy'; teksPanel('Raja berlutut…', 'Nyawanya habis, tetapi crystal di tangannya mulai menyala.'); G.titik = []; G.kurva = [];
  fokus(H.x, R.x); pose(R, 'kena', [0, 1], 200); goyang(200, 3); await tunggu(450); pose(R, 'termakan', 0, 200, false, true); debu(R.x); goyang(90, 2); await tunggu(1200);
  pose(R, 'termakan', 1); R.getar = true; const xk = R.x + R.arah * -1.1, t0 = G.t; G.fx.push({ t0, d: 1500, gambar: u => { for (let c = 0; c < 4; c++) { const r = ((u * 4 - c) * 34); if (r > 2 && r < 60) { g.globalAlpha = 1 - r / 60; g.strokeStyle = '#ff7846'; g.lineWidth = 2; g.beginPath(); g.arc(SX(xk), SY(0.75), r, 0, 7); g.stroke(); g.globalAlpha = 1; } } } });
  banner('Crystal mengambil alih…', 1400); await tunggu(1500); R.getar = false; pose(R, 'termakan', 2, 200, false, true); debu(R.x); for (const n of [2, 4]) { R.api = n; await tunggu(420); }
  R.api = 5; perbaruiHp('Dikuasai crystal'); G.retak = 0; if (cutIn) await cutIn.putar(); banner('Crimson Frenzy', 2200); pose(R, 'termakan', 3, 200, false, true); G.gridT = 1; batuAsal.goyahkan(G.t, 1500); await raung(2.3, pijakanFrenzy());
  siagaRaja(); await tunggu(400);
}
/* Satu terjangan menembus pendekar. henti = titik berhenti; pilar = terjangan terakhir. */
async function terjanganLiar(i, dari, ke) {
  const C = SR.frenzyLunge, s = arahKe(dari, ke), pilar = i === 2; H.arah = -s; R.arah = s; siagaRaja(); await tunggu(260); pose(R, 'fterjang', 0); fx('effz', [8], 320, dari - s * 1.15, 2.0);
  const { benar } = await qte({ judul: `Terjangan ${i + 1}/3: hindari!`, op: C.operasi[i], waktu: C.waktu, ket: 'Jawaban benar meretakkan crystal.', tiap: u => { R.getar = u > 0.6; } }); R.getar = false;
  const T_ = 380 + Math.abs(ke - dari) * 62, tx = (H.x - dari) / (ke - dari); pose(R, 'fterjang', [1, 2], 80); debu(dari); R.jejak = true; if (pilar) G.kamT = -9.6;
  let sudah = false, luka = null; if (benar) G.retak++;
  await gerak(T_, u => {
    R.x = lerp(dari, ke, u); R.y = 0.25 * Math.sin(Math.PI * u); if (u > 0.6 && !pilar && R.f.length === 2) pose(R, 'fterjang', 3);
    const v = (u - tx) * T_ / 560 + 0.5;   // pendekar melompat tepat saat raja lewat di bawahnya
    if (benar) { if (v > 0 && v < 1) { if (H.s !== 'lolos') pose(H, 'lolos', [2, 3, 4, 4, 5], 112); H.y = 2.9 * (1 - (2 * v - 1) ** 4); } else H.y = 0; if (v >= 1 && !sudah) { sudah = true; pose(H, 'lolos', [6, 7], 100); } }
    else if (u >= tx - 0.08 && !sudah) { sudah = true; fx('efc', [0, 1, 2, 3], 60, H.x, 1); luka = kenaHero(C.damage, s).catch(e => e); }
  });
  R.y = 0; R.jejak = false; H.y = 0; H.arah = s;
  if (luka) { const e = await luka; if (e instanceof Error) throw e; }
  if (pilar) return;
  debu(ke); goyang(120, 3); pose(R, 'fdarat', [0, 1, 2, 3], 130); await tunggu(520); R.arah = -s; siagaRaja(); siagaHero(); await tunggu(benar ? 250 : 1100);
}
function bintangPusing() {
  const cx = R.x + R.arah * -0.72, bintang = { t0: G.t, d: 1e9, gambar: () => { for (let k = 0; k < 3; k++) { const a = G.t / 300 + k * 2.1, X = SX(cx) + Math.cos(a) * 40, Y = SY(2.95) + Math.sin(a) * 8; g.fillStyle = '#ffe26e'; g.strokeStyle = '#784614'; g.lineWidth = 1; g.beginPath(); for (let q = 0; q < 8; q++) { const r = q % 2 ? 3 : 7, b = q * Math.PI / 4; (q ? g.lineTo : g.moveTo).call(g, X + Math.cos(b) * r, Y + Math.sin(b) * r); } g.closePath(); g.fill(); g.stroke(); } } }; G.fx.push(bintang);
  return () => { const i = G.fx.indexOf(bintang); if (i >= 0) G.fx.splice(i, 1); };
}
/* Raungan menghempas pendekar menjauhi raja, paling jauh sampai tepi daerah terjangan. */
function pijakanFrenzy() { const s = -arahKe(H.x, R.x), [a, b] = FRENZY.hero, t = pijakan(s, 1), c = Math.min(b, Math.max(a, t)); return (c - H.x) * s > 0.5 ? c : t; }
function puingTerbang(x, ke) {   // batu pilar terlempar ke arah pendekar
  for (let i = 0; i < 7; i++) { const t = ke + (i - 3) * 0.45, h = 1.6 + (i * 37 % 10) / 8, z = 4 + i % 3 * 3; G.fx.push({ t0: G.t + i * 25, d: 720, gambar: u => { if (u < 0) return; g.save(); g.translate(SX(lerp(x, t, u)), SY(Math.max(0.05, 1.8 * (1 - u) + h * Math.sin(Math.PI * u) * 0.8))); g.rotate(u * 9 + i); g.fillStyle = i % 2 ? '#7d83ab' : '#5c6190'; g.fillRect(-z / 2, -z / 2, z, z); g.strokeStyle = '#23233c'; g.lineWidth = 1; g.strokeRect(-z / 2, -z / 2, z, z); g.restore(); } }); }
}
async function terjanganDanPilar() {
  const h = Math.min(FRENZY.hero[1], Math.max(FRENZY.hero[0], Math.round(H.x)));
  if (h !== H.x) { const s = arahKe(H.x, h), x = H.x - s * 2.6; fokus(x, h); await lompatRaja(x, h, { darat: () => kejut(x, h, 1.3) }); }   // melompat ke sisi luar, lalu shockwave melempar pendekar ke tengah
  const kanan = h + FRENZY.jarakKanan, kiri = h - FRENZY.jarakKiri; G.kamT = (kanan + kiri) / 2 - 5.4; await lompatRaja(kanan, h, { darat: () => { shockwave(kanan); return tunggu(0); } }); H.arah = 1; siagaHero();
  await terjanganLiar(0, kanan, kiri); await terjanganLiar(1, kiri, kanan); await terjanganLiar(2, kanan, FRENZY.pilar);
  // menabrak pilar: pilar patah, retakan crystal genap
  pose(R, 'amuk', 1); G.pilarGoyang = G.t + 260; goyang(420, 7); fx('effz', [8], 170, FRENZY.xPilar + 0.4, 2.1, { skala: 1.5 }); debu(FRENZY.xPilar + 0.6); R.api = 2; const kurang = COMBAT.retakanKristal - G.retak; G.retak = COMBAT.retakanKristal; await tunggu(240); G.pilarPatah = true; debu(FRENZY.xPilar, { skala: 1.6 }); H.arah = -1; siagaHero(); puingTerbang(FRENZY.xPilar, H.x); fokus(R.x, H.x); await tunggu(380); await dashMundur(pijakan(1, 1.6)); debu(H.x - 1.8); R.api = 0;
  const x = R.x; await gerak(260, u => { R.x = x + 0.45 * u; }); pose(R, 'amuk', 2, 200, false, true);
  const berhenti = bintangPusing();
  await dialog('Raja menabrak pilar!', kurang ? 'Tabrakan itu melengkapi retakan crystal. Raja pusing: tarik napas dulu.' : 'Tiga retakan berkat hitunganmu. Raja pusing: tarik napas dulu.', 'Aku siap'); berhenti();
}
/* Hantaman terakhir: raja melompat, waktu melambat, siswa memilih lintasan yang mengenai crystal.
   Salah = raja mendarat dan pusing lagi, lalu soal akhir yang LAIN diberikan. */
async function hantamanTerakhir() {
  const daftar = AKHIR.filter(V => !V.sulit || G.tingkat === COMBAT.tingkat.sulit);
  for (;;) {
    const V = lompatBerikut(daftar, [0]), C = SR.lastSlam, s = V.s, [kx, ky] = V.titik, gx = kx - s * 73 / U, gy = ky - 122 / U, x0 = gx + s * 2.6;
    teksPanel(C.nama, 'Raja bangkit untuk hantaman terakhir…'); G.kamT = V.kam; await lompatRaja(x0, V.p); H.arah = s; siagaHero(); R.arah = -s; pose(R, 'fterjang', 0); banner(C.nama); ancang(-1.1, 2); await tunggu(520);
    pose(R, 'amuk', 3); debu(x0); R.jejak = true; await gerak(560, u => { R.x = lerp(x0, gx, u); R.y = gy * Math.sin(Math.PI / 2 * u); }, keluar); R.jejak = false;
    let melayang = true; (async () => { while (melayang) await gerak(1600, u => { if (melayang) R.y = gy + 0.04 * Math.sin(2 * Math.PI * u); }); })();
    G.titik = [{ x: V.p, warna: '#7fd0ff' }, { x: V.r, warna: '#e8c040' }]; G.rune = { titik: V.titik, polos: true, sisi: s };
    const i = await tanya('akhir', V, { judul: 'Waktu melambat: incar crystalnya!', ket: 'Pilih *lompatan yang mengenai crystal*. Tidak ada batas waktu.', titik: `dari <b>(${T(V.p)}, 0)</b> · crystal <b>(${T(kx)}, ${T(ky)})</b> · mendarat <b>(${T(V.r)}, 0)</b>`, tombol: 'Tebas!', umpan: 'Masukkan titik crystal ke y = a(x − p)(x − q) untuk mencari *nilai a*.' });
    const o = V.opsi[i], nilai = nilaiLompatan(V, o), ke = o[2], k = await lukisKurva(o, V.p, ke), D = Math.abs(ke - V.p), ms = 760 + 85 * D; G.titik = []; pose(H, 'tebasLompat', 1); await tunggu(170);
    if (nilai === 'tepat') {
      let pecah = false; await terbangHero(o, ke, { ms, tebasX: kx - s * 0.75, tiap: u => { if (!pecah && (H.x - kx) * s >= -0.15) { pecah = true; melayang = false; G.rune = null; G.kurva = []; G.retak = null; fx('effz', [8, 9, 10, 11], 130, kx, ky, { skala: 2 }); goyang(420, 6); R.putih = G.t + 110; pose(R, 'kena', 1); const y = R.y; gerak(430, q => { R.y = y * (1 - q * q); }).then(() => { R.y = 0; debu(R.x, { skala: 1.4 }); goyang(160, 4); }); } } });
      pose(H, 'tebasLompat', [6, 7], 300); await tunggu(520); return;
    }
    // tidak kena: raja menyelesaikan hantamannya
    const kena = nilai !== 'tinggi'; let turun = null; const jatuh = () => { melayang = false; G.rune = null; pose(R, 'hantam', 2); const y = R.y; return gerak(300, q => { R.y = y * (1 - q * q); }).then(() => { R.y = 0; shockwave(gx - s * 1.8, 1.3); retakTanah(gx - s * 1.8); }); };
    if (kena) { const ut = Math.min(0.92, Math.max(0.2, (Math.abs(gx - V.p) - 1.1) / D)); await terbangHero(o, ke, { ms, sampai: ut }); turun = jatuh(); fx('efc', [0, 1, 2, 3], 70, H.x, H.y + 0.8, { arah: -s, skala: 1.4 }); await kenaHero(C.damage, pijakan(-s, 1, V.p) - H.x); }   // terhempas ke tempat soal berikutnya dimulai
    else { await terbangHero(o, ke, { ms, tiap: u => { if (!turun && (H.x - kx) * s > 0.3) turun = jatuh(); } }); pose(H, 'lolos', 6); goyang(200, 5); debu(ke, { skala: 1.4 }); await kenaHero(SR.jatuh.damage, 0); }
    await turun; pose(R, 'amuk', 2, 200, false, true); H.arah = arahKe(H.x, R.x); const berhenti = bintangPusing(); k.warna = '#ff786e'; G.rune = { titik: V.titik, polos: true, sisi: s }; await lukisKurva(V.opsi[0], V.p, V.r, '#78e678');
    await penjelasan((nilai === 'pendek' ? ALASAN_LOMPAT.rendah : ALASAN_LOMPAT[nilai])(V, o) + ' Raja pusing lagi: masih ada kesempatan.', V.opsi[0]); berhenti(); G.kurva = []; G.rune = null; siagaRaja(); await tunggu(300);
  }
}

/* =====================================================================  RAJA BEBAS, PERMATA KEMBALI  ===================================================================== */
async function permataKembali() {
  G.gridT = 0; G.retak = null; R.api = 0; G.merahT = 0; perbaruiHp('Terbebas'); G.bar = false; const s = R.arah; teksPanel('Kutukan crystal pecah!', 'Raja terbebas dari kuasa crystal.'); pose(R, 'kena', 1); await tunggu(350);
  pose(R, 'tumbang', 1, 200, false, true); debu(R.x); await tunggu(700);
  // permata kecil padam dan jatuh di belakang raja
  const L = G.kecil; L.forEach((p, i) => { p.ikut = false; p.padam = true; const a = [p.x, p.y], b = R.x - s * (1.9 + i * 0.55); gerak(620 + i * 90, u => { p.x = lerp(a[0], b, u); p.y = u < 0.7 ? lerp(a[1], 0.17, (u / 0.7) ** 2) : 0.17 + 0.35 * Math.sin(Math.PI * (u - 0.7) / 0.3); }); });
  await tunggu(500); pose(R, 'tumbang', [2, 3], 200); await tunggu(220); debu(R.x, { skala: 1.2 }); goyang(110, 2); await tunggu(700); siagaHero(); H.arah = 1;
  teksPanel('Raja pingsan', 'Crystal kembali ke crossbow…'); await tunggu(500);
  const X = G.xbow, pusat = [[X.x + 0.36, 0.95], [X.x + 0.36, 0.95], [X.x + 0.02, 1.18]];
  // satu per satu bangun dan naik di atas raja, lalu beriringan terbang ke crossbow; kamera ikut bergeser
  for (const p of L) { p.padam = false; kilau(p.x, p.y, 0.8); const y = p.y; await gerak(320, u => { p.y = y + 0.9 * u; }, halus); }
  const hx = R.x - s * 69 / U, hy = 24 / U; R.getar = true; kilau(hx, hy, 1.3); await tunggu(420); R.getar = false; pose(R, 'habis', 0, 200, false, false); G.kristal = { x: hx, y: hy, skala: 1 }; const k = G.kristal; fx('efx', [8, 9, 10, 11], 70, hx, hy);
  await gerak(520, u => { k.y = lerp(hy, 1.45, u); }, halus); G.kamT = Math.max(-0.9, X.x - 8.9);
  const terbang = (p, [x1, y1], ms, tinggi) => { const x0 = p.x, y0 = p.y; return gerak(ms, u => { p.x = lerp(x0, x1, u); p.y = lerp(y0, y1, u) + tinggi * Math.sin(Math.PI * u); }, halus); }, lama = 520 + 55 * Math.abs(X.x - hx);
  const kecil = L.slice().map((p, i) => tunggu(i * 260).then(() => terbang(p, pusat[i], lama, 1.1)).then(() => { G.kecil = G.kecil.filter(q => q !== p); X.f = 1; kilau(pusat[i][0], pusat[i][1]); }));
  await tunggu(640); await terbang(k, pusat[2], lama + 160, 0.95); await Promise.all(kecil); G.kristal = null; goyang(120, 3); kilau(pusat[2][0], pusat[2][1], 1.5);
  denyut(); await tunggu(900);
}
function denyut() { const X = G.xbow; X.denyut = true; (async () => { for (const f of [4, 3, 2]) { X.f = f; await tunggu(130); } while (X.denyut) { await tunggu(480); for (const f of [3, 4, 4, 3, 2]) { if (!X.denyut) return; X.f = f; await tunggu(70); } } })(); }

/* =====================================================================  PEMURNIAN  ===================================================================== */
/* Cahaya mengalir dari Origin Stone ke crystal. sorot = kamera menengok batunya dulu (hanya crystal pertama). */
async function cahayaBatu(x, y, sorot, kam) {
  if (sorot) { G.kamT = -4.2; await tunggu(900); }
  await gerak(batuAsal.alirkan(x, y, G.t, sorot ? 1700 : 900), u => { if (sorot) G.kamT = Math.min(kam, Math.max(-4.2, (x + y) * halus(u) - 3.4)); }); G.kamT = kam;
}
async function pemurnian() {
  const X = G.xbow, cx = X.x; G.gridT = 0; G.kamT = cx - 5.1; await jalanHero(cx - 1.35, 1); pose(H, 'cerita', 0); teksPanel('Crossbow sang raja', 'Crystalnya masih berdenyut merah…'); await tunggu(700);
  const N = G.nenek = { s: 'nenekDiam', f: 0, x: G.kam + 12.6 }, nx = cx + 1.9, a = N.x; await gerak(900, u => { N.x = lerp(a, nx, u); N.y = Math.abs(Math.sin(u * 14)) * 0.05; }); N.y = 0; N.s = 'nenek'; N.f = 0; pose(H, 'cerita', 1); H.x -= 0.1; goyang(100, 2);
  await dialog('Nenek Parabela', '“Jangan disentuh! Crystal itu baru saja menguasai sang raja. Kita murnikan dulu bersama.”');
  X.denyut = false; pose(H, 'pxbow', 0); H.s = 'santai'; N.f = 1; await tunggu(60); Object.assign(X, { s: 'murni', f: 0, putar: 23 * Math.PI / 180, y: 0.55 }); const y1 = 1.25; await gerak(700, u => { X.y = lerp(0.55, y1, u); X.putar = (1 - u) * 23 * Math.PI / 180; }, halus);
  const letak = [[24, 9], [0, 17]], nama = ['crystal kecil', 'crystal besar'];
  for (const [i, M] of MURNI.entries()) {
    const kx = cx + letak[i][0] / U, ky = y1 + letak[i][1] / U, urut = acak(M.opsi.map((_, j) => j)), mati = new Set(); let umpan = 'Jika x₁ dan x₂ adalah akar, faktornya (x − x₁) dan (x − x₂).', kelas = ''; let jalan = true;
    (async () => { while (jalan) { fx('efm', [0, 1, 2, 3], 130, kx, ky - 0.04); await tunggu(520); } })();
    for (;;) {
      const j = await pilihan({ judul: `Pemurnian ${i + 1}/2: ${nama[i]}`, ket: 'Pilih *persamaan yang akarnya sesuai*. Tidak ada batas waktu.', titik: `Akar: <b>x = ${T(M.akar[0])}</b> dan <b>x = ${T(M.akar[1])}</b>`, daftar: urut.map(q => ({ html: `<span class="rm">${faktor(M.opsi[q][0])}${faktor(M.opsi[q][1])} = 0</span>`, benar: q === 0, mati: mati.has(q) })), tombol: 'Murnikan', umpan, kelas });
      const q = urut[j], o = M.opsi[q]; DATA[q ? 'pilihSalah' : 'pilihBenar']++; if (!mati.size) catatRekap('murni', !q); if (!q) break; mati.add(q); kelas = 'salah'; umpan = `${faktor(o[0])}${faktor(o[1])} = 0 berakar x = ${T(o[0])} dan x = ${T(o[1])}, bukan ${T(M.akar[0])} dan ${T(M.akar[1])}.`;
    }
    setUmpan('✓ Tepat! Cahaya Origin Stone mengalir ke crystal.', 'benar'); await cahayaBatu(kx, ky, !i, cx - 5.1);
    jalan = false; setUmpan('✓ Tepat! Kutukan merah terkelupas.', 'benar'); fx('efm', [4, 5, 6, 7], 130, kx, ky); await tunggu(130); X.f = i + 1; await tunggu(1100);
  }
  // kilau akhir: crossbow mengecil ke ukuran pendekar, api arena menyala biru
  fx('efm', [8, 9, 10, 11], 130, cx, y1, { skala: 3 }); await tunggu(240); Object.assign(X, { s: 'xbiru', f: 0, putar: null }); G.api = true; N.f = 2; await tunggu(1000);
  await dialog('Root Crystal murni!', 'Crystal akar: dari y = a(x − p)(x − q), kedua akar p dan q langsung terbaca. Ia memberi tenaga pada crossbow.');
  // Nenek menyerahkan
  N.s = 'nenekDiam'; N.f = 0; const ns = H.x + 1.75, n0 = N.x, x0 = X.x; X.depan = true; await gerak(620, u => { N.x = lerp(n0, ns, u); N.y = Math.abs(Math.sin(u * 10)) * 0.05; X.x = lerp(x0, ns - 0.36, u); X.y = lerp(y1, 0.48, u); }); N.y = 0; N.s = 'nenek'; N.f = 3;
  await dialog('Nenek Parabela', '“Sekarang aman untukmu. Gunakan dengan bijak.”', 'Terima'); pose(H, 'cerita', 2); await tunggu(300); const xa = X.x; await gerak(420, u => { X.x = lerp(xa, H.x + 0.24, u); X.y = 0.5; }, halus); N.f = 2; banner('Magic Crossbow didapat!', 2600); kilau(H.x + 0.24, 0.55, 1.4); await tunggu(900); G.xbow = null; pose(H, 'pxbow', 0); await tunggu(1100);
}
ST.santai = { ...lepas('pendekar-santai', 128, 96, 64, 90), kunci: 'santai' }; ST.santai.img = gambarBaru(ST.santai.src);

/* =====================================================================  JALANNYA PERTARUNGAN + TITIK SIMPAN  ===================================================================== */
const RAJA_BERTAHAN = ['crossbow', 'cakar'];   // fase yang nyawa rajanya tidak pulih saat pendekar tumbang
const FASE_RAJA = ['crossbow', 'cakar', 'frenzy', 'pemurnian'], KW = typeof Kawanan === 'undefined' ? null : Kawanan;   // Time Attack tidak memuat kawanan.js
const URUT = [...(KW ? KW.URUT : []), ...FASE_RAJA], CERITA = Q.get('cerita') === '1', SENDIRI = KW && KW.URUT.includes(Q.get('lawan')) ? Q.get('lawan') : null;   // ?lawan= : satu musuh saja (Replay)
/* Kemajuan cerita melawan raja: fase, sisa nyawa raja, dan tingkat termudah yang pernah dipakai, supaya bisa dilanjutkan setelah halaman
   ditutup. Rekap ikut disimpan. Hanya jalur utama cerita (G.lanjutan) yang menulis; Mini Games, latihan, dan mode pratinjau tidak. */
const K_RAJA = 'permainan.duel.werewolf', K_REKAP = 'permainan.duel.rekap.werewolf', NILAI_TINGKAT = Object.values(COMBAT.tingkat);
const simpanan = {
  baca(k) { if (!CERITA || Kemajuan.pratinjau) return null; try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  tulis(k, v) { if (!CERITA || Kemajuan.pratinjau) return; try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* penyimpanan dimatikan */ } },
};
function rajaTersimpan() {   // { fase, hp, tingkat } atau null
  const s = simpanan.baca(K_RAJA), C = COMBAT.raja; if (!s || !FASE_RAJA.includes(s.fase)) return null;
  const [a, b] = s.fase === 'crossbow' ? [C.nyawaFaseCakar, C.nyawa] : s.fase === 'cakar' ? [0, C.nyawaFaseCakar] : [0, 0];
  return { fase: s.fase, hp: Math.min(b, Math.max(a, Number.isFinite(s.hp) ? s.hp : b)), tingkat: NILAI_TINGKAT[s.tingkat] ? s.tingkat : 0 };
}
function simpanRaja() { simpanan.tulis(K_RAJA, { fase: G.simpan, hp: R.hp, tingkat: G.tingkatMin }); simpanRekap(); }
const faseAwal = () => SENDIRI || CERITA && ((KW ? KW.URUT : []).find(f => !KW.tamat(f)) || (rajaTersimpan() || {}).fase) || 'crossbow';

/* Rekap belajar: soal yang langsung benar, per kemampuan. jenis = nama soal di tanya() dan pemurnian. */
const KEMAMPUAN = {
  tanda:    { nama: 'Tanda akar',       jenis: ['serigala', 'murni'],    saran: 'Dire Wolf',     tautan: 'lawan=direwolf' },
  sumbu:    { nama: 'Sumbu simetri',    jenis: ['penjaga'],              saran: 'Moon Guard',    tautan: 'lawan=moonguard' },
  lintasan: { nama: 'Membaca lintasan', jenis: ['volley', 'terjang'],    saran: 'fase crossbow', tautan: 'fase=crossbow' },
  a:        { nama: 'Menghitung nilai a', jenis: ['gelombang', 'akhir'],   saran: 'fase cakar',    tautan: 'fase=cakar' },
};
let rekap = {};
const simpanRekap = () => { if (G.lanjutan) simpanan.tulis(K_REKAP, { rekap, data: DATA }); };
function catatRekap(jenis, benar) {
  const k = Object.keys(KEMAMPUAN).find(n => KEMAMPUAN[n].jenis.includes(jenis)); if (!k) return;
  const r = rekap[k] || (rekap[k] = { benar: 0, soal: 0 }); r.soal++; if (benar) r.benar++; simpanRekap();
}
function mulaiRekap() {   // jalur utama cerita meneruskan rekap yang tersimpan, selain itu mulai dari kosong
  const s = G.lanjutan && simpanan.baca(K_REKAP) || {}; rekap = s.rekap || {}; for (const k in DATA) DATA[k] = s.data && s.data[k] || 0;
}
function layarRekap() {   // { html, saran, lemah }: lemah = kemampuan yang paling perlu dilatih, atau null
  const L = Object.keys(KEMAMPUAN).filter(k => rekap[k] && rekap[k].soal), bagian = k => rekap[k].benar / rekap[k].soal; if (!L.length) return { html: '', saran: '', lemah: null };
  const rendah = L.reduce((x, y) => bagian(y) < bagian(x) ? y : x), lemah = bagian(rendah) < COMBAT.rekapKuat ? KEMAMPUAN[rendah] : null;
  return { lemah, html: `<p class="ket">Persamaan yang langsung benar:</p><ul class="rekap">${L.map(k => `<li><span>${KEMAMPUAN[k].nama}</span><b>${rekap[k].benar} dari ${rekap[k].soal}</b></li>`).join('')}</ul>`, saran: `${lemah ? `Latihan berikutnya: ${lemah.saran}.` : 'Hampir semuanya langsung benar. Hebat!'}` };
}
/* Percakapan sebelum dan sesudah pertarungan: hanya di cerita, sekali saja. true = baru saja tampil. Bar nyawa disembunyikan selama percakapan. */
async function percakapan(id, saat) {
  if (!CERITA || typeof Percakapan === 'undefined') return false; const bar = G.bar; G.bar = false;
  try { return await Percakapan.adegan(id, saat, { arena: document.querySelector('.arena'), layar: cv, letak: () => ({ titik: { pendekar: [SX(H.x) / KC, SY(H.y + 1.5) / KC], lawan: [SX(R.x) / KC, SY(R.y + (id === 'direwolf' ? 1.5 : id === 'raja' ? 2.4 : 2)) / KC] }, kaki: SY(0) / KC }) }); }
  finally { G.bar = bar; }
}
/* Keadaan awal tiap titik simpan. */
function siapkan(fase, hp) {
  G.tw = []; G.jam = null; G.tekan = null; G.kilat = null; G.fx = []; G.bola = []; G.bekas = []; G.titik = []; G.kurva = []; G.lorong = []; G.baut = null; G.rune = null; G.nenek = null; G.retak = null; G.judul = null; G.pilarPatah = false; G.api = false; G.kecil = []; G.kristal = null; G.xbow = null; G.gridT = 1; G.y0T = -0.9;
  Object.assign(H, { jejak: false, x: -2, y: 0, arah: 1, hp, putih: 0 }); Object.assign(R, { x: 4, y: 0, arah: -1, hp: COMBAT.raja.nyawa, api: 0, jejak: false, getar: false, merah: 0, putih: 0 }); G.fase = 'crossbow'; G.terisi = true; G.merahT = 0;
  if (KW && KW.URUT.includes(fase)) { KW.siapkan(fase); batuAsal.menyala(); siagaHero(); perbaruiHp(); return; }
  if (fase === 'crossbow') { G.kristal = { x: 4, y: 3.55, skala: 1, ikut: diAtasRaja }; G.kamT = -4.3; }
  else { G.xbow = { s: 'rebah', f: 0, x: X_CROSSBOW, y: 0 }; G.kecil = [0, 1].map(() => ({ x: 4, y: 3, ikut: true })); G.fase = 'cakar'; G.merahT = 1; R.hp = COMBAT.raja.nyawaFaseCakar; G.kamT = -4.3; }
  if (fase === 'frenzy') R.hp = 0;
  if (fase === 'pemurnian') { R.hp = 0; G.fase = 'frenzy'; G.pilarPatah = true; H.x = 5; R.x = 1.6; }
  batuAsal.menyala(); siagaHero(); siagaRaja(); perbaruiHp();
}
/* Pembuka: pendekar membangunkan Origin Stone, lalu grid menyebar dari (0, 0). Hanya saat pertarungan dimulai dari awal. */
async function bangunkanBatu() {
  batuAsal.tidur(); G.gridA = G.gridT = 0; teksPanel('Origin Stone', 'Hanya kamu yang bisa membangunkannya. Titik (0, 0) ada di batu ini.'); const x = H.x;
  await jalanHero(-batuAsal.ANGKA.telapak / U, 1); pose(H, 'bangunkan', 0); await tunggu(280); pose(H, 'bangunkan', 1); await tunggu(220); pose(H, 'bangunkan', 2);
  await tunggu(batuAsal.bangunkan(G.t) * 0.7); pose(H, 'bangunkan', 3); goyang(200, 2); G.gridA = G.gridT = 1; await tunggu(batuAsal.sebarkan(G.t)); pose(H, 'bangunkan', [4, 5], 200); await tunggu(380); await jalanHero(x, 1);
}
/* Perjalanan tanpa kata di antara pertarungan (bersama/adegan/adegan.js), sekali saja, hanya di cerita. */
const penghubung = nama => !CERITA || typeof AdeganCerita === 'undefined' ? false : AdeganCerita.penghubung(nama);
async function mulai(fase, ulang = false) {
  const lanjut = ulang ? null : rajaTersimpan();
  if (!ulang) {
    const awal = CERITA ? faseAwal() : 'crossbow', dari = URUT.indexOf(fase), xb = URUT.indexOf('crossbow');
    G.lanjutan = CERITA && fase === awal; G.sah = dari <= Math.max(xb, URUT.indexOf(awal));   // sah: raja dilawan dari awal, dilanjutkan, atau diulang dari fase yang sudah dilewati
    G.tingkatMin = NILAI_TINGKAT.indexOf(G.tingkat); if (lanjut && (G.lanjutan || dari > xb)) G.tingkatMin = Math.min(G.tingkatMin, lanjut.tingkat); mulaiRekap();
    for (const k in salahJenis) delete salahJenis[k]; terpakai.clear(); soalTerpakai.clear();
  }
  const kecil = f => !!KW && KW.URUT.includes(f); if (!ulang && KW) KW.baru();
  G.kombo = ulang || !kecil(fase) && fase !== 'crossbow' ? KB.ulang : 0; G.bar = true;
  const giliran = G.sesi = (G.sesi || 0) + 1, penuh = COMBAT.pendekar.nyawa; siapkan(fase, ulang ? Math.max(COMBAT.pendekar.nyawaUlangMin, G.hpSimpan || penuh) : penuh);
  if (ulang && RAJA_BERTAHAN.includes(fase) && !COMBAT.raja.pulihSaatTumbang) { R.hp = G.sisaRaja; perbaruiHp(); }
  if (G.lanjutan && lanjut && lanjut.fase === fase) { R.hp = lanjut.hp; perbaruiHp(); }
  G.kam = G.kamT; G.merah = G.merahT; G.gelapT = 0;
  try {
    for (let i = URUT.indexOf(fase); i < URUT.length; i++) {
      const sambung = i > URUT.indexOf(fase), pembuka = !ulang && !sambung; if (sambung && SENDIRI) break; if (sambung && kecil(URUT[i - 1]) && !kecil(URUT[i])) await rajaDatang();
      const f = G.simpan = URUT[i]; G.hpSimpan = Math.max(H.hp, f === 'frenzy' ? COMBAT.pendekar.nyawaUlangMin : 0); if (f === 'frenzy' && H.hp < COMBAT.pendekar.nyawaUlangMin) pulihkanHero(COMBAT.pendekar.nyawaUlangMin);
      if (G.lanjutan && FASE_RAJA.includes(f)) simpanRaja();
      if (kecil(f)) { if (pembuka && f === URUT[0]) await penghubung('masukRuin'); if (pembuka) await bangunkanBatu(); await KW.lawan(f, sambung); }
      else if (f === 'crossbow') { if (pembuka) await bangunkanBatu(); if (!ulang) await percakapan('raja', 'sebelum'); await faseCrossbow(); }
      else if (f === 'cakar') { if (G.fase === 'crossbow') await pergantianFase(); G.hpSimpan = H.hp; await faseCakar(); }
      else if (f === 'frenzy') { await termakanKristal(); await terjanganDanPilar(); await hantamanTerakhir(); }
      else { await permataKembali(); await pemurnian(); await rajaSiuman(); if (!SENDIRI && (G.sah || Kemajuan.pratinjau)) await penghubung('lihatVertex'); }
    }
    batuAsal.padamkan(G.t); layarMenang();
  } catch (e) { if (!(e instanceof Tumbang)) throw e; if (giliran === G.sesi) { G.sisaRaja = R.hp; layarKalah(); } }
}
/* Sesudah pemurnian: pendekar kembali ke raja yang baru siuman, lalu percakapan penutup. */
async function rajaSiuman() {
  if (!CERITA || typeof Percakapan === 'undefined' || !Percakapan.boleh('raja', 'sesudah')) return;
  const kiri = R.x - 3 > -4, x = R.x + (kiri ? -3 : 3); teksPanel('Werewolf King', 'Raja membuka matanya…'); G.nenek = null; G.kamT = Math.max(-4.3, R.x - 6.4); await jalanHero(x, kiri ? 1 : -1); await percakapan('raja', 'sesudah');
}
/* Setelah Moon Guard: pendekar kembali ke tempat awal, lalu raja melompat masuk dari kanan. Kombo terbawa. */
async function rajaDatang() {
  await penghubung('gerbangRaja'); teksPanel('Werewolf King', 'Gerbang terbuka. Sang raja datang…'); G.kamT = -4.3; await jalanHero(-2, 1); pulihkanHero(COMBAT.pendekar.nyawa);
  siapkan('crossbow', H.hp); H.arah = 1; R.x = 8.5; G.kristal.x = 8.5; judulHalaman('Werewolf King'); banner('Werewolf King', 1800); await lompatRaja(4); goyang(300, 5); await tunggu(500);
}
async function ulangi(fase, dariSimpan) { isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); G.gelapT = 1; await tunggu(420); mulai(fase, dariSimpan); }
const NAMA_FASE = { direwolf: 'Dire Wolf', moonguard: 'Moon Guard', crossbow: 'Fase crossbow', cakar: 'Fase cakar', frenzy: 'Crimson Frenzy', pemurnian: 'Pemurnian' };
const kartu = html => { isi.innerHTML = mat(`<div class="selesai">${html}</div>`); };
const judulHalaman = t => { const h = document.querySelector('header h1'); if (h) h.textContent = t; };
function layarAwal() {
  /* Cerita mulai dari musuh pertama yang belum kalah, atau dari fase raja yang tersimpan. Raja baru bisa dituju langsung setelah Dire Wolf dan Moon Guard kalah, atau di mode pratinjau. */
  const kecil = KW ? KW.URUT : [], awal = faseAwal(), bebas = !CERITA || Kemajuan.pratinjau || !kecil.includes(awal), raja = FASE_RAJA.includes(awal), tersimpan = raja && rajaTersimpan();
  const lain = SENDIRI ? [] : CERITA ? URUT.filter(f => f !== awal && (bebas || kecil.includes(f) && URUT.indexOf(f) < URUT.indexOf(awal))) : FASE_RAJA.slice(1), ke = URUT.indexOf(awal), kelompok = CERITA ? [['Ulangi dari:', lain.filter(f => URUT.indexOf(f) < ke)], ['Latihan saja, tidak menyelesaikan Level 2:', lain.filter(f => URUT.indexOf(f) > ke)]] : [['Langsung ke:', lain]], nama = CERITA ? 'Reruntuhan di Tebing' : SENDIRI ? NAMA_FASE[SENDIRI] : 'Werewolf King';
  G.simpan = null; G.kombo = 0; G.bar = false; siapkan(awal, COMBAT.pendekar.nyawa); if (tersimpan) R.hp = tersimpan.hp; if (kecil.includes(awal)) KW.pajang(); batuAsal.tidur(); G.gridA = G.gridT = 0; judulHalaman(nama);
  kartu(`<h2>${raja ? 'Werewolf King' : NAMA_FASE[awal]}</h2><p class="ket">${tersimpan ? `Kemajuanmu tersimpan di ${NAMA_FASE[awal]}${tersimpan.hp ? `. Nyawa raja tinggal ${tersimpan.hp} dari ${COMBAT.raja.nyawa}` : ''}.` : raja ? `Baca dua akar dari lantai, pilih persamaan lintasannya, lalu tangkis dengan hitung cepat. Jawaban benar mengisi kombo, dan kombo ${KB.maks} membuka ULTIMATE.` : KW.KET[awal]}</p>
    <div class="tingkat" role="radiogroup" aria-label="Tingkat kesulitan">${Object.entries(COMBAT.tingkat).map(([k, v]) => `<button type="button" role="radio" data-k="${k}" aria-checked="${v === G.tingkat}">${v.nama}</button>`).join('')}</div>
    <button class="play" id="mulai" type="button">${tersimpan ? 'Lanjutkan' : 'Mulai'} pertarungan</button>${kelompok.map(([t, L]) => L.length ? `<p class="ket">${t}</p><div class="fase">${L.map(f => `<button type="button" data-f="${f}">${NAMA_FASE[f]}</button>`).join('')}</div>` : '').join('')}`);
  isi.querySelector('.tingkat').onclick = e => { const b = e.target.closest('button'); if (b) { G.tingkat = COMBAT.tingkat[b.dataset.k]; isi.querySelectorAll('.tingkat button').forEach(q => q.setAttribute('aria-checked', q === b)); } };
  $('mulai').onclick = () => { G.pengantar = awal; mulai(awal); }; isi.querySelectorAll('.fase').forEach(d => { d.onclick = e => { const b = e.target.closest('button'); if (b) ulangi(b.dataset.f); }; });
}
function layarKalah() { DATA.ulang++; kartu(`<h2>Pendekar tumbang</h2><p class="ket">Kamu mulai lagi dari ${NAMA_FASE[G.simpan]}, bukan dari awal.${KW && KW.URUT.includes(G.simpan) || RAJA_BERTAHAN.includes(G.simpan) && !COMBAT.raja.pulihSaatTumbang ? ' Nyawa musuh tidak pulih.' : ''}</p><button class="play" id="lagi" type="button">Coba lagi</button><button class="linkbtn" id="awal" type="button">Kembali ke menu</button>`); $('lagi').onclick = () => ulangi(G.simpan, true); $('awal').onclick = layarAwal; }
/* Bintang untuk menu Replay di lobby: 1 Mudah, 2 Normal, 3 Sulit. Di cerita (?cerita=1) Level 2 juga selesai. Hanya bila raja dilawan dari awal, langsung atau dilanjutkan dari simpanan.
   Bila tingkatnya berganti di tengah, yang dihitung tingkat termudah. */
function simpanBintang() {
  if (!G.sah) return; const n = G.tingkatMin + 1; simpanan.tulis(K_RAJA, null); simpanan.tulis(K_REKAP, null); const k = 'permainan.bintang.werewolf';
  try { if (CERITA && (!KW || KW.URUT.every(KW.tamat))) Kemajuan.selesai('level2'); if (n > (+localStorage.getItem(k) || 0)) localStorage.setItem(k, n); } catch (e) { /* penyimpanan dimatikan */ }
}
function layarMenang() {
  if (!SENDIRI) simpanBintang(); G.bar = false; perbaruiHp(); const L = layarRekap(), n = DATA.qteBenar + DATA.qteSalah, tingkat = Object.keys(COMBAT.tingkat)[NILAI_TINGKAT.indexOf(G.tingkat)];
  const latihan = CERITA && !G.sah && !Kemajuan.pratinjau && !Kemajuan.tamat('level2');
  kartu(`<h2>${SENDIRI ? NAMA_FASE[SENDIRI] + ' tenang kembali!' : 'Raja terbebas!'}</h2>${latihan ? '<p class="ket"><b>Ini latihan, jadi Level 2 belum selesai.</b> Lanjutkan pertarunganmu dari menu.</p>' : ''}${L.html}<p class="ket">${L.saran}${n ? ` Hitung cepat benar ${DATA.qteBenar} dari ${n}.${DATA.ultimate ? ` ULTIMATE ${DATA.ultimate} kali.` : ''}` : ''}</p>
    <div class="akhir">${L.lemah ? `<a class="play" id="latih" href="?${L.lemah.tautan}&kesulitan=${tingkat}">Latih ${L.lemah.nama.toLowerCase()}</a>` : ''}<button class="${L.lemah ? 'linkbtn' : 'play'}" id="lagi" type="button">${latihan ? 'Kembali ke menu' : 'Main lagi'}</button><a class="linkbtn" href="../index.html">Kembali ke lobby</a></div>`);
  $('lagi').onclick = layarAwal;
}

let lalu = null;
/* Menu Pengaturan menghentikan jam. Kedua modul tidak ada di Time Attack, yang memakai berkas ini juga. */
function putar(n) { if (lalu != null && !(window.Setelan && Setelan.terbuka)) langkah(Math.min(50, n - lalu) * LAJU); lalu = n; gambar(); if (typeof letakMelayang === 'function') letakMelayang(); requestAnimationFrame(putar); }
G.tingkat = COMBAT.tingkat[Q.get('kesulitan')] || COMBAT.tingkat.normal; window.__w = { G, H, R, DATA, langkah, gambar, mulai, ukur, siapkan };
ukur(); layarAwal();
if (SENDIRI) mulai(SENDIRI); else if (URUT.includes(Q.get('fase'))) mulai(Q.get('fase'));   // ?fase=direwolf | moonguard | crossbow | cakar | frenzy | pemurnian
if (!Q.get('uji')) requestAnimationFrame(putar);          // ?uji=1: jam dimajukan dari luar lewat __w.langkah
