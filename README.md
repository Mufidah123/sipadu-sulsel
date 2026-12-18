# SIPADU Sulsel

**Kelompok 4**<br>
**Judul Proyek:** Pengembangan Sistem Informasi Pengaduan dan Monitoring Tindak Lanjut Layanan Publik Berbasis Web<br>
**Nama Aplikasi:** SIPADU Sulsel (Sistem Pengaduan Masyarakat Provinsi Sulawesi Selatan)

## 1. Deskripsi Proyek

SIPADU Sulsel merupakan aplikasi berbasis web yang dikembangkan untuk memfasilitasi penyampaian pengaduan masyarakat terkait layanan publik di wilayah Sulawesi Selatan serta membantu instansi dalam mengelola dan memantau proses tindak lanjut pengaduan.

Melalui aplikasi ini, masyarakat dapat mengirimkan laporan, menyertakan bukti pendukung, melihat perkembangan penanganan, dan memberikan penilaian terhadap hasil penyelesaian. Di sisi lain, pihak instansi dapat melakukan verifikasi, mendistribusikan laporan, menugaskan petugas, serta memantau kinerja penanganan pengaduan.

Sistem menerapkan pembagian hak akses berdasarkan peran pengguna agar setiap proses dapat dilakukan oleh pihak yang berwenang.

## 2. Tujuan

- Menyediakan sarana bagi masyarakat untuk menyampaikan pengaduan layanan publik.
- Membantu instansi mengelola pengaduan secara terstruktur.
- Memudahkan pemantauan status dan proses tindak lanjut pengaduan.
- Menyediakan informasi statistik dan laporan sebagai bahan evaluasi pelayanan.
- Meningkatkan keteraturan dokumentasi proses penanganan pengaduan.

## 3. Alur Kerja Utama

Secara umum, proses penanganan pengaduan dalam SIPADU Sulsel berlangsung melalui tahapan berikut:

1. **Penyampaian pengaduan** : Masyarakat masuk ke aplikasi, mengisi formulir pengaduan, menentukan kategori dan lokasi, serta menambahkan lampiran jika diperlukan.
2. **Verifikasi dan distribusi** : Pengaduan yang masuk diperiksa oleh pihak instansi. Admin Provinsi dapat mendistribusikan laporan kepada instansi yang sesuai, sedangkan Admin Instansi melakukan verifikasi laporan yang menjadi kewenangannya.
3. **Penugasan petugas** : Admin Instansi menetapkan petugas yang bertanggung jawab dan, jika diperlukan, menentukan tenggat penanganan.
4. **Proses tindak lanjut** : Petugas memproses pengaduan, memperbarui progres, serta memberikan tanggapan dan bukti pendukung.
5. **Pemeriksaan hasil penanganan** : Admin Instansi memeriksa hasil yang dilaporkan petugas. Hasil dapat disetujui atau dikembalikan untuk diperbaiki.
6. **Konfirmasi masyarakat** : Setelah hasil penanganan disetujui, masyarakat dapat mengonfirmasi penyelesaian atau mengembalikan pengaduan apabila hasilnya belum sesuai.
7. **Evaluasi** : Masyarakat dapat memberikan umpan balik setelah pengaduan selesai. Data pengaduan juga digunakan untuk statistik, laporan, dan pemantauan kinerja.

Alur dapat berakhir dengan status seperti **Selesai**, **Ditolak**, atau **Dibatalkan**, sesuai tindakan dan kondisi pengaduan.

## 4. Fitur Berdasarkan Role

SIPADU Sulsel memiliki lima peran pengguna dengan hak akses yang berbeda.

### 4.1 Masyarakat

- Registrasi dan login akun.
- Melihat ringkasan pengaduan.
- Membuat pengaduan dengan mengisi judul, kategori, wilayah, alamat, dan uraian permasalahan.
- Menentukan titik lokasi melalui peta atau menggunakan GPS perangkat.
- Mengunggah lampiran foto atau dokumen.
- Melihat riwayat dan detail pengaduan.
- Melacak tahapan penanganan menggunakan nomor tiket.
- Memberikan tanggapan atau konfirmasi terhadap hasil penanganan.
- Mengajukan keberatan sesuai ketentuan sistem.
- Memberikan umpan balik setelah pengaduan selesai.
- Melihat notifikasi dan mengelola profil.

