import { promises as fs } from "fs";
import path from "path";

export type WishlistItem = {
  id: string;
  userId: string;
  groupId: string; // wishlist is scoped to a group
  title: string;
  url?: string;
  notes?: string;
  createdAt: string; // ISO
};

const DATA_DIR = path.join(process.cwd(), ".data");
const WL_FILE = path.join(DATA_DIR, "wishlists.json");

async function ensureDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {}
}

export async function readWishlist(): Promise<WishlistItem[]> {
  await ensureDir();
  try {
    const raw = await fs.readFile(WL_FILE, "utf8");
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WishlistItem[]) : [];
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

export async function writeWishlist(items: WishlistItem[]) {
  await ensureDir();
  const json = JSON.stringify(items, null, 2);
  await fs.writeFile(WL_FILE, json, "utf8");
}

export function newId(len = 16): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}
