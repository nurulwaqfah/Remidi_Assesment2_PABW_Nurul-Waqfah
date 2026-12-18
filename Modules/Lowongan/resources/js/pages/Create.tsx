
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        posisi: '',
        perusahaan: '',
        lokasi_kerja: '',
        deskripsi: '',
        gaji: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/lowongan');
    };

    return (
        <>
            <Head title="Tambah Lowongan" />

            <div className="min-h-screen bg-gray-100 p-6 md:p-8">
                <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow">
                    <h1 className="text-2xl font-bold text-gray-800">
                        Tambah Lowongan
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Masukkan informasi lowongan pekerjaan baru.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                        <div>
                            <label className="mb-2 block font-medium">
                                Posisi Pekerjaan
                            </label>
                            <input
                                type="text"
                                value={data.posisi}
                                onChange={(e) => setData('posisi', e.target.value)}
                                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                                placeholder="Contoh: Web Developer"
                            />
                            {errors.posisi && (
                                <p className="mt-1 text-sm text-red-600">{errors.posisi}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block font-medium">
                                Nama Perusahaan
                            </label>
                            <input
                                type="text"
                                value={data.perusahaan}
                                onChange={(e) => setData('perusahaan', e.target.value)}
                                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                                placeholder="Nama perusahaan"
                            />
                            {errors.perusahaan && (
                                <p className="mt-1 text-sm text-red-600">{errors.perusahaan}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block font-medium">
                                Lokasi Kerja
                            </label>
                            <input
                                type="text"
                                value={data.lokasi_kerja}
                                onChange={(e) => setData('lokasi_kerja', e.target.value)}
                                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                                placeholder="Contoh: Bandung"
                            />
                            {errors.lokasi_kerja && (
                                <p className="mt-1 text-sm text-red-600">{errors.lokasi_kerja}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block font-medium">
                                Deskripsi Pekerjaan
                            </label>
                            <textarea
                                value={data.deskripsi}
                                onChange={(e) => setData('deskripsi', e.target.value)}
                                rows={5}
                                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                                placeholder="Jelaskan deskripsi pekerjaan..."
                            />
                            {errors.deskripsi && (
                                <p className="mt-1 text-sm text-red-600">{errors.deskripsi}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block font-medium">
                                Gaji (Rupiah)
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={data.gaji}
                                onChange={(e) => setData('gaji', e.target.value)}
                                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                                placeholder="Contoh: 5000000"
                            />
                            {errors.gaji && (
                                <p className="mt-1 text-sm text-red-600">{errors.gaji}</p>
                            )}
                        </div>

                        <div className="flex gap-3 pt-3">
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Lowongan'}
                            </button>

                            <Link
                                href="/lowongan"
                                className="rounded-lg bg-gray-200 px-6 py-3 text-gray-700 hover:bg-gray-300"
                            >
                                Kembali
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
