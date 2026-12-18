<?php

namespace Modules\Lamaran\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLamaranRequest extends FormRequest
{
    /**
     * Menentukan apakah pengguna boleh melakukan request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null
            && $this->user()->role === 'pelamar';
    }

    /**
     * Aturan validasi data lamaran.
     */
    public function rules(): array
    {
        return [
            'lowongan_id' => [
                'required',
                'exists:lowongans,id',
            ],

            'deskripsi_lamaran' => [
                'required',
                'string',
            ],

            'cv' => [
                'required',
                'file',
                'mimes:pdf,doc,docx',
                'max:2048',
            ],
        ];
    }

    /**
     * Pesan kesalahan validasi.
     */
    public function messages(): array
    {
        return [
            'lowongan_id.required' => 'Lowongan pekerjaan wajib dipilih.',
            'lowongan_id.exists' => 'Lowongan pekerjaan tidak ditemukan.',
            'deskripsi_lamaran.required' => 'Deskripsi lamaran wajib diisi.',
            'cv.required' => 'CV wajib diunggah.',
            'cv.mimes' => 'CV harus berformat PDF, DOC, atau DOCX.',
            'cv.max' => 'Ukuran CV maksimal 2 MB.',
        ];
    }
}