### 4.2 Admin Provinsi

- Melihat dashboard dan ringkasan pengaduan tingkat provinsi.
- Mengelola data OPD/instansi.
- Mengelola akun pengguna dan perannya.
- Mengelola kategori pengaduan serta keterkaitannya dengan instansi.
- Mendistribusikan pengaduan kepada instansi terkait.
- Menangani pengajuan keberatan.
- Melihat peta sebaran pengaduan.
- Melihat statistik dan mengunduh laporan.

### 4.3 Admin Instansi

- Melihat dashboard pengaduan sesuai kewenangan instansi.
- Memeriksa, memverifikasi, atau menolak pengaduan.
- Menugaskan petugas dan menentukan tenggat penanganan.
- Memantau pengaduan yang sedang diproses.
- Memeriksa hasil penanganan yang dilaporkan petugas.
- Mengelola data petugas pada instansinya.
- Melihat peta sebaran dan laporan pengaduan instansi.
- Melihat serta menanggapi keberatan sesuai kewenangan yang tersedia.

### 4.4 Petugas

- Melihat dashboard dan ringkasan tugas.
- Melihat daftar pengaduan yang ditugaskan.
- Memulai proses penanganan.
- Memperbarui progres pekerjaan.
- Memberikan tanggapan dan mengunggah bukti tindak lanjut.
- Melaporkan hasil penanganan kepada Admin Instansi.
- Melihat riwayat penanganan dan notifikasi.

### 4.5 Pimpinan

- Melihat dashboard pengawasan.
- Melihat statistik pengaduan.
- Memantau peta sebaran pengaduan.
- Memantau perkembangan penanganan masing-masing instansi.
- Melihat laporan kinerja instansi.
- Melihat evaluasi dan umpan balik pelayanan.

## 5. Daftar Halaman Aplikasi

Daftar berikut merangkum halaman utama yang tersedia pada source code.

| Halaman | Keterangan |
|---|---|
| Landing | Halaman awal dan informasi singkat aplikasi. |
| Login dan Register | Autentikasi serta pendaftaran akun masyarakat. |
| Forgot Password dan Reset Password | Halaman permintaan dan pengaturan ulang kata sandi. |
| Dashboard | Ringkasan pengaduan untuk masyarakat. |
| Dashboard Staf | Dashboard untuk peran staf dan pimpinan sesuai hak akses. |
| Dashboard Admin Provinsi | Ringkasan pengaduan dan kinerja tingkat provinsi. |
| Manajemen OPD | Pengelolaan data instansi. |
| Manajemen Akun | Pengelolaan akun dan peran pengguna. |
| Kategori Pengaduan | Pengelolaan kategori dan keterkaitan kategori dengan instansi. |
| Pengaduan (Buat, Daftar, Detail) | Pembuatan, penelusuran daftar, dan detail pengaduan. |
| Penugasan | Pengelolaan penugasan petugas. |
| Petugas | Pengelolaan data petugas oleh Admin Instansi. |
| Peta Sebaran | Pemetaan lokasi pengaduan dan penyaringan data. |
| Lacak Pengaduan | Pelacakan tahapan berdasarkan nomor tiket. |
| Notifikasi | Informasi aktivitas dan perkembangan pengaduan. |
| Keberatan | Pengajuan dan penanganan keberatan. |
| Monitoring | Pemantauan perkembangan penanganan instansi. |
| Laporan | Rekap pengaduan berdasarkan periode dan unduhan CSV. |
| Statistik | Ringkasan statistik berdasarkan kategori dan instansi. |
| Evaluasi Pelayanan | Rekap penilaian dan komentar masyarakat. |
| Profil | Pengelolaan informasi profil dan kata sandi. |
| Bantuan | Informasi penggunaan dan pertanyaan umum. |

