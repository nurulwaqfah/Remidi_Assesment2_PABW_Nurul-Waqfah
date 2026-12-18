
import { Head, router } from '@inertiajs/react';

export default function PelamarDashboard() {
    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <>
            <Head title="Dashboard Pelamar" />

            <div className="min-h-screen bg-gray-100 p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Dashboard Pelamar
                        </h1>
                        <p className="mt-2 text-gray-600">
                            Selamat datang di JobFinder. Temukan pekerjaan
                            yang sesuai dengan minat dan kemampuanmu.
                        </p>
                    </div>

                    <button
    onClick={() => router.visit('/daftar-lowongan')}
    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
>
    Lihat Lowongan
</button>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
                    >
                        Logout
                    </button>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-2">
                    <div className="rounded-xl bg-white p-6 shadow">
                        <h2 className="font-semibold">Cari Lowongan</h2>
                        <p className="mt-2 text-gray-500">
                            Temukan berbagai lowongan pekerjaan.
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-6 shadow">
                        <h2 className="font-semibold">Lamaran Saya</h2>
                        <p className="mt-2 text-gray-500">
                            Pantau status lamaran pekerjaanmu.
                        </p>
                    </div>
                    <button
    onClick={() => router.visit('/lamaran-saya')}
    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
>
    Lihat Lamaran Saya
</button>
                </div>
            </div>
        </>
    );
}
