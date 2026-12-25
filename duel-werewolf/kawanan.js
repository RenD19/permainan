/* Kawanan raja: dua musuh biasa sebelum Werewolf King. Hanya dimuat oleh duel-werewolf/index.html.
     Dire Wolf  · Moonlit Pounce: siswa memilih persamaan lompatan serigala → melatih tanda akar negatif.
     Moon Guard · Half-Moon Barrier: ujung perisai yang satu tertutup kabut, dihitung dari sumbu simetri. Shield Bash: satu soal hindar.
   Musuhnya memakai tempat raja (G.raja), jadi gambar, angka damage, dan kameranya sama dengan pertarungan raja.
   Angka di angka-combat.js (COMBAT.kawanan dan COMBAT.serangan), pola soal di soal.js (SERIGALA, PENJAGA). */
'use strict';
for (const [k, s] of Object.entries({
  // 0 berdiri, 1 siap menerkam, 2 melompat, 3 kalah, 4 mendarat, 5 kena di udara, 6 terdorong, 7 melolong, 8–11 lari
  serigala: { ...lepas('dire-wolf', 192, 128, 92, 116), ayf: { 2: 95, 3: 117, 5: 105 } },
  // 0 berjaga, 1 perisai ditancap, 2 dorong perisai, 3 kena, 4–5 jalan, 6 kaget, 7 kalah
  penjaga: { ...lepas('moon-guard', 192, 128, 87, 118), ayf: { 1: 119 } },
})) { s.kunci = k; s.img = gambarBaru(s.src); ST[k] = s; }

