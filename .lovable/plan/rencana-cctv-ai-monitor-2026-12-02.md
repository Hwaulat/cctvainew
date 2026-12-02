# Rencana: CCTV AI Monitor

## Hasil yang dibuat

Antarmuka web berbahasa Indonesia untuk operator CCTV dan pengelola AI, memakai pola UI Arc: tipografi tegas, navigasi ringkas, tabel dan panel operasional yang rapat, serta animasi kecil yang tidak mengganggu.

## Cakupan

- Ruang kerja utama dengan ringkasan kamera, kejadian, model, dan kesehatan layanan.
- Halaman terpisah untuk pemantauan langsung, site/kamera, tinjauan kejadian, registri model, analisis video, playback/clip, laporan, dan administrasi.
- Interaksi prototipe yang dapat dicoba: filter, perubahan status review, pengaturan overlay, pengunggahan/antrean analisis simulasi, rentang clip, serta ekspor ringkasan.
- Data rekaman, status kamera, model, dan deteksi diberi penanda contoh/simulasi. PRD belum memberikan alamat stream, layanan perekam, atau worker inferensi yang dapat dihubungkan.
- Tampilan responsif dan metadata unik untuk halaman-halaman yang dibuat.

## Keputusan teknis

- Gunakan TanStack Start dan komponen UI yang sudah ada; navigasi bersama ditempatkan di shell aplikasi.
- Terapkan token visual di `src/styles.css`, lalu gunakan komponen dan token itu secara konsisten.
- Sediakan data demonstrasi untuk memvalidasi alur UI; integrasi streaming, penyimpanan video, autentikasi/izin, dan inferensi produksi menunggu detail sistem nyata.

## Verifikasi

- Uji navigasi dan alur operator melalui pratinjau pada ukuran desktop dan ponsel.
- Jalankan tes routing yang relevan dan periksa hasil build pratinjau.