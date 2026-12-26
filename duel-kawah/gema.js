/* Gerak lawan dan pendekar di Level 4, kecuali Ren berserk (index.html): tiga gema memakai strip boss Level 1–3; Ksatria naga, naga, dan Skyfall memakai pose Ren.
   Soal, nyawa, dan damage tetap diatur index.html; berkas ini hanya menggerakkan dan menggambar.
   ATURAN GERAK: tidak ada yang berpindah tanpa sebab yang terlihat.
   - Lawan menunggu di RUMAH (x = 5,5 atau −5,5 kotak), letak yang sama di semua soal supaya tidak membocorkan jawaban. Serangan datang dari sisi itu.
   - Serangan jarak jauh dilepas dari RUMAH. Lawan meninggalkannya hanya untuk menerjang, lalu serangan yang sama membawanya kembali.
   - Lawan berganti sisi hanya dengan menyerang melewati pendekar: serangan susulan (ancam) atau tebasan lewat (lewat) setelah jawaban keliru.
   ke = sisi lawan untuk soal berikutnya, jadi soal berikutnya dibuat sebelum gerakan terakhir.
   buat({ g, G, gerak, jam, tenang, X, Y }) → { aktif, mulai, siap, serang, hantam, ancam, balas, serbu, sumbu, angkat, puncakNaik, raung, mulut, tumbang, belakang, hero, depan, kepala, goyang } */
