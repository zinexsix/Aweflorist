# Florify: Revisi Form Buket Custom Mengikuti Formulir Kertas AweFlorist

Kelompok 2 (CodeHive) · MI 3B · Proyek Utama (ISY3215)
Disusun oleh: Rofiq (Scrum Master). Product Owner: Nabilla.
Pelaksana: Rofiq (backend), Prety, Suci, Nabila (frontend), Latif (tambahan Bagian 7).

> **Cara memakai dokumen ini**
> 1. Semua pelaksana membaca **Bagian 1–3** sampai selesai.
> 2. Cari tugasmu di **Bagian 4**.
> 3. Ikuti **Bagian 5** untuk urutan kerja dan Git. Semua perintah Git kamu jalankan sendiri.
> 4. **Latif:** tugasmu ada di **Bagian 7** (tombol admin di navbar dan kategori harga tetap).

---

## 1. Latar belakang

Saat menerima pesanan buket, AweFlorist memakai formulir kertas **"Bouquet Order Form"**. Pemilik toko
ingin form buket custom di website memakai isian dan urutan yang sama, supaya data dari website bisa
langsung dicocokkan dengan formulir kertas.

Isian di formulir kertas, berurutan dari atas ke bawah:

| No. | Isian di kertas | Arti |
|---|---|---|
| 1 | Name | Nama pemesan |
| 2 | Order Date | Tanggal pesan |
| 3 | Bouquet Type | Jenis buket |
| 4 | Wrapping Color | Warna wrapping (kertas pembungkus) |
| 5 | Total Price | Total harga yang disepakati |
| 6 | Down Payment | Uang muka (DP) |
| 7 | Remaining Payment | Sisa pembayaran |
| 8 | Pick-Up Date | Tanggal ambil |
| 9 | Number | Nomor WhatsApp |
| 10 | G. card Message | Isi kartu ucapan (*greeting card*) |

Foto formulir yang sudah terisi **tidak** dimasukkan ke repo karena memuat nama dan nomor HP
pelanggan sungguhan. Minta foto kosongnya ke Nabilla bila perlu.

---

## 2. Apa yang berubah

### 2.1 Pemetaan isian kertas ke sistem

| Isian di kertas | Sekarang di sistem | Perubahan | Siapa yang mengisi |
|---|---|---|---|
| Name | `name` (Nama) | Tidak ada perubahan | Pelanggan |
| Order Date | `created_at`, belum ditampilkan | Tampilkan sebagai **"Tanggal pesan"** | Otomatis |
| Bouquet Type | `bouquet_type` (Jenis buket) | Tidak ada perubahan | Pelanggan |
| Wrapping Color | `theme_color` (Warna atau tema) | Label diganti **"Warna wrapping"**; nama kolom tetap `theme_color` | Pelanggan |
| Total Price | Belum ada (yang ada hanya `budget` = anggaran pelanggan) | Kolom baru `total_price`, diisi admin saat menyetujui | Admin |
| Down Payment | Belum ada | Kolom baru `down_payment` | Admin |
| Remaining Payment | Belum ada | **Tidak disimpan.** Dihitung `total_price - down_payment` | Otomatis |
| Pick-Up Date | `needed_at` (Tanggal dibutuhkan) | Label diganti **"Tanggal ambil"** | Pelanggan |
| Number | `phone` (Nomor WhatsApp) | Tidak ada perubahan | Pelanggan |
| G. card Message | Belum ada | Kolom baru `card_message`, boleh kosong, maksimal 200 huruf | Pelanggan |

### 2.2 Yang tetap

- `budget` tetap ada sebagai perkiraan dari pelanggan, labelnya diganti **"Perkiraan anggaran (Rp)"**.
  Harga akhir dicatat terpisah di `total_price` oleh admin.
- Isian **Catatan tambahan**, **Gambar referensi**, dan **Model acuan** tidak ada di kertas tetapi tetap
  dipertahankan dan diletakkan di bagian akhir form.
- Alur persetujuan (Menunggu, Disetujui, Ditolak) dan halaman admin lain tidak berubah.
- Nama kolom `theme_color` dan `needed_at` **tidak** di-rename, supaya tidak perlu migrasi data
  dan test lama tetap jalan. Hanya labelnya yang berubah.

