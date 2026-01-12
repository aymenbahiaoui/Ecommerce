<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProduitModel extends Model
{
    
    protected $fillable = [
        'image',
        'nom',
        'description',
        'prix',
        'stock',
        'categorie_id',
    ];
    protected $table = 'produits';

  

    public function categorie()
    {
        return $this->belongsTo(CategorieModel::class, 'categorie_id');
    }
    
public function likes()
{
    return $this->hasMany(likeModel::class);
}

public function reviews()
{
    return $this->hasMany(Review::class);
}

}
