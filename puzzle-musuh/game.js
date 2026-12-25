/* Dive Puzzle: bermain sebagai musuh terbang. Kenai semua sasaran dalam jatah sambaran, dari tenggeran ke tenggeran.
   Tanpa nyawa, hitung cepat, atau waktu. Data dan penilaian ada di soal.js; berkas ini mengatur panel, kanvas, dan penerbangan. */
const { ATURAN, PUZZLE, tinggi, nilai, semuaSolusi } = SOAL;
const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), LAJU = Q.get('cepat') ? 6 : 1;
const WARNA = ['#ffd35c', '#7fe0d0', '#ff9d7a'], KUNCI = 'permainan.bintang.dive.';
const simpan = { baca: k => { try { return +localStorage.getItem(KUNCI + k) || 0; } catch (e) { return 0; } }, tulis: (k, v) => { try { localStorage.setItem(KUNCI + k, v); } catch (e) { /* mode privat */ } } };
const pecahan = ([n, d]) => d === 1 ? (n === 1 ? '' : n) : `<span class="pc"><span>${n}</span><span>${d}</span></span>`;
const rumus = l => `y = ${l.a[0] < 0 ? '−' : ''}${pecahan([Math.abs(l.a[0]), l.a[1]])}${l.h ? `(x − ${l.h})` : 'x'}²${l.k ? ` + ${l.k}` : ''}`;
const angka = v => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−');
const titik = ([x, y]) => `(${x}, ${y})`;

/* ---------- Keadaan ---------- */
let P, G;
const kosong = () => ({ s: '', n: '', d: null, h: '', k: '', pilih: 's' });   // d null = a bilangan bulat
function mulai(i) {
  P = PUZZLE[i];
  G = { i, serangan: [], isi: kosong(), jejak: null, sibuk: false, selesai: false, batal: 0, meleset: 0, petunjuk: 0, tingkat: 0, gagal: 0, tanda: [], sumbu: null, awal: Date.now(), hewan: null };
  bertengger(); kata(P.pesan, 'tenang'); gambarPanel();
}
const pijakan = () => G.serangan.length ? G.serangan[G.serangan.length - 1].ke : P.tenggeran[0];
const sisa = () => P.sasaran.filter(s => !G.serangan.some(l => l.kena.includes(s)));
const habis = () => G.serangan.length === P.jatah;
function bertengger() { const [x, y] = pijakan(), xs = P.tenggeran.map(t => t[0]); G.hewan = { x, y, f: x === Math.max(...xs) ? -1 : 1, pose: 'berdiri' }; kotor = true; }

/* ---------- Panel ---------- */
const POTRET = { tenang: 0, jelas: 1, petunjuk: 2, bangga: 3, khawatir: 4, ayo: 5 };
function kata(teks, muka, kelas = '') { $('umpan').innerHTML = teks.replace(/\b([xyahk]) = /g, '$1\u00a0=\u00a0'); $('umpan').className = kelas; $('potret').style.setProperty('--p', POTRET[muka]); }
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
  if (G.selesai) {
    const akhir = G.i === PUZZLE.length - 1;
    A.replaceChildren(tombol('Main lagi', 'kecil', () => mulai(G.i)), akhir ? tombol('Kembali ke menu', 'play', () => { location.href = '../index.html?menu=mini'; }) : tombol('Puzzle berikutnya', 'play', () => mulai(G.i + 1)));
  } else if (!main) A.replaceChildren(tombol('Ulang dari awal', 'kecil', ulang, G.sibuk), tombol('↶ Batalkan terakhir', 'play', batalkan, G.sibuk));
  else {
    const batal = tombol('↶ Batalkan', 'kecil', batalkan, G.sibuk || !G.serangan.length); batal.setAttribute('aria-label', 'Batalkan sambaran terakhir');
    A.replaceChildren(batal, tombol('Tanya Nenek', 'kecil' + (G.gagal >= 3 ? ' tawar' : ''), tanya, G.sibuk), tombol('Terbang!', 'play', terbang, G.sibuk));
  }
}
const NAMA = { s: 'Tanda a', n: 'Pembilang a', d: 'Penyebut a', h: 'Nilai h', k: 'Nilai k' };
/* Mode pratinjau: sambaran yang tepat dari tenggeran ini. Kunci di soal.js didahulukan; bila siswa memakai susunan lain, dicari yang masih bisa menyelesaikan puzzle
   dan bisa diketik (h dan k bilangan cacah, a pecahan sederhana). */
