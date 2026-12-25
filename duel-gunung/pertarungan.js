/* Alur Level 3: Mountain Hawk (membaca puncak dan tanda a), Griffin (menghitung a), Mountain Wyvern (a berubah bersama medan).
   Pendekar hanya berpindah karena menyerang, terdorong, atau dibawa medan. Soal berikutnya selalu dimulai dari tempat ia berdiri. */
'use strict';
const H = G.hero, R = G.musuh, SR = COMBAT.serangan;
const gear = GearParabola.buat({ senjata: 'katana', crystal: ['ungu', 'biru'] });
class Tumbang extends Error {}
const arahKe = (a, b) => b > a ? 1 : -1, pilih = L => L[Math.floor(Math.random() * L.length)], ttk = (x, y) => `(${T(x)}, ${T(y)})`;
const F = () => [Math.round(H.x), Math.round(H.y)], M = () => G.medan;

/* ---------- Nyawa ---------- */
function perbaruiHp() { const I = COMBAT.musuh[G.lawan]; BarNyawa.boss(G.bar && I.boss ? { nama: I.nama, wajah: G.lawan, nyawa: R.hp, maks: I.nyawa, batas: [Math.round(I.nyawa * I.batas)] } : null); }
function kenaMusuh(n, besar = false) { n = Math.min(n, R.hp - G.batas); R.putih = G.t + 90; goyang(160, 4); if (n > 0) { R.hp -= n; angkaTerbang(R.x, R.y + (R.bar ? R.bar.v + 0.35 : R.melayang ? 1.1 : 2.2), n, 'musuh', 'musuh', besar); perbaruiHp(); } }
/* s = arah dorongan (0 = tetap di tempat). Di puncak bukit yang sempit (babak pertama Wyvern) pendekar selalu bertahan di tempat. */
async function kenaHero(dasar, s = 0) {
  const n = Math.max(1, Math.round(dasar * G.tingkat.damageMusuh)); H.hp -= n; perbaruiHp(); H.putih = G.t + 120; goyang(240, 4); angkaTerbang(H.x, H.y + 2.1, n, 'pemain');
  if (H.hp <= 0) { pose(H, 'pkena', [0, 1, 2, 3, 4, 5, 6], 75); await tunggu(1000); throw new Tumbang(); }
  if (s && !G.opsiSerang) await hempas(terdorong(M(), G.lawan, F(), s, G.opsiSerang)); else { pose(H, 'pkena', [0, 1, 2, 3, 4, 5, 6], 75); await tunggu(520); siagaHero(); }
}

/* ---------- Gerak pendekar ---------- */
const siagaHero = () => gear.senjata === 'crossbow' ? pose(H, 'pxbow', 0) : pose(H, 'diam', [0, 1, 2, 3], 230, true);
async function hempas([x, y]) {   // terangkat, terlempar, mendarat, berlutut, bangkit
  const a = H.x, b = H.y; if (x === a && y === b) { pose(H, 'terhempas', [3, 4, 5], 150); debuDi(a, b); await tunggu(470); return siagaHero(); }
  H.arah = -arahKe(a, x); pose(H, 'terhempas', [0, 1], 110); const naik = 0.4;
  await gerak(380 + 90 * Math.abs(x - a) + 60 * (b - y), u => { H.x = lerp(a, x, u); H.y = lerp(b, y, u * u) + naik * Math.sin(Math.PI * u); }); H.x = x; H.y = y; debuDi(x, y); pose(H, 'terhempas', [2, 3, 4, 5], 110); await tunggu(460); siagaHero();
}
const debuDi = (x, y, o) => fx('debu', [8, 9, 10, 11], 90, x, y, o);
const LOMPATAN = [[0.13, 3], [0.25, 4], [0.36, 5], [0.45, 6], [0.62, 7], [2, 8]];
/* Pendekar meluncur di lengkung persamaan sampai x = ke; saatPuncak dipanggil ketika melewati titik puncaknya. */
async function luncur(o, ke, saatPuncak) {
  const f = puncakF(o), a = H.x, s = arahKe(a, ke), D = Math.abs(ke - a); H.arah = s; debuDi(a, H.y); H.jejak = true; let n = -1, lewat = false;
  await gerak(560 + D * 110, u => { H.x = lerp(a, ke, u); H.y = f(H.x); const i = LOMPATAN.findIndex(l => u < l[0]); if (i !== n) { n = i; pose(H, 'lompat', LOMPATAN[i][1]); } if (!lewat && (H.x - o[1]) * s >= -0.35) { lewat = true; if (saatPuncak) saatPuncak(s); } });
  H.jejak = false;
}
async function gantiSenjata(n) { const ms = gear.tukar(n, G.t); if (ms) { teksPanel('Weapon Swap', n === 'katana' ? 'Katana' : 'Magic Crossbow'); await tunggu(ms); } siagaHero(); }

/* ---------- Gerak musuh ---------- */
const pm = (n, d = 120, ulang = false) => { const P = POSE[G.lawan].pose; pose(R, G.lawan, [].concat(n).map(k => P[k][0]), d, ulang); };
const KEPAK = { hawk: ['terbang-naik', 'terbang-datar', 'terbang-turun', 'terbang-datar'], griffin: ['terbang-naik', 'terbang-datar', 'terbang-turun', 'terbang-datar'], wyvern: ['terbang-naik-tenang', 'terbang-setengah', 'terbang-turun', 'terbang-setengah'] };
const kepak = (rendah = false) => { R.melayang = true; if (rendah && G.lawan === 'hawk') pm(['melayang-rendah', 'terbang-turun'], 200, true); else pm(KEPAK[G.lawan], G.lawan === 'wyvern' ? 250 : 150, true); };
const hadap = () => { R.arah = arahKe(R.x, H.x); };
async function terbangKe(x, y, rendah = false) {
  const a = R.x, b = R.y, d = Math.hypot(x - a, y - b); kepak(rendah); if (Math.abs(x - a) > 0.1) R.arah = arahKe(a, x);
  await gerak(320 + d * 110, u => { R.x = lerp(a, x, u); R.y = lerp(b, y, u) + (rendah || G.lawan === 'hawk' && M().benda.length ? 0 : 0.25 * Math.sin(Math.PI * u)); }, halus); hadap();
}
/* Kena di udara: terpental lalu melayang lagi, atau jatuh bila nyawanya habis. */
async function terpental(s, d = 1.1) { const x = R.x, y = R.y; R.melayang = false; pm('kena-udara'); await gerak(460, u => { R.x = x + s * d * u; R.y = y + 0.35 * Math.sin(Math.PI * u); }, keluar); if (R.hp > G.batas) kepak(terlindung(M(), Math.round(R.x), Math.round(R.y))); }

/* ---------- Panel soal ---------- */
const AKHIR_LANGKAH = { katana: 'pijakanmu', crossbow: 'crystal' };
const langkahA = ([a, p, q], [x, y]) => `Masukkan ${ttk(x, y)}: ${T(y)} = a(${T(x)} ${p < 0 ? '+' : '−'} ${Math.abs(p)})² + ${q}, jadi ${T(y - q)} = ${(x - p) ** 2}a.`;
function alasan(o, benar, [x, y], nama) {
  const [a, p, q] = o, [, P, K] = benar, v = puncakF(o)(x);
  if (p === -P && P && q === K) return `Tanda dalam kurung terbalik: ${kurung(p)}² berpuncak di x = ${T(p)}, bukan x = ${T(P)}.`;
  if (a > 0 && benar[0] < 0) return 'Nilai a positif membuat lengkung terbuka ke atas, jadi titiknya menjadi titik terendah.';
  if (a < 0 && benar[0] > 0) return 'Nilai a negatif membuat lengkung terbuka ke bawah. Tukikan berbentuk lembah, jadi nilai a positif.';
  if (p !== P || q !== K) return `Puncak persamaan itu ${ttk(p, q)}, bukan ${ttk(P, K)}.`;
  return `Puncaknya tepat, tetapi saat x = ${T(x)} hasilnya y = ${angka(v)}, bukan ${T(y)}. Lengkung harus melewati ${nama}.`;
}
/* Hawk: setelah beberapa soal membaca puncak dan tanda, besar a ikut diuji. Babak kedua langsung menghitung. */
const harusHitung = () => G.terbaca >= COMBAT.soalBaca, ketHawk = titik => harusHitung() ? `Pilih *persamaan* yang berpuncak di sasaran dan melewati ${titik}.` : 'Pilih *persamaan yang berpuncak di sasaran*.';
/* Hawk memilih persamaan; Griffin dan Wyvern mengisi a. ingat = { mati: Set, salah: n, urut } bertahan selama soalnya sama. → persamaan yang dipilih */
async function tanya(soal, titikAwal, ingat, { judul, ket, titik, tombol, isian = G.lawan !== 'hawk', hitung = harusHitung(), bolehUltimate = false }) {
  ingat.salah ??= 0; let ult = false; const pertama = !ingat.salah, ultimate = bolehUltimate && komboPenuh() ? () => { ult = true; } : null; const umpan = ingat.umpan || '', kelas = umpan ? 'salah' : ''; let o; if (ingat.salah >= COMBAT.bantuanLangkah) batuAsal.hitung(soal[1], G.t);
  if (isian && ingat.salah < COMBAT.bantuanIsian) o = [await isiA({ judul, ket, titik, soal, tombol, ultimate, umpan, kelas, benar: soal[0] }), soal[1], soal[2]];
  else {
    if (!ingat.daftar || ingat.isian !== isian) { ingat.isian = isian; ingat.mati = new Set(); ingat.daftar = acak(isian ? pilihanA(soal, titikAwal).map(a => ({ soal: [a, soal[1], soal[2]] })) : pilihanPuncak(soal, titikAwal, hitung)); }
    const D = ingat.daftar, i = await pilihan({ judul, ket: isian || hitung && ingat.salah >= COMBAT.bantuanIsian ? langkahA(soal, titikAwal) : ket, titik, daftar: D.map((d, k) => ({ html: rumus(d.soal), benar: samaS(d.soal, soal), mati: ingat.mati.has(k) })), tombol, ultimate, umpan, kelas });
    o = D[i].soal; if (!samaS(o, soal)) ingat.mati.add(i);
  }
  batuAsal.hitung(null); const tepat = samaS(o, soal); DATA[tepat ? 'pilihBenar' : 'pilihSalah']++; if (!tepat) ingat.salah++; else if (!isian) G.terbaca++;
  if (pertama) catatRekap(isian || hitung ? 'a' : 'puncak', tepat); if (!ult) komboPersamaan(tepat); else if (!tepat) { aturKombo(KB.ultimateGagal); banner(`ULTIMATE gagal: kombo ${KB.ultimateGagal}`, 1800); } return { o, tepat, ult };
}
async function lukis(o, a, b, warna, ms = 600) { const k = { fn: puncakF(o), dari: a, ke: b, warna, u: 0 }; G.kurva.push(k); await gerak(ms, u => { k.u = u; }, halus); return k; }
const bersih = () => { G.kurva = []; G.titik = []; G.sasaran = null; };
const KUNING = '#ffe14a', BIRU = '#7fd0ff', MERAH = '#ff786e', HIJAU = '#78e678';

