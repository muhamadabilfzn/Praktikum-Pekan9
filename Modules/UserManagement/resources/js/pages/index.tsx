import AppLayout from '@/layouts/app-layout';
import ConfirmDelete from '@/components/sipustaka/confirm-delete';
import FlashMessage from '@/components/sipustaka/flash-message';
import Pagination from '@/components/sipustaka/pagination';
import {
    tableWrapClass,
    tdClass,
    thClass,
} from '@/components/sipustaka/styles';
import type { Paginated } from '@/components/sipustaka/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { ManagedUser } from '../components/user-form';

type Props = {
    users: Paginated<ManagedUser>;
    filters: { search: string };
};

export default function UserIndex({ users, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [toDelete, setToDelete] = useState<ManagedUser | null>(null);
    const [deleting, setDeleting] = useState(false);
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/admin/users',
                { search },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const confirmDelete = () => {
        if (!toDelete) return;

        router.delete(`/admin/users/${toDelete.id}`, {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => {
                setDeleting(false);
                setToDelete(null);
            },
        });
    };

    return (
        <>
            <Head title="Kelola User" />

            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-xl font-semibold">Kelola User</h1>
                    <Button asChild>
                        <Link href="/admin/users/create">Tambah User</Link>
                    </Button>
                </div>

                <FlashMessage />

                <Input
                    type="search"
                    placeholder="Cari nama atau email…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="max-w-md"
                />

                <div className={tableWrapClass}>
                    <table className="w-full min-w-[560px]">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className={thClass}>No</th>
                                <th className={thClass}>Nama</th>
                                <th className={thClass}>Email</th>
                                <th className={thClass}>Role</th>
                                <th className={thClass}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {users.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className={
                                            tdClass +
                                            ' text-center text-muted-foreground'
                                        }
                                    >
                                        User tidak ditemukan.
                                    </td>
                                </tr>
                            )}
                            {users.data.map((user, index) => (
                                <tr key={user.id}>
                                    <td className={tdClass}>
                                        {(users.from ?? 1) + index}
                                    </td>
                                    <td className={tdClass + ' font-medium'}>
                                        {user.name}
                                        {user.is_self && (
                                            <span className="ml-2 text-xs text-muted-foreground">
                                                (Anda)
                                            </span>
                                        )}
                                    </td>
                                    <td className={tdClass}>{user.email}</td>
                                    <td className={tdClass}>
                                        <span
                                            className={
                                                'rounded-full px-2.5 py-0.5 text-xs font-medium ' +
                                                (user.role === 'admin'
                                                    ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                                                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200')
                                            }
                                        >
                                            {user.role === 'admin'
                                                ? 'Admin'
                                                : 'User'}
                                        </span>
                                    </td>
                                    <td className={tdClass}>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                            >
                                                <Link
                                                    href={`/admin/users/${user.id}/edit`}
                                                >
                                                    Ubah
                                                </Link>
                                            </Button>
                                            {/* Akun sendiri tidak boleh dihapus: tombol disembunyikan di UI, dan ditolak juga di server */}
                                            {!user.is_self && (
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() =>
                                                        setToDelete(user)
                                                    }
                                                >
                                                    Hapus
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination page={users} />
            </div>

            <ConfirmDelete
                open={toDelete !== null}
                title="Hapus user?"
                description={`Akun "${toDelete?.name ?? ''}" akan dihapus secara permanen.`}
                processing={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            />
        </>
    );
}

UserIndex.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Kelola User', href: '/admin/users' }]}>
        {page}
    </AppLayout>
);
