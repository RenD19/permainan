/* =====================================================================
   PERTARUNGAN · satu giliran lompatan, tebasan, dan balasan musuh
   ---------------------------------------------------------------------
   Giliran (Goblin Petarung dan shaman fase melee):
     1. Musuh menahan sapuan. Siswa memilih persamaan.
     2. Pendekar melompat PERSIS mengikuti pilihannya. Benar: lewat celah,
        mendarat di kaki musuh, tebasan jatuh, lalu tiga hitung cepat.
        Salah: akibatnya terlihat (gelombang, jebakan, tidak terangkat,
        mendarat pendek/jauh), terhempas ke tempat semula, soal SAMA diulang.
     3. Musuh membalas. Satu hitung cepat untuk menghindar. Tempat pendekar
        berhenti = titik awal soal berikutnya.
   ===================================================================== */
'use strict';
const KALAH = { kalah: true };   // dilempar saat nyawa pendekar habis, ditangkap alur.js
const PRA = 290;                 // ms ancang-ancang lompatan
const LAJU_GELOMBANG = 5, LEPAS = 190;   // satuan/detik; ms dari mulai menyapu sampai gelombang lepas
const lerp = (a, b, u) => a + (b - a) * u;
const namaMusuh = () => ({ shaman: 'Goblin Shaman', archer: 'Goblin Archer', boneka: 'Boneka jerami' }[G.musuh] || 'Goblin Petarung');
const pose = (kunci, f) => { G.hero.paksa = { kunci, f }; };
function siagaHero() { const h = G.hero; h.paksa = null; h.y = 0; h.hadap = G.sisi; main(h, 'diam'); }   // menghadap musuh (sisi 1 = musuh di kanan)

/* ---------- Kombo dan nyawa ---------- */
function bonusKombo() {   // hanya sebelum crystal didapat (angka sementara, lihat angka-combat.js)
  if (!G.komboAktif || G.tahap === 'archer') return 0;
  const b = COMBAT.kombo.bonus.find(b => G.kombo >= b.mulai); return b ? b.damage : 0;
}
function ubahKombo(n) { if (G.komboAktif) G.kombo = Math.max(0, Math.min(COMBAT.kombo.maks, G.kombo + n)); }   // digambar di atas kepala pendekar (gambarBar)
/* Satu angka per sasaran, tanpa simbol. jenis: 'musuh' | 'pemain' | 'pulih' (bersama/bar-nyawa). */
const angkaTerbang = (e, dy, n, jenis, id = jenis, besar = false) => BarNyawa.angka(G.angka, { id, x: e.x, y: e.y + dy, n, jenis, besar, t: G.t });
function pulihkanPendekar() { const n = COMBAT.pendekar.nyawa - G.hpP; if (n > 0) { G.hpP += n; angkaTerbang(G.hero, 2.1, n, 'pulih', 'pemain'); } }
/* Damage ke musuh. Goblin Shaman berhenti di batas tiap fase, dan di fase murka di sisa terakhir: ia dihabisi crystal (crystal.js). */
function kenaMusuh(n, { dorong = 0.25, dy = 0.7, bonus = bonusKombo(), besar = false } = {}) {
  const go = G.gob, C = COMBAT.shaman, lantai = G.musuh !== 'shaman' || G.penutup ? 0 : G.tahap === 'melee' ? C.faseSihir : G.tahap === 'sihir' ? C.faseMurka : C.sisaTerakhir + G.sisa;   // G.sisa: sisakan nyawa untuk tebasan yang belum keluar
  G.hpG = Math.min(G.hpG, Math.max(lantai, G.hpG - n - bonus)); perbaruiHp();
  main(go, G.hpG <= 0 ? 'g_tumbang' : 'g_kena'); go.putih = G.t + 100; go.dorong = dorong * G.sisi; G.goyang = G.t + 130;
  G.efek.push({ x: go.x - 0.15, y: go.y + dy, t: G.t, warna: G.musuh === 'shaman' ? '#e9c8ff' : '#ffe9a0' });
  angkaTerbang(go, G.musuh === 'shaman' ? 2.2 : 2.75, n + bonus, 'musuh', 'musuh', besar);
}
const musuhHabis = () => G.hpG <= (G.musuh === 'shaman' ? COMBAT.shaman.sisaTerakhir : 0);
function kenaPendekar(n) {
  const d = Math.round(n * TINGKAT.damageMusuh), h = G.hero;
  G.hpP = Math.max(G.tahap === 'archer' ? COMBAT.pendekar.nyawaMinArcher : 0, G.hpP - d); perbaruiHp();
  h.putih = G.t + 130; G.goyang = G.t + 200; angkaTerbang(h, 2.1, d, 'pemain');
  G.efek.push({ x: h.x + 0.1, y: h.y + 0.6, t: G.t, warna: '#f4f0d8' });
}

