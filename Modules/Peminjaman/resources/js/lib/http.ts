export type ApiResult<T> = {
    ok: boolean;
    status: number;
    data: T | null;
    /** Error validasi 422 -> { nama_field: 'pesan pertama' } */
    errors: Record<string, string>;
    /** Pesan sukses (JSON "success") atau pesan error umum */
    message: string | null;
};

function getCookie(name: string): string | null {
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`));

    return match
        ? decodeURIComponent(match.split('=').slice(1).join('='))
        : null;
}

const statusMessages: Record<number, string> = {
    403: 'Anda tidak memiliki hak akses untuk aksi ini.',
    404: 'Data tidak ditemukan.',
    419: 'Sesi telah kedaluwarsa. Muat ulang halaman lalu coba lagi.',
    500: 'Terjadi kesalahan pada server.',
};

/**
 * Pembungkus fetch() untuk request AJAX ke Laravel.
 * - Accept: application/json  -> Laravel membalas JSON (termasuk error 422), bukan redirect
 * - X-XSRF-TOKEN dari cookie   -> lolos proteksi CSRF
 * - Content-Type TIDAK diisi manual untuk FormData, agar browser menambahkan boundary multipart.
 */
export async function apiFetch<T = unknown>(
    url: string,
    init: RequestInit = {},
): Promise<ApiResult<T>> {
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    headers.set('X-Requested-With', 'XMLHttpRequest');

    const xsrf = getCookie('XSRF-TOKEN');
    if (xsrf) {
        headers.set('X-XSRF-TOKEN', xsrf);
    }

    try {
        const response = await fetch(url, {
            ...init,
            headers,
            credentials: 'same-origin',
        });

        let body: Record<string, unknown> | null = null;
        try {
            body = await response.json();
        } catch {
            body = null;
        }

        const errors: Record<string, string> = {};
        if (
            response.status === 422 &&
            body &&
            typeof body.errors === 'object' &&
            body.errors !== null
        ) {
            for (const [field, messages] of Object.entries(
                body.errors as Record<string, string[]>,
            )) {
                errors[field] = messages[0];
            }
        }

        const apiMessage =
            typeof body?.success === 'string'
                ? body.success
                : typeof body?.message === 'string'
                  ? body.message
                  : null;

        return {
            ok: response.ok,
            status: response.status,
            data: response.ok ? (body as T) : null,
            errors,
            message: response.ok
                ? apiMessage
                : response.status === 422
                  ? 'Periksa kembali isian formulir.'
                  : (statusMessages[response.status] ??
                    apiMessage ??
                    'Terjadi kesalahan.'),
        };
    } catch {
        return {
            ok: false,
            status: 0,
            data: null,
            errors: {},
            message: 'Tidak dapat terhubung ke server.',
        };
    }
}
