/* ===== Isi lobby: level, musuh Replay, dan mode Mini Games =====
   Semua alamat ada di berkas ini. Menambah level, musuh, atau mode cukup di sini.
   - tautan: null → tampil sebagai "Segera".
   - cek: true → halamannya mungkin belum ada; lobby memeriksanya dan menulis "Segera" sampai ada.
   - tamat(): benar bila musuh sudah dikalahkan di cerita. Replay tidak mengubah kemajuan. */
(function () {
  const baca = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const duel = id => () => baca("permainan.duel." + id) != null;
  const tingkat = kunci => ({ kunci, nama: "Tingkat", awal: "normal", isi: [["mudah", "Mudah"], ["normal", "Normal"], ["sulit", "Sulit"]] });

  window.DAFTAR = {
    /* nama: papan di peta. tautan + judul: tombol Masuk di kartu level. */
    LEVEL: [
      { id: "level1", n: 1, label: "Level 1", nama: "Hutan", judul: "Hutan Perbatasan", tempat: "Hutan Perbatasan", topik: "Koefisien a",
        ide: "Tanda a menentukan arah buka parabola, besar a menentukan lebarnya.", tautan: "duel-pertama/index.html?cerita=1" },
      { id: "level2", n: 2, label: "Level 2", nama: "Reruntuhan", judul: "Reruntuhan di Tebing", tempat: "Reruntuhan di Tebing", topik: "Akar dan sumbu simetri",
        ide: "Dua akar memberi tahu di mana lintasan menyentuh tanah. Puncaknya tepat di tengah.", tautan: "duel-werewolf/index.html?cerita=1" },
      { id: "level3", n: 3, label: "Level 3", nama: "Puncak", judul: "Vertex Mount", tempat: "Vertex Mount", topik: "Puncak dan nilai maksimum",
        ide: "Bentuk puncak langsung menunjukkan titik tertinggi lintasan.", tautan: "duel-gunung/index.html?cerita=1" },
      { id: "final", n: 4, label: "Level 4", nama: "Gunung Api", judul: "Kawah Mahkota", tempat: "Kawah Mahkota", topik: "Bentuk umum",
        ide: "Bentuk umum menyatukan arah buka, akar, dan puncak.", tautan: "duel-kawah/index.html" }
    ],

    /* Crystal hadiah level: koleksi di menu Lainnya dan tanda selesai di peta. gear = nama crystal di bersama/gear. */
    CRYSTAL: [
      { id: "level1", nama: "Curve Crystal", gear: "ungu", dari: "Goblin Shaman", guna: "tenaga kombo dan ULTIMATE", ide: "Nilai a: arah buka dan lebar lengkung", rumus: "y = <u>a</u>(x − p)(x − q)" },
      { id: "level2", nama: "Root Crystal", gear: "biru", dari: "Werewolf King", guna: "tenaga Magic Crossbow", ide: "Dua akar p dan q", rumus: "y = a(x − <u>p</u>)(x − <u>q</u>)" },
      { id: "level3", nama: "Vertex Crystal", gear: "putih", dari: "Mountain Wyvern", guna: "tenaga Staff of Vertex", ide: "Titik puncak (h, k)", rumus: "y = a(x − <u>h</u>)² + <u>k</u>" }
    ],

    /* Replay: musuh per level. pilihan: kelompok tombol, nilainya ditambahkan ke alamat.
       Pilihan dengan nilai "" tidak menambah apa pun. bintang: baca 'permainan.bintang.<id>' (1–3). */
    MUSUH: {
      1: [
        { id: "latihan", nama: "Latihan Nenek", tautan: "duel-pertama/index.html?lawan=latihan", tamat: duel("latihan"), pilihan: [tingkat("tingkat")] },
        { id: "archer", nama: "Goblin Archer", tautan: "duel-pertama/index.html?lawan=archer", tamat: duel("archer"), pilihan: [tingkat("tingkat")] },
        { id: "petarung", nama: "Goblin Petarung", tautan: "duel-pertama/index.html?lawan=petarung", tamat: duel("petarung"), pilihan: [tingkat("tingkat")] },
        { id: "shaman", nama: "Goblin Shaman", boss: true, tautan: "duel-pertama/index.html?lawan=shaman", tamat: duel("shaman"), pilihan: [tingkat("tingkat")] },
        { id: "kombo", nama: "Latihan Kombo", tautan: "duel-pertama/index.html?lawan=kombo", tamat: duel("kombo"), pilihan: [tingkat("tingkat")] }
      ],
      2: [
        { id: "direwolf", nama: "Dire Wolf", tautan: "duel-werewolf/index.html?lawan=direwolf", tamat: duel("direwolf"), pilihan: [tingkat("kesulitan")] },
        { id: "moonguard", nama: "Moon Guard", tautan: "duel-werewolf/index.html?lawan=moonguard", tamat: duel("moonguard"), pilihan: [tingkat("kesulitan")] },
        { id: "werewolf", nama: "Werewolf King", boss: true, bintang: true, tautan: "duel-werewolf/index.html", tamat: () => baca("permainan.bintang.werewolf") != null,
          pilihan: [tingkat("kesulitan"), { kunci: "fase", nama: "Mulai dari", awal: "crossbow", isi: [["crossbow", "Awal"], ["cakar", "Cakar"], ["frenzy", "Frenzy"], ["pemurnian", "Pemurnian"]] }] }
      ],
      3: [
        { id: "hawk", nama: "Mountain Hawk", tautan: "duel-gunung/index.html?lawan=hawk", cek: true, tamat: duel("hawk"), pilihan: [tingkat("kesulitan")] },
        { id: "griffin", nama: "Griffin", tautan: "duel-gunung/index.html?lawan=griffin", cek: true, tamat: duel("griffin"), pilihan: [tingkat("kesulitan")] },
        { id: "wyvern", nama: "Mountain Wyvern", boss: true, tautan: "duel-gunung/index.html?lawan=wyvern", cek: true, tamat: duel("wyvern"),
          pilihan: [tingkat("kesulitan"), { kunci: "fase", nama: "Mulai dari", awal: "", isi: [["", "Awal"], ["2", "Fase 2"]] }] }
      ],
      4: []   // lawan Level 4 berurutan dan terkunci, jadi diulang dari menu levelnya
    },

    MODE: [
      { grup: "Mandiri", isi: [
        { id: "replay", nama: "Replay", ket: "Ulangi musuh pilihan" },
        { id: "jejak", nama: "Jejak Parabola", ket: "Latihan lintasan", tautan: "jejak-parabola/index.html" },
        { id: "puzzle", nama: "Parabola Puzzle", ket: "Kenai semua sasaran", tautan: "puzzle-parabola/index.html" },
        { id: "dive", nama: "Dive Puzzle", ket: "Terbang sebagai Hawk dan Griffin", tautan: "puzzle-musuh/index.html" }] },
      { grup: "Bersama", isi: [
        { id: "coop", nama: "Co-op", ket: "2–4 pemain lawan Werewolf King", tautan: "multiplayer-werewolf/co-op.html?kembali=" + encodeURIComponent("../index.html?menu=mini"), cek: true },
        { id: "time", nama: "Time Attack", ket: "Berlomba melawan Werewolf King", tautan: "multiplayer-werewolf/time-attack.html?kembali=" + encodeURIComponent("../index.html?menu=mini"), cek: true }] }
    ],

    /* Kalimat Nenek Parabela saat pendekar berlatih. */
    NENEK: { benar: ["Bagus, tepat sasaran!", "Ya, begitu!"], salah: ["Terlalu jauh. Maju selangkah.", "Perhatikan jarakmu dulu."] }
  };

  /* Halaman ber-cek: benar bila ada. Tanpa server (file://) tidak bisa diperiksa, jadi dianggap ada. */
  const hasil = {};
  DAFTAR.siap = o => {
    if (!o.tautan) return Promise.resolve(false);
    if (!o.cek || location.protocol === "file:") return Promise.resolve(true);
    const f = o.tautan.split("?")[0];
    return hasil[f] || (hasil[f] = fetch(f, { method: "HEAD" }).then(r => r.ok, () => false));
  };
})();
