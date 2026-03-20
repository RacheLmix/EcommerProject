<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use App\Http\Requests\Admin\ProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Product::query()->with(['category', 'brand', 'images']);

        if ($request->has('search')) {
            $search = $request->input('search');
            $query->where('name', 'like', "%{$search}%")
                ->orWhere('sku', 'like', "%{$search}%");
        }

        if ($request->has('category_id')) {
            $query->where('category_id', $request->input('category_id'));
        }

        $products = $query->latest()->paginate(5);

        return ProductResource::collection($products);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ProductRequest $request)
    {
        $validated = $request->validated();

        DB::beginTransaction();
        try {
            // Handle Thumbnail
            if ($request->hasFile('thumbnail')) {
                $validated['thumbnail'] = $request->file('thumbnail')->store('products/thumbnails', 'public');
            }

            $product = Product::create($validated);

            // Handle Multiple Images
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $image) {
                    $path = $image->store('products/images', 'public');
                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_url' => $path,
                        'is_primary' => $index === 0, // First image is primary by default if not specified
                        'sort_order' => $index,
                    ]);
                }
            }

            // Handle Specs
            if ($request->filled('specs')) {
                // Determine if specs is JSON string or Array
                $specs = $request->input('specs');
                if (is_string($specs)) {
                    $specs = json_decode($specs, true);
                }

                if (is_array($specs)) {
                    foreach ($specs as $spec) {
                        if (!empty($spec['name']) && !empty($spec['value'])) {
                            $product->specs()->create([
                                'name' => $spec['name'],
                                'value' => $spec['value'],
                            ]);
                        }
                    }
                }
            }

            // Handle Variants
            if ($request->filled('variants')) {
                $variants = $request->input('variants');
                if (is_string($variants)) {
                    $variants = json_decode($variants, true);
                }

                if (is_array($variants)) {
                    foreach ($variants as $variant) {
                        if ($variant['sku']) {
                            $exists = \App\Models\ProductVariant::where('sku', $variant['sku'])->exists();
                            if ($exists) {
                                throw new \Exception("Mã SKU '{$variant['sku']}' đã tồn tại. Vui lòng chọn mã khác.");
                            }
                        }

                        $product->variants()->create([
                            'sku' => $variant['sku'] ?? null,
                            'price' => $variant['price'] ?? 0,
                            'stock_quantity' => $variant['stock_quantity'] ?? 0,
                            'attributes' => isset($variant['attributes']) ? $variant['attributes'] : null, // Ensure attributes are passed correctly
                            'image' => $variant['image'] ?? null,
                        ]);
                    }
                }
            }

            DB::commit();
            return new ProductResource($product->load(['category', 'brand', 'images', 'specs', 'variants']));
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Failed to create product: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $product = Product::with(['category', 'brand', 'images', 'specs', 'variants'])->findOrFail($id);
        return new ProductResource($product);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateProductRequest $request, $id)
    {
        $product = Product::findOrFail($id);
        $validated = $request->validated();

        DB::beginTransaction();
        try {
            // Handle Thumbnail Update
            if ($request->hasFile('thumbnail')) {
                if ($product->thumbnail) {
                    Storage::disk('public')->delete($product->thumbnail);
                }
                $validated['thumbnail'] = $request->file('thumbnail')->store('products/thumbnails', 'public');
            }

            $product->update($validated);

            // Handle New Images
            if ($request->hasFile('images')) {
                $currentMaxSortOrder = $product->images()->max('sort_order') ?? 0;
                foreach ($request->file('images') as $index => $image) {
                    $path = $image->store('products/images', 'public');
                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_url' => $path,
                        'is_primary' => false,
                        'sort_order' => $currentMaxSortOrder + 1 + $index,
                    ]);
                }
            }

            // Handle Deleted Images (If IDs passed)
            if ($request->filled('deleted_images')) {
                $deletedImageIds = $request->input('deleted_images');
                if (is_string($deletedImageIds)) {
                    $deletedImageIds = json_decode($deletedImageIds, true);
                }
                if (is_array($deletedImageIds)) {
                    $imagesToDelete = ProductImage::whereIn('id', $deletedImageIds)->where('product_id', $product->id)->get();
                    foreach ($imagesToDelete as $img) {
                        Storage::disk('public')->delete($img->image_url);
                        $img->delete();
                    }
                }
            }

            // Sync Specs (Delete all and recreate)
            $product->specs()->delete();
            if ($request->filled('specs')) {
                $specs = $request->input('specs');
                if (is_string($specs)) {
                    $specs = json_decode($specs, true);
                }
                if (is_array($specs)) {
                    foreach ($specs as $spec) {
                        if (!empty($spec['name']) && !empty($spec['value'])) {
                            $product->specs()->create([
                                'name' => $spec['name'],
                                'value' => $spec['value'],
                            ]);
                        }
                    }
                }
            }

            // Sync Variants (Delete all and recreate)
            $product->variants()->delete();
            if ($request->filled('variants')) {
                $variants = $request->input('variants');
                if (is_string($variants)) {
                    $variants = json_decode($variants, true);
                }
                if (is_array($variants)) {
                    foreach ($variants as $variant) {
                        if ($variant['sku']) {
                            // Check if SKU exists (global check, as we already deleted this product's variants)
                            $exists = \App\Models\ProductVariant::where('sku', $variant['sku'])->exists();
                            if ($exists) {
                                throw new \Exception("Mã SKU '{$variant['sku']}' đã tồn tại. Vui lòng chọn mã khác.");
                            }
                        }

                        $product->variants()->create([
                            'sku' => $variant['sku'] ?? null,
                            'price' => $variant['price'] ?? 0,
                            'stock_quantity' => $variant['stock_quantity'] ?? 0,
                            'attributes' => isset($variant['attributes']) ? $variant['attributes'] : null,
                            'image' => $variant['image'] ?? null,
                        ]);
                    }
                }
            }

            DB::commit();
            return new ProductResource($product->load(['category', 'brand', 'images', 'specs', 'variants']));
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Failed to update product: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        DB::beginTransaction();
        try {
            // Delete Thumbnail
            if ($product->thumbnail) {
                Storage::disk('public')->delete($product->thumbnail);
            }

            // Delete Images from Storage
            foreach ($product->images as $image) {
                Storage::disk('public')->delete($image->image_url);
            }
            // Images and Specs/Variants will be deleted via Cascade or SoftDelete logic in DB, 
            // but strict cleanup is good. 
            // Note: Product model uses SoftDeletes? If so, related models might need manual soft delete or DB cascade.
            // Assuming DB cascade or manual cleanup here for safety.

            $product->images()->delete();
            $product->specs()->delete();
            $product->variants()->delete();

            $product->delete();
            DB::commit();

            return response()->json(['message' => 'Product deleted successfully'], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Failed to delete product'], 500);
        }
    }
}
