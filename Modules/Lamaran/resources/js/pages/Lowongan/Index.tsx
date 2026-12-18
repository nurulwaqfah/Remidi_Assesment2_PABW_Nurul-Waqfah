
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface Lowongan {
    id: number;
    posisi: string;
    perusahaan: string;
    lokasi_kerja: string;
    deskripsi: string;
    gaji: number | null;
}

interface Props {
    lowongans: {
        data: Lowongan[];
        links: {
            url: string | null;
            label: string;
            active: boolean;
        }[];
    };
    lowonganIds: number[];
}

export default function Index({ lowongans, lowonganIds }: Props) {
    const [appliedIds, setAppliedIds] = useState<number[]>(lowonganIds);

    const handleLogout = () => {
        router.post('/logout');
    };

    const handleSuccess = (id: number) => {
        setAppliedIds((prev) =>
            prev.includes(id) ? prev : [...prev, id]
        );
    };

    return (
        <>
            <Head title="Daftar Lowongan" />

            <div className="min-h-screen bg-gray-100 p-8">
                <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Daftar Lowongan
                        </h1>

                        <p className="mt-2 text-gray-600">
                            Temukan pekerjaan yang sesuai dengan kemampuanmu.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => router.visit('/lamaran-saya')}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                        >
                            Lamaran Saya
                        </button>

                        <button
                            onClick={handleLogout}
                            className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    {lowongans.data.map((lowongan) => (
                        <LowonganCard
                            key={lowongan.id}
                            lowongan={lowongan}
                            sudahMelamar={appliedIds.includes(lowongan.id)}
                            onSuccess={() => handleSuccess(lowongan.id)}
                        />
                    ))}
                </div>

                {lowongans.data.length === 0 && (
                    <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow">
                        Belum ada lowongan pekerjaan.
                    </div>
                )}

                <div className="mt-8 flex flex-wrap gap-2">
                    {lowongans.links.map((link, index) => (
                        <button
                            key={index}
                            disabled={!link.url}
                            onClick={() => link.url && router.visit(link.url)}
                            className={`rounded px-3 py-2 text-sm ${
                                link.active
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-gray-700'
                            } disabled:opacity-50`}
                            dangerouslySetInnerHTML={{
                                __html: link.label,
                            }}
                        />
                    ))}
                </div>
            </div>
        </>
    );
}

function LowonganCard({
    lowongan,
    sudahMelamar,
    onSuccess,
}: {
    lowongan: Lowongan;
    sudahMelamar: boolean;
    onSuccess: () => void;
}) {
    const [deskripsi, setDeskripsi] = useState('');
    const [cv, setCv] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [pesan, setPesan] = useState('');
    const [error, setError] = useState('');

    const submit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError('');
        setPesan('');

        if (!deskripsi.trim()) {
            setError('Deskripsi lamaran wajib diisi.');
            return;
        }

        if (!cv) {
            setError('Silakan unggah CV terlebih dahulu.');
            return;
        }

        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];

        if (!allowedTypes.includes(cv.type)) {
            setError('CV harus berformat PDF, DOC, atau DOCX.');
            return;
        }

        if (cv.size > 2 * 1024 * 1024) {
            setError('Ukuran CV maksimal 2 MB.');
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append('lowongan_id', String(lowongan.id));
        formData.append('deskripsi_lamaran', deskripsi);
        formData.append('cv', cv);

        try {
            const csrfToken = document
                .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                ?.content;

            const response = await fetch(
                `/daftar-lowongan/${lowongan.id}/lamar`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        ...(csrfToken
                            ? { 'X-CSRF-TOKEN': csrfToken }
                            : {}),
                    },
                    credentials: 'same-origin',
                    body: formData,
                }
            );

            const result = await response.json();

            if (!response.ok) {
                const validationErrors = result.errors
                    ? Object.values(result.errors)
                          .flat()
                          .join(' ')
                    : result.message;

                throw new Error(
                    validationErrors || 'Lamaran gagal dikirim.'
                );
            }

            setPesan(result.message || 'Lamaran berhasil dikirim.');
            setDeskripsi('');
            setCv(null);

            const fileInput = document.getElementById(
                `cv-${lowongan.id}`
            ) as HTMLInputElement | null;

            if (fileInput) {
                fileInput.value = '';
            }

            onSuccess();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Terjadi kesalahan saat mengirim lamaran.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="rounded-xl bg-white p-6 shadow">
            <h2 className="text-xl font-bold text-gray-800">
                {lowongan.posisi}
            </h2>

            <p className="mt-1 font-medium text-blue-600">
                {lowongan.perusahaan}
            </p>

            <p className="mt-2 text-sm text-gray-500">
                Lokasi: {lowongan.lokasi_kerja}
            </p>

            <p className="mt-2 text-sm text-gray-500">
                Gaji:{' '}
                {lowongan.gaji
                    ? `Rp ${Number(lowongan.gaji).toLocaleString('id-ID')}`
                    : 'Tidak dicantumkan'}
            </p>

            <p className="mt-4 whitespace-pre-line text-gray-700">
                {lowongan.deskripsi}
            </p>

            <div className="mt-5 border-t pt-4">
                {sudahMelamar ? (
                    <div className="rounded-lg bg-green-50 p-4">
                        <p className="font-medium text-green-700">
                            Kamu sudah melamar pekerjaan ini.
                        </p>

                        {pesan && (
                            <p className="mt-1 text-sm text-green-700">
                                {pesan}
                            </p>
                        )}
                    </div>
                ) : (
                    <form onSubmit={submit}>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Deskripsi Lamaran
                        </label>

                        <textarea
                            value={deskripsi}
                            onChange={(e) => setDeskripsi(e.target.value)}
                            rows={4}
                            placeholder="Tuliskan alasan kamu melamar pekerjaan ini..."
                            className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none"
                        />

                        <label className="mb-2 mt-4 block text-sm font-medium text-gray-700">
                            Unggah CV (PDF, DOC, DOCX, maksimal 2 MB)
                        </label>

                        <input
                            id={`cv-${lowongan.id}`}
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) =>
                                setCv(e.target.files?.[0] ?? null)
                            }
                            className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                        />

                        {error && (
                            <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        {pesan && (
                            <p className="mt-2 text-sm text-green-600">
                                {pesan}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={
                                loading ||
                                !cv ||
                                !deskripsi.trim()
                            }
                            className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? 'Mengirim...' : 'Lamar Sekarang'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
