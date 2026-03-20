<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\Category;
use App\Models\Brand;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition()
    {
        $name = ucwords($this->faker->words(3, true));
        return [
            'name' => $name,
            'slug' => Str::slug($name) . '-' . Str::random(6),
            'sku' => strtoupper(Str::random(10)),
            'price' => $this->faker->randomFloat(2, 10, 1000),
            'sale_price' => null,
            'stock_quantity' => $this->faker->numberBetween(0, 100),
            'category_id' => Category::factory(), // Defaults to creating new, but seeder will override
            'brand_id' => Brand::inRandomOrder()->first()?->id ?? Brand::factory(),
            'thumbnail' => null,
            'short_description' => $this->faker->sentence,
            'description' => $this->faker->paragraph,
            'status' => 'active',
            'is_featured' => $this->faker->boolean(20),
        ];
    }
}
