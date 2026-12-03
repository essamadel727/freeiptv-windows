# Free IPTV — نسخة ويندوز

## البناء على GitHub (مجاناً)
1. اعمل مستودع **جديد ومنفصل** (مثلاً `freeiptv-windows`) وخليه Public. مهم: ماتحطهوش في نفس مستودع الأندرويد.
2. ارفع محتويات هذا المجلد (package.json, main.js, preload.js, index.html, README) وكمان مجلد `.github` (لو ما اترفعش أنشئ الملف `.github/workflows/build.yml` يدوياً).
3. تبويب Actions → "Build Windows" → Run workflow (10 دقايق تقريباً).
4. من Releases نزّل:
   - `Free IPTV Setup 7.0.x.exe` = مثبّت (بيتحدّث تلقائياً).
   - `Free IPTV 7.0.x.exe` = نسخة محمولة (Portable) تشتغل بدون تثبيت.
5. لو ظهرت رسالة SmartScreen: More info ← Run anyway (الملف مش موقّع رقمياً).

## ملاحظات
- مفيش قيود CORS: التطبيق بيتصل بأي سيرفر IPTV.
- التحميلات في `Downloads\FreeIPTV` وبتكمل لوحدها لو اتقطعت.
- التحديث التلقائي: كل 6 ساعات، ويتثبت عند قفل التطبيق (نسخة المثبّت فقط).
- لتحديث الواجهة: استبدل `index.html` وارفعه.