## 6. Teknologi dan Dependensi

### 6.1 Backend

- **PHP ^8.2** : Bahasa pemrograman backend.
- **Laravel ^12.0** : Framework utama untuk routing, controller, autentikasi, validasi, dan logika aplikasi.
- **Inertia.js Laravel Adapter ^2.0** : Penghubung antara backend Laravel dan frontend React.
- **Laravel Sanctum ^4.0** : Paket autentikasi API yang tercantum sebagai dependensi proyek.
- **Tightenco Ziggy ^2.0** : Membantu penggunaan informasi route Laravel pada frontend.
- **PostgreSQL** : Sistem manajemen basis data yang digunakan aplikasi.

### 6.2 Frontend

- **React ^18.2.0** : Pembangunan antarmuka pengguna.
- **Inertia.js React ^2.0.0** : Integrasi halaman React dengan Laravel melalui Inertia.
- **Vite ^7.0.7** : Server pengembangan dan kompilasi aset frontend.
- **Tailwind CSS ^3.4.19** : Styling antarmuka.
- **Headless UI ^2.0.0** : Komponen antarmuka yang mendukung interaksi dan aksesibilitas.
- **Axios ^1.11.0** : HTTP client.
- **Leaflet ^1.9.4** : Pustaka peta interaktif.
- **OpenStreetMap** : Sumber tile peta yang digunakan pada tampilan peta.
- **Lucide React ^1.91.0** : Ikon antarmuka.
- **bcryptjs ^3.0.3** : Pustaka JavaScript untuk kebutuhan hash kata sandi pada skrip bantu.

### 6.3 Perangkat Pengembangan

- **Composer** : Pengelola dependensi PHP.
- **NPM** : Pengelola dependensi JavaScript.
- **pgAdmin atau psql** : Perangkat untuk mengelola PostgreSQL.
- **Git** : Pengelolaan versi source code (jika menggunakan repositori Git).

> Versi dependensi mengacu pada rentang versi yang tercantum di `composer.json` dan `package.json`. Versi aktual yang dipasang mengikuti file lock masing-masing.

## 7. Struktur Direktori

Beberapa direktori dan file penting pada proyek ini adalah:

```text
sipadu-sulsel/
├── app/
│   ├── Http/Controllers/    # Controller aplikasi dan autentikasi
│   ├── Http/Middleware/     # Middleware aplikasi
│   ├── Models/              # Model Eloquent
│   └── Services/            # Logika layanan dan alur pengaduan
├── bootstrap/               # Bootstrap aplikasi Laravel
├── config/                  # Konfigurasi Laravel
├── database/
│   ├── database_sipadu.sql  # Skema dan data awal PostgreSQL
│   ├── migrations/          # Migration bawaan Laravel
│   └── seeders/             # Seeder Laravel
├── public/                  # Entry point dan aset publik
├── resources/
│   ├── js/
│   │   ├── Components/      # Komponen React yang digunakan bersama
│   │   ├── Layouts/         # Layout halaman
│   │   └── Pages/           # Halaman aplikasi berdasarkan fitur
│   ├── css/                 # Stylesheet
│   └── views/               # Blade view
├── routes/                  # Definisi route web dan autentikasi
├── storage/                 # Log dan penyimpanan file aplikasi
├── tests/                   # Pengujian aplikasi
├── artisan                  # CLI Laravel
├── composer.json            # Dependensi PHP
├── package.json             # Dependensi JavaScript
├── vite.config.js           # Konfigurasi Vite
└── tailwind.config.js       # Konfigurasi Tailwind CSS
```

## 8. Persyaratan Sistem

Sebelum menjalankan aplikasi, siapkan perangkat lunak berikut:

- PHP 8.2 atau lebih baru dengan ekstensi PostgreSQL `pdo_pgsql` dan `pgsql`.
- Composer.
- Node.js dan NPM.
- PostgreSQL.
- pgAdmin atau `psql` untuk mengelola database.

