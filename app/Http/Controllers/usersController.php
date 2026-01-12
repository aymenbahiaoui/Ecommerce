<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\usersModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class usersController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        

        if (Gate::allows('is-admin') || Gate::allows('is-responsable') ) {
            return Inertia::render('Users/Index', [
            'user' => auth()->user(),
            "users"=>User::all(),
          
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
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
       
        if (Gate::allows('is-admin') || Gate::allows('is-responsable') ) {
           return Inertia::render("Users/Show",[
            'user' => auth()->user(),
            "oneuser"=>User::find($id),
        ]);
     
        }

        abort(403, 'Unauthorized action.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        

        if (Gate::allows('is-admin') || Gate::allows('is-responsable') ) {
      
          return Inertia::render("Users/Edit",[
            'user' => auth()->user(),
            "oneuser"=>User::find($id),
        ]);
        
        }

        abort(403, 'Unauthorized action.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
    
        $request->validate([
            'name' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'role' => 'required|in:admin,responsable,user',
            'genre' => 'required|in:0,1',
            'ville' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);
    
        $user->update([
            'name' => $request->name,
            'prenom' => $request->prenom,
            'role' => $request->role,
            'genre' => $request->genre,
            'ville' => $request->ville,
            'email' => $request->email,
        ]);
    
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('users', 'public');
            $user->update(['image' => $path]);
        }
    
        return redirect()->route('utilisateur.index')->with('success', 'User updated successfully.');
    }
    

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $Utilisateur = User::findOrFail($id);
        $Utilisateur->delete();
    
        return redirect()->route('utilisateur.index')->with('success', 'Utilisateur deleted successfully');
    }
}
