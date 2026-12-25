/* Kombo + ULTIMATE Level 3. Semua angkanya ada di angka-combat.js (COMBAT.kombo dan COMBAT.ultimate).
   Aturan kombo sama dengan Level 2: persamaan ±2, hitungan ±1. Terbawa dari satu lawan ke lawan berikutnya, disembunyikan di penutup Staff of Vertex.
   Kombo penuh: tombol ULTIMATE muncul di soal katana, karena di sana pendekar sendiri yang melompat.
     Persamaan benar → 3 soal charge dari persamaan itu dan pijakan pendekar → terjang → terjang balik → meteor, semuanya di lengkung persamaan siswa.
     Persamaan salah → lompatan biasa yang gagal, kombo turun ke COMBAT.kombo.ultimateGagal. */
'use strict';
for (const [k, s] of Object.entries({
  charge: pdk('charge'), aura1: lepas(DP + 'aura-1', 256, 200, 128, 186), aura2: lepas(DP + 'aura-2', 256, 200, 128, 186), aura3: lepas(DP + 'aura-3', 256, 200, 128, 186),
  dashTebas: lepas(DW + 'dash-tebas', 192, 120, 80, 114), meteor: { ...lepas(DP + 'ult-meteor', 96, 60, 40, 57), z: 2 },   // meteor digambar setengah resolusi, jadi diperbesar 2×
})) { s.kunci = k; s.img = gambarBaru(s.src); ST[k] = s; }

/* ---------- Meteran: digambar di atas kepala pendekar (gambarBar di mesin.js) ---------- */
const KB = COMBAT.kombo, komboAktif = () => !(G.lawan === 'wyvern' && G.simpan === 3), komboPenuh = () => komboAktif() && G.kombo >= KB.maks;
function aturKombo(n) { const lama = G.kombo; G.kombo = Math.min(COMBAT.musuh[G.lawan].kombo ?? KB.maks, Math.max(0, n)); if (G.kombo === KB.maks && lama < KB.maks) banner('ULTIMATE siap: katana', 2000); }
function tambahKombo(beda) { if (komboAktif()) aturKombo(G.kombo + beda); }
const komboPersamaan = benar => tambahKombo(benar ? KB.persamaanBenar : KB.persamaanSalah), komboHitungan = benar => tambahKombo(benar ? KB.hitungBenar : KB.hitungSalah);

/* ---------- Soal charge: bagian-bagian dari a = (y pijakan − y puncak) : (x puncak − x pijakan)², lalu titik cerminannya ---------- */
function soalCharge([, p, q], [x, y]) {
  const dx = p - x, dy = y - q, c = 2 * p - x;
  const buat = (nama, teks, ans, calon, why) => { const o = [ans]; for (const v of [...calon, ans + 1, ans - 1, ans + 2, ans - 2]) if (o.length < 4 && !o.includes(v)) o.push(v); return { nama, teks, ans, opts: acak(o), why }; };
  return [
    buat('selisih x', `${T(p)} − ${par(x)} = ?`, dx, [-dx, p + x], `x puncak dikurangi x pijakan: ${T(p)} − ${par(x)} = ${T(dx)}. Kuadratnya menjadi penyebut a.`),
    buat('selisih y', `${T(y)} − ${par(q)} = ?`, dy, [-dy, y + q], `y pijakan dikurangi y puncak: ${T(y)} − ${par(q)} = ${T(dy)}. Ini pembilang a.`),
    buat('titik cerminan', `x = 2 · ${par(p)} − ${par(x)} = ?`, c, [2 * p + x, -c, dx], `Cerminan pijakan terhadap sumbu simetri: 2 · ${par(p)} − ${par(x)} = ${T(c)}.`),
  ];
}

