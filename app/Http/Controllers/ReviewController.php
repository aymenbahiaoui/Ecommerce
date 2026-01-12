<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\PanierModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ReviewController extends Controller
{
    public function index()
    {
        $reviews = Review::with(['user', 'produit'])
            ->where('validation', true)
            ->orderBy('created_at', 'desc')
            ->take(6)
            ->get();

        return response()->json($reviews);
    }

    public function adminIndex()
    {
        $reviews = Review::with(['user', 'produit'])->get();
        return Inertia::render('review/Index', [
            'reviews' => $reviews
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'produit_id' => 'required|exists:produits,id',
            'rating' => 'required|integer|between:1,5',
            'comment' => 'required|string|min:10|max:500',
        ]);

        $hasPurchased = PanierModel::where('user_id', Auth::id())
            ->where('produit_id', $request->produit_id)
            ->where('status', 'paid')
            ->exists();

        if (!$hasPurchased) {
            return response()->json([
                'message' => 'Vous devez avoir acheté ce produit pour laisser un avis.'
            ], 403);
        }

        $existingReview = Review::where('user_id', Auth::id())
            ->where('produit_id', $request->produit_id)
            ->first();

        if ($existingReview) {
            return response()->json([
                'message' => 'Vous avez déjà laissé un avis pour ce produit.'
            ], 400);
        }

        $review = Review::create([
            'user_id' => Auth::id(),
            'produit_id' => $request->produit_id,
            'rating' => $request->rating,
            'comment' => $request->comment,
            'validation' => false,
        ]);

        return response()->json([
            'message' => 'Votre avis a été soumis avec succès et sera publié après validation.',
            'review' => $review->load(['user', 'produit'])
        ]);
    }

    public function adminDelete($id)
    {
        $review = Review::findOrFail($id);
        $review->delete();

        return response()->json(['message' => 'Avis supprimé avec succès.']);
    }
}

