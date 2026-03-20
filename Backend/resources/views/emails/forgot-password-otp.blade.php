<x-mail::layout>
{{-- Header --}}
@slot('header')
<x-mail::header :url="config('app.url')">
<span style="font-family: 'Inter', sans-serif; font-weight: 800; font-size: 24px; color: #111827; letter-spacing: -1px;">
    {{ config('app.name') }}
</span>
</x-mail::header>
@endslot

{{-- Body --}}
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
<div style="font-family: 'Inter', sans-serif;">
<h1 style="font-size: 24px; font-weight: 700; color: #111827; margin-bottom: 24px;">Đặt lại mật khẩu</h1>

Chào bạn,

Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn tại **{{ config('app.name') }}**. Để tiếp tục, vui lòng sử dụng mã xác thực dưới đây:

<x-mail::panel>
<span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #111827;">{{ $otp }}</span>
</x-mail::panel>

<p style="font-size: 14px; color: #6b7280; margin-top: 24px;">
    * Mã này có giá trị trong vòng **10 phút**. Nếu bạn không yêu cầu thay đổi mật khẩu, vui lòng bỏ qua email này để đảm bảo an toàn.
</p>

Trân trọng,<br>
**Đội ngũ {{ config('app.name') }}**
</div>

{{-- Footer --}}
@slot('footer')
<x-mail::footer>
© {{ date('Y') }} {{ config('app.name') }}. All rights reserved.
</x-mail::footer>
@endslot
</x-mail::layout>
