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
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Buku } from '../components/buku-form';

type Props = {
    bukus: Paginated<Buku>;
    filters: { search: string };
};

export default function BukuIndex({ bukus, filters }: Props) {
    const { auth } = usePage<{ auth: { role: 'admin' | 'user' | null } }>()
        .props;
    const isAdmin = auth.role === 'admin';

    const [search, setSearch] = useState(filters.search);
    const [toDelete, setToDelete] = useState<Buku | null>(null);
    const [deleting, setDeleting] = useState(false);
    const firstRender = useRef(true);

    // Pencarian otomatis (debounce 300 ms) lewat query string ?search=
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/buku',
                { search },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const confirmDelete = () => {
        if (!toDelete) return;

        router.delete(`/buku/${toDelete.id}`, {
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
            <Head title="Data Buku" />

            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-xl font-semibold">Data Buku</h1>
                    {isAdmin && (
                        <Button asChild>
                            <Link href="/buku/create">Tambah Buku</Link>
                        </Button>
                    )}
                </div>

                <FlashMessage />

                <Input
                    type="search"
                    placeholder="Cari judul, penulis, atau penerbit…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="max-w-md"
                />

                <div className={tableWrapClass}>
                    <table className="w-full min-w-[640px]">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className={thClass}>No</th>
                                <th className={thClass}>Judul</th>
                                <th className={thClass}>Penulis</th>
                                <th className={thClass}>Penerbit</th>
                                <th className={thClass}>Tahun</th>
                                <th className={thClass}>Stok</th>
                                {isAdmin && <th className={thClass}>Aksi</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {bukus.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={isAdmin ? 7 : 6}
                                        className={
                                            tdClass +
                                            ' text-center text-muted-foreground'
                                        }
                                    >
                                        Buku tidak ditemukan.
                                    </td>
                                </tr>
                            )}
                            {bukus.data.map((buku, index) => (
                                <tr key={buku.id}>
                                    <td className={tdClass}>
                                        {(bukus.from ?? 1) + index}
                                    </td>
                                    <td className={tdClass + ' font-medium'}>
                                        {buku.judul}
                                    </td>
                                    <td className={tdClass}>{buku.penulis}</td>
                                    <td className={tdClass}>{buku.penerbit}</td>
                                    <td className={tdClass}>
                                        {buku.tahun_terbit}
                                    </td>
                                    <td className={tdClass}>{buku.stok}</td>
                                    {isAdmin && (
                                        <td className={tdClass}>
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/buku/${buku.id}/edit`}
                                                    >
                                                        Ubah
                                                    </Link>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() =>
                                                        setToDelete(buku)
                                                    }
                                                >
                                                    Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination page={bukus} />
            </div>

            <ConfirmDelete
                open={toDelete !== null}
                title="Hapus buku?"
                description={`Buku "${toDelete?.judul ?? ''}" akan dihapus secara permanen.`}
                processing={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            />
        </>
    );
}

BukuIndex.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Buku', href: '/buku' }]}>
        {page}
    </AppLayout>
);
