# سوق ليبيا — متجر جملة B2B (Full-Stack)

متجر إلكتروني بالجملة للسوق الليبي، مبني بـ **React + Vite + Tailwind** للواجهة و **Node.js + Express** للخادم، يدعم **PostgreSQL** (للإنتاج) و **SQLite** (للتطوير المحلي).

## المميزات

- **كتالوج المنتجات** — بحث فوري، فلترة حسب الفئة، استبعاد المنتجات النافذة، تصميم RTL كامل.
- **صفحة تفاصيل المنتج** — وصف كامل، اختيار الكمية، حساب السعر الإجمالي مباشرة.
- **سلة المشتريات وإتمام الطلب** — تعديل الكميات، حساب الإجمالي في الخادم (آمن)، نموذج بيانات العميل.
- **لوحة التحكم** — إضافة/تعديل/حذف المنتجات، ومتابعة الطلبات وتغيير حالتها.
- **جاهز للنشر** — إعدادات Render و Vercel جاهزة (انظر `DEPLOYMENT.md`).

## التشغيل محلياً

### المتطلبات
- **Node.js 22 أو أحدث**

تحقق من النسخة:
```bash
node --version   # v22+
```

### الخادم (Backend)
```bash
cd backend
npm install
npm run seed     # مرة واحدة لإدخال البيانات الأولية
npm start        # http://localhost:4000
```

### الواجهة (Frontend) — في نافذة طرفية أخرى
```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

ثم افتح **http://localhost:5173**.

> محلياً، يستخدم الخادم SQLite تلقائياً (ملف `backend/data.db`). لا حاجة لتثبيت قاعدة بيانات منفصلة.

## النشر على الإنترنت

اتبع `DEPLOYMENT.md` خطوة بخطوة. الملخص:
1. ارفع المشروع على GitHub (انظر `GITHUB.md`).
2. انشر الخادم + PostgreSQL على [Render](https://render.com) (يقرأ `render.yaml` تلقائياً).
3. انشر الواجهة على [Vercel](https://vercel.com) (يقرأ `vercel.json` تلقائياً).

## الصفحات

| المسار | الوصف |
|--------|-------|
| `/` | الكتالوج الرئيسي |
| `/product/:id` | تفاصيل المنتج |
| `/cart` | السلة وإتمام الطلب |
| `/admin` | لوحة تحكم البائع |

## واجهة الـ API

| الطريقة | المسار | الوظيفة |
|---------|--------|---------|
| GET | `/api/health` | فحص حالة الخادم |
| GET | `/api/products?q=&category=&inStockOnly=` | قائمة المنتجات مع الفلترة |
| GET | `/api/products/:id` | منتج واحد |
| POST | `/api/products` | إضافة منتج |
| PUT | `/api/products/:id` | تعديل منتج |
| DELETE | `/api/products/:id` | حذف منتج |
| GET | `/api/categories` | قائمة الفئات |
| POST | `/api/orders` | إنشاء طلب (الإجمالي يُحسب في الخادم) |
| GET | `/api/orders` | قائمة الطلبات |
| PATCH | `/api/orders/:id` | تغيير حالة الطلب |

## هيكل المشروع

```
souq-libya/
├── README.md           ← هذا الملف
├── GITHUB.md           ← دليل رفع المشروع على GitHub
├── DEPLOYMENT.md       ← دليل النشر على الإنترنت
├── render.yaml         ← إعدادات نشر الخادم على Render
├── vercel.json         ← إعدادات نشر الواجهة على Vercel
├── .gitignore
├── backend/
│   ├── package.json
│   ├── .env.example    ← نموذج لمتغيّرات البيئة
│   └── src/
│       ├── db.js       ← طبقة قاعدة البيانات (PG + SQLite)
│       ├── seed.js     ← البيانات الأولية
│       └── server.js   ← خادم Express
└── frontend/
    ├── index.html
    ├── package.json
    ├── .env.example
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api.js
        ├── context/CartContext.jsx
        ├── components/         ← Navbar, ProductCard
        └── pages/              ← Catalog, ProductDetail, Cart, Admin
```

## ملاحظات تقنية

- **الإجمالي يُحسب في الخادم** بناءً على أسعار قاعدة البيانات — العميل لا يحدّد الإجمالي (مهم للأمان).
- **PostgreSQL في الإنتاج**: عند وجود متغيّر البيئة `DATABASE_URL`، يتحوّل الخادم تلقائياً لاستخدامه. وإلا يستخدم SQLite محلياً.
- **CORS**: في الإنتاج حدّد `CORS_ORIGIN` ليكون رابط الواجهة فقط (انظر `DEPLOYMENT.md`).