/* ---------- Efek gerak ---------- */
function debu(x, kuat = 1) {
  const L = Array.from({ length: 5 }, (_, i) => [(i - 2) * 0.16 * kuat, 0.1 + 0.12 * ((i * 7) % 3), 2 + i % 3]);
  G.fx.push({ t0: G.t, d: 420, gambar: u => {
    g.save(); g.globalAlpha = 0.65 * (1 - u); g.fillStyle = '#c9b48c';
    for (const [dx, vy, b] of L) { const s = b * px * (1 + u * 0.6); g.fillRect(Math.round(SX(x + dx * (1 + u * 1.6)) - s / 2), Math.round(SY(vy * u * 1.4) - s), Math.round(s), Math.round(s)); }
    g.restore();
  } });
}
/* Shockwave di lantai: lahir di x, merambat ke pendekar, mendorong tanpa damage. */
async function kejut(x, ke) {
  const h = G.hero, arah = h.x < x ? -1 : 1, jarak = Math.max(0.4, Math.abs(h.x - x) - 0.5), ms = Math.min(420, 90 + jarak * 60), n = Math.max(1, Math.round(ms / 45));
  for (const ar of [1, -1]) G.fx.push({ s: 'gkejut', f: [0, 1], d: 60, x, arah: ar, t0: G.t });
  const m = G.t, el = { s: 'gkejut', f: Array.from({ length: n + 3 }, (_, i) => i < n ? 4 + i % 4 : 8 + Math.min(1, i - n)), d: 45, x, arah, t0: G.t + 60 }; G.fx.push(el);
  G.goyang = G.t + 220; debu(x);
  await gerak(ms, u => { el.x = x + arah * jarak * u; });
  await hempas(ke); return m;
}
/* Terhempas ke x: terangkat, terlempar, terseret, berlutut, bangkit. Bila x = tempatnya berdiri, pendekar hanya menahan. */
async function hempas(x) {
  const h = G.hero, a = h.x, y0 = h.y, d = Math.abs(x - a), pendek = d < 1.5 && y0 < 0.3;
  G.jejak = null;
  if (d < 0.05 && y0 < 0.05) { pose('terhempas', 3); debu(a); await tunggu(170); pose('terhempas', 5); await tunggu(170); return siagaHero(); }
  h.hadap = x <= a ? 1 : -1; let td = 0;
  await gerak(420 + d * 90, u0 => {
    const u = keluar(u0); h.x = lerp(a, x, u);
    h.y = u0 < 0.55 ? lerp(y0, 0, (u0 / 0.55) ** 2) + (0.4 + Math.min(0.5, d * 0.1)) * Math.sin(Math.PI * u0 / 0.55) : 0;
    pose('terhempas', u0 < 0.12 ? 0 : u0 < 0.5 ? 1 : u0 < 0.62 ? 2 : 3);
    if (u0 >= 0.6 && G.t - td > 80) { td = G.t; debu(h.x + h.hadap * 0.3, 0.6); G.fx.push({ s: 'gkejut', f: [10, 11], d: 45, x: h.x + h.hadap * 0.88, arah: h.hadap, t0: G.t }); }
  });
  h.x = x; h.y = 0; if (!pendek) { pose('terhempas', 4); await tunggu(150); }
  pose('terhempas', 5); await tunggu(130); siagaHero();
}
async function dashMundur(x) {   // menghindar ke belakang, tetap menghadap lawan
  const h = G.hero, a = h.x, d = Math.abs(x - a);
  pose('mundur', 1); await tunggu(50); pose('mundur', 2); debu(a, 0.8);
  await gerak(230 + d * 55, u => { h.x = lerp(a, x, keluar(u)); h.y = 0.3 * Math.sin(Math.PI * u); });
  h.x = x; h.y = 0; pose('mundur', 3); debu(x, 0.7); await tunggu(170); siagaHero();
}
/* Dash tebas menutup jarak ke musuh (frame dash ultimate). */
const DASH_F = [2, 3, 4, 5, 6, 7, 8, 9, 10], DASH_W = [8, 26, 30, 28, 24, 14, 9, 6, 3], DASH_T = DASH_W.reduce((a, b) => a + b, 0);
async function dashTebas(xb) {
  const h = G.hero, xa = h.x, d = Math.abs(xb - xa); h.hadap = G.sisi;
  await gerak(260 + d * 55, u => {
    let c = 0, k = 0; while (k < DASH_F.length - 1 && (c + DASH_W[k]) / DASH_T < u) c += DASH_W[k++];
    pose('u_dash', DASH_F[k]); h.x = lerp(xa, xb, keluar(u));
  });
  h.x = xb; h.paksa = null; main(h, 'tebas_diagonal'); h.t0 = G.t - 120;
}
async function jalan(x, laju = 3) {   // hanya di luar pertarungan
  const h = G.hero, a = h.x; if (Math.abs(x - a) < 0.05) return;
  h.paksa = null; h.hadap = x > a ? 1 : -1; if (h.anim !== G.animJalan) main(h, G.animJalan || 'jalan');
  await gerak(Math.abs(x - a) / laju * 1000, u => { h.x = lerp(a, x, u); });
  h.hadap = 1; main(h, G.animDiam || 'diam');
}
async function musuhKe(x, anim = 'g_hindar') {   // musuh memilih jaraknya sendiri
  const go = G.gob, a = go.x, d = Math.abs(x - a);
  if (d > 0.05) { main(go, anim); await gerak(380 + d * 70, u => { go.x = lerp(a, x, keluar(u)); go.y = Math.sin(u * Math.PI) * 0.4; }); go.x = x; go.y = 0; debu(x, 0.8); }
}

