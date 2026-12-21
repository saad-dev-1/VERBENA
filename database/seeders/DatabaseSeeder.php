<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // These accounts use a password printed in this file.
        abort_if(app()->isProduction(), 403, 'The sample accounts are for local development only.');

        User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@verbena.test',
            'password' => bcrypt('password123'),
            'is_admin' => true,
        ]);

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@verbena.test',
            'password' => bcrypt('password123'),
            'is_admin' => false,
        ]);

        $this->call([
            ClientSeeder::class,
            BlogPostSeeder::class,
        ]);
    }
}