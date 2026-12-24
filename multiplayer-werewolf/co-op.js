/* Co-op Werewolf King, 2 sampai 4 pemain di satu layar: Mirror Volley → Shadow Twin, Rending Claw bergantian, Crescent Claw bersama → Crossed Finish → pemurnian.
   Memakai sprite, latar, kamera, dan hitung cepat dari ../duel-werewolf/mesin.js. Di sini ada banyak pendekar dan satu panel untuk tiap pemain.
   Uji: ?jumlah=2..4 &fase= &tingkat= &robot=1 (jam dimajukan dari luar lewat __c). */
'use strict';
const H = G.hero, R = G.raja, SR = COMBAT.serangan, CO = MULTI.coop, SC = CO.serangan, robot = !!Q.get('robot');
const B = { aktif: false, x: 0, y: 0, arah: 1 };   // bayangan raja (Shadow Twin)
let P = [], N = 2, sesi = 0, salahBeruntun = 0;
const arahKe = (a, b) => b > a ? 1 : -1, sulit = () => G.tingkat === COMBAT.tingkat.sulit, kiri = () => P.filter(p => p.sisi < 0), kanan = () => P.filter(p => p.sisi > 0), tegak = L => L.filter(p => !p.lutut);
class Bubar extends Error {}   // semua pendekar berlutut
class Keluar extends Error {}  // kembali ke menu
const semua = (L, f) => Promise.all(L.map(f));

/* =====================================================================  PANEL TIAP PEMAIN  ===================================================================== */
class Panel {
  constructor(i, p) {
    this.p = p; this.el = document.createElement('section'); this.el.className = 'panel'; this.el.setAttribute('aria-live', 'polite'); this.el.style.setProperty('--w', p.warna);
    this.el.innerHTML = `<div class="kepala"><span>${p.tanda} P${i + 1}</span><div class="nyawa"><i></i></div></div><div class="kombo">${'<i></i>'.repeat(COMBAT.kombo.maks)}</div><div class="isi"></div>`; this.isi = this.el.querySelector('.isi'); this.jam = null;
  }
  segar() { const p = this.p; this.el.querySelector('.nyawa i').style.width = Math.max(0, p.hp) / COMBAT.pendekar.nyawa * 100 + '%'; const k = this.el.querySelector('.kombo'); k.classList.toggle('penuh', p.kombo >= COMBAT.kombo.maks); [...k.children].forEach((c, i) => c.classList.toggle('isi', i < p.kombo)); this.el.classList.toggle('tumbang', !!p.lutut); }
  teks(judul, html = '', kelas = '') { this.jam = null; this.isi.innerHTML = `<p class="judulS">${judul}</p><p class="umpan ${kelas}">${html}</p>`; }
  umpan(html, kelas = '') { const u = this.isi.querySelector('.umpan'); if (u) { u.className = 'umpan ' + kelas; u.innerHTML = html; } }
  kunci() { this.isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
  /* Pilihan tanpa batas waktu. daftar: [html]. Hasil: { i, ult }. */
  pilih({ judul, ket = '', titik = '', daftar, tombol = 'Siap', awal = -1, mati = new Set(), ult = null, umpan = '' }) {
    return new Promise(res => {
      let n = awal; const pakaiUlt = ult && ult(); this.isi.innerHTML = `<p class="judulS">${judul}</p>${titik ? `<p class="titik">${titik}</p>` : ''}${ket ? `<p class="ket boleh">${ket}</p>` : ''}${umpan ? `<p class="umpan salah">${umpan}</p>` : ''}<div class="ruang"></div><div class="opsi">${daftar.map((h, i) => `<button type="button" data-i="${i}" ${mati.has(i) ? 'disabled style="opacity:.4;text-decoration:line-through"' : ''}>${h}</button>`).join('')}</div><div class="${pakaiUlt ? 'dua' : ''}" style="display:${pakaiUlt ? 'grid' : 'contents'}"><button class="play ok" type="button">${tombol}</button>${pakaiUlt ? '<button class="play ult" type="button">ULTIMATE</button>' : ''}</div>`;
      const ok = this.isi.querySelector('.ok'), u = this.isi.querySelector('.ult'), segar = () => { this.isi.querySelectorAll('.opsi button').forEach((b, i) => b.classList.toggle('pilih', i === n)); ok.disabled = n < 0; if (u) u.disabled = n < 0 || u.dataset.tutup; }; segar();
      if (this.isi.scrollHeight > this.isi.clientHeight + 1) this.isi.querySelectorAll('.ket').forEach(e => e.remove());   // panel sempit: keterangan tambahan dilepas
      this.isi.querySelector('.opsi').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { n = +b.dataset.i; segar(); } };
      const selesai = x => { if (n >= 0) { this.kunci(); res({ i: n, ult: x }); } }; ok.onclick = () => selesai(false); if (u) u.onclick = () => { if (ult()) selesai(true); else { u.dataset.tutup = 1; u.disabled = true; u.textContent = 'Dipakai teman'; } };
    });
  }
  tombol(judul, html, L) {   // L: [[tulisan, nilai]]
    return new Promise(res => { this.isi.innerHTML = `<p class="judulS">${judul}</p><div class="cerita">${html}</div><div class="ruang"></div><div class="${L.length > 1 ? 'dua' : ''}" ${L.length > 1 ? '' : 'style="display:contents"'}>${L.map(([t], i) => `<button class="play" type="button" data-i="${i}">${t}</button>`).join('')}</div>`; this.isi.querySelectorAll('.play').forEach(b => { b.onclick = () => { this.kunci(); res(L[+b.dataset.i][1]); }; }); });
  }
  /* Hitung cepat dengan waktu sendiri. Hasil: benar atau tidak. */
  hitung({ judul, op, soal, waktu, ket = '', tiap, tanpaKombo }) {
    return new Promise(res => {
      const q = soal || soalQte(op), t0 = G.t, batas = waktu * G.tingkat.waktu * 1000;
      this.isi.innerHTML = `<p class="judulS">${judul}</p><div class="soal">${q.teks}</div><div class="waktu"><i></i></div><div class="jawab" style="grid-template-columns:1fr 1fr">${q.opts.map((v, j) => `<button type="button" data-j="${j}">${angka(v)}</button>`).join('')}</div><p class="umpan">${ket}</p>`; this.q = q;
      const w = this.isi.querySelector('.waktu i'), jawab = j => {
        this.jam = null; const benar = j >= 0 && q.opts[j] === q.ans; this.p.stat[benar ? 'hitungBenar' : 'hitungSalah']++; if (!tanpaKombo) kombo(this.p, benar ? COMBAT.kombo.hitungBenar : COMBAT.kombo.hitungSalah);
        this.isi.querySelectorAll('.jawab button').forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.ans) b.classList.add('ok'); else if (k === j) b.classList.add('no'); }); this.umpan(benar ? '✓ Benar!' : (j < 0 ? 'Waktu habis. ' : '') + q.why, benar ? 'benar' : 'salah'); res(benar);
      };
      this.isi.querySelector('.jawab').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) jawab(+b.dataset.j); };
      this.jam = () => { const u = Math.min(1, (G.t - t0) / batas); w.style.width = (1 - u) * 100 + '%'; if (tiap) tiap(u); if (u >= 1) jawab(-1); };
    });
  }
}
const teksSemua = (judul, html = '') => P.forEach(p => p.panel.teks(judul, p.lutut ? LUTUT : html));
const LUTUT = 'Kamu berlutut. Jawab persamaan berikutnya dengan tepat untuk bangkit.';
function kombo(p, beda) { if (G.fase === 'frenzy') return; p.kombo = Math.min(COMBAT.kombo.maks, Math.max(0, p.kombo + beda)); p.panel.segar(); }

