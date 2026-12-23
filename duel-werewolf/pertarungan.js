/* Alur pertarungan Werewolf King: fase crossbow → pergantian fase → fase cakar → Crimson Frenzy → permata kembali → pemurnian.
   Semua tokoh memakai satu dunia yang sama (x −12..14) dan kamera selalu bergeser halus, jadi tidak ada layar hitam antarfase. */
'use strict';
const H = G.hero, R = G.raja, SR = COMBAT.serangan;
class Tumbang extends Error {}
const arahKe = (a, b) => b > a ? 1 : -1;
const fokus = (a, b) => { G.kamT = (a + b) / 2 - 5.4; };

/* ---------- Nyawa ---------- */
function perbaruiHp() { $('hpP').style.width = Math.max(0, H.hp) / COMBAT.pendekar.nyawa * 100 + '%'; $('hpG').style.width = Math.max(0, R.hp) / COMBAT.raja.nyawa * 100 + '%'; $('hpT').textContent = R.hp; }
async function kenaHero(dasar, dorong = 0) {
  const n = Math.max(1, Math.round(dasar * G.tingkat.damageRaja)); H.hp -= n; perbaruiHp(); pose(H, 'pkena', [0, 1, 2, 3, 4, 5, 6], 75); H.putih = G.t + 120; goyang(240, 4); angkaTerbang(H.x, 1.7, '−' + n, '#ff8a7a');
  const x = H.x, y = H.y; await gerak(y > 0.1 ? 620 : 420, u => { H.x = x + dorong * u; if (y > 0.1) H.y = y * (1 - u * u) + 0.5 * Math.sin(Math.PI * u); }, keluar); if (y > 0.1) { H.y = 0; debu(H.x); }
  if (H.hp <= 0) { await tunggu(700); throw new Tumbang(); }
  await tunggu(180); siagaHero();
}
function kenaRaja(n, batas = 0) {   // batas = nyawa terendah di fase ini
  n = Math.min(n, R.hp - batas); if (n > 0) { R.hp -= n; angkaTerbang(R.x, 2.9, '−' + n, '#ffe45c'); perbaruiHp(); } R.putih = G.t + 90; goyang(160, 4);
}
/* ---------- Gerak dasar ---------- */
const siagaHero = () => pose(H, 'diam', [0, 1, 2, 3], 230, true);
async function jalanHero(x, arahAkhir) {
  const a = H.x, d = Math.abs(x - a); if (d > 0.05) { H.arah = arahKe(a, x); pose(H, 'jalan', [0, 1, 2, 3, 4, 5, 6, 7], 70, true); await gerak(160 + d * 190, u => { H.x = lerp(a, x, u); }); }
  if (arahAkhir) H.arah = arahAkhir; siagaHero();
}
async function lolosHero(dx, tinggi = 0.9, ms = 520) {   // melompat menghindar
  const x = H.x; pose(H, 'lolos', [1, 2, 3, 4, 5, 6], ms / 6); await gerak(ms, u => { H.x = x + dx * u; H.y = tinggi * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (u < 0.87 ? 1 : 0); }); H.y = 0; pose(H, 'lolos', [6, 7], 90); await tunggu(150); siagaHero();
}
function siagaRaja() {
  if (G.fase === 'crossbow') pose(R, 'xbow', G.terisi ? 0 : 9, 200, false, false), R.f = G.terisi ? [0, 1] : [9, 10], R.d = 420, R.ulang = true;
  else if (G.fase === 'cakar') pose(R, 'siaga', 0, 200, false, true);
  else pose(R, 'amuk', 0, 200, false, true);
}
/* Raja melompat ke x (melewati pendekar bila perlu), selalu mendarat menghadap pendekar. */
const LOMPAT = { crossbow: () => ['xbow', G.terisi ? 11 : 14, 12, 11, 'xbow'], cakar: () => ['terjang', 0, 2, 0, 'darat'], frenzy: () => ['fterjang', 0, 3, 0, 'fdarat'] };
async function lompatRaja(ke, heroNanti = H.x) {
  const a = R.x, d = Math.abs(ke - a); if (d < 0.05) return;
  const lewat = (a - H.x) * (ke - H.x) < 0, [s, siap, udara, darat, sd] = LOMPAT[G.fase](), s0 = arahKe(a, ke);
  const mundur = !lewat && s0 !== R.arah;   // menjauh: tetap menghadap pendekar
  if (!mundur) R.arah = s0; if (mundur && G.fase !== 'crossbow') pose(R, 'mundur', 0); else pose(R, s, siap); await tunggu(lewat ? 420 : 220);
  if (mundur && G.fase !== 'crossbow') pose(R, 'mundur', 2); else if (G.fase === 'frenzy') pose(R, 'amuk', 3); else pose(R, s, udara);
  debu(a); R.jejak = true; if (lewat) pose(H, 'lolos', 1);
  await gerak(lewat ? 420 + d * 42 : 260 + d * 60, u => { R.x = lerp(a, ke, u); R.y = (lewat ? 2.7 : Math.min(0.9, 0.35 + d * 0.12)) * Math.sin(Math.PI * u); if (lewat && u > 0.55) H.arah = s0; });
  R.y = 0; R.jejak = false; goyang(140, lewat ? 4 : 2); debu(ke); if (lewat) siagaHero();
  if (G.fase === 'crossbow') { pose(R, 'xbow', darat); await tunggu(170); }
  else if (mundur) { pose(R, 'mundur', 3); await tunggu(170); } else { pose(R, sd, [0, 1], 110); await tunggu(220); if (lewat) { pose(R, sd, [2, 3], 120); await tunggu(230); } }
  R.arah = arahKe(ke, heroNanti); siagaRaja();
}
/* ---------- Kristal besar melayang (fase crossbow) ---------- */
const diAtasRaja = () => [R.x, 3.55 + (R.y || 0) * 0.45];

