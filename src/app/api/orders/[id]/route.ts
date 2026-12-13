import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminRequest } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const { status, delivery_note } = await req.json();
    const db = getDb();

    const existing = db.prepare("SELECT * FROM orders WHERE id = ?").get(Number(id));
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    db.prepare("UPDATE orders SET status = COALESCE(?, status), delivery_note = COALESCE(?, delivery_note) WHERE id = ?").run(
      status ?? null,
      delivery_note ?? null,
      Number(id)
    );

    const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(Number(id));
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
