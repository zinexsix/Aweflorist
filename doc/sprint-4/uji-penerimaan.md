# Florify - Uji Penerimaan Sprint 4

**Pemilik dokumen:** Suci  
**Keputusan PO:** Menunggu konfirmasi Nabilla dan pemilik toko.  
**Tanggal uji:** Belum dilakukan.  
**Lingkungan uji:** Belum ditetapkan.  
**Status:** Draft; hasil yang belum diuji ditandai apa adanya.

Dokumen ini mencatat hasil pengujian otomatis, penerimaan terhadap kriteria PRD
§17, dan temuan Sprint 4. Jangan mengubah status menjadi lulus tanpa bukti uji.

---

## 1. Keputusan PO

Keputusan dan usulan yang menunggu jawaban tercantum di
`doc/SPRINT_4_WORK_DISTRIBUTION.md` Bagian 3.5.

| Keputusan | Hasil | Catatan |
|---|---|---|
| Pencatatan stok produk jadi | Menunggu keputusan PO | Usulan: menu Stok tetap tampil |
| Tujuh status pesanan | Menunggu keputusan PO | Usulan: dipakai apa adanya |
| Status dan metode pembayaran | Menunggu keputusan PO | Usulan: dipakai apa adanya |
| Field "Perkiraan anggaran" pada form custom | Menunggu keputusan PO | Usulan: tetap ada |
| Lima belas kategori harga sebagai filter | Menunggu keputusan PO | Usulan: dipakai apa adanya |
| Nomor WhatsApp, jam buka, Instagram, dan TikTok | Menunggu keputusan PO | Nomor WhatsApp wajib ada; yang lain disembunyikan jika belum tersedia |
| Domain sendiri atau alamat gratis | Menunggu keputusan PO | Usulan: `sslip.io` |
| Mode panel admin | Menunggu keputusan PO | Usulan: mode terang saja |

---

## 2. Pengujian otomatis

| Perintah | Hasil | Bukti/catatan |
|---|---|---|
| `php artisan test` | Tidak dapat dijalankan | `php` tidak tersedia di PATH dan `vendor/bin/pest` belum tersedia. Jumlah test belum diketahui. |
| `npm run check` | Gagal sebelum analisis | `vp check` menemukan marker konflik merge di `resources/js/types/florify.ts`, `resources/js/lib/whatsapp.ts`, dan `resources/js/pages/public/custom-confirmation.tsx`. |
| `npm run types:check` | Gagal | TypeScript melaporkan marker konflik merge pada tiga file yang sama. |
| Alur custom sampai pesanan, riwayat status, pembayaran, Lunas, selesai, dan keluar dari tindak lanjut | Ditunda | Sesuai keputusan, tulis `ReleaseFlowTest.php` setelah fitur US-31 dan US-32 tersedia pada checkout. |

---

## 3. Kriteria penerimaan PRD §17

| Kriteria | Hasil | Bukti/catatan |
|---|---|---|
| Pengunjung membuka landing page dan katalog tanpa login | Belum diuji | Perlu bukti dari test otomatis dan pemeriksaan browser. |
| Produk dapat dilihat pada halaman detail | Belum diuji | Perlu bukti dari test otomatis dan pemeriksaan browser. |
| Pelanggan dapat mengirim pesanan dan permintaan buket custom | Belum diuji | Perlu bukti dari test otomatis dan pemeriksaan browser. |
| Data divalidasi, pesanan tersimpan, dan nomor pesanan unik | Belum diuji | Perlu bukti dari test otomatis. |
| Admin dapat login dan hanya admin terautentikasi yang dapat membuka panel | Belum diuji | Perlu bukti dari test akses admin. |
| Admin dapat mengelola produk dan kategori | Belum diuji | Perlu bukti dari test otomatis dan pemeriksaan browser. |
| Admin dapat melihat pesanan dan memperbarui statusnya | Belum diuji | Perlu bukti dari test otomatis; riwayat status bergantung pada US-32. |
| Admin dapat mencatat pembayaran dan melihat riwayat pelanggan | Belum diuji | Perlu bukti dari test otomatis dan pemeriksaan browser. |
| Daftar tindak lanjut menampilkan pesanan yang perlu diperiksa | Belum diuji | Perlu bukti dari test otomatis setelah alur rilis tersedia. |
| Fitur stok sederhana tersedia jika masuk ruang lingkup | Belum dipastikan | Menunggu keputusan PO dan pemeriksaan browser. |
| Halaman utama dan alur pemesanan responsif | Belum diuji | Perlu hasil uji layar dan lintas browser di `lintas-browser.md`. |
| Pengujian alur utama dan UAT selesai, tanpa bug kritis yang belum ditangani | Belum dilakukan | Menunggu pengujian akhir dan UAT pemilik. |
| Dokumentasi dasar tersedia dan aplikasi dapat dijalankan di lingkungan target | Belum diuji | Perlu verifikasi dokumentasi dan deployment. |

---

## 4. Temuan dan tindak lanjut

| No. | Temuan/status | Tingkat | Pemilik/tindak lanjut | Issue |
|---|---|---|---|---|
| 1 | Pengujian alur rilis menunggu konversi permintaan custom US-31 dan riwayat status US-32. | Penghambat | Setelah fitur tersedia, tulis dan jalankan `ReleaseFlowTest.php`. | Belum dibuat |
| 2 | Tiga file TypeScript masih memiliki marker konflik merge. | Penghambat | Pemilik perubahan terkait menyelesaikan konflik sebelum check dan type-check. | Belum dibuat |
| 3 | Uji lintas browser, keyboard, tombol Salin, dan UAT belum dilakukan. | Belum dinilai | Catat hasil nyata pada dokumen ini dan `lintas-browser.md`. | Belum dibuat |
