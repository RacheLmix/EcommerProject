<?php

namespace Database\Factories;

use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductVariantFactory extends Factory
{
    protected $model = ProductVariant::class;

    public function definition()
    {
        return [
            'sku' => strtoupper(Str::random(12)),
            'price' => $this->faker->randomFloat(2, 10, 1000),
            'stock_quantity' => $this->faker->numberBetween(0, 50),
            'attributes' => [
                'Color' => $this->faker->colorName,
                'Size' => $this->faker->randomElement(['S', 'M', 'L', 'XL']),
            ],
            'image' => null,
        ];
    }
}
