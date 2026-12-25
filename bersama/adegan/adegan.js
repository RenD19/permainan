/* ADEGAN CERITA: gambar bergerak di balik kotak percakapan saat tokoh menceritakan sesuatu. Tidak menambah atau mengubah teks.

   ADEGAN['shaman.sebelum'] = { 2: 'hadiahUngu' }     giliran ke-3 percakapan itu menampilkan adegan hadiahUngu.
   Giliran berurutan dengan adegan yang sama meneruskan gambarnya. Giliran tanpa adegan kembali ke arena.
   Aturan: kalimat petunjuk Nenek sebelum bertarung TIDAK memakai adegan, supaya siswa membaca petunjuk sambil melihat arena.

   const a = AdeganCerita.buat(lapis, 'shaman.sebelum', { tenang, alas: () => y });   // y = batas bawah gambar, px CSS (tepi atas kotak teks)
   a.tampil(2); … a.tutup();                          // dipanggil percakapan.js

   Kanvasnya beresolusi rendah (1 piksel gambar = 1 piksel sprite) lalu dibesarkan CSS, jadi ringan di ponsel.
   x = 0 di tengah layar, y = 0 di tanah, ke atas negatif. t = detik sejak adegan mulai. */
/* ADEGAN PENGHUBUNG: perjalanan tanpa kata di antara dua pertarungan atau dua level, sekali saja seperti percakapan.
   await AdeganCerita.penghubung('masukRuin');        // true = baru saja tampil; false = sudah pernah, ?uji=1, ?percakapan=0, atau dinonaktifkan di Pengaturan (tidak dicatat, jadi tampil bila diaktifkan lagi)
   lama = detik sampai selesai sendiri; ketuk, Enter, Spasi, atau "Lewati" menyelesaikannya lebih cepat.
   tempat = nama tempat di game [Indonesia, English], boleh kosong. "Ulangi cerita" sebuah level menampilkannya lagi. */
'use strict';
const PENGHUBUNG = {
  masukHutan:  { level: 1, lama: 5.6, tempat: ['Hutan Perbatasan', 'Border Forest'] },        // sesudah Goblin Archer, sebelum Goblin Petarung
  keRuin:      { level: 1, lama: 6,   tempat: ['Reruntuhan di Tebing', 'Cliffside Ruins'] },  // akhir Level 1
  masukRuin:   { level: 2, lama: 5.8, tempat: ['Reruntuhan di Tebing', 'Cliffside Ruins'] },  // sebelum Dire Wolf
  gerbangRaja: { level: 2, lama: 5.6 },                                                       // sesudah Moon Guard, sebelum Werewolf King
  lihatVertex: { level: 2, lama: 6.2, tempat: ['Vertex Mount', 'Vertex Mount'] },             // akhir Level 2
  kakiGunung:  { level: 3, lama: 5.6, tempat: ['Vertex Mount', 'Vertex Mount'] },             // sebelum Mountain Hawk
  mendaki:     { level: 3, lama: 5.4 },                                                       // sebelum Griffin
  kePuncak:    { level: 3, lama: 5.6 },                                                       // sebelum Mountain Wyvern
  lihatKawah:  { level: 3, lama: 6.4, tempat: ['Kawah Mahkota', 'Crown Crater'] },            // akhir Level 3
  masukKawah:  { level: 4, lama: 5.6 },                                                       // sebelum Ren
  pulang:      { level: 4, lama: 8.6,   tempat: ['Halaman Nenek Parabela', "Grandma Parabela's Yard"] },   // akhir cerita, sesudah Quadratic Codex utuh
};
const ADEGAN = {
  'archer.sebelum': { 0: 'cahaya' }, 'archer.sesudah': { 2: 'batuUngu' },
  'petarung.sesudah': { 2: 'lupa' },
  'shaman.sebelum': { 2: 'hadiahUngu' }, 'shaman.sesudah': { 2: 'benciJatuh', 3: 'benciJatuh' },
  'direwolf.sesudah': { 2: 'jejakKastil' }, 'moonguard.sebelum': { 2: 'tamu' }, 'raja.sesudah': { 2: 'hadiahRaja', 3: 'muridku' },
  'hawk.sesudah': { 2: 'puncak' }, 'griffin.sebelum': { 0: 'kabarPalsu' }, 'wyvern.sebelum': { 2: 'gendong' }, 'wyvern.sesudah': { 1: 'tancap', 2: 'minus' },
  'gemaShaman.sebelum': { 0: 'terbangKawah', 2: 'shamanAman' }, 'gemaRaja.sebelum': { 0: 'hadiahRaja' }, 'gemaWyvern.sebelum': { 0: 'sumpah' },
  'ren.sebelum': { 1: 'nenekMenunggu', 2: 'langitTanpaJatuh' },
};

