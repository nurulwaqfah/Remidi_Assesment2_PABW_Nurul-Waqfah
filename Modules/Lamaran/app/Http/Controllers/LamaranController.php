<?php

namespace Modules\Lamaran\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Modules\Lamaran\Models\Lamaran;
use Modules\Lamaran\Http\Requests\StoreLamaranRequest;
use Modules\Lowongan\Models\Lowongan;

class LamaranController extends Controller
{
    // Menampilkan seluruh lamaran untuk admin.
    public function index(Request $request)
    {
        abort_unless($request->user()->role === 'admin', 403);

        $lamarans = Lamaran::with(['user', 'lowongan'])
            ->latest()
            ->paginate(10);

        if ($request->expectsJson()) {
            return response()->json($lamarans);
        }

        return Inertia::render('Lamaran/Admin/Index', [
            'lamarans' => $lamarans,
        ]);
    }

    // Menampilkan daftar lowongan untuk pelamar.
    public function daftarLowongan(Request $request)
    {
        abort_unless($request->user()->role === 'pelamar', 403);

        $lowongans = Lowongan::latest()->paginate(10);

        $lowonganIds = Lamaran::where(
            'user_id',
            $request->user()->id
        )->pluck('lowongan_id');

        return Inertia::render('Lamaran/Lowongan/Index', [
            'lowongans' => $lowongans,
            'lowonganIds' => $lowonganIds,
        ]);
    }

    // Menampilkan riwayat lamaran milik pelamar.
    public function saya(Request $request)
    {
        abort_unless($request->user()->role === 'pelamar', 403);

        $lamarans = Lamaran::with('lowongan')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate(10);

        return Inertia::render('Lamaran/Saya/Index', [
            'lamarans' => $lamarans,
        ]);
    }

    // Menambahkan lamaran baru.
    public function ajukan(
        StoreLamaranRequest $request,
        Lowongan $lowongan
    ) {
        $validated = $request->validated();

        if ((int) $validated['lowongan_id'] !== (int) $lowongan->id) {
            return response()->json([
                'message' => 'Lowongan yang dipilih tidak sesuai.',
            ], 422);
        }

        $sudahMelamar = Lamaran::where(
            'user_id',
            $request->user()->id
        )->where('lowongan_id', $lowongan->id)->exists();

        if ($sudahMelamar) {
            return response()->json([
                'message' => 'Kamu sudah melamar pekerjaan ini.',
            ], 422);
        }

        $file = $request->file('cv');

        $cvPath = $file->store('cv', 'public');

        $lamaran = Lamaran::create([
            'user_id' => $request->user()->id,
            'lowongan_id' => $lowongan->id,
            'deskripsi_lamaran' => $validated['deskripsi_lamaran'],
            'cv_file' => $cvPath,
            'nama_cv' => $file->getClientOriginalName(),
            'status' => 'Menunggu',
        ]);

        return response()->json([
            'message' => 'Lamaran berhasil dikirim.',
            'data' => $lamaran->load('lowongan'),
        ], 201);
    }

    // Mengubah deskripsi atau CV milik pelamar.
    public function update(Request $request, Lamaran $lamaran)
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';
        $isOwner = $lamaran->user_id === $user->id;

        abort_unless($isAdmin || $isOwner, 403);

        // Admin hanya boleh mengubah status.
        if ($isAdmin) {
            $validated = $request->validate([
                'status' => [
                    'required',
                    Rule::in([
                        'Menunggu',
                        'Diproses',
                        'Diterima',
                        'Ditolak',
                    ]),
                ],
            ]);

            $lamaran->update($validated);

            return response()->json([
                'message' => 'Status lamaran berhasil diperbarui.',
                'data' => $lamaran->fresh()->load(['user', 'lowongan']),
            ]);
        }

        // Pelamar hanya boleh mengubah deskripsi dan CV miliknya.
        abort_unless($user->role === 'pelamar', 403);

        $validated = $request->validate([
            'deskripsi_lamaran' => ['required', 'string'],
            'cv' => [
                'nullable',
                'file',
                'mimes:pdf,doc,docx',
                'max:2048',
            ],
        ], [
            'deskripsi_lamaran.required' => 'Deskripsi lamaran wajib diisi.',
            'cv.mimes' => 'Format CV harus PDF, DOC, atau DOCX.',
            'cv.max' => 'Ukuran CV maksimal 2 MB.',
        ]);

        $lamaran->deskripsi_lamaran = $validated['deskripsi_lamaran'];

        if ($request->hasFile('cv')) {
            $file = $request->file('cv');

            if ($lamaran->cv_file) {
                Storage::disk('public')->delete($lamaran->cv_file);
            }

            $lamaran->cv_file = $file->store('cv', 'public');
            $lamaran->nama_cv = $file->getClientOriginalName();
        }

        $lamaran->save();

        return response()->json([
            'message' => 'Lamaran berhasil diperbarui.',
            'data' => $lamaran->fresh()->load('lowongan'),
        ]);
    }

    // Menghapus lamaran milik pelamar atau semua lamaran oleh admin.
    public function destroy(Request $request, Lamaran $lamaran)
    {
        $user = $request->user();

        $isAdmin = $user->role === 'admin';
        $isOwner = $lamaran->user_id === $user->id;

        abort_unless($isAdmin || $isOwner, 403);

        if ($lamaran->cv_file) {
            Storage::disk('public')->delete($lamaran->cv_file);
        }

        $lamaran->delete();

        return response()->json([
            'message' => 'Lamaran berhasil dihapus.',
        ]);
    }

    // Mengunduh CV dengan pemeriksaan hak akses.
    public function downloadCv(Request $request, Lamaran $lamaran)
    {
        $user = $request->user();

        $isAdmin = $user->role === 'admin';
        $isOwner = $lamaran->user_id === $user->id;

        abort_unless($isAdmin || $isOwner, 403);

        abort_unless(
            $lamaran->cv_file &&
            Storage::disk('public')->exists($lamaran->cv_file),
            404
        );

        return Storage::disk('public')->download(
            $lamaran->cv_file,
            $lamaran->nama_cv ?? basename($lamaran->cv_file)
        );
    }

    // Endpoint detail lamaran dalam format JSON.
    public function show(Request $request, Lamaran $lamaran)
    {
        $user = $request->user();

        abort_unless(
            $user->role === 'admin' ||
            $lamaran->user_id === $user->id,
            403
        );

        return response()->json(
            $lamaran->load(['user', 'lowongan'])
        );
    }

    public function create()
    {
        abort(404);
    }

    public function edit()
    {
        abort(404);
    }

    // Endpoint resource store tidak digunakan.
    public function store()
    {
        abort(404);
    }
}
