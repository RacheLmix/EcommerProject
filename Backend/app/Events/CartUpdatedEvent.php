<?php

namespace App\Events;

use App\Models\Cart;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CartUpdatedEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $cartData;
    private $userId;
    private $sessionId;

    /**
     * Create a new event instance.
     */
    public function __construct(Cart $cart)
    {
        $this->userId = $cart->user_id;
        $this->sessionId = $cart->session_id;
        
        // Refresh and load items to calculate totals accurately
        $cart->refresh()->load('items');
        
        $this->cartData = [
            'cart_id' => $cart->id,
            'total_items' => (int) $cart->items->count(),
            'total_price' => (float) $cart->total,
        ];
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        if ($this->userId) {
            // Private channel for authenticated users
            return [
                new PrivateChannel('App.Models.User.' . $this->userId),
            ];
        }

        // Public channel for guests (using session ID as a unique but public identifier)
        return [
            new Channel('cart.' . $this->sessionId),
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'cart.updated';
    }
}
