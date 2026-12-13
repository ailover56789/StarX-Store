import { NextRequest, NextResponse } from "next/server";
import { ensureDb, getSql } from "@/lib/db";
import { isAdminRequest } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureDb();
    const sql = getSql();
    const { id } = await context.params;
    const productId = Number(id);
    const body = await req.json();

    const existingRows = await sql`SELECT * FROM products WHERE id = ${productId}`;
    if (existingRows.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    const cur = existingRows[0];

    const updatedRows = await sql`
      UPDATE products
      SET
        name = ${body.name ?? cur.name},
        category = ${body.category ?? cur.category},
        description = ${body.description ?? cur.description},
        duration = ${body.duration ?? cur.duration},
        price = ${body.price !== undefined ? Number(body.price) : cur.price},
        original_price = ${body.original_price !== undefined ? Number(body.original_price) : cur.original_price},
        badge = ${body.badge ?? cur.badge},
        accent_color = ${body.accent_color ?? cur.accent_color},
        in_stock = ${body.in_stock !== undefined ? (body.in_stock ? 1 : 0) : cur.in_stock}
      WHERE id = ${productId}
      RETURNING *
    `;

    return NextResponse.json({ product: updatedRows[0] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureDb();
    const sql = getSql();
    const { id } = await context.params;
    const rows = await sql`DELETE FROM products WHERE id = ${Number(id)} RETURNING id`;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