const sesuaiKunci = () => G.serangan.every((l, i) => { const j = P.jawaban[i]; return l.h === j.h && l.k === j.k && l.a.join() === j.a.join(); });
function kunci() {
  const n = G.serangan.length; if (sesuaiKunci()) return tulisLengkap(P.jawaban[n]);
  const di = pijakan(), L = semuaSolusi({ tenggeran: [di, ...P.tenggeran.filter(t => t !== di)], sasaran: sisa() }, P.jatah - n), bulat = v => Math.abs(v - Math.round(v)) < 1e-6;
  for (const [l] of L) for (let d = 1; d <= 99; d++) if (bulat(l.a[0] * d) && bulat(l.h) && bulat(l.k) && l.h > -1e-6 && l.k > -1e-6) return tulisLengkap({ a: [Math.round(l.a[0] * d), d], h: Math.round(l.h), k: Math.round(l.k) });
  return '↶ Batalkan';
}
const tulisLengkap = l => `y = ${l.a[0] < 0 ? '−' : '+'}${pecahan([Math.abs(l.a[0]), l.a[1]]) || 1}(x − ${l.h})² + ${l.k}`;
function isian() {
  const w = document.createElement('span'), I = G.isi; w.className = 'rm';
  const kotak = (nama, kelas, teks, fn) => { const b = tombol(teks, 'kotak ' + kelas + (I.pilih === nama ? ' on' : '') + (G.kurang === nama ? ' kurang' : ''), fn, G.sibuk); b.setAttribute('aria-label', `${nama === 'n' && I.d === null ? 'Besar a' : NAMA[nama]}: ${I[nama] || 'kosong'}`); return b; };
  const k = nama => kotak(nama, '', I[nama] || '&nbsp;', () => { I.pilih = nama; G.kurang = null; gambarPanel(); });
  w.append('y = ', kotak('s', 'tanda', I.s || '±', () => tekan(I.s === '+' ? '−' : '+')));
  if (I.d === null) w.append(k('n'));
  else { const f = document.createElement('span'); f.className = 'bagi'; f.append(k('n'), document.createElement('hr'), k('d')); w.append(f); }
  w.append('(x − ', k('h'), ')² + ', k('k')); w.insertAdjacentHTML('beforeend', Kunci.teks(kunci())); return w;
}
function tekan(t) {
  if (G.sibuk || G.selesai || habis()) return; const I = G.isi; G.kurang = null;
  if (t === '+' || t === '−') { I.s = t; I.pilih = 's'; }
  else if (t === 'hapus') { if (I[I.pilih]) I[I.pilih] = I[I.pilih].slice(0, -1); else if (I.pilih === 'd') { I.d = null; I.pilih = 'n'; } }
  else if (t === 'bagi') { if (I.d === null) { I.d = ''; I.pilih = I.n ? 'd' : 'n'; } else { I.d = null; I.pilih = 'n'; } }
  else {
    if (I.pilih === 's') { I.pilih = 'n'; I.n = ''; }   // tanda diisi dengan mengetuk kotaknya; angka langsung masuk ke a
    const v = I[I.pilih] === '0' ? t : I[I.pilih] + t; if (v.length <= 2) I[I.pilih] = v;
  }
  gambarPanel();
}
for (const [t, teks, label] of [...'12345'].map(c => [c, c]).concat([['bagi', 'a/b', 'Tulis a sebagai pecahan']], [...'67890'].map(c => [c, c]), [['hapus', '⌫', 'Hapus']])) { const b = tombol(teks, '', () => tekan(t)); if (label) b.setAttribute('aria-label', label); $('tuts').append(b); }
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^\d$/.test(e.key)) tekan(e.key); else if (e.key === '+') tekan('+'); else if (e.key === '-') tekan('−');
  else if (e.key === '/') { tekan('bagi'); e.preventDefault(); } else if (e.key === 'Backspace') { tekan('hapus'); e.preventDefault(); }
  else if (e.key === 'Enter' && e.target === document.body) terbang();
});

