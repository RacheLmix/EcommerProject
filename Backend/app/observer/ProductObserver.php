<?php

namespace App\observer;

use App\Models\Product;
use App\Events\ProductUpdatedEvent;

class ProductObserver
{
    /**
     * Handle the Product "updated" event.
     */
    public function updated(Product $product): void
    {
        \Illuminate\Support\Facades\Log::info('ProductObserver@updated triggered for product: ' . $product->id);
        // Emit realtime event whenever the product is updated
        broadcast(new ProductUpdatedEvent($product));
    }

    /**
     * Handle the Product "saved" event.
     * Use this to catch changes that might not trigger 'updated' (like purely incrementing a value)
     */
    public function saved(Product $product): void
    {
        // Optional: Check if stock was updated and trigger specific logic if needed
        // but for now, we broadcast all saved changes to keep the UI in sync
        if ($product->isDirty('stock_quantity')) {
            // Log or additional logic for stock changes
        }
    }
}
