<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class likeModel extends Model
{
    protected $table = "likes";
    protected $fillable = ["user_id","produit_id"];

    public function user()
{
    return $this->belongsTo(User::class);
}

public function produit()
{
    return $this->belongsTo(ProduitModel::class);
}

}
