# Florify - Naskah Demo dan Presentasi

**Pemilik dokumen:** Rofiq (US-38)
**Status:** Draf. Latihan, video cadangan, dan slide belum dibuat.
**Perkiraan waktu:** 15 menit (usulan; sesuaikan dengan waktu dari dosen)

Demo dijalankan dari **alamat hosting**, bukan laptop. Hosting harus sudah memakai versi Sprint 4
(`doc/deploy/DEPLOY_AWS_EC2.md` Bagian 10), karena "Jadikan pesanan" dan "Riwayat status" belum ada
di versi sebelumnya.

---

## 1. Persiapan (sehari sebelum demo)

- [ ] Hosting sudah versi terbaru dan pemeriksaan Bagian 9 panduan deploy lulus.
- [ ] Data demo di Bagian 2 sudah dimasukkan lewat website, bukan lewat phpMyAdmin.
- [ ] Laptop sudah login admin; HP sudah membuka beranda.
- [ ] HP dan laptop bisa ditampilkan ke layar.
- [ ] Pemilik nomor WhatsApp toko diberi tahu. Saat demo, WhatsApp cukup **dibuka**; pesannya tidak dikirim.
- [ ] Video cadangan sudah ada di laptop dan bisa diputar tanpa internet.
- [ ] Notifikasi pribadi di HP dan laptop dimatikan.

## 2. Data demo

Semua nama adalah rekaan. Pakai nomor HP anggota tim dengan izinnya, jangan nomor pelanggan asli.
Tanggal dibutuhkan diisi 3-7 hari setelah hari demo.

| No. | Pelanggan | Isi | Keadaan sebelum demo |
|---|---|---|---|
| 1 | Rani Permata | Pesanan 1 buket dari katalog | Selesai, Lunas |
| 2 | Dimas Saputra | Pesanan 2 buket dari katalog | Diproses, DP sudah diverifikasi |
| 3 | Maya Lestari | Pesanan 1 buket dari katalog | Menunggu Konfirmasi |
| 4 | Fajar Nugraha | Buket custom untuk wisuda, dengan gambar referensi | Menunggu persetujuan |
| 5 | Sinta Amelia | Pesanan 1 buket | **Dibuat langsung saat demo** |

Setelah demo, batalkan pesanan yang belum selesai supaya tidak tercampur dengan pesanan asli.

## 3. Alur demo

| No. | Menit | Layar | Yang dilakukan | Yang disampaikan |
|---|---|---|---|---|
| 1 | 0-1 | HP | Buka beranda, lalu katalog; pilih satu kategori | Pelanggan melihat produk dan harga tanpa bertanya lewat chat |
| 2 | 1-3 | HP | Buka satu produk, isi formulir sebagai Sinta Amelia, tekan "Kirim & Lanjut ke WhatsApp" | Pesanan tersimpan dan mendapat nomor AWF; WhatsApp terbuka dengan pesan yang sudah terisi |
| 3 | 3-4 | Laptop | Buka Dashboard, tekan "Lihat tindak lanjut" | Pesanan Sinta langsung muncul, jadi tidak ada yang terlewat |
| 4 | 4-5 | Laptop | Buka pesanan Sinta, ubah status ke Dikonfirmasi dengan catatan, tekan "Simpan Status" | Kartu "Riwayat status" mencatat waktu, nama admin, dan catatan |
| 5 | 5-7 | Laptop | Isi nominal dan tekan "Catat Pembayaran", tekan "Verifikasi", lalu ubah status pembayaran ke Lunas | Status pembayaran terpisah dari status pesanan |
| 6 | 7-9 | Laptop | Buka permintaan Fajar di Buket Custom, setujui dengan total harga dan DP | Harga custom disepakati dulu; sisa pembayaran dihitung otomatis |
| 7 | 9-10 | Laptop | Tekan "Jadikan pesanan", lalu "Ya, jadikan pesanan" | Permintaan hanya bisa menjadi satu pesanan, dan keputusannya terkunci |
| 8 | 10-11 | Laptop | Buka Pelanggan, pilih Rani Permata | Riwayat pelanggan terkumpul di satu tempat |

**Kalau internet bermasalah:** putar video cadangan dan lanjutkan penjelasan dari langkah yang sama.

## 4. Isi slide

| No. | Judul | Isi | Sumber |
|---|---|---|---|
| 1 | Masalah toko | Detail pesanan tersebar di chat, pesan terlewat, stok dan pembayaran dicatat manual | PRD 1.1 dan 1.2 |
| 2 | Solusi | Katalog, formulir pesanan, buket custom, dan panel admin; WhatsApp tetap dipakai | PRD 1.3 |
| 3 | Demo | Alur Bagian 3 | - |
| 4 | Arsitektur | Browser, Nginx, Laravel 13, Inertia dan React 19, MySQL; satu server AWS EC2 | Kode dan panduan deploy |
| 5 | Pembagian tugas | Tabel Bagian 5 | Dokumen pembagian tugas |
| 6 | Hasil uji | Jumlah test, hasil lintas browser, temuan | `uji-penerimaan.md`, `lintas-browser.md` |
| 7 | Hasil UAT | Skenario, hasil, dan masukan pemilik | `uat.md` (menunggu US-36) |
| 8 | Rencana lanjutan | Laporan penjualan dan unduh CSV; masukan UAT yang belum dikerjakan | Dokumen Sprint 4 Bagian 1 |

> PRD 8.2 masih menggambarkan Blade dan Alpine.js. Aplikasinya memakai Inertia dan React, jadi slide
> arsitektur mengikuti aplikasi. Siapkan jawabannya bila ditanya.

Isi slide 6 dan 7 hanya dengan hasil yang benar-benar tercatat. Yang belum diuji ditulis "belum diuji".

## 5. Pembagian bicara

Setiap anggota menjelaskan story yang dikerjakannya sendiri.

| Bagian | Pembicara | Story |
|---|---|---|
| Masalah, solusi, arsitektur, rilis | Rofiq | US-35 |
| Langkah 1: katalog dan pencarian | Latif | US-10, US-11 |
| Langkah 2: pesanan pelanggan | Suci | US-12, US-13 |
| Langkah 3: dashboard dan tindak lanjut | Suci | US-23 |
| Tampilan panel admin | Prety | US-29 |
| Langkah 4: status dan riwayatnya | Latif | US-32 |
| Langkah 5: pembayaran | Nabila | US-26 |
| Langkah 6: persetujuan buket custom | Prety | US-24 |
| Langkah 7: custom menjadi pesanan | Latif | US-31 |
| Langkah 8: riwayat pelanggan | Nabila | US-27 |
| Hasil uji | Suci | US-34 |
| Hasil UAT dan rencana lanjutan | Nabila | US-36 |

Untuk persiapan, pakai Prompt G di `doc/SPRINT_3_WORK_DISTRIBUTION.md` Bagian 9.

## 6. Video cadangan

Rekam langkah 1-8 dari hosting setelah latihan berhasil. Simpan di laptop dan Google Drive tim.
Video **tidak** dimasukkan ke repo.

- [ ] Sudah direkam
- [ ] Sudah dicoba diputar tanpa internet

## 7. Catatan latihan

Diisi setelah latihan benar-benar dilakukan.

| Tanggal | Hadir | Lama | Yang perlu diperbaiki |
|---|---|---|---|
| | | | |
