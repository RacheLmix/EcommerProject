<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ProductReview;
use App\Models\Product;
use App\Models\User;

class ProductReviewSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = Product::all();

        // We need some users to be reviewers.
        // If we don't have enough users, we might want to creating some,
        // but factories usually create users if needed.
        // However, here we want to attach reviews to products.

        if ($products->isEmpty()) {
            $this->command->info('No products found, skipping ProductReview seeding.');
            return;
        }

        foreach ($products as $product) {
            // 60% chance to have reviews
            if (rand(1, 100) > 40) {
                // Create 1-3 reviews per product
                // Use existing users if possible, or factory will create new ones.
                // ProductReviewFactory uses User::factory() so it creates new users.
                // That's fine, or we can pick random users if we want to simulate repeat buyers.

                ProductReview::factory()
                    ->count(rand(1, 3))
                    ->state([
                        'product_id' => $product->id,
                        // 'user_id' => User::inRandomOrder()->first()->id ?? User::factory(), // Optional: reuse users
                    ])
                    ->create();
            }
        }
    }
}
