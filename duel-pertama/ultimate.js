/* =====================================================================
   ULTIMATE · terjang, terjang balik, meteor parabola
   ---------------------------------------------------------------------
   Aura 3 tingkat (charge), dua terjangan, meteor, impact frame, sayatan.
   Dipakai di dua tempat: ULTIMATE tak terkendali saat crystal didapat
   (selalu tiga pukulan) dan tutorial kombo (charge 1 dan 2 membuka
   terjangan, charge 3 memperkuat meteor, sama dengan Level 2). Keduanya di
   crystal.js. Sebelum itu tombol ULTIMATE tidak ada.
   Impact frame: tiap pukulan membekukan gerak (hit-stop) dan mengganti
   layar dengan siluet dua warna. Jarak antar pukulan dijaga supaya layar
   berkilat kurang dari tiga kali per detik.
   Aset: charge + aura (rinci, ChatGPT), pose meteor native 96×60, telapak
   (40, 57). Angka damage di angka-combat.js.
   ===================================================================== */
'use strict';
Object.assign(STRIP, {
  charge: { src: 'charge', w: 192, h: 120, ax: 80, ay: 114, k: 0.5, d: [150, 150, 150, 150], ulang: true },
  aura1: { src: 'aura-1', w: 256, h: 200, ax: 128, ay: 186, k: 0.5, d: [90, 90, 90, 90], ulang: true },
  aura2: { src: 'aura-2', w: 256, h: 200, ax: 128, ay: 186, k: 0.5, d: [80, 80, 80, 80], ulang: true },
  aura3: { src: 'aura-3', w: 256, h: 200, ax: 128, ay: 186, k: 0.5, d: [70, 70, 70, 70], ulang: true },
  u_dash: { src: 'ult-dash', w: 96, h: 60, ax: 40, ay: 57, k: 1, d: Array(13).fill(80) },
  u_meteor: { src: 'ult-meteor', w: 96, h: 60, ax: 40, ay: 57, k: 1, d: Array(9).fill(80) },
});
muatStrip();
// pucuk bilah / genggaman per frame (piksel lokal frame native, dari skrip buat_sprite_ultimate.py)
const ULT = {
  dashPucuk: [[40, 56], null, [30, 52], [21, 48], [28, 54], [64, 40], [42, 53], [49, 55], [59, 56], [64, 56], [60, 57], [50, 50], null],
  metPucuk: [[64, 29], [45, 4], [30, 11], [64, 22], [64, 22], [62.8, 55.6], [62.8, 55.6], [15.2, 50.6], [15.2, 50.6]],
  metGenggam: [null, null, null, [43, 22], [43, 22], [48.4, 45.8], [48.4, 45.8], [31, 42], [31, 42]],
};
const DDUR = [80, 70, 60, 50, 50, 50, 50, 60, 70, 80, 110, 150], DDX = [3, 5, 8, 26, 30, 28, 24, 14, 9, 6, 3, 1];   // terjang: durasi dan jarak frame 0–11
const UD = [360, 420, 200, 50, 60, 50, 80, 60];   // meteor: durasi frame 0–7 (naik, menggantung di puncak, jatuh, ayun ×3, sayat ×2)
const HENTI = { terjang: 240, meteor: 420 };      // hit-stop (ms): gerak membeku saat bilah mengenai
const KILAT = { putih: [80, 80], merah: [80, 80], emas: [70, 70], sayat: [90, 90, 90] };   // impact frame: lama tiap gambar (ms)
const JEDA_TERJANG = 380;                         // napas setelah terjangan, sebelum pukulan berikutnya
const JEMAS = ['#fffceb', '#ffd66e', '#de9632'];
const U = () => px / sk;   // satuan dunia per piksel native
function dunia(e, l) { return [e.x + e.hadap * (l[0] - 40) * U(), e.y + (57 - l[1]) * U()]; }


