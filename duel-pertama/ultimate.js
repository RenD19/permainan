/* =====================================================================
   DUEL PERTAMA · KOMBO + ULTIMATE
   ---------------------------------------------------------------------
   Kombo: +1 tiap tebasan QTE benar (maks 8). Tebasan QTE salah atau waktu habis → kombo kembali ke 0.
   Kombo penuh: tombol ULTIMATE muncul di panel pilih persamaan (di samping Lompat/Tangkis), tanpa perlu melompat.
     Persamaan benar → charge, terjang dari titik pijak menembus musuh, terjang balik ke titik pijak, meteor
     (fase melee: mengikuti persamaan pilihan siswa; fase bola arwah: bola pecah di portal, meteor lengkung bawaan).
     Persamaan salah → lompatan/tangkisan biasa dengan lintasan salah (−25) dan kombo turun jadi KOMBO_GAGAL (keputusan j).
   ULTIMATE: charge 3 soal QTE. Tiap soal benar menaikkan aura satu tingkat dan membuka satu aksi:
     soal 1 → terjang kiri → kanan (15), soal 2 → terjang kanan → kiri (15), soal 3 → meteor parabola (30).
   Soal yang salah = aksinya dilewati. Setelah ultimate, kombo kembali ke 0.
   Aset yang disetujui (lihat docs/evaluasi-belajar.md):
     charge + aura 3 tingkat (rinci, ChatGPT), frame dash (terjang) dan pose angkat/ayun meteor (native 96×60,
     telapak 40,57; sama besar dengan pendekar rinci 192×120 yang digambar setengah ukuran piksel),
     smear frame ayunan, jejak emas di pucuk (terjang), pita emas 3/4 bilah (meteor), impact frame
     (putih-hitam, merah-hitam, emas di pucuk, putih-hitam saat menyayat), bekas Tinta Putih Emas,
     sayatan di pinggang goblin yang menyusut, tanpa Pilar Cahaya.
   ===================================================================== */
'use strict';
const KOMBO_MAKS = 8, KOMBO_GAGAL = 4, ULT_DMG = [15, 15, 30];
const ULT_AKSI = ['Terjang kiri → kanan', 'Terjang kanan → kiri', 'Meteor parabola'];
Object.assign(STRIP, {
  charge: { src: 'charge', w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [150, 150, 150, 150], ulang: true },
  aura1: { src: 'aura-1', w: 256, h: 200, ax: 128, ay: 186, k: 0.5, d: [90, 90, 90, 90], ulang: true },
  aura2: { src: 'aura-2', w: 256, h: 200, ax: 128, ay: 186, k: 0.5, d: [80, 80, 80, 80], ulang: true },
  aura3: { src: 'aura-3', w: 256, h: 200, ax: 128, ay: 186, k: 0.5, d: [70, 70, 70, 70], ulang: true },
  u_dash: { src: 'ult-dash', w: 96, h: 60, ax: 40, ay: 57, k: 1, d: Array(13).fill(80) },
  u_meteor: { src: 'ult-meteor', w: 96, h: 60, ax: 40, ay: 57, k: 1, d: Array(9).fill(80) },
});
for (const k of ['charge', 'aura1', 'aura2', 'aura3', 'u_dash', 'u_meteor']) { const s = STRIP[k]; s.img = new Image(); s.img.src = 'sprite/' + s.src + '.png'; s.total = s.d.reduce((a, b) => a + b, 0); }
// pucuk bilah / genggaman per frame (piksel lokal frame native, dari skrip buat_sprite_ultimate.py)
const ULT = {
  dashPucuk: [[40, 56], null, [30, 52], [21, 48], [28, 54], [64, 40], [42, 53], [49, 55], [59, 56], [64, 56], [60, 57], [50, 50], null],
  metPucuk: [[64, 29], [45, 4], [30, 11], [64, 22], [64, 22], [62.8, 55.6], [62.8, 55.6], [15.2, 50.6], [15.2, 50.6]],
  metGenggam: [null, null, null, [43, 22], [43, 22], [48.4, 45.8], [48.4, 45.8], [31, 42], [31, 42]],
};
const DDUR = [80, 70, 60, 50, 50, 50, 50, 60, 70, 80, 110, 150], DDX = [3, 5, 8, 26, 30, 28, 24, 14, 9, 6, 3, 1];
const UD = [190, 230, 90, 40, 50, 40, 60, 40], HS = 110;   // durasi frame meteor 0–7; hit-stop saat menyayat
const JEMAS = ['#fffceb', '#ffd66e', '#de9632'];
const U = () => px / sk;   // satuan dunia per piksel native
function dunia(e, l) { return [e.x + e.hadap * (l[0] - 40) * U(), e.y + (57 - l[1]) * U()]; }

