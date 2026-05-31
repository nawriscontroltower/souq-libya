import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart, fmtPrice } from "../context/CartContext.jsx";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [copied, setCopied] = useState(false);
  const [added, setAdded] = useState(false);

  const copyId = (e) => {
    e.preventDefault();
    navigator.clipboard?.writeText(product.id).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const add = (e) => {
    e.preventDefault();
    addItem(product, product.minOrder);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative bg-slate-50">
        <div className="aspect-[4/3] w-full overflow-hidden">
          <img src={product.image} alt={product.name} loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        </div>
        <span className="absolute right-3 top-3 rounded-lg bg-brand px-3 py-1 text-sm font-bold text-white shadow-md">
          {fmtPrice(product.price)}
        </span>
        {!product.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
            <span className="rounded-lg bg-rose-600 px-4 py-1.5 text-sm font-bold text-white shadow">نفذ من المخزون</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            🔍 {product.category}
          </span>
        </div>
        <h3 className="mb-3 line-clamp-2 min-h-[2.75rem] text-[15px] font-bold leading-relaxed text-slate-800">
          {product.name}
        </h3>
        <div className="mb-4 flex items-center justify-between gap-2">
          <button onClick={copyId} title="نسخ الرمز"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200">
            <span dir="ltr">{product.id}</span>
            <span>{copied ? "✓" : "⧉"}</span>
          </button>
          <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
            product.inStock ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
            {product.inStock ? "متوفر" : "نافذ"}
          </span>
        </div>
        <div className="mt-auto rounded-xl bg-brand-light p-3 text-center">
          <div className="text-lg font-extrabold text-brand">{fmtPrice(product.price)}</div>
          <div className="text-xs text-slate-500">للوحدة</div>
          <div className="mt-1 text-xs text-slate-500">الحد الأدنى: {product.minOrder} قطع</div>
        </div>
        {product.inStock && (
          <button onClick={add}
            className={`mt-3 w-full rounded-xl py-2 text-sm font-bold text-white transition-colors ${
              added ? "bg-emerald-600" : "bg-brand hover:bg-brand-dark"}`}>
            {added ? "✓ أُضيف للسلة" : "أضف للسلة"}
          </button>
        )}
      </div>
    </Link>
  );
}
