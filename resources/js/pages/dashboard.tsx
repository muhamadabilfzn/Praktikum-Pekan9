
import { Head, Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    ClipboardList,
    UserRoundPlus,
    Users,
    LayoutDashboard,
    ArrowRight,
} from 'lucide-react';

type AuthUser = {
    name: string;
    role: 'admin' | 'user';
};

type PageProps = {
    auth: {
        user: AuthUser | null;
    };
};

export default function Dashboard() {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user;
    const isAdmin = user?.role === 'admin';

    const menus = [
        {
            title: 'Data Buku',
            description: 'Lihat dan kelola koleksi buku perpustakaan.',
            href: '/buku',
            icon: BookOpen,
        },
        {
            title: 'Peminjaman',
            description: 'Kelola transaksi peminjaman buku.',
            href: '/peminjaman',
            icon: ClipboardList,
        },
        {
            title: 'Pendaftaran',
            description: 'Kelola data pendaftaran melalui AJAX.',
            href: '/pendaftaran',
            icon: UserRoundPlus,
        },
        ...(isAdmin
            ? [{
                title: 'Manajemen User',
                description: 'Kelola akun dan hak akses pengguna.',
                href: '/users',
                icon: Users,
            }]
            : []),
    ];

    return (
        <>
            <Head title="Dashboard SiPustaka" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="rounded-xl border bg-card p-6">
                    <div className="flex items-center gap-3">
                        <LayoutDashboard className="h-8 w-8 text-primary" />
                        <div>
                            <h1 className="text-2xl font-bold">
                                Dashboard SiPustaka
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Sistem Informasi Perpustakaan
                            </p>
                        </div>
                    </div>

                    <div className="mt-6">
                        <h2 className="text-xl font-semibold">
                            Selamat datang, {user?.name ?? 'Pengguna'}!
                        </h2>
                        <p className="mt-2 text-muted-foreground">
                            Anda masuk sebagai{' '}
                            <span className="font-semibold capitalize">
                                {user?.role ?? 'user'}
                            </span>.
                            Silakan pilih menu untuk mengelola data.
                        </p>
                    </div>
                </div>

                <div>
                    <h2 className="mb-4 text-lg font-semibold">
                        Menu Utama
                    </h2>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {menus.map((menu) => {
                            const Icon = menu.icon;

                            return (
                                <Link
                                    key={menu.href}
                                    href={menu.href}
                                    className="group rounded-xl border bg-card p-5 transition hover:border-primary hover:shadow-md"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="rounded-lg bg-primary/10 p-3">
                                            <Icon className="h-6 w-6 text-primary" />
                                        </div>
                                        <ArrowRight className="h-5 w-5 text-muted-foreground transition group-hover:translate-x-1" />
                                    </div>

                                    <h3 className="mt-4 text-lg font-semibold">
                                        {menu.title}
                                    </h3>

                                    <p className="mt-2 text-sm text-muted-foreground">
                                        {menu.description}
                                    </p>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                <div className="rounded-xl border bg-card p-5">
                    <h2 className="text-lg font-semibold">
                        Informasi Sistem
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        SiPustaka menggunakan Laravel, React,
                        Inertia.js, dan arsitektur HMVC.
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Modul Pendaftaran menggunakan CRUD AJAX,
                        sedangkan UserManagement menggunakan
                        CRUD Inertia dengan hak akses admin.
                    </p>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
    ],
};
