/* Time Attack: satu arena untuk satu pemain. Berjalan di dalam bingkai time-attack.html, jadi tiap pemain punya
   kamera, raja, panel, dan jam sendiri. Serangan, sprite, dan pola soal memakai mesin solo di ../duel-werewolf/.
   Yang diganti di sini: persamaan disusun (bukan dipilih dari empat), tidak ada nyawa, dan jam lomba.
   Alamat: ?uji=1 (wajib, supaya jam dipegang berkas ini) &pemain=0..3 &tingkat= &benih= &jumlah= [&robot=1] */
'use strict';
const LB = MULTI.lomba, KE = +Q.get('pemain') || 0, SAYA = MULTI.pemain[KE], TK = COMBAT.tingkat[Q.get('tingkat')] ? Q.get('tingkat') : 'normal';
const JUMLAH = LB.jumlahVolley * (1 + LB.bolaPerVolley) + 1 + 4 + 1 + 3 + 1;   // persamaan + hitung cepat
const L = { ms: 0, hitung: false, pikir: null, ke: 0, laju: 1, salah: [], stat: { persamaanBenar: 0, persamaanSalah: 0, hitungBenar: 0, hitungSalah: 0, diperbaiki: 0, tebakanCepat: 0, pikirMs: 0 } };
const kirim = o => { if (parent !== window) parent.postMessage({ dari: 'lomba', pemain: KE, ...o }, '*'); };
document.documentElement.style.setProperty('--w', SAYA.warna);