## 9. Instalasi dan Menjalankan Aplikasi

### 9.1 Mendapatkan Source Code

Clone repositori (ganti URL dengan alamat repositori proyek):

```bash
git clone <URL_REPOSITORI>
cd <NAMA_FOLDER_PROYEK>
```

Jika source code diterima dalam bentuk ZIP, ekstrak arsip terlebih dahulu, kemudian buka terminal pada direktori utama proyek yang berisi `artisan`, `composer.json`, dan `package.json`.

### 9.2 Menginstal Dependensi

Jalankan perintah berikut pada direktori utama proyek:

```bash
composer install
npm install
```

Leaflet dan dependensi frontend lainnya akan ikut terpasang melalui `npm install` karena sudah tercantum pada `package.json`.

### 9.3 Menyiapkan File Environment

File `.env.example` telah disediakan pada direktori utama proyek sebagai template konfigurasi lingkungan aplikasi. Salin file tersebut menjadi `.env`, kemudian sesuaikan konfigurasi dengan lingkungan masing-masing.

Jalankan perintah berikut pada terminal di direktori utama proyek:

```bash
cp .env.example .env
```

Jika menggunakan Windows CMD, jalankan:

```cmd
copy .env.example .env
```

Selanjutnya, buka file `.env` dan sesuaikan konfigurasi database PostgreSQL serta pengaturan lainnya. Contoh konfigurasi dasar:

```env
APP_NAME="SIPADU Sulsel"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=sipadu_sulsel
DB_USERNAME=postgres
DB_PASSWORD=PASSWORD_ANDA

MAIL_MAILER=log
```

`DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` harus disesuaikan dengan konfigurasi PostgreSQL lokal. Konfigurasi `MAIL_MAILER=log` dapat digunakan untuk lingkungan lokal apabila email belum dikonfigurasi. Jika menggunakan Mailtrap atau SMTP lain, sesuaikan konfigurasi mail dengan kredensial layanan tersebut.

Setelah konfigurasi selesai, buat application key Laravel dengan menjalankan perintah:

```bash
php artisan key:generate
```

### 9.4 Membuat dan Mengimpor Database

Buat database kosong bernama `sipadu_sulsel` melalui pgAdmin atau jalankan perintah SQL berikut:

```sql
CREATE DATABASE sipadu_sulsel;
```

Impor struktur tabel dan data awal dari file SQL proyek:

```bash
psql -U postgres -d sipadu_sulsel -f database/database_sipadu.sql
```

Jika menggunakan pgAdmin, buka database `sipadu_sulsel`, pilih **Query Tool**, lalu buka dan jalankan isi file `database/database_sipadu.sql`.

File SQL tersebut harus dijalankan pada database kosong. File ini membuat tabel dan memasukkan data awal, termasuk akun demo serta data contoh pengaduan.

### 9.5 Menjalankan Aplikasi

Buka dua terminal pada direktori proyek.

Terminal pertama:

```bash
php artisan serve
```

Terminal kedua:

```bash
npm run dev
```

Buka browser dan akses:

```text
http://127.0.0.1:8000
```

Untuk menyiapkan aset frontend tanpa Vite development server, jalankan:

```bash
npm run build
```

Pada lingkungan produksi, aplikasi Laravel perlu dijalankan melalui web server yang mendukung PHP, misalnya Apache atau Nginx dengan PHP-FPM. `php artisan serve` ditujukan untuk pengembangan dan pengujian lokal.

## 10. Akun Demo

File `database/database_sipadu.sql` menyediakan akun demo untuk mencoba fitur aplikasi berdasarkan role. Seluruh akun menggunakan kata sandi awal yang sama:

```text
User123!
```

### A. Akun Demo Utama

| Role | Email |
|---|---|
| Masyarakat | `masyarakat@example.com` |
| Admin Provinsi | `admin.provinsi@example.com` |
| Admin Instansi | `admin.dinkes@example.com` |
| Petugas | `petugas.dinkes@example.com` |
| Pimpinan | `pimpinan@example.com` |