/* ---------- HUD kombo ---------- */
function perbaruiKombo() {
  const el = $('kombo'); if (!el) return;
  if (!el.children.length) el.innerHTML = '<i></i>'.repeat(KOMBO_MAKS);
  [...el.children].forEach((c, i) => c.className = i < G.kombo ? 'on' : '');
  el.classList.toggle('penuh', G.kombo >= KOMBO_MAKS);
  $('komboT').textContent = `Kombo ${G.kombo}/${KOMBO_MAKS}`;
}
function tambahKombo(benar) { G.kombo = benar ? Math.min(KOMBO_MAKS, G.kombo + 1) : 0; perbaruiKombo(); }

/* Tombol U = ULTIMATE saat panel pilih persamaan (kombo penuh) */
document.addEventListener('keydown', e => {
  if (G.mode === 'rencana' && e.key.toUpperCase() === 'U' && $('bUlt') && !$('bUlt').disabled) ultimateRencana();
});

/* ---------- ULTIMATE dari panel pilih persamaan ---------- */
async function ultimateRencana() {
  if (G.mode !== 'rencana' || G.kombo < KOMBO_MAKS) return;
  const Sx = S(), o = G.ketik ? opsiKetik() : G.opsi[G.pilih];
  if (!o) return;
  if (!o.benar) {   // gagal: kombo turun, lalu lompatan/tangkisan biasa dengan lintasan yang salah
    G.kombo = KOMBO_GAGAL; perbaruiKombo();
    G.angka.push({ x: G.hero.x + 0.6, y: G.hero.y + 2.0, t: G.t, teks: `ULTIMATE gagal · kombo ${KOMBO_GAGAL}`, warna: '#ff8a7a' });
    return lompat();   // lompat() memanggil tangkis() di fase bola arwah
  }
  G.mode = 'aksi';
  isi.querySelectorAll('button').forEach(b => b.disabled = true);
  const h = G.hero, [x0, y0] = Sx.titik[0];
  G.ultRencana = { x0, y0, f: Sx.magic ? null : (x => o.a * (x - o.h) ** 2 + o.k), o, x1: Sx.magic ? null : Sx.titik[2][0] };
  if (Sx.magic && G.bola) {   // bola arwah pecah di portal sebelum diluncurkan
    G.bola.diam = false; G.bola.pecah = G.t; G.goyang = G.t + 160;
    G.efek.push({ x: G.bola.x, y: G.bola.y, t: G.t, warna: '#e9c8ff' });
    main(G.gob, 'g_kena'); G.gob.putih = G.t + 100;
    await tunggu(500);
    G.bola = null; main(G.gob, 'g_siaga');
  }
  h.x = x0; h.y = y0;
  ultimate();
}

/* ---------- Satu soal QTE (dipakai charge) ---------- */
async function tanyaSoal(q, atas, ket) {
  isi.innerHTML = `${atas}<div class="soal">${q.teks}</div><div class="waktu"><i id="waktu"></i></div>
    <div class="jawab">${q.opts.map((v, j) => `<button type="button" data-j="${j}">${neg(v)}</button>`).join('')}</div>
    <p class="umpan" id="umpan">${ket}</p>`;
  const mulai = G.t, batas = WAKTU_SOAL * 1000;
  const j = await new Promise(res => {
    let sudah = false;
    G.jawabQte = k => { if (!sudah) { sudah = true; res(k); } };
    isi.querySelector('.jawab').onclick = e => { const b = e.target.closest('button'); if (b) G.jawabQte(+b.dataset.j); };
    (async () => { while (!sudah) { const s = 1 - (G.t - mulai) / batas; const w = $('waktu'); if (w) w.style.width = Math.max(0, s) * 100 + '%'; if (s <= 0) { G.jawabQte(-1); break; } await tunggu(30); } })();
  });
  G.jawabQte = null;
  const benar = j >= 0 && q.opts[j] === q.ans;
  isi.querySelectorAll('.jawab button').forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.ans) b.classList.add('ok'); else if (k === j) b.classList.add('no'); });
  return { j, benar };
}