### 2.3 Di luar cakupan revisi ini

- Mencetak formulir dari website.
- Mencatat pembayaran DP otomatis ke tabel `payments`. Pembayaran tetap dicatat lewat halaman
  pesanan seperti Sprint 3.
- Mengubah form pesanan produk biasa (`/pesan/...`).

### 2.4 Perlu dikonfirmasi PO (Nabilla)

- [ ] Apakah pelanggan masih perlu mengisi "Perkiraan anggaran", atau isian ini dihapus saja?
- [ ] Batas kartu ucapan 200 huruf sudah cukup?
- [ ] Apakah DP wajib diisi saat menyetujui? Usulan: boleh kosong (dianggap Rp 0).

Sambil menunggu jawaban, kerjakan sesuai usulan di dokumen ini.

---

## 3. Kontrak bersama (WAJIB diikuti semua orang)

Frontend dan backend dikerjakan terpisah. Nama di bawah ini **tidak boleh** diubah sendiri. Jika
ingin mengubahnya, bicarakan dulu di grup.

### 3.1 Database: tabel `custom_requests`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `card_message` | `string(200)`, nullable | Isi kartu ucapan dari pelanggan |
| `total_price` | `decimal(12,2)`, nullable | Diisi admin saat menyetujui |
| `down_payment` | `decimal(12,2)`, nullable | Diisi admin saat menyetujui |

### 3.2 Isian form yang dikirim

**Form pelanggan** (`POST /buket-custom`): tambahan isian `card_message`.

| Isian | Aturan | Pesan galat |
|---|---|---|
| `card_message` | `nullable`, `string`, `max:200` | `Pesan kartu ucapan maksimal 200 huruf.` |

**Form persetujuan admin** (`PATCH /admin/custom/{id}/persetujuan`): tambahan dua isian.

| Isian | Aturan | Pesan galat |
|---|---|---|
| `total_price` | wajib jika `approval_status = disetujui`, `integer`, `min:10000`, `max:100000000` | `Total harga wajib diisi saat menyetujui.` |
| `down_payment` | `nullable`, `integer`, `min:0`, `lte:total_price` | `DP tidak boleh lebih dari total harga.` |

Jika permintaan **ditolak**, `total_price` dan `down_payment` diisi `null`.

### 3.3 Props Inertia (dikirim backend, dibaca frontend)

Ditambahkan ke `customRequest` di halaman `public/custom-confirmation` dan ke `request` di
`admin/custom-requests/show`. Backend mengambilnya dari `CustomRequest::orderFormProps()`:

```ts
orderDate: string;              // 'YYYY-MM-DD', dari created_at
cardMessage: string | null;
totalPrice: number | null;      // rupiah, bilangan bulat
downPayment: number | null;
remainingPayment: number | null; // totalPrice - (downPayment ?? 0); null jika totalPrice null
```

Tipe TypeScript-nya ditambahkan oleh **Rofiq** ke `resources/js/types/florify.ts`
(`CustomRequestSummary`) dan `resources/js/types/admin.ts`, supaya tiga anggota frontend tidak
mengubah file tipe yang sama.

### 3.4 Label yang dipakai di semua halaman

Gunakan teks dan urutan ini persis sama di form, halaman konfirmasi, pesan WhatsApp, dan halaman admin:

1. Nama
2. Tanggal pesan
3. Jenis buket
4. Warna wrapping
5. Total harga
6. DP
7. Sisa pembayaran
8. Tanggal ambil
9. Nomor WhatsApp
10. Pesan kartu ucapan

Isian nomor 2 dan 5–7 tidak muncul di form pelanggan karena diisi otomatis atau oleh admin.
Selama admin belum menyetujui, nomor 5–7 ditampilkan sebagai **"Menunggu konfirmasi admin"**.

---

## 4. Pembagian tugas

