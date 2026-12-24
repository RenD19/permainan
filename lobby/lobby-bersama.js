/* ===== Bagian bersama lobby: kemajuan dan rune =====
   - Kemajuan: localStorage 'permainan.selesai.<id>' (sama dengan index.html sekarang). Rune = level selesai,
     jadi tidak ada kunci penyimpanan baru.
   - Uji tampilan: ?rune=0..5 mensimulasikan jumlah level selesai berurutan (tidak menulis apa pun).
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

  window.Lobby = { LEVELS, selesai, punyaRune, gayaRune, kanvasRune, detailRune, hapusKemajuan, SIM };
})();
