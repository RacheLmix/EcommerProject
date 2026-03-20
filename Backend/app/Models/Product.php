<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected static function booted()
    {
        static::creating(function ($product) {
            $product->slug = Str::slug($product->name) . '-' . Str::random(6);
        });

        static::updating(function ($product) {
            if ($product->isDirty('name')) {
                $product->slug = Str::slug($product->name) . '-' . Str::random(6);
            }
        });

        static::saving(function ($product) {
            if ($product->stock_quantity <= 0) {
                $product->status = 'out_of_stock';
            } elseif ($product->stock_quantity > 0 && $product->status === 'out_of_stock') {
                $product->status = 'active';
            }
        });
    }

    protected $fillable = [
        'name',
        'slug',
        'sku',
        'price',
        'sale_price',
        'stock_quantity',
        'brand_id',
        'category_id',
        'thumbnail',
        'short_description',
        'description',
        'status',
        'is_featured',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'sale_price' => 'decimal:2',
        'is_featured' => 'boolean',
    ];

    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order', 'asc');
    }

    public function specs()
    {
        return $this->hasMany(ProductSpec::class);
    }

    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }
}
