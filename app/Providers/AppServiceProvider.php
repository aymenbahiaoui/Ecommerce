<?php

namespace App\Providers;

use Illuminate\Support\Facades\Gate;  // Import the Gate facade
use Illuminate\Support\Facades\Session;
use Illuminate\Support\ServiceProvider;
use Inertia\Inertia;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot()
    {


        Inertia::share([
            'flash' => function () {
                return [
                    'add' => Session::get('add'),
                    'del' => Session::get('del'),
                    'edit' => Session::get('edit'),
                ];
            }
        ]);

        
        Gate::define('is-admin', function ($user) {
            return $user->role === 'admin';
        });
        Gate::define('is-responsable', function ($user) {
            return $user->role === 'responsable';
        });

        Gate::define('is-user', function ($user) {
            return $user->role === 'user';
        });
    }
}
