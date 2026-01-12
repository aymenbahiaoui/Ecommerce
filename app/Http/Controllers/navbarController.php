<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\PanierModel;
use Illuminate\Support\Facades\Auth;

class NavbarController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        $cartCount = 0;
        $wishlistCount = 0;

        if (Auth::check()) {
            $cartCount = PanierModel::where('user_id', Auth::id())
                                   ->where('status', 'not_paid')
                                   ->count();
      
        }

        return Inertia::render('Navbar', [
            'user' => $user,
            'cartCount' => $cartCount,
            'wishlistCount' => $wishlistCount,
        ]);
    }
}