import { NextRequest, NextResponse } from "next/server";
import { readGroups, writeGroups } from "@/lib/groups/storage";
import { readUsers, writeUsers } from "@/lib/auth/storage";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const groups = await readGroups();
  const group = groups.find((g) => g.id === id);
  if (!group) return NextResponse.json({ error: "Group not found" }, { status: 404 });
  return NextResponse.json({
    id: group.id,
    name: group.name,
    budget: group.budget,
    revealDate: group.revealDate,
    inviteCode: group.inviteCode,
    ownerId: group.ownerId,
    membersCount: group.members.length,
    activated: Boolean(group.assignments && Object.keys(group.assignments).length > 0),
  });
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { searchParams } = new URL(req.url);
  const userId = (searchParams.get("userId") || "").trim();
  const { id } = await ctx.params;
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });

  const groups = await readGroups();
  const idx = groups.findIndex((g) => g.id === id);
  if (idx === -1) return NextResponse.json({ error: "Group not found" }, { status: 404 });

  const group = groups[idx];
  const isOwner = group.members.some((m) => m.userId === userId && m.role === "owner");
  if (!isOwner) return NextResponse.json({ error: "Only the owner can delete the group" }, { status: 403 });

  groups.splice(idx, 1);
  await writeGroups(groups);

  // Remove group reference from all users
  const users = await readUsers();
  let changed = false;
  for (const u of users) {
    const before = u.groups.length;
    u.groups = u.groups.filter((gr) => gr.id !== id);
    if (u.groups.length !== before) changed = true;
  }
  if (changed) await writeUsers(users);

  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  let body: { userId?: string; budget?: number | string | null; revealDate?: string | null };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const userId = (body.userId || "").toString().trim();
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });

  const groups = await readGroups();
  const idx = groups.findIndex((g) => g.id === id);
  if (idx === -1) return NextResponse.json({ error: "Group not found" }, { status: 404 });

  const group = groups[idx];
  const isOwner = group.members.some((m) => m.userId === userId && m.role === "owner");
  if (!isOwner) return NextResponse.json({ error: "Only the owner can update the group" }, { status: 403 });

  let budget: number | undefined = group.budget;
  let revealDate: string | undefined = group.revealDate;
  if (body.hasOwnProperty("budget")) {
    if (body.budget === null || body.budget === "") budget = undefined;
    else {
      const n = Number(body.budget);
      if (Number.isNaN(n) || n < 0) return NextResponse.json({ error: "budget must be a positive number" }, { status: 400 });
      budget = n;
    }
  }
  if (body.hasOwnProperty("revealDate")) {
    const d = (body.revealDate ?? "").toString().trim();
    if (!d) revealDate = undefined;
    else if (Number.isNaN(Date.parse(d))) return NextResponse.json({ error: "revealDate must be a valid date" }, { status: 400 });
    else revealDate = d;
  }

  groups[idx] = { ...group, budget, revealDate };
  await writeGroups(groups);
  return NextResponse.json({ id: group.id, budget, revealDate });
}
