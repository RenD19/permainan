/* Kemunculan bola arwah Goblin Shaman (Level 1 dan 4-1): api arwah kecil berpusar ke akar dan memadat menjadi bola.
   gambar(g, x, y, u, v, bola): x, y = titik akar di kanvas; u = 0..1 kemunculan; v = null, atau 0..1 sisa cahaya setelah bola terbang;
   bola(skala, frame) menggambar bola yang sudah jadi. 1 satuan = 1 piksel sprite, jadi atur skala kanvas sebelum memanggilnya.
   ekor(u) = 0..1 panjang ekor yang sudah tumbuh. Tampilkan hanya sesudah siswa memilih jawaban: letaknya adalah akar yang dicari. */
'use strict';
const PusaranArwah = (() => {
  const LAMA = 800, SISA = 420;   // ms
  const ARWAH = ['#2a0a40', '#7a28a8', '#b24ce2', '#e2b4fa', '#ffffff'], bagian = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a))), pelan = u => 1 - (1 - u) ** 3;
  function gambar(g, x, y, u, v, bola) {
    const cakram = (cx, cy, r, c) => { g.fillStyle = ARWAH[c]; for (let j = -Math.floor(r); j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(Math.round(cx) - w, Math.round(cy) + j, w * 2 + 1, 1); } };
    if (v !== null) { for (let i = 0; i < 8; i++) { const s = i / 8 * Math.PI * 2 + .3, r = 14 + 30 * pelan(v); cakram(x + r * Math.cos(s), y + r * Math.sin(s) - 8 * v, v < .5 ? 1.5 : 1, v < .5 ? 3 : 1); } return; }
    for (let i = 0; i < 11; i++) { const k = bagian(u, i / 11 * .3, i / 11 * .3 + .44); if (k <= 0 || k >= 1) continue;
      for (let j = 9; j >= 0; j--) { const q = k - j * .028; if (q <= 0) continue; const r = 66 * (1 - q * q), s = i * 2.4 + q * 3, px = x + r * Math.cos(s), py = y - 14 * (1 - q) + r * .55 * Math.sin(s); if (j) cakram(px, py, 4 * (1 - j / 10), j < 4 ? 2 : 1); else { cakram(px, py, 5, 0); cakram(px, py, 4, 3); cakram(px - 1, py - 1, 2, 4); } } }
    const b = bagian(u, .3, .76), r = (3 + 16 * b) * (1 + .08 * Math.sin(u * 60)); if (b === 1) bola(1 + .18 * (1 - bagian(u, .76, .92)), u < .92 ? 2 : 0); else if (b > 0) for (const [geser, k, c] of [[0, 1 + 1 / r, 0], [0, 1, 1], [.1, .84, 2], [.18, .62, 3], [.25, .36, 4]]) cakram(x - r * geser, y - r * geser, r * k, c);
    const c = bagian(u, .76, 1); if (c > 0 && c < 1) { const jari = 18 + 34 * pelan(c), d = c < .5 ? 3 : 2; g.fillStyle = ARWAH[c < .5 ? 4 : 2]; for (let i = 0; i < 260; i++) if (i / 26 % 1 >= c * .7) g.fillRect(Math.round(x + jari * Math.cos(i / 130 * Math.PI) - d / 2), Math.round(y + jari * Math.sin(i / 130 * Math.PI) - d / 2), d, d); }
  }
  return { gambar, ekor: u => bagian(u, .85, 1), LAMA, SISA };
})();
