"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";

interface Product {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  duration: string;
  price: number;
  original_price: number;
  badge: string;
  accent_color: string;
  in_stock: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

// StarX Store WhatsApp number (with country code, no + or spaces)
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919832268495";

function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

const CATEGORY_CARDS = [
  {
    key: "All",
    label: "All Plans",
    colors: ["#52a424", "#0ea5e9", "#e50914"],
    letters: ["S", "X", "★"],
  },
  {
    key: "AI & Tools",
    label: "AI Tools",
    colors: ["#111827", "#4f46e5", "#d97706", "#0f172a"],
    letters: ["G", "✦", "C", "A"],
  },
  {
    key: "OTT",
    label: "OTT Platforms",
    colors: ["#000000", "#00a8e1", "#1f80e0", "#ff0000"],
    letters: ["N", "P", "H", "Y"],
  },
  {
    key: "Music",
    label: "Music",
    colors: ["#1db954", "#ff0000"],
    letters: ["S", "M"],
  },
  {
    key: "Gaming",
    label: "Gaming",
    colors: ["#107c10", "#2563eb"],
    letters: ["X", "G"],
  },
  {
    key: "VPN & Security",
    label: "VPN & Security",
    colors: ["#4687ff", "#0f172a"],
    letters: ["N", "🛡"],
  },
];

const FEED_TABS = ["Latest Publish", "Bundles", "Trusted Hosts"] as const;

export default function StorefrontPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [activeTab, setActiveTab] = useState<(typeof FEED_TABS)[number]>("Latest Publish");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Checkout form state
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [paymentRef, setPaymentRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<{
    order_code: string;
    total_amount: number;
    summary: string;
  } | null>(null);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      const matchCategory = category === "All" || p.category === category;
      const matchSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      return matchCategory && matchSearch;
    });

    if (activeTab === "Bundles") {
      list = list.filter((p) => p.duration.includes("Year") || p.duration.includes("6"));
    }
    return list;
  }, [products, category, search, activeTab]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setCartOpen(true);
  }

  function updateQty(productId: number, delta: number) {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setOrderError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_whatsapp: customerWhatsapp,
          payment_method: paymentMethod,
          payment_ref: paymentRef,
          total_amount: cartTotal,
          items: cart.map((i) => ({
            id: i.product.id,
            name: i.product.name,
            duration: i.product.duration,
            price: i.product.price,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderError(data.error || "Order failed. Please try again.");
      } else {
        const summary = cart
          .map(
            (i) =>
              `• ${i.product.name} (${i.product.duration}) x${i.quantity} = ₹${i.product.price * i.quantity}`
          )
          .join("\n");
        setOrderSuccess({
          order_code: data.order.order_code,
          total_amount: data.order.total_amount,
          summary,
        });
        setCart([]);
        setCustomerName("");
        setCustomerEmail("");
        setCustomerWhatsapp("");
        setPaymentRef("");
      }
    } catch {
      setOrderError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#1f2937] flex flex-col pb-20">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto max-w-3xl px-4 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <button
            onClick={() => {
              setCategory("All");
              setSearch("");
            }}
            className="text-left leading-none cursor-pointer"
          >
            <div className="text-[20px] font-black tracking-tight text-[#52a424] leading-[0.95]">
              StarX
              <br />
              Store
            </div>
            <span className="text-[11px] font-medium text-gray-500">Subscriptions</span>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            <a
              href={buildWhatsAppUrl("Hi StarX Store! I want to check available subscriptions.")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-[#f6f8fc] px-3 py-1.5 text-xs font-bold text-gray-800 hover:bg-gray-100 transition"
            >
              <span className="text-base leading-none">💬</span>
              <span>WhatsApp</span>
            </a>

            <Link
              href="/admin"
              title="Admin Panel"
              className="h-9 w-9 rounded-full bg-[#2e5a47] text-white font-bold text-sm flex items-center justify-center shadow-sm hover:opacity-90 transition"
            >
              S
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl w-full px-4 pt-4 space-y-5 flex-1">
        {/* Category Horizontal Strip (netbond.in style overlapping circles) */}
        <div className="flex items-start gap-3 overflow-x-auto pb-1">
          {CATEGORY_CARDS.map((cat) => {
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setCategory(cat.key)}
                className="flex flex-col items-center shrink-0 gap-1.5 cursor-pointer group"
              >
                <span
                  className={`text-xs font-medium transition ${
                    active ? "text-[#52a424] font-bold" : "text-gray-500 group-hover:text-gray-800"
                  }`}
                >
                  {cat.label}
                </span>
                <div
                  className={`flex items-center -space-x-2.5 px-3 py-1.5 rounded-full border transition ${
                    active
                      ? "bg-[#eef7e8] border-[#52a424] shadow-sm"
                      : "bg-[#f8f9fb] border-gray-200 hover:border-gray-300"
                  }`}
                >
                  {cat.letters.map((letter, idx) => (
                    <span
                      key={idx}
                      className="h-8 w-8 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-extrabold shadow-xs"
                      style={{ backgroundColor: cat.colors[idx] }}
                    >
                      {letter}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Rounded Search Bar */}
        <div className="relative flex items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any subscription here!"
            className="w-full rounded-full bg-[#f3f4f6] border border-gray-200 pl-5 pr-14 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#52a424] focus:bg-white transition"
          />
          <button
            type="button"
            aria-label="Search"
            className="absolute right-1.5 h-10 w-10 rounded-full bg-[#52a424] hover:bg-[#46901d] text-white flex items-center justify-center shadow-sm transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m20 20-3.5-3.5" />
            </svg>
          </button>
        </div>

        {/* Orders Placed Stats Banner */}
        <div className="text-center space-y-2 py-1">
          <h2 className="text-base font-bold text-[#52a424]">
            Our Orders Placed Successfully
          </h2>
          <div className="flex items-center justify-center gap-3 text-xs sm:text-sm text-gray-600">
            <span>
              Yesterday : <strong className="text-gray-900">129</strong>
            </span>
            <span className="text-gray-300">|</span>
            <span>
              Today : <strong className="text-gray-900">93</strong>
            </span>
            <span className="text-gray-300">|</span>
            <span>
              Till Date : <strong className="text-gray-900">62346</strong>
            </span>
          </div>
        </div>

        {/* Segmented Tabs */}
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center rounded-full border border-gray-200 bg-white p-1 shadow-xs">
            {FEED_TABS.map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  activeTab === t
                    ? "bg-[#52a424] text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Product Feed */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 rounded-2xl border border-gray-200 bg-gray-50 animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-dashed border-gray-300 text-sm text-gray-500">
            No subscriptions found matching your search.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map((product) => {
              const discount = Math.round(
                ((product.original_price - product.price) / product.original_price) * 100
              );
              const waUrl = buildWhatsAppUrl(
                `Hi StarX Store! I want to buy:\n• ${product.name}\n• Plan: ${product.duration}\n• Price: ₹${product.price}/-\nPlease share your QR code for payment.`
              );

              return (
                <article
                  key={product.id}
                  className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs hover:border-[#52a424]/50 transition space-y-3"
                >
                  {/* Top row */}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="font-medium">
                      {product.badge ? `🔥 ${product.badge}` : "Instant Delivery"}
                    </span>
                    <span className="text-[#52a424] font-semibold">
                      {discount > 0 ? `${discount}% OFF` : "Best Price"}
                    </span>
                  </div>

                  {/* Inner Plan Box */}
                  <div className="rounded-xl border border-gray-100 bg-[#fafafa] p-3 flex items-center gap-3">
                    <BrandIcon name={product.name} accentColor={product.accent_color} />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold text-gray-900 truncate">
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Plan : <strong className="text-gray-900">{product.duration}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Description / Disclaimer */}
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {product.description}
                    <span className="block text-[10px] text-gray-400 mt-1">
                      <strong>Disclaimer:</strong> Brand name &amp; Logo are used for identification only*
                    </span>
                  </p>

                  {/* Chips Row */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold text-gray-700">
                      <strong className="text-[#52a424] text-sm">₹ {product.price}/-</strong>
                      <span>{product.duration}</span>
                    </span>
                    <span className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-700">
                      {product.category}
                    </span>
                    <span
                      className={`rounded-lg border px-3 py-1.5 font-medium ${
                        product.in_stock
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-gray-200 bg-gray-100 text-gray-500"
                      }`}
                    >
                      {product.in_stock ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                  {/* Seller & Action Bar */}
                  <div className="rounded-xl border border-gray-100 bg-[#f9fafb] px-3 py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold text-gray-800 truncate">
                        STARX OFFICIAL
                      </span>
                      <span className="text-xs text-[#52a424] font-semibold shrink-0">
                        ★ 4.9
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        disabled={!product.in_stock}
                        onClick={() => addToCart(product)}
                        className="rounded-lg border border-gray-300 bg-white hover:bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-700 transition cursor-pointer disabled:opacity-50"
                      >
                        + Cart
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold text-white transition shadow-xs ${
                          product.in_stock
                            ? "bg-[#52a424] hover:bg-[#46901d]"
                            : "bg-gray-300 pointer-events-none"
                        }`}
                      >
                        Buy Now
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Bottom Fixed Mobile Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-3xl h-16 grid grid-cols-5 items-center text-[11px] font-medium text-gray-500">
          <button
            onClick={() => {
              setCategory("All");
              setSearch("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex flex-col items-center gap-0.5 text-gray-900 font-bold cursor-pointer"
          >
            <span className="text-lg leading-none">🏠</span>
            <span>Home</span>
          </button>

          <a
            href={buildWhatsAppUrl("Hi StarX Store! I have a question about subscriptions.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-0.5 hover:text-[#52a424]"
          >
            <span className="text-lg leading-none">💬</span>
            <span>Chats</span>
          </a>

          <Link
            href="/admin"
            className="flex flex-col items-center gap-0.5 hover:text-[#52a424]"
          >
            <span className="text-lg leading-none">⊕</span>
            <span>Admin</span>
          </Link>

          <button
            onClick={() => {
              setOrderSuccess(null);
              if (cart.length > 0) setCheckoutOpen(true);
              else setCartOpen(true);
            }}
            className="flex flex-col items-center gap-0.5 hover:text-[#52a424] cursor-pointer"
          >
            <span className="text-lg leading-none">🛍️</span>
            <span>Order</span>
          </button>

          <button
            onClick={() => setCartOpen(true)}
            className="relative flex flex-col items-center gap-0.5 hover:text-[#52a424] cursor-pointer"
          >
            <span className="text-lg leading-none">🛒</span>
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-0.5 right-4 rounded-full bg-[#52a424] text-white text-[10px] font-bold px-1.5 leading-tight">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/40 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-white h-full flex flex-col p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">Your Cart ({cartCount})</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="text-gray-500 hover:text-gray-900 text-sm font-semibold cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {cart.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-12">
                  Your cart is empty. Add a subscription to get started!
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="rounded-xl border border-gray-200 bg-gray-50 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <BrandIcon name={item.product.name} accentColor={item.product.accent_color} />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-gray-900 truncate">
                          {item.product.name}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {item.product.duration} &bull; ₹{item.product.price}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => updateQty(item.product.id, -1)}
                        className="h-7 w-7 rounded-lg bg-white border border-gray-300 text-gray-800 text-sm font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="text-sm font-bold w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQty(item.product.id, 1)}
                        className="h-7 w-7 rounded-lg bg-white border border-gray-300 text-gray-800 text-sm font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-gray-200 space-y-2.5">
                <div className="flex items-center justify-between text-base font-bold">
                  <span className="text-gray-600">Total</span>
                  <span className="text-[#52a424] text-xl">₹{cartTotal}/-</span>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    `Hi StarX Store! I want to buy:\n${cart
                      .map(
                        (i) =>
                          `• ${i.product.name} (${i.product.duration}) x${i.quantity} = ₹${i.product.price * i.quantity}`
                      )
                      .join("\n")}\n\nTotal: ₹${cartTotal}/-\nPlease share your QR code for payment.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center w-full rounded-xl bg-[#52a424] hover:bg-[#46901d] py-3 text-sm font-bold text-white transition"
                >
                  Buy All on WhatsApp
                </a>
                <button
                  onClick={() => {
                    setCartOpen(false);
                    setOrderSuccess(null);
                    setCheckoutOpen(true);
                  }}
                  className="w-full rounded-xl border border-gray-300 bg-white hover:bg-gray-50 py-2.5 text-sm font-semibold text-gray-800 transition cursor-pointer"
                >
                  Save Order Details
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                {orderSuccess ? "Order Saved!" : "Place Your Order"}
              </h2>
              <button
                onClick={() => setCheckoutOpen(false)}
                className="text-gray-500 hover:text-gray-900 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {orderSuccess ? (
              <div className="text-center py-3 space-y-3">
                <div className="mx-auto h-12 w-12 rounded-full bg-emerald-100 text-[#52a424] flex items-center justify-center text-2xl font-bold">
                  ✓
                </div>
                <p className="text-sm text-gray-700">
                  Order saved at <strong>StarX Store</strong>! Click below to pay via QR on WhatsApp.
                </p>
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                  <p className="text-xs text-gray-500">Order Code</p>
                  <p className="text-lg font-mono font-bold text-[#52a424]">
                    {orderSuccess.order_code}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Amount: ₹{orderSuccess.total_amount}/-
                  </p>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    `Hi StarX Store! My order code is *${orderSuccess.order_code}*.\n\nItems:\n${orderSuccess.summary}\n\nTotal: ₹${orderSuccess.total_amount}/-\nPlease share your QR code for payment.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full rounded-xl bg-[#52a424] hover:bg-[#46901d] py-3 text-sm font-bold text-white transition"
                >
                  Send Order on WhatsApp
                </a>
                <button
                  onClick={() => setCheckoutOpen(false)}
                  className="w-full rounded-xl bg-gray-100 hover:bg-gray-200 py-2.5 text-sm font-semibold text-gray-800 cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-3">
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full rounded-xl bg-gray-50 border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-[#52a424]"
                />
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="w-full rounded-xl bg-gray-50 border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-[#52a424]"
                />
                <input
                  required
                  type="tel"
                  value={customerWhatsapp}
                  onChange={(e) => setCustomerWhatsapp(e.target.value)}
                  placeholder="WhatsApp Number *"
                  className="w-full rounded-xl bg-gray-50 border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-[#52a424]"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 border border-gray-200 px-3 py-2 text-sm text-gray-900"
                  >
                    <option value="UPI">UPI / QR</option>
                    <option value="WhatsApp Pay">WhatsApp Pay</option>
                  </select>
                  <input
                    type="text"
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    placeholder="UTR (optional)"
                    className="w-full rounded-xl bg-gray-50 border border-gray-200 px-3 py-2 text-sm text-gray-900"
                  />
                </div>
                {orderError && <p className="text-xs text-red-600">{orderError}</p>}
                <div className="pt-1 flex items-center justify-between text-sm font-bold text-gray-900">
                  <span>Total:</span>
                  <span className="text-lg text-[#52a424]">₹{cartTotal}/-</span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#52a424] hover:bg-[#46901d] py-3 text-sm font-bold text-white transition cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Confirm & Open WhatsApp"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
