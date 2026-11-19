# Perbaikan SiPustaka sesuai Modul 9

## Perubahan
- Menambahkan modul `Pendaftaran` dengan model Daftar, migration, Form Request, controller JSON, route, dan halaman React AJAX.
- Memperbaiki `role` pada model User (enum, `isAdmin`, `hasRole`, mass assignment), middleware `role`, shared props `auth.role` dan `flash`.
- Mendaftarkan route dan migration modul pada AppServiceProvider dan autoload class modul saat aplikasi berjalan.
- Memperbaiki resolver halaman Inertia dan sumber Tailwind untuk halaman React dalam modul, serta cakupan TypeScript.
- Menambahkan menu Pendaftaran; mempertahankan modul Buku, Peminjaman, dan UserManagement.
- Menambahkan state `admin()` pada factory dan terjemahan error login Bahasa Indonesia.

## Cara menjalankan di komputer dengan PHP 8.3+, Composer, Node.js 20+, dan MySQL
1. Ekstrak ZIP. Jalankan `composer install` dan `npm install` di direktori proyek.
2. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` dengan MySQL Anda. Buat database di phpMyAdmin.
3. Jalankan `php artisan key:generate`, `php artisan migrate`, dan `php artisan db:seed`.
4. Jalankan `php artisan storage:link` untuk membuka berkas upload.
5. Jalankan `php artisan serve` dan `npm run dev` pada terminal berbeda.
6. Login admin `admin@example.com` atau user `user@example.com`, password contoh `password`. Ganti password untuk penggunaan di luar praktikum.
7. Uji `/pendaftaran`, `/admin/users`, `/buku`, dan `/peminjaman`.

## Catatan pengujian
- Pemeriksaan `tsc --noEmit` berhasil tanpa error.
- Pemeriksaan daftar route Laravel berhasil, termasuk keenam route Pendaftaran.
- Uji database dan browser tidak dapat diselesaikan di lingkungan ini karena ekstensi PHP PDO MySQL/SQLite tidak tersedia; migrasi dan upload perlu diuji di XAMPP/Laragon.
- Build Vite tidak dapat dijalankan di lingkungan ini karena paket native `vite-plus` untuk Linux tidak tersedia pada `node_modules` yang berasal dari arsip. Jalankan `npm install` di komputer tujuan.
