import { NextRequest, NextResponse } from "next/server";
import { readGroups, writeGroups } from "@/lib/groups/storage";
import { readUsers, writeUsers } from "@/lib/auth/storage";

export async function POST(req: NextRequest) {
  let body: { userId?: string; code?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const userId = (body.userId || "").toString().trim();
  const code = (body.code || "").toString().trim().toUpperCase();
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  if (!code) return NextResponse.json({ error: "code is required" }, { status: 400 });

  const groups = await readGroups();
  const gIdx = groups.findIndex((g) => g.inviteCode.toUpperCase() === code);
  if (gIdx === -1) return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });
  const group = groups[gIdx];
  if (group.assignments && Object.keys(group.assignments).length > 0) {
    return NextResponse.json({ error: "Group is closed to new members" }, { status: 403 });
  }
  if (group.members.some((m) => m.userId === userId)) {
    return NextResponse.json({ error: "Already a member" }, { status: 409 });
  }
  group.members.push({ userId, role: "member" });
  await writeGroups(groups);

  // Update user record
  const users = await readUsers();
  const uIdx = users.findIndex((u) => u.id === userId);
  if (uIdx !== -1) {
    if (!users[uIdx].groups.some((gr) => gr.id === group.id)) {
      users[uIdx].groups.push({ id: group.id, role: "member" });
      await writeUsers(users);
    }
  }

  return NextResponse.json({ id: group.id, name: group.name, inviteCode: group.inviteCode });
}
