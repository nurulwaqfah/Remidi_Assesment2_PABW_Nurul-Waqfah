<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@jobfinder.com'],
            [
                'name' => 'Admin JobFinder',
                'password' => Hash::make('admin12345'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'pelamar@jobfinder.com'],
            [
                'name' => 'Pelamar JobFinder',
                'password' => Hash::make('pelamar12345'),
                'role' => 'pelamar',
                'email_verified_at' => now(),
            ]
        );
    }
}