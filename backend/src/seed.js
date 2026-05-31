import db from "./db.js";

const products = [
  { id: "SRP-111114", name: "مجموعة أدوات طبخ فاخرة بمقابض خشبية 🌿", description: "مجموعة كاملة من أدوات الطبخ السيليكون بمقابض خشبية أنيقة، مقاومة للحرارة العالية وآمنة على أواني التيفال.", price: 33.0, category: "المنزل والمطبخ", in_stock: 1, min_order: 25, image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80&auto=format&fit=crop" },
  { id: "SRP-111113", name: "فرشاة كهربائية ماجيك 5 في 1 للتنظيف ⚡🧽", description: "فرشاة تنظيف كهربائية لاسلكية قابلة للشحن مع 5 رؤوس مختلفة لتنظيف الحمام والمطبخ والأرضيات.", price: 17.0, category: "المنزل والمطبخ", in_stock: 1, min_order: 25, image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&q=80&auto=format&fit=crop" },
  { id: "SRP-111112", name: "موزع ماء بسيط 5 لتر بصنبور 💧", description: "حامل موزع مياه معدني متين يناسب قوارير 5 لتر مع صنبور سهل الاستخدام. مثالي للمكاتب والمنازل.", price: 12.0, category: "المنزل والمطبخ", in_stock: 1, min_order: 25, image: "https://images.unsplash.com/photo-1616118132534-381148898bb4?w=800&q=80&auto=format&fit=crop" },
  { id: "SRP-111111", name: "صندوق غداء كهربائي ثلاثي الأقسام 1.5 لتر 🍱", description: "صندوق غداء كهربائي بثلاثة أقسام منفصلة يسخّن الطعام أثناء التنقل. سعة 1.5 لتر مع ملعقة وحقيبة حمل.", price: 75.0, category: "المنزل والمطبخ", in_stock: 1, min_order: 25, image: "https://images.unsplash.com/photo-1593759608136-45eb2d50f211?w=800&q=80&auto=format&fit=crop" },
  { id: "SRP-111110", name: "خلاط يدوي كهربائي متعدد السرعات 🥤", description: "خلاط يدوي قوي بسرعات متعددة لتحضير العصائر والصلصات والحساء بسهولة.", price: 45.0, category: "الأجهزة الكهربائية", in_stock: 0, min_order: 25, image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80&auto=format&fit=crop" },
  { id: "SRP-111109", name: "مجموعة أكواب زجاجية أنيقة 6 قطع 🥂", description: "طقم من 6 أكواب زجاجية شفافة عالية الجودة مناسبة للعصائر والمشروبات الباردة.", price: 28.0, category: "المنزل والمطبخ", in_stock: 1, min_order: 25, image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80&auto=format&fit=crop" },
  { id: "SRP-111108", name: "مكنسة لاسلكية محمولة للسيارة والمنزل 🚗", description: "مكنسة كهربائية لاسلكية محمولة قوية الشفط، مثالية لتنظيف السيارة والأماكن الضيقة.", price: 60.0, category: "الأجهزة الكهربائية", in_stock: 0, min_order: 25, image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&q=80&auto=format&fit=crop" },
  { id: "SRP-111107", name: "طقم سكاكين مطبخ احترافي بحامل 🔪", description: "طقم سكاكين مطبخ من الستانلس ستيل مع حامل خشبي أنيق. حاد ومتين لكل احتياجات المطبخ.", price: 52.0, category: "المنزل والمطبخ", in_stock: 1, min_order: 25, image: "https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&q=80&auto=format&fit=crop" },
];

const upsertSQL = db.USE_PG
  ? `INSERT INTO products (id, name, description, price, category, in_stock, min_order, image)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name, description = EXCLUDED.description, price = EXCLUDED.price,
       category = EXCLUDED.category, in_stock = EXCLUDED.in_stock,
       min_order = EXCLUDED.min_order, image = EXCLUDED.image`
  : `INSERT OR REPLACE INTO products (id, name, description, price, category, in_stock, min_order, image)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

for (const r of products) {
  await db.query(upsertSQL, [r.id, r.name, r.description, r.price, r.category, r.in_stock, r.min_order, r.image]);
}
console.log(`✅ تم إدخال ${products.length} منتج في قاعدة البيانات.`);
process.exit(0);
