import { usePage } from '@inertiajs/react';
import { useState } from 'react';

type Flash = { success?: string | null; error?: string | null };

/** Pesan berhasil/gagal dari session flash (dibagikan lewat shared props "flash"). */
export default function FlashMessage() {
    const { flash } = usePage<{ flash?: Flash }>().props;
    const [dismissed, setDismissed] = useState<string | null>(null);

    const items = [
        { type: 'success', text: flash?.success },
        { type: 'error', text: flash?.error },
    ].filter((item) => item.text && item.text !== dismissed);

    if (items.length === 0) {
        return null;
    }

    return (
        <div className="space-y-2">
            {items.map((item) => (
                <div
                    key={item.type}
                    role="status"
                    className={
                        item.type === 'success'
                            ? 'flex items-start justify-between gap-4 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200'
                            : 'flex items-start justify-between gap-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200'
                    }
                >
                    <span>{item.text}</span>
                    <button
                        type="button"
                        aria-label="Tutup"
                        className="font-semibold"
                        onClick={() => setDismissed(item.text ?? null)}
                    >
                        ×
                    </button>
                </div>
            ))}
        </div>
    );
}
