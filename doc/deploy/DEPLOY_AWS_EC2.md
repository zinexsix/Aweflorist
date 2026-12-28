# Deploy Florify (AweFlorist) ke AWS EC2

Satu server EC2 berisi Nginx, PHP 8.3, MySQL, dan aplikasi. Cukup untuk toko kecil dan proyek kuliah.

> Pilih **EC2**, bukan "Deploy a full stack web application (Amplify)". Amplify ditujukan untuk
> aplikasi React/Next.js dan tidak menjalankan Laravel (PHP + MySQL).

**Soal biaya:** server, disk, dan IP publik dipotong dari kredit AWS. Setelah kredit habis, kamu
bisa ditagih. Buka **Manage billing → Budgets** dan buat peringatan (misalnya US$5). Kalau proyek
sudah selesai, **Terminate** instance dan **Release** Elastic IP.

---

## 1. Buat server

Console → cari **EC2** → **Launch instance**.

| Isian | Nilai |
|---|---|
| Name | `aweflorist` |
| AMI | **Ubuntu Server 24.04 LTS** (versi ini membawa PHP 8.3) |
| Instance type | `t3.micro` atau `t3.small` (pilih yang berlabel *free tier eligible*) |
| Key pair | **Create new key pair** → `aweflorist-key`, tipe ED25519, format `.pem` |
| Network | Allow SSH from **My IP**, Allow HTTP, Allow HTTPS |
| Storage | 20 GB gp3 |

Region di pojok kanan atas: **Singapore (ap-southeast-1)** lebih dekat ke Indonesia daripada Sydney.
Jika akunmu hanya membuka Sydney, pakai Sydney saja.

Setelah instance jalan: menu **Elastic IPs** → **Allocate** → **Associate** ke instance `aweflorist`.
Catat IP-nya. Di bawah ditulis `IP_SERVER`.

File `.pem` adalah kunci server. Jangan dibagikan dan jangan di-commit.

## 2. Masuk ke server

Di laptop:

```bash
chmod 400 ~/Downloads/aweflorist-key.pem
ssh -i ~/Downloads/aweflorist-key.pem ubuntu@IP_SERVER
```

Semua perintah mulai Bagian 3 dijalankan **di server**.

## 3. Pasang perangkat lunak

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx mysql-server git unzip composer \
  php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml \
  php8.3-curl php8.3-zip php8.3-bcmath php8.3-intl

curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Swap 2 GB: tanpa ini `npm run build` bisa mati karena memori habis.
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 4. Buat database

Ganti `PASSWORD_DB` dengan password panjang buatanmu.

```bash
sudo mysql <<'SQL'
CREATE DATABASE aweflorist CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'aweflorist'@'localhost' IDENTIFIED BY 'PASSWORD_DB';
GRANT ALL PRIVILEGES ON aweflorist.* TO 'aweflorist'@'localhost';
SQL
```

## 5. Ambil kode dan isi `.env`

```bash
sudo mkdir -p /var/www/aweflorist
sudo chown ubuntu:ubuntu /var/www/aweflorist
git clone https://github.com/zinexsix/Aweflorist.git /var/www/aweflorist
cd /var/www/aweflorist
cp .env.example .env
nano .env
```

Ubah baris berikut (tambahkan jika belum ada):

```ini
APP_NAME=AweFlorist
APP_ENV=production
APP_DEBUG=false
APP_URL=http://IP_SERVER
APP_TIMEZONE=Asia/Jakarta

LOG_LEVEL=warning

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=aweflorist
DB_USERNAME=aweflorist
DB_PASSWORD=PASSWORD_DB

ADMIN_EMAIL=email-admin-kamu
ADMIN_PASSWORD=password-admin-yang-kuat

VITE_WHATSAPP_NUMBER=628xxxxxxxxxx
```

`APP_DEBUG` harus `false`. Jika `true`, pesan galat menampilkan isi konfigurasi ke pengunjung.
Pakai password admin baru, jangan password yang dipakai di laptop.

## 6. Pasang aplikasi

```bash
composer install --no-dev --optimize-autoloader
php artisan key:generate
npm ci
npm run build
php artisan migrate --force
php artisan db:seed --force          # katalog + akun admin
php artisan storage:link

sudo chown -R ubuntu:www-data storage bootstrap/cache
sudo chmod -R ug+rwX storage bootstrap/cache
sudo find storage bootstrap/cache -type d -exec chmod g+s {} +

php artisan optimize
sudo chgrp www-data .env && chmod 640 .env
```

## 7. Atur Nginx

```bash
sudo tee /etc/nginx/sites-available/aweflorist >/dev/null <<'NGINX'
server {
    listen 80;
    listen [::]:80;
    server_name _;
    root /var/www/aweflorist/public;
    index index.php;
    charset utf-8;
    client_max_body_size 5M;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /index.php {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
        # Header Link dari Laravel panjang; buffer bawaan Nginx membuat halaman 502.
        fastcgi_buffer_size 32k;
        fastcgi_buffers 8 32k;
    }

    location ~ \.php$ { return 404; }
    location ~ /\.(?!well-known) { deny all; }
}
NGINX

sudo ln -s /etc/nginx/sites-available/aweflorist /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Buka `http://IP_SERVER`. Website harus tampil.

## 8. Pasang HTTPS

Lakukan sebelum login admin. Tanpa HTTPS, password admin terkirim tanpa enkripsi.

