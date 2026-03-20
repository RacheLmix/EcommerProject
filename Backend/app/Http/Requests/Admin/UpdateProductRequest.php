<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        $id = $this->route('id');
        $productId = $id;

        return [
            'name' => 'required|string|max:255|unique:products,name,' . $productId,
            'sku' => 'nullable|string|max:100|unique:products,sku,' . $productId,
            'price' => 'required|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0|lt:price',
            'stock_quantity' => 'required|integer|min:0',
            'category_id' => 'required|exists:categories,id',
            'brand_id' => 'nullable|exists:brands,id',
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'status' => 'required|in:active,inactive,out_of_stock,draft',
            'is_featured' => 'boolean',
            'thumbnail' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'images.*' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',


            'specs' => 'nullable|array',
            'specs.*.name' => 'required_with:specs|string|max:255',
            'specs.*.value' => 'required_with:specs|string|max:255',


            'variants' => 'nullable|array',
            'variants.*.sku' => 'nullable|string|max:100',
            'variants.*.price' => 'required_with:variants|numeric|min:0',
            'variants.*.stock_quantity' => 'required_with:variants|integer|min:0',
            'variants.*.attributes' => 'nullable',
        ];
    }

    protected function prepareForValidation()
    {
        if ($this->has('specs') && is_string($this->specs)) {
            $this->merge([
                'specs' => json_decode($this->specs, true),
            ]);
        }

        if ($this->has('variants') && is_string($this->variants)) {
            $this->merge([
                'variants' => json_decode($this->variants, true),
            ]);
        }

        if ($this->has('deleted_images') && is_string($this->deleted_images)) {
            $this->merge([
                'deleted_images' => json_decode($this->deleted_images, true),
            ]);
        }
    }
}
