<?php

namespace Database\Seeders;

use App\Models\Bundle;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BundleSeeder extends Seeder
{
    public function run(): void
    {
        Bundle::create([
            'id' => (string) Str::uuid(),
            'name' => 'Midnight Burger Treat',
            'description' => 'Features our famous Double Smash Burger, Cajun Golden Fry basket, and Strawberry Lemonade drink.',
            'price' => 14.50,
            'discount_percent' => 20,
            'product_ids' => ['1', '6', '15'],
            'image' => 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
            'active' => true
        ]);

        Bundle::create([
            'id' => (string) Str::uuid(),
            'name' => 'Ultimate Fudgy Sweet Meal',
            'description' => 'Rich Double Chocolate Milkshake combined with warm gourmet fudgy brownie.',
            'price' => 7.99,
            'discount_percent' => 20,
            'product_ids' => ['17', '20'],
            'image' => 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80',
            'active' => true
        ]);
    }
}
