
import { Head, router } from '@inertiajs/react';

export default function AdminDashboard() {
    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <>
            <Head title="Dashboard Admin" />

            <div className="min-h-screen bg-gray-100 p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Dashboard Admin
                        </h1>
                        <p className="mt-2 text-gray-600">
                            Selamat datang di JobFinder.
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
                    >
                        Logout
                    </button>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-3">
                    <div className="rounded-xl bg-white p-6 shadow">
                        <h2 className="font-semibold">Kelola Lowongan</h2>
                        <p className="mt-2 text-gray-500">
                            Tambah, edit, dan hapus lowongan pekerjaan.
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-6 shadow">
    <h2 className="font-semibold">Kelola Lamaran</h2>

    <p className="mt-2 text-gray-500">
        Lihat dan kelola lamaran pelamar.
    </p>

    <button
        onClick={() => router.visit('/admin/lamaran')}
        className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
    >
        Lihat Lamaran
    </button>
</div>

                    <div className="rounded-xl bg-white p-6 shadow">
                        <h2 className="font-semibold">Manajemen Sistem</h2>
                        <p className="mt-2 text-gray-500">
                            Kelola data pada sistem JobFinder.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
