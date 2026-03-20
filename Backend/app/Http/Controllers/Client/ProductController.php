<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use App\Http\Resources\Client\ProductResource;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['brand', 'category', 'images'])
            ->where('status', 'active');

        if ($request->has('featured')) {
            $query->where('is_featured', true);
        }

        if ($request->has('category')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->category);
            });
        }

        if ($request->has('brand')) {
            $query->whereHas('brand', function ($q) use ($request) {
                $q->where('id', $request->brand);
            });
        }

        if ($request->has('search')) {
            $searchTerm = $request->search;
            $query->where('name', 'like', "%{$searchTerm}%");
        }

        $products = $query->paginate(12);

        return ProductResource::collection($products);
    }

    public function show($id)
    {
        $product = Product::with(['brand', 'category', 'images', 'specs', 'variants'])
            ->where('status', 'active')
            ->findOrFail($id);

        return new ProductResource($product);
    }
}
