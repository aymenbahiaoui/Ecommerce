<?php


namespace App\Http\Controllers;

use App\Models\CategorieModel;
use App\Models\PanierModel;
use App\Models\ProduitModel;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

abstract class Controller
{
    public function dashboard()
    {
        $user = Auth::user();  
         $cartCount = Auth::check()
            ? PanierModel::where('user_id', Auth::id())
                ->where('status', 'not_paid')
                ->count()
            : 0;

        return Inertia::render('Navbar', [
            'user' => $user, 
           
            'cartCount' => $cartCount, 
        ]);
    }
}
