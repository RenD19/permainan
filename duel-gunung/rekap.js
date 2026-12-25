/* Penutup Level 3: rekap belajar di layar menang, dan pilihan tingkat di cerita. Susunannya sama dengan Level 1 (duel-pertama/alur.js). */
'use strict';
const CERITA = Q.get('cerita') === '1' && !Q.get('musuh') && !Q.get('lawan'), K_REKAP = 'permainan.duel.rekap.gunung', K_TINGKAT = 'permainan.duel.tingkat';   // tingkat terakhir dipakai bersama dengan Level 1

/* Rekap: soal yang benar pada percobaan pertama, per kemampuan. Di cerita ikut disimpan, jadi bisa dilanjutkan setelah halaman ditutup. */
const KEMAMPUAN = {
  puncak: { nama: 'Membaca puncak', lawan: 'hawk' },
  a:      { nama: 'Menghitung nilai a', lawan: 'griffin' },
  sumbu:  { nama: 'Sumbu simetri', lawan: 'griffin' },
  titik:  { nama: 'Mencari x dari y', lawan: 'wyvern' },
};
let rekap = {};
function catatRekap(k, benar) { const r = rekap[k] || (rekap[k] = { benar: 0, soal: 0 }); r.soal++; if (benar) r.benar++; if (CERITA) tulis(K_REKAP, JSON.stringify(rekap)); }
function mulaiRekap(lanjut) { rekap = {}; if (lanjut && CERITA) try { rekap = JSON.parse(baca(K_REKAP)) || {}; } catch { /* simpanan rusak: mulai dari kosong */ } }
function layarRekap() {   // { html, saran, lemah }: lemah = kemampuan yang paling perlu dilatih, atau null
  const L = Object.keys(KEMAMPUAN).filter(k => rekap[k] && rekap[k].soal), bagian = k => rekap[k].benar / rekap[k].soal; if (!L.length) return { html: '', saran: '', lemah: null };
  const rendah = L.reduce((x, y) => bagian(y) < bagian(x) ? y : x), lemah = bagian(rendah) < COMBAT.rekapKuat ? KEMAMPUAN[rendah] : null;
  return { lemah, html: `<p class="ket">Benar pada percobaan pertama:</p><ul class="rekap">${L.map(k => `<li><span>${KEMAMPUAN[k].nama}</span><b>${rekap[k].benar} dari ${rekap[k].soal}</b></li>`).join('')}</ul>`, saran: `<p class="ket">${lemah ? `Latihan berikutnya: ${lemah.nama.toLowerCase()}, melawan ${COMBAT.musuh[lemah.lawan].nama}.` : 'Hampir semuanya langsung benar. Hebat!'}</p>` };
}

/* Tingkat di cerita: ditanyakan sekali setiap cerita dibuka. Pilihan terakhir sudah terpilih. */
function pilihTingkat() {
  let k = baca(K_TINGKAT); if (!COMBAT.tingkat[k]) k = 'normal'; const W = COMBAT.serangan.featherVolley.waktu;
  const ket = T => `${T.damageMusuh === 1 ? 'damage biasa' : `damage musuh ${T.damageMusuh < 1 ? '−' : '+'}${Math.round(Math.abs(T.damageMusuh - 1) * 100)}%`}, hitung ${Math.round(W * T.waktu)} detik`;
  kartu(`<h2>Pilih tingkat</h2><p class="ket">Soalnya sama di semua tingkat. Pilih yang nyaman untukmu.</p><div class="tingkat lebar3" role="radiogroup" aria-label="Tingkat kesulitan">${Object.entries(COMBAT.tingkat).map(([n, v]) => `<button type="button" role="radio" data-k="${n}" aria-checked="${n === k}">${v.nama}<small>${ket(v)}</small></button>`).join('')}</div><button class="play" id="mulaiTingkat" type="button">Mulai bertarung</button>`);
  isi.querySelector('.tingkat').onclick = e => { const b = e.target.closest('button'); if (!b) return; k = b.dataset.k; isi.querySelectorAll('.tingkat button').forEach(q => q.setAttribute('aria-checked', q === b)); };
  return new Promise(r => { $('mulaiTingkat').onclick = () => { G.tingkat = COMBAT.tingkat[k]; tulis(K_TINGKAT, k); r(); }; });
}
