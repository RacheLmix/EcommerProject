<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('products', function () {
    return true; // Public channel for product updates
});

Broadcast::channel('chat.{conversationId}', function ($user, $conversationId) {
    $conversation = \App\Models\Conversation::find($conversationId);
    if (!$conversation) return false;
    
    // Admin can access any chat, user can only access their own
    return $user->role === 'admin' || (int) $user->id === (int) $conversation->user_id;
});
