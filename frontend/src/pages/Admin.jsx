import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { fmtPrice } from "../context/CartContext.jsx";

const empty = { id: "", name: "", description: "", price: "", category: "المنزل والمطبخ", inStock: true, minOrder: 25, image: "" };
const STATUSES = ["جديد", "قيد التجهيز", "تم الشحن", "مكتمل", "ملغي"];

export default function Admin() {
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState("");

  const loadProducts = () => api.listProducts({}).then(setProducts);
  const loadOrders = () => api.listOrders().then(setOrders);

  useEffect(() => { loadProducts(); loadOrders(); }, []);

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };

  const save = async () => {
    try {
      const payload = { ...form, price: Number(form.price), minOrder: Number(form.minOrder) };
      if (editing) {
        await api.updateProduct(form.id, payload);
        flash("✅ تم تحديث المنتج");
      } else {
        await api.createProduct(payload);
        flash("✅ تمت إضافة المنتج");
      }
      setForm(empty); setEditing(false); loadProducts();
    } catch (e) { flash("⚠️ " + e.message); }
  };

  const edit = (p) => { setForm({ ...p, price: p.price, minOrder: p.minOrder }); setEditing(true); window.scrollTo(0, 0); };
  const del = async (id) => {
    if (!confirm("حذف هذا المنتج؟")) return;
    await api.deleteProduct(id); flash("🗑️ تم الحذف"); loadProducts();
  };
  const changeStatus = async (id, status) => { await api.updateOrderStatus(id, status); loadOrders(); };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-extrabold text-slate-800">⚙️ لوحة التحكم</h1>

      <div className="mb-6 flex gap-2">
        <button onClick={() => setTab("products")}
          className={`rounded-xl px-4 py-2 text-sm font-bold ${tab === "products" ? "bg-brand text-white" : "bg-white text-slate-600 border border-slate-200"}`}>
          المنتجات ({products.length})
        </button>
        <button onClick={() => setTab("orders")}
          className={`rounded-xl px-4 py-2 text-sm font-bold ${tab === "orders" ? "bg-brand text-white" : "bg-white text-slate-600 border border-slate-200"}`}>
          الطلبات ({orders.length})
        </button>
      </div>

      {msg && <div className="mb-4 rounded-xl bg-brand-light px-4 py-2 text-sm font-semibold text-brand">{msg}</div>}

      {tab === "products" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-1">
            <h2 className="mb-4 font-extrabold text-slate-800">{editing ? "تعديل منتج" : "إضافة منتج جديد"}</h2>
            <div className="space-y-3">
              <input placeholder="رمز المنتج (SRP-...)" value={form.id} disabled={editing} dir="ltr"
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-right text-sm disabled:bg-slate-100" />
              <input placeholder="اسم المنتج" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <textarea placeholder="الوصف" value={form.description} rows={2}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="flex gap-2">
                <input type="number" placeholder="السعر" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input type="number" placeholder="الحد الأدنى" value={form.minOrder}
                  onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <input placeholder="الفئة" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="رابط الصورة" value={form.image} dir="ltr"
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-right text-sm" />
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={form.inStock}
                  onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                  className="h-4 w-4 accent-[#6b21a8]" />
                متوفر في المخزون
              </label>
              <div className="flex gap-2">
                <button onClick={save} className="flex-1 rounded-xl bg-brand py-2.5 font-bold text-white hover:bg-brand-dark">
                  {editing ? "حفظ التعديلات" : "إضافة"}
                </button>
                {editing && (
                  <button onClick={() => { setForm(empty); setEditing(false); }}
                    className="rounded-xl border border-slate-300 px-4 font-bold text-slate-600">إلغاء</button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-2">
            {products.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <img src={p.image} alt="" className="h-14 w-14 rounded-lg object-cover" />
                <div className="flex-1">
                  <div className="text-sm font-bold text-slate-800 line-clamp-1">{p.name}</div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span dir="ltr">{p.id}</span> · <span>{p.category}</span> ·
                    <span className={p.inStock ? "text-emerald-600" : "text-rose-600"}>{p.inStock ? "متوفر" : "نافذ"}</span>
                  </div>
                </div>
                <div className="font-bold text-brand">{fmtPrice(p.price)}</div>
                <button onClick={() => edit(p)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold hover:bg-slate-200">تعديل</button>
                <button onClick={() => del(p.id)} className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100">حذف</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-3">
          {orders.length === 0 && <p className="py-12 text-center text-slate-400">لا توجد طلبات بعد</p>}
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-slate-800">طلب #{o.id}</span>
                  <span className="mr-3 text-sm text-slate-500">{o.customer} · {o.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-brand">{fmtPrice(o.total)}</span>
                  <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1 text-xs">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1 border-t border-slate-100 pt-2">
                {o.items.map((it) => (
                  <div key={it.id} className="flex justify-between text-xs text-slate-500">
                    <span>{it.product_name} × {it.quantity}</span>
                    <span>{fmtPrice(it.unit_price * it.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
