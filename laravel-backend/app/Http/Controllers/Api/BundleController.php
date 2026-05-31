<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bundle;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BundleController extends Controller
{
    public function index()
    {
        return response()->json(Bundle::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|numeric',
            'discount_percent' => 'required|integer',
            'product_ids' => 'required|array',
            'image' => 'nullable|string',
            'active' => 'boolean'
        ]);

        $bundle = Bundle::create(array_merge($validated, [
            'id' => (string) Str::uuid()
        ]));

        return response()->json($bundle, 201);
    }

    public function update(Request $request, $id)
    {
        $bundle = Bundle::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'sometimes|required|numeric',
            'discount_percent' => 'sometimes|required|integer',
            'product_ids' => 'sometimes|required|array',
            'image' => 'nullable|string',
            'active' => 'boolean'
        ]);

        $bundle->update($validated);

        return response()->json($bundle);
    }

    public function destroy($id)
    {
        $bundle = Bundle::findOrFail($id);
        $bundle->delete();

        return response()->json(null, 204);
    }
}
