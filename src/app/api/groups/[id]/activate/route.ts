import { NextRequest, NextResponse } from "next/server";
import { readGroups, writeGroups } from "@/lib/groups/storage";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  let body: { userId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const userId = (body.userId || "").toString().trim();
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });

  const groups = await readGroups();
  const gIdx = groups.findIndex((g) => g.id === id);
  if (gIdx === -1) return NextResponse.json({ error: "Group not found" }, { status: 404 });
  const group = groups[gIdx];

  const isOwner = group.members.some((m) => m.userId === userId && m.role === "owner");
  if (!isOwner) return NextResponse.json({ error: "Only the owner can activate" }, { status: 403 });

  const ids = group.members.map((m) => m.userId);
  if (ids.length < 2) return NextResponse.json({ error: "Need at least 2 members" }, { status: 400 });

  // Shuffle ids (Fisher–Yates)
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }

  const assignments: Record<string, string> = {};
  for (let i = 0; i < ids.length; i++) {
    const from = ids[i];
    const to = ids[(i + 1) % ids.length];
    assignments[from] = to;
  }

  groups[gIdx] = { ...group, assignments };
  await writeGroups(groups);

  return NextResponse.json({ ok: true, activated: true });
}

