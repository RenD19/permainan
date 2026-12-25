/* Parabola Puzzle: kenai semua sasaran dalam jatah serangan. Tanpa musuh, nyawa, hitung cepat, atau waktu.
   Data dan penilaian ada di soal.js; berkas ini mengatur panel, kanvas, dan lompatan. */
const { ATURAN, PUZZLE, tinggi, puncak, nilai, semuaSolusi } = SOAL;
const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), LAJU = Q.get('cepat') ? 6 : 1;
const WARNA = ['#ffd35c', '#7fe0d0', '#ff9d7a'], KUNCI = 'permainan.bintang.puzzle.';
const simpan = { baca: k => { try { return +localStorage.getItem(KUNCI + k) || 0; } catch (e) { return 0; } }, tulis: (k, v) => { try { localStorage.setItem(KUNCI + k, v); } catch (e) { /* mode privat */ } } };
const pecahan = ([n, d]) => d === 1 ? (n === 1 ? '' : n) : `<span class="pc"><span>${n}</span><span>${d}</span></span>`;
const faktor = p => p ? `(x − ${p})` : 'x';
const rumus = l => { const satu = l.p && l.q; return `y = −${pecahan(l.a)}${satu ? faktor(l.p) + faktor(l.q) : `x${l.p + l.q ? faktor(l.p + l.q) : ''}`}`; };
const angka = v => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−');

/* ---------- Keadaan ---------- */
let P, G;
function mulai(i) {
  P = PUZZLE[i];
  G = { i, serangan: [], isi: kosong(), jejak: null, sibuk: false, selesai: false, batal: 0, meleset: 0, petunjuk: 0, tingkat: 0, gagal: 0, tanda: [], sumbu: null, awal: Date.now(),
    hero: { x: P.mulai, y: 0, f: 1, frame: null } };
  kata(P.pesan, 'tenang'); gambarPanel(); kotor = true;
}
const kosong = () => ({ q: '', n: '', d: null, pilih: 'q' });   // d null = a bilangan bulat
const pijakan = () => G.serangan.length ? G.serangan[G.serangan.length - 1].q : P.mulai;
const sisa = () => P.sasaran.filter(s => !G.serangan.some(l => l.kena.includes(s)));
const habis = () => G.serangan.length === P.jatah;

