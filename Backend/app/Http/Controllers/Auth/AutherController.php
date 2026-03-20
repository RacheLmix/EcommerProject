<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use App\Mail\VerifyEmailOTP;
use App\Mail\ForgotPasswordOTP;
use App\Models\Otp;
use Carbon\Carbon;


class AutherController extends Controller
{
    public function register(RegisterRequest $request)
    {
        $validated = $request->validated();

        // Kiểm tra xem email đã tồn tại nhưng chưa kích hoạt không
        $existingUser = User::where('email', $validated['email'])->first();
        if ($existingUser && $existingUser->status === 'active') {
            return response()->json(['message' => 'Email này đã được sử dụng'], 422);
        }

        if (!$existingUser) {
            $user = User::create([
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'password' => Hash::make($validated['password']),
                'role' => 'user',
                'status' => 'pending', // Chờ kích hoạt
            ]);
        } else {
            // Cập nhật thông tin nếu user cũ chưa active
            $existingUser->update([
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'phone' => $validated['phone'],
                'password' => Hash::make($validated['password']),
            ]);
            $user = $existingUser;
        }

        // Tạo và gửi OTP
        $otpCode = rand(100000, 999999);
        Otp::updateOrCreate(
            ['email' => $user->email, 'type' => 'register'],
            [
                'otp' => $otpCode,
                'expires_at' => Carbon::now()->addMinutes(10)
            ]
        );

        Mail::to($user->email)->send(new VerifyEmailOTP($otpCode));

        return response()->json([
            'message' => 'Mã OTP đã được gửi tới email của bạn. Vui lòng kiểm tra hộp thư.',
            'email' => $user->email,
        ], 201);
    }

    public function verifyOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'otp' => 'required|string|size:6',
        ]);

        $otpRecord = Otp::where('email', $request->email)
            ->where('otp', $request->otp)
            ->where('type', 'register')
            ->where('expires_at', '>', Carbon::now())
            ->first();

        if (!$otpRecord) {
            return response()->json(['message' => 'Mã OTP không chính xác hoặc đã hết hạn'], 422);
        }

        $user = User::where('email', $request->email)->first();
        if ($user) {
            $user->status = 'active';
            $user->email_verified_at = Carbon::now();
            $user->save();
            
            // Xóa OTP sau khi dùng xong
            $otpRecord->delete();

            Auth::login($user);

            return response()->json([
                'message' => 'Xác thực thành công. Chào mừng bạn!',
                'user' => $user,
                'token' => $user->createToken('api-token')->plainTextToken,
            ]);
        }

        return response()->json(['message' => 'Không tìm thấy người dùng'], 404);
    }


    public function Login(LoginRequest $request)
    {
        $credentials = $request->validated();

        if (!Auth::attempt($credentials)) {
            return response()->json([
                'message' => 'Email hoặc mật khẩu không đúng'
            ], 401);
        }

        if (auth()->user()->status === 'banned') {
            Auth::logout();
            return response()->json([
                'message' => 'Tài khoản của bạn đã bị khóa'
            ], 403);
        }

        if (auth()->user()->status === 'pending') {
            Auth::logout();
            return response()->json([
                'message' => 'Tài khoản của bạn chưa được kích hoạt. Vui lòng xác thực OTP.',
                'require_verify' => true,
                'email' => auth()->user()->email
            ], 403);
        }

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Login success',
            'user' => auth()->user(),
            'token' => $request->user()->createToken('api-token')->plainTextToken,
        ]);
    }

    public function Logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logout success'
        ]);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => [
                'id' => $request->user()->id,
                'first_name' => $request->user()->first_name,
                'last_name' => $request->user()->last_name,
                'email' => $request->user()->email,
                'phone' => $request->user()->phone,
                'avatar' => $request->user()->avatar,
                'role' => $request->user()->role,
                'status' => $request->user()->status,
            ]
        ]);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $user = User::where('email', $request->email)->first();
        if (!$user) {
            return response()->json(['message' => 'Email không tồn tại trong hệ thống'], 404);
        }

        // Tạo và gửi OTP
        $otpCode = rand(100000, 999999);
        Otp::updateOrCreate(
            ['email' => $user->email, 'type' => 'forgot_password'],
            [
                'otp' => $otpCode,
                'expires_at' => Carbon::now()->addMinutes(10)
            ]
        );

        Mail::to($user->email)->send(new ForgotPasswordOTP($otpCode));

        return response()->json([
            'message' => 'Mã đặt lại mật khẩu đã được gửi tới email của bạn.',
            'email' => $user->email,
        ]);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'otp' => 'required|string|size:6',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $otpRecord = Otp::where('email', $request->email)
            ->where('otp', $request->otp)
            ->where('type', 'forgot_password')
            ->where('expires_at', '>', Carbon::now())
            ->first();

        if (!$otpRecord) {
            return response()->json(['message' => 'Mã OTP không chính xác hoặc đã hết hạn'], 422);
        }

        $user = User::where('email', $request->email)->first();
        if ($user) {
            $user->password = Hash::make($request->password);
            if (!$user->email_verified_at) {
                $user->email_verified_at = Carbon::now();
            }
            $user->status = 'active';
            $user->save();
            
            // Xóa OTP
            $otpRecord->delete();

            return response()->json([
                'message' => 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay bây giờ.',
            ]);
        }

        return response()->json(['message' => 'Không tìm thấy người dùng'], 404);
    }
}
