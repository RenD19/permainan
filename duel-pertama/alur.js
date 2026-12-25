/* =====================================================================
   ALUR LEVEL 1 · urutan cerita, alamat, kemajuan
   ---------------------------------------------------------------------
   index.html?cerita=1            cerita, lanjut dari bagian yang belum selesai
   index.html?lawan=latihan|archer|petarung|shaman|kombo   ulang (Mini Games),
                                  tidak mengubah kemajuan
     &mulai=sihir|murka           shaman langsung dari fase itu (guru)
   &tingkat=mudah|normal|sulit    pengali di angka-combat.js
   Kemajuan (localStorage): permainan.duel.rekap (rekap belajar), .tingkat,
   permainan.duel.<bagian> = '1' dan
   permainan.selesai.level1 = '1' setelah shaman kalah di cerita.
   ===================================================================== */
'use strict';
const BAGIAN = ['latihan', 'archer', 'petarung', 'shaman', 'kombo'];
const simpanan = { baca: k => { try { return localStorage.getItem(k) === '1'; } catch { return false; } }, tulis: k => { try { localStorage.setItem(k, '1'); } catch { /* penyimpanan dimatikan */ } } };
const kunciBagian = b => 'permainan.duel.' + b;
const LAWAN = BAGIAN.includes(Q.get('lawan')) ? Q.get('lawan') : null, CERITA = !LAWAN;
const LOBBY = '../index.html';
/* Percakapan sebelum dan sesudah pertarungan: hanya di cerita, sekali saja. true = baru saja tampil. */
async function percakapan(id, saat) {
  if (!CERITA) return false; const h = G.hero, m = G.gob; G.bicara = true;   // bar nyawa disembunyikan
  try { return await Percakapan.adegan(id, saat, { arena: document.querySelector('.arena'), layar: cv, letak: () => ({ titik: { pendekar: [SX(h.x) / DPR, SY(h.y + 1.5) / DPR], lawan: [SX(m.x) / DPR, SY(m.y + (id === 'shaman' ? 2.1 : 1.3)) / DPR] }, kaki: SY(0) / DPR }) }); } finally { G.bicara = false; }
}
function selesaiBagian(b) { if (!CERITA) return; simpanan.tulis(kunciBagian(b)); if (b === 'shaman') Kemajuan.selesai('level1'); }

/* Rekap belajar: soal yang benar pada percobaan pertama, per kemampuan (jenis soal di soal.js). Cerita menyimpannya di perangkat
   ini supaya tetap utuh bila siswa berhenti di tengah; Mini Games hanya menghitung satu kali main. */
const KEMAMPUAN = {
  akar: { nama: 'Membaca akar', saran: 'Goblin Archer', tautan: '?lawan=archer' },
  a:    { nama: 'Menghitung nilai a', saran: 'Goblin Petarung', tautan: '?lawan=petarung' },
  baca: { nama: 'Membaca lintasan', saran: 'Goblin Shaman fase sihir', tautan: '?lawan=shaman&mulai=sihir' },
};
const teksSimpanan = { baca: k => { try { return localStorage.getItem(k); } catch { return null; } }, tulis: (k, v) => { try { localStorage.setItem(k, v); } catch { /* penyimpanan dimatikan */ } } };
const K_REKAP = kunciBagian('rekap'), K_TINGKAT = kunciBagian('tingkat');
let rekap = {};
if (CERITA) try { rekap = JSON.parse(teksSimpanan.baca(K_REKAP)) || {}; } catch { /* simpanan rusak: mulai dari kosong */ }
function catatRekap(jenis, benar) {
  const r = rekap[jenis] || (rekap[jenis] = { benar: 0, soal: 0 }); r.soal++; if (benar) r.benar++;
  if (CERITA) teksSimpanan.tulis(K_REKAP, JSON.stringify(rekap));
}
function layarRekap() {   // { html, lemah }: lemah = kemampuan yang paling perlu dilatih, atau null
  const L = Object.keys(KEMAMPUAN).filter(k => rekap[k] && rekap[k].soal), bagian = k => rekap[k].benar / rekap[k].soal;
  if (!L.length) return { html: '', lemah: null };
  const rendah = L.reduce((x, y) => bagian(y) < bagian(x) ? y : x), lemah = bagian(rendah) < COMBAT.rekapKuat ? KEMAMPUAN[rendah] : null;
  const html = `<p class="ket">Soal yang benar pada percobaan pertama:</p><ul class="rekap">${L.map(k => `<li><span>${KEMAMPUAN[k].nama}</span><b>${rekap[k].benar} dari ${rekap[k].soal}</b></li>`).join('')}</ul>`;
  return { html: html + `<p class="ket">${lemah ? `Latihan berikutnya: ${lemah.saran}.` : 'Hampir semuanya langsung benar. Hebat!'}</p>`, lemah };
}
const tombolLatih = lemah => lemah ? [['Latih ' + lemah.nama.toLowerCase(), () => { location.search = lemah.tautan; }]] : [];

