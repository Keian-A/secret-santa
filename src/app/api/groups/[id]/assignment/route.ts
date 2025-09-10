import { NextRequest, NextResponse } from "next/server";
import { readGroups } from "@/lib/groups/storage";
import { findUserById } from "@/lib/auth/storage";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const { searchParams } = new URL(req.url);
  const userId = (searchParams.get("userId") || "").trim();
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });

  const groups = await readGroups();
  const group = groups.find((g) => g.id === id);
  if (!group) return NextResponse.json({ error: "Group not found" }, { status: 404 });

  if (!group.members.some((m) => m.userId === userId)) {
    return NextResponse.json({ error: "Not a member" }, { status: 403 });
  }

  const targetId = group.assignments?.[userId];
  if (!targetId) {
    return NextResponse.json({ assigned: null });
  }

  const target = await findUserById(targetId);
  if (!target) return NextResponse.json({ assigned: null });

  return NextResponse.json({ assigned: { id: target.id, name: target.name, email: target.email } });
}

