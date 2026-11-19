import FieldError from '@/components/sipustaka/field-error';
import { selectClass } from '@/components/sipustaka/styles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export type ManagedUser = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'user';
    is_self: boolean;
};

export type RoleOption = { value: string; label: string };

/** Form tambah/ubah user. Pada akun sendiri, role dikunci (tidak bisa diturunkan). */
export default function UserForm({
    user,
    roles,
}: {
    user?: ManagedUser;
    roles: RoleOption[];
}) {
    const form = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: user?.role ?? 'user',
        password: '',
        password_confirmation: '',
    });

    const roleLocked = user?.is_self ?? false;

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (user) {
            form.put(`/admin/users/${user.id}`);
        } else {
            form.post('/admin/users');
        }
    };

    return (
        <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
            <div>
                <Label htmlFor="name">Nama</Label>
                <Input
                    id="name"
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    aria-invalid={!!form.errors.name}
                />
                <FieldError message={form.errors.name} />
            </div>

            <div>
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    value={form.data.email}
                    onChange={(e) => form.setData('email', e.target.value)}
                    aria-invalid={!!form.errors.email}
                />
                <FieldError message={form.errors.email} />
            </div>

            <div>
                <Label htmlFor="role">Role</Label>
                <select
                    id="role"
                    className={selectClass}
                    value={form.data.role}
                    disabled={roleLocked}
                    onChange={(e) =>
                        form.setData('role', e.target.value as 'admin' | 'user')
                    }
                >
                    {roles.map((role) => (
                        <option key={role.value} value={role.value}>
                            {role.label}
                        </option>
                    ))}
                </select>
                {roleLocked && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        Anda tidak dapat menurunkan role akun Anda sendiri.
                    </p>
                )}
                <FieldError message={form.errors.role} />
            </div>

            <div>
                <Label htmlFor="password">
                    Password{user ? ' (kosongkan jika tidak diganti)' : ''}
                </Label>
                <Input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    value={form.data.password}
                    onChange={(e) => form.setData('password', e.target.value)}
                    aria-invalid={!!form.errors.password}
                />
                <FieldError message={form.errors.password} />
            </div>

            <div>
                <Label htmlFor="password_confirmation">
                    Konfirmasi password
                </Label>
                <Input
                    id="password_confirmation"
                    type="password"
                    autoComplete="new-password"
                    value={form.data.password_confirmation}
                    onChange={(e) =>
                        form.setData('password_confirmation', e.target.value)
                    }
                />
            </div>

            <div className="flex gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Menyimpan…' : 'Simpan'}
                </Button>
                <Button type="button" variant="outline" asChild>
                    <Link href="/admin/users">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
