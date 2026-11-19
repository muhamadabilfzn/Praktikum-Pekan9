import AppLayout from '@/layouts/app-layout';
import ConfirmDelete from '@/components/sipustaka/confirm-delete';
import FieldError from '@/components/sipustaka/field-error';
import {
    selectClass,
    tableWrapClass,
    tdClass,
    thClass,
} from '@/components/sipustaka/styles';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head } from '@inertiajs/react';
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';
import { apiFetch } from '../lib/http';

type Status = 'Dipinjam' | 'Dikembalikan';

type Peminjaman = {
    id: number;
    nama_peminjam: string;
    judul_buku: string;
    tanggal_pinjam: string;
    tanggal_kembali: string;
    status: Status;
    berkas: string | null;
    nama_berkas: string | null;
    berkas_url: string | null;
};

type FormValues = {
    nama_peminjam: string;
    judul_buku: string;
    tanggal_pinjam: string;
    tanggal_kembali: string;
    status: Status;
};

type Notice = { type: 'success' | 'error'; text: string };

const emptyValues: FormValues = {
    nama_peminjam: '',
    judul_buku: '',
    tanggal_pinjam: '',
    tanggal_kembali: '',
    status: 'Dipinjam',
};

const formatDate = (value: string) => {
    const [year, month, day] = value.split('-');

    return year && month && day ? `${day}/${month}/${year}` : value;
};

