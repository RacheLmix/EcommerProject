<?php

namespace Database\Factories;

use App\Models\ProductImage;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductImageFactory extends Factory
{
    protected $model = ProductImage::class;

    public function definition()
    {
        return [
            'image_url' => 'https://via.placeholder.com/640x480.png/007700?text=Product+Image', // Fake URL
            'is_primary' => false,
            'sort_order' => $this->faker->numberBetween(0, 10),
        ];
    }
}
