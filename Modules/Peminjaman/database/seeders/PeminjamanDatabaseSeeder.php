<?php

namespace Modules\Peminjaman\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Peminjaman\Models\Peminjaman;

class PeminjamanDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (Peminjaman::exists()) {
            return;
        }

        // Data contoh tanpa berkas; data baru lewat form wajib menyertakan berkas.
        $rows = [
            ['Anggota Perpustakaan', 'Clean Code', '2026-11-03', '2026-11-10', 'Dipinjam'],
            ['Dewi Lestari', 'Basis Data: Konsep dan Implementasi', '2026-10-25', '2026-11-01', 'Dikembalikan'],
            ['Rizky Pratama', 'Jaringan Komputer', '2026-11-05', '2026-11-12', 'Dipinjam'],
        ];

        foreach ($rows as [$nama, $judul, $pinjam, $kembali, $status]) {
            Peminjaman::create([
                'nama_peminjam' => $nama,
                'judul_buku' => $judul,
                'tanggal_pinjam' => $pinjam,
                'tanggal_kembali' => $kembali,
                'status' => $status,
            ]);
        }
    }
}
