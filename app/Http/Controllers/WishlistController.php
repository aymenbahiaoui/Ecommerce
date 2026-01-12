<?php

namespace App\Http\Controllers;

use App\Models\likeModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class WishlistController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        if (!$user) {
            return redirect()->route('login');
        }

        $wishlistItems = likeModel::with(['produit', 'user'])
                                 ->where('user_id', $user->id)
                                 ->get();

        return Inertia::render('Wishlist/Index', [
            'wishlistItems' => $wishlistItems,
        ]);
    }
 
    public function store(Request $request)
    {
        $request->validate([
            'produit_id' => 'required|exists:produits,id',
        ]);

        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Utilisateur non connecté'], 401);
        }

        $existingLike = likeModel::where('user_id', $user->id)
                                ->where('produit_id', $request->produit_id)
                                ->first();

        if ($existingLike) {
            $existingLike->delete();
            return response()->json([
                'message' => 'Retiré de la wishlist',
                'action' => 'removed'
            ]);
        } else {
            likeModel::create([
                'user_id' => $user->id,
                'produit_id' => $request->produit_id,
            ]);
            
            return response()->json([
                'message' => 'Ajouté à la wishlist',
                'action' => 'added'
            ]);
        }
    }

    public function getUserWishlist()
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json([], 401);
        }

        $wishlistItems = likeModel::where('user_id', $user->id)
                                 ->pluck('produit_id')
                                 ->toArray();

        return response()->json($wishlistItems);
    }

    public function destroy($produitId)
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Utilisateur non connecté'], 401);
        }

        $like = likeModel::where('user_id', $user->id)
                        ->where('produit_id', $produitId)
                        ->first();

        if ($like) {
            $like->delete();
            return response()->json(['message' => 'Retiré de la wishlist']);
        }

        return response()->json(['message' => 'Item non trouvé'], 404);
    }
}
