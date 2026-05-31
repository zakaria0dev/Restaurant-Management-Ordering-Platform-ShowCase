<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Bundle extends Model
{
    use HasFactory;

    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'name', 'description', 'price', 'discount_percent', 'image', 'product_ids', 'active'
    ];

    protected $casts = [
        'product_ids' => 'array',
        'price' => 'float',
        'discount_percent' => 'integer',
        'active' => 'boolean',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($bundle) {
            if (!$bundle->id) {
                $bundle->id = (string) \Illuminate\Support\Str::uuid();
            }
        });
    }
}
