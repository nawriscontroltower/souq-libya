import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useCart, fmtPrice } from "../context/CartContext.jsx";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(25);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getProduct(id)
      .then((p) => { setProduct(p); setQty(p.minOrder); })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="mx-auto max-w-3xl p-8 text-center text-rose-600">{error}</div>;
  if (!product) return <div className="p-8 text-center text-slate-400">جارٍ التحميل…</div>;

  const addToCart = () => {
    addItem(product, Math.max(product.minOrder, qty));
    navigate("/cart");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link to="/" className="mb-4 inline-block text-sm text-brand hover:underline">→ العودة للمنتجات</Link>
      <div className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-xl bg-slate-50">
          <img src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
          <span className="absolute right-4 top-4 rounded-lg bg-brand px-4 py-1.5 font-bold text-white shadow">
            {fmtPrice(product.price)}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            🔍 {product.category}
          </span>
          <h1 className="mb-3 text-2xl font-extrabold leading-relaxed text-slate-800">{product.name}</h1>
          <div className="mb-4 flex items-center gap-3">
            <span dir="ltr" className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{product.id}</span>
            <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${product.inStock ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
              {product.inStock ? "متوفر" : "نافذ من المخزون"}
            </span>
          </div>
          <p className="mb-6 leading-loose text-slate-600">{product.description || "لا يوجد وصف."}</p>

          <div className="mt-auto rounded-xl bg-brand-light p-4">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-sm text-slate-500">السعر للوحدة</span>
              <span className="text-2xl font-extrabold text-brand">{fmtPrice(product.price)}</span>
            </div>
            <div className="mb-3 text-xs text-slate-500">الحد الأدنى للطلب: {product.minOrder} قطعة</div>

            {product.inStock ? (
              <>
                <div className="mb-3 flex items-center gap-2">
                  <label className="text-sm text-slate-600">الكمية:</label>
                  <input type="number" min={product.minOrder} value={qty}
                    onChange={(e) => setQty(parseInt(e.target.value) || product.minOrder)}
                    className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-center" />
                  <span className="text-sm font-bold text-brand">= {fmtPrice(product.price * Math.max(product.minOrder, qty))}</span>
                </div>
                <button onClick={addToCart} className="w-full rounded-xl bg-brand py-3 font-bold text-white hover:bg-brand-dark">
                  أضف للسلة وتابع للطلب
                </button>
              </>
            ) : (
              <button disabled className="w-full cursor-not-allowed rounded-xl bg-slate-200 py-3 font-bold text-slate-400">
                غير متوفر حالياً
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
