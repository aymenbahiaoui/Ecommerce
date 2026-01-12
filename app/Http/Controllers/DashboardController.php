<?php

namespace App\Http\Controllers;

use App\Models\CategorieModel;
use App\Models\ProduitModel;
use App\Models\PanierModel;
use App\Models\User;
use App\Models\likeModel;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function dashboard()
    {
        $user = Auth::user();  

        $categories = CategorieModel::latest()->take(4)->get();
        $produits = ProduitModel::latest()->take(4)->get();

        $cartCount = Auth::check()
            ? PanierModel::where('user_id', Auth::id())
                ->where('status', 'not_paid')
                ->count()
            : 0;

        if ($user->role === 'admin' || $user->role === 'responsable') {
            $totalUsers = User::count();
            $totalProducts = ProduitModel::count();
            $totalCategories = CategorieModel::count();
            $totalOrders = PanierModel::where('status', 'paid')->count();
            $totalWishlist = likeModel::count();
            $pendingOrders = PanierModel::where('status', 'not_paid')->count();

            $totalRevenue = 0;
            $monthlyRevenue = 0;
            
            $paidOrders = PanierModel::with('produit')
                ->where('status', 'paid')
                ->get();
            
            foreach ($paidOrders as $order) {
                if ($order->produit) {
                    $totalRevenue += $order->produit->prix;
                    
                    if ($order->created_at->month === Carbon::now()->month) {
                        $monthlyRevenue += $order->produit->prix;
                    }
                }
            }

            $recentOrders = PanierModel::with(['user', 'produit'])
                ->where('status', 'paid')
                ->latest()
                ->take(5)
                ->get();

            $topProducts = PanierModel::select('produit_id', DB::raw('count(*) as total_sales'))
                ->where('status', 'paid')
                ->with('produit')
                ->groupBy('produit_id')
                ->orderBy('total_sales', 'desc')
                ->take(5)
                ->get();

            $monthlySales = [];
            for ($i = 5; $i >= 0; $i--) {
                $month = Carbon::now()->subMonths($i);
                $monthOrders = PanierModel::with('produit')
                    ->where('status', 'paid')
                    ->whereYear('created_at', $month->year)
                    ->whereMonth('created_at', $month->month)
                    ->get();
                
                $monthSales = 0;
                foreach ($monthOrders as $order) {
                    if ($order->produit) {
                        $monthSales += $order->produit->prix;
                    }
                }
                
                $monthlySales[] = [
                    'month' => $month->format('M'),
                    'sales' => $monthSales
                ];
            }

            $categoryStats = CategorieModel::withCount('produits')->get();

            $userRegistrations = [];
            for ($i = 6; $i >= 0; $i--) {
                $date = Carbon::now()->subDays($i);
                $count = User::whereDate('created_at', $date)->count();
                
                $userRegistrations[] = [
                    'date' => $date->format('D'),
                    'users' => $count
                ];
            }

            return Inertia::render('Dashboard', [
                'user' => $user, 
                'categories' => $categories,
                'produits' => $produits,
                'cartCount' => $cartCount,
                'isAdmin' => true,
                'stats' => [
                    'totalUsers' => $totalUsers,
                    'totalProducts' => $totalProducts,
                    'totalCategories' => $totalCategories,
                    'totalOrders' => $totalOrders,
                    'totalWishlist' => $totalWishlist,
                    'pendingOrders' => $pendingOrders,
                    'totalRevenue' => $totalRevenue,
                    'monthlyRevenue' => $monthlyRevenue,
                ],
                'recentOrders' => $recentOrders,
                'topProducts' => $topProducts,
                'monthlySales' => $monthlySales,
                'categoryStats' => $categoryStats,
                'userRegistrations' => $userRegistrations,
            ]);
        }

        return Inertia::render('Dashboard', [
            'user' => $user, 
            'categories' => $categories,
            'produits' => $produits,
            'cartCount' => $cartCount,
            'isAdmin' => false,
        ]);
    }
}
