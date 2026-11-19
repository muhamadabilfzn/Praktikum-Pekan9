import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import FieldError from '@/components/sipustaka/field-error';
import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export type Buku = {
    id: number;
    judul: string;
    penulis: string;
    penerbit: string;
    tahun_terbit: number;
    stok: number;
};

/** Form tambah/ubah buku dengan useForm(); error validasi tampil di bawah tiap input. */
export default function BukuForm({ buku }: { buku?: Buku }) {
    const form = useForm({
        judul: buku?.judul ?? '',
        penulis: buku?.penulis ?? '',
        penerbit: buku?.penerbit ?? '',
        tahun_terbit: buku ? String(buku.tahun_terbit) : '',
        stok: buku ? String(buku.stok) : '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (buku) {
            form.put(`/buku/${buku.id}`);
        } else {
            form.post('/buku');
        }
    };

    return (
        <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
            <div>
                <Label htmlFor="judul">Judul</Label>
                <Input
                    id="judul"
                    value={form.data.judul}
                    onChange={(e) => form.setData('judul', e.target.value)}
                    aria-invalid={!!form.errors.judul}
                />
                <FieldError message={form.errors.judul} />
            </div>

            <div>
                <Label htmlFor="penulis">Penulis</Label>
                <Input
                    id="penulis"
                    value={form.data.penulis}
                    onChange={(e) => form.setData('penulis', e.target.value)}
                    aria-invalid={!!form.errors.penulis}
                />
                <FieldError message={form.errors.penulis} />
            </div>

            <div>
                <Label htmlFor="penerbit">Penerbit</Label>
                <Input
                    id="penerbit"
                    value={form.data.penerbit}
                    onChange={(e) => form.setData('penerbit', e.target.value)}
                    aria-invalid={!!form.errors.penerbit}
                />
                <FieldError message={form.errors.penerbit} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <Label htmlFor="tahun_terbit">Tahun terbit</Label>
                    <Input
                        id="tahun_terbit"
                        type="number"
                        value={form.data.tahun_terbit}
                        onChange={(e) =>
                            form.setData('tahun_terbit', e.target.value)
                        }
                        aria-invalid={!!form.errors.tahun_terbit}
                    />
                    <FieldError message={form.errors.tahun_terbit} />
                </div>

                <div>
                    <Label htmlFor="stok">Stok</Label>
                    <Input
                        id="stok"
                        type="number"
                        value={form.data.stok}
                        onChange={(e) => form.setData('stok', e.target.value)}
                        aria-invalid={!!form.errors.stok}
                    />
                    <FieldError message={form.errors.stok} />
                </div>
            </div>

            <div className="flex gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Menyimpan…' : 'Simpan'}
                </Button>
                <Button type="button" variant="outline" asChild>
                    <Link href="/buku">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