/* ---------- Panel ---------- */
const POTRET = { tenang: 0, jelas: 1, petunjuk: 2, bangga: 3, khawatir: 4, ayo: 5 };
function kata(teks, muka, kelas = '') { $('umpan').innerHTML = teks.replace(/\b([xya]) = /g, '$1\u00a0=\u00a0'); $('umpan').className = kelas; $('potret').style.setProperty('--p', POTRET[muka]); }
function tombol(teks, kelas, fn, mati) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = teks; b.className = kelas; b.disabled = !!mati; b.addEventListener('click', fn); return b; }
function gambarPanel() {
  $('pilih').replaceChildren(...PUZZLE.map((z, i) => {
    const n = simpan.baca(z.id), b = tombol(`${z.nama}<span aria-hidden="true">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`, '', () => { if (!G.sibuk) mulai(i); });
    b.setAttribute('aria-pressed', i === G.i); b.setAttribute('aria-label', `Puzzle ${z.nama}, ${n} dari 3 bintang`); return b;
  }));
  const slot = [];
  for (let i = 0; i < P.jatah; i++) {
    const d = document.createElement('div'); d.style.setProperty('--w', WARNA[i]); const no = document.createElement('span'); no.className = 'no'; no.textContent = i + 1; d.append(no);
    const l = G.serangan[i];
    if (l) { const r = document.createElement('span'); r.innerHTML = rumus(l); d.append(r); }
    else if (i === G.serangan.length) { d.className = 'kini'; d.append(isian()); }
    else { d.className = 'nanti'; d.append('Belum disusun'); }
    slot.push(d);
  }
  $('slot').replaceChildren(...slot);
  const main = !G.selesai && !habis(); $('tuts').hidden = !main;
  const A = $('aksi'); A.className = 'aksi' + (main ? '' : ' usai');
  const batal = tombol('↶ Batalkan', 'kecil', batalkan, G.sibuk || !G.serangan.length || G.selesai);
  batal.setAttribute('aria-label', 'Batalkan serangan terakhir');
  if (G.selesai) {
    const akhir = G.i === PUZZLE.length - 1;
    A.replaceChildren(tombol('Main lagi', 'kecil', () => mulai(G.i)), akhir ? tombol('Kembali ke menu', 'play', () => { location.href = '../index.html?menu=mini'; }) : tombol('Puzzle berikutnya', 'play', () => mulai(G.i + 1)));
  } else if (!main) A.replaceChildren(tombol('Ulang dari awal', 'kecil', ulang, G.sibuk), tombol('↶ Batalkan terakhir', 'play', batalkan, G.sibuk));
  else A.replaceChildren(batal, tombol('Tanya Nenek', 'kecil' + (G.gagal >= 3 ? ' tawar' : ''), tanya, G.sibuk), tombol('Serang!', 'play', serang, G.sibuk));
}
/* Mode pratinjau: serangan yang tepat dari pijakan ini. Kunci di soal.js didahulukan; bila siswa memakai susunan lain, dicari yang masih bisa menyelesaikan puzzle. */
const sesuaiKunci = () => G.serangan.every((l, i) => l.q === P.jawaban[i].q && l.a[0] === P.jawaban[i].a[0] && l.a[1] === P.jawaban[i].a[1]);
function kunci() {
  const n = G.serangan.length, l = sesuaiKunci() ? P.jawaban[n] : (semuaSolusi({ mulai: pijakan(), sasaran: sisa() }, P.jatah - n)[0] || [])[0];
  return l ? `y = −${pecahan(l.a) || 1}${faktor(pijakan())}(x − ${l.q})` : '↶ Batalkan';
}
function isian() {
  const w = document.createElement('span'), I = G.isi; w.className = 'rm';
  const k = (nama, label) => { const b = tombol(I[nama] || '&nbsp;', 'kotak' + (I.pilih === nama ? ' on' : '') + (G.kurang === nama ? ' kurang' : ''), () => { I.pilih = nama; G.kurang = null; gambarPanel(); }, G.sibuk); b.setAttribute('aria-label', `${label}: ${I[nama] || 'kosong'}`); return b; };
  w.append('y = −');
  if (I.d === null) w.append(k('n', 'Nilai a'));
  else { const f = document.createElement('span'); f.className = 'bagi'; f.append(k('n', 'Pembilang a'), document.createElement('hr'), k('d', 'Penyebut a')); w.append(f); }
  w.append(faktor(pijakan()) + '(x − ', k('q', 'Titik mendarat'), ')'); w.insertAdjacentHTML('beforeend', Kunci.teks(kunci())); return w;
}
function tekan(t) {
  if (G.sibuk || G.selesai || habis()) return; const I = G.isi; G.kurang = null;
  if (t === 'hapus') { if (I[I.pilih]) I[I.pilih] = I[I.pilih].slice(0, -1); else if (I.pilih === 'd') { I.d = null; I.pilih = 'n'; } }
  else if (t === 'bagi') { if (I.d === null) { I.d = ''; I.pilih = I.n ? 'd' : 'n'; } else { I.d = null; I.pilih = 'n'; } }
  else { const v = I[I.pilih] === '0' ? t : I[I.pilih] + t; if (v.length <= 2) I[I.pilih] = v; }
  gambarPanel();
}
for (const [t, teks, label] of [...'12345'].map(c => [c, c]).concat([['bagi', 'a/b', 'Tulis a sebagai pecahan']], [...'67890'].map(c => [c, c]), [['hapus', '⌫', 'Hapus']])) { const b = tombol(teks, '', () => tekan(t)); if (label) b.setAttribute('aria-label', label); $('tuts').append(b); }
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^\d$/.test(e.key)) tekan(e.key); else if (e.key === '/') { tekan('bagi'); e.preventDefault(); } else if (e.key === 'Backspace') { tekan('hapus'); e.preventDefault(); }
  else if (e.key === 'Enter' && e.target === document.body) serang();
});

