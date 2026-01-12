<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PanierModel extends Model
{

    protected $fillable = [
        'user_id', 'produit_id', 'status', 'quantity', 'price',
        'payment_date', 'payment_method', 'billing_address', 
        'city', 'postal_code', 'country'
    ];

    protected $table = 'paniers';

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function produit()
    {
        return $this->belongsTo(ProduitModel::class);
    }
}
