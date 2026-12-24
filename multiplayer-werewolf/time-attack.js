/* Layar awal, bingkai tiap pemain, dan hasil Time Attack. Permainannya ada di lomba.js. */
'use strict';
const K_REKOR = 'permainan.timeAttack.werewolf', K_SETEL = K_REKOR + '.setelan';
const bacaJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, tulisJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mode privat */ } };
const waktuTeks = ms => { const d = Math.round(ms / 1000); return `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`; };
const setel = Object.assign({ n: 2, nama: [], tingkat: [] }, bacaJ(K_SETEL, {})); let P = [];
el('tSalah').textContent = MULTI.lomba.tambahanSalah;
/* Papan pintar: 4 arena. Ponsel terlalu sempit untuk lebih dari 2. */
const muatRamai = () => Math.max(innerWidth, innerHeight) >= 1000 && Math.min(innerWidth, innerHeight) >= 600;
const bersih = s => String(s || '').trim().slice(0, 12);
const kunciRekor = (nama, t) => `${nama.toLowerCase()}|${t}`;

function gambarDaftar() {
  const rek = bacaJ(K_REKOR, {});
  el('daftar').innerHTML = MULTI.pemain.slice(0, setel.n).map((p, i) => `<label class="baris"><span style="color:${p.warna}">${p.tanda}</span><input data-i="${i}" maxlength="12" autocomplete="off" placeholder="Pemain ${i + 1}" value="${aman(bersih(setel.nama[i]))}" aria-label="Nama pemain ${i + 1}"><select data-i="${i}" aria-label="Tingkat pemain ${i + 1}">${Object.entries(COMBAT.tingkat).map(([k, v]) => `<option value="${k}" ${(setel.tingkat[i] || 'normal') === k ? 'selected' : ''}>${v.nama}</option>`).join('')}</select></label>`).join('');
  const nama = bersih(setel.nama[0]), r = setel.n === 1 && nama && rek[kunciRekor(nama, setel.tingkat[0] || 'normal')];
  el('info').textContent = r ? `Rekormu ${waktuTeks(r[0])}` : setel.n > 1 ? 'Nama dipakai untuk menyimpan rekor di perangkat ini.' : 'Isi nama untuk menyimpan rekor di perangkat ini.';
}
function layarAwal() {
  el('arena').hidden = true; el('arena').innerHTML = ''; el('keluar').hidden = true; el('akhir').hidden = true; el('awal').hidden = false; el('menu').hidden = false; document.body.dataset.main = '';
  if (!muatRamai()) setel.n = Math.min(2, setel.n);
  pilihanTombol(el('jumlah'), [[1, 'Sendiri'], [2, '2 pemain'], [3, '3 pemain'], [4, '4 pemain']], setel.n, k => { setel.n = +k; gambarDaftar(); });
  el('jumlah').querySelectorAll('button').forEach(b => { b.disabled = +b.dataset.k > 2 && !muatRamai(); }); gambarDaftar();
}
el('daftar').addEventListener('input', e => { const i = +e.target.dataset.i; if (e.target.tagName === 'SELECT') { setel.tingkat[i] = e.target.value; gambarDaftar(); } else setel.nama[i] = e.target.value; });
/* Pemain tanpa nama tetap bisa berlomba, tetapi rekornya tidak disimpan supaya tidak tercampur dengan siswa lain. */
function mulaiLomba() {
  tulisJ(K_SETEL, setel); layarPenuh(); const benih = +QS.get('benih') || Math.floor(Math.random() * 1e9) + 1;
  P = MULTI.pemain.slice(0, setel.n).map((p, i) => ({ ...p, nama: bersih(setel.nama[i]) || `Pemain ${i + 1}`, bernama: !!bersih(setel.nama[i]), tingkat: setel.tingkat[i] || 'normal', siap: false, hasil: null }));
  document.activeElement && document.activeElement.blur(); el('menu').hidden = true; const a = el('arena'); a.hidden = false; a.dataset.n = setel.n; document.body.dataset.main = setel.n > 1 ? 'ramai' : 'sendiri'; a.innerHTML = '';
  P.forEach((p, i) => { const f = document.createElement('iframe'); f.title = `Arena ${p.nama}`; f.src = 'lomba.html?' + new URLSearchParams({ uji: 1, pemain: i, jumlah: setel.n, tingkat: p.tingkat, benih, nama: p.bernama ? p.nama : `P${i + 1}`, ...(QS.get('robot') ? { robot: 1 } : {}) }); a.append(f); p.f = f; });
}
async function hitungMundur() {
  const h = el('hitung'); h.hidden = false; for (const t of ['3', '2', '1', 'Mulai!']) { h.textContent = t; await new Promise(r => setTimeout(r, t === 'Mulai!' ? 350 : 700)); if (t === '1') P.forEach(p => p.f.contentWindow && p.f.contentWindow.postMessage('mulai', '*')); } h.hidden = true;
}
addEventListener('message', e => {
  const p = P.find(q => q.f && q.f.contentWindow === e.source), d = e.data; if (!p || !d || d.dari !== 'lomba') return;
  if (d.jenis === 'siap' && !p.siap) { p.siap = true; if (P.every(q => q.siap)) hitungMundur(); }
  if (d.jenis === 'selesai' && !p.hasil) { p.hasil = { ms: d.ms, ...d.stat }; if (P.every(q => q.hasil)) layarAkhir(); else el('keluar').hidden = false; }
});
function layarAkhir() {
  const rek = bacaJ(K_REKOR, {}), jadi = P.filter(p => p.hasil).sort((a, b) => a.hasil.ms - b.hasil.ms); let naik = null;
  for (const p of jadi) if (p.bernama) { const k = kunciRekor(p.nama, p.tingkat), L = rek[k] || []; p.lama = L[0]; if (L.length && L[0] - p.hasil.ms > (naik ? naik.lama - naik.hasil.ms : 0)) naik = p; rek[k] = [...L, p.hasil.ms].sort((a, b) => a - b).slice(0, MULTI.lomba.simpanRekor); }
  tulisJ(K_REKOR, rek);
  const catatan = p => p.lama == null ? (p.bernama ? 'rekor pertama' : '–') : p.hasil.ms < p.lama ? `rekor baru! Dulu ${waktuTeks(p.lama)}` : `rekor ${waktuTeks(p.lama)}`;
  el('akhir').innerHTML = `<h2>${setel.n > 1 ? 'Hasil lomba' : 'Selesai!'}</h2>${jadi.length > 1 ? `<p class="gelar">${jadi[0].hasil.ms === jadi[1].hasil.ms ? 'Seri di tempat pertama!' : `Tercepat: ${aman(jadi[0].nama)}`}</p>` : ''}${naik ? `<p class="gelar">Peningkatan terbesar: ${aman(naik.nama)}, ${waktuTeks(naik.lama - naik.hasil.ms)} lebih cepat dari rekornya</p>` : ''}
    <table class="hasil"><tr><th>Pemain</th><th>Waktu</th><th>Rekor diri</th><th>Persamaan</th><th>Hitung cepat</th></tr>${jadi.map(p => { const h = p.hasil, n = h.persamaanBenar + h.persamaanSalah; return `<tr><td><span style="color:${p.warna}">${p.tanda}</span> ${aman(p.nama)}<br><small>${COMBAT.tingkat[p.tingkat].nama}</small></td><td><b>${waktuTeks(h.ms)}</b></td><td>${catatan(p)}</td><td>${h.persamaanBenar} dari ${n}${h.persamaanSalah ? `<br><small>${h.diperbaiki} diperbaiki</small>` : ''}</td><td>${h.hitungBenar} dari ${h.hitungBenar + h.hitungSalah}</td></tr>`; }).join('')}</table>
    ${jadi.length < P.length ? '<p class="ket">Pemain yang belum selesai tidak ditampilkan.</p>' : ''}<div class="tombol"><button class="play" id="lagi" type="button">Lomba lagi</button><button class="linkbtn" id="ubah" type="button">Ubah pemain</button></div>`;
  el('arena').hidden = true; el('arena').innerHTML = ''; el('keluar').hidden = true; el('awal').hidden = true; el('akhir').hidden = false; el('menu').hidden = false; document.body.dataset.main = '';
  el('lagi').onclick = mulaiLomba; el('ubah').onclick = layarAwal;
}
el('mulai').onclick = mulaiLomba; el('keluar').onclick = layarAkhir;
layarAwal(); addEventListener('resize', () => { if (!el('awal').hidden && !el('menu').hidden && document.activeElement.tagName !== 'INPUT') layarAwal(); });
