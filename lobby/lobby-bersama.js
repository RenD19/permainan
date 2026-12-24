/* ===== Bagian bersama lobby: kemajuan dan koleksi crystal =====
   - Kemajuan: localStorage 'permainan.selesai.<id>'. Crystal didapat = level selesai, jadi tidak ada kunci baru.
     Namanya diumumkan di pertarungan; lobby hanya menyimpan koleksinya (tanpa pop up).
   - Uji tampilan: ?selesai=0..4 mensimulasikan jumlah level selesai berurutan (tidak menulis apa pun). */
(function () {
  const Q = new URLSearchParams(location.search), LEVELS = DAFTAR.LEVEL;
  const SIM = Q.has("selesai") ? Math.max(0, Math.min(4, +Q.get("selesai") || 0)) : null;
  function tamat(id) {
    if (SIM != null) return LEVELS.findIndex(l => l.id === id) < SIM;
    return Kemajuan.tamat(id);
  }
  /* Level n terbuka setelah level sebelumnya selesai. Level yang sudah pernah selesai tetap terbuka. */
  const terbuka = n => Kemajuan.pratinjau || n < 2 || tamat(LEVELS[n - 1].id) || tamat(LEVELS[n - 2].id);

  /* ---------- Koleksi: Busur Parabola + daftar crystal ---------- */
  const SEL = 48, muat = src => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = src; });
  let gambar;
  /* Gear kusam sampai crystal pertama didapat. Tempat yang masih kosong diberi bayangan gelap. */
  async function lukisBusur(cv) {
    const [gear, crystal] = await (gambar || (gambar = Promise.all([muat("bersama/gear/gear.png"), muat("bersama/gear/crystal.png")])));
    const g = cv.getContext("2d"), emas = DAFTAR.CRYSTAL.some(c => tamat(c.id)) ? 1 : 0, sel = n => g.drawImage(gear, n * SEL, 0, SEL, SEL, 0, 0, SEL, SEL);
    g.clearRect(0, 0, SEL, SEL); sel(emas);
    for (const c of DAFTAR.CRYSTAL) {
      const { f, x, y } = GearParabola.CRYSTAL[c.gear]; g.filter = tamat(c.id) ? "none" : "brightness(.25)";
      g.drawImage(crystal, f * 16, 0, 16, 24, x - 8, y - 23, 16, 24);
    }
    g.filter = "none"; sel(6 + emas);
  }
  function koleksi(wadah) {
    const cv = document.createElement("canvas"); cv.width = cv.height = SEL; cv.className = "busur"; cv.setAttribute("aria-hidden", "true"); lukisBusur(cv);
    const ul = document.createElement("ul"); ul.className = "daftar-crystal";
    for (const c of DAFTAR.CRYSTAL) {
      const ada = tamat(c.id), li = document.createElement("li"); li.className = c.gear + (ada ? "" : " belum");
      li.innerHTML = ada ? `<b>${c.nama}</b><small>${c.guna}</small><span>${c.ide}</span> <code>${c.rumus}</code>`
        : `<b>${c.nama}</b><small>Belum didapat · kalahkan ${c.dari}</small>`;
      ul.append(li);
    }
    wadah.replaceChildren(cv, ul);
  }

  function hapusKemajuan(btn, setelah) {
    let arm = 0;
    btn.addEventListener("click", () => {
      if (!arm) { arm = setTimeout(() => { arm = 0; btn.textContent = "Hapus kemajuan"; btn.classList.remove("warn"); }, 3000); btn.textContent = "Ketuk lagi untuk menghapus"; btn.classList.add("warn"); return; }
      clearTimeout(arm); arm = 0;
      // Semua catatan kemenangan: permainan.selesai.*, permainan.duel*, permainan.bintang.*, dan sisa kunci rune lama
      try { Object.keys(localStorage).filter(k => /^permainan\.(selesai\.|duel|bintang\.|runeDilihat$)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
      btn.textContent = "Kemajuan dihapus"; btn.classList.remove("warn"); setelah && setelah();
    });
  }

  window.Lobby = { tamat, terbuka, koleksi, hapusKemajuan };
})();
