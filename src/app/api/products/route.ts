import { NextRequest, NextResponse } from "next/server";
import { ensureDb, getSql } from "@/lib/db";
import { isAdminRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await ensureDb();
    const sql = getSql();
    const category = req.nextUrl.searchParams.get("category");
    const search = req.nextUrl.searchParams.get("q");

    let products;
    if (category && category !== "All" && search) {
      const pattern = `%${search}%`;
      products = await sql`
        SELECT * FROM products
        WHERE category = ${category} AND (name ILIKE ${pattern} OR description ILIKE ${pattern})
        ORDER BY id ASC
      `;
    } else if (category && category !== "All") {
      products = await sql`
        SELECT * FROM products WHERE category = ${category} ORDER BY id ASC
      `;
    } else if (search) {
      const pattern = `%${search}%`;
      products = await sql`
        SELECT * FROM products
        WHERE name ILIKE ${pattern} OR description ILIKE ${pattern}
        ORDER BY id ASC
      `;
    } else {
      products = await sql`SELECT * FROM products ORDER BY id ASC`;
    }

    return NextResponse.json({ products });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureDb();
    const sql = getSql();
    const body = await req.json();
    const {
      name,
      category,
      description,
      duration,
      price,
      original_price,
      badge = "",
      accent_color = "#52a424",
      in_stock = 1,
    } = body;

    if (!name || !category || !description || !duration || !price || !original_price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const slug = `${String(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

    const rows = await sql`
      INSERT INTO products (name, slug, category, description, duration, price, original_price, badge, accent_color, in_stock)
      VALUES (${name}, ${slug}, ${category}, ${description}, ${duration}, ${Number(price)}, ${Number(original_price)}, ${badge}, ${accent_color}, ${in_stock ? 1 : 0})
      RETURNING *
    `;

    return NextResponse.json({ product: rows[0] }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
