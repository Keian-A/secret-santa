import { NextRequest, NextResponse } from "next/server";
import { readGroups } from "@/lib/groups/storage";
import { readUsers } from "@/lib/auth/storage";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const groups = await readGroups();
  const group = groups.find((g) => g.id === id);
  if (!group) return NextResponse.json({ error: "Group not found" }, { status: 404 });

  const users = await readUsers();
  const members = group.members.map((m) => {
    const u = users.find((x) => x.id === m.userId);
    return {
      userId: m.userId,
      role: m.role,
      name: u?.name ?? "Unknown",
      email: u?.email ?? undefined,
    };
  });

  return NextResponse.json({ members });
}
