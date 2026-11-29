# Florify — Uji Penerimaan Sprint 3

**Pemilik dokumen:** Nabilla (Product Owner)
**Diuji oleh:** Rofiq (Scrum Master), mewakili Suci (US-28). Uji di HP sungguhan oleh PO masih perlu dilakukan.
**Tanggal uji:** 29 November 2026
**Lingkungan uji:** laptop Fedora, `php artisan serve` + `npm run build`, Chrome headless (`chrome-headless-shell` 159) di lebar 375 px dan 1440 px, database SQLite sementara hasil `php artisan migrate --seed` ditambah 6 pesanan, 2 pembayaran, dan 3 permintaan custom dari factory. Kode yang diuji: `main` setelah PR #23–#27 (US-24, US-27, US-22, US-26, US-25) di-merge, ditambah branch `feature/suci-us28-uji-admin`.

Dokumen ini mencatat keputusan Product Owner, hasil pengujian otomatis, dan hasil
uji manual panel admin Sprint 3 (PRD §12 DoD Sprint 3, §13.2, §13.4).

---

## 1. Keputusan PO

> **Status 29 November 2026: belum dikonfirmasi.** Jawaban harus dari Nabilla
> bersama pemilik toko. Sementara itu sistem memakai usulan Sprint 3.

### 1.1 Apakah AweFlorist mencatat stok produk jadi? (US-25, PRD §15)

- **Keputusan:** _(isi: dipakai / tidak dipakai)_
- **Catatan:** Fitur stok (US-25) sudah di `main` tetapi belum tampil ke pelanggan. Stok `null` berarti "tidak dikelola". Jika tidak dipakai, menu "Stok" cukup disembunyikan di Sprint 4.

### 1.2 Apakah daftar status pesanan sudah sesuai alur toko?

Status yang dipakai: Baru, Menunggu Konfirmasi, Dikonfirmasi, Diproses, Siap Diambil/Dikirim, Selesai, Dibatalkan. Selesai dan Dibatalkan adalah status akhir.

- **Keputusan:** _(isi: sesuai / perlu diubah, sebutkan)_
- **Catatan:** _(isi)_

### 1.3 Status pembayaran dan metode bayar

Status: Belum Dibayar, DP, Lunas, Dikembalikan, Tidak Berlaku. Metode: Transfer Bank, Tunai, QRIS, Lainnya.

- **Keputusan:** _(isi: sesuai / perlu diubah)_
- **Catatan:** _(isi)_

---

## 2. Pengujian otomatis

Berkas: `tests/Feature/Admin/AdminFlowTest.php`

| Skenario | Hasil |
|---|---|
| Tamu ditolak (diarahkan ke `/login`) di **setiap** rute `admin.*` (28 rute, diambil langsung dari daftar rute) dan tidak ada data yang berubah | Lulus |
| Pelanggan memesan lewat formulir → admin login → pesanan muncul di tindak lanjut dashboard → detail → status Dikonfirmasi → catat pembayaran (status bayar belum berubah) → verifikasi → status pembayaran Lunas → pesanan hilang dari tindak lanjut dan tercatat di riwayat pelanggan | Lulus |
| Pelanggan mengirim buket custom → konfirmasi "Menunggu persetujuan admin" → admin melihatnya di dashboard dan daftar menunggu → Setujui → halaman konfirmasi pelanggan menampilkan "Disetujui" | Lulus |

Test per story: `AdminAccessTest`, `ProductManagementTest`, `CategoryManagementTest`,
`OrderListTest`, `OrderStatusTest`, `DashboardTest`, `CustomRequestManagementTest`,
`StockTest`, `PaymentTest`, `CustomerHistoryTest` (79 test di `tests/Feature/Admin`).

Seluruh test proyek pada tanggal uji: **216 lulus, 0 gagal, 0 dilewati**
(`php artisan test`), ditambah `npm run check`, `npm run types:check`, Pint, dan
PHPStan lulus. CI GitHub hijau di setiap PR Sprint 3.

```bash
php artisan test --filter=AdminFlowTest
```

---

## 3. Uji manual panel admin (375 px dan 1440 px)

Setiap halaman dibuka setelah login. "Scroll halaman" = lebar dokumen melebihi
layar; "Tabel" = tabel bisa digeser di dalam kotaknya.

