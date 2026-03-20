<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use App\Http\Resources\Client\WishlistResource;
use Illuminate\Support\Facades\Auth;
use App\Events\WishlistUpdatedEvent;

class WishlistController extends Controller
{
    public function index()
    {
        $wishlist = Wishlist::where('user_id', Auth::id())->with('product')->get();
        return WishlistResource::collection($wishlist);
    }

    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
        ]);

        $wishlist = Wishlist::firstOrCreate([
            'user_id' => Auth::id(),
            'product_id' => $request->product_id,
        ]);

        // Broadcast event
        event(new WishlistUpdatedEvent(Auth::id()));

        return new WishlistResource($wishlist->load('product'));
    }

    public function destroy($id)
    {
        $item = Wishlist::where('user_id', Auth::id())->where('id', $id)->firstOrFail();
        $item->delete();

        // Broadcast event
        event(new WishlistUpdatedEvent(Auth::id()));

        return response()->json(['message' => 'Removed from wishlist']);
    }
}
