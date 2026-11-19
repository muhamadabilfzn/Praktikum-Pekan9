import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

const texts: Record<number, { title: string; description: string }> = {
    403: {
        title: 'Akses ditolak',
        description: 'Anda tidak memiliki hak akses ke halaman ini.',
    },
    404: {
        title: 'Halaman tidak ditemukan',
        description: 'Halaman yang Anda cari tidak tersedia.',
    },
};

export default function ErrorPage({ status }: { status: number }) {
    const text = texts[status] ?? {
        title: 'Terjadi kesalahan',
        description: 'Silakan coba lagi nanti.',
    };

    return (
        <>
            <Head title={`${status} ${text.title}`} />
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-6xl font-bold text-muted-foreground">
                    {status}
                </p>
                <h1 className="text-2xl font-semibold">{text.title}</h1>
                <p className="text-muted-foreground">{text.description}</p>
                <Link
                    href="/dashboard"
                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                >
                    Kembali ke Dashboard
                </Link>
            </div>
        </>
    );
}

// Halaman mandiri: tanpa layout (tidak bergantung pada data auth, karena 404 bisa terjadi di luar grup "web").
ErrorPage.layout = (page: ReactNode) => page;
