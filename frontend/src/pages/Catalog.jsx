import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import ProductCard from "../components/ProductCard.jsx";

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("كل الفئات");
  const [excludeOOS, setExcludeOOS] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.listCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      api
        .listProducts({
          q: query,
          category,
          inStockOnly: excludeOOS ? "true" : "",
        })
        .then((data) => { setProducts(data); setError(""); })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [query, category, excludeOOS]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 text-right">
        <div className="flex items-center justify-end gap-2">
          <h1 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">المنتجات</h1>
          <span className="text-2xl">📦</span>
        </div>
        <p className="mt-1 text-sm text-slate-500">اختر من بين مئات المنتجات الجاهزة للبيع في السوق الليبي</p>
      </header>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex cursor-pointer select-none items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 shadow-sm">
          <input type="checkbox" checked={excludeOOS} onChange={(e) => setExcludeOOS(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[#6b21a8]" />
          استبعاد المنتجات النافذة من المخزون
        </label>

        <div className="relative sm:w-56">
          <select value={category} onChange={(e) => setCategory(e.target.value)}
            className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pl-10 text-right text-sm text-slate-600 shadow-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            <option value="كل الفئات">الفئات</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">▾</span>
        </div>

        <div className="relative flex-1">
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث عن منتج..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-11 text-right text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-brand focus:ring-1 focus:ring-brand" />
          <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
        </div>
      </div>

      <div className="mb-4 text-sm text-slate-500">
        عدد المنتجات: <span className="font-bold text-slate-700">{products.length}</span>
      </div>

      {error && <div className="mb-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-600">{error} — تأكد أن الخادم يعمل على المنفذ 4000.</div>}

      {loading ? (
        <div className="py-20 text-center text-slate-400">جارٍ التحميل…</div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
          <span className="mb-3 text-4xl">🏷️</span>
          <p className="text-slate-500">لا توجد منتجات مطابقة لبحثك</p>
        </div>
      )}
    </div>
  );
}
