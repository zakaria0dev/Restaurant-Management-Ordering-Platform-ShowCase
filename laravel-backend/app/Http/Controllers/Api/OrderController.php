<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Events\OrderCreated;
use App\Events\MenuUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index()
    {
        return response()->json(Order::all());
    }

    public function show($id)
    {
        return response()->json(Order::findOrFail($id));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customerName' => 'sometimes',
            'customerPhone' => 'nullable',
            'items' => 'required|array',
            'subtotal' => 'required|numeric',
            'tax' => 'required|numeric',
            'total' => 'required|numeric',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            // Check stock
            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['product']['id']);
                if ($product->stock < $item['quantity']) {
                    return response()->json(['error' => "Not enough stock for {$product->name}"], 400);
                }
            }

            // Deduct stock
            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['product']['id']);
                $product->decrement('stock', $item['quantity']);
            }

            // Generate ID (numeric incremental as per original logic)
            $maxId = Order::max('id') ?? 400;
            $newId = (string)((int)$maxId + 1);

            $order = Order::create([
                'id' => $newId,
                'customerName' => $validated['customerName'] ?? 'Valued Customer',
                'customerPhone' => $validated['customerPhone'],
                'items' => $validated['items'],
                'subtotal' => $validated['subtotal'],
                'tax' => $validated['tax'],
                'total' => $validated['total'],
                'status' => 'Waiting for Payment',
                'prepTimeMinutes' => 12
            ]);

            event(new OrderCreated($order));
            event(new MenuUpdated(Product::all()));

            return response()->json($order, 201);
        });
    }

    public function updateStatus(Request $request, $id)
    {
        $order = Order::findOrFail($id);
        $status = $request->validate(['status' => 'required'])['status'];

        $prepTime = 0;
        if ($status === 'Paid') $prepTime = 12;
        elseif ($status === 'In Preparation') $prepTime = 8;

        $order->update(['status' => $status, 'prepTimeMinutes' => $prepTime]);

        return response()->json($order);
    }

    public function updatePayment(Request $request, $id)
    {
        $order = Order::findOrFail($id);
        $validated = $request->validate([
            'paymentMethod' => 'required',
            'amountReceived' => 'required|numeric',
            'change' => 'required|numeric',
        ]);

        $order->update(array_merge($validated, [
            'status' => 'Paid',
            'prepTimeMinutes' => 12
        ]));

        return response()->json($order);
    }
}
