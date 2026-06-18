# SIMAT — Sistem Informasi Manajemen Kecamatan

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-10.x-red?style=for-the-badge&logo=laravel" alt="Laravel">
  <img src="https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react" alt="React">
  <img src="https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite" alt="Vite">
  <img src="https://img.shields.io/badge/MySQL-8.x-4479A1?style=for-the-badge&logo=mysql" alt="MySQL">
  <img src="https://img.shields.io/badge/PHP-8.1+-777BB4?style=for-the-badge&logo=php" alt="PHP">
</p>

> **SIMAT** adalah platform sistem informasi berbasis web untuk manajemen data kelurahan dan kecamatan. Sistem ini menyediakan portal publik untuk warga dan dasbor admin untuk perangkat pemerintah, mencakup profil wilayah, sarana & prasarana, potensi daerah, berita, agenda, dan layanan publik secara **real-time**.

---

## 📋 Daftar Isi

- [Fitur Utama](#-fitur-utama)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Prasyarat Instalasi](#-prasyarat-instalasi)
- [Instalasi](#-instalasi)
  - [1. Clone Repository](#1-clone-repository)
  - [2. Setup Backend (Laravel)](#2-setup-backend-laravel)
  - [3. Setup Frontend (React + Vite)](#3-setup-frontend-react--vite)
- [Konfigurasi](#-konfigurasi)
- [Menjalankan Aplikasi](#-menjalankan-aplikasi)
- [Struktur Proyek](#-struktur-proyek)
- [Akun Default](#-akun-default)
- [Alur Penggunaan](#-alur-penggunaan)
  - [Admin Kecamatan](#admin-kecamatan)
  - [Admin Kelurahan](#admin-kelurahan)
  - [Portal Publik](#portal-publik)

---

## ✨ Fitur Utama

| Modul | Deskripsi |
|---|---|
| 🏛️ **Profil Kecamatan** | Informasi kecamatan, visi misi, struktur organisasi pemerintahan dengan foto |
| 🏗️ **Sarana & Prasarana** | Manajemen aset infrastruktur real-time dengan kategori, kondisi, galeri foto & peta |
| 🌿 **Potensi Daerah** | Pengelolaan potensi wisata, ekonomi, dan sosial setiap kelurahan |
| 📰 **Berita & Agenda** | Publikasi berita dan agenda kegiatan kecamatan |
| 📊 **Rekapitulasi** | Dasbor ringkasan data lintas kelurahan dengan grafik interaktif |
| 🔧 **Layanan Publik** | Informasi layanan administrasi yang tersedia di kecamatan |
| 📈 **Statistik** | Visualisasi data kependudukan dan statistik wilayah |
| 👥 **Multi-tenant** | Sistem login terpisah untuk Admin Kecamatan dan Admin Kelurahan |

---

## 🛠️ Teknologi yang Digunakan

### Backend
- **PHP 8.1+** — Bahasa pemrograman server-side
- **Laravel 10.x** — Framework PHP untuk REST API
- **Laravel Sanctum** — Autentikasi berbasis token API
- **MySQL 8.x** — Database relasional

### Frontend
- **React 19.x** — Library UI berbasis komponen
- **Vite 8.x** — Build tool dan dev server
- **React Router v7** — Client-side routing
- **Tailwind CSS 4.x** — Utility-first CSS framework
- **Framer Motion** — Animasi halaman dan komponen
- **Axios** — HTTP client untuk komunikasi API
- **Lucide React** — Ikon SVG modern
- **Swiper** — Komponen carousel/slider

---

## ✅ Prasyarat Instalasi

Pastikan perangkat Anda telah terinstal:

| Kebutuhan | Versi Minimum | Cek Versi |
|---|---|---|
| **PHP** | 8.1 | `php -v` |
| **Composer** | 2.x | `composer -V` |
| **Node.js** | 18.x | `node -v` |
| **npm** | 9.x | `npm -v` |
| **MySQL** | 8.x | `mysql --version` |
| **Git** | 2.x | `git --version` |

> **Rekomendasi:** Gunakan [XAMPP](https://www.apachefriends.org/) atau [Laragon](https://laragon.org/) untuk setup PHP + MySQL di Windows dengan mudah.

---

## 🚀 Instalasi

### 1. Clone Repository

```bash
git clone https://github.com/mhmmdagis/SIMAT.git
cd SIMAT
```

---

### 2. Setup Backend (Laravel)

Masuk ke direktori backend:

```bash
cd kecamatan
```

#### a. Install Dependensi PHP

```bash
composer install
```

#### b. Buat File Environment

```bash
cp .env.example .env
```

#### c. Konfigurasi Database

Buka file `.env` dan sesuaikan konfigurasi database:

```env
APP_NAME=SIMAT
APP_URL=http://127.0.0.1:8000
BASE_DOMAIN=127.0.0.1

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=simat          # Ganti dengan nama database Anda
DB_USERNAME=root           # Ganti dengan username MySQL Anda
DB_PASSWORD=               # Ganti dengan password MySQL Anda (kosong jika tidak ada)
```

#### d. Buat Database di MySQL

Buka MySQL dan buat database baru:

```sql
CREATE DATABASE simat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### e. Generate Application Key

```bash
php artisan key:generate
```

#### f. Jalankan Migrasi & Seeder

```bash
# Jalankan semua migrasi untuk membuat tabel
php artisan migrate

# Isi data awal (seeder) termasuk akun admin default
php artisan db:seed
```

> **Catatan:** Jika ingin mereset database dan mengisi ulang dari awal, gunakan:
> ```bash
> php artisan migrate:fresh --seed
> ```

#### g. Buat Symbolic Link Storage

```bash
php artisan storage:link
```

---

### 3. Setup Frontend (React + Vite)

Buka terminal baru, lalu masuk ke direktori frontend:

```bash
cd frontend
```

#### a. Install Dependensi Node.js

```bash
npm install
```

#### b. Buat File Environment Frontend

```bash
cp .env.example .env
```

Isi file `.env` frontend:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

> Pastikan URL ini sesuai dengan alamat server Laravel Anda.

---

## ⚙️ Konfigurasi

### Mengatur Multi-Tenant (Domain Kelurahan)

SIMAT menggunakan sistem multi-tenant berbasis subdomain atau header. Untuk pengembangan lokal, pastikan konfigurasi berikut ada di `.env` backend:

```env
TENANT_ALLOW_HEADER_OVERRIDE=true
```

Ini memungkinkan frontend mengirim header `X-Tenant` untuk mengidentifikasi kelurahan yang sedang diakses.

---

## ▶️ Menjalankan Aplikasi

Jalankan **dua terminal secara bersamaan**:

### Terminal 1 — Backend Laravel

```bash
cd kecamatan
php artisan serve
```

Server API akan berjalan di: `http://127.0.0.1:8000`

### Terminal 2 — Frontend React

```bash
cd frontend
npm run dev
```

Aplikasi web akan berjalan di: `http://localhost:5173`

---

## 📁 Struktur Proyek

```
SIMAT/
├── kecamatan/                  # Backend Laravel (REST API)
│   ├── app/
│   │   ├── Http/Controllers/   # Controller API
│   │   │   └── Api/V1/         # Versi API (InfrastructureController, dll.)
│   │   ├── Models/             # Eloquent Models (Region, Infrastructure, dll.)
│   │   └── Http/Middleware/    # Middleware (readonly, auth, tenant)
│   ├── database/
│   │   ├── migrations/         # File migrasi tabel database
│   │   └── seeders/            # Seeder data awal
│   ├── routes/
│   │   └── api.php             # Definisi semua endpoint API
│   ├── storage/app/public/     # File upload (gambar, dll.)
│   └── .env                    # Konfigurasi environment backend
│
└── frontend/                   # Frontend React + Vite
    ├── src/
    │   ├── pages/              # Halaman-halaman aplikasi
    │   │   ├── KecamatanRecapPage.jsx
    │   │   ├── KecamatanInfrastructuresPage.jsx
    │   │   ├── PublicInfrastructuresPage.jsx
    │   │   └── ...
    │   ├── components/         # Komponen UI yang dapat digunakan ulang
    │   └── App.jsx             # Root komponen & routing
    ├── public/                 # Aset statis
    └── .env                    # Konfigurasi environment frontend
```

---

## 🔐 Akun Default

Setelah menjalankan `php artisan db:seed`, akun berikut tersedia:

| Role | Email | Password | Akses |
|---|---|---|---|
| **Admin Kecamatan** | `admin@kecamatan.com` | `password` | Semua fitur kecamatan |
| **Admin Kelurahan** | *(sesuai seeder kelurahan)* | `password` | Fitur kelurahan masing-masing |

> ⚠️ **Penting:** Segera ganti password default setelah login pertama kali di lingkungan produksi.

---

## 📖 Alur Penggunaan

### Admin Kecamatan

1. Buka `http://localhost:5173/login`
2. Login dengan akun Admin Kecamatan
3. Navigasi melalui menu sidebar:
   - **Rekap** — Lihat ringkasan data dari semua kelurahan
   - **Profil** — Edit profil kecamatan, struktur pemerintahan & foto pejabat
   - **Infrastruktur** — Kelola sarana prasarana dengan kategori & kondisi
   - **Berita** — Publikasikan berita kecamatan
   - **Agenda** — Atur jadwal kegiatan
   - **Layanan** — Tambah informasi layanan publik

### Admin Kelurahan

1. Buka `http://localhost:5173/login`
2. Login dengan akun Admin Kelurahan
3. Kelola data untuk wilayah kelurahan masing-masing:
   - Tambah/edit infrastruktur kelurahan
   - Posting berita & potensi daerah
   - Data yang diinput akan otomatis tampil di halaman publik secara **real-time**

### Portal Publik

1. Buka `http://localhost:5173`
2. Pilih wilayah kecamatan/kelurahan
3. Jelajahi:
   - **Profil** — Informasi, visi misi & struktur pemerintahan
   - **Infrastruktur** — Peta & daftar sarana prasarana wilayah
   - **Potensi** — Potensi wisata dan ekonomi daerah
   - **Berita** — Berita & informasi terkini
   - **Statistik** — Data kependudukan & statistik wilayah
   - **Layanan** — Informasi layanan administrasi

---

## 🐛 Troubleshooting

### Error: `SQLSTATE[HY000] [1049] Unknown database`
- Pastikan database sudah dibuat di MySQL sebelum menjalankan migrasi
- Periksa konfigurasi `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` di `.env`

### Error: `Class not found` setelah `composer install`
```bash
composer dump-autoload
```

### Gambar tidak tampil
```bash
php artisan storage:link
```

### CORS Error di browser
- Pastikan `APP_URL` di `.env` backend sudah benar
- Pastikan `VITE_API_BASE_URL` di `.env` frontend mengarah ke server yang benar

### Port sudah digunakan
```bash
# Jalankan Laravel di port berbeda
php artisan serve --port=8001

# Lalu update VITE_API_BASE_URL di frontend/.env
VITE_API_BASE_URL=http://127.0.0.1:8001/api/v1
```

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan **Kerja Praktek** dan bersifat akademis.

---

<p align="center">Dibuat dengan ❤️ menggunakan Laravel & React</p>
