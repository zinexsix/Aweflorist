<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderItem>
 */
class OrderItemFactory extends Factory
{
    public function configure(): static
    {
        return $this->afterCreating(function (OrderItem $item): void {
            $order = $item->order;

            // Total kosong berarti harga dikonfirmasi lewat WhatsApp; jangan ditimpa.
            if ($order->total_amount === null) {
                return;
            }

            $subtotals = $order->items()->pluck('subtotal');

            $order->update([
                'total_amount' => $subtotals->contains(null) ? null : $subtotals->sum(),
            ]);
        });
    }

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'product_id' => Product::factory(),
            'product_name_snapshot' => 'Buket '.fake()->word().' '.fake()->word(),
            'unit_price_snapshot' => fake()->numberBetween(3, 50) * 10000,
            'quantity' => fake()->numberBetween(1, 5),
            'subtotal' => fn (array $attributes) => $attributes['unit_price_snapshot'] === null
                ? null
                : $attributes['unit_price_snapshot'] * $attributes['quantity'],
        ];
    }
}
