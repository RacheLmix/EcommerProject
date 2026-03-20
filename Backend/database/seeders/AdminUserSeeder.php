<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'first_name' => 'Rachel',
                'last_name' => 'Admin',
                'phone' => '0923248743',
                'avatar' => 'https://i.pinimg.com/736x/30/ed/9c/30ed9c8c757e3b1a66aab4c5794b1d61.jpg',
                'password' => Hash::make('admin'),
                'role' => 'admin',
            ]
        );
    }
}