/* =====================================================================  GAMBAR  ===================================================================== */
const LEBAR = () => N > 2 ? 19.4 : 13.6;
ukur = () => {
  const r = cv.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; const a = r.width / r.height, dpr = Math.min(2, window.devicePixelRatio || 1);
  VW = Math.max(LEBAR(), 7 * a); VH = VW / a; WR = Math.round(VW * U); HR = Math.round(VH * U); m = Math.min(2, Math.max(1, Math.ceil(r.width * dpr / WR - 0.2))); cv.width = WR * m; cv.height = HR * m; KC = WR / r.width; padL = (VW - 10.8) / 2 * U; padB = Math.min(1.9, (VH - 7) * 0.3) * U;
};
const pusatKamera = x => { G.kamT = x - 5.4; };
const gridSolo = grid;
/* Angka dan garis di antara kedua sisi disembunyikan saat Mirror Volley: G.sembunyi = [a, b]. */
grid = () => {
  const s = G.sembunyi; if (!s) return gridSolo(); if (G.gridA < 0.02) return; const luar = x => x <= s[0] || x >= s[1]; g.save(); g.globalAlpha = G.gridA; const xa = Math.ceil(G.kam + 5.4 - VW / 2), xb = Math.floor(G.kam + 5.4 + VW / 2);
  g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); for (let x = xa; x <= xb; x++) if (luar(x)) { const X = Math.round(SX(x)) + 0.5; g.moveTo(X, 0); g.lineTo(X, HR); } g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(0, SY(0)); g.lineTo(WR, SY(0)); g.stroke(); g.font = huruf(11); g.fillStyle = '#dde3f2'; g.strokeStyle = 'rgba(10,14,30,.8)'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'top';
  for (let x = xa; x <= xb; x++) { const t = luar(x) ? T(x) : '?'; g.strokeText(t, SX(x), SY(0) + 4); g.fillText(t, SX(x), SY(0) + 4); } g.restore();
};
/* Batu ikut tersembunyi bila (0, 0) ada di antara kedua sisi, karena letaknya membocorkan jawaban Mirror Volley. */
let batuA = 1; const oBatuSolo = oBatu; oBatu = () => ({ ...oBatuSolo(), alpha: batuA });
const batuTersembunyi = () => { const s = G.sembunyi; return !!s && s[0] < 0 && s[1] > 0; };
/* Tiap pendekar punya Busur Parabola sendiri, diam selama pemiliknya menghitung cepat. */
gambarGear = () => { for (const p of P) p.gear.gambar(g, p.h, { t: G.t, SX, SY, tenang: !!p.panel.jam, batas: [0, WR] }); };
const gambarRajaSolo = gambarRaja;
gambarRaja = () => {
  if (B.aktif) { const f = frame(B); tempel(B.s, f, B.x, B.y, { arah: B.arah }); if (!sulit()) tempel(B.s, f, B.x, B.y, { arah: B.arah, warna: '#1c1238', alpha: 0.78 }); }
  gambarRajaSolo();
  for (const p of P) { const h = p.h, f = frame(h); if (p.aura) tempel('aura' + p.aura, Math.floor(G.t / 80) % 4, h.x, h.y); tempel(h.s, f, h.x, h.y, { arah: h.arah }); if (h.putih > G.t) tempel(h.s, f, h.x, h.y, { arah: h.arah, warna: '#fff' }); }
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = huruf(15); g.lineWidth = 4; g.strokeStyle = 'rgba(10,14,30,.85)'; g.lineJoin = 'round'; for (const p of P) { const X = SX(p.h.x), Y = SY(p.h.y + 1.95); g.strokeText(p.tanda, X, Y); g.fillStyle = p.warna; g.fillText(p.tanda, X, Y); } g.restore();
};
/* ---------- Jam ---------- */
function maju(dt) {
  langkah(dt); batuA = dekati(batuA, batuTersembunyi() ? 0 : 1, dt, 90); for (const [i, p] of P.entries()) { if (p.panel.jam) p.panel.jam(); const h = p.h; batuAsal.lewati(h.x, G.t, i + 1); if (h.jejak && G.t - (h.jejakT || 0) > 45) { h.jejakT = G.t; G.bekas.push({ s: h.s, f: frame(h), x: h.x, y: h.y, arah: h.arah, t0: G.t, warna: p.warna }); } }
}

/* =====================================================================  NYAWA DAN GERAK  ===================================================================== */
const siaga = p => { if (p.lutut) pose(p.h, 'terhempas', 4); else pose(p.h, 'diam', [0, 1, 2, 3], 230, true); };
function siagaRaja() {
  if (G.fase === 'crossbow') { pose(R, 'xbow', [0, 1], 420, true); } else pose(R, G.fase === 'frenzy' ? 'amuk' : 'siaga', 0, 200, false, true);
}
function segarRaja() { el('main').classList.toggle('frenzy', G.fase === 'frenzy'); el('hpRaja').style.width = Math.max(0, R.hp) / R.penuh * 100 + '%'; el('tRaja').textContent = G.fase === 'frenzy' ? 'Dikuasai crystal' : `Werewolf King ${Math.max(0, Math.round(R.hp))}`; }
function lukaiRaja(n, batas = 0, x = R.x, y = 2.9) { n = Math.min(Math.round(n), R.hp - batas); if (n > 0) { R.hp -= n; angkaTerbang(x + (Math.random() - 0.5), y + Math.random() * 0.5, '−' + n, '#ffe45c'); segarRaja(); } R.putih = G.t + 90; goyang(160, 4); }
async function lukaiHero(p, dasar, dorong = 0, sisa = 0) {   // sisa = nyawa terendah (Crossed Finish tidak menjatuhkan siapa pun)
  if (p.lutut) return; const h = p.h, n = Math.max(1, Math.round(dasar * G.tingkat.damageRaja)); p.hp = Math.max(sisa, p.hp - n); p.panel.segar(); pose(h, 'pkena', [0, 1, 2, 3, 4, 5, 6], 75); h.putih = G.t + 120; goyang(200, 4); angkaTerbang(h.x, 1.7 + h.y, '−' + n, '#ff8a7a');
  const x = h.x, y = h.y; await gerak(y > 0.1 ? 620 : 420, u => { h.x = x + dorong * u; if (y > 0.1) h.y = y * (1 - u * u); }, keluar); h.y = 0; if (p.hp <= 0) { p.lutut = true; p.panel.segar(); } siaga(p); if (P.every(q => q.lutut)) { await tunggu(900); throw new Bubar(); }
}
async function hempas(p, x) {   // shockwave mendorong tanpa damage
  const h = p.h, a = h.x, d = Math.abs(x - a); if (d < 0.05) { pose(h, 'terhempas', [3, 5], 170); debu(a); await tunggu(340); siaga(p); return; }
  h.arah = -arahKe(a, x); pose(h, 'terhempas', [0, 1], 90); let seret = false; await gerak(420 + d * 80, u => { h.x = lerp(a, x, u); h.y = u < 0.6 ? (0.45 + d * 0.1) * Math.sin(Math.PI * u / 0.6) : 0; if (u >= 0.6 && !seret) { seret = true; pose(h, 'terhempas', [2, 3], 70); debu(h.x); } }, keluar);
  h.x = x; h.y = 0; pose(h, 'terhempas', 5); await tunggu(130); siaga(p);
}
async function dash(p, x, jenis = 'dashMaju') { const h = p.h, a = h.x, d = Math.abs(x - a); if (d < 0.05) return; h.arah = arahKe(a, x); pose(h, jenis, jenis === 'dashMaju' ? 1 : 0); debu(a, { skala: 0.8 }); h.jejak = true; await gerak(130 + d * 45, u => { h.x = lerp(a, x, u); }, keluar); h.x = x; h.jejak = false; }
async function mundur(p, x) { const h = p.h, a = h.x, d = Math.abs(x - a); pose(h, 'mundurP', [1, 2], 50); debu(a, { skala: 0.8 }); h.jejak = true; await gerak(230 + d * 55, u => { h.x = lerp(a, x, u); h.y = 0.3 * Math.sin(Math.PI * u); }, keluar); h.y = 0; h.jejak = false; pose(h, 'mundurP', 3); await tunggu(170); siaga(p); }
async function lolos(p, tinggi = 1, ms = 520, dx = 0) { const h = p.h, a = h.x; pose(h, 'lolos', [1, 2, 3, 4, 5, 6], ms / 6); await gerak(ms, u => { h.y = tinggi * Math.sin(Math.PI * u); h.x = a + dx * u; }); h.y = 0; siaga(p); }
function shockwave(x, kuat = 1) {
  goyang(300, 4 + 2 * kuat); debu(x, { skala: 1.2 + 0.3 * kuat }); fx('gkejut', [0, 1], 60, x, 0, { skala: kuat });
  G.fx.push({ t0: G.t + 100, d: 700, belakang: true, gambar: u => { if (u < 0) return; const v = 1 - (1 - u) ** 1.7, f = u > 0.86 ? 9 : u > 0.72 ? 8 : 4 + Math.floor((G.t / 70) % 4); for (const s of [-1, 1]) tempel('gkejut', f, x + s * (0.7 + 5 * v), 0, { arah: s, skala: kuat * (1 - 0.35 * u), alpha: Math.min(1, (1 - u) * 5) }); } });
}
const UDARA = { crossbow: ['xbow', 11, 12, 11], cakar: ['terjang', 0, 2, 3], frenzy: ['fterjang', 0, 3, 3] };
async function lompatRaja(ke, { tinggi = 3.4, tempat = null, kuat = 1 } = {}) {   // tempat: Map pemain → x tujuan; shockwave melempar mereka ke sana
  const a = R.x, d = Math.abs(ke - a), [s, siap, udara, darat] = UDARA[G.fase]; if (d > 0.1) R.arah = arahKe(a, ke); pose(R, s, siap); await tunggu(260); pose(R, s, udara); debu(a); R.jejak = true;
  await gerak(460 + d * 40, u => { R.x = lerp(a, ke, u); R.y = tinggi * Math.sin(Math.PI * u); }); R.x = ke; R.y = 0; R.jejak = false; pose(R, s, darat); shockwave(ke, kuat); if (tempat) await semua([...tempat], ([p, x]) => hempas(p, x)); else await tunggu(260); siagaRaja();
}
/* Pendekar terbang mengikuti persamaan pilihannya sampai ke; sampai < 1 = terhenti di tengah. */
async function terbang(p, o, ke, { ms, sampai = 1, meteor = false, tiap } = {}) {
  const f = fungsi(o), h = p.h, a = h.x; h.arah = arahKe(a, ke); debu(a); if (!meteor) pose(h, 'tebasLompat', [1, 2, 3], ms * 0.2); let n = -1;
  await gerak(ms * sampai, u => { u *= sampai; h.x = lerp(a, ke, u); h.y = Math.max(0, f(h.x)); if (meteor) { let k = 0; while (k < 6 && u >= METEOR.ganti[k + 1]) k++; if (k !== n) { n = k; pose(h, 'meteor', k); } } else if (u > 0.78 && n < 0) { n = 1; pose(h, 'tebasLompat', 5); } if (tiap) tiap(u); }); if (sampai === 1) { h.y = 0; debu(ke); }
}
async function lukis(k, ms = 450) { k.u = 0; G.kurva.push(k); await gerak(ms, u => { k.u = u; }, halus); return k; }
const lintasan = (p, V, o) => ({ fn: fungsi(o), dari: V.r === o[1] || V.j != null ? o[1] : V.p, ke: o[2], warna: p.warna, p });
function titikTanah(L) { const M = new Map(); for (const t of L) M.set(t.x, t); G.titik = [...M.values()]; }

