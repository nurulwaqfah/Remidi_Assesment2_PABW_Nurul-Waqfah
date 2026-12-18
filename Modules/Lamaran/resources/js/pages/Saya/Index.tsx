
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface Lowongan {
    id: number;
    posisi: string;
    perusahaan: string;
    lokasi_kerja: string;
}

interface Lamaran {
    id: number;
    user_id: number;
    lowongan_id: number;
    deskripsi_lamaran: string;
    cv_file: string | null;
    nama_cv: string | null;
    status: string;
    created_at: string;
    lowongan: Lowongan;
}

interface Props {
    lamarans: {
        data: Lamaran[];
        links: {
            url: string | null;
            label: string;
            active: boolean;
        }[];
    };
}

function csrfToken() {
    return document.querySelector<HTMLMetaElement>(
        'meta[name="csrf-token"]'
    )?.content ?? '';
}

export default function Index({ lamarans }: Props) {
    const [items, setItems] = useState(lamarans.data);
    const [editId, setEditId] = useState<number | null>(null);
    const [deskripsi, setDeskripsi] = useState('');
    const [cv, setCv] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [pesan, setPesan] = useState('');
    const [error, setError] = useState('');

    const mulaiEdit = (lamaran: Lamaran) => {
        setEditId(lamaran.id);
        setDeskripsi(lamaran.deskripsi_lamaran);
        setCv(null);
        setError('');
        setPesan('');
    };

    const batalEdit = () => {
        setEditId(null);
        setDeskripsi('');
        setCv(null);
        setError('');
    };

    const simpanPerubahan = async (id: number) => {
        if (!deskripsi.trim()) {
            setError('Deskripsi lamaran wajib diisi.');
            return;
        }

        if (cv && cv.size > 2 * 1024 * 1024) {
            setError('Ukuran CV maksimal 2 MB.');
            return;
        }

        setLoading(true);
        setError('');
        setPesan('');

        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('deskripsi_lamaran', deskripsi);

        if (cv) {
            formData.append('cv', cv);
        }

        try {
            const response = await fetch(`/lamaran/${id}`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken(),
                },
                credentials: 'same-origin',
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                const errors = result.errors
                    ? Object.values(result.errors).flat().join(' ')
                    : result.message;

                throw new Error(errors || 'Gagal memperbarui lamaran.');
            }

            setItems((previous) =>
                previous.map((item) =>
                    item.id === id ? result.data : item
                )
            );

            setPesan(result.message);
            setEditId(null);
            setDeskripsi('');
            setCv(null);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Terjadi kesalahan.'
            );
        } finally {
            setLoading(false);
        }
    };

    const hapusLamaran = async (id: number) => {
        const yakin = window.confirm(
            'Apakah kamu yakin ingin menghapus lamaran ini?'
        );

        if (!yakin) return;

        setLoading(true);
        setError('');
        setPesan('');

        try {
            const response = await fetch(`/lamaran/${id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken(),
                },
                credentials: 'same-origin',
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal menghapus lamaran.');
            }

            setItems((previous) =>
                previous.filter((item) => item.id !== id)
            );

            setPesan(result.message);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Terjadi kesalahan.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Head title="Lamaran Saya" />

            <div className="min-h-screen bg-gray-100 p-6 md:p-8">
                <div className="mx-auto max-w-6xl">
                    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">
                                Lamaran Saya
                            </h1>
                            <p className="mt-2 text-gray-600">
                                Kelola dan pantau lamaran pekerjaanmu.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => router.visit('/daftar-lowongan')}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                            >
                                Cari Lowongan
                            </button>

                            <button
                                onClick={() => router.post('/logout')}
                                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                            >
                                Logout
                            </button>
                        </div>
                    </div>

                    {pesan && (
                        <div className="mb-4 rounded-lg bg-green-50 p-4 text-green-700">
                            {pesan}
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-700">
                            {error}
                        </div>
                    )}

                    {items.length === 0 ? (
                        <div className="rounded-xl bg-white p-10 text-center shadow">
                            <p className="text-gray-600">
                                Kamu belum mengirim lamaran pekerjaan.
                            </p>
                            <button
                                onClick={() => router.visit('/daftar-lowongan')}
                                className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white"
                            >
                                Lihat Lowongan
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {items.map((lamaran) => (
                                <div
                                    key={lamaran.id}
                                    className="rounded-xl bg-white p-6 shadow"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h2 className="text-xl font-bold text-gray-800">
                                                {lamaran.lowongan?.posisi}
                                            </h2>
                                            <p className="mt-1 font-medium text-blue-600">
                                                {lamaran.lowongan?.perusahaan}
                                            </p>
                                            <p className="mt-1 text-sm text-gray-500">
                                                {lamaran.lowongan?.lokasi_kerja}
                                            </p>
                                        </div>

                                        <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                                            {lamaran.status}
                                        </span>
                                    </div>

                                    {editId === lamaran.id ? (
                                        <div className="mt-5">
                                            <label className="mb-2 block font-medium">
                                                Deskripsi Lamaran
                                            </label>

                                            <textarea
                                                value={deskripsi}
                                                onChange={(e) =>
                                                    setDeskripsi(e.target.value)
                                                }
                                                rows={4}
                                                className="w-full rounded-lg border p-3"
                                            />

                                            <label className="mb-2 mt-4 block font-medium">
                                                Ganti CV (opsional)
                                            </label>

                                            <input
                                                type="file"
                                                accept=".pdf,.doc,.docx"
                                                onChange={(e) =>
                                                    setCv(
                                                        e.target.files?.[0] ?? null
                                                    )
                                                }
                                                className="w-full rounded-lg border p-2"
                                            />

                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <button
                                                    onClick={() =>
                                                        simpanPerubahan(lamaran.id)
                                                    }
                                                    disabled={loading}
                                                    className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                                                >
                                                    {loading
                                                        ? 'Menyimpan...'
                                                        : 'Simpan Perubahan'}
                                                </button>

                                                <button
                                                    onClick={batalEdit}
                                                    disabled={loading}
                                                    className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700"
                                                >
                                                    Batal
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="mt-5">
                                                <p className="text-sm font-semibold text-gray-700">
                                                    Deskripsi Lamaran
                                                </p>
                                                <p className="mt-1 whitespace-pre-line text-gray-600">
                                                    {lamaran.deskripsi_lamaran}
                                                </p>
                                            </div>

                                            <div className="mt-4">
                                                <p className="text-sm font-semibold text-gray-700">
                                                    Dokumen CV
                                                </p>

                                                {lamaran.cv_file && (
                                                    <a
                                                        href={`/lamaran/${lamaran.id}/cv`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="mt-1 inline-block text-blue-600 underline"
                                                    >
                                                        Lihat CV: {lamaran.nama_cv}
                                                    </a>
                                                )}
                                            </div>

                                            <div className="mt-5 flex flex-wrap gap-2">
                                                <button
                                                    onClick={() => mulaiEdit(lamaran)}
                                                    className="rounded-lg bg-yellow-500 px-4 py-2 text-white hover:bg-yellow-600"
                                                >
                                                    Ubah Lamaran
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        hapusLamaran(lamaran.id)
                                                    }
                                                    disabled={loading}
                                                    className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                                                >
                                                    Hapus Lamaran
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="mt-6 flex flex-wrap gap-2">
                        {lamarans.links.map((link, index) => (
                            <button
                                key={index}
                                disabled={!link.url}
                                onClick={() => link.url && router.visit(link.url)}
                                className={`rounded px-3 py-2 text-sm ${
                                    link.active
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-white text-gray-700'
                                } disabled:opacity-50`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