### B. Akun Tambahan untuk Pengujian

Selain akun demo utama, tersedia 18 akun tambahan untuk mendukung pengujian fitur dan alur kerja sistem.

| Role | Email |
|---|---|
| Masyarakat | `warga2@example.com` |
| Masyarakat | `warga3@example.com` |
| Masyarakat | `warga4@example.com` |
| Masyarakat | `warga5@example.com` |
| Admin Instansi | `admin.disdik@example.com` |
| Admin Instansi | `admin.putr@example.com` |
| Admin Instansi | `admin2.putr@example.com` |
| Admin Instansi | `admin.dishub@example.com` |
| Admin Instansi | `admin.dlhk@example.com` |
| Petugas | `petugas2.dinkes@example.com` |
| Petugas | `petugas.disdik@example.com` |
| Petugas | `petugas2.disdik@example.com` |
| Petugas | `petugas.putr@example.com` |
| Petugas | `petugas2.putr@example.com` |
| Petugas | `petugas.dishub@example.com` |
| Petugas | `petugas2.dishub@example.com` |
| Petugas | `petugas.dlhk@example.com` |
| Petugas | `petugas2.dlhk@example.com` |

Seluruh akun tambahan juga menggunakan kata sandi awal `User123!`.

**Catatan:** Database menyediakan total 23 akun pengujian, terdiri dari 5 akun demo utama dan 18 akun tambahan. Akun-akun tersebut ditujukan untuk demonstrasi dan pengujian lokal. Jangan menggunakan kata sandi demo pada lingkungan produksi. Ganti kredensial sebelum aplikasi digunakan secara nyata.

## 11. Pengujian

Proyek ini menyediakan pengujian Laravel pada direktori `tests/`, termasuk pengujian alur pengaduan pada `tests/Feature/AlurPengaduanTest.php`.

Untuk menjalankan pengujian, pastikan konfigurasi database pengujian telah disiapkan dan data akun serta referensi yang dibutuhkan oleh pengujian tersedia. Kemudian jalankan:

```bash
php artisan test
```

Pengujian alur pengaduan menggunakan akun demo dan database yang dikonfigurasi untuk testing. Hindari menjalankan pengujian terhadap database yang berisi data penting atau data produksi.

## 12. Catatan Pengembangan

- Aplikasi pada source code ini merupakan aplikasi web berbasis Laravel, React, dan Inertia.js.
- Integrasi halaman React dengan backend dilakukan melalui Inertia.
- Peta interaktif menggunakan Leaflet dengan tile dari OpenStreetMap. Penggunaan peta memerlukan koneksi internet untuk memuat tile peta.
- Lampiran pengaduan menggunakan penyimpanan lokal privat Laravel. Akses berkas dilakukan melalui mekanisme aplikasi, sehingga file tidak dimaksudkan untuk diakses langsung sebagai berkas publik.
- Konfigurasi email bersifat opsional untuk menjalankan fungsi inti pada lingkungan lokal. Jika fitur email diaktifkan, atur layanan SMTP yang sesuai.

## 13. Pemeliharaan

Beberapa hal yang perlu diperhatikan selama pemeliharaan aplikasi:

- Lakukan backup database PostgreSQL secara berkala.
- Simpan backup file lampiran yang berada pada penyimpanan aplikasi.
- Periksa log aplikasi apabila terjadi kesalahan.
- Perbarui dependensi PHP dan JavaScript secara terencana serta lakukan pengujian setelah pembaruan.
- Periksa hak akses pengguna dan status akun secara berkala.
- Jangan membagikan file `.env`, kredensial database, atau kata sandi akun kepada pihak yang tidak berwenang.

## 14. Tim Pengembang

**Kelompok 4**<br>
**Mata Kuliah : Rekayasa Perangkat Lunak**<br>
Proyek: **SIPADU Sulsel — Sistem Informasi Pengaduan dan Monitoring Tindak Lanjut Layanan Publik Sulawesi Selatan**