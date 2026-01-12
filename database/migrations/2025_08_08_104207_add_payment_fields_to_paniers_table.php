<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('paniers', function (Blueprint $table) {
            $table->decimal('price', 10, 2)->nullable()->after('produit_id');
            $table->integer('quantity')->default(1)->after('price');
            $table->timestamp('payment_date')->nullable()->after('status');
            $table->string('payment_method')->nullable()->after('payment_date');
            $table->text('billing_address')->nullable()->after('payment_method');
            $table->string('city')->nullable()->after('billing_address');
            $table->string('postal_code')->nullable()->after('city');
            $table->string('country')->nullable()->after('postal_code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('paniers', function (Blueprint $table) {
            $table->dropColumn([
                'price',
                'quantity',
                'payment_date',
                'payment_method',
                'billing_address',
                'city',
                'postal_code',
                'country'
            ]);
        });
    }
};
