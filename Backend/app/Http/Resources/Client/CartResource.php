<?php

namespace App\Http\Resources\Client;

use Illuminate\Http\Resources\Json\JsonResource;

class CartResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array
     */
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'total_items' => $this->whenLoaded('items', function () {
                return $this->items->sum('quantity');
            }, 0),
            'items' => CartItemResource::collection($this->whenLoaded('items')),
        ];
    }
}