/* ---------- Membuka pertarungan ---------- */
/* Pendekar berjalan masuk, membangunkan Origin Stone, grid menyebar dari (0, 0), lalu ia berjalan ke titik awal p. */
async function bukaArena(p, { geser = false } = {}) {
  const h = G.hero, X = -0.56;
  G.mode = 'cerita'; G.jejak = G.jejakLama = null; G.gelombang = []; G.gob.tampil = false;
  if (geser) {   // melanjutkan perjalanan: latar bergeser, Origin Stone berikutnya datang dari kanan
    const xa = h.x, l0 = G.latarX, L = 12; G.geser = true; h.hadap = 1; main(h, 'jalan'); let ganti = false;
    await gerak(2400, u => {
      G.latarX = l0 + L * u; h.x = lerp(xa, X, u);
      if (u < 0.25) { G.gridA = 1 - u * 4; G.batuX = -L * u; } else { if (!ganti) { ganti = true; G.batu = 1; G.gridA = 0; G.gridR = 0; } G.batuX = L * (1 - u); }
    });
    G.batuX = 0; G.geser = false; latar = null; siagaHero();
  } else { h.x = XMIN - 0.7; h.y = 0; G.gridA = 0; G.gridR = 0; G.batu = 1; G.batuX = 0; await jalan(X); }
  await bangunkanBatu();
  await jalan(p);
}
async function bangunkanBatu() {
  const D = STRIP.bangun.d;
  for (let f = 0; f < 6; f++) { pose('bangun', f); if (f === 3) { G.batu = 2; sebarGrid(); } await tunggu(D[f]); }
  G.batu = 3; siagaHero();
}
async function sebarGrid() { G.gridA = 1; await gerak(900, u => { G.gridR = 11 * keluar(u); }); G.gridR = 99; }
/* Musuh masuk ke tempatnya untuk soal pertama. */
async function musuhMasuk() {
  const go = G.gob; Object.assign(go, { x: XMAKS + 1.2, y: 0, tampil: true, alpha: 1, hadap: 1, dorong: 0, paksa: null });
  if (G.musuh === 'shaman') { go.x = G.tahap === FASE_MURKA ? X_MURKA : S().gx; go.alpha = 0; main(go, 'g_siaga'); await teleport(false); } else await musuhKe(S().gx);
  main(go, 'g_siaga'); G.rune = { t: G.t, x: go.x, y: 0 };
}

