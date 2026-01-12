<?php

namespace App\Http\Middleware;

use App\Models\PanierModel;
use App\Models\likeModel;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        
        $cartCount = 0;
        $wishlistCount = 0;
        
        if ($user) {
            // Get cart count (items in cart with status 'not_paid')
            $cartCount = PanierModel::where('user_id', $user->id)
                                   ->where('status', 'not_paid')
                                   ->count();
            
            // Get wishlist count
            $wishlistCount = likeModel::where('user_id', $user->id)->count();
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
            ],
            'cartCount' => $cartCount,
            'wishlistCount' => $wishlistCount,
        ];
    }
}
