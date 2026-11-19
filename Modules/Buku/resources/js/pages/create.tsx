import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import BukuForm from '../components/buku-form';

export default function BukuCreate() {
    return (
        <>
            <Head title="Tambah Buku" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="text-xl font-semibold">Tambah Buku</h1>
                <BukuForm />
            </div>
        </>
    );
}

BukuCreate.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Buku', href: '/buku' },
            { title: 'Tambah', href: '/buku/create' },
        ]}
    >
        {page}
    </AppLayout>
);