/* ---------- Memilih persamaan sampai benar ---------- */
function tanyaRencana(...a) {
  G.pilih = -1; tampilRencana(...a);
  return new Promise(r => { G.jawabRencana = r; });
}
function lompat() {
  if (G.mode !== 'rencana' || !G.jawabRencana) return;
  const o = jawabanSiswa(); if (!o) return;
  const r = G.jawabRencana; G.jawabRencana = null; G.mode = 'aksi'; isi.querySelectorAll('button').forEach(b => { b.disabled = true; });
  r({ o, i: G.ketik ? -1 : G.pilih });
}
/* aksi(o, benar) memperlihatkan akibat pilihan; soal yang sama diulang sampai benar. */
async function selesaikan(s, aksi) {
  G.soal = s; G.salah = []; G.labelAkar = false; G.jejakLama = null; G.kotak = { a: '', p: '', q: '' }; G.aktif = 'a';
  let pesan = [];
  for (let coba = 1;; coba++) {
    const { o, i } = await tanyaRencana(...pesan), benar = akibat(o, s).jenis === 'benar';
    if (coba === 1 && !s.polos) catatRekap(s.jenis, benar);
    catatJawaban(benar); ubahKombo(benar ? COMBAT.kombo.persamaanBenar : COMBAT.kombo.persamaanSalah);
    ucap(`Persamaanmu: ${rumus(o)}`); $('umpan').previousElementSibling.hidden = true;
    await aksi(o, benar);
    if (benar) { G.jejakLama = null; return o; }
    if (G.hpP <= 0) { pose('terhempas', 4); await tunggu(900); throw KALAH; }
    if (i >= 0) G.salah.push(i);
    G.labelAkar = true;   // setelah salah: kedua akar diberi label
    if (G.jejakBaru) { G.jejakLama = G.jejakBaru; G.jejakBaru = null; }
    pesan = [alasanSalah(o, s), 'salah', 'khawatir'];
  }
}