/* Tingkat di cerita: ditanyakan sekali setiap cerita dibuka, sebelum pertarungan pertama yang bisa kalah. Pilihan terakhir sudah
   terpilih. Ditanyakan lagi saat dibuka kembali supaya siswa tidak terjebak di tingkat yang terlalu sulit. */
let tingkatDipilih = !!COMBAT.tingkat[Q.get('tingkat')];
function pilihTingkat() {
  if (tingkatDipilih) return; tingkatDipilih = true; G.mode = 'cerita';
  let pilihan_ = teksSimpanan.baca(K_TINGKAT); if (!COMBAT.tingkat[pilihan_]) pilihan_ = 'normal';
  const ket = T => `${T.damageMusuh === 1 ? 'damage biasa' : `damage musuh ${T.damageMusuh < 1 ? '−' : '+'}${Math.round(Math.abs(T.damageMusuh - 1) * 100)}%`} · hitung ${Math.round(COMBAT.waktu.tebas * T.waktu)} detik`;
  panel('Pilih tingkat', `<div class="tingkat" role="radiogroup" aria-label="Tingkat">${Object.entries(COMBAT.tingkat).map(([k, T]) => `<button type="button" role="radio" data-t="${k}" aria-checked="${k === pilihan_}">${T.nama}<span>${ket(T)}</span></button>`).join('')}</div><div class="aksi"><button class="play" id="mulaiTingkat" type="button">Mulai bertarung</button></div>` + nenekHtml('Soalnya sama di semua tingkat. Pilih yang nyaman untukmu.', 'menjelaskan'));
  isi.querySelector('.tingkat').onclick = e => { const b = e.target.closest('button'); if (!b) return; pilihan_ = b.dataset.t; for (const c of isi.querySelectorAll('.tingkat button')) c.setAttribute('aria-checked', String(c === b)); };
  return new Promise(r => { $('mulaiTingkat').onclick = () => { TINGKAT = COMBAT.tingkat[pilihan_]; teksSimpanan.tulis(K_TINGKAT, pilihan_); r(); }; });
}

/* Tombol Lewati: latihan dan tutorial kombo. Muat ulang halaman = jalan keluar yang pasti bersih. */
function segarLewati() {
  const b = $('lewati'); b.hidden = !G.tombolLewati; b.textContent = G.tombolLewati === 'kombo' ? 'Lewati tutorial' : 'Lewati latihan';
}
$('lewati').onclick = () => {
  const b = G.tombolLewati; if (!CERITA) { location.href = LOBBY; return; }
  selesaiBagian(b); const q = new URLSearchParams(location.search); q.set('cerita', '1'); if (b === 'kombo') q.set('ringkasan', '1'); location.search = q.toString();
};
function layarAkhir(judul, teks, tombol) {   // tombol: [[teks, fungsi], …]; yang pertama utama
  G.mode = 'akhir'; hud({ sembunyi: true });
  isi.innerHTML = mat(`<div class="selesai"><h2>${judul}</h2><div class="ket">${teks}</div>${tombol.map(([t], i) => `<button class="${i ? 'ganti' : 'play'}" type="button" data-i="${i}">${t}</button>`).join('')}</div>`);
  return new Promise(r => { isi.querySelectorAll('button').forEach(b => { b.onclick = () => r(tombol[+b.dataset.i][1]()); }); });
}
const keLobby = ['Kembali ke lobby', () => { location.href = LOBBY; }];
/* Pertarungan yang bisa kalah: diulang dari awal atau dari titik simpan. */
async function lawan(jalankan, saran) {
  G.tumbang = 0;   // tiap kali tumbang, bantuan Nenek mulai satu tingkat lebih tinggi
  for (let ulang = false;; ulang = true) {
    try { await jalankan(ulang); G.tumbang = 0; return; } catch (e) { if (e !== KALAH) throw e; }
    G.tumbang++;
    const s = G.musuh === 'shaman' && G.simpan !== FASE_MELEE ? ` Kamu mulai lagi dari fase ${G.simpan}.`
      : G.musuh === 'goblin' && G.hpG <= COMBAT.petarung.titikSimpan ? ` Goblin masih terluka: nyawanya mulai dari ${COMBAT.petarung.titikSimpan}.` : '';
    await layarAkhir('Pendekar tumbang', saran + s, [['Coba lagi', () => 0], keLobby]);
  }
}
const SARAN = 'Masukkan titik celah ke x dan y, lalu hitung *nilai a*. Tombol "Tanya Nenek" boleh dipakai kapan saja.';
const MAIN = {
  latihan: async () => { await mainLatihan(); },
  archer: async lanjut => { await lawanArcher({ lanjut }); },
  petarung: async () => { let g1 = false; await lawan(async ulang => { await lawanPetarung({ geser: g1 && !ulang, ulang }); }, SARAN); },
  shaman: async lanjut => {
    let mulai = ['sihir', 'murka'].includes(Q.get('mulai')) ? Q.get('mulai') : FASE_MELEE;
    await lawan(async ulang => { if (ulang) mulai = G.simpan; await lawanShaman({ mulai, geser: lanjut && !ulang }); }, 'Baca kedua akar di lantai, lalu pakai titik yang diketahui untuk menghitung *nilai a*.');
    await adeganCrystal({ nenek: CERITA });
  },
  kombo: async () => { await tutorialKombo(); },
};
const JUDUL = { latihan: 'Latihan selesai!', archer: 'Goblin Archer tumbang!', petarung: 'Goblin Petarung tumbang!', shaman: 'Goblin Shaman tumbang!', kombo: 'ULTIMATE dikuasai!' };

