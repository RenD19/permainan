# Menu Pengaturan

Satu menu untuk semua halaman: lobby dan Level 1 sampai 4. Isinya didaftarkan satu per satu di `daftar-setelan.js`, jadi menambah atau menghapus pengaturan tidak menyentuh kode menunya.

| File | Isi |
|---|---|
| `setelan.js` | Kerangka menu: membuka, menutup, menyimpan pilihan, menahan tombol papan ketik game |
| `daftar-setelan.js` | **Isi menu.** Satu blok `Setelan.tambah({ … })` = satu bagian, urutannya = urutan di layar |
| `setelan.css` | Tampilan menu dan tombol roda gigi |

## Menambah atau menghapus

Hapus bloknya di `daftar-setelan.js` untuk menghapus satu bagian. Untuk menambah:

```js
Setelan.tambah({
  id: 'suara', nama: 'Suara', awal: 'nyala',
  pilihan: [{ nilai: 'nyala', nama: 'Nyala' }, { nilai: 'mati', nama: 'Mati' }],
  terapkan: v => { Suara.bisu = v === 'mati'; }
});
```

Teks baru perlu entri di `bersama/bahasa/kamus-umum.js`.

| Kunci | Arti |
|---|---|
| `id`, `nama` | Wajib. Pilihan disimpan di `localStorage['permainan.setelan.<id>']` |
| `pilihan`, `awal` | Daftar `{ nilai, nama, ket, gambar }` (dua terakhir boleh kosong) dan nilai bawaannya |
| `terapkan(v)` | Dijalankan saat halaman dibuka dan setiap kali pilihan berganti |
| `ket` | Penjelasan satu baris di bawah judul |
| `tampil()` | `false` = bagian ini disembunyikan |
| `yakinkan()` | Mengembalikan kalimat peringatan = pilihan baru berlaku pada ketukan kedua |
| `baca()`, `tulis(v)` | Bila nilainya sudah disimpan modul lain (bahasa memakai ini). `tulis` boleh mengembalikan Promise berisi kalimat bila pilihannya bisa ditolak (layar penuh memakai ini) |
| `tanpaTerjemah` | Nama pilihan tidak diterjemahkan |
| `elemen: '#id'` | Pengganti `pilihan`: memindahkan elemen yang sudah ada di halaman ke dalam menu |

## Memakai di halaman

Muat `setelan.css`, lalu `setelan.js` dan `daftar-setelan.js` di akhir `<head>`, sesudah semua gaya. Tombol pembukanya elemen apa pun ber-`data-setelan`. Halaman lobby ditandai `<meta name="permainan-lobby">`.

- `Setelan.nilai('layout')` membaca pilihan, `Setelan.atur('layout', 'samping')` menggantinya.
- `Setelan.terbuka` = menu sedang terbuka. Jam pertarungan harus berhenti selama itu; soalnya sudah disembunyikan `setelan.css` supaya menu tidak bisa dipakai untuk menambah waktu berpikir.
- `Setelan.segarkan()` menandai ulang pilihan bila nilainya berubah dari luar menu.
- Setiap perubahan mengirim event `setelan` dengan `detail: { id, nilai }`.
- Pilihan "Jawaban benar" hanya tampil di mode pratinjau. Soal baru cukup memakai `Kunci.tanda(benar)` di tombolnya atau `Kunci.teks(html)` untuk soal yang diketik (`bersama/kunci-jawaban.js`).
