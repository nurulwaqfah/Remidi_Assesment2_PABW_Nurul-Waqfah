<?php

namespace Modules\Lowongan\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Modules\Lowongan\Models\Lowongan;

class LowonganController extends Controller
{
    public function index(Request $request)
    {
        $lowongans = Lowongan::query()
            ->when($request->search, function ($query, $search) {
                $query->where('posisi', 'like', "%{$search}%")
                    ->orWhere('perusahaan', 'like', "%{$search}%")
                    ->orWhere('lokasi_kerja', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Lowongan/Index', [
            'lowongans' => $lowongans,
            'filters' => $request->only('search'),
            'canManage' => $request->user()->role === 'admin',
        ]);
    }

    public function create()
    {
        return Inertia::render('Lowongan/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'posisi' => 'required|string|max:255',
            'perusahaan' => 'required|string|max:255',
            'lokasi_kerja' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'gaji' => 'nullable|integer|min:0',
        ]);

        Lowongan::create($validated);

        return redirect()->route('lowongan.index')
            ->with('success', 'Lowongan berhasil ditambahkan.');
    }

    public function edit(Lowongan $lowongan)
    {
        return Inertia::render('Lowongan/Edit', [
            'lowongan' => $lowongan,
        ]);
    }

    public function update(Request $request, Lowongan $lowongan)
    {
        $validated = $request->validate([
            'posisi' => 'required|string|max:255',
            'perusahaan' => 'required|string|max:255',
            'lokasi_kerja' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'gaji' => 'nullable|integer|min:0',
        ]);

        $lowongan->update($validated);

        return redirect()->route('lowongan.index')
            ->with('success', 'Lowongan berhasil diperbarui.');
    }

    public function destroy(Lowongan $lowongan)
    {
        $lowongan->delete();

        return redirect()->route('lowongan.index')
            ->with('success', 'Lowongan berhasil dihapus.');
    }
}