/* ---------- Lompatan ---------- */
/* Terbang mengikuti y = f(x) sampai xAkhir atau sampai henti(x, y) benar. */
async function terbang(o, xAkhir, vx, { benar = false, henti = null } = {}) {
  const h = G.hero, x0 = h.x, f = x => nilai(o, x), m0 = G.t, xT = xAkhir - (benar ? 0.5 : 0.3);
  G.jejak = { f, benar, pts: [[x0, 0]] };
  while (G.t - m0 < PRA) { pose('lompat_tebas', G.t - m0 < 100 ? 0 : 1); await tunggu(16); }
  debu(x0); const m = G.t; let berhenti = false;
  for (;;) {
    const x = Math.min(xAkhir, x0 + vx * (G.t - m) / 1000), y = Math.max(0, f(x)), sisa = (xT - x) / vx * 1000;
    h.x = x; h.y = y; G.jejak.pts.push([x, y]);
    pose('lompat_tebas', sisa <= 120 ? 5 : sisa <= 420 ? 4 : (x - x0) / (xAkhir - x0) < 0.12 ? 2 : 3);
    if (benar && !G.jejak.kena && x >= xAkhir - 0.5) { G.jejak.kena = true; tebasanJatuh(); }
    if (henti && henti(x, y)) { berhenti = true; break; }
    if (x >= xAkhir - 1e-6) break;
    await tunggu(16);
  }
  if (!berhenti) { h.y = 0; debu(h.x); pose('lompat_tebas', 6); }
  return berhenti;
}
/* Tebasan jatuh: musuh terpental dua satuan. */
async function tebasanJatuh() {
  const go = G.gob; if (G.tahap === 'archer') return;
  kenaMusuh(COMBAT.tebasanJatuh, { dorong: 0 });
  const xa = go.x, xb = Math.min(xa + 2, G.bentuk ? 8.4 : XMAKS - 0.5);   // shaman yang jatuh tetap utuh di layar sampai ULTIMATE
  await gerak(380, u => { go.x = lerp(xa, xb, keluar(u)); go.y = Math.sin(u * Math.PI) * 0.35; });
  go.y = 0; await tunggu(400); if (go.anim === 'g_kena') main(go, 'g_siaga');
}
const lajuLompat = s => (s.q - s.p) / (0.7 + 0.09 * (s.q - s.p));
/* Aksi satu persamaan pada soal lompatan melewati celah. */
async function aksiLompat(o, benar) {
  while (!jebakanSiap()) await tunggu(16);   // tunggu jebakan selesai dipasang
  const s = S(), h = G.hero, go = G.gob, A = akibat(o, s), [tx, ty] = s.titik, vx = lajuLompat(s), xL = go.x - 0.7;
  // gelombang melintas di celah tepat saat pendekar ada di sana
  const tLintas = LEPAS + (xL - tx) / LAJU_GELOMBANG * 1000, tCelah = PRA + (tx - s.p) / vx * 1000, awal = tLintas - tCelah;
  const w = { x: xL, tinggi: ty, v: LAJU_GELOMBANG };
  (async () => { await tunggu(Math.max(0, -awal)); main(go, 'g_telegraf'); go.t0 = G.t - (TELEGRAF_LEPAS - LEPAS); await tunggu(LEPAS); w.t0 = G.t; G.gelombang.push(w); G.goyang = G.t + 90; await tunggu(560); if (go.anim === 'g_telegraf') main(go, 'g_siaga'); })();
  await tunggu(Math.max(0, awal));
  if (A.jenis === 'diam') {   // lintasannya tidak berangkat dari kaki: hanya garisnya yang tergambar, lalu gelombang tiba
    G.jejak = { f: x => nilai(o, x), benar: false, pts: [], bayang: [s.p, XMAKS - 0.4] };
    pose('lompat_tebas', 1); while (w.t0 == null || w.x - h.x > 0.45) await tunggu(16);
    w.pecah = G.t; return jatuhSalah(COMBAT[petaMusuh()].gelombang);
  }
  let sebab = null;
  await terbang(o, Math.min(A.r, XMAKS - 0.4), vx, { benar, henti: (x, y) => {
    if (benar) return false;
    if (A.jenis === 'jebakan' && (kenaJebakan(s, x, y) || x >= tx)) return (sebab = 'jebakan');   // selisih tipis tetap tersangkut di celah
    if (A.jenis === 'gelombang' && w.t0 != null && w.x - x < 0.4) return (sebab = 'gelombang');
    return false;
  } });
  if (benar) { await tunggu(620); h.paksa = null; main(h, 'diam'); G.jejak = null; return; }
  if (sebab === 'jebakan') { G.jebakanT = G.t; efekJebakan(h.x + 0.1, h.y + TUBUH.tinggi); G.goyang = G.t + 120; const ya = h.y; w.pecah = G.t; pose('terhempas', 0); await gerak(260, u => { h.y = lerp(ya, 0.2, u * u); }); }
  else if (sebab !== 'gelombang') { await tunggu(260); h.hadap = h.x > go.x ? -1 : 1; go.hadap = h.x > go.x ? -1 : 1; main(go, G.musuh === 'shaman' ? 'g_telegraf' : 'g_bacok'); await tunggu(G.musuh === 'shaman' ? 750 : 320); }
  w.pecah = w.pecah || G.t;
  await jatuhSalah(COMBAT[petaMusuh()].gelombang);
  go.hadap = 1; main(go, 'g_charge');
}
const petaMusuh = () => G.musuh === 'shaman' ? 'shaman' : 'petarung';
/* Kena, lalu terhempas ke titik awal soal yang sama. */
async function jatuhSalah(n) {
  G.jejakBaru = G.jejak; kenaPendekar(n); await hempas(S().p); main(G.gob, G.musuh === 'archer' ? 'g_siaga' : 'g_charge'); await tunggu(250);
}

