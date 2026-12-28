<?php

namespace App\Models;

use Database\Factories\CategoryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug', 'description', 'price', 'price_from'])]
class Category extends Model
{
    /** @use HasFactory<CategoryFactory> */
    use HasFactory;

    /**
     * Harga kategori menentukan harga produknya. Saat harga kategori diubah,
     * semua produknya ikut berubah; harga di pesanan lama tetap (snapshot order_items).
     */
    protected static function booted(): void
    {
        static::updated(function (Category $category): void {
            if ($category->price !== null && $category->wasChanged(['price', 'price_from'])) {
                $category->products()->update([
                    'price' => $category->price,
                    'price_from' => $category->price_from,
                ]);
            }
        });
    }

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'price_from' => 'boolean',
        ];
    }

    /**
     * Urut dari harga termurah; kategori tanpa harga (Premium) di akhir.
     *
     * @param  Builder<Category>  $query
     */
    #[Scope]
    protected function byPrice(Builder $query): void
    {
        $query->orderByRaw('price is null')->orderBy('price')->orderBy('price_from')->orderBy('name');
    }

    /**
     * @return HasMany<Product, $this>
     */
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
