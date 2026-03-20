<?php

namespace App\Http\Resources\Client;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'price' => (float) $this->price,
            'sale_price' => $this->sale_price ? (float) $this->sale_price : null,
            'thumbnail' => $this->thumbnail ? (str_starts_with($this->thumbnail, 'http') ? $this->thumbnail : url('storage/' . $this->thumbnail)) : null,
            'short_description' => $this->short_description,
            'description' => $this->description,
            'stock_quantity' => $this->stock_quantity,
            'status' => $this->status,
            'is_featured' => $this->is_featured,
            'brand' => $this->whenLoaded('brand', function () {
                return [
                    'id' => $this->brand->id,
                    'name' => $this->brand->name,
                    'logo' => $this->brand->logo ? (str_starts_with($this->brand->logo, 'http') ? $this->brand->logo : url('storage/' . $this->brand->logo)) : null,
                ];
            }),
            'category' => $this->whenLoaded('category', function () {
                return [
                    'id' => $this->category->id,
                    'name' => $this->category->name,
                    'slug' => $this->category->slug,
                ];
            }),
            'images' => $this->whenLoaded('images', function () {
                return $this->images->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'url' => str_starts_with($image->image_url, 'http') ? $image->image_url : url('storage/' . $image->image_url),
                        'sort_order' => $image->sort_order,
                    ];
                });
            }),
            'specs' => $this->whenLoaded('specs', function () {
                return $this->specs->map(function ($spec) {
                    return [
                        'name' => $spec->name,
                        'value' => $spec->value,
                    ];
                });
            }),
            'variants' => $this->whenLoaded('variants', function () {
                return $this->variants->map(function ($variant) {
                    return [
                        'id' => $variant->id,
                        'sku' => $variant->sku,
                        'price' => (float) $variant->price,
                        'stock_quantity' => $variant->stock_quantity,
                        'attributes' => $variant->attributes,
                        'image' => $variant->image ? url('storage/' . $variant->image) : null,
                    ];
                });
            }),
        ];
    }
}
