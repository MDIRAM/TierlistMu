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
| `npm test` | Menguji aturan board serta undo dan redo |
| `npm run format` | Merapikan kode aplikasi dan skrip dengan Prettier |
| `npm run check` | Menjalankan pemeriksaan format, unit test, TypeScript, dan build yang sama dengan CI |
| `npm run build` | Memeriksa tipe dan membuat situs statis di dist |
| `npm run preview` | Meninjau hasil build |
| `npm run test:browser` | Membuat build dan menguji editor di Edge melalui Playwright |
| `node scripts/check.mjs --screenshot` | Menguji build yang sudah ada sekaligus memperbarui screenshot README |

Untuk menerbitkan hasil build, pilih GitHub Actions sebagai sumber Pages lalu jalankan workflow **Web** secara manual dari main. Push dan pull request menjalankan `npm run check`.

## Struktur kode

| Lokasi | Tanggung jawab |
| --- | --- |
| [src/main.tsx](src/main.tsx) | Memuat data awal dan menjalankan React |
| [src/App.tsx](src/App.tsx) | Menyusun halaman, pintasan keyboard, dan clipboard |
| [src/board](src/board) | Model data, aturan ranking, riwayat perubahan, unit test, dan data demo |
| [src/editor](src/editor) | Komponen editor, dialog, drag and drop, dan koordinasi state |
| [src/images](src/images) | Pembuatan thumbnail dan ekspor PNG dengan Canvas |
| [src/storage](src/storage) | Memuat dan menyimpan koleksi board di IndexedDB |
| [src/styles](src/styles) | Tema dan tata letak responsif |

Saat mengubah aturan ranking, mulai dari [model.ts](src/board/model.ts) dan tambahkan kasus di [model.test.ts](src/board/model.test.ts). Baris terakhir selalu menampung item yang belum diurutkan. Operasi pengeditan mengembalikan board baru agar undo bisa memulihkan versi sebelumnya. Riwayat menyimpan hingga 30 perubahan selama board aktif dan direset saat berganti board.

## Versi desktop

Versi pertama dibuat dengan Java Swing. [Kode Java asli](legacy/java-swing/src/tierlist) tetap tersedia dengan entry point [Main.java](legacy/java-swing/src/tierlist/Main.java). Versi web menyimpan board secara terpisah.
