<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\Order;
use App\Models\User;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Order>
 */
class OrderFactory extends Factory
{
    protected $model = Order::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $status = $this->faker->randomElement(['pending', 'processing', 'delivered', 'cancelled']);
        $paymentMethod = $this->faker->randomElement(['cod', 'credit_card', 'paypal']);
        $paymentStatus = $status === 'delivered' ? 'paid' : ($status === 'cancelled' ? 'failed' : 'pending');

        return [
            'user_id' => User::factory(),
            'order_number' => 'ORD-' . strtoupper(uniqid()),
            'status' => $status,
            'total_amount' => $this->faker->randomFloat(2, 50, 500),
            'shipping_fee' => $this->faker->randomFloat(2, 5, 20),
            'discount_amount' => $this->faker->randomFloat(2, 0, 50),
            'grand_total' => function (array $attributes) {
                return $attributes['total_amount'] + $attributes['shipping_fee'] - $attributes['discount_amount'];
            },
            'payment_method' => $paymentMethod,
            'payment_status' => $paymentStatus,
            'shipping_address' => [
                'name' => $this->faker->name,
                'phone' => $this->faker->phoneNumber,
                'address' => $this->faker->address,
                'city' => $this->faker->city,
                'state' => $this->faker->state,
                'country' => $this->faker->country,
                'zip_code' => $this->faker->postcode,
            ],
            'notes' => $this->faker->optional()->sentence,
        ];
    }
}
