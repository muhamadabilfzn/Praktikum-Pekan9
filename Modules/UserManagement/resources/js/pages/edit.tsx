import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import UserForm, {
    type ManagedUser,
    type RoleOption,
} from '../components/user-form';

export default function UserEdit({
    user,
    roles,
}: {
    user: ManagedUser;
    roles: RoleOption[];
}) {
    return (
        <>
            <Head title="Ubah User" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="text-xl font-semibold">Ubah User</h1>
                <UserForm user={user} roles={roles} />
            </div>
        </>
    );
}

UserEdit.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Kelola User', href: '/admin/users' },
            { title: 'Ubah', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);
