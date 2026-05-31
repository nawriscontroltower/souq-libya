import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useCart, fmtPrice } from "../context/CartContext.jsx";

export default function Cart() {
  const { items, setQty, removeItem, clear, total } = useCart();
  const [form, setForm] = useState({ customer: "", phone: "", address: "" });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!form.customer || !form.phone) { setError("الرجاء إدخال اسم المتجر ورقم الهاتف."); return; }
    setSubmitting(true); setError("");
    try {
      const res = await api.createOrder({
        ...form,
        items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
      });
      setDone(res); clear();
    } catch (e) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8">
          <div className="mb-3 text-5xl">✅</div>
          <h2 className="mb-2 text-xl font-extrabold text-emerald-700">تم استلام طلبك بنجاح!</h2>
          <p className="text-emerald-600">رقم الطلب: <b>#{done.orderId}</b></p>
          <p className="mt-1 text-emerald-600">الإجمالي: <b>{fmtPrice(done.total)}</b></p>
          <Link to="/" className="mt-6 inline-block rounded-xl bg-brand px-6 py-2.5 font-bold text-white hover:bg-brand-dark">
            متابعة التسوق
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-extrabold text-slate-800">🧺 سلة المشتريات</h1>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
          <p className="mb-4 text-slate-500">السلة فارغة</p>
          <Link to="/" className="rounded-xl bg-brand px-6 py-2.5 font-bold text-white hover:bg-brand-dark">تصفح المنتجات</Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {items.map((i) => (
              <div key={i.id} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3">
                <img src={i.image} alt={i.name} className="h-20 w-20 rounded-lg object-cover" />
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-slate-800 line-clamp-1">{i.name}</h3>
                  <span dir="ltr" className="text-xs text-slate-400">{i.id}</span>
                  <div className="mt-1 text-sm font-bold text-brand">{fmtPrice(i.price)} / للوحدة</div>
                </div>
                <input type="number" min={1} value={i.quantity}
                  onChange={(e) => setQty(i.id, parseInt(e.target.value) || 1)}
                  className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 text-center" />
                <div className="w-24 text-left font-bold text-slate-700">{fmtPrice(i.price * i.quantity)}</div>
                <button onClick={() => removeItem(i.id)} className="text-rose-500 hover:text-rose-700" title="حذف">✕</button>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 font-extrabold text-slate-800">بيانات الطلب</h2>
              <div className="space-y-3">
                <input placeholder="اسم المتجر / التاجر" value={form.customer}
                  onChange={(e) => setForm({ ...form, customer: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="رقم الهاتف" value={form.phone} dir="ltr"
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-right text-sm" />
                <textarea placeholder="العنوان (اختياري)" value={form.address} rows={2}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="rounded-2xl bg-brand-light p-5">
              <div className="mb-3 flex justify-between text-lg">
                <span className="font-semibold text-slate-600">الإجمالي</span>
                <span className="font-extrabold text-brand">{fmtPrice(total)}</span>
              </div>
              {error && <div className="mb-3 rounded-lg bg-rose-50 p-2 text-xs text-rose-600">{error}</div>}
              <button onClick={submit} disabled={submitting}
                className="w-full rounded-xl bg-brand py-3 font-bold text-white hover:bg-brand-dark disabled:opacity-60">
                {submitting ? "جارٍ الإرسال…" : "إتمام الطلب"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
