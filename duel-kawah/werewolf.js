/* Pertarungan Gema Werewolf (4-2) di satu platform besar. Alurnya mengikuti Werewolf King Level 2 (duel-werewolf/pertarungan.js):
     fase crossbow: Hunter's Mark → pilih persamaan Crimson Volley → tangkis 3 bola → lawan melompat, shockwave mendorong pendekar
     fase cakar   : Savage Lunge → Rending Claw → Gem Crusher → Rising Slash → Crescent Claw → Savage Lunge …
   ATURAN GERAK (sama dengan Level 2): pendekar hanya berpindah karena terdorong, menghindar, atau menyerang; ia tidak pernah berjalan. Shockwave mendorong tanpa damage.
   Lawan berpindah dengan melompat. Soal selalu mengikuti tempat pendekar berdiri.
   Soal (soal.js): bola, terkam, sabit. Angka: COMBAT.werewolf di angka-combat.js. Yang mengatur soal, panel, dan nyawa adalah index.html.
   buat(alat gambar dari gema.js) → { hubungkan(aksi), mulai, siap, sebelum, serang, cakar, gantiFase, poseRaung, belakang, depan }
   aksi = { hitung(nama, operasi, detik, tiap) → benar, luka(n) → tumbang, tumbang() melempar, pukul(n), kata(teks), fokus(x0, x1) } */
