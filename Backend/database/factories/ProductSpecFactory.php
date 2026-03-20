<?php

namespace Database\Factories;

use App\Models\ProductSpec;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductSpecFactory extends Factory
{
    protected $model = ProductSpec::class;

    public function definition()
    {
        return [
            'name' => $this->faker->word,
            'value' => $this->faker->word,
        ];
    }
}
