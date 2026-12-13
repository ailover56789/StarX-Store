import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, "starx-store.db");

let dbInstance: DatabaseSync | null = null;

export interface Product {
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
  created_at: string;
}

export interface Order {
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

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        duration TEXT NOT NULL,
        price INTEGER NOT NULL,
        original_price INTEGER NOT NULL,
        badge TEXT DEFAULT '',
        accent_color TEXT DEFAULT '#6366f1',
        in_stock INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_code TEXT NOT NULL UNIQUE,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        customer_whatsapp TEXT NOT NULL,
        items_json TEXT NOT NULL,
        total_amount INTEGER NOT NULL,
        payment_method TEXT NOT NULL,
        payment_ref TEXT DEFAULT '',
        status TEXT DEFAULT 'pending',
        delivery_note TEXT DEFAULT '',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const countRow = dbInstance.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
    if (countRow.count === 0) {
      seedProducts(dbInstance);
    }
  }
  return dbInstance;
}

function seedProducts(db: DatabaseSync) {
  const seedData = [
    {
      name: "Netflix 4K UHD",
      slug: "netflix-4k-uhd-1m",
      category: "OTT",
      description: "Private profile with PIN lock, 4K Ultra HD streaming on TV, Mobile & Laptop.",
      duration: "1 Month",
      price: 179,
      original_price: 649,
      badge: "Best Seller",
      accent_color: "#e50914",
      in_stock: 1,
    },
    {
      name: "Amazon Prime Video",
      slug: "amazon-prime-video-6m",
      category: "OTT",
      description: "Ad-free 4K streaming, Prime Originals, and multi-device support.",
      duration: "6 Months",
      price: 299,
      original_price: 999,
      badge: "Hot Deal",
      accent_color: "#00a8e1",
      in_stock: 1,
    },
    {
      name: "YouTube Premium",
      slug: "youtube-premium-1y",
      category: "OTT",
      description: "Ad-free YouTube + YouTube Music on your own personal Gmail account.",
      duration: "1 Year",
      price: 499,
      original_price: 1490,
      badge: "On Your Mail",
      accent_color: "#ff0000",
      in_stock: 1,
    },
    {
      name: "Spotify Premium",
      slug: "spotify-premium-1y",
      category: "Music",
      description: "Ad-free music, offline downloads, and high-quality audio on your personal account.",
      duration: "1 Year",
      price: 399,
      original_price: 1189,
      badge: "Popular",
      accent_color: "#1db954",
      in_stock: 1,
    },
    {
      name: "ChatGPT Plus",
      slug: "chatgpt-plus-1m",
      category: "AI & Tools",
      description: "Access GPT-4o, DALL-E, advanced data analysis, and priority speed.",
      duration: "1 Month",
      price: 499,
      original_price: 1950,
      badge: "Instant Delivery",
      accent_color: "#10a37f",
      in_stock: 1,
    },
    {
      name: "Canva Pro",
      slug: "canva-pro-1y",
      category: "AI & Tools",
      description: "Full Pro templates, Magic Studio AI, background remover on your own email.",
      duration: "1 Year",
      price: 249,
      original_price: 3999,
      badge: "94% OFF",
      accent_color: "#00c4cc",
      in_stock: 1,
    },
    {
      name: "Disney+ Hotstar Super",
      slug: "hotstar-super-1y",
      category: "OTT",
      description: "Live Cricket, Marvel, Disney+ originals, and Bollywood blockbusters.",
      duration: "1 Year",
      price: 449,
      original_price: 899,
      badge: "Value Pack",
      accent_color: "#1f80e0",
      in_stock: 1,
    },
    {
      name: "NordVPN Premium",
      slug: "nordvpn-premium-1y",
      category: "VPN & Security",
      description: "Ultra-fast encrypted servers in 110+ countries, up to 6 devices.",
      duration: "1 Year",
      price: 349,
      original_price: 4200,
      badge: "Secure",
      accent_color: "#4687ff",
      in_stock: 1,
    },
    {
      name: "Xbox Game Pass Ultimate",
      slug: "xbox-game-pass-3m",
      category: "Gaming",
      description: "100+ high-quality PC & Console games including EA Play and Day-1 releases.",
      duration: "3 Months",
      price: 699,
      original_price: 1649,
      badge: "Gamer Choice",
      accent_color: "#107c10",
      in_stock: 1,
    },
    {
      name: "Adobe Creative Cloud",
      slug: "adobe-cc-1y",
      category: "AI & Tools",
      description: "Photoshop, Premiere Pro, After Effects, Illustrator & 100GB Cloud.",
      duration: "1 Year",
      price: 1499,
      original_price: 19999,
      badge: "Pro Suite",
      accent_color: "#ff0000",
      in_stock: 1,
    },
  ];

  const insert = db.prepare(`
    INSERT INTO products (name, slug, category, description, duration, price, original_price, badge, accent_color, in_stock)
    VALUES (@name, @slug, @category, @description, @duration, @price, @original_price, @badge, @accent_color, @in_stock)
  `);

  for (const item of seedData) {
    insert.run(item);
  }
}