/* =====================================================================  PILIH → COCOKKAN → JALANKAN → LIHAT LINTASANNYA  ===================================================================== */
/* L: [{ p, V, judul, titik, ket, ult, buang }], buang = banyak pengecoh yang dihilangkan. Hasil disimpan di tiap L: i (0 = tepat), o (persamaan), ult. */
async function tanyaBersama(L) {
  const bantu = salahBeruntun >= CO.bantuanSetelahSalah; if (bantu) salahBeruntun = 0;
  for (const l of L) { l.urut = acak(l.V.opsi.map((_, i) => i)); for (let n = Math.max(bantu ? 1 : 0, l.buang || 0); n > 0; n--) { const b = l.urut.find(i => i); l.urut = l.urut.filter(i => i !== b); } if (robot) l.p.panel.tepat = l.urut.indexOf(0); }
  let dipakaiUlt = null; const pilih = async (l, awal) => {
    const h = await l.p.panel.pilih({ ...l, umpan: '', awal, daftar: l.urut.map((i, n) => `<span class="h">${'ABCD'[n]}</span>${rumus(...l.V.opsi[i])}`), ult: l.ult && l.p.kombo >= COMBAT.kombo.maks && !l.p.lutut ? () => !dipakaiUlt || dipakaiUlt === l.p : null });
    l.i = l.urut[h.i]; l.n = h.i; l.o = l.V.opsi[l.i]; if (h.ult) dipakaiUlt = l.p; else if (dipakaiUlt === l.p) dipakaiUlt = null; l.pakaiUlt = h.ult;
  };
  P.filter(p => !L.some(l => l.p === p)).forEach(p => p.panel.teks('Menahan raja', 'Temanmu sedang menghitung ulang. Bantu dia mencari jawabannya.'));
  await semua(L, async l => { await pilih(l, -1); if (L.length > 1) l.p.panel.teks('Siap!', 'Menunggu teman memilih…'); });
  // Cocokkan: semua lintasan digambar bersama, tanpa memberi tahu mana yang benar
  const K = new Map(); const gambarUlang = async l => { const lama = K.get(l), k = lintasan(l.p, l.V, l.o); if (lama) G.kurva = G.kurva.filter(q => q !== lama); K.set(l, k); await lukis(k); }; await semua(L, gambarUlang); banner(L.length > 1 ? 'Cocokkan lintasan kalian' : 'Periksa lintasanmu');
  await semua(L, async l => {
    for (let sisa = CO.gantiPilihan; ;) {
      const L_ = [['Jalankan', true]]; if (sisa > 0) L_.unshift(['Ganti', false]);
      if (await l.p.panel.tombol('Cocokkan', `${rumus(...l.o)}<br>${l.cocok || 'Apakah lintasan kalian saling cocok?'}`, L_)) break;
      sisa--; const dulu = l.i; await pilih(l, l.n); if (l.i !== dulu) { l.p.stat.diganti++; if (!l.i) l.p.stat.gantiJadiBenar++; } await gambarUlang(l);
    } l.p.panel.teks('Siap!', 'Menunggu teman…');
  });
  for (const l of L) { l.p.stat[l.i ? 'persamaanSalah' : 'persamaanBenar']++; if (l.pakaiUlt) { if (l.i) { l.p.kombo = COMBAT.kombo.ultimateGagal; l.p.panel.segar(); } } else kombo(l.p, l.i ? COMBAT.kombo.persamaanSalah : COMBAT.kombo.persamaanBenar);
    l.bangkit = l.p.lutut && !l.i; l.lutut = l.p.lutut && !!l.i; if (l.bangkit) { l.p.lutut = false; l.p.hp = CO.nyawaBangkit; l.p.panel.segar(); siaga(l.p); banner('Bangkit!'); kilau(l.p.h.x, 1, 1.4); } }
  salahBeruntun = L.every(l => l.i) ? salahBeruntun + 1 : 0; G.sembunyi = null; L.forEach(l => { l.k = K.get(l); }); return L;
}
/* Yang salah melihat lintasan yang tepat (hijau) sampai menekan Lanjut. */
async function jelaskan(L, alasan) {
  const S = L.filter(l => l.i); if (!S.length) return; G.kurva = G.kurva.filter(k => S.some(l => l.k === k)); L.filter(l => !l.i).forEach(l => l.p.panel.teks('✓ Tepat', 'Bantu temanmu membaca lintasannya.', 'benar'));
  for (const l of S) { l.k.warna = '#ff786e'; lukis({ ...lintasan(l.p, l.V, l.V.opsi[0]), warna: '#78e678' }); } await semua(S, async l => { await l.p.panel.tombol('Lihat lintasannya', `${alasan(l.V, l.o)}<br>Jawaban tepat: ${rumus(...l.V.opsi[0])}`, [['Lanjut', true]]); l.p.panel.teks('Bersiap…', 'Menunggu teman…'); });
}
const bersih = () => { G.lorong = []; G.kurva = []; G.titik = []; G.bola = []; G.rune = null; G.runes = null; G.sembunyi = null; };
/* Beberapa titik emas sekaligus (4 pemain: dua gelombang). */
const gambarTitikSolo = gambarTitik; gambarTitik = () => { const r = G.rune; if (G.runes) for (const q of G.runes) { G.rune = q; const t = G.titik; G.titik = []; gambarTitikSolo(); G.titik = t; } G.rune = r; gambarTitikSolo(); };

