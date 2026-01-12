<?php

namespace App\Http\Controllers;

use App\Models\CategorieModel;
use App\Models\ProduitModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Session;
use Inertia\Inertia;

class ProduitController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        if (Gate::allows('is-admin') || Gate::allows('is-responsable') ) {
            return Inertia::render('Produit/Index', [
            'user' => auth()->user(),
            'produits' => ProduitModel::with('categorie')->get(),
            'add' => Session::get('add') ,
            'del' => Session::get('del') ,
            'edit' => Session::get('edit') ,
        ]);
        }

        abort(403, 'Unauthorized action.');
        
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {

        if (Gate::allows('is-admin') || Gate::allows('is-responsable') ) {
            return Inertia::render('Produit/Create', [
            'user' => auth()->user(), 
            "categories"=>CategorieModel::all()
        ]);
        }

        abort(403, 'Unauthorized action.');
        
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        
        $request->validate([
            'nom' => 'required|string|max:255',
            'description' => 'nullable|string',
            'prix' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'categorie_id' => 'required|exists:categories,id',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);
        
        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('produits', 'public');
        }
        
        $produit = ProduitModel::create([
            'nom' => $request->nom,
            'description' => $request->description,
            'prix' => $request->prix,
            'stock' => $request->stock,
            'categorie_id' => $request->categorie_id,
            'image' => $imagePath,
        ]);
        Session::flash('add', 'Produit ajouté avec succès.');
        
        // return redirect()->route('produit.index')->with('add', 'Produit ajouté avec succès.');
        return redirect()->route('produit.index');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return Inertia::render('Produit/show', [
            'user' => auth()->user(), 
            "categories"=>CategorieModel::all(),
            "produit"=>ProduitModel::find($id),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {

        if (Gate::allows('is-admin') || Gate::allows('is-responsable') ) {
          return Inertia::render('Produit/Edit', [
            'user' => auth()->user(), 
            "categories"=>CategorieModel::all(),
            "produit"=>ProduitModel::find($id),
        ]);
          
        }

        abort(403, 'Unauthorized action.');
        
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
            'description' => 'nullable|string',
            'prix' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'categorie_id' => 'required|exists:categories,id',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);
    
        $produit = ProduitModel::findOrFail($id);
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('produits', 'public');
            $produit->image = $imagePath;
        }
    
        $produit->update([
            'nom' => $request->nom,
            'description' => $request->description,
            'prix' => $request->prix,
            'stock' => $request->stock,
            'categorie_id' => $request->categorie_id,
        ]);
        Session::flash('update', 'Produit mis à jour avec succès.');
    
        return redirect()->route('produit.index');
    }
    

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $category = ProduitModel::findOrFail($id);
        $category->delete();

        Session::flash('del', 'Category deleted successfully');
    
        return redirect()->route('produit.index');
    }
}
