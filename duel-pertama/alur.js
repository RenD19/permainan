/* =====================================================================
   ALUR LEVEL 1 · urutan cerita, alamat, kemajuan
   ---------------------------------------------------------------------
   index.html?cerita=1            cerita, lanjut dari bagian yang belum selesai
   index.html?lawan=latihan|archer|petarung|shaman|kombo   ulang (Mini Games),
                                  tidak mengubah kemajuan
     &mulai=sihir|murka           shaman langsung dari fase itu (guru)
   &tingkat=mudah|normal|sulit    pengali di angka-combat.js
   Kemajuan (localStorage): permainan.duel.<bagian> = '1' dan
   permainan.selesai.level1 = '1' setelah shaman kalah di cerita.
   ===================================================================== */
'use strict';
const BAGIAN = ['latihan', 'archer', 'petarung', 'shaman', 'kombo'];
const simpanan = { baca: k => { try { return localStorage.getItem(k) === '1'; } catch { return false; } }, tulis: k => { try { localStorage.setItem(k, '1'); } catch { /* penyimpanan dimatikan */ } } };
const kunciBagian = b => 'permainan.duel.' + b;
const LAWAN = BAGIAN.includes(Q.get('lawan')) ? Q.get('lawan') : null, CERITA = !LAWAN;
const LOBBY = '../index.html';
function selesaiBagian(b) { if (!CERITA) return; simpanan.tulis(kunciBagian(b)); if (b === 'shaman') simpanan.tulis('permainan.selesai.level1'); }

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
  isi.innerHTML = `<div class="selesai"><h2>${judul}</h2><div class="ket">${teks}</div>${tombol.map(([t], i) => `<button class="${i ? 'ganti' : 'play'}" type="button" data-i="${i}">${t}</button>`).join('')}</div>`;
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
const SARAN = 'Masukkan titik celah ke x dan y, lalu hitung a. Tombol "Tanya Nenek" boleh dipakai kapan saja.';
const MAIN = {
  latihan: async () => { await mainLatihan(); },
  archer: async lanjut => { await lawanArcher({ lanjut }); },
  petarung: async () => { let g1 = false; await lawan(async ulang => { await lawanPetarung({ geser: g1 && !ulang, ulang }); }, SARAN); },
  shaman: async lanjut => {
    let mulai = ['sihir', 'murka'].includes(Q.get('mulai')) ? Q.get('mulai') : FASE_MELEE;
    await lawan(async ulang => { if (ulang) mulai = G.simpan; await lawanShaman({ mulai, geser: lanjut && !ulang }); }, 'Baca kedua akar di lantai, lalu pakai titik yang diketahui untuk menghitung a.');
    await adeganCrystal({ nenek: CERITA });
  },
  kombo: async () => { await tutorialKombo(); },
};
const JUDUL = { latihan: 'Latihan selesai!', archer: 'Goblin Archer tumbang!', petarung: 'Goblin Petarung tumbang!', shaman: 'Goblin Shaman tumbang!', kombo: 'ULTIMATE dikuasai!' };

async function mulaiCerita() {
  let lanjut = false;
  if (Q.get('ringkasan')) { siapkanHalaman(true); pasangGear(true, ['ungu']); pasangBoneka(6); G.hero.x = 2; await layarAkhir('Ringkasan kombo', `${KARTU_KOMBO()}Crystal penuh di ${COMBAT.kombo.maks}: pilih persamaan, jawab tiga charge, lalu ULTIMATE.`, [['Mengerti', () => 0]]); }
  if (BAGIAN.every(b => simpanan.baca(kunciBagian(b)))) { siapkanHalaman(true); pasangGear(true, ['ungu']); pasangBoneka(6); G.hero.x = 2; return layarAkhir('Level 1 selesai!', 'Kamu bisa mengulang tiap pertarungan lewat Mini Games di lobby.', [keLobby, ['Ulangi cerita Level 1', () => { try { for (const b of BAGIAN) localStorage.removeItem(kunciBagian(b)); } catch { /* */ } location.search = '?cerita=1'; }]]); }
  for (const b of BAGIAN) {
    if (simpanan.baca(kunciBagian(b))) { lanjut = false; continue; }
    await MAIN[b](lanjut); selesaiBagian(b); lanjut = true;
    if (b === 'latihan') {
      if (!await dialog('Nenek Parabela', 'Kamu siap mencoba lawan sungguhan. Menurutku Goblin Archer di balik pagar cocok untukmu.', { potret: 'ayo', tombol: 'Lawan Goblin Archer', tombol2: 'Ulangi latihan' })) { await MAIN.latihan(); }
      await terimaGear();
    }
    if (b === 'archer') { lanjut = false; await dialog('Nenek Parabela', 'Bagus. Pergilah ke hutan, dan suaraku akan menemanimu lewat Origin Stone.', { potret: 'bangga', tombol: 'Berangkat' }); await jalan(XMAKS + 0.8); }
    if (b === 'petarung') pulihkanPendekar();
    if (b === 'petarung') await dialog('Goblin Petarung tumbang!', 'Kamu menemukan a dari titik yang dilewati. Di depan ada shaman, dan nyawamu sudah kupulihkan.', { potret: 'bangga', tombol: 'Lanjut berjalan' });
  }
  return layarAkhir('Level 1 selesai!', 'Kamu bisa membaca akar, menghitung a, dan menyimpan energi kombo di crystal. Level 2 menunggu.', [keLobby]);
}
async function mulaiUlang() {
  for (;;) { await MAIN[LAWAN](false); if (await layarAkhir(JUDUL[LAWAN], 'Angka soalnya berganti setiap kali diulang.', [['Main lagi', () => true], keLobby]) !== true) return; }
}
Object.assign(window.__duel, { lawanPetarung, lawanShaman, lawanArcher, mainLatihan, adeganCrystal, tutorialKombo });
if (!Q.get('uji')) requestAnimationFrame(putar);
(LAWAN ? mulaiUlang() : mulaiCerita()).catch(e => { console.error(e); });