'use strict';
const Werewolf = (() => {
  const { TEBAS } = SoalKawah, TEPI = 5, W = COMBAT.werewolf, lerp = (a, b, u) => a + (b - a) * u, jepit = (v, a, b) => Math.max(a, Math.min(b, v)), keluar = u => 1 - (1 - u) ** 2, arahKe = (a, b) => b > a ? 1 : -1;
  const kotak = q => { const [A, B, C] = q.map(([n, d]) => n / d); return x => A * x * x + B * x + C; };
  function buat({ g, G, E, H, X, Y, gerak, tunggu, pose, frame, fx, goyang, debu, jam, tenang, tempel, siagaHero, benda, buang, ikut }) {
    let aksi = null, fase = 'crossbow', terisi = true, kristal = null, gelombang = [], jejakT = 0;
    const kini = () => G.hero.x, taruh = (x, y = 0) => { G.hero = { x, y }; }, dalam = x => jepit(x, -TEPI, TEPI), diam = () => {};
    /* Bilangan bulat terdekat ke arah itu, paling sedikit min kotak jauhnya, tetap di platform. */
    const pijakan = (arah, min = .6, dari = kini()) => { const t = dalam(arah > 0 ? Math.ceil(dari + min - 1e-6) : Math.floor(dari - min + 1e-6)); return (t - dari) * arah > 0 ? t : dari; };
    const siaga = () => fase === 'crossbow' ? pose(E, 'xbow', terisi ? [0, 1] : [9, 10], 420, true) : pose(E, 'rsiaga', 0, 420, false, true);
    const kilau = (x, y, skala = 1) => fx('kilat', [4, 5, 4], 90, x, y, { skala }), percik = (x, y, skala = 1) => fx('kilat', [8, 9, 10, 11], 70, x, y, { skala }), terluka = () => { E.putih = jam() + 90; };
    const jejak = (o, warna) => { if (tenang || jam() - jejakT < 45) return; jejakT = jam(); fx(o.s, [frame(o)], 190, o === E ? E.x : G.hero.x, o === E ? E.y : G.hero.y, { arah: o.arah, alfa: .35, belakang: true, pudar: true }); };

    /* ---------- Pendekar ---------- */
    async function hempas(x) {   // terdorong tanpa damage; bila x tempatnya berdiri, ia hanya menahan
      const a = kini(), d = Math.abs(x - a), pendek = d < 1.5; if (d < .05) { pose(H, 'terhempas', [3, 5], 170); debu(a, 0); await tunggu(340); return siagaHero(); }
      H.arah = -arahKe(a, x); pose(H, 'terhempas', pendek ? 0 : [0, 1], 90); let seret = false;
      await gerak(420 + d * 95, v => { const u = keluar(v); taruh(lerp(a, x, u), u < .6 ? (.45 + d * .12) * Math.sin(Math.PI * u / .6) : 0); if (u >= .6 && !seret) { seret = true; pose(H, 'terhempas', pendek ? 3 : [2, 3], 70); debu(kini(), 0); } });
      taruh(x); if (!pendek) { pose(H, 'terhempas', 4); await tunggu(150); } pose(H, 'terhempas', 5); await tunggu(130); siagaHero(); }
    async function kena(n, ke = kini()) {   // terkena serangan: damage, lalu terpental ke tempat ke
      const habis = aksi.luka(n), x = kini(), y = G.hero.y; pose(H, 'pkena', [0, 1, 2, 3, 4, 5, 6], 75); H.putih = jam() + 120; goyang(240); fx('cakaran', [2, 3], 90, x, y + .6);
      await gerak(y > .1 ? 620 : 420, v => { const u = keluar(v); taruh(lerp(x, ke, u), y > .1 ? y * (1 - u * u) + .5 * Math.sin(Math.PI * u) : 0); }); taruh(ke); if (y > .1) debu(ke, 0);
      if (habis) { await tunggu(500); aksi.tumbang(); } await tunggu(180); siagaHero(); }
    async function dash(x, jenis = 'dashMaju') { const a = kini(), d = Math.abs(x - a); if (d < .05) return; H.arah = arahKe(a, x); if (jenis === 'dashMaju') { pose(H, jenis, 0); await tunggu(70); } pose(H, jenis, jenis === 'dashMaju' ? 1 : 0); debu(a, 0); await gerak(110 + d * 45, u => { taruh(lerp(a, x, keluar(u))); jejak(H); }); }
    async function dashMundur(x) { const a = kini(), d = Math.abs(x - a); pose(H, 'dashMundur', 1); await tunggu(50); pose(H, 'dashMundur', 2); debu(a, 0); await gerak(230 + d * 55, v => { const u = keluar(v); taruh(lerp(a, x, u), .3 * Math.sin(Math.PI * u)); jejak(H); }); taruh(x); pose(H, 'dashMundur', 3); debu(x, 0); await tunggu(170); siagaHero(); }
    async function lolos(x, tinggi = .9, ms = 520) { const a = kini(); pose(H, 'lolos', [1, 2, 3, 4, 5, 6], ms / 6); await gerak(ms, u => { taruh(lerp(a, x, u), u < .87 ? tinggi * Math.sin(Math.PI * Math.min(1, u * 1.15)) : 0); }); taruh(x); pose(H, 'lolos', [6, 7], 90); await tunggu(150); siagaHero(); }

    /* ---------- Lawan ---------- */
    function shockwave(x, kuat = 1) { goyang(300); debu(x, 0); fx('gkejut', [0, 1], 60, x, 0, { skala: kuat }); if (!tenang) gelombang.push({ x, kuat, t0: jam() + 100 }); }
    async function kejut(x, ke, kuat) { shockwave(x, kuat); await tunggu(Math.min(260, Math.abs(kini() - x) * 45)); await hempas(ke); }
    /* Melompat ke x, melewati pendekar bila perlu, dan mendarat menghadap ke arahnya. tolak, darat = akibat pada pendekar saat menolak tanah atau mendarat; nanti = tempat pendekar sesudahnya. */
    async function lompat(ke, nanti = kini(), { tolak, darat } = {}) {
      const a = E.x, d = Math.abs(ke - a), xb = fase === 'crossbow'; if (d < .05) { if (tolak) await tolak(); if (darat) await darat(); E.arah = arahKe(ke, nanti); return siaga(); }
      const lewat = (a - kini()) * (ke - kini()) < 0, s = arahKe(a, ke), mundur = !lewat && s !== E.arah; if (!mundur) E.arah = s;
      xb ? pose(E, 'xbow', terisi ? 11 : 14) : pose(E, mundur ? 'mundur' : 'terjang', 0); await tunggu(lewat ? 420 : 220); xb ? pose(E, 'xbow', 12) : pose(E, mundur ? 'mundur' : 'terjang', 2);
      debu(a, 0); if (lewat) pose(H, 'lolos', 1); const akibat = tolak ? [tolak()] : [];
      await gerak(lewat ? 420 + d * 42 : 260 + d * 60, u => { E.x = lerp(a, ke, u); E.y = (lewat ? 2.7 : Math.min(.9, .35 + d * .12)) * Math.sin(Math.PI * u); jejak(E); if (lewat && u > .55 && !tolak) H.arah = s; });
      E.y = 0; goyang(140); debu(ke, 0); if (lewat && !tolak) siagaHero(); if (darat) akibat.push(darat());
      if (xb) { pose(E, 'xbow', 11); await tunggu(170); } else if (mundur) { pose(E, 'mundur', 3); await tunggu(170); } else { pose(E, 'darat', [0, 1], 110); await tunggu(220); }
      E.arah = arahKe(ke, nanti); siaga(); await Promise.all(akibat); H.arah = arahKe(kini(), E.x); }
    /* Crystal: melayang di atas kepala, turun ke kaki lawan saat Crimson Volley. */
    const diAtas = () => [E.x, 3.35 + E.y * .45], ancang = (dx, y) => fx('ancang', [8], 320, E.x + E.arah * dx, y);

    /* ---------- Persiapan: lawan ke tempatnya, pendekar terdorong ke pijakan soal ---------- */
    async function siap(o) {
      const a = o.gambar, [x] = a.lawan, [p] = a.pijak; G.lukis = a.tampak ? 0 : 1;
      if (!E.s) { fase = o.jenis === 'bola' ? 'crossbow' : 'cakar'; Object.assign(E, { x, y: 0, alfa: 1, pijak: false, arah: arahKe(x, p) }); kristal = fase === 'crossbow' ? { x, y: 3.35, ikut: diAtas } : null; taruh(p); H.arah = arahKe(p, x); siaga(); siagaHero(); }
      else { siagaHero(); if (!terisi && fase === 'crossbow') { terisi = true; siaga(); kilau(E.x + E.arah * 1.6, 1.8); await tunggu(300); }
        const dorong = Math.abs(p - kini()) > .05, akibat = async () => { if (dorong) await kejut(E.x, p); };
        await lompat(x, p, o.jenis === 'bola' ? { darat: akibat } : { tolak: akibat }); }
      H.arah = arahKe(p, x); if (o.jenis === 'terkam') { pose(E, 'terjang', 0, 420, false, true); ancang(-1.1, 2); await gerak(700, u => { G.lukis = u; }); } else if (o.jenis === 'sabit') { pose(E, 'cakar', 0, 420, false, true); ancang(.75, 2.7); } }
    /* Hunter's Mark: panah ke penanda di kaki pendekar, dihindari sebelum soal Crimson Volley muncul. */
    async function sebelum(o) {
      if (o.jenis !== 'bola') return; const C = W.huntersMark, [p] = o.gambar.pijak, s = o.gambar.sisi, x0 = E.x - s * 2.35; pose(E, 'xbow', [2, 3], 260); let cincin = 0; const tanda = { x: p, r: () => lerp(30, 9, cincin) }; gelombang.push(tanda);
      const benar = await aksi.hitung(`${C.nama}: hindari panah`, C.operasi, C.waktu, u => { cincin = u; }); gelombang = gelombang.filter(q => q !== tanda); terisi = false; pose(E, 'xbow', [4, 5, 6, 7, 8], 55); fx('kilat', [5, 6, 7], 60, x0, 1.72, { arah: -s });
      const b = benda('kilat', x0, 1.72, -s); b.putar = Math.atan2(1.72, Math.abs(p - x0)); const hindar = benar ? lolos(p - s * 1.5) : null; await gerak(230, u => { b.x = lerp(x0, p, u); b.y = 1.72 * (1 - u); }); buang(b); debu(p, 0); goyang(90); siaga();
      if (benar) { await hindar; await tunggu(150); } else await kena(C.damage, dalam(p - s));
      await dash(p); taruh(p); H.arah = s; pose(H, 'dashMaju', 2); kristal.ikut = () => [E.x, .15]; await tunggu(500); siagaHero(); }

    /* ---------- Serangan yang ditanyakan. k = persamaan pilihan siswa (kotak), w = akar keduanya. ---------- */
    const SERANG = {
      /* Tepat: cahaya menyusuri lintasan lalu tiga bola ditangkis kembali ke lawan. Keliru: satu bola, dan tangkisannya mengikuti persamaan yang salah. */
      async bola(o, tepat, k, w) {
        const C = W.crimsonVolley, a = o.gambar, f = kotak(a.t), [p] = a.pijak, r = E.x, s = a.sisi; let xk = p; while (Math.abs(f(xk)) < .5 && Math.abs(xk - p) < 2) xk += s * .01; G.u = 1;
        if (tepat) { let n = 0; await gerak(260 + 50 * Math.abs(r - p), u => { if (u * 9 >= n) { n++; const x = lerp(xk, r, u); kilau(x, f(x), .8); } }); pose(E, 'xbow', 13); terluka(); goyang(150); const tamat = aksi.pukul(C.persamaan); await tunggu(450); siaga(); if (tamat) { kristal.ikut = diAtas; return; } }
        for (let i = 0, N = tepat ? C.jumlahBola : C.bolaSaatSalah; i < N; i++) {
          await tunggu(300); fx('kilat', [5, 6], 80, r, .1); await tunggu(120); const b = benda('bolaApi', r, 0, -s); let q = 0; const jalan = u => ikut(b, f, r, xk, u); jalan(0); pose(H, 'tangkis', 0);
          const benar = await aksi.hitung(`${C.nama} ${i + 1}/${N}: tangkis`, C.operasi, C.waktu, u => { q = .86 * (1 - (1 - u) ** 2.6); jalan(q); }), q0 = q; await gerak(120 + 360 * (1 - q0), u => jalan(lerp(q0, 1, u))); buang(b);
          if (!benar) { percik(p, .7); await kena(C.damage); await tunggu(500); continue; }
          pose(H, 'tangkis', [1, 2, 3], 110); percik(xk, f(xk)); goyang(110); const c = benda('bolaApi', xk, f(xk), s);
          if (tepat) { await gerak(300 + 70 * Math.abs(r - p), u => ikut(c, f, xk, r, u)); buang(c); fx('bolaApi', [5, 6, 7], 90, r, .4); pose(E, 'xbow', 13); terluka(); goyang(150); const x = E.x, tamat = aksi.pukul(C.damageBalik); await gerak(200, u => { E.x = x + s * .2 * Math.sin(Math.PI * u); }); E.x = x; await tunggu(200); siaga(); if (tamat) break; }
          else { await gerak(420 + 80 * Math.abs(w - p), u => ikut(c, k, p + arahKe(p, w) * .1, w, u)); buang(c); fx('bolaApi', [5, 6, 7], 90, w, 0); debu(w, 0); } }
        siagaHero(); kristal.ikut = diAtas; },
      /* Tepat: ditangkis di udara (Sky Parry), lawan terpental lebih jauh ke belakang pendekar. Keliru: tercakar dan terdorong. */
      async terkam(o, tepat) {
        const f = kotak(o.gambar.t), [u0, v0] = o.gambar.rt, [h] = o.gambar.pijak, d = -o.gambar.sisi, D = Math.abs(v0 - u0), ms = 520 + D * 75, uc = (Math.abs(h - u0) - 1) / D, bang = u => { E.x = lerp(u0, v0, u); E.y = Math.max(0, f(E.x)); jejak(E); };
        G.u = 1; H.arah = -d; pose(H, 'tangkis', 0); E.getar = true; await tunggu(260); E.getar = false; pose(E, 'terjang', [1, 2], 90); debu(u0, 0);
        await gerak(ms * uc, u => { bang(u * uc); if (u > .6 && E.f.length > 1) pose(E, 'terjang', 3); if (tepat && u > .62) { if (!G.hero.y) pose(H, 'tangkis', [1, 2], 120); taruh(h, 1.15 * Math.sin(Math.PI / 2 * (u - .62) / .38)); } });
        if (tepat) { const x0 = E.x, y0 = E.y, x1 = v0 + d * .9, hy = G.hero.y; percik(h - d * .5, hy + 1.2, 1.5); pose(E, 'rkena', 0); terluka(); goyang(250); const tamat = aksi.pukul(W.skyParry.damage); await tunggu(110); pose(E, 'rkena', 1); let balik = false;
          await gerak(720, u => { E.x = lerp(x0, x1, u); E.y = Math.max(0, lerp(y0, 0, u * u) + .7 * Math.sin(Math.PI * u)); taruh(h, Math.max(0, hy * (1 - (u * 2) ** 2))); if (!balik && u > .5) { balik = true; H.arah = d; pose(H, 'tangkis', 3); } });
          E.y = 0; taruh(h); E.arah = -d; pose(E, 'rkena', 2); debu(x1, 0); goyang(260); siagaHero(); await tunggu(500); if (!tamat) siaga(); return; }
        fx('cakaran', [0, 1, 2, 3], 60, h, 1); const luka = kena(COMBAT.bagian.raja.salah).then(() => null, e => e); await gerak(ms * (1 - uc), u => bang(lerp(uc, 1, u))); E.y = 0; shockwave(v0); pose(E, 'darat', [0, 1, 2, 3], 130); await tunggu(540); E.arah = -d; siaga(); const e = await luka; if (e) throw e; H.arah = d; },
      /* Pendekar menempuh persamaannya sendiri. Di bawah titik emas: kena gelombang. Di atasnya: jatuh dari ketinggian. Akar terlalu dekat: tebasannya tidak sampai. */
      async sabit(o, tepat, k, w) {
        const a = o.gambar, [p] = a.pijak, s = a.sisi, [tx, ty] = a.wajib[2], y = k(tx), nilai = tepat ? 'tepat' : Math.abs(y - ty) < 1e-6 ? 'pendek' : y < ty ? 'rendah' : 'tinggi', D = Math.abs(w - p), ms = 760 + 85 * D, ut = Math.abs(tx - p) / D, x0 = E.x - s * 1.3;
        const b = benda('cakaran', x0, .72, -s); b.f = [4, 5, 6, 7]; const z1 = (ty - .9) / 1.6, lama = Math.max(620, ms * ut), v = Math.abs(tx - x0) / lama, jauh = Math.abs(tx - x0) + Math.abs(tx - p) + 2.5;
        pose(E, 'cakar', [1, 2, 3], 80); fx('cakaran', [0, 1, 2, 3], 60, x0, 1.2, { arah: -s }); goyang(140); pose(H, 'lompatTebas', 1); H.arah = s;
        const laju = gerak(jauh / v, u => { b.x = x0 - s * jauh * u; b.skala = lerp(.9, z1, Math.min(1, Math.abs(b.x - x0) / Math.abs(tx - x0))); b.y = .8 * b.skala; b.alfa = Math.min(1, (1 - u) * 4); }).then(() => buang(b), diam);
        await tunggu(Math.max(0, lama - ms * ut)); debu(p, 0); let langkah = 0; const sampai = nilai === 'rendah' ? ut : 1;
        await gerak(ms * sampai, q => { const u = q * sampai, x = lerp(p, w, u), n = tepat && Math.abs(x - w) < .6 ? 5 : u < .12 ? 2 : u < .4 ? 3 : 4; G.u = tepat ? u : 1; taruh(x, Math.max(0, k(x))); if (n > langkah) { langkah = n; pose(H, 'lompatTebas', n); } });
        if (nilai === 'rendah') { fx('cakaran', [0, 1, 2, 3], 70, kini(), G.hero.y + .8, { arah: -s, skala: 1.4 }); await kena(COMBAT.bagian.raja.salah, p); }
        else { taruh(w); debu(w, 0);
          if (tepat) { pose(H, 'lompatTebas', 6); percik(E.x - s * .7, 1.1, 1.5); pose(E, 'rkena', [0, 1], 110); terluka(); goyang(250); const tamat = aksi.pukul(W.fallingSlash.damage), x = E.x; await gerak(420, u => { E.x = x + s * .8 * keluar(u); }); pose(E, 'rkena', 2); await tunggu(320); if (tamat) return laju; }
          else if (nilai === 'tinggi') { pose(H, 'lolos', 6); goyang(200); await kena(W.jatuh.damage); }
          else { pose(H, 'lompatTebas', [6, 7], 260); await tunggu(520); } }
        await laju; siagaHero(); siaga(); },
    };
    /* pilihan = persamaan siswa dalam satuan soal. */
    function serang(o, tepat, pilihan) { const [a, b, c] = pilihan, x0 = o.gambar.wajib[0][0]; return SERANG[o.jenis](o, tepat, x => (a * (x * o.sx) ** 2 + b * x * o.sx + c) / o.sy, -b / a / o.sx - x0); }

    /* ---------- Sesudah Savage Lunge: Rending Claw dan Gem Crusher dihindari, lalu Rising Slash saat cakarnya tersangkut di lantai ---------- */
    async function cakar() {
      const d = arahKe(kini(), E.x), dekat = async () => { const h = kini(); await Promise.all([aksi.fokus(h - d * 2.2, h + d * 3.4), lompat(h + d * 2.5)]); }; H.arah = d; await dekat();
      for (const [n, C, s] of [[1, W.rendingClaw, 'cakar'], [2, W.gemCrusher, 'hantam']]) {
        if (n === 2) await dekat(); pose(E, s, 0); ancang(n === 1 ? .75 : -1.4, 2.7); const benar = await aksi.hitung(`${C.nama}: hindari`, C.operasi, C.waktu, u => { E.getar = u > .6; }); E.getar = false; pose(E, s, n === 1 ? [1, 2, 3] : [1, 2], 100);
        const x = E.x, maju = gerak(200, u => { E.x = x - d * .45 * u; }), hasil = (async () => { await tunggu(benar ? 40 : 130); if (!benar) return kena(C.damage, pijakan(-d)); return n === 1 ? dashMundur(pijakan(-d, 1.6)) : lolos(pijakan(-d, 1.6), 1.3, 560); })().then(() => null, e => e); await maju;
        if (n === 1) fx('cakaran', [0, 1, 2, 3], 60, x - d * 2.1, 1, { arah: -d }); else { const y = x - d * 2.3; shockwave(y, 1.3); percik(y, .4, 1.3); gelombang.push({ retak: y, t0: jam() }); } const e = await hasil; if (e) throw e; await tunggu(benar ? 250 : 500); }
      const C = W.risingSlash; aksi.kata('Cakarnya tersangkut di lantai. Serang!'); siagaHero(); await tunggu(300);
      for (const [i, n] of C.damage.entries()) { const benar = await aksi.hitung(`${C.nama} ${i + 1}/${C.damage.length}`, C.operasi, C.waktu); await dash(E.x - d * (i ? 1.9 : 2.4), 'dashTebas'); H.arah = d; i ? pose(H, 'tebas2', [2, 3, 4, 5, 6, 7], 62) : pose(H, 'dashTebas', [1, 2], 150); const x = kini(); await gerak(130, u => taruh(x + d * .35 * u));
        if (benar) { percik(E.x - d * .8, 1.3, 1.2); pose(E, 'rkena', [0, 1], 90); terluka(); goyang(150); const tamat = aksi.pukul(n), rx = E.x; await gerak(240, u => { E.x = rx + d * .3 * keluar(u); taruh(x + d * (.35 + .3 * keluar(u))); }); await tunggu(200); pose(E, 'rkena', 2); if (tamat) return; }
        else { kilau(E.x - d, 1.1, 1.2); siaga(); goyang(90); await hempas(dalam(kini() - d * 1.2)); await tunggu(500); }
        siagaHero(); await tunggu(260); }
      siaga(); await tunggu(150); }

    /* ---------- Pergantian fase: crossbow dibuang ke lava, crystal menancap di tangan ---------- */
    async function gantiFase() {
      const s = -E.arah, x0 = E.x + s * 1.7; kristal.ikut = diAtas; pose(E, 'xbow', 13); goyang(300); await tunggu(450); pose(E, 'xbow', 15); await tunggu(200); E.arah = s; await tunggu(250); pose(E, 'xbow', 17); goyang(120);
      const b = benda('xkosong', x0, 2.2, 1); b.f = [0]; await gerak(820, u => { b.x = lerp(x0, s * 10, u); b.y = lerp(2.2, -1.6, u) + 2.1 * Math.sin(Math.PI * u); b.putar = u * Math.PI * 5 * s; }); buang(b); fx('percik', [0], 600, s * 10, 0);
      E.arah = arahKe(E.x, kini()); pose(E, 'xbow', 18); const tangan = (dx, dy) => () => [E.x + E.arah * dx / 52, dy / 52]; kristal.ikut = tangan(-57, 112); await tunggu(650); kristal.ikut = tangan(-56, 61); await tunggu(160); const [x, y] = kristal.ikut(); kristal = null; fase = 'cakar'; siaga(); E.putih = jam() + 90; percik(x, y, 1.4); goyang(420); await tunggu(400); }
    const poseRaung = () => { fase === 'crossbow' ? pose(E, 'xbow', 13) : pose(E, 'cakar', 0); E.getar = true; };

    /* ---------- Gambar: gelombang kejut, penanda, dan retakan di belakang tokoh; crystal di depannya ---------- */
    function belakang() { const t = jam(); gelombang = gelombang.filter(q => q.r || t - q.t0 < (q.retak != null ? 1500 : 700));
      for (const q of gelombang) if (q.r) { const r = q.r(); for (const [w, c] of [[5, 'rgba(20,8,20,.8)'], [2.5, Math.floor(t / 160) % 4 ? '#ffe14a' : '#fff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(X(q.x), Y(0), r, r * .4, 0, 0, 7); g.stroke(); } }
        else if (q.retak != null) { const u = (t - q.t0) / 1500; g.save(); g.globalAlpha = 1 - Math.max(0, u - .6) / .4; g.strokeStyle = u < .25 ? '#ffd34d' : '#1a0c18'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { const s = k % 2 ? -1 : 1, r = Math.min(1, u * 9) * (24 + k * 9), x = X(q.retak), y = Y(0); g.beginPath(); g.moveTo(x + s * k * 3, y + 1); g.lineTo(x + s * (k * 3 + r / 2), y + 6); g.lineTo(x + s * (k * 3 + r), y + 3 + k % 3 * 3); g.stroke(); } g.restore(); }
        else { const u = (t - q.t0) / 700; if (u < 0) continue; const v = 1 - (1 - u) ** 1.7, f = u > .86 ? 9 : u > .72 ? 8 : 4 + Math.floor(t / 70) % 4; for (const s of [-1, 1]) tempel('gkejut', f, q.x + s * (.7 + 5 * v), 0, { arah: s, skala: q.kuat * (1 - .35 * u), alfa: Math.min(1, (1 - u) * 5) }); } }
    function depan() { if (!kristal || !E.s) return; const [x, y] = kristal.ikut(), k = tenang ? 1 : .16; kristal.x = lerp(kristal.x, x, k); kristal.y = lerp(kristal.y, y, k); tempel('permata', 0, kristal.x, kristal.y + (tenang ? 0 : Math.sin(jam() / 260) * .04), { skala: 1.2 }); }
    return { hubungkan: a => { aksi = a; }, mulai() { fase = 'crossbow'; terisi = true; kristal = null; gelombang = []; }, siap, sebelum, serang, cakar, gantiFase, poseRaung, belakang, depan };
  }
  return { buat, TEPI };
})();
