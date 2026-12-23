/* Bagian kecil yang sama di Co-op dan Time Attack: tombol kembali, pilihan tombol, layar penuh. */
'use strict';
const el = id => document.getElementById(id), QS = new URLSearchParams(location.search);
const aman = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/* ?kembali= hanya menerima alamat di situs yang sama. */
function alamatKembali() { try { const u = new URL(QS.get('kembali') || '../index.html', location.href); if (u.protocol === location.protocol && u.host === location.host) return u.href; } catch (e) { /* alamat rusak */ } return '../index.html'; }
document.querySelectorAll('a[data-kembali]').forEach(a => { a.href = alamatKembali(); });
/* Sekelompok tombol pilihan. nilai: [[kunci, tulisan]] */
function pilihanTombol(wadah, nilai, awal, saat) {
  wadah.innerHTML = nilai.map(([k, t]) => `<button type="button" role="radio" data-k="${k}" aria-checked="${String(k) === String(awal)}">${t}</button>`).join('');
  wadah.onclick = e => { const b = e.target.closest('button'); if (!b) return; wadah.querySelectorAll('button').forEach(q => q.setAttribute('aria-checked', q === b)); saat(b.dataset.k); };
}
/* Ponsel: minta layar penuh supaya bilah browser tidak memotong panel. Ditolak browser = tetap jalan. */
function layarPenuh() { const d = document.documentElement; if (Math.min(innerWidth, innerHeight) < 520 && d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen().catch(() => {}); }