/* =====================================================================  FASE CROSSBOW: MIRROR VOLLEY  ===================================================================== */
const diAtasRaja = () => [R.x, 3.55 + (R.y || 0) * 0.45];
const urutSisi = L => L.slice().sort((a, b) => a.urut - b.urut);   // luar dulu
function posisiSisi(c, dalam_, luar) { const M = new Map(); for (const s of [-1, 1]) { const L = urutSisi(P.filter(p => p.sisi === s)); L.forEach((p, i) => M.set(p, c + s * (L.length > 1 && i === 0 ? luar : dalam_))); } return M; }
async function mirrorVolley(pertama) {
  const C = SR.crimsonVolley, batas = R.nyawaCakar; let c; do c = rnd(-2, 3); while (c === R.x && !pertama); const D = N > 2 ? 4 : acakDari([4, 5]), tempat = posisiSisi(c, D, D + 2);
  teksSemua('Mirror Volley', 'Raja melompat ke tengah kalian…'); if (!pertama) await semua(tegak(P), p => dash(p, c + p.sisi * (p.urut || N < 3 ? 2.4 : 3.6))); const M = [...tempat.values()]; G.sembunyi = [Math.max(...M.filter(x => x < c)), Math.min(...M.filter(x => x > c))];   // sejak raja melompat, supaya letaknya tidak terbaca dari lantai
  pusatKamera(c); await lompatRaja(c, { tempat }); P.forEach(p => { p.h.arah = -p.sisi; siaga(p); });
  await huntersMark(); banner('Mirror Volley'); G.kristal.ikut = () => [c, 0.05]; await tunggu(500);
  const L = P.map(p => { const x = tempat.get(p), dalam_ = Math.abs(x - c), pasangan = P.find(q => q.sisi !== p.sisi && Math.abs(tempat.get(q) - c) === dalam_), a = p.aV = acakDari(VOLLEY_A[dalam_]); return { p, V: susunMirror(x, c, a, -p.sisi), judul: 'Di mana raja?', cocok: 'Semua lintasan harus bertemu di raja.',
    titik: `Kamu di <b>x = ${T(x)}</b>. Raja tepat di tengah ${pasangan ? `kamu dan ${pasangan.nama}` : P.filter(q => q !== p).map(q => q.nama).join(' dan ')}.`, ket: 'Tanyakan posisi temanmu, lalu cari titik tengahnya.' }; });
  G.y0T = L.some(l => l.V.opsi[0][0] > 0) && padB < U ? -2.3 : -0.9; await tanyaBersama(L); titikTanah([...M.map(x => ({ x, warna: '#7fd0ff' })), { x: c, warna: '#ff5a50' }]);
  await semua(L, async l => { if (l.lutut) return l.p.panel.teks('Berlutut', LUTUT); await bolaVolley(l, batas); });
  G.kristal.ikut = diAtasRaja; await jelaskan(L, (V, o) => ALASAN_COOP[o[3]](V, o)); bersih(); G.y0T = -0.9; siagaRaja(); await tunggu(350);
}
async function huntersMark() {
  const C = SR.huntersMark, L = tegak(P); banner(C.nama); pose(R, 'xbow', [2, 3], 260); P.filter(p => p.lutut).forEach(p => p.panel.teks('Berlutut', LUTUT));
  const H_ = await semua(L, p => p.panel.hitung({ judul: `${C.nama}: hindari panah!`, op: acak(C.operasi)[0], waktu: C.waktu, ket: 'Raja membidik titik di kakimu.' })); pose(R, 'xbow', [4, 5, 6, 7, 8], 60);
  await semua(L, async (p, i) => { p = L[i]; const x0 = R.x + p.sisi * 1.4, x1 = p.h.x, b = { t0: G.t, d: 230, gambar: u => tempel('efx', Math.floor(G.t / 90) % 4, lerp(x0, x1, u), 1.6 * (1 - u) + 0.1, { putar: Math.atan2(1.6, (x1 - x0)) }) }; G.fx.push(b); const aksi = H_[i] ? lolos(p, 1.1) : null; await tunggu(230); debu(x1); if (aksi) await aksi; else await lukaiHero(p, C.damage); });
  await tunggu(H_.every(Boolean) ? 300 : 1200); pose(R, 'xbow', [9, 10], 420, true);
}
async function bolaVolley(l, batas) {
  const { p, V } = l, C = SR.crimsonVolley, A = SC.arcReturn, h = p.h, s = V.s, f = fungsi(V.opsi[0]), warna = l.i ? '#ff786e' : p.warna; let xk = V.p, kembali = 0; while (Math.abs(f(xk)) < 0.5) xk += s * 0.01; pose(h, 'tangkis', 0);
  for (let n = 0; n < CO.bolaPerPemain; n++) {
    await tunggu(300); const b = { fn: f, x: V.r, arah: -s }; G.bola.push(b); let q = 0; const jalan = u => { b.x = lerp(V.r, xk, u); };
    const benar = await p.panel.hitung({ judul: `${C.nama} ${n + 1}/${CO.bolaPerPemain}: tangkis!`, op: C.operasi[(n + 1) % C.operasi.length === 2 ? 0 : (n + 1) % 2], waktu: C.waktu, tiap: u => { q = 0.86 * (1 - (1 - u) ** 2.6); jalan(q); } }), q0 = q;
    await gerak(120 + 300 * (1 - q0), u => jalan(lerp(q0, 1, u))); G.bola = G.bola.filter(k => k !== b);
    if (!benar) { await lukaiHero(p, C.damage); if (p.lutut) return; await tunggu(1000); pose(h, 'tangkis', 0); continue; }
    pose(h, 'tangkis', [1, 2, 3], 110); fx('efx', [8, 9, 10, 11], 55, xk, f(xk));
    if (!l.i) { const k = { fn: f, x: xk, arah: s }; G.bola.push(k); await gerak(300 + 60 * Math.abs(V.r - V.p), u => { k.x = lerp(xk, V.r - s * 0.3, u); }); G.bola = G.bola.filter(z => z !== k); kembali++; fx('bola', [5, 6, 7], 90, V.r, 0.9); pose(R, 'xbow', 13); lukaiRaja(A.damage + (kembali === CO.bolaPerPemain ? A.bonusSemua : 0), batas); }
    else { p.panel.umpan('✓ Tertangkis, tetapi bola mengikuti persamaan pilihanmu.', 'benar'); const gn = fungsi(l.o), xa = V.p + arahKe(V.p, l.o[2]) * 0.12, k = { fn: gn, x: xa, arah: arahKe(xa, l.o[2]) }; G.bola.push(k); await gerak(400 + 60 * Math.abs(l.o[2] - V.p), u => { k.x = lerp(xa, l.o[2], u); }); G.bola = G.bola.filter(z => z !== k); fx('bola', [5, 6, 7], 90, l.o[2], 0); }
    await tunggu(250); pose(h, 'tangkis', 0);
  }
  siaga(p); p.panel.teks(l.i ? 'Bola tidak kembali' : 'Bola kembali ke raja!', 'Menunggu teman…', l.i ? 'salah' : 'benar');
}
async function pergantian() {   // crossbow dibuang, permata menancap di tangan
  teksSemua('Raja murka', 'Ia membuang crossbow-nya…'); G.gridT = 0; pose(R, 'xbow', 13); goyang(300, 3); await tunggu(500); for (let i = 0; i < 2; i++) { G.kecil.push({ x: R.x, y: 2.05, ikut: true }); await tunggu(160); }
  R.arah = 1; pose(R, 'xbow', 15); await tunggu(300); pose(R, 'xbow', 17); const X = G.xbow = { s: 'xkosong', f: 0, x: R.x + 1.7, y: 2.2, putar: 0 }, x0 = X.x, x1 = X_CROSSBOW; await gerak(760, u => { X.x = lerp(x0, x1, u); X.y = lerp(2.2, 0.55, u) + 2.1 * Math.sin(Math.PI * u); X.putar = u * 13; }); Object.assign(X, { s: 'rebah', y: 0, putar: null }); debu(x1);
  R.arah = -1; pose(R, 'xbow', 18); const k = G.kristal; k.ikut = () => [R.x + 57 / U, 112 / U]; await tunggu(600); k.ikut = null; const a = [k.x, k.y]; await gerak(110, u => { k.x = lerp(a[0], R.x + 56 / U, u); k.y = lerp(a[1], 61 / U, u); }); G.kristal = null; G.fase = 'cakar'; siagaRaja(); fx('efx', [8, 9, 10, 11], 80, R.x + 1.1, 1.2, { skala: 1.4 }); goyang(420, 6); batuAsal.goyahkan(G.t, 1300, 0.6); G.merahT = 1; G.gridT = 1; await tunggu(1400);
}
async function faseCrossbow() { for (let n = 0; R.hp > R.nyawaCakar; n++) await mirrorVolley(!n); await pergantian(); }