/* ---------- Rencana bersama: semua pemain mendapat pola yang sama, letaknya berbeda ---------- */
let benih = (+Q.get('benih') || 1) >>> 0;
const acakBersama = () => { benih = (benih + 0x6D2B79F5) >>> 0; let t = benih; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const kocok = M => { M = M.slice(); for (let i = M.length - 1; i > 0; i--) { const j = Math.floor(acakBersama() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; } return M; };
const RENCANA = [VOLLEY, TERJANG, GELOMBANG, AKHIR].map(kocok), awalX = kocok([-3, -2, -1, 0])[KE];
RENCANA[0].splice(0, 0, RENCANA[0].splice(RENCANA[0].findIndex(P => P.D === 6 && !P.selam), 1)[0]);   // serangan pembuka memakai jarak awal raja
L.pola = [];
/* Lompatan boleh mendarat sedikit di luar arena solo, supaya pola yang direncanakan selalu bisa dipasang di posisi siapa pun. */
const lompatSolo = lompatBerikut;
lompatBerikut = (...a) => { const A = ARENA.hero; ARENA.hero = [-10, 10]; const V = lompatSolo(...a); ARENA.hero = A; return V; };
pilihSoal = kandidat => {
  const r = RENCANA.find(R_ => R_.includes(kandidat[0].P)), i = r.findIndex(P => kandidat.some(k => k.P === P)), P = r[i]; r.splice(i, 1); r.push(P); L.pola.push([RENCANA.indexOf(r), i]);
  const M = kandidat.filter(k => k.P === P); return M[Math.floor(Math.random() * M.length)].V;
};

/* ---------- Jam lomba ---------- */
const mmss = ms => { const d = Math.floor(ms / 1000); return `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`; };
function detik(dt) {
  if (L.hitung) L.ms += dt;
  if (L.pikir) { L.pikir.lama += dt; if (L.pikir.lama > L.pikir.gratis) L.ms += Math.min(dt, L.pikir.lama - L.pikir.gratis); }
  $('jamL').textContent = mmss(L.ms); const s = $('status'), p = L.pikir, sisa = p && Math.ceil((p.gratis - p.lama) / 1000);
  const teks = p ? (sisa > 0 ? `⏸ ${sisa} dtk` : '▶ jalan') : L.hitung ? '▶ jalan' : ''; if (s.textContent !== teks) { s.textContent = teks; s.className = p && sisa > 0 ? 'jeda' : 'jalan'; }
}
function salahkan() { L.ms += LB.tambahanSalah * 1000; angkaTerbang(H.x, 2.2, `+${LB.tambahanSalah} dtk`, '#ff8a7a'); }
const majuSoal = () => { L.ke++; $('ke').textContent = `${L.ke}/${JUMLAH}`; kirim({ jenis: 'maju', ke: L.ke, ms: L.ms }); };

/* ---------- Tanpa nyawa ---------- */
const kenaHeroSolo = kenaHero;
kenaHero = (dasar, dorong) => { H.hp = 1e9; const p = kenaHeroSolo(0, dorong); G.angka = G.angka.filter(a => a.id !== 'pemain'); return p; };
kenaRaja = () => { R.putih = G.t + 90; goyang(160, 4); };
aturKombo = tambahKombo = () => {}; G.kombo = 0;   // tanpa kombo dan ULTIMATE
huntersMark = async () => {};   // serangan crossbow langsung ke Crimson Volley

/* ---------- Hitung cepat: waktu berjalan ---------- */
const qteSolo = qte;
qte = async o => {
  majuSoal(); L.hitung = true; const h = await qteSolo({ ...o, waktu: LB.batasHitung / G.tingkat.waktu }); L.hitung = false;
  L.stat[h.benar ? 'hitungBenar' : 'hitungSalah']++; if (!h.benar) salahkan(); return h;
};

/* ---------- Menyusun persamaan ---------- */
const nol = v => v === 0 ? 0 : v;   // tanpa −0
function calonAkar(tepat, lain, jumlah, dilarang = []) {   // akar tepat + pengecoh (tanda terbalik dulu, lalu tetangga)
  const M = tepat.slice(); for (const v of [...tepat.map(v => nol(-v)), ...lain, ...tepat.flatMap(v => [v + 1, v - 1, v + 2, v - 2])]) if (M.length < jumlah && !M.includes(v) && !dilarang.includes(v)) M.push(v); return acak(M);
}
/* lompat = pilih nilai a dan akar mendarat; selain itu pilih dua faktor. Hasil: [a, p, q, 'rakit']. */
function susunPersamaan(V, lompat, o) {
  const [a, p, q] = V.opsi[0], akar = lompat ? calonAkar([q], [q + V.s, (q - V.s - V.titik[0]) * V.s > 0 ? q - V.s : q + 2 * V.s], 4, [p]) : calonAkar([p, q], V.h != null ? [V.h] : [], 6), nilaiA = lompat ? acak([V.a, ...V.lain]) : [];
  return new Promise(res => {
    let pa = null, pk = [];
    isi.innerHTML = mat(`<p class="judulS">${o.judul}</p><p class="titik">${o.titik}</p>${o.ket ? `<p class="ket longgar">${o.ket.replace("Pilih *persamaannya*", "Susun *persamaannya*")}</p>` : ''}<div class="ruang"></div><div class="susun"><span class="y"></span><button class="play" id="ok" type="button" disabled>Siap</button></div>
      ${lompat ? `<div class="rakit" data-j="a" style="--kol:3">${nilaiA.map((v, i) => `<button type="button" data-i="${i}"${Kunci.tanda(v === a)}>a = ${angka(v)}</button>`).join('')}</div>` : ''}<div class="rakit ${lompat ? '' : 'enam'}" data-j="k" ${lompat ? 'style="--kol:4"' : ''}>${akar.map((v, i) => `<button type="button" data-i="${i}"${Kunci.tanda(v === q || !lompat && v === p)}>${faktor(v)}</button>`).join('')}</div>`);
    if (isi.scrollHeight > isi.clientHeight + 1) isi.querySelectorAll('.ket').forEach(e => e.remove());   // panel sempit: keterangan tambahan dilepas
    const kotak = v => `<u>${v == null ? '?' : v}</u>`, tulisA = v => v === 1 ? '' : v === -1 ? '−' : angka(v);
    const segar = () => {
      isi.querySelector('.y').innerHTML = mat(lompat ? `y = ${kotak(pa == null ? null : tulisA(nilaiA[pa]) || '1')}${faktor(p)}${kotak(pk.length ? faktor(akar[pk[0]]) : null)}` : `y = ${tulisA(a)}${kotak(pk.length ? faktor(akar[pk[0]]) : null)}${kotak(pk.length > 1 ? faktor(akar[pk[1]]) : null)}`);
      isi.querySelectorAll('.rakit button').forEach(b => { const j = b.parentNode.dataset.j, i = +b.dataset.i; b.classList.toggle('pilih', j === 'a' ? pa === i : pk.includes(i)); });
      $('ok').disabled = lompat ? pa == null || !pk.length : pk.length < 2;
    };
    isi.querySelectorAll('.rakit').forEach(d => { d.onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i;
      if (d.dataset.j === 'a') pa = i; else if (lompat) pk = [i]; else if (pk.includes(i)) pk = pk.filter(v => v !== i); else pk = [...pk.slice(-1), i]; segar(); }; });
    $('ok').onclick = () => { isi.querySelectorAll('button').forEach(b => { b.disabled = true; }); if (lompat) return res([nilaiA[pa], p, akar[pk[0]], 'rakit']); const [x, y] = pk.map(i => akar[i]); res(y === p ? [a, y, x, 'rakit'] : [a, x, y, 'rakit']); };
    if (Q.get('robot')) L.robot = { lompat, a: nilaiA, akar, tepat: [a, p, q] };
    segar();
  });
}
const samaSoal = (o, b) => kunciSoal(o) === kunciSoal(b);
ALASAN.rakit = (V, o) => { const [, p, q] = V.opsi[0]; return `Pilihanmu ${faktor(o[1])}${faktor(o[2])} berakar x = ${T(o[1])} dan x = ${T(o[2])}. Akar yang tepat adalah ${V.j == null ? `penanda x = ${T(p)} dan crystal x = ${T(q)}` : `tempat raja mendarat x = ${T(V.j)} dan tempat ia berdiri x = ${T(V.r)}`}.`; };
/* Penjelasan untuk lompatan: tinggi di titik emas dulu, lalu tempat mendarat. */
function alasanLompat(V, o) { const n = nilaiLompatan(V, o); return o[2] === V.r ? ALASAN_LOMPAT[n](V, o) : `Faktor ${faktor(o[2])} membuatmu mendarat di x = ${T(o[2])}, padahal harus di x = ${T(V.r)}. Nilai a yang tepat: ${hitungA(V)}.`; }
async function tunjukkan(V, o) {   // dua lintasan berdampingan: merah pilihan siswa, hijau yang tepat
  const [, p, q] = V.opsi[0], G0 = G.kurva; await lukisKurva(o, V.s ? V.p : o[1], o[2], '#ff786e'); await lukisKurva(V.opsi[0], p, q, '#78e678');
  await penjelasan(V.s ? alasanLompat(V, o) : ALASAN.rakit(V, o), V.opsi[0]); G.kurva = G0.filter(k => k.warna !== '#ff786e' && k.warna !== '#78e678');
}
/* Pengganti pilihan ganda solo. Opsi buatan siswa ditambahkan ke V.opsi, jadi akibatnya dijalankan mesin solo. */
tanya = async (jenis, V, o) => {
  majuSoal(); const lompat = jenis === 'gelombang' || jenis === 'akhir'; L.pikir = { lama: 0, gratis: LB.pikirGratis[TK] * 1000 };
  const p = await susunPersamaan(V, lompat, o), lama = L.pikir.lama; L.pikir = null; L.stat.pikirMs += lama;
  if (samaSoal(p, V.opsi[0])) { L.stat.persamaanBenar++; return 0; }
  L.stat.persamaanSalah++; if (lama < 5000) L.stat.tebakanCepat++; L.salah.push(jenis); salahkan();
  // soal terakhir, dan pilihan yang tidak bisa dilompati ke arah raja: jelaskan dulu, lalu pendekar memakai lompatan yang tepat
  if (jenis === 'akhir' || (lompat && (p[2] - V.titik[0]) * V.s <= 0)) { await tunjukkan(V, p); return 0; }
  V.opsi.push(p); return V.opsi.length - 1;
};
/* Kedua akar pilihan bukan tempat pendekar: bola tertangkis tetapi jatuh, tidak sampai ke raja. */
const volleySolo = crimsonVolley;
crimsonVolley = async (V, i) => {
  if (!i || V.opsi[i][1] === V.p) return volleySolo(V, i);
  const C = SR.crimsonVolley, s = arahKe(V.p, V.r), f = fungsi(V.opsi[0]); let xk = V.p; while (Math.abs(f(xk)) < 0.5) xk += s * 0.01;
  for (let n = 0; n < C.jumlahBola; n++) {
    await tunggu(V.jeda[n]); fx('efx', [4, 5, 6], 80, V.r, 0.1); const b = { fn: f, x: V.r, arah: -s }; G.bola.push(b); let p = 0; const jalan = v => { b.x = lerp(V.r, xk, v); };
    const { benar } = await qte({ judul: `${C.nama} ${n + 1}/${C.jumlahBola}: tangkis!`, op: C.operasi[n % C.operasi.length], ket: 'Tangkis bola di titik penanda.', tiap: u => { p = 0.86 * (1 - (1 - u) ** 2.6); jalan(p); } }), p0 = p;
    await gerak(120 + 360 * (1 - p0), u => jalan(lerp(p0, 1, u))); G.bola.length = 0;
    if (!benar) { fx('efx', [8, 9, 10, 11], 70, H.x, 0.7); await kenaHero(0); await tunggu(1150); pose(H, 'tangkis', 0); continue; }
    pose(H, 'tangkis', [1, 2, 3], 110); fx('bola', [5, 6, 7], 90, xk, f(xk)); goyang(110, 3); setUmpan('✓ Tertangkis, tetapi persamaanmu tidak lewat dari tempatmu, jadi bola tidak kembali ke raja.', 'benar'); await tunggu(1200); pose(H, 'tangkis', 0);
  }
};

/* ---------- Jalannya lomba ---------- */
async function adegan(fn) { L.laju = LB.lajuAdegan; await fn(); L.laju = 1; }
async function perbaikan() {
  if (!L.salah.length) return; const N = L.salah.length; R.s = null; G.kristal = null; G.kecil = []; G.gridT = 1; H.y = 0;
  await dialog('Babak perbaikan', `Ada ${N} persamaan yang tadi keliru. Kerjakan soal serupa tanpa jam. Tiap jawaban tepat mengurangi tambahan waktunya dari ${LB.tambahanSalah} menjadi ${LB.setelahDiperbaiki} detik.`, 'Mulai');
  for (const [n, jenis] of L.salah.entries()) {
    const s = Math.random() < 0.5 ? 1 : -1, x = s > 0 ? -rnd(1, 4) : rnd(1, 4), pilih = M => { M = M.filter(P => !P.sulit || TK === 'sulit'); return M[Math.floor(Math.random() * M.length)]; }, lompat = jenis === 'gelombang' || jenis === 'akhir';
    const V = jenis === 'volley' ? susunVolley(pilih(VOLLEY), x, s) : jenis === 'terjang' ? susunTerjang(pilih(TERJANG), x, s) : susunLompat(pilih(lompat && jenis === 'akhir' ? AKHIR : GELOMBANG), x, s);
    G.kamT = V.kam; G.y0T = V.y0 ?? -0.9; H.x = x; H.arah = s; siagaHero(); G.kurva = []; G.rune = lompat ? { titik: V.titik } : null; const judul = `Perbaikan ${n + 1}/${N}`; let titik;
    if (lompat) { G.titik = [{ x: V.p, warna: '#7fd0ff' }, { x: V.r, warna: '#e8c040' }]; titik = `dari <b>(${T(V.p)}, 0)</b> · lewat <b>(${T(V.titik[0])}, ${V.titik[1]})</b> · mendarat <b>(${T(V.r)}, 0)</b>`; }
    else if (jenis === 'terjang') { G.titik = [{ x: V.r, warna: '#ff5a50' }, { x: V.h, warna: '#7fd0ff' }, { x: V.j, warna: '#e8c040', tanya: true }]; G.kurva = [{ fn: fungsi(V.opsi[0]), dari: V.r, ke: V.j, warna: '#ff6a5a' }]; titik = `lompatan raja dari <b>(${T(V.r)}, 0)</b> · kamu <b>(${T(V.h)}, 0)</b> · mendarat <b>${Math.abs(V.h - V.j)} satuan</b> di belakangmu`; }
    else { G.titik = [{ x: V.p, warna: '#e8c040' }, { x: V.r, warna: '#ff5a50' }]; titik = titikTeks(V); }
    const o = await susunPersamaan(V, lompat, { judul, titik }), benar = samaSoal(o, V.opsi[0]);
    if (benar) { L.stat.diperbaiki++; L.ms -= (LB.tambahanSalah - LB.setelahDiperbaiki) * 1000; await lukisKurva(V.opsi[0], V.opsi[0][1], V.opsi[0][2], '#78e678'); teksPanel(judul, `✓ Tepat! Waktumu berkurang ${LB.tambahanSalah - LB.setelahDiperbaiki} detik.`, 'benar'); await tunggu(1500); } else await tunjukkan(V, o);
    G.kurva = []; G.titik = []; G.rune = null;
  }
}
async function lomba() {
  siapkan('crossbow', 1); H.x = awalX; R.x = awalX + 6; R.hp = 1e9; G.kristal.x = R.x; G.kam = G.kamT; siagaHero(); siagaRaja();
  for (let i = 0; i < LB.jumlahVolley; i++) { teksPanel('Crimson Volley', 'Raja bersiap menembak…'); await seranganCrossbow(i ? volleyBerikut(false) : pilihSoal(RENCANA[0].filter(P => P.D === 6).map(P => ({ P, V: susunVolley(P, awalX, 1) }))), !i); }
  await adegan(pergantianFase); await savageLunge(terjangBerikut()); await tunggu(300); await cakarHantam(); await tunggu(300); await crescentClaw(lompatBerikut(GELOMBANG, [0.6, 1.6, 2.6])); await tunggu(300);
  await adegan(termakanKristal); await terjanganDanPilar(); await hantamanTerakhir();
  G.retak = null; R.api = 0; G.merahT = 0; G.titik = []; pose(R, 'tumbang', [1, 2, 3], 260); debu(R.x); banner('Raja terbebas!'); teksPanel('Raja terbebas!', 'Kutukan crystalnya pecah.'); await tunggu(1500);
  kirim({ jenis: 'tumbang', ms: L.ms }); await perbaikan(); selesai();
}
function selesai() {
  L.usai = true; const s = L.stat; kirim({ jenis: 'selesai', ms: Math.round(L.ms), stat: s });
  isi.innerHTML = mat(`<p class="judulS">Selesai: ${mmss(L.ms)}</p><p class="cerita">Persamaan tepat ${s.persamaanBenar} dari ${s.persamaanBenar + s.persamaanSalah}${s.persamaanSalah ? `, lalu ${s.diperbaiki} diperbaiki` : ''}.<br>Hitung cepat tepat ${s.hitungBenar} dari ${s.hitungBenar + s.hitungSalah}.</p>${+Q.get('jumlah') > 1 ? '<p class="ket">Menunggu pemain lain…</p>' : ''}`);
}

/* ---------- Ukuran, putaran, mulai ---------- */
function ukuranPanel() {
  const w = innerWidth, h = innerHeight, r = document.documentElement.style, sisi = w / h >= 1.4, f = sisi ? Math.min(20, Math.max(12.5, Math.min(h / 24, w / 42))) : Math.min(19, Math.max(12.5, Math.min(w / 30, h / 27)));
  r.setProperty('--f', f + 'px'); r.setProperty('--k', Math.min(58, Math.max(34, h * (sisi ? 0.115 : 0.1))) + 'px'); ukur();
}
addEventListener('resize', ukuranPanel);
let laluL = null, bingkai = 0;
function putarLomba(n) {
  if (laluL != null) { const d = n - laluL; langkah(Math.min(50, d) * L.laju); detik(Math.min(1000, d)); }
  laluL = n; bingkai++; const diam = !G.tw.length && !G.jam;   // saat hanya menunggu jawaban, gambar lebih jarang supaya empat arena tetap ringan
  if (bingkai % (diam ? 4 : +Q.get('jumlah') > 2 ? 2 : 1) === 0) gambar(); requestAnimationFrame(putarLomba);
}
G.tingkat = COMBAT.tingkat[TK]; SR.crimsonVolley.jumlahBola = SR.crimsonVolley.bolaSaatSalah = LB.bolaPerVolley;   // salah tidak boleh mengurangi jumlah soal
 $('siapa').textContent = `${SAYA.tanda} ${(Q.get('nama') || 'P' + (KE + 1)).slice(0, 10)}`; $('ke').textContent = `0/${JUMLAH}`;
siapkan('crossbow', 1); H.x = awalX; R.x = awalX + 6; ukuranPanel(); teksPanel('Bersiap…', 'Semua pemain mulai bersamaan.');
const mulaiLomba = () => { if (!L.jalan) { L.jalan = true; lomba(); } };
addEventListener('message', e => { if (e.source === parent && e.data === 'mulai') mulaiLomba(); });
if (Q.get('robot')) window.__l = { L, G, H, R, langkah, detik, gambar, mulaiLomba, ukuranPanel }; else requestAnimationFrame(putarLomba);
Promise.all(muat).then(() => { ukuranPanel(); gambar(); kirim({ jenis: 'siap' }); });
