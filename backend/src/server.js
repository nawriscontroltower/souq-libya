import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();

// CORS — في الإنتاج حدّد origin المسموح به (مثل رابط الواجهة على Vercel)
const allowedOrigin = process.env.CORS_ORIGIN || "*";
app.use(cors({ origin: allowedOrigin }));
app.use(express.json());

const PORT = process.env.PORT || 4000;

const toApi = (p) => ({
  id: p.id, name: p.name, description: p.description, price: Number(p.price),
  category: p.category, inStock: !!p.in_stock, minOrder: p.min_order,
  image: p.image, createdAt: p.created_at,
});

// health check (مفيد لمراقبة الاستضافة)
app.get("/api/health", (_req, res) => res.json({ ok: true, db: db.USE_PG ? "postgres" : "sqlite" }));

// ============ PRODUCTS ============
app.get("/api/products", async (req, res, next) => {
  try {
    const { q = "", category = "", inStockOnly = "" } = req.query;
    let sql = "SELECT * FROM products WHERE 1=1";
    const params = [];
    if (q) { sql += " AND (name LIKE ? OR id LIKE ?)"; params.push(`%${q}%`, `%${q}%`); }
    if (category && category !== "كل الفئات") { sql += " AND category = ?"; params.push(category); }
    if (inStockOnly === "true") sql += " AND in_stock = 1";
    sql += " ORDER BY created_at DESC";
    const { rows } = await db.query(sql, params);
    res.json(rows.map(toApi));
  } catch (e) { next(e); }
});

app.get("/api/categories", async (_req, res, next) => {
  try {
    const { rows } = await db.query("SELECT DISTINCT category FROM products ORDER BY category");
    res.json(rows.map((r) => r.category));
  } catch (e) { next(e); }
});

app.get("/api/products/:id", async (req, res, next) => {
  try {
    const { rows } = await db.query("SELECT * FROM products WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "المنتج غير موجود" });
    res.json(toApi(rows[0]));
  } catch (e) { next(e); }
});

app.post("/api/products", async (req, res, next) => {
  try {
    const { id, name, description = "", price, category, inStock = true, minOrder = 25, image = "" } = req.body;
    if (!id || !name || price == null || !category)
      return res.status(400).json({ error: "الحقول المطلوبة: id, name, price, category" });
    const { rows: exists } = await db.query("SELECT 1 FROM products WHERE id = ?", [id]);
    if (exists.length) return res.status(409).json({ error: "رمز المنتج موجود مسبقاً" });
    await db.query(`INSERT INTO products (id, name, description, price, category, in_stock, min_order, image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, description, price, category, inStock ? 1 : 0, minOrder, image]);
    const { rows } = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    res.status(201).json(toApi(rows[0]));
  } catch (e) { next(e); }
});

app.put("/api/products/:id", async (req, res, next) => {
  try {
    const { rows: existing } = await db.query("SELECT * FROM products WHERE id = ?", [req.params.id]);
    const e = existing[0];
    if (!e) return res.status(404).json({ error: "المنتج غير موجود" });
    const { name, description, price, category, inStock, minOrder, image } = req.body;
    await db.query(
      "UPDATE products SET name=?, description=?, price=?, category=?, in_stock=?, min_order=?, image=? WHERE id=?",
      [
        name ?? e.name, description ?? e.description, price ?? e.price, category ?? e.category,
        inStock == null ? e.in_stock : inStock ? 1 : 0, minOrder ?? e.min_order, image ?? e.image,
        req.params.id,
      ]
    );
    const { rows } = await db.query("SELECT * FROM products WHERE id = ?", [req.params.id]);
    res.json(toApi(rows[0]));
  } catch (err) { next(err); }
});

app.delete("/api/products/:id", async (req, res, next) => {
  try {
    const { rowCount } = await db.query("DELETE FROM products WHERE id = ?", [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: "المنتج غير موجود" });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ============ ORDERS ============
app.post("/api/orders", async (req, res, next) => {
  try {
    const { customer, phone, address = "", items } = req.body;
    if (!customer || !phone || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ error: "الاسم والهاتف وعناصر الطلب مطلوبة" });

    // نتحقّق ونحسب الإجمالي في الخادم (الأسعار من قاعدة البيانات، ليس من العميل)
    let total = 0;
    const resolved = [];
    for (const it of items) {
      const { rows } = await db.query("SELECT * FROM products WHERE id = ?", [it.productId]);
      const p = rows[0];
      if (!p) return res.status(400).json({ error: `منتج غير موجود: ${it.productId}` });
      const qty = Math.max(1, parseInt(it.quantity, 10) || 0);
      total += Number(p.price) * qty;
      resolved.push({ product_id: p.id, product_name: p.name, unit_price: Number(p.price), quantity: qty });
    }

    const orderId = await db.transaction(async ({ query, insertReturningId }) => {
      const oid = await insertReturningId(
        "INSERT INTO orders (customer, phone, address, total) VALUES (?, ?, ?, ?)",
        [customer, phone, address, total]
      );
      for (const r of resolved) {
        await query(
          "INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)",
          [oid, r.product_id, r.product_name, r.unit_price, r.quantity]
        );
      }
      return oid;
    });

    res.status(201).json({ ok: true, orderId, total });
  } catch (e) { next(e); }
});

app.get("/api/orders", async (_req, res, next) => {
  try {
    const { rows: orders } = await db.query("SELECT * FROM orders ORDER BY created_at DESC");
    const result = [];
    for (const o of orders) {
      const { rows: items } = await db.query("SELECT * FROM order_items WHERE order_id = ?", [o.id]);
      result.push({ ...o, items });
    }
    res.json(result);
  } catch (e) { next(e); }
});

app.patch("/api/orders/:id", async (req, res, next) => {
  try {
    const { status } = req.body;
    const { rowCount } = await db.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: "الطلب غير موجود" });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ============ error handler ============
app.use((err, _req, res, _next) => {
  console.error("⚠️", err);
  res.status(500).json({ error: "خطأ داخلي في الخادم" });
});

app.listen(PORT, () => console.log(`🚀 السيرفر يعمل على المنفذ ${PORT}`));