/* =====================================================================  GILIRAN SERANG  ===================================================================== */
let puncakLalu = '';
function pilihGiliran(L) {   // kombo penuh: utamakan sasaran yang bisa diserang dengan katana, supaya ULTIMATE bisa dipakai
  if (komboPenuh() && L.some(l => l.katana)) L = L.filter(l => l.katana);
  const baru = L.filter(l => l.p + ',' + l.q !== puncakLalu); if (baru.length) L = baru;
  const bebas = L.filter(l => l.katana && l.crossbow); if (bebas.length && Math.random() < COMBAT.bebasSenjata) L = bebas;
  const lompat = L.filter(l => l.katana), tembakSaja = L.filter(l => !l.katana), h = pilih(lompat.length && (!tembakSaja.length || !DATA.katana || Math.random() < 0.65) ? lompat : tembakSaja); puncakLalu = h.p + ',' + h.q; return h;
}
function pilihSenjata(V) {
  const TOLAK = { rendah: 'Musuh lebih rendah daripada pijakanmu', mendarat: 'Tidak ada pijakan di seberang', jarak: 'Jarak ke sasaran tidak pas', batu: 'Lintasan bolanya tertutup batu' }, alasanK = TOLAK[V.tolakK], alasanX = TOLAK[V.tolakX];
  return new Promise(res => {
    isi.innerHTML = `<p class="judulS">Pilih senjata</p><p class="titik">Pijakan <b>${ttk(...F())}</b>, sasaran <b>${ttk(V.p, V.q)}</b></p><div class="senjata"><button type="button" data-s="katana" ${V.katana ? '' : 'disabled'}>Katana<small>${V.katana ? komboPenuh() ? 'ULTIMATE siap dipakai' : 'Lompat dari pijakan lewat puncak' : alasanK}</small></button><button type="button" data-s="crossbow" ${V.crossbow ? '' : 'disabled'}>Crossbow<small>${V.crossbow ? 'Bola dari crystal lewat puncak' : alasanX}</small></button></div><p class="umpan" id="umpan">Sasarannya sama. Yang berbeda hanya titik awal lengkungnya.</p>`;
    const ok = s => { if (!V[s]) return; G.tekan = null; isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); DATA[s]++; res(s); };
    isi.querySelector('.senjata').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) ok(b.dataset.s); }; G.tekan = k => { if (k === '1') ok('katana'); if (k === '2') ok('crossbow'); };
  });
}
/* Tiap beberapa giliran, puncaknya tidak diberikan: siswa membacanya dari sumbu, lalu memilih bentuk y = a(x − p)² + q. Hanya bila sumbu y terlihat dan angkanya tidak tertutup musuh. */
const harusBaca = V => G.lawan !== 'hawk' && G.siklus - G.bacaLalu >= COMBAT.bacaSendiri && V.p !== 0 && G.kamT < -0.4 && G.kamT > -10.4;
async function bacaPuncak(V) {
  const D = acak(pilihanBaca([1, V.p, V.q])), mati = new Set(); G.sasaran.tutup = true; G.bacaLalu = G.siklus; let umpan = '';
  for (;;) {
    const i = await pilihan({ judul: 'Baca puncaknya', ket: 'Kali ini puncaknya tidak diberikan. Baca *letak sasaran* dari sumbu x dan y, lalu pilih bentuknya. Nilai a dihitung sesudah ini.', daftar: D.map((o, k) => ({ html: rumusA(o), benar: o[1] === V.p && o[2] === V.q, mati: mati.has(k) })), tombol: 'Kunci sasaran', umpan, kelas: umpan ? 'salah' : '' }), [, p, q] = D[i], betul = p === V.p && q === V.q; if (!mati.size) catatRekap('puncak', betul); komboHitungan(betul);
    if (betul) break; DATA.pilihSalah++; mati.add(i); G.titik = [{ x: p, y: q, warna: MERAH }]; umpan = `${rumusA(D[i])} berpuncak di ${ttk(p, q)}. ` + (p !== V.p ? 'Perhatikan lagi letak sasaran di sumbu x.' : 'Perhatikan lagi tinggi sasaran di sumbu y.');
  }
  DATA.pilihBenar++; G.titik = []; G.sasaran.tutup = false; teksPanel('Baca puncaknya', `✓ Sasaran terkunci di ${ttk(V.p, V.q)}.`, 'benar'); await tunggu(700);
}
/* saring = fungsi penyaring giliran, diam = musuh sudah berada di sasaran */
async function serang({ saring, diam = false } = {}) {
  for (;;) {
    let L = giliranSerang(M(), G.lawan, F(), G.opsiSerang); if (saring && L.some(saring)) L = L.filter(saring);
    const V = pilihGiliran(L); bersih(); teksPanel('Giliranmu', 'Musuh membuka celah.'); if (!diam) await terbangKe(V.p, V.q, V.lindung); H.arah = arahKe(H.x, V.p); G.sasaran = { titik: [V.p, V.q] }; if (harusBaca(V)) await bacaPuncak(V);
    const s = await pilihSenjata(V); await gantiSenjata(s); const hasil = s === 'katana' ? await serangKatana(V) : await serangCrossbow(V);
    bersih(); G.kristal = []; if (hasil === 'kena') return; hadap(); await tunggu(200);
  }
}
/* Jalur terbang musuh dari a ke b yang tidak menembus batu: lengkung kuadratik lewat satu titik kendali, dipilih yang paling pendek. */
function jalurBebas(a, b) {
  const L = [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; for (let dx = -4; dx <= 4; dx += 2) for (const y of [0.8, 2, 3.5, 5, 6.5]) L.push([(a[0] + b[0]) / 2 + dx, y]);
  const titik = (c, u) => [0, 1].map(i => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * c[i] + u * u * b[i]), jauh = c => Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(b[0] - c[0], b[1] - c[1]);
  const tabrak = c => { let n = 0; for (let i = 1; i < 20; i++) { const [x, y] = titik(c, i / 20); if (y < 0.3 || M().benda.some(o => didalam(kotakMedan(o), x, y, 0.25))) n++; } return n; };
  const c = L.map(k => [tabrak(k) * 100 + jauh(k), k]).sort((p, q) => p[0] - q[0])[0][1]; return u => titik(c, u);
}
async function terbangLewat(jalur, ms, e) { let x = R.x; await gerak(ms, u => { [R.x, R.y] = jalur(u); if (Math.abs(R.x - x) > 0.02) { R.arah = arahKe(x, R.x); x = R.x; } }, e); }
/* Persamaan keliru membuka celah: musuh sungguh-sungguh datang dan menyentuh pendekar, baru nyawanya berkurang. */
async function balasan(pesan) {
  setUmpan(pesan, 'salah'); await tunggu(900); const s = arahKe(R.x, H.x), siap = () => { H.arah = -s; pose(H, gear.senjata === 'crossbow' ? 'pxbow' : 'terhempas', gear.senjata === 'crossbow' ? 0 : 4); }; siap();
  if (G.lawan === 'wyvern' && !R.melayang) {   // dari atas bukit: ekornya melempar batu
    hadap(); pm('ekor-siap'); await tunggu(320); pm('ekor-ayun'); const a = [R.x + s * 0.3, R.y + 1.5], b = [H.x - s * 0.2, H.y + 0.7]; G.batu = { x: a[0], y: a[1] };
    await gerak(620, u => { G.batu.x = lerp(a[0], b[0], u); G.batu.y = lerp(a[1], b[1], u) + 3.2 * u * (1 - u); }); pecahkanBatu(); await kenaHero(SR.balasan.damage); pm('berdiri'); return;
  }
  const lama = [R.x, R.y], lindung = terlindung(M(), Math.round(R.x), Math.round(R.y)), W = G.lawan, dekat = [H.x - s * { hawk: 0.6, griffin: 1, wyvern: 1.5 }[W], H.y + { hawk: 0.8, griffin: 1, wyvern: 1.1 }[W]], pergi = jalurBebas(lama, dekat);
  R.melayang = false; R.jejak = true; pm({ hawk: 'menukik', griffin: 'terkam-turun', wyvern: 'tukik' }[W]); await terbangLewat(pergi, 380 + 45 * Math.hypot(dekat[0] - lama[0], dekat[1] - lama[1]), u => u ** 1.4);
  R.jejak = false; R.arah = s; if (W !== 'griffin') pm('tukik-rendah'); fx('efc', [0, 1, 2, 3], 70, H.x, H.y + 0.8, { arah: s, skala: 1.3 });
  const pulang = tunggu(180).then(() => { kepak(lindung); return terbangLewat(u => pergi(1 - u), 620, halus); }); await kenaHero(SR.balasan.damage); await pulang; hadap();
}
/* Lengkung yang tidak mulai dari titik awal: tandai letaknya di sana, dan pendekar yang mencoba melompat langsung jatuh lagi. */
const teksNilai = y => { const [n, d] = pecahan(y) || [0, 99]; return d === 1 ? T(y) : d < 20 ? (y < 0 ? '−' : '') + n + '/' + d : fmt(y); };   // sama dengan pecahan di umpan balik
function tandaiMeleset(o, x) { const y = puncakF(o)(x); if (y > -0.6 && y < 6.6) G.titik.push({ x, y, warna: MERAH, teks: `(${T(x)}, ${teksNilai(y)})`, atas: y > (G.titik[0]?.y || 0) }); }
async function gagalLompat(s) { const x = H.x, y = H.y; H.arah = s; pose(H, 'lompat', [3, 4, 5], 90); await gerak(420, u => { H.x = x + s * 0.12 * Math.sin(Math.PI * u); H.y = y + 1.8 * u * (1 - u); }); H.x = x; H.y = y; debuDi(x, y); pose(H, 'terhempas', 4); }
function pecahkanBatu() { const q = G.batu; G.batu = null; for (let j = 0; j < 5; j++) G.pecah.push({ n: 'pecahan-' + (j + 1), x: q.x, y: q.y + 0.1, vx: (j - 2) * 0.9, vy: 2 + j % 3, putar: 0 }); goyang(220, 4); return q; }
async function serangKatana(V) {
  const { soal, ke } = V.katana, awal = F(), ingat = {}, C = SR.katana; G.titik = [{ x: awal[0], y: awal[1], warna: BIRU }];
  for (;;) {
    G.kurva = []; const { o, tepat, ult } = await tanya(soal, awal, ingat, { bolehUltimate: true, judul: 'Katana: lompatan', ket: G.lawan === 'hawk' ? ketHawk('pijakanmu') : 'Isi *nilai a* supaya lompatan mulai dari pijakanmu dan berpuncak di sasaran.', titik: `pijakan <b>${ttk(...awal)}</b>, puncak <b>${ttk(V.p, V.q)}</b>`, tombol: 'Lompat!' });
    teksPanel(tepat ? C.nama : 'Belum tepat', '');
    if (ult && tepat) { await ultimateKatana(o, awal, V); return 'kena'; }
    if (tepat) {
      await lukis(o, awal[0], ke[0], HIJAU); setUmpan('✓ Lengkungnya melewati pijakan dan berpuncak di sasaran.', 'benar'); G.sasaran = null; let balik;
      await luncur(o, ke[0], s => { banner(C.nama); fx('efx', [8, 9, 10, 11], 70, V.p, V.q + 0.3, { skala: 1.5 }); kenaMusuh(C.damage); balik = R.melayang ? terpental(s) : goyah(); });
      H.x = ke[0]; H.y = ke[1]; pose(H, 'terhempas', [2, 4, 5], 90); debuDi(...ke); await tunggu(300); siagaHero(); await balik; return 'kena';
    }
    const f = puncakF(o), lewat = Math.abs(f(awal[0]) - awal[1]) < 1e-9, s = arahKe(awal[0], o[1]), pesan = alasan(o, soal, awal, `pijakanmu ${ttk(...awal)}`);
    if (lewat && o[0] < 0) {   // lengkungnya sah dari pijakan ini, tetapi tidak menuju musuh: lompatan tetap terjadi, mendarat di medan pertama yang kena
      const t = pendaratan(M(), f, awal[0], s), x = Math.max(kiriArena(M()), Math.min(kananArena(M()), t.x)); await lukis(o, awal[0], x, MERAH); await luncur(o, x); await hempas(tempatAman([x, Math.max(0, f(x))])); setUmpan(pesan + ' Soal berikutnya dari tempatmu mendarat.', 'salah'); await tunggu(1600); hadap(); await balasan(pesan); return 'pindah';
    }
    const [a, b] = rentang(o), n = G.titik.length; await lukis(o, a, b, MERAH); tandaiMeleset(o, awal[0]); await gagalLompat(arahKe(H.x, V.p)); ingat.umpan = pesan; await balasan(pesan); G.titik.length = n; H.arah = arahKe(H.x, V.p);
  }
}
/* Bagian lengkung yang masih di layar, untuk menggambar persamaan yang keliru. */
function rentang(o) { const f = puncakF(o), ok = x => f(x) >= 0 && f(x) <= 6.5; let a = o[1], b = o[1]; if (!ok(o[1])) return [o[1] - 0.5, o[1] + 0.5]; while (a > kiriArena(M()) && ok(a - 0.1)) a -= 0.1; while (b < kananArena(M()) && ok(b + 0.1)) b += 0.1; return [a, b]; }
/* Bilangan bulat terdekat yang bisa dipijak dan punya soal berikutnya. */
function tempatAman([x, y]) {
  let h = null, j = 99; for (let X = kiriArena(M()); X <= kananArena(M()); X++) { const Y = pijakanDi(M(), X, y + 0.01); if (Y == null) continue; const d = Math.abs(X - x); if (d < j && giliranSerang(M(), G.lawan, [X, Y], G.opsiSerang).length) { j = d; h = [X, Y]; } }
  return h;
}
async function serangCrossbow(V) {
  const K = pilih(V.crossbow), { soal, r1, r2 } = K, ingat = {}, C = SR.crossbow, awal = [r1, 0]; G.kristal = [{ x: r1, y: 0, f: 0 }]; G.titik = [{ x: r1, warna: BIRU, teks: `crystal ${ttk(r1, 0)}` }]; kilau(r1, 0.4); H.arah = arahKe(H.x, r2);
  // panah penanda: cerminan crystal terhadap sumbu simetri
  const kand = [r2]; for (const v of [-r1, -r2, V.p, 2 * V.p, r2 + 1, r2 - 1, r2 + 2]) if (kand.length < 4 && !kand.includes(v) && v !== r1) kand.push(v); const D = acak(kand), mati = new Set(); let umpan = '', pertama = true;
  for (;;) {
    const i = await pilihan({ judul: 'Crossbow: penanda', ket: 'Bola mendarat di titik penanda. Jarak crystal dan penanda ke sumbu simetri harus sama.', titik: `crystal <b>${ttk(r1, 0)}</b>, puncak <b>${ttk(V.p, V.q)}</b>`, daftar: D.map((x, k) => ({ html: `<span class="rm">${ttk(x, 0)}</span>`, benar: x === r2, mati: mati.has(k) })), tombol: 'Tembak penanda', umpan, kelas: umpan ? 'salah' : '' });
    if (pertama) catatRekap('sumbu', D[i] === r2); komboHitungan(D[i] === r2); if (D[i] === r2) { DATA.pilihBenar++; break; } DATA.pilihSalah++; mati.add(i); pertama = false; umpan = `Puncak di x = ${T(V.p)}, crystal berjarak ${Math.abs(V.p - r1)} satuan. Penanda harus sejauh itu di sisi lain.`;
  }
  teksPanel('Crossbow: penanda', '✓ Crystal dan penanda sama jauh dari puncak.', 'benar'); await panahKe(r2); if (pertama) kenaMusuh(C.penanda);
  G.titik.push({ x: r2, warna: '#e8c040', teks: `penanda ${ttk(r2, 0)}` });
  for (;;) {
    G.kurva = []; const { o, tepat } = await tanya(soal, awal, ingat, { judul: 'Crossbow: lengkung bola', ket: G.lawan === 'hawk' ? ketHawk('crystal') : 'Isi *nilai a* supaya bola mulai dari crystal dan berpuncak di sasaran.', titik: `crystal <b>${ttk(r1, 0)}</b>, penanda <b>${ttk(r2, 0)}</b>, puncak <b>${ttk(V.p, V.q)}</b>`, tombol: 'Tembak!' });
    teksPanel(tepat ? C.nama : 'Belum tepat', ''); const f = puncakF(o), lewat = Math.abs(f(r1)) < 1e-9 && o[0] < 0;
    pose(H, 'pxbow', [1, 2, 0], 160); if (tepat || lewat) await lukis(o, r1, 2 * o[1] - r1, tepat ? HIJAU : MERAH); else await lukis(o, ...rentang(o), MERAH);
    if (tepat) {
      setUmpan('✓ Bola mulai dari crystal dan berpuncak di sasaran.', 'benar'); banner(C.nama); G.sasaran = null; const s = arahKe(r1, r2); let balik;
      await Promise.all(C.damage.map(async (n, i) => { await tunggu(i * 240); await bola(o, r1, V.p); kenaMusuh(n); fx('efx', [8, 9, 10, 11], 60, V.p, V.q, { skala: 1.1 }); if (i === C.damage.length - 1) balik = R.melayang ? terpental(s, 0.5) : goyah(); else if (R.melayang) pm('kena-udara'); })); await balik; return 'kena';
    }
    const pesan = alasan(o, soal, awal, `crystal ${ttk(r1, 0)}`); if (lewat) await bola(o, r1, Math.max(kiriArena(M()), Math.min(kananArena(M()), 2 * o[1] - r1))); else { tandaiMeleset(o, r1); fx('efx', [4, 5, 4], 90, r1, 0.4); }
    ingat.umpan = pesan; const n = G.titik.length; await balasan(pesan); G.titik.length = Math.min(n, 2); H.arah = arahKe(H.x, r2);
  }
}
async function panahKe(x) { const a = H.x + 0.8 * H.arah, y = H.y + 0.75; pose(H, 'pxbow', [1, 2, 0], 150); await tunggu(150); const p = G.panah = { x: a, y }; await gerak(360, u => { const v = Math.atan2(2 * y * u, x - a); p.x = lerp(a, x, u); p.y = y * (1 - u * u); p.putar = v; }); G.panah = null; kilau(x, 0.2); await tunggu(150); }
async function bola(o, a, b) { const k = { fn: puncakF(o), x: a, arah: arahKe(a, b) }; G.bola.push(k); await gerak(300 + 110 * Math.abs(b - a), u => { k.x = lerp(a, b, u); }); G.bola = G.bola.filter(q => q !== k); }

/* =====================================================================  MOUNTAIN HAWK  ===================================================================== */
async function featherVolley() {
  const C = SR.featherVolley; teksPanel(C.nama, 'Hawk melebarkan sayap…'); await gantiSenjata('katana'); const c = M().c, x = Math.max(c - 4, Math.min(c + 4, H.x + (H.x > c ? -4 : 4))); await terbangKe(x, 4.6); H.arah = arahKe(H.x, R.x); banner(C.nama);
  for (const op of C.operasi) {
    R.melayang = true; pm('bulu-siap'); const { benar } = await qte({ judul: C.nama, op, waktu: C.waktu, ket: 'Jawab untuk menangkis bulu.' }); pm('bulu-lempar'); const s = R.arah, a = [R.x + s * 0.9, R.y - 0.1], b = [H.x - s * 0.4, H.y + 0.8]; if (benar) pose(H, 'tebas2', [0, 1, 2, 3, 4, 5, 6, 7, 8], 90);
    await Promise.all([0, 1, 2].map(async i => { await tunggu(i * 130); await tembak('bulu', a, b, 420, s); if (benar) fx('efx', [8, 9], 60, b[0], b[1], { skala: 0.8 }); })); kepak();
    if (!benar) { await kenaHero(C.damage, s); await tunggu(500); H.arah = arahKe(H.x, R.x); } else { await tunggu(350); siagaHero(); }
  }
}
async function tembak(s, a, b, ms, arah) { const t0 = G.t, e = { t0, d: ms, gambar: u => tempel(s, Math.floor((G.t - t0) / 70) % 4, lerp(a[0], b[0], u), lerp(a[1], b[1], u), { arah, putar: Math.atan2(-(b[1] - a[1]), Math.abs(b[0] - a[0])) * arah * 1 }) }; G.fx.push(e); await tunggu(ms); }
/* Tukikan berbentuk lembah: Dive Strike (Hawk, memilih) dan Summit Dive (Wyvern, mengisi a). */
async function tukikan(C) {
  const L = soalTukik(M(), F()); if (!L.length) return false; const V = pilih(L), { soal, dari } = V, awal = F(), s = arahKe(dari[0], awal[0]); teksPanel(C.nama, `${COMBAT.musuh[G.lawan].nama} naik untuk menukik…`); await gantiSenjata('katana');
  await terbangKe(...dari); H.arah = -s; banner(C.nama); G.titik = [{ x: dari[0], y: dari[1], warna: MERAH, atas: dari[1] < 5 }, { x: soal[1], y: soal[2], warna: BIRU, atas: true }];
  const hawk = G.lawan === 'hawk', { o, tepat } = await tanya(soal, dari, {}, { judul: `${C.nama}: tangkis`, ket: hawk ? 'Tukikannya berbentuk lembah dengan titik terendah di badanmu' + (harusHitung() ? ', mulai dari titik merah' : '') + '. Pilih *persamaannya*.' : 'Tukikannya berbentuk lembah dengan titik terendah di badanmu. Isi *nilai a*.', titik: `mulai <b>${ttk(...dari)}</b>, titik terendah <b>${ttk(soal[1], soal[2])}</b>`, tombol: 'Tangkis!' });
  teksPanel(C.nama, tepat ? '✓ Kamu membaca tukikannya.' : alasan(o, soal, dari, `titik mulai ${ttk(...dari)}`), tepat ? 'benar' : 'salah'); await lukis(soal, dari[0], soal[1], tepat ? HIJAU : MERAH); if (!tepat) { setUmpan(alasan(o, soal, dari, `titik mulai ${ttk(...dari)}`) + ` Yang benar: ${rumus(soal)}`, 'salah'); await tunggu(2200); }
  const f = puncakF(soal), x0 = R.x, x1 = soal[1] - s * (hawk ? 0.9 : 1.6), d = Math.abs(dari[0] - soal[1]); R.melayang = false; R.jejak = true; R.arah = s; pm(hawk ? 'menukik' : 'tukik'); if (tepat) pose(H, 'tebas0', [0, 0, 1, 2, 3, 4, 5, 6, 7, 8], 90);
  await gerak(520, u => { R.x = lerp(x0, x1, u ** 1.25); R.y = f(R.x); if (Math.abs(R.x - soal[1]) < d * 0.55 && R.f[0] === POSE[G.lawan].pose[hawk ? 'menukik' : 'tukik'][0]) pm('tukik-rendah'); }); R.jejak = false; G.titik = []; G.kurva = [];
  if (tepat) { banner('Tangkis!'); fx('efx', [8, 9, 10, 11], 70, soal[1] - s * 0.6, soal[2], { skala: 1.4 }); kenaMusuh(C.balas); await terpental(-s, 1.6); siagaHero(); }
  else { const y = R.y, xx = R.x; const naik = gerak(500, u => { R.x = xx + s * 1.5 * u; R.y = y + 2.5 * u * u; }).then(() => kepak()); await kenaHero(C.damage, s); await naik; if (hawk) pm(KEPAK.hawk, 150, true); }
  return true;
}
/* =====================================================================  GRIFFIN  ===================================================================== */
const JARAK_CAKAR = 1.95;
/* Tempat Griffin berdiri: di atas tebing atau di tanah, telapaknya muat. */
function tempatGriffin() {
  const L = []; for (let x = kiriArena(M()) + 1; x <= kananArena(M()) - 1; x++) { const y = pijakanDi(M(), x); if (y == null || Math.abs(x - H.x) < 3) continue; const muat = y ? M().benda.some(b => b.n === 'tebing-L' && Math.abs(b.x - x) < 0.7) : M().benda.every(b => Math.abs(b.x - x) > LEBAR[jenis(b.n)] / 2 + 1); if (muat) L.push([x, y]); }
  return L;
}
async function mendarat(x, y) { await terbangKe(x, y + 1.15); const a = R.y; R.melayang = false; pm('berdiri'); R.y = y; hadap(); debuDi(x, y); goyang(120, 3); void a; }
function bisaCakar() { const [x, y] = F(); if (y) return null; for (const s of [arahKe(x, M().c), -arahKe(x, M().c)]) { const x0 = x + s * 5; if (x0 < kiriArena(M()) || x0 > kananArena(M())) continue; if (M().benda.every(b => { const k = kotakMedan(b); return Math.max(k.kiri, Math.min(x, x0) - 0.4) > Math.min(k.kanan, Math.max(x, x0) + 1); })) return s; } return null; }
/* Talon Rush dari udara: jalur mendatar setinggi pendekar yang tidak tertutup batu. → { s, x0 } atau null */
function cakarUdara() {
  const [x, y] = F(); for (const s of acak([-1, 1])) for (const d of [5, 4]) { const x0 = x + s * d; if (Math.abs(x0 - M().c) > 5) continue; if (M().benda.every(b => { const k = kotakMedan(b); return k.atas <= y || k.bawah >= y + 2.2 || Math.max(k.kiri, Math.min(x, x0) - 0.4) > Math.min(k.kanan, Math.max(x, x0) + 0.8); })) return { s, x0 }; } return null;
}
async function talonRush(s, x0 = null) {   // x0 = titik ancang-ancang di udara; null = berlari di tanah
  const C = SR.talonRush, x = H.x, y = H.y, U = x0 != null, siap = () => pm(U ? 'terkam-naik' : 'cakar-angkat'), diam = () => U ? kepak() : pm('berdiri'); teksPanel(C.nama, U ? 'Griffin mengambil ancang-ancang di udara…' : 'Griffin mendarat dan mengambil ancang-ancang…'); await gantiSenjata('katana'); if (U) await terbangKe(x0, y + 1.1); else await mendarat(x + s * 5, 0); H.arah = s; banner(C.nama); await tunggu(300); let benarSemua = true;
  R.melayang = false; pm(U ? KEPAK.griffin : ['lari-1', 'lari-2'], U ? 80 : 130, true); const xa = R.x, x1 = x + s * (U ? 1.35 : JARAK_CAKAR); let sampai = false;
  for (const [i, op] of C.operasi.entries()) {
    const { benar } = await qte({ judul: C.nama, op, waktu: C.waktu, ket: i ? 'Cakar kedua!' : 'Jawab sebelum cakarnya sampai.', tiap: i ? null : u => { const v = Math.min(1, u * 1.6); R.x = lerp(xa, x1, v); if (v === 1 && !sampai) { sampai = true; siap(); } } });
    if (!sampai) { const a = R.x; await gerak(Math.abs(a - x1) * 90 + 40, u => { R.x = lerp(a, x1, u); }); sampai = true; } siap(); await tunggu(160); if (benar) pose(H, 'tebas2', [2, 3, 4, 5, 6, 7, 8], 90); await tunggu(120); pm(U ? 'terkam-turun' : 'cakar-ayun'); fx('efx', [8, 9, 10], 60, x + s * 0.8, y + 0.8, { skala: 1.1 }); await tunggu(benar ? 330 : 90);
    if (!benar) { benarSemua = false; await kenaHero(C.damage, -s); H.arah = s; diam(); await tunggu(200); break; } siagaHero(); if (!i) siap();
  }
  if (benarSemua) { pose(H, 'tebas0', [1, 2, 3, 4, 5, 6, 7, 8], 70); await tunggu(150); banner('Balas!'); kenaMusuh(C.balas); if (U) { R.melayang = true; await terpental(s, 1.2); } else { pm('kena-darat'); const a = R.x; await gerak(420, u => { R.x = a + s * 0.8 * u; }, keluar); } siagaHero(); }
}
/* Wing Gust: arah lemparan ditentukan dulu, lalu Griffin meniup dari sisi seberangnya. Di darat bila ada tempat, kalau tidak dari udara. */
async function wingGust() {
  const C = SR.wingGust, lama = F(), P = []; for (const s of [-1, 1]) {
    const ke = terdorong(M(), G.lawan, lama, s); if (ke[0] === lama[0]) continue; const darat = tempatGriffin().filter(t => arahKe(t[0], lama[0]) === s), x = Math.max(M().c - 4.4, Math.min(M().c + 4.4, lama[0] - s * 3.2));
    if (darat.length) P.push({ s, ke, dari: pilih(darat) }); else if ((lama[0] - x) * s >= 2) P.push({ s, ke, udara: [x, lama[1] + 1.5] });
  }
  if (!P.length) return false; const { s, ke, dari, udara } = pilih(P); teksPanel(C.nama, 'Angin hanya mendorong, tanpa damage.'); if (dari) await mendarat(...dari); else await terbangKe(...udara); H.arah = -s; R.arah = s; banner(C.nama); G.titik = [{ x: lama[0], y: lama[1], warna: BIRU }]; await tunggu(500);
  if (dari) pm('angin-siap'); await tunggu(650); if (dari) pm('angin-hembus'); else pm(KEPAK.griffin, 70, true); goyang(500, 3); const y0 = R.y + (dari ? 0.9 : 0), tiup = [0, 1, 2].map(async i => { await tunggu(i * 170); await tembak('angin', [R.x + s * 1.2, y0], [lama[0] + s * 1.5, lama[1] + 0.8], 520, s); }); await tunggu(420);
  await hempas(ke); await Promise.all(tiup); if (dari) pm('berdiri'); else kepak(); const baru = F(); G.titik = [{ x: baru[0], y: baru[1], warna: BIRU }]; setUmpan(`Pijakanmu berubah dari ${ttk(...lama)} ke ${ttk(...baru)}, jadi nilai a ikut berubah.`); await tunggu(1500); G.titik = [];
  return true;
}
/* Summit Tremor: Griffin sudah dekat puncak, jadi kekuatan wyvern terasa. Medan berubah di antara dua siklus, tanpa damage. */
async function summitTremor() {
  const C = SR.summitTremor, lama = F(), nilai = B => { const ke = ikutMedan(M(), B, lama); if (!ke) return null; const N = { ...M(), benda: B }, L = giliranSerang(N, G.lawan, ke); return L.length < 2 ? null : { B, ke, n: (L.some(l => l.katana && l.crossbow) ? 4 : L.some(l => l.katana) && L.some(l => l.crossbow) ? 2 : 0) + (ke[1] !== lama[1] ? 3 : 0) + Math.random() * 2 }; };
  const calon = acak(susunanGetar(M())).slice(0, 14).map(nilai).filter(Boolean).sort((a, b) => b.n - a.n)[0]; if (!calon) return; const { B, ke } = calon, c = M().c, s = pilih([-1, 1]);
  teksPanel(C.nama, 'Raungan Mountain Wyvern terdengar dari puncak. Kekuatannya menggeser gunung!'); await terbangKe(Math.abs(H.x - c) < 2 ? c + 3 * arahKe(H.x, c + 0.01) : c, 4.8); banner(C.nama, 2200); G.titik = [{ x: lama[0], y: lama[1], warna: BIRU }];
  const W = POSE.wyvern.pose, sayap = KEPAK.wyvern.map(n => W[n][0]); G.fx.push({ t0: G.t, d: 2600, belakang: true, gambar: u => tempel('wyvern', sayap[Math.floor(G.t / 170) % 4], c + s * lerp(-7.5, 7.5, u), 5.5 + 0.3 * Math.sin(u * 5), { arah: s, warna: '#141b36', alpha: 0.6, skala: 0.6 }) });   // bayangan wyvern melintas
  goyang(1900, 3); await tunggu(700); const tua = M().benda.slice(), baru = B.find(b => b.tengah), dulu = tua.find(b => b.tengah), geser = tua.filter(b => !b.tengah || baru).map(b => ({ b, y0: b.y, y1: b.tengah ? baru.y : B[tua.indexOf(b)].y })).filter(k => k.y0 !== k.y1);
  for (const { b } of geser) { b.getar = true; if (!b.n.startsWith('platform')) for (const d of [-0.9, 0.9]) fx('naik', [0, 1, 2, 3, 2, 3], 170, b.x + d, 0); }
  const kerja = []; if (dulu && !baru) kerja.push(runtuhkan([dulu])); if (baru && !dulu) { const b = { ...baru, y: baru.y - 1.4, alpha: 0, getar: true }; G.medan = { ...M(), benda: [...M().benda, b] }; kerja.push(gerak(1000, u => { b.y = baru.y - 1.4 * (1 - u); b.alpha = u; }, halus).then(() => { b.y = baru.y; b.alpha = 1; b.getar = false; })); }
  kerja.push(gerak(1000, u => { for (const k of geser) k.b.y = lerp(k.y0, k.y1, u); H.y = lerp(lama[1], ke[1], u); }, halus)); await Promise.all(kerja); for (const k of geser) { k.b.y = k.y1; k.b.getar = false; } H.y = ke[1];
  G.titik = [{ x: ke[0], y: ke[1], warna: BIRU }]; teksPanel(C.nama, ke[1] === lama[1] ? `Medannya berubah, tetapi pijakanmu tetap ${ttk(...ke)}. Lihat lagi ke mana kamu bisa mendarat.` : `Pijakanmu pindah dari ${ttk(...lama)} ke ${ttk(...ke)}, jadi nilai a ikut berubah.`); await tunggu(1700); bersih();
}
async function skyPounce(mudah) {   // mudah: soal menghitung a yang pertama, pilih pecahan paling sederhana
  const C = SR.skyPounce, awal = F(); let L = []; for (const t of tempatGriffin()) L = L.concat(soalTerkam(M(), t, awal)); if (!L.length) return false;
  const rumit = v => { const [n, d] = pecahan(v.soal[0]); return n + d; }, baru = L.filter(v => v.soal[1] + ',' + v.soal[2] !== G.terkamLalu); if (mudah) { const k = Math.min(...L.map(rumit)); L = L.filter(v => rumit(v) === k); } else if (baru.length) L = baru;
  const { soal, dari } = pilih(L), s = arahKe(dari[0], awal[0]), f = puncakF(soal); puncakLalu = G.terkamLalu = soal[1] + ',' + soal[2];   // serangan berikutnya memakai puncak lain, supaya soalnya tidak kembar
  teksPanel(C.nama, 'Griffin bersiap menerkam…'); await gantiSenjata('katana'); await mendarat(...dari); H.arah = -s; pm('mengancam'); banner(C.nama); G.titik = [{ x: dari[0], y: dari[1], warna: MERAH }, { x: awal[0], y: awal[1], warna: BIRU }]; G.sasaran = { titik: [soal[1], soal[2]] };
  const { o, tepat } = await tanya(soal, awal, {}, { judul: `${C.nama}: tangkis`, ket: 'Griffin melompat lewat puncak itu dan mendarat di pijakanmu. Isi *nilai a*.', titik: `puncak <b>${ttk(soal[1], soal[2])}</b>, pijakanmu <b>${ttk(...awal)}</b>`, tombol: 'Tangkis!' });
  const pesan = tepat ? '✓ Kamu membaca lompatannya.' : alasan(o, soal, awal, `pijakanmu ${ttk(...awal)}`) + ` Yang benar: ${rumus(soal)}`; teksPanel(C.nama, pesan, tepat ? 'benar' : 'salah'); await lukis(soal, dari[0], awal[0], tepat ? HIJAU : MERAH); if (!tepat) await tunggu(2200); G.sasaran = null;
  // titik lintasan = telapak Griffin; badannya 0,85 di atasnya
  let x1 = awal[0]; while (Math.abs(x1 - awal[0]) < 1.05 && Math.hypot(x1 - awal[0], f(x1) - awal[1]) < 1.05) x1 -= s * 0.05;   // berhenti saat cakarnya sampai di pendekar, juga pada lengkung yang curam
  let naik = true; R.arah = s; pm('terkam-naik'); R.jejak = true; if (tepat) gerak(700, null).then(() => pose(H, 'tebas0', [0, 1, 2, 3, 4, 5, 6, 7, 8], 90));
  await gerak(1150, u => { R.x = lerp(dari[0], x1, u); R.y = f(R.x) + 0.85; if (naik && (R.x - soal[1]) * s > 0) { naik = false; pm('terkam-turun'); } }); R.jejak = false; G.titik = []; G.kurva = [];
  if (tepat) { banner('Tangkis!'); fx('efx', [8, 9, 10, 11], 70, awal[0] - s * 0.6, awal[1] + 1.2, { skala: 1.4 }); kenaMusuh(C.balas); R.melayang = true; await terpental(-s, 1.8); siagaHero(); } else { await kenaHero(C.damage, s); kepak(); }
  return true;
}
/* Cliff Retreat: Griffin mundur ke tebing berikutnya, pendekar mengejar, kamera mengikuti. */
async function cliffRetreat() {
  const tebing = M().benda[1], diTebing = ([x, y]) => Math.abs(x - tebing.x) < 1.5 && y === tebing.y; G.batas = 1; banner('Cliff Retreat', 1800); teksPanel('Cliff Retreat', 'Griffin mundur. Kejar ke tebing yang ditinggalkannya!'); await tunggu(700);
  while (!diTebing(F())) {
    const L = giliranSerang(M(), G.lawan, F()).filter(l => l.katana && diTebing(l.katana.ke)); if (L.length) { await serang({ saring: l => l.katana && diTebing(l.katana.ke) && !(l.crossbow = null) }); continue; }
    const s = arahKe(H.x, tebing.x); await terbangKe(Math.max(M().c - 4.6, Math.min(M().c + 4.6, H.x - 3 * s)), H.y + 1.6); R.arah = s; pm(KEPAK.griffin, 90, true); teksPanel('Cliff Retreat', 'Kepakan Griffin saat lepas landas mengangkatmu ke tebing.'); goyang(400, 3); tembak('angin', [H.x - s * 2, H.y + 1], [H.x + s * 1.5, H.y + 2.4], 600, s);
    const a = H.x, b = H.y; pose(H, 'terhempas', [0, 1], 150); await gerak(900, u => { H.x = lerp(a, tebing.x, u); H.y = lerp(b, tebing.y, u) + 2 * Math.sin(Math.PI * u); }); H.x = tebing.x; H.y = tebing.y; debuDi(H.x, H.y); siagaHero();
  }
  bersih(); G.medan = { ...M(), c: tengahTebing(M()) }; G.kamT = M().c - 5.4; H.arah = G.sisi; await terbangKe(M().c + 2 * G.sisi, 4.5); await tunggu(500);
}
/* =====================================================================  MOUNTAIN WYVERN  ===================================================================== */
const bukitWyvern = () => M().benda[1], bukitSisi = () => [M().benda[0], M().benda[2]];
async function goyah() { pm('kena-darat'); await tunggu(700); if (R.hp > G.batas) pm('berdiri'); }
async function boulderToss() {
  const C = SR.boulderToss, B = bukitWyvern(), L = soalBatu(M(), B.x, F()); if (!L.length) return false; const arah = Math.random() < COMBAT.boulderKena, kelompok = L.filter(v => (v.lintas === 'kena') === arah), V = pilih(kelompok.length ? kelompok : L), { soal, jatuh, t, lintas } = V, s = arahKe(B.x, H.x), f = puncakF(soal), kena = lintas === 'kena';
  teksPanel(C.nama, 'Ekor wyvern mengayunkan batu…'); await gantiSenjata('katana'); hadap(); H.arah = -s; pm('ekor-siap'); banner(C.nama); const x0 = B.x + s * 0.2; G.batu = { x: x0, y: f(x0) }; const [a, p] = soal; await lukis(soal, x0, p, KUNING); G.sasaran = { titik: [p, soal[2]] };
  // pengecoh: tepat di pendekar, lupa menarik akar, sisi lain puncak, lalu titik di sekitarnya
  const X = F()[0], b2 = (jatuh - p) ** 2, kand = [jatuh]; for (const v of [X, p + s * b2, 2 * p - jatuh, X + s, X - s, X + 2 * s]) if (kand.length < 4 && !kand.includes(v) && Math.abs(v - M().c) <= 5) kand.push(v); const D = acak(kand);
  const i = await pilihan({ judul: `${C.nama}: titik jatuh`, ket: `Di sisi ${s < 0 ? 'kiri' : 'kanan'}, *di x berapa* batu turun ke ketinggian pijakanmu? Batunya bisa tepat mengenaimu atau meleset.`, titik: `${rumus(soal)}, saat <b>y = ${t}</b>`, daftar: D.map(x => ({ html: `<span class="rm">${ttk(x, t)}</span>`, benar: x === jatuh })), tombol: 'Bersiap!' }), tepat = D[i] === jatuh; DATA[tepat ? 'pilihBenar' : 'pilihSalah']++; catatRekap('titik', tepat); komboPersamaan(tepat);
  const cara = `${t} − ${soal[2]} = ${T(t - soal[2])}, dibagi ${angka(a)} menjadi ${b2}. Jarak dari puncak √${b2} = ${Math.sqrt(b2)}, jadi x = ${T(jatuh)}${kena ? ', tepat di pijakanmu' : lintas === 'lewat' ? ', di belakangmu' : ', di depanmu'}.`; teksPanel(C.nama, (tepat ? '✓ ' : 'Belum tepat. ') + cara, tepat ? 'benar' : 'salah'); G.titik = [{ x: jatuh, y: t, warna: tepat ? HIJAU : MERAH }]; await lukis(soal, p, jatuh, KUNING); await tunggu(tepat ? 500 : 2200);
  pm('ekor-ayun'); const lempar = async (x, ms) => { const q = G.batu.x; await gerak(ms, u => { G.batu.x = lerp(q, x, u); G.batu.y = f(G.batu.x); }); }, pecah = pecahkanBatu;
  const rapikan = () => { G.sasaran = null; G.titik = []; G.kurva = []; };
  if (kena) {
    if (tepat) gerak(420, null).then(() => pose(H, 'tebas0', [0, 1, 2, 3, 4, 5, 6, 7, 8], 90)); await lempar(tepat ? jatuh - s * 0.7 : jatuh, 900); const q = pecah(); rapikan();
    if (tepat) { banner('Tangkis!'); await tembak('batu', [q.x, q.y], [B.x + s * 0.5, B.y + 1], 380, 1); kenaMusuh(C.balas); pm('kena-darat'); await tunggu(500); siagaHero(); } else { pm('berdiri'); await kenaHero(C.damage, s); }
  } else if (tepat) { await lempar(V.akhir, 1000); pecah(); rapikan(); banner('Meleset!'); pm('berdiri'); await tunggu(500); }
  else if (lintas === 'lewat') {   // salah membaca: pendekar melompat menangkis dan malah menabrak batu yang seharusnya lewat
    const y = H.y, naik = f(X) - 0.8 - y; pose(H, 'lompat', [3, 4, 5], 130); gerak(700, u => { H.y = y + naik * keluar(u); }); await lempar(X, 700); pecah(); rapikan(); pm('berdiri'); gerak(380, u => { H.y = y + naik * (1 - u * u); }); await kenaHero(C.damage, s); H.y = y;
  } else {   // jatuh di depan: pendekar tidak siap, pecahan batunya memantul ke badannya
    await lempar(V.akhir, 900); const q = pecah(), lama = 0.5; rapikan(); for (let j = 0; j < 3; j++) G.pecah.push({ n: 'pecahan-' + (j + 1), x: q.x, y: q.y + 0.2, vx: (H.x - q.x) / lama, vy: (H.y + 0.5 + j * 0.3 - q.y - 0.2) / lama + 5 * lama, putar: 0 });
    await tunggu(lama * 1000); G.pecah.splice(-3); pm('berdiri'); await kenaHero(C.damage, s);
  }
  pm('berdiri'); return true;
}
/* Rising Peak: bukit sisi dan bukit wyvern terangkat atau turun, jadi pijakan dan puncak sasaran bisa berubah. Dipilih yang nilai a-nya lain. */
async function risingPeak() {
  const B = bukitSisi(), W = bukitWyvern(), y0 = B[0].y, t0 = W.y, S = susunanBukit(M()), kini = S.find(k => k.y === y0 && k.t === t0), lain = S.filter(k => k !== kini), beda = lain.filter(k => !kini || k.a !== kini.a), { y: y1, t: t1 } = pilih(beda.length ? beda : lain), lama = F();
  teksPanel(SR.risingPeak.nama, 'Wyvern menghentak tanah dan bukit-bukitnya bergeser.'); hadap(); G.titik = [{ x: lama[0], y: lama[1], warna: BIRU }]; G.sasaran = { titik: [W.x, t0 + 1] }; banner(SR.risingPeak.nama);
  pm('tegak'); await tunggu(650); pm('hantam-tanah'); goyang(900, 4); G.titik = []; G.sasaran = null; const gerakan = [...(y0 !== y1 ? B : []), ...(t0 !== t1 ? [W] : [])]; for (const b of gerakan) { b.getar = true; fx('naik', [0, 1, 2, 3, 2, 3], 170, b.x, 0); }
  await gerak(1000, u => { for (const b of B) b.y = lerp(y0, y1, u); W.y = R.y = lerp(t0, t1, u); H.y = lerp(y0, y1, u); }, halus); for (const b of gerakan) b.getar = false; for (const b of B) b.y = y1; H.y = y1; W.y = R.y = t1; G.opsiSerang = { p: [W.x], q: [t1 + 1] }; pm('berdiri'); G.titik = [{ x: F()[0], y: y1, warna: BIRU }]; G.sasaran = { titik: [W.x, t1 + 1] };
  setUmpan([y0 !== y1 ? `Pijakanmu pindah dari ${ttk(...lama)} ke ${ttk(...F())}.` : '', t0 !== t1 ? `Puncak sasaran pindah dari ${ttk(W.x, t0 + 1)} ke ${ttk(W.x, t1 + 1)}.` : ''].filter(Boolean).join(' ') + ' Hitung *nilai a* lagi.'); await tunggu(1600); bersih();
}
/* Stone Barrier: bukit baru menutup lintasan crossbow, jadi hanya lompatan yang bisa lewat di atasnya. */
async function stoneBarrier() {
  const c = M().c, x = c + arahKe(c, H.x), b = { n: 'bukit-S', x, y: 0, bukit: true }, uji = { ...M(), benda: [...M().benda, { ...b, y: 3 }] }; if (!giliranSerang(uji, G.lawan, F()).some(l => l.katana)) return false; await gantiSenjata('katana');
  teksPanel(SR.stoneBarrier.nama, 'Wyvern menumbuhkan bukit penghalang di antara kalian.'); await terbangKe(c, 5); R.melayang = true; pm('terbang-meraung'); banner(SR.stoneBarrier.nama); goyang(900, 4); M().benda.push(b); b.getar = true; fx('naik', [0, 1, 2, 3, 2, 3], 170, x, 0); await gerak(1000, u => { b.y = 3 * u; }, halus); b.y = 3; b.getar = false; kepak(); return true;
}
async function runtuhkan(daftar) { goyang(800, 5); for (const b of daftar) { b.getar = true; fx('runtuh', [0, 1, 2, 3], 220, b.x, 0); for (let j = 0; j < 4; j++) G.pecah.push({ n: 'pecahan-' + (j + 1), x: b.x + (j - 1.5) * 0.4, y: Math.max(0.3, b.y - 0.3), vx: (j - 1.5) * 1.1, vy: 1.5 + j % 2, putar: 0 }); } const y = daftar.map(b => b.y); await gerak(700, u => { daftar.forEach((b, i) => { b.y = y[i] * (1 - u * u) - (b.n.startsWith('platform') ? u : 0); if (u > 0.6) b.alpha = 1 - (u - 0.6) / 0.4; }); }); G.medan = { ...M(), benda: M().benda.filter(b => !daftar.includes(b)) }; }
async function naikKeUdara() {   // pergantian babak: bukit runtuh, batu melayang mengangkat pendekar
  banner('Wyvern mengudara!', 1800); teksPanel('Mountain Wyvern', 'Bukitnya runtuh. Batu melayang mengangkatmu.'); const c = M().c, sisi = arahKe(c, H.x); R.y += 1.7; await terbangKe(c, 5); pm('terbang-meraung'); const jatuh = H.y, xh = H.x; gerak(520, u => { H.y = jatuh * (1 - u * u); }); await runtuhkan(M().benda.slice()); H.y = 0; debuDi(xh, 0); kepak();
  const baru = pasangMedan(MEDAN.wyvern2[0], G.geser, G.cermin); for (const b of baru.benda) b.y = 0; G.medan = baru; await gerak(900, u => { for (const b of baru.benda) b.y = u; H.y = u; }, halus); for (const b of baru.benda) b.y = 1; H.y = 1; void sisi; await tunggu(300);
}
/* Penutup: Crumble, staff tertancap di tanah, satu soal tanpa batas waktu. Salah = coba lagi tanpa damage. */
async function penutup() {
  const c = M().c, s = arahKe(H.x, c + 0.01), xs = c - 4 * s; G.batas = 0; bersih(); teksPanel('Crumble', 'Semua pijakan runtuh!'); await cutIn.putar(); banner('Crumble', 1800); await terbangKe(c, 4.6); pm('terbang-meraung'); const y = H.y, xh = H.x; gerak(560, u => { H.y = y * (1 - u * u); }); if (M().benda.length) await runtuhkan(M().benda.slice()); H.y = 0; debuDi(xh, 0); await terbangKe(c, 4);
  G.staff = { x: xs + 0.4 * s, y: 0, putar: 0.12 * s }; kilau(xs, 1.4, 1.4); teksPanel('Tongkat tua', 'Sebuah tongkat tertancap di antara batu. Pendekar melesat meraihnya.'); await tunggu(900); await gantiSenjata('katana');
  if (Math.abs(H.x - xs) > 0.05) { const a = H.x; H.arah = arahKe(a, xs); pose(H, 'jalan', [0, 1, 2, 3, 4, 5, 6, 7], 60, true); await gerak(250 + Math.abs(xs - a) * 130, u => { H.x = lerp(a, xs, u); }); } H.x = xs; H.arah = s;
  G.staff = null; pose(H, 'pstaff', 1); H.getar = true; await tunggu(550); H.getar = false; pose(H, 'pstaff', 2); kilau(xs + 0.5 * s, 1.6, 2); goyang(200, 3); banner('Staff of Vertex', 2200); await tunggu(700); pose(H, 'pstaff', 0);
  await dialog('Staff of Vertex', 'Tongkat itu menyala di dekat crystal wyvern. Ia membangun lengkung batu dari pijakanmu menuju puncak yang kamu tentukan.', 'Bangun lengkung');
  const soal = [-1 / 4, c, 4], awal = [xs, 0], ingat = {}; G.sasaran = { titik: [c, 4] }; G.titik = [{ x: xs, warna: BIRU }];
  for (;;) { G.kurva = []; const { o, tepat } = await tanya(soal, awal, ingat, { judul: 'Staff of Vertex', ket: 'Pilih *lengkung* dari pijakanmu yang berpuncak di wyvern. Tidak ada batas waktu.', titik: `pijakan <b>${ttk(xs, 0)}</b>, puncak <b>${ttk(c, 4)}</b>`, tombol: 'Bangun!', isian: false, hitung: true }); if (tepat) break; ingat.umpan = alasan(o, soal, awal, `pijakanmu ${ttk(xs, 0)}`); teksPanel('Batunya belum tersambung', ingat.umpan, 'salah'); await lukis(o, ...rentang(o), MERAH); await tunggu(1300); }
  teksPanel('Staff of Vertex', '✓ Lengkungnya tersambung sampai ke puncak!', 'benar'); const f = puncakF(soal); G.sasaran = null; G.titik = []; const batu = []; for (let i = 0; i <= 16; i++) { const x = xs + s * i * 0.25; batu.push({ t0: G.t + i * 60, d: 3400, belakang: true, gambar: u => { if (u < 0) return; const a = GUNUNG['pecahan-' + (i % 5 + 1)]; g.save(); g.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1; g.translate(Math.round(SX(x)), Math.round(SY(f(x)) + 6 + (u > 0.8 ? (u - 0.8) * 300 : 0))); g.scale(1.5, 1.2); g.drawImage(a, -a.naturalWidth / 2, -a.naturalHeight / 2); g.restore(); } }); } G.fx.push(...batu); pose(H, 'pstaff', 3); goyang(900, 2); await tunggu(1100);
  pose(H, 'pstaff', 0); H.jejak = true; await gerak(1000, u => { H.x = lerp(xs, c - s * 0.9, u); H.y = f(H.x) + 0.05 * Math.abs(Math.sin(u * 25)); }); H.jejak = false; H.y = f(H.x); pose(H, 'pstaff', 2); await tunggu(280); pose(H, 'pstaff', 4); banner('Apex Critical!', 2000); fx('efx', [8, 9, 10, 11], 90, c, 4.4, { skala: 2.4 }); goyang(600, 6); kenaMusuh(R.hp, true); R.melayang = false; pm('kena-udara'); await tunggu(350);
  pm('jatuh'); const ry = R.y; await gerak(700, u => { R.y = lerp(ry, 1.6, u * u); }); R.y = 0; pm('kalah'); goyang(400, 6); debuDi(c - 1, 0, { skala: 1.5 }); debuDi(c + 1, 0, { skala: 1.5 });
  const a = H.x, b = H.y, xk = c - 3 * s; pose(H, 'pstaff', 0); await gerak(560, u => { H.x = lerp(a, xk, u); H.y = b * (1 - u * u); }); H.x = xk; H.y = 0; pose(H, 'pstaff', 0); debuDi(xk, 0);
  const K = { x: c, y: 1.2, f: 1 }; G.kristal = [K]; teksPanel('Mountain Wyvern', 'Crystal terlepas dan retakan di tubuhnya padam. Ia tenang kembali.', 'benar'); await gerak(1100, u => { K.y = 1.2 + 1.6 * u; }, halus); G.kristal = []; const ms = gear.isi('putih', G.t, { x: K.x, y: K.y }); await tunggu(ms + 300);
  await dialog('Vertex Crystal didapat!', 'Crystal puncak: dari y = a(x − h)² + k, titik puncak (h, k) langsung terbaca.');
}

/* =====================================================================  JALANNYA PERTARUNGAN + TITIK SIMPAN  ===================================================================== */
const URUT = ['hawk', 'griffin', 'wyvern'], NAMA_BABAK = { hawk: ['awal pertarungan', 'babak kedua'], griffin: ['awal pertarungan', 'tebing kedua'], wyvern: ['awal pertarungan', 'wyvern mengudara', 'penutup'] };
function siapkan(lawan, babak, hp) {
  Object.assign(G, { tw: [], kilat: null, jam: null, tekan: null, tenang: false, fx: [], bola: [], bekas: [], titik: [], kurva: [], kristal: [], pecah: [], angka: [], panah: null, batu: null, staff: null, sasaran: null, cakarLalu: -9, bacaLalu: -1, judul: null, lawan, opsiSerang: undefined, siklus: 0, terbaca: babak === 1 ? 0 : COMBAT.soalBaca }); puncakLalu = '';
  const S = pilih(MEDAN[lawan === 'wyvern' && babak > 1 ? 'wyvern2' : lawan]), v = Q.get('variasi'); G.cermin = v != null ? +v % 2 === 1 : Math.random() < 0.5; G.geser = v != null ? [-1, 0, 1, -3][(+v >> 1) % 4] : pilih([-3, -1, 0, 1]); if (lawan === 'griffin') G.geser = G.cermin ? pilih([5, 6]) : pilih([-2, -1]);
  G.medan = pasangMedan(S, G.geser, G.cermin); G.awal = { c: G.medan.c }; G.sisi = G.cermin ? -1 : 1; let mulai = G.medan.mulai; if (lawan === 'griffin' && babak > 1) { G.medan.c = tengahTebing(M()); mulai = [G.medan.benda[1].x, G.medan.benda[1].y]; }
  const I = COMBAT.musuh[lawan]; if (gear.senjata !== 'katana') { gear.tukar('katana', G.t - 5000); }
  Object.assign(H, { x: mulai[0], y: mulai[1], hp, putih: 0, jejak: false, getar: false, putar: 0, arah: arahKe(mulai[0], G.medan.c + 0.01) }); Object.assign(R, { hp: babak === 1 ? I.nyawa : babak === 2 ? Math.round(I.nyawa * I.batas) : I.sisaPenutup, jejak: false, getar: false, putih: 0, hilang: false, melayang: true, x: G.medan.c + G.sisi, y: 4.4 });
  if (lawan === 'wyvern' && babak === 1) { R.x = bukitWyvern().x; R.y = bukitWyvern().y; R.melayang = false; G.opsiSerang = { p: [R.x], q: [5] }; pm('berdiri'); } else { if (lawan === 'griffin' && babak === 1) { R.x = G.medan.benda[1].x; } kepak(); }
  G.gridT = 1; batuAsal.menyala(); G.batas = 0; hadap(); G.kamT = G.medan.c - 5.4; siagaHero(); perbaruiHp(); $('namaMusuh').textContent = I.nama;
}
async function babak(batas, bertahan) { G.batas = batas; for (let i = 0; R.hp > batas; i++) { await bertahan(i); if (R.hp <= batas) break; await serang({ saring: G.saring, diam: G.lawan === 'wyvern' && !R.melayang }); G.siklus++; await tunggu(250); } }
const BABAK = {
  hawk: [
    batas => babak(batas, async i => { if (i % 2 || !await tukikan(SR.diveStrike)) await featherVolley(); }),
    async () => { banner('Rock Shelter', 1800); teksPanel('Rock Shelter', 'Hawk mulai berlindung di bawah batu melayang.'); await tunggu(900); G.saring = l => l.lindung; await babak(0, async i => { if (i % 2) await tukikan(SR.diveStrike) || await featherVolley(); }); },
  ],
  griffin: [
    batas => babak(batas, bertahanGriffin),
    async () => { if (H.x * G.sisi < G.medan.benda[1].x * G.sisi - 1.6 || M().c === G.awal.c) await cliffRetreat(); await babak(0, bertahanGriffin); },
  ],
  wyvern: [
    batas => babak(batas, async i => { if (i % 2) await risingPeak(); await boulderToss(); }),
    async batas => { if (!R.melayang) await naikKeUdara(); G.opsiSerang = undefined; await babak(batas, async i => { G.medan = { ...M(), benda: M().benda.filter(b => !b.bukit) }; if (i % 2 || !await stoneBarrier()) await tukikan(SR.summitDive); }); },
    penutup,
  ],
};
async function bertahanGriffin(i) {
  const k = G.siklus, getar = k > 0 && k % SR.summitTremor.siklus === 0; if (getar) await summitTremor(); const s = bisaCakar(), cakar = async () => { const U = s ? null : cakarUdara(); if (!s && !U) return false; G.cakarLalu = k; await talonRush(s || U.s, s ? null : U.x0); return true; };
  if (!getar && k % 4 === 3 && await wingGust()) return;   // sesudah medan berubah, Griffin tidak langsung mendorong
  if (await skyPounce(i === 0 && G.simpan === 1)) return; if (k - G.cakarLalu > 1 && await cakar()) return; if (!getar) await wingGust();
}
/* Pembuka: Origin Stone di dasar gunung bangun dan grid menyebar. Pendekar berdiri di pijakan tinggi, jadi ia tidak berlutut di batunya. */
async function bangunkanBatu() {
  batuAsal.tidur(); G.gridA = G.gridT = 0; teksPanel('Origin Stone', 'Batu titik (0, 0) di dasar gunung mengenalimu.'); await tunggu(300);
  await tunggu(batuAsal.bangunkan(G.t) * 0.6); G.gridA = G.gridT = 1; await tunggu(batuAsal.sebarkan(G.t));
}
/* Percakapan sebelum dan sesudah pertarungan: sekali saja, dan tidak di Replay (?musuh= atau ?lawan=). kaki = tokoh yang lebih rendah, karena tebingnya tinggi. */
async function percakapan(id, saat) {
  if (Q.get('musuh') || Q.get('lawan')) return false; const bar = G.bar; G.bar = false;
  try { return await Percakapan.adegan(id, saat, { arena: document.querySelector('.arena'), layar: cv, letak: () => ({ titik: { pendekar: [SX(H.x) / KC, SY(H.y + 1.5) / KC], lawan: [SX(R.x) / KC, SY(R.y + (id === 'hawk' ? 1.2 : id === 'griffin' ? 2 : 3)) / KC] }, kaki: SY(Math.min(H.y, R.y)) / KC }) }); }
  finally { G.bar = bar; }
}
/* Perjalanan tanpa kata sebelum tiap lawan dan di akhir level (bersama/adegan/adegan.js), sekali saja, tidak di Replay. */
const PERJALANAN = { hawk: 'kakiGunung', griffin: 'mendaki', wyvern: 'kePuncak' };
const penghubung = nama => Q.get('musuh') || Q.get('lawan') || typeof AdeganCerita === 'undefined' ? false : AdeganCerita.penghubung(nama);
async function mulai(lawan, mulaiBabak = 1, ulang = false) {
  const giliran = G.sesi = (G.sesi || 0) + 1; if (mulaiBabak === 1 && !ulang) { await penghubung(PERJALANAN[lawan]); if (giliran !== G.sesi) return; }
  if (mulaiBabak === 1 && !ulang && perluLatihan(lawan)) { await latihanPuncak(lawan); if (giliran !== G.sesi) return; }
  const penuh = COMBAT.pendekar.nyawa, I = COMBAT.musuh[lawan], batas = Math.round(I.nyawa * I.batas); siapkan(lawan, mulaiBabak, ulang ? Math.max(COMBAT.pendekar.nyawaUlangMin, G.hpSimpan || penuh) : penuh); G.kam = G.kamT; G.gelapT = 0; G.saring = undefined; G.simpan = mulaiBabak; aturKombo(ulang ? KB.ulang : G.kombo || 0); G.bar = true; perbaruiHp();
  try {
    if (mulaiBabak === 1 && !ulang) { await bangunkanBatu(); if (lawan === 'griffin' && Percakapan.boleh(lawan, 'sebelum')) await terbangKe(R.x, 3); await percakapan(lawan, 'sebelum'); }
    for (let b = mulaiBabak; b <= BABAK[lawan].length; b++) { G.simpan = b; G.hpSimpan = H.hp; bersih(); await BABAK[lawan][b - 1](b === 1 ? batas : lawan === 'wyvern' ? I.sisaPenutup : 0); }
    if (lawan !== 'wyvern') { R.melayang = false; pm(lawan === 'hawk' ? 'kena-udara' : 'kena-udara'); const y = R.y; let dasar = pijakanDi(M(), Math.round(R.x), y) || 0; await gerak(500, u => { R.y = lerp(y, dasar + 0.4, u * u); }); R.y = dasar; pm('kalah'); debuDi(R.x, dasar, { skala: 1.4 }); goyang(200, 4); await tunggu(900); }
    await percakapan(lawan, 'sesudah'); batuAsal.padamkan(G.t); simpanMenang(lawan); if (lawan === 'wyvern') await penghubung('lihatKawah'); layarMenang(lawan);
  } catch (e) { if (!(e instanceof Tumbang)) throw e; if (giliran === G.sesi) layarKalah(); }
}
async function ulangi(lawan, b, dariSimpan) { isi.querySelectorAll('button').forEach(q => { q.disabled = true; }); G.gelapT = 1; await tunggu(420); mulai(lawan, b, dariSimpan); }

/* ---------- Kemajuan ---------- */
const baca = k => { try { return localStorage.getItem(k); } catch { return null; } }, tulis = (k, v) => { try { localStorage.setItem(k, v); } catch { /* mode pribadi */ } };
function kemajuan() { try { return JSON.parse(baca('permainan.duelGunung')) || {}; } catch { return {}; } }
function simpanMenang(l) { tulis('permainan.duelGunung', JSON.stringify({ ...kemajuan(), [l]: true })); tulis('permainan.duel.' + l, '1'); if (l === 'wyvern') Kemajuan.selesai('level3'); }

/* ---------- Layar ---------- */
const kartu = html => { isi.innerHTML = `<div class="selesai">${html}</div>`; };
const KET = { hawk: 'Membaca titik puncak dan tanda nilai a', griffin: 'Menghitung nilai a dari pijakan', wyvern: 'Menghitung ulang nilai a saat medan berubah' };
function layarAwal() {
  G.bar = false; G.kombo = 0; siapkan('hawk', 1, COMBAT.pendekar.nyawa); G.kam = G.kamT; $('namaMusuh').textContent = 'Level 3 · Puncak Gunung'; const K = kemajuan();
  kartu(`<h2>Pilih lawan</h2><div class="tingkat" role="radiogroup" aria-label="Tingkat kesulitan">${Object.entries(COMBAT.tingkat).map(([k, v]) => `<button type="button" role="radio" data-k="${k}" aria-checked="${v === G.tingkat}">${v.nama}</button>`).join('')}</div><div class="musuh3">${URUT.map(l => `<button type="button" data-l="${l}">${K[l] ? '✓ ' : ''}${COMBAT.musuh[l].nama}<small>${KET[l]}</small></button>`).join('')}</div>${baca(KUNCI_LATIHAN('hawk')) || baca(KUNCI_LATIHAN('griffin')) ? '<button class="linkbtn" id="latihanLagi" type="button">Tampilkan latihan lagi</button>' : ''}`);
  if ($('latihanLagi')) $('latihanLagi').onclick = () => { for (const l of ['hawk', 'griffin']) tulis(KUNCI_LATIHAN(l), ''); $('latihanLagi').textContent = 'Latihan muncul lagi sebelum Mountain Hawk dan Griffin'; $('latihanLagi').disabled = true; };
  isi.querySelector('.tingkat').onclick = e => { const b = e.target.closest('button'); if (b) { G.tingkat = COMBAT.tingkat[b.dataset.k]; isi.querySelectorAll('.tingkat button').forEach(q => q.setAttribute('aria-checked', q === b)); } };
  isi.querySelector('.musuh3').onclick = e => { const b = e.target.closest('button'); if (b) { mulaiRekap(false); ulangi(b.dataset.l, 1); } };
}
function layarKalah() { DATA.ulang++; const n = NAMA_BABAK[G.lawan][G.simpan - 1]; kartu(`<h2>Pendekar tumbang</h2><p class="ket">Kamu mulai lagi dari ${n}${G.simpan > 1 ? ', bukan dari awal' : ''}.</p><button class="play" id="lagi" type="button">Coba lagi</button><button class="linkbtn" id="awal" type="button">Pilih lawan lain</button>`); $('lagi').onclick = () => ulangi(G.lawan, G.simpan, true); $('awal').onclick = layarAwal; }
function layarMenang(l) {
  G.bar = false; perbaruiHp(); const j = URUT[URUT.indexOf(l) + 1], { html, saran, lemah } = layarRekap(), n = DATA.qteBenar + DATA.qteSalah, nol = () => { for (const k in DATA) DATA[k] = 0; };
  const rinci = [n ? `Hitung cepat benar ${DATA.qteBenar} dari ${n}.` : '', DATA.ultimate ? `ULTIMATE ${DATA.ultimate} kali.` : ''].filter(Boolean).join(' '), latih = !j && lemah;
  kartu(`<h2>${l === 'wyvern' ? 'Mountain Wyvern tenang kembali' : COMBAT.musuh[l].nama + ' kalah!'}</h2>${html}${j ? '' : saran}${rinci ? `<p class="ket">${rinci}</p>` : ''}${j ? `<button class="play" id="lanjut" type="button">Lawan ${COMBAT.musuh[j].nama}</button>` : ''}${latih ? `<button class="play" id="latih" type="button">Latih ${lemah.nama.toLowerCase()}</button>` : ''}<div class="duaTaut"><button class="linkbtn" id="lagi" type="button">Pilih lawan</button><a class="linkbtn" href="../index.html">Kembali ke lobby</a></div>`);
  if (j) $('lanjut').onclick = () => { nol(); ulangi(j, 1); }; if (latih) $('latih').onclick = () => { nol(); mulaiRekap(false); G.kombo = 0; ulangi(lemah.lawan, 1); }; $('lagi').onclick = () => { nol(); layarAwal(); };
}

let lalu = null;
/* Menu Pengaturan menghentikan jam. */
function putar(n) { if (lalu != null && !Setelan.terbuka) langkah(Math.min(50, n - lalu) * LAJU); lalu = n; gambar(); if (typeof letakMelayang === 'function') letakMelayang(); requestAnimationFrame(putar); }
G.tingkat = COMBAT.tingkat[Q.get('kesulitan')] || COMBAT.tingkat.normal; window.__w = { G, H, R, DATA, langkah, gambar, mulai, ukur, gear };
ukur(); layarAwal();
const LAWAN = Q.get('musuh') || Q.get('lawan') || (Q.get('cerita') ? URUT.find(l => !kemajuan()[l]) || 'hawk' : null);   // ?musuh=hawk | griffin | wyvern, ?fase=2 atau 3, ?cerita=1
async function buka() {
  mulaiRekap(LAWAN !== 'hawk'); if (!CERITA) G.kombo = +Q.get('kombo') || 0; if (CERITA && !Q.get('kesulitan')) await pilihTingkat();
  mulai(LAWAN, Math.min(BABAK[LAWAN].length, Math.max(1, +Q.get('fase') || 1)));
}
if (URUT.includes(LAWAN)) buka();
if (!Q.get('uji')) requestAnimationFrame(putar);          // ?uji=1: jam dimajukan dari luar lewat __w.langkah
