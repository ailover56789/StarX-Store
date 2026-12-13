import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const db = getDb();
  const category = req.nextUrl.searchParams.get("category");
  const search = req.nextUrl.searchParams.get("q");

  let query = "SELECT * FROM products WHERE 1=1";
  const params: (string | number)[] = [];

  if (category && category !== "All") {
    query += " AND category = ?";
    params.push(category);
  }
  if (search) {
    query += " AND (name LIKE ? OR description LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }

  query += " ORDER BY id ASC";
  const products = db.prepare(query).all(...params);
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      name,
      category,
      description,
      duration,
      price,
      original_price,
      badge = "",
      accent_color = "#6366f1",
      in_stock = 1,
    } = body;

    if (!name || !category || !description || !duration || !price || !original_price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const slug = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO products (name, slug, category, description, duration, price, original_price, badge, accent_color, in_stock)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name,
        slug,
        category,
        description,
        duration,
        Number(price),
        Number(original_price),
        badge,
        accent_color,
        in_stock ? 1 : 0
      );

    const created = db.prepare("SELECT * FROM products WHERE id = ?").get(result.lastInsertRowid);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
