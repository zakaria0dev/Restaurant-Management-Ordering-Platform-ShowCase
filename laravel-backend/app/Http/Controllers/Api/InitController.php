<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Location;

class InitController extends Controller
{
    public function index()
    {
        return response()->json([
            'products' => \App\Models\Product::where('active', true)->get(),
            'categories' => \App\Models\Category::all(),
            'coupons' => \App\Models\Coupon::all(),
            'locations' => \App\Models\Location::all(),
            'bundles' => \App\Models\Bundle::where('active', true)->get(),
        ]);
    }
}