/* ---------- Hitung cepat ---------- */
/* Satu soal dengan waktu. Nenek tidak berbicara di sini. */
async function tanyaHitung(q, { judul, ket = '', atas = '', detik }) {
  G.mode = 'qte'; G.tenang = true; letakHitung();
  panel(judul, `${atas}<div class="soal">${q.teks}</div><div class="waktu"><i id="waktu"></i></div>
    <div class="jawab">${q.opts.map((v, j) => `<button type="button" data-j="${j}"${Q.get('uji') && v === q.ans ? ' data-benar="1"' : ''}>${typeof v === 'number' ? neg(v) : v}</button>`).join('')}</div><p class="umpan" id="umpan">${ket}</p>`);
  const mulai = G.nyata, batas = detik * TINGKAT.waktu * 1000;
  const j = await new Promise(res => {
    let sudah = false; G.jawabQte = k => { if (!sudah) { sudah = true; res(k); } };
    isi.querySelector('.jawab').onclick = e => { const b = e.target.closest('button'); if (b) G.jawabQte(+b.dataset.j); };
    (async () => { while (!sudah) { const u = 1 - (G.nyata - mulai) / batas, w = $('waktu'); if (w) w.style.width = Math.max(0, u) * 100 + '%'; if (u <= 0) return G.jawabQte(-1); await tungguNyata(30); } })();
  });
  G.jawabQte = null; G.tenang = false;
  const benar = j >= 0 && q.opts[j] === q.ans;
  isi.querySelectorAll('.jawab button').forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.ans) b.classList.add('ok'); else if (k === j) b.classList.add('no'); });
  const U = $('umpan'); U.className = 'umpan ' + (benar ? 'benar' : 'salah'); if (!benar) U.textContent = rapat((j < 0 ? 'Waktu habis. ' : '') + q.why);
  return { benar, habis: j < 0 };
}
const pips = (n, hasil) => `<div class="pips">${Array.from({ length: n }, (_, j) => `<span class="${hasil[j] == null ? '' : hasil[j] ? 'ok' : 'no'}"></span>`).join('')}</div>`;
/* Tiga tebasan; mengembalikan soal keempat (operasi yang tersisa) untuk menghindar. */
async function tebas() {
  const soal = buatSoalQte(), hasil = [], go = G.gob, h = G.hero, N = COMBAT.tebas.length;
  for (let i = 0; i < N; i++) {
    const { benar } = await tanyaHitung(soal[i], { judul: `Tebas! Soal ${i + 1}/${N}`, atas: pips(N, hasil), detik: COMBAT.waktu.tebas });
    hasil.push(benar); ubahKombo(benar ? COMBAT.kombo.hitungBenar : COMBAT.kombo.hitungSalah);
    if (benar) $('umpan').textContent = `Kena!`;
    const xDekat = go.x - G.sisi * (G.musuh === 'shaman' ? 1.5 : 1.15);
    if (G.tahap === 'murka') G.sisa = N - 1 - i;
    if ((xDekat - h.x) * G.sisi > 0.3) await dashTebas(xDekat); else { h.paksa = null; main(h, SERANGAN_PENDEKAR[i % 4]); await tunggu(benar ? TEBAS_KENA : 250); }
    if (benar) kenaMusuh(COMBAT.tebas[i]); else main(go, G.musuh === 'shaman' ? 'g_siaga' : 'g_hindar');
    await tunggu(benar ? 850 : 1600);
    main(h, 'diam'); go.dorong = 0; G.sisa = 0; if (musuhHabis()) return null; main(go, 'g_siaga');
  }
  return soal[N];
}
/* Balasan musuh dari jarak dekat. Benar: dash mundur. Salah: kena dan terhempas. Keduanya berhenti di p soal berikutnya. */
async function balasan(q, p2) {
  const go = G.gob, C = COMBAT[petaMusuh()], anim = G.musuh === 'shaman' ? 'g_telegraf' : 'g_bacok', kena = G.musuh === 'shaman' ? 750 : 320;
  if (G.tahap === 'petarung' && G.giliran === 0) {   // giliran pertama: hanya terdorong, tanpa soal dan tanpa damage
    panel('Goblin menghantam tanah!', '<p class="umpan" id="umpan">Shockwave mendorongmu mundur.</p>');
    G.mode = 'cerita'; main(go, anim); await tunggu(kena); return kejut(go.x - 0.7, p2);
  }
  const { benar } = await tanyaHitung(q, { judul: 'Hindari!', ket: 'Benar = dash mundur.', detik: COMBAT.waktu.hindar });
  ubahKombo(benar ? COMBAT.kombo.hitungBenar : COMBAT.kombo.hitungSalah);
  if (benar) $('umpan').textContent = 'Lolos!';
  main(go, anim); await tunggu(kena - (benar ? 90 : 0));
  if (benar) await dashMundur(p2); else { G.goyang = G.t + 150; kenaPendekar(C.balasan); await hempas(p2); await tunggu(700); }
  if (G.hpP <= 0) { await tunggu(700); throw KALAH; }
  await tunggu(250);
}
/* Satu giliran penuh; mengembalikan true bila musuh habis (atau fase selesai menurut cek()). */
async function giliranLompat(s, cek = musuhHabis) {
  main(G.gob, 'g_charge');
  await selesaikan(s, aksiLompat);
  ucap(`Tepat! Mendarat di kaki ${G.musuh === 'shaman' ? 'shaman' : 'goblin'}.`, 'bangga', 'benar'); await tunggu(500);
  const q = cek() ? null : await tebas();
  if (!q || cek()) return true;
  const g2 = G.giliran + 1, s2 = soalBaru(G.tahap, g2, G.hero.x);
  await balasan(q, s2.p); G.giliran = g2; G.jejak = G.jejakLama = null; G.soal = s2; G.mode = 'cerita';
  await musuhKe(s2.gx); main(G.gob, 'g_siaga');
  return false;
}
async function lawanPetarung({ geser = false, ulang = false } = {}) {
  const C = COMBAT.petarung, nyawa = ulang && G.hpG <= C.titikSimpan ? C.titikSimpan : C.nyawa;
  Object.assign(G, { musuh: 'goblin', tahap: 'petarung', giliran: 0, hpMaks: C.nyawa, hpG: nyawa, hpP: COMBAT.pendekar.nyawa, tempat: 'hutan' });
  siapkanLawan(); G.soal = soalBaru('petarung', 0);
  panel('Hutan Perbatasan', '<p class="umpan" id="umpan">Pendekar membangunkan Origin Stone. Titik (0, 0) ada di sana.</p>');
  await bukaArena(G.soal.p, { geser }); await musuhMasuk();
  if (ulang || !await percakapan('petarung', 'sebelum')) await dialog('Goblin Petarung', 'Ini aku, lewat Origin Stone. Kakimu dan kaki goblin adalah kedua akarnya, sekarang cari *nilai a*.', { potret: 'menjelaskan', tombol: 'Hadapi!' });
  while (!await giliranLompat(G.soal));
  if (CERITA && Percakapan.boleh('petarung', 'sesudah')) { await tunggu(850); G.gob.paksa = { kunci: 'g_tumbang', f: 8 }; }   // goblin tetap terbaring supaya bisa bicara, tidak langsung lenyap
  await tunggu(600); G.mode = 'cerita'; G.soal = null; await percakapan('petarung', 'sesudah'); G.gob.paksa = null; await tunggu(300);
}
function siapkanLawan() {   // awal tiap pertarungan
  Object.assign(G, { kombo: 0, salah: [], pilih: -1, soal: null, jejak: null, jejakLama: null, gelombang: [], panah: [], efek: [], angka: [], ult: null, impact: null, bola: null, tebakan: null, tebakanLama: null, aura: null, riak: null, tele: null, rapal: null, kilat: null, jebakanT: null, penutup: false, komboAktif: true, labelAkar: false, angkaBesar: false, bantu: { ekstra: Math.min(3, G.tumbang * COMBAT.nenek.tumbangNaik), salah: 0, benar: 0 } });
  Object.assign(G, { sisi: 1, lambat: 1, bt: null, bentuk: null, golok: null, yUdara: null, sisa: 0, retak: 0, tungguNyata: [] }); G.gob.y = 0; G.gob.hadap = 1;
  if (G.turun) { G.turun = 0; ukur(); }
  latar = null; G.animJalan = 'jalan'; G.animDiam = 'diam'; siagaHero(); G.gob.paksa = null; G.gob.alpha = 1; G.gob.dorong = 0;
  if (typeof pasangGear === 'function') pasangGear(true);
  hud();
}