/* =====================================================================  FASE CAKAR  ===================================================================== */
/* --- 1. Shadow Twin --- */
async function shadowTwin() {
  const C = SR.savageLunge, W = acakDari(TWIN[N > 2 ? 4 : 2]), c = rnd(-1, 2), tempat = posisiSisi(c, W.D[0], W.D[1]), asli = Math.random() < 0.5 ? -1 : 1; teksSemua('Shadow Twin', 'Raja melompat ke tengah kalian…'); pusatKamera(c);
  await lompatRaja(c, { tempat }); P.forEach(p => { p.h.arah = -p.sisi; siaga(p); }); banner('Shadow Twin'); Object.assign(B, { aktif: true, x: c, y: 0, arah: -asli }); R.arah = asli; pose(R, 'terjang', 0); pose(B, 'terjang', 0); await gerak(420, u => { B.x = c - asli * 0.5 * u; R.x = c + asli * 0.5 * u; }, halus);
  const K = [-1, 1].map(s => ({ fn: x => W.a * (x - c) * (x - c - s * W.L), dari: c, ke: c + s * W.L, warna: s === asli || sulit() ? '#ff6a5a' : '#a98cff', u: 0 })); G.kurva = K; titikTanah([{ x: c, warna: '#ff5a50' }, ...[...tempat.values()].map(x => ({ x, warna: '#7fd0ff' })), { x: c - W.L, warna: '#e8c040', tanya: true }, { x: c + W.L, warna: '#e8c040', tanya: true }]); await gerak(650, u => K.forEach(k => { k.u = u; }), halus);
  const L = P.map(p => { const x = tempat.get(p), D = Math.abs(x - c), V = susunTerjang({ D, jatuh: W.L - D, a: W.a }, x, -p.sisi); return { p, V, judul: 'Baca lompatannya', cocok: 'Kedua lompatan mulai dari tempat raja. Sudah sama?', titik: `raja <b>(${T(c)}, 0)</b> · kamu <b>(${T(x)}, 0)</b> · mendarat <b>${W.L - D} satuan</b> di belakangmu`, ket: p.sisi === asli || sulit() ? 'Pilih persamaan lompatan yang melewatimu.' : 'Bayangan melompat ke arahmu. Pilih persamaannya.' }; });
  await tanyaBersama(L); const tunjuk = sulit() ? await cariAsli(W, c, asli) : new Map(); G.titik = []; teksSemua('Shadow Twin', 'Tangkis!'); tegak(P).forEach(p => pose(p.h, 'tangkis', 0));
  const ms = 620 + W.L * 85, tinggiDi = x => Math.max(0, W.a * (x - c) * (x - c - arahKe(c, x) * W.L));
  const lompat = async (o, s) => {
    pose(o, 'terjang', [1, 2], 90); debu(c); const sudah = new Set(), luka = [], x0 = o.x; let kena = false;
    await gerak(ms, u => { const x = lerp(c, c + s * W.L, u); o.x = u < 0.15 ? lerp(x0, x, u / 0.15) : x; o.y = tinggiDi(x); if (u > 0.6 && !kena) pose(o, 'terjang', 3);
      for (const l of L) if (l.p.sisi === s && !sudah.has(l) && (x - l.V.h) * s > -0.7) { sudah.add(l); if (l.lutut || l.p.lutut) continue; if (!l.i) { kena = true; pose(l.p.h, 'tangkis', [1, 2, 3], 120); const h = l.p.h; luka.push(gerak(520, v => { h.y = 1.2 * Math.sin(Math.PI * v); }).then(() => { h.y = 0; siaga(l.p); })); fx('efx', [8, 9, 10, 11], 70, l.V.h, 2, { skala: 1.5 }); pose(o, 'kena', 1); lukaiRaja(SC.shadowTwin.damage * (tunjuk.get(l.p) === false ? CO.salahMenunjukAsli : 1), 0, x); } else { fx('efc', [0, 1, 2, 3], 60, l.V.h, 1); luka.push(lukaiHero(l.p, C.damage).catch(e => e)); } } });
    o.y = 0; debu(o.x, { skala: 1.2 }); goyang(200, 4); if (kena) pose(o, 'kena', 2); else pose(o, 'darat', [0, 1], 130); for (const e of await Promise.all(luka)) if (e instanceof Error) throw e;
  };
  await Promise.all([lompat(R, asli), lompat(B, -asli)]); await tunggu(420); fx('efx', [8, 9, 10, 11], 90, B.x, 1.2, { skala: 2 }); B.aktif = false;
  await jelaskan(L, (V, o) => ALASAN_COOP[o[3]](V, o)); bersih(); if (R.hp > 0) siagaRaja(); await tunggu(300);
}
async function cariAsli(W, c, asli) {   // Sulit: yang asli melewati titik cahaya, bayangan meleset 1 satuan
  const M = new Map([-1, 1].map(s => [s, titikCahaya(W, c, s, s === asli)])); G.runes = [...M.values()].map(titik => ({ titik })); G.kurva = []; banner('Mana raja yang asli?'); const hasil = new Map();
  await semua(P, async p => { const [x, y] = M.get(p.sisi), benar = p.sisi === asli; if (robot) p.panel.tepat = benar ? 0 : 1; const { i } = await p.panel.pilih({ judul: 'Raja asli atau bayangan?', titik: `Titik cahaya di sisimu: <b>(${T(x)}, ${y})</b>`, ket: 'Masukkan x ke persamaan lompatan. Raja asli melewati titik itu, bayangan meleset.', daftar: ['Lewat: ini raja asli', 'Meleset: ini bayangan'] }); hasil.set(p, (i === 0) === benar); p.stat[(i === 0) === benar ? 'asliBenar' : 'asliSalah']++; const yB = W.a * (x - c) * (x - c - p.sisi * W.L); p.panel.teks((i === 0) === benar ? '✓ Tepat' : 'Terbalik', `f(${T(x)}) = ${angka(yB)}, titiknya setinggi ${y}, jadi di sisimu ${benar ? 'raja asli' : 'bayangan'}.`, (i === 0) === benar ? 'benar' : 'salah'); });
  await tunggu(2600); G.runes = null; return hasil;
}
/* --- 2. Rending Claw + Gem Crusher: satu sisi menghindar, sisi lain menebas, lalu bertukar --- */
async function rendingClaw() {
  const giliran = acak([-1, 1]); for (const s of giliran) {
    if (R.hp <= 0) return; const sasaran = tegak(P.filter(p => p.sisi === s)), penebas = tegak(P.filter(p => p.sisi !== s)); if (!sasaran.length && !penebas.length) continue;
    const depan = P.filter(p => p.sisi === s).map(p => p.h.x), xs = s < 0 ? Math.max(...depan) : Math.min(...depan); teksSemua('Rending Claw', 'Raja memilih sasaran…'); pusatKamera(xs - s * 2.5); await lompatRaja(xs - s * 2.6, { tinggi: 1.4, kuat: 0.7 }); R.arah = s; siagaRaja(); await semua(penebas, (p, i) => dash(p, R.x - s * (2.3 + i * 0.9))); penebas.forEach(p => { p.h.arah = s; siaga(p); });
    for (const [n, C, sp] of [[0, SR.rendingClaw, 'cakar1'], [1, SR.gemCrusher, 'hantam']]) {
      if (R.hp <= 0) return; banner(C.nama); pose(R, sp, 0); const A = SR.risingSlash, menghindar = tegak(sasaran);
      const [hh, ht] = await Promise.all([semua(menghindar, p => p.panel.hitung({ judul: `Hindar ${n + 1}/2: ${C.nama}`, op: '−', waktu: C.waktu, ket: 'Raja menyerangmu. Temanmu menebas dari belakang.' })), semua(tegak(penebas), p => p.panel.hitung({ judul: `Serang ${n + 1}/2: ${A.nama}`, op: '×', waktu: A.waktu, ket: 'Raja sibuk dengan temanmu. Tebas punggungnya!' }))]);
      pose(R, sp, [1, 2, 3], 100); fx('efc', [0, 1, 2, 3], 60, R.x + s * 2, 1, { arah: s }); if (n) shockwave(R.x + s * 2.2, 0.8);
      await Promise.all([semua(menghindar, async (p, _) => { const ok = hh[menghindar.indexOf(p)]; if (ok) await lolos(p, n ? 1.6 : 1.1, 560); else await lukaiHero(p, C.damage); }),
        semua(tegak(penebas), async p => { const ok = ht[penebas.indexOf(p)], x = p.h.x; pose(p.h, 'dashTebas', [0, 1, 2], 110); await gerak(200, u => { p.h.x = x + s * 0.7 * u; }); if (ok) { fx('efx', [8, 9, 10, 11], 55, R.x - s * 0.7, 1.3, { skala: 1.2 }); lukaiRaja(SC.risingSlash.damage); } else fx('efx', [4, 5, 4], 60, R.x - s, 1.1); await tunggu(260); await gerak(180, u => { p.h.x = x + s * 0.7 * (1 - u); }); siaga(p); })]);
      await tunggu(hh.every(Boolean) && ht.every(Boolean) ? 350 : 1300); if (R.hp > 0) siagaRaja();
    }
  }
}
/* --- 3. Crescent Claw bersama: titik emas dan tempat mendarat sama, pijakan berbeda --- */
async function crescentClaw() {
  const C = SR.crescentClaw, J = 2, dua = N > 2, W = acakDari(SABIT.filter(w => w.r <= (dua ? 6 : 8) && (!P.some(p => p.kombo >= COMBAT.kombo.maks) || (w.t * 2 !== w.r && (w.t - w.g) * 2 !== w.r - w.g)))), tempat = new Map(), grup = []; let c;
  if (dua) { c = rnd(0, 1); for (const s of [-1, 1]) { const L = urutSisi(P.filter(p => p.sisi === s)), x0 = c + s * (J + W.r); L.forEach((p, i) => tempat.set(p, L.length > 1 && i ? x0 - s * W.g : x0)); grup.push({ s: -s, L, x0 }); } }
  else { const s = Math.random() < 0.5 ? 1 : -1, x0 = s > 0 ? rnd(-6, -3) : rnd(3, 6); c = x0 + s * (W.r + J); const L = acak(P); L.forEach((p, i) => tempat.set(p, i ? x0 + s * W.g : x0)); grup.push({ s, L, x0 }); }
  teksSemua(C.nama, 'Raja mengumpulkan tenaga di cakarnya…'); pusatKamera(dua ? c : c - grup[0].s * ((W.r + J) / 2 - 0.5)); await lompatRaja(c, { tempat }); if (!dua) R.arah = -grup[0].s; P.forEach(p => { p.h.arah = arahKe(p.h.x, c); siaga(p); }); pose(R, 'cakar1', 0); banner(C.nama); await tunggu(300);
  const L = []; G.runes = []; for (const q of grup) { q.r = q.x0 + q.s * W.r; q.titik = [q.x0 + q.s * W.t, W.y]; G.runes.push({ titik: q.titik }); for (const p of q.L) { const x = tempat.get(p), a = x === q.x0 ? W.jauh : W.dekat; L.push({ p, q, V: susunTitik(x, q.titik, q.r, a, a === W.jauh ? W.dekat : W.jauh), ult: true, judul: 'Lompati gelombang', titik: `dari <b>(${T(x)}, 0)</b> · lewat <b>(${T(q.titik[0])}, ${W.y})</b> · mendarat <b>(${T(q.r)}, 0)</b>`, ket: 'Titik emas dan tempat mendarat kalian sama. Mengapa nilai a berbeda?', cocok: 'Lintasan kalian harus bertemu di titik emas dan di tempat mendarat.' }); } }
  titikTanah([...[...tempat.values()].map(x => ({ x, warna: '#7fd0ff' })), ...grup.map(q => ({ x: q.r, warna: '#e8c040' }))]); await tanyaBersama(L); const U_ = L.find(l => l.pakaiUlt && !l.i); if (L.some(l => l.pakaiUlt && l.i)) banner('ULTIMATE gagal');
  if (U_) await isiUltimate(U_); teksSemua(C.nama, 'Lompat!'); pose(R, 'cakar1', [1, 2, 3], 80); goyang(140, 3); const awal = G.t;
  const sampaiTitik = l => 0.62 * (760 + 85 * Math.abs(l.V.r - l.V.p)), lama = Math.max(700, ...L.map(sampaiTitik)); for (const q of grup) { const x0 = c - q.s * 1.3, x1 = q.titik[0], v = (x1 - x0) / lama, jauh = 1700; G.fx.push({ t0: G.t, d: jauh, gambar: u => { const t = u * jauh; tempel('efc', 4 + Math.floor(G.t / 80) % 4, x0 + v * t, 0.4, { arah: -q.s, skala: lerp(0.9, Math.max(1, (W.y - 0.9) / 1.6), Math.min(1, t / lama)), alpha: Math.min(1, (1 - u) * 4) }); } }); }
  const hasil = await Promise.all(L.map(async l => {   // semua pendekar melewati titik emas pada saat yang sama
    if (l.lutut) return; const { p, V, o } = l, n = nilaiTitik(V, o), D = Math.abs(o[2] - V.p), ms = 760 + 85 * D, ut = Math.min(0.95, Math.abs(V.titik[0] - V.p) / D), s = V.s; await tunggu(Math.max(0, lama - ms * ut));
    if (n === 'rendah') { await terbang(p, o, o[2], { ms, sampai: ut }); fx('efc', [0, 1, 2, 3], 70, p.h.x, p.h.y + 0.8, { arah: -s, skala: 1.4 }); await lukaiHero(p, C.damage, V.p - p.h.x); return; }
    await terbang(p, o, o[2], { ms, meteor: l === U_ }); if (n === 'tinggi') { goyang(200, 5); await lukaiHero(p, SR.jatuh.damage, -s); return; } if (n === 'pendek') { pose(p.h, 'tebasLompat', [6, 7], 260); await tunggu(400); siaga(p); return; }
    if (l === U_) { pose(p.h, 'meteor', [6, 7, 8], 110); sayatan(R.x - s * 0.2, 1.3, s * 0.5); fx('efx', [8, 9, 10, 11], 80, R.x - s * 0.6, 1.2, { skala: 2 }); banner(`ULTIMATE ${l.damageUlt} damage`, 2000); lukaiRaja(l.damageUlt); goyang(320, 6); } else { pose(p.h, 'tebasLompat', [6, 7], 200); fx('efx', [8, 9, 10, 11], 70, R.x - s * 0.7, 1.1, { skala: 1.5 }); lukaiRaja(SC.crescentClaw.damage); }
    pose(R, 'kena', [0, 1], 110); await tunggu(520); siaga(p);
  }).map(j => j.catch(e => e))); for (const e of hasil) if (e instanceof Error) throw e;
  P.forEach(p => { p.aura = 0; }); G.runes = grup.map(q => ({ titik: q.titik })); await jelaskan(L, alasanTitik); bersih(); if (R.hp > 0) siagaRaja(); await tunggu(300);
}
async function isiUltimate(l) {   // 3 soal charge dari akar persamaan yang dipilih, aturan dan angka sama dengan solo
  const p = l.p, K = COMBAT.ultimate, soal = soalCharge(l.o); p.kombo = 0; p.panel.segar(); l.damageUlt = K.dasar; p.stat.ultimate++; banner('ULTIMATE'); G.kurva = G.kurva.filter(k => k !== l.k); pose(p.h, 'charge', [0, 1, 2, 3], 150, true); P.filter(q => q !== p).forEach(q => q.panel.teks('ULTIMATE', `${p.nama} mengisi tenaga dari akar persamaannya.`));
  for (const [i, q] of soal.entries()) { const benar = await p.panel.hitung({ judul: `Charge ${i + 1}/3: ${q.nama}`, soal: q, waktu: K.waktu, ket: `Dari ${rumus(...l.o)}`, tanpaKombo: true }); if (benar) { l.damageUlt += K.charge[i]; p.aura = (p.aura || 0) + 1; kilau(p.h.x, 0.9, 1.4); } await tunggu(benar ? 700 : 1900); }
}
async function faseCakar() { const S = [shadowTwin, rendingClaw, crescentClaw]; for (let i = 0; R.hp > 0; i++) await S[i % 3](); }

