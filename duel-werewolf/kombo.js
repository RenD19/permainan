/* Kombo + ULTIMATE melawan Werewolf King. Semua angkanya ada di angka-combat.js (COMBAT.kombo dan COMBAT.ultimate).
   Kombo naik/turun dari persamaan dan hitung cepat, dan terbawa dari fase crossbow ke fase cakar.
   Kombo penuh: tombol ULTIMATE muncul di panel Crescent Claw, karena di sana pendekar sendiri yang melompat.
     Persamaan benar → 3 soal charge dari akar yang dipilih siswa (jarak akar, jumlah akar, sumbu simetri) → terjang → terjang balik → meteor mengikuti persamaan itu.
     Persamaan salah → lompatan biasa yang salah, kombo turun ke COMBAT.kombo.ultimateGagal. */
'use strict';
for (const [k, s] of Object.entries({
  charge: pdk('charge'), aura1: lepas('', 256, 200, 128, 186), aura2: lepas('', 256, 200, 128, 186), aura3: lepas('', 256, 200, 128, 186),
  meteor: { ...lepas('', 96, 60, 40, 57), z: 2 },   // digambar setengah resolusi, jadi diperbesar 2×
})) { if (k !== 'charge') s.src = DP + (k === 'meteor' ? 'ult-meteor' : k.replace('aura', 'aura-')); s.kunci = k; s.img = gambarBaru(s.src); ST[k] = s; }

/* ---------- Meteran ---------- */
const KB = COMBAT.kombo, komboAktif = () => G.fase !== 'frenzy', komboPenuh = () => komboAktif() && G.kombo >= KB.maks;
function perbaruiKombo(beda = 0) {
  const el = $('kombo'), t = $('komboT'); el.hidden = t.hidden = !komboAktif();   // Crimson Frenzy dan pemurnian: tanpa kombo
  if (el.children.length !== KB.maks) el.innerHTML = '<i></i>'.repeat(KB.maks);
  [...el.children].forEach((c, i) => { c.className = i < G.kombo ? 'on' : ''; }); el.classList.toggle('penuh', G.kombo >= KB.maks);
  t.innerHTML = `Kombo <b>${G.kombo}</b><small class="${beda < 0 ? 'turun' : 'naik'}">${beda ? (beda > 0 ? '+' : '−') + Math.abs(beda) : ''}</small>`;
}
function aturKombo(n) { const lama = G.kombo; G.kombo = Math.min(KB.maks, Math.max(0, n)); perbaruiKombo(G.kombo - lama); if (G.kombo === KB.maks && lama < KB.maks) banner('Kombo penuh!', 1300); }
function tambahKombo(beda) { if (komboAktif()) aturKombo(G.kombo + beda); }

/* ---------- Soal charge, dari dua akar persamaan pilihan siswa ---------- */
function soalCharge([, p, q]) {
  const a = Math.min(p, q), b = Math.max(p, q), jarak = b - a, jumlah = a + b, sumbu = jumlah / 2;
  const buat = (nama, teks, ans, calon, why) => { const o = [ans]; for (const c of [...calon, ans + 1, ans - 1, ans + 2, ans - 2]) if (o.length < 4 && !o.includes(c)) o.push(c); return { nama, teks, ans, opts: acak(o), why }; };
  return [
    buat('jarak kedua akar', `${T(b)} − ${par(a)} = ?`, jarak, [jumlah, -jarak], `Jarak akar = akar kanan − akar kiri: ${T(b)} − ${par(a)} = ${jarak}.`),
    buat('jumlah kedua akar', `${T(a)} + ${par(b)} = ?`, jumlah, [-jumlah, jarak, -jarak], `${T(a)} + ${par(b)} = ${T(jumlah)}.`),
    buat('sumbu simetri', `x = (${T(a)} + ${par(b)}) : 2 = ?`, sumbu, [jarak / 2, -sumbu, jumlah], `Sumbu simetri tepat di tengah kedua akar: ${T(jumlah)} : 2 = ${angka(sumbu)}.`),
  ];
}

