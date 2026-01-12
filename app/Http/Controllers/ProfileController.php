<?php
namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
            'user' => $request->user(),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    // public function update(ProfileUpdateRequest $request): RedirectResponse
    // {
    //     $user = $request->user();

       
    //     if ($request->hasFile('image')) {
     
    //       $photo = time().'_'.$request->image->extension();
    //       $request->image->storeAs('users',$photo);
           
    //         $user->image = $photo;
    //     }

       
    //     $user->fill($request->validated());

       
    //     if ($request->user()->isDirty('email')) {
    //         $user->email_verified_at = null;
    //     }

       
    //     $user->save();

    //     return Redirect::route('profile.edit')->with('status', 'Profile updated successfully!');
    // }

    public function update(ProfileUpdateRequest $request): RedirectResponse
{
    $user = $request->user();

    if ($request->hasFile('image')) {
        if ($user->image) {
            Storage::delete('users/' . $user->image);
        }

        $photo = time() . '.' . $request->image->extension();
        $request->image->storeAs('public/users', $photo);

        $user->image = $photo;
    }

    $user->fill($request->validated());

    if ($user->isDirty('email')) {
        $user->email_verified_at = null;
    }

    $user->save();

    return Redirect::route('profile.edit')->with('status', 'Profile updated successfully!');
}

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

       
        Auth::logout();

       
        $user->delete();

       
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