export default function PeminjamanIndex({
    judulBuku,
}: {
    judulBuku: string[];
}) {
    const [items, setItems] = useState<Peminjaman[]>([]);
    const [loading, setLoading] = useState(true);
    const [notice, setNotice] = useState<Notice | null>(null);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [values, setValues] = useState<FormValues>(emptyValues);
    const [file, setFile] = useState<File | null>(null);
    const [currentFile, setCurrentFile] = useState<{
        name: string | null;
        url: string | null;
    } | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);

    const [toDelete, setToDelete] = useState<Peminjaman | null>(null);
    const [deleting, setDeleting] = useState(false);

    const fileInput = useRef<HTMLInputElement>(null);

    // READ (AJAX): ambil seluruh data tanpa berpindah halaman
    const loadData = useCallback(async () => {
        const result = await apiFetch<Peminjaman[]>('/peminjaman/data');

        if (result.ok && result.data) {
            setItems(result.data);
        } else {
            setNotice({
                type: 'error',
                text: result.message ?? 'Gagal memuat data.',
            });
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const resetForm = () => {
        setValues(emptyValues);
        setFile(null);
        setCurrentFile(null);
        setErrors({});
        setEditingId(null);
        if (fileInput.current) fileInput.current.value = '';
    };

    const openCreate = () => {
        resetForm();
        setModalOpen(true);
    };

    // READ satu data (AJAX) untuk mengisi form ubah
    const openEdit = async (id: number) => {
        resetForm();
        const result = await apiFetch<Peminjaman>(`/peminjaman/${id}/edit`);

        if (!result.ok || !result.data) {
            setNotice({
                type: 'error',
                text: result.message ?? 'Gagal memuat data.',
            });
            return;
        }

        const row = result.data;
        setEditingId(row.id);
        setValues({
            nama_peminjam: row.nama_peminjam,
            judul_buku: row.judul_buku,
            tanggal_pinjam: row.tanggal_pinjam,
            tanggal_kembali: row.tanggal_kembali,
            status: row.status,
        });
        setCurrentFile({ name: row.nama_berkas, url: row.berkas_url });
        setModalOpen(true);
    };

    const setValue = <K extends keyof FormValues>(
        key: K,
        value: FormValues[K],
    ) => {
        setValues((previous) => ({ ...previous, [key]: value }));
    };

    // CREATE / UPDATE (AJAX, multipart/form-data karena ada upload berkas)
    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});

        const body = new FormData();
        Object.entries(values).forEach(([key, value]) =>
            body.append(key, value),
        );
        if (file) body.append('berkas', file);

        let url = '/peminjaman';
        if (editingId !== null) {
            url = `/peminjaman/${editingId}`;
            body.append('_method', 'PUT'); // PHP tidak membaca multipart pada method PUT, jadi di-spoof lewat POST
        }

        const result = await apiFetch(url, { method: 'POST', body });
        setSaving(false);

        if (result.status === 422) {
            setErrors(result.errors); // tampil di bawah masing-masing input
            return;
        }

        if (!result.ok) {
            setNotice({
                type: 'error',
                text: result.message ?? 'Gagal menyimpan data.',
            });
            setModalOpen(false);
            return;
        }

        setModalOpen(false);
        setNotice({
            type: 'success',
            text: result.message ?? 'Data berhasil disimpan.',
        });
        loadData();
    };

    // DELETE (AJAX): data dan berkasnya ikut terhapus di server
    const confirmDelete = async () => {
        if (!toDelete) return;

        setDeleting(true);
        const result = await apiFetch(`/peminjaman/${toDelete.id}`, {
            method: 'DELETE',
        });
        setDeleting(false);
        setToDelete(null);

        setNotice({
            type: result.ok ? 'success' : 'error',
            text: result.message ?? 'Selesai.',
        });
        if (result.ok) loadData();
    };

    return (
        <>
            <Head title="Peminjaman" />

            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-xl font-semibold">Data Peminjaman</h1>
                    <Button onClick={openCreate}>Tambah Peminjaman</Button>
                </div>

                {notice && (
                    <div
                        role="status"
                        className={
                            'flex items-start justify-between gap-4 rounded-lg border px-4 py-3 text-sm ' +
                            (notice.type === 'success'
                                ? 'border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200'
                                : 'border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200')
                        }
                    >
                        <span>{notice.text}</span>
                        <button
                            type="button"
                            aria-label="Tutup"
                            className="font-semibold"
                            onClick={() => setNotice(null)}
                        >
                            ×
                        </button>
                    </div>
                )}

                <div className={tableWrapClass}>
                    <table className="w-full min-w-[820px]">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className={thClass}>No</th>
                                <th className={thClass}>Peminjam</th>
                                <th className={thClass}>Judul buku</th>
                                <th className={thClass}>Tgl pinjam</th>
                                <th className={thClass}>Tgl kembali</th>
                                <th className={thClass}>Status</th>
                                <th className={thClass}>Bukti</th>
                                <th className={thClass}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {loading && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className={
                                            tdClass +
                                            ' text-center text-muted-foreground'
                                        }
                                    >
                                        Memuat data…
                                    </td>
                                </tr>
                            )}
                            {!loading && items.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className={
                                            tdClass +
                                            ' text-center text-muted-foreground'
                                        }
                                    >
                                        Belum ada data peminjaman.
                                    </td>
                                </tr>
                            )}
                            {items.map((row, index) => (
                                <tr key={row.id}>
                                    <td className={tdClass}>{index + 1}</td>
                                    <td className={tdClass + ' font-medium'}>
                                        {row.nama_peminjam}
                                    </td>
                                    <td className={tdClass}>
                                        {row.judul_buku}
                                    </td>
                                    <td className={tdClass}>
                                        {formatDate(row.tanggal_pinjam)}
                                    </td>
                                    <td className={tdClass}>
                                        {formatDate(row.tanggal_kembali)}
                                    </td>
                                    <td className={tdClass}>
                                        <span
                                            className={
                                                'rounded-full px-2.5 py-0.5 text-xs font-medium ' +
                                                (row.status === 'Dikembalikan'
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200')
                                            }
                                        >
                                            {row.status}
                                        </span>
                                    </td>
                                    <td className={tdClass}>
                                        {row.berkas_url ? (
                                            <a
                                                href={row.berkas_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-600 underline dark:text-blue-400"
                                            >
                                                {row.nama_berkas ??
                                                    'Lihat berkas'}
                                            </a>
                                        ) : (
                                            <span className="text-muted-foreground">
                                                —
                                            </span>
                                        )}
                                    </td>
                                    <td className={tdClass}>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => openEdit(row.id)}
                                            >
                                                Ubah
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                onClick={() => setToDelete(row)}
                                            >
                                                Hapus
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog
                open={modalOpen}
                onOpenChange={(open) => !saving && setModalOpen(open)}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingId === null
                                ? 'Tambah Peminjaman'
                                : 'Ubah Peminjaman'}
                        </DialogTitle>
                        <DialogDescription>
                            Data disimpan lewat AJAX tanpa memuat ulang halaman.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} noValidate className="space-y-4">
                        <div>
                            <Label htmlFor="nama_peminjam">Nama peminjam</Label>
                            <Input
                                id="nama_peminjam"
                                value={values.nama_peminjam}
                                onChange={(e) =>
                                    setValue('nama_peminjam', e.target.value)
                                }
                                aria-invalid={!!errors.nama_peminjam}
                            />
                            <FieldError message={errors.nama_peminjam} />
                        </div>

                        <div>
                            <Label htmlFor="judul_buku">Judul buku</Label>
                            <Input
                                id="judul_buku"
                                list="daftar-judul-buku"
                                value={values.judul_buku}
                                onChange={(e) =>
                                    setValue('judul_buku', e.target.value)
                                }
                                aria-invalid={!!errors.judul_buku}
                            />
                            <datalist id="daftar-judul-buku">
                                {judulBuku.map((judul) => (
                                    <option key={judul} value={judul} />
                                ))}
                            </datalist>
                            <FieldError message={errors.judul_buku} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="tanggal_pinjam">
                                    Tanggal pinjam
                                </Label>
                                <Input
                                    id="tanggal_pinjam"
                                    type="date"
                                    value={values.tanggal_pinjam}
                                    onChange={(e) =>
                                        setValue(
                                            'tanggal_pinjam',
                                            e.target.value,
                                        )
                                    }
                                    aria-invalid={!!errors.tanggal_pinjam}
                                />
                                <FieldError message={errors.tanggal_pinjam} />
                            </div>
                            <div>
                                <Label htmlFor="tanggal_kembali">
                                    Tanggal kembali
                                </Label>
                                <Input
                                    id="tanggal_kembali"
                                    type="date"
                                    value={values.tanggal_kembali}
                                    onChange={(e) =>
                                        setValue(
                                            'tanggal_kembali',
                                            e.target.value,
                                        )
                                    }
                                    aria-invalid={!!errors.tanggal_kembali}
                                />
                                <FieldError message={errors.tanggal_kembali} />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="status">Status</Label>
                            <select
                                id="status"
                                className={selectClass}
                                value={values.status}
                                onChange={(e) =>
                                    setValue('status', e.target.value as Status)
                                }
                            >
                                <option value="Dipinjam">Dipinjam</option>
                                <option value="Dikembalikan">
                                    Dikembalikan
                                </option>
                            </select>
                            <FieldError message={errors.status} />
                        </div>

                        <div>
                            <Label htmlFor="berkas">
                                Bukti peminjaman (jpg, png, atau pdf — maks. 2
                                MB)
                            </Label>
                            {currentFile?.url && (
                                <p className="mb-1 text-sm">
                                    Berkas saat ini:{' '}
                                    <a
                                        href={currentFile.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 underline dark:text-blue-400"
                                    >
                                        {currentFile.name ?? 'Lihat berkas'}
                                    </a>{' '}
                                    <span className="text-muted-foreground">
                                        (pilih berkas baru untuk menggantinya)
                                    </span>
                                </p>
                            )}
                            <Input
                                id="berkas"
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                ref={fileInput}
                                onChange={(e) =>
                                    setFile(e.target.files?.[0] ?? null)
                                }
                                aria-invalid={!!errors.berkas}
                            />
                            <FieldError message={errors.berkas} />
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setModalOpen(false)}
                                disabled={saving}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {saving ? 'Menyimpan…' : 'Simpan'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDelete
                open={toDelete !== null}
                title="Hapus peminjaman?"
                description={`Data peminjaman "${toDelete?.judul_buku ?? ''}" beserta berkas buktinya akan dihapus permanen.`}
                processing={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            />
        </>
    );
}

PeminjamanIndex.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Peminjaman', href: '/peminjaman' }]}>
        {page}
    </AppLayout>
);
