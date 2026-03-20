<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use App\Http\Resources\Client\OrderResource;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\Cart;
use App\Events\OrderUpdatedEvent;

class OrderController extends Controller
{
    public function index()
    {
        $orders = Order::where('user_id', Auth::id())->with('orderItems')->latest()->paginate(5);
        return OrderResource::collection($orders);
    }

    public function show($id)
    {
        $order = Order::where('user_id', Auth::id())->where('id', $id)->with('orderItems')->firstOrFail();
        return new OrderResource($order);
    }

    // Example Checkout Store method - minimal implementation
    public function store(Request $request)
    {
        // This usually comes from Cart, but for now we accept items in request for simplicity or if direct buy
        $request->validate([
            'shipping_address' => 'required|array',
            'payment_method' => 'required|string',
            'items' => 'required|array', // items validation to be more specific
        ]);

        try {
            DB::beginTransaction();

            $totalAmount = 0;
            $order = Order::create([
                'user_id' => Auth::id(),
                'order_number' => 'ORD-' . strtoupper(Str::random(10)),
                'status' => 'pending',
                'payment_method' => $request->payment_method,
                'payment_status' => 'pending',
                'shipping_address' => $request->shipping_address,
                'notes' => $request->notes,
                'total_amount' => 0,
                'grand_total' => 0,
            ]);

            foreach ($request->items as $item) {
                $lineTotal = $item['price'] * $item['quantity'];
                $totalAmount += $lineTotal;

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['product_id'],
                    'product_name' => $item['product_name'] ?? 'Product',
                    'price' => $item['price'],
                    'quantity' => $item['quantity'],
                    'total' => $lineTotal,
                ]);
            }

            $order->update([
                'total_amount' => $totalAmount,
                'grand_total' => $totalAmount,
            ]);

            $cart = Cart::where('user_id', Auth::id())->where('status', 'active')->first();
            if ($cart) {
                $cart->delete();
            }

            DB::commit();

            // Broadcast event for realtime update
            event(new OrderUpdatedEvent($order));

            return new OrderResource($order);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Order creation failed: ' . $e->getMessage()], 500);
        }
    }
}
