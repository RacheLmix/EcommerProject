<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        \App\Models\Product::observe(\App\observer\ProductObserver::class);
        \App\Models\CartItem::observe(\App\observer\CartItemObserver::class);
        \App\Models\Order::observe(\App\observer\OrderObserver::class);
    }
}
