# TierlistMu

Susun gambar ke dalam tier, sesuaikan label dan warnanya, lalu unduh hasilnya sebagai PNG. TierlistMu berjalan di browser tanpa akun. Gambar diproses dan disimpan di perangkat pengguna.

[Petunjuk menjalankan](#menjalankan-di-komputer-sendiri) · [Laporan proyek](docs/laporan-proyek.md) · [Versi Java Swing](legacy/java-swing/README.md)

![Editor TierlistMu dengan contoh loot RPG dan enam tier berwarna](docs/editor.png)

## Menjalankan di komputer sendiri

Gunakan Node.js 24 atau 26 dan npm. Dari direktori yang berisi `package.json`, jalankan perintah berikut.

```sh
npm ci
npm run dev
```

Buka alamat yang ditampilkan Vite di terminal. Saat pertama kali dibuka, editor menampilkan contoh **Loot RPG Favorit**.

## Membuat tier list pertama

1. Pilih **Board saya → Board baru**, beri judul, lalu klik **Simpan**. Untuk mencoba contoh tanpa mengubah aslinya, pilih **Duplikat** di daftar board.
2. Klik **Unggah gambar**, tempel gambar dari clipboard, atau jatuhkan beberapa file ke area **Belum diurutkan**. Editor memotong bagian tengah gambar menjadi persegi.
3. Geser gambar ke tier tujuan dan atur posisinya. Di layar sentuh, tahan sebelum menggeser atau ketuk gambar untuk memilih tier.
4. Klik label tier untuk mengubah nama, warna, atau urutannya. Saat tier dihapus, isinya kembali ke **Belum diurutkan**.
5. Pilih **Ekspor PNG**. Hanya item yang sudah masuk tier yang ikut diekspor.

Gunakan `Ctrl/Cmd + Z` untuk membatalkan perubahan dan `Ctrl/Cmd + Shift + Z` untuk mengulanginya.

> **Penyimpanan lokal**
>
> Tunggu sampai muncul **Tersimpan lokal** sebelum menutup tab. Buka kembali dengan browser, profil, dan alamat yang sama. Menghapus data situs akan menghapus board. PNG menyimpan tampilan akhir dan tidak bisa memulihkan board untuk diedit.

## Pengembangan

Editor menggunakan React, TypeScript, Vite, dnd-kit, Canvas, dan IndexedDB. [Laporan proyek](docs/laporan-proyek.md#arsitektur-aplikasi) menjelaskan pembagian modul dan alur data.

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
