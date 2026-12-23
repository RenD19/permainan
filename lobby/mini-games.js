/* ===== Menu Mini Games: Replay + Jejak Parabola (mandiri), Co-op + Time Attack (bersama) =====
   Isi menu ada di lobby/daftar-level.js. Panel digambar dengan CSS sampai gambar ChatGPT-nya datang. */
(function () {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const LAMBANG = {   // lambang mode, 28 x 28
    replay: '<path d="M22 8A10.5 10.5 0 1 0 24 17" fill="none" stroke="#d8a840" stroke-width="3"/><path d="M17 9l9 2-1-9z" fill="#d8a840"/><path d="M9 19l9-10" stroke="#e8f0f8" stroke-width="3"/><path d="M8 15l5 5" stroke="#a87048" stroke-width="2"/>',
    jejak: '<path d="M2 25C6-3 22-3 26 25" fill="none" stroke="#d8a840" stroke-width="3"/><g fill="#e8f0f8"><circle cx="5" cy="25" r="2"/><circle cx="11" cy="22" r="2"/><circle cx="17" cy="25" r="2"/><circle cx="23" cy="22" r="2"/></g>',
    coop: '<path d="M2 18A12 13 0 0 1 26 18" fill="none" stroke="#d8a840" stroke-width="3"/><g fill="#e8f0f8"><circle cx="9" cy="12" r="3.5"/><circle cx="19" cy="12" r="3.5"/></g><path d="M4 17h9v9H4z" fill="#c83838"/><path d="M15 17h9v9h-9z" fill="#58d0c0"/>',
    time: '<circle cx="14" cy="16" r="10" fill="#e8f0f8" stroke="#d8a840" stroke-width="3"/><path d="M11 0h6v5h-6z" fill="#d8a840"/><path d="M14 16V10" stroke="#2a2438" stroke-width="2"/><path d="M14 16l5 2" stroke="#c83838" stroke-width="2"/>'
  };
  const lambang = id => { const s = el("span", "mg-lambang"); s.innerHTML = `<svg viewBox="0 0 28 28" shape-rendering="crispEdges" aria-hidden="true">${LAMBANG[id]}</svg>`; return s; };
  let kotak, isi, judul, kembali, halaman = "", asal = null, lv = 1, musuh = null, giliran = 0;
  const pilih = {};   // pilihan terakhir per musuh, selama halaman terbuka

  function bangun() {
    kotak = el("div", "mg"); kotak.hidden = true; kotak.setAttribute("role", "dialog"); kotak.setAttribute("aria-modal", "true"); kotak.setAttribute("aria-labelledby", "mgJudul");
    const p = el("div", "mg-panel"), kp = el("header", "mg-kepala"); kembali = el("button", "mg-kembali", "◀"); kembali.type = "button";
    judul = el("h2"); judul.id = "mgJudul"; isi = el("div", "mg-isi"); kp.append(kembali, judul); p.append(kp, isi); kotak.append(p); document.body.append(kotak);
    kembali.addEventListener("click", mundur);
    kotak.addEventListener("click", e => { if (e.target === kotak) tutup(); });
    document.addEventListener("keydown", e => {
      if (kotak.hidden) return;
      if (e.key === "Escape") mundur();
      if (e.key === "Tab") {   // fokus tetap di dalam menu
        const f = [...kotak.querySelectorAll("button:not([disabled]), a[href]")], a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
      }
    });
  }
  const mundur = () => halaman === "replay" ? beranda() : tutup();
  function tutup() { kotak.hidden = true; if (asal) asal.focus(); }
  function pasang(h, teks) { halaman = h; giliran++; judul.textContent = teks; kembali.setAttribute("aria-label", h === "replay" ? "Kembali ke Mini Games" : "Tutup Mini Games"); isi.innerHTML = ""; isi.className = "mg-isi mg-" + h; return giliran; }

  async function beranda() {
    const siap = await Promise.all(DAFTAR.MODE.flatMap(g => g.isi).map(m => m.id === "replay" || DAFTAR.siap(m)));
    pasang("beranda", "Mini Games"); let i = 0;
    for (const gr of DAFTAR.MODE) {
      const k = el("section", "mg-grup"); k.append(el("h3", null, gr.grup));
      for (const m of gr.isi) {
        const ada = siap[i++], b = el(m.tautan && ada ? "a" : "button", "mg-mode"); if (b.tagName === "A") b.href = m.tautan; else b.type = "button";
        const tx = el("span", "mg-tx"); tx.append(el("b", null, m.nama), el("small", null, ada ? m.ket : "Segera")); b.append(lambang(m.id), tx);
        if (!ada) b.disabled = true; else if (m.id === "replay") b.addEventListener("click", () => replay());
        k.append(b);
      }
      isi.append(k);
    }
    kembali.focus();
  }

  const nilai = m => pilih[m.id] || (pilih[m.id] = Object.fromEntries((m.pilihan || []).map(p => [p.kunci, p.awal])));
  function alamat(m) {
    const q = Object.entries(nilai(m)).filter(([, v]) => v !== "").map(([k, v]) => `${k}=${v}`).join("&");
    return m.tautan + (q ? (m.tautan.includes("?") ? "&" : "?") + q : "");
  }
  async function replay(n) {
    if (n) { lv = n; musuh = null; }
    const M = DAFTAR.MUSUH[lv], ini = pasang("replay", "Replay"), siap = await Promise.all(M.map(DAFTAR.siap)); if (ini !== giliran) return;
    const tab = el("div", "mg-tab"); tab.setAttribute("aria-label", "Level");
    for (const L of DAFTAR.LEVEL) {
      const b = el("button"); b.type = "button"; b.setAttribute("aria-pressed", L.n === lv); const im = el("img"); im.src = `lobby/gambar/lambang-${L.n}.png`; im.alt = "";
      b.append(im, el("span", null, L.label)); b.addEventListener("click", () => { replay(L.n).then(() => isi.querySelector('.mg-tab [aria-pressed="true"]').focus()); }); tab.append(b);
    }
    const badan = el("div", "mg-badan"); isi.append(tab, badan);
    if (!M.length) { badan.append(el("p", "mg-kosong", "Musuh Level " + lv + " belum tersedia.")); return; }
    if (!musuh || !M.includes(musuh)) musuh = M.find((m, i) => siap[i]) || null;
    const kartu = el("div", "mg-kartu"), bawah = el("div", "mg-bawah"); badan.append(kartu, bawah);
    M.forEach((m, i) => {
      const b = el("button", "mg-musuh" + (m.boss ? " boss" : "")); b.type = "button"; b.disabled = !siap[i];
      const im = el("img"); im.src = `lobby/gambar/musuh-${m.id}.png`; im.alt = ""; b.append(im, el("b", null, m.nama));
      const bt = +localStorageAman("permainan.bintang." + m.id) || 0;
      b.append(el("small", null, !siap[i] ? "Segera" : m.bintang ? "★".repeat(bt) + "☆".repeat(3 - bt) : m.tamat() ? "✓ Selesai" : "Belum dicoba"));
      if (m.bintang) b.setAttribute("aria-label", `${m.nama}, ${bt} dari 3 bintang`);
      b.addEventListener("click", () => { musuh = m; pilihan(); }); kartu.append(b);
    });
    function pilihan() {
      [...kartu.children].forEach((b, i) => b.setAttribute("aria-pressed", M[i] === musuh)); bawah.innerHTML = "";
      if (!musuh) { bawah.append(el("p", "mg-kosong", "Pertarungan level ini segera hadir.")); return; }
      const lawan = el("a", "mg-lawan", (/^Latihan/.test(musuh.nama) ? "Mulai " : "Lawan ") + musuh.nama);
      for (const p of musuh.pilihan || []) {
        const r = el("div", "mg-pilihan"); r.setAttribute("role", "group"); r.setAttribute("aria-label", p.nama); r.append(el("span", null, p.nama));
        for (const [v, teks] of p.isi) {
          const b = el("button", null, teks); b.type = "button"; b.setAttribute("aria-pressed", nilai(musuh)[p.kunci] === v);
          b.addEventListener("click", () => { nilai(musuh)[p.kunci] = v; r.querySelectorAll("button").forEach(q => q.setAttribute("aria-pressed", q === b)); lawan.href = alamat(musuh); }); r.append(b);
        }
        bawah.append(r);
      }
      lawan.href = alamat(musuh); bawah.append(lawan);
    }
    pilihan();
  }
  const localStorageAman = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  window.MiniGames = { buka(h) { if (!kotak) bangun(); asal = document.activeElement; kotak.hidden = false; return h === "replay" ? replay() : beranda(); }, get terbuka() { return !!kotak && !kotak.hidden; } };
})();
