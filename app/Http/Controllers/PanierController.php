<?php

namespace App\Http\Controllers;

use App\Models\PanierModel;
use App\Models\ProduitModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class PanierController extends Controller
{
    /**
     * Display a listing of the resource.
     */
     public function addToCart($produitId)
     {
         $user = Auth::user();
     
         $existingPanier = PanierModel::where('user_id', $user->id)
                             ->where('produit_id', $produitId)
                             ->where('status', 'not_paid')
                             ->first();
     
         if ($existingPanier) {
             return response()->json([
                 'success' => false,
                 'message' => 'Produit déjà dans le panier.'
             ], 400);
         }
     
         $produit = ProduitModel::findOrFail($produitId);
     
         if ($produit->stock <= 0) {
             return response()->json([
                 'success' => false,
                 'message' => 'Ce produit n\'est plus en stock.'
             ], 400);
         }
     
         PanierModel::create([
             'user_id' => $user->id,
             'quantity' => 1,
             'price' => $produit->prix,
             'produit_id' => $produitId,
             'status' => 'not_paid',
         ]);
     
         return response()->json([
             'success' => true,
             'message' => 'Produit ajouté au panier avec succès!'
         ]);
     }
     
     public function index()
     {

        if(Gate::allows('is-admin') || Gate::allows('is-responsable') ){

            $paniers = PanierModel::with(['user', 'produit'])->get();
        }else{

            $paniers = PanierModel::with(['user', 'produit'])->where('user_id', Auth::id())->get();
        }

        return Inertia::render('Panier/Index', [
            'paniers' => $paniers,
            "user" => Auth::user()
        ]);
        
     }

     public function processPayment(Request $request)
     {
        $cardNumber = str_replace(' ', '', $request->card_number);
        
        $request->validate([
            'card_number' => 'required|string',
            'card_holder' => 'required|string|max:255',
            'expiry_month' => 'required|integer|between:1,12',
            'expiry_year' => 'required|integer|min:' . date('Y'),
            'cvv' => 'required|string|min:3|max:4',
            'billing_address' => 'required|string|max:500',
            'city' => 'required|string|max:255',
            'postal_code' => 'required|string|max:10',
            'country' => 'required|string|max:255',
        ]);

        if (strlen($cardNumber) !== 16 || !ctype_digit($cardNumber)) {
            return response()->json([
                'success' => false,
                'message' => 'Le numéro de carte doit contenir exactement 16 chiffres.'
            ], 400);
        }

         try {
             $cartItems = PanierModel::with('produit')
                 ->where('user_id', Auth::id())
                 ->where('status', 'not_paid')
                 ->get();

             if ($cartItems->isEmpty()) {
                 return response()->json([
                     'success' => false,
                     'message' => 'Aucun article dans le panier'
                 ], 400);
             }

             $total = $cartItems->sum(function($item) {
                 $itemPrice = $item->produit ? $item->produit->prix : 0;
                 $quantity = $item->quantity ?: 1;
                 return $itemPrice * $quantity;
             });

             $paymentSuccess = $this->simulatePayment($request->all());

             if ($paymentSuccess) {
                 foreach ($cartItems as $item) {
                     $item->update([
                         'status' => 'paid',
                         'payment_date' => now(),
                         'payment_method' => $request->payment_method ?: 'credit_card',
                         'billing_address' => $request->billing_address,
                         'city' => $request->city,
                         'postal_code' => $request->postal_code,
                         'country' => $request->country,
                     ]);

                     if ($item->produit) {
                         $newStock = $item->produit->stock - ($item->quantity ?: 1);
                         $item->produit->update(['stock' => max(0, $newStock)]);
                     }
                 }

                 return response()->json([
                     'success' => true,
                     'message' => 'Paiement traité avec succès! Votre commande a été confirmée.',
                     'total' => $total,
                     'order_count' => $cartItems->count()
                 ]);
             } else {
                 return response()->json([
                     'success' => false,
                     'message' => 'Échec du paiement. Veuillez vérifier vos informations.'
                 ], 400);
             }

         } catch (\Exception $e) {
             return response()->json([
                 'success' => false,
                 'message' => 'Une erreur est survenue lors du traitement du paiement.'
             ], 500);
         }
     }

     private function simulatePayment($paymentData)
     {
         $successRate = 0.95;
         if (empty($paymentData['card_number']) || 
             empty($paymentData['card_holder']) || 
             empty($paymentData['cvv'])) {
             return false;
         }

         usleep(500000);

         return rand(1, 100) <= ($successRate * 100);
     }
     

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $panier = PanierModel::findOrFail($id);
        
        if ($panier->user_id !== Auth::id()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }
        
        if ($panier->status === 'paid') {
            return response()->json(['message' => 'Impossible de modifier un article payé'], 400);
        }
        
        $request->validate([
            'quantity' => 'required|integer|min:1|max:99'
        ]);

        $oldQuantity = $panier->quantity;
        $newQuantity = $request->quantity;
        $quantityDifference = $newQuantity - $oldQuantity;

        $produit = ProduitModel::find($panier->produit_id);
        if (!$produit) {
            return response()->json(['message' => 'Produit non trouvé'], 404);
        }

        if ($quantityDifference > 0 && $produit->stock < $quantityDifference) {
            return response()->json([
                'success' => false,
                'message' => 'Stock insuffisant. Stock disponible: ' . $produit->stock
            ], 400);
        }

        $panier->update([
            'quantity' => $newQuantity
        ]);

        $produit->update([
            'stock' => $produit->stock - $quantityDifference
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Quantité mise à jour avec succès',
            'quantity' => $panier->quantity,
            'stock' => $produit->stock
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $panier = PanierModel::findOrFail($id);
        
        if ($panier->user_id !== Auth::id()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }
        
        if ($panier->status === 'paid') {
            return response()->json(['message' => 'Impossible de supprimer un article payé'], 400);
        }
        
        $panier->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Article supprimé du panier avec succès'
        ]);
    }
}
