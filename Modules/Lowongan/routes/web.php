<?php

use Illuminate\Support\Facades\Route;
use Modules\Lowongan\Http\Controllers\LowonganController;

Route::middleware(['auth'])->group(function () {
    Route::get('/lowongan', [LowonganController::class, 'index'])
        ->name('lowongan.index');

    Route::middleware(['role:admin'])->group(function () {
        Route::get('/lowongan/create', [LowonganController::class, 'create'])
            ->name('lowongan.create');

        Route::post('/lowongan', [LowonganController::class, 'store'])
            ->name('lowongan.store');

        Route::get('/lowongan/{lowongan}/edit', [LowonganController::class, 'edit'])
            ->name('lowongan.edit');

        Route::put('/lowongan/{lowongan}', [LowonganController::class, 'update'])
            ->name('lowongan.update');

        Route::delete('/lowongan/{lowongan}', [LowonganController::class, 'destroy'])
            ->name('lowongan.destroy');
    });
});