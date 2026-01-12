<?php

use App\Http\Controllers\BoutiqueController;
use App\Http\Controllers\CategorieController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PanierController;
use App\Http\Controllers\ProduitController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\usersController;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\welcome;
use App\Http\Controllers\Admin\MessageController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;




Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::get('/Home' , function(){
    return Inertia::render('Home');
});




Route::post('/post', function (Request $request) {
    $data = $request->data;

    return response()->json([
        'message' => 'Donnée reçue',
        'data' => $data
    ]);
});




Route::middleware('auth')->group(function () {
    Route::resource('paniers', PanierController::class);
    Route::post('/cart/add/{produitId}', [PanierController::class, 'addToCart']);
    Route::post('/payment/process', [PanierController::class, 'processPayment']);
});


Route::get('/dashboard', [DashboardController::class, 'dashboard'])->middleware(['auth', 'verified'])->name('dashboard');
Route::resource('/categorie', CategorieController::class);
Route::resource('/produit', ProduitController::class);
Route::resource("/utilisateur",usersController::class);
Route::resource("/boutique",BoutiqueController::class);
Route::resource("/contact",ContactController::class);
Route::get('/wishlist', [WishlistController::class, 'index'])->middleware('auth');
Route::post('/wishlist/add', [WishlistController::class, 'store'])->middleware('auth');
Route::get('/wishlist/user', [WishlistController::class, 'getUserWishlist'])->middleware('auth');
Route::delete('/wishlist/{produitId}', [WishlistController::class, 'destroy'])->middleware('auth');

// Review routes
Route::middleware('auth')->group(function () {
    Route::post('/reviews', [ReviewController::class, 'store']);
    Route::get('/reviews', [ReviewController::class, 'index']);
    Route::get('/reviews/eligibility', [ReviewController::class, 'checkEligibility']);
    Route::get('/reviews/product/{produitId}', [ReviewController::class, 'getProductReviews']);
    Route::get('/reviews/user', [ReviewController::class, 'getUserReviews']);
});

// Route::post('/contact', [ContactController::class, 'store'])->name('contact.store');


Route::get('/test-review/{produitId}', function($produitId) {
    $review = new App\Models\Review();
    $review->user_id = 1;
    $review->produit_id = $produitId;
    $review->rating = 5;
    $review->comment = 'Test review from admin';
    $review->validation = true;
    $review->save();
    
    return response()->json(['success' => true, 'message' => 'Test review added']);
});

Route::get('/validate-review/{reviewId}', function($reviewId) {
    $review = App\Models\Review::find($reviewId);
    if ($review) {
        $review->validation = true;
        $review->save();
        return response()->json(['success' => true, 'message' => 'Review validated']);
    }
    return response()->json(['success' => false, 'message' => 'Review not found']);
});

Route::get('/all-reviews/{produitId}', function($produitId) {
    $reviews = App\Models\Review::with('user')
        ->where('produit_id', $produitId)
        ->orderBy('created_at', 'desc')
        ->get();
    
    return response()->json([
        'success' => true,
        'reviews' => $reviews->map(function ($review) {
            return [
                'id' => $review->id,
                'rating' => $review->rating,
                'comment' => $review->comment,
                'validation' => $review->validation,
                'created_at' => $review->created_at,
                'user' => [
                    'name' => $review->user ? $review->user->name : 'Unknown'
                ]
            ];
        })
    ]);
});

Route::get('/test-contact', function() {
    $contact = new App\Models\ContactModel();
    $contact->name = 'Test User';
    $contact->email = 'test@example.com';
    $contact->phone = '+1234567890';
    $contact->message = 'This is a test message from admin';
    $contact->read = false;
    $contact->save();
    
    return response()->json(['success' => true, 'message' => 'Test contact message added']);
});

Route::middleware(['auth'])->group(function () {
    Route::resource('/panier', PanierController::class);
});

Route::middleware(['auth'])->group(function () {
    Route::get('/admin/messages', [MessageController::class, 'index'])->name('admin.messages');
    Route::get('/admin/messages/data', [MessageController::class, 'getMessages'])->name('admin.messages.data');
    Route::patch('/admin/messages/{id}/read', [MessageController::class, 'markAsRead'])->name('admin.messages.read');
    Route::patch('/admin/messages/{id}/unread', [MessageController::class, 'markAsUnread'])->name('admin.messages.unread');
    Route::delete('/admin/messages/{id}', [MessageController::class, 'destroy'])->name('admin.messages.delete');
});

Route::middleware(['auth', 'admin'])->prefix('admin')->group(function () {
    Route::get('/reviews', [ReviewController::class, 'adminIndex']);
    Route::delete('/reviews/{id}', [ReviewController::class, 'adminDelete']);
});

Route::resource("/",welcome::class);
require __DIR__.'/auth.php';
