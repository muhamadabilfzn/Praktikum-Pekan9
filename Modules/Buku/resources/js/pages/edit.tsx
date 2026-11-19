import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import BukuForm, { type Buku } from '../components/buku-form';

export default function BukuEdit({ buku }: { buku: Buku }) {
    return (
        <>
            <Head title="Ubah Buku" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="text-xl font-semibold">Ubah Buku</h1>
                <BukuForm buku={buku} />
            </div>
        </>
    );
}

BukuEdit.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Buku', href: '/buku' },
            { title: 'Ubah', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);