'use strict';
const Gema = (() => {
  const U = 52, { RUMAH } = SoalKawah, L1 = '../duel-pertama/sprite/', L2 = '../duel-werewolf/sprite/', L3 = '../duel-gunung/sprite/', GM = 'sprite/gema/';
  /* w, h = ukuran frame; ax, ay = titik telapak, atau titik badan untuk pose terbang; axf, ayf = pengecualian per frame. */
  const strip = (src, w, h, ax, ay, lain) => ({ src, w, h, ax, ay, ...lain }), raja = (n, lain) => strip(GM + 'cakar-' + n, 320, 190, 150, 186, lain), hero = n => strip(L1 + n, 192, 120, 80, 114);
  const ST = {
    siaga: strip(GM + 'shaman-siaga', 176, 128, 92, 123), tebas: strip(GM + 'shaman-tebas', 176, 128, 92, 123), rapal: strip(GM + 'shaman-rapal', 176, 128, 92, 123), lepas: strip(GM + 'shaman-lepas', 208, 128, 108, 123), kena: strip(GM + 'shaman-kena', 208, 128, 108, 123), murka: strip(GM + 'shaman-murka', 208, 128, 108, 123), terbang: strip(GM + 'shaman-terbang', 208, 128, 108, 123), jatuh: strip(GM + 'shaman-jatuh', 208, 128, 108, 123), tumbang: strip(GM + 'shaman-tumbang', 208, 140, 108, 123),
    rsiaga: raja('siaga'), terjang: raja('terjang'), darat: raja('mendarat', { axf: { 2: 164, 3: 164 } }), cakar: raja('1'), rkena: raja('kena'), rtumbang: raja('tumbang'),
    /* 0 berdiri, 1 meraung, 2–4 kepak, 5 kena, 6 kalah, 7 tegak, 9 ekor siap, 10 ekor ayun, 11–12 menukik, 13 kena di udara */
    wyvern: strip(GM + 'wyvern', 192, 256, 112, 138, { axf: { 0: 120, 5: 120, 6: 96, 7: 128, 8: 96, 9: 118, 10: 102 }, ayf: { 0: 230, 5: 229, 6: 230, 7: 224, 8: 225, 9: 230, 10: 230 } }),
    diam: hero('diam'), lompatTebas: hero('lompat-tebas'), ayun: hero('tebas_naik'), tangkis: hero('tangkis'), lolos: strip(L2 + 'lompat-tanpa-serang', 192, 120, 80, 114, { ayf: { 2: 108, 3: 85, 4: 67, 5: 89 } }), terhempas: strip(L2 + 'terhempas', 192, 120, 80, 114), busur: strip(L2 + 'pendekar-crossbow', 128, 96, 64, 90), staff: strip(L3 + 'pendekar-staff', 128, 96, 64, 90),
    asap: strip(L1 + 'efek-teleport', 128, 171, 64, 151), arwah: strip(L1 + 'efek-bola-arwah', 96, 128, 62, 65), selam: strip(L1 + 'efek-bola-menyelam', 96, 128, 47, 88), cakaran: strip(L2 + 'efek-cakar', 96, 85, 48, 45), debu: strip(L2 + 'efek-cakar', 96, 85, 48, 65), bola: strip(L3 + 'bola-biru', 58, 77, 37, 39), panah: strip(L3 + 'panah-biru', 58, 51, 29, 24), batu: strip(L3 + 'efek-batu', 96, 80, 48, 40), kristal: strip(L3 + 'kristal', 32, 48, 16, 46),
  };
  /* Tambahan untuk Gema Werewolf (werewolf.js), hanya dimuat di 4-2. Strip mentahnya sama dengan Level 2. */
  const SERIGALA = { xbow: strip(GM + 'raja-crossbow', 245, 153, 96, 150), hantam: raja('hantam'), mundur: raja('mundur'), xkosong: strip(GM + 'crossbow-kosong', 92, 60, 40, 29), dashMaju: strip(L2 + 'dash-maju', 192, 120, 80, 114), dashTebas: strip(L2 + 'dash-tebas', 192, 120, 80, 114), dashMundur: strip(L2 + 'dash-mundur', 192, 120, 80, 113), pkena: hero('kena'), tebas2: hero('tebas_diagonal'),
    gkejut: strip(L2 + 'shockwave', 96, 85, 48, 70), bolaApi: strip(L2 + 'bola-crimson', 96, 128, 62, 65), kilat: strip(L2 + 'efek-crossbow', 96, 85, 48, 40), ancang: strip(L2 + 'frenzy-efek', 96, 85, 48, 41), permata: strip(L2 + 'permata-besar', 29, 25, 14, 13) };
  Object.assign(ST, SERIGALA);
  /* Pose Ren: satu gambar per pose. geser = jarak tengah telapak kaki dari tengah gambar. Naga diukur dari tengah badannya. */
  for (const [n, w, h, geser] of [['ksatria', 119, 142, 0], ['ksatria-tebas-1', 126, 158, -11], ['ksatria-tebas-2', 210, 128, 24], ['ksatria-lompat-1', 178, 109, -18], ['ksatria-lompat-2', 140, 173, -22], ['ksatria-api-1', 146, 176, -12], ['ksatria-api-2', 198, 165, 5]]) ST[n] = strip('sprite/' + n, w, h, Math.round(w / 2 + geser), h - 2);
  for (const [n, w, h] of [['naga', 176, 185], ['naga-angkat-1', 160, 183], ['naga-angkat-2', 185, 177], ['naga-serbu-1', 144, 189], ['naga-serbu-2', 214, 151], ['naga-terjang', 205, 78], ['naga-ekor-1', 162, 165], ['naga-ekor-2', 196, 151], ['naga-jatuh-1', 181, 182], ['naga-jatuh-2', 166, 160]]) ST[n] = strip('sprite/' + n, w, h, w >> 1, h >> 1);
  const HADAP = { shaman: -1, raja: 1, wyvern: 1, ksatria: -1, naga: -1, skyfall: -1 }, KEPAK = [2, 3, 4, 3], BARA = ['#fff3c4', '#ffd34d', '#ff8a2a', '#d8361c'], JARAK = 1.75;   // arah hadap gambar asli; jarak kaki lawan saat menyerang dari dekat
  const lerp = (a, b, u) => a + (b - a) * u, halus = u => u * u * (3 - 2 * u), jepit = (v, a, b) => Math.max(a, Math.min(b, v)), kotak = q => { const [A, B, C] = q.map(([n, d]) => n / d); return x => A * x * x + B * x + C; };

  function buat({ g, G, gerak, jam, tenang, X, Y, batas }) {
    const E = {}, H = {}; let gear = null, id = '', efek = [], guncang = 0, muat = Promise.resolve();
    /* ---------- Alat ---------- */
    const pose = (o, s, f, d = 120, ulang = false, napas = false) => Object.assign(o, { s, f: [].concat(f), d, ulang, napas, t0: jam() });
    const frame = o => { const i = Math.floor((jam() - o.t0) / o.d); return o.f[o.ulang ? (tenang ? 0 : i % o.f.length) : Math.min(i, o.f.length - 1)]; };
    const fx = (s, f, d, x, y, lain = {}) => { if (!tenang) efek.push({ s, f, d, x, y, t0: jam(), ...lain }); }, tunggu = ms => gerak(ms, () => {}), goyang = ms => { if (!tenang) guncang = jam() + ms; };
    const debu = (x, y) => fx('debu', [8, 9, 10, 11], 90, x, y), pecah = (s, x, y) => fx(s, [4, 5, 6, 7], 90, x, y);
    /* Benda yang terbang: digambar selama masih ada di efek, letaknya diubah lewat x dan y. */
    const benda = (s, x, y, arah = 1) => { const b = { s, f: [0, 1, 2, 3], d: 80, x, y, arah, t0: jam(), tetap: true }; efek.push(b); return b; }, buang = b => { efek = efek.filter(e => e !== b); };
    /* Bola menempuh lengkung f dari a ke b sambil menghadap arah geraknya. */
    const ikut = (b, f, a, z, u) => { const s = Math.sign(z - a); b.x = lerp(a, z, u); b.y = f(b.x); b.arah = s; b.putar = Math.atan2(-(f(b.x + s * .02) - b.y), .02) * s; };
    /* Bola arwah muncul langsung di akar p. Hanya dipanggil sesudah siswa memilih, karena akar itu tempat mendarat yang dicari. */
    async function munculArwah(f, p, z) { if (tenang) return; const m = { s: 'muncul', f: [0], d: PusaranArwah.SISA, u: 0, t0: jam(), tetap: true }; ikut(m, f, p, z, 0); efek.push(m); await gerak(PusaranArwah.LAMA, u => { m.u = u; if (u > .7 && E.s !== 'lepas') pose(E, 'lepas', [0, 1, 2, 3], 150); }); m.u = 1; m.t0 = jam(); m.tetap = false; }
    const senjata = () => ({ crossbow: 'busur', staff: 'staff' }[COMBAT.senjata[G.o?.jenis]?.pakai] || 'diam');
    /* Strip terlempar, menangkis, dan menghindar hanya ada untuk katana; senjata lain memakai posenya sendiri. */
    const poseHero = (s, f, d) => { const w = senjata(); w === 'diam' ? pose(H, s, f, d) : pose(H, w, w === 'staff' ? 1 : 0); };
    const siagaHero = () => { const s = senjata(); pose(H, s, s === 'diam' ? [0, 1, 2, 3] : 0, 230, s === 'diam'); };
    const naga = () => id === 'naga' || id === 'skyfall', satu = (n, ...lain) => pose(E, n, 0, 420, false, ...lain);
    const siagaLawan = () => { if (naga()) satu('naga'); else if (id === 'ksatria') satu('ksatria', true); else if (id === 'shaman') E.udara ? pose(E, 'terbang', [0, 1], 300, true) : pose(E, 'siaga', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 150, true); else E.udara ? pose(E, 'wyvern', KEPAK, 220, true) : pose(E, 'wyvern', 0, 420, false, true); };
    /* Pose menurut kegiatan: lompat = melayang ke tempat lain, luka = terpukul, ancang dan tebas = serangan dari dekat. */
    const POSE = {
      lompat: () => naga() ? satu('naga-terjang') : id === 'ksatria' ? satu('ksatria-lompat-2') : id === 'shaman' ? pose(E, 'terbang', [0, 1], 160, true) : pose(E, 'wyvern', KEPAK, 110, true),
      mundur: () => naga() ? satu('naga') : id === 'ksatria' ? satu('ksatria-lompat-1') : POSE.lompat(),
      luka: () => { E.putih = jam() + 90; if (naga()) satu('naga-serbu-2'); else if (id === 'ksatria') satu('ksatria-lompat-1'); else if (id === 'shaman') E.udara ? pose(E, 'jatuh', 0) : pose(E, 'kena', [0, 1, 2, 3], 130); else pose(E, 'wyvern', E.udara ? 13 : 5); },
      ancang: () => { if (naga()) satu('naga-ekor-1'); else if (id === 'ksatria') satu('ksatria-tebas-1'); else if (id === 'shaman') { pose(E, 'tebas', 1); E.gelap = true; } else pose(E, 'wyvern', 9); },
      tebas: () => { E.gelap = E.getar = false; if (naga()) satu('naga-ekor-2'); else if (id === 'ksatria') satu('ksatria-tebas-2'); else if (id === 'shaman') pose(E, 'tebas', [2, 3, 4], 100); else pose(E, 'wyvern', 10); },
    };
    /* Titik dada lawan, tujuan tembakan dan pantulan. */
    const dada = () => [E.x, E.y + (naga() || E.udara && id === 'wyvern' ? 0 : 1.1)], hadapHero = () => { E.arah = Math.sign(G.hero.x - E.x) || E.arah; };
    const n0 = () => G.o?.naik || 0, dasar = () => id === 'wyvern' ? 1 : 0;
    /* Tempat menunggu [x, y, melayang?] untuk soal o di sisi s. */
    const rumah = (o, s) => naga() ? [s * RUMAH, 4.2 - n0(), true] : id === 'shaman' && o.jenis === 'selam' ? [s * RUMAH, 2.2, true] : id === 'wyvern' && o.jenis === 'tukik' ? [s * RUMAH, 4.1, true] : [s * RUMAH, dasar(), false];
    /* Naga datang dari sisi seberang bila soalnya didahului terjangan yang harus dihindari (serbu). */
    const masuk = o => o.jenis === 'tembak' ? -o.gambar.sisi : o.gambar.sisi, jauh = (x0, x1) => Math.abs(x1 - x0);

    /* ---------- Perpindahan ---------- */
    async function terbang(x, y, udara, { ms = 260 + 45 * jauh(E.x, x), naik = udara && E.udara ? 0 : .9, lewat } = {}) {
      const x0 = E.x, y0 = E.y; if (E.pijak) debu(x0, y0); E.pijak = false; await gerak(ms, u => { const v = halus(u); E.x = lerp(x0, x, v); E.y = lerp(y0, y, v) + naik * Math.sin(Math.PI * u); lewat?.(u); });
      Object.assign(E, { x, y, udara, pijak: !udara }); if (!udara) { debu(x, y); goyang(90); } }
    /* Teleport khas shaman, hanya untuk muncul di belakang pendekar. */
    async function teleport(x, y) { E.pijak = false; fx('asap', [0, 1, 2, 3], 90, E.x, E.y); await gerak(260, u => { E.alfa = 1 - u; }); Object.assign(E, { x, y, udara: false, pijak: true }); hadapHero(); POSE.ancang(); fx('asap', [4, 5, 6, 7], 90, x, y); await gerak(220, u => { E.alfa = u; }); E.alfa = 1; }
    /* Bagian akhir serangan dari dekat: kembali ke RUMAH sambil tetap menghadap pendekar. terpental = tangkisan pendekar yang mendorongnya. */
    async function pulang(o, s, terpental = false) { const [x, y, udara] = rumah(o, s); if (jauh(E.x, x) < .2 && jauh(E.y, y) < .2) return siagaLawan(); hadapHero(); terpental ? POSE.luka() : POSE.mundur(); await terbang(x, y, udara, { naik: terpental ? .5 : .9 }); hadapHero(); siagaLawan(); }
    /* Menyerang sambil melewati pendekar, berakhir di sisi seberang. */
    async function lewat(o, s, kena) {
      const h = { ...G.hero }, tengah = h.y + (naga() ? .8 : .1);
      if (id === 'shaman') { await teleport(h.x + s * JARAK, h.y); await tunggu(120); POSE.tebas(); fx('cakaran', [0, 1, 2, 3], 80, h.x, h.y + .7, { arah: -s }); await terluka(kena); return pulang(o, s); }
      const [x, y, udara] = rumah(o, s), x0 = E.x, y0 = E.y, u0 = jepit((h.x - x0) / (x - x0), .1, .9); let luka = null; E.arah = s; POSE.lompat(); E.pijak = false; debu(x0, y0);
      await gerak(300 + 55 * jauh(x0, x), u => { E.x = lerp(x0, x, u); E.y = u < u0 ? lerp(y0, tengah, halus(u / u0)) : lerp(tengah, y, halus((u - u0) / (1 - u0))); if (u >= u0 && !luka) { if (!naga()) POSE.tebas(); fx('cakaran', [0, 1, 2, 3], 80, h.x, h.y + .7, { arah: s }); luka = terluka(kena); } });
      Object.assign(E, { x, y, udara, pijak: !udara }); if (!udara) debu(x, y); await luka; hadapHero(); siagaLawan(); }
    /* Mengejar pendekar setelah jawabannya keliru: kembali ke sisi sendiri, atau lewat ke sisi yang dibutuhkan soal berikutnya. */
    async function kejar(o, ke, kena) { const h = G.hero, s = Math.sign(E.x - h.x) || 1; if (ke !== s) return lewat(o, ke, kena); hadapHero(); POSE.lompat(); await terbang(h.x + s * (naga() ? 1.5 : JARAK), h.y + (naga() ? .8 : 0), naga(), { ms: 240, naik: .2 }); POSE.tebas(); fx('cakaran', [0, 1, 2, 3], 80, h.x, h.y + .7, { arah: -s }); await terluka(kena); return pulang(o, s); }
    /* Setelah serangan jarak jauh mengenai pendekar, lawan hanya bergerak bila soal berikutnya datang dari sisi lain. */
    const susul = async (o, ke, kena) => { if (!ke || ke === Math.sign(E.x)) { await terluka(kena); return siagaLawan(); } return lewat(o, ke, kena); };

    /* Ancang-ancang serangan yang ditanyakan, ditahan selama siswa berpikir. mengamuk = babak baru dimulai. */
    async function siap(o, mengamuk) {
      await muat; await tunggu(1); if (id === 'raja') { if (mengamuk) await raung(true, 600); return serigala.siap(o); } siagaHero(); const jatuhnya = o.jenis === 'tolong', [x, y, udara] = jatuhnya ? [...o.gambar.lawan, true] : rumah(o, masuk(o)); H.arah = o.gambar.crystal ? Math.sign(o.gambar.crystal[0] - o.gambar.pijak[0]) : Math.sign(x - G.hero.x);
      if (!E.s) { Object.assign(E, { x, y, udara, pijak: !udara, alfa: 1 }); hadapHero(); siagaLawan(); }
      if (mengamuk) await raung(true, 600);
      if (jauh(E.x, x) > .2 || jauh(E.y, y) > .2) { if (udara || E.udara) POSE.lompat(); else POSE.mundur(); if (naga()) satu('naga'); await terbang(x, y, udara); hadapHero(); siagaLawan(); }
      const J = o.jenis; if (jatuhnya) { E.arah = o.gambar.arah; satu('naga-jatuh-1'); } else if (id === 'shaman' && !E.udara) pose(E, 'rapal', [1, 2, 3, 2], 240, true); else if (id === 'shaman') pose(E, 'terbang', 2); else if (id === 'ksatria') satu({ tebas: 'ksatria-tebas-1', lompat: 'ksatria-lompat-1', api: 'ksatria-api-1' }[o.gerak]); else if (naga()) satu(J === 'naik' ? 'naga-angkat-1' : 'naga-serbu-1'); else siagaLawan();
    }
    /* Raungan di tempat. Posenya ditahan sampai siap() dipanggil lagi. panjang = awal babak atau pergantian skala yang pertama. */
    async function raung(panjang, ms) {
      hadapHero(); if (id === 'shaman') { if (E.udara) pose(E, 'terbang', 3); else { pose(E, 'murka', panjang ? [0, 1, 2, 3, 4] : 3, 170); if (panjang) await tunggu(700); } } else if (id === 'raja') serigala.poseRaung(); else if (id === 'ksatria') satu('ksatria-api-1'); else if (naga()) satu('naga-angkat-2'); else pose(E, 'wyvern', E.udara ? 1 : 7);
      goyang(ms); fx('raung', [0], ms + 100, ...mulut()); await tunggu(ms); E.getar = false; }
    /* Letak mulut lawan, pusat gelombang raungannya. */
    const mulut = () => [E.x + E.arah * .5, E.y + (naga() || E.udara && id === 'wyvern' ? .7 : { shaman: 1.6, raja: 2.1, wyvern: 2.7, ksatria: 2.1 }[id])];
    /* Sumbu x naik n kotak: koordinat lawan ikut dihitung ulang, letaknya di layar tetap. */
    const sumbu = n => { if (E.s) E.y -= n; }, angkat = () => satu('naga-angkat-2');
    /* Ren menjadi naga: ekornya menghantam platform fase ksatria, lalu platform itu pecah (index.html). */
    async function pecahkan() { hadapHero(); satu('naga-ekor-1'); await tunggu(450); satu('naga-ekor-2'); goyang(900); }
    /* Lawan menggerakkan pulau (digerakkan index.html): Rising Peak dihentak wyvern, Shaman merapal, Ren mengangkat cakarnya. */
    async function puncakNaik() { hadapHero(); if (id !== 'wyvern') { if (id === 'shaman' && !E.udara) pose(E, 'rapal', [0, 1, 2], 90); else if (naga()) satu('naga-angkat-2'); await tunggu(300); return; } pose(E, 'wyvern', E.udara ? 1 : 7); await tunggu(260); goyang(600); fx('raung', [0], 500, ...dada()); for (const d of [-.4, 0, .4]) fx('debu', [8, 9, 10, 11], 130, G.hero.x + d, G.hero.y + G.angkat - .3); }
    /* Terjangan yang dihindari sebelum soal crossbow: naga melewati pendekar ke sisi datangnya soal. */
    async function serbu(o, selamat) { const h = { ...G.hero }, s = o.gambar.sisi, [x, y] = rumah(o, s), x0 = E.x, y0 = E.y; E.arah = s; satu('naga-terjang'); goyang(120);
      await gerak(900, u => { E.x = lerp(x0, x, u); E.y = lerp(lerp(y0, y, u), h.y + .9, Math.sin(Math.PI * u) ** .8); const v = jepit((u - .2) / .6, 0, 1); G.hero = { x: h.x, y: h.y + (selamat ? 2.1 : .7) * Math.sin(Math.PI * v) }; if (!selamat && u > .5 && !E.kena) { E.kena = true; H.putih = jam() + 110; fx('cakaran', [2, 3], 90, h.x, h.y + .6); } });
      E.kena = false; Object.assign(E, { x, y }); G.hero = h; hadapHero(); H.arah = Math.sign(o.gambar.crystal[0] - h.x); satu('naga-serbu-1'); }

    /* ---------- Pendekar ---------- */
    async function terluka(kena) { fx('cakaran', [2, 3], 90, G.hero.x, G.hero.y + .6); goyang(200); H.putih = jam() + 110; kena(); const y = G.hero.y, x = G.hero.x; poseHero('terhempas', [0, 1, 1, 2, 4, 5], 110); await gerak(660, u => { G.hero = { x, y: y + .7 * Math.sin(Math.PI * Math.min(1, u * 2)) }; }); G.hero = { x, y }; siagaHero(); }
    /* Melompat sepanjang persamaan siswa. saat(u, x) dipanggil tiap langkah. */
    async function lompat(a, ms, saat, udara = ['lolos', [2, 3, 4, 5], 220]) { const f = kotak(a.t), [p, q] = a.rt; H.arah = Math.sign(q - p); pose(H, ...udara); debu(p, f(p)); await gerak(ms, u => { G.u = u; const x = lerp(p, q, u); G.hero = { x, y: f(x) }; saat?.(u, x); }); G.hero = { x: q, y: Math.round(f(q)) }; debu(q, G.hero.y); siagaHero(); }

    /* ---------- Serangan utama ---------- */
    /* Badan naga menempuh lengkung f dari a ke b; di bawah y = 0 ia berada di dalam lava. */
    const badan = (f, a, b, u) => { E.x = lerp(a, b, u); const y = f(E.x), dalam = id === 'skyfall' && y < 0; if (dalam !== !!E.dalam) { E.dalam = dalam; goyang(140); fx('percik', [0], 600, E.x, 0); } E.y = y; E.alfa = dalam ? .45 : 1; E.arah = Math.sign(b - a); };
    /* Titik masuk lengkung: di dalam layar dan tidak lebih jauh dari RUMAH. */
    const pintu = (f, z, s, atas) => { let n = 200; while (n-- && (z * s > RUMAH || f(z) > atas)) z -= s * .05; return z; };
    const SERANG = {
      /* Crescent Claw, Ember Slash: gelombang meluncur di tanah dari RUMAH, naik di akar yang satu, dan turun di kaki pendekar. Spirit Orb muncul langsung di akar itu. */
      async akar(a, tepat, kena, o, ke) {
        const f = kotak(a.q), [p, z] = a.rs, s = a.sisi, orb = id === 'shaman'; E.arah = -s; G.u = tepat ? 0 : 1; if (naga()) return terjangBadan(a, tepat, kena, o, ke);
        if (orb) { pose(E, 'rapal', [0, 1, 2, 3], 110); await tunggu(160); await munculArwah(f, p, z); } else if (id === 'ksatria') { await tunggu(260); satu('ksatria-tebas-2'); } else { pose(E, 'cakar', 0); await tunggu(300); pose(E, 'cakar', [1, 2, 3], 120); }
        const b = orb ? benda('arwah', p, 0, -s) : benda('cakaran', E.x - s * .9, .5, -s); if (!orb) b.f = [4, 5, 6, 7]; const [bx, by] = [b.x, b.y]; if (!orb) await gerak(120 + 90 * jauh(bx, p), u => { b.x = lerp(bx, p, u); b.y = lerp(by, 0, u * u); });
        const jalan = u => ikut(b, f, p, z, u); if (tepat) await lompat(a, 1100, jalan); else await gerak(850, jalan); buang(b); pecah(orb ? 'arwah' : 'cakaran', z, .3); if (!orb) efek.pop(); if (!tepat) return susul(o, ke, kena); siagaLawan(); },
      /* Diving Orb: dilempar dari udara, masuk tanah di akar pertama, muncul di akar kedua. */
      async selam(a, tepat, kena, o, ke) { if (naga()) return terjangBadan(a, tepat, kena, o, ke);
        const f = kotak(a.q), z = a.rs[1], tanah = a.darat[0], s = a.sisi, p = pintu(f, a.rs[0], s, 2.4); let sudah = false; E.arah = -s; G.u = tepat ? 0 : 1; pose(E, 'terbang', 2); await tunggu(320); pose(E, 'terbang', 3);
        const b = benda('arwah', E.x - s * .6, E.y + 1, -s), [bx, by] = [b.x, b.y]; await gerak(100 + 70 * jauh(bx, p), u => { b.x = lerp(bx, p, u); b.y = lerp(by, f(p), u); });
        const jalan = u => { ikut(b, f, p, z, u); b.alfa = b.y < 0 ? .75 : 1; if (!sudah && (b.x - tanah) * s <= 0) { sudah = true; goyang(140); fx('selam', [0, 1, 2, 3], 90, tanah, 0); } };
        if (tepat) await lompat(a, 1200, jalan); else await gerak(950, jalan); buang(b); fx('selam', [4, 5, 6, 7], 90, z, 0); if (!tepat) return susul(o, ke, kena); siagaLawan(); },
      /* Savage Lunge dan Crater Leap: lawan mengambil ancang-ancang lalu melompati pendekar; bola dari crystal tiba di tempat ia mendarat pada saat yang sama. */
      async jatuh(a, tepat, kena, o, ke) {
        const f = kotak(a.q), t = kotak(a.t), [p, z] = a.rs, s = a.sisi, [k] = a.crystal, h = G.hero, k1 = id === 'ksatria'; E.arah = -s; if (jauh(E.x, p) > .2) { POSE.lompat(); await terbang(p, 0, false, { naik: .25 }); } H.arah = Math.sign(k - h.x); G.u = tepat ? 0 : 1; k1 ? satu('ksatria-lompat-1') : pose(E, 'terjang', 0); let b = null;
        if (tepat) { pose(H, 'busur', [1, 2, 0], 170); await tunggu(160); const n = benda('panah', h.x, .7, H.arah), x0 = h.x + .8 * H.arah; await gerak(260, u => { n.x = lerp(x0, k, u); n.y = lerp(.7, .35, u); }); buang(n); pecah('bola', k, .4); b = benda('bola', k, 0); } else await tunggu(420);
        E.pijak = false; debu(p, 0); k1 ? satu('ksatria-lompat-2') : pose(E, 'terjang', [1, 2], 160); await gerak(950, u => { E.x = lerp(p, z, u); E.y = f(E.x); if (!k1 && u > .65 && E.f[0] !== 3) pose(E, 'terjang', 3); if (b) { G.u = u; ikut(b, t, k, z, u); } });
        Object.assign(E, { x: z, y: 0, pijak: true }); goyang(180); debu(z, 0); if (b) { buang(b); pecah('bola', z, .8); }
        if (tepat) { hadapHero(); POSE.luka(); await tunggu(420); return siagaLawan(); }
        k1 ? satu('ksatria-lompat-1') : pose(E, 'darat', [0, 1, 2], 100); await tunggu(300); await kejar(o, ke, kena); },
      /* Boulder Toss dan Flame Burst: ditebas di puncaknya, lalu kembali mengenai lawan. */
      async puncak(a, tepat, kena, o, ke) { if (naga()) return terjangBadan(a, tepat, kena, o, ke);
        const f = kotak(a.q), [px, py] = a.wajib[1], s = a.sisi, api = id === 'ksatria'; let z0 = pintu(f, a.rs[0], s, 9); while (f(z0) < a.pijak[1] + .5) z0 -= s * .05;   // batu masuk ke lengkungnya di atas pijakan, bukan dari bawahnya
        E.arah = -s; G.u = tepat ? 0 : 1; if (api) { await tunggu(300); satu('ksatria-api-2'); } else { pose(E, 'wyvern', 9); await tunggu(420); pose(E, 'wyvern', 10); }
        const x0 = E.x - s * .7, y0 = E.y + (api ? 1.6 : 2.3), b = benda(api ? 'api' : 'batu', x0, y0, -s), masukLengkung = u => { b.x = lerp(x0, z0, u); b.y = lerp(y0, f(z0), u); }, awal = 100 + 70 * jauh(x0, z0);
        if (tepat) { await gerak(awal, masukLengkung); let balik = null; const [dx, dy] = dada(); await lompat(a, 1200, (u) => { if (u < .5) { b.x = lerp(z0, px, u * 2); b.y = f(b.x); return; } if (!balik) { balik = [b.x, b.y]; pose(H, 'staff', 4); fx('cakaran', [9, 10], 90, px, py); goyang(120); } const v = Math.min(1, (u - .5) / .35); b.x = lerp(balik[0], dx, v); b.y = lerp(balik[1], dy, v); if (v === 1 && b.tetap) { buang(b); b.tetap = false; POSE.luka(); fx('debu', [8, 9, 10, 11], 90, dx, dy); } }, ['staff', 2]); await tunggu(200); return siagaLawan(); }
        await gerak(awal, masukLengkung); await gerak(450, u => { b.x = lerp(z0, px, u); b.y = f(b.x); }); const h = G.hero; await gerak(320, u => { b.x = lerp(px, h.x, u); b.y = lerp(py, h.y + .5, u * u); }); buang(b); debu(h.x, h.y); return susul(o, ke, kena); },
      /* Summit Dive dan Dragon Rush: menukik ke titik terendah. */
      async tukik(a, tepat, kena, o, ke) {
        const f = kotak(a.q), [px, py] = a.wajib[1], s = a.sisi, z0 = pintu(f, px + s * jauh(a.rs[0], px), s, 4.6 - n0()), akhir = s * Math.min(RUMAH, a.darat[0] * s + 2.2), atas = 3.4 - n0(), wy = id === 'wyvern'; E.arah = -s; G.u = tepat ? 0 : 1;
        if (wy) pose(E, 'wyvern', 1); goyang(250); await tunggu(wy ? 380 : 200); wy ? pose(E, 'wyvern', 11) : satu('naga-terjang'); const angkatBadan = wy ? .4 : 0; await terbang(z0, f(z0) + angkatBadan, true, { ms: 120 + 80 * Math.hypot(E.x - z0, E.y - f(z0)) });
        const turun = (u, henti) => { const x = lerp(z0, px + s * henti, u); E.x = x; E.y = f(x) + angkatBadan; if (wy && u > .55 && E.f[0] === 11) pose(E, 'wyvern', 12); };
        if (tepat) { let kena1 = null; await lompat(a, 1200, u => { if (u < .5) return turun(u * 2, wy ? 1 : .8); if (!kena1) { kena1 = [E.x, E.y]; pose(H, 'lompatTebas', [4, 5], 90); POSE.luka(); fx('cakaran', [9, 10], 90, px + s * .5, py + .4); goyang(160); } const v = (u - .5) * 2; E.x = lerp(kena1[0], akhir, v); E.y = lerp(kena1[1], atas, v) + .5 * Math.sin(Math.PI * v); }, ['lompatTebas', [1, 2, 3], 200]); return siagaLawan(); }
        await gerak(560, u => turun(u, 0)); await kejarTerbang(o, ke, kena); },
      terjang: (...v) => SERANG.tukik(...v),
      /* Naga menyelam lalu naik melewati sumbu x; bola dari crystal menunggunya di sana. */
      async tembak(a, tepat, kena, o, ke) {
        const f = kotak(a.q), t = kotak(a.t), l = a.rs[1], s = a.sisi, z0 = pintu(f, a.rs[0], s, 4.6 - n0()), h = G.hero, [k] = a.crystal; G.u = tepat ? 0 : 1; await tunggu(200); satu('naga-terjang'); E.arah = -s; let b = null;
        if (tepat) { pose(H, 'busur', [1, 2, 0], 170); const n = benda('panah', h.x, h.y + .7, H.arah), y0 = h.y + .7; await gerak(260, u => { n.x = lerp(h.x, k, u); n.y = lerp(y0, .1, u); }); buang(n); pecah('bola', k, .2); b = benda('bola', k, 0); }
        await terbang(z0, f(z0), true, { ms: 120 + 80 * Math.hypot(E.x - z0, E.y - f(z0)) }); await gerak(900, u => { badan(f, z0, l, u); if (b) { G.u = u; ikut(b, t, k, l, u); } });
        if (b) { buang(b); pecah('bola', l, 0); goyang(160); hadapHero(); POSE.luka(); await tunggu(420); return siagaLawan(); } await kejarTerbang(o, ke, kena); },
      /* Sumbu x naik: tidak ada serangan yang dilompati. Pendekar melompat mendekat; bila keliru naga menerjangnya. */
      async naik(a, tepat, kena, o, ke) { G.u = tepat ? 0 : 1; if (tepat) { satu('naga'); return lompat(a, 1100); } satu('naga-terjang'); goyang(120); await kejarTerbang(o, ke, kena); },
    };
    /* Naga mengenai pendekar lalu naik ke RUMAH di sisi berikutnya, tanpa berhenti di antaranya. */
    async function kejarTerbang(o, ke, kena) { const h = { ...G.hero }, [x, y] = rumah(o, ke), x0 = E.x, y0 = E.y; E.arah = Math.sign(h.x - x0) || E.arah; await gerak(150 + 60 * jauh(x0, h.x), u => { E.x = lerp(x0, h.x, u); E.y = lerp(y0, h.y + .8, u); }); const x1 = E.x, y1 = E.y, luka = terluka(kena); E.arah = ke; await gerak(300 + 70 * jauh(x1, x), u => { E.x = lerp(x1, x, u); E.y = lerp(y1, y, halus(u)); }); Object.assign(E, { x, y }); await luka; hadapHero(); siagaLawan(); }
    /* Skyfall: badan Ren sendiri yang menempuh persamaan serangannya, lalu ia terbang terus ke sisi berikutnya. */
    async function terjangBadan(a, tepat, kena, o, ke) {
      const f = kotak(a.q), s = a.sisi, puncak = o.jenis === 'puncak', p = a.wajib[1][0]; let z0 = pintu(f, a.rs[0], s, 4.4), z1 = puncak ? 2 * p - z0 : a.rs[1]; G.u = tepat ? 0 : 1; await tunggu(200); satu(puncak ? 'naga' : 'naga-terjang'); E.arah = -s; await terbang(z0, f(z0), true, { ms: 120 + 80 * Math.hypot(E.x - z0, E.y - f(z0)) });
      const pergi = async () => { const [x, y] = rumah(o, ke), x0 = E.x, y0 = E.y; E.dalam = false; E.alfa = 1; E.arah = Math.sign(x - x0) || E.arah; await gerak(300 + 70 * jauh(x0, x), u => { E.x = lerp(x0, x, u); E.y = lerp(y0, y, halus(u)); }); hadapHero(); siagaLawan(); };
      if (!tepat) { await gerak(900, u => badan(f, z0, puncak ? p : z1, u)); E.dalam = false; E.alfa = 1; return kejarTerbang(o, ke, kena); }
      let kena1 = false; await lompat(a, 1300, u => { badan(f, z0, z1, u); if (puncak && u >= .5 && !kena1) { kena1 = true; E.putih = jam() + 120; fx('cakaran', [9, 10], 90, p, a.wajib[1][1]); goyang(160); } }); await pergi(); }
    /* Tukar senjata (Ren ksatria): satu serangan naik dari tanah di akar asal dan jatuh di kaki pendekar. Ember Slash = gelombang, Flame Burst = api yang memantul di tanah,
       Crater Leap = Ren sendiri. Katana melompatinya, crossbow memadamkannya di akar asal, staff menghantamnya di puncak. */
    async function serangTiga(a, tepat, kena, o, ke) {
      const f = kotak(a.q), t = kotak(a.t), [asal, z] = a.rs, s = a.sisi, h = { ...G.hero }, w = senjata(), sendiri = o.gerak === 'lompat', api = o.gerak === 'api', p = (asal + z) / 2; E.arah = -s; G.u = tepat ? 0 : 1; let b = null, dari = null;
      if (sendiri) { POSE.lompat(); await terbang(asal, 0, false, { naik: .25 }); satu('ksatria-lompat-1'); await tunggu(260); }
      else { await tunggu(280); satu(api ? 'ksatria-api-2' : 'ksatria-tebas-2'); b = benda(api ? 'api' : 'cakaran', E.x - s * .8, api ? E.y + 1.6 : .5, -s); if (!api) b.f = [4, 5, 6, 7]; dari = [b.x, b.y]; }
      const menujuAsal = u => { if (b) { b.x = lerp(dari[0], asal, u); b.y = lerp(dari[1], 0, u * u); if (api) b.putar = .5 * u * b.arah; } }, lama = b ? 120 + 90 * jauh(dari[0], asal) : 1;
      const jalan = u => { if (b) return ikut(b, f, asal, z, u); if (E.pijak) { E.pijak = false; debu(asal, 0); satu('ksatria-lompat-2'); } E.x = lerp(asal, z, u); E.y = f(E.x); }, padam = (x, y) => { if (b) { buang(b); pecah('cakaran', x, Math.max(.3, y)); } goyang(150); };
      if (tepat && w === 'busur') { const [k] = a.crystal; H.arah = Math.sign(k - h.x); pose(H, 'busur', [1, 2, 0], 170); await tunggu(160); const n = benda('panah', h.x, .7, H.arah), x0 = h.x + .8 * H.arah; await gerak(260, u => { n.x = lerp(x0, k, u); n.y = lerp(.7, .35, u); }); buang(n); pecah('bola', k, .4);
        const bola = benda('bola', k, 0), mulai = Math.max(0, 1 - lama / 950); await gerak(950, u => { G.u = u; ikut(bola, t, k, asal, u); menujuAsal(Math.max(0, (u - mulai) / (1 - mulai))); }); buang(bola); pecah('bola', asal, .4); padam(asal, 0); if (sendiri) { POSE.luka(); await tunggu(420); } return siagaLawan(); }
      await gerak(lama, menujuAsal);
      if (!tepat) { await gerak(850, u => jalan(sendiri ? u * (1 - 1.2 / jauh(asal, z)) : u)); if (sendiri) return kejar(o, ke, kena); padam(z, 0); return susul(o, ke, kena); }
      if (w === 'staff' && a.ujung) { const [x0, y0] = a.ujung; H.arah = Math.sign(p - x0); pose(H, 'staff', [2, 3, 4], 130); const bola = benda('bola', x0, y0, H.arah); await gerak(800, u => { G.u = u; ikut(bola, t, x0, p, u); jalan(u / 2); }); buang(bola); pecah('bola', p, f(p)); padam(p, f(p));
        if (sendiri) { if (G.aksi !== 'charge') POSE.luka(); const y1 = E.y; await gerak(420, u => { E.x = lerp(p, asal, u); E.y = lerp(y1, 0, u * u); }); Object.assign(E, { x: asal, y: 0, pijak: true }); debu(asal, 0); goyang(160); await tunggu(200); } siagaHero(); return siagaLawan(); }
      await lompat(a, 1100, jalan, w === 'staff' ? ['staff', 3] : undefined); padam(z, 0); if (sendiri) { Object.assign(E, { x: z, y: 0, pijak: true }); debu(z, 0); hadapHero(); } siagaLawan(); }
    const serang = (o, tepat, kena, ke) => (o.tiga ? serangTiga : SERANG[o.jenis])(o.gambar, tepat, kena, o, ke);
    /* Giliran charge: pendekar merapal, lalu melompati gelombang (serangTiga). */
    const rapal = () => pose(H, 'staff', [2, 3], 200);
    /* Tenaga yang tersimpan: butir cahaya naik di sekitar pendekar sampai dipakai. */
    function tenaga(y) { for (let i = 0; i < 7; i++) { const u = tenang ? i / 7 : (jam() / 900 + i / 7) % 1; g.globalAlpha = 1 - u; g.fillStyle = i % 2 ? '#d8fbff' : '#ffe296'; g.fillRect(Math.round((X(G.hero.x) + (i * 37 % 60) - 30) / 3) * 3, Math.round((Y(y) - 8 - 78 * u) / 3) * 3, 6, 6); } g.globalAlpha = 1; }
    /* Senjata baru diambil dari gear (digambar gambarHero). Pendekar menghadap crystal bila memakai crossbow, selain itu menghadap lawan. */
    function tukar(o) { H.arah = o.gambar.crystal ? Math.sign(o.gambar.crystal[0] - G.hero.x) : o.gambar.sisi; siagaHero(); }

    /* ---------- Balasan pendekar setelah hitung cepat, sesuai senjatanya. kena() dipanggil saat lawan terpukul. ---------- */
    async function hantam(kena) {
      const h = { ...G.hero }, s = Math.sign(E.x - h.x) || 1, w = senjata(), [dx, dy] = dada(); H.arah = s;
      const kenaLawan = () => { kena(); goyang(150); POSE.luka(); };
      if (w === 'diam') { const x1 = E.x - s * 1.15, y1 = E.udara ? E.y + .3 : h.y, tinggi = (E.udara ? .4 : .15) + .08 * jauh(h.x, x1), lama = 200 + 45 * jauh(h.x, x1); pose(H, 'lompatTebas', E.udara ? [2, 3, 4] : [2, 3], 80); await gerak(lama, u => { G.hero = { x: lerp(h.x, x1, u), y: lerp(h.y, y1, u) + tinggi * Math.sin(Math.PI * u) }; }); pose(H, E.udara ? 'lompatTebas' : 'ayun', E.udara ? 5 : [3, 4, 5, 6], 70); kenaLawan(); await tunggu(280); pose(H, 'lolos', [3, 5], 150); await gerak(lama + 60, u => { G.hero = { x: lerp(x1, h.x, u), y: lerp(y1, h.y, u) + (.3 + tinggi) * Math.sin(Math.PI * u) }; }); G.hero = h; }
      else { const busur = w === 'busur'; pose(H, w, busur ? 1 : [2, 3], 140); await tunggu(260); pose(H, w, busur ? [2, 0] : 4, 160); const b = benda(busur ? 'panah' : 'bola', h.x + s * .9, h.y + .75, s), y0 = b.y, x0 = b.x; b.putar = Math.atan2(-(dy - y0), Math.abs(dx - x0)) * s; await gerak(300, u => { b.x = lerp(x0, dx, u); b.y = lerp(y0, dy, u); }); buang(b); pecah('bola', dx, dy); kenaLawan(); }
      await tunggu(420); siagaHero(); siagaLawan();
    }

    /* ---------- Serangan susulan: ancang ditahan selama hitung cepat, lalu dilepas. Serangan ini juga yang memindahkan lawan ke sisi soal berikutnya (o). ---------- */
    async function ancam(o) {
      const h = G.hero, s = masuk(o), x = h.x + s * (naga() ? 2.2 : JARAK), y = h.y + (naga() ? 1.2 : 0); H.arah = s; if (id === 'shaman') return teleport(x, y);
      if (jauh(E.x, x) > .3 || jauh(E.y, y) > .3) { E.arah = Math.sign(x - E.x) || E.arah; POSE.lompat(); await terbang(x, y, naga(), { naik: E.x * s > h.x * s && !E.udara ? .5 : 1.7 }); } hadapHero(); POSE.ancang(); }
    async function balas(selamat, o) {
      const h = { ...G.hero }, s = Math.sign(E.x - h.x) || 1; POSE.tebas(); goyang(140); fx('cakaran', [0, 1, 2, 3], 80, h.x + s * .4, h.y + .7, { arah: -s }); let terpental = false;
      if (!selamat) { H.putih = jam() + 110; poseHero('terhempas', [0, 1, 2, 4, 5], 110); await gerak(560, u => { G.hero = { x: h.x, y: h.y + .6 * Math.sin(Math.PI * Math.min(1, u * 2)) }; }); }
      else if (id === 'shaman' || id === 'ksatria' && senjata() === 'diam') { terpental = true; poseHero('tangkis', [1, 1, 3], 160); fx('cakaran', [9, 10], 90, h.x + s * .6, h.y + .7); await gerak(300, u => { G.hero = { x: h.x - s * .2 * Math.sin(Math.PI * u), y: h.y }; }); }
      else { poseHero('lolos', [2, 3, 4, 5], 130); await gerak(520, u => { G.hero = { x: h.x - s * .35 * Math.sin(Math.PI * u), y: h.y + 1.1 * Math.sin(Math.PI * u) }; }); }
      G.hero = h; siagaHero(); await pulang(o, s, terpental); }
    /* Soal terakhir Skyfall: Ren jatuh menuju tempat yang dihitung siswa. */
    const jatuh = (x, y) => { Object.assign(E, { x, y }); if (E.s !== 'naga-jatuh-2') satu('naga-jatuh-2'); };
    /* Gema kalah: rebah, lalu larut menjadi bara. */
    async function tumbang() { if (id === 'ksatria' || naga()) { POSE.luka(); goyang(400); return tunggu(900); } if (E.udara) { const y = E.y, dasar = 0; if (id === 'shaman') pose(E, 'jatuh', 1); await gerak(480, u => { E.y = lerp(y, dasar, u * u); }); Object.assign(E, { y: dasar, udara: false, pijak: true }); goyang(250); debu(E.x, E.y); }
      if (id === 'shaman') pose(E, 'tumbang', [0, 1, 2, 3], 220); else if (id === 'raja') pose(E, 'rtumbang', [0, 1, 2, 3], 220); else pose(E, 'wyvern', 6); await tunggu(1000); fx('larut', [0], 1100, E.x, E.y); await gerak(800, u => { E.alfa = 1 - u; }); E.hilang = true; }

    /* ---------- Gambar ---------- */
    function tempel(s, f, x, y, { arah = 1, putar = 0, alfa = 1, skala = 1, napas = false, putih = false } = {}) { const q = ST[s], im = q.img; if (!im?.naturalWidth || alfa <= 0) return; const ax = q.axf?.[f] ?? q.ax, ay = q.ayf?.[f] ?? q.ay;
      g.save(); g.translate(Math.round(X(x)), Math.round(Y(y))); if (arah < 0) g.scale(-1, 1); if (putar) g.rotate(arah < 0 ? -putar : putar); if (skala !== 1) g.scale(skala, skala); g.globalAlpha *= alfa; if (putih) g.filter = 'brightness(3)';
      if (napas) { const b = Math.round(q.h * .62); g.drawImage(im, f * q.w, b, q.w, q.h - b, -ax, b - ay, q.w, q.h - b); g.drawImage(im, f * q.w, 0, q.w, b, -ax, 1 - ay, q.w, b); } else g.drawImage(im, f * q.w, 0, q.w, q.h, -ax, -ay, q.w, q.h); g.restore(); }
    const napas = o => o.napas && !tenang && Math.floor(jam() / 420) % 2 === 1;
    function belakang(pij) { if (E.gelap) { g.fillStyle = 'rgba(14,10,52,.5)'; g.fillRect(-9, -9, 600, 460); } if (id === 'raja') { serigala.belakang(); gambarEfek(true); } else if (E.s && !naga() && id !== 'ksatria') for (const x of [-RUMAH, RUMAH]) pij('pijakan-M', x, dasar()); if (!E.s || E.hilang) return; if (E.pijak && id !== 'ksatria' && jauh(Math.abs(E.x), RUMAH) > .1) { g.globalAlpha = E.alfa; pij('pijakan-M', E.x, E.y); g.globalAlpha = 1; }
      const [bx, by] = [E.x + (E.getar && !tenang ? Math.sin(jam() / 14) * .03 : 0), E.y + (E.udara && !tenang && !E.dalam ? Math.sin(jam() / 260) * .05 : 0)]; tempel(E.s, frame(E), bx, by, { arah: E.arah * HADAP[id], alfa: E.alfa, napas: napas(E), putih: E.putih > jam() }); }
    /* Gear menyusul senjata yang dipilih, jadi menekan tombol senjata berkali-kali tetap berakhir di senjata yang benar. */
    function gambarHero(y) { if (G.simpan) tenaga(y); if (gear && H.s) { const t = jam(), p = { x: G.hero.x, y, arah: H.arah }, o = { t, SX: X, SY: Y, skala: 1, tenang: tenang || G.mode === 'hitung', batas: batas() }; if (gear.senjata !== G.senjata && !gear.menukar(t)) gear.tukar(G.senjata, tenang ? t - 5000 : t); gear.gambar(g, p, o); if (gear.gambarPendekar(g, p, o)) return; } if (H.s) tempel(H.s, frame(H), G.hero.x, y, { arah: H.arah, putih: H.putih > jam() }); }
    function depan(a) { if (a.crystal) tempel('kristal', 0, a.crystal[0], a.crystal[1] + .06); if (id === 'raja') serigala.depan(); const t = jam(); efek = efek.filter(e => e.tetap || t - e.t0 < e.d * e.f.length); gambarEfek(false); }
    function gambarEfek(diBelakang) { const t = jam();
      for (const e of efek) { if (!!e.belakang !== diBelakang) continue; const u = (t - e.t0) / e.d; if (e.s === 'muncul') { const x = Math.round(X(e.x)), y = Math.round(Y(e.y)), q = ST.arwah;   // ekor bola baru tumbuh menjelang terbang
          PusaranArwah.gambar(g, x, y, e.u, e.tetap ? null : Math.min(1, u), (k, n) => { g.save(); g.translate(x, y); if (e.arah < 0) g.scale(-1, 1); g.rotate(e.arah * e.putar); g.scale(k, k); g.beginPath(); g.arc(0, 0, 20 + 60 * PusaranArwah.ekor(e.u), 0, 7); g.clip(); g.drawImage(q.img, n * q.w, 0, q.w, q.h, -q.ax, -q.ay, q.w, q.h); g.restore(); }); }
        else if (e.s === 'raung') { g.strokeStyle = '#ffd9a0'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const r = (u * 1.3 - i * .2) * 330; if (r > 0) { g.globalAlpha = Math.max(0, 1 - r / 330); g.beginPath(); g.arc(X(e.x), Y(e.y), r, 0, 7); g.stroke(); } } g.globalAlpha = 1; }
        else if (e.s === 'larut') { for (let i = 0; i < 26; i++) { const k = (i * 37 % 26) / 26, v = Math.max(0, u * 1.4 - k * .4); if (v > 0 && v < 1) { g.fillStyle = ['#fff3c4', '#ffd34d', '#ff8a2a'][i % 3]; g.globalAlpha = 1 - v; g.fillRect(Math.round((X(e.x) + (i * 53 % 130) - 65) / 4) * 4, Math.round((Y(e.y) - (i * 29 % 60) - v * 120) / 4) * 4, 6, 6); } } g.globalAlpha = 1; }
        else if (e.s === 'api') for (let i = 0; i < 26; i++) { const k = i / 26, w = Math.sin(i * 2.4 + t / 60) * 11 * (1 - k); g.fillStyle = BARA[Math.min(3, Math.floor(k * 4 + (i % 2) * .5))]; const d = Math.round(12 * (1 - k) / 4) * 4 + 4, sudut = e.putar || 0; g.fillRect(Math.round((X(e.x) - e.arah * k * 40 * Math.cos(sudut) + w * .4) / 4) * 4 - d / 2, Math.round((Y(e.y) - k * 40 * Math.sin(sudut) + w) / 4) * 4 - d / 2, d, d); }
        else if (e.s === 'percik') for (let i = 0; i < 16; i++) { const v = (i - 7.5) / 7.5; g.fillStyle = BARA[1 + i % 3]; g.fillRect(Math.round((X(e.x) + v * 70 * u) / 4) * 4, Math.round((Y(e.y) + 40 - Math.sin(Math.PI * u) * (70 - 40 * Math.abs(v))) / 4) * 4, i % 2 ? 8 : 5, i % 2 ? 8 : 5); }
        else tempel(e.s, e.f[e.tetap ? Math.floor(Math.max(0, u)) % e.f.length : Math.min(e.f.length - 1, Math.floor(u))], e.x, e.y, e.pudar ? { ...e, alfa: e.alfa * Math.max(0, 1 - u) } : e); } }
    /* Letak bar nyawa lawan: [x, tinggi di atas titik acuan dalam piksel]. */
    const kepala = () => [E.x, E.y, naga() ? 0 : E.udara && id === 'wyvern' ? 100 : id === 'shaman' ? 118 : 138];
    function mulai(baru) { id = SERANGAN[baru] ? baru : ''; efek = []; serigala.mulai(); guncang = 0; for (const o of [E, H]) for (const k in o) delete o[k]; H.arah = 1; E.alfa = 1; gear = id === 'ksatria' ? GearParabola.buat({ senjata: 'katana', crystal: ['ungu', 'biru', 'putih'] }) : null; if (id) muat = Promise.all(Object.entries(ST).filter(([n]) => id === 'raja' || !SERIGALA[n]).map(([, s]) => s.muat ??= new Promise(ya => { s.img = new Image(); s.img.onload = s.img.onerror = ya; s.img.src = s.src + '.png'; }))); }
    const serigala = Werewolf.buat({ g, G, E, H, X, Y, gerak, tunggu, pose, frame, fx, goyang, debu, jam, tenang, tempel, siagaHero, benda, buang, ikut });
    return { aktif: () => !!id, serigala, mulai, tukar, rapal, siap, serang, hantam, ancam, balas, serbu, sumbu, angkat, puncakNaik, pecahkan, raung, mulut, masuk, jatuh, tumbang, belakang, hero: gambarHero, depan, kepala, hilang: () => !!E.hilang, goyang: () => guncang > jam() ? Math.round(Math.sin(jam() / 11) * 3) : 0, uji: { E, H, ST } };
  }
  const SERANGAN = { shaman: 'Bola arwahnya mengenaimu.', raja: 'Cakarnya mengenaimu.', wyvern: 'Serangannya mengenaimu.', ksatria: 'Serangannya mengenaimu.', naga: 'Serangannya mengenaimu.', skyfall: 'Serangannya mengenaimu.' };   // kalimat saat jawaban keliru
  return { buat, SERANGAN };
})();