/* ---------- Gambar ---------- */
const EMAS = ['#fffceb', '#ffd66e', '#de9632'], tanpaKilat = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const lapis = (gambar, belakang = false) => { const f = { gambar, belakang, d: 1e9, t0: G.t }; G.fx.push(f); return () => { const i = G.fx.indexOf(f); if (i >= 0) G.fx.splice(i, 1); }; };
const kilat = (dasar, tokoh, ms = 70) => { if (!tanpaKilat) G.kilat = { dasar, tokoh, sampai: G.t + ms }; };
function gambarKilat() {   // impact frame: layar dua warna, raja dan pendekar menjadi siluet
  const k = G.kilat; if (!k || G.t >= k.sampai) return; g.fillStyle = k.dasar; g.fillRect(0, 0, WR, HR);
  tempel(R.s, frame(R), R.x, R.y, { arah: R.arah, warna: k.tokoh }); tempel(H.s, frame(H), H.x, H.y, { arah: H.arah, warna: '#e8a020' });   // pendekar emas supaya tidak menyatu dengan raja
}
function sayatan(x, y, miring) {   // bekas tebasan putih-emas yang meruncing lalu menyusut
  const L = 62; G.fx.push({ t0: G.t, d: 620, gambar: u => {
    const a = u < 0.12 ? u / 0.12 : 1, s = u > 0.55 ? (u - 0.55) / 0.45 : 0; g.save(); g.translate(SX(x), SY(y)); g.rotate(miring);
    for (const [w, c] of [[8, '#462814'], [6, EMAS[1]], [3, '#fffffa']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-L * (1 - s), 0); g.quadraticCurveTo(0, -w, L * (2 * a - 1) * (1 - s), 0); g.quadraticCurveTo(0, w * 0.5, -L * (1 - s), 0); g.fill(); } g.restore();
  } });
}
function garisSumbu(x) {   // sumbu simetri yang baru dihitung siswa
  return lapis(() => { g.save(); g.setLineDash([6, 5]); for (const [w, c] of [[4, 'rgba(20,16,30,.7)'], [2, '#7fd0ff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(SX(x), SY(0)); g.lineTo(SX(x), SY(5.4)); g.stroke(); } g.restore(); label(`x = ${fmt(x)}`, SX(x), SY(5.4), '#7fd0ff', 13); }, true);
}

/* ---------- Charge ---------- */
const AKSI_CHARGE = ['terjang', 'terjang balik', 'meteor lebih kuat'];
async function charge(o) {   // hasil: [benar, benar, benar]
  const U_ = COMBAT.ultimate, soal = soalCharge(o), hasil = []; let aura = 0; DATA.ultimate++; banner('ULTIMATE'); pose(H, 'charge', [0, 1, 2, 3], 150, true);
  const padam = lapis(() => { if (aura) tempel('aura' + aura, Math.floor(G.t / (100 - aura * 10)) % 4, H.x, H.y); }, true); let hapusSumbu = () => {};
  for (const [i, q] of soal.entries()) {
    const pips = `<div class="pips">${soal.map((_, j) => `<span class="${hasil[j] == null ? '' : hasil[j] ? 'ok' : 'no'}"></span>`).join('')}</div>`;
    const { benar } = await qte({ judul: `Charge ${i + 1}/3: ${q.nama}`, atas: pips, soal: q, waktu: U_.waktu, ket: `Dari ${rumus(...o)}. Benar = ${AKSI_CHARGE[i]}, +${U_.charge[i]} damage.`, tanpaKombo: true });
    hasil.push(benar); DATA.charge += benar ? 1 : 0; if (benar) { aura++; goyang(90, 2); kilau(H.x, 0.9, 1.4); } if (i === 2) hapusSumbu = garisSumbu(q.ans);
    await tunggu(benar ? 850 : 2000);
  }
  await tunggu(250); padam(); return { hasil, hapusSumbu };
}
/* Tebasan charge 1 dan 2. Dua benar: menembus raja lalu menembus balik. Satu benar: menebas dari depan lalu mundur. Selalu berakhir di pijakan x0. */
async function terjangUltimate(hasil, x0, s) {
  const D = COMBAT.ultimate.charge, L = [0, 1].filter(i => hasil[i]); if (!L.length) return 0; let total = 0;
  const jejak = [], hapus = lapis(() => { while (jejak.length && G.t - jejak[0].t > 170) jejak.shift(); g.save(); g.lineCap = 'square'; for (let i = 1; i < jejak.length; i++) { const u = i / jejak.length; g.strokeStyle = EMAS[u > 0.75 ? 0 : u > 0.4 ? 1 : 2]; g.lineWidth = 2 + 4 * u; g.beginPath(); g.moveTo(SX(jejak[i - 1].x), SY(jejak[i - 1].y)); g.lineTo(SX(jejak[i].x), SY(jejak[i].y)); g.stroke(); } g.restore(); });
  const tebas = (n, arah, ke) => { sayatan(R.x, 1.35, ke ? -0.35 : 0.35); fx('efx', [8, 9, 10, 11], 60, R.x - arah * 0.5, 1.3, { skala: 1.5 }); pose(R, 'kena', [0, 1], 110); kenaRaja(n, 1); total += n; kilat(ke ? '#c8141e' : '#ffffff', '#000000'); };   // batas 1: pukulan penutup selalu meteor
  const lesat = async (ke, arah, n, urutan) => {
    const a = H.x, d = Math.abs(ke - a); let kena = false; H.arah = arah; pose(H, 'dashTebas', 0); debu(a, { skala: 0.9 }); H.jejak = true;
    await gerak(170 + d * 42, u => { H.x = lerp(a, ke, u); jejak.push({ x: H.x + arah * 0.95, y: 0.8, t: G.t }); if (!kena && (H.x - R.x) * arah > -0.7) { kena = true; pose(H, 'dashTebas', [1, 2], 110); tebas(n, arah, urutan); } }, keluar);
    H.jejak = false; pose(H, 'dashTebas', 2); debu(ke, { skala: 0.8 });
  };
  if (L.length === 2) {
    const kam = G.kamT; G.kamT = kam + s * 1.6; await lesat(R.x + s * 2.4, s, D[0], 0); await tunggu(230); G.kamT = kam; await lesat(x0, -s, D[1], 1); await tunggu(160); H.arah = s; siagaHero(); await tunggu(160);
  } else { await dashHero(R.x - s * 2.1, s, 'dashTebas'); pose(H, 'dashTebas', [1, 2], 110); tebas(D[L[0]], s, 0); await tunggu(280); await dashMundur(x0); }
  hapus(); return total;
}
/* Meteor: seperti terbangHero, tetapi memakai pose meteor dengan pita emas di bilah. Frame: 0 naik, 1 puncak, 2–4 ayun, 5–6 sayat. */
const METEOR = { pucuk: [[64, 29], [45, 4], [30, 11], [64, 22], [64, 22], [62.8, 55.6], [62.8, 55.6], [15.2, 50.6], [15.2, 50.6]], genggam: [[46, 40], [42, 26], [38, 30], [43, 22], [43, 22], [48.4, 45.8], [48.4, 45.8], [31, 42], [31, 42]], ganti: [0, 0.5, 0.8, 0.86, 0.9, 0.94, 0.97] };
async function terbangMeteor(o, ke, { ms, tiap }) {
  const f = fungsi(o), a = H.x, s = arahKe(a, ke), puncak = f((o[1] + o[2]) / 2), pita = []; let n = -1, akhir = null; H.arah = s; debu(a, { skala: 1.4 }); if (puncak > 4.6) G.y0T = puncak - 4.9;
  const dunia = ([x, y]) => [H.x + s * (x - 40) * 2 / U, H.y + (57 - y) * 2 / U];
  const hapus = lapis(() => {
    while (pita.length && G.t - pita[0].t > 190) pita.shift(); for (let i = 0; i < pita.length - 1; i++) { const u = (i + 1) / pita.length, A = pita[i], B = pita[i + 1]; g.fillStyle = EMAS[u > 0.8 ? 0 : u > 0.4 ? 1 : 2]; g.globalAlpha = 0.35 + 0.6 * u; g.beginPath(); g.moveTo(SX(A.p[0]), SY(A.p[1])); g.lineTo(SX(A.g[0]), SY(A.g[1])); g.lineTo(SX(B.g[0]), SY(B.g[1])); g.lineTo(SX(B.p[0]), SY(B.p[1])); g.closePath(); g.fill(); } g.globalAlpha = 1;
  });
  await gerak(ms, u => {
    H.x = lerp(a, ke, u); H.y = Math.max(0, f(H.x)); let k = 0; while (k < 6 && u >= METEOR.ganti[k + 1]) k++; if (k !== n) { n = k; pose(H, 'meteor', k); if (k === 1) kilau(...dunia(METEOR.pucuk[1]), 1.6); }
    const p = dunia(METEOR.pucuk[k]), q = dunia(METEOR.genggam[k]), kini = { q, sudut: Math.atan2(p[1] - q[1], p[0] - q[0]), r: Math.hypot(p[0] - q[0], p[1] - q[1]) };
    const lalu_ = akhir || kini; let beda = kini.sudut - lalu_.sudut; while (beda > Math.PI) beda -= 2 * Math.PI; while (beda < -Math.PI) beda += 2 * Math.PI; const N = Math.max(1, Math.ceil(Math.abs(beda) / 0.2));   // ganti pose: busur sisipan supaya pita melengkung
    for (let j = 1; j <= N; j++) { const v = j / N, a_ = lalu_.sudut + beda * v, r = lerp(lalu_.r, kini.r, v), c = [lerp(lalu_.q[0], q[0], v), lerp(lalu_.q[1], q[1], v)], di = z => [c[0] + Math.cos(a_) * r * z, c[1] + Math.sin(a_) * r * z]; pita.push({ p: di(1), g: di(0.35), t: G.t }); }
    akhir = kini; if (u > 0.55) G.y0T = -0.9; if (tiap) tiap(u);
  });
  H.y = 0; G.y0T = -0.9; debu(ke, { skala: 1.4 }); tunggu(200).then(hapus);
}