/* =====================================================================  CRIMSON FRENZY: CROSSED FINISH  ===================================================================== */
async function terjangan(n, dari, ke, L) {
  const C = SR.frenzyLunge, s = arahKe(dari, ke); R.arah = s; siagaRaja(); await tunggu(240); pose(R, 'fterjang', 0); L = tegak(L); P.filter(p => !L.includes(p)).forEach(p => p.panel.teks(`Terjangan ${n + 1}/3`, p.lutut ? LUTUT : 'Raja menerjang temanmu.')); L.forEach(p => { p.h.arah = -s; });
  const H_ = await semua(L, p => p.panel.hitung({ judul: `Terjangan ${n + 1}/3: hindari!`, op: C.operasi[n], waktu: C.waktu, ket: 'Jawaban benar meretakkan crystal.' })), ms = 380 + Math.abs(ke - dari) * 62, sudah = new Set(), aksi = []; if (H_.some(Boolean)) G.retak = Math.min(COMBAT.retakanKristal, G.retak + 1); pose(R, 'fterjang', [1, 2], 80); debu(dari); R.jejak = true;
  await gerak(ms, u => { R.x = lerp(dari, ke, u); R.y = 0.25 * Math.sin(Math.PI * u); L.forEach((p, i) => { if (!sudah.has(p) && (R.x - p.h.x) * s > (H_[i] ? -2.6 : -0.9)) { sudah.add(p); aksi.push(H_[i] ? lolos(p, 3.1, 640) : lukaiHero(p, C.damage).catch(e => e)); } }); }); R.y = 0; R.jejak = false; debu(ke); goyang(160, 4); for (const e of await Promise.all(aksi)) if (e instanceof Error) throw e; await tunggu(H_.every(Boolean) ? 250 : 1100);
}
async function faseFrenzy() {
  G.fase = 'frenzy'; segarRaja(); teksSemua('Raja berlutut…', 'Crystal di tangannya mulai menyala.'); G.gridT = 0; pose(R, 'termakan', 0, 200, false, true); await tunggu(900); R.getar = true; pose(R, 'termakan', 1); await tunggu(700); R.getar = false; R.api = 5; G.retak = 0; pose(R, 'termakan', 3, 200, false, true); G.merahT = 1; banner('Crimson Frenzy', 2000);
  batuAsal.goyahkan(G.t, 1500); shockwave(R.x, 1.3); const c = 1, tepi = N > 2 ? 8 : 7, tempat = posisiSisi(c, 3, 5); pusatKamera(c); await semua(P, p => hempas(p, tempat.get(p))); await lompatRaja(c, {}); P.forEach(p => { p.h.arah = -p.sisi; siaga(p); }); G.gridT = 1;
  await terjangan(0, c, -tepi + 1.5, kiri()); await lompatRaja(c, { tinggi: 2 }); await terjangan(1, c, tepi + 0.5, kanan()); await terjangan(2, tepi + 0.5, FRENZY.pilar, P);
  G.pilarGoyang = G.t + 260; goyang(420, 7); fx('effz', [8], 170, FRENZY.xPilar + 0.4, 2.1, { skala: 1.5 }); await tunggu(240); G.pilarPatah = true; debu(FRENZY.xPilar, { skala: 1.6 }); R.api = 0; G.retak = COMBAT.retakanKristal; pose(R, 'amuk', 2, 200, false, true); banner('Raja pusing!'); teksSemua('Raja menabrak pilar!', 'Crystalnya retak. Bersiap untuk serangan terakhir bersama.'); await tunggu(2200); await crossedFinish();
}
async function crossedFinish() {
  let sisa = P.slice(); const c = rnd(0, 2), y = acakDari([3, 4]), beres = new Map(), gagal = new Map(); pusatKamera(c); let pertama = true;
  while (sisa.length) {
    const tempat = new Map(), pola = new Map(), lebar = N > 2 ? 6 : 5; for (const s of [-1, 1]) { const ada = P.filter(p => p.sisi === s && beres.has(p)).map(p => Math.abs(p.h.x - c)); for (const p of urutSisi(sisa.filter(q => q.sisi === s))) { const M = SILANG.filter(w => w.y === y && w.u <= lebar && !ada.some(u => Math.abs(u - w.u) < 2) && kunciSoal([w.a, w.u, w.v]) !== p.polaLama), w = acakDari(M.length ? M : SILANG.filter(v => v.y === y && v.u <= lebar)); ada.push(w.u); pola.set(p, w); p.polaLama = kunciSoal([w.a, w.u, w.v]); tempat.set(p, c + s * w.u); } }
    teksSemua('Crossed Finish', 'Raja melompat ke tengah kalian…'); await lompatRaja(c, { tempat }); P.forEach(p => { p.h.arah = -p.sisi; siaga(p); }); const gx = c + R.arah * -73 / U, gy = Math.max(0.2, y - 122 / U); pose(R, 'amuk', 3); await gerak(500, u => { R.x = lerp(c, gx, u); R.y = gy * u; }, keluar); if (pertama) banner('Waktu melambat'); pertama = false;
    G.rune = { titik: [c, y], polos: true, sisi: 1 }; titikTanah([...tempat.values()].map(x => ({ x, warna: '#7fd0ff' })));
    const L = sisa.map(p => { const w = pola.get(p), x = tempat.get(p), r = c - p.sisi * w.v; return { p, buang: Math.min(CO.bantuanCrossedFinish, gagal.get(p) || 0), V: susunTitik(x, [c, y], r, w.a), judul: 'Incar crystalnya!', titik: `dari <b>(${T(x)}, 0)</b> · crystal <b>(${T(c)}, ${y})</b> · mendarat <b>(${T(r)}, 0)</b>`, ket: 'Semua lompatan harus bertemu di crystal.', cocok: 'Apakah semua lintasan bertemu di crystal?' }; });
    await tanyaBersama(L); for (const l of L) if (l.i) gagal.set(l.p, (gagal.get(l.p) || 0) + 1); else beres.set(l.p, l); sisa = L.filter(l => l.i).map(l => l.p); if (!sisa.length) break;
    await semua(L.filter(l => l.i && !l.lutut), async l => { const D = Math.abs(l.o[2] - l.V.p); await terbang(l.p, l.o, l.o[2], { ms: 700 + 85 * D, sampai: Math.min(0.9, (Math.abs(c - l.V.p) - 0.9) / D) }); fx('efc', [0, 1, 2, 3], 70, l.p.h.x, l.p.h.y + 0.6); await lukaiHero(l.p, SR.lastSlam.damage, l.V.p - l.p.h.x, 1); });
    await jelaskan(L, (V, o) => alasanTitik(V, o) + ' Kamu mendapat soal baru.'); bersih(); await gerak(260, u => { R.y = gy * (1 - u * u); }); R.y = 0;
  }
  teksSemua('Crossed Finish', 'Tebas bersama!'); banner('Crossed Finish'); let pecah = false; G.titik = []; P.forEach(p => { p.lutut = false; });
  await semua(P, async p => { const { V } = beres.get(p), o = V.opsi[0], D = Math.abs(V.r - V.p), ms = 760 + 85 * D, ut = Math.abs(c - V.p) / D; p.h.x = V.p; await tunggu(Math.max(0, 1100 - ms * ut)); await terbang(p, o, V.r, { ms, tiap: u => { if (!pecah && u >= ut) { pecah = true; G.rune = null; G.kurva = []; G.retak = null; fx('effz', [8, 9, 10, 11], 130, c, y, { skala: 2.4 }); goyang(420, 6); pose(R, 'kena', 1); const y0 = R.y; gerak(430, q => { R.y = y0 * (1 - q * q); }).then(() => { R.y = 0; debu(R.x, { skala: 1.4 }); }); } } }); siaga(p); });
  bersih(); G.merahT = 0; R.api = 0; pose(R, 'tumbang', [1, 2, 3], 260); G.kecil = []; segarRaja(); el('tRaja').textContent = 'Raja terbebas'; teksSemua('Raja terbebas!', 'Kutukan crystalnya pecah.'); await tunggu(1900);
}