/* ---------- Bermain ---------- */
function baca() {
  const I = G.isi, p = pijakan();
  const salah = (kotak, teks) => { G.kurang = kotak; if (kotak) I.pilih = kotak; kata(teks, 'jelas'); gambarPanel(); return null; };
  if (I.q === '') return salah('q', 'Isi dulu titik mendaratnya.');
  if (!+I.n) return salah('n', I.n === '' ? 'Isi dulu nilai a.' : 'Nilai a tidak boleh 0. Lompatannya jadi datar.');
  if (I.d !== null && !+I.d) return salah('d', 'Isi penyebutnya dengan angka selain 0.');
  const q = +I.q;
  if (q === p) return salah('q', `Kamu sudah berdiri di x = ${p}. Pilih titik mendarat yang lain.`);
  if (q > ATURAN.xMaks) return salah('q', `Arena hanya sampai x = ${ATURAN.xMaks}.`);
  const fpb = (a, b) => b ? fpb(b, a % b) : a, d = I.d === null ? 1 : +I.d, g = fpb(+I.n, d);
  return { p, q, a: [+I.n / g, d / g] };
}
async function serang() {
  if (G.sibuk || G.selesai || habis()) return;
  const l = baca(); if (!l) return;
  const ini = G; G.sibuk = true; G.jejak = null; G.tanda = []; G.sumbu = null; gambarPanel();
  const s = sisa(), N = nilai(l, s); l.kena = N.kena; G.aktif = l; G.u = 0;
  await lompat(l); if (G !== ini) return;
  G.aktif = null; G.sibuk = false;
  if (N.hasil !== 'kena') {
    G.meleset++; G.gagal++; G.jejak = l; G.hero.x = l.p; G.hero.y = 0; G.hero.f = l.q > l.p ? 1 : -1; kata(sebab(l, s, N), 'khawatir', 'salah');
  } else {
    G.serangan.push(l); G.isi = kosong(); G.tingkat = 0; const r = sisa();
    if (!r.length) return menang();
    const n = l.kena.length;
    if (habis()) { G.gagal++; kata(`Kena ${n} sasaran, tetapi masih ada ${r.length} yang tersisa dan jatah serangan habis. Pasangan sasaran mana yang perlu diganti?`, 'khawatir', 'salah'); }
    else if (P.jatah - G.serangan.length === 1 && r.some(t => t[0] < l.q) && r.some(t => t[0] > l.q)) kata(`Kena ${n} sasaran. Sisanya ada di kiri dan di kanan pijakanmu. Bisakah satu lompatan mengenai semuanya?`, 'jelas');
    else kata(`Kena ${n} sasaran! Sekarang kamu berdiri di x = ${l.q}.`, 'bangga', 'benar');
  }
  gambarPanel(); kotor = true;
}
/* Umpan balik meleset: sebutkan tinggi lompatan di satu sasaran yang dilewati, bukan jawabannya. */
function sebab(l, s, N) {
  if (N.hasil === 'tinggi') return `Terlalu tinggi! Puncak lompatanmu di y = ${angka(puncak(l))}, di luar layar.`;
  const lewat = s.filter(t => t[0] > Math.min(l.p, l.q) && t[0] < Math.max(l.p, l.q));
  if (!lewat.length) return `Tidak ada sasaran antara x = ${Math.min(l.p, l.q)} dan x = ${Math.max(l.p, l.q)}.`;
  const y = t => { const [n, d] = tinggi(l, t[0]); return n / d; }, t = lewat.reduce((a, b) => Math.abs(y(b) - b[1]) < Math.abs(y(a) - a[1]) ? b : a);
  const h = angka(y(t)); return `Meleset. Di x = ${t[0]} lompatanmu setinggi ${h}, ${y(t) > t[1] ? 'lebih tinggi' : 'lebih rendah'} dari sasaran (${t[0]}, ${t[1]}).`;
}
function bersih() { G.isi = kosong(); G.jejak = null; G.tanda = []; G.sumbu = null; G.tingkat = 0; G.kurang = null; G.hero.x = pijakan(); G.hero.f = 1; gambarPanel(); kotor = true; }
function batalkan() { if (G.sibuk || G.selesai || !G.serangan.length) return; G.serangan.pop(); G.batal++; bersih(); kata(`Kamu kembali ke x = ${pijakan()}. Susun ulang serangan ${G.serangan.length + 1}.`, 'ayo'); }
function ulang() { if (G.sibuk) return; G.batal++; G.serangan = []; bersih(); kata('Mulai lagi dari pijakan pertama. ' + P.pesan, 'ayo'); }
function tanya() {
  if (G.sibuk || G.selesai || habis()) return; G.petunjuk++;
  const ke = G.serangan.length;
  if (!sesuaiKunci()) { kata('Dari pijakan ini sasaran yang tersisa tidak bisa kena semua. Batalkan serangan terakhir dan coba pasangan lain.', 'petunjuk'); return; }
  const J = P.jawaban[ke], t = Math.min(G.tingkat, 2); G.tingkat = t + 1;
  G.tanda = J.pasangan; G.sumbu = t && J.sumbu ? J.sumbu : null; kata(J.petunjuk[t], 'petunjuk'); kotor = true;
}
function menang() {
  G.selesai = true; const b = G.petunjuk ? 1 : G.batal + G.meleset ? 2 : 3, lama = Math.round((Date.now() - G.awal) / 1000);
  if (b > simpan.baca(P.id)) simpan.tulis(P.id, b);
  G.bintang = b;
  kata(`<b>${'★'.repeat(b)} Semua sasaran kena!</b> ${P.penutup}<br><small>Meleset ${G.meleset} · dibatalkan ${G.batal} · petunjuk ${G.petunjuk} · ${Math.floor(lama / 60)}:${String(lama % 60).padStart(2, '0')}${b < 3 ? '. ' + (b === 1 ? 'Tanpa petunjuk = ★★' : 'Tanpa meleset dan batal = ★★★') : ''}</small>`, 'bangga', 'benar');
  gambarPanel(); kotor = true;
}

