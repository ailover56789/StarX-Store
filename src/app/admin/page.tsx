"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  duration: string;
  price: number;
  original_price: number;
  badge: string;
  accent_color: string;
  in_stock: number;
}

interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string;
  items_json: string;
  total_amount: number;
  payment_method: string;
  payment_ref: string;
  status: string;
  delivery_note: string;
  created_at: string;
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState<"orders" | "products">("orders");

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  // New / Edit product form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("OTT");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("1 Month");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [badge, setBadge] = useState("");
  const [accentColor, setAccentColor] = useState("#6366f1");

  async function loadData() {
    setLoading(true);
    try {
      const [ordRes, prodRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/products"),
      ]);
      if (ordRes.status === 401) {
        setAuthed(false);
        setLoading(false);
        return;
      }
      const ordData = await ordRes.json();
      const prodData = await prodRes.json();
      setOrders(ordData.orders || []);
      setProducts(prodData.products || []);
      setAuthed(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setAuthError("Wrong password. Default is starxadmin123");
      return;
    }
    setAuthed(true);
    loadData();
  }

  async function updateOrderStatus(id: number, status: string) {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadData();
  }

  function startEdit(p: Product) {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setDescription(p.description);
    setDuration(p.duration);
    setPrice(String(p.price));
    setOriginalPrice(String(p.original_price));
    setBadge(p.badge || "");
    setAccentColor(p.accent_color || "#6366f1");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setCategory("OTT");
    setDescription("");
    setDuration("1 Month");
    setPrice("");
    setOriginalPrice("");
    setBadge("");
    setAccentColor("#6366f1");
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name,
      category,
      description,
      duration,
      price: Number(price),
      original_price: Number(originalPrice),
      badge,
      accent_color: accentColor,
    };

    const res = editingId
      ? await fetch(`/api/products/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      resetForm();
      loadData();
    }
  }

  async function toggleStock(product: Product) {
    await fetch(`/api/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ in_stock: product.in_stock ? 0 : 1 }),
    });
    loadData();
  }

  async function deleteProduct(id: number) {
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    loadData();
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
          <div className="text-center mb-6">
            <h1 className="text-xl font-extrabold text-white">StarX Store Admin</h1>
            <p className="text-xs text-slate-400 mt-1">
              Enter admin password to manage orders &amp; products
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin Password"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
            {authError && <p className="text-xs text-red-400">{authError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              Login
            </button>
          </form>
          <div className="mt-4 text-center">
            <Link href="/" className="text-xs text-indigo-400 hover:underline">
              &larr; Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total_amount, 0);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-lg font-extrabold text-white">StarX Store &bull; Admin Panel</h1>
          <Link
            href="/"
            className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            View Storefront
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Total Revenue</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">₹{totalRevenue}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Total Orders</p>
            <p className="text-2xl font-extrabold text-white mt-1">{orders.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Pending Orders</p>
            <p className="text-2xl font-extrabold text-amber-400 mt-1">{pendingOrders}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Active Products</p>
            <p className="text-2xl font-extrabold text-indigo-400 mt-1">
              {products.filter((p) => p.in_stock).length}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-800 pb-3">
          <button
            onClick={() => setTab("orders")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer ${
              tab === "orders" ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-400"
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setTab("products")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer ${
              tab === "products" ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-400"
            }`}
          >
            Products ({products.length})
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : tab === "orders" ? (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-slate-400">No orders yet.</p>
            ) : (
              orders.map((order) => {
                const items = JSON.parse(order.items_json || "[]") as Array<{
                  name: string;
                  duration: string;
                  quantity: number;
                  price: number;
                }>;
                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-indigo-400">
                          {order.order_code}
                        </span>
                        <span className="text-xs rounded-full px-2.5 py-0.5 bg-slate-800 text-slate-300 uppercase">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white">
                        {order.customer_name} &bull; {order.customer_whatsapp} &bull;{" "}
                        {order.customer_email}
                      </p>
                      <p className="text-xs text-slate-400">
                        {items.map((i) => `${i.name} (${i.duration}) x${i.quantity}`).join(", ")}
                      </p>
                      <p className="text-xs text-slate-500">
                        Payment: {order.payment_method} {order.payment_ref ? `(${order.payment_ref})` : ""} &bull; Total: ₹{order.total_amount}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs font-semibold text-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Add / Edit Product Form */}
            <form
              onSubmit={handleSaveProduct}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3 h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">
                  {editingId ? "Edit Subscription" : "Add New Subscription"}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Product Name (e.g. Netflix 4K)"
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                >
                  <option value="OTT">OTT</option>
                  <option value="Music">Music</option>
                  <option value="AI & Tools">AI & Tools</option>
                  <option value="Gaming">Gaming</option>
                  <option value="VPN & Security">VPN & Security</option>
                </select>
                <input
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Duration (1 Month)"
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                />
              </div>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description..."
                rows={2}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Sale Price (₹)"
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                />
                <input
                  required
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="MRP (₹)"
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Badge (Best Seller)"
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                />
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-9 w-full rounded-xl bg-slate-950 border border-slate-800 p-1"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 text-sm font-bold text-white cursor-pointer"
              >
                {editingId ? "Save Changes" : "Add Product"}
              </button>
            </form>

            {/* Product List */}
            <div className="lg:col-span-2 space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {p.name}{" "}
                      <span className="text-xs font-normal text-slate-400">({p.duration})</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      {p.category} &bull; ₹{p.price} (MRP ₹{p.original_price})
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => startEdit(p)}
                      className="rounded-lg bg-indigo-500/20 text-indigo-300 px-3 py-1.5 text-xs font-semibold hover:bg-indigo-500/30 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => toggleStock(p)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        p.in_stock
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {p.in_stock ? "In Stock" : "Out of Stock"}
                    </button>
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="rounded-lg bg-red-500/15 text-red-400 px-3 py-1.5 text-xs font-semibold hover:bg-red-500/25 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