/* ---------- Bermain ---------- */
function baca() {
  const I = G.isi, salah = (kotak, teks) => { G.kurang = kotak; if (kotak !== 's') I.pilih = kotak; kata(teks, 'jelas'); gambarPanel(); return null; };
  if (!I.s) return salah('s', 'Pilih dulu tanda a: ketuk kotak ± untuk + atau −.');
  if (!+I.n) return salah('n', I.n === '' ? 'Isi dulu besar a.' : 'Nilai a tidak boleh 0. Lintasannya jadi datar.');
  if (I.d !== null && !+I.d) return salah('d', 'Isi penyebutnya dengan angka selain 0.');
  if (I.h === '') return salah('h', 'Isi dulu h, letak sumbu simetrinya.');
  if (I.k === '') return salah('k', 'Isi dulu k, tinggi titik baliknya.');
  const fpb = (a, b) => b ? fpb(b, a % b) : a, d = I.d === null ? 1 : +I.d, g = fpb(+I.n, d);
  return { a: [(I.s === '−' ? -1 : 1) * I.n / g, d / g], h: +I.h, k: +I.k };
}
async function terbang() {
  if (G.sibuk || G.selesai || habis()) return;
  const l = baca(); if (!l) return;
  const ini = G, di = pijakan(), s = sisa(), N = nilai(l, di, s, P.tenggeran), kena = N.hasil === 'kena';
  G.sibuk = true; G.jejak = null; G.tanda = []; G.sumbu = null; gambarPanel();
  Object.assign(l, { dari: di, ke: N.hinggap, x0: di[0], x1: N.ke, kena: N.kena });
  if (N.hasil === 'lepas' || N.hasil === 'diam') await gemetar(); else { G.aktif = l; G.u = 0; await luncur(l); }
  if (G !== ini) return;
  G.aktif = null; G.sibuk = false;
  if (!kena) {
    G.meleset++; G.gagal++; if (N.hasil === 'lepas') { l.x0 = 0; l.x1 = ATURAN.xMaks; } l.kena = []; G.jejak = l; bertengger(); kata(sebab(l, di, s, N), 'khawatir', 'salah');
  } else {
    G.serangan.push(l); G.isi = kosong(); G.tingkat = 0; bertengger(); const r = sisa(), n = l.kena.length;
    if (!r.length) return menang();
    if (habis()) { G.gagal++; kata(`Kena ${n} sasaran, tetapi masih ada ${r.length} yang tersisa dan jatah sambaran habis. Sambaran mana yang perlu diganti?`, 'khawatir', 'salah'); }
    else kata(`Kena ${n} sasaran! Sekarang kamu di tenggeran ${titik(l.ke)}.`, 'bangga', 'benar');
  }
  gambarPanel(); kotor = true;
}
/* Umpan balik: sebutkan akibat persamaan siswa, bukan jawabannya. */
function sebab(l, di, s, N) {
  const naik = l.a[0] > 0;
  if (N.hasil === 'lepas') return `Di x = ${di[0]} persamaanmu bernilai y = ${angka(tinggi(l, di[0]))}, padahal tenggeranmu di y = ${di[1]}.`;
  if (N.hasil === 'diam') return `Titik baliknya tepat di tenggeranmu. Geser sumbu simetrinya ke arah sasaran.`;
  if (N.hasil === 'tanah') return `Kamu menabrak tanah! Titik terendahmu di y = ${l.k}.`;
  if (N.hasil === 'tinggi') return `Terlalu tinggi! Puncakmu di y = ${l.k}, di luar layar.`;
  const arah = Math.sign(l.h - di[0]), lewat = s.filter(t => (t[0] - di[0]) * arah > 0 && (N.ke - t[0]) * arah > 0);
  const dekat = lewat.length && lewat.reduce((a, b) => Math.abs(tinggi(l, b[0]) - b[1]) < Math.abs(tinggi(l, a[0]) - a[1]) ? b : a);
  if (N.hasil === 'jatuh') return `Tidak ada tenggeran di ujung lintasanmu${N.kena.length ? ', walau sasarannya kena' : ''}. Sumbu simetrimu x = ${l.h}. Tenggeran mana yang jaraknya sama dari sumbu itu?`;
  if (!dekat) return 'Kamu hinggap dengan selamat, tetapi tidak ada sasaran yang dilewati.';
  if (dekat[1] < di[1] && !naik) return `Meleset. a negatif membuat bukit, padahal sasaran ${titik(dekat)} ada di bawah tenggeranmu.`;
  if (dekat[1] > di[1] && naik) return `Meleset. a positif membuat lembah, padahal sasaran ${titik(dekat)} ada di atas tenggeranmu.`;
  const y = tinggi(l, dekat[0]); return `Meleset. Di x = ${dekat[0]} cakarmu setinggi ${angka(y)}, ${y > dekat[1] ? 'lebih tinggi' : 'lebih rendah'} dari sasaran ${titik(dekat)}.`;
}
function bersih() { G.isi = kosong(); G.jejak = null; G.tanda = []; G.sumbu = null; G.tingkat = 0; G.kurang = null; bertengger(); gambarPanel(); }
function batalkan() { if (G.sibuk || G.selesai || !G.serangan.length) return; G.serangan.pop(); G.batal++; bersih(); kata(`Kamu kembali ke tenggeran ${titik(pijakan())}. Susun ulang sambaran ${G.serangan.length + 1}.`, 'ayo'); }
function ulang() { if (G.sibuk) return; G.batal++; G.serangan = []; bersih(); kata('Mulai lagi dari tenggeran pertama. ' + P.pesan, 'ayo'); }
function tanya() {
  if (G.sibuk || G.selesai || habis()) return; G.petunjuk++;
  if (!sesuaiKunci()) { kata('Dari tenggeran ini sasaran yang tersisa tidak bisa kena semua. Batalkan sambaran terakhir dan coba cara lain.', 'petunjuk'); return; }
  const J = P.jawaban[G.serangan.length], t = Math.min(G.tingkat, 2); G.tingkat = t + 1;
  G.tanda = J.pasangan.map(String); G.sumbu = t ? J.h : null; kata(J.petunjuk[t], 'petunjuk'); kotor = true;
}
function menang() {
  G.selesai = true; const b = G.petunjuk ? 1 : G.batal + G.meleset ? 2 : 3, lama = Math.round((Date.now() - G.awal) / 1000);
  if (b > simpan.baca(P.id)) simpan.tulis(P.id, b);
  kata(`<b>${'★'.repeat(b)} Semua sasaran kena!</b> ${P.penutup}<br><small>Meleset ${G.meleset} · dibatalkan ${G.batal} · petunjuk ${G.petunjuk} · ${Math.floor(lama / 60)}:${String(lama % 60).padStart(2, '0')}${b < 3 ? '. ' + (b === 1 ? 'Tanpa petunjuk = ★★' : 'Tanpa meleset dan batal = ★★★') : ''}</small>`, 'bangga', 'benar');
  gambarPanel(); kotor = true;
}

