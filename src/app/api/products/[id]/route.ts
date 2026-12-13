import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminRequest } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const db = getDb();

    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(Number(id));
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const fields = ["name", "category", "description", "duration", "price", "original_price", "badge", "accent_color", "in_stock"];
    const updates: string[] = [];
    const values: (string | number)[] = [];

    for (const field of fields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(field === "in_stock" ? (body[field] ? 1 : 0) : body[field]);
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ product: existing });
    }

    values.push(Number(id));
    db.prepare(`UPDATE products SET ${updates.join(", ")} WHERE id = ?`).run(...values);
    const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(Number(id));
    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();
  const result = db.prepare("DELETE FROM products WHERE id = ?").run(Number(id));
  if (result.changes === 0) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
