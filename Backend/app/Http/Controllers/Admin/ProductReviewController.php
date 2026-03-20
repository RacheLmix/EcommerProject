<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductReview;
use Illuminate\Http\Request;

class ProductReviewController extends Controller
{
    public function index()
    {
        $reviews = ProductReview::with(['user', 'product'])->orderBy('created_at', 'desc')->paginate(10);
        return response()->json($reviews);
    }

    public function show($id)
    {
        $review = ProductReview::with(['user', 'product'])->findOrFail($id);
        return response()->json($review);
    }
}