/* =====================================================================  FASE CROSSBOW  ===================================================================== */
const titikTeks = V => `penanda <b>(${T(V.p)}, 0)</b> · kristal <b>(${T(V.r)}, 0)</b>`;
async function huntersMark(V) {
  const C = SR.huntersMark, s = arahKe(V.p, V.r); banner(C.nama); pose(R, 'xbow', [2, 3], 260);
  let cincin = 0; const lingkar = () => { const r = lerp(30, 9, cincin); for (const [w, c] of [[4, 'rgba(20,8,20,.8)'], [2, Math.floor(G.t / 160) % 4 ? '#ff463c' : '#ffdca0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(SX(V.p), SY(0), r, r * 0.4, 0, 0, 7); g.stroke(); } };
  const f = { gambar: lingkar, d: 1e9, t0: G.t, belakang: true }; G.fx.push(f);
  const { benar } = await qte({ judul: `${C.nama}: hindari panah!`, op: acak(C.operasi)[0], waktu: C.waktu, ket: 'Raja membidik titik di kakimu.', tiap: u => { cincin = u; } });
  G.fx.splice(G.fx.indexOf(f), 1); G.terisi = false; pose(R, 'xbow', [4, 5, 6, 7, 8], 55); const ux = V.r - s * 2.35, uy = 1.72, sud = Math.atan2(uy, V.p - ux); fx('efx', [5, 6, 7], 60, ux, uy, { arah: -s });
  G.baut = { x: ux, y: uy, putar: sud }; const terbang = gerak(230, u => { G.baut.x = lerp(ux, V.p, u); G.baut.y = uy * (1 - u); });
  const hindar = benar ? lolosHero(-s * 1.5) : null; await terbang; debu(V.p); goyang(90, 2); siagaRaja();
  if (benar) await hindar; else await kenaHero(C.damage, -s * 1.1);
  await tunggu(benar ? 350 : 1300);
}
async function crimsonVolley(V, pilih) {
  const C = SR.crimsonVolley, A = SR.arcReturn, s = arahKe(V.p, V.r), f = fungsi(V.opsi[0]), o = V.opsi[pilih], tepat = pilih === 0, gn = fungsi(o), batas = COMBAT.raja.nyawa * COMBAT.raja.batasFaseCakar;
  let xk = V.p; while (Math.abs(f(xk)) < 0.5) xk += s * 0.01;   // titik tangkis: dekat penanda, setinggi bilah
  let xh = V.r - s * 0.05; if (f(V.r - s * 0.5) > 0) { xh = xk; while (!(Math.abs(xh - V.r) < 1.3 && f(xh) < 2.3)) xh += s * 0.02; }
  const akar2 = o[1] === V.p ? o[2] : o[1]; let kembali = 0;
  for (let i = 0; i < C.jumlahBola; i++) {
    await tunggu(V.jeda[i % V.jeda.length]); fx('efx', [4], 160, V.r, 0.05); await tunggu(160); fx('efx', [5, 6], 80, V.r, 0.1); if (G.kristal) G.kristal.y += 0.12;
    const b = { fn: f, x: V.r, arah: -s }; G.bola.push(b); const jalan = p => { b.x = lerp(V.r, xk, p); };
    let p = 0;   // bola melesat dulu, lalu melambat selama siswa berhitung
    const { benar } = await qte({ judul: `${C.nama} ${i + 1}/${C.jumlahBola}: tangkis!`, op: C.operasi[i % C.operasi.length], waktu: C.waktu, ket: 'Tangkis bola di titik penanda.', tiap: u => { p = 0.86 * (1 - (1 - u) ** 2.6); jalan(p); } });
    const p0 = p; await gerak(120 + 360 * (1 - p0), u => jalan(lerp(p0, 1, u))); G.bola.length = 0;
    if (!benar) { fx('efx', [8, 9, 10, 11], 70, H.x, 0.7); await kenaHero(C.damage, -s * 0.35); await tunggu(1150); await jalanHero(V.p - s * 0.8, s); pose(H, 'tangkis', 0); continue; }
    pose(H, 'tangkis', [1, 2, 3], 110); fx('efx', [8, 9, 10, 11], 55, xk, f(xk)); goyang(110, 3);
    if (tepat) {
      banner(A.nama, 900); const c = { fn: f, x: xk, arah: s }; G.bola.push(c); await gerak(300 + 70 * Math.abs(V.r - V.p), u => { c.x = lerp(xk, xh, u); }); G.bola.length = 0; kembali++;
      fx('bola', [5, 6, 7], 90, xh, f(xh)); pose(R, 'xbow', 13); const x = R.x; const n = A.damage + (kembali === C.jumlahBola ? A.bonusSemua : 0); kenaRaja(n, batas); await gerak(200, u => { R.x = x + s * 0.2 * Math.sin(Math.PI * u); }); R.x = x; await tunggu(200); siagaRaja();
    } else {
      setUmpan('✓ Tertangkis, tetapi bola mengikuti persamaan pilihanmu.', 'benar'); const xa = V.p + (akar2 > V.p ? 0.12 : -0.12), c = { fn: gn, x: xa, arah: arahKe(xa, akar2) }; G.bola.push(c);
      const naik = o[0] > 0, y0 = G.y0T; if (naik) G.y0T = -2.65; await gerak(420 + 80 * Math.abs(akar2 - V.p), u => { c.x = lerp(xa, akar2, u); }); G.bola.length = 0; fx('bola', [5, 6, 7], 90, akar2, 0); debu(akar2); await tunggu(260); G.y0T = y0;
    }
    pose(H, 'tangkis', 0);
  }
  return kembali;
}
const ALASAN = {
  'tanda-a': (V, o) => V.opsi[0][0] < 0 ? 'a positif membuat lengkung terbuka ke atas, padahal bola melambung seperti bukit. Nilai a harus negatif.' : 'a negatif membuat bukit, padahal bola menyelam seperti lembah. Nilai a harus positif.',
  'tanda-akar': (V, o) => `Tanda akar terbalik: faktor ${faktor(o[2])} bernilai nol di x = ${T(o[2])}, sedangkan kristal ada di x = ${T(V.r)}.`,
  akar: (V, o) => `Faktor ${faktor(o[2])} memberi akar x = ${T(o[2])}, sedangkan kristal ada di x = ${T(V.r)}.`,
};
/* Soal pilihan persamaan. Setelah beberapa kali salah pada jenis yang sama, satu pengecoh dihilangkan. Hasil: indeks opsi (0 = tepat). */
const salahJenis = {};
async function tanya(jenis, V, o) {
  let urut = acak(V.opsi.map((_, i) => i)); if ((salahJenis[jenis] || 0) >= COMBAT.bantuanSetelahSalah) { const buang = urut.find(i => i); urut = urut.filter(i => i !== buang); }
  const i = urut[await pilihan({ ...o, daftar: urut.map(i => ({ html: rumus(...V.opsi[i]), benar: i === 0 })) })];
  DATA[i ? 'pilihSalah' : 'pilihBenar']++; salahJenis[jenis] = i ? (salahJenis[jenis] || 0) + 1 : 0; return i;
}
async function lukisKurva(o, dari, ke, warna = '#ffe296') { const k = { fn: fungsi(o), dari, ke, warna, u: 0 }; G.kurva.push(k); await gerak(450, u => { k.u = u; }, halus); return k; }
/* Jawaban salah tidak diulang: jalur yang benar ditampilkan sampai siswa menekan Lanjut, lalu serangan berikutnya. */
const penjelasan = (html, benar) => dialog('Lihat lintasannya', `${html}<br>Jawaban tepat: ${rumus(...benar)}`);
async function seranganCrossbow(V) {
  const s = arahKe(V.p, V.r); siagaHero(); G.titik = []; G.kurva = []; G.lorong = [];
  if (!G.terisi) { G.terisi = true; siagaRaja(); kilau(R.x + R.arah * 1.6, 1.8); await tunggu(350); }
  const sisi = arahKe(H.x, R.x); G.kamT = sisi === s ? V.kam : (V.kam + G.kamT) / 2;
  if (sisi !== s) { banner('Raja pindah ke belakang'); await lompatRaja(V.r); G.kamT = V.kam; await jalanHero(V.p, s); }
  else await Promise.all([lompatRaja(V.r, V.p), jalanHero(V.p, s)]);
  G.y0T = V.y0; await tunggu(250); await huntersMark(V);
  await jalanHero(V.p - s * 0.8, s); pose(H, 'tangkis', 0);
  teksPanel(SR.crimsonVolley.nama, 'Kristal turun ke kaki raja…'); banner(SR.crimsonVolley.nama); G.kristal.ikut = () => [V.r, 0.04]; await tunggu(650); fx('effz', [8], 180, V.r, 0.2);
  G.titik = [{ x: V.p, warna: '#e8c040' }, { x: V.r, warna: '#ff5a50' }];
  const i = await tanya('volley', V, { judul: `Lintasan ${V.nama}`, ket: V.selam ? '3 bola menyelam ke bawah tanah, lalu muncul di penanda. Pilih persamaannya.' : '3 bola melambung dari kristal ke penanda. Pilih persamaannya.', titik: titikTeks(V), tombol: 'Siap menangkis!', umpan: 'Kedua titik itu adalah akar fungsinya.' }), o = V.opsi[i];
  const k = await lukisKurva(o, V.p, o[2]); await crimsonVolley(V, i);
  if (i) { k.warna = '#ff786e'; G.kurva.push({ fn: fungsi(V.opsi[0]), dari: V.r, ke: V.p, warna: '#78e678' }); await penjelasan(ALASAN[o[3]](V, o) + ' Garis hijau adalah jalur bola yang sebenarnya.', V.opsi[0]); }
  G.kurva = []; G.titik = []; G.baut = null; G.lorong = []; G.y0T = -0.9; G.kristal.ikut = diAtasRaja; siagaHero(); await tunggu(500);
}
async function faseCrossbow() {
  const batas = COMBAT.raja.nyawa * COMBAT.raja.batasFaseCakar;
  for (let i = 0; R.hp > batas; i++) { teksPanel('Fase crossbow', 'Raja bersiap menembak…'); await seranganCrossbow(VOLLEY[i % VOLLEY.length]); }
}

/* =====================================================================  PERGANTIAN FASE: crossbow dibuang, permata menancap  ===================================================================== */
const tangan = (dx, dy) => () => [R.x + R.arah * dx / U, dy / U];   // titik pada badan raja (piksel dari sumbu badan, dari tanah)
async function pergantianFase() {
  G.gridT = 0; teksPanel('Raja murka', 'Nyawa raja tinggal separuh.'); G.kristal.ikut = diAtasRaja; G.kristal.bara = true;
  if (R.x < H.x) await lompatRaja(5.4);   // selalu berakhir di sisi kanan, dekat tempat crossbow akan jatuh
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
  G.kristal = null; R.getar = false; G.fase = 'cakar'; siagaRaja(); R.putih = G.t + 90; R.merah = 0.85; fx('efx', [8, 9, 10, 11], 80, b[0], b[1], { skala: 1.4 }); goyang(420, 6); await gerak(520, u => { R.merah = 0.85 * (1 - u); }); R.merah = 0;
  await raung(); G.gridT = 1;
}
/* Raungan: riak dari mulut, bulan memerah, pendekar terdorong mundur. */
async function raung(tinggi = 1.75) {
  G.merahT = 1; const t0 = G.t, xm = R.x + R.arah * 0.6;
  G.fx.push({ t0, d: 1100, gambar: u => { for (let c = 0; c < 3; c++) { const r = (u * 3 - c * 0.7) * 90; if (r > 4 && r < 170) { g.globalAlpha = 1 - r / 170; g.strokeStyle = r < 60 ? '#ffaa78' : '#e23238'; g.lineWidth = 2; g.beginPath(); g.ellipse(SX(xm), SY(tinggi), r, r * 0.7, 0, 0, 7); g.stroke(); g.globalAlpha = 1; } } } });
  goyang(700, 3); const x = H.x, s = -arahKe(H.x, R.x); pose(H, 'mundurP', 2); await gerak(420, u => { H.x = x + s * 0.7 * u; }, keluar); siagaHero(); await tunggu(700);
}

/* =====================================================================  FASE CAKAR: menunggu rancangan akhir  ===================================================================== */
/* Variasi yang paling jarang dipakai, diutamakan yang rajanya sudah berada di sisi yang sama. */
const terpakai = new Map(), sisiV = V => arahKe(V.h ?? V.p, V.r);
function pilihVariasi(daftar, sisi) {
  const n = V => terpakai.get(V) || 0, min = Math.min(...daftar.map(n)), L = acak(daftar.filter(V => n(V) === min)), V = daftar[Q.get('variasi')] || L.find(V => sisiV(V) === sisi) || L[0];
  terpakai.set(V, n(V) + 1); return V;
}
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
  G.kamT = V.kam; await Promise.all([lompatRaja(V.r, V.h), jalanHero(V.h, -d)]); H.arah = -d; pose(R, 'terjang', 0); ancang(-1.1, 2); banner(C.nama); await tunggu(420);
  const kr = { fn: f, dari: V.r, ke: V.j, warna: '#ff6a5a', u: 0 }; G.kurva = [kr]; G.titik = [{ x: V.r, warna: '#ff5a50' }, { x: V.h, warna: '#7fd0ff' }]; await gerak(700, u => { kr.u = u; }, halus);
  G.titik.push({ x: V.j, warna: '#e8c040', tanya: true });
  const i = await tanya('terjang', V, { judul: `${C.nama}: baca lompatannya`, ket: 'Garis merah adalah lompatan raja. Pilih persamaannya untuk menangkis.', titik: `raja <b>(${T(V.r)}, 0)</b> · kamu <b>(${T(V.h)}, 0)</b> · mendarat <b>${jarak} satuan</b> di belakangmu`, tombol: 'Tangkis!', umpan: 'Akarnya: tempat raja berdiri dan tempat ia mendarat.' });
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
  fx('efc', [0, 1, 2, 3], 60, V.h, 1); const luka = kenaHero(C.damage, V.j - d * 2.5 - V.h).catch(e => e); await gerak(ms * (1 - uc), u => lompat(lerp(uc, 1, u))); R.y = 0; R.jejak = false; debu(V.j); goyang(140, 3);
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
    const aksi = benar ? tunggu(40).then(() => lolosHero(-d * 1.5, 0.9, 480)) : tunggu(130).then(() => kenaHero(C.damage, -d * 0.9)).catch(e => e);
    if (n === 1) { await tunggu(110); fx('efc', [0, 1, 2, 3], 60, maju - d * 2.1, 1, { arah: -d }); }
    else { await tunggu(150); const x = maju - d * 2.3; goyang(320, 6); debu(x, { skala: 1.3 }); fx('efx', [8, 9, 10, 11], 70, x, 0.4, { skala: 1.3 }); retakTanah(x); }
    cekLuka(await aksi); await tunggu(benar ? 250 : 1000);
  }
  // cakar permata tersangkut di lantai: kesempatan menebas, juga saat hindaran gagal
  const C = SR.risingSlash; banner(C.nama); teksPanel(C.nama, 'Cakar raja tersangkut di lantai. Serang!'); await jalanHero(R.x - d * 2, d); await tunggu(200);
  for (let i = 0; i < C.damage.length && R.hp > 0; i++) {
    const { benar } = await qte({ judul: `Serang ${i + 1}/${C.damage.length}: ${C.nama}`, op: C.operasi[i], waktu: C.waktu, ket: 'Jawaban benar = tebasan masuk.' });
    pose(H, `tebas${i ? 2 : 0}`, [2, 3, 4, 5, 6, 7], 62); const x = H.x; await gerak(130, u => { H.x = x + d * 0.35 * u; });
    if (benar) { fx('efx', [8, 9, 10, 11], 55, R.x - d * 0.8, 1.3, { skala: 1.2 }); pose(R, 'kena', [0, 1], 90); kenaRaja(C.damage[i]); const rx = R.x; await gerak(240, u => { R.x = rx + d * 0.3 * u; H.x = x + d * (0.35 + 0.3 * u); }, keluar); await tunggu(200); pose(R, 'kena', 2); }
    else { fx('efx', [4, 5, 4], 60, R.x - d * 1, 1.1, { skala: 1.2 }); pose(R, 'siaga', 0); goyang(90, 2); await gerak(240, u => { H.x = x + d * 0.35 * (1 - u); }, keluar); await tunggu(1100); }
    siagaHero(); await tunggu(260);
  }
  if (R.hp > 0) { siagaRaja(); await tunggu(150); }
}
/* --- 3. Crescent Claw: lompati gelombang lewat satu titik, mendarat di dekat raja, tebas --- */
const hitungA = V => { const [x, y] = V.titik, [a, p, q] = V.opsi[0], v = q => q ? `(${T(x)} ${q > 0 ? '−' : '+'} ${Math.abs(q)})` : `(${T(x)})`; return `${T(y)} = a${v(p)}${v(q)}, jadi a = ${angka(a)}`; };
function nilaiLompatan(V, o) { const y = fungsi(o)(V.titik[0]), beda = y - V.titik[1]; return Math.abs(beda) < 0.05 ? (o[2] === V.r ? 'tepat' : 'pendek') : beda < 0 ? 'rendah' : 'tinggi'; }
const ALASAN_LOMPAT = {
  rendah: (V, o) => `Di x = ${T(V.titik[0])}, tinggi lompatanmu hanya ${angka(Math.max(0, fungsi(o)(V.titik[0])))}, padahal harus ${V.titik[1]}. Hitung a: ${hitungA(V)}.`,
  tinggi: (V, o) => `Di x = ${T(V.titik[0])}, tinggi lompatanmu ${angka(fungsi(o)(V.titik[0]))}, padahal cukup ${V.titik[1]}. Hitung a: ${hitungA(V)}.`,
  pendek: (V, o) => `Lompatanmu melewati titik itu, tetapi akarnya x = ${T(o[2])}, bukan x = ${T(V.r)}. Kamu mendarat terlalu jauh dari raja.`,
};
async function crescentClaw(V) {
  const C = SR.crescentClaw, s = arahKe(V.p, V.r), [tx, ty] = V.titik, rx = V.r + s * JARAK_TEBAS; teksPanel(C.nama, 'Raja mengumpulkan tenaga di cakarnya…');
  G.kamT = V.kam; await Promise.all([lompatRaja(rx, V.p), jalanHero(V.p, s)]); H.arah = s; pose(R, 'cakar1', 0); ancang(0.75, 2.7); banner(C.nama); await tunggu(350);
  G.titik = [{ x: V.p, warna: '#7fd0ff' }, { x: V.r, warna: '#e8c040' }]; G.rune = { titik: V.titik };
  const i = await tanya('gelombang', V, { judul: `${C.nama}: lompati!`, ket: 'Lompati gelombang cakar lewat titik emas, lalu mendarat di dekat raja.', titik: `dari <b>(${T(V.p)}, 0)</b> · lewat <b>(${T(tx)}, ${T(ty)})</b> · mendarat <b>(${T(V.r)}, 0)</b>`, tombol: 'Lompat!', umpan: 'Masukkan titik emas ke y = a(x − p)(x − q) untuk mencari a.' });
  const o = V.opsi[i], nilai = nilaiLompatan(V, o), ke = o[2], k = await lukisKurva(o, V.p, ke), D = Math.abs(ke - V.p), ms = 760 + 85 * D, ut = Math.abs(tx - V.p) / D;
  // gelombang tiba di titik emas bersamaan dengan pendekar, ujungnya tepat di bawah titik itu
  const w = { x: rx - s * 1.3, z: 0.9 }, x0 = w.x, z1 = (ty - 0.9) / 1.6, lama = Math.max(620, ms * ut), v = (tx - x0) / lama, gel = { d: 1e9, t0: G.t, gambar: () => { for (const [q, al] of [[2, 0.25], [1, 0.45], [0, 1]]) tempel('efc', 4 + Math.floor(G.t / 80) % 4, w.x + s * q * 0.35, 0.8 * w.z, { arah: -s, skala: w.z, alpha: al * (w.pudar ?? 1), warna: q ? '#ce1e34' : null }); } };
  pose(R, 'cakar1', [1, 2, 3], 80); fx('efc', [0, 1, 2, 3], 60, x0, 1.2, { arah: -s }); goyang(140, 3); G.fx.push(gel); pose(H, 'tebasLompat', 1);
  const jarak = Math.abs(tx - x0) + Math.abs(tx - V.p) + 3, laju = gerak(jarak / Math.abs(v), u => { w.x = x0 - s * jarak * u; const q = Math.min(1, Math.abs(w.x - x0) / Math.abs(tx - x0)); w.z = lerp(0.9, z1, q); w.pudar = Math.min(1, (1 - u) * 4); }).then(() => { const n = G.fx.indexOf(gel); if (n >= 0) G.fx.splice(n, 1); });
  await tunggu(Math.max(0, lama - ms * ut));
  if (nilai === 'rendah') { await terbangHero(o, ke, { ms, sampai: ut }); fx('efc', [0, 1, 2, 3], 70, H.x, H.y + 0.8, { arah: -s, skala: 1.4 }); G.rune = null; await kenaHero(C.damage, V.p - s * 0.8 - H.x); }
  else {
    await terbangHero(o, ke, { ms, tebasX: nilai === 'tinggi' ? null : ke - s * 0.6, tiap: u => { if (u > ut) G.rune = null; } });
    if (nilai === 'tepat') { const A = SR.fallingSlash; pose(H, 'tebasLompat', 6); banner(A.nama); fx('efx', [8, 9, 10, 11], 70, R.x - s * 0.7, 1.1, { skala: 1.5 }); pose(R, 'kena', [0, 1], 110); kenaRaja(A.damage); const x = R.x; await gerak(420, u => { R.x = x + s * 0.8 * u; }, keluar); pose(R, 'kena', 2); await tunggu(320); }
    else if (nilai === 'tinggi') { pose(H, 'lolos', 6); goyang(200, 5); debu(ke, { skala: 1.4 }); await kenaHero(SR.jatuh.damage, -s * 0.5); }
    else { pose(H, 'tebasLompat', [6, 7], 260); await tunggu(520); }
  }
  G.titik = []; G.rune = null; await laju; siagaHero(); if (R.hp > 0) siagaRaja();
  if (nilai !== 'tepat') { k.warna = '#ff786e'; G.rune = { titik: V.titik }; await lukisKurva(V.opsi[0], V.p, V.r, '#78e678'); await penjelasan(ALASAN_LOMPAT[nilai](V, o), V.opsi[0]); } else await tunggu(250);
  G.kurva = []; G.rune = null;
}
/* Siklus tetap. Jawaban salah tidak pernah diulang, selalu lanjut ke serangan berikutnya. */
async function faseCakar() {
  const siklus = [() => savageLunge(pilihVariasi(TERJANG, arahKe(H.x, R.x))), cakarHantam, () => crescentClaw(pilihVariasi(GELOMBANG, arahKe(H.x, R.x)))];
  for (let i = 0; R.hp > 0; i++) { await siklus[i % 3](); await tunggu(300); }
}

/* =====================================================================  CRIMSON FRENZY  ===================================================================== */
async function termakanKristal() {
  G.gridT = 0; G.fase = 'frenzy'; teksPanel('Raja berlutut…', 'Nyawanya habis, tetapi kristal di tangannya mulai menyala.'); G.titik = []; G.kurva = [];
  fokus(H.x, R.x); pose(R, 'kena', [0, 1], 200); goyang(200, 3); await tunggu(450); pose(R, 'termakan', 0, 200, false, true); debu(R.x); goyang(90, 2); await tunggu(1200);
  pose(R, 'termakan', 1); R.getar = true; const xk = R.x + R.arah * -1.1, t0 = G.t; G.fx.push({ t0, d: 1500, gambar: u => { for (let c = 0; c < 4; c++) { const r = ((u * 4 - c) * 34); if (r > 2 && r < 60) { g.globalAlpha = 1 - r / 60; g.strokeStyle = '#ff7846'; g.lineWidth = 2; g.beginPath(); g.arc(SX(xk), SY(0.75), r, 0, 7); g.stroke(); g.globalAlpha = 1; } } } });
  banner('Kristal mengambil alih…', 1400); await tunggu(1500); R.getar = false; pose(R, 'termakan', 2, 200, false, true); debu(R.x); for (const n of [2, 4]) { R.api = n; await tunggu(420); }
  R.api = 5; $('barG').hidden = true; $('hpT').textContent = 'dikuasai kristal'; G.retak = 0; banner('Crimson Frenzy', 2200); pose(R, 'termakan', 3, 200, false, true); await raung(2.3);
  siagaRaja(); await tunggu(400);
}
/* Satu terjangan menembus pendekar. henti = titik berhenti; pilar = terjangan terakhir. */
async function terjanganLiar(i, dari, ke) {
  const C = SR.frenzyLunge, s = arahKe(dari, ke), pilar = i === 2; H.arah = -s; R.arah = s; siagaRaja(); await tunggu(260); pose(R, 'fterjang', 0); fx('effz', [8], 320, dari - s * 1.15, 2.0);
  const { benar } = await qte({ judul: `Terjangan ${i + 1}/3: hindari!`, op: C.operasi[i], waktu: C.waktu, ket: 'Jawaban benar meretakkan kristal.', tiap: u => { R.getar = u > 0.6; } }); R.getar = false;
  const T_ = 380 + Math.abs(ke - dari) * 62, tx = (H.x - dari) / (ke - dari); pose(R, 'fterjang', [1, 2], 80); debu(dari); R.jejak = true; if (pilar) G.kamT = -9.6;
  let sudah = false, luka = null; if (benar) G.retak++;
  await gerak(T_, u => {
    R.x = lerp(dari, ke, u); R.y = 0.25 * Math.sin(Math.PI * u); if (u > 0.6 && !pilar && R.f.length === 2) pose(R, 'fterjang', 3);
    const v = (u - tx) * T_ / 560 + 0.5;   // pendekar melompat tepat saat raja lewat di bawahnya
    if (benar) { if (v > 0 && v < 1) { if (H.s !== 'lolos') pose(H, 'lolos', [2, 3, 4, 4, 5], 112); H.y = 2.9 * (1 - (2 * v - 1) ** 4); } else H.y = 0; if (v >= 1 && !sudah) { sudah = true; pose(H, 'lolos', [6, 7], 100); } }
    else if (u >= tx - 0.08 && !sudah) { sudah = true; fx('efc', [0, 1, 2, 3], 60, H.x, 1); luka = kenaHero(C.damage, s * 0.5).catch(e => e); }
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
async function terjanganDanPilar() {
  G.kamT = FRENZY.kam; await Promise.all([jalanHero(FRENZY.hero, 1), R.x < FRENZY.hero ? lompatRaja(FRENZY.kanan, FRENZY.hero) : lompatRaja(FRENZY.kanan, FRENZY.hero)]);
  await terjanganLiar(0, FRENZY.kanan, FRENZY.kiri); await terjanganLiar(1, FRENZY.kiri, FRENZY.kanan); await terjanganLiar(2, FRENZY.kanan, FRENZY.pilar);
  // menabrak pilar: pilar patah, retakan kristal genap
  pose(R, 'amuk', 1); G.pilarGoyang = G.t + 260; goyang(420, 7); fx('effz', [8], 170, FRENZY.xPilar + 0.4, 2.1, { skala: 1.5 }); debu(FRENZY.xPilar + 0.6); R.api = 2; const kurang = COMBAT.retakanKristal - G.retak; G.retak = COMBAT.retakanKristal; await tunggu(240); G.pilarPatah = true; debu(FRENZY.xPilar, { skala: 1.6 }); await tunggu(650); siagaHero(); H.arah = -1; R.api = 0;
  const x = R.x; await gerak(260, u => { R.x = x + 0.45 * u; }); pose(R, 'amuk', 2, 200, false, true);
  const berhenti = bintangPusing();
  await dialog('Raja menabrak pilar!', kurang ? 'Tabrakan itu melengkapi retakan kristal. Raja pusing: tarik napas dulu.' : 'Tiga retakan berkat hitunganmu. Raja pusing: tarik napas dulu.', 'Aku siap'); berhenti();
}
/* Hantaman terakhir: raja melompat, waktu melambat, siswa memilih lintasan yang mengenai kristal.
   Salah = raja mendarat dan pusing lagi, lalu soal akhir yang LAIN diberikan. */
async function hantamanTerakhir() {
  const daftar = AKHIR.filter(V => !V.sulit || G.tingkat === COMBAT.tingkat.sulit);
  for (;;) {
    const V = pilihVariasi(daftar, 1), C = SR.lastSlam, s = arahKe(V.p, V.r), [kx, ky] = V.titik, gx = kx - s * 73 / U, gy = ky - 122 / U, x0 = Math.min(gx + s * 3, 5.6);
    teksPanel(C.nama, 'Raja bangkit untuk hantaman terakhir…'); G.kamT = V.kam; await Promise.all([lompatRaja(x0, V.p), jalanHero(V.p, s)]); H.arah = s; R.arah = -s; pose(R, 'fterjang', 0); banner(C.nama); ancang(-1.1, 2); await tunggu(520);
    pose(R, 'amuk', 3); debu(x0); R.jejak = true; await gerak(560, u => { R.x = lerp(x0, gx, u); R.y = gy * Math.sin(Math.PI / 2 * u); }, keluar); R.jejak = false;
    let melayang = true; (async () => { while (melayang) await gerak(1600, u => { if (melayang) R.y = gy + 0.04 * Math.sin(2 * Math.PI * u); }); })();
    G.titik = [{ x: V.p, warna: '#7fd0ff' }, { x: V.r, warna: '#e8c040' }]; G.rune = { titik: V.titik, polos: true };
    const i = await tanya('akhir', V, { judul: 'Waktu melambat: incar kristalnya!', ket: 'Pilih lompatan yang mengenai kristal. Tidak ada batas waktu.', titik: `dari <b>(${T(V.p)}, 0)</b> · kristal <b>(${T(kx)}, ${T(ky)})</b> · mendarat <b>(${T(V.r)}, 0)</b>`, tombol: 'Tebas!', umpan: 'Masukkan titik kristal ke y = a(x − p)(x − q) untuk mencari a.' });
    const o = V.opsi[i], nilai = nilaiLompatan(V, o), ke = o[2], k = await lukisKurva(o, V.p, ke), D = Math.abs(ke - V.p), ms = 760 + 85 * D; G.titik = []; pose(H, 'tebasLompat', 1); await tunggu(170);
    if (nilai === 'tepat') {
      let pecah = false; await terbangHero(o, ke, { ms, tebasX: kx - s * 0.75, tiap: u => { if (!pecah && (H.x - kx) * s >= -0.15) { pecah = true; melayang = false; G.rune = null; G.kurva = []; G.retak = null; fx('effz', [8, 9, 10, 11], 130, kx, ky, { skala: 2 }); goyang(420, 6); R.putih = G.t + 110; pose(R, 'kena', 1); const y = R.y; gerak(430, q => { R.y = y * (1 - q * q); }).then(() => { R.y = 0; debu(R.x, { skala: 1.4 }); goyang(160, 4); }); } } });
      pose(H, 'tebasLompat', [6, 7], 300); await tunggu(520); return;
    }
    // tidak kena: raja menyelesaikan hantamannya
    const kena = nilai !== 'tinggi'; let turun = null; const jatuh = () => { melayang = false; G.rune = null; pose(R, 'hantam', 2); const y = R.y; return gerak(300, q => { R.y = y * (1 - q * q); }).then(() => { R.y = 0; goyang(320, 6); debu(gx - s * 1.8, { skala: 1.3 }); retakTanah(gx - s * 1.8); }); };
    if (kena) { const ut = Math.min(0.92, Math.max(0.2, (Math.abs(gx - V.p) - 1.1) / D)); await terbangHero(o, ke, { ms, sampai: ut }); turun = jatuh(); fx('efc', [0, 1, 2, 3], 70, H.x, H.y + 0.8, { arah: -s, skala: 1.4 }); await kenaHero(C.damage, V.p - H.x); }
    else { await terbangHero(o, ke, { ms, tiap: u => { if (!turun && (H.x - kx) * s > 0.3) turun = jatuh(); } }); pose(H, 'lolos', 6); goyang(200, 5); debu(ke, { skala: 1.4 }); await kenaHero(SR.jatuh.damage, 0); }
    await turun; pose(R, 'amuk', 2, 200, false, true); H.arah = arahKe(H.x, R.x); const berhenti = bintangPusing(); k.warna = '#ff786e'; G.rune = { titik: V.titik, polos: true }; await lukisKurva(V.opsi[0], V.p, V.r, '#78e678');
    await penjelasan((nilai === 'pendek' ? ALASAN_LOMPAT.rendah : ALASAN_LOMPAT[nilai])(V, o) + ' Raja pusing lagi: masih ada kesempatan.', V.opsi[0]); berhenti(); G.kurva = []; G.rune = null; siagaRaja(); await tunggu(300);
  }
}

/* =====================================================================  RAJA BEBAS, PERMATA KEMBALI  ===================================================================== */
async function permataKembali() {
  G.gridT = 0; G.retak = null; R.api = 0; G.merahT = 0; $('hpT').textContent = 'bebas'; R.arah = -1; teksPanel('Kutukan kristal pecah!', 'Raja terbebas dari kuasa kristal.'); pose(R, 'kena', 1); await tunggu(350);
  pose(R, 'tumbang', 1, 200, false, true); debu(R.x); await tunggu(700);
  // permata kecil padam dan jatuh di belakang raja
  const L = G.kecil; L.forEach((p, i) => { p.ikut = false; p.padam = true; const a = [p.x, p.y], b = R.x + 1.9 + i * 0.55; gerak(620 + i * 90, u => { p.x = lerp(a[0], b, u); p.y = u < 0.7 ? lerp(a[1], 0.17, (u / 0.7) ** 2) : 0.17 + 0.35 * Math.sin(Math.PI * (u - 0.7) / 0.3); }); });
  await tunggu(500); pose(R, 'tumbang', [2, 3], 200); await tunggu(220); debu(R.x, { skala: 1.2 }); goyang(110, 2); await tunggu(700); siagaHero(); H.arah = 1;
  teksPanel('Raja pingsan', 'Permata kembali ke crossbow…'); await tunggu(500);
  const X = G.xbow, pusat = [[X.x + 0.36, 0.95], [X.x + 0.36, 0.95], [X.x + 0.02, 1.18]];
  // satu per satu bangun dan naik di atas raja, lalu beriringan terbang ke crossbow; kamera ikut bergeser
  for (const p of L) { p.padam = false; kilau(p.x, p.y, 0.8); const y = p.y; await gerak(320, u => { p.y = y + 0.9 * u; }, halus); }
  const hx = R.x + 69 / U, hy = 24 / U; R.getar = true; kilau(hx, hy, 1.3); await tunggu(420); R.getar = false; pose(R, 'habis', 0, 200, false, false); G.kristal = { x: hx, y: hy, skala: 1 }; const k = G.kristal; fx('efx', [8, 9, 10, 11], 70, hx, hy);
  await gerak(520, u => { k.y = lerp(hy, 1.45, u); }, halus); G.kamT = Math.max(-0.9, X.x - 8.9);
  const terbang = (p, [x1, y1], ms, tinggi) => { const x0 = p.x, y0 = p.y; return gerak(ms, u => { p.x = lerp(x0, x1, u); p.y = lerp(y0, y1, u) + tinggi * Math.sin(Math.PI * u); }, halus); }, lama = 520 + 55 * Math.abs(X.x - hx);
  const kecil = L.slice().map((p, i) => tunggu(i * 260).then(() => terbang(p, pusat[i], lama, 1.1)).then(() => { G.kecil = G.kecil.filter(q => q !== p); X.f = 1; kilau(pusat[i][0], pusat[i][1]); }));
  await tunggu(640); await terbang(k, pusat[2], lama + 160, 0.95); await Promise.all(kecil); G.kristal = null; goyang(120, 3); kilau(pusat[2][0], pusat[2][1], 1.5);
  denyut(); await tunggu(900);
}
function denyut() { const X = G.xbow; X.denyut = true; (async () => { for (const f of [4, 3, 2]) { X.f = f; await tunggu(130); } while (X.denyut) { await tunggu(480); for (const f of [3, 4, 4, 3, 2]) { if (!X.denyut) return; X.f = f; await tunggu(70); } } })(); }

/* =====================================================================  PEMURNIAN  ===================================================================== */
async function pemurnian() {
  const X = G.xbow, cx = X.x; G.gridT = 0; G.kamT = cx - 5.1; await jalanHero(cx - 1.35, 1); pose(H, 'cerita', 0); teksPanel('Crossbow sang raja', 'Kristalnya masih berdenyut merah…'); await tunggu(700);
  const N = G.nenek = { s: 'nenekDiam', f: 0, x: G.kam + 12.6 }, nx = cx + 1.9, a = N.x; await gerak(900, u => { N.x = lerp(a, nx, u); N.y = Math.abs(Math.sin(u * 14)) * 0.05; }); N.y = 0; N.s = 'nenek'; N.f = 0; pose(H, 'cerita', 1); H.x -= 0.1; goyang(100, 2);
  await dialog('Nenek Parabela', '“Jangan disentuh! Kristal itu baru saja menguasai sang raja. Kita murnikan dulu bersama.”');
  X.denyut = false; pose(H, 'pxbow', 0); H.s = 'santai'; N.f = 1; await tunggu(60); Object.assign(X, { s: 'murni', f: 0, putar: 23 * Math.PI / 180, y: 0.55 }); const y1 = 1.25; await gerak(700, u => { X.y = lerp(0.55, y1, u); X.putar = (1 - u) * 23 * Math.PI / 180; }, halus);
  const letak = [[24, 9], [0, 17]], nama = ['kristal kecil', 'kristal besar'];
  for (const [i, M] of MURNI.entries()) {
    const kx = cx + letak[i][0] / U, ky = y1 + letak[i][1] / U, urut = acak(M.opsi.map((_, j) => j)), mati = new Set(); let umpan = 'Jika x₁ dan x₂ adalah akar, faktornya (x − x₁) dan (x − x₂).', kelas = ''; let jalan = true;
    (async () => { while (jalan) { fx('efm', [0, 1, 2, 3], 130, kx, ky - 0.04); await tunggu(520); } })();
    for (;;) {
      const j = await pilihan({ judul: `Pemurnian ${i + 1}/2: ${nama[i]}`, ket: 'Pilih persamaan yang akarnya sesuai. Tidak ada batas waktu.', titik: `Akar: <b>x = ${T(M.akar[0])}</b> dan <b>x = ${T(M.akar[1])}</b>`, daftar: urut.map(q => ({ html: `<span class="rm">${faktor(M.opsi[q][0])}${faktor(M.opsi[q][1])} = 0</span>`, benar: q === 0, mati: mati.has(q) })), tombol: 'Murnikan', umpan, kelas });
      const q = urut[j], o = M.opsi[q]; DATA[q ? 'pilihSalah' : 'pilihBenar']++; if (!q) break; mati.add(q); kelas = 'salah'; umpan = `${faktor(o[0])}${faktor(o[1])} = 0 berakar x = ${T(o[0])} dan x = ${T(o[1])}, bukan ${T(M.akar[0])} dan ${T(M.akar[1])}.`;
    }
    jalan = false; setUmpan('✓ Tepat! Kutukan merah terkelupas.', 'benar'); fx('efm', [4, 5, 6, 7], 130, kx, ky); await tunggu(130); X.f = i + 1; await tunggu(1100);
  }
  // kilau akhir: crossbow mengecil ke ukuran pendekar, api arena menyala biru
  fx('efm', [8, 9, 10, 11], 130, cx, y1, { skala: 3 }); await tunggu(240); Object.assign(X, { s: 'xbiru', f: 0, putar: null }); G.api = true; N.f = 2; await tunggu(1000);
  // Nenek menyerahkan
  N.s = 'nenekDiam'; N.f = 0; const ns = H.x + 1.75, n0 = N.x, x0 = X.x; X.depan = true; await gerak(620, u => { N.x = lerp(n0, ns, u); N.y = Math.abs(Math.sin(u * 10)) * 0.05; X.x = lerp(x0, ns - 0.36, u); X.y = lerp(y1, 0.48, u); }); N.y = 0; N.s = 'nenek'; N.f = 3;
  await dialog('Nenek Parabela', '“Sekarang aman untukmu. Gunakan dengan bijak.”', 'Terima'); pose(H, 'cerita', 2); await tunggu(300); const xa = X.x; await gerak(420, u => { X.x = lerp(xa, H.x + 0.24, u); X.y = 0.5; }, halus); N.f = 2; banner('Magic Crossbow didapat!', 2600); kilau(H.x + 0.24, 0.55, 1.4); await tunggu(900); G.xbow = null; pose(H, 'pxbow', 0); await tunggu(1100);
}
ST.santai = { ...lepas('pendekar-santai', 128, 96, 64, 90), kunci: 'santai' }; ST.santai.img = gambarBaru(ST.santai.src);

/* =====================================================================  JALANNYA PERTARUNGAN + TITIK SIMPAN  ===================================================================== */
const URUT = ['crossbow', 'cakar', 'frenzy', 'pemurnian'];
/* Keadaan awal tiap titik simpan. */
function siapkan(fase, hp) {
  G.tw = []; G.jam = null; G.tekan = null; G.fx = []; G.bola = []; G.bekas = []; G.titik = []; G.kurva = []; G.lorong = []; G.baut = null; G.rune = null; G.nenek = null; G.retak = null; G.judul = null; G.pilarPatah = false; G.api = false; G.kecil = []; G.kristal = null; G.xbow = null; G.gridT = 1; G.y0T = -0.9;
  Object.assign(H, { x: -2.8, y: 0, arah: 1, hp, putih: 0 }); Object.assign(R, { x: 4, y: 0, arah: -1, hp: COMBAT.raja.nyawa, api: 0, jejak: false, getar: false, merah: 0, putih: 0 }); $('barG').hidden = false; G.fase = 'crossbow'; G.terisi = true; G.merahT = 0;
  if (fase === 'crossbow') { G.kristal = { x: 4, y: 3.55, skala: 1, ikut: diAtasRaja }; G.kamT = -4.3; }
  else { G.xbow = { s: 'rebah', f: 0, x: X_CROSSBOW, y: 0 }; G.kecil = [0, 1].map(() => ({ x: 4, y: 3, ikut: true })); G.fase = 'cakar'; G.merahT = 1; R.hp = COMBAT.raja.nyawa * COMBAT.raja.batasFaseCakar; G.kamT = -4.3; }
  if (fase === 'frenzy') R.hp = 0;
  if (fase === 'pemurnian') { R.hp = 0; G.fase = 'frenzy'; G.pilarPatah = true; H.x = 5; R.x = 1.6; }
  siagaHero(); siagaRaja(); perbaruiHp();
}
async function mulai(fase, ulang = false) {
  for (const k in salahJenis) if (!ulang) delete salahJenis[k];
  const giliran = G.sesi = (G.sesi || 0) + 1, penuh = COMBAT.pendekar.nyawa; siapkan(fase, ulang ? Math.max(COMBAT.pendekar.nyawaUlangMin, G.hpSimpan || penuh) : penuh); G.kam = G.kamT; G.merah = G.merahT; G.gelapT = 0;
  try {
    for (let i = URUT.indexOf(fase); i < URUT.length; i++) {
      const f = G.simpan = URUT[i]; G.hpSimpan = Math.max(H.hp, f === 'frenzy' ? COMBAT.pendekar.nyawaUlangMin : 0); if (f === 'frenzy' && H.hp < COMBAT.pendekar.nyawaUlangMin) { H.hp = COMBAT.pendekar.nyawaUlangMin; perbaruiHp(); }
      if (f === 'crossbow') await faseCrossbow();
      else if (f === 'cakar') { if (G.fase === 'crossbow') await pergantianFase(); G.hpSimpan = H.hp; await faseCakar(); }
      else if (f === 'frenzy') { await termakanKristal(); await terjanganDanPilar(); await hantamanTerakhir(); }
      else { await permataKembali(); await pemurnian(); }
    }
    layarMenang();
  } catch (e) { if (!(e instanceof Tumbang)) throw e; if (giliran === G.sesi) layarKalah(); }
}
async function ulangi(fase, dariSimpan) { isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); G.gelapT = 1; await tunggu(420); mulai(fase, dariSimpan); }
const NAMA_FASE = { crossbow: 'Fase crossbow', cakar: 'Fase cakar', frenzy: 'Crimson Frenzy', pemurnian: 'Pemurnian' };
const kartu = html => { isi.innerHTML = `<div class="selesai">${html}</div>`; };
function layarAwal() {
  G.simpan = null; siapkan('crossbow', COMBAT.pendekar.nyawa);
  kartu(`<h2>Werewolf King</h2><p class="ket">Baca dua akar dari lantai, pilih persamaan lintasannya, lalu tangkis dengan hitung cepat.</p>
    <div class="tingkat" role="radiogroup" aria-label="Tingkat kesulitan">${Object.entries(COMBAT.tingkat).map(([k, v]) => `<button type="button" role="radio" data-k="${k}" aria-checked="${v === G.tingkat}">${v.nama}</button>`).join('')}</div>
    <button class="play" id="mulai" type="button">Mulai pertarungan</button><p class="ket">Langsung ke:</p><div class="fase">${URUT.slice(1).map(f => `<button type="button" data-f="${f}">${NAMA_FASE[f]}</button>`).join('')}</div>`);
  isi.querySelector('.tingkat').onclick = e => { const b = e.target.closest('button'); if (b) { G.tingkat = COMBAT.tingkat[b.dataset.k]; isi.querySelectorAll('.tingkat button').forEach(q => q.setAttribute('aria-checked', q === b)); } };
  $('mulai').onclick = () => mulai('crossbow'); isi.querySelector('.fase').onclick = e => { const b = e.target.closest('button'); if (b) ulangi(b.dataset.f); };
}
function layarKalah() { DATA.ulang++; kartu(`<h2>Pendekar tumbang</h2><p class="ket">Kamu mulai lagi dari ${NAMA_FASE[G.simpan]}, bukan dari awal.</p><button class="play" id="lagi" type="button">Coba lagi</button><button class="linkbtn" id="awal" type="button">Kembali ke menu</button>`); $('lagi').onclick = () => ulangi(G.simpan, true); $('awal').onclick = layarAwal; }
function layarMenang() { kartu(`<h2>Raja terbebas!</h2><p class="ket">Persamaan tepat ${DATA.pilihBenar}, keliru ${DATA.pilihSalah}. Hitung cepat benar ${DATA.qteBenar} dari ${DATA.qteBenar + DATA.qteSalah}.</p><button class="play" id="lagi" type="button">Main lagi</button><a class="linkbtn" href="../index.html">Kembali ke perkemahan</a>`); $('lagi').onclick = () => { for (const k in DATA) DATA[k] = 0; layarAwal(); }; }

let lalu = null;
function putar(n) { if (lalu != null) langkah(Math.min(50, n - lalu) * LAJU); lalu = n; gambar(); requestAnimationFrame(putar); }
G.tingkat = COMBAT.tingkat[Q.get('kesulitan')] || COMBAT.tingkat.normal; window.__w = { G, H, R, DATA, langkah, gambar, mulai, ukur };
ukur(); layarAwal();
if (URUT.includes(Q.get('fase'))) mulai(Q.get('fase'));   // ?fase=cakar | frenzy | pemurnian
if (!Q.get('uji')) requestAnimationFrame(putar);          // ?uji=1: jam dimajukan dari luar lewat __w.langkah
