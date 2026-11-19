import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import UserForm, { type RoleOption } from '../components/user-form';

export default function UserCreate({ roles }: { roles: RoleOption[] }) {
    return (
        <>
            <Head title="Tambah User" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="text-xl font-semibold">Tambah User</h1>
                <UserForm roles={roles} />
            </div>
        </>
    );
}

UserCreate.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Kelola User', href: '/admin/users' },
            { title: 'Tambah', href: '/admin/users/create' },
        ]}
    >
        {page}
    </AppLayout>
);
