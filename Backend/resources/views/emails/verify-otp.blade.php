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
<h1 style="font-size: 24px; font-weight: 700; color: #111827; margin-bottom: 24px;">Xác thực tài khoản</h1>

Chào bạn,

Cảm ơn bạn đã đồng hành cùng **{{ config('app.name') }}**. Để bảo vệ tài khoản của bạn, vui lòng sử dụng mã bảo mật dưới đây để hoàn tất đăng ký:

<x-mail::panel>
<span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #111827;">{{ $otp }}</span>
</x-mail::panel>

<p style="font-size: 14px; color: #6b7280; margin-top: 24px;">
    * Mã này có giá trị trong vòng **10 phút**. Vì lý do bảo mật, tuyệt đối không chia sẻ mã này với bất kỳ ai.
</p>

Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email hoặc liên hệ với bộ phận hỗ trợ của chúng tôi.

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
