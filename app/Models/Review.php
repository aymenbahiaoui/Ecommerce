<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'produit_id',
        'rating',
        'comment',
    ];

    /**
     * Each review belongs to one user.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Each review belongs to one product.
     */
    public function produit()
    {
        return $this->belongsTo(ProduitModel::class);
    }
}
