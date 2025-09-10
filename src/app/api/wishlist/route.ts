import { NextRequest, NextResponse } from "next/server";
import { newId, readWishlist, writeWishlist, WishlistItem } from "@/lib/wishlist/storage";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = (searchParams.get("userId") || "").trim();
  const groupId = (searchParams.get("groupId") || "").trim();
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  if (!groupId) return NextResponse.json({ error: "groupId is required" }, { status: 400 });
  const all = await readWishlist();
  const items = all.filter((i) => i.userId === userId && i.groupId === groupId);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  let body: Partial<WishlistItem> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const userId = (body.userId || "").toString().trim();
  const groupId = (body.groupId || "").toString().trim();
  const title = (body.title || "").toString().trim();
  const url = (body.url || "").toString().trim() || undefined;
  const notes = (body.notes || "").toString().trim() || undefined;
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  if (!groupId) return NextResponse.json({ error: "groupId is required" }, { status: 400 });
  if (!title) return NextResponse.json({ error: "title is required" }, { status: 400 });

  const all = await readWishlist();
  const item: WishlistItem = {
    id: newId(18),
    userId,
    groupId,
    title,
    url,
    notes,
    createdAt: new Date().toISOString(),
  };
  all.unshift(item);
  await writeWishlist(all);
  return NextResponse.json(item, { status: 201 });
}
