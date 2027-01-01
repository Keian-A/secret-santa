import { NextRequest, NextResponse } from "next/server";
import { inviteCode, newId, readGroups, writeGroups, Group } from "@/lib/groups/storage";
import { readUsers, writeUsers } from "@/lib/auth/storage";

export async function POST(req: NextRequest) {
  let body: { ownerId?: string; name?: string; budget?: number | string | null; revealDate?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const ownerId = (body.ownerId || "").toString().trim();
  const name = (body.name || "").toString().trim();
  const budget = body.budget === undefined || body.budget === null ? undefined : Number(body.budget);
  const revealDate = (body.revealDate || "").toString().trim() || undefined;
  if (!ownerId) return NextResponse.json({ error: "ownerId is required" }, { status: 400 });
  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });
  if (budget !== undefined && (Number.isNaN(budget) || budget < 0)) {
    return NextResponse.json({ error: "budget must be a positive number" }, { status: 400 });
  }

  const groups = await readGroups();
  const code = inviteCode(8);
  const group: Group = {
    id: newId(18),
    name,
    budget,
    revealDate,
    inviteCode: code,
    ownerId,
    members: [{ userId: ownerId, role: "owner" }],
    createdAt: new Date().toISOString(),
  };
  groups.unshift(group);
  await writeGroups(groups);

  // Update user groups
  const users = await readUsers();
  const idx = users.findIndex((u) => u.id === ownerId);
  if (idx !== -1) {
    const exists = users[idx].groups?.some((g) => g.id === group.id);
    if (!exists) users[idx].groups = [...(users[idx].groups || []), { id: group.id, role: "owner" }];
    await writeUsers(users);
  }

  return NextResponse.json({ id: group.id, inviteCode: group.inviteCode, name: group.name, budget: group.budget, revealDate: group.revealDate }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = (searchParams.get("userId") || "").trim();
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  const groups = await readGroups();
  // Leave out the assignments so one member can't read everyone's match
  const mine = groups
    .filter((g) => g.members.some((m) => m.userId === userId))
    .map((g) => ({
      id: g.id,
      name: g.name,
      budget: g.budget,
      revealDate: g.revealDate,
      inviteCode: g.inviteCode,
      ownerId: g.ownerId,
      members: g.members,
      createdAt: g.createdAt,
      activated: Boolean(g.assignments && Object.keys(g.assignments).length > 0),
    }));
  return NextResponse.json({ groups: mine });
}

