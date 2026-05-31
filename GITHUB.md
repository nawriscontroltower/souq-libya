# رفع المشروع على GitHub

المشروع جاهز للرفع على GitHub. يحتوي على `.gitignore` يستبعد تلقائياً `node_modules` وقاعدة البيانات وملفات البناء، فلن ترفع شيئاً بالخطأ.

## الخطوات

### 1) أنشئ مستودعاً (Repository) على GitHub
- ادخل على github.com → زر **New** (أو **+** في الأعلى) → **New repository**.
- اختر اسماً، مثلاً `souq-libya`.
- **لا** تضع علامة على "Add README" أو "Add .gitignore" (موجودة عندك بالفعل).
- اضغط **Create repository**. انسخ رابط المستودع الذي يظهر (مثل `https://github.com/USERNAME/souq-libya.git`).

### 2) ارفع الكود من جهازك
افتح الطرفية (Terminal) داخل مجلد المشروع ونفّذ:

```bash
git init
git add .
git commit -m "أول إصدار: متجر سوق ليبيا B2B"
git branch -M main
git remote add origin https://github.com/USERNAME/souq-libya.git
git push -u origin main
```

> استبدل `USERNAME` باسم حسابك. عند الطلب، أدخل اسم المستخدم وكلمة المرور (أو Personal Access Token إن كان مطلوباً).

### 3) أي تغيير لاحق
بعد أول رفع، أي تعديل ترفعه بثلاثة أوامر فقط:

```bash
git add .
git commit -m "وصف التغيير"
git push
```

## ملاحظات مهمة

- **`node_modules` لا يُرفع** — هذا طبيعي وصحيح. من ينزّل المشروع يشغّل `npm install` ليعيد تثبيتها (مذكور في README).
- **`data.db` لا يُرفع** — قاعدة البيانات محلية. من ينزّل المشروع يشغّل `npm run seed` لإنشائها بالبيانات الأولية.
- لو غيّرت أسرار/مفاتيح مستقبلاً، ضعها في ملف `.env` (مُستبعَد بالفعل في `.gitignore`)، ولا ترفعها أبداً.

## للتشغيل على الإنترنت لاحقاً (اختياري)

GitHub يخزّن الكود فقط ولا يشغّله. لتشغيل المتجر على الإنترنت تحتاج منصة استضافة:
- **الواجهة (frontend):** Vercel أو Netlify — تربطها بمستودع GitHub فتنشر تلقائياً مع كل `push`.
- **الخادم (backend):** Render أو Railway — لتشغيل Node باستمرار.
- **ملاحظة:** على منصات الاستضافة، قاعدة بيانات SQLite (ملف) قد لا تبقى ثابتة بين عمليات النشر. للإنتاج الجاد يُفضّل التحويل إلى PostgreSQL (متاحة مجاناً على Render)، وهو تعديل في ملف `backend/src/db.js` فقط.
