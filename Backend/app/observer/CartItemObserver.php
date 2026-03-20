<?php

namespace App\observer;

use App\Models\CartItem;
use App\Events\CartUpdatedEvent;

class CartItemObserver
{
    /**
     * Handle the CartItem "created" event.
     */
    public function created(CartItem $cartItem): void
    {
        $this->notifyCartUpdate($cartItem);
    }

    /**
     * Handle the CartItem "updated" event.
     */
    public function updated(CartItem $cartItem): void
    {
        $this->notifyCartUpdate($cartItem);
    }

    /**
     * Handle the CartItem "deleted" event.
     */
    public function deleted(CartItem $cartItem): void
    {
        $this->notifyCartUpdate($cartItem);
    }

    /**
     * Helper to trigger the broadcast
     */
    protected function notifyCartUpdate(CartItem $cartItem): void
    {
        $cart = $cartItem->cart ?? \App\Models\Cart::find($cartItem->cart_id);
        
        if ($cart) {
            $cart->refresh(); // Ensure we have latest items count from DB
            broadcast(new CartUpdatedEvent($cart));
        }
    }
}
