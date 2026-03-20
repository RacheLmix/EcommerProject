<?php

namespace App\observer;

use App\Models\Order;
use App\Events\OrderUpdatedEvent;

class OrderObserver
{
    /**
     * Handle the Order "updated" event.
     */
    public function updated(Order $order): void
    {
        // Only broadcast if status or payment_status changed
        if ($order->isDirty('status') || $order->isDirty('payment_status')) {
            broadcast(new OrderUpdatedEvent($order));
        }
    }
}