/* ---------- Meteor ---------- */
const ultBaru = () => { G.ult = { aura: 0, jejak: [], pita: [], tinta: [], say: null, kilau: null, para: null, dmg: [], KJ: 1, mulai: G.t }; };
const impact = (jenis, titik = null) => { const d = KILAT[jenis]; G.impact = { jenis, titik, d, mulai: G.t, sampai: G.t + d.reduce((a, b) => a + b, 0) }; };
/* Damage satu pukulan. Hanya pukulan terakhir (akhir) yang boleh menumbangkan musuh. Angkanya dijumlahkan di atas layar. */
function kenaUlt(n, akhir) {
  const go = G.gob; G.ult.dmg.push(n); G.ult.dmgT = G.t;
  kenaMusuh(akhir ? n : Math.min(n, Math.max(0, G.hpG - 1)), { dorong: 0, bonus: 0 }); G.angka.pop();
  if (G.musuh === 'boneka') main(go, 'g_kena');   // boneka jerami tidak punya nyawa: selalu bergoyang
}
/* ---------- Terjang: menembus musuh sampai xb. ke = 0 (terjang) atau 1 (terjang balik) ---------- */
async function terjang(xb, ke, nilaiDmg, dariCharge = false) {
  const h = G.hero, go = G.gob, xa = h.x, jarak = xb - xa, arah = jarak < 0 ? -1 : 1, tot = DDX.reduce((a, b) => a + b, 0);
  G.ult.aura = 0; h.hadap = arah; debu(xa);
  let c = 0, jadwal = DDUR.map((d, f) => { const x0 = xa + jarak * c / tot; c += DDX[f]; return { f, d, x0, x1: xa + jarak * c / tot }; });
  if (dariCharge) { jadwal = jadwal.slice(2); const d0 = jadwal[0].x0 - xa; jadwal.forEach(s => { s.x0 -= d0; s.x1 -= d0; }); }   // pose charge sudah menjadi ancang-ancang
  const kenaDi = jadwal.find(s => (s.x0 - go.x) * (s.x1 - go.x) <= 0) || jadwal[3];
  for (const s of jadwal) {
    await gerak(s.d, u => {
      h.x = lerp(s.x0, s.x1, u); h.paksa = { kunci: 'u_dash', f: s.f };
      const p = ULT.dashPucuk[s.f]; if (p) G.ult.jejak.push({ p: dunia(h, p), t: G.t });
    });
    if (s === kenaDi) { G.ult.tinta.push({ i: ke, t: G.t }); kenaUlt(nilaiDmg, false); impact(ke ? 'merah' : 'putih'); G.goyang = G.t + HENTI.terjang + 80; await tunggu(HENTI.terjang); }
  }
  h.x = xb; debu(xb, 0.8); h.paksa = { kunci: 'u_dash', f: 11 }; await tunggu(120);
  h.hadap = -arah; h.paksa = null; main(h, 'diam'); await tunggu(JEDA_TERJANG);
}
/* Terjangan yang terbuka, selalu berakhir di xKiri (tempat meteor dimulai). dmg = [terjang, terjang balik], 0 = dilewati. */
async function duaTerjang(dmg, xKiri) {
  const h = G.hero, go = G.gob, ada = [0, 1].filter(i => dmg[i]);
  if (ada.length === 2) {
    await terjang(Math.min(go.x + 1.1, XMAKS - 0.35), 0, dmg[0], true); await terjang(xKiri, 1, dmg[1]);
  } else if (ada.length) {   // hanya satu: menebas dari depan, lalu mundur
    const i = ada[0], xa = h.x, xb = go.x - 1; G.ult.aura = 0; debu(xa);
    await gerak(420, u => { h.x = lerp(xa, xb, keluar(u)); h.paksa = { kunci: 'u_dash', f: 3 + Math.min(4, Math.floor(u * 5)) }; const p = ULT.dashPucuk[h.paksa.f]; if (p) G.ult.jejak.push({ p: dunia(h, p), t: G.t }); });
    G.ult.tinta.push({ i, t: G.t }); kenaUlt(dmg[i], false); impact(i ? 'merah' : 'putih'); G.goyang = G.t + HENTI.terjang + 80; await tunggu(HENTI.terjang + 160);
    await dashMundur(xKiri); await tunggu(JEDA_TERJANG);
  }
  h.hadap = 1;
}
/* Meteor ke kaki musuh. o = persamaan yang dilalui (null = lengkung bawaan setinggi TOP). */
async function meteor(o, nilaiDmg) {
  const h = G.hero, go = G.gob, u = U(), y0 = h.y, xs = h.x;
  const X0 = xs + 12 * u, X1 = go.x - (o ? 0.15 : 17 * u), TOP = 3.4, fR = o ? x => nilai(o, x) : null;   // fR: lintasan = persamaan pilihan siswa
  G.ult.aura = 0;
  // lari 1 langkah + injak tolakan (frame Terjang Lari rinci 1 dan 2)
  h.hadap = 1;
  let m = G.t; while (G.t - m < 70) { h.x = xs + 6 * u * (G.t - m) / 70; h.paksa = { kunci: 'lompat', f: 1 }; await tunggu(16); }
  m = G.t; while (G.t - m < 80) { h.x = xs + 6 * u + 6 * u * (G.t - m) / 80; h.paksa = { kunci: 'lompat', f: 2 }; await tunggu(16); }
  G.ult.tinta = []; debu(h.x, 1.3);   // bekas silang dua terjangan hilang saat meteor lepas landas
  const HS = HENTI.meteor, T0 = G.t, TP = T0 + UD[0], TJ = TP + UD[1], T1 = T0 + UD.reduce((a, b) => a + b, 0) + HS, T_HIT = T0 + UD.slice(0, 6).reduce((a, b) => a + b, 0) + 30;
  G.ult.para = { X0, X1, y0, TOP, sampai: T_HIT + 300, R: fR ? { f: fR, o, x0: Math.min(o.p, o.q), x1: Math.max(o.p, o.q) } : null };
  const ujung = [0]; for (let i = 0; i < UD.length; i++) ujung.push(ujung[i] + UD[i] + (i === 6 ? HS : 0));
  // bilah mengenai saat telapak pendekar setinggi badan musuh, seberapa pun curam lengkungnya
  const tinggiDi = v => fR ? Math.max(0, fR(X0 + (X1 - X0) * v)) : y0 + 4 * TOP * v * (1 - v), badan = G.musuh === 'shaman' ? 1.2 : 0.6;
  let vKena = 0.6; while (vKena < 0.97 && tinggiDi(vKena) > badan) vKena += 0.01;
  let sudahKena = false, sudahPuncak = false;
  while (G.t < T1) {
    const el = G.t - T0, tc = G.t - Math.min(HS, Math.max(0, G.t - T_HIT));
    const v = tc < TP ? 0.48 * keluar((tc - T0) / (TP - T0)) : tc < TJ ? 0.48 + 0.04 * (tc - TP) / (TJ - TP) : tc < T_HIT ? lerp(0.52, vKena, (tc - TJ) / (T_HIT - TJ)) : Math.min(1, lerp(vKena, 1, (tc - T_HIT) / (T1 - HS - T_HIT)));   // naik, menggantung di puncak, jatuh
    h.x = X0 + (X1 - X0) * v; h.y = tinggiDi(v) * (tc > T_HIT ? Math.max(0, 1 - (tc - T_HIT) / (T1 - HS - T_HIT)) : 1);
    let f = 0; while (f < 7 && el >= ujung[f + 1]) f++;
    h.paksa = { kunci: 'u_meteor', f };
    G.ult.KJ = 1 + 1.2 * Math.min(1, (G.t - T0) / (TP - T0));
    // pita emas: dari 1/4 bilah sampai pucuk
    const p = ULT.metPucuk[f], gr = ULT.metGenggam[f] || (() => { const dx = 40 - p[0], dy = 41 - p[1], L = Math.hypot(dx, dy) || 1; return [p[0] + dx * 17 / L, p[1] + dy * 17 / L]; })();
    const pw = dunia(h, p), gw = dunia(h, gr);
    G.ult.pita.push({ b: [gw[0] + (pw[0] - gw[0]) * 0.25, gw[1] + (pw[1] - gw[1]) * 0.25], p: pw, t: G.t });
    if (!sudahPuncak && G.t >= TP) {
      sudahPuncak = true; G.ult.kilau = { l: ULT.metPucuk[1], t: G.t };
      impact('emas', pw);
    }
    if (!sudahKena && G.t >= T_HIT) {
      sudahKena = true;
      // sayatan melengkung mengikuti busur pedang, memotong pinggang goblin (piksel native relatif telapak goblin, layar)
      const gS = [SX(gw[0]), SY(gw[1])], tS = [SX(go.x) - 2 * px, SY(go.y) - 15 * px];
      const am = Math.atan2(tS[1] - gS[1], tS[0] - gS[0]), r = 20;
      G.ult.say = { cx: (tS[0] - SX(go.x)) / px - Math.cos(am) * r, cy: (tS[1] - SY(go.y)) / px - Math.sin(am) * r, r, a0: am - 0.63, a1: am + 0.56, t: G.t };
      kenaUlt(nilaiDmg, true); impact('sayat', [go.x - 2 * u, go.y + 15 * u]); G.goyang = G.t + HS + 200;
    }
    await tunggu(16);
  }
  // terdorong 10 piksel setelah hit-stop
  const gx0 = go.x; m = G.t;
  h.y = fR ? 0 : y0; h.x = X1; debu(X1, 1.6);
  const darat = [[{ kunci: 'u_meteor', f: 8 }, 290], [{ kunci: 'u_dash', f: 11 }, 130], [{ kunci: 'u_dash', f: 12 }, 120]];
  for (const [pk, d] of darat) {
    const ms = G.t;
    while (G.t - ms < d) { h.paksa = pk; const f = Math.min(1, (G.t - m) / 160); go.x = gx0 + 10 * u * (1 - (1 - f) ** 2); await tunggu(16); }
  }
  h.paksa = null; main(h, 'diam');
}
/* ---------- Gambar ---------- */
const pxd = (x, y) => [SX(x), SY(y)];
function ultBelakang() {   // di belakang pendekar: aura, bekas terjangan, sayatan, pita emas, lintasan meteor
  const U_ = G.ult; if (!U_) return;
  const go = G.gob, gX = SX(go.x + go.dorong * Math.max(0, 1 - (G.t - go.t0) / 300)), gY = SY(go.y);
  if (U_.para && G.t < U_.para.sampai) {   // lintasan parabola meteor, putus-putus
    const P = U_.para; g.save(); g.fillStyle = 'rgba(255,228,170,0.55)';
    if (P.R) {   // meteor mengikuti persamaan pilihan siswa: lengkung emas dari titik pijak ke kaki musuh + rumusnya
      const { f, x0, x1, o } = P.R;
      g.strokeStyle = 'rgba(255,214,110,0.95)'; g.lineWidth = Math.max(2, sk * 0.06); g.setLineDash([sk * 0.16, sk * 0.1]);
      g.beginPath(); for (let i = 0; i <= 60; i++) { const x = x0 + (x1 - x0) * i / 60, y = Math.max(0, f(x)); i ? g.lineTo(SX(x), SY(y)) : g.moveTo(SX(x), SY(y)); } g.stroke(); g.setLineDash([]);
      g.font = `700 ${Math.round(Math.max(12 * DPR, sk * 0.3))}px "Atkinson Hyperlegible", system-ui, sans-serif`;
      tulisPotong(potongRumus(o), SX((x0 + x1) / 2), SY(Math.max(0.5, f((x0 + x1) / 2) * 0.3)), true);   // di dalam lengkung: tidak tertutup pendekar maupun jumlah damage
      g.restore();
    } else {
      for (let i = 0; i <= 40; i++) { const v = i / 40, [x, y] = pxd(P.X0 + (P.X1 - P.X0) * v, P.y0 + 4 * P.TOP * v * (1 - v)); g.fillRect(x - px * 0.5, y - 16 * px, px, px); }
      g.restore();
    }
  }
  for (const tn of U_.tinta) tinta(tn.i, G.t - tn.t, gX, gY);
  if (U_.say) sayatan(G.t - U_.say.t, gX, gY);
  pita();
  if (U_.aura > 0) { const s = 'aura' + Math.min(3, U_.aura); sprite(G.hero, s, frameDari(STRIP[s], G.t), 1); }
}
function ultDepan() {   // di depan: jejak emas pucuk (terjang), kilau pucuk, jumlah damage
  const U_ = G.ult; if (!U_) return;
  const umur = 170;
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
    const lt = g.measureText(teks).width * 0.63, x = lebar ? W / 2 : Math.max(lt, Math.min(W - lt, SX(G.gob.x))), y = lebar ? sk * 0.8 : SY(G.gob.y + 2.3);
    const s = Math.min(1, (G.t - U_.dmgT) / 120), sc = 1 + 0.25 * (1 - s);
    g.translate(x, y); g.scale(sc, sc);
    g.lineWidth = 5 * DPR; g.strokeStyle = '#000'; g.strokeText(teks, 0, 0); g.fillStyle = '#ffd34a'; g.fillText(teks, 0, 0); g.restore();
  }
}
/* Bekas tebasan terjangan (dua garis bersilang di badan musuh). polos = warna siluet saat impact frame. */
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
  let st = 0; for (let e = G.t - I.mulai; st < I.d.length - 1 && e >= I.d[st]; st++) e -= I.d[st];
  const W2 = {
    emas: [['#fff6d6', '#281810'], ['#281810', '#ffce5a']],
    putih: [['#ffffff', '#000000'], ['#ffffff', '#000000']],
    merah: [['#c8141e', '#000000'], ['#14080c', '#c8141e']],
    sayat: [['#ffffff', '#000000'], ['#000000', '#ffffff'], ['#281810', '#ffce5a']],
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
