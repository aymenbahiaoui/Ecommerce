<?php

namespace App\Http\Controllers;

use App\Models\CategorieModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class CategorieController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
{
    if (Gate::allows('is-admin') || Gate::allows('is-responsable') ) {
      return Inertia::render('Categorie/Index', [
        'user' => auth()->user(), 
        'categories' => CategorieModel::all()
    ]);
      }
      abort(403, 'Unauthorized action.');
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
        
        $request->validate([
            'nom' => 'required|string|max:255',
            'image' => 'required|image|mimes:jpg,jpeg,png,pdf|max:2048',
        ]);
    
        
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('categories', 'public');
        }
    
        
        $category = CategorieModel::create([
            'nom' => $request->nom,
            'image' => $imagePath ?? null, 
        ]);
    
        
        return redirect()->route('categorie.index');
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
      
        
        if (Gate::allows('is-admin')) {
        return Inertia::render('Categorie/Edit',[
            "cat"=>CategorieModel::find($id),
            "categories"=>CategorieModel::all(),
            'user' => auth()->user(), 
        ]);

           
          
          }
  
          abort(403, 'Unauthorized action.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        
    
        $category = CategorieModel::findOrFail($id);
        $category->nom = $request->nom;
    
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('categories', 'public');
            $category->image = $imagePath;
        }
    
        $category->update();
        return redirect()->route('categorie.index');
    }
    

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $category = CategorieModel::findOrFail($id);
        $category->delete();
    
        return redirect()->route('categorie.index')->with('success', 'Category deleted successfully');
    }
}
