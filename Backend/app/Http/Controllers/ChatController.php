<?php

namespace App\Http\Controllers;

use App\Models\ChatMessage;
use App\Models\Conversation;
use App\Events\MessageSentEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ChatController extends Controller
{
    /**
     * Send a message
     */
    public function sendMessage(Request $request)
    {
        $request->validate([
            'message' => 'required|string',
            'conversation_id' => 'nullable|exists:conversations,id'
        ]);

        $user = Auth::user();
        $conversation_id = $request->conversation_id;

        // If no conversation_id, find or create one for this user (Customer)
        if (!$conversation_id) {
            $conversation = Conversation::firstOrCreate([
                'user_id' => $user->id
            ]);
            $conversation_id = $conversation->id;
        } else {
            $conversation = Conversation::findOrFail($conversation_id);
        }

        $message = ChatMessage::create([
            'conversation_id' => $conversation_id,
            'sender_id' => $user->id,
            'message' => $request->message,
            'type' => 'text'
        ]);

        // Update last_message_at
        $conversation->update(['last_message_at' => now()]);

        // Broadcast event
        broadcast(new MessageSentEvent($message))->toOthers();

        return response()->json([
            'status' => 'success',
            'message' => $message->load('sender')
        ]);
    }

    /**
     * Get messages for a conversation
     */
    public function getMessages($conversationId = null)
    {
        $user = Auth::user();
        
        if ($conversationId) {
            $conversation = Conversation::findOrFail($conversationId);
            
            // Check authorization (Must be owner or admin)
            if ($user->role !== 'admin' && $conversation->user_id !== $user->id) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
        } else {
            // Get current user's conversation
            $conversation = Conversation::where('user_id', $user->id)->first();
            if (!$conversation) {
                return response()->json(['data' => []]);
            }
        }

        $messages = ChatMessage::where('conversation_id', $conversation->id)
            ->with('sender')
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return response()->json([
            'data' => $messages->items(), 
            'current_page' => $messages->currentPage(),
            'last_page' => $messages->lastPage(),
            'conversation_id' => $conversation->id
        ]);
    }

    /**
     * List all conversations (For Admin)
     */
    public function getConversations()
    {
        if (Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $conversations = Conversation::with(['user', 'messages' => function($q) {
            $q->latest()->limit(1);
        }])
        ->orderBy('last_message_at', 'desc')
        ->paginate(15);

        return response()->json([
            'data' => $conversations->items(),
            'current_page' => $conversations->currentPage(),
            'last_page' => $conversations->lastPage(),
        ]);
    }

    /**
     * Mark messages as read
     */
    public function markAsRead($conversationId)
    {
        ChatMessage::where('conversation_id', $conversationId)
            ->where('sender_id', '!=', Auth::id())
            ->update(['is_read' => true]);

        return response()->json(['status' => 'success']);
    }
}
