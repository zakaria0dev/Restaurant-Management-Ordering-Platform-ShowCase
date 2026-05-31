<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('customerName');
            $table->string('customerPhone')->nullable();
            $table->json('items'); // JSON array of products and quantities
            $table->decimal('subtotal', 10, 2);
            $table->decimal('tax', 10, 2);
            $table->decimal('total', 10, 2);
            $table->string('status')->default('Waiting for Payment');
            $table->string('paymentMethod')->nullable();
            $table->decimal('amountReceived', 10, 2)->nullable();
            $table->decimal('change', 10, 2)->nullable();
            $table->integer('prepTimeMinutes')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