/* ---------- Kanvas ---------- */
const cv = $('cv'), c = cv.getContext('2d'), S = {}; let U, X0, Y0, latar, kotor = true, jam = 0;
const X = x => X0 + x * U, Y = y => Y0 - y * U;
const muat = Promise.all(['latar-langit', 'latar-pohon-jauh', 'latar-pohon-dekat', 'latar-tanah', 'diam', 'lompat-tebas'].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = `../duel-pertama/sprite/${n}.png`; S[n] = i; })));
function ukur() {
  const r = cv.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.max(1, Math.round(r.width * k)); cv.height = Math.max(1, Math.round(r.height * k));
  U = Math.min(cv.width / 11.3, cv.height / 8.3); X0 = (cv.width - 10 * U) / 2; Y0 = Math.min(cv.height - U * .85, (cv.height + 7.3 * U) / 2);
  // Latar digambar sekali per ukuran layar
  latar = document.createElement('canvas'); latar.width = cv.width; latar.height = cv.height; const g = latar.getContext('2d'), W = cv.width, H = cv.height; g.imageSmoothingEnabled = false;
  const ubin = (im, h, y) => { if (!im.width) return; const w = im.width * h / im.height; for (let x = 0; x < W; x += w) g.drawImage(im, Math.round(x), Math.round(y), Math.ceil(w) + 1, Math.round(h)); };
  g.fillStyle = '#24406b'; g.fillRect(0, 0, W, H); ubin(S['latar-langit'], Y0 + 2, 0); ubin(S['latar-pohon-jauh'], U * 3.6, Y0 - U * 3.5); ubin(S['latar-pohon-dekat'], U * 4.8, Y0 - U * 4.75);
  g.fillStyle = 'rgba(16,14,34,.5)'; g.fillRect(0, 0, W, Y0);
  g.fillStyle = '#5b4030'; g.fillRect(0, Y0, W, H - Y0); ubin(S['latar-tanah'], U * 2.6, Y0 - U * .85);
  g.lineWidth = Math.max(1, U / 40); g.strokeStyle = 'rgba(255,255,255,.17)'; const garis = (a, b, x, y) => { g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); };
  for (let x = 0; x <= 10; x++) garis(X(x), 0, X(x), Y0); for (let y = 1; Y(y) > 0; y++) garis(0, Y(y), W, Y(y));
  g.strokeStyle = '#f2e6c4'; g.lineWidth = Math.max(2, U / 18); garis(0, Y0, W, Y0); garis(X(0), 0, X(0), Y0);
  g.textAlign = 'center'; for (let x = 0; x <= 10; x++) tulis(g, x, X(x), Y0 + U * .52, .42); for (let y = 1; y <= 7; y++) tulis(g, y, X(0) - U * .33, Y(y) + U * .13, .36);
  kotor = true;
}
function tulis(g, t, x, y, k, w = '#fff') { g.font = `700 ${Math.max(11, U * k)}px "Atkinson Hyperlegible", sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = U * .11; g.strokeStyle = '#151226'; g.strokeText(t, x, y); g.fillStyle = w; g.fillText(t, x, y); }
function kurva(l, w, sampai = 1, pudar = 1) {
  c.globalAlpha = pudar; for (const [t, s] of [[.17, '#151226'], [.085, w]]) { c.strokeStyle = s; c.lineWidth = U * t; c.setLineDash(t > .1 ? [] : [U * .24, U * .13]); c.beginPath(); for (let i = 0; i <= 60 * sampai; i++) { const x = l.p + (l.q - l.p) * i / 60, [n, d] = tinggi(l, x); c.lineTo(X(x), Y(n / d)); } c.stroke(); } c.setLineDash([]); c.globalAlpha = 1;
}
function gambar() {
  if (!G || !latar) return; c.imageSmoothingEnabled = false; c.drawImage(latar, 0, 0);
  if (G.sumbu !== null) { c.strokeStyle = '#ffd35c'; c.lineWidth = U * .06; c.setLineDash([U * .2, U * .15]); c.beginPath(); c.moveTo(X(G.sumbu), Y(6.6)); c.lineTo(X(G.sumbu), Y0); c.stroke(); c.setLineDash([]); tulis(c, 'x = ' + angka(G.sumbu), X(G.sumbu), Y(6.75), .38, '#ffd35c'); }
  G.serangan.forEach((l, i) => kurva(l, WARNA[i])); if (G.jejak) kurva(G.jejak, '#e0533f', 1, .75); if (G.aktif) kurva(G.aktif, WARNA[G.serangan.length], G.u);
  const xs = P.sasaran.map(s => s[0]);
  for (const s of P.sasaran) {
    const [x, y] = s, a = G.aktif, i = G.serangan.findIndex(l => l.kena.includes(s)), baru = a && a.kena.includes(s) && (x - a.p) / (a.q - a.p) <= G.u, k = i >= 0 || baru, w = k ? WARNA[i >= 0 ? i : G.serangan.length] : '#c8413c', r = U * (baru ? .4 : .32);
    if (!k && G.tanda.includes(x)) { c.strokeStyle = '#ffd35c'; c.lineWidth = U * .09; c.beginPath(); c.arc(X(x), Y(y), U * .5, 0, 7); c.stroke(); }
    for (const [q, z] of [[r + U * .07, '#151226'], [r, w], [r * .66, '#f6ecd2'], [r * .33, w]]) { c.fillStyle = z; c.beginPath(); c.arc(X(x), Y(y), q, 0, 7); c.fill(); }
    // label berselang atas/bawah bila sasaran di sebelah kirinya menempel, supaya koordinat tidak bertumpuk
    const bawah = xs.includes(x - 1) && !xs.includes(x - 2); tulis(c, k ? '✓' : `(${x}, ${y})`, X(x), bawah ? Y(y) + U * .78 : Y(y) - U * .52, .36, k ? w : '#fff');
  }
  const h = G.hero, im = h.frame === null ? S.diam : S['lompat-tebas'], f = h.frame === null ? Math.floor(jam / 240) % 4 : h.frame, z = Math.max(.5, Math.round(U / 62 * 4) / 4);
  c.save(); c.translate(X(h.x), Y(h.y) + 3 * z); c.scale(h.f * z, z); c.drawImage(im, f * 192, 0, 192, 120, -80, -114, 192, 120); c.restore();
}
function lompat(l) {
  const h = G.hero, G0 = G, D = (650 + 90 * Math.abs(l.q - l.p)) / LAJU, siap = 260 / LAJU, tutup = 380 / LAJU, meleset = !l.kena.length; h.f = l.q > l.p ? 1 : -1;
  return new Promise(r => {
    const t0 = performance.now(); (function langkah(t) {
      if (G !== G0) return r(); const e = t - t0; kotor = true;
      if (e < siap) h.frame = 1;
      else if (e < siap + D) { const u = (e - siap) / D, [n, d] = tinggi(l, l.p + (l.q - l.p) * u); G.u = u; h.x = l.p + (l.q - l.p) * u; h.y = n / d; h.frame = u < .12 ? 2 : u < .4 ? 3 : u < .68 ? 4 : 5; }
      else { G.u = 1; h.x = l.q; h.y = 0; h.frame = e < siap + D + tutup * .6 ? 6 : 7; if (e > siap + D + tutup + (meleset ? 250 / LAJU : 0)) { h.frame = null; return r(); } }
      requestAnimationFrame(langkah);
    })(t0);
  });
}
/* Hanya menggambar ulang bila ada yang berubah; napas pendekar cukup 4 kali per detik. */
(function putar(t) { const n = Math.floor(t / 240); if (kotor || n !== Math.floor(jam / 240)) { jam = t; kotor = false; gambar(); } requestAnimationFrame(putar); })(0);
new ResizeObserver(ukur).observe(cv);
muat.then(() => { ukur(); if (document.fonts) document.fonts.load('700 20px "Atkinson Hyperlegible"').then(ukur, () => {}); });
mulai(Math.min(PUZZLE.length, Math.max(1, +Q.get('puzzle') || 1)) - 1);
