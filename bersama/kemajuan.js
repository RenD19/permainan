/* ===== Kemajuan antarlevel =====
   Level berikutnya terbuka setelah level sebelumnya selesai (kunci dipasang di lobby).
   Tanda selesai: localStorage 'permainan.selesai.<id>'.
   Mode pratinjau: buka index.html?pratinjau=1 → semua level terbuka sampai tab ditutup atau ?pratinjau=0.
   Selama pratinjau, tanda selesai tidak ditulis supaya kunci siswa di perangkat yang sama tidak ikut terbuka. */
(function () {
  const KUNCI = "permainan.pratinjau", minta = new URLSearchParams(location.search).get("pratinjau");
  let nyala = minta === "1";
  try { if (minta === "1") sessionStorage.setItem(KUNCI, "1"); else if (minta === "0") sessionStorage.removeItem(KUNCI); nyala = sessionStorage.getItem(KUNCI) === "1"; } catch (e) { /* penyimpanan ditolak: hanya berlaku di halaman ini */ }
  window.Kemajuan = {
    pratinjau: nyala,
    tamat(id) { try { return localStorage.getItem("permainan.selesai." + id) != null; } catch (e) { return false; } },
    selesai(id) { if (!nyala) try { localStorage.setItem("permainan.selesai." + id, "1"); } catch (e) { /* sama */ } }
  };
})();