- **Punya domain:** buat A record ke `IP_SERVER`.
- **Tidak punya domain:** pakai nama gratis dari sslip.io. IP `13.250.1.2` menjadi
  `13-250-1-2.sslip.io`.

```bash
DOMAIN=13-250-1-2.sslip.io      # ganti dengan domain-mu
sudo sed -i "s/server_name _;/server_name $DOMAIN;/" /etc/nginx/sites-available/aweflorist
sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d $DOMAIN --redirect

cd /var/www/aweflorist
sed -i "s#^APP_URL=.*#APP_URL=https://$DOMAIN#" .env
echo 'SESSION_SECURE_COOKIE=true' >> .env
php artisan optimize
```

## 9. Cek hasil

- [ ] Beranda dan katalog tampil beserta fotonya.
- [ ] Form buket custom terkirim dan membuka WhatsApp ke nomor yang benar.
- [ ] Unggah gambar referensi, lalu buka gambarnya dari halaman admin.
- [ ] Login admin di `/login`, lalu ubah nama satu produk.
- [ ] Halaman yang tidak ada menampilkan 404 biasa, bukan rincian galat.
- [ ] Alamat `http://` dialihkan ke `https://`.
- [ ] `/register` menampilkan 404, dan `/admin` tanpa login meminta login.

## 10. Update setelah ada perubahan di `main`

Sebelum mulai:

1. Pastikan CI GitHub di `main` **hijau**. Kalau merah, build di server bisa gagal.
2. Buat cadangan dan unduh ke laptop (Bagian 11).

```bash
cd /var/www/aweflorist
git rev-parse --short HEAD           # catat: versi lama, untuk kembali bila gagal
php artisan down
git pull origin main
composer install --no-dev --optimize-autoloader
php artisan optimize:clear           # wajib sebelum build, lihat catatan
npm ci && npm run build
php artisan migrate --force
php artisan optimize
php artisan up
```

`optimize:clear` tidak boleh dilewati. Build membaca daftar rute Laravel. Kalau daftar lama masih
tersimpan, rute baru (misalnya "Jadikan pesanan") tidak ikut terbangun dan halamannya rusak.

Setelah selesai, ulangi pemeriksaan Bagian 9.

Jika `VITE_WHATSAPP_NUMBER` diubah, jalankan lagi `npm run build` dan `php artisan optimize`.

**Kalau update gagal**, kembali ke versi lama. Ganti `VERSI_LAMA` dengan kode yang tadi dicatat:

```bash
git switch --detach VERSI_LAMA
composer install --no-dev --optimize-autoloader
php artisan optimize:clear
npm ci && npm run build
php artisan optimize
php artisan up
```

Database tidak perlu dikembalikan: migration Sprint 4 hanya menambah tabel dan kolom, jadi versi lama
tetap jalan. Sebelum mencoba update lagi, jalankan `git switch main`.

> **Jangan** menjalankan `php artisan migrate:fresh` di server. Perintah itu menghapus semua pesanan.

## 11. Cadangan data

Database dan foto unggahan hanya ada di server ini. Cadangkan sebelum setiap update dan secara
berkala, di server:

```bash
cd ~
sudo mysqldump aweflorist | gzip > db-$(date +%F).sql.gz
tar czf upload-$(date +%F).tar.gz -C /var/www/aweflorist/storage/app public
```

Lalu unduh, dari laptop:

```bash
mkdir -p ~/cadangan-aweflorist && cd ~/cadangan-aweflorist
scp -i ~/Downloads/aweflorist-key.pem "ubuntu@IP_SERVER:~/*.gz" .
```

Berkas ini berisi nama dan nomor HP pelanggan. Jangan dibagikan di grup dan jangan masuk ke Git.

### Coba pulihkan di laptop

Cadangan yang belum pernah dicoba belum dianggap ada. Data dipulihkan ke database terpisah,
`aweflorist_pulih`, jadi data di laptop tidak berubah. Ganti `TANGGAL` sesuai nama berkas.

Nyalakan MySQL dari folder proyek dengan `docker compose up -d`, lalu:

```bash
cd ~/cadangan-aweflorist
db() { docker exec -i -e MYSQL_PWD=aweflorist-root aweflorist-mysql mysql -uroot "$@"; }

db -e "CREATE DATABASE aweflorist_pulih CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
gunzip -c db-TANGGAL.sql.gz | db aweflorist_pulih
db aweflorist_pulih -e "SELECT COUNT(*) AS pesanan FROM orders; SELECT COUNT(*) AS produk FROM products"
tar tzf upload-TANGGAL.tar.gz | head
```

Berhasil bila jumlah pesanan dan produk sama dengan yang tampil di panel admin, dan daftar foto muncul.
Setelah itu hapus database percobaannya:

```bash
db -e "DROP DATABASE aweflorist_pulih"
```

## Jika ada masalah

| Gejala | Cek |
|---|---|
| 502 Bad Gateway | `sudo systemctl status php8.3-fpm` |
| 500 Server Error | `tail -n 50 /var/www/aweflorist/storage/logs/laravel.log` |
| `npm run build` terhenti dengan "Killed" | Swap belum aktif: `free -h` |
| Halaman baru kosong atau galat setelah update | Ulangi `php artisan optimize:clear`, `npm run build`, lalu `php artisan optimize` |
| Gambar unggahan tidak tampil | `php artisan storage:link` dan `APP_URL` benar |
| SSH tidak bisa masuk | IP internetmu berubah: perbarui aturan SSH di Security Group |
