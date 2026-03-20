<?php

use App\Http\Controllers\Auth\AutherController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\BrandController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ProductReviewController;
use App\Http\Controllers\Client\ProductController as ClientProductController;
use App\Http\Controllers\Client\CategoryController as ClientCategoryController;
use App\Http\Controllers\Client\ProductReviewController as ClientReviewController;
use App\Http\Controllers\Client\OrderController as ClientOrderController;
use App\Http\Controllers\Client\WishlistController as ClientWishlistController;
use App\Http\Controllers\Client\CartController as ClientCartController;
use App\Http\Controllers\Client\UserAddressController as ClientAddressController;
use App\Http\Controllers\ChatController;


Route::post('/auth/register', [AutherController::class, 'register'])->middleware('throttle:5,1');
Route::post('/auth/verify-otp', [AutherController::class, 'verifyOtp'])->middleware('throttle:10,1');
Route::post('/auth/login', [AutherController::class, 'Login'])->middleware('throttle:5,1');
Route::post('/auth/forgot-password', [AutherController::class, 'forgotPassword'])->middleware('throttle:3,1');
Route::post('/auth/reset-password', [AutherController::class, 'resetPassword'])->middleware('throttle:5,1');


Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AutherController::class, 'Logout']);
    Route::get('/auth/me', [AutherController::class, 'me']);
});

Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/users', [UserController::class, 'index']);
    Route::get('/users/{id}', [UserController::class, 'show']);
    Route::put('/users/{id}/status', [UserController::class, 'updateStatus']);

    // Categories
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::get('/categories/{id}', [CategoryController::class, 'show']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    // Products
    Route::get('/products', [ProductController::class, 'index']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::get('/products/{id}', [ProductController::class, 'show']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);

    // Brands
    Route::get('/brands', [BrandController::class, 'index']);
    Route::post('/brands', [BrandController::class, 'store']);
    Route::get('/brands/{id}', [BrandController::class, 'show']);
    Route::put('/brands/{id}', [BrandController::class, 'update']);
    Route::delete('/brands/{id}', [BrandController::class, 'destroy']);

    // Orders
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);
    Route::put('/orders/{id}/status', [OrderController::class, 'updateStatus']);

    // Product Reviews
    Route::get('/reviews', [ProductReviewController::class, 'index']);
    Route::get('/reviews/{id}', [ProductReviewController::class, 'show']);
});

// Client Routes
Route::prefix('client')->group(function () {
    // Products
    Route::get('/products', [ClientProductController::class, 'index']);
    Route::get('/products/{id}', [ClientProductController::class, 'show']);

    // Categories
    Route::get('/categories', [ClientCategoryController::class, 'index']);
    Route::get('/categories/{slug}', [ClientCategoryController::class, 'show']);

    // Public Reviews
    Route::get('/products/{productId}/reviews', [ClientReviewController::class, 'index']);

    // Protected Routes
    Route::middleware(['auth:sanctum', 'role:user,admin'])->group(function () {
        // Reviews
        Route::get('/user-reviews', [ClientReviewController::class, 'userReviews']);
        Route::post('/products/{productId}/reviews', [ClientReviewController::class, 'store']);

        // Orders
        Route::get('/orders', [ClientOrderController::class, 'index']);
        Route::get('/orders/{id}', [ClientOrderController::class, 'show']);
        Route::post('/orders', [ClientOrderController::class, 'store']);

        // Wishlist
        Route::get('/wishlist', [ClientWishlistController::class, 'index']);
        Route::post('/wishlist', [ClientWishlistController::class, 'store']);
        Route::delete('/wishlist/{id}', [ClientWishlistController::class, 'destroy']);

        // Cart
        Route::get('/cart', [ClientCartController::class, 'index']);
        Route::post('/cart', [ClientCartController::class, 'store']);
        Route::put('/cart/{id}', [ClientCartController::class, 'update']);
        Route::delete('/cart/{id}', [ClientCartController::class, 'destroy']);

        // Addresses
        Route::get('/addresses', [ClientAddressController::class, 'index']);
        Route::post('/addresses', [ClientAddressController::class, 'store']);
        Route::put('/addresses/{id}', [ClientAddressController::class, 'update']);
        Route::delete('/addresses/{id}', [ClientAddressController::class, 'destroy']);

        // Chat
        Route::get('/chat/messages', [ChatController::class, 'getMessages']);
        Route::get('/chat/messages/{conversationId}', [ChatController::class, 'getMessages']);
        Route::post('/chat/send', [ChatController::class, 'sendMessage']);
        Route::put('/chat/read/{conversationId}', [ChatController::class, 'markAsRead']);
        Route::get('/chat/conversations', [ChatController::class, 'getConversations']);
    });
});

