<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\ProductReview;
use Illuminate\Http\Request;
use App\Http\Resources\Client\ReviewResource;
use Illuminate\Support\Facades\Auth;

class ProductReviewController extends Controller
{
    public function index($productId)
    {
        $reviews = ProductReview::where('product_id', $productId)->with('user')->latest()->get();
        return ReviewResource::collection($reviews);
    }

    public function userReviews()
    {
        $reviews = ProductReview::where('user_id', Auth::id())
            ->with('product')
            ->latest()
            ->limit(5)
            ->get();
        return ReviewResource::collection($reviews);
    }

    public function store(Request $request, $productId)
    {
        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'review' => 'required|string',
        ]);

        $review = ProductReview::create([
            'user_id' => Auth::id(),
            'product_id' => $productId,
            'rating' => $request->rating,
            'comment' => $request->review,
        ]);

        return new ReviewResource($review);
    }
}
