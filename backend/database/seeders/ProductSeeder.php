<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'Kopi Susu Gula Aren',
                'category' => 'Kopi',
                'price' => 18000,
                'variants' => ['Ice', 'Hot'],
                'available' => true,
            ],
            [
                'name' => 'Americano',
                'category' => 'Kopi',
                'price' => 15000,
                'variants' => ['Ice', 'Hot'],
                'available' => true,
            ],
            [
                'name' => 'Caffe Latte',
                'category' => 'Kopi',
                'price' => 22000,
                'variants' => ['Ice', 'Hot'],
                'available' => true,
            ],
            [
                'name' => 'Matcha Latte',
                'category' => 'Non-Kopi',
                'price' => 25000,
                'variants' => ['Ice', 'Hot'],
                'available' => true,
            ],
            [
                'name' => 'Croissant Butter',
                'category' => 'Makanan',
                'price' => 20000,
                'variants' => [],
                'available' => true,
            ],
        ];

        foreach ($products as $product) {
            Product::firstOrCreate(
                ['name' => $product['name']],
                $product
            );
        }
    }
}
