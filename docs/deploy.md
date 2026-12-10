# نشر الديمو

ثلاثة أجزاء، كلها مجانية:

| الجزء | الخدمة |
|---|---|
| قاعدة البيانات | Neon |
| الـ API | Render |
| الواجهة | Vercel |

الخطوات كلها تقوم بها أنت، لأنها حسابات وأسرار تخصك. لا تكتب أي سر في ملف داخل الـ repo.

## قبل أن تبدأ

- Render يبني الـ API من GitHub، فيجب أن يكون الكود مرفوعًا. ارفع الفرع، أو ادمجه في `master` ثم ارفع.
- راجع `git status` قبل كل commit، حتى لا يدخل سرّ إلى الـ repo.
- في النسخة الرئيسية من المشروع ملف `backend/.env` القديم، وفيه مفاتيح حقيقية. لا تستعمل `git add .` هناك أبدًا.

## 1. قاعدة البيانات على Neon

1. أنشئ حسابًا على neon.tech، ثم مشروعًا جديدًا. أقرب منطقة إلى تونس هي Frankfurt.
2. انسخ الـ connection string. يبدأ بـ `postgresql://` وينتهي بـ `?sslmode=require`، وانسخه كما هو. الـ API يحوّله بنفسه إلى الصيغة التي يحتاجها asyncpg.

الجداول تُنشأ تلقائيًا عند أول تشغيل للـ API.

## 2. الـ API على Render

1. أنشئ حسابًا على render.com واربطه بـ GitHub.
2. اختر **New → Blueprint**، ثم اختر الـ repo والفرع. يقرأ Render ملف `render.yaml` من جذر الـ repo.
3. سيطلب Render قيمتين:
   - `DATABASE_URL`: الـ connection string من Neon.
   - `ALLOWED_ORIGINS`: عنوان موقعك على Vercel، مثل `https://your-site.vercel.app`. اكتبه دون `/` في آخره. يمكنك وضع أكثر من عنوان، تفصل بينها بفاصلة.
4. `JWT_SECRET` يولّده Render وحده، فلا تكتبه.
5. انتظر انتهاء البناء، ثم افتح `https://<اسم-الخدمة>.onrender.com/api/health`. يجب أن ترى:
   ```
   {"status":"ok"}
   ```

السيرفر المجاني ينام بعد نحو 15 دقيقة دون زيارات، وأول طلب بعدها يأخذ نحو 30 إلى 60 ثانية. صفحة التعريف توقظه في الخلفية، واللعب نفسه لا ينتظره.

## 3. الواجهة على Vercel

1. على vercel.com اختر **Add New → Project**، ثم استورد الـ repo.
2. **Root Directory:** `game`. باقي إعدادات البناء يقرؤها Vercel من `game/vercel.json`.
3. **Environment Variables:**
   - `VITE_API_URL`: عنوان Render، دون `/` في آخره.
   - `VITE_SITE_URL`: عنوان الموقع على Vercel، مثل `https://your-site.vercel.app`.
4. اضغط **Deploy**. بعدها كل push إلى `master` ينشر الموقع وحده.
5. أضف عنوان Vercel إلى `ALLOWED_ORIGINS` في Render.

الـ `rewrites` في `game/vercel.json` هي ما يجعل الروابط مثل `/play` و`/me` تعمل عند فتحها مباشرة.

**بديل دون Git (Netlify Drop):** انسخ `.env.production.example` إلى `.env.production` وضع فيه القيمتين، ثم `npm run build`، ثم اضغط `dist` بـ `C:\Windows\System32\tar.exe -a -cf site.zip -C dist .` واسحبه إلى صفحة **Deploys** على Netlify. الملف `_redirects` يقوم هناك بدور الـ `rewrites`.

## 4. فحص أخير، يُستحسن على الهاتف أيضًا

- [ ] صفحة التعريف تظهر، وزر اللغة يبدّل بين العربية والإنجليزية.
- [ ] «جرّب الآن» يفتح اللعبة على الإثنين 09:00.
- [ ] إنشاء حساب يعيدك إلى اللعبة واسمك ظاهر في الشريط العلوي.
- [ ] «ملفي» يعرض بريدك واليوم الحالي.
- [ ] الدخول من متصفح آخر يكمل الأسبوع نفسه.
- [ ] مشاركة الرابط في WhatsApp أو LinkedIn تُظهر صورة المعاينة.

## إن حدث خطأ

| ما تراه | السبب المحتمل |
|---|---|
| «لم يصل ردّ من السيرفر» عند الدخول | `VITE_API_URL` خطأ، أو السيرفر ما زال يستيقظ. انتظر دقيقة. |
| خطأ CORS في Console المتصفح | `ALLOWED_ORIGINS` لا يطابق عنوان الموقع حرفيًا، بما في ذلك `https` وعدم وجود `/` في آخره. |
| السيرفر لا يبدأ على Render | راجع الـ logs. غالبًا `DATABASE_URL` ناقص، أو `JWT_SECRET` أقصر من 32 حرفًا. |
| `/play` يعطي 404 | على Vercel: تأكد أن Root Directory هو `game` حتى يُقرأ `vercel.json`. على Netlify: ضغطت المجلد بدل محتوى `dist`. |