const Kawanan = (() => {
  const URUT = ['direwolf', 'moonguard'], sisa = {}, menang = new Set(), KUNCI = 'permainan.duel.';
  const M = G.raja, P = G.hero, S = COMBAT.serangan, warnaBenar = '#78e678', warnaSalah = '#ff786e';
  const KET = {
    direwolf: 'Serigala dari kawanan raja menerkam melewatimu. Pilih *persamaan lompatannya*, lalu tebas dari bawah. Akar x = −1 ditulis (x + 1).',
    moonguard: 'Penjaga gerbang ini berlindung di balik perisai setengah bulan. Lompati perisainya, lalu tebas punggungnya. Kedua ujung perisai sama jauh dari penjaga.',
  };
  /* Menang di cerita dicatat supaya tidak perlu diulang; di mode pratinjau dan Replay tidak ada yang ditulis. */
  const tamat = f => { if (menang.has(f)) return true; try { return localStorage.getItem(KUNCI + f) != null; } catch (e) { return false; } };
  function catat(f) { menang.add(f); if (CERITA && !Kemajuan.pratinjau) try { localStorage.setItem(KUNCI + f, '1'); } catch (e) { /* penyimpanan dimatikan */ } }
  const siaga = () => G.fase === 'direwolf' ? pose(M, 'serigala', 0, 200, false, true) : pose(M, 'penjaga', 0, 200, false, true);

  const baru = () => { for (const f of URUT) delete sisa[f]; };
  function siapkan(fase) { G.fase = fase; G.merahT = 0; Object.assign(M, { x: 9, y: 0, arah: -1, hp: sisa[fase] ?? COMBAT.kawanan[fase].nyawa, tinggi: fase === 'direwolf' ? 1.95 : 2.15 }); G.kamT = -4.3; siaga(); }
  const pajang = () => { M.x = 3.5; };   // layar awal
  function luka(n) { kenaRaja(n); sisa[G.fase] = M.hp; }

  /* Berjalan atau berlari di lantai. */
  async function pindah(x, ms) {
    const a = M.x, d = Math.abs(x - a); if (d < 0.05) return; M.arah = arahKe(a, x);
    if (G.fase === 'direwolf') pose(M, 'serigala', [8, 9, 10, 11], 85, true); else pose(M, 'penjaga', [0, 4, 0, 5], 130, true);
    await gerak(180 + d * ms, u => { M.x = lerp(a, x, u); }); siaga();
  }
  async function hitungTebas(C, judul, ket) { return (await qte({ judul: `${C.nama}: ${judul}`, op: acak(C.operasi)[0], waktu: C.waktu, ket })).benar; }
  /* Tebasan melesat ke musuh dari sisi arah. Hasil: tempat musuh setelah terdorong. */
  async function tebas(n, arah, dorong) {
    await dashHero(M.x - arah * 1.75, arah, 'dashTebas'); pose(P, 'dashTebas', [1, 2], 130); fx('efx', [8, 9, 10, 11], 55, M.x - arah * 0.6, 1, { skala: 1.2 });
    pose(M, ...(G.fase === 'direwolf' ? ['serigala', 6] : ['penjaga', 3])); luka(n); const x = M.x; await gerak(260, u => { M.x = x + arah * dorong * u; }, keluar); await tunggu(260);
  }
  async function meleset(arah) { await dashHero(M.x - arah * 1.9, arah, 'dashTebas'); pose(P, 'dashTebas', [1, 2], 130); fx('efx', [4, 5, 4], 60, M.x - arah * 0.9, 0.9); goyang(90, 2); await tunggu(260); }
  const mundurKeGrid = async arah => { const x = pijakan(-arah, 0.6); await dashMundur(x); };

  /* =====================================================  DIRE WOLF  ===================================================== */
  function pounceBerikut(giliran) {
    const h = Math.round(P.x), kini = arahKe(P.x, M.x), buat = s => SERIGALA.map(Pl => ({ P: Pl, daftar: SERIGALA, V: susunSerigala(Pl, h, s, giliran ? 2 : 1) })).filter(k => k.V.opsi.length === 4 && dalam(k.V.r, ARENA.raja) && dalam(k.V.j, ARENA.raja));
    const L = buat(kini); return pilihSoal(L.length ? L : buat(-kini));
  }
  function alasanSerigala(V, o) {
    const L = [], salahTanda = (x, y) => x === lawan(y); if (o[2] !== V.r) L.push(`Serigala melompat dari x = ${T(V.r)}, jadi faktornya ${faktor(V.r)}, bukan ${faktor(o[2])}.`);
    if (o[1] !== V.j) L.push(salahTanda(o[1], V.j) && V.tahap === 1 ? `Ia mendarat di x = ${T(V.j)}, jadi faktornya ${faktor(V.j)}, bukan ${faktor(o[1])}.` : `Ia mendarat ${V.jatuh} satuan di belakangmu, di x = ${T(V.j)}, jadi faktornya ${faktor(V.j)}.`);
    return L.join(' ');
  }
  /* Badan serigala berada tepat di lintasan saat tinggi, dan kakinya di ujung lintasan saat menolak atau mendarat. */
  const diUdara = (f, bingkai) => { const y = Math.max(0, f(M.x)); M.y = y - ((ST.serigala.ayf[bingkai] - 64) / U) * Math.min(1, y); };
  async function moonlitPounce(V) {
    const C = S.moonlitPounce, d = arahKe(V.r, V.h), f = fungsi(V.opsi[0]), D = Math.abs(V.j - V.r), ms = 620 + D * 85, uh = Math.abs(V.h - V.r) / D;
    teksPanel(C.nama, 'Serigala mengambil jarak…'); G.kamT = V.kam; if (arahKe(V.h, M.x) !== -d) { banner('Serigala berpindah sisi'); } await pindah(V.r, 95); M.arah = d; P.arah = -d; siagaHero(); banner(C.nama);
    pose(M, 'serigala', 7); await tunggu(520); pose(M, 'serigala', 1); await tunggu(200);
    const kr = { fn: f, dari: V.r, ke: V.j, warna: '#ff6a5a', u: 0 }; G.kurva = [kr]; G.titik = [{ x: V.r, warna: '#ff5a50' }, { x: V.h, warna: '#7fd0ff' }]; await gerak(700, u => { kr.u = u; }, halus);
    const awal = V.tahap === 1; G.titik.push({ x: V.j, warna: '#e8c040', tanya: !awal }); if (awal) G.titik.splice(1, 1);
    const i = await tanya('serigala', V, { judul: `${C.nama}: baca lompatannya`, ket: 'Garis merah adalah lompatan serigala. Pilih *persamaannya*.', tombol: 'Tebas dari bawah!', umpan: awal ? 'Akar x = p ditulis (x − p). Perhatikan tandanya bila p negatif.' : 'Hitung dulu *tempat mendaratnya*, lalu tulis kedua faktornya.',
      titik: awal ? `melompat dari <b>(${T(V.r)}, 0)</b> · mendarat di <b>(${T(V.j)}, 0)</b>` : `serigala <b>(${T(V.r)}, 0)</b> · kamu <b>(${T(V.h)}, 0)</b> · mendarat <b>${V.jatuh} satuan</b> di belakangmu` });
    const o = V.opsi[i], tepat = !i; let kp; if (!tepat) kp = await lukisKurva(o, o[1], o[2], warnaSalah); G.titik = []; const x = u => lerp(V.r, V.j, u);
    M.getar = true; await tunggu(240); M.getar = false; pose(M, 'serigala', 2); debu(V.r); M.jejak = true;
    const uk = Math.max(0.3, uh - 0.12); if (tepat) tunggu(ms * uk - 230).then(() => pose(P, 'tebas0', [0, 1, 2, 3, 4], 62));
    await gerak(ms * uk, u => { M.x = x(u * uk); diUdara(f, 2); });
    if (tepat) {
      const A = S.underSlash; banner(A.nama); pose(M, 'serigala', 5); kr.warna = warnaBenar; fx('efx', [8, 9, 10, 11], 65, M.x, Math.max(1.2, f(M.x) - 0.3), { skala: 1.5 }); diUdara(f, 5); luka(A.damage); await tunggu(110); pose(P, 'tebas0', [5, 6, 7, 8], 90);
      await gerak(ms * (1 - uk), u => { M.x = x(lerp(uk, 1, u)); diUdara(f, 5); }); M.y = 0; M.jejak = false; pose(M, 'serigala', 6); debu(V.j); goyang(140, 4); M.arah = -d; P.arah = d; siagaHero();
      const x1 = V.j + d * 1.4; fokus(V.h - d * 0.5, x1 + d * 0.5); await gerak(300, u => { M.x = lerp(V.j, x1, u); }, keluar); await tunggu(350); G.kurva = []; if (M.hp <= 0) return; siaga();
      const B = S.pursuitSlash; if (await hitungTebas(B, 'kejar!', 'Serigala masih goyah. Jawaban benar = tebasan kedua masuk.')) await tebas(B.damage, d, 0.4); else { await meleset(d); await tunggu(700); }
      if (M.hp > 0) { siaga(); await mundurKeGrid(d); } else siagaHero(); return;
    }
    fx('efc', [0, 1, 2], 60, V.h, 1); const h = kenaHero(C.damage, Math.min(ARENA.hero[1], Math.max(ARENA.hero[0], V.h - d)) - V.h).catch(e => e);
    await gerak(ms * (1 - uk), u => { M.x = x(lerp(uk, 1, u)); diUdara(f, 2); }); M.y = 0; M.jejak = false; pose(M, 'serigala', 4); debu(V.j); goyang(120, 3); await tunggu(420); M.arah = -d; siaga(); cekLuka(await h); P.arah = d; siagaHero();
    kr.warna = warnaBenar; await penjelasan(alasanSerigala(V, o) + ' Garis hijau adalah lompatan serigala.', V.opsi[0]); G.kurva = [];
  }

  /* =====================================================  MOON GUARD  ===================================================== */
  function barrierBerikut(giliran) {
    const p = Math.round(P.x), kini = arahKe(P.x, M.x), L = [];
    for (let tahap = Math.min(3, giliran + 1); tahap > 0 && !L.length; tahap--) for (const s of [kini, -kini]) if (!L.length)   // tahap 3 tidak bisa di x = 0
      for (const Pl of PENJAGA) { const V = susunPenjaga(Pl, p, s, tahap); if (V.opsi.length === 4 && dalam(V.r, ARENA.raja) && dalam(V.q, ARENA.hero)) L.push({ P: Pl, daftar: PENJAGA, V }); }
    return pilihSoal(L);
  }
  function alasanPenjaga(V, o) {
    const L = [], n = Math.abs(V.r - V.p); if (o[1] !== V.p) L.push(`Kamu melompat dari x = ${T(V.p)}, jadi faktornya ${faktor(V.p)}, bukan ${faktor(o[1])}.`);
    if (o[2] === V.r) L.push(`x = ${T(V.r)} adalah tempat Moon Guard, yaitu sumbu simetrinya, bukan ujung perisai.`);
    if (o[2] !== V.q) L.push(`Dari x = ${T(V.p)} ke sumbu x = ${T(V.r)} ada ${n} satuan. Ujung satunya ${n} satuan lagi: x = ${T(V.q)}, jadi faktornya ${faktor(V.q)}.`);
    return L.join(' ');
  }
  /* Kubah: separuh dekat pendekar terang, separuh jauh tertutup kabut. k = kemunculan kubah, kabut = tebal kabut. */
  function kubah(V) {
    const s = arahKe(V.p, V.r), f = fungsi(V.opsi[0]), B = { k: 0, kabut: 0 };
    const y = x => f(x) * TINGGI_PERISAI * B.k, jejak = (a, b) => { for (let i = 0; i <= 30; i++) { const x = lerp(a, b, i / 30); (i ? g.lineTo : g.moveTo).call(g, SX(x), SY(y(x))); } };
    B.hapus = lapis(() => {
      if (B.k > 0.01) { g.save(); for (const [a, b, al] of [[V.p, V.r, 1], [V.r, V.q, 1 - B.kabut]]) { if (al < 0.02) continue; g.globalAlpha = al * B.k; g.fillStyle = 'rgba(255,236,180,.42)'; g.beginPath(); jejak(a, b); g.lineTo(SX(b), SY(0)); g.lineTo(SX(a), SY(0)); g.fill(); g.strokeStyle = '#fff6d6'; g.lineWidth = 2; g.beginPath(); jejak(a, b); g.stroke(); } g.restore(); }
      if (B.kabut > 0.01) { g.save(); for (let i = 0; i < 5.2 * U; i += 2) { const x = SX(V.r) + s * i, t = 2.5 + 0.12 * Math.sin(i / 11 + G.t / 500); g.fillStyle = `rgba(20,16,44,${(Math.min(0.8, (5.2 * U - i) / 150) * B.kabut).toFixed(3)})`; g.fillRect(Math.round(x), SY(t), 2, SY(0) - SY(t)); } g.restore(); }
    }, true);
    return B;
  }
  async function shieldBash() {
    const C = S.shieldBash, d = arahKe(P.x, M.x); teksPanel(C.nama, 'Moon Guard berbalik…'); fokus(P.x, M.x); if (Math.abs(M.x - P.x) > 2.3) await pindah(P.x + d * 2.2, 200); M.arah = -d; P.arah = d; siagaHero(); siaga(); banner(C.nama);
    const { benar } = await qte({ judul: `${C.nama}: hindari!`, op: acak(C.operasi)[0], waktu: C.waktu, ket: 'Perisainya akan mendorong dari depan.', tiap: u => { M.getar = u > 0.6; } }); M.getar = false;
    pose(M, 'penjaga', 2); debu(M.x); const x = M.x; gerak(180, u => { M.x = x - d * 0.7 * u; }, keluar);
    if (benar) await dashMundur(pijakan(-d, 1.4)); else { await tunggu(110); fx('efx', [8, 9, 10, 11], 60, P.x + d * 0.4, 0.9); await kenaHero(C.damage, pijakan(-d, 1.4) - P.x); }
    siaga(); await tunggu(benar ? 250 : 1000);
  }
  async function halfMoon(V) {
    const C = S.halfMoon, s = arahKe(V.p, V.r), f = fungsi(V.opsi[0]); teksPanel(C.nama, 'Moon Guard menancapkan perisainya…'); G.kamT = V.kam; await pindah(V.r, 200); M.arah = -s; P.arah = s; siagaHero(); siaga(); await tunggu(150); banner(C.nama);
    pose(M, 'penjaga', 1); goyang(160, 3); debu(V.r); const B = kubah(V); await gerak(650, u => { B.k = B.kabut = u; }, halus);
    const hapusSumbu = garisSumbu(V.r, 4.8); G.titik = [{ x: V.p, warna: '#7fd0ff' }];
    const i = await tanya('penjaga', V, { judul: `${C.nama}: lompati!`, ket: 'Mendaratlah tepat di *ujung perisai yang tertutup kabut*.', titik: `kamu <b>(${T(V.p)}, 0)</b> · Moon Guard di sumbu simetri <b>x = ${T(V.r)}</b>`, tombol: 'Lompat!', umpan: 'Kedua ujung perisai sama jauh dari sumbu simetri.' });
    const o = V.opsi[i], sesuai = o[1] === V.p, k = await lukisKurva(o, o[1], o[2], i ? warnaSalah : '#ffe296'), lebih = sesuai && (o[2] - V.q) * s > 0, ms = 700 + 85 * Math.abs(o[2] - V.p);
    const bersih = () => { B.hapus(); hapusSumbu(); G.titik = []; G.kurva = []; };
    if (!i) {
      const A = S.backSlash; G.titik.push({ x: V.q, warna: '#e8c040' }); await terbangHero(o, V.q, { ms, tiap: u => { B.kabut = Math.min(1, 2.4 * (1 - u)); } }); B.kabut = 0; pose(P, 'lolos', [6, 7], 90); pose(M, 'penjaga', 6); await gerak(260, u => { B.k = 1 - u; });
      bersih(); banner(A.nama); await tebas(A.damage, -s, 0.4); if (M.hp <= 0) return; const L = S.twinSlash;
      if (await hitungTebas(L, 'sekali lagi!', 'Punggungnya masih terbuka. Jawaban benar = tebasan kedua masuk.')) await tebas(L.damage, -s, 0.4); else { await meleset(-s); await tunggu(700); }
      if (M.hp > 0) { siaga(); await mundurKeGrid(-s); } else siagaHero(); return;
    }
    if (lebih) {   // melewati perisai, tetapi mendarat terlalu jauh: penjaga sempat berbalik dan mendorong
      fokus(V.p, o[2] + s);
      await terbangHero(o, o[2], { ms, tiap: u => { B.kabut = Math.min(1, 2.4 * (1 - u)); } }); B.kabut = 0; P.arah = -s; siagaHero(); M.arah = s; pose(M, 'penjaga', 2); const x = M.x, x1 = o[2] - s * 1.5; await gerak(240, u => { M.x = lerp(x, x1, u); }); fx('efx', [8, 9, 10, 11], 60, P.x - s * 0.4, 0.9); await kenaHero(C.damage, pijakan(s, 0.6) - P.x); siaga();
    } else {   // menabrak perisai, lalu terpental ke tempat semula
      const dekat = sesuai && (o[2] - V.p) * s > 0, h = fungsi(o); let u1 = 0.12;
      if (dekat) { const D = Math.abs(o[2] - V.p); while (u1 < 0.95 && h(V.p + s * D * u1) > f(V.p + s * D * u1) * TINGGI_PERISAI) u1 += 0.02; await terbangHero(o, o[2], { ms, sampai: u1 }); }
      else { P.arah = s; pose(P, 'lolos', [1, 2], 90); const x = P.x; await gerak(200, u => { P.x = x + s * 0.7 * u; P.y = 0.7 * u; }); }
      fx('efx', [8, 9, 10, 11], 70, P.x + s * 0.3, P.y + 0.6, { skala: 1.4 }); goyang(200, 4); await kenaHero(C.damage, V.p - P.x); P.arah = s;
      await gerak(350, u => { B.kabut = 1 - u; });
    }
    G.titik = [{ x: V.p, warna: '#7fd0ff' }, { x: V.q, warna: warnaBenar }]; await lukisKurva(V.opsi[0], V.p, V.q, warnaBenar); await penjelasan(alasanPenjaga(V, o), V.opsi[0]); P.x = Math.round(P.x); await gerak(200, u => { B.k = 1 - u; }); bersih(); siaga();
  }

  /* =====================================================  JALANNYA  ===================================================== */
  /* sambung = datang langsung dari musuh sebelumnya, pendekar masih berdiri di tempat terakhirnya. */
  async function lawan_(fase, sambung) {
    const serigala = fase === 'direwolf', D = COMBAT.kawanan[fase]; judulHalaman(D.nama);
    if (sambung) { const x = Math.min(2, Math.max(-3, Math.round(P.x))), hp = P.hp, kombo = G.kombo; await jalanHero(x, 1); G.jam = null; siapkan(fase); P.hp = hp; G.kombo = kombo; pulihkanHero(COMBAT.pendekar.nyawa); fokus(P.x, P.x + 5); M.x = P.x + 8; }
    teksPanel(D.nama, serigala ? 'Lolongan terdengar dari balik reruntuhan…' : 'Langkah berat mendekat dari gerbang…'); await pindah(P.x + 4, serigala ? 130 : 330); M.arah = -1; siaga();
    if (serigala) { pose(M, 'serigala', 7); goyang(500, 2); await tunggu(700); siaga(); }
    if (sisa[fase] == null && !await percakapan(fase, 'sebelum') && G.pengantar !== fase) await dialog(D.nama, KET[fase], 'Hadapi'); G.pengantar = null;   // pengantar sudah terbaca di layar awal
    for (let i = 0; M.hp > 0; i++) { if (serigala) await moonlitPounce(pounceBerikut(i)); else { if (i) await shieldBash(); await halfMoon(barrierBerikut(i)); } await tunggu(250); }
    G.titik = []; G.kurva = []; pose(M, serigala ? 'serigala' : 'penjaga', serigala ? 3 : 7); debu(M.x); P.arah = arahKe(P.x, M.x); siagaHero(); catat(fase); await tunggu(500);
    if (!await percakapan(fase, 'sesudah')) await dialog(`${D.nama} tenang kembali`, serigala ? 'Cahaya merah di matanya padam. Ia lelah, lalu kembali ke kawanannya.' : 'Penjaga itu menurunkan perisainya dan membuka gerbang menuju sang raja.');
    if (serigala) await pindah(G.kam + 14 + padL / U, 85); else await pindah(G.kam + 13 + padL / U, 170);
  }
  return { URUT, KET, tamat, siaga, baru, siapkan, pajang, lawan: lawan_ };
})();
