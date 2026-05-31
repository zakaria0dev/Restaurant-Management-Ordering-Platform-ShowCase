<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\CouponController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\InitController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\BundleController;

// Public Routes
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/menu', [ProductController::class, 'index']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/coupons', [CouponController::class, 'index']);
Route::get('/locations', [LocationController::class, 'index']);
Route::get('/bundles', [BundleController::class, 'index']);
Route::get('/init', [InitController::class, 'index']);
Route::get('/events', [EventController::class, 'stream']);
Route::post('/orders', [OrderController::class, 'store']); // Customers can order
Route::get('/orders/{id}', [OrderController::class, 'show']); // Generic tracking

// Protected Routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/staff', [AuthController::class, 'staff']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Products (Admin/Staff only for mutations)
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);

    // Categories index is now public, keeping mutations protected
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    // Orders index/status/payment are protected (for staff)
    Route::get('/orders', [OrderController::class, 'index']);
    Route::put('/orders/{id}/status', [OrderController::class, 'updateStatus']);
    Route::put('/orders/{id}/payment', [OrderController::class, 'updatePayment']);

    // Coupons
    Route::post('/coupons', [CouponController::class, 'store']);
    Route::delete('/coupons/{code}', [CouponController::class, 'destroy']);

    // Locations
    Route::apiResource('locations', LocationController::class);
    Route::apiResource('bundles', BundleController::class);
});
