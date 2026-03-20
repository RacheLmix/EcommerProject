<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Hash;
class UserController extends Controller
{
    /**
     * Danh sách người dùng
     */
    public function index(Request $request)
    {
        $query = User::query()
            ->select('id', 'first_name', 'last_name', 'avatar', 'email', 'phone', 'role', 'status', 'created_at');

        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->orderByDesc('created_at')
            ->paginate(5);

        return response()->json($users);
    }

    /**
     * Xem chi tiết người dùng
     */
    public function show($id)
    {
        $user = User::select(
            'id',
            'first_name',
            'last_name',
            'email',
            'phone',
            'role',
            'status',
            'avatar',
            'created_at'
        )
            ->findOrFail($id);

        return response()->json($user);
    }

    /**
     * Chỉ cập nhật trạng thái người dùng
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => [
                'required',
                Rule::in(['active', 'inactive', 'banned']),
            ],
        ]);

        $user = User::findOrFail($id);

        // Không cho admin tự khóa chính mình (optional nhưng nên có)
        if ($request->user()->id === $user->id) {
            return response()->json([
                'message' => 'Không thể thay đổi trạng thái của chính bạn'
            ], 403);
        }

        $user->status = $request->status;
        $user->save();

        return response()->json([
            'message' => 'Cập nhật trạng thái thành công',
            'status' => $user->status,
        ]);
    }
}
