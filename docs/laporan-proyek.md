# Laporan proyek TierlistMu

**Versi web 2.0.0 · 17 Desember 2026**

[Kembali ke README](../README.md) · [Kode aplikasi](../src) · [Arsip Java Swing](../legacy/java-swing)

## Ringkasan

TierlistMu membantu pengguna mengelompokkan gambar berdasarkan preferensi. Pengembangan versi web memindahkan alur utama aplikasi Java Swing ke browser dan menambahkan pengelolaan beberapa board, penyimpanan otomatis, riwayat perubahan, serta ekspor PNG.

Hasil pengujian lokal menunjukkan bahwa pengguna dapat menyusun ranking, memuat ulang halaman tanpa kehilangan susunan yang telah tersimpan, dan mengunduh hasilnya. Delapan unit test dan rangkaian pengujian browser lulus. Pengujian layar kecil menggunakan jendela browser dengan lebar 360 piksel.

## Latar belakang dan tujuan

[Versi desktop](../legacy/java-swing/src/tierlist) menggunakan kelas Java terpisah untuk tier S, A, B, C, D, dan F. Pengguna perlu menjalankan aplikasi Java untuk menyusun gambar. Versi web bertujuan memudahkan akses melalui browser dan memungkinkan pengguna menentukan sendiri kategori ranking.

| Kebutuhan | Implementasi versi web |
| --- | --- |
| Membandingkan beberapa susunan ranking | Pengguna dapat membuat, membuka, dan menduplikasi board. |
| Mengubah kategori sesuai topik | Setiap tier memiliki nama, warna, urutan, dan daftar item. |
| Memperbaiki kesalahan saat menyusun | Undo dan redo menyimpan hingga 30 perubahan selama board aktif. |
| Melanjutkan pekerjaan setelah menutup tab | IndexedDB menyimpan koleksi board, ID board aktif, dan pilihan tema. |
| Membagikan hasil akhir | Canvas menghasilkan PNG yang memuat judul dan tier beserta isinya. |

![Contoh hasil implementasi editor TierlistMu](editor.png)

## Arsitektur aplikasi

[main.tsx](../src/main.tsx) memuat data sebelum React merender [App.tsx](../src/App.tsx). Komponen aplikasi menghubungkan halaman, dialog, unggahan, dan pintasan keyboard.

| Modul | Tanggung jawab |
| --- | --- |
| [board/model.ts](../src/board/model.ts) | Menentukan struktur board dan aturan pemindahan item, pengurutan tier, serta penghapusan. |
| [board/history.ts](../src/board/history.ts) | Menyimpan versi sebelumnya, versi aktif, dan versi yang bisa dipulihkan dengan redo. |
| [editor](../src/editor) | Menangani interaksi pengguna melalui komponen React dan mengatur perubahan board melalui [useEditor](../src/editor/useEditor.ts). |
| [images](../src/images) | Membuat thumbnail persegi dan menggambar hasil ranking ke PNG. |
| [storage/library.ts](../src/storage/library.ts) | Membaca dan menulis koleksi board dengan idb-keyval serta menampilkan status penyimpanan. |
| [styles](../src/styles) | Mengatur tema, tata letak editor, dan penyesuaian layar kecil. |

### Alur pemindahan item

1. [TierBoard](../src/editor/TierBoard.tsx) menerima peristiwa drag dari dnd-kit dan menentukan tier serta posisi tujuan.
2. Fungsi `move` memeriksa ID item dan tujuan. Jika posisinya tidak berubah, fungsi mengembalikan board yang sama agar riwayat tidak bertambah.
3. Untuk perpindahan yang valid, fungsi menghasilkan board baru. Versi sebelumnya tetap utuh sehingga bisa dipulihkan melalui undo.
4. Editor menampilkan susunan terbaru. Fungsi `useAutoSave` menyimpan koleksi ke IndexedDB dengan kunci `tierlistmu-v2` dan memperbarui indikator status.

### Aturan data

- Satu board memiliki setidaknya satu tier dan satu baris terakhir khusus item yang belum diurutkan. Baris terakhir tidak dapat dipindah atau dihapus.
- Menghapus tier memindahkan seluruh isinya ke akhir daftar item yang belum diurutkan.
- Pengeditan setelah undo menghapus riwayat redo. Berganti board atau memuat ulang halaman mengosongkan riwayat perubahan.
- Jika pembacaan awal IndexedDB gagal, aplikasi menampilkan board contoh dan menonaktifkan penyimpanan agar contoh tersebut tidak menimpa data lama.

## Pengujian dan hasil

Pengujian dilakukan secara lokal pada Windows dengan Node.js 26.14.0. Pemeriksaan browser menggunakan Playwright dan Microsoft Edge dalam profil pengujian terpisah.

| Pemeriksaan | Cakupan | Hasil |
| --- | --- | --- |
| [Model board](../src/board/model.test.ts) | Pemindahan dan pengurutan, tujuan tidak valid, penghapusan tier, batas posisi, dan perpindahan tanpa perubahan | 5 dari 5 lulus |
| [Riwayat](../src/board/history.test.ts) | Undo dan redo, isolasi antarboard, serta batas 30 perubahan | 3 dari 3 lulus |
| [Browser desktop](../scripts/check.mjs) | Geser item, undo dan redo, muat ulang, serta unduh berkas dengan ekstensi PNG | Lulus |
| [Browser lebar 360 piksel](../scripts/check.mjs) | Buat board, unggah gambar, pilih tier, hapus tier, undo, dan beralih board | Lulus |
| Pemeriksaan kode | Format Prettier, pemeriksaan tipe TypeScript, dan build produksi Vite | Lulus |

### Mengulangi pengujian

Setelah memasang dependensi dengan `npm ci`, jalankan kedua perintah berikut dari root repositori. Pengujian browser memerlukan Microsoft Edge.

```sh
npm run check
npm run test:browser
```

[Workflow GitHub Actions](../.github/workflows/web.yml) menjalankan pemeriksaan pertama pada push dan pull request. Pengujian browser dijalankan terpisah.

## Batasan dan tindak lanjut

Data hanya tersedia pada profil browser dan alamat situs yang menyimpannya. Cadangan dalam format yang dapat diimpor kembali menjadi prioritas pengembangan berikutnya karena PNG tidak menyimpan struktur board.

Pengujian browser memeriksa proses unduh dan ekstensi berkas. Kesesuaian visual PNG, interaksi sentuh di perangkat fisik, serta kompatibilitas Firefox dan Safari masih perlu diuji. Pengujian ini hanya mencakup versi web.
