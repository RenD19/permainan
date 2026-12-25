/* ===== Pilihan bahasa: Indonesia (bawaan) atau Inggris =====
   Pasang di <head> sebelum skrip lain:
     <script src="../bersama/bahasa/bahasa.js" data-kamus="umum level1"></script>
   data-kamus: berkas kamus di folder ini (umum → kamus-umum.js), hanya dimuat saat bahasa Inggris.
   - Pilihan disimpan di localStorage 'permainan.bahasa' = "id" | "en". ?bahasa=en | id di alamat menimpanya tanpa menyimpan.
   - Teks di kode permainan tetap ditulis dalam bahasa Indonesia. Saat bahasa Inggris, teks diterjemahkan ketika
     dipasang ke halaman (innerHTML, textContent, append, atribut) atau digambar di canvas, jadi kode level tidak perlu diubah.
     Saat bahasa Indonesia, modul ini tidak menyentuh apa pun.
   - Elemen dengan translate="no" (dan isinya) dilewati.
   - Teks yang belum ada di kamus tetap berbahasa Indonesia dan dicatat di Bahasa.belum.
   Bentuk kamus dan cara memeriksanya: README.md. */
(function () {
  const skrip = document.currentScript, Q = new URLSearchParams(location.search), KUNCI = 'permainan.bahasa';
  const baca = () => { try { return localStorage.getItem(KUNCI); } catch (e) { return null; } };
  const kode = (Q.get('bahasa') || baca()) === 'en' ? 'en' : 'id';
  const pasti = new Map(), pola = [], ingatan = new Map(), belum = new Set();

  function kamus(isi) {
    for (const [asal, hasil] of Object.entries(isi)) {
      if (!/\{n?\d\}/.test(asal)) { pasti.set(asal, hasil); continue; }
      const urut = [], potong = asal.split(/\{(n?\d)\}/), tetap = potong.filter((_, i) => i % 2 === 0);
      const re = potong.map((p, i) => i % 2 === 0 ? p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : (urut.push(p), p[0] === 'n' ? '((?:<[^>]+>)*[−-]?[\\d][\\d.,/]*(?:<[^>]+>)*)' : '(.+?)')).join('');
      pola.push({ re: new RegExp('^' + re + '$'), tetap, urut, hasil, kutip: asal.includes('“{'), bobot: tetap.join('').length });
    }
    pola.sort((a, b) => b.bobot - a.bobot); ingatan.clear();
  }

  /* ---------- Menerjemahkan satu potong teks ---------- */
  const berhuruf = s => /[A-Za-z]{2}/.test(s.replace(/<[^>]*>|&\w+;/g, ''));
  /* 0,5 → 0.5, (1,5; 2) → (1.5, 2), dan 12 : 3 → 12 ÷ 3, hanya di luar tag HTML. */
  const angka = s => s.replace(/(<[^>]*>)|(\d),(?=\d|$)|(\([^()<>;]*);|(?<=[\d)]) : (?=[(\d−-])/g, (m, tag, d, buka) => tag || (d ? d + '.' : buka ? angka(buka) + ',' : ' ÷ '));
  function cocok(s) {
    if (pasti.has(s)) return pasti.get(s);
    for (const p of pola) {
      let di = 0; if (!s.startsWith(p.tetap[0]) || !s.endsWith(p.tetap[p.tetap.length - 1])) continue;
      if (!p.tetap.every(t => (di = s.indexOf(t, di)) >= 0 && (di += t.length, true))) continue;
      const m = p.re.exec(s); if (!m || !p.kutip && m.slice(1).some(x => /[.!?…]\s+\S/.test(x))) continue;   // isian tidak boleh melewati batas kalimat, kecuali kutipan
      const isi = {}; p.urut.forEach((n, i) => { isi[n] = potong(m[i + 1]); });
      return p.hasil.replace(/\{(n?\d)\}/g, (_, n) => isi[n]);
    }
    return null;
  }
  /* Urutan: utuh → deretan kalimat → bagian yang dipisah " · " → kepala dan isi "…: …" → teks di antara tag. */
  function potong(s) {
    const [, awal, inti, akhir] = /^(\s*(?:[✓▶◀↶⏸★]+\s+)?)([\s\S]*?)(\s*)$/.exec(s);
    if (!inti || !berhuruf(inti)) return inti === ',' ? awal + '.' + akhir : angka(s);
    const t = cocok(inti); if (t != null) return awal + t + akhir;
    const K = inti.split(/(?<=[.!?…”])\s+(?=\S)/);
    if (K.length > 1) {
      const L = []; let ada = false;
      for (let i = 0; i < K.length;) {
        let j = K.length, h = null; if (i === 0) j--;
        for (; j > i; j--) if ((h = cocok(K.slice(i, j).join(' '))) != null) break;
        if (h != null) { L.push(h); ada = true; i = j; } else L.push(null, K[i++]);
      }
      if (ada) return awal + L.map((h, i) => h === null ? null : L[i - 1] === null ? potong(h) : h).filter(h => h !== null).join(' ') + akhir;
    }
    if (inti.includes(' · ')) return awal + inti.split(' · ').map(potong).join(' · ') + akhir;
    const td = /^([^<>:]*[A-Za-z][^<>:]*): (.+)$/.exec(inti); if (td) return awal + potong(td[1]) + ': ' + potong(td[2]) + akhir;
    if (/<[^>]+>/.test(inti)) return awal + inti.split(/(<[^>]+>)/).map((p, i) => i % 2 ? p : p && potong(p)).join('') + akhir;
    belum.add(inti); return angka(s);
  }

  /* ---------- HTML: tiap blok diterjemahkan sendiri, tag sebaris ikut dalam kalimat ---------- */
  const BLOK = /(<!--[\s\S]*?-->|<(?:style|script)\b[\s\S]*?<\/(?:style|script)>|<\/?(?:p|div|button|h[1-6]|small|li|ul|ol|table|thead|tbody|tr|td|th|br|section|article|header|label|select|option|a|img|input|textarea|nav|svg|canvas|hr)\b[^>]*>)/i;
  const ATRIBUT = /(\s(?:aria-label|title|placeholder|alt)=")([^"]+)(")/g;
  const VAR = /<i class="v">([a-z])<\/i>/g;   // variabel miring (Level 4) dilepas dulu supaya kalimatnya utuh
  const CARI = /<b class="cari">(.*?)<\/b>/g;   // hal yang dicari (bersama/cari.js) kembali menjadi *…* supaya cocok dengan kamus, lalu ditandai lagi
  function teks(s) {
    let h = ingatan.get(s); if (h != null) return h;
    let t = s.replace(/\u2060/g, '').replace(/\u00a0(?=\S)/g, ' '); const nb = t !== s, miring = VAR.test(t); VAR.lastIndex = 0; if (miring) t = t.replace(VAR, '$1'); t = t.replace(CARI, '*$1*');
    h = t.split(BLOK).map((p, i) => i % 2 || !p ? p : potong(p)).join('');
    if (/</.test(h)) h = h.replace(ATRIBUT, (_, a, isi, z) => a + potong(isi) + z);
    if (miring) h = h.replace(/(<[^>]*>)|(?<![A-Za-z])[xy](?![A-Za-z])/g, (m, tag) => tag || `<i class="v">${m}</i>`);
    h = h.replace(/(?<![\d.,−-])1 (unit|step|player|time|attack|swoop|hint)s\b/g, '1 $1');
    if (window.tandaiCari) h = tandaiCari(h);
    if (nb) h = h.replace(/\b([a-z]) = /g, '$1\u00a0=\u00a0').replace(/(?<=[\d)]|<\/span>) ([·:÷+−=]) (?=[(\d−?]|<span class="pc")/g, '\u00a0$1\u00a0').replace(/−(?=<span class="pc")/g, '−\u2060');
    if (ingatan.size > 4000) ingatan.clear();
    ingatan.set(s, h); return h;
  }
  const t = s => kode === 'en' && typeof s === 'string' && /[A-Za-z]{2}|\d,|;|^,$|\d\)? : /.test(s) ? teks(s) : s;
  /* Teks biasa (bukan HTML): tanda < dan & dijaga supaya tidak dibaca sebagai tag. */
  const polos = s => typeof s === 'string' && /[<&]/.test(s) ? s : t(s);

  /* ---------- Pemasangan ---------- */
  const lewati = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !!e && (/^(STYLE|SCRIPT)$/.test(e.tagName) || !!e.closest('[translate="no"]')); };
  function pasang() {
    const bungkus = (P, nama, ubah) => {
      const d = Object.getOwnPropertyDescriptor(P, nama);
      Object.defineProperty(P, nama, { ...d, set(v) { d.set.call(this, v == null || lewati(this) ? v : ubah(String(v))); } });
    };
    bungkus(Element.prototype, 'innerHTML', t);
    bungkus(Node.prototype, 'textContent', polos);
    bungkus(HTMLElement.prototype, 'title', polos); bungkus(HTMLInputElement.prototype, 'placeholder', polos);
    for (const n of ['append', 'prepend', 'replaceChildren']) {
      const asli = Element.prototype[n]; Element.prototype[n] = function (...L) { return asli.apply(this, L.map(x => typeof x === 'string' && !lewati(this) ? polos(x) : x)); };
    }
    const setA = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (n, v) { return setA.call(this, n, /^(aria-label|title|placeholder|alt)$/.test(n) && !lewati(this) ? polos(String(v)) : v); };
    const C = CanvasRenderingContext2D.prototype;
    for (const n of ['fillText', 'strokeText', 'measureText']) { const asli = C[n]; C[n] = function (s, ...L) { return asli.call(this, polos(String(s)), ...L); }; }

    /* Isi halaman yang ditulis langsung di HTML, diterjemahkan selagi halaman dibaca. Pembaca HTML menambah simpul satu per satu, jadi anaknya tidak ditelusuri lagi. */
    const isiTeks = Object.getOwnPropertyDescriptor(CharacterData.prototype, 'data');
    const statis = n => {
      if (n.nodeType === 3) { if (!lewati(n)) { const v = n.data, h = polos(v); if (h !== v) isiTeks.set.call(n, h); } return; }
      if (n.nodeType !== 1 || lewati(n)) return;
      for (const a of ['aria-label', 'title', 'placeholder', 'alt']) if (n.hasAttribute(a)) n.setAttribute(a, n.getAttribute(a));
    };
    const mata = new MutationObserver(L => L.forEach(r => r.addedNodes.forEach(statis)));
    mata.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', () => mata.disconnect());
  }

  window.Bahasa = {
    kode, t, kamus, belum,
    /** Menyimpan pilihan lalu memuat ulang halaman. */
    pilih(k) {
      try { localStorage.setItem(KUNCI, k === 'en' ? 'en' : 'id'); } catch (e) {}
      const u = new URL(location.href); u.searchParams.delete('bahasa'); location.replace(u);
    }
  };
  document.documentElement.lang = kode;
  if (kode !== 'en') return;
  const folder = skrip.src.replace(/[^/]*$/, '');
  for (const n of (skrip.dataset.kamus || 'umum').split(' ')) document.write(`<script src="${folder}kamus-${n}.js"><\/script>`);
  pasang();
})();
