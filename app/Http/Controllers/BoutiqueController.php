<?php

namespace App\Http\Controllers;

use App\Models\ProduitModel;
use App\Models\CategorieModel;
use Inertia\Inertia;

class BoutiqueController extends Controller
{
    public function index()
    {
        return Inertia::render('Boutique/Index', [
            'produits' => ProduitModel::with('categorie')->get(),
            'categories' => CategorieModel::all()
        ]);
    }

    public function show(string $id)
    {
        $produit = ProduitModel::with('categorie')->findOrFail($id);
        return Inertia::render('Boutique/Show', [
            'produit' => $produit
        ]);
    }
}
