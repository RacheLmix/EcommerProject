<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;

class OrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Ensure we have products
        if (Product::count() === 0) {
            $this->command->info('No products found, skipping Order seeding.');
            return;
        }

        // Create 20 orders
        Order::factory()
            ->count(20)
            ->create()
            ->each(function ($order) {
                // Determine number of items (1-5)
                $itemCount = rand(1, 5);

                // Get random products
                $products = Product::inRandomOrder()->take($itemCount)->get();

                foreach ($products as $product) {
                    $order->items()->save(OrderItem::factory()->make([
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'price' => $product->price, // Assuming product has price
                    ]));
                }

                // Update order totals based on items
                $totalAmount = $order->items->sum('total');
                $grandTotal = $totalAmount + $order->shipping_fee - $order->discount_amount;

                $order->update([
                    'total_amount' => $totalAmount,
                    'grand_total' => $grandTotal
                ]);
            });
    }
}
