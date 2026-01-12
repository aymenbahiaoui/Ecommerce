<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CategorieModel extends Model
{
    protected $fillable = [
        'image',
        'nom',
    ];
    protected $table = "categories"; 

    public function produits()
    {
        return $this->hasMany(ProduitModel::class, 'categorie_id');
    }
}
