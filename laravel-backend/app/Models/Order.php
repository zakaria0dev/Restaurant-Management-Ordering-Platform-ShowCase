<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id', 'customerName', 'customerPhone', 'items',
        'subtotal', 'tax', 'total', 'status',
        'paymentMethod', 'amountReceived', 'change', 'prepTimeMinutes'
    ];

    protected $casts = [
        'items' => 'array',
        'subtotal' => 'float',
        'tax' => 'float',
        'total' => 'float',
        'amountReceived' => 'float',
        'change' => 'float',
    ];
}
