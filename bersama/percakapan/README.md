# Percakapan sebelum dan sesudah pertarungan

Status: naskah dan empat tata letak siap dicoba. **Belum dipasang ke level mana pun**; menunggu satu tata letak dipilih.

| Berkas | Isi |
|---|---|
| `naskah.js` | Semua percakapan, 13 pertarungan, masing-masing sebelum dan sesudah. Hanya data |
| `percakapan.js`, `percakapan.css` | Penampil: `Percakapan.putar(wadah, baris, pilihan)`, menimpa arena |
| `potret/` | Potret menghadap kanan; tokoh di sisi kanan dicerminkan. Boss dan pendekar dari gambar cut-in, musuh biasa dipotong dari sprite |
| `index.html`, `coba/` | Halaman coba. Latarnya foto dari pertarungan sebenarnya, bukan pertarungan yang berjalan |

| Gaya | Tampilan |
|---|---|
| `balon` | Gelembung di atas kepala pembicara, potret kecil di dalamnya |
| `kotak` | Kotak selebar layar di bawah, potret di ujung kotak |
| `dua` | Dua potret besar berhadapan, arena diredupkan |
| `film` | Pita tipis di atas dan bawah, seperti takarir |

Aturan:

- Tidak ada soal, waktu, atau damage selama percakapan.
- Ketuk, Enter, atau Spasi: teks langsung penuh, lalu giliran berikutnya. Tombol Lewati atau Esc: langsung selesai.
- Kalimat Nenek sebelum bertarung menggantikan kalimat pengantar yang sekarang, bukan menambahnya.
- Tampilkan sekali saja. Setelah tumbang atau di Replay, percakapan tidak diulang.
- Percakapan sesudah Ren sudah ada di game sebagai adegan Skyfall (`duel-kawah/index.html`).
