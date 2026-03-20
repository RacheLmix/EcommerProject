<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductSpec;
use App\Models\ProductVariant;
use App\Models\ProductImage;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create 5 Categories
        Category::factory()
            ->count(5)
            ->create()
            ->each(function ($category) {
                // For each Category, create 10 Products
                Product::factory()
                    ->count(10)
                    ->for($category) // Set category_id
                    ->create()
                    ->each(function ($product) {
                    // Create 3 Specs for each Product
                    ProductSpec::factory()->count(3)->for($product)->create();

                    // Create 3 Variants for each Product
                    ProductVariant::factory()->count(3)->for($product)->create();

                    // Create 3 Images for each Product
                    ProductImage::factory()->count(3)->for($product)->create([
                        'is_primary' => false,
                    ]);

                    // Ensure one primary image
                    ProductImage::factory()->for($product)->create([
                        'is_primary' => true,
                        'sort_order' => 0,
                    ]);
                });
            });
    }
}
