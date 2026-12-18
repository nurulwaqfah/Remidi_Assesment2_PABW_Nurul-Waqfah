<?php

namespace Modules\Lamaran\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\User;
use Modules\Lowongan\Models\Lowongan;

class Lamaran extends Model
{
    use HasFactory;

    protected $table = 'lamarans';

    protected $fillable = [
        'user_id',
        'lowongan_id',
        'deskripsi_lamaran',
        'cv_file',
        'nama_cv',
        'status',
    ];

    // Relasi lamaran dengan pengguna yang melamar.
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Relasi lamaran dengan lowongan pekerjaan.
    public function lowongan()
    {
        return $this->belongsTo(Lowongan::class);
    }
}
