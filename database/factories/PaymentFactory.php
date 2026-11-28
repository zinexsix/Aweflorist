<?php

namespace Database\Factories;

use App\Enums\PaymentMethod;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'amount' => fake()->numberBetween(5, 50) * 10000,
            'paid_at' => now()->toDateString(),
            'method' => PaymentMethod::Transfer,
            'is_verified' => false,
            'verified_at' => null,
            'notes' => null,
            'recorded_by' => null,
        ];
    }
}
