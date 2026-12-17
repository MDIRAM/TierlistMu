# TierlistMu

Bikin tier list di browser tanpa akun. Coba susun loot RPG di board contoh, atau buka **Board saya → Board baru** untuk mulai dari nol.

![Editor TierlistMu dengan contoh loot RPG](docs/editor.png)

## Cara pakai

- Unggah beberapa gambar sekaligus, tempel dari clipboard, atau jatuhkan file ke area **Belum diurutkan**. Gambar dipotong persegi dari tengah.
- Geser item untuk menyusun ranking. Di layar sentuh, tahan sebelum menggeser atau ketuk item untuk memilih tier.
- Klik label tier untuk mengganti warna, nama, dan urutan. Menghapus tier mengembalikan isinya ke area bawah.
- Gunakan Ctrl/Cmd + Z untuk membatalkan perubahan dan Ctrl/Cmd + Shift + Z untuk mengulanginya.
- Klik **Ekspor PNG** untuk mengunduh ranking. Item yang belum diurutkan tidak ikut diekspor.

Board disimpan di IndexedDB pada browser dan alamat situs yang sama. Menghapus data situs juga menghapus board. File PNG hanya menyimpan tampilan akhir.

## Pengembangan lokal

Gunakan Node.js 24 atau 26 dan npm.

```sh
npm ci
npm run dev
```

Buka alamat yang dicetak Vite. Editor menggunakan React, TypeScript, dnd-kit dan Canvas.

| Perintah | Fungsi |
| --- | --- |
| `npm test` | Menguji logika pemindahan dan pengurutan item |
| `npm run build` | Memeriksa tipe dan membuat situs statis di dist |
| `npm run preview` | Meninjau hasil build |
| `node scripts/check.mjs` | Menguji hasil build di Edge dan memperbarui screenshot README |

Untuk menerbitkan hasil build, pilih GitHub Actions sebagai sumber Pages lalu jalankan workflow **Web** secara manual dari main. Push dan pull request hanya menjalankan pengujian dan build.

## Versi desktop

Versi pertama dibuat dengan Java Swing. [Kode Java asli](ProjekTier/republic/src/tierlist) tetap tersedia dengan entry point `Main.java`. Versi web menyimpan board secara terpisah.
