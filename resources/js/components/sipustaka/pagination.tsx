import { Link } from '@inertiajs/react';
import type { Paginated } from './types';

function labelOf(raw: string): string {
    if (raw.includes('Previous')) return '‹ Sebelumnya';
    if (raw.includes('Next')) return 'Berikutnya ›';
    return raw;
}

/** Tautan pagination dari paginator Laravel (menjaga query pencarian lewat withQueryString()). */
export default function Pagination({
    page,
}: {
    page: Pick<Paginated<unknown>, 'links' | 'from' | 'to' | 'total'>;
}) {
    return (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
                {page.total > 0
                    ? `Menampilkan ${page.from}–${page.to} dari ${page.total} data`
                    : 'Tidak ada data'}
            </p>

            {page.links.length > 3 && (
                <nav aria-label="Pagination" className="flex flex-wrap gap-1">
                    {page.links.map((link, index) =>
                        link.url === null ? (
                            <span
                                key={index}
                                className="rounded-md border px-3 py-1.5 text-sm text-muted-foreground opacity-50"
                            >
                                {labelOf(link.label)}
                            </span>
                        ) : (
                            <Link
                                key={index}
                                href={link.url}
                                preserveScroll
                                preserveState
                                className={
                                    'rounded-md border px-3 py-1.5 text-sm ' +
                                    (link.active
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'hover:bg-accent')
                                }
                            >
                                {labelOf(link.label)}
                            </Link>
                        ),
                    )}
                </nav>
            )}
        </div>
    );
}
