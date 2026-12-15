<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nama' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'telepon' => fake()->numerify('08##########'),
            'nik' => fake()->unique()->numerify('################'),
            'kata_sandi_hash' => 'password',
            'peran' => 'Masyarakat',
            'status_aktif' => true,
        ];
    }
}
