/* ===== Bagian bersama lobby: kemajuan, rune, dan senjata =====
   - Kemajuan: localStorage 'permainan.selesai.<id>' (sama dengan index.html sekarang). Rune = level selesai,
     jadi tidak ada kunci penyimpanan baru.
   - Uji tampilan: ?rune=0..5 mensimulasikan jumlah level selesai berurutan (tidak menulis apa pun).
   - Senjata: pedang selalu; busur terbuka setelah Level 2 (gudang senjata kobold); tongkat sihir setelah
     Level 3 (peristiwa arcana di puncak). Pilihan disimpan di 'permainan.karakter' dengan id karakter yang
     sudah dipakai game (petualang, rimba, penyihir, putri_pedang, putri_busur, putri_sihir).
   - ?gaya=a|b|c mengganti gaya rune (Prasasti / Kristal / Keping Codex). */
(function () {
  const Q = new URLSearchParams(location.search);
  const SIM = Q.has("rune") ? Math.max(0, Math.min(5, +Q.get("rune") || 0)) : null;

  const LEVELS = [DAFTAR.TUTORIAL, ...DAFTAR.LEVEL];   // isi: lobby/daftar-level.js
  const urut = LEVELS.map(l => l.id);
  function selesai(id) {
    if (SIM != null) return urut.indexOf(id) < SIM ? (id === "tutorial" ? "24" : "1") : null;
    try { return localStorage.getItem("permainan.selesai." + id); } catch (e) { return null; }
  }
  const punyaRune = id => selesai(id) != null;

  /* ---------- Senjata ---------- */
  const SENJATA = [
    { id: "pedang", nama: "Pedang", pendek: "Pedang", kelas: "Jarak dekat", info: "Lompat dengan fungsi kuadrat, tebas dengan hitung cepat.", kunci: null },
    { id: "busur", nama: "Busur", pendek: "Busur", kelas: "Jarak jauh", info: "Hindar dengan hitung cepat, bidik dengan fungsi kuadrat.", kunci: "level2",
      syarat: "Selesaikan Level 2", cerita: "Busur Rimba tersimpan di gudang senjata kobold." },
    { id: "tongkat", nama: "Tongkat sihir", pendek: "Tongkat", kelas: "Jarak jauh", info: "Isi energi dengan hitung cepat, lepas bola sihir mengikuti fungsi.", kunci: "level3",
      syarat: "Selesaikan Level 3", cerita: "Sihir dipelajari setelah menyaksikan peristiwa arcana di puncak." }
  ];
  const KAR = { laki: { pedang: "petualang", busur: "rimba", tongkat: "penyihir" }, putri: { pedang: "putri_pedang", busur: "putri_busur", tongkat: "putri_sihir" } };
  const terbuka = s => !s.kunci || punyaRune(s.kunci);
  let pilihan = { gender: "laki", senjata: "pedang" };
  try {
    const k = localStorage.getItem("permainan.karakter");
    for (const g in KAR) for (const s in KAR[g]) if (KAR[g][s] === k) pilihan = { gender: g, senjata: s };
  } catch (e) {}
  if (!terbuka(SENJATA.find(s => s.id === pilihan.senjata))) pilihan.senjata = "pedang";
  const dengar = [];
  function pilih(ubah) {
    pilihan = { ...pilihan, ...ubah };
    if (SIM == null) try { localStorage.setItem("permainan.karakter", KAR[pilihan.gender][pilihan.senjata]); } catch (e) {}
    dengar.forEach(f => f(pilihan));
  }
  const spriteFrames = {};
  for (const k in (window.SPRITE_SENJATA || {})) {
    spriteFrames[k] = {};
    for (const a in SPRITE_SENJATA[k]) spriteFrames[k][a] = SPRITE_SENJATA[k][a].map(src => { const i = new Image(); i.src = src; return i; });
  }
  const sprite = (anim, p) => { p = p || pilihan; const s = spriteFrames[p.gender + "_" + p.senjata]; return s ? s[anim] : []; };

  /* Ikon senjata 16x16 */
  function ikonSenjata(id, kunci) {
    const c = document.createElement("canvas"); c.width = c.height = 16; const g = c.getContext("2d");
    const px = (x, y, col) => { g.fillStyle = kunci ? "#3d5a60" : col; g.fillRect(x, y, 1, 1); };
    if (id === "pedang") {
      for (let i = 0; i < 9; i++) { px(4 + i, 11 - i, "#e6ecf6"); px(5 + i, 11 - i, "#9aa6bf"); }
      px(13, 2, "#ffffff"); [[3, 10], [4, 11], [5, 12], [6, 13]].forEach(([x, y]) => px(x, y, "#e8c040"));
      [[3, 12], [2, 13], [1, 14]].forEach(([x, y]) => px(x, y, "#8a5230"));
    } else if (id === "busur") {
      for (let y = 1; y < 15; y++) { const x = Math.round(5 + 5 * Math.sin((y - 1) / 13 * Math.PI)); px(x, y, "#8a5230"); px(x + 1, y, "#5a321e"); }
      for (let y = 2; y < 14; y++) px(5, y, "#f0e8d2");
      for (let x = 2; x < 14; x++) px(x, 8, "#c8c0a8"); px(13, 8, "#e6ecf6"); px(12, 7, "#e6ecf6"); px(12, 9, "#e6ecf6"); px(2, 7, "#e8c040"); px(2, 9, "#e8c040");
    } else {
      for (let i = 0; i < 10; i++) px(3 + i, 14 - i, i % 3 ? "#8a5230" : "#5a321e");
      [[11, 2], [12, 2], [13, 3], [13, 4], [12, 5], [11, 5], [10, 4], [10, 3]].forEach(([x, y]) => px(x, y, "#78d2ff"));
      [[11, 3], [12, 3], [11, 4], [12, 4]].forEach(([x, y]) => px(x, y, "#dcf8ff"));
    }
    return c;
  }

  /* ---------- Rune ---------- */
  const GAYA_URL = (Q.get("gaya") || "").toLowerCase();
  const gayaRune = def => ["a", "b", "c"].includes(GAYA_URL) ? GAYA_URL : def;
  function kanvasRune(id, gaya, opsi) {
    const c = RuneArt.render(id, gaya, Object.assign({ terkunci: !punyaRune(id) }, opsi || {}));
    c.className = "rune-kanvas"; return c;
  }

  /* Popup detail rune: ide kunci level itu, atau petunjuk netral bila belum ditemukan. */
  let pop;
  function detailRune(id, gaya) {
    const R = RuneArt.RUNES[RuneArt.IDX[id]], L = LEVELS.find(l => l.id === id), ada = punyaRune(id);
    if (!pop) {
      pop = document.createElement("div"); pop.className = "rune-pop"; pop.setAttribute("role", "dialog");
      pop.addEventListener("click", e => { if (e.target === pop || e.target.closest(".tutup")) pop.hidden = true; });
      document.addEventListener("keydown", e => { if (e.key === "Escape" && pop) pop.hidden = true; });
      document.body.append(pop);
    }
    pop.innerHTML = "";
    const box = document.createElement("div"); box.className = "rune-pop-box"; box.style.setProperty("--rw", R.w.m);
    const gb = kanvasRune(id, gaya, { kilau: null });
    const t = document.createElement("div");
    t.innerHTML = ada
      ? `<b class="nm">${R.nama}</b><small>${R.sebutan} · dari ${R.dari}</small><p>${R.ide}</p><code>${R.rumus}</code>`
      : `<b class="nm">Rune belum ditemukan</b><small>${L.label} · ${L.tempat}</small><p>${L.tautan ? "Selesaikan " + L.judul + " untuk membawanya pulang." : "Tempat ini belum terbuka."}</p>`;
    const x = document.createElement("button"); x.className = "tutup play"; x.type = "button"; x.textContent = "Tutup";
    t.append(x); box.append(gb, t); pop.append(box); pop.hidden = false; x.focus();
  }

  /* Pemilih senjata (dipakai opsi A dan C; opsi B punya tata letak sendiri tetapi memakai tombol yang sama). */
  function pemilihSenjata(el, opsi) {
    opsi = opsi || {};
    function gambar() {
      el.innerHTML = "";
      SENJATA.forEach(s => {
        const b = document.createElement("button"); b.type = "button"; b.className = "senj" + (pilihan.senjata === s.id ? " on" : "") + (terbuka(s) ? "" : " kunci");
        b.setAttribute("aria-pressed", pilihan.senjata === s.id);
        const ic = ikonSenjata(s.id, !terbuka(s)); ic.className = "senj-ikon";
        const tx = document.createElement("span"); tx.className = "senj-tx";
        tx.innerHTML = `<b><span class="nm-pjg">${s.nama}</span><span class="nm-pdk">${s.pendek}</span></b><small>${terbuka(s) ? s.kelas : "🔒 " + s.syarat}</small>`;
        b.append(ic, tx);
        b.title = terbuka(s) ? s.info : s.cerita;
        b.addEventListener("click", () => { if (terbuka(s)) pilih({ senjata: s.id }); else { b.classList.remove("goyang"); void b.offsetWidth; b.classList.add("goyang"); if (opsi.pesan) opsi.pesan(s.cerita + " " + s.syarat + "."); } });
        el.append(b);
      });
      if (opsi.gender !== false) {
        const gb = document.createElement("button"); gb.type = "button"; gb.className = "senj gender";
        gb.innerHTML = `<span class="senj-tx"><b>${pilihan.gender === "laki" ? "♂" : "♀"}</b><small>Ganti</small></span>`;
        gb.title = "Ganti penampilan petualang";
        gb.addEventListener("click", () => pilih({ gender: pilihan.gender === "laki" ? "putri" : "laki" }));
        el.append(gb);
      }
    }
    dengar.push(gambar); gambar();
  }

  function hapusKemajuan(btn, setelah) {
    let arm = 0;
    btn.addEventListener("click", () => {
      if (!arm) { arm = setTimeout(() => { arm = 0; btn.textContent = "Hapus kemajuan"; btn.classList.remove("warn"); }, 3000); btn.textContent = "Ketuk lagi untuk menghapus"; btn.classList.add("warn"); return; }
      clearTimeout(arm); arm = 0;
      // Semua catatan kemenangan: permainan.selesai.*, permainan.duel*, permainan.bintang.*
      try { Object.keys(localStorage).filter(k => /^permainan\.(selesai\.|duel|bintang\.)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
      btn.textContent = "Kemajuan dihapus"; btn.classList.remove("warn"); setelah && setelah();
    });
  }

  window.Lobby = { LEVELS, SENJATA, selesai, punyaRune, terbuka, get pilihan() { return pilihan; }, pilih, dengar, sprite, ikonSenjata, gayaRune, kanvasRune, detailRune, pemilihSenjata, hapusKemajuan, SIM };
})();
