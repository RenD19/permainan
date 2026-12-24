/* =====================================================================
   ULTIMATE · meteor parabola
   ---------------------------------------------------------------------
   Aura 3 tingkat (charge), meteor, impact frame, sayatan. Dipakai di dua
   tempat: ULTIMATE tak terkendali saat crystal didapat dan tutorial kombo
   (crystal.js). Sebelum itu tombol ULTIMATE tidak ada.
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
  metPucuk: [[64, 29], [45, 4], [30, 11], [64, 22], [64, 22], [62.8, 55.6], [62.8, 55.6], [15.2, 50.6], [15.2, 50.6]],
  metGenggam: [null, null, null, [43, 22], [43, 22], [48.4, 45.8], [48.4, 45.8], [31, 42], [31, 42]],
};
const UD = [190, 230, 90, 40, 50, 40, 60, 40], HS = 110;   // durasi frame meteor 0–7; hit-stop saat menyayat
const JEMAS = ['#fffceb', '#ffd66e', '#de9632'];
const U = () => px / sk;   // satuan dunia per piksel native
function dunia(e, l) { return [e.x + e.hadap * (l[0] - 40) * U(), e.y + (57 - l[1]) * U()]; }


/* ---------- Meteor ---------- */
const ultBaru = () => { G.ult = { aura: 0, pita: [], say: null, kilau: null, para: null, dmg: [], KJ: 1, mulai: G.t }; };
function kenaUlt(L) { G.ult.dmg = L; G.ult.dmgT = G.t; kenaMusuh(L.reduce((a, b) => a + b, 0), { dorong: 0, bonus: 0 }); G.angka.pop(); }
/* Meteor ke kaki musuh. o = persamaan yang dilalui (null = lengkung bawaan); nilai = daftar damage yang dijumlahkan. */
async function meteor(o, nilaiDmg) {
  const h = G.hero, go = G.gob, u = U(), y0 = h.y, xs = h.x;
  const X0 = xs + 12 * u, X1 = go.x - 17 * u, TOP = 1.5, fR = o ? x => nilai(o, x) : null;   // fR: lintasan = persamaan pilihan siswa
  G.ult.aura = 0;
  // lari 1 langkah + injak tolakan (frame Terjang Lari rinci 1 dan 2)
  h.hadap = 1;
  let m = G.t; while (G.t - m < 70) { h.x = xs + 6 * u * (G.t - m) / 70; h.paksa = { kunci: 'lompat', f: 1 }; await tunggu(16); }
  m = G.t; while (G.t - m < 80) { h.x = xs + 6 * u + 6 * u * (G.t - m) / 80; h.paksa = { kunci: 'lompat', f: 2 }; await tunggu(16); }
  const T0 = G.t, TP = T0 + UD[0], T1 = T0 + UD.reduce((a, b) => a + b, 0) + HS, T_HIT = T0 + UD.slice(0, 6).reduce((a, b) => a + b, 0) + 30;
  G.ult.para = { X0, X1, y0, TOP, sampai: T_HIT + 300, R: fR ? { f: fR, o, x0: Math.min(o.p, o.q), x1: Math.max(o.p, o.q) } : null };
  const ujung = [0]; for (let i = 0; i < UD.length; i++) ujung.push(ujung[i] + UD[i] + (i === 6 ? HS : 0));
  let sudahKena = false, sudahPuncak = false;
  while (G.t < T1) {
    const el = G.t - T0, tc = G.t - Math.min(HS, Math.max(0, G.t - T_HIT));
    const uu = tc < TP ? 0.5 * (tc - T0) / (TP - T0) : 0.5 + 0.5 * (tc - TP) / (T1 - HS - TP);
    const v = Math.min(1, uu);
    h.x = X0 + (X1 - X0) * v; h.y = fR ? Math.max(0, fR(h.x)) : y0 + 4 * TOP * v * (1 - v);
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
      kenaUlt(nilaiDmg);
      G.impact = { sampai: G.t + 70, mulai: G.t, jenis: 'sayat', titik: [go.x - 2 * u, go.y + 15 * u] }; G.goyang = G.t + HS;
    }
    await tunggu(16);
  }
  // terdorong 10 piksel setelah hit-stop
  const gx0 = go.x; m = G.t;
  h.y = fR ? 0 : y0; h.x = X1;
  const darat = [[{ kunci: 'u_meteor', f: 8 }, 290], [{ kunci: 'u_dash', f: 11 }, 130], [{ kunci: 'u_dash', f: 12 }, 120]];
  for (const [pk, d] of darat) {
    const ms = G.t;
    while (G.t - ms < d) { h.paksa = pk; const f = Math.min(1, (G.t - m) / 160); go.x = gx0 + 10 * u * (1 - (1 - f) ** 2); await tunggu(16); }
  }
  h.paksa = null; main(h, 'diam');
}
/* ---------- Gambar ---------- */
const pxd = (x, y) => [SX(x), SY(y)];
function ultBelakang() {   // di belakang pendekar: aura, sayatan, pita emas, lintasan meteor
  const U_ = G.ult; if (!U_) return;
  const go = G.gob, gX = SX(go.x + go.dorong * Math.max(0, 1 - (G.t - go.t0) / 300)), gY = SY(go.y);
  if (U_.para && G.t < U_.para.sampai) {   // lintasan parabola meteor, putus-putus
    const P = U_.para; g.save(); g.fillStyle = 'rgba(255,228,170,0.55)';
    if (P.R) {   // meteor mengikuti persamaan pilihan siswa: lengkung emas dari titik pijak ke kaki musuh + rumusnya
      const { f, x0, x1, o } = P.R;
      g.strokeStyle = 'rgba(255,214,110,0.95)'; g.lineWidth = Math.max(2, sk * 0.06); g.setLineDash([sk * 0.16, sk * 0.1]);
      g.beginPath(); for (let i = 0; i <= 60; i++) { const x = x0 + (x1 - x0) * i / 60, y = Math.max(0, f(x)); i ? g.lineTo(SX(x), SY(y)) : g.moveTo(SX(x), SY(y)); } g.stroke(); g.setLineDash([]);
      g.font = `700 ${Math.round(Math.max(12 * DPR, sk * 0.3))}px "Atkinson Hyperlegible", system-ui, sans-serif`;
      tulisPotong(potongRumus(o), SX((x0 + x1) / 2), SY(Math.min(f((x0 + x1) / 2) + 1.75, YMAKS - 0.3)), true);   // di atas puncak, tidak tertutup pendekar
      g.restore();
    } else {
      for (let i = 0; i <= 40; i++) { const v = i / 40, [x, y] = pxd(P.X0 + (P.X1 - P.X0) * v, P.y0 + 4 * P.TOP * v * (1 - v)); g.fillRect(x - px * 0.5, y - 16 * px, px, px); }
      g.restore();
    }
  }
  if (U_.say) sayatan(G.t - U_.say.t, gX, gY);
  pita();
  if (U_.aura > 0) { const s = 'aura' + Math.min(3, U_.aura); sprite(G.hero, s, frameDari(STRIP[s], G.t), 1); }
}
function ultDepan() {   // di depan: kilau pucuk, jumlah damage
  const U_ = G.ult; if (!U_) return;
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
  if (I.jenis === 'sayat' && G.ult.say) sayatan(999, gX, gY, st ? '#ffdc78' : '#ffc83c');
  if (I.jenis === 'emas' && I.titik) bintang(...pxd(...I.titik), 2);
}
