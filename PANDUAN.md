# SiPustaka HMVC + React — Panduan Pemasangan

Paket ini berisi **file yang Anda tambahkan/timpa** di atas project baru Laravel React Starter Kit.
File bawaan Starter Kit yang bentuknya berbeda antarversi (app.tsx, app.css, bootstrap/app.php, HandleInertiaRequests, User.php) **tidak ditimpa**; cukup ditempel potongan kodenya (langkah 5).

> Catatan: kode ini sudah dicek sintaksnya (PHP `php -l`, TSX dengan esbuild), tetapi **belum dijalankan end-to-end** karena lingkungan penyusun tidak bisa menjalankan Composer. Jalankan langkah 8 untuk memastikan semuanya berjalan di komputer Anda.

## 1. Persiapan project

```bash
laravel new sipustaka_hmvc_react      # pilih: React starter kit, Laravel's built-in auth (Fortify), Pest/PHPUnit bebas
cd sipustaka_hmvc_react
```

Di phpMyAdmin buat database kosong **db_sipustaka**, lalu ubah `.env`:

```
APP_NAME=SiPustaka
APP_LOCALE=id
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=db_sipustaka
DB_USERNAME=root
DB_PASSWORD=
```

## 2. Pasang nwidart/laravel-modules + merge-plugin

```bash
composer require nwidart/laravel-modules
composer require wikimedia/composer-merge-plugin
```

Di `composer.json`, pada bagian `extra` tambahkan:

```json
"merge-plugin": {
    "include": ["Modules/*/composer.json"]
}
```

dan pada `config.allow-plugins` pastikan ada `"wikimedia/composer-merge-plugin": true`.

Buat modul, lalu muat ulang autoload:

```bash
php artisan module:make Buku Peminjaman UserManagement
composer dump-autoload
```

Hapus folder bawaan generator yang tidak dipakai (opsional): `Modules/*/resources/views`, `Modules/*/resources/assets`, `Modules/*/vite.config.js`, `Modules/*/package.json`.

## 3. Salin file paket ini

Salin seluruh isi folder paket ini ke root project (timpa jika diminta). Isinya:

- `app/` : `Enums/UserRole`, `Models/Concerns/HasRole`, `Http/Middleware/EnsureUserHasRole`, `Actions/Fortify/CreateNewUser`
- `database/` : migration kolom `role`, `DatabaseSeeder` (admin + user + data contoh)
- `Modules/Buku`, `Modules/Peminjaman`, `Modules/UserManagement` : controller, Form Request, model, migration, seeder, route, halaman React
- `resources/js/` : `pages/error.tsx`, `components/app-sidebar.tsx`, `components/sipustaka/*`

## 4. Pasang HasRole pada User

Di `app/Models/User.php` tambahkan:

```php
use App\Models\Concerns\HasRole;
// di dalam class:
use HasRole;
```

(Trait ini otomatis memasukkan `role` ke fillable dan meng-cast-nya ke enum `UserRole`, jadi tidak perlu mengubah `$fillable`/`casts()` pada versi Laravel mana pun.)

## 5. Potongan kode untuk file bawaan

### 5a. `bootstrap/app.php` — alias middleware + halaman error 403/404

```php
use App\Http\Middleware\EnsureUserHasRole;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

// di withMiddleware(...) tambahkan baris pertama:
$middleware->alias(['role' => EnsureUserHasRole::class]);

// di withExceptions(...):
$exceptions->respond(function (Response $response, Throwable $e, Request $request) {
    if (! $request->expectsJson() && in_array($response->getStatusCode(), [403, 404], true)) {
        return Inertia::render('error', ['status' => $response->getStatusCode()])
            ->toResponse($request)
            ->setStatusCode($response->getStatusCode());
    }

    return $response;
});
```

### 5b. `app/Http/Middleware/HandleInertiaRequests.php` — shared props

Ganti isi `'auth'` dan tambahkan `'flash'` di dalam `share()`:

```php
'auth' => [
    'user' => $request->user(),
    'role' => $request->user()?->role?->value,
],
'flash' => [
    'success' => fn () => $request->session()->get('success'),
    'error' => fn () => $request->session()->get('error'),
],
```

Jangan hapus entri lain bawaan (`name`, `quote`, `sidebarOpen`, dst.).

### 5c. `resources/js/app.tsx` — resolve halaman modul

Ganti baris `resolve:` bawaan dengan:

