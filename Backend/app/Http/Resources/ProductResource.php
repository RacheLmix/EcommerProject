<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'price' => (float) $this->price,
            'sale_price' => $this->sale_price ? (float) $this->sale_price : null,
            'stock_quantity' => $this->stock_quantity,
            'category_id' => $this->category_id,
            'category_name' => $this->category ? $this->category->name : null,
            'brand_id' => $this->brand_id,
            'brand_name' => $this->brand ? $this->brand->name : null,
            'thumbnail_url' => $this->thumbnail ? (str_starts_with($this->thumbnail, 'http') ? $this->thumbnail : asset('storage/' . $this->thumbnail)) : null,
            'images' => $this->images->map(function ($image) {
                return [
                    'id' => $image->id,
                    'url' => str_starts_with($image->image_url, 'http') ? $image->image_url : asset('storage/' . $image->image_url),
                    'is_primary' => $image->is_primary,
                ];
            }),
            'specs' => $this->specs->map(function ($spec) {
                return [
                    'name' => $spec->name,
                    'value' => $spec->value,
                ];
            }),
            'variants' => $this->variants->map(function ($variant) {
                return [
                    'id' => $variant->id,
                    'sku' => $variant->sku,
                    'price' => (float) $variant->price,
                    'stock_quantity' => $variant->stock_quantity,
                    'attributes' => $variant->attributes,
                    'image' => $variant->image,
                ];
            }),
            'short_description' => $this->short_description,
            'description' => $this->description,
            'status' => $this->status,
            'is_featured' => $this->is_featured,
            'created_at' => $this->created_at->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at->format('Y-m-d H:i:s'),
        ];
    }
}