/* ---------- ULTIMATE ---------- */
async function ultimate() {
  G.mode = 'qte';
  const h = G.hero, go = G.gob;
  G.ult = { aura: 0, jejak: [], pita: [], tinta: [], say: null, kilau: null, para: null, dmg: [], KJ: 1, mulai: G.t };
  main(h, 'charge'); h.hadap = 1;
  const soal = buatSoalQte().slice(0, 3), hasil = [];
  for (let i = 0; i < 3; i++) {
    const pips = `<div class="pips">${[0, 1, 2].map(j => `<span class="${hasil[j] == null ? '' : hasil[j] ? 'ok' : 'no'}"></span>`).join('')}</div>`;
    const { j, benar } = await tanyaSoal(soal[i], `<p class="judulS">ULTIMATE · charge ${i + 1}/3</p>${pips}`, `Benar = aura naik dan membuka aksi: <b>${ULT_AKSI[i]}</b>.`);
    hasil.push(benar);
    $('umpan').className = 'umpan ' + (benar ? 'benar' : 'salah');
    $('umpan').innerHTML = benar ? `Aura tingkat ${G.ult.aura + 1}! ${ULT_AKSI[i]} siap.` : (j < 0 ? 'Waktu habis. ' : '') + soal[i].why + ` ${ULT_AKSI[i]} dilewati.`;
    if (benar) { G.ult.aura++; G.efek.push({ x: h.x, y: h.y + 0.7, t: G.t, warna: '#ffe9a0' }); G.goyang = G.t + 90; }
    await tunggu(i < 2 ? (benar ? 900 : 1500) : (benar ? 350 : 1000));   // soal terakhir: jeda pendek, langsung beraksi
  }
  G.kombo = 0; perbaruiKombo();
  const n = hasil.filter(Boolean).length;
  isi.innerHTML = `<p class="judulS">ULTIMATE: ${n} aksi</p><p class="umpan">${n ? hasil.map((b, i) => (b ? '✔ ' : '✘ ') + ULT_AKSI[i]).join('<br>') : 'Aura padam. Tidak ada aksi.'}</p>`;
  // tetap di pose charge (aura menyala) sampai aksi pertama dimulai: langsung menerjang, tanpa kembali ke pose diam
  if (!n) { G.ult.aura = 0; G.ultRencana = null; main(h, 'diam'); await tunggu(900); return lanjutSerangan(); }
  await tunggu(60);
  const gx = go.x, gy = go.y, Sx = S();
  const bt = Sx.batu.find(([a, b]) => gx >= a && gx <= b);
  const R = G.ultRencana;   // dari panel pilih persamaan: terjang balik sampai titik pijak
  const xKanan = Math.min(gx + 1.0, XMAKS - 0.35, bt ? bt[1] - 0.15 : 99), xKiri = R ? R.x0 : Math.max(gx - 1.7, bt ? bt[0] + 0.25 : -99);
  if (hasil[0]) await terjang(xKanan, 1, 0, true);
  if (hasil[1]) { if (h.x < gx) await kilat(xKanan, -1); else { h.hadap = -1; main(h, 'diam'); await tunggu(160); } await terjang(xKiri, -1, 1); }
  if (hasil[2]) { if (h.x > xKiri + 0.05 || h.hadap < 0) { if (h.x > gx) await kilat(xKiri, 1); else { h.hadap = 1; main(h, 'diam'); await tunggu(180); } } await meteor(); }
  h.paksa = null; h.hadap = 1; main(h, 'diam');
  await tunggu(900);
  G.ult.tinta = [];
  if (G.hpG <= 0) { await tunggu(900); G.ult = null; G.ultRencana = null; return menang(); }
  await tunggu(300);
  G.ult = null; G.ultRencana = null; go.x = gx;
  lanjutSerangan();
}
// pindah ke sisi lain goblin dengan langkah kilat (hilang-muncul), dipakai bila aksi sebelumnya dilewati
async function kilat(x, hadap) {
  const h = G.hero, m = G.t;
  G.ult.aura = 0;
  while (G.t - m < 120) { h.alpha = 1 - (G.t - m) / 120; await tunggu(16); }
  h.x = x; h.hadap = hadap; main(h, 'diam');
  const m2 = G.t; while (G.t - m2 < 120) { h.alpha = (G.t - m2) / 120; await tunggu(16); }
  h.alpha = 1; await tunggu(120);
}
function kenaUlt(i, nilai) {
  const go = G.gob;
  G.hpG -= nilai; perbaruiHp();
  if (go.anim !== 'g_tumbang') main(go, G.hpG <= 0 ? 'g_tumbang' : 'g_kena');
  go.putih = G.t + 90;
  G.angka.push({ x: go.x, y: go.y + 1.5, t: G.t, teks: '−' + nilai, warna: '#ffe45c' });
  G.ult.dmg.push(nilai); G.ult.dmgT = G.t;
}
async function terjang(xb, arah, i, dariCharge = false) {
  const h = G.hero, go = G.gob, xa = h.x, jarak = xb - xa, tot = DDX.reduce((a, b) => a + b, 0);
  G.ult.aura = 0;
  h.hadap = arah;
  let c = 0; let jadwal = DDUR.map((d, f) => { const x0 = xa + jarak * c / tot; c += DDX[f]; return { f, d, x0, x1: xa + jarak * c / tot }; });
  if (dariCharge) { jadwal = jadwal.slice(2); const d0 = jadwal[0].x0 - xa; jadwal.forEach(s => { s.x0 -= d0; s.x1 -= d0; }); }   // pose charge sudah menjadi ancang-ancang: lewati frame dash 0–1 (kuda-kuda)
  const ih = jadwal.findIndex(s => (s.x0 - go.x) * (s.x1 - go.x) <= 0); if (ih >= 0) jadwal[ih].d += 80; const fHit = ih >= 0 ? jadwal[ih].f : -1;
  const m = G.t; let kena = false;
  for (const s of jadwal) {
    const ms = G.t;
    while (G.t - ms < s.d) {
      const u = Math.min(1, (G.t - ms) / Math.min(s.d, DDUR[s.f]));
      h.x = s.x0 + (s.x1 - s.x0) * u; h.paksa = { kunci: 'u_dash', f: s.f };
      const p = ULT.dashPucuk[s.f]; if (p) G.ult.jejak.push({ p: dunia(h, p), t: G.t });
      if (!kena && s.f === fHit && G.t - ms >= 20) {
        kena = true; kenaUlt(i, ULT_DMG[i]); G.ult.tinta.push({ i, t: G.t });
        G.impact = { sampai: G.t + 80, mulai: G.t, jenis: i === 0 ? 'putih' : 'merah' }; G.goyang = G.t + 80;
      }
      await tunggu(16);
    }
    h.x = s.x1;
  }
  h.paksa = null; h.hadap = -arah; main(h, 'diam');
  await tunggu(160);
}
async function meteor() {
  const h = G.hero, go = G.gob, u = U(), y0 = h.y, xs = h.x;
  const X0 = xs + 12 * u, X1 = go.x - 17 * u, TOP = 1.5, R = G.ultRencana, fR = R && R.f;   // fR: lintasan = persamaan pilihan siswa
  G.ult.aura = 0;
  // lari 1 langkah + injak tolakan (frame Terjang Lari rinci 1 dan 2)
  h.hadap = 1;
  let m = G.t; while (G.t - m < 70) { h.x = xs + 6 * u * (G.t - m) / 70; h.paksa = { kunci: 'lompat', f: 1 }; await tunggu(16); }
  m = G.t; while (G.t - m < 80) { h.x = xs + 6 * u + 6 * u * (G.t - m) / 80; h.paksa = { kunci: 'lompat', f: 2 }; await tunggu(16); }
  G.ult.tinta = [];   // bekas silang terjang hilang saat meteor lepas landas
  const T0 = G.t, TP = T0 + UD[0], T1 = T0 + UD.reduce((a, b) => a + b, 0) + HS, T_HIT = T0 + UD.slice(0, 6).reduce((a, b) => a + b, 0) + 30;
  G.ult.para = { X0, X1, y0, TOP, sampai: T_HIT + 300, R: fR ? R : null };
  const ujung = [0]; for (let i = 0; i < UD.length; i++) ujung.push(ujung[i] + UD[i] + (i === 6 ? HS : 0));
  let sudahKena = false, sudahPuncak = false;
  while (G.t < T1) {
    const el = G.t - T0, tc = G.t - Math.min(HS, Math.max(0, G.t - T_HIT));
    const uu = tc < TP ? 0.5 * (tc - T0) / (TP - T0) : 0.5 + 0.5 * (tc - TP) / (T1 - HS - TP);
    const v = Math.min(1, uu);
    h.x = X0 + (X1 - X0) * v; h.y = fR ? Math.max(tanah(h.x), fR(h.x)) : y0 + 4 * TOP * v * (1 - v);
    let f = 0; while (f < 7 && el >= ujung[f + 1]) f++;
    h.paksa = { kunci: 'u_meteor', f };
    G.ult.KJ = 1 + 1.2 * Math.min(1, (G.t - T0) / (TP - T0));
    // pita emas: dari 1/4 bilah sampai pucuk
    const p = ULT.metPucuk[f], gr = ULT.metGenggam[f] || (() => { const dx = 40 - p[0], dy = 41 - p[1], L = Math.hypot(dx, dy) || 1; return [p[0] + dx * 17 / L, p[1] + dy * 17 / L]; })();
    const pw = dunia(h, p), gw = dunia(h, gr);
    G.ult.pita.push({ b: [gw[0] + (pw[0] - gw[0]) * 0.25, gw[1] + (pw[1] - gw[1]) * 0.25], p: pw, t: G.t });
    if (!sudahPuncak && G.t >= TP) {
      sudahPuncak = true; G.ult.kilau = { l: ULT.metPucuk[1], t: G.t };
      G.impact = { sampai: G.t + 80, mulai: G.t, jenis: 'emas', titik: pw };
    }
    if (!sudahKena && G.t >= T_HIT) {
      sudahKena = true;
      // sayatan melengkung mengikuti busur pedang, memotong pinggang goblin (piksel native relatif telapak goblin, layar)
      const gS = [SX(gw[0]), SY(gw[1])], tS = [SX(go.x) - 2 * px, SY(go.y) - 15 * px];
      const am = Math.atan2(tS[1] - gS[1], tS[0] - gS[0]), r = 20;
      G.ult.say = { cx: (tS[0] - SX(go.x)) / px - Math.cos(am) * r, cy: (tS[1] - SY(go.y)) / px - Math.sin(am) * r, r, a0: am - 0.63, a1: am + 0.56, t: G.t };
      kenaUlt(2, ULT_DMG[2]);
      G.impact = { sampai: G.t + 70, mulai: G.t, jenis: 'sayat', titik: [go.x - 2 * u, go.y + 15 * u] }; G.goyang = G.t + HS;
    }
    await tunggu(16);
  }
  // terdorong 10 piksel setelah hit-stop
  const gx0 = go.x; m = G.t;
  h.y = fR ? tanah(X1) : y0; h.x = X1;
  const darat = [[{ kunci: 'u_meteor', f: 8 }, 290], [{ kunci: 'u_dash', f: 11 }, 130], [{ kunci: 'u_dash', f: 12 }, 120]];
  for (const [pk, d] of darat) {
    const ms = G.t;
    while (G.t - ms < d) { h.paksa = pk; const f = Math.min(1, (G.t - m) / 160); go.x = gx0 + 10 * u * (1 - (1 - f) ** 2); await tunggu(16); }
  }
  h.paksa = null; main(h, 'diam');
}
async function lanjutSerangan() {
  isi.innerHTML = `<p class="judulS">${namaMusuh()} bertahan!</p><p class="umpan">${namaMusuh()} melompat mundur dan bersiap lagi…</p>`;
  main(G.gob, 'g_hindar');
  await tunggu(900);
  serangBerikutnya();
}

