/* =====================================================================
   LATIHAN LEVEL 3 · jembatan sebelum pertarungan
   ---------------------------------------------------------------------
   Sebelum Mountain Hawk : bentuk puncak y = a(x − p)² + q (geser lengkung, baca puncak, tanda a).
   Sebelum Griffin       : a dihitung dari satu titik, langkah demi langkah, ditutup dengan tombol isian yang dipakai di pertarungan.
   Tanpa damage dan tanpa batas waktu. Muncul sekali (permainan.latihanPuncak.<lawan>), bisa dilewati.
   ?latihan=1 selalu menampilkan, ?uji=1 tanpa ?latihan=1 tidak menampilkan.
   Dimuat sebelum pertarungan.js; semua fungsi di sini baru dipanggil dari mulai().
   ===================================================================== */
'use strict';
const KUNCI_LATIHAN = l => 'permainan.latihanPuncak.' + l, rm = t => `<span class="rm">${t}</span>`;
const perluLatihan = l => !!LATIHAN[l] && (Q.get('latihan') === '1' || !Q.get('uji') && !baca(KUNCI_LATIHAN(l)));
class Lewati extends Error {}
/* Tombol lewati ditambahkan di bawah panel apa pun yang sedang menunggu jawaban. */
function bisaLewat(janji) {
  return Promise.race([janji, new Promise((_, tolak) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'linkbtn lewati'; b.textContent = 'Lewati latihan'; b.onclick = () => { G.tekan = null; isi.querySelectorAll('button').forEach(q => { q.disabled = true; }); tolak(new Lewati()); }; isi.append(b); })]);
}
/* Satu pertanyaan latihan. opsi: { html, benar, salah: penjelasan, lihat(warna): gerak yang memperlihatkan akibat pilihan itu } */
async function tanyaLatihan({ judul, ket, titik, opsi, benar, tombol = 'Periksa' }) {
  const L = acak(opsi), mati = new Set(); let umpan = '';
  for (;;) {
    const i = await bisaLewat(pilihan({ judul, ket, titik, tombol, umpan, kelas: umpan ? 'salah' : '', daftar: L.map((o, k) => ({ ...o, mati: mati.has(k) })) })), o = L[i]; teksPanel(judul, o.benar ? '✓ ' + benar : o.salah, o.benar ? 'benar' : 'salah');
    if (o.lihat) await o.lihat(o.benar ? HIJAU : MERAH); if (o.benar) { await tunggu(1500); return; } mati.add(i); umpan = o.salah; await tunggu(500);
  }
}
/* Panggung latihan: medan kosong (atau pijakan yang disebut), musuh disembunyikan. */
function panggung(lawan, c, mulai, benda = []) {
  siapkan(lawan, 1, COMBAT.pendekar.nyawa); G.medan = { ...G.medan, c, mulai, benda }; G.awal = { c }; G.kamT = G.kam = c - 5.4; G.gelapT = 0; G.saring = undefined; G.bar = false; perbaruiHp(); Object.assign(H, { x: mulai[0], y: mulai[1], arah: 1 }); R.hilang = true; siagaHero(); $('namaMusuh').textContent = 'Latihan';
}
const LATIHAN = {
  async hawk() {
    const judul = n => `Bentuk puncak ${n}/3`; panggung('hawk', 1, [-3, 0]);
    await bisaLewat(dialog('Latihan: bentuk puncak', `Musuh di gunung ini terbang di titik tertinggi lompatanmu. Persamaan ini langsung menunjukkan titik itu: ${rm('y = a(x − p)² + q')}, puncaknya (p, q).`, 'Mulai latihan'));
    // 1. menggeser lengkung: pilihan yang salah juga digerakkan, supaya terlihat bergeser ke mana
    const asal = [-1, 0, 4], garis = o => ({ fn: puncakF(o), dari: o[1] - 2, ke: o[1] + 2, warna: KUNING, u: 1 }); G.kurva = [garis(asal)]; G.titik = [{ x: 0, y: 4, warna: KUNING, atas: true }];
    const geser = tuju => async warna => {
      const k = { ...garis(asal), warna }; G.kurva = [garis(asal), k]; const t = { x: 0, y: 4, warna, atas: true, teks: 'puncak' }; G.titik = [t];
      await gerak(1000, u => { const o = [-1, lerp(0, tuju[1], u), lerp(4, tuju[2], u)], n = garis(o); k.fn = n.fn; k.dari = n.dari; k.ke = n.ke; t.x = o[1]; t.y = o[2]; }, halus); t.x = tuju[1]; t.y = tuju[2]; t.teks = ttk(t.x, t.y); await tunggu(700);
    }, pil = (o, salah) => ({ html: rumus(o), benar: !salah, salah, lihat: geser(o) });
    await tanyaLatihan({ judul: judul(1), ket: 'Geser lengkung ini 3 langkah ke kanan. *Mana persamaannya*?', titik: `sekarang ${rumus(asal)}, puncak <b>(0, 4)</b>`, benar: 'Betul. Puncaknya pindah ke x = 3, dan di dalam kurung tertulis x − 3.', opsi: [
      pil([-1, 3, 4]), pil([-1, -3, 4], 'Lengkungnya bergeser ke kiri. (x + 3)² berpuncak di x = −3.'), pil([-1, 0, 1], 'Lengkungnya turun. Angka di luar kurung mengatur tinggi puncak.'), pil([-1, 4, 3], 'Puncaknya menjadi (4, 3). Angka di dalam kurung untuk x, angka di belakang untuk y.')] });
    // 2. membaca puncak dari persamaan
    const s2 = [-1, -2, 3], tanda = (x, y, salah) => ({ html: rm(ttk(x, y)), benar: !salah, salah, lihat: async warna => { G.kurva = []; G.titik = [{ x, y, warna, atas: true }]; await lukis(s2, -3.8, -0.2, salah ? KUNING : HIJAU); await tunggu(salah ? 900 : 300); if (salah) bersih(); } }); bersih();
    await tanyaLatihan({ judul: judul(2), ket: '*Di mana puncak* lengkung ini?', titik: rumus(s2), benar: 'Betul. x + 2 sama dengan x − (−2), jadi puncaknya di x = −2.', opsi: [
      tanda(-2, 3), tanda(2, 3, 'Tandanya terbalik. x + 2 bernilai 0 saat x = −2.'), tanda(3, 2, 'Urutannya tertukar. x dibaca dari dalam kurung, y dari angka di belakang.'), tanda(-3, 2, 'Urutannya tertukar. x dibaca dari dalam kurung, y dari angka di belakang.')] });
    // 3. tanda a: tukikan berbentuk lembah, seperti Dive Strike
    const s3 = [1 / 2, 2, 1], f = puncakF(s3); bersih(); Object.assign(R, { hilang: false, x: 5, y: f(5) }); kepak(); hadap(); const tukik = o => ({ html: rumus(o), benar: samaS(o, s3), salah: alasan(o, s3, [5, 5.5], 'Hawk'), lihat: async warna => { G.kurva = []; await lukis(o, o[1] - 3, o[1] + 3, warna); if (samaS(o, s3)) { R.jejak = true; R.arah = -1; R.melayang = false; pm('menukik'); await gerak(1100, u => { R.x = lerp(5, -1, u); R.y = f(R.x); if (u > 0.5 && R.f[0] === POSE.hawk.pose.menukik[0]) pm('tukik-naik'); }); R.jejak = false; kepak(); } else { await tunggu(900); G.kurva = []; } } });
    G.titik = [{ x: 2, y: 1, warna: BIRU }];
    await tanyaLatihan({ judul: judul(3), ket: 'Mountain Hawk menukik lalu naik lagi, seperti lembah. Titik terendahnya di (2, 1). *Mana persamaannya*?', titik: 'titik terendah <b>(2, 1)</b>', benar: 'Betul. Nilai a positif membuat lengkung terbuka ke atas.', opsi: [tukik(s3), tukik([-1 / 2, 2, 1]), tukik([1 / 2, -2, 1]), tukik([-1 / 2, -2, 1])] });
    bersih(); await dialog('Siap!', `Baca (p, q) untuk puncaknya, lalu lihat *tanda nilai a*: negatif berbentuk bukit, positif berbentuk lembah.`, 'Hadapi Mountain Hawk');
  },
  async griffin() {
    const soal = [-1 / 3, 2, 5], awal = [-1, 2], judul = n => `Menghitung nilai a ${n}/4`; panggung('griffin', 2, awal, [{ n: 'platform-S-b', x: -1, y: 2 }, { n: 'platform-S-a', x: 5, y: 2 }]); G.titik = [{ x: -1, y: 2, warna: BIRU }]; G.sasaran = { titik: [2, 5] };
    await bisaLewat(dialog('Latihan: menghitung nilai a', 'Melawan Griffin, kamu menghitung *nilai a* sendiri. Tidak perlu menebak: puncak dan satu titik yang dilewati sudah cukup.', 'Tunjukkan'));
    const L = [
      ['y = a(x − 2)² + 5', 'Puncak (2, 5) sudah masuk. Lompatan mulai dari pijakan (−1, 2). Masukkan x = −1 dan y = 2.', 'Betul, x diganti −1 dan y diganti 2.', ['2 = a(−1 − 2)² + 5'], ['−1 = a(2 − 2)² + 5', 'Itu tertukar. Di titik (−1, 2), angka pertama x dan angka kedua y.'], ['2 = a(1 − 2)² + 5', 'x pijakanmu −1, bukan 1.']],
      ['2 = a(−1 − 2)² + 5', 'Hitung isi kurung, lalu kuadratkan.', 'Betul, −1 − 2 = −3, dan (−3)² = 9.', ['2 = 9a + 5'], ['2 = −9a + 5', '−3 · (−3) hasilnya positif.'], ['2 = −6a + 5', 'Kuadrat berarti −3 · (−3), bukan −3 · 2.']],
      ['2 = 9a + 5', 'Kurangi kedua ruas dengan 5.', 'Betul, 2 − 5 = −3.', ['−3 = 9a'], ['7 = 9a', 'Itu menambah 5. Supaya + 5 hilang, kedua ruas dikurangi 5.'], ['3 = 9a', '2 − 5 = −3, karena 5 lebih besar daripada 2.']],
    ];
    for (const [i, [pers, ket, benar, ...opsi]] of L.entries()) await tanyaLatihan({ judul: judul(i + 1), ket, titik: rm(pers), benar, opsi: opsi.map(([t, salah]) => ({ html: rm(t), benar: !salah, salah })) });
    for (let n = 0, umpan = ''; ; n++) {
      const a = await bisaLewat(isiA({ judul: judul(4), ket: 'Bagi kedua ruas dengan 9, lalu isi *nilai a*.', titik: rm('−3 = 9a') + ', bagi kedua ruas dengan 9', soal, tombol: 'Lompat!', umpan, kelas: umpan ? 'salah' : '', benar: soal[0] })); if (samaS([a, 2, 5], soal)) break;
      umpan = n ? 'Ketuk −, lalu 1, lalu 3.' : a > 0 ? '−3 negatif dan 9 positif, jadi nilai a negatif.' : `Periksa: 9 · ${a < 0 ? `(${angka(a)})` : angka(a)} = ${angka(9 * a)}, bukan −3. Sederhanakan −3 per 9.`;
      G.kurva = []; await lukis([a, 2, 5], -1, 5, MERAH); await tunggu(500);
    }
    teksPanel(judul(4), `✓ Betul, a = ${angka(-1 / 3)}.`, 'benar'); G.kurva = []; await lukis(soal, -1, 5, HIJAU); await luncur(soal, 5, () => { G.sasaran = null; fx('efx', [8, 9, 10, 11], 70, 2, 5, { skala: 1.4 }); }); debuDi(5, 2); siagaHero(); await tunggu(500); bersih();
    await dialog('Siap!', `Masukkan titik, hitung kuadratnya, pindahkan q, lalu bagi. Cara yang sama dipakai di setiap soal Griffin.`, 'Hadapi Griffin');
  },
};
async function latihanPuncak(lawan) {
  try { await LATIHAN[lawan](); } catch (e) { if (!(e instanceof Lewati)) throw e; }
  tulis(KUNCI_LATIHAN(lawan), '1'); G.gelapT = 1; await tunggu(420); bersih();
}