| Halaman | 375 px | 1440 px | Error Console | Catatan |
|---|---|---|---|---|
| Dashboard `/admin` | Tanpa scroll halaman, tabel digeser | Tabel muat | Tidak ada | |
| Produk `/admin/produk` | Tanpa scroll halaman, tabel digeser | Tabel muat | Tidak ada | |
| Ubah produk `/admin/produk/{id}/ubah` | Tanpa scroll halaman | Rapi | Tidak ada | |
| Kategori `/admin/kategori` | Tanpa scroll halaman, tabel digeser | Tabel muat | Tidak ada | |
| Acara `/admin/acara` | Tanpa scroll halaman, tabel digeser | Tabel muat | Tidak ada | |
| Pesanan `/admin/pesanan` | Tanpa scroll halaman, tabel digeser | Tabel muat | Tidak ada | |
| Detail pesanan (status + pembayaran) | Kartu bertumpuk, form status dan pembayaran terbaca | Dua kolom | Tidak ada | Badge status berisi teks |
| Buket custom `/admin/custom` | Tanpa scroll halaman, tabel digeser | Tabel muat | Tidak ada | |
| Detail buket custom | Tanpa scroll halaman | Rapi | Tidak ada | |
| Pelanggan `/admin/pelanggan` | Tanpa scroll halaman, tabel digeser | Tabel muat | Tidak ada | |
| Detail pelanggan | Tanpa scroll halaman, dua tabel digeser | Tabel muat | Tidak ada | Lihat temuan no. 1 |
| Stok `/admin/stok` | Tanpa scroll halaman, dua tabel digeser | Tabel muat | Tidak ada | |

Yang belum dicek:

- [ ] Uji di HP sungguhan oleh PO (yang di atas memakai emulasi lebar layar).
- [ ] Semua formulir bisa diisi hanya dengan keyboard.
- [ ] Klik tombol satu per satu di browser (alur klik diuji lewat test otomatis, bukan manual).

---

## 4. Temuan dan tindak lanjut

| No. | Temuan | Tingkat keparahan | Pemilik story | Issue |
|---|---|---|---|---|
| 1 | Di 375 px, teks tabel kosong (mis. "Belum ada permintaan buket custom.") ikut tergeser dan terpotong karena tabel memakai lebar minimum 640 px | Rendah | Latif (US-18, `AdminTable`) | Belum dibuat |
| 2 | Cari nomor CST di daftar buket custom mengabaikan filter persetujuan (kondisi `orWhereHas` tidak dikelompokkan) | Sedang | Prety (US-24) | Diperbaiki di PR #23 + test regresi |
| 3 | Branch stok berisi `scripts/push.mjs` (menjalankan `git add -A`) dan 13 file auth/settings yang diubah karena Wayfinder dijalankan tanpa `--with-form` | Sedang | Prety (US-25) | Dirapikan di PR #27 |
| 4 | Data factory pesanan: total tidak sama dengan jumlah subtotal item (hanya data test/demo) | Rendah | Latif (US-09) | Sama dengan temuan Sprint 2 no. 4 |

---

## 5. Kesimpulan (DoD Sprint 3, PRD §12)

- [x] Semua halaman `/admin` hanya bisa dibuka setelah login; tamu diarahkan ke halaman login.
- [x] Tidak ada yang bisa membuat akun sendiri lewat `/register` (US-18, `AdminAccessTest`).
- [x] Admin dapat mengelola produk, kategori, pesanan, pembayaran, dan permintaan custom.
- [x] Status pesanan dan status pembayaran disimpan dan diubah secara terpisah.
- [x] Riwayat pesanan tetap terbaca walau produk diubah atau dinonaktifkan (snapshot).
- [x] Test akses tanpa login dan alur admin lulus.
- [x] Semua PR di-merge ke `main`, CI GitHub hijau (US-28 menyusul lewat PR-nya sendiri).
- [x] Halaman admin diuji di 375 px dan 1440 px; tabel bisa digeser ke samping di layar kecil. *Emulasi lebar layar; uji HP sungguhan belum.*
- [ ] Keputusan PO (Bagian 1) sudah lengkap. *Belum; menunggu Nabilla dan pemilik toko.*