| Anggota | Peran | Branch | Mulai |
|---|---|---|---|
| Rofiq | Backend + tipe TS | `feature/rofiq-revisi-custom-backend` | Pertama |
| Prety | Form pelanggan | `feature/prety-revisi-custom-form` | Setelah PR Rofiq di-merge |
| Suci | Halaman konfirmasi + pesan WhatsApp lanjutan | `feature/suci-revisi-custom-konfirmasi` | Setelah PR Rofiq di-merge |
| Nabila | Halaman detail admin + form persetujuan | `feature/nabila-revisi-custom-admin` | Setelah PR Rofiq di-merge |
| Latif | Tombol admin di navbar + kategori harga tetap (Bagian 7) | `feature/latif-revisi-tombol-admin`, `feature/latif-revisi-kategori-harga` | Kapan saja |

Prety, Suci, dan Nabila bekerja di file yang berbeda, jadi ketiganya bisa dikerjakan bersamaan.

### 4.1 Rofiq: backend

**File:**

| File | Perubahan |
|---|---|
| `database/migrations/2026_12_01_000001_add_order_form_fields_to_custom_requests_table.php` (baru) | Tambah `card_message`, `total_price`, `down_payment`; `down()` menghapus ketiganya |
| `app/Models/CustomRequest.php` | Tambah ke `#[Fillable]`; cast `total_price` dan `down_payment` ke `decimal:2` |
| `app/Http/Requests/Public/StoreCustomRequestRequest.php` | Aturan `card_message` (Bagian 3.2). Ganti teks galat dan atribut `theme_color` menjadi "warna wrapping", `needed_at` menjadi "tanggal ambil", `budget` menjadi "perkiraan anggaran" |
| `app/Http/Controllers/Public/CustomRequestController.php` | Simpan `card_message` di `saveRequest()`; tambah props Bagian 3.3 di `confirmation()` |
| `app/Support/WhatsApp.php` (`customRequestMessage`) | Urutan baris mengikuti Bagian 3.4; tambah "Tanggal pesan" dan "Pesan kartu ucapan" (jika diisi) |
| `app/Http/Requests/Admin/CustomRequestApprovalRequest.php` | Aturan `total_price` dan `down_payment` (Bagian 3.2) |
| `app/Http/Controllers/Admin/CustomRequestController.php` | `approval()` menyimpan dua kolom harga (atau `null` saat ditolak); `show()` mengirim props Bagian 3.3 |
| `resources/js/types/florify.ts`, `resources/js/types/admin.ts` | Tambah lima field Bagian 3.3 |

**Test yang wajib ditambah atau diubah:**

- `tests/Feature/CustomRequestTest.php`
  - `card_message` tersimpan.
  - Isian lebih dari 200 huruf ditolak dengan pesan galat Bagian 3.2.
  - Pesan WhatsApp memuat "Warna wrapping", "Tanggal ambil", dan "Pesan kartu ucapan".
- `tests/Feature/Admin/CustomRequestManagementTest.php`
  - Menyetujui tanpa `total_price` ditolak.
  - DP lebih besar dari total ditolak.
  - Setelah disetujui, `remainingPayment` di props sama dengan total dikurangi DP.
  - Saat ditolak, kolom harga menjadi `null`.
- `tests/Feature/Admin/AdminFlowTest.php`: langkah "Setujui" (baris `approval_status => 'disetujui'`)
  **harus** ditambah `total_price`. Tanpa ini test lama gagal.

**Selesai jika:** `php artisan test`, `vendor/bin/pint --test`,
`vendor/bin/phpstan analyse --memory-limit=1G`, `npm run types:check` lulus.

### 4.2 Prety: form pelanggan

**File:** `resources/js/components/florify/custom-bouquet-form.tsx`
(dan teks pengantar di `resources/js/pages/public/custom-bouquet.tsx` jika perlu).

- Susun ulang isian mengikuti urutan kertas: Nama, Jenis buket, Warna wrapping, Tanggal ambil,
  Nomor WhatsApp, Pesan kartu ucapan. Setelah itu: Perkiraan anggaran, Model acuan, Catatan
  tambahan, Gambar referensi.
- Ganti label sesuai Bagian 2.1 dan 3.4.
- Tambah `<textarea name="card_message">`, tidak wajib, dengan penghitung huruf `0/200` dan
  `maxLength={200}`. Contoh placeholder: `Contoh: Happy Graduation, Fina!`.
- Tampilkan galat `errors.card_message` lewat `FormField` seperti isian lain.

