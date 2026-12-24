/* ===== Menu Mini Games: Replay + Jejak Parabola + Parabola Puzzle + Dive Puzzle (mandiri), Co-op + Time Attack (bersama) =====
   Isi menu ada di lobby/daftar-level.js. Bingkai, tombol, dan lambang: lobby/gambar/mg-*.png. */
(function () {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const gambar = (n, c) => { const i = el("img", c); i.src = `lobby/gambar/mg-${n}.png`; i.alt = ""; return i; };
  const kunci = () => { const i = gambar("", "mg-kunci"); i.src = "lobby/gambar/gembok.png"; return i; };
  let kotak, isi, judul, kembali, halaman = "", asal = null, lv = 1, musuh = null, giliran = 0;
  const pilih = {};   // pilihan terakhir per musuh, selama halaman terbuka

  function bangun() {
    kotak = el("div", "mg"); kotak.hidden = true; kotak.setAttribute("role", "dialog"); kotak.setAttribute("aria-modal", "true"); kotak.setAttribute("aria-labelledby", "mgJudul");
    const p = el("div", "mg-panel"), kp = el("header", "mg-kepala"); kembali = el("button", "mg-kembali"); kembali.type = "button"; kembali.append(gambar("kembali"));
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
        const tx = el("span", "mg-tx"); tx.append(el("b", null, m.nama), el("small", null, ada ? m.ket : "Segera")); b.append(gambar(m.id, "mg-lambang"), tx); if (!ada) b.append(kunci());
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
      b.append(im, el("span", null, L.label)); if (!Lobby.terbuka(L.n)) { b.classList.add("terkunci"); b.setAttribute("aria-label", L.label + ", terkunci"); } b.addEventListener("click", () => { replay(L.n).then(() => isi.querySelector('.mg-tab [aria-pressed="true"]').focus()); }); tab.append(b);
    }
    const badan = el("div", "mg-badan"); isi.append(tab, badan);
    if (!Lobby.terbuka(lv)) { const im = kunci(); badan.append(im, el("p", "mg-kosong", `Selesaikan Level ${lv - 1} dulu untuk membuka musuh Level ${lv}.`)); return; }
    if (!M.length) {   // level dengan menu lawannya sendiri
      const L = DAFTAR.LEVEL[lv - 1]; badan.append(el("p", "mg-kosong", L.tautan ? `Lawan ${L.label} diulang dari menu ${L.judul}.` : `Musuh ${L.label} belum tersedia.`));
      if (L.tautan) { const a = el("a", "mg-lawan", "Buka " + L.label); a.href = L.tautan; badan.append(a); }
      return;
    }
    if (!musuh || !M.includes(musuh)) musuh = M.find((m, i) => siap[i]) || null;
    const kartu = el("div", "mg-kartu"), bawah = el("div", "mg-bawah"); badan.append(kartu, bawah);
    M.forEach((m, i) => {
      const b = el("button", "mg-musuh" + (m.boss ? " boss" : "")); b.type = "button"; b.disabled = !siap[i];
      const im = el("img"); im.src = `lobby/gambar/musuh-${m.id}.png`; im.alt = ""; b.append(im, el("b", null, m.nama));
      const bt = +localStorageAman("permainan.bintang." + m.id) || 0;
      const ket = el("small"); b.append(ket);
      if (!siap[i]) { ket.textContent = "Segera"; b.append(kunci()); }
      else if (m.bintang) for (let k = 1; k < 4; k++) ket.append(gambar(k <= bt ? "bintang" : "bintang-abu"));
      else ket.textContent = m.tamat() ? "✓ Selesai" : "\u00a0";
      if (m.boss) b.append(gambar("mahkota", "mg-mahkota"));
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