/* =====================================================================  PEMURNIAN  ===================================================================== */
async function fasePemurnian() {
  const X = G.xbow || (G.xbow = { s: 'rebah', f: 0, x: X_CROSSBOW, y: 0 }), cx = X_CROSSBOW; X.x = cx; G.gridT = 0; P.forEach(p => { p.lutut = false; p.hp = Math.max(p.hp, CO.nyawaBangkit); p.panel.segar(); }); pusatKamera(cx - 0.5); teksSemua('Crossbow sang raja', 'Crystalnya masih berdenyut merah…');
  await semua(P, async p => { const h = p.h, a = h.x, b = cx + p.sisi * (2.6 + (N > 2 && !p.urut ? 1.3 : 0)); h.arah = arahKe(a, b); pose(h, 'jalan', [0, 1, 2, 3, 4, 5, 6, 7], 70, true); await gerak(300 + Math.abs(b - a) * 130, u => { h.x = lerp(a, b, u); }); h.arah = -p.sisi; siaga(p); }); G.nenek = { s: 'nenek', f: 1, x: cx + 1, y: 0 };
  Object.assign(X, { s: 'murni', f: 0, putar: 0.4 }); await gerak(700, u => { X.y = lerp(0.55, 1.6, u); X.putar = 0.4 * (1 - u); }, halus); teksSemua('Nenek Parabela', '“Jangan disentuh! Kita murnikan dulu bersama.”'); await tunggu(1700); let selesai = 0;
  const pilihUlang = async (p, o, daftar, tepat, alasan) => { const mati = new Set(); let umpan = ''; const urut = acak(daftar.map((_, i) => i)); for (;;) { if (robot) p.panel.tepat = urut.indexOf(tepat); const { i } = await p.panel.pilih({ ...o, daftar: urut.map(n => daftar[n]), mati, umpan, tombol: 'Murnikan' }), n = urut[i]; if (n === tepat) { p.stat.persamaanBenar++; break; } p.stat.persamaanSalah++; mati.add(i); umpan = alasan(n); } p.panel.teks('✓ Tepat!', 'Cahaya Origin Stone mengalir ke crystal.', 'benar'); await tunggu(batuAsal.alirkan(cx + p.sisi * 0.3, X.y + 0.2, G.t, 1000)); fx('efm', [4, 5, 6, 7], 130, cx + p.sisi * 0.3, X.y + 0.2); };
  const grup = [kiri(), kanan()]; await semua(grup, async (L, _) => {
    const g_ = grup.indexOf(L), M = MURNI[g_], judul = `Crystal ${g_ ? 'besar' : 'kecil'}`, titik = `Akar: <b>x = ${T(M.akar[0])}</b> dan <b>x = ${T(M.akar[1])}</b>`;
    if (L.length === 1) await pilihUlang(L[0], { judul, titik, ket: 'Pilih persamaan yang akarnya sesuai.' }, M.opsi.map(([a, b]) => `<span class="rm">${faktor(a)}${faktor(b)} = 0</span>`), 0, n => `Itu berakar ${T(M.opsi[n][0])} dan ${T(M.opsi[n][1])}.`);
    else await semua(L, p => { const k = L.indexOf(p), r = M.akar[k], lain = M.akar[1 - k], D = [...new Set([r, lawan(r), lawan(lain), r + (r > 0 ? 1 : -1)])]; return pilihUlang(p, { judul: `${judul}: faktormu`, titik: `Akar bagianmu: <b>x = ${T(r)}</b>`, ket: `Faktor kalian digabung menjadi satu persamaan.` }, D.map(v => `<span class="rm">${faktor(v)}</span>`), 0, n => `${faktor(D[n])} bernilai nol di x = ${T(D[n])}.`); }); X.f = ++selesai;
  }); fx('efm', [8, 9, 10, 11], 130, cx, X.y, { skala: 3 }); await tunggu(240); Object.assign(X, { s: 'xbiru', f: 0, putar: null }); G.api = true; G.nenek.f = 2; banner('Root Crystal murni!', 2200); teksSemua('Root Crystal murni!', '“Sekarang aman untuk kalian. Gunakan dengan bijak.”'); await tunggu(2600);
}