```tsx
const pages = import.meta.glob('./pages/**/*.tsx');
const modulePages = import.meta.glob('../../Modules/*/resources/js/pages/**/*.tsx');

// di createInertiaApp({ ... }):
resolve: (name) => {
    if (name.includes('::')) {
        // contoh: "Buku::index" -> Modules/Buku/resources/js/pages/index.tsx
        const [module, page] = name.split('::');
        return resolvePageComponent(`../../Modules/${module}/resources/js/pages/${page}.tsx`, modulePages);
    }

    return resolvePageComponent(`./pages/${name}.tsx`, pages);
},
```

Jika memakai SSR, lakukan hal yang sama di `resources/js/ssr.tsx`.

### 5d. `resources/css/app.css` — Tailwind memindai modul

Tambahkan di dekat `@source` yang sudah ada:

```css
@source '../../Modules/**/*.tsx';
```

### 5e. Tipe TypeScript (opsional, agar `npm run types` bersih)

Di `tsconfig.json` tambahkan `"Modules/**/resources/js/**/*"` pada `include`. Di tipe `Auth` (folder `resources/js/types`) tambahkan `role: 'admin' | 'user' | null`.

## 6. Migrasi, seeder, storage

```bash
php artisan migrate:fresh --seed
php artisan storage:link
npm install
npm run dev        # atau: npm run build
php artisan serve
```

Akun uji: `admin@example.com` / `password` (admin) dan `user@example.com` / `password` (user).

## 7. Pemetaan ke ketentuan tugas

| Ketentuan                                                                   | Letak                                                                                        |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Register/login/logout Fortify, register wajib role user                     | `app/Actions/Fortify/CreateNewUser.php` (role dipaksa `UserRole::User`)                      |
| Kolom role + seeder admin & user                                            | `database/migrations/..._add_role_to_users_table.php`, `database/seeders/DatabaseSeeder.php` |
| Middleware role + alias                                                     | `EnsureUserHasRole`, alias di `bootstrap/app.php` (5a)                                       |
| Menu sidebar sesuai role (shared props)                                     | `HandleInertiaRequests` (5b) + `components/app-sidebar.tsx`                                  |
| Buku: CRUD Inertia `useForm()`, cari, pagination                            | `Modules/Buku` (admin CUD, user hanya lihat)                                                 |
| Peminjaman: CRUD `fetch()` + upload berkas                                  | `Modules/Peminjaman` (`lib/http.ts`, `pages/index.tsx`)                                      |
| UserManagement: tidak bisa hapus/turunkan role sendiri                      | `UpdateUserRequest` + `UserManagementController::destroy`                                    |
| Form Request tiap modul, error di bawah input, error 422 AJAX, pesan sukses | `Http/Requests/*`, `FieldError`, `FlashMessage`                                              |
| Halaman 403                                                                 | `pages/error.tsx` + 5a                                                                       |

## 8. Pengujian manual & bukti untuk laporan

1. **Register** akun baru → login → buka `/admin/users`: harus **403** (karena role user). Tangkap layar halaman 403.
2. Login **admin**: tambah/ubah/hapus Buku dan User; coba hapus & turunkan role akun admin sendiri (harus ditolak).
3. **Peminjaman**: kosongkan form (error 422 di bawah input), unggah `.zip` atau file > 2 MB (error berkas), simpan data valid, klik tautan bukti, ubah dengan berkas baru, hapus data.
4. **DevTools → Network → Fetch/XHR**: buka `/peminjaman`, lalu tambah/ubah/hapus. Tangkap layar permintaan `data`, `POST peminjaman`, `DELETE peminjaman/{id}` (status 200/422) tanpa ada navigasi halaman.
5. **Folder** `storage/app/public/berkas_peminjaman`: tangkap layar sebelum dan sesudah ubah/hapus (berkas lama hilang).
6. **phpMyAdmin** → `db_sipustaka` → tabel `peminjamans`: tangkap layar kolom `berkas` dan `nama_berkas`.
7. Bukti tambahan: `php artisan module:list` dan `php artisan route:list --except-vendor`.

## Jika ada masalah

- `Class "Modules\..." not found` → `composer dump-autoload`.
- Halaman modul kosong / "Page not found: ../../Modules/..." → cek langkah 5c dan nama file `pages/index.tsx` di dalam `Modules/<Nama>/resources/js/pages/`.
- Gaya Tailwind modul tidak muncul → cek langkah 5d, lalu restart `npm run dev`.
- 419 pada AJAX → muat ulang halaman. Berkas 404 → `php artisan storage:link`.
- Berkas besar gagal tanpa pesan jelas → cek `upload_max_filesize` dan `post_max_size` di `php.ini` (minimal 2M/8M).
