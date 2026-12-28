<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Event;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Katalog asli AweFlorist: foto dan harga dari Google Drive pemilik (10 Nov 2026).
 *
 * Sumber datanya satu file: resources/js/data/catalog.json (dipakai juga oleh
 * build statis Vercel). Kategori dikelompokkan berdasarkan harga; acara hanya
 * "Wisuda" dan "Other Occasion".
 *
 * Seeder ini aman dijalankan berulang. Produk, kategori, dan acara buatan admin
 * (yang tidak ada di catalog.json) tidak dihapus. Riwayat pesanan tetap utuh
 * karena nama dan harga produk disimpan sebagai snapshot.
 */
class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $data = self::data();

        DB::transaction(function () use ($data): void {
            foreach ($data['categories'] as $category) {
                Category::updateOrCreate(['slug' => $category['slug']], [
                    'name' => $category['name'],
                    'description' => $category['description'],
                    'price' => $category['price'],
                    'price_from' => $category['priceFrom'],
                ]);
            }

            foreach ($data['occasions'] as $occasion) {
                Event::updateOrCreate(['slug' => $occasion['slug']], $occasion);
            }

            $categoryIds = Category::pluck('id', 'slug');
            $eventIds = Event::pluck('id', 'slug');

            foreach ($data['products'] as $item) {
                // Nama hanya diisi saat produk baru, supaya nama yang diganti admin tidak tertimpa.
                $product = Product::firstOrNew(['slug' => $item['slug']]);
                $product->name = $product->exists ? $product->name : $item['name'];
                $product->fill([
                    'category_id' => $categoryIds[$item['category']],
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'price_from' => $item['priceFrom'],
                    'image_path' => $item['image'],
                    'is_featured' => $item['featured'],
                    'is_active' => true,
                ])->save();

                $product->events()->sync($eventIds->only($item['occasions'])->all());
            }

            // Kategori rentang harga lama (sebelum revisi kategori harga tetap) dihapus bila sudah kosong.
            Category::query()
                ->whereIn('slug', ['harga-di-bawah-50rb', 'harga-50rb-75rb', 'harga-80rb-100rb', 'harga-di-atas-100rb'])
                ->whereDoesntHave('products')
                ->delete();
        });
    }

    /**
     * @return array{
     *     categories: list<array{slug: string, name: string, description: string, price: int|null, priceFrom: bool}>,
     *     occasions: list<array{slug: string, name: string, description: string}>,
     *     products: list<array{slug: string, name: string, category: string, occasions: list<string>, description: string, price: int|null, priceFrom: bool, image: string, featured: bool}>
     * }
     */
    public static function data(): array
    {
        $path = resource_path('js/data/catalog.json');
        $data = json_decode((string) file_get_contents($path), true);

        if (! is_array($data) || ! isset($data['categories'], $data['occasions'], $data['products'])) {
            throw new RuntimeException("Data katalog tidak valid: {$path}");
        }

        unset($data['_catatan']);

        return $data;
    }
}
