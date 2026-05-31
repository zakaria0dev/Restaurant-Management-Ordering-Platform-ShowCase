<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use Illuminate\Http\Request;

class CouponController extends Controller
{
    public function index()
    {
        return response()->json(Coupon::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required',
            'discountPercent' => 'required|integer',
        ]);

        $code = strtoupper(trim($validated['code']));
        
        $coupon = Coupon::updateOrCreate(
            ['code' => $code],
            ['discountPercent' => $validated['discountPercent']]
        );

        return response()->json(Coupon::all());
    }

    public function destroy($code)
    {
        $coupon = Coupon::findOrFail($code);
        $coupon->delete();
        return response()->json(['success' => true]);
    }
}
