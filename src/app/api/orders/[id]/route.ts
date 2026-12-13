import { NextRequest, NextResponse } from "next/server";
import { ensureDb, getSql } from "@/lib/db";
import { isAdminRequest } from "@/lib/auth";

export async function PATCH(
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
    const { status, delivery_note } = await req.json();

    const rows = await sql`
      UPDATE orders
      SET
        status = COALESCE(${status ?? null}, status),
        delivery_note = COALESCE(${delivery_note ?? null}, delivery_note)
      WHERE id = ${Number(id)}
      RETURNING *
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ order: rows[0] });
  } catch {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
