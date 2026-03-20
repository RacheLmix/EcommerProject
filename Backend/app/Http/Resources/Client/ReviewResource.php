<?php

namespace App\Http\Resources\Client;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReviewResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_name' => $this->user ? $this->user->name : 'Anonymous', // Assuming user relation exists or review has user_name
            'rating' => $this->rating,
            'review' => $this->comment,
            'product' => [
                'id' => $this->product_id,
                'name' => $this->product ? $this->product->name : 'Unknown Product',
            ],
            'created_at' => $this->created_at->format('Y-m-d H:i:s'),
        ];
    }
}
