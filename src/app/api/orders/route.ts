import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const orders = db.prepare("SELECT * FROM orders ORDER BY id DESC").all();
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customer_name,
      customer_email,
      customer_whatsapp,
      items,
      total_amount,
      payment_method = "UPI",
      payment_ref = "",
    } = body;

    if (!customer_name || !customer_email || !customer_whatsapp || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Please fill all required customer and cart details." }, { status: 400 });
    }

    const order_code = `STX-${Math.floor(100000 + Math.random() * 900000)}`;
    const db = getDb();

    const result = db
      .prepare(
        `INSERT INTO orders (order_code, customer_name, customer_email, customer_whatsapp, items_json, total_amount, payment_method, payment_ref, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
      )
      .run(
        order_code,
        customer_name.trim(),
        customer_email.trim(),
        customer_whatsapp.trim(),
        JSON.stringify(items),
        Number(total_amount),
        payment_method,
        payment_ref.trim()
      );

    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(result.lastInsertRowid);
    return NextResponse.json({ order }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to place order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
