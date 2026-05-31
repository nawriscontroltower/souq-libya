// في وقت التطوير: يستخدم proxy في vite.config.js إلى localhost:4000
// في الإنتاج (Vercel): يقرأ من VITE_API_URL (يُعرَّف في إعدادات Vercel)
const BASE = (import.meta.env.VITE_API_URL || "") + "/api";

async function req(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "حدث خطأ في الاتصال بالخادم");
  }
  return res.json();
}

export const api = {
  listProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return req(`/products${qs ? "?" + qs : ""}`);
  },
  getProduct: (id) => req(`/products/${id}`),
  createProduct: (data) => req("/products", { method: "POST", body: JSON.stringify(data) }),
  updateProduct: (id, data) => req(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteProduct: (id) => req(`/products/${id}`, { method: "DELETE" }),
  listCategories: () => req("/categories"),
  createOrder: (data) => req("/orders", { method: "POST", body: JSON.stringify(data) }),
  listOrders: () => req("/orders"),
  updateOrderStatus: (id, status) => req(`/orders/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
