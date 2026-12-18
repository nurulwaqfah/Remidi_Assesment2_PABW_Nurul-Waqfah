
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
}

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
    user: User;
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
    const [loadingId, setLoadingId] = useState<number | null>(null);
    const [pesan, setPesan] = useState('');
    const [error, setError] = useState('');

    const ubahStatus = async (id: number, status: string) => {
        setLoadingId(id);
        setPesan('');
        setError('');

        try {
            const response = await fetch(`/lamaran/${id}`, {
                method: 'PUT',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({ status }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal memperbarui status.'
                );
            }

            setItems((previous) =>
                previous.map((item) =>
                    item.id === id ? result.data : item
                )
            );

            setPesan(result.message);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Terjadi kesalahan.'
            );
        } finally {
            setLoadingId(null);
        }
    };

    const hapusLamaran = async (id: number) => {
        const yakin = window.confirm(
            'Apakah kamu yakin ingin menghapus lamaran ini?'
        );

        if (!yakin) return;

        setLoadingId(id);
        setPesan('');
        setError('');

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
            setLoadingId(null);
        }
    };

    return (
        <>
            <Head title="Kelola Lamaran" />

            <div className="min-h-screen bg-gray-100 p-6 md:p-8">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">
                                Kelola Lamaran
                            </h1>
                            <p className="mt-2 text-gray-600">
                                Lihat dan kelola lamaran dari seluruh pelamar.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => router.visit('/dashboard')}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                            >
                                Dashboard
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

                    <div className="overflow-x-auto rounded-xl bg-white shadow">
                        <table className="w-full min-w-[950px] border-collapse text-left">
                            <thead className="bg-gray-200">
                                <tr>
                                    <th className="p-4">No.</th>
                                    <th className="p-4">Pelamar</th>
                                    <th className="p-4">Lowongan</th>
                                    <th className="p-4">Deskripsi</th>
                                    <th className="p-4">CV</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Tanggal</th>
                                    <th className="p-4">Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {items.map((lamaran, index) => (
                                    <tr
                                        key={lamaran.id}
                                        className="border-t align-top"
                                    >
                                        <td className="p-4">
                                            {index + 1}
                                        </td>

                                        <td className="p-4">
                                            <p className="font-semibold text-gray-800">
                                                {lamaran.user?.name}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {lamaran.user?.email}
                                            </p>
                                        </td>

                                        <td className="p-4">
                                            <p className="font-medium">
                                                {lamaran.lowongan?.posisi}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {lamaran.lowongan?.perusahaan}
                                            </p>
                                        </td>

                                        <td className="max-w-xs whitespace-pre-line p-4 text-sm text-gray-600">
                                            {lamaran.deskripsi_lamaran}
                                        </td>

                                        <td className="p-4">
                                            {lamaran.cv_file ? (
                                                <a
                                                    href={`/lamaran/${lamaran.id}/cv`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-blue-600 underline"
                                                >
                                                    Lihat CV
                                                </a>
                                            ) : (
                                                <span className="text-gray-400">
                                                    Tidak ada CV
                                                </span>
                                            )}
                                        </td>

                                        <td className="p-4">
                                            <select
                                                value={lamaran.status}
                                                disabled={loadingId === lamaran.id}
                                                onChange={(e) =>
                                                    ubahStatus(
                                                        lamaran.id,
                                                        e.target.value
                                                    )
                                                }
                                                className="rounded-lg border border-gray-300 p-2 text-sm disabled:opacity-50"
                                            >
                                                <option value="Menunggu">
                                                    Menunggu
                                                </option>
                                                <option value="Diproses">
                                                    Diproses
                                                </option>
                                                <option value="Diterima">
                                                    Diterima
                                                </option>
                                                <option value="Ditolak">
                                                    Ditolak
                                                </option>
                                            </select>

                                            {loadingId === lamaran.id && (
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Memproses...
                                                </p>
                                            )}
                                        </td>

                                        <td className="p-4 text-sm text-gray-600">
                                            {new Date(
                                                lamaran.created_at
                                            ).toLocaleDateString('id-ID')}
                                        </td>

                                        <td className="p-4">
                                            <button
                                                onClick={() =>
                                                    hapusLamaran(lamaran.id)
                                                }
                                                disabled={loadingId === lamaran.id}
                                                className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
                                            >
                                                Hapus
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {items.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="p-8 text-center text-gray-500"
                                        >
                                            Belum ada lamaran yang masuk.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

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
