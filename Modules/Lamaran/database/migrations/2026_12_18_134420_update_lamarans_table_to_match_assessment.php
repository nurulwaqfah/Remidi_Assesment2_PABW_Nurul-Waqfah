<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Menyesuaikan struktur tabel lamarans
     * dengan ketentuan asesmen.
     */
    public function up(): void
    {
        Schema::table('lamarans', function (Blueprint $table) {
            // Mengubah nama kolom cv_path menjadi cv_file.
            $table->renameColumn('cv_path', 'cv_file');

            // Menambahkan deskripsi lamaran.
            $table->text('deskripsi_lamaran')->nullable();

            // Menyimpan nama asli file CV.
            $table->string('nama_cv')->nullable();
        });
    }

    /**
     * Mengembalikan struktur tabel seperti semula.
     */
    public function down(): void
    {
        Schema::table('lamarans', function (Blueprint $table) {
            $table->renameColumn('cv_file', 'cv_path');

            $table->dropColumn([
                'deskripsi_lamaran',
                'nama_cv',
            ]);
        });
    }
};