/* =====================================================================  JALANNYA PERTARUNGAN  ===================================================================== */
const URUT = ['crossbow', 'cakar', 'frenzy', 'pemurnian'], NAMA = { crossbow: 'Fase crossbow', cakar: 'Fase cakar', frenzy: 'Crimson Frenzy', pemurnian: 'Pemurnian' }, FASE = { crossbow: faseCrossbow, cakar: faseCakar, frenzy: faseFrenzy, pemurnian: fasePemurnian };
const setel = { n: Math.min(4, Math.max(2, +Q.get('jumlah') || 2)), t: COMBAT.tingkat[Q.get('tingkat')] ? Q.get('tingkat') : 'normal' };
const muatRamai = () => Math.max(innerWidth, innerHeight) >= 1000 && Math.min(innerWidth, innerHeight) >= 600;
function buatPemain(n) {   // 1 dan 2 di kiri raja, 3 dan 4 di kanan. Dua pemain: satu di tiap sisi.
  N = n; el('main').querySelectorAll('.panel').forEach(e => e.remove()); el('main').dataset.n = n;
  P = MULTI.pemain.slice(0, n).map((w, i) => { const s = n === 2 ? (i ? 1 : -1) : i < 2 ? -1 : 1, p = { ...w, nama: `${w.tanda} P${i + 1}`, sisi: s, urut: n === 2 ? 0 : i % 2, hp: COMBAT.pendekar.nyawa, kombo: 0, lutut: false, h: { x: 0, y: 0, arah: -s }, stat: { persamaanBenar: 0, persamaanSalah: 0, hitungBenar: 0, hitungSalah: 0, diganti: 0, gantiJadiBenar: 0, asliBenar: 0, asliSalah: 0, ultimate: 0 } }; p.panel = new Panel(i, p); p.gear = GearParabola.buat({ crystal: ['ungu'] }); const e = p.panel.el, tinggi = P_tinggi(n, i); e.style.gridColumn = s < 0 ? 1 : 3; e.style.gridRow = tinggi; el('main').append(e); return p; });
}
const P_tinggi = (n, i) => n === 2 || (n === 3 && i === 2) ? '1 / 3' : i % 2 ? '2' : '1';
function siapkan(fase, ulang) {
  Object.assign(G, { tw: [], jam: null, fx: [], bekas: [], angka: [], lorong: [], baut: null, nenek: null, retak: null, judul: null, pilarPatah: false, api: false, kecil: [], kristal: null, xbow: null, gridT: 1, y0T: -0.9, merahT: 0, fase: 'crossbow', kombo: 0, kilat: null }); bersih(); B.aktif = false; const k = CO.pengaliNyawa[N], S = CO.nyawaSolo; R.nyawaCakar = Math.round(S.cakar * k); R.penuh = R.nyawaCakar + Math.round(S.crossbow * k);
  Object.assign(R, { x: 1, y: 0, arah: -1, hp: fase === 'crossbow' ? R.penuh : fase === 'cakar' ? R.nyawaCakar : 0, api: 0, jejak: false, getar: false, merah: 0, putih: 0 }); const tempat = posisiSisi(1, 4, 6); for (const p of P) { Object.assign(p, { hp: Math.max(p.hp, ulang ? COMBAT.pendekar.nyawaUlangMin : 0), lutut: false, aura: 0, polaLama: null }); if (fase !== 'crossbow' && !ulang && !p.kombo) p.kombo = COMBAT.kombo.ulang; Object.assign(p.h, { x: tempat.get(p), y: 0, arah: -p.sisi, jejak: false, putih: 0 }); siaga(p); p.panel.segar(); }
  if (fase === 'crossbow') G.kristal = { x: 1, y: 3.55, skala: 1, ikut: diAtasRaja }; else { G.xbow = { s: 'rebah', f: 0, x: X_CROSSBOW, y: 0 }; G.fase = 'cakar'; if (fase !== 'pemurnian') { G.kecil = [0, 1].map(() => ({ x: 1, y: 3, ikut: true })); G.merahT = 1; } } siagaRaja(); if (fase === 'pemurnian') { G.pilarPatah = true; pose(R, 'tumbang', 3); } pusatKamera(1); G.kam = G.kamT; batuA = 1; batuAsal.menyala(); segarRaja();
}
/* Pembuka: batu bangun dan grid menyebar. Hanya saat pertarungan dimulai dari awal. */
async function bangunkanBatu() {
  batuAsal.tidur(); G.gridA = G.gridT = 0; teksSemua('Origin Stone', 'Batu titik (0, 0) terbangun untuk kalian.'); await tunggu(300);
  await tunggu(batuAsal.bangunkan(G.t) * 0.6); G.gridA = G.gridT = 1; await tunggu(batuAsal.sebarkan(G.t));
}
async function mulai(fase, satu = false, ulang = false) {
  const s = ++sesi; salahBeruntun = 0; if (!ulang) buatPemain(setel.n); G.tingkat = COMBAT.tingkat[setel.t]; el('menu').hidden = true; el('main').hidden = false; document.body.dataset.main = 'ramai'; ukuran(); siapkan(fase, ulang); let f = fase;
  try { if (fase === 'crossbow' && !satu && !ulang) { await bangunkanBatu(); if (s !== sesi) return; } for (let i = URUT.indexOf(fase); i < URUT.length; i++) { f = URUT[i]; await FASE[f](); if (s !== sesi) return; if (satu) break; } layarAkhir(satu ? `${NAMA[f]} selesai!` : 'Raja terbebas!', fase, satu); }
  catch (e) { if (s !== sesi || e instanceof Keluar) return; if (!(e instanceof Bubar)) throw e; P.forEach(p => p.panel.teks('Semua pendekar berlutut', `Kalian mulai lagi dari ${NAMA[f]}.`)); await tunggu(2200); if (s !== sesi) return; P.forEach(p => { p.hp = COMBAT.pendekar.nyawa; p.kombo = COMBAT.kombo.ulang; }); mulai(f, satu, true); }
}
function layarAkhir(judul, fase, satu) {
  C_.usai = true; const j = k => P.reduce((n, p) => n + p.stat[k], 0);
  el('akhir').innerHTML = `<h2>${judul}</h2><table class="hasil"><tr><th>Pemain</th><th>Persamaan tepat</th><th>Hitung cepat</th></tr>${P.map(p => `<tr><td style="color:${p.warna}">${p.nama}</td><td>${p.stat.persamaanBenar} dari ${p.stat.persamaanBenar + p.stat.persamaanSalah}</td><td>${p.stat.hitungBenar} dari ${p.stat.hitungBenar + p.stat.hitungSalah}</td></tr>`).join('')}</table>
    <p class="ket">Di langkah Cocokkan, kalian mengganti pilihan ${j('diganti')} kali, dan ${j('gantiJadiBenar')} di antaranya menjadi tepat.</p><div class="tombol"><button class="play" id="lagi" type="button">Main lagi</button><button class="linkbtn" id="ubah" type="button">Kembali ke menu</button></div>`;
  el('main').hidden = true; el('menu').hidden = false; el('awal').hidden = true; el('akhir').hidden = false; document.body.dataset.main = ''; el('lagi').onclick = () => mulai(fase, satu); el('ubah').onclick = layarAwal;
}
function layarAwal() {
  sesi++; G.tw = []; P.forEach(p => { p.panel.jam = null; }); el('main').hidden = true; el('menu').hidden = false; el('akhir').hidden = true; el('awal').hidden = false; document.body.dataset.main = ''; if (!muatRamai()) setel.n = 2;
  pilihanTombol(el('jumlah'), [[2, '2 pemain'], [3, '3 pemain'], [4, '4 pemain']], setel.n, k => { setel.n = +k; }); el('jumlah').querySelectorAll('button').forEach(b => { b.disabled = +b.dataset.k > 2 && !muatRamai(); });
  pilihanTombol(el('tingkat'), Object.entries(COMBAT.tingkat).map(([k, v]) => [k, v.nama]), setel.t, k => { setel.t = k; });
  el('fase').innerHTML = URUT.map(f => `<button type="button" data-f="${f}">${NAMA[f]}</button>`).join(''); el('fase').onclick = e => { const b = e.target.closest('button'); if (b) { layarPenuh(); mulai(b.dataset.f, true); } };
}
el('mulai').onclick = () => { layarPenuh(); mulai('crossbow'); }; el('jeda').onclick = layarAwal;
function ukuran() { const w = innerWidth, h = innerHeight, r = el('main').style, lp = w * (N > 2 ? 0.225 : 0.25), hp = N > 2 ? h / 2 : h; r.setProperty('--f', Math.min(20, Math.max(12.5, Math.min(lp / 16, hp / 25))) + 'px'); r.setProperty('--k', Math.min(58, Math.max(34, hp * (N > 2 ? 0.105 : 0.1))) + 'px'); ukur(); }
addEventListener('resize', () => { if (!el('main').hidden) ukuran(); });
let lalu = null; function putar(n) { if (lalu != null && !el('main').hidden) { maju(Math.min(50, n - lalu)); gambar(); } lalu = n; requestAnimationFrame(putar); }
const C_ = window.__c = { G, R, B, maju, gambar, mulai, ukuran, get P() { return P; }, get N() { return N; } };
layarAwal(); if (!robot) requestAnimationFrame(putar); else if (FASE[Q.get('fase')]) mulai(Q.get('fase'), Q.get('satu') === '1');
