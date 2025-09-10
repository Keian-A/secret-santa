import { NextRequest, NextResponse } from "next/server";
import { readWishlist, writeWishlist } from "@/lib/wishlist/storage";

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { searchParams } = new URL(req.url);
  const userId = (searchParams.get("userId") || "").trim();
  const groupId = (searchParams.get("groupId") || "").trim();
  const { id } = await ctx.params;
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  if (!groupId) return NextResponse.json({ error: "groupId is required" }, { status: 400 });
  const all = await readWishlist();
  const idx = all.findIndex((i) => i.id === id && i.userId === userId && i.groupId === groupId);
  if (idx === -1) return NextResponse.json({ error: "Item not found" }, { status: 404 });
  all.splice(idx, 1);
  await writeWishlist(all);
  return NextResponse.json({ ok: true });
}
