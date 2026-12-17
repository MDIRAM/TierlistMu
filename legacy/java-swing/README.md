# TierlistMu versi desktop

Arsip implementasi Java Swing. Kode sumber ada di [src/tierlist](src/tierlist). Aplikasi web di root repositori memiliki penyimpanan dan proses build sendiri.

## Menjalankan dari PowerShell

Gunakan JDK dengan perintah `javac` dan `java` di PATH. Dari direktori `legacy/java-swing`, jalankan perintah berikut.

```powershell
New-Item -ItemType Directory -Force -Path bin | Out-Null
javac -encoding UTF-8 -d bin src/tierlist/*.java
java -cp bin tierlist.Main
```

File hasil kompilasi diabaikan oleh Git.