**Selesai jika:** `npm run check` dan `npm run types:check` lulus. Form rapi di lebar 375 px dan
1440 px. Kirim form dengan dan tanpa kartu ucapan, lalu cek keduanya tersimpan.

### 4.3 Suci: halaman konfirmasi dan pesan WhatsApp lanjutan

**File:** `resources/js/pages/public/custom-confirmation.tsx`, `resources/js/lib/whatsapp.ts`
(`customRequestFollowUpMessage`).

- Tampilkan rincian permintaan dengan urutan dan label Bagian 3.4, mulai dari "Tanggal pesan".
- Total harga, DP, dan Sisa pembayaran:
  - Jika `totalPrice` masih `null`, tampilkan "Menunggu konfirmasi admin".
  - Jika sudah ada, tampilkan dengan `formatRupiah`.
- "Pesan kartu ucapan" hanya tampil jika diisi. Tampilkan apa adanya dengan baris baru dipertahankan
  (`whitespace-pre-line`).
- Pesan WhatsApp lanjutan: ganti "Warna/tema" menjadi "Warna wrapping", "Tanggal dibutuhkan" menjadi
  "Tanggal ambil", tambah "Tanggal pesan" dan "Pesan kartu ucapan" (jika diisi).

**Selesai jika:** `npm run check` dan `npm run types:check` lulus. Halaman konfirmasi dicek dalam dua
keadaan (menunggu dan disetujui) di lebar 375 px dan 1440 px.

### 4.4 Nabila: halaman detail admin

**File:** `resources/js/pages/admin/custom-requests/show.tsx`.

- Kartu rincian diberi judul **"Formulir Pesanan Buket"**, dengan baris mengikuti urutan Bagian 3.4
  supaya mudah dicocokkan dengan formulir kertas.
- Form persetujuan:
  - Tambah isian **Total harga (Rp)** dan **DP (Rp)**, tampil hanya saat memilih "Disetujui".
  - Di bawahnya tampilkan **Sisa pembayaran** yang dihitung langsung saat admin mengetik.
  - Tampilkan galat `errors.total_price` dan `errors.down_payment`.
- Setelah disetujui, tampilkan Total harga, DP, dan Sisa pembayaran di kartu rincian.

**Selesai jika:** `npm run check` dan `npm run types:check` lulus. Cek di lebar 375 px dan 1440 px:
- menyetujui dengan DP;
- menyetujui tanpa DP;
- mencoba DP lebih besar dari total (harus muncul galat);
- menolak permintaan.

---

## 5. Urutan kerja dan Git

1. **Rofiq** membuat branch dari `main` terbaru, mengerjakan Bagian 4.1, membuka PR ke `main`.
   Setelah CI hijau dan di-review satu anggota, PR di-merge.
2. Setelah PR Rofiq di-merge, **Prety, Suci, dan Nabila** masing-masing menjalankan:

   ```bash
   git switch main
   git pull origin main
   git switch -c feature/<nama>-revisi-custom-<bagian>
   php artisan migrate        # kolom baru dari PR Rofiq
   ```

3. Kerjakan bagian masing-masing. Commit kecil dan jelas, misalnya:

   ```bash
   git add resources/js/components/florify/custom-bouquet-form.tsx
   git commit -m "feat(custom): urutan dan label form mengikuti formulir kertas"
   git push -u origin feature/prety-revisi-custom-form
   ```

4. Buka PR **langsung ke `main`**, bukan ke branch teman. Satu PR untuk satu bagian.
5. Jika `main` berubah sebelum PR-mu di-merge:

   ```bash
   git fetch origin
   git merge origin/main
   ```

6. Jangan `git add -A` atau `git add .`. Tambahkan file milikmu satu per satu. Jangan ikut meng-commit
   file hasil `wayfinder:generate` yang tidak berhubungan.

### Checklist PR

- [ ] Hanya file di bagianmu (Bagian 4) yang berubah.
- [ ] Label dan urutan sama dengan Bagian 3.4.
- [ ] `npm run check` dan `npm run types:check` lulus (frontend), atau seluruh test dan lint lulus (backend).
- [ ] Dicek di lebar 375 px dan 1440 px, tanpa error di console.
- [ ] Deskripsi PR menyebut "Revisi form custom" dan bagianmu.

