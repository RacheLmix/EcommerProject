<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\UserAddress;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UserAddressController extends Controller
{
    public function index()
    {
        return response()->json([
            'status' => 'success',
            'data' => Auth::user()->addresses()->orderBy('is_default', 'desc')->get()
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();

        // Giới hạn 2 địa chỉ như yêu cầu mới của khách hàng 
        if ($user->addresses()->count() >= 2) {
            return response()->json([
                'status' => 'error',
                'message' => 'Bạn chỉ có thể lưu tối đa 2 địa chỉ (tương ứng với Address Line 1 và Address Line 2) để đảm bảo an toàn hệ thống.'
            ], 422);
        }

        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'address_line1' => 'required|string|max:255',
            'city' => 'required|string|max:100',
            'is_default' => 'nullable',
        ]);

        $data = $validated;
        $data['is_default'] = filter_var($request->is_default, FILTER_VALIDATE_BOOLEAN);

        if ($data['is_default']) {
            $user->addresses()->update(['is_default' => false]);
        }

        $address = $user->addresses()->create($data);

        return response()->json([
            'status' => 'success',
            'message' => 'Thêm địa chỉ thành công.',
            'data' => $address
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $address = Auth::user()->addresses()->findOrFail($id);

        $validated = $request->validate([
            'full_name' => 'sometimes|required|string|max:255',
            'phone' => 'sometimes|required|string|max:20',
            'address_line1' => 'sometimes|required|string|max:255',
            'city' => 'sometimes|required|string|max:100',
            'is_default' => 'nullable',
        ]);

        $data = $validated;
        if ($request->has('is_default')) {
            $data['is_default'] = filter_var($request->is_default, FILTER_VALIDATE_BOOLEAN);
            if ($data['is_default']) {
                Auth::user()->addresses()->where('id', '!=', $id)->update(['is_default' => false]);
            }
        }

        $address->update($data);

        return response()->json([
            'status' => 'success',
            'message' => 'Cập nhật địa chỉ thành công.',
            'data' => $address
        ]);
    }

    public function destroy($id)
    {
        $address = Auth::user()->addresses()->findOrFail($id);
        $address->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Xóa địa chỉ thành công.'
        ]);
    }
}
