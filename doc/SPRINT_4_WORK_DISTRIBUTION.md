# Florify — Sprint 4: Integrasi, Pengujian, dan Rilis

Kelompok 2 (CodeHive) · MI 3B · Proyek Utama (ISY3215)
Disusun oleh: Rofiq (Scrum Master). Product Owner: Nabilla (di tabel tugas ditulis "Nabila", orang yang sama).

> **Cara memakai dokumen ini**
> 1. Baca **Bagian 1–4** sampai selesai (semua anggota).
> 2. Cari user story milikmu di **Bagian 5**.
> 3. Aturan Git, cara membuat PR, dan cara mengatasi konflik **sama dengan Sprint 3**: lihat `doc/SPRINT_3_WORK_DISTRIBUTION.md` Bagian 6. Semua perintah Git **kamu jalankan sendiri**, dari akun GitHub-mu sendiri.
> 4. Boleh memakai OpenCode: salin prompt di **Bagian 8**.

---

## Daftar isi

1. [Tujuan Sprint 4](#1-tujuan-sprint-4)
2. [Kondisi proyek sekarang](#2-kondisi-proyek-sekarang)
3. [Pembagian tugas & urutan kerja](#3-pembagian-tugas--urutan-kerja)
4. [Kontrak bersama (WAJIB diikuti semua orang)](#4-kontrak-bersama-wajib-diikuti-semua-orang)
5. [Detail per user story](#5-detail-per-user-story)
6. [Checklist Pull Request](#6-checklist-pull-request)
7. [Tugas Rofiq (koordinator)](#7-tugas-rofiq-koordinator)
8. [Prompt OpenCode (salin-tempel)](#8-prompt-opencode-salin-tempel)

---

## 1. Tujuan Sprint 4

**Sprint goal (usulan, disahkan saat Sprint Planning):**
Pemilik AweFlorist dapat memakai Florify secara online, dengan panel admin yang tampilannya menyatu dengan landing page, setelah alur utamanya diuji bersama tim dan disetujui pemilik.

Sumber: PRD §12 "Sprint 4 — Integrasi, Pengujian, dan Rilis", §13 strategi pengujian, §16 deliverables, §17 kriteria penerimaan akhir, dan pekerjaan yang ditunda dari Sprint 3.

**Masuk Sprint 4**
- **Perombakan tampilan panel admin**: warna dan komponen mengikuti landing page.
- Rilis ke hosting dengan HTTPS dan cadangan data.
- Uji responsif, lintas browser, dan keyboard.
- UAT bersama pemilik toko.
- Panduan admin dan dokumentasi teknis.
- Demo dan presentasi akhir.
- Fitur yang ditunda dari Sprint 3: buket custom menjadi pesanan dan riwayat status pesanan.
- Perbaikan temuan uji Sprint 2 dan 3.

**Ditunda ke backlog:** laporan penjualan dan unduh CSV. Fitur ini bukan persyaratan PRD, dan kapasitasnya dipakai untuk perombakan panel admin.

**Tidak masuk Sprint 4** (PRD §2.2): payment gateway, API WhatsApp/Instagram, akun pelanggan, akuntansi lengkap, multi-cabang.

**Definition of Done Sprint 4** (PRD §12):
- [ ] Semua kriteria penerimaan akhir PRD §17 terpenuhi dan tercatat di `doc/sprint-4/uji-penerimaan.md`.
- [ ] Semua halaman admin memakai warna dan komponen landing page, tanpa ada fungsi yang hilang.
- [ ] Tidak ada bug kritis yang diketahui pada alur utama.
- [ ] UAT dengan pemilik selesai dan hasilnya dicatat di `doc/sprint-4/uat.md`.
- [ ] Aplikasi berjalan di hosting lewat HTTPS.
- [ ] Panduan admin dan README sudah sesuai kondisi aplikasi.
- [ ] Semua PR di-merge ke `main`, CI GitHub hijau.
- [ ] Demo sudah dilatih minimal satu kali dari URL hosting.

---

## 2. Kondisi proyek sekarang

| Hal | Kondisi |
|---|---|
| Stack | Laravel 13 + Inertia v3 + React 19 (TypeScript) + Tailwind 4 + Pest. **Jangan diganti.** |
| Test | 213 test lulus di `main` (28 Desember 2026). |
| Panel admin | Lengkap sesuai Sprint 3: produk, kategori, acara, pesanan, status, pembayaran, custom, pelanggan, stok, dashboard. |
| Tampilan admin | **Masih hitam-putih bawaan starter kit** (shadcn), berbeda dari landing page yang maroon dan blush. Diselesaikan di US-29 dan US-30. |
| Form custom | Sudah mengikuti formulir kertas: `card_message`, `total_price`, `down_payment` (PR #31, #33–#35). |
| Harga produk | Mengikuti harga kategori (PR #36). |
| Custom yang disetujui | **Berhenti di halaman custom.** Tidak menjadi pesanan, sehingga pembayarannya tidak bisa dicatat dan tidak masuk tindak lanjut. Diselesaikan di US-31. |
| Riwayat status | **Belum ada.** Perubahan status menimpa nilai lama. Diselesaikan di US-32. |
| Hosting | Panduan AWS EC2 ada di `doc/deploy/DEPLOY_AWS_EC2.md`. Versi Vercel hanya halaman publik statis: data tidak tersimpan dan tidak ada panel admin. |
| Keputusan PO | Masih banyak yang kosong. Lihat 3.5; **wajib dijawab hari 1**. |

> `doc/Florify-B2B-Panduan-Sprint-1-4.pdf` adalah panduan untuk proyek **B2B** yang terpisah. Kode story (B2B-20 dst.), nama kolom, dan kodenya **tidak** dipakai di Sprint 4 ini.

---

## 3. Pembagian tugas & urutan kerja

### 3.1 Tabel user story

Urutan tabel sama dengan urutan pengerjaan: **Prety → Nabila → Latif → Suci → Rofiq**, lalu UAT, panduan, dan demo.

| Kode | User story | Pemilik | Prioritas | SP | Branch |
|---|---|---|---|---|---|
| **US-29** | Sebagai admin, saya ingin dashboard dan kerangka panel bergaya landing page agar Florify terasa satu aplikasi | **Prety** | Must | 5 | `feature/prety-us29-tema-dashboard` |
| **US-30** | Sebagai admin, saya ingin semua halaman kelola bergaya sama agar nyaman dipakai setiap hari | **Nabila** | Must | 5 | `feature/nabila-us30-halaman-admin` |
| US-31 | Sebagai admin, saya ingin menjadikan buket custom yang disetujui sebagai pesanan agar pembayaran dan progresnya tercatat | **Latif** | Should | 5 | `feature/latif-us31-custom-jadi-pesanan` |
| US-32 | Sebagai admin, saya ingin melihat riwayat perubahan status pesanan agar tahu kapan dan oleh siapa status diubah | **Latif** | Should | 3 | `feature/latif-us32-riwayat-status` |
| US-33 | Sebagai pengguna, saya ingin pesan galat yang jelas berbahasa Indonesia agar tidak bingung | **Suci** | Should | 2 | `feature/suci-us33-pesan-galat` |
| US-34 | Sebagai Product Owner, saya ingin seluruh alur diuji ulang di berbagai layar dan browser agar rilis tidak membawa bug kritis | **Suci** | Must | 5 | `feature/suci-us34-uji-akhir` |
| US-35 | Sebagai pemilik, saya ingin Florify online dengan aman agar pelanggan bisa memesan | **Rofiq** | Must | 5 | `feature/rofiq-us35-deployment` |
| US-36 | Sebagai pemilik, saya ingin mencoba sendiri Florify agar yakin sesuai kebutuhan toko | **Nabila** | Must | 2 | `feature/nabila-us36-uat` |
| US-37 | Sebagai admin, saya ingin panduan singkat agar bisa memakai panel tanpa dibantu tim | **Prety** | Must | 2 | `feature/prety-us37-panduan-admin` |
| US-38 | Sebagai tim, kami ingin demo dan presentasi yang siap agar hasil proyek tersampaikan | **Rofiq** | Must | 2 | `feature/rofiq-us38-demo` |

Total: **36 SP** (Must 26, Should 10). Velocity Sprint 3 = **36 SP**, jadi **tidak ada cadangan** untuk bug.

**Kalau waktu tidak cukup**, lepas dengan urutan: US-32, lalu US-33. Story Must tidak boleh dilepas.

### 3.2 Ringkasan per orang

| Urutan | Orang | Story | SP | Fokus |
|---|---|---|---|---|
| 1 | **Prety** | US-29, US-37 | 7 | Tema, sidebar, komponen bersama, dashboard; di akhir menulis panduan admin |
| 2 | **Nabila** | US-30, US-36 | 7 | Tampilan semua halaman kelola; di akhir memandu UAT sebagai PO |
| 3 | **Latif** | US-31, US-32 | 8 | Custom menjadi pesanan, riwayat status |
| 4 | **Suci** | US-33, US-34 | 7 | Pesan galat, pengujian akhir dan lintas browser |
| 5 | **Rofiq** | US-35, US-38 | 7 | Rilis ke hosting, demo, ditambah review & merge PR (Bagian 7) |

### 3.3 Urutan kerja & urutan merge

```text
Hari 1    Semua  : Sprint Planning. Nabila menjawab keputusan PO (3.5) dan menjadwalkan UAT
          Prety  : US-29 PR 1 (tema + kerangka + komponen bersama) ── di-merge HARI ITU JUGA
Hari 2    Prety  : US-29 PR 2 (halaman dashboard)
Hari 2-3  Nabila : US-30, mulai dari main yang sudah berisi PR 1
Hari 1-4  Latif  : US-31 lalu US-32. Backend dan test dulu; tampilannya setelah US-30 di-merge
Hari 1-3  Suci   : US-33, lalu menyiapkan tabel uji US-34
Hari 4    Semua PR fitur sudah di-merge
          ───────── FITUR DIBEKUKAN: setelah ini hanya perbaikan bug ─────────
Hari 5    Suci   : US-34 (uji akhir; semua anggota membantu dengan HP masing-masing)
          Prety  : US-37 (panduan + tangkapan layar)
          Rofiq  : US-35 (rilis ke hosting)
Hari 6    Nabila : US-36 (UAT dengan pemilik di hosting; Suci mencatat)
          Semua  : perbaiki bug kritis
Hari 7    Rofiq  : rilis akhir, latihan demo, US-38
```

**Urutan merge yang wajib** (Rofiq menjaga ini):

1. **US-29 PR 1** (semua halaman admin bergantung padanya)
2. **US-29 PR 2**, lalu **US-30**
3. **US-31**, lalu **US-32** (keduanya mengubah halaman yang ditata ulang di US-30)
4. **US-33** boleh kapan saja sebelum pembekuan
5. **US-34**, lalu **US-35**, **US-37**, **US-36**
6. **US-38** paling akhir

> **Jangan** membuat branch dari branch teman. Tunggu PR-nya masuk `main`, lalu jalankan `git fetch origin && git merge origin/main`.

> **Risiko jadwal:** hosting baru dipasang hari 5, sehari sebelum UAT. Rofiq menyiapkan akun AWS, peringatan biaya, dan domain **sejak hari 1** supaya hari 5 tinggal memasang aplikasi.

### 3.4 Siapa menguji siapa

Aturan J-05: pengujian dilakukan anggota lain, **bukan** penulis kodenya. Penguji mengisi satu lembar J-05 per story sebelum PR di-merge.

| Story | Dikerjakan | Diuji oleh |
|---|---|---|
| US-29 | Prety | Nabila |
| US-30 | Nabila | Prety |
| US-31 | Latif | Suci |
| US-32 | Latif | Nabila |
| US-33 | Suci | Latif |
| US-35 | Rofiq | Latif |

### 3.5 Keputusan PO yang ditunggu (batas: hari 1)

Pertanyaan ini masih terbuka dari Sprint 2, Sprint 3, dan revisi form custom, ditambah kebutuhan rilis. Nabilla menanyakannya ke pemilik. **Jika belum dijawab sampai akhir hari 1, tim memakai usulan.**

| No. | Pertanyaan | Usulan jika belum dijawab | Berpengaruh ke |
|---|---|---|---|
| 1 | Apakah toko mencatat stok produk jadi? | Menu Stok tetap tampil | US-29, US-37 |
| 2 | Apakah 7 status pesanan sudah sesuai alur toko? | Dipakai apa adanya | US-32, US-37 |
| 3 | Apakah status dan metode pembayaran sudah sesuai? | Dipakai apa adanya | US-37 |
| 4 | Apakah "Perkiraan anggaran" di form custom tetap ada? | Tetap ada | — |
| 5 | Apakah 15 kategori harga boleh tampil sebagai 15 tombol filter? | Dipakai apa adanya | US-34 |
| 6 | Nomor WhatsApp resmi, jam buka, Instagram, TikTok toko? | Nomor WhatsApp wajib ada; yang lain disembunyikan | US-35 |
| 7 | Domain sendiri atau alamat gratis `sslip.io`? | `sslip.io` | US-35 |
| 8 | Apakah panel admin cukup mode terang, seperti landing page? | Ya, mode gelap dimatikan | US-29 |

Jawabannya ditulis Nabilla di `doc/sprint-4/uji-penerimaan.md` Bagian 1 (dibuat di US-34). Sebelum berkas itu ada, tulis di grup.

---

## 4. Kontrak bersama (WAJIB diikuti semua orang)

**Jangan mengganti nama** tabel, kolom, rute, halaman, atau props di bawah ini. Kalau perlu berubah, tanya Rofiq dulu. Kontrak dan aturan kode Sprint 3 (Bagian 4.5–4.7) tetap berlaku, kecuali dua hal:
- Aturan "komponen `florify/*` hanya untuk halaman publik" **dicabut**. Panel admin sekarang memakainya (4.6).
- Sejak PR #36, kategori yang menentukan harga produk.

### 4.1 Database

Selalu lewat **migration baru**. Jangan mengedit migration lama.

**`order_status_histories`** — US-32 (Latif)

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | bigint PK | |
| order_id | FK → orders, `cascadeOnDelete` | |
| from_status | string(30) nullable | `null` = catatan pertama saat pesanan dibuat |
| to_status | string(30) | |
| note | string(255) nullable | catatan admin |
| changed_by | FK → users nullable, `nullOnDelete` | `null` = dibuat pelanggan lewat website |
| timestamps | | |

**Kolom `custom_requests.order_id`** — US-31 (Latif)

| Kolom | Tipe | Keterangan |
|---|---|---|
| order_id | FK → orders, nullable, **unique**, `nullOnDelete` | pesanan hasil konversi; `unique` mencegah satu pesanan dipakai dua permintaan |

### 4.2 Model dan action

| Nama | Dibuat di | Isi |
|---|---|---|
| `App\Models\OrderStatusHistory` | US-32 | `belongsTo(Order)`, `belongsTo(User, 'changed_by')`; cast `from_status` dan `to_status` → `OrderStatus` |
| `Order::statusHistories()` | US-32 | `hasMany(OrderStatusHistory)` |
| `Order::booted()` | US-32 | event `created` menyimpan catatan pertama (`from_status = null`). Berlaku otomatis untuk pesanan website **dan** hasil konversi US-31, jadi US-31 tidak perlu menulis riwayat sendiri. |
| `App\Actions\ConvertCustomRequest` | US-31 | membuat pesanan dari permintaan custom, dalam satu transaksi |
| `CustomRequest::order()` / `Order::customRequest()` | US-31 | `belongsTo(Order)` / `hasOne(CustomRequest)` |

### 4.3 Rute (`routes/admin.php`)

Tulis di dalam grup admin yang sudah ada, di bawah penanda story-mu.

| Method | URL | Nama rute | Controller | Story |
|---|---|---|---|---|
| POST | `/admin/custom/{customRequest}/pesanan` | `admin.custom-requests.convert` | `CustomRequestConversionController` (invokable) | US-31 |

US-32 memakai rute lama `admin.orders.status`, ditambah isian `note`.

### 4.4 Props Inertia (`resources/js/types/admin.ts`)

```ts
// US-32 Latif: riwayat status. Prop baru `statusHistories` di admin/orders/show
export type AdminOrderStatusHistory = {
    id: number;
    from: Option | null; // null = pesanan dibuat
    to: Option;
    note: string | null;
    changedBy: string | null; // null = lewat website
    createdAt: string | null; // ISO 8601
};

// US-31 Latif: tambahan di AdminCustomRequestDetail
orderNumber: string | null; // nomor pesanan hasil konversi
canConvert: boolean; // disetujui, total harga terisi, belum dikonversi

// US-31 Latif: tambahan di AdminOrderDetail
customRequestNumber: string | null; // nomor permintaan asal
```

### 4.5 Aturan bisnis Sprint 4

- **Riwayat status** hanya bertambah bila status benar-benar berubah. Perubahan yang ditolak (pesanan sudah selesai/dibatalkan) tidak dicatat. Riwayat tidak bisa diedit atau dihapus dari panel.
- **Konversi custom** hanya untuk permintaan `disetujui` yang punya `total_price`, dan hanya **satu kali**. Pesanan yang kemudian dibatalkan tidak membuka konversi lagi.
- **Setelah dikonversi**, keputusan persetujuan dan harganya terkunci. Perubahan selanjutnya dilakukan di halaman pesanan.
- **DP yang disepakati bukan pembayaran.** Konversi tidak membuat baris di `payments`; admin mencatatnya di halaman pesanan setelah uang masuk (PRD §6 no.5).

### 4.6 Tampilan admin (US-29, US-30, dan semua halaman baru)

Sumber warna dan komponen: `resources/css/app.css` bagian "Florify design tokens" dan `doc/SPRINT_1_DESIGN_SYSTEM.md`.

**Warna: ubah di satu tempat.** Komponen `ui/` membaca variabel di `:root`. Arahkan variabel itu ke token landing page, maka tombol, input, dialog, select, dan sidebar ikut berubah, termasuk dialog dan select yang dirender di luar layout.

| Variabel `:root` | Token landing page |
|---|---|
| `--background` | `--color-brand-50` |
| `--card`, `--popover`, `--sidebar` | `--color-surface` |
| `--foreground`, `--card-foreground`, `--popover-foreground`, `--sidebar-foreground` | `--color-ink` |
| `--primary`, `--sidebar-primary`, `--ring`, `--sidebar-ring` | `--color-brand-700` |
| `--primary-foreground`, `--sidebar-primary-foreground` | `--color-surface` |
| `--secondary`, `--accent`, `--sidebar-accent` | `--color-brand-100` |
| `--secondary-foreground`, `--accent-foreground`, `--sidebar-accent-foreground` | `--color-brand-700` |
| `--muted` | `--color-brand-50` |
| `--muted-foreground` | `--color-ink-subtle` |
| `--border`, `--sidebar-border` | `--color-line` |
| `--input` | `--color-brand-300` |
| `--destructive` | tetap merah, supaya aksi hapus tidak tertukar dengan tombol maroon |

Contoh: `--primary: var(--color-brand-700);`

**Komponen: ambil dari landing page.**

| Kebutuhan di admin | Pakai | Dari |
|---|---|---|
| Tombol utama halaman dan tombol simpan | `BrandButton` | `florify/brand-button` |
| Isian teks, angka, tanggal, catatan | `FormField` + `fieldClass` | `florify/form-field` |
| Data kosong | `EmptyState` | `florify/empty-state` |
| Catatan penting | `Notice` | `florify/empty-state` |
| Label kecil di atas judul | `Eyebrow` | `florify/section` |
| Logo sidebar dan halaman login | `Logo`, `FlowerMark` | `florify/logo` |
| Foto produk | `ProductImage` | `florify/product-image` |
| Label kategori | `CategoryBadge` | `florify/product-meta` |
| Latar lembut kartu angka | `toneBackground` | `florify/tones` |

Landing page tidak punya tabel, dialog, select, checkbox, dan sidebar. Untuk itu tetap pakai `ui/` dan `admin/`; warnanya ikut berubah lewat variabel. Tombol kecil di dalam tabel dan tombol di dialog juga tetap `ui/Button`.

**Aturan:**
- Judul halaman dan kartu: `font-display text-brand-900`. Kartu: `rounded-card border-line shadow-card`.
- Komponen di `florify/` dan `home/` **tidak boleh diubah** untuk kebutuhan admin. Landing page harus tetap sama persis.
- `SectionHeading`, `PageHeader`, `Section`, dan `Container` tidak dipakai: ukurannya untuk halaman promosi dan terlalu besar untuk panel kerja.
- Tidak ada warna hex, `emerald-*`, `red-*`, atau `gray-*` baru di halaman admin.
- Status selalu punya teks, bukan hanya warna (PRD §10.4).
- **Hanya tampilan.** Controller, rute, props, dan isi formulir tidak diubah di US-29 dan US-30.
- Mode terang saja, seperti landing page.

### 4.7 Siapa memegang file apa (Sprint 4)

| File / folder | Pemilik | Catatan |
|---|---|---|
| `resources/css/app.css`, `components/app-sidebar.tsx`, `app-sidebar-header.tsx`, `app-logo.tsx`, `layouts/app/*`, `layouts/auth/*`, `components/admin/{admin-page,admin-table,filter-bar,pagination,status-badge}.tsx`, `pages/admin/dashboard.tsx`, `hooks/use-appearance.tsx`, `views/app.blade.php` | Prety (US-29) | perubahan setelah PR 1 harus lewat Prety |
| `pages/admin/{products,categories,events,orders,custom-requests,customers,stock}/*`, `components/admin/order-status-form.tsx`, `order-payments.tsx` | Nabila (US-30) | setelah US-30 di-merge, Latif menambah bagian US-31 dan US-32 |
| migration `order_id`, `ConvertCustomRequest`, `CustomRequestConversionController`, `Admin/CustomRequestController`, `CustomRequest.php` | Latif (US-31) | |
| migration `order_status_histories`, `OrderStatusHistory`, `Admin/OrderStatusController`, `UpdateOrderStatusRequest`, `order-status-history.tsx` | Latif (US-32) | |
| `Order.php`, `Admin/OrderController@show`, `routes/admin.php`, `types/admin.ts` | Latif (US-31, US-32) | |
| `lang/id.json`, `resources/views/errors/*`, `OrderFactory`, `app.tsx`, `pages/welcome.tsx`, `pages/dashboard.tsx` | Suci (US-33) | |
| `tests/Feature/Admin/ReleaseFlowTest.php`, `doc/sprint-4/uji-penerimaan.md`, `doc/sprint-4/lintas-browser.md` | Suci (US-34) | keputusan PO diisi Nabilla |
| `doc/deploy/DEPLOY_AWS_EC2.md` | Rofiq (US-35) | |
| `doc/sprint-4/uat.md` | Nabila (US-36) | Suci mencatat saat UAT |
| `doc/panduan-admin.md`, `README.md` | Prety (US-37) | |

---

## 5. Detail per user story

### US-29 — Tema landing page, kerangka panel, dan dashboard (Prety)

**Prioritas:** Must · **SP:** 5 · **Merge:** paling awal, dalam dua PR
**PRD:** §10.3, §10.4, FR-35

**PR 1: tema dan komponen bersama (hari 1)**

| File | Isi |
|---|---|
| `resources/css/app.css` | variabel `:root` diarahkan ke token landing page sesuai tabel 4.6 |
| `hooks/use-appearance.tsx`, `views/app.blade.php` | selalu mode terang: kelas `dark` tidak pernah dipasang, dan skrip deteksi mode gelap dihapus |
| `layouts/settings/layout.tsx`, `pages/settings/appearance.tsx`, `components/appearance-tabs.tsx`, `routes/settings.php` | hapus menu, halaman, dan rute "Appearance" karena tidak ada lagi pilihan mode |
| `app-sidebar.tsx`, `app-logo.tsx`, `app-sidebar-header.tsx` | sidebar putih, `Logo` AweFlorist (`FlowerMark` saja saat sidebar diciutkan), menu aktif berlatar blush dengan teks maroon |
| `layouts/auth/auth-simple-layout.tsx` | halaman login memakai `Logo`, latar `brand-50`, judul `font-display` |
| `admin-page.tsx` | judul `font-display text-brand-900`, breadcrumb bergaya landing page. **Props tidak berubah** supaya halaman lain tetap jalan. |
| `admin-table.tsx` | kartu `rounded-card`, kepala tabel blush. Bila kosong, tampilkan `EmptyState` di luar tabel; ini sekaligus menyelesaikan temuan Sprint 3 no. 1 (teks terpotong di 375 px). |
| `filter-bar.tsx`, `pagination.tsx` | isian bergaya `fieldClass`, tombol pil, halaman aktif maroon |
| `status-badge.tsx` | selesai/lunas/disetujui: `success-soft`; menunggu/DP: `warning-soft`; dikonfirmasi/diproses/siap: blush; dibatalkan/ditolak: merah; nonaktif: netral |

Sembunyikan menu Stok **hanya jika** PO memutuskan stok tidak dipakai (3.5 no. 1).

**PR 2: dashboard (hari 2)** — `pages/admin/dashboard.tsx`

- Panel sambutan di atas: latar blush `rounded-panel`, `Eyebrow`, judul `font-display`, dan `BrandButton` "Lihat tindak lanjut". Acuan gaya: `components/florify/promo-banner.tsx`.
- 4 kartu angka dengan latar ikon dari `toneBackground`. "Perlu tindak lanjut" paling menonjol.
- Tabel tindak lanjut terdekat dan daftar pesanan per status memakai kartu `rounded-card`.
- Hapus teks "Halaman kelola custom menyusul (US-24)"; halamannya sudah ada.
- Semua angka dan tautan tetap sama seperti sekarang.

**Kriteria selesai:**
- [ ] Panel admin dan landing page terlihat satu merek: warna, huruf, tombol, dan logo sama.
- [ ] Landing page tidak berubah. Bandingkan tangkapan layar beranda, katalog, dan form custom sebelum dan sesudah.
- [ ] Laptop bermode gelap tetap menampilkan panel terang, tanpa teks yang hilang.
- [ ] Dialog, select, dan notifikasi ikut berwarna baru.
- [ ] Sidebar bisa dibuka di 375 px, dan bisa diciutkan di desktop tanpa logo terpotong.
- [ ] Fokus keyboard terlihat di semua tombol dan menu.
- [ ] Semua test lama lulus tanpa diubah, kecuali test yang memeriksa rute Appearance (bila ada).

**Commit:** `feat(admin): tema landing page dan komponen bersama (US-29)`, lalu `feat(admin): dashboard bergaya landing page (US-29)`
**PR:** `US-29: Tema admin dan komponen bersama`, lalu `US-29: Dashboard baru`. Beri tahu grup begitu PR 1 di-merge.

---

### US-30 — Halaman kelola bergaya landing page (Nabila)

**Prioritas:** Must · **SP:** 5 · **Mulai:** setelah US-29 PR 1 masuk `main`
**PRD:** §10.3, §10.4

Setelah US-29 PR 1, warna halaman ini sudah ikut berubah. Tugas US-30 adalah mengganti komponennya dan merapikan susunannya.

| Halaman | Yang diubah |
|---|---|
| `products/index.tsx` | foto memakai `ProductImage`, kategori memakai `CategoryBadge`, tombol "Tambah Produk" memakai `BrandButton` |
| `products/form.tsx` | `FormField` untuk semua isian; kelompokkan: informasi, kategori dan harga, foto, tampilan |
| `categories/index.tsx`, `events/index.tsx` | isian form memakai `FormField` |
| `orders/index.tsx`, `orders/show.tsx` | kartu baru; nomor pesanan dan total memakai `font-display` |
| `order-status-form.tsx`, `order-payments.tsx` | `FormField` dan `BrandButton`; peringatan memakai `Notice` |
| `custom-requests/index.tsx`, `custom-requests/show.tsx` | kartu baru; urutan isian tetap mengikuti formulir kertas |
| `customers/index.tsx`, `customers/show.tsx` | kartu baru |
| `stock/index.tsx` | ganti `emerald-700` dan `red-600` dengan `text-success` dan `text-destructive`; tanda + dan - tetap ditulis |

Kerjakan satu folder per commit supaya mudah diperiksa. Sebelum mengganti isian dengan `FormField`, catat nama isian, `required`, `min`, `max`, dan `step`-nya, lalu pastikan semuanya masih ada setelah diganti.

**Kriteria selesai:**
- [ ] Semua halaman di tabel memakai komponen dari 4.6.
- [ ] Tidak ada fungsi yang hilang: cari, filter, paginasi, tambah, ubah, hapus, dialog konfirmasi, dan pesan galat tetap jalan.
- [ ] Setiap isian punya label, dan pesan galatnya tampil di bawah isian itu.
- [ ] Tidak ada scroll horizontal halaman di 375 px; tabel tetap bisa digeser.
- [ ] `grep -rnE "emerald-|red-[0-9]|gray-|neutral-" resources/js/pages/admin resources/js/components/admin` tidak menemukan apa pun.
- [ ] Semua test di `tests/Feature/Admin` lulus **tanpa diubah**.

**Commit:** misalnya `feat(admin): halaman produk bergaya landing page (US-30)` · **PR:** `US-30: Halaman kelola bergaya landing page` (sertakan tangkapan layar sebelum dan sesudah)

---

### US-31 — Buket custom menjadi pesanan (Latif)

**Prioritas:** Should · **SP:** 5 · **Merge:** setelah US-30
**PRD:** §3.2 langkah 6, FR-29, FR-31

Kerjakan migration, action, controller, dan test dulu. Ubah kedua halaman React setelah US-30 masuk `main`, memakai komponen dari 4.6.

**Yang dibuat:**

| File | Isi |
|---|---|
| migration + relasi di `CustomRequest.php` dan `Order.php` | sesuai 4.1 dan 4.2 |
| `app/Actions/ConvertCustomRequest.php` | `DB::transaction` + ambil ulang permintaan dengan `lockForUpdate()` + periksa syarat 4.5 → buat pesanan → isi `order_id`. Contoh struktur: `app/Actions/PlaceOrder.php`. |
| `Admin/CustomRequestConversionController.php` | memanggil action, lalu redirect ke detail pesanan dengan pesan "Permintaan dijadikan pesanan AWF-…". Syarat tidak terpenuhi: kembali dengan galat `conversion`. |
| `Admin/CustomRequestController.php` | `show`: kirim `orderNumber` dan `canConvert`. `approval`: tolak bila `order_id` sudah terisi, pesan "Permintaan sudah dijadikan pesanan; keputusan tidak bisa diubah." |
| `Admin/OrderController@show` | kirim `customRequestNumber` |
| `pages/admin/custom-requests/show.tsx` | tombol "Jadikan pesanan" dengan dialog konfirmasi (tampil bila `canConvert`); setelah dikonversi, formulir keputusan diganti tautan ke pesanan |
| `pages/admin/orders/show.tsx` | tautan ke permintaan asal bila `customRequestNumber` terisi. **Penting:** teks "Produk sudah dihapus dari katalog." tidak boleh muncul untuk pesanan dari custom, karena item custom memang tidak punya produk. |

**Isi pesanan hasil konversi:**

| Kolom | Nilai |
|---|---|
| `order_number` | `ReferenceNumber::generate('AWF', Order::class, 'order_number')` |
| `customer_id`, `needed_at` | sama dengan permintaan |
| `order_status` / `payment_status` | `Dikonfirmasi` / `BelumDibayar` |
| `total_amount` | `total_price` |
| `notes` | warna wrapping, pesan kartu ucapan, dan catatan pelanggan (baris kosong dilewati) |
| satu `order_items` | `product_id` null, nama "Buket Custom: {jenis buket}", harga = `total_price`, jumlah 1, subtotal = `total_price` |

**Kriteria selesai:**
- [ ] Permintaan disetujui bisa dijadikan pesanan; total dan tanggalnya sama.
- [ ] Permintaan menunggu, ditolak, atau tanpa total harga tidak bisa dikonversi.
- [ ] Mengirim konversi dua kali hanya menghasilkan satu pesanan.
- [ ] Pesanan hasil konversi tampil di tindak lanjut dan pembayarannya bisa dicatat.
- [ ] Keputusan persetujuan terkunci setelah konversi.

**Test (`tests/Feature/Admin/CustomRequestConversionTest.php`):** tamu diarahkan ke login; semua kriteria di atas; tidak ada baris `payments` yang dibuat; permintaan yang gagal dikonversi tidak menyisakan pesanan.

**Commit:** `feat(admin): buket custom menjadi pesanan (US-31)` · **PR:** `US-31: Buket custom menjadi pesanan`

---

### US-32 — Riwayat status pesanan (Latif)

**Prioritas:** Should · **SP:** 3 · **Merge:** setelah US-31
**PRD:** FR-30

**Yang dibuat:**

| File | Isi |
|---|---|
| migration + `app/Models/OrderStatusHistory.php` | sesuai 4.1 dan 4.2 |
| `app/Models/Order.php` | relasi `statusHistories()` dan event `created` di `booted()`; `changed_by` diisi `auth()->id()` |
| `Admin/OrderStatusController.php` | di dalam `DB::transaction`: ubah status, lalu simpan riwayat dengan `from_status`, `to_status`, `note`, `changed_by`. Status sama dengan sebelumnya: tidak menambah riwayat. |
| `UpdateOrderStatusRequest.php` | tambah `note`: `nullable`, `string`, `max:255`. Pesan: "Catatan maksimal 255 karakter." |
| `Admin/OrderController@show` | prop `statusHistories`, terbaru di atas, memuat nama admin dengan `with()` |
| `components/admin/order-status-form.tsx` | isian "Catatan (opsional)" |
| `components/admin/order-status-history.tsx` | kartu "Riwayat status": status lama ke status baru, waktu, nama admin, catatan. `changedBy` kosong ditulis "Lewat website". |
| `pages/admin/orders/show.tsx` | pasang kartu di kolom kanan, di bawah kartu Pelanggan |

**Kriteria selesai:**
- [ ] Pesanan baru dari website langsung punya satu riwayat "Menunggu Konfirmasi".
- [ ] Setiap perubahan status mencatat status lama, status baru, waktu, admin, dan catatan.
- [ ] Perubahan pada pesanan selesai/dibatalkan ditolak dan tidak menambah riwayat.
- [ ] Pesanan lama tanpa riwayat menampilkan "Belum ada riwayat status." dan tidak galat.

**Test:** tambah di `tests/Feature/Admin/OrderStatusTest.php` untuk keempat kriteria, catatan 255 karakter diterima, dan 256 karakter ditolak.

**Commit:** `feat(admin): riwayat status pesanan (US-32)` · **PR:** `US-32: Riwayat status pesanan`

---

### US-33 — Pesan galat dan sisa temuan (Suci)

**Prioritas:** Should · **SP:** 2 · **Merge:** kapan saja sebelum pembekuan

| Pekerjaan | Asal | File |
|---|---|---|
| Pesan galat bawaan Laravel berbahasa Indonesia: `Not Found`, `Forbidden`, `Page Expired`, `Too Many Requests`, `Server Error`, `Service Unavailable` | belum ada di `lang/id.json` | `lang/id.json` |
| Halaman 404 berwarna landing page dengan tautan "Kembali ke beranda" | sekarang halaman bawaan tanpa tautan | `resources/views/errors/404.blade.php` |
| Total pesanan contoh sama dengan jumlah subtotal itemnya | Temuan Sprint 2 no. 4 dan Sprint 3 no. 4 | `database/factories/OrderFactory.php` |
| Hapus halaman sisa starter kit bila tidak dipakai (cek dulu dengan `grep -rn`), termasuk baris `welcome` di `app.tsx` | sisa Sprint 1 | `pages/welcome.tsx`, `pages/dashboard.tsx` |

**Kriteria selesai:**
- [ ] Membuka URL yang tidak ada menampilkan 404 berbahasa Indonesia dengan tautan ke beranda.
- [ ] Test lama tetap lulus.

**Test:** URL yang tidak ada mengembalikan 404 dan memuat teks "Kembali ke beranda".

**Commit:** satu commit per pekerjaan, misalnya `fix(publik): halaman 404 berbahasa Indonesia (US-33)` · **PR:** `US-33: Pesan galat dan sisa temuan`

---

### US-34 — Pengujian akhir dan lintas browser (Suci)

**Prioritas:** Must · **SP:** 5 · **Mulai:** hari 5, setelah fitur dibekukan
**PRD:** FR-12, §10.4, §13, §17

**Yang dibuat:**

| File | Isi |
|---|---|
| `tests/Feature/Admin/ReleaseFlowTest.php` | satu alur utuh: pelanggan kirim custom → admin setujui dengan harga → jadikan pesanan → riwayat status tercatat → catat dan verifikasi pembayaran → status Lunas → selesai → hilang dari tindak lanjut |
| `doc/sprint-4/uji-penerimaan.md` | Bagian 1 keputusan PO (diisi Nabilla dari 3.5); Bagian 2 hasil test otomatis; Bagian 3 tabel **semua kriteria PRD §17** dengan hasil dan buktinya; Bagian 4 temuan |
| `doc/sprint-4/lintas-browser.md` | tabel di bawah. Tiap sel: ✓ atau nomor Issue GitHub. |

Contoh susunan: `doc/sprint-3/uji-penerimaan.md`. Bila US-32 dilepas, hapus langkah riwayat dari test dan catat di dokumen.

Hari 5 hosting mungkin belum siap. Uji HP lewat Wi-Fi yang sama: `npm run build`, lalu `php artisan serve --host=0.0.0.0`, dan buka `http://<IP-laptop>:8000` di HP. Setelah hosting siap, ulangi baris form pesanan, form custom, dan login di sana.

| Halaman | Chrome desktop | Firefox | Edge | Chrome Android | Safari iPhone |
|---|---|---|---|---|---|
| Beranda, katalog + filter, detail produk | | | | | |
| Form pesanan + konfirmasi | | | | | |
| Form custom + unggah gambar + konfirmasi | | | | | |
| Login + dashboard admin | | | | | |
| Produk, kategori, acara (tambah dan ubah) | | | | | |
| Pesanan: status, riwayat, pembayaran | | | | | |
| Custom: setujui + jadikan pesanan | | | | | |
| Pelanggan, stok | | | | | |

Di setiap sel, periksa: tidak ada scroll horizontal halaman, tabel bisa digeser, tombol mudah ditekan, dan Console (F12, desktop) tanpa galat.

Tambahan yang tertunda dari Sprint 2 dan 3:
- [ ] Semua formulir bisa diisi dan dikirim **hanya dengan keyboard**.
- [ ] Tombol "Salin" di halaman konfirmasi berfungsi.
- [ ] Diuji di minimal **dua HP sungguhan**, bukan hanya emulasi. Catat merek dan versi browsernya.

Tidak ada yang punya iPhone? Tulis "tidak diuji" beserta alasannya. Jangan diisi ✓.

**Kriteria selesai:**
- [ ] `php artisan test`, `npm run check`, dan `npm run types:check` lulus. Tulis jumlah test sebenarnya.
- [ ] Setiap kriteria PRD §17 punya hasil dan bukti (nama test, Issue, atau dokumen uji).
- [ ] Panel admin dan landing page dibandingkan berdampingan; perbedaan gaya dicatat sebagai Issue.
- [ ] Kriteria yang belum terpenuhi ditulis apa adanya.

**PR:** `US-34: Pengujian akhir dan lintas browser`

---

### US-35 — Rilis ke hosting (Rofiq)

**Prioritas:** Must · **SP:** 5 · **Mulai:** persiapan hari 1, pemasangan hari 5
**PRD:** §11, §16. **Panduan:** `doc/deploy/DEPLOY_AWS_EC2.md`

**Langkah:**
1. Hari 1: siapkan akun AWS, peringatan biaya AWS Budgets, dan domain.
2. Hari 5: ikuti panduan Bagian 1–9 memakai `main` yang sudah dibekukan.
3. Isi nomor WhatsApp dari PO, lalu bangun ulang aset (`npm run build`).
4. Buat cadangan database dan unggahan (panduan Bagian 11), lalu **coba pulihkan** di laptop. Cadangan yang belum pernah dicoba belum dianggap ada.
5. Hari 6 dan hari 7: perbarui server (panduan Bagian 10). **Buat cadangan sebelum setiap pembaruan.**
6. Perbaiki panduan bila ada langkah yang ternyata berbeda.

**Kriteria selesai:**
- [ ] Alamat dibuka lewat HTTPS; `http://` diarahkan ke `https://`.
- [ ] `APP_DEBUG=false`; halaman galat tidak menampilkan rincian kode.
- [ ] `/register` mengembalikan 404 dan `/admin` meminta login.
- [ ] Password admin produksi bukan password contoh dan tidak dibagikan di grup.
- [ ] Pesanan dari HP tersimpan dan membuka WhatsApp ke nomor yang benar.
- [ ] Gambar unggahan tampil.
- [ ] Cadangan berhasil dipulihkan di laptop.

> **Jangan** menjalankan `php artisan migrate:fresh` di server. Perintah itu menghapus semua pesanan.

**PR:** `US-35: Rilis ke hosting` (hanya perubahan panduan; `.env` dan file `.pem` tidak boleh masuk Git)

---

### US-36 — UAT bersama pemilik (Nabila)

**Prioritas:** Must · **SP:** 2 · **Mulai:** jadwalkan hari 1, laksanakan hari 6
**PRD:** §13.4

Pemilik menjalankan sendiri skenario ini di hosting, memakai HP-nya. Nabilla memandu tanpa mengambil alih. Suci mencatat.

| No. | Skenario | Hasil | Catatan pemilik |
|---|---|---|---|
| 1 | Menemukan satu produk di katalog lewat pencarian atau filter | | |
| 2 | Membuka detail produk dan mengirim pesanan | | |
| 3 | Mengirim permintaan buket custom dengan gambar referensi | | |
| 4 | Login admin dan menemukan pesanan tadi di dashboard | | |
| 5 | Mengubah status menjadi Dikonfirmasi dengan catatan | | |
| 6 | Mencatat DP, memverifikasinya, lalu mengubah status pembayaran | | |
| 7 | Menyetujui permintaan custom dan menjadikannya pesanan | | |
| 8 | Menambah produk dengan foto, lalu menonaktifkannya | | |
| 9 | Melihat riwayat pelanggan | | |
| 10 | Menilai tampilan panel admin: apakah tulisan terbaca dan menu mudah ditemukan | | |

Hasil: **Lulus**, **Lulus dengan catatan**, atau **Gagal**. Tulis apa adanya di `doc/sprint-4/uat.md`.

- Pakai nama pelanggan berawalan "UAT" agar data uji mudah dikenali. Setelah selesai, batalkan pesanan uji.
- Setiap temuan menjadi GitHub Issue dengan tingkat: **kritis** (alur utama terhenti, wajib selesai sebelum rilis), **sedang**, atau **rendah** (boleh masuk backlog).
- Umpan balik pemilik juga disalin ke J-03 Sprint 4 Bagian C, dan notulennya ditandatangani pemilik.
- Jangan memasukkan foto atau nomor HP asli ke repo.

**Kriteria selesai:**
- [ ] Semua skenario dijalankan oleh pemilik atau wakilnya, bukan oleh anggota tim.
- [ ] Setiap temuan punya Issue, tingkat keparahan, dan keputusan.
- [ ] Temuan kritis sudah diperbaiki dan diuji ulang.

**PR:** `US-36: Hasil UAT bersama pemilik`

---

### US-37 — Panduan admin dan README (Prety)

**Prioritas:** Must · **SP:** 2 · **Mulai:** hari 5, setelah tampilan dibekukan
**PRD:** §16

`doc/panduan-admin.md` ditulis untuk **pemilik toko**, bukan programmer. Setiap bab berisi langkah bernomor dan satu tangkapan layar (simpan di `doc/panduan-admin/`).

1. Masuk dan mengganti kata sandi
2. Membaca dashboard dan daftar tindak lanjut
3. Mengelola produk (harga mengikuti kategori), kategori, dan acara
4. Memproses pesanan: status, catatan, dan riwayatnya
5. Mencatat dan memverifikasi pembayaran
6. Menyetujui atau menolak buket custom, lalu menjadikannya pesanan
7. Melihat riwayat pelanggan
8. Mencatat stok (bila dipakai)
9. Pertanyaan umum: lupa kata sandi, salah mencatat pembayaran, pesanan dibatalkan

`README.md` diperbarui:
- Persetujuan custom sekarang lewat `/admin/custom`; README masih menyebut phpMyAdmin.
- Kategori sekarang menentukan harga produk.
- Tabel dokumen ditambah Sprint 2–4, panduan admin, dan panduan deploy.

**Kriteria selesai:**
- [ ] Satu anggota yang tidak menulis panduan bisa menyelesaikan bab 4–6 hanya dengan membacanya.
- [ ] Tangkapan layar tidak memuat nama atau nomor HP pelanggan sungguhan.
- [ ] Langkah README dicoba dari `git clone` baru dan berhasil.

**PR:** `US-37: Panduan admin dan README`

---

### US-38 — Demo dan presentasi (Rofiq)

**Prioritas:** Must · **SP:** 2 · **Mulai:** hari 6

**Alur demo (dari hosting, bukan laptop):** pelanggan memesan di HP → WhatsApp terbuka → admin melihat tindak lanjut → konfirmasi dengan catatan → catat dan verifikasi pembayaran → custom disetujui dan menjadi pesanan → riwayat status.

**Pembagian bicara:** setiap anggota menjelaskan story yang dikerjakannya. Untuk persiapan, pakai Prompt G di dokumen Sprint 3 Bagian 9.

**Kriteria selesai:**
- [ ] Slide: masalah toko, solusi, arsitektur, pembagian tugas 4 sprint, hasil uji dan UAT, rencana lanjutan.
- [ ] Data demo realistis: 3–5 pesanan dengan nama rekaan.
- [ ] Video cadangan alur demo tersedia bila internet bermasalah.
- [ ] Latihan penuh satu kali, dengan catatan waktu.

**PR:** `US-38: Bahan demo` (naskah demo di `doc/sprint-4/demo.md`; video tidak dimasukkan ke repo)

---

## 6. Checklist Pull Request

Salin ke deskripsi PR. Base PR **selalu `main`**, jangan ke branch orang lain.

```markdown
## Story
US-xx: <judul>

## Perubahan
- ...

## Cara menguji
1. git switch <branch> && composer install && npm install
2. docker compose up -d && php artisan migrate
3. composer dev → login → buka <URL>
4. Langkah: ...

## Checklist
- [ ] Sesuai kontrak Bagian 4
- [ ] Hanya mengubah file milik story ini (cek `git diff --stat origin/main`)
- [ ] Validasi di server, pesan galat Bahasa Indonesia
- [ ] Test story ini ditambahkan, termasuk "tamu diarahkan ke login" untuk rute baru
- [ ] `php artisan test`, `npm run check`, `npm run types:check` lulus
- [ ] Diuji di 375 px dan 1440 px, tanpa galat di Console
- [ ] Tampilan admin memakai warna dan komponen Bagian 4.6; landing page tidak berubah
- [ ] Lembar J-05 sudah diisi penguji (tabel 3.4)
- [ ] Tidak ada `.env`, password, file `.pem`, atau data pelanggan asli
- [ ] Tidak menambah paket npm/composer
- [ ] Kode hasil OpenCode sudah saya baca dan pahami
```

PR dokumen (US-35 s.d. US-38) cukup mengisi butir yang berlaku.

---

## 7. Tugas Rofiq (koordinator)

| Kapan | Tugas |
|---|---|
| Sprint Planning | Sahkan sprint goal, story point, dan penguji (3.4) bersama Nabilla. Isi J-01 Sprint 4. |
| Hari 1 | Review & merge **US-29 PR 1 hari itu juga**. Siapkan akun hosting (US-35). Pastikan semua pertanyaan 3.5 dijawab atau memakai usulan. |
| Setiap hari | Daily Scrum dan J-02. Review PR sesuai urutan 3.3; jalankan di lokal sebelum merge. |
| Setelah tiap merge | `git fetch origin && git log origin/main` untuk memastikan commit benar-benar masuk `main`. |
| Hari 4 | Umumkan pembekuan fitur. Story fitur yang belum siap dilepas sesuai 3.1, bukan dipaksakan masuk. |
| Hari 5–6 | Urutkan Issue menurut keparahan dan bagikan ke pemilik story. Yang kritis dikerjakan lebih dulu. |
| Hari 7 | Cadangkan data, rilis akhir, buat tag `v1.0`, periksa DoD Bagian 1. |
| Akhir sprint | J-03 (ditandatangani pemilik), J-04, J-06, dan ingatkan J-07 diisi masing-masing. |

**Membuat tag rilis** (setelah PR terakhir di-merge):
```bash
git switch main
git pull origin main
git tag -a v1.0 -m "Rilis Florify 1.0"
git push origin v1.0
```

---

## 8. Prompt OpenCode (salin-tempel)

Ganti teks di dalam `<...>`. Prompt untuk test gagal, cek mandiri, konflik, komentar review, dan penjelasan kode (C–G) ada di dokumen Sprint 3 Bagian 9. Saat memakainya, ganti nama dokumennya menjadi `doc/SPRINT_4_WORK_DISTRIBUTION.md` dan rujukannya: kepemilikan file 4.8 menjadi **4.7**, checklist PR Bagian 7 menjadi **Bagian 6**, prasyarat 3.4 menjadi **urutan merge 3.3**.

Sebelum mulai, perbarui branch-mu sendiri:
```bash
git switch main && git pull origin main
git switch -c <nama-branch dari tabel 3.1>
composer install && npm install
php artisan migrate
php artisan wayfinder:generate --with-form
```

```text
Saya <NAMA>. Kerjakan <US-XX> dari doc/SPRINT_4_WORK_DISTRIBUTION.md.
Proyek: Florify, Laravel 13 + Inertia v3 + React 19 + TypeScript + Tailwind 4 + Pest.

1. Baca Bagian 2, Bagian 4 (seluruhnya), dan bagian <US-XX>. Baca juga aturan kode di
   doc/SPRINT_3_WORK_DISTRIBUTION.md bagian 4.5 sampai 4.7.
2. Baca semua file yang disebut di <US-XX> beserta test yang sudah ada untuk file itu.
3. Tampilkan RENCANA: daftar file yang dibuat/diubah dan isinya. Tunggu saya menjawab "lanjut".
4. Kerjakan sesuai rencana, termasuk test yang diminta story.
5. Jalankan dan laporkan hasil apa adanya:
   php artisan wayfinder:generate --with-form
   php artisan test
   npm run check
   npm run types:check
6. Laporkan kriteria selesai mana yang terpenuhi dan mana yang belum, serta cara menguji di browser.

Aturan:
- Ikuti kontrak Bagian 4 persis. Ubah hanya file milik <US-XX> (tabel 4.7).
- Jika perlu mengubah file lain, atau kode yang ada berbeda dari kontrak, BERHENTI dan tanya saya.
- Tampilan admin mengikuti Bagian 4.6: warna dari token landing page, komponen dari components/florify.
  Jangan mengubah file di components/florify, components/home, dan pages/public.
- Khusus US-29 dan US-30: ubah tampilan saja, bukan controller, rute, props, atau nama isian formulir.
- Jangan menambah paket. Jangan menulis warna hex.
- Teks tampilan dan pesan galat Bahasa Indonesia.
- JANGAN menjalankan perintah git yang mengubah apa pun, php artisan migrate:fresh, atau db:wipe.
- Jangan mengubah atau menghapus test lama agar lulus.
```

Setelah selesai: **baca `git diff`**, jalankan test sendiri, lalu commit dan push **sendiri**.
