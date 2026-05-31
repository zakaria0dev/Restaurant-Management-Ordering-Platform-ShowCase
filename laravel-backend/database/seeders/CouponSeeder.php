<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Coupon;

class CouponSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Coupon::create([
            'code' => 'SNAPYUM30',
            'discountPercent' => 30
        ]);

        Coupon::create([
            'code' => 'SIZZLE50',
            'discountPercent' => 50
        ]);
    }
}