/* Perjalanan tanpa kata di antara pertarungan (bersama/adegan/adegan.js), sekali saja. */
const penghubung = nama => typeof AdeganCerita === 'undefined' ? false : AdeganCerita.penghubung(nama);
async function mulaiCerita() {
  let lanjut = false;
  if (Q.get('ringkasan')) { siapkanHalaman(true); pasangGear(true, ['ungu']); pasangBoneka(6); G.hero.x = 2; await layarAkhir('Ringkasan kombo', `${KARTU_KOMBO()}Crystal penuh di ${COMBAT.kombo.maks}: pilih persamaan, jawab tiga charge, lalu ULTIMATE.`, [['Mengerti', () => 0]]); }
  if (BAGIAN.every(b => simpanan.baca(kunciBagian(b)))) { siapkanHalaman(true); pasangGear(true, ['ungu']); pasangBoneka(6); G.hero.x = 2; const R = layarRekap(); return layarAkhir('Level 1 selesai!', 'Ulangi tiap pertarungan di Mini Games.' + R.html, [keLobby, ...tombolLatih(R.lemah), ['Ulangi cerita Level 1', () => { try { for (const b of [...BAGIAN, 'rekap']) localStorage.removeItem(kunciBagian(b)); Percakapan.lupakan(1); } catch { /* */ } location.search = '?cerita=1'; }]]); }
  for (const b of BAGIAN) {
    if (simpanan.baca(kunciBagian(b))) { lanjut = false; continue; }
    if (b === 'petarung') await penghubung('masukHutan');
    if (b === 'petarung' || b === 'shaman') await pilihTingkat();
    await MAIN[b](lanjut); selesaiBagian(b); lanjut = true;
    if (b === 'latihan') {
      if (!await dialog('Nenek Parabela', 'Kamu siap mencoba lawan sungguhan. Menurutku Goblin Archer di balik pagar cocok untukmu.', { potret: 'ayo', tombol: 'Lawan Goblin Archer', tombol2: 'Ulangi latihan' })) { await MAIN.latihan(); }
      await terimaGear();
    }
    if (b === 'archer') { lanjut = false; if (!await percakapan('archer', 'sesudah')) await dialog('Nenek Parabela', 'Bagus. Pergilah ke hutan, dan suaraku akan menemanimu lewat Origin Stone.', { potret: 'bangga', tombol: 'Berangkat' }); await jalan(XMAKS + 0.8); }
    if (b === 'petarung') pulihkanPendekar();
    if (b === 'petarung') await dialog('Goblin Petarung tumbang!', 'Kamu menemukan nilai a dari titik yang dilewati. Di depan ada shaman, dan nyawamu sudah kupulihkan.', { potret: 'bangga', tombol: 'Lanjut berjalan' });
  }
  await penghubung('keRuin');
  const R = layarRekap(); return layarAkhir('Level 1 selesai!', 'Crystal-mu menyala dan Level 2 menunggu.' + R.html, [keLobby, ...tombolLatih(R.lemah)]);
}
async function mulaiUlang() {
  for (;;) { rekap = {}; await MAIN[LAWAN](false); if (await layarAkhir(JUDUL[LAWAN], 'Angka soalnya berganti setiap kali diulang.' + layarRekap().html, [['Main lagi', () => true], keLobby]) !== true) return; }
}
Object.assign(window.__duel, { lawanPetarung, lawanShaman, lawanArcher, mainLatihan, adeganCrystal, tutorialKombo });
if (!Q.get('uji')) requestAnimationFrame(putar);
(LAWAN ? mulaiUlang() : mulaiCerita()).catch(e => { console.error(e); });
