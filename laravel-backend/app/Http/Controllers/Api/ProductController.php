<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Events\MenuUpdated;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index()
    {
        return response()->json(Product::with('category')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|unique:products',
            'name' => 'required',
            'description' => 'nullable',
            'price' => 'required|numeric',
            'category_id' => 'required|exists:categories,id',
            'image' => 'nullable',
            'stock' => 'integer',
            'low_stock_threshold' => 'integer',
            'active' => 'boolean'
        ]);

        if (isset($validated['category'])) {
            $validated['category_id'] = $validated['category'];
        }

        $product = Product::create($validated);
        
        event(new MenuUpdated(Product::all()));

        return response()->json($product, 201);
    }

    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        
        $validated = $request->validate([
            'name' => 'sometimes|required',
            'description' => 'nullable',
            'price' => 'sometimes|required|numeric',
            'category_id' => 'sometimes|required|exists:categories,id',
            'image' => 'nullable',
            'stock' => 'integer',
            'low_stock_threshold' => 'integer',
            'active' => 'boolean'
        ]);

        $product->update($validated);
        
        event(new MenuUpdated(Product::all()));

        return response()->json($product);
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);
        $product->delete();
        
        event(new MenuUpdated(Product::all()));

        return response()->json(['success' => true]);
    }
}