---

## 6. Selesai bersama (Definition of Done revisi)

- [ ] Form pelanggan memakai urutan dan label formulir kertas, termasuk isian kartu ucapan.
- [ ] Admin bisa mencatat total harga dan DP saat menyetujui; sisa pembayaran dihitung otomatis.
- [ ] Halaman konfirmasi pelanggan, pesan WhatsApp, dan halaman admin menampilkan data yang sama
      dengan label yang sama.
- [ ] Data lama (tanpa kartu ucapan dan tanpa harga) tetap tampil tanpa error.
- [ ] Semua PR di-merge ke `main` dan CI hijau.
- [ ] Nabilla (PO) mencocokkan satu permintaan di website dengan formulir kertas, lalu menyetujuinya.

---

## 7. Tambahan revisi: tugas Latif

Dua tambahan ini tidak berhubungan dengan form custom, jadi Latif bisa mulai kapan saja. Buat
**dua PR terpisah** ke `main`.

### 7.1 Kondisi sekarang

| Permintaan | Sudah ada? | Keterangan |
|---|---|---|
| Tombol admin di navbar | **Belum** | `site-header.tsx` hanya berisi Beranda, Katalog, Kategori, Buket Custom, Cara Pesan, Kontak. Admin harus mengetik `/login` sendiri. |
| Nama buket bisa diedit | **Sudah** | Admin → Produk → Ubah (`/admin/produk/{id}/ubah`), isian "Nama produk". |
| Kategori menentukan harga | **Belum** | Kategori sekarang berupa **rentang** harga (5 kategori, misalnya "Di bawah Rp50.000"). Harga diisi per produk, lalu produk dipindah otomatis ke rentangnya (`app/Support/PriceCategory.php`). |

Nama produk sekarang masih nama sementara, misalnya `Buket Rp15.000 · 01`. Setelah revisi ini,
admin cukup memilih kategori harga dan mengganti namanya, misalnya menjadi "Buket Mawar Pink".

### 7.2 Tombol admin di navbar

**Branch:** `feature/latif-revisi-tombol-admin`
**File:** `resources/js/components/florify/site-header.tsx`

- Tambah tombol **"Admin"** di sisi kanan navbar (desktop) dan di menu mobile.
- Tujuan link: `admin.dashboard` (`/admin`). Tamu otomatis diarahkan ke `/login`, dan admin yang
  sudah login langsung masuk dashboard. Tidak perlu logika tambahan.
- Pakai `<Link>` dengan `className={brandButtonVariants({ variant: 'outline' })}`
  (`resources/js/components/florify/brand-button.tsx`), supaya gayanya sama dengan tombol lain.
- Tambah satu test di `tests/Feature/PublicPagesTest.php` hanya jika perlu. Cukup cek manual: klik
  tombol saat belum login (masuk halaman login) dan saat sudah login (masuk dashboard).

**Selesai jika:** `npm run check` dan `npm run types:check` lulus, tombol terlihat dan bisa diklik
di lebar 375 px dan 1440 px.

### 7.3 Kategori harga tetap

**Aturan baru:**

1. Setiap kategori punya **satu harga tetap**, misalnya kategori "Buket Rp15.000" berharga Rp15.000.
2. Produk **mengikuti harga kategorinya**. Harga tidak lagi diisi di form produk.
3. Admin mengubah **nama buket** di form produk. Nama boleh apa saja, kategori dan harga tetap.
4. Jika harga kategori diubah, harga semua produk di kategori itu ikut berubah. Pesanan lama tidak
   ikut berubah karena harganya sudah disalin ke `order_items`.
5. Kategori tanpa harga (`price = null`, misalnya Premium) berarti "harga dikonfirmasi admin".
   Kategori seperti ini tidak mengubah harga produknya.
6. Menjalankan `CatalogSeeder` ulang tidak menimpa nama buket yang sudah diganti admin. Kategori
   rentang lama dihapus otomatis setelah kosong, jadi `migrate:fresh` tidak wajib:
   cukup `php artisan migrate` lalu `php artisan db:seed --class=CatalogSeeder`.

