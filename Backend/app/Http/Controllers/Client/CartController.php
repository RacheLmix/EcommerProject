<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Events\CartUpdatedEvent;

class CartController extends Controller
{
    /**
     * Get current cart
     */
    public function index(Request $request)
    {
        $cart = $this->getActiveCart($request);

        if (!$cart) {
            return response()->json([
                'cart_id' => null,
                'total_items' => 0,
                'total_price' => 0,
                'items' => []
            ]);
        }

        $cart->load(['items.product.images', 'items.variant']);

        return response()->json([
            'cart_id' => $cart->id,
            'total_items' => $cart->items->count(),
            'total_price' => $cart->total,
            'items' => $cart->items->map(function($item) {
                return [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'variant_id' => $item->variant_id,
                    'name' => $item->product->name,
                    'brand_name' => $item->product->brand?->name,
                    'price' => $item->price,
                    'quantity' => $item->quantity,
                    'sku' => $item->variant?->sku ?? $item->product->sku,
                    'image_url' => (function($item) {
                        $image = $item->product->images->first();
                        $path = $image ? $image->image_url : $item->product->thumbnail;
                        if (!$path) return null;
                        return str_starts_with($path, 'http') ? $path : url('storage/' . $path);
                    })($item),
                ];
            })
        ]);
    }

    /**
     * Add item to cart
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'product_id' => 'required|exists:products,id',
            'variant_id' => 'nullable|exists:product_variants,id',
            'quantity' => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($request, $data) {
            $cart = $this->getOrCreateCart($request);
            $variantId = $data['variant_id'] ?? null;
            
            if ($variantId) {
                $variant = ProductVariant::where('id', $variantId)
                    ->where('product_id', $data['product_id'])
                    ->firstOrFail();
            } else {
                $variant = null;
            }

            $price = $variant ? $variant->price : Product::find($data['product_id'])->price;

            $item = CartItem::where('cart_id', $cart->id)
                ->where('product_id', $data['product_id'])
                ->where('variant_id', $variantId)
                ->first();

            if ($item) {
                $item->quantity += $data['quantity'];
                $item->save();
            } else {
                $item = CartItem::create([
                    'cart_id' => $cart->id,
                    'product_id' => $data['product_id'],
                    'variant_id' => $variantId,
                    'quantity' => $data['quantity'],
                    'price' => $price,
                ]);
            }

            // Broadcast event
            event(new CartUpdatedEvent($cart));

            return response()->json($item->load('product', 'variant'), 201);
        });
    }

    /**
     * Update quantity
     */
    public function update(Request $request, $id)
    {
        $item = CartItem::findOrFail($id);
        
        $data = $request->validate([
            'quantity' => 'required|integer|min:0',
        ]);

        if ($data['quantity'] === 0) {
            $cart = $item->cart;
            $item->delete();
            
            // Broadcast event
            event(new CartUpdatedEvent($cart));
            
            return response()->json(['message' => 'Item removed']);
        }

        $item->update(['quantity' => $data['quantity']]);
        
        // Broadcast event
        event(new CartUpdatedEvent($item->cart));

        return response()->json($item);
    }

    /**
     * Remove item
     */
    public function destroy($id)
    {
        $item = CartItem::findOrFail($id);
        $cart = $item->cart;
        $item->delete();

        // Broadcast event
        event(new CartUpdatedEvent($cart));

        return response()->json(['message' => 'Item deleted']);
    }

    /**
     * Helpers
     */
    private function getActiveCart(Request $request)
    {
        $userId = auth()->id();
        $sessionId = $request->session()->getId();

        if ($userId) {
            $userCart = Cart::where('user_id', $userId)->where('status', 'active')->first();
            $guestCart = Cart::where('session_id', $sessionId)->where('status', 'active')->first();

            if ($guestCart && $guestCart->id !== ($userCart->id ?? null)) {
                if (!$userCart) {
                    $guestCart->update(['user_id' => $userId, 'session_id' => null]);
                    $userCart = $guestCart;
                } else {
                    // Merge guest items into user cart
                    foreach ($guestCart->items as $item) {
                        $existingItem = CartItem::where('cart_id', $userCart->id)
                            ->where('product_id', $item->product_id)
                            ->where('variant_id', $item->variant_id)
                            ->first();

                        if ($existingItem) {
                            $existingItem->increment('quantity', $item->quantity);
                            $item->delete();
                        } else {
                            $item->update(['cart_id' => $userCart->id]);
                        }
                    }
                    $guestCart->delete();
                }
            }
            return $userCart;
        }

        return Cart::where('session_id', $sessionId)->where('status', 'active')->first();
    }

    private function getOrCreateCart(Request $request)
    {
        $cart = $this->getActiveCart($request);
        if (!$cart) {
            $cart = Cart::create([
                'status' => 'active',
                'user_id' => auth()->id(),
                'session_id' => auth()->check() ? null : $request->session()->getId(),
            ]);
        }
        return $cart;
    }
}