/* ---------- Gambar ---------- */
const pxd = (x, y) => [SX(x), SY(y)];
function ultBelakang() {   // di belakang pendekar: aura, bekas tinta, sayatan, pita emas, lintasan meteor
  const U_ = G.ult; if (!U_) return;
  const go = G.gob, gX = SX(go.x + go.dorong * Math.max(0, 1 - (G.t - go.t0) / 300)), gY = SY(go.y);
  if (U_.para && G.t < U_.para.sampai) {   // lintasan parabola meteor, putus-putus
    const P = U_.para; g.save(); g.fillStyle = 'rgba(255,228,170,0.55)';
    if (P.R) {   // meteor mengikuti persamaan pilihan siswa: lengkung emas dari titik pijak ke kaki musuh + rumusnya
      const { f, x0, x1, o } = P.R;
      g.strokeStyle = 'rgba(255,214,110,0.95)'; g.lineWidth = Math.max(2, sk * 0.06); g.setLineDash([sk * 0.16, sk * 0.1]);
      g.beginPath(); for (let i = 0; i <= 60; i++) { const x = x0 + (x1 - x0) * i / 60, y = Math.max(tanah(x), f(x)); i ? g.lineTo(SX(x), SY(y)) : g.moveTo(SX(x), SY(y)); } g.stroke(); g.setLineDash([]);
      g.font = `700 ${Math.round(Math.max(12 * DPR, sk * 0.3))}px "Atkinson Hyperlegible", system-ui, sans-serif`;
      tulisPotong(potongRumus(o.a, o.h, o.k), SX(o.h), SY(Math.min(o.k + 1.75, YMAKS - 0.3)), true);   // di atas puncak, tidak tertutup pendekar
      g.restore();
    } else {
    for (let i = 0; i <= 40; i++) { const v = i / 40, [x, y] = pxd(P.X0 + (P.X1 - P.X0) * v, P.y0 + 4 * P.TOP * v * (1 - v)); g.fillRect(x - px * 0.5, y - 16 * px, px, px); }
    g.font = `700 ${Math.round(sk * 0.26)}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textAlign = 'center';
    const [lx, ly] = pxd(P.X0, P.y0 + P.TOP * 0.75); g.textAlign = 'right'; g.lineWidth = 3 * DPR; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText('y = a(x − h)² + k', lx, ly); g.fillStyle = '#ffe9b8'; g.fillText('y = a(x − h)² + k', lx, ly);
    g.restore();
    }
  }
  for (const tn of U_.tinta) tinta(tn.i, G.t - tn.t, gX, gY);
  if (U_.say) sayatan(G.t - U_.say.t, gX, gY);
  pita();
  if (U_.aura > 0) { const s = 'aura' + Math.min(3, U_.aura); sprite(G.hero, s, frameDari(STRIP[s], G.t), 1); }
}
function ultDepan() {   // di depan: jejak emas pucuk (terjang), kilau pucuk, angka kombo
  const U_ = G.ult; if (!U_) return;
  const umur = 70 + 100 * 1;
  U_.jejak = U_.jejak.filter(j => G.t - j.t <= umur);
  const J = U_.jejak;
  if (J.length > 1) {
    g.save(); g.lineCap = 'square';
    for (let i = 1; i < J.length; i++) {
      const u = i / (J.length - 1), [ax, ay] = pxd(...J[i - 1].p), [bx, by] = pxd(...J[i].p);
      if (Math.hypot(bx - ax, by - ay) > 60 * px) continue;
      g.strokeStyle = u > 0.75 ? JEMAS[0] : u > 0.4 ? JEMAS[1] : JEMAS[2]; g.lineWidth = px * (u < 0.3 ? 1 : u < 0.7 ? 2 : 3);
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    }
    g.restore();
  }
  if (U_.kilau && G.t - U_.kilau.t < 240 && G.hero.paksa && G.hero.paksa.kunci === 'u_meteor' && G.hero.paksa.f === 1) bintang(...pxd(...dunia(G.hero, U_.kilau.l)), Math.min(5, Math.floor((G.t - U_.kilau.t) / 40)));
  if (U_.dmg.length) {   // angka kombo: penjumlahan bersusun (papan pintar / layar lebar) atau TOTAL (ponsel)
    const lebar = W / DPR >= 700, tot = U_.dmg.reduce((a, b) => a + b, 0);
    const teks = lebar ? U_.dmg.join(' + ') + (U_.dmg.length > 1 ? ' = ' + tot : '') : 'TOTAL ' + tot;
    g.save(); g.font = `700 ${Math.round(sk * (lebar ? 0.4 : 0.46))}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textAlign = 'center';
    const x = lebar ? W / 2 : SX(G.gob.x), y = lebar ? sk * 0.8 : SY(G.gob.y + 2.3);
    const s = Math.min(1, (G.t - U_.dmgT) / 120), sc = 1 + 0.25 * (1 - s);
    g.translate(x, y); g.scale(sc, sc);
    g.lineWidth = 5 * DPR; g.strokeStyle = '#000'; g.strokeText(teks, 0, 0); g.fillStyle = '#ffd34a'; g.fillText(teks, 0, 0); g.restore();
  }
}
function tinta(i, umur, gX, gY, isi_ = '#fffffa', tepi = '#ffc850', bayang = '#462814', tebal = 3.4, polos = null) {
  const M = [[[-17, -27], [15, -15]], [[-17, -15], [15, -27]]][i]; if (!M) return;
  const P = ([x, y]) => [gX + x * px, gY + y * px];
  const [[ax, ay], [bx, by]] = M, gr = polos ? 1 : Math.min(1, umur / 60), L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L;
  const a = [], b = [];
  for (let j = 0; j <= 12; j++) {
    const u = j / 12 * gr, x = ax + (bx - ax) * u, y = ay + (by - ay) * u, s = tebal * Math.sin(Math.min(1, u / Math.max(gr, 0.01)) * Math.PI) ** 0.6 * (1 - 0.5 * u);
    a.push(P([x + nx * s, y + ny * s])); b.push(P([x - nx * s * 0.4, y - ny * s * 0.4]));
  }
  const poly = a.concat(b.reverse());
  const isiPoly = (pts, warna, dx = 0) => { g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo : g.moveTo).call(g, x + dx, y + dx)); g.closePath(); g.fillStyle = warna; g.fill(); };
  if (polos) return isiPoly(poly, polos);
  isiPoly(poly, bayang, px); isiPoly(poly, isi_); g.strokeStyle = tepi; g.lineWidth = Math.max(1, px * 0.5); g.stroke();
}
function sayatan(umur, gX, gY, polos = null) {
  const S_ = G.ult.say, gr = polos ? 1 : Math.min(1, umur / 50), f = polos ? 0 : Math.max(0, Math.min(1, (umur - 560) / 240));
  if (f >= 1) return;
  const cx = gX + S_.cx * px, cy = gY + S_.cy * px, a = [], b = [];
  for (let j = 0; j <= 16; j++) {
    const u = (f / 2 + j / 16 * (1 - f)) * gr, aa = S_.a0 + (S_.a1 - S_.a0) * u, w = 1.7 * Math.sin(Math.min(1, u / Math.max(gr, 0.01)) * Math.PI) ** 0.8;
    a.push([cx + Math.cos(aa) * (S_.r + w) * px, cy + Math.sin(aa) * (S_.r + w) * px]); b.push([cx + Math.cos(aa) * (S_.r - w * 0.25) * px, cy + Math.sin(aa) * (S_.r - w * 0.25) * px]);
  }
  g.beginPath(); a.concat(b.reverse()).forEach(([x, y], k) => (k ? g.lineTo : g.moveTo).call(g, x, y)); g.closePath();
  g.fillStyle = polos || '#fffffa'; g.fill(); if (!polos) { g.strokeStyle = '#ffc850'; g.lineWidth = Math.max(1, px * 0.5); g.stroke(); }
}
function pita() {
  const U_ = G.ult; U_.pita = U_.pita.filter(r => G.t - r.t <= 60 + 60 * U_.KJ);
  const R = U_.pita; if (R.length < 2) return;
  g.save();
  for (let i = 0; i < R.length - 1; i++) {
    const u = (i + 1) / (R.length - 1), k = 0.55 * (1 - u);
    const q = (r) => { const [bx, by] = pxd(...r.b), [px_, py_] = pxd(...r.p); return [[bx + (px_ - bx) * k, by + (py_ - by) * k], [px_, py_]]; };
    const [q0, p0] = q(R[i]), [q1, p1] = q(R[i + 1]);
    if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 50 * px) continue;
    g.fillStyle = u < 0.4 ? JEMAS[2] : u < 0.8 ? JEMAS[1] : JEMAS[0];
    g.beginPath(); g.moveTo(...q0); g.lineTo(...p0); g.lineTo(...p1); g.lineTo(...q1); g.closePath(); g.fill();
  }
  g.strokeStyle = JEMAS[0]; g.lineWidth = px; g.beginPath();
  R.slice(Math.floor(R.length / 3)).forEach((r, k) => (k ? g.lineTo : g.moveTo).call(g, ...pxd(...r.p))); g.stroke();
  g.restore();
}
function bintang(x, y, k) {
  const R = [3, 9, 12, 10, 7, 4][k] * px, w = [1, 1, 1, 1, 0, 0][k];
  g.save(); g.lineCap = 'square';
  for (let a = 0; a < 360; a += 45) {
    if (k >= 4 && a % 90) continue;
    const L = a % 90 === 0 ? R : R * 0.55, r = a * Math.PI / 180, x2 = x + Math.cos(r) * L, y2 = y + Math.sin(r) * L;
    g.strokeStyle = '#fac85a'; g.lineWidth = px * (1 + 2 * w); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = k < 3 ? '#fffffa' : '#ffec96'; g.lineWidth = px; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
  }
  if (k >= 1 && k <= 3) { g.fillStyle = '#fffffa'; g.beginPath(); g.arc(x, y, 2 * px, 0, 7); g.fill(); }
  if (k === 2 || k === 3) { const rr = (6 + k * 3) * px; g.strokeStyle = k === 2 ? '#ffec96' : '#fac85a'; g.lineWidth = px; g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke(); }
  g.restore();
}
/* Impact frame: seluruh layar dua warna, siluet pendekar & goblin, garis kecepatan dari titik hantaman. */
function ultImpact(gambarSiluet) {
  const I = G.impact; if (!I || G.t >= I.sampai) return;
  const st = G.t - I.mulai < (I.jenis === 'sayat' ? 35 : 40) ? 0 : 1;
  const W2 = {
    putih: [['#ffffff', '#000000'], ['#ffffff', '#000000']],
    merah: [['#c8141e', '#000000'], ['#14080c', '#c8141e']],
    emas: [['#fff6d6', '#281810'], ['#281810', '#ffce5a']],
    sayat: [['#ffffff', '#000000'], ['#000000', '#ffffff']],
  }[I.jenis][st];
  g.fillStyle = W2[0]; g.fillRect(0, 0, W, H);
  if (I.titik) {   // garis kecepatan memusat
    const [cx, cy] = pxd(...I.titik); g.fillStyle = W2[1];
    let s = 3 + st * 7;
    for (let j = 0; j < 34; j++) {
      s = (s * 9301 + 49297) % 233280; const rnd = s / 233280;
      const a = 2 * Math.PI * j / 34 + (rnd - 0.5) * 0.1, r0 = (12 + rnd * 8 + st * 4) * px, w = (1 + (j % 2)) * 3 * px, R = Math.max(W, H) * 1.5;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * R + Math.sin(a) * w, cy + Math.sin(a) * R - Math.cos(a) * w);
      g.lineTo(cx + Math.cos(a) * R - Math.sin(a) * w, cy + Math.sin(a) * R + Math.cos(a) * w); g.closePath(); g.fill();
    }
  }
  gambarSiluet(W2[1]);
  const go = G.gob, gX = SX(go.x), gY = SY(go.y);
  if (I.jenis === 'putih' || I.jenis === 'merah') for (const tn of G.ult.tinta) { tinta(tn.i, 999, gX, gY, 0, 0, 0, 4.2 + st, I.jenis === 'putih' ? '#000' : '#fff'); if (I.jenis === 'putih') tinta(tn.i, 999, gX, gY, 0, 0, 0, 1.6 + st * 0.5, '#fff'); }
  if (I.jenis === 'sayat' && G.ult.say) sayatan(999, gX, gY, st ? '#ffdc78' : '#ffc83c');
  if (I.jenis === 'emas' && I.titik) bintang(...pxd(...I.titik), 2);
}

perbaruiKombo();
Object.assign(window.__duel, { ultimate, ultimateRencana });
