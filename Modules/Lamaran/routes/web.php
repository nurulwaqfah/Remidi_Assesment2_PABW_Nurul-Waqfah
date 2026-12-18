<?php

use Illuminate\Support\Facades\Route;
use Modules\Lamaran\Http\Controllers\LamaranController;

Route::middleware(['auth'])->group(function () {

    // Route khusus pelamar.
    Route::middleware(['role:pelamar'])->group(function () {
        Route::get(
            '/daftar-lowongan',
            [LamaranController::class, 'daftarLowongan']
        )->name('lamaran.lowongan');

        Route::post(
            '/daftar-lowongan/{lowongan}/lamar',
            [LamaranController::class, 'ajukan']
        )->name('lamaran.ajukan');

        Route::get(
            '/lamaran-saya',
            [LamaranController::class, 'saya']
        )->name('lamaran.saya');
    });

    // Route khusus admin.
    Route::middleware(['role:admin'])->group(function () {
        Route::get(
            '/admin/lamaran',
            [LamaranController::class, 'index']
        )->name('admin.lamaran.index');
    });

    // Route update dan hapus dengan pemeriksaan kepemilikan di controller.
    Route::put(
        '/lamaran/{lamaran}',
        [LamaranController::class, 'update']
    )->name('lamaran.update');

    Route::delete(
        '/lamaran/{lamaran}',
        [LamaranController::class, 'destroy']
    )->name('lamaran.destroy');

    // Route melihat atau mengunduh CV.
    Route::get(
        '/lamaran/{lamaran}/cv',
        [LamaranController::class, 'downloadCv']
    )->name('lamaran.cv');
});
