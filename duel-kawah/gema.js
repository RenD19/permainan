/* Gerak tiga gema (4-1 sampai 4-3): strip, pose, dan urutan serangan boss Level 1–3 di arena Level 4.
   Soal, nyawa, dan damage tetap diatur index.html; berkas ini hanya menggerakkan dan menggambar.
   Lawan menunggu di tepi layar sampai soal dijawab, supaya letaknya tidak membocorkan jawaban. Setelah dijawab ia menjalankan
   serangannya tepat di sepanjang persamaan soal, benar maupun salah.
   buat({ g, G, gerak, jam, tenang, X, Y }) → { aktif, mulai, siap, serang, hantam, ancam, balas, tumbang, belakang, hero, depan, kepala, goyang } */
'use strict';
const Gema = (() => {
  const U = 52, L1 = '../duel-pertama/sprite/', L2 = '../duel-werewolf/sprite/', L3 = '../duel-gunung/sprite/', GM = 'sprite/gema/';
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
  const HADAP = { shaman: -1, raja: 1, wyvern: 1 }, KEPAK = [2, 3, 4, 3], JARAK = 1.75;   // arah hadap gambar asli; jarak kaki lawan saat menyerang dari dekat
  const lerp = (a, b, u) => a + (b - a) * u, halus = u => u * u * (3 - 2 * u), jepit = (v, a, b) => Math.max(a, Math.min(b, v)), kotak = q => { const [A, B, C] = q.map(([n, d]) => n / d); return x => A * x * x + B * x + C; };

  function buat({ g, G, gerak, jam, tenang, X, Y }) {
    const E = {}, H = {}; let id = '', efek = [], guncang = 0, muat = Promise.resolve();
    /* ---------- Alat ---------- */
    const pose = (o, s, f, d = 120, ulang = false, napas = false) => Object.assign(o, { s, f: [].concat(f), d, ulang, napas, t0: jam() });
    const frame = o => { const i = Math.floor((jam() - o.t0) / o.d); return o.f[o.ulang ? (tenang ? 0 : i % o.f.length) : Math.min(i, o.f.length - 1)]; };
    const fx = (s, f, d, x, y, lain = {}) => { if (!tenang) efek.push({ s, f, d, x, y, t0: jam(), ...lain }); }, tunggu = ms => gerak(ms, () => {}), goyang = ms => { if (!tenang) guncang = jam() + ms; };
    const debu = (x, y) => fx('debu', [8, 9, 10, 11], 90, x, y), pecah = (s, x, y) => fx(s, [4, 5, 6, 7], 90, x, y);
    /* Benda yang terbang: digambar selama masih ada di efek, letaknya diubah lewat x dan y. */
    const benda = (s, x, y, arah = 1) => { const b = { s, f: [0, 1, 2, 3], d: 80, x, y, arah, t0: jam(), tetap: true }; efek.push(b); return b; }, buang = b => { efek = efek.filter(e => e !== b); };
    /* Bola menempuh lengkung f dari a ke b sambil menghadap arah geraknya. */
    const ikut = (b, f, a, z, u) => { const s = Math.sign(z - a); b.x = lerp(a, z, u); b.y = f(b.x); b.arah = s; b.putar = Math.atan2(-(f(b.x + s * .02) - b.y), .02) * s; };
    const senjata = () => ({ crossbow: 'busur', staff: 'staff' }[COMBAT.senjata[G.o?.jenis]?.pakai] || 'diam');
    /* Strip terlempar, menangkis, dan menghindar hanya ada untuk katana; senjata lain memakai posenya sendiri. */
    const poseHero = (s, f, d) => { const w = senjata(); w === 'diam' ? pose(H, s, f, d) : pose(H, w, w === 'staff' ? 1 : 0); };
    const siagaHero = () => { const s = senjata(); pose(H, s, s === 'diam' ? [0, 1, 2, 3] : 0, 230, s === 'diam'); };
    const siagaLawan = () => { if (id === 'shaman') E.udara ? pose(E, 'terbang', [0, 1], 300, true) : pose(E, 'siaga', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 150, true); else if (id === 'raja') pose(E, 'rsiaga', 0, 420, false, true); else E.udara ? pose(E, 'wyvern', KEPAK, 220, true) : pose(E, 'wyvern', 0, 420, false, true); };
    /* Titik dada lawan, tujuan tembakan dan pantulan. */
    const dada = () => [E.x, E.y + (E.udara && id === 'wyvern' ? 0 : 1.1)], hadapHero = () => { E.arah = Math.sign(G.hero.x - E.x) || E.arah; };
    const tepi = o => { const [x, y] = o.gambar.pijak; void y; return x - o.kam < 5.4 ? o.kam + 9 : o.kam + 1.8; };
    /* Sisi pendekar yang masih punya tempat di layar. */
    const sisi = mau => { const x = G.hero.x + mau * JARAK; return x < G.kam + .9 || x > G.kam + 9.9 ? -mau : mau; };

    /* ---------- Perpindahan khas tiap boss ---------- */
    async function pindah(x, y, udara = false, ms = 520) {
      if (id === 'shaman') {   // teleport
        fx('asap', [0, 1, 2, 3], 90, E.x, E.y); await gerak(260, u => { E.alfa = 1 - u; }); Object.assign(E, { x, y, udara, pijak: !udara }); hadapHero(); siagaLawan(); fx('asap', [4, 5, 6, 7], 90, x, y); await gerak(260, u => { E.alfa = u; }); E.alfa = 1; return; }
      const x0 = E.x, y0 = E.y, s = Math.sign(x - x0) || E.arah, naik = id === 'raja' ? Math.max(.8, 1.6 - Math.abs(y - y0) * .3) : .4;
      E.pijak = false; E.arah = s; if (id === 'raja') { pose(E, 'terjang', 0); await tunggu(140); pose(E, 'terjang', [1, 2], 110); debu(x0, y0); } else { E.udara = true; pose(E, 'wyvern', KEPAK, 110, true); }
      E.tuju = [x, y]; await gerak(ms, u => { const v = halus(u); E.x = lerp(x0, x, v); E.y = lerp(y0, y, v) + naik * Math.sin(Math.PI * u); }); Object.assign(E, { x, y, udara, pijak: !udara, tuju: null }); hadapHero();
      if (id === 'raja') { pose(E, 'darat', 0); debu(x, y); goyang(120); await tunggu(140); } siagaLawan(); if (id === 'wyvern' && !udara) debu(x, y);
    }
    /* Kembali ke tepi layar untuk soal berikutnya. mengamuk = babak baru dimulai. */
    async function siap(o, mengamuk) {
      await muat; await tunggu(1); siagaHero(); const x = tepi(o), hadap = () => { H.arah = o.gambar.crystal ? Math.sign(o.gambar.crystal[0] - o.gambar.pijak[0]) : Math.sign(E.x - G.hero.x); }, terbang = id === 'shaman' ? o.jenis === 'selam' : id === 'wyvern' && !!o.babak;
      if (mengamuk) { hadapHero(); if (id === 'shaman') { pose(E, 'murka', [0, 1, 2, 3, 4], 170); await tunggu(700); } else if (id === 'raja') { pose(E, 'cakar', 0); E.getar = true; } else { E.udara = false; pose(E, 'wyvern', 7); } goyang(500); fx('raung', [0], 700, ...dada()); await tunggu(600); E.getar = false; }
      const y = terbang && id === 'wyvern' ? 4.1 : 3.1; if (!E.s) { Object.assign(E, { x, y, udara: terbang, pijak: !terbang, alfa: 1 }); hadapHero(); } else await pindah(x, y, terbang); hadap();
      /* Ancang-ancang serangan yang ditanyakan, ditahan selama siswa berpikir. */
      if (id === 'raja') o.jenis === 'jatuh' ? pose(E, 'terjang', 0, 420, false, true) : pose(E, 'cakar', 0, 420, false, true); else if (id === 'shaman' && !E.udara) pose(E, 'rapal', [1, 2, 3, 2], 240, true); else if (id === 'shaman') pose(E, 'terbang', 2); else siagaLawan();
    }

    /* ---------- Pendekar ---------- */
    async function terluka(kena) { fx('cakaran', [2, 3], 90, G.hero.x, G.hero.y + .6); goyang(200); H.putih = jam() + 110; kena(); const y = G.hero.y, x = G.hero.x; poseHero('terhempas', [0, 1, 1, 2, 4, 5], 110); await gerak(660, u => { G.hero = { x, y: y + .7 * Math.sin(Math.PI * Math.min(1, u * 2)) }; }); G.hero = { x, y }; siagaHero(); }
    /* Melompat sepanjang persamaan siswa. saat(u, x) dipanggil tiap langkah. */
    async function lompat(a, ms, saat, udara = ['lolos', [2, 3, 4, 5], 220]) { const f = kotak(a.t), [p, q] = a.rt; H.arah = Math.sign(q - p); pose(H, ...udara); debu(p, f(p)); await gerak(ms, u => { G.u = u; const x = lerp(p, q, u); G.hero = { x, y: f(x) }; saat?.(u, x); }); G.hero = { x: q, y: Math.round(f(q)) }; debu(q, G.hero.y); siagaHero(); }

    /* ---------- Serangan utama ---------- */
    const SERANG = {
      /* Spirit Orb dan Crescent Claw: gelombang berangkat dari akar di depan lawan menuju akar di kaki pendekar. */
      async akar(a, tepat, kena) {
        const f = kotak(a.q), [p, z] = a.rs, s = Math.sign(p - z), orb = id === 'shaman'; await pindah(a.lawan[0], 0); E.arah = -s; G.u = tepat ? 0 : 1;
        if (orb) { pose(E, 'rapal', [0, 1, 2, 3], 110); await tunggu(420); pose(E, 'lepas', [0, 1, 2, 3], 150); } else { pose(E, 'cakar', 0); await tunggu(300); pose(E, 'cakar', [1, 2, 3], 120); }
        const b = benda(orb ? 'arwah' : 'cakaran', a.lawan[0] - s * .9, .9, -s); if (!orb) b.f = [4, 5, 6, 7]; const [bx, by] = [b.x, b.y]; await gerak(150, u => { b.x = lerp(bx, p, u); b.y = lerp(by, 0, u); });
        const jalan = u => ikut(b, f, p, z, u); if (tepat) await lompat(a, 1100, jalan); else await gerak(850, jalan); buang(b); pecah(orb ? 'arwah' : 'cakaran', z, .3); if (!orb) efek.pop(); if (!tepat) await terluka(kena); siagaLawan(); },
      /* Diving Orb: dilempar dari udara, masuk tanah di akar pertama, muncul di akar kedua. */
      async selam(a, tepat, kena) {
        const f = kotak(a.q), z = a.rs[1], masuk = a.darat[0], s = Math.sign(masuk - z); let p = a.rs[0], sudah = false; while (f(p) > 3) p -= s * .05; await pindah(a.lawan[0], 2, true); E.arah = -s; G.u = tepat ? 0 : 1; pose(E, 'terbang', 2); await tunggu(320); pose(E, 'terbang', 3);
        const b = benda('arwah', p, 3, -s), y0 = 3; await gerak(160, u => { b.y = lerp(y0, f(p), u); });
        const jalan = u => { ikut(b, f, p, z, u); b.alfa = b.y < 0 ? .75 : 1; if (!sudah && (b.x - masuk) * s <= 0) { sudah = true; goyang(140); fx('selam', [0, 1, 2, 3], 90, masuk, 0); } };
        if (tepat) await lompat(a, 1200, jalan); else await gerak(950, jalan); buang(b); fx('selam', [4, 5, 6, 7], 90, z, 0); if (!tepat) await terluka(kena); siagaLawan(); },
      /* Savage Lunge: raja melompati pendekar; bola dari crystal tiba di tempat ia mendarat pada saat yang sama. */
      async jatuh(a, tepat, kena) {
        const f = kotak(a.q), t = kotak(a.t), [p, z] = a.rs, s = Math.sign(p - z), [k] = a.crystal, h = G.hero; await pindah(p, 0); E.arah = -s; H.arah = Math.sign(k - h.x); G.u = tepat ? 0 : 1; pose(E, 'terjang', 0); let b = null;
        if (tepat) { pose(H, 'busur', [1, 2, 0], 170); await tunggu(160); const n = benda('panah', h.x, .7, H.arah), x0 = h.x + .8 * H.arah; await gerak(260, u => { n.x = lerp(x0, k, u); n.y = lerp(.7, .35, u); }); buang(n); pecah('bola', k, .4); b = benda('bola', k, 0); } else await tunggu(420);
        E.pijak = false; debu(p, 0); pose(E, 'terjang', [1, 2], 160); await gerak(950, u => { E.x = lerp(p, z, u); E.y = f(E.x); if (u > .65 && E.f[0] !== 3) pose(E, 'terjang', 3); if (b) { G.u = u; ikut(b, t, k, z, u); } });
        Object.assign(E, { x: z, y: 0, pijak: true }); goyang(180); debu(z, 0); if (b) { buang(b); pecah('bola', z, .8); }
        if (tepat) { hadapHero(); pose(E, 'rkena', [1, 2, 3], 140); E.putih = jam() + 90; await tunggu(420); return siagaLawan(); }
        pose(E, 'darat', [0, 1, 2], 100); await tunggu(300); hadapHero(); const x1 = h.x - E.arah * JARAK; E.x = z; pose(E, 'terjang', [1, 2], 80); E.pijak = false; await gerak(260, u => { E.x = lerp(z, x1, u); }); E.pijak = true; pose(E, 'cakar', [1, 2, 3], 110); fx('cakaran', [0, 1, 2, 3], 80, h.x, h.y + .7, { arah: E.arah }); await terluka(kena); siagaLawan(); },
      /* Boulder Toss: batu diayun ekor, ditebas di puncaknya, lalu kembali mengenai wyvern. */
      async puncak(a, tepat, kena) {
        const f = kotak(a.q), [px, py] = a.wajib[1], s = Math.sign(a.lawan[0] - px); let z0 = a.rs[0]; while (f(z0) < a.pijak[1] + .5) z0 -= s * .05;   // batu masuk ke lengkungnya di atas pijakan, bukan dari bawahnya
        await pindah(a.lawan[0], a.pijak[1]); E.arah = -s; G.u = tepat ? 0 : 1; pose(E, 'wyvern', 9); await tunggu(420); pose(E, 'wyvern', 10);
        const x0 = E.x - s * .7, y0 = E.y + 2.3, b = benda('batu', x0, y0), masuk = u => { b.x = lerp(x0, z0, u); b.y = lerp(y0, f(z0), u); };
        if (tepat) { await gerak(150, masuk); let balik = null; const [dx, dy] = dada(); await lompat(a, 1200, (u) => { if (u < .5) { b.x = lerp(z0, px, u * 2); b.y = f(b.x); return; } if (!balik) { balik = [b.x, b.y]; pose(H, 'staff', 4); fx('cakaran', [9, 10], 90, px, py); goyang(120); } const v = Math.min(1, (u - .5) / .35); b.x = lerp(balik[0], dx, v); b.y = lerp(balik[1], dy, v); if (v === 1 && b.tetap) { buang(b); b.tetap = false; E.putih = jam() + 90; pose(E, 'wyvern', 5); fx('debu', [8, 9, 10, 11], 90, dx, dy); } }, ['staff', 2]); await tunggu(200); return siagaLawan(); }
        await gerak(150, masuk); await gerak(450, u => { b.x = lerp(z0, px, u); b.y = f(b.x); }); const h = G.hero; await gerak(320, u => { b.x = lerp(px, h.x, u); b.y = lerp(py, h.y + .5, u * u); }); buang(b); debu(h.x, h.y); await terluka(kena); siagaLawan(); },
      /* Summit Dive: menukik ke titik terendah. */
      async tukik(a, tepat, kena) {
        const f = kotak(a.q), [z0] = a.rs, [px, py] = a.wajib[1], s = Math.sign(z0 - px), akhir = jepit(Math.max(z0 * s, (a.darat[0] + s * 2.2) * s) * s, G.kam + 1.2, G.kam + 9.6); await pindah(z0, Math.min(4.6, f(z0)), true); E.arah = -s; G.u = tepat ? 0 : 1; pose(E, 'wyvern', 1); goyang(250); await tunggu(380); const y0 = E.y;
        const turun = (u, henti) => { const x = lerp(z0, px + s * henti, u); E.x = x; E.y = lerp(y0, f(x), Math.min(1, u * 2.5)) + .4; if (u > .55 && E.f[0] === 11) pose(E, 'wyvern', 12); }; pose(E, 'wyvern', 11);
        if (tepat) { let kena1 = null; await lompat(a, 1200, u => { if (u < .5) return turun(u * 2, 1); if (!kena1) { kena1 = [E.x, E.y]; pose(H, 'lompatTebas', [4, 5], 90); pose(E, 'wyvern', 13); E.putih = jam() + 90; fx('cakaran', [9, 10], 90, px + s * .5, py + .4); goyang(160); } const v = (u - .5) * 2; E.x = lerp(kena1[0], akhir, v); E.y = lerp(kena1[1], 3.4, v) + .5 * Math.sin(Math.PI * v); }, ['lompatTebas', [1, 2, 3], 200]); return siagaLawan(); }
        await gerak(560, u => turun(u, 0)); const h = G.hero, [x, y] = [E.x, E.y]; await gerak(260, u => { E.x = lerp(x, h.x + s * .8, u); E.y = lerp(y, h.y + .9, u); }); const naik = gerak(600, u => { E.x = lerp(h.x + s * .8, akhir, halus(u)); E.y = lerp(h.y + .9, 3.4, halus(u)); }); await Promise.all([naik, terluka(kena)]); hadapHero(); siagaLawan(); },
    };
    const serang = (o, tepat, kena) => SERANG[o.jenis](o.gambar, tepat, kena);

    /* ---------- Balasan pendekar setelah hitung cepat, sesuai senjatanya. kena() dipanggil saat lawan terpukul. ---------- */
    async function hantam(kena) {
      const h = { ...G.hero }, s = Math.sign(E.x - h.x) || 1, w = senjata(), [dx, dy] = dada(); H.arah = s;
      const kenaLawan = () => { kena(); E.putih = jam() + 90; goyang(150); if (id === 'shaman') E.udara ? pose(E, 'jatuh', 0) : pose(E, 'kena', [0, 1, 2, 3], 130); else if (id === 'raja') pose(E, 'rkena', [0, 1, 2, 3], 130); else pose(E, 'wyvern', E.udara ? 13 : 5); };
      if (w === 'diam') { const x1 = E.x - s * 1.15, y1 = E.udara ? E.y + .3 : h.y, tinggi = E.udara ? .4 : .15; pose(H, 'lompatTebas', E.udara ? [2, 3, 4] : [2, 3], 80); await gerak(240, u => { G.hero = { x: lerp(h.x, x1, u), y: lerp(h.y, y1, u) + tinggi * Math.sin(Math.PI * u) }; }); pose(H, E.udara ? 'lompatTebas' : 'ayun', E.udara ? 5 : [3, 4, 5, 6], 70); kenaLawan(); await tunggu(280); pose(H, 'lolos', [3, 5], 150); await gerak(300, u => { G.hero = { x: lerp(x1, h.x, u), y: lerp(y1, h.y, u) + .35 * Math.sin(Math.PI * u) }; }); G.hero = h; }
      else { const busur = w === 'busur'; pose(H, w, busur ? 1 : [2, 3], 140); await tunggu(260); pose(H, w, busur ? [2, 0] : 4, 160); const b = benda(busur ? 'panah' : 'bola', h.x + s * .9, h.y + .75, s), y0 = b.y, x0 = b.x; b.putar = Math.atan2(-(dy - y0), Math.abs(dx - x0)) * s; await gerak(300, u => { b.x = lerp(x0, dx, u); b.y = lerp(y0, dy, u); }); buang(b); pecah('bola', dx, dy); kenaLawan(); }
      await tunggu(420); siagaHero();
    }

    /* ---------- Serangan susulan: ancang ditahan selama hitung cepat, lalu dilepas ---------- */
    async function ancam() {
      const h = G.hero, ke = Math.sign(E.x - h.x) || 1, s = sisi(id === 'shaman' ? -ke : ke); await pindah(h.x + s * JARAK, h.y); E.arah = -s; H.arah = s;
      if (id === 'shaman') { pose(E, 'tebas', 1); E.gelap = true; } else if (id === 'raja') { pose(E, 'cakar', 0); E.getar = true; } else pose(E, 'wyvern', 9);
    }
    async function balas(selamat) {
      const h = { ...G.hero }, s = Math.sign(E.x - h.x); E.gelap = E.getar = false; if (id === 'shaman') pose(E, 'tebas', [2, 3, 4], 100); else if (id === 'raja') pose(E, 'cakar', [1, 2, 3], 100); else pose(E, 'wyvern', 10); goyang(140); fx('cakaran', [0, 1, 2, 3], 80, h.x + s * .4, h.y + .7, { arah: -s });
      if (!selamat) { H.putih = jam() + 110; poseHero('terhempas', [0, 1, 2, 4, 5], 110); await gerak(560, u => { G.hero = { x: h.x, y: h.y + .6 * Math.sin(Math.PI * Math.min(1, u * 2)) }; }); }
      else if (id === 'shaman') { poseHero('tangkis', [1, 1, 3], 160); fx('cakaran', [9, 10], 90, h.x + s * .6, h.y + .7); await gerak(480, u => { G.hero = { x: h.x - s * .3 * Math.sin(Math.PI * u), y: h.y }; }); }
      else { poseHero('lolos', [2, 3, 4, 5], 130); await gerak(520, u => { G.hero = { x: h.x - s * .35 * Math.sin(Math.PI * u), y: h.y + 1.1 * Math.sin(Math.PI * u) }; }); }
      G.hero = h; siagaHero(); siagaLawan();
    }
    /* Gema kalah: rebah, lalu larut menjadi bara. */
    async function tumbang() { if (E.udara) { const y = E.y, dasar = id === 'wyvern' ? 0 : 0; if (id === 'shaman') pose(E, 'jatuh', 1); await gerak(480, u => { E.y = lerp(y, dasar, u * u); }); Object.assign(E, { y: dasar, udara: false, pijak: true }); goyang(250); debu(E.x, E.y); }
      if (id === 'shaman') pose(E, 'tumbang', [0, 1, 2, 3], 220); else if (id === 'raja') pose(E, 'rtumbang', [0, 1, 2, 3], 220); else pose(E, 'wyvern', 6); await tunggu(1000); fx('larut', [0], 1100, E.x, E.y); await gerak(800, u => { E.alfa = 1 - u; }); E.hilang = true; }

    /* ---------- Gambar ---------- */
    function tempel(s, f, x, y, { arah = 1, putar = 0, alfa = 1, napas = false, putih = false } = {}) { const q = ST[s], im = q.img; if (!im?.naturalWidth || alfa <= 0) return; const ax = q.axf?.[f] ?? q.ax, ay = q.ayf?.[f] ?? q.ay;
      g.save(); g.translate(Math.round(X(x)), Math.round(Y(y))); if (arah < 0) g.scale(-1, 1); if (putar) g.rotate(arah < 0 ? -putar : putar); g.globalAlpha *= alfa; if (putih) g.filter = 'brightness(3)';
      if (napas) { const b = Math.round(q.h * .62); g.drawImage(im, f * q.w, b, q.w, q.h - b, -ax, b - ay, q.w, q.h - b); g.drawImage(im, f * q.w, 0, q.w, b, -ax, 1 - ay, q.w, b); } else g.drawImage(im, f * q.w, 0, q.w, q.h, -ax, -ay, q.w, q.h); g.restore(); }
    const napas = o => o.napas && !tenang && Math.floor(jam() / 420) % 2 === 1;
    function belakang(pij) { if (E.gelap) { g.fillStyle = 'rgba(14,10,52,.5)'; g.fillRect(-9, -9, 600, 460); } if (!E.s || E.hilang) return; if (E.pijak) { g.globalAlpha = E.alfa; pij('pijakan-M', E.x, E.y); g.globalAlpha = 1; }
      const [bx, by] = [E.x + (E.getar && !tenang ? Math.sin(jam() / 14) * .03 : 0), E.y + (E.udara && !tenang ? Math.sin(jam() / 260) * .05 : 0)]; tempel(E.s, frame(E), bx, by, { arah: E.arah * HADAP[id], alfa: E.alfa, napas: napas(E), putih: E.putih > jam() }); }
    function gambarHero(y) { if (H.s) tempel(H.s, frame(H), G.hero.x, y, { arah: H.arah, putih: H.putih > jam() }); }
    function depan(a) { if (a.crystal) tempel('kristal', 0, a.crystal[0], a.crystal[1] + .06); const t = jam(); efek = efek.filter(e => e.tetap || t - e.t0 < e.d * e.f.length);
      for (const e of efek) { const u = (t - e.t0) / e.d; if (e.s === 'raung') { g.strokeStyle = '#ffd9a0'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const r = (u * 1.3 - i * .2) * 330; if (r > 0) { g.globalAlpha = Math.max(0, 1 - r / 330); g.beginPath(); g.arc(X(e.x), Y(e.y), r, 0, 7); g.stroke(); } } g.globalAlpha = 1; }
        else if (e.s === 'larut') { for (let i = 0; i < 26; i++) { const k = (i * 37 % 26) / 26, v = Math.max(0, u * 1.4 - k * .4); if (v > 0 && v < 1) { g.fillStyle = ['#fff3c4', '#ffd34d', '#ff8a2a'][i % 3]; g.globalAlpha = 1 - v; g.fillRect(Math.round((X(e.x) + (i * 53 % 130) - 65) / 4) * 4, Math.round((Y(e.y) - (i * 29 % 60) - v * 120) / 4) * 4, 6, 6); } } g.globalAlpha = 1; }
        else tempel(e.s, e.f[e.tetap ? Math.floor(Math.max(0, u)) % e.f.length : Math.min(e.f.length - 1, Math.floor(u))], e.x, e.y, e); } }
    /* Letak bar nyawa lawan: [x, tinggi di atas titik acuan dalam piksel]. */
    const kepala = () => [E.x, E.y, E.udara && id === 'wyvern' ? 100 : id === 'shaman' ? 118 : 138];
    function mulai(baru) { id = SERANGAN[baru] ? baru : ''; efek = []; guncang = 0; for (const o of [E, H]) for (const k in o) delete o[k]; H.arah = 1; if (id) muat = Promise.all(Object.values(ST).map(s => s.muat ??= new Promise(ya => { s.img = new Image(); s.img.onload = s.img.onerror = ya; s.img.src = s.src + '.png'; }))); }
    return { aktif: () => !!id, mulai, siap, serang, hantam, ancam, balas, tumbang, belakang, hero: gambarHero, depan, kepala, hilang: () => !!E.hilang, goyang: () => guncang > jam() ? Math.round(Math.sin(jam() / 11) * 3) : 0, uji: { E, H, ST } };
  }
  const SERANGAN = { shaman: 'Bola arwahnya mengenaimu.', raja: 'Cakarnya mengenaimu.', wyvern: 'Serangannya mengenaimu.' };   // kalimat saat jawaban keliru
  return { buat, SERANGAN };
})();