**Daftar kategori baru** (dari harga yang ada di data katalog sekarang):

Rp15.000, Rp35.000, Rp50.000, Rp55.000, Rp70.000, Rp75.000, Rp80.000, Rp90.000, Rp100.000,
mulai Rp100.000, Rp110.000, Rp120.000, Rp125.000, Rp150.000, dan Premium (harga dikonfirmasi).
Totalnya 15 kategori, dan nama tiap kategori mengikuti harganya, misalnya "Buket Rp15.000".

**Branch:** `feature/latif-revisi-kategori-harga`

| File | Perubahan |
|---|---|
| `database/migrations/2026_12_01_000002_add_price_to_categories_table.php` (baru) | Tambah `price` `decimal(12,2)` nullable dan `price_from` boolean default `false` |
| `app/Models/Category.php` | Tambah ke `#[Fillable]` dan cast. Saat `price` atau `price_from` berubah: `$category->products()->update([...])` |
| `app/Models/Product.php` | Ganti logika pindah-rentang di event `saving`: saat produk dibuat atau `category_id` berubah, salin `price` dan `price_from` dari kategori |
| `app/Support/PriceCategory.php` | Hapus. Pemakaiannya diganti aturan baru di atas (cek dengan `grep -rn PriceCategory app database tests`) |
| `resources/js/data/catalog.json` + `database/seeders/CatalogSeeder.php` | Kategori diganti 15 kategori harga tetap; setiap produk diarahkan ke kategori sesuai harganya sekarang |
| `app/Http/Requests/Admin/CategoryRequest.php` | Aturan `price` (`nullable`, `integer`, `min:1000`, `max:100000000`) dan `price_from` (`boolean`) |
| `app/Http/Requests/Admin/ProductRequest.php` | Hapus aturan `price` dan `price_from` |
| `app/Http/Controllers/Admin/CategoryController.php`, `ProductController.php` | Kirim harga kategori ke halaman; simpan harga kategori |
| `resources/js/pages/admin/categories/index.tsx` | Kolom **Harga** di tabel; isian Harga dan "Harga mulai" di form tambah dan ubah |
| `resources/js/pages/admin/products/form.tsx` | Hapus isian Harga dan "Harga mulai". Pilihan kategori menampilkan harganya, misalnya `Buket Rp15.000 (Rp15.000)` |
| `resources/js/types/admin.ts` | Tambah `price` dan `priceFrom` di tipe kategori admin |

**Test:**

- Ganti `tests/Feature/PriceCategoryTest.php` dengan test aturan baru:
  - produk baru mendapat harga kategorinya;
  - pindah kategori mengubah harga;
  - mengubah harga kategori mengubah harga semua produknya;
  - harga pesanan lama tidak berubah;
  - `price` yang dikirim lewat form produk diabaikan.
- Sesuaikan `tests/Feature/Admin/ProductManagementTest.php`, yang sekarang masih mengirim `price`
  di form produk, dan tambah test harga di `tests/Feature/Admin/CategoryManagementTest.php`.

**Database lokal:** setelah `git pull`, semua anggota menjalankan
`php artisan migrate` lalu `php artisan db:seed --class=CatalogSeeder`. Data pesanan dan nama buket
yang sudah diganti tetap aman.

**Perlu dikonfirmasi PO (Nabilla):**

- [ ] 15 kategori akan tampil sebagai 15 tombol filter di halaman Katalog. Diterima, atau filter
      katalog tetap memakai rentang harga?
- [ ] Penamaan kategori "Buket Rp15.000" sudah sesuai?

**Selesai jika:** `php artisan test`, `vendor/bin/pint --test`,
`vendor/bin/phpstan analyse --memory-limit=1G`, `npm run check`, `npm run types:check` lulus.
Cek manual: ubah nama satu buket, ubah harga satu kategori, lalu lihat hasilnya di katalog publik.

### 7.4 Kemungkinan bentrok

`resources/js/types/admin.ts` juga diubah Rofiq (Bagian 4.1). Sebelum membuka PR, jalankan
`git fetch origin && git merge origin/main`. Jika muncul konflik, simpan perubahan keduanya karena
tipe yang diubah berbeda.
