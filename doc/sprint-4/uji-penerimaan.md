# Florify - Uji Penerimaan Sprint 4

**Pemilik dokumen:** Suci

**Keputusan PO:** Menunggu konfirmasi Nabilla dan pemilik toko.

**Tanggal pemeriksaan:** 28 Desember 2026.

**Lingkungan:** Windows; Node.js tersedia, PHP dan dependensi Composer belum tersedia.

**Status:** Hasil otomatis dan manual dicatat apa adanya; penerimaan belum selesai.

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
| `npm run check` | Lulus | 143 file terformat; tidak ada peringatan atau galat lint pada 130 file. |
| `npm run types:check` | Gagal | Deklarasi rute/action Wayfinder yang diimpor sebagai `@/routes/*` dan `@/actions/*` belum tersedia di checkout. |
| Alur custom sampai pesanan, riwayat status, pembayaran, Lunas, selesai, dan keluar dari tindak lanjut | Belum dijalankan | Test tersedia di `tests/Feature/Admin/ReleaseFlowTest.php`; menunggu PHP dan dependensi Composer. |

---

## 3. Kriteria penerimaan PRD §17

| Kriteria | Hasil | Bukti/catatan |
|---|---|---|
| Pengunjung membuka landing page dan katalog tanpa login | Belum dijalankan | Bukti otomatis: `PublicPagesTest`; manual: `lintas-browser.md`. |
| Produk dapat dilihat pada halaman detail | Belum dijalankan | Bukti otomatis: `CatalogTest`; manual: `lintas-browser.md`. |
| Pelanggan dapat mengirim pesanan dan permintaan buket custom | Belum dijalankan | Bukti otomatis: `PlaceOrderTest`, `CustomRequestTest`; manual: `lintas-browser.md`. |
| Data divalidasi, pesanan tersimpan, dan nomor pesanan unik | Belum dijalankan | Bukti otomatis: `PlaceOrderTest`, `DatabaseFoundationTest`. |
| Admin dapat login dan hanya admin terautentikasi yang dapat membuka panel | Belum dijalankan | Bukti otomatis: `AdminAccessTest`. |
| Admin dapat mengelola produk dan kategori | Belum dijalankan | Bukti otomatis: `ProductManagementTest`, `CategoryManagementTest`; manual: `lintas-browser.md`. |
| Admin dapat melihat pesanan dan memperbarui statusnya | Belum dijalankan | Bukti otomatis: `OrderStatusTest`, `ReleaseFlowTest`; manual: `lintas-browser.md`. |
| Admin dapat mencatat pembayaran dan melihat riwayat pelanggan | Belum dijalankan | Bukti otomatis: `PaymentTest`, `CustomerHistoryTest`, `ReleaseFlowTest`. |
| Daftar tindak lanjut menampilkan pesanan yang perlu diperiksa | Belum dijalankan | Bukti otomatis: `AdminFlowTest`, `ReleaseFlowTest`. |
| Fitur stok sederhana tersedia jika masuk ruang lingkup | Belum dipastikan | Menunggu keputusan PO; bukti otomatis: `StockTest`. |
| Halaman utama dan alur pemesanan responsif | Belum diuji | Hasil manual harus dicatat di `lintas-browser.md`. |
| Pengujian alur utama dan UAT selesai, tanpa bug kritis yang belum ditangani | Belum dilakukan | Menunggu test suite dan UAT pemilik. |
| Dokumentasi dasar tersedia dan aplikasi dapat dijalankan di lingkungan target | Belum diuji | Perlu verifikasi deployment dan dokumentasi rilis. |

---

## 4. Temuan dan tindak lanjut

| No. | Temuan/status | Tingkat | Pemilik/tindak lanjut | Issue |
|---|---|---|---|---|
| 1 | Test suite Laravel tidak bisa dijalankan karena PHP dan dependensi Composer tidak tersedia di lingkungan ini. | Penghambat verifikasi | Jalankan `php artisan test` setelah lingkungan PHP disiapkan; catat jumlah hasilnya. | Belum dibuat |
| 2 | Type-check belum bisa selesai karena deklarasi route/action Wayfinder belum dihasilkan. | Penghambat verifikasi | Hasilkan deklarasi Wayfinder melalui setup proyek, lalu ulangi `npm run types:check`. | Belum dibuat |
| 3 | Uji lintas browser, keyboard, tombol Salin, HP sungguhan, dan UAT belum dilakukan. | Belum dinilai | Catat hasil nyata pada dokumen ini dan `lintas-browser.md`. | Belum dibuat |
