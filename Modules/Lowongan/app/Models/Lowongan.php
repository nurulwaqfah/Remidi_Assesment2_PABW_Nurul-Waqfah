<?php

namespace Modules\Lowongan\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Lowongan extends Model
{
    use HasFactory;

    protected $table = 'lowongans';

    protected $fillable = [
        'posisi',
        'perusahaan',
        'lokasi_kerja',
        'deskripsi',
        'gaji',
    ];

    protected function casts(): array
    {
        return [
            'gaji' => 'integer',
        ];
    }
}