/* ---------- Kanvas ---------- */
/* pose: [bingkai, x cakar, y cakar] di sel 192×128; skala terhadap ukuran di Level 3. */
const HEWAN = {
  hawk: { skala: 0.8, berdiri: [2, 82, 107], turun: [3, 100, 92], rendah: [10, 114, 92], naik: [[0, 100, 100], [1, 100, 104]], jatuh: [6, 90, 100] },
  griffin: { skala: 0.62, berdiri: [0, 94, 116], turun: [15, 100, 114], rendah: [4, 94, 114], naik: [[2, 94, 114], [3, 94, 114]], terkam: [14, 94, 112], jatuh: [5, 94, 116] }
};
const cv = $('cv'), c = cv.getContext('2d'), S = {}; let U, X0, Y0, latar, kotor = true;
const X = x => X0 + x * U, Y = y => Y0 - y * U;
const muat = Promise.all(['langit', 'jauh', 'lantai', 'platform-S-b', 'hawk', 'griffin'].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = `../duel-gunung/sprite/${n}.png`; S[n] = i; })));
function ukur() {
  const r = cv.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.max(1, Math.round(r.width * k)); cv.height = Math.max(1, Math.round(r.height * k));
  U = Math.min(cv.width / 11.9, cv.height / 9.1); X0 = (cv.width - 10 * U) / 2; Y0 = Math.min(cv.height - U * .85, (cv.height + 8.1 * U) / 2);   // ruang di atas y = 7 untuk badan Griffin
  // Latar digambar sekali per ukuran layar
  latar = document.createElement('canvas'); latar.width = cv.width; latar.height = cv.height; const g = latar.getContext('2d'), W = cv.width, H = cv.height; g.imageSmoothingEnabled = false;
  const ubin = (im, h, y) => { if (!im.width) return; const w = im.width * h / im.height; for (let x = 0; x < W; x += w) g.drawImage(im, Math.round(x), Math.round(y), Math.ceil(w) + 1, Math.round(h)); };
  g.fillStyle = '#31507c'; g.fillRect(0, 0, W, H); ubin(S.langit, Y0 + 2, 0); ubin(S.jauh, U * 2.8, Y0 - U * 2.7);
  g.fillStyle = 'rgba(14,14,34,.42)'; g.fillRect(0, 0, W, Y0);
  g.fillStyle = '#3a3340'; g.fillRect(0, Y0, W, H - Y0); ubin(S.lantai, U * 2.2, Y0 - U * .22);
  g.lineWidth = Math.max(1, U / 40); g.strokeStyle = 'rgba(255,255,255,.17)'; const garis = (a, b, x, y) => { g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); };
  for (let x = 0; x <= 10; x++) garis(X(x), 0, X(x), Y0); for (let y = 1; Y(y) > 0; y++) garis(0, Y(y), W, Y(y));
  g.strokeStyle = '#f2e6c4'; g.lineWidth = Math.max(2, U / 18); garis(0, Y0, W, Y0); garis(X(0), 0, X(0), Y0);
  for (let x = 0; x <= 10; x++) tulis(g, x, X(x), Y0 + U * .56, .42); for (let y = 1; y <= 7; y++) tulis(g, y, X(0) - U * .74, Y(y) + U * .13, .36);
  kotor = true;
}
function tulis(g, t, x, y, k, w = '#fff') { g.font = `700 ${Math.max(11, U * k)}px "Atkinson Hyperlegible", sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = U * .11; g.strokeStyle = '#151226'; g.strokeText(t, x, y); g.fillStyle = w; g.fillText(t, x, y); }
function kurva(l, w, sampai = 1, pudar = 1) {
  c.globalAlpha = pudar; for (const [t, s] of [[.17, '#151226'], [.085, w]]) { c.strokeStyle = s; c.lineWidth = U * t; c.setLineDash(t > .1 ? [] : [U * .24, U * .13]); c.beginPath(); for (let i = 0; i <= 80 * sampai; i++) { const x = l.x0 + (l.x1 - l.x0) * i / 80; c.lineTo(X(x), Y(tinggi(l, x))); } c.stroke(); } c.setLineDash([]); c.globalAlpha = 1;
}
function gambar() {
  if (!G || !latar) return; c.imageSmoothingEnabled = false; c.drawImage(latar, 0, 0);
  const batu = S['platform-S-b'], q = U / 52 * .85; for (const [x, y] of P.tenggeran) if (batu.width) c.drawImage(batu, X(x) - 34 * q, Y(y) - 4 * q, batu.width * q, batu.height * q);
  if (G.sumbu !== null) { c.strokeStyle = '#ffd35c'; c.lineWidth = U * .06; c.setLineDash([U * .2, U * .15]); c.beginPath(); c.moveTo(X(G.sumbu), Y(7.2)); c.lineTo(X(G.sumbu), Y0); c.stroke(); c.setLineDash([]); tulis(c, 'x = ' + angka(G.sumbu), X(G.sumbu), Y(7.3), .38, '#ffd35c'); }
  G.serangan.forEach((l, i) => kurva(l, WARNA[i])); if (G.jejak) kurva(G.jejak, '#e0533f', 1, .75); if (G.aktif) kurva(G.aktif, WARNA[G.serangan.length], G.u);
  for (const [x, y] of P.tenggeran) tulis(c, titik([x, y]), X(x), Y(y) + U * 1.02, .33, '#cfe3d6');
  for (const s of P.sasaran) {
    const [x, y] = s, a = G.aktif, i = G.serangan.findIndex(l => l.kena.includes(s)), baru = a && a.kena.includes(s) && (x - a.x0) / (a.x1 - a.x0) <= G.u, k = i >= 0 || baru, w = k ? WARNA[i >= 0 ? i : G.serangan.length] : '#c8413c', r = U * (baru ? .4 : .32);
    if (!k && G.tanda.includes(String(s))) { c.strokeStyle = '#ffd35c'; c.lineWidth = U * .09; c.beginPath(); c.arc(X(x), Y(y), U * .5, 0, 7); c.stroke(); }
    for (const [j, z] of [[r + U * .07, '#151226'], [r, w], [r * .66, '#f6ecd2'], [r * .33, w]]) { c.fillStyle = z; c.beginPath(); c.arc(X(x), Y(y), j, 0, 7); c.fill(); }
    tulis(c, k ? '✓' : titik(s), X(x), Y(y) + U * .8, .36, k ? w : '#fff');
  }
  const h = G.hewan, J = HEWAN[P.hewan], im = S[P.hewan], [f, ax, ay] = Array.isArray(h.pose) ? h.pose : J[h.pose], z = J.skala * U / 52;
  c.save(); c.translate(X(h.x), Y(h.y)); c.scale(h.f * z, z); if (im.width) c.drawImage(im, f * 192, 0, 192, 128, -ax, -ay, 192, 128); c.restore();
}
/* Gerak dengan waktu: fn(u) dipanggil dari 0 sampai 1. Berhenti bila puzzle diganti. */
function gerak(ms, fn) {
  const G0 = G; return new Promise(r => { const t0 = performance.now(); (function langkah(t) { if (G !== G0) return r(); const u = Math.min(1, Math.max(0, t - t0) * LAJU / ms); fn(u); kotor = true; if (u < 1) requestAnimationFrame(langkah); else r(); })(t0); });
}
/* Persamaan yang tidak mulai dari tenggeran: musuh mengepak di tempat, tidak bisa berangkat. */
async function gemetar() { const h = G.hewan, x = h.x; await gerak(420, u => { h.pose = HEWAN[P.hewan].naik[Math.floor(u * 6) % 2]; h.x = x + Math.sin(u * 25) * .08; }); h.x = x; }
async function luncur(l) {
  const h = G.hewan, J = HEWAN[P.hewan], naik = l.a[0] > 0; h.f = l.x1 > l.x0 ? 1 : -1;
  // Waktu mengikuti panjang lintasan, supaya lintasan curam tidak terlihat meloncat
  const L = [0]; for (let i = 1; i <= 80; i++) { const x = j => l.x0 + (l.x1 - l.x0) * j / 80; L.push(L[i - 1] + Math.hypot(x(i) - x(i - 1), tinggi(l, x(i)) - tinggi(l, x(i - 1)))); }
  const total = L[80], posisi = s => { let i = 1; while (i < 80 && L[i] < s) i++; return (i - 1 + Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1] || 1))) / 80; };
  await gerak(220, u => { h.pose = J.naik[u < .5 ? 0 : 1]; });
  await gerak(500 + 95 * total, u => {
    G.u = posisi(u * total); h.x = l.x0 + (l.x1 - l.x0) * G.u; h.y = tinggi(l, h.x);
    const m = 2 * l.a[0] / l.a[1] * (h.x - l.h) * h.f, kepak = J.naik[Math.floor(u * total * 1.6) % 2];   // m = kemiringan menurut arah terbang
    h.pose = naik ? (m < -.7 ? 'turun' : m < .5 ? 'rendah' : kepak) : (m > .7 ? 'terkam' in J ? 'terkam' : kepak : m > -.5 ? kepak : 'turun');
  });
  if (l.ke) { h.pose = 'berdiri'; await gerak(200, () => {}); } else { h.pose = 'jatuh'; await gerak(450, () => {}); }
}
/* Hanya menggambar ulang bila ada yang berubah. */
(function putar() { if (kotor) { kotor = false; gambar(); } requestAnimationFrame(putar); })();
new ResizeObserver(ukur).observe(cv);
muat.then(() => { ukur(); if (document.fonts) document.fonts.load('700 20px "Atkinson Hyperlegible"').then(ukur, () => {}); });
mulai(Math.min(PUZZLE.length, Math.max(1, +Q.get('puzzle') || 1)) - 1);