const AdeganCerita = (() => {
  const SUMBER = document.currentScript.src.replace(/[^/]*$/, ''), PUDAR = 260, FPS = 30;
  let atlas = null; const muat = () => { if (!atlas) { atlas = new Image(); atlas.src = SUMBER + 'atlas.webp'; } return atlas; };
  const jepit = v => Math.max(0, Math.min(1, v));
  const antara = (t, a, b) => { const u = jepit((t - a) / (b - a)); return u * u * (3 - 2 * u); };   // 0 → 1, halus
  const campur = (a, b, u) => a + (b - a) * u;
  const parabola = (x0, y0, x1, y1, tinggi, u) => [campur(x0, x1, u), campur(y0, y1, u) - 4 * tinggi * u * (1 - u)];
  const acak = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const siluetan = new Map();
  function siluet(nama, warna) {
    const kunci = nama + warna; if (siluetan.has(kunci)) return siluetan.get(kunci);
    const [x, y, w, h] = ATLAS_ADEGAN[nama], c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.drawImage(atlas, x, y, w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = warna; g.fillRect(0, 0, w, h); siluetan.set(kunci, c); return c;
  }

  /* Pelukis satu bingkai. W, H = ukuran kanvas; Y = tanah. */
  function pelukis(g, W, H, Y, t) {
    const cx = Math.round(W / 2);
    const s = {
      g, W, H, Y, t, kiri: -cx, kanan: W - cx,
      /* jangkar tengah bawah. c = cerminkan, a = alfa, sil = warna siluet, putar = radian (jangkar tengah), potong = piksel kaki yang tertutup punggung tunggangan */
      taruh(nama, x, y = 0, { c = false, a = 1, sil, putar = 0, potong = 0 } = {}) {
        if (a <= 0) return; const [sx, sy, w, h] = ATLAS_ADEGAN[nama], im = sil ? siluet(nama, sil) : atlas;
        g.save(); g.globalAlpha *= Math.min(1, a); g.translate(cx + Math.round(x), Y + Math.round(y) - (putar ? h >> 1 : 0)); if (c) g.scale(-1, 1); if (putar) g.rotate(putar);
        g.drawImage(im, sil ? 0 : sx, sil ? 0 : sy, w, h - potong, -(w >> 1), putar ? -(h >> 1) : -h, w, h - potong); g.restore();
      },
      batang(x, y) { for (let v = y; v > -Y; v -= 90) s.taruh('batang', x, v); },   // batang pohon sampai keluar layar
      tebing(nama, x, y) { s.taruh(nama, x, y + 222); s.taruh(nama, x, y); },         // tebing diteruskan ke bawah untuk layar tegak
      ubin(nama, atas, geser = 0) {   // satu baris ubin selebar layar; atas = letak tepi atas terhadap tanah
        const [sx, sy, w, h] = ATLAS_ADEGAN[nama]; let x = ((Math.round(geser) + cx - (w >> 1)) % w + w) % w - w; for (; x < W; x += w) g.drawImage(atlas, sx, sy, w, h, x, Y + atas, w, h);
      },
      baris(nama, dari, ke, y0, y1) { if (y1 <= y0) return; const [sx, sy, w, h] = ATLAS_ADEGAN[nama]; g.drawImage(atlas, sx + 4, sy + (dari < 0 ? h + dari : dari), 1, ke, 0, y0, W, y1 - y0); },   // meneruskan warna tepi ubin
      kotak(x, y, w, h, warna, a = 1) { g.save(); g.globalAlpha *= jepit(a); g.fillStyle = warna; g.fillRect(cx + Math.round(x), Y + Math.round(y), Math.round(w), Math.round(h)); g.restore(); },
      titik(x, y, r, warna, a = 1) { s.kotak(x - r / 2, y - r / 2, r, r, warna, a); },
      sinar(x, y, r, warna, a = 1) {   // cahaya bulat bertingkat, tanpa gradasi halus supaya tetap piksel
        g.save(); g.fillStyle = warna; for (let i = 3; i > 0; i--) { const q = r * i / 3; g.globalAlpha = jepit(a) * .16; g.beginPath(); g.arc(cx + Math.round(x), Y + Math.round(y), q, 0, 7); g.fill(); } g.restore();
      },
      tutup(warna, a) { g.save(); g.globalAlpha = jepit(a); g.fillStyle = warna; g.fillRect(0, 0, W, H); g.restore(); },
      putus(f, warna, sampai = 1, n = 22, tebal = 2, a = 1) { for (let i = 0; i <= n; i++) if (i / n <= sampai) { const [x, y] = f(i / n); s.titik(x, y, tebal, warna, a); } },
    };
    return s;
  }

  /* LATAR. Tanah selalu di y = 0. */
  const LATAR = {
    halaman(s, { malam = .25 } = {}) {
      s.baris('u_halamanLangit', 0, 1, 0, s.Y - 128); s.ubin('u_halamanLangit', -128); s.baris('u_halamanLangit', -1, 1, s.Y - 64, s.Y); s.ubin('u_halamanHutan', -80); s.ubin('u_halamanRumput', -8); s.baris('u_halamanRumput', -1, 1, s.Y + 43, s.H); s.tutup('#1a1440', malam);
    },
    hutan(s, { malam = .15, geser = 0 } = {}) { s.baris('u_hutanJauh', 0, 1, 0, s.Y - 165); s.ubin('u_hutanJauh', -165, geser * .4); s.ubin('u_hutanTanah', -8, geser); s.baris('u_hutanTanah', -1, 1, s.Y + 52, s.H); s.tutup('#0c1430', malam); },
    kastil(s, { merah = 0, bulan = 0, geser = 0 } = {}) {
      s.baris('u_lairLangit', 0, 1, 0, s.Y - 130); s.ubin('u_lairLangit', -130); s.taruh('bulan', bulan, -95); s.taruh('bulanMerah', bulan, -95, { a: merah }); s.taruh('awanMalam', bulan - 90 + s.t * 1.5, -118, { a: .8 }); s.baris('u_lairLangit', -1, 1, s.Y - 35, s.Y); s.ubin('u_lairJauh', -57, geser * .3); s.ubin('u_lairLantai', -6, geser); s.baris('u_lairLantai', -1, 1, s.Y + 194, s.H); s.tutup('#3a0610', merah * .22);
    },
    gunung(s, { tanah = true, turun = 0, geser = 0 } = {}) {
      s.baris('u_langit', 0, 1, 0, s.Y - 150); s.ubin('u_langit', -150); s.baris('u_langit', -1, 1, s.Y - 55, s.H); s.ubin('u_jauh', -78 + turun, geser * .3); s.baris('u_jauh', -1, 1, s.Y - 4 + turun, s.H);
      for (let i = 0; i < 3; i++) { const l = s.W + 160; s.taruh('awan3', ((i * .37 + s.t * .006) % 1) * l - l / 2, -96 - i * 26 + turun / 2, { a: .75 }); }
      if (tanah) { s.ubin('u_lantai', -8, geser); s.baris('u_lantai', -1, 1, s.Y + 52, s.H); }
    },
    kawah(s, { turun = 0, dalam = false } = {}) {   // dalam = di dalam kawah, tanpa gunung di kejauhan
      const { g } = s, tingkat = ['#381420', '#40161f', '#4a1a20', '#561d20', '#662220', '#7a2a1e']; tingkat.forEach((w, i) => { const y = i ? s.Y - 150 + i * 24 : 0; g.fillStyle = w; g.fillRect(0, y, s.W, s.H - y); });
      if (!dalam) { s.ubin('gunungApi', -66 + turun, -s.t * 3); g.fillStyle = '#ffb638'; g.fillRect(0, s.Y + 11 + turun, s.W, 3); g.fillStyle = '#e8561c'; g.fillRect(0, s.Y + 14 + turun, s.W, s.H); }
      for (let i = 0; i < 16; i++) s.titik(s.kiri + acak(i) * s.W + Math.sin(s.t + i) * 4, 10 - ((s.t * (9 + 10 * acak(i + 9)) + 170 * acak(i + 40)) % 170), 1 + i % 2, '#ff9a3c', .8);
    },
  };
  const salju = (s, n = 26) => { for (let i = 0; i < n; i++) { const h = s.Y + 20, y = (acak(i) * h + s.t * (14 + 12 * acak(i + 5))) % h - s.Y; s.titik(s.kiri + ((acak(i + 60) * s.W + s.t * 8 + Math.sin(s.t + i) * 5) % s.W), y, 1 + (i % 3 === 0), '#fff', .9); } };
  const kedip = (t, a, b, detik = .4) => Math.floor(t / detik) % 2 ? a : b;
  const giliran = (t, daftar, detik) => daftar[Math.floor(t / detik) % daftar.length];
  const busurKecil = (s, x, y, warna) => s.sinar(x, y, 22 + 3 * Math.sin(s.t * 4), warna, .9);

  /* Empat langkah pendekar. Gesernya menjaga kepala tetap di tempat, karena lebar tiap gambar berbeda. */
  const langkah = (s, x, y, a = 1) => { const k = Math.floor(s.t / .14) % 4; s.taruh('jalan' + k, x + [0, -2, 0, -1][k], y, { a }); };
  /* Pendekar dengan gear melayang di belakangnya. isi = banyak crystal di gear (0-3), jalan = sedang melangkah, nama = pose lain. */
  function pejalan(s, x, y, { isi = 0, jalan = false, nama, a = 1, gear = true } = {}) {
    if (gear) s.taruh('gear' + isi, x - 46, y - 38 + Math.round(1.5 * Math.sin(s.t * 2.4)), { a });
    if (nama === 'mendarat') s.taruh('jalan3', x - 1, y + 2, { a }); else if (nama) s.taruh(nama, x, y, { a }); else if (jalan) langkah(s, x, y, a); else s.taruh('pendekar', x, y, { a });
  }
  /* Letak pada rangkaian lompatan. titik = [[x, y], ...], saat = [[mulai, selesai], ...]. Hasil: x, y, sedang di udara, baru mendarat. */
  function lompatan(t, titik, saat, tinggi = 34) {
    let k = 0; while (k < saat.length && t >= saat[k][1]) k++; if (k === saat.length || t < saat[k][0]) return [...titik[k], false, k > 0 && t - saat[k - 1][1] < .16];
    const u = (t - saat[k][0]) / (saat[k][1] - saat[k][0]); return [...parabola(...titik[k], ...titik[k + 1], tinggi, u), true, false];
  }

  /* DAFTAR ADEGAN. lalu = kejadian masa lalu (warna pudar kecokelatan); lebar dan tinggi = bidang yang harus muat; diam = detik yang ditampilkan bila perangkat meminta gerakan dikurangi. */
  const ISI = {
    /* Halaman Nenek: pendekar membangunkan Origin Stone, cahayanya terlihat sampai ke pagar tempat Archer mengintai. */
    cahaya: { lebar: 290, tinggi: 150, diam: 3, gambar(s, t) {
      const u = antara(t, .3, 1.3); LATAR.halaman(s, { malam: .45 }); s.taruh('rumah', -106); s.taruh('pagar', 118 + 189 - 40, 2);
      const lebar = 6 + 20 * u + 2 * Math.sin(t * 5); s.kotak(-18 - lebar / 2, -s.Y, lebar, s.Y - 20, '#7fe8ff', .28 * u); s.kotak(-18 - lebar / 4, -s.Y, lebar / 2, s.Y - 20, '#d8fbff', .5 * u); s.sinar(-18, -12, 70 * u + 1, '#7fe8ff', u);
      for (let i = 0; i < 2; i++) { const q = ((t * .5 + i * .5) % 1); s.kotak(-18 - 170 * q, 6, 340 * q, 1, '#a8f4ff', u * (1 - q)); }
      s.taruh('batu', -18, 8); s.taruh('pendekarBatu', -56, 8);
      const m = antara(t, 1.4, 1.9); s.taruh(kedip(t, 'archer0', 'archer1', .5), 112, 26 - 26 * m, { sil: null }); if (t > 1.9 && t < 3.1) { s.kotak(110, -78, 4, 11, '#ffe060'); s.kotak(110, -64, 4, 4, '#ffe060'); }
    } },
    /* Hutan: sejak crystal ungu ada di tongkatnya, para goblin mundur ketakutan. */
    batuUngu: { lebar: 290, tinggi: 140, diam: 2, gambar(s, t) {
      const d = .5 + .5 * Math.sin(t * 3), m = antara(t, .5, 1.1); LATAR.hutan(s, { malam: .35 }); s.taruh('totem', 128, 2); s.sinar(6, -78, 60 + 16 * d, '#b45cff', 1); s.taruh(giliran(t, ['shaman0', 'shaman1', 'shaman2', 'shaman3'], .22), 62);
      const g = m && Math.floor(t * 9) % 2; s.taruh('goblin0', -52 - 14 * m + g, 2, { c: true }); s.taruh('archer0', -98 - 10 * m - g, 0, { c: true }); s.taruh('trapperLoncat', -140, 4, { c: true }); s.tutup('#7a2cff', .05 + .06 * d);
    } },
    /* Shaman berjalan pergi memandangi crystal, goblin tertinggal di dekat obor. */
    lupa: { lebar: 290, tinggi: 140, diam: 2.5, gambar(s, t) {
      const x = 22 + 34 * antara(t, .2, 3.4); LATAR.hutan(s, { malam: .42 }); s.taruh('gubuk', -118, 2); s.taruh(kedip(t, 'obor0', 'obor1', .18), -58, 4); s.sinar(-58, -48, 38, '#ffb04a', .8); s.sinar(x + 56, -80, 46 + 5 * Math.sin(t * 4), '#b45cff', 1);
      s.taruh(giliran(t, ['shaman0', 'shaman1', 'shaman2', 'shaman3'], .22), x, t < 3.4 && Math.floor(t * 4) % 2 ? -1 : 0, { c: true }); s.taruh(kedip(t, 'goblin0', 'goblin1', .6), -30, 4, { c: true }); s.taruh('archer1', -88, 6, { c: true });
    } },
    /* Masa lalu: Ren menyerahkan Curve Crystal, yang melayang membentuk parabola ke tongkat Shaman. */
    hadiahUngu: { lalu: true, lebar: 270, tinggi: 160, diam: 4, gambar(s, t) {
      const u = antara(t, .7, 2.1), jadi = t >= 2.1; LATAR.hutan(s); s.taruh('pangkal', 150, 4); s.taruh(t > .35 && t < 2.6 ? 'renUlur' : 'ren', -62, 2, { c: true }); const p = q => parabola(-6, -108, 10, -104, 34, q);
      if (jadi) s.sinar(10, -86, 30 + 50 * (1 - antara(t, 2.1, 2.7)) + 4 * Math.sin(t * 4), '#b45cff', 1);
      s.taruh(jadi ? giliran(t, ['shaman0', 'shaman1', 'shaman2', 'shaman3'], .22) : 'shamanPadam', 64); if (!jadi && t > .35) { const [x, y] = p(u); s.putus(p, '#e0b0ff', u, 14, 1); s.sinar(x, y + 6, 20, '#b45cff', 1); s.taruh('curve', x, y + 14); }
    } },
    /* Masa lalu: Ren di tebing. Batu dan daun yang jatuh ia hentikan di udara, lalu naik lagi. */
    benciJatuh: { lalu: true, lebar: 250, tinggi: 175, diam: 3, gambar(s, t) {
      const henti = antara(t, 1.3, 1.8), naik = Math.max(0, t - 1.8); LATAR.gunung(s, { tanah: false, turun: 40 }); s.taruh('tebingL', -50, 238);
      for (let i = 0; i < 9; i++) { const y0 = -190 + 60 * acak(i), y = y0 + 62 * Math.min(t, 1.55) * (1 - henti * .12) - naik * (12 + 8 * acak(i + 3)), y1 = ((y + 230) % 260 + 260) % 260 - 230; s.taruh(i % 3 ? 'pecahan3' : 'pecahan', 34 + i * 13 + 6 * acak(i + 7), y1, { putar: (t < 1.6 ? t : 1.6 + naik * .3) * (i % 2 ? 2 : -2) }); }
      if (henti) for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1; s.kotak(40 + i * 36, -20 - 120 * q, 1, 14, '#ffd8a0', henti * (1 - q)); }
      s.taruh(t > 1.1 ? 'renUlur' : 'ren', -44, 0, { c: true }); if (t > 1.1) s.sinar(4, -104, 18 + 3 * Math.sin(t * 5), '#ff7a3c', 1);
    } },
    /* Dire Wolf yang sudah tenang menunjukkan jalan: cahaya merah berdenyut dari dalam kastil. */
    jejakKastil: { lebar: 290, tinggi: 160, diam: 2.5, gambar(s, t) {
      const d = .5 + .5 * Math.sin(t * 2.6), j = antara(t, .2, 3.2); LATAR.kastil(s, { bulan: -70 }); s.taruh('pilar', 28, 2); s.taruh('panji', 136, 2); s.kotak(64, -112, 46, 80, '#5a0a18'); s.sinar(86, -66, 50 + 16 * d, '#ff3a3a', 1); s.taruh('root', 86, -56, { sil: '#ff6a5a' }); s.taruh('jendela', 86, 2);
      for (let i = 0; i < 6; i++) if (j * 6 > i) { const x = -86 + i * 22; s.titik(x, 8, 3, '#ff8a7a', .7); s.titik(x + 4, 5, 2, '#ff8a7a', .7); }
      const naik = j < 1 && Math.floor(t * 5) % 2; s.taruh(j < 1 ? 'serigala' : 'serigalaDuduk', -70 + 72 * j, 4 - naik); if (j < 1) langkah(s, -142 + 66 * j, 4); else s.taruh('pendekar', -76, 4);
    } },
    /* Masa lalu: tamu berbaju merah pergi, crossbow terkutuk ditinggalkan di takhta. */
    tamu: { lalu: true, lebar: 300, tinggi: 160, diam: 2.6, gambar(s, t) {
      const x = 44 + 150 * antara(t, .5, 4.6), d = .5 + .5 * Math.sin(t * 3); LATAR.kastil(s, { bulan: 70 }); s.taruh('pilar', -46, 2); s.taruh('pilar', 58, 2); s.taruh('takhta', 6, 4); s.taruh(kedip(t, 'api0', 'api1', .2), -132, 4); s.sinar(8, -44, 28 + 16 * d, '#ff3a3a', 1); s.taruh('crossbow', 8, -32);
      s.taruh(t > 2.2 ? 'penjaga1' : 'penjaga', -92, 6); s.taruh('ren', x, 8 - (t > .5 && t < 4.6 && Math.floor(t * 4) % 2), { c: true });
    } },
    /* Masa lalu: crossbow sebagai "hadiah persahabatan". Begitu raja memegangnya, bulan memerah. */
    hadiahRaja: { lalu: true, lebar: 330, tinggi: 165, diam: 4.5, gambar(s, t) {
      const u = antara(t, .7, 1.8), merah = antara(t, 2.2, 3.4); LATAR.kastil(s, { merah, bulan: 10 }); s.taruh('takhta', -138, 0); s.taruh('panji', 168, 2);
      s.taruh(t < 1.8 ? 'rajaUlur' : 'raja', t < 1.8 ? -62 : -33, 4); s.taruh(t < 2 ? 'renUlur' : 'ren', 104 + 26 * antara(t, 2, 2.8), 6); if (t < 1.8) { const [x, y] = parabola(60, -70, 38, -64, 8, u); s.taruh('crossbow', x, y); }
      if (merah) s.sinar(56, -96, 26 + 5 * Math.sin(t * 5), '#ff3a3a', merah);
    } },
    /* Masa lalu: Ren muda berlatih di halaman Nenek, tiap lompatannya tepat. */
    muridku: { lalu: true, lebar: 280, tinggi: 160, diam: 1.5, gambar(s, t) {
      const q = (t % 3.2), u = jepit((q - .5) / 1.3), udara = u > 0 && u < 1, p = v => parabola(-40, 0, 96, 0, 74, v); LATAR.halaman(s, { malam: 0 }); s.taruh('rumah', -92, -4); s.taruh('boneka', 28, 2); s.taruh('boneka', 128, 0);
      s.putus(v => { const [x, y] = p(v); return [x, y - 24]; }, '#fff2a8', u || .001, 20, 2, q > 2.6 ? (3.2 - q) / .6 : 1); s.kotak(86, 6, 22, 2, '#fff2a8', .9);
      const [x, y] = p(u); s.taruh('renMuda', x, y + 6); s.taruh(q > 1.8 ? 'dudukSenang' : 'duduk0', -112, 10, { c: true });
    } },
    /* Vertex Crystal di puncak gunung membuat batu-batu melayang. */
    puncak: { lebar: 270, tinggi: 190, diam: 1, gambar(s, t) {
      const d = .5 + .5 * Math.sin(t * 2.4); LATAR.gunung(s); s.taruh('tebingS', 46, 100); s.taruh('tebingM', -6, 140); s.taruh('pinus', 118, 2); s.sinar(46, -160, 44 + 14 * d, '#ffffff', 1.4); s.taruh('vertex', 46, -146 + 2 * Math.sin(t * 2));
      ['apung1', 'apung2', 'apung3', 'apung1', 'apung3'].forEach((n, i) => { const a = t * .5 + i * 1.257; s.taruh(n, 46 + Math.cos(a) * (74 + 6 * i), -118 + Math.sin(a) * 34, { a: 1 }); });
      s.taruh(kedip(t, 'hawk0', 'hawk1', .22), -96 + Math.sin(t * .7) * 30, -112 + Math.cos(t * .9) * 8); s.taruh('pendekarLihat', -70, 4); salju(s, 16);
    } },
    /* Masa lalu: kebohongan Ren kepada Griffin. Bayangan para Pathfinder "merampas langit" hanya ada di ceritanya. */
    kabarPalsu: { lalu: true, lebar: 290, tinggi: 200, diam: 3, gambar(s, t) {
      const u = antara(t, .5, 1.4); LATAR.gunung(s); s.taruh('tebingM', -88, 226); s.taruh(t > 1.8 ? 'griffinKaget' : 'griffin', -86, -12); s.taruh(t < .4 ? 'ren' : 'renUlur', 86, 4);
      s.g.save(); s.g.globalAlpha = u; for (const [x, y, w, h] of [[-82, -188, 124, 62], [-90, -180, 140, 46], [-72, -194, 104, 74]]) s.kotak(x, y, w, h, '#2a0d18', 1); s.titik(34, -112, 8, '#2a0d18'); s.titik(40, -102, 5, '#2a0d18');
      for (let i = 0; i < 2; i++) s.taruh('lompat', -52 + i * 64, -124 - 6 * Math.abs(Math.sin(t * 2.4 + i)), { sil: '#ff5a4a' }); s.g.restore();
    } },
    /* Masa lalu: Mountain Wyvern menggendong murid-murid Nenek ke puncak. */
    gendong: { lalu: true, lebar: 250, tinggi: 190, diam: 1, gambar(s, t) {
      const y = -34 + 5 * Math.sin(t * 2.2), x = -120 * (1 - antara(t, 0, 1.6)); LATAR.gunung(s, { tanah: false, turun: 26 }); for (let i = 0; i < 4; i++) { const l = s.W + 180; s.taruh(i % 2 ? 'awan1' : 'awan3', l / 2 - ((t * (40 + i * 14) + i * 130) % l), 10 - i * 46, { a: .9 }); }
      s.taruh(giliran(t, ['wyvern0', 'wyvern1', 'wyvern2', 'wyvern1'], .16), x, y); s.taruh('renMuda', x + 16, y - 46, { potong: 24 }); s.taruh('temanLompat', x - 26, y - 46);
    } },
    /* Masa lalu: Nenek menancapkan Staff of Vertex di puncak, lalu pergi. */
    tancap: { lalu: true, lebar: 230, tinggi: 150, diam: 3.2, gambar(s, t) {
      const u = jepit((t - .8) / .35), pergi = antara(t, 2.6, 6); LATAR.gunung(s); s.taruh('pinus', 104, 2); s.taruh('tebingM', -124, 206); const y = -26 * (1 - u * u) + 8, getar = t > 1.15 && t < 1.4 ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;
      if (t > 1.15) s.sinar(18, -44, 26 * (1 - antara(t, 1.8, 3)), '#ffe08a', 1); s.taruh(t > 2.2 ? 'tongkatPadam' : 'tongkat', 18 + getar, y); s.kotak(8, 2, 20, 6, '#e8f0ff'); s.kotak(12, 0, 12, 3, '#ffffff');
      if (t < 1.5) s.taruh('nenekUlur', 48, 4); else s.taruh('nenekTanpa', 48 + 44 * pergi, 4 - (pergi > 0 && pergi < 1 && Math.floor(t * 3) % 2), { c: pergi > 0 }); salju(s, 34);
    } },
    /* Masa lalu: tanda minus terlupa, jadi lengkung yang seharusnya membuka ke bawah (a < 0) terbalik (a > 0) dan temannya jatuh ke kabut. */
    minus: { lalu: true, lebar: 270, tinggi: 200, diam: 2.4, gambar(s, t) {
      const balik = antara(t, 1.7, 2.3), u = jepit((t - 2.6) / 1.1); LATAR.gunung(s, { tanah: false, turun: 30 }); s.taruh('tebingM', -98, 150); s.taruh('tebingM', 98, 150);
      const salah = v => parabola(-62, -92, 62, -92, campur(64, -64, balik), v);
      const [x, y] = salah(u * .5); if (u > 0) s.taruh('temanLompat', x, y + 4, { a: 1 - antara(u, .72, 1), putar: u * .5 }); else s.taruh('teman', -66, -88);
      s.taruh(t < 2.75 ? 'renMuda' : t < 4.3 ? 'renMudaUlur' : 'renMudaLutut', t < 2.75 ? -108 : -100, -88);
      for (let i = 0; i < 6; i++) s.taruh('awan3', -130 + i * 52 + 6 * Math.sin(t * .8 + i), 44 + (i % 2) * 9, { a: .92 }); s.kotak(s.kiri, 40, s.W, s.H, '#b3b6e6', .95);
    }, atas(s, t) {
      const jatuh = jepit((t - 1.2) / .7), balik = antara(t, 1.7, 2.3);
      const benar = v => parabola(-62, -92, 62, -92, 64, v), salah = v => parabola(-62, -92, 62, -92, campur(64, -64, balik), v);
      s.putus(benar, '#ffe878', antara(t, .2, 1), 24, 3, 1 - .72 * balik); if (balik) s.putus(salah, '#ff5a4a', 1, 24, 3, balik);
      if (t < 2) { s.kotak(-15, -190 + 70 * jatuh * jatuh, 30, 8, '#4a1a10', 1 - jatuh); s.kotak(-13, -188 + 70 * jatuh * jatuh, 26, 4, '#ffe878', 1 - jatuh); }
    } },
    /* Griffin menerbangkan pendekar dan ketiga crystal ke Kawah Mahkota. */
    terbangKawah: { lebar: 250, tinggi: 170, diam: 2, gambar(s, t) {
      const x = -170 * (1 - antara(t, 0, 2)), y = -46 + 5 * Math.sin(t * 2.4); LATAR.kawah(s, { turun: 14 }); s.taruh(giliran(t, ['griffinT0', 'griffinT1', 'griffinT2', 'griffinT1'], .14), x, y); s.taruh('menunggang', x - 6, y - 38);
      ['curve', 'root', 'vertex'].forEach((n, i) => { const a = t * 1.3 + i * 2.094, px = x - 12 + Math.cos(a) * 58, py = y - 74 + Math.sin(a) * 20; s.sinar(px, py - 9, 15, ['#c07aff', '#5aa0ff', '#ffffff'][i], 1.2); s.taruh(n, px, py); });
    } },
    /* Shaman yang asli aman di hutan bersama para goblin, tongkatnya tanpa crystal. */
    shamanAman: { lebar: 290, tinggi: 140, diam: 1, gambar(s, t) {
      const h = i => -7 * Math.abs(Math.sin(t * 5 + i)); LATAR.hutan(s, { malam: 0 }); s.taruh('gubuk', 126, 2); s.taruh(kedip(t, 'obor0', 'obor1', .18), -118, 4); s.taruh('shamanPadam', 40, 2 - (Math.floor(t * 2.5) % 2)); s.taruh('goblin0', -46, 4 + h(0), { c: true }); s.taruh('archer0', -86, 4 + h(1.4), { c: true }); s.taruh('trapper', 112, 8);
    } },
    /* Masa lalu: di samping tongkat Nenek, Ren bersumpah. Temannya selamat dan melambai, tetapi Ren tidak melihatnya. Bayangan naga merah terakhir muncul di belakangnya. */
    sumpah: { lalu: true, lebar: 250, tinggi: 200, diam: 4, gambar(s, t) {
      const u = antara(t, .8, 2.6); LATAR.gunung(s); s.tutup('#1a0a24', .5 * u); s.sinar(18, -110, 110 * u + 1, '#ff4a2a', .8 * u); s.taruh('naga', 22, -22 + 26 * (1 - u) + 3 * Math.sin(t * 1.8), { sil: '#5a0e16', a: u }); if (u > .9) { s.titik(-41, -154 + 3 * Math.sin(t * 1.8), 4, '#ffd060'); }
      s.taruh('tongkatPadam', 74, 8); s.kotak(64, 3, 20, 5, '#e8f0ff'); s.taruh('temanDuduk', -92, 8); s.taruh('renMudaLutut', -30, 5); salju(s, 24);
    } },
    /* Nenek menunggu di depan rumahnya, Origin Stone menyala. */
    nenekMenunggu: { lebar: 250, tinggi: 150, diam: 1, gambar(s, t) {
      LATAR.halaman(s, { malam: .5 }); s.sinar(-48, -34, 90, '#ffd070', .8); s.taruh('rumahTerang', -56, 0); s.sinar(92, -8, 34 + 4 * Math.sin(t * 2), '#7fe8ff', 1); s.taruh('batu', 92, 12); s.taruh(giliran(t, ['duduk0', 'duduk0', 'duduk1', 'duduk0', 'duduk2', 'duduk2'], .7), 34, 10, { c: true });
      for (let i = 0; i < 8; i++) s.titik(-100 + 30 * i + 8 * Math.sin(t * .8 + i * 2), -20 - 50 * acak(i) + 6 * Math.cos(t + i), 2, '#ffe88a', .5 + .5 * Math.sin(t * 3 + i * 1.7));
    } },
    /* Langit yang diimpikan Ren: semua melayang naik dan tidak bisa kembali ke tanah. */
    langitTanpaJatuh: { lebar: 270, tinggi: 190, diam: 2, gambar(s, t) {
      LATAR.kawah(s, { turun: 30 }); s.tutup('#ff6a2a', .08 + .05 * Math.sin(t * 2)); s.taruh('pijakanM', -4, 36); s.taruh('renUlur', 0, -4);
      [['rumah', -112, 9, .12], ['pendekarTahan', 108, 14, -.4], ['boneka', 72, 20, .5], ['goblin0', -78, 17, .4], ['apung1', 104, 8, 0], ['pinus', -122, 12, -.3], ['pecahan', 62, 26, 1], ['hawk0', 92, 10, 3], ['pecahan3', -62, 30, 1], ['serigala', -100, 11, .3], ['pecahan', 118, 22, 1], ['apung3', -88, 15, 0], ['archer0', 96, 16, -.5]].forEach(([n, x, v, r], i) => { const l = s.Y + 170, y = 90 - ((t * v + acak(i + 11) * l) % l); s.taruh(n, x + 5 * Math.sin(t * .7 + i), y, { putar: r + .12 * Math.sin(t * .8 + i) || .001 }); });
      for (let i = 0; i < 14; i++) s.kotak(s.kiri + acak(i) * s.W, 20 - ((t * 60 + acak(i + 5) * 260) % 260), 1, 9, '#ffd8a0', .5);
    } },
    /* ===== PENGHUBUNG ===== */
    /* Dari pagar halaman Nenek ke dalam hutan. Trapper mengintip dari balik batang. */
    masukHutan: { lebar: 270, tinggi: 150, diam: 4.6, gambar(s, t) {
      const g = -46 * Math.min(t, 4.4), jalan = t < 4.4, intip = antara(t, 3.2, 3.7) - antara(t, 4.7, 5); LATAR.hutan(s, { malam: .1 + .25 * antara(t, 1, 4), geser: g });
      s.taruh('nenekUlur', -96 + g, 4, { c: true }); s.taruh('pagar', -210 + g, 6); s.taruh('totem', 120 + g, 2); s.taruh(kedip(t, 'obor0', 'obor1', .18), 176 + g, 4); s.sinar(176 + g, -48, 36, '#ffb04a', .8);
      s.taruh('trapper', 292 + g - 26 * intip, 6, { a: intip > .02 ? 1 : 0 }); s.batang(306 + g, 6);
      if (intip > .8) { s.kotak(272 + g - 26 * intip, -104, 4, 11, '#ffe060'); s.kotak(272 + g - 26 * intip, -90, 4, 4, '#ffe060'); }
      pejalan(s, -34, 4, { jalan }); s.ubin('tajuk', -s.Y - 8 * (1 - antara(t, 1, 3)) - 60 * (1 - antara(t, .4, 2.4)), g * 1.2);
    } },
    /* Tepi hutan: Curve Crystal di gear berdenyut, dan jendela kastil di atas tebing menjawab dengan cahaya merah. */
    keRuin: { lebar: 270, tinggi: 150, diam: 4, gambar(s, t) {
      const x = -150 + 96 * antara(t, 0, 2), d = antara(t, 2, 2.6) * (.5 + .5 * Math.sin((t - 2) * 5)), b = antara(t, 2.9, 3.5) * (.5 + .5 * Math.sin((t - 2.6) * 5));
      s.baris('u_lairLangit', 0, 1, 0, s.Y - 130); s.ubin('u_lairLangit', -130); s.baris('u_lairLangit', -1, 1, s.Y - 35, s.Y); s.taruh('bulan', -30, -62); s.taruh('awanMalam', -90 + t * 3, -86, { a: .8 });
      s.ubin('u_ruin', -104, -68); s.taruh('jauhRuin', 66, 61); s.tutup('#141c4a', .42); s.sinar(94, -75, 10 + 26 * b, '#ff3a3a', 1.6 * antara(t, 2.9, 3.3)); if (t > 2.9) s.kotak(92, -80, 4, 10, '#ff8a7a', .4 + .6 * b);
      s.ubin('u_hutanTanah', -8); s.baris('u_hutanTanah', -1, 1, s.Y + 52, s.H); s.batang(132, 8); s.ubin('tajuk', -s.Y - 14, 40); s.tutup('#0c1430', .22);
      s.sinar(x - 60, -40, 12 + 26 * d, '#b45cff', 1.6 * antara(t, 2, 2.4)); for (let i = 0; i < 2; i++) { const q = (t - 2.1) * .7 - i * .5; if (q > 0 && q < 1) s.titik(campur(x - 60, 94, q), -40 - 35 * q - 60 * q * (1 - q), 4, '#d9a0ff', 1 - q * .4); }
      pejalan(s, x, 5, { isi: 1, jalan: t < 2 });
    } },
    /* Masuk lewat gapura kastil yang runtuh. Di balik jendela, sepasang mata merah menyala. */
    masukRuin: { lebar: 270, tinggi: 165, diam: 4.8, gambar(s, t) {
      const g = -44 * Math.min(t, 4.2), jalan = t < 4.2, mata = antara(t, 4.1, 4.4); LATAR.kastil(s, { bulan: -10, geser: g });
      s.batang(-112 + g, 6); s.taruh('puing', -52 + g, 2); s.taruh('tembok', 160 + g, 2); s.taruh('panji', 214 + g, 2);
      s.taruh('serigala', 286 + g, -4, { sil: '#141433' }); if (mata) { s.sinar(303 + g, -61, 16 * mata + 1, '#ff3a3a', 1.4); s.titik(300 + g, -61, 4, '#ff6a5a', mata); s.titik(308 + g, -61, 4, '#ff6a5a', mata); } s.taruh('jendela', 290 + g, 2);
      s.taruh('pilar', 30 + g, 4); s.taruh('pilarRebah', 43 + g, -140); s.taruh('pilarRebah', 97 + g, -140, { c: true }); pejalan(s, -40, 6, { isi: 1, jalan }); s.taruh('pilar', 110 + g, 4);
    } },
    /* Moon Guard membuka gerbang takhta. Cahaya merah keluar dari dalam, dan pendekar masuk. */
    gerbangRaja: { lebar: 290, tinggi: 214, diam: 3.6, gambar(s, t) {
      const u = antara(t, .8, 2.2), masuk = antara(t, 2.4, 3.8), dalam = antara(t, 3.8, 4.9), d = .5 + .5 * Math.sin(t * 3), naik = -100 * u + (t > .8 && t < 2.2 ? Math.floor(t * 30) % 2 : 0); LATAR.kastil(s, { bulan: -112, merah: .5 * u }); s.taruh('panji', -112, 2);
      s.kotak(-42, -150, 84, 152, '#14143a'); s.taruh('aula', 0, 2); s.kotak(-42, -150, 84, 152, `rgba(10,10,36,${.55 * (1 - u)})`);
      for (const x of [-27, 26]) s.sinar(x, -64, 9 + 3 * Math.sin(t * 9 + x), '#5aa0ff', 1.4); s.sinar(0, -58, 16 + 12 * d, '#ff3a3a', 1.5 * u);
      s.g.save(); s.g.beginPath(); s.g.rect(Math.round(s.W / 2) - 44, s.Y - 166, 88, 172); s.g.clip(); s.taruh('jeruji', 0, 3 + naik); s.g.restore();
      s.taruh('gerbang', 0, 4); s.taruh(t > .4 ? 'penjaga1' : 'penjaga', 112, 6); pejalan(s, campur(-124, 0, masuk), 8 - 34 * dalam, { isi: 1, jalan: masuk > 0 && dalam < 1, a: 1 - antara(t, 4.4, 4.9) });
    } },
    /* Fajar di bibir tebing kastil. Raja menunjuk Vertex Mount, dan Root Crystal di gear bergetar ke arah puncaknya. */
    lihatVertex: { lebar: 370, tinggi: 198, diam: 4.6, gambar(s, t) {
      const x = campur(-190, 0, antara(t, 0, 2.2)), tunjuk = t > 2.3 && t < 5.3, d = .5 + .5 * Math.sin(t * 4), u = antara(t, 2.4, 3), fajar = antara(t, .5, 5), getar = u && Math.floor(t * 16) % 2;
      s.baris('u_lairLangit', 0, 1, 0, s.Y - 130); s.ubin('u_lairLangit', -130); s.baris('u_lairLangit', -1, 1, s.Y - 35, s.H); s.tutup('#ff9a6a', .1 + .22 * fajar); s.taruh('awanMalam', -40 + t * 2, -112, { a: .8 });
      s.ubin('u_salju', -78, 24 + t * .6); s.taruh('jauhVertex', 88, 61); s.sinar(88, -80, 14 + 26 * d * u, '#ffffff', 1.8 * u); s.titik(88, -80, 3, '#ffffff', u);
      for (let i = 0; i < 9; i++) s.taruh('awan3', -190 + i * 62 + 7 * Math.sin(t * .5 + i), 24 + (i % 2) * 14, { a: .95 }); s.kotak(s.kiri, 34, s.W, s.H, '#aab2e2');
      s.g.save(); s.g.beginPath(); s.g.rect(0, 0, Math.round(s.W / 2) + 16, s.H); s.g.clip(); s.ubin('u_lairLantai', -6); s.baris('u_lairLantai', -1, 1, s.Y + 194, s.H); s.g.restore(); s.taruh('puing', 2, 44); s.taruh('puing', 12, 72); s.taruh('puing', 0, 104);
      s.taruh(tunjuk ? 'rajaTunjuk' : 'rajaHormat', tunjuk ? -99 : -121, 6); if (u) s.sinar(x - 32, -42, 8 + 14 * d, '#5aa0ff', 1.8); pejalan(s, x + (getar ? .6 : 0), 6, { isi: 2, jalan: t < 2.2 }); for (let i = 0; i < 14; i++) s.titik(s.kanan - ((t * (30 + 20 * acak(i)) + acak(i + 9) * s.W) % s.W), -130 + 120 * acak(i + 20) + 6 * Math.sin(t * 2 + i), 1 + i % 2, '#ffffff', .8 * fajar);
    } },
    /* Kaki Vertex Mount: jalan bersalju lewat gapura batu. Bayangan elang melintas. */
    kakiGunung: { lebar: 270, tinggi: 170, diam: 2.6, gambar(s, t) {
      const g = -42 * Math.min(t, 4.4), jalan = t < 4.4, q = (t - 2.4) / 2.4; LATAR.gunung(s, { geser: g }); s.taruh('menara', 200 + g, 2); s.taruh('pinus', -40 + g, 2); s.taruh('pinus', 300 + g, 4); s.tebing('tebingM', 262 + g, 120);
      ['apung1', 'apung3', 'apung2'].forEach((n, i) => s.taruh(n, 160 + i * 66 + g * .7, -92 - 16 * i + 5 * Math.sin(t * 1.6 + i * 2)));
      if (q > 0 && q < 1) { s.taruh(giliran(t, ['hawk0', 'hawk1'], .16), campur(180, -210, q), -86 - 40 * Math.abs(2 * q - 1), { sil: '#2c3266' }); s.kotak(campur(180, -210, q) - 24, 7, 48, 4, '#4a5290', .6); }
      s.taruh('gapura', 84 + g, 4); pejalan(s, -30, 6, { isi: 2, jalan, nama: jalan ? null : 'pendekarLihat' }); salju(s, 34);
    } },
    /* Mendaki dari pijakan ke pijakan. Griffin menunggu di tebing paling atas. */
    mendaki: { lebar: 270, tinggi: 200, diam: 4.6, gambar(s, t) {
      const T = [[-104, 0], [-42, -48], [18, -100]], [x, y, udara, mendarat] = lompatan(t, T, [[.7, 1.6], [2.1, 3]], 30), c = 62 * antara(t, .8, 3.4); LATAR.gunung(s, { tanah: false, turun: 20 + c * .5 });
      s.tebing('tebingM', 100, -150 + 240 + c); s.taruh(t > 3.8 ? 'griffinKaget' : 'griffin', 96, -147 + c, { c: true }); T.forEach(([a, b], i) => s.tebing(i === 1 ? 'tebingS' : 'tebingM', a, b + 237 + c));
      if (udara) for (let i = 1; i < 5; i++) { const [px, py, di] = lompatan(t - i * .07, T, [[.7, 1.6], [2.1, 3]], 30); if (di) s.titik(px, py - 24 + c, 3, '#fff2a8', 1 - i * .2); }
      pejalan(s, x, y + 3 + c, { isi: 2, nama: udara ? 'melompat' : mendarat ? 'mendarat' : t > 3 ? 'pendekarLihat' : null }); salju(s, 26);
    } },
    /* Puncak berguncang. Bayangan Mountain Wyvern lewat di balik awan, dan cahaya putih menyala di dalam tubuhnya. */
    kePuncak: { lebar: 270, tinggi: 200, diam: 4.2, gambar(s, t) {
      const T = [[-94, 0], [44, -44]], [x, y, udara, mendarat] = lompatan(t, T, [[.8, 1.8]], 44), g = t > 1.9 && t < 4.6 ? (Math.floor(t * 24) % 2 ? 1 : -1) : 0, u = antara(t, 2.2, 4), wx = campur(230, 84, u), wy = -96 - 22 * u, d = .5 + .5 * Math.sin(t * 7);
      LATAR.gunung(s, { tanah: false, turun: 46 }); s.tutup('#1a1440', .34 + .14 * u); s.taruh(giliran(t, ['wyvern0', 'wyvern1', 'wyvern2', 'wyvern1'], .16), wx, wy + 60, { sil: '#241c50', c: true }); if (u > 0) { s.sinar(wx, wy - 12, 22 + 20 * d, '#ffffff', 1.7); s.taruh('vertex', wx, wy, { a: .9 }); }
      for (let i = 0; i < 6; i++) s.taruh('awan3', -150 + i * 64 + 8 * Math.sin(t * .8 + i), -34 + (i % 2) * 14, { a: .8 }); s.tebing('tebingM', T[0][0] + g, 237); s.tebing('tebingL', 58 + g, 193);
      if (t > 1.9) for (let i = 0; i < 7; i++) { const q = ((t - 1.9) * .5 + acak(i)) % 1; s.taruh(i % 2 ? 'pecahan3' : 'pecahan', -116 + i * 40, 40 - 210 * q, { putar: q * 4 + .01, a: 1 - q * .5 }); }
      pejalan(s, x + g, y + 3, { isi: 2, nama: udara ? 'melompat' : mendarat ? 'mendarat' : t > 2.3 ? 'pendekarTahan' : null }); salju(s, 40);
    } },
    /* Senja di puncak. Di balik awan, Kawah Mahkota menyala. Griffin datang menjemput, lalu mereka terbang ke sana. */
    lihatKawah: { lebar: 290, tinggi: 185, diam: 2.4, gambar(s, t) {
      const datang = antara(t, 1.4, 2.6), pergi = antara(t, 3.9, 6.2), naik = jepit((t - 2.9) / .6), d = .5 + .5 * Math.sin(t * 3), gx = campur(-250, -52, datang) + 330 * pergi * pergi, gy = campur(-120, 0, datang) - 70 * pergi - (t > 3.7 ? 4 * Math.sin(t * 5) : 0);
      s.baris('u_langit', 0, 1, 0, s.Y - 150); s.ubin('u_langit', -150); s.baris('u_langit', -1, 1, s.Y - 55, s.H); s.tutup('#c0402a', .38); s.sinar(94, -74, 58 + 14 * d, '#ff7a2a', 1.5); s.ubin('u_api', -72, 0); s.taruh('jauhKawah', 92, 56); for (let i = 0; i < 6; i++) { const q = (t * .16 + i / 6) % 1; s.titik(94 + 14 * q * Math.sin(i * 2 + t), -66 - 70 * q, 6 + 12 * q, '#4a2430', .75 * (1 - q)); }
      for (let i = 0; i < 8; i++) s.taruh('awan3', -180 + i * 56 + 7 * Math.sin(t * .5 + i), 20 + (i % 2) * 14, { a: .95 }); s.kotak(s.kiri, 30, s.W, s.H, '#c99ab8'); s.tebing('tebingL', -70, 238); s.taruh('pinus', -142, 3);
      const px = campur(0, gx + 4, naik), py = campur(3, gy - 38, naik) - 60 * naik * (1 - naik), udara = naik > 0 && naik < 1, terbang = datang < 1 || t > 3.7;
      if (naik >= 1) s.taruh('gear3', px - 44, py - 38); s.taruh(terbang ? giliran(t, ['griffinT0', 'griffinT1', 'griffinT2', 'griffinT1'], .14) : 'griffin', gx, gy + 4); if (naik < 1) pejalan(s, px, py, { isi: 3, nama: udara ? 'melompat' : t < 1.6 ? 'pendekarLihat' : null }); else s.taruh('menunggang', px, py);
      salju(s, 16);
    } },
    /* Turun ke dalam kawah, dari pijakan ke pijakan. Ren menunggu di dekat lava. */
    masukKawah: { lebar: 270, tinggi: 200, diam: 4.6, gambar(s, t) {
      const T = [[-104, -128], [-40, -76], [-62, -18]], saat = [[.7, 1.5], [2, 2.9]], [x, y, udara, mendarat] = lompatan(t, T, saat, 26), c = 100 * (1 - antara(t, .6, 3.4)), d = .5 + .5 * Math.sin(t * 3), luar = Math.max(0, 32 - (s.W - 270) / 2); LATAR.kawah(s, { dalam: true });
      s.sinar(0, 24 + c, 150, '#ff7a2a', .5); for (const x of [s.kiri, s.kanan - 18]) s.kotak(x, -s.Y, 18, s.Y + 30 + c, '#2a1018'); for (const [i, l] of [[2, 62], [1, 54], [0, 0]]) { const y = 30 + c - i * 168; s.taruh('dindingKiri', s.kiri + 53 - luar - l, y); s.taruh('dindingKanan', s.kanan - 53 + luar + l, y); }   // tiga susun tebing sampai bibir kawah
      s.ubin('u_lava', 20 + c, t * 5); s.baris('u_lava', -2, 1, s.Y + 88 + c, s.H);
      s.sinar(82, -58 + c, 60 + 16 * d, '#ff4a2a', 1.4 * antara(t, 2, 3.4)); s.taruh('pijakanApi', 82, 35 + c); s.taruh('ren', 82, -4 + c, { sil: '#1c0810', a: 1 - .85 * antara(t, 3.6, 4.4) }); s.taruh('ren', 82, -4 + c, { a: antara(t, 3.6, 4.4) });
      T.forEach(([a, b], i) => s.taruh(i === 1 ? 'pijakanApiS' : 'pijakanApi', a, b + (i === 1 ? 31 : 40) + c)); pejalan(s, x, y + 3 + c, { isi: 3, nama: udara ? 'melompat' : mendarat ? 'mendarat' : null });
    } },
    /* Griffin mengantar pulang. Ren berjalan ke rumah gurunya dan menyerahkan Quadratic Codex. Nenek memeluknya. */
    pulang: { lebar: 290, tinggi: 160, diam: 7.4, gambar(s, t) {
      const tiba = antara(t, 0, 1.9), terbang = t < 1.9, gx = campur(270, 98, tiba), gy = campur(-90, 6, tiba), jalan = jepit((t - 2.3) / 2.1), rx = campur(74, 8, jalan), lari = antara(t, 5, 6.1), nx = campur(-97, -26, lari), peluk = t >= 6.1;
      LATAR.halaman(s, { malam: .42 }); s.sinar(-96, -36, 84, '#ffd070', .9); s.taruh('rumahTerang', -100, 0); s.sinar(142, -8, 32 + 3 * Math.sin(t * 2), '#7fe8ff', .8); s.taruh('batu', 142, 4);
      if (terbang) s.taruh('murid', gx + 14, gy - 36, { c: true, potong: 26 }); s.taruh(terbang ? giliran(t, ['griffinT0', 'griffinT1', 'griffinT2', 'griffinT1'], .14) : 'griffin', gx, gy, { c: true });
      if (terbang) s.taruh('menunggang', gx - 6, gy - 38, { c: true }); else s.taruh('pendekar', 40 + 14 * antara(t, 1.9, 2.5), 8, { c: true });
      if (!peluk) s.taruh(t < 5 ? 'nenekKaget' : 'nenekSambut', nx, 3 + 9 * lari - (lari > 0 && lari < 1 ? 2 * (Math.floor(t * 7) % 2) : 0), { c: true, a: antara(t, 1.5, 1.9) });
      if (peluk) { s.sinar(-6, -36, 40 + 12 * antara(t, 6.1, 7), '#ffe0a0', .9); s.taruh('peluk', -5, 12, { c: true }); } else if (!terbang) { if (t < 2.3) s.taruh('murid', rx, 12, { c: true }); else if (jalan < 1) s.taruh(kedip(t, 'renJalan0', 'renJalan1', .22), rx + (Math.floor(t / .22) % 2 ? 0 : 5), 12, { c: true }); else s.taruh('renBuku', rx + 2, 12, { c: true }); }
      for (let i = 0; i < 10; i++) s.titik(-130 + 28 * i + 8 * Math.sin(t * .8 + i * 2), -24 - 60 * acak(i) + 6 * Math.cos(t + i), 2, '#ffe88a', .5 + .5 * Math.sin(t * 3 + i * 1.7));
    } },
  };

  /* Pilihan "Adegan cerita" di menu Pengaturan. Nonaktif: gambarnya tidak dibuat dan atlas tidak diunduh. Halaman coba tidak memuat menu itu. */
  const aktif = () => typeof Setelan === 'undefined' || Setelan.nilai('adegan') !== 'nonaktif';
  /* kunci = 'shaman.sebelum' atau daftar { giliran: nama }. tirai(t) = pekatnya layar gelap di atas gambar, 0-1. */
  function buat(lapis, kunci, { tenang = false, alas, tirai }) {
    const daftar = typeof kunci === 'string' ? ADEGAN[kunci] : kunci; if (!daftar || typeof ATLAS_ADEGAN === 'undefined') return { tampil() {}, tutup() {}, ukur() {} };
    muat(); const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'pc-adegan'; cv.setAttribute('aria-hidden', 'true'); lapis.prepend(cv);
    let kini = null, mulai = 0, jam = 0, terakhir = 0, W = 0, H = 0, Y = 0;
    function ukur() {
      const isi = ISI[kini]; if (!isi) return; const dpr = devicePixelRatio || 1, w = lapis.clientWidth * dpr, h = lapis.clientHeight * dpr, a = alas() * dpr;
      const pas = Math.min(w / isi.lebar, a / isi.tinggi), k = pas < 3 ? Math.max(1, Math.floor(pas * 2) / 2) : Math.floor(pas); W = Math.ceil(w / k); H = Math.ceil(h / k); Y = Math.round(a / k) - 10;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } cv.style.width = W * k / dpr + 'px'; cv.style.height = H * k / dpr + 'px';
    }
    function lukis(t) {
      const isi = ISI[kini]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H); isi.gambar(pelukis(g, W, H, Y, t), t);
      if (isi.lalu) { g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = .62; g.fillStyle = '#c08a48'; g.fillRect(0, 0, W, H); g.restore(); g.fillStyle = 'rgba(36,20,10,.34)'; for (let i = 0; i < 3; i++) { const q = 4 + i * 4; g.fillRect(0, 0, W, q); g.fillRect(0, 0, q, H); g.fillRect(W - q, 0, q, H); } }
      if (isi.atas) { g.globalAlpha = 1; isi.atas(pelukis(g, W, H, Y, t), t); }   // garis yang warnanya tidak boleh ikut pudar
      if (tirai && !tenang) { const q = tirai(t); if (q > 0) { g.globalAlpha = Math.min(1, q); g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H); } }
    }
    function putar(ms) { jam = requestAnimationFrame(putar); if (ms - terakhir < 1000 / FPS - 2 || !atlas.complete || !atlas.naturalWidth) return; terakhir = ms; if (!mulai) { mulai = ms; cv.classList.add('pc-ada'); } lukis((ms - mulai) / 1000); }
    function tampil(i) {
      const nama = daftar[i] || null; if (nama === kini) return; kini = nama; cancelAnimationFrame(jam); lapis.classList.toggle('pc-beradegan', !!nama); if (!nama) { cv.classList.remove('pc-ada'); return; }
      ukur(); mulai = 0; if (tenang) { const satu = () => { if (kini === nama) { lukis(ISI[nama].diam); cv.classList.add('pc-ada'); } }; atlas.complete && atlas.naturalWidth ? satu() : atlas.addEventListener('load', satu, { once: true }); } else jam = requestAnimationFrame(putar);
    }
    return { tampil, ukur() { if (kini) { ukur(); if (tenang && atlas.naturalWidth) lukis(ISI[kini].diam); } }, tutup() { cancelAnimationFrame(jam); cv.remove(); } };
  }
  /* Satu adegan penghubung selayar penuh. wadah diisi hanya oleh halaman coba: selalu tampil dan tidak dicatat. */
  function penghubung(nama, { wadah } = {}) {
    const P = PENGHUBUNG[nama]; if (typeof ATLAS_ADEGAN === 'undefined' || !wadah && !(aktif() && Percakapan.boleh('jalan', nama))) return Promise.resolve(false);
    const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, en = Percakapan.inggris(), el = (tag, kelas, induk, teks) => { const e = document.createElement(tag); e.className = kelas; if (teks) e.textContent = teks; induk.append(e); return e; };
    return new Promise(selesai => {
      const lapis = el('div', 'pc-lapis pc-penghubung' + (wadah ? '' : ' pc-selayar'), wadah || document.body), tempat = P.tempat && P.tempat[en ? 1 : 0]; lapis.translate = false; lapis.lang = en ? 'en' : 'id'; lapis.setAttribute('role', 'dialog'); lapis.setAttribute('aria-label', tempat || (en ? 'Journey' : 'Perjalanan'));
      if (tempat) el('div', 'pc-tempat', lapis, tempat); const lewati = el('button', 'pc-lewati', lapis, en ? 'Skip' : 'Lewati'); lewati.type = 'button';
      const a = buat(lapis, { 0: nama }, { tenang, alas: () => lapis.clientHeight * (lapis.clientHeight > lapis.clientWidth ? .74 : .8), tirai: t => Math.max(1 - t / .4, (t - P.lama + .5) / .5) });
      let jam = 0, usai = false; const mulai = () => { if (!usai) jam = setTimeout(tutup, P.lama * 1000); };
      function tutup(putus) { if (usai) return; usai = true; clearTimeout(jam); removeEventListener('keydown', tombol, true); removeEventListener('resize', a.ukur); if (!wadah) Percakapan.tandai('jalan', nama); if (putus === true) { a.tutup(); lapis.remove(); return selesai(false); } lapis.classList.add('pc-usai'); setTimeout(() => { a.tutup(); lapis.remove(); selesai(true); }, tenang ? 0 : 240); }
      function tombol(e) { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); tutup(); } }
      lapis.addEventListener('hapus', () => tutup(true)); lapis.onclick = () => tutup(); addEventListener('keydown', tombol, true); addEventListener('resize', a.ukur);
      a.tampil(0); atlas.complete && atlas.naturalWidth ? mulai() : (atlas.addEventListener('load', mulai, { once: true }), atlas.addEventListener('error', () => tutup(), { once: true }));   // gambar gagal dimuat: permainan tetap lanjut
    });
  }
  return { buat, muat, aktif, penghubung, ISI, PUDAR };
})();