/* ---------- Gambar ---------- */
const EMAS = ['#fffceb', '#ffd66e', '#de9632'], tanpaKilat = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const lapis = (gambar, belakang = false) => { const f = { gambar, belakang, d: 1e9, t0: G.t }; G.fx.push(f); return () => { const i = G.fx.indexOf(f); if (i >= 0) G.fx.splice(i, 1); }; };
const kilat = (dasar, tokoh, ms = 70) => { if (!tanpaKilat) G.kilat = { dasar, tokoh, sampai: G.t + ms }; };
function gambarKilat() {   // impact frame: layar dua warna, musuh dan pendekar menjadi siluet
  const k = G.kilat, r = G.musuh, h = G.hero; if (!k || G.t >= k.sampai) return; g.fillStyle = k.dasar; g.fillRect(-20, -20, WR + 40, HR + 40);
  tempel(r.s, frame(r), r.x, r.y, { arah: r.arah, warna: k.tokoh }); tempel(h.s, frame(h), h.x, h.y, { arah: h.arah, warna: '#e8a020' });
}
function sayatan(x, y, miring) {   // bekas tebasan putih-emas yang meruncing lalu menyusut
  const L = 62; G.fx.push({ t0: G.t, d: 620, gambar: u => {
    const a = u < 0.12 ? u / 0.12 : 1, s = u > 0.55 ? (u - 0.55) / 0.45 : 0; g.save(); g.translate(SX(x), SY(y)); g.rotate(miring);
    for (const [w, c] of [[8, '#462814'], [6, EMAS[1]], [3, '#fffffa']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-L * (1 - s), 0); g.quadraticCurveTo(0, -w, L * (2 * a - 1) * (1 - s), 0); g.quadraticCurveTo(0, w * 0.5, -L * (1 - s), 0); g.fill(); } g.restore();
  } });
}
function garisSumbu(x) {   // sumbu simetri, muncul sesudah jaraknya dihitung
  return lapis(() => { g.save(); g.setLineDash([6, 5]); for (const [w, c] of [[4, 'rgba(20,16,30,.7)'], [2, '#7fd0ff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(SX(x), SY(0)); g.lineTo(SX(x), SY(6.2)); g.stroke(); } g.restore(); }, true);
}
function pitaJejak() {   // jejak emas di belakang pendekar selama ULTIMATE
  const L = []; const hapus = lapis(() => { while (L.length && G.t - L[0].t > 200) L.shift(); g.save(); g.lineCap = 'round'; for (let i = 1; i < L.length; i++) { const u = i / L.length; g.strokeStyle = EMAS[u > 0.75 ? 0 : u > 0.4 ? 1 : 2]; g.lineWidth = 2 + 5 * u; g.beginPath(); g.moveTo(SX(L[i - 1].x), SY(L[i - 1].y)); g.lineTo(SX(L[i].x), SY(L[i].y)); g.stroke(); } g.restore(); }, true);
  return { titik: () => L.push({ x: H.x, y: H.y + 0.75, t: G.t }), hapus };
}

/* ---------- Charge ---------- */
const AKSI_CHARGE = ['terjang', 'terjang balik', 'meteor lebih kuat'];
async function charge(o, awal) {   // → { hasil: [benar, benar, benar], hapus }
  const C = COMBAT.ultimate, soal = soalCharge(o, awal), hasil = [], [, p] = o; let aura = 0, hapus = () => {}; DATA.ultimate++; banner('ULTIMATE'); pose(H, 'charge', [0, 1, 2, 3], 150, true);
  const padam = lapis(() => { if (aura) tempel('aura' + aura, Math.floor(G.t / (100 - aura * 10)) % 4, H.x, H.y); }, true);
  for (const [i, q] of soal.entries()) {
    const pips = `<div class="pips">${soal.map((_, j) => `<span class="${hasil[j] == null ? '' : hasil[j] ? 'ok' : 'no'}"></span>`).join('')}</div>`;
    const { benar } = await qte({ judul: `Charge ${i + 1}/3: ${q.nama}`, atas: pips, soal: q, waktu: C.waktu, ket: `Pijakan ${ttk(...awal)}, puncak ${ttk(p, o[2])}. Benar = ${AKSI_CHARGE[i]}.`, tanpaKombo: true });
    hasil.push(benar); if (benar) { DATA.charge++; aura++; goyang(90, 2); kilau(H.x, H.y + 0.9, 1.4); } if (i === 0) hapus = garisSumbu(p);
    await tunggu(benar ? 850 : 2200);
  }
  await tunggu(250); padam(); return { hasil, hapus };
}
/* Meteor. Frame: 0 naik, 1 puncak, 2–4 ayun, 5–6 sayat. Tebasannya jatuh tepat di titik puncak persamaan. */
const METEOR = [[0, 0], [0.55, 1], [0.74, 2], [0.82, 3], [0.9, 4], [1, 5]];
async function ultimateKatana(o, awal, V) {
  const C = COMBAT.ultimate, f = puncakF(o), [p, q] = [V.p, V.q], ke = V.katana.ke, s = arahKe(awal[0], p); aturKombo(0); const { hasil, hapus } = await charge(o, awal); H.arah = s;
  teksPanel('ULTIMATE', hasil.map((b, n) => `${b ? '✓' : '✗'} ${AKSI_CHARGE[n]}`).join('<br>')); await lukis(o, awal[0], ke[0], HIJAU, 450); G.sasaran = null; const jejak = pitaJejak();
  const lesat = async (dari, x, arah, n) => {   // menebas saat melewati puncak; meteor selalu menjadi pukulan terakhir
    let kena = false; H.arah = arah; pose(H, 'dashTebas', 0); debuDi(H.x, H.y); H.jejak = true;
    await gerak(260 + 60 * Math.abs(x - dari), u => { H.x = lerp(dari, x, u); H.y = f(H.x); jejak.titik(); if (n && !kena && (H.x - p) * arah > -0.5) { kena = true; pose(H, 'dashTebas', [1, 2], 110); sayatan(p, q + 0.3, arah * -0.35); fx('efx', [8, 9, 10, 11], 60, p, q + 0.3, { skala: 1.5 }); if (R.melayang) pm('kena-udara'); kenaMusuh(Math.min(n, R.hp - G.batas - 1)); kilat(arah === s ? '#ffffff' : '#c8141e', '#000000'); } }, halus); H.jejak = false;
  };
  const lampau = p + s * Math.min(1.2, Math.abs(ke[0] - p) * 0.6);   // sedikit melewati puncak, masih di lengkung yang bebas batu
  if (hasil[0] || hasil[1]) { await lesat(awal[0], lampau, s, hasil[0] ? C.charge[0] : 0); await tunggu(90); await lesat(lampau, awal[0], -s, hasil[1] ? C.charge[1] : 0); [H.x, H.y] = awal; H.arah = s; if (R.melayang) kepak(); siagaHero(); await tunggu(260); }
  let n = -1, balik = null; const D = Math.abs(ke[0] - awal[0]), P = Math.abs(p - awal[0]); debuDi(...awal, { skala: 1.4 }); H.jejak = true;
  await gerak(760 + D * 120, u => {
    H.x = lerp(awal[0], ke[0], u); H.y = f(H.x); jejak.titik(); const v = Math.abs(H.x - awal[0]) / Math.max(0.1, P - 0.35), k = METEOR.filter(m => v >= m[0]).length - 1;
    if (k !== n) { n = k; if (k < 5) pose(H, 'meteor', k); if (k === 1) kilau(H.x, H.y + 1.6, 1.6); if (k === 5) { pose(H, 'meteor', [5, 6, 7, 8], 90); banner('Meteor Slash'); sayatan(p, q + 0.3, s * 0.5); fx('efx', [8, 9, 10, 11], 80, p, q + 0.3, { skala: 2.2 }); kenaMusuh(C.dasar + (hasil[2] ? C.charge[2] : 0), true); kilat('#fff6d6', '#281810', 90); goyang(320, 6); balik = R.melayang ? terpental(s, 1.4) : goyah(); } }
  });
  H.jejak = false; [H.x, H.y] = ke; pose(H, 'terhempas', [2, 4, 5], 90); debuDi(...ke, { skala: 1.4 }); hapus(); await tunggu(300); jejak.hapus(); siagaHero(); await balik;
}
