import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function Navbar() {
  const { count } = useCart();
  const { pathname } = useLocation();
  const linkCls = (p) =>
    `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
      pathname === p ? "bg-brand text-white" : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-lg text-white">🛒</span>
          <span className="text-lg font-extrabold text-slate-800">سوق ليبيا</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <Link to="/" className={linkCls("/")}>المنتجات</Link>
          <Link to="/admin" className={linkCls("/admin")}>لوحة التحكم</Link>
          <Link to="/cart" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100">
            <span className="text-xl">🧺</span>
            {count > 0 && (
              <span className="absolute -left-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
