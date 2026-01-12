<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactModel;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MessageController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Messages');
    }

    public function getMessages()
    {
        $messages = ContactModel::orderBy('created_at', 'desc')->get();
        
        return response()->json([
            'success' => true,
            'messages' => $messages
        ]);
    }

    public function markAsRead($id)
    {
        $message = ContactModel::findOrFail($id);
        $message->update(['read' => true]);
        
        return response()->json([
            'success' => true,
            'message' => 'Message marked as read'
        ]);
    }

    public function markAsUnread($id)
    {
        $message = ContactModel::findOrFail($id);
        $message->update(['read' => false]);
        
        return response()->json([
            'success' => true,
            'message' => 'Message marked as unread'
        ]);
    }

    public function destroy($id)
    {
        $message = ContactModel::findOrFail($id);
        $message->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Message deleted successfully'
        ]);
    }
}
