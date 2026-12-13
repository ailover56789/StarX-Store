import crypto from "node:crypto";
import { NextRequest } from "next/server";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "starxadmin123";
const SECRET = process.env.AUTH_SECRET || "starx-store-secret-key-2026";

export function verifyPassword(password: string): boolean {
  return password === ADMIN_PASSWORD;
}

export function createAdminToken(): string {
  const payload = `admin:${Date.now()}`;
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export function isAdminRequest(req: NextRequest): boolean {
  const cookieToken = req.cookies.get("starx_admin")?.value;
  const authHeader = req.headers.get("authorization")?.replace("Bearer ", "");
  return verifyAdminToken(cookieToken || authHeader);
}
