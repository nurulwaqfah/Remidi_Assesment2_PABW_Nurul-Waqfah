
import { Head, Link, router } from '@inertiajs/react';
import { useState, FormEvent } from 'react';

interface Lowongan {
    id: number;
    posisi: string;
    perusahaan: string;
    lokasi_kerja: string;
    deskripsi: string | null;
    gaji: number | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    lowongans: {
        data: Lowongan[];
        current_page: number;
        last_page: number;
        links: PaginationLink[];
        total: number;
    };
    filters: {
        search: string | null;
    };
    canManage: boolean;
}

export default function Index({
    lowongans,
    filters,
    canManage,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();

        router.get(
            '/lowongan',
            { search },
            { preserveState: true, replace: true }
        );
    };

    const handleDelete = (id: number) => {
        if (confirm('Apakah kamu yakin ingin menghapus lowongan ini?')) {
            router.delete(`/lowongan/${id}`);
        }
    };

    return (
        <>
            <Head title="Daftar Lowongan" />

            <div className="min-h-screen bg-gray-100 p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Daftar Lowongan Pekerjaan
                        </h1>
                        <p className="mt-2 text-gray-600">
                            Temukan pekerjaan yang sesuai dengan kemampuanmu.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href="/lowongan/create"
                            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                        >
                            + Tambah Lowongan
                        </Link>
                    )}
                </div>

                <form
                    onSubmit={handleSearch}
                    className="mt-8 flex flex-col gap-3 sm:flex-row"
                >
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari posisi, perusahaan, atau lokasi..."
                        className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3"
                    />

                    <button
                        type="submit"
                        className="rounded-lg bg-gray-800 px-6 py-3 text-white hover:bg-gray-700"
                    >
                        Cari
                    </button>

                    <Link
                        href="/lowongan"
                        className="rounded-lg bg-white px-6 py-3 text-center text-gray-700 shadow"
                    >
                        Reset
                    </Link>
                </form>

                <p className="mt-5 text-sm text-gray-600">
                    Total lowongan: {lowongans.total}
                </p>

                <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {lowongans.data.length > 0 ? (
                        lowongans.data.map((lowongan) => (
                            <div
                                key={lowongan.id}
                                className="rounded-xl bg-white p-6 shadow"
                            >
                                <h2 className="text-xl font-bold text-gray-800">
                                    {lowongan.posisi}
                                </h2>

                                <p className="mt-2 font-medium text-gray-700">
                                    {lowongan.perusahaan}
                                </p>

                                <p className="mt-1 text-sm text-gray-500">
                                    {lowongan.lokasi_kerja}
                                </p>

                                <p className="mt-4 text-sm text-gray-600">
                                    {lowongan.deskripsi || 'Tidak ada deskripsi.'}
                                </p>

                                <p className="mt-4 font-semibold text-blue-600">
                                    {lowongan.gaji !== null
                                        ? `Rp ${lowongan.gaji.toLocaleString('id-ID')}`
                                        : 'Gaji tidak dicantumkan'}
                                </p>

                                {canManage && (
                                    <div className="mt-5 flex gap-2 border-t pt-4">
                                        <Link
                                            href={`/lowongan/${lowongan.id}/edit`}
                                            className="rounded-lg bg-yellow-500 px-4 py-2 text-sm text-white hover:bg-yellow-600"
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            onClick={() => handleDelete(lowongan.id)}
                                            className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full rounded-xl bg-white p-8 text-center text-gray-500 shadow">
                            Belum ada lowongan pekerjaan.
                        </div>
                    )}
                </div>

                <div className="mt-8 flex flex-wrap gap-2">
                    {lowongans.links.map((link, index) => (
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                className={`rounded-lg px-4 py-2 text-sm ${
                                    link.active
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-white text-gray-700 hover:bg-gray-200'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={index}
                                className="rounded-lg bg-white px-4 py-2 text-sm text-gray-400 opacity-60"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        )
                    ))}
                </div>
            </div>
        </>
    );
}
